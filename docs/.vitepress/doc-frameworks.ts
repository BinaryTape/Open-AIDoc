/**
 * The tool each documentation set is published with upstream, which decides
 * how some of its pages look (the outline beside the page, P2-38).
 *
 * Apart from docs.config.ts, which imports the link rewrites (Node only), so
 * the theme can use it in the browser.
 */
export const DOC_FRAMEWORKS = {
  koin: 'Docusaurus',
  kotlin: 'Writerside',
  ktor: 'Writerside',
  sqldelight: 'MKDocs',
  kmp: 'Writerside',
  koog: 'MKDocs',
  coil: 'MKDocs',
} as const

export type DocFramework = (typeof DOC_FRAMEWORKS)[keyof typeof DOC_FRAMEWORKS]

/** The framework of a page, from its path (`ja/kotlin/basic-syntax.md`); null outside the documentation. */
export function docFramework(relativePath: string): DocFramework | null {
  const type = relativePath.split('/').find((part) => Object.hasOwn(DOC_FRAMEWORKS, part))
  return type ? DOC_FRAMEWORKS[type as keyof typeof DOC_FRAMEWORKS] : null
}
