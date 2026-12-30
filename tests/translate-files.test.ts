import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const generateContent = vi.hoisted(() => vi.fn())
vi.mock('@google/genai', () => ({
  GoogleGenAI: class {
    models = { generateContent }
  },
}))

const section = (n: number, prose: string) =>
  [`## Section ${n}`, '', prose, '', '```kotlin', `val x${n} = ${n}`, '```', ''].join('\n')
const SOURCE = ['[//]: # (title: Guide)', '', ...[1, 2, 3, 4].map((n) => section(n, `Prose ${n}.`))].join('\n')
const COMPLETE = ['[//]: # (title: 指南)', '', ...[1, 2, 3, 4].map((n) => section(n, `正文 ${n}。`))].join('\n')
const SUMMARY = '本页介绍了四个部分。'

const reply = (text: string, finishReason = 'STOP') => ({ text, candidates: [{ finishReason }] })
const apiError = (status: number, message: string) => Object.assign(new Error(message), { status })

const repoConfig = { id: 'demo', docType: 'demo', cloneDir: 'clone', sourceDocRoot: './docs' }
const work = (langs: string[]) => [{ file: 'docs/guide.md', langs }]

let translateFiles: typeof import('../tools/pipeline/translate.mjs').translateFiles
let FatalApiError: typeof import('../tools/pipeline/utils/llm-retry.mjs').FatalApiError
const originalCwd = process.cwd()
let dir: string

beforeAll(async () => {
  dir = mkdtempSync(join(tmpdir(), 'translate-files-'))
  mkdirSync(join(dir, 'clone/docs'), { recursive: true })
  writeFileSync(join(dir, 'clone/docs/guide.md'), SOURCE)
  process.chdir(dir)
  ;({ translateFiles } = await import('../tools/pipeline/translate.mjs'))
  ;({ FatalApiError } = await import('../tools/pipeline/utils/llm-retry.mjs'))
})

afterAll(() => {
  process.chdir(originalCwd)
  rmSync(dir, { recursive: true, force: true })
})

beforeEach(() => {
  generateContent.mockReset()
  rmSync(join(dir, 'docs'), { recursive: true, force: true })
})

