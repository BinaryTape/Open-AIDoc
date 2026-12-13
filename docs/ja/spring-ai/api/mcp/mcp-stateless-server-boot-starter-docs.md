# ステートレス Streamable-HTTP MCP サーバー

## ステートレス Streamable-HTTP MCP サーバー {#_stateless_streamable_http_mcp_servers}

ステートレス Streamable-HTTP MCP サーバーは、リクエスト間でセッション状態を保持しない、シンプルなデプロイ向けに設計されています。
これらのサーバーは、マイクロサービスアーキテクチャやクラウドネイティブなデプロイに最適です。

::: tip
`spring.ai.mcp.server.protocol=STATELESS` プロパティを設定してください。
:::

::: tip
ステートレスサーバーへの接続には、[Streamable-HTTP クライアント](./mcp-client-boot-starter-docs.md#_streamable_http_transport_properties) を使用してください。
:::

::: info
ステートレスサーバーは、MCP クライアントへのメッセージリクエスト（エリシテーション、サンプリング、ping など）をサポートしていません。
:::

### ステートレス WebMVC サーバー {#_stateless_webmvc_server}

`spring-ai-starter-mcp-server-webmvc` の依存関係を使用します:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server-webmvc</artifactId>
</dependency>
```

そして、`spring.ai.mcp.server.protocol` プロパティを `STATELESS` に設定します。

```text
spring.ai.mcp.server.protocol=STATELESS
```

- Spring MVC トランスポートによるステートレス動作
- セッション状態の管理なし
- シンプルなデプロイモデル
- クラウドネイティブ環境向けに最適化

### ステートレス WebFlux サーバー {#_stateless_webflux_server}

`spring-ai-starter-mcp-server-webflux` の依存関係を使用します:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server-webflux</artifactId>
</dependency>
```

そして、`spring.ai.mcp.server.protocol` プロパティを `STATELESS` に設定します。

- WebFlux トランスポートによるリアクティブなステートレス動作
- セッション状態の管理なし
- ノンブロッキングなリクエスト処理
- 高スループットなシナリオ向けに最適化

## 設定プロパティ {#_configuration_properties}

### 共通プロパティ {#_common_properties}

すべての共通プロパティにはプレフィックス `spring.ai.mcp.server` が付きます:

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `enabled` | ステートレス MCP サーバーの有効化/無効化 | `true` |
| `protocol` | MCP サーバープロトコル | ステートレスサーバーを有効にするには `STATELESS` を設定する必要があります |
| `tool-callback-converter` | Spring AI ToolCallback から MCP Tool 仕様への変換の有効化/無効化 | `true` |
| `name` | 識別用のサーバー名 | `mcp-server` |
| `version` | サーバーのバージョン | `1.0.0` |
| `instructions` | クライアント対話用のオプションの指示 (instructions) | `null` |
| `type` | サーバータイプ (SYNC/ASYNC) | `SYNC` |
| `capabilities.resource` | リソース機能 (capabilities) の有効化/無効化 | `true` |
| `capabilities.tool` | ツール機能 (capabilities) の有効化/無効化 | `true` |
| `capabilities.prompt` | プロンプト機能 (capabilities) の有効化/無効化 | `true` |
| `capabilities.completion` | 補完機能 (capabilities) の有効化/無効化 | `true` |
| `expose-mcp-client-tools` | ダウンストリームの MCP ツール (MCP クライアントから提供) をこの MCP サーバーのツールとして再公開するかどうか | `false` |
| `tool-response-mime-type` | ツール名ごとのレスポンス MIME タイプ | `-` |
| `request-timeout` | リクエストのタイムアウト時間 | `20 seconds` |

### MCP アノテーションプロパティ {#_mcp_annotations_properties}

MCP Server アノテーションは、Java アノテーションを使用して宣言的な方法で MCP サーバーハンドラーを実装できるようにします。

サーバーの mcp-annotations プロパティにはプレフィックス `spring.ai.mcp.server.annotation-scanner` が付きます:

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `enabled` | MCP サーバーアノテーションの自動スキャンの有効化/無効化 | `true` |

### ステートレス接続プロパティ {#_stateless_connection_properties}

すべての接続プロパティにはプレフィックス `spring.ai.mcp.server.stateless` が付きます:

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `mcp-endpoint` | カスタム MCP エンドポイントパス | `/mcp` |
| `disallow-delete` | DELETE 操作の禁止 | `false` |

## 機能とケイパビリティ {#_features_and_capabilities}

MCP Server Boot Starter を使用すると、サーバーはツール、リソース、プロンプトをクライアントに公開できます。
Spring Bean として登録されたカスタム機能ハンドラーは、サーバータイプに基づいて自動的に同期/非同期の仕様に変換されます:

### [Tools](https://modelcontextprotocol.io/specification/2025-03-26/server/tools) {#_toolshttpsmodelcontextprotocol_iospecification2025_03_26servertools}

言語モデルから呼び出せるツールをサーバーが公開できるようにします。MCP Server Boot Starter は以下を提供します:

- 変更通知のサポート
- [Spring AI Tools](../tools.md) は、サーバータイプに基づいて自動的に同期/非同期の仕様に変換されます
- Spring Bean を介したツールの自動仕様定義:

```java
@Bean
public ToolCallbackProvider myTools(...) {
    List<ToolCallback> tools = ...
    return ToolCallbackProvider.from(tools);
}
```

または低レベル API の使用:

```java
@Bean
public List<McpStatelessServerFeatures.SyncToolSpecification> myTools(...) {
    List<McpStatelessServerFeatures.SyncToolSpecification> tools = ...
    return tools;
}
```

自動設定により、以下からすべてのツールコールバックが自動的に検出および登録されます:

- 個別の `ToolCallback` Bean
- `ToolCallback` Bean のリスト
- `ToolCallbackProvider` Bean

ツールは名前によって重複排除され、各ツール名で最初に出現したものが使用されます。

::: tip
`tool-callback-converter` を `false` に設定することで、すべてのツールコールバックの自動検出と登録を無効にできます。
:::

::: info
ツールコンテキストサポート (Tool Context Support) は、ステートレスサーバーには適用されません。
:::

### [Resources](https://modelcontextprotocol.io/specification/2025-03-26/server/resources/) {#_resourceshttpsmodelcontextprotocol_iospecification2025_03_26serverresources}

サーバーがクライアントにリソースを公開するための標準化された方法を提供します。

- 静的および動的なリソース仕様
- オプションの変更通知
- リソーステンプレートのサポート
- 同期/非同期リソース仕様間の自動変換
- Spring Bean を介したリソースの自動仕様定義:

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

### [Prompts](https://modelcontextprotocol.io/specification/2025-03-26/server/prompts/) {#_promptshttpsmodelcontextprotocol_iospecification2025_03_26serverprompts}

サーバーがプロンプトテンプレートをクライアントに公開するための標準化された方法を提供します。

- 変更通知のサポート
- テンプレートのバージョニング
- 同期/非同期プロンプト仕様間の自動変換
- Spring Bean を介したプロンプトの自動仕様定義:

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

### [Completion](https://modelcontextprotocol.io/specification/2025-03-26/server/utilities/completion/) {#_completionhttpsmodelcontextprotocol_iospecification2025_03_26serverutilitiescompletion}

サーバーが補完機能をクライアントに公開するための標準化された方法を提供します。

- 同期および非同期の両方の補完仕様をサポート
- Spring Bean を介した自動登録:

```java
@Bean
public List<McpStatelessServerFeatures.SyncCompletionSpecification> myCompletions() {
    var completion = new McpStatelessServerFeatures.SyncCompletionSpecification(
        McpSchema.PromptReference.builder("code-completion").title("Provides code completion suggestions").build(),
        (exchange, request) -> {
            // 補完候補を返す実装
            return new McpSchema.CompleteResult(List.of("python", "pytorch", "pyside"), 10, true);
        }
    );

    return List.of(completion);
}
```

## 使用例 {#_usage_examples}

### ステートレスサーバーの設定 {#_stateless_server_configuration}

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

### MCP サーバーを含む Spring Boot アプリケーションの作成 {#_creating_a_spring_boot_application_with_mcp_server}

```java
@Service
public class WeatherService {

    @Tool(description = "Get weather information by city name")
    public String getWeather(String cityName) {
        // 実装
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

自動設定により、ツールコールバックが MCP ツールとして自動的に登録されます。
ToolCallback を生成する Bean は複数存在することが可能で、自動設定によってそれらがマージされます。