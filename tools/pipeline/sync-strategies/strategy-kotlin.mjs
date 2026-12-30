import {defaultStrategy} from "./strategy.mjs";
import {copyFlatten} from "../utils/fsUtils.mjs";
import path from "path";
import fs from "fs-extra";
import {processTopicFileAsync} from "../processors/TopicProcessor.mjs";
import {syncSidebar} from "../processors/SidebarProcessor.mjs";
import {expandIncludesForTask} from "../utils/writerside-include.mjs";
import {movedPagesFromTree, pagesOfTree} from "../utils/moved-pages.mjs";
import {syncLabels} from "../utils/writerside-labels.mjs";
import {expandCodeSnippetsInDir, snippetsDirOf} from "../processors/MarkdownProcessor.mjs";
import {copyVersionFile as copyVariables} from "../utils/version-file.mjs";
import {assertExercises, copyHiddenFiles, HIDDEN_FILES_DIR} from "../utils/hidden-files.mjs";

// Upstream pages the site leaves out. The last two are in kr.tree but 404 on
// kotlinlang.org (P3-51). Their marks, hidden="true" and <no-index/>, do not
// tell: js-react and code-style-migration-guide have both and are published.
const REDUNDANT_FILES = ["kotlin-mascot.md", "debugging.md", "test-page.md", "components-stability-pre-1.4.md"];

/**
 * The Kotlin tree links Multiplatform pages by their kotlinlang.org address
 * (https://kotlinlang.org/docs/multiplatform/x.html), as kotlinlang.org links
 * them within the site. Point them at this site's KMP docs, or keep the
 * address for a page it lacks (P3-52).
 * @param {string} href
 */
