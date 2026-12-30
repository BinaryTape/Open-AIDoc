// @ts-ignore - no type declarations available
import markdownItContainer from 'markdown-it-container'
import { isWritersideDoc } from '../../../utils/doctype-utils'
import { calloutClass, calloutLabel, isCalloutType, type CalloutType } from '../../../utils/ws-callout'
import { pageMessage } from '../../../utils/page-messages'
import { parseCodeBlockAttrs } from '../../../utils/code-block-attrs'

// Writerside callouts. A blockquote followed by a `{style="note|tip|warning"}`
// line (or ending with a `> {style="…"}` line) becomes a callout of that
// style; any other blockquote in a Writerside topic is a tip, as on the
// upstream sites. `{style="hint"}`, the hint of a Kotlin tour exercise, is
// folded: kotlinlang.org keeps it behind a button.
//
// The source may have CRLF or LF line endings: the local Windows checkout has
// CRLF, the production build on Linux LF.

const QUOTE_LINE = /^([ \t]*)>/
const FENCE = /^[ \t]*(`{3,}|~{3,})/

const isStyle = (value: string) => value === 'hint' || isCalloutType(value)

export default function markdownItWsContainer(md: any) {
  const escape = md.utils.escapeHtml

  const open = (type: CalloutType, env: any, id?: string) => {
    const path = env?.relativePath
    const idAttr = id ? ` id="${escape(id)}"` : ''
    return `<div${idAttr} class="${calloutClass(type, path)}" role="note" aria-label="${escape(calloutLabel(type, path))}">\n`
  }

  md.core.ruler.before('normalize', 'ws_callouts', (state: any) => {
    if (!isWritersideDoc(state.env)) return
    state.src = transformCallouts(state.src.split(/\r?\n/)).join('\n')
  })

  md.use(markdownItContainer, 'ws-callout', {
    render: (tokens: any[], idx: number, _options: any, env: any) => {
      if (tokens[idx].nesting !== 1) return '</div>\n'
      const [, type, id] = tokens[idx].info.trim().split(/\s+/)
      return open(type, env, id)
    }
  })

  md.use(markdownItContainer, 'ws-hint', {
    render: (tokens: any[], idx: number, _options: any, env: any) => tokens[idx].nesting === 1
      ? `<details class="ws-hint"><summary>${escape(pageMessage(env?.relativePath, 'exercise.hint') ?? 'Hint')}</summary>\n`
      : '</details>\n'
  })

  const renderBlockquoteOpen = md.renderer.rules.blockquote_open ??
    ((tokens: any[], idx: number, options: any, _env: any, self: any) => self.renderToken(tokens, idx, options))
  const renderBlockquoteClose = md.renderer.rules.blockquote_close ??
    ((tokens: any[], idx: number, options: any, _env: any, self: any) => self.renderToken(tokens, idx, options))

  md.renderer.rules.blockquote_open = (tokens: any[], idx: number, options: any, env: any, self: any) =>
    isWritersideDoc(env) ? open('tip', env) : renderBlockquoteOpen(tokens, idx, options, env, self)
  md.renderer.rules.blockquote_close = (tokens: any[], idx: number, options: any, env: any, self: any) =>
    isWritersideDoc(env) ? '</div>\n' : renderBlockquoteClose(tokens, idx, options, env, self)
}

function transformCallouts(lines: string[]): string[] {
  const output: string[] = []
  let fence: string | null = null

  for (let index = 0; index < lines.length; index++) {
    const line = lines[index]

    if (fence) {
      if (line.trim().startsWith(fence) && line.trim().replace(/[`~]/g, '') === '') fence = null
      output.push(line)
      continue
    }
    const fenceMatch = line.match(FENCE)
    if (fenceMatch) {
      fence = fenceMatch[1]
      output.push(line)
      continue
    }

    const quoteMatch = line.match(QUOTE_LINE)
    if (!quoteMatch) {
      output.push(line)
      continue
    }

    const end = quoteEnd(lines, index)
    let body = lines.slice(index, end + 1).map(stripQuoteMarker)
    let consumedUpTo = end

    // The style follows the blockquote, or is its last line. Writerside also
    // takes it after one blank line (P2-94).
    let attrs = parseAttrList(lines[end + 1])
    const afterBlank = !attrs && lines[end + 1]?.trim() === '' ? parseAttrList(lines[end + 2]) : null
    if (attrs) {
      consumedUpTo = end + 1
    } else if (afterBlank && isStyle(afterBlank.style ?? afterBlank.type ?? '')) {
      attrs = afterBlank
      consumedUpTo = end + 2
    } else {
      attrs = parseAttrList(body.at(-1))
      if (attrs) body = body.slice(0, -1)
    }

    const type = attrs?.style ?? attrs?.type
    while (body.length && body[0].trim() === '') body.shift()
    while (body.length && body.at(-1)!.trim() === '') body.pop()

    if (!type || !isStyle(type) || body.length === 0) {
      output.push(...lines.slice(index, end + 1))
      index = end
      continue
    }

    const indent = quoteMatch[1]
    const id = attrs?.id && /^[\w-]+$/.test(attrs.id) ? ` ${attrs.id}` : ''
    output.push(type === 'hint' ? `${indent}::: ws-hint` : `${indent}::: ws-callout ${type}${id}`)
    output.push(...body.map((bodyLine) => bodyLine.trim() ? indent + bodyLine : ''))
    output.push(`${indent}:::`)
    index = consumedUpTo
  }

  return output
}

// A line that starts a block of its own, so it cannot continue a paragraph.
const BLOCK_START = /^[ \t]*(?:#{1,6}(?:[ \t]|$)|`{3,}|~{3,}|[-*+][ \t]|\d+[.)][ \t]|<|\{|(?:[-*_][ \t]*){3,}$)/

// The last line of the blockquote starting at `start`. Besides the `>` lines,
// as in CommonMark a line without `>` that follows paragraph text in the quote
// continues that paragraph ("lazy continuation"; P2-94), e.g.
//
//   > Warning! Annotating an API with `@JvmDefault` …
//   Make sure to read the reference page before using it in production.
//   >
//   {style="warning"}
function quoteEnd(lines: string[], start: number): number {
  let end = start
  let fence: string | null = null
  for (;;) {
    const current = stripQuoteMarker(lines[end])
    const fenceMatch = current.match(FENCE)
    if (fenceMatch) fence = fence ? (current.trim().startsWith(fence) ? null : fence) : fenceMatch[1]

    const next = lines[end + 1]
    if (next === undefined) return end
    if (QUOTE_LINE.test(next)) {
      end++
      continue
    }
    const lazy = !fence && current.trim() !== '' && !fenceMatch && next.trim() !== '' && !BLOCK_START.test(next)
    if (!lazy) return end
    end++
  }
}

// `> text` → `text`, keeping the indentation of nested Markdown.
function stripQuoteMarker(line: string): string {
  return line.replace(/^[ \t]*>[ \t]?/, '')
}

// The same parser as code block attribute lines, so both accept every
// spacing Writerside does: `{ style = "note" }`, `{style ="note"}` (P2-70).
function parseAttrList(line: string | undefined): Record<string, string> | null {
  return line === undefined ? null : parseCodeBlockAttrs(line)
}
