import { readdir, readFile } from 'node:fs/promises'
import { resolve, relative } from 'node:path'
import { visibleUndefined } from './lib/visible-undefined.mjs'
import { strippedCode } from './lib/lean-modules.mjs'

const distDir = resolve('docs/.vitepress/dist')
const siteOrigin = 'https://openaidoc.org'
const errors = []

const criticalPages = new Map([
  ['index.html', `${siteOrigin}/`],
  ['kotlin/home.html', `${siteOrigin}/kotlin/home`],
  ['ktor/welcome.html', `${siteOrigin}/ktor/welcome`],
  ['kmp/get-started.html', `${siteOrigin}/kmp/get-started`],
  ['koog/index.html', `${siteOrigin}/koog/`],
  ['zh-Hant/index.html', `${siteOrigin}/zh-Hant/`],
  ['ja/index.html', `${siteOrigin}/ja/`],
  ['ko/index.html', `${siteOrigin}/ko/`]
])

const htmlFiles = await listFiles(distDir, '.html')
let renderedKoogDependency = false
for (const file of htmlFiles) {
  // POSIX separators, also on Windows: the checks below match paths like koog/…
  const relativeFile = relative(distDir, file).replaceAll('\\', '/')
  const html = await readFile(file, 'utf8')
  const bodyHtml = html.slice(html.indexOf('</head>') + '</head>'.length)

  if (isKoogOutput(relativeFile)) {
    assertNoRawMkDocsSyntax(bodyHtml, relativeFile)
    if (bodyHtml.includes('ai.koog:koog-agents')) renderedKoogDependency = true
  }

  if (bodyHtml.includes('<title>')) {
    errors.push(`${relativeFile}: contains an invalid <title> element in the page body`)
  }

  // Where the sync pipeline once wrote "undefined" for content it could not
  // find (an include, a link summary). Retranslate the page; do not edit it.
  const placeholders = visibleUndefined(html)
  if (placeholders > 0) errors.push(`${relativeFile}: shows "undefined" where content is missing (${placeholders})`)

  // Every code block of Mermaid source is inside a <MermaidDiagram>, which
  // draws it in the browser (P1-14)
  const mermaidSources = bodyHtml.split('class="language-mermaid').length - 1
  const mermaidDiagrams = bodyHtml.split('class="mermaid-diagram"').length - 1
  if (mermaidSources !== mermaidDiagrams) {
    errors.push(`${relativeFile}: ${mermaidSources} Mermaid code blocks but ${mermaidDiagrams} diagrams`)
  }

  // Every Kotlin tour exercise runs as JUnit tests and carries the test files
  // it runs with (P1-13); one without them would check nothing
  for (const [, inner] of bodyHtml.matchAll(/<div class="ws-runnable"[^>]*data-target-platform="junit"[^>]*>([\s\S]*?)<\/div>\n/g)) {
    if (!inner.includes('class="ws-runnable__hidden-file"')) {
      errors.push(`${relativeFile}: a JUnit exercise without hidden files`)
    }
  }

  // Writerside's <format> and <tooltip> are written as HTML (P2-71); left as
  // they are, the browser shows neither the style nor the definition
  const writersideTags = bodyHtml.match(/<(?:format|tooltip)[\s>]/g)?.length ?? 0
  if (writersideTags > 0) errors.push(`${relativeFile}: ${writersideTags} <format> or <tooltip> tags left on the page`)

  if (relativeFile !== '404.html') {
    // VitePress leaves the search box out of every page unless the top-level
    // themeConfig sets `search` (P2-102); the 404 page has no nav bar
    assertIncludes(bodyHtml, 'class="VPNavBarSearchButton"', `${relativeFile}: no search box in the nav bar`)
    assertIncludes(
      html,
      '<link rel="canonical"',
      `${relativeFile}: missing canonical URL`
    )
    assertIncludes(
      html,
      'hreflang="x-default"',
      `${relativeFile}: missing x-default language alternate`
    )
  }
}

if (!renderedKoogDependency) {
  errors.push('Koog pages: the quickstart dependency snippet was not rendered')
}

