# MCP 애너테이션 특수 파라미터

MCP 애너테이션(MCP Annotations)은 애너테이션이 적용된 메서드에 추가적인 컨텍스트와 기능을 제공하는 여러 특수 파라미터 타입을 지원합니다.
이러한 파라미터는 프레임워크에 의해 자동으로 주입(inject)되며, JSON 스키마 생성 대상에서 제외됩니다.

## 특수 파라미터 타입 {#_special_parameter_types}

### MetaProvider {#_metaprovider}

`MetaProvider` 인터페이스는 도구(tool), 프롬프트(prompt), 리소스(resource) 선언의 `_meta` 필드에 필요한 데이터를 제공합니다.

#### 개요 {#_overview}

- `@McpTool(metaProvider = …)`, `@McpPrompt(metaProvider = …)` 또는 `@McpResource(metaProvider = …)`에서 참조하는 클래스로 구현됩니다.
- 시작 시 도구/프롬프트/리소스 사양에 정적 또는 계산된 메타데이터를 첨부할 수 있습니다.
- 기본값인 `DefaultMetaProvider`는 빈 맵을 반환합니다(`_meta`가 추가되지 않음).

#### 커스텀 MetaProvider {#_custom_metaprovider}

```java
public class MyToolMetaProvider implements MetaProvider {

    @Override
    public Map<String, Object> getMeta() {
        return Map.of(
            "version", "1.0",
            "team", "platform",
            "experimental", false
        );
    }
}

@McpTool(name = "my-tool",
         description = "Tool with metadata",
         metaProvider = MyToolMetaProvider.class)
public String myTool(@McpToolParam(description = "Input") String input) {
    return "Processed: " + input;
}
```

동일한 패턴이 `@McpPrompt` 및 `@McpResource`에도 적용됩니다.

### McpMeta {#_mcpmeta}

`McpMeta` 클래스는 MCP 요청, 알림(notification), 결과의 메타데이터에 접근할 수 있도록 해줍니다.

#### 개요 {#_overview_2}

- 메서드 파라미터로 사용될 때 자동으로 주입됩니다.
- 파라미터 수 제한 및 JSON 스키마 생성에서 제외됩니다.
- `get(String key)` 메서드를 통해 메타데이터에 편리하게 접근할 수 있습니다.
- 요청에 메타데이터가 없는 경우, 빈 `McpMeta` 객체가 주입됩니다.

#### 도구에서의 사용법 {#_usage_in_tools}

```java
@McpTool(name = "contextual-tool", description = "Tool with metadata access")
public String processWithContext(
        @McpToolParam(description = "Input data", required = true) String data,
        McpMeta meta) {

    // 요청에서 메타데이터 가져오기
    String userId = (String) meta.get("userId");
    String sessionId = (String) meta.get("sessionId");
    String userRole = (String) meta.get("userRole");

    // 메타데이터를 사용하여 동작 커스터마이징
    if ("admin".equals(userRole)) {
        return processAsAdmin(data, userId);
    } else {
        return processAsUser(data, userId);
    }
}
```

#### 리소스에서의 사용법 {#_usage_in_resources}

```java
@McpResource(uri = "secure-data://{id}", name = "Secure Data")
public ReadResourceResult getSecureData(String id, McpMeta meta) {

    String requestingUser = (String) meta.get("requestingUser");
    String accessLevel = (String) meta.get("accessLevel");

    // 메타데이터를 사용하여 접근 권한 확인
    if (!"admin".equals(accessLevel)) {
        return ReadResourceResult.builder(List.of(
            TextResourceContents.builder("secure-data://" + id,
                "Access denied").mimeType("text/plain").build()
        )).build();
    }

    String data = loadSecureData(id);
    return ReadResourceResult.builder(List.of(
        TextResourceContents.builder("secure-data://" + id,
            data).mimeType("text/plain").build()
    )).build();
}
```

#### 프롬프트에서의 사용법 {#_usage_in_prompts}

