import fs from "fs-extra";
import { execa } from "execa";

/**
 * Upstreams whose docs site shows the latest release, not a branch: Spring
 * AI's docs.spring.io/spring-ai/reference is the newest vX.Y.Z (P2-104).
 * Their config names the release synced last as `branch` and sets
 * `followReleases`, the tags that are releases; each sync takes the newest
 * of those, never one older than `branch`.
 */

/** "v2.1.10" → [2, 1, 10] */
const versionOf = (tag) => (tag.match(/\d+/g) ?? []).map(Number);

function compareVersions(a, b) {
  const x = versionOf(a), y = versionOf(b);
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    const d = (x[i] ?? 0) - (y[i] ?? 0);
    if (d) return d;
  }
  return 0;
}

/**
 * The newest release among tags, or `floor` when none is newer.
 * @param {string[]} tags
 * @param {RegExp} pattern - The tags that are releases (not milestones or RCs)
 * @param {string} floor - The release synced last
 */
export function newestRelease(tags, pattern, floor) {
  return tags.filter((tag) => pattern.test(tag)).reduce((best, tag) => (compareVersions(tag, best) > 0 ? tag : best), floor);
}

/**
 * The branch or tag to sync: the newest release for an upstream that follows
 * releases, else the configured branch. Without the tags (network), the
 * configured one.
 */
export async function branchToSync(repoConfig, url) {
  if (!repoConfig.followReleases) return repoConfig.branch;
  const listed = await execa("git", ["ls-remote", "--tags", "--refs", url], { reject: false });
  if (listed.exitCode !== 0) {
    console.warn(`  ⚠️  Could not list the tags of ${repoConfig.repo}: syncing ${repoConfig.branch}`);
    return repoConfig.branch;
  }
  const tags = listed.stdout.split("\n").map((line) => line.split("refs/tags/")[1]).filter(Boolean);
  return newestRelease(tags, repoConfig.followReleases, repoConfig.branch);
}

/**
 * What the site has of an upstream: the commit synced last for one that
 * follows releases (its `branch` may be older), else its branch.
 */
export function syncedRef(repoConfig) {
  const branch = repoConfig.branch.replace(/^origin\//, "");
  if (!repoConfig.followReleases || !fs.existsSync(repoConfig.lastCheckFile)) return branch;
  return fs.readFileSync(repoConfig.lastCheckFile, "utf8").trim() || branch;
}
