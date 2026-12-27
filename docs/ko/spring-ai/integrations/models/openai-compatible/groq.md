# Groq Chat

[Groq](https://groq.com/)는 자체 추론 하드웨어에서 오픈 모델을 실행하며, OpenAI 호환 API를 통해 이를 제공합니다.
Spring AI는 [OpenAI 채팅 모델](../openai/chat.md)을 통해 Groq를 사용합니다. OpenAI 모듈이 Groq 엔드포인트를 가리키도록 지정하고 Groq 모델을 선택하기만 하면 됩니다.

## 설정 {#_configuration}

OpenAI 스타터를 추가합니다:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

[Groq 콘솔](https://console.groq.com/keys)에서 API 키를 생성한 다음, 베이스 URL과 키, 그리고 [Groq 모델 목록](https://console.groq.com/docs/models)에 있는 모델을 설정합니다:

```properties
spring.ai.openai.base-url=https://api.groq.com/openai/v1
spring.ai.openai.api-key=${GROQ_API_KEY}
spring.ai.openai.chat.model=llama-3.1-8b-instant
```

OpenAI 모듈은 베이스 URL을 OpenAI SDK에 그대로 전달하므로, 반드시 `/v1` 경로를 포함해야 합니다.

그 외 모든 프로퍼티 및 옵션은 OpenAI 채팅 모델의 것과 동일하므로 [OpenAI Chat](../openai/chat.md)을 참조하세요.

## OpenAI와의 차이점 {#_differences_from_openai}

Groq는 이 API를 통해 채팅, 스트리밍, 도구 호출(tool calling)을 지원하지만, OpenAI의 모든 기능을 지원하는 것은 아닙니다.
지원되지 않는 파라미터는 Groq의 [OpenAI 호환성 참고 사항](https://console.groq.com/docs/openai)을 확인하세요.

`OpenAiChatOptions`에 없는 파라미터를 전달하려면 `extraBody`를 사용하세요. 자세한 내용은 [OpenAI 호환 엔드포인트](./index.md)를 참조하세요.

## 예제 {#_example}

[GroqWithOpenAiChatModelIT](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/proxy/GroqWithOpenAiChatModelIT.java) 테스트에서 Groq를 사용한 채팅, 스트리밍, 도구 호출 및 구조화된 출력(structured output) 예제를 확인할 수 있습니다.