import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import {
  convertAntoraPage,
  loadAntoraModule,
  parseAntoraNav,
  sidebarLink,
  withCallouts,
} from '../tools/pipeline/processors/AsciidocProcessor.mjs'
import {
  convertSpringAiPages,
  mapSpringAiDocPath,
  pageAliases,
  springAiMovedPages,
  springAiOfficialUrl,
  springAiStrategy,
} from '../tools/pipeline/sync-strategies/strategy-spring-ai.mjs'

// docs.spring.io/spring-ai is an Antora site: its AsciiDoc pages are converted
// to Markdown before they are translated (tools/pipeline/processors/AsciidocProcessor.mjs).
let antora: string
let module: Awaited<ReturnType<typeof loadAntoraModule>>

beforeAll(async () => {
  antora = mkdtempSync(join(tmpdir(), 'antora-'))
  mkdirSync(join(antora, 'modules/ROOT/pages/chatclient'), { recursive: true })
  mkdirSync(join(antora, 'modules/ROOT/partials'), { recursive: true })
  writeFileSync(join(antora, 'antora.yml'), "name: ai\nasciidoc:\n  attributes:\n    spring-ai-version: '2.1.0'\n")
  writeFileSync(join(antora, 'modules/ROOT/partials/note.adoc'), 'NOTE: Included from a partial.\n')
  module = await loadAntoraModule(antora)
})

afterAll(() => rmSync(antora, { recursive: true, force: true }))

const convert = (source: string, page = 'chatclient/basics', pageTitles = new Map<string, string>(), movedPages = new Map<string, string>()) =>
  convertAntoraPage(source, { page, module, pageTitles, imageBase: '/spring-ai/', movedPages })

describe('Spring AI: AsciiDoc to Markdown', () => {
  it('keeps the title and gives each section its Antora id', () => {
    expect(convert('= Basics\n\n== Creating a ChatClient\n\nText.\n\n=== Using `ChatClient.Builder`\n')).toBe(
      '# Basics\n\n## Creating a ChatClient {#_creating_a_chatclient}\n\nText.\n\n### Using `ChatClient.Builder` {#_using_chatclient_builder}\n',
    )
  })

  it('keeps an id set by hand', () => {
    expect(convert('= T\n\n[[chat-options]]\n== Chat Options\n')).toContain('## Chat Options {#chat-options}')
  })

  it('links pages relative to this one, as Antora resolves xrefs from the module root', () => {
    const titles = new Map([['rag/index', 'Retrieval Augmented Generation']])
    expect(convert('= T\n\nSee xref:rag/index.adoc#_custom_template[the template] and xref:rag/index.adoc[].\n', 'chatclient/basics', titles)).toContain(
      'See [the template](../rag/index.md#_custom_template) and [Retrieval Augmented Generation](../rag/index.md).',
    )
    expect(convert('= T\n\nxref:chatclient/defaults.adoc[Defaults]\n')).toContain('[Defaults](./defaults.md)')
    // xref::page (empty component and module) is the same module
    expect(convert('= T\n\nxref::api/mcp.adoc#x[MCP]\n')).toContain('[MCP](../api/mcp.md#x)')
  })

  it('resolves a link to a section by its title', () => {
    expect(convert('= T\n\n== Chat Properties\n\nSee <<Chat Properties>> and <<_chat_properties,these>>.\n')).toContain(
      'See [Chat Properties](#_chat_properties) and [these](#_chat_properties).',
    )
  })

  it('reads the attributes of antora.yml and the partials', () => {
    const md = convert('= T\n\nVersion {spring-ai-version}.\n\ninclude::partial$note.adoc[]\n')
    expect(md).toContain('Version 2.1.0.')
    expect(md).toContain('::: info\nIncluded from a partial.\n:::')
  })

  it('turns admonitions into containers, nesting the outer one with more colons', () => {
    expect(convert('= T\n\nTIP: Use a builder.\n')).toContain('::: tip\nUse a builder.\n:::')
    expect(convert('= T\n\n[WARNING]\n.Careful\n====\nOuter.\n\nNOTE: Inner.\n====\n')).toContain(
      ':::: warning Careful\nOuter.\n\n::: info\nInner.\n:::\n::::',
    )
  })

  it('makes [tabs] of code blocks a code group', () => {
    const md = convert('= T\n\n[tabs]\n======\nMaven::\n+\n[source,xml]\n----\n<dependency/>\n----\n\nGradle::\n+\n[source,groovy]\n----\nimplementation "x"\n----\n======\n')
    expect(md).toContain('::: code-group\n\n```xml [Maven]\n<dependency/>\n```\n\n```groovy [Gradle]\nimplementation "x"\n```\n\n:::')
  })

  it('writes the callouts of a code block as comments the list after it can be matched with', () => {
    expect(withCallouts('call(); // <1>\nnext(); <2>', 'java')).toBe('call(); // (1)\nnext(); // (2)')
    expect(withCallouts('<a/> <!--1-->', 'xml')).toBe('<a/> <!-- (1) -->')
    expect(withCallouts('key: value # <1>', 'yaml')).toBe('key: value # (1)')
    // Not a callout: a generic type at the end of the line
    expect(withCallouts('List<String>', 'java')).toBe('List<String>')
    // The list after it is numbered once, not "1. (1)"
    expect(convert('= T\n\n[source,java]\n----\ncall(); // <1>\n----\n<1> Calls it.\n')).toContain('```\n\n1. Calls it.')
  })

  it('writes simple tables as Markdown and others as HTML that keeps Markdown in its cells', () => {
    expect(convert('= T\n\n|===\n|Name |Default\n\n|`a` |1\n|===\n')).toContain('| Name | Default |\n| --- | --- |\n| `a` | 1 |')
    const html = convert('= T\n\n[cols="1,1"]\n|===\n|Property\n|Description\n\n|`x`\na|\n* one\n* two\n|===\n')
    expect(html).toContain('<table>')
    expect(html).toContain('<td>\n\n- one\n- two\n\n</td>')
  })

  it('points images at the site copy of the module images', () => {
    expect(convert('= T\n\nimage::spring-ai-api.jpg[API, width=600]\n')).toContain('![API](/spring-ai/spring-ai-api.jpg)')
  })

  // upgrading/spring-ai-2-0: the spans came out crossed, and ko never passed the backtick check
  it('keeps backticks inside a code span', () => {
    expect(convert('= T\n\nProduces ``metadata.day: `MONDAY` `` instead of `metadata.day: "MONDAY"`.\n')).toBe(
      '# T\n\nProduces ``metadata.day: `MONDAY` `` instead of `metadata.day: "MONDAY"`.\n',
    )
    expect(convert('= The `x` option\n\n|===\n|A |B\n\n|`a` |``b``s\n|===\n')).toBe('# The `x` option\n\n| A | B |\n| --- | --- |\n| `a` | `b`s |\n')
  })

  it('writes characters, not entities, except those Markdown or Vue would read as markup', () => {
    expect(convert("= T\n\nIt's -- `Map<String, Object>` and a <b> tag.\n")).toContain('It’s — `Map<String, Object>` and a &lt;b&gt; tag.')
  })
})

