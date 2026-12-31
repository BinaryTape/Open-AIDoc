// @ts-ignore - no type declarations available
import markdownItContainer from 'markdown-it-container'
// @ts-ignore - no type declarations available
import markdownItFootnote from 'markdown-it-footnote'

// ===== Writerside plugins =====
import markdownItWsContainer from "../plugins/markdown/writerside/markdown-it-ws-container"
import markdownItWsFrontmatter from "../plugins/markdown/writerside/markdown-it-ws-frontmatter"
import markdownItWsCodeClean from "../plugins/markdown/writerside/markdown-it-ws-code-clean"
import markdownItWsAssets from "../plugins/markdown/writerside/markdown-it-ws-assets"
import markdownItWsVars from "../plugins/markdown/writerside/markdown-it-ws-vars"
import markdownItWsClassstyles from "../plugins/markdown/writerside/markdown-it-ws-classstyles"
import markdownItWsRenderInline from "../plugins/markdown/writerside/markdown-it-ws-render-inline"
import markdownItWsRename from "../plugins/markdown/writerside/markdown-it-ws-rename"
import markdownItWsInlineTags from "../plugins/markdown/writerside/markdown-it-ws-inline-tags"
import markdownItWsTopicTitle from "../plugins/markdown/writerside/markdown-it-ws-topicTitle"
import markdownItWsEmptyLinkText from "../plugins/markdown/writerside/markdown-it-ws-empty-link-text"
import markdownItWsSecondaryLabel from "../plugins/markdown/writerside/markdown-it-ws-secondary-label"
import markdownItWsRemoveCodeAttr from "../plugins/markdown/writerside/markdown-it-ws-remove-code-attr"
import markdownItWsCollapsibleCode from "../plugins/markdown/writerside/markdown-it-ws-collapsible-code"
import markdownItWsCodeblockCdata from "../plugins/markdown/writerside/markdown-it-ws-codeblock-cdata"
import markdownItWsCodeBlock from "../plugins/markdown/writerside/markdown-it-ws-code-block"
import markdownItWsButtonLink from "../plugins/markdown/writerside/markdown-it-ws-button-link"
import markdownItWsCompare from "../plugins/markdown/writerside/markdown-it-ws-compare"
import markdownItWsRunnable from "../plugins/markdown/writerside/markdown-it-ws-runnable"
import markdownItWsCollapsibleSection from "../plugins/markdown/writerside/markdown-it-ws-collapsible-section"
import markdownItWsChapterLevel from "../plugins/markdown/writerside/markdown-it-ws-chapter-level"
import markdownItWsHeadingLevel from "../plugins/markdown/writerside/markdown-it-ws-heading-level"
import markdownItWsShowStructure from "../plugins/markdown/writerside/markdown-it-ws-show-structure"
import markdownItWsMath from "../plugins/markdown/writerside/markdown-it-ws-math"
import markdownItWsInlineIcon from "../plugins/markdown/writerside/markdown-it-ws-inline-icon"
import markdownItWsDarkImage from "../plugins/markdown/writerside/markdown-it-ws-dark-image"
import markdownItWsImageRatio from "../plugins/markdown/writerside/markdown-it-ws-image-ratio"
import markdownItWsGif from "../plugins/markdown/writerside/markdown-it-ws-gif"
import markdownItWsImageBorder from "../plugins/markdown/writerside/markdown-it-ws-image-border"
import markdownItWsVideo from "../plugins/markdown/writerside/markdown-it-ws-video"
import markdownItWsEditInfo from "../plugins/markdown/writerside/markdown-it-ws-edit-info"
import markdownItWsTable from "../plugins/markdown/writerside/markdown-it-ws-table"
import markdownItWsExternalLink from "../plugins/markdown/writerside/markdown-it-ws-external-link"
import markdownItWsLinkTooltip from "../plugins/markdown/writerside/markdown-it-ws-link-tooltip"
import { markdownItRewriteLinks } from '../plugins/markdown/writerside/markdown-it-ws-inline-link'

// ===== MkDocs plugins =====
import markdownItMKVars from "../plugins/markdown/mkdocs/markdown-it-mk-vars"
import markdownItMkHlLines from "../plugins/markdown/mkdocs/markdown-it-mk-hl-lines"
import markdownItMkAdmonition from "../plugins/markdown/mkdocs/markdown-it-mk-admonitions"
import markdownItMkCodeTabs from "../plugins/markdown/mkdocs/markdown-it-mk-code-tabs"
import markdownItMkLinks from "../plugins/markdown/mkdocs/markdown-it-mk-links"
import markdownItMkApiLinks from "../plugins/markdown/mkdocs/markdown-it-mk-api-links"
import markdownItDiffTitleWrapper from "../plugins/markdown/mkdocs/markdown-it-mk-diff-code-block"
import markdownItMkListComment from "../plugins/markdown/mkdocs/markdown-it-mk-list-comment"
import markdownItMKInclude from "../plugins/markdown/mkdocs/markdown-it-mk-Include"

