# MCP Annotations

Spring AI MCP Annotations モジュールは、Java における [Model Context Protocol (MCP)](https://github.com/modelcontextprotocol/spec) サーバーおよびクライアント向けに、アノテーションベースのメソッド処理を提供します。
Java アノテーションを使用したクリーンで宣言的なアプローチを通じて、MCP サーバーメソッドおよびクライアントハンドラーの作成と登録をシンプルにします。

```text
 MCP Annotations を使用すると、開発者は宣言的なアノテーションを使用して MCP オペレーションハンドラーを作成および登録できます。
このアプローチは、ボイラープレートコードを削減し、保守性を向上させることで、MCP サーバーおよびクライアント機能の実装を簡素化します。
```

このライブラリは、[MCP Java SDK](https://github.com/modelcontextprotocol/java-sdk) を基盤として構築されており、MCP サーバーおよびクライアントを実装するための、より高水準なアノテーションベースのプログラミングモデルを提供します。

## アーキテクチャ {#_architecture}

MCP Annotations モジュールは以下で構成されています。

### サーバーアノテーション {#_server_annotations}

MCP サーバー向けには、以下のアノテーションが提供されています。

- `@McpTool` - 自動 JSON スキーマ生成を備えた MCP ツールを実装します
- `@McpResource` - URI テンプレートを介したリソースへのアクセスを提供します
- `@McpPrompt` - プロンプトメッセージを生成します
- `@McpComplete` - オートコンプリート機能を提供します

### クライアントアノテーション {#_client_annotations}

MCP クライアント向けには、以下のアノテーションが提供されています。

- `@McpLogging` - ログメッセージ通知を処理します
- `@McpSampling` - サンプリングリクエストを処理します
- `@McpElicitation` - 追加情報を収集するための elicitation リクエストを処理します
- `@McpProgress` - 長時間実行されるオペレーション中の進捗通知を処理します
- `@McpToolListChanged` - ツール一覧の変更通知を処理します
- `@McpResourceListChanged` - リソース一覧の変更通知を処理します
- `@McpPromptListChanged` - プロンプト一覧の変更通知を処理します

クライアントアノテーションは、レガシー接続だけでなく、MCP 2026-07-28 (「モダン」) プロトコルリビジョンに対応する接続もサポートします。[Modern Connections](./mcp-client-boot-starter-docs.md#mcp-modern-connections) を参照してください。

### 特殊なパラメーターとアノテーション {#_special_parameters_and_annotations}

- `McpSyncRequestContext` - 同期オペレーション向けの特殊なパラメーター型で、元のリクエスト、サーバーエクスチェンジ（ステートフルオペレーション用）、トランスポートコンテキスト（ステートレスオペレーション用）、ならびにロギング、進捗、サンプリング、elicitation、およびルートアクセス用の便利なメソッドなど、MCP リクエストコンテキストにアクセスするための統合インターフェースを提供します。このパラメーターは自動的にインジェクトされ、JSON スキーマ生成からは除外されます。***Complete、Prompt、Resource、および Tool メソッドでサポートされています。***
- `McpAsyncRequestContext` - 非同期オペレーション向けの特殊なパラメーター型で、`McpSyncRequestContext` と同じ統合インターフェースを提供しますが、戻り値の型がリアクティブ（Mono ベース）になります。このパラメーターは自動的にインジェクトされ、JSON スキーマ生成からは除外されます。***Complete、Prompt、Resource、および Tool メソッドでサポートされています。***
- `McpTransportContext` - ステートレスオペレーション向けの特殊なパラメーター型で、完全なサーバーエクスチェンジ機能を持たずに、トランスポートレベルのコンテキストへの軽量なアクセスを提供します。このパラメーターは自動的にインジェクトされ、JSON スキーマ生成からは除外されます。
- `@McpProgressToken` - リクエストから進捗トークン（progress token）を受け取るメソッドパラメーターをマークします。このパラメーターは自動的にインジェクトされ、生成される JSON スキーマからは除外されます。***注意:*** `McpSyncRequestContext` または `McpAsyncRequestContext` を使用する場合、このアノテーションを使用する代わりに `ctx.request().progressToken()` を介して進捗トークンにアクセスできます。
- `McpMeta` - MCP リクエスト、通知、および結果からメタデータへのアクセスを提供する特殊なパラメーター型です。このパラメーターは自動的にインジェクトされ、パラメーター数の制限および JSON スキーマ生成からは除外されます。***注意:*** `McpSyncRequestContext` または `McpAsyncRequestContext` を使用する場合、代わりに `ctx.requestMeta()` を介してメタデータを取得できます。
- `MetaProvider` - ツール、プロンプト、およびリソースの宣言に `_meta` フィールドデータを提供するために実装されるインターフェースです。`@McpTool`、`@McpPrompt`、および `@McpResource` の `metaProvider` 属性を介して参照されます。

## はじめに {#_getting_started}

### 依存関係 {#_dependencies}

プロジェクトに MCP アノテーションの依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-mcp-annotations</artifactId>
</dependency>
```

MCP アノテーションは、以下のいずれかの MCP Boot Starter を使用すると自動的に含まれます。

- `spring-ai-starter-mcp-client`
- `spring-ai-starter-mcp-client-webflux`
- `spring-ai-starter-mcp-server`
- `spring-ai-starter-mcp-server-webflux`
- `spring-ai-starter-mcp-server-webmvc`

### 設定 {#_configuration}

MCP Boot Starter を使用する場合、アノテーションスキャンはデフォルトで有効になっています。以下のプロパティを使用してスキャンの動作を設定できます。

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

## クイックな例 {#_quick_example}

以下は、MCP アノテーションを使用して電卓ツールを作成する簡単な例です。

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

そして、ロギング用のシンプルなクライアントハンドラーです。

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

Spring Boot の自動構成（auto-configuration）により、これらのアノテーションが付与された Bean は自動的に検出され、MCP サーバーまたはクライアントに登録されます。

## ドキュメント {#_documentation}

- [Client Annotations](./mcp-annotations-client.md) - クライアント側アノテーションの詳細ガイド
- [Server Annotations](./mcp-annotations-server.md) - サーバー側アノテーションの詳細ガイド
- [Special Parameters](./mcp-annotations-special-params.md) - 特殊なパラメーター型のガイド
- [Examples](./mcp-annotations-examples.md) - 包括的なサンプルとユースケース

## 追加リソース {#_additional_resources}

- [MCP Overview](./mcp-overview.md)
- [MCP Client Boot Starter](./mcp-client-boot-starter-docs.md)
- [MCP Server Boot Starter](./mcp-server-boot-starter-docs.md)
- [Model Context Protocol Specification](https://modelcontextprotocol.github.io/specification/)