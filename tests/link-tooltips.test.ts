/**
 * The tooltips of the links in the text (P2-95): which links have one, the
 * text of a section, and the Markdown and HTML that carry it.
 */
import { beforeAll, describe, expect, it } from 'vitest'
import { createMarkdownRenderer, type MarkdownRenderer } from 'vitepress'
import { registerMarkdownPlugins } from '../docs/.vitepress/config/markdown.config'
import { addLinkTooltips, cutText, linkTooltip, readTooltipPages, sectionSummaryOf } from '../docs/.vitepress/utils/link-tooltips'
import { linkSummaryOf } from '../docs/.vitepress/utils/writerside-variables'

const lines = (...l: string[]) => l.join('\n')

describe('sectionSummaryOf: the first paragraph of a section', () => {
  it.each<[string, string[], string]>([
    // ktor.io/docs/server-static-content.html#precompressed
    ['its own', ['## Pre-compressed files {id="s"}', '', 'Ktor can serve [Compression](server-compression.md)', 'files.', '', 'More.'], 'Ktor can serve Compression files.'],
    ['right under the heading, up to a list', ['## A {id="s"}', 'You need to:', '1. Create a `CodeResolver`.'], 'You need to:'],
    ['of the section inside it', ['## Configure {id="s"}', '### Templates {id="t"}', 'To load them, assign the [TemplateLoader][loader].'], 'To load them, assign the TemplateLoader.'],
    ['after the code, whose comments are no headings', ['## A {id="s"}', '```bash', '# comment', '```', '', 'Text.'], 'Text.'],
    ['of a note', ['## A {id="s"}', '', '> This guide applies to v2.', '>', '> More.', '', 'Text.'], 'This guide applies to v2.'],
    ['of a snippet', ['## A {id="s"}', '', '<snippet id="x">', '', 'Each class.', '', '</snippet>'], 'Each class.'],
    ['of a chapter', ['<chapter title="A" id="s">', '    <p>', '        Create a <Path>Dockerfile</Path>', '        now.', '    </p>', '</chapter>'], 'Create a Dockerfile now.'],
    ['of the first step', ['<procedure title="A" id="s">', '<step>', '<p>Click (<img src="x.png" alt="run"/>) to run.</p>', '</step>', '</procedure>'], 'Click () to run.'],
    ['with the type arguments in its code', ['## A {id="s"}', '', 'Use `receive<String>()`.'], 'Use receive&lt;String&gt;().'],
  ])('%s', (_, source, text) => {
    expect(sectionSummaryOf(lines('# Page', '', 'Intro.', '', ...source, ''), 's')).toBe(text)
  })

  it('is null for a table, an empty section and an id that is not there', () => {
    const page = lines('## A {id="a"}', '', '| x | y |', '|---|---|', '| 1 | 2 |', '', '## B {id="b"}', '', '## C {id="c"}', '', 'Text.')
    expect(['a', 'b', 'none'].map((id) => sectionSummaryOf(page, id))).toEqual([null, null, null])
  })
})

describe('cutText', () => {
  it('cuts after a word, with an ellipsis, and leaves a short text', () => {
    expect(cutText('one two three', 9)).toBe('one two…')
    expect(cutText('one two', 7)).toBe('one two')
  })

  it('counts a CJK character as two and cuts after any of them', () => {
    expect(cutText('路由是核心插件', 8)).toBe('路由是核…')
    expect(cutText('路由，是核心插件', 7)).toBe('路由…')
  })
})

