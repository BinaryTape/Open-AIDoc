import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { REPOS } from '../tools/pipeline/repos.config.mjs'
import { newestRelease, syncedRef } from '../tools/pipeline/utils/release-tags.mjs'

// docs.spring.io/spring-ai/reference shows the newest release: the sync
// follows it instead of a tag moved by hand (P2-104, was stuck on v2.1.0).
const RELEASE = /^v\d+\.\d+\.\d+$/

describe('release tags (P2-104)', () => {
  it('takes the newest release, not a milestone or a release candidate', () => {
    const tags = ['v2.0.4', 'v2.1.0', 'v2.1.0-M1', 'v2.1.0-RC2', 'v2.1.1', 'v2.2.0-M1', 'v1.9.9']
    expect(newestRelease(tags, RELEASE, 'v2.1.0')).toBe('v2.1.1')
  })

  it('compares versions as numbers', () => {
    expect(newestRelease(['v2.1.9', 'v2.1.10', 'v2.10.0', 'v2.9.0'], RELEASE, 'v2.1.0')).toBe('v2.10.0')
  })

  it('never goes back past the release synced last', () => {
    expect(newestRelease(['v2.0.9'], RELEASE, 'v2.1.1')).toBe('v2.1.1')
    expect(newestRelease([], RELEASE, 'v2.1.1')).toBe('v2.1.1')
  })

  it('makes Spring AI follow its releases from v2.1.1', () => {
    const springAi = REPOS.find((r) => r.id === 'spring-ai')!
    expect(springAi.branch).toBe('v2.1.1')
    expect(springAi.followReleases).toEqual(RELEASE)
    expect(REPOS.filter((r) => r.followReleases).map((r) => r.id)).toEqual(['spring-ai'])
  })

  it('reads a release-following upstream at the commit synced last', () => {
    const dir = mkdtempSync(join(tmpdir(), 'checkpoint-'))
    try {
      const lastCheckFile = join(dir, 'last_check.txt')
      const repo = { branch: 'v2.1.1', followReleases: RELEASE, lastCheckFile }
      expect(syncedRef(repo)).toBe('v2.1.1')
      writeFileSync(lastCheckFile, 'abc123\n')
      expect(syncedRef(repo)).toBe('abc123')
      expect(syncedRef({ branch: 'origin/main', lastCheckFile })).toBe('main')
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })
})
