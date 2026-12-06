import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

// The icons kotlinlang.org and ktor.io draw in callouts and on collapsible code, read
// from their pages (12-06), against ours. The official paths are the same shapes as
// @rescui/icons 0.1.1's, written out by another optimiser; rasterised, the two differ
// by no pixel. Here they are compared by the 0.1.1 source they came from (P2-12).
const read = (file: string) => readFileSync(file, 'utf8').replace(/\r\n/g, '\n')
const icon = (name: string) => read(`docs/.vitepress/assets/icons/rescui/${name}_24.svg`)
const path = (svg: string) => svg.match(/ d="([^"]*)"/)?.[1]

describe('callout and collapsible code icons as on kotlinlang.org (P2-12)', () => {
  it.each([
    ['info', 'M12 21a9 9 0 110-18 9 9 0 010 18zM10.5 7.5a1.5 1.5 0 103 0 1.5 1.5 0 00-3 0zm-.5 4.54h1V18h2v-6a.96.96 0 00-.96-.96H10v1z'],
    ['warning', 'M12.946 3.552L21.52 18.4c.424.735.33 1.6-.52 1.6H3.856c-.85 0-1.817-.865-1.392-1.6l8.573-14.848a1.103 1.103 0 011.91 0zM13.49 16.5a1.5 1.5 0 10-3 0 1.5 1.5 0 003 0zM11 8v5h2V8h-2z'],
    ['error', 'M12 21a9 9 0 100-18 9 9 0 000 18zm3.351-13.765l1.414 1.414L13.414 12l3.289 3.288-1.415 1.415L12 13.414l-3.257 3.257-1.414-1.414L10.586 12 7.221 8.635l1.414-1.413L12 10.585l3.351-3.35z'],
  ])('%s is @rescui/icons 0.1.1', (name, d) => {
    const svg = icon(name)
    expect(svg).toContain(`@rescui/icons 0.1.1 (Apache-2.0), svg/${name}.svg`)
    expect(path(svg)).toBe(d)
  })

  it("draws the tip as 0.1.1's read without the reader, as the official tip icon", () => {
    // kotlinlang.org: M18.339 7a6.982 6.982 0 0 0-6.3 4 6.982 6.982 0 0 0-6.3-4H3v10h2.739a6.983
    // 6.983 0 0 1 6.3 4 6.582 6.582 0 0 1 6-4.033h2.994L21 7z — the book alone, 7 to 21
    const svg = icon('read')
    expect(svg).toContain('@rescui/icons 0.1.1 (Apache-2.0), svg/read.svg, modified')
    expect(path(svg)).toBe('M12.039 11a6.982 6.982 0 016.3-4H21l.033 9.967h-2.994a6.582 6.582 0 00-6 4.033 6.983 6.983 0 00-6.3-4H3V7h2.739a6.982 6.982 0 016.3 4z')
  })

  it('turns the collapsible code icon from ⊕ to ⊗ over 0.3s, as .code-collapse__icon', () => {
    const css = read('docs/.vitepress/styles/ws-code-collapse.css')
    const at = css.indexOf('\n.vp-doc .ws-code-collapse__summary::before {')
    const closed = css.slice(at, css.indexOf('}', at))
    expect(closed).toContain("url('../assets/icons/rescui/error_24.svg')")
    expect(closed).toContain('transform: rotate(-45deg);')
    expect(closed).toContain('transition: transform 0.3s ease-in-out;')
  })
})
