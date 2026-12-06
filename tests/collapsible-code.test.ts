import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { createMarkdownRenderer } from 'vitepress'
import { parse } from 'vue/compiler-sfc'
import { registerMarkdownPlugins } from '../docs/.vitepress/config/markdown.config'
import { parseCodeBlockAttrs } from '../docs/.vitepress/utils/code-block-attrs'
import { synopsis } from '../docs/.vitepress/plugins/markdown/writerside/markdown-it-ws-collapsible-code'

async function render(markdown: string) {
  const md = await createMarkdownRenderer('docs', {
    attrs: { leftDelimiter: '{', rightDelimiter: '}', allowedAttributes: [] },
    config: (md) => registerMarkdownPlugins(md),
  })
  return md.renderAsync(markdown, { relativePath: 'kotlin/kotlin-tour-basic-types.md', cleanUrls: true })
}

const block = (attrs: string, code = 'fun main() {\n    println("Hi")\n}') => `\`\`\`kotlin\n${code}\n\`\`\`\n${attrs}\n`

describe('parseCodeBlockAttrs', () => {
  it('reads the attributes of a {…} line', () => {
    expect(parseCodeBlockAttrs('{collapsible="true" collapsed-title="Example solution" id="x"}')).toEqual({
      collapsible: 'true', 'collapsed-title': 'Example solution', id: 'x',
    })
  })

  it('reads single-quoted values', () => {
    expect(parseCodeBlockAttrs(`{collapsible="true" collapsed-title='version.set("7.8.0")'}`)).toEqual({
      collapsible: 'true', 'collapsed-title': 'version.set("7.8.0")',
    })
  })

  it('keeps braces and spaces inside values', () => {
    expect(parseCodeBlockAttrs('{collapsed-title="fun f() { … }"}')).toEqual({ 'collapsed-title': 'fun f() { … }' })
  })

  it('returns null for anything else', () => {
    expect(parseCodeBlockAttrs('{ "json": 1 }')).toBeNull()
    expect(parseCodeBlockAttrs('Text {collapsible="true"}')).toBeNull()
  })
})

describe('synopsis', () => {
  const code = 'import x\n\n// Message.kt\nclass Message'
  it('uses the collapsed title, else line N, else the first line', () => {
    expect(synopsis(code, { 'collapsed-title': 'Example solution' })).toBe('Example solution')
    expect(synopsis(code, { 'collapsed-title-line-number': '3' })).toBe('// Message.kt')
    expect(synopsis('\n  // DemoApplication.kt\nclass App', {})).toBe('// DemoApplication.kt')
  })
})

