---
title: "聊天模型对比"
---

# 聊天模型对比 {#_title}

下表对比了 Spring AI 的聊天模型集成：

- **输入**：模型除文本外接受的内容，请参阅[多模态](../../multimodality.md)。
- **工具调用**：模型是否可以调用[工具](../../tools/index.md)。
- **流式传输**：模型是否可以流式传输其回答。
- **重试**：失败的调用是否会重试，请参阅[重试](../../resilience/retry.md)。
- **可观测性**：模型是否报告指标和跟踪，请参阅[可观测性](../../observability/index.md)。
- **原生结构化输出**：聊天选项是否支持[提供商原生结构化输出](../../structured-output/native.md)。
- **本地**：模型是否可以在您自己的计算机上运行。
- **OpenAI 兼容**：该服务是否还提供兼容 OpenAI 的 API。

| 提供商 | 输入 | 工具调用 | 流式传输 | 重试 | 可观测性 | 原生结构化输出 | 本地 | OpenAI 兼容 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [Anthropic](./anthropic/chat.md) | 文本、PDF、图像 | 是 | 是 | 是 | 是 | 是 | 否 | 否 |
| [Amazon Bedrock Converse](./bedrock/converse.md) | 文本、图像、视频、文档 | 是 | 是 | 是 | 是 | 是 | 否 | 否 |
| [DeepSeek](./deepseek.md) | 文本 | 是 | 是 | 是 | 是 | 否 | 否 | 是 |
| [Google GenAI](./google-genai/chat.md) | 文本、PDF、图像、音频、视频 | 是 | 是 | 是 | 是 | 是 | 否 | 否 |
| [Mistral AI](./mistral-ai/chat.md) | 文本、图像 | 是 | 是 | 是 | 是 | 是 | 否 | 是 |
| [Ollama](./ollama/chat.md) | 文本、图像 | 是 | 是 | 是 | 是 | 是 | 是 | 是 |
| [OpenAI Chat Completions](./openai/chat.md) | 文本、图像、音频；以文本或音频回答 | 是 | 是 | 是 | 是 | 是 | 否 | 是 |
| [OpenAI Responses API](./openai/responses.md) | 文本、图像、PDF；以文本或图像回答 | 是 | 是 | 是 | 是 | 是 | 否 | - |
| [MiniMax](./anthropic/index.md#_anthropic_compatible_endpoints)（通过 Anthropic 模块） | 文本、图像 | 是 | 是 | 是 | 是 | 取决于服务 | 否 | 是 |
| [Groq](./openai-compatible/groq.md)（通过 OpenAI 模块） | 文本、图像 | 是 | 是 | 是 | 是 | 取决于服务 | 否 | 是 |
| [NVIDIA](./openai-compatible/nvidia.md)（通过 OpenAI 模块） | 文本、图像 | 是 | 是 | 是 | 是 | 取决于服务 | 否 | 是 |
| [Perplexity](./openai-compatible/perplexity.md)（通过 OpenAI 模块） | 文本 | 否 | 是 | 是 | 是 | 取决于服务 | 否 | 是 |
| [Docker Model Runner](./openai-compatible/docker-model-runner.md)（通过 OpenAI 模块） | 取决于模型 | 取决于模型 | 是 | 是 | 是 | 取决于模型 | 是 | 是 |
| [Quixotic AI Jinfer](./jinfer/chat.md)（社区） | 文本、图像、音频、视频（取决于模型） | 是 | 是 | 否 | 是 | 是 | 是 | 否 |
| [jitLLM](./jitllm/chat.md)（社区） | 文本 | 是 | 是 | 否 | 是 | 否 | 是 | 否 |

通过另一个模块（例如 OpenAI 模块）使用的服务，会使用该模块的聊天选项。
它们是否遵循原生结构化输出或原始提供商的选项，取决于具体的服务。