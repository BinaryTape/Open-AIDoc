# MiniMax 聊天

自 Spring AI 2.0 起，且[正如 MiniMax 文档中所推荐的那样](https://platform.minimax.io/docs/api-reference/text-anthropic-api)，应通过 [Anthropic](./anthropic-chat.md) 支持来访问 MiniMax 模型：设置 `spring.ai.anthropic.base-url=https://api.minimax.io/anthropic`，并将模型自定义为使用 MiniMax 模型之一，例如 `spring.ai.anthropic.chat.model=MiniMax-M3`。