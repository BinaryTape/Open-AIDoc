import { onMounted, onUnmounted } from 'vue'
import { onContentUpdated, useRoute, withBase } from 'vitepress'
import { useI18n } from '../utils/i18n-utils'
import {
  PROGRESS_STORAGE_KEY,
  countRead,
  progressPageOfPath,
  progressTarget,
  readCompleted,
  writeCompleted,
} from '../utils/tour-progress'
import '../styles/ws-progress.css'

/**
 * The reader's progress through the Kotlin tour and the other groups the
 * upstream tree tracks (utils/tour-progress.ts, P2-4), as on kotlinlang.org:
 *
 * - A page of such a group is read once its completion point (the heading
 *   marked `completion-point`, else the end of the text) is a tenth in view.
 * - The group's title counts the pages read (config/sidebar.config.ts puts
 *   the "0/7" there), and each page read gets a check mark.
 * - A `progress-aware` button that links into a group continues where the
 *   reader stopped, or starts the group over once it is all read.
 *
 * The progress is in the browser only, so the page is rendered without it and
 * updated once it is up: nothing here changes what hydration compares.
 */
export function useTourProgress() {
  const route = useRoute()
  const { t, locale } = useI18n()
  let observer: IntersectionObserver | undefined

  const load = () => {
    try {
      return readCompleted(localStorage.getItem(PROGRESS_STORAGE_KEY))
    } catch {
      return new Set<string>()
    }
  }
  const save = (completed: Set<string>) => {
    try {
      localStorage.setItem(PROGRESS_STORAGE_KEY, writeCompleted(completed))
    } catch {
      // Private mode, storage full: the progress is not kept, the page works
    }
  }

  const counters = () => [...document.querySelectorAll<HTMLElement>('.VPSidebar .ws-progress-counter[data-progress-pages]')]
  const groups = () => counters().map((el) => el.dataset.progressPages!.split(' ').filter(Boolean))

  // The sidebar of the language the reader is in links its pages under that language
  const hrefOf = (page: string) => withBase(`/${locale.value === 'zh-Hans' ? '' : locale.value + '/'}${page}`)

  function render() {
    const completed = load()
    const all = groups()
    for (const el of counters()) {
      const pages = el.dataset.progressPages!.split(' ').filter(Boolean)
      el.textContent = `${countRead(pages, completed)}/${pages.length}`
    }
    const tracked = new Set(all.flat())
    for (const link of document.querySelectorAll<HTMLAnchorElement>('.VPSidebar a[href]')) {
      const page = progressPageOfPath(new URL(link.href, location.href).pathname)
      if (tracked.has(page) && completed.has(page)) {
        link.dataset.progressRead = ''
        link.setAttribute('aria-description', t('progress.completed'))
      } else if ('progressRead' in link.dataset) {
        delete link.dataset.progressRead
        link.removeAttribute('aria-description')
      }
    }
    for (const button of document.querySelectorAll<HTMLAnchorElement>('.vp-doc a[progress-aware="true"]')) {
      button.dataset.progressHref ??= button.getAttribute('href') ?? ''
      button.dataset.progressLabel ??= button.textContent ?? ''
      const target = progressTarget(progressPageOfPath(button.dataset.progressHref), all, completed)
      button.dataset.progressState = target?.state ?? 'start'
      if (target?.state === 'continue') {
        button.setAttribute('href', hrefOf(target.page))
        button.textContent = button.getAttribute('progress-label') || t('progress.continue')
      } else {
        button.setAttribute('href', button.dataset.progressHref)
        button.textContent = target?.state === 'done' ? t('progress.start-over') : button.dataset.progressLabel
      }
      if (!button.dataset.progressBound) {
        button.dataset.progressBound = ''
        // Starting over forgets the group's pages, then follows the link
        button.addEventListener('click', () => {
          const now = progressTarget(progressPageOfPath(button.dataset.progressHref!), groups(), load())
          if (now?.state !== 'done') return
          const kept = load()
          for (const page of now.group) kept.delete(page)
          save(kept)
          render()
        })
      }
    }
  }

  // The page is read once its completion point is a tenth in view
  function watchCompletion() {
    observer?.disconnect()
    observer = undefined
    const page = progressPageOfPath(route.path)
    if (!groups().some((pages) => pages.includes(page))) return
    const point =
      document.querySelector('.vp-doc [completion-point="true"]') ??
      document.querySelector('.vp-doc > div')?.lastElementChild
    if (!point || typeof IntersectionObserver === 'undefined') return
    observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        observer?.disconnect()
        const completed = load()
        if (completed.has(page)) return
        completed.add(page)
        save(completed)
        render()
      },
      { threshold: 0.1 },
    )
    observer.observe(point)
  }

  const update = () => {
    render()
    watchCompletion()
  }
  // Another tab of the site read a page
  const onStorage = (event: StorageEvent) => {
    if (event.key === PROGRESS_STORAGE_KEY) render()
  }

  onContentUpdated(update)
  onMounted(() => {
    update()
    window.addEventListener('storage', onStorage)
  })
  onUnmounted(() => {
    observer?.disconnect()
    window.removeEventListener('storage', onStorage)
  })
}
