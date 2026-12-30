import { describe, expect, it } from 'vitest'
import { changedCodeBlocks, codeSkeleton, untranslatedSentences } from '../tools/pipeline/utils/code-check.mjs'
import { checkTranslation } from '../tools/pipeline/utils/translation-check.mjs'

const fence = (lang: string, code: string) => ['```' + lang, code, '```'].join('\n')

describe('checkTranslation, code a translation changed (P3-59)', () => {
  // kmp/multiplatform-connect-to-apis, zh-Hans lost `String =`
  it('rejects a declaration that lost part of itself', () => {
    const source = `Use the device name:\n\n${fence('kotlin', 'override val name: String = UIDevice.currentDevice().systemName()')}`
    const translated = `使用设备名称：\n\n${fence('kotlin', 'override val name: UIDevice.currentDevice().systemName()')}`
    expect(checkTranslation(translated, source, 'zh-Hans')).toEqual(['code block 1 (kotlin) changed'])
  })

  // kotlin/whatsnew21, ja and zh-Hant: the point of the sample is the $$
  it('rejects multi-dollar interpolation written with one dollar', () => {
    const source = fence('kotlin', 'val json = $$"""\n{ "$schema": "$${simpleName}" }\n"""')
    const translated = fence('kotlin', 'val json = $"""\n{ "$schema": "${simpleName}" }\n"""')
    expect(checkTranslation(translated, source, 'ja')).toEqual(['code block 1 (kotlin) changed'])
  })

  // ktor/server-ssl, ko: YAML written as HOCON, which does not parse
  it('rejects YAML in a Writerside code-block written in HOCON style', () => {
    const source = '<code-block lang="yaml" code="ktor:&#10;    security:&#10;        ssl:&#10;            keyAlias: sampleAlias"/>'
    const translated = '<code-block lang="yaml" code="ktor:&#10;    security:&#10;        ssl:&#10;            keyAlias = sampleAlias"/>'
    expect(checkTranslation(translated, source, 'ko')).toEqual(['code block 1 (yaml) changed'])
  })

  // kotlin/gradle-configure-project: the Kotlin and Groovy tabs swapped
  it('rejects two code blocks that swapped places', () => {
    const kts = fence('kotlin', 'kotlin {\n    jvmToolchain(17)\n}')
    const groovy = fence('groovy', "kotlin {\n    jvmToolchain 17\n}")
    expect(changedCodeBlocks(`${groovy}\n\n${kts}`, `${kts}\n\n${groovy}`)).toEqual([
      'code block 1 is groovy, not kotlin',
      'code block 2 is kotlin, not groovy',
    ])
  })

  // spring-ai google-genai/chat: rejected in every language, three times each
  it('accepts translated comments in a block marked with a file name or a language it does not know', () => {
    for (const lang of ['application.properties', 'application.yml', 'shellscript', 'promql']) {
      const source = fence(lang, '# Force the model to always call a function\nmode=ANY')
      expect(changedCodeBlocks(fence(lang, '# 强制模型始终调用函数\nmode=ANY'), source), lang).toEqual([])
      expect(changedCodeBlocks(fence(lang, '# 强制模型始终调用函数\nmode=NONE'), source), lang).toEqual([`code block 1 (${lang}) changed`])
    }
    expect(changedCodeBlocks(fence('cypher', '// 查询\nMATCH (n)'), fence('cypher', '// Query\nMATCH (n)'))).toEqual([])
  })

  // kotlin/delegated-properties, zh-Hans: "```class Resource"
  it('rejects a fence whose first line of code went into its language', () => {
    const source = fence('kotlin', 'class Resource\n\nval owner: Owner')
    expect(changedCodeBlocks(fence('class Resource', '\nval owner: Owner'), source)).toEqual(['code block 1 is class, not kotlin'])
  })

  // kotlin/scope-functions, ko: two println() lines dropped
  it('rejects a dropped line, and a dropped code block', () => {
    const source = fence('kotlin', 'val result = run { 1 }\nprintln(result)')
    expect(changedCodeBlocks(fence('kotlin', 'val result = run { 1 }'), source)).toEqual(['code block 1 (kotlin) changed'])
    expect(changedCodeBlocks('只有文字', source)).toEqual(['code blocks 0/1'])
  })
})

