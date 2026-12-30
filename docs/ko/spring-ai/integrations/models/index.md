---
title: "모델 제공자"
---

# 모델 제공자 {#_title}

이 표는 각 제공자 연동에서 구현하는 [모델 유형](../../models/index.md)을 보여줍니다.
의존성, 설정 프로퍼티 및 제공자별 상세 기능은 해당 링크를 참조하세요.

| 제공자 | 채팅 | 임베딩 | 이미지 | 텍스트 음성 변환 | 전사 | 모더레이션 | 의사결정 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| [OpenAI](./openai/index.md) | [지원](./openai/chat.md) | [지원](./openai/embeddings.md) | [지원](./openai/image.md) | [지원](./openai/speech.md) | [지원](./openai/transcription.md) | [지원](./openai/moderation.md) | [지원](./openai/decision.md) |
| [Anthropic](./anthropic/index.md) | [지원](./anthropic/chat.md) |  |  |  |  |  |  |
| [Google GenAI](./google-genai/index.md) | [지원](./google-genai/chat.md) | [지원](./google-genai/embeddings.md) | [지원](./google-genai/image.md) | [지원](./google-genai/speech.md) | [지원](./google-genai/transcription.md) |  | [지원](./google-genai/decision.md) |
| [Google Vertex AI](./vertex-ai/index.md) |  | [지원](./vertex-ai/text-embeddings.md) |  |  |  |  |  |
| [Amazon Bedrock](./bedrock/index.md) | [지원](./bedrock/converse.md) | [Cohere](./bedrock/cohere-embeddings.md), [Titan](./bedrock/titan-embeddings.md) |  |  |  |  |  |
| [Mistral AI](./mistral-ai/index.md) | [지원](./mistral-ai/chat.md) | [지원](./mistral-ai/embeddings.md) |  |  |  | [지원](./mistral-ai/moderation.md) |  |
| [Ollama](./ollama/index.md) | [지원](./ollama/chat.md) | [지원](./ollama/embeddings.md) |  |  |  |  | [지원](./ollama/decision.md) |
| [DeepSeek](./deepseek.md) | [지원](./deepseek.md) |  |  |  |  |  |  |
| [ElevenLabs](./elevenlabs.md) |  |  |  | [지원](./elevenlabs.md) |  |  |  |
| [Stability AI](./stability-ai.md) |  |  | [지원](./stability-ai.md) |  |  |  |  |
| [System One](./systemone.md) |  |  |  |  |  |  | [지원](./systemone.md) |
| [Transformers (ONNX)](./transformers.md) |  | [지원](./transformers.md) |  |  |  |  |  |
| [PostgresML](./postgresml.md) |  | [지원](./postgresml.md) |  |  |  |  |  |
| [Quixotic AI Jinfer](./jinfer/index.md) (커뮤니티) | [지원](./jinfer/chat.md) | [지원](./jinfer/embeddings.md) |  | [지원](./jinfer/speech.md) | [지원](./jinfer/transcription.md) |  | [지원](./jinfer/decision.md) |
| [jitLLM](./jitllm/index.md) (커뮤니티) | [지원](./jitllm/chat.md) |  |  |  |  |  |  |

채팅 모델의 기능별 비교는 [채팅 모델 비교](./comparison.md)를 참조하세요.

## 모델에 접근하는 다른 방법 {#_other_ways_to_reach_a_model}

- Groq, NVIDIA, Perplexity, Docker Model Runner와 같이 OpenAI 호환 API를 제공하는 서비스 및 로컬 서버는 OpenAI 모듈을 통해 사용됩니다.
  자세한 내용은 [OpenAI 호환 엔드포인트](./openai-compatible/index.md)를 참조하세요.
- Azure에 배포된 OpenAI 모델은 OpenAI 모듈을 통해 사용됩니다.
  자세한 내용은 [Azure 및 Microsoft Foundry](./openai/azure.md)를 참조하세요.
- Spring AI 리포지토리 외부에서 유지 관리되는 연동 기능은 [커뮤니티 유지 관리 연동](../community/index.md)에 나열되어 있습니다.