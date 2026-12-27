---
title: "Anthropic"
---

# Anthropic {#_title}

`spring-ai-anthropic` 模块集成了 Anthropic Claude 模型。
添加 `spring-ai-starter-model-anthropic` starter 即可进行自动配置。

- [聊天](./chat.md)涵盖设置、身份验证、聊天选项、工具调用、流式传输、扩展思考、多模态输入和结构化输出。
- [提示词缓存](./prompt-caching.md)涵盖缓存策略与缓存 token 的使用。
- [引用](./citations.md)涵盖引用文档以及从响应中读取引用。
- [技能与 Web 搜索](./skills-and-web-search.md)涵盖 Anthropic 技能与 Web 搜索工具。

如果您是从该模块的早期实现迁移而来，请参阅[将 Anthropic 模块迁移到官方 Java SDK](../../../upgrading/anthropic-sdk.md)。

## 兼容 Anthropic 的端点 {#_anthropic_compatible_endpoints}

### MiniMax {#_minimax}

自 Spring AI 2.0 起，并且[如 MiniMax 文档中所建议](https://platform.minimax.io/docs/api-reference/text-anthropic-api)，应通过 Anthropic 支持访问 MiniMax 模型。
设置 `spring.ai.anthropic.base-url=https://api.minimax.io/anthropic` 并选择其中一个 MiniMax 模型，例如 `spring.ai.anthropic.chat.model=MiniMax-M3`。