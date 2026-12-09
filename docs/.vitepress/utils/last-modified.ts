/**
 * The "Edit page · Last modified" line under the title of a Writerside
 * article (P2-2): kotlinlang.org and ktor.io show the date its source last
 * changed upstream. The docs pipeline records those dates
 * (tools/pipeline/utils/last-modified.mjs); the build puts the page's on
 * its page data (config.mts) and component/PageEditInfo.vue shows it.
 */
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { SITE_LOCALES } from '../locales.config'
import { DEFAULT_LOCALE } from '../../../shared/locales'

/** What a page's data carries for the line */
export type UpstreamModified = {
  /** YYYY-MM-DD */
  date: string
  /** The date as the page's language writes it */
  text: string
}

/** Every repository's dates, keyed by page in the default locale (`ktor/server-routing.md`) */
export function readLastModified(dir: string): Record<string, string> {
  const dates: Record<string, string> = {}
  let files: string[] = []
  try {
    files = readdirSync(dir).filter((f) => f.endsWith('.json'))
  } catch {
    return dates
  }
  for (const file of files) Object.assign(dates, JSON.parse(readFileSync(join(dir, file), 'utf8')))
  return dates
}

/** A page's locale and its path in the default locale: `ja/kotlin/x.md` → ['ja', 'kotlin/x.md'] */
export function splitLocale(relativePath: string): [string, string] {
  const [first, ...rest] = relativePath.split('/')
  return SITE_LOCALES.includes(first) && first !== DEFAULT_LOCALE && rest.length > 0
    ? [first, rest.join('/')]
    : [DEFAULT_LOCALE, relativePath]
}

/** A YYYY-MM-DD date as a locale writes it in full: 2026年8月17日, 2026년 8월 17일 */
export function formatLastModified(date: string, locale: string): string {
  const [y, m, d] = date.split('-').map(Number)
  return new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, d)))
}

/** The line's data for a page, or undefined when it has no recorded date */
export function upstreamModifiedOf(relativePath: string, dates: Record<string, string>): UpstreamModified | undefined {
  const [locale, page] = splitLocale(relativePath)
  const date = dates[page]
  return date ? { date, text: formatLastModified(date, locale) } : undefined
}
