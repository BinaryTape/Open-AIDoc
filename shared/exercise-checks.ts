/**
 * The requirements of a Kotlin tour exercise besides its JUnit test
 * (kotlin-checks-file="….checks.yaml"), and which of them a run leaves
 * unmet. No imports: the browser runs this too (theme/kotlin-playground.ts).
 *
 * Every check states what must hold, as on kotlinlang.org:
 *
 *   source-matches, source-not-matches    a regular expression, on the code
 *   source-contains, source-not-contains  a text in the code
 *   error-…                               the same, on the compiler's errors;
 *                                         never holds for code that compiles
 *   and, or, not-and, not-or              on the `checks` below it
 */
export type ExerciseCheck = {
  type: string
  value?: string
  checks?: ExerciseCheck[]
  /** HTML in the page, Markdown in the file */
  title?: string
  message?: string
}

export type ExerciseRun = {
  source: string
  /** The compiler's errors; the code did not compile when there are any */
  errors: string[]
  testsPassed: boolean
}

const GROUPS: Record<string, (met: boolean[]) => boolean> = {
  and: (met) => met.every(Boolean),
  or: (met) => met.some(Boolean),
  'not-and': (met) => !met.every(Boolean),
  'not-or': (met) => !met.some(Boolean),
}

const TEXT_CHECK = /^(source|error)-(not-)?(matches|contains)$/

export const isGroupCheck = (type: string) => Object.hasOwn(GROUPS, type)
export const isKnownCheck = (type: string) => type === 'junit' || isGroupCheck(type) || TEXT_CHECK.test(type)

function isMet(check: ExerciseCheck, run: ExerciseRun): boolean {
  if (isGroupCheck(check.type)) return GROUPS[check.type]((check.checks ?? []).map((c) => isMet(c, run)))
  if (check.type === 'junit') return !run.errors.length && run.testsPassed
  const [, subject, not, how] = check.type.match(TEXT_CHECK) ?? []
  if (subject === 'error' && !run.errors.length) return false
  const text = subject === 'error' ? run.errors.join('\n') : run.source
  const value = check.value ?? ''
  return (how === 'contains' ? text.includes(value) : new RegExp(value).test(text)) !== Boolean(not)
}

const usesErrors = (checks: ExerciseCheck[]): boolean =>
  checks.some((c) => c.type.startsWith('error-') || usesErrors(c.checks ?? []))

/**
 * The checks to tell the reader about after a run, as kotlinlang.org does:
 * - code that does not compile: all unmet ones, if the exercise has a check on
 *   compiler errors at all; else the errors speak for themselves
 * - a failed test: its own message is about the result, so not the ones about
 *   how the code is written
 */
export function unmetChecks(checks: ExerciseCheck[], run: ExerciseRun): ExerciseCheck[] {
  if (run.errors.length && !usesErrors(checks)) return []
  return checks.filter((check) =>
    check.type !== 'junit' && !isMet(check, run) &&
    (run.errors.length > 0 || run.testsPassed || !check.type.startsWith('source-')))
}
