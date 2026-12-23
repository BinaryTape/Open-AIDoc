/**
 * The version label above the title of the Koin pages (P2-91): read from
 * llms.txt on every sync, shown on Koin pages only.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { SiteLocaleConfig } from '../docs/.vitepress/locales.config'
import { docVersionOf, readKoinVersion } from '../docs/.vitepress/utils/doc-version'
import { koinDocsVersion } from '../tools/pipeline/utils/koin-llms.mjs'
import { koinStrategy, syncKoinVersion, VERSION_FILE } from '../tools/pipeline/sync-strategies/strategy-koin.mjs'

const index = (versions: string) => `# Koin\n\n## Key facts\n\n- One. Needs Koin 3.5.\n${versions}\n- Two.\n`

describe('koinDocsVersion', () => {
  it.each([
    // insert-koin.io/llms.txt, 2026-12-24
    ['- Versions: Koin 4.2.2, Koin Compiler Plugin 1.2.1, Kotlin 2.3.20 or later. Check the latest release', '4.2'],
    ['- Versions: Koin 4.10.0, Koin Compiler Plugin 1.2.1', '4.10'],
    ['- Versions: Koin 5.0.', '5.0'],
  ])('reads the minor version of Koin: %s', (line, version) => {
    expect(koinDocsVersion(index(line))).toBe(version)
  })

  it.each(['', '- Versions: Koin Compiler Plugin 1.2.1, Koin 4.2.2', '- Versions: Koin 4', '- Versions: Koin 4.3.0-beta1'])(
    'reads nothing else for it: %s',
    (line) => expect(koinDocsVersion(index(line))).toBeNull()
  )
})

describe('syncKoinVersion', () => {
  let dir: string
  let file: string
  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'koin-version-'))
    file = join(dir, 'koinVer.json')
    vi.spyOn(console, 'log').mockImplementation(() => {})
  })
  afterEach(() => {
    vi.restoreAllMocks()
    rmSync(dir, { recursive: true, force: true })
  })
  const llms = (versions: string) => writeFileSync(join(dir, 'llms.txt'), index(versions))

  it('writes the version and adds the file to the commit', async () => {
    writeFileSync(file, '{ "version": "4.2" }')
    llms('- Versions: Koin 4.3.0, Koin Compiler Plugin 1.3.0')
    const context = { gitAddPaths: new Set<string>() }
    await syncKoinVersion(dir, context, file)
    expect(readKoinVersion(dir)).toBe('4.3')
    expect([...context.gitAddPaths]).toEqual([file])
  })

  it('keeps the last version, with a warning, when llms.txt names none', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    writeFileSync(file, '{ "version": "4.2" }')
    llms('- Something else')
    const context = { gitAddPaths: new Set<string>() }
    await syncKoinVersion(dir, context, file)
    expect(readKoinVersion(dir)).toBe('4.2')
    expect(context.gitAddPaths.size).toBe(0)
    expect(warn).toHaveBeenCalledOnce()
  })

  it('writes nothing on a sidebar-only run', async () => {
    llms('- Versions: Koin 4.3.0')
    await syncKoinVersion(dir, undefined, file)
    expect(existsSync(file)).toBe(false)
  })

  it('runs on every sync', () => {
    expect(koinStrategy.postSync.toString()).toContain('syncKoinVersion(repoPath, context)')
  })
})

describe('the version of a page', () => {
  it('is on the Koin pages of every locale, and no other', () => {
    for (const page of ['koin/intro/index.md', 'ja/koin/intro/index.md', 'zh-Hant/koin/reference/koin-core/modules.md']) {
      expect(docVersionOf(page, '4.2'), page).toBe('4.2')
    }
    for (const page of ['index.md', 'ja/index.md', 'kotlin/home.md', 'ko/koog/index.md']) expect(docVersionOf(page, '4.2'), page).toBeUndefined()
    expect(docVersionOf('koin/intro/index.md', undefined)).toBeUndefined()
  })

  it('is recorded, and has a label in every locale', () => {
    expect(JSON.parse(readFileSync(VERSION_FILE, 'utf8')).version).toMatch(/^\d+\.\d+$/)
    for (const locale of Object.keys(SiteLocaleConfig)) expect(SiteLocaleConfig[locale].messages['page.doc-version'], locale).toBeTruthy()
  })

  it('is absent without a file', () => {
    expect(readKoinVersion(join(tmpdir(), 'no-such-dir'))).toBeUndefined()
  })
})
