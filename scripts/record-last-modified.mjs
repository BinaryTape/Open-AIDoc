/**
 * One-time migration for P2-2: record when each page last changed upstream,
 * for the pages synced before the pipeline did (utils/last-modified.mjs).
 *
 * For every repository with `lastModified: true`, a detached worktree of its
 * clone is checked out at the commit of the last sync (its lastCheckFile),
 * and the dates are taken there, as that sync would have: a page shows the
 * date of the upstream text it was translated from.
 *
 *   node --import tsx scripts/record-last-modified.mjs [--clones <dir>]
 *
 * Clones are looked for in <dir>/<cloneDir> (default: the repository root,
 * where the pipeline puts them) and must have those commits.
 */
import fs from "fs-extra";
import os from "node:os";
import path from "node:path";
import { execa } from "execa";
import { REPOS } from "../tools/pipeline/repos.config.mjs";
import { lastModifiedFileFor, lastModifiedOf } from "../tools/pipeline/utils/last-modified.mjs";

const at = process.argv.indexOf("--clones");
const clonesDir = at > 0 ? process.argv[at + 1] : ".";

for (const repoConfig of REPOS.filter((r) => r.lastModified)) {
  const clone = path.resolve(clonesDir, repoConfig.cloneDir);
  const sha = (await fs.readFile(repoConfig.lastCheckFile, "utf8")).trim();
  const worktree = await fs.mkdtemp(path.join(os.tmpdir(), `${repoConfig.id}-`));
  await execa("git", ["-c", "core.longpaths=true", "worktree", "add", "--detach", "--force", worktree, sha], { cwd: clone });
  try {
    const dates = await lastModifiedOf(repoConfig, worktree);
    const file = lastModifiedFileFor(repoConfig);
    await fs.outputFile(file, JSON.stringify(dates, null, 2) + "\n");
    console.log(`${repoConfig.id} @ ${sha.slice(0, 8)}: ${Object.keys(dates).length} pages → ${file}`);
  } finally {
    await execa("git", ["-c", "core.longpaths=true", "worktree", "remove", "--force", worktree], { cwd: clone });
  }
}
