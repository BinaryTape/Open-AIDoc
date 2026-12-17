import fs from "fs";
import {
    fetchSnippet,
    getChapterTitle,
    getTopicTitle,
    processTopicContentAsync,
    replaceAsync,
    resolveCodeSnippetsDir,
} from "./TopicProcessor.mjs";
import path from "node:path";

/**
 * Full markdown processing pipeline (pure in-memory, no file I/O).
 * Applies Writerside XML tag processing (processTopicContentAsync) followed by
 * markdown-specific transformations (processMarkdownContent).
 * @param {string} filePath - File path (used for snippet/title resolution)
 * @param {string} content  - Raw markdown content
 * @returns {Promise<string>} Processed markdown content
 */
export async function processFullMarkdownContent(filePath, content) {
    let processedContent = await processTopicContentAsync(filePath, path.dirname(filePath), content);
    return await processMarkdownContent(filePath, processedContent);
}

export async function processMarkdownFile(filePath) {
    const content = fs.readFileSync(filePath, "utf-8");
    const processedContent = await processFullMarkdownContent(filePath, content);
    fs.writeFileSync(filePath, processedContent, "utf-8");
}

// A fence opens a code block at any indent: blocks in list items are indented
const FENCE = /^\s*(`{3,}|~{3,})/;

/**
 * Where the fenced code blocks of a page are, fences included.
 * @param {string} content
 * @returns {Array<[number, number]>} Start and end offsets of each block
 */
export function codeBlockRanges(content) {
    const ranges = [];
    let offset = 0;
    let fence = null;
    let start = 0;
    for (const line of content.split("\n")) {
        const match = line.match(FENCE);
        if (!fence && match) {
            fence = match[1];
            start = offset;
        } else if (fence && match && match[1][0] === fence[0] && match[1].length >= fence.length
            && !line.slice(line.indexOf(match[1]) + match[1].length).trim()) {
            ranges.push([start, offset + line.length]);
            fence = null;
        }
        offset += line.length + 1;
    }
    // An unclosed block runs to the end of the page, as in Markdown
    if (fence) ranges.push([start, content.length]);
    return ranges;
}

/**
 * `content.replace(pattern, replacer)`, leaving alone every match that
 * starts inside a fenced code block. A match may still span one: a table
 * row whose cell holds a code block is a row of the text.
 * @param {string} content
 * @param {RegExp} pattern - A global pattern
 * @param {(match: string, ...groups: string[]) => string} replacer
 * @returns {string}
 */
export function replaceOutsideCodeBlocks(content, pattern, replacer) {
    const ranges = codeBlockRanges(content);
    return content.replace(pattern, (match, ...args) => {
        const offset = args.at(-2);
        if (ranges.some(([start, end]) => offset >= start && offset < end)) return match;
        return replacer(match, ...args);
    });
}

// Attributes kept on the expanded block: the site folds it (code-block-attrs.ts).
// The others (src, include-lines, style, …) only shaped the block upstream.
const KEPT_ATTRS = /\b(?:collapsible|initial-collapse-state|default-state|collapsed-title|collapsed-title-line-number)=(?:"[^"]*"|'[^']*')/g;

/**
 * Fills each empty code block followed by a `{src="…"}` attribute line with
 * that file of the snippets directory (lines picked by `include-lines`, or
 * declarations by `include-symbol`), then each `<code-block src="…"/>` tag
 * (expandCodeBlockTags).
 * The folding attributes (collapsible, collapsed-title, …) stay on a line of
 * their own after the block. A snippet that cannot be read leaves the block
 * as it was and is reported, so the empty block does not go out unnoticed.
 * @param {string} content
 * @param {string} snippetsPath - Directory `src` is relative to
 * @param {string} [label] - Page named in the report
 */
export async function expandCodeSnippets(content, snippetsPath, label = "") {
    return replaceAsync(
        content,
        /```([^\n`]*)\n(\s*)```(?:\s*\n)?(\s*)\{([^}]*)\}/gm,
        async (match, language, indent, endIndent, attr) => {
            const src = /\bsrc="([^"]+)"/.exec(attr);
            if (!src) return match;

            const include_lines = /include-lines="([^"]+)"/.exec(attr);
            const ranges = include_lines ? include_lines[1].split(',') : [];
            const include_symbol = /include-symbol="([^"]+)"/.exec(attr);
            const code = await fetchSnippet(snippetsPath, src[1], ranges, include_symbol?.[1]);
            if (!code) {
                console.error(`  ❌ Snippet not found or empty: ${src[1]} (in ${snippetsPath}), used by ${label || "a page"}`);
                return match;
            }

            let lines = code.split("\n");

            const minIndent = Math.min(
                ...lines.map(line => {
                    const match = line.match(/^(\s*)/);
                    return match ? match[1].length : 0;
                })
            );

            lines = lines.map(line => line.slice(minIndent));

            const indentedCode = lines
                .map(line => indent + line)
                .join("\n");

            const rest = (attr.match(KEPT_ATTRS) ?? []).join(" ");
            return `\`\`\`${language}\n${indentedCode}\n${indent}\`\`\`` + (rest ? `\n${endIndent}{${rest}}` : "");
        }
    ).then(expanded => expandCodeBlockTags(expanded, snippetsPath, label));
}

const CODE_BLOCK_TAG = /<code-block\b([^>]*?)\s+src="([^"]+)"([^>]*?)\s*\/>/g;

