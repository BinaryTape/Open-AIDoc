import type { ShikiTransformer, ThemedToken } from 'shiki'

const marker = /(\{\+\+|\+\+\}|\{--|--\}|\{==|==\})/
const opens: Record<string, string> = { '{++': 'critic-ins', '{--': 'critic-del', '{==': 'critic-mark' }

/**
 * Critic marks ({++ ++}, {-- --}, {== ==}) and a diff's + and - lines, as
 * Material for MkDocs shows them on SQLDelight's site (P2-83).
 *
 * The marks are taken out and the text between them gets a critic-ins,
 * critic-del or critic-mark class; in a diff, + and - lines get diff-ins and
 * diff-del. theme/style.css colours them. Shiki cannot: a theme's background
 * colours reach only ANSI code.
 */
export default function shikiRemoveDiffMarker(): ShikiTransformer {
  return {
    name: 'shiki-transformer:critic-and-diff',
    tokens(lines) {
      return lines.map((line) => {
        let open: string | undefined
        const out: ThemedToken[] = []
        for (const token of line) {
          if (!open && !marker.test(token.content)) {
            out.push(token)
            continue
          }
          let offset = token.offset
          for (const piece of token.content.split(marker)) {
            if (marker.test(piece)) {
              open = opens[piece]
            } else if (piece) {
              const htmlAttrs = open ? { ...token.htmlAttrs, class: open } : token.htmlAttrs
              out.push({ ...token, content: piece, offset, htmlAttrs })
            }
            offset += piece.length
          }
        }
        return out
      })
    },
    line(node) {
      if (this.options.lang !== 'diff') return
      const text = node.children.map((span: any) => span.children?.[0]?.value ?? '').join('')
      if (/^(?:\+(?!\+\+ )|>)/.test(text)) this.addClassToHast(node, 'diff-ins')
      else if (/^(?:-(?!--(?: |$))|<)/.test(text)) this.addClassToHast(node, 'diff-del')
    },
  }
}
