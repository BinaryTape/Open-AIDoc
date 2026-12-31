import {DocsItemConfig} from "../docs.config";
import {SideLocaleConfig} from "../locales.config";
import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { parseTitleComment } from "../utils/title-comment";
import { substituteVariables, writersideVariables } from "../utils/writerside-variables";
import { progressPageOfPath } from "../utils/tour-progress";

// `withStatus: false` gives plain-text titles (no beta mark), for page headings.
export default function generateSidebar(localeConfig: SideLocaleConfig, docsConfig: DocsItemConfig, { withStatus = true } = {}) {
    let sidebarPrefixDir = localeConfig.lang === "zh-Hans" ? docsConfig.path : path.posix.join(localeConfig.lang, docsConfig.path);
    const relativePrefixDir = path.posix.join("docs", sidebarPrefixDir);
    sidebarPrefixDir = path.posix.join("/", sidebarPrefixDir);
    // A Writerside label can hold %variables%, as the page text does: KMP's
    // "Compose Multiplatform %org.jetbrains.compose-eap%" (P2-31)
    const variables = writersideVariables(docsConfig.type);
    return generateSidebarNode(localeConfig.lang, docsConfig.framework, docsConfig.type, sidebarPrefixDir, relativePrefixDir, withStatus, variables, docsConfig.officialUrl);
}

function generateSidebarNode(lang: string, framework: string, type: string, sidebarPrefixDir: string, relativePrefixDir: string, withStatus: boolean, variables: Record<string, string>, officialUrl?: DocsItemConfig["officialUrl"]) {
    const sidebarPath = `docs/.vitepress/sidebar/${type}.sidebar.json`;
    const sidebar = JSON.parse(fs.readFileSync(sidebarPath, 'utf8'));
    const locale: Record<string, string> = JSON.parse(fs.readFileSync(`docs/.vitepress/locales/${lang}.json`, 'utf8'));

    const localizeNode = (node): any => {
        const label =
            (node.text && locale[node.text]) ??
            (node.link ? getTitleFromMarkdown(framework, relativePrefixDir, node.link) : node.text);
        const plainText = label && substituteVariables(label, variables);
        // VitePress puts a label in as HTML: `Agent<I, O>` lost its `<I, O>` (P1-19).
        // Without the status it is a page heading, which is plain text.
        const localizedText = withStatus && plainText ? escapeLabel(plainText) : plainText;

        const status = withStatus && node.link && framework === 'MKDocs' ? getPageStatus(relativePrefixDir, node.link, locale) : '';

        const out = {
            ...node,
            text: localizedText && localizedText + status,
            link: node.link ? pageLink(sidebarPrefixDir, relativePrefixDir, node.link, officialUrl) : node.href ? localizeHref(lang, node.href) : undefined,
            collapsed: node.collapsed ?? undefined,
        };

        const footerText = framework === 'Writerside' && node.link ? pageTitle(relativePrefixDir, node.link, variables) : null;
        if (footerText && footerText !== out.text) out.docFooterText = footerText;

        if (node.include) {
            const includedSidebarPath = `docs/.vitepress/sidebar/${node.include}.sidebar.json`;
            const fallbackDocPath = path.join(relativePrefixDir, `${node.include}.md`);

            if (fs.existsSync(includedSidebarPath)) {
                // The included pages are in this doc type's directory, with its variables
                out.items = generateSidebarNode(lang, framework, node.include, sidebarPrefixDir, relativePrefixDir, withStatus, variables, officialUrl);
            } else if (fs.existsSync(fallbackDocPath)) {
                // Some upstream Writerside trees reference an optional child
                // documentation set that is not part of this repository. Keep
                // the existing local overview page reachable instead of
                // making the whole site configuration fail to load.
                out.link = `${sidebarPrefixDir}${node.include}`;
                delete out.include;
                delete out.items;
            } else {
                throw new Error(
                    `Sidebar "${type}" includes missing sidebar "${node.include}" ` +
                    `and no fallback document exists at "${fallbackDocPath}".`
                );
            }
        } else if (Array.isArray(node.items)) {
            out.items = node.items.map(localizeNode);
        } else {
            delete out.items;
        }

        delete out.progressTracking;
        if (withStatus && node.progressTracking && out.text && out.items) {
            out.text += progressCounter(out.items);
        }

        return out;
    };

    return sidebar.map(localizeNode);
}