for (const [relativeFile, canonicalUrl] of criticalPages) {
  const file = resolve(distDir, relativeFile)
  let html = ''
  try {
    html = await readFile(file, 'utf8')
  } catch {
    errors.push(`${relativeFile}: critical route was not rendered`)
    continue
  }

  assertIncludes(
    html,
    `<link rel="canonical" href="${canonicalUrl}">`,
    `${relativeFile}: canonical URL does not match ${canonicalUrl}`
  )
  assertIncludes(
    html,
    'googletagmanager.com/gtag/js?id=G-HLCXSW4HH1',
    `${relativeFile}: Google Analytics loader is missing`
  )
  assertIncludes(
    html,
    '<meta name="description" content="',
    `${relativeFile}: meta description is missing`
  )
}

const robots = await readFile(resolve(distDir, 'robots.txt'), 'utf8')
assertIncludes(robots, 'User-agent: *', 'robots.txt: missing user-agent rule')
assertIncludes(robots, 'Allow: /', 'robots.txt: site is not explicitly crawlable')
assertIncludes(
  robots,
  `Sitemap: ${siteOrigin}/sitemap.xml`,
  'robots.txt: sitemap declaration is missing'
)

const sitemap = await readFile(resolve(distDir, 'sitemap.xml'), 'utf8')
const sitemapUrls = sitemap.match(/<loc>[^<]+<\/loc>/g) ?? []
if (sitemapUrls.length < 3000) {
  errors.push(`sitemap.xml: expected at least 3000 URLs, found ${sitemapUrls.length}`)
}
for (const canonicalUrl of criticalPages.values()) {
  assertIncludes(
    sitemap,
    `<loc>${canonicalUrl}</loc>`,
    `sitemap.xml: missing critical URL ${canonicalUrl}`
  )
}

// Lean page modules (first page load) must lose only the HTML of their static
// vnodes, never code (P0-10).
const leanModules = await listFiles(distDir, '.lean.js')
for (const file of leanModules) {
  const lean = await readFile(file, 'utf8')
  const full = await readFile(file.replace(/\.lean\.js$/, '.js'), 'utf8')
  for (const { name, full: inFull, lean: inLean } of strippedCode(full, lean)) {
    errors.push(`${relative(distDir, file).replaceAll('\\', '/')}: code stripped with the static HTML (${name}(…) called ${inFull} times in the full module, ${inLean} in the lean one)`)
  }
}

if (errors.length > 0) {
  console.error(`Site verification failed with ${errors.length} issue(s):`)
  for (const error of errors) console.error(`- ${error}`)
  process.exit(1)
}

console.log(
  `Site verification passed: ${htmlFiles.length} HTML pages, ` +
  `${sitemapUrls.length} sitemap URLs, ${leanModules.length} lean page modules, critical SEO metadata and GA present.`
)

function assertIncludes(value, expected, message) {
  if (!value.includes(expected)) errors.push(message)
}

function isKoogOutput(relativeFile) {
  return /^(?:(?:zh-Hant|ja|ko)\/)?koog\//.test(relativeFile) &&
    !relativeFile.includes('/snippets/')
}

function assertNoRawMkDocsSyntax(html, relativeFile) {
  const sentinels = [
    ['--8&lt;--', 'snippet include'],
    ['<p>!!!', 'admonition'],
    ['??? ', 'collapsible admonition'],
    ['???+ ', 'expanded collapsible admonition'],
    ['=== &quot;', 'content tab'],
  ]

  for (const [sentinel, label] of sentinels) {
    if (html.includes(sentinel)) {
      errors.push(`${relativeFile}: contains unrendered MkDocs ${label} syntax`)
    }
  }
}

async function listFiles(directory, extension) {
  const entries = await readdir(directory, { withFileTypes: true })
  const nested = await Promise.all(entries.map(async (entry) => {
    const target = resolve(directory, entry.name)
    if (entry.isDirectory()) return listFiles(target, extension)
    return entry.isFile() && entry.name.endsWith(extension) ? [target] : []
  }))
  return nested.flat()
}
