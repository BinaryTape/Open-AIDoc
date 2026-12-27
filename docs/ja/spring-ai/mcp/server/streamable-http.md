# Streamable-HTTP MCP サーバー

[Streamable HTTP トランスポート](https://modelcontextprotocol.io/specification/2025-06-18/basic/transports#streamable-http)を使用すると、MCP サーバーは HTTP POST および GET リクエストを使用して複数のクライアント接続を処理できる独立したプロセスとして動作し、オプションで複数のサーバーメッセージ用の Server-Sent Events (SSE) ストリーミングを利用できます。
これは SSE トランスポートを置き換えるものです。

仕様バージョン [2025-03-26](https://modelcontextprotocol.io/specification/2025-03-26) で導入されたこれらのサーバーは、ツール、リソース、またはプロンプトへの動的な変更をクライアントに通知する必要があるアプリケーションに最適です。

::: warning
`spring.ai.mcp.server.protocol=STREAMABLE` を明示的に設定してください。
このプロパティが設定されていない場合、WebMVC および WebFlux スターターは非推奨の SSE トランスポートを選択します。
:::

::: tip
Streamable-HTTP サーバーに接続するには、[Streamable-HTTP クライアント](../client/transports.md#_streamable_http_transport_properties)を使用してください。
:::

## Streamable-HTTP WebMVC サーバー {#_streamable_http_webmvc_server}

`spring-ai-starter-mcp-server-webmvc` 依存関係を使用します:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server-webmvc</artifactId>
</dependency>
```

そして、`spring.ai.mcp.server.protocol` プロパティを `STREAMABLE` に設定します。

- Spring MVC Streamable トランスポートによる完全な MCP サーバー機能
- tools、resources、prompts、completion、logging、progression、ping、root-changes 機能のサポート
- 永続的な接続管理

## Streamable-HTTP WebFlux サーバー {#_streamable_http_webflux_server}

`spring-ai-starter-mcp-server-webflux` 依存関係を使用します:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server-webflux</artifactId>
</dependency>
```

そして、`spring.ai.mcp.server.protocol` プロパティを `STREAMABLE` に設定します。

- WebFlux Streamable トランスポートを備えたリアクティブ MCP サーバー
- tools、resources、prompts、completion、logging、progression、ping、root-changes 機能のサポート
- ノンブロッキングで永続的な接続管理

## 設定プロパティ {#_configuration_properties}

### 共通プロパティ {#_common_properties}

すべての共通プロパティのプレフィックスは `spring.ai.mcp.server` です:

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `enabled` | Streamable MCP サーバーの有効化/無効化 | `true` |
| `protocol` | MCP サーバーのプロトコル | Streamable サーバーを有効にするには `STREAMABLE` に設定する必要があります。未設定の場合、非推奨の SSE トランスポートが選択されます |
| `tool-callback-converter` | Spring AI の ToolCallback から MCP Tool 仕様への変換の有効化/無効化 | `true` |
| `name` | 識別用のサーバー名 | `mcp-server` |
| `version` | サーバーのバージョン | `1.0.0` |
| `instructions` | クライアントとの対話に関するオプションの指示 | `null` |
| `type` | サーバータイプ (SYNC/ASYNC) | `SYNC` |
| `capabilities.resource` | リソース機能の有効化/無効化 | `true` |
| `capabilities.tool` | ツール機能の有効化/無効化 | `true` |
| `capabilities.prompt` | プロンプト機能の有効化/無効化 | `true` |
| `capabilities.completion` | 補完機能の有効化/無効化 | `true` |
| `resource-change-notification` | リソース変更通知の有効化 | `true` |
| `prompt-change-notification` | プロンプト変更通知の有効化 | `true` |
| `tool-change-notification` | ツール変更通知の有効化 | `true` |
| `expose-mcp-client-tools` | ダウンストリームの MCP ツール（MCP クライアントによって提供される）をこの MCP サーバーのツールとして再公開するかどうか | `false` |
| `tool-response-mime-type` | ツール名ごとのレスポンス MIME タイプ | `-` |
| `request-timeout` | リクエストタイムアウト期間 | `20 seconds` |

### MCP アノテーションプロパティ {#_mcp_annotations_properties}

MCP サーバーアノテーションは、Java アノテーションを使用して MCP サーバーハンドラーを宣言的に実装する方法を提供します。

サーバーの mcp-annotations プロパティのプレフィックスは `spring.ai.mcp.server.annotation-scanner` です:

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `enabled` | MCP サーバーアノテーションの自動スキャンの有効化/無効化 | `true` |

### Streamable-HTTP プロパティ {#_streamable_http_properties}

すべての Streamable-HTTP プロパティのプレフィックスは `spring.ai.mcp.server.streamable-http` です:

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `mcp-endpoint` | カスタム MCP エンドポイントパス | `/mcp` |
| `keep-alive-interval` | 接続のキープアライブ間隔 | `null` (無効) |
| `disallow-delete` | DELETE 操作の禁止 | `false` |
| `max-sessions` | 同時セッションの最大数。この制限を超える初期化リクエストは HTTP 503 で拒否されます | `10000` |
| `session-idle-timeout` | セッションがエビクト（破棄）されるまでの非アクティブ期間。アイドルのエビクションを無効にするには `0` に設定します | `30m` (`keep-alive-interval` が `30m` 以上の場合はその2倍) |

## 機能とケイパビリティ {#_features_and_capabilities}

MCP サーバーは、個別に有効化または無効化できる 4 つの主要なケイパビリティタイプをサポートしています:

- ***Tools*** - `spring.ai.mcp.server.capabilities.tool=true|false` でツール機能を有効化/無効化
- ***Resources*** - `spring.ai.mcp.server.capabilities.resource=true|false` でリソース機能を有効化/無効化
- ***Prompts*** - `spring.ai.mcp.server.capabilities.prompt=true|false` でプロンプト機能を有効化/無効化
- ***Completions*** - `spring.ai.mcp.server.capabilities.completion=true|false` で補完機能を有効化/無効化

すべてのケイパビリティはデフォルトで有効になっています。
ケイパビリティを無効にすると、サーバーは対応する機能を登録してクライアントに公開しなくなります。

MCP Server Boot Starter を使用すると、サーバーはツール、リソース、プロンプトをクライアントに公開できます。
Spring Bean として登録されたカスタムケイパビリティハンドラーは、サーバータイプに基づいて同期/非同期の仕様に自動的に変換されます:

### [Tools](https://modelcontextprotocol.io/specification/2025-03-26/server/tools) {#_toolshttpsmodelcontextprotocol_iospecification2025_03_26servertools}

言語モデルから呼び出せるツールをサーバーが公開できるようにします。
MCP Server Boot Starter は以下を提供します:

- 変更通知のサポート
- [Spring AI Tools](../../tools/index.md) はサーバータイプに基づいて同期/非同期の仕様に自動的に変換されます
- Spring Bean によるツールの自動仕様定義:

```java
@Bean
public ToolCallbackProvider myTools(...) {
    List<ToolCallback> tools = ...
    return ToolCallbackProvider.from(tools);
}
```

または、低レベル API を使用する場合:

```java
@Bean
public List<McpServerFeatures.SyncToolSpecification> myTools(...) {
    List<McpServerFeatures.SyncToolSpecification> tools = ...
    return tools;
}
```

自動設定（Auto-configuration）は、以下からのすべてのツールコールバックを自動的に検出して登録します:

- 個別の `ToolCallback` Bean
- `ToolCallback` Bean のリスト
- `ToolCallbackProvider` Bean

ツールは名前によって重複排除され、各ツール名で最初に出現したものが使用されます。

::: tip
`tool-callback-converter` を `false` に設定することで、すべてのツールコールバックの自動検出と登録を無効にできます。
:::

#### Tool Context のサポート {#_tool_context_support}

[ToolContext](../../tools/reference.md#tool-context) がサポートされており、コンテキスト情報をツール呼び出しに渡すことができます。
これには `exchange` キーの下に `McpSyncServerExchange` インスタンスが含まれており、`McpToolUtils.getMcpExchange(toolContext)` 経由でアクセスできます。
`exchange.loggingNotification(…)` と `exchange.createMessage(…)` を実演しているこの[サンプルコード](https://github.com/spring-projects/spring-ai-examples/blob/3fab8483b8deddc241b1e16b8b049616604b7767/model-context-protocol/sampling/mcp-weather-webmvc-server/src/main/java/org/springframework/ai/mcp/sample/server/WeatherService.java#L59-L126)を参照してください。

### [Resources](https://modelcontextprotocol.io/specification/2025-03-26/server/resources/) {#_resourceshttpsmodelcontextprotocol_iospecification2025_03_26serverresources}

サーバーがクライアントにリソースを公開するための標準化された方法を提供します。

- 静的および動的なリソース仕様
- オプションの変更通知
- リソーステンプレートのサポート
- 同期/非同期リソース仕様間の自動変換
- Spring Bean による自動リソース仕様定義:

```java
@Bean
public List<McpServerFeatures.SyncResourceSpecification> myResources(...) {
    var systemInfoResource = McpSchema.Resource.builder(...).build();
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

### [Prompts](https://modelcontextprotocol.io/specification/2025-03-26/server/prompts/) {#_promptshttpsmodelcontextprotocol_iospecification2025_03_26serverprompts}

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

### [Completions](https://modelcontextprotocol.io/specification/2025-03-26/server/utilities/completion/) {#_completionshttpsmodelcontextprotocol_iospecification2025_03_26serverutilitiescompletion}

サーバーがクライアントに補完機能を公開するための標準化された方法を提供します。

- 同期および非同期の両方の補完仕様のサポート
- Spring Bean による自動登録:

```java
@Bean
public List<McpServerFeatures.SyncCompletionSpecification> myCompletions() {
    var completion = new McpServerFeatures.SyncCompletionSpecification(
        McpSchema.PromptReference.builder( "code-completion").title("Provides code completion suggestions").build(),
        (exchange, request) -> {
            // Implementation that returns completion suggestions
            return new McpSchema.CompleteResult(
                new McpSchema.CompleteResult.CompleteCompletion(List.of("python", "pytorch", "pyside"), 10, true));
        }
    );

    return List.of(completion);
}
```

### [Logging](https://modelcontextprotocol.io/specification/2025-03-26/server/utilities/logging/) {#_logginghttpsmodelcontextprotocol_iospecification2025_03_26serverutilitieslogging}

サーバーが構造化されたログメッセージをクライアントに送信するための標準化された方法を提供します。
ツール、リソース、プロンプト、または補完の呼び出しハンドラー内から、提供される `McpSyncServerExchange`/`McpAsyncServerExchange` の `exchange` オブジェクトを使用してログメッセージを送信します:

```java
(exchange, request) -> {
        exchange.loggingNotification(LoggingMessageNotification.builder(LoggingLevel.INFO, "This is a test log message")
            .logger("test-logger")
            .build());
}
```

MCP クライアント側では、これらのメッセージを処理するために[ロギングコンシューマー](../../api/mcp/mcp-client-boot-starter-docs.md#_customization_types)を登録できます:

```java
mcpClientSpec.loggingConsumer((McpSchema.LoggingMessageNotification log) -> {
    // Handle log messages
});
```

### [Progress](https://modelcontextprotocol.io/specification/2025-03-26/basic/utilities/progress) {#_progresshttpsmodelcontextprotocol_iospecification2025_03_26basicutilitiesprogress}

サーバーが進捗更新をクライアントに送信するための標準化された方法を提供します。
ツール、リソース、プロンプト、または補完の呼び出しハンドラー内から、提供される `McpSyncServerExchange`/`McpAsyncServerExchange` の `exchange` オブジェクトを使用して進捗通知を送信します:

```java
(exchange, request) -> {
        exchange.progressNotification(ProgressNotification.builder("test-progress-token", 0.25)
            .total(1.0)
            .message("tool call in progress")
            .build());
}
```

MCP クライアントは進捗通知を受信し、それに応じて UI を更新できます。
これを行うには、進捗コンシューマーを登録する必要があります。

```java
mcpClientSpec.progressConsumer((McpSchema.ProgressNotification progress) -> {
    // Handle progress notifications
});
```

### [Root List Changes](https://modelcontextprotocol.io/specification/2025-03-26/client/roots#root-list-changes) {#_root_list_changeshttpsmodelcontextprotocol_iospecification2025_03_26clientrootsroot_list_changes}

ルートが変更されると、`listChanged` をサポートするクライアントはルート変更通知を送信します。

- ルート変更の監視をサポート
- リアクティブアプリケーション向けの非同期コンシューマーへの自動変換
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

サーバーがクライアントの生存を確認するための Ping メカニズムです。
ツール、リソース、プロンプト、または補完の呼び出しハンドラー内から、提供される `McpSyncServerExchange`/`McpAsyncServerExchange` の `exchange` オブジェクトを使用して Ping メッセージを送信します:

```java
(exchange, request) -> {
        exchange.ping();
}
```

### キープアライブ {#_keep_alive}

サーバーはオプションで、接続されたクライアントに定期的に ping を発行して接続の健全性を確認できます。

デフォルトでは、キープアライブは無効になっています。
キープアライブを有効にするには、設定で `keep-alive-interval` プロパティを設定します:

```yaml
spring:
  ai:
    mcp:
      server:
        streamable-http:
          keep-alive-interval: 30s
```

::: info
現在、streamable-http サーバーの場合、キープアライブメカニズムは [Listening for Messages from the Server (SSE)](https://modelcontextprotocol.io/specification/2025-03-26/basic/transports#listening-for-messages-from-the-server) 接続でのみ利用可能です。
:::

### セッション制限 {#_session_limits}

正常に完了したすべての `initialize` リクエストは、クライアントが `DELETE` リクエストを送信するかセッションがエビクト（破棄）されるまで保持されるサーバー側セッションを作成します。
サーバーは `max-sessions` で同時セッション数を制限し、`session-idle-timeout` の間リクエストを受信しなかったセッションをエビクトします。
セッションに対応する `GET`、`POST`、または `DELETE` リクエストはアクティビティとしてカウントされます。
タイムアウトを超えてセッションをアイドルのまま保持したクライアントは HTTP 404 を受信し、新しいセッションを初期化する必要があります。

```yaml
spring:
  ai:
    mcp:
      server:
        streamable-http:
          max-sessions: 5000
          session-idle-timeout: 10m
```

`keep-alive-interval` が設定されている場合、`session-idle-timeout` はそれよりも大きい値でなければなりません。そうでない場合、アプリケーションの起動に失敗します。
アイドルのエビクションが無効になっている場合、セッションはクライアントが `DELETE` リクエストを送信したときにのみ解放されるため、破棄・放置されたセッションは `max-sessions` に達するまで永続的にスロットを占有します。

これらの制限は、プロパティの後に適用される[トランスポートカスタマイザー](./index.md#_customizing_the_server_and_the_transport)を使用して設定することもできます:

```java
@Bean
McpServerCustomizer<WebMvcStreamableServerTransportProvider.Builder> sessionLimits() {
    return builder -> builder
        .maxSessions(1_000)
        .sessionIdleTimeout(Duration.ofMinutes(30));
}
```

WebFlux の場合は、同じメソッドを持つ `WebFluxStreamableServerTransportProvider.Builder` をカスタマイズします。

::: info
`max-sessions` および `session-idle-timeout` のデフォルト値は、Spring AI MCP サーバーのスターターによってのみ適用されます。
自動設定された Bean を置き換えるなどの目的で、`WebMvcStreamableServerTransportProvider` または `WebFluxStreamableServerTransportProvider` を独自にビルドする場合、ビルダーのデフォルト値（アイドルのエビクションは無効、`maxSessions` は `100000`）が適用されます。
ビルダーを使用する場合は、両方を明示的に設定してください。
:::

::: warning
これらの制限は放置されたセッションの影響を軽減しますが、認証やレート制限の代わりにはなりません。
信頼されていないクライアントから到達可能な MCP エンドポイントは、Spring Security やゲートウェイなどを使用して保護する必要があります。
:::

## 使用例 {#_usage_examples}

### Streamable HTTP サーバー設定 {#_streamable_http_server_configuration}

```yaml
# Using spring-ai-starter-mcp-server-webmvc or spring-ai-starter-mcp-server-webflux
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
        // Implementation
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

自動設定によってツールコールバックが MCP ツールとして自動的に登録されます。
ToolCallback を生成する複数の Bean を持つことができ、自動設定によってそれらがマージされます。