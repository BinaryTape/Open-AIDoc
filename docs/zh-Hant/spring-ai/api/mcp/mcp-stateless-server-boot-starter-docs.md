# 無狀態 Streamable-HTTP MCP 伺服器

## 無狀態 Streamable-HTTP MCP 伺服器 {#_stateless_streamable_http_mcp_servers}

無狀態 Streamable-HTTP MCP 伺服器專為簡化部署而設計，不會在請求之間維護工作階段狀態（session state）。
這些伺服器非常適合微服務架構和雲端原生部署。

::: tip
設定 `spring.ai.mcp.server.protocol=STATELESS` 屬性
:::

::: tip
使用 [Streamable-HTTP 用戶端](./mcp-client-boot-starter-docs.md#_streamable_http_transport_properties) 連線至無狀態伺服器。
:::

::: info
無狀態伺服器不支援向 MCP 用戶端發送訊息請求（例如：elicitation、sampling、ping）。
:::

### 無狀態 WebMVC 伺服器 {#_stateless_webmvc_server}

使用 `spring-ai-starter-mcp-server-webmvc` 相依性：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server-webmvc</artifactId>
</dependency>
```

並將 `spring.ai.mcp.server.protocol` 屬性設為 `STATELESS`。

```text
spring.ai.mcp.server.protocol=STATELESS
```

- 透過 Spring MVC 傳輸實現無狀態操作
- 無工作階段狀態管理
- 簡化的部署模型
- 針對雲端原生環境進行最佳化

### 無狀態 WebFlux 伺服器 {#_stateless_webflux_server}

使用 `spring-ai-starter-mcp-server-webflux` 相依性：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server-webflux</artifactId>
</dependency>
```

並將 `spring.ai.mcp.server.protocol` 屬性設為 `STATELESS`。

- 透過 WebFlux 傳輸實現反應式無狀態操作
- 無工作階段狀態管理
- 非阻塞請求處理
- 針對高吞吐量情境進行最佳化

## 組態屬性 {#_configuration_properties}

### 通用屬性 {#_common_properties}

所有通用屬性均以 `spring.ai.mcp.server` 為前綴：

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `enabled` | 啟用/停用無狀態 MCP 伺服器 | `true` |
| `protocol` | MCP 伺服器協定 | 必須設為 `STATELESS` 才能啟用無狀態伺服器 |
| `tool-callback-converter` | 啟用/停用將 Spring AI ToolCallback 轉換為 MCP Tool 規格 | `true` |
| `name` | 用於識別的伺服器名稱 | `mcp-server` |
| `version` | 伺服器版本 | `1.0.0` |
| `instructions` | 用於用戶端互動的可選指示 | `null` |
| `type` | 伺服器類型 (SYNC/ASYNC) | `SYNC` |
| `capabilities.resource` | 啟用/停用資源功能 | `true` |
| `capabilities.tool` | 啟用/停用工具功能 | `true` |
| `capabilities.prompt` | 啟用/停用提示詞功能 | `true` |
| `capabilities.completion` | 啟用/停用補全功能 | `true` |
| `expose-mcp-client-tools` | 是否將下游 MCP 工具（由 MCP 用戶端提供）重新公開為此 MCP 伺服器中的工具 | `false` |
| `tool-response-mime-type` | 各工具名稱的回應 MIME 類型 | `-` |
| `request-timeout` | 請求逾時時間 | `20 seconds` |

### MCP 註解屬性 {#_mcp_annotations_properties}

MCP 伺服器註解提供了一種使用 Java 註解實作 MCP 伺服器處理常式的宣告式方法。

伺服器 mcp-annotations 屬性均以 `spring.ai.mcp.server.annotation-scanner` 為前綴：

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `enabled` | 啟用/停用 MCP 伺服器註解自動掃描 | `true` |

### 無狀態連線屬性 {#_stateless_connection_properties}

所有連線屬性均以 `spring.ai.mcp.server.stateless` 為前綴：

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `mcp-endpoint` | 自訂 MCP 端點路徑 | `/mcp` |
| `disallow-delete` | 不允許刪除操作 | `false` |

## 特性與功能 {#_features_and_capabilities}

MCP Server Boot Starter 允許伺服器向用戶端公開工具、資源和提示詞。
它會根據伺服器類型，自動將註冊為 Spring Bean 的自訂功能處理常式轉換為同步/非同步規格：

### [工具](https://modelcontextprotocol.io/specification/2025-03-26/server/tools) {#_toolshttpsmodelcontextprotocol_iospecification2025_03_26servertools}

允許伺服器公開可由語言模型叫用的工具。MCP Server Boot Starter 提供：

- 變更通知支援
- [Spring AI 工具](../tools.md) 會根據伺服器類型自動轉換為同步/非同步規格
- 透過 Spring Bean 自動產生工具規格：

```java
@Bean
public ToolCallbackProvider myTools(...) {
    List<ToolCallback> tools = ...
    return ToolCallbackProvider.from(tools);
}
```

或使用底層 API：

```java
@Bean
public List<McpStatelessServerFeatures.SyncToolSpecification> myTools(...) {
    List<McpStatelessServerFeatures.SyncToolSpecification> tools = ...
    return tools;
}
```

自動設定將會自動偵測並註冊來自以下項目的所有工具回呼：

- 個別 `ToolCallback` Bean
- `ToolCallback` Bean 清單
- `ToolCallbackProvider` Bean

工具會依名稱去重，並使用每個工具名稱首次出現的項目。

::: tip
您可以透過將 `tool-callback-converter` 設為 `false` 來停用所有工具回呼的自動偵測與註冊。
:::

::: info
工具上下文支援（Tool Context Support）不適用於無狀態伺服器。
:::

### [資源](https://modelcontextprotocol.io/specification/2025-03-26/server/resources/) {#_resourceshttpsmodelcontextprotocol_iospecification2025_03_26serverresources}

為伺服器提供標準化方式向用戶端公開資源。

- 靜態與動態資源規格
- 可選的變更通知
- 支援資源範本
- 同步/非同步資源規格之間的自動轉換
- 透過 Spring Bean 自動產生資源規格：

```java
@Bean
public List<McpStatelessServerFeatures.SyncResourceSpecification> myResources(...) {
    var systemInfoResource = McpSchema.Resource.builder(...);
    var resourceSpecification = new McpStatelessServerFeatures.SyncResourceSpecification(systemInfoResource, (context, request) -> {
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

### [提示詞](https://modelcontextprotocol.io/specification/2025-03-26/server/prompts/) {#_promptshttpsmodelcontextprotocol_iospecification2025_03_26serverprompts}

為伺服器提供標準化方式向用戶端公開提示詞範本。

- 變更通知支援
- 範本版本控制
- 同步/非同步提示詞規格之間的自動轉換
- 透過 Spring Bean 自動產生提示詞規格：

```java
@Bean
public List<McpStatelessServerFeatures.SyncPromptSpecification> myPrompts() {
    var prompt = McpSchema.Prompt.builder("greeting").description("A friendly greeting prompt")
        .arguments(List.of(McpSchema.PromptArgument.builder("name").description("The name to greet").required(true).build())).build();

    var promptSpecification = new McpStatelessServerFeatures.SyncPromptSpecification(prompt, (context, getPromptRequest) -> {
        String nameArgument = (String) getPromptRequest.arguments().get("name");
        if (nameArgument == null) { nameArgument = "friend"; }
        var userMessage = PromptMessage.builder(Role.USER, TextContent.builder("Hello " + nameArgument + "! How can I assist you today?").build()).build();
        return GetPromptResult.builder(List.of(userMessage)).description("A personalized greeting message").build();
    });

    return List.of(promptSpecification);
}
```

### [補全](https://modelcontextprotocol.io/specification/2025-03-26/server/utilities/completion/) {#_completionhttpsmodelcontextprotocol_iospecification2025_03_26serverutilitiescompletion}

為伺服器提供標準化方式向用戶端公開補全功能。

- 同時支援同步與非同步補全規格
- 透過 Spring Bean 自動註冊：

```java
@Bean
public List<McpStatelessServerFeatures.SyncCompletionSpecification> myCompletions() {
    var completion = new McpStatelessServerFeatures.SyncCompletionSpecification(
        McpSchema.PromptReference.builder("code-completion").title("Provides code completion suggestions").build(),
        (exchange, request) -> {
            // Implementation that returns completion suggestions
            return new McpSchema.CompleteResult(List.of("python", "pytorch", "pyside"), 10, true);
        }
    );

    return List.of(completion);
}
```

## 使用範例 {#_usage_examples}

### 無狀態伺服器設定 {#_stateless_server_configuration}

```yaml
spring:
  ai:
    mcp:
      server:
        protocol: STATELESS
        name: stateless-mcp-server
        version: 1.0.0
        type: ASYNC
        instructions: "This stateless server is optimized for cloud deployments"
        streamable-http:
          mcp-endpoint: /api/mcp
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

自動設定將會自動將工具回呼註冊為 MCP 工具。
您可以有多個產生 ToolCallback 的 Bean，自動設定會將它們合併。