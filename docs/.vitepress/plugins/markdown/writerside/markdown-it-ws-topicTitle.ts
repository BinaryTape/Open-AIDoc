import { slugify } from '@mdit-vue/shared'

// A heading's id, as Writerside writes it: {id="x"}, {id='x'} or {id=x}
// (kotlin/whatsnew24: `## New features {id=new-stable-features}`).
const TITLE_ID_RE = /\s*\{id=(?:"([^"]+)"|'([^']+)'|([^\s"'}]+))\}\s*$/

/** The plain text of a title's inline tokens, as VitePress takes it for a heading's anchor label. */
const plainText = (children: any[]) => children
    .filter((t) => t.type === 'text' || t.type === 'code_inline')
    .map((t) => t.content)
    .join('')

/** Drops a trailing {id="x"} from the title's inline tokens; markdown-it-attrs only reads it on a heading. */
function stripTitleId(children: any[]) {
    const last = [...children].reverse().find((t) => t.type === 'text')
    if (last && TITLE_ID_RE.test(last.content)) last.content = last.content.replace(TITLE_ID_RE, '')
}

/**
 * A heading with a primary label under it becomes a <TopicTitle>, which shows
 * the label above the heading. The title stays the heading's inline tokens, in
 * the component's slot, so it is rendered as any other heading's: inline code,
 * links (rewritten by the later core rules), variables (P2-92). It also gets the
 * # link VitePress gives other headings, which only finds heading_open tokens.
 */
export default function markdownItWsTopicTitle(md) {
    md.core.ruler.after('inline', 'ws_topic_title', state => {
        const tokens = state.tokens;

        for (let i = 0; i < tokens.length; i++) {
            if (tokens[i].type === 'heading_open') {
                const openTok = tokens[i];
                const inlineTok = tokens[i + 1];
                const closeTok = tokens[i + 2];
                const nextTok  = tokens[i + 3];

                if (
                    nextTok &&
                    nextTok.type === 'html_inline' &&
                    /^\s*<primary-label\b/.test(nextTok.content)
                ) {

                    const levelMatch = openTok.tag.match(/^h([1-6])$/);
                    const level = levelMatch ? levelMatch[1] : '';

                    const refMatch = nextTok.content.match(/ref="([^"]+)"/);
                    const labelRef = refMatch ? refMatch[1] : '';

                    const titleText = inlineTok.content;
                    const titleIdMatch = titleText.match(TITLE_ID_RE);
                    const titleId = titleIdMatch ? (titleIdMatch[1] ?? titleIdMatch[2] ?? titleIdMatch[3]) : slugify(titleText)
                    const titleTextWithoutId = titleText.replace(TITLE_ID_RE, '');

                    // Heading text goes into attribute values: an unescaped quote
                    // would end the attribute early and fail the whole site build.
                    const attr = (value: string) => md.utils.escapeHtml(value);
                    stripTitleId(inlineTok.children ?? [])
                    const anchorLabel = plainText(inlineTok.children ?? []) || titleTextWithoutId
                    const open = new state.Token('html_inline', '', 0)
                    open.content = `<TopicTitle id="${attr(titleId)}" level="${level}" title="${attr(anchorLabel)}" labelRef="${attr(labelRef)}">`
                    open.level = openTok.level
                    const close = new state.Token('html_inline', '', 0)
                    close.content = ` <a class="header-anchor" href="#${attr(titleId)}" aria-label="Permalink to “${attr(anchorLabel)}”">&#8203;</a></TopicTitle>`
                    close.level = openTok.level

                    // The label's token goes; the title's inline token stays, between the two
                    tokens.splice(i, 4, open, inlineTok, close);

                    i += 2;
                }
            }
        }
    });

    md.renderer.rules.html_inline = (tokens, idx) => tokens[idx].content;
};