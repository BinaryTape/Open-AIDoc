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

const render = (src: string, relativePath: string) => md.renderAsync(src, { relativePath })

describe('a heading with a primary label (P2-92)', () => {
  it('renders the Markdown in its title, as any other heading', async () => {
    // kotlin's js-ir-compiler
    const html = await render('## Generate TypeScript declaration files (`d.ts`) {id="generate-typescript-declaration-files-d-ts"}\n<primary-label ref="experimental-opt-in"/>\n\nText.\n', 'kotlin/js-ir-compiler.md')
    expect(html).toMatch(/<TopicTitle id="generate-typescript-declaration-files-d-ts" level="2"[^>]*>Generate TypeScript declaration files \(<code>d\.ts<\/code>\)/)
    expect(html).not.toContain('`d.ts`')
    expect(html).not.toContain('{id=')
  })

  it('has the # link to itself that other headings have', async () => {
    const html = await render('## New features {id=new-stable-features}\n<primary-label ref="stable"/>\n\nText.\n', 'kotlin/whatsnew24.md')
    expect(html).toContain('<a class="header-anchor" href="#new-stable-features" aria-label="Permalink to “New features”">&#8203;</a></TopicTitle>')
  })

  it('keeps the id it had, made from the title when none is written', async () => {
    const html = await render('### Plain `x` title\n<primary-label ref="beta"/>\n\nText.\n', 'kotlin/page.md')
    expect(html).toContain('<TopicTitle id="plain-x-title" level="')
    expect(html).toContain('Plain <code>x</code> title')
  })

  it('rewrites a link in its title as in the text', async () => {
    const html = await render('## Use [the setup](js-project-setup.md)\n<primary-label ref="beta"/>\n\nText.\n', 'kotlin/page.md')
    expect(html).toMatch(/Use <a href="\/kotlin\/js-project-setup(\.html)?">the setup<\/a>/)
  })
})

describe('the title of a Material for MkDocs content tab (P2-92)', () => {
  it('renders its inline Markdown, and keeps the plain text for data-title', async () => {
    // koog's module-versioning
    const html = await render('=== "Stable Modules (`1.4.0`)"\n\n    Text one.\n\n=== "Beta Modules (`1.4.0-beta`)"\n\n    Text two.\n', 'koog/module-versioning.md')
    expect(html).toMatch(/<label class="ws-tab" data-title="Stable Modules \(1\.4\.0\)" for="[^"]+">Stable Modules \(<code>1\.4\.0<\/code>\)<\/label>/)
    expect(html).toMatch(/data-title="Beta Modules \(1\.4\.0-beta\)"[^>]*>Beta Modules \(<code>1\.4\.0-beta<\/code>\)<\/label>/)
    expect(html).not.toContain('`1.4.0`')
  })

  it('still escapes a title that holds HTML characters', async () => {
    const html = await render('=== "A < B & C"\n\n    Text.\n', 'koog/page.md')
    expect(html).toContain('data-title="A &lt; B &amp; C"')
    expect(html).toContain('>A &lt; B &amp; C</label>')
  })
})
