---
title: "모델 API"
---

# 모델 API {#_title}

Spring AI는 각 AI 모델 유형에 대해 이식 가능한 인터페이스를 정의합니다.
모든 프로바이더 연동은 이러한 인터페이스를 구현하므로, 애플리케이션 코드는 모델을 호출하는 코드를 수정하지 않고도 프로바이더를 변경할 수 있습니다.
Chat, Transcription 및 Text-to-speech 모델은 출력을 스트리밍할 수도 있으며, 각 구현체는 프로바이더별 고유한 옵션을 제공합니다.

![The model interfaces of Spring AI](/spring-ai/spring-ai-model-hierarchy.svg)

| 모델 유형 | 인터페이스 | 용도 |
| --- | --- | --- |
| [Chat](./chat.md) | `ChatModel` | 메시지로 구성된 프롬프트에 대한 응답을 생성합니다. |
| [Embedding](./embeddings.md) | `EmbeddingModel` | 유사도 검색을 위해 텍스트를 벡터로 변환합니다. |
| [Image](./image.md) | `ImageModel` | 텍스트로부터 이미지를 생성합니다. |
| [Transcription](./audio/transcription.md) | `TranscriptionModel` | 음성을 텍스트로 변환합니다. |
| [Text to speech](./audio/speech.md) | `TextToSpeechModel` | 텍스트를 음성으로 변환합니다. |
| [Moderation](./moderation.md) | `ModerationModel` | 텍스트에 잠재적으로 유해한 콘텐츠가 있는지 검사합니다. |
| [Decision](./decision.md) | `DecisionModel` | 예/아니오, 선택형 및 점수 평가 질문에 답변합니다. |

이들 모두는 [Generic Model API](./generic-model.md)를 기반으로 합니다.

대부분의 애플리케이션은 `ChatModel`을 직접 사용하는 대신 [ChatClient](../chatclient/index.md)를 통해 챗 모델과 통신합니다.

어떤 프로바이더가 어떤 모델 유형을 구현하는지 확인하려면 [Model Providers](../integrations/models/index.md)를 참고하세요.