import { describe, expect, it } from 'vitest'
import {
  applySourceAnchors,
  pairHeadings,
  headingAnchor,
  listHeadings,
} from '../tools/pipeline/utils/heading-anchors.mjs'

describe('headingAnchor', () => {
  it.each([
    ['Declare strings', 'declare-strings'],
    ['Multi-dollar string interpolation', 'multi-dollar-string-interpolation'],
    ['Extract parts of a string', 'extract-parts-of-a-string'],
    ['Nullable values in string templates', 'nullable-values-in-string-templates'],
  ])('matches the upstream anchor for %s', (text, anchor) => {
    expect(headingAnchor(text)).toBe(anchor)
  })

  it('ignores inline markup the anchor never contained', () => {
    expect(headingAnchor('Use `is` and `!is` operators')).toBe('use-is-and-is-operators')
    expect(headingAnchor('**Bold** and [linked](page.md) words')).toBe('bold-and-linked-words')
  })

  it('has no anchor to offer for a heading without ASCII words', () => {
    expect(headingAnchor('交叉类型')).toBe('')
  })

  it('keeps an underscore inside a word as a separator, as kotlinlang.org does (P3-33)', () => {
    // kotlinlang.org/docs/whatsnew18.html#ability-to-not-generate-type-use-and-type-parameter-annotation-targets
    expect(headingAnchor('Ability to not generate TYPE_USE and TYPE_PARAMETER annotation targets')).toBe(
      'ability-to-not-generate-type-use-and-type-parameter-annotation-targets'
    )
    // kotlinlang.org/docs/whatsnew2220.html#deprecation-of-x86-64-apple-targets
    expect(headingAnchor('Deprecation of x86_64 Apple targets')).toBe('deprecation-of-x86-64-apple-targets')
    expect(headingAnchor('The `kotlin_version` property')).toBe('the-kotlin-version-property')
    // emphasis is still no part of it
    expect(headingAnchor('An _important_ and __strong__ note')).toBe('an-important-and-strong-note')
  })

  // Python-Markdown's toc slugify, as docs.koog.ai, coil-kt.github.io and sqldelight.github.io have them (P3-43)
  it.each([
    ["What you'll learn", 'what-youll-learn'], // docs.koog.ai/examples/Chess/
    ["How do I trace only specific parts of my agent's execution?", 'how-do-i-trace-only-specific-parts-of-my-agents-execution'],
    ['[0.13.0] - September 3, 2020', '0130-september-3-2020'], // coil changelog
    ['Upgrading to 2.0', 'upgrading-to-20'], // sqldelight upgrading-2.0
    ['Getting started with SQLDelight on Kotlin/JS', 'getting-started-with-sqldelight-on-kotlinjs'],
    ['`begin_transaction`', 'begin_transaction'], // sqldelight js_sqlite/custom_worker
  ])('gives an MkDocs heading the anchor MkDocs gives it: %s', (text, anchor) => {
    expect(headingAnchor(text, 'MKDocs')).toBe(anchor)
  })

  // github-slugger, as insert-koin.io (Docusaurus) has them: no hyphens joined (P3-14)
  it.each([
    ['4.2.2', '422'], // support/releases
    ["Classes you don't own", 'classes-you-dont-own'], // reference/koin-core/definitions
    ['Production & Tooling', 'production--tooling'], // intro
    ['Non-Android targets (JS / WASM / Native)', 'non-android-targets-js--wasm--native'], // koin-android/r8-proguard
    ['`@Singleton` / `@Single`', 'singleton--single'],
  ])('gives a Docusaurus heading the anchor Docusaurus gives it: %s', (text, anchor) => {
    expect(headingAnchor(text, 'Docusaurus')).toBe(anchor)
  })

  it('stamps the Docusaurus anchor on a translated Koin heading', () => {
    const { content } = applySourceAnchors('# 发布\n\n## 4.2.2', '# Releases\n\n## 4.2.2', { framework: 'Docusaurus' })
    expect(content.split('\n')[2]).toBe('## 4.2.2 {id="422"}')
  })

  it('stamps the MkDocs anchor on a translated MkDocs heading, and the Writerside one elsewhere', () => {
    const { content } = applySourceAnchors('# 象棋\n\n## 你将学到什么', "# Chess\n\n## What you'll learn", { framework: 'MKDocs' })
    expect(content.split('\n')[2]).toBe('## 你将学到什么 {id="what-youll-learn"}')
    const writerside = applySourceAnchors('# 升级\n\n## 升级到 2.0', '# Upgrade\n\n## Upgrading to 2.0', { framework: 'Writerside' })
    expect(writerside.content.split('\n')[2]).toBe('## 升级到 2.0 {id="upgrading-to-2-0"}')
    expect(headingAnchor('Upgrading to 2.0')).toBe('upgrading-to-2-0')
    expect(headingAnchor('`begin_transaction`', 'Writerside')).toBe('begin-transaction')
  })
})

