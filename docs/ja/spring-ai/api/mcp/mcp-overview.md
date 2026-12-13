# Model Context Protocol (MCP)

::: tip
***MCP を初めてご利用ですか？*** 簡単な概要と実践的な例については、[MCP の入門ガイド](../../guides/getting-started-mcp.md)をご覧ください。
:::

[Model Context Protocol](https://modelcontextprotocol.org/docs/concepts/architecture)（MCP）は、AI モデルが外部ツールやリソースと構造化された方法でやり取りできるようにする標準化されたプロトコルです。
これは、AI モデルと現実世界をつなぐ架け橋のようなものと考えることができます。統一されたインターフェースを通じて、データベース、API、ファイルシステム、その他の外部サービスへのアクセスをモデルに提供します。
さまざまな環境で柔軟に対応できるよう、複数のトランスポートメカニズムをサポートしています。

[MCP Java SDK](https://modelcontextprotocol.io/sdk/java/mcp-overview) は、Model Context Protocol の Java 実装を提供し、同期および非同期の両方の通信パターンを通じて AI モデルやツールとの標準化されたやり取りを可能にします。

Spring AI は、専用の Boot Starter や MCP Java アノテーションによる包括的なサポートで MCP を採用しており、外部システムとシームレスに接続できる高度な AI 駆動型アプリケーションの構築をかつてないほど容易にしています。
これにより、Spring 開発者は MCP エコシステムの両側に参加できます。つまり、MCP サーバーを利用する AI アプリケーションの構築と、Spring ベースのサービスをより広範な AI コミュニティに公開する MCP サーバーの作成の両方が可能です。
MCP サポートを備えた AI アプリケーションは、[Spring Initializr](https://start.spring.io) を使用してブートストラップできます。

## MCP Java SDK アーキテクチャ {#_mcp_java_sdk_architecture}

::: tip
このセクションでは、[MCP Java SDK アーキテクチャ](https://modelcontextprotocol.io/sdk/java/mcp-overview)の概要を説明します。
Spring AI MCP の統合については、[Spring AI MCP Boot Starters](#_spring_ai_mcp_integration) のドキュメントを参照してください。
:::

Java MCP 実装は、保守性と柔軟性のために懸念事項を分離した 3 層アーキテクチャに従っています。

![MCP Stack Architecture](/spring-ai/mcp/mcp-stack.svg)

*MCP スタックアーキテクチャ*

### クライアント/サーバー層 (Top) {#_clientserver_layer_top}

最上位のレイヤーは、メインのアプリケーションロジックとプロトコル操作を処理します。

- **McpClient** - クライアント側の操作とサーバー接続を管理
- **McpServer** - サーバー側のプロトコル操作とクライアントリクエストを処理
- 両コンポーネントとも、通信管理のために下位のセッション層を利用

### セッション層 (Middle) {#_session_layer_middle}

中間レイヤーは、通信パターンを管理し、接続状態を維持します。

- **McpSession** - コアとなるセッション管理インターフェース
- **McpClientSession** - クライアント固有のセッション実装
- **McpServerSession** - サーバー固有のセッション実装

### トランスポート層 (Bottom) {#_transport_layer_bottom}

最下位のレイヤーは、実際のメッセージ転送とシリアライズを処理します。

- **McpTransport** - JSON-RPC メッセージのシリアライズおよびデシリアライズを管理
- 複数のトランスポート実装（STDIO、HTTP/SSE、Streamable-HTTP など）をサポート
- すべての上位レベル通信の基盤を提供

<table>
<thead>
<tr>
<th>

[MCP クライアント](https://modelcontextprotocol.io/sdk/java/mcp-client)

</th>
<th>

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

MCP クライアントは、Model Context Protocol（MCP）アーキテクチャにおける主要なコンポーネントであり、MCP サーバーとの接続の確立および管理を担当します。プロトコルのクライアント側を実装し、以下を処理します。

- サーバーとの互換性を確保するためのプロトコルバージョンネゴシエーション
- 利用可能な機能を決定するための機能（Capability）ネゴシエーション
- メッセージ転送と JSON-RPC 通信
- ツールの検出と実行
- リソースへのアクセスと管理
- プロンプトシステムのインタラクション
- オプション機能:

  - ルート（Roots）管理
  - サンプリングのサポート

- 同期および非同期操作
- トランスポートオプション:

  - プロセスベース通信用の Stdio ベースのトランスポート
  - Java HttpClient ベースの SSE クライアントトランスポート
  - リアクティブ HTTP ストリーミング用の WebFlux SSE クライアントトランスポート

</td>
<td>

![Java MCP Client Architecture](/spring-ai/mcp/java-mcp-client-architecture.jpg)

</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th>

[MCP サーバー](https://modelcontextprotocol.io/sdk/java/mcp-server)

</th>
<th>

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

MCP サーバーは、ツール、リソース、機能をクライアントに提供する、Model Context Protocol（MCP）アーキテクチャの基盤となるコンポーネントです。プロトコルのサーバー側を実装し、以下を担当します。

- サーバー側のプロトコル操作の実装

  - ツールの公開と検出
  - URI ベースのアクセスによるリソース管理
  - プロンプトテンプレートの提供と処理
  - クライアントとの機能ネゴシエーション
  - 構造化されたロギングと通知

- 同時接続クライアントの管理
- 同期および非同期 API のサポート
- トランスポート実装:

  - Stdio、Streamable-HTTP、Stateless Streamable-HTTP、SSE

</td>
<td>

![Java MCP Server Architecture](/spring-ai/mcp/java-mcp-server-architecture.jpg)

</td>
</tr>
</tbody>
</table>

低レベルの MCP Client/Server API を使用した詳細な実装ガイドについては、[MCP Java SDK ドキュメント](https://modelcontextprotocol.io/sdk/java/mcp-overview)を参照してください。
Spring Boot を使用した簡略化されたセットアップについては、後述の MCP Boot Starter を使用してください。

## Spring AI MCP 統合 {#_spring_ai_mcp_integration}

Spring AI は、以下の Spring Boot Starter を介して MCP 統合を提供します。

### [クライアント Starter](mcp-client-boot-starter-docs.html) {#_client_startersmcp_client_boot_starter_docs_html}

- `spring-ai-starter-mcp-client` - `STDIO`、Servlet ベースの `Streamable-HTTP`、`Stateless Streamable-HTTP`、および `SSE` サポートを提供するコア Starter
- `spring-ai-starter-mcp-client-webflux` - WebFlux ベースの `Streamable-HTTP`、`Stateless Streamable-HTTP`、および `SSE` トランスポート実装

どちらの Starter の Streamable-HTTP 接続も、MCP 2026-07-28（"modern"）プロトコルリビジョンに対応しています。[モダン接続](./mcp-client-boot-starter-docs.md#mcp-modern-connections)を参照してください。

### [サーバー Starter](mcp-server-boot-starter-docs.html) {#_server_startersmcp_server_boot_starter_docs_html}

#### STDIO {#_stdio}

| サーバーの種類 | 依存関係 | プロパティ |
| --- | --- | --- |
| [標準入出力 (STDIO)](./mcp-stdio-sse-server-boot-starter-docs.md) | `spring-ai-starter-mcp-server` | `spring.ai.mcp.server.stdio=true` |
| [モダン STDIO](./mcp-modern-server-boot-starter-docs.md#_stdio_server) | `spring-ai-starter-mcp-server` | `spring.ai.mcp.server.stdio=true` および `spring.ai.mcp.server.protocol=MODERN` |

#### WebMVC {#_webmvc}

<table>
<tbody>
<tr>
<td>

サーバーの種類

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

[SSE WebMVC](./mcp-stdio-sse-server-boot-starter-docs.md#_sse_webmvc_server)

</td>
<td>

`spring-ai-starter-mcp-server-webmvc`

</td>
<td>

`spring.ai.mcp.server.protocol=SSE` または未設定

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

[Stateless Streamable-HTTP WebMVC](./mcp-stateless-server-boot-starter-docs.md#_stateless_webmvc_server)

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

[モダン WebMVC](./mcp-modern-server-boot-starter-docs.md#_webmvc_server)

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

#### WebFlux (リアクティブ) {#_webflux_reactive}

<table>
<tbody>
<tr>
<td>

サーバーの種類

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

[SSE WebFlux](./mcp-stdio-sse-server-boot-starter-docs.md#_sse_webflux_server)

</td>
<td>

`spring-ai-starter-mcp-server-webflux`

</td>
<td>

`spring.ai.mcp.server.protocol=SSE` または未設定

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

[Stateless Streamable-HTTP WebFlux](./mcp-stateless-server-boot-starter-docs.md#_stateless_webflux_server)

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

[モダン WebFlux](./mcp-modern-server-boot-starter-docs.md#_webflux_server)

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

## [Spring AI MCP アノテーション](./mcp-annotations-overview.md) {#_spring_ai_mcp_annotations_mcp_annotations_overview_md}

プログラムによる MCP クライアントおよびサーバーの設定に加えて、Spring AI は [MCP アノテーション](./mcp-annotations-overview.md)モジュールを通じて、MCP サーバーおよびクライアント向けのアノテーションベースのメソッド処理を提供します。
このアプローチにより、Java アノテーションを使用したクリーンで宣言的なプログラミングモデルで、MCP 操作の作成と登録が簡素化されます。

MCP アノテーションモジュールを使用すると、開発者は以下のことが可能になります。

- シンプルなアノテーションを使用して MCP ツール、リソース、プロンプトを作成
- クライアント側の通知とリクエストを宣言的に処理
- ボイラープレートコードを削減し、保守性を向上
- ツールパラメータ用の JSON スキーマを自動生成
- 特別なパラメータとコンテキスト情報へのアクセス

主な機能は以下のとおりです。

- [サーバーアノテーション](./mcp-annotations-server.md): `@McpTool`、`@McpResource`、`@McpPrompt`、`@McpComplete`
- [クライアントアノテーション](./mcp-annotations-client.md): `@McpLogging`、`@McpSampling`、`@McpElicitation`、`@McpProgress`
- [特別なパラメータ](./mcp-annotations-special-params.md): `McpSyncServerExchange`、`McpAsyncServerExchange`、`McpTransportContext`、`McpMeta`
- **自動検出**: 設定可能なパッケージの包含/除外によるアノテーションスキャン
- **Spring Boot 統合**: MCP Boot Starter とのシームレスな統合

## Spring AI 2.0 へのアップグレード {#_upgrading_to_spring_ai_2_0}

***Spring AI 2.0*** 以降、Spring 固有の MCP トランスポート実装（`mcp-spring-webflux` および `mcp-spring-webmvc`）は MCP Java SDK から提供されなくなりました。これらは Spring AI プロジェクト自体に移動されました。これは破壊的変更（breaking change）であり、これらのトランスポートアーティファクトまたはクラスを直接参照しているアプリケーションでは、依存関係とインポートの更新が必要です。

### Maven 依存関係のグループ ID の変更 {#_maven_dependency_group_id_change}

`mcp-spring-webflux` および `mcp-spring-webmvc` アーティファクトは、`io.modelcontextprotocol.sdk` グループから `org.springframework.ai` に移動しました。

**変更前 (MCP Java SDK &lt; 1.0.x および Spring AI &lt; 2.0.x)**

```xml
<dependency>
    <groupId>io.modelcontextprotocol.sdk</groupId>
    <artifactId>mcp-spring-webflux</artifactId>
</dependency>

<dependency>
    <groupId>io.modelcontextprotocol.sdk</groupId>
    <artifactId>mcp-spring-webmvc</artifactId>
</dependency>
```

**変更後 (MCP Java SDK &gt;= 1.0.x および Spring AI &gt;= 2.0.x)**

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>mcp-spring-webflux</artifactId>
</dependency>

<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>mcp-spring-webmvc</artifactId>
</dependency>
```

::: info
`spring-ai-bom` または Spring AI の Starter 依存関係（`spring-ai-starter-mcp-server-webflux`、`spring-ai-starter-mcp-server-webmvc`、`spring-ai-starter-mcp-client-webflux`）を使用する場合、BOM が自動的に管理するため、***明示的なバージョン指定は不要***です。
:::

### Java パッケージの再配置 {#_java_package_relocation}

すべてのトランスポートクラスが `org.springframework.ai` パッケージに再配置されました。

**サーバートランスポートクラス**

| クラス | 旧パッケージ (MCP SDK) | 新パッケージ (Spring AI) |
| --- | --- | --- |
| `WebFluxSseServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webflux.transport` |
| `WebFluxStreamableServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webflux.transport` |
| `WebFluxStatelessServerTransport` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webflux.transport` |
| `WebMvcSseServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webmvc.transport` |
| `WebMvcStreamableServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webmvc.transport` |
| `WebMvcStatelessServerTransport` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webmvc.transport` |

**クライアントトランスポートクラス**

| クラス | 旧パッケージ (MCP SDK) | 新パッケージ (Spring AI) |
| --- | --- | --- |
| `WebFluxSseClientTransport` | `io.modelcontextprotocol.client.transport` | `org.springframework.ai.mcp.client.webflux.transport` |
| `WebClientStreamableHttpTransport` | `io.modelcontextprotocol.client.transport` | `org.springframework.ai.mcp.client.webflux.transport` |

**インポートの更新例**

```java
// 変更前
import io.modelcontextprotocol.server.transport.WebFluxSseServerTransportProvider;
import io.modelcontextprotocol.server.transport.WebMvcSseServerTransportProvider;
import io.modelcontextprotocol.client.transport.WebFluxSseClientTransport;
import io.modelcontextprotocol.client.transport.WebClientStreamableHttpTransport;

// 変更後
import org.springframework.ai.mcp.server.webflux.transport.WebFluxSseServerTransportProvider;
import org.springframework.ai.mcp.server.webmvc.transport.WebMvcSseServerTransportProvider;
import org.springframework.ai.mcp.client.webflux.transport.WebFluxSseClientTransport;
import org.springframework.ai.mcp.client.webflux.transport.WebClientStreamableHttpTransport;
```

### MCP SDK のバージョン要件 {#_mcp_sdk_version_requirement}

Spring AI 2.0 には ***MCP Java SDK 1.0.0***（RC1 以降）が必要です。SDK のバージョンは `0.18.x` から `1.0.x` リリースラインに引き上げられました。それに応じて BOM または明示的なバージョンを更新してください。

### Spring Boot 自動設定を利用している場合 {#_spring_boot_auto_configuration_users}

Spring AI Starter を介した ***Spring Boot 自動設定のみ***に依存している場合は、Java コードを変更する必要は***ありません***。自動設定は、内部で新しいパッケージを参照するようにすでに更新されています。上記のとおり、`pom.xml` または `build.gradle` の依存関係座標のみを更新してください。

## その他のリソース {#_additional_resources}

- [MCP アノテーションのドキュメント](./mcp-annotations-overview.md)
- [MCP クライアント Boot Starter のドキュメント](mcp-client-boot-starter-docs.html)
- [MCP サーバー Boot Starter のドキュメント](mcp-server-boot-starter-docs.html)
- [MCP ユーティリティのドキュメント](mcp-helpers.html)
- [Model Context Protocol 仕様](https://modelcontextprotocol.github.io/specification/)