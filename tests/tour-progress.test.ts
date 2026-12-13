import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { DefaultTheme } from 'vitepress'
import { generateSidebar as generateTreeSidebar } from '../tools/pipeline/processors/SidebarProcessor.mjs'
import generateSidebar from '../docs/.vitepress/config/sidebar.config'
import { DocsTypeConfig } from '../docs/.vitepress/docs.config'
import { SiteLocaleConfig } from '../docs/.vitepress/locales.config'
import { breadcrumbTrail } from '../docs/.vitepress/utils/breadcrumbs'
import {
  countRead,
  progressPageOfPath,
  progressTarget,
  readCompleted,
  writeCompleted,
} from '../docs/.vitepress/utils/tour-progress'
import { CONTENT_LOCALES } from '../shared/locales'

// The reader's progress through the Kotlin tour, as kotlinlang.org keeps it (P2-4)

const BEGINNER = [
  'kotlin/kotlin-tour-hello-world',
  'kotlin/kotlin-tour-basic-types',
  'kotlin/kotlin-tour-collections',
  'kotlin/kotlin-tour-control-flow',
  'kotlin/kotlin-tour-functions',
  'kotlin/kotlin-tour-classes',
  'kotlin/kotlin-tour-null-safety',
]

type Item = DefaultTheme.SidebarItem
const find = (items: Item[], text: (t: string) => boolean): Item | undefined => {
  for (const item of items) {
    if (item.text && text(item.text)) return item
    const below = item.items && find(item.items, text)
    if (below) return below
  }
}

describe('the upstream tree marks the groups it tracks', () => {
  let dir: string
  const cwd = process.cwd()

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'sidebar-'))
    mkdirSync(join(dir, 'docs/.vitepress/locales'), { recursive: true })
    mkdirSync(join(dir, 'docs/.vitepress/sidebar'), { recursive: true })
    for (const lang of ['en', ...CONTENT_LOCALES]) writeFileSync(join(dir, `docs/.vitepress/locales/${lang}.json`), '{}')
    process.chdir(dir)
  })

  afterEach(() => {
    process.chdir(cwd)
    rmSync(dir, { recursive: true, force: true })
  })

  it('keeps progress-tracking on the group, as kr.tree has it', async () => {
    writeFileSync(
      join(dir, 'kr.tree'),
      '<instance-profile id="kr"><toc-element toc-title="Take Kotlin tour">' +
        '<toc-element topic="kotlin-tour-welcome.md"/>' +
        '<toc-element toc-title="Beginner" progress-tracking="true" exclude-from-search="true">' +
        '<toc-element topic="kotlin-tour-hello-world.md"/><toc-element topic="kotlin-tour-basic-types.md"/>' +
        '</toc-element></toc-element></instance-profile>'
    )
    await generateTreeSidebar(join(dir, 'kr.tree'), 'kotlin')
    const [tour] = JSON.parse(readFileSync(join(dir, 'docs/.vitepress/sidebar/kotlin.sidebar.json'), 'utf8'))
    expect(tour.progressTracking).toBeUndefined()
    expect(tour.items[0].progressTracking).toBeUndefined()
    expect(tour.items[1]).toMatchObject({ text: 'kotlin.beginner', progressTracking: true })
  })
})

