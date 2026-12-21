import fs from 'node:fs'
import path from 'node:path'
import { codeBlockAttrs } from '../../../utils/code-block-attrs'
import { encodeSampleRanges } from '../../../utils/runnable-code'
import { isWritersideDoc } from '../../../utils/doctype-utils'
import { sampleRanges } from './markdown-it-ws-code-clean'

/**
 * Writerside runnable samples:
 *
 *   ```kotlin
 *   fun main() {
 *   //sampleStart
 *       println("Hello world!")
 *   //sampleEnd
 *   }
 *   ```
 *   {kotlin-runnable="true" kotlin-min-compiler-version="1.3" id="hello"}
 *
 * kotlinlang.org turns them into Kotlin Playground editors that run the code.
 * Here the highlighted block stays as it is (the page shows it before any
 * script runs, and if Playground cannot load) inside a wrapper that tells
 * theme/kotlin-playground.ts what to mount:
 *
 *   <div class="ws-runnable" data-sample="1-2" data-min-compiler-version="1.3" id="hello">(code block)</div>
 *
 * `data-sample` is where the sample markers were (see utils/runnable-code.ts).
 * `validate` and `kotlin-time-deadline` are for Writerside's build; ignored.
 *
 * The Kotlin tour's exercises (P1-13) run as JUnit tests, with test files
 * the reader does not see:
 *
 *   {kotlin-runnable="true" kotlin-target-platform="exercise"
 *    kotlin-hidden-files="ExerciseUtils.kt,tour/basics/HelloWorldTest.kt"}
 *
 * become `data-target-platform="junit"` and one hidden <textarea> per file,
 * read from the copies the sync pipeline keeps (tools/pipeline/utils/
 * hidden-files.mjs). A file missing there fails the build: the exercise
 * would otherwise run as a plain program and check nothing.
 */
const HIDDEN_FILES_DIR = path.resolve('docs/.vitepress/kotlin-snippets')

const hiddenFile = (file: string, page: string) => {
  const from = path.join(HIDDEN_FILES_DIR, file)
  if (!fs.existsSync(from)) {
    throw new Error(`${page}: the exercise's hidden file ${file} is not in ${HIDDEN_FILES_DIR} (synced by the docs pipeline)`)
  }
  return fs.readFileSync(from, 'utf8').replace(/\r\n/g, '\n')
}

export default function markdownItWsRunnable(md) {
  const renderFence = md.renderer.rules.fence

  md.renderer.rules.fence = (tokens, idx, options, env, self) => {
    const html = renderFence(tokens, idx, options, env, self)
    const token = tokens[idx]
    const attrs = codeBlockAttrs(token)
    if (attrs['kotlin-runnable'] !== 'true' || !isWritersideDoc(env)) return html

    const escape = md.utils.escapeHtml
    const exercise = attrs['kotlin-target-platform'] === 'exercise'
    const hidden = (attrs['kotlin-hidden-files'] ?? '').split(',').map((file) => file.trim()).filter(Boolean)
    const data = [
      ['data-sample', encodeSampleRanges(sampleRanges(token))],
      ['data-min-compiler-version', attrs['kotlin-min-compiler-version']],
      ['data-target-platform', exercise ? 'junit' : undefined],
      // A collapsible block's <details> carries the id.
      ['id', attrs.collapsible === 'true' ? undefined : attrs.id],
    ].filter(([, value]) => value).map(([name, value]) => ` ${name}="${escape(value)}"`).join('')
    // v-pre: Kotlin's ${…} and {{ must reach the page as written
    const files = hidden.map((file) =>
      `<textarea class="ws-runnable__hidden-file" data-file="${escape(file)}" hidden v-pre>${escape(hiddenFile(file, env.relativePath ?? 'a page'))}</textarea>`).join('')
    return `<div class="ws-runnable"${data}>${html}${files}</div>\n`
  }
}
