# MCP 伺服器註解

MCP 伺服器註解提供了一種宣告式方法，使用 Java 註解來實作 MCP 伺服器功能性。
這些註解簡化了工具、資源、提示詞（prompts）以及補全處理常式的建立流程。

## 伺服器註解 {#_server_annotations}

### @McpTool {#_mcptool}

`@McpTool` 註解將方法標記為 MCP 工具實作，並具備自動產生 JSON schema 的功能。

#### 基本用法 {#_basic_usage}

```java
@Component
public class CalculatorTools {

    @McpTool(name = "add", description = "Add two numbers together")
    public int add(
            @McpToolParam(description = "First number", required = true) int a,
            @McpToolParam(description = "Second number", required = true) int b) {
        return a + b;
    }
}
```

#### 註解屬性 {#_annotation_attributes}

`@McpTool` 註解支援以下屬性：

| 屬性 | 預設值 | 說明 |
| --- | --- | --- |
| `name` | 方法名稱 | 工具識別符號。若未提供，預設為方法名稱。 |
| `description` | `""` | 工具的人類可讀描述。 |
| `title` | `""` | 專為 UI 與終端使用者上下文設計 — 針對人類可讀性進行最佳化。若未提供，則使用 `name` 進行顯示。（優先順序：`annotations.title` &gt; `title` &gt; `name`） |
| `generateOutputSchema` | `false` | 若為 `true`，自動為非基本傳回型別產生 JSON 輸出 schema。 |
| `annotations` | `@McpAnnotations` | 給用戶端的額外提示（請參閱下方的工具註解）。 |
| `metaProvider` | `DefaultMetaProvider.class` | 實作 `MetaProvider` 的類別，為工具宣告中的 `_meta` 欄位提供資料。 |
| `icons` | `{}` | 在工具定義中發佈的選填 `@McpIcon` 項目（`src`、`mimeType`、`sizes`、`theme`）。 |
| `requiredCapabilities` | `{}` | 工具運作不可或缺的 `McpClientCapability` 值（`ELICITATION_FORM`、`ELICITATION_URL`、`SAMPLING`、`ROOTS`）。現代伺服器在方法執行前會以 `-32021` 拒絕未宣告這些功能特性的請求；舊版伺服器則會忽略此屬性並發出警告。 |

#### 工具註解（提示） {#_tool_annotations_hints}

```java
@McpTool(name = "calculate-area",
         description = "Calculate the area of a rectangle",
         title = "Rectangle Area Calculator",
         generateOutputSchema = true,
         annotations = @McpTool.McpAnnotations(
             title = "Rectangle Area Calculator",
             readOnlyHint = true,
             destructiveHint = false,
             idempotentHint = true
         ))
public AreaResult calculateRectangleArea(
        @McpToolParam(description = "Width", required = true) double width,
        @McpToolParam(description = "Height", required = true) double height) {

    return new AreaResult(width * height, "square units");
}
```

巢狀註解 `McpAnnotations` 提供了用戶端提示：

| 提示 | 預設值 | 說明 |
| --- | --- | --- |
| `title` | `""` | 工具的人類可讀標題。 |
| `readOnlyHint` | `false` | 若為 `true`，工具不會修改其環境。 |
| `destructiveHint` | `true` | 若為 `true`，工具可能會執行破壞性更新（僅在 `readOnlyHint == false` 時有意義）。 |
| `idempotentHint` | `false` | 若為 `true`，使用相同引數呼叫不會產生額外效果（僅在 `readOnlyHint == false` 時有意義）。 |
| `openWorldHint` | `true` | 若為 `true`，工具可能會與外部實體互動（例如 Web 搜尋）。若為 `false`，則領域為封閉的。 |

#### 搭配請求上下文 {#_with_request_context}

工具可以存取請求上下文以執行進階操作：

```java
@McpTool(name = "process-data", description = "Process data with request context")
public String processData(
        McpSyncRequestContext context,
        @McpToolParam(description = "Data to process", required = true) String data) {

    // 發送記錄通知
    context.info("Processing data: " + data);

    // 發送進度通知（使用便利方法）
    context.progress(p -> p.progress(0.5).total(1.0).message("Processing..."));

    // Ping 用戶端
    context.ping();

    return "Processed: " + data.toUpperCase();
}
```

#### 動態 Schema 支援 {#_dynamic_schema_support}

