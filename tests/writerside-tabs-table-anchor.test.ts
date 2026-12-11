import { readFileSync } from 'node:fs'
import { beforeAll, describe, expect, it } from 'vitest'
import { createMarkdownRenderer, type MarkdownRenderer } from 'vitepress'
import { registerMarkdownPlugins } from '../docs/.vitepress/config/markdown.config'

let md: MarkdownRenderer
beforeAll(async () => {
  md = await createMarkdownRenderer('docs', {
    attrs: { leftDelimiter: '{', rightDelimiter: '}', allowedAttributes: [] },
    config: (m) => registerMarkdownPlugins(m),
  })
})
const render = (src: string, relativePath: string) => md.renderAsync(src, { relativePath, cleanUrls: true })
const fence = (lang: string, code: string) => '```' + lang + '\n' + code + '\n```\n'

// kotlinlang.org names a tab of bare code blocks for its language; our tabs had
// no labels (P2-97, compatibility-guide-15)
describe('code blocks right in <tabs>', () => {
  it('each get a tab named for the language', async () => {
    const src = '> In Gradle:\n>\n> <tabs>\n>\n> ```kotlin\n> val a = 1\n> ```\n>\n> ```groovy\n> def a = 1\n> ```\n>\n> </tabs>\n>\n> {style="note"}\n'
    const html = await render(src, 'ja/kotlin/compatibility-guide-15.md')
    expect(html.match(/<tab title="(\w+)">/g)).toEqual(['<tab title="Kotlin">', '<tab title="Groovy">'])
    expect(html.match(/<\/tab>/g)).toHaveLength(2)
  })

  it('leaves the blocks of a <tab> alone', async () => {
    const html = await render(`<tabs>\n<tab title="Gradle">\n\n${fence('kotlin', 'val a = 1')}\n</tab>\n</tabs>\n`, 'kotlin/gradle-compiler-options.md')
    expect(html.match(/<tab\b/g)).toHaveLength(1)
  })

  it('leaves the blocks of a Ktor <TabItem>, and those after the tabs, alone', async () => {
    const src = `<Tabs>\n<TabItem title="Application.kt">\n\n${fence('kotlin', 'val a = 1')}\n</TabItem>\n</Tabs>\n\n${fence('kotlin', 'val b = 2')}`
    const html = await render(src, 'ktor/server-engines.md')
    expect(html).not.toMatch(/<tab\b/)
  })
})

// The table of kmp/ios-ci-cd-teamcity: no header row in the original, ja, ko
// and zh-Hant (a paragraph of pipes on our pages), and {style="none"} right
// after it (one more, empty row on ours) (P2-98)
describe('Writerside tables', () => {
  it('without a header row are tables of their rows', async () => {
    const html = await render('Intro.\n\n|------|------|\n| **Issuer ID** | one |\n| **Key ID** | two |\n{style="none"}\n\n### Next\n', 'ko/kmp/ios-ci-cd-teamcity.md')
    expect(html).not.toContain('|---')
    expect(html).not.toContain('<thead>')
    expect(html.match(/<tr>/g)).toHaveLength(2)
    expect(html).toContain('<td><strong>Issuer ID</strong></td>')
    expect(html).not.toContain('style="none"')
  })

  it('take the attributes after the last row, not one more row', async () => {
    const html = await render('| Field | Description |\n|---|---|\n| **Issuer ID** | one |\n{style="none"}\n', 'kmp/ios-ci-cd-teamcity.md')
    expect(html.match(/<tr>/g)).toHaveLength(2)
    expect(html).not.toMatch(/<td[^>]*><\/td>/)
    // style="none": the first row is a row like the others, as on kotlinlang.org
    expect(html).not.toContain('<th>')
    expect(html).toContain('<td>Field</td>')
    expect(html).not.toContain('style=')
  })

  it('keep their header row without the style', async () => {
    const html = await render('| Field | Description |\n|---|---|\n| a | b |\n', 'kmp/ios-ci-cd-teamcity.md')
    expect(html).toContain('<th>Field</th>')
  })

  it('in code are left alone', async () => {
    const src = '<code-block lang="text">\n| ----- |\n| T 1 | T 2 |\n| ----- |\n</code-block>\n\n```text\n\n|---|---|\n| a | b |\n```\n'
    const html = await render(src, 'kotlin/lincheck-operation-execution-options.md')
    expect(html).not.toContain('<table')
  })
})

// kotlinlang.org writes <anchor name="x"/> as <a name="x">; ours stayed an
// unknown element and #x went nowhere (P2-99, dokka-cli and three more)
describe('<anchor name>', () => {
  it('is an empty link with the id, in a table, a <def> and alone', async () => {
    const src = '| a | b |\n|---|---|\n| x | y <anchor name="includes-cli"/> |\n\n<deflist>\n<def title="offlineMode">\n    <anchor name="includes-json"/>\n    <p>x</p>\n</def>\n</deflist>\n\n<anchor name="maven-compiler-extensions-version"/>\n\nText.\n'
    const html = await render(src, 'zh-Hant/kotlin/dokka-cli.md')
    expect(html).not.toContain('<anchor')
    for (const id of ['includes-cli', 'includes-json', 'maven-compiler-extensions-version']) expect(html).toContain(`<a id="${id}" class="ws-anchor"></a>`)
  })

  it('stops below the nav bar, as a heading does', () => {
    const css = readFileSync('docs/.vitepress/theme/style.css', 'utf8')
    expect(css).toMatch(/\.vp-doc a\.ws-anchor \{\s*scroll-margin-top: calc\(var\(--vp-nav-height\)/)
  })
})

describe('outside Writerside', () => {
  it('nothing changes', async () => {
    const html = await render('|---|---|\n| a | b |\n\n<anchor name="x"/>\n', 'koin/setup/index.md')
    expect(html).not.toContain('<table')
    expect(html).toContain('<anchor name="x"/>')
  })
})
