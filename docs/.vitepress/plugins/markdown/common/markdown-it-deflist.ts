/**
 * Markdown definition lists, as Writerside and Material for MkDocs render them (P2-96):
 *
 *     `logger`
 *     : Specifies a Logger instance.
 *       * A list inside the definition, indented by two spaces.
 *
 * becomes <dl><dt>term</dt><dd>definition</dd></dl>; terms in a row, with or
 * without blank lines between them, share one <dl>. markdown-it has no
 * definition lists, so the term and the ": definition" ran together into one
 * paragraph and a list inside a definition became plain text.
 *
 * The rule follows markdown-it-deflist (MIT, Vitaly Puzrin, Alex Kocharin),
 * with only the ":" marker: "~" is not definition-list syntax in either source.
 * A term is the one line just before the ":" line (a blank line may sit
 * between them), so a paragraph of several lines is never taken for a term.
 */
export default function markdownItDeflist(md: any) {
  const isSpace = md.utils.isSpace

  /** The position after the ":" that opens a definition on this line, or -1. */
  function skipMarker(state: any, line: number): number {
    let start = state.bMarks[line] + state.tShift[line]
    const max = state.eMarks[line]
    if (start >= max) return -1
    if (state.src.charCodeAt(start++) !== 0x3A /* : */) return -1
    const pos = state.skipSpaces(start)
    // A space after the marker, and some text after the space
    if (start === pos || pos >= max) return -1
    return start
  }

  function markTightParagraphs(state: any, idx: number) {
    const level = state.level + 2
    for (let i = idx + 2, l = state.tokens.length - 2; i < l; i++) {
      if (state.tokens[i].level === level && state.tokens[i].type === 'paragraph_open') {
        state.tokens[i + 2].hidden = true
        state.tokens[i].hidden = true
        i += 2
      }
    }
  }

  function deflist(state: any, startLine: number, endLine: number, silent: boolean): boolean {
    // As a terminator: only a further ":" line inside a definition
    if (silent) return state.ddIndent >= 0 && skipMarker(state, startLine) >= 0

    let nextLine = startLine + 1
    if (nextLine >= endLine) return false
    if (state.isEmpty(nextLine)) {
      nextLine++
      if (nextLine >= endLine) return false
    }
    if (state.sCount[nextLine] < state.blkIndent) return false
    let contentStart = skipMarker(state, nextLine)
    if (contentStart < 0) return false

    const listTokIdx = state.tokens.length
    let tight = true
    const dlOpen = state.push('dl_open', 'dl', 1)
    const listLines = [startLine, 0]
    dlOpen.map = listLines

    let dtLine = startLine
    let ddLine = nextLine

    outer:
    for (;;) {
      let prevEmptyEnd = false

      const dtOpen = state.push('dt_open', 'dt', 1)
      dtOpen.map = [dtLine, dtLine]
      const term = state.push('inline', '', 0)
      term.map = [dtLine, dtLine]
      term.content = state.getLines(dtLine, dtLine + 1, state.blkIndent, false).trim()
      term.children = []
      state.push('dt_close', 'dt', -1)

      for (;;) {
        const ddOpen = state.push('dd_open', 'dd', 1)
        const itemLines = [nextLine, 0]
        ddOpen.map = itemLines

        let pos = contentStart
        const max = state.eMarks[ddLine]
        let offset = state.sCount[ddLine] + contentStart - (state.bMarks[ddLine] + state.tShift[ddLine])
        while (pos < max) {
          const ch = state.src.charCodeAt(pos)
          if (!isSpace(ch)) break
          offset += ch === 0x09 ? 4 - (offset % 4) : 1
          pos++
        }
        contentStart = pos

        const oldTight = state.tight
        const oldDDIndent = state.ddIndent
        const oldIndent = state.blkIndent
        const oldTShift = state.tShift[ddLine]
        const oldSCount = state.sCount[ddLine]
        const oldParentType = state.parentType
        state.blkIndent = state.ddIndent = state.sCount[ddLine] + 2
        state.tShift[ddLine] = contentStart - state.bMarks[ddLine]
        state.sCount[ddLine] = offset
        state.tight = true
        state.parentType = 'deflist'

        state.md.block.tokenize(state, ddLine, endLine, true)

        // A blank line inside a definition, or between two of them, makes the list loose
        if (!state.tight || prevEmptyEnd) tight = false
        prevEmptyEnd = (state.line - ddLine) > 1 && state.isEmpty(state.line - 1)

        state.tShift[ddLine] = oldTShift
        state.sCount[ddLine] = oldSCount
        state.tight = oldTight
        state.parentType = oldParentType
        state.blkIndent = oldIndent
        state.ddIndent = oldDDIndent

        state.push('dd_close', 'dd', -1)
        itemLines[1] = nextLine = state.line

        if (nextLine >= endLine) break outer
        if (state.sCount[nextLine] < state.blkIndent) break outer
        contentStart = skipMarker(state, nextLine)
        if (contentStart < 0) break
        ddLine = nextLine
      }

      // The next term, if a ":" line follows it
      if (nextLine >= endLine) break
      dtLine = nextLine
      if (state.isEmpty(dtLine)) break
      if (state.sCount[dtLine] < state.blkIndent) break
      ddLine = dtLine + 1
      if (ddLine >= endLine) break
      if (state.isEmpty(ddLine)) ddLine++
      if (ddLine >= endLine) break
      if (state.sCount[ddLine] < state.blkIndent) break
      contentStart = skipMarker(state, ddLine)
      if (contentStart < 0) break
    }

    state.push('dl_close', 'dl', -1)
    listLines[1] = nextLine
    state.line = nextLine
    if (tight) markTightParagraphs(state, listTokIdx)
    return true
  }

  md.block.ruler.before('paragraph', 'deflist', deflist, { alt: ['paragraph', 'reference', 'blockquote'] })
}
