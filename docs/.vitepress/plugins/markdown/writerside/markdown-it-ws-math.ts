/**
 * Writerside's <math> holds TeX, not MathML:
 *
 *   The formula for the area is <math>πr^2</math>, where <math>r</math> is the radius.
 *
 * kotlinlang.org renders it with MathJax into an inline SVG at build time.
 * Left as it is, a browser reads it as an empty MathML element and shows
 * nothing (P3-28). Render it the same way here, with MathJax 3 and its TeX
 * font, as there, so the page needs no script for it.
 *
 * Spring AI's formulas are AsciiMath (Asciidoctor's `stem:[…]`), which the
 * AsciiDoc conversion writes as <math type="asciimath">; docs.spring.io draws
 * them with MathJax too (P1-19).
 *
 * The rule runs before inline parsing, so that markdown never sees the TeX
 * (its `\`, `_` and `*`), and on HTML blocks too, as in a <def>.
 */
import { mathjax } from 'mathjax-full/js/mathjax.js'
import { TeX } from 'mathjax-full/js/input/tex.js'
import { AsciiMath } from 'mathjax-full/js/input/asciimath.js'
import { SVG } from 'mathjax-full/js/output/svg.js'
import { liteAdaptor } from 'mathjax-full/js/adaptors/liteAdaptor.js'
import { RegisterHTMLHandler } from 'mathjax-full/js/handlers/html.js'
import { AllPackages } from 'mathjax-full/js/input/tex/AllPackages.js'

const MATH = /<math(?: type="(asciimath)")?>([\s\S]*?)<\/math>/g

const adaptor = liteAdaptor()
RegisterHTMLHandler(adaptor)

/** One formula to an inline SVG in a <span class="ws-math">, or undefined when MathJax cannot read it. */
function renderer(input: () => any): (source: string) => string | undefined {
  let convert: ((source: string) => string) | undefined
  return (source) => {
    convert ??= converter(input())
    return convert(source) || undefined
  }
}

function converter(InputJax: any): (source: string) => string {
  const doc = mathjax.document('', {
    InputJax,
    // Every formula draws its own glyphs, instead of pointing at ones defined in another
    OutputJax: new SVG({ fontCache: 'none' }),
  })
  return (source) => {
    const container = doc.convert(source, { display: false })
    const svg = adaptor.firstChild(container) as any
    // A TeX error comes out as a red message in the SVG, marked so
    if (adaptor.outerHTML(svg).includes('data-mjx-error')) return ''
    // Read out as the TeX it was written in
    adaptor.setAttribute(svg, 'aria-label', source)
    return `<span class="ws-math">${adaptor.outerHTML(svg)}</span>`
  }
}

export const renderTex = renderer(() => new TeX({ packages: AllPackages }))
export const renderAsciiMath = renderer(() => new AsciiMath({}))

const replaceMath = (content: string, path?: string) =>
  content.replace(MATH, (whole, type: string | undefined, source: string) => {
    const html = (type ? renderAsciiMath : renderTex)(source.trim())
    if (html) return html
    console.warn(`[ws-math] cannot render ${whole}${path ? ` in ${path}` : ''}`)
    return whole
  })

export default function markdownItWsMath(md: any) {
  md.core.ruler.before('inline', 'ws_math', (state: any) => {
    for (const token of state.tokens) {
      if ((token.type === 'inline' || token.type === 'html_block') && token.content.includes('<math')) {
        token.content = replaceMath(token.content, state.env?.relativePath)
      }
    }
  })
}
