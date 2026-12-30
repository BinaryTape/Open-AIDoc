import { describe, expect, it } from 'vitest'
import { rejectionFeedback } from '../tools/pipeline/utils/retry-feedback.mjs'
import { withFeedback } from '../tools/pipeline/translate.mjs'

const fence = (lang: string, code: string) => ['```' + lang, code, '```'].join('\n')

describe('rejectionFeedback', () => {
  // ja mcp/server/stateless: the same block added three times in a row
  it('shows the code block that was added', () => {
    const source = [fence('xml', '<a/>'), 'Set it to `STATELESS`.', fence('java', 'int x;')].join('\n\n')
    const translated = [fence('xml', '<a/>'), '`STATELESS` に設定します。', fence('text', 'protocol=STATELESS'), fence('java', 'int x;')].join('\n\n')
    const feedback = rejectionFeedback(translated, source, ['code blocks 3/2'])
    expect(feedback).toContain('- code blocks 3/2')
    expect(feedback).toContain('They part at code block 2. In the source: (java)\nint x;')
    expect(feedback).toContain('In your translation: (text)\nprotocol=STATELESS')
  })

  it('names the end when the last block was dropped', () => {
    const feedback = rejectionFeedback(fence('java', 'a();'), [fence('java', 'a();'), fence('java', 'b();')].join('\n\n'), ['code blocks 1/2'])
    expect(feedback).toContain('They part at code block 2. In the source: (java)\nb();')
    expect(feedback).toContain('In your translation: (none)')
  })

  it('shows the code a changed block must keep', () => {
    const feedback = rejectionFeedback(fence('yaml', 'alias = x'), fence('yaml', 'alias: x'), ['code block 1 (yaml) changed'])
    expect(feedback).toContain('- Code block 1 must keep its code as in the source: (yaml)\nalias: x')
  })

  it('quotes the paragraph with an open code span', () => {
    const feedback = rejectionFeedback('좋다.\n\n값은 `x 입니다.', 'Fine.\n\nThe value is `x`.', ['unpaired backticks 1'])
    expect(feedback).toContain('in this paragraph of your translation: 값은 `x 입니다.')
  })
})

describe('withFeedback', () => {
  it('leaves a first attempt alone and adds the problems to the next', () => {
    expect(withFeedback('PROMPT', undefined)).toBe('PROMPT')
    expect(withFeedback('PROMPT', '- code blocks 3/2')).toMatch(/^PROMPT\n[\s\S]*rejected[\s\S]*- code blocks 3\/2/)
  })
})
