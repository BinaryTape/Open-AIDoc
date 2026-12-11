import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { entryRules, lowerCaseRules, pageUrl, redirectRules, writeRedirectsFile } from '../docs/.vitepress/config/redirects.config'
import { NAV_ITEMS } from '../docs/.vitepress/config/nav.config'

describe('pageUrl', () => {
  it('gives the URL of a page in a locale', () => {
    expect(pageUrl('zh-Hans', 'kmp/amper.md')).toBe('/kmp/amper')
    expect(pageUrl('ja', 'kmp/amper.md')).toBe('/ja/kmp/amper')
    expect(pageUrl('ko', 'koog/a2a/index.md')).toBe('/ko/koog/a2a/')
    expect(pageUrl('zh-Hant', 'koog/agents/basic-agents.md')).toBe('/zh-Hant/koog/agents/basic-agents')
  })
})

describe('redirectRules', () => {
  const built = new Set(['/kmp/kotlin-toolchain', '/ja/kmp/kotlin-toolchain', '/kotlin/lambdas', '/kmp/amper-live', '/ja/kmp/amper-live'])

  it('writes one rule per locale, to built pages only, never from one', () => {
    const rules = redirectRules(
      [
        { from: 'kmp/amper.md', to: 'kmp/kotlin-toolchain.md' },
        { from: 'kmp/amper-live.md', to: 'kmp/kotlin-toolchain.md' }, // its page is built: a live page stays
        { from: 'kotlin/old.md', to: 'kotlin/missing.md' }, // nowhere to go
      ],
      ['zh-Hans', 'ja', 'ko'],
      (url) => built.has(url)
    )
    expect(rules).toEqual([
      '/ja/kmp/amper /ja/kmp/kotlin-toolchain 301',
      '/kmp/amper /kmp/kotlin-toolchain 301',
    ])
  })
})

describe('writeRedirectsFile', () => {
  let dir: string
  const write = (file: string, content: string) => {
    mkdirSync(dirname(join(dir, file)), { recursive: true })
    writeFileSync(join(dir, file), content)
  }

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'redirects-'))
    write('dist/kmp/kotlin-toolchain.html', '')
    write('dist/koog/a2a/index.html', '')
    write('redirects/kmp.json', JSON.stringify([{ from: 'kmp/amper.md', to: 'kmp/kotlin-toolchain.md' }]))
    write('redirects/koog.json', JSON.stringify([{ from: 'koog/a2a-protocol-overview.md', to: 'koog/a2a/index.md' }]))
  })

  afterEach(() => {
    rmSync(dir, { recursive: true, force: true })
  })

  it('writes _redirects after the rules already in the output', () => {
    write('dist/_redirects', '/old-home / 301\n')

    writeRedirectsFile(join(dir, 'dist'), join(dir, 'redirects'))

    expect(readFileSync(join(dir, 'dist/_redirects'), 'utf8')).toBe([
      '/old-home / 301',
      '',
      '# Pages moved upstream (docs/.vitepress/redirects)',
      '/kmp/amper /kmp/kotlin-toolchain 301',
      '/koog/a2a-protocol-overview /koog/a2a/ 301',
      '',
    ].join('\n'))
  })
})

