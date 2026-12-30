import path from "path";
import fs from "fs-extra";
import {parseCodeBlockAttrs} from "../../../docs/.vitepress/utils/code-block-attrs.ts";
import {fileList, isExercise, readExercise} from "../../../shared/exercise-files.ts";

/**
 * The files Kotlin Playground runs a Writerside sample with but does not
 * show (P1-13). The Kotlin tour's exercises name them:
 *
 *   {kotlin-target-platform="exercise" kotlin-hidden-files="ExerciseUtils.kt"
 *    kotlin-checks-file="tour/basics/kotlin-tour-hello-world/exercise.checks.yaml"}
 *
 * kotlinlang.org runs such a sample as JUnit tests with these files and the
 * tests the checks file names (shared/exercise-files.ts), paths relative to
 * the snippets directory of writerside.cfg (docs/snippets). The site renders
 * them into the page (markdown-it-ws-runnable.ts) from here.
 */
export const HIDDEN_FILES_DIR = "docs/.vitepress/kotlin-snippets";

const readFrom = (dir) => (file) => {
    const from = path.join(dir, file);
    return fs.pathExistsSync(from) ? fs.readFileSync(from, "utf-8") : null;
};

/** The attributes of a page's code blocks that name hidden files or are exercises. */
const blocksOf = (content) => content.split(/\r?\n/)
    .filter((line) => line.includes("kotlin-"))
    .map(parseCodeBlockAttrs)
    .filter((attrs) => attrs && (isExercise(attrs) || attrs["kotlin-hidden-files"]));

/** The hidden files a page's samples need, in order, once each. */
export function hiddenFilesOf(content, read = () => null) {
    const files = blocksOf(content).flatMap((attrs) => {
        const checksFile = attrs["kotlin-checks-file"];
        const named = [...fileList(attrs["kotlin-hidden-files"]), ...(checksFile ? [checksFile] : [])];
        // The tests a checks file names, once there is one to read
        return checksFile && read(checksFile) !== null ? [...named, ...readExercise(attrs, read).files] : named;
    });
    return [...new Set(files)];
}

async function markdownIn(docsPath) {
    const docs = (await fs.readdir(docsPath)).filter((doc) => doc.endsWith(".md"));
    return Promise.all(docs.map(async (doc) => [doc, await fs.readFile(path.join(docsPath, doc), "utf-8")]));
}

/**
 * Throw when the site could not run an exercise of the Markdown pages of a
 * flat directory: a missing file, or a form it does not know. Before the
 * pages are translated: they would lose their exercises without a word.
 */
export async function assertExercises(docsPath, snippetsPath) {
    const read = readFrom(snippetsPath);
    const problems = [];
    for (const [doc, content] of await markdownIn(docsPath)) {
        for (const attrs of blocksOf(content).filter(isExercise)) {
            try {
                readExercise(attrs, read);
            } catch (error) {
                problems.push(`${doc}${attrs.id ? `#${attrs.id}` : ""}: ${error.message}`);
            }
        }
    }
    if (problems.length) {
        throw new Error(`The site cannot run ${problems.length} exercise(s), see shared/exercise-files.ts:\n  ${problems.join("\n  ")}`);
    }
}

/**
 * Copy the hidden files the Markdown pages of a flat directory name from
 * the snippets directory into `dest`, as their paths say.
 * @returns {Promise<{copied: string[], missing: string[]}>}
 */
export async function copyHiddenFiles(docsPath, snippetsPath, dest = HIDDEN_FILES_DIR) {
    const names = new Set();
    for (const [, content] of await markdownIn(docsPath)) {
        hiddenFilesOf(content, readFrom(snippetsPath)).forEach((file) => names.add(file));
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
