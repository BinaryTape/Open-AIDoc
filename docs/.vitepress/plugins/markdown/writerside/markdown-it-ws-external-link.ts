import { isWritersideDoc } from '../../../utils/doctype-utils'

const EXTERNAL_HREF = /(?<![:\w-])href\s*=\s*(["'])(?:https?:)?\/\//i

/**
 * A link to another site written in HTML (`<a href="https://…">`, as in the
 * TL;DR boxes of the Ktor pages) opens in a new tab with
 * `target="_blank" rel="noreferrer"`, as VitePress does for Markdown links
 * and ktor.io for all of them (P2-72). A link that says where to open is
 * left as it is; so it does not matter that the Writerside <topic> pages
 * render some HTML twice.
 */
export function openExternalLinksInNewTab(html: string): string {
  return html.replace(/<a\b([^>]*)>/gi, (tag, attrs: string) => {
    if (!EXTERNAL_HREF.test(attrs) || /(?<![:\w-])target\s*=/i.test(attrs) || attrs.trimEnd().endsWith('/')) return tag
    const rel = /(?<![:\w-])rel\s*=/i.test(attrs) ? '' : ' rel="noreferrer"'
    return `<a${attrs} target="_blank"${rel}>`
  })
}

export default function markdownItWsExternalLink(md: any) {
  md.core.ruler.push('ws_external_link', (state: any) => {
    if (!isWritersideDoc(state.env)) return
    for (const token of state.tokens) {
      if (token.type === 'html_block') token.content = openExternalLinksInNewTab(token.content)
      for (const child of token.children ?? []) {
        if (child.type === 'html_inline') child.content = openExternalLinksInNewTab(child.content)
      }
    }
  })
}
