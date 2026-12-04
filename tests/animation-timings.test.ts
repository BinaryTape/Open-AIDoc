import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

// The transitions measured on the official sites (P2-9, 12-04): kotlinlang.org and
// ktor.io for Writerside pages, docs.koog.ai for MkDocs ones.
const read = (file: string) => readFileSync(file, 'utf8').replace(/\r\n/g, '\n')
const style = read('docs/.vitepress/theme/style.css')
const collapse = read('docs/.vitepress/styles/ws-collapse-section.css')

/** The declarations of the rule whose selector starts a line */
function rule(css: string, selector: string) {
  const at = css.indexOf(`\n${selector} {`)
  expect(at, selector).toBeGreaterThanOrEqual(0)
  return css.slice(at, css.indexOf('}', at))
}

describe('animations as on the official sites (P2-9)', () => {
  it('turns the collapse icon over 0.3s, as .collapse__icon', () => {
    expect(rule(collapse, '.vp-doc .ws-collapse__summary > :is(h2, h3, h4, h5, h6)::before')).toContain(
      'transition: transform 0.3s ease-in-out, background-color 0.3s linear;'
    )
  })

  it("changes a Writerside tab's colour over 0.2s, and its line at once", () => {
    expect(rule(style, '.ws-tab')).toContain('transition: color 0.2s cubic-bezier(0.4, 0, 0.2, 1);')
    expect(rule(style, '.ws-tabs-container .ws-tablist label::after')).not.toContain('transition')
  })

  it("changes an MkDocs tab's colour over 0.25s, and slides its line", () => {
    expect(rule(style, '.ws-tabs-static > .ws-tablist > .ws-tab')).toContain('transition: color 0.25s;')
    const sliding = rule(style, '.ws-tabs-static > .ws-tablist[data-indicator="sliding"]::before')
    expect(sliding).toContain('transition: width 0.225s, background-color 0.25s, transform 0.25s;')
    expect(sliding).toContain('transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);')
  })
})
