---
title: "채팅 모델 비교"
---

# 채팅 모델 비교 {#_title}

다음 표는 Spring AI의 채팅 모델 연동 기능을 비교합니다:

- **입력(Input)**: 텍스트 외에 모델이 허용하는 데이터 형식입니다. [멀티모달](../../multimodality.md)을 참고하세요.
- **도구 호출(Tool calling)**: 모델이 [도구](../../tools/index.md)를 호출할 수 있는지 여부입니다.
- **스트리밍(Streaming)**: 모델이 답변을 스트리밍할 수 있는지 여부입니다.
- **재시도(Retry)**: 실패한 호출을 재시도하는지 여부입니다. [재시도](../../resilience/retry.md)를 참고하세요.
- **관찰 가능성(Observability)**: 모델이 메트릭과 트레이스를 보고하는지 여부입니다. [관찰 가능성](../../observability/index.md)을 참고하세요.
- **네이티브 구조화된 출력(Native structured output)**: 채팅 옵션이 [제공업체 네이티브 구조화된 출력](../../structured-output/native.md)을 지원하는지 여부입니다.
- **로컬(Local)**: 로컬 머신에서 모델을 실행할 수 있는지 여부입니다.
- **OpenAI 호환(OpenAI-compatible)**: 해당 서비스가 OpenAI 호환 API도 제공하는지 여부입니다.

| 제공업체 | 입력 | 도구 호출 | 스트리밍 | 재시도 | 관찰 가능성 | 네이티브 구조화된 출력 | 로컬 | OpenAI 호환 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [Anthropic](./anthropic/chat.md) | 텍스트, PDF, 이미지 | 예 | 예 | 예 | 예 | 예 | 아니요 | 아니요 |
| [Amazon Bedrock Converse](./bedrock/converse.md) | 텍스트, 이미지, 비디오, 문서 | 예 | 예 | 예 | 예 | 예 | 아니요 | 아니요 |
| [DeepSeek](./deepseek.md) | 텍스트 | 예 | 예 | 예 | 예 | 아니요 | 아니요 | 예 |
| [Google GenAI](./google-genai/chat.md) | 텍스트, PDF, 이미지, 오디오, 비디오 | 예 | 예 | 예 | 예 | 예 | 아니요 | 아니요 |
| [Mistral AI](./mistral-ai/chat.md) | 텍스트, 이미지 | 예 | 예 | 예 | 예 | 예 | 아니요 | 예 |
| [Ollama](./ollama/chat.md) | 텍스트, 이미지 | 예 | 예 | 예 | 예 | 예 | 예 | 예 |
| [OpenAI Chat Completions](./openai/chat.md) | 텍스트, 이미지, 오디오; 텍스트 또는 오디오로 응답 | 예 | 예 | 예 | 예 | 예 | 아니요 | 예 |
| [OpenAI Responses API](./openai/responses.md) | 텍스트, 이미지, PDF; 텍스트 또는 이미지로 응답 | 예 | 예 | 예 | 예 | 예 | 아니요 | - |
| [MiniMax](./anthropic/index.md#_anthropic_compatible_endpoints) (Anthropic 모듈을 통해 사용) | 텍스트, 이미지 | 예 | 예 | 예 | 예 | 서비스에 따라 다름 | 아니요 | 예 |
| [Groq](./openai-compatible/groq.md) (OpenAI 모듈을 통해 사용) | 텍스트, 이미지 | 예 | 예 | 예 | 예 | 서비스에 따라 다름 | 아니요 | 예 |
| [NVIDIA](./openai-compatible/nvidia.md) (OpenAI 모듈을 통해 사용) | 텍스트, 이미지 | 예 | 예 | 예 | 예 | 서비스에 따라 다름 | 아니요 | 예 |
| [Perplexity](./openai-compatible/perplexity.md) (OpenAI 모듈을 통해 사용) | 텍스트 | 아니요 | 예 | 예 | 예 | 서비스에 따라 다름 | 아니요 | 예 |
| [Docker Model Runner](./openai-compatible/docker-model-runner.md) (OpenAI 모듈을 통해 사용) | 모델에 따라 다름 | 모델에 따라 다름 | 예 | 예 | 예 | 모델에 따라 다름 | 예 | 예 |
| [Quixotic AI Jinfer](./jinfer/chat.md) (커뮤니티) | 모델에 따라 텍스트, 이미지, 오디오, 비디오 | 예 | 예 | 아니요 | 예 | 예 | 예 | 아니요 |
| [jitLLM](./jitllm/chat.md) (커뮤니티) | 텍스트 | 예 | 예 | 아니요 | 예 | 아니요 | 예 | 아니요 |

OpenAI 모듈과 같이 다른 모듈을 통해 사용되는 서비스는 해당 모듈의 채팅 옵션을 사용합니다.
네이티브 구조화된 출력이나 원본 제공업체의 옵션을 지원하는지 여부는 서비스에 따라 다릅니다.