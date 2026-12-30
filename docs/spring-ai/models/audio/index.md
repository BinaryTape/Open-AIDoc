---
title: "音频模型"
---

# 音频模型 {#_title}

Spring AI 包含两种音频模型类型：转录（transcription）将语音转换为文本，文本转语音（text-to-speech）将文本转换为语音。
两者均支持流式传输。

| 模型类型 | 接口与主要方法 | 实现 |
| --- | --- | --- |
| [转录](./transcription.md) | `TranscriptionModel`：`transcribe(Resource)` 返回 `String`；`streamTranscribe(Resource)` 返回 `Flux<String>`。 | [OpenAI](../../integrations/models/openai/transcription.md)、[Google GenAI](../../integrations/models/google-genai/transcription.md)、[Quixotic AI Jinfer](../../integrations/models/jinfer/transcription.md)（社区） |
| [文本转语音](./speech.md) | `TextToSpeechModel`：`call(String)` 以 `byte[]` 形式返回音频；`stream(String)` 返回 `Flux<byte[]>`。 | [OpenAI](../../integrations/models/openai/speech.md)、[ElevenLabs](../../integrations/models/elevenlabs.md)、[Google GenAI](../../integrations/models/google-genai/speech.md)、[Quixotic AI Jinfer](../../integrations/models/jinfer/speech.md)（社区） |

每种模型还提供了一个接收包含选项的 prompt 并返回带有元数据的响应的方法：`call(AudioTranscriptionPrompt)` 和 `call(TextToSpeechPrompt)`。
这两种模型类型的页面对这些内容以及如何编写适用于任意提供商的代码进行了介绍。

支持音频输入的[聊天模型](../chat.md)也可以回答关于录音的问题，请参阅[多模态](../../multimodality.md)。