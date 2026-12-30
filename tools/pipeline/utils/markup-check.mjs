/**
 * Markup a translation should keep as the source has it: its links, its
 * inline Writerside tags and its code spans (P3-60).
 *
 * Models now and then rewrite a link target (`jackpack` for `jetpack`, a page
 * that does not exist), drop a link and keep its text, drop a `<Path>` or a
 * `<control>` around a word, or lose the closing backtick of a code span so
 * the rest of the paragraph shows as code. The page still builds.
 */

const FENCE = /^\s*(`{3,}|~{3,})(.*)$/

/** The text outside fenced code blocks and HTML comments. */
function proseOf(text) {
  let fence = null
  return text.replace(/<!--[\s\S]*?-->/g, '').split('\n').filter((line) => {
    const match = line.match(FENCE)
    if (match) {
      if (!fence) fence = match[1]
      else if (match[1][0] === fence[0] && match[1].length >= fence.length && !match[2].trim()) fence = null
      return false
    }
    return !fence
  }).join('\n')
}

// Sites that serve the same page in many languages: a translation may rightly
// point at the page in its own language.
const LOCALIZED = [
  // developer.mozilla.org/en-US/docs/… → /ja/docs/…
  [/^(https?:\/\/developer\.mozilla\.org)\/[a-z]{2}(?:-[A-Za-z]{2,4})?\//, '$1/'],
  // docs.github.com/en/… → /ja/…
  [/^(https?:\/\/docs\.github\.com)\/[a-z]{2}(?:-[a-z]{2})?\//, '$1/'],
  // learn.microsoft.com/en-us/… → /ja-jp/…
  [/^(https?:\/\/learn\.microsoft\.com)\/[a-z]{2}-[a-z]{2,4}\//, '$1/'],
  // developer.android.com/…?hl=ja
  [/[?&]hl=[\w-]+$/, ''],
]
// Wikipedia names the article in each language: any article in any language
// stands for any other.
const WIKIPEDIA = /^https?:\/\/[\w-]+\.(?:m\.)?wikipedia\.org\//

/** A link target as compared: no fragment, no locale. */
function normalizeTarget(target) {
  let url = target.replace(/#.*$/, '').replace(/\/$/, '')
  if (WIKIPEDIA.test(url)) return 'wikipedia'
  for (const [pattern, replacement] of LOCALIZED) url = url.replace(pattern, replacement)
  return url
}

// A target that looks like a link: a URL, a path, a page. Not `TODO()`, which
// a code sample can hold as `[…](TODO)` in prose.
const TARGET = /^(?:[a-z][\w+.-]*:|\/|\.{1,2}\/|#|[\w.-]+\/|[\w.-]+\.(?:md|html?|topic|txt|kt|kts)\b)/i

/** Link targets of a text, outside code: Markdown links and href attributes. */
export function linkTargetsOf(text) {
  const prose = proseOf(text).replace(/`[^`\n]*`/g, '``')
  const targets = [
    ...[...prose.matchAll(/\]\(\s*<?([^)\s>]+)/g)].map((match) => match[1]),
    ...[...prose.matchAll(/\bhref="([^"]+)"/g)].map((match) => match[1]),
  ]
  return targets.filter((target) => TARGET.test(target)).map(normalizeTarget).filter(Boolean)
}

/**
 * Link targets of the source the translation has nowhere: links dropped, or
 * pointed somewhere else. A link the source repeats may go once, when two
 * sentences are merged.
 * @returns {string[]}
 */
export function lostLinks(translated, source) {
  const kept = new Set(linkTargetsOf(translated))
  return [...new Set(linkTargetsOf(source))].filter((target) => !kept.has(target))
}

// Writerside's inline tags that carry meaning: a path, a UI control, a key.
const INLINE_TAGS = ['Path', 'path', 'control', 'emphasis', 'shortcut', 'ui-path', 'format', 'tooltip', 'menupath']

/**
 * Inline tags the translation has fewer of than the source, outside code.
 * @returns {string[]} One entry per tag name, like "Path 2/3"
 */
export function lostInlineTags(translated, source) {
  const counts = (text) => {
    const prose = proseOf(text).replace(/`[^`\n]*`/g, '``')
    return Object.fromEntries(INLINE_TAGS.map((tag) => [tag, (prose.match(new RegExp(`<${tag}[\\s>]`, 'g')) ?? []).length]))
  }
  const src = counts(source)
  const out = counts(translated)
  return INLINE_TAGS.filter((tag) => out[tag] < src[tag]).map((tag) => `${tag} ${out[tag]}/${src[tag]}`)
}

/** Paragraphs outside code with an odd number of single backticks. */
export function oddBacktickParagraphs(text) {
  return proseOf(text)
    .split(/\n\s*\n/)
    .filter((paragraph) => (paragraph.replace(/``+/g, '').match(/`/g) ?? []).length % 2 === 1)
}

/**
 * How many more paragraphs of the translation than of the source have a
 * backtick with no partner: a code span left open runs over the rest of the
 * paragraph, or a closing one opens a new span.
 */
export function unpairedBackticks(translated, source) {
  return Math.max(0, oddBacktickParagraphs(translated).length - oddBacktickParagraphs(source).length)
}

/** Counts of the non-empty cells of the table rows of a text, outside code, in order. */
function tableRowCells(text) {
  return proseOf(text)
    .split('\n')
    // The delimiter row (|---|:---:|) says nothing a reader sees
    .filter((line) => /^\s*\|.*\|\s*$/.test(line) && !/^\s*\|[\s|:-]*\|\s*$/.test(line))
    .map((line) => line.trim().slice(1, -1).split(/(?<!\\)\|/).filter((cell) => cell.trim()).length)
}

/**
 * Table rows of the translation with another number of non-empty cells than
 * the same row of the source (an empty column may go): a `|` written for the `&VerticalLine;` of the source cuts
 * the row short (k2-compiler-migration-guide). Compared only when both have
 * as many rows, since a translation may rightly add or drop none.
 * @returns {number[]} 1-based numbers of the rows that differ
 */
export function changedTableRows(translated, source) {
  const src = tableRowCells(source)
  const out = tableRowCells(translated)
  if (src.length !== out.length) return []
  return src.flatMap((cells, i) => (cells === out[i] ? [] : [i + 1]))
}
