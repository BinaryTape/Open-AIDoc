# Chat Response Metadata

OpenAI의 ChatGPT와 같은 AI를 사용하면 리소스가 소비되며, API를 통해 AI에 보낸 요청과 사용량을 기반으로 AI 제공업체(Provider)가 반환하는 메트릭이 생성됩니다.
일반적으로 소비는 특정 기간(예: 매월) 동안 이루어진 요청 수나 사용된 토큰 수 형태로 측정되며, AI 제공업체는 이를 기준으로 사용량을 측정하고 한도를 초기화합니다.
속도 제한(Rate limits)은 AI 제공업체에 가입할 때 선택한 플랜에 따라 직접 결정됩니다.
예를 들어, OpenAI의 [속도 제한(rate limits)](https://platform.openai.com/docs/guides/rate-limits?context=tier-free) 및 [플랜](https://openai.com/pricing#language-models)에 대한 자세한 내용은 해당 링크를 통해 확인할 수 있습니다.

Spring AI는 AI(모델) 소비량과 전반적인 사용량에 대한 인사이트를 얻을 수 있도록, AI 제공업체가 API에서 반환하는 메타데이터를 검사할 수 있는 API를 제공합니다.

Spring AI는 이러한 메트릭을 살펴볼 수 있도록 `ChatResponseMetadata`, `RateLimit`, `Usage`의 세 가지 주요 타입을 정의합니다.
이 모든 타입은 AI 요청을 통해 반환되는 `ChatResponse`로부터 프로그래밍 방식으로 접근할 수 있습니다.

## `ChatResponseMetadata` {#ChatResponseMetadata}

AI 제공업체의 API를 통해 AI 요청을 보내고 AI 응답이 반환되면 Spring AI에서 `ChatResponseMetadata` 인스턴스를 자동으로 생성합니다.
다음과 같이 `ChatResponse`에서 AI 제공업체 메타데이터에 접근할 수 있습니다.

**`ChatResponse`에서 `ChatResponseMetadata` 접근하기**

```java
ChatResponse response = chatModel.call(prompt);

ChatResponseMetadata metadata = response.getMetadata();

String id = metadata.getId();
String model = metadata.getModel();
RateLimit rateLimit = metadata.getRateLimit();
Usage usage = metadata.getUsage();
PromptMetadata promptMetadata = metadata.getPromptMetadata();
```

이를 통해 AI를 사용하는 자체 Spring 애플리케이션의 요청 속도를 제한하거나, 토큰 사용량에 영향을 주는 `Prompt` 크기를 자동화되고 지능적이며 실시간 방식으로 제한할 수 있습니다.
최소한 이러한 메트릭을 수집하여 리소스 소비량을 모니터링하고 보고하는 데 활용할 수도 있습니다.

## Rate Limit {#RateLimit}

`RateLimit` 인터페이스는 AI 요청을 수행할 때 API 사용량에 대해 AI 제공업체가 반환하는 실제 정보에 대한 접근을 제공합니다.

**`RateLimit` 인터페이스**

```java
interface RateLimit {

	Long getRequestsLimit();

	Long getRequestsRemaining();

	Duration getRequestsReset();

	Long getTokensLimit();

	Long getTokensRemaining();

	Duration getTokensReset();

}
```

`requestsLimit` 및 `requestsRemaining`을 통해 가입 시 선택한 AI 제공업체 플랜을 기준으로 주어진 기간 내에 총 수행할 수 있는 AI 요청 수와 남은 잔여 횟수를 알 수 있습니다.
`requestsReset`은 해당 기간이 만료되어 선택한 플랜을 기준으로 한도가 초기화되기까지 남은 `Duration`을 반환합니다.
`tokensLimit`, `tokensRemaining`, `tokensReset` 메서드도 유사하지만, 요청 수 대신 토큰 한도, 잔여 토큰 및 토큰 초기화 시간에 초점을 맞춥니다.

**`ChatResponseMetadata`에서 `RateLimit` 접근하기**

```java
RateLimit rateLimit = metadata.getRateLimit();

Long tokensRemaining = rateLimit.getTokensRemaining();

// RateLimit 메타데이터를 활용한 작업 수행
```

[OpenAI](https://platform.openai.com/docs/guides/rate-limits/rate-limits-in-headers)와 같은 AI 제공업체는 REST API 응답의 HTTP 헤더에 속도 제한 정보를 반환합니다.
모델 구현체가 해당 헤더를 매핑하는 경우 `RateLimit`을 통해 노출됩니다.

지원 여부는 모델 구현체에 따라 다릅니다.
속도 제한 정보를 사용할 수 없는 경우 `getRateLimit()`은 접근자 메서드가 `null` 대신 0을 반환하는 `EmptyRateLimit`을 반환합니다.
속도 제한 정보가 없는 것과 실제 값이 0인 것을 구분하려면 `instanceof EmptyRateLimit`을 사용하세요.

## Usage {#Usage}

`Usage` 데이터는 `ChatResponseMetadata` 객체에서 가져올 수 있습니다.
`Usage` 인터페이스는 다음과 같이 정의됩니다.

**`Usage` 인터페이스**

```java
interface Usage {

	Integer getPromptTokens();

	Integer getCompletionTokens();

	default Integer getTotalTokens() { ... }

	Object getNativeUsage();

}
```

메서드 이름에서 알 수 있듯이, AI가 `Prompt`를 처리하고 응답을 생성하는 데 필요했던 토큰 수를 알려줍니다.
`totalTokens`는 `promptTokens`와 `completionTokens`의 합계입니다.
Spring AI가 기본적으로 이를 계산하지만, OpenAI와 같은 제공업체의 AI 응답에서도 이 정보가 반환됩니다.

### ChatModel과 함께 사용하기 {#_using_with_chatmodel}

다음은 OpenAI의 ChatModel을 사용하여 사용량을 추적하는 방법을 보여주는 전체 예제입니다.

```java
@SpringBootConfiguration
public class Configuration {

	@Bean
	public OpenAiChatModel openAiChatModel() {
		return OpenAiChatModel.builder()
			.options(OpenAiChatOptions.builder()
				.apiKey(System.getenv("OPENAI_API_KEY"))
				.build())
			.build();
	}

}

@Service
public class ChatService {

	private final OpenAiChatModel chatModel;

	public ChatService(OpenAiChatModel chatModel) {
		this.chatModel = chatModel;
	}

	public void demonstrateUsage() {
		// 채팅 프롬프트 생성
		Prompt prompt = new Prompt("What is the weather like today?");

		// 채팅 응답 가져오기
		ChatResponse response = this.chatModel.call(prompt);

		// 사용량 정보 접근
		Usage usage = response.getMetadata().getUsage();

		// 표준 사용량 메트릭 가져오기
		System.out.println("Prompt Tokens: " + usage.getPromptTokens());
		System.out.println("Completion Tokens: " + usage.getCompletionTokens());
		System.out.println("Total Tokens: " + usage.getTotalTokens());

		// 세부 토큰 정보가 포함된 네이티브 OpenAI 사용량 데이터에 접근
		if (usage.getNativeUsage() instanceof com.openai.models.completions.CompletionUsage nativeUsage) {

			// 프롬프트 토큰 세부 정보
			nativeUsage.promptTokensDetails().ifPresent(details -> {
				System.out.println("Prompt Tokens Details:");
				details.audioTokens().ifPresent(tokens -> System.out.println("- Audio Tokens: " + tokens));
				details.cachedTokens().ifPresent(tokens -> System.out.println("- Cached Tokens: " + tokens));
			});

			// 컴플리션 토큰 세부 정보
			nativeUsage.completionTokensDetails().ifPresent(details -> {
				System.out.println("Completion Tokens Details:");
				details.reasoningTokens().ifPresent(tokens -> System.out.println("- Reasoning Tokens: " + tokens));
				details.acceptedPredictionTokens().ifPresent(tokens -> System.out.println("- Accepted Prediction Tokens: " + tokens));
				details.audioTokens().ifPresent(tokens -> System.out.println("- Audio Tokens: " + tokens));
				details.rejectedPredictionTokens().ifPresent(tokens -> System.out.println("- Rejected Prediction Tokens: " + tokens));
			});
		}
	}
}
```

### ChatClient와 함께 사용하기 {#_using_with_chatclient}

`ChatClient`를 사용하는 경우, `ChatResponse` 객체를 사용하여 사용량 정보에 접근할 수 있습니다.

```java
ChatResponse response = chatClient.prompt("What is the weather like today?")
		.call()
		.chatResponse();

Usage usage = response.getMetadata().getUsage();
```

## 프롬프트 캐시 사용량 메트릭 {#_prompt_cache_usage_metrics}

프롬프트 캐싱(Prompt caching)을 지원하는 제공업체의 경우, `Usage` 인터페이스는 제공업체별 캐스팅 없이 캐시 메트릭에 대한 통합 접근을 제공합니다.

```java
Usage usage = response.getMetadata().getUsage();

// 통합 캐시 메트릭 — 모든 제공업체에서 동작
Long cacheReadTokens = usage.getCacheReadInputTokens();
Long cacheWriteTokens = usage.getCacheWriteInputTokens();

if (cacheReadTokens != null && cacheReadTokens > 0) {
	System.out.println("Cache hit: " + cacheReadTokens + " tokens read from cache");
}
if (cacheWriteTokens != null && cacheWriteTokens > 0) {
	System.out.println("Cache write: " + cacheWriteTokens + " tokens written to cache");
}
```

이 메서드들은 프롬프트 캐싱을 지원하지 않는 제공업체의 경우 `null`을 반환합니다.

다음 표는 제공업체별 프롬프트 캐시 메트릭 지원 현황을 보여줍니다.

| 제공업체 | Cache Read Tokens | Cache Write Tokens |
| --- | --- | --- |
| Anthropic | 지원 | 지원 (`cacheCreationInputTokens`) |
| AWS Bedrock | 지원 | 지원 |
| OpenAI | 지원 (`cachedTokens`) | 미지원 |
| Google Gemini | 지원 (`cachedContentTokenCount`) | 미지원 |
| DeepSeek | 미지원 | 미지원 |
| Mistral | 미지원 | 미지원 |
| Ollama | 미지원 | 미지원 |
| Qxotic jinfer | 지원 | 미지원 |

::: info
Gemini의 모달리티별 캐시 세부 정보와 같이 제공업체 고유의 세부 캐시 메트릭이 필요한 경우, `getNativeUsage()`를 사용하여 제공업체의 네이티브 사용량 객체에 접근하세요.
:::

## 다단계 흐름에서의 누적 사용량 {#_cumulative_usage_across_multi_step_flows}

도구 호출 루프(Tool-calling loop)와 같은 다단계 흐름을 통해 응답이 생성되는 경우, `getUsage()`는 마지막 호출뿐만 아니라 해당 상호작용의 모든 모델 호출에 걸친 **누적** 토큰 사용량을 보고합니다.
예를 들어, 하나의 도구 호출을 트리거하는 `ChatClient` 대화는 최소 두 번의 모델 호출을 수행하며, 반환된 `getUsage()`에는 이 두 호출의 합계가 반영됩니다.

```java
ChatResponse response = chatClient.prompt("What is the weather in Paris?")
		.tools(new WeatherTools())
		.call()
		.chatResponse();

// 도구 호출 루프의 모든 모델 호출에 대한 누적 사용량
Usage usage = response.getMetadata().getUsage();
int totalTokens = usage.getTotalTokens();
```

누적 합계는 표준 토큰 수와 통합 캐시 메트릭(`getCacheReadInputTokens()` / `getCacheWriteInputTokens()`)을 합산하는 `org.springframework.ai.support.UsageCalculator`를 통해 계산됩니다.

::: warning
제공업체 고유의 네이티브 사용량 객체는 여러 응답 간에 병합할 수 없습니다.
따라서 둘 이상의 모델 호출에 걸쳐 사용량이 집계되면(예: 도구 호출 루프 이후) `getNativeUsage()`는 `null`을 반환하며, 단일 호출 응답에 대해서만 유지됩니다.
제공업체의 네이티브 사용량 객체가 필요한 경우 다단계 `ChatClient` 상호작용 대신 개별 `ChatModel` 호출에서 읽어와야 합니다.
:::