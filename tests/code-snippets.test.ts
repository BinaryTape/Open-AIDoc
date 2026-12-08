import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, join, relative } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { expandCodeSnippets } from '../tools/pipeline/processors/MarkdownProcessor.mjs'
import { processTopicContentAsync } from '../tools/pipeline/processors/TopicProcessor.mjs'
import { snippetsDirOf } from '../tools/pipeline/sync-strategies/strategy-kotlin.mjs'
import { REPOS } from '../tools/pipeline/repos.config.mjs'

// Lines 1-6 of a pom.xml, indented as in kotlin-web-site's docs/snippets
const POM = [
  '<project>',
  '    <properties>',
  '        <kotlin.version>%kotlinVersion%</kotlin.version>',
  '    </properties>',
  '    <dependencies>',
  '    </dependencies>',
  '</project>',
].join('\n')

describe('expandCodeSnippets', () => {
  let dir: string

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'snippets-'))
    mkdirSync(join(dir, 'jvm-test-tutorial'))
    writeFileSync(join(dir, 'jvm-test-tutorial/pom.xml'), POM)
  })

  afterEach(() => {
    rmSync(dir, { recursive: true, force: true })
    vi.restoreAllMocks()
  })

  it('fills the block with the lines picked, dedented, at the block indent', async () => {
    // As in mixing-java-kotlin-intellij: a block in a list item
    const md = '1. Step:\n\n    ```xml\n    ```\n   {src="jvm-test-tutorial/pom.xml" ignore-vars="false" include-lines="2,3-4"}\n\nNext.\n'
    expect(await expandCodeSnippets(md, dir)).toBe(
      '1. Step:\n\n    ```xml\n    <properties>\n        <kotlin.version>%kotlinVersion%</kotlin.version>\n    </properties>\n    ```\n\nNext.\n'
    )
  })

  it('reads the whole file without include-lines', async () => {
    const out = await expandCodeSnippets('```xml\n```\n{src="jvm-test-tutorial/pom.xml"}\n', dir)
    expect(out).toBe('```xml\n' + POM + '\n```\n')
  })

  it('keeps the folding attributes on their own line', async () => {
    // As in jvm-test-using-junit: shown folded as "pom.xml file" on kotlinlang.org
    const md =
      '    ```xml\n    ```\n   {src="jvm-test-tutorial/pom.xml" initial-collapse-state="collapsed" collapsible="true" ignore-vars="false" collapsed-title="pom.xml file"}\n'
    const out = await expandCodeSnippets(md, dir)
    expect(out).toMatch(/^ {4}```xml\n {4}<project>\n/)
    expect(out.endsWith('    ```\n   {initial-collapse-state="collapsed" collapsible="true" collapsed-title="pom.xml file"}\n')).toBe(true)
  })

  it('drops attributes that only shaped the snippet upstream', async () => {
    const out = await expandCodeSnippets('```xml\n```\n{src="jvm-test-tutorial/pom.xml" include-lines="1" style="block"}\n', dir)
    expect(out).toBe('```xml\n<project>\n```\n')
  })

  it('leaves an attribute line without src as it was', async () => {
    // Was replaced by the word "undefined"
    const md = '```kotlin\n```\n{kotlin-runnable="true"}\n'
    expect(await expandCodeSnippets(md, dir)).toBe(md)
  })

  it('leaves the block as it was, and reports it, when the snippet is missing', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const md = '```xml\n```\n{src="jvm-test-tutorial/missing.xml"}\n'
    expect(await expandCodeSnippets(md, dir, 'page.md')).toBe(md)
    expect(error).toHaveBeenCalledWith(expect.stringContaining('jvm-test-tutorial/missing.xml'))
    expect(error).toHaveBeenCalledWith(expect.stringContaining('page.md'))
  })
})

// As in lincheck's examples (CounterStructureTest.kt, ThreadLocalVariableTest.kt)
const COUNTER = [
  'package org.lincheck.docs',
  '',
  'import org.jetbrains.lincheck.Lincheck',
  '',
  'class Counter {',
  '    var value = 0',
  '',
  '    fun inc(): Int = ++value',
  '}',
  '',
  'class CounterStructureTest {',
  '    private val c = Counter()',
  '',
  '    @Operation',
  '    fun inc() = c.inc()',
  '',
  '    @Operation',
  '    fun dec() = c.dec()',
  '',
  '    @Test',
  '    fun testWithRandomScenarios() = Lincheck.runConcurrentTest(LincheckSettings {',
  '        modelChecking()',
  '    }, this::class)',
  '',
  '    @Test',
  '    fun stressTest() = Lincheck.runConcurrentTest(LincheckSettings { stress() }, this::class)',
  '}',
  '',
  '// Using ThreadLocal to create a variable leads to a failed test',
  'private val localCounter: ThreadLocal<AtomicInteger> = ThreadLocal.withInitial {',
  '    AtomicInteger(0)',
  '}',
].join('\n')

