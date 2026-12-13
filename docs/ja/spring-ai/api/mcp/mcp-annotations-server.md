# MCPサーバーアノテーション

MCPサーバーアノテーションは、Javaアノテーションを使用してMCPサーバー機能を宣言的に実装する方法を提供します。
これらのアノテーションにより、ツール、リソース、プロンプト、および補完ハンドラーの作成が簡素化されます。

## サーバーアノテーション {#_server_annotations}

### @McpTool {#_mcptool}

`@McpTool` アノテーションは、JSONスキーマの自動生成を伴うMCPツール実装としてメソッドをマークします。

#### 基本的な使用方法 {#_basic_usage}

```java
@Component
public class CalculatorTools {

    @McpTool(name = "add", description = "Add two numbers together")
    public int add(
            @McpToolParam(description = "First number", required = true) int a,
            @McpToolParam(description = "Second number", required = true) int b) {
        return a + b;
    }
}
```

#### アノテーション属性 {#_annotation_attributes}

`@McpTool` アノテーションは以下の属性をサポートしています。

| 属性 | デフォルト | 説明 |
| --- | --- | --- |
| `name` | メソッド名 | ツールの識別子。指定しない場合はデフォルトでメソッド名になります。 |
| `description` | メソッド名 | ツールの人間が読める説明。 |
| `title` | `""` | UIおよびエンドユーザーコンテキスト向け（人間が読みやすいように最適化）。指定しない場合は表示に `name` が使用されます。（優先順位: `annotations.title` &gt; `title` &gt; `name`） |
| `generateOutputSchema` | `false` | `true` の場合、非プリミティブな戻り値の型に対してJSON出力スキーマを自動生成します。 |
| `annotations` | `@McpAnnotations` | クライアント向けの追加ヒント（下記のツールアノテーションを参照）。 |
| `metaProvider` | `DefaultMetaProvider.class` | ツール宣言内の `_meta` フィールドにデータを提供する、`MetaProvider` を実装したクラス。 |
| `icons` | `{}` | ツール定義で公開されるオプションの `@McpIcon` エントリ（`src`、`mimeType`、`sizes`、`theme`）。 |
| `requiredCapabilities` | `{}` | ツールが動作するために必須の `McpClientCapability` 値（`ELICITATION_FORM`、`ELICITATION_URL`、`SAMPLING`、`ROOTS`）。モダンサーバー（modern server）は、メソッド実行前にこれらを宣言していないリクエストを `-32021` で拒絶します。レガシーサーバーは警告を出してこの属性を無視します。 |

#### ツールアノテーション（ヒント） {#_tool_annotations_hints}

```java
@McpTool(name = "calculate-area",
         description = "Calculate the area of a rectangle",
         title = "Rectangle Area Calculator",
         generateOutputSchema = true,
         annotations = @McpTool.McpAnnotations(
             title = "Rectangle Area Calculator",
             readOnlyHint = true,
             destructiveHint = false,
             idempotentHint = true
         ))
public AreaResult calculateRectangleArea(
        @McpToolParam(description = "Width", required = true) double width,
        @McpToolParam(description = "Height", required = true) double height) {

    return new AreaResult(width * height, "square units");
}
```

ネストされた `McpAnnotations` アノテーションは、クライアントへのヒントを提供します。

| ヒント | デフォルト | 説明 |
| --- | --- | --- |
| `title` | `""` | ツールの人間が読めるタイトル。 |
| `readOnlyHint` | `false` | `true` の場合、ツールはその環境を変更しません。 |
| `destructiveHint` | `true` | `true` の場合、ツールは破壊的な更新を実行する可能性があります（`readOnlyHint == false` の場合のみ意味を持ちます）。 |
| `idempotentHint` | `false` | `true` の場合、同じ引数での呼び出しに追加の効果はありません（`readOnlyHint == false` の場合のみ意味を持ちます）。 |
| `openWorldHint` | `true` | `true` の場合、ツールは外部エンティティ（ウェブ検索など）とやり取りする可能性があります。`false` の場合、ドメインは閉じられています。 |

