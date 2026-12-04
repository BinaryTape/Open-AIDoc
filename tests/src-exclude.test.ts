import { readFileSync } from 'node:fs'
import { globSync } from 'glob'
import { describe, expect, it } from 'vitest'

// The files of a documentation that are parts of its pages, not pages: Koog's snippets,
// SQLDelight's common/ ({% include 'common/…' %}). sqldelight.github.io has no page of
// those; ours had 27 in each language, one with a link to a section of the page that
// includes it (verify-anchors, P3-44).
describe('srcExclude', () => {
  const config = readFileSync('docs/.vitepress/config.mts', 'utf8')
  const patterns = [...(config.match(/srcExclude:\s*\[([^\]]*)\]/)?.[1] ?? '').matchAll(/'([^']+)'/g)].map((m) => m[1])

  it('leaves out SQLDelight common/ in every language, and not the pages that include it', () => {
    const common = globSync('{,*/}sqldelight/common/*.md', { cwd: 'docs', posix: true })
    expect(common.length).toBeGreaterThanOrEqual(4 * 27)
    const excluded = new Set(globSync(patterns, { cwd: 'docs', posix: true }))
    expect(common.filter((file) => !excluded.has(file))).toEqual([])

    for (const page of ['sqldelight/android_sqlite/types.md', 'ja/sqldelight/android_sqlite/types.md', 'sqldelight/android_sqlite/index.md']) {
      expect(excluded.has(page), page).toBe(false)
    }
    expect(readFileSync('docs/sqldelight/android_sqlite/types.md', 'utf8')).toContain("{% include 'common/custom_column_types.md' %}")
  })
})
