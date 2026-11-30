import { beforeAll, describe, expect, it, vi } from 'vitest'
import { createMarkdownRenderer, type MarkdownRenderer } from 'vitepress'

// kotlin-cn's pages are copied in by kotlin-cn:prepare (not in git): the check that
// a page exists there says yes, for kotlin-cn only
vi.mock('node:fs', async (original) => {
  const fs = await original<typeof import('node:fs')>()
  const existsSync = (path: any) => /sites[\\/]kotlin-cn[\\/]docs[\\/]/.test(String(path)) || fs.existsSync(path)
  return { ...fs, existsSync, default: { ...fs, existsSync } }
})

const { installKotlinCnLinkRewrite } = await import('../sites/kotlin-cn/.vitepress/kotlin-cn-link-rewrite')

describe('kotlin-cn link rewrite', () => {
  let md: MarkdownRenderer
  beforeAll(async () => {
    md = await createMarkdownRenderer('docs', { config: (m) => installKotlinCnLinkRewrite(m) })
  })
  const render = (src: string) => md.renderAsync(src, { relativePath: 'docs/multiplatform/quickstart.md', cleanUrls: true })

  it('sends a link component on a line of its own to the kotlin-cn route', async () => {
    // kmp/quickstart.md since the 11-29 sync: <Links href="kotlin-toolchain.md">, which the
    // main site's rules make /kmp/kotlin-toolchain. VitePress parses that line as a
    // top-level html_inline: it kept the main site's route (kotlin-cn:verify, P3-42)
    const html = await render([
      'See [it](/kotlin/wasm-get-started).', '',
      '<Links href="/kmp/kotlin-toolchain" summary="">使用 Kotlin Toolchain 开始使用 KMP</Links>', '',
      '<div><a href="/koog/agents">Agents</a></div>', '',
    ].join('\n'))
    expect(html).toContain('<Links href="/docs/multiplatform/kotlin-toolchain"')
    // as a link in the text and one in an HTML block already were
    expect(html).toContain('href="/docs/language/wasm-get-started"')
    expect(html).toContain('href="/docs/koog/agents"')
    expect(html).not.toMatch(/href="\/(?:kotlin|kmp|koog)\//)
  })
})