describe('linkTooltip: which links have one', () => {
  const page = lines('# T', '', 'Page text.', '', '## S {id="s"}', '', 'Section text.')
  const read = (paths: string[]) => (path: string) => { paths.push(path); return page }

  it('reads the page in the same language', () => {
    const paths: string[] = []
    const tip = (from: string, href: string) => linkTooltip(from, href, read(paths))
    expect(tip('ktor/a.md', '#s')).toBe('Section text.')
    expect(tip('ktor/a.md', '/ktor/server-x.md')).toBe('Page text.')
    expect(tip('ja/ktor/a.md', '/ja/ktor/server-y.md#s')).toBe('Section text.')
    expect(tip('ko/ktor/a.md', 'server-z.topic#s')).toBe('Section text.')
    expect(paths).toEqual(['ktor/a.md', 'ktor/server-x.md', 'ja/ktor/server-y.md', 'ko/ktor/server-z.md'])
  })

  it('on Kotlin pages only to the pages from the four other repositories, as on kotlinlang.org', () => {
    const tip = (from: string, href: string) => linkTooltip(from, href, () => page)
    expect(tip('kotlin/lambdas.md', '/kotlin/coroutines-basics.md')).toBe('Page text.')
    expect(tip('zh-Hant/kotlin/coroutines-basics.md', '#s')).toBe('Section text.')
    expect(tip('kotlin/kotlin-doc.md', '/kotlin/dokka-introduction.md')).toBe('Page text.')
    expect(tip('kotlin/coroutines-basics.md', '/kotlin/null-safety.md')).toBeNull()
    expect(tip('kotlin/null-safety.md', '#s')).toBeNull()
    expect(tip('kotlin/serialization.md', '#s')).toBeNull()
  })

  it('on no other link', () => {
    for (const [from, href] of [
      ['ktor/a.md', 'https://ktor.io/x'], ['ktor/a.md', 'mailto:a@b.c'], ['ktor/a.md', '/kotlin/coroutines-basics.md'],
      ['koog/a.md', '#s'], ['kmp/a.md', '/kotlin/coroutines-basics.md'], ['index.md', '/ktor/a.md'], ['ktor/a.md', ''],
    ]) expect(linkTooltip(from, href, () => page), `${from} ${href}`).toBeNull()
    expect(linkTooltip('ktor/a.md', '/ktor/gone.md', () => null)).toBeNull()
  })

  it('knows the pages of the four repositories', () => {
    const pages = readTooltipPages()
    for (const p of ['coroutines-basics', 'dokka-gradle', 'lincheck-guide', 'api-guidelines-introduction']) expect(pages.has(`kotlin/${p}.md`), p).toBe(true)
    expect(pages.has('kotlin/null-safety.md')).toBe(false)
  })
})

it('addLinkTooltips escapes the text, once, and leaves buttons and headings alone', () => {
  const html = addLinkTooltips('<p><a href="#a">x</a> <a class="ws-button x" href="#a">b</a> <a class="header-anchor" href="#a">#</a></p>', () => 'receive<String>("a")')
  expect(html).toBe('<p><a data-tooltip="receive&lt;String&gt;(&quot;a&quot;)" href="#a">x</a> <a class="ws-button x" href="#a">b</a> <a class="header-anchor" href="#a">#</a></p>')
  expect(addLinkTooltips(html, () => 'other')).toBe(html)
})

it('a summary keeps the type arguments in code and drops the marks of references', () => {
  expect(linkSummaryOf('# T\n\nUse `receive<String>()` of [Darwin](https://w.org/D_(os)) and [Job], [flow][f].')).toBe('Use receive&lt;String&gt;() of Darwin and Job, flow.')
})

it.each([
  // Emphasis next to Chinese, Japanese and Korean text, which has no space around it
  ['_Feature_ 更名为 _Plugin_，以更好地描述', 'Feature 更名为 Plugin，以更好地描述'],
  ['Kotlin 使用了 _協同程式 (coroutines)_。協同程式', 'Kotlin 使用了 協同程式 (coroutines)。協同程式'],
  ['这也被称为*挂起点*。 如果', '这也被称为挂起点。 如果'],
  ['개념인 _코루틴(coroutines)_을 사용', '개념인 코루틴(coroutines)을 사용'],
  ['不透明（_opaque_）權杖', '不透明（opaque）權杖'],
  ['the *path* and _UI thread_.', 'the path and UI thread.'],
  // No emphasis
  ['使用 token_use 或 refresh_token 声明', '使用 token_use 或 refresh_token 声明'],
  ['名为 `application.*` 的文件、`/user/*` 和 `*.kt`', '名为 application.* 的文件、/user/* 和 *.kt'],
  ['通配符 (`*`) 和 <code>_a_</code>', '通配符 (*) 和 _a_'],
  ['2 * 3 * 4', '2 * 3 * 4'],
])('a summary drops the marks of emphasis only: %s', (source, text) => {
  expect(linkSummaryOf(`# T\n\n${source}`)).toBe(text)
})

describe('the rendered page', () => {
  let md: MarkdownRenderer
  beforeAll(async () => { md = await createMarkdownRenderer('docs', { config: registerMarkdownPlugins }) })
  const render = (source: string, relativePath: string) => md.renderAsync(source, { relativePath, path: `${process.cwd()}/docs/${relativePath}` })

  it('has the tooltip on Markdown and HTML links, from the translated pages', async () => {
    const html = await render(lines(
      '# T', '', 'See [files](server-static-content.md#precompressed) and <a href="server-static-content.md#precompressed">these</a>.', '',
      '[Site](https://ktor.io) [Static](server-static-content.md)', ''), 'ktor/link-tooltips-test.md')
    const tips = [...html.matchAll(/data-tooltip="([^"]+)"/g)].map((m) => m[1])
    expect(tips).toHaveLength(3)
    expect(tips[0]).toBe(tips[1])
    expect(tips[2]).not.toBe(tips[0])
    expect(html).toMatch(/<a href="https:\/\/ktor\.io"(?![^>]*data-tooltip)/)
    expect(html).toMatch(/class="header-anchor"(?![^>]*data-tooltip)/)
  })
})
