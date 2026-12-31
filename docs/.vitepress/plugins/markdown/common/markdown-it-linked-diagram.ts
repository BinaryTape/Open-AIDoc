import fs from 'node:fs'
import type MarkdownIt from 'markdown-it'
import { springAiRewriteHref } from '../../../link-rewrites/spring-ai.link-rewrite'
import { isDocType } from '../../../utils/doctype-utils'
import { imageFile } from '../writerside/markdown-it-ws-inline-icon'

/**
 * Three of Spring AI's diagrams are maps of the documentation: each part is a
 * link, and the text says to select one. docs.spring.io puts such an SVG into
 * the page (`opts=inline`), as links do nothing in an <img>. Do the same with
 * every SVG that holds links, so a map a later sync brings in works too (P1-19).
 *
 * The links are written for the official page's address (`client/index.html`):
 * they go to our page in the reader's language, as the links in the text do.
 * v-html, as Vue drops a <style> from a template.
 */
const sources = new Map<string, string | undefined>()

/** The SVG when it holds links. Read once: every language shows the same file. */
function linkedSvg(file: string): string | undefined {
  if (!sources.has(file)) {
    const svg = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : ''
    sources.set(file, /<a\s[^>]*\bhref=/.test(svg) ? svg.slice(svg.indexOf('<svg')) : undefined)
  }
  return sources.get(file)
}

export default function markdownItLinkedDiagram(md: MarkdownIt) {
  const { escapeHtml } = md.utils

  const inPage = (svg: string, alt: string, env: any) =>
    svg
      .replace(/(<a\s[^>]*?)(?:xlink:)?href="([^"]*)"/g, (_, before: string, href: string) => {
        const target = springAiRewriteHref(env, href.replace(/\.html(?=#|$)/, '.md'))
        const external = /^https?:/.test(target) ? ' target="_blank" rel="noreferrer"' : ''
        return `${before}href="${escapeHtml(target)}"${external}`
      })
      // The name a reader hears and sees on hover, in the page's language
      .replace(/(<title[^>]*>)[^<]*(<\/title>)/, (_, open: string, close: string) => `${open}${escapeHtml(alt)}${close}`)

  md.core.ruler.push('linked_diagram', (state) => {
    if (!isDocType(state.env, 'spring-ai')) return
    for (const token of state.tokens) {
      for (const child of token.children ?? []) {
        const src = child.type === 'image' ? child.attrGet('src') : null
        if (!src || !/\.svg$/.test(src)) continue
        const file = imageFile(src, state.env)
        const svg = file && linkedSvg(file)
        if (!svg) continue
        child.type = 'html_inline'
        child.content = `<span class="linked-diagram" v-html="${escapeHtml(JSON.stringify(inPage(svg, child.content, state.env)))}"></span>`
        child.children = null
      }
    }
  })
}
