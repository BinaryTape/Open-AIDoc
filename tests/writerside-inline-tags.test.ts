import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createMarkdownRenderer, type MarkdownRenderer } from 'vitepress'
import { registerMarkdownPlugins } from '../docs/.vitepress/config/markdown.config'
import { parseGlossary, syncGlossary } from '../tools/pipeline/utils/writerside-glossary.mjs'
import { CONTENT_LOCALES } from '../shared/locales'

const GLOSSARY = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE terms SYSTEM "https://resources.jetbrains.com/stardust/glossary.dtd">
<terms>
    <term name="query_string">
        A part of a URL that starts with
        the ? character &amp; assigns values.
    </term>
    <term name="classpath">Where the JVM looks for classes.</term>
</terms>`

describe('Writerside inline tags (P2-71)', () => {
  let md: MarkdownRenderer
  beforeAll(async () => {
    md = await createMarkdownRenderer('docs', { config: registerMarkdownPlugins })
  })
  const render = (source: string, relativePath = 'ktor/x.md') => md.renderAsync(source, { relativePath, path: relativePath } as any)

  it('writes <format> as <b> and <i>, in HTML and in Markdown', async () => {
    expect(await render('<p><format style="bold">Reality: yes.</format></p>', 'ja/kmp/kmp-for-ios.md')).toContain('<p><b>Reality: yes.</b></p>')
    expect(await render('This is <format style="italic">Content **Negotiation**</format>.')).toContain('<i>Content <strong>Negotiation</strong></i>.')
  })

  it('ends each tag as it began, one in the other and across HTML blocks', async () => {
    expect(await render('a <format style="bold">b <format style="italic">c</format> d</format>')).toContain('<b>b <i>c</i> d</b>')
    const html = await render('<div>\n<format style="bold">\n\ntext\n\n</format>\n</div>')
    expect(html).toContain('<b>')
    expect(html).toContain('</b>')
    expect(html).not.toContain('format>')
  })

  it('leaves another style, code and the pages of other frameworks alone', async () => {
    expect(await render('<format style="bold">a <format style="wavy">b</format></format>')).toContain('<b>a <format style="wavy">b</format></b>')
    expect(await render('`image/<format>`')).toContain('image/&lt;format&gt;')
    expect(await render('<format style="bold">a</format>', 'koog/x.md')).toContain('<format style="bold">a</format>')
  })

  it('shows the definition of a term in the language of the page', async () => {
    const messages = (lang: string) => JSON.parse(readFileSync(`docs/.vitepress/locales/${lang}.json`, 'utf8'))
    for (const lang of CONTENT_LOCALES) {
      const definition = messages(lang)['glossary.ktor.classpath']
      expect(definition).not.toBe(messages('en')['glossary.ktor.classpath'])
      const page = lang === 'zh-Hans' ? 'ktor/x.md' : `${lang}/ktor/x.md`
      expect(await render('from the <tooltip term="classpath">classpath</tooltip> with', page))
        .toContain(`<span class="ws-tooltip" title="${definition}">classpath</span>`)
    }
  })

  it('keeps the text of a term the glossary lacks, and says so', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(await render('a <tooltip term="nope">b</tooltip>')).toContain('a <span>b</span>')
    expect(warn).toHaveBeenCalledWith('[tooltip] ktor/x.md: no term "nope" in glossary.xml')
    warn.mockRestore()
  })
})

describe('the glossary of a clone', () => {
  let dir: string
  const cwd = process.cwd()
  const file = (lang: string) => join(dir, `docs/.vitepress/locales/${lang}.json`)
  const locale = (lang: string) => JSON.parse(readFileSync(file(lang), 'utf8'))
  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'glossary-'))
    mkdirSync(join(dir, 'docs/.vitepress/locales'), { recursive: true })
    mkdirSync(join(dir, 'clone/cfg'), { recursive: true })
    for (const lang of ['en', ...CONTENT_LOCALES]) writeFileSync(file(lang), JSON.stringify({ 'site.other': lang }))
    process.chdir(dir)
  })
  afterEach(() => {
    process.chdir(cwd)
    rmSync(dir, { recursive: true, force: true })
  })

  it('is read as text', async () => {
    expect(await parseGlossary(GLOSSARY)).toEqual({
      query_string: 'A part of a URL that starts with the ? character & assigns values.',
      classpath: 'Where the JVM looks for classes.',
    })
    expect(await parseGlossary('<terms/>')).toEqual({})
  })

  it('goes to the locale files, and keeps the translation of a term that did not change', async () => {
    writeFileSync(join(dir, 'clone/cfg/glossary.xml'), GLOSSARY)
    expect(await syncGlossary('clone', 'ktor')).toBe(2)
    expect(locale('ja')).toEqual({
      'site.other': 'ja',
      'glossary.ktor.query_string': 'A part of a URL that starts with the ? character & assigns values.',
      'glossary.ktor.classpath': 'Where the JVM looks for classes.',
    })

    writeFileSync(file('ja'), JSON.stringify({ ...locale('ja'), 'glossary.ktor.classpath': '訳', 'glossary.ktor.query_string': '訳' }))
    writeFileSync(join(dir, 'clone/cfg/glossary.xml'), GLOSSARY.replace('for classes', 'for user classes'))
    await syncGlossary('clone', 'ktor')
    expect(locale('ja')['glossary.ktor.classpath']).toBe('Where the JVM looks for user classes.')
    expect(locale('ja')['glossary.ktor.query_string']).toBe('訳')
  })

  it('is left out for a clone without one', async () => {
    expect(await syncGlossary('clone', 'kmp')).toBe(0)
    expect(locale('en')).toEqual({ 'site.other': 'en' })
  })
})