#### リクエストコンテキストの使用 {#_with_request_context}

ツールは高度な操作のためにリクエストコンテキストにアクセスできます。

```java
@McpTool(name = "process-data", description = "Process data with request context")
public String processData(
        McpSyncRequestContext context,
        @McpToolParam(description = "Data to process", required = true) String data) {

    // ログ通知の送信
    context.info("Processing data: " + data);

    // 進行状況通知の送信（便利なメソッドを使用）
    context.progress(p -> p.progress(0.5).total(1.0).message("Processing..."));

    // クライアントへのping
    context.ping();

    return "Processed: " + data.toUpperCase();
}
```

#### 動的スキーマのサポート {#_dynamic_schema_support}

ツールはランタイムスキーマ処理のために `CallToolRequest` を受け取ることができます。

```java
@McpTool(name = "flexible-tool", description = "Process dynamic schema")
public CallToolResult processDynamic(CallToolRequest request) {
    Map<String, Object> args = request.arguments();

    // ランタイムスキーマに基づいて処理
    String result = "Processed " + args.size() + " arguments dynamically";

    return CallToolResult.builder()
        .addTextContent(result)
        .build();
}
```

#### 進行状況の追跡 {#_progress_tracking}

ツールは長時間実行される操作を追跡するための進行状況トークン（progress token）を受け取ることができます。

```java
@McpTool(name = "long-task", description = "Long-running task with progress")
public String performLongTask(
        McpSyncRequestContext context,
        @McpToolParam(description = "Task name", required = true) String taskName) {

    // コンテキストから進行状況トークンを取得
    String progressToken = context.request().progressToken();

    if (progressToken != null) {
        context.progress(p -> p.progress(0.0).total(1.0).message("Starting task"));

        // 処理の実行...

        context.progress(p -> p.progress(1.0).total(1.0).message("Task completed"));
    }

    return "Task " + taskName + " completed";
}
```

#### 例外処理 {#_exception_handling}

