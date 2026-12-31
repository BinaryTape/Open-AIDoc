import fs from 'node:fs'
import { describe, expect, it, vi } from 'vitest'
import type { DefaultTheme } from 'vitepress'
import generateSidebar from '../docs/.vitepress/config/sidebar.config'
import { DocsTypeConfig } from '../docs/.vitepress/docs.config'
import { SiteLocaleConfig } from '../docs/.vitepress/locales.config'
import { writersideVariables } from '../docs/.vitepress/utils/writerside-variables'

type Item = DefaultTheme.SidebarItem
const flat = (items: Item[]): Item[] => items.flatMap((item) => [item, ...flat(item.items ?? [])])

/** The sidebar of one doc type with these pages: label (locale file) and source of each */
function sidebar(type: string, pages: Record<string, { label?: string, source: string }>, lang = 'ja') {
  const { readFileSync, existsSync } = fs
  const page = (file: unknown) => pages[String(file).replaceAll('\\', '/').match(new RegExp(`^docs/${lang}/${type}/(.+)\\.md$`))?.[1] ?? '']
  const spies = [
    vi.spyOn(fs, 'existsSync').mockImplementation((file) => !!page(file) || existsSync(file)),
    vi.spyOn(fs, 'readFileSync').mockImplementation(((file, ...rest) => {
      if (file === `docs/.vitepress/sidebar/${type}.sidebar.json`) return JSON.stringify(Object.keys(pages).map((p) => ({ text: `x.${p}`, link: `/${p}` })))
      if (file === `docs/.vitepress/locales/${lang}.json`) return JSON.stringify(Object.fromEntries(Object.entries(pages).filter(([, p]) => p.label).map(([k, p]) => [`x.${k}`, p.label])))
      return page(file)?.source ?? readFileSync(file, ...rest)
    }) as typeof fs.readFileSync),
  ]
  try {
    return generateSidebar(SiteLocaleConfig[lang], DocsTypeConfig[type]) as Item[]
  } finally {
    spies.forEach((spy) => spy.mockRestore())
  }
}

describe('a label with < in it (P1-19)', () => {
  it('shows it: VitePress puts the label in as HTML', () => {
    const [page] = sidebar('spring-ai', { foundations: { label: 'Agent<I, O> & more &amp; less', source: '# x\n' } })
    expect(page.text).toBe('Agent&lt;I, O> &amp; more &amp; less')
  })
})

describe('the links to the previous and next page (P2-76)', () => {
  it('name a Writerside page by its title, and leave its label in the sidebar', () => {
    const [guide, same, untitled, topic] = sidebar('kotlin', {
      tutorial: { label: '概要', source: '[//]: # (title: コルーチンと Flow – チュートリアル)\n' },
      same: { label: '同じ', source: '[//]: # (title: 同じ)\n' },
      untitled: { source: '[//]: # (title: ラベルなし)\n' },
      home: { label: 'ホーム', source: '<topic title="Kotlin &amp; Docs" id="home">\n</topic>\n' },
    })
    expect(guide).toMatchObject({ text: '概要', docFooterText: 'コルーチンと Flow – チュートリアル' })
    expect(same).not.toHaveProperty('docFooterText')
    expect(untitled).toMatchObject({ text: 'ラベルなし' })
    expect(untitled).not.toHaveProperty('docFooterText')
    expect(topic.docFooterText).toBe('Kotlin &amp; Docs')
  })

  it('show a title as text, with the values of its variables', () => {
    const [generic, version] = sidebar('kotlin', {
      generic: { label: 'a', source: '[//]: # (title: Array<T> & co)\n' },
      version: { label: 'b', source: '[//]: # (title: Kotlin %kotlinVersion%)\n' },
    })
    expect(generic.docFooterText).toBe('Array&lt;T> &amp; co')
    expect(version.docFooterText).toBe(`Kotlin ${writersideVariables('kotlin').kotlinVersion}`)
  })

  it('keep the label for the other frameworks, as their sites do', () => {
    const items = sidebar('koin', { modules: { label: 'モジュール', source: '---\ntitle: Koin モジュール\n---\n' } })
    expect(items[0]).not.toHaveProperty('docFooterText')
  })

  it('are named so in every language of the site, with no variable left', () => {
    for (const lang of Object.keys(SiteLocaleConfig)) {
      for (const type of ['kotlin', 'kmp', 'ktor']) {
        const texts = flat(generateSidebar(SiteLocaleConfig[lang], DocsTypeConfig[type]) as Item[]).flatMap((item) => item.docFooterText ?? [])
        expect(texts.length, `${lang} ${type}`).toBeGreaterThan(0)
        expect(texts.filter((text) => /%[\w.-]+%/.test(text)), `${lang} ${type}`).toEqual([])
      }
    }
  })
})