describe('translateFiles', () => {
  it('asks again after an incomplete translation and writes the complete one', async () => {
    generateContent.mockResolvedValueOnce(reply(SUMMARY)).mockResolvedValue(reply(COMPLETE))

    const { translatedPaths, pending } = await translateFiles(repoConfig, work(['zh-Hans']))

    expect(generateContent).toHaveBeenCalledTimes(2)
    expect(pending).toEqual({})
    expect(translatedPaths).toHaveLength(1)
    expect(readFileSync(join(dir, 'docs/demo/guide.md'), 'utf8')).toContain('正文 4。')

    // The second attempt is told what was wrong with the first
    const [first, second] = generateContent.mock.calls.map(([request]) => request.contents)
    expect(first).not.toContain('was rejected')
    expect(second).toContain('- headings 0/4')
  })

  it('puts right what the source settles, without asking again', async () => {
    generateContent.mockResolvedValue(reply(COMPLETE.replace('val x2 = 2', 'val x2 := 2')))

    const { pending } = await translateFiles(repoConfig, work(['zh-Hans']))

    expect(generateContent).toHaveBeenCalledTimes(1)
    expect(pending).toEqual({})
    expect(readFileSync(join(dir, 'docs/demo/guide.md'), 'utf8')).toContain('val x2 = 2')
  })

  it('keeps the current translation when no complete one arrives, and leaves it pending', async () => {
    mkdirSync(join(dir, 'docs/ja/demo'), { recursive: true })
    writeFileSync(join(dir, 'docs/ja/demo/guide.md'), 'previous translation')
    generateContent.mockResolvedValue(reply(SUMMARY))

    const { translatedPaths, pending } = await translateFiles(repoConfig, work(['ja']))

    expect(generateContent).toHaveBeenCalledTimes(3)
    expect(translatedPaths).toEqual([])
    expect(pending['docs/guide.md'].langs).toEqual(['ja'])
    expect(pending['docs/guide.md'].reason).toMatch(/^incomplete translation: headings 0\/4/)
    expect(readFileSync(join(dir, 'docs/ja/demo/guide.md'), 'utf8')).toBe('previous translation')
  })

  it('translates the other languages when one of them fails', async () => {
    generateContent.mockImplementation(async ({ contents }: { contents: string }) => {
      if (contents.includes('Korean')) throw apiError(400, 'Request contains an invalid argument.')
      return reply(COMPLETE)
    })

    const { translatedPaths, pending } = await translateFiles(repoConfig, work(['zh-Hans', 'ko', 'ja']))

    expect(translatedPaths).toHaveLength(2)
    expect(pending).toEqual({ 'docs/guide.md': { langs: ['ko'], reason: 'Request contains an invalid argument.' } })
  })

  it('does not retry an output cut off at the token limit', async () => {
    generateContent.mockResolvedValue(reply(COMPLETE.slice(0, 40), 'MAX_TOKENS'))

    const { pending } = await translateFiles(repoConfig, work(['zh-Hans']))

    expect(generateContent).toHaveBeenCalledTimes(1)
    expect(pending['docs/guide.md'].reason).toMatch(/token limit/)
  })

  it('stops the run when the API key is rejected', async () => {
    generateContent.mockRejectedValue(apiError(400, 'API key not valid. Please pass a valid API key.'))

    await expect(translateFiles(repoConfig, work(['zh-Hans', 'ja']))).rejects.toBeInstanceOf(FatalApiError)
  })


  it('skips a source removed upstream instead of queueing it again', async () => {
    const { pending } = await translateFiles(repoConfig, [{ file: 'docs/gone.md', langs: ['ja'] }])

    expect(generateContent).not.toHaveBeenCalled()
    expect(pending).toEqual({})
    expect(existsSync(join(dir, 'docs/ja/demo/gone.md'))).toBe(false)
  })
})

