import { beforeAll, describe, expect, it } from 'vitest'
import { createMarkdownRenderer, type MarkdownRenderer } from 'vitepress'
import { parse } from 'vue/compiler-sfc'
import { registerMarkdownPlugins } from '../docs/.vitepress/config/markdown.config'

// P2-70: Writerside reads a callout's {style="…"} line however it is spaced,
// e.g. `{ style = "note" }` in kotlin-tour-welcome and `{style ="note"}` in
// compose-compiler-migration-guide. The callout plugin parses it with the
// same parser as code block attributes. Renders LF and CRLF.
let md: MarkdownRenderer

beforeAll(async () => {
  md = await createMarkdownRenderer('docs', {
    attrs: { leftDelimiter: '{', rightDelimiter: '}', allowedAttributes: [] },
    config: (md) => registerMarkdownPlugins(md),
  })
})

async function render(markdown: string, relativePath = 'kotlin/page.md') {
  const lf = await md.renderAsync(markdown, { relativePath, cleanUrls: true })
  const crlf = await md.renderAsync(markdown.replace(/\n/g, '\r\n'), { relativePath, cleanUrls: true })
  expect(crlf).toBe(lf)
  expect(parse(`<template><div>${lf}</div></template>`).errors).toEqual([])
  return lf
}

describe('Writerside callout style lines with spaces (P2-70)', () => {
  it.each([
    ['spaces on both sides and inside the braces', '{ style = "note" }'],
    ['a space before =', '{style ="note"}'],
    ['a space after =', '{style= "note"}'],
    ['single quotes', "{style='note'}"],
    ['type instead of style', '{type ="note"}'],
  ])('reads %s', async (_name, line) => {
    const html = await render(`> Some text.\n${line}\n\nAfter.`)
    expect(html).toContain('ws-callout--note')
    expect(html).not.toContain('ws-callout--tip')
    expect(html).not.toMatch(/style\s*=|type\s*=/)
    expect(html).toContain('<p>After.</p>')
  })

  it('reads a spaced style line that is the last line of the blockquote', async () => {
    const html = await render('> Some text.\n>\n> { style = "warning" }\n\nAfter.')
    expect(html).toContain('ws-callout--warning')
    expect(html).not.toContain('style =')
  })

  it('reads a spaced style line after a blank line', async () => {
    const html = await render('> Some text.\n\n{ style = "note" }\n\nAfter.')
    expect(html).toContain('ws-callout--note')
  })

  it('keeps an id written with spaces', async () => {
    const html = await render('> Some text.\n{ style = "note" id = "my-note" }')
    expect(html).toContain('<div id="my-note" class="ws-callout ws-callout--note')
  })
})
