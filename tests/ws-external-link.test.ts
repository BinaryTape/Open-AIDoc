import { beforeAll, describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { createMarkdownRenderer, type MarkdownRenderer } from 'vitepress'
import { registerMarkdownPlugins } from '../docs/.vitepress/config/markdown.config'

// A link to another site written in HTML opened in the same tab; Markdown ones
// and all of ktor.io's open in a new one (P2-72)
describe('HTML links to other sites', () => {
  let md: MarkdownRenderer
  beforeAll(async () => {
    md = await createMarkdownRenderer('docs', {
      attrs: { leftDelimiter: '{', rightDelimiter: '}', allowedAttributes: [] },
      config: (m) => registerMarkdownPlugins(m),
    })
  })
  const render = (src: string, relativePath: string) => md.renderAsync(src, { relativePath, cleanUrls: true })
  const anchors = (html: string) => html.match(/<a\b[^>]*>/g) ?? []

  it('open in a new tab, as the TL;DR box of a Ktor plugin', async () => {
    const html = await render(readFileSync('docs/ktor/server-compression.md', 'utf8'), 'ktor/server-compression.md')
    expect(html).toContain('<a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/compression" target="_blank" rel="noreferrer">')
  })

  it('keep their own target and rel, and leave links on the site alone', async () => {
    const html = await render(
      '<p><a href="https://a.example" target="_self">a</a> <a href="//b.example" rel="me">b</a> <a href="server-routing.md">c</a> <a :href="x">d</a></p>\n',
      'ktor/x.md',
    )
    expect(anchors(html.replace(/ data-tooltip="[^"]*"/g, ''))).toEqual([
      '<a href="https://a.example" target="_self">',
      '<a href="//b.example" rel="me" target="_blank">',
      '<a href="/ktor/server-routing">',
      '<a :href="x">',
    ])
  })

  it('get the target once on a Writerside topic', async () => {
    // A <topic> page renders pieces of its blocks again inline
    const html = await render(readFileSync('docs/kmp/build-ios-android-app.md', 'utf8'), 'kmp/build-ios-android-app.md')
    const external = anchors(html).filter((a) => /\shref="https?:\/\//.test(a))
    expect(external.length).toBeGreaterThan(0)
    for (const a of external) expect(a.match(/target=/g), a).toHaveLength(1)
  })

  it('are left alone in the other documentation', async () => {
    const html = await render('<p><a href="https://a.example">a</a></p>\n', 'koin/x.md')
    expect(anchors(html).filter((a) => a.includes('example'))).toEqual(['<a href="https://a.example">'])
  })
})
