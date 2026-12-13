# MCP 工具集

MCP 工具集為將 Model Context Protocol 整合至 Spring AI 應用程式提供基礎支援。
這些工具集可在 Spring AI 的工具系統與 MCP 伺服器之間實現無縫通訊，同時支援同步與非同步操作。
它們通常用於以程式化方式進行 MCP 用戶端與伺服器的配置和互動。
若需更簡化的配置，請考慮使用 boot starter。

## ToolCallback 工具集 {#_toolcallback_utility}

### Tool Callback 轉接器 {#_tool_callback_adapter}

將 MCP 工具轉接至 Spring AI 的工具介面，並同時支援同步與非同步執行。

::: code-group

```java [Sync]
McpSyncClient mcpClient = // 取得 MCP 用戶端
Tool mcpTool = // 取得 MCP 工具定義
ToolCallback callback = new SyncMcpToolCallback(mcpClient, mcpTool);

// 透過 Spring AI 的介面使用該工具
ToolDefinition definition = callback.getToolDefinition();
String result = callback.call("{\"param\": \"value\"}");
```

```java [Async]
McpAsyncClient mcpClient = // 取得 MCP 用戶端
Tool mcpTool = // 取得 MCP 工具定義
ToolCallback callback = new AsyncMcpToolCallback(mcpClient, mcpTool);

// 透過 Spring AI 的介面使用該工具
ToolDefinition definition = callback.getToolDefinition();
String result = callback.call("{\"param\": \"value\"}");
```

:::

### Tool Callback 提供者 {#_tool_callback_providers}

從 MCP 用戶端探索並提供 MCP 工具。

**Sync**

```java
McpSyncClient mcpClient = // 取得 MCP 用戶端
ToolCallbackProvider provider = new SyncMcpToolCallbackProvider(mcpClient);

// 取得所有可用工具
ToolCallback[] tools = provider.getToolCallbacks();
```

針對多個用戶端：

```java
List<McpSyncClient> clients = // 取得用戶端清單
List<ToolCallback> callbacks = SyncMcpToolCallbackProvider.syncToolCallbacks(clients);
```

動態選取用戶端子集：

```java
@Autowired
private List<McpSyncClient> mcpSyncClients;

public ToolCallbackProvider buildProvider(Set<String> allowedServerNames) {
    // 依據 server.name() 進行篩選。
    List<McpSyncClient> selected = mcpSyncClients.stream()
        .filter(c -> allowedServerNames.contains(c.getServerInfo().name()))
        .toList();

    return new SyncMcpToolCallbackProvider(selected);
}

```

**Async**

```java
McpAsyncClient mcpClient = // 取得 MCP 用戶端
ToolCallbackProvider provider = new AsyncMcpToolCallbackProvider(mcpClient);

// 取得所有可用工具
ToolCallback[] tools = provider.getToolCallbacks();
```

針對多個用戶端：

```java
List<McpAsyncClient> clients = // 取得用戶端清單
Flux<ToolCallback> callbacks = AsyncMcpToolCallbackProvider.asyncToolCallbacks(clients);
```

## McpToolUtils {#_mcptoolutils}

### 將 ToolCallback 轉換為 ToolSpecification {#_toolcallbacks_to_toolspecifications}

將 Spring AI 工具回呼轉換為 MCP 工具規格：

**Sync**

```java
List<ToolCallback> toolCallbacks = // 取得工具回呼
List<SyncToolSpecifications> syncToolSpecs = McpToolUtils.toSyncToolSpecifications(toolCallbacks);
```

接著你可以使用 `McpServer.SyncSpecification` 來註冊工具規格：

```java
McpServer.SyncSpecification syncSpec = ...
syncSpec.tools(syncToolSpecs);
```

**Async**

```java
List<ToolCallback> toolCallbacks = // 取得工具回呼
List<AsyncToolSpecification> asyncToolSpecifications = McpToolUtils.toAsyncToolSpecifications(toolCallbacks);
```

接著你可以使用 `McpServer.AsyncSpecification` 來註冊工具規格：

```java
McpServer.AsyncSpecification asyncSpec = ...
asyncSpec.tools(asyncToolSpecifications);
```

### 將 MCP 用戶端轉換為 ToolCallback {#_mcp_clients_to_toolcallbacks}

從 MCP 用戶端取得工具回呼

::: code-group

```java [Sync]
List<McpSyncClient> syncClients = // 取得同步用戶端
List<ToolCallback> syncCallbacks = McpToolUtils.getToolCallbacksFromSyncClients(syncClients);
```

```java [Async]
List<McpAsyncClient> asyncClients = // 取得非同步用戶端
List<ToolCallback> asyncCallbacks = McpToolUtils.getToolCallbacksFromAsyncClients(asyncClients);
```

:::

## Native Image 支援 {#_native_image_support}

`McpHints` 類別為 MCP 架構類別提供 GraalVM Native Image 提示。
此類別會在組建 Native Image 時，自動為 MCP 架構類別註冊所有必要的反射提示。