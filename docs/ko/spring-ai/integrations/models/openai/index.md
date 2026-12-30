---
title: "OpenAI"
---

# OpenAI {#_title}

`spring-ai-openai` 모듈은 OpenAI 플랫폼을 통합합니다.
이를 자동 구성(auto-configure)하려면 `spring-ai-starter-model-openai` 스타터를 추가하세요.

모든 OpenAI 모델 유형은 동일한 연결 속성인 `spring.ai.openai.api-key`와 `spring.ai.openai.base-url`을 공유합니다.
[OpenAI Chat](./chat.md)에서 API 키를 발급받고 관리하는 방법을 확인할 수 있습니다.

| 모델 유형 | 페이지 |
| --- | --- |
| Chat | [Chat](./chat.md) 또는 [Responses API](./responses.md) |
| Embedding | [Embeddings](./embeddings.md) |
| Image | [Image Generation](./image.md) |
| Text to speech | [Text to Speech](./speech.md) |
| Transcription | [Transcription](./transcription.md) |
| Moderation | [Moderation](./moderation.md) |
| Decision | [Decision](./decision.md) |

동일한 모듈을 통해 다음 대상에도 연동할 수 있습니다.

- Azure에 배포된 OpenAI 모델: [Azure and Microsoft Foundry](./azure.md)를 참조하세요.
- OpenAI API를 구현하는 기타 서버: [OpenAI-Compatible Endpoints](../openai-compatible/index.md)를 참조하세요.