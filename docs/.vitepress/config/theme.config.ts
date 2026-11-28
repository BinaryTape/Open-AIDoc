/**
 * Theme UI translations for each language
 * Includes: lastUpdated, editLink, pagination, and the default theme's own
 * labels, English unless set (outline, menus, appearance switch, 404; P2-58)
 */
export const THEME_TRANSLATIONS: Record<string, {
  lastUpdated: string
  editLink: string
  prev: string
  next: string
  outline: string
  returnToTop: string
  menu: string
  appearance: string
  toLight: string
  toDark: string
  language: string
  skipToContent: string
  notFound: { title: string; quote: string; linkLabel: string; linkText: string }
}> = {
  'zh-Hans': {
    lastUpdated: '上次更新',
    editLink: '编辑此页',
    prev: '上一页',
    next: '下一页',
    outline: '本页内容',
    returnToTop: '返回顶部',
    menu: '菜单',
    appearance: '外观',
    toLight: '切换到浅色模式',
    toDark: '切换到深色模式',
    language: '切换语言',
    skipToContent: '跳到正文',
    notFound: {
      title: '页面不存在',
      quote: '如果你不改变方向，一直找下去，也许终会到达你要去的地方。',
      linkLabel: '前往首页',
      linkText: '返回首页',
    },
  },
  'zh-Hant': {
    lastUpdated: '最後更新',
    editLink: '編輯此頁',
    prev: '上一頁',
    next: '下一頁',
    outline: '本頁內容',
    returnToTop: '返回頂部',
    menu: '選單',
    appearance: '外觀',
    toLight: '切換到淺色模式',
    toDark: '切換到深色模式',
    language: '切換語言',
    skipToContent: '跳到正文',
    notFound: {
      title: '頁面不存在',
      quote: '如果你不改變方向，一直找下去，也許終會到達你要去的地方。',
      linkLabel: '前往首頁',
      linkText: '返回首頁',
    },
  },
  'ja': {
    lastUpdated: '最終更新日',
    editLink: 'このページを編集',
    prev: '前のページ',
    next: '次のページ',
    outline: 'このページの内容',
    returnToTop: 'トップに戻る',
    menu: 'メニュー',
    appearance: '外観',
    toLight: 'ライトモードに切り替え',
    toDark: 'ダークモードに切り替え',
    language: '言語を変更',
    skipToContent: '本文へスキップ',
    notFound: {
      title: 'ページが見つかりません',
      quote: '方向を変えずに探し続ければ、いつか目指す場所にたどり着けるかもしれません。',
      linkLabel: 'ホームへ移動',
      linkText: 'ホームに戻る',
    },
  },
  'ko': {
    lastUpdated: '마지막 업데이트',
    editLink: '이 페이지 편집',
    prev: '이전 페이지',
    next: '다음 페이지',
    outline: '이 페이지의 내용',
    returnToTop: '맨 위로',
    menu: '메뉴',
    appearance: '외관',
    toLight: '라이트 모드로 전환',
    toDark: '다크 모드로 전환',
    language: '언어 변경',
    skipToContent: '본문으로 건너뛰기',
    notFound: {
      title: '페이지를 찾을 수 없습니다',
      quote: '방향을 바꾸지 않고 계속 찾아간다면, 언젠가 가려던 곳에 닿을지도 모릅니다.',
      linkLabel: '홈으로 이동',
      linkText: '홈으로 돌아가기',
    },
  }
}

/**
 * Generate editLink pattern URL
 * Note: VitePress :path already includes locale prefix for non-root locales,
 * so we use the same pattern for all locales
 * @returns GitHub edit link pattern
 */
export function getEditLinkPattern(): string {
  return 'https://github.com/BinaryTape/Open-AIDoc/blob/main/docs/:path'
}
