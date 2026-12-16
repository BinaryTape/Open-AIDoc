import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { coilStrategy } from '../tools/pipeline/sync-strategies/strategy-coil.mjs'
import { ktorStrategy } from '../tools/pipeline/sync-strategies/strategy-ktor.mjs'
import { kmpStrategy } from '../tools/pipeline/sync-strategies/strategy-kmp.mjs'
import { koogStrategy } from '../tools/pipeline/sync-strategies/strategy-koog.mjs'
import { kotlinSerializationStrategy, kotlinStrategy } from '../tools/pipeline/sync-strategies/strategy-kotlin.mjs'
import { latestDocsVersion, sqlDelightStrategy, VERSION_FILE } from '../tools/pipeline/sync-strategies/strategy-sqldelight.mjs'

/** A fetch answering with this JSON, or failing. */
const fetchJson = (body: unknown, ok = true) => async () => ({ ok, json: async () => body }) as Response
const offline = async () => { throw new Error('offline') }

let clone: string

beforeEach(() => {
  clone = mkdtempSync(join(tmpdir(), 'strategy-'))
})

afterEach(() => {
  rmSync(clone, { recursive: true, force: true })
})

function write(file: string, content: string) {
  mkdirSync(dirname(join(clone, file)), { recursive: true })
  writeFileSync(join(clone, file), content)
}

const read = (file: string) => readFileSync(join(clone, file), 'utf8')

describe('coil strategy', () => {
  beforeEach(() => {
    write('README.md', '# Coil\n\n![Coil](logo.svg)\n')
    write('.github/ISSUE_TEMPLATE/CONTRIBUTING.md', '# Contributing\n\nSee [recipes](/coil/recipes/#tips).\n')
    write('docs/faq.md', '# FAQ\n')
  })

  it('maps the contributing guide to docs/contributing.md', async () => {
    expect(coilStrategy.getDocPatterns()).toContain('.github/ISSUE_TEMPLATE/CONTRIBUTING.md')

    const task = { files: ['.github/ISSUE_TEMPLATE/CONTRIBUTING.md', 'docs/faq.md'] }
    await coilStrategy.postDetect({ cloneDir: clone }, task)

    expect(task.files).toEqual(['docs/contributing.md', 'docs/faq.md'])
    expect(read('docs/contributing.md')).toBe('# Contributing\n\nSee [recipes](/coil/recipes#tips).\n')
  })

  it('copies every mapped page, so pending ones can be translated', async () => {
    const task = { files: [] as string[] } // only pending work this run
    await coilStrategy.postDetect({ cloneDir: clone }, task)

    expect(existsSync(join(clone, 'docs/contributing.md'))).toBe(true)
    expect(read('docs/overview.md')).toBe('# Coil\n\n![Coil](/coil/coil_full_colored.svg)\n')
  })

  it('drops the README line that points at the docs site, as deploy_docs.sh does', async () => {
    write(
      'README.md',
      '# Coil\n\nSome text.\n\nCheck out Coil\'s [full documentation here](https://coil-kt.github.io/coil/getting_started/).\n\n## License\n'
    )
    await coilStrategy.postDetect({ cloneDir: clone }, { files: [] as string[] })

    expect(read('docs/overview.md')).toBe('# Coil\n\nSome text.\n\n## License\n')
  })
})

describe('ktor strategy', () => {
  it('keeps the snippet library out of the pages to translate', async () => {
    write('topics/lib.topic', '<topic id="lib" title="Library of Includes"><snippet id="a"><p>A</p></snippet></topic>\n')
    write('topics/server-cors.md', '[//]: # (title: CORS)\n\nText.\n')

    const task = { files: ['topics/lib.topic', 'topics/server-cors.md'] }
    await ktorStrategy.postDetect({ cloneDir: clone, sidebarId: 'ktor' }, task)

    expect(task.files).toEqual(['topics/server-cors.md'])
    expect(existsSync(join(clone, 'topics/lib.md'))).toBe(false)
  })

  it('does not translate a topic ktor.tree leaves out (a retired tutorial)', async () => {
    write('ktor.tree', '<instance-profile><toc-element topic="server-cors.md"/></instance-profile>\n')
    write('topics/server-cors.md', '[//]: # (title: CORS)\n\nText.\n')
    write('topics/db-persistence.md', '[//]: # (title: Database persistence)\n\nText.\n')

    const task = { files: ['topics/server-cors.md', 'topics/db-persistence.md'] }
    await ktorStrategy.postDetect({ cloneDir: clone, sidebarId: 'ktor' }, task)

    expect(task.files).toEqual(['topics/server-cors.md'])
  })
})

