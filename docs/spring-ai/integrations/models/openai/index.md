---
title: "OpenAI"
---

# OpenAI {#_title}

`spring-ai-openai` 模块集成了 OpenAI 平台。
添加 `spring-ai-starter-model-openai` starter 即可完成自动配置。

所有 OpenAI 模型类型都共享相同的连接属性：`spring.ai.openai.api-key` 和 `spring.ai.openai.base-url`。
[OpenAI Chat](./chat.md) 介绍了如何获取 API 密钥以及如何管理它。

| 模型类型 | 页面 |
| --- | --- |
| Chat | [Chat](./chat.md) 或 [Responses API](./responses.md) |
| Embedding | [Embeddings](./embeddings.md) |
| 图像 | [图像生成](./image.md) |
| 文本转语音 | [文本转语音](./speech.md) |
| 转录 | [转录](./transcription.md) |
| 内容审核 | [内容审核](./moderation.md) |
| 决策 | [决策](./decision.md) |

该模块还可用于对接：

- 部署在 Azure 上的 OpenAI 模型，请参阅 [Azure 和 Microsoft Foundry](./azure.md)。
- 实现了 OpenAI API 的其他服务器，请参阅 [OpenAI 兼容端点](../openai-compatible/index.md)。