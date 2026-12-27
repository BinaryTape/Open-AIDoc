# MCP 註解特殊參數

MCP 註解支援數種特殊參數型別，可為帶有註解的方法提供額外的上下文與功能性。
這些參數由架構自動注入，並會從 JSON schema 產生中排除。

## 特殊參數型別 {#_special_parameter_types}

### MetaProvider {#_metaprovider}

`MetaProvider` 介面為工具、提示詞 (prompt) 和資源宣告中的 `_meta` 欄位提供資料。

#### 概覽 {#_overview}

- 以類別形式實作，並在 `@McpTool(metaProvider = …)`、`@McpPrompt(metaProvider = …)` 或 `@McpResource(metaProvider = …)` 中參照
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

`McpMeta` 類別提供對來自 MCP 請求、通知和結果之元資料的存取途徑。

#### 概覽 {#_overview_2}

- 作為方法參數使用時會自動注入
- 排除在參數數量限制與 JSON schema 產生之外
- 透過 `get(String key)` 方法提供便捷的元資料存取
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
- 自動從請求中接收進度權杖值
- 排除在產生的 JSON schema 之外
- 若未提供進度權杖，則注入 `null`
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
        // 發送初始進度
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

請求上下文物件提供對 MCP 請求資訊及伺服器端操作的統一存取。

#### 概覽 {#_overview_4}

- 提供對請求以及從伺服器到用戶端請求的統一介面
- 作為參數使用時會自動注入
- 排除在 JSON schema 產生之外
- 啟用進階功能，例如記錄、進度通知、取樣 (sampling)、引導 (elicitation) 及根目錄 (roots) 存取
- 需要工作階段：無狀態伺服器會略過宣告此物件的方法，並發出警告

