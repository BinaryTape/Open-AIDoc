/**
 * Changes a translation should never make: to the code, and to sentences it
 * should have translated.
 *
 * Models now and then rewrite a code block while translating the text around
 * it: a line dropped, a type changed, `String =` lost, the Kotlin and Groovy
 * tabs swapped, YAML written in the HOCON style of the block before it
 * (P3-59). The page still builds and reads well, so nothing else notices.
 * Comments and the text inside string literals may be translated; the code
 * around them may not.
 *
 * An incremental sync once kept an English sentence from the source next to
 * its translation (P3-62).
 */

const FENCE = /^\s*(`{3,}|~{3,})(.*)$/

// Writerside's own form, which Ktor pages use: <code-block lang="yaml" code="…"/>
// or <code-block lang="kotlin">…</code-block>
const CODE_BLOCK = /<code-block((?:\s+[\w-]+(?:="[^"]*")?)*)\s*(?:\/>|>([\s\S]*?)<\/code-block>)/g
const ENTITIES = { lt: '<', gt: '>', quot: '"', apos: "'", amp: '&' }

function attribute(attrs, name) {
  return attrs.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1]
}

function decode(text) {
  return text.replace(/&(?:#(\d+)|(lt|gt|quot|apos|amp));/g, (_, code, name) => (code ? String.fromCharCode(Number(code)) : ENTITIES[name]))
}

/**
 * Code blocks, in order: the fenced ones, then the <code-block> elements.
 * @returns {{lang: string, code: string}[]}
 */
export function codeBlocksOf(text) {
  const blocks = []
  const prose = []
  let fence = null
  let lines = []
  let lang = ''
  for (const line of text.split('\n')) {
    const match = line.match(FENCE)
    if (!fence) {
      if (match) {
        fence = match[1]
        lang = match[2].trim().replace(/\{.*$/, '').trim().split(/\s+/)[0].toLowerCase()
        lines = []
      } else {
        prose.push(line)
      }
      continue
    }
    if (match && match[1][0] === fence[0] && match[1].length >= fence.length && !match[2].trim()) {
      blocks.push({ lang, code: lines.join('\n') })
      fence = null
      continue
    }
    lines.push(line)
  }
  for (const [, attrs, inner] of prose.join('\n').matchAll(CODE_BLOCK)) {
    const code = attribute(attrs, 'code') ?? attribute(attrs, 'src') ?? inner ?? ''
    blocks.push({ lang: (attribute(attrs, 'lang') ?? '').toLowerCase(), code: decode(code) })
  }
  return blocks
}

// Blocks whose content is text a translation may rightly change: program
// output, plain text, or no language at all.
// Mermaid labels are text too.
const TEXT_LANGS = new Set(['', 'text', 'none', 'plain', 'plaintext', 'txt', 'console', 'output', 'log', 'markdown', 'md', 'mermaid'])
const HASH_COMMENTS = new Set([
  'yaml', 'yml', 'bash', 'sh', 'shell', 'zsh', 'properties', 'toml', 'python', 'py',
  'http', 'ruby', 'rb', 'dockerfile', 'docker', 'hocon', 'conf', 'ini', 'editorconfig', 'cmake', 'makefile', 'gitignore', 'r',
])
const SLASH_COMMENTS = new Set([
  'kotlin', 'kt', 'kts', 'java', 'groovy', 'gradle', 'swift', 'js', 'javascript', 'ts', 'typescript',
  'c', 'cpp', 'c++', 'objc', 'objective-c', 'scala', 'go', 'rust', 'dart', 'json', 'json5', 'jsonc',
  'css', 'scss', 'hocon', 'protobuf', 'proto', 'graphql',
])

// Languages of the SQL and markup kinds, which have comments of their own
const SQL = new Set(['sql', 'sqldelight', 'sq'])
const MARKUP = new Set(['xml', 'html', 'vue'])

/** A block can be marked with a file name: `application.properties` is properties. */
function languageOf(lang) {
  return lang.replace(/^.*\./, '')
}

/**
 * The code of a block without its comments, the text inside its string
 * literals, and whitespace: what no translation may change.
 */
export function codeSkeleton(code, marked) {
  const lang = languageOf(marked)
  const slash = SLASH_COMMENTS.has(lang)
  const xml = MARKUP.has(lang)
  const sql = SQL.has(lang)
  // A language not listed gets the comments most have, `#` and `//`: a
  // translated comment taken for code fails every attempt, so the page never
  // arrives (Spring AI's google-genai/chat).
  const hash = HASH_COMMENTS.has(lang) || !(slash || xml || sql)
  let out = ''
  let i = 0
  while (i < code.length) {
    const rest = code.startsWith.bind(code)
    const spaced = i === 0 || /\s/.test(code[i - 1])
    if (rest('//', i) && (slash || (hash && spaced))) {
      // Shell samples write "// OR" between two commands now and then
      i = lineEnd(code, i)
    } else if ((slash || sql) && rest('/*', i)) {
      i = commentEnd(code, i)
    } else if (hash && code[i] === '<' && /^<[^<>\n]*(?:\s|[^\x00-\x7f])[^<>\n]*>/.test(code.slice(i, i + 200))) {
      // A placeholder: ./gradlew :<Shared module name>:build
      out += '<>'
      i = code.indexOf('>', i) + 1
    } else if (hash && code[i] === '#' && (i === 0 || /\s/.test(code[i - 1]))) {
      i = lineEnd(code, i)
    } else if (sql && rest('--', i)) {
      i = lineEnd(code, i)
    } else if (xml && rest('<!--', i)) {
      const end = code.indexOf('-->', i + 4)
      i = end < 0 ? code.length : end + 3
    } else if (rest('"""', i)) {
      const end = code.indexOf('"""', i + 3)
      out += '""'
      i = end < 0 ? code.length : end + 3
      while (code[i] === '"') i++
    } else if (code[i] === '"' || code[i] === '\'' || (code[i] === '`' && !slash)) {
      const end = stringEnd(code, i)
      if (end < 0) {
        out += code[i]
        i++
      } else {
        out += code[i] + code[i]
        i = end + 1
      }
    } else if (xml && code[i] === '>') {
      // Text between tags may be translated, like a string
      const end = code.indexOf('<', i)
      out += '>'
      i = end < 0 ? code.length : end
    } else {
      if (!/\s/.test(code[i])) out += code[i]
      i++
    }
  }
  return out
}

