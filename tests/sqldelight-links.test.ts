import { beforeAll, describe, expect, it } from 'vitest'
import { createMarkdownRenderer, type MarkdownRenderer } from 'vitepress'
import { registerMarkdownPlugins } from '../docs/.vitepress/config/markdown.config'

// SQLDelight links to a page of the same directory, as upstream writes them. The
// `.md` went on the end of the href: into the hash (`#code-migrations-md`, the
// section not found: verify-anchors), or after one already there (P3-33).
describe('SQLDelight links to a page', () => {
  let md: MarkdownRenderer
  beforeAll(async () => {
    md = await createMarkdownRenderer('docs', {
      attrs: { leftDelimiter: '{', rightDelimiter: '}', allowedAttributes: [] },
      config: (m) => registerMarkdownPlugins(m),
    })
  })
  const hrefs = async (src: string, relativePath: string) =>
    [...(await md.renderAsync(src + '\n', { relativePath, cleanUrls: true })).matchAll(/<a href="([^"]*)"/g)].map((m) => m[1])

  it('keep the section they point to', async () => {
    // android_sqlite/index.md: [Code Migrations]: migrations#code-migrations
    expect(await hrefs('[a](migrations#code-migrations) [b](types.md#custom-column-types) [c](migrations?x=1#code-migrations)', 'sqldelight/android_sqlite/index.md')).toEqual([
      '/sqldelight/android_sqlite/migrations#code-migrations',
      '/sqldelight/android_sqlite/types#custom-column-types',
      '/sqldelight/android_sqlite/migrations?x=1#code-migrations',
    ])
    // js_sqlite/sqljs_worker.md: [Using a Web Worker](index.md#using-a-web-worker)
    expect(await hrefs('[d](index.md#using-a-web-worker) [e](../multiplatform_sqlite/index.md#setup)', 'sqldelight/js_sqlite/sqljs_worker.md')).toEqual([
      '/sqldelight/js_sqlite/#using-a-web-worker',
      '/sqldelight/multiplatform_sqlite/#setup',
    ])
    expect(await hrefs('[f](migrations#code-migrations)', 'ja/sqldelight/android_sqlite/index.md')).toEqual([
      '/ja/sqldelight/android_sqlite/migrations#code-migrations',
    ])
  })

  it('go to the page when they name its file', async () => {
    expect(await hrefs('[g](types) [h](types.md) [i](#here)', 'sqldelight/android_sqlite/index.md')).toEqual([
      '/sqldelight/android_sqlite/types',
      '/sqldelight/android_sqlite/types',
      '#here',
    ])
    expect(await hrefs('[j](index.md)', 'sqldelight/js_sqlite/sqljs_worker.md')).toEqual(['/sqldelight/js_sqlite/'])
  })
})
