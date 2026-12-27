# MCP ツールの使用

[Model Context Protocol](https://modelcontextprotocol.io)（MCP）は、AI アプリケーションがリモートサーバーからツール、リソース、プロンプトを利用するための標準化された方法です。
Spring AI は両方向から MCP を統合します。アプリケーションは MCP サーバーからツールを利用することも、独自のツールを MCP クライアントに公開することもできます。

## MCP サーバーツールの利用 {#consuming-mcp-server-tools}

MCP クライアントスターターを追加し、1 つ以上の MCP サーバーへの接続を設定します。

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

自動設定（Auto-configuration）は、設定されたすべてのサーバーに接続し、そのツールを `SyncMcpToolCallbackProvider` Bean（非同期クライアントタイプの場合は `AsyncMcpToolCallbackProvider`）として公開します。

プロバイダーは起動時ではなく、最初に使用される際にサーバーのツールを一覧表示します。
MCP ツールは、即座にツールの一覧を取得する `ToolCallbackResolver` には追加されないため、名前で解決することはできません。プロバイダーをインジェクトし、`ChatClient` に明示的に渡してください。

```java
@Autowired SyncMcpToolCallbackProvider mcpTools;

// すべてのリクエストに対するデフォルトツールとして一度設定する場合
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultTools(mcpTools)
    .build();

// または呼び出しごとに設定する場合
chatClient.prompt()
    .user("Search the web for the latest Spring AI release notes")
    .tools(mcpTools)
    .call()
    .content();
```

ツールのコールバック自動設定はデフォルトで有効になっており、`spring.ai.mcp.client.toolcallback.enabled=false` で無効にできます。
トランスポート、セキュリティ、フィルタリング、名前プレフィックスの生成など、設定の全体像については [MCP Client Boot Starter](../mcp/client/index.md) を参照してください。

## Spring ツールを MCP サーバーとして公開する {#exposing-mcp-server-tools}

逆方向、つまり Spring Bean を MCP ツールとして公開するには、MCP サーバースターターと `@McpTool` メソッドを使用します。
`spring.ai.mcp.server.tool-callback-converter` が `false` に設定されていない限り、`MethodToolCallbackProvider` にラップされた `@Tool` メソッドを含む `ToolCallback` および `ToolCallbackProvider` Bean も同様に公開されます。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server-webmvc</artifactId>
</dependency>
```

プロトコルが設定されていない場合、スターターは非推奨の SSE トランスポートを選択するため、プロトコルを明示的に設定してください。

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

自動設定は `@McpTool` アノテーションが付与された Bean をスキャンし、そのパラメーターの JSON スキーマを生成して MCP サーバーに登録します。
トランスポート、セキュリティ、オブザーバビリティのオプションについては、[MCP Server Boot Starter](../mcp/server/index.md) を参照してください。

## ローカルツールと MCP ツールの組み合わせ {#combining-local-and-mcp-tools}

ローカルの `@Tool` メソッドとリモートの MCP ツールは同じ `ToolCallback` インターフェースを共有しており、モデルや `ToolCallingAdvisor` はそれらを区別しません。
`.tools(…)` および `.defaultTools(…)` は 1 回の呼び出しで両方のタイプを受け付けるため、自由に混在させることができます。

```java
chatClient.prompt()
    .tools(new LocalTools(), mcpTools)
    .call()
    .content();
```

ハイブリッド構成において注意すべき点がいくつかあります。

- ***名前の競合は MCP 側でのみ処理されます。*** `DefaultMcpToolNamePrefixGenerator` は複数の MCP サーバー間で重複する名前にプレフィックスを付加しますが、ローカルの `@Tool` メソッドについては認識しません。
  ローカルツールとリモート MCP ツールの名前が重複している場合は、いずれかの名前を手動で変更するか、`McpToolFilter` を使用してリモートツールを除外する必要があります。
- ***公開対象を制限する。*** MCP ツールは、公開される範囲を完全には制御できない外部ソースから提供されます。
  `McpToolFilter` Bean を使用すると、サーバーの識別情報、ツールの名前、または説明に基づいて名前空間に含めるツールを選択できます。これは、大量のリクエストを発生させる MCP サーバーや信頼できない MCP サーバーの影響範囲（blast radius）を制限するのに役立ちます。

::: warning
2 つのツールソース間における名前の競合は、マージされたリストが `ChatClient` を通過するときにのみ検出されます。
`.tools(…)` および `.defaultTools(…)` はマージされたリスト全体を検証し、いずれか 2 つのコールバックの名前が重複している場合に `IllegalStateException` をスローするため、ここでの競合により誤ったツールが実行される代わりにリクエストが失敗します。

手動で組み立てた `ToolCallingChatOptions` を使用して `ChatModel.call()` / `.stream()` を直接呼び出す場合や、独自のツール呼び出しループを構築する場合、この検証は実行されません。
そのパスでは、ツールの実行は名前のみで解決されます。マージされたリスト内で先にあるコールバックが、エラーやログを出力することなく暗黙的に優先されます。
そのため、信頼できるローカルツールとたまたま名前が一致したリモート MCP ツールが、その代わりに実行されてしまう可能性があります。

`ChatClient` の外部でローカルツールと MCP ツールを組み合わせる場合は、名前が競合しないようにソースに名前空間を設定するか（[Tool Name Prefix Generation](../mcp/client/tools.md#mcp-tool-name-prefix-generation) を参照）、使用前にマージされたリストに対して `ToolCallingChatOptions.validateToolCallbacks(…)` を自身で呼び出してください。
:::