---
title: "ツール仕様リファレンス"
---

# ツール仕様リファレンス {#_title}

## ツール仕様リファレンス {#tool-specification-reference}

[ツールの定義](./defining.md) では、ツールを定義して使用する一般的な方法について説明しています。
このリファレンスでは、基礎となるインターフェースとカスタマイズポイントについて説明します。

### `ToolCallback` {#tool-callback}

`ToolCallback` インターフェースはツールをモデル化したものです。モデルに提示される定義と、モデルがツールを呼び出したときに呼び出される実行ロジックを保持します。

```java
public interface ToolCallback {

    /** AIモデルがツールをいつどのように呼び出すかを判断するために使用される定義。 */
    ToolDefinition getToolDefinition();

    /** ツールがどのように処理されるかを制御するメタデータ（例: return-direct）。 */
    ToolMetadata getToolMetadata();

    /** 指定されたJSON入力で実行し、結果を返す。 */
    String call(String toolInput);

    /** 指定された入力とツールコンテキストで実行する。 */
    String call(String toolInput, ToolContext toolContext);
}
```

Spring AIは組み込み実装として `MethodToolCallback` と `FunctionToolCallback` を提供しています。
（MCP統合のように）リモートツールソースをプロキシするなど、完全な制御が必要な場合は、`ToolCallback` を直接実装してください。

### `ToolDefinition` {#tool-definition}

`ToolDefinition` はモデルが参照するコントラクトであり、名前、説明、入力スキーマで構成されます。

```java
public interface ToolDefinition {

    /** モデルに提供されるツールセット内で一意のツール名。 */
    String name();

    /** モデルがツールを呼び出すタイミングを決定するために使用する説明。 */
    String description();

    /** ツールの入力パラメータのJSONスキーマ。 */
    String inputSchema();
}
```

`ToolDefinition.builder()` を使用して構築します。

```java
ToolDefinition toolDefinition = ToolDefinition.builder()
    .name("currentWeather")
    .description("Get the weather in location")
    .inputSchema("""
        {
            "type": "object",
            "properties": {
                "location": { "type": "string" },
                "unit": { "type": "string", "enum": ["C", "F"] }
            },
            "required": ["location", "unit"]
        }
    """)
    .build();
```

メソッドベースのツールの場合、`ToolDefinitions.from(method)` が自動的に定義を生成します。
メソッドの `@Tool` アノテーションの名前と説明は、デフォルト値であるメソッド名をオーバーライドします。

### JSONスキーマ {#json-schema}

入力スキーマは、ツールの呼び出し方法をモデルに伝えます。
Spring AIの `JsonSchemaGenerator` は、メソッドまたは関数のパラメータリストからスキーマを生成し、いくつかのカスタマイズ用アノテーションをサポートしています。

***パラメータの説明***

以下のいずれかを使用します（Spring AIのアノテーションが最も優先されます）。

- `@ToolParam(description = "…")` — Spring AI
- `@JsonPropertyDescription("…")` — Jackson
- `@Schema(description = "…")` — Swagger

```java
class CustomerTools {

    @Tool(description = "Update customer information")
    void updateCustomerInfo(
            Long id,
            String name,
            @ToolParam(description = "Email address, RFC 5322 format", required = false) String email) {
        // ...
    }
}
```

***必須とオプション***

デフォルトでは、すべてのパラメータが必須（required）です。
パラメータをオプションにするには、以下を使用します（優先度順）。

- `@ToolParam(required = false)` — Spring AI
- `@JsonProperty(required = false)` — Jackson。なお、Jacksonのデフォルトは `false` であるため、`required` を指定しない `@JsonProperty` もパラメータをオプションにします
- `@Schema(requiredMode = Schema.RequiredMode.NOT_REQUIRED)` — Swagger。デフォルトのモードである `AUTO` は必須として扱われます
- `@Nullable` — Spring Framework / JSpecify

::: warning
必須ステータスを正しく定義することは、ハルシネーション（幻覚）を減らすために極めて重要です。
必須とマークされたパラメータはモデルに値の提供を強制し、オプションのパラメータは省略を許可します。
パラメータを必須としてマークしたにもかかわらず、モデルがその値を判断する方法がない場合、モデルは値をでっち上げます。
:::

