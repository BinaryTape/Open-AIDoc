# MiniMax Chat

自 Spring AI 2.0 起，且[如 MiniMax 文件中所建議](https://platform.minimax.io/docs/api-reference/text-anthropic-api)，應透過 [Anthropic](./anthropic-chat.md) 支援來存取 MiniMax 模型，設定 `spring.ai.anthropic.base-url=https://api.minimax.io/anthropic`，並將模型自訂為使用 MiniMax 模型之一，例如 `spring.ai.anthropic.chat.model=MiniMax-M3`。