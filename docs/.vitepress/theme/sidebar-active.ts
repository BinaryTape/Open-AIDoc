import { onMounted, watch } from 'vue'
import { useRoute } from 'vitepress'

/**
 * Scrolls the sidebar to the current page's item when a page opens, as
 * kotlinlang.org and ktor.io do (P2-78): only as far as needed to show it,
 * and not at all when it is already in view. VitePress leaves the sidebar
 * at its top, where a page far down the list is out of sight.
 */
export function revealActiveItem(sidebar: HTMLElement | null) {
  const item = sidebar?.querySelector<HTMLElement>('.is-active > .item')
  if (!sidebar || !item) return
  // The top bar covers the top of the sidebar on wide screens
  const top = sidebar.getBoundingClientRect().top + parseFloat(getComputedStyle(sidebar).paddingTop || '0')
  const bottom = sidebar.getBoundingClientRect().top + sidebar.clientHeight
  const box = item.getBoundingClientRect()
  if (box.top < top) sidebar.scrollTop -= top - box.top
  else if (box.bottom > bottom) sidebar.scrollTop += box.bottom - bottom
}

export function useSidebarActiveItem() {
  const route = useRoute()
  // After VitePress has opened the groups around the current page
  const reveal = () => requestAnimationFrame(() => revealActiveItem(document.querySelector<HTMLElement>('.VPSidebar')))
  onMounted(() => {
    reveal()
    watch(() => route.path, reveal, { flush: 'post' })
  })
}
