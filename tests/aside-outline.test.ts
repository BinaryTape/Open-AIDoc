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
