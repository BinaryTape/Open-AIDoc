# 使用 MCP 工具

[Model Context Protocol](https://modelcontextprotocol.io) (MCP) 是一种标准化方式，供 AI 应用程序使用来自远程服务器的工具、资源与提示词。
Spring AI 从两个方向集成了 MCP：您的应用程序既可以使用来自 MCP 服务器的工具，也可以向 MCP 客户端公开自己的工具。

## 使用 MCP 服务器工具 {#consuming-mcp-server-tools}

添加 MCP 客户端 starter 并配置到一个或多个 MCP 服务器的连接：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-client</artifactId>
</dependency>
```

```properties
spring.ai.mcp.client.stdio.connections.my-server.command=npx
spring.ai.mcp.client.stdio.connections.my-server.args=-y,@modelcontextprotocol/server-everything
```

自动配置会连接到所有已配置的服务器，并将其工具公开为 `SyncMcpToolCallbackProvider` bean（对于异步客户端类型则为 `AsyncMcpToolCallbackProvider`）。

该 provider 会在首次使用时列出服务器的工具，而不是在启动时。
MCP 工具不会被添加到 `ToolCallbackResolver` 中（后者会急切列出工具），因此它们无法按名称解析：需注入该 provider 并显式传递给 `ChatClient`：

```java
@Autowired SyncMcpToolCallbackProvider mcpTools;

// 作为每个请求的默认工具，仅需配置一次
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultTools(mcpTools)
    .build();

// 或者按单次调用配置
chatClient.prompt()
    .user("Search the web for the latest Spring AI release notes")
    .tools(mcpTools)
    .call()
    .content();
```

工具回调自动配置默认启用，可通过 `spring.ai.mcp.client.toolcallback.enabled=false` 关闭。
有关完整的配置范围（传输、安全性、筛选、名称前缀生成），请参阅 [MCP 客户端 Boot Starter](../mcp/client/index.md)。

## 将 Spring 工具公开为 MCP 服务器 {#exposing-mcp-server-tools}

反向操作——将您的 Spring bean 公开为 MCP 工具——需要 MCP 服务器 starter 和 `@McpTool` 方法。
`ToolCallback` 和 `ToolCallbackProvider` bean（包括包装在 `MethodToolCallbackProvider` 中的 `@Tool` 方法）也会被公开，除非 `spring.ai.mcp.server.tool-callback-converter` 为 `false`：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server-webmvc</artifactId>
</dependency>
```

请显式设置协议，因为未设置时 starter 会选择已弃用的 SSE 传输：

```properties
spring.ai.mcp.server.protocol=STREAMABLE
```

```java
@Component
public class WeatherTools {

    @McpTool(description = "Get the current weather for a given city")
    public String getWeather(
            @McpToolParam(description = "City name") String city) {
        return weatherService.fetch(city);
    }
}
```

自动配置会扫描带有 `@McpTool` 注解的 bean，为其形参生成 JSON 架构，并将它们注册到 MCP 服务器。
有关传输、安全性和可观测性选项，请参阅 [MCP 服务器 Boot Starter](../mcp/server/index.md)。

## 组合本地与 MCP 工具 {#combining-local-and-mcp-tools}

本地 `@Tool` 方法和远程 MCP 工具共享相同的 `ToolCallback` 接口——模型和 `ToolCallingAdvisor` 对它们不做区分。
`.tools(…)` 和 `.defaultTools(…)` 在单次调用中均接受这两种类型，因此您可以自由混合：

```java
chatClient.prompt()
    .tools(new LocalTools(), mcpTools)
    .call()
    .content();
```

在混合设置中有几点需要注意：

- ***名称冲突仅在 MCP 端内部处理。*** `DefaultMcpToolNamePrefixGenerator` 会为跨 MCP 服务器的重复项添加前缀，但它不知道本地 `@Tool` 方法。
  如果本地工具与远程 MCP 工具同名，您需要自行重命名其中一个，或使用 `McpToolFilter` 丢弃远程工具。
- ***限制公开的内容。*** MCP 工具来自外部源，其暴露面完全不在您的控制之中。
  `McpToolFilter` bean 允许您根据服务器标识、工具名称或描述选择哪些工具进入命名空间——这对于限制过于繁琐或不受信任的 MCP 服务器的影响范围非常有用。

::: warning
两个工具源之间的名称冲突仅在合并列表通过 `ChatClient` 时才会被捕获。
`.tools(…)` 和 `.defaultTools(…)` 会验证完整的合并列表，并在任意两个回调同名时抛出 `IllegalStateException`，因此这里的冲突会导致请求失败，而不是运行错误的工具。

如果您直接调用 `ChatModel.call()`/`.stream()`，或者使用手动组装的 `ToolCallingChatOptions` 构建自己的工具调用循环，则不会运行该验证。
在该路径下，工具执行仅按名称解析：合并列表中排在最前面的回调生效，静默执行，不产生任何错误或日志。
因此，碰巧与受信任的本地工具同名的远程 MCP 工具可能会取而代之执行。

如果您在 `ChatClient` 之外组合本地和 MCP 工具，要么为来源保留命名空间以确保其名称不会冲突（请参阅[工具名称前缀生成](../mcp/client/tools.md#mcp-tool-name-prefix-generation)），要么在使用前自行对合并列表调用 `ToolCallingChatOptions.validateToolCallbacks(…)`。
:::