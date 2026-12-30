# MCP 2026-07-28 ("Modern") サーバー

MCP サーバー Boot スターターは、[2026-07-28 MCP 仕様リビジョン](https://modelcontextprotocol.io/specification/2026-07-28)を実装したサーバーを介して、ツール、リソース、プロンプト、補完を公開できます。
このリビジョンは、プロトコルを再設計したものです。

- **ステートレス**です。
  初期化ハンドシェイクやセッションは存在しません。
  すべてのリクエストは、その `_meta` ブロック内でプロトコルバージョンとクライアント機能（capabilities）を伝達し、クライアントは `server/discover` を介してサーバーが提供する機能を把握します。
- **POST のみ**です。
  リクエストに対しては、JSON ドキュメントで応答するか、ハンドラーが結果を返す前に進捗通知をプッシュする場合は短命な `text/event-stream` で応答します。
- サーバー主導の入力（elicitation、sampling、roots）は**マルチラウンドトリップリクエスト**（MRTR: multi round-trip request）となります。
  ハンドラーは `InputRequiredResult` で応答し、クライアントは収集した `inputResponses` とサーバーが封印（seal）した `requestState` を使用して同じ呼び出しを再試行します。
- リスト変更通知およびリソース更新通知は、専用の `subscriptions/listen` ストリームを介して配信されます。
- Ping、ならびに呼び出し中の elicitation や sampling は存在しなくなりました。
- ロギングは非推奨となり、リクエスト単位になりました。サーバーは、クライアントがログを要求したリクエストのストリーム上でのみログメッセージを送信できます。詳細は [移行に関する注意事項](#_migration_notes) を参照してください。

Modern サーバーは `spring.ai.mcp.server.protocol=MODERN` で選択され、WebMVC、WebFlux、STDIO で利用可能です。
他のプロトコルで使用しているものと同じアノテーション付き Bean および `ToolCallback` をそのまま使用して提供されます。

::: info
Modern サーバーには MCP Java SDK `2.2.0` 系列以降が必要です。
両方の API タイプがサポートされています。`spring.ai.mcp.server.type=SYNC`（デフォルト）はブロッキングハンドラーメソッドを提供し、`type=ASYNC` はリアクティブハンドラーメソッドを提供します。詳細は [非同期 API タイプ](#_the_asynchronous_api_type) を参照してください。
:::

## WebMVC サーバー {#_webmvc_server}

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

## WebFlux サーバー {#_webflux_server}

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

## STDIO サーバー {#_stdio_server}

```yaml
spring:
  ai:
    mcp:
      server:
        protocol: MODERN
        stdio: true
```

サーバーは、アプリケーションの標準入力が開いている間リクエストを処理します。
入力が終了したとき（クライアントが接続を閉じるか終了したとき）、サーバーはリクエストの処理を停止し、Web サーバーや `spring.main.keep-alive=true` など、他に実行を維持するものがない限りアプリケーションは終了します。

## 設定プロパティ {#_configuration_properties}

共通プロパティ（`spring.ai.mcp.server.name`、`version`、`instructions`、`type`、`capabilities.**`、`tool-callback-converter`、`tool-response-mime-type`）および MCP アノテーションスキャナープロパティは、他のプロトコルと同様に適用されます。
`spring.ai.mcp.server.type` はプログラミングモデルを選択します。`SYNC`（デフォルト）は `McpSync**` プリミティブおよびインメモリリポジトリを登録し、`ASYNC` はそれらの対となる `McpAsync*` を登録します。

`spring.ai.mcp.server.tool-callback-converter=false` は、`ToolCallback` Bean が MCP ツールとして公開されるのを停止します。
これは、アノテーションスキャナープロパティ `spring.ai.mcp.server.annotation-scanner.enabled` によって制御される `@McpTool`、`@McpResource`、`@McpPrompt`、`@McpComplete` メソッドには影響しません。
`spring.ai.mcp.server.expose-mcp-client-tools=true` は、アプリケーションの MCP クライアントのツールを再公開します。Modern クライアント接続については、まず[再公開されたツールに関する警告](../client/modern.md#mcp-modern-re-exposed-tools)を参照してください。
以下のプロパティは Modern サーバー専用です。
`mcp-endpoint`、`keep-alive-interval`、`max-request-size` は WebMVC および WebFlux トランスポートにのみ適用され、STDIO には適用されません。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `spring.ai.mcp.server.modern.mcp-endpoint` | サーバーがリッスンする HTTP エンドポイント（POST のみ）。 | `/mcp` |
| `spring.ai.mcp.server.modern.supported-versions` | `_meta` で受け入れられ、`server/discover` によってアドバタイズされるプロトコルバージョン。 | `2026-07-28` |
| `spring.ai.mcp.server.modern.discover-ttl` | クライアントが `server/discover` の結果をキャッシュできる期間。ゼロを指定するとキャッシュが無効になります。 | `0` |
| `spring.ai.mcp.server.modern.discover-cache-scope` | キャッシュされた `server/discover` の結果を誰が再利用できるか: `PRIVATE` または `PUBLIC`。 | `PRIVATE` |
| `spring.ai.mcp.server.modern.list-ttl` | クライアントが `tools/list`、`prompts/list`、`resources/list`、`resources/templates/list` の結果をキャッシュできる期間。 | `0` |
| `spring.ai.mcp.server.modern.list-cache-scope` | キャッシュされたリストの結果を誰が再利用できるか。 | `PRIVATE` |
| `spring.ai.mcp.server.modern.page-size` | インメモリリポジトリによって提供されるリストページあたりの最大エントリ数。未設定の場合はすべてを 1 ページで返します。 | 未設定 |
| `spring.ai.mcp.server.modern.keep-alive-interval` | ストリーミングレスポンスでの keep-alive コメントの間隔。ゼロを指定すると keep-alive が無効になります。 | `30s` |
| `spring.ai.mcp.server.modern.max-request-size` | 受け入れ可能な最大リクエストボディサイズ。 | `16MB` |
| `spring.ai.mcp.server.modern.request-state-secret` | マルチラウンドトリップの `requestState` を封印するために使用されるシークレット（32 バイト以上）。ロードバランサー配下のすべてのインスタンスに同じ値を設定してください。未設定の場合、インスタンスごとのランダムなキーが使用されるため、再試行リクエストが同じインスタンスに到達する必要があります。 | - |
| `spring.ai.mcp.server.modern.request-state-ttl` | 封印された `requestState` が有効な期間。 | `10m`（SDK のデフォルト値） |
| `spring.ai.mcp.server.modern.subscriptions` | `subscriptions/listen` を提供するかどうか。 | `true` |
| `spring.ai.mcp.server.modern.resource-subscribe` | サーバーがリソースごとのサブスクリプション（`resources.subscribe`）をアドバタイズするかどうか。 | `false` |

## プログラミングモデル {#_programming_model}

### ツール、リソース、プロンプト、補完 {#_tools_resources_prompts_and_completions}

`@McpTool`、`@McpResource`、`@McpPrompt`、`@McpComplete` メソッドを持つ Bean、ならびに `ToolCallback` および `ToolCallbackProvider` Bean は、ステートレスサーバー上とまったく同じように公開されます。
メソッドはその戻り値の型を保持します。
レガシーな `McpSchema` クラスで型付けされた結果は、送信時に Modern スキーマに変換されるため、1 組の Bean で両方のサーバー世代に対応できます。

この変換は互換性のための下限であり、上限ではありません。
各プリミティブは Modern な型も直接受け入れ、それらは変更されることなくそのまま渡されます。

| プリミティブ | Modern パラメーター | Modern 戻り値の型 |
| --- | --- | --- |
| `@McpTool` | `McpModernRequestContext`, `McpRequestContext`, `McpSyncNotifier`, `CallToolRequest` | `CallToolOutcome` (`CallToolResult` または `InputRequiredResult`) |
| `@McpResource` | `McpModernRequestContext`, `McpRequestContext`, `McpSyncNotifier`, `ReadResourceRequest` | `ReadResourceOutcome` (`ttlMs` と `cacheScope` を持つ `ReadResourceResult`、または `InputRequiredResult`) |
| `@McpPrompt` | `McpModernRequestContext`, `McpRequestContext`, `McpSyncNotifier`, `GetPromptRequest` | `GetPromptOutcome` (`GetPromptResult` または `InputRequiredResult`) |
| `@McpComplete` | `McpModernRequestContext`, `McpRequestContext`, `CompleteRequest` | `CompleteResult` |

`type=ASYNC` では、Notifier は `McpAsyncNotifier` となり、すべての戻り値の型を `Mono` でラップできます。詳細は [非同期 API タイプ](#_the_asynchronous_api_type) を参照してください。

レガシーに対応する機能が存在しない機能（任意のプリミティブでのマルチラウンドトリップリクエストや、リソース読み取りでのレスポンス単位のキャッシュヒントなど）を使用する場合は、Modern な型を使用してください。

キャッシュヒントが静的であるリソースの場合は、代わりにアノテーションで設定します。
`ttlMs`（デフォルトは `0`、キャッシュ不可）と `cacheScope`（デフォルトは `PRIVATE`）は、コールバックが変換するすべてのレガシー戻り値に適用されます。
Modern な `ReadResourceResult` を返すメソッドは、自身で構築したヒントを保持します。
レガシーサーバーでは、これらの属性は無視され、起動時に警告が出力されます。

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

セッションベースのサーバーの双方向パラメーター（`McpSyncServerExchange`、`McpSyncRequestContext`）は、コールバックするためのセッションが存在しないため使用できません。
これらを宣言するメソッドはスキップされ、警告が出力されます。

### リクエストコンテキスト {#_request_context}

ツール、リソース、プロンプト、補完メソッドは、`McpModernRequestContext` パラメーターを宣言できます。
これにより、プロトコルバージョン、クライアントの機能と情報、リクエストの `_meta`、進行状況トークン（progress token）、トランスポートコンテキスト、マルチラウンドトリップのフィールドへのアクセスが可能になります。
その中でブロッキングするものは何もないため、同じ型で同期メソッドと非同期メソッドの両方に対応できます。同期メソッドでは代わりにそのエイリアスである `McpModernSyncRequestContext` を宣言することもできます。
コンテキストを宣言してもレスポンスの形式は変わりません。メソッドは引き続き通常の JSON 結果で応答します。

### 進捗状況とストリーミングレスポンス {#_progress_and_streaming_responses}

Modern プロトコルでは、ハンドラーがレスポンスの形式（単一の結果、または結果で終了する通知のストリーム）を選択し、サーバーが一方を他方に変換することはありません。
アノテーション付きメソッドも、そのシグネチャを通じて同じ選択を行います。SDK の `McpSyncNotifier` パラメーターを宣言するツール、リソース、またはプロンプトメソッドは、ストリーミングレスポンス（`text/event-stream`）として提供され、プッシュされた通知は結果の前にクライアントに到達します。
そのパラメーターを持たないメソッドは、他に何を宣言していても通常の結果となります。
補完メソッドは常に通常の結果であり、Notifier を宣言することはできません。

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
形式はリクエストではなくシグネチャによって固定されます。Notifier を宣言するメソッドは、`McpSyncResponse.streaming` を返す SDK ハンドラーと同様に、すべての呼び出しで `text/event-stream` を介して応答します。
進捗通知は、リクエストの `_meta` に `progressToken` が含まれていた場合にのみ配信されます。`McpModernRequestContext.progressToken()` でそれが含まれていたかどうかがわかり、トークンがない場合、ストリームは結果のみを伝達します。
Notifier は、メソッドが進捗を報告する場所にのみ宣言してください。
:::

### マルチラウンドトリップリクエスト {#_multi_round_trip_requests}

クライアントに入力を求めるには、ツール、リソース、またはプロンプトメソッドから `InputRequiredResult` を返します。
クライアントは回答を付けて呼び出しを再試行します。この回答は、コンテキストの `inputResponses()` および `inputResponse(key, type)` を介して公開されます。後者は、クライアントが回答する前の初回の呼び出しでは `null` を返します。
添付した `requestState` はサーバーによって封印され、再試行時に検証されるため、改ざんすることはできません。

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

Elicitation に対する回答は `ElicitResult` であるため、メソッドはアクションを実行する前にそのアクションを確認します（ユーザーが拒否またはキャンセルした可能性もあります）。

RAW フィールドのみを必要とするメソッドは、コンテキストの代わりに Modern なリクエスト型（`CallToolRequest`、`ReadResourceRequest`、または `GetPromptRequest`）を宣言できます。

### 必須のクライアント機能 {#_required_client_capabilities}

Modern クライアントはすべてのリクエストで自身の機能（capabilities）を宣言し、サーバーはリクエストが宣言している機能の入力のみを要求できます。
メソッドが動作するために不可欠な機能は、`@McpTool`、`@McpResource`、または `@McpPrompt` の `requiredCapabilities` に宣言します。

```java
@McpTool(name = "summarize", description = "Asks the client's model for a summary",
        requiredCapabilities = McpClientCapability.SAMPLING)
public CallToolOutcome summarize(McpModernRequestContext ctx) {
    ...
}
```

サーバーはメソッドが実行される前に属性をチェックし、いずれかの機能が不足しているリクエストには、不足している機能をリストした JSON-RPC エラー `-32021 Missing required client capability` で応答します。
メソッドは実行されず、`McpSyncNotifier` を宣言しているメソッドであってもストリームは開きません。

メソッドにとって必須ではない入力は登録する必要はありません。`ctx.clientCapabilities()` がその機能を宣言している場合（例えば `supportsSampling()` など）にのみ要求し、そうでない場合はフォールバックしてください。

宣言されていない機能を要求する `InputRequiredResult` を返すメソッドには、やはり `-32021` で応答しますが、これはメソッドが実行された後にのみ行われます。
メソッドでこれが初めて発生した際には、属性の使用を推奨する警告が出力されます。
`requiredCapabilities` を宣言しているにもかかわらず `InputRequiredResult` を伝達できない型を返すメソッドは、起動時に警告が報告されます。
この属性は roots、sampling、form および URL elicitation を対象としています。`experimental` や拡張機能に依存するメソッドは、SDK の `ClientCapabilities` を使用してプログラムで登録します。
レガシーサーバーは、リソースキャッシュヒントと同様に、この属性を無視して警告を出力します。

### 非同期 API タイプ {#_the_asynchronous_api_type}

`spring.ai.mcp.server.type=ASYNC` は、アノテーション付きメソッド、リポジトリ、および `ToolCallback` アダプターを、対となるリアクティブなものに切り替えます。
メソッドは、同期モデルが受け入れる任意の戻り値の型（Modern またはレガシー）の `Mono`、`CompletableFuture`、`CompletionStage`、または `Publisher` を返すことができます。

MCP リクエストの結果は 1 つであり、これがストリームのルールを決定します。
`Flux` を返すように宣言されたメソッドは起動時に拒否されます。代わりに、結果の `Mono`（例えば `Mono<List<String>>` や `Mono<CompleteResult>` など）を返してください。
`Publisher` または `Object` を返すように宣言されたメソッドは、返された値から解決されるため、いずれの背後にある `Mono` も単一の値として扱われ、複数の要素を発行するパブリッシャーは要素を失うのではなく呼び出しを失敗させます。
ツールは失敗をエラー結果として報告し、リソース、プロンプト、または補完は `-32603` で応答します。

メソッドは、メソッドが `Mono<Void>` を返す SDK の `McpAsyncNotifier` を宣言することによって進捗をプッシュします。`McpSyncNotifier` と同様に、そのパラメーター単体でレスポンスがストリームになります。
リクエストコンテキストは同じ `McpModernRequestContext` です。

```java
@McpTool(name = "index", description = "Indexes the given paths")
public Mono<String> index(McpAsyncNotifier notifier, @McpToolParam(description = "paths") List<String> paths) {
    return Flux.range(0, paths.size())
        .concatMap(i -> notifier.progress(i + 1, (double) paths.size(), paths.get(i)).then(index(paths.get(i))))
        .then(Mono.just("Indexed " + paths.size() + " paths"));
}
```

非同期サーバー上でも、通常のブロッキング戻り値の型が受け入れられます。
その場合、メソッドは `McpModernAsyncUtils.fromBlocking` を介して実行されます。リクエストがブロッキングで処理される場合（WebMVC トランスポート）は呼び出し元スレッド上で実行され、それ以外の場合は Reactor の `boundedElastic` スケジューラー上で実行されるため、WebFlux のイベントループがブロックされることはありません。
`ToolCallback` Bean も同様にラップされます。
一方、同期サーバーは、非同期の戻り値の型（`Mono`、`Flux`、その他の `Publisher`、または `CompletionStage`）を持つメソッドをスキップし、警告を出力します。
もう一方のプログラミングモデルの Notifier を宣言するメソッドも警告とともスキップされ、そのコールバックが直接構築される場合は拒否されます。

非同期サーバーは、非同期リポジトリ（`McpAsyncToolRepository`、`McpAsyncResourceRepository`、`McpAsyncPromptRepository`）から同じプリミティブを提供します。これらはデフォルトで `InMemoryAsyncToolRepository`、`InMemoryAsyncResourceRepository`、`InMemoryAsyncPromptRepository` によってバックされ、後述する `McpAsyncTool`、`AsyncResourceRegistration`、`AsyncResourceTemplateRegistration`、`McpAsyncPrompt` のリスト Bean から供給されます。
type プロパティはこれらのデフォルトを選択するだけです。どちらのフレーバーのリポジトリ Bean もどちらのタイプでも提供されるため、`type=SYNC` のアプリケーションでも非ブロッキングリポジトリから 1 つのプリミティブを提供できます。
同じプリミティブに対して同期リポジトリ Bean と非同期リポジトリ Bean の両方が存在する場合、起動時にアプリケーションが失敗します。
リポジトリは、自身のフレーバーのリスト Bean のみを読み取ります。
もう一方のタイプのリスト Bean（例えば `type=ASYNC` での `List<McpSyncTool>` など）は、インメモリリポジトリがそのプリミティブを提供する際に起動時エラーとなります。
もう一方のフレーバーのアプリケーション定義リポジトリ（例えば `McpSyncToolRepository` Bean と並んで `type=ASYNC` にあるアノテーション付きメソッドなど）が存在する場合、サーバーは起動して警告をログに出力します。そのようなリポジトリは意図して独自のカタログを提供する可能性があるためです。

::: info
トランスポートは両方のタイプで共通です。
WebFlux トランスポートは `type=ASYNC` ではエンドツーエンドで非ブロッキングです。WebMVC トランスポートは同期ハンドラーと同様にコンテナスレッドでサブスクライブして結果を待つため、そこでは `McpRequestContext.isBlocking()` が `true` になります。
:::

### ランタイムの変更とサブスクリプション {#_runtime_changes_and_subscriptions}

各プリミティブは、SDK のリポジトリ Bean（`McpSyncToolRepository`、`McpSyncResourceRepository`、`McpSyncPromptRepository`）によって提供されます。
リポジトリは定義を一覧表示し、定義をそのハンドラーとともに検索します。`McpSyncTool`、`McpSyncPrompt`、`McpSyncResource` は定義とハンドラーの SDK のペアであり、サーバーはリクエストを検証してハンドラー自体にディスパッチします。
そのタイプの Bean を自分で定義しない限り、自動設定によってプリミティブごとにインメモリリポジトリ（`InMemorySyncToolRepository`、`InMemorySyncResourceRepository`、`InMemorySyncPromptRepository`）と、`subscriptions/listen` をバックする `McpChangeFeed` が登録されます。
インメモリリポジトリをインジェクトして、実行時にプリミティブを追加または削除できます。対応するリスト変更通知がリッスンしているクライアントにブロードキャストされます。
リソースの変更をサブスクライバーに通知するには、`InMemorySyncResourceRepository.resourceUpdated(uri)` を呼び出します。
`type=ASYNC` では、インメモリリポジトリは `InMemoryAsyncToolRepository`、`InMemoryAsyncResourceRepository`、`InMemoryAsyncPromptRepository` となり、同様の `add`、`remove`、`resourceUpdated(uri)` メソッドを持ちます。

#### プリミティブリスト Bean {#_the_primitive_list_beans}

アノテーション付きメソッドおよび `ToolCallback` Bean は、サーバーに直接到達するわけではありません。
自動設定によって、これらは SDK プリミティブ型のリスト Bean として公開され、インメモリリポジトリはそれらのリストから構築されます。
これらのリストはスキャン側とリポジトリ側の間の規約となります。自身で定義するリポジトリは、[呼び出し元ごとのフィルタリング](#_filtering_per_caller) のラッパーのように同じリストに基づいて構築でき、自身で定義するリスト Bean はインメモリリポジトリにマージされます。

| Bean 型 | 生成元 | 使用先 |
| --- | --- | --- |
| `List<McpSyncTool>` | `@McpTool` メソッド（Bean `modernTools`）、`ToolCallback` および `ToolCallbackProvider` Bean（Bean `modernSyncTools`） | `InMemorySyncToolRepository` |
| `List<SyncResourceRegistration>` | 単純な URI を持つ `@McpResource` メソッド（Bean `modernResources`） | `InMemorySyncResourceRepository` |
| `List<SyncResourceTemplateRegistration>` | URI テンプレートを持つ `@McpResource` メソッド（Bean `modernResourceTemplates`） | `InMemorySyncResourceRepository` |
| `List<McpSyncPrompt>` | `@McpPrompt` メソッド（Bean `modernPrompts`） | `InMemorySyncPromptRepository` |

`SyncResourceRegistration` および `SyncResourceTemplateRegistration` は、リソースまたはテンプレートの定義を、独自の定義を持たない `McpSyncResource` とペアにします。
`type=ASYNC` でも、対となる非同期の型で規約は同じです。`List<McpAsyncTool>`（Bean `modernAsyncTools` および `modernAsyncToolCallbacks`）、`List<AsyncResourceRegistration>`（`modernAsyncResources`）、`List<AsyncResourceTemplateRegistration>`（`modernAsyncResourceTemplates`）、`List<McpAsyncPrompt>`（`modernAsyncPrompts`）があり、これらは `InMemoryAsync*Repository` Bean によって使用されます。
各リスト型の Bean は複数存在する場合があるため、以下の例のように `ObjectProvider<List<McpSyncTool>>` としてインジェクトし、フラット化してください。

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

補完（Completions）には独自のリスト Bean やリポジトリはありません。
補完ハンドラーは、それが補完するプロンプトまたはリソーステンプレートとともに移動し、プロンプトおよびリソースリポジトリはそこから `completion/complete` を提供します。
各 `@McpComplete` メソッドは、自身が指定する `@McpPrompt` メソッドまたは `@McpResource` テンプレートに関連付けられ、該当するものがない場合、アプリケーションは起動に失敗します。静的リソースには変数がないため、その URI を指定した場合も失敗します。
プロンプトやテンプレートのメソッドがスキップされた補完（例えば `type=SYNC` で非同期の戻り値の型を持つメソッドなど）も、警告とともスキップされます。
1 つのメソッドがそのプロンプトまたはテンプレートのすべての引数を補完し、`CompleteRequest.argument().name()` から引数を読み取ります。

コードで定義されたプロンプトまたはテンプレートは、`McpSyncPrompt` または `SyncResourceTemplateRegistration`（およびそれらの対となる非同期の型）上の `withCompletionHandler` を介してハンドラーを受け取ります。

```java
@Bean
List<SyncResourceTemplateRegistration> cityResources() {
    return List.of(SyncResourceTemplateRegistration
        .of(ResourceTemplate.builder("weather://{city}", "weather").build(), this::readWeather)
        .withCompletionHandler((ctx, request) -> CompleteResult.of(
            new CompleteResult.Completion(cities.startingWith(request.argument().value())))));
}
```

サーバーは、認識しないプロンプトまたはテンプレート、およびプロンプトまたはテンプレートが宣言していない引数に対しては `-32602` で応答し、ハンドラーのないプロンプトまたはテンプレートに対しては値を返しません。
`spring.ai.mcp.server.capabilities.completion=false` は、インメモリのプロンプトおよびリソースリポジトリを `completionSupported(false)` で構築します。その場合、サーバーは `completions` をアドバタイズせず、`completion/complete` にも応答しません。

::: info
Spring AI 2.1.0-RC2 のように補完を登録するアプリケーションについては、[アップグレードに関する注意事項](../../upgrading/spring-ai-2-1.md#upgrading-modern-mcp-completions) を参照してください。
:::

#### 呼び出し元ごとのフィルタリング {#_filtering_per_caller}

アノテーション付きのカタログを維持したまま、呼び出し元ごとに異なるサブセットを表示するには、自動設定が使用するのと同じリスト Bean からインメモリリポジトリを構築してラップする独自のリポジトリ Bean を定義します。
`McpSyncToolRepository` Bean が存在するため、自動設定されたインメモリリポジトリはバックオフ（登録を辞退）します。
`list` をフィルタリングし、`find` から `null` を返すラッパーは、プリミティブを完全に隠蔽します。リストには表示されず、それに対する call、read、または get は、存在しないプリミティブと同様に `Unknown tool`、`Unknown resource`、または `Unknown prompt`（`-32602`）で応答します。
ラッパーが `McpRequestContext` を介して受け取るトランスポートコンテキストは、`McpTransportContextExtractor<ServerRequest>` Bean が設定しない限り空です（[サーバーとトランスポートのカスタマイズ](#_customizing_the_server_and_the_transport) を参照）。
以下の例では、`McpTransportContexts.header(ctx, name)` を介して `X-Role` を読み取っているため、そのヘッダーをコピーするエクストラクタが必要です。

```java
@Bean
McpTransportContextExtractor<ServerRequest> roleHeaderExtractor() {
    return request -> McpTransportContexts.fromHeaders(List.of("X-Role"), request.headers().asHttpHeaders()::get);
}
```

ヘッダーの信頼性はそれを設定するものに依存します。クライアントは任意の `X-Role` を送信できるため、このようなフィルターは、呼び出し元を認証した後にヘッダーを上書きするゲートウェイやセキュリティフィルターの背後に配置する必要があります。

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

`ObjectProvider` はすべての `List<McpSyncTool>` Bean を収集するため、ラッパーはアノテーション付きツールと `ToolCallback` の両方を同様に提供します。
呼び出し元に依存するリストは、共有キャッシュがある呼び出し元のビューを別の呼び出し元に提供してしまわないように、上記のように `cacheScope: private` で返さなければなりません。
リポジトリがページネーションを行った後にページをフィルタリングするラッパーは、短いページを返す可能性があります。ページネーションの前にフィルタリングするか、すべてが 1 ページで提供されるように `spring.ai.mcp.server.modern.page-size` を未設定のままにしてください。
`subscriptions/listen` 上のリソースサブスクリプションはリポジトリを参照せずに SDK によって照合されるため、非表示のリソースの更新通知であっても、その URI をサブスクライブしたクライアントに届いてしまいます。
これらも呼び出し元ごとに絞り込むには、`McpServerCustomizer<McpServer.Builder>` で `restrictSubscriptions(…)` を使用して `SubscriptionRestriction` を設定します。

::: warning
`supportsCompletion()`、およびリソースリポジトリにおける `findTemplate` は SDK インターフェースのデフォルトメソッドであるため、プロンプトまたはリソースのラッパーはそれらを委譲（delegate）しなければならず、そうしないと暗黙的に補完が無効になります。
その代わり、ラッパーが `find` から隠蔽したプロンプトや、`findTemplate` から隠蔽したテンプレートは、補完からも隠蔽されます。
:::

#### カスタムリポジトリ {#_custom_repositories}

独自のストア（データベース、リモートカタログ、ツールゲートウェイ）でプリミティブをサポートするには、SDK リポジトリインターフェースを実装し、それを Bean として定義します。
インターフェースには `list` と `find` の 2 つのメソッドがあります。リソースリポジトリには `listTemplates` と `supportsSubscribe` が追加され、`find(ctx, uri)` はリストされたリソースとテンプレートの一致の両方に対応します。
プロンプトおよびリソースリポジトリは、`supportsCompletion()` が `true` を返す場合にのみ `completion/complete` を提供します。
プロンプトの補完ハンドラーは `find` が返す `McpSyncPrompt` から取得され、リソーステンプレートの補完ハンドラーは `findTemplate(ctx, uriTemplate)` が返す `McpSyncResourceTemplate` から取得されます。
`supportsCompletion()` および `findTemplate` は補完を無効のままにするデフォルトメソッドであるため、プロンプトを補完するプロンプトリポジトリは `supportsCompletion()` をオーバーライドし、テンプレートを補完するリソースリポジトリは両方をオーバーライドします。
そのプリミティブのインメモリリポジトリはバックオフし、プリミティブリストは収集されなくなるため、独自のリポジトリが唯一の信頼できる情報源（single source of truth）になります。
他のプリミティブのリポジトリは影響を受けません。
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
        ToolCatalog.Entry entry = catalog.find(tenant(ctx), name);   // definition + handler, on call
        return entry != null ? McpSyncTool.of(entry.tool(), entry::call) : null;
    }

    private String tenant(McpRequestContext ctx) {
        return McpTransportContexts.header(ctx, "x-tenant");
    }
}
```

`McpSyncTool` または `McpSyncPrompt` は、`requiredCapabilities` 属性のプログラム版である `of(definition, requiredCapabilities, handler)` を使用して、動作に不可欠なクライアント機能を宣言することもできます。サーバーは、ハンドラーが実行される前に、それらを宣言しなかったクライアントに対して `-32021` で応答します。
`McpSyncResource` は `of(requiredCapabilities, handler)` でそれらを受け取り、登録されたリソースに対しては `SyncResourceRegistration.of(resource, requiredCapabilities, handler)` および `SyncResourceTemplateRegistration.of(…)` が同様の処理を行います。
非同期 SDK インターフェース（`McpAsyncToolRepository`、`McpAsyncResourceRepository`、`McpAsyncPromptRepository`）のいずれかを実装するリポジトリも、どちらの `type` でも同じ方法で提供されます。その `list` と `find` は `Mono` を返し、空の `find` は「見つからない」ことを意味します。

### サーバーとトランスポートのカスタマイズ {#_customizing_the_server_and_the_transport}

- `McpServer.Builder` は、サーバーが構築される前に `McpServerCustomizer<McpServer.Builder>` を使用してカスタマイズできます。
  拡張機能を追加したり、リクエスト状態のコーデックを置き換えたりするために使用します。
- トランスポートビルダーは、`McpServerCustomizer<WebMvcModernServerTransport.Builder>` および `McpServerCustomizer<WebFluxMcpTransport.Builder>` を使用してカスタマイズできます。
- 一致するすべてのカスタマイザー Bean が適用され、`@Order` または `Ordered` で順序付けられます。
- `RequestStateCodec` Bean は、プロパティから設定された HMAC コーデックを置き換えます。
- HTTP トランスポートは、デフォルトで SDK の `DefaultServerTransportSecurityValidator` を使用してすべてのリクエストのヘッダーを検証します。これはオリジンを許可しないため、`Origin` ヘッダーを持つすべてのリクエスト（例えばブラウザページからのリクエスト）に対して `403` で応答します。
  `ServerHttpHeaderValidator` Bean（例えば許可されたオリジンとホストで構築された `DefaultServerTransportSecurityValidator`、またはチェックをオフにする `ServerHttpHeaderValidator.NOOP` など）がそれを置き換えます。
- ハンドラー、リポジトリ、`ToolCallback` が認識する `McpTransportContext` はデフォルトで空です。アプリケーションが配置しない限り、リクエストヘッダー、Cookie、資格情報は渡されません。
  `McpTransportContextExtractor<ServerRequest>` Bean は、受信リクエストからコンテキストを導出します。`McpTransportContexts.fromHeaders(names, request.headers().asHttpHeaders()::get)` は、指定された名前のヘッダーを `McpTransportContexts.HEADERS` の下にコピーし、そこで `McpTransportContexts.header(ctx, name)` がそれらを読み取ります。
  WebMVC では、エクストラクタは例えば `ServerRequest.principal()` から呼び出し元を一度解決し、生のヘッダーの代わりにプリンシパルを保存する場所でもあります。
  WebFlux では、エクストラクタはイベントループ上で実行され、`ServerRequest.principal()` は `Mono` を返すため、ブロックすることなくそこでプリンシパルを解決することはできません。
  封印された `requestState` をそのプリンシパルにもバインドするには、`HmacRequestStateCodec.builder().principalExtractor(…)` で構築された `RequestStateCodec` Bean を定義します。自動設定されたコーデックは、状態をメソッドとプリミティブにのみバインドします。
- トランスポートは通常の `WebMvcModernServerTransport` および `WebFluxMcpTransport` Bean であり、より詳細な制御が必要な場合は `McpRequestManager` から手動で構築できます。

## 移行に関する注意事項 {#_migration_notes}

セッションベースのサーバーとの比較:

- `ctx.elicit(…)`, `ctx.sample(…)`, `ctx.roots()`, `ctx.ping()` に直接対応するものはありません。
  Elicitation、sampling、roots はマルチラウンドトリップリクエストになります。`ping` は廃止されました。
- ロギングは非推奨となり、リクエスト単位になりました。クライアントはリクエスト `_meta` の `io.modelcontextprotocol/logLevel` キー（`McpModernRequestContext.requestMeta()` が公開）を使用してオプトインします。
  Notifier を宣言するメソッドは、`notifier.notify(McpSchema.METHOD_NOTIFICATION_MESSAGE, new McpSchema.LoggingMessageParams(…))` を使用して、そのリクエストのストリーム上でログメッセージを送信できます。
- 進捗にはストリーミングレスポンスが必要であり、メソッドは `McpSyncNotifier`（`type=ASYNC` では `McpAsyncNotifier`）を宣言することでオプトインします。`McpModernRequestContext` はリクエストデータのみを伝達します。
- `type=ASYNC` がサポートされています。リアクティブメソッドは `Mono` を返し、ブロッキングメソッドはイベントループから外されます。詳細は [非同期 API タイプ](#_the_asynchronous_api_type) を参照してください。
- クライアントは、ボディと整合性のある `Mcp-Method`、`MCP-Protocol-Version`、および `tools/call`、`prompts/get`、`resources/read` の場合は `Mcp-Name` ヘッダーを送信する必要があります。
  一致しないリクエストは、JSON-RPC エラー `-32020` で拒否されます。
- `initialize` の代わりに `server/discover` が使用されます。そのキャッシュヒントおよびリストのキャッシュヒントは、上記のプロパティによって制御されます。