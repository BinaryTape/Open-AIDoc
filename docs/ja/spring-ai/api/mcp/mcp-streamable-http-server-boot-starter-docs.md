# Streamable-HTTP MCP サーバー

## Streamable-HTTP MCP サーバー {#_streamable_http_mcp_servers}

[Streamable HTTP トランスポート](https://modelcontextprotocol.io/specification/2025-06-18/basic/transports#streamable-http)を使用すると、MCP サーバーは HTTP POST および GET リクエストを使用して複数のクライアント接続を処理できる独立したプロセスとして動作し、オプションで複数のサーバーメッセージ向けに Server-Sent Events（SSE）ストリーミングを利用できます。これは従来の SSE トランスポートを置き換えるものです。

仕様バージョン [2025-03-26](https://modelcontextprotocol.io/specification/2025-03-26) で導入されたこれらのサーバーは、ツール、リソース、またはプロンプトの動的な変更をクライアントに通知する必要があるアプリケーションに最適です。

::: tip
`spring.ai.mcp.server.protocol=STREAMABLE` プロパティを設定してください。
:::

::: tip
Streamable-HTTP サーバーに接続するには、[Streamable-HTTP クライアント](./mcp-client-boot-starter-docs.md#_streamable_http_transport_properties)を使用してください。
:::

### Streamable-HTTP WebMVC サーバー {#_streamable_http_webmvc_server}

`spring-ai-starter-mcp-server-webmvc` 依存関係を使用します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server-webmvc</artifactId>
</dependency>
```

そして、`spring.ai.mcp.server.protocol` プロパティを `STREAMABLE` に設定します。

- Spring MVC Streamable トランスポートによる完全な MCP サーバー機能
- ツール（tools）、リソース（resources）、プロンプト（prompts）、補完（completion）、ロギング（logging）、進捗通知（progression）、ping、ルート変更（root-changes）の各ケイパビリティのサポート
- 永続的な接続管理

### Streamable-HTTP WebFlux サーバー {#_streamable_http_webflux_server}

`spring-ai-starter-mcp-server-webflux` 依存関係を使用します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server-webflux</artifactId>
</dependency>
```

そして、`spring.ai.mcp.server.protocol` プロパティを `STREAMABLE` に設定します。

- WebFlux Streamable トランスポートによるリアクティブな MCP サーバー
- ツール（tools）、リソース（resources）、プロンプト（prompts）、補完（completion）、ロギング（logging）、進捗通知（progression）、ping、ルート変更（root-changes）の各ケイパビリティのサポート
- ノンブロッキングで永続的な接続管理

## 設定プロパティ {#_configuration_properties}

### 共通プロパティ {#_common_properties}

すべての共通プロパティには `spring.ai.mcp.server` プレフィックスが付きます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `enabled` | Streamable MCP サーバーの有効化/無効化 | `true` |
| `protocol` | MCP サーバープロトコル | Streamable サーバーを有効にするには `STREAMABLE` に設定する必要があります |
| `tool-callback-converter` | Spring AI の ToolCallback から MCP Tool 仕様への変換の有効化/無効化 | `true` |
| `name` | 識別用のサーバー名 | `mcp-server` |
| `version` | サーバーのバージョン | `1.0.0` |
| `instructions` | クライアントとの対話に関するオプションの指示 | `null` |
| `type` | サーバータイプ（SYNC/ASYNC） | `SYNC` |
| `capabilities.resource` | リソース機能の有効化/無効化 | `true` |
| `capabilities.tool` | ツール機能の有効化/無効化 | `true` |
| `capabilities.prompt` | プロンプト機能の有効化/無効化 | `true` |
| `capabilities.completion` | 補完機能の有効化/無効化 | `true` |
| `resource-change-notification` | リソース変更通知の有効化 | `true` |
| `prompt-change-notification` | プロンプト変更通知の有効化 | `true` |
| `tool-change-notification` | ツール変更通知の有効化 | `true` |
| `expose-mcp-client-tools` | ダウンストリームの MCP ツール（MCP クライアントによって提供）をこの MCP サーバー内のツールとして再公開するかどうか | `false` |
| `tool-response-mime-type` | ツール名ごとのレスポンス MIME タイプ | `-` |
| `request-timeout` | リクエストのタイムアウト時間 | `20 seconds` |

### MCP アノテーションプロパティ {#_mcp_annotations_properties}

MCP サーバーアノテーションは、Java アノテーションを使用して宣言的に MCP サーバーハンドラーを実装する方法を提供します。

サーバーの mcp-annotations プロパティには `spring.ai.mcp.server.annotation-scanner` プレフィックスが付きます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `enabled` | MCP サーバーアノテーションの自動スキャンの有効化/無効化 | `true` |

### Streamable-HTTP プロパティ {#_streamable_http_properties}

すべての Streamable-HTTP プロパティには `spring.ai.mcp.server.streamable-http` プレフィックスが付きます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `mcp-endpoint` | カスタム MCP エンドポイントのパス | `/mcp` |
| `keep-alive-interval` | 接続のキープアライブ間隔 | `null`（無効） |
| `disallow-delete` | 削除操作の不許可 | `false` |

## 機能とケイパビリティ {#_features_and_capabilities}

MCP サーバーは、個別に有効または無効にできる4つの主要なケイパビリティタイプをサポートしています。

- ***ツール（Tools）*** - `spring.ai.mcp.server.capabilities.tool=true|false` でツール機能を有効化/無効化
- ***リソース（Resources）*** - `spring.ai.mcp.server.capabilities.resource=true|false` でリソース機能を有効化/無効化
- ***プロンプト（Prompts）*** - `spring.ai.mcp.server.capabilities.prompt=true|false` でプロンプト機能を有効化/無効化
- ***補完（Completions）*** - `spring.ai.mcp.server.capabilities.completion=true|false` で補完機能を有効化/無効化

すべてのケイパビリティはデフォルトで有効になっています。ケイパビリティを無効にすると、サーバーはその対応する機能を登録してクライアントに公開することを防止します。

MCP Server Boot Starter を使用すると、サーバーはツール、リソース、およびプロンプトをクライアントに公開できます。
Spring Bean として登録されたカスタムケイパビリティハンドラーは、サーバータイプに基づいて自動的に同期/非同期の仕様に変換されます。

### [ツール（Tools）](https://modelcontextprotocol.io/specification/2025-03-26/server/tools) {#_toolshttpsmodelcontextprotocol_iospecification2025_03_26servertools}

言語モデルから呼び出し可能なツールをサーバーが公開できるようにします。MCP Server Boot Starter は以下を提供します。

- 変更通知のサポート
- [Spring AI ツール](../tools.md)は、サーバータイプに基づいて同期/非同期の仕様に自動変換されます
- Spring Bean による自動ツール仕様定義:

```java
@Bean
public ToolCallbackProvider myTools(...) {
    List<ToolCallback> tools = ...
    return ToolCallbackProvider.from(tools);
}
```

または低レベル API を使用する場合:

```java
@Bean
public List<McpServerFeatures.SyncToolSpecification> myTools(...) {
    List<McpServerFeatures.SyncToolSpecification> tools = ...
    return tools;
}
```

自動設定（Auto-configuration）は、以下からすべてのツールコールバックを自動的に検出して登録します。

- 個別の `ToolCallback` Bean
- `ToolCallback` Bean のリスト
- `ToolCallbackProvider` Bean

ツールは名前によって重複排除され、各ツール名で最初に出現したものが使用されます。

::: tip
`tool-callback-converter` を `false` に設定することで、すべてのツールコールバックの自動検出と登録を無効にすることができます。
:::

#### ツールコンテキストのサポート {#_tool_context_support}

[ToolContext](../tools.md#tool-context) がサポートされており、コンテキスト情報をツール呼び出しに渡すことができます。これには `exchange` キー配下に `McpSyncServerExchange` インスタンスが含まれており、`McpToolUtils.getMcpExchange(toolContext)` 経由でアクセスできます。`exchange.loggingNotification(…)` および `exchange.createMessage(…)` の使用例を示す[こちらのサンプル](https://github.com/spring-projects/spring-ai-examples/blob/3fab8483b8deddc241b1e16b8b049616604b7767/model-context-protocol/sampling/mcp-weather-webmvc-server/src/main/java/org/springframework/ai/mcp/sample/server/WeatherService.java#L59-L126)を参照してください。

### [リソース（Resources）](https://modelcontextprotocol.io/specification/2025-03-26/server/resources/) {#_resourceshttpsmodelcontextprotocol_iospecification2025_03_26serverresources}

サーバーがクライアントにリソースを公開するための標準化された方法を提供します。

- 静的および動的なリソース仕様
- オプションの変更通知
- リソーステンプレートのサポート
- 同期/非同期リソース仕様間の自動変換
- Spring Bean による自動リソース仕様定義:

```java
@Bean
public List<McpServerFeatures.SyncResourceSpecification> myResources(...) {
    var systemInfoResource = McpSchema.Resource.builder(...);
    var resourceSpecification = new McpServerFeatures.SyncResourceSpecification(systemInfoResource, (exchange, request) -> {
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

### [プロンプト（Prompts）](https://modelcontextprotocol.io/specification/2025-03-26/server/prompts/) {#_promptshttpsmodelcontextprotocol_iospecification2025_03_26serverprompts}

サーバーがクライアントにプロンプトテンプレートを公開するための標準化された方法を提供します。

- 変更通知のサポート
- テンプレートのバージョニング
- 同期/非同期プロンプト仕様間の自動変換
- Spring Bean による自動プロンプト仕様定義:

```java
@Bean
public List<McpServerFeatures.SyncPromptSpecification> myPrompts() {
    var prompt = McpSchema.Prompt.builder("greeting").description("A friendly greeting prompt")
        .arguments(List.of(McpSchema.PromptArgument.builder("name").title("The name to greet").required(true).build())).build();

    var promptSpecification = new McpServerFeatures.SyncPromptSpecification(prompt, (exchange, getPromptRequest) -> {
        String nameArgument = (String) getPromptRequest.arguments().get("name");
        if (nameArgument == null) { nameArgument = "friend"; }
        var userMessage = PromptMessage.builder(Role.USER, TextContent.builder("Hello " + nameArgument + "! How can I assist you today?").build()).build();
        return GetPromptResult.builder(List.of(userMessage)).description("A personalized greeting message").build();
    });

    return List.of(promptSpecification);
}
```

### [補完（Completions）](https://modelcontextprotocol.io/specification/2025-03-26/server/utilities/completion/) {#_completionshttpsmodelcontextprotocol_iospecification2025_03_26serverutilitiescompletion}

サーバーがクライアントに補完機能を公開するための標準化された方法を提供します。

- 同期および非同期補完仕様の両方をサポート
- Spring Bean による自動登録:

```java
@Bean
public List<McpServerFeatures.SyncCompletionSpecification> myCompletions() {
    var completion = new McpServerFeatures.SyncCompletionSpecification(
        McpSchema.PromptReference.builder( "code-completion").title("Provides code completion suggestions").build(),
        (exchange, request) -> {
            // 補完の候補を返す実装
            return new McpSchema.CompleteResult(List.of("python", "pytorch", "pyside"), 10, true);
        }
    );

    return List.of(completion);
}
```

### [ロギング（Logging）](https://modelcontextprotocol.io/specification/2025-03-26/server/utilities/logging/) {#_logginghttpsmodelcontextprotocol_iospecification2025_03_26serverutilitieslogging}

サーバーがクライアントに構造化ログメッセージを送信するための標準化された方法を提供します。
ツール、リソース、プロンプト、または補完の呼び出しハンドラー内から、提供された `McpSyncServerExchange`/`McpAsyncServerExchange` の `exchange` オブジェクトを使用してログメッセージを送信します。

```java
(exchange, request) -> {
        exchange.loggingNotification(LoggingMessageNotification.builder(LoggingLevel.INFO, "This is a test log message")
            .logger("test-logger")
            .build());
}
```

MCP クライアント側では、これらのメッセージを処理するために[ロギングコンシューマー](./mcp-client-boot-starter-docs.md#_customization_types)を登録できます。

```java
mcpClientSpec.loggingConsumer((McpSchema.LoggingMessageNotification log) -> {
    // ログメッセージの処理
});
```

### [進捗状況（Progress）](https://modelcontextprotocol.io/specification/2025-03-26/basic/utilities/progress) {#_progresshttpsmodelcontextprotocol_iospecification2025_03_26basicutilitiesprogress}

サーバーがクライアントに進捗の更新を送信するための標準化された方法を提供します。
ツール、リソース、プロンプト、または補完の呼び出しハンドラー内から、提供された `McpSyncServerExchange`/`McpAsyncServerExchange` の `exchange` オブジェクトを使用して進捗通知を送信します。

```java
(exchange, request) -> {
        exchange.progressNotification(ProgressNotification.builder("test-progress-token", 0.25)
            .total(1.0)
            .message("tool call in progress")
            .build());
}
```

MCP クライアントは進捗通知を受信し、それに応じて UI を更新できます。
そのためには、進捗コンシューマーを登録する必要があります。

```java
mcpClientSpec.progressConsumer((McpSchema.ProgressNotification progress) -> {
    // 進捗通知の処理
});
```

### [ルートリストの変更（Root List Changes）](https://modelcontextprotocol.io/specification/2025-03-26/client/roots#root-list-changes) {#_root_list_changeshttpsmodelcontextprotocol_iospecification2025_03_26clientrootsroot_list_changes}

ルートが変更されると、`listChanged` をサポートするクライアントはルート変更通知を送信します。

- ルート変更の監視をサポート
- リアクティブアプリケーション向けに非同期コンシューマーへ自動変換
- Spring Bean によるオプションの登録

```java
@Bean
public BiConsumer<McpSyncServerExchange, List<McpSchema.Root>> rootsChangeHandler() {
    return (exchange, roots) -> {
        logger.info("Registering root resources: {}", roots);
    };
}
```

### [Ping](https://modelcontextprotocol.io/specification/2025-03-26/basic/utilities/ping/) {#_pinghttpsmodelcontextprotocol_iospecification2025_03_26basicutilitiesping}

サーバーがクライアントの生存状態を確認するための Ping メカニズムです。
ツール、リソース、プロンプト、または補完の呼び出しハンドラー内から、提供された `McpSyncServerExchange`/`McpAsyncServerExchange` の `exchange` オブジェクトを使用して Ping メッセージを送信します。

```java
(exchange, request) -> {
        exchange.ping();
}
```

### キープアライブ（Keep Alive） {#_keep_alive}

サーバーは、接続の正常性を確認するために、接続されたクライアントへ定期的に Ping を発行することができます（オプション）。

デフォルトでは、キープアライブは無効になっています。
キープアライブを有効にするには、設定で `keep-alive-interval` プロパティを設定します。

```yaml
spring:
  ai:
    mcp:
      server:
        streamable-http:
          keep-alive-interval: 30s
```

::: info
現在、Streamable-HTTP サーバーでは、キープアライブメカニズムは [Listening for Messages from the Server (SSE)](https://modelcontextprotocol.io/specification/2025-03-26/basic/transports#listening-for-messages-from-the-server) 接続でのみ利用可能です。
:::

## 使用例 {#_usage_examples}

### Streamable HTTP サーバー設定 {#_streamable_http_server_configuration}

```yaml
# spring-ai-starter-mcp-server-streamable-webmvc を使用
spring:
  ai:
    mcp:
      server:
        protocol: STREAMABLE
        name: streamable-mcp-server
        version: 1.0.0
        type: SYNC
        instructions: "This streamable server provides real-time notifications"
        resource-change-notification: true
        tool-change-notification: true
        prompt-change-notification: true
        streamable-http:
          mcp-endpoint: /api/mcp
          keep-alive-interval: 30s
```

### MCP サーバーを使用した Spring Boot アプリケーションの作成 {#_creating_a_spring_boot_application_with_mcp_server}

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

自動設定により、ツールコールバックは MCP ツールとして自動的に登録されます。
`ToolCallback` を生成する Bean を複数定義することも可能で、自動設定によってそれらがマージされます。