/**
 * The route of a page. A new page can be missing in one language until its
 * translation passes the checks: there it links to the official site, where
 * known, instead of a 404. Back to the route once the page is in.
 */
function pageLink(sidebarPrefixDir: string, relativePrefixDir: string, link: string, officialUrl?: DocsItemConfig["officialUrl"]) {
    if (officialUrl) {
        const [, target, suffix] = link.match(/^([^?#]*)(.*)$/)!;
        const page = target === '' || target.endsWith('/') ? `${target}index` : target;
        if (!fs.existsSync(path.join(relativePrefixDir, `${page}.md`))) return officialUrl(page, suffix);
    }
    return `${sidebarPrefixDir}${link}`;
}

/**
 * The "0/7" after the title of a group whose pages count towards the reader's
 * progress, as on kotlinlang.org. It names the group's pages by their path
 * without the language (`kotlin/kotlin-tour-hello-world`): a page read in one
 * language is read in the others. theme/tour-progress.ts fills in the count
 * once the page is up, and marks the pages read in the sidebar (P2-4).
 */
function progressCounter(items: { link?: string }[]) {
    const pages = items.flatMap((item) => (item.link ? [progressPageOfPath(item.link)] : []));
    return ` <span class="ws-progress-counter" data-progress-pages="${pages.join(' ')}">0/${pages.length}</span>`;
}

// A site path in an href (/kotlin/x, linked from another doc type's sidebar)
// stays in the reader's language; URLs are left alone.
export function localizeHref(lang: string, href: string) {
    if (!href.startsWith('/') || href.startsWith('//') || lang === 'zh-Hans') return href;
    return `/${lang}${href}`;
}

function getTitleFromMarkdown(framework: string, rootDir: string, filePath: string) {
    const fullPath = path.join(rootDir, `${filePath}.md`);
    if (!fs.existsSync(fullPath)) return null;
    const content = fs.readFileSync(fullPath, "utf-8");

    switch (framework) {
        // Docusaurus falls back to the first H1 when a page sets no title.
        case 'Docusaurus' : const { data, content: body } = matter(content); return data.title || body.match(/^# (.+)$/m)?.[1] || null;
        case 'Writerside' : return getWritersideTitle(content) || null;
        case 'Antora' : return content.match(/^# (.+)$/m)?.[1] || null;
        default : break;
    }
}

// Material's navigation.status: a page with `status: beta` in its front matter
// gets a β after its title (styles/mk-admonition.css). Statuses without a
// message (`mkdocs.status.<status>`) are not shown.
export function getPageStatus(rootDir: string, filePath: string, locale: Record<string, string>) {
    const fullPath = path.join(rootDir, `${filePath}.md`);
    if (!fs.existsSync(fullPath)) return '';
    const status = matter(fs.readFileSync(fullPath, "utf-8")).data.status;
    const label = typeof status === 'string' && /^[\w-]+$/.test(status) ? locale[`mkdocs.status.${status}`] : undefined;
    if (!label) return '';
    const escaped = label.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
    return `<span class="mk-status mk-status--${status}" role="img" title="${escaped}" aria-label="${escaped}"></span>`;
}

/**
 * The title of a Writerside page, for the links to the previous and the next
 * page: kotlinlang.org and ktor.io name a page there by its title, not by its
 * label in the sidebar, which can be a mere "Overview" (P2-76). The sites of
 * the other frameworks show the label. As HTML, which VitePress puts it in as.
 */
function pageTitle(rootDir: string, filePath: string, variables: Record<string, string>) {
    const title = getTitleFromMarkdown('Writerside', rootDir, filePath.replace(/[?#].*$/, ''));
    return title && escapeLabel(substituteVariables(title, variables));
}

/** A label or title as HTML; an entity already in it stays one. */
function escapeLabel(text: string) {
    return text.replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;');
}

function getWritersideTitle(content: string) {
    const topicMatch = content.match(/<topic\s*([^>]*)>([\s\S]*?)<\/topic>/)
    if (topicMatch && topicMatch[1]) {
        const topicTitleMatch = topicMatch[1].match(/title="([^"]+)"/)
        return topicTitleMatch ? topicTitleMatch[1] : null;
    }
    const markdownTitle = parseTitleComment(content)
    const markdownHeaderMatch = content.match(/^# (.+)$/m)
    return markdownTitle ?? markdownHeaderMatch?.[1] ?? null;
}
