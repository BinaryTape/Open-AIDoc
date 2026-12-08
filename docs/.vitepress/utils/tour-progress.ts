/**
 * The reader's progress through a group of pages, as kotlinlang.org keeps it
 * for the Kotlin tour (P2-4). A group is one the upstream tree marks
 * `progress-tracking="true"`: its title in the sidebar counts the pages read
 * ("3/7"), each page read gets a check mark, and a `progress-aware` button that
 * links into the group turns into "Continue" or "Start over".
 *
 * A page is named by its path without the language (`kotlin/kotlin-tour-hello-world`),
 * so a page read in one language counts in the others. The pages read are kept
 * in localStorage, as kotlinlang.org keeps them (`wrs.progress-completed`).
 */
import { SITE_LOCALES } from '../locales.config'

export const PROGRESS_STORAGE_KEY = 'openaidoc.progress-completed'

export type ProgressState = 'start' | 'continue' | 'done'

/** `/ja/kotlin/kotlin-tour-hello-world.html#x` → `kotlin/kotlin-tour-hello-world` */
export function progressPageOfPath(path: string): string {
  const parts = path.split(/[?#]/)[0].replace(/\.html$/, '').split('/').filter(Boolean)
  if (parts.length && SITE_LOCALES.includes(parts[0])) parts.shift()
  return parts.join('/')
}

/** The pages read, from what localStorage holds (anything unreadable is no page) */
export function readCompleted(raw: string | null | undefined): Set<string> {
  try {
    const list = JSON.parse(raw ?? '[]')
    return new Set(Array.isArray(list) ? list.filter((id) => typeof id === 'string') : [])
  } catch {
    return new Set()
  }
}

export function writeCompleted(completed: Set<string>): string {
  return JSON.stringify([...completed])
}

/** The group a page is in, among the groups of the sidebar */
export function groupOf(page: string, groups: string[][]): string[] | undefined {
  return groups.find((pages) => pages.includes(page))
}

export function countRead(pages: string[], completed: Set<string>): number {
  return pages.filter((page) => completed.has(page)).length
}

/**
 * What a progress-aware button linking to `page` shows, as kotlinlang.org's:
 * "start" while no page of its group is read (the button as written), "continue"
 * to the first page not read, "done" once all are (it starts the group over).
 * Null for a page in no group.
 */
export function progressTarget(
  page: string,
  groups: string[][],
  completed: Set<string>,
): { state: ProgressState; page: string; group: string[] } | null {
  const group = groupOf(page, groups)
  if (!group || group.length === 0) return null
  const next = group.find((id) => !completed.has(id))
  if (next === undefined) return { state: 'done', page, group }
  if (group.some((id) => completed.has(id))) return { state: 'continue', page: next, group }
  return { state: 'start', page, group }
}
