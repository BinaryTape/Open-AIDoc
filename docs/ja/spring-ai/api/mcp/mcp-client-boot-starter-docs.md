# MCP Client Boot Starter

Spring AI MCP (Model Context Protocol) Client Boot Starter は、Spring Boot アプリケーションにおける MCP クライアント機能の自動構成 (auto-configuration) を提供します。
多様なトランスポートオプションを備え、同期クライアントと非同期クライアントの両方の実装をサポートしています。

MCP Client Boot Starter は以下を提供します：

- 複数のクライアントインスタンスの管理
- クライアントの自動初期化 (有効な場合)
- 複数の名前付きトランスポート (STDIO、Http/SSE、Streamable HTTP) のサポート
- Spring AI のツール実行フレームワークとの統合
- ツールの選択的な包含/除外を行うツールフィルタリング機能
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

標準スターターは、`STDIO` (インプロセス)、`SSE`、`Streamable-HTTP`、および `Stateless Streamable-HTTP` トランスポートを介して、1 つ以上の MCP サーバーに同時に接続します。
SSE および Streamable-Http トランスポートは、JDK HttpClient ベースのトランスポート実装を使用します。
MCP サーバーへの各接続によって、新しい MCP クライアントインスタンスが作成されます。
`SYNC` または `ASYNC` のいずれかの MCP クライアントを選択できます (注意: 同期クライアントと非同期クライアントの混在はできません)。
本番環境へのデプロイには、`spring-ai-starter-mcp-client-webflux` を使用した WebFlux ベースの SSE および StreamableHttp 接続の使用を推奨します。

### WebFlux クライアント {#_webflux_client}

WebFlux スターターは標準スターターと同様の機能を提供しますが、WebFlux ベースの Streamable-Http、Stateless Streamable-Http、および SSE トランスポート実装を使用します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-client-webflux</artifactId>
</dependency>
```

## 構成プロパティ {#_configuration_properties}

### 共通プロパティ {#_common_properties}

共通プロパティのプレフィックスは `spring.ai.mcp.client` です：

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `enabled` | MCP クライアントの有効化/無効化 | `true` |
| `name` | MCP クライアントインスタンスの名前 | `spring-ai-mcp-client` |
| `version` | MCP クライアントインスタンスのバージョン | `1.0.0` |
| `initialized` | 作成時にクライアントを初期化するかどうか | `true` |
| `request-timeout` | MCP クライアントリクエストのタイムアウト時間 | `20s` |
| `type` | クライアントタイプ (SYNC または ASYNC)。すべてのクライアントは同期または非同期のいずれかである必要があり、混在はサポートされません | `SYNC` |
| `root-change-notification` | すべてのクライアントに対するルート変更通知の有効化/無効化 | `true` |
| `toolcallback.enabled` | Spring AI のツール実行フレームワークとの MCP ツールコールバック統合の有効化/無効化 | `true` |

### MCP アノテーションプロパティ {#_mcp_annotations_properties}

MCP クライアントアノテーションは、Java アノテーションを使用して MCP クライアントハンドラーを実装する宣言的な方法を提供します。
クライアントの mcp-annotations プロパティのプレフィックスは `spring.ai.mcp.client.annotation-scanner` です：

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `enabled` | MCP クライアントアノテーションの自動スキャンの有効化/無効化 | `true` |

### Stdio トランスポートプロパティ {#_stdio_transport_properties}

標準 I/O (Standard I/O) トランスポートのプロパティのプレフィックスは `spring.ai.mcp.client.stdio` です：

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `servers-configuration` | JSON 形式の MCP サーバー構成を含むリソース | - |
| `connections` | 名前付き stdio 接続構成のマップ | - |
| `connections.[name].command` | MCP サーバー用に実行するコマンド | - |
| `connections.[name].args` | コマンド引数のリスト | - |
| `connections.[name].env` | サーバープロセス用の環境変数のマップ | - |

構成例：

```yaml
spring:
  ai:
    mcp:
      client:
        stdio:
          root-change-notification: true
          connections:
            server1:
              command: /path/to/server
              args:
                - --port=8080
                - --mode=production
              env:
                API_KEY: your-api-key
                DEBUG: "true"
```

あるいは、[Claude Desktop フォーマット](https://modelcontextprotocol.io/quickstart/user) を使用した外部 JSON ファイルで stdio 接続を構成することもできます：

```yaml
spring:
  ai:
    mcp:
      client:
        stdio:
          servers-configuration: classpath:mcp-servers.json
```

Claude Desktop フォーマットは以下のようになります：

```json
{
  "mcpServers": {
    "filesystem": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-filesystem",
        "/Users/username/Desktop",
        "/Users/username/Downloads"
      ]
    }
  }
}
```

### Windows STDIO 構成 {#_windows_stdio_configuration}

::: warning
Windows では、`npx`、`npm`、`node` などのコマンドは、ネイティブな実行ファイルではなく***バッチファイル*** (`.cmd`) として実装されています。Java の `ProcessBuilder` はバッチファイルを直接実行できないため、`cmd.exe /c` ラッパーが必要です。
:::

#### Windows で特別な処理が必要な理由 {#_why_windows_needs_special_handling}

Java の `ProcessBuilder` (`StdioClientTransport` の内部で使用) が Windows 上でプロセスを起動しようとする際、実行できるのは以下のみです：

- ネイティブ実行可能ファイル (`.exe` ファイル)
- `cmd.exe` で利用可能なシステムコマンド

`npx.cmd`、`npm.cmd`、さらには (Microsoft Store からの) `python.cmd` などの Windows バッチファイルを実行するには、`cmd.exe` シェルが必要です。

#### 解決策: cmd.exe ラッパー {#_solution_cmd_exe_wrapper}

バッチファイルコマンドを `cmd.exe /c` でラップします：

***Windows の構成:***

```json
{
  "mcpServers": {
    "filesystem": {
      "command": "cmd.exe",
      "args": [
        "/c",
        "npx",
        "-y",
        "@modelcontextprotocol/server-filesystem",
        "C:\\Users\\username\\Desktop"
      ]
    }
  }
}
```

***Linux/macOS の構成:***

```json
{
  "mcpServers": {
    "filesystem": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-filesystem",
        "/Users/username/Desktop"
      ]
    }
  }
}
```

#### クロスプラットフォームのプログラムによる構成 {#_cross_platform_programmatic_configuration}

個別の構成ファイルを用意せずにクロスプラットフォームで動作させる必要があるアプリケーションの場合は、Spring Boot アプリケーションで OS 検出を使用します：

```java
@Bean(destroyMethod = "close")
@ConditionalOnMissingBean(McpSyncClient.class)
public McpSyncClient mcpClient() {
    ServerParameters stdioParams;

    if (isWindows()) {
        // Windows: cmd.exe /c npx アプローチ
        var winArgs = new ArrayList<>(Arrays.asList(
            "/c", "npx", "-y", "@modelcontextprotocol/server-filesystem", "target"));
        stdioParams = ServerParameters.builder("cmd.exe")
                .args(winArgs)
                .build();
    } else {
        // Linux/Mac: 直接 npx アプローチ
        stdioParams = ServerParameters.builder("npx")
                .args("-y", "@modelcontextprotocol/server-filesystem", "target")
                .build();
    }

    return McpClient.sync(new StdioClientTransport(stdioParams, McpJsonDefaults.getMapper()))
            .requestTimeout(Duration.ofSeconds(10))
            .build()
            .initialize();
}

private static boolean isWindows() {
    return System.getProperty("os.name").toLowerCase().contains("win");
}
```

::: info
`@Bean` によるプログラム的な構成を使用する場合は、JSON ファイルからの自動構成との競合を避けるために `@ConditionalOnMissingBean(McpSyncClient.class)` を追加してください。
:::

#### パスに関する考慮事項 {#_path_considerations}

***相対パス*** (移植性の観点から推奨):

```json
{
  "command": "cmd.exe",
  "args": ["/c", "npx", "-y", "@modelcontextprotocol/server-filesystem", "target"]
}
```

MCP サーバーは、アプリケーションのカレントワーキングディレクトリに基づいて相対パスを解決します。

***絶対パス*** (Windows ではバックスラッシュまたはエスケープされたスラッシュが必要です):

```json
{
  "command": "cmd.exe",
  "args": ["/c", "npx", "-y", "@modelcontextprotocol/server-filesystem", "C:\\Users\\username\\project\\target"]
}
```

#### cmd.exe を必要とする一般的な Windows バッチファイル {#_common_windows_batch_files_requiring_cmd_exe}

- `npx.cmd`、`npm.cmd` - Node パッケージマネージャー
- `python.cmd` - Python (Microsoft Store インストール)
- `pip.cmd` - Python パッケージマネージャー
- `mvn.cmd` - Maven ラッパー
- `gradle.cmd` - Gradle ラッパー
- カスタムの `.cmd` または `.bat` スクリプト

#### 参考実装 {#_reference_implementation}

OS を自動検出してクライアントを適切に構成する完全なクロスプラットフォーム MCP クライアント実装については、[Spring AI Examples - Filesystem](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/filesystem) を参照してください。

### Streamable-HTTP トランスポートプロパティ {#_streamable_http_transport_properties}

Streamable-HTTP および Stateless Streamable-HTTP MCP サーバーへの接続に使用されます。
接続は 2026-07-28 プロトコルリビジョンを使用することもできます。[MCP 2026-07-28 ("Modern") 接続](#mcp-modern-connections) を参照してください。

Streamable-HTTP トランスポートのプロパティのプレフィックスは `spring.ai.mcp.client.streamable-http` です：

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `connections` | 名前付き Streamable-HTTP 接続構成のマップ | - |
| `connections.[name].url` | MCP サーバーとの Streamable-Http 通信用のベース URL エンドポイント | - |
| `connections.[name].endpoint` | 接続に使用する streamable-http エンドポイント (URL サフィックスとして) | `/mcp` |

構成例：

```yaml
spring:
  ai:
    mcp:
      client:
        streamable-http:
          connections:
            server1:
              url: http://localhost:8080
            server2:
              url: http://otherserver:8081
              endpoint: /custom-sse
