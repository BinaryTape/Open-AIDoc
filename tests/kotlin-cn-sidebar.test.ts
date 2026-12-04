import { describe, expect, it, vi } from 'vitest'

// The site's pages are copied in by kotlin-cn:prepare (not in git): the route check is
// replaced, to see what the sidebar hands to it
vi.mock('../sites/kotlin-cn/.vitepress/kotlin-cn-link-rewrite', () => ({
  installKotlinCnLinkRewrite: () => {},
  rewriteKotlinCnHref: (href: string) => `rewritten:${href}`,
}))

type Node = { text?: string; link?: string; href?: string; items?: Node[] }
const hrefs = (nodes: Node[]): string[] => nodes.flatMap((n) => [...(n.href ? [n.href] : []), ...hrefs(n.items ?? [])])

describe('kotlin-cn sidebars', () => {
  it('send an entry into another documentation where a link in a page goes', async () => {
    // KMP's "WebAssembly" entry is href: /kotlin/wasm-get-started; kept as it was, it
    // went to the main site's route on 133 pages (kotlin-cn:verify, P3-40)
    const { default: config } = await import('../sites/kotlin-cn/.vitepress/config.mts')
    const docs = (config.themeConfig as any).communityDocs as { key: string; sidebar: Node[] }[]
    const multiplatform = docs.find((d) => d.key === 'multiplatform')!
    expect(hrefs(multiplatform.sidebar)).toContain('rewritten:/kotlin/wasm-get-started')
    expect(docs.flatMap((d) => hrefs(d.sidebar)).filter((h) => !h.startsWith('rewritten:'))).toEqual([])
  }, 30_000) // loads the whole site configuration: 1.6s alone, near the 5s default under the full suite (P3-47)
})