describe('collapsible code blocks', () => {
  it('folds the example solution of an exercise', async () => {
    // Was shown in full right under the exercise.
    const html = await render(block('{initial-collapse-state="collapsed" collapsible="true" collapsed-title="参考解答" id="solution"}'))
    expect(html).toMatch(/^<details class="ws-code-collapse" id="solution"><summary class="ws-code-collapse__summary" v-pre><span class="ws-code-collapse__synopsis">参考解答<span class="ws-code-collapse__ending"> \{\.\.\.\}<\/span><\/span><\/summary><div class="language-kotlin/)
    expect(html).not.toContain(' open')
    expect(html).toContain('</div></details>')
  })

  it('starts folded unless the state is expanded, as Writerside and kotlinlang.org do', async () => {
    // A block with no state was open; kotlinlang.org folds it (kotlin/async-programming, P2-62).
    expect(await render(block('{collapsible="true"}'))).toMatch(/<details class="ws-code-collapse">/)
    expect(await render(block('{default-state="collapsed" collapsible="true"}'))).toMatch(/<details class="ws-code-collapse">/)
    expect(await render(block('{initial-collapse-state="expanded" collapsible="true"}'))).toMatch(/<details class="ws-code-collapse" open>/)
    expect(await render(block('{default-state="expanded" collapsible="true"}'))).toMatch(/<details class="ws-code-collapse" open>/)
  })

  it('escapes the summary and keeps Vue off it', async () => {
    const html = await render(block('{collapsible="true"}', 'val s = "{{ name }}" + "<b>"'))
    expect(html).toContain('<summary class="ws-code-collapse__summary" v-pre><span class="ws-code-collapse__synopsis">val s = &quot;{{ name }}&quot; + &quot;&lt;b&gt;&quot;<span class="ws-code-collapse__ending"> {...}</span></span></summary>')
    expect(parse(`<template><div>${html}</div></template>`).errors).toEqual([])
  })

  it('folds a code block in a list item', async () => {
    const html = await render(`1. Step:\n\n   ${block('{collapsible="true" initial-collapse-state="collapsed"}').replace(/\n(?!$)/g, '\n   ')}`)
    expect(html).toMatch(/<li>[\s\S]*<details class="ws-code-collapse">[\s\S]*<\/details>[\s\S]*<\/li>/)
  })

  it('reads a collapsed title holding braces', async () => {
    // Was cut at the first "}": the rest of the line, `.semantics(…)"}`, showed as a paragraph.
    const html = await render(block('{initial-collapse-state="collapsed" collapsible="true" collapsed-title=".clickable { count += 1 } .semantics(mergeDescendants = true)"}'))
    expect(html).toContain('ws-code-collapse__synopsis">.clickable { count += 1 } .semantics(mergeDescendants = true)<span class="ws-code-collapse__ending"> {...}</span></span></summary>')
    expect(html).not.toContain('<p>')
  })

  it('reads the attribute line after a blank line, as kotlinlang.org does', async () => {
    // Was shown as a paragraph: {initial-collapse-state="collapsed" …}.
    const html = await render(block('\n{initial-collapse-state="collapsed" collapsible="true" collapsed-title="InterTypography()"}'))
    expect(html).toMatch(/^<details class="ws-code-collapse"><summary[^>]*><span class="ws-code-collapse__synopsis">InterTypography\(\)<span class="ws-code-collapse__ending"> \{\.\.\.\}<\/span><\/span><\/summary>/)
    expect(html).not.toContain('<p>')
    // A brace line that is not attributes stays as it was (markdown-it-attrs reads it).
    const other = await render('```kotlin\nx\n```\n\n{ not attributes }\n')
    expect(other).not.toContain('<details')
    expect(other).toContain('<p not="" attributes=""></p>')
  })

  it('reads the attribute line after a closing fence that ends in spaces', async () => {
    // Was an empty <p kotlin-runnable="true" …></p>, and the sample did not run.
    for (const gap of ['', '\n']) {
      const html = await render(`\`\`\`kotlin\nx\n\`\`\`  \n${gap}{collapsible="true" collapsed-title="T"}\n`)
      expect(html).toMatch(/^<details class="ws-code-collapse"><summary[^>]*><span class="ws-code-collapse__synopsis">T<span class="ws-code-collapse__ending"> \{\.\.\.\}<\/span><\/span><\/summary>/)
      expect(html).not.toMatch(/<p[ >]/)
    }
  })

  it('keeps every attribute on the fence token, for runnable code later', async () => {
    const md = await createMarkdownRenderer('docs', { config: (md) => registerMarkdownPlugins(md) })
    const tokens = md.parse(block('{kotlin-runnable="true" kotlin-min-compiler-version="1.3" id="ex"}') + '\nText.\n', {
      relativePath: 'kotlin/kotlin-tour-basic-types.md',
    })
    const fence = tokens.find((t) => t.type === 'fence')!
    expect(fence.meta.wsAttrs).toEqual({ 'kotlin-runnable': 'true', 'kotlin-min-compiler-version': '1.3', id: 'ex' })
    expect(tokens.some((t) => t.type === 'html_block')).toBe(false)
  })

  it('leaves other code blocks as they were, attribute line dropped', async () => {
    const html = await render(block('{validate="false"}'))
    expect(html).not.toContain('<details')
    expect(html).not.toContain('validate')
    expect(html).toMatch(/^<div class="language-kotlin/)
  })
})

describe('collapsible code block layout', () => {
  // kotlinlang.org (kotlin/async-programming, serialization-custom-formats; 12-06): folded,
  // a 48px bar with the text 28px in and a dimmed " {...}"; open, no summary row, only the
  // 24px icon, centred on the block's left edge 12px from the top, in a 40 × 48 button (P2-62).
  const css = readFileSync('docs/.vitepress/styles/ws-code-collapse.css', 'utf8').replace(/\r\n/g, '\n')
  const rule = (selector: string) => {
    const at = css.indexOf(`\n${selector} {`)
    expect(at, selector).toBeGreaterThan(-1)
    return css.slice(at, css.indexOf('}', at))
  }

  it('draws the folded bar as kotlinlang.org does', () => {
    const summary = rule('.vp-doc .ws-code-collapse__summary')
    expect(summary).toContain('padding: 12px 16px 12px 28px;')
    expect(summary).toContain('line-height: 24px;')
    expect(summary).toContain('color: var(--vp-c-text-1);')
    expect(rule('.vp-doc .ws-code-collapse__ending')).toContain('color: var(--vp-c-text-3);')
  })

  it('cuts long text inside the summary, not the icon sticking out of it', () => {
    // The summary itself was overflow: hidden, which cut the folded icon in half.
    expect(rule('.vp-doc .ws-code-collapse__summary')).not.toContain('overflow')
    expect(rule('.vp-doc .ws-code-collapse__synopsis')).toMatch(/overflow: hidden;\s+white-space: nowrap;\s+text-overflow: ellipsis;/)
  })

  it('puts the icon on the left edge, also when open', () => {
    const icon = rule('.vp-doc .ws-code-collapse__summary::before')
    expect(icon).toMatch(/top: 12px;\s+left: -12px;\s+width: 24px;\s+height: 24px;/)
    const open = rule('.vp-doc .ws-code-collapse[open] > .ws-code-collapse__summary')
    expect(open).toMatch(/position: absolute;[\s\S]*top: 0;\s+left: -12px;\s+width: 40px;\s+height: 48px;/)
    expect(open).toContain('font-size: 0;')
    expect(rule('.vp-doc .ws-code-collapse[open] > .ws-code-collapse__summary::before')).toContain('left: 0;')
  })

  it('keeps the block inset with round corners on phones, so the icon is not cut off', () => {
    expect(rule('.vp-doc .ws-code-collapse')).toMatch(/margin: 16px 0;\s+border-radius: 8px;/)
    expect(css).not.toContain('@media')
  })
})
