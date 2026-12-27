---
title: "模型 API"
---

# 模型 API {#_title}

Spring AI 為每種類型的 AI 模型定義了具可移植性的介面。
每個供應商整合都實作了這些介面，因此應用程式程式碼可以在不變更呼叫模型程式碼的情況下更換供應商。
聊天、轉錄與文字轉語音模型也能以串流方式輸出結果，且每個實作都會公開其特定於供應商的選項。

![Spring AI 的模型介面](/spring-ai/spring-ai-model-hierarchy.svg)

| 模型類型 | 介面 | 用途 |
| --- | --- | --- |
| [聊天](./chat.md) | `ChatModel` | 針對由訊息組成的提示產生回應。 |
| [嵌入 (Embedding)](./embeddings.md) | `EmbeddingModel` | 將文字轉換為向量以進行相似度搜尋。 |
| [圖片](./image.md) | `ImageModel` | 根據文字產生圖片。 |
| [語音轉錄](./audio/transcription.md) | `TranscriptionModel` | 將語音轉換為文字。 |
| [文字轉語音](./audio/speech.md) | `TextToSpeechModel` | 將文字轉換為語音。 |
| [審查](./moderation.md) | `ModerationModel` | 檢查文字中是否包含潛在的有害內容。 |
| [決策](./decision.md) | `DecisionModel` | 回答「是/否」、選擇題與評分問題。 |

它們全部都建構於 [通用模型 API](./generic-model.md) 之上。

大多數應用程式會透過 [ChatClient](../chatclient/index.md) 與聊天模型進行互動，而不是直接使用 `ChatModel`。

若要查看各供應商實作了哪些模型類型，請參閱[模型供應商](../integrations/models/index.md)。