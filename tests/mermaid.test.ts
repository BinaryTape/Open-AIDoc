import fs from 'node:fs'
import { beforeAll, describe, expect, it } from 'vitest'
import { createMarkdownRenderer, type MarkdownRenderer } from 'vitepress'
import { parse } from 'vue/compiler-sfc'
import { registerMarkdownPlugins } from '../docs/.vitepress/config/markdown.config'

// P1-14: the official sites draw Mermaid diagrams; we showed their source.
// A ```mermaid block becomes a <MermaidDiagram> that draws it in the browser,
// with the code block inside as the fallback.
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

// Each <MermaidDiagram>'s decoded source
const diagrams = (html: string) =>
  [...html.matchAll(/<MermaidDiagram code="([^"]*)">/g)].map((m) => decodeURIComponent(m[1]))

describe('Mermaid diagrams (P1-14)', () => {
  it('pass their source to the component, with the code block as the fallback', async () => {
    const source = 'graph LR\n    a["{{ x }} <b>"] --输入--> b\n'
    const html = await render('```mermaid\n' + source + '```\n', 'koog/x.md')
    expect(diagrams(html)).toEqual([source])
    expect(html).toMatch(/<MermaidDiagram code="[^"]*"><div class="language-mermaid[\s\S]*<\/div><\/MermaidDiagram>/)
    // Nothing in the attribute for the template to read
    expect(html.match(/code="([^"]*)"/)![1]).not.toMatch(/[{}<>"]/)
  })

  it('leave other code blocks alone', async () => {
    const html = await render('```kotlin\nfun main() {}\n```\n\n```text\nmermaid\n```\n', 'kotlin/x.md')
    expect(html).not.toContain('MermaidDiagram')
  })

  it('draw every diagram of the real pages, in all languages', async () => {
    for (const lang of ['', 'ja/', 'ko/', 'zh-Hant/']) {
      for (const [page, count] of [['koog/nodes-and-components.md', 15], ['kotlin/native-arc-integration.md', 2], ['kmp/migrate-from-android.md', 2]] as const) {
        const relativePath = lang + page
        const html = await render(fs.readFileSync(`docs/${relativePath}`, 'utf8'), relativePath)
        const found = diagrams(html)
        expect(found.length, relativePath).toBe(count)
        expect(found.every((d) => /^(---|graph|flowchart|sequenceDiagram|stateDiagram|classDiagram)/m.test(d)), relativePath).toBe(true)
        // No source block left outside a diagram
        expect(html.split('class="language-mermaid').length - 1, relativePath).toBe(count)
      }
    }
  })
})
