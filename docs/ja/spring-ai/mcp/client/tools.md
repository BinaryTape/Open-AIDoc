# MCP ツールコールバック

MCP クライアントは、接続されているすべてのサーバーのツールを Spring AI の `ToolCallback` インスタンスに変換します。
このページでは、公開するツールの選択方法、命名規則、および各呼び出し時にサーバーが受け取る内容について説明します。
ツールを `ChatClient` に渡す方法については、[MCP ツールの使用](../../tools/mcp.md)を参照してください。

## ツールのフィルタリング {#_tool_filtering}

MCP Client Boot Starter は、`McpToolFilter` インターフェースを介した検出済みツールのフィルタリングをサポートしています。
これにより、MCP 接続情報やツールのプロパティなどのカスタム基準に基づいて、ツールを選択的に含めたり除外したりできます。

ツールのフィルタリングを実装するには、`McpToolFilter` インターフェースを実装する Bean を作成します。

```java
@Component
public class CustomMcpToolFilter implements McpToolFilter {

    @Override
    public boolean test(McpConnectionInfo connectionInfo, McpSchema.Tool tool) {
        // 接続情報とツールのプロパティに基づくフィルターロジック
        // ツールを含める場合は true、除外する場合は false を返す

        // 例: 特定のクライアントからのツールを除外
        if (connectionInfo.clientInfo().name().equals("restricted-client")) {
            return false;
        }

        // 例: 特定の名前を持つツールのみを含める
        if (tool.name().startsWith("allowed_")) {
            return true;
        }

        // 例: ツールの説明やその他のプロパティに基づいてフィルタリング
        if (tool.description() != null &&
            tool.description().contains("experimental")) {
            return false;
        }

        return true; // デフォルトで他のすべてのツールを含める
    }
}
```

`McpConnectionInfo` レコードからは以下にアクセスできます。

- `clientCapabilities` - MCP クライアントの機能
- `clientInfo` - MCP クライアントに関する情報（名前とバージョン）
- `initializeResult` - MCP サーバーからの初期化結果

フィルターは自動的に検出され、同期および非同期の両方の MCP ツールコールバックプロバイダーに適用されます。
カスタムフィルターが提供されていない場合は、デフォルトですべての検出されたツールが含まれます。

注意: アプリケーションコンテキスト内で定義する `McpToolFilter` Bean は 1 つだけにしてください。
複数のフィルターが必要な場合は、それらを 1 つの複合フィルター実装にまとめてください。

## ツール名プレフィックスの生成 {#mcp-tool-name-prefix-generation}

MCP Client Boot Starter は、`McpToolNamePrefixGenerator` インターフェースを通じてカスタマイズ可能なツール名プレフィックス生成をサポートしています。
この機能は、ツール名に一意のプレフィックスを追加することで、複数の MCP サーバーからツールを統合する際の命名競合を回避するのに役立ちます。

デフォルトでは、カスタムの `McpToolNamePrefixGenerator` Bean が提供されていない場合、スターターはすべての MCP クライアント接続間で一意のツール名を保証する `DefaultMcpToolNamePrefixGenerator` を使用します。
デフォルトのジェネレーターは以下のように動作します。

- 一意性を保証するために、すべての既存の接続とツール名を追跡する
- ハイフンをアンダースコアに置換し、ASCII 文字、数字、アンダースコア、または CJK 文字以外のすべての文字を削除してツール名をフォーマットする（例: `my-tool` は `my_tool` になる）
- 異なる接続間で重複するツール名が検出された場合、カウンタープレフィックスを追加する（例: `alt_1_toolName`、`alt_2_toolName`）
- スレッドセーフであり、冪等性を維持する — （クライアント、サーバー、ツール）の同じ組み合わせには常に同じ一意の名前が割り当てられる

例:
* ツール `search` の最初の出現 → `search`
* 別の接続からのツール `search` の 2 回目の出現 → `alt_1_search`
* 特殊文字を含むツール `my-special-tool` → `my_special_tool`

独自の実装を提供することで、この動作をカスタマイズできます。

```java
@Component
public class CustomToolNamePrefixGenerator implements McpToolNamePrefixGenerator {

    @Override
    public String prefixedToolName(McpConnectionInfo connectionInfo, Tool tool) {
        // プレフィックス付きツール名を生成するカスタムロジック

        // 例: サーバー名とバージョンをプレフィックスとして使用
        String serverName = connectionInfo.initializeResult().serverInfo().name();
        String serverVersion = connectionInfo.initializeResult().serverInfo().version();
        return serverName + "_v" + serverVersion.replace(".", "_") + "_" + tool.name();
    }
}
```

`McpConnectionInfo` レコードは、MCP 接続に関する包括的な情報を提供します。

- `clientCapabilities` - MCP クライアントの機能
- `clientInfo` - MCP クライアントに関する情報（名前、タイトル、バージョン）
- `initializeResult` - サーバー情報を含む、MCP サーバーからの初期化結果

### 組み込みプレフィックスジェネレーター {#_built_in_prefix_generators}

フレームワークにはいくつかの組み込みプレフィックスジェネレーターが用意されています。

- `DefaultMcpToolNamePrefixGenerator` - 重複を追跡し、必要に応じてカウンタープレフィックスを追加することで一意のツール名を保証する（カスタム Bean が提供されない場合にデフォルトで使用される）
- `McpToolNamePrefixGenerator.noPrefix()` - プレフィックスなしでツール名を返す（複数のサーバーが同じ名前のツールを提供している場合、競合が発生する可能性がある）

