# MCP 2026-07-28 (「Modern」) 伺服器

MCP 伺服器 Boot starter 可以透過實作 [2026-07-28 MCP 規格修訂版](https://modelcontextprotocol.io/specification/2026-07-28) 的伺服器，公開你的工具、資源、提示詞 (prompt) 與補全 (completion)。
此修訂版是對通訊協定的重新設計：

- 它是**無狀態的 (stateless)**。
  沒有初始化信號交換 (initialize handshake)，也沒有工作階段 (session)。
  每個請求都在其 `_meta` 區塊中攜帶協定版本與用戶端功能 (capabilities)，而用戶端則透過 `server/discover` 來得知伺服器提供哪些功能。
- 它是 **POST only**。
  請求會以 JSON 文件回應；若處理常式在傳回結果前推送進度通知，則會以短期的 `text/event-stream` 回應。
- 伺服器發起的輸入（引導 elicitation、採樣 sampling、根目錄 roots）屬於**多次往返請求** (multi round-trip request, MRTR)。
  處理常式會回應 `InputRequiredResult`，用戶端則會攜帶收集到的 `inputResponses` 與伺服器密封的 `requestState` 重新嘗試相同的呼叫。
- 清單變更 (List-changed) 與資源更新 (resource-updated) 通知會透過專用的 `subscriptions/listen` 串流傳送。
- Ping 以及呼叫中的 elicitation 或 sampling 已不復存在。
- Logging 已被棄用且改為依請求處理：伺服器僅能在用戶端主動要求的請求串流上發送日誌訊息，請參閱[遷移注意事項](#_migration_notes)。

現代化伺服器是透過 `spring.ai.mcp.server.protocol=MODERN` 進行選取，並支援 WebMVC、WebFlux 以及 STDIO。
你在其他協定中使用的相同註解 Bean 與 `ToolCallback` 都可以無縫繼續提供服務，無需修改。

::: info
現代化伺服器需要 MCP Java SDK `2.2.0` 系列或更高版本。
支援兩種 API 型別：`spring.ai.mcp.server.type=SYNC`（預設值）支援阻塞式處理常式方法，`type=ASYNC` 則支援反應式方法，請參閱[非同步 API 型別](#_the_asynchronous_api_type)。
:::

## WebMVC 伺服器 {#_webmvc_server}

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

## WebFlux 伺服器 {#_webflux_server}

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

## STDIO 伺服器 {#_stdio_server}

```yaml
spring:
  ai:
    mcp:
      server:
        protocol: MODERN
        stdio: true
```

只要應用程式的標準輸入 (standard input) 處於開啟狀態，伺服器就會持續提供服務。
當輸入結束時（即用戶端關閉連線或離線），伺服器將停止提供服務，且除非有其他機制讓應用程式保持執行（例如 Web 伺服器或 `spring.main.keep-alive=true`），否則應用程式將會結束。

## 組態屬性 {#_configuration_properties}

通用屬性（`spring.ai.mcp.server.name`、`version`、`instructions`、`type`、`capabilities.**`、`tool-callback-converter`、`tool-response-mime-type`）以及 MCP 註解掃描器屬性與其他通訊協定中的套用方式相同。
`spring.ai.mcp.server.type` 用於選擇程式設計模型：`SYNC`（預設）會註冊 `McpSync**` 原語與記憶體內存儲庫，`ASYNC` 則註冊其對應的 `McpAsync*` 組件。

`spring.ai.mcp.server.tool-callback-converter=false` 可阻止 `ToolCallback` Bean 被公開為 MCP 工具。
這不會影響 `@McpTool`、`@McpResource`、`@McpPrompt` 或 `@McpComplete` 方法，這些方法由註解掃描器屬性 `spring.ai.mcp.server.annotation-scanner.enabled` 控制。
`spring.ai.mcp.server.expose-mcp-client-tools=true` 會重新公開應用程式 MCP 用戶端的工具；針對現代用戶端連線，請先參閱[有關重新公開工具的警告](../client/modern.md#mcp-modern-re-exposed-tools)。
以下屬性為現代化伺服器專用。
`mcp-endpoint`、`keep-alive-interval` 和 `max-request-size` 僅適用於 WebMVC 和 WebFlux 傳輸層，不適用於 STDIO。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `spring.ai.mcp.server.modern.mcp-endpoint` | 伺服器接聽的 HTTP 端點（僅限 POST）。 | `/mcp` |
| `spring.ai.mcp.server.modern.supported-versions` | `_meta` 中接受且由 `server/discover` 宣告的協定版本。 | `2026-07-28` |
| `spring.ai.mcp.server.modern.discover-ttl` | 用戶端可快取 `server/discover` 結果的時間。設為 0 表示停用快取。 | `0` |
| `spring.ai.mcp.server.modern.discover-cache-scope` | 誰可以重複使用已快取的 `server/discover` 結果：`PRIVATE` 或 `PUBLIC`。 | `PRIVATE` |
| `spring.ai.mcp.server.modern.list-ttl` | 用戶端可快取 `tools/list`、`prompts/list`、`resources/list` 與 `resources/templates/list` 結果的時間。 | `0` |
| `spring.ai.mcp.server.modern.list-cache-scope` | 誰可以重複使用已快取的清單結果。 | `PRIVATE` |
| `spring.ai.mcp.server.modern.page-size` | 記憶體內存儲庫提供的每頁清單最大項目數。未設定則會在單一頁面中傳回全部。 | 未設定 |
| `spring.ai.mcp.server.modern.keep-alive-interval` | 串流回應中發送 keep-alive 註解的間隔時間。設為 0 表示停用 keep-alive。 | `30s` |
| `spring.ai.mcp.server.modern.max-request-size` | 可接受的最大請求本文大小。 | `16MB` |
| `spring.ai.mcp.server.modern.request-state-secret` | 用於密封多次往返 `requestState` 的金鑰密碼，至少需 32 位元組。在負載平衡器後方的每個執行個體上請設定相同的值。若未設定，則會使用隨機的單一執行個體金鑰，重試時必須路由至同一個執行個體。 | - |
| `spring.ai.mcp.server.modern.request-state-ttl` | 密封的 `requestState` 保持有效的時間。 | `10m`（SDK 預設值） |
| `spring.ai.mcp.server.modern.subscriptions` | 是否提供 `subscriptions/listen` 服務。 | `true` |
| `spring.ai.mcp.server.modern.resource-subscribe` | 伺服器是否宣告個別資源訂閱功能 (`resources.subscribe`)。 | `false` |

## 程式設計模型 {#_programming_model}

### 工具、資源、提示詞與補全 {#_tools_resources_prompts_and_completions}

帶有 `@McpTool`、`@McpResource`、`@McpPrompt` 與 `@McpComplete` 方法的 Bean，以及 `ToolCallback` 和 `ToolCallbackProvider` Bean，其公開方式與無狀態伺服器完全相同。
方法會保留其傳回型別。
使用舊版 `McpSchema` 類別指定型別的結果在輸出時會自動轉換為現代架構，因此同一組 Bean 可以同時支援兩個世代的伺服器。

這項轉換是相容性的下限，而不是上限。
每個原語也直接接受現代型別，這些型別會原封不動地傳遞：

| 原語 | 現代參數 | 現代傳回型別 |
| --- | --- | --- |
| `@McpTool` | `McpModernRequestContext`, `McpRequestContext`, `McpSyncNotifier`, `CallToolRequest` | `CallToolOutcome` (`CallToolResult` 或 `InputRequiredResult`) |
| `@McpResource` | `McpModernRequestContext`, `McpRequestContext`, `McpSyncNotifier`, `ReadResourceRequest` | `ReadResourceOutcome`（包含 `ttlMs` 和 `cacheScope` 的 `ReadResourceResult`，或 `InputRequiredResult`） |
| `@McpPrompt` | `McpModernRequestContext`, `McpRequestContext`, `McpSyncNotifier`, `GetPromptRequest` | `GetPromptOutcome` (`GetPromptResult` 或 `InputRequiredResult`) |
| `@McpComplete` | `McpModernRequestContext`, `McpRequestContext`, `CompleteRequest` | `CompleteResult` |

在 `type=ASYNC` 下，通知器為 `McpAsyncNotifier`，且每個傳回型別都可以包裝在 `Mono` 中；請參閱[非同步 API 型別](#_the_asynchronous_api_type)。

只要某項功能在舊版中沒有對等項，就應使用現代型別：包括任何原語上的多次往返請求，以及資源讀取時針對個別回應的快取提示。

對於快取提示為靜態的資源，可以直接在註解上進行設定。
`ttlMs`（預設值為 `0`，不可快取）與 `cacheScope`（預設值為 `PRIVATE`）會套用至回呼轉換的每個舊版傳回值。
傳回現代 `ReadResourceResult` 的方法則會保留其自行建構的提示。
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

基於工作階段的伺服器所具備的雙向參數（`McpSyncServerExchange`、`McpSyncRequestContext`）在此不可用，因為沒有可用於回呼的工作階段。
宣告這些參數的方法將被略過並發出警告。

### 請求上下文 {#_request_context}

工具、資源、提示詞或補全方法可以宣告 `McpModernRequestContext` 參數。
它提供了協定版本、用戶端功能與資訊、請求 `_meta`、進度語彙基元 (progress token)、傳輸上下文以及多次往返欄位的存取權。
其中的任何內容都不會造成阻塞，因此同一種型別可同時用於同步與非同步方法；同步方法亦可改為宣告其別名 `McpModernSyncRequestContext`。
宣告該上下文並不會改變回應的結構：該方法仍會以純 JSON 結果進行回應。

### 進度與串流回應 {#_progress_and_streaming_responses}

在現代協定中，處理常式自行決定其回應的結構——單一結果，或是以結果結尾的一連串通知串流，且伺服器絕不會將兩者相互轉換。
帶有註解的方法透過其簽章做出相同的選擇：宣告 SDK `McpSyncNotifier` 參數的工具、資源或提示詞方法將以串流回應 (`text/event-stream`) 提供服務，其推送的通知會在結果傳回之前抵達用戶端。
未宣告該參數的方法則傳回純結果，無論它另外宣告了什麼。
補全方法一律為純結果，無法宣告通知器。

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
回應的結構由簽章決定，而非由請求決定：宣告通知器的方法在每次呼叫時都會透過 `text/event-stream` 回應，如同傳回 `McpSyncResponse.streaming` 的 SDK 處理常式一樣。
只有當請求在 `_meta` 中攜帶 `progressToken` 時，才會傳遞進度通知；`McpModernRequestContext.progressToken()` 可用於判斷是否攜帶，若未攜帶，串流將只包含結果。
請僅在方法需要報告進度時才宣告通知器。
:::

### 多次往返請求 {#_multi_round_trip_requests}

若要向用戶端要求輸入，請從工具、資源或提示詞方法傳回 `InputRequiredResult`。
用戶端會攜帶答案重試呼叫，上下文會透過 `inputResponses()` 與 `inputResponse(key, type)` 公開這些答案；後者在用戶端回應前的第一次呼叫時會傳回 `null`。
你所附加的 `requestState` 會由伺服器進行密封，並在重試時驗證，因此無法被竄改。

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

引導 (elicitation) 的回應為 `ElicitResult`，因此方法在採取動作前應檢查其 action：使用者也可能會拒絕或取消。

僅需要原始欄位的方法可以宣告現代請求型別（`CallToolRequest`、`ReadResourceRequest` 或 `GetPromptRequest`）以取代上下文。

### 必要的用戶端功能 {#_required_client_capabilities}

現代用戶端會在每個請求中宣告其功能，而伺服器只能請求宣告了相應功能的輸入。
請在 `@McpTool`、`@McpResource` 或 `@McpPrompt` 的 `requiredCapabilities` 中宣告方法運作所必需的功能：

```java
@McpTool(name = "summarize", description = "Asks the client's model for a summary",
        requiredCapabilities = McpClientCapability.SAMPLING)
public CallToolOutcome summarize(McpModernRequestContext ctx) {
    ...
}
```

伺服器會在方法執行前檢查此屬性，並針對缺少任何必要功能的請求回應 JSON-RPC 錯誤 `-32021 Missing required client capability`，同時列出缺失的功能。
該方法不會執行，且宣告了 `McpSyncNotifier` 的方法也不會開啟串流。

方法非必需的輸入不需要在此註明項目；請僅在 `ctx.clientCapabilities()` 有宣告時才請求（例如 `supportsSampling()`），否則採取備援退避。

傳回 `InputRequiredResult` 要求未宣告功能的方法仍會收到 `-32021` 回應，但這會在方法執行後才發生。
當方法首次發生此情況時，系統會顯示警告並建議設定該屬性。
若方法宣告了 `requiredCapabilities`，但傳回型別無法攜帶 `InputRequiredResult`，則會在啟動時發出警告。
此屬性涵蓋 roots、sampling 以及表單和 URL elicitation；依賴 `experimental` 或擴充套件功能的方法則需透過 SDK 的 `ClientCapabilities` 以程式設計方式註冊。
舊版伺服器會忽略此屬性並發出警告，正如對資源快取提示的處理一樣。

### 非同步 API 型別 {#_the_asynchronous_api_type}

`spring.ai.mcp.server.type=ASYNC` 會將註解方法、存儲庫以及 `ToolCallback` 配接器切換為其反應式組件。
方法可以傳回同步模型接受的任何傳回型別（現代或舊版）的 `Mono`、`CompletableFuture`、`CompletionStage` 或 `Publisher`。

MCP 請求只有一個結果，這決定了串流的規則。
宣告為傳回 `Flux` 的方法在啟動時會被拒絕；請改為傳回結果的 `Mono`，例如 `Mono<List<String>>` 或 `Mono<CompleteResult>`。
宣告為傳回 `Publisher` 或 `Object` 的方法會根據其傳回的值進行解析，因此在兩者之後的 `Mono` 代表單一值，而發出超過一個元素的發布者將導致呼叫失敗，而不是遺失元素。
工具會將失敗報告為錯誤結果，資源、提示詞或補全則會回應 `-32603`。

方法可藉由宣告 SDK 的 `McpAsyncNotifier` 來推送進度，其方法會傳回 `Mono<Void>`；與 `McpSyncNotifier` 相同，僅需該參數即可使回應變為串流。
請求上下文仍為相同的 `McpModernRequestContext`。

```java
@McpTool(name = "index", description = "Indexes the given paths")
public Mono<String> index(McpAsyncNotifier notifier, @McpToolParam(description = "paths") List<String> paths) {
    return Flux.range(0, paths.size())
        .concatMap(i -> notifier.progress(i + 1, (double) paths.size(), paths.get(i)).then(index(paths.get(i))))
        .then(Mono.just("Indexed " + paths.size() + " paths"));
}
```

非同步伺服器也接受純阻塞式的傳回型別。
此時方法會透過 `McpModernAsyncUtils.fromBlocking` 執行：在以阻塞方式處理請求時（WebMVC 傳輸層）於呼叫執行緒上執行，否則會在 Reactor 的 `boundedElastic` 排程器上執行，以確保 WebFlux 事件迴圈永遠不會被阻塞。
`ToolCallback` Bean 也會以相同的方式進行包裝。
另一方面，同步伺服器會略過具有非同步傳回型別（`Mono`、`Flux` 或其他 `Publisher`，或 `CompletionStage`）的方法並發出警告。
宣告了另一種程式設計模型之通知器的方法也會被略過並發出警告，且在其回呼被直接建構時會被拒絕。

非同步伺服器由非同步存儲庫提供相同的原語：`McpAsyncToolRepository`、`McpAsyncResourceRepository` 與 `McpAsyncPromptRepository`，預設由 `InMemoryAsyncToolRepository`、`InMemoryAsyncResourceRepository` 與 `InMemoryAsyncPromptRepository` 支援，並由下文所述的 `McpAsyncTool`、`AsyncResourceRegistration`、`AsyncResourceTemplateRegistration` 與 `McpAsyncPrompt` 清單 Bean 提供資料。
型別屬性僅用於挑選這些預設值：任一風格的存儲庫 Bean 都可以在任一型別上提供服務，這允許 `type=SYNC` 的應用程式從非阻塞存儲庫提供單一原語。
若針對同一個原語同時存在同步與非同步的存儲庫 Bean，應用程式在啟動時將會失敗。
存儲庫僅會讀取屬於其自身風格的清單 Bean。
當記憶體內存儲庫提供該原語時，另一種型別的清單 Bean（例如在 `type=ASYNC` 上的 `List<McpSyncTool>`）會導致應用程式在啟動時失敗。
若在應用程式定義的另一風格存儲庫旁存在這些清單（例如在 `type=ASYNC` 上帶有註解的方法位於 `McpSyncToolRepository` Bean 旁），伺服器會啟動並記錄一則警告，因為此類存儲庫可能是有意提供其自有的目錄。

::: info
兩種型別的傳輸層都是相同的。
在 `type=ASYNC` 下，WebFlux 傳輸層全程端到端皆為非阻塞；WebMVC 傳輸層則在容器執行緒上訂閱並等待結果（與處理同步處理常式相同），因此當地的 `McpRequestContext.isBlocking()` 為 `true`。
:::

### 執行階段變更與訂閱 {#_runtime_changes_and_subscriptions}

每個原語均由一個 SDK 存儲庫 Bean 提供服務：`McpSyncToolRepository`、`McpSyncResourceRepository` 和 `McpSyncPromptRepository`。
存儲庫負責列出定義，並將定義與其處理常式一起查出：`McpSyncTool`、`McpSyncPrompt` 和 `McpSyncResource` 是 SDK 針對定義與處理常式配對的類別，伺服器本身負責驗證請求並分派至處理常式。
除非你自己定義了該型別的 Bean，否則自動組態會為每個原語註冊一個記憶體內存儲庫（`InMemorySyncToolRepository`、`InMemorySyncResourceRepository`、`InMemorySyncPromptRepository`）以及支援 `subscriptions/listen` 的 `McpChangeFeed`。
注入記憶體內存儲庫可在執行階段新增或移除原語；相符的清單變更通知將廣播給接聽中的用戶端。
呼叫 `InMemorySyncResourceRepository.resourceUpdated(uri)` 可向訂閱者發送資源變更通知。
在 `type=ASYNC` 下，記憶體內存儲庫分別為 `InMemoryAsyncToolRepository`、`InMemoryAsyncResourceRepository` 和 `InMemoryAsyncPromptRepository`，並具有相同的 `add`、`remove` 和 `resourceUpdated(uri)` 方法。

#### 原語清單 Bean {#_the_primitive_list_beans}

帶有註解的方法與 `ToolCallback` Bean 並不會直接傳遞至伺服器。
自動組態會將它們發布為 SDK 原語型別的清單 Bean，而記憶體內存儲庫則是從這些清單建構而成。
清單是掃描端與存儲庫端之間的契約：你自己定義的存儲庫可以建構在相同的清單之上（如[依呼叫者進行篩選](#_filtering_per_caller)中的包裝函式所示），且你自己定義的清單 Bean 會合併到記憶體內存儲庫中。

| Bean 型別 | 產生自 | 取用者 |
| --- | --- | --- |
| `List<McpSyncTool>` | `@McpTool` 方法（Bean `modernTools`）、`ToolCallback` 與 `ToolCallbackProvider` Bean（Bean `modernSyncTools`） | `InMemorySyncToolRepository` |
| `List<SyncResourceRegistration>` | 帶有純 URI 的 `@McpResource` 方法（Bean `modernResources`） | `InMemorySyncResourceRepository` |
| `List<SyncResourceTemplateRegistration>` | 帶有 URI 範本的 `@McpResource` 方法（Bean `modernResourceTemplates`） | `InMemorySyncResourceRepository` |
| `List<McpSyncPrompt>` | `@McpPrompt` 方法（Bean `modernPrompts`） | `InMemorySyncPromptRepository` |

`SyncResourceRegistration` 與 `SyncResourceTemplateRegistration` 將資源或範本定義與其 `McpSyncResource` 配對，後者本身不攜帶任何定義。
在 `type=ASYNC` 下，契約與非同步組件相同：`List<McpAsyncTool>`（Bean `modernAsyncTools` 與 `modernAsyncToolCallbacks`）、`List<AsyncResourceRegistration>` (`modernAsyncResources`)、`List<AsyncResourceTemplateRegistration>` (`modernAsyncResourceTemplates`) 以及 `List<McpAsyncPrompt>` (`modernAsyncPrompts`)，由 `InMemoryAsync*Repository` Bean 取用。
每種清單型別可以有多個 Bean，因此請將它們注入為 `ObjectProvider<List<McpSyncTool>>` 並打平 (flatten)，如下方範例所示。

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

補全沒有自有的清單 Bean，也沒有獨立的存儲庫。
補全處理常式隨附於其補全的提示詞或資源範本，由提示詞與資源存儲庫從中提供 `completion/complete` 服務。
每個 `@McpComplete` 方法都會附加到它所指定的 `@McpPrompt` 方法或 `@McpResource` 範本，若找不到對應項目，應用程式將無法啟動；靜態資源沒有變數，因此指定其 URI 也會失敗。
若補全對應的提示詞或範本方法被略過（例如在 `type=SYNC` 上具有非同步傳回型別的方法），該補全也會被略過並發出警告。
單一方法可以為其提示詞或範本的每個引數提供補全，並從 `CompleteRequest.argument().name()` 讀取引數名稱。

在程式碼中定義的提示詞或範本可透過 `McpSyncPrompt` 或 `SyncResourceTemplateRegistration`（及其非同步組件）上的 `withCompletionHandler` 接收其處理常式：

```java
@Bean
List<SyncResourceTemplateRegistration> cityResources() {
    return List.of(SyncResourceTemplateRegistration
        .of(ResourceTemplate.builder("weather://{city}", "weather").build(), this::readWeather)
        .withCompletionHandler((ctx, request) -> CompleteResult.of(
            new CompleteResult.Completion(cities.startingWith(request.argument().value())))));
}
```

對於未知的提示詞或範本，以及提示詞或範本未宣告的引數，伺服器會回應 `-32602`；對於沒有處理常式的提示詞或範本，則回應空值。
`spring.ai.mcp.server.capabilities.completion=false` 會在建構記憶體內提示詞與資源存儲庫時設定 `completionSupported(false)`，此時伺服器既不會宣告 `completions`，也不會回應 `completion/complete`。

::: info
對於如 Spring AI 2.1.0-RC2 般註冊補全的應用程式，請參閱[升級注意事項](../../upgrading/spring-ai-2-1.md#upgrading-modern-mcp-completions)。
:::

#### 依呼叫者進行篩選 {#_filtering_per_caller}

若要向不同的呼叫者展示不同的子集，同時又不放棄註解目錄，你可以自行定義存儲庫 Bean：從自動組態所使用的相同清單 Bean 建構記憶體內存儲庫，並對其進行包裝。
由於存在自訂的 `McpSyncToolRepository` Bean，自動組態的記憶體內存儲庫將會退讓。
透過篩選 `list` 並從 `find` 傳回 `null` 的包裝器可以完全隱藏原語：它不會被列出，且對它的呼叫、讀取或取得將回應 `Unknown tool`、`Unknown resource` 或 `Unknown prompt` (`-32602`)，就如同該原語不存在一樣。
除非有 `McpTransportContextExtractor<ServerRequest>` Bean 進行填寫，否則包裝器透過 `McpRequestContext` 接收到的傳輸上下文將為空（請參閱[自訂伺服器與傳輸層](#_customizing_the_server_and_the_transport)）。
下方範例透過 `McpTransportContexts.header(ctx, name)` 讀取 `X-Role`，因此需要一個複製該標頭的擷取器：

```java
@Bean
McpTransportContextExtractor<ServerRequest> roleHeaderExtractor() {
    return request -> McpTransportContexts.fromHeaders(List.of("X-Role"), request.headers().asHttpHeaders()::get);
}
```

標頭的可信度完全取決於設定它的來源：用戶端可以傳送任何它喜歡的 `X-Role`，因此此類篩選器應置於閘道或安全篩選器之後，在驗證呼叫者身分後覆寫該標頭。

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

`ObjectProvider` 會收集所有 `List<McpSyncTool>` Bean，因此包裝器可以同時支援帶註解的工具與 `ToolCallback`。
取決於呼叫者的清單必須以 `cacheScope: private` 傳回（如上所示），以防止共享快取將某個呼叫者的檢視提供給另一個呼叫者。
在存儲庫分頁後才篩選頁面的包裝器可能會傳回不足額的頁面；請在分頁前進行篩選，或將 `spring.ai.mcp.server.modern.page-size` 保持未設定狀態，以便在單一頁面上提供所有內容。
在 `subscriptions/listen` 上的資源訂閱是由 SDK 直接比對而無需查詢存儲庫，因此隱藏資源的更新通知仍會傳送給訂閱了其 URI 的用戶端。
若要依呼叫者對這些通知進行縮小範圍，可在 `McpServerCustomizer<McpServer.Builder>` 中透過 `restrictSubscriptions(…)` 設定 `SubscriptionRestriction`。

::: warning
`supportsCompletion()` 以及資源存儲庫上的 `findTemplate` 是 SDK 介面的預設方法，因此提示詞或資源包裝器必須委派這些方法，否則將會無訊息地關閉補全功能。
相對地，包裝器從 `find` 中隱藏的提示詞，或從 `findTemplate` 中隱藏的範本，在補全中也會一併被隱藏。
:::

#### 自訂存儲庫 {#_custom_repositories}

若要使用自訂存儲（資料庫、遠端目錄、工具閘道）來支援原語，請實作 SDK 存儲庫介面並將其定義為 Bean。
這些介面有兩個方法：`list` 和 `find`；資源存儲庫則額外增加了 `listTemplates` 和 `supportsSubscribe`，且 `find(ctx, uri)` 同時為列出的資源與範本比對項目提供服務。
提示詞與資源存儲庫僅在 `supportsCompletion()` 傳回 `true` 時才提供 `completion/complete` 服務。
提示詞的補全處理常式來自 `find` 傳回的 `McpSyncPrompt`，而資源範本的補全處理常式則來自 `findTemplate(ctx, uriTemplate)` 傳回的 `McpSyncResourceTemplate`。
`supportsCompletion()` 與 `findTemplate` 是預設停用補全的預設方法，因此為其提示詞提供補全的提示詞存儲庫需覆寫 `supportsCompletion()`，而為其範本提供補全的資源存儲庫則需同時覆寫這兩個方法。
該原語的記憶體內存儲庫將會退讓，且不再為其收集原語清單，因此你的存儲庫將成為單一真實來源 (single source of truth)。
其他原語的存儲庫不受影響。
頁面中留為 `null` 的清單 `ttlMs` 和 `cacheScope` 會取自 `spring.ai.mcp.server.modern.list-ttl` 和 `list-cache-scope`。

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
        ToolCatalog.Entry entry = catalog.find(tenant(ctx), name);   // 定義 + 處理常式，於呼叫時
        return entry != null ? McpSyncTool.of(entry.tool(), entry::call) : null;
    }

    private String tenant(McpRequestContext ctx) {
        return McpTransportContexts.header(ctx, "x-tenant");
    }
}
```

`McpSyncTool` 或 `McpSyncPrompt` 也可以透過 `of(definition, requiredCapabilities, handler)` 宣告其運作所必需的用戶端功能，這是 `requiredCapabilities` 屬性的程式設計對應項；在處理常式執行之前，伺服器會針對未宣告這些功能的用戶端回應 `-32021`。
`McpSyncResource` 透過 `of(requiredCapabilities, handler)` 接收它們，而 `SyncResourceRegistration.of(resource, requiredCapabilities, handler)` 與 `SyncResourceTemplateRegistration.of(…)` 也為已註冊的資源提供相同的功能。
實作非同步 SDK 介面之一（`McpAsyncToolRepository`、`McpAsyncResourceRepository`、`McpAsyncPromptRepository`）的存儲庫在任一 `type` 下都以相同方式提供服務；其 `list` 與 `find` 傳回 `Mono`，而空的 `find` 則表示「找不到 (not found)」。

### 自訂伺服器與傳輸層 {#_customizing_the_server_and_the_transport}

- 在伺服器建置之前，可以使用 `McpServerCustomizer<McpServer.Builder>` 來對 `McpServer.Builder` 進行自訂。
  可用於新增擴充功能或取代請求狀態編解碼器 (request state codec)。
- 傳輸建構器可使用 `McpServerCustomizer<WebMvcModernServerTransport.Builder>` 與 `McpServerCustomizer<WebFluxMcpTransport.Builder>` 進行自訂。
- 所有相符的客製化器 (customizer) Bean 都會被套用，並依據 `@Order` 或 `Ordered` 排序。
- `RequestStateCodec` Bean 可取代透過屬性設定的 HMAC 編解碼器。
- HTTP 傳輸層預設會使用 SDK 的 `DefaultServerTransportSecurityValidator` 來驗證每個請求的標頭，該驗證器不允許任何來源 (origin)，因此它會對每個帶有 `Origin` 標頭的請求（例如來自瀏覽器頁面的請求）回應 `403`。
  可以使用 `ServerHttpHeaderValidator` Bean 取代它，例如使用允許的來源與主機建構的 `DefaultServerTransportSecurityValidator`，或是使用 `ServerHttpHeaderValidator.NOOP` 關閉檢查。
- 處理常式、存儲庫與 `ToolCallback` 所看到的 `McpTransportContext` 預設為空：除非應用程式主動放入，否則不會有任何請求標頭、Cookie 或憑據傳遞給它們。
  `McpTransportContextExtractor<ServerRequest>` Bean 可從傳入的請求衍生上下文；`McpTransportContexts.fromHeaders(names, request.headers().asHttpHeaders()::get)` 會將具名標頭複製到 `McpTransportContexts.HEADERS` 下，可透過 `McpTransportContexts.header(ctx, name)` 進行讀取。
  在 WebMVC 上，擷取器也是解析呼叫者身分一次（例如從 `ServerRequest.principal()`）並儲存主體 (principal) 而非原始標頭的合適位置。
  在 WebFlux 上，擷取器執行於事件迴圈上，且 `ServerRequest.principal()` 傳回 `Mono`，因此無法在不造成阻塞的情況下於該處解析主體。
  若要將密封的 `requestState` 也繫結至該主體，請定義一個使用 `HmacRequestStateCodec.builder().principalExtractor(…)` 建構的 `RequestStateCodec` Bean；自動組態的編解碼器僅會將狀態繫結至方法與原語。
- 傳輸層是標準的 `WebMvcModernServerTransport` 與 `WebFluxMcpTransport` Bean，當需要更多控制權時，可以手動從 `McpRequestManager` 進行建構。

## 遷移注意事項 {#_migration_notes}

相較於基於工作階段的伺服器：

- `ctx.elicit(…)`、`ctx.sample(…)`、`ctx.roots()` 與 `ctx.ping()` 沒有直接的對等項。
  Elicitation、sampling 與 roots 改為多次往返請求；`ping` 已被移除。
- 日誌記錄 (Logging) 已被棄用且改為個別請求處理：用戶端透過請求 `_meta` 的 `io.modelcontextprotocol/logLevel` 鍵主動啟用，可透過 `McpModernRequestContext.requestMeta()` 存取。
  宣告了通知器的方法隨後可以使用 `notifier.notify(McpSchema.METHOD_NOTIFICATION_MESSAGE, new McpSchema.LoggingMessageParams(…))` 在該請求的串流上發送日誌訊息。
- 進度通知需要串流回應，方法可透過宣告 `McpSyncNotifier`（在 `type=ASYNC` 下為 `McpAsyncNotifier`）來啟用；`McpModernRequestContext` 僅攜帶請求資料。
- 支援 `type=ASYNC`：反應式方法傳回 `Mono`，阻塞式方法則會移出事件迴圈執行；請參閱[非同步 API 型別](#_the_asynchronous_api_type)。
- 用戶端發送的 `Mcp-Method`、`MCP-Protocol-Version` 以及（針對 `tools/call`、`prompts/get` 和 `resources/read`）`Mcp-Name` 標頭必須與本文內容一致。
  不一致的請求將被拒絕，並傳回 JSON-RPC 錯誤 `-32020`。
- `server/discover` 取代了 `initialize`；其快取提示以及清單快取提示由上述屬性控制。