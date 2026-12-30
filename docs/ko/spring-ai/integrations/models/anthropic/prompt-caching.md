# Anthropic 프롬프트 캐싱 (Prompt Caching)

Anthropic의 [프롬프트 캐싱(Prompt Caching)](https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching)은 여러 API 호출에 걸쳐 반복되는 컨텍스트를 캐싱함으로써 비용과 지연 시간을 줄여줍니다.
Anthropic SDK 모듈은 설정 가능한 전략, TTL 및 메시지 타입별 설정을 통해 프롬프트 캐싱을 지원합니다.

## 캐싱 전략 {#_caching_strategies}

`AnthropicCacheStrategy`를 통해 다섯 가지 캐싱 전략을 사용할 수 있습니다.

| 전략 | 설명 |
| --- | --- |
| `NONE` | 캐싱을 사용하지 않습니다(기본값). 캐시 제어 헤더가 추가되지 않습니다. |
| `SYSTEM_ONLY` | 시스템 메시지 콘텐츠와 인용 문서를 캐싱합니다. 최대 2개의 캐시 브레이크포인트를 사용합니다. |
| `TOOLS_ONLY` | 도구 정의만 캐싱합니다. 1개의 캐시 브레이크포인트를 사용합니다. |
| `SYSTEM_AND_TOOLS` | 시스템 메시지, 도구 정의 및 인용 문서를 캐싱합니다. 최대 3개의 캐시 브레이크포인트를 사용합니다. |
| `CONVERSATION_HISTORY` | 시스템 메시지, 도구 정의, 인용 문서 및 대화 메시지를 캐싱합니다. 최대 4개의 캐시 브레이크포인트를 사용합니다. |

::: info
Anthropic은 요청당 최대 4개의 캐시 브레이크포인트를 허용합니다.
구현체는 브레이크포인트 사용량을 추적하며, 한도에 도달하면 캐시 제어 추가를 중단합니다.
:::

## 기본 사용법 {#_basic_usage}

```java
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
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

## 캐시 구성 옵션 {#_cache_configuration_options}

`AnthropicCacheOptions`는 캐싱 동작에 대한 세밀한 제어를 제공합니다.

```java
var cacheOptions = AnthropicCacheOptions.builder()
    .strategy(AnthropicCacheStrategy.SYSTEM_AND_TOOLS)
    .messageTypeTtl(MessageType.SYSTEM, AnthropicCacheTtl.ONE_HOUR)     // 1시간 TTL
    .messageTypeMinContentLength(MessageType.SYSTEM, 100)                   // 최소 100자
    .multiBlockSystemCaching(true)                                          // 블록별 캐싱
    .build();
```

| 옵션 | 설명 | 기본값 |
| --- | --- | --- |
| `strategy` | 사용할 캐싱 전략입니다. | `NONE` |
| `messageTypeTtl` | 메시지 타입별 TTL입니다. 사용 가능한 값: `FIVE_MINUTES`, `ONE_HOUR`. | 모든 타입에 대해 `FIVE_MINUTES` |
| `messageTypeMinContentLength` | 메시지 타입을 캐싱하기 위해 필요한 최소 콘텐츠 길이입니다. | `1` |
| `contentLengthFunction` | 콘텐츠 길이를 계산하기 위한 커스텀 함수입니다(예: 토큰 카운팅). | `String::length` |
| `multiBlockSystemCaching` | `true`일 경우, 각 시스템 메시지가 별도의 캐시 가능 블록이 되며, 끝에서 두 번째 블록에 캐시 제어가 적용됩니다(정적 접두사 패턴). `false`일 경우, 모든 시스템 메시지가 하나의 블록으로 병합됩니다. | `false` |
| `cacheToolResults` | `true`일 경우, 요청의 마지막 도구 결과 메시지에 캐시 브레이크포인트를 배치하여 여러 도구 호출 라운드에 걸쳐 도구 출력이 캐싱되도록 합니다. `CONVERSATION_HISTORY` 전략과 함께 적용됩니다. | `false` |

## 도구 결과 캐싱 {#_caching_tool_results}

한 턴(turn)에서 도구 호출이 트리거되면, 각 라운드마다 어시스턴트의 `tool_use` 메시지와 사용자의 `tool_result` 메시지가 추가되고, 늘어난 히스토리가 매 라운드마다 Anthropic으로 다시 전송됩니다.
기본적으로 `CONVERSATION_HISTORY` 브레이크포인트는 마지막 사용자 메시지에 위치하므로, 그 뒤에 추가되는 도구 결과는 모든 브레이크포인트 범위 밖에 위치하게 되어 매 라운드마다 캐싱되지 않은 입력으로 비용이 청구됩니다.
도구 출력이 클 경우 이는 낭비가 됩니다.

`cacheToolResults`를 활성화하여 요청의 마지막 도구 결과 블록에 브레이크포인트를 배치할 수 있습니다.
다음 라운드에서 Anthropic은 이전 라운드의 도구 결과를 다시 처리하는 대신 캐시에서 읽어옵니다.

```java
var cacheOptions = AnthropicCacheOptions.builder()
    .strategy(AnthropicCacheStrategy.CONVERSATION_HISTORY)
    .cacheToolResults(true)
    .build();
