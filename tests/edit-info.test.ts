/**
 * The "Edit page · Last modified" line under a Writerside page's title (P2-2):
 * the dates the docs pipeline records (tools/pipeline/utils/last-modified.mjs),
 * how a page gets its date, and where the Markdown puts the line.
 */
import { afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { execFileSync } from 'node:child_process'
import { createMarkdownRenderer, type MarkdownRenderer } from 'vitepress'
import { registerMarkdownPlugins } from '../docs/.vitepress/config/markdown.config'
import { SiteLocaleConfig } from '../docs/.vitepress/locales.config'
import { formatLastModified, readLastModified, splitLocale, upstreamModifiedOf } from '../docs/.vitepress/utils/last-modified'
import { lastModifiedOf, writeLastModified } from '../tools/pipeline/utils/last-modified.mjs'
import { pageSourcesOf } from '../tools/pipeline/utils/stale-pages.mjs'
import { kotlinFamilyStrategy } from '../tools/pipeline/sync-strategies/strategy-kotlin.mjs'
import { REPOS } from '../tools/pipeline/repos.config.mjs'

const DATA_DIR = 'docs/.vitepress/last-modified'

describe('lastModifiedOf: when each page last changed upstream', () => {
  let clone: string
  const repoConfig = { id: 'test', docType: 'kotlin', sourceDocRoot: './docs', lastModified: true, syncStrategy: kotlinFamilyStrategy('docs') }
  const commit = (file: string, text: string, date: string) => {
    mkdirSync(dirname(join(clone, file)), { recursive: true })
    writeFileSync(join(clone, file), text)
    const env = { ...process.env, GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: '2026-12-01T12:00:00Z' }
    execFileSync('git', ['add', file], { cwd: clone })
    execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-qm', file], { cwd: clone, env })
  }

  beforeEach(() => {
    clone = mkdtempSync(join(tmpdir(), 'last-modified-'))
    execFileSync('git', ['init', '-q'], { cwd: clone })
  })
  afterEach(() => rmSync(clone, { recursive: true, force: true }))

  it('takes the author date of the last commit that changed the source, in UTC', async () => {
    commit('docs/topics/basics/null-safety.md', '[//]: # (title: Null safety)\n', '2025-08-28T10:00:00+02:00')
    commit('docs/topics/tour/kotlin-tour-welcome.md', '[//]: # (title: Welcome)\n', '2026-08-01T10:00:00+02:00')
    commit('docs/topics/tour/kotlin-tour-welcome.md', '[//]: # (title: Welcome!)\n', '2026-08-18T01:30:00+04:00')
    expect(await lastModifiedOf(repoConfig, clone)).toEqual({
      'kotlin/kotlin-tour-welcome.md': '2026-08-17',
      'kotlin/null-safety.md': '2025-08-28',
    })
  })

  it('leaves out section starting pages, which have no such line upstream', async () => {
    commit('docs/topics/home.topic', '<topic title="Kotlin Docs"><section-starting-page><title>Kotlin</title></section-starting-page></topic>\n', '2026-01-01T00:00:00Z')
    commit('docs/topics/a.topic', '<topic title="A"><chapter title="B"/></topic>\n', '2026-02-01T00:00:00Z')
    expect(await lastModifiedOf(repoConfig, clone)).toEqual({ 'kotlin/a.md': '2026-02-01' })
  })

  it('dates a page by its topics/ file, not a stale copy next to it (lincheck)', async () => {
    commit('docs/lincheck-guide.md', 'old\n', '2022-10-10T00:00:00Z')
    commit('docs/topics/lincheck-guide.md', 'new\n', '2026-08-15T00:00:00Z')
    expect(Object.fromEntries(await pageSourcesOf(repoConfig, clone))).toEqual({ 'lincheck-guide.md': 'docs/topics/lincheck-guide.md' })
    expect(await lastModifiedOf(repoConfig, clone)).toEqual({ 'kotlin/lincheck-guide.md': '2026-08-15' })
  })

  it('writes nothing for a repository that does not record dates', async () => {
    commit('docs/topics/a.md', 'a\n', '2026-02-01T00:00:00Z')
    expect(await writeLastModified({ ...repoConfig, lastModified: false }, clone)).toBeNull()
  })

  it('is recorded for the Writerside repositories only', () => {
    expect(REPOS.filter((r) => r.lastModified).map((r) => r.id).sort()).toEqual([
      'api-guidelines', 'dokka', 'kmp', 'kotlin-web-site', 'kotlinx-coroutines', 'kotlinx-serialization', 'ktor', 'lincheck',
    ])
  })
})

describe('a page\'s date', () => {
  const dates = { 'kotlin/kotlin-tour-welcome.md': '2026-08-17', 'ktor/server-routing.md': '2026-04-24' }

  it('is shared by its translations, written as each language writes a date', () => {
    expect(upstreamModifiedOf('kotlin/kotlin-tour-welcome.md', dates)).toEqual({ date: '2026-08-17', text: '2026年8月17日' })
    expect(upstreamModifiedOf('zh-Hant/kotlin/kotlin-tour-welcome.md', dates)?.text).toBe('2026年8月17日')
    expect(upstreamModifiedOf('ja/kotlin/kotlin-tour-welcome.md', dates)?.text).toBe('2026年8月17日')
    expect(upstreamModifiedOf('ko/ktor/server-routing.md', dates)?.text).toBe('2026년 4월 24일')
  })

  it('is absent for a page with no recorded date', () => {
    expect(upstreamModifiedOf('koin/index.md', dates)).toBeUndefined()
    expect(upstreamModifiedOf('ja/kotlin/home.md', dates)).toBeUndefined()
  })

  it('splits the locale off a page path', () => {
    expect(splitLocale('ja/kotlin/x.md')).toEqual(['ja', 'kotlin/x.md'])
    expect(splitLocale('kotlin/x.md')).toEqual(['zh-Hans', 'kotlin/x.md'])
    expect(formatLastModified('2025-03-10', 'zh-Hans')).toBe('2025年3月10日')
  })
})

describe('the recorded dates', () => {
  const dates = readLastModified(DATA_DIR)

  it('cover the Writerside articles, each a page of the site', () => {
    expect(Object.keys(dates).length).toBeGreaterThan(600)
    for (const [page, date] of Object.entries(dates)) {
      expect(existsSync(join('docs', page)), page).toBe(true)
      expect(date, page).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    }
  })

  it('leave out the section starting pages', () => {
    for (const page of ['kotlin/home.md', 'ktor/welcome.md', 'kmp/get-started.md', 'kmp/compose-multiplatform.md']) {
      expect(dates[page], page).toBeUndefined()
    }
    expect(dates['kotlin/kotlin-tour-welcome.md']).toBe('2026-08-17')
  })

  it('label the date in every language', () => {
    for (const locale of ['zh-Hans', 'zh-Hant', 'ja', 'ko']) {
      expect(SiteLocaleConfig[locale].messages['page.last-modified'], locale).toBeTruthy()
    }
  })
})

describe('the line in a page', () => {
  let md: MarkdownRenderer
  beforeAll(async () => {
    md = await createMarkdownRenderer('docs', {
      attrs: { leftDelimiter: '{', rightDelimiter: '}', allowedAttributes: [] },
      config: (m) => registerMarkdownPlugins(m),
    })
  })
  const render = (src: string, relativePath: string) => md.renderAsync(src, { relativePath, cleanUrls: true })

  it('comes right after the title of a Writerside Markdown page', async () => {
    const html = await render('[//]: # (title: 空安全)\n\n空安全是 Kotlin 的一项特性。\n', 'kotlin/null-safety.md')
    expect(html).toMatch(/<\/h1>\n<PageEditInfo \/>\n<p>空安全/)
    expect(html.match(/PageEditInfo/g)).toHaveLength(1)
  })

  it('is not on the pages of other frameworks', async () => {
    const html = await render('# Koin\n\nText.\n', 'koin/index.md')
    expect(html).not.toContain('PageEditInfo')
  })

  it('comes under a topic\'s title, which TopicTitle renders', () => {
    const vue = readFileSync('docs/.vitepress/component/TopicTitle.vue', 'utf8')
    expect(vue).toContain('<PageEditInfo v-if="!props.level || Number(props.level) === 1"/>')
  })
})
