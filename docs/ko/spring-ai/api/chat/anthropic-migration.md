# Anthropic 모듈의 공식 Java SDK 마이그레이션 가이드

`2.0.0-M3`에서는 `spring-ai-anthropic`이 기존에 자체 구현했던 `RestClient` / `WebClient` 방식을 대체하고, 공식 `com.anthropic:anthropic-java` SDK 기반으로 완전히 재작성되었습니다. 이전의 `AnthropicApi` 클래스는 47개의 중첩 DTO 레코드를 포함하는 2,300줄짜리 파일이었습니다.

새 모듈은 병렬 API가 아닌 SDK를 감싸는 얇은 어댑터(thin adapter) 역할을 합니다. Spring AI의 진정한 가치는 `ChatModel`, `ChatClient`, Advisor, 관찰 가능성(observability), 자동 구성(auto-config)과 같은 자체 추상화 기능과 여러 제공자(provider) 간에 일관되게 작동하는 기능들에 있습니다. SDK에서 이미 처리하고 있는 관심사(캐시 제어 모델링, 스트리밍, 속도 제한 처리 등)의 경우 이전 모듈의 래퍼(wrapper)를 유지하지 않고 제거하여, 애플리케이션이 SDK의 타입을 직접 사용하도록 했습니다. 이를 통해 노출되는 인터페이스 영역(surface area)을 작게 유지하고, Anthropic이 새로운 SDK 릴리스를 출시할 때 발생할 수 있는 구현 격차(drift)를 방지합니다.

Maven 좌표, `spring-ai-starter-model-anthropic` Boot 스타터, 그리고 `spring.ai.anthropic.*` 구성 프로퍼티는 모두 변경되지 않았습니다.
`ChatClient` API도 변경되지 않았습니다.
`ChatModel.call(Prompt)` 및 `ChatModel.stream(Prompt)`의 시그니처도 유지됩니다.
`AnthropicChatOptions`는 기존의 모든 필드를 유지하면서 스킬(skills), 웹 검색, 서비스 티어(service tier), 추론 지역(inference geo), 구조화된 출력(structured output)을 위한 새 필드를 추가했습니다.

## Anthropic Java SDK 3.x {#anthropic-sdk-3}

이제 Spring AI는 API 버전 `2026-10-21`을 지원하는 Anthropic Java SDK `3.4.0`을 사용합니다.
이번 업그레이드 시 추가적인 의존성 버전 변경은 필요하지 않습니다.

명시적인 기본값을 포함하여 Java 구성 및 프롬프트 옵션에서 `temperature`, `topP`, `topK`를 제거하세요.
이와 상응하는 `spring.ai.anthropic.chat.temperature`, `spring.ai.anthropic.chat.top-p`, `spring.ai.anthropic.chat.top-k` 프로퍼티와 레거시 `.options` 별칭(alias)도 함께 제거해야 합니다.
Java 메서드와 Boot 프로퍼티는 하위 호환성을 위해 유지되지만 Deprecated(지원 중단 예정) 처리되었습니다.
모델 기본값으로 설정되었든 요청 오버라이드로 설정되었든, null이 아닌 샘플링 값은 무시되며 API로 전송되지 않습니다.
모델이 생성될 때와 해당 값을 전달하는 각 요청이 발생할 때 무시된 값들의 목록을 담은 `WARN` 로그 메시지가 기록됩니다.
확장된 사고(Extended thinking) 기능 사용 시 더 이상 `temperature(1.0)`을 설정할 필요가 없습니다.

이제 API 키는 `X-Api-Key` 대신 `Authorization: Bearer` 헤더를 사용합니다.
이전 헤더에 의존하는 프록시, 요청 인터셉터(request interceptor), 헤더 허용 목록(allowlist)을 업데이트하세요.
인증을 오버라이드하는 커스텀 인터셉터는 이제 `Authorization` 헤더를 교체해야 합니다.