function lineEnd(code, i) {
  const end = code.indexOf('\n', i)
  return end < 0 ? code.length : end
}

/** Index just past the block comment opened at `start`; Kotlin nests them. */
function commentEnd(code, start) {
  let depth = 0
  for (let i = start; i < code.length - 1; i++) {
    if (code[i] === '/' && code[i + 1] === '*') {
      depth++
      i++
    } else if (code[i] === '*' && code[i + 1] === '/') {
      depth--
      i++
      if (depth === 0) return i + 1
    }
  }
  return code.length
}

/** Index of the quote closing the string opened at `start`, on the same line, or -1. */
function stringEnd(code, start) {
  const quote = code[start]
  for (let i = start + 1; i < code.length; i++) {
    if (code[i] === '\\') {
      i++
    } else if (code[i] === '$' && code[i + 1] === '{' && quote === '"') {
      // A template may hold strings of its own: "${if (on) "on" else "off"}"
      let depth = 0
      for (i++; i < code.length && code[i] !== '\n'; i++) {
        if (code[i] === '{') depth++
        else if (code[i] === '}' && --depth === 0) break
      }
    } else if (code[i] === quote) {
      return i
    } else if (code[i] === '\n') {
      return -1
    }
  }
  return -1
}

/**
 * Code blocks the translation changed, beyond comments and string contents.
 * @returns {string[]} One entry per block changed, empty when the code is intact
 */
export function changedCodeBlocks(translated, source) {
  const src = codeBlocksOf(source)
  const out = codeBlocksOf(translated)
  if (src.length !== out.length) return [`code blocks ${out.length}/${src.length}`]
  const changed = []
  for (const [n, block] of src.entries()) {
    const other = out[n]
    if (block.lang !== other.lang) {
      changed.push(`code block ${n + 1} is ${other.lang || 'unmarked'}, not ${block.lang || 'unmarked'}`)
    } else if (mustKeepCode(block) && codeSkeleton(block.code, block.lang) !== codeSkeleton(other.code, other.lang)) {
      changed.push(`code block ${n + 1} (${block.lang}) changed`)
    }
  }
  return changed
}

/** Whether a translation must keep the code of this source block: it is not text, nor holds any. */
export function mustKeepCode({ lang, code }) {
  return !TEXT_LANGS.has(languageOf(lang)) && !holdsProse(code)
}

// A line of a code block that is an English sentence: some sources put an
// explanation inside the block (sqldelight/upgrading-2.0), which every model
// then translates.
function holdsProse(code) {
  return code.split('\n').some((line) => {
    const text = line.trim().replace(/^[-+]\s*/, '')
    return /^[A-Z][a-z]/.test(text) && isSentence(text)
  })
}

