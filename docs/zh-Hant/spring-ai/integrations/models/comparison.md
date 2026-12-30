---
title: "聊天模型比較"
---

# 聊天模型比較 {#_title}

下表比較了 Spring AI 的聊天模型整合：

- **輸入**：除了文字之外，模型可接受的內容，請參閱 [多模態](../../multimodality.md)。
- **工具呼叫**：模型是否能呼叫[工具](../../tools/index.md)。
- **串流**：模型是否能以串流方式回傳回答。
- **重試**：呼叫失敗時是否會重試，請參閱 [重試](../../resilience/retry.md)。
- **可觀測性**：模型是否會回報指標與追蹤，請參閱 [可觀測性](../../observability/index.md)。
- **原生結構化輸出**：聊天選項是否支援[提供者原生的結構化輸出](../../structured-output/native.md)。
- **本機**：模型是否可以在您自己的電腦上執行。
- **相容 OpenAI**：該服務是否也提供相容於 OpenAI 的 API。

| 提供者 | 輸入 | 工具呼叫 | 串流 | 重試 | 可觀測性 | 原生結構化輸出 | 本機 | 相容 OpenAI |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [Anthropic](./anthropic/chat.md) | 文字、PDF、圖片 | 是 | 是 | 是 | 是 | 是 | 否 | 否 |
| [Amazon Bedrock Converse](./bedrock/converse.md) | 文字、圖片、影片、文件 | 是 | 是 | 是 | 是 | 是 | 否 | 否 |
| [DeepSeek](./deepseek.md) | 文字 | 是 | 是 | 是 | 是 | 否 | 否 | 是 |
| [Google GenAI](./google-genai/chat.md) | 文字、PDF、圖片、音訊、影片 | 是 | 是 | 是 | 是 | 是 | 否 | 否 |
| [Mistral AI](./mistral-ai/chat.md) | 文字、圖片 | 是 | 是 | 是 | 是 | 是 | 否 | 是 |
| [Ollama](./ollama/chat.md) | 文字、圖片 | 是 | 是 | 是 | 是 | 是 | 是 | 是 |
| [OpenAI Chat Completions](./openai/chat.md) | 文字、圖片、音訊；以文字或音訊回答 | 是 | 是 | 是 | 是 | 是 | 否 | 是 |
| [OpenAI Responses API](./openai/responses.md) | 文字、圖片、PDF；以文字或圖片回答 | 是 | 是 | 是 | 是 | 是 | 否 | - |
| [MiniMax](./anthropic/index.md#_anthropic_compatible_endpoints)，透過 Anthropic 模組 | 文字、圖片 | 是 | 是 | 是 | 是 | 視服務而定 | 否 | 是 |
| [Groq](./openai-compatible/groq.md)，透過 OpenAI 模組 | 文字、圖片 | 是 | 是 | 是 | 是 | 視服務而定 | 否 | 是 |
| [NVIDIA](./openai-compatible/nvidia.md)，透過 OpenAI 模組 | 文字、圖片 | 是 | 是 | 是 | 是 | 視服務而定 | 否 | 是 |
| [Perplexity](./openai-compatible/perplexity.md)，透過 OpenAI 模組 | 文字 | 否 | 是 | 是 | 是 | 視服務而定 | 否 | 是 |
| [Docker Model Runner](./openai-compatible/docker-model-runner.md)，透過 OpenAI 模組 | 視模型而定 | 視模型而定 | 是 | 是 | 是 | 視模型而定 | 是 | 是 |
| [Quixotic AI Jinfer](./jinfer/chat.md)（社群） | 文字、圖片、音訊、影片，視模型而定 | 是 | 是 | 否 | 是 | 是 | 是 | 否 |
| [jitLLM](./jitllm/chat.md)（社群） | 文字 | 是 | 是 | 否 | 是 | 否 | 是 | 否 |

透過其他模組（例如 OpenAI 模組）使用的服務，會使用該模組的聊天選項。
它們是否遵循原生結構化輸出，或是原始提供者的選項，取決於該服務本身。