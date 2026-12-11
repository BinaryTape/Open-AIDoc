import fs from 'node:fs'
import path from 'node:path'
import { CONTENT_LOCALES } from '../../../shared/locales'
import { toContentRelPath } from '../../../shared/content-paths'
import { NAV_ITEMS } from './nav.config'
import { docFramework } from '../doc-frameworks'

/**
 * Redirects for pages removed because upstream moved them.
 *
 * The docs pipeline records them per upstream repository in
 * docs/.vitepress/redirects/<repo>.json (tools/pipeline/utils/stale-pages.mjs),
 * as content paths: `{ "from": "kmp/amper.md", "to": "kmp/kotlin-toolchain.md" }`.
 * After the build they become Cloudflare Pages' _redirects, one rule per
 * locale. Cloudflare follows a redirect even where a page exists, so a rule
 * whose source page is built is left out, as is one whose target is not.
 */
export const REDIRECTS_DIR = 'docs/.vitepress/redirects'

// Cloudflare Pages reads at most 2,000 static redirects
const CLOUDFLARE_LIMIT = 2000

interface Redirect {
  from: string
  to: string
}

/** URL of a page: content path `koog/a2a/index.md` in `ja` → `/ja/koog/a2a/`. */
export function pageUrl(locale: string, contentPath: string): string {
  const [docType, ...rest] = contentPath.split('/')
  const rel = toContentRelPath(locale, docType, rest.join('/'))
  return '/' + rel.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '')
}

/**
 * `_redirects` lines for the redirects, in every locale.
 * @param isBuilt - Whether a page URL is a built page
 */
export function redirectRules(
  redirects: Redirect[],
  locales: readonly string[],
  isBuilt: (url: string) => boolean
): string[] {
  const rules = new Map<string, string>()
  for (const { from, to } of redirects) {
    for (const locale of locales) {
      const [source, target] = [pageUrl(locale, from), pageUrl(locale, to)]
      if (isBuilt(source) || !isBuilt(target)) continue
      rules.set(source, `${source} ${target} 301`)
    }
  }
  return [...rules.values()].sort()
}

/** Content path of a navigation link: `/kotlin/home` → `kotlin/home.md`, `/koog/` → `koog/index.md`. */
const contentPathOf = (link: string) => link.replace(/^\//, '').replace(/\/$/, '/index') + '.md'

/**
 * `_redirects` lines sending the root of a doc (`/kotlin/`, `/ja/ktor`) to
 * its entry page, the link of the navigation bar, as kotlinlang.org/docs/
 * does to home.html. A root with a page of its own (Koog, SQLDelight) is left
 * alone. 302: an entry page may change, and browsers keep a 301.
 * @param links - Navigation links, e.g. `/kotlin/home`
 */
export function entryRules(
  links: string[],
  locales: readonly string[],
  isBuilt: (url: string) => boolean
): string[] {
  const rules: string[] = []
  for (const link of links) {
    const docType = link.split('/')[1]
    for (const locale of locales) {
      const [root, target] = [pageUrl(locale, `${docType}/index.md`), pageUrl(locale, contentPathOf(link))]
      if (target === root || isBuilt(root) || !isBuilt(target)) continue
      rules.push(`${root} ${target} 302`, `${root.slice(0, -1)} ${target} 302`)
    }
  }
  return rules.sort()
}

/**
 * `_redirects` lines sending the lower-case address of a Writerside page
 * with capitals in its name to the page (P3-50): Writerside publishes every
 * topic in lower case, so ktor.io has faq.html for the topic FAQ, and links
 * copied from there reach `/ktor/faq`, while the page here is `/ktor/FAQ`.
 * @param urls - URLs of the built pages, e.g. `/ja/ktor/FAQ`
 */
export function lowerCaseRules(urls: string[]): string[] {
  const built = new Set(urls)
  const rules: string[] = []
  for (const url of urls) {
    // Only the page's own name: a locale such as zh-Hant stays as it is
    const cut = url.lastIndexOf('/') + 1
    const source = url.slice(0, cut) + url.slice(cut).toLowerCase()
    if (source === url || built.has(source) || docFramework(url.slice(1)) !== 'Writerside') continue
    rules.push(`${source} ${url} 301`)
  }
  return rules.sort()
}

/** URLs of the pages built in `outDir`: `ktor/FAQ.html` → `/ktor/FAQ`, `koog/index.html` → `/koog/`. */
function builtPages(outDir: string): string[] {
  return (fs.readdirSync(outDir, { recursive: true }) as string[])
    .map((file) => file.split(path.sep).join('/'))
    .filter((file) => file.endsWith('.html') && !file.startsWith('assets/'))
    .map((file) => '/' + file.replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, ''))
}

function readRedirects(dir: string): Redirect[] {
  if (!fs.existsSync(dir)) return []
  return fs.readdirSync(dir)
    .filter((file) => file.endsWith('.json'))
    .flatMap((file) => JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8')) as Redirect[])
}

/** Write `_redirects` into the build output (VitePress buildEnd). */
export function writeRedirectsFile(
  outDir: string,
  redirectsDir = REDIRECTS_DIR,
  navLinks = NAV_ITEMS.map((item) => item.link)
) {
  const isBuilt = (url: string) =>
    fs.existsSync(url.endsWith('/') ? path.join(outDir, url, 'index.html') : path.join(outDir, `${url}.html`))
  const rules = redirectRules(readRedirects(redirectsDir), CONTENT_LOCALES, isBuilt)
  const entries = entryRules(navLinks, CONTENT_LOCALES, isBuilt)
  const lowerCase = lowerCaseRules(builtPages(outDir))
  const count = rules.length + entries.length + lowerCase.length
  if (count > CLOUDFLARE_LIMIT) {
    console.warn(`_redirects: ${count} rules, Cloudflare Pages reads only the first ${CLOUDFLARE_LIMIT}.`)
  }

  const file = path.join(outDir, '_redirects')
  // Rules from docs/public/_redirects, if the site ever adds some by hand, come first.
  const existing = fs.existsSync(file) ? fs.readFileSync(file, 'utf8').trimEnd() : ''
  const generated = [
    rules.length > 0 ? `# Pages moved upstream (docs/.vitepress/redirects)\n${rules.join('\n')}` : '',
    entries.length > 0 ? `# Doc roots without a page, to their entry page (config/nav.config.ts)\n${entries.join('\n')}` : '',
    lowerCase.length > 0 ? `# Writerside pages by their lower-case address, as published upstream\n${lowerCase.join('\n')}` : '',
  ]
  const content = [existing, ...generated].filter(Boolean).join('\n\n')
  if (content) fs.writeFileSync(file, content + '\n')
}