const LIST_MARKER = /^\s*(?:>\s*)*(?:[-*+]|\d+[.)])?\s*/
const COMMENT = /^\s*(?:<!--|\[\/\/\]:|\/\/: #)/
const TARGET_SCRIPT = /[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/

/**
 * A sentence: it starts with a letter, ends as a sentence ends, and has six
 * words or more, four of them plain lowercase words (a list of names is not
 * one). Words are counted, not matched: a regular expression backtracks for
 * ever on a long line.
 */
function isSentence(text) {
  if (!/^[A-Za-z]/.test(text) || !/[.:!?]$/.test(text)) return false
  const words = text.split(/[ ,]+/)
  return words.length >= 6 && words.filter((word) => /^[a-z]+[.:!?]?$/.test(word)).length >= 4
}

/** The words of a line, without Markdown, tags, code spans and list markers. */
function plain(line) {
  return line
    .replace(/`[^`]*`/g, ' ')
    .replace(/\]\([^)]*\)/g, ']')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\{[^}]*\}/g, ' ')
    .replace(LIST_MARKER, '')
    .replace(/[*_[\]]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

/** The kind of line: a list item, a quote, a paragraph line. */
function markerOf(line) {
  return line.match(LIST_MARKER)[0].trim().replace(/\d+/, '1').replace(/[*+]/, '-')
}

/** The lines of a text, with those of fenced code and comments as null. */
function proseLines(text) {
  let fence = null
  return text.split('\n').map((line) => {
    const match = line.match(FENCE)
    if (match) {
      if (!fence) fence = match[1]
      else if (match[1][0] === fence[0] && match[1].length >= fence.length && !match[2].trim()) fence = null
      return null
    }
    return fence || COMMENT.test(line) ? null : line
  })
}

/** Whether the line next to `i`, above or below, is of the same kind and passes `test`. */
function besideLike(lines, i, test) {
  return [lines[i - 1], lines[i + 1]].some((other) => other != null && other.trim() && markerOf(other) === markerOf(lines[i]) && test(other))
}

// A quote, a table row, an indented code block, a message set apart by a tag
const NOT_PROSE = /^(?:\s*[>|<]| {4,}(?![-*+] |\d+[.)] ))/

/** Text of consecutive lines, as one line. */
const joined = (lines) => lines.map(plain).join(' ').replace(/\s+/g, ' ').trim()

/**
 * Runs of lines without a character of the target script that are sentences
 * of the source, with translated text both before and after them. A licence or
 * the output of a model has more English next to it, or is quoted.
 */
function untranslatedParagraphs(out, src) {
  const isText = (line) => line != null && plain(line) !== ''
  const isTranslated = (line) => TARGET_SCRIPT.test(plain(line))
  const runs = []
  for (let i = 0; i < out.length; i++) {
    if (!isText(out[i]) || isTranslated(out[i])) continue
    const start = i
    while (i + 1 < out.length && isText(out[i + 1]) && !isTranslated(out[i + 1]) && !/^\s*(?:[-*+]|\d+[.)])\s/.test(out[i + 1])) i++
    const lines = out.slice(start, i + 1)
    const text = joined(lines)
    if (NOT_PROSE.test(lines[0]) || !isSentence(text)) continue
    const before = out.slice(0, start).findLast(isText)
    const after = out.slice(i + 1).find(isText)
    if (before && after && isTranslated(before) && isTranslated(after)) runs.push(text)
  }
  if (runs.length === 0) return []
  const source = joined(src.filter((line) => line != null))
  return runs.filter((text) => source.includes(text))
}

/**
 * English sentences of the source the translation kept as they are, among
 * translated lines: the line right above or below, of the same kind, is in
 * the target script. An incremental sync left a sentence next to its own
 * translation in ktor/whats-new-340 (P3-62). English kept on purpose, such as
 * a licence or the output of a model, stands among other English lines and
 * is not taken.
 *
 * A paragraph wrapped over several lines, or standing alone between blank
 * lines, is taken as a whole: the text before and the text after it are both
 * in the target script (P1-20: zh-Hant/kmp/multiplatform-cocoapods-overview).
 * @returns {string[]} The sentences, empty when none was left behind
 */
export function untranslatedSentences(translated, source) {
  const src = proseLines(source)
  const sentences = new Set()
  for (const [i, line] of src.entries()) {
    if (line == null) continue
    const text = plain(line)
    if (isSentence(text)) sentences.add(text)
  }
  const out = proseLines(translated)
  const kept = new Set(untranslatedParagraphs(out, src))
  for (const [i, line] of out.entries()) {
    if (line == null) continue
    const text = plain(line)
    if (sentences.has(text) && besideLike(out, i, (other) => TARGET_SCRIPT.test(plain(other)))) kept.add(text)
  }
  return [...kept]
}
