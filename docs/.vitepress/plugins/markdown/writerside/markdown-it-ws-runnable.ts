import fs from 'node:fs'
import path from 'node:path'
import MarkdownIt from 'markdown-it'
import { localePageRelPath, splitLocalePath } from '../../../../../shared/content-paths'
import type { ExerciseCheck } from '../../../../../shared/exercise-checks'
import { isExercise, fileList, readExercise } from '../../../../../shared/exercise-files'
import { codeBlockAttrs } from '../../../utils/code-block-attrs'
import { pageMessage } from '../../../utils/page-messages'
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
 *   {kotlin-target-platform="exercise" kotlin-hidden-files="ExerciseUtils.kt"
 *    kotlin-checks-file="tour/basics/kotlin-tour-hello-world/exercise.checks.yaml"}
 *
 * become `data-target-platform="junit"`, one hidden <textarea> per Kotlin
 * file, and `data-checks`, what the code must meet besides the test
 * (shared/exercise-checks.ts). They are read from the copies the sync
 * pipeline keeps (tools/pipeline/utils/hidden-files.mjs). A file missing
 * there, or a form not known, fails the build: the exercise would otherwise
 * run as a plain program and check nothing, or not run at all.
 */
const HIDDEN_FILES_DIR = path.resolve('docs/.vitepress/kotlin-snippets')

const hiddenFile = (file: string) => {
  const from = path.join(HIDDEN_FILES_DIR, file)
  return fs.existsSync(from) ? fs.readFileSync(from, 'utf8').replace(/\r\n/g, '\n') : null
}

function exerciseOf(attrs: Record<string, string>, page: string) {
  try {
    return readExercise(attrs, hiddenFile)
  } catch (error) {
    throw new Error(`${page}: ${(error as Error).message} (${HIDDEN_FILES_DIR}, synced by the docs pipeline)`)
  }
}

/** The checks with their Markdown texts as HTML, links to Kotlin docs pages going to this site's. */
function checksForPage(checks: ExerciseCheck[], page: string): ExerciseCheck[] {
  const { locale } = splitLocalePath(page)
  const text = new MarkdownIt()
  text.normalizeLink = ((normalize) => (url: string) => {
    const [, name, hash] = url.match(/^https:\/\/kotlinlang\.org\/docs\/([\w-]+)\.html(#.*)?$/) ?? []
    const file = name && localePageRelPath(locale, `kotlin/${name}.md`)
    return normalize(file && fs.existsSync(path.resolve('docs', file)) ? `/${file.slice(0, -3)}${hash ?? ''}` : url)
  })(text.normalizeLink)
  return checks.map((check) => ({
    ...check,
    ...(check.title && { title: text.renderInline(check.title) }),
    ...(check.message && { message: text.render(check.message).trim() }),
  }))
}

export default function markdownItWsRunnable(md) {
  const renderFence = md.renderer.rules.fence

  md.renderer.rules.fence = (tokens, idx, options, env, self) => {
    const html = renderFence(tokens, idx, options, env, self)
    const token = tokens[idx]
    const attrs = codeBlockAttrs(token)
    const isTask = isExercise(attrs)
    if ((attrs['kotlin-runnable'] !== 'true' && !isTask) || !isWritersideDoc(env)) return html

    const escape = md.utils.escapeHtml
    const page = env.relativePath ?? 'a page'
    const { files: hidden, checks } = isTask
      ? exerciseOf(attrs, page)
      : { files: fileList(attrs['kotlin-hidden-files']), checks: [] }
    const data = [
      ['data-sample', encodeSampleRanges(sampleRanges(token))],
      ['data-min-compiler-version', attrs['kotlin-min-compiler-version']],
      ['data-target-platform', isTask ? 'junit' : undefined],
      ['data-checks', checks.length ? JSON.stringify(checksForPage(checks, page)) : undefined],
      ['data-checks-label', checks.length ? pageMessage(page, 'exercise.unmet') : undefined],
      // A collapsible block's <details> carries the id.
      ['id', attrs.collapsible === 'true' ? undefined : attrs.id],
    ].filter(([, value]) => value).map(([name, value]) => ` ${name}="${escape(value)}"`).join('')
    // v-pre: Kotlin's ${…} and {{ must reach the page as written
    const files = hidden.map((file) => {
      const text = hiddenFile(file)
      if (text === null) throw new Error(`${page}: the sample's hidden file ${file} is not in ${HIDDEN_FILES_DIR} (synced by the docs pipeline)`)
      return `<textarea class="ws-runnable__hidden-file" data-file="${escape(file)}" hidden v-pre>${escape(text)}</textarea>`
    }).join('')
    return `<div class="ws-runnable"${data}>${html}${files}</div>\n`
  }
}
