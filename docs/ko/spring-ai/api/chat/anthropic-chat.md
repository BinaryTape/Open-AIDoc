# Anthropic Chat

Spring AI는 공식 [Anthropic Java SDK](https://github.com/anthropics/anthropic-sdk-java)를 통해 Anthropic의 Claude 모델을 지원하며, Anthropic의 API를 통해 Claude에 접근할 수 있도록 제공합니다.

## 필수 구성 요소 (Prerequisites) {#_prerequisites}

[Anthropic Console](https://console.anthropic.com/)에서 계정을 생성하고 [API Keys 페이지](https://console.anthropic.com/settings/keys)에서 API 키를 생성합니다.

### 저장소 및 BOM 추가 {#_add_repositories_and_bom}

Spring AI 아티팩트는 Maven Central 및 Spring Snapshot 저장소에 배포됩니다.
빌드 시스템에 이러한 저장소를 추가하려면 [아티팩트 저장소(Artifact Repositories)](../../getting-started.md#artifact-repositories) 섹션을 참조하세요.

의존성 관리를 돕기 위해 Spring AI는 전체 프로젝트에서 일관된 버전의 Spring AI가 사용되도록 하는 BOM(bill of materials)을 제공합니다. 빌드 시스템에 Spring AI BOM을 추가하려면 [의존성 관리(Dependency Management)](../../getting-started.md#dependency-management) 섹션을 참조하세요.

## 자동 구성 (Auto-Configuration) {#_auto_configuration}

Spring Boot 자동 구성은 `spring-ai-starter-model-anthropic` 스타터를 통해 제공됩니다.

**Maven**

프로젝트의 Maven `pom.xml` 파일에 추가합니다:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-anthropic</artifactId>
</dependency>
```

**Gradle**

또는 Gradle `build.gradle` 빌드 파일에 추가합니다:

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-anthropic'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리(Dependency Management)](../../getting-started.md#dependency-management) 섹션을 참조하세요.
:::

### 구성 속성 (Configuration Properties) {#_configuration_properties}

`spring.ai.anthropic.*` 속성을 사용하여 Anthropic 연결 및 채팅 옵션을 구성합니다:

| Property | Description | Default |
| --- | --- | --- |
| `spring.ai.anthropic.api-key` | Anthropic API 키 | - |
| `spring.ai.anthropic.base-url` | API 베이스 URL | `https://api.anthropic.com` |
| `spring.ai.anthropic.timeout` | 시작 시 공유 HTTP 클라이언트에 내장되는 생성 시점의 기본 타임아웃. `ChatClient`에 설정된 `AnthropicChatOptions.timeout()` 또는 요청별 프롬프트 옵션을 통해 호출별로 재정의할 수 있습니다. | `60s` |
| `spring.ai.anthropic.max-retries` | 실패한 요청에 대한 최대 재시도 횟수 | `2` |
| `spring.ai.anthropic.custom-headers.*` | 모든 Anthropic 클라이언트 요청에 추가할 사용자 정의 HTTP 헤더 | - |
| `spring.ai.anthropic.chat.model` | 모델 이름 | `claude-haiku-4-5` |
| `spring.ai.anthropic.chat.max-tokens` | 최대 토큰 수 | `4096` |
| `spring.ai.anthropic.chat.temperature` | 더 이상 사용되지 않으며(deprecated) `WARN` 로그와 함께 무시됩니다. 이 속성을 제거하세요. | - |
| `spring.ai.anthropic.chat.top-p` | 더 이상 사용되지 않으며(deprecated) `WARN` 로그와 함께 무시됩니다. 이 속성을 제거하세요. | - |
| `spring.ai.anthropic.chat.top-k` | 더 이상 사용되지 않으며(deprecated) `WARN` 로그와 함께 무시됩니다. 이 속성을 제거하세요. | - |
| `spring.ai.anthropic.chat.cache-options.strategy` | 사용할 캐싱 전략 | `NONE` |
| `spring.ai.anthropic.chat.cache-options.multi-block-system-caching` | 각 시스템 메시지마다 별도의 블록 사용 여부 | `false` |
| `spring.ai.anthropic.chat.http-headers` | 개별 API 호출에 전달할 요청별 HTTP 헤더. | - |
| `spring.ai.anthropic.chat.inference-geo` | 요청이 처리되는 지리적 지역 (`us` 또는 `eu`) | - |
| `spring.ai.anthropic.chat.web-search-tool.max-uses` | 요청당 최대 웹 검색 횟수 | - |
| `spring.ai.anthropic.chat.web-search-tool.allowed-domains` | 검색 결과를 제한할 쉼표로 구분된 도메인 목록 | - |
| `spring.ai.anthropic.chat.web-search-tool.blocked-domains` | 검색 결과에서 제외할 쉼표로 구분된 도메인 목록 | - |
| `spring.ai.anthropic.chat.web-search-tool.user-location.city` | 검색 결과 현지화를 위한 도시 | - |
| `spring.ai.anthropic.chat.web-search-tool.user-location.country` | ISO 3166-1 alpha-2 국가 코드 | - |
| `spring.ai.anthropic.chat.web-search-tool.user-location.region` | 지역 또는 주 | - |
| `spring.ai.anthropic.chat.web-search-tool.user-location.timezone` | IANA 표준 시간대 식별자 | - |
| `spring.ai.anthropic.chat.service-tier` | 용량 라우팅: `auto` (가능한 경우 우선순위 용량 사용) 또는 `standard_only` (항상 표준 용량 사용). [서비스 티어(Service Tiers)](https://docs.claude.com/en/api/service-tiers)를 참조하세요. | - |

## 수동 구성 (Manual Configuration) {#_manual_configuration}

[AnthropicChatModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-anthropic/src/main/java/org/springframework/ai/anthropic/AnthropicChatModel.java)은 `ChatModel` 인터페이스를 구현하며 공식 Anthropic Java SDK를 사용하여 Claude에 연결합니다.

**Maven**

프로젝트의 Maven `pom.xml` 파일에 `spring-ai-anthropic` 의존성을 추가합니다:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-anthropic</artifactId>
</dependency>
```

**Gradle**

또는 Gradle `build.gradle` 빌드 파일에 추가합니다:

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-anthropic'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리(Dependency Management)](../../getting-started.md#dependency-management) 섹션을 참조하세요.
:::

### 인증 (Authentication) {#_authentication}

프로그래밍 방식 또는 환경 변수를 통해 API 키를 구성합니다:

```java
var chatOptions = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-20250514")
    .maxTokens(1024)
    .apiKey(System.getenv("ANTHROPIC_API_KEY"))
    .build();

var chatModel = AnthropicChatModel.builder()
    .options(chatOptions)
    .build();
```

또는 환경 변수를 설정하여 SDK가 자동으로 감지하도록 합니다:

```bash
export ANTHROPIC_API_KEY=<your-api-key>
```

```java
// API 키는 ANTHROPIC_API_KEY 환경 변수에서 자동으로 감지됩니다
var chatModel = AnthropicChatModel.builder()
    .options(AnthropicChatOptions.builder()
        .model("claude-sonnet-4-20250514")
        .maxTokens(1024)
        .build())
    .build();
```

### 기본 사용법 (Basic Usage) {#_basic_usage}

```java
ChatResponse response = chatModel.call(
    new Prompt("Generate the names of 5 famous pirates."));

// 또는 스트리밍 응답 사용
Flux<ChatResponse> stream = chatModel.stream(
    new Prompt("Generate the names of 5 famous pirates."));
```

## 런타임 옵션 (Runtime Options) {#chat-options}

[AnthropicChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-anthropic/src/main/java/org/springframework/ai/anthropic/AnthropicChatOptions.java) 클래스는 사용할 모델, 최대 토큰 수, 중지 시퀀스(stop sequence)와 같은 모델 구성을 제공합니다.

시작 시 `AnthropicChatModel.builder().defaultOptions(options).build()` 생성자를 사용하여 기본 옵션을 구성할 수 있습니다.

런타임 시에는 `Prompt` 호출에 요청별 새 옵션을 추가하여 기본 옵션을 재정의할 수 있습니다.
예를 들어 특정 요청에 대해 기본 모델과 최대 토큰 수를 재정의하려면 다음과 같이 합니다:

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the names of 5 famous pirates.",
        AnthropicChatOptions.builder()
            .model("claude-sonnet-4-20250514")
            .maxTokens(2048)
        .build()
    ));
```

### 채팅 옵션 (Chat Options) {#_chat_options}

| Option | Description | Default |
| --- | --- | --- |
| model | 사용할 Claude 모델의 이름입니다. 모델에는 `claude-sonnet-4-20250514`, `claude-opus-4-20250514`, `claude-3-5-sonnet-20241022`, `claude-3-5-haiku-20241022` 등이 포함됩니다. [Claude 모델(Claude Models)](https://docs.anthropic.com/en/docs/about-claude/models)을 참조하세요. | `claude-sonnet-4-20250514` |
| maxTokens | 응답에서 생성할 최대 토큰 수입니다. | 4096 |
| temperature | 더 이상 사용되지 않으며(deprecated) `WARN` 로그와 함께 무시됩니다. 이 옵션을 제거하세요. | - |
| topP | 더 이상 사용되지 않으며(deprecated) `WARN` 로그와 함께 무시됩니다. 이 옵션을 제거하세요. | - |
| topK | 더 이상 사용되지 않으며(deprecated) `WARN` 로그와 함께 무시됩니다. 이 옵션을 제거하세요. | - |
| stopSequences | 모델이 생성을 중지하도록 트리거하는 사용자 정의 시퀀스입니다. | - |
| apiKey | 인증용 API 키입니다. 설정하지 않으면 `ANTHROPIC_API_KEY` 환경 변수에서 자동으로 감지합니다. | - |
| baseUrl | Anthropic API의 베이스 URL입니다. | [api.anthropic.com](https://api.anthropic.com) |
| timeout | 호출별 타임아웃 재정의입니다. `ChatClient.Builder.defaultOptions()` 또는 요청별 `ChatClient.prompt().options(…)`를 통해 설정하면 해당 호출에만 제한이 적용되며 `spring.ai.anthropic.timeout` 생성 시점 기본값을 재정의합니다. | 60초 |
| maxRetries | 실패한 요청에 대한 최대 재시도 횟수입니다. | 2 |
| proxy | HTTP 클라이언트의 프록시 설정입니다. | - |
| customHeaders | 모든 요청에 포함할 사용자 정의 HTTP 헤더입니다(클라이언트 레벨). | - |
| httpHeaders | 요청별 HTTP 헤더입니다. `MessageCreateParams.putAdditionalHeader()`를 통해 개별 API 호출에 추가됩니다. 요청 레벨 추적, 베타 API 헤더 또는 라우팅에 유용합니다. | - |
| cacheOptions | 프롬프트 캐싱 동작 구성을 위한 옵션입니다. 캐싱 전략, 멀티 블록 캐싱, TTL 및 콘텐츠 길이 요구 사항을 포함합니다. | - |
| thinking | 사고(Thinking) 기능 구성입니다. 편의 빌더인 `thinkingEnabled(budgetTokens)`, `thinkingEnabled(budgetTokens, display)`, `thinkingAdaptive()`, `thinkingAdaptive(display)`, `thinkingDisabled()`를 사용하거나 원시 `ThinkingConfigParam`을 전달할 수 있습니다. `display` 매개변수는 응답에서 사고 콘텐츠가 표시되는 방식을 제어합니다: `SUMMARIZED`(요약된 형태) 또는 `OMITTED`(편집됨, 서명만 제공). | - |
| outputConfig | 구조화된 출력(JSON 스키마) 및 노력(effort) 제어를 위한 출력 구성입니다. 전체 제어를 위해 `outputConfig(OutputConfig)`를 사용하거나 편의 메서드인 `outputSchema(String)` 및 `effort(OutputConfig.Effort)`를 사용할 수 있습니다. `claude-sonnet-4-6` 이상이 필요합니다. | - |
| inferenceGeo | 요청이 처리되는 지리적 지역을 제어합니다. 지원되는 값: `us`, `eu`. 데이터 레지던시(데이터 상주 요건) 규정 준수에 사용됩니다. `spring.ai.anthropic.chat.inference-geo`를 통해 구성할 수 있습니다. | - |
| serviceTier | 요청에 대한 용량 라우팅을 제어합니다. 상황에 따라 우선순위 용량을 사용하려면 `MessageCreateParams.ServiceTier.AUTO`를 사용하고, 항상 표준 용량을 사용하려면 `STANDARD_ONLY`를 사용하세요. [서비스 티어(Service Tiers)](https://docs.claude.com/en/api/service-tiers)를 참조하세요. | - |

### 툴 호출 옵션 (Tool Calling Options) {#_tool_calling_options}

| Option | Description | Default |
| --- | --- | --- |
| toolChoice | 모델이 호출할 툴(호출 여부 포함)을 제어합니다. `ToolChoiceAuto`, `ToolChoiceAny`, `ToolChoiceTool`, `ToolChoiceNone`을 사용합니다. | AUTO |
| toolCallbacks | 모델에 등록할 툴 콜백 목록입니다. | - |
| disableParallelToolUse | true인 경우 모델은 응답당 최대 하나의 툴만 사용합니다. | false |

::: tip
모델 전용 [AnthropicChatOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-anthropic/src/main/java/org/springframework/ai/anthropic/AnthropicChatOptions.java) 외에도, [ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java)로 생성된 범용 [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) 인스턴스를 사용할 수 있습니다.
:::

## 속도 제한 메타데이터 (Rate Limit Metadata) {#_rate_limit_metadata}

Anthropic API는 모든 응답에 [속도 제한 헤더(rate limit headers)](https://docs.anthropic.com/en/api/rate-limits#response-headers)를 포함하여 현재 요청 및 토큰 할당량과 각 윈도우가 초기화되는 시점을 보고합니다.
Spring AI는 응답 헤더로부터 파퓰레이트된 `AnthropicRateLimit`을 반환하는 표준 `ChatResponseMetadata#getRateLimit()` 접근자를 통해 이 데이터를 노출합니다.

이식 가능한 `RateLimit` 인터페이스는 요청 및 토큰 계열을 노출합니다:

```java
ChatResponse response = chatModel.call(prompt);

RateLimit rateLimit = response.getMetadata().getRateLimit();
rateLimit.getRequestsLimit();      // 전체 요청 상한
rateLimit.getRequestsRemaining();  // 현재 윈도우에 남은 요청 수
rateLimit.getRequestsReset();      // 요청 윈도우가 초기화될 때까지의 시간

rateLimit.getTokensLimit();        // 전체 토큰 상한
rateLimit.getTokensRemaining();    // 현재 윈도우에 남은 토큰 수
rateLimit.getTokensReset();        // 토큰 윈도우가 초기화될 때까지의 시간
```

Anthropic은 입력 토큰과 출력 토큰에 대해 별도의 버킷도 보고합니다.
이는 구체적인 타입인 `AnthropicRateLimit`을 통해 노출됩니다:

```java
if (response.getMetadata().getRateLimit() instanceof AnthropicRateLimit anthropic) {
    anthropic.getInputTokensLimit();
    anthropic.getInputTokensRemaining();
    anthropic.getInputTokensReset();

    anthropic.getOutputTokensLimit();
    anthropic.getOutputTokensRemaining();
    anthropic.getOutputTokensReset();
}
```

Anthropic이 특정 응답에서 속도 제한 헤더를 반환하지 않으면, `getRateLimit()`은 다른 Spring AI 프로바이더의 규칙에 맞춰 `EmptyRateLimit` 인스턴스를 대신 반환합니다.

속도 제한 메타데이터는 동기식 `call(Prompt)` 및 스트리밍 `stream(Prompt)` 경로 모두에서 채워집니다.
스트리밍 응답의 경우 스트림 시작 시 헤더를 한 번 읽어 최종 사용량을 전달하는 응답 청크에 첨부하므로, 해당 청크의 `getRateLimit()`에서 값이 채워진 `AnthropicRateLimit`을 확인할 수 있습니다.

::: info
응답 헤더를 읽기 위해 스트리밍 경로는 `Schedulers.boundedElastic()` 워커에서 Anthropic SDK의 블로킹 스트림을 소비하므로, 스트리밍 호출은 스트림이 지속되는 동안 워커 스레드를 점유합니다.
:::

## 툴 호출 (Tool Calling) {#_tool_calling}

`AnthropicChatModel`은 툴 호출을 지원합니다. Claude는 툴 실행을 요청할 수 있지만 툴 자체를 직접 실행하지는 않으며, Spring AI가 실행을 처리합니다.

대부분의 애플리케이션의 경우 자동 등록되는 `ToolCallingAdvisor`와 함께 `ChatClient`를 사용하세요([툴 호출(Tool Calling)](../tools.md) 참조). 루프를 직접 제어하는 저수준 제어가 필요한 경우(예: 툴 호출과 [프롬프트 캐싱](#_prompt_caching)을 결합할 때)에는 [ChatModel 툴 호출(ChatModel Tool Calling)](../tools/chatmodel-tool-calling.md)을 참조하세요.

### 툴 선택 옵션 (Tool Choice Options) {#_tool_choice_options}

`toolChoice` 옵션을 통해 Claude가 어떤 툴을 선택할지 제어할 수 있습니다:

```java
import com.anthropic.models.messages.ToolChoiceAny;
import com.anthropic.models.messages.ToolChoiceTool;
import com.anthropic.models.messages.ToolChoiceNone;

// 사용 가능한 툴 중 아무거나 강제로 사용하도록 설정
var options = AnthropicChatOptions.builder()
    .toolChoice(ToolChoiceAny.builder().build())
    .toolCallbacks(...)
    .build();

// 특정 툴을 강제로 사용하도록 설정
var options = AnthropicChatOptions.builder()
    .toolChoice(ToolChoiceTool.builder().name("getCurrentWeather").build())
    .toolCallbacks(...)
    .build();

// 툴 사용을 완전히 비활성화
var options = AnthropicChatOptions.builder()
    .toolChoice(ToolChoiceNone.builder().build())
    .toolCallbacks(...)
    .build();
```

::: tip
Anthropic Java SDK는 공통 툴 선택을 위한 편리한 정적 팩토리 메서드를 제공하므로 코드를 더욱 간결하게 작성할 수 있습니다:

- `ToolChoice.ofAuto(…)` 대신 `ToolChoice.auto()`를 사용할 수 있습니다.
- `ToolChoice.ofAny(…)` 대신 `ToolChoice.any()`를 사용할 수 있습니다.
- `ToolChoice.ofNone(…)` 대신 `ToolChoice.none()`를 사용할 수 있습니다.
:::

## 스트리밍 (Streaming) {#_streaming}

Anthropic SDK 모듈은 동기 및 스트리밍 응답을 모두 지원합니다. 스트리밍을 사용하면 Claude가 응답을 생성하는 즉시 점진적으로 반환할 수 있습니다.

```java
Flux<ChatResponse> stream = chatModel.stream(new Prompt("Tell me a story"));

stream.subscribe(response -> {
    String content = response.getResult().getOutput().getContent();
    if (content != null) {
        System.out.print(content);
    }
});
```

## 확장된 사고 (Extended Thinking) {#_extended_thinking}

Anthropic Claude 모델은 최종 답변을 제공하기 전에 추론 과정을 보여줄 수 있는 "사고(thinking)" 기능을 지원합니다. 이는 수학, 논리 및 분석 작업과 같이 단계별 추론이 필요한 복잡한 질문에 특히 유용합니다.

::: info
**지원 모델**

사고 기능은 다음 Claude 모델에서 지원됩니다:

- Claude 4 모델 (`claude-opus-4-20250514`, `claude-sonnet-4-20250514`)
- Claude 3.7 Sonnet (`claude-3-7-sonnet-20250219`)

**모델별 기능:**

- **Claude 3.7 Sonnet**: 전체 사고 출력을 반환합니다.
- **Claude 4 모델**: 요약된 사고(summarized thinking) 및 향상된 툴 통합을 지원합니다.

API 요청 구조는 지원되는 모든 모델에서 동일하지만 출력 동작은 다릅니다.
:::

### 사고 기능 구성 (Thinking Configuration) {#_thinking_configuration}

사고 기능을 활성화하려면 사고 예산(thinking budget)을 설정해야 합니다.
`budgetTokens`는 1024 이상이어야 하며 `maxTokens`보다 작아야 합니다.

### 편의 빌더 메서드 (Convenience Builder Methods) {#_convenience_builder_methods}

`AnthropicChatOptions.Builder`는 사고 구성을 위한 편의 메서드를 제공합니다:

```java
// 특정 토큰 예산으로 사고 기능 활성화
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-20250514")
    .maxTokens(16000)
    .thinkingEnabled(10000L)    // 예산은 >= 1024 및 < maxTokens이어야 함
    .build();

// Claude가 사고할지 여부를 적응형으로 결정하도록 설정
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-20250514")
    .thinkingAdaptive()
    .build();

// 사고 기능을 명시적으로 비활성화
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-20250514")
    .thinkingDisabled()
    .build();
```

SDK 원시 `ThinkingConfigParam`을 직접 사용할 수도 있습니다:

```java
import com.anthropic.models.messages.ThinkingConfigParam;
import com.anthropic.models.messages.ThinkingConfigEnabled;

var options = AnthropicChatOptions.builder()
    .thinking(ThinkingConfigParam.ofEnabled(
        ThinkingConfigEnabled.builder().budgetTokens(10000L).build()))
    .build();
```

### 사고 표시 설정 (Thinking Display Setting) {#_thinking_display_setting}

기본적으로 전체 사고 출력이 응답에 반환됩니다. 토큰 비용을 줄이기 위해 `display` 매개변수로 이를 제어할 수 있습니다:

- ***`SUMMARIZED`*** — Claude가 온전히 사고 과정을 거치지만, 원시 생각의 사슬(chain-of-thought) 대신 압축된 요약을 반환합니다. 추론 과정에 대한 인사이트를 제공하면서도 출력 토큰을 절감합니다.
- ***`OMITTED`*** — 사고 과정은 수행되지만 응답에서는 완전히 편집되어 제외됩니다. 암호화 서명만 반환됩니다(멀티턴 연속성에 필요). 출력 토큰 비용이 가장 적습니다.

```java
import com.anthropic.models.messages.ThinkingConfigEnabled;
import com.anthropic.models.messages.ThinkingConfigAdaptive;

// 요약 표시 형태로 사고 활성화
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-20250514")
    .maxTokens(16000)
    .thinkingEnabled(10000L, ThinkingConfigEnabled.Display.SUMMARIZED)
    .build();

// 생략 표시 형태로 사고 활성화
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-20250514")
    .maxTokens(16000)
    .thinkingEnabled(10000L, ThinkingConfigEnabled.Display.OMITTED)
    .build();

// 요약 표시 형태의 적응형 사고
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-20250514")
    .maxTokens(16000)
    .thinkingAdaptive(ThinkingConfigAdaptive.Display.SUMMARIZED)
    .build();
```

::: info
표시 설정은 최종 답변의 품질에 영향을 미치지 않습니다. Claude는 설정과 무관하게 동일한 양의 사고를 수행합니다. 응답에 어떤 사고 콘텐츠가 반환되는지만 제어합니다.
:::

### 비스트리밍 예제 {#_non_streaming_example}

```java
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-20250514")
    .maxTokens(16000)
    .thinkingEnabled(10000L)
    .build();

ChatResponse response = chatModel.call(
    new Prompt("Are there an infinite number of prime numbers such that n mod 4 == 3?", options));

// 응답은 메시지가 다음 순서의 콘텐츠 블록을 담고 있는 단일 생성 결과입니다:
// ReasoningPart(사고 또는 편집된 사고), TextPart, ToolCallPart, ...
AssistantMessage message = response.getResult().getOutput();
for (MessagePart part : message.getParts()) {
    if (part instanceof ReasoningPart reasoning) {
        if (AnthropicChatModel.PAYLOAD_REDACTED_THINKING.equals(reasoning.payload().kind())) {
            // 안전상 편집된 추론: 텍스트는 없고 재생(replay)을 위한 불투명 페이로드만 포함
            System.out.println("Redacted thinking");
        }
        else {
            // Claude의 추론; 서명은 reasoning.payload().data()에 포함됨
            System.out.println("Thinking: " + reasoning.text());
        }
    }
    else if (part instanceof TextPart text) {
        System.out.println("Answer: " + text.text());
    }
}
// 편의 뷰
System.out.println(message.getReasoning());  // ReasoningParts
System.out.println(message.getText());       // 병합된 TextParts
```

### 스트리밍 예제 {#_streaming_example}

사고 기능은 스트리밍 모드에서 완벽하게 지원됩니다.
스트리밍되는 모든 청크는 자신이 속한 콘텐츠 블록 인덱스가 찍힌 하나의 파트를 전달합니다(`StreamingParts` 참조). 사고 델타는 부분 `ReasoningPart`로, 서명은 페이로드만 전달하는 부분 `ReasoningPart`로, 텍스트 델타는 부분 `TextPart`로 도착합니다.
편집된 사고 블록 및 Spring AI가 아직 모델링하지 않은 모든 블록(예: 서버 툴 사용 또는 그 결과)은 블록이 완료되면 하나의 완전한 파트로 도착합니다.
툴 사용은 해당 블록이 시작될 때 공지되며, 이후 각 입력 델타가 툴 호출이 아닌 부분 `ToolCallPart`로 전달됩니다([스트리밍 툴 호출 인수(Streaming Tool Call Arguments)](../tools.md#streaming-tool-call-arguments) 참조).
완전한 툴 호출은 이전과 마찬가지로 응답의 최종 청크에 도착합니다.
`MessageAggregator`(`ChatClient` 및 어드바이저에서 사용됨)는 이러한 청크들로부터 순서가 지정된 파트를 재구성합니다.

```java
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-20250514")
    .maxTokens(16000)
    .thinkingEnabled(10000L)
    .build();

Flux<ChatResponse> stream = chatModel.stream(
    new Prompt("Are there an infinite number of prime numbers such that n mod 4 == 3?", options));

stream.subscribe(response -> {
    AssistantMessage message = response.getResult().getOutput();
    for (MessagePart part : message.getParts()) {
        if (part instanceof ReasoningPart reasoning && reasoning.text() != null) {
            // 사고 델타; 이 청크에서는 getText()가 비어 있음
            System.out.print(reasoning.text());
        }
        else if (part instanceof TextPart text) {
            // 답변 델타
            System.out.print(text.text());
        }
    }
});
```

스트림 끝에서 집계된 메시지는 위의 비스트리밍 응답과 동일한 형태를 가집니다: `getParts()`는 완전한 `ReasoningPart`(텍스트 및 서명), `TextPart`들 및 모든 `ToolCallPart`를 블록 순서대로 유지합니다.

::: info
한 릴리스 동안 스트리밍된 청크는 이전 버전과의 호환을 위해 `thinking`(`AnthropicChatModel.THINKING_METADATA_KEY`, 사고 델타에서 `true`), `thinkingText`(`AnthropicChatModel.THINKING_TEXT_METADATA_KEY`, 사고 델타), `signature`, `data` 메타데이터 키도 포함합니다.
이들은 더 이상 사용되지 않으므로(deprecated) 대신 파트(part)를 읽으세요.
:::

### 응답 구조 (Response Structure) {#_response_structure}

사고 기능이 활성화되면 응답 메시지는 다음 파트들을 포함합니다:

| Part | Payload | Description |
| --- | --- | --- |
| ***`ReasoningPart`*** | `OpaquePayload("anthropic", "signature", …)` | `text()`에 포함된 Claude의 추론입니다. 페이로드는 변경 없이 그대로 재생(replay)되어야 하는 암호화 서명입니다. |
| ***`ReasoningPart` (redacted)*** | `OpaquePayload("anthropic", "redacted_thinking", …)` | 안전상 편집된 추론으로, `AnthropicChatModel.PAYLOAD_REDACTED_THINKING` 페이로드 종류로 식별됩니다. `text()`는 `null`입니다. |
| ***`TextPart`*** | *(없음)* | 답변 텍스트이며, `getText()`를 통해 결합된 형태로도 확인할 수 있습니다. |
| ***`ToolCallPart`*** | *(없음)* | 툴 호출이며, `getToolCalls()`를 통해서도 확인할 수 있습니다. |
| ***`UnknownPart`*** | *(없음)* | Spring AI가 아직 모델링하지 않은 블록(서버 툴 사용, 웹 검색 및 코드 실행 결과, 컨테이너 업로드 등)으로, 원시 JSON으로 유지됩니다. 예를 들어 `pause_turn`으로 일시 중지된 턴을 계속하거나 웹 검색 결과 인용을 유지하기 위해 Anthropic에 그대로 재생됩니다. 다른 프로바이더의 파트는 재생되지 않습니다. |

### 툴 호출과 함께 사고 기능 사용 {#_thinking_with_tool_calls}

사고 기능이 활성화되어 있고 Claude가 툴을 호출하기로 결정하면, 해당 응답의 사고 블록이 자동으로 보존되어 툴 결과와 함께 후속 요청에서 다시 전달(replay)됩니다.
재생 시 사고 블록을 생략해도 요청이 실패하지는 않지만, Anthropic은 확장된 사고 없이 응답을 조용히 반환합니다. 이 경우 Spring AI는 경고 로그를 남깁니다.

특별한 구성은 필요하지 않습니다.
자동 관리되는 툴 루프(`ToolCallingAdvisor`가 포함된 `ChatClient`)를 사용하든, `ToolCallingManager`를 통해 루프를 수동으로 제어하든 관계없이 Spring AI가 재생 처리를 투명하게 처리합니다.

## 멀티모달 지원 (Multi-Modal Support) {#_multi_modal_support}

Anthropic SDK 모듈은 멀티모달 입력을 지원하므로 프롬프트에 텍스트와 함께 이미지 및 PDF 문서를 보낼 수 있습니다.

### 이미지 입력 {#_image_input}

`Media` 클래스를 사용하여 분석할 이미지를 Claude에 보냅니다:

```java
var imageResource = new ClassPathResource("/test-image.png");

var userMessage = UserMessage.builder()
    .text("What do you see in this image?")
    .media(List.of(new Media(MimeTypeUtils.IMAGE_PNG, imageResource)))
    .build();

ChatResponse response = chatModel.call(new Prompt(List.of(userMessage)));
```

지원되는 이미지 형식: PNG, JPEG, GIF, WebP. 이미지는 다음과 같이 제공될 수 있습니다:

- 바이트 배열 (자동으로 Base64 인코딩됨)
- HTTPS URL (API로 직접 전달됨)

### PDF 문서 입력 {#_pdf_document_input}

Claude가 분석할 PDF 문서를 보냅니다:

```java
var pdfResource = new ClassPathResource("/document.pdf");

var userMessage = UserMessage.builder()
    .text("Please summarize this document.")
    .media(List.of(new Media(new MimeType("application", "pdf"), pdfResource)))
    .build();

ChatResponse response = chatModel.call(new Prompt(List.of(userMessage)));
```

### 다중 미디어 항목 {#_multiple_media_items}

단일 메시지에 여러 이미지 또는 문서를 포함할 수 있습니다:

```java
var userMessage = UserMessage.builder()
    .text("Compare these two images.")
    .media(List.of(
        new Media(MimeTypeUtils.IMAGE_PNG, image1Resource),
        new Media(MimeTypeUtils.IMAGE_PNG, image2Resource)))
    .build();
```

텍스트가 먼저 전송되고 그 뒤에 미디어가 각각 하나의 콘텐츠 블록으로 전송됩니다.

### 텍스트와 미디어 인터리빙 (Interleaving Text and Media) {#_interleaving_text_and_media}

텍스트를 기준으로 각 이미지가 배치되는 위치를 제어하려면 파트(parts)로부터 메시지를 구성합니다.
각 `MessagePart`는 파트가 추가된 순서대로 하나의 콘텐츠 블록이 됩니다:

```java
var userMessage = UserMessage.builder()
    .part(TextPart.of("The first chart:"))
    .part(MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG, image1Resource)))
    .part(TextPart.of("The second chart:"))
    .part(MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG, image2Resource)))
    .part(TextPart.of("Which one shows the larger growth?"))
    .build();
```

사용자 메시지에 프롬프트 캐싱이 적용되는 경우 캐시 중단점(cache breakpoint)은 마지막 텍스트 블록에 지정됩니다.

## 인용 (Citations) {#_citations}

Anthropic의 [Citations API](https://docs.anthropic.com/en/docs/build-with-claude/citations)를 사용하면 Claude가 응답을 생성할 때 제공된 문서의 특정 부분을 참조할 수 있습니다.
프롬프트에 인용 문서가 포함되면 Claude는 원본 자료를 인용할 수 있으며, 응답 메타데이터에 인용 메타데이터(문자 범위, 페이지 번호 또는 콘텐츠 블록)가 반환됩니다.

인용은 다음에 도움이 됩니다:

- ***정확도 검증***: 사용자가 원본 자료를 대조하여 Claude의 응답을 검증할 수 있습니다
- ***투명성***: 문서의 어떤 부분이 응답에 영향을 미쳤는지 정확히 확인할 수 있습니다
- ***규정 준수***: 규제 산업에서 출처 표기 요건을 충족합니다
- ***신뢰도 증대***: 정보의 출처를 명확히 보여줌으로써 신뢰를 구축합니다

::: info
**지원 모델**

인용은 Claude 3.7 Sonnet 및 Claude 4 모델(Opus 및 Sonnet)에서 지원됩니다.

**문서 유형**

세 가지 유형의 인용 문서가 지원됩니다:

- ***일반 텍스트(Plain Text)***: 문자 수준 인용이 포함된 텍스트 콘텐츠
- ***PDF***: 페이지 수준 인용이 포함된 PDF 문서
- ***사용자 정의 콘텐츠(Custom Content)***: 블록 수준 인용이 포함된 사용자 정의 콘텐츠 블록
:::

### 인용 문서 생성 {#_creating_citation_documents}

`AnthropicCitationDocument` 빌더를 사용하여 인용 가능한 문서를 생성합니다:

#### 일반 텍스트 문서 {#_plain_text_documents}

```java
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .plainText("The Eiffel Tower was completed in 1889 in Paris, France. " +
               "It stands 330 meters tall and was designed by Gustave Eiffel.")
    .title("Eiffel Tower Facts")
    .citationsEnabled(true)
    .build();
```

#### PDF 문서 {#_pdf_documents}

```java
// 파일 경로로부터 생성
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .pdfFile("path/to/document.pdf")
    .title("Technical Specification")
    .citationsEnabled(true)
    .build();

// 바이트 배열로부터 생성
byte[] pdfBytes = loadPdfBytes();
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .pdf(pdfBytes)
    .title("Product Manual")
    .citationsEnabled(true)
    .build();
```

#### 사용자 정의 콘텐츠 블록 {#_custom_content_blocks}

세밀한 인용 제어를 위해 사용자 정의 콘텐츠 블록을 사용합니다:

```java
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .customContent(
        "The Great Wall of China is approximately 21,196 kilometers long.",
        "It was built over many centuries, starting in the 7th century BC.",
        "The wall was constructed to protect Chinese states from invasions."
    )
    .title("Great Wall Facts")
    .citationsEnabled(true)
    .build();
```

### 요청에서 인용 사용 {#_using_citations_in_requests}

채팅 옵션에 인용 문서를 포함합니다:

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "When was the Eiffel Tower built and how tall is it?",
        AnthropicChatOptions.builder()
            .model("claude-sonnet-4-20250514")
            .maxTokens(1024)
            .citationDocuments(document)
            .build()
    )
);
```

#### 다중 문서 {#_multiple_documents}

Claude가 참조할 여러 문서를 제공할 수 있습니다:

```java
AnthropicCitationDocument parisDoc = AnthropicCitationDocument.builder()
    .plainText("Paris is the capital city of France with a population of 2.1 million.")
    .title("Paris Information")
    .citationsEnabled(true)
    .build();

AnthropicCitationDocument eiffelDoc = AnthropicCitationDocument.builder()
    .plainText("The Eiffel Tower was designed by Gustave Eiffel for the 1889 World's Fair.")
    .title("Eiffel Tower History")
    .citationsEnabled(true)
    .build();

ChatResponse response = chatModel.call(
    new Prompt(
        "What is the capital of France and who designed the Eiffel Tower?",
        AnthropicChatOptions.builder()
            .model("claude-sonnet-4-20250514")
            .citationDocuments(parisDoc, eiffelDoc)
            .build()
    )
);
```

### 인용 문서 캐싱 {#_caching_citation_documents}

인용 문서는 첫 번째 사용자 메시지의 일부로 전송되며 일반적으로 용량이 크고 요청 간에 동일하므로, [프롬프트 캐싱](#_prompt_caching)에 매우 적합합니다.
`NONE` 또는 `TOOLS_ONLY` 이외의 캐시 전략이 활성화되면 마지막 인용 문서 블록에 캐시 중단점이 배치됩니다.
이 중단점은 요청의 모든 문서를 포괄하며, 동일한 문서를 전송하는 후속 요청 시 Anthropic은 캐시에서 이를 읽어옵니다.

```java
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .pdf(pdfBytes)
    .title("Annual Report")
    .citationsEnabled(true)
    .build();

AnthropicChatOptions options = AnthropicChatOptions.builder()
    .citationDocuments(document)
    .cacheOptions(AnthropicCacheOptions.builder()
        .strategy(AnthropicCacheStrategy.SYSTEM_ONLY)
        .build())
    .build();
```

문서 중단점은 `MessageType.SYSTEM` TTL을 사용하며 요청당 허용되는 4개의 캐시 중단점 중 하나를 소비합니다.
문서 블록에 지정된 중단점은 그 앞에 위치한 시스템 프롬프트도 함께 캐싱하므로, `TOOLS_ONLY`는 문서를 캐시하지 않습니다.

멀티턴 대화에서 문서는 첫 번째 사용자 메시지에만 첨부되므로 대화가 길어져도 캐시된 접두사는 안정적으로 유지됩니다.

### 인용 정보 접근 {#_accessing_citations}

인용 정보는 응답 메타데이터로 반환됩니다:

```java
ChatResponse response = chatModel.call(prompt);

// 메타데이터에서 인용 목록 가져오기
@SuppressWarnings("unchecked")
List<Citation> citations = (List<Citation>) response.getMetadata().get("citations");

// 선택 사항: 메타데이터에서 직접 인용 횟수 가져오기
Integer citationCount = (Integer) response.getMetadata().get("citationCount");
System.out.println("Total citations: " + citationCount);

// 각 인용 처리
for (Citation citation : citations) {
    System.out.println("Document: " + citation.getDocumentTitle());
    System.out.println("Location: " + citation.getLocationDescription());
    System.out.println("Cited text: " + citation.getCitedText());
    System.out.println("Document index: " + citation.getDocumentIndex());
    System.out.println();
}
```

### 인용 유형 {#_citation_types}

인용에는 문서 유형에 따라 서로 다른 위치 정보가 포함됩니다:

#### 문자 위치 (일반 텍스트) {#_character_location_plain_text}

일반 텍스트 문서의 경우 인용에 문자 인덱스가 포함됩니다:

```java
Citation citation = citations.get(0);
if (citation.getType() == Citation.LocationType.CHAR_LOCATION) {
    int start = citation.getStartCharIndex();
    int end = citation.getEndCharIndex();
    String text = citation.getCitedText();
    System.out.println("Characters " + start + "-" + end + ": " + text);
}
```

#### 페이지 위치 (PDF) {#_page_location_pdf}

PDF 문서의 경우 인용에 페이지 번호가 포함됩니다:

```java
Citation citation = citations.get(0);
if (citation.getType() == Citation.LocationType.PAGE_LOCATION) {
    int startPage = citation.getStartPageNumber();
    int endPage = citation.getEndPageNumber();
    System.out.println("Pages " + startPage + "-" + endPage);
}
```

#### 콘텐츠 블록 위치 (사용자 정의 콘텐츠) {#_content_block_location_custom_content}

사용자 정의 콘텐츠의 경우 인용이 특정 콘텐츠 블록을 참조합니다:

```java
Citation citation = citations.get(0);
if (citation.getType() == Citation.LocationType.CONTENT_BLOCK_LOCATION) {
    int startBlock = citation.getStartBlockIndex();
    int endBlock = citation.getEndBlockIndex();
    System.out.println("Content blocks " + startBlock + "-" + endBlock);
}
```

### 전체 예제 {#_complete_example}

다음은 인용 사용법을 보여주는 전체 예제입니다:

```java
// 인용 문서 생성
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .plainText("Spring AI is an application framework for AI engineering. " +
               "It provides a Spring-friendly API for developing AI applications. " +
               "The framework includes abstractions for chat models, embedding models, " +
               "and vector databases.")
    .title("Spring AI Overview")
    .citationsEnabled(true)
    .build();

// 문서와 함께 모델 호출
ChatResponse response = chatModel.call(
    new Prompt(
        "What is Spring AI?",
        AnthropicChatOptions.builder()
            .model("claude-sonnet-4-20250514")
            .maxTokens(1024)
            .citationDocuments(document)
            .build()
    )
);

// 응답 표시
System.out.println("Response: " + response.getResult().getOutput().getText());
System.out.println("\nCitations:");

// 인용 정보 처리
List<Citation> citations = (List<Citation>) response.getMetadata().get("citations");

if (citations != null && !citations.isEmpty()) {
    for (int i = 0; i < citations.size(); i++) {
        Citation citation = citations.get(i);
        System.out.println("\n[" + (i + 1) + "] " + citation.getDocumentTitle());
        System.out.println("    Location: " + citation.getLocationDescription());
        System.out.println("    Text: " + citation.getCitedText());
    }
} else {
    System.out.println("No citations were provided in the response.");
}
```

### 모범 사례 (Best Practices) {#_best_practices}

1. ***설명적인 제목 사용***: 사용자가 인용에서 출처를 식별할 수 있도록 인용 문서에 의미 있는 제목을 제공하세요.
2. ***null 인용 검사***: 모든 응답에 인용이 포함되는 것은 아니므로 접근하기 전에 항상 인용 메타데이터가 존재하는지 확인하세요.
3. ***문서 크기 고려***: 문서가 클수록 더 많은 컨텍스트를 제공하지만 입력 토큰이 더 많이 소비되고 응답 시간에 영향을 미칠 수 있습니다.
4. ***여러 문서 활용***: 여러 출처에 걸친 질문에 답변할 때는 여러 번 호출하는 대신 단일 요청에 관련된 모든 문서를 제공하세요.
5. ***적절한 문서 유형 사용***: 단순한 콘텐츠에는 일반 텍스트를, 기존 문서에는 PDF를, 인용 단위(granularity)를 세밀하게 제어해야 할 때는 사용자 정의 콘텐츠 블록을 선택하세요.

### 인용 문서 옵션 {#_citation_document_options}

#### 컨텍스트 필드 {#_context_field}

인용되지는 않지만 Claude의 이해를 돕기 위한 문서 관련 컨텍스트를 선택적으로 제공할 수 있습니다:

```java
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .plainText("...")
    .title("Legal Contract")
    .context("This is a merger agreement dated January 2024 between Company A and Company B")
    .build();
```

#### 인용 제어 {#_controlling_citations}

기본적으로 모든 문서에서 인용이 비활성화되어 있습니다(옵트인 방식).
인용을 활성화하려면 명시적으로 `citationsEnabled(true)`를 설정하세요:

```java
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .plainText("The Eiffel Tower was completed in 1889...")
    .title("Historical Facts")
    .citationsEnabled(true)  // 이 문서에 대해 명시적으로 인용 활성화
    .build();
```

배경 컨텍스트용으로 인용 없이 문서를 제공할 수도 있습니다:

```java
AnthropicCitationDocument backgroundDoc = AnthropicCitationDocument.builder()
    .plainText("Background information about the industry...")
    .title("Context Document")
    // citationsEnabled의 기본값은 false - Claude가 이를 활용하지만 인용하지는 않음
    .build();
```

::: info
Anthropic은 요청 내의 모든 문서에 대해 일관된 인용 설정을 요구합니다.
동일한 요청 내에서 인용이 활성화된 문서와 비활성화된 문서를 혼합하여 사용할 수 없습니다.
:::

## 프롬프트 캐싱 (Prompt Caching) {#_prompt_caching}

Anthropic의 [프롬프트 캐싱(Prompt Caching)](https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching)은 API 호출 전반에서 반복되는 컨텍스트를 캐싱하여 비용과 지연 시간을 줄여줍니다. Anthropic SDK 모듈은 구성 가능한 전략, TTL 및 메시지 유형별 설정을 통한 프롬프트 캐싱을 지원합니다.

### 캐싱 전략 {#_caching_strategies}

`AnthropicCacheStrategy`를 통해 다섯 가지 캐싱 전략을 사용할 수 있습니다:

| Strategy | Description |
| --- | --- |
| `NONE` | 캐싱 없음(기본값). 캐시 제어 헤더가 추가되지 않습니다. |
| `SYSTEM_ONLY` | 시스템 메시지 콘텐츠 및 인용 문서를 캐시합니다. 최대 2개의 캐시 중단점을 사용합니다. |
| `TOOLS_ONLY` | 툴 정의만 캐시합니다. 1개의 캐시 중단점을 사용합니다. |
| `SYSTEM_AND_TOOLS` | 시스템 메시지, 툴 정의 및 인용 문서를 캐시합니다. 최대 3개의 캐시 중단점을 사용합니다. |
| `CONVERSATION_HISTORY` | 시스템 메시지, 툴 정의, 인용 문서 및 대화 메시지를 캐시합니다. 최대 4개의 캐시 중단점을 사용합니다. |

::: info
Anthropic은 요청당 최대 4개의 캐시 중단점을 허용합니다. 구현체는 중단점 사용량을 추적하고 한도에 도달하면 캐시 제어 추가를 중단합니다.
:::

### 기본 사용법 {#_basic_usage_2}

```java
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-20250514")
    .maxTokens(1024)
    .cacheOptions(AnthropicCacheOptions.builder()
        .strategy(AnthropicCacheStrategy.SYSTEM_ONLY)
        .build())
    .build();

ChatResponse response = chatModel.call(
    new Prompt(List.of(
        new SystemMessage("You are an expert assistant with deep domain knowledge..."),
        new UserMessage("What is the capital of France?")),
        options));
```

### 캐시 구성 옵션 {#_cache_configuration_options}

`AnthropicCacheOptions`는 캐싱 동작에 대한 세밀한 제어를 제공합니다:

```java
var cacheOptions = AnthropicCacheOptions.builder()
    .strategy(AnthropicCacheStrategy.SYSTEM_AND_TOOLS)
    .messageTypeTtl(MessageType.SYSTEM, AnthropicCacheTtl.ONE_HOUR)     // 1시간 TTL
    .messageTypeMinContentLength(MessageType.SYSTEM, 100)                   // 최소 100자
    .multiBlockSystemCaching(true)                                          // 블록별 캐싱
    .build();
```

| Option | Description | Default |
| --- | --- | --- |
| `strategy` | 사용할 캐싱 전략입니다. | `NONE` |
| `messageTypeTtl` | 메시지 유형별 TTL입니다. 사용 가능한 값: `FIVE_MINUTES`, `ONE_HOUR`. | 모든 유형에 대해 `FIVE_MINUTES` |
| `messageTypeMinContentLength` | 메시지 유형을 캐시하기 전에 필요한 최소 콘텐츠 길이입니다. | `1` |
| `contentLengthFunction` | 콘텐츠 길이를 계산하는 커스텀 함수입니다 (예: 토큰 수 계산). | `String::length` |
| `multiBlockSystemCaching` | `true`인 경우 각 시스템 메시지가 별도의 캐시 가능한 블록이 되며, 캐시 제어는 끝에서 두 번째 블록(정적 접두사 패턴)에 적용됩니다. `false`인 경우 모든 시스템 메시지가 하나의 블록으로 병합됩니다. | `false` |
| `cacheToolResults` | `true`인 경우 요청의 마지막 툴 결과 메시지에 캐시 중단점이 배치되어 툴 호출 라운드 전반에 걸쳐 툴 출력이 캐시됩니다. `CONVERSATION_HISTORY`와 함께 적용됩니다. | `false` |

### 툴 결과 캐싱 {#_caching_tool_results}

특정 턴에서 툴 호출이 트리거되면 각 라운드마다 어시스턴트 `tool_use` 메시지와 사용자 `tool_result` 메시지가 추가되며, 늘어난 대화 기록이 매 라운드마다 Anthropic으로 다시 전송됩니다. 기본적으로 `CONVERSATION_HISTORY` 중단점은 마지막 사용자 메시지에 지정되므로, 그 뒤에 추가되는 툴 결과는 모든 중단점의 바깥에 놓이게 되어 매 라운드마다 캐시되지 않은 입력으로 비용이 청구됩니다. 툴 출력이 클 경우 이는 낭비가 됩니다.

`cacheToolResults`를 활성화하여 요청의 마지막 툴 결과 블록에 중단점을 배치하세요. 다음 라운드에서 Anthropic은 이전 라운드의 툴 결과를 다시 처리하는 대신 캐시에서 읽어옵니다:

```java
var cacheOptions = AnthropicCacheOptions.builder()
    .strategy(AnthropicCacheStrategy.CONVERSATION_HISTORY)
    .cacheToolResults(true)
    .build();
```

중단점은 각 라운드의 최신 툴 결과로 이동하므로 최신 툴 결과가 기록되는 동안 이전 라운드의 툴 출력은 캐시에서 읽혀집니다. 이는 추가로 하나의 캐시 중단점을 소비하며(Anthropic은 요청당 최대 4개 허용), `CONVERSATION_HISTORY` 하에서 툴, 시스템 및 마지막 사용자 중단점을 위한 슬롯을 남겨둡니다.
인용 문서도 함께 존재하는 경우 5개의 중단점이 4개의 슬롯을 두고 경합하게 되며 툴 정의 중단점이 제외됩니다.
요청에서 툴 정의는 시스템 프롬프트보다 앞에 위치하여 시스템 중단점에 포함되므로 이는 캐싱에 영향을 미치지 않습니다. TTL 및 최소 콘텐츠 길이는 `messageTypeTtl(MessageType.TOOL, …)` 및 `messageTypeMinContentLength(MessageType.TOOL, …)`를 통해 구성할 수 있습니다.

### 멀티 블록 시스템 캐싱 {#_multi_block_system_caching}

정적 시스템 프롬프트와 동적 지시사항이 모두 있는 경우 멀티 블록 시스템 캐싱을 사용하여 정적 부분만 캐시할 수 있습니다:

```java
var cacheOptions = AnthropicCacheOptions.builder()
    .strategy(AnthropicCacheStrategy.SYSTEM_ONLY)
    .multiBlockSystemCaching(true)
    .build();

ChatResponse response = chatModel.call(
    new Prompt(List.of(
        new SystemMessage("You are an expert knowledge base assistant..."),  // 정적 (캐시됨)
        new SystemMessage("Today's date is 2025-02-23. User timezone: PST"), // 동적
        new UserMessage("What are the latest updates?")),
        AnthropicChatOptions.builder()
            .model("claude-sonnet-4-20250514")
            .cacheOptions(cacheOptions)
            .build()));
```

### Spring Boot 구성 {#_spring_boot_configuration}

`application.properties` 또는 `application.yml`을 통해 프롬프트 캐싱을 구성합니다:

```properties
spring.ai.anthropic.chat.cache-options.strategy=SYSTEM_AND_TOOLS
spring.ai.anthropic.chat.cache-options.multi-block-system-caching=true
```

### 캐시 토큰 사용량 확인 {#_accessing_cache_token_usage}

캐시 토큰 메트릭은 네이티브 SDK `Usage` 객체를 통해 확인할 수 있습니다:

```java
ChatResponse response = chatModel.call(prompt);

com.anthropic.models.messages.Usage sdkUsage =
    (com.anthropic.models.messages.Usage) response.getMetadata().getUsage().getNativeUsage();
long cacheCreation = sdkUsage.cacheCreationInputTokens().orElse(0L);
long cacheRead = sdkUsage.cacheReadInputTokens().orElse(0L);

System.out.println("Cache creation tokens: " + cacheCreation);
System.out.println("Cache read tokens: " + cacheRead);
```

첫 번째 요청에서는 `cacheCreationInputTokens`가 0이 아닙니다(캐시에 기록된 토큰). 동일한 캐시 접두사를 사용하는 후속 요청에서는 `cacheReadInputTokens`가 0이 아닙니다(할인된 비용으로 캐시에서 읽어온 토큰).

### 대화 기록 캐싱 {#_conversation_history_caching}

`CONVERSATION_HISTORY` 전략은 시스템 메시지, 툴 정의 및 마지막 사용자 메시지를 포함한 전체 대화 컨텍스트를 캐시합니다. 이는 컨텍스트가 계속 누적되어 매 요청마다 다시 처리되어야 하는 멀티턴 대화에 유용합니다:

```java
var cacheOptions = AnthropicCacheOptions.builder()
    .strategy(AnthropicCacheStrategy.CONVERSATION_HISTORY)
    .build();

var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-20250514")
    .cacheOptions(cacheOptions)
    .build();

// 첫 번째 턴
ChatResponse response1 = chatModel.call(
    new Prompt(List.of(
        new SystemMessage("You are a helpful assistant."),
        new UserMessage("What is machine learning?")),
        options));

// 두 번째 턴 - 이전 컨텍스트가 캐시됨
ChatResponse response2 = chatModel.call(
    new Prompt(List.of(
        new SystemMessage("You are a helpful assistant."),
        new UserMessage("What is machine learning?"),
        new AssistantMessage(response1.getResult().getOutput().getText()),
        new UserMessage("Can you give me an example?")),
        options));
```

## 구조화된 출력 (Structured Output) {#_structured_output}

구조화된 출력(Structured Output)은 Claude가 JSON 스키마를 준수하는 응답을 생성하도록 강제합니다. Anthropic SDK 모듈은 응답 품질과 속도 간의 균형을 조절하기 위한 Anthropic의 노력 제어(effort control)도 지원합니다.

::: info
**모델 요구 사항**

구조화된 출력 및 노력 제어에는 `claude-sonnet-4-6` 이상이 필요합니다. `claude-sonnet-4-20250514`와 같은 이전 모델은 이러한 기능을 지원하지 않습니다.

**스키마 요구 사항**

JSON 스키마 출력을 사용할 때 Anthropic은 스키마의 모든 객체 유형에 대해 `"additionalProperties": false`를 요구합니다.
:::

### JSON 스키마 출력 {#_json_schema_output}

`outputSchema` 편의 메서드를 사용하여 Claude의 응답을 특정 JSON 스키마로 제한합니다:

```java
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .outputSchema("""
        {
            "type": "object",
            "properties": {
                "name": {"type": "string"},
                "capital": {"type": "string"},
                "population": {"type": "integer"}
            },
            "required": ["name", "capital"],
            "additionalProperties": false
        }
        """)
    .build();

ChatResponse response = chatModel.call(new Prompt("Tell me about France.", options));
// 응답 텍스트는 스키마를 준수하는 유효한 JSON이 됩니다
```

### 노력 제어 (Effort Control) {#_effort_control}

Claude가 응답에 투입할 컴퓨팅 리소스의 양을 제어합니다. 노력을 낮게 설정하면 더 빠르고 저렴한 응답을 생성하며, 높게 설정하면 보다 철저한 추론을 수행합니다.

| Effort Level | Description |
| --- | --- |
| `LOW` | 최소한의 추론을 통한 빠르고 간결한 응답 |
| `MEDIUM` | 속도와 철저함 사이의 균형 잡힌 절충안 |
| `HIGH` | 보다 철저한 추론과 상세한 응답 |
| `MAX` | 가능한 한 가장 철저한 응답을 위한 최대 컴퓨팅 |

```java
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .effort(OutputConfig.Effort.LOW)
    .build();

ChatResponse response = chatModel.call(new Prompt("What is the capital of France?", options));
```

### 스키마 및 노력 결합 {#_combined_schema_and_effort}

JSON 스키마 출력과 노력 제어를 결합할 수 있습니다:

```java
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .outputSchema("""
        {
            "type": "object",
            "properties": {
                "answer": {"type": "integer"},
                "explanation": {"type": "string"}
            },
            "required": ["answer", "explanation"],
            "additionalProperties": false
        }
        """)
    .effort(OutputConfig.Effort.HIGH)
    .build();

ChatResponse response = chatModel.call(
    new Prompt("What is 15 * 23? Show your reasoning.", options));
```

### OutputConfig 직접 사용 {#_direct_outputconfig}

완전한 제어를 위해 SDK의 `OutputConfig`를 직접 사용하세요:

```java
import com.anthropic.models.messages.OutputConfig;
import com.anthropic.models.messages.JsonOutputFormat;
import com.anthropic.core.JsonValue;

var outputConfig = OutputConfig.builder()
    .effort(OutputConfig.Effort.HIGH)
    .format(JsonOutputFormat.builder()
        .schema(JsonOutputFormat.Schema.builder()
            .putAdditionalProperty("type", JsonValue.from("object"))
            .putAdditionalProperty("properties", JsonValue.from(Map.of(
                "name", Map.of("type", "string"))))
            .putAdditionalProperty("additionalProperties", JsonValue.from(false))
            .build())
        .build())
    .build();

var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .outputConfig(outputConfig)
    .build();

ChatResponse response = chatModel.call(new Prompt("Tell me about France.", options));
```

### StructuredOutputChatOptions 인터페이스 {#_structuredoutputchatoptions_interface}

`AnthropicChatOptions`는 이식 가능한 `getOutputSchema()` 메서드를 제공하는 `StructuredOutputChatOptions` 인터페이스를 구현합니다. 이를 통해 구조화된 출력이 Spring AI의 일반 구조화된 출력 인프라와 함께 작동할 수 있습니다.

## 서비스 티어 (Service Tier) {#_service_tier}

Anthropic은 API 요청에 대한 용량 라우팅을 제어하는 다양한 [서비스 티어(service tiers)](https://docs.claude.com/en/api/service-tiers)를 제공합니다. `AnthropicServiceTier.AUTO`를 사용하여 우선순위 용량(더 낮은 지연 시간)이 제공될 때 유연하게 사용하도록 하거나, 항상 표준 용량을 사용하도록 `STANDARD_ONLY`를 지정할 수 있습니다.

Spring Boot 속성을 통한 설정:

```properties
spring.ai.anthropic.chat.service-tier=auto
```

또는 요청별 프로그래밍 방식 설정:

```java
var options = AnthropicChatOptions.builder()
    .serviceTier(AnthropicServiceTier.AUTO)
    .build();

ChatResponse response = chatModel.call(new Prompt("Hello", options));
```

## 요청별 HTTP 헤더 (Per-Request HTTP Headers) {#_per_request_http_headers}

Anthropic SDK 모듈은 개별 API 호출에 주입되는 요청별 HTTP 헤더를 지원합니다. 이는 모든 요청에 대해 클라이언트 레벨에서 설정되는 `customHeaders`와는 구별됩니다.

요청별 헤더는 다음 용도로 유용합니다:

- ***요청 추적***: 요청별 상관 ID(correlation ID) 또는 트레이스 헤더 추가
- ***베타 API 접근***: 특정 요청에 베타 기능 헤더 포함
- ***라우팅***: 로드 밸런싱을 위한 라우팅 또는 우선순위 헤더 추가

```java
var options = AnthropicChatOptions.builder()
    .httpHeaders(Map.of(
        "X-Request-Id", "req-12345",
        "X-Custom-Tracking", "my-tracking-value"))
    .build();

ChatResponse response = chatModel.call(new Prompt("Hello", options));
```

::: info
`httpHeaders`는 요청별로 적용되며 `MessageCreateParams.putAdditionalHeader()`를 통해 설정됩니다. 다른 요청에는 영향을 미치지 않습니다. 모든 요청에 적용되어야 하는 헤더의 경우 `customHeaders`를 대신 사용하세요.
:::

## 샘플 컨트롤러 (Sample Controller) {#_sample_controller}

다음은 텍스트 생성을 위해 챗 모델을 사용하는 간단한 `@RestController` 클래스의 예입니다:

```java
@RestController
public class ChatController {

    private final AnthropicChatModel chatModel;

    public ChatController() {
        var options = AnthropicChatOptions.builder()
            .model("claude-sonnet-4-20250514")
            .maxTokens(1024)
            .apiKey(System.getenv("ANTHROPIC_API_KEY"))
            .build();
        this.chatModel = AnthropicChatModel.builder()
            .options(options)
            .build();
    }

    @GetMapping("/ai/generate")
    public Map<String, String> generate(
            @RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        return Map.of("generation", chatModel.call(message));
    }

    @GetMapping("/ai/generateStream")
    public Flux<ChatResponse> generateStream(
            @RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        Prompt prompt = new Prompt(new UserMessage(message));
        return chatModel.stream(prompt);
    }
}
```

## 원시 응답 접근 (Accessing the Raw Response) {#_accessing_the_raw_response}

전체 Anthropic SDK `Message` 객체는 `"anthropic-response"` 키 아래의 응답 메타데이터에서 사용할 수 있습니다. 이를 통해 Spring AI의 추상화 계층에 명시적으로 매핑되지 않은 모든 필드에 접근할 수 있습니다:

```java
ChatResponse response = chatModel.call(new Prompt("Hello"));

com.anthropic.models.messages.Message rawMessage =
    (com.anthropic.models.messages.Message) response.getMetadata().get("anthropic-response");

// 네이티브 SDK 필드 접근
rawMessage.stopReason();    // Optional<StopReason>
rawMessage.content();       // List<ContentBlock>
rawMessage.usage();         // 캐시 토큰 상세 정보가 포함된 Usage
```

::: info
원시 응답은 동기식 호출에서만 사용할 수 있습니다. 스트리밍 응답에는 포함되지 않습니다.
:::

## 스킬 (Skills) {#_skills}

Anthropic의 [Skills API](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview)는 문서 생성을 위한 특화되고 패키지화된 기능으로 Claude의 기능을 확장합니다.
스킬을 사용하면 Claude가 이러한 문서에 포함될 수 있는 내용을 단순히 설명하는 것에 그치지 않고, 실제로 다운로드 가능한 파일(Excel 스프레드시트, PowerPoint 프레젠테이션, Word 문서 및 PDF)을 생성할 수 있습니다.

::: info
**지원 모델**

스킬은 Claude Sonnet 4, Claude Sonnet 4.5, Claude Opus 4 및 이후 모델에서 지원됩니다.

**요구 사항**

- 스킬을 사용하려면 코드 실행(code execution) 기능이 필요합니다 (스킬이 구성되면 Spring AI가 자동으로 활성화함).
- 요청당 최대 8개의 스킬을 사용할 수 있습니다.
- 생성된 파일은 Files API를 통해 24시간 동안 다운로드할 수 있습니다.
:::

### 사전 구축된 Anthropic 스킬 {#_pre_built_anthropic_skills}

Spring AI는 `AnthropicSkill` enum을 통해 Anthropic의 사전 구축된 스킬에 대한 타입 안전(type-safe) 접근을 제공합니다:

| Skill | Description | Generated File Type |
| --- | --- | --- |
| `XLSX` | Excel 스프레드시트 생성 및 조작 | `.xlsx` (Microsoft Excel) |
| `PPTX` | PowerPoint 프레젠테이션 생성 | `.pptx` (Microsoft PowerPoint) |
| `DOCX` | Word 문서 생성 | `.docx` (Microsoft Word) |
| `PDF` | PDF 문서 생성 | `.pdf` (Portable Document Format) |

### 기본 사용법 {#_basic_usage_3}

`AnthropicChatOptions`에 스킬을 추가하여 활성화합니다:

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Create an Excel spreadsheet with Q1 2025 sales data. " +
        "Include columns for Month, Revenue, and Expenses with 3 rows of sample data.",
        AnthropicChatOptions.builder()
            .model(Model.CLAUDE_SONNET_4_5)
            .maxTokens(4096)
            .skill(AnthropicSkill.XLSX)
            .build()
    )
);

// Claude는 실제 Excel 파일을 생성합니다
String responseText = response.getResult().getOutput().getText();
System.out.println(responseText);
// 출력: "I've created an Excel spreadsheet with your Q1 2025 sales data..."
```

### 다중 스킬 {#_multiple_skills}

단일 요청에서 여러 스킬을 활성화할 수 있습니다(최대 8개):

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Create a sales report with both an Excel file containing the raw data " +
        "and a PowerPoint presentation summarizing the key findings.",
        AnthropicChatOptions.builder()
            .model(Model.CLAUDE_SONNET_4_5)
            .maxTokens(8192)
            .skill(AnthropicSkill.XLSX)
            .skill(AnthropicSkill.PPTX)
            .build()
    )
);
```

### 고급 구성을 위한 AnthropicSkillContainer 사용 {#_using_anthropicskillcontainer_for_advanced_configuration}

스킬 유형 및 버전을 더욱 세밀하게 제어하려면 `AnthropicSkillContainer`를 직접 사용하세요:

```java
AnthropicSkillContainer container = AnthropicSkillContainer.builder()
    .skill(AnthropicSkill.XLSX)
    .skill(AnthropicSkill.PPTX, "20251013") // 특정 버전
    .build();

ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the quarterly report",
        AnthropicChatOptions.builder()
            .model(Model.CLAUDE_SONNET_4_5)
            .maxTokens(4096)
            .skillContainer(container)
            .build()
    )
);
```

### 생성된 파일 다운로드 {#_downloading_generated_files}

Claude가 스킬을 사용하여 파일을 생성하면, 응답에 Files API를 통해 실제 파일을 다운로드하는 데 사용할 수 있는 파일 ID가 포함됩니다.
Spring AI는 파일 ID를 추출하고 파일을 다운로드할 수 있는 `AnthropicSkillsResponseHelper` 유틸리티 클래스를 제공합니다.

#### 파일 ID 추출 {#_extracting_file_ids}

```java
import org.springframework.ai.anthropic.AnthropicSkillsResponseHelper;

ChatResponse response = chatModel.call(prompt);

// 응답에서 모든 파일 ID 추출
List<String> fileIds = AnthropicSkillsResponseHelper.extractFileIds(response);

for (String fileId : fileIds) {
    System.out.println("Generated file ID: " + fileId);
}
```

#### 모든 파일 다운로드 {#_downloading_all_files}

`AnthropicSkillsResponseHelper`는 생성된 모든 파일을 한 번에 다운로드할 수 있는 편의 메서드를 제공합니다.
이를 위해서는 `AnthropicClient` 인스턴스(챗 모델 생성에 사용된 것과 동일한 인스턴스)가 필요합니다:

```java
import com.anthropic.client.AnthropicClient;

@Autowired
private AnthropicClient anthropicClient;

// 대상 디렉터리로 모든 파일 다운로드
Path targetDir = Path.of("generated-files");
Files.createDirectories(targetDir);

List<Path> savedFiles = AnthropicSkillsResponseHelper.downloadAllFiles(
        response, anthropicClient, targetDir);

for (Path file : savedFiles) {
    System.out.println("Downloaded: " + file.getFileName() +
                       " (" + Files.size(file) + " bytes)");
}
```

#### 컨테이너 ID 추출 {#_extracting_container_id}

스킬을 사용하는 멀티턴 대화의 경우 재사용을 위해 컨테이너 ID를 추출할 수 있습니다:

```java
String containerId = AnthropicSkillsResponseHelper.extractContainerId(response);

if (containerId != null) {
    System.out.println("Container ID for reuse: " + containerId);
}
```

### 전체 예제 {#_complete_example_2}

다음은 파일 다운로드를 포함한 스킬 사용법을 보여주는 전체 예제입니다:

```java
@Service
public class DocumentGenerationService {

    private final AnthropicChatModel chatModel;
    private final AnthropicClient anthropicClient;

    public DocumentGenerationService(AnthropicChatModel chatModel,
                                     AnthropicClient anthropicClient) {
        this.chatModel = chatModel;
        this.anthropicClient = anthropicClient;
    }

    public Path generateSalesReport(String quarter, Path outputDir) throws IOException {
        // 스킬을 사용하여 Excel 보고서 생성
        ChatResponse response = chatModel.call(
            new Prompt(
                "Create an Excel spreadsheet with " + quarter + " sales data. " +
                "Include Month, Revenue, Expenses, and Profit columns.",
                AnthropicChatOptions.builder()
                    .model(Model.CLAUDE_SONNET_4_5)
                    .maxTokens(4096)
                    .skill(AnthropicSkill.XLSX)
                    .build()
            )
        );

        // 응답에서 파일 ID 추출
        List<String> fileIds = AnthropicSkillsResponseHelper.extractFileIds(response);

        if (fileIds.isEmpty()) {
            throw new RuntimeException("No file was generated");
        }

        // 생성된 모든 파일 다운로드
        List<Path> savedFiles = AnthropicSkillsResponseHelper.downloadAllFiles(
                response, anthropicClient, outputDir);

        return savedFiles.get(0);
    }
}
```

### 모범 사례 {#_best_practices_2}

1. ***적절한 모델 사용***: 스킬은 Claude Sonnet 4 및 이후 모델에서 가장 잘 작동합니다. 지원되는 모델을 사용하고 있는지 확인하세요.
2. ***충분한 최대 토큰 수 설정***: 문서 생성에는 많은 양의 토큰이 필요할 수 있습니다. 복잡한 문서의 경우 `maxTokens(4096)` 이상을 사용하세요.
3. ***프롬프트의 구체성 유지***: 문서 구조, 내용 및 서식에 대해 명확하고 상세한 지침을 제공하세요.
4. ***신속한 파일 다운로드 처리***: 생성된 파일은 24시간 후에 만료됩니다. 생성 직후 파일을 다운로드하세요.
5. ***파일 ID 존재 여부 확인***: 다운로드를 시도하기 전에 항상 파일 ID가 반환되었는지 확인하세요. 일부 프롬프트는 파일 생성 없이 텍스트 응답으로 귀결될 수 있습니다.
6. ***방어적 오류 처리 사용***: 네트워크 문제나 만료된 파일을 원활하게 처리할 수 있도록 파일 작업을 try-catch 블록으로 감싸세요.

```java
List<String> fileIds = AnthropicSkillsResponseHelper.extractFileIds(response);

if (fileIds.isEmpty()) {
    // Claude가 파일을 생성하는 대신 텍스트로 응답했을 수 있음
    String text = response.getResult().getOutput().getText();
    log.warn("No files generated. Response: {}", text);
    return;
}

try {
    List<Path> files = AnthropicSkillsResponseHelper.downloadAllFiles(
            response, anthropicClient, targetDir);
    // 파일 처리...
} catch (IOException e) {
    log.error("Failed to download file: {}", e.getMessage());
}
```

## 웹 검색 (Web Search) {#_web_search}

Anthropic의 [웹 검색(Web Search)](https://docs.anthropic.com/en/docs/agents-and-tools/tool-use/web-search) 툴을 사용하면 Claude가 대화 중에 웹을 검색하고 그 결과를 활용하여 인용 정보가 포함된 응답을 생성할 수 있습니다.

::: info
- 웹 검색은 내장된 서버 측 툴입니다. 외부 툴 콜백이 필요하지 않습니다.
- 웹 검색 결과에는 URL이 포함된 인용 정보가 자동으로 포함됩니다.
- 동일한 요청 내에서 웹 검색을 다른 툴(함수 호출, 코드 실행, 스킬)과 결합하여 사용할 수 있습니다.
:::

### 기본 사용법 {#_basic_usage_4}

채팅 옵션에 `AnthropicWebSearchTool`을 추가하여 웹 검색을 활성화합니다:

```java
var webSearch = AnthropicWebSearchTool.builder().build();

ChatResponse response = chatModel.call(
    new Prompt("What is the latest released version of Spring AI?",
        AnthropicChatOptions.builder()
            .webSearchTool(webSearch)
            .build()));

String answer = response.getResult().getOutput().getText();
```

### 구성 옵션 {#_configuration_options}

| Option | Description | Default |
| --- | --- | --- |
| maxUses | Claude가 요청당 수행할 수 있는 최대 웹 검색 횟수 | - |
| allowedDomains | 검색 결과를 이 도메인들로만 제한 | - |
| blockedDomains | 검색 결과에서 이 도메인들을 제외 | - |
| userLocation | 결과 현지화를 위한 대략적인 사용자 위치 (도시, 국가, 지역, 표준 시간대) | - |

### 도메인 필터링 {#_domain_filtering}

검색 결과에서 특정 도메인을 제한하거나 제외합니다:

```java
var webSearch = AnthropicWebSearchTool.builder()
    .allowedDomains(List.of("docs.spring.io", "github.com"))
    .blockedDomains(List.of("example.com"))
    .maxUses(5)
    .build();
```

### 사용자 위치 {#_user_location}

검색 결과를 현지화하기 위해 대략적인 위치를 제공합니다:

```java
var webSearch = AnthropicWebSearchTool.builder()
    .userLocation("San Francisco", "US", "California", "America/Los_Angeles")
    .build();
```

### 웹 검색 결과 접근 {#_accessing_web_search_results}

웹 검색 결과 및 인용 정보는 응답 메타데이터에서 확인할 수 있습니다:

```java
ChatResponse response = chatModel.call(
    new Prompt("What happened in tech news today?",
        AnthropicChatOptions.builder()
            .webSearchTool(AnthropicWebSearchTool.builder().build())
            .build()));

// 웹 검색 결과 가져오기
@SuppressWarnings("unchecked")
List<AnthropicWebSearchResult> results =
    (List<AnthropicWebSearchResult>) response.getMetadata().get("web-search-results");

if (results != null) {
    for (AnthropicWebSearchResult result : results) {
        System.out.println("Title: " + result.title());
        System.out.println("URL: " + result.url());
        System.out.println("Page age: " + result.pageAge());
    }
}

// 웹 검색 인용 정보 가져오기
@SuppressWarnings("unchecked")
List<Citation> citations =
    (List<Citation>) response.getMetadata().get("citations");

if (citations != null) {
    for (Citation citation : citations) {
        if (citation.getType() == Citation.LocationType.WEB_SEARCH_RESULT_LOCATION) {
            System.out.println("Source: " + citation.getUrl());
            System.out.println("Title: " + citation.getDocumentTitle());
            System.out.println("Cited text: " + citation.getCitedText());
        }
    }
}
```

### Spring Boot 구성 {#_spring_boot_configuration_2}

`application.properties` 또는 `application.yml`을 통해 웹 검색을 구성합니다:

```properties
spring.ai.anthropic.chat.web-search-tool.max-uses=5
spring.ai.anthropic.chat.web-search-tool.allowed-domains=docs.spring.io,github.com
spring.ai.anthropic.chat.web-search-tool.user-location.city=San Francisco
spring.ai.anthropic.chat.web-search-tool.user-location.country=US
```

## 관측 가능성 (Observability) {#_observability}

Spring AI는 모든 Anthropic 호출에 대해 두 가지 계층에서 Micrometer 관측(observation)을 방출합니다:

- ***챗 모델 계층(Chat-model layer).*** `gen_ai.client.operation` 관측이 `AnthropicChatModel.call(…)` 또는 `.stream(…)`에 대한 모든 호출을 감싸며, 요청 매개변수, 응답 메타데이터 및 토큰 사용량을 전달합니다. 태그와 메트릭의 전체 목록은 [관측 가능성 레퍼런스(observability reference)](../../observability/index.md)를 참조하세요.
- ***HTTP 계층(HTTP layer).*** `okhttp.requests` 관측이 Anthropic API에 대한 모든 HTTP 시도를 감싸며, HTTP 메서드, URI, 상태 코드 및 예외 태그를 전달합니다. 각 요청은 네트워크를 통해 모든 다운스트림 서비스(AI 게이트웨이, OpenAI 호환 추론 서버, 프록시)로 `traceparent`를 전파합니다.

`call(…)` 및 `stream(…)` 모두에서 `okhttp.requests` 관측은 `gen_ai.client.operation` 관측 아래에 중첩되므로 Anthropic으로 전송되는 `traceparent`는 호출자의 트레이스를 전달합니다.
단 한 가지 예외는 `AnthropicChatModel.builder().anthropicClientAsync(…)`를 통해 직접 설정한 비동기 클라이언트를 사용한 스트리밍입니다. 이 경우 Spring AI는 해당 클라이언트를 계속 사용하지만, HTTP 관측은 챗 모델 관측 아래에 중첩되지 않습니다.

Anthropic Java SDK 또한 자체 OpenTelemetry 스팬을 방출할 수 있습니다.
Spring AI가 직접 빌드하는 클라이언트에서는 위의 관측이 이미 모든 요청을 포괄하므로 SDK 스팬을 비활성화합니다.
사용자가 직접 빌드하여 `AnthropicChatModel.builder()`에 전달한 클라이언트는 지정된 SDK 트레이싱 설정을 그대로 유지합니다.

`spring-boot-starter-actuator` 및 트레이싱 브리지(`micrometer-tracing-bridge-otel` 또는 `micrometer-tracing-bridge-brave`)가 포함된 Spring Boot 애플리케이션에서는 별도의 옵트인 없이 두 계층이 모두 자동으로 연결됩니다.
Spring Boot 애플리케이션이 아닌 경우 `AnthropicChatModel.builder()`에 `ObservationRegistry`를 전달하세요:

```java
AnthropicChatModel chatModel = AnthropicChatModel.builder()
    .options(...)
    .observationRegistry(observationRegistry)
    .build();
```

### Anthropic 서버 측 스팬 {#_anthropic_server_side_spans}

Claude API는 각 요청에 대한 자체 스팬(예: `anthropic.messages.create`)을 관측 가능성 플랫폼으로 내보낼 수도 있습니다.
Spring AI가 모든 요청과 함께 `traceparent` 헤더를 전송하므로 이러한 스팬은 해당 요청의 `okhttp.requests` 스팬 아래에서 애플리케이션의 트레이스에 합류하게 됩니다.
이는 코드 작성이나 Spring AI 구성이 필요하지 않으며 Anthropic 측에서 설정합니다.

1. Claude Console에서 조직 관리자가 텔레메트리 대상을 추가합니다. 즉, 관측 가능성 플랫폼의 OTLP/HTTP 엔드포인트와 인증 정보를 등록합니다.
   대상은 애플리케이션이 사용하는 API 키의 워크스페이스를 포괄해야 합니다.
   단계별 절차는 [Claude API와 함께 OpenTelemetry 사용하기(Use OpenTelemetry with the Claude API)](https://platform.claude.com/docs/en/manage-claude/opentelemetry/api)를 참조하세요.
2. 애플리케이션의 트레이스를 동일한 관측 가능성 플랫폼으로 내보내면 양쪽 측면을 하나의 트레이스로 확인할 수 있습니다.
3. Anthropic 스팬을 찾으려면 `service.name` = `claude-platform`으로 필터링하세요.

주의할 점:

- Claude API는 `traceparent`의 샘플링 플래그를 따릅니다. 애플리케이션이 요청을 샘플링하지 않으면 API도 해당 요청에 대한 스팬을 방출하지 않습니다.
  Spring Boot는 기본적으로 요청의 10%를 샘플링하며, 이는 `management.tracing.sampling.probability`를 통해 변경할 수 있습니다.
- Claude API는 Spring Boot의 기본값인 W3C `traceparent` 헤더만 읽습니다.
  B3 전파를 사용하는 경우 `management.tracing.propagation.type=w3c,b3` 등을 통해 W3C도 함께 추가하세요.
- AWS의 Claude Platform은 아직 `traceparent`를 읽지 못하므로 전송된 요청의 스팬은 항상 자체 트레이스를 시작합니다.

### 커넥션 풀 메트릭 (옵트인) {#_connection_pool_metrics_opt_in}

Spring AI는 추가로 OkHttp 커넥션 풀 게이지(`state=active|idle` 및 `client.kind=sync|async`를 포함하는 `okhttp.pool.connection.count`)를 애플리케이션의 `MeterRegistry`에 바인딩할 수 있습니다.
이는 보조적인 원격 측정 데이터로, 용량 튜닝에는 유용하지만 트레이싱이나 요청별 지연 시간 측정에는 필수적이지 않으므로 기본적으로 비활성화되어 있습니다.

Spring Boot 애플리케이션에서 활성화하려면 다음과 같이 설정합니다:

```properties
spring.ai.anthropic.chat.connection-pool-metrics-enabled=true
```

비 Spring Boot 애플리케이션의 경우 빌더에 `MeterRegistry`를 직접 전달하세요. 레지스트리가 제공될 때마다 게이지가 바인딩됩니다:

```java
AnthropicChatModel chatModel = AnthropicChatModel.builder()
    .options(...)
    .observationRegistry(observationRegistry)
    .meterRegistry(meterRegistry)
    .build();
```

### HTTP 디스패처 실행자 (고급) {#_http_dispatcher_executor_advanced}

기본적으로 Spring AI는 OkHttp 디스패처의 실행자(executor)를 관리합니다. 이는 SDK의 기본 동작을 복제하여 플랫폼 스레드의 무제한 풀로 동작합니다.
HTTP 동시성이 높은 워크로드의 경우 또는 Java 21 이상의 가상 스레드(virtual threads)를 활용하려는 경우 직접 `ExecutorService`를 제공할 수 있습니다:

```java
AnthropicChatModel chatModel = AnthropicChatModel.builder()
    .options(...)
    .dispatcherExecutor(Executors.newVirtualThreadPerTaskExecutor())
    .build();
```

동일한 실행자가 동기 및 비동기 클라이언트 모두를 지원합니다.
자체 실행자를 제공하는 경우 해당 수명 주기는 사용자가 직접 관리해야 합니다. Spring AI는 이에 대해 절대 `shutdown()`을 호출하지 않습니다.
생략된 경우 내부 실행자가 자동으로 생성되고 정리됩니다.

## 로깅 (Logging) {#_logging}

환경 변수를 설정하여 SDK 로깅을 활성화합니다:

```bash
export ANTHROPIC_LOG=debug
```

## 제한 사항 (Limitations) {#_limitations}

다음 기능은 아직 지원되지 않습니다:

- Amazon Bedrock 백엔드
- Google Vertex AI 백엔드

이 기능들은 향후 릴리스에서 지원될 예정입니다.

## HTTP 클라이언트 사용자 정의 {#_customizing_the_http_client}

Spring AI는 내부적으로 공식 `anthropic-java` SDK를 사용하며 `SpringAiAnthropicHttpClient.Builder`로 구축된 사용자 정의 OkHttp 클라이언트를 통해 HTTP 전송을 구성합니다.
하나 이상의 `AnthropicHttpClientBuilderCustomizer` 빈을 노출하여 기본 `OkHttpClient`가 생성되기 전에 해당 빌더를 가로챌 수 있습니다.

```java
@FunctionalInterface
public interface AnthropicHttpClientBuilderCustomizer {
    void customize(SpringAiAnthropicHttpClient.Builder builder);
}
```

일반적인 사용 사례는 다음과 같습니다:

- OkHttp `Interceptor` 인스턴스 등록 (인증, 전파 헤더, 커스텀 로깅)
- 디스패처 `ExecutorService` 교체 (예: 가상 스레드를 통해 비동기 I/O 라우팅)
- 프록시, SSL, 호스트 이름 검증 또는 빌더에서 노출하는 커넥션 풀 크기 구성

애플리케이션 컨텍스트에 여러 커스터마이저 빈이 존재하는 경우 Spring AI 자체 기본값 이후에 `@Order` / `@Priority` 순서대로 적용되므로 사용자 코드가 우선권을 갖습니다.

::: info
각 커스터마이저는 `AnthropicChatModel`당 **두 번**(모델을 지원하는 동기 클라이언트에 대해 한 번, 비동기 클라이언트에 대해 한 번) 호출됩니다.
구현체는 멱등성(idempotent)을 가져야 합니다(즉, 두 번 이상 호출해도 안전해야 함).
:::

`AnthropicChatModel.Builder`를 통해 모델을 수동으로 연결할 때도 동일한 훅을 사용할 수 있습니다.
이 경우 커스터마이저는 등록 순서대로 적용되며, Spring 빈 컨테이너 외부에서는 `@Order` 애너테이션이 적용되지 않습니다:

```java
var chatModel = AnthropicChatModel.builder()
    .options(AnthropicChatOptions.builder().model("claude-sonnet-4-20250514").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```

## 추가 리소스 (Additional Resources) {#_additional_resources}

- [공식 Anthropic Java SDK](https://github.com/anthropics/anthropic-sdk-java)
- [Anthropic API 문서](https://docs.anthropic.com/)
- [Claude 모델](https://docs.anthropic.com/en/docs/about-claude/models)