::: info
新版伺服器 (`spring.ai.mcp.server.protocol=MODERN`) 沒有可供回撥的工作階段，因此它會略過宣告 `McpSyncRequestContext`、`McpAsyncRequestContext` 或伺服器交換 (exchange) 的方法，並發出警告。
請在此類伺服器中宣告 `McpModernRequestContext`，並使用 SDK notifier 處理進度，請參閱[請求上下文](../server/modern.md#_request_context)。
:::

#### 上下文 Getter 方法 {#_context_getters}

`McpSyncRequestContext` 與 `McpAsyncRequestContext` 皆公開以下唯讀上下文：

| 方法 | 說明 |
| --- | --- |
| `request()` | 原始 MCP 請求（例如 `CallToolRequest`、`ReadResourceRequest`）。使用 `request().progressToken()` 存取進度權杖。 |
| `exchange()` | 底層伺服器交換 (`McpSyncServerExchange` / `McpAsyncServerExchange`)。 |
| `sessionId()` | 當前工作階段識別碼。 |
| `clientInfo()` | 用戶端實作資訊 (`Implementation`)。 |
| `clientCapabilities()` | 用戶端宣告的功能。 |
| `requestMeta()` | 來自請求 `_meta` 欄位的元資料 Map。若已使用上下文物件，建議優先使用此方法而非注入 `McpMeta`。 |
| `transportContext()` | 傳輸層級的上下文 (`McpTransportContext`)。 |

#### McpSyncRequestContext 功能特性 {#_mcpsyncrequestcontext_features}

```java
public record UserInfo(String name, String email, int age) {}

@McpTool(name = "advanced-tool", description = "Tool with full server capabilities")
public String advancedTool(
        McpSyncRequestContext context,
        @McpToolParam(description = "Input", required = true) String input) {

    // 發送記錄通知
    context.info("Processing: " + input);

    // Ping 用戶端
    context.ping();

    // 發送進度更新
    context.progress(50); // 完成 50%

    // 在使用引導 (elicitation) 之前檢查是否支援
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

    // 在使用取樣 (sampling) 之前檢查是否支援
    if (context.sampleEnabled()) {
        // 請求 LLM 取樣
        CreateMessageResult samplingResult = context.sample(
            s -> s.message("Process: " + input)
                .modelPreferences(pref -> pref.modelHints("gpt-5.4-mini"))
        );
    }

    // 存取用戶端根目錄（僅在具狀態模式下可用）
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
        .then(context.elicitEnabled())
        .flatMap(elicitEnabled -> elicitEnabled
            // 若支援則執行引導 (elicitation)
            ? context.elicit(UserInfo.class)
                .map(result -> result.action() == ElicitResult.Action.ACCEPT
                    ? "Processing for user: " + result.structuredContent().name()
                    : "Processing...")
            : Mono.just("Processing..."))
        .flatMap(msg -> context.sampleEnabled()
            // 若支援則執行取樣 (sampling)
            .flatMap(sampleEnabled -> sampleEnabled
                ? context.sample("Process: " + input).map(result -> "Completed: " + result.content())
                : Mono.just("Completed: " + msg)));
}
```

### McpTransportContext {#_mcptransportcontext}

適用於無狀態操作的輕量級上下文。

#### 概覽 {#_overview_5}

- 提供最小上下文，無需完整的伺服器交換 (exchange)
- 用於無狀態實作中
- 作為參數使用時會自動注入
- 排除在 JSON schema 產生之外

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

    // 若有需要可存取傳輸上下文
    String data = loadData(id);

    return ReadResourceResult.builder(List.of(
        TextResourceContents.builder("stateless://" + id, data).mimeType("text/plain").build()
    )).build();
}
```

### CallToolRequest {#_calltoolrequest}

專供需要存取動態架構完整請求的工具所使用的特殊參數。

#### 概覽 {#_overview_6}

- 提供對完整工具請求的存取
- 支援在執行階段處理動態架構 (dynamic schema)
- 自動注入並排除在架構產生之外
- 適用於可靈活調整以符合不同輸入結構的工具

#### 使用範例 {#_usage_examples}

```java
@McpTool(name = "dynamic-tool", description = "Tool with dynamic schema support")
public CallToolResult processDynamicSchema(CallToolRequest request) {
    Map<String, Object> args = request.arguments();

    // 根據執行階段提供的任何架構進行處理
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

    // 對已知欄位使用型別化參數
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
它包含應用程式隨聊天請求傳遞的項目（例如 `chatClient.prompt(…).toolContext(Map.of("user", userName))`），讓處理常式知道某個請求屬於哪個呼叫端。
此範例採用 `io.modelcontextprotocol.modern.McpSchema` 的現代架構型別；處理常式也可以接受 `io.modelcontextprotocol.spec.McpSchema` 的傳統型別：

```java
@McpElicitation(clients = "tickets")
public ElicitResult confirm(ElicitFormRequest request, ToolContext toolContext) {
    String user = (String) toolContext.getContext().get("user");
    boolean confirmed = askUser(user, request.message());
    return confirmed ? ElicitResult.accept(Map.of("confirmed", true)) : ElicitResult.decline();
}
```

對於使用 MCP 2026-07-28（「現代」）通訊協定修訂版本的連線，兩種用戶端型別都會設定 `ToolContext`。
對於傳統連線（其引導請求和進度通知不與工具呼叫綁定），以及應用程式直接使用的現代用戶端，該值為 `null`。
請參閱[引導與進度處理常式](../client/modern.md#_elicitation_and_progress_handlers)。

## 參數注入規則 {#_parameter_injection_rules}

### 自動注入 {#_automatic_injection}

以下參數由架構自動注入：

1. `McpMeta` - 來自請求 `_meta` 欄位的元資料
2. `@McpProgressToken String` - 進度權杖（若有提供）
3. `McpSyncRequestContext` / `McpAsyncRequestContext` - 統一的請求上下文（建議使用，無狀態伺服器不適用）
4. `McpSyncServerExchange` / `McpAsyncServerExchange` - 底層伺服器交換上下文（僅限具狀態）
5. `McpTransportContext` - 適用於無狀態操作的傳輸上下文
6. `CallToolRequest` - 適用於動態架構的完整工具請求（僅限工具）
7. `ToolContext` - 工具呼叫的工具上下文（僅限用戶端 `@McpElicitation` 和 `@McpProgress` 方法）

現代伺服器會注入專屬型別以取代 3 和 4：`McpModernRequestContext`、SDK 的 `McpRequestContext`、`McpSyncNotifier` 或 `McpAsyncNotifier`，以及現代的 `CallToolRequest`、`ReadResourceRequest` 或 `GetPromptRequest`。
請參閱[工具、資源、提示詞與補全](../server/modern.md#_tools_resources_prompts_and_completions)。

### 架構產生 {#_schema_generation}

特殊參數會從 JSON schema 產生中排除：

- 它們不會出現在工具的輸入架構 (input schema) 中
- 它們不計入參數數量上限
- 它們對 MCP 用戶端不可見

### Null 處理 {#_null_handling}

- `McpMeta` - 絕不為 null；若無元資料則為空物件
- `@McpProgressToken` - 若未提供權杖則可為 null
- 伺服器交換 (Server exchanges) - 在正確設定的情況下絕不為 null
- `CallToolRequest` - 對於工具方法而言絕不為 null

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

### 選擇適當的上下文 {#_choose_the_right_context}

- 在具備工作階段的伺服器上，使用 `McpSyncRequestContext` / `McpAsyncRequestContext` 統一存取請求上下文，並享有便捷的幫助常式
- 當僅需傳輸層級的上下文時，在簡易的無狀態操作中使用 `McpTransportContext`
- 在最單純的情境下，完全省略上下文參數

### 功能支援檢查 {#_capability_checking}

使用用戶端功能前，務必先檢查功能支援性：

```java
@McpTool(name = "capability-aware", description = "Tool that checks capabilities")
public String capabilityAware(
        McpSyncRequestContext context,
        @McpToolParam(description = "Data", required = true) String data) {

    // 在使用引導 (elicitation) 之前檢查是否支援
    if (context.elicitEnabled()) {
        // 可以安全地使用引導
        var result = context.elicit(UserInfo.class);
        // 處理結果...
    }

    // 在使用取樣 (sampling) 之前檢查是否支援
    if (context.sampleEnabled()) {
        // 可以安全地使用取樣
        var samplingResult = context.sample("Process: " + data);
        // 處理結果...
    }

    // 注意：無狀態伺服器會略過宣告 McpSyncRequestContext 的方法，
    // 因此此方法僅會在具備工作階段的伺服器上執行

    return "Processed with capability awareness";
}
```

## 其他資源 {#_additional_resources}

- [MCP 註解概覽](./index.md)
- [伺服器註解](./server.md)
- [用戶端註解](./client.md)
- [範例](./examples.md)