// ktor.io publishes the topic FAQ as faq.html; ours was only at /ktor/FAQ (P3-50)
describe('lowerCaseRules', () => {
  it('sends the lower-case address of a Writerside page to it', () => {
    expect(lowerCaseRules(['/ktor/FAQ', '/zh-Hant/ktor/FAQ', '/ktor/server-compression', '/zh-Hant/kmp/home'])).toEqual([
      '/ktor/faq /ktor/FAQ 301',
      '/zh-Hant/ktor/faq /zh-Hant/ktor/FAQ 301',
    ])
  })

  it('leaves other docs, which keep the case, and a page built in lower case too', () => {
    expect(lowerCaseRules(['/koog/examples/Banking', '/ktor/Guide', '/ktor/guide'])).toEqual([])
  })

  it('writes them into _redirects', () => {
    const dir = mkdtempSync(join(tmpdir(), 'redirects-'))
    try {
      mkdirSync(join(dir, 'ja/ktor'), { recursive: true })
      writeFileSync(join(dir, 'ja/ktor/FAQ.html'), '')
      writeRedirectsFile(dir, join(dir, 'none'), [])
      expect(readFileSync(join(dir, '_redirects'), 'utf8')).toBe('# Writerside pages by their lower-case address, as published upstream\n/ja/ktor/faq /ja/ktor/FAQ 301\n')
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })
})

describe('entryRules', () => {
  const built = new Set(['/kotlin/home', '/ja/kotlin/home', '/koin/intro/', '/koog/', '/ja/koog/', '/sqldelight/'])
  const isBuilt = (url: string) => built.has(url)

  it('sends the root of a doc to its entry page, with and without the slash, in every locale', () => {
    expect(entryRules(['/kotlin/home', '/koin/intro/'], ['zh-Hans', 'ja'], isBuilt)).toEqual([
      '/ja/kotlin /ja/kotlin/home 302',
      '/ja/kotlin/ /ja/kotlin/home 302',
      '/koin /koin/intro/ 302',
      '/koin/ /koin/intro/ 302',
      '/kotlin /kotlin/home 302',
      '/kotlin/ /kotlin/home 302',
    ])
  })

  it('leaves a root that is a page, or whose entry page is not built', () => {
    // Koog and SQLDelight have an index page; Ktor's entry page is not built here
    expect(entryRules(['/koog/', '/sqldelight/index', '/ktor/welcome'], ['zh-Hans', 'ja'], isBuilt)).toEqual([])
  })
})

describe('writeRedirectsFile with entry pages', () => {
  let dir: string
  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'redirects-'))
    for (const file of ['dist/kotlin/home.html', 'dist/kmp/kotlin-toolchain.html']) {
      mkdirSync(dirname(join(dir, file)), { recursive: true })
      writeFileSync(join(dir, file), '')
    }
    mkdirSync(join(dir, 'redirects'))
    writeFileSync(join(dir, 'redirects/kmp.json'), JSON.stringify([{ from: 'kmp/amper.md', to: 'kmp/kotlin-toolchain.md' }]))
  })
  afterEach(() => rmSync(dir, { recursive: true, force: true }))

  it('writes the doc roots after the moved pages', () => {
    writeRedirectsFile(join(dir, 'dist'), join(dir, 'redirects'), ['/kotlin/home', '/ktor/welcome'])

    expect(readFileSync(join(dir, 'dist/_redirects'), 'utf8')).toBe([
      '# Pages moved upstream (docs/.vitepress/redirects)',
      '/kmp/amper /kmp/kotlin-toolchain 301',
      '',
      '# Doc roots without a page, to their entry page (config/nav.config.ts)',
      '/kotlin /kotlin/home 302',
      '/kotlin/ /kotlin/home 302',
      '',
    ].join('\n'))
  })
})

// A link to a page that a sync removed still answers on the server (its
// redirect), but not when clicked in the site: VitePress routes in the browser.
describe('entry links', () => {
  const docs = join(import.meta.dirname, '../docs')
  const sourceOf = (link: string) => join(docs, link.replace(/^\//, '').replace(/\/$/, '/index') + '.md')
  const homeLinks = [...readFileSync(join(docs, '.vitepress/theme/layout/Home.vue'), 'utf8').matchAll(/href: '([^']+)'/g)]
    .map((m) => m[1])
    .filter((href) => !/^https?:/.test(href))
    .map((href) => `/${href}`)

  it('point at pages that exist, in the navigation bar and on the home page', () => {
    const links = [...NAV_ITEMS.map((item) => item.link), ...homeLinks]
    expect(homeLinks.length).toBeGreaterThan(5)
    expect(links.filter((link) => !existsSync(sourceOf(link)))).toEqual([])
  })
})
