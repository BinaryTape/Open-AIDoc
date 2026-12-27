---
title: "재시도"
---

# 재시도 {#_title}

모델 제공자(model provider)에 대한 호출은 요청 속도 제한(rate limiting)이나 일시적인 장애와 같이 시간이 지나면 저절로 해결되는 이유로 실패할 수 있습니다.
Spring AI는 지수 백오프(exponential backoff)를 사용하여 이러한 호출을 재시도합니다.
호출이 어떻게 재시도되는지는 모델 통합(integration)에 따라 다릅니다. 어떤 통합은 Spring AI의 재시도 지원을 사용하고, 다른 통합은 기반이 되는 제공자 SDK의 재시도 지원을 사용합니다.

## 이를 사용하는 통합 {#_which_integrations_use_it}

Spring AI의 재시도 지원은 HTTP 오류 응답을 예외로 변환하는 `ResponseErrorHandler`와 함께 동작하는 Spring Framework의 `RetryTemplate`(`org.springframework.core.retry.RetryTemplate`)입니다.
다음 통합들이 이를 사용하며, `spring.ai.retry` 프로퍼티가 적용됩니다:

- [DeepSeek](../integrations/models/deepseek.md) 채팅(chat).
- [ElevenLabs](../integrations/models/elevenlabs.md) 음성 합성(text-to-speech).
- [Google GenAI](../integrations/models/google-genai/index.md) 채팅, 임베딩, 이미지, 음성 및 텍스트 변환(transcription) 모델.
- [Mistral AI](../integrations/models/mistral-ai/index.md) 채팅, 임베딩 및 모더레이션 모델.
- [Ollama](../integrations/models/ollama/index.md) 채팅.
- [Google Vertex AI](../integrations/models/vertex-ai/text-embeddings.md) 텍스트 임베딩.

Google GenAI 및 Google Vertex AI 통합은 Google SDK를 통해 제공자를 호출하므로 `ResponseErrorHandler`는 사용하지 않고 `RetryTemplate`만 사용합니다.
`RetryTemplate`은 [예외](#_exceptions)에 나열된 예외만 재시도하며, 이러한 통합은 Google SDK의 오류를 해당 예외로 변환하지 않으므로 실패한 Google SDK 호출을 `RetryTemplate`이 재시도하지 않습니다.
아래의 HTTP 상태 코드 프로퍼티는 Spring의 `RestClient` 또는 `WebClient`를 통해 제공자를 호출하는 통합(DeepSeek, ElevenLabs, Mistral AI, Ollama)에만 적용됩니다.

그 외의 통합은 `spring.ai.retry` 프로퍼티를 사용하지 않습니다:

- [OpenAI](../integrations/models/openai/index.md)는 OpenAI Java SDK의 재시도 지원을 사용합니다.
  재시도 횟수는 `spring.ai.openai.max-retries`(기본값 `3`)로 설정하거나, `spring.ai.openai.chat.max-retries`와 같이 모델별로 설정할 수 있습니다.
- [Anthropic](../integrations/models/anthropic/index.md)은 Anthropic Java SDK의 재시도 지원을 사용합니다.
  재시도 횟수는 `spring.ai.anthropic.max-retries`로 설정합니다.
  설정하지 않으면 SDK 기본값인 `2`가 적용됩니다.
- [Amazon Bedrock](../integrations/models/bedrock/index.md)은 AWS SDK의 재시도 전략을 사용합니다.
- [System One](../integrations/models/systemone.md)은 `spring.ai.systemone.retry` 하위에 자체 재시도 설정을 가지고 있습니다.

## 예외 {#_exceptions}

`ResponseErrorHandler`는 실패한 HTTP 호출을 다음 두 예외 중 하나로 보고합니다:

- `TransientAiException`: 재시도할 가치가 있는 일시적인 오류.
- `NonTransientAiException`: 잘못된 요청과 같이 재시도해도 해결되지 않는 오류.

`RetryTemplate`은 `TransientAiException` 또는 `ResourceAccessException`으로 실패한 호출을 재시도합니다.
Spring은 연결 거부 또는 읽기 타임아웃과 같은 I/O 오류에 대해 `ResourceAccessException`을 발생시킵니다.
`NonTransientAiException`을 포함한 그 외의 모든 예외는 즉시 호출을 종료합니다.

## 설정 프로퍼티 {#_configuration_properties}

`spring-ai-autoconfigure-retry` 모듈은 `spring.ai.retry` 접두사를 가진 프로퍼티로부터 `RetryTemplate` 및 `ResponseErrorHandler`를 구성합니다.
이를 사용하는 모델 통합 페이지에서도 동일한 프로퍼티 목록을 확인할 수 있습니다.

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| `spring.ai.retry.max-attempts` | 첫 번째 호출 이후의 최대 재시도 횟수입니다. 기본값을 사용하면 호출은 최대 11번 수행됩니다. | 10 |
| `spring.ai.retry.backoff.initial-interval` | 지수 백오프 정책의 초기 대기 시간입니다. | 2 sec. |
| `spring.ai.retry.backoff.multiplier` | 백오프 간격 승수입니다. | 5 |
| `spring.ai.retry.backoff.max-interval` | 최대 백오프 대기 시간입니다. | 3 min. |
| `spring.ai.retry.on-client-errors` | `false`인 경우, `4xx` 클라이언트 오류 코드에 대해 `NonTransientAiException`을 발생시키고 재시도하지 않습니다. `true`인 경우, `TransientAiException`을 발생시키고 재시도합니다. | false |
| `spring.ai.retry.exclude-on-http-codes` | 재시도를 트리거하지 않아야 하는 HTTP 상태 코드 목록입니다. | 비어 있음 |
| `spring.ai.retry.on-http-codes` | 재시도를 트리거해야 하는 HTTP 상태 코드 목록입니다. 이 목록에 있는 코드는 `4xx` 코드이더라도 재시도됩니다. | 비어 있음 |

## 예제 {#_example}

더 일찍 재시도를 포기하고 시도 간 대기 시간을 줄이려면 다음과 같이 설정합니다:

```properties
spring.ai.retry.max-attempts=3
spring.ai.retry.backoff.initial-interval=1s
spring.ai.retry.backoff.multiplier=2
spring.ai.retry.backoff.max-interval=10s
```

## 빈 대체하기 {#_replacing_the_beans}

자동 구성된 `RetryTemplate` 및 `ResponseErrorHandler` 빈은 애플리케이션에서 자체 빈을 정의하면 물러납니다(대체됩니다).
다른 예외를 재시도하거나 특정 상태 코드를 다르게 처리하려는 경우, 기본 빈을 대체하기 위해 두 타입 중 하나의 빈을 정의할 수 있습니다:

```java
@Bean
RetryTemplate retryTemplate() {
    RetryPolicy retryPolicy = RetryPolicy.builder()
        .maxRetries(3)
        .includes(TransientAiException.class)
        .includes(ResourceAccessException.class)
        .delay(Duration.ofSeconds(1))
        .multiplier(2)
        .maxDelay(Duration.ofSeconds(10))
        .build();
    return new RetryTemplate(retryPolicy);
}
```

직접 정의한 빈에는 `spring.ai.retry` 프로퍼티가 적용되지 않습니다.
Spring Boot 없이 모델을 빌드할 때는 `OllamaChatModel.builder().retryTemplate(…)`과 같이 빌더에 `RetryTemplate`을 전달하십시오.
지정하지 않으면 모델은 프로퍼티와 동일한 기본값을 가진 `RetryUtils.DEFAULT_RETRY_TEMPLATE`을 사용합니다.