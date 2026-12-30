---
title: "OpenAI"
---

# OpenAI {#_title}

`spring-ai-openai` 模組整合了 OpenAI 平台。
加入 `spring-ai-starter-model-openai` starter 即可自動設定它。

所有 OpenAI 模型型別皆共用相同的連線屬性：`spring.ai.openai.api-key` 與 `spring.ai.openai.base-url`。
[OpenAI Chat](./chat.md) 說明了如何取得 API 金鑰以及如何管理它。

| 模型型別 | 頁面 |
| --- | --- |
| 聊天 (Chat) | [Chat](./chat.md)，或 [Responses API](./responses.md) |
| 向量嵌入 (Embedding) | [Embeddings](./embeddings.md) |
| 圖片 (Image) | [圖片產生 (Image Generation)](./image.md) |
| 文字轉語音 (Text to speech) | [文字轉語音 (Text to Speech)](./speech.md) |
| 轉錄 (Transcription) | [轉錄 (Transcription)](./transcription.md) |
| 審核 (Moderation) | [審核 (Moderation)](./moderation.md) |
| 決策 (Decision) | [決策 (Decision)](./decision.md) |

同一個模組也能存取：

- 部署於 Azure 上的 OpenAI 模型，請參閱 [Azure 和 Microsoft Foundry](./azure.md)。
- 其他實作 OpenAI API 的伺服器，請參閱 [相容 OpenAI 的端點 (OpenAI-Compatible Endpoints)](../openai-compatible/index.md)。