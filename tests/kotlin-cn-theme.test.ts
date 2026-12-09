import { describe, expect, it, vi } from 'vitest'
import { readFileSync } from 'node:fs'

// Only the registration is under test: not VitePress's default theme (CSS) nor kotlin-cn's own layout
vi.mock('vitepress/theme', () => ({ default: {} }))
vi.mock('../sites/kotlin-cn/.vitepress/theme/KotlinLayout.vue', () => ({ default: {} }))

// The kotlin-cn satellite renders the same docs with the main site's Markdown plugins, so it needs the same
// components and styles; it registered its own list, which fell behind (no GifPlayer, no warning, and
// CodeBlock.vue after P1-9 removed it). Both now take them from theme/docs-components.ts (P3-38).
describe('the kotlin-cn theme', () => {
  const names = (register: (app: any) => void) => {
    const registered: string[] = []
    register({ component: (name: string) => registered.push(name), use() {} })
    return registered
  }

  it('registers every component the main site does', async () => {
    const { registerDocsComponents } = await import('../docs/.vitepress/theme/docs-components')
    const main = names(registerDocsComponents)
    expect(main).toEqual(expect.arrayContaining(['GifPlayer', 'warning', 'TopicTitle', 'tabs', 'spotlight']))

    const { default: theme } = await import('../sites/kotlin-cn/.vitepress/theme/index')
    expect(names((app) => theme.enhanceApp!({ app } as any))).toEqual(main)
  })

  it('loads the documentation styles of the main site', () => {
    const shared = readFileSync('docs/.vitepress/theme/docs-components.ts', 'utf8')
    const styles = [...shared.matchAll(/^import '\.\.\/styles\/([^']+)'/gm)].map((m) => m[1])
    expect(styles).toHaveLength(18)
    expect(styles).toEqual(expect.arrayContaining(['ws-label.css', 'ws-image-border.css', 'mk-admonition.css', 'mkdocs-grid-cards.css']))
    const main = readFileSync('docs/.vitepress/theme/index.ts', 'utf8')
    expect(main).not.toMatch(/^import '\.\.\/styles\//m)
  })
})