describe('generated sidebars', () => {
  const tree = '<instance-profile id="x"><toc-element topic="start.md"/>' +
    '<toc-element toc-title="Guides"><toc-element topic="first.topic"/></toc-element></instance-profile>\n'
  const mkdocs = 'site_name: X\nnav:\n  - Start: start.md\n  - Guides:\n    - First: first.md\n'

  const cases = [
    { strategy: ktorStrategy, id: 'ktor', file: 'ktor.tree', content: tree },
    { strategy: kmpStrategy, id: 'kmp', file: 'mpd.tree', content: tree },
    { strategy: kotlinStrategy, id: 'dokka', file: 'docs/dokka.tree', content: tree },
    { strategy: koogStrategy, id: 'koog', file: 'docs/mkdocs.yml', content: mkdocs },
    { strategy: sqlDelightStrategy, id: 'sqldelight', file: 'mkdocs.yml', content: mkdocs },
  ]

  const originalCwd = process.cwd()
  let site: string

  beforeEach(() => {
    site = mkdtempSync(join(tmpdir(), 'site-'))
    mkdirSync(join(site, 'docs/.vitepress/sidebar'), { recursive: true })
    mkdirSync(join(site, 'docs/.vitepress/locales'), { recursive: true })
    process.chdir(site)
  })

  afterEach(() => {
    process.chdir(originalCwd)
    rmSync(site, { recursive: true, force: true })
  })

  // postSync runs on every sync; postDetect only when documents changed
  it.each(cases)('$id: regenerated from $file on every sync', async ({ strategy, id, file, content }) => {
    write(file, content)

    // No network in tests: SQLDelight reads its docs version over HTTP.
    await strategy.postSync(clone, { gitAddPaths: new Set() }, { id, docType: id, sidebarId: id, cloneDir: clone, sourceDocRoot: '.' }, offline)

    const sidebar = JSON.parse(readFileSync(join(site, `docs/.vitepress/sidebar/${id}.sidebar.json`), 'utf8'))
    expect(sidebar[0]).toMatchObject({ text: `${id}.start`, link: 'start' })
    expect(sidebar[1].items[0]).toMatchObject({ link: 'first' })
  })

  // The copy read variables/<clone>/v.list, a path that does not exist, so the
  // versions stayed those of February: Ktor 3.3.3 while ktor.io showed 3.6.1 (P0-21).
  it.each([
    { strategy: ktorStrategy, id: 'ktor', tree: 'ktor.tree', target: 'ktor.v.list' },
    { strategy: kmpStrategy, id: 'kmp', tree: 'mpd.tree', target: 'kmp.v.list' },
  ])('$id: copies the v.list at the root of the clone on every sync', async ({ strategy, id, tree, target }) => {
    write(tree, '<instance-profile id="x"><toc-element topic="start.md"/></instance-profile>\n')
    write('v.list', '<vars><var name="ktor_version" value="3.6.1"/></vars>\n')
    const context = { gitAddPaths: new Set<string>() }

    await strategy.postSync(clone, context, { id, docType: id, sidebarId: id, cloneDir: clone })

    expect(readFileSync(join(site, `docs/.vitepress/variables/${target}`), 'utf8')).toContain('value="3.6.1"')
    expect([...context.gitAddPaths]).toContain(`docs/.vitepress/variables/${target}`)
  })

  it('ktor, kmp: a clone without v.list leaves the variables as they are', async () => {
    write('ktor.tree', '<instance-profile id="x"><toc-element topic="start.md"/></instance-profile>\n')
    const context = { gitAddPaths: new Set<string>() }

    await ktorStrategy.postSync(clone, context, { id: 'ktor', docType: 'ktor', sidebarId: 'ktor', cloneDir: clone })

    expect(existsSync(join(site, 'docs/.vitepress/variables/ktor.v.list'))).toBe(false)
    expect([...context.gitAddPaths]).not.toContain('docs/.vitepress/variables/ktor.v.list')
  })

  it('kmp: kotlinlang.org paths point at this site\'s Kotlin docs, or kotlinlang.org', async () => {
    mkdirSync(join(site, 'docs/kotlin'), { recursive: true })
    writeFileSync(join(site, 'docs/kotlin/wasm-get-started.md'), '# Wasm')
    write('mpd.tree', '<instance-profile id="mpd">' +
      '<toc-element toc-title="WebAssembly (Wasm)" href="/docs/wasm-get-started.html"/>' +
      '<toc-element toc-title="JS" href="/docs/js-overview.html#start"/>' +
      '<toc-element toc-title="Samples" href="https://github.com/Kotlin/samples"/></instance-profile>\n')

    await kmpStrategy.postSync(clone, { gitAddPaths: new Set() }, { id: 'kmp', sidebarId: 'kmp', cloneDir: clone })

    const sidebar = JSON.parse(readFileSync(join(site, 'docs/.vitepress/sidebar/kmp.sidebar.json'), 'utf8'))
    expect(sidebar.map((n: any) => n.href)).toEqual([
      '/kotlin/wasm-get-started',
      'https://kotlinlang.org/docs/js-overview.html#start',
      'https://github.com/Kotlin/samples',
    ])
  })

  it('coil: regenerated from mkdocs.yml, with its home page served as overview', async () => {
    write('mkdocs.yml', "site_url: 'https://coil-kt.github.io/coil/'\nnav:\n  - 'Overview': index.md\n  - 'FAQ': faq.md\n  - 'API ⏏': api/index.html\n")

    await coilStrategy.postSync(clone)

    expect(JSON.parse(readFileSync(join(site, 'docs/.vitepress/sidebar/coil.sidebar.json'), 'utf8'))).toEqual([
      { text: 'coil.overview', link: 'overview' },
      { text: 'coil.faq', link: 'faq' },
      { text: 'coil.api-⏏', href: 'https://coil-kt.github.io/coil/api/index.html' },
    ])
  })

  it('kotlinx.serialization: sidebar from docs-website/, whose toc sits in a snippet, and its variables', async () => {
    write('docs-website/serialization.tree', [
      '<instance-profile id="serialization" name="Serialization" start-page="serialization.md">',
      '    <snippet id="serialization">',
      '        <toc-element topic="serialization.md" toc-title="Introduction"/>',
      '        <toc-element toc-title="Configure JSON serialization">',
      '            <toc-element topic="serialization-json-elements.md"/>',
      '        </toc-element>',
      '    </snippet>',
      '</instance-profile>',
    ].join('\n'))
    write('docs-website/v.list', '<vars><var name="okioVersion" value="3.16.2"/></vars>\n')
    const context = { gitAddPaths: new Set() }

    await kotlinSerializationStrategy.postSync(clone, context, { id: 'kotlinx-serialization', sidebarId: 'serialization', cloneDir: clone })

    const sidebar = JSON.parse(readFileSync(join(site, 'docs/.vitepress/sidebar/serialization.sidebar.json'), 'utf8'))
    expect(sidebar[0]).toMatchObject({ text: 'serialization.serialization', link: 'serialization' })
    expect(sidebar[1].items[0]).toMatchObject({ link: 'serialization-json-elements' })
    expect(readFileSync(join(site, 'docs/.vitepress/variables/serialization.v.list'), 'utf8')).toContain('okioVersion')
    expect([...context.gitAddPaths]).toEqual(['docs/.vitepress/variables/serialization.v.list'])
  })

  // The version was a hand-written 2.1.0, and the sidebar's API links pointed at 2.1.0.
  describe('sqldelight docs version', () => {
    const versions = [
      { version: '2.5.0-SNAPSHOT', title: '2.5.0-SNAPSHOT', aliases: ['snapshot'] },
      { version: '2.4.0', title: '2.4.0', aliases: ['latest'] },
      { version: '2.3.2', title: '2.3.2', aliases: [] },
    ]
    const nav = 'site_name: X\nnav:\n  - Start: start.md\n  - API: 2.x/drivers/android-driver/index.html\n'
    const sync = (fetchFn: typeof fetch) => {
      const context = { gitAddPaths: new Set<string>() }
      write('mkdocs.yml', nav)
      return sqlDelightStrategy.postSync(clone, context, { id: 'sqldelight', sidebarId: 'sqldelight', cloneDir: clone }, fetchFn)
        .then(() => ({
          context,
          sidebar: JSON.parse(readFileSync(join(site, 'docs/.vitepress/sidebar/sqldelight.sidebar.json'), 'utf8')),
        }))
    }

    it('is the version the official docs call latest', async () => {
      expect(await latestDocsVersion(fetchJson(versions))).toBe('2.4.0')
      expect(await latestDocsVersion(fetchJson([{ version: '2.4.0', aliases: [] }]))).toBeNull()
      expect(await latestDocsVersion(fetchJson({}, false))).toBeNull()
      expect(await latestDocsVersion(offline)).toBeNull()
    })

    it('goes to the pages and the API links of the sidebar', async () => {
      const { context, sidebar } = await sync(fetchJson(versions))
      expect(JSON.parse(readFileSync(join(site, VERSION_FILE), 'utf8'))).toEqual({ versions: { sqldelight: '2.4.0' } })
      expect([...context.gitAddPaths]).toEqual([VERSION_FILE])
      expect(sidebar[1].link ?? sidebar[1].href).toBe('https://sqldelight.github.io/sqldelight/2.4.0/2.x/drivers/android-driver/index.html')
    })

    it('keeps the known version when the official site cannot be read', async () => {
      mkdirSync(join(site, 'docs/.vitepress/variables'), { recursive: true })
      writeFileSync(join(site, VERSION_FILE), JSON.stringify({ versions: { sqldelight: '2.3.2' } }))
      const { context, sidebar } = await sync(offline)
      expect(JSON.parse(readFileSync(join(site, VERSION_FILE), 'utf8')).versions.sqldelight).toBe('2.3.2')
      expect(context.gitAddPaths.size).toBe(0)
      expect(sidebar[1].link ?? sidebar[1].href).toBe('https://sqldelight.github.io/sqldelight/2.3.2/2.x/drivers/android-driver/index.html')
    })
  })
})

