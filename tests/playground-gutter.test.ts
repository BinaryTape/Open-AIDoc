import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'

// P2-101: Kotlin Playground's stylesheet draws the gutter's warning and error
// marks, and every .icon, from https://try.kotlinlang.org/static/images/icons_all_sprite.svg,
// which is gone (404). The site's stylesheet replaces them.
const css = readFileSync('docs/.vitepress/styles/ws-runnable.css', 'utf8').replace(/\r\n/g, '\n')

const rule = (selector: string) => {
  // its own rule: at the start of a line, and the last one, after the shared
  // rule for both marks
  const at = css.lastIndexOf(`\n${selector} {`)
  const start = at < 0 ? -1 : at + 1
  return start < 0 ? '' : css.slice(start, css.indexOf('}', start))
}

describe('Kotlin Playground gutter marks (P2-101)', () => {
  it.each([
    ['.vp-doc .ws-runnable .ERRORgutter', '%23EF341E'],
    ['.vp-doc .ws-runnable .WARNINGgutter', '%2327282C'],
    ['.dark .vp-doc .ws-runnable .WARNINGgutter', '%23FFFFFF'],
  ])('draws %s from an inline SVG', (selector, colour) => {
    const body = rule(selector)
    expect(body).toContain('background-image: url("data:image/svg+xml,')
    expect(body).toContain(colour)
  })

  it('sizes the marks as kotlinlang.org does', () => {
    const body = rule('.vp-doc .ws-runnable .ERRORgutter,\n.vp-doc .ws-runnable .WARNINGgutter')
    expect(body).toContain('width: 16px')
    expect(body).toContain('height: 16px')
    expect(body).toContain('no-repeat 50% 50% / 16px auto')
  })

  it("keeps the sprite off VitePress's own .icon elements", () => {
    expect(rule('.Layout .icon')).toContain('background-image: none')
  })

  it('does not load anything from try.kotlinlang.org', () => {
    expect(css).not.toMatch(/url\(["']?https?:\/\/try\.kotlinlang\.org/)
  })
})
