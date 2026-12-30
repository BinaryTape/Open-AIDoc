---
title: "模型 API"
---

# 模型 API {#_title}

Spring AI 为每种类型的 AI 模型定义了可移植的接口。
每个提供商集成均实现了这些接口，因此应用程序代码可以在不更改调用模型的代码的情况下更换提供商。
聊天、语音转录与文本转语音模型还可以流式传输其输出，并且每个实现都公开了其特定于提供商的选项。

![Spring AI 的模型接口](/spring-ai/spring-ai-model-hierarchy.svg)

| 模型类型 | 接口 | 用途 |
| --- | --- | --- |
| [聊天](./chat.md) | `ChatModel` | 针对由消息构成的提示词生成响应。 |
| [嵌入](./embeddings.md) | `EmbeddingModel` | 将文本转换为用于相似度搜索的向量。 |
| [图像](./image.md) | `ImageModel` | 根据文本生成图像。 |
| [语音转录](./audio/transcription.md) | `TranscriptionModel` | 将语音转换为文本。 |
| [文本转语音](./audio/speech.md) | `TextToSpeechModel` | 将文本转换为语音。 |
| [内容审核](./moderation.md) | `ModerationModel` | 检查文本中是否包含潜在有害内容。 |
| [决策](./decision.md) | `DecisionModel` | 回答是/否、选择以及评分问题。 |

它们都构建在[通用模型 API](./generic-model.md)之上。

大多数应用程序通过 [ChatClient](../chatclient/index.md) 与聊天模型进行交互，而不是直接使用 `ChatModel`。

要查看哪个提供商实现了哪种模型类型，请转到[模型提供商](../integrations/models/index.md)。