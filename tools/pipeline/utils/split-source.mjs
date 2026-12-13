/**
 * Split a very long Markdown page into parts translated one at a time.
 *
 * A model asked for one very long translation (spring-ai's upgrade notes,
 * 190 KB) takes longer to answer than a request may stay open, and every
 * attempt fails the same way. Parts start at a heading, H2 first, a deeper
 * level only for a section that is still too long, and never inside a code
 * block; joined in order they give the source back exactly.
 */

const FENCE_LINE = /^\s*(```|~~~)/

/**
 * @param {string} text
 * @param {number} maxChars - Longest part, where a heading allows it
 * @returns {string[]} One part for a text no longer than `maxChars`
 */
export function splitSource(text, maxChars, level = 2) {
  if (text.length <= maxChars || level > 6) return [text]
  const sections = splitAtHeadings(text, level)
  if (sections.length === 1) return splitSource(text, maxChars, level + 1)

  const parts = []
  let current = ''
  for (const section of sections) {
    if (section.length > maxChars) {
      if (current) parts.push(current)
      current = ''
      parts.push(...splitSource(section, maxChars, level + 1))
      continue
    }
    if (current && current.length + section.length > maxChars) {
      parts.push(current)
      current = ''
    }
    current += section
  }
  if (current) parts.push(current)
  return parts
}

/** Sections starting at each heading of `level` outside code blocks; the first holds what precedes them. */
function splitAtHeadings(text, level) {
  const heading = new RegExp(`^ {0,3}#{${level}}\\s`)
  const sections = ['']
  let inFence = false
  for (const line of text.split(/(?<=\n)/)) {
    if (FENCE_LINE.test(line)) inFence = !inFence
    else if (!inFence && heading.test(line) && sections.at(-1) !== '') sections.push('')
    sections[sections.length - 1] += line
  }
  return sections
}
