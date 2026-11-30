import { describe, expect, it, vi } from 'vitest'

vi.mock('vitepress', async (original) => ({ ...(await original<object>()), onContentUpdated: () => {} }))
const { hiddenControls, scrollStep } = await import('../docs/.vitepress/theme/mk-tab-controls')

// docs.koog.ai, llm-parameters at 375px: nine tabs, 926px of them in a 375px bar
describe('the ‹ › buttons of an MkDocs tab bar (P2-59)', () => {
  it('show › while the bar can scroll right, and ‹ once it has scrolled', () => {
    expect(hiddenControls({ scrollLeft: 0, clientWidth: 375, scrollWidth: 926 })).toEqual({ prev: true, next: false })
    expect(hiddenControls({ scrollLeft: 375, clientWidth: 375, scrollWidth: 926 })).toEqual({ prev: false, next: false })
    expect(hiddenControls({ scrollLeft: 551, clientWidth: 375, scrollWidth: 926 })).toEqual({ prev: false, next: true })
  })

  it('show neither on a bar that fits, or one in a tab not shown', () => {
    expect(hiddenControls({ scrollLeft: 0, clientWidth: 688, scrollWidth: 688 })).toEqual({ prev: true, next: true })
    expect(hiddenControls({ scrollLeft: 0, clientWidth: 0, scrollWidth: 0 })).toEqual({ prev: true, next: true })
    // a scroll position rounded half a pixel short of the end
    expect(hiddenControls({ scrollLeft: 550.5, clientWidth: 375, scrollWidth: 926 }).next).toBe(true)
  })

  it('move the bar by its own width', () => {
    expect(scrollStep('next', 375)).toBe(375)
    expect(scrollStep('prev', 375)).toBe(-375)
  })
})
