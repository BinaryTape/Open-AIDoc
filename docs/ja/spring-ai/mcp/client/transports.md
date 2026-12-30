# MCP クライアントトランスポート

## トランスポートのサポート {#_transport_support}

自動構成（auto-configuration）は、複数のトランスポートタイプをサポートしています。

- Standard I/O (Stdio)（`spring-ai-starter-mcp-client` および `spring-ai-starter-mcp-client-webflux` によって有効化）
- (HttpClient) Streamable-HTTP および SSE（`spring-ai-starter-mcp-client` によって有効化）
- (WebFlux) Streamable-HTTP および SSE（`spring-ai-starter-mcp-client-webflux` によって有効化）

STDIO では、クライアントがサーバーを子プロセスとして起動し、標準入出力を介してメッセージを交換します。
SSE トランスポートは非推奨（deprecated）となりました。[SSE トランスポートプロパティ](#_sse_transport_properties)を参照してください。

## Stdio トランスポートプロパティ {#_stdio_transport_properties}

Standard I/O トランスポートのプロパティには `spring.ai.mcp.client.stdio` のプレフィックスが付きます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `servers-configuration` | JSON 形式の MCP サーバー構成を含むリソース | - |
| `connections` | 名前付き stdio 接続構成のマップ | - |
| `connections.[name].command` | MCP サーバー用に実行するコマンド | - |
| `connections.[name].args` | コマンド引数のリスト | - |
| `connections.[name].env` | サーバープロセス用の環境変数のマップ | - |
| `connections.[name].protocol` | 接続が通信するプロトコル: `LEGACY` または `MODERN`。モダンプロトコルおよびモダン接続の `client-scope` と `listen` プロパティについては、[STDIO 接続](./modern.md#mcp-modern-stdio-connections)を参照してください。 | `LEGACY` |

構成例:

```yaml
spring:
  ai:
    mcp:
      client:
        stdio:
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

あるいは、[Claude Desktop 形式](https://modelcontextprotocol.io/quickstart/user)の外部 JSON ファイルを使用して stdio 接続を構成することもできます。

```yaml
spring:
  ai:
    mcp:
      client:
        stdio:
          servers-configuration: classpath:mcp-servers.json
```

Claude Desktop 形式は以下のようになります。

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

## Windows STDIO の構成 {#_windows_stdio_configuration}

::: warning
Windows では、`npx`、`npm`、`node` などのコマンドはネイティブ実行可能ファイルではなく、***バッチファイル***（`.cmd`）として実装されています。
Java の `ProcessBuilder` はバッチファイルを直接実行できないため、`cmd.exe /c` ラッパーが必要です。
:::

### Windows で特別な処理が必要な理由 {#_why_windows_needs_special_handling}

Java の `ProcessBuilder`（`StdioClientTransport` の内部で使用）が Windows 上でプロセスを起動しようとする際、実行できるのは以下のみです。

- ネイティブ実行可能ファイル（`.exe` ファイル）
- `cmd.exe` で利用可能なシステムコマンド

`npx.cmd`、`npm.cmd`、さらには（Microsoft Store からの）`python.cmd` などの Windows バッチファイルを実行するには、`cmd.exe` シェルが必要です。

### 解決策: cmd.exe ラッパー {#_solution_cmd_exe_wrapper}

バッチファイルのコマンドを `cmd.exe /c` でラップします。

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

### クロスプラットフォームのプログラムによる構成 {#_cross_platform_programmatic_configuration}

個別の構成ファイルを用意せずにクロスプラットフォームで動作させる必要があるアプリケーションの場合は、Spring Boot アプリケーションで OS 検出を使用します。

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
        // Linux/Mac: 直接 npx を実行するアプローチ
        stdioParams = ServerParameters.builder("npx")
                .args("-y", "@modelcontextprotocol/server-filesystem", "target")
                .build();
    }

    McpSyncClient client = McpClient.sync(new StdioClientTransport(stdioParams, McpJsonDefaults.getMapper()))
            .requestTimeout(Duration.ofSeconds(10))
            .build();
    client.initialize();
    return client;
}

private static boolean isWindows() {
    return System.getProperty("os.name").toLowerCase().contains("win");
}
```

::: info
`@Bean` を使用してプログラムで構成する場合は、JSON ファイルからの自動構成との競合を避けるために `@ConditionalOnMissingBean(McpSyncClient.class)` を追加してください。
:::

### パスに関する考慮事項 {#_path_considerations}

***相対パス***（ポータビリティのために推奨）:

```json
{
  "command": "cmd.exe",
  "args": ["/c", "npx", "-y", "@modelcontextprotocol/server-filesystem", "target"]
}
```

MCP サーバーは、アプリケーションの作業ディレクトリに基づいて相対パスを解決します。

***絶対パス***（Windows ではバックスラッシュまたはエスケープされたスラッシュが必要）:

```json
{
  "command": "cmd.exe",
  "args": ["/c", "npx", "-y", "@modelcontextprotocol/server-filesystem", "C:\\Users\\username\\project\\target"]
}
```

### cmd.exe を必要とする一般的な Windows バッチファイル {#_common_windows_batch_files_requiring_cmd_exe}

- `npx.cmd`、`npm.cmd` - Node パッケージマネージャー
- `python.cmd` - Python（Microsoft Store インストール）
- `pip.cmd` - Python パッケージマネージャー
- `mvn.cmd` - Maven ラッパー
- `gradle.cmd` - Gradle ラッパー
- カスタム `.cmd` または `.bat` スクリプト

### リファレンス実装 {#_reference_implementation}

OS を自動的に検出してクライアントを適切に構成する、クロスプラットフォーム対応の完全な MCP クライアント実装については、[Spring AI Examples - Filesystem](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/filesystem) を参照してください。

## Streamable-HTTP トランスポートプロパティ {#_streamable_http_transport_properties}

Streamable-HTTP およびステートレス Streamable-HTTP MCP サーバーへの接続に使用されます。
接続は 2026-07-28 プロトコルリビジョンで通信することも可能です。[MCP 2026-07-28 ("Modern") 接続](./modern.md)を参照してください。

Streamable-HTTP トランスポートのプロパティには `spring.ai.mcp.client.streamable-http` のプレフィックスが付きます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `connections` | 名前付き Streamable-HTTP 接続構成のマップ | - |
| `connections.[name].url` | MCP サーバーとの Streamable-Http 通信用のベース URL エンドポイント | - |
| `connections.[name].endpoint` | 接続に使用する streamable-http エンドポイント（URL サフィックスとして） | `/mcp` |

構成例:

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

## SSE トランスポートプロパティ {#_sse_transport_properties}

::: warning
クライアントの SSE トランスポートおよびその `spring.ai.mcp.client.sse` プロパティは Spring AI 2.0.0 以降非推奨となっており、将来的に削除される予定です。
代わりに [Streamable-HTTP](#_streamable_http_transport_properties) 接続を使用してください。
:::

Server-Sent Events (SSE) トランスポートのプロパティには `spring.ai.mcp.client.sse` のプレフィックスが付きます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `connections` | 名前付き SSE 接続構成のマップ | - |
| `connections.[name].url` | MCP サーバーとの SSE 通信用のベース URL エンドポイント | - |
| `connections.[name].sse-endpoint` | 接続に使用する sse エンドポイント（URL サフィックスとして） | `/sse` |

構成例:

```yaml
spring:
  ai:
    mcp:
      client:
        sse:
          connections:
            # デフォルトの /sse エンドポイントを使用するシンプルな構成
            server1:
              url: http://localhost:8080
            # カスタム SSE エンドポイント
            server2:
              url: http://otherserver:8081
              sse-endpoint: /custom-sse
            # パスとトークンを含む複雑な URL（MCP Hub など）
            mcp-hub:
              url: http://localhost:3000
              sse-endpoint: /mcp-hub/sse/cf9ec4527e3c4a2cbb149a85ea45ab01
            # クエリパラメータを含む SSE エンドポイント
            api-server:
              url: https://api.example.com
              sse-endpoint: /v1/mcp/events?token=abc123&format=json
```

### URL 分割ガイドライン {#_url_splitting_guidelines}

完全な SSE URL がある場合は、ベース URL とエンドポイントパスに分割します。

| 完全な URL | 構成 |
| --- | --- |
| `\http://localhost:3000/mcp-hub/sse/token123` | `url: [localhost:3000`](http://localhost:3000`)<br> `sse-endpoint: /mcp-hub/sse/token123` |
| `\https://api.service.com/v2/events?key=secret` | `url: [api.service.com`](https://api.service.com`)<br> `sse-endpoint: /v2/events?key=secret` |
| `\http://localhost:8080/sse` | `url: [localhost:8080`](http://localhost:8080`)<br> `sse-endpoint: /sse` (またはデフォルトのまま省略) |

### SSE 接続のトラブルシューティング {#_troubleshooting_sse_connections}

**404 Not Found エラー:**

- URL の分割を確認する: ベース `url` にスキーム、ホスト、ポートのみが含まれていることを確認します
- `sse-endpoint` が `/` で始まり、完全なパスとクエリパラメータが含まれていることを確認します
- 完全な URL をブラウザまたは curl で直接テストし、アクセス可能であることを確認します