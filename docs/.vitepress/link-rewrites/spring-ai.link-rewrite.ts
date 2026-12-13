import {
    hasFileExtension,
    isExternalOrFragment,
    localDocExists,
    localizedDocRoute,
    resolveRelativeDocTarget,
    splitHref
} from './link-rewrite-utils'

const OFFICIAL = 'https://docs.spring.io/spring-ai/reference/'

/**
 * Spring AI pages link to each other with relative `.md` links (written by
 * the AsciiDoc conversion from Antora xrefs) and sometimes with full
 * docs.spring.io URLs. A page this site has goes to its local route in the
 * reader's language; any other goes to docs.spring.io.
 */
export function springAiRewriteHref(env: any, href: string): string {
    if (href.startsWith(OFFICIAL)) {
        const url = new URL(href)
        const target = url.pathname
            .replace(/^\/spring-ai\/reference\/?/, '')
            .replace(/\.html$/, '')
        if (localDocExists(env, 'spring-ai', target)) {
            return localizedDocRoute(env, 'spring-ai', target, url.hash)
        }
        return href
    }
    if (isExternalOrFragment(href) || hasFileExtension(href)) return href

    const { pathname, suffix } = splitHref(href)
    if (!pathname) return href
    const target = resolveRelativeDocTarget(env, 'spring-ai', pathname)
    if (localDocExists(env, 'spring-ai', target)) {
        return localizedDocRoute(env, 'spring-ai', target, suffix)
    }
    const isIndex = /(?:^|\/)index(?:\.md)?$/.test(pathname)
    return officialSpringAiUrl(isIndex ? `${target ? `${target}/` : ''}index` : target, suffix)
}

/** `chatclient/basics` → https://docs.spring.io/spring-ai/reference/chatclient/basics.html */
export function officialSpringAiUrl(target: string, suffix = '') {
    if (!target) return `${OFFICIAL}${suffix}`
    return `${OFFICIAL}${target}.html${suffix}`
}
