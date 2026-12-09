/**
 * When each page was last changed upstream, for the "Edit page · Last
 * modified" line under its title (P2-2).
 *
 * Writerside sites (kotlinlang.org, ktor.io) show, under the title of every
 * article, the author date (UTC) of the last commit that changed its source
 * file.
 * Every sync records those dates for the repositories that publish such a
 * site (`lastModified: true` in repos.config.mjs):
 *
 *   docs/.vitepress/last-modified/ktor.json  ← {"ktor/server-routing.md": "2026-04-24", ...}
 *
 * Keys are the site's pages in the default locale (doc type + page); the
 * translations share them. Section starting pages (`<section-starting-page>`,
 * such as Ktor's welcome) have no such line upstream and are left out.
 */
import fs from "fs-extra";
import path from "node:path";
import { execa } from "execa";
import { pageSourcesOf } from "./stale-pages.mjs";

export const LAST_MODIFIED_DIR = "docs/.vitepress/last-modified";
export const lastModifiedFileFor = (repoConfig) => `${LAST_MODIFIED_DIR}/${repoConfig.id}.json`;

const SECTION_STARTING_PAGE = /<section-starting-page\b/;

/**
 * The author date (YYYY-MM-DD, in UTC as the Writerside sites show it) of the
 * last commit that changed a file, or null.
 */
async function authorDate(cloneDir, file) {
  const { stdout } = await execa("git", ["log", "-1", "--format=%ad", "--date=format-local:%Y-%m-%d", "--", file], {
    cwd: cloneDir,
    env: { TZ: "UTC" },
  });
  return stdout.trim() || null;
}

/**
 * The upstream last-modified date of each page a clone produces.
 * @returns {Promise<Record<string, string>>} `{docType/page: "YYYY-MM-DD"}`, sorted
 */
export async function lastModifiedOf(repoConfig, cloneDir) {
  const sources = [...(await pageSourcesOf(repoConfig, cloneDir))];
  const dates = {};
  const queue = [...sources];
  const worker = async () => {
    for (let next = queue.shift(); next; next = queue.shift()) {
      const [page, file] = next;
      const text = await fs.readFile(path.join(cloneDir, file), "utf8");
      if (SECTION_STARTING_PAGE.test(text)) continue;
      const date = await authorDate(cloneDir, file);
      if (date) dates[`${repoConfig.docType}/${page}`] = date;
    }
  };
  await Promise.all(Array.from({ length: 8 }, worker));
  return Object.fromEntries(Object.entries(dates).sort(([a], [b]) => a.localeCompare(b)));
}

/**
 * Record the dates of a repository's pages. Run with the clone updated.
 * @returns {Promise<string | null>} the file, when it changed
 */
export async function writeLastModified(repoConfig, cloneDir) {
  if (!repoConfig.lastModified) return null;
  const file = lastModifiedFileFor(repoConfig);
  const text = JSON.stringify(await lastModifiedOf(repoConfig, cloneDir), null, 2) + "\n";
  if ((await fs.pathExists(file)) && (await fs.readFile(file, "utf8")) === text) return null;
  await fs.outputFile(file, text);
  return file;
}
