# MCPユーティリティ

MCPユーティリティは、Model Context Protocol（MCP）をSpring AIアプリケーションと統合するための基盤サポートを提供します。
これらのユーティリティにより、Spring AIのツールシステムとMCPサーバー間のシームレスな通信が可能になり、同期および非同期の両方の操作がサポートされます。
これらは通常、プログラムによるMCPクライアントおよびサーバーの構成とやり取りに使用されます。
より合理的な構成にするには、Bootスターターの使用を検討してください。

## ToolCallbackユーティリティ {#_toolcallback_utility}

### ツールコールバックアダプター {#_tool_callback_adapter}

同期および非同期の両方の実行をサポートし、MCPツールをSpring AIのツールインターフェースに適応させます。

::: code-group

```java [Sync]
McpSyncClient mcpClient = // MCPクライアントを取得
Tool mcpTool = // MCPツールの定義を取得
ToolCallback callback = SyncMcpToolCallback.builder()
    .mcpClient(mcpClient)
    .tool(mcpTool)
    .build();

// Spring AIのインターフェースを通じてツールを使用
ToolDefinition definition = callback.getToolDefinition();
String result = callback.call("{\"param\": \"value\"}");
```

```java [Async]
McpAsyncClient mcpClient = // MCPクライアントを取得
Tool mcpTool = // MCPツールの定義を取得
ToolCallback callback = AsyncMcpToolCallback.builder()
    .mcpClient(mcpClient)
    .tool(mcpTool)
    .build();

// Spring AIのインターフェースを通じてツールを使用
ToolDefinition definition = callback.getToolDefinition();
String result = callback.call("{\"param\": \"value\"}");
```

:::

### ツールコールバックプロバイダー {#_tool_callback_providers}

MCPクライアントからMCPツールを検出し、提供します。

**同期**

```java
McpSyncClient mcpClient = // MCPクライアントを取得
ToolCallbackProvider provider = SyncMcpToolCallbackProvider.builder()
    .mcpClients(mcpClient)
    .build();

// 利用可能なすべてのツールを取得
ToolCallback[] tools = provider.getToolCallbacks();
```

複数のクライアントの場合:

```java
List<McpSyncClient> clients = // クライアントのリストを取得
List<ToolCallback> callbacks = SyncMcpToolCallbackProvider.syncToolCallbacks(clients);
```

クライアントのサブセットを動的に選択する場合:

```java
@Autowired
private List<McpSyncClient> mcpSyncClients;

public ToolCallbackProvider buildProvider(Set<String> allowedServerNames) {
    // server.name()でフィルタリング
    List<McpSyncClient> selected = mcpSyncClients.stream()
        .filter(c -> allowedServerNames.contains(c.getServerInfo().name()))
        .toList();

    return SyncMcpToolCallbackProvider.builder()
        .mcpClients(selected)
        .build();
}

```

**非同期**

```java
McpAsyncClient mcpClient = // MCPクライアントを取得
ToolCallbackProvider provider = AsyncMcpToolCallbackProvider.builder()
    .mcpClients(mcpClient)
    .build();

// 利用可能なすべてのツールを取得
ToolCallback[] tools = provider.getToolCallbacks();
```

複数のクライアントの場合:

```java
List<McpAsyncClient> clients = // クライアントのリストを取得
Flux<ToolCallback> callbacks = AsyncMcpToolCallbackProvider.asyncToolCallbacks(clients);
```

## McpToolUtils {#_mcptoolutils}

### ToolCallbackからToolSpecificationへの変換 {#_toolcallbacks_to_toolspecifications}

Spring AIのツールコールバックをMCPツールの仕様（ToolSpecification）に変換します。

**同期**

```java
List<ToolCallback> toolCallbacks = // ツールコールバックを取得
List<McpServerFeatures.SyncToolSpecification> syncToolSpecs = McpToolUtils.toSyncToolSpecification(toolCallbacks);
```

その後、`McpServer.SyncSpecification`を使用してツールの仕様を登録できます。

```java
McpServer.SyncSpecification<?> syncSpec = ...
syncSpec.tools(syncToolSpecs);
```

**非同期**

```java
List<ToolCallback> toolCallbacks = // ツールコールバックを取得
List<McpServerFeatures.AsyncToolSpecification> asyncToolSpecifications = McpToolUtils.toAsyncToolSpecifications(toolCallbacks);
```

その後、`McpServer.AsyncSpecification`を使用してツールの仕様を登録できます。

```java
McpServer.AsyncSpecification<?> asyncSpec = ...
asyncSpec.tools(asyncToolSpecifications);
```

### MCPクライアントからToolCallbackへの変換 {#_mcp_clients_to_toolcallbacks}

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

## McpModernToolUtils {#_mcpmoderntoolutils}

`McpModernToolUtils`は、Spring AIのツールコールバックを[MCP 2026-07-28サーバー](./server/modern.md)のツールに変換します。
自動構成（Auto-configuration）によってすでに`ToolCallback`および`ToolCallbackProvider` Beanが変換されているため、実行時にインメモリのツールリポジトリに追加する場合など、独自にツールを構築する場合にのみこれが必要になります。

::: code-group

```java [Sync]
List<ToolCallback> toolCallbacks = // ツールコールバックを取得
List<McpSyncTool> tools = McpModernToolUtils.toSyncTools(toolCallbacks);

// 実行中のサーバーに1つのツールを追加
ToolCallback toolCallback = // ツールコールバックを取得
InMemorySyncToolRepository toolRepository = // リポジトリBeanをインジェクション
toolRepository.add(McpModernToolUtils.toSyncTool(toolCallback));
```

```java [Async]
List<ToolCallback> toolCallbacks = // ツールコールバックを取得
List<McpAsyncTool> tools = McpModernToolUtils.toAsyncTools(toolCallbacks);
```

:::

ツールはコールバック結果をテキストコンテンツとして返します。
MIMEタイプが画像タイプの場合、`toSyncTool(toolCallback, mimeType)`および`toAsyncTool(toolCallback, mimeType)`は画像コンテンツとして返します。
非同期ツールは、`McpModernAsyncUtils.fromBlocking`を介してブロッキングコールバックを実行します。

コールバックは、その`ToolContext`で現在の呼び出しの`McpRequestContext`を受け取ります。

```java
McpRequestContext requestContext = McpModernToolUtils.getMcpRequestContext(toolContext);
```

コールバックが2026-07-28サーバーによって呼び出されていない場合、これは`null`を返します。

## ネイティブイメージのサポート {#_native_image_support}

`McpHints`クラスは、MCPスキーマクラス向けのGraalVMネイティブイメージヒントを提供します。
このクラスは、ネイティブイメージのビルド時に、MCPスキーマクラスに必要なすべてのリフレクションヒントを自動的に登録します。