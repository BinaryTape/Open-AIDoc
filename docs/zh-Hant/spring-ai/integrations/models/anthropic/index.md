---
title: "Anthropic"
---

# Anthropic {#_title}

`spring-ai-anthropic` 模組整合了 Anthropic Claude 模型。
加入 `spring-ai-starter-model-anthropic` starter 即可進行自動設定。

- [Chat](./chat.md) 涵蓋設定、驗證、聊天選項、工具呼叫、串流、擴展思考、多模態輸入與結構化輸出。
- [Prompt Caching](./prompt-caching.md) 涵蓋快取策略與快取權杖（token）使用量。
- [Citations](./citations.md) 涵蓋引用文件以及從回應中讀取引用內容。
- [Skills and Web Search](./skills-and-web-search.md) 涵蓋 Anthropic skills 與網路搜尋工具。

若您是從該模組的舊版實作進行遷移，請參閱[將 Anthropic 模組遷移至官方 Java SDK](../../../upgrading/anthropic-sdk.md)。

## 與 Anthropic 相容的端點 {#_anthropic_compatible_endpoints}

### MiniMax {#_minimax}

自 Spring AI 2.0 起，[依照 MiniMax 文件的建議](https://platform.minimax.io/docs/api-reference/text-anthropic-api)，應透過 Anthropic 支援來存取 MiniMax 模型。
請設定 `spring.ai.anthropic.base-url=https://api.minimax.io/anthropic` 並選取其中一個 MiniMax 模型，例如 `spring.ai.anthropic.chat.model=MiniMax-M3`。