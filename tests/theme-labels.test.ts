import { describe, expect, it } from 'vitest'
import { generateAllLocales } from '../docs/.vitepress/config/locale.config'

// The default theme's own labels are English unless set (P2-58)
describe('the labels of the default theme', () => {
  const locales = generateAllLocales()
  const theme = (key: string) => locales[key].themeConfig!

  it('are in the language of each locale', () => {
    expect(theme('root')).toMatchObject({
      outline: { level: [2, 3], label: '本页内容' },
      returnToTopLabel: '返回顶部',
      sidebarMenuLabel: '菜单',
      darkModeSwitchLabel: '外观',
      lightModeSwitchTitle: '切换到浅色模式',
      darkModeSwitchTitle: '切换到深色模式',
      langMenuLabel: '切换语言',
      skipToContentLabel: '跳到正文',
      notFound: { title: '页面不存在', linkText: '返回首页' },
    })
    expect(theme('zh-Hant')).toMatchObject({ outline: { label: '本頁內容' }, sidebarMenuLabel: '選單', notFound: { linkText: '返回首頁' } })
    expect(theme('ja')).toMatchObject({ outline: { label: 'このページの内容' }, returnToTopLabel: 'トップに戻る', darkModeSwitchLabel: '外観' })
    expect(theme('ko')).toMatchObject({ outline: { label: '이 페이지의 내용' }, sidebarMenuLabel: '메뉴', skipToContentLabel: '본문으로 건너뛰기' })

    // Every locale sets every one of them
    const keys = ['outline', 'returnToTopLabel', 'sidebarMenuLabel', 'darkModeSwitchLabel', 'lightModeSwitchTitle',
      'darkModeSwitchTitle', 'langMenuLabel', 'skipToContentLabel', 'notFound']
    for (const key of Object.keys(locales)) {
      for (const k of keys) expect(theme(key), `${key} ${k}`).toHaveProperty(k)
      expect(Object.values(theme(key).notFound!).every((v) => typeof v === 'string' && v.length > 0)).toBe(true)
    }
  })
})