describe('headings that end in braces of their own', () => {
  it.each([
    '-target {es5|es2015|es2020}',
    '-module-kind {umd|commonjs|amd|plain}',
    '-Xcompiler-plugin-order={plugin.before>plugin.after}',
  ])('keeps %s as heading text, not an attribute block', (heading) => {
    const [parsed] = listHeadings(`### ${heading}`)
    expect(parsed.text).toBe(heading)
    expect(parsed.attrs).toBeNull()
  })

  it('still recognises real attribute blocks', () => {
    const md = ['## One {id="one"}', '## Two {#two .wide}', "## Three {data-x='y'}"].join('\n')
    expect(listHeadings(md).map((h) => h.attrs)).toEqual(['id="one"', '#two .wide', "data-x='y'"])
  })

  it('anchors such a heading after its braces instead of inside them', () => {
    const source = '### -Xcompiler-plugin-order={plugin.before>plugin.after}\n\nConfigure the order.'
    const translated = '### -Xcompiler-plugin-order={plugin.before>plugin.after}\n\n配置运行顺序。'
    expect(applySourceAnchors(translated, source).content.split('\n')[0]).toBe(
      '### -Xcompiler-plugin-order={plugin.before>plugin.after} {id="xcompiler-plugin-order-plugin-before-plugin-after"}'
    )
  })
})

describe('listHeadings', () => {
  it('skips headings inside fenced code blocks', () => {
    const md = ['# Real', '', '```bash', '# not a heading', '```', '', '## Also real'].join('\n')
    expect(listHeadings(md).map((h) => h.text)).toEqual(['Real', 'Also real'])
  })

  it('is not fooled by a commented-out MkDocs snippet marker', () => {
    const md = ['# --8<-- [start:install]', '', '## Real heading', '', '# --8<-- [end:install]'].join('\n')
    expect(listHeadings(md).map((h) => h.text)).toEqual(['Real heading'])
  })

  it('keeps a shorter fence inside a longer one from ending the block', () => {
    const md = ['````md', '```kotlin', '# OpenAI', '```', '````', '', '## Real'].join('\n')
    expect(listHeadings(md).map((h) => h.text)).toEqual(['Real'])
  })

  it('treats an unterminated fence as swallowing the rest of the file', () => {
    // A closing fence carries no info string, so ```kotlin opens a nested-
    // looking block rather than closing the one above it.
    const md = ['```', '# not a heading', '```kotlin', '## also not a heading'].join('\n')
    expect(listHeadings(md)).toEqual([])
  })

  it('sees a fence indented under a nested list item', () => {
    // kmp/compose-resource-environment: `## Density` came after such a block.
    const md = ['1. Step', '    * Sub-step', '        ```kotlin', '        # comment', '        ```', '', '## Density'].join('\n')
    expect(listHeadings(md).map((h) => h.text)).toEqual(['Density'])
  })

  it('does not take inline code opening a line for a fence', () => {
    const md = ['```a``` and more', '', '## Real'].join('\n')
    expect(listHeadings(md).map((h) => h.text)).toEqual(['Real'])
  })

  it('separates a trailing attribute block from the text', () => {
    const [heading] = listHeadings('## Checks {id="is-and-is-operators"}')
    expect(heading.text).toBe('Checks')
    expect(heading.attrs).toBe('id="is-and-is-operators"')
  })
})