// Asciidoctor goes on reading the text the converter's inline Markdown is in,
// and took it for its own markup. The sources are upstream's sentences.
describe('Spring AI: inline markup (P1-19)', () => {
  const text = (adoc: string) => convert(`= T\n\n${adoc}\n`).replace('# T\n\n', '').trimEnd()

  it('fills in attributes in a code block that asks for it, and only there', () => {
    const block = (subs: string) => `[source,xml${subs}]\n----\n<version>{spring-ai-version}</version>\n----`
    expect(text(block(',subs="attributes+"'))).toBe('```xml\n<version>2.1.0</version>\n```')
    expect(text(block(''))).toBe('```xml\n<version>{spring-ai-version}</version>\n```')
    expect(text(`[tabs]\n======\nMaven::\n+\n${block(',subs="attributes+"')}\n======`)).toContain('```xml [Maven]\n<version>2.1.0</version>\n```')
  })

  it('keeps a * in code', () => {
    expect(text('such as `classpath:docs/*.md` or locations that start with `classpath*:`.')).toBe('such as `classpath:docs/*.md` or locations that start with `classpath*:`.')
    expect(text('from `spring.ai.openai.chat.*` to `spring.ai.openai.responses.*`.')).toBe('from `spring.ai.openai.chat.*` to `spring.ai.openai.responses.*`.')
    expect(text('* *Updates:* `chat.memory.redis.*` → `chat.memory.repository.redis.*`')).toBe('- **Updates:** `chat.memory.redis.*` → `chat.memory.repository.redis.*`')
    expect(text('Match `docs/**` and `src/**`, or `_a_ b`.')).toBe('Match `docs/**` and `src/**`, or `_a_ b`.')
  })

  it('ends a code span before a plural s or a possessive', () => {
    expect(text('- the `ToolCallPart`s become `tool_calls`;')).toBe('- the `ToolCallPart`s become `tool_calls`;')
    expect(text("`MessageChatMemoryAdvisor`'s default is `X + 200` or `Y`.")).toBe("`MessageChatMemoryAdvisor`'s default is `X + 200` or `Y`.")
    expect(text('NOTE: Here are the supported `<model-name>`s:')).toBe('::: info\nHere are the supported `<model-name>`s:\n:::')
  })

  it('shows an escaped URL and a URL in code as they are', () => {
    expect(text('|===\n|URL |Settings\n\n|`\\http://localhost:3000/sse`\n|`url: http://localhost:3000` +\n`sse-endpoint: /sse`\n|===')).toContain(
      '| `http://localhost:3000/sse` | `url: http://localhost:3000`<br> `sse-endpoint: /sse` |',
    )
  })

  it('makes a link in strong text a link', () => {
    expect(text('*https://www.promptingguide.ai/techniques/zeroshot[Zero-shot], https://x.dev/few[Few-shot]*: text')).toBe(
      '**[Zero-shot](https://www.promptingguide.ai/techniques/zeroshot), [Few-shot](https://x.dev/few)**: text',
    )
  })

  it('puts a link around the code that holds it', () => {
    expect(text('the type `xref:models/chat.adoc#ChatResponse[ChatResponse]`.')).toBe('the type [`ChatResponse`](../models/chat.md#ChatResponse).')
  })

  it('writes the characters of code, in admonitions too', () => {
    expect(text('NOTE: Use `toolNames(...)` or `List<String>`.')).toBe('::: info\nUse `toolNames(…)` or `List<String>`.\n:::')
    expect(text("Compare with `<=`, `a -> a.b()` and `don't`.")).toBe("Compare with `<=`, `a -> a.b()` and `don't`.")
  })

  it('marks a formula for the site to draw', () => {
    expect(text('The angle stem:[\\theta] and stem:[a_1 * b_2].')).toBe('The angle <math type="asciimath">\\theta</math> and <math type="asciimath">a_1 * b_2</math>.')
    expect(text('latexmath:[\\frac{a}{b}]')).toBe('<math>\\frac{a}{b}</math>')
  })

  it('writes bold, not bold italic, for **text**', () => {
    expect(text('- **Accuracy**: yes, _maybe_.')).toBe('- **Accuracy**: yes, *maybe*.')
  })

  it('leaves the address of a link out of a heading’s id, as docs.spring.io does', () => {
    expect(text('== https://modelcontextprotocol.io/specification/server/tools[Tools]')).toBe('## [Tools](https://modelcontextprotocol.io/specification/server/tools) {#_tools}')
    expect(text('See <<_tools>>.\n\n== https://x.dev/tools[Tools]')).toContain('See [Tools](#_tools).')
  })

  it('links a page by an address it had before', () => {
    const moved = new Map([['api/mcp/client-docs', 'mcp/client/index']])
    expect(convert('= T\n\nxref:api/mcp/client-docs.adoc#_types[types]\n', 'mcp/server/stdio-sse', new Map(), moved)).toContain('[types](../client/index.md#_types)')
  })
})

