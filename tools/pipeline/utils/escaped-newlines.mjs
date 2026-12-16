/**
 * `cleanupTranslation` used to rewrite every literal `\n` in a translated file
 * into a real line break. That is right for a model that returns the whole
 * document on one line, and wrong everywhere else: Markdown carries `\n` inside
 * code samples (`val message = "Hello,\nworld!"`) and inside escape-sequence
 * tables, and turning those into line breaks splits a string literal across two
 * lines or breaks a table row in half.
 *
 * Put the escape back. A split leaves a telltale behind — an unclosed delimiter
 * on one line that the next line closes — so each repair is locally checkable,
 * and the caller only runs this on files whose upstream actually contains `\n`.
 */

// Any indent: MkDocs tabs and admonitions indent their fences four spaces or
// more, and the code inside them is code all the same.
const FENCE = /^\s*(`{3,}|~{3,})(.*)$/
// A rewritten escape splits one line into two; more than a handful of joins
// means the delimiter count is telling us something else.
const MAX_JOIN = 8

/**
 * @returns {{content: string, repaired: number}}
 */
export function restoreEscapedNewlines(markdown) {
  const lines = markdown.split('\n')
  const output = []
  let repaired = 0
  let fence = null
  // Inside a fence, the raw strings and string templates still open where a
  // line starts. Those really do span lines; a plain string cannot.
  let carried = []

  for (let index = 0; index < lines.length; index++) {
    let line = lines[index]

    const fenceMatch = line.match(FENCE)
    if (fenceMatch) {
      const [, marker, info] = fenceMatch
      if (!fence) fence = marker
      else if (marker[0] === fence[0] && marker.length >= fence.length && !info.trim()) fence = null
      carried = []
      output.push(line)
      continue
    }

    const isOpen = fence ? (text) => scanCode(text, carried).at(-1) === null : hasUnclosedCode
    if (isOpen(line)) {
      // Absorb following lines until the delimiter closes again, and commit
      // only if it does. A line that never closes was not split by the escape
      // rewrite, and joining it would destroy real content.
      let joined = line
      let consumed = 0
      while (isOpen(joined) && consumed < MAX_JOIN && index + 1 + consumed < lines.length) {
        const next = lines[index + 1 + consumed]
        if (next.trim() === '') break
        joined = `${joined}\\n${next}`
        consumed++
      }
      if (consumed > 0 && !isOpen(joined)) {
        line = joined
        index += consumed
        repaired += consumed
      }
    }

    if (fence) {
      carried = scanCode(line, carried)
      // A string left open is not ours to explain; start the next line afresh.
      if (carried.at(-1) === null) carried = []
    }
    output.push(line)
  }

  return { content: output.join('\n'), repaired }
}

/**
 * What is still open at the end of a line of code, given what was open at its
 * start: each entry is a plain string (null), a string template's brace depth,
 * or a raw string ('raw'). Template expressions hold strings of their own
 * (`"Jokes: ${jokes.joinToString("\n")}"`), so the quotes inside `${…}` are
 * matched there rather than against the outer string, and the quotes of a raw
 * string are text. A line that ends with a plain string on top was split.
 */
function scanCode(text, start) {
  const open = [...start]
  for (let i = 0; i < text.length; i++) {
    const character = text[i]
    const top = open.at(-1)
    if (top !== null && text.startsWith('"""', i)) {
      if (top === 'raw') open.pop()
      else open.push('raw')
      i += 2
      continue
    }
    if (top === 'raw') {
      if (character === '$' && text[i + 1] === '{') {
        open.push(1)
        i++
      }
      continue
    }
    if (character === '\\') {
      i++
      continue
    }
    if (top === null) {
      if (character === '"') open.pop()
      else if (character === '$' && text[i + 1] === '{') {
        open.push(1)
        i++
      }
      continue
    }
    if (character === '"') open.push(null)
    else if (typeof top === 'number' && character === '{') open[open.length - 1]++
    else if (typeof top === 'number' && character === '}' && --open[open.length - 1] === 0) open.pop()
  }
  return open
}

/**
 * A prose line that opens an inline code span without closing it. Only runs of
 * one or two backticks delimit inline code; a longer run is a fence.
 */
function hasUnclosedCode(line) {
  // Blank out escapes rather than deleting them: dropping the `\n` between
  // two backticks would glue them into one run and hide the open span.
  const runs = line.replace(/\\./g, '  ').match(/`+/g) ?? []
  return runs.filter((run) => run.length <= 2).length % 2 === 1
}
