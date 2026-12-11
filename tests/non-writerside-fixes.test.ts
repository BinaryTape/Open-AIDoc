import { readFileSync } from 'node:fs'
import { beforeAll, describe, expect, it } from 'vitest'
import { createMarkdownRenderer, type MarkdownRenderer } from 'vitepress'
import { registerMarkdownPlugins } from '../docs/.vitepress/config/markdown.config'
import { getSidebarTitle } from '../docs/.vitepress/utils/sidebar-utils'

const read = (path: string) => readFileSync(path, 'utf8').replace(/\r\n/g, '\n')
/** The declarations of the first rule for exactly `selector` */
function rule(css: string, selector: string): string {
  const m = [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^}]*)\}/g)].find((r) => r[1].trim() === selector)
  expect(m, selector).toBeDefined()
  return m![2]
}
const style = read('docs/.vitepress/theme/style.css')

let md: MarkdownRenderer
beforeAll(async () => {
  md = await createMarkdownRenderer('docs', {
    attrs: { leftDelimiter: '{', rightDelimiter: '}', allowedAttributes: [] },
    config: (m) => registerMarkdownPlugins(m),
  })
})
const render = (src: string, relativePath: string) => md.renderAsync(src, { relativePath, cleanUrls: true })

// insert-koin.io shows `- [ ]` as a disabled checkbox in a list without
// bullets; ours showed a bullet and "[ ]" (P2-85)
describe('Koin task lists', () => {
  it('have disabled checkboxes, as Docusaurus renders them', async () => {
    const html = await render('- [ ] Update Kotlin\n- [x] Remove KSP\n- Plain item\n', 'koin/migration/from-ksp-to-compiler-plugin.md')
    expect(html).toContain('<ul class="contains-task-list">')
    expect(html).toContain('<li class="task-list-item"><input type="checkbox" disabled> Update Kotlin</li>')
    expect(html).toContain('<li class="task-list-item"><input type="checkbox" disabled checked> Remove KSP</li>')
    expect(html).toContain('<li>Plain item</li>')
  })

  it('a list in an item, and a loose list', async () => {
    const html = await render('- [ ] Outer\n  - [ ] Inner\n\n- [ ] Loose\n', 'ja/koin/setup/index.md')
    expect(html.match(/contains-task-list/g)).toHaveLength(2)
    expect(html).toContain('<input type="checkbox" disabled> Inner')
    expect(html).toContain('<p><input type="checkbox" disabled> Loose</p>')
  })

  it('only in Koin, and not in code', async () => {
    expect(await render('- [ ] Item\n', 'koog/index.md')).toContain('<li>[ ] Item</li>')
    expect(await render('- `[ ] code`\n', 'koin/index.md')).not.toContain('checkbox')
  })

  it('show no bullets and no indent', () => {
    expect(rule(style, '.vp-doc ul.contains-task-list')).toContain('list-style: none')
    expect(rule(style, '.vp-doc :not(.task-list-item) > ul.contains-task-list')).toContain('padding-left: 0')
  })
})

// docs.koog.ai: square buttons with a 2px border, 10px 32px inside, #4051b5;
// a solid amber BETA label with white text (P2-87)
describe('Koog buttons and the BETA label', () => {
  it('buttons as Material for MkDocs draws them', () => {
    const b = rule(style, '.vp-doc .md-button')
    for (const d of ['border: 2px solid #4051b5', 'border-radius: 2px', 'padding: 0.625em 2em', 'font-weight: 700']) expect(b).toContain(d)
    expect(rule(style, '.vp-doc .md-button--primary,\n.dark .vp-doc .md-button--primary')).toContain('background-color: #4051b5')
    expect(style).toMatch(/\.vp-doc \.md-button:hover,[^{]*\{[^}]*background-color: #4287ff/)
    expect(rule(style, '.vp-doc .md-button + .md-button')).toContain('margin-left: 0.25em')
  })

  it('the BETA label', () => {
    const b = rule(read('docs/.vitepress/styles/mkdocs-grid-cards.css'), '.vp-doc .beta-badge')
    for (const d of ['background-color: #f59e0b', 'color: #fff', 'font-size: 0.65em', 'border-radius: 0.25em']) expect(b).toContain(d)
  })
})

// Material for MkDocs and Docusaurus leave images and videos in the line;
// VitePress makes them blocks, so Koin's Maven badges each took a line (P2-88)
describe('images and videos in MkDocs and Docusaurus pages', () => {
  it('sit in the line', () => {
    expect(rule(style, '.Layout:is(.doc-framework--mkdocs, .doc-framework--docusaurus) .vp-doc :is(img, video)')).toMatch(/display: inline;\s*margin: 0;/)
  })
})

// The SQLDelight entry page took the title of the first other index page in
// the sidebar, "入门", instead of its own, "概览" (P2-90)
describe('a page title from the sidebar', () => {
  it('is the title of the page itself', () => {
    expect(getSidebarTitle('sqldelight/index.md')).toBe('概览')
    expect(getSidebarTitle('ja/sqldelight/index.md')).not.toBe(getSidebarTitle('ja/sqldelight/android_sqlite/index.md'))
    expect(getSidebarTitle('sqldelight/android_sqlite/index.md')).toBe('入门')
  })
})
