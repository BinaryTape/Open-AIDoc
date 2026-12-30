# MCPアノテーションの特殊パラメータ

MCPアノテーションは、アノテーションが付与されたメソッドに追加のコンテキストや機能を提供する、いくつかの特殊なパラメータ型をサポートしています。
これらのパラメータはフレームワークによって自動的にインジェクト（注入）され、JSONスキーマ生成からは除外されます。

## 特殊パラメータ型 {#_special_parameter_types}

### MetaProvider {#_metaprovider}

`MetaProvider` インターフェースは、ツール、プロンプト、リソース宣言における `_meta` フィールドのデータを提供します。

#### 概要 {#_overview}

- `@McpTool(metaProvider = …)`、`@McpPrompt(metaProvider = …)`、または `@McpResource(metaProvider = …)` で参照されるクラスとして実装されます
- 起動時にツール／プロンプト／リソースの仕様に対して、静的または計算されたメタデータを付加できます
- デフォルトの `DefaultMetaProvider` は空のマップを返します（`_meta` は追加されません）

#### カスタムMetaProvider {#_custom_metaprovider}

```java
public class MyToolMetaProvider implements MetaProvider {

    @Override
    public Map<String, Object> getMeta() {
        return Map.of(
            "version", "1.0",
            "team", "platform",
            "experimental", false
        );
    }
}

@McpTool(name = "my-tool",
         description = "Tool with metadata",
         metaProvider = MyToolMetaProvider.class)
public String myTool(@McpToolParam(description = "Input") String input) {
    return "Processed: " + input;
}
```

同様のパターンが `@McpPrompt` や `@McpResource` にも適用されます。

### McpMeta {#_mcpmeta}

`McpMeta` クラスは、MCPリクエスト、通知、および結果からのメタデータへのアクセスを提供します。

#### 概要 {#_overview_2}

- メソッドパラメータとして使用されると、自動的にインジェクトされます
- パラメータ数の制限およびJSONスキーマ生成から除外されます
- `get(String key)` メソッドを通じてメタデータへの便利なアクセスを提供します
- リクエストにメタデータが存在しない場合は、空の `McpMeta` オブジェクトがインジェクトされます

#### ツールでの使用例 {#_usage_in_tools}

```java
@McpTool(name = "contextual-tool", description = "Tool with metadata access")
public String processWithContext(
        @McpToolParam(description = "Input data", required = true) String data,
        McpMeta meta) {

    // リクエストからメタデータにアクセス
    String userId = (String) meta.get("userId");
    String sessionId = (String) meta.get("sessionId");
    String userRole = (String) meta.get("userRole");

    // メタデータを使用して動作をカスタマイズ
    if ("admin".equals(userRole)) {
        return processAsAdmin(data, userId);
    } else {
        return processAsUser(data, userId);
    }
}
```

#### リソースでの使用例 {#_usage_in_resources}

```java
@McpResource(uri = "secure-data://{id}", name = "Secure Data")
public ReadResourceResult getSecureData(String id, McpMeta meta) {

    String requestingUser = (String) meta.get("requestingUser");
    String accessLevel = (String) meta.get("accessLevel");

    // メタデータを使用してアクセス権限をチェック
    if (!"admin".equals(accessLevel)) {
        return ReadResourceResult.builder(List.of(
            TextResourceContents.builder("secure-data://" + id,
                "Access denied").mimeType("text/plain").build()
        )).build();
    }

    String data = loadSecureData(id);
    return ReadResourceResult.builder(List.of(
        TextResourceContents.builder("secure-data://" + id,
            data).mimeType("text/plain").build()
    )).build();
}
```

#### プロンプトでの使用例 {#_usage_in_prompts}

```java
@McpPrompt(name = "localized-prompt", description = "Localized prompt generation")
public GetPromptResult localizedPrompt(
        @McpArg(name = "topic", required = true) String topic,
        McpMeta meta) {

    String language = (String) meta.get("language");
    String region = (String) meta.get("region");

    // メタデータに基づいてローカライズされたコンテンツを生成
    String message = generateLocalizedMessage(topic, language, region);

    return GetPromptResult.builder(List.of(new PromptMessage(Role.ASSISTANT, TextContent.builder(message).build())))
        .description("Localized Prompt")
        .build();
}
```

### @McpProgressToken {#_mcpprogresstoken}

`@McpProgressToken` アノテーションは、MCPリクエストからプログラストークン（進捗トークン）を受け取るパラメータをマークします。

#### 概要 {#_overview_3}

