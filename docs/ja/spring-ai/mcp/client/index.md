# MCP Client Boot Starter

Spring AI MCP（Model Context Protocol）Client Boot Starter は、Spring Boot アプリケーションにおける MCP クライアント機能の自動構成（Auto-configuration）を提供します。
さまざまなトランスポートオプションに対応し、同期クライアントと非同期クライアントの両方の実装をサポートしています。

MCP Client Boot Starter は以下を提供します。

- 複数のクライアントインスタンスの管理
- クライアントの自動初期化（有効な場合）
- 複数の名前付きトランスポート（STDIO、Streamable HTTP、および非推奨の SSE）のサポート
- Spring AI のツール実行フレームワークとの統合
- 選択的なツールのインクルード/エクスクルードを行うツールフィルタリング機能
- 名前の競合を回避するためのカスタマイズ可能なツール名プレフィックス生成
- アプリケーションコンテキスト終了時のリソース自動クリーンアップを伴う適切なライフサイクル管理
- カスタマイザーによるクライアント作成のカスタマイズ

## スターター {#_starters}

### 標準 MCP クライアント {#_standard_mcp_client}

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-client</artifactId>
</dependency>
```

標準スターターは、`STDIO`、`Streamable-HTTP`、および `SSE`（非推奨）トランスポートを介して、1 つ以上の MCP サーバーに同時に接続します。
`STDIO` を使用する場合、クライアントはサーバーを子プロセスとして起動し、標準入出力を介してメッセージを交換します。
`Streamable-HTTP` 接続は、通常の Streamable-HTTP サーバーとステートレスな Streamable-HTTP サーバーの両方に接続できます。
Streamable-HTTP および SSE トランスポートは、JDK の `HttpClient` ベースのトランスポート実装を使用します。
MCP サーバーへの各接続によって、新しい MCP クライアントインスタンスが作成されます。
`SYNC` または `ASYNC` のいずれかの MCP クライアントを選択できます（注意: 同期クライアントと非同期クライアントを混在させることはできません）。
本番環境へのデプロイには、`spring-ai-starter-mcp-client-webflux` スターターの WebFlux ベースの Streamable-HTTP トランスポートを使用することをお勧めします。

::: info
クライアントの SSE トランスポートおよびその `spring.ai.mcp.client.sse` プロパティは Spring AI 2.0.0 以降非推奨となっており、将来的に削除される予定です。
代わりに Streamable-HTTP サーバーに接続してください。詳細は [Streamable-HTTP トランスポートプロパティ](./transports.md#_streamable_http_transport_properties) を参照してください。
:::

### WebFlux クライアント {#_webflux_client}

WebFlux スターターは標準スターターと同様の機能を提供しますが、WebFlux ベースの Streamable-HTTP および SSE（非推奨）トランスポート実装を使用します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-client-webflux</artifactId>
</dependency>
```

## 設定プロパティ {#_configuration_properties}

### 共通プロパティ {#_common_properties}

共通プロパティのプレフィックスは `spring.ai.mcp.client` です。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `enabled` | MCP クライアントの有効/無効の切り替え | `true` |
| `name` | MCP クライアントインスタンスの名前 | `spring-ai-mcp-client` |
| `version` | MCP クライアントインスタンスのバージョン | `1.0.0` |
| `initialized` | 作成時にクライアントを初期化するかどうか | `true` |
| `request-timeout` | MCP クライアントリクエストのタイムアウト期間 | `20s` |
| `type` | クライアントタイプ（SYNC または ASYNC）。すべてのクライアントが同期または非同期のいずれかである必要があり、混在はサポートされていません | `SYNC` |
| `root-change-notification` | すべてのクライアントに対するルート変更通知の有効/無効の切り替え | `true` |
| `toolcallback.enabled` | Spring AI のツール実行フレームワークとの MCP ツールコールバック統合の有効/無効の切り替え | `true` |

### MCP アノテーションプロパティ {#_mcp_annotations_properties}

MCP クライアントアノテーションは、Java アノテーションを使用して MCP クライアントハンドラーを宣言的に実装する方法を提供します。
クライアントの mcp-annotations プロパティのプレフィックスは `spring.ai.mcp.client.annotation-scanner` です。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `enabled` | MCP クライアントアノテーションの自動スキャンの有効/無効の切り替え | `true` |

