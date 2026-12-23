import { onMounted, onUnmounted, watch } from 'vue'
import { useRoute } from 'vitepress'
import { tooltipPosition } from '../utils/tooltip'

/**
 * Shows the tooltip of the links in the text (`a[data-tooltip]`,
 * markdown-it-ws-link-tooltip.ts, P2-95): one element for all of them, as a
 * component for each would slow a page with a hundred. It behaves as the one
 * of <Links> (component/Link.vue): on the pointer or the keyboard's focus, not
 * on a touch screen, where a tap follows the link.
 */
const LINK = '.vp-doc a[data-tooltip]'
const LEAVE_MS = 250

export function useLinkTooltip() {
  const route = useRoute()
  let tip: HTMLElement | undefined
  let current: HTMLElement | undefined
  // The line of the link the tooltip is at, for a link over two lines
  let lineIndex = 0
  let timer: ReturnType<typeof setTimeout> | undefined

  function element(): HTMLElement {
    if (!tip) {
      tip = document.createElement('div')
      tip.id = 'ws-link-tooltip'
      tip.className = 'ws-tooltip ws-tooltip--shared'
      tip.setAttribute('role', 'tooltip')
      tip.style.display = 'none'
      document.body.append(tip)
    }
    return tip
  }

  function show(link: HTMLElement, pointerY?: number) {
    if (current === link) return
    if (current) release()
    current = link
    clearTimeout(timer)
    const t = element()
    t.classList.remove('ws-tooltip-leave-active', 'ws-tooltip-leave-to', 'ws-tooltip-enter-active')
    t.textContent = link.dataset.tooltip ?? ''
    t.style.display = ''
    lineIndex = Math.max(0, [...link.getClientRects()].findIndex((r) => pointerY !== undefined && pointerY >= r.top && pointerY <= r.bottom))
    place()
    t.classList.add('ws-tooltip-enter-from')
    void t.offsetWidth
    t.classList.add('ws-tooltip-enter-active')
    t.classList.remove('ws-tooltip-enter-from')
    link.setAttribute('aria-describedby', t.id)
  }

  /** Over the link; again when the page scrolls, as it does to a link the keyboard moves to */
  function place() {
    const line = current?.getClientRects()[lineIndex]
    if (!line || !tip) return
    const { x, y, below } = tooltipPosition(line, { width: tip.offsetWidth, height: tip.offsetHeight }, document.documentElement.clientWidth)
    tip.dataset.placement = below ? 'bottom' : 'top'
    tip.style.left = `${x}px`
    tip.style.top = `${y}px`
  }

  function release() {
    if (current?.getAttribute('aria-describedby') === tip?.id) current?.removeAttribute('aria-describedby')
    current = undefined
  }

  function hide() {
    if (!current || !tip) return
    release()
    tip.classList.remove('ws-tooltip-enter-active')
    tip.classList.add('ws-tooltip-leave-active', 'ws-tooltip-leave-to')
    timer = setTimeout(() => { tip!.style.display = 'none' }, LEAVE_MS)
  }

  const linkOf = (target: EventTarget | null) => (target instanceof Element ? target.closest<HTMLElement>(LINK) : null)
  const onOver = (event: PointerEvent) => {
    const link = event.pointerType === 'touch' ? null : linkOf(event.target)
    if (link) show(link, event.clientY)
    else if (current && !current.matches(':focus-visible')) hide()
  }
  const onFocus = (event: FocusEvent) => {
    const link = linkOf(event.target)
    if (link?.matches(':focus-visible')) show(link)
  }
  const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') hide() }

  onMounted(() => {
    document.addEventListener('pointerover', onOver)
    document.addEventListener('focusin', onFocus)
    document.addEventListener('focusout', hide)
    document.addEventListener('click', hide)
    document.addEventListener('keydown', onKey)
    window.addEventListener('scroll', place, { passive: true })
    watch(() => route.path, hide)
  })
  onUnmounted(() => {
    document.removeEventListener('pointerover', onOver)
    document.removeEventListener('focusin', onFocus)
    document.removeEventListener('focusout', hide)
    document.removeEventListener('click', hide)
    document.removeEventListener('keydown', onKey)
    window.removeEventListener('scroll', place)
    clearTimeout(timer)
    tip?.remove()
  })
}
