# MCP サーバーアノテーション

MCP サーバーアノテーション（MCP Server Annotations）は、Java アノテーションを使用して MCP サーバー機能を宣言的に実装する方法を提供します。
これらのアノテーションにより、ツール（Tools）、リソース（Resources）、プロンプト（Prompts）、および補完ハンドラー（Completion Handlers）の作成が簡素化されます。

## サーバーアノテーション {#_server_annotations}

### @McpTool {#_mcptool}

`@McpTool` アノテーションは、メソッドを自動 JSON スキーマ生成機能を備えた MCP ツールの実装としてマークします。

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

#### アノテーションの属性 {#_annotation_attributes}

`@McpTool` アノテーションは以下の属性をサポートしています。

| 属性 | デフォルト | 説明 |
| --- | --- | --- |
| `name` | メソッド名 | ツール識別子。指定しない場合のデフォルトはメソッド名です。 |
| `description` | `""` | ツールの人間が読める形式の説明。 |
| `title` | `""` | UI およびエンドユーザーコンテキストを対象とした、人間が読みやすいように最適化されたタイトル。指定しない場合、表示用として `name` が使用されます。（優先順位: `annotations.title` &gt; `title` &gt; `name`） |
| `generateOutputSchema` | `false` | `true` の場合、非プリミティブな戻り値型に対して JSON 出力スキーマを自動生成します。 |
| `annotations` | `@McpAnnotations` | クライアント向けの追加ヒント（後述のツールアノテーションを参照）。 |
| `metaProvider` | `DefaultMetaProvider.class` | ツール宣言内の `_meta` フィールド用のデータを提供する、`MetaProvider` を実装したクラス。 |
| `icons` | `{}` | ツール定義で公開されるオプションの `@McpIcon` エントリ（`src`, `mimeType`, `sizes`, `theme`）。 |
| `requiredCapabilities` | `{}` | ツールが動作するために必須となる `McpClientCapability` 値（`ELICITATION_FORM`, `ELICITATION_URL`, `SAMPLING`, `ROOTS`）。モダンサーバーはメソッド実行前にこれらを宣言していないリクエストを `-32021` で拒否します。レガシーサーバーは警告を出してこの属性を無視します。 |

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

ネストされた `McpAnnotations` アノテーションは、クライアント向けのヒントを提供します。

| ヒント | デフォルト | 説明 |
| --- | --- | --- |
| `title` | `""` | ツールの人間が読める形式のタイトル。 |
| `readOnlyHint` | `false` | `true` の場合、ツールはその環境を変更しません。 |
| `destructiveHint` | `true` | `true` の場合、ツールは破壊的な更新を行う可能性があります（`readOnlyHint == false` の場合のみ意味を持ちます）。 |
| `idempotentHint` | `false` | `true` の場合、同じ引数で呼び出しても追加の副作用はありません（`readOnlyHint == false` の場合のみ意味を持ちます）。 |
| `openWorldHint` | `true` | `true` の場合、ツールは外部エンティティ（Web 検索など）と対話する可能性があります。`false` の場合、ドメインは閉じています。 |

#### リクエストコンテキストの利用 {#_with_request_context}

ツールは高度な操作のためにリクエストコンテキストにアクセスできます。

```java
@McpTool(name = "process-data", description = "Process data with request context")
public String processData(
        McpSyncRequestContext context,
        @McpToolParam(description = "Data to process", required = true) String data) {

    // ロギング通知を送信
    context.info("Processing data: " + data);

    // 進捗通知を送信（便利なメソッドを使用）
    context.progress(p -> p.progress(0.5).total(1.0).message("Processing..."));

    // クライアントへ ping を送信
    context.ping();

    return "Processed: " + data.toUpperCase();
}
```

#### 動的スキーマのサポート {#_dynamic_schema_support}

ツールはランタイム時のスキーマ処理のために `CallToolRequest` を受け取ることができます。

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

#### 進捗トラッキング {#_progress_tracking}

ツールは、長時間実行される操作を追跡するためにプログレストークンを受け取ることができます。

