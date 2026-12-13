# MCP 註解特殊參數

MCP 註解支援數種特殊參數型別，可為被註解的方法提供額外的上下文與功能性。
這些參數會由架構自動注入，並在產生 JSON schema 時被排除。

## 特殊參數型別 {#_special_parameter_types}

### MetaProvider {#_metaprovider}

`MetaProvider` 介面為工具 (tool)、提示詞 (prompt) 和資源 (resource) 宣告中的 `_meta` 欄位提供資料。

#### 概覽 {#_overview}

- 實作為在 `@McpTool(metaProvider = …)`、`@McpPrompt(metaProvider = …)` 或 `@McpResource(metaProvider = …)` 中參照的類別
- 允許在啟動時將靜態或計算出的元資料附加至工具／提示詞／資源規格中
- 預設的 `DefaultMetaProvider` 會傳回一個空的 Map（不附加任何 `_meta`）

#### 自訂 MetaProvider {#_custom_metaprovider}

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

相同的模式也適用於 `@McpPrompt` 與 `@McpResource`。

### McpMeta {#_mcpmeta}

`McpMeta` 類別提供對來自 MCP 請求、通知與結果中元資料的存取。

#### 概覽 {#_overview_2}

- 當用作方法參數時會自動注入
- 不計入參數數量限制，且在產生 JSON schema 時被排除
- 透過 `get(String key)` 方法提供對元資料的便捷存取
- 若請求中沒有元資料，則會注入一個空的 `McpMeta` 物件

#### 在工具中的用法 {#_usage_in_tools}

```java
@McpTool(name = "contextual-tool", description = "Tool with metadata access")
public String processWithContext(
        @McpToolParam(description = "Input data", required = true) String data,
        McpMeta meta) {

    // 從請求中存取元資料
    String userId = (String) meta.get("userId");
    String sessionId = (String) meta.get("sessionId");
    String userRole = (String) meta.get("userRole");

    // 使用元資料自訂行為
    if ("admin".equals(userRole)) {
        return processAsAdmin(data, userId);
    } else {
        return processAsUser(data, userId);
    }
}
```

#### 在資源中的用法 {#_usage_in_resources}

