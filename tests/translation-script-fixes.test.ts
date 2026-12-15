import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { fixKoreanParticle, restoreEscapedGt, simplifiedLeftovers } from '../tools/pipeline/utils/script-fixes.mjs'
import { checkTranslation } from '../tools/pipeline/utils/translation-check.mjs'

describe('restoreEscapedGt (P3-55)', () => {
  // kotlin/compatibility-guide-15, as upstream writes it
  const source = [
    '> **Deprecation cycle**:',
    '>',
    '> - 1.4.20: report a warning on the problematic code',
    '> - &gt;= 1.5: raise this warning to an error',
    '{style="note"}',
  ].join('\n')

  it('puts back the &gt; a translation turned into a blockquote marker', () => {
    const translated = [
      '> **废弃周期**：',
      '>',
      '> - 1.4.20：对有问题的代码报告警告',
      '> - >= 1.5：将此警告提升为错误',
      '{style="note"}',
    ].join('\n')
    const { content, restored } = restoreEscapedGt(translated, source)
    expect(restored).toBe(1)
    expect(content).toContain('> - &gt;= 1.5：将此警告提升为错误')
  })

  it('also handles list items outside a blockquote and other bullets', () => {
    const { content } = restoreEscapedGt('- >= 1.6: error\n* >= 1.7: hidden', '- &gt;= 1.6: error\n* &gt;= 1.7: hidden')
    expect(content).toBe('- &gt;= 1.6: error\n* &gt;= 1.7: hidden')
  })

  it('leaves a list item quoting text alone when the source does that too', () => {
    const src = '- &gt;= 1.5: error\n- > a quote inside a list item'
    expect(restoreEscapedGt('- >= 1.5: 错误\n- > 列表项里的引用', src).restored).toBe(0)
  })

  it('leaves pages whose source has no such item alone', () => {
    expect(restoreEscapedGt('- > 引用', '- > a quote').restored).toBe(0)
    expect(restoreEscapedGt('- >= 1.5', '- 1.5').restored).toBe(0)
  })

  it('does not touch code blocks', () => {
    const translated = '- >= 1.5: 错误\n\n```text\n- >= 1.5\n```'
    expect(restoreEscapedGt(translated, '- &gt;= 1.5: error').content).toBe('- &gt;= 1.5: 错误\n\n```text\n- >= 1.5\n```')
  })
})

describe('fixKoreanParticle (P3-63)', () => {
  it('turns a 의 between Japanese words into の', () => {
    const { content, replaced } = fixKoreanParticle('Wasm ターゲット의 ビルドインフラストラクチャ\nこのコード의出力')
    expect(replaced).toBe(2)
    expect(content).toBe('Wasm ターゲットの ビルドインフラストラクチャ\nこのコードの出力')
  })

  it('leaves Korean words alone', () => {
    expect(fixKoreanParticle('翻訳: 한국어의 문서, 日本語').replaced).toBe(0)
  })
})

describe('simplified characters in Traditional Chinese (P3-63)', () => {
  it('counts simplified-only characters the source does not have', () => {
    expect(simplifiedLeftovers('您可以透過執行該目標的运行配置來執行。这些', 'Run the configuration.')).toBe(2)
    expect(simplifiedLeftovers('執行配置與這些設定', 'Run it.')).toBe(0)
    expect(simplifiedLeftovers('这', '这')).toBe(0)
  })

  it('rejects a zh-Hant translation with them, and only zh-Hant', () => {
    const source = 'Use the run configuration.\n\nThen run these.'
    const translated = '使用运行配置。\n\n然後执行这些。'
    expect(checkTranslation(translated, source, 'zh-Hant')).toEqual(['simplified Chinese characters 2'])
    expect(checkTranslation(translated, source, 'zh-Hans')).toEqual([])
    expect(checkTranslation('使用運行配置。\n\n然後執行這些。', source, 'zh-Hant')).toEqual([])
  })

  it('allows one, which may be a quote', () => {
    expect(checkTranslation('使用運行配置。這是“运”字。', 'Use the run configuration.', 'zh-Hant')).toEqual([])
  })
})

describe('the zh-TW glossary (P3-63)', () => {
  const [, tw] = JSON.parse(readFileSync('tools/pipeline/terminology.json', 'utf8'))

  it('is written in traditional characters', () => {
    const simplified = Object.entries(tw)
      .filter(([, term]) => simplifiedLeftovers(String(term), '') > 0)
      .map(([en, term]) => `${en} => ${term}`)
    expect(simplified).toEqual([])
    expect(tw['run configuration']).toBe('運行配置')
  })
})
