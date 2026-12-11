import { isWritersideDoc } from "../../../utils/doctype-utils";

// Writerside's <video> becomes a <YouTubeVideo> in markdown-it-ws-video (P1-12).
export default function markdownItWsRename(md) {
    md.core.ruler.push('ws_def_title', (state) => {
        if (isWritersideDoc(state.env)) renameDefinitionTitles(state.tokens);
    });

    md.core.ruler.push('ws_list_style', (state) => {
        if (isWritersideDoc(state.env)) forEachHtml(state.tokens, listStyleAsType);
    });

    md.core.ruler.push('ws_anchor', (state) => {
        if (isWritersideDoc(state.env)) forEachHtml(state.tokens, anchorAsLink);
    });

    md.core.ruler.push('ws_bare_code_tabs', (state) => {
        if (isWritersideDoc(state.env)) tabBareCodeBlocks(state);
    });

    // After the attributes of `{type="alpha-lower"}` are set (VitePress's
    // curly_attributes rule): HTML letters a list with type="a" (P2-48).
    md.core.ruler.push('ws_markdown_list_type', (state) => {
        if (!isWritersideDoc(state.env)) return;
        for (const token of state.tokens) {
            if (token.type === 'ordered_list_open' && token.attrGet('type') === 'alpha-lower') token.attrSet('type', 'a');
        }
    });
}

function forEachHtml(tokens: any[], rewrite: (html: string) => string): void {
    for (const token of tokens) {
        if (token.type === 'html_block' || token.type === 'html_inline') {
            token.content = rewrite(token.content);
        } else if (token.type === 'inline' && token.children) {
            for (const child of token.children) {
                if (child.type === 'html_inline') child.content = rewrite(child.content);
            }
        }
    }
}

/**
 * `<anchor name="x"/>` marks a place to link to (dokka-cli, in a table cell
 * and in a `<def>`). kotlinlang.org writes it as `<a name="x">`; the
 * browser knew no <anchor>, so a link to #x went nowhere (P2-99).
 */
export function anchorAsLink(html: string): string {
    return html.replace(/<anchor\s+name\s*=\s*(["'])([^"']+)\1\s*\/?>(?:\s*<\/anchor>)?/gi, '<a id="$2" class="ws-anchor"></a>');
}

// The names kotlinlang.org gives the languages on tabs
const LANGUAGE_NAMES: Record<string, string> = {
    kotlin: 'Kotlin', groovy: 'Groovy', java: 'Java', xml: 'XML', json: 'JSON', yaml: 'YAML',
    javascript: 'JavaScript', typescript: 'TypeScript', swift: 'Swift', bash: 'Bash', shell: 'Shell',
};
const languageName = (lang: string) => LANGUAGE_NAMES[lang] ?? lang.charAt(0).toUpperCase() + lang.slice(1);

/**
 * `<tabs>` can hold code blocks with no `<tab>` around them
 * (compatibility-guide-15): kotlinlang.org makes each block a tab named for
 * its language. Tabs.vue takes its labels from `<tab title>`, so ours were
 * empty (P2-97). Give each such block its tab. A block in a `<tab>`, or in
 * the `<TabItem>` of Ktor's pages, already has one.
 */
export function tabBareCodeBlocks(state: any): void {
    const tokens = state.tokens;
    let tabs = 0, tab = 0;
    for (let i = 0; i < tokens.length; i++) {
        const token = tokens[i];
        if (token.type === 'html_block') {
            for (const [, close, name, self] of token.content.matchAll(/<(\/?)(tabs|tab|tabitem)\b[^>]*?(\/?)>/gi)) {
                if (self) continue;
                const step = close ? -1 : 1;
                if (name.toLowerCase() === 'tabs') tabs += step; else tab += step;
            }
        } else if (token.type === 'fence' && tabs > 0 && tab === 0) {
            const lang = token.info.trim().split(/[\s{]/)[0];
            const open = new state.Token('html_block', '', 0);
            open.content = `<tab title="${escapeAttribute(languageName(lang || 'text'))}">\n`;
            const close = new state.Token('html_block', '', 0);
            close.content = '</tab>\n';
            tokens.splice(i, 1, open, token, close);
            i += 2;
        }
    }
}

const escapeAttribute = (text: string) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

const LIST_TYPES = new Set(['bullet', 'decimal', 'none', 'alpha-lower']);

/**
 * A list can name its type as a style, `<list style="decimal">`
 * (ktor server-auto-reload), which ktor.io numbers as it does
 * `<list type="decimal">`. Vue drops a style that is no CSS, so List.vue
 * would never see it: write it as the type (P2-47).
 */
export function listStyleAsType(html: string): string {
    return html.replace(/<list\b[^>]*>/gi, (tag) => {
        if (/\stype\s*=/i.test(tag)) return tag;
        return tag.replace(/\sstyle\s*=\s*(["'])([\w-]+)\1/i, (attr, quote, value) =>
            LIST_TYPES.has(value) ? ` type=${quote}${value}${quote}` : attr);
    });
}

const TAG = /<(\/?)([a-zA-Z][\w-]*)(?:\s[^>]*?)?(\/?)>/g;
const VOID_ELEMENTS = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);

/**
 * Writerside titles a definition with a `<title>` that holds markup:
 *
 *   <def id="pingIntervalMillis"><title><code>pingIntervalMillis</code></title>…</def>
 *
 * Vue parses `<title>` as RCDATA, as HTML does: its content stays text, so the
 * page showed "<code>pingIntervalMillis</code>". Rename the title of a `<def>`
 * to `<def-title>`, an element Vue parses as such; Def.vue reads it.
 *
 * A blank line can put the title in a later HTML block than its `<def>`, so
 * the open tags are followed across the page's HTML tokens, in order. Other
 * `<title>`s (panels, cards, link groups) are left alone.
 */
export function renameDefinitionTitles(tokens: any[]): void {
    const open: string[] = [];
    const renamed: boolean[] = []; // one per open <title>
    const rewrite = (html: string) => html.replace(TAG, (tag, close: string, tagName: string, selfClosing: string) => {
        const name = tagName.toLowerCase();
        if (close) {
            const i = open.lastIndexOf(name);
            if (i >= 0) open.length = i;
            return name === 'title' && renamed.pop() ? '</def-title>' : tag;
        }
        if (selfClosing || VOID_ELEMENTS.has(name)) return tag;
        const isDefTitle = name === 'title' && open.at(-1) === 'def';
        if (name === 'title') renamed.push(isDefTitle);
        open.push(name);
        return isDefTitle ? '<def-title' + tag.slice('<title'.length) : tag;
    });

    for (const token of tokens) {
        if (token.type === 'html_block' || token.type === 'html_inline') {
            token.content = rewrite(token.content);
        } else if (token.type === 'inline' && token.children) {
            for (const child of token.children) {
                if (child.type === 'html_inline') child.content = rewrite(child.content);
            }
        }
    }
}
