/**
 * The tool each documentation set is published with upstream, which decides
 * how some of its pages look (the outline beside the page, P2-38) and how its
 * headings are given anchors (the sync pipeline, P3-43).
 *
 * Shared by the site (its theme runs it in the browser) and the pipeline.
 */
export const DOC_FRAMEWORKS = {
  koin: 'Docusaurus',
  kotlin: 'Writerside',
  ktor: 'Writerside',
  sqldelight: 'MKDocs',
  kmp: 'Writerside',
  koog: 'MKDocs',
  coil: 'MKDocs',
  'spring-ai': 'Antora',
} as const

export type DocFramework = (typeof DOC_FRAMEWORKS)[keyof typeof DOC_FRAMEWORKS]

/** The framework of a page, from its path (`ja/kotlin/basic-syntax.md`); null outside the documentation. */
export function docFramework(relativePath: string): DocFramework | null {
  const type = relativePath.split('/').find((part) => Object.hasOwn(DOC_FRAMEWORKS, part))
  return type ? DOC_FRAMEWORKS[type as keyof typeof DOC_FRAMEWORKS] : null
}

/**
 * The class a page carries on VitePress's .Layout (its pageClass, from
 * transformPageData), for the styles that differ by framework, as the arrow
 * after an external link (P2-5): doc-framework--writerside, --mkdocs or
 * --docusaurus; null outside the documentation.
 */
export function docFrameworkClass(relativePath: string): string | null {
  const framework = docFramework(relativePath)
  return framework ? `doc-framework--${framework.toLowerCase()}` : null
}
