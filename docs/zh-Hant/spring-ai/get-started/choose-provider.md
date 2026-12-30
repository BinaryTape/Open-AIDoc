# 選擇模型提供者

Spring AI 程式碼是針對可攜式介面編寫的，因此提供者的選擇更偏向於部署層面的考量，而非設計層面的決定。
本頁面可協助你挑選一個作為入門。

## 託管或本機 {#_hosted_or_local}

- **託管提供者**，例如 [OpenAI](../integrations/models/openai/index.md)、[Anthropic](../integrations/models/anthropic/index.md)、[Google GenAI](../integrations/models/google-genai/index.md)、[Mistral AI](../integrations/models/mistral-ai/index.md) 以及 [Amazon Bedrock](../integrations/models/bedrock/index.md)，只需要帳戶和憑據，無需安裝任何其他內容。
- **本機模型**在你的電腦上執行。
  [Ollama](../integrations/models/ollama/index.md) 透過本機 HTTP API 提供模型服務，而 [Transformers (ONNX)](../integrations/models/transformers.md) 則在 JVM 內部計算嵌入向量 (embeddings)。
  社群維護的 [Quixotic AI Jinfer](../integrations/models/jinfer/index.md) 則在 JVM 內部執行聊天、嵌入、音訊與決策模型。
  它們都不需要 API 金鑰。

## 各提供者支援的功能 {#_what_each_provider_supports}

不同提供者所提供的模型類型，以及其聊天模型所支援的功能各有不同。

- [模型提供者](../integrations/models/index.md) 列出了各提供者提供的聊天、嵌入、影像、音訊、審核與決策模型。
- [聊天模型比較](../integrations/models/comparison.md) 比較了各聊天模型在多模態、工具呼叫、串流、結構化輸出等方面的功能支援情況。

## 與 OpenAI 相容的伺服器 {#_openai_compatible_servers}

許多服務與本機伺服器都公開了與 OpenAI 相容的 API。
你可以藉由變更基礎 URL 與模型名稱，透過 OpenAI 模組連線至這些伺服器。
請參閱 [與 OpenAI 相容的端點](../integrations/models/openai-compatible/index.md)。

## 日後切換 {#_switching_later}

若要變更提供者，只需替換 starter 相依性以及 `spring.ai.<provider>.*` 屬性即可。
除非使用了特定提供者的專有選項，否則使用 `ChatClient`、`ChatModel` 或 `EmbeddingModel` 的程式碼均無需變更。

應用程式也可以同時使用多個模型。
請參閱 [使用多個聊天模型](../chatclient/multiple-models.md)。