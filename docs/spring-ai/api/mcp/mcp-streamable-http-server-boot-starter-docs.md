# Streamable-HTTP MCP 服务器

## Streamable-HTTP MCP 服务器 {#_streamable_http_mcp_servers}

[Streamable HTTP 传输](https://modelcontextprotocol.io/specification/2025-06-18/basic/transports#streamable-http)允许 MCP 服务器作为独立进程运行，能够使用 HTTP POST 和 GET 请求处理多个客户端连接，并为多条服务器消息提供可选的服务器发送事件（Server-Sent Events，SSE）流式传输支持。它替代了原有的 SSE 传输方式。

这些服务器自规范版本 [2025-03-26](https://modelcontextprotocol.io/specification/2025-03-26) 引入，非常适合需要向客户端通知工具、资源或提示的动态变更的应用程序。

::: tip
请设置 `spring.ai.mcp.server.protocol=STREAMABLE` 属性
:::

::: tip
使用 [Streamable-HTTP 客户端](./mcp-client-boot-starter-docs.md#_streamable_http_transport_properties)连接到 Streamable-HTTP 服务器。
:::

### Streamable-HTTP WebMVC 服务器 {#_streamable_http_webmvc_server}

使用 `spring-ai-starter-mcp-server-webmvc` 依赖项：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server-webmvc</artifactId>
</dependency>
```

并将 `spring.ai.mcp.server.protocol` 属性设置为 `STREAMABLE`。

- 借助 Spring MVC Streamable 传输提供完整的 MCP 服务器功能
- 支持工具（tools）、资源（resources）、提示（prompts）、补全（completion）、日志（logging）、进度（progression）、ping 以及根变更（root-changes）功能
- 持久连接管理

### Streamable-HTTP WebFlux 服务器 {#_streamable_http_webflux_server}

使用 `spring-ai-starter-mcp-server-webflux` 依赖项：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server-webflux</artifactId>
</dependency>
```

并将 `spring.ai.mcp.server.protocol` 属性设置为 `STREAMABLE`。

- 借助 WebFlux Streamable 传输提供响应式 MCP 服务器
- 支持工具（tools）、资源（resources）、提示（prompts）、补全（completion）、日志（logging）、进度（progression）、ping 以及根变更（root-changes）功能
- 非阻塞、持久连接管理

## 配置属性 {#_configuration_properties}

### 通用属性 {#_common_properties}

所有通用属性均以 `spring.ai.mcp.server` 为前缀：

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `enabled` | 启用/禁用 streamable MCP 服务器 | `true` |
| `protocol` | MCP 服务器协议 | 必须设置为 `STREAMABLE` 才能启用 streamable 服务器 |
| `tool-callback-converter` | 启用/禁用将 Spring AI ToolCallback 转换为 MCP Tool 规范 | `true` |
| `name` | 用于标识的服务器名称 | `mcp-server` |
| `version` | 服务器版本 | `1.0.0` |
| `instructions` | 客户端交互的可选指令 | `null` |
| `type` | 服务器类型 (SYNC/ASYNC) | `SYNC` |
| `capabilities.resource` | 启用/禁用资源功能 | `true` |
| `capabilities.tool` | 启用/禁用工具功能 | `true` |
| `capabilities.prompt` | 启用/禁用提示功能 | `true` |
| `capabilities.completion` | 启用/禁用补全功能 | `true` |
| `resource-change-notification` | 启用资源变更通知 | `true` |
| `prompt-change-notification` | 启用提示变更通知 | `true` |
| `tool-change-notification` | 启用工具变更通知 | `true` |
| `expose-mcp-client-tools` | 是否将下游 MCP 工具（由 MCP 客户端提供）重新公开为此 MCP 服务器中的工具 | `false` |
| `tool-response-mime-type` | 每个工具名称对应的响应 MIME 类型 | `-` |
| `request-timeout` | 请求超时时长 | `20 seconds` |

### MCP 注解属性 {#_mcp_annotations_properties}

MCP 服务器注解提供了一种声明式方式，使用 Java 注解实现 MCP 服务器处理程序。

服务器 mcp-annotations 属性以前缀 `spring.ai.mcp.server.annotation-scanner` 开头：

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `enabled` | 启用/禁用 MCP 服务器注解自动扫描 | `true` |

### Streamable-HTTP 属性 {#_streamable_http_properties}

所有 streamable-HTTP 属性均以 `spring.ai.mcp.server.streamable-http` 为前缀：

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `mcp-endpoint` | 自定义 MCP 端点路径 | `/mcp` |
| `keep-alive-interval` | 连接保活间隔 | `null`（已禁用） |
| `disallow-delete` | 禁止 DELETE 操作 | `false` |

## 特性与功能 {#_features_and_capabilities}

MCP 服务器支持四种主要功能类型，可以单独启用或禁用：

- ***Tools*** - 通过 `spring.ai.mcp.server.capabilities.tool=true|false` 启用/禁用工具功能
- ***Resources*** - 通过 `spring.ai.mcp.server.capabilities.resource=true|false` 启用/禁用资源功能
- ***Prompts*** - 通过 `spring.ai.mcp.server.capabilities.prompt=true|false` 启用/禁用提示功能
- ***Completions*** - 通过 `spring.ai.mcp.server.capabilities.completion=true|false` 启用/禁用补全功能

所有功能默认均已启用。禁用某项功能将阻止服务器注册并向客户端公开对应的特性。

MCP Server Boot Starter 允许服务器向客户端公开工具、资源和提示。
它会根据服务器类型，自动将注册为 Spring Bean 的自定义功能处理程序转换为同步/异步规范：

### [Tools](https://modelcontextprotocol.io/specification/2025-03-26/server/tools) {#_toolshttpsmodelcontextprotocol_iospecification2025_03_26servertools}

允许服务器公开可供语言模型调用的工具。MCP Server Boot Starter 提供：

- 变更通知支持
- [Spring AI 工具](../tools.md)会根据服务器类型自动转换为同步/异步规范
- 通过 Spring Bean 自动定义工具规范：

```java
@Bean
public ToolCallbackProvider myTools(...) {
    List<ToolCallback> tools = ...
    return ToolCallbackProvider.from(tools);
}
```

或者使用低级 API：

```java
@Bean
public List<McpServerFeatures.SyncToolSpecification> myTools(...) {
    List<McpServerFeatures.SyncToolSpecification> tools = ...
    return tools;
}
```

自动配置会自动检测并注册来自以下来源的所有工具回调：

- 单个 `ToolCallback` Bean
- `ToolCallback` Bean 列表
- `ToolCallbackProvider` Bean

工具按名称去重，优先使用首次出现的同名工具。

::: tip
您可以通过将 `tool-callback-converter` 设置为 `false` 来禁用对所有工具回调的自动检测与注册。
:::

#### 工具上下文支持 {#_tool_context_support}

支持 [ToolContext](../tools.md#tool-context)，允许将上下文信息传递给工具调用。它在 `exchange` 键下包含一个 `McpSyncServerExchange` 实例，可通过 `McpToolUtils.getMcpExchange(toolContext)` 进行访问。请参阅此[示例](https://github.com/spring-projects/spring-ai-examples/blob/3fab8483b8deddc241b1e16b8b049616604b7767/model-context-protocol/sampling/mcp-weather-webmvc-server/src/main/java/org/springframework/ai/mcp/sample/server/WeatherService.java#L59-L126)，其中演示了 `exchange.loggingNotification(…)` 和 `exchange.createMessage(…)` 的用法。

### [Resources](https://modelcontextprotocol.io/specification/2025-03-26/server/resources/) {#_resourceshttpsmodelcontextprotocol_iospecification2025_03_26serverresources}

为服务器向客户端公开资源提供标准化方式。

- 静态和动态资源规范
- 可选的变更通知
- 支持资源模板
- 同步/异步资源规范之间的自动转换
- 通过 Spring Bean 自动定义资源规范：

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

### [Prompts](https://modelcontextprotocol.io/specification/2025-03-26/server/prompts/) {#_promptshttpsmodelcontextprotocol_iospecification2025_03_26serverprompts}

为服务器向客户端公开提示模板提供标准化方式。

- 变更通知支持
- 模板版本控制
- 同步/异步提示规范之间的自动转换
- 通过 Spring Bean 自动定义提示规范：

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

为服务器向客户端公开补全功能提供标准化方式。

- 支持同步和异步补全规范
- 通过 Spring Bean 自动注册：

```java
@Bean
public List<McpServerFeatures.SyncCompletionSpecification> myCompletions() {
    var completion = new McpServerFeatures.SyncCompletionSpecification(
        McpSchema.PromptReference.builder( "code-completion").title("Provides code completion suggestions").build(),
        (exchange, request) -> {
            // 返回补全建议的实现
            return new McpSchema.CompleteResult(List.of("python", "pytorch", "pyside"), 10, true);
        }
    );

    return List.of(completion);
}
```

### [Logging](https://modelcontextprotocol.io/specification/2025-03-26/server/utilities/logging/) {#_logginghttpsmodelcontextprotocol_iospecification2025_03_26serverutilitieslogging}

为服务器向客户端发送结构化日志消息提供标准化方式。
在工具、资源、提示或补全调用处理程序内部，可以使用提供的 `McpSyncServerExchange`/`McpAsyncServerExchange` `exchange` 对象来发送日志消息：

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

### [Progress](https://modelcontextprotocol.io/specification/2025-03-26/basic/utilities/progress) {#_progresshttpsmodelcontextprotocol_iospecification2025_03_26basicutilitiesprogress}

为服务器向客户端发送进度更新提供标准化方式。
在工具、资源、提示或补全调用处理程序内部，可以使用提供的 `McpSyncServerExchange`/`McpAsyncServerExchange` `exchange` 对象来发送进度通知：

```java
(exchange, request) -> {
        exchange.progressNotification(ProgressNotification.builder("test-progress-token", 0.25)
            .total(1.0)
            .message("tool call in progress")
            .build());
}
```

MCP 客户端可以接收进度通知并相应地更新其 UI。
为此，需要注册一个进度消费者：

```java
mcpClientSpec.progressConsumer((McpSchema.ProgressNotification progress) -> {
    // 处理进度通知
});
```

### [Root List Changes](https://modelcontextprotocol.io/specification/2025-03-26/client/roots#root-list-changes) {#_root_list_changeshttpsmodelcontextprotocol_iospecification2025_03_26clientrootsroot_list_changes}

当根发生变更时，支持 `listChanged` 的客户端会发送根变更通知。

- 支持监听根变更
- 为响应式应用程序自动转换为异步消费者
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

用于服务器验证其客户端是否仍然存活的 Ping 机制。
在工具、资源、提示或补全调用处理程序内部，可以使用提供的 `McpSyncServerExchange`/`McpAsyncServerExchange` `exchange` 对象来发送 ping 消息：

```java
(exchange, request) -> {
        exchange.ping();
}
```

### 保活 (Keep Alive) {#_keep_alive}

服务器可以选择性地定期向已连接的客户端发送 ping，以验证连接的健康状态。

默认情况下，保活机制处于禁用状态。
若要启用保活，请在配置中设置 `keep-alive-interval` 属性：

```yaml
spring:
  ai:
    mcp:
      server:
        streamable-http:
          keep-alive-interval: 30s
```

::: info
目前，对于 streamable-http 服务器，保活机制仅适用于[侦听来自服务器的消息 (SSE)](https://modelcontextprotocol.io/specification/2025-03-26/basic/transports#listening-for-messages-from-the-server) 连接。
:::

## 使用示例 {#_usage_examples}

### Streamable HTTP 服务器配置 {#_streamable_http_server_configuration}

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

### 创建带有 MCP 服务器的 Spring Boot 应用程序 {#_creating_a_spring_boot_application_with_mcp_server}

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