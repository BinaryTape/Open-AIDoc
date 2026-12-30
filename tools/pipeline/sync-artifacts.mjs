/**
 * Hand-off between the per-repository sync jobs and the job that commits.
 *
 * Every upstream repository is translated in its own CI job, all starting
 * from the same commit of this repository. A job does not commit: it exports
 * what its run changed as an artifact, and one final job applies them all and
 * makes a single commit, so the jobs never race each other to push.
 *
 *   sync-<id>/
 *     summary.json   ← repo, changed and deleted paths, locale delta, pending
 *     files/…        ← the changed files, at their paths in this repository
 *
 * The locale files are the only files several repositories write to (each
 * adds its own `<docType>.*` sidebar labels), so they travel as a key delta
 * (null for a key the run removed) and are merged, not copied. Artifacts are applied in REPOS order, which is
 * the order a single run writes in; overlapping files (shared image folders)
 * end up exactly as a single run would leave them.
 */
import path from "node:path";
import { execa } from "execa";
import fs from "fs-extra";
import { glob } from "glob";

const LOCALE_DIR = "docs/.vitepress/locales";
const SIDEBAR_DIR = "docs/.vitepress/sidebar";

/**
 * Stage what a run changed: the paths it recorded, every sidebar file (a
 * strategy may regenerate any of them) and pending files it removed.
 *
 * A path can be recorded both ways: removing stale pages emptied Spring AI's
 * pending file, then the translations that failed wrote it again, and the
 * commit deleted it with them (12-27). What is on disk now decides.
 */
export async function stageChanges(context) {
  const sidebarFiles = await glob("*.json", { cwd: SIDEBAR_DIR });
  sidebarFiles.forEach((f) => context.gitAddPaths.add(`${SIDEBAR_DIR}/${f}`));

  for (const file of context.gitRemovePaths) {
    if (await fs.pathExists(file)) {
      context.gitRemovePaths.delete(file);
      context.gitAddPaths.add(file);
    } else {
      context.gitAddPaths.delete(file);
    }
  }

  if (context.gitAddPaths.size > 0) {
    await execa("git", ["add", "-A", "--", ...context.gitAddPaths]);
  }
  if (context.gitRemovePaths.size > 0) {
    // Pending files emptied in this run; untracked ones are simply gone.
    await execa("git", ["rm", "--cached", "--ignore-unmatch", "--quiet", "--", ...context.gitRemovePaths]);
  }
}

/**
 * Repositories a run updated, in run order: those with documents to
 * translate, those whose sidebar changed (sidebars are regenerated on every
 * sync, so navigation can change while no document did) and those with
 * pages removed. Call after stageChanges.
 * @returns {Promise<string[]>}
 */
export async function updatedRepoIds(context) {
  const { stdout } = await execa("git", ["diff", "--cached", "--name-only", "-z"]);
  const staged = new Set(stdout.split("\0").filter(Boolean));
  const updated = new Set([
    ...context.tasks.map((t) => t.repoConfig.id),
    ...(context.removedPages ?? []).map((r) => r.repo),
  ]);
  return context.repos
    .filter((r) => updated.has(r.id) || staged.has(`${SIDEBAR_DIR}/${r.sidebarId}.sidebar.json`))
    .map((r) => r.id);
}

async function readJson(file) {
  return (await fs.pathExists(file)) ? fs.readJson(file) : {};
}

async function headJson(file) {
  try {
    return JSON.parse((await execa("git", ["show", `HEAD:${file}`])).stdout);
  } catch {
    return {};
  }
}

/**
 * Export the changes of a translate-only run.
 * @param {object} context - Context returned by translateRepos
 * @param {string} outDir - Artifact directory, emptied first
 * @returns {Promise<object>} The summary written to summary.json
 */
export async function exportRepoChanges(context, outDir) {
  await fs.emptyDir(outDir);
  await stageChanges(context);

  const { stdout } = await execa("git", ["diff", "--cached", "--name-status", "--no-renames", "-z"]);
  const fields = stdout.split("\0").filter(Boolean);
  const files = [];
  const deleted = [];
  for (let i = 0; i < fields.length; i += 2) {
    const [status, file] = [fields[i], fields[i + 1]];
    if (file.startsWith(`${LOCALE_DIR}/`)) continue;
    if (status === "D") {
      deleted.push(file);
    } else {
      files.push(file);
      await fs.copy(file, path.join(outDir, "files", file));
    }
  }

  // Sidebar labels a strategy registered in the locale files, and those it
  // removed as null (a label upstream dropped, P3-17; P3-32)
  const locales = {};
  for (const name of await glob("*.json", { cwd: LOCALE_DIR })) {
    const file = `${LOCALE_DIR}/${name}`;
    const [before, after] = [await headJson(file), await readJson(file)];
    const delta = Object.fromEntries(Object.entries(after).filter(([key, value]) => before[key] !== value));
    for (const key of Object.keys(before)) {
      if (!Object.hasOwn(after, key)) delta[key] = null;
    }
    if (Object.keys(delta).length > 0) locales[name] = delta;
  }

  const summary = {
    repos: context.repos.map((r) => r.id),
    updated: await updatedRepoIds(context),
    files,
    deleted,
    locales,
    pending: context.pendingReport,
    removedPages: context.removedPages ?? [],
    removalHeld: context.removalHeld ?? [],
  };
  await fs.outputJson(path.join(outDir, "summary.json"), summary, { spaces: 2 });
  return summary;
}

