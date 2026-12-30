import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { applyRepoArtifacts, exportRepoChanges } from '../tools/pipeline/sync-artifacts.mjs'

const PENDING = '.github/last_check_demo.pending.json'
const originalCwd = process.cwd()
let dir: string

const git = (...args: string[]) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', ...args], { cwd: dir, encoding: 'utf8', stdio: 'pipe' })
const context = (added: string[], removed: string[]) => ({
  repos: [{ id: 'demo', sidebarId: 'demo' }],
  tasks: [],
  pendingReport: [],
  gitAddPaths: new Set(added),
  gitRemovePaths: new Set(removed),
})

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'sync-artifacts-'))
  for (const folder of ['.github', 'docs/.vitepress/locales', 'docs/.vitepress/sidebar']) mkdirSync(join(dir, folder), { recursive: true })
  writeFileSync(join(dir, 'docs/.vitepress/locales/en.json'), '{}\n')
  writeFileSync(join(dir, PENDING), '{"old.md":{}}\n')
  git('init', '-q')
  git('add', '-A')
  git('commit', '-qm', 'start')
  process.chdir(dir)
})

afterEach(() => {
  process.chdir(originalCwd)
  rmSync(dir, { recursive: true, force: true })
})

describe('a file one sync both removes and writes', () => {
  // The 12-27 sync: moved pages emptied Spring AI's pending file, failed
  // translations wrote it again, and three pages were never retried
  it('commits a pending file written again after the stale pages emptied it', async () => {
    writeFileSync(join(dir, PENDING), '{"new.md":{}}\n')
    const artifact = join(dir, 'artifacts/sync-demo')
    const summary = await exportRepoChanges(context([PENDING], [PENDING]), artifact)
    expect(summary.files).toEqual([PENDING])
    expect(summary.deleted).toEqual([])

    git('reset', '-q', '--hard')
    await applyRepoArtifacts(join(dir, 'artifacts'), ['demo'])
    expect(readFileSync(join(dir, PENDING), 'utf8')).toContain('new.md')
  })

  it('removes a pending file written first and emptied later', async () => {
    rmSync(join(dir, PENDING))
    const summary = await exportRepoChanges(context([PENDING], [PENDING]), join(dir, 'artifacts/sync-demo'))
    expect(summary.files).toEqual([])
    expect(summary.deleted).toEqual([PENDING])
    expect(existsSync(join(dir, PENDING))).toBe(false)
  })
})