describe('Spring AI: nav.adoc to a sidebar', () => {
  const nav = [
    '* Overview',
    '** xref:index.adoc[What is Spring AI]',
    '* Core Features',
    '** xref:chatclient/index.adoc[ChatClient]',
    '*** xref:chatclient/basics.adoc[Creating a Client]',
    '** https://docs.spring.io/spring-ai/docs/current/api/[Javadoc]',
  ].join('\n')

  it('nests the entries, links directory pages with a trailing slash, and names each label in the locale files', () => {
    const { nodes, translateKeys } = parseAntoraNav(nav, { docType: 'spring-ai' })
    expect(nodes).toEqual([
      { text: 'spring-ai.group.overview', collapsed: false, items: [{ text: 'spring-ai.index', link: '' }] },
      {
        text: 'spring-ai.group.core-features',
        collapsed: false,
        items: [
          { text: 'spring-ai.chatclient', link: 'chatclient/', collapsed: true, items: [{ text: 'spring-ai.chatclient.basics', link: 'chatclient/basics' }] },
          { text: 'spring-ai.javadoc', href: 'https://docs.spring.io/spring-ai/docs/current/api/' },
        ],
      },
    ])
    expect(translateKeys.get('spring-ai.chatclient.basics')).toBe('Creating a Client')
  })

  it('links a page this site does not have to docs.spring.io', () => {
    const { nodes } = parseAntoraNav(nav, { docType: 'spring-ai', isLocal: (p) => p !== 'chatclient/basics', officialUrl: springAiOfficialUrl })
    expect(nodes[1].items[0].items[0]).toEqual({
      text: 'spring-ai.chatclient.basics',
      href: 'https://docs.spring.io/spring-ai/reference/chatclient/basics.html',
    })
  })

  it('maps page paths', () => {
    expect(sidebarLink('index')).toBe('')
    expect(sidebarLink('chatclient/index')).toBe('chatclient/')
    expect(mapSpringAiDocPath('spring-ai-docs/src/main/antora/modules/ROOT/pages/chatclient/basics.adoc')).toBe(
      'spring-ai-docs/src/main/antora/modules/ROOT/pages/chatclient/basics.md',
    )
    expect(springAiOfficialUrl('chatclient/index')).toBe('https://docs.spring.io/spring-ai/reference/chatclient/')
  })
})

