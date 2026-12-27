# MCP Annotations

Spring AI MCP Annotationsモジュールは、Javaにおける[Model Context Protocol (MCP)](https://modelcontextprotocol.io)サーバーおよびクライアント向けのアノテーションベースのメソッド処理を提供します。
Javaアノテーションを使用したクリーンで宣言的なアプローチを通じて、MCPサーバーメソッドおよびクライアントハンドラーの作成と登録をシンプルにします。

MCP Annotationsを使用することで、開発者は宣言的アノテーションを用いてMCPオペレーションハンドラーを作成および登録できるようになります。
このアプローチにより、ボイラープレートコードが削減され、保守性が向上するため、MCPサーバーおよびクライアント機能の実装が容易になります。

本ライブラリは、[MCP Java SDK](https://github.com/modelcontextprotocol/java-sdk)をベースに構築されており、MCPサーバーおよびクライアントを実装するためのより高レベルなアノテーションベースのプログラミングモデルを提供します。

## アーキテクチャ {#_architecture}

MCPは、クライアントが提供する機能、サーバーが提供する機能、および双方が使用する機能を定義しています。
以下の図は、各機能とそれを実装するSpring AIのアノテーションまたはAPIを示しています。
機能を選択すると、その説明に移動します。

![Spring AIにおけるMCPクライアントおよびサーバーの機能](/spring-ai/mcp-capabilities.svg)

アスタリスクが付いている機能はレガシー接続でのみ利用可能です。[プロトコルサポート](#protocol-support)を参照してください。

MCP Annotationsモジュールは以下で構成されています。

### サーバーアノテーション {#_server_annotations}

MCPサーバー向けに、以下のアノテーションが提供されています。

- `@McpTool` - JSONスキーマの自動生成を備えたMCPツールの実装
- `@McpResource` - URIテンプレートを介したリソースへのアクセスを提供
- `@McpPrompt` - プロンプトメッセージの生成
- `@McpComplete` - オートコンプリート機能の提供

### クライアントアノテーション {#_client_annotations}

MCPクライアント向けに、以下のアノテーションが提供されています。

- `@McpLogging` - ロギングメッセージ通知の処理
- `@McpSampling` - サンプリングリクエストの処理
- `@McpElicitation` - 追加情報を収集するためのエリシテーション（elicitation）リクエストの処理
- `@McpProgress` - 長時間実行されるオペレーション中の進行状況通知の処理
- `@McpToolListChanged` - ツールリスト変更通知の処理
- `@McpResourceListChanged` - リソースリスト変更通知の処理
- `@McpPromptListChanged` - プロンプトリスト変更通知の処理

クライアントアノテーションは、レガシー接続だけでなく、MCP 2026-07-28（「モダン」）プロトコルリビジョンを使用する接続にも対応しています。[モダン接続](../client/modern.md)を参照してください。

### 特殊なパラメーターとアノテーション {#_special_parameters_and_annotations}

- `McpSyncRequestContext` - 同期オペレーション用の特殊なパラメーター型。元のリクエスト、サーバーエクスチェンジ、トランスポートコンテキスト、ならびにロギング、進行状況、サンプリング、エリシテーション、ルートアクセス用の便利なメソッドなど、MCPリクエストコンテキストへアクセスするための統合インターフェースを提供します。
  このパラメーターは自動的に注入され、JSONスキーマ生成から除外されます。
  ***Complete、Prompt、Resource、およびToolメソッドでサポートされています。***
  ステートレスサーバーは、これを宣言しているメソッドを警告とともスキップします。
- `McpAsyncRequestContext` - 非同期オペレーション用の特殊なパラメーター型。`McpSyncRequestContext`と同じ統合インターフェースを提供しますが、リアクティブ（Monoベース）の戻り値型を持ちます。
  このパラメーターは自動的に注入され、JSONスキーマ生成から除外されます。
  ***Complete、Prompt、Resource、およびToolメソッドでサポートされています。***
- `McpTransportContext` - ステートレスオペレーション用の特殊なパラメーター型。完全なサーバーエクスチェンジ機能を持たずに、トランスポートレベルのコンテキストへの軽量なアクセスを提供します。
  このパラメーターは自動的に注入され、JSONスキーマ生成から除外されます。
- `@McpProgressToken` - リクエストから進行状況トークンを受け取るメソッドパラメーターをマークします。
  このパラメーターは自動的に注入され、生成されたJSONスキーマから除外されます。
  ***注意:*** `McpSyncRequestContext`または`McpAsyncRequestContext`を使用する場合、このアノテーションを使用する代わりに`ctx.request().progressToken()`を介して進行状況トークンにアクセスできます。
- `McpMeta` - MCPリクエスト、通知、および結果からメタデータへのアクセスを提供する特殊なパラメーター型。
  このパラメーターは自動的に注入され、パラメーター数の制限およびJSONスキーマ生成から除外されます。
  ***注意:*** `McpSyncRequestContext`または`McpAsyncRequestContext`を使用する場合、代わりに`ctx.requestMeta()`を介してメタデータを取得できます。
- `MetaProvider` - ツール、プロンプト、およびリソース宣言用の`_meta`フィールドデータを提供するために実装されるインターフェース。
  `@McpTool`、`@McpPrompt`、および`@McpResource`の`metaProvider`属性を介して参照されます。

## プロトコルサポート {#protocol-support}

これらのアノテーションは、レガシーリビジョン（2025-11-25以前）と2026-07-28リビジョンの両世代のプロトコルに対応しています。
2026-07-28リビジョンにはセッションが存在せず、サーバーからクライアントへのリクエストもないため、一部のアノテーションとパラメーターは片方の世代にのみ適用されます。
相違点については、[モダンかレガシーか？](../index.md#modern-or-legacy)を参照してください。

<table>
<thead>
<tr>
<th>

アノテーションまたはパラメーター

</th>
<th>

レガシー

</th>
<th>

2026-07-28

</th>
<th>

備考

</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4">

サーバー

</td>
</tr>
<tr>
<td>

`@McpTool`, `@McpResource`, `@McpPrompt`, `@McpComplete`

</td>
<td>

Yes

</td>
<td>

Yes

</td>
<td>

2026-07-28サーバーでは、補完（completion）はそのプロンプトまたはリソーステンプレートに属します。

</td>
</tr>
<tr>
<td>

`requiredCapabilities` 属性

</td>
<td>

No

</td>
<td>

Yes

</td>
<td>

レガシーサーバーでは警告ととも無視されます。

</td>
</tr>
<tr>
<td>

`@McpResource` の `ttlMs` および `cacheScope` 属性

</td>
<td>

No

</td>
<td>

Yes

</td>
<td>

レガシーサーバーでは警告ととも無視されます。

</td>
</tr>
<tr>
<td>

`McpSyncServerExchange`, `McpAsyncServerExchange`

</td>
<td>

Yes

</td>
<td>

No

</td>
<td>

コールバックを行うセッションが存在しません。
レガシーのステートレスサーバーは、これらを宣言しているメソッドを警告とともスキップします。

</td>
</tr>
<tr>
<td>

`McpSyncRequestContext`, `McpAsyncRequestContext`

</td>
<td>

Yes

</td>
<td>

No

</td>
<td>

代わりに `McpModernRequestContext` を使用してください。
レガシーのステートレスサーバーは、これらを宣言しているメソッドを警告とともスキップします。

</td>
</tr>
<tr>
<td>

`McpModernRequestContext`, `McpSyncNotifier`, `McpAsyncNotifier`

</td>
<td>

No

</td>
<td>

Yes

</td>
<td>

[プログラミングモデル](../server/modern.md#_programming_model)を参照してください。

</td>
</tr>
<tr>
<td colspan="4">

クライアント

</td>
</tr>
<tr>
<td>

`@McpElicitation`, `@McpProgress`

</td>
<td>

Yes

</td>
<td>

Yes

</td>
<td>

[エリシテーションおよび進行状況ハンドラー](../client/modern.md#_elicitation_and_progress_handlers)を参照してください。

</td>
</tr>
<tr>
<td>

`@McpToolListChanged`, `@McpResourceListChanged`, `@McpPromptListChanged`

</td>
<td>

Yes

</td>
<td>

Yes

</td>
<td>

2026-07-28接続では、`listen=true` が設定されている場合にのみ呼び出されます。

</td>
</tr>
<tr>
<td>

`@McpSampling`, `@McpLogging`

</td>
<td>

Yes

</td>
<td>

No

</td>
<td>

2026-07-28リビジョンにはサンプリングリクエストもロギングリクエストも存在しません。起動時に警告がログ出力されます。

</td>
</tr>
</tbody>
</table>

## はじめに {#_getting_started}

### 依存関係 {#_dependencies}

プロジェクトにMCPアノテーションの依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-mcp-annotations</artifactId>
</dependency>
```

以下のいずれかのMCP Boot Starterを使用すると、MCPアノテーションは自動的に組み込まれます。

- `spring-ai-starter-mcp-client`
- `spring-ai-starter-mcp-client-webflux`
- `spring-ai-starter-mcp-server`
- `spring-ai-starter-mcp-server-webflux`
- `spring-ai-starter-mcp-server-webmvc`

### 設定 {#_configuration}

MCP Boot Starterを使用する場合、アノテーションスキャンはデフォルトで有効になっています。
以下のプロパティを使用して、スキャンの動作を設定できます。

#### クライアントアノテーションスキャナー {#_client_annotation_scanner}

```yaml
spring:
  ai:
    mcp:
      client:
        annotation-scanner:
          enabled: true  # アノテーションスキャンの有効化/無効化
```

#### サーバーアノテーションスキャナー {#_server_annotation_scanner}

```yaml
spring:
  ai:
    mcp:
      server:
        annotation-scanner:
          enabled: true  # アノテーションスキャンの有効化/無効化
```

## クイックサンプル {#_quick_example}

以下は、MCPアノテーションを使用して計算機ツールを作成する簡単な例です。

```java
@Component
public class CalculatorTools {

    @McpTool(name = "add", description = "Add two numbers together")
    public int add(
            @McpToolParam(description = "First number", required = true) int a,
            @McpToolParam(description = "Second number", required = true) int b) {
        return a + b;
    }

    @McpTool(name = "multiply", description = "Multiply two numbers")
    public double multiply(
            @McpToolParam(description = "First number", required = true) double x,
            @McpToolParam(description = "Second number", required = true) double y) {
        return x * y;
    }
}
```

以下は、ロギング用のシンプルなクライアントハンドラーです。

```java
@Component
public class LoggingHandler {

    @McpLogging(clients = "my-server")
    public void handleLoggingMessage(LoggingMessageNotification notification) {
        System.out.println("Received log: " + notification.level() +
                          " - " + notification.data());
    }
}
```

Spring Bootの自動構成（auto-configuration）により、これらのアノテーションが付けられたBeanは自動的に検出され、MCPサーバーまたはクライアントに登録されます。

## ドキュメント {#_documentation}

- [クライアントアノテーション](./client.md) - クライアント側のアノテーションに関する詳細ガイド
- [サーバーアノテーション](./server.md) - サーバー側のアノテーションに関する詳細ガイド
- [特殊なパラメーター](./special-params.md) - 特殊なパラメーター型に関するガイド
- [サンプル](./examples.md) - 包括的なサンプルとユースケース

## 参考資料 {#_additional_resources}

- [MCPの概要](../index.md)
- [MCP Client Boot Starter](../client/index.md)
- [MCP Server Boot Starter](../server/index.md)
- [Model Context Protocol Specification](https://modelcontextprotocol.io/specification/latest)