`@McpTool` メソッドによってスローされた例外は、通常の [Spring AI `@Tool` メソッド](../tools.md#exception-handling) と同じ規約に従います。

- `RuntimeException` はエラーの `CallToolResult` に変換されてモデルに伝達され、モデルはそれについて推論したり再試行したりできます。
- 宣言されたチェック例外または `Error` は上位へ伝播してツール呼び出しを失敗させるため、モデルには伝達されません。

言い換えると、失敗をモデルに到達させたくない場合は、ツールメソッドのシグネチャにチェック例外を宣言してそれをスローします。

```java
@McpTool(name = "read-file", description = "Read a file from disk")
public String readFile(@McpToolParam(description = "Path", required = true) String path) throws IOException {
    // IOException はエラー結果としてモデルに送り返されるのではなく、
    // 上位へ伝播してツール呼び出しを失敗させます。
    return Files.readString(Path.of(path));
}
```

対照的に、`RuntimeException` はモデルが回復できるようにエラー結果としてモデルに報告されます。

```java
@McpTool(name = "divide", description = "Divide two numbers")
public double divide(int a, int b) {
    if (b == 0) {
        // エラー結果としてモデルに伝達されます。
        throw new IllegalArgumentException("Cannot divide by zero");
    }
    return (double) a / b;
}
```

::: info
プロトコルレベルの `McpError` 例外（例えば、URLエリシテーションやその他のMCPプロトコルフローに使用されるもの）は、エラーの `CallToolResult` に変換されるのではなく、常にMCPプロトコルレイヤーへ伝播します。
これは、`McpError` が直接スローされた場合でも、リアクティブな戻り値の型（`Mono` または `Flux`）を介して発行された場合でも同様に適用されます。
:::

### @McpResource {#_mcpresource}

`@McpResource` アノテーションは、URIテンプレートを介したリソースへのアクセスを提供します。

#### アノテーション属性 {#_annotation_attributes_2}

| 属性 | デフォルト | 説明 |
| --- | --- | --- |
| `uri` | `""` | リソースのURI（またはURIテンプレート）。テンプレート変数には `{varName}` を使用します。 |
| `name` | `""` | プログラム識別子。`title` がない場合は表示名としても使用されます。 |
| `title` | `""` | 表示目的のオプションの人間が読める名前。 |
| `description` | `""` | リソースが何を表しているかの説明。 |
| `mimeType` | `"text/plain"` | リソースコンテンツのMIMEタイプ。 |
| `metaProvider` | `DefaultMetaProvider.class` | `_meta` フィールドにデータを提供する、`MetaProvider` を実装したクラス。 |
| `annotations` | `@McpAnnotations(…)` | 対象オーディエンス、優先度、および最終更新メタデータのためのクライアントアノテーション。 |
| `ttlMs` | `0` | クライアントが読み取り結果をキャッシュできる期間（ミリ秒単位）。モダン（`protocol=MODERN`）サーバーによってのみ送信され、それ以外の場合は警告付きで無視されます。 |
| `cacheScope` | `CacheScope.PRIVATE` | キャッシュされた読み取り結果を認可コンテキスト間で共有できるか（`PUBLIC`）、できないか（`PRIVATE`）。モダンサーバーでのみ送信されます。 |
| `icons` | `{}` | リソース定義で公開されるオプションの `@McpIcon` エントリ。 |
| `size` | `-1` | 判明している場合のリソースコンテンツのサイズ（バイト単位）。`-1` は未設定のままにします。 |
| `requiredCapabilities` | `{}` | リソースが動作するために必須の `McpClientCapability` 値（`ELICITATION_FORM`、`ELICITATION_URL`、`SAMPLING`、`ROOTS`）。モダンサーバーは、メソッド実行前にこれらを宣言していないリクエストを `-32021` で拒絶します。レガシーサーバーは警告を出してこの属性を無視します。 |

リソース用のネストされた `McpAnnotations` は以下をサポートします。

| 属性 | デフォルト | 説明 |
| --- | --- | --- |
| `audience` | `{Role.USER}` | 想定されるコンシューマー（`Role.USER`、`Role.ASSISTANT`、またはその両方）を記述します。 |
| `priority` | `0.5` | 重要度を `0.0`（最低）から `1.0`（最高）で指定します。`1.0` の値は実質的に必須であることを示します。 |
| `lastModified` | `""` | リソースが最後に変更されたISO 8601日時。 |

#### 基本的な使用方法 {#_basic_usage_2}

```java
@Component
public class ResourceProvider {

    @McpResource(
        uri = "config://{key}",
        name = "Configuration",
        title = "App Configuration",
        description = "Provides configuration data")
    public String getConfig(String key) {
        return configData.get(key);
    }
}
```

#### ReadResourceResult の使用 {#_with_readresourceresult}

```java
@McpResource(
    uri = "user-profile://{username}",
    name = "User Profile",
    description = "Provides user profile information")
public ReadResourceResult getUserProfile(String username) {
    String profileData = loadUserProfile(username);

    return ReadResourceResult.builder(List.of(
        TextResourceContents.builder(
            "user-profile://" + username,
            profileData).mimeType("application/json").build()
    )).build();
}
```

#### リクエストコンテキストの使用 {#_with_request_context_2}

```java
@McpResource(
    uri = "data://{id}",
    name = "Data Resource",
    description = "Resource with request context")
public ReadResourceResult getData(
        McpSyncRequestContext context,
        String id) {

    // 便利なメソッドを使用してログ通知を送信
    context.info("Accessing resource: " + id);

    // クライアントへのping
    context.ping();

    String data = fetchData(id);

    return ReadResourceResult.builder(List.of(
        TextResourceContents.builder("data://" + id, data).mimeType("text/plain").build()
    )).build();
}
```

### @McpPrompt {#_mcpprompt}

`@McpPrompt` アノテーションは、AIとのインタラクション用のプロンプトメッセージを生成します。

#### アノテーション属性 {#_annotation_attributes_3}

| 属性 | デフォルト | 説明 |
| --- | --- | --- |
| `name` | `""` | プロンプトの一意の識別子。 |
| `title` | `""` | 表示目的のオプションの人間が読める名前。 |
| `description` | `""` | オプションの人間が読める説明。 |
| `metaProvider` | `DefaultMetaProvider.class` | `_meta` フィールドにデータを提供する、`MetaProvider` を実装したクラス。 |
| `icons` | `{}` | プロンプト定義で公開されるオプションの `@McpIcon` エントリ。 |
| `requiredCapabilities` | `{}` | プロンプトが動作するために必須の `McpClientCapability` 値（`ELICITATION_FORM`、`ELICITATION_URL`、`SAMPLING`、`ROOTS`）。モダンサーバーは、メソッド実行前にこれらを宣言していないリクエストを `-32021` で拒絶します。レガシーサーバーは警告を出してこの属性を無視します。 |

`@McpArg` は `name`、`description`、`required` を受け入れ、2.1.0以降は引数の表示名である `title` も受け入れます。
`@McpToolParam` は `description`、`required` を受け入れ、2.1.0以降は `header` も受け入れます。`header` が `true` の場合、パラメータのスキーマには `x-mcp-header: <name>` が付与されるため、Streamable HTTPクライアントはそれを `Mcp-Param-<name>` ヘッダーとしても送信し、モダントランスポートはこれをSDKに渡します。ヘッダーを省略した呼び出しや、ヘッダーが引数と一致しない呼び出しは `-32020` で拒絶されるため、そのツールではヘッダーが必須になります（スキーマタイプが `string`、`integer`、または `boolean`（enumを含む）のパラメータが対象であり、その他の型は起動時に拒絶されます）。
このキーワードは2026-07-28リビジョンで定義されていますが、スキーマジェネレーターは共有されているため、レガシーサーバーやステートレスサーバーもこれを公開します。
以前のリビジョンのクライアントは未知のキーワードを無視し、型の制限はすべての種類のサーバーで起動時に適用されます。

#### 基本的な使用方法 {#_basic_usage_3}

```java
@Component
public class PromptProvider {

    @McpPrompt(
        name = "greeting",
        description = "Generate a greeting message")
    public GetPromptResult greeting(
            @McpArg(name = "name", description = "User's name", required = true)
            String name) {

        String message = "Hello, " + name + "! How can I help you today?";

        return GetPromptResult.builder(List.of(new PromptMessage(Role.ASSISTANT, TextContent.builder(message).build())))
            .description("Greeting")
            .build();
    }
}
```

#### オプション引数の使用 {#_with_optional_arguments}

```java
@McpPrompt(
    name = "personalized-message",
    description = "Generate a personalized message")
public GetPromptResult personalizedMessage(
        @McpArg(name = "name", required = true) String name,
        @McpArg(name = "age", required = false) Integer age,
        @McpArg(name = "interests", required = false) String interests) {

    StringBuilder message = new StringBuilder();
    message.append("Hello, ").append(name).append("!\n\n");

    if (age != null) {
        message.append("At ").append(age).append(" years old, ");
        // 年齢固有のコンテンツを追加
    }

    if (interests != null && !interests.isEmpty()) {
        message.append("Your interest in ").append(interests);
        // 興味・関心固有のコンテンツを追加
    }

    return GetPromptResult.builder(List.of(new PromptMessage(Role.ASSISTANT, TextContent.builder(message.toString()).build())))
        .description("Personalized Message")
        .build();
}
```

### @McpComplete {#_mcpcomplete}

`@McpComplete` アノテーションは、プロンプトおよびリソースURIテンプレートのオートコンプリート機能を提供します。

`prompt` または `uri` 属性のいずれかを使用します（両方を同時に使用することはできません）。

- `prompt` — 指定されたプロンプトの引数を補完します
- `uri` — 指定されたリソースURIのURIテンプレート式を補完します

::: info
モダンサーバー（`spring.ai.mcp.server.protocol=MODERN`）では、補完はそのプロンプトまたはテンプレートに属します。
指定されたプロンプトは `@McpPrompt` メソッドであり、URIは `@McpResource` URIテンプレートである必要があります。そうでない場合、アプリケーションの起動に失敗します。また、サーバーはプロンプトまたはテンプレートが宣言している引数のみを補完します。
サポートされていない戻り値の型などの理由でプロンプトまたはテンプレートメソッドがスキップされた補完も、警告ととも同様にスキップされます。
詳細は [Completions](./mcp-modern-server-boot-starter-docs.md#_completions) を参照してください。
:::

#### プロンプト引数の補完 {#_prompt_argument_completion}

```java
@Component
public class CompletionProvider {

    @McpComplete(prompt = "city-search")
    public List<String> completeCityName(String prefix) {
        return cities.stream()
            .filter(city -> city.toLowerCase().startsWith(prefix.toLowerCase()))
            .limit(10)
            .toList();
    }
}
```

#### リソースURIの補完 {#_resource_uri_completion}

```java
@McpComplete(uri = "config://{key}")
public List<String> completeConfigKey(String prefix) {
    return configKeys.stream()
        .filter(key -> key.startsWith(prefix))
        .limit(10)
        .toList();
}
```

#### CompleteRequest.CompleteArgument の使用 {#_with_completerequest_completeargument}

```java
@McpComplete(prompt = "travel-planner")
public List<String> completeTravelDestination(CompleteRequest.CompleteArgument argument) {
    String prefix = argument.value().toLowerCase();
    String argumentName = argument.name();

    // 引数名に基づいた異なる補完
    if ("city".equals(argumentName)) {
        return completeCities(prefix);
    } else if ("country".equals(argumentName)) {
        return completeCountries(prefix);
    }

    return List.of();
}
```

#### CompleteResult の使用 {#_with_completeresult}

```java
@McpComplete(prompt = "code-completion")
public CompleteResult completeCode(String prefix) {
    List<String> completions = generateCodeCompletions(prefix);

    return new CompleteResult(
        new CompleteResult.CompleteCompletion(
            completions,
            completions.size(),  // 合計数
            hasMoreCompletions   // hasMore フラグ
        )
    );
}
```

## ステートレス vs ステートフルな実装 {#_stateless_vs_stateful_implementations}

### 統合リクエストコンテキスト（推奨） {#_unified_request_context_recommended}

ステートフル操作とステートレス操作の両方で動作する統合インターフェースには、`McpSyncRequestContext` または `McpAsyncRequestContext` を使用します。

```java
public record UserInfo(String name, String email, int age) {}

@McpTool(name = "unified-tool", description = "Tool with unified request context")
public String unifiedTool(
        McpSyncRequestContext context,
        @McpToolParam(description = "Input", required = true) String input) {

    // リクエストとメタデータへのアクセス
    String progressToken = context.request().progressToken();

    // 便利なメソッドを使用したロギング
    context.info("Processing: " + input);

    // 進行状況の通知（クライアントが進捗の更新を受け取るには、
    // リクエストに進行状況トークンを設定している必要があることに注意してください）
    context.progress(50); // 単純なパーセンテージ

    // クライアントへのping
    context.ping();

    // 使用前に機能をチェック
    if (context.elicitEnabled()) {
        // ユーザー入力を要求（ステートフルモードのみ）
        StructuredElicitResult<UserInfo> elicitResult = context.elicit(UserInfo.class);
        if (elicitResult.action() == ElicitResult.Action.ACCEPT) {
            // エリシテーションされたデータを使用
        }
    }

    if (context.sampleEnabled()) {
        // LLMサンプリングを要求（ステートフルモードのみ）
        CreateMessageResult samplingResult = context.sample("Generate response");
        // サンプリング結果を使用
    }

    // ルートディレクトリへのアクセス（ステートフルモードのみ）
    if (context.rootsEnabled()) {
        ListRootsResult roots = context.roots();
        roots.roots().forEach(root -> context.info("Root: " + root.uri()));
    }

    return "Processed with unified context";
}
```

### シンプルな操作（コンテキストなし） {#_simple_operations_no_context}

単純な操作の場合、コンテキストパラメータを完全に省略できます。

```java
@McpTool(name = "simple-add", description = "Simple addition")
public int simpleAdd(
        @McpToolParam(description = "First number", required = true) int a,
        @McpToolParam(description = "Second number", required = true) int b) {
    return a + b;
}
```

### 軽量なステートレス（McpTransportContext 使用） {#_lightweight_stateless_with_mcptransportcontext}

最小限のトランスポートコンテキストが必要なステートレス操作の場合:

```java
@McpTool(name = "stateless-tool", description = "Stateless with transport context")
public String statelessTool(
        McpTransportContext context,
        @McpToolParam(description = "Input", required = true) String input) {
    // トランスポートレベルのコンテキストにのみアクセス
    // 双方向の操作（roots、elicitation、sampling）は不可
    return "Processed: " + input;
}
```

::: warning
***ステートレスサーバーは双方向操作をサポートしていません:***
:::

したがって、ステートレスモードで `McpSyncRequestContext` または `McpAsyncRequestContext` を使用するメソッドは無視されます。

## サーバータイプによるメソッドフィルタリング {#_method_filtering_by_server_type}

MCPアノテーションフレームワークは、サーバータイプとメソッドの特性に基づいて、アノテーションが付けられたメソッドを自動的にフィルタリングします。これにより、各サーバー構成に対して適切なメソッドのみが登録されます。
デバッグに役立つよう、フィルタリングされたメソッドごとに警告がログに出力されます。

### 同期 vs 非同期のフィルタリング {#_synchronous_vs_asynchronous_filtering}

#### 同期サーバー {#_synchronous_servers}

同期サーバー（`spring.ai.mcp.server.type=SYNC` で設定）は、以下の同期プロバイダーを使用します。

- 非リアクティブな戻り値の型を持つメソッドを***受け入れます***:

  - プリミティブ型（`int`、`double`、`boolean`）
  - オブジェクト型（`String`、`Integer`、カスタムPOJO）
  - MCP型（`CallToolResult`、`ReadResourceResult`、`GetPromptResult`、`CompleteResult`）
  - コレクション（`List<String>`、`Map<String, Object>`）

- リアクティブな戻り値の型を持つメソッドを***除外（フィルター）します***:

  - `Mono<T>`
  - `Flux<T>`
  - `Publisher<T>`

```java
@Component
public class SyncTools {

    @McpTool(name = "sync-tool", description = "Synchronous tool")
    public String syncTool(String input) {
        // このメソッドは同期サーバーに登録されます
        return "Processed: " + input;
    }

    @McpTool(name = "async-tool", description = "Async tool")
    public Mono<String> asyncTool(String input) {
        // このメソッドは同期サーバーで除外されます
        // 警告がログに出力されます
        return Mono.just("Processed: " + input);
    }
}
```

::: info
モダンサーバー（`spring.ai.mcp.server.protocol=MODERN`）では、同期プロバイダーは待機することができない `CompletableFuture` または `CompletionStage` を返すメソッドも除外します。
:::

#### 非同期サーバー {#_asynchronous_servers}

非同期サーバー（`spring.ai.mcp.server.type=ASYNC` で設定）は、以下の非同期プロバイダーを使用します。

- リアクティブな戻り値の型を持つメソッドを***受け入れます***:

  - `Mono<T>`（単一の結果用）
  - `Flux<T>`（ストリーミング結果用）
  - `Publisher<T>`（一般的なリアクティブ型）

- 非リアクティブな戻り値の型を持つメソッドを***除外（フィルター）します***:

  - プリミティブ型
  - オブジェクト型
  - コレクション
  - MCP結果型

```java
@Component
public class AsyncTools {

    @McpTool(name = "async-tool", description = "Async tool")
    public Mono<String> asyncTool(String input) {
        // このメソッドは非同期サーバーに登録されます
        return Mono.just("Processed: " + input);
    }

    @McpTool(name = "sync-tool", description = "Sync tool")
    public String syncTool(String input) {
        // このメソッドは非同期サーバーで除外されます
        // 警告がログに出力されます
        return "Processed: " + input;
    }
}
```

::: info
`type=ASYNC` を持つモダンサーバー（`spring.ai.mcp.server.protocol=MODERN`）は例外です。非リアクティブなメソッドも処理し、そのストリーミングパラメータはSDKの `McpAsyncNotifier` です。
MCPリクエストの結果は1つであるため、`Flux` を返すように宣言されたメソッドは起動時にアプリケーションを失敗させます。代わりに `Mono<List<String>>` などの結果の `Mono` を返してください。
非リアクティブなメソッドは、Reactorの `boundedElastic` スケジューラー上で実行されるか、WebMVCトランスポートのようにトランスポートがリクエストをブロッキングで処理する場合は呼び出し元スレッドで実行されます。
もう一方のプログラミングモデルのノーティファイアを宣言しているメソッドは、警告とともスキップされます。
詳細は [MCP 2026-07-28 ("Modern") Servers](./mcp-modern-server-boot-starter-docs.md#mcp-modern-server-boot-starter) を参照してください。
:::

### ステートフル vs ステートレスのフィルタリング {#_stateful_vs_stateless_filtering}

#### ステートフルサーバー {#_stateful_servers}

ステートフルサーバーは双方向通信をサポートし、以下を持つメソッドを受け入れます。

- ***双方向コンテキストパラメータ***:

  - `McpSyncRequestContext`（同期操作用）
  - `McpAsyncRequestContext`（非同期操作用）
  - `McpSyncServerExchange`（レガシー、同期操作用）
  - `McpAsyncServerExchange`（レガシー、非同期操作用）

- 双方向操作のサポート:

  - `roots()` - ルートディレクトリへのアクセス
  - `elicit()` - ユーザー入力の要求
  - `sample()` - LLMサンプリングの要求

```java
@Component
public class StatefulTools {

    @McpTool(name = "interactive-tool", description = "Tool with bidirectional operations")
    public String interactiveTool(
            McpSyncRequestContext context,
            @McpToolParam(description = "Input", required = true) String input) {

        // このメソッドはステートフルサーバーに登録されます
        // エリシテーション、サンプリング、ルートを使用できます
        if (context.sampleEnabled()) {
            var samplingResult = context.sample("Generate response");
            // サンプリング結果を処理...
        }

        return "Processed with context";
    }
}
```

#### ステートレスサーバー {#_stateless_servers}

ステートレスサーバーはシンプルなリクエスト/レスポンスパターン向けに最適化されており、以下のように動作します。

- 双方向コンテキストパラメータを持つメソッドを***除外（フィルター）します***:

  - `McpSyncRequestContext` を持つメソッドはスキップされます
  - `McpAsyncRequestContext` を持つメソッドはスキップされます
  - `McpSyncServerExchange` を持つメソッドはスキップされます
  - `McpAsyncServerExchange` を持つメソッドはスキップされます
  - フィルタリングされたメソッドごとに警告がログに出力されます

- 以下を持つメソッドを***受け入れます***:

  - `McpTransportContext`（軽量なステートレスコンテキスト）
  - コンテキストパラメータが一切ないメソッド
  - 通常の `@McpToolParam` パラメータのみのメソッド

- 双方向操作を***サポートしません***:

  - `roots()` - 利用不可
  - `elicit()` - 利用不可
  - `sample()` - 利用不可

```java
@Component
public class StatelessTools {

    @McpTool(name = "simple-tool", description = "Simple stateless tool")
    public String simpleTool(@McpToolParam(description = "Input") String input) {
        // このメソッドはステートレスサーバーに登録されます
        return "Processed: " + input;
    }

    @McpTool(name = "context-tool", description = "Tool with transport context")
    public String contextTool(
            McpTransportContext context,
            @McpToolParam(description = "Input") String input) {
        // このメソッドはステートレスサーバーに登録されます
        return "Processed: " + input;
    }

    @McpTool(name = "bidirectional-tool", description = "Tool with bidirectional context")
    public String bidirectionalTool(
            McpSyncRequestContext context,
            @McpToolParam(description = "Input") String input) {
        // このメソッドはステートレスサーバーで除外されます
        // 警告がログに出力されます
        return "Processed with sampling";
    }
}
```

### フィルタリングのまとめ {#_filtering_summary}

| サーバータイプ | 受け入れられるメソッド | 除外されるメソッド |
| --- | --- | --- |
| ***同期ステートフル*** | 非リアクティブな戻り値 + 双方向コンテキスト | リアクティブな戻り値（Mono/Flux） |
| ***非同期ステートフル*** | リアクティブな戻り値（Mono/Flux） + 双方向コンテキスト | 非リアクティブな戻り値 |
| ***同期ステートレス*** | 非リアクティブな戻り値 + 双方向コンテキストなし | リアクティブな戻り値 または 双方向コンテキストパラメータ |
| ***非同期ステートレス*** | リアクティブな戻り値（Mono/Flux） + 双方向コンテキストなし | 非リアクティブな戻り値 または 双方向コンテキストパラメータ |

::: tip
***メソッドフィルタリングのベストプラクティス:***
:::

1. ***メソッドをサーバータイプに合わせる*** — 同期サーバーには同期メソッドを使用し、非同期サーバーには非同期メソッドを使用します。
2. 明確にするために、ステートフルな実装とステートレスな実装を別々のクラスに***分離する***。
3. 起動時のログで、フィルタリングされたメソッドの警告を***確認する***。
4. ***適切なコンテキストを使用する*** — ステートフルには `McpSyncRequestContext`/`McpAsyncRequestContext`、ステートレスには `McpTransportContext` を使用します。
5. ステートフルとステートレスの両方のデプロイメントをサポートする場合は、***両方のモードをテストする***。

## 非同期サポート {#_async_support}

すべてのサーバーアノテーションは、Reactorを使用した非同期実装をサポートしています。

```java
@Component
public class AsyncTools {

    @McpTool(name = "async-fetch", description = "Fetch data asynchronously")
    public Mono<String> asyncFetch(
            @McpToolParam(description = "URL", required = true) String url) {

        return Mono.fromCallable(() -> {
            // 非同期操作をシミュレート
            return fetchFromUrl(url);
        }).subscribeOn(Schedulers.boundedElastic());
    }

    @McpResource(uri = "async-data://{id}", name = "Async Data")
    public Mono<ReadResourceResult> asyncResource(String id) {
        return Mono.fromCallable(() -> {
            String data = loadData(id);
            return ReadResourceResult.builder(List.of(
                TextResourceContents.builder("async-data://" + id, data).mimeType("text/plain").build()
            )).build();
        }).delayElements(Duration.ofMillis(100));
    }
}
```

## Spring Bootとの統合 {#_spring_boot_integration}

Spring Bootの自動設定を使用すると、アノテーションが付けられたBeanが自動的に検出および登録されます。

```java
@SpringBootApplication
public class McpServerApplication {
    public static void main(String[] args) {
        SpringApplication.run(McpServerApplication.class, args);
    }
}

@Component
public class MyMcpTools {
    // @McpTool アノテーションが付けられたメソッド
}

@Component
public class MyMcpResources {
    // @McpResource アノテーションが付けられたメソッド
}
```

自動設定は以下を実行します。

1. MCPアノテーションを持つBeanをスキャンする
2. 適切な仕様を作成する
3. それらをMCPサーバーに登録する
4. 設定に基づいて同期実装と非同期実装の両方を処理する

## 設定プロパティ {#_configuration_properties}

サーバーアノテーションスキャナーを設定します。

```yaml
spring:
  ai:
    mcp:
      server:
        type: SYNC  # または ASYNC
        annotation-scanner:
          enabled: true
```

## その他のリソース {#_additional_resources}

- [MCPアノテーションの概要](./mcp-annotations-overview.md)
- [クライアントアノテーション](./mcp-annotations-client.md)
- [特別なパラメータ](./mcp-annotations-special-params.md)
- [MCP Server Boot Starter](./mcp-server-boot-starter-docs.md)