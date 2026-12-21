import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'
import { createMarkdownRenderer, type MarkdownRenderer } from 'vitepress'
import { parse } from 'vue/compiler-sfc'
import { registerMarkdownPlugins } from '../docs/.vitepress/config/markdown.config'
import { copyHiddenFiles, hiddenFilesOf } from '../tools/pipeline/utils/hidden-files.mjs'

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
    let blocks = 0
    for (const lang of ['', 'ja/', 'ko/', 'zh-Hant/']) {
      for (const page of ['kotlin-tour-hello-world', 'kotlin-tour-collections', 'kotlin-tour-intermediate-scope-functions']) {
        const relativePath = `${lang}kotlin/${page}.md`
        const source = readFileSync(`docs/${relativePath}`, 'utf8')
        const html = await render(source, relativePath)
        const count = source.match(/kotlin-target-platform="exercise"/g)!.length
        expect(html.match(/data-target-platform="junit"/g)?.length, relativePath).toBe(count)
        expect(hiddenFiles(html).length, relativePath).toBeGreaterThanOrEqual(count * 2)
        blocks += count
      }
    }
    expect(blocks).toBeGreaterThan(0)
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

describe('the sync pipeline (P1-13)', () => {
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
