/**
 * The first item of the outline beside a Writerside page (theme/AsideOutline.vue,
 * P2-38): the page's h1, read as VitePress reads the headings below it, with
 * the label TopicTitle.vue leaves on it, by its short name as ktor.io shows it
 * ("S" for Server Plugin, P2-35).
 */
export interface PageTitle {
  title: string
  link: string
  label?: string
  labelClass?: string
  labelDescription?: string
}

// As VitePress's serializeHeader (composables/outline.js)
const IGNORE = /\b(?:VPBadge|header-anchor|footnote-ref|ignore-header)\b/

/** The page title item from the page's h1; null without one. */
export function pageTitleOf(h1: HTMLElement | null, fallback: string): PageTitle | null {
  if (!h1) return null
  let text = ''
  for (const node of h1.childNodes) {
    if (node.nodeType === 1 && IGNORE.test((node as Element).className)) continue
    if (node.nodeType === 1 || node.nodeType === 3) text += node.textContent
  }
  const { wsLabel, wsLabelShort, wsLabelClass, wsLabelDescription } = h1.dataset
  return {
    title: text.trim() || fallback,
    link: h1.id ? '#' + h1.id : '#',
    ...(wsLabel ? { label: wsLabelShort ?? wsLabel } : {}),
    ...(wsLabel && wsLabelClass ? { labelClass: wsLabelClass } : {}),
    ...(wsLabel && wsLabelDescription ? { labelDescription: wsLabelDescription } : {}),
  }
}

/** Whether two page title items show the same. */
export function samePageTitle(a: PageTitle | null, b: PageTitle | null): boolean {
  return JSON.stringify(a) === JSON.stringify(b)
}
