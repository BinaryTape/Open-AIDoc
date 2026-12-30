import { codeBlockAttrs } from '../../../utils/code-block-attrs'
import { isWritersideDoc } from '../../../utils/doctype-utils'
import { pageMessage } from '../../../utils/page-messages'

/**
 * Writerside collapsible code blocks:
 *
 *   ```kotlin
 *   …
 *   ```
 *   {collapsible="true" initial-collapse-state="collapsed" collapsed-title="Example solution"}
 *
 * render as a <details> around the code block. As in Writerside, the block
 * starts folded unless its initial state is "expanded" (`default-state` is
 * the older name): kotlinlang.org folds a block that gives no state. Its
 * summary is what kotlinlang.org shows on the folded block: the collapsed
 * title, or else line `collapsed-title-line-number` of the code, or else its
 * first line, then a dimmed " {...}". An `id` goes on the <details>, for links
 * to it.
 */
export default function markdownItWsCollapsibleCode(md) {
  const renderFence = md.renderer.rules.fence

  md.renderer.rules.fence = (tokens, idx, options, env, self) => {
    const html = renderFence(tokens, idx, options, env, self)
    const attrs = codeBlockAttrs(tokens[idx])
    // The answer to an exercise, folded as kotlinlang.org keeps it behind a button
    const solution = attrs.solution === 'true' && isWritersideDoc(env)
    if (attrs.collapsible !== 'true' && !solution) return html

    const expanded = (attrs['initial-collapse-state'] ?? attrs['default-state']) === 'expanded'
    const id = attrs.id ? ` id="${md.utils.escapeHtml(attrs.id)}"` : ''
    // v-pre: the summary is code-like text, `{{` in it is not a Vue interpolation.
    return `<details class="ws-code-collapse"${id}${expanded ? ' open' : ''}>` +
      `<summary class="ws-code-collapse__summary" v-pre><span class="ws-code-collapse__synopsis">` +
      `${md.utils.escapeHtml((solution && pageMessage(env.relativePath, 'exercise.solution')) || synopsis(tokens[idx].content, attrs))}<span class="ws-code-collapse__ending"> {...}</span></span></summary>` +
      `${html}</details>\n`
  }
}

/** The text of the folded block, before its " {...}". */
export function synopsis(code: string, attrs: Record<string, string>): string {
  const title = attrs['collapsed-title']?.trim()
  if (title) return title

  const lines = code.split('\n')
  const lineNumber = Number(attrs['collapsed-title-line-number'])
  const line = Number.isInteger(lineNumber) && lineNumber >= 1 && lines[lineNumber - 1]?.trim()
    ? lines[lineNumber - 1]
    : lines.find((l) => l.trim()) ?? ''
  return line.trim()
}
