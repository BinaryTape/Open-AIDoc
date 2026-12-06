import { readFileSync } from 'node:fs'
import { createHighlighter } from 'shiki'
import { describe, expect, it } from 'vitest'
import { kotlinDocsDark, kotlinDocsLight } from '../docs/.vitepress/plugins/shiki/kotlin-docs-themes'

// What kotlinlang.org and ktor.io draw (Prism, the kotlin-docs theme; read 12-06),
// against what our Shiki themes give the same code (P2-8).
const injection = JSON.parse(readFileSync('docs/.vitepress/plugins/shiki/shiki-kotlin-punctuation.json', 'utf8'))
const highlighter = await createHighlighter({ themes: [kotlinDocsLight, kotlinDocsDark], langs: [injection, 'kotlin', 'groovy'] })

/** The colour of each listed piece of code, in order of appearance */
function colours(code: string, lang: string, theme: 'light' | 'dark', pieces: string[]) {
  const tokens = highlighter.codeToTokens(code, { lang, theme: theme === 'light' ? kotlinDocsLight : kotlinDocsDark }).tokens.flat()
  let at = 0
  const text = tokens.map((t) => t.content).join('')
  return pieces.map((piece) => {
    at = text.indexOf(piece, at)
    let pos = 0
    const token = tokens.find((t) => (pos += t.content.length) > at)!
    at += piece.length
    return [piece, token.color?.toLowerCase()]
  })
}

const code = `@Serializable
data class User(val name: String) // a user
fun main() {
    routing {
        get("/") { call.respondText("Hi, \${name}") }
    }
    val n = listOf(1, 2).size
}`

describe('code colours as on kotlinlang.org and ktor.io (P2-8)', () => {
  it('colours Kotlin as Prism and the light kotlin-docs theme do', () => {
    expect(colours(code, 'kotlin', 'light', ['@Serializable', 'class', 'User', '(', ':', '//', 'main', 'routing', '{', 'get', '"/"', '.', 'respondText', 'listOf', '1'])).toEqual([
      ['@Serializable', '#067d17'], // annotation (builtin)
      ['class', '#0033b3'], // keyword
      ['User', '#19191c'], // a type is text
      ['(', '#999999'], // punctuation
      [':', '#9a6e3a'], // operator
      ['//', '#8c8c8c'], // comment
      ['main', '#00627a'], // a name before ( is a function
      ['routing', '#19191c'], // …before a trailing lambda it is not
      ['{', '#999999'],
      ['get', '#0033b3'], // a keyword in Prism's Kotlin, as are set, by, to
      ['"/"', '#067d17'], // string
      ['.', '#999999'],
      ['respondText', '#00627a'],
      ['listOf', '#00627a'],
      ['1', '#871094'], // number
    ])
  })

  it("colours Kotlin with ktor.io's Darcula in the dark", () => {
    expect(colours(code, 'kotlin', 'dark', ['@Serializable', 'class', 'User', '(', '//', 'main', '"/"', '1'])).toEqual([
      ['@Serializable', '#e8bf6a'],
      ['class', '#cc7832'],
      ['User', '#a9b7c6'],
      ['(', '#a9b7c6'],
      ['//', '#808080'],
      ['main', '#ffc66d'],
      ['"/"', '#6a8759'],
      ['1', '#6897bb'],
    ])
  })

  it('colours a Gradle Groovy script the same way', () => {
    expect(colours("repositories {\n    mavenCentral()\n}\nversion = '2.5.0'", 'groovy', 'light', ['repositories', '{', 'mavenCentral', "'2.5.0'"])).toEqual([
      ['repositories', '#19191c'],
      ['{', '#999999'],
      ['mavenCentral', '#00627a'],
      ["'2.5.0'", '#067d17'],
    ])
  })
})