// What kotlinlang.org shows for each include-symbol of the lincheck pages
describe('expandCodeSnippets with include-symbol', () => {
  let dir: string
  const expand = (symbol: string) => expandCodeSnippets(`\`\`\`kotlin\n\`\`\`\n{ src="kotlinx-lincheck/CounterStructureTest.kt" include-symbol="${symbol}" }\n`, dir)

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'snippets-'))
    mkdirSync(join(dir, 'kotlinx-lincheck'))
    writeFileSync(join(dir, 'kotlinx-lincheck/CounterStructureTest.kt'), COUNTER)
  })

  afterEach(() => {
    rmSync(dir, { recursive: true, force: true })
    vi.restoreAllMocks()
  })

  it('shows the class named, not the whole file', async () => {
    expect(await expand('Counter')).toBe('```kotlin\nclass Counter {\n    var value = 0\n\n    fun inc(): Int = ++value\n}\n```\n')
  })

  it('shows a member with its annotation, unindented', async () => {
    expect(await expand('CounterStructureTest.inc')).toBe('```kotlin\n@Operation\nfun inc() = c.inc()\n```\n')
  })

  it('joins the members of a list with an empty line', async () => {
    expect(await expand('CounterStructureTest.inc,CounterStructureTest.dec')).toBe(
      '```kotlin\n@Operation\nfun inc() = c.inc()\n\n@Operation\nfun dec() = c.dec()\n```\n'
    )
  })

  it('takes an expression body to its last line', async () => {
    expect(await expand('CounterStructureTest.testWithRandomScenarios')).toBe(
      '```kotlin\n@Test\nfun testWithRandomScenarios() = Lincheck.runConcurrentTest(LincheckSettings {\n    modelChecking()\n}, this::class)\n```\n'
    )
  })

  it('keeps the comment right above a declaration', async () => {
    expect(await expand('localCounter')).toBe(
      '```kotlin\n// Using ThreadLocal to create a variable leads to a failed test\nprivate val localCounter: ThreadLocal<AtomicInteger> = ThreadLocal.withInitial {\n    AtomicInteger(0)\n}\n```\n'
    )
  })

  it('leaves the block as it was, and reports it, when a symbol is not in the file', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const md = '```kotlin\n```\n{ src="kotlinx-lincheck/CounterStructureTest.kt" include-symbol="CounterStructureTest.inc,Missing" }\n'
    expect(await expandCodeSnippets(md, dir, 'page.md')).toBe(md)
    expect(error).toHaveBeenCalledWith(expect.stringContaining('page.md'))
  })
})

// lincheck-model-checking: Writerside's tag in Markdown, in a <tabs>
describe('expandCodeSnippets: <code-block src> tags in Markdown', () => {
  let dir: string
  const TAG =
    '     <code-block lang="kotlin"\n                 src="kotlinx-lincheck/CounterStructureTest.kt"\n                 include-symbol="Counter"/>'

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'snippets-'))
    mkdirSync(join(dir, 'kotlinx-lincheck'))
    writeFileSync(join(dir, 'kotlinx-lincheck/CounterStructureTest.kt'), COUNTER)
  })

  afterEach(() => {
    rmSync(dir, { recursive: true, force: true })
    vi.restoreAllMocks()
  })

  it('puts the declaration named in the code attribute, as on a topic', async () => {
    const md = `<tabs>\n <tab id="a" title="A">\n${TAG}\n </tab>\n</tabs>\n`
    expect(await expandCodeSnippets(md, dir)).toBe(
      '<tabs>\n <tab id="a" title="A">\n     <code-block lang="kotlin" code="class Counter {&#10;    var value = 0&#10;&#10;    fun inc(): Int = ++value&#10;}"/>\n </tab>\n</tabs>\n'
    )
  })

  it('reads the whole file, or the lines picked, without include-symbol', async () => {
    const out = await expandCodeSnippets('<code-block lang="kotlin" src="kotlinx-lincheck/CounterStructureTest.kt" include-lines="5,9"/>\n', dir)
    expect(out).toBe('<code-block lang="kotlin" code="class Counter {&#10;}"/>\n')
  })

  it('escapes the code for the attribute', async () => {
    const out = await expandCodeSnippets('<code-block lang="kotlin" src="kotlinx-lincheck/CounterStructureTest.kt" include-symbol="localCounter"/>', dir)
    expect(out).toContain('ThreadLocal&lt;AtomicInteger&gt;')
    expect(out).not.toContain('src=')
  })

  it('leaves a tag shown in a fenced code block as written', async () => {
    const md = '```xml\n<code-block lang="kotlin" src="kotlinx-lincheck/CounterStructureTest.kt"/>\n```\n'
    expect(await expandCodeSnippets(md, dir)).toBe(md)
  })

  it('leaves the tag as it was, and reports it, when the snippet is missing', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const md = '<code-block lang="kotlin" src="kotlinx-lincheck/Missing.kt"/>\n'
    expect(await expandCodeSnippets(md, dir, 'page.md')).toBe(md)
    expect(error).toHaveBeenCalledWith(expect.stringContaining('page.md'))
  })
})

