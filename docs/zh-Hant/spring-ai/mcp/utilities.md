# MCP 工具

MCP 工具為 Model Context Protocol 與 Spring AI 應用程式的整合提供基礎支援。
這些工具讓 Spring AI 的工具系統與 MCP 伺服器之間能夠順暢通訊，並同時支援同步與非同步操作。
它們通常用於以程式化方式配置和互動 MCP 用戶端與伺服器。
若需要更簡化的配置方式，請考慮使用 boot starter。

## ToolCallback 工具 {#_toolcallback_utility}

### Tool Callback 配接器 {#_tool_callback_adapter}

將 MCP 工具配接至 Spring AI 的工具介面，並支援同步與非同步執行。

::: code-group

```java [Sync]
McpSyncClient mcpClient = // 取得 MCP 用戶端
Tool mcpTool = // 取得 MCP 工具定義
ToolCallback callback = SyncMcpToolCallback.builder()
    .mcpClient(mcpClient)
    .tool(mcpTool)
    .build();

// 透過 Spring AI 的介面使用該工具
ToolDefinition definition = callback.getToolDefinition();
String result = callback.call("{\"param\": \"value\"}");
```

```java [Async]
McpAsyncClient mcpClient = // 取得 MCP 用戶端
Tool mcpTool = // 取得 MCP 工具定義
ToolCallback callback = AsyncMcpToolCallback.builder()
    .mcpClient(mcpClient)
    .tool(mcpTool)
    .build();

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
ToolCallbackProvider provider = SyncMcpToolCallbackProvider.builder()
    .mcpClients(mcpClient)
    .build();

// 取得所有可用的工具
ToolCallback[] tools = provider.getToolCallbacks();
```

針對多個用戶端：

```java
List<McpSyncClient> clients = // 取得用戶端清單
List<ToolCallback> callbacks = SyncMcpToolCallbackProvider.syncToolCallbacks(clients);
```

針對動態選取部分用戶端：

```java
@Autowired
private List<McpSyncClient> mcpSyncClients;

public ToolCallbackProvider buildProvider(Set<String> allowedServerNames) {
    // 依 server.name() 進行篩選。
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
McpAsyncClient mcpClient = // 取得 MCP 用戶端
ToolCallbackProvider provider = AsyncMcpToolCallbackProvider.builder()
    .mcpClients(mcpClient)
    .build();

// 取得所有可用的工具
ToolCallback[] tools = provider.getToolCallbacks();
```

針對多個用戶端：

```java
List<McpAsyncClient> clients = // 取得用戶端清單
Flux<ToolCallback> callbacks = AsyncMcpToolCallbackProvider.asyncToolCallbacks(clients);
```

## McpToolUtils {#_mcptoolutils}

### 將 ToolCallbacks 轉換為 ToolSpecifications {#_toolcallbacks_to_toolspecifications}

將 Spring AI 工具回呼轉換為 MCP 工具規格：

**Sync**

```java
List<ToolCallback> toolCallbacks = // 取得工具回呼
List<McpServerFeatures.SyncToolSpecification> syncToolSpecs = McpToolUtils.toSyncToolSpecification(toolCallbacks);
```

接著你可以使用 `McpServer.SyncSpecification` 來註冊工具規格：

```java
McpServer.SyncSpecification<?> syncSpec = ...
syncSpec.tools(syncToolSpecs);
```

**Async**

```java
List<ToolCallback> toolCallbacks = // 取得工具回呼
List<McpServerFeatures.AsyncToolSpecification> asyncToolSpecifications = McpToolUtils.toAsyncToolSpecifications(toolCallbacks);
```

接著你可以使用 `McpServer.AsyncSpecification` 來註冊工具規格：

```java
McpServer.AsyncSpecification<?> asyncSpec = ...
asyncSpec.tools(asyncToolSpecifications);
```

### 將 MCP 用戶端轉換為 ToolCallbacks {#_mcp_clients_to_toolcallbacks}

從 MCP 用戶端取得工具回呼：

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

## McpModernToolUtils {#_mcpmoderntoolutils}

`McpModernToolUtils` 將 Spring AI 工具回呼轉換為 [MCP 2026-07-28 伺服器](./server/modern.md) 的工具。
自動配置已經會轉換 `ToolCallback` 與 `ToolCallbackProvider` bean，因此只有在你自行建置工具時才需要它，例如在執行階段將工具新增至記憶體內的工具存儲庫。

::: code-group

```java [Sync]
List<ToolCallback> toolCallbacks = // 取得工具回呼
List<McpSyncTool> tools = McpModernToolUtils.toSyncTools(toolCallbacks);

// 新增一個工具到執行中的伺服器
ToolCallback toolCallback = // 取得工具回呼
InMemorySyncToolRepository toolRepository = // 注入存儲庫 bean
toolRepository.add(McpModernToolUtils.toSyncTool(toolCallback));
```

```java [Async]
List<ToolCallback> toolCallbacks = // 取得工具回呼
List<McpAsyncTool> tools = McpModernToolUtils.toAsyncTools(toolCallbacks);
```

:::

此工具會將回呼結果作為文字內容傳回。
當 MIME 類型為圖片類型時，`toSyncTool(toolCallback, mimeType)` 與 `toAsyncTool(toolCallback, mimeType)` 會將其作為圖片內容傳回。
非同步工具會透過 `McpModernAsyncUtils.fromBlocking` 執行阻斷式回呼。

回呼會在它的 `ToolContext` 中接收當前呼叫的 `McpRequestContext`：

```java
McpRequestContext requestContext = McpModernToolUtils.getMcpRequestContext(toolContext);
```

當回呼不是由 2026-07-28 伺服器呼叫時，它會傳回 `null`。

## 原生映像 (Native Image) 支援 {#_native_image_support}

`McpHints` 類別為 MCP 架構類別提供 GraalVM Native Image 提示。
在建置 Native Image 時，此類別會自動為 MCP 架構類別註冊所有必要的反射提示。