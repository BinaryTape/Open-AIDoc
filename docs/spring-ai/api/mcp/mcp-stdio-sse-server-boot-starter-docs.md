# STDIO 与 SSE MCP 服务器

## STDIO 与 SSE MCP 服务器 {#_stdio_and_sse_mcp_servers}

STDIO 与 SSE MCP 服务器支持多种传输机制，每种机制都配有专用的 starter。

::: tip
使用 [STDIO 客户端](./mcp-client-boot-starter-docs.md#_stdio_transport_properties) 或 [SSE 客户端](./mcp-client-boot-starter-docs.md#_sse_transport_properties) 连接到 STDIO 和 SSE 服务器。
:::

### STDIO MCP 服务器 {#_stdio_mcp_server}

提供对 `STDIO` 服务器传输机制的完整 MCP 服务器功能支持。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server</artifactId>
</dependency>
```

- 适用于命令行和桌面工具
- 无需额外的 Web 依赖项
- 配置基础服务器组件
- 处理工具、资源和提示规范
- 管理服务器功能和变更通知
- 同时支持同步和异步服务器实现

### SSE WebMVC 服务器 {#_sse_webmvc_server}

提供基于 Spring MVC 的 `SSE`（Server-Sent Events）服务器传输机制以及可选的 `STDIO` 传输机制的完整 MCP 服务器功能支持。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server-webmvc</artifactId>
</dependency>
```

- 使用 Spring MVC 的基于 HTTP 的传输机制（`WebMvcSseServerTransportProvider`）
- 自动配置 SSE 端点
- 可选的 `STDIO` 传输机制（通过设置 `spring.ai.mcp.server.stdio=true` 启用）
- 包含 `spring-boot-starter-web` 和 `org.springframework.ai:mcp-spring-webmvc` 依赖项

### SSE WebFlux 服务器 {#_sse_webflux_server}

提供基于 Spring WebFlux 的 `SSE`（Server-Sent Events）服务器传输机制以及可选的 `STDIO` 传输机制的完整 MCP 服务器功能支持。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server-webflux</artifactId>
</dependency>
```

该 starter 会激活 `McpWebFluxServerAutoConfiguration` 和 `McpServerAutoConfiguration` 自动配置，以提供：

- 使用 Spring WebFlux 的响应式传输机制（`WebFluxSseServerTransportProvider`）
- 自动配置响应式 SSE 端点
- 可选的 `STDIO` 传输机制（通过设置 `spring.ai.mcp.server.stdio=true` 启用）
- 包含 `spring-boot-starter-webflux` 和 `org.springframework.ai:mcp-spring-webflux` 依赖项

::: info
由于 Spring Boot 的默认行为，当类路径中同时存在 `org.springframework.web.servlet.DispatcherServlet` 和 `org.springframework.web.reactive.DispatcherHandler` 时，Spring Boot 会优先使用 `DispatcherServlet`。因此，如果您的项目使用了 `spring-boot-starter-web`，建议使用 `spring-ai-starter-mcp-server-webmvc` 而非 `spring-ai-starter-mcp-server-webflux`。
:::

## 配置属性 {#_configuration_properties}

### 通用属性 {#_common_properties}

所有通用属性均以 `spring.ai.mcp.server` 为前缀：

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `enabled` | 启用/禁用 MCP 服务器 | `true` |
| `tool-callback-converter` | 启用/禁用将 Spring AI ToolCallback 转换为 MCP 工具规范 | `true` |
| `stdio` | 启用/禁用 STDIO 传输机制 | `false` |
| `name` | 用于标识的服务器名称 | `mcp-server` |
| `version` | 服务器版本 | `1.0.0` |
| `instructions` | 可选指令，用于指导客户端如何与此服务器交互 | `null` |
| `type` | 服务器类型（SYNC/ASYNC） | `SYNC` |
| `capabilities.resource` | 启用/禁用资源功能 | `true` |
| `capabilities.tool` | 启用/禁用工具功能 | `true` |
| `capabilities.prompt` | 启用/禁用提示功能 | `true` |
| `capabilities.completion` | 启用/禁用补全功能 | `true` |
| `resource-change-notification` | 启用资源变更通知 | `true` |
| `prompt-change-notification` | 启用提示变更通知 | `true` |
| `tool-change-notification` | 启用工具变更通知 | `true` |
| `expose-mcp-client-tools` | 是否将下游 MCP 工具（由 MCP 客户端提供）重新公开为此 MCP 服务器中的工具 | `false` |
| `tool-response-mime-type` | 每个工具名称对应的可选响应 MIME 类型。例如，`spring.ai.mcp.server.tool-response-mime-type.generateImage=image/png` 会将 `image/png` MIME 类型与 `generateImage()` 工具名称关联 | `-` |
| `request-timeout` | 等待服务器响应的超时时间。适用于通过客户端发起的各种请求，包括工具调用、资源访问和提示操作 | `20 seconds` |

### MCP 注解属性 {#_mcp_annotations_properties}

MCP 服务器注解提供了一种使用 Java 注解实现 MCP 服务器处理程序的声明式方法。

服务器 mcp-annotations 属性均以 `spring.ai.mcp.server.annotation-scanner` 为前缀：

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `enabled` | 启用/禁用 MCP 服务器注解自动扫描 | `true` |

### SSE 属性 {#_sse_properties}

所有 SSE 属性均以 `spring.ai.mcp.server` 为前缀：

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `sse-message-endpoint` | 用于 Web 传输的自定义 SSE 消息端点路径，供客户端发送消息使用 | `/mcp/message` |
| `sse-endpoint` | 用于 Web 传输的自定义 SSE 端点路径 | `/sse` |
| `base-url` | 可选的 URL 前缀。例如，`base-url=/api/v1` 表示客户端应在 `/api/v1` + `sse-endpoint` 处访问 SSE 端点，消息端点则为 `/api/v1` + `sse-message-endpoint` | `-` |
| `keep-alive-interval` | 连接保活间隔 | `null`（已禁用） |

::: info
出于向后兼容性考虑，SSE 属性没有额外的后缀（如 `.sse`）。
:::

## 特性与功能 {#_features_and_capabilities}

MCP Server Boot Starter 允许服务器向客户端公开工具、资源和提示。
它会根据服务器类型，自动将注册为 Spring Bean 的自定义功能处理程序转换为同步/异步规范：

### [工具 (Tools)](https://spec.modelcontextprotocol.io/specification/2024-11-05/server/tools/) {#_toolshttpsspec_modelcontextprotocol_iospecification2024_11_05servertools}

允许服务器公开可被语言模型调用的工具。MCP Server Boot Starter 提供：

- 变更通知支持
- [Spring AI 工具](../tools.md) 会根据服务器类型自动转换为同步/异步规范
- 通过 Spring Bean 自动指定工具：

```java
@Bean
public ToolCallbackProvider myTools(...) {
    List<ToolCallback> tools = ...
    return ToolCallbackProvider.from(tools);
}
```

或者使用底层 API：

```java
@Bean
public List<McpServerFeatures.SyncToolSpecification> myTools(...) {
    List<McpServerFeatures.SyncToolSpecification> tools = ...
    return tools;
}
```

自动配置将自动检测并注册来自以下来源的所有工具回调：

- 单独的 `ToolCallback` Bean
- `ToolCallback` Bean 列表
- `ToolCallbackProvider` Bean

工具会按名称去重，优先使用首次出现的同名工具。

::: tip
您可以通过将 `tool-callback-converter` 设置为 `false` 来禁用对所有工具回调的自动检测和注册。
:::

#### 工具上下文支持 {#_tool_context_support}

支持 [ToolContext](../tools.md#tool-context)，允许将上下文信息传递给工具调用。它在 `exchange` 键下包含一个 `McpSyncServerExchange` 实例，可通过 `McpToolUtils.getMcpExchange(toolContext)` 进行访问。请参阅展示 `exchange.loggingNotification(…)` 和 `exchange.createMessage(…)` 的[示例](https://github.com/spring-projects/spring-ai-examples/blob/3fab8483b8deddc241b1e16b8b049616604b7767/model-context-protocol/sampling/mcp-weather-webmvc-server/src/main/java/org/springframework/ai/mcp/sample/server/WeatherService.java#L59-L126)。

### [资源 (Resources)](https://spec.modelcontextprotocol.io/specification/2024-11-05/server/resources/) {#_resourceshttpsspec_modelcontextprotocol_iospecification2024_11_05serverresources}

为服务器向客户端公开资源提供了标准化方式。

- 静态与动态资源规范
- 可选的变更通知
- 支持资源模板
- 同步/异步资源规范之间的自动转换
- 通过 Spring Bean 自动指定资源：

```java
@Bean
public List<McpServerFeatures.SyncResourceSpecification> myResources(...) {
    var systemInfoResource = McpSchema.Resource.builder(...);
    var resourceSpecification = new McpServerFeatures.SyncResourceSpecification(systemInfoResource, (exchange, request) -> {
        try {
            var systemInfo = Map.of(...);
            String jsonContent = new JsonMapper().writeValueAsString(systemInfo);
            return McpSchema.ReadResourceResult.builder(
                    List.of(McpSchema.TextResourceContents.builder(request.uri(), jsonContent).mimeType("application/json").build()));
        }
        catch (Exception e) {
            throw new RuntimeException("Failed to generate system info", e);
        }
    });

    return List.of(resourceSpecification);
}
```

### [提示 (Prompts)](https://spec.modelcontextprotocol.io/specification/2024-11-05/server/prompts/) {#_promptshttpsspec_modelcontextprotocol_iospecification2024_11_05serverprompts}

为服务器向客户端公开提示模板提供了标准化方式。

- 变更通知支持
- 模板版本控制
- 同步/异步提示规范之间的自动转换
- 通过 Spring Bean 自动指定提示：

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

### [补全 (Completions)](https://spec.modelcontextprotocol.io/specification/2024-11-05/server/completions/) {#_completionshttpsspec_modelcontextprotocol_iospecification2024_11_05servercompletions}

为服务器向客户端公开补全功能提供了标准化方式。

- 同时支持同步和异步补全规范
- 通过 Spring Bean 自动注册：

```java
@Bean
public List<McpServerFeatures.SyncCompletionSpecification> myCompletions() {
    var completion = new McpServerFeatures.SyncCompletionSpecification(
        McpSchema.PromptReference.builder("code-completion").title("Provides code completion suggestions").build(),
        (exchange, request) -> {
            // 返回补全建议的实现
            return new McpSchema.CompleteResult(List.of("python", "pytorch", "pyside"), 10, true);
        }
    );

    return List.of(completion);
}
```

### [日志记录 (Logging)](https://modelcontextprotocol.io/specification/2025-03-26/server/utilities/logging/) {#_logginghttpsmodelcontextprotocol_iospecification2025_03_26serverutilitieslogging}

为服务器向客户端发送结构化日志消息提供了标准化方式。
在工具、资源、提示或补全调用处理程序中，可以使用提供的 `McpSyncServerExchange`/`McpAsyncServerExchange` `exchange` 对象来发送日志消息：

```java
(exchange, request) -> {
        exchange.loggingNotification(LoggingMessageNotification.builder(LoggingLevel.INFO, "This is a test log message")
            .logger("test-logger")
            .build());
}
```

在 MCP 客户端上，您可以注册[日志消费者](./mcp-client-boot-starter-docs.md#_customization_types)来处理这些消息：

```java
mcpClientSpec.loggingConsumer((McpSchema.LoggingMessageNotification log) -> {
    // 处理日志消息
});
```

### [进度 (Progress)](https://modelcontextprotocol.io/specification/2025-03-26/basic/utilities/progress) {#_progresshttpsmodelcontextprotocol_iospecification2025_03_26basicutilitiesprogress}

为服务器向客户端发送进度更新提供了标准化方式。
在工具、资源、提示或补全调用处理程序中，可以使用提供的 `McpSyncServerExchange`/`McpAsyncServerExchange` `exchange` 对象来发送进度通知：

```java
(exchange, request) -> {
        exchange.progressNotification(ProgressNotification.builder("test-progress-token", 0.25)
            .total(1.0)
            .message("tool call in progress")
            .build());
}
```

Mcp 客户端可以接收进度通知并相应地更新其 UI。
为此，需要注册一个进度消费者。

```java
mcpClientSpec.progressConsumer((McpSchema.ProgressNotification progress) -> {
    // 处理进度通知
});
```

### [根列表变更 (Root List Changes)](https://spec.modelcontextprotocol.io/specification/2024-11-05/client/roots/#root-list-changes) {#_root_list_changeshttpsspec_modelcontextprotocol_iospecification2024_11_05clientrootsroot_list_changes}

当根（roots）发生变更时，支持 `listChanged` 的客户端会发送根变更通知。

- 支持监控根变更
- 针对响应式应用程序自动转换为异步消费者
- 可选通过 Spring Bean 进行注册

```java
@Bean
public BiConsumer<McpSyncServerExchange, List<McpSchema.Root>> rootsChangeHandler() {
    return (exchange, roots) -> {
        logger.info("Registering root resources: {}", roots);
    };
}
```

### [Ping](https://modelcontextprotocol.io/specification/2025-03-26/basic/utilities/ping/) {#_pinghttpsmodelcontextprotocol_iospecification2025_03_26basicutilitiesping}

用于服务器验证其客户端是否仍保持连接的 Ping 机制。
在工具、资源、提示或补全调用处理程序中，可以使用提供的 `McpSyncServerExchange`/`McpAsyncServerExchange` `exchange` 对象来发送 ping 消息：

```java
(exchange, request) -> {
        exchange.ping();
}
```

### 保活 (Keep Alive) {#_keep_alive}

服务器可以选择定期向已连接的客户端发送 ping，以验证连接健康状况。

默认情况下，保活机制处于禁用状态。
要启用保活机制，请在配置中设置 `keep-alive-interval` 属性：

```yaml
spring:
  ai:
    mcp:
      server:
        keep-alive-interval: 30s
```

## 使用示例 {#_usage_examples}

### 标准 STDIO 服务器配置 {#_standard_stdio_server_configuration}

```yaml
# 使用 spring-ai-starter-mcp-server
spring:
  ai:
    mcp:
      server:
        name: stdio-mcp-server
        version: 1.0.0
        type: SYNC
```

### WebMVC 服务器配置 {#_webmvc_server_configuration}

```yaml
# 使用 spring-ai-starter-mcp-server-webmvc
spring:
  ai:
    mcp:
      server:
        name: webmvc-mcp-server
        version: 1.0.0
        type: SYNC
        instructions: "This server provides weather information tools and resources"
        capabilities:
          tool: true
          resource: true
          prompt: true
          completion: true
        # sse 属性
        sse-message-endpoint: /mcp/messages
        keep-alive-interval: 30s
```

### WebFlux 服务器配置 {#_webflux_server_configuration}

```yaml
# 使用 spring-ai-starter-mcp-server-webflux
spring:
  ai:
    mcp:
      server:
        name: webflux-mcp-server
        version: 1.0.0
        type: ASYNC  # 推荐用于响应式应用程序
        instructions: "This reactive server provides weather information tools and resources"
        capabilities:
          tool: true
          resource: true
          prompt: true
          completion: true
        # sse 属性
        sse-message-endpoint: /mcp/messages
        keep-alive-interval: 30s
```

### 使用 MCP 服务器创建 Spring Boot 应用程序 {#_creating_a_spring_boot_application_with_mcp_server}

```java
@Service
public class WeatherService {

    @Tool(description = "Get weather information by city name")
    public String getWeather(String cityName) {
        // 实现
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

自动配置会自动将工具回调注册为 MCP 工具。
您可以拥有多个生成 ToolCallback 的 Bean，自动配置会将它们进行合并。

## 示例应用程序 {#_example_applications}

- [天气服务器 (WebFlux)](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/weather/starter-webflux-server) - 采用 WebFlux 传输机制的 Spring AI MCP Server Boot Starter
- [天气服务器 (STDIO)](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/weather/starter-stdio-server) - 采用 STDIO 传输机制的 Spring AI MCP Server Boot Starter
- [天气服务器手动配置](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/weather/manual-webflux-server) - 未使用自动配置，而是使用 Java SDK 手动配置服务器的 Spring AI MCP Server Boot Starter