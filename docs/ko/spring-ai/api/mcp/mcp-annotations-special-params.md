# MCP 어노테이션 특수 파라미터

MCP 어노테이션은 어노테이션이 지정된 메서드에 추가적인 컨텍스트와 기능을 제공하는 여러 특수 파라미터 타입을 지원합니다.
이러한 파라미터는 프레임워크에 의해 자동으로 주입(inject)되며 JSON 스키마 생성에서 제외됩니다.

## 특수 파라미터 타입 {#_special_parameter_types}

### MetaProvider {#_metaprovider}

`MetaProvider` 인터페이스는 툴(tool), 프롬프트(prompt), 리소스(resource) 선언에서 `_meta` 필드에 대한 데이터를 제공합니다.

#### 개요 {#_overview}

- `@McpTool(metaProvider = …)`, `@McpPrompt(metaProvider = …)` 또는 `@McpResource(metaProvider = …)`에서 참조되는 클래스로 구현됩니다.
- 시작 시 툴/프롬프트/리소스 사양(specification)에 정적 또는 계산된 메타데이터를 첨부할 수 있습니다.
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

`McpMeta` 클래스는 MCP 요청, 알림, 결과의 메타데이터에 접근할 수 있도록 해줍니다.

#### 개요 {#_overview_2}

- 메서드 파라미터로 사용할 때 자동으로 주입됩니다.
- 파라미터 수 제한 및 JSON 스키마 생성에서 제외됩니다.
- `get(String key)` 메서드를 통해 편리하게 메타데이터에 접근할 수 있습니다.
- 요청에 메타데이터가 없는 경우 빈 `McpMeta` 객체가 주입됩니다.

#### 툴에서의 사용법 {#_usage_in_tools}

```java
@McpTool(name = "contextual-tool", description = "Tool with metadata access")
public String processWithContext(
        @McpToolParam(description = "Input data", required = true) String data,
        McpMeta meta) {

    // Access metadata from the request
    String userId = (String) meta.get("userId");
    String sessionId = (String) meta.get("sessionId");
    String userRole = (String) meta.get("userRole");

    // Use metadata to customize behavior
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

    // Check access permissions using metadata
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

    // Generate localized content based on metadata
    String message = generateLocalizedMessage(topic, language, region);

    return GetPromptResult.builder(List.of(new PromptMessage(Role.ASSISTANT, TextContent.builder(message).build())))
        .description("Localized Prompt")
        .build();
}
```

### @McpProgressToken {#_mcpprogresstoken}

`@McpProgressToken` 어노테이션은 MCP 요청으로부터 진행 상황 토큰(progress token)을 수신할 파라미터를 지정합니다.

#### 개요 {#_overview_3}

- 파라미터 타입은 `String`이어야 합니다.
- 요청으로부터 진행 상황 토큰 값을 자동으로 수신합니다.
- 생성된 JSON 스키마에서 제외됩니다.
- 진행 상황 토큰이 없으면 `null`이 주입됩니다.
- 장시간 실행되는 작업(long-running operations)의 진행 상황을 추적하는 데 사용됩니다.

#### 툴에서의 사용법 {#_usage_in_tools_2}

