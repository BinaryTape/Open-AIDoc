import { describe, expect, it } from 'vitest'
import { splitSource } from '../tools/pipeline/utils/split-source.mjs'

const section = (heading: string, length: number) => `${heading}\n\n${'x'.repeat(length)}\n\n`

describe('splitSource', () => {
  it('leaves a text no longer than the limit whole', () => {
    const text = section('## A', 50) + section('## B', 50)
    expect(splitSource(text, 1000)).toEqual([text])
  })

  it('splits at H2 headings into parts within the limit that join back to the source', () => {
    const text = 'Intro\n\n' + ['A', 'B', 'C', 'D'].map((name) => section(`## ${name}`, 300)).join('')
    const parts = splitSource(text, 700)

    expect(parts.join('')).toBe(text)
    expect(parts.map((part) => part.length <= 700)).toEqual([true, true])
    expect(parts[1].startsWith('## C')).toBe(true)
  })

  it('does not split at a heading inside a code block', () => {
    const fenced = '## A\n\n```markdown\n## Not a heading\n' + 'x'.repeat(300) + '\n```\n\n'
    const parts = splitSource(fenced + section('## B', 300), 400)

    expect(parts).toEqual([fenced, section('## B', 300)])
  })

  it('splits a section still too long at its H3 headings', () => {
    const big = section('## A', 10) + section('### A1', 300) + section('### A2', 300)
    const parts = splitSource(big + section('## B', 100), 400)

    expect(parts.join('')).toBe(big + section('## B', 100))
    expect(parts.map((part) => part.split('\n')[0])).toEqual(['## A', '### A2', '## B'])
  })
})
