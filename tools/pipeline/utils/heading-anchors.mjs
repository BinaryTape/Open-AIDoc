/**
 * Upstream docs derive heading anchors from the English heading text, and
 * cross-page links are written against those anchors (`typecasts.md#intersection-types`).
 * Translating a heading changes the text the anchor is generated from, so every
 * such link silently lands at the top of the page instead of the section.
 *
 * The fix is to give the translated heading the upstream anchor explicitly.
 * VitePress runs markdown-it-attrs, so a trailing `{id="..."}` sets the id —
 * the same form ~4k upstream headings already use when their author pinned an
 * anchor by hand.
 */

// Any indentation: a fence inside a list item is indented with the item, four
// spaces and more under a nested one, and is a fence all the same.
const FENCE = /^\s*(`{3,}|~{3,})(.*)$/
const ATX = /^(\s{0,3})(#{1,6})\s+(.*)$/
// A heading in a Jinja condition: `{% if not server %}## Defining the Schema{% endif %}`
// (SQLDelight's index_schema_sq.md)
const CONDITIONAL_ATX = /^(\{%[^%]*%\})(#{1,6})\s+(.*?)(\{%[^%]*%\})\s*$/
// The underline of a setext heading, and a line that can be the text of one:
// no list, quote, table, heading, HTML or attribute line
const SETEXT = /^\s{0,3}(=+|-{2,})\s*$/
const SETEXT_TEXT = /^\s{0,3}(?![-*+>|#<{]|\d+[.)]\s|\[\/\/\])\S/
// What opens an indented block in MkDocs: `??? "Google models"`, `!!! note`,
// `=== "Kotlin"`. Its content is indented by four more spaces, headings too.
const MK_CONTAINER = /^(\s*)(?:\?\?\?\+?|!!!|===)\s+\S/
const ATTR_BLOCK = /\s*\{([^{}]*)\}\s*$/
// markdown-it-attrs syntax: `#id`, `.class`, `key`, `key=value`, `key="value"`.
// Heading text can end in braces of its own — `-target {es5|es2015|es2020}`,
// `-Xcompiler-plugin-order={plugin.before>plugin.after}` — and those are text.
const ATTR_TOKEN = /^(#[\w-]+|\.[\w-]+|[\w-]+(=("[^"]*"|'[^']*'|[^\s"'{}=]+))?)$/
// `# --8<-- [start:name]` is a pymdownx.snippets region marker, not a heading.
// Koog writes them with a leading `#` so MkDocs hides them from the rendered
// snippet, which makes them indistinguishable from an H1 by shape alone.
const SNIPPET_MARKER = /^-{2}8<-{2}(\s|$)/
// The rendered page opens with an H1 built from the document title, so the
// title claims an anchor even though it is not a heading in the file.
const TITLE = [/^\[\/\/\]: # \(title:\s*(.*?)\)\s*$/m, /^---\n[\s\S]*?^title:\s*(.+?)\s*$/m]
// Latin words a translation keeps from its source: names, identifiers, versions.
const LATIN_WORD = /[a-z][a-z0-9]+|[0-9]+(?:\.[0-9]+)+/g

/**
 * Derive the anchor an upstream heading would have had.
 *
 * Writerside lowercases the text and joins its letters and digits with
 * hyphens. MkDocs (Python-Markdown's toc slugify, which docs.koog.ai, Coil and
 * SQLDelight keep) drops what is not a letter, digit, underscore, space or
 * hyphen, then joins with hyphens: "What you'll learn" → `what-youll-learn`,
 * "Upgrading to 2.0" → `upgrading-to-20`, `begin_transaction` stays (P3-43).
 * Docusaurus (github-slugger, insert-koin.io) also drops the punctuation but
 * turns each space into a hyphen, without joining them: "4.2.2" → `422`,
 * "Classes you don't own" → `classes-you-dont-own` (P3-14).
 *
 * @param {string} text
 * @param {string} [framework] - The documentation's, from shared/doc-frameworks.ts ('MKDocs', …)
 */
export function headingAnchor(text, framework) {
  const plain = stripInlineMarkup(text)
  if (framework === 'Docusaurus') {
    return plain
      .toLowerCase()
      .replace(/[^\p{L}\p{M}\p{N}\p{Pc} -]/gu, '')
      .replace(/ /g, '-')
  }
  if (framework === 'MKDocs') {
    return plain
      .normalize('NFKD')
      .replace(/[^\x00-\x7f]/g, '') // to ASCII, as slugify does without unicode
      .replace(/[^\w\s-]/g, '')
      .trim()
      .toLowerCase()
      .replace(/[-\s]+/g, '-')
  }
  return plain
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/**
 * The anchor each upstream heading has on the published page, in order.
 *
 * Headings that slug alike are told apart the way each generator does it:
 * Python-Markdown's toc appends `_1`, `_2` (sqldelight.github.io changelog:
 * `added`, `added_1`) and counts every id already on the page, explicit ones
 * included; github-slugger appends `-1`, `-2` (insert-koin.io releases: `new`,
 * `new-1`) and counts the slugs it handed out. Writerside's published pages have
 * no such headings to go by, so its repeats keep the plain anchor (P3-46).
 *
 * @param {{text: string, attrs: string | null}[]} headings - listHeadings of the source
 * @param {string} [framework]
 * @returns {string[]}
 */
export function upstreamAnchors(headings, framework) {
  const explicit = headings.map((h) => explicitIdOf(h.attrs))
  if (framework === 'MKDocs') {
    const used = new Set(explicit.filter(Boolean))
    return headings.map((h, i) => {
      const own = explicit[i]
      if (own) return own
      let id = headingAnchor(h.text, framework)
      while (used.has(id) || !id) {
        const counted = id.match(/^(.*)_([0-9]+)$/)
        id = counted ? `${counted[1]}_${Number(counted[2]) + 1}` : `${id}_1`
      }
      used.add(id)
      return id
    })
  }
  if (framework === 'Docusaurus') {
    const occurrences = new Map()
    return headings.map((h, i) => {
      const own = explicit[i]
      if (own) return own
      const base = headingAnchor(h.text, framework)
      let id = base
      while (occurrences.has(id)) {
        occurrences.set(base, occurrences.get(base) + 1)
        id = `${base}-${occurrences.get(base)}`
      }
      occurrences.set(id, 0)
      return id
    })
  }
  return headings.map((h, i) => explicit[i] ?? headingAnchor(h.text, framework))
}

/**
 * Headings outside fenced code blocks, in document order: ATX ones, those in
 * an MkDocs block or a Jinja condition, and setext ones (P3-57).
 * `attrs` is the trailing `{...}` block, if the heading carries one;
 * `attrsLine` its line when it stands alone below the heading, as Writerside
 * allows (`### Types` / `{id="type-operations"}`), and `attrsBelow` what it
 * holds. `prefix` and `suffix` are
 * what surrounds the text on its line.
 */
export function listHeadings(markdown) {
  const lines = markdown.split('\n')
  const code = codeLines(lines)
  const commented = commentLines(lines, code)
  const headings = []
  let containers = [] // indentation of the content of each open MkDocs block
  const bodyStart = lines[0]?.trim() === '---' ? lines.findIndex((line, i) => i > 0 && line.trim() === '---') + 1 : 0

  for (let index = bodyStart; index < lines.length; index++) {
    if (code[index] || commented[index]) continue
    const line = lines[index]
    const add = (level, prefix, rest, suffix = '') => {
      if (SNIPPET_MARKER.test(rest.trim())) return
      const attrMatch = matchAttrBlock(rest)
      const below = !suffix && /^\s*\{.*\}\s*$/.test(lines[index + 1] ?? '')
        ? matchAttrBlock(lines[index + 1])
        : null
      headings.push({
        index,
        level,
        prefix,
        suffix,
        text: attrMatch ? rest.slice(0, attrMatch.index) : rest,
        attrs: attrMatch ? attrMatch[1] : below ? below[1] : null,
        attrsLine: below ? index + 1 : null,
        attrsBelow: below ? below[1] : null,
      })
    }

    const indent = line.match(/^\s*/)[0].length
    if (line.trim()) containers = containers.filter((content) => indent >= content)
    const container = line.match(MK_CONTAINER)
    if (container) {
      containers.push(container[1].length + 4)
      continue
    }

    const content = containers.at(-1) ?? 0
    const atx = line.slice(content).match(ATX)
    if (atx) {
      add(atx[2].length, `${line.slice(0, content)}${atx[1]}${atx[2]} `, atx[3])
      continue
    }
    const conditional = line.match(CONDITIONAL_ATX)
    if (conditional) {
      add(conditional[2].length, `${conditional[1]}${conditional[2]} `, conditional[3], conditional[4])
      continue
    }
    const underline = lines[index + 1]?.match(SETEXT)
    if (underline && SETEXT_TEXT.test(line) && !lines[index - 1]?.trim()) {
      add(underline[1][0] === '=' ? 1 : 2, line.match(/^\s*/)[0], line.trimStart())
    }
  }

  return headings
}

/**
 * For each line, whether it is inside an HTML comment that opened on a line
 * before: kotlin's compatibility guides keep a template in one, `### Title`,
 * which a translation may drop. A comment that never ends hides nothing.
 */
function commentLines(lines, code) {
  const commented = lines.map(() => false)
  for (let i = 0; i < lines.length; i++) {
    if (code[i]) continue
    const open = lines[i].lastIndexOf('<!--')
    if (open < 0 || lines[i].includes('-->', open)) continue
    const end = lines.findIndex((line, j) => j > i && line.includes('-->'))
    if (end < 0) break
    commented.fill(true, i + 1, end + 1)
    i = end
  }
  return commented
}

/**
 * For each line, whether it belongs to a fenced code block, fence lines included.
 * @param {string[]} lines
 * @returns {boolean[]}
 */
export function codeLines(lines) {
  const code = []
  let fence = null

  for (const line of lines) {
    const fenceMatch = line.match(FENCE)
    // A backtick fence has no backtick in its info string: ```a``` opening a
    // line is inline code.
    if (fenceMatch && !(fenceMatch[1][0] === '`' && fenceMatch[2].includes('`'))) {
      const [, marker, info] = fenceMatch
      // A fence closes only on the same character, at least as many of it, and
      // with nothing after it. So neither a ``` line inside a ```` block nor a
      // ```kotlin line inside an unterminated ``` block ends the block — and an
      // unterminated fence swallows the rest of the file, exactly as the
      // Markdown renderer sees it.
      if (!fence) fence = marker
      else if (marker[0] === fence[0] && marker.length >= fence.length && !info.trim()) fence = null
      code.push(true)
      continue
    }
    code.push(fence !== null)
  }

  return code
}

/**
 * Copy the source document's heading anchors onto the translated document.
 *
 * Headings are paired by position: translation preserves document structure, so
 * heading N of the translation is heading N of the source. When the documents
 * disagree — the translation dropped a heading, or predates one upstream added —
 * see pairHeadings: only the headings whose counterpart is certain get an
 * anchor. A wrong anchor is worse than a missing one.
 *
 * A heading that already has an id keeps it when the structures disagree;
 * otherwise an id unlike upstream's is one the translation changed
 * (`deferred_session_retrieval`) or an earlier rule gave, and is replaced.
 *
 * @param {{framework?: string}} [options] - The documentation's framework (headingAnchor)
 * @returns {{content: string, added: number, drift: string | null, unpaired: number}}
 *   `drift` describes how the structures disagree, `unpaired` counts the
 *   translated headings left without a counterpart because of it.
 */
export function applySourceAnchors(translated, source, { framework } = {}) {
  const sourceHeadings = listHeadings(source)
  const targetHeadings = listHeadings(translated)
  const { pairs, drift } = pairHeadings(sourceHeadings, targetHeadings)

  const lines = translated.split('\n')
  const used = new Set(
    targetHeadings.map((h) => explicitIdOf(h.attrs)).filter(Boolean)
  )
  const titleAnchor = documentTitleAnchor(translated, framework)
  if (titleAnchor) used.add(titleAnchor)
  const anchors = new Map(
    upstreamAnchors(sourceHeadings, framework).map((anchor, i) => [sourceHeadings[i], anchor])
  )
  // Our H1 never carries its upstream anchor (see below), so that anchor is free
  // on the page, and a link to it would land nowhere. The first heading upstream
  // numbered away from it takes it back: Koog's agent-events has the H1 "Agent
  // events" (`agent-events`) and an H2 of the same name (`agent-events_1`), and
  // links `#agent-events`. Later repeats keep upstream's numbers.
  sourceHeadings.forEach((h1, i) => {
    if (h1.level !== 1) return
    const plain = headingAnchor(h1.text, framework)
    const repeat = sourceHeadings.slice(i + 1).find(
      (h) => h.level > 1 && !explicitIdOf(h.attrs) && headingAnchor(h.text, framework) === plain
    )
    if (repeat && plain && anchors.get(h1) === plain) anchors.set(repeat, plain)
  })
  let added = 0
  const dropped = new Set() // lines whose attributes went to the heading above

  targetHeadings.forEach((target, i) => {
    const from = pairs.get(i)
    if (!from) return
    // The H1 is the page title: VitePress reads its raw text for <title>, so an
    // attribute block there leaks into the browser tab. Nothing links to a
    // page's own title anchor anyway.
    if (target.level === 1) return

    const anchor = anchors.get(from)
    const own = explicitIdOf(target.attrs)
    if (own) {
      const replace = anchor && own !== anchor && !drift && !used.has(anchor)
      // Its attributes on the line below, or a copy of its id left there
      const stray =
        target.attrsLine !== null &&
        (target.attrs === target.attrsBelow || explicitIdOf(target.attrsBelow) === (replace ? anchor : own))
      if (!stray && !replace) return
      if (replace) {
        used.delete(own)
        used.add(anchor)
      }
      const attrs = target.attrs.trim().replace(EXPLICIT_ID, (whole, space) => `${space}id="${replace ? anchor : own}"`)
      lines[target.index] = `${target.prefix}${target.text.trimEnd()} {${attrs}}${target.suffix}`
      if (stray) dropped.add(target.attrsLine)
      added++
      return
    }
    // A heading with no ASCII word characters (an upstream heading that is
    // itself CJK, say) has no anchor worth preserving.
    if (!anchor) return
    // Ids have to stay unique within a page or the build fails. Where upstream
    // repeats a slug (Writerside) or the translation already holds it, leave the
    // heading to VitePress rather than inventing a suffix upstream lacks.
    if (used.has(anchor)) return
    used.add(anchor)

    const text = target.text.trimEnd()
    const attrs = target.attrs ? `${target.attrs.trim()} id="${anchor}"` : `id="${anchor}"`
    lines[target.index] = `${target.prefix}${text} {${attrs}}${target.suffix}`
    if (target.attrsLine !== null && target.attrs === target.attrsBelow) dropped.add(target.attrsLine)
    added++
  })

  return {
    content: lines.filter((_, i) => !dropped.has(i)).join('\n'),
    added,
    drift,
    unpaired: targetHeadings.length - pairs.size,
  }
}

const CHAPTER = /<(?:chapter|procedure)\b(?:[^>"']|"[^"]*"|'[^']*')*>/g
const CHAPTER_ID = /(\sid\s*=\s*)(["'])(.*?)\2/

/**
 * Give the `<chapter>` and `<procedure>` tags of a translation the ids of the
 * source: they are the anchors of a Writerside topic, and a translation can
 * change one (`will-stop-writing-swift` for `will-you-stop-…`, P3-57). Only
 * when the tags match one for one, with an id on the same ones.
 * @returns {{content: string, restored: number}}
 */
export function applySourceChapterIds(translated, source) {
  const idsOf = (text) => [...text.matchAll(CHAPTER)].map(([tag]) => tag.match(CHAPTER_ID)?.[3] ?? null)
  const wanted = idsOf(source)
  const own = idsOf(translated)
  if (wanted.length !== own.length || wanted.some((id, i) => (id === null) !== (own[i] === null))) {
    return { content: translated, restored: 0 }
  }
  let i = 0
  let restored = 0
  const content = translated.replace(CHAPTER, (tag) => {
    const id = wanted[i]
    if (id === own[i++]) return tag
    restored++
    return tag.replace(CHAPTER_ID, (_, start, quote) => `${start}${quote}${id}${quote}`)
  })
  return { content, restored }
}

/**
 * Pair translated headings with source headings: translated index → source heading.
 *
 * Same count and levels throughout: heading N is heading N. Otherwise the
 * headings are walked from the front and from the back while level and Latin
 * words agree, which places one dropped or added heading exactly: the front
 * walk is right up to it, the back walk from it on. Heading levels repeat, so
 * the front walk can run on past the gap and pair the wrong headings — but the
 * back walk then claims those same headings with other partners. A heading
 * claimed differently by the two walks is ambiguous and left unpaired, as is
 * anything neither walk reached.
 */
export function pairHeadings(sourceHeadings, targetHeadings) {
  const pairs = new Map()
  const sameShape =
    sourceHeadings.length === targetHeadings.length &&
    targetHeadings.every((h, i) => h.level === sourceHeadings[i].level)
  if (sameShape) {
    targetHeadings.forEach((_, i) => pairs.set(i, sourceHeadings[i]))
    return { pairs, drift: null }
  }

  const drift =
    sourceHeadings.length !== targetHeadings.length
      ? `heading count differs (source ${sourceHeadings.length}, translation ${targetHeadings.length})`
      : `heading level differs at #${targetHeadings.findIndex((h, i) => h.level !== sourceHeadings[i].level) + 1}`

  const candidates = [] // [targetIndex, sourceIndex]
  const shorter = Math.min(sourceHeadings.length, targetHeadings.length)
  for (let i = 0; i < shorter && matches(sourceHeadings[i], targetHeadings[i]); i++) {
    candidates.push([i, i])
  }
  for (let k = 1; k <= shorter; k++) {
    const t = targetHeadings.length - k
    const s = sourceHeadings.length - k
    if (!matches(sourceHeadings[s], targetHeadings[t])) break
    candidates.push([t, s])
  }

  const byTarget = new Map()
  const bySource = new Map()
  const claim = (map, key, value) => map.set(key, map.has(key) && map.get(key) !== value ? -1 : value)
  for (const [t, s] of candidates) {
    claim(byTarget, t, s)
    claim(bySource, s, t)
  }
  for (const [t, s] of byTarget) {
    if (s !== -1 && bySource.get(s) === t) pairs.set(t, sourceHeadings[s])
  }
  return { pairs, drift }
}

/**
 * Whether two headings can be the same heading: same level, and every Latin
 * word the translation kept comes from the source heading — give or take an
 * ending: "API" translates "APIs".
 */
function matches(source, target) {
  if (source.level !== target.level) return false
  const words = source.text.toLowerCase().match(LATIN_WORD) ?? []
  return (target.text.toLowerCase().match(LATIN_WORD) ?? []).every((kept) =>
    words.some((word) => word.startsWith(kept) || kept.startsWith(word))
  )
}

const EXPLICIT_ID = /(^|\s)(?:id=(?:"([^"]*)"|'([^']*)'|([^\s"']+))|#([\w-]+))/

/** The id an attribute block sets, if any. */
function explicitIdOf(attrs) {
  const match = attrs?.match(EXPLICIT_ID)
  return match ? (match[2] ?? match[3] ?? match[4] ?? match[5]) || null : null
}

/** The trailing `{...}` of a heading, when it is an attribute block and not text. */
function matchAttrBlock(rest) {
  const match = rest.match(ATTR_BLOCK)
  if (!match) return null
  const tokens = match[1].match(/(?:[^\s"']+|"[^"]*"|'[^']*')+/g) ?? []
  return tokens.length > 0 && tokens.every((token) => ATTR_TOKEN.test(token)) ? match : null
}

function documentTitleAnchor(markdown, framework) {
  for (const pattern of TITLE) {
    const match = markdown.match(pattern)
    if (match) return headingAnchor(match[1], framework)
  }
  return ''
}

const ENTITIES = { lt: '<', gt: '>', amp: '&', quot: '"' }

function stripInlineMarkup(text) {
  return text
    // `CValue&lt;T&gt;` reads CValue<T>: `cvalue-t`, not `cvalue-lt-t-gt` (P3-57)
    .replace(/&(lt|gt|amp|quot);/g, (_, name) => ENTITIES[name])
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1') // links and images
    .replace(/`([^`]*)`/g, '$1') // inline code
    // Emphasis. An underscore inside a word is text, not emphasis (CommonMark):
    // Writerside joins its sides with a hyphen, `TYPE_USE` → `type-use`, `x86_64`
    // → `x86-64` (kotlin/whatsnew18, whatsnew2220), where dropping it gave `typeuse`.
    .replace(/\*{1,3}/g, '')
    .replace(/(?<![A-Za-z0-9])_{1,3}|_{1,3}(?![A-Za-z0-9])/g, '')
    .trim()
}
