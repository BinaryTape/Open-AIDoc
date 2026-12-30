# MCP 注解特殊形参

MCP 注解支持多种特殊形参类型，用于为带有注解的方法提供额外的上下文和功能性。
这些形参由框架自动注入，并会从生成的 JSON 架构中排除。

## 特殊形参类型 {#_special_parameter_types}

### MetaProvider {#_metaprovider}

`MetaProvider` 接口用于为工具、提示词和资源声明中的 `_meta` 字段提供数据。

#### 概述 {#_overview}

- 作为在 `@McpTool(metaProvider = …)`、`@McpPrompt(metaProvider = …)` 或 `@McpResource(metaProvider = …)` 中引用的类来实现
- 允许在启动时为工具/提示词/资源规范附加静态或计算出的元数据
- 默认的 `DefaultMetaProvider` 返回一个空 Map（不追加 `_meta`）

#### 自定义 MetaProvider {#_custom_metaprovider}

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

相同的模式也适用于 `@McpPrompt` 和 `@McpResource`。

### McpMeta {#_mcpmeta}

`McpMeta` 类提供了从 MCP 请求、通知和结果中访问元数据的方法。

#### 概述 {#_overview_2}

- 用作方法形参时会自动注入
- 不计入形参数量限制，并从生成的 JSON 架构中排除
- 通过 `get(String key)` 方法提供对元数据的便捷访问
- 如果请求中不存在元数据，则会注入一个空的 `McpMeta` 对象

#### 在工具中的用法 {#_usage_in_tools}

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

#### 在资源中的用法 {#_usage_in_resources}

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

#### 在提示词中的用法 {#_usage_in_prompts}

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

`@McpProgressToken` 注解用于标记一个形参以接收来自 MCP 请求的进度令牌。

#### 概述 {#_overview_3}

- 形参类型应为 `String`
- 自动从请求中接收进度令牌的值
- 从生成的 JSON 架构中排除
- 如果未提供进度令牌，则注入 `null`
- 用于跟踪长时间运行的操作

#### 在工具中的用法 {#_usage_in_tools_2}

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

#### 在资源中的用法 {#_usage_in_resources_2}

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

请求上下文对象提供了对 MCP 请求信息以及服务器端操作的统一访问。

#### 概述 {#_overview_4}

- 为请求以及从服务器发往客户端的请求提供统一的接口
- 用作形参时会自动注入
- 从 JSON 架构生成中排除
- 支持日志记录、进度通知、采样（sampling）、引出（elicitation）以及 roots 访问等高级功能
- 需要会话：无状态服务器会跳过声明了该形参的方法并发出警告

