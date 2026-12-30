import { mkdtempSync, mkdirSync, readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'
import { createMarkdownRenderer, type MarkdownRenderer } from 'vitepress'
import { parse } from 'vue/compiler-sfc'
import { registerMarkdownPlugins } from '../docs/.vitepress/config/markdown.config'
import { parseCodeBlockAttrs } from '../docs/.vitepress/utils/code-block-attrs'
import { unmetChecks, type ExerciseCheck } from '../shared/exercise-checks'
import { parseChecks, readExercise } from '../shared/exercise-files'
import { assertExercises, copyHiddenFiles, hiddenFilesOf } from '../tools/pipeline/utils/hidden-files.mjs'

// P1-13: kotlinlang.org runs the Kotlin tour's exercises as JUnit tests with
// test files the reader does not see, and tells what is still wrong. We ran
// them as plain programs: the attributes and the files were dropped.
let md: MarkdownRenderer

beforeAll(async () => {
  md = await createMarkdownRenderer('docs', {
    attrs: { leftDelimiter: '{', rightDelimiter: '}', allowedAttributes: [] },
    config: (md) => registerMarkdownPlugins(md),
  })
})

async function render(markdown: string, relativePath: string) {
  const lf = await md.renderAsync(markdown, { relativePath, cleanUrls: true })
  const crlf = await md.renderAsync(markdown.replace(/\r?\n/g, '\r\n'), { relativePath, cleanUrls: true })
  expect(crlf).toBe(lf)
  expect(parse(`<template><div>${lf}</div></template>`).errors).toEqual([])
  return lf
}

const exercise = (files: string) =>
  '```kotlin\nfun main() {\n    // Write your code here\n}\n```\n' +
  `{kotlin-runnable="true" kotlin-min-compiler-version="1.3" kotlin-target-platform="exercise" kotlin-hidden-files="${files}" id="x-exercise"}\n`

const decode = (s: string) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&')
const hiddenFiles = (html: string) =>
  [...html.matchAll(/<textarea class="ws-runnable__hidden-file" data-file="([^"]+)" hidden v-pre>([\s\S]*?)<\/textarea>/g)]
    .map(([, file, text]) => ({ file, text: decode(text) }))

const snippet = (file: string) => readFileSync(`docs/.vitepress/kotlin-snippets/${file}`, 'utf8').replace(/\r\n/g, '\n')

const snippetOrNull = (file: string) => existsSync(`docs/.vitepress/kotlin-snippets/${file}`) ? snippet(file) : null
const tourPages = (lang: string) => readdirSync(`docs/${lang}kotlin`).filter((file) => /^kotlin-tour-.*\.md$/.test(file))

describe('Kotlin tour exercises (P1-13)', () => {
  it('run as JUnit tests with their hidden files, as written', async () => {
    const html = await render(exercise('ExerciseUtils.kt,tour/basics/HelloWorldTest.kt'), 'kotlin/kotlin-tour-hello-world.md')
    expect(html).toMatch(/<div class="ws-runnable" data-min-compiler-version="1.3" data-target-platform="junit" id="x-exercise">/)
    expect(hiddenFiles(html)).toEqual([
      { file: 'ExerciseUtils.kt', text: snippet('ExerciseUtils.kt') },
      { file: 'tour/basics/HelloWorldTest.kt', text: snippet('tour/basics/HelloWorldTest.kt') },
    ])
    // The files stay out of the code the reader edits
    expect(html.match(/<code>[\s\S]*?<\/code>/)![0]).not.toContain('HelloWorldTest')
  })

  it('fail the build when a hidden file is missing', async () => {
    await expect(md.renderAsync(exercise('tour/NoSuchTest.kt'), { relativePath: 'kotlin/x.md' })).rejects.toThrow(/NoSuchTest\.kt/)
  })

  it('leave other runnable samples alone', async () => {
    const html = await render('```kotlin\nfun main() {}\n```\n{kotlin-runnable="true"}\n', 'kotlin/basic-syntax.md')
    expect(html).not.toContain('data-target-platform')
    expect(html).not.toContain('<textarea')
  })

  it('cover every exercise of the tour, in all languages', async () => {
    const perLanguage = new Set<number>()
    for (const lang of ['', 'ja/', 'ko/', 'zh-Hant/']) {
      let blocks = 0
      for (const page of tourPages(lang)) {
        const relativePath = `${lang}kotlin/${page}`
        const source = readFileSync(`docs/${relativePath}`, 'utf8')
        const html = await md.renderAsync(source, { relativePath, cleanUrls: true })
        const count = (pattern: RegExp, text = html) => text.match(pattern)?.length ?? 0
        const exercises = count(/kotlin-target-platform="exercise"/g, source)
        expect(count(/data-target-platform="junit"/g), relativePath).toBe(exercises)
        expect(hiddenFiles(html).length, relativePath).toBeGreaterThanOrEqual(exercises * 2)
        expect(count(/data-checks="/g), relativePath).toBe(count(/kotlin-checks-file=/g, source))
        // Answers and hints are not given away
        expect(count(/<details class="ws-code-collapse"/g), relativePath).toBeGreaterThanOrEqual(count(/solution="true"/g, source))
        expect(count(/<details class="ws-hint"/g), relativePath).toBe(count(/style="hint"/g, source))
        blocks += exercises
      }
      expect(blocks, lang).toBeGreaterThan(40)
      perLanguage.add(blocks)
    }
    expect(perLanguage.size).toBe(1)
  })

  it('accept the answers the tour gives', () => {
    let checked = 0
    for (const lang of ['', 'ja/', 'ko/', 'zh-Hant/']) {
      for (const page of tourPages(lang)) {
        const source = readFileSync(`docs/${lang}kotlin/${page}`, 'utf8').replace(/\r\n/g, '\n')
        let checks: ExerciseCheck[] = []
        for (const [, code, line] of source.matchAll(/```kotlin\n([\s\S]*?)\n```\n(\{.*\})/g)) {
          const attrs = parseCodeBlockAttrs(line)!
          if (attrs['kotlin-target-platform'] === 'exercise') checks = readExercise(attrs, snippetOrNull).checks
          if (attrs.solution !== 'true') continue
          expect(unmetChecks(checks, { source: code, errors: [], testsPassed: true }), `${lang}${page}#${attrs.id}`).toEqual([])
          checked += checks.length ? 1 : 0
        }
      }
    }
    expect(checked).toBeGreaterThan(150)
  })

  it('have every hidden file the pages name in the repository', () => {
    const named = new Set<string>()
    for (const lang of ['', 'ja/', 'ko/', 'zh-Hant/']) {
      for (const page of ['hello-world', 'basic-types', 'collections', 'control-flow', 'functions', 'classes', 'null-safety']) {
        hiddenFilesOf(readFileSync(`docs/${lang}kotlin/kotlin-tour-${page}.md`, 'utf8')).forEach((f: string) => named.add(f))
      }
    }
    expect(named.size).toBeGreaterThan(1)
    for (const file of named) expect(existsSync(`docs/.vitepress/kotlin-snippets/${file}`), file).toBe(true)
  })
})

const CHECKS = 'tour/basics/kotlin-tour-hello-world/exercise.checks.yaml'
const checked = (file = CHECKS) => '```kotlin\nfun main() {}\n```\n' +
  `{kotlin-target-platform="exercise" kotlin-hidden-files="ExerciseUtils.kt" kotlin-checks-file="${file}" id="x-exercise"}\n`

describe('exercises with a checks file', () => {
  it('run with the test it names, and carry the other checks', async () => {
    const html = await render(checked(), 'ja/kotlin/kotlin-tour-hello-world.md')
    expect(hiddenFiles(html).map((f) => f.file)).toEqual(['ExerciseUtils.kt', 'tour/basics/kotlin-tour-hello-world/HelloWorldTest.kt'])
    expect(html).toContain('data-target-platform="junit"')
    expect(html).toContain('data-checks-label="満たされていない要件があります"')
    const [check, ...rest] = JSON.parse(decode(html.match(/data-checks="([^"]*)"/)![1]))
    expect(rest).toEqual([])
    expect(check.type).toBe('source-matches')
    expect(check.message).toMatch(/^<p>.*<code>\$<\/code>.*<\/p>$/)
  })

  it('link to the pages of this site', async () => {
    const html = decode(await render(checked('tour/basics/kotlin-tour-control-flow/conditional-exercise-2.checks.yaml'), 'ko/kotlin/x.md'))
    expect(html).toContain('/ko/kotlin/kotlin-tour-control-flow#when')
    expect(html).not.toContain('kotlinlang.org/docs/kotlin-tour')
  })

  it('fold the answer and the hint', async () => {
    const html = await render('> Use `uppercase()`.\n{style="hint"}\n\n```kotlin\nfun main() {}\n```\n{solution="true" id="x-solution"}\n', 'zh-Hant/kotlin/x.md')
    expect(html).toMatch(/<details class="ws-hint"><summary>提示<\/summary>\s*<p>Use <code[^>]*>uppercase\(\)<\/code>\.<\/p>\s*<\/details>/)
    expect(html).toMatch(/<details class="ws-code-collapse" id="x-solution"><summary[^>]*>.*參考解答/)
    expect(html).not.toContain('ws-runnable')
  })

  it('fail the build on a form it does not know', async () => {
    const fail = (attrs: string) => expect(md.renderAsync(`\`\`\`kotlin\nfun main() {}\n\`\`\`\n{${attrs}}\n`, { relativePath: 'kotlin/x.md' })).rejects
    await fail('kotlin-target-platform="exercise" kotlin-hidden-files="ExerciseUtils.kt" kotlin-rules-file="x.yaml"').toThrow(/x\.md: unknown exercise attribute kotlin-rules-file/)
    await fail('kotlin-target-platform="exercise" kotlin-hidden-files="ExerciseUtils.kt"').toThrow(/no test/)
    await fail('kotlin-target-platform="exercise" kotlin-checks-file="no.yaml"').toThrow(/no\.yaml is missing/)
    expect(() => parseChecks('checks:\n  - type: output-matches\n    value: x', 'a.yaml')).toThrow(/a\.yaml: unknown check type "output-matches"/)
    expect(() => parseChecks('checks:\n  - type: or', 'a.yaml')).toThrow(/has no checks/)
    expect(() => parseChecks('rules: []', 'a.yaml')).toThrow(/has no checks/)
  })
})

describe('unmetChecks, as on kotlinlang.org', () => {
  const pattern = { type: 'source-matches', value: '\\$[a-z]' }
  const undeclared = { type: 'not-and', checks: [
    { type: 'error-contains', value: "Unresolved reference 'Employee'" },
    { type: 'source-not-matches', value: '\\bclass\\s+Employee\\b' },
  ] }
  const error = "Unresolved reference 'Employee'."

  it('tells how to write the code once the test passes', () => {
    expect(unmetChecks([pattern], { source: 'println("Mary")', errors: [], testsPassed: true })).toEqual([pattern])
    expect(unmetChecks([pattern], { source: 'println("$name")', errors: [], testsPassed: true })).toEqual([])
  })

  it('leaves a failed test to its own message', () => {
    expect(unmetChecks([pattern], { source: 'println("Mary")', errors: [], testsPassed: false })).toEqual([])
  })

  it('explains a compiler error the exercise has a check for', () => {
    expect(unmetChecks([undeclared], { source: 'fun main() { Employee() }', errors: [error], testsPassed: false })).toEqual([undeclared])
    expect(unmetChecks([undeclared], { source: 'class Employee', errors: [error], testsPassed: false })).toEqual([])
    expect(unmetChecks([undeclared], { source: 'fun main() {}', errors: [], testsPassed: true })).toEqual([])
  })

  it('leaves other compiler errors alone', () => {
    expect(unmetChecks([pattern], { source: 'println("Mary"', errors: ['Expecting )'], testsPassed: false })).toEqual([])
  })
})

describe('the sync pipeline (P1-13)', () => {
  it('copies the checks files and the tests they name, and stops on an exercise the site cannot run', async () => {
    const root = mkdtempSync(join(tmpdir(), 'exercises-'))
    const docs = join(root, 'docs'), snippets = join(root, 'snippets'), dest = join(root, 'out')
    mkdirSync(docs); mkdirSync(snippets)
    writeFileSync(join(snippets, 'Utils.kt'), 'u'); writeFileSync(join(snippets, 'ATest.kt'), 'a')
    writeFileSync(join(snippets, 'a.yaml'), 'checks:\n  - type: junit\n    value: ATest.kt\n')
    writeFileSync(join(docs, 'page.md'), '{kotlin-target-platform="exercise" kotlin-hidden-files="Utils.kt" kotlin-checks-file="a.yaml" id="one"}')
    await assertExercises(docs, snippets)
    expect(await copyHiddenFiles(docs, snippets, dest)).toEqual({ copied: ['ATest.kt', 'Utils.kt', 'a.yaml'], missing: [] })
    writeFileSync(join(snippets, 'a.yaml'), 'checks:\n  - type: magic\n    value: x\n')
    await expect(assertExercises(docs, snippets)).rejects.toThrow(/page\.md#one: a\.yaml: unknown check type "magic"/)
  })

  it('reads the hidden files a page names, once each', () => {
    expect(hiddenFilesOf('{kotlin-hidden-files="A.kt, tour/B.kt"}\n{kotlin-hidden-files="A.kt,tour/C.kt"}')).toEqual(['A.kt', 'tour/B.kt', 'tour/C.kt'])
    expect(hiddenFilesOf('no files')).toEqual([])
  })

  it('copies them from the snippets directory, keeping their paths', async () => {
    const root = mkdtempSync(join(tmpdir(), 'hidden-files-'))
    const docs = join(root, 'docs'), snippets = join(root, 'snippets'), dest = join(root, 'out')
    mkdirSync(join(snippets, 'tour'), { recursive: true }); mkdirSync(docs)
    writeFileSync(join(snippets, 'A.kt'), 'a'); writeFileSync(join(snippets, 'tour/B.kt'), 'b'); writeFileSync(join(snippets, 'Unused.kt'), 'u')
    writeFileSync(join(docs, 'page.md'), '{kotlin-hidden-files="A.kt,tour/B.kt,tour/Gone.kt"}')
    const { copied, missing } = await copyHiddenFiles(docs, snippets, dest)
    expect(copied).toEqual(['A.kt', 'tour/B.kt'])
    expect(missing).toEqual(['tour/Gone.kt'])
    expect(readFileSync(join(dest, 'tour/B.kt'), 'utf8')).toBe('b')
    expect(existsSync(join(dest, 'Unused.kt'))).toBe(false)
  })
})
