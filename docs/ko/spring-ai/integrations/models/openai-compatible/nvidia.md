# NVIDIA Chat

[NVIDIA LLM API](https://docs.api.nvidia.com/nim/reference/llm-apis)는 OpenAI와 호환되는 API를 통해 여러 제공업체의 모델을 제공합니다.
Spring AI는 [OpenAI chat model](../openai/chat.md)을 통해 이를 활용합니다. 즉, OpenAI 모듈이 NVIDIA 엔드포인트를 가리키도록 설정하고 모델을 선택하기만 하면 됩니다.

## 설정 {#_configuration}

OpenAI 스타터를 추가합니다:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

[build.nvidia.com](https://build.nvidia.com/explore/discover)에서 계정을 생성하고, 모델을 선택한 후 해당 페이지에서 API 키를 발급받으세요.
그런 다음 기본 URL(base URL), API 키, 모델 및 최대 토큰 수를 설정합니다:

```properties
spring.ai.openai.base-url=https://integrate.api.nvidia.com/v1
spring.ai.openai.api-key=${NVIDIA_API_KEY}
spring.ai.openai.chat.model=meta/llama-3.1-70b-instruct
spring.ai.openai.chat.max-tokens=2048
```

::: warning
NVIDIA LLM API는 최대 토큰 수(maximum number of tokens) 설정이 필수이며, 이를 설정하지 않으면 오류가 발생합니다.
:::

OpenAI 모듈은 base URL을 OpenAI SDK에 그대로 전달하므로 `/v1` 경로가 반드시 포함되어야 합니다.

다른 모든 프로퍼티와 옵션은 OpenAI 채팅 모델의 설정과 동일하므로, [OpenAI Chat](../openai/chat.md) 문서를 참고하세요.

## OpenAI와의 차이점 {#_differences_from_openai}

도구 호출(Tool calling)은 선택한 모델이 지원하는 경우에만 작동합니다.
그 외 다른 OpenAI 기능의 지원 여부는 모델에 따라 다릅니다.

## 예제 {#_example}

[NvidiaWithOpenAiChatModelIT](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/proxy/NvidiaWithOpenAiChatModelIT.java) 테스트에서 NVIDIA LLM API를 사용한 채팅, 스트리밍 및 도구 호출 예제를 확인할 수 있습니다.