```java
@McpTool(name = "long-task", description = "Long-running task with progress")
public String performLongTask(
        McpSyncRequestContext context,
        @McpToolParam(description = "Task name", required = true) String taskName) {

    // コンテキストからプログレストークンにアクセス
    Object progressToken = context.request().progressToken();

    if (progressToken != null) {
        context.progress(p -> p.progress(0.0).total(1.0).message("Starting task"));

        // 処理を実行...

        context.progress(p -> p.progress(1.0).total(1.0).message("Task completed"));
    }

    return "Task " + taskName + " completed";
}
```

#### 例外処理 {#_exception_handling}

`@McpTool` メソッドによってスローされた例外は、通常の [Spring AI `@Tool` メソッド](../../tools/reference.md#exception-handling) と同じ規約に従います。

- `RuntimeException` はエラーの `CallToolResult` に変換され、推論や再試行ができるようモデルに伝達されます。
- 宣言されたチェック例外（checked exception）または `Error` は上位へ伝播し、ツール呼び出しを失敗させるため、モデルには伝達されません。

言い換えると、失敗をモデルに伝えたくない場合は、ツールのメソッドシグネチャにチェック例外を宣言してそれをスローします。

```java
@McpTool(name = "read-file", description = "Read a file from disk")
public String readFile(@McpToolParam(description = "Path", required = true) String path) throws IOException {
    // IOException はエラー結果としてモデルに送り返されるのではなく、
    // 上位へ伝播してツール呼び出しを失敗させます。
    return Files.readString(Path.of(path));
}
```

対照的に、`RuntimeException` はモデルが回復できるようにエラー結果として報告されます。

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
プロトコルレベルの `McpError` 例外（例えば、URL エリシテーションやその他の MCP プロトコルフローで使用されるもの）は、エラーの `CallToolResult` に変換されるのではなく、常に MCP プロトコル層に伝播します。
これは、`McpError` が直接スローされたか、リアクティブな戻り値型（`Mono` または `Flux`）を通じて発行されたかに関係なく適用されます。
:::

### @McpResource {#_mcpresource}

`@McpResource` アノテーションは、URI テンプレートを介してリソースへのアクセスを提供します。

#### アノテーションの属性 {#_annotation_attributes_2}

| 属性 | デフォルト | 説明 |
| --- | --- | --- |
| `uri` | `""` | リソースの URI（または URI テンプレート）。テンプレート変数には `{varName}` を使用します。 |
| `name` | `""` | プログラム用の識別子。`title` がない場合の表示名としても使用されます。 |
| `title` | `""` | 表示を目的とした、人間が読める形式のオプションの名前。 |
| `description` | `""` | リソースが何を表しているかの説明。 |
| `mimeType` | `"text/plain"` | リソースコンテンツの MIME タイプ。 |
| `metaProvider` | `DefaultMetaProvider.class` | `_meta` フィールド用のデータを提供する、`MetaProvider` を実装したクラス。 |
| `annotations` | `@McpAnnotations(…)` | 対象読者（audience）、優先度、および最終更新日時のメタデータ用のクライアントアノテーション。 |
| `ttlMs` | `0` | クライアントが読み取り結果をキャッシュできる期間（ミリ秒単位）。モダン（`protocol=MODERN`）サーバーによってのみ送信され、それ以外の場合は警告ととも無視されます。 |
| `cacheScope` | `CacheScope.PRIVATE` | キャッシュされた読み取り結果を認証コンテキスト間で共有できるか（`PUBLIC`）、できないか（`PRIVATE`）。モダンサーバーによってのみ送信されます。 |
| `icons` | `{}` | リソース定義で公開されるオプションの `@McpIcon` エントリ。 |
| `size` | `-1` | 既知の場合のリソースコンテンツのサイズ（バイト単位）。`-1` の場合は未設定のままになります。 |
| `requiredCapabilities` | `{}` | リソースが動作するために必須となる `McpClientCapability` 値（`ELICITATION_FORM`, `ELICITATION_URL`, `SAMPLING`, `ROOTS`）。モダンサーバーはメソッド実行前にこれらを宣言していないリクエストを `-32021` で拒否します。レガシーサーバーは警告を出してこの属性を無視します。 |

リソース用のネストされた `McpAnnotations` は以下をサポートします。

| 属性 | デフォルト | 説明 |
| --- | --- | --- |
| `audience` | `{Role.USER}` | 想定されるコンシューマー（`Role.USER`、`Role.ASSISTANT`、またはその両方）を記述します。 |
| `priority` | `0.5` | `0.0`（最低）から `1.0`（最高）までの重要度。`1.0` の値は実質的に必須であることを示します。 |
| `lastModified` | `""` | リソースが最後に変更された日時の ISO 8601 形式の文字列。 |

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

#### ReadResourceResult の利用 {#_with_readresourceresult}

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

#### リクエストコンテキストの利用 {#_with_request_context_2}

```java
@McpResource(
    uri = "data://{id}",
    name = "Data Resource",
    description = "Resource with request context")
public ReadResourceResult getData(
        McpSyncRequestContext context,
        String id) {

    // 便利なメソッドを使用してロギング通知を送信
    context.info("Accessing resource: " + id);

    // クライアントへ ping を送信
    context.ping();

    String data = fetchData(id);

    return ReadResourceResult.builder(List.of(
        TextResourceContents.builder("data://" + id, data).mimeType("text/plain").build()
    )).build();
}
```

### @McpPrompt {#_mcpprompt}

`@McpPrompt` アノテーションは、AI との対話のためのプロンプトメッセージを生成します。

#### アノテーションの属性 {#_annotation_attributes_3}

| 属性 | デフォルト | 説明 |
| --- | --- | --- |
| `name` | `""` | プロンプトの一意の識別子。 |
| `title` | `""` | 表示を目的とした、人間が読める形式のオプションの名前。 |
| `description` | `""` | 人間が読める形式のオプションの説明。 |
| `metaProvider` | `DefaultMetaProvider.class` | `_meta` フィールド用のデータを提供する、`MetaProvider` を実装したクラス。 |
| `icons` | `{}` | プロンプト定義で公開されるオプションの `@McpIcon` エントリ。 |
| `requiredCapabilities` | `{}` | プロンプトが動作するために必須となる `McpClientCapability` 値（`ELICITATION_FORM`, `ELICITATION_URL`, `SAMPLING`, `ROOTS`）。モダンサーバーはメソッド実行前にこれらを宣言していないリクエストを `-32021` で拒否します。レガシーサーバーは警告を出してこの属性を無視します。 |

`@McpArg` は `name`、`description`、`required`、および 2.1.0 以降では引数の表示名である `title` を受け入れます。
`@McpToolParam` は `description`、`required`、および 2.1.0 以降では `header` を受け入れます。`header` が `true` の場合、パラメータのスキーマには `x-mcp-header: <name>` が付与されるため、Streamable HTTP クライアントはそれを `Mcp-Param-<name>` ヘッダーとしても送信し、モダントランスポートはこれを SDK に渡します。ヘッダーを省略した呼び出しや、ヘッダーと引数が一致しない呼び出しは `-32020` で拒否されるため、そのツールではヘッダーが必須になります（スキーマタイプが `string`、`integer`、または `boolean` であるパラメータ。これには enum も含まれます。それ以外のタイプは起動時に拒否されます）。
このキーワードは 2026-07-28 リビジョンで定義されていますが、スキーマジェネレーターは共有されているため、レガシーサーバーやステートレスサーバーもこれを公開します。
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

#### オプション引数の利用 {#_with_optional_arguments}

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

`@McpComplete` アノテーションは、プロンプトおよびリソース URI テンプレートのオートコンプリート機能を提供します。

`prompt` または `uri` 属性のいずれかを使用してください（両方を同時に使用することはできません）。

- `prompt` — 指定された名前のプロンプトの引数を補完します
- `uri` — 指定された名前のリソース URI の URI テンプレート式を補完します

::: info
モダンサーバー（`spring.ai.mcp.server.protocol=MODERN`）では、補完はそのプロンプトまたはテンプレートに帰属します。
指定されたプロンプトは `@McpPrompt` メソッドであり、URI は `@McpResource` URI テンプレートである必要があります。そうでない場合、アプリケーションの起動に失敗します。また、サーバーはプロンプトまたはテンプレートが宣言している引数のみを補完します。
サポートされていない戻り値型などの理由でプロンプトまたはテンプレートメソッドがスキップされた場合、その補完も警告とともスキップされます。
[補完（Completions）](../server/modern.md#_completions) を参照してください。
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

#### リソース URI の補完 {#_resource_uri_completion}

```java
@McpComplete(uri = "config://{key}")
public List<String> completeConfigKey(String prefix) {
    return configKeys.stream()
        .filter(key -> key.startsWith(prefix))
        .limit(10)
        .toList();
}
```

#### CompleteRequest.CompleteArgument の利用 {#_with_completerequest_completeargument}

```java
@McpComplete(prompt = "travel-planner")
public List<String> completeTravelDestination(CompleteRequest.CompleteArgument argument) {
    String prefix = argument.value().toLowerCase();
    String argumentName = argument.name();

    // 引数名に応じた異なる補完
    if ("city".equals(argumentName)) {
        return completeCities(prefix);
    } else if ("country".equals(argumentName)) {
        return completeCountries(prefix);
    }

    return List.of();
}
```

#### CompleteResult の利用 {#_with_completeresult}

```java
@McpComplete(prompt = "code-completion")
public CompleteResult completeCode(String prefix) {
    List<String> completions = generateCodeCompletions(prefix);

    return new CompleteResult(
        new CompleteResult.CompleteCompletion(
            completions,
            completions.size(),  // total
            hasMoreCompletions   // hasMore フラグ
        )
    );
}
```

## ステートレスとステートフルの実装比較 {#_stateless_vs_stateful_implementations}

### 統一リクエストコンテキスト（推奨） {#_unified_request_context_recommended}

リクエスト、クライアント機能、およびサーバーからクライアントへのリクエストに対する統一されたインターフェースには、`McpSyncRequestContext` または `McpAsyncRequestContext` を使用します。
これらはセッションを必要とするため、ステートレスサーバーはこれらを宣言するメソッドを警告とともスキップします。

```java
public record UserInfo(String name, String email, int age) {}

@McpTool(name = "unified-tool", description = "Tool with unified request context")
public String unifiedTool(
        McpSyncRequestContext context,
        @McpToolParam(description = "Input", required = true) String input) {

    // リクエストとメタデータにアクセス
    Object progressToken = context.request().progressToken();

    // 便利なメソッドによるロギング
    context.info("Processing: " + input);

    // 進捗通知（クライアントが進捗の更新を受信できるようにするには、
    // リクエストとともにプログレストークンを設定する必要があることに注意）
    context.progress(50); // 単純なパーセンテージ

    // クライアントへ ping を送信
    context.ping();

    // 使用前に機能をチェック
    if (context.elicitEnabled()) {
        // ユーザー入力を要求（ステートフルモードのみ）
        StructuredElicitResult<UserInfo> elicitResult = context.elicit(UserInfo.class);
        if (elicitResult.action() == ElicitResult.Action.ACCEPT) {
            // 取得したデータを使用
        }
    }

    if (context.sampleEnabled()) {
        // LLM サンプリングを要求（ステートフルモードのみ）
        CreateMessageResult samplingResult = context.sample("Generate response");
        // サンプリング結果を使用
    }

    // ルートディレクトリにアクセス（ステートフルモードのみ）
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

### 軽量なステートレス（McpTransportContext を使用） {#_lightweight_stateless_with_mcptransportcontext}

最小限のトランスポートコンテキストが必要なステートレス操作の場合：

```java
@McpTool(name = "stateless-tool", description = "Stateless with transport context")
public String statelessTool(
        McpTransportContext context,
        @McpToolParam(description = "Input", required = true) String input) {
    // トランスポートレベルのコンテキストにのみアクセス
    // 双方向の操作（roots、elicitation、sampling）は利用不可
    return "Processed: " + input;
}
```

::: warning
***ステートレスサーバーは双方向操作をサポートしていません:***
:::

したがって、ステートレスモードでは `McpSyncRequestContext` または `McpAsyncRequestContext` を使用するメソッドは無視されます。

## サーバータイプによるメソッドのフィルタリング {#_method_filtering_by_server_type}

MCP アノテーションフレームワークは、サーバータイプとメソッドの特性に基づいて、アノテーションが付与されたメソッドを自動的にフィルタリングします。
これにより、各サーバー構成に対して適切なメソッドのみが確実に登録されます。
デバッグに役立つよう、フィルタリングされた各メソッドに対して警告ログが出力されます。

### 同期と非同期のフィルタリング {#_synchronous_vs_asynchronous_filtering}

#### 同期サーバー {#_synchronous_servers}

同期サーバー（`spring.ai.mcp.server.type=SYNC` で設定）は、以下の同期プロバイダーを使用します。

- 非リアクティブな戻り値型を持つメソッドを***受け入れる***:

  - プリミティブ型（`int`, `double`, `boolean`）
  - オブジェクト型（`String`, `Integer`, カスタム POJO）
  - MCP 型（`CallToolResult`, `ReadResourceResult`, `GetPromptResult`, `CompleteResult`）
  - コレクション（`List<String>`, `Map<String, Object>`）

- リアクティブな戻り値型を持つメソッドを***除外（フィルター）する***:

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
        // このメソッドは同期サーバーでは除外されます
        // 警告ログが出力されます
        return Mono.just("Processed: " + input);
    }
}
```

::: info
モダンサーバー（`spring.ai.mcp.server.protocol=MODERN`）では、同期プロバイダーは待機することができない `CompletableFuture` または `CompletionStage` を返すメソッドも除外します。
:::

#### 非同期サーバー {#_asynchronous_servers}

非同期サーバー（`spring.ai.mcp.server.type=ASYNC` で設定）は、以下の非同期プロバイダーを使用します。

- リアクティブな戻り値型を持つメソッドを***受け入れる***:

  - `Mono<T>`（単一の結果用）
  - `Flux<T>`（ストリーミング結果用）
  - `Publisher<T>`（一般的なリアクティブ型）

- 非リアクティブな戻り値型を持つメソッドを***除外（フィルター）する***:

  - プリミティブ型
  - オブジェクト型
  - コレクション
  - MCP 結果型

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
        // このメソッドは非同期サーバーでは除外されます
        // 警告ログが出力されます
        return "Processed: " + input;
    }
}
```

::: info
`type=ASYNC` が設定されたモダンサーバー（`spring.ai.mcp.server.protocol=MODERN`）は例外です。非リアクティブなメソッドも提供し、そのストリーミングパラメータは SDK の `McpAsyncNotifier` です。
MCP リクエストの結果は 1 つであるため、`Flux` を返すよう宣言されたメソッドは起動時にアプリケーションを失敗させます。代わりに結果の `Mono`（例えば `Mono<List<String>>` など）を返してください。
非リアクティブなメソッドは、Reactor の `boundedElastic` スケジューラー上で実行されるか、WebMVC トランスポートのようにトランスポートがリクエストをブロッキングで処理する場合は呼び出し元スレッド上で実行されます。
他のプログラミングモデルのノーティファイアを宣言したメソッドは、警告とともスキップされます。
[MCP 2026-07-28 ("Modern") Servers](../server/modern.md) を参照してください。
:::

### ステートフルとステートレスのフィルタリング {#_stateful_vs_stateless_filtering}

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
  - `sample()` - LLM サンプリングの要求

```java
@Component
public class StatefulTools {

