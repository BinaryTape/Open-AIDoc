import fs from 'node:fs'
import { beforeAll, describe, expect, it } from 'vitest'
import { createMarkdownRenderer, type MarkdownRenderer } from 'vitepress'
import { parse } from 'vue/compiler-sfc'
import { registerMarkdownPlugins } from '../docs/.vitepress/config/markdown.config'

// P2-84: SQLDelight's IntelliJ plugin page (common/intellij_plugin.md, included
// by every dialect) has an empty <span> that JetBrains' mp-widget.js script
// fills with a "Get from Marketplace" button. We drop page scripts, so the
// button is rendered at build time as a link to the plugin's Marketplace page.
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

const BUTTON = '<a class="ws-button ws-button--rock no-icon" href="https://plugins.jetbrains.com/plugin/8191" target="_blank" rel="noreferrer">Get from Marketplace</a>'

describe('JetBrains Marketplace install button (P2-84)', () => {
  it.each(['', 'zh-Hant/', 'ja/', 'ko/'])('renders the button on %sSQLDelight intellij_plugin', async (lang) => {
    const path = `${lang}sqldelight/common/intellij_plugin.md`
    const html = await render(fs.readFileSync(`docs/${path}`, 'utf8'), path)
    expect(html).toContain(`<span id='intellij-plugin-button'>${BUTTON}</span>`)
    expect(html).not.toContain('<script')
    expect(html).not.toContain('MarketplaceWidget')
  })

  it('reads the plugin id and the placeholder from the script call', async () => {
    const html = await render([
      'Text.',
      '',
      '<div id="my-button"></div>',
      '',
      '<script>',
      '  MarketplaceWidget.setupMarketplaceWidget( "install" , 1234, \'#my-button\' );',
      '</script>',
    ].join('\n'), 'sqldelight/page.md')
    expect(html).toContain('<div id="my-button"><a class="ws-button ws-button--rock no-icon" href="https://plugins.jetbrains.com/plugin/1234"')
  })

  it('leaves a page without the widget call alone', async () => {
    const html = await render('<span id="intellij-plugin-button"></span>\n', 'sqldelight/page.md')
    expect(html).not.toContain('plugins.jetbrains.com')
  })
})
