# MCP 实用工具

MCP 实用工具为将 Model Context Protocol 集成到 Spring AI 应用程序中提供了基础支持。
这些实用工具实现了 Spring AI 的工具系统与 MCP 服务器之间的无缝通信，同时支持同步和异步操作。
它们通常用于以编程式方式进行 MCP 客户端与服务器的配置和交互。
如需更简化的配置，建议考虑使用 boot starter。

## ToolCallback 实用工具 {#_toolcallback_utility}

### 工具回调适配器 {#_tool_callback_adapter}

将 MCP 工具适配到 Spring AI 的工具接口，同时支持同步和异步执行。

::: code-group

```java [Sync]
McpSyncClient mcpClient = // 获取 MCP 客户端
Tool mcpTool = // 获取 MCP 工具定义
ToolCallback callback = new SyncMcpToolCallback(mcpClient, mcpTool);

// 通过 Spring AI 的接口使用该工具
ToolDefinition definition = callback.getToolDefinition();
String result = callback.call("{\"param\": \"value\"}");
```

```java [Async]
McpAsyncClient mcpClient = // 获取 MCP 客户端
Tool mcpTool = // 获取 MCP 工具定义
ToolCallback callback = new AsyncMcpToolCallback(mcpClient, mcpTool);

// 通过 Spring AI 的接口使用该工具
ToolDefinition definition = callback.getToolDefinition();
String result = callback.call("{\"param\": \"value\"}");
```

:::

### 工具回调提供程序 {#_tool_callback_providers}

从 MCP 客户端中发现并提供 MCP 工具。

**同步**

```java
McpSyncClient mcpClient = // 获取 MCP 客户端
ToolCallbackProvider provider = new SyncMcpToolCallbackProvider(mcpClient);

// 获取所有可用工具
ToolCallback[] tools = provider.getToolCallbacks();
```

针对多个客户端：

```java
List<McpSyncClient> clients = // 获取客户端列表
List<ToolCallback> callbacks = SyncMcpToolCallbackProvider.syncToolCallbacks(clients);
```

针对动态选择客户端子集：

```java
@Autowired
private List<McpSyncClient> mcpSyncClients;

public ToolCallbackProvider buildProvider(Set<String> allowedServerNames) {
    // 按 server.name() 过滤。
    List<McpSyncClient> selected = mcpSyncClients.stream()
        .filter(c -> allowedServerNames.contains(c.getServerInfo().name()))
        .toList();

    return new SyncMcpToolCallbackProvider(selected);
}

```

**异步**

```java
McpAsyncClient mcpClient = // 获取 MCP 客户端
ToolCallbackProvider provider = new AsyncMcpToolCallbackProvider(mcpClient);

// 获取所有可用工具
ToolCallback[] tools = provider.getToolCallbacks();
```

针对多个客户端：

```java
List<McpAsyncClient> clients = // 获取客户端列表
Flux<ToolCallback> callbacks = AsyncMcpToolCallbackProvider.asyncToolCallbacks(clients);
```

## McpToolUtils {#_mcptoolutils}

### ToolCallback 转换为 ToolSpecification {#_toolcallbacks_to_toolspecifications}

将 Spring AI 工具回调转换为 MCP 工具规范：

**同步**

```java
List<ToolCallback> toolCallbacks = // 获取工具回调
List<SyncToolSpecifications> syncToolSpecs = McpToolUtils.toSyncToolSpecifications(toolCallbacks);
```

然后你可以使用 `McpServer.SyncSpecification` 来注册这些工具规范：

```java
McpServer.SyncSpecification syncSpec = ...
syncSpec.tools(syncToolSpecs);
```

**异步**

```java
List<ToolCallback> toolCallbacks = // 获取工具回调
List<AsyncToolSpecification> asyncToolSpecifications = McpToolUtils.toAsyncToolSpecifications(toolCallbacks);
```

然后你可以使用 `McpServer.AsyncSpecification` 来注册这些工具规范：

```java
McpServer.AsyncSpecification asyncSpec = ...
asyncSpec.tools(asyncToolSpecifications);
```

### 从 MCP 客户端获取 ToolCallback {#_mcp_clients_to_toolcallbacks}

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

## 原生镜像支持 {#_native_image_support}

`McpHints` 类为 MCP 架构（schema）类提供了 GraalVM 原生镜像提示。
在构建原生镜像时，该类会自动为 MCP 架构类注册所有必需的反射提示。