::: info
现代服务器（`spring.ai.mcp.server.protocol=MODERN`）没有可用于回调的会话，因此它会跳过声明了 `McpSyncRequestContext`、`McpAsyncRequestContext` 或服务器 exchange 的方法，并发出警告。
在此类服务器中应声明 `McpModernRequestContext`，并使用 SDK 的通知器来发送进度，请参阅[请求上下文](../server/modern.md#_request_context)。
:::

#### 上下文 Getter 方法 {#_context_getters}

`McpSyncRequestContext` 和 `McpAsyncRequestContext` 均公开了以下只读上下文：

| 方法 | 描述 |
| --- | --- |
| `request()` | 原始 MCP 请求（例如 `CallToolRequest`、`ReadResourceRequest`）。使用 `request().progressToken()` 访问进度令牌。 |
| `exchange()` | 底层的服务器 exchange（`McpSyncServerExchange` / `McpAsyncServerExchange`）。 |
| `sessionId()` | 当前会话标识符。 |
| `clientInfo()` | 客户端实现信息（`Implementation`）。 |
| `clientCapabilities()` | 客户端声明的功能能力。 |
| `requestMeta()` | 来自请求的 `_meta` 字段的元数据 Map。在已使用上下文对象时，推荐使用此方法替代注入 `McpMeta`。 |
| `transportContext()` | 传输层上下文（`McpTransportContext`）。 |

#### McpSyncRequestContext 功能 {#_mcpsyncrequestcontext_features}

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
                .modelPreferences(pref -> pref.modelHints("gpt-5.4-mini"))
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

#### McpAsyncRequestContext 功能 {#_mcpasyncrequestcontext_features}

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
            // Perform elicitation if supported
            ? context.elicit(UserInfo.class)
                .map(result -> result.action() == ElicitResult.Action.ACCEPT
                    ? "Processing for user: " + result.structuredContent().name()
                    : "Processing...")
            : Mono.just("Processing..."))
        .flatMap(msg -> context.sampleEnabled()
            // Perform sampling if supported
            .flatMap(sampleEnabled -> sampleEnabled
                ? context.sample("Process: " + input).map(result -> "Completed: " + result.content())
                : Mono.just("Completed: " + msg)));
}
```

### McpTransportContext {#_mcptransportcontext}

适用于无状态操作的轻量级上下文。

#### 概述 {#_overview_5}

- 提供最小化上下文，无需完整的服务器 exchange
- 用于无状态实现
- 用作形参时会自动注入
- 从 JSON 架构生成中排除

#### 使用示例 {#_usage_example}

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

适用于需要访问带有动态架构的完整请求的工具特殊形参。

#### 概述 {#_overview_6}

- 提供对完整工具请求的访问
- 支持在运行时处理动态架构
- 自动注入并从架构生成中排除
- 适用于适应不同输入架构的灵活工具

#### 使用示例 {#_usage_examples}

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

#### 混合形参 {#_mixed_parameters}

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

#### 结合进度令牌 {#_with_progress_token}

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

客户端的 `@McpElicitation` 和 `@McpProgress` 方法可以接收所服务的工具调用的 `ToolContext` 作为附加形参。
它保存了应用程序随聊天请求传递的条目，例如 `chatClient.prompt(…).toolContext(Map.of("user", userName))`，以便处理程序知道请求属于哪个调用方。
该示例采用了 `io.modelcontextprotocol.modern.McpSchema` 的现代架构类型；处理程序也可以采用 `io.modelcontextprotocol.spec.McpSchema` 的旧版类型：

```java
@McpElicitation(clients = "tickets")
public ElicitResult confirm(ElicitFormRequest request, ToolContext toolContext) {
    String user = (String) toolContext.getContext().get("user");
    boolean confirmed = askUser(user, request.message());
    return confirmed ? ElicitResult.accept(Map.of("confirmed", true)) : ElicitResult.decline();
}
```

对于使用 MCP 2026-07-28（“现代”）协议版本的连接，无论哪种客户端类型，都会设置 `ToolContext`。
对于旧版连接（其引出请求和进度通知未与工具调用绑定）以及应用程序直接使用的现代客户端，该值为 `null`。
请参阅[引出与进度处理程序](../client/modern.md#_elicitation_and_progress_handlers)。

## 形参注入规则 {#_parameter_injection_rules}

### 自动注入 {#_automatic_injection}

框架会自动注入以下形参：

1. `McpMeta` - 来自请求的 `_meta` 字段的元数据
2. `@McpProgressToken String` - 进度令牌（若可用）
3. `McpSyncRequestContext` / `McpAsyncRequestContext` - 统一请求上下文（推荐，不可用于无状态服务器）
4. `McpSyncServerExchange` / `McpAsyncServerExchange` - 底层服务器 exchange 上下文（仅限有状态）
5. `McpTransportContext` - 用于无状态操作的传输上下文
6. `CallToolRequest` - 用于动态架构的完整工具请求（仅限工具）
7. `ToolContext` - 工具调用的上下文（仅限客户端 `@McpElicitation` 和 `@McpProgress` 方法）

现代服务器会注入自身拥有的类型来替代 3 和 4：`McpModernRequestContext`、SDK 的 `McpRequestContext`、`McpSyncNotifier` 或 `McpAsyncNotifier`，以及现代的 `CallToolRequest`、`ReadResourceRequest` 或 `GetPromptRequest`。
请参阅[工具、资源、提示词与补全](../server/modern.md#_tools_resources_prompts_and_completions)。

### 架构生成 {#_schema_generation}

特殊形参会从 JSON 架构生成中排除：

- 它们不会出现在工具的输入架构中
- 它们不计入形参数量限制
- 它们对 MCP 客户端不可见

### Null 处理 {#_null_handling}

- `McpMeta` - 绝不为 null，若无元数据则为空对象
- `@McpProgressToken` - 如果未提供令牌，则可以为 null
- 服务器 exchange - 正确配置时绝不为 null
- `CallToolRequest` - 对于工具方法绝不为 null

## 最佳做法 {#_best_practices}

### 使用 McpMeta 获取上下文 {#_use_mcpmeta_for_context}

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

### 进度令牌 Null 检查 {#_progress_token_null_checks}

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

### 选择正确的上下文 {#_choose_the_right_context}

- 在具有会话的服务器上，使用 `McpSyncRequestContext` / `McpAsyncRequestContext` 统一访问请求上下文并使用便捷的辅助方法
- 当仅需要传输层上下文时，使用 `McpTransportContext` 进行简单的无状态操作
- 对于最简单的场景，可以完全省略上下文形参

### 功能能力检查 {#_capability_checking}

在使用客户端功能之前，务必检查是否支持该功能能力：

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

    // Note: stateless servers skip methods that declare McpSyncRequestContext,
    // so this method runs only on servers with sessions

    return "Processed with capability awareness";
}
```

## 其他资源 {#_additional_resources}

- [MCP 注解概述](./index.md)
- [服务器注解](./server.md)
- [客户端注解](./client.md)
- [示例](./examples.md)