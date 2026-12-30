# STDIO 與 SSE MCP 伺服器

STDIO 與 SSE MCP 伺服器支援多種傳輸機制，每種機制都有其專屬的 starter。

使用 STDIO 時，用戶端會將伺服器作為子程序啟動，並透過標準輸入和輸出與其交換訊息。

::: warning
自 Spring AI 2.0.0 起，SSE 伺服器傳輸已被棄用，並將在未來移除。
對於新伺服器，請使用 [Streamable-HTTP](./streamable-http.md)，並明確設定 `spring.ai.mcp.server.protocol=STREAMABLE`。
當 `spring.ai.mcp.server.protocol` 為 `SSE` 或未設定時，WebMVC 和 WebFlux starter 會選取 SSE。
:::

::: tip
使用 [STDIO 用戶端](../client/transports.md#_stdio_transport_properties) 或 [SSE 用戶端](../client/transports.md#_sse_transport_properties) 連線至 STDIO 和 SSE 伺服器。
:::

## STDIO MCP 伺服器 {#_stdio_mcp_server}

具備 `STDIO` 伺服器傳輸的完整 MCP 伺服器功能支援。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server</artifactId>
</dependency>
```

- 適用於命令列與桌面工具
- 不需要額外的 Web 相依性
- 基本伺服器元件的配置
- 處理工具（tool）、資源（resource）和提示詞（prompt）規格
- 管理伺服器能力（capabilities）與變更通知
- 支援同步（sync）與非同步（async）伺服器實作

## SSE WebMVC 伺服器 {#_sse_webmvc_server}

基於 Spring MVC 並具備 `SSE` (Server-Sent Events) 伺服器傳輸以及可選的 `STDIO` 傳輸之完整 MCP 伺服器功能支援。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server-webmvc</artifactId>
</dependency>
```

- 使用 Spring MVC 的 HTTP 傳輸 (`WebMvcSseServerTransportProvider`)
- 自動配置的 SSE 端點
- 可選的 `STDIO` 傳輸（透過設定 `spring.ai.mcp.server.stdio=true` 啟用）
- 包含 `spring-boot-starter-web` 與 `org.springframework.ai:mcp-spring-webmvc` 相依性

## SSE WebFlux 伺服器 {#_sse_webflux_server}

基於 Spring WebFlux 並具備 `SSE` (Server-Sent Events) 伺服器傳輸以及可選的 `STDIO` 傳輸之完整 MCP 伺服器功能支援。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server-webflux</artifactId>
</dependency>
```

該 starter 會啟用 `McpServerSseWebFluxAutoConfiguration` 和 `McpServerAutoConfiguration` 自動設定，以提供：

- 使用 Spring WebFlux 的反應式傳輸 (`WebFluxSseServerTransportProvider`)
- 自動配置的反應式 SSE 端點
- 可選的 `STDIO` 傳輸（透過設定 `spring.ai.mcp.server.stdio=true` 啟用）
- 包含 `spring-boot-starter-webflux` 與 `org.springframework.ai:mcp-spring-webflux` 相依性

::: info
由於 Spring Boot 的預設行為，當類別路徑（classpath）上同時存在 `org.springframework.web.servlet.DispatcherServlet` 和 `org.springframework.web.reactive.DispatcherHandler` 時，Spring Boot 會優先使用 `DispatcherServlet`。
因此，若您的專案使用了 `spring-boot-starter-web`，建議使用 `spring-ai-starter-mcp-server-webmvc` 而非 `spring-ai-starter-mcp-server-webflux`。
:::

## 配置屬性 {#_configuration_properties}

### 通用屬性 {#_common_properties}

所有通用屬性皆帶有前綴 `spring.ai.mcp.server`：

| 屬性 | 描述 | 預設值 |
| --- | --- | --- |
| `enabled` | 啟用／停用 MCP 伺服器 | `true` |
| `tool-callback-converter` | 啟用／停用將 Spring AI ToolCallback 轉換為 MCP Tool 規格 | `true` |
| `stdio` | 啟用／停用 STDIO 傳輸 | `false` |
| `protocol` | WebMVC 和 WebFlux starter 的伺服器通訊協定。`SSE` 會選取 SSE 傳輸，未設定此屬性時也會預設選取 | - |
| `name` | 用於識別的伺服器名稱 | `mcp-server` |
| `version` | 伺服器版本 | `1.0.0` |
| `instructions` | 可選的指引說明，為用戶端提供如何與此伺服器互動的指示 | `null` |
| `type` | 伺服器類型 (SYNC/ASYNC) | `SYNC` |
| `capabilities.resource` | 啟用／停用資源能力 | `true` |
| `capabilities.tool` | 啟用／停用工具能力 | `true` |
| `capabilities.prompt` | 啟用／停用提示詞能力 | `true` |
| `capabilities.completion` | 啟用／停用補全能力 | `true` |
| `resource-change-notification` | 啟用資源變更通知 | `true` |
| `prompt-change-notification` | 啟用提示詞變更通知 | `true` |
| `tool-change-notification` | 啟用工具變更通知 | `true` |
| `expose-mcp-client-tools` | 是否將下游 MCP 工具（由 MCP 用戶端提供）重新公開為此 MCP 伺服器中的工具 | `false` |
| `tool-response-mime-type` | 每個工具名稱的可選回應 MIME 類型。例如，`spring.ai.mcp.server.tool-response-mime-type.generateImage=image/png` 會將 `image/png` MIME 類型與 `generateImage()` 工具名稱建立關聯 | `-` |
| `request-timeout` | 請求逾時前等待伺服器回應的時間長度。適用於透過用戶端發出的所有請求，包括工具呼叫、資源存取和提示詞操作 | `20 seconds` |

### MCP 註解屬性 {#_mcp_annotations_properties}

MCP 伺服器註解提供了一種使用 Java 註解實作 MCP 伺服器處理常式的宣告式方法。

伺服器 mcp-annotations 屬性前綴為 `spring.ai.mcp.server.annotation-scanner`：

| 屬性 | 描述 | 預設值 |
| --- | --- | --- |
| `enabled` | 啟用／停用 MCP 伺服器註解自動掃描 | `true` |

### SSE 屬性 {#_sse_properties}

所有 SSE 屬性皆帶有前綴 `spring.ai.mcp.server`：

| 屬性 | 描述 | 預設值 |
| --- | --- | --- |
| `sse-message-endpoint` | 供 Web 傳輸使用的自訂 SSE 訊息端點路徑，用戶端用此路徑傳送訊息 | `/mcp/message` |
| `sse-endpoint` | 供 Web 傳輸使用的自訂 SSE 端點路徑 | `/sse` |
| `base-url` | 可選的 URL 前綴。例如，`base-url=/api/v1` 表示用戶端應在 `/api/v1` + `sse-endpoint` 存取 SSE 端點，且訊息端點為 `/api/v1` + `sse-message-endpoint` | `-` |
| `keep-alive-interval` | 連線 Keep-Alive 間隔 | `null` (已停用) |

::: info
出於向下相容性考量，SSE 屬性沒有額外的後綴（例如 `.sse`）。
:::

## 功能與能力 {#_features_and_capabilities}

MCP Server Boot Starter 允許伺服器向用戶端公開工具、資源和提示詞。
它會根據伺服器類型，自動將註冊為 Spring Bean 的自訂能力處理常式轉換為同步／非同步規格：

### [工具 (Tools)](https://modelcontextprotocol.io/specification/2024-11-05/server/tools) {#_toolshttpsmodelcontextprotocol_iospecification2024_11_05servertools}

允許伺服器公開可由語言模型調用的工具。
MCP Server Boot Starter 提供：

- 變更通知支援
- [Spring AI Tools](../../tools/index.md) 會根據伺服器類型自動轉換為同步／非同步規格
- 透過 Spring Bean 自動定義工具規格：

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

- 個別 `ToolCallback` Bean
- `ToolCallback` Bean 清單
- `ToolCallbackProvider` Bean

工具會依名稱去重，並優先使用每個工具名稱首次出現的定義。

::: tip
您可以透過將 `tool-callback-converter` 設定為 `false` 來停用所有工具回呼的自動偵測與註冊。
:::

#### 工具上下文支援 {#_tool_context_support}

支援 [ToolContext](../../tools/reference.md#tool-context)，允許將上下文資訊傳遞至工具呼叫中。
它在 `exchange` 鍵下包含一個 `McpSyncServerExchange` 執行個體，可透過 `McpToolUtils.getMcpExchange(toolContext)` 存取。
請參閱此[範例](https://github.com/spring-projects/spring-ai-examples/blob/3fab8483b8deddc241b1e16b8b049616604b7767/model-context-protocol/sampling/mcp-weather-webmvc-server/src/main/java/org/springframework/ai/mcp/sample/server/WeatherService.java#L59-L126)，其中展示了 `exchange.loggingNotification(…)` 與 `exchange.createMessage(…)` 的使用方式。

### [資源 (Resources)](https://modelcontextprotocol.io/specification/2024-11-05/server/resources) {#_resourceshttpsmodelcontextprotocol_iospecification2024_11_05serverresources}

為伺服器提供一種向用戶端公開資源的標準化方式。

- 靜態與動態資源規格
- 可選的變更通知
- 支援資源範本
- 同步／非同步資源規格之間的自動轉換
- 透過 Spring Bean 自動定義資源規格：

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

### [提示詞 (Prompts)](https://modelcontextprotocol.io/specification/2024-11-05/server/prompts) {#_promptshttpsmodelcontextprotocol_iospecification2024_11_05serverprompts}

為伺服器提供一種向用戶端公開提示詞範本的標準化方式。

- 變更通知支援
- 範本版本控制
- 同步／非同步提示詞規格之間的自動轉換
- 透過 Spring Bean 自動定義提示詞規格：

```java
@Bean
public List<McpServerFeatures.SyncPromptSpecification> myPrompts() {
    var prompt = McpSchema.Prompt.builder("greeting").description("A friendly greeting prompt")
        .arguments(List.of(McpSchema.PromptArgument.builder("name").description("The name to greet").required(true).build())).build();

    var promptSpecification = new McpServerFeatures.SyncPromptSpecification(prompt, (exchange, getPromptRequest) -> {
        String nameArgument = (String) getPromptRequest.arguments().get("name");
        if (nameArgument == null) { nameArgument = "friend"; }
        var userMessage = PromptMessage.builder(Role.USER, TextContent.builder("Hello " + nameArgument + "! How can I assist you today?").build()).build();
        return GetPromptResult.builder(List.of(userMessage)).description("A personalized greeting message").build();
    });

    return List.of(promptSpecification);
}
```

### [補全 (Completions)](https://modelcontextprotocol.io/specification/2024-11-05/server/utilities/completion) {#_completionshttpsmodelcontextprotocol_iospecification2024_11_05serverutilitiescompletion}

為伺服器提供一種向用戶端公開補全能力的標準化方式。

- 支援同步與非同步補全規格
- 透過 Spring Bean 自動註冊：

```java
@Bean
public List<McpServerFeatures.SyncCompletionSpecification> myCompletions() {
    var completion = new McpServerFeatures.SyncCompletionSpecification(
        McpSchema.PromptReference.builder("code-completion").title("Provides code completion suggestions").build(),
        (exchange, request) -> {
            // Implementation that returns completion suggestions
            return new McpSchema.CompleteResult(
                new McpSchema.CompleteResult.CompleteCompletion(List.of("python", "pytorch", "pyside"), 10, true));
        }
    );

    return List.of(completion);
}
```

### [日誌 (Logging)](https://modelcontextprotocol.io/specification/2025-03-26/server/utilities/logging/) {#_logginghttpsmodelcontextprotocol_iospecification2025_03_26serverutilitieslogging}

為伺服器提供一種向用戶端傳送結構化日誌訊息的標準化方式。
在工具、資源、提示詞或補全呼叫處理常式內部，使用所提供的 `McpSyncServerExchange`/`McpAsyncServerExchange` `exchange` 物件來傳送日誌訊息：

```java
(exchange, request) -> {
        exchange.loggingNotification(LoggingMessageNotification.builder(LoggingLevel.INFO, "This is a test log message")
            .logger("test-logger")
            .build());
}
```

在 MCP 用戶端上，您可以註冊 [logging consumers](../../api/mcp/mcp-client-boot-starter-docs.md#_customization_types) 來處理這些訊息：

```java
mcpClientSpec.loggingConsumer((McpSchema.LoggingMessageNotification log) -> {
    // Handle log messages
});
```

### [進度 (Progress)](https://modelcontextprotocol.io/specification/2025-03-26/basic/utilities/progress) {#_progresshttpsmodelcontextprotocol_iospecification2025_03_26basicutilitiesprogress}

為伺服器提供一種向用戶端傳送進度更新的標準化方式。
在工具、資源、提示詞或補全呼叫處理常式內部，使用所提供的 `McpSyncServerExchange`/`McpAsyncServerExchange` `exchange` 物件來傳送進度通知：

```java
(exchange, request) -> {
        exchange.progressNotification(ProgressNotification.builder("test-progress-token", 0.25)
            .total(1.0)
            .message("tool call in progress")
            .build());
}
```

Mcp 用戶端可以接收進度通知並相應更新其 UI。
為此，它需要註冊一個進度取用者（progress consumer）。

```java
mcpClientSpec.progressConsumer((McpSchema.ProgressNotification progress) -> {
    // Handle progress notifications
});
```

### [根目錄清單變更 (Root List Changes)](https://modelcontextprotocol.io/specification/2024-11-05/client/roots#root-list-changes) {#_root_list_changeshttpsmodelcontextprotocol_iospecification2024_11_05clientrootsroot_list_changes}

當根目錄發生變更時，支援 `listChanged` 的用戶端會傳送根目錄變更通知。

- 支援監控根目錄變更
- 針對反應式應用程式自動轉換為非同步取用者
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

供伺服器驗證其用戶端是否仍然存活的 Ping 機制。
在工具、資源、提示詞或補全呼叫處理常式內部，使用所提供的 `McpSyncServerExchange`/`McpAsyncServerExchange` `exchange` 物件來傳送 Ping 訊息：

```java
(exchange, request) -> {
        exchange.ping();
}
```

### Keep Alive {#_keep_alive}

伺服器可以選擇性地定期向已連線的用戶端發送 Ping，以驗證連線健康狀態。

預設情況下，keep-alive 是停用的。
若要啟用 keep-alive，請在您的配置中設定 `keep-alive-interval` 屬性：

```yaml
spring:
  ai:
    mcp:
      server:
        keep-alive-interval: 30s
```

## 使用範例 {#_usage_examples}

### 標準 STDIO 伺服器配置 {#_standard_stdio_server_configuration}

```yaml
# Using spring-ai-starter-mcp-server
spring:
  ai:
    mcp:
      server:
        stdio: true
        name: stdio-mcp-server
        version: 1.0.0
        type: SYNC
```

### WebMVC 伺服器配置 {#_webmvc_server_configuration}

```yaml
# Using spring-ai-starter-mcp-server-webmvc
spring:
  ai:
    mcp:
      server:
        protocol: SSE
        name: webmvc-mcp-server
        version: 1.0.0
        type: SYNC
        instructions: "This server provides weather information tools and resources"
        capabilities:
          tool: true
          resource: true
          prompt: true
          completion: true
        # sse properties
        sse-message-endpoint: /mcp/messages
        keep-alive-interval: 30s
```

### WebFlux 伺服器配置 {#_webflux_server_configuration}

```yaml
# Using spring-ai-starter-mcp-server-webflux
spring:
  ai:
    mcp:
      server:
        protocol: SSE
        name: webflux-mcp-server
        version: 1.0.0
        type: ASYNC  # Recommended for reactive applications
        instructions: "This reactive server provides weather information tools and resources"
        capabilities:
          tool: true
          resource: true
          prompt: true
          completion: true
        # sse properties
        sse-message-endpoint: /mcp/messages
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

自動設定會自動將工具回呼註冊為 MCP 工具。
您可以擁有多個產生 ToolCallback 的 Bean，自動設定會將它們合併。

## 範例應用程式 {#_example_applications}

- [天氣伺服器 (WebFlux)](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/weather/starter-webflux-server) - 採用 WebFlux 傳輸的 Spring AI MCP Server Boot Starter
- [天氣伺服器 (STDIO)](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/weather/starter-stdio-server) - 採用 STDIO 傳輸的 Spring AI MCP Server Boot Starter
- [天氣伺服器手動配置](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/weather/manual-webflux-server) - 不使用自動設定，而是使用 Java SDK 手動配置伺服器的 Spring AI MCP Server Boot Starter