import { describe, expect, it, vi } from 'vitest'
import { springAiRewriteHref } from '../docs/.vitepress/link-rewrites/spring-ai.link-rewrite'

// Which Spring AI pages this site has: the pages arrive with the first sync,
// so the test names them instead of reading docs/spring-ai/.
const LOCAL = new Set(['concepts', 'api/chatclient', 'tools/index', 'integrations/models/openai/chat'])
vi.mock('../docs/.vitepress/link-rewrites/link-rewrite-utils', async (importOriginal) => {
  const utils = await importOriginal<typeof import('../docs/.vitepress/link-rewrites/link-rewrite-utils')>()
  return {
    ...utils,
    localDocExists: (_env: any, _docType: string, target: string) => LOCAL.has(target),
  }
})

// Spring AI pages link to each other with relative .md links (written by the
// AsciiDoc conversion) and sometimes with docs.spring.io URLs.
describe('Spring AI links at build time', () => {
  const page = (relativePath: string) => ({ relativePath })

  it('go to a page of this site, in the reader’s language', () => {
    expect(springAiRewriteHref(page('spring-ai/api/chatclient.md'), '../concepts.md#_models')).toBe('/spring-ai/concepts#_models')
    expect(springAiRewriteHref(page('ja/spring-ai/api/prompt.md'), './chatclient.md#_prompt_templates')).toBe('/ja/spring-ai/api/chatclient#_prompt_templates')
    expect(springAiRewriteHref(page('ko/spring-ai/index.md'), 'https://docs.spring.io/spring-ai/reference/api/chatclient.html#x')).toBe('/ko/spring-ai/api/chatclient#x')
  })

  it('go to docs.spring.io for a page this site does not have', () => {
    expect(springAiRewriteHref(page('spring-ai/api/chatclient.md'), './not-mirrored.md')).toBe('https://docs.spring.io/spring-ai/reference/api/not-mirrored.html')
    expect(springAiRewriteHref(page('spring-ai/api/chatclient.md'), '../not-mirrored/index.md#x')).toBe('https://docs.spring.io/spring-ai/reference/not-mirrored/index.html#x')
    expect(springAiRewriteHref(page('spring-ai/index.md'), 'https://docs.spring.io/spring-ai/reference/api/audio.html')).toBe('https://docs.spring.io/spring-ai/reference/api/audio.html')
  })

  // upgrading/archive, mcp/server/stdio-sse: they went to the English site (P1-19)
  it('go to the page upstream moved the one they name to', () => {
    expect(springAiRewriteHref(page('ja/spring-ai/upgrading/archive.md'), 'https://docs.spring.io/spring-ai/reference/api/tools.html#_tool_context')).toBe('/ja/spring-ai/tools/#_tool_context')
    expect(springAiRewriteHref(page('spring-ai/upgrading/archive.md'), 'https://docs.spring.io/spring-ai/reference/api/chat/openai-chat.html')).toBe('/spring-ai/integrations/models/openai/chat')
    expect(springAiRewriteHref(page('spring-ai/mcp/server/stdio-sse.md'), '../../api/tools.md#x')).toBe('/spring-ai/tools/#x')
  })

  it('leave other links and files alone', () => {
    expect(springAiRewriteHref(page('spring-ai/index.md'), 'https://start.spring.io')).toBe('https://start.spring.io')
    expect(springAiRewriteHref(page('spring-ai/index.md'), '#_models')).toBe('#_models')
    expect(springAiRewriteHref(page('spring-ai/index.md'), '/spring-ai/spring-ai-rag.jpg')).toBe('/spring-ai/spring-ai-rag.jpg')
  })
})
