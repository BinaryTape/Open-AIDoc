import path from "path";
import fs from "fs-extra";
import { glob } from "glob";
import { defaultStrategy } from "./strategy.mjs";
import { writeSidebar } from "../processors/SidebarProcessor.mjs";

// Asciidoctor.js takes a while to load: only when Spring AI is synced, not
// whenever repos.config.mjs is imported
const asciidoc = () => import("../processors/AsciidocProcessor.mjs");

/**
 * docs.spring.io/spring-ai/reference is an Antora site: AsciiDoc pages under
 * spring-ai-docs/src/main/antora/modules/ROOT/pages, the sidebar in nav.adoc.
 * postDetect converts each changed page to Markdown beside its .adoc, which is
 * what the rest of the pipeline translates.
 */
export const ANTORA_DIR = "spring-ai-docs/src/main/antora";
export const PAGES_DIR = `${ANTORA_DIR}/modules/ROOT/pages`;
export const OFFICIAL_BASE = "https://docs.spring.io/spring-ai/reference/";

/** pages/x/y.adoc → pages/x/y.md */
export function mapSpringAiDocPath(file) {
  return file.replace(/\.adoc$/, ".md");
}

/** `chatclient/basics` → its page on docs.spring.io */
export function springAiOfficialUrl(page) {
  if (page === "index") return OFFICIAL_BASE;
  return `${OFFICIAL_BASE}${page.replace(/(^|\/)index$/, "$1")}${page.endsWith("index") ? "" : ".html"}`;
}

/**
 * Convert pages of the clone to Markdown, written beside the .adoc files.
 * @param {string} repoPath - The clone
 * @param {string[]} files - Paths in the clone (`…/pages/chatclient/basics.adoc`)
 * @returns {Promise<string[]>} The Markdown files, as paths in the clone
 */
export async function convertSpringAiPages(repoPath, files) {
  const { convertAntoraPage, loadAntoraModule, readPageTitles } = await asciidoc();
  const module = await loadAntoraModule(path.join(repoPath, ANTORA_DIR));
  const allPages = (await glob("**/*.adoc", { cwd: module.pagesDir, posix: true })).map((p) => p.replace(/\.adoc$/, ""));
  const pageTitles = await readPageTitles(module, allPages);
  const converted = [];
  for (const file of files) {
    if (!file.endsWith(".adoc")) {
      converted.push(file);
      continue;
    }
    const page = path.posix.relative(PAGES_DIR, file.replaceAll("\\", "/")).replace(/\.adoc$/, "");
    const source = await fs.readFile(path.join(repoPath, file), "utf8");
    const markdown = convertAntoraPage(source, { page, module, pageTitles, imageBase: "/spring-ai/" });
    const target = mapSpringAiDocPath(file);
    await fs.writeFile(path.join(repoPath, target), markdown, "utf8");
    converted.push(target);
  }
  return converted;
}

/**
 * Write the sidebar from nav.adoc.
 * @param {string} repoPath
 * @param {string} sidebarId
 * @param {(page: string) => boolean} [isLocal] - Pages not on this site link to docs.spring.io
 */
export async function syncSpringAiSidebar(repoPath, sidebarId, isLocal = () => true) {
  const navFile = path.join(repoPath, ANTORA_DIR, "modules/ROOT/nav.adoc");
  if (!(await fs.pathExists(navFile))) return;
  const { loadAntoraModule, parseAntoraNav, readPageTitles } = await asciidoc();
  const module = await loadAntoraModule(path.join(repoPath, ANTORA_DIR));
  const pages = (await glob("**/*.adoc", { cwd: module.pagesDir, posix: true })).map((p) => p.replace(/\.adoc$/, ""));
  const { nodes, translateKeys } = parseAntoraNav(await fs.readFile(navFile, "utf8"), {
    docType: sidebarId,
    isLocal,
    officialUrl: springAiOfficialUrl,
    pageTitles: await readPageTitles(module, pages),
  });
  await writeSidebar(sidebarId, nodes, translateKeys);
}

/**
 * Whether the site has a page: links to one it does not have yet (not
 * translated, or left pending) go to docs.spring.io instead of a 404.
 * @param {string} docType
 * @returns {(page: string) => boolean}
 */
export function hasSitePage(docType) {
  return (page) => fs.existsSync(path.join("docs", docType, `${page}.md`));
}

export const springAiStrategy = {
  ...defaultStrategy,

  getDocPatterns: () => [`${PAGES_DIR}/**/*.adoc`],

  mapDocPath: mapSpringAiDocPath,

  postSync: async (repoPath, context, repoConfig) => {
    await syncSpringAiSidebar(repoPath, repoConfig.sidebarId, hasSitePage(repoConfig.docType));
  },

  postDetect: async (repoConfig, task) => {
    // Every page, not only the changed ones: a page left pending by an
    // earlier run is retried from its Markdown, which this run has to write
    // too, even when upstream has not changed.
    const pages = await glob(`${PAGES_DIR}/**/*.adoc`, { cwd: repoConfig.cloneDir, posix: true });
    console.log(`  Running Spring AI postDetect: AsciiDoc → Markdown (${pages.length} page(s))...`);
    await convertSpringAiPages(repoConfig.cloneDir, pages);
    task.files = task.files.map((file) => (file.endsWith(".adoc") ? mapSpringAiDocPath(file) : file));
  },

  postTranslate: async (context, repoConfig) => {
    const { src, dest } = repoConfig.assets;
    const srcPath = path.join(repoConfig.cloneDir, src);
    if (await fs.pathExists(srcPath)) {
      await fs.ensureDir(dest);
      await fs.copy(srcPath, dest, { overwrite: true });
      context.gitAddPaths.add(dest);
    } else {
      console.warn(`  ⚠️  Warning: Asset source directory not found: ${srcPath}`);
    }
    // Again now the new pages are translated, so the sidebar links to them
    await syncSpringAiSidebar(repoConfig.cloneDir, repoConfig.sidebarId, hasSitePage(repoConfig.docType));
  },
};
