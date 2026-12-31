import { beforeAll, describe, expect, it } from 'vitest'
import { createMarkdownRenderer, type MarkdownRenderer } from 'vitepress'
import { registerMarkdownPlugins } from '../docs/.vitepress/config/markdown.config'

// The overview maps of Spring AI: each part of the SVG links to its page (P1-19)
describe('a diagram that holds links', () => {
  let md: MarkdownRenderer
  beforeAll(async () => {
    md = await createMarkdownRenderer('docs', { config: (md) => registerMarkdownPlugins(md) })
  })

  /** The SVG in the page, as Vue's v-html reads it. */
  const svgOf = (html: string) => {
    const value = html.match(/<span class="linked-diagram" v-html="([^"]*)"><\/span>/)?.[1]
    expect(value).toBeDefined()
    return JSON.parse(value!.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')) as string
  }
  const hrefs = (svg: string) => [...svg.matchAll(/<a\s[^>]*?href="([^"]*)"/g)].map((m) => m[1])
  const render = (src: string, relativePath: string) => md.renderAsync(src, { relativePath, cleanUrls: true })

  it('is put into the page, its links to our pages in the reader’s language', async () => {
    const svg = svgOf(await render('![Spring AI の構成](/spring-ai/spring-ai-project-map.svg)', 'ja/spring-ai/index.md'))
    const links = hrefs(svg)
    expect(links.length).toBeGreaterThan(60)
    expect(links.filter((href) => !href.startsWith('/ja/spring-ai/'))).toEqual([])
    expect(links).toContain('/ja/spring-ai/chatclient/')
    expect(links).toContain('/ja/spring-ai/agents/protocols#a2a')
    expect(svg).toMatch(/^<svg/)
    expect(svg).toMatch(/<title[^>]*>Spring AI の構成<\/title>/)
  })

  it('resolves its links from the page it is on', async () => {
    const links = hrefs(svgOf(await render('![x](/spring-ai/mcp-architecture.svg)', 'spring-ai/mcp/index.md')))
    expect(links).toContain('/spring-ai/models/chat')
    expect(links).toContain('/spring-ai/mcp/client/')
  })

  it('stays an image when it has no links, or in another doc set', async () => {
    expect(await render('![x](/spring-ai/spring-ai-overview.svg)', 'spring-ai/index.md')).toContain('<img src="/spring-ai/spring-ai-overview.svg"')
    expect(await render('![x](/spring-ai/mcp-architecture.svg)', 'koog/index.md')).not.toContain('linked-diagram')
  })
})