- パラメータの型は `String` である必要があります
- リクエストからプログラストークンの値を自動的に受け取ります
- 生成されるJSONスキーマから除外されます
- プログラストークンが存在しない場合は、`null` がインジェクトされます
- 長時間実行されるオペレーションの追跡に使用されます

#### ツールでの使用例 {#_usage_in_tools_2}

```java
@McpTool(name = "long-operation", description = "Long-running operation with progress")
public String performLongOperation(
        @McpProgressToken String progressToken,
        @McpToolParam(description = "Operation name", required = true) String operation,
        @McpToolParam(description = "Duration in seconds", required = true) int duration,
        McpSyncServerExchange exchange) {

    if (progressToken != null) {
        // 初期の進捗を送信
        exchange.progressNotification(ProgressNotification.builder(progressToken, 0.0)
            .total(1.0).message("Starting " + operation).build());

        // 進捗を更新しながら処理をシミュレート
        for (int i = 1; i <= duration; i++) {
            Thread.sleep(1000);
            double progress = (double) i / duration;

            exchange.progressNotification(ProgressNotification.builder(progressToken, progress)
                .total(1.0).message(String.format("Processing... %d%%", (int)(progress * 100))).build());
        }
    }

    return "Operation " + operation + " completed";
}
```

#### リソースでの使用例 {#_usage_in_resources_2}

```java
@McpResource(uri = "large-file://{path}", name = "Large File Resource")
public ReadResourceResult getLargeFile(
        @McpProgressToken String progressToken,
        String path,
        McpSyncServerExchange exchange) {

    File file = new File(path);
    long fileSize = file.length();

    if (progressToken != null) {
        // ファイル読み込みの進捗を追跡
        exchange.progressNotification(ProgressNotification.builder(progressToken, 0.0)
            .total(fileSize).message("Reading file").build());
    }

    String content = readFileWithProgress(file, progressToken, exchange);

    if (progressToken != null) {
        exchange.progressNotification(ProgressNotification.builder(progressToken, fileSize)
            .total(fileSize).message("File read complete").build());
    }

    return ReadResourceResult.builder(List.of(
        TextResourceContents.builder("large-file://" + path, content).mimeType("text/plain").build()
    )).build();
}
```

### McpSyncRequestContext / McpAsyncRequestContext {#_mcpsyncrequestcontext_mcpasyncrequestcontext}

リクエストコンテキストオブジェクトは、MCPリクエスト情報およびサーバー側のオペレーションへの統合されたアクセスを提供します。

#### 概要 {#_overview_4}

- リクエスト、およびサーバーからクライアントへのリクエストに対する統合インターフェースを提供します
- パラメータとして使用されると自動的にインジェクトされます
- JSONスキーマ生成から除外されます
- ロギング、進捗通知、サンプリング、エリシテーション（elicitation）、ルーツ（roots）アクセスなどの高度な機能を有効にします
- セッションが必要です。ステートレスサーバーは、これを宣言しているメソッドを警告とともスキップします

