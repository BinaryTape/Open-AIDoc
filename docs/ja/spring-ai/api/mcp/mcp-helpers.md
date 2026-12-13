# MCPユーティリティ

MCPユーティリティは、Model Context ProtocolをSpring AIアプリケーションと統合するための基盤サポートを提供します。
これらのユーティリティにより、Spring AIのツールシステムとMCPサーバー間のシームレスな通信が可能になり、同期および非同期の両方の操作がサポートされます。
主に、プログラミングによるMCPクライアントおよびサーバーの構成ややり取りに使用されます。
より簡素化された構成を行う場合は、Boot Starterの使用を検討してください。

## ToolCallbackユーティリティ {#_toolcallback_utility}

### ツールコールバックアダプター {#_tool_callback_adapter}

同期および非同期の両方の実行をサポートし、MCPツールをSpring AIのツールインターフェースに適応させます。

::: code-group

```java [Sync]
McpSyncClient mcpClient = // MCPクライアントを取得
Tool mcpTool = // MCPツールの定義を取得
ToolCallback callback = new SyncMcpToolCallback(mcpClient, mcpTool);

// Spring AIのインターフェース経由でツールを使用
ToolDefinition definition = callback.getToolDefinition();
String result = callback.call("{\"param\": \"value\"}");
```

```java [Async]
McpAsyncClient mcpClient = // MCPクライアントを取得
Tool mcpTool = // MCPツールの定義を取得
ToolCallback callback = new AsyncMcpToolCallback(mcpClient, mcpTool);

// Spring AIのインターフェース経由でツールを使用
ToolDefinition definition = callback.getToolDefinition();
String result = callback.call("{\"param\": \"value\"}");
```

:::

### ツールコールバックプロバイダー {#_tool_callback_providers}

MCPクライアントからMCPツールを検出し、提供します。

**Sync**

```java
McpSyncClient mcpClient = // MCPクライアントを取得
ToolCallbackProvider provider = new SyncMcpToolCallbackProvider(mcpClient);

// 利用可能なすべてのツールを取得
ToolCallback[] tools = provider.getToolCallbacks();
```

複数クライアントの場合:

```java
List<McpSyncClient> clients = // クライアントのリストを取得
List<ToolCallback> callbacks = SyncMcpToolCallbackProvider.syncToolCallbacks(clients);
```

クライアントのサブセットを動的に選択する場合:

```java
@Autowired
private List<McpSyncClient> mcpSyncClients;

public ToolCallbackProvider buildProvider(Set<String> allowedServerNames) {
    // server.name() でフィルタリング
    List<McpSyncClient> selected = mcpSyncClients.stream()
        .filter(c -> allowedServerNames.contains(c.getServerInfo().name()))
        .toList();

    return new SyncMcpToolCallbackProvider(selected);
}

```

**Async**

```java
McpAsyncClient mcpClient = // MCPクライアントを取得
ToolCallbackProvider provider = new AsyncMcpToolCallbackProvider(mcpClient);

// 利用可能なすべてのツールを取得
ToolCallback[] tools = provider.getToolCallbacks();
```

複数クライアントの場合:

```java
List<McpAsyncClient> clients = // クライアントのリストを取得
Flux<ToolCallback> callbacks = AsyncMcpToolCallbackProvider.asyncToolCallbacks(clients);
```

## McpToolUtils {#_mcptoolutils}

### ToolCallbackからToolSpecificationへの変換 {#_toolcallbacks_to_toolspecifications}

Spring AIのツールコールバックをMCPツール仕様（ToolSpecification）に変換します。

**Sync**

```java
List<ToolCallback> toolCallbacks = // ツールコールバックを取得
List<SyncToolSpecifications> syncToolSpecs = McpToolUtils.toSyncToolSpecifications(toolCallbacks);
```

その後、`McpServer.SyncSpecification` を使用してツール仕様を登録できます。

```java
McpServer.SyncSpecification syncSpec = ...
syncSpec.tools(syncToolSpecs);
```

**Async**

```java
List<ToolCallback> toolCallbacks = // ツールコールバックを取得
List<AsyncToolSpecification> asyncToolSpecifications = McpToolUtils.toAsyncToolSpecifications(toolCallbacks);
```

その後、`McpServer.AsyncSpecification` を使用してツール仕様を登録できます。

```java
McpServer.AsyncSpecification asyncSpec = ...
asyncSpec.tools(asyncToolSpecifications);
```

### MCPクライアントからToolCallbackの取得 {#_mcp_clients_to_toolcallbacks}

MCPクライアントからツールコールバックを取得します。

::: code-group

```java [Sync]
List<McpSyncClient> syncClients = // 同期クライアントを取得
List<ToolCallback> syncCallbacks = McpToolUtils.getToolCallbacksFromSyncClients(syncClients);
```

```java [Async]
List<McpAsyncClient> asyncClients = // 非同期クライアントを取得
List<ToolCallback> asyncCallbacks = McpToolUtils.getToolCallbacksFromAsyncClients(asyncClients);
```

:::

## Native Imageサポート {#_native_image_support}

`McpHints` クラスは、MCPスキーマクラス向けのGraalVM Native Imageヒントを提供します。
このクラスは、Native Imageをビルドする際に、MCPスキーマクラスに必要なすべてのリフレクションヒントを自動的に登録します。