/**
 * Ends a bare URL at the first CJK character or full-width punctuation mark.
 *
 * linkify-it takes every letter as part of a URL, and Chinese and Japanese
 * put no space after one, so the translations' "（要注册，请访问 https://kotl.in/slack）"
 * linked "https://kotl.in/slack）", a 404. ktor.io, kotlinlang.org and the
 * MkDocs sites only link the URL.
 *
 * Wraps the linkify-it instance's match() (markdown-it's core linkify rule)
 * and matchAtStart() (its inline linkify rule) and shortens each match. The
 * rest of the text stays text.
 */
const STOP = /[　-〿぀-ヿ㐀-䶿一-鿿가-힯豈-﫿＀-￯]/

interface Match {
  index: number
  lastIndex: number
  raw: string
  text: string
  url: string
}

/** The match up to the first stop character, or null when no URL is left. */
export function cutAtCjk(match: Match): Match | null {
  const cut = match.raw.search(STOP)
  if (cut < 0) return match
  const drop = match.raw.length - cut
  const raw = match.raw.slice(0, cut)
  // A scheme alone, or a host that was all CJK: not a link any more
  if (!/[^:/]/.test(raw.replace(/^[a-z][a-z0-9+.-]*:/i, ''))) return null
  return {
    ...match,
    lastIndex: match.lastIndex - drop,
    raw,
    text: match.text.slice(0, match.text.length - drop),
    url: match.url.slice(0, match.url.length - drop),
  }
}

export default function markdownItLinkifyCjk(md: any) {
  const linkify = md.linkify
  const match = linkify.match.bind(linkify)
  const matchAtStart = linkify.matchAtStart.bind(linkify)

  linkify.match = (text: string) => {
    const found: Match[] | null = match(text)
    if (!found) return found
    const kept = found.map(cutAtCjk).filter((m): m is Match => m !== null)
    return kept.length ? kept : null
  }
  linkify.matchAtStart = (text: string) => {
    const found: Match | null = matchAtStart(text)
    return found && cutAtCjk(found)
  }
}