describe('Spring AI: the page title', () => {
  it('takes another id when a section has the one VitePress would give it', () => {
    expect(convert('= Defining Tools\n\n[[defining-tools]]\n== Defining Tools\n')).toBe(
      '---\ntitle: "Defining Tools"\n---\n\n# Defining Tools {#_title}\n\n## Defining Tools {#defining-tools}\n',
    )
    expect(convert('= Defining Tools\n\n== Overview\n')).toMatch(/^# Defining Tools\n/)
  })
})

describe('Spring AI: block ids (P3-65)', () => {
  // Links point at any block by its id; Antora gives the block that id, so the
  // Markdown must carry it whatever the block is.
  it.each([
    ['an admonition block', '[[warn-id]]\n[WARNING]\n====\nDo not.\n====\n'],
    ['an admonition paragraph', '[[note-id]]\nNOTE: Mind it.\n'],
    ['a sidebar', '[[side-id]]\n****\nAside.\n****\n'],
    ['an example', '[#example-id]\n====\nExample.\n====\n'],
    ['a quote', '[[quote-id]]\n____\nQuoted.\n____\n'],
    ['a list', '[[list-id]]\n* one\n* two\n'],
    ['an open block', '[[open-id]]\n--\nOpen.\n--\n'],
  ])('keeps the id of %s', (_, block) => {
    const id = /\[\[([^\]]+)\]\]|\[#([^\]]+)\]/.exec(block)!.slice(1).find(Boolean)!
    const md = convert(`= Page\n\nBefore.\n\n${block}\nAfter.\n`)
    expect(md.match(new RegExp(`<a id="${id}"></a>`, 'g'))).toHaveLength(1)
  })

  it('keeps the ids it already wrote once', () => {
    const md = convert('= Page\n\n[[code-id]]\n[source,java]\n----\nint x;\n----\n\n== Section\n\n[[para-id]]\nText.\n')
    expect(md.match(/<a id="code-id"><\/a>/g)).toHaveLength(1)
    expect(md.match(/<a id="para-id"><\/a>/g)).toHaveLength(1)
    expect(md).toContain('## Section {#_section}\n')
    expect(md).not.toContain('<a id="_section">')
  })

  it('keeps list items in their list', () => {
    expect(convert('= Page\n\n* [[item-id]]one\n* two\n')).toContain('- <a id="item-id"></a>one\n- two')
  })
})

describe('Spring AI: pages moved upstream (P2-104)', () => {
  it('reads :page-aliases: from the header only', () => {
    expect(pageAliases('[[chatclient]]\n= ChatClient\n:page-aliases: api/chatclient.adoc, ROOT:api/chat.adoc,other:x.adoc\n\nText.\n:page-aliases: late.adoc\n'))
      .toEqual(['api/chatclient.adoc', 'api/chat.adoc'])
    expect(pageAliases('= Page\n\nNo aliases.\n')).toEqual([])
  })

  it('maps each old page to the page that replaces it', async () => {
    const clone = mkdtempSync(join(tmpdir(), 'spring-ai-'))
    try {
      const pages = join(clone, 'spring-ai-docs/src/main/antora/modules/ROOT/pages')
      mkdirSync(join(pages, 'chatclient'), { recursive: true })
      mkdirSync(join(pages, 'mcp/client'), { recursive: true })
      writeFileSync(join(pages, 'chatclient/index.adoc'), '= ChatClient\n:page-aliases: api/chatclient.adoc\n\nText.\n')
      writeFileSync(join(pages, 'mcp/client/index.adoc'), '= MCP Client\n:page-aliases: api/mcp/mcp-client-boot-starter-docs.adoc\n')
      writeFileSync(join(pages, 'index.adoc'), '= Spring AI\n')
      // A link to an old address goes to the page (P1-19)
      writeFileSync(join(clone, 'spring-ai-docs/src/main/antora/antora.yml'), 'name: ai\n')
      writeFileSync(join(pages, 'index.adoc'), '= Spring AI\n\nxref:api/chatclient.adoc[]\n')
      const index = 'spring-ai-docs/src/main/antora/modules/ROOT/pages/index'
      expect(await convertSpringAiPages(clone, [`${index}.adoc`])).toEqual([`${index}.md`])
      expect(readFileSync(join(clone, `${index}.md`), 'utf8')).toContain('[ChatClient](./chatclient/index.md)')
      expect(springAiStrategy.getMovedPages).toBe(springAiMovedPages)
      expect([...(await springAiMovedPages(clone))]).toEqual([
        ['api/chatclient.md', 'chatclient/index.md'],
        ['api/mcp/mcp-client-boot-starter-docs.md', 'mcp/client/index.md'],
      ])
    } finally {
      rmSync(clone, { recursive: true, force: true })
    }
  })
})
