# MCP 实用工具

MCP 实用工具为将 Model Context Protocol 与 Spring AI 应用程序集成提供了基础支持。
这些实用工具支持 Spring AI 的工具系统与 MCP 服务器之间的无缝通信，同时支持同步与异步操作。
它们通常用于以编程式方式进行 MCP 客户端与服务器的配置和交互。
若需更简化的配置，可考虑使用 boot starter。

## ToolCallback 实用工具 {#_toolcallback_utility}

### 工具回调适配器 {#_tool_callback_adapter}

将 MCP 工具适配到 Spring AI 的工具接口，同时支持同步和异步执行。

::: code-group

```java [Sync]
McpSyncClient mcpClient = // 获取 MCP 客户端
Tool mcpTool = // 获取 MCP 工具定义
ToolCallback callback = SyncMcpToolCallback.builder()
    .mcpClient(mcpClient)
    .tool(mcpTool)
    .build();

// 通过 Spring AI 接口使用该工具
ToolDefinition definition = callback.getToolDefinition();
String result = callback.call("{\"param\": \"value\"}");
```

```java [Async]
McpAsyncClient mcpClient = // 获取 MCP 客户端
Tool mcpTool = // 获取 MCP 工具定义
ToolCallback callback = AsyncMcpToolCallback.builder()
    .mcpClient(mcpClient)
    .tool(mcpTool)
    .build();

// 通过 Spring AI 接口使用该工具
ToolDefinition definition = callback.getToolDefinition();
String result = callback.call("{\"param\": \"value\"}");
```

:::

### 工具回调提供程序 {#_tool_callback_providers}

从 MCP 客户端发现并提供 MCP 工具。

**Sync**

```java
McpSyncClient mcpClient = // 获取 MCP 客户端
ToolCallbackProvider provider = SyncMcpToolCallbackProvider.builder()
    .mcpClients(mcpClient)
    .build();

// 获取所有可用工具
ToolCallback[] tools = provider.getToolCallbacks();
```

对于多个客户端：

```java
List<McpSyncClient> clients = // 获取客户端列表
List<ToolCallback> callbacks = SyncMcpToolCallbackProvider.syncToolCallbacks(clients);
```

用于动态选择客户端子集：

```java
@Autowired
private List<McpSyncClient> mcpSyncClients;

public ToolCallbackProvider buildProvider(Set<String> allowedServerNames) {
    // 按 server.name() 进行过滤。
    List<McpSyncClient> selected = mcpSyncClients.stream()
        .filter(c -> allowedServerNames.contains(c.getServerInfo().name()))
        .toList();

    return SyncMcpToolCallbackProvider.builder()
        .mcpClients(selected)
        .build();
}

```

**Async**

```java
McpAsyncClient mcpClient = // 获取 MCP 客户端
ToolCallbackProvider provider = AsyncMcpToolCallbackProvider.builder()
    .mcpClients(mcpClient)
    .build();

// 获取所有可用工具
ToolCallback[] tools = provider.getToolCallbacks();
```

对于多个客户端：

```java
List<McpAsyncClient> clients = // 获取客户端列表
Flux<ToolCallback> callbacks = AsyncMcpToolCallbackProvider.asyncToolCallbacks(clients);
```

## McpToolUtils {#_mcptoolutils}

### ToolCallback 转换为 ToolSpecification {#_toolcallbacks_to_toolspecifications}

将 Spring AI 工具回调转换为 MCP 工具规范：

**Sync**

```java
List<ToolCallback> toolCallbacks = // 获取工具回调
List<McpServerFeatures.SyncToolSpecification> syncToolSpecs = McpToolUtils.toSyncToolSpecification(toolCallbacks);
```

然后你可以使用 `McpServer.SyncSpecification` 注册这些工具规范：

```java
McpServer.SyncSpecification<?> syncSpec = ...
syncSpec.tools(syncToolSpecs);
```

**Async**

```java
List<ToolCallback> toolCallbacks = // 获取工具回调
List<McpServerFeatures.AsyncToolSpecification> asyncToolSpecifications = McpToolUtils.toAsyncToolSpecifications(toolCallbacks);
```

然后你可以使用 `McpServer.AsyncSpecification` 注册这些工具规范：

```java
McpServer.AsyncSpecification<?> asyncSpec = ...
asyncSpec.tools(asyncToolSpecifications);
```

### MCP 客户端转换为 ToolCallback {#_mcp_clients_to_toolcallbacks}

从 MCP 客户端获取工具回调

::: code-group

```java [Sync]
List<McpSyncClient> syncClients = // 获取同步客户端
List<ToolCallback> syncCallbacks = McpToolUtils.getToolCallbacksFromSyncClients(syncClients);
```

```java [Async]
List<McpAsyncClient> asyncClients = // 获取异步客户端
List<ToolCallback> asyncCallbacks = McpToolUtils.getToolCallbacksFromAsyncClients(asyncClients);
```

:::

## McpModernToolUtils {#_mcpmoderntoolutils}

`McpModernToolUtils` 将 Spring AI 工具回调转换为 [MCP 2026-07-28 服务器](./server/modern.md)的工具。
自动配置已经转换了 `ToolCallback` 和 `ToolCallbackProvider` bean，因此只有在你自行构建工具（例如在运行时将其添加到内存工具仓库中）时才需要它。

::: code-group

```java [Sync]
List<ToolCallback> toolCallbacks = // 获取工具回调
List<McpSyncTool> tools = McpModernToolUtils.toSyncTools(toolCallbacks);

// 向正在运行的服务器添加一个工具
ToolCallback toolCallback = // 获取一个工具回调
InMemorySyncToolRepository toolRepository = // 注入仓库 bean
toolRepository.add(McpModernToolUtils.toSyncTool(toolCallback));
```

```java [Async]
List<ToolCallback> toolCallbacks = // 获取工具回调
List<McpAsyncTool> tools = McpModernToolUtils.toAsyncTools(toolCallbacks);
```

:::

该工具将回调结果作为文本内容返回。
当 MIME 类型为图像类型时，`toSyncTool(toolCallback, mimeType)` 和 `toAsyncTool(toolCallback, mimeType)` 会将其作为图像内容返回。
异步工具通过 `McpModernAsyncUtils.fromBlocking` 运行阻塞式回调。

回调在其 `ToolContext` 中接收当前调用的 `McpRequestContext`：

```java
McpRequestContext requestContext = McpModernToolUtils.getMcpRequestContext(toolContext);
```

当回调不是由 2026-07-28 服务器调用时，它返回 `null`。

## 原生映像支持 {#_native_image_support}

`McpHints` 类为 MCP 架构类提供 GraalVM 原生映像（Native Image）提示。
该类在构建原生映像时会自动为 MCP 架构类注册所有必需的反射提示。