/**
 * JetBrains Marketplace install buttons (P2-84).
 *
 * SQLDelight's IntelliJ plugin page (common/intellij_plugin.md) leaves an
 * empty element and has JetBrains' widget script draw a "Get from
 * Marketplace" button into it:
 *
 *   <span id='intellij-plugin-button'></span>
 *   <script src="https://plugins.jetbrains.com/assets/scripts/mp-widget.js"></script>
 *   <script>
 *     MarketplaceWidget.setupMarketplaceWidget('install', 8191, "#intellij-plugin-button");
 *   </script>
 *
 * markdown-it-remove-script drops page scripts, so the element stayed empty.
 * The button is rendered here instead, at build time, as a link to the
 * plugin's Marketplace page, drawn like the Writerside rock buttons
 * (styles/ws-button.css). The plugin id and the element come from the script
 * call, so a page synced later with the same call gets the button too.
 */
const WIDGET_CALL = /MarketplaceWidget\.setupMarketplaceWidget\(\s*(["'])install\1\s*,\s*(\d+)\s*,\s*(["'])#([\w-]+)\3\s*\)/g

const button = (pluginId: string) =>
  `<a class="ws-button ws-button--rock no-icon" href="https://plugins.jetbrains.com/plugin/${pluginId}" target="_blank" rel="noreferrer">Get from Marketplace</a>`

export default function markdownItMarketplaceButton(md: any) {
  md.core.ruler.push('marketplace_button', (state: any) => {
    const htmlTokens: any[] = []
    for (const token of state.tokens) {
      if (token.type === 'html_block' || token.type === 'html_inline') htmlTokens.push(token)
      for (const child of token.children ?? []) if (child.type === 'html_inline') htmlTokens.push(child)
    }

    const buttons = new Map<string, string>()
    for (const token of htmlTokens) {
      for (const [, , pluginId, , elementId] of token.content.matchAll(WIDGET_CALL)) buttons.set(elementId, pluginId)
    }
    if (!buttons.size) return

    for (const [elementId, pluginId] of buttons) {
      const openTag = new RegExp(`<[a-z][\\w-]*\\b[^>]*\\sid\\s*=\\s*(["'])${elementId}\\1[^>]*>`, 'i')
      const token = htmlTokens.find((t) => openTag.test(t.content) && !t.content.includes('<script'))
      if (token) token.content = token.content.replace(openTag, (tag: string) => tag + button(pluginId))
    }
  })
}
