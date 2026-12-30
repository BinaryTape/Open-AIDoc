import yaml from 'js-yaml'
import { isGroupCheck, isKnownCheck, type ExerciseCheck } from './exercise-checks.ts'

/**
 * What a Kotlin tour exercise runs with, from the attributes of its code
 * block. Both forms upstream has used:
 *
 *   {kotlin-target-platform="exercise" kotlin-hidden-files="ExerciseUtils.kt"
 *    kotlin-checks-file="tour/…/exercise.checks.yaml"}
 *   {kotlin-target-platform="exercise"
 *    kotlin-hidden-files="ExerciseUtils.kt,tour/…/HelloWorldTest.kt"}
 *
 * The sync pipeline and the site's build both read exercises with this, and
 * it throws on what it does not know: in December 2026 upstream changed the
 * form, and 180 exercises silently became plain code blocks.
 */
export type Exercise = {
  /** Kotlin files the code runs with: helpers, then the JUnit tests */
  files: string[]
  checks: ExerciseCheck[]
}

const KNOWN_ATTRS = new Set([
  'kotlin-runnable', 'kotlin-target-platform', 'kotlin-hidden-files', 'kotlin-checks-file',
  'kotlin-min-compiler-version', 'kotlin-time-deadline',
])

export const isExercise = (attrs: Record<string, string>) =>
  attrs['kotlin-target-platform'] === 'exercise' || 'kotlin-checks-file' in attrs

/** The files a comma-separated attribute names. */
export const fileList = (value: string | undefined) => (value ?? '').split(',').map((file) => file.trim()).filter(Boolean)

/** The checks of a `….checks.yaml` file. */
export function parseChecks(source: string, file: string): ExerciseCheck[] {
  const checks = (yaml.load(source) as { checks?: unknown } | null)?.checks
  if (!Array.isArray(checks) || !checks.length) throw new Error(`${file} has no checks`)
  const validate = (list: ExerciseCheck[]) => {
    for (const check of list) {
      if (!isKnownCheck(String(check?.type))) throw new Error(`${file}: unknown check type "${check?.type}"`)
      if (isGroupCheck(check.type)) {
        if (!Array.isArray(check.checks) || !check.checks.length) throw new Error(`${file}: "${check.type}" has no checks`)
        validate(check.checks)
      } else {
        if (typeof check.value !== 'string') throw new Error(`${file}: "${check.type}" has no value`)
        if (check.type.endsWith('matches')) new RegExp(check.value)
      }
    }
  }
  validate(checks)
  return checks
}

/**
 * @param read The text of a file of the snippets directory, null when missing
 * @throws When a file is missing, or for anything not known here
 */
export function readExercise(attrs: Record<string, string>, read: (file: string) => string | null): Exercise {
  const unknown = Object.keys(attrs).filter((name) => name.startsWith('kotlin-') && !KNOWN_ATTRS.has(name))
  if (unknown.length) throw new Error(`unknown exercise attribute ${unknown.join(', ')}`)
  const text = (file: string) => {
    const content = read(file)
    if (content === null) throw new Error(`the exercise's hidden file ${file} is missing`)
    return content
  }
  const helpers = fileList(attrs['kotlin-hidden-files'])
  const checksFile = attrs['kotlin-checks-file']
  const checks = checksFile ? parseChecks(text(checksFile), checksFile) : []
  const tests = checks.filter((check) => check.type === 'junit').map((check) => check.value!)
  const files = [...new Set([...helpers, ...tests])]
  files.forEach(text)
  // Without a checks file, the test is one of the hidden files
  if (!tests.length && helpers.length < 2) throw new Error('the exercise has no test')
  return { files, checks: checks.filter((check) => check.type !== 'junit') }
}
