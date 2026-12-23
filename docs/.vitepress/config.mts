import { defineConfig } from 'vitepress'
import { availableParallelism } from 'node:os'
import { resolve } from 'node:path'
import { readFileSync } from 'node:fs'

// ===== Configuration imports =====
import { generateAllLocales } from './config/locale.config'
import {
  registerMarkdownPlugins,
  markdownItMkLiquidCondition,
  shikiRemoveDiffMarker
} from './config/markdown.config'
import { applySeoMetadata } from './config/seo.config'
import { writeRedirectsFile } from './config/redirects.config'
import { vueCompilerOptions } from './config/vue-template.config'
import { generateSearchTheme } from './config/search.config'
import { NOSCRIPT_AOS } from './config/noscript.config'
import { WS_INLINE_TAGS } from './config/inline-tags.config'
import { docFrameworkClass } from './doc-frameworks'
import { readLastModified, upstreamModifiedOf } from './utils/last-modified'
import { docVersionOf, readKoinVersion } from './utils/doc-version'
import { kotlinDocsDark, kotlinDocsLight } from './plugins/shiki/kotlin-docs-themes'

// ===== Vite plugins =====
import liquidIncludePlugin from "./plugins/vite/vite-liquid-include"
import releaseSfcAstPlugin from "./plugins/vite/vite-release-sfc-ast"

// ===== Constants =====
const mkDiffGrammarPath = resolve(__dirname, './plugins/shiki/shiki-mk-diff.json')
const mkDiffGrammar = JSON.parse(readFileSync(mkDiffGrammarPath, 'utf-8'))
// Scopes Kotlin's and Groovy's punctuation and trailing-lambda calls the way Prism
// (kotlinlang.org, ktor.io) tells them apart, for the kotlin-docs themes (P2-8).
// When each Writerside page last changed upstream, recorded by the docs pipeline (P2-2)
const upstreamDates = readLastModified(resolve(__dirname, 'last-modified'))
const koinVersion = readKoinVersion(resolve(__dirname, 'variables'))
const kotlinDocsPunctuation = JSON.parse(readFileSync(resolve(__dirname, './plugins/shiki/shiki-kotlin-punctuation.json'), 'utf-8'))

/**
 * VitePress defaults to 64 concurrent SSR renders. On Cloudflare Pages
 * (2–4 vCPU, 8 GB) that keeps too many large pages in the heap and GC-thrashes.
 */
function resolveBuildConcurrency(): number {
  const fromEnv = Number(process.env.DOCS_BUILD_CONCURRENCY)
  if (Number.isFinite(fromEnv) && fromEnv > 0) return Math.floor(fromEnv)
  if (process.env.CF_PAGES === '1') return 4
  return Math.max(4, availableParallelism())
}