describe('kotlinx.serialization strategy', () => {
  it('flattens docs-website/topics into docs-website/', async () => {
    write('docs-website/topics/serialization-get-started.md', '[//]: # (title: Get started)\n\nText.\n')
    write('docs-website/serialization.tree', '<instance-profile id="serialization"/>\n')
    const task = { files: ['docs-website/topics/serialization-get-started.md'] }

    await kotlinSerializationStrategy.postDetect({ id: 'kotlinx-serialization', cloneDir: clone }, task)

    expect(task.files).toEqual(['docs-website/serialization-get-started.md'])
    expect(read('docs-website/serialization-get-started.md')).toContain('Get started')
    expect(kotlinSerializationStrategy.getDocPatterns()).toEqual(['docs-website/**/*.md', 'docs-website/**/*.topic'])
  })
})

describe('kotlin strategy', () => {
  it('expands includes across its topic folders, and translates the including page again', async () => {
    write('docs/topics/maven/maven-kotlin-compiler.md', [
      '# Maven', '', '<snippet id="maven-strategy">', '', 'Set `kotlin.compiler.daemon` to false.', '', '</snippet>', '',
    ].join('\n'))
    write('docs/topics/compiler/compiler-execution-strategy.md', [
      '# Execution strategy', '', '## Configure in Maven', '', '<include from ="maven-kotlin-compiler.md" element-id="maven-strategy"/>', '',
    ].join('\n'))

    const task = { files: ['docs/topics/maven/maven-kotlin-compiler.md'] }
    await kotlinStrategy.postDetect({ id: 'kotlin-web-site', cloneDir: clone }, task)

    expect(task.files.map((f: string) => f.replaceAll('\\', '/'))).toEqual(['docs/maven-kotlin-compiler.md', 'docs/compiler-execution-strategy.md'])
    expect(read('docs/compiler-execution-strategy.md')).toBe(
      '# Execution strategy\n\n## Configure in Maven\n\nSet `kotlin.compiler.daemon` to false.\n'
    )
  })

  it('does not translate a file the tree leaves out (a stub of a moved page)', async () => {
    write('docs/kc.tree', '<instance-profile id="kc"><toc-element topic="coroutines-basics.md" accepts-web-file-names="basics.html"/></instance-profile>\n')
    write('docs/basics.md', 'The documentation has been moved to [coroutines-basics](https://kotlinlang.org/docs/coroutines-basics.html).\n')
    write('docs/topics/coroutines-basics.md', '[//]: # (title: Coroutines basics)\n\nText.\n')

    const task = { files: ['docs/basics.md', 'docs/topics/coroutines-basics.md'] }
    await kotlinStrategy.postDetect({ id: 'kotlinx-coroutines', cloneDir: clone }, task)

    expect(task.files.map((f: string) => f.replaceAll('\\', '/'))).toEqual(['docs/coroutines-basics.md'])
    expect(await kotlinStrategy.getPublishedPages(clone)).toEqual(new Set(['docs/coroutines-basics.md']))
  })

  it('publishes every page without a tree', async () => {
    expect(await kotlinStrategy.getPublishedPages(clone)).toBe(null)
  })
})

