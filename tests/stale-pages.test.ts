import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { pagesOf, readInventory, removeStalePages } from '../tools/pipeline/utils/stale-pages.mjs'
import { movedPagesFromMkDocs, movedPagesFromTree } from '../tools/pipeline/utils/moved-pages.mjs'
import { defaultStrategy } from '../tools/pipeline/sync-strategies/strategy.mjs'
import { kotlinStrategy } from '../tools/pipeline/sync-strategies/strategy-kotlin.mjs'
import { ktorStrategy } from '../tools/pipeline/sync-strategies/strategy-ktor.mjs'
import { kmpStrategy } from '../tools/pipeline/sync-strategies/strategy-kmp.mjs'
import { coilStrategy } from '../tools/pipeline/sync-strategies/strategy-coil.mjs'

const LANGS = ['zh-Hans', 'zh-Hant', 'ja', 'ko']
const originalCwd = process.cwd()
let site: string

function write(file: string, content = '# Page\n') {
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, content)
}

/** A repository of the `demo` doc type, its clone in clones/<id>. */
function repo(id: string, strategy: object = defaultStrategy, docType = 'demo') {
  return {
    id, docType, sidebarId: id, cloneDir: join(site, 'clones', id), sourceDocRoot: './docs',
    lastCheckFile: `.github/last_check_${id}.txt`, syncStrategy: strategy,
  }
}

/** Upstream docs of a clone: exactly these files. */
function upstream(r: { cloneDir: string }, files: string[], extra: Record<string, string> = {}) {
  rmSync(r.cloneDir, { recursive: true, force: true })
  files.forEach((f) => write(join(r.cloneDir, f)))
  Object.entries(extra).forEach(([f, content]) => write(join(r.cloneDir, f), content))
}

/** The translations of a page, in every language. */
const translations = (page: string, docType = 'demo') =>
  LANGS.map((lang) => join('docs', lang === 'zh-Hans' ? '' : lang, docType, page))

function publish(page: string, docType = 'demo') {
  translations(page, docType).forEach((file) => write(file))
}

const sync = (r: any, repos: any[] = [r]) => removeStalePages(r, r.cloneDir, { repos, languages: LANGS })

beforeEach(() => {
  site = mkdtempSync(join(tmpdir(), 'stale-pages-'))
  process.chdir(site)
})

afterEach(() => {
  process.chdir(originalCwd)
  rmSync(site, { recursive: true, force: true })
})

describe('pagesOf', () => {
  it('maps the upstream files to the pages they become', async () => {
    const kotlin = { ...repo('kotlin-web-site', kotlinStrategy, 'kotlin') }
    upstream(kotlin, ['docs/topics/a/lambdas.md', 'docs/topics/b/home.topic', 'docs/topics/debugging.md', 'docs/kr.tree'])
    expect(await pagesOf(kotlin, kotlin.cloneDir)).toEqual(['home.md', 'lambdas.md'])

    // In the tree, but 404 on kotlinlang.org (P3-51)
    upstream(kotlin, ['docs/topics/js-react.md', 'docs/topics/test-page.md', 'docs/topics/components-stability-pre-1.4.md'], {
      'docs/kr.tree': '<instance-profile>' + ['js-react', 'test-page', 'components-stability-pre-1.4'].map((p) => `<toc-element hidden="true" topic="${p}.md"/>`).join('') + '</instance-profile>',
    })
    expect(await pagesOf(kotlin, kotlin.cloneDir)).toEqual(['js-react.md'])

    const ktor = { ...repo('ktor', ktorStrategy, 'ktor'), sourceDocRoot: './topics' }
    upstream(ktor, ['topics/lib.topic', 'topics/server-cors.md', 'topics/welcome.topic'])
    expect(await pagesOf(ktor, ktor.cloneDir)).toEqual(['server-cors.md', 'welcome.md'])
    // ktor.io publishes the topics of ktor.tree only
    upstream(ktor, ['topics/server-cors.md', 'topics/welcome.topic', 'topics/db-persistence.md'], {
      'ktor.tree': '<instance-profile><toc-element topic="welcome.topic"><toc-element topic="server-cors.md"/></toc-element></instance-profile>',
    })
    expect(await pagesOf(ktor, ktor.cloneDir)).toEqual(['server-cors.md', 'welcome.md'])

    const coil = repo('coil', coilStrategy, 'coil')
    upstream(coil, ['README.md', 'docs/faq.md', '.github/ISSUE_TEMPLATE/CONTRIBUTING.md'])
    expect(await pagesOf(coil, coil.cloneDir)).toEqual(['contributing.md', 'faq.md', 'overview.md'])
  })
})