```

### SSE トランスポートプロパティ {#_sse_transport_properties}

Server-Sent Events (SSE) トランスポートのプロパティのプレフィックスは `spring.ai.mcp.client.sse` です：

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `connections` | 名前付き SSE 接続構成のマップ | - |
| `connections.[name].url` | MCP サーバーとの SSE 通信用のベース URL エンドポイント | - |
| `connections.[name].sse-endpoint` | 接続に使用する sse エンドポイント (URL サフィックスとして) | `/sse` |

構成例：

```yaml
spring:
  ai:
    mcp:
      client:
        sse:
          connections:
            # デフォルトの /sse エンドポイントを使用したシンプルな構成
            server1:
              url: http://localhost:8080
            # カスタム SSE エンドポイント
            server2:
              url: http://otherserver:8081
              sse-endpoint: /custom-sse
            # パスとトークンを含む複雑な URL (MCP Hub など)
            mcp-hub:
              url: http://localhost:3000
              sse-endpoint: /mcp-hub/sse/cf9ec4527e3c4a2cbb149a85ea45ab01
            # クエリパラメータ付きの SSE エンドポイント
            api-server:
              url: https://api.example.com
              sse-endpoint: /v1/mcp/events?token=abc123&format=json
```

#### URL 分割のガイドライン {#_url_splitting_guidelines}

完全な SSE URL がある場合は、ベース URL とエンドポイントパスに分割します：

| 完全な URL | 構成 |
| --- | --- |
| `\http://localhost:3000/mcp-hub/sse/token123` | `url: [localhost:3000`](http://localhost:3000`)<br> `sse-endpoint: /mcp-hub/sse/token123` |
| `\https://api.service.com/v2/events?key=secret` | `url: [api.service.com`](https://api.service.com`)<br> `sse-endpoint: /v2/events?key=secret` |
| `\http://localhost:8080/sse` | `url: [localhost:8080`](http://localhost:8080`)<br> `sse-endpoint: /sse` (またはデフォルトのため省略) |

#### SSE 接続のトラブルシューティング {#_troubleshooting_sse_connections}

**404 Not Found エラー:**

- URL の分割を確認する: ベース `url` にスキーム、ホスト、ポートのみが含まれていることを確認します
- `sse-endpoint` が `/` で始まり、完全なパスとクエリパラメータが含まれていることを確認します
- ブラウザや curl で完全な URL を直接テストし、アクセス可能であることを確認します

## 機能 {#_features}

### 同期/非同期クライアントタイプ {#_syncasync_client_types}

スターターは 2 種類のクライアントタイプをサポートしています：

- 同期 (Synchronous) - デフォルトのクライアントタイプ (`spring.ai.mcp.client.type=SYNC`)。ブロッキング操作を伴う従来の要求/応答 (request-response) パターンに適しています

***注意:*** SYNC クライアントは、同期 MCP アノテーション付きメソッドのみを登録します。非同期メソッドは無視されます。

- 非同期 (Asynchronous) - ノンブロッキング操作を伴うリアクティブアプリケーションに適しています。`spring.ai.mcp.client.type=ASYNC` を使用して構成します

***注意:*** ASYNC クライアントは、非同期 MCP アノテーション付きメソッドのみを登録します。同期メソッドは無視されます。

両タイプのツールは、ブロッキングの `ToolCallback` コントラクトを介して解決および呼び出しが行われます。モダン接続については [ブロッキング呼び出し](#_blocking_calls) を参照してください。

### クライアントスコープとセッション境界 {#client-scope-and-session-boundaries}

自動構成される `McpSyncClient` および `McpAsyncClient` Bean は、アプリケーションスコープのシングルトンです。
構成された MCP サーバー接続ごとに 1 つのクライアント Bean が作成され、その Bean はアプリケーションが処理するすべてのリクエストによって共有されます。

各クライアントは単一の MCP プロトコルセッションを表します。
セッションはそのライフタイム全体にわたってクライアント Bean にアタッチされたままとなり、サーバーがセッションを終了した場合 (HTTP 404) またはクライアントが閉じられた場合にのみ置き換えられます。

::: warning
**MCP セッションはユーザーごとの境界ではありません。**

`transportContextProvider(…)`、`McpSyncHttpClientRequestCustomizer`、または `WebClient` の `ExchangeFilterFunction` を介して伝播されるリクエストごとの資格情報はリクエストごとに適用され、呼び出し元のユーザーのIDでサーバーに到達します。
ただし、その下にある MCP プロトコルセッションは、そのクライアント Bean のすべての呼び出し元によって共有されたままです。
マルチユーザーアプリケーションでは、次の点を考慮する必要があります：

- `initialize` および `tools/list` のやり取りは、クライアントが接続したときに利用可能な任意のIDのもとで一度だけ行われ、後でツールを呼び出すユーザーのIDのもとでは行われません。
- MCP セッションのみをキーとするサーバー側の状態は、クライアント Bean のすべてのユーザーによって共有されます。
- サンプリングや elicitation などのサーバー起点インタラクションは共有ストリーム上に届き、ユーザーごとの属性情報は持ちません。

接続のどちら側であっても、MCP セッションをユーザーまたはテナントの境界として扱わないでください。
:::

これが問題になるかどうかは、接続先の MCP サーバーに依存します。
ステートレスなサーバー、および提供されたトークンからすべてのリクエストを承認しセッション上にユーザー固有の状態を保持しないステートフルなサーバーに対しては、共有クライアントで問題ありません。
以下のような場合は、ユーザーごとまたはテナントごとの個別セッションを検討してください：

- 探索 (discovery) が一度だけ実行され、すべてのユーザーに最初の呼び出し元のビューが表示されてしまうため、サーバーがIDによって `tools/list`、リソース、またはプロンプトをフィルタリングする場合。
- サーバーが作業ディレクトリ、サブスクリプション、ページネーションカーソル、キャッシュされたコンテキストなど、ユーザーにとって意味のある状態をセッション上に保持する場合。
- サンプリングや elicitation を使用し、それらのサーバー起点リクエストを特定のユーザーに紐付ける必要がある場合。
- サーバーがセッションごとに監査やレート制限を行う場合、またはデプロイ要件としてテナントがプロトコルセッションを共有してはならない場合。
- サードパーティのサーバーがセッションをどのように扱っているかを確認できない場合。

ユーザーごとまたはテナントごとに個別の MCP プロトコルセッションを必要とするアプリケーションは、プリンシパルごとに 1 つのトランスポートとクライアントを作成し、そのプリンシパルの作業が完了したときにそれを閉じるというライフサイクルを独自に管理する必要があります。
自動構成された Bean はこれには適しておらず、Spring AI はユーザーごとのクライアントプーリングを提供していません。
プログラムによるクライアント構築については、[Spring AI 自動構成の回避](./mcp-security.md#_working_around_spring_ai_autoconfiguration) を参照してください。
これはレガシープロトコルに適用されます。モダン接続にはセッションがなく、`client-scope=CUSTOM` で各ユーザーのクライアントを保持できます。[クライアントスコープとID](#_client_scope_and_identity) を参照してください。

### クライアントのカスタマイズ {#_client_customization}

自動構成では、コールバックインターフェースを介した広範なクライアント仕様のカスタマイズ機能が提供されます。これらのカスタマイザーを使用すると、リクエストのタイムアウトからイベント処理、メッセージ処理に至るまで、MCP クライアントの動作のさまざまな側面を構成できます。

#### カスタマイズのタイプ {#_customization_types}

以下のカスタマイズオプションが利用可能です：

- **リクエスト構成** - カスタムのリクエストタイムアウトを設定
- [**カスタムサンプリングハンドラー**](https://modelcontextprotocol.io/specification/2025-06-18/client/sampling) - サーバーがクライアントを介して LLM から LLM サンプリング (`completions` または `generations`) を要求するための標準化された方法。このフローにより、クライアントはモデルへのアクセス、選択、権限に対する制御を維持しながら、サーバーが AI 機能を活用できるようにします (サーバー側の API キーは不要です)。
- [**ファイルシステム (Roots) アクセス**](https://modelcontextprotocol.io/specification/2025-06-18/client/roots) - クライアントがファイルシステムの `roots` をサーバーに公開するための標準化された方法。
  Roots は、サーバーがファイルシステム内で操作できる境界を定義し、どのディレクトリやファイルにアクセスできるかをサーバーが把握できるようにします。
  サーバーは対応しているクライアントに roots のリストを要求でき、そのリストが変更されたときに通知を受け取ることができます。
- [**Elicitation ハンドラー**](https://modelcontextprotocol.io/specification/2025-06-18/client/elicitation) - インタラクション中にサーバーがクライアントを介してユーザーに追加情報を要求するための標準化された方法。
- **イベントハンドラー** - 特定のサーバーイベントが発生したときに通知を受け取るためのクライアント側ハンドラー：

  - ツール変更通知 - 利用可能なサーバーツールのリストが変更されたとき
  - リソース変更通知 - 利用可能なサーバーリソースのリストが変更されたとき
  - プロンプト変更通知 - 利用可能なサーバープロンプトのリストが変更されたとき
  - [**ロギングハンドラー**](https://modelcontextprotocol.io/specification/2025-06-18/server/utilities/logging) - サーバーが構造化されたログメッセージをクライアントに送信するための標準化された方法。
  - [**進捗ハンドラー**](https://modelcontextprotocol.io/specification/2025-06-18/basic/utilities/progress) - サーバーが構造化された進捗メッセージをクライアントに送信するための標準化された方法。

クライアントは最小ログレベルを設定することで、ログの詳細度を制御できます。

#### クライアントカスタマイズの例 {#_client_customization_example}

アプリケーションのニーズに応じて、同期クライアントの場合は `McpCustomizer<McpClient.SyncSpec>`、非同期クライアントの場合は `McpCustomizer<McpClient.AsyncSpec>` を実装できます。

::: code-group

```java [Sync]
@Component
public class CustomMcpSyncClientCustomizer implements McpClientCustomizer<McpClient.SyncSpec> {
    @Override
    public void customize(String serverConfigurationName, McpClient.SyncSpec spec) {

        // リクエストタイムアウト構成をカスタマイズ
        spec.requestTimeout(Duration.ofSeconds(30));

        // このクライアントがアクセスできるルート URI を設定
        spec.roots(roots);

        // メッセージ作成リクエストを処理するためのカスタムサンプリングハンドラーを設定
        spec.sampling((CreateMessageRequest messageRequest) -> {
            // サンプリングの処理
            CreateMessageResult result = ...
            return result;
        });

        // elicitation リクエストを処理するためのカスタム elicitation ハンドラーを設定
        spec.elicitation((ElicitRequest request) -> {
          // elicitation の処理
          return new ElicitResult(ElicitResult.Action.ACCEPT, Map.of("message", request.message()));
        });

        // 進捗通知を受信したときに通知されるコンシューマーを追加
        spec.progressConsumer((ProgressNotification progress) -> {
         // 進捗通知の処理
        });

        // ツールの追加や削除など、利用可能なツールが変更されたときに通知されるコンシューマーを追加
        spec.toolsChangeConsumer((List<McpSchema.Tool> tools) -> {
            // ツール変更の処理
        });

        // リソースの追加や削除など、利用可能なリソースが変更されたときに通知されるコンシューマーを追加
        spec.resourcesChangeConsumer((List<McpSchema.Resource> resources) -> {
            // リソース変更の処理
        });

        // プロンプトの追加や削除など、利用可能なプロンプトが変更されたときに通知されるコンシューマーを追加
        spec.promptsChangeConsumer((List<McpSchema.Prompt> prompts) -> {
            // プロンプト変更の処理
        });

        // サーバーからログメッセージを受信したときに通知されるコンシューマーを追加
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
        // 非同期クライアント構成をカスタマイズ
        spec.requestTimeout(Duration.ofSeconds(30));
    }
}
```

:::

`serverConfigurationName` パラメータは、カスタマイザーが適用され、MCP クライアントが作成される対象のサーバー構成の名前です。

MCP クライアントの自動構成は、アプリケーションコンテキスト内にあるすべてのカスタマイザーを自動的に検出して適用します。

### トランスポートのサポート {#_transport_support}

自動構成は複数のトランスポートタイプをサポートしています：

- Standard I/O (Stdio) (`spring-ai-starter-mcp-client` および `spring-ai-starter-mcp-client-webflux` によってアクティブ化)
- (HttpClient) HTTP/SSE および Streamable-HTTP (`spring-ai-starter-mcp-client` によってアクティブ化)
- (WebFlux) HTTP/SSE および Streamable-HTTP (`spring-ai-starter-mcp-client-webflux` によってアクティブ化)

### ツールフィルタリング {#_tool_filtering}

MCP Client Boot Starter は、`McpToolFilter` インターフェースを介した検出ツールのフィルタリングをサポートしています。これにより、MCP 接続情報やツールのプロパティなどのカスタム条件に基づいて、ツールを選択的に包含または除外できます。

ツールフィルタリングを実装するには、`McpToolFilter` インターフェースを実装する Bean を作成します：

```java
@Component
public class CustomMcpToolFilter implements McpToolFilter {

    @Override
    public boolean test(McpConnectionInfo connectionInfo, McpSchema.Tool tool) {
        // 接続情報とツールのプロパティに基づくフィルタロジック
        // ツールを含めるには true、除外するには false を返す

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

        return true; // デフォルトでは他のすべてのツールを含める
    }
}
```

`McpConnectionInfo` レコードは以下へのアクセスを提供します：

- `clientCapabilities` - MCP クライアントの機能
- `clientInfo` - MCP クライアントに関する情報 (名前とバージョン)
- `initializeResult` - MCP サーバーからの初期化結果

このフィルターは自動的に検出され、同期と非同期の両方の MCP ツールコールバックプロバイダーに適用されます。
カスタムフィルターが提供されない場合、デフォルトですべての検出されたツールが含まれます。

注: アプリケーションコンテキストで定義する `McpToolFilter` Bean は 1 つだけにしてください。
複数のフィルターが必要な場合は、それらを 1 つの複合フィルター実装にまとめてください。

### ツール名プレフィックス生成 {#mcp-tool-name-prefix-generation}

MCP Client Boot Starter は、`McpToolNamePrefixGenerator` インターフェースを介したカスタマイズ可能なツール名プレフィックス生成をサポートしています。この機能は、ツール名に一意のプレフィックスを追加することで、複数の MCP サーバーからツールを統合する際の名前の競合を回避するのに役立ちます。

デフォルトでは、カスタムの `McpToolNamePrefixGenerator` Bean が提供されない場合、スターターはすべての MCP クライアント接続にわたってツール名の一意性を保証する `DefaultMcpToolNamePrefixGenerator` を使用します。デフォルトのジェネレーターの動作は以下の通りです：

- 一意性を確保するために、既存のすべての接続とツール名を追跡する
- 英数字以外の文字をアンダースコアに置き換えてツール名をフォーマットする (例: `my-tool` は `my_tool` になる)
- 異なる接続間で重複するツール名が検出された場合、カウンタープレフィックスを追加する (例: `alt_1_toolName`、`alt_2_toolName`)
- スレッドセーフであり、冪等性 (idempotency) を維持する - (client, server, tool) の同じ組み合わせには常に同じ一意の名前が付けられる
- 最終的な名前が 64 文字を超えないようにする (必要に応じて先頭から切り詰める)

例：
* ツール `search` の最初の出現 → `search`
* 別の接続からのツール `search` の 2 回目の出現 → `alt_1_search`
* 特殊文字を含むツール `my-special-tool` → `my_special_tool`

独自の実装を提供することで、この動作をカスタマイズできます：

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

`McpConnectionInfo` レコードは、MCP 接続に関する包括的な情報を提供します：

- `clientCapabilities` - MCP クライアントの機能
- `clientInfo` - MCP クライアントに関する情報 (名前、タイトル、バージョン)
- `initializeResult` - サーバー情報を含む、MCP サーバーからの初期化結果

#### 組み込みプレフィックスジェネレーター {#_built_in_prefix_generators}

フレームワークにはいくつかの組み込みプレフィックスジェネレーターが用意されています：

- `DefaultMcpToolNamePrefixGenerator` - 重複を追跡し、必要に応じてカウンタープレフィックスを追加することでツール名の一意性を確保します (カスタム Bean が提供されない場合にデフォルトで使用されます)
- `McpToolNamePrefixGenerator.noPrefix()` - プレフィックスなしでツール名を返します (複数のサーバーが同じ名前のツールを提供している場合、競合が発生する可能性があります)

プレフィックス付加を完全に無効にして生のツール名を使用するには (複数の MCP サーバーを使用している場合は非推奨)、no-prefix ジェネレーターを Bean として登録します：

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
カスタムジェネレーター Bean が提供されない場合、`DefaultMcpToolNamePrefixGenerator` が自動的に使用されます。

::: warning
複数の MCP サーバーで `McpToolNamePrefixGenerator.noPrefix()` を使用すると、重複するツール名によって `IllegalStateException` が発生します。デフォルトの `DefaultMcpToolNamePrefixGenerator` は、重複するツール名に一意のプレフィックスを自動的に追加することでこれを防止します。
:::

::: info
このジェネレーターは、MCP 接続間でのみ名前の重複を排除します。ローカルの `@Tool` メソッドは認識しません。
ローカルとリモートの衝突ケース、およびどの呼び出しパスが実際にそれを防ぐかについては、[ローカルツールと MCP ツールの組み合わせ](../tools.md#combining-local-and-mcp-tools) を参照してください。
:::

### ツールコンテキストから MCP メタへのコンバーター {#_tool_context_to_mcp_meta_converter}

MCP Client Boot Starter は、`ToolContextToMcpMetaConverter` インターフェースを介して、Spring AI の [ToolContext](../tools.md#tool-context) から MCP ツール呼び出しメタデータへのカスタマイズ可能な変換をサポートしています。
この機能により、LLM が生成した呼び出し引数とともに、追加のコンテキスト情報 (ユーザー ID、シークレットトークンなど) をメタデータとして渡すことができます。

例えば、ツールコンテキストで MCP `progressToken` を [MCP Progress Flow](https://modelcontextprotocol.io/specification/2025-06-18/basic/utilities/progress#progress-flow) に渡し、長時間実行される操作の進行状況を追跡できます：

```java
ChatModel chatModel = ...

String response = ChatClient.create(chatModel)
        .prompt("Tell me more about the customer with ID 42")
        .toolContext(Map.of("progressToken", "my-progress-token"))
        .call()
        .content();
```

デフォルトでは、カスタムコンバーター Bean が提供されない場合、スターターは `ToolContextToMcpMetaConverter.defaultConverter()` を使用します。これは以下の処理を行います：

- MCP exchange キー (`McpToolUtils.TOOL_CONTEXT_MCP_EXCHANGE_KEY`) を除外する
- null 値のエントリを除外する
- その他のすべてのコンテキストエントリをメタデータとしてそのまま渡す

独自の実装を提供することで、この動作をカスタマイズできます：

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

#### 組み込みコンバーター {#_built_in_converters}

フレームワークには以下の組み込みコンバーターが用意されています：

- `ToolContextToMcpMetaConverter.defaultConverter()` - MCP exchange キーと null 値を除外します (カスタム Bean が提供されない場合にデフォルトで使用されます)
- `ToolContextToMcpMetaConverter.noOp()` - 空のマップを返し、事実上コンテキストからメタデータへの変換を無効にします

コンテキストからメタデータへの変換を完全に無効にするには：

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
カスタムコンバーター Bean が提供されない場合、デフォルトのコンバーターが自動的に使用されます。

### MCP ToolCallback 自動構成の無効化 {#_disable_the_mcp_toolcallback_auto_configuration}

MCP ToolCallback 自動構成はデフォルトで有効になっていますが、`spring.ai.mcp.client.toolcallback.enabled=false` プロパティで無効にすることができます。

無効にすると、利用可能な MCP ツールから `ToolCallbackProvider` Bean は作成されません。

## MCP 2026-07-28 ("Modern") 接続 {#mcp-modern-connections}

Streamable-HTTP 接続は、ステートレスで `initialize` ハンドシェイクのない [2026-07-28 MCP 仕様リビジョン](https://modelcontextprotocol.io/specification/2026-07-28) ("modern" プロトコル) を使用できます。
接続の `protocol` プロパティが `MODERN` の場合、その接続はモダンとなり、そのプロパティを持たない接続はレガシープロトコルのままになります。
レガシー接続とモダン接続は同じアプリケーション内で混在して使用でき、自動構成された `SyncMcpToolCallbackProvider` Bean はその両方のツールを返します。

```yaml
spring:
  ai:
    mcp:
      client:
        streamable-http:
          connections:
            billing:
              url: http://localhost:8081
            tickets:
              url: http://localhost:8080
              protocol: MODERN
```

モダンクライアントはサーバーに接続せずに作成されるため、`spring.ai.mcp.client.initialized` は適用されず、接続で `listen=true` が設定されていない限り起動時にモダンサーバーへ何も送信されません。[変更通知](#_change_notifications) を参照してください。
モダン接続では、両方のクライアントスターターで MCP Java SDK の JDK `HttpClient` トランスポートが使用されます。
このセクションで言及されている `McpClient`、`McpSyncClient`、`McpAsyncClient`、`McpHttpRequestCustomizer` などのクライアントおよびトランスポートの型は、同名のレガシークラスではなく、`io.modelcontextprotocol.modern.client` パッケージおよびその `transport` サブパッケージのものです。
サーバー側については、[MCP 2026-07-28 ("Modern") Servers](./mcp-modern-server-boot-starter-docs.md) を参照してください。

::: info
モダン接続には MCP Java SDK `2.2.0` 系列以降が必要です。
これらは両方のクライアントタイプで動作します。
以降のセクションではデフォルトの同期タイプについて説明します。`spring.ai.mcp.client.type=ASYNC` については [非同期クライアントタイプ](#_asynchronous_client_type) を参照してください。
:::

### モダン接続プロパティ {#_modern_connection_properties}

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `spring.ai.mcp.client.streamable-http.connections.[name].protocol` | 接続が使用するプロトコル: `LEGACY` または `MODERN`。 | `LEGACY` |
| `spring.ai.mcp.client.streamable-http.connections.[name].client-scope` | モダン接続を処理するクライアントの数。`PER_REQUEST` はツールが解決されるたびにクライアントを作成します (`ChatClient` はリクエストごとに 1 回解決します)。`SHARED` は、単一のIDでサーバーを呼び出すアプリケーション向けに起動時に 1 つのクライアントを作成します。`CUSTOM` は、アプリケーションの `SyncModernMcpClientScope` Bean (`type=ASYNC` の場合は `AsyncModernMcpClientScope`) に各リクエストのクライアント (ユーザーごとに 1 つなど) を選択させます。 | `PER_REQUEST` |
| `spring.ai.mcp.client.streamable-http.connections.[name].listen` | モダン接続のサーバーに対してリッスンストリームを開いたままにして、サーバーがツールの変更を報告すると保持されているツールリストが即座に破棄されるようにするかどうか。[変更通知](#_change_notifications) を参照。 | `false` |
| `spring.ai.mcp.client.request-timeout` | リクエストの送信からレスポンスの到着までの、サーバーとの 1 回のやり取りのタイムアウト。レガシークライアントでも同じプロパティが使用されます。 | `20s` |
| `spring.ai.mcp.client.modern.call-timeout` | すべてのやり取りと入力待ちを含む、呼び出し全体のタイムアウト。 | - |
| `spring.ai.mcp.client.modern.unreachable-cool-down` | 到達できなかったサーバーに対して、再度ツールを問い合わせるまでにどれだけの期間待機するか。この期間中はそのサーバーのツールは除外され、他の接続のツールは引き続き使用可能です。接続の失敗、リクエストのタイムアウト、レスポンスの喪失、またはサーバーが `5xx`、`408`、`429` ステータスで応答した場合、サーバーは到達不可とみなされます。`401`、`403`、`404` ステータスなどのその他の障害は呼び出し元にスローされ、アプリケーションがユーザーに再ログインを求めたり構成を修正したりできるようにします。ゼロを指定すると、リクエストごとにサーバーに問い合わせます。また、終了したリッスンストリームが再オープンされるまでの最大の待機時間でもあります (ただし最低 1 秒)。[変更通知](#_change_notifications) を参照。 | `30s` |

モダン接続の `endpoint` はその `url` に追加され、`url` 内のパスは維持されます: `http://host/api` と `/mcp` は `http://host/api/mcp` になります。
`url` のクエリはエンドポイントの後ろに残ります: `http://host/api?tenant=a` は `http://host/api/mcp?tenant=a` になります。

::: info
レガシーの JDK `HttpClient` トランスポートは、代わりに `url` に対してエンドポイントを解決するため、アドレス全体が `url` として機能します (例: `endpoint` なしの `https://host/mcp`)。
`protocol=MODERN` の場合、その接続は `https://host/mcp/mcp` にリクエストを送信することになり、起動時に警告がログ出力されます。
そのような接続をモダンプロトコルに変更する場合は、`url` を `https://host` に設定してください。
:::

### クライアントスコープとID {#_client_scope_and_identity}

モダンクライアントは 1 つの呼び出し元を表します。
セッションを保持せず、接続のすべてのクライアントが 1 つのトランスポートを共有するため、安価に作成できます。
接続の `client-scope` によって、その接続を処理するクライアントの数が決定されます：

- `PER_REQUEST` (デフォルト) は、接続のツールが解決されるたびにクライアントを作成します。
  `ChatClient` はリクエストごとに 1 回これらを解決するため、すべてのリクエストが独自のクライアントを取得し、そのリクエストのツールコールバックはそのクライアントを介してサーバーを呼び出します。
- `SHARED` は、アプリケーション起動時に 1 つのクライアントを作成し、すべてのリクエストでそれを使用します。
  アプリケーションがサービスアカウントなどの単一のIDでサーバーを呼び出す場合に使用します。
- `CUSTOM` は、各リクエストのクライアントをアプリケーションの `SyncModernMcpClientScope` Bean (`type=ASYNC` の場合は `AsyncModernMcpClientScope`) に問い合わせます。
  ユーザーごとに 1 つなど、独自の方法でクライアントを保持するために使用します。[カスタムクライアントスコープ](#_custom_client_scope) を参照してください。

レガシークライアントは常に共有されます。[クライアントスコープとセッション境界](#client-scope-and-session-boundaries) を参照してください。

::: warning
コールバックが返すものではなく、プロバイダーを `ChatClient` に登録してください: `ChatClient.builder(chatModel).defaultToolCallbacks(toolCallbackProvider)`。
Bean の作成時などに `getToolCallbacks()` から一度取得されたコールバックは、その 1 回の呼び出しのクライアントにバインドされたままになります。
:::

呼び出し元のIDは 2 つのステップでサーバーに到達します。
`McpClientCustomizer<McpClient.SyncBuilder>` Bean がクライアントの `transportContextProvider` を設定し、各呼び出しの `McpTransportContext` を提供します。
`McpHttpRequestCustomizer` Bean はすべてのモダン接続のトランスポートに追加され、そのコンテキストを HTTP ヘッダーに変換します：

```java
@Bean
McpClientCustomizer<McpClient.SyncBuilder> callerCustomizer() {
    return (connectionName, builder) -> {
        // クライアントの構築時に実行されます: PER_REQUEST の場合、ツールを解決するスレッド上で
        // 各リクエストにつき一度実行されます。
        McpTransportContext caller = McpTransportContext.create(Map.of("user", CurrentUser.name()));
        builder.transportContextProvider(() -> caller);
    };
}

@Bean
McpHttpRequestCustomizer accessTokenCustomizer(TokenService tokens) {
    return McpHttpRequestCustomizer.fromSync((request, headers, context) ->
            headers.set("Authorization", "Bearer " + tokens.accessToken((String) context.get("user"))));
}
```

`CurrentUser` と `TokenService` は、Spring Security コンテキストなど、アプリケーションが呼び出し元を認識してトークンを取得する方法を表しています。

`McpHttpAuthorizationErrorHandler` Bean が定義されている場合、`401` または `403` で応答されたリクエストを再送信するかどうかを決定します。
これが定義されていない場合、そのような応答は呼び出しを失敗させます。
それがツールリスト取得への応答である場合は `getToolCallbacks()` を失敗させ、アプリケーションがユーザーに再ログインを求められるようにします。

::: warning
呼び出し元によって異なる応答を返すサーバーの場合、呼び出し元間でクライアントを共有しないでください。
共有クライアントは最初の呼び出し元が受け取ったツールリストを保持し、その後に続くすべての呼び出し元にそれを返す可能性があります。

`client-scope=SHARED` の場合、クライアントカスタマイザーは起動時に一度だけ実行されます。
したがって、共有クライアントの `transportContextProvider` は呼び出しごとに呼び出し元を読み取る必要があり、上記の例のようにそれをキャプチャすることはできません。
:::

::: warning
同一アプリケーションの MCP サーバーから、`spring.ai.mcp.server.expose-mcp-client-tools=true` を使用してモダン接続のツールを再公開しないでください。
サーバーは起動時、リクエストの外部で一度だけツールコールバックを取得します。
そのため、ツールは呼び出し元なしでリストされ、コールバックはその一度の解決時のクライアントにバインドされたままになります。

その結果、サーバーのすべての呼び出し元は、ダウンストリームサーバーが呼び出し元なしに対して表示するツールを参照することになり、ツールは呼び出し元の代理なしで呼び出されます。
サービスアカウントなど、呼び出し元が存在しない場合にアプリケーションの資格情報を提供するクライアントカスタマイザーは、その資格情報をサーバーのすべての呼び出し元に貸し出すことになります。

独自のサーバーの呼び出し元のためにモダンサーバーのツールを呼び出すには、上記で説明したように、各リクエストの呼び出し元に対して独自のツールメソッド内でそれらを解決してください。
:::

#### ストリーミング応答 {#_streaming_responses}

`ChatClient.stream()` を使用すると、ツールは `stream()` を呼び出すスレッド上で解決され、モデルのツール呼び出しは後で Reactor スケジューラスレッド上で実行されます。
セキュリティコンテキストなど、呼び出し元スレッドにバインドされている値は、そのスレッド上では見えなくなります。

上記のカスタマイザーは安全です。
クライアントが構築される際、呼び出し元スレッド上で呼び出し元を読み取り、ツールコールバックはそのクライアントをツールを実行するスレッドへと伝播させます。

呼び出しごとにスレッドバインドされた値を読み取る `transportContextProvider` は、スケジューラスレッド上で呼び出し元を参照できません。
これは、スレッドから呼び出し元を取得するすべての `SHARED` 接続に当てはまります。
そのようなアプリケーションは、呼び出し元をツール実行スレッドへと自前で伝播させる必要があります。

#### カスタムクライアントスコープ {#_custom_client_scope}

組み込みスコープはいずれも、呼び出し元ごとの `private` ツールリストを保持しません: `PER_REQUEST` は何も保持せず、`SHARED` はすべての呼び出し元に対して 1 つのクライアントを持ちます。
`client-scope=CUSTOM` が設定された接続は、クライアントの選択を `SyncModernMcpClientScope` Bean に委ねます。
この Bean は、接続と、その接続のすべてのクライアントと同様に構成された (タイムアウト、アノテーション付きハンドラー、クライアントカスタマイザーを含む) 新しいクライアントを構築するファクトリを受け取ります。
以下のスコープは、ユーザーごとに 1 つのクライアントを保持します：

```java
@Bean
SyncModernMcpClientScope perUserClientScope() {
    Map<String, McpSyncClient> clients = new ConcurrentHashMap<>();
    return (connection, clientFactory) -> clients.computeIfAbsent(
            connection.name() + "/" + CurrentUser.name(), key -> clientFactory.get());
}
```

```yaml
spring:
  ai:
    mcp:
      client:
        streamable-http:
          connections:
            tickets:
              url: http://localhost:8080
              protocol: MODERN
              client-scope: CUSTOM
```

ユーザーのクライアントは、そのユーザーの `private` リストをその `ttlMs` の期間保持するため、ツールはリクエストごとではなくユーザーごとに一度リストされます。
スコープは、接続のツールが解決されるたびにそれを解決するスレッド上で呼び出され、そのリクエストのツールコールバックはスコープが返したクライアントを介してサーバーを呼び出します。
接続が `client-scope=CUSTOM` を設定し、`SyncModernMcpClientScope` Bean (`type=ASYNC` の場合は `AsyncModernMcpClientScope`) が定義されていない場合、起動は失敗します。
スコープは、ファクトリが構築したクライアント (新しいもの、または以前の呼び出しから保持されているもののいずれか) を返す必要があります。

スコープを作成する際は、以下の点に注意してください：

- **接続:** 1 つのスコープ Bean が `client-scope=CUSTOM` を持つすべての接続を処理します。
  例のキーのように、接続ごとにクライアントを保持してください。
  別の接続用に構築されたクライアントはその接続のサーバーにリクエストを送信することになるため、`IllegalStateException` で拒否されます。
- **クライアント数:** スコープは、保持するクライアントの数と保持期間を決定します。
  クライアントは解放が必要なリソースを保持しないため、不要になったクライアントは単に破棄されます。
  アイドル状態のエントリを削除するキャッシュなどを使用して、ユーザー数に応じて増大するレジストリに上限を設けてください。
- **資格情報:** 保持されたクライアントは、それが構築されたリクエストよりも長く生存します。
  クライアントカスタマイザーは、上記の `callerCustomizer` のようにクライアントの構築時に呼び出し元が誰であるかをキャプチャできますが、有効期限が切れる資格情報はキャプチャできません。
  上記の `accessTokenCustomizer` のように、呼び出しごとにその呼び出し元の現在のトークンを読み取ってください。
- **変更されたツール:** リッスンストリームが接続のリストを破棄すると、接続のすべてのクライアントは次回ツールをリストする際にサーバーに問い合わせます。
  ツールコールバックプロバイダーの `invalidateCache()` および `McpToolsChangedEvent` はレガシークライアントにのみ適用され、モダン接続のリストは破棄されません。
- **アプリケーションの処理:** リッスンストリームや、list-changed メソッドの前に行われるリスト取得に対しては、スコープは呼び出されません。
  これらはリクエストの外部で同じファクトリを使用して構築された独自のクライアントを使用するため、呼び出し元が存在しない場合にスコープがクライアントを求められることはありません。

### ツールリスト {#_tool_listings}

モダン接続のツールは、リクエストがツールを解決するときにリストされ、リストのすべてのページが読み取られます。
サーバーは、リストとともに送信する `ttlMs` と `cacheScope` によって、以降のリクエストのためにリストを保持してよいかどうかを決定します：

| サーバーからのリスト | `PER_REQUEST` 接続 | `SHARED` 接続 |
| --- | --- | --- |
| `ttlMs` がゼロ | リクエストごとに再度リストされます。 | リクエストごとに再度リストされます。 |
| `ttlMs` がゼロ超、`cacheScope` が `public` | `ttlMs` の期間保持され、すべてのリクエストで使用されます。 | `ttlMs` の期間保持され、すべてのリクエストで使用されます。 |
| `ttlMs` がゼロ超、`cacheScope` が `private` | リストが呼び出し元によって異なる可能性があるため、リクエストごとに再度リストされます。 | 共有クライアントによって `ttlMs` の期間保持されます。 |

`client-scope=CUSTOM` が設定された接続は、そのクライアントが類似するスコープと同様に動作します。例えばユーザー向けに保持されているクライアントは、共有クライアントと同様に `ttlMs` の期間 `private` リストを保持し、1 回のリクエスト用に構築されたクライアントは何も保持しません。

保持されたリストは、`tools/list` リクエストを節約するだけです。
ツール呼び出しは常に、それを行うリクエストのクライアントを介してサーバーに送信されます。
サーバーのツールの変更は、保持されたリストの `ttlMs` が経過した時点、または接続がサーバーの変更をリッスンしている場合は即座に反映されます。[変更通知](#_change_notifications) を参照してください。

::: tip
Spring AI のモダンサーバーは、別段の構成がない限りゼロの `ttlMs` と `private` の `cacheScope` を送信するため、デフォルトではツールはリクエストごとにリストされます。
サーバーがすべての呼び出し元に同じツールを提供する場合は、サーバー側で `spring.ai.mcp.server.modern.list-ttl` と `spring.ai.mcp.server.modern.list-cache-scope=PUBLIC` の両方を設定してください。[その構成プロパティ](./mcp-modern-server-boot-starter-docs.md#_configuration_properties) を参照してください。
:::

::: info
`PER_REQUEST` 接続は、サーバーがゼロ超の `ttlMs` で許可している場合でも、`private` リストを保持できません。
そのような接続に対しては、`INFO` メッセージが一度ログ出力されます。
アプリケーションが単一のIDでサーバーを呼び出す場合は、接続に `client-scope=SHARED` を設定してください。
ユーザーごとにリストを保持するには、`client-scope=CUSTOM` を設定します。[カスタムクライアントスコープ](#_custom_client_scope) を参照してください。
:::

### 変更通知 {#_change_notifications}

モダンサーバーは、クライアントが開いたままにしている長期有効なリクエストであるリッスンストリーム上でツールの変更を報告します。
`listen=true` を設定した接続はそのようなストリームを持ち、サーバーがツールの変更を報告すると即座に、その接続の保持されていたツールリストが破棄されます：

```yaml
spring:
  ai:
    mcp:
      client:
        streamable-http:
          connections:
            tickets:
              url: http://localhost:8080
              protocol: MODERN
              listen: true
```

ストリームは、サーバーを待つことなくアプリケーションの起動完了時にオープンされます。
到達できないサーバー、またはリッスンストリームを提供しないサーバーであっても、起動が失敗することはありません。
終了したストリームや開くことができなかったストリームは、1 秒後に再オープンされます。
それでも失敗する場合、それ以降の各試行は、`spring.ai.mcp.client.modern.unreachable-cool-down` 時間を上限として、前回の 2 倍の時間待機します。
ストリームがその期間稼働し続けると、待機時間はリセットされます。
そのため、短い中断はすぐに解消され、ダウンしたままのサーバーやリッスンストリームを提供しないサーバーに対しては、ツールリスト取得が問い合わせる頻度を超えて問い合わせが行われることはありません。
ストリームが確立されたとき、または確立されていたストリームが終了したときは常に、報告されない変更があった可能性があるため、保持されていたリストは破棄されます。
確立できないストリームは、保持されているリストを変更しません。
ストリームの有無にかかわらず、変更が気付かれない最長期間はリストの `ttlMs` のままです。

`listen=true` のない接続はストリームを開かず、起動時にそのサーバーへ何も送信されません。
リッスンが有効に機能するのは、ツールリストが保持される接続 (パブリックリストを持つ接続、`client-scope=SHARED` を持つ接続、またはクライアントを保持する `CUSTOM` スコープを持つ接続) のみです。
このプロパティは、プロパティで構成されたモダン接続に適用されます。
これを設定したレガシー接続に対しては警告がログ出力され、アプリケーションが `NamedModernClientMcpTransport` Bean として提供する接続はリッスンを行いません。

アプリケーションは、`SyncModernMcpChangeListener` Bean を使用して自身で変更を検知できます：

```java
@Bean
SyncModernMcpChangeListener toolChangeLogger() {
    return (connection, event) -> logger.info("The server of {} reported {}", connection.name(), event);
}
```

また、`SyncModernMcpChangeSubscriber` Bean を自前で定義して、リッスンストリームを持つ接続を選択することもできます。

::: warning
リッスンストリームは呼び出し元ではなく、アプリケーションに属します。
これはリクエストの外部で、独自のクライアントによって、または `client-scope=SHARED` の場合は共有クライアントによって開かれるため、`transportContextProvider` および `McpHttpRequestCustomizer` Bean はそれに対する呼び出し元を参照しません。
サーバーは、アプリケーションの資格情報で、または資格情報なしでストリームを受け入れる必要があります。
セキュリティコンテキストなどから呼び出し元を読み取るクライアントカスタマイザーは、呼び出し元が存在しない場合に対処できる必要があります。
:::

[MCP クライアントアノテーション](#_mcp_client_annotations) で説明されている `@McpToolListChanged`、`@McpPromptListChanged`、および `@McpResourceListChanged` メソッドは、`listen=true` を設定したモダン接続に対して呼び出されます。
メソッドがそれらについての通知を必要とする場合、ストリームはプロンプトおよびリソースリストの変更もリッスンします。
`listen=true` のないモダン接続を指定したメソッドは呼び出されず、起動時に警告がログ出力されます。
同期クライアントタイプは同期メソッドのみを呼び出すため、`Mono` を返すメソッドについても同様です。
非同期クライアントタイプは代わりにリアクティブメソッドを呼び出します。[リアクティブ変更通知](#_reactive_change_notifications) を参照してください。

```java
@McpToolListChanged(clients = { "billing", "tickets" })
public void toolsChanged(List<McpSchema.Tool> tools) {
    logger.info("The server now has {} tools", tools.size());
}
```

1 つのメソッドが両方のプロトコルの接続に対応でき、いずれかのスキーマタイプのリストを受け取ることができます。
モダンサーバーが報告する変更にはリストが含まれていないため、まずツール、プロンプト、またはリソースがリスト取得されます。
リッスンストリームがアプリケーションのために開かれるのと同様に、これらはアプリケーションのためにリストされます。呼び出し元ごとに異なる応答を返すサーバーに対しては、呼び出し元なしで問い合わせが行われます。
メソッドのスキーマタイプが受け付けないツール、プロンプト、またはリソース (レガシータイプの場合の名前のないリソースなど) はリストから除外され、ログに記録されます。

メソッドは次の 2 つのケースで呼び出されます：

- **報告された変更:** サーバーがツール、プロンプト、またはリソースのリストが変更されたことを報告したとき。
- **ストリームの再確立:** ストリームが終了し、新しいストリームが確立されたとき。
  別のツールで再起動された場合のように、その間にサーバーが何を行ったかは報告されていないため、メソッドは現在のリストで呼び出されます。

これらは接続の最初のストリームに対しては呼び出されず、サーバーに到達できない間も呼び出されません。
メソッドはツールコールバックプロバイダーが保持していたリストを破棄した後に呼び出されるため、プロバイダーにツールを要求すると新しいツールが取得されます。

::: info
アプリケーションの `SyncModernMcpChangeSubscriber` Bean を使用すると、そのサブスクライバーの接続に対してメソッドが呼び出され、サブスクライバーがストリームでプロンプトやリソースをリッスンするかどうかを決定します。その `connection(connection, promptsChanged, resourcesChanged)` ビルダーメソッドを参照してください。
:::

### ツール名とフィルタリング {#_tool_names_and_filtering}

モダン接続のツールには `<connection>_<tool>` という名前が付けられます (例: `tickets` 接続の `search` ツールの場合は `tickets_search`)。
ツール名に使用できない文字は削除され、ハイフンはアンダースコアになります。
64 文字を超える名前は、接続名を含む先頭部分が保持され、2 つの長い名前が異なる状態を維持できるように接続名とツール名から派生した 8 文字で終わります。
ツールの名前付けを変更するには、`McpModernToolNamePrefixGenerator` Bean を定義します：

```java
@Bean
McpModernToolNamePrefixGenerator modernToolNames() {
    return McpModernToolNamePrefixGenerator.noPrefix();
}
```

レガシーおよびモダンのツールを合わせて同じ名前になった 2 つのツールがあると、`IllegalStateException` でツールの解決が失敗します。

`McpModernToolFilter` Bean は、モダン接続のどのツールを公開するかを決定します。
これは、接続 (名前を含む) とツールを受け取ります：

```java
@Bean
McpModernToolFilter modernToolFilter() {
    return (connection, tool) -> !(connection.name().equals("tickets") && tool.name().startsWith("admin_"));
}
```

[ツールフィルタリング](#_tool_filtering) および [ツール名プレフィックス生成](#mcp-tool-name-prefix-generation) で説明されている `McpToolFilter` および `McpToolNamePrefixGenerator` Bean はレガシープロトコルの型を受け取るため、モダン接続には適用されません：

- `McpToolFilter` Bean を定義しておりモダン接続を持つアプリケーションは、`McpModernToolFilter` Bean も定義する必要があり、そうでない場合は起動に失敗します。
  `McpModernToolFilter.acceptAll()` はすべてのツールを公開します。
- `McpModernToolNamePrefixGenerator` Bean のないカスタム `McpToolNamePrefixGenerator` Bean は警告をログ出力し、モダンツールは `<connection>_<tool>` という名前のままになります。

単一の `McpModernToolFilter` Bean と単一の `McpModernToolNamePrefixGenerator` Bean を定義してください。
フィルターが気付かぬうちに破棄されないようにするため、いずれかが `@Primary` としてマークされていない限り、これらのタイプの複数の Bean が存在すると起動に失敗します。

`ToolContextToMcpMetaConverter` Bean は両方のプロトコルに適用されます。
モダンツールの呼び出しでは、`progressToken` エントリおよびキーが `io.modelcontextprotocol/` で始まるエントリはクライアント自身が設定するため除外されます。

### Elicitation および進捗ハンドラー {#_elicitation_and_progress_handlers}

[MCP クライアントアノテーション](#_mcp_client_annotations) で説明されている `@McpElicitation` および `@McpProgress` メソッドは、モダン接続にも対応します。
メソッドはその `clients` 属性が指定する接続を、どのプロトコルを使用しているかに関係なく処理するため、1 つのメソッドでレガシーサーバーとモダンサーバーの両方に応答できます：

```java
@McpElicitation(clients = { "billing", "tickets" })
public ElicitResult confirm(ElicitRequest request) {
    boolean confirmed = askUser(request.message());
    return new ElicitResult(confirmed ? Action.ACCEPT : Action.DECLINE, Map.of("confirmed", confirmed));
}

@McpProgress(clients = { "billing", "tickets" })
public void progress(ProgressNotification notification) {
    logger.info("{} of {}: {}", notification.progress(), notification.total(), notification.message());
}
```

ハンドラーメソッドは、上記のようにレガシープロトコルのスキーマ型 (`io.modelcontextprotocol.spec.McpSchema`) を受け取ることも、モダンリビジョンのスキーマ型 (`io.modelcontextprotocol.modern.McpSchema`) を受け取ることもできます。
リクエストまたは通知はメソッドが受け取る型に変換され、メソッドの応答は元の型に逆変換されます。ただし 2 つの制限があります：

- レガシー型を受け取るメソッドは、モダン接続のフォーム elicitation リクエストには応答しますが、URL elicitation リクエストには応答しません。これはレガシーの `ElicitUrlRequest` がモダンプロトコルには存在しない `elicitationId` を必要とするためです。
  モダン接続の URL リクエストに応答するには、モダンな `ElicitUrlRequest` またはモダンな `ElicitRequest` を受け取ります。
- レガシーの `ElicitResult` の `_meta` はモダンサーバーには送信されません (モダンサーバーの結果には `_meta` がないため)。

接続は、フォームリクエスト用と URL リクエスト用にそれぞれ 1 つの `@McpElicitation` メソッドを持つことができます (例: `ElicitFormRequest` を受け取るメソッドと、モダンな `ElicitUrlRequest` を受け取るメソッド)。
汎用的な `ElicitRequest` を受け取るメソッドは両方の種類のリクエストに対応するため、指定された接続における唯一の elicitation メソッドである必要があります。
レガシー接続は、そのメソッドが受け取るリクエストの種類 (フォーム elicitation、およびそのメソッドの 1 つが URL リクエストのみを受け取る場合の URL elicitation) を宣言します。

モダンクライアントは、自身がハンドラーを持つ elicitation モードを宣言し、進捗ハンドラーを持つ場合にのみサーバーに進捗を要求します。
したがって、`@McpElicitation` メソッドまたはクライアントカスタマイザーによって設定されたフォーム elicitation ハンドラーを持たない接続では、フォーム elicitation を必要とするサーバーツールは拒否されます。

モダン接続では、elicitation はサーバーからのリクエストではありません。
サーバーは必要な入力を伴ってツール呼び出しに応答し、クライアントがハンドラーを呼び出し、その回答を付けて再度ツール呼び出しを送信します。
elicitation ハンドラーはツールを呼び出すスレッド上で実行され、進捗ハンドラーは別のスレッド上で実行されます。

ハンドラーメソッドは、追加パラメータとして、自身が処理するツール呼び出しの `ToolContext` を受け取ることができます。
モダン接続の場合、ハンドラーはツール呼び出しごとに設定されるため、メソッドはそのリクエストがどの呼び出し (ひいてはどのユーザー) に属しているかを把握できます：

```java
@McpElicitation(clients = "tickets")
public ElicitResult confirm(ElicitFormRequest request, ToolContext toolContext) {
    String user = (String) toolContext.getContext().get("user");
    boolean confirmed = askUser(user, request.message());
    return confirmed ? ElicitResult.accept(Map.of("confirmed", true)) : ElicitResult.decline();
}
```

アプリケーションはリクエストとともにツールコンテキストを提供します (例: `chatClient.prompt(…).toolContext(Map.of("user", userName))`)。
これは、ハンドラーがリクエストのスレッド上で実行されないストリーミング応答でも機能します。
Spring AI が行うツール呼び出しにリクエストが属していない場合 (elicitation リクエストや進捗通知がツール呼び出しに関連付けられていないレガシー接続の場合や、アプリケーションが直接使用するモダンクライアントの場合)、`ToolContext` は `null` になります。

::: warning
`ToolContextToMcpMetaConverter` Bean が別の決定をしない限り、`ToolContext` のエントリはツール呼び出しの `_meta` 内でサーバーにも送信されます。
ツールコンテキストにサーバーに見せてはならないデータが含まれている場合は、`ToolContextToMcpMetaConverter.noOp()` Bean を定義してください。[ツールコンテキストから MCP メタへのコンバーター](#_tool_context_to_mcp_meta_converter) を参照してください。
:::

接続のツール呼び出しにおいて、その接続を指定するアノテーション付きメソッドは、`McpClientCustomizer<McpClient.SyncBuilder>` Bean によって設定されたハンドラーよりも優先されます。
アノテーション付きメソッドで指定されていない接続については、カスタマイザーで `formElicitation(…)`、`urlElicitation(…)`、または `progress(…)` を設定してください。

`SyncModernMcpToolCallCustomizer` Bean は、モダン接続の各ツール呼び出しをその呼び出しの `ToolContext` を使用してカスタマイズします。
このような Bean は、呼び出しに対してアノテーション付きハンドラーが設定された後にその順序で適用されるため、1 回の呼び出しに対するハンドラーを置き換えたり、タイムアウトなど呼び出しに依存するその他の項目を設定したりできます：

```java
@Bean
SyncModernMcpToolCallCustomizer reportTimeout() {
    return (connection, toolSpec, toolContext) -> connection.name().equals("reports")
            ? toolSpec.roundTimeout(Duration.ofMinutes(5)) : toolSpec;
}
```

モダン接続を指定しているもののそれを処理できないハンドラーメソッド (レガシーの `ElicitUrlRequest` のみを受け取る `@McpElicitation` メソッドや、同期ではないハンドラーメソッドなど) は、起動時に警告として報告されます。

::: info
`@McpSampling` および `@McpLogging` メソッドはモダン接続では呼び出されず、起動時に警告がログ出力されます。
モダンクライアントはサンプリングもロギングもサポートしていません。
`@McpToolListChanged`、`@McpPromptListChanged`、および `@McpResourceListChanged` メソッドについては、[変更通知](#_change_notifications) を参照してください。
:::

### 非同期クライアントタイプ {#_asynchronous_client_type}

`spring.ai.mcp.client.type=ASYNC` の場合、モダン接続は MCP Java SDK の非同期クライアントを使用し、`AsyncMcpToolCallbackProvider` Bean はレガシークライアントのツールとともにモダン接続のツールを返します。
接続プロパティは同一です: `protocol`、`client-scope`、`listen`、およびグローバルの `spring.ai.mcp.client.modern` プロパティです。

ツールは引き続き `ToolCallback` コントラクトを介して解決および呼び出しが行われ、結果が得られるまでブロックします。[ブロッキング呼び出し](#_blocking_calls) を参照してください。

接続をカスタマイズする Bean には非同期用のものが存在します：

| 同期タイプ | 非同期タイプ | 目的 |
| --- | --- | --- |
| `McpClientCustomizer<McpClient.SyncBuilder>` | `McpClientCustomizer<McpClient.AsyncBuilder>` | 各クライアントをカスタマイズする。 |
| `SyncModernMcpClientScope` | `AsyncModernMcpClientScope` | `client-scope=CUSTOM` の接続に対してリクエストのクライアントを選択する。 |
| `SyncModernMcpToolCallCustomizer` | `AsyncModernMcpToolCallCustomizer` | 各ツール呼び出しをカスタマイズする。 |
| クライアントの `transportContextProvider` | `AsyncModernMcpTransportContextProvider` | リクエストの呼び出し元を提供する。 |
| `SyncModernMcpChangeListener` | `AsyncModernMcpChangeListener` | サーバーが報告する変更を検知する。 |
| `SyncModernMcpChangeSubscriber` | `AsyncModernMcpChangeSubscriber` | リッスンストリームを開いたまま維持する。 |

`McpModernToolFilter`、`McpModernToolNamePrefixGenerator`、および `McpHttpRequestCustomizer` Bean は両方のタイプに適用されます。

#### ID {#_identity}

非同期クライアントは呼び出し元を保持しません。
各リクエストの呼び出し元を Reactor コンテキストから読み取りますが、ツールの解決はそれを持たないブロッキング呼び出しです。
呼び出し元を提供するには、`AsyncModernMcpTransportContextProvider` Bean を定義します：

```java
@Bean
AsyncModernMcpTransportContextProvider callerProvider() {
    // ツールが解決される際、それを解決するスレッド上で呼び出されます。
    return connection -> McpTransportContext.create(Map.of("user", CurrentUser.name()));
}
```

この Bean は、接続のツールが解決されるたびに問い合わせを受けます (`ChatClient` はリクエストごとに 1 回これを行います)。
これが返したコンテキストはツールリスト取得に付随し、そのリクエストのツールコールバックがそれを保持するため、後で別のスレッド上で実行されるツールであっても、その呼び出し元の代理として呼び出されます。
`McpHttpRequestCustomizer` Bean は、同期タイプの場合と同様に、そのコンテキストを HTTP ヘッダーに変換します。

この Bean は呼び出し元の唯一の情報源であるため、リスト取得とツール呼び出しは常に同じ呼び出し元に対して送信されます。
この Bean がない場合、またはこれが `McpTransportContext.EMPTY` を返す場合、両方とも呼び出し元なしで送信されます。

::: info
チャット呼び出しの Reactor コンテキスト内の `McpTransportContext` は使用されません。
同一アプリケーションの MCP サーバーが処理しているリクエストなど、他者に属している可能性があるため、別のサーバーに伝播させてはなりません。
:::

::: warning
呼び出し元によって異なる応答を返すサーバーに対して、この Bean を `client-scope=SHARED` と組み合わせないでください。
共有クライアントは、呼び出し元が誰であるかに関係なくすべてのリクエストに対して `private` なツールリストを保持するため、この組み合わせに対しては起動時に警告がログ出力されます。
`PER_REQUEST`、または各呼び出し元のクライアントを保持する `AsyncModernMcpClientScope` を持つ `CUSTOM` を使用してください。
:::

#### リアクティブハンドラー {#_reactive_handlers}

`@McpElicitation` および `@McpProgress` メソッドは、[Elicitation および進捗ハンドラー](#_elicitation_and_progress_handlers) で説明されているように、非同期モダン接続にも対応します。
非同期クライアントタイプでは、これらはリアクティブメソッドになります: elicitation メソッドはその結果の `Mono` を返し、進捗メソッドは `Mono<Void>` を返します。

```java
@McpElicitation(clients = "tickets")
public Mono<StructuredElicitResult<Confirmation>> confirm(McpSchema.ElicitRequest request, ToolContext toolContext) {
    return askTheUser(toolContext, request.message())
        .map(confirmed -> new StructuredElicitResult<>(ElicitResult.Action.ACCEPT, new Confirmation(confirmed), null));
}

@McpProgress(clients = "tickets")
public Mono<Void> progress(ProgressParams progress) {
    return Mono.fromRunnable(() -> logger.info("{} {}", progress.progress(), progress.message()));
}
```

この例では、`StructuredElicitResult` が使用するレガシースキーマ型 (`io.modelcontextprotocol.spec.McpSchema`) を受け取るため、フォームリクエストにのみ応答します。
同期メソッドと同様に、メソッドはいずれかのプロトコルのスキーマ型と、オプションで自身が処理するツール呼び出しの `ToolContext` を受け取ることができます。
非同期タイプの場合、接続は 1 つの elicitation メソッドを持ちます。モダンな `ElicitRequest` を受け取るメソッドは、フォームリクエストと URL リクエストの両方に応答します。
非同期モダン接続を指定しているもののそれを処理できないメソッド (同期メソッドなど) は、起動時に警告として報告されます。

#### リアクティブ変更通知 {#_reactive_change_notifications}

`listen=true` を設定した接続は、[変更通知](#_change_notifications) で説明されているように、非同期タイプでもリッスンストリームを開いたまま維持します。
ツールコールバックプロバイダーはサーバーが変更を報告したときに保持されていたツールリストを破棄し、リアクティブな `@McpToolListChanged`、`@McpPromptListChanged`、および `@McpResourceListChanged` メソッドがサーバーのアイテムとともに呼び出されます：

```java
@McpToolListChanged(clients = "tickets")
public Mono<Void> toolsChanged(List<McpSchema.Tool> tools) {
    return Mono.fromRunnable(() -> logger.info("The tickets server now has {} tools", tools.size()));
}
```

list-changed メソッドは `Mono<Void>` を返し、いずれかのプロトコルのスキーマ型でリストを受け取ることができます。

アプリケーションは `AsyncModernMcpChangeListener` Bean を使用して自身で変更を検知できます。この Bean のメソッドは、リスナーの処理が完了したときに完了する `Mono` を返します：

```java
@Bean
AsyncModernMcpChangeListener toolChangeLogger() {
    return (connection, event) -> Mono.fromRunnable(() -> logger.info("{} reported {}", connection.name(), event));
}
```

リスナーとメソッドは順次通知され、ある接続からの報告は到着順に通知されます: すべてのリスナーが前回の報告の処理を完了したときに次の報告が通知されます。
リスナーはブロックしてはなりません。
完了しない `Mono` は、保持されているツールリストの破棄を含め、その接続の以降の報告を滞らせるため、ハングする可能性のある呼び出しにはタイムアウトを設定してください。

ここでもリッスンストリームはアプリケーションに属します: `AsyncModernMcpTransportContextProvider` Bean はそれに対して問い合わせを受けず、list-changed メソッド用のアイテムは呼び出し元なしでリストされます。
非同期モダン接続を指定する同期 list-changed メソッドは呼び出されず、起動時に警告がログ出力されます。

### ブロッキング呼び出し {#_blocking_calls}

モダン接続のツールを解決する際、サーバーからツールがリスト取得されますが、`ToolCallbackProvider` コントラクトにより、これは両方のクライアントタイプでブロッキング呼び出しとなります。
そのため、ブロックが許可されたスレッド上で行われる必要があります。
WebFlux アプリケーションのイベントループなど、ノンブロッキングスレッド上では、接続名とスレッド名を明示した `IllegalStateException` で失敗します。

`ChatClient` は呼び出しの開始時にツールを解決するため、ブロック可能なスレッド上で開始してください：

```java
Flux<String> answer = Flux.defer(() -> chatClient.prompt(question).stream().content())
    .subscribeOn(Schedulers.boundedElastic());
```

プロバイダーが保持するリスト (`cacheScope=PUBLIC` かつ `ttlMs` 期間内) は、リクエストもブロッキング呼び出しも必要としません。
同期クライアントタイプの場合、リクエストよりも長く生存するクライアントが保持するリスト (`client-scope=SHARED`、またはクライアントを保持する `CUSTOM` スコープ) についても同様です。
ツール呼び出し自体は、Spring AI がツールを実行するスレッド (ブロック可能) 上で実行されます。

ツールを自前で実行するアプリケーションは、同様にブロック可能なスレッド上で実行する必要があります。
非同期クライアントタイプの場合、ノンブロッキングスレッド上でのツール呼び出しは、サーバーに何も送信される前に `IllegalStateException` で失敗します。
この失敗はツールエラーではないため、モデルに再試行が要求されることはありません。

### 接続タイムアウト {#_connect_timeout}

接続を確立する時間は、`spring.ai.mcp.client.request-timeout` ではなくトランスポートの接続タイムアウトによって制限されます。
MCP Java SDK ではデフォルトで 10 秒です。
これに対応するプロパティはありません。
接続名を受け取る `McpClientCustomizer<HttpClientMcpTransport.Builder>` Bean を使用して設定します：

```java
@Bean
McpClientCustomizer<HttpClientMcpTransport.Builder> connectTimeoutCustomizer() {
    return (name, builder) -> builder.connectTimeout(Duration.ofSeconds(2));
}
```

接続タイムアウトは、ホストが応答しないサーバーに対してリクエストが待機する時間を決定します。
ツールを解決する最初のリクエストは接続タイムアウトまで待機し、その後サーバーは `unreachable-cool-down` 時間の間放置されます。
接続タイムアウトを短くすると、その最初の待機時間が短縮されます。

::: info
接続タイムアウトはトランスポートビルダー上で設定してください。
`customizeClient(&#8230;&#8203;)` または `clientBuilder(&#8230;&#8203;)` を介して JDK `HttpClient` ビルダー上で設定された接続タイムアウトは、トランスポートの値によって置き換えられます。
:::

### STDIO およびその他のトランスポート {#_stdio_and_other_transports}

`spring.ai.mcp.client.stdio` プロパティはレガシークライアントのみを作成します。
別のトランスポートを介してモダンサーバーに接続するには、`List<NamedModernClientMcpTransport>` Bean を定義します。
リスト内の各トランスポートはモダン接続となり、同じ `SyncMcpToolCallbackProvider` Bean (`type=ASYNC` の場合は `AsyncMcpToolCallbackProvider`) がそのツールを返します。
プロパティで構成された接続に同じ名前のものがない限り、接続はリクエストごとに 1 つのクライアントを持ちます (同名のものがある場合、トランスポートはその接続の `client-scope` を引き継ぎます)。

以下の例では、MCP Java SDK の `StdioMcpClientTransport` を使用して、モダンサーバーをプロセスとして実行します：

```java
@Bean
StdioMcpClientTransport filesTransport() {
    ServerParameters parameters = ServerParameters.builder("java")
        .args("-jar", "files-mcp-server.jar")
        .build();
    return StdioMcpClientTransport.builder(parameters).start();
}

@Bean
List<NamedModernClientMcpTransport> modernStdioTransports(StdioMcpClientTransport filesTransport) {
    return List.of(new NamedModernClientMcpTransport("files", filesTransport));
}
```

`start()` は、Bean の作成時にサーバープロセスを生成します。
クライアントは自身のトランスポートを所有しないため、トランスポートは独自の Bean となります。
アプリケーションコンテキストが閉じられると Spring がそれを閉じ、サーバープロセスが終了します。

## MCP クライアントアノテーション {#_mcp_client_annotations}

MCP Client Boot Starter は、さまざまな MCP クライアント操作を処理するためのアノテーション付きメソッドを自動的に検出して登録します：

- **@McpLogging** - MCP サーバーからのロギングメッセージ通知を処理する
- **@McpSampling** - LLM completions のための MCP サーバーからのサンプリングリクエストを処理する
- **@McpElicitation** - ユーザーから追加情報を収集するための elicitation リクエストを処理する
- **@McpProgress** - 長時間実行される操作の進捗通知を処理する
- **@McpToolListChanged** - サーバーのツールリストが変更されたときの通知を処理する
- **@McpResourceListChanged** - サーバーのリソースリストが変更されたときの通知を処理する
- **@McpPromptListChanged** - サーバーのプロンプトリストが変更されたときの通知を処理する

使用例：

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

        return CreateMessageResult.builder(Role.ASSISTANT, response, "gpt-4")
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

これらのアノテーションは同期と非同期の両方の実装をサポートし、`clients` パラメータを使用して特定のクライアント向けに構成できます：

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
        return CreateMessageResult.builder(Role.ASSISTANT, response, "gpt-4")
            .build();
    }).subscribeOn(Schedulers.boundedElastic());
}
```

利用可能なすべてのアノテーションとその使用パターンの詳細については、[MCP クライアントアノテーション](./mcp-annotations-client.md) のドキュメントを参照してください。

## 使用例 {#_usage_example}

プロジェクトに適切なスターター依存関係を追加し、`application.properties` または `application.yml` でクライアントを構成します：

```yaml
spring:
  ai:
    mcp:
      client:
        enabled: true
        name: my-mcp-client
        version: 1.0.0
        request-timeout: 30s
        type: SYNC  # またはリアクティブアプリケーションの場合は ASYNC
        sse:
          connections:
            server1:
              url: http://localhost:8080
            server2:
              url: http://otherserver:8081
        streamable-http:
          connections:
            server3:
              url: http://localhost:8083
              endpoint: /mcp
        stdio:
          root-change-notification: false
          connections:
            server1:
              command: /path/to/server
              args:
                - --port=8080
                - --mode=production
              env:
                API_KEY: your-api-key
                DEBUG: "true"
```

MCP クライアント Bean が自動的に構成され、インジェクション可能になります：

```java
@Autowired
private List<McpSyncClient> mcpSyncClients;  // 同期クライアントの場合

// または

@Autowired
private List<McpAsyncClient> mcpAsyncClients;  // 非同期クライアントの場合
```

ツールコールバックが有効になっている場合 (デフォルトの動作)、すべての MCP クライアントに登録された MCP ツールが `ToolCallbackProvider` インスタンスとして提供されます：

```java
@Autowired
private SyncMcpToolCallbackProvider toolCallbackProvider;
ToolCallback[] toolCallbacks = toolCallbackProvider.getToolCallbacks();
```

## サンプルアプリケーション {#_example_applications}

- [Brave Web Search Chatbot](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/web-search/brave-chatbot) - Model Context Protocol を使用して Web 検索サーバーとやり取りするチャットボット。
- [Default MCP Client Starter](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/client-starter/starter-default-client) - デフォルトの `spring-ai-starter-mcp-client` MCP Client Boot Starter を使用するシンプルな例。
- [WebFlux MCP Client Starter](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/client-starter/starter-webflux-client) - `spring-ai-starter-mcp-client-webflux` MCP Client Boot Starter を使用するシンプルな例。
- [Modern MCP Client](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/modern-migration/modern-client-from-legacy) - モダン接続を使用する同期クライアント: クライアントスコープ、`ToolContext` を受け取るアノテーション付き elicitation および進捗ハンドラー、list-changed ハンドラー、モダン接続の横に配置されたレガシー接続。
- [Asynchronous Modern MCP Client](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/modern-migration/modern-client-async) - `spring.ai.mcp.client.type=ASYNC` を使用した同じクライアント: リアクティブハンドラー、呼び出し元のID、およびリアクティブ変更通知。
- [Migrating to the Modern Protocol](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/modern-migration) - レガシーおよびモダンプロトコルにおける同一のチケットアプリケーション (サーバーおよびクライアント)、各移行における変更内容。

## 参考資料 {#_additional_resources}

- [Spring AI ドキュメント](https://docs.spring.io/spring-ai/reference/)
- [Model Context Protocol 仕様](https://modelcontextprotocol.github.io/specification/)
- [Spring Boot 自動構成](https://docs.spring.io/spring-boot/docs/current/reference/html/features.html#features.developing-auto-configuration)