// ===== Common plugins =====
import markdownItRemoveScript from "../plugins/markdown/common/markdown-it-remove-script"
import markdownItMarketplaceButton from "../plugins/markdown/common/markdown-it-marketplace-button"
import markdownItRemoveContributeUrl from "../plugins/markdown/common/markdown-it-remove-contribute-url"
import markdownItRemoveComments from "../plugins/markdown/common/markdown-it-remove-comments"
import markdownItHtmlLinkLevel from "../plugins/markdown/common/markdown-it-html-link-level"
import markdownItLinkifyCjk from "../plugins/markdown/common/markdown-it-linkify-cjk"
import markdownItExplicitHash from "../plugins/markdown/common/markdown-it-explicit-hash"
import markdownItFenceInfoTrim from "../plugins/markdown/common/markdown-it-fence-info-trim"
import markdownItMermaid from "../plugins/markdown/common/markdown-it-mermaid"
import markdownItLinkedDiagram from "../plugins/markdown/common/markdown-it-linked-diagram"
import markdownItIndentedCode from "../plugins/markdown/common/markdown-it-indented-code"
import markdownItDedupeAttrs from "../plugins/markdown/common/markdown-it-dedupe-attrs"
import markdownItTaskList from "../plugins/markdown/common/markdown-it-task-list"
import markdownItDeflist from "../plugins/markdown/common/markdown-it-deflist"
import markdownItCodeCopyTitle from "../plugins/markdown/common/markdown-it-code-copy-title"
import { markdownItCollapsed } from "../plugins/markdown/common/markdownItCollapsed.mts"
import markdownItAutoTitle from "../plugins/markdown/common/markdown-it-auto-title"
import { isDocType } from '../utils/doctype-utils'

// Re-export plugins that are used directly in config.mts
export { default as markdownItMkLiquidCondition } from "../plugins/markdown/mkdocs/markdown-it-mk-liquid-condition"
export { default as shikiRemoveDiffMarker } from "../plugins/shiki/shiki-remove-diff-marker"

/**
 * Create a custom markdown-it container
 * @param md - The markdown-it instance
 * @param name - The name of the container (e.g., 'note', 'caution')
 * @param className - The CSS class to apply to the container div
 * @param defaultTitle - The default title for the container
 */
function createContainer(md: any, name: string, className: string, defaultTitle: string) {
  md.use(markdownItContainer, name, {
    render: (tokens: any[], idx: number) => {
      const token = tokens[idx]
      const info = token.info.trim().slice(name.length).trim()
      if (token.nesting === 1) {
        const title = md.utils.escapeHtml(info || defaultTitle)
        return `<div class="${className} custom-block"><p class="custom-block-title">${title}</p>\n`
      }
      return '</div>\n'
    }
  })
}

/**
 * Register all markdown-it plugins
 * @param md - The markdown-it instance
 */