プレフィックスの付与を完全に無効にし、生のツール名を使用する場合（複数の MCP サーバーを使用している場合は非推奨）、プレフィックスなしのジェネレーターを Bean として登録します。

```java
@Configuration
public class McpConfiguration {

    @Bean
    public McpToolNamePrefixGenerator mcpToolNamePrefixGenerator() {
        return McpToolNamePrefixGenerator.noPrefix();
    }
}
```

プレフィックスジェネレーターは、Spring の `ObjectProvider` メカニズムを介して自動的に検出され、同期および非同期の両方の MCP ツールコールバックプロバイダーに適用されます。
カスタムのジェネレーター Bean が提供されていない場合は、`DefaultMcpToolNamePrefixGenerator` が自動的に使用されます。

::: warning
複数の MCP サーバーで `McpToolNamePrefixGenerator.noPrefix()` を使用している場合、重複するツール名が存在すると `IllegalStateException` が発生します。
デフォルトの `DefaultMcpToolNamePrefixGenerator` は、重複するツール名に一意のプレフィックスを自動的に追加することでこれを防ぎます。
:::

::: info
このジェネレーターは MCP 接続間での名前の重複排除のみを行い、ローカルの `@Tool` メソッドは認識しません。
ローカルとリモートの衝突ケース、およびどの呼び出しパスが実際にそれを防御するかについては、[ローカルツールと MCP ツールの組み合わせ](../../tools/mcp.md#combining-local-and-mcp-tools)を参照してください。
:::

## Tool Context から MCP メタデータへのコンバーター {#_tool_context_to_mcp_meta_converter}

MCP Client Boot Starter は、`ToolContextToMcpMetaConverter` インターフェースを通じて、Spring AI の [ToolContext](../../tools/reference.md#tool-context) から MCP ツール呼び出しメタデータへのカスタマイズ可能な変換をサポートしています。
この機能を使用すると、LLM が生成した呼び出し引数とともに、追加のコンテキスト情報（ユーザー ID、シークレットトークンなど）をメタデータとして渡すことができます。

例えば、長時間実行される操作の進行状況を追跡するために、ツールコンテキスト内の [MCP Progress Flow](https://modelcontextprotocol.io/specification/2025-06-18/basic/utilities/progress#progress-flow) に MCP の `progressToken` を渡すことができます。

```java
ChatModel chatModel = ...

String response = ChatClient.create(chatModel)
        .prompt("Tell me more about the customer with ID 42")
        .toolContext(Map.of("progressToken", "my-progress-token"))
        .call()
        .content();
```

デフォルトでは、カスタムコンバーター Bean が提供されていない場合、スターターは以下を行う `ToolContextToMcpMetaConverter.defaultConverter()` を使用します。

- MCP exchange キー（`McpToolUtils.TOOL_CONTEXT_MCP_EXCHANGE_KEY`）を除外する
- 値が null のエントリを除外する
- その他のすべてのコンテキストエントリをメタデータとしてそのまま渡す

独自の実装を提供することで、この動作をカスタマイズできます。

```java
@Component
public class CustomToolContextToMcpMetaConverter implements ToolContextToMcpMetaConverter {

    @Override
    public Map<String, Object> convert(ToolContext toolContext) {
        if (toolContext == null || toolContext.getContext() == null) {
            return Map.of();
        }

        // ツールコンテキストを MCP メタデータに変換するカスタムロジック
        Map<String, Object> metadata = new HashMap<>();

        // 例: すべてのキーにカスタムプレフィックスを追加
        for (Map.Entry<String, Object> entry : toolContext.getContext().entrySet()) {
            if (entry.getValue() != null) {
                metadata.put("app_" + entry.getKey(), entry.getValue());
            }
        }

        // 例: 追加のメタデータを追加
        metadata.put("timestamp", System.currentTimeMillis());
        metadata.put("source", "spring-ai");

        return metadata;
    }
}
```

### 組み込みコンバーター {#_built_in_converters}

フレームワークには組み込みのコンバーターが用意されています。

- `ToolContextToMcpMetaConverter.defaultConverter()` - MCP exchange キーと null 値を除外する（カスタム Bean が提供されない場合にデフォルトで使用される）
- `ToolContextToMcpMetaConverter.noOp()` - 空の Map を返し、事実上コンテキストからメタデータへの変換を無効にする

コンテキストからメタデータへの変換を完全に無効にするには、次のようにします。

```java
@Configuration
public class McpConfiguration {

    @Bean
    public ToolContextToMcpMetaConverter toolContextToMcpMetaConverter() {
        return ToolContextToMcpMetaConverter.noOp();
    }
}
```

コンバーターは、Spring の `ObjectProvider` メカニズムを介して自動的に検出され、同期および非同期の両方の MCP ツールコールバックに適用されます。
カスタムコンバーター Bean が提供されていない場合は、デフォルトのコンバーターが自動的に使用されます。

## MCP ToolCallback 自動構成の無効化 {#_disable_the_mcp_toolcallback_auto_configuration}

MCP ToolCallback の自動構成はデフォルトで有効になっていますが、`spring.ai.mcp.client.toolcallback.enabled=false` プロパティを使用して無効にすることができます。

無効にすると、利用可能な MCP ツールから `ToolCallbackProvider` Bean が作成されなくなります。