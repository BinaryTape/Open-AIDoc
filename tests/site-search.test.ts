import { describe, expect, it } from 'vitest'
import config from '../docs/.vitepress/config.mts'
import { generateAllLocales } from '../docs/.vitepress/config/locale.config'

// VitePress bundles the search box only when the top-level themeConfig names
// a provider (its build-time __ALGOLIA__ switch); a locale's entry alone left
// the site without search from January 2026 (P2-103).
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
})