/**
 * Apply the artifacts of every expected repository to the working tree.
 * @param {string} artifactsDir - Directory holding one `sync-<id>/` per job
 * @param {string[]} expected - Repository ids the run was meant to sync, in REPOS order
 * @returns {Promise<{context: object, results: {id: string, status: "updated" | "unchanged" | "failed", files: number}[]}>}
 *   `context` is ready for the commit stage.
 */
export async function applyRepoArtifacts(artifactsDir, expected) {
  const context = {
    tasks: [],
    gitAddPaths: new Set(),
    gitRemovePaths: new Set(),
    pendingReport: [],
    removedPages: [],
    removalHeld: [],
  };
  const results = [];
  const localeUpdates = {};

  for (const id of expected) {
    const dir = path.join(artifactsDir, `sync-${id}`);
    const summaryFile = path.join(dir, "summary.json");
    if (!(await fs.pathExists(summaryFile))) {
      // The job failed or was cancelled: nothing of this repository is
      // committed and its checkpoint stays, so the next run redoes it.
      results.push({ id, status: "failed", files: 0 });
      continue;
    }

    const summary = await fs.readJson(summaryFile);
    for (const file of summary.files) {
      await fs.copy(path.join(dir, "files", file), file, { overwrite: true });
      context.gitAddPaths.add(file);
    }
    for (const file of summary.deleted) {
      await fs.remove(file);
      context.gitRemovePaths.add(file);
    }
    for (const [name, delta] of Object.entries(summary.locales)) {
      Object.assign((localeUpdates[name] ??= {}), delta);
    }
    context.pendingReport.push(...summary.pending);
    context.removedPages.push(...(summary.removedPages ?? []));
    context.removalHeld.push(...(summary.removalHeld ?? []));
    summary.updated.forEach((updatedId) => context.tasks.push({ repoConfig: { id: updatedId } }));

    const changed = summary.files.length + summary.deleted.length + Object.keys(summary.locales).length;
    results.push({ id, status: changed > 0 ? "updated" : "unchanged", files: summary.files.length + summary.deleted.length });
  }

  for (const [name, delta] of Object.entries(localeUpdates)) {
    const file = `${LOCALE_DIR}/${name}`;
    const merged = { ...(await readJson(file)), ...delta };
    for (const [key, value] of Object.entries(delta)) {
      if (value === null) delete merged[key];
    }
    await fs.outputFile(file, JSON.stringify(merged, null, 2) + "\n");
    context.gitAddPaths.add(file);
  }

  return { context, results };
}

/**
 * Markdown report of a sync run, for the job summary.
 * @param {object[]} results - Per repository, from applyRepoArtifacts
 * @param {{pendingReport?: object[], removedPages?: object[], removalHeld?: object[]}} context
 */
export function formatSyncReport(results, { pendingReport: pendingRows = [], removedPages = [], removalHeld = [] } = {}) {
  const escape = (text) => String(text).replaceAll("|", "\\|").replaceAll("\n", " ");
  const label = { updated: "✅ updated", unchanged: "— no changes", failed: "❌ failed, retried next run" };
  const lines = [
    "## Upstream documentation sync",
    "",
    "| Repository | Result | Files |",
    "| --- | --- | --- |",
    ...results.map(({ id, status, files }) => `| ${id} | ${label[status]} | ${status === "failed" ? "" : files} |`),
    "",
  ];

  const failed = results.filter((r) => r.status === "failed").map((r) => r.id);
  if (failed.length > 0) {
    lines.push(
      `Failed repositories keep their checkpoint and are synced again by the next run. ` +
        `To retry now, use **Re-run failed jobs** on the workflow run, or run the workflow with ` +
        `\`repo\` set to one of: ${failed.map((id) => `\`${id}\``).join(", ")}.`,
      ""
    );
  }

  if (pendingRows.length > 0) {
    lines.push(
      "### Translations pending for the next run",
      "",
      "| Repository | Document | Languages | Reason |",
      "| --- | --- | --- | --- |",
      ...pendingRows.map(({ repo, file, langs, reason }) =>
        `| ${repo} | \`${escape(file)}\` | ${langs.join(", ")} | ${escape(reason)} |`
      ),
      ""
    );
  }

  if (removedPages.length > 0) {
    lines.push(
      "### Pages removed (deleted or moved upstream)",
      "",
      "| Repository | Page | Redirected to |",
      "| --- | --- | --- |",
      ...removedPages.map(({ repo, page, movedTo }) =>
        `| ${repo} | \`${escape(page)}\` | ${movedTo ? `\`${escape(movedTo)}\`` : "—"} |`
      ),
      ""
    );
  }

  if (removalHeld.length > 0) {
    lines.push(
      "### ⚠️ Stale pages kept",
      "",
      ...removalHeld.map(({ repo, reason }) =>
        `- **${repo}**: ${escape(reason)}, so nothing was removed. Check the upstream repository; ` +
          `if the pages really went, delete \`.github/last_check_<id>.pages.json\` of that repository ` +
          `after removing them by hand.`
      ),
      ""
    );
  }
  return lines.join("\n");
}
