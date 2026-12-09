import { beforeAll, describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { createMarkdownRenderer, type MarkdownRenderer } from 'vitepress'
import { registerMarkdownPlugins } from '../docs/.vitepress/config/markdown.config'

// Each table of a Writerside page in a box of its own, as kotlinlang.org's
// .table__wrapper: the table fills the column and scrolls in the box (P2-65)
describe('the box around tables', () => {
  let md: MarkdownRenderer
  beforeAll(async () => {
    md = await createMarkdownRenderer('docs', {
      attrs: { leftDelimiter: '{', rightDelimiter: '}', allowedAttributes: [] },
      config: (m) => registerMarkdownPlugins(m),
    })
  })
  const render = (src: string, relativePath: string) => md.renderAsync(src, { relativePath, cleanUrls: true })
  const count = (html: string, text: string) => html.split(text).length - 1

  it('holds a Markdown table', async () => {
    const html = await render('Text.\n\n| A | B |\n|---|---|\n| 1 | 2 |\n\nAfter.\n', 'kotlin/x.md')
    expect(html).toMatch(/<div class="ws-table"><table[\s\S]*<\/table>\n<\/div>\n<p>After\.<\/p>/)
  })

  it('holds an HTML table, its rows in the same block', async () => {
    const html = await render('Text.\n\n<table>\n<tr><td>a</td></tr>\n</table>\n\nAfter.\n', 'ktor/x.md')
    expect(html).toContain('<div class="ws-table"><table>\n<tr><td>a</td></tr>\n</table></div>')
  })

  it('holds each table of a Writerside topic once', async () => {
    // A <topic> page renders pieces of its blocks again inline
    const src = readFileSync('docs/kmp/build-ios-android-app.md', 'utf8')
    const html = await render(src, 'kmp/build-ios-android-app.md')
    const tables = count(html, '<table')
    expect(tables).toBeGreaterThan(0)
    expect(count(html, '<div class="ws-table"><table')).toBe(tables)
    expect(count(html, '<div class="ws-table">')).toBe(tables)
  })

  it('leaves the other documentation alone', async () => {
    const html = await render('| A | B |\n|---|---|\n| 1 | 2 |\n', 'koin/x.md')
    expect(html).not.toContain('ws-table')
  })
})
