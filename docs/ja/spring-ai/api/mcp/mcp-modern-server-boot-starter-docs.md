# MCP 2026-07-28 ("Modern") サーバー

## MCP 2026-07-28 ("Modern") サーバー {#mcp-modern-server-boot-starter}

MCP サーバーの Boot スターターは、[2026-07-28 MCP 仕様リビジョン](https://modelcontextprotocol.io/specification/2026-07-28)を実装するサーバーを介して、ツール、リソース、プロンプト、補完（completions）を公開できます。
このリビジョンは、プロトコルを再設計したものです。

- **ステートレス（stateless）** です。
  初期化ハンドシェイクやセッションは存在しません。
  すべてのリクエストは `_meta` ブロック内にプロトコルバージョンとクライアント機能（client capabilities）を含み、クライアントは `server/discover` を通じてサーバーが提供する機能を把握します。
- **POST のみ（POST only）** です。
  リクエストに対しては JSON ドキュメントが返されるか、ハンドラーが結果を返す前に進捗通知をプッシュする場合は短寿命の `text/event-stream` が返されます。
- サーバー発信の入力要求（elicitation、サンプリング、ルート）は**マルチラウンドトリップリクエスト**（MRTR: multi round-trip request）になります。
  ハンドラーは `InputRequiredResult` を返し、クライアントは収集された `inputResponses` とサーバーによって保護（シール）された `requestState` を使用して同じ呼び出しを再試行します。
- リスト変更通知およびリソース更新通知は、専用の `subscriptions/listen` ストリームを介して配信されます。
- Ping および呼び出し中の elicitation やサンプリングは存在しなくなりました。
- ロギングは非推奨となり、リクエスト単位になりました。サーバーは、クライアントがログを要求したリクエストのストリーム上でのみログメッセージを送信できます。[移行に関する注意事項](#_migration_notes)を参照してください。

モダンサーバーは `spring.ai.mcp.server.protocol=MODERN` で選択され、WebMVC、WebFlux、STDIO で利用可能です。
他のプロトコルで使用しているのと同じアノテーション付き Bean や `ToolCallback` が、変更なしでそのまま提供されます。

::: info
モダンサーバーには MCP Java SDK `2.2.0` 系列以降が必要です。
両方の API タイプがサポートされています。`spring.ai.mcp.server.type=SYNC`（デフォルト）はブロッキングハンドラーメソッドを提供し、`type=ASYNC` はリアクティブなメソッドを提供します。[非同期 API タイプ](#_the_asynchronous_api_type)を参照してください。
:::

### WebMVC サーバー {#_webmvc_server}

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server-webmvc</artifactId>
</dependency>
```

```yaml
spring:
  ai:
    mcp:
      server:
        protocol: MODERN
        modern:
          mcp-endpoint: /mcp
```

### WebFlux サーバー {#_webflux_server}

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server-webflux</artifactId>
</dependency>
```

```yaml
spring:
  ai:
    mcp:
      server:
        protocol: MODERN
```

### STDIO サーバー {#_stdio_server}

```yaml
spring:
  ai:
    mcp:
      server:
        protocol: MODERN
        stdio: true
```

## 設定プロパティ {#_configuration_properties}

共通プロパティ（`spring.ai.mcp.server.name`、`version`、`instructions`、`type`、`capabilities.**`、`tool-callback-converter`、`tool-response-mime-type`）および MCP アノテーションスキャナープロパティは、他のプロトコルと同様に適用されます。
`spring.ai.mcp.server.type` はプログラミングモデルを選択します。`SYNC`（デフォルト）は `McpSync**` プリミティブとインメモリリポジトリを登録し、`ASYNC` はその対となる `McpAsync*` を登録します。

`spring.ai.mcp.server.tool-callback-converter=false` は、`ToolCallback` Bean が MCP ツールとして公開されないようにします。
これは、アノテーションスキャナープロパティ `spring.ai.mcp.server.annotation-scanner.enabled` によって制御される `@McpTool`、`@McpResource`、`@McpPrompt`、`@McpComplete` メソッドには影響しません。
`spring.ai.mcp.server.expose-mcp-client-tools=true` は、アプリケーションの MCP クライアントのツールを再公開します。モダンクライアント接続の場合は、まず[再公開されたツールに関する警告](./mcp-client-boot-starter-docs.md#mcp-modern-re-exposed-tools)を参照してください。
以下のプロパティはモダンサーバー固有のものです。
`mcp-endpoint`、`keep-alive-interval`、`max-request-size` は WebMVC および WebFlux トランスポートにのみ適用され、STDIO には適用されません。

| プロパティ | 説明 | デフォルト |
| --- | --- | --- |
| `spring.ai.mcp.server.modern.mcp-endpoint` | サーバーがリッスンする HTTP エンドポイント（POST のみ）。 | `/mcp` |
| `spring.ai.mcp.server.modern.supported-versions` | `_meta` で受け入れられ、`server/discover` によって通知されるプロトコルバージョン。 | `2026-07-28` |
| `spring.ai.mcp.server.modern.discover-ttl` | クライアントが `server/discover` の結果をキャッシュできる期間。0 はキャッシュを無効にします。 | `0` |
| `spring.ai.mcp.server.modern.discover-cache-scope` | キャッシュされた `server/discover` の結果を誰が再利用できるか: `PRIVATE` または `PUBLIC`。 | `PRIVATE` |
| `spring.ai.mcp.server.modern.list-ttl` | クライアントが `tools/list`、`prompts/list`、`resources/list`、`resources/templates/list` の結果をキャッシュできる期間。 | `0` |
| `spring.ai.mcp.server.modern.list-cache-scope` | キャッシュされたリストの結果を誰が再利用できるか。 | `PRIVATE` |
| `spring.ai.mcp.server.modern.page-size` | インメモリリポジトリによって提供されるリストページあたりの最大エントリ数。未設定の場合はすべてを 1 ページで返します。 | 未設定 |
| `spring.ai.mcp.server.modern.keep-alive-interval` | ストリーミングレスポンスでのキープアライブコメントの間隔。0 はキープアライブを無効にします。 | `30s` |
| `spring.ai.mcp.server.modern.max-request-size` | 受け入れ可能な最大リクエストボディサイズ。 | `16MB` |
| `spring.ai.mcp.server.modern.request-state-secret` | マルチラウンドトリップの `requestState` を保護（シール）するために使用されるシークレット（32 バイト以上）。ロードバランサー背後にあるすべてのインスタンスで同じ値を設定してください。未設定の場合、インスタンスごとにランダムなキーが使用され、再試行は同じインスタンスに到達する必要があります。 | - |
| `spring.ai.mcp.server.modern.request-state-ttl` | シールされた `requestState` の有効期間。 | `10m`（SDK のデフォルト） |
| `spring.ai.mcp.server.modern.subscriptions` | `subscriptions/listen` を提供するかどうか。 | `true` |
| `spring.ai.mcp.server.modern.resource-subscribe` | サーバーがリソースごとのサブスクリプション（`resources.subscribe`）を通知するかどうか。 | `false` |

## プログラミングモデル {#_programming_model}

### ツール、リソース、プロンプト、補完 {#_tools_resources_prompts_and_completions}

`@McpTool`、`@McpResource`、`@McpPrompt`、`@McpComplete` メソッドを持つ Bean、ならびに `ToolCallback` および `ToolCallbackProvider` Bean は、ステートレスサーバー上とまったく同様に公開されます。
メソッドはその戻り値の型を維持します。
従来のレガシーな `McpSchema` クラスで型付けされた結果は出力時にモダンなスキーマに変換されるため、1 つの Bean セットで両方のサーバー世代に対応できます。

この変換は互換性のための下限（下位互換性）であり、上限ではありません。
すべてのプリミティブはモダンな型も直接受け入れ、それらは変換されずにそのまま渡されます。

| プリミティブ | モダンパラメーター | モダン戻り値の型 |
| --- | --- | --- |
| `@McpTool` | `McpModernRequestContext`、`McpRequestContext`、`McpSyncNotifier`、`CallToolRequest` | `CallToolOutcome`（`CallToolResult` または `InputRequiredResult`） |
| `@McpResource` | `McpModernRequestContext`、`McpRequestContext`、`McpSyncNotifier`、`ReadResourceRequest` | `ReadResourceOutcome`（`ttlMs` および `cacheScope` を持つ `ReadResourceResult`、または `InputRequiredResult`） |
| `@McpPrompt` | `McpModernRequestContext`、`McpRequestContext`、`McpSyncNotifier`、`GetPromptRequest` | `GetPromptOutcome`（`GetPromptResult` または `InputRequiredResult`） |
| `@McpComplete` | `McpModernRequestContext`、`McpRequestContext`、`CompleteRequest` | `CompleteResult` |

`type=ASYNC` では、Notifier は `McpAsyncNotifier` となり、すべての戻り値の型を `Mono` でラップできます。[非同期 API タイプ](#_the_asynchronous_api_type)を参照してください。

任意のプリミティブでのマルチラウンドトリップリクエストや、リソース読み取り時のレスポンスごとのキャッシュヒントなど、従来のレガシーに同等の機能がない場合は常にモダンな型を使用してください。

キャッシュヒントが静的なリソースの場合は、代わりにアノテーションで設定します。
`ttlMs`（デフォルトは `0`、キャッシュ不可）と `cacheScope`（デフォルトは `PRIVATE`）は、コールバックが変換するすべてのレガシーな戻り値に適用されます。
モダンな `ReadResourceResult` を返すメソッドは、自身で構築したヒントを保持します。
レガシーサーバーでは、これらの属性は起動時に警告ととも無視されます。

```java
@McpResource(uri = "catalog://products", ttlMs = 60_000, cacheScope = CacheScope.PUBLIC)
public String products() {
    return catalog.asJson();
}
```

```java
@McpResource(uri = "catalog://products", name = "products", description = "Product catalog")
public ReadResourceResult products(String uri) {
    return ReadResourceResult.builder(List.of(TextResourceContents.builder(uri, loadCatalog()).build()))
        .ttlMs(60_000)
        .cacheScope(CacheScope.PUBLIC)
        .build();
}
```

コールバックを行うセッションが存在しないため、セッションベースのサーバーの双方向パラメーター（`McpSyncServerExchange`、`McpSyncRequestContext`）は利用できません。
これらを宣言するメソッドは、警告とともスキップされます。

### リクエストコンテキスト {#_request_context}

ツール、リソース、プロンプト、補完メソッドは、`McpModernRequestContext` パラメーターを宣言できます。
これにより、プロトコルバージョン、クライアント機能と情報、リクエストの `_meta`、進行状況トークン（progress token）、トランスポートコンテキスト、およびマルチラウンドトリップフィールドへのアクセスが可能になります。
内部でブロックするものは何もないため、同じ型で同期メソッドと非同期メソッドの両方に対応できます。同期メソッドでは、代わりにそのエイリアスである `McpModernSyncRequestContext` を宣言することもできます。
コンテキストを宣言してもレスポンスの形式は変わりません。メソッドは引き続きプレーンな JSON 結果を返します。

### 進捗状況とストリーミングレスポンス {#_progress_and_streaming_responses}

モダンプロトコルでは、ハンドラーがレスポンスの形式（単一の結果、または結果で終了する通知のストリーム）を選択し、サーバーが一方を他方に変換することはありません。
アノテーション付きメソッドもシグネチャを通じて同じ選択を行います。SDK の `McpSyncNotifier` パラメーターを宣言するツール、リソース、またはプロンプトメソッドは、ストリーミングレスポンス（`text/event-stream`）として提供され、プッシュされた通知は結果の前にクライアントに到達します。
そのパラメーターを持たないメソッドは、他に何を宣言していてもプレーンな結果になります。
補完メソッドは常にプレーンな結果であり、Notifier を宣言することはできません。

```java
@McpTool(name = "index", description = "Indexes the given paths")
public String index(McpSyncNotifier notifier, @McpToolParam(description = "paths") List<String> paths) {
    for (int i = 0; i < paths.size(); i++) {
        notifier.progress(i + 1, (double) paths.size(), paths.get(i));
        index(paths.get(i));
    }
    return "Indexed " + paths.size() + " paths";
}
```

::: info
形式はリクエストではなくシグネチャによって固定されます。`McpSyncResponse.streaming` を返す SDK ハンドラーと同様に、Notifier を宣言したメソッドはすべての呼び出しで `text/event-stream` 経由で応答します。
進捗通知は、リクエストの `_meta` に `progressToken` が含まれていた場合にのみ配信されます。`McpModernRequestContext.progressToken()` でそれが含まれていたかどうかを確認できます。含まれていない場合、ストリームには結果のみが含まれます。
メソッドが進捗を報告する場合にのみ Notifier を宣言してください。
:::

### マルチラウンドトリップリクエスト {#_multi_round_trip_requests}

クライアントに入力を求めるには、ツール、リソース、またはプロンプトメソッドから `InputRequiredResult` を返します。
クライアントは回答を伴って呼び出しを再試行し、コンテキストは `inputResponses()` および `inputResponse(key, type)` を通じてその回答を公開します。後者はクライアントが回答する前の初回の呼び出しでは `null` を返します。
添付された `requestState` はサーバーによってシール（署名・暗号化）され、再試行時に検証されるため、改ざんすることはできません。

```java
@McpTool(name = "book", description = "Books a table")
public CallToolOutcome book(McpModernRequestContext ctx, @McpToolParam(description = "guests") int guests) {
    ElicitResult confirmation = ctx.inputResponse("confirm", ElicitResult.class);
    if (confirmation == null) {
        return InputRequiredResult.builder()
            .elicit("confirm", ElicitFormRequest.builder("Book a table for " + guests + "?",
                    Map.of("type", "object", "properties", Map.of("ok", Map.of("type", "boolean")))).build())
            .requestState("guests=" + guests)
            .build();
    }
    boolean booked = confirmation.action() == ElicitResult.Action.ACCEPT
            && Boolean.TRUE.equals(confirmation.content().get("ok"));
    return CallToolResult.builder().addContent(TextContent.builder(booked ? "Booked" : "Not booked").build()).build();
}
```

elicitation への回答は `ElicitResult` であるため、メソッドは処理を行う前にそのアクションを確認します。ユーザーが拒否またはキャンセルする可能性もあります。

生のフィールドのみを必要とするメソッドは、コンテキストの代わりにモダンなリクエスト型（`CallToolRequest`、`ReadResourceRequest`、または `GetPromptRequest`）を宣言できます。

### 必須のクライアント機能 {#_required_client_capabilities}

モダンクライアントはすべてのリクエストで自身の機能（capabilities）を宣言し、サーバーはリクエストが宣言している機能に関する入力のみを要求できます。
メソッドの動作に必須となる機能は、`@McpTool`、`@McpResource`、または `@McpPrompt` の `requiredCapabilities` で宣言します。

```java
@McpTool(name = "summarize", description = "Asks the client's model for a summary",
        requiredCapabilities = McpClientCapability.SAMPLING)
public CallToolOutcome summarize(McpModernRequestContext ctx) {
    ...
}
```

サーバーはメソッドが実行される前に属性をチェックし、いずれかの機能が不足しているリクエストに対しては、不足している機能をリストした JSON-RPC エラー `-32021 Missing required client capability` で応答します。
メソッドは実行されず、`McpSyncNotifier` を宣言しているメソッドであってもストリームは開きません。

必須ではない入力についてはエントリを記述する必要はありません。`supportsSampling()` など、`ctx.clientCapabilities()` で宣言されている場合にのみ要求し、そうでない場合はフォールバック処理を行ってください。

宣言されていない機能を要求する `InputRequiredResult` を返すメソッドには、実行後に `-32021` で応答します。
あるメソッドでこれが発生した初回には、属性の指定を推奨する警告が記録されます。
`requiredCapabilities` を宣言しているにもかかわらず `InputRequiredResult` を伝達できない型を返すメソッドは、起動時に警告とともに報告されます。
この属性は、ルート、サンプリング、ならびにフォームおよび URL の elicitation を対象としています。`experimental` や拡張機能に依存するメソッドは、SDK の `ClientCapabilities` を使用してプログラムで登録されます。
レガシーサーバーは、リソースのキャッシュヒントの場合と同様に、警告とともにこの属性を無視します。

### 非同期 API タイプ {#_the_asynchronous_api_type}

`spring.ai.mcp.server.type=ASYNC` は、アノテーション付きメソッド、リポジトリ、および `ToolCallback` アダプターをそのリアクティブ版に切り替えます。
メソッドは、モダンかレガシーかを問わず、同期モデルが受け入れる任意の戻り値の型の `Mono`、`CompletableFuture`、`CompletionStage`、または `Publisher` を返すことができます。

MCP リクエストの結果は 1 つであり、これがストリームのルールを定めます。
`Flux` を返すように宣言されたメソッドは起動時に拒否されます。代わりに、結果の `Mono`（例えば `Mono<List<String>>` や `Mono<CompleteResult>` など）を返してください。
`Publisher` または `Object` を返すように宣言されたメソッドは、返された値から解決されるため、いずれかの背後にある `Mono` は単一の値となり、複数の要素を発行するパブリッシャーは要素を失うのではなく呼び出しを失敗させます。
ツールはその失敗をエラー結果として報告し、リソース、プロンプト、または補完は `-32603` で応答します。

メソッドは SDK の `McpAsyncNotifier`（そのメソッドは `Mono<Void>` を返します）を宣言することで進捗をプッシュします。`McpSyncNotifier` と同様に、そのパラメーターが存在するだけでレスポンスがストリームになります。
リクエストコンテキストは同じ `McpModernRequestContext` です。

```java
@McpTool(name = "index", description = "Indexes the given paths")
public Mono<String> index(McpAsyncNotifier notifier, @McpToolParam(description = "paths") List<String> paths) {
    return Flux.range(0, paths.size())
        .concatMap(i -> notifier.progress(i + 1, (double) paths.size(), paths.get(i)).then(index(paths.get(i))))
        .then(Mono.just("Indexed " + paths.size() + " paths"));
}
```

非同期サーバー上でも、プレーンなブロッキングの戻り値の型が受け入れられます。
その場合、メソッドは `McpModernAsyncUtils.fromBlocking` を介して実行されます。リクエストがブロッキングで提供される場合（WebMVC トランスポート）は呼び出し元スレッドで、それ以外の場合は Reactor の `boundedElastic` スケジューラー上で実行されるため、WebFlux のイベントループがブロックされることはありません。
`ToolCallback` Bean も同様にラップされます。
一方、同期サーバーは、非同期の戻り値の型（`Mono`、`Flux`、その他の `Publisher`、または `CompletionStage`）を持つメソッドを警告とともにスキップします。
もう一方のプログラミングモデルの Notifier を宣言したメソッドも警告とともにスキップされ、そのコールバックが直接構築されている場合は拒否されます。

非同期サーバーは、非同期リポジトリ（`McpAsyncToolRepository`、`McpAsyncResourceRepository`、`McpAsyncPromptRepository`）から同じプリミティブを提供します。これらはデフォルトで `InMemoryAsyncToolRepository`、`InMemoryAsyncResourceRepository`、`InMemoryAsyncPromptRepository` によってバッキングされ、後述する `McpAsyncTool`、`AsyncResourceRegistration`、`AsyncResourceTemplateRegistration`、`McpAsyncPrompt` のリスト Bean によってデータが供給されます。
`type` プロパティはこれらのデフォルトを選択するだけです。どちらのフレーバーのリポジトリ Bean も両方のタイプで提供されるため、`type=SYNC` アプリケーションでも非ブロッキングリポジトリから 1 つのプリミティブを提供できます。
同じプリミティブに対して同期リポジトリ Bean と非同期リポジトリ Bean の両方が存在する場合、起動時にアプリケーションは失敗します。
リポジトリは自身のフレーバーのリスト Bean のみを読み取ります。インメモリリポジトリがプリミティブを提供する際、もう一方のタイプのリスト Bean（例えば `type=ASYNC` 上の `List<McpSyncTool>` など）が存在すると、起動時にアプリケーションは失敗します。
別フレーバーのアプリケーション定義リポジトリが共存する場合（例えば、`type=ASYNC` 上でアノテーション付きメソッドと `McpSyncToolRepository` Bean が共存する場合など）、そのようなリポジトリは意図的に独自のカタログを提供している可能性があるため、サーバーは起動して警告をログに出力します。

::: info
トランスポートは両方のタイプで共通です。
WebFlux トランスポートは `type=ASYNC` ではエンドツーエンドで非ブロッキングです。WebMVC トランスポートは、同期ハンドラーと同様にコンテナスレッドでサブスクライブして結果を待機するため、そこでは `McpRequestContext.isBlocking()` が `true` になります。
:::

### ランタイムの変更とサブスクリプション {#_runtime_changes_and_subscriptions}

各プリミティブは、SDK のリポジトリ Bean（`McpSyncToolRepository`、`McpSyncResourceRepository`、`McpSyncPromptRepository`）によって提供されます。
リポジトリは定義を一覧表示し、定義をそのハンドラーと共に見つけ出します。`McpSyncTool`、`McpSyncPrompt`、`McpSyncResource` は定義とハンドラーの SDK のペアであり、サーバーはリクエストを検証してハンドラー自体にディスパッチします。
そのタイプの Bean を独自に定義しない限り、自動構成によってプリミティブごとにインメモリリポジトリ（`InMemorySyncToolRepository`、`InMemorySyncResourceRepository`、`InMemorySyncPromptRepository`）と、`subscriptions/listen` をバッキングする `McpChangeFeed` が登録されます。
ランタイム時にプリミティブを追加または削除するには、インメモリリポジトリをインジェクションします。対応するリスト変更通知が、リッスンしているクライアントにブロードキャストされます。
リソースの変更をサブスクライバーに通知するには、`InMemorySyncResourceRepository.resourceUpdated(uri)` を呼び出します。
`type=ASYNC` では、インメモリリポジトリは `InMemoryAsyncToolRepository`、`InMemoryAsyncResourceRepository`、`InMemoryAsyncPromptRepository` となり、同じ `add`、`remove`、`resourceUpdated(uri)` メソッドを持ちます。

#### プリミティブのリスト Bean {#_the_primitive_list_beans}

アノテーション付きメソッドと `ToolCallback` Bean は、直接サーバーに届くわけではありません。
自動構成によって SDK プリミティブ型のリスト Bean として公開され、それらのリストからインメモリリポジトリが構築されます。
このリストは、スキャン側とリポジトリ側の間の規約となります。独自に定義したリポジトリは、[呼び出し元ごとのフィルタリング](#_filtering_per_caller)のラッパーのように同じリストに基づいて構築でき、独自に定義したリスト Bean はインメモリリポジトリにマージされます。

| Bean タイプ | 生成元 | 使用先 |
| --- | --- | --- |
| `List<McpSyncTool>` | `@McpTool` メソッド（Bean `modernTools`）、`ToolCallback` および `ToolCallbackProvider` Bean（Bean `modernSyncTools`） | `InMemorySyncToolRepository` |
| `List<SyncResourceRegistration>` | プレーンな URI を持つ `@McpResource` メソッド（Bean `modernResources`） | `InMemorySyncResourceRepository` |
| `List<SyncResourceTemplateRegistration>` | URI テンプレートを持つ `@McpResource` メソッド（Bean `modernResourceTemplates`） | `InMemorySyncResourceRepository` |
| `List<McpSyncPrompt>` | `@McpPrompt` メソッド（Bean `modernPrompts`） | `InMemorySyncPromptRepository` |

`SyncResourceRegistration` および `SyncResourceTemplateRegistration` は、リソースまたはテンプレートの定義を、独自の定義を持たないその `McpSyncResource` とペアにします。
`type=ASYNC` では、規約は非同期の対となる型でも同一です。`List<McpAsyncTool>`（Bean `modernAsyncTools` および `modernAsyncToolCallbacks`）、`List<AsyncResourceRegistration>`（`modernAsyncResources`）、`List<AsyncResourceTemplateRegistration>`（`modernAsyncResourceTemplates`）、`List<McpAsyncPrompt>`（`modernAsyncPrompts`）となり、`InMemoryAsync*Repository` Bean によって消費されます。
各リストタイプの Bean は複数存在することがあるため、以下の例のように `ObjectProvider<List<McpSyncTool>>` としてインジェクションしてフラット化します。

```java
@Autowired InMemorySyncToolRepository tools;

void addLater() {
    tools.add(McpSyncTool.of(
        Tool.builder("late", Map.of("type", "object")).description("Added at runtime").build(),
        (ctx, request) -> McpSyncResponse.result(
            CallToolResult.builder().addContent(TextContent.builder("late").build()).build())));
}
```

#### 補完 {#_completions}

補完には独自のリスト Bean もリポジトリもありません。
補完ハンドラーは、それが補完するプロンプトまたはリソーステンプレートとともに受け渡され、プロンプトおよびリソースリポジトリはそこから `completion/complete` を提供します。
各 `@McpComplete` メソッドは、指定された `@McpPrompt` メソッドまたは `@McpResource` テンプレートに関連付けられ、該当するものがない場合、アプリケーションの起動に失敗します。静的リソースには変数がないため、その URI を指定しても失敗します。
プロンプトまたはテンプレートメソッドがスキップされた補完（例えば、`type=SYNC` における非同期の戻り値の型を持つメソッドなど）も、警告とともにスキップされます。
1 つのメソッドがプロンプトまたはテンプレートのすべての引数を補完し、引数は `CompleteRequest.argument().name()` から読み取られます。

コードで定義されたプロンプトまたはテンプレートは、`McpSyncPrompt` または `SyncResourceTemplateRegistration`（およびそれらの非同期版）の `withCompletionHandler` を通じてそのハンドラーを受け取ります。

```java
@Bean
List<SyncResourceTemplateRegistration> cityResources() {
    return List.of(SyncResourceTemplateRegistration
        .of(ResourceTemplate.builder("weather://{city}", "weather").build(), this::readWeather)
        .withCompletionHandler((ctx, request) -> CompleteResult.of(
            new CompleteResult.Completion(cities.startingWith(request.argument().value())))));
}
```

サーバーは、認識しないプロンプトやテンプレート、およびプロンプトやテンプレートが宣言していない引数に対しては `-32602` で応答し、ハンドラーのないプロンプトやテンプレートに対しては値を返しません。
`spring.ai.mcp.server.capabilities.completion=false` は、インメモリのプロンプトおよびリソースリポジトリを `completionSupported(false)` で構築します。その場合、サーバーは `completions` をアドバタイズせず、`completion/complete` にも応答しません。

::: info
Spring AI 2.1.0-RC2 のように補完を登録するアプリケーションについては、[アップグレードノート](../../upgrade-notes.md#upgrading-modern-mcp-completions)を参照してください。
:::

#### 呼び出し元ごとのフィルタリング {#_filtering_per_caller}

アノテーション付きカタログを損なうことなく、呼び出し元ごとに異なるサブセットを表示するには、自動構成が使用するのと同じリスト Bean からインメモリリポジトリを構築してラップする、独自のリポジトリ Bean を定義します。
`McpSyncToolRepository` Bean が存在するため、自動構成されたインメモリリポジトリは適用を控えます（back off）。
`list` をフィルタリングし、`find` から `null` を返すラッパーは、プリミティブを完全に隠蔽します。リストには表示されず、それに対する call、read、または get は、存在しないプリミティブと同様に `Unknown tool`、`Unknown resource`、または `Unknown prompt`（`-32602`）で応答します。
ラッパーが `McpRequestContext` を介して受け取るトランスポートコンテキストは、`McpTransportContextExtractor<ServerRequest>` Bean が設定しない限り空です（[サーバーとトランスポートのカスタマイズ](#_customizing_the_server_and_the_transport)を参照）。
以下の例では `McpTransportContexts.header(ctx, name)` を介して `X-Role` を読み取るため、そのヘッダーをコピーするエクストラクターが必要です。

```java
@Bean
McpTransportContextExtractor<ServerRequest> roleHeaderExtractor() {
    return request -> McpTransportContexts.fromHeaders(List.of("X-Role"), request.headers().asHttpHeaders()::get);
}
```

ヘッダーの信頼性は、それを設定するものと同等でしかありません。クライアントは任意の `X-Role` を送信できるため、このようなフィルターは、呼び出し元を認証した後にヘッダーを上書きするゲートウェイやセキュリティフィルターの背後に配置する必要があります。

```java
@Bean
McpSyncToolRepository toolRepository(ObjectProvider<List<McpSyncTool>> tools, McpChangeFeed changes) {
    McpSyncToolRepository inMemory = InMemorySyncToolRepository.builder()
        .tools(tools.stream().flatMap(List::stream).toList())
        .changeBroadcaster(changes)
        .build();
    return new McpSyncToolRepository() {

        @Override
        public ToolsPage list(McpRequestContext ctx, String cursor) {
            ToolsPage page = inMemory.list(ctx, cursor);
            List<Tool> allowed = page.tools().stream().filter(tool -> allowed(ctx, tool)).toList();
            return new ToolsPage(allowed, page.nextCursor(), page.ttlMs(), CacheScope.PRIVATE);
        }

        @Override
        public McpSyncTool find(McpRequestContext ctx, String name) {
            McpSyncTool tool = inMemory.find(ctx, name);
            return tool != null && allowed(ctx, tool.definition()) ? tool : null;
        }

        private boolean allowed(McpRequestContext ctx, Tool tool) {
            return "admin".equals(McpTransportContexts.header(ctx, "x-role")) || !tool.name().startsWith("admin_");
        }
    };
}
```

`ObjectProvider` はすべての `List<McpSyncTool>` Bean を収集するため、ラッパーはアノテーション付きツールと `ToolCallback` の両方を同様に処理します。
呼び出し元に依存するリストは、上記のように `cacheScope: private` を付けて返す必要があります。これにより、共有キャッシュがある呼び出し元のビューを別の呼び出し元に提供してしまうのを防ぐことができます。
リポジトリがページネーションを行った後にページをフィルタリングするラッパーは、短いページを返す可能性があります。ページネーションの前にフィルタリングするか、すべてが 1 ページで提供されるように `spring.ai.mcp.server.modern.page-size` を未設定のままにしてください。
`subscriptions/listen` でのリソースサブスクリプションは、リポジトリに問い合わせることなく SDK によって照合されるため、隠蔽されたリソースの更新通知であっても、その URI をサブスクライブしたクライアントには届いてしまいます。
これらも呼び出し元ごとに制限するには、`McpServerCustomizer<McpServer.Builder>` で `restrictSubscriptions(…)` を使用して `SubscriptionRestriction` を設定します。

::: warning
`supportsCompletion()` およびリソースリポジトリの `findTemplate` は SDK インターフェースのデフォルトメソッドであるため、プロンプトまたはリソースのラッパーはそれらを委任する必要があります。そうしないと、補完が暗黙的にオフになります。
その見返りとして、ラッパーが `find` から隠蔽したプロンプト、または `findTemplate` から隠蔽したテンプレートは、補完からも隠蔽されます。
:::

#### カスタムリポジトリ {#_custom_repositories}

プリミティブを独自のストア（データベース、リモートカタログ、ツールゲートウェイ）でバッキングするには、SDK のリポジトリインターフェースを実装し、それを Bean として定義します。
インターフェースには `list` と `find` の 2 つのメソッドがあります。リソースリポジトリには `listTemplates` と `supportsSubscribe` が追加され、`find(ctx, uri)` はリストされたリソースとテンプレートの一致の両方を提供します。
プロンプトおよびリソースリポジトリは、`supportsCompletion()` が `true` を返す場合にのみ `completion/complete` を提供します。
プロンプトの補完ハンドラーは `find` が返す `McpSyncPrompt` から取得され、リソーステンプレートの補完ハンドラーは `findTemplate(ctx, uriTemplate)` が返す `McpSyncResourceTemplate` から取得されます。
`supportsCompletion()` と `findTemplate` は補完をオフのままにするデフォルトメソッドであるため、プロンプトを補完するプロンプトリポジトリは `supportsCompletion()` をオーバーライドし、テンプレートを補完するリソースリポジトリは両方をオーバーライドします。
そのプリミティブのインメモリリポジトリは適用を控え、プリミティブリストはそのリポジトリのために収集されなくなるため、独自のリポジトリが唯一の信頼できる情報源（single source of truth）になります。
他のプリミティブのリポジトリには影響しません。
`null` のままにされたページのリスト `ttlMs` および `cacheScope` は、`spring.ai.mcp.server.modern.list-ttl` および `list-cache-scope` から取得されます。

```java
@Component
public class CatalogToolRepository implements McpSyncToolRepository {

    private final ToolCatalog catalog;

    public CatalogToolRepository(ToolCatalog catalog) {
        this.catalog = catalog;
    }

    @Override
    public ToolsPage list(McpRequestContext ctx, String cursor) {
        ToolCatalog.Page page = catalog.page(tenant(ctx), cursor, 100);
        return new ToolsPage(page.tools(), page.nextCursor(), null, CacheScope.PRIVATE);
    }

    @Override
    public McpSyncTool find(McpRequestContext ctx, String name) {
        ToolCatalog.Entry entry = catalog.find(tenant(ctx), name);   // 定義 + ハンドラー（呼び出し時）
        return entry != null ? McpSyncTool.of(entry.tool(), entry::call) : null;
    }

    private String tenant(McpRequestContext ctx) {
        return McpTransportContexts.header(ctx, "x-tenant");
    }
}
```

`McpSyncTool` または `McpSyncPrompt` は、プログラム上で `requiredCapabilities` 属性と同等である `of(definition, requiredCapabilities, handler)` を使用して、動作に必須のクライアント機能を宣言することもできます。サーバーは、それらを宣言しなかったクライアントに対して、ハンドラーが実行される前に `-32021` で応答します。
`McpSyncResource` は `of(requiredCapabilities, handler)` でそれらを受け取り、`SyncResourceRegistration.of(resource, requiredCapabilities, handler)` および `SyncResourceTemplateRegistration.of(…)` も登録されたリソースに対して同様の処理を行います。
非同期 SDK インターフェース（`McpAsyncToolRepository`、`McpAsyncResourceRepository`、`McpAsyncPromptRepository`）のいずれかを実装するリポジトリも、どちらの `type` でも同様に提供されます。その `list` と `find` は `Mono` を返し、空の `find` は「未検出」を意味します。

### サーバーとトランスポートのカスタマイズ {#_customizing_the_server_and_the_transport}

- `McpServer.Builder` は、サーバーが構築される前に `McpServerCustomizer<McpServer.Builder>` を使用してカスタマイズできます。
  拡張機能を追加したり、リクエスト状態のコーデック（request state codec）を置き換えたりするために使用します。
- トランスポートビルダーは、`McpServerCustomizer<WebMvcModernServerTransport.Builder>` および `McpServerCustomizer<WebFluxMcpTransport.Builder>` を使用してカスタマイズできます。
- 一致するすべてのカスタマイザー Bean が適用され、`@Order` または `Ordered` で順序付けされます。
- `RequestStateCodec` Bean は、プロパティから構成された HMAC コーデックを置き換えます。
- HTTP トランスポートは、デフォルトで SDK の `DefaultServerTransportSecurityValidator` を使用してすべてのリクエストのヘッダーを検証します。これは Origin を許可しないため、ブラウザページからのリクエストなど、`Origin` ヘッダーを含むすべてのリクエストに対して `403` で応答します。
  `ServerHttpHeaderValidator` Bean はこれを置き換えます。例えば、許可された Origin とホストを使用して構築された `DefaultServerTransportSecurityValidator` や、チェックをオフにする `ServerHttpHeaderValidator.NOOP` などです。
- ハンドラー、リポジトリ、および `ToolCallback` が参照する `McpTransportContext` は、デフォルトでは空です。アプリケーションが配置しない限り、リクエストヘッダー、Cookie、またはクレデンシャルは渡されません。
  `McpTransportContextExtractor<ServerRequest>` Bean は、受信リクエストからコンテキストを導出します。`McpTransportContexts.fromHeaders(names, request.headers().asHttpHeaders()::get)` は、指定された名前のヘッダーを `McpTransportContexts.HEADERS` の下にコピーし、`McpTransportContexts.header(ctx, name)` がそれらを読み取ります。
  WebMVC では、エクストラクターは呼び出し元を一度だけ解決する場所でもあります。例えば `ServerRequest.principal()` から解決し、生のヘッダーの代わりにプリンシパルを保存します。
  WebFlux ではエクストラクターはイベントループ上で実行され、`ServerRequest.principal()` は `Mono` を返すため、ブロックすることなくそこでプリンシパルを解決することはできません。
  シールされた `requestState` をそのプリンシパルにもバインドするには、`HmacRequestStateCodec.builder().principalExtractor(…)` で構築された `RequestStateCodec` Bean を定義します。自動構成されたコーデックは、状態をメソッドとプリミティブにのみバインドします。
- トランスポートはプレーンな `WebMvcModernServerTransport` および `WebFluxMcpTransport` Bean であり、より詳細な制御が必要な場合は `McpRequestManager` から手動で構築できます。

## 移行に関する注意事項 {#_migration_notes}

セッションベースのサーバーと比較して:

- `ctx.elicit(…)`, `ctx.sample(…)`, `ctx.roots()`, `ctx.ping()` に直接対応するものはありません。
  elicitation、サンプリング、ルートはマルチラウンドトリップリクエストになります。`ping` は廃止されました。
- ロギングは非推奨となり、リクエスト単位になりました。クライアントはリクエストの `_meta` の `io.modelcontextprotocol/logLevel` キーでオプトインし、これは `McpModernRequestContext.requestMeta()` で公開されます。
  Notifier を宣言したメソッドは、そのリクエストのストリーム上で `notifier.notify(McpSchema.METHOD_NOTIFICATION_MESSAGE, new McpSchema.LoggingMessageParams(…))` を使用してログメッセージを送信できます。
- 進捗状況にはストリーミングレスポンスが必要であり、メソッドは `McpSyncNotifier`（`type=ASYNC` では `McpAsyncNotifier`）を宣言することでこれにオプトインします。`McpModernRequestContext` はリクエストデータのみを伝達します。
- `type=ASYNC` がサポートされています。リアクティブメソッドは `Mono` を返し、ブロッキングメソッドはイベントループ外に移動されます。[非同期 API タイプ](#_the_asynchronous_api_type)を参照してください。
- クライアントは、ボディと一致する `Mcp-Method`、`MCP-Protocol-Version`、および `tools/call`、`prompts/get`、`resources/read` 用の `Mcp-Name` ヘッダーを送信する必要があります。
  一致しないリクエストは、JSON-RPC エラー `-32020` で拒否されます。
- `initialize` は `server/discover` に置き換えられます。そのキャッシュヒントとリストのキャッシュヒントは、前述のプロパティによって制御されます。