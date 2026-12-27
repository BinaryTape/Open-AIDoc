---
title: "오디오 모델"
---

# 오디오 모델 {#_title}

Spring AI는 두 가지 오디오 모델 유형을 제공합니다. 음성을 텍스트로 변환하는 전사(transcription)와 텍스트를 음성으로 변환하는 텍스트 음성 변환(text-to-speech)입니다.
두 모델 모두 스트리밍을 지원합니다.

| 모델 유형 | 인터페이스 및 주요 메서드 | 구현체 |
| --- | --- | --- |
| [전사(Transcription)](./transcription.md) | `TranscriptionModel`: `transcribe(Resource)`는 `String`을 반환하고, `streamTranscribe(Resource)`는 `Flux<String>`을 반환합니다. | [OpenAI](../../integrations/models/openai/transcription.md), [Google GenAI](../../integrations/models/google-genai/transcription.md), [Quixotic AI Jinfer](../../integrations/models/jinfer/transcription.md) (커뮤니티) |
| [텍스트 음성 변환(Text to speech)](./speech.md) | `TextToSpeechModel`: `call(String)`은 오디오를 `byte[]`로 반환하고, `stream(String)`은 `Flux<byte[]>`를 반환합니다. | [OpenAI](../../integrations/models/openai/speech.md), [ElevenLabs](../../integrations/models/elevenlabs.md), [Google GenAI](../../integrations/models/google-genai/speech.md), [Quixotic AI Jinfer](../../integrations/models/jinfer/speech.md) (커뮤니티) |

각 모델에는 옵션이 포함된 프롬프트를 받아 메타데이터가 포함된 응답을 반환하는 메서드인 `call(AudioTranscriptionPrompt)` 및 `call(TextToSpeechPrompt)`도 제공됩니다.
두 모델 유형의 문서 페이지에서 이러한 메서드와 특정 제공자에 종속되지 않고 작동하는 코드를 작성하는 방법을 설명합니다.

오디오 입력을 받는 [채팅 모델](../chat.md)은 녹음 내용에 대한 질문에 답변할 수도 있습니다. 자세한 내용은 [멀티모달(Multimodality)](../../multimodality.md)을 참고하세요.