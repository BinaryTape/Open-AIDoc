/**
 * Mermaid diagrams (P1-14): a ```mermaid code block becomes a
 * <MermaidDiagram>, which draws it in the browser. Its source goes along
 * URI-encoded (no quotes, braces or tags left for the Vue template to read),
 * and the code block the other fence renderers make stays inside as the
 * fallback: the server-rendered page and readers without JavaScript see the
 * source, as before, and the page hydrates without a mismatch.
 *
 * Keyed on the block's language, not on pages: a diagram a later sync brings
 * in is drawn too. Register it after every other fence renderer, so it is
 * the outermost one and the code block inside is theirs.
 */
export default function markdownItMermaid(md: any) {
  const renderFence = md.renderer.rules.fence
  md.renderer.rules.fence = (tokens: any[], idx: number, options: any, env: any, self: any) => {
    const token = tokens[idx]
    const fallback = renderFence(tokens, idx, options, env, self)
    if (token.info.trim().split(/\s+/)[0] !== 'mermaid') return fallback
    return `<MermaidDiagram code="${encodeURIComponent(token.content)}">${fallback}</MermaidDiagram>\n`
  }
}
