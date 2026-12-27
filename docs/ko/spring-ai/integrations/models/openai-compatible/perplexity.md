# Perplexity Chat

[Perplexity](https://perplexity.ai/)는 자사의 언어 모델을 실시간 웹 검색과 결합하여 OpenAI 호환 API를 통해 제공합니다.
Spring AI는 [OpenAI chat model](../openai/chat.md)을 통해 Perplexity를 사용합니다. OpenAI 모듈이 Perplexity의 엔드포인트를 가리키도록 지정하고 Perplexity 모델을 선택하면 됩니다.

## Configuration {#_configuration}

OpenAI 스타터를 추가합니다:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

[Getting Started with Perplexity](https://docs.perplexity.ai/guides/getting-started)에 설명된 대로 API 키를 생성한 후, base URL과 키, 그리고 [Perplexity models](https://docs.perplexity.ai/guides/model-cards) 중 사용할 모델을 설정합니다:

```properties
spring.ai.openai.base-url=https://api.perplexity.ai
spring.ai.openai.api-key=${PERPLEXITY_API_KEY}
spring.ai.openai.chat.model=sonar
```

다른 서비스와 달리 Perplexity API에는 버전 경로가 없으므로 base URL은 호스트 이름으로 끝납니다.

그 외 모든 프로퍼티와 옵션은 OpenAI 채팅 모델과 동일하므로, 자세한 내용은 [OpenAI Chat](../openai/chat.md)을 참조하세요.

## Differences from OpenAI {#_differences_from_openai}

- Perplexity는 도구 호출(tool calling)을 지원하지 않습니다.
- Perplexity는 이미지나 기타 미디어를 지원하지 않습니다.
- 답변은 Perplexity가 각 요청마다 실행하는 웹 검색을 기반으로 합니다.

## Example {#_example}

[PerplexityWithOpenAiChatModelIT](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/proxy/PerplexityWithOpenAiChatModelIT.java) 테스트에서 Perplexity를 활용한 채팅 및 스트리밍 예제를 확인할 수 있습니다.