// Four sections of 25 000 characters: past PART_CHARS, so translated two at a time.
describe('translateFiles, for a page too long for one request', () => {
  const longSection = (n: number) => section(n, `Prose ${n}. ${'x'.repeat(25_000)}`)
  const LONG = ['[//]: # (title: Guide)', '', ...[1, 2, 3, 4].map(longSection)].join('\n')
  // Translates the sections a request holds, as a model would (the prompt
  // indents the first line of the source, so a heading is not matched at ^)
  const translateParts = async ({ contents }: { contents: string }) => {
    const numbers = [...contents.matchAll(/## Section (\d+)$/gm)].map((match) => Number(match[1]))
    const title = contents.includes('(title: Guide)') ? ['[//]: # (title: 指南)', ''] : []
    return reply([...title, ...numbers.map((n) => section(n, `正文 ${n}。`))].join('\n'))
  }
  let rejects: string

  beforeAll(() => {
    writeFileSync(join(dir, 'clone/docs/long.md'), LONG)
  })

  beforeEach(() => {
    rejects = mkdtempSync(join(tmpdir(), 'rejected-'))
    process.env.TRANSLATION_REJECTS_DIR = rejects
  })

  afterEach(() => {
    delete process.env.TRANSLATION_REJECTS_DIR
    rmSync(rejects, { recursive: true, force: true })
  })

  it('translates it in parts and writes them joined in order', async () => {
    generateContent.mockImplementation(translateParts)

    const { translatedPaths, pending } = await translateFiles(repoConfig, [{ file: 'docs/long.md', langs: ['ja'] }])

    expect(generateContent).toHaveBeenCalledTimes(2)
    expect(pending).toEqual({})
    expect(translatedPaths).toHaveLength(1)
    const written = readFileSync(join(dir, 'docs/ja/demo/long.md'), 'utf8')
    expect([...written.matchAll(/正文 (\d)。/g)].map((match) => match[1])).toEqual(['1', '2', '3', '4'])
    expect(written.startsWith('[//]: # (title: 指南)')).toBe(true)
  })

  it('asks again only for a rejected part, and keeps the rejected text', async () => {
    let calls = 0
    generateContent.mockImplementation(async (request: { contents: string }) =>
      ++calls === 2 ? reply(`## Section 3\n\n${SUMMARY}\n\n\`\`\`kotlin\nval x3 = 3\n`) : translateParts(request))

    const { translatedPaths, pending } = await translateFiles(repoConfig, [{ file: 'docs/long.md', langs: ['ja'] }])

    expect(generateContent).toHaveBeenCalledTimes(3)
    expect(pending).toEqual({})
    expect(translatedPaths).toHaveLength(1)
    expect(readFileSync(join(rejects, 'reasons.tsv'), 'utf8')).toBe(
      'ja\tdocs/long.md\t1\tincomplete translation (part 2/2): unclosed code block; code blocks 0/2; Markdown headings lost once parsed 1\n')
    expect(readFileSync(join(rejects, 'ja/docs/long.md.1.md'), 'utf8')).toContain(SUMMARY)
  })
})

// The page check stands in for utils/page-check.mjs (the site's own one is
// covered in page-check.test.ts): the page fails while it has an unclosed <div>.
describe('translateFiles, checking that pages build', () => {
  const UNCLOSED = `${COMPLETE}\n<div class="note">\n`
  const checked: string[] = []
  const pageCheck = async (relativePath: string, content: string) => {
    checked.push(relativePath)
    return content.includes('<div class="note">') ? ['Vue: Element is missing end tag.'] : []
  }

  beforeEach(() => {
    checked.length = 0
  })

  it('asks again when the translation would not build, then writes one that does', async () => {
    generateContent.mockResolvedValueOnce(reply(UNCLOSED)).mockResolvedValue(reply(COMPLETE))

    const { translatedPaths, pending } = await translateFiles(repoConfig, work(['ja']), { pageCheck })

    expect(generateContent).toHaveBeenCalledTimes(2)
    expect(pending).toEqual({})
    expect(translatedPaths).toHaveLength(1)
    expect(checked).toEqual(['ja/demo/guide.md', 'ja/demo/guide.md'])
  })

  it('keeps the current translation when no answer builds, and says why', async () => {
    mkdirSync(join(dir, 'docs/ja/demo'), { recursive: true })
    writeFileSync(join(dir, 'docs/ja/demo/guide.md'), 'previous translation')
    generateContent.mockResolvedValue(reply(UNCLOSED))

    const { translatedPaths, pending } = await translateFiles(repoConfig, work(['ja']), { pageCheck })

    expect(generateContent).toHaveBeenCalledTimes(3)
    expect(translatedPaths).toEqual([])
    expect(pending['docs/guide.md']).toEqual({ langs: ['ja'], reason: 'does not build: Vue: Element is missing end tag.' })
    expect(readFileSync(join(dir, 'docs/ja/demo/guide.md'), 'utf8')).toBe('previous translation')
  })

  // Five upstream sources would not build as they are (a bare `<maker>`, a
  // doubled attribute, ...) while their translations, mended by the model, do.
  it('checks the translation, not a source that would not build itself', async () => {
    writeFileSync(join(dir, 'clone/docs/broken.md'), `${SOURCE}\n<div class="note">\n`)
    generateContent.mockResolvedValue(reply(COMPLETE))

    const { translatedPaths, pending } = await translateFiles(repoConfig, [{ file: 'docs/broken.md', langs: ['ja'] }], { pageCheck })

    expect(translatedPaths).toHaveLength(1)
    expect(pending).toEqual({})
  })
})