```java
@McpPrompt(name = "localized-prompt", description = "Localized prompt generation")
public GetPromptResult localizedPrompt(
        @McpArg(name = "topic", required = true) String topic,
        McpMeta meta) {

    String language = (String) meta.get("language");
    String region = (String) meta.get("region");

    // 메타데이터를 기반으로 현지화된 콘텐츠 생성
    String message = generateLocalizedMessage(topic, language, region);

    return GetPromptResult.builder(List.of(new PromptMessage(Role.ASSISTANT, TextContent.builder(message).build())))
        .description("Localized Prompt")
        .build();
}
```

### @McpProgressToken {#_mcpprogresstoken}

`@McpProgressToken` 애너테이션은 MCP 요청으로부터 진행률 토큰(progress token)을 수신할 파라미터를 지정합니다.

#### 개요 {#_overview_3}

- 파라미터 타입은 `String`이어야 합니다.
- 요청의 진행률 토큰 값을 자동으로 수신합니다.
- 생성되는 JSON 스키마에서 제외됩니다.
- 진행률 토큰이 없는 경우 `null`이 주입됩니다.
- 오래 걸리는 작업(long-running operations)의 진행 상황을 추적하는 데 사용됩니다.

#### 도구에서의 사용법 {#_usage_in_tools_2}

```java
@McpTool(name = "long-operation", description = "Long-running operation with progress")
public String performLongOperation(
        @McpProgressToken String progressToken,
        @McpToolParam(description = "Operation name", required = true) String operation,
        @McpToolParam(description = "Duration in seconds", required = true) int duration,
        McpSyncServerExchange exchange) {

    if (progressToken != null) {
        // 초기 진행 상태 전송
        exchange.progressNotification(ProgressNotification.builder(progressToken, 0.0)
            .total(1.0).message("Starting " + operation).build());

        // 진행률 업데이트와 함께 작업 시뮬레이션
        for (int i = 1; i <= duration; i++) {
            Thread.sleep(1000);
            double progress = (double) i / duration;

            exchange.progressNotification(ProgressNotification.builder(progressToken, progress)
                .total(1.0).message(String.format("Processing... %d%%", (int)(progress * 100))).build());
        }
    }

    return "Operation " + operation + " completed";
}
```

#### 리소스에서의 사용법 {#_usage_in_resources_2}

```java
@McpResource(uri = "large-file://{path}", name = "Large File Resource")
public ReadResourceResult getLargeFile(
        @McpProgressToken String progressToken,
        String path,
        McpSyncServerExchange exchange) {

    File file = new File(path);
    long fileSize = file.length();

    if (progressToken != null) {
        // 파일 읽기 진행 상황 추적
        exchange.progressNotification(ProgressNotification.builder(progressToken, 0.0)
            .total(fileSize).message("Reading file").build());
    }

    String content = readFileWithProgress(file, progressToken, exchange);

    if (progressToken != null) {
        exchange.progressNotification(ProgressNotification.builder(progressToken, fileSize)
            .total(fileSize).message("File read complete").build());
    }

    return ReadResourceResult.builder(List.of(
        TextResourceContents.builder("large-file://" + path, content).mimeType("text/plain").build()
    )).build();
}
```

### McpSyncRequestContext / McpAsyncRequestContext {#_mcpsyncrequestcontext_mcpasyncrequestcontext}

요청 컨텍스트 객체는 MCP 요청 정보와 서버 측 작업에 대한 통합된 접근을 제공합니다.

#### 개요 {#_overview_4}

- 클라이언트 요청 및 서버에서 클라이언트로 보내는 요청에 대한 통합 인터페이스를 제공합니다.
- 파라미터로 사용될 때 자동으로 주입됩니다.
- JSON 스키마 생성에서 제외됩니다.
- 로깅, 진행률 알림, 샘플링(sampling), 엘리시테이션(elicitation), 루트 디렉터리 접근(roots access)과 같은 고급 기능을 사용할 수 있게 합니다.
- 세션이 필요합니다. 무상태(stateless) 서버는 해당 파라미터를 선언한 메서드를 경고와 함께 건너뜁니다.

