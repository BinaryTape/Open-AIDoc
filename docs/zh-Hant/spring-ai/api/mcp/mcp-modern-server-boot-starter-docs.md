# MCP 2026-07-28 ("Modern") 伺服器

## MCP 2026-07-28 ("Modern") 伺服器 {#mcp-modern-server-boot-starter}

MCP 伺服器 Boot starter 可以透過實作 [2026-07-28 MCP 規格修訂版](https://modelcontextprotocol.io/specification/2026-07-28) 的伺服器，公開公開你的工具 (tools)、資源 (resources)、提示詞 (prompts) 以及補全 (completions)。
此修訂版是對通訊協定的重新設計：

- 它是**無狀態的 (stateless)**。
  沒有初始化交握 (initialize handshake)，也沒有工作階段 (session)。
  每個請求都在其 `_meta` 區塊中攜帶協定版本與用戶端功能，而用戶端則透過 `server/discover` 來得知伺服器提供的功能。
- 它是 **僅限 POST (POST only)**。
  請求會以 JSON 文件回應；若處理常式在傳回結果前需要推送進度通知，則會以短期的 `text/event-stream` 回應。
- 伺服器發起的輸入（引導 (elicitation)、取樣 (sampling)、根目錄 (roots)）是**多輪往返請求 (multi round-trip request, MRTR)**。
  處理常式會回應 `InputRequiredResult`，用戶端則使用收集到的 `inputResponses` 以及伺服器密封的 `requestState` 重新嘗試同一個呼叫。
- 清單變更 (List-changed) 與資源更新 (resource-updated) 通知會透過專用的 `subscriptions/listen` 串流傳送。
- Ping 以及呼叫內的引導或取樣已不復存在。
- 記錄功能已被棄用且改為按請求運作：伺服器僅能在用戶端有提出請求的串流上傳送記錄訊息，請參閱[遷移注意事項](#_migration_notes)。

Modern 伺服器透過 `spring.ai.mcp.server.protocol=MODERN` 進行選用，並支援 WebMVC、WebFlux 與 STDIO。
你在其他協定中使用的相同註解 Bean 與 `ToolCallback` 均可直接提供服務，無需修改。

::: info
Modern 伺服器需要 MCP Java SDK `2.2.0` 系列或更新版本。
兩種 API 類型皆受支援：`spring.ai.mcp.server.type=SYNC`（預設值）提供阻塞式處理常式方法，`type=ASYNC` 則提供反應式方法，請參閱[非同步 API 類型](#_the_asynchronous_api_type)。
:::

### WebMVC 伺服器 {#_webmvc_server}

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

### WebFlux 伺服器 {#_webflux_server}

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

### STDIO 伺服器 {#_stdio_server}

```yaml
spring:
  ai:
    mcp:
      server:
        protocol: MODERN
        stdio: true
```

## 設定屬性 {#_configuration_properties}

通用屬性（`spring.ai.mcp.server.name`、`version`、`instructions`、`type`、`capabilities.**`、`tool-callback-converter`、`tool-response-mime-type`）與 MCP 註解掃描器屬性，其套用方式與其他協定完全相同。
`spring.ai.mcp.server.type` 用於選擇程式設計模型：`SYNC`（預設值）註冊 `McpSync**` 原語與記憶體內存儲庫，`ASYNC` 則註冊其對應的 `McpAsync*` 版本。

`spring.ai.mcp.server.tool-callback-converter=false` 會停止將 `ToolCallback` Bean 公開為 MCP 工具。
這不會影響 `@McpTool`、`@McpResource`、`@McpPrompt` 或 `@McpComplete` 方法，這些方法由註解掃描器屬性 `spring.ai.mcp.server.annotation-scanner.enabled` 控制。
`spring.ai.mcp.server.expose-mcp-client-tools=true` 會重新公開應用程式之 MCP 用戶端的工具；對於 Modern 用戶端連線，請先參閱[關於重新公開工具的警告](./mcp-client-boot-starter-docs.md#mcp-modern-re-exposed-tools)。
以下屬性為 Modern 伺服器所特有。
`mcp-endpoint`、`keep-alive-interval` 與 `max-request-size` 僅適用於 WebMVC 和 WebFlux 傳輸，不適用於 STDIO。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `spring.ai.mcp.server.modern.mcp-endpoint` | 伺服器監聽的 HTTP 端點（僅限 POST）。 | `/mcp` |
| `spring.ai.mcp.server.modern.supported-versions` | 在 `_meta` 中接受並由 `server/discover` 公布的協定版本。 | `2026-07-28` |
| `spring.ai.mcp.server.modern.discover-ttl` | 用戶端可快取 `server/discover` 結果的時間。設為 0 表示停用快取。 | `0` |
| `spring.ai.mcp.server.modern.discover-cache-scope` | 誰可以重複使用快取的 `server/discover` 結果：`PRIVATE` 或 `PUBLIC`。 | `PRIVATE` |
| `spring.ai.mcp.server.modern.list-ttl` | 用戶端可快取 `tools/list`、`prompts/list`、`resources/list` 與 `resources/templates/list` 結果的時間。 | `0` |
| `spring.ai.mcp.server.modern.list-cache-scope` | 誰可以重複使用快取的清單結果。 | `PRIVATE` |
| `spring.ai.mcp.server.modern.page-size` | 記憶體內存儲庫所提供的每個清單頁面的最大項目數。未設定則在單一頁面中傳回所有內容。 | 未設定 |
| `spring.ai.mcp.server.modern.keep-alive-interval` | 串流回應上保持連線 (keep-alive) 註解的間隔時間。設為 0 表示停用保持連線。 | `30s` |
| `spring.ai.mcp.server.modern.max-request-size` | 可接受的請求主體最大大小。 | `16MB` |
| `spring.ai.mcp.server.modern.request-state-secret` | 用於密封多輪往返 `requestState` 的密鑰，至少 32 個位元組。在負載平衡器後方的每個執行個體上請設定相同的值。若未設定，將使用個別執行個體的隨機金鑰，且重試必須連至同一個執行個體。 | - |
| `spring.ai.mcp.server.modern.request-state-ttl` | 密封的 `requestState` 維持有效的時間。 | `10m`（SDK 預設值） |
| `spring.ai.mcp.server.modern.subscriptions` | 是否提供 `subscriptions/listen` 服務。 | `true` |
| `spring.ai.mcp.server.modern.resource-subscribe` | 伺服器是否公布個別資源的訂閱功能 (`resources.subscribe`)。 | `false` |

## 程式設計模型 {#_programming_model}

### 工具、資源、提示詞與補全 {#_tools_resources_prompts_and_completions}

帶有 `@McpTool`、`@McpResource`、`@McpPrompt` 與 `@McpComplete` 方法的 Bean，以及 `ToolCallback` 與 `ToolCallbackProvider` Bean，其公開方式與無狀態伺服器完全相同。
各方法保留其回傳型別。
以舊版 `McpSchema` 類別定義型別的結果會在輸出時轉換為 Modern 結構描述 (schema)，因此同一組 Bean 可以同時為兩代伺服器提供服務。

這種轉換是相容性的下限，而非上限。
每個原語也直接接受 Modern 型別，這些型別會原封不動地傳遞：

| 原語 | Modern 參數 | Modern 回傳型別 |
| --- | --- | --- |
| `@McpTool` | `McpModernRequestContext`、`McpRequestContext`、`McpSyncNotifier`、`CallToolRequest` | `CallToolOutcome`（`CallToolResult` 或 `InputRequiredResult`） |
| `@McpResource` | `McpModernRequestContext`、`McpRequestContext`、`McpSyncNotifier`、`ReadResourceRequest` | `ReadResourceOutcome`（帶有 `ttlMs` 和 `cacheScope` 的 `ReadResourceResult`，或 `InputRequiredResult`） |
| `@McpPrompt` | `McpModernRequestContext`、`McpRequestContext`、`McpSyncNotifier`、`GetPromptRequest` | `GetPromptOutcome`（`GetPromptResult` 或 `InputRequiredResult`） |
| `@McpComplete` | `McpModernRequestContext`、`McpRequestContext`、`CompleteRequest` | `CompleteResult` |

在 `type=ASYNC` 下，通知器為 `McpAsyncNotifier`，且每個回傳型別都可以包裝在 `Mono` 中；請參閱[非同步 API 類型](#_the_asynchronous_api_type)。

只要功能沒有舊版對應項，就請使用 Modern 型別：任何原語上的多輪往返請求，以及讀取資源時每個回應的快取提示。

對於快取提示為靜態的資源，可以直接在註解上進行設定。
`ttlMs`（預設為 `0`，不可快取）與 `cacheScope`（預設為 `PRIVATE`）會套用至回呼轉換的每個舊版傳回值。
傳回 Modern `ReadResourceResult` 的方法會保留其自行建構的提示。
在舊版伺服器上，這些屬性會在啟動時被忽略並發出警告。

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

基於工作階段的伺服器的雙向參數（`McpSyncServerExchange`、`McpSyncRequestContext`）不可用，因為沒有可供回呼的工作階段。
宣告這些參數的方法將被略過並發出警告。

### 請求上下文 {#_request_context}

工具、資源、提示詞或補全方法可以宣告 `McpModernRequestContext` 參數。
它提供了存取協定版本、用戶端功能與資訊、請求 `_meta`、進度權杖、傳輸上下文以及多輪往返欄位的功能。
其中的任何內容都不會造成阻塞，因此同一型別可用於同步與非同步方法；`McpModernSyncRequestContext` 是它的別名，同步方法可以改為宣告此別名。
宣告上下文不會改變回應的形狀：方法仍然會以一般 JSON 結果回應。

### 進度與串流回應 {#_progress_and_streaming_responses}

在 Modern 協定中，處理常式自行決定其回應的形狀：單一結果或是以結果結尾的通知串流，且伺服器絕不會將其中一種轉換為另一種。
帶有註解的方法透過其簽章做出相同的選擇：宣告 SDK `McpSyncNotifier` 參數的工具、資源或提示詞方法會以串流回應 (`text/event-stream`) 提供服務，且其推送的通知會在結果之前送達用戶端。
沒有該參數的方法就是一般的結果回應，無論它宣告了什麼其他內容。
補全方法始終是一般結果，且無法宣告通知器。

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
回應形狀由簽章決定，而非由請求決定：宣告通知器的方法在每次呼叫時都會透過 `text/event-stream` 進行回應，就像傳回 `McpSyncResponse.streaming` 的 SDK 處理常式一樣。
只有當請求在 `_meta` 中攜帶 `progressToken` 時，才會傳遞進度通知；`McpModernRequestContext.progressToken()` 可判斷是否帶有該權杖，若沒有，串流中將僅傳輸結果。
請僅在方法需要報告進度時宣告通知器。
:::

### 多輪往返請求 {#_multi_round_trip_requests}

若要向用戶端要求輸入，請從工具、資源或提示詞方法傳回 `InputRequiredResult`。
用戶端會攜帶答案重新嘗試呼叫，上下文會透過 `inputResponses()` 與 `inputResponse(key, type)` 公開這些答案；後者在用戶端回答之前的第一次呼叫時會傳回 `null`。
你所附加的 `requestState` 由伺服器密封並在重試時進行驗證，因此無法被篡改。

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

對引導的回應是 `ElicitResult`，因此方法在採取動作前會先檢查其動作：使用者也可能拒絕或取消。

僅需要原始欄位的方法可以宣告 Modern 請求型別（`CallToolRequest`、`ReadResourceRequest` 或 `GetPromptRequest`）以取代上下文。

### 必要的用戶端功能 {#_required_client_capabilities}

Modern 用戶端會在每個請求中宣告其功能，而伺服器只能請求符合該請求所宣告功能的輸入。
請在 `@McpTool`、`@McpResource` 或 `@McpPrompt` 的 `requiredCapabilities` 中宣告方法運作所不可或缺的功能：

```java
@McpTool(name = "summarize", description = "Asks the client's model for a summary",
        requiredCapabilities = McpClientCapability.SAMPLING)
public CallToolOutcome summarize(McpModernRequestContext ctx) {
    ...
}
```

伺服器會在方法執行前檢查此屬性，若請求缺少任何一項功能，將回應 JSON-RPC 錯誤 `-32021 Missing required client capability`，並列出缺少的功能。
該方法不會執行，且宣告 `McpSyncNotifier` 的方法不會開啟串流。

方法不需要的輸入則無需宣告項目；僅在 `ctx.clientCapabilities()` 有宣告時才請求該輸入（例如 `supportsSampling()`），否則退回備用邏輯。

傳回 `InputRequiredResult` 並要求未宣告功能的方法仍會收到 `-32021` 回應，但這只會在方法執行後發生。
當方法首次發生此情況時，會記錄警告並建議配置該屬性。
宣告了 `requiredCapabilities` 但傳回型別無法攜帶 `InputRequiredResult` 的方法，會在啟動時報告警告。
該屬性涵蓋根目錄、取樣以及表單和 URL 引導；依賴 `experimental` 或擴充套件功能的方法需透過 SDK `ClientCapabilities` 以程式設計方式註冊。
舊版伺服器會忽略此屬性並發出警告，正如對待資源快取提示一樣。

### 非同步 API 類型 {#_the_asynchronous_api_type}

`spring.ai.mcp.server.type=ASYNC` 會將註解方法、存儲庫與 `ToolCallback` 配接器切換為其反應式版本。
方法可以傳回同步模型接受的任何傳回型別（無論 Modern 或舊版）的 `Mono`、`CompletableFuture`、`CompletionStage` 或 `Publisher`。

MCP 請求只有一個結果，這決定了串流的規則。
宣告傳回 `Flux` 的方法會在啟動時被拒絕；請改為傳回結果的 `Mono`，例如 `Mono<List<String>>` 或 `Mono<CompleteResult>`。
宣告傳回 `Publisher` 或 `Object` 的方法會從其傳回的值解析，因此這兩者背後的 `Mono` 是單一值，而發出超過一個元素的發布者將導致呼叫失敗，以避免遺失元素。
工具會將此失敗回報為錯誤結果，而資源、提示詞或補全則回應 `-32603`。

方法透過宣告 SDK `McpAsyncNotifier` 來推送進度，其方法傳回 `Mono<Void>`；與 `McpSyncNotifier` 相同，僅該參數本身就會使回應成為串流。
請求上下文仍是相同的 `McpModernRequestContext`。

```java
@McpTool(name = "index", description = "Indexes the given paths")
public Mono<String> index(McpAsyncNotifier notifier, @McpToolParam(description = "paths") List<String> paths) {
    return Flux.range(0, paths.size())
        .concatMap(i -> notifier.progress(i + 1, (double) paths.size(), paths.get(i)).then(index(paths.get(i))))
        .then(Mono.just("Indexed " + paths.size() + " paths"));
}
```

非同步伺服器也接受一般、阻塞式的回傳型別。
此時該方法會透過 `McpModernAsyncUtils.fromBlocking` 執行：當請求以阻塞方式提供服務時（WebMVC 傳輸），在呼叫執行緒上執行；否則在 Reactor 的 `boundedElastic` 排程器上執行，以確保 WebFlux 事件迴圈永遠不會被阻塞。
`ToolCallback` Bean 也以相同方式包裝。
另一方面，同步伺服器會跳過具有非同步回傳型別（`Mono`、`Flux` 或其他 `Publisher`，或 `CompletionStage`）的方法，並發出警告。
宣告另一種程式設計模型之通知器的方法也會被跳過並發出警告，且在其回呼被直接建構時會被拒絕。

非同步伺服器透過非同步存儲庫提供相同的原語：`McpAsyncToolRepository`、`McpAsyncResourceRepository` 與 `McpAsyncPromptRepository`，預設由 `InMemoryAsyncToolRepository`、`InMemoryAsyncResourceRepository` 與 `InMemoryAsyncPromptRepository` 支援，並由下述的 `McpAsyncTool`、`AsyncResourceRegistration`、`AsyncResourceTemplateRegistration` 與 `McpAsyncPrompt` 清單 Bean 提供資料。
type 屬性僅用於選擇這些預設值：任一風格的存儲庫 Bean 均可在任一 type 上提供服務，這允許 `type=SYNC` 的應用程式從非阻塞存儲庫提供單一原語。
針對同一原語同時存在同步與非同步存儲庫 Bean 會使應用程式在啟動時失敗。
存儲庫僅讀取屬於自己風格的清單 Bean。
當記憶體內存儲庫提供該原語時，另一種類型的清單 Bean（例如 `type=ASYNC` 上的 `List<McpSyncTool>`）會導致應用程式在啟動時失敗。
若在應用程式定義之另一風格的存儲庫旁（例如 `type=ASYNC` 上的註解方法與 `McpSyncToolRepository` Bean 並存），伺服器會啟動並記錄警告，因為此類存儲庫可能是故意提供專屬的目錄。

::: info
兩種型別的傳輸機制是相同的。
在 `type=ASYNC` 下，WebFlux 傳輸端到端都是非阻塞的；WebMVC 傳輸則會在容器執行緒上訂閱並等待結果，就像對同步處理常式所做的那樣，因此那裡的 `McpRequestContext.isBlocking()` 為 `true`。
:::

### 執行時變更與訂閱 {#_runtime_changes_and_subscriptions}

每個原語均由一個 SDK 存儲庫 Bean 提供服務：`McpSyncToolRepository`、`McpSyncResourceRepository` 與 `McpSyncPromptRepository`。
存儲庫負責列出定義，並尋找定義及其處理常式：`McpSyncTool`、`McpSyncPrompt` 與 `McpSyncResource` 是 SDK 的定義與處理常式配對，伺服器會驗證請求並自行分派給處理常式。
除非你自己定義了該型別的 Bean，否則自動設定會為每個原語註冊一個記憶體內存儲庫（`InMemorySyncToolRepository`、`InMemorySyncResourceRepository`、`InMemorySyncPromptRepository`）以及支援 `subscriptions/listen` 的 `McpChangeFeed`。
注入記憶體內存儲庫可在執行階段新增或移除原語；相符的清單變更通知將廣播給正在監聽的用戶端。
呼叫 `InMemorySyncResourceRepository.resourceUpdated(uri)` 可通知訂閱者資源已變更。
在 `type=ASYNC` 下，記憶體內存儲庫為 `InMemoryAsyncToolRepository`、`InMemoryAsyncResourceRepository` 與 `InMemoryAsyncPromptRepository`，具有相同的 `add`、`remove` 與 `resourceUpdated(uri)` 方法。

#### 原語清單 Bean {#_the_primitive_list_beans}

帶有註解的方法與 `ToolCallback` Bean 不會直接傳遞至伺服器。
自動設定會將它們發布為 SDK 原語型別的清單 Bean，而記憶體內存儲庫則根據這些清單進行建構。
這些清單是掃描端與存儲庫端之間的協定：你自己定義的存儲庫可以基於相同的清單進行建構（如同[按呼叫者篩選](#_filtering_per_caller)中的包裝函式），而你自己定義的清單 Bean 則會合併至記憶體內存儲庫中。

| Bean 型別 | 產出來源 | 取用者 |
| --- | --- | --- |
| `List<McpSyncTool>` | `@McpTool` 方法（Bean `modernTools`）、`ToolCallback` 與 `ToolCallbackProvider` Bean（Bean `modernSyncTools`） | `InMemorySyncToolRepository` |
| `List<SyncResourceRegistration>` | 帶有純 URI 的 `@McpResource` 方法（Bean `modernResources`） | `InMemorySyncResourceRepository` |
| `List<SyncResourceTemplateRegistration>` | 帶有 URI 範本的 `@McpResource` 方法（Bean `modernResourceTemplates`） | `InMemorySyncResourceRepository` |
| `List<McpSyncPrompt>` | `@McpPrompt` 方法（Bean `modernPrompts`） | `InMemorySyncPromptRepository` |

`SyncResourceRegistration` 與 `SyncResourceTemplateRegistration` 將資源或範本定義與其 `McpSyncResource` 進行配對，後者本身不攜帶任何定義。
在 `type=ASYNC` 下，此協定與非同步版本相同：`List<McpAsyncTool>`（Bean `modernAsyncTools` 與 `modernAsyncToolCallbacks`）、`List<AsyncResourceRegistration>`（`modernAsyncResources`）、`List<AsyncResourceTemplateRegistration>`（`modernAsyncResourceTemplates`）與 `List<McpAsyncPrompt>`（`modernAsyncPrompts`），由 `InMemoryAsync*Repository` Bean 取用。
每種清單型別可以有多個 Bean，因此請將它們注入為 `ObjectProvider<List<McpSyncTool>>` 並展平，如下例所示。

```java
@Autowired InMemorySyncToolRepository tools;

void addLater() {
    tools.add(McpSyncTool.of(
        Tool.builder("late", Map.of("type", "object")).description("Added at runtime").build(),
        (ctx, request) -> McpSyncResponse.result(
            CallToolResult.builder().addContent(TextContent.builder("late").build()).build())));
}
```

#### 補全 {#_completions}

補全沒有自己的清單 Bean，也沒有專屬的存儲庫。
補全處理常式隨它所補全的提示詞或資源範本一起傳遞，提示詞與資源存儲庫據此提供 `completion/complete` 服務。
每個 `@McpComplete` 方法都附加到它所指定的 `@McpPrompt` 方法或 `@McpResource` 範本，若找不到對應項目，應用程式將無法啟動；靜態資源沒有變數，因此指定其 URI 也會失敗。
若補全所屬的提示詞或範本方法被跳過（例如在 `type=SYNC` 上具有非同步回傳型別的方法），該補全也會被跳過並發出警告。
一個方法可補全其提示詞或範本的所有引數，並從 `CompleteRequest.argument().name()` 讀取該引數。

在程式碼中定義的提示詞或範本透過 `McpSyncPrompt` 或 `SyncResourceTemplateRegistration`（及其非同步版本）上的 `withCompletionHandler` 接收其處理常式：

```java
@Bean
List<SyncResourceTemplateRegistration> cityResources() {
    return List.of(SyncResourceTemplateRegistration
        .of(ResourceTemplate.builder("weather://{city}", "weather").build(), this::readWeather)
        .withCompletionHandler((ctx, request) -> CompleteResult.of(
            new CompleteResult.Completion(cities.startingWith(request.argument().value())))));
}
```

對於未知的提示詞或範本，以及提示詞或範本未宣告的引數，伺服器會回應 `-32602`；對於沒有處理常式的提示詞或範本，則不傳回任何值。
`spring.ai.mcp.server.capabilities.completion=false` 會以 `completionSupported(false)` 建構記憶體內提示詞與資源存儲庫，此時伺服器既不會公布 `completions`，也不會回應 `completion/complete`。

::: info
對於像 Spring AI 2.1.0-RC2 那樣註冊補全的應用程式，請參閱[升級說明](../../upgrade-notes.md#upgrading-modern-mcp-completions)。
:::

#### 按呼叫者篩選 {#_filtering_per_caller}

若要向每個呼叫者顯示不同的子集而不放棄帶有註解的目錄，請定義你自己的存儲庫 Bean，該 Bean 利用自動設定原先會使用的相同清單 Bean 建構記憶體內存儲庫，並將其包裝起來。
自動設定的記憶體內存儲庫會因為存在 `McpSyncToolRepository` Bean 而退讓。
篩選 `list` 並在 `find` 中傳回 `null` 的包裝函式可完全隱藏原語：它不會被列出，且對它的呼叫、讀取或取得會回應 `Unknown tool`、`Unknown resource` 或 `Unknown prompt` (`-32602`)，就像不存在的原語一樣。
包裝函式透過 `McpRequestContext` 接收的傳輸上下文預設為空，除非有 `McpTransportContextExtractor<ServerRequest>` Bean 填入它（請參閱[自訂伺服器與傳輸](#_customizing_the_server_and_the_transport)）。
以下範例透過 `McpTransportContexts.header(ctx, name)` 讀取 `X-Role`，因此需要一個複製該標頭的擷取器：

```java
@Bean
McpTransportContextExtractor<ServerRequest> roleHeaderExtractor() {
    return request -> McpTransportContexts.fromHeaders(List.of("X-Role"), request.headers().asHttpHeaders()::get);
}
```

標頭的可信度取決於設定它的來源：用戶端可以傳送其喜歡的任何 `X-Role`，因此類似這樣的篩選器應置於閘道或安全性篩選器之後，以便在驗證呼叫者身分後覆寫該標頭。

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

`ObjectProvider` 會收集每個 `List<McpSyncTool>` Bean，因此該包裝函式同時支援帶有註解的工具與 `ToolCallback`。
依賴呼叫者的清單必須以 `cacheScope: private` 傳回（如上所述），以確保共用快取永遠不會將某個呼叫者的檢視提供給另一個呼叫者。
在存儲庫分頁後才篩選頁面的包裝函式可能會傳回不足數量的頁面；請在分頁前進行篩選，或將 `spring.ai.mcp.server.modern.page-size` 保持未設定狀態，以便在單一頁面中提供所有內容。
`subscriptions/listen` 上的資源訂閱由 SDK 直接進行配對，無需諮詢存儲庫，因此被隱藏資源的更新通知仍會傳送給訂閱其 URI 的用戶端。
若要同時依呼叫者限縮這些通知，請在 `McpServerCustomizer<McpServer.Builder>` 中透過 `restrictSubscriptions(…)` 設定 `SubscriptionRestriction`。

::: warning
`supportsCompletion()` 以及資源存儲庫上的 `findTemplate` 是 SDK 介面的預設方法，因此提示詞或資源包裝函式必須委派它們，否則會靜默地關閉補全功能。
相對地，包裝函式從 `find` 中隱藏的提示詞，或從 `findTemplate` 中隱藏的範本，也會在補全功能中被隱藏。
:::

#### 自訂存儲庫 {#_custom_repositories}

若要使用你自己的儲存機制（資料庫、遠端目錄、工具閘道）來支援原語，請實作 SDK 存儲庫介面並將其定義為 Bean。
這些介面有兩個方法：`list` 與 `find`；資源存儲庫額外增加了 `listTemplates` 與 `supportsSubscribe`，且 `find(ctx, uri)` 同時為列出的資源與範本配對提供服務。
提示詞與資源存儲庫僅在 `supportsCompletion()` 傳回 `true` 時才提供 `completion/complete` 服務。
提示詞的補全處理常式來自 `find` 傳回的 `McpSyncPrompt`，而資源範本的補全處理常式來自 `findTemplate(ctx, uriTemplate)` 傳回的 `McpSyncResourceTemplate`。
`supportsCompletion()` 與 `findTemplate` 是保留補全關閉狀態的預設方法，因此要對其提示詞進行補全的提示詞存儲庫需覆寫 `supportsCompletion()`，而要對其範本進行補全的資源存儲庫則兩者皆需覆寫。
該原語的記憶體內存儲庫會退讓，且不再為其收集原語清單，因此你的存儲庫將成為單一真實來源 (single source of truth)。
其他原語的存儲庫不受影響。
若頁面的清單 `ttlMs` 與 `cacheScope` 保留為 `null`，則會取自 `spring.ai.mcp.server.modern.list-ttl` 與 `list-cache-scope`。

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
        ToolCatalog.Entry entry = catalog.find(tenant(ctx), name);   // 定義 + 處理常式，於呼叫時使用
        return entry != null ? McpSyncTool.of(entry.tool(), entry::call) : null;
    }

    private String tenant(McpRequestContext ctx) {
        return McpTransportContexts.header(ctx, "x-tenant");
    }
}
```

`McpSyncTool` 或 `McpSyncPrompt` 也可以透過 `of(definition, requiredCapabilities, handler)` 來宣告其運作所不可或缺的用戶端功能，這是 `requiredCapabilities` 屬性的程式設計對應方式；伺服器會在處理常式執行前，對未宣告這些功能的用戶端回應 `-32021`。
`McpSyncResource` 透過 `of(requiredCapabilities, handler)` 接收它們，而 `SyncResourceRegistration.of(resource, requiredCapabilities, handler)` 與 `SyncResourceTemplateRegistration.of(…)` 則對已註冊的資源執行相同操作。
實作任一非同步 SDK 介面（`McpAsyncToolRepository`、`McpAsyncResourceRepository`、`McpAsyncPromptRepository`）的存儲庫在兩種 `type` 下都以相同方式提供服務；其 `list` 與 `find` 傳回 `Mono`，而空的 `find` 則表示「找不到 (not found)」。

### 自訂伺服器與傳輸 {#_customizing_the_server_and_the_transport}

- 在伺服器建置之前，可以使用 `McpServerCustomizer<McpServer.Builder>` 來自訂 `McpServer.Builder`。
  可用它來新增擴充功能或替換請求狀態編解碼器 (request state codec)。
- 傳輸建置器可以使用 `McpServerCustomizer<WebMvcModernServerTransport.Builder>` 與 `McpServerCustomizer<WebFluxMcpTransport.Builder>` 進行自訂。
- 所有相符的自訂器 Bean 都會被套用，並依 `@Order` 或 `Ordered` 排序。
- `RequestStateCodec` Bean 會替換從屬性設定的 HMAC 編解碼器。
- 預設情況下，HTTP 傳輸會使用 SDK 的 `DefaultServerTransportSecurityValidator` 來驗證每個請求的標頭，該驗證器不允許任何來源 (origin)，因此它會對每個攜帶 `Origin` 標頭的請求回應 `403`（例如來自瀏覽器頁面的請求）。
  可以使用 `ServerHttpHeaderValidator` Bean 替換它，例如使用允許的來源與主機建構的 `DefaultServerTransportSecurityValidator`，或是使用 `ServerHttpHeaderValidator.NOOP` 來關閉此檢查。
- 處理常式、存儲庫與 `ToolCallback` 所看到的 `McpTransportContext` 預設為空：除非應用程式明確放入，否則任何請求標頭、Cookie 或憑據都不會傳遞給它們。
  `McpTransportContextExtractor<ServerRequest>` Bean 會從連入請求衍生上下文；`McpTransportContexts.fromHeaders(names, request.headers().asHttpHeaders()::get)` 會將具名標頭複製到 `McpTransportContexts.HEADERS` 下，可透過 `McpTransportContexts.header(ctx, name)` 進行讀取。
  在 WebMVC 上，擷取器也是一次性解析呼叫者身分的位置（例如從 `ServerRequest.principal()`），並儲存 Principal 物件而非原始標頭。
  在 WebFlux 上，擷取器在事件迴圈中執行，而 `ServerRequest.principal()` 傳回 `Mono`，因此無法在不造成阻塞的情況下於該處解析 Principal。
  若要將密封的 `requestState` 也繫結至該 Principal，請定義一個使用 `HmacRequestStateCodec.builder().principalExtractor(…)` 建構的 `RequestStateCodec` Bean；自動設定的編解碼器僅將狀態繫結至方法與原語。
- 傳輸是純粹的 `WebMvcModernServerTransport` 與 `WebFluxMcpTransport` Bean，當需要更多控制權時，可以手動從 `McpRequestManager` 進行建構。

## 遷移注意事項 {#_migration_notes}

與基於工作階段的伺服器相比：

- `ctx.elicit(…)`、`ctx.sample(…)`、`ctx.roots()` 與 `ctx.ping()` 沒有直接的對應項。
  引導、取樣與根目錄均改為多輪往返請求；`ping` 已不復存在。
- 記錄功能已被棄用且改為按請求運作：用戶端透過請求 `_meta` 的 `io.modelcontextprotocol/logLevel` 鍵進行選擇加入 (opt-in)，該鍵由 `McpModernRequestContext.requestMeta()` 公開。
  宣告通知器的方法隨後可透過 `notifier.notify(McpSchema.METHOD_NOTIFICATION_MESSAGE, new McpSchema.LoggingMessageParams(…))` 在該請求的串流上傳送記錄訊息。
- 進度回報需要串流回應，方法可透過宣告 `McpSyncNotifier`（在 `type=ASYNC` 上為 `McpAsyncNotifier`）選擇加入；`McpModernRequestContext` 僅攜帶請求資料。
- 支援 `type=ASYNC`：反應式方法傳回 `Mono`，阻塞式方法則會移出事件迴圈；請參閱[非同步 API 類型](#_the_asynchronous_api_type)。
- 用戶端傳送的 `Mcp-Method`、`MCP-Protocol-Version` 標頭，以及針對 `tools/call`、`prompts/get` 和 `resources/read` 的 `Mcp-Name` 標頭，必須與主體保持一致。
  不一致的請求將被拒絕，並傳回 JSON-RPC 錯誤 `-32020`。
- `server/discover` 取代了 `initialize`；其快取提示與清單快取提示受上述屬性控制。