// ===== Main configuration =====
// https://vitepress.dev/reference/site-config
export default defineConfig({
  // Basic configuration
  cleanUrls: true,
  lastUpdated: false,
  // Localhost URLs are runnable examples, not public-site routes. All other
  // dead links remain build-breaking.
  ignoreDeadLinks: 'localhostLinks',
  // Koog's snippets are parts of pages (--8<--, expanded from these files by
  // plugins/vite/mkdocs-snippets.ts), not pages: its mkdocs.yml has
  // `exclude_docs: /snippets/`. So are SQLDelight's common/ files, which its
  // pages include ({% include 'common/…' %}, plugins/vite/vite-liquid-include):
  // sqldelight.github.io has no page of them (P3-44).
  srcExclude: ['koog/snippets/**', '*/koog/snippets/**', 'sqldelight/common/**', '*/sqldelight/common/**'],
  metaChunk: true,
  buildConcurrency: resolveBuildConcurrency(),
  // Default content locale is zh-Hans (root; no URL prefix). See shared/locales.ts.
  lang: 'zh-Hans',
  title: 'Open AIDoc',
  description: '开发者友好的多语言技术文档中心',
  sitemap: {
    hostname: 'https://openaidoc.org'
  },

  // Head configuration
  head: [
    ['link', { rel: 'icon', href: '/img/favicon.ico' }],
    ['script', { async: '', src: 'https://www.googletagmanager.com/gtag/js?id=G-HLCXSW4HH1' }],
    ['script', {}, `window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());
      gtag('config', 'G-HLCXSW4HH1');`
    ],
    NOSCRIPT_AOS
  ],

  // Vue template compiler (pages and theme components)
  vue: {
    template: {
      compilerOptions: vueCompilerOptions
    }
  },

  // Vite configuration
  vite: {
    resolve: {
      alias: [
        { find: '@', replacement: resolve(__dirname, '../.vitepress') },
        // The outline, with the primary labels of headings (P2-26)
        { find: /^.*\/VPDocOutlineItem\.vue$/, replacement: resolve(__dirname, 'theme/OutlineItem.vue') },
        // The outline's first item is the page's title, with no title above it (P2-38)
        { find: /^.*\/VPDocAsideOutline\.vue$/, replacement: resolve(__dirname, 'theme/AsideOutline.vue') }
      ]
    },
    plugins: [liquidIncludePlugin(), releaseSfcAstPlugin()],
    build: {
      // Gzipping ~8k page chunks just to print sizes is minutes on 2 vCPU CI.
      reportCompressedSize: false,
    },
  },

  // Global theme configuration
  themeConfig: {
    outline: [2, 3],
    // VitePress builds the search box in only if this is set here (P2-102)
    search: generateSearchTheme('zh-Hans'),
    logo: '/img/logo.png',
    socialLinks: [
      { icon: 'github', link: 'https://github.com/BinaryTape/Open-AIDoc' }
    ],
    footer: {
      copyright: 'Copyright © 2026 Open AIDoc.'
    },
  },

  // All locale configurations are now generated automatically
  locales: generateAllLocales(),

  transformPageData(pageData) {
    applySeoMetadata(pageData)
    // The page's framework on .Layout, for the styles that differ by it (P2-5)
    const frameworkClass = docFrameworkClass(pageData.relativePath)
    if (frameworkClass) {
      pageData.frontmatter.pageClass = [pageData.frontmatter.pageClass, frameworkClass].filter(Boolean).join(' ')
    }
    // The "Edit page · Last modified" line under the title, as on kotlinlang.org
    // and ktor.io (component/PageEditInfo.vue); it carries the edit link, so the
    // footer's goes (P2-2)
    const upstreamModified = upstreamModifiedOf(pageData.relativePath, upstreamDates)
    if (upstreamModified) {
      pageData.upstreamModified = upstreamModified
      pageData.frontmatter.editLink = false
    }
    // "Version: 4.2" above the title of a Koin page (component/DocVersion.vue, P2-91)
    const docVersion = docVersionOf(pageData.relativePath, koinVersion)
    if (docVersion) pageData.docVersion = docVersion
  },

  // Redirects for pages moved upstream (Cloudflare Pages' _redirects)
  buildEnd(siteConfig) {
    writeRedirectsFile(siteConfig.outDir, resolve(__dirname, 'redirects'))
  },

  // Markdown configuration
  markdown: {
    attrs: {
      leftDelimiter: '{',
      rightDelimiter: '}',
      allowedAttributes: []
    },
    component: {
      inlineTags: WS_INLINE_TAGS
    },
    // Code colours as on kotlinlang.org and ktor.io (P2-8). The injection grammar
    // is registered before Kotlin and Groovy load, so their grammars pick it up.
    theme: { light: kotlinDocsLight, dark: kotlinDocsDark },
    languages: [kotlinDocsPunctuation],
    preConfig: (md) => {
      md.use(markdownItMkLiquidCondition)
    },
    shikiSetup: (shiki) => {
      shiki.loadLanguage(mkDiffGrammar)
    },
    codeTransformers: [
      shikiRemoveDiffMarker()
    ],
    config: (md) => {
      registerMarkdownPlugins(md)
    },
  },
})