工具可以接受 `CallToolRequest` 以處理執行階段 schema：

```java
@McpTool(name = "flexible-tool", description = "Process dynamic schema")
public CallToolResult processDynamic(CallToolRequest request) {
    Map<String, Object> args = request.arguments();

    // 根據執行階段 schema 進行處理
    String result = "Processed " + args.size() + " arguments dynamically";

    return CallToolResult.builder()
        .addTextContent(result)
        .build();
}
```

#### 進度追蹤 {#_progress_tracking}

工具可以接收進度權杖，以追蹤長時間執行的操作：

```java
@McpTool(name = "long-task", description = "Long-running task with progress")
public String performLongTask(
        McpSyncRequestContext context,
        @McpToolParam(description = "Task name", required = true) String taskName) {

    // 從上下文中存取進度權杖
    Object progressToken = context.request().progressToken();

    if (progressToken != null) {
        context.progress(p -> p.progress(0.0).total(1.0).message("Starting task"));

        // 執行工作...

        context.progress(p -> p.progress(1.0).total(1.0).message("Task completed"));
    }

    return "Task " + taskName + " completed";
}
```

#### 例外處理 {#_exception_handling}

`@McpTool` 方法擲出的例外遵循與一般 [Spring AI `@Tool` 方法](../../tools/reference.md#exception-handling) 相同的約定。

- `RuntimeException` 會轉換為錯誤的 `CallToolResult` 並傳遞給模型，模型可以對其進行推論或重試。
- 宣告的受檢例外或 `Error` 會向上傳播並使工具呼叫失敗，因此不會傳遞給模型。

換句話說，如果您不希望失敗傳遞至模型，請在工具方法簽章中宣告受檢例外並將其擲出。

```java
@McpTool(name = "read-file", description = "Read a file from disk")
public String readFile(@McpToolParam(description = "Path", required = true) String path) throws IOException {
    // IOException 會向上傳播並使工具呼叫失敗，
    // 而不是作為錯誤結果傳送回模型。
    return Files.readString(Path.of(path));
}
```

相反地，`RuntimeException` 會作為錯誤結果回報給模型，以便其進行復原。

```java
@McpTool(name = "divide", description = "Divide two numbers")
public double divide(int a, int b) {
    if (b == 0) {
        // 作為錯誤結果傳遞給模型。
        throw new IllegalArgumentException("Cannot divide by zero");
    }
    return (double) a / b;
}
```

::: info
協定層級的 `McpError` 例外（例如用於 URL 引出與其他 MCP 協定流程的例外）始終會傳播到 MCP 協定層，而不是轉換為錯誤的 `CallToolResult`。
無論 `McpError` 是直接擲出，還是透過反應式傳回型別（`Mono` 或 `Flux`）發出，此規則均適用。
:::

### @McpResource {#_mcpresource}

`@McpResource` 註解透過 URI 範本提供對資源的存取。

#### 註解屬性 {#_annotation_attributes_2}

| 屬性 | 預設值 | 說明 |
| --- | --- | --- |
| `uri` | `""` | 資源的 URI（或 URI 範本）。使用 `{varName}` 表示範本變數。 |
| `name` | `""` | 程式化識別符號。在缺少 `title` 時也用作顯示名稱。 |
| `title` | `""` | 用於顯示目的的選用人類可讀名稱。 |
| `description` | `""` | 描述該資源所代表的內容。 |
| `mimeType` | `"text/plain"` | 資源內容的 MIME 類型。 |
| `metaProvider` | `DefaultMetaProvider.class` | 實作 `MetaProvider` 的類別，為 `_meta` 欄位提供資料。 |
| `annotations` | `@McpAnnotations(…)` | 用於受眾、優先級和最後修改中繼資料的用戶端註解。 |
| `ttlMs` | `0` | 用戶端可以快取讀取結果的時間（毫秒）。僅由現代（`protocol=MODERN`）伺服器傳輸；否則會被忽略並發出警告。 |
| `cacheScope` | `CacheScope.PRIVATE` | 快取的讀取結果是否可以跨授權上下文共享（`PUBLIC`）或不共享（`PRIVATE`）。僅由現代伺服器傳輸。 |
| `icons` | `{}` | 在資源定義中發佈的選填 `@McpIcon` 項目。 |
| `size` | `-1` | 已知時的資源內容大小（位元組）；`-1` 表示未設定。 |
| `requiredCapabilities` | `{}` | 資源運作不可或缺的 `McpClientCapability` 值（`ELICITATION_FORM`、`ELICITATION_URL`、`SAMPLING`、`ROOTS`）。現代伺服器在方法執行前會以 `-32021` 拒絕未宣告這些功能特性的請求；舊版伺服器則會忽略此屬性並發出警告。 |

針對資源的巢狀 `McpAnnotations` 支援：

| 屬性 | 預設值 | 說明 |
| --- | --- | --- |
| `audience` | `{Role.USER}` | 描述目標消費者（`Role.USER`、`Role.ASSISTANT`，或兩者皆是）。 |
| `priority` | `0.5` | 重要性從 `0.0`（最低）到 `1.0`（最高）。值為 `1.0` 表示實質上為必要。 |
| `lastModified` | `""` | 資源最後修改的 ISO 8601 日期時間。 |

#### 基本用法 {#_basic_usage_2}

```java
@Component
public class ResourceProvider {

    @McpResource(
        uri = "config://{key}",
        name = "Configuration",
        title = "App Configuration",
        description = "Provides configuration data")
    public String getConfig(String key) {
        return configData.get(key);
    }
}
```

#### 搭配 ReadResourceResult {#_with_readresourceresult}

```java
@McpResource(
    uri = "user-profile://{username}",
    name = "User Profile",
    description = "Provides user profile information")
public ReadResourceResult getUserProfile(String username) {
    String profileData = loadUserProfile(username);

    return ReadResourceResult.builder(List.of(
        TextResourceContents.builder(
            "user-profile://" + username,
            profileData).mimeType("application/json").build()
    )).build();
}
```

#### 搭配請求上下文 {#_with_request_context_2}

```java
@McpResource(
    uri = "data://{id}",
    name = "Data Resource",
    description = "Resource with request context")
public ReadResourceResult getData(
        McpSyncRequestContext context,
        String id) {

    // 使用便利方法發送記錄通知
    context.info("Accessing resource: " + id);

    // Ping 用戶端
    context.ping();

    String data = fetchData(id);

    return ReadResourceResult.builder(List.of(
        TextResourceContents.builder("data://" + id, data).mimeType("text/plain").build()
    )).build();
}
```

### @McpPrompt {#_mcpprompt}

`@McpPrompt` 註解用於產生 AI 互動的提示訊息。

#### 註解屬性 {#_annotation_attributes_3}

| 屬性 | 預設值 | 說明 |
| --- | --- | --- |
| `name` | `""` | 提示詞的唯一識別符號。 |
| `title` | `""` | 用於顯示目的的選用人類可讀名稱。 |
| `description` | `""` | 選用的人類可讀描述。 |
| `metaProvider` | `DefaultMetaProvider.class` | 實作 `MetaProvider` 的類別，為 `_meta` 欄位提供資料。 |
| `icons` | `{}` | 在提示詞定義中發佈的選填 `@McpIcon` 項目。 |
| `requiredCapabilities` | `{}` | 提示詞運作不可或缺的 `McpClientCapability` 值（`ELICITATION_FORM`、`ELICITATION_URL`、`SAMPLING`、`ROOTS`）。現代伺服器在方法執行前會以 `-32021` 拒絕未宣告這些功能特性的請求；舊版伺服器則會忽略此屬性並發出警告。 |

`@McpArg` 接受 `name`、`description`、`required`，以及自 2.1.0 起支援的 `title`（引數的顯示名稱）。
`@McpToolParam` 接受 `description`、`required`，以及自 2.1.0 起支援的 `header`：當設定為 `true` 時，參數的 schema 會帶有 `x-mcp-header: <name>`，因此串流 HTTP 用戶端也會將其作為 `Mcp-Param-<name>` 標頭發送，現代傳輸方式會將其傳遞給 SDK：若呼叫缺少該標頭或標頭與引數不一致，將以 `-32020` 拒絕，因此該標頭對該工具而言是強制的（僅限 schema 型別為 `string`、`integer` 或 `boolean` 的參數，包括列舉；其他型別在啟動時會被拒絕）。
該關鍵字由 2026-07-28 修訂版定義，但 schema 產生器是共享的，因此舊版與無狀態伺服器也會發佈它。
較早修訂版的用戶端會忽略未知的關鍵字，且型別限制會在每種伺服器類型啟動時套用。

#### 基本用法 {#_basic_usage_3}

```java
@Component
public class PromptProvider {

    @McpPrompt(
        name = "greeting",
        description = "Generate a greeting message")
    public GetPromptResult greeting(
            @McpArg(name = "name", description = "User's name", required = true)
            String name) {

        String message = "Hello, " + name + "! How can I help you today?";

        return GetPromptResult.builder(List.of(new PromptMessage(Role.ASSISTANT, TextContent.builder(message).build())))
            .description("Greeting")
            .build();
    }
}
```

#### 搭配選用引數 {#_with_optional_arguments}

```java
@McpPrompt(
    name = "personalized-message",
    description = "Generate a personalized message")
public GetPromptResult personalizedMessage(
        @McpArg(name = "name", required = true) String name,
        @McpArg(name = "age", required = false) Integer age,
        @McpArg(name = "interests", required = false) String interests) {

    StringBuilder message = new StringBuilder();
    message.append("Hello, ").append(name).append("!\n\n");

    if (age != null) {
        message.append("At ").append(age).append(" years old, ");
        // 新增特定年齡的內容
    }

    if (interests != null && !interests.isEmpty()) {
        message.append("Your interest in ").append(interests);
        // 新增特定興趣的內容
    }

    return GetPromptResult.builder(List.of(new PromptMessage(Role.ASSISTANT, TextContent.builder(message.toString()).build())))
        .description("Personalized Message")
        .build();
}
```

### @McpComplete {#_mcpcomplete}

`@McpComplete` 註解為提示詞和資源 URI 範本提供自動補全功能。

請使用 `prompt` 或 `uri` 屬性其中之一 — 請勿同時使用兩者：

- `prompt` — 補全指定提示詞的引數
- `uri` — 補全指定資源 URI 的 URI 範本運算式

::: info
在現代伺服器（`spring.ai.mcp.server.protocol=MODERN`）上，補全功能屬於其對應的提示詞或範本。
指定的提示詞必須是 `@McpPrompt` 方法，且 URI 必須是 `@McpResource` URI 範本，否則應用程式將無法啟動，且伺服器僅會補全該提示詞或範本所宣告的引數。
若補全對應的提示詞或範本方法被跳過（例如因為不支援的傳回型別），該補全也會被跳過並發出警告。
請參閱[補全](../server/modern.md#_completions)。
:::

#### 提示詞引數補全 {#_prompt_argument_completion}

```java
@Component
public class CompletionProvider {

    @McpComplete(prompt = "city-search")
    public List<String> completeCityName(String prefix) {
        return cities.stream()
            .filter(city -> city.toLowerCase().startsWith(prefix.toLowerCase()))
            .limit(10)
            .toList();
    }
}
```

#### 資源 URI 補全 {#_resource_uri_completion}

```java
@McpComplete(uri = "config://{key}")
public List<String> completeConfigKey(String prefix) {
    return configKeys.stream()
        .filter(key -> key.startsWith(prefix))
        .limit(10)
        .toList();
}
```

#### 搭配 CompleteRequest.CompleteArgument {#_with_completerequest_completeargument}

```java
@McpComplete(prompt = "travel-planner")
public List<String> completeTravelDestination(CompleteRequest.CompleteArgument argument) {
    String prefix = argument.value().toLowerCase();
    String argumentName = argument.name();

    // 根據引數名稱提供不同的補全
    if ("city".equals(argumentName)) {
        return completeCities(prefix);
    } else if ("country".equals(argumentName)) {
        return completeCountries(prefix);
    }

    return List.of();
}
```

#### 搭配 CompleteResult {#_with_completeresult}

```java
@McpComplete(prompt = "code-completion")
public CompleteResult completeCode(String prefix) {
    List<String> completions = generateCodeCompletions(prefix);

    return new CompleteResult(
        new CompleteResult.CompleteCompletion(
            completions,
            completions.size(),  // 總數
            hasMoreCompletions   // hasMore 旗標
        )
    );
}
```

## 無狀態與具狀態實作比較 {#_stateless_vs_stateful_implementations}

### 統一請求上下文（推薦） {#_unified_request_context_recommended}

使用 `McpSyncRequestContext` 或 `McpAsyncRequestContext` 取得統一的介面，以存取請求、用戶端功能特性以及伺服器傳送給用戶端的請求。
它們需要工作階段，因此無狀態伺服器會跳過宣告它們的方法，並發出警告：

```java
public record UserInfo(String name, String email, int age) {}

@McpTool(name = "unified-tool", description = "Tool with unified request context")
public String unifiedTool(
        McpSyncRequestContext context,
        @McpToolParam(description = "Input", required = true) String input) {

    // 存取請求與中繼資料
    Object progressToken = context.request().progressToken();

    // 使用便利方法進行記錄
    context.info("Processing: " + input);

    // 進度通知（注意：用戶端應隨請求設定進度權杖，以便能夠接收進度更新）
    context.progress(50); // 簡易百分比

    // Ping 用戶端
    context.ping();

    // 在使用前檢查功能特性
    if (context.elicitEnabled()) {
        // 請求使用者輸入（僅限具狀態模式）
        StructuredElicitResult<UserInfo> elicitResult = context.elicit(UserInfo.class);
        if (elicitResult.action() == ElicitResult.Action.ACCEPT) {
            // 使用引出的資料
        }
    }

    if (context.sampleEnabled()) {
        // 請求 LLM 取樣（僅限具狀態模式）
        CreateMessageResult samplingResult = context.sample("Generate response");
        // 使用取樣結果
    }

    // 存取根目錄（僅限具狀態模式）
    if (context.rootsEnabled()) {
        ListRootsResult roots = context.roots();
        roots.roots().forEach(root -> context.info("Root: " + root.uri()));
    }

    return "Processed with unified context";
}
```

### 簡易操作（無上下文） {#_simple_operations_no_context}

對於簡易操作，您可以完全省略上下文參數：

```java
@McpTool(name = "simple-add", description = "Simple addition")
public int simpleAdd(
        @McpToolParam(description = "First number", required = true) int a,
        @McpToolParam(description = "Second number", required = true) int b) {
    return a + b;
}
```

### 輕量級無狀態（搭配 McpTransportContext） {#_lightweight_stateless_with_mcptransportcontext}

對於需要極簡傳輸上下文的無狀態操作：

```java
@McpTool(name = "stateless-tool", description = "Stateless with transport context")
public String statelessTool(
        McpTransportContext context,
        @McpToolParam(description = "Input", required = true) String input) {
    // 僅存取傳輸層級的上下文
    // 不支援雙向操作（根目錄、引出、取樣）
    return "Processed: " + input;
}
```

::: warning
***無狀態伺服器不支援雙向操作：***
:::

因此，在無狀態模式下使用 `McpSyncRequestContext` 或 `McpAsyncRequestContext` 的方法將會被忽略。

## 依伺服器類型進行方法篩選 {#_method_filtering_by_server_type}

MCP 註解架構會根據伺服器類型與方法特性自動篩選已註解的方法。
這可確保針對每種伺服器設定僅註冊適當的方法。
系統會為每個被篩選掉的方法記錄一則警告，以協助進行偵錯。

### 同步與非同步篩選 {#_synchronous_vs_asynchronous_filtering}

#### 同步伺服器 {#_synchronous_servers}

同步伺服器（以 `spring.ai.mcp.server.type=SYNC` 設定）使用同步提供程式，這些提供程式：

- ***接受***具有非反應式傳回型別的方法：

  - 基本型別（`int`、`double`、`boolean`）
  - 物件型別（`String`、`Integer`、自訂 POJO）
  - MCP 型別（`CallToolResult`、`ReadResourceResult`、`GetPromptResult`、`CompleteResult`）
  - 集合（`List<String>`、`Map<String, Object>`）

- ***篩選排除***具有反應式傳回型別的方法：

  - `Mono<T>`
  - `Flux<T>`
  - `Publisher<T>`

```java
@Component
public class SyncTools {

    @McpTool(name = "sync-tool", description = "Synchronous tool")
    public String syncTool(String input) {
        // 此方法「將會」在同步伺服器上註冊
        return "Processed: " + input;
    }

    @McpTool(name = "async-tool", description = "Async tool")
    public Mono<String> asyncTool(String input) {
        // 此方法將在同步伺服器上被「篩選排除」
        // 系統將記錄一則警告
        return Mono.just("Processed: " + input);
    }
}
```

::: info
在現代伺服器（`spring.ai.mcp.server.protocol=MODERN`）上，同步提供程式也會篩選排除傳回 `CompletableFuture` 或 `CompletionStage` 的方法，因為它們無法等待這些方法完成。
:::

#### 非同步伺服器 {#_asynchronous_servers}

非同步伺服器（以 `spring.ai.mcp.server.type=ASYNC` 設定）使用非同步提供程式，這些提供程式：

- ***接受***具有反應式傳回型別的方法：

  - `Mono<T>`（用於單一結果）
  - `Flux<T>`（用於串流結果）
  - `Publisher<T>`（通用反應式型別）

- ***篩選排除***具有非反應式傳回型別的方法：

  - 基本型別
  - 物件型別
  - 集合
  - MCP 結果型別

```java
@Component
public class AsyncTools {

    @McpTool(name = "async-tool", description = "Async tool")
    public Mono<String> asyncTool(String input) {
        // 此方法「將會」在非同步伺服器上註冊
        return Mono.just("Processed: " + input);
    }

    @McpTool(name = "sync-tool", description = "Sync tool")
    public String syncTool(String input) {
        // 此方法將在非同步伺服器上被「篩選排除」
        // 系統將記錄一則警告
        return "Processed: " + input;
    }
}
```

::: info
設定為 `type=ASYNC` 的現代伺服器（`spring.ai.mcp.server.protocol=MODERN`）是例外：它同時也支援非反應式方法，且其串流參數為 SDK 的 `McpAsyncNotifier`。
宣告傳回 `Flux` 的方法會導致應用程式在啟動時失敗，因為一個 MCP 請求只有一個結果；請改為傳回結果的 `Mono`，例如 `Mono<List<String>>`。
非反應式方法會在 Reactor 的 `boundedElastic` 排程器上執行，或者當傳輸以阻塞方式處理請求時（如 WebMVC 傳輸），會在呼叫執行緒上執行。
宣告了另一種程式設計模型之通知程式的方法將被跳過並發出警告。
請參閱 [MCP 2026-07-28（「現代」）伺服器](../server/modern.md)。
:::

### 具狀態與無狀態篩選 {#_stateful_vs_stateless_filtering}

#### 具狀態伺服器 {#_stateful_servers}

具狀態伺服器支援雙向通訊，並接受帶有以下特徵的方法：

- ***雙向上下文參數***：

  - `McpSyncRequestContext`（用於同步操作）
  - `McpAsyncRequestContext`（用於非同步操作）
  - `McpSyncServerExchange`（舊版，用於同步操作）
  - `McpAsyncServerExchange`（舊版，用於非同步操作）

- 支援雙向操作：

  - `roots()` - 存取根目錄
  - `elicit()` - 請求使用者輸入
  - `sample()` - 請求 LLM 取樣

```java
@Component
public class StatefulTools {

    @McpTool(name = "interactive-tool", description = "Tool with bidirectional operations")
    public String interactiveTool(
            McpSyncRequestContext context,
            @McpToolParam(description = "Input", required = true) String input) {

        // 此方法「將會」在具狀態伺服器上註冊
        // 可以使用引出、取樣、根目錄
        if (context.sampleEnabled()) {
            var samplingResult = context.sample("Generate response");
            // 處理取樣結果...
        }

        return "Processed with context";
    }
}
```

#### 無狀態伺服器 {#_stateless_servers}

無狀態伺服器針對簡易的請求-回應模式進行最佳化，並且：

- ***篩選排除***帶有雙向上下文參數的方法：

  - 帶有 `McpSyncRequestContext` 的方法會被跳過
  - 帶有 `McpAsyncRequestContext` 的方法會被跳過
  - 帶有 `McpSyncServerExchange` 的方法會被跳過
  - 帶有 `McpAsyncServerExchange` 的方法會被跳過
  - 系統會為每個被篩選掉的方法記錄一則警告

- ***接受***帶有以下特徵的方法：

  - `McpTransportContext`（輕量級無狀態上下文）
  - 完全沒有上下文參數
  - 僅有一系列的 `@McpToolParam` 參數

- ***不***支援雙向操作：

  - `roots()` - 無法使用
  - `elicit()` - 無法使用
  - `sample()` - 無法使用

```java
@Component
public class StatelessTools {

    @McpTool(name = "simple-tool", description = "Simple stateless tool")
    public String simpleTool(@McpToolParam(description = "Input") String input) {
        // 此方法「將會」在無狀態伺服器上註冊
        return "Processed: " + input;
    }

    @McpTool(name = "context-tool", description = "Tool with transport context")
    public String contextTool(
            McpTransportContext context,
            @McpToolParam(description = "Input") String input) {
        // 此方法「將會」在無狀態伺服器上註冊
        return "Processed: " + input;
    }

    @McpTool(name = "bidirectional-tool", description = "Tool with bidirectional context")
    public String bidirectionalTool(
            McpSyncRequestContext context,
            @McpToolParam(description = "Input") String input) {
        // 此方法將在無狀態伺服器上被「篩選排除」
        // 系統將記錄一則警告
        return "Processed with sampling";
    }
}
```

### 篩選摘要 {#_filtering_summary}

| 伺服器類型 | 接受的方法 | 篩選排除的方法 |
| --- | --- | --- |
| ***同步具狀態 (Sync Stateful)*** | 非反應式傳回值 + 雙向上下文 | 反應式傳回值（Mono/Flux） |
| ***非同步具狀態 (Async Stateful)*** | 反應式傳回值（Mono/Flux） + 雙向上下文 | 非反應式傳回值 |
| ***同步無狀態 (Sync Stateless)*** | 非反應式傳回值 + 無雙向上下文 | 反應式傳回值 或 雙向上下文參數 |
| ***非同步無狀態 (Async Stateless)*** | 反應式傳回值（Mono/Flux） + 無雙向上下文 | 非反應式傳回值 或 雙向上下文參數 |

::: tip
***方法篩選的最佳實務：***
:::

1. ***保持方法與伺服器類型一致*** - 同步伺服器使用同步方法，非同步伺服器使用非同步方法
2. ***分開具狀態與無狀態*** 實作至不同類別以提高清晰度
3. 啟動期間***檢查日誌***以確認被篩選方法的警告
4. ***使用正確的上下文*** - 具狀態使用 `McpSyncRequestContext`/`McpAsyncRequestContext`，無狀態使用 `McpTransportContext`
5. 若您同時支援具狀態與無狀態部署，請***測試兩種模式***

## 非同步支援 {#_async_support}

所有伺服器註解皆支援使用 Reactor 的非同步實作：

```java
@Component
public class AsyncTools {

    @McpTool(name = "async-fetch", description = "Fetch data asynchronously")
    public Mono<String> asyncFetch(
            @McpToolParam(description = "URL", required = true) String url) {

        return Mono.fromCallable(() -> {
            // 模擬非同步操作
            return fetchFromUrl(url);
        }).subscribeOn(Schedulers.boundedElastic());
    }

    @McpResource(uri = "async-data://{id}", name = "Async Data")
    public Mono<ReadResourceResult> asyncResource(String id) {
        return Mono.fromCallable(() -> {
            String data = loadData(id);
            return ReadResourceResult.builder(List.of(
                TextResourceContents.builder("async-data://" + id, data).mimeType("text/plain").build()
            )).build();
        }).delayElement(Duration.ofMillis(100));
    }
}
```

## Spring Boot 整合 {#_spring_boot_integration}

透過 Spring Boot 自動組態，帶有註解的 Bean 會被自動偵測並註冊：

```java
@SpringBootApplication
public class McpServerApplication {
    public static void main(String[] args) {
        SpringApplication.run(McpServerApplication.class, args);
    }
}

@Component
public class MyMcpTools {
    // 您的 @McpTool 註解方法
}

@Component
public class MyMcpResources {
    // 您的 @McpResource 註解方法
}
```

自動組態將會：

1. 掃描帶有 MCP 註解的 Bean
2. 建立適當的規範規格
3. 向 MCP 伺服器進行註冊
4. 根據組態同時處理同步與非同步實作

## 組態屬性 {#_configuration_properties}

設定伺服器註解掃描器：

```yaml
spring:
  ai:
    mcp:
      server:
        type: SYNC  # 或 ASYNC
        annotation-scanner:
          enabled: true
```

## 其他資源 {#_additional_resources}

- [MCP 註解概觀](./index.md)
- [用戶端註解](./client.md)
- [特殊參數](./special-params.md)
- [MCP 伺服器 Boot Starter](../server/index.md)