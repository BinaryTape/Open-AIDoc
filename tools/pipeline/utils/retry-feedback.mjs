/**
 * What to tell the model when its translation was rejected.
 *
 * Asked again with the same prompt, a model tends to make the same mistake:
 * three times in a row it added the code block a Spring AI page seems to lack
 * (ja mcp/server/stateless). The problem alone ("code blocks 11/10") does not
 * say where to look, so the place is quoted.
 */
import { changedCodeBlocks, codeBlocksOf } from './code-check.mjs'
import { oddBacktickParagraphs, unpairedBackticks } from './markup-check.mjs'

const MAX_QUOTE = 1200
const MAX_QUOTES = 5

const quote = (text) => (text.length > MAX_QUOTE ? `${text.slice(0, MAX_QUOTE)}…` : text)
const blockText = (block) => (block ? `(${block.lang || 'no language'})\n${quote(block.code)}` : '(none)')

/**
 * @param {string} translated - The rejected translation
 * @param {string} source
 * @param {string[]} problems - What the checks found
 * @returns {string}
 */
export function rejectionFeedback(translated, source, problems) {
  const lines = problems.map((problem) => `- ${problem}`)
  const src = codeBlocksOf(source)
  const out = codeBlocksOf(translated)
  if (src.length !== out.length) {
    const sameBlock = (a, b) => a && b && a.lang === b.lang && changedCodeBlocks(fenced(a), fenced(b)).length === 0
    const n = Array.from({ length: Math.max(src.length, out.length) }).findIndex((_, i) => !sameBlock(out[i], src[i]))
    lines.push(
      `- The source has ${src.length} code blocks, your translation ${out.length}. Do not add or drop any, even where one seems to be missing.`,
      `  They part at code block ${n + 1}. In the source: ${blockText(src[n])}`,
      `  In your translation: ${blockText(out[n])}`,
    )
  } else {
    const changed = changedCodeBlocks(translated, source).map((problem) => Number(problem.match(/^code block (\d+)/)[1]))
    for (const n of changed.slice(0, MAX_QUOTES)) {
      lines.push(`- Code block ${n} must keep its code as in the source: ${blockText(src[n - 1])}`)
    }
  }
  if (unpairedBackticks(translated, source) > 0) {
    for (const paragraph of oddBacktickParagraphs(translated).slice(0, MAX_QUOTES)) {
      lines.push(`- A backtick has no partner in this paragraph of your translation: ${quote(paragraph.trim())}`)
    }
  }
  return lines.join('\n')
}

const fenced = ({ lang, code }) => `~~~~~~${lang}\n${code}\n~~~~~~`