```java
@McpTool(name = "long-operation", description = "Long-running operation with progress")
public String performLongOperation(
        @McpProgressToken String progressToken,
        @McpToolParam(description = "Operation name", required = true) String operation,
        @McpToolParam(description = "Duration in seconds", required = true) int duration,
        McpSyncServerExchange exchange) {

    if (progressToken != null) {
        // Send initial progress
        exchange.progressNotification(ProgressNotification.builder(progressToken, 0.0)
            .total(1.0).message("Starting " + operation).build());

        // Simulate work with progress updates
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
        // Track file reading progress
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

요청 컨텍스트 객체는 MCP 요청 정보 및 서버 측 작업에 대한 통합된 접근을 제공합니다.

#### 개요 {#_overview_4}

- 상태 유지(stateful) 및 상태 비저장(stateless) 작업 모두에 대해 통합된 인터페이스를 제공합니다.
- 파라미터로 사용할 때 자동으로 주입됩니다.
- JSON 스키마 생성에서 제외됩니다.
- 로깅, 진행 상황 알림, 샘플링(sampling), 엘리시테이션(elicitation, 정보 요청), 루트(roots) 접근과 같은 고급 기능을 활성화합니다.
- 상태 유지(서버 익스체인지) 및 상태 비저장(전송 컨텍스트) 모드 모두에서 작동합니다.

::: info
최신 서버(`spring.ai.mcp.server.protocol=MODERN`)에는 콜백할 세션이 없으므로, 경고와 함께 `McpSyncRequestContext`, `McpAsyncRequestContext` 또는 서버 익스체인지를 선언하는 메서드를 건너뜁니다.
해당 환경에서는 `McpModernRequestContext`를 선언하고, 진행 상황 알림에는 SDK notifier를 사용해야 합니다. 자세한 내용은 [Request Context](./mcp-modern-server-boot-starter-docs.md#_request_context)를 참고하세요.
:::

#### 컨텍스트 Getter 메서드 {#_context_getters}

`McpSyncRequestContext`와 `McpAsyncRequestContext`는 모두 다음과 같은 읽기 전용 컨텍스트를 제공합니다.

| 메서드 | 설명 |
| --- | --- |
| `request()` | 원본 MCP 요청(예: `CallToolRequest`, `ReadResourceRequest`). 진행 상황 토큰에 접근하려면 `request().progressToken()`을 사용합니다. |
| `exchange()` | 기본 서버 익스체인지(`McpSyncServerExchange` / `McpAsyncServerExchange`). 상태 유지(stateful) 모드에서만 사용 가능하며, 상태 비저장(stateless) 모드에서는 `null`입니다. |
| `sessionId()` | 현재 세션 식별자입니다. |
| `clientInfo()` | 클라이언트 구현 정보(`Implementation`)입니다. |
| `clientCapabilities()` | 클라이언트가 선언한 역량(capabilities)입니다. |
| `requestMeta()` | 요청의 `_meta` 필드에서 가져온 메타데이터 맵입니다. 이미 컨텍스트 객체를 사용 중인 경우 `McpMeta`를 주입하는 것보다 이 메서드를 사용하는 것이 좋습니다. |
| `transportContext()` | 전송 레벨 컨텍스트(`McpTransportContext`)입니다. |

#### McpSyncRequestContext 기능 {#_mcpsyncrequestcontext_features}

```java
public record UserInfo(String name, String email, int age) {}

@McpTool(name = "advanced-tool", description = "Tool with full server capabilities")
public String advancedTool(
        McpSyncRequestContext context,
        @McpToolParam(description = "Input", required = true) String input) {

    // Send logging notification
    context.info("Processing: " + input);

    // Ping the client
    context.ping();

    // Send progress updates
    context.progress(50); // 50% complete

    // Check if elicitation is supported before using it
    if (context.elicitEnabled()) {
        // Request additional information from user
        StructuredElicitResult<UserInfo> elicitResult = context.elicit(
            e -> e.message("Need additional information"),
            UserInfo.class
        );

        if (elicitResult.action() == ElicitResult.Action.ACCEPT) {
            UserInfo userInfo = elicitResult.structuredContent();
            // Use the user information
        }
    }

    // Check if sampling is supported before using it
    if (context.sampleEnabled()) {
        // Request LLM sampling
        CreateMessageResult samplingResult = context.sample(
            s -> s.message("Process: " + input)
                .modelPreferences(pref -> pref.modelHints("gpt-4"))
        );
    }

    // Access client root directories (only available in stateful mode)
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
        .flatMap(v -> {
            // Perform elicitation if supported
            if (context.elicitEnabled()) {
                return context.elicitation(UserInfo.class)
                    .map(userInfo -> "Processing for user: " + userInfo.name());
            }
            return Mono.just("Processing...");
        })
        .flatMap(msg -> {
            // Perform sampling if supported
            if (context.sampleEnabled()) {
                return context.sampling("Process: " + input)
                    .map(result -> "Completed: " + result);
            }
            return Mono.just("Completed: " + msg);
        });
}
```

### McpTransportContext {#_mcptransportcontext}

상태 비저장(stateless) 작업을 위한 경량 컨텍스트입니다.

#### 개요 {#_overview_5}

- 전체 서버 익스체인지 없이 최소한의 컨텍스트를 제공합니다.
- 상태 비저장 구현에서 사용됩니다.
- 파라미터로 사용할 때 자동으로 주입됩니다.
- JSON 스키마 생성에서 제외됩니다.

#### 사용 예시 {#_usage_example}

```java
@McpTool(name = "stateless-tool", description = "Stateless tool with context")
public String statelessTool(
        McpTransportContext context,
        @McpToolParam(description = "Input", required = true) String input) {

    // Limited context access
    // Useful for transport-level operations

    return "Processed in stateless mode: " + input;
}