describe('Writerside topics: <code-block include-symbol>', () => {
  let dir: string
  beforeEach(() => {
    // Ktor: codeSnippets/ next to topics/
    dir = mkdtempSync(join(tmpdir(), 'ktor-'))
    mkdirSync(join(dir, 'topics'))
    mkdirSync(join(dir, 'codeSnippets'))
    writeFileSync(join(dir, 'codeSnippets/ServerTest.kt'), COUNTER)
  })
  afterEach(() => rmSync(dir, { recursive: true, force: true }))

  it('fills the code with the declaration only, as ktor.io shows it', async () => {
    // server-requests-and-responses.topic: include-symbol="newTasksCanBeAdded" of a test class
    const out = await processTopicContentAsync(
      join(dir, 'topics/page.topic'),
      join(dir, 'topics'),
      '<code-block lang="kotlin" src="ServerTest.kt" include-symbol="stressTest"/>'
    )
    expect(out).toContain('code="@Test&#10;fun stressTest() = Lincheck.runConcurrentTest(LincheckSettings { stress() }, this::class)"')
    expect(out).not.toContain('include-symbol')
  })
})

describe('snippetsDirOf', () => {
  let dir: string
  beforeEach(() => (dir = mkdtempSync(join(tmpdir(), 'writerside-'))))
  afterEach(() => rmSync(dir, { recursive: true, force: true }))

  it('reads <snippets src> of writerside.cfg, relative to the docs directory', () => {
    // kotlin-web-site's docs/writerside.cfg
    writeFileSync(join(dir, 'writerside.cfg'), '<ihp version="2.0">\n    <topics dir="topics"/>\n    <snippets src="snippets"/>\n</ihp>\n')
    expect(snippetsDirOf(dir)).toBe(join(dir, 'snippets'))
  })

  it('reads <snippets dir> too', () => {
    // lincheck's docs/writerside.cfg
    writeFileSync(join(dir, 'writerside.cfg'), '<ihp version="2.0">\n    <topics dir="topics"/>\n    <images dir="images"/>\n    <snippets dir="snippets"/>\n</ihp>\n')
    expect(snippetsDirOf(dir)).toBe(join(dir, 'snippets'))
  })

  it('is null without a snippets directory or a writerside.cfg', () => {
    expect(snippetsDirOf(dir)).toBeNull()
    writeFileSync(join(dir, 'writerside.cfg'), '<ihp version="2.0">\n    <topics dir="topics"/>\n</ihp>\n')
    expect(snippetsDirOf(dir)).toBeNull()
  })
})

describe('published pages', () => {
  const docs = join(__dirname, '../docs')
  const walk = (d: string): string[] =>
    readdirSync(d, { withFileTypes: true }).flatMap((e) =>
      e.isDirectory() ? (['.vitepress', 'public'].includes(e.name) ? [] : walk(join(d, e.name))) : e.name.endsWith('.md') ? [join(d, e.name)] : []
    )

  // Pages queued for retranslation are fixed by the next sync: <lang>/<docType>/<name>
  const queued = new Set(
    REPOS.flatMap((repo: any) => {
      const file = join(__dirname, '..', repo.lastCheckFile.replace(/\.txt$/, '.pending.json'))
      if (!existsSync(file)) return []
      return Object.entries(JSON.parse(readFileSync(file, 'utf8')) as Record<string, { langs: string[] }>).flatMap(([key, { langs }]) =>
        langs.map((lang) => `${lang}/${repo.docType}/${basename(key)}`)
      )
    })
  )
  const LANGS = ['ja', 'ko', 'zh-Hant']

  it('have no code block left empty for a {src} snippet', () => {
    const empty = walk(docs).flatMap((file) => {
      const parts = relative(docs, file).split(/[\\/]/)
      const lang = LANGS.includes(parts[0]) ? parts.shift()! : 'zh-Hans'
      if (queued.has(`${lang}/${parts[0]}/${parts[parts.length - 1]}`)) return []
      const text = readFileSync(file, 'utf8')
      return /```[^\n`]*\r?\n[ \t]*```[ \t]*\r?\n(?:[ \t]*\r?\n)?[ \t]*\{[^}\n]*\bsrc="/.test(text) ? [relative(docs, file)] : []
    })
    expect(empty).toEqual([])
  })

  it('have no <code-block src> tag left unfilled', () => {
    // The site does not read src: such a block shows empty
    const unfilled = walk(docs).filter((file) => /<code-block\b[^>]*\ssrc="/.test(readFileSync(file, 'utf8')))
    expect(unfilled.map((file) => relative(docs, file))).toEqual([])
  })
})
