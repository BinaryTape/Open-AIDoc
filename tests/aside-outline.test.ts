import { describe, expect, it, vi } from 'vitest'
import { createSSRApp, h, ref, shallowRef } from 'vue'
import { renderToString } from 'vue/server-renderer'

const page = ref({ title: '快速入門', relativePath: 'zh-Hant/kotlin/getting-started.md' })
vi.mock('vitepress', () => ({
  useData: () => ({ theme: ref({ outline: { level: [2, 3], label: '本頁內容' } }), page }),
}))
vi.mock('vitepress/dist/client/theme-default/composables/layout.js', () => ({
  useLayout: () => ({
    headers: shallowRef([{ title: 'Install', link: '#install', children: [{ title: 'Gradle', link: '#gradle' }] }]),
    hasLocalNav: ref(true),
  }),
}))
vi.mock('vitepress/dist/client/theme-default/composables/aside.js', () => ({ useAside: () => ({ isAsideEnabled: ref(true) }) }))

const { default: AsideOutline } = await import('../docs/.vitepress/theme/AsideOutline.vue')

async function render(relativePath: string) {
  page.value = { ...page.value, relativePath }
  const html = await renderToString(createSSRApp({ render: () => h(AsideOutline) }))
  return html.replace(/<!--[^>]*-->/g, '')
}

const label = (cls: string) => new RegExp(`<div aria-level="2" class="${cls}" id="doc-outline-aria-label" role="heading"[^>]*>\\s*本頁內容\\s*</div>`)

// The outline beside the page, as each upstream site has it (P2-38)
describe('the outline beside the page', () => {
  it('starts with the page title on Writerside pages, with its own title for screen readers only', async () => {
    const nav = await render('zh-Hant/kotlin/getting-started.md')
    expect(nav).toMatch(label('visually-hidden'))
    expect(nav).not.toContain('outline-title')
    const first = nav.indexOf('outline-page-title')
    expect(first).toBeGreaterThan(-1)
    expect(nav).toMatch(/<a class="outline-link outline-page-title" href="#" title="快速入門"[^>]*>快速入門<\/a>/)
    expect(nav.indexOf('href="#install"')).toBeGreaterThan(first)
    expect(nav).toContain('href="#gradle"')
    expect(await render('ktor/server-engines.md')).toContain('outline-page-title')
  })

  it('keeps its title and no title item on MkDocs pages, and has neither on Koin pages', async () => {
    const mkdocs = await render('zh-Hant/koog/agents/index.md')
    expect(mkdocs).toMatch(label('outline-title'))
    expect(mkdocs).not.toContain('outline-page-title')
    expect(mkdocs).toContain('href="#install"')

    const koin = await render('zh-Hant/koin/reference/koin-core/definitions.md')
    expect(koin).toMatch(label('visually-hidden'))
    expect(koin).not.toContain('outline-page-title')
  })
})

// ktor.io's outline shows the label of the page's title too, by its short name (P2-35)
describe('the page title item', () => {
  it('takes the title and the label of the page h1', async () => {
    const { pageTitleOf } = await import('../docs/.vitepress/utils/outline-page-title')
    const h1 = {
      id: '',
      childNodes: [{ nodeType: 3, textContent: 'Ktor Server 中的 WebSockets' }, { nodeType: 1, className: 'header-anchor', textContent: '#' }],
      dataset: { wsLabel: 'Server Plugin', wsLabelShort: 'S', wsLabelClass: 'ws-label--purple', wsLabelDescription: 'Server Plugin' },
    } as unknown as HTMLElement
    expect(pageTitleOf(h1, 'fallback')).toEqual({
      title: 'Ktor Server 中的 WebSockets', link: '#', label: 'S', labelClass: 'ws-label--purple', labelDescription: 'Server Plugin',
    })
    const plain = { id: 'idioms', childNodes: [{ nodeType: 3, textContent: '习惯用法 ' }], dataset: {} } as unknown as HTMLElement
    expect(pageTitleOf(plain, 'fallback')).toEqual({ title: '习惯用法', link: '#idioms' })
    expect(pageTitleOf(null, 'fallback')).toBeNull()
  })
})