@McpResource(uri = "stateless://{id}", name = "Stateless Resource")
public ReadResourceResult statelessResource(
        McpTransportContext context,
        String id) {

    // Access transport context if needed
    String data = loadData(id);

    return ReadResourceResult.builder(List.of(
        TextResourceContents.builder("stateless://" + id, data).mimeType("text/plain").build()
    )).build();
}
```

### CallToolRequest {#_calltoolrequest}

동적 스키마와 함께 전체 요청에 접근해야 하는 툴을 위한 특수 파라미터입니다.

#### 개요 {#_overview_6}

- 완전한 툴 요청에 대한 접근을 제공합니다.
- 런타임에 동적 스키마 처리를 지원합니다.
- 자동으로 주입되며 스키마 생성에서 제외됩니다.
- 다양한 입력 스키마에 적응해야 하는 유연한 툴에 유용합니다.

#### 사용 예시 {#_usage_examples}

```java
@McpTool(name = "dynamic-tool", description = "Tool with dynamic schema support")
public CallToolResult processDynamicSchema(CallToolRequest request) {
    Map<String, Object> args = request.arguments();

    // Process based on whatever schema was provided at runtime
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

#### 혼합 파라미터 {#_mixed_parameters}

```java
@McpTool(name = "hybrid-tool", description = "Tool with typed and dynamic parameters")
public String processHybrid(
        @McpToolParam(description = "Operation", required = true) String operation,
        @McpToolParam(description = "Priority", required = false) Integer priority,
        CallToolRequest request) {

    // Use typed parameters for known fields
    String result = "Operation: " + operation;
    if (priority != null) {
        result += " (Priority: " + priority + ")";
    }

    // Access additional dynamic arguments
    Map<String, Object> allArgs = request.arguments();

    // Remove known parameters to get only additional ones
    Map<String, Object> additionalArgs = new HashMap<>(allArgs);
    additionalArgs.remove("operation");
    additionalArgs.remove("priority");

    if (!additionalArgs.isEmpty()) {
        result += " with " + additionalArgs.size() + " additional parameters";
    }

    return result;
}
```

#### 진행 상황 토큰과 함께 사용 {#_with_progress_token}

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

    // Process dynamic arguments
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

클라이언트의 `@McpElicitation` 및 `@McpProgress` 메서드는 자신이 처리하는 툴 호출의 `ToolContext`를 추가 파라미터로 받을 수 있습니다.
여기에는 핸들러가 어떤 호출자에게 요청이 속해 있는지 알 수 있도록 애플리케이션이 채팅 요청과 함께 전달한 엔트리(예: `chatClient.prompt(…).toolContext(Map.of("user", userName))`)가 포함됩니다.
아래 예시는 `io.modelcontextprotocol.modern.McpSchema`의 모던 스키마 타입을 사용하며, 핸들러는 레거시 타입인 `io.modelcontextprotocol.spec.McpSchema`도 받을 수 있습니다:

```java
@McpElicitation(clients = "tickets")
public ElicitResult confirm(ElicitFormRequest request, ToolContext toolContext) {
    String user = (String) toolContext.getContext().get("user");
    boolean confirmed = askUser(user, request.message());
    return confirmed ? ElicitResult.accept(Map.of("confirmed", true)) : ElicitResult.decline();
}
```

`ToolContext`는 두 클라이언트 타입 모두에서 MCP 2026-07-28("modern") 프로토콜 리비전을 사용하는 연결에 설정됩니다.
엘리시테이션 요청과 진행 상황 알림이 특정 툴 호출에 바인딩되지 않는 레거시 연결 및 애플리케이션이 직접 사용하는 모던 클라이언트의 경우에는 `null`입니다.
자세한 내용은 [Elicitation and Progress Handlers](./mcp-client-boot-starter-docs.md#_elicitation_and_progress_handlers)를 참고하세요.

## 파라미터 주입 규칙 {#_parameter_injection_rules}

### 자동 주입 {#_automatic_injection}

프레임워크는 다음 파라미터를 자동으로 주입합니다:

1. `McpMeta` - 요청의 `_meta` 필드에서 가져온 메타데이터
2. `@McpProgressToken String` - 사용 가능한 경우 진행 상황 토큰
3. `McpSyncRequestContext` / `McpAsyncRequestContext` - 통합 요청 컨텍스트 (권장)
4. `McpSyncServerExchange` / `McpAsyncServerExchange` - 저수준 서버 익스체인지 컨텍스트 (상태 유지 모드 전용)
5. `McpTransportContext` - 상태 비저장 작업을 위한 전송 컨텍스트
6. `CallToolRequest` - 동적 스키마 처리를 위한 전체 툴 요청 (툴 전용)
7. `ToolContext` - 툴 호출의 툴 컨텍스트 (클라이언트 `@McpElicitation` 및 `@McpProgress` 메서드 전용)

최신 서버는 3번과 4번 대신 자체 타입을 주입합니다: `McpModernRequestContext`, SDK `McpRequestContext`, `McpSyncNotifier` 또는 `McpAsyncNotifier`, 그리고 모던 `CallToolRequest`, `ReadResourceRequest` 또는 `GetPromptRequest`.
자세한 내용은 [Tools, Resources, Prompts and Completions](./mcp-modern-server-boot-starter-docs.md#_tools_resources_prompts_and_completions)를 참고하세요.

### 스키마 생성 {#_schema_generation}

특수 파라미터는 JSON 스키마 생성에서 제외됩니다:

- 툴의 입력 스키마에 나타나지 않습니다.
- 파라미터 개수 제한에 계산되지 않습니다.
- MCP 클라이언트에 노출되지 않습니다.

### Null 처리 {#_null_handling}

- `McpMeta` - 절대 `null`이 아니며 메타데이터가 없으면 빈 객체입니다.
- `@McpProgressToken` - 제공된 토큰이 없는 경우 `null`일 수 있습니다.
- 서버 익스체인지(Server exchanges) - 올바르게 구성된 경우 절대 `null`이 아닙니다.
- `CallToolRequest` - 툴 메서드의 경우 절대 `null`이 아닙니다.

## 모범 사례 {#_best_practices}

### 컨텍스트에 McpMeta 사용 {#_use_mcpmeta_for_context}

```java
@McpTool(name = "context-aware", description = "Context-aware tool")
public String contextAware(
        @McpToolParam(description = "Data", required = true) String data,
        McpMeta meta) {

    // Always check for null values in metadata
    String userId = (String) meta.get("userId");
    if (userId == null) {
        userId = "anonymous";
    }

    return processForUser(data, userId);
}
```

### 진행 상황 토큰 Null 체크 {#_progress_token_null_checks}

```java
@McpTool(name = "safe-progress", description = "Safe progress handling")
public String safeProgress(
        @McpProgressToken String progressToken,
        @McpToolParam(description = "Task", required = true) String task,
        McpSyncServerExchange exchange) {

    // Always check if progress token is available
    if (progressToken != null) {
        exchange.progressNotification(ProgressNotification.builder(progressToken, 0.0)
            .total(1.0).message("Starting").build());
    }

    // Perform work...

    if (progressToken != null) {
        exchange.progressNotification(ProgressNotification.builder(progressToken, 1.0)
            .total(1.0).message("Complete").build());
    }

    return "Task completed";
}
```

### 적절한 컨텍스트 선택 {#_choose_the_right_context}

- 편리한 헬퍼 메서드와 함께 상태 유지 및 상태 비저장 작업을 모두 지원하고, 요청 컨텍스트에 통합 접근하려면 `McpSyncRequestContext` / `McpAsyncRequestContext`를 사용하세요.
- 전송 레벨 컨텍스트만 필요한 단순 상태 비저장 작업에는 `McpTransportContext`를 사용하세요.
- 가장 단순한 케이스의 경우 컨텍스트 파라미터를 완전히 생략하세요.

### 역량 확인(Capability Checking) {#_capability_checking}

클라이언트 기능을 사용하기 전에는 항상 역량 지원 여부를 확인하세요:

```java
@McpTool(name = "capability-aware", description = "Tool that checks capabilities")
public String capabilityAware(
        McpSyncRequestContext context,
        @McpToolParam(description = "Data", required = true) String data) {

    // Check if elicitation is supported before using it
    if (context.elicitEnabled()) {
        // Safe to use elicitation
        var result = context.elicit(UserInfo.class);
        // Process result...
    }

    // Check if sampling is supported before using it
    if (context.sampleEnabled()) {
        // Safe to use sampling
        var samplingResult = context.sample("Process: " + data);
        // Process result...
    }

    // Note: Stateless servers do not support bidirectional operations
    // (roots, elicitation, sampling) and will return false for these checks

    return "Processed with capability awareness";
}
```

## 추가 리소스 {#_additional_resources}

- [MCP 어노테이션 개요](./mcp-annotations-overview.md)
- [서버 어노테이션](./mcp-annotations-server.md)
- [클라이언트 어노테이션](./mcp-annotations-client.md)
- [예제](./mcp-annotations-examples.md)