/**
 * Fills each `<code-block src="…"/>` tag of the text as a topic's are
 * (processTopicContentAsync): the code goes in a `code` attribute, which the
 * site reads as it does on Ktor and KMP pages. Writerside takes the tag in
 * Markdown too, where a fenced block would not fit: lincheck-model-checking
 * has two in a <tabs>. A tag shown in a fenced code block stays as written;
 * one whose snippet cannot be read stays too, and is reported.
 * @param {string} content
 * @param {string} snippetsPath - Directory `src` is relative to
 * @param {string} [label] - Page named in the report
 */
/**
 * The snippets directory of a Writerside docs directory: `<snippets src="…"/>`
 * (kotlin-web-site, KMP) or `<snippets dir="…"/>` (lincheck) of its
 * writerside.cfg, relative to it. Null when it names none.
 * @param {string} docsPath - The directory holding writerside.cfg
 */
export function snippetsDirOf(docsPath) {
    const cfg = path.join(docsPath, "writerside.cfg");
    if (!fs.existsSync(cfg)) return null;
    const src = /<snippets\s+(?:src|dir)="([^"]+)"/.exec(fs.readFileSync(cfg, "utf-8"));
    return src ? path.join(docsPath, src[1]) : null;
}

/**
 * Fill the ```…``` {src="x"} blocks of every Markdown page in a flat
 * directory from the snippets directory, as Writerside does.
 * @param {string} docsPath - A flat directory of pages
 * @param {string} snippetsPath - Directory `src` is relative to
 */
export async function expandCodeSnippetsInDir(docsPath, snippetsPath) {
    for (const doc of fs.readdirSync(docsPath).filter((doc) => doc.endsWith(".md"))) {
        const docPath = path.join(docsPath, doc);
        const content = fs.readFileSync(docPath, "utf-8");
        const expanded = await expandCodeSnippets(content, snippetsPath, doc);
        if (expanded !== content) fs.writeFileSync(docPath, expanded, "utf-8");
    }
}

export async function expandCodeBlockTags(content, snippetsPath, label = "") {
    const ranges = codeBlockRanges(content);
    let out = "";
    let last = 0;
    for (const match of content.matchAll(CODE_BLOCK_TAG)) {
        if (ranges.some(([start, end]) => match.index >= start && match.index < end)) continue;
        const [tag, before, src, after] = match;
        const attrs = before + after;
        const lines = /include-lines="([^"]+)"/.exec(attrs);
        const symbol = /include-symbol="([^"]+)"/.exec(attrs);
        const code = (await fetchSnippet(snippetsPath, src, lines ? lines[1].split(",") : [], symbol?.[1]))
            .replace(/^\s*\n/, "")
            .replace(/\n\s*$/, "");
        if (!code) {
            console.error(`  ❌ Snippet not found or empty: ${src} (in ${snippetsPath}), used by ${label || "a page"}`);
            continue;
        }
        const kept = attrs
            .replace(/\s+(?:include-lines|include-symbol)="[^"]*"/g, "")
            .trim()
            .replace(/\s+/g, " ");
        const escaped = code
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/\n/g, "&#10;");
        out += content.slice(last, match.index) + `<code-block${kept ? " " + kept : ""} code="${escaped}"/>`;
        last = match.index + tag.length;
    }
    return out + content.slice(last);
}

export async function processMarkdownContent(filePath, content) {
    content = await expandCodeSnippets(content, resolveCodeSnippetsDir(path.dirname(filePath)), filePath);

    content = content.replace(
        /\[\[\[([^\|\]]+)\|([^\]]+)\]\]\]/g,
        (_, title, link) => {
            return `${title}`
        }
    );

    content = content
        .replace(/<\s*tabs\b([^>]*)>/gi, '<Tabs$1>')
        .replace(/<\s*\/\s*tabs\s*>/gi, '</Tabs>')
        .replace(/<\s*tab\b([^>]*)>/gi, '<TabItem$1>')
        .replace(/<\s*\/\s*tab\s*>/gi, '</TabItem>');

    content = content.replace(
        /<code>([\s\S]*?)(<\/code>|<\/code-block>)/g,
        (match, content, closing) => {
            const escapedContent = content
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/\*/g, "&#42;");
            return `<code>${escapedContent}</code>`;
        }
    );

    content = content.replace(
        /\[]\(([\s\S]*?)\)/g,
        (match, href) => {
            // Writerside fills an empty link with the title of its target
            const [page, anchor] = href.split('#');
            const targetFile = page ? path.join(path.dirname(filePath), page) : filePath;
            const title = (anchor !== undefined && getChapterTitle(targetFile, anchor))
                || (page && getTopicTitle(targetFile))
                || href;

            return `[${title}](${href})`
        }
    );

    // Only the rows of tables in the text: a row in a code block (an expanded
    // index.html, say) taken out of its indent would end the list item the
    // block is in, and the block with it (P3-25).
    content = replaceOutsideCodeBlocks(
        content,
        /(<tr>)([\s\S]*?)(<\/tr>)/g,
        (match, open, content, close) => {
            const normalized = content.trim();
            return `\n${open}\n${normalized}\n${close}\n`;
        }
    );

    content = content.replace(
        /<table>([\s\S]*?)<\/table>/g,
        (match, content) => {
            return match.replace(
                /\n```([^\n`]*)\n([\s\S]*?)```\n/gm,
                (match, lang, content) => {
                    const code = content
                        .replace(/^\s*\n/, '')
                        .replace(/\n\s*$/, '')
                        .replace(/&/g, '&amp;')
                        .replace(/</g, '&lt;')
                        .replace(/>/g, '&gt;')
                        .replace(/"/g, '&quot;')
                        .replace(/\n/g, '&#10;');
                    return `<code-block lang="${lang}" code="${code}"/>`;
                }
            )
        }
    );

    return content;
}