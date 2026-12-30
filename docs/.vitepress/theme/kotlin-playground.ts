import { onMounted, watch } from 'vue'
import { useRoute } from 'vitepress'
import { unmetChecks, type ExerciseCheck } from '../../../shared/exercise-checks'
import { decodeSampleRanges, withSampleMarkers } from '../utils/runnable-code'

/**
 * Turns the runnable Kotlin samples of a page (`div.ws-runnable`, from
 * markdown-it-ws-runnable.ts) into Kotlin Playground editors, as on
 * kotlinlang.org: run button, editable code, output, the code outside
 * `//sampleStart`…`//sampleEnd` folded.
 *
 * - Only in the browser and after hydration (the server HTML keeps the
 *   highlighted block), and only once a sample is about to scroll into view:
 *   a page can hold 30 of them, and the Playground script (~150 KB gzipped)
 *   is fetched on the first one.
 * - The highlighted block stays in the page, hidden, until the editor is up;
 *   if Playground fails to load, it is what the reader keeps.
 * - IntelliJ IDEA's light or Darcula theme follows the site's; switching
 *   rebuilds the editors (edits are lost).
 * - Code runs on JetBrains' public compiler service (api.kotlinlang.org),
 *   like on kotlinlang.org, when the reader presses Run.
 */
type Playground = (target: Element, options?: Record<string, unknown>) => Promise<unknown>

let playground: Promise<Playground> | undefined
let visible: IntersectionObserver | undefined

const loadPlayground = () => (playground ??= import('kotlin-playground').then((module: any) => module.default ?? module))

const isDark = () => document.documentElement.classList.contains('dark')

/** What Playground calls during a run, for an exercise with requirements besides its test. */
function checkRuns(sample: HTMLElement, editor: HTMLElement) {
  const checks: ExerciseCheck[] = JSON.parse(sample.dataset.checks ?? '[]')
  if (!checks.length) return {}

  const panel = document.createElement('div')
  panel.className = 'ws-runnable__unmet'
  panel.setAttribute('role', 'status')
  editor.append(panel)

  let playground: any
  let testsPassed: boolean | undefined
  let timer = 0
  const clear = () => {
    clearTimeout(timer)
    panel.replaceChildren()
    sample.classList.remove('is-unmet')
  }
  const show = () => {
    const errors: string[] = (playground?.state.errors ?? [])
      .filter((error: any) => error.severity === 'ERROR').map((error: any) => plain(error.message))
    // Neither: the compiler service did not answer
    if (!errors.length && testsPassed === undefined) return
    const unmet = unmetChecks(checks, { source: playground.getCode(), errors, testsPassed: testsPassed === true })
    if (!unmet.length) return
    // They stand in for "Passed" and for the compiler's errors, not for what a failed test says
    sample.classList.toggle('is-unmet', errors.length > 0 || testsPassed === true)
    const heading = document.createElement('p')
    heading.className = 'ws-runnable__unmet-heading'
    heading.textContent = sample.dataset.checksLabel ?? ''
    panel.replaceChildren(heading, ...unmet.map((check) => {
      const item = document.createElement('div')
      item.innerHTML = `<p><strong>${check.title ?? ''}</strong></p>${check.message ?? ''}`
      return item
    }))
  }
  // Playground stores the errors right after these calls
  const showSoon = () => {
    clearTimeout(timer)
    timer = window.setTimeout(show)
  }
  return {
    getInstance: (instance: any) => { playground = instance },
    onRun: () => {
      clear()
      testsPassed = undefined
      // A request that fails would leave those of the run before
      if (playground) playground.state.errors = []
    },
    onTestPassed: () => { testsPassed = true; showSoon() },
    onTestFailed: () => { testsPassed = false; showSoon() },
    onError: showSoon,
    onCloseConsole: clear,
  }
}

/** A compiler message without its HTML entities. */
const plain = (message: string) => new DOMParser().parseFromString(message.replace(/</g, '&lt;'), 'text/html').body.textContent ?? ''

async function mount(sample: HTMLElement) {
  const block = sample.querySelector(':scope > div[class*="language-"]')
  const code = block?.querySelector('pre code')?.textContent
  if (code == null) return
  sample.dataset.wsPlayground = 'mounted'

  const target = document.createElement('code')
  target.textContent = withSampleMarkers(code.replace(/\n$/, ''), decodeSampleRanges(sample.dataset.sample))
  target.setAttribute('theme', isDark() ? 'darcula' : 'idea')
  target.setAttribute('data-crosslink', 'enabled')
  if (sample.dataset.minCompilerVersion) target.setAttribute('data-min-compiler-version', sample.dataset.minCompilerVersion)
  // The Kotlin tour's exercises run as JUnit tests with files the reader
  // does not see, which Playground takes as hidden dependencies (P1-13)
  if (sample.dataset.targetPlatform) target.setAttribute('data-target-platform', sample.dataset.targetPlatform)
  for (const file of sample.querySelectorAll<HTMLTextAreaElement>(':scope > textarea.ws-runnable__hidden-file')) {
    const dependency = document.createElement('textarea')
    dependency.className = 'hidden-dependency'
    dependency.textContent = file.value
    target.append(dependency)
  }
  const editor = document.createElement('div')
  editor.className = 'ws-runnable__editor'
  editor.append(target)
  sample.append(editor)

  try {
    await (await loadPlayground())(target, { ...checkRuns(sample, editor), callback: () => sample.classList.add('is-mounted') })
  } catch (error) {
    console.error('Kotlin Playground:', error)
    editor.remove()
    sample.classList.remove('is-mounted')
  }
}

function unmount(sample: HTMLElement) {
  sample.querySelector(':scope > .ws-runnable__editor')?.remove()
  sample.classList.remove('is-mounted', 'is-unmet')
  delete sample.dataset.wsPlayground
}

/** Waits for each sample of the page that has no editor yet to come near the viewport. */
function watchSamples() {
  visible ??= new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      visible!.unobserve(entry.target)
      mount(entry.target as HTMLElement)
    }
  }, { rootMargin: '200px 0px' })
  for (const sample of document.querySelectorAll<HTMLElement>('.vp-doc .ws-runnable:not([data-ws-playground])')) {
    sample.dataset.wsPlayground = 'waiting'
    visible.observe(sample)
  }
}

export function useKotlinPlayground() {
  const route = useRoute()
  onMounted(() => {
    watchSamples()
    // The new page's content is in the DOM by the time a post-flush watcher runs.
    watch(() => route.path, watchSamples, { flush: 'post' })

    let dark = isDark()
    new MutationObserver(() => {
      if (isDark() === dark) return
      dark = isDark()
      for (const sample of document.querySelectorAll<HTMLElement>('.vp-doc .ws-runnable[data-ws-playground="mounted"]')) {
        unmount(sample)
        mount(sample)
      }
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
  })
}
