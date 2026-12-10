import { readFileSync } from 'node:fs'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { revealActiveItem } from '../docs/.vitepress/theme/sidebar-active'

const read = (path: string) => readFileSync(path, 'utf8').replace(/\r\n/g, '\n')
/** The declarations of the first rule for exactly `selector` */
function rule(css: string, selector: string): string {
  const m = [...css.matchAll(/([^{}]+)\{([^}]*)\}/g)].find((r) => r[1].replace(/\/\*[\s\S]*?\*\//g, '').trim() === selector)
  expect(m, selector).toBeDefined()
  return m![2]
}

// kotlinlang.org, ktor.io, Material and Docusaurus show no language name in
// the corner of a code block; VitePress does (P2-69)
describe('the language name of a code block', () => {
  it('is hidden', () => {
    expect(rule(read('docs/.vitepress/theme/style.css'), ".vp-doc div[class*='language-'] > span.lang")).toContain('display: none')
  })
})

// ktor.io's TL;DR box (.micro-format__content): 8px between its lines, a
// #474749 border in the dark theme; ours had none and stayed light (P2-73)
describe('the TL;DR box', () => {
  const vue = read('docs/.vitepress/component/TLDR.vue')
  it('spaces its lines 8px apart', () => {
    expect(rule(vue, '.ws-tldr :deep(p:not(:empty) ~ p:not(:empty))')).toContain('margin-top: 8px')
  })
  it('has the dark border in the dark theme', () => {
    expect(rule(vue, '.dark .ws-tldr')).toContain('border-color: #474749')
    // scoped CSS turns ':global(.dark) .ws-tldr' into a rule for .dark alone
    expect(vue).not.toContain(':global(')
  })
})

// The official sites wrap a long title in the outline on the right; ours cut it
// with "…" (P2-77)
describe('the outline on the right', () => {
  it('wraps long titles, a line still 32px high', () => {
    for (const [file, selector] of [
      ['docs/.vitepress/theme/OutlineItem.vue', '.outline-link'],
      ['docs/.vitepress/theme/AsideOutline.vue', '.outline-page-title'],
    ]) {
      const decls = rule(read(file), selector)
      expect(decls, file).not.toMatch(/white-space: nowrap|text-overflow/)
      expect(decls, file).toContain('line-height: 20px')
      expect(decls, file).toContain('padding: 6px 0')
    }
  })
})

// kotlinlang.org and ktor.io scroll the sidebar to the current page's item,
// only as far as needed; VitePress leaves it at the top (P2-78)
describe('the current page in the sidebar', () => {
  afterEach(() => vi.unstubAllGlobals())
  /** A sidebar 900px high from the top of the screen, 64px of it under the top bar */
  function sidebar(itemTop: number) {
    vi.stubGlobal('getComputedStyle', () => ({ paddingTop: '64px' }))
    const item = { getBoundingClientRect: () => ({ top: itemTop, bottom: itemTop + 32 }) }
    return {
      scrollTop: 0,
      clientHeight: 900,
      getBoundingClientRect: () => ({ top: 0 }),
      querySelector: (selector: string) => (selector === '.is-active > .item' ? item : null),
    } as any
  }

  it('scrolls down to an item below the screen, just far enough', () => {
    const s = sidebar(1130)
    revealActiveItem(s)
    expect(s.scrollTop).toBe(1130 + 32 - 900)
  })

  it('scrolls up to an item under the top bar', () => {
    const s = sidebar(20)
    s.scrollTop = 500
    revealActiveItem(s)
    expect(s.scrollTop).toBe(500 - 44)
  })

  it('leaves the sidebar alone when the item is in view, or there is none', () => {
    const s = sidebar(400)
    revealActiveItem(s)
    expect(s.scrollTop).toBe(0)
    revealActiveItem(null)
  })

  it('runs on every page', () => {
    expect(read('docs/.vitepress/theme/index.ts')).toMatch(/^\s+useSidebarActiveItem\(\)$/m)
  })
})
