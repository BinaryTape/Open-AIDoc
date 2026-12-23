import { addLinkTooltips, linkTooltip } from '../../../utils/link-tooltips'

/**
 * Puts the tooltip of a link in the text on it, `data-tooltip="…"`, as
 * ktor.io and kotlinlang.org do (utils/link-tooltips.ts, P2-95), on Markdown
 * links and on `<a href>`. <Links> has its own (component/Link.vue).
 * A core rule after the link rewriter's, on the site's hrefs.
 */
export default function markdownItWsLinkTooltip(md: any) {
  md.core.ruler.push('ws_link_tooltip', (state: any) => {
    const page = state.env?.relativePath
    if (!page) return
    const tooltipOf = (href: string) => linkTooltip(page, href)
    for (const token of state.tokens) {
      if (token.type === 'html_block' || token.type === 'html_inline') token.content = addLinkTooltips(token.content, tooltipOf)
      for (const child of token.children ?? []) {
        if (child.type === 'html_inline') child.content = addLinkTooltips(child.content, tooltipOf)
        // Not the "#" of a heading
        if (child.type !== 'link_open' || /header-anchor/.test(child.attrGet('class') ?? '')) continue
        const text = tooltipOf(child.attrGet('href') ?? '')
        if (text) child.attrSet('data-tooltip', text)
      }
    }
  })
}
