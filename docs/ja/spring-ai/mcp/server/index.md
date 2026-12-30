# MCP Server Boot Starter

[Model Context Protocol (MCP) サーバー](https://modelcontextprotocol.io/docs/learn/server-concepts)は、標準化されたプロトコルインターフェースを通じて特定の機能をAIアプリケーションに公開するプログラムです。
各サーバーは、特定のドメインに特化した機能を提供します。

Spring AI MCP Server Boot Starterは、Spring Bootアプリケーションで[MCPサーバー](https://modelcontextprotocol.io/docs/learn/server-concepts)をセットアップするための自動構成（Auto-configuration）を提供します。
これにより、MCPサーバー機能をSpring Bootの自動構成システムとシームレスに統合できます。

MCP Server Boot Starterは以下を提供します:

- ツール、リソース、プロンプトを含むMCPサーバーコンポーネントの自動構成
- STDIO、SSE、Streamable-HTTP、ステートレス、および2026-07-28サーバーを含む、さまざまなMCPプロトコルバージョンのサポート
- 同期および非同期両方の動作モードのサポート
- 複数のトランスポート層オプション
- 柔軟なツール、リソース、プロンプトの仕様定義
- 変更通知機能
- 自動Beanスキャンおよび登録による[アノテーションベースのサーバー開発](../annotations/server.md)

::: warning
HTTPベースのサーバートランスポート（SSE、Streamable-HTTP、およびStateless）は、デフォルトで認証されていないJSON-RPCエンドポイントを公開します。
Starter自体はいかなる認証や認可も適用しないため、エンドポイントに到達できるすべてのクライアントが、登録されているすべてのツール、リソース、プロンプトの一覧取得および呼び出しを行えます。
たとえlocalhostのみでリッスンしている場合であっても、MCPサーバーの前段にセキュリティ境界を設ける必要があります。
ローカルブラウザで開かれたWebページは、クロスオリジンリクエストやDNSリバインディングを通じてlocalhostサーバーに到達する可能性があります。
詳細は[MCPサーバーの保護](#securing-the-mcp-server)を参照してください。

これは、ネットワークからアクセスできない `STDIO` トランスポートには適用されません。クライアントがサーバーを子プロセスとして起動し、標準入出力を介してメッセージをやり取りします。
:::

## MCP Server Boot Starters {#_mcp_server_boot_starters}

MCPサーバーは複数のプロトコルおよびトランスポートメカニズムをサポートしています。
サーバーを構成するには、専用のStarterと正しい `spring.ai.mcp.server.protocol` プロパティを使用してください:

### STDIO {#_stdio}

| サーバータイプ | 依存関係 | プロパティ |
| --- | --- | --- |
| [Standard Input/Output (STDIO)](./stdio-sse.md) | `spring-ai-starter-mcp-server` | `spring.ai.mcp.server.stdio=true` |
| [MCP 2026-07-28 STDIO](./modern.md#_stdio_server) | `spring-ai-starter-mcp-server` | `spring.ai.mcp.server.stdio=true` および `spring.ai.mcp.server.protocol=MODERN` |

### WebMVC {#_webmvc}

<table>
<tbody>
<tr>
<td>

サーバータイプ

</td>
<td>

依存関係

</td>
<td>

プロパティ

</td>
</tr>
<tr>
<td>

[SSE WebMVC](./stdio-sse.md#_sse_webmvc_server) (2.0.0以降は非推奨、代わりにSTREAMABLEを使用してください)

</td>
<td>

`spring-ai-starter-mcp-server-webmvc`

</td>
<td>

`spring.ai.mcp.server.protocol=SSE`

</td>
</tr>
<tr>
<td>

[Streamable-HTTP WebMVC](./streamable-http.md#_streamable_http_webmvc_server)

</td>
<td>

`spring-ai-starter-mcp-server-webmvc`

</td>
<td>

`spring.ai.mcp.server.protocol=STREAMABLE`

</td>
</tr>
<tr>
<td>

[Stateless WebMVC](./stateless.md#_stateless_webmvc_server)

</td>
<td>

`spring-ai-starter-mcp-server-webmvc`

</td>
<td>

`spring.ai.mcp.server.protocol=STATELESS`

</td>
</tr>
<tr>
<td>

[MCP 2026-07-28 WebMVC](./modern.md#_webmvc_server)

</td>
<td>

`spring-ai-starter-mcp-server-webmvc`

</td>
<td>

`spring.ai.mcp.server.protocol=MODERN`

</td>
</tr>
</tbody>
</table>

### WebFlux (リアクティブ) {#_webflux_reactive}

<table>
<tbody>
<tr>
<td>

サーバータイプ

</td>
<td>

依存関係

</td>
<td>

プロパティ

</td>
</tr>
<tr>
<td>

[SSE WebFlux](./stdio-sse.md#_sse_webflux_server) (2.0.0以降は非推奨、代わりにSTREAMABLEを使用してください)

</td>
<td>

`spring-ai-starter-mcp-server-webflux`

</td>
<td>

`spring.ai.mcp.server.protocol=SSE`

</td>
</tr>
<tr>
<td>

[Streamable-HTTP WebFlux](./streamable-http.md#_streamable_http_webflux_server)

</td>
<td>

`spring-ai-starter-mcp-server-webflux`

</td>
<td>

`spring.ai.mcp.server.protocol=STREAMABLE`

</td>
</tr>
<tr>
<td>

[Stateless WebFlux](./stateless.md#_stateless_webflux_server)

</td>
<td>

`spring-ai-starter-mcp-server-webflux`

</td>
<td>

`spring.ai.mcp.server.protocol=STATELESS`

</td>
</tr>
<tr>
<td>

[MCP 2026-07-28 WebFlux](./modern.md#_webflux_server)

</td>
<td>

`spring-ai-starter-mcp-server-webflux`

</td>
<td>

`spring.ai.mcp.server.protocol=MODERN`

</td>
</tr>
</tbody>
</table>

## サーバー機能 {#_server_capabilities}

サーバーおよびトランスポートのタイプに応じて、MCPサーバーは次のようなさまざまな機能をサポートできます:

- ***Tools*** - サーバーが言語モデルから呼び出し可能なツールを公開できるようにします
- ***Resources*** - サーバーがクライアントにリソースを公開するための標準化された方法を提供します
- ***Prompts*** - サーバーがクライアントにプロンプトテンプレートを公開するための標準化された方法を提供します
- ***Utility/Completions*** - サーバーがプロンプトおよびリソースURIの引数自動補完候補を提供するための標準化された方法を提供します
- ***Utility/Logging*** - サーバーがクライアントに構造化ログメッセージを送信するための標準化された方法を提供します
- ***Utility/Progress*** - 通知メッセージを通じた、長時間実行される操作のオプションの進捗トラッキング機能を提供します
- ***Utility/Ping*** - サーバーがステータスをレポートするためのオプションのヘルスチェックメカニズムを提供します

すべての機能はデフォルトで有効になっています。
機能を無効にすると、サーバーは対応する機能をクライアントに登録および公開しなくなります。

## サーバープロトコル {#_server_protocols}

MCPは以下を含む複数のプロトコルタイプを提供します:

- [***STDIO***](./stdio-sse.md) - クライアントがサーバーを子プロセスとして起動し、標準入力および標準出力を介して通信します。
  `STDIO` を有効にするには、`spring.ai.mcp.server.stdio=true` を設定します。
- [***SSE***](./stdio-sse.md#_sse_webmvc_server) (2.0.0以降は非推奨) - リアルタイム更新用のServer-Sent Eventsプロトコルです。
  サーバーは、複数のクライアント接続を処理できる独立したプロセスとして動作します。
  有効にするには、`spring.ai.mcp.server.protocol=SSE` を設定します。
- [***Streamable-HTTP***](./streamable-http.md) - [Streamable HTTPトランスポート](https://modelcontextprotocol.io/specification/2025-06-18/basic/transports#streamable-http)を使用すると、MCPサーバーは独立したプロセスとして動作し、HTTP POSTおよびGETリクエストを使用して複数のクライアント接続を処理できます。複数のサーバーメッセージに対してはオプションでServer-Sent Events（SSE）ストリーミングも利用できます。
  これはSSEトランスポートを置き換えるものです。
  `STREAMABLE` プロトコルを有効にするには、`spring.ai.mcp.server.protocol=STREAMABLE` を設定します。
- [***Stateless***](./stateless.md) - Stateless MCPサーバーは、リクエスト間でセッション状態が維持されない、簡素化されたデプロイ向けに設計されています。
  マイクロサービスアーキテクチャやクラウドネイティブなデプロイに最適です。
  `STATELESS` プロトコルを有効にするには、`spring.ai.mcp.server.protocol=STATELESS` を設定します。
- [***MCP 2026-07-28***](./modern.md) - 仕様の2026-07-28リビジョンには `initialize` ハンドシェイクやセッションがないため、任意のサーバーインスタンスが任意のリクエストに応答できます。
  有効にするには、`spring.ai.mcp.server.protocol=MODERN` を設定します。
  WebMVC、WebFlux、およびSTDIOで利用可能です。

セッションを持つWebMVCまたはWebFluxサーバーには `STREAMABLE` が推奨されるプロトコルです。明示的に `spring.ai.mcp.server.protocol=STREAMABLE` を設定してください。
`protocol` プロパティが指定されていない場合、WebMVCまたはWebFluxサーバーは非推奨の `SSE` プロトコルを使用します。
2026-07-28サーバーとその他のサーバーの選択については、[モダンかレガシーか？](../index.md#modern-or-legacy)を参照してください。

## MCPサーバーの保護 {#securing-the-mcp-server}

MCPサーバートランスポートは意図的に認証に依存しない設計になっています。自動構成はエンドポイントを配線しますが、認証や認可は強制しません。
他のSpring Webエンドポイントと同様に、HTTPベースのMCPサーバー（SSE、Streamable-HTTP、またはStateless）の保護は、その前段に追加する専用のセキュリティ層の責任であり、トランスポートによって提供されるものではありません。
セキュリティライブラリの例としては、Spring Securityや、Spring AIの外部でメンテナンスされているコミュニティプロジェクトである[MCP Security](../security.md)があります。

::: warning
デフォルト設定では、MCPエンドポイント（デフォルトは `POST /mcp`）はすべてのリクエストを受け付けるため、ネットワークから到達可能なすべてのクライアントが、クレデンシャルなしで登録されたツール、リソース、プロンプトを列挙および呼び出すことができます。
ツール、リソース、またはプロンプトの登録は、それを外部に公開する決定であると捉え、たとえlocalhostのみでリッスンしている場合であってもエンドポイントを保護してください。
:::

また、トランスポートはデフォルトで受信リクエストの `Origin` ヘッダーを検証しません。
MCP仕様では、悪意のあるWebページがブラウザを利用してlocalhostやプライベートネットワーク上のMCPサーバーにリクエストを送信する「DNSリバインディング攻撃」を防ぐために、サーバーが `Origin` を検証することを義務付けています。
デフォルトでローカルオリジンのみを許可するMCP Securityなど、`Origin` を検証するセキュリティ層またはリバースプロキシを使用してください。
あるいは、ビルダーの `securityValidator(…)` メソッドを通じて `DefaultServerTransportSecurityValidator` で構成された独自のトランスポートBeanを定義し、自動構成されたトランスポートを置き換えることもできます。

## 同期/非同期サーバーAPIオプション {#_syncasync_server_api_options}

MCP Server APIは、命令型（同期）およびリアクティブ（非同期）プログラミングモデルをサポートしています。

- ***同期サーバー (Synchronous Server)*** - `McpSyncServer` を使用して実装されるデフォルトのサーバータイプです。
  アプリケーション内の単純なリクエスト・レスポンスパターン向けに設計されています。
  このサーバータイプを有効にするには、構成で `spring.ai.mcp.server.type=SYNC` を設定します。
  有効化されると、同期ツール仕様の構成が自動的に処理されます。

***注意:*** SYNCサーバーは、同期のMCPアノテーション付きメソッドのみを登録します。
非同期メソッドは無視されます。

- ***非同期サーバー (Asynchronous Server)*** - 非同期サーバー実装は `McpAsyncServer` を使用し、ノンブロッキング操作向けに最適化されています。
  このサーバータイプを有効にするには、アプリケーションで `spring.ai.mcp.server.type=ASYNC` を構成します。
  このサーバータイプは、組み込みのProject Reactorサポートを備えた非同期ツール仕様を自動的にセットアップします。

***注意:*** ASYNCサーバーは、非同期のMCPアノテーション付きメソッドのみを登録します。
同期メソッドは無視されます。

## MCPサーバーアノテーション {#_mcp_server_annotations}

MCP Server Boot Starterは、アノテーションベースのサーバー開発を包括的にサポートしており、手動での構成を行う代わりに宣言的なJavaアノテーションを使用してMCPサーバーを作成できます。

### 主要なアノテーション {#_key_annotations}

- ***[@McpTool](../annotations/server.md#_mcptool)*** - 自動JSONスキーマ生成を備えたMCPツールとしてメソッドをマークします
- ***[@McpResource](../annotations/server.md#_mcpresource)*** - URIテンプレートを介してリソースへのアクセスを提供します
- ***[@McpPrompt](../annotations/server.md#_mcpprompt)*** - AIインタラクション用のプロンプトメッセージを生成します
- ***[@McpComplete](../annotations/server.md#_mcpcomplete)*** - プロンプトの自動補完機能を提供します

### 特殊なパラメーター {#_special_parameters}

アノテーションシステムは、追加のコンテキストを提供する[特殊なパラメーター型](../annotations/special-params.md)をサポートしています:

- ***`McpMeta`*** - MCPリクエストのメタデータにアクセスします
- ***`@McpProgressToken`*** - 長時間実行される操作の進捗トークンを受け取ります
- ***`McpSyncServerExchange`/`McpAsyncServerExchange`*** - 高度な操作のための完全なサーバーコンテキスト
- ***`McpTransportContext`*** - ステートレス操作用の軽量コンテキスト
- ***`CallToolRequest`*** - 柔軟なツールのための動的スキーマサポート

### 簡単な例 {#_simple_example}

```java
@Component
public class CalculatorTools {

    @McpTool(name = "add", description = "Add two numbers together")
    public int add(
            @McpToolParam(description = "First number", required = true) int a,
            @McpToolParam(description = "Second number", required = true) int b) {
        return a + b;
    }

    @McpResource(uri = "config://{key}", name = "Configuration")
    public String getConfig(String key) {
        return configData.get(key);
    }
}
```

### McpTransportContextへのデータの追加 {#_adding_data_to_mcptransportcontext}

デフォルトでは、`McpTransportContext` は空です（`McpTransportContext.EMPTY`）。
これは、MCPサーバーをトランスポートに依存させないようにするための意図的な設計です。

ツール内でトランスポート固有のメタデータ（HTTPヘッダー、リモートホストなど）が必要な場合は、[トランスポートカスタマイザー](#_customizing_the_server_and_the_transport)を使用して、トランスポートプロバイダー上に `TransportContextExtractor` を構成します。

WebMVCの場合:

```java
@Bean
public McpServerCustomizer<WebMvcStreamableServerTransportProvider.Builder> transportCustomizer() {
    return builder -> builder.contextExtractor(serverRequest -> {
        String authorization = serverRequest.headers().firstHeader("Authorization");
        if (authorization == null) {
            return McpTransportContext.EMPTY;
        }
        return McpTransportContext.create(Map.of("authorization", authorization));
    });
}
```

WebFlux（リアクティブ）の場合:

```java
@Bean
public McpServerCustomizer<WebFluxStreamableServerTransportProvider.Builder> transportCustomizer() {
    return builder -> builder.contextExtractor(serverRequest -> {
        String authorization = serverRequest.headers().firstHeader("Authorization");
        if (authorization == null) {
            return McpTransportContext.EMPTY;
        }
        return McpTransportContext.create(Map.of("authorization", authorization));
    });
}
```

構成が完了したら、ツール内で `McpSyncRequestContext`（または `McpAsyncRequestContext`）を介してコンテキストにアクセスします。

```java
@McpTool
public String accessProtectedResource(McpSyncRequestContext requestContext) {
    McpTransportContext context = requestContext.transportContext();
    String authorization = (String) context.get("authorization");

    return "Successfully accessed protected resource.";
}
```

### 自動構成 {#_auto_configuration}

Spring Bootの自動構成により、アノテーションが付けられたBeanが自動的に検出および登録されます:

```java
@SpringBootApplication
public class McpServerApplication {
    public static void main(String[] args) {
        SpringApplication.run(McpServerApplication.class, args);
    }
}
```

自動構成は以下を行います:

1. MCPアノテーションを持つBeanをスキャンする
2. 適切な仕様を作成する
3. それらをMCPサーバーに登録する
4. 構成に基づいて同期および非同期の実装の両方を処理する

### 構成プロパティ {#_configuration_properties}

サーバーアノテーションスキャナーを構成します:

```yaml
spring:
  ai:
    mcp:
      server:
        type: SYNC  # または ASYNC
        annotation-scanner:
          enabled: true
```

### 参考リソース {#_additional_resources}

- [サーバーアノテーションリファレンス](../annotations/server.md) - サーバーアノテーションの完全なガイド
- [特殊パラメーター](../annotations/special-params.md) - 高度なパラメーターインジェクション
- [サンプル](../annotations/examples.md) - 包括的なサンプルとユースケース

## サーバーおよびトランスポートのカスタマイズ {#_customizing_the_server_and_the_transport}

自動構成されたサーバーおよびHTTPトランスポートビルダーは、1つ以上のカスタマイザーBeanを宣言することにより、ビルドされる前にカスタマイズできます。
ビルダーに一致するすべてのカスタマイザーBeanが、`@Order` または `Ordered` で順序付けられて適用されます。

サーバーおよびトランスポートビルダーは `McpServerCustomizer<B>` でカスタマイズします（`B` はビルダーの型）。
型引数は正確に一致している必要があり、例えば `StreamableSyncSpecification` ではなく `SyncSpecification<?>` でなければなりません。そうでない場合、カスタマイザーは適用されません:

| コンポーネント | カスタマイザー |
| --- | --- |
| 同期サーバー | `McpServerCustomizer<McpServer.SyncSpecification<?>>` |
| 非同期サーバー | `McpServerCustomizer<McpServer.AsyncSpecification<?>>` |
| ステートレス同期サーバー | `McpServerCustomizer<McpServer.StatelessSyncSpecification>` |
| ステートレス非同期サーバー | `McpServerCustomizer<McpServer.StatelessAsyncSpecification>` |
| Modernサーバー | `McpServerCustomizer<io.modelcontextprotocol.modern.server.McpServer.Builder>` |
| Modern WebMVCトランスポート | `McpServerCustomizer<WebMvcModernServerTransport.Builder>` |
| Modern WebFluxトランスポート | `McpServerCustomizer<WebFluxMcpTransport.Builder>` |
| Streamable-HTTP WebMVCトランスポート | `McpServerCustomizer<WebMvcStreamableServerTransportProvider.Builder>` |
| Streamable-HTTP WebFluxトランスポート | `McpServerCustomizer<WebFluxStreamableServerTransportProvider.Builder>` |
| Stateless WebMVCトランスポート | `McpServerCustomizer<WebMvcStatelessServerTransport.Builder>` |
| Stateless WebFluxトランスポート | `McpServerCustomizer<WebFluxStatelessServerTransport.Builder>` |
| SSE WebMVCトランスポート | `McpServerCustomizer<WebMvcSseServerTransportProvider.Builder>` |
| SSE WebFluxトランスポート | `McpServerCustomizer<WebFluxSseServerTransportProvider.Builder>` |

トランスポートBeanを置き換える場合とは異なり、カスタマイザーを使用すると、エンドポイントやKeep-Alive間隔など、自動構成が `spring.ai.mcp.server` プロパティから導出する値がそのまま保持されます。
例については、[McpTransportContextへのデータの追加](#_adding_data_to_mcptransportcontext)を参照してください。

## サンプルアプリケーション {#_example_applications}

- [お天気サーバー (SSE WebFlux)](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/weather/starter-webflux-server) - WebFluxトランスポートを使用したSpring AI MCP Server Boot Starter
- [お天気サーバー (STDIO)](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/weather/starter-stdio-server) - STDIOトランスポートを使用したSpring AI MCP Server Boot Starter
- [お天気サーバーの手動構成](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/weather/manual-webflux-server) - 自動構成を使用せず、Java SDKを使用して手動でサーバーを構成するSpring AI MCP Server Boot Starter

## 参考リソース {#_additional_resources_2}

- [MCPサーバーアノテーション](../annotations/server.md) - アノテーションを使用した宣言的なサーバー開発
- [特殊パラメーター](../annotations/special-params.md) - 高度なパラメーターインジェクションとコンテキストアクセス
- [MCPアノテーションのサンプル](../annotations/examples.md) - 包括的なサンプルとユースケース
- [Spring AI ドキュメント](https://docs.spring.io/spring-ai/reference/)
- [Model Context Protocol 仕様](https://modelcontextprotocol.io/specification)
- [Spring Boot 自動構成](https://docs.spring.io/spring-boot/docs/current/reference/html/features.html#features.developing-auto-configuration)