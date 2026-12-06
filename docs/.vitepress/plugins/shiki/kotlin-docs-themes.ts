import type { ThemeRegistration } from 'shiki'

/**
 * Code colours as kotlinlang.org and ktor.io draw them (P2-8).
 *
 * Both sites highlight code with Prism and the kotlin-docs theme: IntelliJ's
 * light colours, and Darcula's in ktor.io's dark mode (kotlinlang.org has no
 * dark mode). The colours below are that theme's, read from the sites'
 * stylesheets (12-06); the scopes say which TextMate tokens Shiki's grammars
 * give for what Prism calls a keyword, a function, an annotation and so on.
 *
 *   Prism token                           light     dark
 *   text                                  #19191c   #a9b7c6
 *   comment                               #8c8c8c   #808080
 *   punctuation                           #999999   #a9b7c6
 *   keyword, atrule                       #0033b3   #cc7832
 *   boolean                               #871094   #cc7832
 *   number                                #871094   #6897bb
 *   string, char                          #067d17   #6a8759
 *   operator                              #9a6e3a   #a9b7c6
 *   function                              #00627a   #ffc66d
 *   builtin (Kotlin annotation), tag      #067d17 / #871094   #e8bf6a
 *   property, variable, constant          #871094   #9876aa
 *   attr-name                             #067d17   #a9b7c6
 *   attr-value                            #0033b3   #a5c261
 *   class-name (Java, Groovy)             #000000   #a9b7c6
 *
 * An XML tag's < and > are punctuation in the light theme and part of the tag
 * in the dark one.
 */
type Palette = Record<
  | 'text' | 'comment' | 'punctuation' | 'keyword' | 'boolean' | 'number' | 'string' | 'operator'
  | 'function' | 'annotation' | 'tag' | 'tagPunctuation' | 'property' | 'attrName' | 'attrValue' | 'className',
  string
>

const light: Palette = {
  text: '#19191c',
  comment: '#8c8c8c',
  punctuation: '#999999',
  keyword: '#0033b3',
  boolean: '#871094',
  number: '#871094',
  string: '#067d17',
  operator: '#9a6e3a',
  function: '#00627a',
  annotation: '#067d17',
  tag: '#871094',
  tagPunctuation: '#999999',
  property: '#871094',
  attrName: '#067d17',
  attrValue: '#0033b3',
  className: '#000000',
}

const dark: Palette = {
  text: '#a9b7c6',
  comment: '#808080',
  punctuation: '#a9b7c6',
  keyword: '#cc7832',
  boolean: '#cc7832',
  number: '#6897bb',
  string: '#6a8759',
  operator: '#a9b7c6',
  function: '#ffc66d',
  annotation: '#e8bf6a',
  tag: '#e8bf6a',
  tagPunctuation: '#e8bf6a',
  property: '#9876aa',
  attrName: '#a9b7c6',
  attrValue: '#a5c261',
  className: '#a9b7c6',
}

function theme(name: string, type: 'light' | 'dark', c: Palette): ThemeRegistration {
  const rule = (scope: string[], foreground: string) => ({ scope, settings: { foreground } })
  return {
    name,
    type,
    colors: { 'editor.foreground': c.text, 'editor.background': type === 'light' ? '#ffffff' : '#19191c' },
    fg: c.text,
    bg: type === 'light' ? '#ffffff' : '#19191c',
    tokenColors: [
      rule(['comment', 'punctuation.definition.comment'], c.comment),
      rule(['punctuation', 'meta.brace', 'punctuation.definition.template-expression', 'keyword.operator.navigation'], c.punctuation),
      rule(['keyword', 'storage.type', 'storage.modifier', 'variable.language', 'constant.language.null'], c.keyword),
      rule(['keyword.operator', 'variable.language.wildcard'], c.operator),
      rule(['constant.language.boolean'], c.boolean),
      rule(['constant.numeric'], c.number),
      rule(['string', 'constant.character', 'punctuation.definition.string'], c.string),
      // Inside a string template, the expression is code: Prism leaves it plain.
      rule(['meta.template.expression', 'variable.string-escape'], c.text),
      rule(['entity.name.function', 'support.function', 'meta.method-call.groovy meta.method.groovy'], c.function),
      rule(['entity.name.type.annotation', 'storage.type.annotation', 'meta.declaration.annotation', 'punctuation.definition.annotation'], c.annotation),
      rule(['entity.name.tag'], c.tag),
      rule(['punctuation.definition.tag'], c.tagPunctuation),
      rule(['entity.name.tag.yaml'], c.keyword),
      rule(['variable.other.normal.shell', 'variable.other.bracket.shell', 'punctuation.definition.variable.shell', 'support.type.property-name'], c.property),
      rule(['entity.other.attribute-name'], c.attrName),
      rule(['meta.tag string', 'meta.tag string punctuation.definition.string'], c.attrValue),
      rule(['storage.type.java', 'storage.type.object.array.java', 'entity.name.type.class.java'], c.className),
      // Types, packages and plain names are text in Prism's Kotlin; so are what
      // Prism's YAML, Bash and HTTP leave alone: plain YAML values, commands and
      // their arguments (ktor.io's HOCON is highlighted as Bash), header values.
      rule(['entity.name.type', 'entity.name.package', 'entity.name.class', 'support.class', 'storage.type.generic', 'meta.method-call.groovy storage.type.groovy',
        'storage.type.groovy', 'storage.modifier.import.groovy', 'variable.other.lambda-call', 'variable.other.generic-call',
        'string.unquoted.plain', 'entity.name.function.call.shell', 'entity.name.command.shell', 'string.unquoted.argument.shell', 'string.other.http'], c.text),
    ],
  }
}

export const kotlinDocsLight = theme('kotlin-docs-light', 'light', light)
export const kotlinDocsDark = theme('kotlin-docs-dark', 'dark', dark)
