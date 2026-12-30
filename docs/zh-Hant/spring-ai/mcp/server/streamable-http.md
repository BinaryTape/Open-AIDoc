# Streamable-HTTP MCP 伺服器

[Streamable HTTP 傳輸](https://modelcontextprotocol.io/specification/2025-06-18/basic/transports#streamable-http) 允許 MCP 伺服器作為獨立程序運作，可使用 HTTP POST 與 GET 請求處理多個用戶端連線，並針對多個伺服器訊息提供選用的 Server-Sent Events (SSE) 串流。
它取代了 SSE 傳輸。

這些伺服器隨規格版本 [2025-03-26](https://modelcontextprotocol.io/specification/2025-03-26) 引入，非常適合需要向用戶端通知工具、資源或提示詞之動態變更的應用程式。

::: warning
請明確設定 `spring.ai.mcp.server.protocol=STREAMABLE`。
若未設定此屬性，WebMVC 與 WebFlux starter 將會選取已棄用的 SSE 傳輸。
:::

::: tip
請使用 [Streamable-HTTP 用戶端](../client/transports.md#_streamable_http_transport_properties) 連線至 Streamable-HTTP 伺服器。
:::

## Streamable-HTTP WebMVC 伺服器 {#_streamable_http_webmvc_server}

使用 `spring-ai-starter-mcp-server-webmvc` 相依性：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server-webmvc</artifactId>
</dependency>
```

並將 `spring.ai.mcp.server.protocol` 屬性設定為 `STREAMABLE`。

- 具備 Spring MVC Streamable 傳輸的完整 MCP 伺服器功能
- 支援工具 (tools)、資源 (resources)、提示詞 (prompts)、補全 (completion)、記錄 (logging)、進度 (progression)、ping、根目錄變更 (root-changes) 等功能
- 持久連線管理

## Streamable-HTTP WebFlux 伺服器 {#_streamable_http_webflux_server}

使用 `spring-ai-starter-mcp-server-webflux` 相依性：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server-webflux</artifactId>
</dependency>
```

並將 `spring.ai.mcp.server.protocol` 屬性設定為 `STREAMABLE`。

- 具備 WebFlux Streamable 傳輸的反應式 (Reactive) MCP 伺服器
- 支援工具 (tools)、資源 (resources)、提示詞 (prompts)、補全 (completion)、記錄 (logging)、進度 (progression)、ping、根目錄變更 (root-changes) 等功能
- 非阻塞、持久連線管理

## 組態屬性 {#_configuration_properties}

### 一般屬性 {#_common_properties}

所有一般屬性均以 `spring.ai.mcp.server` 為前綴：

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `enabled` | 啟用/停用串流 MCP 伺服器 | `true` |
| `protocol` | MCP 伺服器通訊協定 | 必須設定為 `STREAMABLE` 以啟用串流伺服器；若未設定，則會選取已棄用的 SSE 傳輸 |
| `tool-callback-converter` | 啟用/停用將 Spring AI ToolCallback 轉換為 MCP Tool 規格 | `true` |
| `name` | 用於識別的伺服器名稱 | `mcp-server` |
| `version` | 伺服器版本 | `1.0.0` |
| `instructions` | 提供給用戶端互動的選用指示 | `null` |
| `type` | 伺服器類型 (SYNC/ASYNC) | `SYNC` |
| `capabilities.resource` | 啟用/停用資源功能 | `true` |
| `capabilities.tool` | 啟用/停用工具功能 | `true` |
| `capabilities.prompt` | 啟用/停用提示詞功能 | `true` |
| `capabilities.completion` | 啟用/停用補全功能 | `true` |
| `resource-change-notification` | 啟用資源變更通知 | `true` |
| `prompt-change-notification` | 啟用提示詞變更通知 | `true` |
| `tool-change-notification` | 啟用工具變更通知 | `true` |
| `expose-mcp-client-tools` | 是否將下游 MCP 工具（由 MCP 用戶端提供）重新公開為此 MCP 伺服器中的工具 | `false` |
| `tool-response-mime-type` | 每個工具名稱對應的回應 MIME 類型 | `-` |
| `request-timeout` | 請求逾時時間 | `20 seconds` |

### MCP 註解屬性 {#_mcp_annotations_properties}

MCP 伺服器註解提供了一種宣告式方法，可使用 Java 註解來實作 MCP 伺服器處理常式。

伺服器 mcp-annotations 屬性均以 `spring.ai.mcp.server.annotation-scanner` 為前綴：

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `enabled` | 啟用/停用 MCP 伺服器註解自動掃描 | `true` |

### Streamable-HTTP 屬性 {#_streamable_http_properties}

所有 streamable-HTTP 屬性均以 `spring.ai.mcp.server.streamable-http` 為前綴：

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `mcp-endpoint` | 自訂 MCP 端點路徑 | `/mcp` |
| `keep-alive-interval` | 連線 Keep-Alive 間隔 | `null`（停用） |
| `disallow-delete` | 禁止刪除操作 | `false` |
| `max-sessions` | 並行工作階段的最大數量。超過此限制的初始化請求將被拒絕並傳回 HTTP 503 | `10000` |
| `session-idle-timeout` | 工作階段閒置被逐出的無活動時間長度。設定為 `0` 可停用閒置逐出 | `30m`（若 `keep-alive-interval` 為 `30m` 或更長，則為其兩倍） |

## 特性與功能 {#_features_and_capabilities}

MCP 伺服器支援四種主要功能類型，可分別個別啟用或停用：

- ***Tools*** - 使用 `spring.ai.mcp.server.capabilities.tool=true|false` 啟用/停用工具功能
- ***Resources*** - 使用 `spring.ai.mcp.server.capabilities.resource=true|false` 啟用/停用資源功能
- ***Prompts*** - 使用 `spring.ai.mcp.server.capabilities.prompt=true|false` 啟用/停用提示詞功能
- ***Completions*** - 使用 `spring.ai.mcp.server.capabilities.completion=true|false` 啟用/停用補全功能

所有功能預設皆為啟用。
停用某項功能將阻止伺服器向用戶端註冊並公開相應的特性。

MCP Server Boot Starter 允許伺服器向用戶端公開工具、資源與提示詞。
它會根據伺服器類型，自動將註冊為 Spring Bean 的自訂功能處理常式轉換為同步/非同步規格：

### [Tools](https://modelcontextprotocol.io/specification/2025-03-26/server/tools) {#_toolshttpsmodelcontextprotocol_iospecification2025_03_26servertools}

允許伺服器公開可由大型語言模型叫用的工具。
MCP Server Boot Starter 提供：

- 變更通知支援
- 根據伺服器類型自動將 [Spring AI Tools](../../tools/index.md) 轉換為同步/非同步規格
- 透過 Spring Bean 自動進行工具規格設定：

```java
@Bean
public ToolCallbackProvider myTools(...) {
    List<ToolCallback> tools = ...
    return ToolCallbackProvider.from(tools);
}
```

或使用低階 API：

```java
@Bean
public List<McpServerFeatures.SyncToolSpecification> myTools(...) {
    List<McpServerFeatures.SyncToolSpecification> tools = ...
    return tools;
}
```

自動組態將自動偵測並註冊來自以下項目的所有工具回呼：

- 單一 `ToolCallback` Bean
- `ToolCallback` Bean 清單
- `ToolCallbackProvider` Bean

工具會依名稱去重，並優先使用每個工具名稱首次出現的項目。

::: tip
您可以透過將 `tool-callback-converter` 設定為 `false`，來停用所有工具回呼的自動偵測與註冊。
:::

#### 工具上下文支援 {#_tool_context_support}

支援 [ToolContext](../../tools/reference.md#tool-context)，允許將上下文資訊傳遞至工具呼叫。
它在 `exchange` 鍵下包含一個 `McpSyncServerExchange` 執行個體，可透過 `McpToolUtils.getMcpExchange(toolContext)` 存取。
請參閱此[範例](https://github.com/spring-projects/spring-ai-examples/blob/3fab8483b8deddc241b1e16b8b049616604b7767/model-context-protocol/sampling/mcp-weather-webmvc-server/src/main/java/org/springframework/ai/mcp/sample/server/WeatherService.java#L59-L126)，其中示範了 `exchange.loggingNotification(…)` 與 `exchange.createMessage(…)`。

### [Resources](https://modelcontextprotocol.io/specification/2025-03-26/server/resources/) {#_resourceshttpsmodelcontextprotocol_iospecification2025_03_26serverresources}

為伺服器提供標準化方式向用戶端公開資源。

- 靜態與動態資源規格
- 選用的變更通知
- 支援資源範本
- 同步與非同步資源規格之間的自動轉換
- 透過 Spring Bean 自動進行資源規格設定：

```java
@Bean
public List<McpServerFeatures.SyncResourceSpecification> myResources(...) {
    var systemInfoResource = McpSchema.Resource.builder(...).build();
    var resourceSpecification = new McpServerFeatures.SyncResourceSpecification(systemInfoResource, (exchange, request) -> {
        try {
            var systemInfo = Map.of(...);
            String jsonContent = new JsonMapper().writeValueAsString(systemInfo);
            return McpSchema.ReadResourceResult.builder(
                    List.of(McpSchema.TextResourceContents.builder(request.uri(), jsonContent).mimeType("application/json").build())).build();
        }
        catch (Exception e) {
            throw new RuntimeException("Failed to generate system info", e);
        }
    });

    return List.of(resourceSpecification);
}
```

### [Prompts](https://modelcontextprotocol.io/specification/2025-03-26/server/prompts/) {#_promptshttpsmodelcontextprotocol_iospecification2025_03_26serverprompts}

為伺服器提供標準化方式向用戶端公開提示詞範本。

- 變更通知支援
- 範本版本控制
- 同步與非同步提示詞規格之間的自動轉換
- 透過 Spring Bean 自動進行提示詞規格設定：

```java
@Bean
public List<McpServerFeatures.SyncPromptSpecification> myPrompts() {
    var prompt = McpSchema.Prompt.builder("greeting").description("A friendly greeting prompt")
        .arguments(List.of(McpSchema.PromptArgument.builder("name").title("The name to greet").required(true).build())).build();

    var promptSpecification = new McpServerFeatures.SyncPromptSpecification(prompt, (exchange, getPromptRequest) -> {
        String nameArgument = (String) getPromptRequest.arguments().get("name");
        if (nameArgument == null) { nameArgument = "friend"; }
        var userMessage = PromptMessage.builder(Role.USER, TextContent.builder("Hello " + nameArgument + "! How can I assist you today?").build()).build();
        return GetPromptResult.builder(List.of(userMessage)).description("A personalized greeting message").build();
    });

    return List.of(promptSpecification);
}
```

### [Completions](https://modelcontextprotocol.io/specification/2025-03-26/server/utilities/completion/) {#_completionshttpsmodelcontextprotocol_iospecification2025_03_26serverutilitiescompletion}

為伺服器提供標準化方式向用戶端公開補全功能。

- 支援同步與非同步補全規格
- 透過 Spring Bean 自動註冊：

```java
@Bean
public List<McpServerFeatures.SyncCompletionSpecification> myCompletions() {
    var completion = new McpServerFeatures.SyncCompletionSpecification(
        McpSchema.PromptReference.builder( "code-completion").title("Provides code completion suggestions").build(),
        (exchange, request) -> {
            // Implementation that returns completion suggestions
            return new McpSchema.CompleteResult(
                new McpSchema.CompleteResult.CompleteCompletion(List.of("python", "pytorch", "pyside"), 10, true));
        }
    );

    return List.of(completion);
}
```

### [Logging](https://modelcontextprotocol.io/specification/2025-03-26/server/utilities/logging/) {#_logginghttpsmodelcontextprotocol_iospecification2025_03_26serverutilitieslogging}

為伺服器提供標準化方式向用戶端傳送結構化日誌訊息。
在工具、資源、提示詞或補全呼叫處理常式內部，使用提供的 `McpSyncServerExchange`/`McpAsyncServerExchange` `exchange` 物件傳送記錄訊息：

```java
(exchange, request) -> {
        exchange.loggingNotification(LoggingMessageNotification.builder(LoggingLevel.INFO, "This is a test log message")
            .logger("test-logger")
            .build());
}
```

在 MCP 用戶端上，您可以註冊[日誌取用端 (logging consumers)](../../api/mcp/mcp-client-boot-starter-docs.md#_customization_types) 來處理這些訊息：

```java
mcpClientSpec.loggingConsumer((McpSchema.LoggingMessageNotification log) -> {
    // Handle log messages
});
```

### [Progress](https://modelcontextprotocol.io/specification/2025-03-26/basic/utilities/progress) {#_progresshttpsmodelcontextprotocol_iospecification2025_03_26basicutilitiesprogress}

為伺服器提供標準化方式向用戶端傳送進度更新。
在工具、資源、提示詞或補全呼叫處理常式內部，使用提供的 `McpSyncServerExchange`/`McpAsyncServerExchange` `exchange` 物件傳送進度通知：

```java
(exchange, request) -> {
        exchange.progressNotification(ProgressNotification.builder("test-progress-token", 0.25)
            .total(1.0)
            .message("tool call in progress")
            .build());
}
```

Mcp 用戶端可以接收進度通知並相應更新其 UI。
為此，它需要註冊一個進度取用端 (progress consumer)。

```java
mcpClientSpec.progressConsumer((McpSchema.ProgressNotification progress) -> {
    // Handle progress notifications
});
```

### [Root List Changes](https://modelcontextprotocol.io/specification/2025-03-26/client/roots#root-list-changes) {#_root_list_changeshttpsmodelcontextprotocol_iospecification2025_03_26clientrootsroot_list_changes}

當根目錄 (roots) 變更時，支援 `listChanged` 的用戶端會傳送根目錄變更通知。

- 支援監控根目錄變更
- 為反應式應用程式自動轉換為非同步取用端
- 可選透過 Spring Bean 進行註冊

```java
@Bean
public BiConsumer<McpSyncServerExchange, List<McpSchema.Root>> rootsChangeHandler() {
    return (exchange, roots) -> {
        logger.info("Registering root resources: {}", roots);
    };
}
```

### [Ping](https://modelcontextprotocol.io/specification/2025-03-26/basic/utilities/ping/) {#_pinghttpsmodelcontextprotocol_iospecification2025_03_26basicutilitiesping}

伺服器用來確認其用戶端是否仍處於連線狀態的 Ping 機制。
在工具、資源、提示詞或補全呼叫處理常式內部，使用提供的 `McpSyncServerExchange`/`McpAsyncServerExchange` `exchange` 物件傳送 ping 訊息：

```java
(exchange, request) -> {
        exchange.ping();
}
```

### Keep Alive {#_keep_alive}

伺服器可以選用定期向已連線的用戶端發出 Ping，以驗證連線健康狀況。

預設情況下，Keep-Alive 是停用的。
若要啟用 Keep-Alive，請在組態中設定 `keep-alive-interval` 屬性：

```yaml
spring:
  ai:
    mcp:
      server:
        streamable-http:
          keep-alive-interval: 30s
```

::: info
目前對於 streamable-http 伺服器，Keep-Alive 機制僅適用於[監聽來自伺服器的訊息 (SSE)](https://modelcontextprotocol.io/specification/2025-03-26/basic/transports#listening-for-messages-from-the-server) 連線。
:::

### 工作階段限制 {#_session_limits}

每次成功的 `initialize` 請求都會建立一個伺服器端工作階段，該工作階段將一直保留，直到用戶端傳送 `DELETE` 請求或該工作階段被逐出為止。
伺服器使用 `max-sessions` 限制並行工作階段的數量，並逐出在 `session-idle-timeout` 時間內未收到任何請求的工作階段。
任何解析至工作階段的 `GET`、`POST` 或 `DELETE` 請求都會計為活動。
閒置時間超過逾時限制的用戶端將收到 HTTP 404，並且必須初始化新的工作階段。

```yaml
spring:
  ai:
    mcp:
      server:
        streamable-http:
          max-sessions: 5000
          session-idle-timeout: 10m
```

當設定了 `keep-alive-interval` 時，`session-idle-timeout` 必須大於該值，否則應用程式將無法啟動。
若停用閒置逐出，則僅在用戶端傳送 `DELETE` 請求時才會釋放工作階段，因此被遺棄的工作階段將永久佔用槽位，直到達到 `max-sessions` 為止。

這些限制也可以透過[傳輸自訂器 (transport customizer)](./index.md#_customizing_the_server_and_the_transport) 設定，該自訂器會在屬性之後套用：

```java
@Bean
McpServerCustomizer<WebMvcStreamableServerTransportProvider.Builder> sessionLimits() {
    return builder -> builder
        .maxSessions(1_000)
        .sessionIdleTimeout(Duration.ofMinutes(30));
}
```

針對 WebFlux，可自訂具有相同方法的 `WebFluxStreamableServerTransportProvider.Builder`。

::: info
`max-sessions` 與 `session-idle-timeout` 的預設值僅由 Spring AI MCP 伺服器 starter 套用。
如果您自行建置 `WebMvcStreamableServerTransportProvider` 或 `WebFluxStreamableServerTransportProvider`（例如替換自動組態的 Bean），則會套用 Builder 預設值：停用閒置逐出，且 `maxSessions` 為 `100000`。
使用 Builder 時請明確設定這兩個值。
:::

::: warning
這些限制減少了被遺棄工作階段的影響，但它們並不能取代身分驗證或速率限制 (rate limiting)。
可由不受信任用戶端存取的 MCP 端點應受到保護，例如使用 Spring Security 或閘道 (gateway)。
:::

## 使用範例 {#_usage_examples}

### Streamable HTTP 伺服器組態 {#_streamable_http_server_configuration}

```yaml
# Using spring-ai-starter-mcp-server-webmvc or spring-ai-starter-mcp-server-webflux
spring:
  ai:
    mcp:
      server:
        protocol: STREAMABLE
        name: streamable-mcp-server
        version: 1.0.0
        type: SYNC
        instructions: "This streamable server provides real-time notifications"
        resource-change-notification: true
        tool-change-notification: true
        prompt-change-notification: true
        streamable-http:
          mcp-endpoint: /api/mcp
          keep-alive-interval: 30s
```

### 建立包含 MCP 伺服器的 Spring Boot 應用程式 {#_creating_a_spring_boot_application_with_mcp_server}

```java
@Service
public class WeatherService {

    @Tool(description = "Get weather information by city name")
    public String getWeather(String cityName) {
        // Implementation
    }
}

@SpringBootApplication
public class McpServerApplication {

    private static final Logger logger = LoggerFactory.getLogger(McpServerApplication.class);

    public static void main(String[] args) {
        SpringApplication.run(McpServerApplication.class, args);
    }

	@Bean
	public ToolCallbackProvider weatherTools(WeatherService weatherService) {
		return MethodToolCallbackProvider.builder().toolObjects(weatherService).build();
	}
}
```

自動組態將自動把工具回呼註冊為 MCP 工具。
您可以有多個產生 ToolCallback 的 Bean，自動組態會將它們合併。