    @McpTool(name = "interactive-tool", description = "Tool with bidirectional operations")
    public String interactiveTool(
            McpSyncRequestContext context,
            @McpToolParam(description = "Input", required = true) String input) {

        // このメソッドはステートフルサーバーに登録されます
        // elicitation、sampling、roots を使用可能
        if (context.sampleEnabled()) {
            var samplingResult = context.sample("Generate response");
            // サンプリング結果を処理...
        }

        return "Processed with context";
    }
}
```

#### ステートレスサーバー {#_stateless_servers}

ステートレスサーバーは単純なリクエスト/レスポンスパターン向けに最適化されており、以下のように動作します。

- 双方向コンテキストパラメータを持つメソッドを***除外（フィルター）する***:

  - `McpSyncRequestContext` を持つメソッドはスキップされる
  - `McpAsyncRequestContext` を持つメソッドはスキップされる
  - `McpSyncServerExchange` を持つメソッドはスキップされる
  - `McpAsyncServerExchange` を持つメソッドはスキップされる
  - 除外された各メソッドに対して警告ログが出力される

- 以下のメソッドを***受け入れる***:

  - `McpTransportContext`（軽量なステートレスコンテキスト）
  - コンテキストパラメータが一切ない
  - 通常の `@McpToolParam` パラメータのみ

- 双方向操作をサポート***しない***:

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
        // このメソッドはステートレスサーバーでは除外されます
        // 警告ログが出力されます
        return "Processed with sampling";
    }
}
```

