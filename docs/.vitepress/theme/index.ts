// https://vitepress.dev/guide/custom-theme
import { defineComponent, h } from 'vue'
import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import 'aos/dist/aos.css'
import './style.css'
import './home.style.css'
// The documentation's styles and components, shared with the kotlin-cn satellite (P3-38)
import { registerDocsComponents } from './docs-components'
import { useKotlinPlayground } from './kotlin-playground'
import { useOpenAnchorTarget } from './open-anchor-target'
import { useLinkedTabs } from './linked-tabs'
import { useLinkTooltip } from './link-tooltip'
import { useDarkImages } from './dark-images'
import { useMkTabControls } from './mk-tab-controls'
import { useTourProgress } from './tour-progress'
import { useSidebarActiveItem } from './sidebar-active'
import { startAos, usesAos } from './home-aos'
import HomeLayout from './layout/Home.vue' // 调整路径，如果它在子目录，例如 './layouts/MyHomeLayout.vue'
import { createI18n } from '../utils/i18n-utils'
import Breadcrumbs from "../component/Breadcrumbs.vue";
import DocVersion from '../component/DocVersion.vue'

export default {
  extends: DefaultTheme,
  Layout: defineComponent({
    setup() {
      useKotlinPlayground()
      useOpenAnchorTarget()
      useLinkedTabs()
      useLinkTooltip()
      useDarkImages()
      useMkTabControls()
      useTourProgress()
      useSidebarActiveItem()
      return () => h(DefaultTheme.Layout, null, {
        // https://vitepress.dev/guide/extending-default-theme#layout-slots
        'doc-before': () => [h(Breadcrumbs), h(DocVersion)],
      })
    },
  }),
  enhanceApp({ app, router, siteData }) {
    // ...
    app.component('HomeLayout', HomeLayout)

    registerDocsComponents(app)

    // Use our custom i18n implementation
    app.use(createI18n(router))

    // Only for testing
    // document.addEventListener('keydown', handleKeyPress)
    router.onAfterRouteChange = () => {
      setupInterceptor()

      // Only the home pages have AOS cards (home-aos.ts). This runs on the
      // first page too (router.go with initialLoad), once its data is loaded.
      if (typeof window !== 'undefined' && usesAos(router.route.data.frontmatter)) startAos()
    }
  }
} satisfies Theme

function setupInterceptor() {
  if (typeof document === 'undefined') return

  // 移除旧的监听器
  document.removeEventListener('click', interceptLinks, true)

  // 添加新的监听器
  document.addEventListener('click', interceptLinks, true)
}

function interceptLinks(event) {
  const link = event.target.closest('a')
  if (!link) return

  const href = link.getAttribute('href')
  if (!href) return

  // 匹配 JetBrains 链接
  const kmpMatch = href.match(/https:\/\/www\.jetbrains\.com\/help\/kotlin-multiplatform-dev\/([^)]+)\.html/)

  if (kmpMatch) {
    // 阻止默认跳转
    event.preventDefault()
    event.stopPropagation()

    // 构造新链接
    const newPath = `../kmp/${kmpMatch[1]}.html`

    // 跳转
    if (link.target === '_blank') {
      window.open(newPath, '_blank')
    } else {
      window.location.href = newPath
    }
  }

  const koogMatch = href.match(/https:\/\/koog\.ai/)

  if (koogMatch) {
    event.preventDefault()
    event.stopPropagation()

    const newPath = `../koog/`

    if (link.target === '_blank') {
      window.open(newPath, '_blank')
    } else {
      window.location.href = newPath
    }
  }
}

function handleKeyPress(event) {
    if (event.target.tagName === 'INPUT' ||
        event.target.tagName === 'TEXTAREA' ||
        event.target.contentEditable === 'true') {
        return
    }

    switch(event.key) {
        case 'ArrowRight':
        case 'j':
            event.preventDefault()
            clickNextButton()
            break

        case 'ArrowLeft':
        case 'k':
            event.preventDefault()
            clickPrevButton()
            break
    }
}

function clickNextButton() {
    const nextButton = document.querySelector('.pager-link.next, .VPDocFooter .next')
    if (nextButton && nextButton instanceof HTMLElement) {
        nextButton.click()
    }
}

function clickPrevButton() {
    const prevButton = document.querySelector('.pager-link.prev, .VPDocFooter .prev')
    if (prevButton && prevButton instanceof HTMLElement) {
        prevButton.click()
    }
}