describe('the sidebar counts the pages read of a tracked group', () => {
  const sidebarOf = (lang: string, withStatus = true) =>
    generateSidebar(SiteLocaleConfig[lang], DocsTypeConfig.kotlin, { withStatus }) as Item[]
  const counter = (text?: string) => text?.match(/<span class="ws-progress-counter" data-progress-pages="([^"]*)">([^<]*)<\/span>/)

  it('puts a 0/7 after "Beginner", naming its pages', () => {
    const beginner = find(sidebarOf('zh-Hans'), (t) => t.includes('kotlin/kotlin-tour-hello-world'))
    const [, pages, count] = counter(beginner?.text) ?? []
    expect(pages.split(' ')).toEqual(BEGINNER)
    expect(count).toBe('0/7')
  })

  it('counts every group the trees track', () => {
    const counts = JSON.stringify(sidebarOf('zh-Hans')).match(/ws-progress-counter[^>]*>[^<]*</g)
    // The four Kotlin tour groups of kr.tree, then the coroutines tutorial
    // that kc.tree (included in the Kotlin sidebar) tracks since December 2026
    expect(counts?.map((c) => c.match(/>([^<]*)</)![1])).toEqual(['0/7', '0/9', '0/5', '0/4', '0/7'])
  })

  it('names the pages without the language, so the progress is shared', () => {
    for (const lang of ['ja', 'ko', 'zh-Hant']) {
      const beginner = find(sidebarOf(lang), (t) => t.includes('ws-progress-counter') && t.includes('kotlin-tour-hello-world'))
      expect(counter(beginner?.text)?.[1].split(' ')).toEqual(BEGINNER)
    }
  })

  it('leaves the count out of plain titles (page headings)', () => {
    expect(JSON.stringify(sidebarOf('zh-Hans', false))).not.toContain('ws-progress-counter')
  })

  it('leaves the count out of the breadcrumbs', () => {
    // Showed "Kotlin 之旅 / 初学者 1/7 / 基本类型"
    const sidebar = {
      '/kotlin/': [{
        text: '初学者 <span class="ws-progress-counter" data-progress-pages="kotlin/kotlin-tour-basic-types">0/1</span>',
        items: [{ text: '基本类型', link: '/kotlin/kotlin-tour-basic-types' }],
      }],
    }
    expect(breadcrumbTrail(sidebar, 'kotlin/kotlin-tour-basic-types.md').map((crumb) => crumb.text)).toEqual(['初学者', '基本类型'])
    const trail = breadcrumbTrail({ '/kotlin/': sidebarOf('zh-Hans') }, 'kotlin/kotlin-tour-basic-types.md')
    expect(trail.map((crumb) => crumb.text)).toEqual(['参加 Kotlin 导览', '初学者', '基本类型'])
  })
})

describe('progress helpers', () => {
  it('name a page by its path without the language', () => {
    expect(progressPageOfPath('/kotlin/kotlin-tour-hello-world')).toBe('kotlin/kotlin-tour-hello-world')
    expect(progressPageOfPath('/ja/kotlin/kotlin-tour-hello-world.html#practice')).toBe('kotlin/kotlin-tour-hello-world')
    expect(progressPageOfPath('/zh-Hant/kotlin/kotlin-tour-hello-world?x=1')).toBe('kotlin/kotlin-tour-hello-world')
  })

  it('read the pages kept, ignoring anything else', () => {
    expect([...readCompleted('["kotlin/a","kotlin/b"]')]).toEqual(['kotlin/a', 'kotlin/b'])
    expect(readCompleted(null).size).toBe(0)
    expect(readCompleted('not json').size).toBe(0)
    expect(readCompleted('{"a":1}').size).toBe(0)
    expect([...readCompleted('["kotlin/a",3]')]).toEqual(['kotlin/a'])
    expect(writeCompleted(new Set(['kotlin/a']))).toBe('["kotlin/a"]')
  })

  it('count the pages read of a group', () => {
    expect(countRead(BEGINNER, new Set(['kotlin/kotlin-tour-hello-world', 'kotlin/other']))).toBe(1)
  })
})

// kotlinlang.org's progress-aware buttons ("Start" on kotlin-tour-welcome)
describe('a progress-aware button', () => {
  const groups = [BEGINNER, ['kotlin/kotlin-tour-intermediate-extension-functions']]
  const start = 'kotlin/kotlin-tour-hello-world'

  it('starts the group while no page of it is read', () => {
    expect(progressTarget(start, groups, new Set())).toMatchObject({ state: 'start', page: start })
  })

  it('continues at the first page not read', () => {
    const read = new Set(['kotlin/kotlin-tour-hello-world', 'kotlin/kotlin-tour-collections'])
    expect(progressTarget(start, groups, read)).toMatchObject({ state: 'continue', page: 'kotlin/kotlin-tour-basic-types' })
  })

  it('starts the group over once it is all read', () => {
    expect(progressTarget(start, groups, new Set(BEGINNER))).toEqual({ state: 'done', page: start, group: BEGINNER })
  })

  it('is a plain link to a page in no group', () => {
    expect(progressTarget('kotlin/basic-syntax', groups, new Set(BEGINNER))).toBeNull()
  })
})

describe('the progress messages', () => {
  it.each(Object.keys(SiteLocaleConfig))('are in %s', (lang) => {
    const messages = SiteLocaleConfig[lang].messages
    for (const key of ['progress.continue', 'progress.start-over', 'progress.completed']) {
      expect(messages[key], key).toBeTruthy()
    }
  })
})
