/**
 * One-time migration for P3-49: fill the `<code-block src="…"/>` tags the
 * translations were made with.
 *
 * Writerside takes the tag in Markdown too (lincheck-model-checking has two,
 * in a <tabs>), and the docs pipeline now fills it as it does on a topic
 * (expandCodeBlockTags in MarkdownProcessor.mjs). The translations made
 * before still have the tag, which the site shows as an empty code block.
 *
 * Each translated page with such a tag is paired with its upstream page, and
 * the tag is filled from the snippets directory of that page's writerside.cfg,
 * as a sync does. Only the tags change: the rest of the translation stays.
 *
 *   node --import tsx scripts/expand-code-block-tags.mjs [--write]
 *
 * Upstream clones are expected where the pipeline puts them, at the commits
 * of the last sync; see tools/pipeline/utils/upstream-pairs.mjs. Without
 * --write it only lists what it would change.
 */
import fs from "fs";
import path from "path";
import { eachTranslatedDoc } from "../tools/pipeline/utils/upstream-pairs.mjs";
import { expandCodeBlockTags } from "../tools/pipeline/processors/MarkdownProcessor.mjs";
import { snippetsDirOf } from "../tools/pipeline/sync-strategies/strategy-kotlin.mjs";

const write = process.argv.includes("--write");
const TAG = /<code-block\b[^>]*\ssrc="/;

// The docs directory holding writerside.cfg, from a page anywhere under it
function snippetsDirFor(sourcePath) {
  for (let dir = path.dirname(sourcePath); dir !== path.dirname(dir); dir = path.dirname(dir)) {
    if (fs.existsSync(path.join(dir, "writerside.cfg"))) return snippetsDirOf(dir);
  }
  return null;
}

let changed = 0;
let failed = 0;
for await (const { targetPath, sourcePath } of eachTranslatedDoc({
  onMissingClone: (docType) => console.warn(`No upstream clone for ${docType}, skipped`),
})) {
  const content = fs.readFileSync(targetPath, "utf8");
  if (!TAG.test(content)) continue;

  const snippets = sourcePath && snippetsDirFor(sourcePath);
  if (!snippets) {
    console.error(`✗ ${targetPath}: no upstream page or snippets directory`);
    failed++;
    continue;
  }

  const filled = await expandCodeBlockTags(content, snippets, targetPath);
  if (TAG.test(filled)) {
    console.error(`✗ ${targetPath}: a tag could not be filled`);
    failed++;
  }
  if (filled === content) continue;

  changed++;
  console.log(`${write ? "✓" : "would fill"} ${targetPath}`);
  if (write) fs.writeFileSync(targetPath, filled);
}

console.log(`${changed} page(s) ${write ? "filled" : "to fill"}, ${failed} failed`);
if (failed) process.exitCode = 1;