describe('checkTranslation, what a translation may change in code', () => {
  const pass = (translated: string, source: string) => expect(checkTranslation(translated, source, 'ja')).toEqual([])

  it('lets comments and the text of strings be translated', () => {
    pass(
      fence('kotlin', '// イベントハンドラーを作成\nval greeting = "こんにちは" /* 挨拶 */\nprintln(\'あ\')'),
      fence('kotlin', '// Create the event handler\nval greeting = "Hello" /* a greeting */\nprintln(\'a\')'),
    )
  })

  it('reads a Kotlin template holding strings of its own, and nested block comments', () => {
    pass(
      fence('kotlin', 'println("状態: ${if (on) "オン" else "オフ"}")\n/* 外側 /* 内側 */ まだコメント */\nval x = 1'),
      fence('kotlin', 'println("State: ${if (on) "on" else "off"}")\n/* outer /* inner */ still a comment */\nval x = 1'),
    )
  })

  it('lets shell comments and placeholders be translated', () => {
    pass(
      fence('bash', './gradlew :<共有モジュール名>:embedSwiftExportForXcode\n# または\n./gradlew build // または'),
      fence('bash', './gradlew :<Shared module name>:embedSwiftExportForXcode\n# or\n./gradlew build // OR'),
    )
  })

  it('lets XML comments and text be translated, and HTTP request names', () => {
    pass(
      fence('xml', '<dependency>\n    <!-- バージョンは <properties/> から -->\n    <name>名前</name>\n</dependency>'),
      fence('xml', '<dependency>\n    <!-- Uses the version from <properties/> -->\n    <name>Name</name>\n</dependency>'),
    )
    pass(fence('http', '### 投稿 "a"\nPOST http://localhost:8080/'), fence('http', '### Post "a"\nPOST http://localhost:8080/'))
  })

  it('leaves text, output and Mermaid blocks alone, and blocks that hold a sentence', () => {
    pass(fence('text', '結果: 42'), fence('text', 'Result: 42'))
    pass(fence('mermaid', 'graph LR\n  A[開始] --> B[終了]'), fence('mermaid', 'graph LR\n  A[Start] --> B[End]'))
    // sqldelight/upgrading-2.0 explains itself inside a diff block
    pass(
      fence('diff', '-implementation("a")\nAndroid だけのプロジェクトでは android-driver を使います：\n+implementation("b")'),
      fence('diff', '-implementation("a")\nFor pure Android projects, use the android driver and this artifact:\n+implementation("b")'),
    )
  })

  it('ignores whitespace and indentation', () => {
    expect(codeSkeleton('fun f() {\n    return 1\n}', 'kotlin')).toBe(codeSkeleton('fun f() {\n  return 1\n}', 'kotlin'))
  })
})

describe('checkTranslation, English left next to its translation (P3-62)', () => {
  // ktor/whats-new-340, zh-Hans
  const source = [
    'You can now access authentication providers directly from the client.',
    '',
    'To clear the token for a specific provider, use the `.clearToken()` function:',
    '',
    fence('kotlin', 'provider.clearToken()'),
  ].join('\n')

  it('rejects a source sentence kept as it is above its translation', () => {
    const translated = [
      '您现在可以直接从客户端访问身份验证提供程序。',
      '',
      'To clear the token for a specific provider, use the `.clearToken()` function:',
      '要清除特定提供程序的令牌，请使用 `.clearToken()` 函数：',
      '',
      fence('kotlin', 'provider.clearToken()'),
    ].join('\n')
    expect(checkTranslation(translated, source, 'zh-Hans')).toEqual([
      'English sentence kept: To clear the token for a specific provider, use the function:',
    ])
  })

  // kmp/whats-new-compose-110, zh-Hant: the same in a list
  it('also finds one in a list', () => {
    const src = '* You can safely remove the declaration to use the bundled version.\n* If you choose to keep a specific version declaration, that version will be used instead.'
    const translated = '* 您可以安全地移除該宣告。\n* If you choose to keep a specific version declaration, that version will be used instead.\n* 如果您選擇保留特定的版本宣告，則會使用該版本。'
    expect(untranslatedSentences(translated, src)).toEqual([
      'If you choose to keep a specific version declaration, that version will be used instead.',
    ])
  })

  // zh-Hant, both live until P1-20: the sentence is wrapped, or no translated
  // line stands right next to it
  it('finds a paragraph wrapped over several lines, or alone between blank lines', () => {
    const wrapped = '* If your project has any Git repository dependencies, specify the path to\n  the Podspec in the Podfile.\n\n  For example, declare it.'
    expect(untranslatedSentences(`對 Podfile 進行變更：\n\n${wrapped.replace('For example, declare it.', '例如，請宣告它。')}`, `Make changes:\n\n${wrapped}`)).toEqual([
      'If your project has any Git repository dependencies, specify the path to the Podspec in the Podfile.',
    ])
    const alone = 'To add the requirement to an API element, use the annotation:'
    expect(untranslatedSentences(`第一段。\n\n${alone}\n\n第二段。`, `One.\n\n${alone}\n\nTwo.`)).toEqual([alone])
  })

  it('leaves program output and error messages between translated paragraphs alone', () => {
    // koog/examples/VaccumAgent: an indented code block
    const output = '    Agent says: moved to the next cell and it is already clean.'
    expect(untranslatedSentences(`输出：\n\n${output}\n\n完成。`, `Output:\n\n${output}\n\nDone.`)).toEqual([])
    // ktor/client-create-new-application
    const message = "<emphasis>Suspend function 'get' should be called only from a coroutine or another suspend function</emphasis>."
    expect(untranslatedSentences(`错误：\n\n${message}\n\n修复它。`, `Error:\n\n${message}\n\nFix it.`)).toEqual([])
  })

  it('leaves English kept on purpose alone: a licence, a comment, a list of names', () => {
    const licence = 'Licensed under the Apache License, Version 2.0 (the "License");\nyou may not use this file except in compliance with the License.'
    expect(untranslatedSentences(`以下はライセンスです。\n\n${licence}`, `Here is the licence.\n\n${licence}`)).toEqual([])
    const comment = '<!-- There is a fixed start destination, the first screen a user usually sees. -->'
    expect(untranslatedSentences(`${comment}\n開始画面は固定です。`, `${comment}\nThe start screen is fixed.`)).toEqual([])
    const names = 'Used by NBC Sports Next, Escola Agil, Irth Solutions, Philips.'
    expect(untranslatedSentences(`${names}\n多くの企業が使っています。`, `${names}\nMany companies use it.`)).toEqual([])
  })

  it('stays fast on a very long line', () => {
    const line = `Prose ${'x'.repeat(50_000)}`
    const start = Date.now()
    untranslatedSentences(`${line}\n正文`, line)
    expect(Date.now() - start).toBeLessThan(1000)
  })
})
