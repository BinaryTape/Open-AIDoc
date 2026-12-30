---
title: "模型提供商"
---

# 模型提供商 {#_title}

下表展示了各个提供商集成所实现的[模型类型](../../models/index.md)。
点击链接可查看依赖项、配置属性以及特定于提供商的功能。

| 提供商 | 对话 | 嵌入 | 图像 | 文本转语音 | 转写 | 审核 | 决策 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| [OpenAI](./openai/index.md) | [是](./openai/chat.md) | [是](./openai/embeddings.md) | [是](./openai/image.md) | [是](./openai/speech.md) | [是](./openai/transcription.md) | [是](./openai/moderation.md) | [是](./openai/decision.md) |
| [Anthropic](./anthropic/index.md) | [是](./anthropic/chat.md) |  |  |  |  |  |  |
| [Google GenAI](./google-genai/index.md) | [是](./google-genai/chat.md) | [是](./google-genai/embeddings.md) | [是](./google-genai/image.md) | [是](./google-genai/speech.md) | [是](./google-genai/transcription.md) |  | [是](./google-genai/decision.md) |
| [Google Vertex AI](./vertex-ai/index.md) |  | [是](./vertex-ai/text-embeddings.md) |  |  |  |  |  |
| [Amazon Bedrock](./bedrock/index.md) | [是](./bedrock/converse.md) | [Cohere](./bedrock/cohere-embeddings.md)、[Titan](./bedrock/titan-embeddings.md) |  |  |  |  |  |
| [Mistral AI](./mistral-ai/index.md) | [是](./mistral-ai/chat.md) | [是](./mistral-ai/embeddings.md) |  |  |  | [是](./mistral-ai/moderation.md) |  |
| [Ollama](./ollama/index.md) | [是](./ollama/chat.md) | [是](./ollama/embeddings.md) |  |  |  |  | [是](./ollama/decision.md) |
| [DeepSeek](./deepseek.md) | [是](./deepseek.md) |  |  |  |  |  |  |
| [ElevenLabs](./elevenlabs.md) |  |  |  | [是](./elevenlabs.md) |  |  |  |
| [Stability AI](./stability-ai.md) |  |  | [是](./stability-ai.md) |  |  |  |  |
| [System One](./systemone.md) |  |  |  |  |  |  | [是](./systemone.md) |
| [Transformers (ONNX)](./transformers.md) |  | [是](./transformers.md) |  |  |  |  |  |
| [PostgresML](./postgresml.md) |  | [是](./postgresml.md) |  |  |  |  |  |
| [Quixotic AI Jinfer](./jinfer/index.md)（社区） | [是](./jinfer/chat.md) | [是](./jinfer/embeddings.md) |  | [是](./jinfer/speech.md) | [是](./jinfer/transcription.md) |  | [是](./jinfer/decision.md) |
| [jitLLM](./jitllm/index.md)（社区） | [是](./jitllm/chat.md) |  |  |  |  |  |  |

有关对话模型的逐项功能对比，请参阅[对话模型对比](./comparison.md)。

## 访问模型的其他方式 {#_other_ways_to_reach_a_model}

- 提供与 OpenAI 兼容 API 的服务和本地服务器（如 Groq、NVIDIA、Perplexity 和 Docker Model Runner）通过 OpenAI 模块使用。
  请参阅 [OpenAI 兼容端点](./openai-compatible/index.md)。
- 部署在 Azure 上的 OpenAI 模型通过 OpenAI 模块使用。
  请参阅 [Azure 和 Microsoft Foundry](./openai/azure.md)。
- 在 Spring AI 仓库外部维护的集成列于[社区维护的集成](../community/index.md)下。