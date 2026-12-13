# STDIO および SSE MCP サーバー

## STDIO および SSE MCP サーバー {#_stdio_and_sse_mcp_servers}

STDIO および SSE MCP サーバーは複数のトランスポートメカニズムをサポートしており、それぞれ専用のスターターが用意されています。

::: tip
STDIO および SSE サーバーに接続するには、[STDIO クライアント](./mcp-client-boot-starter-docs.md#_stdio_transport_properties) または [SSE クライアント](./mcp-client-boot-starter-docs.md#_sse_transport_properties) を使用してください。
:::

### STDIO MCP サーバー {#_stdio_mcp_server}

`STDIO` サーバートランスポートを備えた完全な MCP サーバー機能のサポートを提供します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server</artifactId>
</dependency>
```

- コマンドラインツールやデスクトップツールに最適
- 追加の Web 依存関係は不要
- 基本的なサーバーコンポーネントの設定
- ツール、リソース、プロンプトの仕様の処理
- サーバー機能（Capabilities）および変更通知の管理
- 同期（sync）および非同期（async）サーバー実装の両方をサポート

### SSE WebMVC サーバー {#_sse_webmvc_server}

Spring MVC に基づく `SSE` (Server-Sent Events) サーバートランスポートとオプションの `STDIO` トランスポートを備えた、完全な MCP サーバー機能のサポートを提供します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server-webmvc</artifactId>
</dependency>
```

- Spring MVC (`WebMvcSseServerTransportProvider`) を使用した HTTP ベースのトランスポート
- 自動設定される SSE エンドポイント
- オプションの `STDIO` トランスポート（`spring.ai.mcp.server.stdio=true` を設定して有効化）
- `spring-boot-starter-web` および `org.springframework.ai:mcp-spring-webmvc` 依存関係を含む

### SSE WebFlux サーバー {#_sse_webflux_server}

Spring WebFlux に基づく `SSE` (Server-Sent Events) サーバートランスポートとオプションの `STDIO` トランスポートを備えた、完全な MCP サーバー機能のサポートを提供します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server-webflux</artifactId>
</dependency>
```

このスターターは `McpWebFluxServerAutoConfiguration` および `McpServerAutoConfiguration` 自動設定をアクティブ化し、以下を提供します:

- Spring WebFlux (`WebFluxSseServerTransportProvider`) を使用したリアクティブトランスポート
- 自動設定されるリアクティブ SSE エンドポイント
- オプションの `STDIO` トランスポート（`spring.ai.mcp.server.stdio=true` を設定して有効化）
- `spring-boot-starter-webflux` および `org.springframework.ai:mcp-spring-webflux` 依存関係を含む

::: info
Spring Boot のデフォルトの動作により、クラスパス上に `org.springframework.web.servlet.DispatcherServlet` と `org.springframework.web.reactive.DispatcherHandler` の両方が存在する場合、Spring Boot は `DispatcherServlet` を優先します。そのため、プロジェクトで `spring-boot-starter-web` を使用している場合は、`spring-ai-starter-mcp-server-webflux` ではなく `spring-ai-starter-mcp-server-webmvc` を使用することをお勧めします。
:::

## 設定プロパティ {#_configuration_properties}

### 共通プロパティ {#_common_properties}

すべての共通プロパティにはプレフィックスとして `spring.ai.mcp.server` が付きます:

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `enabled` | MCP サーバーの有効化/無効化 | `true` |
| `tool-callback-converter` | Spring AI ToolCallbacks から MCP Tool 仕様への変換の有効化/無効化 | `true` |
| `stdio` | STDIO トランスポートの有効化/無効化 | `false` |
| `name` | 識別用のサーバー名 | `mcp-server` |
| `version` | サーバーのバージョン | `1.0.0` |
| `instructions` | このサーバーとのやり取り方法に関するガイダンスをクライアントに提供するためのオプションの指示 | `null` |
| `type` | サーバータイプ（SYNC/ASYNC） | `SYNC` |
| `capabilities.resource` | リソース機能の有効化/無効化 | `true` |
| `capabilities.tool` | ツール機能の有効化/無効化 | `true` |
| `capabilities.prompt` | プロンプト機能の有効化/無効化 | `true` |
| `capabilities.completion` | 補完機能の有効化/無効化 | `true` |
| `resource-change-notification` | リソース変更通知の有効化 | `true` |
| `prompt-change-notification` | プロンプト変更通知の有効化 | `true` |
| `tool-change-notification` | ツール変更通知の有効化 | `true` |
| `expose-mcp-client-tools` | ダウンストリームの MCP ツール（MCP クライアントによって提供される）をこの MCP サーバーのツールとして再公開するかどうか | `false` |
| `tool-response-mime-type` | ツール名ごとのオプションのレスポンス MIME タイプ。例えば、`spring.ai.mcp.server.tool-response-mime-type.generateImage=image/png` と指定すると、`image/png` MIME タイプが `generateImage()` ツール名に関連付けられます | `-` |
| `request-timeout` | リクエストがタイムアウトするまでにサーバーのレスポンスを待機する時間。ツールの呼び出し、リソースアクセス、プロンプト操作など、クライアントを介して行われるすべてのリクエストに適用されます | `20 seconds` |

### MCP アノテーションプロパティ {#_mcp_annotations_properties}

MCP Server Annotations は、Java アノテーションを使用して MCP サーバーハンドラーを宣言的に実装する方法を提供します。

サーバーの mcp-annotations プロパティにはプレフィックスとして `spring.ai.mcp.server.annotation-scanner` が付きます:

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `enabled` | MCP サーバーアノテーションの自動スキャンの有効化/無効化 | `true` |

### SSE プロパティ {#_sse_properties}

すべての SSE プロパティにはプレフィックスとして `spring.ai.mcp.server` が付きます:

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `sse-message-endpoint` | クライアントがメッセージを送信するために使用する、Web トランスポート用のカスタム SSE メッセージエンドポイントパス | `/mcp/message` |
| `sse-endpoint` | Web トランスポート用のカスタム SSE エンドポイントパス | `/sse` |
| `base-url` | オプションの URL プレフィックス。例えば、`base-url=/api/v1` の場合、クライアントは `/api/v1` + `sse-endpoint` で SSE エンドポイントにアクセスし、メッセージエンドポイントは `/api/v1` + `sse-message-endpoint` になります | `-` |
| `keep-alive-interval` | 接続のキープアライブ間隔 | `null` (無効) |

::: info
後方互換性の理由から、SSE プロパティには追加のサフィックス（`.sse` など）が付いていません。
:::

## 特徴と機能 {#_features_and_capabilities}

MCP Server Boot Starter を使用すると、サーバーはツール、リソース、プロンプトをクライアントに公開できます。
Spring Bean として登録されたカスタム機能ハンドラーは、サーバータイプに基づいて自動的に同期/非同期の仕様に変換されます:

### [ツール (Tools)](https://spec.modelcontextprotocol.io/specification/2024-11-05/server/tools/) {#_toolshttpsspec_modelcontextprotocol_iospecification2024_11_05servertools}

サーバーが言語モデルから呼び出し可能なツールを公開できるようにします。MCP Server Boot Starter は以下を提供します:

- 変更通知のサポート
- [Spring AI Tools](../tools.md) はサーバータイプに基づいて同期/非同期仕様に自動的に変換されます
- Spring Bean を通じたツールの自動仕様定義:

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
public List<McpServerFeatures.SyncToolSpecification> myTools(...) {
    List<McpServerFeatures.SyncToolSpecification> tools = ...
    return tools;
}
```

自動設定により、以下のすべてのツールコールバックが自動的に検出および登録されます:

- 個々の `ToolCallback` Bean
- `ToolCallback` Bean のリスト
- `ToolCallbackProvider` Bean

ツールは名前によって重複排除され、各ツール名で最初に出現したものが使用されます。

::: tip
`tool-callback-converter` を `false` に設定することで、すべてのツールコールバックの自動検出と登録を無効にできます。
:::

#### ツールコンテキストのサポート {#_tool_context_support}

[ToolContext](../tools.md#tool-context) がサポートされており、ツールの呼び出しにコンテキスト情報を渡すことができます。これには `exchange` キーの下に `McpSyncServerExchange` インスタンスが含まれており、`McpToolUtils.getMcpExchange(toolContext)` を介してアクセスできます。`exchange.loggingNotification(…)` および `exchange.createMessage(…)` のデモについては、この [例](https://github.com/spring-projects/spring-ai-examples/blob/3fab8483b8deddc241b1e16b8b049616604b7767/model-context-protocol/sampling/mcp-weather-webmvc-server/src/main/java/org/springframework/ai/mcp/sample/server/WeatherService.java#L59-L126) を参照してください。

### [リソース (Resources)](https://spec.modelcontextprotocol.io/specification/2024-11-05/server/resources/) {#_resourceshttpsspec_modelcontextprotocol_iospecification2024_11_05serverresources}

サーバーがリソースをクライアントに公開するための標準化された方法を提供します。

- 静的および動的なリソース仕様
- オプションの変更通知
- リソーステンプレートのサポート
- 同期/非同期リソース仕様間の自動変換
- Spring Bean を通じたリソースの自動仕様定義:

```java
@Bean
public List<McpServerFeatures.SyncResourceSpecification> myResources(...) {
    var systemInfoResource = McpSchema.Resource.builder(...);
    var resourceSpecification = new McpServerFeatures.SyncResourceSpecification(systemInfoResource, (exchange, request) -> {
        try {
            var systemInfo = Map.of(...);
            String jsonContent = new JsonMapper().writeValueAsString(systemInfo);
            return McpSchema.ReadResourceResult.builder(
                    List.of(McpSchema.TextResourceContents.builder(request.uri(), jsonContent).mimeType("application/json").build()));
        }
        catch (Exception e) {
            throw new RuntimeException("Failed to generate system info", e);
        }
    });

    return List.of(resourceSpecification);
}
```

### [プロンプト (Prompts)](https://spec.modelcontextprotocol.io/specification/2024-11-05/server/prompts/) {#_promptshttpsspec_modelcontextprotocol_iospecification2024_11_05serverprompts}

サーバーがプロンプトテンプレートをクライアントに公開するための標準化された方法を提供します。

- 変更通知のサポート
- テンプレートのバージョニング
- 同期/非同期プロンプト仕様間の自動変換
- Spring Bean を通じたプロンプトの自動仕様定義:

```java
@Bean
public List<McpServerFeatures.SyncPromptSpecification> myPrompts() {
    var prompt = McpSchema.Prompt.builder("greeting").description("A friendly greeting prompt")
        .arguments(List.of(McpSchema.PromptArgument.builder("name").description("The name to greet").required(true).build())).build();

    var promptSpecification = new McpServerFeatures.SyncPromptSpecification(prompt, (exchange, getPromptRequest) -> {
        String nameArgument = (String) getPromptRequest.arguments().get("name");
        if (nameArgument == null) { nameArgument = "friend"; }
        var userMessage = PromptMessage.builder(Role.USER, TextContent.builder("Hello " + nameArgument + "! How can I assist you today?").build()).build();
        return GetPromptResult.builder(List.of(userMessage)).description("A personalized greeting message").build();
    });

    return List.of(promptSpecification);
}
```

### [補完 (Completions)](https://spec.modelcontextprotocol.io/specification/2024-11-05/server/completions/) {#_completionshttpsspec_modelcontextprotocol_iospecification2024_11_05servercompletions}

サーバーが補完機能をクライアントに公開するための標準化された方法を提供します。

- 同期および非同期の両方の補完仕様をサポート
- Spring Bean を通じた自動登録:

```java
@Bean
public List<McpServerFeatures.SyncCompletionSpecification> myCompletions() {
    var completion = new McpServerFeatures.SyncCompletionSpecification(
        McpSchema.PromptReference.builder("code-completion").title("Provides code completion suggestions").build(),
        (exchange, request) -> {
            // Implementation that returns completion suggestions
            return new McpSchema.CompleteResult(List.of("python", "pytorch", "pyside"), 10, true);
        }
    );

    return List.of(completion);
}
```

### [ロギング (Logging)](https://modelcontextprotocol.io/specification/2025-03-26/server/utilities/logging/) {#_logginghttpsmodelcontextprotocol_iospecification2025_03_26serverutilitieslogging}

サーバーが構造化ログメッセージをクライアントに送信するための標準化された方法を提供します。
ツール、リソース、プロンプト、または補完の呼び出しハンドラー内から、提供された `McpSyncServerExchange`/`McpAsyncServerExchange` の `exchange` オブジェクトを使用してロギングメッセージを送信します:

```java
(exchange, request) -> {
        exchange.loggingNotification(LoggingMessageNotification.builder(LoggingLevel.INFO, "This is a test log message")
            .logger("test-logger")
            .build());
}
```

MCP クライアントでは、これらのメッセージを処理するために [ロギングコンシューマー](./mcp-client-boot-starter-docs.md#_customization_types) を登録できます:

```java
mcpClientSpec.loggingConsumer((McpSchema.LoggingMessageNotification log) -> {
    // Handle log messages
});
```

### [進捗状況 (Progress)](https://modelcontextprotocol.io/specification/2025-03-26/basic/utilities/progress) {#_progresshttpsmodelcontextprotocol_iospecification2025_03_26basicutilitiesprogress}

サーバーが進捗状況の更新をクライアントに送信するための標準化された方法を提供します。
ツール、リソース、プロンプト、または補完の呼び出しハンドラー内から、提供された `McpSyncServerExchange`/`McpAsyncServerExchange` の `exchange` オブジェクトを使用して進捗通知を送信します:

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

### [ルートリストの変更 (Root List Changes)](https://spec.modelcontextprotocol.io/specification/2024-11-05/client/roots/#root-list-changes) {#_root_list_changeshttpsspec_modelcontextprotocol_iospecification2024_11_05clientrootsroot_list_changes}

ルートが変更されると、`listChanged` をサポートするクライアントはルート変更通知を送信します。

- ルート変更の監視をサポート
- リアクティブアプリケーション向けに非同期コンシューマーへの自動変換
- Spring Bean を通じたオプションの登録

```java
@Bean
public BiConsumer<McpSyncServerExchange, List<McpSchema.Root>> rootsChangeHandler() {
    return (exchange, roots) -> {
        logger.info("Registering root resources: {}", roots);
    };
}
```

### [Ping](https://modelcontextprotocol.io/specification/2025-03-26/basic/utilities/ping/) {#_pinghttpsmodelcontextprotocol_iospecification2025_03_26basicutilitiesping}

サーバーがクライアントがまだ生存しているかを確認するための Ping メカニズムです。
ツール、リソース、プロンプト、または補完の呼び出しハンドラー内から、提供された `McpSyncServerExchange`/`McpAsyncServerExchange` の `exchange` オブジェクトを使用して Ping メッセージを送信します:

```java
(exchange, request) -> {
        exchange.ping();
}
```

### キープアライブ (Keep Alive) {#_keep_alive}

サーバーはオプションで、接続されたクライアントに定期的に ping を発行して接続の健全性を確認できます。

デフォルトでは、キープアライブは無効になっています。
キープアライブを有効にするには、設定で `keep-alive-interval` プロパティを設定します:

```yaml
spring:
  ai:
    mcp:
      server:
        keep-alive-interval: 30s
```

## 使用例 {#_usage_examples}

### 標準的な STDIO サーバー設定 {#_standard_stdio_server_configuration}

```yaml
# spring-ai-starter-mcp-server を使用
spring:
  ai:
    mcp:
      server:
        name: stdio-mcp-server
        version: 1.0.0
        type: SYNC
```

### WebMVC サーバー設定 {#_webmvc_server_configuration}

```yaml
# spring-ai-starter-mcp-server-webmvc を使用
spring:
  ai:
    mcp:
      server:
        name: webmvc-mcp-server
        version: 1.0.0
        type: SYNC
        instructions: "This server provides weather information tools and resources"
        capabilities:
          tool: true
          resource: true
          prompt: true
          completion: true
        # sse properties
        sse-message-endpoint: /mcp/messages
        keep-alive-interval: 30s
```

### WebFlux サーバー設定 {#_webflux_server_configuration}

```yaml
# spring-ai-starter-mcp-server-webflux を使用
spring:
  ai:
    mcp:
      server:
        name: webflux-mcp-server
        version: 1.0.0
        type: ASYNC  # リアクティブアプリケーションに推奨
        instructions: "This reactive server provides weather information tools and resources"
        capabilities:
          tool: true
          resource: true
          prompt: true
          completion: true
        # sse properties
        sse-message-endpoint: /mcp/messages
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

自動設定により、ツールコールバックが MCP ツールとして自動的に登録されます。
ToolCallbacks を生成する複数の Bean を持つことができ、自動設定によってそれらがマージされます。

## サンプルアプリケーション {#_example_applications}

- [お天気サーバー (WebFlux)](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/weather/starter-webflux-server) - WebFlux トランスポートを備えた Spring AI MCP Server Boot Starter
- [お天気サーバー (STDIO)](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/weather/starter-stdio-server) - STDIO トランスポートを備えた Spring AI MCP Server Boot Starter
- [お天気サーバーの手動設定](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/weather/manual-webflux-server) - 自動設定を使用せず、Java SDK を使用してサーバーを手動で設定する Spring AI MCP Server Boot Starter