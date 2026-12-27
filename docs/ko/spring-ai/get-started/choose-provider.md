# 모델 제공자 선택하기

Spring AI 코드는 이식 가능한 인터페이스를 기반으로 작성되므로, 제공자(provider) 선택은 설계상의 결정이라기보다는 배포 시의 선택에 가깝습니다.
이 페이지는 시작하기에 적합한 제공자를 선택하는 데 도움을 줍니다.

## 호스팅 또는 로컬 {#_hosted_or_local}

- [OpenAI](../integrations/models/openai/index.md), [Anthropic](../integrations/models/anthropic/index.md), [Google GenAI](../integrations/models/google-genai/index.md), [Mistral AI](../integrations/models/mistral-ai/index.md), [Amazon Bedrock](../integrations/models/bedrock/index.md)과 같은 **호스팅 제공자(Hosted provider)**는 계정과 인증 정보(credentials)만 필요하며, 그 외에 별도로 설치할 것이 없습니다.
- **로컬 모델(Local model)**은 자체 머신에서 직접 실행됩니다.
  [Ollama](../integrations/models/ollama/index.md)는 로컬 HTTP API를 통해 모델을 서빙하며, [Transformers (ONNX)](../integrations/models/transformers.md)는 JVM 내부에서 임베딩을 계산합니다.
  커뮤니티에서 유지 관리하는 [Quixotic AI Jinfer](../integrations/models/jinfer/index.md)는 JVM 내부에서 챗, 임베딩, 오디오 및 결정(decision) 모델을 실행합니다.
  이들 모두 API 키가 필요하지 않습니다.

## 각 제공자별 지원 기능 {#_what_each_provider_supports}

제공자마다 제공하는 모델 유형과 챗 모델에서 지원하는 기능에 차이가 있습니다.

- [Model Providers](../integrations/models/index.md)에서는 어떤 제공자가 챗, 임베딩, 이미지, 오디오, 검열(moderation) 및 결정 모델을 제공하는지 확인할 수 있습니다.
- [Chat Model Comparison](../integrations/models/comparison.md)에서는 멀티모달(multimodality), 툴 호출(tool calling), 스트리밍, 구조화된 출력(structured output) 등을 기준으로 챗 모델을 비교합니다.

## OpenAI 호환 서버 {#_openai_compatible_servers}

많은 서비스와 로컬 서버가 OpenAI와 호환되는 API를 제공합니다.
기본 URL(base URL)과 모델 이름만 변경하면 OpenAI 모듈을 사용해 해당 서버에 연결할 수 있습니다.
자세한 내용은 [OpenAI-Compatible Endpoints](../integrations/models/openai-compatible/index.md)를 참고하세요.

## 추후 제공자 변경하기 {#_switching_later}

제공자를 변경하려면 스타터(starter) 의존성과 `spring.ai.<provider>.*` 프로퍼티만 교체하면 됩니다.
제공자 전용 옵션을 사용하는 경우가 아니라면, `ChatClient`, `ChatModel`, `EmbeddingModel`을 사용하는 코드는 변경되지 않습니다.

애플리케이션에서 여러 모델을 동시에 사용할 수도 있습니다.
자세한 내용은 [Working with Multiple Chat Models](../chatclient/multiple-models.md)를 참고하세요.