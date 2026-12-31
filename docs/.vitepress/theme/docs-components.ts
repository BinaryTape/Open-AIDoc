/**
 * What every site rendering these docs needs from the theme: the styles of
 * the documentation's elements, and the components their Markdown turns into
 * (Writerside tags, MkDocs and Docusaurus constructs). The main site's theme
 * (index.ts) and the kotlin-cn satellite (sites/kotlin-cn/.vitepress/theme)
 * both use it, so a component or style added here reaches both (P3-38).
 */
import { type App, defineComponent, h } from 'vue'
import '../styles/ws-callout.css'
import '../styles/ws-code-collapse.css'
import '../styles/mkdocs-grid-cards.css'
import '../styles/ws-button.css'
import '../styles/ws-panels.css'
import '../styles/ws-shortcut.css'
import '../styles/ws-label.css'
import '../styles/ws-compare.css'
import '../styles/ws-runnable.css'
import '../styles/ws-collapse-section.css'
import '../styles/ws-start-page.css'
import '../styles/mk-admonition.css'
import '../styles/ws-empty-paragraph.css'
import '../styles/ws-def.css'
import '../styles/ws-math.css'
import '../styles/linked-diagram.css'
import '../styles/ws-image-border.css'
import '../styles/ws-edit-info.css'
import '../styles/ws-content-width.css'
import '../styles/ws-tooltip.css'
import Deflist from '../component/Deflist.vue'
import Def from '../component/Def.vue'
import List from '../component/List.vue'
import TLDR from '../component/TLDR.vue'
import Tabs from '../component/Tabs.vue'
import Tab from '../component/Tab.vue'
import Topic from '../component/Topic.vue'
import TopicTitle from '../component/TopicTitle.vue'
import Page from '../component/Page.vue'
import IgnoreComponent from '../component/IgnoreComponent.vue'
import EmptyComponent from '../component/EmptyComponent.vue'
import Description from '../component/Description.vue'
import TopicCardSection from '../component/TopicCardSection.vue'
import Card from '../component/Card.vue'
import TopicLinkSection from '../component/TopicLinkSection.vue'
import LinkGroup from '../component/LinkGroup.vue'
import Link from '../component/Link.vue'
import Chapter from '../component/Chapter.vue'
import Procedure from '../component/Procedure.vue'
import Step from '../component/Step.vue'
import Highlight from '../component/Highlight.vue'
import Note from '../component/Note.vue'
import Tip from '../component/Tip.vue'
import Warning from '../component/Warning.vue'
import YouTubeVideo from '../component/YouTubeVideo.vue'
import GifPlayer from '../component/GifPlayer.vue'
import PageEditInfo from '../component/PageEditInfo.vue'
import MermaidDiagram from '../component/MermaidDiagram.vue'

// The start page section tags share TopicCardSection, told which tag they are.
const cardSection = (kind: string) => defineComponent({
  name: `TopicCardSection-${kind}`,
  setup(_, { slots }) {
    return () => h(TopicCardSection, { kind }, slots)
  }
})

/** Register the components the documentation's Markdown renders to. */
export function registerDocsComponents(app: App) {
  app.component('deflist', Deflist)
  app.component('def', Def)
  app.component('list', List)
  app.component('MermaidDiagram', MermaidDiagram)

  app.component('tldr', TLDR)
  app.component('tabs', Tabs)
  app.component('tab', Tab)
  app.component('Tabs', Tabs)
  app.component('TabItem', Tab)

  app.component('topic', Topic)
  app.component('TopicTitle', TopicTitle)
  app.component('section-starting-page', Page)

  app.component('show-structure', IgnoreComponent)
  app.component('link-summary', IgnoreComponent)
  app.component('card-summary', IgnoreComponent)
  app.component('web-summary', IgnoreComponent)
  app.component('snippet', EmptyComponent)

  app.component('description', Description)

  app.component('spotlight', cardSection('spotlight'))
  app.component('primary', cardSection('primary'))
  app.component('secondary', cardSection('secondary'))
  app.component('misc', EmptyComponent)

  app.component('cards', cardSection('cards'))
  app.component('card', Card)

  app.component('links', TopicLinkSection)
  app.component('group', LinkGroup)
  app.component('Links', Link)

  app.component('chapter', Chapter)
  app.component('procedure', Procedure)
  app.component('step', Step)

  app.component('control', Highlight)
  app.component('Path', Highlight)
  app.component('ui-path', Highlight)
  app.component('emphasis', Highlight)

  app.component('note', Note)
  app.component('tip', Tip)
  app.component('warning', Warning)

  app.component('YouTubeVideo', YouTubeVideo)
  // A GIF still until clicked (markdown-it-ws-gif)
  app.component('GifPlayer', GifPlayer)
  // "Edit page · Last modified" under a Writerside page title (markdown-it-ws-edit-info)
  app.component('PageEditInfo', PageEditInfo)
}
