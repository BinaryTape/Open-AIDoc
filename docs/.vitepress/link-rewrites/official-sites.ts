/**
 * Upstream docs link some pages by their full address on the official site
 * (`https://kotlinlang.org/docs/multiplatform/quickstart.html`). There they
 * are links within the site; here they would leave for the English page,
 * though this site has the page in the reader's language (P3-52). Point them
 * at it, and leave the address alone for a page this site does not have
 * (API reference, release pages, …).
 */
import { localDocExists, localizedDocRoute, splitHref } from './link-rewrite-utils'

interface OfficialSite {
  /** Captures the page's path on the official site. */
  pattern: RegExp
  /** Doc types to look for the page in, in order. */
  docTypes: string[]
}

const OFFICIAL_SITES: OfficialSite[] = [
  { pattern: /^https?:\/\/kotlinlang\.org\/docs\/multiplatform\/([\w.-]+)\.html$/, docTypes: ['kmp'] },
  // kotlinlang.org still answers the Multiplatform pages' old addresses
  // (/docs/multiplatform-x.html) by redirecting to /docs/multiplatform/.
  { pattern: /^https?:\/\/kotlinlang\.org\/docs\/([\w.-]+)\.html$/, docTypes: ['kotlin', 'kmp'] },
  { pattern: /^https?:\/\/ktor\.io\/docs\/([\w.-]+)\.html$/, docTypes: ['ktor'] },
  { pattern: /^https?:\/\/coil-kt\.github\.io\/coil\/([\w/.-]*?)\/?$/, docTypes: ['coil'] },
  { pattern: /^https?:\/\/docs\.koog\.ai\/([\w/.-]*?)\/?$/, docTypes: ['koog'] },
  { pattern: /^https?:\/\/insert-koin\.io\/docs\/([\w/.-]+?)\/?$/, docTypes: ['koin'] },
  { pattern: /^https?:\/\/docs\.spring\.io\/spring-ai\/reference\/([\w/.-]+)\.html$/, docTypes: ['spring-ai'] },
]

/** The local route for an official-site address, or undefined to keep it. */
export function officialSiteRoute(env: any, href: string): string | undefined {
  const { pathname, suffix } = splitHref(href)
  for (const { pattern, docTypes } of OFFICIAL_SITES) {
    const match = pattern.exec(pathname)
    if (!match) continue
    const docType = docTypes.find((type) => localDocExists(env, type, match[1]))
    return docType ? localizedDocRoute(env, docType, match[1], suffix) : undefined
  }
}
