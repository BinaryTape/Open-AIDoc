import { isWritersideDoc } from '../../../utils/doctype-utils'

// The row markdown-it-ws-secondary-label makes of a page's labels
const LABELS = '<div class="ws-labels">'
// The row is HTML of its own at the top level, as a block or inline token
const HTML = new Set(['html_block', 'html_inline'])

/**
 * The "Edit page · Last modified" line under a Writerside page's title (P2-2):
 * `<PageEditInfo />` right after the first H1 of a Markdown page. A title
 * with a label, or a topic's, is a <TopicTitle>, which adds the line itself.
 * The component shows nothing on a page without a recorded date.
 *
 * kotlinlang.org puts the page's secondary labels on the same line, first:
 * when the HTML blocks under the title (<show-structure>, <web-summary>…)
 * include the labels' row, it moves up into one row with the line:
 *
 *   <div class="ws-subtitle"><div class="ws-labels">…</div><PageEditInfo /></div>
 */
export default function markdownItWsEditInfo(md: any) {
  md.core.ruler.push('ws_edit_info', (state: any) => {
    if (!isWritersideDoc(state.env)) return
    const tokens = state.tokens
    const open = tokens.findIndex((t: any) => t.type === 'heading_open' && t.tag === 'h1')
    if (open < 0) return
    const close = tokens.findIndex((t: any, i: number) => i > open && t.type === 'heading_close')
    if (close < 0) return

    let content = '<PageEditInfo />\n'
    for (let i = close + 1; i < tokens.length && HTML.has(tokens[i].type); i++) {
      if (tokens[i].content.startsWith(LABELS)) {
        content = `<div class="ws-subtitle">${tokens[i].content.trim()}<PageEditInfo /></div>\n`
        tokens.splice(i, 1)
        break
      }
    }
    const line = new state.Token('html_block', '', 0)
    line.content = content
    tokens.splice(close + 1, 0, line)
  })
}
