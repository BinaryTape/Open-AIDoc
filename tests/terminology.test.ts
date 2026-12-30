import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

// Every zh-Hans and zh-Hant translation is given the whole glossary
// (translate.mjs, getTerminologyForLang).
const [zhHans, zhHant] = JSON.parse(readFileSync('tools/pipeline/terminology.json', 'utf8')) as Record<string, string>[]

describe('the glossary', () => {
  // A few translations had moved up one row: "dependency injection" was
  // "SQL 注入", and six zh-Hans pages said so; "injection" was "受限标识符"
  // (P3-31).
  it("gives a term its own translation, not the next term's (P3-31)", () => {
    expect(zhHans['dependency injection']).toBe('依赖注入')
    expect(zhHans['SQL injection']).toBe('SQL 注入')
    expect(zhHans['injection']).toBe('注入')
    expect(zhHant['performance']).toBe('效能')
    expect(zhHant['snapshot']).toBe('快照')
  })

  // Wrong for years, on some 200 pages (P1-17). "component" and "build" had
  // the same word, so "UI components" read "UI builds".
  it('gives the words that were wrong their meaning (P1-17)', () => {
    expect(zhHans).toMatchObject({
      variance: '型变',
      destructuring: '解构',
      literal: '字面量',
      'string literals': '字符串字面量',
      parameters: '形参',
      Enter: 'Enter 键',
      closure: '闭包',
      nullability: '可空性',
      'chat memory': '聊天记忆',
      frame: '帧（WebSocket、流式传输等的数据帧）',
    })
    expect(zhHant).toMatchObject({
      component: '元件',
      variance: '型變',
      tracing: '追蹤',
      closure: '閉包',
      script: '指令碼',
      introspection: '內省',
      'chat memory': '聊天記憶',
      frame: '訊框（WebSocket、串流等的資料訊框）',
    })
  })

  it('names the context where a term has more than one translation', () => {
    for (const terms of [zhHans, zhHant]) {
      for (const term of ['key', 'header', 'memory']) {
        expect(terms[term].split('；'), term).toHaveLength(2)
        expect(terms[term], term).toMatch(/^[^；]+（.+）；[^；]+（.+）$/)
      }
    }
  })

  it.each([
    ['component', 'build'],
    ['tracing', 'thread'],
    ['closure', 'closing tag'],
    ['project type', 'data type'],
    ['fork', 'branch'],
    ['frame', 'framework'],
  ])('has different words for "%s" and "%s"', (a, b) => {
    for (const terms of [zhHans, zhHant]) expect(terms[a]).not.toBe(terms[b])
  })

  it('has a translation for every term, and the same terms in both lists', () => {
    for (const terms of [zhHans, zhHant]) {
      expect(Object.entries(terms).filter(([, word]) => !word.trim())).toEqual([])
    }
    expect(Object.keys(zhHans)).toEqual(Object.keys(zhHant))
  })
})
