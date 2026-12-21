import path from "path";
import fs from "fs-extra";

/**
 * The files Kotlin Playground runs a Writerside sample with but does not
 * show (P1-13). The Kotlin tour's exercises name them:
 *
 *   {kotlin-runnable="true" kotlin-target-platform="exercise"
 *    kotlin-hidden-files="ExerciseUtils.kt,tour/basics/HelloWorldTest.kt"}
 *
 * kotlinlang.org runs such a sample as JUnit tests with these files, paths
 * relative to the snippets directory of writerside.cfg (docs/snippets). The
 * site renders them into the page (markdown-it-ws-runnable.ts) from here.
 */
export const HIDDEN_FILES_DIR = "docs/.vitepress/kotlin-snippets";

const HIDDEN_FILES = /kotlin-hidden-files="([^"]*)"/g;

/** The hidden files a page's samples name, in order, once each. */
export function hiddenFilesOf(content) {
    const files = [...content.matchAll(HIDDEN_FILES)]
        .flatMap(([, list]) => list.split(","))
        .map((file) => file.trim())
        .filter(Boolean);
    return [...new Set(files)];
}

/**
 * Copy the hidden files the Markdown pages of a flat directory name from
 * the snippets directory into `dest`, as their paths say.
 * @returns {Promise<{copied: string[], missing: string[]}>}
 */
export async function copyHiddenFiles(docsPath, snippetsPath, dest = HIDDEN_FILES_DIR) {
    const names = new Set();
    for (const doc of (await fs.readdir(docsPath)).filter((doc) => doc.endsWith(".md"))) {
        hiddenFilesOf(await fs.readFile(path.join(docsPath, doc), "utf-8")).forEach((file) => names.add(file));
    }
    const copied = [];
    const missing = [];
    for (const file of [...names].sort()) {
        const from = path.join(snippetsPath, file);
        if (!(await fs.pathExists(from))) {
            missing.push(file);
            continue;
        }
        await fs.copy(from, path.join(dest, file));
        copied.push(file);
    }
    return {copied, missing};
}
