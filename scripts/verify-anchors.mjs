/**
 * Post-build crawl: links in page content (<main>) to a section of a page,
 * `typecasts#smart-casts`, must find an element with that id on the target
 * page. A missing one sends the reader to the top of the page instead.
 *
 * Some such links are broken upstream too, or wait on a fix of their own, so
 * this gate fails only when the count rises above BASELINE: lower it whenever
 * a fix brings the count down. Links to a page that does not exist are
 * verify-internal-links' concern and are skipped here.
 *
 * Run after docs:build (wired into docs:verify). DIST_DIR overrides the
 * directory and ANCHOR_BASELINE the baseline (tests).
 */
import { existsSync } from 'node:fs'
import { readdir, readFile } from 'node:fs/promises'
import { dirname, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

// The 4 links to /spring-ai/api/mcp/mcp-client-boot-starter-docs#mcp-modern-re-exposed-tools
// (P3-65). The sync to Spring AI 2.1.1 removes that page (P2-104): lower to 0 then.
const BASELINE = 4

/**
 * Links broken on the official site too: the upstream source points at a
 * section it does not have (checked against Spring AI v2.1.0, P3-65, and the
 * other official sites on 2026-12-22, P3-67). Keys are the links as the build
 * writes them (lower case, - for _). Not counted, in every language; one that
 * works again is reported, so the entry can go.
 */
const KNOWN_UPSTREAM = new Map([
  ["/spring-ai/api/chatclient#entityparamspec", "the heading's id is _reliability_switches_entityparamspec"],
  ["/spring-ai/api/chat/groq-chat#low-level-api", "<<low-level-api>>: the page has no such section"],
  ["/spring-ai/api/chat/openai-chat#low-level-api", "<<low-level-api>>: the page has no such section"],
  ["/spring-ai/api/prompt#stringtemplate", "<<StringTemplate>>: the page has no such section"],
  ["/spring-ai/api/tools#tool-search-tool", "the section moved to api/tools/tool-search-tool"],
  ["/spring-ai/upgrade-notes#upgrading-to-2-0-0-m5", "the notes have no 2.0.0-M5 section"],
  ["/spring-ai/upgrade-notes#run-all-m3-migrations", "<<run-all-m3-migrations>>: the notes have no such section"],
  // xref:…#_sse_webmvc_server[…] _(deprecated…)_: Asciidoctor reads the two _ as emphasis
  ["/spring-ai/api/mcp/mcp-stdio-sse-server-boot-starter-docs#sse-webmvc-server", "Asciidoctor turns #_sse… into emphasis"],
  ["/spring-ai/api/mcp/mcp-stdio-sse-server-boot-starter-docs#sse-webflux-server", "Asciidoctor turns #_sse… into emphasis"],
  // Links to kotlinlang.org, insert-koin.io and coil-kt.github.io by their full
  // address, which the site rewrites to its own pages
  ["/kotlin/releases#release-details", "the page has no such section"],
  ["/kotlin/maven#create-jar-file", "the page has no such section"],
  ["/kotlin/js-project-setup#support-for-es2015-features", "the page has no such section"],
  ["/kotlin/coroutines-basics#structured-concurrency", "the section is coroutine-scope-and-structured-concurrency"],
  ["/kotlin/kotlin-evolution-principles#language-and-tooling-releases", "the page has no such section"],
  ["/kmp/multiplatform-compatibility-guide#rename-of-android-target-to-androidtarget", "the section is android-target-rename"],
  ["/koin/reference/koin-core/definitions#defining-a-singleton", "the page has no such section"],
  ["/coil/getting_started#memory-cache", "the page has no such section"],
  ["/coil/getting_started#image-sampling", "the page has no such section"],
  ["/coil/faq#how-do-i-target-java-8", "the section is how-do-i-target-java-8-or-java-11"],
  // koog/prompts/index.md names the nodes; the sections are called otherwise (llm-request-node, ...)
  ["/koog/nodes-and-components#nodellmrequest", "the page has no such section"],
  ["/koog/nodes-and-components#nodellmsendtoolresult", "the page has no such section"],
  ["/koog/nodes-and-components#nodeappendprompt", "the page has no such section"],
])

/** /ja/spring-ai/x#y → /spring-ai/x#y */
const knownKey = (key) => key.replace(/^\/(?:ja|ko|zh-Hant)\//, "/")

const __dirname = dirname(fileURLToPath(import.meta.url))
const distDir = process.env.DIST_DIR
  ? resolve(process.env.DIST_DIR)
  : resolve(__dirname, '../docs/.vitepress/dist')
const baseline = process.env.ANCHOR_BASELINE ? Number(process.env.ANCHOR_BASELINE) : BASELINE

if (!existsSync(distDir)) {
  console.error(`verify-anchors: dist not found at ${distDir}. Run docs:build first.`)
  process.exit(1)
}

/** route (/ja/kotlin/typecasts, /kotlin/) → HTML file */
const pages = new Map()
for (const file of await listHtml(distDir)) {
  const rel = relative(distDir, file).replaceAll('\\', '/')
  pages.set('/' + rel.replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, ''), file)
}

const idCache = new Map()
async function idsOf(route) {
  if (!idCache.has(route)) {
    const html = await readFile(pages.get(route), 'utf8')
    idCache.set(route, new Set([...html.matchAll(/\sid="([^"]*)"/g)].map((m) => decodeEntities(m[1]))))
  }
  return idCache.get(route)
}

let checked = 0
const knownSeen = new Set()
/** @type {Map<string, Set<string>>} target route#hash → pages linking to it */
const broken = new Map()

for (const [route, file] of pages) {
  const html = await readFile(file, 'utf8')
  for (const [, rawHref] of mainContent(html).matchAll(/<a\s[^>]*?href="([^"]*#[^"]+)"/g)) {
    const href = decodeEntities(rawHref)
    if (/^[a-z][a-z0-9+.-]*:/i.test(href) || href.startsWith('//')) continue
    const at = href.indexOf('#')
    const target = resolveRoute(route, href.slice(0, at).split('?')[0])
    if (!pages.has(target)) continue
    const hash = safeDecode(href.slice(at + 1))
    checked++
    if ((await idsOf(target)).has(hash)) continue
    const key = `${target}#${hash}`
    if (KNOWN_UPSTREAM.has(knownKey(key))) {
      knownSeen.add(knownKey(key))
      continue
    }
    if (!broken.has(key)) broken.set(key, new Set())
    broken.get(key).add(route)
  }
}

// Counted once per linking page: a page linking to one section twice is one fix.
const links = [...broken.values()].reduce((sum, from) => sum + from.size, 0)
const summary = `${links} link(s) to ${broken.size} missing section(s), of ${checked} section link(s) in ${pages.size} pages (not counting ${knownSeen.size} broken upstream too)`
const fixedUpstream = [...KNOWN_UPSTREAM.keys()].filter((key) => !knownSeen.has(key))
if (fixedUpstream.length) console.log(`Broken upstream no more, remove from KNOWN_UPSTREAM: ${fixedUpstream.join(', ')}`)

if (links > baseline) {
  console.error(`Anchor verification failed: ${summary}; the baseline is ${baseline}.\n`)
  const ranked = [...broken.entries()].sort((a, b) => b[1].size - a[1].size)
  for (const [key, from] of ranked.slice(0, 80)) {
    console.error(`- ${key} (from ${from.size} page(s), e.g. ${[...from].slice(0, 3).join(', ')})`)
  }
  if (ranked.length > 80) console.error(`… and ${ranked.length - 80} more`)
  process.exit(1)
}

console.log(
  `Anchor verification passed: ${summary}` +
    (links < baseline ? ` — below the baseline of ${baseline}: lower BASELINE in scripts/verify-anchors.mjs.` : '.')
)

function resolveRoute(from, path) {
  if (!path) return from
  let target = path.startsWith('/') ? path : (from.endsWith('/') ? from : from.replace(/[^/]*$/, '')) + path
  const parts = []
  for (const part of target.split('/')) {
    if (part === '..') parts.pop()
    else if (part !== '.') parts.push(part)
  }
  target = parts.join('/').replace(/\.html$/, '').replace(/(^|\/)index$/, '$1')
  return target.startsWith('/') ? target : `/${target}`
}

/** The page's own content: VitePress puts it in <main>, the nav and footer are outside. */
function mainContent(html) {
  const start = html.indexOf('<main')
  const end = html.lastIndexOf('</main>')
  return start === -1 || end === -1 ? '' : html.slice(start, end)
}

function decodeEntities(text) {
  return text.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
}

function safeDecode(text) {
  try {
    return decodeURIComponent(text)
  } catch {
    return text
  }
}

async function listHtml(directory) {
  const entries = await readdir(directory, { withFileTypes: true })
  const nested = await Promise.all(
    entries.map(async (entry) => {
      const target = resolve(directory, entry.name)
      if (entry.isDirectory()) return entry.name === 'assets' ? [] : listHtml(target)
      return entry.isFile() && entry.name.endsWith('.html') ? [target] : []
    })
  )
  return nested.flat()
}