describe('removeStalePages', () => {
  it('only records the pages on the first sync', async () => {
    const demo = repo('demo')
    upstream(demo, ['docs/a.md', 'docs/b.md'])
    publish('old.md')

    const result = await sync(demo)

    expect(result.removed).toEqual([])
    expect(await readInventory(demo)).toEqual(['a.md', 'b.md'])
    expect(translations('old.md').every(existsSync)).toBe(true)
  })

  it('removes, in every language, a page upstream no longer has, and what was queued for it', async () => {
    const demo = repo('demo')
    upstream(demo, ['docs/a.md', 'docs/b.md', 'docs/guide/c.md'])
    await sync(demo)
    ;['a.md', 'b.md', 'guide/c.md'].forEach((page) => publish(page))
    publish('support/kept.md') // a page of the site itself, in no inventory
    write('.github/last_check_demo.pending.json', JSON.stringify({ 'docs/guide/c.md': { langs: ['ja'], reason: 'x' } }))

    upstream(demo, ['docs/a.md'])
    const result = await sync(demo)

    expect(result.removed).toEqual([{ page: 'b.md', movedTo: null }, { page: 'guide/c.md', movedTo: null }])
    expect([...translations('b.md'), ...translations('guide/c.md')].some(existsSync)).toBe(false)
    expect(translations('a.md').every(existsSync)).toBe(true)
    expect(translations('support/kept.md').every(existsSync)).toBe(true)
    expect(existsSync('.github/last_check_demo.pending.json')).toBe(false)
    expect(result.deleted).toContain('.github/last_check_demo.pending.json')
    expect(await readInventory(demo)).toEqual(['a.md'])
  })

  it('keeps a page another repository of the doc type still produces', async () => {
    const [first, second] = [repo('first'), repo('second')]
    upstream(first, ['docs/shared.md', 'docs/a.md'])
    upstream(second, ['docs/shared.md'])
    await sync(first)
    await sync(second)
    publish('shared.md')

    upstream(first, ['docs/a.md'])
    const result = await sync(first, [first, second])

    expect(result.removed).toEqual([])
    expect(translations('shared.md').every(existsSync)).toBe(true)
  })

  it('asks where pages moved while their translations are still there (Koin reads them)', async () => {
    // As koinStrategy: the pages the site translated that upstream no longer has
    const getMovedPages = async () => new Map(
      [['old.md', 'a.md']].filter(([page]) => existsSync(join('docs', 'demo', page)))
    )
    const demo = repo('demo', { ...defaultStrategy, getMovedPages })
    upstream(demo, ['docs/old.md', 'docs/a.md'])
    await sync(demo)
    publish('old.md')

    upstream(demo, ['docs/a.md'])
    const result = await sync(demo)

    expect(result.removed).toEqual([{ page: 'old.md', movedTo: 'a.md' }])
    expect(translations('old.md').some(existsSync)).toBe(false)
    expect(JSON.parse(readFileSync('docs/.vitepress/redirects/demo.json', 'utf8')))
      .toEqual([{ from: 'demo/old.md', to: 'demo/a.md' }])
  })

  it('redirects a page moved upstream to its new page', async () => {
    const demo = repo('demo', { ...defaultStrategy, getMovedPages: async () => new Map([['old.md', 'new/index.md']]) })
    upstream(demo, ['docs/old.md', 'docs/a.md'])
    await sync(demo)
    publish('old.md')

    upstream(demo, ['docs/new/index.md', 'docs/a.md'])
    const result = await sync(demo)

    expect(result.removed).toEqual([{ page: 'old.md', movedTo: 'new/index.md' }])
    expect(JSON.parse(readFileSync('docs/.vitepress/redirects/demo.json', 'utf8')))
      .toEqual([{ from: 'demo/old.md', to: 'demo/new/index.md' }])
  })

  it('follows a redirect when its target moves, and drops it when the page comes back', async () => {
    let moves = new Map([['a.md', 'b.md']])
    const demo = repo('demo', { ...defaultStrategy, getMovedPages: async () => moves })
    const redirects = () => JSON.parse(readFileSync('docs/.vitepress/redirects/demo.json', 'utf8'))
    upstream(demo, ['docs/a.md', 'docs/x.md'])
    await sync(demo)
    upstream(demo, ['docs/b.md', 'docs/x.md'])
    await sync(demo)
    expect(redirects()).toEqual([{ from: 'demo/a.md', to: 'demo/b.md' }])

    moves = new Map([['a.md', 'b.md'], ['b.md', 'c.md']])
    upstream(demo, ['docs/c.md', 'docs/x.md'])
    await sync(demo)
    expect(redirects()).toEqual([{ from: 'demo/a.md', to: 'demo/c.md' }, { from: 'demo/b.md', to: 'demo/c.md' }])

    upstream(demo, ['docs/a.md', 'docs/c.md', 'docs/x.md'])
    await sync(demo)
    expect(redirects()).toEqual([{ from: 'demo/b.md', to: 'demo/c.md' }])
  })

  it('removes a ktor topic left out of ktor.tree, redirecting it where the tree accepts its name', async () => {
    const ktor = { ...repo('ktor', ktorStrategy, 'ktor'), sourceDocRoot: './topics' }
    upstream(ktor, ['topics/server-integrate-database.topic', 'topics/db-persistence.md', 'topics/client-multiplatform.md', 'topics/a.md'])
    await sync(ktor)
    ;['db-persistence.md', 'client-multiplatform.md'].forEach((page) => publish(page, 'ktor'))

    upstream(ktor, ['topics/server-integrate-database.topic', 'topics/db-persistence.md', 'topics/client-multiplatform.md', 'topics/a.md'], {
      'ktor.tree': '<instance-profile><toc-element topic="a.md"/><toc-element topic="server-integrate-database.topic" accepts-web-file-names="db-persistence.html, interactive-website-add-persistence.html"/></instance-profile>',
    })
    const result = await sync(ktor)

    expect(result.removed).toEqual([
      { page: 'client-multiplatform.md', movedTo: null },
      { page: 'db-persistence.md', movedTo: 'server-integrate-database.md' },
    ])
    expect([...translations('db-persistence.md', 'ktor'), ...translations('client-multiplatform.md', 'ktor')].some(existsSync)).toBe(false)
    expect(JSON.parse(readFileSync('docs/.vitepress/redirects/ktor.json', 'utf8')))
      .toEqual([{ from: 'ktor/db-persistence.md', to: 'ktor/server-integrate-database.md' }])
  })

  it('removes the stubs kotlinx.coroutines keeps out of kc.tree, redirecting them where kotlinlang.org does', async () => {
    const coroutines = repo('kotlinx-coroutines', kotlinStrategy, 'kotlin')
    const files = ['docs/basics.md', 'docs/compatibility.md', 'docs/topics/coroutines-basics.md', 'docs/topics/channels.md']
    upstream(coroutines, files)
    await sync(coroutines)
    ;['basics.md', 'compatibility.md', 'coroutines-basics.md', 'channels.md'].forEach((page) => publish(page, 'kotlin'))

    // basics.md: "The documentation has been moved to …/coroutines-basics.html"
    upstream(coroutines, files, {
      'docs/kc.tree': '<instance-profile id="kc"><toc-element toc-title="Coroutines">' +
        '<toc-element topic="coroutines-basics.md" accepts-web-file-names="basics.html,coroutines-basic-jvm.html"/>' +
        '<toc-element topic="channels.md"/></toc-element></instance-profile>',
    })
    const result = await sync(coroutines)

    expect(result.removed).toEqual([
      { page: 'basics.md', movedTo: 'coroutines-basics.md' },
      { page: 'compatibility.md', movedTo: null },
    ])
    expect([...translations('basics.md', 'kotlin'), ...translations('compatibility.md', 'kotlin')].some(existsSync)).toBe(false)
    expect([...translations('coroutines-basics.md', 'kotlin'), ...translations('channels.md', 'kotlin')].every(existsSync)).toBe(true)
    expect(JSON.parse(readFileSync('docs/.vitepress/redirects/kotlinx-coroutines.json', 'utf8')))
      .toEqual([{ from: 'kotlin/basics.md', to: 'kotlin/coroutines-basics.md' }])
  })

  it('removes the KMP topics mpd.tree leaves out, redirecting where kotlinlang.org does', async () => {
    const kmp = { ...repo('kmp', kmpStrategy, 'kmp'), sourceDocRoot: './topics' }
    const files = ['topics/multiplatform-setup.md', 'topics/multiplatform-intro.md', 'topics/kotlin-multiplatform-roadmap.md', 'topics/start/quickstart.md']
    upstream(kmp, files)
    await sync(kmp)
    ;['multiplatform-setup.md', 'multiplatform-intro.md', 'quickstart.md'].forEach((page) => publish(page, 'kmp'))

    upstream(kmp, files, {
      'mpd.tree': '<instance-profile id="mpd"><toc-element topic="quickstart.md" accepts-web-file-names="compose-multiplatform-setup.html,multiplatform-setup.html"/>' +
        // a redirect to another site: no page of this one
        '<toc-element toc-title="Redirect to blog post" hidden="true" accepts-web-file-names="kotlin-multiplatform-roadmap.html" target-for-accept-web-file-names="https://blog.jetbrains.com/kotlin/"/>' +
        '</instance-profile>',
    })
    const result = await sync(kmp)

    expect(result.removed).toEqual([
      { page: 'kotlin-multiplatform-roadmap.md', movedTo: null },
      { page: 'multiplatform-intro.md', movedTo: null },
      { page: 'multiplatform-setup.md', movedTo: 'quickstart.md' },
    ])
    expect([...translations('multiplatform-setup.md', 'kmp'), ...translations('multiplatform-intro.md', 'kmp')].some(existsSync)).toBe(false)
    expect(translations('quickstart.md', 'kmp').every(existsSync)).toBe(true)
    expect(JSON.parse(readFileSync('docs/.vitepress/redirects/kmp.json', 'utf8')))
      .toEqual([{ from: 'kmp/multiplatform-setup.md', to: 'kmp/quickstart.md' }])
  })

  it('keeps every Kotlin page while the tree lists none', async () => {
    const dokka = repo('dokka', kotlinStrategy, 'kotlin')
    upstream(dokka, ['docs/topics/dokka-introduction.md', 'docs/README.md'])
    await sync(dokka)
    upstream(dokka, ['docs/topics/dokka-introduction.md', 'docs/README.md'], { 'docs/dokka.tree': '<instance-profile id="dokka"/>' })

    expect((await sync(dokka)).removed).toEqual([])
  })

  it('does not redirect to a page upstream does not produce', async () => {
    const demo = repo('demo', { ...defaultStrategy, getMovedPages: async () => new Map([['old.md', 'gone.md']]) })
    upstream(demo, ['docs/old.md', 'docs/a.md'])
    await sync(demo)
    upstream(demo, ['docs/a.md'])

    const result = await sync(demo)

    expect(result.removed).toEqual([{ page: 'old.md', movedTo: null }])
    expect(existsSync('docs/.vitepress/redirects/demo.json')).toBe(false)
  })

  it('removes nothing when most pages would go, or upstream has none', async () => {
    const demo = repo('demo')
    const many = Array.from({ length: 20 }, (_, i) => `docs/p${i}.md`)
    upstream(demo, many)
    await sync(demo)
    publish('p1.md')

    upstream(demo, many.slice(0, 5))
    const result = await sync(demo)
    expect(result.held).toBe('15 of 20 pages would be removed')
    expect(result.removed).toEqual([])
    expect(translations('p1.md').every(existsSync)).toBe(true)
    expect(await readInventory(demo)).toHaveLength(20)

    upstream(demo, [])
    expect((await sync(demo)).held).toBe('upstream produced no pages')
  })

  it('moves a restructured upstream whose pages say where they went (P2-104)', async () => {
    // Spring AI 2.1.1 moved 139 of its 142 pages, each named by its new page
    const many = Array.from({ length: 20 }, (_, i) => `p${i}.md`)
    const moves = new Map(many.slice(0, 18).map((page) => [page, `new/${page}`]))
    const demo = repo('demo', { ...defaultStrategy, getMovedPages: async () => moves })
    upstream(demo, many.map((page) => `docs/${page}`))
    await sync(demo)
    publish('p1.md')

    upstream(demo, [...many.slice(18), ...many.slice(0, 18).map((page) => `new/${page}`)].map((page) => `docs/${page}`))
    const result = await sync(demo)
    expect(result.held).toBeNull()
    expect(result.removed).toHaveLength(18)
    expect(result.removed.every(({ movedTo }) => movedTo?.startsWith('new/'))).toBe(true)
    expect(translations('p1.md').some(existsSync)).toBe(false)
    expect(JSON.parse(readFileSync('docs/.vitepress/redirects/demo.json', 'utf8'))).toHaveLength(18)
  })

  it('still holds when most pages go without a word, beside some that moved', async () => {
    const many = Array.from({ length: 20 }, (_, i) => `p${i}.md`)
    const demo = repo('demo', { ...defaultStrategy, getMovedPages: async () => new Map([['p0.md', 'new.md']]) })
    upstream(demo, many.map((page) => `docs/${page}`))
    await sync(demo)

    upstream(demo, ['docs/new.md', ...many.slice(15).map((page) => `docs/${page}`)])
    expect((await sync(demo)).held).toBe('14 of 20 pages would be removed (and 1 moved)')
  })
})