```java
@McpResource(uri = "secure-data://{id}", name = "Secure Data")
public ReadResourceResult getSecureData(String id, McpMeta meta) {

    String requestingUser = (String) meta.get("requestingUser");
    String accessLevel = (String) meta.get("accessLevel");

    // 使用元資料檢查存取權限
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

#### 在提示詞中的用法 {#_usage_in_prompts}

```java
@McpPrompt(name = "localized-prompt", description = "Localized prompt generation")
public GetPromptResult localizedPrompt(
        @McpArg(name = "topic", required = true) String topic,
        McpMeta meta) {

    String language = (String) meta.get("language");
    String region = (String) meta.get("region");

    // 根據元資料產生在地化內容
    String message = generateLocalizedMessage(topic, language, region);

    return GetPromptResult.builder(List.of(new PromptMessage(Role.ASSISTANT, TextContent.builder(message).build())))
        .description("Localized Prompt")
        .build();
}
```

### @McpProgressToken {#_mcpprogresstoken}

`@McpProgressToken` 註解用於標記參數以接收來自 MCP 請求的進度權杖 (progress token)。

#### 概覽 {#_overview_3}

- 參數型別應為 `String`
- 自動接收來自請求的進度權杖值
- 在產生的 JSON schema 中被排除
- 若不存在進度權杖，則注入 `null`
- 用於追蹤長時間執行的操作

#### 在工具中的用法 {#_usage_in_tools_2}

```java
@McpTool(name = "long-operation", description = "Long-running operation with progress")
public String performLongOperation(
        @McpProgressToken String progressToken,
        @McpToolParam(description = "Operation name", required = true) String operation,
        @McpToolParam(description = "Duration in seconds", required = true) int duration,
        McpSyncServerExchange exchange) {

    if (progressToken != null) {
        // 傳送初始進度
        exchange.progressNotification(ProgressNotification.builder(progressToken, 0.0)
            .total(1.0).message("Starting " + operation).build());

        // 模擬工作並更新進度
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

#### 在資源中的用法 {#_usage_in_resources_2}

```java
@McpResource(uri = "large-file://{path}", name = "Large File Resource")
public ReadResourceResult getLargeFile(
        @McpProgressToken String progressToken,
        String path,
        McpSyncServerExchange exchange) {

    File file = new File(path);
    long fileSize = file.length();

    if (progressToken != null) {
        // 追蹤檔案讀取進度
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

請求上下文 (Request context) 物件提供對 MCP 請求資訊與伺服器端操作的統一存取。

#### 概覽 {#_overview_4}

- 為有狀態與無狀態操作提供統一介面
- 當用作參數時自動注入
- 在產生 JSON schema 時被排除
- 啟用記錄 (logging)、進度通知、取樣 (sampling)、誘導 (elicitation) 以及根目錄存取等進階功能
- 同時支援有狀態（伺服器交換，server exchange）與無狀態（傳輸上下文，transport context）模式

::: info
現代伺服器 (`spring.ai.mcp.server.protocol=MODERN`) 沒有可供回呼的工作階段，因此它會略過宣告了 `McpSyncRequestContext`、`McpAsyncRequestContext` 或伺服器交換的方法，並發出警告。
在該模式下請宣告 `McpModernRequestContext` 以及用於進度的 SDK 通知器，請參閱[請求上下文](./mcp-modern-server-boot-starter-docs.md#_request_context)。
:::

#### 上下文 Getter 方法 {#_context_getters}

`McpSyncRequestContext` 與 `McpAsyncRequestContext` 皆公開以下唯讀上下文：

| 方法 | 說明 |
| --- | --- |
| `request()` | 原始 MCP 請求（例如 `CallToolRequest`、`ReadResourceRequest`）。使用 `request().progressToken()` 來存取進度權杖。 |
| `exchange()` | 底層伺服器交換 (`McpSyncServerExchange` / `McpAsyncServerExchange`)。僅在有狀態模式下可用；在無狀態模式下為 `null`。 |
| `sessionId()` | 目前的工作階段識別碼。 |
| `clientInfo()` | 用戶端實作資訊 (`Implementation`)。 |
| `clientCapabilities()` | 用戶端宣告的功能。 |
| `requestMeta()` | 來自請求之 `_meta` 欄位的元資料 Map。若已使用上下文物件，建議優先使用此方法而非注入 `McpMeta`。 |
| `transportContext()` | 傳輸層級上下文 (`McpTransportContext`)。 |

#### McpSyncRequestContext 功能特性 {#_mcpsyncrequestcontext_features}

```java
public record UserInfo(String name, String email, int age) {}

@McpTool(name = "advanced-tool", description = "Tool with full server capabilities")
public String advancedTool(
        McpSyncRequestContext context,
        @McpToolParam(description = "Input", required = true) String input) {

    // 傳送記錄通知
    context.info("Processing: " + input);

    // Ping 用戶端
    context.ping();

    // 傳送進度更新
    context.progress(50); // 完成 50%

    // 在使用誘導前檢查是否支援
    if (context.elicitEnabled()) {
        // 向使用者請求額外資訊
        StructuredElicitResult<UserInfo> elicitResult = context.elicit(
            e -> e.message("Need additional information"),
            UserInfo.class
        );

        if (elicitResult.action() == ElicitResult.Action.ACCEPT) {
            UserInfo userInfo = elicitResult.structuredContent();
            // 使用使用者資訊
        }
    }

    // 在使用取樣前檢查是否支援
    if (context.sampleEnabled()) {
        // 請求 LLM 取樣
        CreateMessageResult samplingResult = context.sample(
            s -> s.message("Process: " + input)
                .modelPreferences(pref -> pref.modelHints("gpt-4"))
        );
    }

    // 存取用戶端根目錄（僅在有狀態模式下可用）
    if (context.rootsEnabled()) {
        ListRootsResult roots = context.roots();
        roots.roots().forEach(root -> context.info("Client root: " + root.uri()));
    }

    return "Processed with advanced features";
}
```

#### McpAsyncRequestContext 功能特性 {#_mcpasyncrequestcontext_features}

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
            // 若支援則執行誘導
            if (context.elicitEnabled()) {
                return context.elicitation(UserInfo.class)
                    .map(userInfo -> "Processing for user: " + userInfo.name());
            }
            return Mono.just("Processing...");
        })
        .flatMap(msg -> {
            // 若支援則執行取樣
            if (context.sampleEnabled()) {
                return context.sampling("Process: " + input)
                    .map(result -> "Completed: " + result);
            }
            return Mono.just("Completed: " + msg);
        });
}
```

### McpTransportContext {#_mcptransportcontext}

用於無狀態操作的輕量級上下文。

#### 概覽 {#_overview_5}

- 提供最小限度的上下文，無需完整的伺服器交換
- 用於無狀態實作中
- 當用作參數時自動注入
- 在產生 JSON schema 時被排除

#### 使用範例 {#_usage_example}

```java
@McpTool(name = "stateless-tool", description = "Stateless tool with context")
public String statelessTool(
        McpTransportContext context,
        @McpToolParam(description = "Input", required = true) String input) {

    // 有限的上下文存取
    // 適用於傳輸層級的操作

    return "Processed in stateless mode: " + input;
}

@McpResource(uri = "stateless://{id}", name = "Stateless Resource")
public ReadResourceResult statelessResource(
        McpTransportContext context,
        String id) {

    // 若需要則存取傳輸上下文
    String data = loadData(id);

    return ReadResourceResult.builder(List.of(
        TextResourceContents.builder("stateless://" + id, data).mimeType("text/plain").build()
    )).build();
}
```

### CallToolRequest {#_calltoolrequest}

適用於需要存取具有動態 schema 之完整請求的工具特殊參數。

#### 概覽 {#_overview_6}

- 提供對完整工具請求的存取
- 支援在執行階段處理動態 schema
- 自動注入並在產生 schema 時被排除
- 適用於適應不同輸入 schema 的彈性工具

#### 使用範例 {#_usage_examples}

```java
@McpTool(name = "dynamic-tool", description = "Tool with dynamic schema support")
public CallToolResult processDynamicSchema(CallToolRequest request) {
    Map<String, Object> args = request.arguments();

    // 根據執行階段提供的任何 schema 進行處理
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

#### 混合參數 {#_mixed_parameters}

```java
@McpTool(name = "hybrid-tool", description = "Tool with typed and dynamic parameters")
public String processHybrid(
        @McpToolParam(description = "Operation", required = true) String operation,
        @McpToolParam(description = "Priority", required = false) Integer priority,
        CallToolRequest request) {

    // 對已知欄位使用具型別的參數
    String result = "Operation: " + operation;
    if (priority != null) {
        result += " (Priority: " + priority + ")";
    }

    // 存取額外的動態引數
    Map<String, Object> allArgs = request.arguments();

    // 移除已知參數以僅取得額外參數
    Map<String, Object> additionalArgs = new HashMap<>(allArgs);
    additionalArgs.remove("operation");
    additionalArgs.remove("priority");

    if (!additionalArgs.isEmpty()) {
        result += " with " + additionalArgs.size() + " additional parameters";
    }

    return result;
}
```

#### 搭配進度權杖 {#_with_progress_token}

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

    // 處理動態引數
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

用戶端的 `@McpElicitation` 和 `@McpProgress` 方法可以將其所服務之工具呼叫的 `ToolContext` 作為額外參數。
它保存了應用程式隨聊天請求傳遞的項目，例如 `chatClient.prompt(…).toolContext(Map.of("user", userName))`，以便處理常式知道請求屬於哪個呼叫者。
此範例採用 `io.modelcontextprotocol.modern.McpSchema` 的現代 schema 型別；處理常式也可以採用 `io.modelcontextprotocol.spec.McpSchema` 的舊版型別：

```java
@McpElicitation(clients = "tickets")
public ElicitResult confirm(ElicitFormRequest request, ToolContext toolContext) {
    String user = (String) toolContext.getContext().get("user");
    boolean confirmed = askUser(user, request.message());
    return confirmed ? ElicitResult.accept(Map.of("confirmed", true)) : ElicitResult.decline();
}
```

對於兩種用戶端型別，`ToolContext` 都會針對採用 MCP 2026-07-28（「現代」）通訊協定修訂版的連線進行設定。
對於其誘導請求與進度通知未與工具呼叫繫結的舊版連線，以及應用程式直接使用的現代用戶端，該值為 `null`。
請參閱[誘導與進度處理常式](./mcp-client-boot-starter-docs.md#_elicitation_and_progress_handlers)。

## 參數注入規則 {#_parameter_injection_rules}

### 自動注入 {#_automatic_injection}

以下參數會由架構自動注入：

1. `McpMeta` - 來自請求之 `_meta` 欄位的元資料
2. `@McpProgressToken String` - 進度權杖（如果有的話）
3. `McpSyncRequestContext` / `McpAsyncRequestContext` - 統一請求上下文（建議）
4. `McpSyncServerExchange` / `McpAsyncServerExchange` - 底層伺服器交換上下文（僅限有狀態）
5. `McpTransportContext` - 用於無狀態操作的傳輸上下文
6. `CallToolRequest` - 用於動態 schema 的完整工具請求（僅限工具）
7. `ToolContext` - 工具呼叫的工具上下文（僅限用戶端 `@McpElicitation` 與 `@McpProgress` 方法）

現代伺服器會注入它自己的型別來替代 3 和 4：`McpModernRequestContext`、SDK 的 `McpRequestContext`、`McpSyncNotifier` 或 `McpAsyncNotifier`，以及現代的 `CallToolRequest`、`ReadResourceRequest` 或 `GetPromptRequest`。
請參閱[工具、資源、提示詞與補全](./mcp-modern-server-boot-starter-docs.md#_tools_resources_prompts_and_completions)。

### Schema 產生 {#_schema_generation}

特殊參數在產生 JSON schema 時會被排除：

- 它們不會出現在工具的輸入 schema 中
- 它們不計入參數限制
- 它們對 MCP 用戶端不可見

### Null 處理 {#_null_handling}

- `McpMeta` - 絕不為 null，若無元資料則為空物件
- `@McpProgressToken` - 若未提供權杖則可能為 null
- 伺服器交換 (Server exchanges) - 正確設定時絕不為 null
- `CallToolRequest` - 對於工具方法絕不為 null

## 最佳實務 {#_best_practices}

### 使用 McpMeta 取得上下文 {#_use_mcpmeta_for_context}

```java
@McpTool(name = "context-aware", description = "Context-aware tool")
public String contextAware(
        @McpToolParam(description = "Data", required = true) String data,
        McpMeta meta) {

    // 務必檢查元資料中的 null 值
    String userId = (String) meta.get("userId");
    if (userId == null) {
        userId = "anonymous";
    }

    return processForUser(data, userId);
}
```

### 進度權杖 Null 檢查 {#_progress_token_null_checks}

```java
@McpTool(name = "safe-progress", description = "Safe progress handling")
public String safeProgress(
        @McpProgressToken String progressToken,
        @McpToolParam(description = "Task", required = true) String task,
        McpSyncServerExchange exchange) {

    // 務必檢查進度權杖是否可用
    if (progressToken != null) {
        exchange.progressNotification(ProgressNotification.builder(progressToken, 0.0)
            .total(1.0).message("Starting").build());
    }

    // 執行工作...

    if (progressToken != null) {
        exchange.progressNotification(ProgressNotification.builder(progressToken, 1.0)
            .total(1.0).message("Complete").build());
    }

    return "Task completed";
}
```

### 選擇合適的上下文 {#_choose_the_right_context}

- 使用 `McpSyncRequestContext` / `McpAsyncRequestContext` 來統一存取請求上下文，並透過便捷的輔助方法同時支援有狀態與無狀態操作
- 當只需要傳輸層級上下文時，對簡單的無狀態操作使用 `McpTransportContext`
- 在最簡單的情況下，可完全省略上下文參數

### 功能支援檢查 {#_capability_checking}

在使用用戶端功能之前，務必檢查功能支援情況：

```java
@McpTool(name = "capability-aware", description = "Tool that checks capabilities")
public String capabilityAware(
        McpSyncRequestContext context,
        @McpToolParam(description = "Data", required = true) String data) {

    // 在使用誘導前檢查是否支援
    if (context.elicitEnabled()) {
        // 可安全使用誘導
        var result = context.elicit(UserInfo.class);
        // 處理結果...
    }

    // 在使用取樣前檢查是否支援
    if (context.sampleEnabled()) {
        // 可安全使用取樣
        var samplingResult = context.sample("Process: " + data);
        // 處理結果...
    }

    // 注意：無狀態伺服器不支援雙向操作
    // （roots、誘導、取樣），且在這些檢查中將傳回 false

    return "Processed with capability awareness";
}
```

## 其他資源 {#_additional_resources}

- [MCP 註解概覽](./mcp-annotations-overview.md)
- [伺服器註解](./mcp-annotations-server.md)
- [用戶端註解](./mcp-annotations-client.md)
- [範例](./mcp-annotations-examples.md)