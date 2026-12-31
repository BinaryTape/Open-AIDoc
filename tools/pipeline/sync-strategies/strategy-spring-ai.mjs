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
  const withoutExt = (file) => file.replace(/\.md$/, "");
  const movedPages = new Map([...(await springAiMovedPages(repoPath))].map(([from, to]) => [withoutExt(from), withoutExt(to)]));
  const converted = [];
  for (const file of files) {
    if (!file.endsWith(".adoc")) {
      converted.push(file);
      continue;
    }
    const page = path.posix.relative(PAGES_DIR, file.replaceAll("\\", "/")).replace(/\.adoc$/, "");
    const source = await fs.readFile(path.join(repoPath, file), "utf8");
    const markdown = convertAntoraPage(source, { page, module, pageTitles, imageBase: "/spring-ai/", movedPages });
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

/**
 * Where upstream moved its pages: a page lists the pages it replaces in its
 * header, `:page-aliases: api/chatclient.adoc, api/chat.adoc`, and Antora
 * redirects those addresses to it (docs.spring.io answers 301). 2.1.1 moved
 * 139 of the 142 pages of 2.1.0 so (P2-104).
 * @param {string} repoPath - The clone
 * @returns {Promise<Map<string, string>>} old page → new page, as .md under the pages directory
 */
export async function springAiMovedPages(repoPath) {
  const moved = new Map();
  const pagesDir = path.join(repoPath, PAGES_DIR);
  if (!(await fs.pathExists(pagesDir))) return moved;
  for (const file of (await glob("**/*.adoc", { cwd: pagesDir, posix: true })).sort()) {
    const source = await fs.readFile(path.join(pagesDir, file), "utf8");
    for (const alias of pageAliases(source)) moved.set(mapSpringAiDocPath(alias), mapSpringAiDocPath(file));
  }
  return moved;
}

/** The pages of this module a page's header names in :page-aliases:. */
export function pageAliases(source) {
  // The header: up to the first blank line after the title
  const lines = source.replace(/\r\n/g, "\n").split("\n");
  const title = lines.findIndex((line) => /^=\s/.test(line));
  const end = lines.findIndex((line, i) => i > title && line.trim() === "");
  const header = lines.slice(0, end < 0 ? lines.length : end);
  return header
    .filter((line) => line.startsWith(":page-aliases:"))
    .flatMap((line) => line.slice(":page-aliases:".length).split(","))
    .map((alias) => alias.trim())
    // ROOT:api/x.adoc is this module; another module or component is not a page here
    .map((alias) => alias.replace(/^ROOT:/, ""))
    .filter((alias) => alias.endsWith(".adoc") && !alias.includes(":"));
}

export const springAiStrategy = {
  ...defaultStrategy,

  getDocPatterns: () => [`${PAGES_DIR}/**/*.adoc`],

  mapDocPath: mapSpringAiDocPath,

  getMovedPages: springAiMovedPages,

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
