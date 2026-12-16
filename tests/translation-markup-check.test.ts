import { describe, expect, it } from 'vitest'
import { changedTableRows, linkTargetsOf, lostInlineTags, lostLinks, unpairedBackticks } from '../tools/pipeline/utils/markup-check.mjs'
import { checkTranslation } from '../tools/pipeline/utils/translation-check.mjs'

describe('checkTranslation, markup a translation changed (P3-60)', () => {
  // kmp/compose-desktop-accessibility, ja: "jetpack" became "jackpack", a 404
  it('rejects a link target the translation rewrote', () => {
    const source = 'See [Jetpack Compose](https://developer.android.com/jetpack/compose) for details.'
    const translated = '詳しくは [Jetpack Compose](https://developer.android.com/jackpack/compose) を参照してください。'
    expect(checkTranslation(translated, source, 'ja')).toEqual([
      'links lost or changed 1: https://developer.android.com/jetpack/compose',
    ])
  })

  // ktor/server-configuration-file, ja: one <Path> lost
  it('rejects an inline tag the translation dropped', () => {
    const source = 'Open <Path>application.conf</Path> and <control>Run</control> the app.'
    const translated = 'application.conf を開き、<control>Run</control> でアプリを実行します。'
    expect(checkTranslation(translated, source, 'ja')).toEqual(['inline tags Path 0/1'])
  })

  // koin/reference/koin-android/multi-module: "`:core:*）" with no closing backtick
  it('rejects a code span left open', () => {
    const source = 'Feature modules depend on core modules (`:core:*`).\n\nNext paragraph.'
    const translated = '功能模块依赖核心模块（`:core:*）。\n\n下一段。'
    expect(checkTranslation(translated, source, 'zh-Hans')).toEqual(['unpaired backticks 1'])
  })

  // kotlin/k2-compiler-migration-guide, zh-Hans, ko and zh-Hant
  it('rejects a table row cut short by a "|" written for &VerticalLine;', () => {
    const source = [
      '| Issue ID | Title |',
      '|---|---|',
      '| [KT-65776](https://youtrack.jetbrains.com/issue/KT-65776) | [LC] K2 breaks \\`false && ...\\` and \\`false &VerticalLine;&VerticalLine; ...\\` |',
    ].join('\n')
    const translated = [
      '| 问题 ID | 标题 |',
      '|---|---|',
      '| [KT-65776](https://youtrack.jetbrains.com/issue/KT-65776) | [LC] K2 破坏了 `false && ...` 和 `false || ...` |',
    ].join('\n')
    expect(checkTranslation(translated, source, 'zh-Hans')).toEqual(['table rows with other cells 2'])
  })
})

describe('checkTranslation, markup a translation may change', () => {
  it('lets a link point at the same page in the reader\'s language', () => {
    const source = [
      '[Authentication](https://developer.mozilla.org/en-US/docs/Web/HTTP/Authentication),',
      '[escape analysis](https://en.wikipedia.org/wiki/Escape_analysis),',
      '[GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/about-github-pages),',
      '[Compose](https://developer.android.com/jetpack/compose).',
    ].join('\n')
    const translated = [
      '[認証](https://developer.mozilla.org/ja/docs/Web/HTTP/Authentication)、',
      '[エスケープ解析](https://ja.wikipedia.org/wiki/エスケープ解析)、',
      '[GitHub Pages](https://docs.github.com/ja/pages/getting-started-with-github-pages/about-github-pages)、',
      '[Compose](https://developer.android.com/jetpack/compose?hl=ja)。',
    ].join('\n')
    expect(lostLinks(translated, source)).toEqual([])
  })

  it('ignores anchors, comments, code and what is not a link target', () => {
    const source = [
      'See [the guide](guide.md#setup).',
      '<!-- * Complete the [tutorial](native-app-with-c-and-libcurl.md) -->',
      'Call `[a](b.md)` or `[x](TODO)`.',
      '```kotlin\nval link = "[c](c.md)"\n```',
    ].join('\n')
    expect(linkTargetsOf(source)).toEqual(['guide.md'])
    expect(lostLinks('请参阅[指南](guide.md#设置)。', source)).toEqual([])
  })

  it('lets a translation add markup, and keep what the source already gets wrong', () => {
    expect(lostInlineTags('<Path>a</Path> と <Path>b</Path>', '<Path>a</Path> and b')).toEqual([])
    expect(unpairedBackticks('一个 ` 单独的反引号。', 'A lone ` backtick.')).toBe(0)
  })

  it('lets a table lose an empty column, and leaves tables of another size to the other checks', () => {
    expect(changedTableRows('| a | 说明 |\n|---|---|', '| a | text | |\n|---|---|---|')).toEqual([])
    expect(changedTableRows('| a |\n|---|\n| b |', '| a |\n|---|')).toEqual([])
  })
})
