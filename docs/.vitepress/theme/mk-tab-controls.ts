import { onMounted, onUnmounted } from 'vue'
import { onContentUpdated } from 'vitepress'

/**
 * The ‹ › buttons at the ends of an MkDocs tab bar that does not fit (P2-59),
 * as Material's content tabs on docs.koog.ai: each shows while the bar can
 * scroll that way, and a click moves the bar by its own width. The buttons are
 * in the page already, hidden (markdown-it-mk-code-tabs.ts): this only sets
 * their `hidden` once the page is in the DOM, after hydration.
 */
const BAR = '.ws-tabs-static > .ws-tablist'

type Extent = { scrollLeft: number; clientWidth: number; scrollWidth: number }

/** Which buttons a bar at this scroll position hides (1px for rounding) */
export function hiddenControls({ scrollLeft, clientWidth, scrollWidth }: Extent) {
  return { prev: scrollLeft <= 1, next: scrollLeft + clientWidth >= scrollWidth - 1 }
}

/** How far a click on the button scrolls the bar */
export function scrollStep(side: 'prev' | 'next', clientWidth: number): number {
  return side === 'prev' ? -clientWidth : clientWidth
}

function control(bar: Element, side: 'prev' | 'next') {
  return bar.parentElement?.querySelector<HTMLElement>(`:scope > .mk-tabs-control--${side}`) ?? null
}

function update(bar: HTMLElement) {
  const hidden = hiddenControls(bar)
  for (const side of ['prev', 'next'] as const) {
    const button = control(bar, side)
    if (button && button.hidden !== hidden[side]) button.hidden = hidden[side]
  }
}

export function useMkTabControls() {
  // A bar's size changes with the window, and from 0 when the tab holding it
  // (a nested group) is selected
  let resized: ResizeObserver | undefined
  const observe = () => {
    resized?.disconnect()
    resized = new ResizeObserver((entries) => entries.forEach((e) => update(e.target as HTMLElement)))
    document.querySelectorAll<HTMLElement>(BAR).forEach((bar) => resized!.observe(bar))
  }
  const onScroll = (event: Event) => {
    if (event.target instanceof HTMLElement && event.target.matches(BAR)) update(event.target)
  }
  const onClick = (event: MouseEvent) => {
    const button = (event.target as Element | null)?.closest?.('.mk-tabs-control > .mk-tabs-button')
    const side = button?.parentElement?.classList.contains('mk-tabs-control--prev') ? 'prev' : 'next'
    const bar = button?.parentElement?.parentElement?.querySelector<HTMLElement>(':scope > .ws-tablist')
    if (bar) bar.scrollBy({ left: scrollStep(side, bar.clientWidth), behavior: 'smooth' })
  }

  // Content runs the callbacks when a page is mounted or updated.
  onContentUpdated(observe)
  onMounted(() => {
    observe()
    // Scroll events do not bubble: listen on the way down
    document.addEventListener('scroll', onScroll, true)
    document.addEventListener('click', onClick)
  })
  onUnmounted(() => {
    resized?.disconnect()
    document.removeEventListener('scroll', onScroll, true)
    document.removeEventListener('click', onClick)
  })
}