describe('kmp strategy', () => {
  it('does not translate a topic mpd.tree leaves out (a page now redirected)', async () => {
    write('mpd.tree', '<instance-profile id="mpd"><toc-element topic="quickstart.md" accepts-web-file-names="multiplatform-setup.html"/>' +
      '<toc-element hidden="true" topic="shipathon-starter-guide.md"/></instance-profile>\n')
    write('topics/multiplatform-setup.md', '[//]: # (title: Set up an environment)\n\nText.\n')
    write('topics/getting-started/quickstart.md', '[//]: # (title: Quickstart)\n\nText.\n')
    write('topics/shipathon-starter-guide.md', '[//]: # (title: Shipathon)\n\nText.\n')

    const task = { files: ['topics/multiplatform-setup.md', 'topics/getting-started/quickstart.md', 'topics/shipathon-starter-guide.md'] }
    await kmpStrategy.postDetect({ id: 'kmp', cloneDir: clone, sidebarId: 'kmp' }, task)

    // a hidden topic is still a page there
    expect(task.files).toEqual(['topics/quickstart.md', 'topics/shipathon-starter-guide.md'])
  })

  it('fills {src} code blocks from the snippets directory named in writerside.cfg at the root of the clone', async () => {
    // As in multiplatform-ktor-sqldelight: the cfg is at the root, not in topics/
    write('writerside.cfg', '<ihp version="2.0">\n    <topics dir="topics"/>\n    <snippets src="snippets"/>\n</ihp>\n')
    write('snippets/multiplatform-tutorial/Entity.kt', 'package x\n\n@Serializable\ndata class RocketLaunch(\n    val id: Int,\n)\n')
    write('topics/tutorials/multiplatform-ktor-sqldelight.md', [
      '[//]: # (title: Tutorial)', '', '2. Declare the data classes:', '',
      '   ```kotlin', '   ```', '   {src="multiplatform-tutorial/Entity.kt" collapsible="true" include-lines="3-6"}', '', 'Next.', '',
    ].join('\n'))

    const task = { files: ['topics/tutorials/multiplatform-ktor-sqldelight.md'] }
    await kmpStrategy.postDetect({ id: 'kmp', cloneDir: clone, sidebarId: 'kmp' }, task)

    expect(read('topics/multiplatform-ktor-sqldelight.md')).toContain(
      '   ```kotlin\n   @Serializable\n   data class RocketLaunch(\n       val id: Int,\n   )\n   ```'
    )
  })

  it('publishes every page without a tree, or with one listing none', async () => {
    expect(await kmpStrategy.getPublishedPages(clone)).toBe(null)
    write('mpd.tree', '<instance-profile id="mpd"/>\n')
    expect(await kmpStrategy.getPublishedPages(clone)).toBe(null)
  })
})
