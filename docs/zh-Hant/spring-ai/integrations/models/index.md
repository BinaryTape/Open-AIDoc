---
title: "模型提供者"
---

# 模型提供者 {#_title}

下表顯示了各提供者整合所實作的[模型類型](../../models/index.md)。
請點選連結以查看相依性、配置屬性以及各提供者的專屬功能。

| 提供者 | 聊天 | 嵌入 | 圖像 | 文字轉語音 | 轉錄 | 內容審查 | 決策 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| [OpenAI](./openai/index.md) | [是](./openai/chat.md) | [是](./openai/embeddings.md) | [是](./openai/image.md) | [是](./openai/speech.md) | [是](./openai/transcription.md) | [是](./openai/moderation.md) | [是](./openai/decision.md) |
| [Anthropic](./anthropic/index.md) | [是](./anthropic/chat.md) |  |  |  |  |  |  |
| [Google GenAI](./google-genai/index.md) | [是](./google-genai/chat.md) | [是](./google-genai/embeddings.md) | [是](./google-genai/image.md) | [是](./google-genai/speech.md) | [是](./google-genai/transcription.md) |  | [是](./google-genai/decision.md) |
| [Google Vertex AI](./vertex-ai/index.md) |  | [是](./vertex-ai/text-embeddings.md) |  |  |  |  |  |
| [Amazon Bedrock](./bedrock/index.md) | [是](./bedrock/converse.md) | [Cohere](./bedrock/cohere-embeddings.md), [Titan](./bedrock/titan-embeddings.md) |  |  |  |  |  |
| [Mistral AI](./mistral-ai/index.md) | [是](./mistral-ai/chat.md) | [是](./mistral-ai/embeddings.md) |  |  |  | [是](./mistral-ai/moderation.md) |  |
| [Ollama](./ollama/index.md) | [是](./ollama/chat.md) | [是](./ollama/embeddings.md) |  |  |  |  | [是](./ollama/decision.md) |
| [DeepSeek](./deepseek.md) | [是](./deepseek.md) |  |  |  |  |  |  |
| [ElevenLabs](./elevenlabs.md) |  |  |  | [是](./elevenlabs.md) |  |  |  |
| [Stability AI](./stability-ai.md) |  |  | [是](./stability-ai.md) |  |  |  |  |
| [System One](./systemone.md) |  |  |  |  |  |  | [是](./systemone.md) |
| [Transformers (ONNX)](./transformers.md) |  | [是](./transformers.md) |  |  |  |  |  |
| [PostgresML](./postgresml.md) |  | [是](./postgresml.md) |  |  |  |  |  |
| [Quixotic AI Jinfer](./jinfer/index.md) (社群) | [是](./jinfer/chat.md) | [是](./jinfer/embeddings.md) |  | [是](./jinfer/speech.md) | [是](./jinfer/transcription.md) |  | [是](./jinfer/decision.md) |
| [jitLLM](./jitllm/index.md) (社群) | [是](./jitllm/chat.md) |  |  |  |  |  |  |

如需聊天模型的逐項功能比較，請參閱[聊天模型比較](./comparison.md)。

## 存取模型的其他方式 {#_other_ways_to_reach_a_model}

- 提供 OpenAI 相容 API 的服務與本機伺服器（例如 Groq、NVIDIA、Perplexity 與 Docker Model Runner），均可透過 OpenAI 模組使用。
  請參閱 [OpenAI 相容端點](./openai-compatible/index.md)。
- 部署在 Azure 上的 OpenAI 模型可透過 OpenAI 模組使用。
  請參閱 [Azure 與 Microsoft Foundry](./openai/azure.md)。
- 在 Spring AI 存儲庫之外維護的整合，列於[社群維護的整合](../community/index.md)中。