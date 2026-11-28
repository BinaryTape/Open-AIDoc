import { isMkDocsDoc } from '../../../utils/doctype-utils'

/**
 * Joins a list a Markdown comment split in two, in MkDocs pages (P2-10).
 *
 * A comment line between two items, at the start of a line:
 *
 *     - `missingToolsConversionStrategy` defines …
 *
 *     [//]: # (TODO …)
 *
 *     - `responseProcessor` can be used …
 *
 * ends the list in markdown-it, so the page shows two lists. Python-Markdown
 * (docs.koog.ai) drops the comment and goes on with the same list.
 *
 * The comment leaves no token (common/markdown-it-remove-comments.ts), so the
 * first list's close is followed right away by the second one's open. Lists
 * of the same kind and marker that meet like that are joined; an ordered list
 * keeps counting from the first one. Anything that leaves a token between
 * them, a paragraph for one, keeps them apart.
 *
 * A blank line separates the two parts, so the joined list is loose, as
 * Python-Markdown makes it: every item is a paragraph, also those of a part
 * markdown-it found tight (one item after the comment).
 */
const LISTS: Record<string, string> = {
  bullet_list_close: 'bullet_list_open',
  ordered_list_close: 'ordered_list_open',
}

export default function markdownItMkListComment(md: any) {
  md.core.ruler.after('block', 'mk_list_comment', (state: any) => {
    if (!isMkDocsDoc(state.env)) return
    const tokens = state.tokens
    const opens: any[] = []
    const joined = new Set<any>()
    for (let i = 0; i < tokens.length; i++) {
      const t = tokens[i]
      if (t.type === 'bullet_list_open' || t.type === 'ordered_list_open') opens.push(t)
      if (!(t.type in LISTS)) continue
      const open = opens.pop()
      const next = tokens[i + 1]
      if (next?.type !== LISTS[t.type] || next.level !== t.level || next.markup !== t.markup) continue
      // The joined list ends where the second one did
      opens.push(open)
      if (open?.map && next.map) open.map[1] = next.map[1]
      joined.add(open)
      tokens.splice(i, 2)
      i--
    }

    // Loose: the paragraphs of its items shown (markdown-it hides them in a tight list)
    for (const open of joined) {
      const start = tokens.indexOf(open)
      const close = open.type.replace('_open', '_close')
      for (let i = start + 1; i < tokens.length; i++) {
        const t = tokens[i]
        if (t.type === close && t.level === open.level) break
        if ((t.type === 'paragraph_open' || t.type === 'paragraph_close') && t.level === open.level + 2) t.hidden = false
      }
    }
  })
}
