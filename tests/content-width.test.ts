import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'

// The body column of Writerside pages, as on kotlinlang.org and ktor.io (P2-45):
// text 706px at most, 328px on a 375px phone and 668px at 1280px (both
// measured with a 15px scrollbar, as there); tables, tab groups, collapsible
// blocks and chapters as wide as the column, up to 870px (P2-65)
const css = readFileSync('docs/.vitepress/styles/ws-content-width.css', 'utf8').replace(/\r\n/g, '\n').replace(/\/\*[\s\S]*?\*\//g, '')
const vitepress = readFileSync('node_modules/vitepress/dist/client/theme-default/components/VPDoc.vue', 'utf8')
const SCOPE = '.Layout.doc-framework--writerside'

/** The declarations of `selector` inside `@media (query)` (or outside any). */
function declarations(selector: string, query?: string): Record<string, string> {
  let body = css
  if (query) {
    const at = css.indexOf(`@media (${query})`)
    expect(at, query).toBeGreaterThan(-1)
    const next = css.indexOf('@media', at + 1)
    body = css.slice(css.indexOf('{', at) + 1, next < 0 ? undefined : next)
  } else {
    body = css.slice(0, css.indexOf('@media'))
  }
  const rule = [...body.matchAll(/([^{}]+)\{([^}]*)\}/g)].find((m) =>
    m[1].split(/,(?![^(]*\))/).map((s) => s.trim()).includes(selector))
  expect(rule, selector).toBeDefined()
  return Object.fromEntries(rule![2].split(';').map((d) => d.split(':').map((s) => s.trim())).filter((d) => d[0]))
}
const px = (value: string) => Number(value.replace('px', ''))

describe('the body column of Writerside pages', () => {
  it('is loaded with the documentation styles', () => {
    expect(readFileSync('docs/.vitepress/theme/docs-components.ts', 'utf8')).toMatch(/^import '\.\.\/styles\/ws-content-width\.css'$/m)
  })

  it('is at most 870px wide, its text 706px, lists 716px and the title 820px', () => {
    expect(declarations(`${SCOPE} .VPDoc.has-aside .content-container`)).toEqual({ 'max-width': '870px' })
    const WIDE = '.ws-table, .ws-tabs-container, .ws-collapse, .ws-chapter'
    for (const box of ['.ws-chapter', '.ws-tabcontent']) {
      expect(declarations(`:where(${SCOPE} .vp-doc ${box} > :not(${WIDE}))`)).toEqual({ 'max-width': 'min(706px, 100%)' })
      expect(declarations(`:where(${SCOPE} .vp-doc ${box} > :is(ul, ol))`)).toEqual({ 'max-width': 'min(716px, 100%)' })
    }
    expect(declarations(`:where(${SCOPE} .vp-doc > div > :not(${WIDE}, h1))`)).toEqual({ 'max-width': 'min(706px, 100%)' })
    expect(declarations(`:where(${SCOPE} .vp-doc .ws-collapse > :not(summary, ${WIDE}))`)).toEqual({ 'max-width': 'min(706px, 100%)' })
    expect(declarations(`:where(${SCOPE} .vp-doc > div > h1)`)).toEqual({ 'max-width': 'min(820px, 100%)' })
    expect(declarations(`${SCOPE} .VPDoc .VPDocFooter`)).toEqual({ 'max-width': '706px' })
  })

  it('has tables as wide as the column, scrolling in their box when wider', () => {
    expect(declarations(`${SCOPE} .vp-doc .ws-table`)).toMatchObject({ 'overflow-x': 'auto' })
    expect(declarations(`${SCOPE} .vp-doc .ws-table > table`)).toMatchObject({ display: 'table', width: '100%' })
  })

  it('is 328px on a 375px phone', () => {
    const doc = declarations(`${SCOPE} .VPDoc`, 'max-width: 959px')
    expect(375 - 15 - px(doc['padding-left']) - px(doc['padding-right'])).toBe(328)
  })

  it('keeps code blocks inside the screen on phones, and the label over the title', () => {
    // VitePress pulls code blocks 24px out on phones, past the 16px now left.
    // Without a sidebar ktor.io lines the label up with the title, its
    // background starting 24px before it (P2-75)
    expect(declarations(`${SCOPE} .ws-topic-label`, 'max-width: 959px').left).toBe('0')
    expect(declarations(`${SCOPE} .ws-topic-label-background`, 'max-width: 959px').left).toBe('-24px')
    for (const selector of [`${SCOPE} .vp-doc div[class*='language-']`, `${SCOPE} .vp-code-group .tabs`, `${SCOPE} .vp-code-block-title-bar`]) {
      expect(declarations(selector, 'max-width: 639px'), selector).toMatchObject({ 'margin-left': '0', 'margin-right': '0' })
    }
  })

  it('is 668px at 1280px, beside a 210px outline', () => {
    const query = 'min-width: 1280px'
    const doc = declarations(`${SCOPE} .VPDoc`, query)
    const aside = declarations(`${SCOPE} .VPDoc .aside`, query)
    const outline = px(declarations(`${SCOPE} .VPDoc .aside-container`, query).width)
    expect(outline).toBe(210)
    expect(px(aside['max-width'])).toBe(px(aside['padding-left']) + outline)
    expect(declarations(`${SCOPE} .VPDoc .content`, query)).toEqual({ 'padding-right': '0' })
    // VitePress: the sidebar 272px, the page and its content 32px from it
    expect(vitepress).toMatch(/\.content \{\s*padding: 0 32px 128px;/)
    const column = 1280 - 15 - 272 - 32 - 32 - px(aside['max-width']) - px(doc['padding-right'])
    expect(column).toBe(668)
  })

  it('leaves the other documentation alone', () => {
    for (const [selector] of css.matchAll(/^\s*([^@{}\n][^{}]*)\{/gm)) {
      for (const one of selector.split(/,(?![^(]*\))/)) expect(one.trim().replace(/^:where\(/, '').startsWith(SCOPE), one).toBe(true)
    }
  })
})
