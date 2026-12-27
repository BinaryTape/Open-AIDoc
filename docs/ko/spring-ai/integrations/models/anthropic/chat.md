# Anthropic Chat

Spring AI는 공식 [Anthropic Java SDK](https://github.com/anthropics/anthropic-sdk-java)를 통해 Anthropic의 Claude 모델을 지원하며, Anthropic의 API를 통해 Claude에 접근할 수 있도록 해줍니다.

## 사전 요구 사항 {#_prerequisites}

[Anthropic Console](https://console.anthropic.com/)에서 계정을 생성하고, [API Keys 페이지](https://console.anthropic.com/settings/keys)에서 API 키를 생성합니다.

### 저장소 및 BOM 추가 {#_add_repositories_and_bom}

Spring AI 아티팩트는 Maven Central 및 Spring Snapshot 저장소에 배포됩니다.
빌드 시스템에 이러한 저장소를 추가하려면 [아티팩트 저장소(Artifact Repositories)](../../../get-started/project-setup.md#artifact-repositories) 섹션을 참조하세요.

의존성 관리를 돕기 위해 Spring AI는 전체 프로젝트에서 일관된 버전의 Spring AI가 사용되도록 BOM(bill of materials)을 제공합니다.
빌드 시스템에 Spring AI BOM을 추가하려면 [의존성 관리(Dependency Management)](../../../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.

## 자동 설정 {#_auto_configuration}

Spring Boot 자동 설정은 `spring-ai-starter-model-anthropic` 스타터를 통해 사용할 수 있습니다.

**Maven**

프로젝트의 Maven `pom.xml` 파일에 추가합니다:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-anthropic</artifactId>
</dependency>
```

**Gradle**

또는 Gradle의 `build.gradle` 빌드 파일에 추가합니다:

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-anthropic'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하는 방법은 [의존성 관리(Dependency Management)](../../../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.
:::

### 구성 프로퍼티 {#_configuration_properties}

Anthropic 연결 및 채팅 옵션을 구성하려면 `spring.ai.anthropic.*` 프로퍼티를 사용합니다:

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| `spring.ai.anthropic.api-key` | Anthropic API 키 | - |
| `spring.ai.anthropic.base-url` | API 기본 URL | `https://api.anthropic.com` |
| `spring.ai.anthropic.timeout` | 시작 시 공유 HTTP 클라이언트에 적용되는 빌드 시 기본 타임아웃입니다. `ChatClient`에 설정된 `AnthropicChatOptions.timeout()` 또는 요청별 프롬프트 옵션을 통해 호출마다 재정의할 수 있습니다. | `60s` |
| `spring.ai.anthropic.max-retries` | 실패한 요청에 대한 최대 재시도 횟수 | `2` |
| `spring.ai.anthropic.custom-headers.*` | 모든 Anthropic 클라이언트 요청에 추가할 커스텀 HTTP 헤더 | - |
| `spring.ai.anthropic.chat.model` | 모델 이름 | `claude-haiku-4-5` |
| `spring.ai.anthropic.chat.max-tokens` | 최대 토큰 수 | `4096` |
| `spring.ai.anthropic.chat.temperature` | 더 이상 사용되지 않으며(Deprecated) `WARN` 로그와 함께 무시됩니다. 이 프로퍼티를 제거하세요. | - |
| `spring.ai.anthropic.chat.top-p` | 더 이상 사용되지 않으며(Deprecated) `WARN` 로그와 함께 무시됩니다. 이 프로퍼티를 제거하세요. | - |
| `spring.ai.anthropic.chat.top-k` | 더 이상 사용되지 않으며(Deprecated) `WARN` 로그와 함께 무시됩니다. 이 프로퍼티를 제거하세요. | - |
| `spring.ai.anthropic.chat.cache-options.strategy` | 사용할 캐싱 전략 | `NONE` |
| `spring.ai.anthropic.chat.cache-options.multi-block-system-caching` | 각 시스템 메시지마다 별도의 블록 사용 여부 | `false` |
| `spring.ai.anthropic.chat.http-headers` | 개별 API 호출에 전달할 요청별 HTTP 헤더 | - |
| `spring.ai.anthropic.chat.inference-geo` | 요청이 처리되는 지리적 지역 (`us` 또는 `eu`) | - |
| `spring.ai.anthropic.chat.web-search-tool.max-uses` | 요청당 최대 웹 검색 횟수 | - |
| `spring.ai.anthropic.chat.web-search-tool.allowed-domains` | 검색 결과를 제한할 도메인의 쉼표로 구분된 목록 | - |
| `spring.ai.anthropic.chat.web-search-tool.blocked-domains` | 검색 결과에서 제외할 도메인의 쉼표로 구분된 목록 | - |
| `spring.ai.anthropic.chat.web-search-tool.user-location.city` | 검색 결과 현지화를 위한 도시 | - |
| `spring.ai.anthropic.chat.web-search-tool.user-location.country` | ISO 3166-1 alpha-2 국가 코드 | - |
| `spring.ai.anthropic.chat.web-search-tool.user-location.region` | 지역 또는 주 | - |
| `spring.ai.anthropic.chat.web-search-tool.user-location.timezone` | IANA 표준 시간대 식별자 | - |
| `spring.ai.anthropic.chat.service-tier` | 용량 라우팅: `auto`(사용 가능한 경우 우선순위 용량 사용) 또는 `standard_only`(항상 표준 용량 사용). [서비스 티어(Service Tiers)](https://docs.claude.com/en/api/service-tiers)를 참조하세요. | - |

## 수동 설정 {#_manual_configuration}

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

또는 Gradle의 `build.gradle` 빌드 파일에 추가합니다:

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-anthropic'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하는 방법은 [의존성 관리(Dependency Management)](../../../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.
:::

### 인증 {#_authentication}

프로그래밍 방식 또는 환경 변수를 통해 API 키를 구성합니다:

```java
var chatOptions = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .maxTokens(1024)
    .apiKey(System.getenv("ANTHROPIC_API_KEY"))
    .build();

var chatModel = AnthropicChatModel.builder()
    .options(chatOptions)
    .build();
```

또는 환경 변수를 설정하여 SDK가 이를 자동으로 감지하도록 할 수도 있습니다:

```bash
export ANTHROPIC_API_KEY=<your-api-key>
```

```java
// API 키는 ANTHROPIC_API_KEY 환경 변수에서 감지됩니다.
var chatModel = AnthropicChatModel.builder()
    .options(AnthropicChatOptions.builder()
        .model("claude-sonnet-4-6")
        .maxTokens(1024)
        .build())
    .build();
```

### 기본 사용법 {#_basic_usage}

```java
ChatResponse response = chatModel.call(
    new Prompt("Generate the names of 5 famous pirates."));

// 또는 스트리밍 응답 사용 시
Flux<ChatResponse> stream = chatModel.stream(
    new Prompt("Generate the names of 5 famous pirates."));
```

## 런타임 옵션 {#chat-options}

[AnthropicChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-anthropic/src/main/java/org/springframework/ai/anthropic/AnthropicChatOptions.java) 클래스는 사용할 모델, 최대 토큰 수, 정지 시퀀스(stop sequence) 등의 모델 설정을 제공합니다.

애플리케이션 시작 시 `AnthropicChatModel.builder().options(options).build()`를 사용하여 기본 옵션을 구성할 수 있습니다.

런타임 시에는 `Prompt` 호출에 요청별 옵션을 새로 추가하여 기본 옵션을 재정의할 수 있습니다.
예를 들어 특정 요청에 대해 기본 모델과 최대 토큰 수를 재정의하려면 다음과 같이 작성합니다:

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the names of 5 famous pirates.",
        AnthropicChatOptions.builder()
            .model("claude-sonnet-4-6")
            .maxTokens(2048)
        .build()
    ));
```

### 채팅 옵션 {#_chat_options}

| 옵션 | 설명 | 기본값 |
| --- | --- | --- |
| model | 사용할 Claude 모델의 이름입니다. 지원 모델: `claude-opus-5-5`, `claude-sonnet-5-5`, `claude-haiku-5-5`, `claude-sonnet-4-6`, `claude-haiku-4-5` 등. [Claude 모델(Claude Models)](https://docs.anthropic.com/en/docs/about-claude/models)을 참조하세요. | `claude-haiku-4-5` |
| maxTokens | 응답에서 생성할 최대 토큰 수입니다. | 4096 |
| temperature | 더 이상 사용되지 않으며(Deprecated) `WARN` 로그와 함께 무시됩니다. 이 옵션을 제거하세요. | - |
| topP | 더 이상 사용되지 않으며(Deprecated) `WARN` 로그와 함께 무시됩니다. 이 옵션을 제거하세요. | - |
| topK | 더 이상 사용되지 않으며(Deprecated) `WARN` 로그와 함께 무시됩니다. 이 옵션을 제거하세요. | - |
| stopSequences | 모델이 생성을 중단하도록 트리거하는 사용자 정의 시퀀스입니다. | - |
| apiKey | 인증용 API 키입니다. 설정하지 않으면 `ANTHROPIC_API_KEY` 환경 변수에서 자동으로 감지합니다. | - |
| baseUrl | Anthropic API의 기본 URL입니다. | [api.anthropic.com](https://api.anthropic.com) |
| timeout | 호출별 타임아웃 재정의입니다. `ChatClient.Builder.defaultOptions()` 또는 요청별 `ChatClient.prompt().options(…)`를 통해 설정할 경우, 해당 호출에만 제한이 적용되며 `spring.ai.anthropic.timeout` 생성 시점 기본값을 재정의합니다. | 60초 |
| maxRetries | 실패한 요청에 대한 최대 재시도 횟수입니다. | 2 |
| proxy | HTTP 클라이언트의 프록시 설정입니다. | - |
| customHeaders | 모든 요청에 포함할 커스텀 HTTP 헤더입니다(클라이언트 레벨). | - |
| httpHeaders | 요청별 HTTP 헤더입니다. `MessageCreateParams.putAdditionalHeader()`를 통해 개별 API 호출에 추가됩니다. 요청 수준의 추적, 베타 API 헤더 또는 라우팅에 유용합니다. | - |
| cacheOptions | 프롬프트 캐싱 동작을 구성하기 위한 옵션입니다. 캐싱 전략, 멀티 블록 캐싱, TTL, 콘텐츠 길이 요구 사항 등을 포함합니다. | - |
| thinking | 사고(Thinking) 구성입니다. 편의 빌더인 `thinkingEnabled(budgetTokens)`, `thinkingEnabled(budgetTokens, display)`, `thinkingAdaptive()`, `thinkingAdaptive(display)`, `thinkingDisabled()`를 사용하거나 원시 `ThinkingConfigParam`을 전달합니다. `display` 매개변수는 응답에 사고 내용이 표시되는 방식을 제어합니다: `SUMMARIZED`(압축된 요약본) 또는 `OMITTED`(마스킹됨, 서명만 반환). | - |
| outputConfig | 구조화된 출력(JSON 스키마) 및 에포트(effort) 제어를 위한 출력 구성입니다. 완벽한 제어를 위해 `outputConfig(OutputConfig)`를 사용하거나 편의 메서드인 `outputSchema(String)` 및 `effort(OutputConfig.Effort)`를 사용할 수 있습니다. `claude-sonnet-4-6` 이상이 필요합니다. | - |
| inferenceGeo | 요청이 처리되는 지리적 지역을 제어합니다. 지원되는 값: `us`, `eu`. 데이터 보존 규정 준수에 사용됩니다. `spring.ai.anthropic.chat.inference-geo`를 통해 구성할 수 있습니다. | - |
| serviceTier | 요청에 대한 용량 라우팅을 제어합니다. 사용 가능한 경우 우선순위 용량을 활용하려면 `AnthropicServiceTier.AUTO`를 사용하고, 항상 표준 용량을 사용하려면 `STANDARD_ONLY`를 사용합니다. [서비스 티어(Service Tiers)](https://docs.claude.com/en/api/service-tiers)를 참조하세요. | - |

### 도구 호출 옵션 {#_tool_calling_options}

| 옵션 | 설명 | 기본값 |
| --- | --- | --- |
| toolChoice | 모델이 어떤 도구를 호출할지(호출할지 여부 포함)를 제어합니다. `ToolChoiceAuto`, `ToolChoiceAny`, `ToolChoiceTool`, `ToolChoiceNone`을 사용합니다. | AUTO |
| toolCallbacks | 모델에 등록할 도구 콜백 목록입니다. | - |
| disableParallelToolUse | true인 경우, 모델은 응답당 최대 하나의 도구만 사용합니다. | false |

::: tip
모델 전용 [AnthropicChatOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-anthropic/src/main/java/org/springframework/ai/anthropic/AnthropicChatOptions.java) 외에도, [ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java)로 생성된 범용 [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) 인스턴스를 사용할 수도 있습니다.
:::

## 속도 제한 메타데이터 {#_rate_limit_metadata}

Anthropic API는 모든 응답에 [속도 제한 헤더](https://docs.anthropic.com/en/api/rate-limits#response-headers)를 포함하여 현재 요청 및 토큰 예산과 각 윈도우가 재설정되는 시점을 보고합니다.
Spring AI는 표준 `ChatResponseMetadata#getRateLimit()` 접근자를 통해 이 데이터를 노출하며, 응답 헤더로부터 채워진 `AnthropicRateLimit`을 반환합니다.

이식 가능한 `RateLimit` 인터페이스는 요청 및 토큰 관련 패밀리를 노출합니다:

```java
ChatResponse response = chatModel.call(prompt);

RateLimit rateLimit = response.getMetadata().getRateLimit();
rateLimit.getRequestsLimit();      // 전체 요청 한도
rateLimit.getRequestsRemaining();  // 현재 윈도우에 남은 요청 수
rateLimit.getRequestsReset();      // 요청 윈도우가 재설정될 때까지의 시간

rateLimit.getTokensLimit();        // 전체 토큰 한도
rateLimit.getTokensRemaining();    // 현재 윈도우에 남은 토큰 수
rateLimit.getTokensReset();        // 토큰 윈도우가 재설정될 때까지의 시간
```

또한 Anthropic은 입력 토큰과 출력 토큰에 대해 별도의 버킷을 보고합니다.
이들은 `AnthropicRateLimit` 구체 타입을 통해 노출됩니다:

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

Anthropic이 특정 응답에서 속도 제한 헤더를 반환하지 않으면, 다른 Spring AI 제공자와 동일한 규칙에 따라 `getRateLimit()`은 `EmptyRateLimit` 인스턴스를 반환합니다.

속도 제한 메타데이터는 동기식 `call(Prompt)` 및 스트리밍 `stream(Prompt)` 경로 모두에 채워집니다.
스트리밍 응답의 경우 헤더는 스트림 시작 시 한 번 읽혀 최종 사용량을 전달하는 응답 청크에 첨부되므로, 해당 위치에서 `getRateLimit()`을 호출하면 채워진 `AnthropicRateLimit`을 확인할 수 있습니다.

::: info
응답 헤더를 읽기 위해 스트리밍 경로는 `Schedulers.boundedElastic()` 워커에서 Anthropic SDK의 블로킹 스트림을 소비하므로, 스트리밍 호출은 스트림이 유지되는 동안 워커 스레드를 점유합니다.
:::

## 도구 호출 {#_tool_calling}

`AnthropicChatModel`은 도구 호출(Tool Calling)을 지원합니다.
Claude는 도구 실행을 요청할 수 있지만 도구를 직접 실행하지는 않으며, 실행은 Spring AI가 처리합니다.

대부분의 애플리케이션에서는 자동 등록되는 `ToolCallingAdvisor`와 함께 `ChatClient`를 사용합니다. 자세한 내용은 [도구 호출(Tool Calling)](../../../tools/index.md)을 참조하세요.
루프를 직접 제어하는 저수준 제어의 경우(예: 도구 호출과 [프롬프트 캐싱](./prompt-caching.md)을 결합할 때), [ChatModel 도구 호출](../../../tools/chatmodel.md)을 참조하세요.

### 도구 선택 옵션 {#_tool_choice_options}

`toolChoice` 옵션을 통해 Claude가 어떤 도구를 선택할지 제어합니다:

```java
import com.anthropic.models.messages.ToolChoiceAny;
import com.anthropic.models.messages.ToolChoiceTool;
import com.anthropic.models.messages.ToolChoiceNone;

// Claude가 사용 가능한 도구 중 아무 도구나 강제로 사용하도록 설정
var options = AnthropicChatOptions.builder()
    .toolChoice(ToolChoiceAny.builder().build())
    .toolCallbacks(...)
    .build();

// Claude가 특정 도구를 강제로 사용하도록 설정
var options = AnthropicChatOptions.builder()
    .toolChoice(ToolChoiceTool.builder().name("getCurrentWeather").build())
    .toolCallbacks(...)
    .build();

// 도구 사용을 완전히 비활성화
var options = AnthropicChatOptions.builder()
    .toolChoice(ToolChoiceNone.builder().build())
    .toolCallbacks(...)
    .build();
```

::: tip
Anthropic Java SDK는 일반적인 도구 선택을 위한 편리한 정적 팩토리 메서드를 제공하므로 코드를 더욱 간결하게 작성할 수 있습니다:

- `ToolChoice.ofAuto(…)` 대신 `ToolChoice.auto()`를 사용할 수 있습니다.
- `ToolChoice.ofAny(…)` 대신 `ToolChoice.any()`를 사용할 수 있습니다.
- `ToolChoice.ofNone(…)` 대신 `ToolChoice.none()`을 사용할 수 있습니다.
:::

## 스트리밍 {#_streaming}

Anthropic SDK 모듈은 동기 응답과 스트리밍 응답을 모두 지원합니다.
스트리밍을 사용하면 Claude가 응답을 생성하는 즉시 점진적으로 반환할 수 있습니다.

```java
Flux<ChatResponse> stream = chatModel.stream(new Prompt("Tell me a story"));

stream.subscribe(response -> {
    String content = response.getResult().getOutput().getText();
    if (content != null) {
        System.out.print(content);
    }
});
```

## 확장 사고 (Extended Thinking) {#_extended_thinking}

Anthropic Claude 모델은 최종 답변을 제공하기 전에 추론 과정을 보여줄 수 있는 "사고(thinking)" 기능을 지원합니다.
이는 수학, 논리 및 분석 작업과 같이 단계별 추론이 필요한 복잡한 질문에 특히 유용합니다.

::: info
**지원 모델**

현재 모든 Claude 모델이 사고 기능을 지원하지만, 모델이 수용하는 구성은 모델마다 다릅니다:

- **Claude Sonnet 4.6 및 Claude Opus 4.6**: 적응형 사고(`thinkingAdaptive()`).
  사고 예산(`thinkingEnabled(budget)`)도 여전히 작동하지만 더 이상 권장되지 않습니다(deprecated).
- **Claude Opus 4.7 이상 및 Claude 5 모델**: 적응형 사고만 지원합니다.
  사고 예산 설정 시 400 오류가 발생하며 거부됩니다.
- **Claude Haiku 4.5**(기본 모델): 사고 예산만 지원합니다.
  적응형 사고 설정 시 400 오류가 발생하며 거부됩니다.

Claude 5 모델에서는 사고 기능이 기본적으로 활성화되어 있으며, 일부 모델은 `thinkingDisabled()`를 거부합니다.
각 모델별 구성에 대한 자세한 내용은 Anthropic 문서의 [Thinking](https://platform.claude.com/docs/en/build-with-claude/thinking)을 참조하세요.
:::

### 사고 구성 {#_thinking_configuration}

사고 기능을 활성화하려면 모델에 따라 적응형 사고를 사용하거나 사고 예산을 설정하세요.
사고 예산의 `budgetTokens`는 1024 이상이어야 하며 `maxTokens`보다 작아야 합니다.

### 편의 빌더 메서드 {#_convenience_builder_methods}

`AnthropicChatOptions.Builder`는 사고 구성을 위한 편의 메서드를 제공합니다:

```java
// 특정 토큰 예산으로 사고 기능 활성화
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .maxTokens(16000)
    .thinkingEnabled(10000L)    // budget은 >= 1024 및 < maxTokens 이어야 함
    .build();

// Claude가 적응적으로 사고 여부를 결정하도록 설정
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .thinkingAdaptive()
    .build();

// 사고 기능을 명시적으로 비활성화
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .thinkingDisabled()
    .build();
```

SDK의 기본 `ThinkingConfigParam`을 직접 사용할 수도 있습니다:

```java
import com.anthropic.models.messages.ThinkingConfigParam;
import com.anthropic.models.messages.ThinkingConfigEnabled;

var options = AnthropicChatOptions.builder()
    .thinking(ThinkingConfigParam.ofEnabled(
        ThinkingConfigEnabled.builder().budgetTokens(10000L).build()))
    .build();
```

### 사고 표시 설정 {#_thinking_display_setting}

기본값은 모델에 따라 다릅니다. Claude Sonnet 4.6, Claude Opus 4.6 및 이전 모델은 요약된 사고를 반환하며, 이후 모델은 이를 생략합니다.
토큰 비용을 줄이기 위해 `display` 매개변수로 이를 제어할 수 있습니다:

- ***`SUMMARIZED`*** — Claude는 온전하게 추론을 수행하지만, 원시 생각의 사슬(chain-of-thought) 대신 압축된 요약본을 반환합니다.
  추론 과정에 대한 인사이트를 제공하면서도 출력 토큰을 절약합니다.
- ***`OMITTED`*** — 사고는 수행되지만 응답에서는 완전히 마스킹(생략)됩니다.
  암호화 서명만 반환됩니다(멀티턴 연속성에 필요).
  출력 토큰 비용이 가장 낮습니다.

```java
import com.anthropic.models.messages.ThinkingConfigEnabled;
import com.anthropic.models.messages.ThinkingConfigAdaptive;

// 요약 표시 방식으로 사고 활성화
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .maxTokens(16000)
    .thinkingEnabled(10000L, ThinkingConfigEnabled.Display.SUMMARIZED)
    .build();

// 생략 표시 방식으로 사고 활성화
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .maxTokens(16000)
    .thinkingEnabled(10000L, ThinkingConfigEnabled.Display.OMITTED)
    .build();

// 요약 표시 방식으로 적응형 사고 활성화
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .maxTokens(16000)
    .thinkingAdaptive(ThinkingConfigAdaptive.Display.SUMMARIZED)
    .build();
```

::: info
표시 설정은 최종 답변의 품질에 영향을 주지 않습니다. Claude는 설정과 무관하게 동일한 양의 사고를 수행합니다.
응답으로 반환되는 사고 콘텐츠의 종류만을 제어합니다.
:::

### 비스트리밍 예제 {#_non_streaming_example}

```java
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .maxTokens(16000)
    .thinkingEnabled(10000L)
    .build();

ChatResponse response = chatModel.call(
    new Prompt("Are there an infinite number of prime numbers such that n mod 4 == 3?", options));

// 응답은 단일 generation이며, 해당 메시지는 콘텐츠 블록들을 순서대로 담고 있습니다:
// ReasoningPart(사고 또는 마스킹된 사고), TextPart, ToolCallPart, ...
AssistantMessage message = response.getResult().getOutput();
for (MessagePart part : message.getParts()) {
    if (part instanceof ReasoningPart reasoning) {
        if (AnthropicChatModel.PAYLOAD_REDACTED_THINKING.equals(reasoning.payload().kind())) {
            // 안전상 마스킹된 추론: 텍스트는 없고 다시 전송(replay)할 불투명 페이로드만 포함됨
            System.out.println("Redacted thinking");
        }
        else {
            // Claude의 추론 내용; 서명은 reasoning.payload().data()에 들어있음
            System.out.println("Thinking: " + reasoning.text());
        }
    }
    else if (part instanceof TextPart text) {
        System.out.println("Answer: " + text.text());
    }
}
// 편의 뷰
System.out.println(message.getReasoning());  // ReasoningParts 반환
System.out.println(message.getText());       // TextParts가 결합된 텍스트 반환
```

### 스트리밍 예제 {#_streaming_example}

스트리밍 모드에서도 사고 기능이 완벽하게 지원됩니다.
스트리밍되는 모든 청크는 자신이 속한 콘텐츠 블록 인덱스가 찍힌 하나의 파트를 전달합니다(`StreamingParts` 참조). 사고 델타는 부분적인 ``ReasoningPart``로 도착하고, 서명은 페이로드만 담은 부분적인 ``ReasoningPart``로 전달되며, 텍스트 델타는 부분적인 ``TextPart``로 전달됩니다.
마스킹된 사고 블록이나 Spring AI가 아직 모델링하지 않은 블록(서버 도구 사용 또는 그 결과 등)은 블록이 완료되는 시점에 하나의 완성된 파트로 도착합니다.
도구 사용은 블록이 시작될 때 알림이 오고 각 입력 델타가 뒤따라오며, 이는 도구 호출이 아닌 부분적인 `ToolCallPart`의 형태를 띱니다([스트리밍 도구 호출 인자](../../../tools/loop.md#streaming-tool-call-arguments) 참조).
완전한 도구 호출은 이전과 마찬가지로 응답의 마지막 청크에 도착합니다.
`MessageAggregator`(`ChatClient` 및 어드바이저에서 사용됨)는 이러한 청크들로부터 순서가 지정된 파트를 재구성합니다.

```java
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .maxTokens(16000)
    .thinkingEnabled(10000L)
    .build();

Flux<ChatResponse> stream = chatModel.stream(
    new Prompt("Are there an infinite number of prime numbers such that n mod 4 == 3?", options));

stream.subscribe(response -> {
    AssistantMessage message = response.getResult().getOutput();
    for (MessagePart part : message.getParts()) {
        if (part instanceof ReasoningPart reasoning && reasoning.text() != null) {
            // 사고 델타; 해당 청크에서 getText()는 비어있음
            System.out.print(reasoning.text());
        }
        else if (part instanceof TextPart text) {
            // 답변 델타
            System.out.print(text.text());
        }
    }
});
```

스트림 끝에서 집계된 메시지는 위의 비스트리밍 응답과 동일한 형태를 가집니다. `getParts()`는 완전한 `ReasoningPart`(텍스트 및 서명 포함), `TextPart`, 그리고 모든 `ToolCallPart`를 블록 순서대로 보유합니다.

::: info
스트리밍 청크는 이전 버전과의 호환을 위해 한 릴리스 동안 메타데이터 키인 `thinking`(`AnthropicChatModel.THINKING_METADATA_KEY`, 사고 델타 시 `true`), `thinkingText`(`AnthropicChatModel.THINKING_TEXT_METADATA_KEY`, 사고 델타), `signature`, `data`도 함께 전달합니다.
이들은 더 이상 권장되지 않으므로(deprecated), 대신 파트(part)를 읽어 사용하세요.
:::

### 응답 구조 {#_response_structure}

사고가 활성화되었을 때, 응답 메시지는 다음과 같은 파트들을 포함합니다:

| 파트 | 페이로드 | 설명 |
| --- | --- | --- |
| ***`ReasoningPart`*** | `OpaquePayload("anthropic", "signature", …)` | `text()`에 포함된 Claude의 추론 내용입니다. 페이로드는 변경 없이 그대로 다시 전달(replay)되어야 하는 암호화 서명입니다. |
| ***`ReasoningPart` (마스킹됨)*** | `OpaquePayload("anthropic", "redacted_thinking", …)` | 안전상 마스킹된 추론으로, `AnthropicChatModel.PAYLOAD_REDACTED_THINKING` 페이로드 종류로 식별됩니다. `text()`는 `null`입니다. |
| ***`TextPart`*** | *(없음)* | 답변 텍스트이며, `getText()`를 통해 결합된 형태로도 확인할 수 있습니다. |
| ***`ToolCallPart`*** | *(없음)* | 도구 호출이며, `getToolCalls()`를 통해서도 확인할 수 있습니다. |
| ***`UnknownPart`*** | *(없음)* | Spring AI가 아직 모델링하지 않은 블록(서버 도구 사용, 웹 검색 및 코드 실행 결과, 컨테이너 업로드 등)으로, 원시 JSON 상태로 유지됩니다. `pause_turn`으로 일시 중지된 턴을 계속 진행하거나 웹 검색 결과 인용을 유지하기 위해 Anthropic에 있는 그대로 다시 전송됩니다. 다른 제공자의 파트는 다시 전송되지 않습니다. |

### 도구 호출 시 사고 기능 {#_thinking_with_tool_calls}

사고가 활성화된 상태에서 Claude가 도구를 호출하기로 결정하면, 해당 응답의 사고 블록은 도구 결과와 함께 후속 요청에 자동으로 보존되어 다시 전송됩니다.
다시 전송할 때 사고 블록을 생략해도 요청이 실패하지는 않지만, Anthropic은 확장 사고 없이 자동으로 응답을 반환합니다. 이때 Spring AI는 경고 로그를 기록합니다.

특별한 설정은 필요하지 않습니다.
자동 관리 도구 루프(`ChatClient`와 `ToolCallingAdvisor`)를 사용하든 `ToolCallingManager`를 통해 루프를 수동으로 제어하든 관계없이 Spring AI가 재전송 과정을 투명하게 처리합니다.

## 멀티모달 지원 {#_multi_modal_support}

Anthropic SDK 모듈은 멀티모달 입력을 지원하므로 프롬프트에서 텍스트와 함께 이미지 및 PDF 문서를 전송할 수 있습니다.

### 이미지 입력 {#_image_input}

`Media` 클래스를 사용하여 Claude에 분석할 이미지를 전송합니다:

::: code-group

```java [MediaPart]
var imageResource = new ClassPathResource("/test-image.png");

var userMessage = UserMessage.builder()
    .part(TextPart.of("What do you see in this image?"))
    .part(MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG, imageResource)))
    .build();

ChatResponse response = chatModel.call(new Prompt(List.of(userMessage)));
```

```java [media(…)]
var imageResource = new ClassPathResource("/test-image.png");

var userMessage = UserMessage.builder()
    .text("What do you see in this image?")
    .media(List.of(new Media(MimeTypeUtils.IMAGE_PNG, imageResource)))
    .build();

ChatResponse response = chatModel.call(new Prompt(List.of(userMessage)));
```

:::

지원되는 이미지 형식: PNG, JPEG, GIF, WebP.
이미지는 다음과 같은 형태로 제공될 수 있습니다:

- 바이트 배열 (자동으로 base64 인코딩됨)
- HTTPS URL (API로 직접 전달됨)

### PDF 문서 입력 {#_pdf_document_input}

Claude가 분석할 PDF 문서를 전송합니다:

::: code-group

```java [MediaPart]
var pdfResource = new ClassPathResource("/document.pdf");

var userMessage = UserMessage.builder()
    .part(TextPart.of("Please summarize this document."))
    .part(MediaPart.of(new Media(new MimeType("application", "pdf"), pdfResource)))
    .build();

ChatResponse response = chatModel.call(new Prompt(List.of(userMessage)));
```

```java [media(…)]
var pdfResource = new ClassPathResource("/document.pdf");

var userMessage = UserMessage.builder()
    .text("Please summarize this document.")
    .media(List.of(new Media(new MimeType("application", "pdf"), pdfResource)))
    .build();

ChatResponse response = chatModel.call(new Prompt(List.of(userMessage)));
```

:::

### 여러 미디어 항목 {#_multiple_media_items}

단일 메시지에 여러 이미지나 문서를 포함할 수 있습니다:

::: code-group

```java [MediaPart]
var userMessage = UserMessage.builder()
    .part(TextPart.of("Compare these two images."))
    .part(MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG, image1Resource)))
    .part(MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG, image2Resource)))
    .build();
```

```java [media(…)]
var userMessage = UserMessage.builder()
    .text("Compare these two images.")
    .media(List.of(
        new Media(MimeTypeUtils.IMAGE_PNG, image1Resource),
        new Media(MimeTypeUtils.IMAGE_PNG, image2Resource)))
    .build();
```

:::

각각 하나의 콘텐츠 블록 형태로 텍스트가 먼저 전송되고 미디어가 그 뒤를 따릅니다.

### 텍스트와 미디어 인터리빙 {#_interleaving_text_and_media}

텍스트를 기준으로 각 이미지가 배치되는 위치를 제어하려면 파트(part) 단위로 메시지를 구성합니다.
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

사용자 메시지에 프롬프트 캐싱이 적용될 때, 캐시 중단점(breakpoint)은 마지막 텍스트 블록에 위치합니다.

## 구조화된 출력 {#_structured_output}

구조화된 출력(Structured output)은 Claude가 JSON 스키마를 준수하는 응답을 생성하도록 제한합니다.
또한 Anthropic SDK 모듈은 응답 품질과 속도를 조율할 수 있는 Anthropic의 에포트 제어(effort control)를 지원합니다.

::: info
**모델 요구 사항**

구조화된 출력은 모든 Claude 모델에서 사용할 수 있습니다.
에포트 제어는 `claude-sonnet-4-6`과 같이 이를 지원하는 모델이 필요하며, 기본 모델인 `claude-haiku-4-5`는 지원하지 않습니다.
지원 모델에 대한 자세한 내용은 Anthropic 문서의 [Effort](https://platform.claude.com/docs/en/build-with-claude/effort)를 참조하세요.

**스키마 요구 사항**

JSON 스키마 출력을 사용할 때, Anthropic은 스키마의 모든 객체 유형에 대해 `"additionalProperties": false` 설정을 요구합니다.
:::

### JSON 스키마 출력 {#_json_schema_output}

`outputSchema` 편의 메서드를 사용하여 Claude의 응답을 특정 JSON 스키마로 제한할 수 있습니다:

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
// 응답 텍스트는 스키마를 준수하는 유효한 JSON이 됩니다.
```

### 에포트 제어 {#_effort_control}

Claude가 응답에 투입할 컴퓨팅 리소스의 양을 제어합니다.
노력(effort) 수준이 낮을수록 응답이 빠르고 저렴해지며, 높을수록 더욱 철저한 추론을 수행합니다.

| 노력 수준 (Effort Level) | 설명 |
| --- | --- |
| `LOW` | 최소한의 추론을 통한 빠르고 간결한 응답 |
| `MEDIUM` | 속도와 철저함 사이의 균형 잡힌 절충안 |
| `HIGH` | 더욱 철저한 추론과 상세한 응답 |
| `MAX` | 가능한 한 가장 철저한 응답을 위한 최대 컴퓨팅 투입 |

```java
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .effort(OutputConfig.Effort.LOW)
    .build();

ChatResponse response = chatModel.call(new Prompt("What is the capital of France?", options));
```

### 스키마와 에포트 결합 {#_combined_schema_and_effort}

JSON 스키마 출력과 에포트 제어를 결합할 수 있습니다:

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

### 직접 OutputConfig 사용 {#_direct_outputconfig}

완벽한 제어가 필요한 경우 SDK의 `OutputConfig`를 직접 사용할 수 있습니다:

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

`AnthropicChatOptions`는 범용 `getOutputSchema()` 메서드를 제공하는 `StructuredOutputChatOptions` 인터페이스를 구현합니다.
이를 통해 Spring AI의 범용 구조화된 출력 인프라와 함께 구조화된 출력을 활용할 수 있습니다.

## 서비스 티어 {#_service_tier}

Anthropic은 API 요청에 대한 용량 라우팅을 제어하는 다양한 [서비스 티어](https://docs.claude.com/en/api/service-tiers)를 제공합니다.
사용 가능한 경우 우선순위 용량(더 낮은 지연 시간)을 활용하려면 `AnthropicServiceTier.AUTO`를 사용하고, 항상 표준 용량을 사용하려면 `STANDARD_ONLY`를 사용할 수 있습니다.

Spring Boot 프로퍼티를 사용하는 경우:

```properties
spring.ai.anthropic.chat.service-tier=auto
```

또는 요청별로 프로그래밍 방식을 사용하는 경우:

```java
var options = AnthropicChatOptions.builder()
    .serviceTier(AnthropicServiceTier.AUTO)
    .build();

ChatResponse response = chatModel.call(new Prompt("Hello", options));
```

## 요청별 HTTP 헤더 {#_per_request_http_headers}

Anthropic SDK 모듈은 개별 API 호출에 삽입되는 요청별 HTTP 헤더를 지원합니다.
이는 모든 요청에 대해 클라이언트 수준에서 설정되는 `customHeaders`와 구별됩니다.

요청별 헤더는 다음과 같은 경우에 유용합니다:

- ***요청 추적***: 요청별로 상관 관계 ID(correlation ID) 또는 추적 헤더 추가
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
`httpHeaders`는 요청별로 적용되며 `MessageCreateParams.putAdditionalHeader()`를 통해 설정됩니다.
다른 요청에는 영향을 미치지 않습니다.
모든 요청에 적용되어야 하는 헤더의 경우 `customHeaders`를 대신 사용하세요.
:::

## 샘플 컨트롤러 {#_sample_controller}

텍스트 생성을 위해 챗 모델을 사용하는 간단한 `@RestController` 클래스의 예는 다음과 같습니다:

```java
@RestController
public class ChatController {

    private final AnthropicChatModel chatModel;

    public ChatController() {
        var options = AnthropicChatOptions.builder()
            .model("claude-sonnet-4-6")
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

## 원시(Raw) 응답 접근 {#_accessing_the_raw_response}

전체 Anthropic SDK `Message` 객체는 `"anthropic-response"` 키 아래의 응답 메타데이터에서 접근할 수 있습니다.
이를 통해 Spring AI 추상화에서 명시적으로 매핑되지 않은 모든 필드에 접근할 수 있습니다:

```java
ChatResponse response = chatModel.call(new Prompt("Hello"));

com.anthropic.models.messages.Message rawMessage =
    (com.anthropic.models.messages.Message) response.getMetadata().get("anthropic-response");

// 네이티브 SDK 필드에 접근
rawMessage.stopReason();    // Optional<StopReason>
rawMessage.content();       // List<ContentBlock>
rawMessage.usage();         // 캐시 토큰 세부 정보가 포함된 Usage
```

::: info
원시 응답은 동기식 호출에서만 사용할 수 있습니다.
스트리밍 응답에는 포함되지 않습니다.
:::

## 관찰 가능성 (Observability) {#_observability}

Spring AI는 모든 Anthropic 호출에 대해 두 계층에서 Micrometer 관측값(observation)을 생성합니다:

- ***챗 모델 계층.*** `gen_ai.client.operation` 관측값은 `AnthropicChatModel.call(…)` 또는 `.stream(…)`에 대한 모든 호출을 래핑하며, 요청 파라미터, 응답 메타데이터 및 토큰 사용량을 전달합니다.
  전체 태그 및 메트릭 목록은 [관찰 가능성 참조 문서(Observability Reference)](../../../observability/index.md)를 확인하세요.
- ***HTTP 계층.*** `okhttp.requests` 관측값은 Anthropic API로의 모든 HTTP 시도를 래핑하며, HTTP 메서드, URI, 상태 코드 및 예외 태그를 전달합니다.
  또한 각 요청은 다운스트림 서비스(AI 게이트웨이, OpenAI 호환 추론 서버, 프록시)로 전송될 때 네트워크 통신 상에 `traceparent`를 전파합니다.

`call(…)`과 `stream(…)` 모두에서 `okhttp.requests` 관측값은 `gen_ai.client.operation` 관측값 아래에 중첩되므로 Anthropic으로 전송되는 `traceparent`는 호출자의 추적을 유지합니다.
유일한 예외는 `AnthropicChatModel.builder().anthropicClientAsync(…)`를 통해 전달된 사용자 지정 비동기 클라이언트로 스트리밍하는 경우입니다. Spring AI는 해당 클라이언트를 계속 사용하지만, HTTP 관측값이 챗 모델 관측값 아래에 중첩되지 않습니다.

또한 Anthropic Java SDK는 자체 OpenTelemetry 스팬을 생성할 수 있습니다.
Spring AI가 빌드하는 클라이언트에서는 위의 관측값이 이미 모든 요청을 다루고 있기 때문에 이를 비활성화합니다.
사용자가 직접 빌드하여 `AnthropicChatModel.builder()`에 전달한 클라이언트는 기존에 설정된 SDK 추적 설정을 그대로 유지합니다.

`spring-boot-starter-actuator` 및 추적 브리지(`micrometer-tracing-bridge-otel` 또는 `micrometer-tracing-bridge-brave`)가 있는 Spring Boot 애플리케이션에서는 별도의 설정 없이 두 계층이 모두 자동으로 연결됩니다.
Boot 애플리케이션이 아닌 경우, `AnthropicChatModel.builder()`에 `ObservationRegistry`를 전달하세요:

```java
AnthropicChatModel chatModel = AnthropicChatModel.builder()
    .options(...)
    .observationRegistry(observationRegistry)
    .build();
```

### Anthropic 서버 측 스팬 {#_anthropic_server_side_spans}

Claude API는 각 요청에 대한 자체 스팬(예: `anthropic.messages.create`)을 관찰 가능성 플랫폼으로 내보낼 수도 있습니다.
Spring AI는 모든 요청과 함께 `traceparent` 헤더를 보내므로, 이러한 스팬들은 해당 요청의 `okhttp.requests` 스팬 아래에서 애플리케이션의 트레이스에 합류합니다.
이는 코드 작성이나 Spring AI 설정이 필요 없으며, Anthropic 측에서 설정할 수 있습니다.

1. Claude Console에서 조직 관리자가 원격 측정 대상(telemetry destination), 즉 관찰 가능성 플랫폼의 OTLP/HTTP 엔드포인트 및 해당 인증 정보를 추가합니다.
   대상은 애플리케이션이 사용하는 API 키의 워크스페이스를 포함해야 합니다.
   자세한 단계는 [Claude API와 함께 OpenTelemetry 사용하기(Use OpenTelemetry with the Claude API)](https://platform.claude.com/docs/en/manage-claude/opentelemetry/api)를 참조하세요.
2. 애플리케이션의 트레이스를 동일한 관찰 가능성 플랫폼으로 내보내면 양쪽을 하나의 트레이스로 확인할 수 있습니다.
3. Anthropic 스팬을 찾으려면 `service.name` = `claude-platform`으로 필터링하세요.

주의할 점:

- Claude API는 `traceparent`의 샘플링 플래그(sampled flag)를 따릅니다. 애플리케이션이 요청을 샘플링하지 않으면 API도 해당 요청에 대한 스팬을 생성하지 않습니다.
  Spring Boot는 기본적으로 요청의 10%를 샘플링하며, 이는 `management.tracing.sampling.probability`를 통해 변경할 수 있습니다.
- Claude API는 Spring Boot의 기본값인 W3C `traceparent` 헤더만 읽습니다.
  B3 전파를 사용하는 경우 `management.tracing.propagation.type=w3c,b3`과 같이 W3C도 함께 추가하세요.
- AWS의 Claude Platform은 아직 `traceparent`를 읽지 못하므로, 해당 플랫폼으로 전송된 요청의 스팬은 항상 자체 트레이스를 시작합니다.

### 커넥션 풀 메트릭 (선택 사항) {#_connection_pool_metrics_opt_in}

Spring AI는 OkHttp 커넥션 풀 게이지(`state=active|idle` 및 `client.kind=sync|async` 조건의 `okhttp.pool.connection.count`)를 애플리케이션의 `MeterRegistry`에 추가로 바인딩할 수 있습니다.
이들은 부차적인 텔레메트리 데이터로, 용량 튜닝에는 유용하지만 추적이나 요청별 지연 시간 측정에는 필수가 아니므로 기본적으로 비활성화되어 있습니다.

Spring Boot 애플리케이션에서 활성화하려면 다음과 같이 설정합니다:

```properties
spring.ai.anthropic.chat.connection-pool-metrics-enabled=true
```

Boot 애플리케이션이 아닌 경우, 빌더에 `MeterRegistry`를 직접 전달합니다. 레지스트리가 제공되면 언제든 게이지가 바인딩됩니다:

```java
AnthropicChatModel chatModel = AnthropicChatModel.builder()
    .options(...)
    .observationRegistry(observationRegistry)
    .meterRegistry(meterRegistry)
    .build();
```

### HTTP 디스패처 실행자 (고급) {#_http_dispatcher_executor_advanced}

기본적으로 Spring AI는 SDK의 기본 동작을 모방하여 플랫폼 스레드의 무제한 풀인 OkHttp 디스패처의 실행자(executor)를 관리합니다.
HTTP 동시성이 높은 워크로드의 경우, 또는 Java 21+ 가상 스레드(virtual threads)를 활용하려는 경우 자체 `ExecutorService`를 제공할 수 있습니다:

```java
AnthropicChatModel chatModel = AnthropicChatModel.builder()
    .options(...)
    .dispatcherExecutor(Executors.newVirtualThreadPerTaskExecutor())
    .build();
```

동일한 실행자가 동기 클라이언트와 비동기 클라이언트를 모두 지원합니다.
자체 실행자를 제공하는 경우 해당 생명주기 관리의 책임은 사용자에게 있으며, Spring AI는 이에 대해 절대 `shutdown()`을 호출하지 않습니다.
생략된 경우 내부 실행자가 자동으로 생성되고 정리됩니다.

## 로깅 {#_logging}

환경 변수를 설정하여 SDK 로깅을 활성화합니다:

```bash
export ANTHROPIC_LOG=debug
```

## 제한 사항 {#_limitations}

다음 기능은 아직 지원되지 않습니다:

- Amazon Bedrock 백엔드
- Google Vertex AI 백엔드

이 기능들은 향후 릴리스에서 지원될 예정입니다.

## HTTP 클라이언트 커스터마이징 {#_customizing_the_http_client}

Spring AI는 내부적으로 공식 `anthropic-java` SDK를 사용하며, `SpringAiAnthropicHttpClient.Builder`로 빌드된 커스텀 OkHttp 클라이언트를 통해 HTTP 전송을 구성합니다.
하나 이상의 `AnthropicHttpClientBuilderCustomizer` 빈을 노출하여 기본 `OkHttpClient`가 생성되기 전에 해당 빌더를 가로챌 수 있습니다.

```java
@FunctionalInterface
public interface AnthropicHttpClientBuilderCustomizer {
    void customize(SpringAiAnthropicHttpClient.Builder builder);
}
```

일반적인 사용 사례는 다음과 같습니다:

- OkHttp `Interceptor` 인스턴스 등록(인증, 전파 헤더, 커스텀 로깅)
- 디스패처 `ExecutorService` 교체(예: 가상 스레드를 통해 비동기 I/O 라우팅)
- 프록시, SSL, 호스트 이름 검증, 또는 빌더가 노출하는 커넥션 풀 크기 구성

애플리케이션 컨텍스트에 여러 커스터마이저 빈이 있는 경우, Spring AI 자체 기본값 이후에 `@Order` / `@Priority` 순서에 따라 적용되므로 사용자 코드가 우선권을 갖습니다.

::: info
각 커스터마이저는 `AnthropicChatModel`당 **두 번**(모델을 지원하는 동기 클라이언트에 대해 한 번, 비동기 클라이언트에 대해 한 번) 호출됩니다.
구현체는 멱등성(idempotent)을 가져야 합니다(즉, 두 번 이상 호출되어도 안전해야 함).
:::

`AnthropicChatModel.Builder`를 통해 모델을 수동으로 연결할 때도 동일한 훅을 사용할 수 있습니다.
이 경우 커스터마이저는 등록 순서대로 적용되며, `@Order` 애너테이션은 Spring의 빈 컨테이너 외부에서는 아무런 영향을 미치지 않습니다:

```java
var chatModel = AnthropicChatModel.builder()
    .options(AnthropicChatOptions.builder().model("claude-sonnet-4-20250514").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```

## 추가 리소스 {#_additional_resources}

- [공식 Anthropic Java SDK](https://github.com/anthropics/anthropic-sdk-java)
- [Anthropic API 문서](https://docs.anthropic.com/)
- [Claude 모델](https://docs.anthropic.com/en/docs/about-claude/models)