describe('applySourceAnchors', () => {
  const source = [
    '[//]: # (title: Strings)',
    '',
    '## Declare strings',
    '',
    'Text.',
    '',
    '### Multiline strings',
  ].join('\n')

  it('stamps the upstream anchor onto every translated heading', () => {
    const translated = ['# 字符串', '', '## 声明字符串', '', '文本。', '', '### 多行字符串'].join('\n')
    // The source title comment is not an ATX heading, so the translated H1 has
    // no counterpart and the documents would not pair — drop it for this case.
    const { content, added, drift } = applySourceAnchors(
      translated.replace('# 字符串\n\n', ''),
      source
    )

    expect(drift).toBeNull()
    expect(added).toBe(2)
    expect(content).toContain('## 声明字符串 {id="declare-strings"}')
    expect(content).toContain('### 多行字符串 {id="multiline-strings"}')
  })

  it('prefers the anchor the upstream author pinned by hand', () => {
    const { content } = applySourceAnchors(
      '## 使用 `is` 操作符',
      '## Checks with `is` {id="is-and-is-operators"}'
    )
    expect(content).toBe('## 使用 `is` 操作符 {id="is-and-is-operators"}')
  })

  it('leaves a heading that already carries an id alone', () => {
    const { content, added } = applySourceAnchors(
      '## 声明字符串 {id="kept"}',
      '## Declare strings'
    )
    expect(added).toBe(0)
    expect(content).toBe('## 声明字符串 {id="kept"}')
  })

  it('merges the id into an existing attribute block', () => {
    const { content } = applySourceAnchors(
      '## 声明字符串 {style="note"}',
      '## Declare strings'
    )
    expect(content).toBe('## 声明字符串 {style="note" id="declare-strings"}')
  })

  it('gives a repeated anchor to the first heading only', () => {
    const { content, added } = applySourceAnchors(
      '## 注解\n\n## 注解',
      '## Annotations\n\n## Annotations'
    )
    expect(added).toBe(1)
    expect(content).toBe('## 注解 {id="annotations"}\n\n## 注解')
  })

  it('does not reuse an id the translation already pins', () => {
    const { added } = applySourceAnchors(
      '## 甲 {id="annotations"}\n\n## 乙',
      '## Something\n\n## Annotations'
    )
    expect(added).toBe(0)
  })

  it('leaves the H1 alone so the page title stays clean', () => {
    const { content, added } = applySourceAnchors('# 概览\n\n## 用法', '# Overview\n\n## Usage')
    expect(added).toBe(1)
    expect(content).toBe('# 概览\n\n## 用法 {id="usage"}')
  })

  it('leaves the anchor the page title will claim', () => {
    // The pipeline renders `[//]: # (title: Sequence)` as an H1, so `sequence`
    // is taken before any heading is stamped.
    const { added } = applySourceAnchors(
      '[//]: # (title: Sequence)\n\n### Sequence',
      '[//]: # (title: Sequence)\n\n### Sequence'
    )
    expect(added).toBe(0)
  })

  it('refuses to guess when the documents disagree on structure', () => {
    // Heading levels repeat, so a dropped heading cannot be located by level
    // alone — pairing on anyway would shift every anchor after it.
    const extra = applySourceAnchors('## 一\n\n## 二', '## One')
    expect(extra).toMatchObject({ added: 0, unpaired: 2 })
    expect(extra.drift).toMatch(/heading count differs/)
    expect(applySourceAnchors('### 一', '## One').drift).toMatch(/heading level differs/)
  })
})

describe('pairing headings when the translation dropped one', () => {
  const pairOf = (source: string[], translated: string[]) => {
    const heading = (line: string) => listHeadings(line)[0]
    const { pairs } = pairHeadings(source.map(heading), translated.map(heading))
    return translated.map((_, i) => pairs.get(i)?.text ?? null)
  }

  it('pairs everything around a dropped heading whose level gives it away', () => {
    // kotlin/whatsnew1430: the translation has no "Serialization updates".
    expect(
      pairOf(
        ['## Standard library', '### Char conversions', '## Serialization updates', '### Inline classes', '### Unsigned types'],
        ['## 标准库', '### Char 转换', '### 内联类', '### 无符号类型']
      )
    ).toEqual(['Standard library', 'Char conversions', 'Inline classes', 'Unsigned types'])
  })

  it('leaves the headings it cannot place unpaired', () => {
    // kotlin/typecasts: upstream added "Intersection types" amid a run of H3s
    // after the page was translated. Any of them could be the missing one.
    expect(
      pairOf(
        ['## Smart casts', '### Control flow', '### Intersection types', '### Inline functions', '## Cast operators'],
        ['## 智能转换', '### 控制流', '### 内联函数', '## 转换操作符']
      )
    ).toEqual(['Smart casts', null, null, 'Cast operators'])
  })

  it('stops pairing where the Latin words of a heading disagree', () => {
    // By level alone the two walks would contradict each other on both headings.
    expect(
      pairOf(['## Kotlin/JVM', '## Kotlin/Native', '## Kotlin/JS'], ['## Kotlin/JVM 概览', '## Kotlin/JS'])
    ).toEqual(['Kotlin/JVM', 'Kotlin/JS'])
  })

  it('stamps the headings it could pair', () => {
    // kotlin/whatsnew21: the translation opens without the first two sections.
    const { content, added, unpaired, drift } = applySourceAnchors(
      '### 守卫条件\n\n### 非局部 break',
      '## IDE support\n\n## Language\n\n### Guard conditions\n\n### Non-local break'
    )
    expect(content).toBe('### 守卫条件 {id="guard-conditions"}\n\n### 非局部 break {id="non-local-break"}')
    expect({ added, unpaired }).toEqual({ added: 2, unpaired: 0 })
    expect(drift).toMatch(/heading count differs \(source 4, translation 2\)/)
  })
})
