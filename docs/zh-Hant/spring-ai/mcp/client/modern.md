# MCP 2026-07-28（「Modern」）連線

Streamable-HTTP 或 STDIO 連線可支援 [2026-07-28 MCP 規格修訂版](https://modelcontextprotocol.io/specification/2026-07-28)（即「現代 (modern)」通訊協定），該協定具備無狀態特性且無需 `initialize` 交握。
當連線的 `protocol` 屬性為 `MODERN` 時，即視為現代連線；若未設定該屬性，則連線保持使用舊版（legacy）通訊協定。
舊版與現代連線可在同一個應用程式中並存使用，且自動配置的 `SyncMcpToolCallbackProvider` bean 會同時回傳兩者的工具。

```yaml
spring:
  ai:
    mcp:
      client:
        streamable-http:
          connections:
            billing:
              url: http://localhost:8081
            tickets:
              url: http://localhost:8080
              protocol: MODERN
```

建立現代用戶端時無需聯絡伺服器，因此 `spring.ai.mcp.client.initialized` 並不適用；除非連線設定了 `listen=true`，否則在啟動時不會向現代伺服器傳送任何內容，請參閱[變更通知](#_change_notifications)。
現代 Streamable-HTTP 連線在兩種用戶端 starter 中均使用 MCP Java SDK 的 JDK `HttpClient` 傳輸。
現代 STDIO 連線會在應用程式啟動時啟動其伺服器處理程序，請參閱 [STDIO 連線](#mcp-modern-stdio-connections)。
本節中提及的用戶端與傳輸類型（例如 `McpClient`、`McpSyncClient`、`McpAsyncClient` 與 `McpHttpRequestCustomizer`）均屬於 `io.modelcontextprotocol.modern.client` 套件及其 `transport` 子套件，而非同名的舊版類別。
關於伺服器端部分，請參閱 [MCP 2026-07-28（「Modern」）伺服器](../server/modern.md)。

::: info
現代連線需要 MCP Java SDK `2.2.0` 系列或更新版本。
它們適用於兩種用戶端類型。
後續章節描述預設的同步類型；有關 `spring.ai.mcp.client.type=ASYNC`，請參閱[非同步用戶端類型](#_asynchronous_client_type)。
:::

## 現代連線屬性 {#_modern_connection_properties}

以下在 `spring.ai.mcp.client.stdio.connections.[name]` 下的 `protocol`、`client-scope` 與 `listen` 屬性，對於 STDIO 連線同樣適用。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `spring.ai.mcp.client.streamable-http.connections.[name].protocol` | 連線所使用的通訊協定：`LEGACY` 或 `MODERN`。 | `LEGACY` |
| `spring.ai.mcp.client.streamable-http.connections.[name].client-scope` | 有多少個用戶端為現代連線提供服務。`PER_REQUEST` 會在每次解析工具時建立一個用戶端，`ChatClient` 會對每個請求執行一次解析。`SHARED` 則在啟動時建立一個用戶端，適用於以單一身分呼叫伺服器的應用程式。`CUSTOM` 允許應用程式的 `SyncModernMcpClientScope` bean（若為 `type=ASYNC` 則為 `AsyncModernMcpClientScope`）為每個請求選擇用戶端，例如為每個使用者建立一個用戶端。 | `PER_REQUEST` |
| `spring.ai.mcp.client.streamable-http.connections.[name].listen` | 是否對現代連線的伺服器保持監聽串流開啟，以便在伺服器回報工具變更時立即捨棄保留的工具清單。請參閱[變更通知](#_change_notifications)。 | `false` |
| `spring.ai.mcp.client.request-timeout` | 與伺服器進行單次交換的逾時時間（從傳送請求到收到回應）。舊版用戶端使用相同的屬性。 | `20s` |
| `spring.ai.mcp.client.modern.call-timeout` | 整個呼叫的逾時時間，包括每次交換與等待輸入的總時間。 | - |
| `spring.ai.mcp.client.modern.unreachable-cool-down` | 無法連線的伺服器在再次被請求工具清單之前需冷卻多久。在此期間，其工具將被排除，其他連線的工具仍可正常使用。當連線失敗、請求逾時、回應遺失或伺服器回應用 `5xx`、`408` 或 `429` 狀態時，皆視為無法連線。任何其他失敗（例如 `401`、`403` 或 `404` 狀態）則會向呼叫者拋出例外，以便應用程式提示使用者重新登入或修正配置。設為 0 表示在每次請求時都會詢問伺服器。這也是已中斷的監聽串流重新開啟前的最長暫停時間（至少一秒），請參閱[變更通知](#_change_notifications)。 | `30s` |

現代連線的 `endpoint` 會附加至其 `url` 後方，且 `url` 中的路徑會予以保留：`http://host/api` 與 `/mcp` 會組合為 `http://host/api/mcp`。
`url` 的查詢參數會保留在端點後方：`http://host/api?tenant=a` 會組合為 `http://host/api/mcp?tenant=a`。

::: info
舊版 JDK `HttpClient` 傳輸改為針對 `url` 解析端點，因此在舊版中完整位址可直接作為 `url`，例如不帶 `endpoint` 的 `https://host/mcp`。
若在 `protocol=MODERN` 下使用該連線，則會將請求傳送至 `https://host/mcp/mcp`，且啟動時會記錄警告。
將此類連線更改為現代通訊協定時，請將 `url` 設定為 `https://host`。
:::

## 用戶端作用域與身分 {#_client_scope_and_identity}

一個現代用戶端代表一個呼叫者。
由於它不維護任何工作階段，且連線的所有用戶端皆共用同一個傳輸，因此建立成本極低。
連線的 `client-scope` 決定為其提供服務的用戶端數量：

- `PER_REQUEST`（預設值）：每次解析連線的工具時都會建立一個用戶端。
  `ChatClient` 會對每個請求解析一次工具，因此每個請求都有自己的用戶端，該請求的工具回呼函式將透過此用戶端呼叫伺服器。
- `SHARED`：在應用程式啟動時建立一個用戶端，並在所有請求中共用。
  當應用程式以單一身分（例如服務帳戶）呼叫伺服器時請使用此設定。
- `CUSTOM`：由應用程式中的 `SyncModernMcpClientScope` bean（若為 `type=ASYNC` 則為 `AsyncModernMcpClientScope`）決定每個請求使用的用戶端。
  可用於以自訂方式保留用戶端，例如為每個使用者建立一個用戶端，請參閱[自訂用戶端作用域](#_custom_client_scope)。

舊版用戶端一律為共用模式，請參閱[用戶端作用域與工作階段邊界](./index.md#client-scope-and-session-boundaries)。

::: warning
請向 `ChatClient` 註冊 provider，而不是註冊其回傳的回呼函式：`ChatClient.builder(chatModel).defaultToolCallbacks(toolCallbackProvider)`。
僅從 `getToolCallbacks()` 取得一次的回呼函式（例如在建立 bean 時），將始終綁定至該次單一呼叫所使用的用戶端。
:::

呼叫者的身分透過兩個步驟傳遞至伺服器。
`McpClientCustomizer<McpClient.SyncBuilder>` bean 會設定用戶端的 `transportContextProvider`，以提供每次呼叫的 `McpTransportContext`。
`McpHttpRequestCustomizer` bean 會新增至每個現代 Streamable-HTTP 連線的傳輸中，並將該上下文轉換為 HTTP 標頭：

```java
@Bean
McpClientCustomizer<McpClient.SyncBuilder> callerCustomizer() {
    return (connectionName, builder) -> {
        // 在建構用戶端時執行：若為 PER_REQUEST 則對每個請求執行一次，
        // 執行於解析工具的執行緒上。
        McpTransportContext caller = McpTransportContext.create(Map.of("user", CurrentUser.name()));
        builder.transportContextProvider(() -> caller);
    };
}

@Bean
McpHttpRequestCustomizer accessTokenCustomizer(TokenService tokens) {
    return McpHttpRequestCustomizer.fromSync((request, headers, context) ->
            headers.set("Authorization", "Bearer " + tokens.accessToken((String) context.get("user"))));
}
```

`CurrentUser` 與 `TokenService` 代表應用程式辨識呼叫者與獲取權杖的方式（例如 Spring Security 上下文）。

若定義了 `McpHttpAuthorizationErrorHandler` bean，則由它決定收到 `401` 或 `403` 回應的請求是否應重試。
若未定義，此類回應將導致呼叫失敗。
若此回應發生於工具清單查詢期間，將導致 `getToolCallbacks()` 失敗，以便應用程式提示使用者重新登入。

::: warning
若伺服器對不同呼叫者的回應有所不同，請勿在呼叫者之間共用同一個用戶端。
共用的用戶端可能會保留第一個呼叫者收到的工具清單，並將其回傳給後續的每個呼叫者。

若設定 `client-scope=SHARED`，用戶端自訂器僅會在啟動時執行一次。
因此，共用用戶端的 `transportContextProvider` 必須在每次呼叫時讀取呼叫者資訊，而不能像上述範例那樣直接擷取。
:::

<a id="mcp-modern-re-exposed-tools"></a>

::: warning
請勿在同一個應用程式的 MCP 伺服器中透過 `spring.ai.mcp.server.expose-mcp-client-tools=true` 重新公開現代連線的工具。
伺服器會在啟動時於任何請求之外取得工具回呼一次。
因此，工具清單是在沒有呼叫者的情況下列出的，回呼函式也會始終綁定至該次解析所對應的用戶端。

伺服器的每個呼叫者都將看到下游伺服器未針對特定呼叫者顯示的工具，且工具的呼叫也不代表任何呼叫者。
若用戶端自訂器在沒有呼叫者時提供應用程式的憑據（例如服務帳戶憑據），則會將該憑據借給伺服器的每個呼叫者使用。

若要為自有伺服器的呼叫者呼叫現代伺服器的工具，請如前所述，在自有的工具方法中為每個請求的呼叫者單獨解析這些工具。
:::

### 串流回應 {#_streaming_responses}

使用 `ChatClient.stream()` 時，工具會在呼叫 `stream()` 的執行緒上進行解析，而模型的工具呼叫會在稍後於 Reactor 排程器執行緒上執行。
綁定至呼叫執行緒的值（例如安全上下文）在該排程器執行緒上不可見。

上述自訂器是安全的。
它在建構用戶端時（於呼叫執行緒上）讀取呼叫者資訊，而工具回呼會將該用戶端帶入執行工具的執行緒中。

若 `transportContextProvider` 在每次呼叫時讀取綁定於執行緒的值，則在排程器執行緒上將無法看到呼叫者。
這適用於所有從執行緒取得呼叫者的 `SHARED` 連線。
此類應用程式必須自行將呼叫者傳遞至工具執行執行緒。

### 自訂用戶端作用域 {#_custom_client_scope}

內建的兩種作用域都不會為每個呼叫者保留 `private` 工具清單：`PER_REQUEST` 不保留任何內容，而 `SHARED` 對所有呼叫者僅使用一個用戶端。
設定 `client-scope=CUSTOM` 的連線將用戶端的選擇委託給 `SyncModernMcpClientScope` bean。
該 bean 會接收連線物件以及用於建構新用戶端的工廠，該用戶端會依據該連線的所有設定進行配置：包含逾時、帶註解的處理常式與用戶端自訂器。
以下作用域範例為每個使用者保留一個用戶端：

```java
@Bean
SyncModernMcpClientScope perUserClientScope() {
    Map<String, McpSyncClient> clients = new ConcurrentHashMap<>();
    return (connection, clientFactory) -> clients.computeIfAbsent(
            connection.name() + "/" + CurrentUser.name(), key -> clientFactory.get());
}
```

```yaml
spring:
  ai:
    mcp:
      client:
        streamable-http:
          connections:
            tickets:
              url: http://localhost:8080
              protocol: MODERN
              client-scope: CUSTOM
```

使用者的用戶端會在 `ttlMs` 期間保留該使用者的 `private` 清單，因此工具只會為每個使用者列出一次，而非對每個請求都列出一次。
每次解析連線的工具時，作用域都會在解析工具的執行緒上被呼叫，該請求的工具回呼函式將透過其回傳的用戶端呼叫伺服器。
若連線設定了 `client-scope=CUSTOM` 卻未定義 `SyncModernMcpClientScope` bean（若為 `type=ASYNC` 則為 `AsyncModernMcpClientScope`），啟動將會失敗。
該作用域必須回傳工廠建構的用戶端，無論是全新建立的還是從先前呼叫中保留下來的。

在編寫自訂作用域時，請注意以下事項：

- **連線 (Connections)：** 單一作用域 bean 會為所有設定 `client-scope=CUSTOM` 的連線提供服務。
  請針對每個連線分別保留用戶端，如範例中的 key 所示。
  若為其他連線建構的用戶端向該連線的伺服器傳送請求，將因無效而被拒絕並擲出 `IllegalStateException`。
- **用戶端數量 (Number of clients)：** 作用域決定保留多少用戶端以及保留多久。
  用戶端不持有任何必須釋放的資源，因此不再需要的用戶端可直接捨棄。
  請限制隨使用者增長的註冊表大小，例如使用可清除閒置項目的快取。
- **憑據 (Credentials)：** 保留的用戶端生命週期長於建立它的請求。
  用戶端自訂器可以在建構用戶端時擷取呼叫者是誰（如上述 `callerCustomizer`），但不能擷取會過期的憑據。
  請在每次呼叫時讀取該呼叫者目前的權杖（如上述 `accessTokenCustomizer`）。
- **已變更的工具 (Changed tools)：** 當監聽串流捨棄連線的工具清單時，連線的每個用戶端在下一次列出工具時都會向伺服器查詢。
  工具回呼 provider 的 `invalidateCache()` 以及 `McpToolsChangedEvent` 僅適用於舊版用戶端，不會捨棄現代連線的工具清單。
- **應用程式內部運作 (Work of the application)：** 作用域不會針對監聽串流或清單變更方法執行前的清單查詢被呼叫。
  它們會在任何請求之外使用相同工廠建構自己的用戶端，因此在沒有呼叫者的情況下永遠不會向作用域請求用戶端。

## 工具清單 {#_tool_listings}

現代連線的工具會在請求解析工具時列出，並讀取清單的所有分頁。
伺服器藉由隨清單傳送的 `ttlMs` 與 `cacheScope`，決定是否可為後續請求保留清單：

| 來自伺服器的清單設定 | `PER_REQUEST` 連線 | `SHARED` 連線 |
| --- | --- | --- |
| `ttlMs` 為 0 | 每個請求重新列出。 | 每個請求重新列出。 |
| `ttlMs` 大於 0，`cacheScope` 為 `public` | 在 `ttlMs` 期間保留並用於所有請求。 | 在 `ttlMs` 期間保留並用於所有請求。 |
| `ttlMs` 大於 0，`cacheScope` 為 `private` | 每個請求重新列出，因為不同呼叫者的清單可能有所不同。 | 由共用用戶端在 `ttlMs` 期間保留。 |

設定 `client-scope=CUSTOM` 的連線其行為取決於用戶端的保留模式：被保留下來的用戶端（例如針對單一使用者）會像共用用戶端一樣在 `ttlMs` 期間保留 `private` 清單；而僅為單次請求建立的用戶端則不保留任何清單。

保留的清單僅能省去 `tools/list` 請求。
工具呼叫本身始終會透過發出請求的用戶端傳送至伺服器。
伺服器工具的變更將在保留清單的 `ttlMs` 到期後生效；若連線監聽了伺服器的變更，則會立即生效，請參閱[變更通知](#_change_notifications)。

::: tip
除非另有配置，否則 Spring AI 現代伺服器傳送的 `ttlMs` 為 0 且 `cacheScope` 為 `private`，因此預設情況下會為每個請求重新列出工具。
若伺服器向所有呼叫者提供完全相同的工具，請在伺服器端同時設定 `spring.ai.mcp.server.modern.list-ttl` 與 `spring.ai.mcp.server.modern.list-cache-scope=PUBLIC`，請參閱[其配置屬性](../server/modern.md#_configuration_properties)。
:::

::: info
`PER_REQUEST` 連線無法保留 `private` 清單，即使伺服器允許大於 0 的 `ttlMs` 也是如此。
此類連線只會記錄一次 `INFO` 訊息。
若應用程式以單一身分呼叫伺服器，請將連線設定為 `client-scope=SHARED`。
若要為每個使用者保留清單，請設定 `client-scope=CUSTOM`，請參閱[自訂用戶端作用域](#_custom_client_scope)。
:::

## 變更通知 {#_change_notifications}

現代伺服器會透過監聽串流（用戶端保持開啟的長連線請求）回報其工具的變更。
設定 `listen=true` 的連線會開啟此類串流，一旦伺服器回報其工具發生變更，該連線保留的工具清單便會立即被捨棄：

```yaml
spring:
  ai:
    mcp:
      client:
        streamable-http:
          connections:
            tickets:
              url: http://localhost:8080
              protocol: MODERN
              listen: true
```

串流會在應用程式啟動完成後開啟，無需等待伺服器。
若伺服器無法連線或不支援監聽串流，並不會導致啟動失敗。
中斷或無法開啟的串流會在一秒後嘗試重新開啟。
若再次失敗，後續的每次嘗試等待時間將加倍，最長可達 `spring.ai.mcp.client.modern.unreachable-cool-down` 所設定的時間。
一旦串流穩定運作達該時間長度，暫停間隔將重新計算。
因此，短暫的中斷可快速復原，而長期無法連線或不支援監聽串流的伺服器，其被查詢的頻率也不會高於一般工具清單查詢的頻率。
每當串流建立或已建立的串流中斷時，保留的清單都會被捨棄，因為期間可能已有未回報的變更。
無法成功建立的串流不會影響既有的保留清單。
無論是否有監聽串流，清單的 `ttlMs` 仍是變更未被察覺的最長時間上限。

未設定 `listen=true` 的連線不會開啟串流，啟動時也不會向其伺服器傳送任何內容。
只有在工具清單被保留的情況下監聽才具備效益：即具有 public 清單的連線、設定 `client-scope=SHARED` 的連線，或是保留其用戶端的 `CUSTOM` 作用域連線。
此屬性適用於透過配置屬性設定的現代連線。
若舊版連線設定了此屬性將會記錄警告，而應用程式以 `NamedModernClientMcpTransport` bean 提供的新增連線則不會進行監聽。

應用程式可透過 `SyncModernMcpChangeListener` bean 自行接收變更事件：

```java
@Bean
SyncModernMcpChangeListener toolChangeLogger() {
    return (connection, event) -> logger.info("The server of {} reported {}", connection.name(), event);
}
```

應用程式也可以自行定義 `SyncModernMcpChangeSubscriber` bean，以自行挑選哪些連線需要開啟監聽串流。

::: warning
監聽串流屬於應用程式本身，不屬於特定呼叫者。
它是在任何請求之外，由其獨立的用戶端建立（或在 `client-scope=SHARED` 下由共用用戶端建立），因此 `transportContextProvider` 與 `McpHttpRequestCustomizer` bean 在其中看不到任何呼叫者。
伺服器必須接受帶有應用程式憑據或不帶任何憑據的串流。
從安全上下文等處讀取呼叫者的用戶端自訂器，必須能夠處理呼叫者不存在的情況。
:::

在[MCP 用戶端註解](./index.md#_mcp_client_annotations)中介紹的 `@McpToolListChanged`、`@McpPromptListChanged` 與 `@McpResourceListChanged` 方法，會針對設定了 `listen=true` 的現代連線進行呼叫。
若相關方法需要接收通知，該串流同時也會監聽提示詞（prompts）與資源（resources）清單的變更。
若方法指定了未設定 `listen=true` 的現代連線，該方法將不會被呼叫，且會在啟動時記錄警告。
回傳 `Mono` 的方法亦同，因為同步用戶端類型僅會呼叫同步方法。
非同步用戶端類型則會呼叫反應式方法，請參閱[反應式變更通知](#_reactive_change_notifications)。

```java
@McpToolListChanged(clients = { "billing", "tickets" })
public void toolsChanged(List<McpSchema.Tool> tools) {
    logger.info("The server now has {} tools", tools.size());
}
```

單一方法可同時為兩種通訊協定的連線提供服務，且接收的清單可採用任一通訊協定的架構類型。
由於現代伺服器回報的變更事件中不包含清單資料，因此會先查詢工具、提示詞或資源清單。
這些清單是代表應用程式進行查詢的（如同監聽串流也是為應用程式開啟）：若伺服器對不同呼叫者給予不同回應，此時查詢將在沒有呼叫者的情況下進行。
若方法的架構類型不支援某些工具、提示詞或資源（例如舊版類型不支援沒有名稱的資源），這些項目將被排除在清單外並記錄日誌。

以下兩種情況會呼叫這些方法：

- **回報變更：** 伺服器主動回報其工具、提示詞或資源清單發生變更。
- **串流重新建立：** 原串流已中斷並重新建立成功。
  在此期間伺服器的操作未被回報（例如伺服器重啟並套用了其他工具），因此會以目前的清單呼叫這些方法。

在連線建立第一個串流時，或伺服器無法連線期間，不會呼叫這些方法。
方法會在工具回呼 provider 捨棄保留的清單後被呼叫，因此當方法向 provider 索取工具時，將取得最新的工具資料。

::: info
若應用程式定義了 `SyncModernMcpChangeSubscriber` bean，則只會針對該 subscriber 的連線呼叫這些方法，且由該 subscriber 決定串流是否監聽提示詞與資源：請參閱其 `connection(connection, promptsChanged, resourcesChanged)` 建構器方法。
:::

## 工具名稱與篩選 {#_tool_names_and_filtering}

現代連線的工具命名格式為 `<connection>_<tool>`，例如 `tickets` 連線的 `search` 工具命名為 `tickets_search`。
工具名稱中不允許的字元會被移除，連字號會轉換為底線。
超過 64 個字元的名稱會保留其開頭（包含連線名稱），並以根據連線名稱與工具名稱衍生出的 8 個字元作結尾，確保兩個長名稱之間不會產生衝突。
可定義 `McpModernToolNamePrefixGenerator` bean 來自訂工具名稱：

```java
@Bean
McpModernToolNamePrefixGenerator modernToolNames() {
    return McpModernToolNamePrefixGenerator.noPrefix();
}
```

在所有舊版與現代工具中，若最終有兩個工具同名，工具解析將失敗並擲出 `IllegalStateException`。

`McpModernToolFilter` bean 決定公開哪些現代連線的工具。
它會接收連線物件（包含連線名稱）以及工具物件：

```java
@Bean
McpModernToolFilter modernToolFilter() {
    return (connection, tool) -> !(connection.name().equals("tickets") && tool.name().startsWith("admin_"));
}
```

在[工具篩選](./tools.md#_tool_filtering)與[工具名稱前綴產生](./tools.md#mcp-tool-name-prefix-generation)中描述的 `McpToolFilter` 與 `McpToolNamePrefixGenerator` bean 採用的是舊版通訊協定型別，不適用於現代連線：

- 定義了 `McpToolFilter` bean 且具有現代連線的應用程式，必須同時定義 `McpModernToolFilter` bean，否則將無法啟動。
  `McpModernToolFilter.acceptAll()` 會公開所有工具。
- 若自訂了 `McpToolNamePrefixGenerator` bean 但未定義 `McpModernToolToolNamePrefixGenerator` bean，系統將記錄警告，且現代工具將維持其預設的 `<connection>_<tool>` 命名規則。

請各定義一個單一的 `McpModernToolFilter` bean 與 `McpModernToolNamePrefixGenerator` bean。
同類型若存在多個 bean，除非其中一個標記為 `@Primary`，否則將導致啟動失敗，以確保篩選器不會在未察覺的情況下被捨棄。

`ToolContextToMcpMetaConverter` bean 同時適用於兩種通訊協定。
對於現代工具呼叫，`progressToken` 項目以及鍵名以 `io.modelcontextprotocol/` 開頭的項目會被排除，因為用戶端會自行設定這些值。

## 引出 (Elicitation) 與進度處理常式 {#_elicitation_and_progress_handlers}

在 [MCP 用戶端註解](./index.md#_mcp_client_annotations)中描述的 `@McpElicitation` 與 `@McpProgress` 方法亦支援現代連線。
方法會為其 `clients` 屬性所指定的連線提供服務，無論該連線使用何種通訊協定，因此單一方法可同時回應舊版與現代伺服器：

```java
@McpElicitation(clients = { "billing", "tickets" })
public ElicitResult confirm(ElicitRequest request) {
    boolean confirmed = askUser(request.message());
    return new ElicitResult(confirmed ? Action.ACCEPT : Action.DECLINE, Map.of("confirmed", confirmed));
}

@McpProgress(clients = { "billing", "tickets" })
public void progress(ProgressNotification notification) {
    logger.info("{} of {}: {}", notification.progress(), notification.total(), notification.message());
}
```

處理常式方法可接受舊版通訊協定的架構類型（`io.modelcontextprotocol.spec.McpSchema`，如上所示），或現代修訂版的架構類型（`io.modelcontextprotocol.modern.McpSchema`）。
請求或通知會轉換為該方法所接受的類型，且方法的回答會再轉換回去，但有以下兩個限制：

- 接受舊版類型的方法可回應現代連線的表單引出（form elicitation）請求，但無法回應其 URL 引出請求，因為舊版的 `ElicitUrlRequest` 需要現代通訊協定所沒有的 `elicitationId`。
  若要回應現代連線的 URL 請求，請採用現代的 `ElicitUrlRequest` 或現代的 `ElicitRequest`。
- 舊版 `ElicitResult` 的 `_meta` 不會傳送給現代伺服器，因為現代伺服器的結果中沒有該欄位。

連線可分別擁有一個處理表單請求的 `@McpElicitation` 方法和一個處理 URL 請求的方法，例如一個接受 `ElicitFormRequest` 的方法搭配另一個接受現代 `ElicitUrlRequest` 的方法。
接受通用 `ElicitRequest` 的方法代表可處理這兩種請求，因此它必須是其指定連線中唯一的引出方法。
舊版連線會宣告其方法所能處理的請求種類：表單引出，以及當其中一個方法僅接受 URL 請求時的 URL 引出。

現代用戶端會宣告其具備處理常式的引出模式，且只有在擁有進度處理常式時才會向伺服器請求進度回報。
因此，若伺服器工具需要表單引出，但連線未設定表單引出處理常式（未透過 `@McpElicitation` 方法或用戶端自訂器設定），該工具將被拒絕執行。

在現代連線上，引出並非來自伺服器的獨立請求。
伺服器會在工具呼叫的回應中附帶其所需的輸入，用戶端呼叫處理常式，隨後攜帶回覆再次傳送工具呼叫。
引出處理常式運行於發起工具呼叫的執行緒上，而進度處理常式則運行於另一個執行緒上。

處理常式方法可接受其所服務之工具呼叫的 `ToolContext` 作為額外參數。
對於現代連線，處理常式是針對每次工具呼叫個別設定的，因此方法能得知該請求隸屬於哪次呼叫，進而得知對應的使用者：

```java
@McpElicitation(clients = "tickets")
public ElicitResult confirm(ElicitFormRequest request, ToolContext toolContext) {
    String user = (String) toolContext.getContext().get("user");
    boolean confirmed = askUser(user, request.message());
    return confirmed ? ElicitResult.accept(Map.of("confirmed", true)) : ElicitResult.decline();
}
```

應用程式會在發送請求時提供工具上下文，例如 `chatClient.prompt(…).toolContext(Map.of("user", userName))`。
這在處理常式不運行於請求執行緒的串流回應中同樣適用。
當請求不屬於 Spring AI 發起的工具呼叫時，`ToolContext` 為 `null`：例如舊版連線（其引出請求與進度通知不與工具呼叫綁定），以及應用程式直接使用的現代用戶端。

::: warning
除非 `ToolContextToMcpMetaConverter` bean 另有決定，否則 `ToolContext` 的內容也會在工具呼叫的 `_meta` 中傳送給伺服器。
若工具上下文中包含伺服器不可見的敏感資料，請定義 `ToolContextToMcpMetaConverter.noOp()` bean，請參閱[工具上下文轉 MCP Meta 轉換器](./tools.md#_tool_context_to_mcp_meta_converter)。
:::

對於某個連線的工具呼叫，指定該連線的註解方法優先權高於透過 `McpClientCustomizer<McpClient.SyncBuilder>` bean 設定的處理常式。
未被註解方法指定的連線，請在自訂器中設定 `formElicitation(…)`、`urlElicitation(…)` 或 `progress(…)`。

`SyncModernMcpToolCallCustomizer` bean 透過每次呼叫的 `ToolContext` 來自訂現代連線的每次工具呼叫。
這些 bean 會依序套用，執行於註解處理常式設定完成之後，因此它們可以為單次呼叫取代處理常式，或是設定任何依賴該呼叫的內容（例如逾時時間）：

```java
@Bean
SyncModernMcpToolCallCustomizer reportTimeout() {
    return (connection, toolSpec, toolContext) -> connection.name().equals("reports")
            ? toolSpec.roundTimeout(Duration.ofMinutes(5)) : toolSpec;
}
```

指定了現代連線但無法為其提供服務的處理常式方法，在啟動時會記錄警告，例如僅接受舊版 `ElicitUrlRequest` 的 `@McpElicitation` 方法，或非同步的處理常式方法。

::: info
現代連線不會呼叫 `@McpSampling` 與 `@McpLogging` 方法，且啟動時會為其記錄警告。
現代用戶端既不支援取樣 (sampling)，也不支援記錄 (logging)。
關於 `@McpToolListChanged`、`@McpPromptListChanged` 與 `@McpResourceListChanged` 方法，請參閱[變更通知](#_change_notifications)。
:::

## 非同步用戶端類型 {#_asynchronous_client_type}

當設定 `spring.ai.mcp.client.type=ASYNC` 時，現代連線將使用 MCP Java SDK 的非同步用戶端，且 `AsyncMcpToolCallbackProvider` bean 會同時回傳現代與舊版用戶端的工具。
連線屬性維持不變：包含 `protocol`、`client-scope`、`listen` 以及全域的 `spring.ai.mcp.client.modern` 屬性。

工具仍透過 `ToolCallback` 協定進行解析與呼叫，該協定會阻塞直到結果產生為止，請參閱[阻塞呼叫](#_blocking_calls)。

用於自訂連線的 bean 均有其非同步對應項：

| 同步類型 | 非同步類型 | 用途 |
| --- | --- | --- |
| `McpClientCustomizer<McpClient.SyncBuilder>` | `McpClientCustomizer<McpClient.AsyncBuilder>` | 自訂每個用戶端。 |
| `SyncModernMcpClientScope` | `AsyncModernMcpClientScope` | 為設定 `client-scope=CUSTOM` 的連線選擇請求的用戶端。 |
| `SyncModernMcpToolCallCustomizer` | `AsyncModernMcpToolCallCustomizer` | 自訂每次工具呼叫。 |
| 用戶端的 `transportContextProvider` | `AsyncModernMcpTransportContextProvider` | 提供請求的呼叫者資訊。 |
| `SyncModernMcpChangeListener` | `AsyncModernMcpChangeListener` | 接收伺服器回報的變更。 |
| `SyncModernMcpChangeSubscriber` | `AsyncModernMcpChangeSubscriber` | 維持監聽串流開啟。 |

`McpModernToolFilter`、`McpModernToolNamePrefixGenerator` 以及 `McpHttpRequestCustomizer` bean 適用於這兩種類型。

### 身分 {#_identity}

非同步用戶端不持有呼叫者身分。
它從 Reactor 上下文中讀取每個請求的呼叫者，而解析工具屬於阻塞呼叫且不帶有上下文。
請定義 `AsyncModernMcpTransportContextProvider` bean 來提供呼叫者資訊：

```java
@Bean
AsyncModernMcpTransportContextProvider callerProvider() {
    // 當工具解析時，在解析工具的執行緒上呼叫。
    return connection -> McpTransportContext.create(Map.of("user", CurrentUser.name()));
}
```

每次解析連線的工具時都會呼叫該 bean（`ChatClient` 會對每個請求執行一次）。
其回傳的上下文會隨工具清單查詢傳送，且該請求的工具回呼會保留此上下文，因此稍後或在其他執行緒上執行的工具仍會代表該呼叫者發起呼叫。
`McpHttpRequestCustomizer` bean 會將該上下文轉換為 HTTP 標頭，就像在同步類型中所做的一樣。

該 bean 是呼叫者資訊的唯一來源，因此清單查詢與工具呼叫始終代表相同的呼叫者發出。
若未定義此 bean 或其回傳 `McpTransportContext.EMPTY`，則兩者都會在沒有呼叫者的情況下發出。

::: info
聊天呼叫的 Reactor 上下文中的 `McpTransportContext` 不會被使用。
它可能屬於其他來源（例如同一個應用程式中 MCP 伺服器正在處理的請求），不得傳播至其他伺服器。
:::

::: warning
若伺服器對不同呼叫者的回應不同，請勿將此 bean 與 `client-scope=SHARED` 搭配使用。
共用用戶端會為其所有請求保留 `private` 工具清單（無論呼叫者是誰），此組合在啟動時會記錄警告。
請使用 `PER_REQUEST`，或搭配為每個呼叫者保留用戶端的 `AsyncModernMcpClientScope` 使用 `CUSTOM`。
:::

### 反應式處理常式 {#_reactive_handlers}

如[引出與進度處理常式](#_elicitation_and_progress_handlers)所述，`@McpElicitation` 與 `@McpProgress` 方法亦支援非同步現代連線。
在非同步用戶端類型下，它們為反應式方法：引出方法回傳其結果的 `Mono`，而進度方法回傳 `Mono<Void>`。

```java
@McpElicitation(clients = "tickets")
public Mono<StructuredElicitResult<Confirmation>> confirm(McpSchema.ElicitRequest request, ToolContext toolContext) {
    return askTheUser(toolContext, request.message())
        .map(confirmed -> new StructuredElicitResult<>(ElicitResult.Action.ACCEPT, new Confirmation(confirmed), null));
}

@McpProgress(clients = "tickets")
public Mono<Void> progress(ProgressParams progress) {
    return Mono.fromRunnable(() -> logger.info("{} {}", progress.progress(), progress.message()));
}
```

此範例採用 `StructuredElicitResult` 所使用的舊版架構類型（`io.modelcontextprotocol.spec.McpSchema`），因此它僅能回應表單請求。
方法可以採用任一通訊協定的架構類型，並可選擇性接收其所服務之工具呼叫的 `ToolContext`，如同同步方法一樣。
在非同步類型下，每個連線配置一個引出方法；接受現代 `ElicitRequest` 的方法可同時回應表單與 URL 請求。
指定了非同步現代連線但無法提供服務的方法（例如同步方法），在啟動時會記錄警告。

### 反應式變更通知 {#_reactive_change_notifications}

如[變更通知](#_change_notifications)所述，設定 `listen=true` 的連線在非同步類型下也會維持監聽串流開啟。
當伺服器回報變更時，工具回呼 provider 會捨棄保留的工具清單，並使用伺服器的項目呼叫反應式 `@McpToolListChanged`、`@McpPromptListChanged` 與 `@McpResourceListChanged` 方法：

```java
@McpToolListChanged(clients = "tickets")
public Mono<Void> toolsChanged(List<McpSchema.Tool> tools) {
    return Mono.fromRunnable(() -> logger.info("The tickets server now has {} tools", tools.size()));
}
```

清單變更方法回傳 `Mono<Void>`，且可接收任一通訊協定架構類型的清單。

應用程式可透過 `AsyncModernMcpChangeListener` bean 自行接收變更，其方法回傳在監聽器處理完成時結束的 `Mono`：

```java
@Bean
AsyncModernMcpChangeListener toolChangeLogger() {
    return (connection, event) -> Mono.fromRunnable(() -> logger.info("{} reported {}", connection.name(), event));
}
```

監聽器與方法會被依序通知，且單一連線的回報會依照到達順序處理：前一個回報在所有監聽器處理完成後，才會處理下一個回報。
監聽器不可進行阻塞呼叫。
永不結束的 `Mono` 將阻礙該連線後續回報的處理（包含捨棄保留的工具清單），因此可能發生停滯的呼叫應設定逾時。

此處的監聽串流同樣屬於應用程式：不會為其呼叫 `AsyncModernMcpTransportContextProvider` bean，且清單變更方法的項目是在沒有呼叫者的情況下列出的。
指定了非同步現代連線的同步清單變更方法將不會被呼叫，且在啟動時會記錄警告。

## 阻塞呼叫 {#_blocking_calls}

解析現代連線的工具需要向伺服器查詢清單，而在這兩種用戶端類型下，`ToolCallbackProvider` 協定均使該操作成為阻塞呼叫。
因此，它必須在允許阻塞的執行緒上執行。
若在非阻塞執行緒（例如 WebFlux 應用程式的事件迴圈）上執行，將失敗並擲出包含連線與執行緒名稱的 `IllegalStateException`。

`ChatClient` 在發起呼叫時解析工具，因此請在允許阻塞的執行緒上啟動呼叫：

```java
Flux<String> answer = Flux.defer(() -> chatClient.prompt(question).stream().content())
    .subscribeOn(Schedulers.boundedElastic());
```

若清單由 provider 保留（處於 `ttlMs` 期間且 `cacheScope=PUBLIC`），則無需發送請求，亦無阻塞呼叫。
在同步用戶端類型下，生命週期長於請求的用戶端所保留的清單（例如 `client-scope=SHARED` 或保留其用戶端的 `CUSTOM` 作用域）亦同。
工具呼叫本身運行於 Spring AI 執行工具的執行緒上，這些執行緒允許阻塞。

自行執行工具的應用程式也必須在允許阻塞的執行緒上執行。
在非同步用戶端類型下，若在非阻塞執行緒上呼叫工具，在向伺服器傳送任何內容之前即會失敗並擲出 `IllegalStateException`。
此失敗不屬於工具錯誤，因此不會要求模型重新嘗試。

## 連線逾時 {#_connect_timeout}

建立連線的時間受限於傳輸層的連線逾時，而非 `spring.ai.mcp.client.request-timeout`。
在 MCP Java SDK 中，預設值為 10 秒。
目前沒有專門的配置屬性可用於設定此值。
請使用接收連線名稱的 `McpClientCustomizer<HttpClientMcpTransport.Builder>` bean 進行設定：

```java
@Bean
McpClientCustomizer<HttpClientMcpTransport.Builder> connectTimeoutCustomizer() {
    return (name, builder) -> builder.connectTimeout(Duration.ofSeconds(2));
}
```

連線逾時決定了請求等待主機無回應的伺服器之最長時間。
第一次解析工具的請求會等待連線逾時，隨後該伺服器將在 `unreachable-cool-down` 時間內處於冷卻狀態。
縮短連線逾時可減少第一次等待的時間。

::: info
請在傳輸建構器上設定連線逾時。
透過 `customizeClient(…)` 或 `clientBuilder(…)` 在 JDK `HttpClient` 建構器上設定的連線逾時，將會被傳輸層的值覆蓋。
:::

## STDIO 連線 {#mcp-modern-stdio-connections}

STDIO 連線與 Streamable-HTTP 連線相同，在設定 `protocol=MODERN` 時即支援現代通訊協定：

```yaml
spring:
  ai:
    mcp:
      client:
        stdio:
          connections:
            files:
              command: java
              args:
                - -jar
                - files-mcp-server.jar
              protocol: MODERN
              client-scope: SHARED
              listen: true
```

::: info
現代 STDIO 連線自 Spring AI `2.1.1` 起支援。
未設定 `protocol` 屬性的 STDIO 連線將維持使用舊版通訊協定。
:::

`command`、`args` 與 `env` 屬性適用於所有 STDIO 連線，請參閱 [Stdio 傳輸屬性](./transports.md#_stdio_transport_properties)，其中的 Windows 相關建議亦適用於此。
`servers-configuration` 檔案中的連線也可以是現代連線：其項目包含 `protocol`、`clientScope` 與 `listen` 鍵。
在該檔案中，設定值需使用大寫，如 `"protocol": "MODERN"`。
現代 STDIO 連線不得與現代 Streamable-HTTP 連線同名：這會導致啟動失敗，因為連線名稱用於選取配置並作為工具名稱的前綴。

現代 STDIO 連線與 Streamable-HTTP 連線在以下方面有所不同：

- **啟動：** 伺服器處理程序在應用程式啟動時啟動，並在應用程式上下文關閉時結束。
  若伺服器處理程序無法啟動，將導致應用程式啟動失敗。
- **用戶端作用域：** 預設值為 `PER_REQUEST`（如同所有現代連線），因此每個聊天請求都會列出一次工具。
  本機伺服器處理程序通常在應用程式的單一身分下運作，因此 `client-scope=SHARED` 極為合適：由單一用戶端保留工具清單，並透過 `listen=true` 在伺服器回報變更時將其捨棄。
- **身分：** 由於不存在 HTTP 請求，因此 `McpHttpRequestCustomizer` bean 與 `McpHttpAuthorizationErrorHandler` bean 均不適用。
  請在連線的 `env` 中傳遞伺服器所需的憑據。
- **結束的伺服器處理程序：** 結束後不會自動重新啟動。
  下一次向伺服器查詢工具清單時將排除其工具（視同無法連線的伺服器），其他連線的工具仍可正常使用。
  保留的工具清單（參閱[工具清單](#_tool_listings)）在 `ttlMs` 到期或被捨棄之前仍會提供該工具，但呼叫該工具將會失敗。
  設定 `listen=true` 時，一旦處理程序結束，保留的清單將立即被捨棄，因為監聽串流會隨之結束。

`McpClientCustomizer<StdioMcpClientTransport.Builder>` bean 可以在連線的伺服器處理程序啟動之前自訂其傳輸。
以下範例將伺服器處理程序寫入標準錯誤的內容（SDK 預設以 `INFO` 層級記錄）轉發至應用程式的記錄器：

```java
@Bean
McpClientCustomizer<StdioMcpClientTransport.Builder> serverErrorOutput() {
    return (connectionName, builder) -> builder
        .stderrConsumer(line -> logger.debug("[{}] {}", connectionName, line))
        .shutdownTimeout(Duration.ofSeconds(2));
}
```

## 其他傳輸方式 {#_other_transports}

若要透過自訂傳輸方式連線至現代伺服器，請定義 `List<NamedModernClientMcpTransport>` bean。
清單中的每個傳輸都會成為一個現代連線，且同一個 `SyncMcpToolCallbackProvider` bean（若為 `type=ASYNC` 則為 `AsyncMcpToolCallbackProvider`）會回傳其工具。
除非透過配置屬性設定的連線具有相同名稱，否則該連線會為每個請求建立獨立的用戶端；若有同名設定，則傳輸將沿用該連線的 `client-scope`。

以下範例透過一對串流，使用 MCP Java SDK 的 `StdioMcpClientTransport` 連線至現代伺服器：

```java
@Bean
StdioMcpClientTransport pipedTransport(InputStream fromServer, OutputStream toServer) {
    return StdioMcpClientTransport.builder(fromServer, toServer).start();
}

@Bean
List<NamedModernClientMcpTransport> pipedTransports(StdioMcpClientTransport pipedTransport) {
    return List.of(new NamedModernClientMcpTransport("piped", pipedTransport));
}
```

用戶端並不擁有其傳輸，因此該傳輸為獨立的 bean。
Spring 會在應用程式上下文關閉時自動關閉該傳輸。