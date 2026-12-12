import { beforeAll, describe, expect, it } from 'vitest'
import { createMarkdownRenderer, type MarkdownRenderer } from 'vitepress'
import { parse } from 'vue/compiler-sfc'
import { registerMarkdownPlugins } from '../docs/.vitepress/config/markdown.config'

// P2-94: Writerside keeps a callout's type when a line in it has no `>`
// (CommonMark "lazy continuation") or when a blank line separates the
// blockquote from its {style="…"}. Renders LF and CRLF, as in writerside-callouts.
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

// The HTML of the callout, from its opening tag to its closing </div>
const callout = (html: string) => {
  const start = html.indexOf('<div class="ws-callout')
  return start < 0 ? '' : html.slice(start, html.indexOf('</div>', start))
}

describe('Writerside callouts with a line without > (P2-94)', () => {
  it('keeps the line in the callout and the callout type', async () => {
    const html = await render('> Warning! Annotating an API.\nRead the reference page first.\n>\n{style="warning"}\n\nAfter.')
    expect(html).toContain('ws-callout--warning')
    expect(callout(html)).toContain('<p>Warning! Annotating an API.\nRead the reference page first.</p>')
    expect(html).not.toContain('{style')
    expect(html).toContain('<p>After.</p>')
  })

  it('keeps several such lines, and > lines after them', async () => {
    const html = await render('> One.\nTwo.\nThree.\n> Four.\n{style="note"}\n')
    expect(html).toContain('ws-callout--note')
    expect(callout(html)).toContain('<p>One.\nTwo.\nThree.\nFour.</p>')
  })

  it.each([
    ['a heading', '## Title', '<h2'],
    ['a list', '- item', '<ul>'],
    ['an ordered list', '1. item', '<ol>'],
    ['a code fence', '```kotlin\nval x = 1\n```', '<div class="language-kotlin'],
    ['an HTML block', '<p>HTML</p>', '<p>HTML</p>'],
  ])('ends the quote at %s, as CommonMark does', async (_, next, tag) => {
    const html = await render(`> Quote.\n${next}\n`)
    expect(callout(html)).toContain('Quote.')
    expect(callout(html)).not.toContain(tag)
    expect(html).toContain(tag)
  })

  it('ends the quote after a blank > line', async () => {
    const html = await render('> Quote.\n>\nNot quoted.\n')
    expect(callout(html)).not.toContain('Not quoted.')
    expect(html).toContain('<p>Not quoted.</p>')
  })

  it('does not continue a code block in the quote', async () => {
    const html = await render('> ```kotlin\n> val x = 1\n> ```\nNot quoted.\n{style="note"}\n')
    expect(callout(html)).toContain('val')
    expect(callout(html)).not.toContain('Not quoted.')
    expect(html).toContain('Not quoted.')
  })
})

describe('Writerside callouts with a blank line before the style (P2-94)', () => {
  it('takes the style after one blank line', async () => {
    const html = await render('> Experimental.\n>\n\n{style="warning"}\n\nAfter.')
    expect(html).toContain('ws-callout--warning')
    expect(html).not.toContain('{style')
    expect(html).toContain('<p>After.</p>')
  })

  it('leaves an attribute list without a callout style alone', async () => {
    const html = await render('> Quote.\n\n{id="x"}\n')
    expect(html).toContain('ws-callout--tip')
  })
})
