import { describe, expect, it } from 'vitest'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createMarkdownRenderer } from 'vitepress'
import { registerMarkdownPlugins } from '../docs/.vitepress/config/markdown.config'
import { processTopicContentAsync } from '../tools/pipeline/processors/TopicProcessor.mjs'

describe('Writerside button links in the sync (P3-58)', () => {
  const dir = mkdtempSync(join(tmpdir(), 'topics-'))
  writeFileSync(join(dir, 'kotlin-toolchain.md'), '# Kotlin Toolchain\n\nSome text.\n')
  const convert = (src: string) => processTopicContentAsync(join(dir, 'quickstart.md'), dir, src)

  it('keeps a button link to another page as a button', async () => {
    const src =
      '<a href="kotlin-toolchain.md" as="button" mode="rock" icon="arrow-right" icon-position="right">Get started with KMP using Kotlin Toolchain</a>'
    const out = await convert(src)
    expect(out).toContain(src)
    expect(out).not.toContain('<Links')
  })

  it('still turns a plain link to another page into a link card', async () => {
    const out = await convert('<a href="kotlin-toolchain.md">Kotlin Toolchain</a>')
    expect(out).toContain('<Links href=')
  })
})

async function render(markdown: string, relativePath = 'kmp/multiplatform-publish-libraries-to-npm.md') {
  const md = await createMarkdownRenderer('docs', { config: (md) => registerMarkdownPlugins(md) })
  return md.renderAsync(markdown, { relativePath, cleanUrls: true })
}

const hrefs = (html: string) => [...html.matchAll(/<a href="([^"]*)"/g)].map((m) => m[1])

describe('bare URLs next to CJK text (P2-100)', () => {
  it.each([
    ['full-width bracket', '（要注册，请访问 https://kotl.in/slack）', 'https://kotl.in/slack', '）'],
    ['Japanese text', 'https://wandb.ai/home）の左サイドバー', 'https://wandb.ai/home', '）の左サイドバー'],
    ['full-width stop', '快照发布在 https://central.sonatype.com/repository/maven-snapshots/。', 'https://central.sonatype.com/repository/maven-snapshots/', '。'],
    ['Han characters', '打开 https://wandb.ai/home左侧边栏', 'https://wandb.ai/home', '左侧边栏'],
  ])('ends the link at a %s', async (_, src, url, after) => {
    const html = await render(src)
    expect(hrefs(html)).toEqual([url])
    expect(html).toContain(`>${url}</a>${after}`)
  })

  it('links several URLs in one paragraph', async () => {
    const html = await render('见 https://a.org/x，以及 https://b.org/y。')
    expect(hrefs(html)).toEqual(['https://a.org/x', 'https://b.org/y'])
  })

  it('leaves URLs that end at a space or ASCII punctuation alone', async () => {
    const html = await render('See https://kotl.in/slack, or https://example.com/a?b=c (here).')
    expect(hrefs(html)).toEqual(['https://kotl.in/slack', 'https://example.com/a?b=c'])
  })

  it('leaves explicit Markdown links with CJK in the URL alone', async () => {
    const html = await render('[エスケープ解析](https://ja.wikipedia.org/wiki/エスケープ解析)', 'ja/kotlin/whatsnew1420.md')
    expect(hrefs(html)).toEqual(['https://ja.wikipedia.org/wiki/%E3%82%A8%E3%82%B9%E3%82%B1%E3%83%BC%E3%83%97%E8%A7%A3%E6%9E%90'])
  })
})
