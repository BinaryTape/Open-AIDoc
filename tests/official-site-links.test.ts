import MarkdownIt from 'markdown-it'
import { describe, expect, it } from 'vitest'
import { markdownItRewriteLinks } from '../docs/.vitepress/plugins/markdown/writerside/markdown-it-ws-inline-link'
import { multiplatformHref } from '../tools/pipeline/sync-strategies/strategy-kotlin.mjs'

// Upstream links some pages by their full official address; on the official
// site those are links within the site, so here they go to our page in the
// reader's language when we have it (P3-52). Runs against the pages in docs/.
const md = new MarkdownIt({ html: true })
markdownItRewriteLinks(md)
const render = (relativePath: string, source: string) => md.render(source, { relativePath })
const hrefs = (html: string) => [...html.matchAll(/href="([^"]+)"/g)].map((match) => match[1])

describe('official-site addresses at build time', () => {
  it('go to our page of another doc type, in the reader’s language', () => {
    expect(hrefs(render('kmp/multiplatform-plugin-releases.md',
      '[any Kotlin version](https://kotlinlang.org/docs/releases.html#release-details)')))
      .toEqual(['/kotlin/releases#release-details'])
    expect(hrefs(render('ja/kotlin/home.md',
      '[Quickstart](https://kotlinlang.org/docs/multiplatform/quickstart.html)')))
      .toEqual(['/ja/kmp/quickstart'])
    expect(hrefs(render('ko/kotlin/home.md', '[Ktor](https://ktor.io/docs/welcome.html)')))
      .toEqual(['/ko/ktor/welcome'])
  })

  it('go to our page from an HTML link, such as a home page card', () => {
    const card = '<div>\n  <a href="https://kotlinlang.org/docs/multiplatform/quickstart.html" summary="x">KMP</a>\n</div>\n'
    expect(hrefs(render('zh-Hant/kotlin/home.md', card))).toEqual(['/zh-Hant/kmp/quickstart'])
    expect(hrefs(render('kotlin/home.md', 'See <a href="https://ktor.io/docs/welcome.html">Ktor</a>.')))
      .toEqual(['/ktor/welcome'])
  })

  it('cover the other official sites, and kotlinlang.org’s old Multiplatform addresses', () => {
    const links = [
      'https://coil-kt.github.io/coil/upgrading_to_coil3/',
      'https://docs.koog.ai/quickstart/',
      'https://insert-koin.io/docs/reference/koin-core/definitions#defining-a-singleton',
      'https://kotlinlang.org/docs/multiplatform-dsl-reference.html',
    ].map((url, index) => `[${index}](${url})`).join(' ')
    expect(hrefs(render('kotlin/home.md', links))).toEqual([
      '/coil/upgrading_to_coil3',
      '/koog/quickstart',
      '/koin/reference/koin-core/definitions#defining-a-singleton',
      '/kmp/multiplatform-dsl-reference',
    ])
  })

  it('keep the address of a page we do not have, and of other sites', () => {
    const links = [
      'https://kotlinlang.org/api/latest/jvm/stdlib/',
      'https://kotlinlang.org/docs/no-such-page.html',
      'https://ktor.io/changelog/',
      'https://github.com/JetBrains/kotlin',
    ]
    expect(hrefs(render('kotlin/home.md', links.map((url) => `[x](${url})`).join(' ')))).toEqual(links)
  })
})

describe('Kotlin sidebar', () => {
  it('links a Multiplatform page we have to our page, and keeps the rest', () => {
    expect(multiplatformHref('https://kotlinlang.org/docs/multiplatform/multiplatform-dsl-reference.html'))
      .toBe('/kmp/multiplatform-dsl-reference')
    expect(multiplatformHref('https://kotlinlang.org/docs/multiplatform/no-such-page.html'))
      .toBe('https://kotlinlang.org/docs/multiplatform/no-such-page.html')
    expect(multiplatformHref('https://ktor.io/docs/welcome.html')).toBe('https://ktor.io/docs/welcome.html')
  })
})