## 機能 {#_features}

### 同期/非同期クライアントタイプ {#_syncasync_client_types}

このスターターは 2 つのタイプのクライアントをサポートしています。

- 同期（Synchronous） - デフォルトのクライアントタイプ（`spring.ai.mcp.client.type=SYNC`）。ブロッキング操作を伴う従来のリクエスト/レスポンスパターンに適しています。

***注:*** SYNC クライアントは同期 MCP アノテーション付きメソッドのみを登録します。非同期メソッドは無視されます。

- 非同期（Asynchronous） - ノンブロッキング操作を伴うリアクティブアプリケーションに適しています。`spring.ai.mcp.client.type=ASYNC` で構成します。

***注:*** ASYNC クライアントは非同期 MCP アノテーション付きメソッドのみを登録します。同期メソッドは無視されます。

どちらのタイプのツールも、ブロッキングな `ToolCallback` コントラクトを介して解決および呼び出されます。モダンな接続については [ブロッキング呼び出し](./modern.md#_blocking_calls) を参照してください。

### クライアントスコープとセッション境界 {#client-scope-and-session-boundaries}

このセクションはレガシー接続に適用されます。
モダン接続にはセッションがなく、その `client-scope` プロパティによって接続を処理するクライアントの数が決まります。詳細は [クライアントスコープとアイデンティティ](./modern.md#_client_scope_and_identity) を参照してください。

自動構成される `McpSyncClient` および `McpAsyncClient` Bean は、アプリケーションスコープのシングルトンです。
設定された MCP サーバー接続ごとに 1 つのクライアント Bean が作成され、その Bean はアプリケーションが処理するすべてのリクエストで共有されます。

各クライアントは単一の MCP プロトコルセッションを表します。
セッションはその存続期間全体を通じてクライアント Bean にアタッチされたままとなり、サーバーがセッションを終了した場合（HTTP 404）またはクライアントがクローズされた場合にのみ置き換えられます。

::: warning
**MCP セッションはユーザーごとの境界ではありません。**

`transportContextProvider(…)`、`McpSyncHttpClientRequestCustomizer`、または `WebClient` の `ExchangeFilterFunction` を介して伝播されるリクエストごとのクレデンシャルはリクエスト単位で適用され、呼び出し元ユーザーのアイデンティティとともにサーバーに到達します。
ただし、その下にある MCP プロトコルセッションは、そのクライアント Bean のすべての呼び出し元によって共有されます。
マルチユーザーアプリケーションでは、以下の点に配慮する必要があります。

- `initialize` および `tools/list` のやり取りは、後からツールを呼び出すユーザーのアイデンティティではなく、クライアント接続時に利用可能な任意のアイデンティティのもとで 1 回だけ行われます。
- MCP セッションのみをキーとするサーバー側の状態は、クライアント Bean のすべてのユーザーによって共有されます。
- サンプリング（Sampling）やエリシテーション（Elicitation）など、サーバー起点で行われる対話は共有ストリーム上に届き、ユーザーごとの帰属情報は付与されません。

接続のどちらの側においても、MCP セッションをユーザーまたはテナントの境界として扱わないでください。
:::

これが問題になるかどうかは、接続先の MCP サーバーに依存します。
ステートレスなサーバー、あるいは提供されたトークンからすべてのリクエストを認可し、セッション上にユーザー固有の状態を保持しないステートフルなサーバーに対しては、共有クライアントで問題ありません。
以下のような場合は、ユーザーごとまたはテナントごとの個別セッションを検討してください。

- サーバーがアイデンティティによって `tools/list`、リソース、またはプロンプトをフィルタリングする場合（検出処理が 1 回しか実行されず、すべてのユーザーに最初の呼び出し元のビューが表示されるため）。
- サーバーがセッション上に作業ディレクトリ、サブスクリプション、ページネーションカーソル、キャッシュされたコンテキストなど、ユーザー固有の状態を保持する場合。
- サンプリングやエリシテーションを使用し、それらのサーバー起点のリクエストを特定のユーザーに関連付ける必要がある場合。
- サーバーがセッション単位で監査やレート制限を行う場合、またはデプロイ要件としてテナント間でプロトコルセッションを共有してはならない場合。
- サードパーティサーバーがセッションをどのように扱っているかを検証できない場合。

ユーザーごとまたはテナントごとに個別の MCP プロトコルセッションを必要とするアプリケーションは、プリンシパル（認証主体）ごとにトランスポートとクライアントを 1 つ作成し、そのプリンシパルの処理が完了したときにクローズするというように、そのライフサイクルを自身で管理する必要があります。
自動構成された Bean はこの用途には適しておらず、Spring AI はユーザーごとのクライアントプーリングを提供していません。
プログラムによるクライアント構築については、[Spring AI の自動構成の回避策](../security.md#_working_around_spring_ai_autoconfiguration) を参照してください。
これはレガシープロトコルに適用されます。モダン接続にはセッションがなく、`client-scope=CUSTOM` を使用して各ユーザーのクライアントを保持できます。詳細は [クライアントスコープとアイデンティティ](./modern.md#_client_scope_and_identity) を参照してください。

### クライアントのカスタマイズ {#_client_customization}

自動構成では、コールバックインターフェースを介した広範なクライアントスペック（spec）のカスタマイズ機能が提供されます。
これらのカスタマイザーを使用すると、リクエストのタイムアウトからイベント処理、メッセージ処理に至るまで、MCP クライアントの動作のさまざまな側面を設定できます。

#### カスタマイズの種類 {#_customization_types}

以下のカスタマイズオプションが利用可能です。

- **リクエスト設定** - カスタムのリクエストタイムアウトを設定
- [**カスタムサンプリングハンドラー**](https://modelcontextprotocol.io/specification/2025-06-18/client/sampling) - サーバーがクライアントを介して LLM からの LLM サンプリング（`completions` または `generations`）を要求するための標準化された方法。
  このフローにより、クライアントはモデルへのアクセス、選択、権限に対する制御を維持しながら、サーバーが AI 機能を活用できるようにします（サーバー側の API キーは不要です）。
- [**ファイルシステム（Roots）アクセス**](https://modelcontextprotocol.io/specification/2025-06-18/client/roots) - クライアントがファイルシステムの `roots` をサーバーに公開するための標準化された方法。
  ルートは、サーバーがファイルシステム内で操作できる境界を定義し、どのディレクトリやファイルにアクセスできるかをサーバーが把握できるようにします。
  サーバーはサポートしているクライアントにルートのリストを要求でき、そのリストが変更されたときに通知を受け取ることができます。
- [**エリシテーションハンドラー**](https://modelcontextprotocol.io/specification/2025-06-18/client/elicitation) - 対話中にサーバーがクライアントを介してユーザーから追加情報を要求するための標準化された方法。
- **イベントハンドラー** - 特定のサーバーイベントが発生したときに通知を受け取るためのクライアント側ハンドラー:

  - ツール変更通知 - 利用可能なサーバーツールのリストが変更されたとき
  - リソース変更通知 - 利用可能なサーバーリソースのリストが変更されたとき
  - プロンプト変更通知 - 利用可能なサーバープロンプトのリストが変更されたとき
  - [**ロギングハンドラー**](https://modelcontextprotocol.io/specification/2025-06-18/server/utilities/logging) - サーバーが構造化されたログメッセージをクライアントに送信するための標準化された方法
  - [**進行状況ハンドラー**](https://modelcontextprotocol.io/specification/2025-06-18/basic/utilities/progress) - サーバーが構造化された進行状況メッセージをクライアントに送信するための標準化された方法

クライアントは、最小ログレベルを設定することでログの出力レベルを制御できます。

#### クライアントのカスタマイズ例 {#_client_customization_example}

アプリケーションの要件に応じて、同期クライアントの場合は `McpClientCustomizer<McpClient.SyncSpec>` を、非同期クライアントの場合は `McpClientCustomizer<McpClient.AsyncSpec>` を実装できます。

::: code-group

```java [Sync]
@Component
public class CustomMcpSyncClientCustomizer implements McpClientCustomizer<McpClient.SyncSpec> {
    @Override
    public void customize(String serverConfigurationName, McpClient.SyncSpec spec) {

        // リクエストタイムアウト設定をカスタマイズ
        spec.requestTimeout(Duration.ofSeconds(30));

        // このクライアントがアクセスできるルートURIを設定
        spec.roots(roots);

        // メッセージ作成リクエストを処理するためのカスタムサンプリングハンドラーを設定
        spec.sampling((CreateMessageRequest messageRequest) -> {
            // サンプリングの処理
            CreateMessageResult result = ...
            return result;
        });

        // エリシテーションリクエストを処理するためのカスタムエリシテーションハンドラーを設定
        spec.elicitation((ElicitFormRequest request) -> {
          // エリシテーションの処理
          return new ElicitResult(ElicitResult.Action.ACCEPT, Map.of("message", request.message()));
        });

        // 進行状況の通知を受信したときに通知を受けるコンシューマーを追加
        spec.progressConsumer((ProgressNotification progress) -> {
         // 進行状況通知の処理
        });

        // ツールの追加や削除など、利用可能なツールが変更されたときに
        // 通知を受けるコンシューマーを追加
        spec.toolsChangeConsumer((List<McpSchema.Tool> tools) -> {
            // ツール変更の処理
        });

        // リソースの追加や削除など、利用可能なリソースが変更されたときに
        // 通知を受けるコンシューマーを追加
        spec.resourcesChangeConsumer((List<McpSchema.Resource> resources) -> {
            // リソース変更の処理
        });

        // プロンプトの追加や削除など、利用可能なプロンプトが変更されたときに
        // 通知を受けるコンシューマーを追加
        spec.promptsChangeConsumer((List<McpSchema.Prompt> prompts) -> {
            // プロンプト変更の処理
        });

        // サーバーからログメッセージを受信したときに通知を受けるコンシューマーを追加
        spec.loggingConsumer((McpSchema.LoggingMessageNotification log) -> {
            // ログメッセージの処理
        });
    }
}
```

```java [Async]
@Component
public class CustomMcpAsyncClientCustomizer implements McpClientCustomizer<McpClient.AsyncSpec> {
    @Override
    public void customize(String serverConfigurationName, McpClient.AsyncSpec spec) {
        // 非同期クライアント設定をカスタマイズ
        spec.requestTimeout(Duration.ofSeconds(30));
    }
}
```

:::

`serverConfigurationName` パラメーターは、カスタマイザーが適用され、MCP クライアントが作成されるサーバー設定の名前です。

MCP クライアントの自動構成は、アプリケーションコンテキスト内にあるすべてのカスタマイザーを自動的に検出して適用します。

## MCP クライアントアノテーション {#_mcp_client_annotations}

MCP Client Boot Starter は、さまざまな MCP クライアント操作を処理するためのアノテーション付きメソッドを自動的に検出して登録します。

- **@McpLogging** - MCP サーバーからのログメッセージ通知を処理
- **@McpSampling** - LLM 補完のための MCP サーバーからのサンプリングリクエストを処理
- **@McpElicitation** - ユーザーから追加情報を収集するためのエリシテーションリクエストを処理
- **@McpProgress** - 長時間実行される操作の進行状況通知を処理
- **@McpToolListChanged** - サーバーのツールリストが変更されたときの通知を処理
- **@McpResourceListChanged** - サーバーのリソースリストが変更されたときの通知を処理
- **@McpPromptListChanged** - サーバーのプロンプトリストが変更されたときの通知を処理

使用例:

```java
@Component
public class McpClientHandlers {

    @McpLogging(clients = "server1")
    public void handleLoggingMessage(LoggingMessageNotification notification) {
        System.out.println("Received log: " + notification.level() +
                          " - " + notification.data());
    }

    @McpSampling(clients = "server1")
    public CreateMessageResult handleSamplingRequest(CreateMessageRequest request) {
        // リクエストを処理してレスポンスを生成
        String response = generateLLMResponse(request);

        return CreateMessageResult.builder(Role.ASSISTANT, response, "gpt-5.4-mini")
            .build();
    }

    @McpProgress(clients = "server1")
    public void handleProgressNotification(ProgressNotification notification) {
        double percentage = notification.progress() * 100;
        System.out.println(String.format("Progress: %.2f%% - %s",
            percentage, notification.message()));
    }

    @McpToolListChanged(clients = "server1")
    public void handleToolListChanged(List<McpSchema.Tool> updatedTools) {
        System.out.println("Tool list updated: " + updatedTools.size() + " tools available");
        // ローカルツールレジストリを更新
        toolRegistry.updateTools(updatedTools);
    }
}
```

これらのアノテーションは同期と非同期の両方の実装をサポートしており、`clients` パラメーターを使用して特定のクライアント向けに構成できます。

```java
@McpLogging(clients = "server1")
public void handleServer1Logs(LoggingMessageNotification notification) {
    // 特定のサーバーからのログを処理
    logToFile("server1.log", notification);
}

@McpSampling(clients = "server1")
public Mono<CreateMessageResult> handleAsyncSampling(CreateMessageRequest request) {
    return Mono.fromCallable(() -> {
        String response = generateLLMResponse(request);
        return CreateMessageResult.builder(Role.ASSISTANT, response, "gpt-5.4-mini")
            .build();
    }).subscribeOn(Schedulers.boundedElastic());
}
```

利用可能なすべてのアノテーションとその使用パターンの詳細については、[MCP クライアントアノテーション](../annotations/client.md) のドキュメントを参照してください。

## 使用例 {#_usage_example}

プロジェクトに適切なスターター依存関係を追加し、`application.properties` または `application.yml` でクライアントを設定します。

```yaml
spring:
  ai:
    mcp:
      client:
        enabled: true
        name: my-mcp-client
        version: 1.0.0
        request-timeout: 30s
        type: SYNC  # リアクティブアプリケーションの場合は ASYNC
        root-change-notification: false
        streamable-http:
          connections:
            server1:
              url: http://localhost:8080
            server2:
              url: http://otherserver:8081
              endpoint: /mcp
        stdio:
          connections:
            server3:
              command: /path/to/server
              args:
                - --port=8080
                - --mode=production
              env:
                API_KEY: your-api-key
                DEBUG: "true"
```

MCP クライアント Bean は自動的に構成され、インジェクション可能になります。

```java
@Autowired
private List<McpSyncClient> mcpSyncClients;  // 同期クライアントの場合

// または

@Autowired
private List<McpAsyncClient> mcpAsyncClients;  // 非同期クライアントの場合
```

ツールコールバックが有効になっている場合（デフォルトの動作）、すべての MCP クライアントに登録された MCP ツールは `ToolCallbackProvider` インスタンスとして提供されます。

```java
@Autowired
private SyncMcpToolCallbackProvider toolCallbackProvider;
ToolCallback[] toolCallbacks = toolCallbackProvider.getToolCallbacks();
```

## サンプルアプリケーション {#_example_applications}

- [Brave Web Search Chatbot](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/web-search/brave-chatbot) - Model Context Protocol を使用して Web 検索サーバーとやり取りするチャットボット。
- [Default MCP Client Starter](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/client-starter/starter-default-client) - デフォルトの `spring-ai-starter-mcp-client` MCP Client Boot Starter を使用するシンプルなサンプル。
- [WebFlux MCP Client Starter](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/client-starter/starter-webflux-client) - `spring-ai-starter-mcp-client-webflux` MCP Client Boot Starter を使用するシンプルなサンプル。
- [Modern MCP Client](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/modern-migration/modern-client-from-legacy) - モダン接続を使用する同期クライアント: クライアントスコープ、`ToolContext` を受け取るアノテーション付きエリシテーションおよび進行状況ハンドラー、リスト変更ハンドラー、およびモダン接続と並行するレガシー接続。
- [Asynchronous Modern MCP Client](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/modern-migration/modern-client-async) - `spring.ai.mcp.client.type=ASYNC` を使用した同一のクライアント: リアクティブハンドラー、呼び出し元のアイデンティティ、およびリアクティブな変更通知。
- [Migrating to the Modern Protocol](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/modern-migration) - レガシープロトコルとモダンプロトコルの両方でサーバーおよびクライアントとして動作する同一のチケットアプリケーションと、各移行における変更点。

## 参考リソース {#_additional_resources}

- [Spring AI ドキュメント](https://docs.spring.io/spring-ai/reference/)
- [Model Context Protocol 仕様](https://modelcontextprotocol.io/specification/latest)
- [Spring Boot 自動構成](https://docs.spring.io/spring-boot/docs/current/reference/html/features.html#features.developing-auto-configuration)

## 本セクションの構成 {#_in_this_section}

- [クライアントトランスポート](./transports.md)
- [MCP 2026-07-28 接続](./modern.md)
- [MCP ツールコールバック](./tools.md)