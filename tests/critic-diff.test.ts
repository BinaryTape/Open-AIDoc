import { readFileSync } from 'node:fs'
import { createHighlighter } from 'shiki'
import { describe, expect, it } from 'vitest'
import { kotlinDocsDark, kotlinDocsLight } from '../docs/.vitepress/plugins/shiki/kotlin-docs-themes'
import shikiRemoveDiffMarker from '../docs/.vitepress/plugins/shiki/shiki-remove-diff-marker'

// SQLDelight's "Upgrading to 2.0" (Material for MkDocs) shows a diff's + and -
// lines on green and red, and Critic marks as <ins>, <del> and <mark>; ours
// lost every colour when the code theme became kotlin-docs (P2-83)
const diff = JSON.parse(readFileSync('docs/.vitepress/plugins/shiki/shiki-mk-diff.json', 'utf8'))
const highlighter = await createHighlighter({ themes: [kotlinDocsLight, kotlinDocsDark], langs: [diff, 'kotlin'] })
const html = (code: string, lang: string) =>
  highlighter
    .codeToHtml(code, { lang, themes: { light: kotlinDocsLight, dark: kotlinDocsDark }, transformers: [shikiRemoveDiffMarker()] })
    .replace(/ style="[^"]*"/g, '')
const lines = (code: string, lang: string) => html(code, lang).split('\n').slice(0, -1)

describe('a diff and its Critic marks (P2-83)', () => {
  it('marks the + and - lines of a diff', () => {
    const [plain, deleted, inserted, separator] = lines(' plain\n-  old()\n+  new()\n---\n', 'diff')
    expect(plain).toMatch(/<span class="line"><span> plain<\/span><\/span>/)
    expect(deleted).toContain('<span class="line diff-del"><span>-</span>')
    expect(inserted).toContain('<span class="line diff-ins"><span>+</span>')
    expect(separator).toContain('<span class="line">')
  })

  it('takes out the Critic marks and marks what is between them', () => {
    const [migrate, deleted, inserted, changed] = lines(
      'Database.Schema.{++migrate++}{--WithCallbacks--}(\n-  {--}--}\n+  {++AfterVersion(3)++}\n  good INTEGER {==AS Boolean==}\n',
      'diff',
    )
    expect(migrate).toBe('<pre class="shiki shiki-themes kotlin-docs-light kotlin-docs-dark" tabindex="0"><code><span class="line"><span>Database.Schema.</span><span class="critic-ins">migrate</span><span class="critic-del">WithCallbacks</span><span>(</span></span>')
    expect(deleted).toBe('<span class="line diff-del"><span>-</span><span>  </span><span class="critic-del">}</span></span>')
    expect(inserted).toBe('<span class="line diff-ins"><span>+</span><span>  </span><span class="critic-ins">AfterVersion(3)</span></span>')
    expect(changed).toContain('<span class="critic-mark">AS Boolean</span>')
  })

  it('leaves other code alone', () => {
    const kotlin = html('println("Cars: ${++carsInGarage}")\n-1\n', 'kotlin')
    expect(kotlin).toContain('++')
    expect(kotlin).not.toMatch(/critic-|diff-/)
    // an empty line keeps its empty token
    expect(html('a\n\nb', 'text')).toContain('<span class="line"><span></span></span>')
  })

  it('colours them as Material does', () => {
    const css = readFileSync('docs/.vitepress/theme/style.css', 'utf8').replace(/\r\n/g, '\n')
    // the declarations of the rule for exactly these selectors
    const rule = (selector: string) => {
      const m = [...css.matchAll(/([^{}]+)\{([^}]*)\}/g)].find((r) => r[1].replace(/\/\*[\s\S]*?\*\//g, '').trim() === selector)
      expect(m, selector).toBeDefined()
      return m![2]
    }
    expect(rule('.vp-doc .shiki .diff-ins,\n.vp-doc .shiki .critic-ins')).toContain('background-color: rgba(11, 213, 112, 0.15)')
    expect(rule('.vp-doc .shiki .diff-del,\n.vp-doc .shiki .critic-del')).toContain('background-color: rgba(245, 80, 61, 0.15)')
    expect(rule('.vp-doc .shiki .critic-ins')).toContain('text-decoration: underline')
    expect(rule('.vp-doc .shiki .critic-del')).toContain('text-decoration: line-through')
    expect(rule('.vp-doc .shiki .critic-mark')).toContain('background-color: rgba(255, 255, 0, 0.5)')
  })
})
