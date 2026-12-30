/**
 * Repairs of a translation the source leaves no doubt about.
 *
 * Asked again, a model can make the same mistake every time, so the page
 * never arrives: ktor/server-ssl had YAML written in the HOCON style of the
 * block before it (`keyAlias = x`) in all 18 attempts of two syncs, and
 * koin's multi-module lost the backtick between `:core:*` and `）` in as many
 * (P3-59, P3-60). What to write instead is in the source, so it is put back
 * here. Anything less certain is left as it is, for the checks to reject.
 */
import { codeBlocksOf, codeSkeleton, mustKeepCode } from './code-check.mjs'

const FENCE = /^\s*(`{3,}|~{3,})(.*)$/
const NON_ASCII = /[^\x00-\x7f]/

/** Whether each line is outside fenced code, and the fenced blocks as line ranges. */
function layoutOf(lines) {
  const prose = []
  const blocks = []
  let fence = null
  let start = 0
  for (const [i, line] of lines.entries()) {
    const match = line.match(FENCE)
    prose.push(!fence && !match)
    if (!match) continue
    if (!fence) {
      fence = match[1]
      start = i + 1
    } else if (match[1][0] === fence[0] && match[1].length >= fence.length && !match[2].trim()) {
      blocks.push({ start, end: i })
      fence = null
    }
  }
  return { prose, blocks }
}

/**
 * Put back the lines of fenced code the translation changed.
 *
 * Only in a block the checks compare (not a diagram or sample output, whose
 * text is translated) with as many lines as in the source, and only when that
 * makes its code the source's again. A changed line that holds translated
 * text (a comment, a string) is not touched: the source's would undo it.
 * @returns {{content: string, repaired: number}} `repaired` counts lines
 */
export function restoreCodeLines(translated, source) {
  const unchanged = { content: translated, repaired: 0 }
  const src = codeBlocksOf(source)
  const out = codeBlocksOf(translated)
  if (src.length !== out.length || src.some((block, n) => block.lang !== out[n].lang)) return unchanged

  const skeletons = src.map(({ code, lang }) => codeSkeleton(code, lang))
  const lines = translated.split('\n')
  let repaired = 0
  // Fenced blocks come first in codeBlocksOf, in order
  for (const [n, { start, end }] of layoutOf(lines).blocks.entries()) {
    const { lang, code } = src[n]
    if (!mustKeepCode(src[n])) continue
    const current = codeSkeleton(out[n].code, lang)
    // A block that is another one of the source was moved, not changed
    if (current === skeletons[n] || skeletons.includes(current)) continue
    const sourceLines = code.split('\n')
    if (sourceLines.length !== end - start) continue

    let changed = 0
    const fixed = lines.slice(start, end).map((line, i) => {
      if (codeSkeleton(line, lang) === codeSkeleton(sourceLines[i], lang)) return line
      if (NON_ASCII.test(line) && !NON_ASCII.test(sourceLines[i])) return line
      changed++
      return line.match(/^\s*/)[0] + sourceLines[i].trimStart()
    })
    if (codeSkeleton(fixed.join('\n'), lang) !== skeletons[n]) continue
    lines.splice(start, end - start, ...fixed)
    repaired += changed
  }
  return repaired > 0 ? { content: lines.join('\n'), repaired } : unchanged
}

/** The single-backtick code spans of a text, outside fenced code. */
function codeSpansOf(text) {
  const lines = text.split('\n')
  const { prose } = layoutOf(lines)
  return new Set(lines.filter((_, i) => prose[i]).flatMap((line) => [...line.matchAll(/(?<!`)`([^`]+)`(?!`)/g)].map((match) => match[1])))
}

/**
 * The paragraph with the one missing backtick put in, or null when it is not
 * certain where that is. A span the source does not have, which starts as one
 * the source has and runs on into translated text, was not closed.
 */
function closeSpan(paragraph, spans) {
  if (/``|<!--/.test(paragraph) || (paragraph.match(/`/g) ?? []).length % 2 === 0) return null
  const missing = []
  for (let open = paragraph.indexOf('`'); open >= 0; ) {
    const close = paragraph.indexOf('`', open + 1)
    const span = paragraph.slice(open + 1, close < 0 ? undefined : close)
    const left = spans.has(span)
      ? undefined
      : [...spans]
          .filter((code) => span.startsWith(code) && !/^\w/.test(span.slice(code.length)) && NON_ASCII.test(span.slice(code.length)))
          .sort((a, b) => b.length - a.length)[0]
    if (left !== undefined) {
      const at = open + 1 + left.length
      missing.push(at)
      open = paragraph.indexOf('`', at)
    } else {
      open = close < 0 ? -1 : paragraph.indexOf('`', close + 1)
    }
  }
  return missing.length === 1 ? `${paragraph.slice(0, missing[0])}\`${paragraph.slice(missing[0])}` : null
}

/**
 * Close the code spans the translation left open.
 * @returns {{content: string, repaired: number}} `repaired` counts backticks
 */
export function closeCodeSpans(translated, source) {
  const spans = codeSpansOf(source)
  const lines = translated.split('\n')
  const { prose } = layoutOf(lines)
  const inParagraph = (i) => i < lines.length && prose[i] && lines[i].trim() !== ''
  const out = []
  let repaired = 0
  for (let i = 0; i < lines.length; ) {
    let end = i
    while (inParagraph(end)) end++
    if (end === i) {
      out.push(lines[i++])
      continue
    }
    const paragraph = lines.slice(i, end).join('\n')
    const closed = closeSpan(paragraph, spans)
    if (closed !== null) repaired++
    out.push(closed ?? paragraph)
    i = end
  }
  return { content: out.join('\n'), repaired }
}

/** Both repairs. */
export function repairFromSource(translated, source) {
  const code = restoreCodeLines(translated, source)
  const spans = closeCodeSpans(code.content, source)
  return { content: spans.content, codeLines: code.repaired, codeSpans: spans.repaired }
}
