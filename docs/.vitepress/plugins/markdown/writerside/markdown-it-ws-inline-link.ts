import type MarkdownIt from 'markdown-it'
import { SITE_LOCALES } from '../../../locales.config'
import { DOCS_TYPES, DocsTypeConfig } from '../../../docs.config'
import path from 'path'
import { officialSiteRoute } from '../../../link-rewrites/official-sites'

export interface RewriteLinkOptions {
  rewriteHref: (env, href: string) => string
}

// Options for rewriting links in markdown
// rewriteHref: Function to transform href URLs by adding locale and doc type paths
const rewiteOptions: RewriteLinkOptions = {
  rewriteHref: (env, href) => {
    const parts = env.relativePath.split('/')
    const docType = parts.find(p => DOCS_TYPES.includes(p))
    if (!docType) return href

    // The sync pipeline wrote some links as `//server-plugins` (an empty doc
    // name). A host without a dot is no site: read it as `/<doc>/server-plugins`.
    href = href.replace(/^\/\/(?=[^/.?#]+(?:[?#]|$))/, `/${docType}/`)

    const local = officialSiteRoute(env, href)
    if (local) return local

    const rewriteForDocType = DocsTypeConfig[docType].rewriteHref
    if (rewriteForDocType) {
      return rewriteForDocType(env, href)
    }

    if (/^(?:https?:|mailto:|tel:|data:|\/\/)/i.test(href) ||
      href.startsWith('/') ||
      href.startsWith('#')) {
      return href
    }

    if (docType === 'sqldelight' && (href.endsWith('.png') || href.endsWith('.svg') || href.endsWith('.gif'))) {
      const fileName = path.basename(href)
      return `/sqldelight/${fileName}`
    }

    if (docType === 'sqldelight') {

      if (!href.includes('/') && !href.startsWith('#') && !href.includes('.')) {
        // 这里假设这些引用是指向同目录下的md文件
        const currentDir = env.relativePath.split('/');
        currentDir.pop(); // 移除文件名

        // 构建相对于当前文件的路径
        return `/${currentDir.join('/')}/${withMd(href)}`;
      }

      if (href.startsWith('../../')) {
        return 'https://sqldelight.github.io/sqldelight/latest/' + href.substring(6)
      } else if (href.startsWith('../2.x/')) {
        return 'https://sqldelight.github.io/sqldelight/latest/' + href.substring(3)
      } else if (href.startsWith('../')) {
        href = withMd(href.substring(2))
      } else {
        const currentDir = env.relativePath.split('/');
        currentDir.pop(); // 移除文件名

        // 构建相对于当前文件的路径
        return `/${currentDir.join('/')}/${withMd(href)}`;
      }
    }
    const locale = parts.find(p => SITE_LOCALES.includes(p))
    const config = { locale, docType }
    const localePath = locale === undefined ? '' : `/${config.locale}`
    const docsPath = `/${config.docType}`
    return `${localePath}${docsPath}${href}`
  },
}

/**
 * A SQLDelight link to a page, with `.md` on its path: before its query or
 * hash, and only when it has none. Added at the very end, it went into the
 * hash (`migrations#code-migrations` → `#code-migrations.md`, which VitePress
 * made `#code-migrations-md`) or doubled one (`index.md` → `#md`) (P3-33).
 */
function withMd(href: string): string {
  const at = href.search(/[?#]/)
  const [path, rest] = at < 0 ? [href, ''] : [href.slice(0, at), href.slice(at)]
  return (path === '' || path.endsWith('.md') ? path : `${path}.md`) + rest
}

export function markdownItRewriteLinks(md: MarkdownIt) {

  md.core.ruler.before('inline', 'rewrite-inline-links', (state) => {
    const tokens = state.tokens
    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i]

      // 查找HTML标签开始. A line holding only an inline component, such as
      // <Links …>…</Links>, is a top-level html_inline token (VitePress).
      if (token.type === 'html_block' || token.type === 'html_inline') {
        token.content = rewriteHtmlAttributes(
          token.content,
          ["src", "href"],
          (val) => rewiteOptions.rewriteHref(state.env, val),
          (val) => officialSiteRoute(state.env, val)
        )
      }

      // 处理行内HTML标签
      if (token.type === 'inline' && token.content) {
        token.content = token.content.replace(
          /<img\s+([^>]*?)src\s*=\s*["']([^"']+)["']([^>]*?)>/gi,
          (match, beforeSrc, srcValue, afterSrc) => {
            // 不处理已经以/或http开头的路径
            if (srcValue.startsWith('/') || srcValue.startsWith('http')) {
              return match
            }

            // 使用与其他链接相同的逻辑处理src路径
            const newSrc = rewiteOptions.rewriteHref(state.env, srcValue)
            return `<img ${beforeSrc}src="${newSrc}"${afterSrc}>`
          }
        )

        // 处理a标签, and <Links> (a link with a summary tooltip, Link.vue)
        token.content = token.content.replace(
          /<(a|Links)\s+([^>]*?)href\s*=\s*["']([^"']+)["']([^>]*?)>/gi,
          (match, tag, beforeHref, hrefValue, afterHref) => {
            // External URLs stay, except a page of an official site we have.
            if (hrefValue.startsWith('http')) {
              const local = officialSiteRoute(state.env, hrefValue)
              return local ? `<${tag} ${beforeHref}href="${local}"${afterHref}>` : match
            }

            // 使用与其他链接相同的逻辑处理href路径
            const newHref = rewiteOptions.rewriteHref(state.env, hrefValue)
            return `<${tag} ${beforeHref}href="${newHref}"${afterHref}>`
          }
        )
      }
    }
  })

  // 处理行内链接和图片标签
  md.core.ruler.after('inline', 'rewrite-inline-links', (state) => {
    const tokens = state.tokens
    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i]

      if (token.type === 'inline' && token.children) {
        for (let j = 0; j < token.children.length; j++) {
          const child = token.children[j]

          if (child.type === 'link_open' && child.attrs) {
            for (const attr of child.attrs) {
              if (attr[0] === 'href') {
                // 处理所有非 https:// 开头的链接
                attr[1] = rewiteOptions.rewriteHref(state.env, attr[1])
              }
            }
          }

          // 同样处理图片标签
          if (child.type === 'image' && child.attrs) {
            for (const attr of child.attrs) {
              if (attr[0] === 'src') {
                attr[1] = rewiteOptions.rewriteHref(state.env, attr[1])
              }
            }
          }
        }
      }
    }
  });
}

function rewriteHtmlAttributes(content, attrNames, rewriteFn, rewriteExternal) {
  return content.replace(
    // 匹配任意标签中的指定属性
    new RegExp(
      `(<[^>]*?\\s)(?:${attrNames.join("|")})\\s*=\\s*["']([^"']+)["']`,
      "gi"
    ),
    (match, before, value) => {
      // External URLs stay, except a page of an official site we have.
      if (/^https?:/i.test(value)) {
        const local = rewriteExternal(value)
        return local ? match.replace(value, local) : match
      }
      const newValue = rewriteFn(value)
      // 保留原属性名
      return match.replace(value, newValue)
    }
  )
}
