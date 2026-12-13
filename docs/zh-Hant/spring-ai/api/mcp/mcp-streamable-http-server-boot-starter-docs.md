# Streamable-HTTP MCP 伺服器

## Streamable-HTTP MCP 伺服器 {#_streamable_http_mcp_servers}

[Streamable HTTP 傳輸](https://modelcontextprotocol.io/specification/2025-06-18/basic/transports#streamable-http)允許 MCP 伺服器作為獨立處理程序運作，可以使用 HTTP POST 和 GET 請求處理多個用戶端連線，並可選用 Server-Sent Events (SSE) 串流傳輸多個伺服器訊息。它取代了 SSE 傳輸。

這些伺服器隨規格版本 [2025-03-26](https://modelcontextprotocol.io/specification/2025-03-26) 引入，非常適合需要向用戶端通知工具、資源或提示詞動態變更的應用程式。

::: tip
設定 `spring.ai.mcp.server.protocol=STREAMABLE` 屬性
:::

::: tip
使用 [Streamable-HTTP 用戶端](./mcp-client-boot-starter-docs.md#_streamable_http_transport_properties)連線至 Streamable-HTTP 伺服器。
:::

### Streamable-HTTP WebMVC 伺服器 {#_streamable_http_webmvc_server}

使用 `spring-ai-starter-mcp-server-webmvc` 相依性：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server-webmvc</artifactId>
</dependency>
```

並將 `spring.ai.mcp.server.protocol` 屬性設定為 `STREAMABLE`。

- 具備 Spring MVC Streamable 傳輸的完整 MCP 伺服器功能
- 支援工具、資源、提示詞、補全、記錄、進度、ping 以及根目錄變更功能
- 持久連線管理

### Streamable-HTTP WebFlux 伺服器 {#_streamable_http_webflux_server}

使用 `spring-ai-starter-mcp-server-webflux` 相依性：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server-webflux</artifactId>
</dependency>
```

並將 `spring.ai.mcp.server.protocol` 屬性設定為 `STREAMABLE`。

- 具備 WebFlux Streamable 傳輸的響應式 (Reactive) MCP 伺服器
- 支援工具、資源、提示詞、補全、記錄、進度、ping 以及根目錄變更功能
- 非阻塞且持久的連線管理

## 設定屬性 {#_configuration_properties}

### 通用屬性 {#_common_properties}

所有通用屬性均以前綴 `spring.ai.mcp.server` 開頭：

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `enabled` | 啟用／停用可串流 MCP 伺服器 | `true` |
| `protocol` | MCP 伺服器通訊協定 | 必須設定為 `STREAMABLE` 才能啟用可串流伺服器 |
| `tool-callback-converter` | 啟用／停用將 Spring AI ToolCallbacks 轉換為 MCP Tool 規格 | `true` |
| `name` | 用於識別的伺服器名稱 | `mcp-server` |
| `version` | 伺服器版本 | `1.0.0` |
| `instructions` | 用戶端互動的可選指示 | `null` |
| `type` | 伺服器型別 (SYNC/ASYNC) | `SYNC` |
| `capabilities.resource` | 啟用／停用資源功能 | `true` |
| `capabilities.tool` | 啟用／停用工具功能 | `true` |
| `capabilities.prompt` | 啟用／停用提示詞功能 | `true` |
| `capabilities.completion` | 啟用／停用補全功能 | `true` |
| `resource-change-notification` | 啟用資源變更通知 | `true` |
| `prompt-change-notification` | 啟用提示詞變更通知 | `true` |
| `tool-change-notification` | 啟用工具變更通知 | `true` |
| `expose-mcp-client-tools` | 是否將下游 MCP 工具（由 MCP 用戶端提供）重新公開為此 MCP 伺服器中的工具 | `false` |
| `tool-response-mime-type` | 每個工具名稱的回應 MIME 類型 | `-` |
| `request-timeout` | 請求逾時期間 | `20 seconds` |

### MCP 註解屬性 {#_mcp_annotations_properties}

MCP 伺服器註解提供了一種宣告式方式，使用 Java 註解來實作 MCP 伺服器處理常式。

伺服器 mcp-annotations 屬性均以前綴 `spring.ai.mcp.server.annotation-scanner` 開頭：

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `enabled` | 啟用／停用 MCP 伺服器註解自動掃描 | `true` |

### Streamable-HTTP 屬性 {#_streamable_http_properties}

所有 streamable-HTTP 屬性均以前綴 `spring.ai.mcp.server.streamable-http` 開頭：

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `mcp-endpoint` | 自訂 MCP 端點路徑 | `/mcp` |
| `keep-alive-interval` | 連線 keep-alive 間隔 | `null` (已停用) |
| `disallow-delete` | 停用刪除操作 | `false` |

## 特性與功能 {#_features_and_capabilities}

MCP 伺服器支援四種主要功能型別，可以單獨啟用或停用：

- ***Tools*** - 透過 `spring.ai.mcp.server.capabilities.tool=true|false` 啟用／停用工具功能
- ***Resources*** - 透過 `spring.ai.mcp.server.capabilities.resource=true|false` 啟用／停用資源功能
- ***Prompts*** - 透過 `spring.ai.mcp.server.capabilities.prompt=true|false` 啟用／停用提示詞功能
- ***Completions*** - 透過 `spring.ai.mcp.server.capabilities.completion=true|false` 啟用／停用補全功能

所有功能預設皆為啟用。停用某項功能將阻止伺服器向用戶端註冊並公開對應的功能。

MCP Server Boot Starter 允許伺服器向用戶端公開工具、資源和提示詞。
它會根據伺服器型別，自動將註冊為 Spring Bean 的自訂功能處理常式轉換為同步／非同步規格：

### [工具 (Tools)](https://modelcontextprotocol.io/specification/2025-03-26/server/tools) {#_toolshttpsmodelcontextprotocol_iospecification2025_03_26servertools}

允許伺服器公開可由語言模型叫用的工具。MCP Server Boot Starter 提供：

- 變更通知支援
- [Spring AI Tools](../tools.md) 會根據伺服器型別自動轉換為同步／非同步規格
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

自動設定將自動偵測並註冊來自以下來源的所有工具回呼：

- 單獨的 `ToolCallback` Bean
- `ToolCallback` Bean 清單
- `ToolCallbackProvider` Bean

工具會依名稱去重，僅保留每個工具名稱首次出現的項目。

::: tip
你可以透過將 `tool-callback-converter` 設定為 `false` 來停用所有工具回呼的自動偵測與註冊。
:::

#### 工具上下文支援 {#_tool_context_support}

支援 [ToolContext](../tools.md#tool-context)，允許將上下文資訊傳遞至工具呼叫中。它在 `exchange` 鍵下包含一個 `McpSyncServerExchange` 執行個體，可透過 `McpToolUtils.getMcpExchange(toolContext)` 存取。請參閱展示 `exchange.loggingNotification(…)` 和 `exchange.createMessage(…)` 的[範例](https://github.com/spring-projects/spring-ai-examples/blob/3fab8483b8deddc241b1e16b8b049616604b7767/model-context-protocol/sampling/mcp-weather-webmvc-server/src/main/java/org/springframework/ai/mcp/sample/server/WeatherService.java#L59-L126)。

### [資源 (Resources)](https://modelcontextprotocol.io/specification/2025-03-26/server/resources/) {#_resourceshttpsmodelcontextprotocol_iospecification2025_03_26serverresources}

為伺服器提供標準化方式向用戶端公開資源。

- 靜態與動態資源規格
- 可選的變更通知
- 支援資源範本
- 在同步／非同步資源規格之間自動轉換
- 透過 Spring Bean 自動進行資源規格設定：

```java
@Bean
public List<McpServerFeatures.SyncResourceSpecification> myResources(...) {
    var systemInfoResource = McpSchema.Resource.builder(...);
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

### [提示詞 (Prompts)](https://modelcontextprotocol.io/specification/2025-03-26/server/prompts/) {#_promptshttpsmodelcontextprotocol_iospecification2025_03_26serverprompts}

為伺服器提供標準化方式向用戶端公開提示詞範本。

- 變更通知支援
- 範本版本控制
- 在同步／非同步提示詞規格之間自動轉換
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

### [補全 (Completions)](https://modelcontextprotocol.io/specification/2025-03-26/server/utilities/completion/) {#_completionshttpsmodelcontextprotocol_iospecification2025_03_26serverutilitiescompletion}

為伺服器提供標準化方式向用戶端公開補全功能。

- 同時支援同步與非同步補全規格
- 透過 Spring Bean 自動註冊：

```java
@Bean
public List<McpServerFeatures.SyncCompletionSpecification> myCompletions() {
    var completion = new McpServerFeatures.SyncCompletionSpecification(
        McpSchema.PromptReference.builder( "code-completion").title("Provides code completion suggestions").build(),
        (exchange, request) -> {
            // 傳回補全建議的實作
            return new McpSchema.CompleteResult(List.of("python", "pytorch", "pyside"), 10, true);
        }
    );

    return List.of(completion);
}
```

### [記錄 (Logging)](https://modelcontextprotocol.io/specification/2025-03-26/server/utilities/logging/) {#_logginghttpsmodelcontextprotocol_iospecification2025_03_26serverutilitieslogging}

為伺服器提供標準化方式向用戶端傳送結構化記錄訊息。
在工具、資源、提示詞或補全呼叫處理常式中，使用提供的 `McpSyncServerExchange`/`McpAsyncServerExchange` `exchange` 物件來傳送記錄訊息：

```java
(exchange, request) -> {
        exchange.loggingNotification(LoggingMessageNotification.builder(LoggingLevel.INFO, "This is a test log message")
            .logger("test-logger")
            .build());
}
```

在 MCP 用戶端上，你可以註冊[記錄取用者 (logging consumers)](./mcp-client-boot-starter-docs.md#_customization_types) 來處理這些訊息：

```java
mcpClientSpec.loggingConsumer((McpSchema.LoggingMessageNotification log) -> {
    // 處理記錄訊息
});
```

### [進度 (Progress)](https://modelcontextprotocol.io/specification/2025-03-26/basic/utilities/progress) {#_progresshttpsmodelcontextprotocol_iospecification2025_03_26basicutilitiesprogress}

為伺服器提供標準化方式向用戶端傳送進度更新。
在工具、資源、提示詞或補全呼叫處理常式中，使用提供的 `McpSyncServerExchange`/`McpAsyncServerExchange` `exchange` 物件來傳送進度通知：

```java
(exchange, request) -> {
        exchange.progressNotification(ProgressNotification.builder("test-progress-token", 0.25)
            .total(1.0)
            .message("tool call in progress")
            .build());
}
```

MCP 用戶端可以接收進度通知並據此更新其 UI。
為此，它需要註冊一個進度取用者。

```java
mcpClientSpec.progressConsumer((McpSchema.ProgressNotification progress) -> {
    // 處理進度通知
});
```

### [根目錄清單變更 (Root List Changes)](https://modelcontextprotocol.io/specification/2025-03-26/client/roots#root-list-changes) {#_root_list_changeshttpsmodelcontextprotocol_iospecification2025_03_26clientrootsroot_list_changes}

當根目錄變更時，支援 `listChanged` 的用戶端會傳送根目錄變更通知。

- 支援監控根目錄變更
- 針對響應式應用程式自動轉換為非同步取用者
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

伺服器用於確認其用戶端是否仍處於活動狀態的 Ping 機制。
在工具、資源、提示詞或補全呼叫處理常式中，使用提供的 `McpSyncServerExchange`/`McpAsyncServerExchange` `exchange` 物件來傳送 Ping 訊息：

```java
(exchange, request) -> {
        exchange.ping();
}
```

### Keep Alive {#_keep_alive}

伺服器可以選擇定期向已連線的用戶端發送 Ping，以確認連線健全狀況。

預設情況下，keep-alive 是停用的。
若要啟用 keep-alive，請在配置中設定 `keep-alive-interval` 屬性：

```yaml
spring:
  ai:
    mcp:
      server:
        streamable-http:
          keep-alive-interval: 30s
```

::: info
目前對於 streamable-http 伺服器，keep-alive 機制僅適用於[監聽來自伺服器的訊息 (SSE)](https://modelcontextprotocol.io/specification/2025-03-26/basic/transports#listening-for-messages-from-the-server) 連線。
:::

## 使用範例 {#_usage_examples}

### Streamable HTTP 伺服器配置 {#_streamable_http_server_configuration}

```yaml
# 使用 spring-ai-starter-mcp-server-streamable-webmvc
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

### 使用 MCP 伺服器建立 Spring Boot 應用程式 {#_creating_a_spring_boot_application_with_mcp_server}

```java
@Service
public class WeatherService {

    @Tool(description = "Get weather information by city name")
    public String getWeather(String cityName) {
        // 實作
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

自動設定將會自動將工具回呼註冊為 MCP 工具。
你可以擁有多個產生 ToolCallback 的 Bean，自動設定會將它們合併。