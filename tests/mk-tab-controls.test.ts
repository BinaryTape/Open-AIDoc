import { describe, expect, it, vi } from 'vitest'

vi.mock('vitepress', async (original) => ({ ...(await original<object>()), onContentUpdated: () => {} }))
const { hiddenControls, indicatorOf, scrollStep } = await import('../docs/.vitepress/theme/mk-tab-controls')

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

// docs.koog.ai's .tabbed-labels::before: as wide as the selected tab, under it
describe('the line under the selected MkDocs tab (P2-9)', () => {
  it('goes under the tab, as wide as it', () => {
    expect(indicatorOf({ offsetLeft: 0, offsetWidth: 61 })).toEqual({ x: '0px', width: '61px' })
    expect(indicatorOf({ offsetLeft: 122, offsetWidth: 87 })).toEqual({ x: '122px', width: '87px' })
  })

  it('stays where it is while the bar is not shown (a tab in a tab not selected)', () => {
    expect(indicatorOf({ offsetLeft: 0, offsetWidth: 0 })).toBeNull()
    expect(indicatorOf(null)).toBeNull()
  })
})
