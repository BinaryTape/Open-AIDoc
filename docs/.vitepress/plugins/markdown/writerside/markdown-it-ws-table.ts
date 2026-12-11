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

// A table Writerside writes without a header row gets this one to parse; the
// row is dropped again after parsing. U+2060 (word joiner) never starts a cell.
const NO_HEADER = '\u2060'
const QUOTE = /^(?:[ \t]*>)*[ \t]?/
const body = (line: string) => line.slice(line.match(QUOTE)![0].length).trim()
const isRow = (line: string) => body(line).startsWith('|')
const isDelimiterRow = (line: string) => /^\|?(?:\s*:?-+:?\s*\|)+\s*(?::?-+:?\s*)?$/.test(body(line))
const isAttributes = (line: string) => /^\{[^{}]*\}$/.test(body(line))

/**
 * Two ways Writerside writes a table that GFM reads otherwise (P2-98):
 *
 * - no header row: the table starts at the |---|---| line. GFM needs a
 *   header, so the lines stayed a paragraph of pipes. Writerside shows the
 *   rows alone.
 * - its attributes on the line right after the last row, `{style="none"}`.
 *   GFM takes that line for one more row, an empty one. With a blank line
 *   between, markdown-it-attrs gives them to the table, as Writerside does.
 */
export function normalizeTables(src: string): string {
  const lines = src.split('\n')
  const out: string[] = []
  let fence = false
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    if (/^(`{3,}|~{3,})/.test(body(line))) fence = !fence
    if (!fence) {
      const prefix = line.match(QUOTE)![0]
      if (isDelimiterRow(line) && body(lines[i - 1] ?? '') === '' && isRow(lines[i + 1] ?? '')) {
        const columns = body(line).replace(/^\||\|$/g, '').split('|').length
        out.push(`${prefix}| ${NO_HEADER} |${' |'.repeat(columns - 1)}`)
      } else if (isAttributes(line) && i > 0 && isRow(lines[i - 1])) {
        out.push(prefix.trimEnd())
      }
    }
    out.push(line)
  }
  return out.join('\n')
}

/**
 * `style="none"` is a table without a header (ktor.io's `no_header`): its
 * first row is a row like the others. The style is Writerside's, not CSS.
 */
function applyTableStyle(state: any, tokens: any[], open: number): void {
  const style = tokens[open].attrGet('style')
  const theadOpen = tokens[open + 1]?.type === 'thead_open' ? open + 1 : -1
  if (theadOpen >= 0) {
    const theadClose = tokens.findIndex((t: any, n: number) => n > theadOpen && t.type === 'thead_close')
    const head = tokens.slice(theadOpen + 1, theadClose)
    if (head[2]?.type === 'inline' && head[2].content === NO_HEADER) {
      tokens.splice(theadOpen, theadClose - theadOpen + 1)
    } else if (style === 'none') {
      for (const t of head) {
        if (t.type === 'th_open') t.type = 'td_open'
        if (t.type === 'th_close') t.type = 'td_close'
        if (t.tag === 'th') t.tag = 'td'
      }
      tokens.splice(theadOpen, theadClose - theadOpen + 1)
      const tbodyOpen = tokens.findIndex((t: any, n: number) => n > open && t.type === 'tbody_open')
      if (tbodyOpen >= 0) tokens.splice(tbodyOpen + 1, 0, ...head)
      else {
        const tbody = [new state.Token('tbody_open', 'tbody', 1), ...head, new state.Token('tbody_close', 'tbody', -1)]
        tokens.splice(theadOpen, 0, ...tbody)
      }
    }
  }
  if (style && !style.includes(':')) {
    tokens[open].attrs = tokens[open].attrs.filter(([name]: string[]) => name !== 'style')
    if (!tokens[open].attrs.length) tokens[open].attrs = null
  }
}

export default function markdownItWsTable(md: any) {
  md.core.ruler.after('normalize', 'ws_table_normalize', (state: any) => {
    if (isWritersideDoc(state.env)) state.src = normalizeTables(state.src)
  })
  md.core.ruler.push('ws_table', (state: any) => {
    if (!isWritersideDoc(state.env)) return
    const tokens = state.tokens
    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i]
      if (token.type === 'table_open') applyTableStyle(state, tokens, i)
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
