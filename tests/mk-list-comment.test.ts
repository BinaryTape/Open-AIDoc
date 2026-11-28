import { describe, expect, it } from 'vitest'
import { createMarkdownRenderer } from 'vitepress'
import { registerMarkdownPlugins } from '../docs/.vitepress/config/markdown.config'

async function render(markdown: string, relativePath = 'koog/agents/index.md') {
  const md = await createMarkdownRenderer('docs', { config: (md) => registerMarkdownPlugins(md) })
  return md.renderAsync(markdown, { relativePath, cleanUrls: true })
}

const count = (html: string, tag: string) => html.split(`<${tag}`).length - 1

// A comment line between two items of a list: markdown-it ends the list there,
// Python-Markdown (docs.koog.ai) drops the comment and goes on with the list (P2-10)
describe('a list split by a Markdown comment in an MkDocs page', () => {
  it('stays one list, as on docs.koog.ai', async () => {
    const html = await render(
      '- `maxAgentIterations` limits the steps.\n\n' +
        '- `missingToolsConversionStrategy` defines the strategy.\n\n' +
        '[//]: # (TODO write about missing tools in the tools section and link it here)\n\n' +
        '- `responseProcessor` defines a custom response handler.\n\n' +
        '[//]: # (TODO write about response processing somewhere?)\n'
    )
    expect(count(html, 'ul')).toBe(1)
    expect(count(html, 'li')).toBe(3)
    // Blank lines between the items: every item a paragraph, the one after the comment too
    expect(html.split(/<li>\s*<p>/).length - 1).toBe(3)
    expect(html).not.toContain('TODO')

    // Only across a comment, and only in MkDocs pages
    expect(count(await render('- One.\n\nText.\n\n- Two.\n'), 'ul')).toBe(2)
    expect(count(await render('- One.\n\n[//]: # (a note)\n\n- Two.\n', 'kotlin/ksp-quickstart.md'), 'ul')).toBe(2)
  })

  it('keeps the numbering of an ordered list', async () => {
    const html = await render('1. First.\n\n[//]: # (a note)\n\n2. Second.\n')
    expect(count(html, 'ol')).toBe(1)
    expect(html).toMatch(/<ol>\s*<li>/)
    expect(count(html, 'li')).toBe(2)
  })
})