export function multiplatformHref(href) {
    const match = /^https:\/\/kotlinlang\.org\/docs\/multiplatform\/([^#?]+)\.html([#?].*)?$/.exec(href);
    if (!match) return href;
    const [, page, suffix = ""] = match;
    return fs.pathExistsSync(`docs/kmp/${page}.md`) ? `/kmp/${page}${suffix}` : href;
}

/**
 * SyncStrategy of the Kotlin documentation family: Writerside docs whose
 * topics (<root>/topics/**) are flattened into <root>/, with one .tree
 * there; their pages all go to docs/kotlin/.
 * @param {string} root - Docs directory of the repository
 * @param {(repoConfig: object) => {candidates: string[], target: string} | null} [versionFile]
 *   The repository's Writerside variables (paths in the clone) to copy into
 *   docs/.vitepress/variables/<target>, read by the site for %name% variables
 */
export function kotlinFamilyStrategy(root, versionFile = () => null) {
    /** <root>/**\/x.md or .topic → <root>/x.md */
    const mapDocPath = (file) => {
        const name = path.posix.basename(file).replace(/\.topic$/, ".md");
        return REDUNDANT_FILES.includes(name) ? null : `${root}/${name}`;
    };

    const findTree = async (repoPath) => {
        const docsPath = path.join(repoPath, root);
        if (!(await fs.pathExists(docsPath))) return null;
        const tree = (await fs.readdir(docsPath)).find(doc => doc.endsWith(".tree"));
        return tree ? path.join(docsPath, tree) : null;
    };

    const getPublishedPages = async (repoPath) => {
        const tree = await findTree(repoPath);
        const pages = tree ? await pagesOfTree(tree) : null;
        // A tree without topics is broken or reshaped, not a site without pages
        if (!pages || pages.size === 0) return null;
        return new Set([...pages].map((page) => `${root}/${page}`));
    };

    const copyVersionFile = async (context, repoConfig) => {
        const versions = versionFile(repoConfig);
        if (versions) await copyVariables(context, repoConfig, versions.candidates, versions.target);
    };

    return {
        ...defaultStrategy,

        /**
         * @override
         */
        getDocPatterns: () => [`${root}/**/*.md`, `${root}/**/*.topic`],

        /**
         * @override
         */
        mapDocPath,

        /**
         * @override
         */
        getMovedPages: async (repoPath) => {
            const tree = await findTree(repoPath);
            return tree ? movedPagesFromTree(tree) : new Map();
        },

        /**
         * @override
         * kotlinlang.org publishes the topics of the repository's tree. The
         * docs directory also keeps files it no longer publishes: the stubs
         * kotlinx.coroutines left where its guide's chapters were (basics.md:
         * "The documentation has been moved to …", served as a redirect),
         * Dokka's README.md.
         */
        getPublishedPages,

        postSync: async (repoPath, context, repoConfig) => {
            await copyVersionFile(context, repoConfig);
            await syncLabels(repoPath, context, repoConfig.docType);

            // Each repository of the family has one tree in its docs directory (kr.tree, kc.tree, ...)
            const tree = await findTree(repoPath);
            if (tree) {
                await syncSidebar(tree, repoConfig.sidebarId, "", multiplatformHref);
            } else {
                console.warn(`  ⚠️  Warning: no .tree file found in ${path.join(repoPath, root)}`);
            }
        },

        /**
         * @override
         */
        postDetect: async (repoConfig, task) => {
            const repoPath = repoConfig.cloneDir;

            console.log(`  Running Kotlin postDetect: Flattening directory - ${repoPath}...`);
            const originDocsPath = path.join(repoPath, root, "topics");
            const docsPath = path.join(repoPath, root);
            if (await fs.pathExists(originDocsPath)) {
                await copyFlatten(originDocsPath, docsPath);
            }
            console.log(`  Flattening finished - ${repoPath}`);

            console.log(`  Running Kotlin postDetect: Remove redundant files - ${repoPath}...`);
            for (const file of REDUNDANT_FILES) {
                const filePath = path.join(docsPath, file);
                if (await fs.pathExists(filePath)) {
                    await fs.remove(filePath);
                }
            }
            console.log(`  Remove redundant files finished - ${repoPath}`);

            console.log(`  Running Kotlin postDetect: Expand includes - ${repoPath}`);
            expandIncludesForTask(task, docsPath, root);

            // Writerside fills ```…``` {src="x"} blocks from the snippets
            // directory named in writerside.cfg (kotlin-web-site: docs/snippets)
            const snippetsPath = snippetsDirOf(docsPath);
            if (snippetsPath) {
                console.log(`  Running Kotlin postDetect: Expand code snippets from ${snippetsPath}`);
                await expandCodeSnippetsInDir(docsPath, snippetsPath);
                await assertExercises(docsPath, snippetsPath);
            }

            console.log(` Running Kotlin postDetect: Convert topic files - ${repoPath}`);
            const docs = await fs.readdir(docsPath);
            const topicFiles = docs.filter(doc => doc.endsWith(".topic"));
            for (const topic in topicFiles) {
                const topicPath = path.join(docsPath, topicFiles[topic]);
                await processTopicFileAsync(topicPath, docsPath)
                await fs.remove(topicPath);
            }
            console.log(`  Convert topic files finished - ${repoPath}`);

            console.log(` Running Kotlin postDetect: Change detected path - ${repoPath}`);
            // Map to flattened doc path, convert .topic -> .md
            const published = await getPublishedPages(repoPath);
            task.files = task.files.map(mapDocPath).filter((file) => file && (!published || published.has(file)));
            console.log(`  Mapped ${task.files.length} files: ${task.files.join("\n")}`);
            console.log(`  Change detected path finished - ${repoPath}`);
        },

        /**
         * @override
         */
        postTranslate: async (context, repoConfig) => {
            await copyVersionFile(context, repoConfig);

            // The test files the Kotlin tour's exercises run with (P1-13)
            const snippetsPath = snippetsDirOf(path.join(repoConfig.cloneDir, root));
            if (snippetsPath) {
                const {copied, missing} = await copyHiddenFiles(path.join(repoConfig.cloneDir, root), snippetsPath);
                if (copied.length) context.gitAddPaths.add(HIDDEN_FILES_DIR);
                for (const file of missing) console.error(`  ❌ Hidden file not found: ${file} (in ${snippetsPath})`);
                console.log(`  Copied ${copied.length} hidden file(s) to ${HIDDEN_FILES_DIR}`);
            }

            console.log(`  Handling Kotlin assets: Copying images - ${repoConfig.cloneDir}... `);
            const {src, dest} = repoConfig.assets;
            const srcPath = path.join(repoConfig.cloneDir, src);
            if (await fs.pathExists(srcPath)) {
                await fs.ensureDir(dest);
                await copyFlatten(srcPath, dest);
                context.gitAddPaths.add(dest); // 将目标目录加入待提交列表
            } else {
                console.warn(
                    `  ⚠️  Warning: Asset source directory not found: ${srcPath}`
                );
            }
        },
    };
}

export {snippetsDirOf};

/** kotlin-web-site, kotlinx.coroutines, dokka, lincheck, api-guidelines: docs in docs/ */
export const kotlinStrategy = kotlinFamilyStrategy("docs", (repoConfig) =>
    repoConfig?.id === "kotlin-web-site"
        ? {candidates: ["docs/v.list", "docs/variables/v.list"], target: "kotlin.v.list"}
        : null
);

/**
 * kotlinx.serialization: the docs kotlinlang.org publishes are in
 * docs-website/ (serialization.tree, included by kotlin-web-site's tree as
 * "serialization"), with their own variables.
 */
export const kotlinSerializationStrategy = kotlinFamilyStrategy("docs-website", () => ({
    candidates: ["docs-website/v.list"],
    target: "serialization.v.list",
}));
