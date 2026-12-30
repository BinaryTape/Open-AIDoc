import { describe, expect, it } from 'vitest'
import { closeCodeSpans, repairFromSource, restoreCodeLines } from '../tools/pipeline/utils/source-repairs.mjs'

const fence = (lang: string, ...code: string[]) => ['```' + lang, ...code, '```'].join('\n')

describe('restoreCodeLines', () => {
  // ktor/server-ssl in ko, zh-Hans and zh-Hant, on every attempt
  const hocon = fence('shell', 'ssl {', '    keyAlias = sampleAlias', '}')
  const yaml = fence('yaml', 'ssl:', '    keyStore: keystore.jks', '    keyAlias: sampleAlias', '    enabledProtocols: ["TLSv1.2", "TLSv1.3"]')

  it('puts back YAML written in the HOCON style of the block before it', () => {
    const wrong = fence('yaml', 'ssl:', '    keyStore: keystore.jks', '    keyAlias = sampleAlias', '    enabledProtocols = ["TLSv1.2", "TLSv1.3"]')
    expect(restoreCodeLines(`설정:\n\n${hocon}\n\n${wrong}`, `Settings:\n\n${hocon}\n\n${yaml}`)).toEqual({
      content: `설정:\n\n${hocon}\n\n${yaml}`,
      repaired: 2,
    })
  })

  it('keeps the translated comments of the other lines, and the indentation', () => {
    const source = fence('kotlin', '// Create it', 'val a: String = "x"', 'run(a)')
    const translated = ['  ```kotlin', '  // 创建它', '  val a = "x"', '  run(a)', '  ```'].join('\n')
    expect(restoreCodeLines(translated, source).content).toBe(['  ```kotlin', '  // 创建它', '  val a: String = "x"', '  run(a)', '  ```'].join('\n'))
  })

  it('leaves a block it cannot put right for the checks to reject', () => {
    const source = fence('kotlin', 'val a: String = "Hello"', 'run(a)')
    for (const translated of [
      fence('kotlin', 'val a = "你好"', 'run(a)'), // the source's line would undo the text
      fence('kotlin', 'run(a)'), // a line dropped
      fence('java', 'val a = "Hello"', 'run(a)'),
      [source, source].join('\n\n'),
    ]) {
      expect(restoreCodeLines(translated, source)).toEqual({ content: translated, repaired: 0 })
    }
  })

  it('leaves text that may be translated alone', () => {
    const translated = fence('mermaid', '开始 --> B')
    expect(restoreCodeLines(translated, fence('mermaid', 'Start --> B')).repaired).toBe(0)
    const tabs = fence('text', 'Tab: agenda')
    expect(restoreCodeLines(tabs, fence('text', 'Tab: Schedule')).repaired).toBe(0)
  })

  it('leaves blocks that changed places alone', () => {
    const [a, b] = [fence('kotlin', 'a()'), fence('kotlin', 'b()')]
    expect(restoreCodeLines(`${b}\n\n${a}`, `${a}\n\n${b}`).repaired).toBe(0)
  })
})

describe('closeCodeSpans', () => {
  // koin multi-module in ja, zh-Hans and zh-Hant, on every attempt
  const source = 'Gradle modules (`:app`, `:feature:*`, `:core:*`). Composition (`includes()`) is explained.'

  it('closes the span that runs on into the text', () => {
    const translated = 'Gradle 模块（`:app`、`:feature:*`、`:core:*）的应用。组合（`includes()`）已说明。'
    expect(closeCodeSpans(`# 标题\n\n${translated}\n\n正文。`, source)).toEqual({
      content: '# 标题\n\nGradle 模块（`:app`、`:feature:*`、`:core:*`）的应用。组合（`includes()`）已说明。\n\n正文。',
      repaired: 1,
    })
  })

  it('closes one at the end of the paragraph', () => {
    expect(closeCodeSpans('使用 `includes() 组合。', source).content).toBe('使用 `includes()` 组合。')
  })

  it('leaves paired spans, unknown ones and code blocks alone', () => {
    for (const translated of ['使用 `:app 模块`。', '使用 `other 组合。', '使用 `:application 模块。', fence('kotlin', '// `:app 模块')]) {
      expect(closeCodeSpans(translated, source)).toEqual({ content: translated, repaired: 0 })
    }
  })
})

describe('repairFromSource', () => {
  it('does both and counts them', () => {
    const source = `Use \`a\`.\n\n${fence('yaml', 'x: 1')}`
    expect(repairFromSource(`使用 \`a。\n\n${fence('yaml', 'x = 1')}`, source)).toEqual({
      content: `使用 \`a\`。\n\n${fence('yaml', 'x: 1')}`,
      codeLines: 1,
      codeSpans: 1,
    })
  })
})