### フィルタリングのまとめ {#_filtering_summary}

| サーバータイプ | 受け入れられるメソッド | 除外されるメソッド |
| --- | --- | --- |
| ***同期・ステートフル*** | 非リアクティブな戻り値 + 双方向コンテキスト | リアクティブな戻り値（Mono/Flux） |
| ***非同期・ステートフル*** | リアクティブな戻り値（Mono/Flux） + 双方向コンテキスト | 非リアクティブな戻り値 |
| ***同期・ステートレス*** | 非リアクティブな戻り値 + 双方向コンテキストなし | リアクティブな戻り値、または双方向コンテキストパラメータ |
| ***非同期・ステートレス*** | リアクティブな戻り値（Mono/Flux） + 双方向コンテキストなし | 非リアクティブな戻り値、または双方向コンテキストパラメータ |

::: tip
***メソッドフィルタリングのベストプラクティス:***
:::

1. ***サーバータイプに合わせてメソッドを統一する*** - 同期サーバーには同期メソッドを、非同期サーバーには非同期メソッドを使用します。
2. 明確にするために、***ステートフルとステートレスの実装を別々のクラスに分離する***。
3. フィルタリングされたメソッドの警告について、起動時の***ログを確認する***。
4. ***適切なコンテキストを使用する*** - ステートフルの場合は `McpSyncRequestContext`/`McpAsyncRequestContext`、ステートレスの場合は `McpTransportContext` を使用します。
5. ステートフルとステートレスの両方のデプロイをサポートする場合は、***両方のモードをテストする***。

