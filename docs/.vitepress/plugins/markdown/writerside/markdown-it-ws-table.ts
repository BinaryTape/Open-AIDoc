import { isWritersideDoc } from '../../../utils/doctype-utils'

const OPEN = '<div class="ws-table">'
const CLOSE = '</div>'

/**
 * Each table of a Writerside page in a box of its own,
 * `<div class="ws-table"><table>…</table></div>`, as kotlinlang.org and ktor.io
 * do (their `.table__wrapper`): the table takes the column's whole width, and
 * one wider than that scrolls inside the box (styles/ws-content-width.css,
 * P2-65). VitePress makes the table itself the scrolling block, which keeps
 * it as narrow as its content.
 *
 * Both Markdown tables and the HTML ones the pages also have (`<table>` in an
 * HTML block, its rows maybe in later blocks) are wrapped. HTML inside a
 * paragraph is left alone: tables are blocks, and the Writerside <topic>
 * pages render pieces of their blocks again inline, which would box a
 * table twice.
 */
export function wrapTables(html: string): string {
  return html.replace(/<table\b/gi, `${OPEN}<table`).replace(/<\/table\s*>/gi, `</table>${CLOSE}`)
}

export default function markdownItWsTable(md: any) {
  md.core.ruler.push('ws_table', (state: any) => {
    if (!isWritersideDoc(state.env)) return
    const tokens = state.tokens
    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i]
      if (token.type === 'table_open' || token.type === 'table_close') {
        const box = new state.Token('html_block', '', 0)
        box.content = token.type === 'table_open' ? OPEN : `${CLOSE}\n`
        tokens.splice(token.type === 'table_open' ? i : i + 1, 0, box)
        i++
      } else if (token.type === 'html_block') {
        token.content = wrapTables(token.content)
      }
    }
  })
}