::: info
최신 서버 프로토콜(`spring.ai.mcp.server.protocol=MODERN`)에는 콜백을 수행할 세션이 없으므로, `McpSyncRequestContext`, `McpAsyncRequestContext` 또는 서버 exchange를 선언한 메서드를 경고와 함께 건너뜁니다.
해당 환경에서는 `McpModernRequestContext`를 선언하고 진행률 알림에는 SDK notifier를 사용하세요. 자세한 내용은 [Request Context](../server/modern.md#_request_context)를 참조하세요.
:::

#### 컨텍스트 Getter 메서드 {#_context_getters}

`McpSyncRequestContext`와 `McpAsyncRequestContext`는 모두 다음과 같은 읽기 전용 컨텍스트를 제공합니다:

| 메서드 | 설명 |
| --- | --- |
| `request()` | 원본 MCP 요청(예: `CallToolRequest`, `ReadResourceRequest`). 진행률 토큰에 접근하려면 `request().progressToken()`을 사용합니다. |
| `exchange()` | 기반 서버 exchange (`McpSyncServerExchange` / `McpAsyncServerExchange`). |
| `sessionId()` | 현재 세션 식별자. |
| `clientInfo()` | 클라이언트 구현 정보(`Implementation`). |
| `clientCapabilities()` | 클라이언트가 선언한 기능(capabilities). |
| `requestMeta()` | 요청의 `_meta` 필드에서 가져온 메타데이터 맵. 이미 컨텍스트 객체를 사용 중이라면 `McpMeta`를 주입하는 것보다 이 메서드를 사용하는 것이 좋습니다. |
| `transportContext()` | 전송 계층 수준의 컨텍스트(`McpTransportContext`). |

#### McpSyncRequestContext 기능 {#_mcpsyncrequestcontext_features}

```java
public record UserInfo(String name, String email, int age) {}

@McpTool(name = "advanced-tool", description = "Tool with full server capabilities")
public String advancedTool(
        McpSyncRequestContext context,
        @McpToolParam(description = "Input", required = true) String input) {

    // 로깅 알림 전송
    context.info("Processing: " + input);

    // 클라이언트에 핑 전송
    context.ping();

    // 진행률 업데이트 전송
    context.progress(50); // 50% 완료

    // 엘리시테이션(elicitation) 지원 여부 확인 후 사용
    if (context.elicitEnabled()) {
        // 사용자에게 추가 정보 요청
        StructuredElicitResult<UserInfo> elicitResult = context.elicit(
            e -> e.message("Need additional information"),
            UserInfo.class
        );

        if (elicitResult.action() == ElicitResult.Action.ACCEPT) {
            UserInfo userInfo = elicitResult.structuredContent();
            // 사용자 정보 활용
        }
    }

    // 샘플링(sampling) 지원 여부 확인 후 사용
    if (context.sampleEnabled()) {
        // LLM 샘플링 요청
        CreateMessageResult samplingResult = context.sample(
            s -> s.message("Process: " + input)
                .modelPreferences(pref -> pref.modelHints("gpt-5.4-mini"))
        );
    }

    // 클라이언트 루트 디렉터리 접근 (상태 유지 모드에서만 가능)
    if (context.rootsEnabled()) {
        ListRootsResult roots = context.roots();
        roots.roots().forEach(root -> context.info("Client root: " + root.uri()));
    }

    return "Processed with advanced features";
}
```

#### McpAsyncRequestContext 기능 {#_mcpasyncrequestcontext_features}

```java
public record UserInfo(String name, String email, int age) {}

@McpTool(name = "async-advanced-tool", description = "Async tool with server capabilities")
public Mono<String> asyncAdvancedTool(
        McpAsyncRequestContext context,
        @McpToolParam(description = "Input", required = true) String input) {

    return context.info("Async processing: " + input)
        .then(context.progress(25))
        .then(context.ping())
        .then(context.elicitEnabled())
        .flatMap(elicitEnabled -> elicitEnabled
            // 지원되는 경우 엘리시테이션 수행
            ? context.elicit(UserInfo.class)
                .map(result -> result.action() == ElicitResult.Action.ACCEPT
                    ? "Processing for user: " + result.structuredContent().name()
                    : "Processing...")
            : Mono.just("Processing..."))
        .flatMap(msg -> context.sampleEnabled()
            // 지원되는 경우 샘플링 수행
            .flatMap(sampleEnabled -> sampleEnabled
                ? context.sample("Process: " + input).map(result -> "Completed: " + result.content())
                : Mono.just("Completed: " + msg)));
}
```

### McpTransportContext {#_mcptransportcontext}

무상태(stateless) 작업을 위한 경량 컨텍스트입니다.

#### 개요 {#_overview_5}

- 전체 서버 exchange 없이 최소한의 컨텍스트만 제공합니다.
- 무상태 구현에서 사용됩니다.
- 파라미터로 사용될 때 자동으로 주입됩니다.
- JSON 스키마 생성에서 제외됩니다.

#### 사용 예시 {#_usage_example}

```java
@McpTool(name = "stateless-tool", description = "Stateless tool with context")
public String statelessTool(
        McpTransportContext context,
        @McpToolParam(description = "Input", required = true) String input) {

    // 제한된 컨텍스트 접근
    // 전송 계층 수준 작업에 유용함

    return "Processed in stateless mode: " + input;
}

@McpResource(uri = "stateless://{id}", name = "Stateless Resource")
public ReadResourceResult statelessResource(
        McpTransportContext context,
        String id) {

    // 필요한 경우 전송 컨텍스트에 접근
    String data = loadData(id);

    return ReadResourceResult.builder(List.of(
        TextResourceContents.builder("stateless://" + id, data).mimeType("text/plain").build()
    )).build();
}
```

### CallToolRequest {#_calltoolrequest}

동적 스키마와 함께 전체 요청에 접근해야 하는 도구를 위한 특수 파라미터입니다.

#### 개요 {#_overview_6}

- 도구의 전체 요청에 대한 접근을 제공합니다.
- 런타임에 동적 스키마 처리를 지원합니다.
- 자동으로 주입되며 스키마 생성에서 제외됩니다.
- 다양한 입력 스키마에 적응해야 하는 유연한 도구에 유용합니다.

#### 사용 예시 {#_usage_examples}

```java
@McpTool(name = "dynamic-tool", description = "Tool with dynamic schema support")
public CallToolResult processDynamicSchema(CallToolRequest request) {
    Map<String, Object> args = request.arguments();

    // 런타임에 제공된 스키마를 기반으로 처리
    StringBuilder result = new StringBuilder("Processed:\n");

    for (Map.Entry<String, Object> entry : args.entrySet()) {
        result.append("  ").append(entry.getKey())
              .append(": ").append(entry.getValue()).append("\n");
    }

    return CallToolResult.builder()
        .addTextContent(result.toString())
        .build();
}
```

#### 혼합 파라미터 사용 {#_mixed_parameters}

```java
@McpTool(name = "hybrid-tool", description = "Tool with typed and dynamic parameters")
public String processHybrid(
        @McpToolParam(description = "Operation", required = true) String operation,
        @McpToolParam(description = "Priority", required = false) Integer priority,
        CallToolRequest request) {

    // 알려진 필드에는 타입이 지정된 파라미터 사용
    String result = "Operation: " + operation;
    if (priority != null) {
        result += " (Priority: " + priority + ")";
    }

    // 추가적인 동적 인자에 접근
    Map<String, Object> allArgs = request.arguments();

    // 알려진 파라미터를 제거하여 추가 인자만 추출
    Map<String, Object> additionalArgs = new HashMap<>(allArgs);
    additionalArgs.remove("operation");
    additionalArgs.remove("priority");

    if (!additionalArgs.isEmpty()) {
        result += " with " + additionalArgs.size() + " additional parameters";
    }

    return result;
}
```

#### 진행률 토큰과 함께 사용 {#_with_progress_token}

```java
@McpTool(name = "flexible-with-progress", description = "Flexible tool with progress")
public CallToolResult flexibleWithProgress(
        @McpProgressToken String progressToken,
        CallToolRequest request,
        McpSyncServerExchange exchange) {

    Map<String, Object> args = request.arguments();

    if (progressToken != null) {
        exchange.progressNotification(ProgressNotification.builder(progressToken, 0.0)
            .total(1.0).message("Processing dynamic request").build());
    }

    // 동적 인자 처리
    String result = processDynamicArgs(args);

    if (progressToken != null) {
        exchange.progressNotification(ProgressNotification.builder(progressToken, 1.0)
            .total(1.0).message("Complete").build());
    }

    return CallToolResult.builder()
        .addTextContent(result)
        .build();
}
```

### ToolContext {#_toolcontext}

클라이언트의 `@McpElicitation` 및 `@McpProgress` 메서드는 자신이 처리하는 도구 호출의 `ToolContext`를 추가 파라미터로 받을 수 있습니다.
이 객체에는 애플리케이션이 채팅 요청과 함께 전달한 항목(예: `chatClient.prompt(…).toolContext(Map.of("user", userName))`)이 들어 있으므로, 핸들러가 해당 요청이 어느 호출자에 속하는지 알 수 있습니다.
다음 예시는 `io.modelcontextprotocol.modern.McpSchema`의 모던 스키마 타입을 사용하며, 핸들러는 `io.modelcontextprotocol.spec.McpSchema`의 레거시 타입을 사용할 수도 있습니다:

```java
@McpElicitation(clients = "tickets")
public ElicitResult confirm(ElicitFormRequest request, ToolContext toolContext) {
    String user = (String) toolContext.getContext().get("user");
    boolean confirmed = askUser(user, request.message());
    return confirmed ? ElicitResult.accept(Map.of("confirmed", true)) : ElicitResult.decline();
}
```

`ToolContext`는 두 클라이언트 타입 모두에서 MCP 2026-07-28("modern") 프로토콜 버전을 사용하는 연결에 대해 설정됩니다.
엘리시테이션 요청과 진행률 알림이 특정 도구 호출에 묶여 있지 않은 레거시 연결이나, 애플리케이션이 직접 사용하는 모던 클라이언트의 경우에는 `null`이 됩니다.
자세한 내용은 [Elicitation and Progress Handlers](../client/modern.md#_elicitation_and_progress_handlers)를 참조하세요.

## 파라미터 주입 규칙 {#_parameter_injection_rules}

### 자동 주입 {#_automatic_injection}

프레임워크는 다음 파라미터들을 자동으로 주입합니다:

1. `McpMeta` - 요청의 `_meta` 필드에서 가져온 메타데이터
2. `@McpProgressToken String` - 사용 가능한 경우 진행률 토큰
3. `McpSyncRequestContext` / `McpAsyncRequestContext` - 통합 요청 컨텍스트 (권장, 무상태 서버 제외)
4. `McpSyncServerExchange` / `McpAsyncServerExchange` - 저수준 서버 exchange 컨텍스트 (상태 유지 모드 전용)
5. `McpTransportContext` - 무상태 작업을 위한 전송 컨텍스트
6. `CallToolRequest` - 동적 스키마를 위한 전체 도구 요청 (도구 전용)
7. `ToolContext` - 도구 호출의 도구 컨텍스트 (클라이언트 `@McpElicitation` 및 `@McpProgress` 메서드 전용)

모던 서버는 3번과 4번 대신 자체 타입을 주입합니다: `McpModernRequestContext`, SDK의 `McpRequestContext`, `McpSyncNotifier` 또는 `McpAsyncNotifier`, 그리고 모던 `CallToolRequest`, `ReadResourceRequest` 또는 `GetPromptRequest`.
자세한 내용은 [Tools, Resources, Prompts and Completions](../server/modern.md#_tools_resources_prompts_and_completions)를 참조하세요.

### 스키마 생성 {#_schema_generation}

특수 파라미터는 JSON 스키마 생성 대상에서 제외됩니다:

- 도구의 입력 스키마에 나타나지 않습니다.
- 파라미터 개수 제한에 포함되지 않습니다.
- MCP 클라이언트에 노출되지 않습니다.

### Null 처리 {#_null_handling}

- `McpMeta` - 절대로 null이 되지 않으며, 메타데이터가 없으면 빈 객체가 주입됩니다.
- `@McpProgressToken` - 토큰이 제공되지 않은 경우 null이 될 수 있습니다.
- 서버 exchange - 올바르게 구성된 경우 절대로 null이 되지 않습니다.
- `CallToolRequest` - 도구 메서드의 경우 절대로 null이 되지 않습니다.

## 모범 사례 {#_best_practices}

### 컨텍스트에 McpMeta 사용 {#_use_mcpmeta_for_context}

```java
@McpTool(name = "context-aware", description = "Context-aware tool")
public String contextAware(
        @McpToolParam(description = "Data", required = true) String data,
        McpMeta meta) {

    // 메타데이터 값의 null 여부를 항상 확인
    String userId = (String) meta.get("userId");
    if (userId == null) {
        userId = "anonymous";
    }

    return processForUser(data, userId);
}
```

### 진행률 토큰 Null 검사 {#_progress_token_null_checks}

```java
@McpTool(name = "safe-progress", description = "Safe progress handling")
public String safeProgress(
        @McpProgressToken String progressToken,
        @McpToolParam(description = "Task", required = true) String task,
        McpSyncServerExchange exchange) {

    // 진행률 토큰 사용 가능 여부를 항상 확인
    if (progressToken != null) {
        exchange.progressNotification(ProgressNotification.builder(progressToken, 0.0)
            .total(1.0).message("Starting").build());
    }

    // 작업 수행...

    if (progressToken != null) {
        exchange.progressNotification(ProgressNotification.builder(progressToken, 1.0)
            .total(1.0).message("Complete").build());
    }

    return "Task completed";
}
```

### 적절한 컨텍스트 선택 {#_choose_the_right_context}

- 세션을 지원하는 서버에서는 편리한 헬퍼 메서드를 통해 요청 컨텍스트에 통합 접근할 수 있는 `McpSyncRequestContext` / `McpAsyncRequestContext`를 사용하세요.
- 전송 계층 수준의 컨텍스트만 필요한 간단한 무상태 작업에는 `McpTransportContext`를 사용하세요.
- 가장 단순한 케이스의 경우 컨텍스트 파라미터를 완전히 생략하세요.

### 기능 지원 여부 확인 {#_capability_checking}

클라이언트 기능을 사용하기 전에는 항상 기능 지원 여부를 확인하세요:

```java
@McpTool(name = "capability-aware", description = "Tool that checks capabilities")
public String capabilityAware(
        McpSyncRequestContext context,
        @McpToolParam(description = "Data", required = true) String data) {

    // 엘리시테이션 지원 여부 확인 후 사용
    if (context.elicitEnabled()) {
        // 안전하게 엘리시테이션 사용 가능
        var result = context.elicit(UserInfo.class);
        // 결과 처리...
    }

    // 샘플링 지원 여부 확인 후 사용
    if (context.sampleEnabled()) {
        // 안전하게 샘플링 사용 가능
        var samplingResult = context.sample("Process: " + data);
        // 결과 처리...
    }

    // 참고: 무상태 서버는 McpSyncRequestContext를 선언한 메서드를 건너뛰므로,
    // 이 메서드는 세션을 지원하는 서버에서만 실행됩니다.

    return "Processed with capability awareness";
}
```

## 추가 리소스 {#_additional_resources}

- [MCP 애너테이션 개요](./index.md)
- [서버 애너테이션](./server.md)
- [클라이언트 애너테이션](./client.md)
- [예제](./examples.md)