```

브레이크포인트는 매 라운드마다 최신 도구 결과로 이동하므로, 가장 최신 결과가 기록되는 동안 이전 라운드의 도구 출력은 캐시에서 읽어옵니다.
이 방식은 추가로 1개의 캐시 브레이크포인트를 사용하며(Anthropic은 요청당 최대 4개 허용), `CONVERSATION_HISTORY` 환경에서 도구, 시스템 및 마지막 사용자 브레이크포인트를 위한 자리를 남겨둡니다.
인용 문서도 함께 존재하는 경우 5개의 브레이크포인트가 4개의 슬롯을 두고 경쟁하게 되어 도구 정의 브레이크포인트가 제외됩니다.
도구 정의는 요청에서 시스템 프롬프트보다 앞에 위치하며 시스템 브레이크포인트의 범위에 포함되므로, 이는 캐싱에 영향을 주지 않습니다.
TTL 및 최소 콘텐츠 길이는 `messageTypeTtl(MessageType.TOOL, …)` 및 `messageTypeMinContentLength(MessageType.TOOL, …)`를 통해 구성할 수 있습니다.

## 멀티 블록 시스템 캐싱 {#_multi_block_system_caching}

정적 시스템 프롬프트와 동적 지시사항이 모두 있는 경우, 멀티 블록 시스템 캐싱을 사용하여 정적 부분만 캐싱할 수 있습니다.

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
            .model("claude-sonnet-4-6")
            .cacheOptions(cacheOptions)
            .build()));
```

## Spring Boot 구성 {#_spring_boot_configuration}

`application.properties` 또는 `application.yml`을 통해 프롬프트 캐싱을 구성할 수 있습니다.

```properties
spring.ai.anthropic.chat.cache-options.strategy=SYSTEM_AND_TOOLS
spring.ai.anthropic.chat.cache-options.multi-block-system-caching=true
```

## 캐시 토큰 사용량 확인 {#_accessing_cache_token_usage}

캐시 토큰 메트릭은 네이티브 SDK `Usage` 객체를 통해 확인할 수 있습니다.

```java
ChatResponse response = chatModel.call(prompt);

com.anthropic.models.messages.Usage sdkUsage =
    (com.anthropic.models.messages.Usage) response.getMetadata().getUsage().getNativeUsage();
long cacheCreation = sdkUsage.cacheCreationInputTokens().orElse(0L);
long cacheRead = sdkUsage.cacheReadInputTokens().orElse(0L);

System.out.println("Cache creation tokens: " + cacheCreation);
System.out.println("Cache read tokens: " + cacheRead);
```

첫 번째 요청에서는 `cacheCreationInputTokens` 값이 0이 아니며(캐시에 기록된 토큰),
동일한 캐시 접두사를 가진 후속 요청에서는 `cacheReadInputTokens` 값이 0이 아닙니다(할인된 비용으로 캐시에서 읽어온 토큰).

## 대화 히스토리 캐싱 {#_conversation_history_caching}

`CONVERSATION_HISTORY` 전략은 시스템 메시지, 도구 정의, 마지막 사용자 메시지를 포함한 전체 대화 컨텍스트를 캐싱합니다.
이는 늘어나는 컨텍스트를 매 요청마다 다시 처리해야 하는 멀티 턴(multi-turn) 대화에서 유용합니다.

```java
var cacheOptions = AnthropicCacheOptions.builder()
    .strategy(AnthropicCacheStrategy.CONVERSATION_HISTORY)
    .build();

var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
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