## 非同期サポート {#_async_support}

すべてのサーバーアノテーションは、Reactor を使用した非同期実装をサポートしています。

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
        }).delayElement(Duration.ofMillis(100));
    }
}
```

## Spring Boot との統合 {#_spring_boot_integration}

Spring Boot の自動構成（auto-configuration）により、アノテーションが付与された Bean が自動的に検出および登録されます。

```java
@SpringBootApplication
public class McpServerApplication {
    public static void main(String[] args) {
        SpringApplication.run(McpServerApplication.class, args);
    }
}

@Component
public class MyMcpTools {
    // @McpTool アノテーションが付与されたメソッド
}

@Component
public class MyMcpResources {
    // @McpResource アノテーションが付与されたメソッド
}
```

自動構成は以下を行います。

1. MCP アノテーションが付与された Bean をスキャン
2. 適切な仕様（specifications）を作成
3. MCP サーバーにそれらを登録
4. 設定に基づいて同期と非同期の両方の実装を処理

## 構成プロパティ {#_configuration_properties}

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

## 追加リソース {#_additional_resources}

- [MCP アノテーションの概要](./index.md)
- [クライアントアノテーション](./client.md)
- [特殊パラメータ](./special-params.md)
- [MCP サーバー Boot Starter](../server/index.md)