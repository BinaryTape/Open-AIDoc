import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import KotlinLayout from './KotlinLayout.vue'
import '../../../../docs/.vitepress/theme/style.css'
// The documentation's styles and components, as the main site has them (P3-38)
import { registerDocsComponents } from '../../../../docs/.vitepress/theme/docs-components'
import './styles.css'

export default {
  extends: DefaultTheme,
  Layout: KotlinLayout,
  enhanceApp({ app }) {
    registerDocsComponents(app)
  }
} satisfies Theme