SDK를 직접 호출하는 코드는 `OfBlockParams` 형태의 메서드 대신 `addUserMessageOfContentBlockParams` 및 `addAssistantMessageOfContentBlockParams`를 사용해야 합니다.
`MessageParam`은 이제 역할별(role-specific) 메시지 타입의 유니언(union)이며, 해당 콘텐츠 접근자는 `contentBlockParams`, `asContentBlockParams`, `isContentBlockParams`를 사용합니다.
`HttpRequest.body()`와 이름이 변경된 접근자인 `RequestOptions.timeout()`, `RequestOptions.followRedirects()`는 `Optional`을 반환합니다.
`HttpRequest` 빌더에는 베이스 URL(base URL)이 필수입니다.

업스트림 변경 사항에 대한 자세한 내용은 [Anthropic API 마이그레이션 가이드](https://platform.claude.com/docs/en/api/migration-2026-10-21#java)를 참조하세요.

## 변경 사항 {#_what_changed}

| 영역 | 변경 사항 |
| --- | --- |
| `AnthropicChatModel` 생성 | 공개 생성자(public constructor)가 제거되었습니다. `AnthropicChatModel.builder()`를 사용하세요. |
| `org.springframework.ai.anthropic.api.AnthropicApi` 및 중첩 DTO | 제거되었습니다. 직접 API에 접근하려면 SDK의 `com.anthropic.client.AnthropicClient`를 사용하세요. |
| `AnthropicCacheOptions`, `AnthropicCacheStrategy`, `AnthropicCacheTtl`, `CacheBreakpointTracker`, `CacheEligibilityResolver` | `org.springframework.ai.anthropic.api`(및 `api.utils`)에서 루트 패키지인 `org.springframework.ai.anthropic`으로 이동했습니다. Enum 값은 변경되지 않았습니다. |
| `CitationDocument` | `AnthropicCitationDocument`로 이름이 변경되었습니다. |
| `AnthropicCacheType`, `StreamHelper`, `metadata.AnthropicRateLimit` | 직접적인 대체 항목 없이 제거되었습니다. |
| 기본 `maxTokens` | `500`에서 `4096`으로 변경되었습니다. |
| 전이 의존성 `com.squareup.okhttp3:okhttp` | `com.anthropic:anthropic-java`에 의해 새로 추가되었습니다. |

## `ChatClient` 또는 `ChatModel`만 사용하는 경우 {#_if_you_use_only_chatclient_or_chatmodel}

코드가 다음과 같은 형태라면 마이그레이션할 작업이 없습니다.

```java
@Autowired ChatClient.Builder builder;

String response = builder.build()
    .prompt("Tell me a joke")
    .call()
    .content();
```

자동 구성을 통해 새로운 SDK 기반 구현체로 연결된 `AnthropicChatModel` 빈(bean)이 생성됩니다. 호출 코드는 영향을 받지 않습니다.

주의해야 할 유일한 동작 변경 사항은 새로운 기본 `maxTokens` 값입니다([기본 `maxTokens` 값이 4096으로 변경됨](#default-max-tokens) 참조).

## `AnthropicChatModel`을 프로그래밍 방식으로 직접 생성하는 경우 {#programmatic-construction}

직접 생성자를 호출하던 방식을 빌더 사용으로 변경하세요.

```java
// 이전 (Before)
AnthropicApi anthropicApi = new AnthropicApi(apiKey);
AnthropicChatModel chatModel = new AnthropicChatModel(anthropicApi,
    AnthropicChatOptions.builder().model("claude-haiku-4-5").maxTokens(2048).build(),
    retryTemplate,
    toolCallingManager);

// 이후 (After)
AnthropicChatModel chatModel = AnthropicChatModel.builder()
    .apiKey(apiKey)
    .defaultOptions(AnthropicChatOptions.builder()
        .model("claude-haiku-4-5")
        .maxTokens(2048)
        .build())
    .toolCallingManager(toolCallingManager)
    .build();
```

빌더는 `baseUrl`, `timeout`, `maxRetries`, `proxy`, `customHeaders`, `observationRegistry`, `observationConvention`도 설정할 수 있습니다.
빌더 메서드에 `retryTemplate`은 존재하지 않습니다. 재시도는 이제 SDK에서 자체적으로 처리합니다([재시도 처리에 `RetryTemplate` 대신 SDK의 `maxRetries` 사용](#retry-behavior) 참조).

## 캐시 또는 인용(Citation) 타입을 임포트했던 경우 {#_if_you_imported_cache_or_citation_types}

캐시 및 인용 헬퍼 클래스가 `api`(및 `api.utils`) 하위 패키지에서 루트인 `org.springframework.ai.anthropic` 패키지로 이동했습니다.
다음과 같이 임포트를 업데이트하세요.

| 이전 임포트 | 신규 임포트 |
| --- | --- |
| `org.springframework.ai.anthropic.api.AnthropicCacheOptions` | `org.springframework.ai.anthropic.AnthropicCacheOptions` |
| `org.springframework.ai.anthropic.api.AnthropicCacheStrategy` | `org.springframework.ai.anthropic.AnthropicCacheStrategy` |
| `org.springframework.ai.anthropic.api.AnthropicCacheTtl` | `org.springframework.ai.anthropic.AnthropicCacheTtl` |
| `org.springframework.ai.anthropic.api.utils.CacheBreakpointTracker` | `org.springframework.ai.anthropic.CacheBreakpointTracker` |
| `org.springframework.ai.anthropic.api.utils.CacheEligibilityResolver` | `org.springframework.ai.anthropic.CacheEligibilityResolver` |
| `org.springframework.ai.anthropic.api.CitationDocument` | `org.springframework.ai.anthropic.AnthropicCitationDocument` |

`AnthropicCacheStrategy`의 enum 값(`NONE`, `TOOLS_ONLY`, `SYSTEM_ONLY`, `SYSTEM_AND_TOOLS`, `CONVERSATION_HISTORY`)과 `AnthropicCacheTtl`의 enum 값(`FIVE_MINUTES`, `ONE_HOUR`)은 변경되지 않았습니다.
이름이 변경된 `AnthropicCitationDocument`에서도 `plainText(…)`, `pdf(…)`, `customContent(…)` 팩토리 메서드를 그대로 사용할 수 있습니다.

## `AnthropicApi`를 직접 사용했던 경우 {#_if_you_used_anthropicapi_directly}

`AnthropicApi`, 중첩 DTO 레코드, `AnthropicCacheType`이 제거되었습니다. SDK 클라이언트로 전환하기 전에, 기존 작업이 `AnthropicChatModel`로 대체 가능한지 먼저 검토해 보세요. 대부분의 경우 가능하며, 프레임워크와의 통합도 계속 유지할 수 있습니다.

`AnthropicChatModel`은 순수 `AnthropicClient`에 비해 다음과 같은 추가 기능을 제공합니다.

- 제공자 중립적인(Provider-neutral) 요청 및 응답 타입(`Prompt`, `ChatResponse`, `Generation`, `Usage`)을 제공하여 애플리케이션 코드가 `com.anthropic.*`에 의존하지 않도록 합니다.
- 자동 멀티턴(multi-turn) 실행을 포함하여 `ToolCallback` 및 `ToolCallingManager` 루프와 통합된 도구 호출(Tool calling).
- SDK의 콜백 기반 `AsyncStreamResponse` 대신 Reactor `Flux<ChatResponse>`로 제공되는 스트리밍.
- 전략 모델링, TTL 제어, 4개 중단점 제한 적용 기능이 포함된 프롬프트 캐싱(`AnthropicCacheOptions`).
- `ChatResponseMetadata` 하위에 4가지 위치 변형(location variants)으로 제공되는 `Citation`.
- `spring.ai.anthropic.chat.*`에서 바인딩 가능한 `AnthropicChatOptions` 필드로서의 스킬(skills), 기본 내장 웹 검색, 서비스 티어, 추론 지역, 구조화된 출력.
- Spring Boot 자동 구성 및 Micrometer 관찰(observation) 기능.
- 모델 상위의 `ChatClient` 파이프라인(Advisor, 메시지 템플릿, RAG, 대화 메모리, 구조화된 출력 변환기).
- 제공자 이식성: 동일한 `ChatClient` 코드를 OpenAI, Bedrock, Google GenAI 등 다른 제공자 환경에서도 실행할 수 있습니다.

일반적인 챗 기능 사용의 경우 `AnthropicChatModel.builder()`로 전환하세요([`AnthropicChatModel`을 프로그래밍 방식으로 직접 생성하는 경우](#programmatic-construction) 참조).

```java
// 이전 (Before)
AnthropicApi api = new AnthropicApi(apiKey);
AnthropicApi.ChatCompletionRequest req = new AnthropicApi.ChatCompletionRequest(
    AnthropicApi.ChatModel.CLAUDE_HAIKU_4_5.getValue(),
    List.of(new AnthropicApi.AnthropicMessage(List.of(new AnthropicApi.ContentBlock("hello")), AnthropicApi.Role.USER)),
    null, 1024, null, 0.7, null, null, null, null, false);
ResponseEntity<AnthropicApi.ChatCompletionResponse> resp = api.chatCompletionEntity(req);

// 이후 (After)
AnthropicChatModel chatModel = AnthropicChatModel.builder()
    .apiKey(apiKey)
    .defaultOptions(AnthropicChatOptions.builder()
        .model("claude-haiku-4-5")
        .maxTokens(1024)
        .build())
    .build();
ChatResponse response = chatModel.call(new Prompt("hello"));
```

`AnthropicChatModel`이 노출하지 않는 Anthropic API 기능(베타 엔드포인트, 파일 API, 커스텀 스킬 CRUD 등)이 반드시 필요한 경우에만 SDK 클라이언트를 직접 사용하세요. 이 경우 프레임워크 범위를 벗어나므로 관찰 가능성, 제공자 중립성, `ChatClient` 파이프라인 기능은 지원되지 않습니다.

```java
import com.anthropic.client.AnthropicClient;
import com.anthropic.client.okhttp.AnthropicOkHttpClient;
import com.anthropic.models.messages.MessageCreateParams;
import com.anthropic.models.messages.Model;

AnthropicClient client = AnthropicOkHttpClient.builder().apiKey(apiKey).build();
MessageCreateParams params = MessageCreateParams.builder()
    .model(Model.CLAUDE_HAIKU_4_5)
    .maxTokens(1024)
    .addUserMessage("hello")
    .build();
com.anthropic.models.messages.Message message = client.messages().create(params);
```

기존의 자체 구현 레코드 타입들은 `com.anthropic.models.messages.*` 패키지의 SDK 타입들과 1:1로 대응됩니다.

| 제거된 타입 (기존 `AnthropicApi.*`) | SDK 대체 타입 (`com.anthropic.models.messages.*`) |
| --- | --- |
| `ChatCompletionRequest` | `MessageCreateParams` |
| `ChatCompletionResponse` | `Message` |
| `AnthropicMessage` | `MessageParam` |
| `ContentBlock` | `ContentBlock` (봉인된 유니언(sealed union): `TextBlock`, `ToolUseBlock`, `ThinkingBlock`, `RedactedThinkingBlock`, `ServerToolUseBlock`, `WebSearchToolResultBlock`, `ContainerUploadBlock` 등) |
| `Tool` | `Tool` |
| `ToolChoiceAuto` / `ToolChoiceAny` / `ToolChoiceTool` / `ToolChoiceNone` | `ToolChoice` (`ToolChoiceAuto`, `ToolChoiceAny`, `ToolChoiceTool`, `ToolChoiceNone` 변형을 갖는 봉인된 유니언) |
| `Source` (이미지 / PDF 미디어) | `Base64ImageSource`, `UrlImageSource`, `Base64PdfSource`, `UrlPdfSource` |
| `MessageStartEvent`, `ContentBlockStartEvent`, `ContentBlockDeltaEvent`, `MessageDeltaEvent` 등 | `RawMessageStreamEvent` (봉인된 유니언) |

::: info
`ToolUseBlock.input()`은 JSON 문자열이 아닌 SDK의 `JsonValue`를 반환합니다. `JsonValue`에서 `.toString()`을 호출하면 JSON처럼 보이지만 실제로는 JSON이 아닌 Java 맵 문법(`{key=value}`)이 출력됩니다. 실제 JSON 문자열을 얻으려면 `JsonValue.Visitor<T>`로 순회하거나 Jackson을 통해 직렬화하세요.
:::

## SDK 동등 타입 사용을 위해 제거된 항목 {#_removed_in_favor_of_sdk_equivalents}

다음 타입들은 SDK에서 이미 동일한 개념을 제공하고 있으므로 제거되었습니다. SDK 타입을 직접 사용하세요.

| 제거된 항목 | 대신 사용할 항목 |
| --- | --- |
| `org.springframework.ai.anthropic.api.AnthropicCacheType` | `com.anthropic.models.messages.CacheControlEphemeral`. 기존 enum은 API가 지원하는 유일한 캐시 제어 타입이기도 한 리터럴 값 `ephemeral`만을 가지고 있었습니다. |
| `org.springframework.ai.anthropic.api.StreamHelper` | `com.anthropic.core.http.AsyncStreamResponse<RawMessageStreamEvent>`. `StreamHelper`는 이전 `WebClient` 스트리밍 경로에서 SSE를 병합하기 위한 내부 헬퍼였습니다. 이제 SDK가 스트림 이벤트를 기본적으로 전달하며, Spring AI는 이를 내부적으로 Reactor `Flux`로 연결합니다. `ChatModel.stream(Prompt)`을 호출하는 코드는 영향을 받지 않습니다. |
| `org.springframework.ai.anthropic.metadata.AnthropicRateLimit` | `com.anthropic.errors.RateLimitException` (재시도가 모두 소진된 후 SDK에서 발생함) 및 SDK의 응답 객체에 있는 헤더. `ChatResponseMetadata`에서 속도 제한 메타데이터를 읽어오던 코드를 예외 처리 방식으로 대체하세요. |

## 동작 방식의 변경 사항 {#_behavior_changes}

### 프롬프트 레벨 옵션이 모델 기본값과 더 이상 병합되지 않음 {#prompt-option-merging}

이전 모듈에서는 `ModelOptionsUtils.copyToTarget(…)` 및 `ModelOptionsUtils.merge(…)`를 통해 프롬프트 레벨의 `AnthropicChatOptions`를 모델 레벨 기본값과 병합했으므로, `model`, `stopSequences` 및 기타 설정되지 않은 필드가 모델 기본값으로 채워졌습니다.

```java
// 이전: maxTokens만 설정; model 및 stopSequences는 기본값에서 상속됨.
Prompt prompt = new Prompt(
    "Tell me a joke",
    AnthropicChatOptions.builder().maxTokens(2048).build());
chatModel.call(prompt);
```

새 모듈은 병합을 수행하지 않습니다.
프롬프트 레벨 옵션 인스턴스는 그대로 사용되며, 프롬프트에 옵션이 없는 경우에만 모델 기본값이 사용됩니다.

```java
// 이후: 프롬프트 레벨 옵션은 모든 값을 가진 "완전한(full)" 상태여야 하거나 null이어야 함.
Prompt prompt = new Prompt(
    "Tell me a joke",
    chatModel.getOptions().mutate().maxTokens(2048).build());
chatModel.call(prompt);
```

이 변경 사항은 [2.0.0-M5 업그레이드 — ChatOptions 처리](../../upgrade-notes.md#upgrading-to-2-0-0-M5)에서 적용된 광범위한 변경 사항을 Anthropic 모듈에 선반영(forward port)한 것입니다.
`ChatClient`는 모델에 도달하기 전에 자체적으로 병합을 수행하므로, `ChatClient`를 사용하는 호출자는 영향을 받지 않습니다.

### 기본 `maxTokens` 값이 4096으로 변경됨 {#default-max-tokens}

`AnthropicChatOptions`의 기본 `maxTokens` 값이 `500`에서 `4096`으로 변경되었습니다.
이전 기본값은 응답이 자주 잘리는 문제가 있었으며, 새로운 값은 다른 Spring AI 챗 모듈들과 일치합니다.

비용 제한을 위해 `500` 값에 의존하고 있었다면 명시적으로 설정하세요.

```properties
spring.ai.anthropic.chat.max-tokens=500
```

### 재시도 처리에 `RetryTemplate` 대신 SDK의 `maxRetries` 사용 {#retry-behavior}

이전 모듈은 생성자에서 Spring Retry의 `RetryTemplate`을 전달받았습니다.
재시도는 이제 SDK에서 처리되며 `maxRetries`(기본값 `2`)를 통해 구성됩니다.

```properties
spring.ai.anthropic.max-retries=5
```

Anthropic 모듈 전용으로 연결된 모든 `RetryTemplate` 빈은 제거할 수 있습니다.
더 세부적인 제어가 필요한 경우 커스텀 `AnthropicSetup`을 통해 SDK 클라이언트를 구성하세요.

### 사고(Thinking) 이벤트 스트리밍 {#_streaming_thinking_events}

`ChatClient`나 `MessageAggregator`가 스트림을 합치도록 두지 않고 원시 `Flux<ChatResponse>` 스트림을 직접 구독하는 경우 영향을 미치는 두 가지 변경 사항이 있습니다.

이제 스트리밍되는 모든 청크(chunk)는 자신이 속한 콘텐츠 블록의 인덱스(`StreamingParts.partIndex`)와 델타(delta)인 경우 `StreamingParts.isPartial`이 표시된 단일 `MessagePart`를 포함합니다.
SDK는 사고 텍스트와 그 서명(signature)을 별도의 이벤트로 전달하며, 모듈 역시 이를 동일한 방식으로 전달합니다. 사고 텍스트를 포함하는 부분적인 `ReasoningPart`들이 먼저 전달되고, 서명 페이로드만 포함하는 부분적인 `ReasoningPart`가 전달된 후, 텍스트 델타들이 부분적인 `TextPart`들로 전달됩니다.
`MessageAggregator`와 `ChatClient`의 내장 통합 기능은 각 블록의 파트들을 병합하고 블록 순서에 맞게 메시지를 재구성합니다.

스트리밍 청크 형태의 전체 목록은 다음과 같습니다.

| 블록 | 청크 메시지가 포함하는 내용 |
| --- | --- |
| 사고 텍스트 델타 | 해당 블록 인덱스의 부분적인 `ReasoningPart(text)`; `getText()`는 비어 있음 |
| 사고 서명 델타 | 텍스트가 비어 있고 `OpaquePayload("anthropic", "signature", …)`를 가진 부분적인 `ReasoningPart` |
| 마스킹된 사고(Redacted thinking) 블록 | 텍스트가 없고 `OpaquePayload("anthropic", "redacted_thinking", …)`를 가진 완전한 `ReasoningPart` |
| 서버 도구 사용 또는 결과, 컨테이너 업로드 | 블록이 완료될 때 방출되는 블록 JSON을 포함하는 완전한 `UnknownPart` |
| 텍스트 델타 | 해당 블록 인덱스의 부분적인 `TextPart`; `getText()`는 델타를 반환함 |
| 최종 청크 (`message_delta`) | 해당 블록 인덱스의 완전한 `ToolCallPart`들, 종료 사유(finish reason) 및 토큰 사용량; `getText()`는 비어 있음 |
| 동기식 사고 블록 (비스트리밍) | 블록 순서대로 `ReasoningPart`, `TextPart`, `ToolCallPart`를 담고 있는 하나의 `Generation` |

한 릴리스 동안은 호환성을 위해 사고, 서명, 마스킹 청크에 이전 메타데이터 키인 `properties.thinking = true`, `properties.thinkingText`, `properties.signature`, `properties.data`도 함께 포함됩니다.
이 키들은 Deprecated 처리되었으며 향후 제거될 예정이므로, 대신 파트(part)들을 직접 읽도록 수정하세요.
비스트리밍 응답에서는 사고 블록당 하나의 `Generation`을 방출하거나 `signature` 및 `data` 메타데이터 키를 제공하는 기능이 더 이상 작동하지 않습니다.

### 프롬프트 캐싱 변경 사항 {#_prompt_caching_changes}

`AnthropicCacheOptions`를 구성한 경우 알아두어야 할 세 가지 동작 방식이 있습니다.

- **4개 중단점 제한은 API가 아닌 Spring AI에서 적용됩니다.** Anthropic은 요청당 최대 4개의 캐시 중단점(breakpoint)만 허용합니다. 이전 모듈은 마커를 그대로 전달하여 초과 시 API가 요청을 거부하도록 했습니다. 이제 `CacheBreakpointTracker`가 개수를 추적하여 4개를 초과하는 추가 항목은 조용히 건너뛰고, `WARN` 로그를 한 번 기록합니다. 이 한도에 도달하기 가장 쉬운 경우는 다중 블록 시스템 캐싱 및 인용 문서와 함께 `SYSTEM_AND_TOOLS`를 사용하는 경우입니다. 이전에는 API 오류로 실패했을 요청이 이제는 캐싱 범위가 줄어든 상태로 성공할 수 있으므로, 업그레이드 후 캐시 히트율(hit rate)을 확인하세요.
- **`AnthropicCacheStrategy.NONE`은 "비활성화"가 아니라 "미설정(unset)"을 의미합니다.** 프롬프트 레벨에서 `NONE`을 설정하면 모델 기본값으로 대체(fallback)됩니다. 모델 기본값이 켜져 있을 때 캐싱을 끄려면 기본 옵션이 `AnthropicCacheOptions.disabled()`로 설정된 두 번째 `AnthropicChatModel`을 구축하세요.
- **도구 캐시 TTL은 `MessageType.SYSTEM`에서 가져옵니다.** `resolveToolCacheControl`은 전략과 관계없이 `messageTypeTtl(MessageType.SYSTEM)`을 조회합니다. `messageTypeTtl(MessageType.USER, ONE_HOUR)`를 설정해도 도구 캐싱에는 아무런 영향을 주지 않습니다.

### 인용 문서 일관성의 클라이언트 측 검증 {#_citation_document_consistency_is_validated_client_side}

Anthropic API에서는 단일 요청 내에서 인용 구성이 있는 모든 `DocumentBlockParam`이 동일한 `citations.enabled` 값을 공유해야 합니다.
이제 `AnthropicChatOptions.validateCitationConsistency()`가 이를 강제 적용하여 요청이 전송되기 전에 `IllegalArgumentException`을 발생시킵니다. 이전 모듈은 API가 HTTP 400을 반환하도록 두었습니다.
인용 문서의 활성화/비활성화를 혼합하여 사용했던 테스트나 호출부는 이제 네트워크 호출 시점이 아닌 빌드/실행 전 단계에서 실패하게 됩니다.

## 새로운 OkHttp 전이 의존성 {#_new_okhttp_transitive_dependency}

`com.anthropic:anthropic-java`는 `com.squareup.okhttp3:okhttp`를 전이 의존성으로 가져옵니다.
대부분의 애플리케이션에서는 문제가 되지 않으나, 엄격한 의존성 일치(dependency-convergence) 규칙을 사용하거나 기존에 특정 OkHttp 버전을 고정(pin)해 둔 경우 `<dependencyManagement>` 항목 추가가 필요할 수 있습니다.

## 새로운 기능 {#_new_capabilities}

이번 마이그레이션을 통해 여러 Anthropic 신기능도 사용할 수 있게 되었습니다. 전체 레퍼런스는 [Anthropic Chat](./anthropic-chat.md)을 참조하세요.

- 네이티브 스킬(`AnthropicSkill`, `AnthropicSkillContainer`).
- 내장 웹 검색 도구(`AnthropicWebSearchTool`).
- 서비스 티어 선택(`AnthropicServiceTier`).
- 데이터 레지던시를 위한 추론 지역(`us`, `eu`).
- `JsonOutputFormat` 및 `Effort`를 통한 네이티브 구조화된 출력(`claude-sonnet-4-6` 이상 필요).
- 확장된 사고(Extended-thinking) 표시 모드(요약됨 / 생략됨).
- 4가지 위치 변형을 지원하는 `Citation` 타입(`CHAR_LOCATION`, `PAGE_LOCATION`, `CONTENT_BLOCK_LOCATION`, `WEB_SEARCH_RESULT_LOCATION`).
- `AbstractAnthropicOptions`의 클라이언트 레벨 `customHeaders`와 구분되는 `AnthropicChatOptions#httpHeaders` 기반의 요청별 HTTP 헤더. `customHeaders`는 클라이언트에 한 번 설정되어 모든 요청에 적용되지만, `httpHeaders`는 각 `Prompt`별로 설정되어 요청 빌드 시점에 병합됩니다. 요청 추적(tracing), 베타 API 토글, 라우팅에 유용합니다.

## 조용히 실패할 수 있는 항목들 {#_things_that_fail_silently}

컴파일 오류는 쉽게 파악할 수 있습니다. 하지만 다음 항목들은 예외를 던지지 않고 대신 다른 출력을 만들어냅니다.

- **부분적인 프롬프트 레벨 옵션.** `new Prompt(text, AnthropicChatOptions.builder().maxTokens(2048).build())`는 더 이상 모델의 기본값에서 `model`, `stopSequences` 등을 상속하지 않습니다([프롬프트 레벨 옵션이 모델 기본값과 더 이상 병합되지 않음](#prompt-option-merging) 참조). 컴파일 오류나 예외가 발생하지 않으며, 요청이 다른 값으로 실행됩니다. 업그레이드 후 출력이 달라졌고 `ChatModel`을 직접 호출하고 있다면 이 부분을 가장 먼저 확인하세요.
- 업그레이드 후 비용이 증가했다면, 응답을 제한하기 위해 이전의 `500` 토큰 `maxTokens` 기본값에 의존하고 있었던 것은 아닌지 확인하세요.
- **4개를 초과하여 누락된 캐시 중단점.** 도구 및 인용 문서와 함께 다중 블록 시스템 캐싱을 중첩하면 Anthropic의 4개 중단점 한도를 초과할 수 있습니다. `CacheBreakpointTracker`는 초과분을 건너뛰고 `WARN`을 한 번 기록합니다. 오류 없이 캐시 히트율만 떨어지게 됩니다.
- 업그레이드 후 발생하는 대부분의 컴파일 오류 원인은 오래된 `org.springframework.ai.anthropic.api.AnthropicCache*` 임포트 때문입니다. 프로젝트 전체에서 찾기 및 바꾸기를 실행하면 해결됩니다.