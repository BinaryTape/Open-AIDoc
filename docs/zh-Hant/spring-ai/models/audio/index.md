---
title: "音訊模型"
---

# 音訊模型 {#_title}

Spring AI 具備兩種音訊模型類型：轉錄（transcription）將語音轉換為文字，而文字轉語音（text-to-speech）則將文字轉換為語音。
兩者皆支援串流。

| 模型類型 | 介面與主要方法 | 實作 |
| --- | --- | --- |
| [轉錄](./transcription.md) | `TranscriptionModel`：`transcribe(Resource)` 傳回 `String`；`streamTranscribe(Resource)` 傳回 `Flux<String>`。 | [OpenAI](../../integrations/models/openai/transcription.md)、[Google GenAI](../../integrations/models/google-genai/transcription.md)、[Quixotic AI Jinfer](../../integrations/models/jinfer/transcription.md) (社群) |
| [文字轉語音](./speech.md) | `TextToSpeechModel`：`call(String)` 以 `byte[]` 形式傳回音訊；`stream(String)` 傳回 `Flux<byte[]>`。 | [OpenAI](../../integrations/models/openai/speech.md)、[ElevenLabs](../../integrations/models/elevenlabs.md)、[Google GenAI](../../integrations/models/google-genai/speech.md)、[Quixotic AI Jinfer](../../integrations/models/jinfer/speech.md) (社群) |

每個模型也都提供了一個接受包含選項之提示（prompt）並傳回帶有元資料之回應的方法：`call(AudioTranscriptionPrompt)` 與 `call(TextToSpeechPrompt)`。
這兩種模型類型的頁面介紹了這些方法，以及如何撰寫適用於任何提供者的程式碼。

接受音訊輸入的[聊天模型](../chat.md)也可以回答有關錄音的問題，請參閱[多模態](../../multimodality.md)。