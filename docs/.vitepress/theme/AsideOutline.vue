<script setup lang="ts">
import { computed, onMounted, onUnmounted, onUpdated, ref, shallowRef } from 'vue'
import { useData } from 'vitepress'
import { useLayout } from 'vitepress/dist/client/theme-default/composables/layout.js'
import { useAside } from 'vitepress/dist/client/theme-default/composables/aside.js'
import { docFramework } from '../doc-frameworks'
import OutlineItem from './OutlineItem.vue'

// VitePress's VPDocAsideOutline (config.mts aliases it here), as the outline
// on each upstream site (P2-38):
// - kotlinlang.org, ktor.io (Writerside): no title above it, and the page's
//   title as its first item, highlighted from the top of the page down to the
//   first heading
// - docs.koog.ai, Coil, SQLDelight (MkDocs): a title above it ("On this page",
//   "Table of contents"), no item for the page's title, as VitePress has it
// - insert-koin.io (Docusaurus): neither
// A title not shown stays for screen readers, in the page's language.
const { theme, page } = useData()
const { headers, hasLocalNav } = useLayout()
const { isAsideEnabled } = useAside()

const framework = computed(() => docFramework(page.value.relativePath))
const hasTitleItem = computed(() => framework.value === 'Writerside')
const showsLabel = computed(() => framework.value !== 'Writerside' && framework.value !== 'Docusaurus')

// As VitePress's resolveTitle (composables/outline.js)
const label = computed(() => theme.value.outline?.label ?? theme.value.outlineTitle ?? 'On this page')

const container = ref<HTMLElement>()
const marker = ref<HTMLElement>()
const titleLink = ref<HTMLAnchorElement>()

// The page's h1, read like the headings below it; until the page is mounted
// (and on the server), the title VitePress has for the page
const pageTitle = shallowRef<{ title: string; link: string } | null>(null)
const title = computed(() => pageTitle.value ?? { title: page.value.title, link: '#' })

const IGNORE = /\b(?:VPBadge|header-anchor|footnote-ref|ignore-header)\b/

function readPageTitle() {
  const h1 = document.querySelector<HTMLElement>('.VPDoc h1')
  let next: { title: string; link: string } | null = null
  if (h1) {
    let text = ''
    for (const node of h1.childNodes) {
      if (node.nodeType === 1 && IGNORE.test((node as Element).className)) continue
      if (node.nodeType === 1 || node.nodeType === 3) text += node.textContent
    }
    next = { title: text.trim() || page.value.title, link: h1.id ? '#' + h1.id : '#' }
  }
  // Only when it changed: setting it updates the component, which reads it again
  const now = pageTitle.value
  if (now?.title !== next?.title || now?.link !== next?.link) pageTitle.value = next
}

// VitePress's useActiveAnchor, except that the page's title, where it is an
// item, is the active one where VitePress has none
type Flat = { link: string; element?: HTMLElement }
const flatten = (items: readonly any[]): Flat[] => items.flatMap((h) => [h, ...flatten(h.children ?? [])])

let prevActive: HTMLElement | null = null

function activate(hash: string | null) {
  prevActive?.classList.remove('active')
  const link = hash == null
    ? titleLink.value ?? null
    : container.value?.querySelector<HTMLElement>(`a[href="${decodeURIComponent(hash)}"]`) ?? null
  prevActive = link
  if (!link || !marker.value) {
    if (marker.value) marker.value.style.opacity = '0'
    return
  }
  link.classList.add('active')
  // The marker is 18px high, centred on the item's 32px line
  const box = marker.value.parentElement!.getBoundingClientRect()
  marker.value.style.top = link.getBoundingClientRect().top - box.top + 7 + 'px'
  marker.value.style.opacity = '1'
}

function absoluteTop(element: HTMLElement | null): number {
  let top = 0
  while (element !== document.body) {
    if (element === null) return NaN
    top += element.offsetTop
    element = element.offsetParent as HTMLElement | null
  }
  return top
}

function setActiveLink() {
  if (!isAsideEnabled.value) return
  const scrollY = window.scrollY
  const isBottom = Math.abs(scrollY + window.innerHeight - document.body.offsetHeight) < 1
  const tops = flatten(headers.value)
    .filter((h) => h.element)
    .map(({ element, link }) => ({
      link,
      top: absoluteTop(element!),
      scrollMarginTop: Number.parseFloat(getComputedStyle(element!).scrollMarginTop) || 0,
    }))
    .filter(({ top }) => !Number.isNaN(top))
    .sort((a, b) => a.top - b.top)
  if (!tops.length || scrollY < 1) return activate(null)
  if (isBottom) return activate(tops[tops.length - 1].link)
  let active: string | null = null
  for (const { link, top, scrollMarginTop } of tops) {
    if (top > scrollY + scrollMarginTop + 4) break
    active = link
  }
  activate(active)
}

// As VitePress's throttleAndDebounce (support/utils.js), every 100ms while scrolling and once after
let timeoutId: ReturnType<typeof setTimeout> | undefined
let called = false
function onScroll() {
  if (timeoutId) clearTimeout(timeoutId)
  if (!called) {
    setActiveLink()
    called = true
    setTimeout(() => (called = false), 100)
  } else {
    timeoutId = setTimeout(setActiveLink, 100)
  }
}

onMounted(() => {
  readPageTitle()
  requestAnimationFrame(setActiveLink)
  window.addEventListener('scroll', onScroll)
})
onUpdated(() => {
  // a route change
  readPageTitle()
  requestAnimationFrame(setActiveLink)
})
onUnmounted(() => window.removeEventListener('scroll', onScroll))
</script>

<template>
  <nav
    aria-labelledby="doc-outline-aria-label"
    class="VPDocAsideOutline"
    :class="{ 'has-outline': hasLocalNav }"
    ref="container"
  >
    <div class="content">
      <div class="outline-marker" ref="marker" />

      <div aria-level="2" :class="showsLabel ? 'outline-title' : 'visually-hidden'" id="doc-outline-aria-label" role="heading">
        {{ label }}
      </div>

      <a v-if="hasTitleItem" ref="titleLink" class="outline-link outline-page-title" :href="title.link" :title="title.title">{{ title.title }}</a>
      <OutlineItem :headers :root="true" />
    </div>
  </nav>
</template>

<style scoped>
.VPDocAsideOutline {
  display: none;
}

.VPDocAsideOutline.has-outline {
  display: block;
}

.content {
  position: relative;
  border-left: 1px solid var(--vp-c-divider);
  padding-left: 16px;
  font-size: 13px;
  font-weight: 500;
}

.outline-marker {
  position: absolute;
  top: 7px;
  left: -1px;
  z-index: 0;
  opacity: 0;
  width: 2px;
  border-radius: 2px;
  height: 18px;
  background-color: var(--vp-c-brand-1);
  transition:
    top 0.25s cubic-bezier(0, 1, 0.5, 1),
    background-color 0.5s,
    opacity 0.25s;
}

/* As VitePress has it */
.outline-title {
  line-height: 32px;
  font-size: 14px;
  font-weight: 600;
}

/* As the items below (OutlineItem.vue) */
.outline-page-title {
  position: relative;
  z-index: 1;
  display: block;
  line-height: 32px;
  font-size: 14px;
  font-weight: 400;
  color: var(--vp-c-text-2);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: color 0.5s;
}

.outline-page-title:hover,
.outline-page-title.active {
  color: var(--vp-c-text-1);
  transition: color 0.25s;
}
</style>
