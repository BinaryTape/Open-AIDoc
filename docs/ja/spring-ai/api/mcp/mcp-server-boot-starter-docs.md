# MCP Server Boot Starter

[Model Context Protocol (MCP) サーバー](https://modelcontextprotocol.io/docs/learn/server-concepts) は、標準化されたプロトコルインターフェースを通じて特定の機能を AI アプリケーションに公開するプログラムです。
各サーバーは、特定のドメインに特化した機能を提供します。

Spring AI MCP Server Boot Starter は、Spring Boot アプリケーションで [MCP サーバー](https://modelcontextprotocol.io/docs/learn/server-concepts) をセットアップするための自動構成（auto-configuration）を提供します。
これにより、MCP サーバーの機能と Spring Boot の自動構成システムとのシームレスな統合が可能になります。

MCP Server Boot Starter は以下を提供します:

- ツール、リソース、プロンプトを含む MCP サーバーコンポーネントの自動構成
- STDIO、SSE、Streamable-HTTP、ステートレスサーバーを含む、さまざまな MCP プロトコルバージョンのサポート
- 同期および非同期の両方の動作モードのサポート
- 複数のトランスポート層オプション
- 柔軟なツール、リソース、プロンプトの指定
- 変更通知機能
- 自動 Bean スキャンおよび登録による[アノテーションベースのサーバー開発](./mcp-annotations-server.md)

::: warning
HTTP ベースのサーバートランスポート（SSE、Streamable-HTTP、Stateless）は、デフォルトで認証されていない JSON-RPC エンドポイントを公開します。
Starter 自体は認証や認可を適用しないため、エンドポイントに到達できるクライアントであれば、登録されているすべてのツール、リソース、プロンプトを一覧表示および呼び出すことができます。
localhost でのみリッスンしている場合でも、MCP サーバーの前面にセキュリティ境界を配置する必要があります。
ローカルブラウザで開かれた Web ページは、クロスオリジンリクエストや DNS リバインディングを通じて localhost サーバーに到達できます。
詳細については、[MCP サーバーの保護](#securing-the-mcp-server)を参照してください。

これは、インプロセスで実行され、ネットワーク経由でアクセスできない `STDIO` トランスポートには適用されません。
:::

## MCP Server Boot Starter {#_mcp_server_boot_starters}

MCP サーバーは複数のプロトコルおよびトランスポートメカニズムをサポートしています。
専用の Starter と適切な `spring.ai.mcp.server.protocol` プロパティを使用してサーバーを構成してください。

### STDIO {#_stdio}

| サーバータイプ | 依存関係 | プロパティ |
| --- | --- | --- |
| [Standard Input/Output (STDIO)](./mcp-stdio-sse-server-boot-starter-docs.md) | `spring-ai-starter-mcp-server` | `spring.ai.mcp.server.stdio=true` |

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

[SSE WebMVC](./mcp-stdio-sse-server-boot-starter-docs.md#*sse_webmvc_server) _(2.0.0 以降非推奨、代わりに STREAMABLE を使用してください)_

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

[Streamable-HTTP WebMVC](./mcp-streamable-http-server-boot-starter-docs.md#_streamable_http_webmvc_server)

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

[Stateless WebMVC](./mcp-stateless-server-boot-starter-docs.md#_stateless_webmvc_server)

</td>
<td>

`spring-ai-starter-mcp-server-webmvc`

</td>
<td>

`spring.ai.mcp.server.protocol=STATELESS`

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

[SSE WebFlux](./mcp-stdio-sse-server-boot-starter-docs.md#*sse_webflux_server) _(2.0.0 以降非推奨、代わりに STREAMABLE を使用してください)_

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

[Streamable-HTTP WebFlux](./mcp-streamable-http-server-boot-starter-docs.md#_streamable_http_webflux_server)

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

[Stateless WebFlux](./mcp-stateless-server-boot-starter-docs.md#_stateless_webflux_server)

</td>
<td>

`spring-ai-starter-mcp-server-webflux`

</td>
<td>

`spring.ai.mcp.server.protocol=STATELESS`

</td>
</tr>
</tbody>
</table>

## サーバー機能 {#_server_capabilities}

サーバーおよびトランスポートのタイプに応じて、MCP サーバーは以下のようなさまざまな機能をサポートできます。

- ***Tools*** - 言語モデルから呼び出し可能なツールをサーバーが公開できるようにします
- ***Resources*** - サーバーがクライアントにリソースを公開するための標準化された方法を提供します
- ***Prompts*** - サーバーがクライアントにプロンプトテンプレートを公開するための標準化された方法を提供します
- ***Utility/Completions*** - プロンプトおよびリソース URI の引数の自動補完候補をサーバーが提供するための標準化された方法を提供します
- ***Utility/Logging*** - 構造化されたログメッセージをサーバーがクライアントに送信するための標準化された方法を提供します
- ***Utility/Progress*** - 通知メッセージによる長時間実行操作のオプションの進行状況トラッキング
- ***Utility/Ping*** - サーバーが自身のステータスを報告するためのオプションのヘルスチェックメカニズム

すべての機能はデフォルトで有効になっています。機能を無効にすると、サーバーは対応する機能を登録してクライアントに公開しなくなります。

## サーバープロトコル {#_server_protocols}

MCP は以下のようないくつかのプロトコルタイプを提供します。

- [***STDIO***](./mcp-stdio-sse-server-boot-starter-docs.md) - インプロセス（例: ホストアプリケーション内でサーバーが実行される）プロトコル。標準入力と標準出力を介して通信します。`STDIO` を有効にするには、`spring.ai.mcp.server.stdio=true` を設定します。
- [***SSE***](./mcp-stdio-sse-server-boot-starter-docs.md#_sse_webmvc_server) - リアルタイム更新用の Server-Sent Events プロトコル。サーバーは複数のクライアント接続を処理できる独立したプロセスとして動作します。
- [***Streamable-HTTP***](./mcp-streamable-http-server-boot-starter-docs.md) - [Streamable HTTP トランスポート](https://modelcontextprotocol.io/specification/2025-06-18/basic/transports#streamable-http) を使用すると、MCP サーバーは HTTP POST および GET リクエストを使用して複数のクライアント接続を処理できる独立したプロセスとして動作し、複数のサーバーメッセージに対してオプションで Server-Sent Events (SSE) ストリーミングを利用できます。これは SSE トランスポートを置き換えるものです。`STREAMABLE` プロトコルを有効にするには、`spring.ai.mcp.server.protocol=STREAMABLE` を設定します。
- [***Stateless***](./mcp-stateless-server-boot-starter-docs.md) - ステートレス MCP サーバーは、リクエスト間でセッション状態が維持されないシンプルなデプロイ向けに設計されています。
  マイクロサービスアーキテクチャやクラウドネイティブデプロイに最適です。`STATELESS` プロトコルを有効にするには、`spring.ai.mcp.server.protocol=STATELESS` を設定します。

## MCP サーバーの保護 {#securing-the-mcp-server}

MCP サーバートランスポートは意図的に認証にとらわれない（authentication-agnostic）設計になっています。自動構成によってエンドポイントが配線されますが、認証や認可は強制されません。
他の Spring Web エンドポイントと同様に、HTTP ベースの MCP サーバー（SSE、Streamable-HTTP、または Stateless）の保護は、その前面に追加する専用のセキュリティレイヤーの責任であり、トランスポートによって提供されるものではありません。
セキュリティライブラリの例としては、Spring Security や [MCP Security](https://github.com/spring-ai-community/mcp-security) などがあります。

::: warning
デフォルトの構成では、MCP エンドポイント（デフォルトでは `POST /mcp`）はすべてのリクエストを受け付けるため、ネットワーク経由でアクセス可能なクライアントであれば誰でも、認証情報なしで登録済みのツール、リソース、プロンプトを列挙して呼び出すことができます。
ツール、リソース、またはプロンプトの登録はそれを外部に公開する決定であると捉え、localhost でのみリッスンしている場合でもエンドポイントを保護してください。
:::

トランスポートはデフォルトでは、受信リクエストの `Origin` ヘッダーも検証しません。
MCP 仕様では、悪意のある Web ページがブラウザを利用して localhost またはプライベートネットワーク上の MCP サーバーにリクエストを送信する DNS リバインディング攻撃を防ぐため、サーバーがこれを検証することを要求しています。
デフォルトでローカルオリジンのみを許可する MCP Security など、`Origin` を検証するセキュリティレイヤーまたはリバースプロキシを使用してください。
あるいは、ビルダーの `securityValidator(…)` メソッドを介して `DefaultServerTransportSecurityValidator` で構成された独自のトランスポート Bean を定義し、自動構成されたトランスポートを置き換えることもできます。

## 同期 / 非同期サーバー API オプション {#_syncasync_server_api_options}

MCP サーバー API は、命令型（同期）およびリアクティブ（非同期）プログラミングモデルをサポートしています。

- ***同期サーバー（Synchronous Server）*** - `McpSyncServer` を使用して実装されるデフォルトのサーバータイプです。
  アプリケーションにおけるシンプルなリクエスト / レスポンスパターン向けに設計されています。
  このサーバータイプを有効にするには、構成で `spring.ai.mcp.server.type=SYNC` を設定します。
  有効化されると、同期ツールの仕様の構成が自動的に処理されます。

***注意:*** SYNC サーバーは同期の MCP アノテーション付きメソッドのみを登録します。非同期メソッドは無視されます。

- ***非同期サーバー（Asynchronous Server）*** - 非同期サーバー実装は `McpAsyncServer` を使用し、ノンブロッキング操作向けに最適化されています。
  このサーバータイプを有効にするには、アプリケーションで `spring.ai.mcp.server.type=ASYNC` を構成します。
  このサーバータイプは、組み込みの Project Reactor サポートを備えた非同期ツール仕様を自動的にセットアップします。

***注意:*** ASYNC サーバーは非同期の MCP アノテーション付きメソッドのみを登録します。同期メソッドは無視されます。

## MCP サーバーアノテーション {#_mcp_server_annotations}

MCP Server Boot Starter は、アノテーションベースのサーバー開発を包括的にサポートしており、手動で構成する代わりに宣言的な Java アノテーションを使用して MCP サーバーを作成できます。

### 主要なアノテーション {#_key_annotations}

- ***[@McpTool](./mcp-annotations-server.md#_mcptool)*** - 自動 JSON スキーマ生成によりメソッドを MCP ツールとしてマークします
- ***[@McpResource](./mcp-annotations-server.md#_mcpresource)*** - URI テンプレートを介してリソースへのアクセスを提供します
- ***[@McpPrompt](./mcp-annotations-server.md#_mcpprompt)*** - AI インタラクション用のプロンプトメッセージを生成します
- ***[@McpComplete](./mcp-annotations-server.md#_mcpcomplete)*** - プロンプトの自動補完機能を提供します

### 特殊なパラメーター {#_special_parameters}

アノテーションシステムは、追加のコンテキストを提供する[特殊なパラメーター型](./mcp-annotations-special-params.md)をサポートしています:

- ***`McpMeta`*** - MCP リクエストからメタデータにアクセスします
- ***`@McpProgressToken`*** - 長時間実行操作の進行状況トークンを受信します
- ***`McpSyncServerExchange`/`McpAsyncServerExchange`*** - 高度な操作のための完全なサーバーコンテキスト
- ***`McpTransportContext`*** - ステートレス操作向けの軽量コンテキスト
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

### McpTransportContext へのデータの追加 {#_adding_data_to_mcptransportcontext}

デフォルトでは、`McpTransportContext` は空（`McpTransportContext.EMPTY`）です。
これは、MCP サーバーをトランスポートにとらわれない状態に保つための設計によるものです。

ツール内でトランスポート固有のメタデータ（HTTP ヘッダー、リモートホストなど）が必要な場合は、[トランスポートカスタマイザー](#_customizing_the_server_and_the_transport) を使用してトランスポートプロバイダーに `TransportContextExtractor` を構成します。

WebMVC の場合:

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

WebFlux (リアクティブ) の場合:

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

構成したら、ツール内で `McpSyncRequestContext`（または `McpAsyncRequestContext`）を介してコンテキストにアクセスします。

```java
@McpTool
public String accessProtectedResource(McpSyncRequestContext requestContext) {
    McpTransportContext context = requestContext.transportContext();
    String authorization = (String) context.get("authorization");

    return "Successfully accessed protected resource.";
}
```

### 自動構成 {#_auto_configuration}

Spring Boot の自動構成により、アノテーションが付けられた Bean が自動的に検出および登録されます:

```java
@SpringBootApplication
public class McpServerApplication {
    public static void main(String[] args) {
        SpringApplication.run(McpServerApplication.class, args);
    }
}
```

自動構成は以下を実行します:

1. MCP アノテーションを持つ Bean をスキャンする
2. 適切な仕様を作成する
3. それらを MCP サーバーに登録する
4. 構成に基づいて同期および非同期の実装の両方を処理する

### 構成プロパティ {#_configuration_properties}

サーバーアノテーションスキャナーを構成します:

```yaml
spring:
  ai:
    mcp:
      server:
        type: SYNC  # or ASYNC
        annotation-scanner:
          enabled: true
```

### 追加リソース {#_additional_resources}

- [サーバーアノテーションリファレンス](./mcp-annotations-server.md) - サーバーアノテーションの完全ガイド
- [特殊パラメーター](./mcp-annotations-special-params.md) - 高度なパラメーターインジェクション
- [サンプル](./mcp-annotations-examples.md) - 包括的なサンプルとユースケース

## サーバーとトランスポートのカスタマイズ {#_customizing_the_server_and_the_transport}

自動構成されるサーバーおよび HTTP トランスポートビルダーは、1 つ以上のカスタマイザー Bean を宣言することで、ビルド前にカスタマイズできます。
ビルダーに一致するすべてのカスタマイザー Bean が適用され、`@Order` または `Ordered` に基づいて順序付けされます。

サーバーおよびトランスポートビルダーは `McpServerCustomizer<B>` でカスタマイズします（`B` はビルダーの型）。
型引数は完全に一致している必要があります。たとえば `StreamableSyncSpecification` ではなく `SyncSpecification<?>` にする必要があります。そうでない場合、カスタマイザーは適用されません:

| コンポーネント | カスタマイザー |
| --- | --- |
| Sync サーバー | `McpServerCustomizer<McpServer.SyncSpecification<?>>` |
| Async サーバー | `McpServerCustomizer<McpServer.AsyncSpecification<?>>` |
| Stateless sync サーバー | `McpServerCustomizer<McpServer.StatelessSyncSpecification>` |
| Stateless async サーバー | `McpServerCustomizer<McpServer.StatelessAsyncSpecification>` |
| Modern サーバー | `McpServerCustomizer<io.modelcontextprotocol.modern.server.McpServer.Builder>` |
| Modern WebMVC トランスポート | `McpServerCustomizer<WebMvcModernServerTransport.Builder>` |
| Modern WebFlux トランスポート | `McpServerCustomizer<WebFluxMcpTransport.Builder>` |
| Streamable-HTTP WebMVC トランスポート | `McpServerCustomizer<WebMvcStreamableServerTransportProvider.Builder>` |
| Streamable-HTTP WebFlux トランスポート | `McpServerCustomizer<WebFluxStreamableServerTransportProvider.Builder>` |
| Stateless WebMVC トランスポート | `McpServerCustomizer<WebMvcStatelessServerTransport.Builder>` |
| Stateless WebFlux トランスポート | `McpServerCustomizer<WebFluxStatelessServerTransport.Builder>` |
| SSE WebMVC トランスポート | `McpServerCustomizer<WebMvcSseServerTransportProvider.Builder>` |
| SSE WebFlux トランスポート | `McpServerCustomizer<WebFluxSseServerTransportProvider.Builder>` |

トランスポート Bean を置き換えるのとは異なり、カスタマイザーはエンドポイントやキープアライブ間隔など、自動構成が `spring.ai.mcp.server` プロパティから導出する値を保持します。
例については、[McpTransportContext へのデータの追加](#_adding_data_to_mcptransportcontext) を参照してください。

## サンプルアプリケーション {#_example_applications}

- [Weather Server (SSE WebFlux)](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/weather/starter-webflux-server) - WebFlux トランスポートを使用した Spring AI MCP Server Boot Starter
- [Weather Server (STDIO)](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/weather/starter-stdio-server) - STDIO トランスポートを使用した Spring AI MCP Server Boot Starter
- [Weather Server Manual Configuration](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/weather/manual-webflux-server) - 自動構成を使用せず、Java SDK を使用して手動でサーバーを構成する Spring AI MCP Server Boot Starter
- Streamable-HTTP WebFlux/WebMVC サンプル - TODO
- Stateless WebFlux/WebMVC サンプル - TODO

## 追加リソース {#_additional_resources_2}

- [MCP サーバーアノテーション](./mcp-annotations-server.md) - アノテーションを使用した宣言型サーバー開発
- [特殊パラメーター](./mcp-annotations-special-params.md) - 高度なパラメーターインジェクションとコンテキストアクセス
- [MCP アノテーションのサンプル](./mcp-annotations-examples.md) - 包括的なサンプルとユースケース
- [Spring AI ドキュメント](https://docs.spring.io/spring-ai/reference/)
- [Model Context Protocol 仕様](https://modelcontextprotocol.io/specification)
- [Spring Boot の自動構成](https://docs.spring.io/spring-boot/docs/current/reference/html/features.html#features.developing-auto-configuration)