::: info
モダンサーバー（`spring.ai.mcp.server.protocol=MODERN`）にはコールバック用のセッションがないため、`McpSyncRequestContext`、`McpAsyncRequestContext`、またはサーバーエクスチェンジを宣言しているメソッドは警告を出してスキップされます。
この環境では `McpModernRequestContext` を宣言し、進捗にはSDKのノーティファイアを使用してください。詳細は [Request Context](../server/modern.md#_request_context) を参照してください。
:::

#### コンテキストのGetterメソッド {#_context_getters}

`McpSyncRequestContext` と `McpAsyncRequestContext` は、どちらも以下の読み取り専用コンテキストを公開しています。

| メソッド | 説明 |
| --- | --- |
| `request()` | 元のMCPリクエスト（例: `CallToolRequest`, `ReadResourceRequest`）。プログラストークンにアクセスするには `request().progressToken()` を使用します。 |
| `exchange()` | 基盤となるサーバーエクスチェンジ（`McpSyncServerExchange` / `McpAsyncServerExchange`）。 |
| `sessionId()` | 現在のセッション識別子。 |
| `clientInfo()` | クライアントの実装情報（`Implementation`）。 |
| `clientCapabilities()` | クライアントによって宣言された機能（capabilities）。 |
| `requestMeta()` | リクエストの `_meta` フィールドからのメタデータマップ。コンテキストオブジェクトをすでに使用している場合は、`McpMeta` をインジェクトするよりもこちらを使用することを推奨します。 |
| `transportContext()` | トランスポートレベルのコンテキスト（`McpTransportContext`）。 |

#### McpSyncRequestContext の機能 {#_mcpsyncrequestcontext_features}

```java
public record UserInfo(String name, String email, int age) {}

@McpTool(name = "advanced-tool", description = "Tool with full server capabilities")
public String advancedTool(
        McpSyncRequestContext context,
        @McpToolParam(description = "Input", required = true) String input) {

    // ログ通知を送信
    context.info("Processing: " + input);

    // クライアントにpingを送信
    context.ping();

    // 進捗の更新を送信
    context.progress(50); // 50%完了

    // エリシテーションを使用する前にサポートされているか確認
    if (context.elicitEnabled()) {
        // ユーザーに追加情報を要求
        StructuredElicitResult<UserInfo> elicitResult = context.elicit(
            e -> e.message("Need additional information"),
            UserInfo.class
        );

        if (elicitResult.action() == ElicitResult.Action.ACCEPT) {
            UserInfo userInfo = elicitResult.structuredContent();
            // ユーザー情報を使用
        }
    }

    // サンプリングを使用する前にサポートされているか確認
    if (context.sampleEnabled()) {
        // LLMサンプリングを要求
        CreateMessageResult samplingResult = context.sample(
            s -> s.message("Process: " + input)
                .modelPreferences(pref -> pref.modelHints("gpt-5.4-mini"))
        );
    }

    // クライアントのルートディレクトリにアクセス（ステートフルモードでのみ利用可能）
    if (context.rootsEnabled()) {
        ListRootsResult roots = context.roots();
        roots.roots().forEach(root -> context.info("Client root: " + root.uri()));
    }

    return "Processed with advanced features";
}
```

#### McpAsyncRequestContext の機能 {#_mcpasyncrequestcontext_features}

```java
public record UserInfo(String name, String email, int age) {}

@McpTool(name = "async-advanced-tool", description = "Async tool with server capabilities")
public Mono<String> asyncAdvancedTool(
        McpAsyncRequestContext context,
        @McpToolParam(description = "Input", required = true) String input) {

    return context.info("Async processing: " + input)
        .then(context.progress(25))
        .then(context.ping())
        .then(context.elicitEnabled())
        .flatMap(elicitEnabled -> elicitEnabled
            // サポートされている場合はエリシテーションを実行
            ? context.elicit(UserInfo.class)
                .map(result -> result.action() == ElicitResult.Action.ACCEPT
                    ? "Processing for user: " + result.structuredContent().name()
                    : "Processing...")
            : Mono.just("Processing..."))
        .flatMap(msg -> context.sampleEnabled()
            // サポートされている場合はサンプリングを実行
            .flatMap(sampleEnabled -> sampleEnabled
                ? context.sample("Process: " + input).map(result -> "Completed: " + result.content())
                : Mono.just("Completed: " + msg)));
}
```

### McpTransportContext {#_mcptransportcontext}

ステートレスなオペレーション向けの軽量なコンテキストです。

#### 概要 {#_overview_5}

- 完全なサーバーエクスチェンジを伴わずに最小限のコンテキストを提供します
- ステートレス実装で使用されます
- パラメータとして使用されると自動的にインジェクトされます
- JSONスキーマ生成から除外されます

#### 使用例 {#_usage_example}

```java
@McpTool(name = "stateless-tool", description = "Stateless tool with context")
public String statelessTool(
        McpTransportContext context,
        @McpToolParam(description = "Input", required = true) String input) {

    // 限定的なコンテキストへのアクセス
    // トランスポートレベルの操作に有用

    return "Processed in stateless mode: " + input;
}

@McpResource(uri = "stateless://{id}", name = "Stateless Resource")
public ReadResourceResult statelessResource(
        McpTransportContext context,
        String id) {

    // 必要に応じてトランスポートコンテキストにアクセス
    String data = loadData(id);

    return ReadResourceResult.builder(List.of(
        TextResourceContents.builder("stateless://" + id, data).mimeType("text/plain").build()
    )).build();
}
```

### CallToolRequest {#_calltoolrequest}

動的なスキーマを持つ完全なリクエストへのアクセスを必要とするツール向けの特殊パラメータです。

#### 概要 {#_overview_6}

- 完全なツールリクエストへのアクセスを提供します
- 実行時における動的なスキーマ処理を可能にします
- 自動的にインジェクトされ、スキーマ生成から除外されます
- さまざまな入力スキーマに適応する柔軟なツールに有用です

#### 使用例 {#_usage_examples}

```java
@McpTool(name = "dynamic-tool", description = "Tool with dynamic schema support")
public CallToolResult processDynamicSchema(CallToolRequest request) {
    Map<String, Object> args = request.arguments();

    // 実行時に提供されたスキーマに基づいて処理
    StringBuilder result = new StringBuilder("Processed:\n");

    for (Map.Entry<String, Object> entry : args.entrySet()) {
        result.append("  ").append(entry.getKey())
              .append(": ").append(entry.getValue()).append("\n");
    }

    return CallToolResult.builder()
        .addTextContent(result.toString())
        .build();
}
```

#### パラメータの混在 {#_mixed_parameters}

```java
@McpTool(name = "hybrid-tool", description = "Tool with typed and dynamic parameters")
public String processHybrid(
        @McpToolParam(description = "Operation", required = true) String operation,
        @McpToolParam(description = "Priority", required = false) Integer priority,
        CallToolRequest request) {

    // 既知のフィールドには型指定されたパラメータを使用
    String result = "Operation: " + operation;
    if (priority != null) {
        result += " (Priority: " + priority + ")";
    }

    // 追加の動的引数にアクセス
    Map<String, Object> allArgs = request.arguments();

    // 既知のパラメータを削除して、追加のパラメータのみを取得
    Map<String, Object> additionalArgs = new HashMap<>(allArgs);
    additionalArgs.remove("operation");
    additionalArgs.remove("priority");

    if (!additionalArgs.isEmpty()) {
        result += " with " + additionalArgs.size() + " additional parameters";
    }

    return result;
}
```

#### プログラストークンを併用する場合 {#_with_progress_token}

```java
@McpTool(name = "flexible-with-progress", description = "Flexible tool with progress")
public CallToolResult flexibleWithProgress(
        @McpProgressToken String progressToken,
        CallToolRequest request,
        McpSyncServerExchange exchange) {

    Map<String, Object> args = request.arguments();

    if (progressToken != null) {
        exchange.progressNotification(ProgressNotification.builder(progressToken, 0.0)
            .total(1.0).message("Processing dynamic request").build());
    }

    // 動的引数を処理
    String result = processDynamicArgs(args);

    if (progressToken != null) {
        exchange.progressNotification(ProgressNotification.builder(progressToken, 1.0)
            .total(1.0).message("Complete").build());
    }

    return CallToolResult.builder()
        .addTextContent(result)
        .build();
}
```

### ToolContext {#_toolcontext}

クライアントの `@McpElicitation` メソッドおよび `@McpProgress` メソッドは、自身が処理するツール呼び出しの `ToolContext` を追加のパラメータとして受け取ることができます。
これには、アプリケーションがチャットリクエストとともに渡すエントリ（例: `chatClient.prompt(…).toolContext(Map.of("user", userName))`）が保持されているため、ハンドラーはリクエストがどの呼び出し元に属しているかを把握できます。
以下の例では、`io.modelcontextprotocol.modern.McpSchema` のモダンなスキーマ型を受け取っていますが、ハンドラーは `io.modelcontextprotocol.spec.McpSchema` のレガシーな型を受け取ることもできます。

```java
@McpElicitation(clients = "tickets")
public ElicitResult confirm(ElicitFormRequest request, ToolContext toolContext) {
    String user = (String) toolContext.getContext().get("user");
    boolean confirmed = askUser(user, request.message());
    return confirmed ? ElicitResult.accept(Map.of("confirmed", true)) : ElicitResult.decline();
}
```

`ToolContext` は、両方のクライアントタイプにおいて、MCP 2026-07-28（「モダン」）プロトコルリビジョンに対応する接続に対して設定されます。
エリシテーションリクエストや進捗通知がツール呼び出しに関連付けられていないレガシー接続や、アプリケーションが直接使用するモダンクライアントの場合は `null` になります。
詳細は [Elicitation and Progress Handlers](../client/modern.md#_elicitation_and_progress_handlers) を参照してください。

## パラメータインジェクションのルール {#_parameter_injection_rules}

### 自動インジェクション {#_automatic_injection}

以下のパラメータは、フレームワークによって自動的にインジェクトされます。

1. `McpMeta` - リクエストの `_meta` フィールドからのメタデータ
2. `@McpProgressToken String` - 利用可能な場合のプログラストークン
3. `McpSyncRequestContext` / `McpAsyncRequestContext` - 統合リクエストコンテキスト（推奨。ステートレスサーバーでは不可）
4. `McpSyncServerExchange` / `McpAsyncServerExchange` - 低レベルのサーバーエクスチェンジコンテキスト（ステートフルのみ）
5. `McpTransportContext` - ステートレスオペレーション用のトランスポートコンテキスト
6. `CallToolRequest` - 動的スキーマ用の完全なツールリクエスト（ツールのみ）
7. `ToolContext` - ツール呼び出しのツールコンテキスト（クライアントの `@McpElicitation` および `@McpProgress` メソッドのみ）

モダンサーバーでは、3および4の代わりに独自の型（`McpModernRequestContext`、SDKの `McpRequestContext`、`McpSyncNotifier` または `McpAsyncNotifier`、およびモダンの `CallToolRequest`、`ReadResourceRequest`、`GetPromptRequest`）がインジェクトされます。
詳細は [Tools, Resources, Prompts and Completions](../server/modern.md#_tools_resources_prompts_and_completions) を参照してください。

### スキーマ生成 {#_schema_generation}

特殊パラメータはJSONスキーマ生成から除外されます。

- ツールの入力スキーマには表示されません
- パラメータ数の制限としてカウントされません
- MCPクライアントからは見えません

### nullの処理 {#_null_handling}

- `McpMeta` - 決してnullにはならず、メタデータがない場合は空のオブジェクトになります
- `@McpProgressToken` - トークンが提供されない場合はnullになる可能性があります
- サーバーエクスチェンジ - 正しく構成されている場合は決してnullになりません
- `CallToolRequest` - ツールメソッドにおいては決してnullになりません

## ベストプラクティス {#_best_practices}

### コンテキストにはMcpMetaを使用する {#_use_mcpmeta_for_context}

```java
@McpTool(name = "context-aware", description = "Context-aware tool")
public String contextAware(
        @McpToolParam(description = "Data", required = true) String data,
        McpMeta meta) {

    // メタデータ内のnull値を常にチェック
    String userId = (String) meta.get("userId");
    if (userId == null) {
        userId = "anonymous";
    }

    return processForUser(data, userId);
}
```

### プログラストークンのnullチェック {#_progress_token_null_checks}

```java
@McpTool(name = "safe-progress", description = "Safe progress handling")
public String safeProgress(
        @McpProgressToken String progressToken,
        @McpToolParam(description = "Task", required = true) String task,
        McpSyncServerExchange exchange) {

    // プログラストークンが利用可能かどうかを常にチェック
    if (progressToken != null) {
        exchange.progressNotification(ProgressNotification.builder(progressToken, 0.0)
            .total(1.0).message("Starting").build());
    }

    // 処理を実行...

    if (progressToken != null) {
        exchange.progressNotification(ProgressNotification.builder(progressToken, 1.0)
            .total(1.0).message("Complete").build());
    }

    return "Task completed";
}
```

### 適切なコンテキストの選択 {#_choose_the_right_context}

- セッションを持つサーバーで、便利なヘルパーメソッドを備えたリクエストコンテキストへの統合アクセスを行うには、`McpSyncRequestContext` / `McpAsyncRequestContext` を使用します
- トランスポートレベルのコンテキストのみが必要な単純なステートレス操作には、`McpTransportContext` を使用します
- 最もシンプルなケースでは、コンテキストパラメータを完全に省略します

### 機能サポートの確認（ケイパビリティチェック） {#_capability_checking}

クライアントの機能を使用する前に、必ずサポート状況を確認してください。

```java
@McpTool(name = "capability-aware", description = "Tool that checks capabilities")
public String capabilityAware(
        McpSyncRequestContext context,
        @McpToolParam(description = "Data", required = true) String data) {

    // エリシテーションを使用する前にサポートされているか確認
    if (context.elicitEnabled()) {
        // 安全にエリシテーションを使用
        var result = context.elicit(UserInfo.class);
        // 結果を処理...
    }

    // サンプリングを使用する前にサポートされているか確認
    if (context.sampleEnabled()) {
        // 安全にサンプリングを使用
        var samplingResult = context.sample("Process: " + data);
        // 結果を処理...
    }

    // 注: ステートレスサーバーは McpSyncRequestContext を宣言するメソッドをスキップするため、
    // このメソッドはセッションを持つサーバーでのみ実行されます

    return "Processed with capability awareness";
}
```

## 追加リソース {#_additional_resources}

- [MCPアノテーションの概要](./index.md)
- [サーバーアノテーション](./server.md)
- [クライアントアノテーション](./client.md)
- [サンプル](./examples.md)