### ツールコンテキスト {#tool-context}

`ToolContext` を使用すると、モデル以外のデータ（テナントID、ユーザーID、リクエストスコープなど）をツールメソッドに渡すことができます。
このデータはモデルには送信***されません***。完全にツール内部で使用するためのものです。

![Tool Context](/spring-ai/tools/tool-context.jpg)

チャットリクエストにはツール定義とツールコンテキストが含まれ、Spring AIはツール定義のみをモデルに送信します (1)。
モデルはツールの呼び出しを決定し、ツール呼び出しリクエストをSpring AIに返します (2)。Spring AIはそれを一致するツールにディスパッチします (3)。
ツールコンテキストは呼び出し時にツールへ直接渡されるため (3")、モデルを通過することなくツールに届きます。
ツールはその結果をSpring AIに返し (4)、Spring AIはその結果をモデルに送り返し (5)、モデルの最終的な回答がチャットレスポンスとして返されます (6)。

以下の例では、`.toolContext()` に渡された `Map.of("tenantId", "acme")` がステップ (1) のツールコンテキストであり、`getCustomerInfo` はステップ (3") で自身の `ToolContext` パラメータを介してそれを読み取ります。`tenantId` はモデルに一切公開されることなくツールに到達します。

```java
class CustomerTools {

    @Tool(description = "Retrieve customer information")
    Customer getCustomerInfo(Long id, ToolContext toolContext) {
        return customerRepository.findById(id, toolContext.getContext().get("tenantId"));
    }
}

String response = ChatClient.create(chatModel)
        .prompt("Tell me more about the customer with ID 42")
        .tools(new CustomerTools())
        .toolContext(Map.of("tenantId", "acme"))
        .call()
        .content();
```

`toolContext` がデフォルトと呼び出し側の両方で設定されている場合、2つのマップはマージされ、実行時の値がデフォルト値より優先されます。

### ダイレクト返却（Return Direct） {#return-direct}

デフォルトでは、ツール呼び出しの結果はモデルに送り返され、モデルが会話を継続できるようにします。
`returnDirect = true` を設定すると、結果はモデルをバイパスして呼び出し元に直接返されます。これは、ツールの出力が最終的な回答であり（例: RAGの検索結果など）、追加のラウンドトリップが発生しても価値がなくレイテンシーが増加するだけの場合に便利です。

![Returning tool call results directly to the caller](/spring-ai/tools/return-direct.jpg)

宣言的ツールの例:

```java
@Tool(description = "Retrieve customer information", returnDirect = true)
Customer getCustomerInfo(Long id) { ... }
```

プログラムによるツールの場合は、`ToolMetadata` を介して `returnDirect` を設定します。

```java
ToolMetadata toolMetadata = ToolMetadata.builder()
    .returnDirect(true)
    .build();
```

::: info
モデルが1回のターンで複数のツール呼び出しを要求した場合、`returnDirect` は呼び出された***すべて***のツールで `returnDirect = true` が設定されている場合にのみ適用されます。
それ以外の場合、結果はモデルに送り返されます。
:::

### 結果の変換 {#result-conversion}

ツールの結果は、`ToolCallResultConverter` によって `String`（モデルが想定する形式）に変換されます。

```java
@FunctionalInterface
public interface ToolCallResultConverter {
    String convert(Object result, Type returnType);
}
```

デフォルトの `DefaultToolCallResultConverter` は、Jacksonを使用して結果をシリアライズします。
カスタムコンバータは、`@Tool` アノテーション（`resultConverter`）、または `MethodToolCallback` および `FunctionToolCallback` ビルダーの `toolCallResultConverter(…)` で設定します。
デフォルトのコンバータは、`void` メソッドに対しては `"Done"` を返し、`RenderedImage` に対してはBase64エンコードされたPNGを含むJSONオブジェクトを返します。

### メソッドツールの制限事項 {#method-tool-limitations}

`MethodToolCallbackProvider` は、関数型（`Function`、`Supplier`、`Consumer`）を返す `@Tool` メソッドを無視し、警告をログに出力します。

Spring AIは `Optional`、非同期型（`CompletableFuture`、`Future`）、またはリアクティブ型（`Flow`、`Mono`、`Flux`）をアンラップしないため、これらをパラメータや戻り値の型として使用しないでください。
`Optional` の代わりに `@Nullable` または `@ToolParam(required = false)` を使用し、futureやpublisherの代わりに値そのものを返してください。

### 例外処理 {#exception-handling}

ツールが例外をスローすると、その例外は `ToolExecutionException` にラップされて `ToolExecutionExceptionProcessor` に渡されます。

```java
@FunctionalInterface
public interface ToolExecutionExceptionProcessor {
    String process(ToolExecutionException exception);
}
```

プロセッサには2つの選択肢があります。フレームワークがモデルにフィードバックするエラーメッセージを生成してモデルが回復または謝罪できるようにするか、呼び出し元が処理できるように例外を再スローするかです。

デフォルトの `DefaultToolExecutionExceptionProcessor` の動作:

- 任意の `RuntimeException` のメッセージをモデルに送り返します。
- チェック例外および `Error` は常に再スローします。

プロパティによる設定:

<table>
<tbody>
<tr>
<td>

プロパティ

</td>
<td>

説明

</td>
<td>

デフォルト

</td>
</tr>
<tr>
<td>

`spring.ai.tools.throw-exception-on-error`

</td>
<td>

`true` の場合、すべてのツールのエラーは呼び出し元が処理できるようにスローされます。`false` の場合、エラーはメッセージとしてモデルに送り返されます。

</td>
<td>

`false`

</td>
</tr>
</tbody>
</table>

または、Beanを置き換えることでも設定できます。

```java
@Bean
ToolExecutionExceptionProcessor toolExecutionExceptionProcessor() {
    return new DefaultToolExecutionExceptionProcessor(true);
}
```

::: info
独自の `ToolCallback` を実装する場合は、実行に失敗したときに `call()` から `ToolExecutionException` をスローしてください。これがプロセッサが想定している動作です。
:::

### ツール呼び出しの制限 {#tool-call-limits}

`DefaultToolCallingManager` は、暴走ループを防ぐために、1ターン内でツールを呼び出せる回数に上限を設けています。

```java
ToolCallingManager toolCallingManager = ToolCallingManager.builder()
    .maxCallsPerTool(40)                           // ツールごとのデフォルト
    .maxCallsPerTool("search", 10)                  // 特定のツールに対するオーバーライド
    .excludeToolFromLimit("getCurrentWeather")      // ツールごとの制限から除外（全体の合計にはカウントされる）
    .maxTotalToolCalls(150)                         // すべてのツールを合わせた合計上限
    .onLimitExceeded(ToolCallLimitBehavior.THROW)   // または RETURN_ERROR_RESPONSE
    .build();
```

これらのデフォルト値（`DefaultToolCallingManager.DEFAULT_MAX_CALLS_PER_TOOL` / `DEFAULT_MAX_TOTAL_TOOL_CALLS`）は、これらのメソッドを呼び出さなくても適用されます。
上限を完全に無効にするには、`unlimitedCallsPerTool()` / `unlimitedTotalToolCalls()` を使用します。

#### カウント方法 {#_counting}

カウントは現在のターンのみをスコープとします。最後の `UserMessage` 以降の `ToolResponseMessage` エントリのみが集計されるため、ループ外で `ChatMemory` アドバイザーによって再生された履歴が新しいターンのカウントをつり上げることはありません。
マネージャー自体には何もキャッシュされません。カウントは呼び出しごとに `prompt.getInstructions()` から再計算されるため、単一の `ToolCallingManager` インスタンスを並行リクエスト間で安全に共有できます。
これは、`ToolCallingAdvisor` の内部会話履歴を無効にしても（[ループの内部](./loop.md#inside-the-loop) を参照）、制限のカウントには影響しないことも意味します。チェーンの残りの部分で何がトリミングされているかに関係なく、常に完全なターンの履歴が参照されます。

#### 制限を超えた場合の動作 {#_behavior_when_a_limit_is_exceeded}

`DefaultToolCallingManager` は `ToolCallLimitExceededException` をスローします。この例外には、ツール名（合計制限の違反の場合は `null`）、達した制限値、および現在のバッチですでに実行された部分的な `ToolExecutionResult` が含まれているため、完了した作業が破棄されることはありません。
`ToolCallingAdvisor` はそれをキャッチし、違反を最終レスポンスとして返します。これは（`ex.buildGeneration()` による）単一の `Generation` であり、ツール呼び出しごとに1つの生成になることは決してないため、並列バッチの前半で成功した呼び出しによって、最初の結果のみを読み取る呼び出し元から違反が隠されることはありません。
その終了理由は `ToolCallLimitExceededException.FINISH_REASON` であり、バッチ内でより前に成功したツール呼び出しは、破棄される代わりに `METADATA_PARTIAL_TOOL_RESPONSES` メタデータキーの下に保持されます。

`onLimitExceeded(ToolCallLimitBehavior.RETURN_ERROR_RESPONSE)` を使用すると、マネージャーは呼び出しをスキップし、代わりにエラーの `ToolResponse` を合成します。これは `ToolExecutionException` に使用されるメカニズムと同じであり、制限に達したことがモデルに伝えられ、会話は終了せずに継続します。
これは、`ToolCallingAdvisor` を経由せずに `ToolCallingManager.executeToolCalls(…)` を直接呼び出す場合に選択すべきオプションでもあります。

プロパティによる設定:

<table>
<tbody>
<tr>
<td>

プロパティ

</td>
<td>

説明

</td>
<td>

デフォルト

</td>
</tr>
<tr>
<td>

`spring.ai.tools.limits.max-calls-per-tool-default`

</td>
<td>

1ターンあたりの1つのツールに対する最大呼び出し回数。`-1` で無効化。

</td>
<td>

`40`

</td>
</tr>
<tr>
<td>

`spring.ai.tools.limits.max-calls-per-tool.<name>`

</td>
<td>

ツールごとのオーバーライド。`-1` でそのツールを除外。

</td>
<td>

—

</td>
</tr>
<tr>
<td>

`spring.ai.tools.limits.excluded-tools`

</td>
<td>

ツールごとの制限から除外するツール名。

</td>
<td>

—

</td>
</tr>
<tr>
<td>

`spring.ai.tools.limits.max-total-tool-calls`

</td>
<td>

1ターンあたりの全ツールを合わせた最大呼び出し回数。`-1` で無効化。

</td>
<td>

`150`

</td>
</tr>
<tr>
<td>

`spring.ai.tools.limits.on-limit-exceeded`

</td>
<td>

`THROW` または `RETURN_ERROR_RESPONSE`。

</td>
<td>

`THROW`

</td>
</tr>
</tbody>
</table>

## ツール解決 {#tool-resolution}

ほとんどの場合、ツールは `.tools(…)` および `.defaultTools(…)` を介して明示的に渡されます。
実行時における名前ベースの解決など、より動的なシナリオに対応するため、Spring AIは `ToolCallbackResolver` を使用します。

```java
public interface ToolCallbackResolver {

    @Nullable
    ToolCallback resolve(String toolName);
}
```

デフォルトでは、`StaticToolCallbackResolver` をラップした `DelegatingToolCallbackResolver` が、アプリケーションコンテキスト内のすべての `ToolCallback` Bean、および `ToolCallbackProvider` Bean によって生成されたツール（早期リスティングを避けるために除外されているMCPプロバイダーを除く。詳細は [MCPサーバーツールの利用](./mcp.md#consuming-mcp-server-tools) を参照）を使用して自動構成されます。

異なる戦略（データベース利用、クラスパススキャン、リモートなど）が必要な場合は、リゾルバーをカスタムBeanに置き換えてください。

```java
@Bean
ToolCallbackResolver toolCallbackResolver(List<ToolCallback> toolCallbacks) {
    return new StaticToolCallbackResolver(toolCallbacks);
}
```

`ToolCallingManager` は、リクエストにアタッチされているツールを実行します。
モデルが呼び出したもののリクエストにアタッチされていないツールについてのみ、かつ解決フォールバックが有効になっている場合にのみ、リゾルバーに問い合わせます。

リゾルバーには認識されているがリクエストにはアタッチされていないツールを名前で解決して実行できるようにする動作を有効にするには、解決フォールバックを有効にします。

```properties
spring.ai.tools.resolution.fallback.enabled=true
```

<table>
<tbody>
<tr>
<td>

プロパティ

</td>
<td>

説明

</td>
<td>

デフォルト

</td>
</tr>
<tr>
<td>

`spring.ai.tools.resolution.fallback.enabled`

</td>
<td>

`true` の場合、リクエストのツールコールバックに含まれていない要求されたツールであっても、`ToolCallbackResolver` を介して名前で解決され、実行される場合があります。`false` の場合、リクエストにアタッチされたツールのみが実行可能です。

</td>
<td>

`false`

</td>
</tr>
</tbody>
</table>

`ToolCallingManager` を直接構築する場合、ビルダーの `.resolutionFallbackEnabled(true)`（デフォルトは `false`）でも同じスイッチを利用できます。

::: warning
解決フォールバックを有効にすると、リクエストに何がアタッチされているかに関係なく、モデルがその名前を指定すれば、リスクの高いツールや破壊的なツールを含め、リゾルバーを介して到達可能なすべてのツールが実行可能になります。
リゾルバーが公開するツールを完全に制御できている場合にのみ有効にしてください。
:::

## オブザーバビリティ {#observability}

Spring AIは、ツール呼び出しに対して `spring.ai.tool` という名前でMicrometerのオブザベーションを発行します。
各オブザベーションは以下をキャプチャします。

- ツール名と定義メタデータ。
- 実行所要時間。
- トレーシングコンテキスト（`Tracer` が利用可能な場合）。

属性の完全なリファレンスについては、[ツール呼び出しのオブザーバビリティ](../observability/index.md#_tool_calling) を参照してください。

ツール呼び出しの引数と結果は、オプションでスパン属性としてエクスポートできます。機密性の観点から、これはデフォルトで無効になっています。
有効にするには、[ツール呼び出しの引数と結果データ](../observability/index.md#_tool_call_arguments_and_result_data) を参照してください。

### ロギング {#logging}

主要な操作はすべて `DEBUG` レベルでログ出力されます。
有効にするには以下を設定します。

```properties
logging.level.org.springframework.ai=DEBUG
```

## 知っておくべき動作 {#behavior-to-know}

- **未知のツール:** リクエストにアタッチされておらず、解決フォールバックでも見つからないツールをモデルが呼び出した場合、`ToolCallingManager` はモデルにエラーを報告するのではなく、`IllegalStateException`（"No ToolCallback found for tool name"）をスローします。
- **不足しているツールコンテキスト:** `ToolContext` パラメータを宣言している `@Tool` メソッドは、リクエストにツールコンテキストがない場合、または空の場合に `IllegalArgumentException` で失敗します。
  このパラメータは、モデルが参照するスキーマには表示されません。
- **重複したツール名:** 1つのリクエスト内で同じ名前を持つ2つのツールがある場合、ツールが `ChatClient` 経由で渡されているときは `IllegalStateException` で失敗します。
  独自の `ToolCallingChatOptions` を持つ `ChatModel` を経由する場合、エラーは発生せず、その名前を持つ最初のツールが優先されます。[MCPツール](./mcp.md) を参照してください。
- **2箇所で設定されたツール:** `.tools(…)` を使用して `ChatClient` に渡されたツールは、`.options(…)` を介して設定されたツールコールバックを置き換えます。
- **カスタム例外プロセッサ:** 自動構成される `ToolExecutionExceptionProcessor` は、OAuth2フローが反応できるようにSpring Securityの `ClientAuthorizationException` を再スローします。独自のプロセッサを作成し、同様の動作が必要な場合は同じようにする必要があります。

関連プロパティ:

| プロパティ | 説明 | デフォルト |
| --- | --- | --- |
| `spring.ai.chat.client.tool-calling.advisor-order` | 自動登録される `ToolCallingAdvisor` の順序。 | `HIGHEST_PRECEDENCE + 300` |
| `spring.ai.tools.observations.include-content` | ツールのオブザベーションにツールの引数と結果を含めるかどうか。 | `false` |