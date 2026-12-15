/**
 * Small, mechanical mistakes models make while translating, which a reader
 * sees at once and which come back on every sync, so they are fixed here
 * rather than in the translated files.
 */

const FENCE = /^\s{0,3}(`{3,}|~{3,})(.*)$/

/** Apply `fix` to every line outside fenced code. */
function mapProse(text, fix) {
  let fence = null
  return text.split('\n').map((line) => {
    const fenceMatch = line.match(FENCE)
    if (fenceMatch) {
      const [, marker, info] = fenceMatch
      if (!fence) fence = marker
      else if (marker[0] === fence[0] && marker.length >= fence.length && !info.trim()) fence = null
      return line
    }
    return fence ? line : fix(line)
  }).join('\n')
}

// A list item, possibly in a blockquote, whose text starts with ">":
//   > - &gt;= 1.5: raise this warning into an error
const LIST_ITEM_GT = /^(\s*(?:>\s*)*[-*+]\s+)(&gt;|>)/

/**
 * The compatibility guides write "- &gt;= 1.5: …" for a list item that starts
 * with ">=". Models write the character instead, and "- >= 1.5" is a list item
 * holding a blockquote: the page shows "= 1.5" in a nested callout (P3-55).
 *
 * Put the entity back, when the source escapes every such ">" and never means
 * a blockquote there.
 * @returns {{content: string, restored: number}}
 */
export function restoreEscapedGt(translated, source) {
  const inSource = source.split('\n').map((line) => line.match(LIST_ITEM_GT)?.[2]).filter(Boolean)
  if (!inSource.includes('&gt;') || inSource.includes('>')) return { content: translated, restored: 0 }

  let restored = 0
  const content = mapProse(translated, (line) =>
    line.replace(LIST_ITEM_GT, (match, item, gt) => {
      if (gt !== '>') return match
      restored++
      return `${item}&gt;`
    })
  )
  return { content, restored }
}

const HANGUL = /[가-힯ᄀ-ᇿ㄰-㆏]/

/**
 * Japanese translations now and then write the Korean particle 의 for の
 * ("Wasm ターゲット의 ビルドインフラストラクチャ"; P3-63). Both mean "of". A
 * 의 with no Hangul next to it is that slip; Korean text ("한국어의") is left alone.
 * @returns {{content: string, replaced: number}}
 */
export function fixKoreanParticle(translated) {
  let replaced = 0
  const content = translated.replace(/의/g, (match, offset, text) => {
    if (HANGUL.test(text[offset - 1] ?? '') || HANGUL.test(text[offset + 1] ?? '')) return match
    replaced++
    return 'の'
  })
  return { content, replaced }
}

// Simplified characters that Traditional Chinese text never uses: each has a
// different traditional form (这 → 這, 们 → 們, …). Only common ones, so that a
// page with a few of them stands out.
const SIMPLIFIED_ONLY = new Set(
  '这们运为说个对时会还么开关发过进现与经应实头见设务样请单该图导带让从间问题动电话数据库网页读写选项块级类组结构码钮显语简复杂'
)

/**
 * How many more simplified-only characters a Traditional Chinese translation
 * has than its source (P3-63: kmp/multiplatform-project-recommended-structure
 * had 10). A source quoting Chinese is allowed what it holds.
 */
export function simplifiedLeftovers(translated, source) {
  const count = (text) => [...text].filter((ch) => SIMPLIFIED_ONLY.has(ch)).length
  return Math.max(0, count(translated) - count(source))
}