export function registerMarkdownPlugins(md: any) {
  // CommonMark-style footnotes must be registered before the source-specific
  // link rewriters so definitions are not mistaken for URL reference targets.
  md.use(markdownItFootnote)
  // Material for MkDocs displays repeated references to one footnote with the
  // same caption (for example, every Koog capability note is shown as [1]).
  // Keep markdown-it-footnote's unique ref ids/backlinks, but omit its internal
  // `:subId` suffix from the user-facing caption.
  const defaultFootnoteCaption = md.renderer.rules.footnote_caption
  md.renderer.rules.footnote_caption = (...args: any[]) => {
    const [tokens, idx, _options, env] = args
    return isDocType(env, 'koog')
      ? `[${Number(tokens[idx].meta.id) + 1}]`
      : defaultFootnoteCaption(...args)
  }

  // Writerside plugins
  md.use(markdownItWsCodeblockCdata)
  md.use(markdownItWsClassstyles)
  md.use(markdownItRewriteLinks)
  md.use(markdownItWsCodeClean)
  md.use(markdownItWsFrontmatter)
  md.use(markdownItWsRenderInline)
  md.use(markdownItWsContainer)
  md.use(markdownItWsAssets)
  md.use(markdownItWsVars)
  md.use(markdownItWsRename)
  md.use(markdownItWsInlineTags)
  md.use(markdownItWsTopicTitle)
  // After the link rewriter: its core rule after `inline` then runs after this one, on the source hrefs.
  md.use(markdownItWsEmptyLinkText)
  md.use(markdownItWsSecondaryLabel)
  md.use(markdownItWsRemoveCodeAttr)
  // A core rule pushed after the link rewriter's: sees hrefs already rewritten.
  md.use(markdownItWsButtonLink)
  md.use(markdownItWsCompare)
  // Wraps the fence renderer; registered before the collapsible-code one,
  // whose <details> then goes around it.
  md.use(markdownItWsRunnable)
  md.use(markdownItWsCollapsibleSection)
  // A core rule right after `block`: the rules below read the heading levels it sets.
  md.use(markdownItWsHeadingLevel)
  md.use(markdownItWsChapterLevel)
  md.use(markdownItWsShowStructure)
  // A core rule before `inline`: the TeX is gone before markdown parses the text.
  md.use(markdownItWsMath)
  // A core rule pushed after the link rewriter's: reads each image's file from its rewritten src.
  md.use(markdownItWsInlineIcon)
  // Also after the link rewriter: finds the _dark file next to the rewritten src.
  md.use(markdownItWsDarkImage)
  // After the inline-icon rule, which reads Writerside's style="inline" before this one adds to it.
  md.use(markdownItWsImageRatio)
  // Takes the dark version the one above found to the player.
  md.use(markdownItWsGif)
  // After the GIF rule, which reads border-effect for a GIF before this one turns it into classes.
  md.use(markdownItWsImageBorder)
  md.use(markdownItWsVideo)

  // MkDocs plugins
  md.use(markdownItMkAdmonition)
  md.use(markdownItMkHlLines)
  md.use(markdownItMkCodeTabs)
  md.use(markdownItMkLinks)
  md.use(markdownItMkApiLinks)
  md.use(markdownItMKInclude)
  md.use(markdownItMKVars)
  md.use(markdownItDiffTitleWrapper)
  md.use(markdownItMkListComment)

  // Common plugins
  md.use(markdownItRemoveContributeUrl)
  md.use(markdownItRemoveScript)
  md.use(markdownItMarketplaceButton)
  md.use(markdownItCollapsed)
  md.use(markdownItRemoveComments)
  md.use(markdownItHtmlLinkLevel)
  md.use(markdownItLinkifyCjk)
  // Wraps VitePress's link renderer, which slugifies link hashes.
  md.use(markdownItExplicitHash)
  md.use(markdownItFenceInfoTrim)
  // Changes the block rule that parses an indented code block, so every rule
  // registered before or after this one sees it as a fence.
  md.use(markdownItIndentedCode)
  md.use(markdownItDedupeAttrs)
  // Koin task lists (P2-85)
  md.use(markdownItTaskList)
  // Markdown definition lists, "term" then ": definition" (P2-96)
  md.use(markdownItDeflist)
  // After every other fence renderer (MkDocs hl_lines, diff titles): the
  // <details> wraps their output.
  md.use(markdownItWsCollapsibleCode)
  // Around all of the fence renderers above: titles the copy button of every code block.
  md.use(markdownItCodeCopyTitle)
  // After every other HTML renderer: they see the <code-block> tag, which
  // this one then replaces with a code block from the fence renderer above.
  md.use(markdownItWsCodeBlock)
  // Spring AI's overview maps, whose parts are links (P1-19)
  md.use(markdownItLinkedDiagram)
  // The outermost fence renderer: a Mermaid diagram keeps the code block
  // the ones above make as its fallback (P1-14).
  md.use(markdownItMermaid)

  // Custom containers
  createContainer(md, 'note', 'note', 'NOTE')
  createContainer(md, 'caution', 'warning', 'CAUTION')
  createContainer(md, 'warning', 'danger', 'WARNING')
  createContainer(md, 'example', 'info', 'EXAMPLE')

  // "Edit page · Last modified" under a Writerside page's title (P2-2)
  md.use(markdownItWsEditInfo)
  md.use(markdownItWsTable)
  md.use(markdownItWsExternalLink)
  // After the link rewriter and the button links, which have no tooltip (P2-95)
  md.use(markdownItWsLinkTooltip)

  // Auto-titling (must be registered last as it overrides md.parse)
  md.use(markdownItAutoTitle)
}
