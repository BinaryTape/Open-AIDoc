# 无状态 Streamable-HTTP MCP 服务器

## 无状态 Streamable-HTTP MCP 服务器 {#_stateless_streamable_http_mcp_servers}

无状态 Streamable-HTTP MCP 服务器专为简化部署而设计，在请求之间不维护会话状态。
这些服务器非常适合微服务架构和云原生部署。

::: tip
将 `spring.ai.mcp.server.protocol=STATELESS` 属性进行设置
:::

::: tip
使用 [Streamable-HTTP 客户端](./mcp-client-boot-starter-docs.md#_streamable_http_transport_properties) 连接到无状态服务器。
:::

::: info
无状态服务器不支持向 MCP 客户端发送消息请求（例如：elicitation、sampling、ping）。
:::

### 无状态 WebMVC 服务器 {#_stateless_webmvc_server}

使用 `spring-ai-starter-mcp-server-webmvc` 依赖项：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server-webmvc</artifactId>
</dependency>
```

并将 `spring.ai.mcp.server.protocol` 属性设置为 `STATELESS`。

```text
spring.ai.mcp.server.protocol=STATELESS
```

- 基于 Spring MVC 传输的无状态操作
- 无会话状态管理
- 简化的部署模型
- 针对云原生环境进行了优化

### 无状态 WebFlux 服务器 {#_stateless_webflux_server}

使用 `spring-ai-starter-mcp-server-webflux` 依赖项：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server-webflux</artifactId>
</dependency>
```

并将 `spring.ai.mcp.server.protocol` 属性设置为 `STATELESS`。

- 基于 WebFlux 传输的响应式无状态操作
- 无会话状态管理
- 非阻塞请求处理
- 针对高吞吐量场景进行了优化

## 配置属性 {#_configuration_properties}

### 通用属性 {#_common_properties}

所有通用属性均以 `spring.ai.mcp.server` 为前缀：

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `enabled` | 启用/禁用无状态 MCP 服务器 | `true` |
| `protocol` | MCP 服务器协议 | 必须设置为 `STATELESS` 以启用无状态服务器 |
| `tool-callback-converter` | 启用/禁用将 Spring AI ToolCallback 转换为 MCP Tool 规范的功能 | `true` |
| `name` | 用于标识的服务器名称 | `mcp-server` |
| `version` | 服务器版本 | `1.0.0` |
| `instructions` | 用于客户端交互的可选说明 | `null` |
| `type` | 服务器类型 (SYNC/ASYNC) | `SYNC` |
| `capabilities.resource` | 启用/禁用资源功能 | `true` |
| `capabilities.tool` | 启用/禁用工具功能 | `true` |
| `capabilities.prompt` | 启用/禁用提示功能 | `true` |
| `capabilities.completion` | 启用/禁用补全功能 | `true` |
| `expose-mcp-client-tools` | 是否将下游 MCP 工具（由 MCP 客户端提供）重新暴露为此 MCP 服务器中的工具 | `false` |
| `tool-response-mime-type` | 每个工具名称的响应 MIME 类型 | `-` |
| `request-timeout` | 请求超时时长 | `20 seconds` |

### MCP 注解属性 {#_mcp_annotations_properties}

MCP 服务器注解提供了一种声明式方法，可通过 Java 注解来实现 MCP 服务器处理程序。

服务器 mcp-annotations 属性以 `spring.ai.mcp.server.annotation-scanner` 为前缀：

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `enabled` | 启用/禁用 MCP 服务器注解自动扫描 | `true` |

### 无状态连接属性 {#_stateless_connection_properties}

所有连接属性均以 `spring.ai.mcp.server.stateless` 为前缀：

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `mcp-endpoint` | 自定义 MCP 端点路径 | `/mcp` |
| `disallow-delete` | 禁止删除操作 | `false` |

## 特性与功能 {#_features_and_capabilities}

MCP Server Boot Starter 允许服务器向客户端暴露工具、资源和提示。
它会根据服务器类型，自动将注册为 Spring Bean 的自定义功能处理程序转换为同步/异步规范：

### [工具](https://modelcontextprotocol.io/specification/2025-03-26/server/tools) {#_toolshttpsmodelcontextprotocol_iospecification2025_03_26servertools}

允许服务器暴露可由语言模型调用的工具。MCP Server Boot Starter 提供：

- 变更通知支持
- [Spring AI 工具](../tools.md) 会根据服务器类型自动转换为同步/异步规范
- 通过 Spring Bean 自动指定工具规范：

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
public List<McpStatelessServerFeatures.SyncToolSpecification> myTools(...) {
    List<McpStatelessServerFeatures.SyncToolSpecification> tools = ...
    return tools;
}
```

自动配置将自动检测并注册来自以下来源的所有工具回调：

- 单个 `ToolCallback` Bean
- `ToolCallback` Bean 列表
- `ToolCallbackProvider` Bean

工具会按名称去重，使用首次出现的工具名称。

::: tip
您可以通过将 `tool-callback-converter` 设置为 `false` 来禁用对所有工具回调的自动检测和注册。
:::

::: info
工具上下文支持（Tool Context Support）不适用于无状态服务器。
:::

### [资源](https://modelcontextprotocol.io/specification/2025-03-26/server/resources/) {#_resourceshttpsmodelcontextprotocol_iospecification2025_03_26serverresources}

为服务器向客户端暴露资源提供了一种标准化方式。

- 静态与动态资源规范
- 可选的变更通知
- 支持资源模板
- 同步/异步资源规范之间的自动转换
- 通过 Spring Bean 自动指定资源规范：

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

### [提示](https://modelcontextprotocol.io/specification/2025-03-26/server/prompts/) {#_promptshttpsmodelcontextprotocol_iospecification2025_03_26serverprompts}

为服务器向客户端暴露提示模板提供了一种标准化方式。

- 变更通知支持
- 模板版本控制
- 同步/异步提示规范之间的自动转换
- 通过 Spring Bean 自动指定提示规范：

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

### [补全](https://modelcontextprotocol.io/specification/2025-03-26/server/utilities/completion/) {#_completionhttpsmodelcontextprotocol_iospecification2025_03_26serverutilitiescompletion}

为服务器向客户端暴露补全功能提供了一种标准化方式。

- 支持同步与异步补全规范
- 通过 Spring Bean 自动注册：

```java
@Bean
public List<McpStatelessServerFeatures.SyncCompletionSpecification> myCompletions() {
    var completion = new McpStatelessServerFeatures.SyncCompletionSpecification(
        McpSchema.PromptReference.builder("code-completion").title("Provides code completion suggestions").build(),
        (exchange, request) -> {
            // 返回补全建议的实现
            return new McpSchema.CompleteResult(List.of("python", "pytorch", "pyside"), 10, true);
        }
    );

    return List.of(completion);
}
```

## 使用示例 {#_usage_examples}

### 无状态服务器配置 {#_stateless_server_configuration}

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

### 创建带有 MCP 服务器的 Spring Boot 应用程序 {#_creating_a_spring_boot_application_with_mcp_server}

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

自动配置将自动把工具回调注册为 MCP 工具。
您可以拥有多个生成 ToolCallback 的 Bean，自动配置会将它们合并。