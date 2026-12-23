import { isWritersideDoc, getDocType } from '../../../utils/doctype-utils'
import { pageMessage } from '../../../utils/page-messages'

/**
 * Writerside's inline tags the browser does not know (P2-71):
 *
 *   <format style="bold">…</format>              → <b>…</b>
 *   <format style="italic">…</format>            → <i>…</i>
 *   <tooltip term="classpath">…</tooltip>        → <span class="ws-tooltip" title="(definition)">…</span>
 *
 * as kotlinlang.org and ktor.io write them. Left as they were, Vue dropped
 * style="bold", which is no CSS, and nothing showed the definition. It comes
 * from the project's glossary.xml, which each sync registers in
 * locales/*.json as `glossary.<docType>.<term>` (writerside-glossary.mjs).
 *
 * A tag and its end can be in different tokens, so the open ones are followed
 * across the page. A <format> of another style is left alone, with its end.
 */
const TAG = /<(\/?)(format|tooltip)\b((?:[^>"']|"[^"]*"|'[^']*')*)>/gi
const STYLES: Record<string, string> = { bold: 'b', italic: 'i' }

const attribute = (attributes: string, name: string) =>
  attributes.match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i'))?.slice(1).find((value) => value !== undefined)?.trim()

export default function markdownItWsInlineTags(md: any) {
  md.core.ruler.push('ws_inline_tags', (state: any) => {
    if (!isWritersideDoc(state.env)) return
    const { relativePath } = state.env
    const open: { tag: string, end: string }[] = []

    const rewrite = (html: string) => html.replace(TAG, (whole, close: string, name: string, attributes: string) => {
      const tag = name.toLowerCase()
      if (close) {
        const i = open.findLastIndex((one) => one.tag === tag)
        return i < 0 ? whole : open.splice(i, 1)[0].end
      }
      if (attributes.endsWith('/')) return whole
      const [start, end] = tag === 'format' ? format(whole, attributes) : tooltip(attributes)
      open.push({ tag, end })
      return start
    })

    function format(whole: string, attributes: string): [string, string] {
      const element = STYLES[attribute(attributes, 'style')?.toLowerCase() ?? '']
      return element ? [`<${element}>`, `</${element}>`] : [whole, '</format>']
    }

    function tooltip(attributes: string): [string, string] {
      const term = attribute(attributes, 'term')
      const definition = pageMessage(relativePath, `glossary.${getDocType(state.env)}.${term}`)
      if (definition) return [`<span class="ws-tooltip" title="${md.utils.escapeHtml(definition)}">`, '</span>']
      console.warn(`[tooltip] ${relativePath ?? 'page'}: no term "${term}" in glossary.xml`)
      return ['<span>', '</span>']
    }

    for (const token of state.tokens) {
      // HTML at the start of a line can be an inline token outside any paragraph
      if (token.type === 'html_block' || token.type === 'html_inline') token.content = rewrite(token.content)
      for (const child of token.children ?? []) {
        if (child.type === 'html_inline') child.content = rewrite(child.content)
      }
    }
  })
}
