/**
 * The tooltips of the links in the text (P2-95). ktor.io says on every link to
 * its own pages and sections what is there; kotlinlang.org on those to the
 * documentation it takes from other repositories (coroutines, Dokka, Lincheck,
 * the API guidelines). A link to a page shows the page's summary
 * (linkSummaryOf), one to a section the section's first paragraph. The text is
 * read from the page in the same language on every build, so it follows the
 * translation. theme/link-tooltip.ts shows it.
 */
import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { linkTitle } from '../plugins/markdown/writerside/markdown-it-ws-empty-link-text'
import { splitLocale } from './last-modified'
import { linkSummaryOf, linkTarget, pageVariables, plainText, readDocsPage, substituteVariables, writersideVariables } from './writerside-variables'

/** The repositories of the Kotlin pages whose links carry a tooltip (last-modified/<id>.json lists their pages) */
export const TOOLTIP_REPOS = ['kotlinx-coroutines', 'dokka', 'lincheck', 'api-guidelines']

/** ktor.io's longest tooltip, in Latin letters; a CJK character takes the room of two */
export const MAX_WIDTH = 284

const CODE = /^([ >]*)(```|~~~)[\s\S]*?^\1\2[ \t]*$/gm
const LIST_ITEM = /^(?:[-*+]|\d+[.)])(?:\s+|$)/
// No text of the section: a heading, a table, a line of attributes, a rule, an image alone, a link definition
const NO_TEXT = /^(?:#{1,6}\s|\||\{[^}]*}$|[-*_=]{3,}$|!\[[^\]]*]\([^)]*\)(?:\{[^}]*})?$|\[[^\]]+]:)/
const BLOCK_TAGS = 'chapter|procedure|step|list|li|tabs?|note|tip|warning|p|include|snippet|var'

const escapeRe = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/**
 * The source of the section with this id: what follows its heading, up to the
 * next one as high, or the content of its <chapter> or <procedure>.
 */
export function sectionOf(page: string, id: string): string | null {
  const source = page.replace(/\r\n/g, '\n')
  const at = new RegExp(`\\{#${escapeRe(id)}[\\s}]|[\\s{]id\\s*=\\s*["']${escapeRe(id)}["']`).exec(source)?.index
  if (at === undefined) return null
  // The match may start with the line break before the id
  const lineStart = source.lastIndexOf('\n', source[at] === '\n' ? at - 1 : at) + 1
  const line = source.slice(lineStart).split('\n', 1)[0]
  const level = /^ {0,3}(#{1,6})\s/.exec(line)?.[1].length
  if (level) {
    const rest = source.slice(lineStart + line.length + 1)
    // A `# comment` in a code block is no heading
    const end = rest.replace(CODE, (code) => code.replace(/#/g, ' ')).search(new RegExp(`^ {0,3}#{1,${level}}\\s`, 'm'))
    return end < 0 ? rest : rest.slice(0, end)
  }
  const open = source.lastIndexOf('<', at)
  const tag = /^<(chapter|procedure)\b[^>]*>/.exec(source.slice(open))
  if (!tag) return null
  let depth = 0
  for (const m of source.slice(open).matchAll(new RegExp(`<(/?)${tag[1]}\\b[^>]*>`, 'g'))) {
    depth += m[1] ? -1 : 1
    if (depth === 0) return source.slice(open + tag[0].length, open + m.index)
  }
  return null
}

/** The first paragraph of a section, in its lists, steps and notes too, but not in code or a table. */
function firstText(section: string): string | null {
  const body = section
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(CODE, '\n\n')
    .replace(/<(code-block|table|tldr|title)\b[\s\S]*?<\/\1>/g, '\n\n')
    .replace(/<p>([\s\S]*?)<\/p>/g, (_, text) => `\n\n${text.replace(/\s*\n\s*/g, ' ').trim()}\n\n`)
    .replace(new RegExp(`</?(?:${BLOCK_TAGS})\\b[^>]*>`, 'g'), '\n\n')
    .replace(/^#{1,6}\s.*$/gm, '\n\n')
  for (const block of body.split(/\n[ \t>]*\n/)) {
    const lines = block.replace(/^[ \t]*(?:>[ \t]?)+/gm, '').trim().split('\n').map((line) => line.trim())
    if (!lines[0] || NO_TEXT.test(lines[0])) continue
    // Up to the list that follows without a blank line
    const end = lines.findIndex((line, i) => i > 0 && LIST_ITEM.test(line))
    const text = (end < 0 ? lines : lines.slice(0, end)).join(' ').replace(LIST_ITEM, '').replace(/\{[^}]*}\s*$/, '')
    // Not a tag or an image on its own
    if (plainText(text)) return text
  }
  return null
}

/** The tooltip of a link to a section: its first paragraph. Null for one without text, as a table. */
export function sectionSummaryOf(page: string, id: string): string | null {
  const section = sectionOf(page, id)
  const text = section === null ? null : firstText(section)
  return text === null ? null : plainText(substituteVariables(text, pageVariables(page))) || null
}

const WIDE = /[\u1100-\u11ff\u2e80-\u9fff\uac00-\ud7af\uf900-\ufaff\uff00-\uff60]/

/** Text no longer than a tooltip holds, cut after a word (or a CJK character) and ended with "…". */
export function cutText(text: string, max = MAX_WIDTH): string {
  let width = 0
  let end = 0
  let previous = ''
  for (let i = 0; i < text.length; i++) {
    const wide = WIDE.test(text[i])
    if (/\s/.test(text[i]) || wide || WIDE.test(previous)) end = i
    width += wide ? 2 : 1
    if (width > max) return `${text.slice(0, end || i).replace(/[\s,，、;；:：]+$/, '')}…`
    previous = text[i]
  }
  return text
}

const decode = (text: string) =>
  text.replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
const encode = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** The Kotlin pages whose links carry a tooltip: `kotlin/coroutines-basics.md` */
export function readTooltipPages(dir = path.resolve('docs/.vitepress/last-modified')): Set<string> {
  const files = readdirSync(dir).filter((file) => TOOLTIP_REPOS.includes(file.replace(/\.json$/, '')))
  return new Set(files.flatMap((file) => Object.keys(JSON.parse(readFileSync(path.join(dir, file), 'utf8')))))
}
let tooltipPages: Set<string> | undefined

// Tooltips by page and section, for as long as the page's source is the same (dev server)
const summaries = new Map<string, { source: string; text: string | null }>()

/**
 * The tooltip of a link on the page at `relativePath`, or null for a link
 * that has none.
 * @param href - The link, as written or as the link rewriter left it
 */
export function linkTooltip(
  relativePath: string,
  href: string,
  readPage: (relativePath: string) => string | null = readDocsPage,
): string | null {
  if (!href || /^(?:[a-z][a-z0-9+.-]*:|\/\/[^/]*\.)/i.test(href)) return null
  const docType = splitLocale(relativePath)[1].split('/')[0]
  if (docType !== 'ktor' && docType !== 'kotlin') return null
  const at = href.indexOf('#')
  const target = at === 0 ? relativePath : linkTarget(relativePath, href.replace(/\.topic(?=$|[?#])/, '.md'))
  const page = splitLocale(target)[1]
  if (!page.startsWith(`${docType}/`)) return null
  if (docType === 'kotlin' && !(tooltipPages ??= readTooltipPages()).has(page)) return null

  const source = readPage(target)
  if (!source) return null
  let id = at < 0 ? '' : href.slice(at + 1)
  try {
    id = decodeURIComponent(id)
  } catch {}
  const key = `${target}#${id}`
  const known = summaries.get(key)
  if (known?.source === source) return known.text
  // A link without a text shows the title of what it links to
  const titled = source.replace(/(?<!!)\[]\(([^)\s]+)\)/g, (link, to) => linkTitle(to, { relativePath: target }) ?? link)
  const summary = id ? sectionSummaryOf(titled, id) : linkSummaryOf(titled)
  const text = summary && cutText(decode(substituteVariables(summary, writersideVariables(docType))))
  summaries.set(key, { source, text })
  return text
}

const attr = (tag: string, name: string) => new RegExp(`\\s${name}\\s*=\\s*["']([^"']*)["']`, 'i').exec(tag)?.[1]

/** The links of a piece of HTML with their tooltips. */
export function addLinkTooltips(html: string, tooltipOf: (href: string) => string | null): string {
  return html.replace(/<a(?=\s)(?:[^>"']|"[^"]*"|'[^']*')*>/gi, (tag) => {
    const href = attr(tag, 'href')
    if (!href || /\sdata-tooltip\s*=/i.test(tag) || /(?:^|\s)(?:ws-button|header-anchor)(?:\s|$)/.test(attr(tag, 'class') ?? '')) return tag
    const text = tooltipOf(href)
    return text ? `<a data-tooltip="${encode(text)}"${tag.slice(2)}` : tag
  })
}
