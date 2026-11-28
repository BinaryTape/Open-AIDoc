import { describe, expect, it, vi } from 'vitest'
import { createSSRApp, h, ref, shallowRef } from 'vue'
import { renderToString } from 'vue/server-renderer'

vi.mock('vitepress', () => ({
  useData: () => ({
    theme: ref({ outline: { level: [2, 3], label: '本頁內容' } }),
    page: ref({ title: '快速入門', relativePath: 'zh-Hant/kotlin/getting-started.md' }),
  }),
}))
vi.mock('vitepress/dist/client/theme-default/composables/layout.js', () => ({
  useLayout: () => ({
    headers: shallowRef([{ title: 'Install', link: '#install', children: [{ title: 'Gradle', link: '#gradle' }] }]),
    hasLocalNav: ref(true),
  }),
}))
vi.mock('vitepress/dist/client/theme-default/composables/aside.js', () => ({ useAside: () => ({ isAsideEnabled: ref(true) }) }))

const { default: AsideOutline } = await import('../docs/.vitepress/theme/AsideOutline.vue')

// The outline on kotlinlang.org and ktor.io: no title above it, the page's title first (P2-38)
describe('the outline beside the page', () => {
  it('starts with the page title, and keeps its own title for screen readers only', async () => {
    const html = await renderToString(createSSRApp({ render: () => h(AsideOutline) }))
    const nav = html.replace(/<!--[^>]*-->/g, '')
    expect(nav).toMatch(/<div aria-level="2" class="visually-hidden" id="doc-outline-aria-label" role="heading"[^>]*>\s*本頁內容\s*<\/div>/)
    expect(nav).not.toContain('outline-title')
    const first = nav.indexOf('outline-page-title')
    expect(first).toBeGreaterThan(-1)
    expect(nav).toMatch(/<a class="outline-link outline-page-title" href="#" title="快速入門"[^>]*>快速入門<\/a>/)
    expect(nav.indexOf('href="#install"')).toBeGreaterThan(first)
    expect(nav).toContain('href="#gradle"')
  })
})
