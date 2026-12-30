# Model Context Protocol (MCP)

[Model Context Protocol](https://modelcontextprotocol.io)（MCP）は、他のプログラムが提供するツール、リソース、プロンプトをAIアプリケーションが利用できるようにするためのオープンプロトコルです。
MCPサーバーがこれらを提供し、AIアプリケーション内のMCPクライアントがそれらを呼び出します。

Spring AIは双方をサポートしています。
アプリケーションは、MCPサーバーのツールをあたかも自身のものであるかのように利用でき、また自身がMCPサーバーとなって独自のツール、リソース、プロンプトを提供することもできます。

<a id="mcp-architecture"></a>

![Spring AIアプリケーションにおけるMCPクライアントとサーバー](/spring-ai/mcp-architecture.svg)

お使いのアプリケーションはMCPの*ホスト*となります。
接続するサーバーごとに1つのMCPクライアントを持ち、その`ChatClient`はすべてのサーバーのツールを使用します。
各サーバーはサービスをラップしており、そのサービスのプロバイダーによって一度だけビルドされます。
そのため、M個のアプリケーションとN個のサービスがある場合でも、M × N ではなく M + N の統合で済みます。各アプリケーションはMCPに対応する処理を1回書くだけでよく、各サービスもMCPの提供を1回実装するだけで済みます。

::: tip
MCPを初めて利用しますか？
[MCPサーバーの構築と利用](../tutorials/mcp.md)チュートリアルでは、サーバーとクライアントを段階的に構築する方法を解説しています。
:::

## Spring AIが提供するもの {#_what_spring_ai_adds}

Spring AIは、プロトコルを実装した[MCP Java SDK](https://java.sdk.modelcontextprotocol.io/latest/overview/)を基盤として構築されています。
その上で、Spring AIは以下の機能を提供します。

- 構成プロパティからMCPクライアントを作成し、BeanからMCPサーバーを作成するSpring Bootスターター。
- Spring AIツールへのブリッジ：MCPサーバーのツールは`ChatClient`が利用できる`ToolCallback`インスタンスとなり、独自の`ToolCallback` BeanはMCPサーバーのツールになります。
- サーバー用の`@McpTool`や`@McpResource`、クライアント用の`@McpElicitation`などの[MCPアノテーション](./annotations/index.md)。
- MCPサーバー向けのSpring WebMVCおよびWebFluxトランスポート。

コミュニティプロジェクトである[MCP Security](https://github.com/spring-ai-community/mcp-security)は、Spring AIのMCPサーバーおよびクライアントにOAuth 2.0とAPIキーのセキュリティを追加します。詳細は[MCPセキュリティ](./security.md)を参照してください。

## ModernかLegacyか？ {#modern-or-legacy}

MCPには2つの世代があり、Spring AIは両方をサポートしています。

- **Modern**: 仕様の[2026-07-28リビジョン](https://modelcontextprotocol.io/specification/2026-07-28)。
  ハンドシェイクやセッションは存在せず、すべてのリクエストが独立しています。
- **Legacy**: 2025-11-25リビジョンおよびそれ以前のもの。
  クライアントとサーバーは`initialize`ハンドシェイクを用いてセッションを確立します。

Legacyだからといって非推奨（deprecated）というわけではありません。両方の世代がサポートされており、1つのアプリケーションで両方を使用することも可能です。
ただし、2つの世代間で直接通信することはできないため、通信相手が対応している世代を選択してください。
ModernクライアントからLegacyサーバーを呼び出すことはできず、LegacyクライアントからModernサーバーを呼び出すこともできません。

|  | Legacy | Modern (2026-07-28) |
| --- | --- | --- |
| ライフサイクル | `initialize`ハンドシェイクの後にセッションを確立。 | なし。すべてのリクエストがプロトコルバージョンとクライアントの機能を保持。 |
| ユーザーからの入力 | サーバーがクライアントへelicitation、sampling、rootsリクエストを送信。 | サーバーが入力が必要である旨を返し、クライアントが回答を含めてリクエストを再送信。Spring AIクライアントはelicitationをサポートしていますが、samplingはサポートしていません。 |
| サーバーのスケーリング | ステートレスサーバーを除き、セッションはサーバープロセス内に保持。 | 任意のサーバーインスタンスが任意のリクエストに応答可能。 |
| コネクションあたりのクライアント数 | 1つのクライアントをすべてのリクエストで共有。 | デフォルトではリクエストごとに1クライアント（`client-scope`で設定可能）。 |
| クライアント設定 | `protocol: MODERN`が設定されていないすべての接続。 | `protocol: MODERN`を指定したStreamable HTTPまたはSTDIO接続。 |
| サーバー設定 | `spring.ai.mcp.server.protocol`に`STREAMABLE`（推奨）、`STATELESS`、または`SSE`（非推奨）を設定、あるいは`spring.ai.mcp.server.stdio=true`。プロパティを設定しない場合は、非推奨の`SSE`が選択されます。 | WebMVC、WebFlux、STDIO向けに`spring.ai.mcp.server.protocol=MODERN`を設定。 |
| ガイド | [クライアントトランスポート](./client/transports.md)、[MCPサーバー](./server/index.md) | [2026-07-28 接続](./client/modern.md)、[2026-07-28 サーバー](./server/modern.md) |

アノテーションと`ToolCallback`ブリッジは、どちらの世代でも同様に動作します。
一部のアノテーションとパラメーターは片方の世代にのみ適用されます。詳細は[プロトコルサポート](./annotations/index.md#protocol-support)を参照してください。

::: info
2026-07-28リビジョンには、MCP Java SDKの`2.2.0`系統以降が必要です。これはSpring AIがデフォルトで使用するバージョンです。
:::

## スターター {#_spring_ai_mcp_integration}

### クライアント {#_client}

| スターター | トランスポート |
| --- | --- |
| `spring-ai-starter-mcp-client` | STDIO、およびJDK `HttpClient`を介したStreamable HTTPとSSE（非推奨）。 |
| `spring-ai-starter-mcp-client-webflux` | STDIO、およびWebFlux `WebClient`を介したStreamable HTTPとSSE（非推奨）。 |

Modern接続では、どちらのスターターでもJDK `HttpClient`トランスポートが使用されます。
詳細は[MCPクライアント](./client/index.md)を参照してください。

### サーバー {#_server}

| スターター | トランスポート | 選択方法 |
| --- | --- | --- |
| `spring-ai-starter-mcp-server` | STDIO | `spring.ai.mcp.server.stdio=true`（Modernサーバーの場合はさらに`spring.ai.mcp.server.protocol=MODERN`）。 |
| `spring-ai-starter-mcp-server-webmvc` | Spring WebMVC上のHTTP | `spring.ai.mcp.server.protocol`: `STREAMABLE`（推奨）、`STATELESS`、`MODERN`、または`SSE`（非推奨）。 |
| `spring-ai-starter-mcp-server-webflux` | Spring WebFlux上のHTTP | `spring.ai.mcp.server.protocol`: `STREAMABLE`（推奨）、`STATELESS`、`MODERN`、または`SSE`（非推奨）。 |

`spring.ai.mcp.server.protocol`は明示的に（例えば`STREAMABLE`に）設定してください。
このプロパティを設定しない場合、WebMVCおよびWebFluxスターターは非推奨の`SSE`トランスポートを選択します。
詳細は[MCPサーバー](./server/index.md)を参照してください。

## MCP Java SDK {#_the_mcp_java_sdk}

スターターは、MCP Java SDKのクライアントとサーバーを作成および構成します。
構成プロパティの範囲を超えてカスタマイズする場合や、Spring Bootなしで使用する場合は、SDKのドキュメントを参照してください。

- [概要](https://java.sdk.modelcontextprotocol.io/latest/overview/)：両世代のアーキテクチャについて説明しています。
- [MCPクライアント (2026-07-28)](https://java.sdk.modelcontextprotocol.io/latest/client-modern/) および [MCPサーバー (2026-07-28)](https://java.sdk.modelcontextprotocol.io/latest/server-modern/)。
- Legacy世代向けの [MCPクライアント](https://java.sdk.modelcontextprotocol.io/latest/client/) および [MCPサーバー](https://java.sdk.modelcontextprotocol.io/latest/server/)。

## このセクションの内容 {#_in_this_section}

- [MCPクライアント](./client/index.md)：アプリケーションをMCPサーバーに接続します。
- [MCPサーバー](./server/index.md)：ツール、リソース、プロンプトを公開します。
- [MCPアノテーション](./annotations/index.md)：メソッド上でサーバー機能やクライアントハンドラーを宣言します。
- [MCPセキュリティ](./security.md)：サーバーを保護し、クライアントを認可します。
- [MCPユーティリティ](./utilities.md)：MCPツールとSpring AIツールの相互変換を行います。
- [MCPツールの利用](../tools/mcp.md)：MCPサーバーのツールを`ChatClient`に渡します。
- [Spring AI 2.0におけるMCPの変更点](../upgrading/mcp-2-0.md)：2.0での変更点の一覧です。