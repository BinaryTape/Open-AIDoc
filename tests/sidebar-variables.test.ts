import fs from 'node:fs'
import { describe, expect, it, vi } from 'vitest'
import type { DefaultTheme } from 'vitepress'
import generateSidebar from '../docs/.vitepress/config/sidebar.config'
import { DocsTypeConfig } from '../docs/.vitepress/docs.config'
import { SiteLocaleConfig } from '../docs/.vitepress/locales.config'
import { substituteVariables, writersideVariables } from '../docs/.vitepress/utils/writerside-variables'

describe('substituteVariables', () => {
  it('puts in the value of a variable and leaves any other %…% as it is', () => {
    const variables = { 'org.jetbrains.compose-eap': '1.13.0-beta02' }
    expect(substituteVariables('Compose Multiplatform %org.jetbrains.compose-eap%', variables)).toBe('Compose Multiplatform 1.13.0-beta02')
    expect(substituteVariables('%unknown% and 100%', variables)).toBe('%unknown% and 100%')
  })
})

describe('writersideVariables', () => {
  it('reads the variables files of a doc type', () => {
    expect(writersideVariables('kmp')['org.jetbrains.compose']).toMatch(/^\d+\.\d+/)
    expect(writersideVariables('kotlin')['kotlinVersion']).toMatch(/^\d+\.\d+/)
    expect(writersideVariables('koog')).toEqual({})
  })
})

// A Writerside toc-title can hold a variable, as the page text does: KMP's
// sidebar showed "Compose Multiplatform %org.jetbrains.compose-eap%" (P2-31).
describe('the site sidebars', () => {
  const texts = (items: DefaultTheme.SidebarItem[]): string[] =>
    items.flatMap((item) => [item.text ?? '', ...texts(item.items ?? [])])

  // On a sidebar of its own, not KMP's: the label went away when Compose Multiplatform
  // 1.13.0 left EAP (12-06 sync), and this test failed with it.
  it('show the value of a variable in a label', () => {
    const label = 'Compose Multiplatform %org.jetbrains.compose%'
    const readFileSync = fs.readFileSync
    const read = vi.spyOn(fs, 'readFileSync').mockImplementation(((file, ...rest) =>
      file === 'docs/.vitepress/sidebar/kmp.sidebar.json' ? JSON.stringify([{ text: 'kmp.variable-label' }])
        : /^docs\/\.vitepress\/locales\/[\w-]+\.json$/.test(String(file)) ? JSON.stringify({ 'kmp.variable-label': label })
          : readFileSync(file, ...rest)) as typeof fs.readFileSync)
    try {
      const version = writersideVariables('kmp')['org.jetbrains.compose']
      for (const lang of Object.keys(SiteLocaleConfig)) {
        expect(texts(generateSidebar(SiteLocaleConfig[lang], DocsTypeConfig.kmp))).toEqual([`Compose Multiplatform ${version}`])
      }
    } finally {
      read.mockRestore()
    }
  })

  it('have no label left with a variable', () => {
    const left: string[] = []
    for (const lang of Object.keys(SiteLocaleConfig)) {
      for (const type of Object.keys(DocsTypeConfig)) {
        for (const text of texts(generateSidebar(SiteLocaleConfig[lang], DocsTypeConfig[type]))) {
          if (/%[A-Za-z][\w.-]*%/.test(text)) left.push(`${lang} ${type}: ${text}`)
        }
      }
    }
    expect(left).toEqual([])
  })
})
