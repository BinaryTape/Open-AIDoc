# MCP 2026-07-28 ("Modern") 서버

MCP 서버 Boot 스타터는 [2026-07-28 MCP 사양 개정판](https://modelcontextprotocol.io/specification/2026-07-28)을 구현하는 서버를 통해 도구, 리소스, 프롬프트 및 완성(completion)을 노출할 수 있습니다.
이 개정판은 프로토콜을 재설계한 것입니다:

- **무상태(stateless)**입니다.
  초기화 핸드셰이크나 세션이 존재하지 않습니다.
  모든 요청은 `_meta` 블록에 프로토콜 버전과 클라이언트 역량(capabilities)을 포함하며, 클라이언트는 `server/discover`를 통해 서버가 제공하는 기능을 파악합니다.
- **POST 전용**입니다.
  요청은 JSON 문서로 응답되거나, 핸들러가 결과 반환 전에 진행 알림(progress notification)을 전달하는 경우 수명이 짧은 `text/event-stream`으로 응답됩니다.
- 서버 시작 입력(유도(elicitation), 샘플링(sampling), 루트(roots))은 **다중 왕복 요청(multi round-trip request, MRTR)**으로 처리됩니다.
  핸들러는 `InputRequiredResult`로 응답하고, 클라이언트는 수집된 `inputResponses`와 서버의 봉인된 `requestState`를 포함하여 동일한 호출을 재시도합니다.
- 목록 변경 및 리소스 업데이트 알림은 전용 `subscriptions/listen` 스트림을 통해 전달됩니다.
- Ping 및 호출 내 유도나 샘플링은 더 이상 존재하지 않습니다.
- 로깅은 지원 중단(deprecated)되었으며 요청 단위로 처리됩니다. 서버는 클라이언트가 로그를 요청한 스트림에서만 로그 메시지를 전송할 수 있습니다. 자세한 내용은 [마이그레이션 참고 사항](#_migration_notes)을 참조하세요.

Modern 서버는 `spring.ai.mcp.server.protocol=MODERN`으로 선택하며 WebMVC, WebFlux, STDIO에서 사용할 수 있습니다.
다른 프로토콜에서 사용하는 것과 동일한 어노테이션 기반 빈과 `ToolCallback`이 변경 없이 그대로 제공됩니다.

::: info
Modern 서버를 사용하려면 MCP Java SDK `2.2.0` 이상 버전이 필요합니다.
두 가지 API 유형이 모두 지원됩니다. `spring.ai.mcp.server.type=SYNC`(기본값)는 블로킹 핸들러 메서드를 제공하고, `type=ASYNC`는 리액티브 메서드를 제공합니다. 자세한 내용은 [비동기 API 유형](#_the_asynchronous_api_type)을 참조하세요.
:::

## WebMVC 서버 {#_webmvc_server}

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server-webmvc</artifactId>
</dependency>
```

```yaml
spring:
  ai:
    mcp:
      server:
        protocol: MODERN
        modern:
          mcp-endpoint: /mcp
```

## WebFlux 서버 {#_webflux_server}

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server-webflux</artifactId>
</dependency>
```

```yaml
spring:
  ai:
    mcp:
      server:
        protocol: MODERN
```

## STDIO 서버 {#_stdio_server}

```yaml
spring:
  ai:
    mcp:
      server:
        protocol: MODERN
        stdio: true
```

서버는 애플리케이션의 표준 입력이 열려 있는 동안 서비스를 제공합니다.
클라이언트가 연결을 닫거나 종료되어 입력이 끝나면 서버는 서비스를 중지하며, 웹 서버나 `spring.main.keep-alive=true`와 같이 애플리케이션을 유지하는 다른 요소가 없다면 애플리케이션이 종료됩니다.

## 구성 속성 {#_configuration_properties}

공통 속성(`spring.ai.mcp.server.name`, `version`, `instructions`, `type`, `capabilities.**`, `tool-callback-converter`, `tool-response-mime-type`)과 MCP 어노테이션 스캐너 속성은 다른 프로토콜과 동일하게 적용됩니다.
`spring.ai.mcp.server.type`은 프로그래밍 모델을 선택합니다. `SYNC`(기본값)는 `McpSync**` 프리미티브와 인메모리 저장소를 등록하고, `ASYNC`는 이에 대응하는 `McpAsync*`를 등록합니다.

`spring.ai.mcp.server.tool-callback-converter=false`는 `ToolCallback` 빈이 MCP 도구로 노출되지 않도록 차단합니다.
어노테이션 스캐너 속성인 `spring.ai.mcp.server.annotation-scanner.enabled`로 제어되는 `@McpTool`, `@McpResource`, `@McpPrompt`, `@McpComplete` 메서드에는 영향을 주지 않습니다.
`spring.ai.mcp.server.expose-mcp-client-tools=true`는 애플리케이션 MCP 클라이언트의 도구를 다시 노출합니다. Modern 클라이언트 연결의 경우 먼저 [재노출된 도구에 대한 경고](../client/modern.md#mcp-modern-re-exposed-tools)를 확인하세요.
다음 속성들은 Modern 서버에만 적용됩니다.
`mcp-endpoint`, `keep-alive-interval`, `max-request-size`는 STDIO가 아닌 WebMVC 및 WebFlux 트랜스포트에만 적용됩니다.

| 속성 | 설명 | 기본값 |
| --- | --- | --- |
| `spring.ai.mcp.server.modern.mcp-endpoint` | 서버가 수신 대기하는 HTTP 엔드포인트 (POST 전용). | `/mcp` |
| `spring.ai.mcp.server.modern.supported-versions` | `_meta`에서 수락되고 `server/discover`에서 광고되는 프로토콜 버전. | `2026-07-28` |
| `spring.ai.mcp.server.modern.discover-ttl` | 클라이언트가 `server/discover` 결과를 캐시할 수 있는 시간. 0이면 캐싱을 비활성화합니다. | `0` |
| `spring.ai.mcp.server.modern.discover-cache-scope` | 캐시된 `server/discover` 결과를 재사용할 수 있는 범위: `PRIVATE` 또는 `PUBLIC`. | `PRIVATE` |
| `spring.ai.mcp.server.modern.list-ttl` | 클라이언트가 `tools/list`, `prompts/list`, `resources/list`, `resources/templates/list` 결과를 캐시할 수 있는 시간. | `0` |
| `spring.ai.mcp.server.modern.list-cache-scope` | 캐시된 목록 결과를 재사용할 수 있는 범위. | `PRIVATE` |
| `spring.ai.mcp.server.modern.page-size` | 인메모리 저장소에서 제공하는 목록 페이지당 최대 항목 수. 설정하지 않으면 모든 항목을 한 페이지로 반환합니다. | 미설정 |
| `spring.ai.mcp.server.modern.keep-alive-interval` | 스트리밍 응답의 keep-alive 코멘트 전송 간격. 0이면 keep-alive를 비활성화합니다. | `30s` |
| `spring.ai.mcp.server.modern.max-request-size` | 허용되는 최대 요청 본문 크기. | `16MB` |
| `spring.ai.mcp.server.modern.request-state-secret` | 다중 왕복 `requestState`를 봉인하는 데 사용되는 시크릿(최소 32바이트). 로드 밸런서 뒤에 있는 모든 인스턴스에 동일한 값을 설정해야 합니다. 설정하지 않으면 인스턴스별 무작위 키가 사용되므로 재시도 요청이 동일한 인스턴스로 전달되어야 합니다. | - |
| `spring.ai.mcp.server.modern.request-state-ttl` | 봉인된 `requestState`의 유효 기간. | `10m` (SDK 기본값) |
| `spring.ai.mcp.server.modern.subscriptions` | `subscriptions/listen` 제공 여부. | `true` |
| `spring.ai.mcp.server.modern.resource-subscribe` | 서버가 리소스별 구독(`resources.subscribe`)을 광고할지 여부. | `false` |

## 프로그래밍 모델 {#_programming_model}

### 도구, 리소스, 프롬프트 및 완성 {#_tools_resources_prompts_and_completions}

`@McpTool`, `@McpResource`, `@McpPrompt`, `@McpComplete` 메서드가 포함된 빈과 `ToolCallback`, `ToolCallbackProvider` 빈은 무상태 서버에서와 동일한 방식으로 노출됩니다.
메서드는 원래의 반환 타입을 유지합니다.
레거시 `McpSchema` 클래스로 타입이 지정된 결과는 나가는 과정에서 Modern 스키마로 변환되므로, 하나의 빈 세트로 두 서버 세대를 모두 지원할 수 있습니다.

이 변환은 호환성을 위한 최소 기준일 뿐 최대 한도가 아닙니다.
모든 프리미티브는 Modern 타입을 직접 전달받을 수도 있으며, 이 경우 변환 없이 그대로 통과됩니다:

| 프리미티브 | Modern 매개변수 | Modern 반환 타입 |
| --- | --- | --- |
| `@McpTool` | `McpModernRequestContext`, `McpRequestContext`, `McpSyncNotifier`, `CallToolRequest` | `CallToolOutcome` (`CallToolResult` 또는 `InputRequiredResult`) |
| `@McpResource` | `McpModernRequestContext`, `McpRequestContext`, `McpSyncNotifier`, `ReadResourceRequest` | `ReadResourceOutcome` (`ttlMs` 및 `cacheScope`를 포함한 `ReadResourceResult`, 또는 `InputRequiredResult`) |
| `@McpPrompt` | `McpModernRequestContext`, `McpRequestContext`, `McpSyncNotifier`, `GetPromptRequest` | `GetPromptOutcome` (`GetPromptResult` 또는 `InputRequiredResult`) |
| `@McpComplete` | `McpModernRequestContext`, `McpRequestContext`, `CompleteRequest` | `CompleteResult` |

`type=ASYNC`의 경우 알림자는 `McpAsyncNotifier`이며 모든 반환 타입은 `Mono`로 래핑될 수 있습니다. 자세한 내용은 [비동기 API 유형](#_the_asynchronous_api_type)을 참조하세요.

레거시와 호환되는 기능이 없는 경우 Modern 타입을 사용하세요. 예를 들어 모든 프리미티브에서의 다중 왕복 요청이나 리소스 읽기 시의 응답별 캐시 힌트 등이 해당합니다.

캐시 힌트가 정적인 리소스의 경우 어노테이션에 직접 설정하세요.
`ttlMs`(기본값 `0`, 캐시 불가) 및 `cacheScope`(기본값 `PRIVATE`)는 콜백이 변환하는 모든 레거시 반환 값에 적용됩니다.
Modern `ReadResourceResult`를 반환하는 메서드는 자체적으로 구성한 힌트를 유지합니다.
레거시 서버에서는 시작 시 경고와 함께 이러한 속성이 무시됩니다.

```java
@McpResource(uri = "catalog://products", ttlMs = 60_000, cacheScope = CacheScope.PUBLIC)
public String products() {
    return catalog.asJson();
}
```

```java
@McpResource(uri = "catalog://products", name = "products", description = "Product catalog")
public ReadResourceResult products(String uri) {
    return ReadResourceResult.builder(List.of(TextResourceContents.builder(uri, loadCatalog()).build()))
        .ttlMs(60_000)
        .cacheScope(CacheScope.PUBLIC)
        .build();
}
```

세션 기반 서버의 양방향 매개변수(`McpSyncServerExchange`, `McpSyncRequestContext`)는 콜백할 세션이 존재하지 않으므로 사용할 수 없습니다.
이를 선언한 메서드는 경고와 함께 건너뜁니다.

### 요청 컨텍스트 {#_request_context}

도구, 리소스, 프롬프트 또는 완성 메서드는 `McpModernRequestContext` 매개변수를 선언할 수 있습니다.
이를 통해 프로토콜 버전, 클라이언트 역량 및 정보, 요청의 `_meta`, 진행 토큰(progress token), 트랜스포트 컨텍스트, 다중 왕복 필드에 접근할 수 있습니다.
내부에서 블로킹되는 작업이 없으므로 동일한 타입이 동기 및 비동기 메서드에 모두 사용됩니다. 동기 메서드는 `McpModernRequestContext`의 별칭인 `McpModernSyncRequestContext`를 대신 선언할 수도 있습니다.
컨텍스트를 선언하더라도 응답 형태는 변경되지 않으며, 메서드는 여전히 일반 JSON 결과로 응답합니다.

### 진행 상황 및 스트리밍 응답 {#_progress_and_streaming_responses}

Modern 프로토콜에서는 핸들러가 단일 결과 응답인지, 또는 결과로 끝나는 알림 스트림인지 응답 형태를 직접 선택하며, 서버가 임의로 이를 변환하지 않습니다.
어노테이션이 달린 메서드는 시그니처를 통해 동일한 선택을 합니다. SDK의 `McpSyncNotifier` 매개변수를 선언한 도구, 리소스 또는 프롬프트 메서드는 스트리밍 응답(`text/event-stream`)으로 제공되며, 전송된 알림은 결과보다 먼저 클라이언트에 도달합니다.
해당 매개변수가 없는 메서드는 다른 매개변수 선언과 상관없이 일반 결과로 반환됩니다.
완성 메서드는 항상 일반 결과이며 알림자를 선언할 수 없습니다.

```java
@McpTool(name = "index", description = "Indexes the given paths")
public String index(McpSyncNotifier notifier, @McpToolParam(description = "paths") List<String> paths) {
    for (int i = 0; i < paths.size(); i++) {
        notifier.progress(i + 1, (double) paths.size(), paths.get(i));
        index(paths.get(i));
    }
    return "Indexed " + paths.size() + " paths";
}
```

::: info
응답 형태는 요청이 아닌 메서드 시그니처에 의해 결정됩니다. 알림자를 선언한 메서드는 `McpSyncResponse.streaming`을 반환하는 SDK 핸들러와 마찬가지로 모든 호출에서 `text/event-stream`으로 응답합니다.
진행 알림은 요청의 `_meta`에 `progressToken`이 포함되어 있을 때만 전달됩니다. `McpModernRequestContext.progressToken()`을 통해 전달 여부를 확인할 수 있으며, 토큰이 없으면 스트림에는 결과만 전달됩니다.
알림자는 메서드가 실제로 진행 상황을 보고할 때만 선언하세요.
:::

### 다중 왕복 요청 {#_multi_round_trip_requests}

클라이언트에게 입력을 요청하려면 도구, 리소스 또는 프롬프트 메서드에서 `InputRequiredResult`를 반환합니다.
클라이언트는 응답 값과 함께 호출을 재시도하며, 이 값은 컨텍스트의 `inputResponses()` 및 `inputResponse(key, type)`를 통해 노출됩니다. 후자는 클라이언트가 응답하기 전 첫 번째 호출에서는 `null`을 반환합니다.
첨부된 `requestState`는 서버에 의해 봉인되고 재시도 시 검증되므로 변조될 수 없습니다.

```java
@McpTool(name = "book", description = "Books a table")
public CallToolOutcome book(McpModernRequestContext ctx, @McpToolParam(description = "guests") int guests) {
    ElicitResult confirmation = ctx.inputResponse("confirm", ElicitResult.class);
    if (confirmation == null) {
        return InputRequiredResult.builder()
            .elicit("confirm", ElicitFormRequest.builder("Book a table for " + guests + "?",
                    Map.of("type", "object", "properties", Map.of("ok", Map.of("type", "boolean")))).build())
            .requestState("guests=" + guests)
            .build();
    }
    boolean booked = confirmation.action() == ElicitResult.Action.ACCEPT
            && Boolean.TRUE.equals(confirmation.content().get("ok"));
    return CallToolResult.builder().addContent(TextContent.builder(booked ? "Booked" : "Not booked").build()).build();
}
```

유도(elicitation)에 대한 응답은 `ElicitResult`이므로 메서드는 작업을 수행하기 전에 해당 액션을 확인해야 합니다. 사용자가 요청을 거부하거나 취소할 수도 있기 때문입니다.

원시 필드만 필요한 메서드는 컨텍스트 대신 Modern 요청 타입(`CallToolRequest`, `ReadResourceRequest`, `GetPromptRequest`)을 선언할 수 있습니다.

### 필수 클라이언트 역량 {#_required_client_capabilities}

Modern 클라이언트는 모든 요청에서 역량을 선언하며, 서버는 요청에 명시된 역량에 해당하는 입력만 요청할 수 있습니다.
메서드 실행에 필수적인 역량은 `@McpTool`, `@McpResource`, `@McpPrompt`의 `requiredCapabilities`에 선언합니다:

```java
@McpTool(name = "summarize", description = "Asks the client's model for a summary",
        requiredCapabilities = McpClientCapability.SAMPLING)
public CallToolOutcome summarize(McpModernRequestContext ctx) {
    ...
}
```

서버는 메서드 실행 전에 해당 속성을 확인하고, 필요한 역량이 하나라도 누락된 요청에 대해 누락된 목록과 함께 JSON-RPC 에러 `-32021 Missing required client capability`로 응답합니다.
메서드는 실행되지 않으며, `McpSyncNotifier`를 선언한 메서드라도 스트림을 열지 않습니다.

메서드 동작에 필수가 아닌 입력은 속성에 추가할 필요가 없습니다. `ctx.clientCapabilities()`에 선언되어 있을 때만(예: `supportsSampling()`) 입력을 요청하고, 그렇지 않은 경우 대체 처리를 수행하세요.

선언되지 않은 역량을 요구하는 `InputRequiredResult`를 반환하는 메서드는 메서드가 실행된 후에 `-32021` 응답을 반환합니다.
메서드에서 이 상황이 처음 발생하면 해당 속성 사용을 권장하는 경고가 기록됩니다.
`requiredCapabilities`를 선언했으나 `InputRequiredResult`를 전달할 수 없는 타입을 반환하는 메서드는 시작 시 경고가 보고됩니다.
이 속성은 루트, 샘플링, 폼 및 URL 유도를 다룹니다. `experimental`이나 확장 역량에 의존하는 메서드는 SDK `ClientCapabilities`를 사용하여 프로그래밍 방식으로 등록해야 합니다.
레거시 서버는 리소스 캐시 힌트와 마찬가지로 이 속성을 경고와 함께 무시합니다.

### 비동기 API 유형 {#_the_asynchronous_api_type}

`spring.ai.mcp.server.type=ASYNC`는 어노테이션이 달린 메서드, 저장소, `ToolCallback` 어댑터를 리액티브 버전으로 전환합니다.
메서드는 동기 모델이 수용하는 모든 반환 타입(Modern 또는 레거시)에 대해 `Mono`, `CompletableFuture`, `CompletionStage`, 또는 `Publisher`를 반환할 수 있습니다.

MCP 요청에는 하나의 결과만 허용되며, 스트림에도 동일한 규칙이 적용됩니다.
`Flux`를 반환하도록 선언된 메서드는 시작 시 거부됩니다. 대신 `Mono<List<String>>`이나 `Mono<CompleteResult>`와 같이 결과의 `Mono`를 반환하세요.
`Publisher` 또는 `Object`를 반환하도록 선언된 메서드는 반환하는 값으로부터 확인되므로, 둘 중 하나 뒤에 위치한 `Mono`는 단일 값이 되고, 둘 이상의 요소를 방출하는 퍼블리셔는 요소를 누락시키는 대신 호출을 실패 처리합니다.
도구는 실패를 에러 결과로 보고하고, 리소스, 프롬프트, 완성은 `-32603`으로 응답합니다.

메서드는 SDK `McpAsyncNotifier`를 선언하여 진행 상황을 전달할 수 있으며, 이 알림자의 메서드는 `Mono<Void>`를 반환합니다. `McpSyncNotifier`와 마찬가지로 이 매개변수 하나만으로도 응답이 스트림으로 변환됩니다.
요청 컨텍스트는 동일한 `McpModernRequestContext`를 사용합니다.

```java
@McpTool(name = "index", description = "Indexes the given paths")
public Mono<String> index(McpAsyncNotifier notifier, @McpToolParam(description = "paths") List<String> paths) {
    return Flux.range(0, paths.size())
        .concatMap(i -> notifier.progress(i + 1, (double) paths.size(), paths.get(i)).then(index(paths.get(i))))
        .then(Mono.just("Indexed " + paths.size() + " paths"));
}
```

비동기 서버에서도 일반 블로킹 반환 타입을 사용할 수 있습니다.
이 경우 메서드는 `McpModernAsyncUtils.fromBlocking`을 통해 실행됩니다. 요청이 블로킹 방식으로 처리될 때는 호출 스레드(WebMVC 트랜스포트)에서 실행되고, 그 외의 경우에는 Reactor의 `boundedElastic` 스케줄러에서 실행되므로 WebFlux 이벤트 루프가 절대 블로킹되지 않습니다.
`ToolCallback` 빈도 동일한 방식으로 래핑됩니다.
반면 동기 서버는 비동기 반환 타입(`Mono`, `Flux`, 기타 `Publisher`, 또는 `CompletionStage`)을 가진 메서드를 경고와 함께 건너뜁니다.
다른 프로그래밍 모델의 알림자를 선언한 메서드 역시 경고와 함께 건너뛰며, 콜백이 직접 빌드될 때 거부됩니다.

비동기 서버는 비동기 저장소인 `McpAsyncToolRepository`, `McpAsyncResourceRepository`, `McpAsyncPromptRepository`를 통해 동일한 프리미티브를 제공합니다. 이 저장소들은 기본적으로 `InMemoryAsyncToolRepository`, `InMemoryAsyncResourceRepository`, `InMemoryAsyncPromptRepository`를 기반으로 동작하며, 아래에 설명된 `McpAsyncTool`, `AsyncResourceRegistration`, `AsyncResourceTemplateRegistration`, `McpAsyncPrompt` 목록 빈을 통해 공급받습니다.
type 속성은 이러한 기본값만 선택합니다. 두 유형의 저장소 빈 모두 두 타입 어디에서나 제공될 수 있으므로, `type=SYNC` 애플리케이션에서도 넌블로킹 저장소로부터 단일 프리미티브를 제공할 수 있습니다.
동일한 프리미티브에 대해 동기 및 비동기 저장소 빈이 모두 존재하면 시작 시 애플리케이션이 실패합니다.
저장소는 자신과 동일한 유형의 목록 빈만 읽습니다. 인메모리 저장소가 프리미티브를 제공할 때 다른 타입의 목록 빈(예: `type=ASYNC`에서의 `List<McpSyncTool>`)이 있으면 시작 시 애플리케이션이 실패합니다.
반면 애플리케이션이 정의한 다른 유형의 저장소가 존재하는 경우(예: `type=ASYNC`에서 어노테이션이 달린 메서드와 함께 `McpSyncToolRepository` 빈이 존재하는 경우), 해당 저장소가 의도적으로 자체 카탈로그를 제공할 수 있으므로 서버는 경고를 기록하고 정상 시작됩니다.

::: info
트랜스포트는 두 타입 모두 동일합니다.
WebFlux 트랜스포트는 `type=ASYNC`에서 종단 간 넌블로킹으로 작동합니다. WebMVC 트랜스포트는 동기 핸들러와 마찬가지로 컨테이너 스레드에서 구독하고 결과를 기다리므로, 여기서는 `McpRequestContext.isBlocking()`이 `true`가 됩니다.
:::

### 런타임 변경 및 구독 {#_runtime_changes_and_subscriptions}

각 프리미티브는 SDK 저장소 빈인 `McpSyncToolRepository`, `McpSyncResourceRepository`, `McpSyncPromptRepository`에 의해 제공됩니다.
저장소는 정의 목록을 나열하고 핸들러와 함께 정의를 조회합니다. `McpSyncTool`, `McpSyncPrompt`, `McpSyncResource`는 정의와 핸들러를 묶은 SDK의 쌍이며, 서버는 요청을 검증하고 자체적으로 핸들러에 디스패치합니다.
해당 타입의 빈을 직접 정의하지 않는 한, 자동 구성은 프리미티브별 인메모리 저장소(`InMemorySyncToolRepository`, `InMemorySyncResourceRepository`, `InMemorySyncPromptRepository`)와 `subscriptions/listen`을 지원하는 `McpChangeFeed`를 등록합니다.
런타임에 프리미티브를 추가하거나 제거하려면 인메모리 저장소를 주입하세요. 일치하는 목록 변경 알림이 수신 대기 중인 클라이언트에 브로드캐스트됩니다.
리소스 변경 사항을 구독자에게 알리려면 `InMemorySyncResourceRepository.resourceUpdated(uri)`를 호출하세요.
`type=ASYNC`의 경우 인메모리 저장소는 `InMemoryAsyncToolRepository`, `InMemoryAsyncResourceRepository`, `InMemoryAsyncPromptRepository`이며, 동일한 `add`, `remove`, `resourceUpdated(uri)` 메서드를 제공합니다.

#### 프리미티브 목록 빈 {#_the_primitive_list_beans}

어노테이션이 달린 메서드와 `ToolCallback` 빈은 서버에 직접 전달되지 않습니다.
자동 구성은 이들을 SDK 프리미티브 타입의 목록 빈으로 발행하며, 인메모리 저장소는 이러한 목록을 바탕으로 빌드됩니다.
이 목록들은 스캐닝 영역과 저장소 영역 사이의 계약 역할을 합니다. 직접 정의한 저장소도 [호출자별 필터링](#_filtering_per_caller)의 래퍼처럼 동일한 목록을 기반으로 빌드할 수 있으며, 직접 정의한 목록 빈은 인메모리 저장소에 병합됩니다.

| 빈 타입 | 생성 출처 | 소비 주체 |
| --- | --- | --- |
| `List<McpSyncTool>` | `@McpTool` 메서드(빈 `modernTools`), `ToolCallback` 및 `ToolCallbackProvider` 빈(빈 `modernSyncTools`) | `InMemorySyncToolRepository` |
| `List<SyncResourceRegistration>` | 일반 URI를 가진 `@McpResource` 메서드(빈 `modernResources`) | `InMemorySyncResourceRepository` |
| `List<SyncResourceTemplateRegistration>` | URI 템플릿을 가진 `@McpResource` 메서드(빈 `modernResourceTemplates`) | `InMemorySyncResourceRepository` |
| `List<McpSyncPrompt>` | `@McpPrompt` 메서드(빈 `modernPrompts`) | `InMemorySyncPromptRepository` |

`SyncResourceRegistration` 및 `SyncResourceTemplateRegistration`은 리소스 또는 템플릿 정의를 자체 정의가 없는 `McpSyncResource`와 연결합니다.
`type=ASYNC`에서도 비동기 쌍을 통해 동일한 계약이 유지됩니다. `List<McpAsyncTool>`(빈 `modernAsyncTools` 및 `modernAsyncToolCallbacks`), `List<AsyncResourceRegistration>`(`modernAsyncResources`), `List<AsyncResourceTemplateRegistration>`(`modernAsyncResourceTemplates`), `List<McpAsyncPrompt>`(`modernAsyncPrompts`)가 `InMemoryAsync*Repository` 빈에 의해 소비됩니다.
각 목록 타입의 빈이 여러 개 존재할 수 있으므로 아래 예제와 같이 `ObjectProvider<List<McpSyncTool>>`로 주입받아 평탄화(flatten)하여 사용하세요.

```java
@Autowired InMemorySyncToolRepository tools;

void addLater() {
    tools.add(McpSyncTool.of(
        Tool.builder("late", Map.of("type", "object")).description("Added at runtime").build(),
        (ctx, request) -> McpSyncResponse.result(
            CallToolResult.builder().addContent(TextContent.builder("late").build()).build())));
}
```

#### 완성 {#_completions}

완성은 자체 목록 빈이나 저장소를 가지지 않습니다.
완성 핸들러는 자신이 완성하는 프롬프트나 리소스 템플릿과 함께 전달되며, 프롬프트 및 리소스 저장소가 이를 통해 `completion/complete`를 제공합니다.
각 `@McpComplete` 메서드는 자신이 지정한 `@McpPrompt` 메서드 또는 `@McpResource` 템플릿에 연결되며, 해당하는 대상이 없으면 애플리케이션 시작에 실패합니다. 정적 리소스는 변수가 없으므로 해당 URI를 지정해도 실패합니다.
완성의 프롬프트 또는 템플릿 메서드를 건너뛰는 경우(예: `type=SYNC`에서 비동기 반환 타입을 가진 메서드) 완성 메서드 역시 경고와 함께 건너뜁니다.
하나의 메서드가 프롬프트나 템플릿의 모든 인수를 완성하며, `CompleteRequest.argument().name()`을 통해 인수를 읽습니다.

코드에서 정의된 프롬프트나 템플릿은 `McpSyncPrompt` 또는 `SyncResourceTemplateRegistration`(및 이들의 비동기 버전)의 `withCompletionHandler`를 통해 핸들러를 전달받습니다:

```java
@Bean
List<SyncResourceTemplateRegistration> cityResources() {
    return List.of(SyncResourceTemplateRegistration
        .of(ResourceTemplate.builder("weather://{city}", "weather").build(), this::readWeather)
        .withCompletionHandler((ctx, request) -> CompleteResult.of(
            new CompleteResult.Completion(cities.startingWith(request.argument().value())))));
}
```

서버는 알 수 없는 프롬프트나 템플릿, 그리고 프롬프트나 템플릿에 선언되지 않은 인수에 대해 `-32602`로 응답하며, 핸들러가 없는 프롬프트나 템플릿에 대해서는 아무런 값도 반환하지 않습니다.
`spring.ai.mcp.server.capabilities.completion=false`는 인메모리 프롬프트 및 리소스 저장소를 `completionSupported(false)`로 빌드하므로, 서버는 `completions`를 광고하지도 않고 `completion/complete`에 응답하지도 않습니다.

::: info
Spring AI 2.1.0-RC2 방식대로 완성을 등록하는 애플리케이션의 경우 [업그레이드 참고 사항](../../upgrading/spring-ai-2-1.md#upgrading-modern-mcp-completions)을 참조하세요.
:::

#### 호출자별 필터링 {#_filtering_per_caller}

어노테이션 기반 카탈로그를 포기하지 않고 각 호출자에게 서로 다른 하위 집합을 보여주려면, 자동 구성이 사용하는 것과 동일한 목록 빈으로부터 인메모리 저장소를 빌드하고 이를 감싸는 자체 저장소 빈을 정의하세요.
`McpSyncToolRepository` 빈이 존재하므로 자동 구성된 인메모리 저장소는 등록을 철회(back off)합니다.
`list`를 필터링하고 `find`에서 `null`을 반환하는 래퍼는 프리미티브를 완전히 숨깁니다. 해당 프리미티브는 목록에 나타나지 않으며, 호출, 읽기, 가져오기 시 존재하지 않는 프리미티브와 마찬가지로 `Unknown tool`, `Unknown resource`, 또는 `Unknown prompt`(`-32602`)로 응답합니다.
래퍼가 `McpRequestContext`를 통해 받는 트랜스포트 컨텍스트는 `McpTransportContextExtractor<ServerRequest>` 빈이 채워주지 않는 한 비어 있습니다([서버 및 트랜스포트 커스터마이징](#_customizing_the_server_and_the_transport) 참조).
아래 예제는 `McpTransportContexts.header(ctx, name)`을 통해 `X-Role`을 읽으므로 해당 헤더를 복사하는 추출기가 필요합니다:

```java
@Bean
McpTransportContextExtractor<ServerRequest> roleHeaderExtractor() {
    return request -> McpTransportContexts.fromHeaders(List.of("X-Role"), request.headers().asHttpHeaders()::get);
}
```

헤더는 이를 설정한 주체의 신뢰도에만 의존합니다. 클라이언트는 원하는 어떤 `X-Role`이든 보낼 수 있으므로, 이와 같은 필터는 호출자를 인증한 후 헤더를 덮어쓰는 게이트웨이나 보안 필터 뒤에 배치해야 합니다.

```java
@Bean
McpSyncToolRepository toolRepository(ObjectProvider<List<McpSyncTool>> tools, McpChangeFeed changes) {
    McpSyncToolRepository inMemory = InMemorySyncToolRepository.builder()
        .tools(tools.stream().flatMap(List::stream).toList())
        .changeBroadcaster(changes)
        .build();
    return new McpSyncToolRepository() {

        @Override
        public ToolsPage list(McpRequestContext ctx, String cursor) {
            ToolsPage page = inMemory.list(ctx, cursor);
            List<Tool> allowed = page.tools().stream().filter(tool -> allowed(ctx, tool)).toList();
            return new ToolsPage(allowed, page.nextCursor(), page.ttlMs(), CacheScope.PRIVATE);
        }

        @Override
        public McpSyncTool find(McpRequestContext ctx, String name) {
            McpSyncTool tool = inMemory.find(ctx, name);
            return tool != null && allowed(ctx, tool.definition()) ? tool : null;
        }

        private boolean allowed(McpRequestContext ctx, Tool tool) {
            return "admin".equals(McpTransportContexts.header(ctx, "x-role")) || !tool.name().startsWith("admin_");
        }
    };
}
```

`ObjectProvider`는 모든 `List<McpSyncTool>` 빈을 수집하므로 래퍼는 어노테이션 기반 도구와 `ToolCallback`을 동일하게 제공합니다.
호출자에 따라 달라지는 목록은 위의 예시처럼 공유 캐시가 특정 호출자의 뷰를 다른 호출자에게 제공하지 않도록 반드시 `cacheScope: private`으로 반환해야 합니다.
저장소가 페이징한 후 페이지를 필터링하는 래퍼는 페이지 크기보다 적은 항목을 반환할 수 있습니다. 페이징 전에 필터링하거나 `spring.ai.mcp.server.modern.page-size`를 설정하지 않고 모든 항목을 한 페이지로 제공하세요.
`subscriptions/listen`의 리소스 구독은 저장소를 조회하지 않고 SDK에서 직접 매칭되므로, 숨겨진 리소스의 업데이트 알림도 해당 URI를 구독한 클라이언트에 계속 도달합니다.
알림 역시 호출자별로 제한하려면 `McpServerCustomizer<McpServer.Builder>`에서 `restrictSubscriptions(…)`를 사용하여 `SubscriptionRestriction`을 설정하세요.

::: warning
`supportsCompletion()`과 리소스 저장소의 `findTemplate`은 SDK 인터페이스의 기본 메서드이므로, 프롬프트나 리소스 래퍼에서 이를 위임하지 않으면 완성이 조용히 비활성화됩니다.
반대로 래퍼가 `find`에서 숨긴 프롬프트나 `findTemplate`에서 숨긴 템플릿은 완성에서도 숨겨집니다.
:::

#### 커스텀 저장소 {#_custom_repositories}

프리미티브를 자체 저장소(데이터베이스, 원격 카탈로그, 도구 게이트웨이)와 연동하려면 SDK 저장소 인터페이스를 구현하고 이를 빈으로 정의하세요.
이 인터페이스들은 `list`와 `find` 두 가지 메서드를 가집니다. 리소스 저장소는 `listTemplates`와 `supportsSubscribe`를 추가로 가지며, `find(ctx, uri)`는 나열된 리소스와 템플릿 일치 항목을 모두 처리합니다.
프롬프트 및 리소스 저장소는 `supportsCompletion()`이 `true`를 반환할 때만 `completion/complete`를 제공합니다.
프롬프트의 완성 핸들러는 `find`가 반환하는 `McpSyncPrompt`에서 가져오며, 리소스 템플릿의 완성 핸들러는 `findTemplate(ctx, uriTemplate)`이 반환하는 `McpSyncResourceTemplate`에서 가져옵니다.
`supportsCompletion()`과 `findTemplate`은 완성을 비활성화 상태로 두는 기본 메서드이므로, 프롬프트를 완성하는 프롬프트 저장소는 `supportsCompletion()`을 재정의해야 하고, 템플릿을 완성하는 리소스 저장소는 두 메서드를 모두 재정의해야 합니다.
해당 프리미티브의 인메모리 저장소는 등록을 철회하고 프리미티브 목록도 더 이상 수집되지 않으므로 작성한 저장소가 유일한 단일 소스(single source of truth)가 됩니다.
다른 프리미티브의 저장소는 영향을 받지 않습니다.
`null`로 남겨진 페이지의 목록 `ttlMs`와 `cacheScope`는 `spring.ai.mcp.server.modern.list-ttl`과 `list-cache-scope`의 설정을 따릅니다.

```java
@Component
public class CatalogToolRepository implements McpSyncToolRepository {

    private final ToolCatalog catalog;

    public CatalogToolRepository(ToolCatalog catalog) {
        this.catalog = catalog;
    }

    @Override
    public ToolsPage list(McpRequestContext ctx, String cursor) {
        ToolCatalog.Page page = catalog.page(tenant(ctx), cursor, 100);
        return new ToolsPage(page.tools(), page.nextCursor(), null, CacheScope.PRIVATE);
    }

    @Override
    public McpSyncTool find(McpRequestContext ctx, String name) {
        ToolCatalog.Entry entry = catalog.find(tenant(ctx), name);   // 호출 시 정의 + 핸들러 반환
        return entry != null ? McpSyncTool.of(entry.tool(), entry::call) : null;
    }

    private String tenant(McpRequestContext ctx) {
        return McpTransportContexts.header(ctx, "x-tenant");
    }
}
```

`McpSyncTool` 또는 `McpSyncPrompt`는 `requiredCapabilities` 속성의 프로그래밍 방식 대응물인 `of(definition, requiredCapabilities, handler)`를 사용하여 필수 클라이언트 역량을 선언할 수도 있습니다. 서버는 역량을 선언하지 않은 클라이언트에 대해 핸들러가 실행되기 전에 `-32021`로 응답합니다.
`McpSyncResource`는 `of(requiredCapabilities, handler)`로 이를 전달받으며, 등록된 리소스의 경우 `SyncResourceRegistration.of(resource, requiredCapabilities, handler)` 및 `SyncResourceTemplateRegistration.of(…)`도 동일하게 동작합니다.
비동기 SDK 인터페이스(`McpAsyncToolRepository`, `McpAsyncResourceRepository`, `McpAsyncPromptRepository`) 중 하나를 구현한 저장소도 두 `type` 모두에서 동일한 방식으로 제공됩니다. 이때 `list`와 `find`는 `Mono`를 반환하며 빈 `Mono`는 "찾을 수 없음"을 의미합니다.

### 서버 및 트랜스포트 커스터마이징 {#_customizing_the_server_and_the_transport}

- `McpServer.Builder`는 `McpServerCustomizer<McpServer.Builder>`를 사용하여 서버가 빌드되기 전에 커스터마이징할 수 있습니다.
  확장 기능을 추가하거나 요청 상태 코덱을 교체하는 데 사용하세요.
- 트랜스포트 빌더는 `McpServerCustomizer<WebMvcModernServerTransport.Builder>` 및 `McpServerCustomizer<WebFluxMcpTransport.Builder>`를 사용하여 커스터마이징할 수 있습니다.
- 일치하는 모든 커스터마이저 빈이 `@Order` 또는 `Ordered` 순서에 따라 적용됩니다.
- `RequestStateCodec` 빈은 속성에서 구성된 HMAC 코덱을 대체합니다.
- HTTP 트랜스포트는 기본적으로 SDK의 `DefaultServerTransportSecurityValidator`를 사용하여 모든 요청의 헤더를 검증합니다. 이는 어떤 오리진(origin)도 허용하지 않으므로 브라우저 페이지의 요청과 같이 `Origin` 헤더를 포함하는 모든 요청에 대해 `403`으로 응답합니다.
  허용된 오리진 및 호스트로 빌드된 `DefaultServerTransportSecurityValidator`나 검사를 비활성화하는 `ServerHttpHeaderValidator.NOOP`와 같은 `ServerHttpHeaderValidator` 빈으로 이를 대체할 수 있습니다.
- 핸들러, 저장소, `ToolCallback`이 참조하는 `McpTransportContext`는 기본적으로 비어 있습니다. 애플리케이션이 직접 넣지 않는 한 어떤 요청 헤더, 쿠키, 인증 정보도 도달하지 않습니다.
  `McpTransportContextExtractor<ServerRequest>` 빈은 수신 요청에서 컨텍스트를 추출합니다. `McpTransportContexts.fromHeaders(names, request.headers().asHttpHeaders()::get)`는 지정된 헤더를 `McpTransportContexts.HEADERS` 아래로 복사하며, 여기서 `McpTransportContexts.header(ctx, name)`으로 읽을 수 있습니다.
  WebMVC에서 추출기는 `ServerRequest.principal()` 등을 통해 호출자를 한 번 확인하고 원시 헤더 대신 주체(principal)를 저장하는 위치이기도 합니다.
  WebFlux에서 추출기는 이벤트 루프에서 실행되고 `ServerRequest.principal()`은 `Mono`를 반환하므로 블로킹 없이는 주체를 확인할 수 없습니다.
  봉인된 `requestState`를 해당 주체에도 바인딩하려면 `HmacRequestStateCodec.builder().principalExtractor(…)`로 빌드된 `RequestStateCodec` 빈을 정의하세요. 자동 구성된 코덱은 상태를 메서드와 프리미티브에만 바인딩합니다.
- 트랜스포트는 일반 `WebMvcModernServerTransport` 및 `WebFluxMcpTransport` 빈이며, 더 정밀한 제어가 필요할 때 `McpRequestManager`로부터 직접 빌드할 수 있습니다.

## 마이그레이션 참고 사항 {#_migration_notes}

세션 기반 서버와 비교했을 때의 변경 사항:

- `ctx.elicit(…)`, `ctx.sample(…)`, `ctx.roots()`, `ctx.ping()`에 직접 대응하는 기능이 없습니다.
  유도, 샘플링, 루트는 다중 왕복 요청으로 처리되며 `ping`은 제거되었습니다.
- 로깅은 지원 중단(deprecated)되었으며 요청 단위로 처리됩니다. 클라이언트는 `McpModernRequestContext.requestMeta()`가 노출하는 요청 `_meta`의 `io.modelcontextprotocol/logLevel` 키를 통해 로깅 수신 여부를 결정합니다.
  알림자를 선언한 메서드는 `notifier.notify(McpSchema.METHOD_NOTIFICATION_MESSAGE, new McpSchema.LoggingMessageParams(…))`를 사용하여 해당 요청의 스트림으로 로그 메시지를 전송할 수 있습니다.
- 진행 상황을 보고하려면 스트리밍 응답이 필요하며, 메서드가 `McpSyncNotifier`(`type=ASYNC`의 경우 `McpAsyncNotifier`)를 선언하여 이를 사용하도록 설정합니다. `McpModernRequestContext`는 요청 데이터만 전달합니다.
- `type=ASYNC`가 지원됩니다. 리액티브 메서드는 `Mono`를 반환하며, 블로킹 메서드는 이벤트 루프 밖으로 이동됩니다. 자세한 내용은 [비동기 API 유형](#_the_asynchronous_api_type)을 참조하세요.
- 클라이언트는 본문과 일치하는 `Mcp-Method`, `MCP-Protocol-Version` 헤더를 전송해야 하며, `tools/call`, `prompts/get`, `resources/read`의 경우 `Mcp-Name` 헤더도 일치해야 합니다.
  일치하지 않는 요청은 JSON-RPC 에러 `-32020`으로 거부됩니다.
- `server/discover`가 `initialize`를 대체합니다. 이의 캐싱 힌트와 목록 캐싱 힌트는 위의 속성을 통해 제어됩니다.