describe('pages moved upstream', () => {
  it('reads accepts-web-file-names from a Writerside tree', async () => {
    write('kr.tree', [
      '<instance-profile id="kr">',
      '  <toc-element topic="ksp-overview.md" accepts-web-file-names="ksp-why-ksp.html, ksp-faq.html"/>',
      '  <toc-element topic="kotlin-toolchain.topic" accepts-web-file-names="amper.html"/>',
      '  <toc-element topic="lambdas.md"/>',
      '</instance-profile>',
    ].join('\n'))
    expect(Object.fromEntries(await movedPagesFromTree('kr.tree'))).toEqual({
      'ksp-why-ksp.md': 'ksp-overview.md', 'ksp-faq.md': 'ksp-overview.md', 'amper.md': 'kotlin-toolchain.md',
    })
  })

  it('reads redirect_maps from mkdocs.yml', async () => {
    write('mkdocs.yml', [
      'site_name: Koog',
      'markdown_extensions:',
      '  - pymdownx.emoji:',
      '      emoji_index: !!python/name:material.extensions.emoji.twemoji',
      'plugins:',
      '  - search',
      '  - redirects:',
      '      redirect_maps:',
      "        'basic-agents.md': 'agents/basic-agents.md'",
      "        'tools-overview.md': 'tools/index.md'",
      "        'external.md': 'https://example.com/'",
    ].join('\n'))
    expect(Object.fromEntries(await movedPagesFromMkDocs('mkdocs.yml'))).toEqual({
      'basic-agents.md': 'agents/basic-agents.md', 'tools-overview.md': 'tools/index.md',
    })
  })
})
