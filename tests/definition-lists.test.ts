import { beforeAll, describe, expect, it } from 'vitest'
import { createMarkdownRenderer, type MarkdownRenderer } from 'vitepress'
import { registerMarkdownPlugins } from '../docs/.vitepress/config/markdown.config'

let md: MarkdownRenderer

beforeAll(async () => {
  md = await createMarkdownRenderer('docs', {
    attrs: { leftDelimiter: '{', rightDelimiter: '}', allowedAttributes: [] },
    config: (md) => registerMarkdownPlugins(md),
  })
})

const squash = (html: string) => html.replace(/\n/g, '')

describe('a Markdown definition list (a term, then ": definition" on the next line)', () => {
  it('renders the terms and definitions of a group as one <dl>', async () => {
    // ktor's client-logging
    const html = squash(await md.renderAsync(
      'The class has these properties:\n\n`logger`\n: Specifies a [`Logger`](#choose_logger) instance.\n\n`format`\n: Specifies the format.\n',
      { relativePath: 'ktor/client-logging.md' },
    ))
    expect(html).toContain('<p>The class has these properties:</p>')
    expect(html.match(/<dl/g)).toHaveLength(1)
    expect(html).toContain('<dt><code>logger</code></dt>')
    expect(html).toContain('<dt><code>format</code></dt>')
    expect(html).toMatch(/<dd>Specifies a <a href="#choose_logger"[^>]*><code>Logger<\/code><\/a> instance\.<\/dd>/)
    expect(html).not.toContain(': Specifies')
  })

  it('keeps a list inside a definition, with its lazy continuation lines', async () => {
    // kmp's kmp-overview
    const html = squash(await md.renderAsync(
      'Choose a use case\n: * To create an app,\nfollow the [tutorial](compose-multiplatform-new-project.md).\n  * To migrate, check out our [migration tutorial](multiplatform-integrate-in-existing-app.md).\n\nNext paragraph.\n',
      { relativePath: 'kmp/kmp-overview.md' },
    ))
    expect(html).toContain('<dt>Choose a use case</dt>')
    const dd = /<dd>(.*?)<\/dd>/.exec(html)![1]
    expect(dd.match(/<li>/g)).toHaveLength(2)
    expect(dd).toMatch(/follow the <a href="\/kmp\/compose-multiplatform-new-project(\.html)?">tutorial<\/a>/)
    expect(html).toMatch(/<\/dl><p>Next paragraph\.<\/p>/)
  })

  it('keeps a definition and the list after it in one <dd>', async () => {
    const html = squash(await md.renderAsync(
      '`level`\n: Specifies the logging level. Available levels:\n  * `LogLevel.NONE` disables logging.\n  * `LogLevel.ALL` logs everything.\n',
      { relativePath: 'ktor/client-logging.md' },
    ))
    const dd = /<dd>(.*?)<\/dd>/.exec(html)![1]
    expect(dd).toContain('Specifies the logging level. Available levels:')
    expect(dd.match(/<li>/g)).toHaveLength(2)
  })

  it('leaves a colon in running text, and a paragraph of several lines, as they were', async () => {
    const html = squash(await md.renderAsync(
      'Ratio : 3 to 1.\n\nFirst line\nsecond line\n: not a definition\n',
      { relativePath: 'kotlin/page.md' },
    ))
    expect(html).not.toContain('<dl')
    expect(html).toContain('<p>Ratio : 3 to 1.</p>')
    expect(html).toContain(': not a definition')
  })
})
