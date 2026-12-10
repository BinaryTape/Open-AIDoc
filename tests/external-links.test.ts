import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { docFrameworkClass } from '../docs/.vitepress/doc-frameworks'

// kotlinlang.org and ktor.io put a "↗" after an external link in the text (4px from it,
// in the link's colour and size), none after a card or a starting page's group of
// links; docs.koog.ai, Coil, SQLDelight (Material) and insert-koin.io (Docusaurus)
// none at all. VitePress drew its 11px grey arrow after every one (P2-5).
describe('the arrow after an external link', () => {
  it('knows the framework of each documentation from the page path', () => {
    expect(docFrameworkClass('kotlin/basic-syntax.md')).toBe('doc-framework--writerside')
    expect(docFrameworkClass('ja/ktor/server-routing.md')).toBe('doc-framework--writerside')
    expect(docFrameworkClass('zh-Hant/koog/agents/index.md')).toBe('doc-framework--mkdocs')
    expect(docFrameworkClass('sqldelight/index.md')).toBe('doc-framework--mkdocs')
    expect(docFrameworkClass('ko/koin/setup/koin.md')).toBe('doc-framework--docusaurus')
    expect(docFrameworkClass('index.md')).toBeNull()
  })

  it('puts it on the page as its pageClass, which VitePress sets on .Layout', async () => {
    const { default: config } = await import('../docs/.vitepress/config.mts')
    const page = (relativePath: string, frontmatter: Record<string, any> = {}) => {
      const data: any = { relativePath, filePath: relativePath, title: 'T', titleTemplate: undefined, description: '', headers: [], frontmatter, params: undefined }
      config.transformPageData!(data, {} as any)
      return data.frontmatter.pageClass
    }
    expect(page('kotlin/getting-started.md')).toBe('doc-framework--writerside')
    expect(page('koog/agents/index.md', { pageClass: 'wide' })).toBe('wide doc-framework--mkdocs')
    expect(page('index.md', { layout: 'HomeLayout' })).toBeUndefined()
  }, 30_000) // loads the whole site configuration

  it('draws the text arrow on Writerside pages, not after cards, and none on the other sites', () => {
    const css = readFileSync('docs/.vitepress/theme/style.css', 'utf8').replace(/\r\n/g, '\n')
    const block = (start: string) => {
      const i = css.indexOf(start)
      return i < 0 ? '' : css.slice(i, css.indexOf('}', i) + 1)
    }
    const arrow = block(".Layout.doc-framework--writerside :is(.vp-doc a[href*='://'], .vp-doc a[target='_blank']):not(:is(.no-icon, svg a, :has(img, svg), .ws-card-link, .ws-link-group a, .executable-fragment-wrapper a))::after {")
    for (const decl of ["content: '↗';", 'margin-left: 4px;', 'color: inherit;', 'background: none;', 'mask-image: none;']) expect(arrow).toContain(decl)
    // the size of the link's text, as on kotlinlang.org (13px is the smaller "Edit page" link's)
    expect(arrow).not.toContain('font-size')
    // VitePress's own arrow stays off (themeConfig.externalLinkIcon): the MkDocs and
    // Docusaurus sites keep none, as docs.koog.ai and insert-koin.io have
    expect(readFileSync('docs/.vitepress/config.mts', 'utf8')).not.toMatch(/externalLinkIcon\s*:\s*true/)
    expect(css.match(/content: '↗';/g)).toHaveLength(2)
  })

  it("leaves it off the Playground's link and puts it after the sidebar's links to other sites (P2-72)", () => {
    const css = readFileSync('docs/.vitepress/theme/style.css', 'utf8').replace(/\r\n/g, '\n')
    // "Open in Playground →" has none on kotlinlang.org
    expect(css).toContain('.ws-link-group a, .executable-fragment-wrapper a))::after {')
    // .toc-item--external::after on kotlinlang.org: the arrow 4px after the item's text
    const i = css.indexOf(".Layout.doc-framework--writerside .VPSidebar a[href*='://'] .text::after {")
    expect(i).toBeGreaterThan(-1)
    const sidebar = css.slice(i, css.indexOf('}', i))
    expect(sidebar).toContain("content: '↗';")
    expect(sidebar).toContain('margin-left: 4px;')
  })
})

// AOS animates the home pages' cards only; every route change loaded and started it (P2-9)
describe('AOS', () => {
  it('runs on the home pages only', async () => {
    const { usesAos } = await import('../docs/.vitepress/theme/home-aos')
    for (const home of ['docs/index.md', 'docs/ja/index.md', 'docs/ko/index.md', 'docs/zh-Hant/index.md']) {
      const layout = /^layout:\s*(\S+)/m.exec(readFileSync(home, 'utf8'))?.[1]
      expect(usesAos({ layout }), home).toBe(true)
    }
    expect(usesAos({ title: 'Basic syntax' })).toBe(false)
    expect(usesAos(undefined)).toBe(false)
    // the theme starts it only through home-aos.ts
    const theme = readFileSync('docs/.vitepress/theme/index.ts', 'utf8')
    expect(theme).not.toContain("import('aos')")
    expect(theme).toMatch(/usesAos\(router\.route\.data\.frontmatter\)\) startAos\(\)/)
  })
})
