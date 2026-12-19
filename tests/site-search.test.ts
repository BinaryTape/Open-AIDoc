import { describe, expect, it } from 'vitest'
import config from '../docs/.vitepress/config.mts'
import { generateAllLocales } from '../docs/.vitepress/config/locale.config'

// VitePress bundles the search box only when the top-level themeConfig names
// a provider (its build-time __ALGOLIA__ switch); a locale's entry alone left
// the site without search from January 2026 (P2-102).
describe('the site search', () => {
  it('is set in the top-level theme config', () => {
    expect(config.themeConfig?.search).toMatchObject({
      provider: 'algolia',
      options: { appId: 'KKPT76EMFG', indexName: 'openaiorg', placeholder: '搜索文档' },
    })
  })

  it('has the labels of each language', () => {
    const locales = generateAllLocales()
    const search = (key: string) => locales[key].themeConfig!.search
    for (const key of Object.keys(locales)) {
      expect(search(key), key).toMatchObject({ provider: 'algolia', options: { indexName: 'openaiorg' } })
    }
    expect(search('ja')).toMatchObject({ options: { translations: { button: { buttonText: '検索' } } } })
    expect(search('ko')).toMatchObject({ options: { translations: { button: { buttonText: '검색' } } } })
  })

  // DocSearch 4 reads its labels only from these places; one set anywhere
  // else is ignored and the box shows the English label ("Clear")
  it('sets its labels where DocSearch 4 reads them', () => {
    const locales = generateAllLocales()
    const modal = (key: string) => (locales[key].themeConfig!.search as any).options.translations.modal
    const known = ['searchBox', 'newConversation', 'footer', 'errorScreen', 'startScreen', 'noResultsScreen', 'resultsScreen', 'askAiScreen']
    for (const key of Object.keys(locales)) {
      for (const k of Object.keys(modal(key))) expect(known, `${key} modal.${k}`).toContain(k)
      expect(modal(key).searchBox.clearButtonTitle, key).toBeTruthy()
      expect(modal(key).noResultsScreen.noResultsText, key).toBeTruthy()
    }
    expect(modal('root')).toMatchObject({
      searchBox: { clearButtonTitle: '清除', closeButtonText: '关闭', searchInputLabel: '搜索' },
      noResultsScreen: { noResultsText: '没有找到相关结果' },
    })
    expect(modal('ja')).toMatchObject({ searchBox: { clearButtonTitle: 'クリア' } })
  })
})
