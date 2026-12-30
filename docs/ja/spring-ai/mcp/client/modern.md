# MCP 2026-07-28（"Modern"）接続

Streamable-HTTP または STDIO 接続は、ステートレスで `initialize` ハンドシェイクのない [2026-07-28 MCP 仕様リビジョン](https://modelcontextprotocol.io/specification/2026-07-28)（「モダン」プロトコル）を使用できます。
接続の `protocol` プロパティが `MODERN` の場合にモダン接続となり、そのプロパティがない接続はレガシープロトコルのままになります。
レガシー接続とモダン接続は同一のアプリケーション内で併用可能であり、自動構成される `SyncMcpToolCallbackProvider` Bean は両方のツールを返します。

```yaml
spring:
  ai:
    mcp:
      client:
        streamable-http:
          connections:
            billing:
              url: http://localhost:8081
            tickets:
              url: http://localhost:8080
              protocol: MODERN
```

モダンクライアントはサーバーと通信せずに作成されるため、`spring.ai.mcp.client.initialized` は適用されず、接続で `listen=true` が設定されていない限り、起動時にモダンサーバーへ何も送信されません（[変更通知](#_change_notifications)を参照）。
モダンな Streamable-HTTP 接続は、両方のクライアントスターターで MCP Java SDK の JDK `HttpClient` トランスポートを使用します。
モダンな STDIO 接続は、アプリケーションの起動時にサーバープロセスを開始します（[STDIO 接続](#mcp-modern-stdio-connections)を参照）。
このセクションで言及されている `McpClient`、`McpSyncClient`、`McpAsyncClient`、`McpHttpRequestCustomizer` などのクライアントおよびトランスポート型は、同名のレガシークラスではなく、`io.modelcontextprotocol.modern.client` パッケージおよびその `transport` サブパッケージのものです。
サーバー側については、[MCP 2026-07-28（"Modern"）サーバー](../server/modern.md)を参照してください。

::: info
モダン接続には、MCP Java SDK `2.2.0` 系以降が必要です。
両方のクライアントタイプで動作します。
以降のセクションではデフォルトの同期タイプについて説明します。`spring.ai.mcp.client.type=ASYNC` については [非同期クライアントタイプ](#_asynchronous_client_type) を参照してください。
:::

## モダン接続プロパティ {#_modern_connection_properties}

以下の `protocol`、`client-scope`、`listen` プロパティは、STDIO 接続でも同様に `spring.ai.mcp.client.stdio.connections.[name]` の配下で指定できます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `spring.ai.mcp.client.streamable-http.connections.[name].protocol` | 接続が使用するプロトコル: `LEGACY` または `MODERN`。 | `LEGACY` |
| `spring.ai.mcp.client.streamable-http.connections.[name].client-scope` | モダン接続を担当するクライアントの数。`PER_REQUEST` は、ツールが解決されるたびに（`ChatClient` はリクエストごとに1回実行）クライアントを作成します。`SHARED` は、単一のアイデンティティでサーバーを呼び出すアプリケーション向けに、起動時に1つのクライアントを作成します。`CUSTOM` は、アプリケーションの `SyncModernMcpClientScope` Bean（`type=ASYNC` の場合は `AsyncModernMcpClientScope`）に各リクエストのクライアントを選択させます（例: ユーザーごとに1つ）。 | `PER_REQUEST` |
| `spring.ai.mcp.client.streamable-http.connections.[name].listen` | モダン接続のサーバーに対してリッスンストリームを開いたまま維持し、サーバーがツール変更を通知した直後に保持していたツール一覧を破棄するかどうか。[変更通知](#_change_notifications) を参照。 | `false` |
| `spring.ai.mcp.client.request-timeout` | リクエストを送信してからレスポンスが届くまでの、サーバーとの1回のやり取りのタイムアウト。レガシークライアントでも同じプロパティが使用されます。 | `20s` |
| `spring.ai.mcp.client.modern.call-timeout` | すべてのやり取りと入力待ちを含む、呼び出し全体のタイムアウト。 | - |
| `spring.ai.mcp.client.modern.unreachable-cool-down` | 到達できなかったサーバーに対して、再度ツールの問い合わせを行うまでに待機する時間。この期間中はそのサーバーのツールは除外され、他の接続のツールは引き続き利用可能です。接続失敗、リクエストのタイムアウト、レスポンスの喪失、またはサーバーが `5xx`、`408`、`429` ステータスで応答した場合に、サーバーは到達不能とみなされます。`401`、`403`、`404` ステータスなどのその他のエラーは呼び出し元にスローされ、アプリケーションがユーザーに再ログインを要求したり、設定を修正したりできるようにします。ゼロを指定すると、リクエストごとにサーバーに問い合わせます。また、終了したリッスンストリームが再オープンされるまでの最大休止時間でもありますが、最低1秒となります（[変更通知](#_change_notifications) を参照）。 | `30s` |

モダン接続の `endpoint` は `url` に追加され、`url` 内のパスは保持されます（例: `http://host/api` と `/mcp` の場合は `http://host/api/mcp`）。
`url` のクエリパラメータはエンドポイントの後ろに残ります（例: `http://host/api?tenant=a` の場合は `http://host/api/mcp?tenant=a`）。

::: info
レガシーな JDK `HttpClient` トランスポートはエンドポイントを `url` に対して解決するため、`endpoint` なしの `https://host/mcp` のように、アドレス全体を `url` として指定しても機能していました。
しかし `protocol=MODERN` では、そのような接続は `https://host/mcp/mcp` にリクエストを送信することになり、起動時に警告がログに出力されます。
このような接続をモダンプロトコルに変更する場合は、`url` を `https://host` に設定してください。
:::

## クライアントスコープとアイデンティティ {#_client_scope_and_identity}

モダンクライアントは1つの呼び出し元を表します。
セッションを保持せず、ある接続のすべてのクライアントが1つのトランスポートを共有するため、作成コストは非常に低くなります。
接続の `client-scope` によって、その接続を担当するクライアントの数が決まります:

- `PER_REQUEST`（デフォルト）は、接続のツールが解決されるたびにクライアントを作成します。
  `ChatClient` はリクエストごとに1回ツールを解決するため、すべてのリクエストが独自のクライアントを取得し、そのリクエストのツールコールバックはそのクライアントを介してサーバーを呼び出します。
- `SHARED` は、アプリケーションの起動時に1つのクライアントを作成し、すべてのリクエストでそれを使い回します。
  サービスアカウントなど、単一のアイデンティティでアプリケーションがサーバーを呼び出す場合に使用します。
- `CUSTOM` は、アプリケーションの `SyncModernMcpClientScope` Bean（`type=ASYNC` の場合は `AsyncModernMcpClientScope`）に各リクエストのクライアントを問い合わせます。
  ユーザーごとに1つなど、独自の方式でクライアントを保持したい場合に使用します（[カスタムクライアントスコープ](#_custom_client_scope) を参照）。

レガシークライアントは常に共有されます（[クライアントスコープとセッション境界](./index.md#client-scope-and-session-boundaries) を参照）。

::: warning
プロバイダーは `ChatClient` に登録してください。プロバイダーが返すコールバックを直接登録してはいけません: `ChatClient.builder(chatModel).defaultToolCallbacks(toolCallbackProvider)`。
Bean の作成時などに `getToolCallbacks()` から1度だけ取得されたコールバックは、その1回の呼び出しのクライアントにバインドされたままになってしまいます。
:::

呼び出し元のアイデンティティは、2つのステップでサーバーに到達します。
`McpClientCustomizer<McpClient.SyncBuilder>` Bean がクライアントの `transportContextProvider` を設定し、これが各呼び出しの `McpTransportContext` を提供します。
`McpHttpRequestCustomizer` Bean はすべてのモダン Streamable-HTTP 接続のトランスポートに追加され、そのコンテキストを HTTP ヘッダーに変換します:

```java
@Bean
McpClientCustomizer<McpClient.SyncBuilder> callerCustomizer() {
    return (connectionName, builder) -> {
        // クライアントの構築時に実行されます: PER_REQUEST の場合はリクエストごとに1回、
        // ツールを解決するスレッド上で実行されます。
        McpTransportContext caller = McpTransportContext.create(Map.of("user", CurrentUser.name()));
        builder.transportContextProvider(() -> caller);
    };
}

@Bean
McpHttpRequestCustomizer accessTokenCustomizer(TokenService tokens) {
    return McpHttpRequestCustomizer.fromSync((request, headers, context) ->
            headers.set("Authorization", "Bearer " + tokens.accessToken((String) context.get("user"))));
}
```

`CurrentUser` と `TokenService` は、Spring Security コンテキストなど、アプリケーションが呼び出し元を認識しトークンを取得する手段を表しています。

`McpHttpAuthorizationErrorHandler` Bean が定義されている場合、`401` または `403` で応答されたリクエストを再送信するかどうかを決定します。
定義されていない場合、そのような応答を受けると呼び出しは失敗します。
それがツール一覧取得への応答であった場合、`getToolCallbacks()` が失敗するため、アプリケーションはユーザーに再ログインを促すことができます。

::: warning
呼び出し元によって異なる応答を返すサーバーに対しては、クライアントを呼び出し元間で共有しないでください。
共有クライアントは、最初の呼び出し元が受信したツール一覧を保持し、その後のすべての呼び出し元にそれを返してしまう可能性があります。

`client-scope=SHARED` の場合、クライアントカスタマイザーは起動時に1回だけ実行されます。
そのため、共有クライアントの `transportContextProvider` は呼び出しごとに呼び出し元を読み取る必要があり、上記のサンプルのようにキャプチャすることはできません。
:::

<a id="mcp-modern-re-exposed-tools"></a>

::: warning
同一アプリケーションの MCP サーバーから、`spring.ai.mcp.server.expose-mcp-client-tools=true` を使用してモダン接続のツールを再公開（re-expose）しないでください。
サーバーは起動時に、リクエストのスコープ外でツールコールバックを1度だけ取得します。
そのため、ツールは呼び出し元が存在しない状態で一覧表示され、コールバックはその1回の解決時のクライアントにバインドされたままになります。

その結果、サーバーのすべての呼び出し元は、ダウンストリームサーバーが「呼び出し元なし」に対して表示するツールを参照することになり、ツールは誰の権限でもなく呼び出されることになります。
サービスアカウントなど、呼び出し元が存在しない場合にアプリケーションの認証情報を提供するクライアントカスタマイザーがある場合、その認証情報がサーバーのすべての呼び出し元に貸し出されてしまいます。

自身のサーバーの呼び出し元のためにモダンサーバーのツールを呼び出すには、前述のとおり、各リクエストの呼び出し元に応じて、独自のツールメソッド内でそれらを解決してください。
:::

### ストリーミングレスポンス {#_streaming_responses}

`ChatClient.stream()` を使用すると、ツールは `stream()` を呼び出したスレッド上で解決され、モデルのツール呼び出しは後から Reactor スケジューラースレッド上で実行されます。
セキュリティコンテキストなど、呼び出し元スレッドにバインドされている値は、そのスケジューラースレッドからは見えません。

上記のカスタマイザーは安全です。
呼び出し元スレッド上でクライアントが構築される際に呼び出し元を読み取り、ツールコールバックがそのクライアントをツールを実行するスレッドへと伝達します。

呼び出しごとにスレッドバインドされた値を読み取る `transportContextProvider` は、スケジューラースレッド上では呼び出し元を参照できません。
これは、スレッドから呼び出し元を取得するすべての `SHARED` 接続に当てはまります。
そのようなアプリケーションでは、ツール実行スレッドへ呼び出し元の情報を独自に伝達する必要があります。

### カスタムクライアントスコープ {#_custom_client_scope}

組み込みのスコープはいずれも、呼び出し元ごとに `private` なツール一覧を保持することはありません: `PER_REQUEST` は何も保持せず、`SHARED` はすべての呼び出し元に対して1つのクライアントを使用します。
`client-scope=CUSTOM` が指定された接続では、クライアントの選択を `SyncModernMcpClientScope` Bean に委ねます。
この Bean には、接続とその接続のすべてのクライアントと同様に構成された（タイムアウト、アノテーション付きハンドラー、クライアントカスタマイザーが設定された）新しいクライアントを構築するファクトリが渡されます。
以下のスコープは、ユーザーごとに1つのクライアントを保持します:

```java
@Bean
SyncModernMcpClientScope perUserClientScope() {
    Map<String, McpSyncClient> clients = new ConcurrentHashMap<>();
    return (connection, clientFactory) -> clients.computeIfAbsent(
            connection.name() + "/" + CurrentUser.name(), key -> clientFactory.get());
}
```

```yaml
spring:
  ai:
    mcp:
      client:
        streamable-http:
          connections:
            tickets:
              url: http://localhost:8080
              protocol: MODERN
              client-scope: CUSTOM
```

ユーザー用のクライアントは、そのユーザーの `private` な一覧を自身の `ttlMs` の間保持するため、ツール一覧の取得はリクエストごとではなくユーザーごとに1回実行されます。
このスコープは接続のツールが解決されるたびに、それを解決するスレッド上で呼び出され、そのリクエストのツールコールバックは返されたクライアントを通じてサーバーを呼び出します。
接続が `client-scope=CUSTOM` を設定しているにもかかわらず、`SyncModernMcpClientScope` Bean（`type=ASYNC` の場合は `AsyncModernMcpClientScope`）が定義されていない場合、起動に失敗します。
スコープは、ファクトリが構築したクライアント（新規作成されたもの、または以前の呼び出しから保持されていたもののいずれか）を返す必要があります。

スコープを作成する際は、以下の点に留意してください:

- **接続:** 1つのスコープ Bean が、`client-scope=CUSTOM` を持つすべての接続に対応します。
  サンプルのキーのように、接続ごとにクライアントを保持してください。
  別の接続用に構築されたクライアントは、その接続のサーバーにリクエストを送信してしまうため、`IllegalStateException` で拒否されます。
- **クライアント数:** スコープは、いくつのクライアントをどのくらいの期間保持するかを決定します。
  クライアントは解放が必要なリソースを保持しないため、不要になったクライアントは単に破棄されます。
  ユーザーの増加に伴って増大するレジストリには、アイドル状態のエントリを削除するキャッシュなどを使用して上限を設けてください。
- **認証情報:** 保持されたクライアントは、それが構築されたリクエストよりも長く生存します。
  上記の `callerCustomizer` のように、クライアントカスタマイザーはクライアント構築時に呼び出し元が誰であるかをキャプチャできますが、有効期限のある認証情報をキャプチャしてはいけません。
  上記の `accessTokenCustomizer` のように、呼び出しごとにその呼び出し元の現在のトークンを読み取ってください。
- **変更されたツール:** リッスンストリームによってある接続の一覧が破棄されると、その接続のすべてのクライアントは次回ツールを一覧表示する際にサーバーへ問い合わせを行います。
  ツールコールバックプロバイダーの `invalidateCache()` および `McpToolsChangedEvent` はレガシークライアントにのみ適用され、モダン接続の一覧は破棄されません。
- **アプリケーションの処理:** リッスンストリームや、リスト変更メソッドに先立つ一覧取得のためにスコープが呼び出されることはありません。
  これらはリクエストのスコープ外で同じファクトリを使用して構築された専用のクライアントを使用するため、呼び出し元が存在しない場面でスコープがクライアントを要求されることはありません。

## ツール一覧取得 {#_tool_listings}

モダン接続のツールは、リクエストがツールを解決する際に一覧取得され、一覧の全ページが読み取られます。
一覧を後続のリクエストのために保持してよいかどうかは、一覧とともに送信される `ttlMs` および `cacheScope` に基づいてサーバーが決定します:

| サーバーからの一覧 | `PER_REQUEST` 接続 | `SHARED` 接続 |
| --- | --- | --- |
| `ttlMs` がゼロ | リクエストごとに再取得。 | リクエストごとに再取得。 |
| `ttlMs` がゼロより大きく、`cacheScope` が `public` | `ttlMs` の間保持され、すべてのリクエストで使用。 | `ttlMs` の間保持され、すべてのリクエストで使用。 |
| `ttlMs` がゼロより大きく、`cacheScope` が `private` | 呼び出し元ごとに一覧が異なる可能性があるため、リクエストごとに再取得。 | 共有クライアントによって `ttlMs` の間保持。 |

`client-scope=CUSTOM` の接続は、そのクライアントの挙動に準じた動作をします。例えばユーザー向けに保持されるクライアントは、共有クライアントと同様に `private` な一覧を `ttlMs` の間保持し、1回のリクエストのために構築されたクライアントは何も保持しません。

保持された一覧によって節約されるのは、`tools/list` リクエストのみです。
ツールの呼び出し自体は、それを実行するリクエストのクライアントを通じて、常にサーバーに送信されます。
サーバーのツールの変更は、保持された一覧の `ttlMs` が経過したとき、または接続がサーバーの変更をリッスンしている場合は即座に反映されます（[変更通知](#_change_notifications) を参照）。

::: tip
Spring AI のモダンサーバーは、別途構成されていない限り `ttlMs` をゼロ、`cacheScope` を `private` として送信するため、デフォルトではリクエストごとにツールが一覧取得されます。
サーバーがすべての呼び出し元に同じツールを提供する場合は、サーバー側で `spring.ai.mcp.server.modern.list-ttl` と `spring.ai.mcp.server.modern.list-cache-scope=PUBLIC` の両方を設定してください（[構成プロパティ](../server/modern.md#_configuration_properties) を参照）。
:::

::: info
`PER_REQUEST` 接続は、サーバーがゼロより大きい `ttlMs` で許可している場合であっても、`private` な一覧を保持することはできません。
このような接続に対しては、`INFO` メッセージが1度だけログに出力されます。
アプリケーションが単一のアイデンティティでサーバーを呼び出す場合は、接続に `client-scope=SHARED` を設定してください。
ユーザーごとに一覧を保持する場合は、`client-scope=CUSTOM` を設定してください（[カスタムクライアントスコープ](#_custom_client_scope) を参照）。
:::

## 変更通知 {#_change_notifications}

モダンサーバーは、クライアントが開いたまま維持する長時間持続型リクエストであるリッスンストリームを通じて、ツールの変更を通知します。
`listen=true` を設定した接続はこのストリームを保持し、サーバーがツールの変更を通知すると、その接続の保持されていたツール一覧は即座に破棄されます:

```yaml
spring:
  ai:
    mcp:
      client:
        streamable-http:
          connections:
            tickets:
              url: http://localhost:8080
              protocol: MODERN
              listen: true
```

ストリームはサーバーの応答を待たずに、アプリケーションの起動完了時にオープンされます。
到達できないサーバーや、リッスンストリームに対応していないサーバーであっても、起動が失敗することはありません。
終了したストリームや開けなかったストリームは、1秒後に再オープンが試みられます。
それも失敗した場合、以降の試行は前回の2倍の時間待機し、最大で `spring.ai.mcp.client.modern.unreachable-cool-down` で指定された時間まで待機間隔が延びます。
ストリームがその時間の間維持されると、待機間隔はリセットされます。
これにより、短い中断は迅速に回復し、停止したままのサーバーやリッスンストリームに対応していないサーバーに対して、通常のツール一覧取得以上の頻度で問い合わせが行われるのを防ぎます。
ストリームが確立されたとき、または確立されていたストリームが終了したときは、変更が見落とされている可能性があるため、保持されていた一覧は破棄されます。
ストリームを確立できなかった場合は、保持されている一覧はそのまま残されます。
ストリームの有無に関わらず、変更が気付かれないままになる最長期間は、一覧の `ttlMs` となります。

`listen=true` のない接続はストリームを開かず、起動時にサーバーへ何も送信されません。
リッスンが効果を発揮するのは、パブリックな一覧を持つ接続、`client-scope=SHARED` の接続、クライアントを保持する `CUSTOM` スコープの接続など、ツール一覧がキャッシュされる接続のみです。
このプロパティは、プロパティで構成されたモダン接続に適用されます。
これを設定したレガシー接続には警告がログ出力され、アプリケーションが `NamedModernClientMcpTransport` Bean として提供する接続はリッスンを行いません。

アプリケーションは、`SyncModernMcpChangeListener` Bean を使用して変更を直接検知できます:

```java
@Bean
SyncModernMcpChangeListener toolChangeLogger() {
    return (connection, event) -> logger.info("The server of {} reported {}", connection.name(), event);
}
```

また、`SyncModernMcpChangeSubscriber` Bean を独自に定義して、リッスンストリームを持つ接続を選択することもできます。

::: warning
リッスンストリームは呼び出し元ではなく、アプリケーションに属します。
これはリクエストのスコープ外で、専用のクライアント（`client-scope=SHARED` の場合は共有クライアント）によってオープンされるため、`transportContextProvider` および `McpHttpRequestCustomizer` Bean からは呼び出し元が見えません。
サーバーは、アプリケーションの認証情報、または認証なしでストリームを受け入れる必要があります。
セキュリティコンテキストなどから呼び出し元を読み取るクライアントカスタマイザーは、呼び出し元が存在しない場合に対応できなければなりません。
:::

[MCP クライアントアノテーション](./index.md#_mcp_client_annotations) で説明されている `@McpToolListChanged`、`@McpPromptListChanged`、`@McpResourceListChanged` メソッドは、`listen=true` が設定されたモダン接続に対して呼び出されます。
メソッドがプロンプトやリソース一覧の変更の検知を求めている場合、ストリームはそれらの変更もリッスンします。
`listen=true` のないモダン接続を指定したメソッドは呼び出されず、起動時に警告がログ出力されます。
同期クライアントタイプは同期メソッドのみを呼び出すため、`Mono` を返すメソッドについても同様です。
非同期クライアントタイプは代わりにリアクティブメソッドを呼び出します（[リアクティブな変更通知](#_reactive_change_notifications) を参照）。

```java
@McpToolListChanged(clients = { "billing", "tickets" })
public void toolsChanged(List<McpSchema.Tool> tools) {
    logger.info("The server now has {} tools", tools.size());
}
```

1つのメソッドで両方のプロトコルの接続に対応でき、いずれかのスキーマタイプのリストを受け取ることができます。
モダンサーバーが通知する変更にはリストが含まれていないため、まずツール、プロンプト、またはリソースの一覧が取得されます。
リッスンストリームがアプリケーションのためにオープンされるのと同様に、これらの一覧もアプリケーション向けに取得されます。つまり、呼び出し元ごとに異なる応答をするサーバーであっても、呼び出し元なしで問い合わせが行われます。
レガシータイプにおける名前のないリソースなど、メソッドのスキーマタイプが受け入れないツール、プロンプト、またはリソースはリストから除外され、ログに記録されます。

メソッドは以下の2つのケースで呼び出されます:

- **変更の通知:** サーバーがツール、プロンプト、またはリソース一覧の変更を通知した場合。
- **ストリームの再確立:** 終了していたストリームが新たに確立された場合。
  別のツール構成でサーバーが再起動された場合のように、中断中にサーバーが何を行ったかは通知されないため、最新のリストとともにメソッドが呼び出されます。

これらは、接続の最初のストリーム確立時や、サーバーに到達できない間は呼び出されません。
メソッドはツールコールバックプロバイダーが保持していた一覧を破棄した後に呼び出されるため、プロバイダーに問い合わせることで新しいツールを取得できます。

::: info
アプリケーションが `SyncModernMcpChangeSubscriber` Bean を持つ場合、そのサブスクライバーの接続に対してメソッドが呼び出され、ストリームがプロンプトやリソースをリッスンするかどうかはサブスクライバーが決定します（ビルダーメソッド `connection(connection, promptsChanged, resourcesChanged)` を参照）。
:::

## ツール名とフィルタリング {#_tool_names_and_filtering}

モダン接続のツールは `<connection>_<tool>` という形式で命名されます（例: `tickets` 接続の `search` ツールの場合は `tickets_search`）。
ツール名に使用できない文字は削除され、ハイフンはアンダースコアに変換されます。
64文字を超える名前は、接続名を含む先頭部分が保持され、2つの長い名前が重複しないように接続名とツール名から導出された8文字が末尾に付加されます。
ツールを異なる命名規則にするには、`McpModernToolNamePrefixGenerator` Bean を定義します:

```java
@Bean
McpModernToolNamePrefixGenerator modernToolNames() {
    return McpModernToolNamePrefixGenerator.noPrefix();
}
```

レガシーツールとモダンツールの間でツール名が重複した場合、ツールの解決は `IllegalStateException` で失敗します。

`McpModernToolFilter` Bean は、モダン接続のどのツールを公開するかを決定します。
これには、接続（名前付き）とツールが渡されます:

```java
@Bean
McpModernToolFilter modernToolFilter() {
    return (connection, tool) -> !(connection.name().equals("tickets") && tool.name().startsWith("admin_"));
}
```

[ツールのフィルタリング](./tools.md#_tool_filtering) および [ツール名プレフィックスの生成](./tools.md#mcp-tool-name-prefix-generation) で説明されている `McpToolFilter` および `McpToolNamePrefixGenerator` Bean はレガシープロトコルの型を受け取るため、モダン接続には適用されません:

- `McpToolFilter` Bean を定義しており、かつモダン接続を持つアプリケーションは、`McpModernToolFilter` Bean も定義しなければならず、定義しない場合は起動に失敗します。
  `McpModernToolFilter.acceptAll()` はすべてのツールを公開します。
- `McpModernToolNamePrefixGenerator` Bean なしでカスタムの `McpToolNamePrefixGenerator` Bean を定義すると警告がログ出力され、モダンツールは `<connection>_<tool>` という名前のままになります。

`McpModernToolFilter` Bean と `McpModernToolNamePrefixGenerator` Bean はそれぞれ1つだけ定義してください。
これらの型のいずれかで複数の Bean が存在し、そのうちの1つに `@Primary` が付いていない場合は、フィルターが意図せず破棄されるのを防ぐために起動が失敗します。

`ToolContextToMcpMetaConverter` Bean は両方のプロトコルに適用されます。
モダンツールの呼び出しでは、`progressToken` エントリおよびキーが `io.modelcontextprotocol/` で始まるエントリは、クライアント自身が設定するため除外されます。

## エリシテーションおよび進捗ハンドラー {#_elicitation_and_progress_handlers}

[MCP クライアントアノテーション](./index.md#_mcp_client_annotations) で説明されている `@McpElicitation` および `@McpProgress` メソッドは、モダン接続でも機能します。
メソッドはその `clients` 属性に指定された接続（どのプロトコルを使用しているかに関わらず）を処理するため、1つのメソッドでレガシーサーバーとモダンサーバーの両方に応答できます:

```java
@McpElicitation(clients = { "billing", "tickets" })
public ElicitResult confirm(ElicitRequest request) {
    boolean confirmed = askUser(request.message());
    return new ElicitResult(confirmed ? Action.ACCEPT : Action.DECLINE, Map.of("confirmed", confirmed));
}

@McpProgress(clients = { "billing", "tickets" })
public void progress(ProgressNotification notification) {
    logger.info("{} of {}: {}", notification.progress(), notification.total(), notification.message());
}
```

ハンドラーメソッドは、上記のようにレガシープロトコルのスキーマ型（`io.modelcontextprotocol.spec.McpSchema`）、またはモダンリビジョンのスキーマ型（`io.modelcontextprotocol.modern.McpSchema`）を受け取ることができます。
リクエストや通知はメソッドが受け取る型に変換され、メソッドの応答は元の型に逆変換されますが、以下の2つの制限があります:

- レガシー型を受け取るメソッドは、モダン接続のフォームエリシテーション（form elicitation）リクエストには応答できますが、URL エリシテーション（URL elicitation）リクエストには応答できません。レガシーの `ElicitUrlRequest` はモダンプロトコルには存在しない `elicitationId` を必要とするためです。
  モダン接続の URL リクエストに応答するには、モダンの `ElicitUrlRequest` またはモダンの `ElicitRequest` を受け取るようにしてください。
- レガシーの `ElicitResult` の `_meta` は、結果にそれを持たないモダンサーバーには送信されません。

1つの接続に対して、フォームリクエスト用の `@McpElicitation` メソッドと URL リクエスト用のメソッドを1つずつ持つことができます（例: `ElicitFormRequest` を受け取るメソッドと、モダンの `ElicitUrlRequest` を受け取るメソッド）。
一般的な `ElicitRequest` を受け取るメソッドは両方の種類のリクエストを表すため、それが指定する接続における唯一のエリシテーションメソッドである必要があります。
レガシー接続は、そのメソッドが受け取るリクエストの種類（フォームエリシテーション、およびメソッドの1つが URL リクエストのみを受け取る場合は URL エリシテーション）を宣言します。

モダンクライアントは、ハンドラーが存在するエリシテーションモードを宣言し、進捗ハンドラーが存在する場合にのみサーバーに進捗を要求します。
したがって、フォームエリシテーションを必要とするサーバーツールは、`@McpElicitation` メソッドやクライアントカスタマイザーによってフォームエリシテーションハンドラーが設定されていない接続では拒否されます。

モダン接続において、エリシテーションはサーバーからのリクエストではありません。
サーバーが必要な入力を添えてツール呼び出しに応答し、クライアントがハンドラーを呼び出し、その回答を含めてツール呼び出しを再送信します。
エリシテーションハンドラーはツールを呼び出したスレッド上で実行され、進捗ハンドラーは別のスレッド上で実行されます。

ハンドラーメソッドは、自身が処理するツール呼び出しの `ToolContext` を追加のパラメータとして受け取ることができます。
モダン接続の場合、ハンドラーはツール呼び出しごとに設定されるため、メソッドはリクエストがどの呼び出し（ひいてはどのユーザー）に属しているかを認識できます:

```java
@McpElicitation(clients = "tickets")
public ElicitResult confirm(ElicitFormRequest request, ToolContext toolContext) {
    String user = (String) toolContext.getContext().get("user");
    boolean confirmed = askUser(user, request.message());
    return confirmed ? ElicitResult.accept(Map.of("confirmed", true)) : ElicitResult.decline();
}
```

アプリケーションは、`chatClient.prompt(…).toolContext(Map.of("user", userName))` などのように、リクエストとともにツールコンテキストを提供します。
これは、ハンドラーがリクエストのスレッド上では実行されないストリーミングレスポンスでも機能します。
Spring AI が行うツール呼び出しにリクエストが属していない場合（エリシテーションリクエストや進捗通知がツール呼び出しに関連付けられていないレガシー接続や、アプリケーションが直接使用するモダンクライアントなど）、`ToolContext` は `null` になります。

::: warning
`ToolContext` のエントリは、`ToolContextToMcpMetaConverter` Bean が除外を決定しない限り、ツール呼び出しの `_meta` に含めてサーバーにも送信されます。
ツールコンテキストにサーバーに見せてはならないデータが含まれている場合は、`ToolContextToMcpMetaConverter.noOp()` Bean を定義してください（[Tool Context to MCP Meta Converter](./tools.md#_tool_context_to_mcp_meta_converter) を参照）。
:::

接続のツール呼び出しにおいては、その接続を指定するアノテーション付きメソッドが、`McpClientCustomizer<McpClient.SyncBuilder>` Bean によって設定されたハンドラーよりも優先されます。
アノテーション付きメソッドが指定されていない接続に対しては、カスタマイザーで `formElicitation(…)`、`urlElicitation(…)`、または `progress(…)` を設定してください。

`SyncModernMcpToolCallCustomizer` Bean は、モダン接続の各ツール呼び出しを、その呼び出しの `ToolContext` を使用してカスタマイズします。
このような Bean は、呼び出しに対してアノテーション付きハンドラーが設定された後にその順序に従って適用されるため、特定の呼び出しのハンドラーを置き換えたり、タイムアウトなど呼び出しに応じた設定を行ったりすることができます:

```java
@Bean
SyncModernMcpToolCallCustomizer reportTimeout() {
    return (connection, toolSpec, toolContext) -> connection.name().equals("reports")
            ? toolSpec.roundTimeout(Duration.ofMinutes(5)) : toolSpec;
}
```

モダン接続を指定しているもののそれを処理できないハンドラーメソッド（例: レガシーの `ElicitUrlRequest` のみを受け取る `@McpElicitation` メソッドや、同期メソッドではないハンドラーメソッド）がある場合、起動時に警告として報告されます。

::: info
`@McpSampling` および `@McpLogging` メソッドはモダン接続では呼び出されず、起動時に警告がログ出力されます。
モダンクライアントはサンプリングとロギングのいずれもサポートしていません。
`@McpToolListChanged`、`@McpPromptListChanged`、`@McpResourceListChanged` メソッドについては、[変更通知](#_change_notifications) を参照してください。
:::

## 非同期クライアントタイプ {#_asynchronous_client_type}

`spring.ai.mcp.client.type=ASYNC` を設定すると、モダン接続は MCP Java SDK の非同期クライアントを使用し、`AsyncMcpToolCallbackProvider` Bean がレガシークライアントのツールとともにモダン接続のツールを返します。
接続プロパティ（`protocol`、`client-scope`、`listen`、およびグローバルな `spring.ai.mcp.client.modern` プロパティ）は同じです。

ツールは引き続き `ToolCallback` コントラクトを介して解決および呼び出しが行われ、結果が得られるまでブロックされます（[ブロッキング呼び出し](#_blocking_calls) を参照）。

接続をカスタマイズする Bean には、それぞれ非同期版が存在します:

| 同期タイプ | 非同期タイプ | 用途 |
| --- | --- | --- |
| `McpClientCustomizer<McpClient.SyncBuilder>` | `McpClientCustomizer<McpClient.AsyncBuilder>` | 各クライアントをカスタマイズ。 |
| `SyncModernMcpClientScope` | `AsyncModernMcpClientScope` | `client-scope=CUSTOM` の接続に対して、リクエストのクライアントを選択。 |
| `SyncModernMcpToolCallCustomizer` | `AsyncModernMcpToolCallCustomizer` | 各ツール呼び出しをカスタマイズ。 |
| クライアントの `transportContextProvider` | `AsyncModernMcpTransportContextProvider` | リクエストの呼び出し元を提供。 |
| `SyncModernMcpChangeListener` | `AsyncModernMcpChangeListener` | サーバーが通知する変更を検知。 |
| `SyncModernMcpChangeSubscriber` | `AsyncModernMcpChangeSubscriber` | リッスンストリームを開いた状態に維持。 |

`McpModernToolFilter`、`McpModernToolNamePrefixGenerator`、および `McpHttpRequestCustomizer` Bean は両方のタイプに適用されます。

### アイデンティティ {#_identity}

非同期クライアントは呼び出し元を保持しません。
Reactor コンテキストから各リクエストの呼び出し元を読み取りますが、ツールの解決はそれを持たないブロッキング呼び出しとなります。
呼び出し元を提供するには、`AsyncModernMcpTransportContextProvider` Bean を定義します:

```java
@Bean
AsyncModernMcpTransportContextProvider callerProvider() {
    // ツールが解決される際、それを解決するスレッド上で呼び出されます。
    return connection -> McpTransportContext.create(Map.of("user", CurrentUser.name()));
}
```

この Bean は、接続のツールが解決されるたび（`ChatClient` はリクエストごとに1回実行）に問い合わせを受けます。
これが返すコンテキストはツール一覧取得に付随し、そのリクエストのツールコールバックがそれを保持するため、後から、あるいは別のスレッド上で実行されるツールであっても、その呼び出し元のために呼び出されます。
同期タイプと同様に、`McpHttpRequestCustomizer` Bean がコンテキストを HTTP ヘッダーに変換します。

この Bean が呼び出し元の唯一の情報源となるため、一覧取得とツール呼び出しは常に同じ呼び出し元に対して行われます。
この Bean が存在しない場合、または `McpTransportContext.EMPTY` を返した場合、両方とも呼び出し元なしで送信されます。

::: info
チャット呼び出しの Reactor コンテキスト内にある `McpTransportContext` は使用されません。
それは同一アプリケーションの MCP サーバーが処理しているリクエストなど、別の誰かに属している可能性があるため、他のサーバーに伝播させてはなりません。
:::

::: warning
呼び出し元によって異なる応答をするサーバーに対して、この Bean を `client-scope=SHARED` と組み合わせて使用しないでください。
共有クライアントは、呼び出し元が誰であってもすべてのリクエストに対して `private` なツール一覧を保持するため、この組み合わせに対しては起動時に警告がログ出力されます。
`PER_REQUEST` を使用するか、呼び出し元ごとにクライアントを保持する `AsyncModernMcpClientScope` を指定した `CUSTOM` を使用してください。
:::

### リアクティブハンドラー {#_reactive_handlers}

[エリシテーションおよび進捗ハンドラー](#_elicitation_and_progress_handlers) で説明されているとおり、`@McpElicitation` および `@McpProgress` メソッドは非同期モダン接続にも対応します。
非同期クライアントタイプでは、これらはリアクティブなメソッドになります。エリシテーションメソッドはその結果の `Mono` を返し、進捗メソッドは `Mono<Void>` を返します。

```java
@McpElicitation(clients = "tickets")
public Mono<StructuredElicitResult<Confirmation>> confirm(McpSchema.ElicitRequest request, ToolContext toolContext) {
    return askTheUser(toolContext, request.message())
        .map(confirmed -> new StructuredElicitResult<>(ElicitResult.Action.ACCEPT, new Confirmation(confirmed), null));
}

@McpProgress(clients = "tickets")
public Mono<Void> progress(ProgressParams progress) {
    return Mono.fromRunnable(() -> logger.info("{} {}", progress.progress(), progress.message()));
}
```

この例では、`StructuredElicitResult` が使用するレガシーのスキーマ型（`io.modelcontextprotocol.spec.McpSchema`）を受け取っているため、フォームリクエストにのみ応答します。
同期メソッドと同様に、メソッドはいずれかのプロトコルのスキーマ型を受け取ることができ、任意で自身が処理するツール呼び出しの `ToolContext` を受け取ることもできます。
非同期タイプでは、接続ごとに1つのエリシテーションメソッドを持ちます。モダンの `ElicitRequest` を受け取るメソッドは、フォームリクエストと URL リクエストの両方に応答します。
非同期モダン接続を指定しているもののそれを処理できないメソッド（同期メソッドなど）がある場合、起動時に警告として報告されます。

### リアクティブな変更通知 {#_reactive_change_notifications}

[変更通知](#_change_notifications) で説明されているとおり、`listen=true` を設定した接続は、非同期タイプでもリッスンストリームを開いたまま維持します。
サーバーが変更を通知すると、ツールコールバックプロバイダーは保持していたツール一覧を破棄し、サーバーのアイテムとともにリアクティブな `@McpToolListChanged`、`@McpPromptListChanged`、`@McpResourceListChanged` メソッドが呼び出されます:

```java
@McpToolListChanged(clients = "tickets")
public Mono<Void> toolsChanged(List<McpSchema.Tool> tools) {
    return Mono.fromRunnable(() -> logger.info("The tickets server now has {} tools", tools.size()));
}
```

リスト変更メソッドは `Mono<Void>` を返し、いずれかのプロトコルのスキーマ型のリストを受け取ることができます。

アプリケーションは `AsyncModernMcpChangeListener` Bean を使用して自身で変更を検知することもできます。この Bean のメソッドは、リスナーの処理が完了したときに完了する `Mono` を返します:

```java
@Bean
AsyncModernMcpChangeListener toolChangeLogger() {
    return (connection, event) -> Mono.fromRunnable(() -> logger.info("{} reported {}", connection.name(), event));
}
```

リスナーとメソッドには順番に通知され、接続の通知は到着した順序で伝えられます。つまり、すべてのリスナーが前の通知の処理を完了した時点で、次の通知が伝えられます。
リスナーはブロックしてはいけません。
完了しない `Mono` は、保持されたツール一覧の破棄を含め、その接続の後続の通知を停止させてしまうため、ハングする可能性のある呼び出しにはタイムアウトを設定してください。

ここでもリッスンストリームはアプリケーションに属します。`AsyncModernMcpTransportContextProvider` Bean はリッスンストリームに対しては問い合わせを受けず、リスト変更メソッド用のアイテムは呼び出し元なしで一覧取得されます。
非同期モダン接続を指定する同期リスト変更メソッドは呼び出されず、起動時に警告がログ出力されます。

## ブロッキング呼び出し {#_blocking_calls}

モダン接続のツールを解決する際、サーバーからツールを一覧取得しますが、`ToolCallbackProvider` のコントラクトにより、これは両方のクライアントタイプでブロッキング呼び出しとなります。
そのため、ブロッキングが許可されているスレッド上で実行されなければなりません。
WebFlux アプリケーションのイベントループなど、ノンブロッキングスレッド上で実行すると、接続名とスレッド名を示す `IllegalStateException` で失敗します。

`ChatClient` は呼び出しの開始時にツールを解決するため、ブロッキングが許可されているスレッド上で開始してください:

```java
Flux<String> answer = Flux.defer(() -> chatClient.prompt(question).stream().content())
    .subscribeOn(Schedulers.boundedElastic());
```

`cacheScope=PUBLIC` かつ `ttlMs` の期間内としてプロバイダーが保持している一覧については、リクエストもブロッキング呼び出しも不要です。
同期クライアントタイプでは、`client-scope=SHARED` やクライアントを保持する `CUSTOM` スコープなど、リクエストを超えて生存するクライアントが保持する一覧についても同様です。
ツール呼び出し自体は、Spring AI がツールを実行するブロッキング可能なスレッド上で実行されます。

ツールを独自に実行するアプリケーションも、同様にブロッキング可能なスレッド上で実行する必要があります。
非同期クライアントタイプでは、ノンブロッキングスレッド上でのツール呼び出しは、サーバーに何も送信される前に `IllegalStateException` で失敗します。
この失敗はツールエラーではないため、モデルに再試行が要求されることはありません。

## 接続タイムアウト {#_connect_timeout}

接続を確立する時間は、`spring.ai.mcp.client.request-timeout` ではなくトランスポートの接続タイムアウト（connect timeout）によって制限されます。
MCP Java SDK のデフォルトは10秒です。
これに対応する設定プロパティはありません。
接続名を受け取る `McpClientCustomizer<HttpClientMcpTransport.Builder>` Bean を使用して設定してください:

```java
@Bean
McpClientCustomizer<HttpClientMcpTransport.Builder> connectTimeoutCustomizer() {
    return (name, builder) -> builder.connectTimeout(Duration.ofSeconds(2));
}
```

接続タイムアウトは、ホストが応答しないサーバーに対してリクエストが待機する時間を決定します。
ツールを解決する最初のリクエストは接続タイムアウトの間待機し、その後サーバーは `unreachable-cool-down` 時間の間放置されます。
接続タイムアウトを短く設定することで、その最初の待機時間を短縮できます。

::: info
接続タイムアウトはトランスポートビルダー上で設定してください。
`customizeClient(…)` または `clientBuilder(…)` を通じて JDK `HttpClient` ビルダーに設定された接続タイムアウトは、トランスポートの値で上書きされます。
:::

## STDIO 接続 {#mcp-modern-stdio-connections}

STDIO 接続は、Streamable-HTTP 接続と同様に `protocol=MODERN` を設定することでモダンプロトコルを使用します:

```yaml
spring:
  ai:
    mcp:
      client:
        stdio:
          connections:
            files:
              command: java
              args:
                - -jar
                - files-mcp-server.jar
              protocol: MODERN
              client-scope: SHARED
              listen: true
```

::: info
モダン STDIO 接続は Spring AI `2.1.1` 以降で利用可能です。
`protocol` プロパティのない STDIO 接続は、レガシープロトコルのままになります。
:::

`command`、`args`、`env` プロパティは、すべての STDIO 接続共通のものです（[Stdio トランスポートプロパティ](./transports.md#_stdio_transport_properties) を参照。そこに記載されている Windows に関する注意事項も同様に適用されます）。
`servers-configuration` ファイルの接続もモダンにすることができ、そのエントリは `protocol`、`clientScope`、`listen` キーを受け取ります。
ファイル内では、`"protocol": "MODERN"` のように大文字で値を記述します。
モダン STDIO 接続にモダン Streamable-HTTP 接続と同じ名前を付けることはできません。名前は接続の設定を選択し、ツールのプレフィックスとなるため、重複すると起動に失敗します。

モダン STDIO 接続は、以下の点で Streamable-HTTP 接続と異なります:

- **起動:** サーバープロセスはアプリケーションの起動時に開始され、アプリケーションコンテキストがクローズされたときに終了します。
  サーバープロセスを開始できない場合、起動は失敗します。
- **クライアントスコープ:** すべてのモダン接続と同様にデフォルトは `PER_REQUEST` であるため、チャットリクエストごとにツールが1回一覧取得されます。
  通常、ローカルのサーバープロセスはアプリケーションの単一のアイデンティティの下で動作するため、`client-scope=SHARED` が適しています。1つのクライアントがツール一覧を保持し、サーバーが変更を通知したときに `listen=true` によってそれが破棄されます。
- **アイデンティティ:** HTTP リクエストが存在しないため、`McpHttpRequestCustomizer` Bean および `McpHttpAuthorizationErrorHandler` Bean は適用されません。
  サーバーが必要とする認証情報は、接続の `env` で渡してください。
- **サーバープロセスの終了:** プロセスが終了しても再起動されることはありません。
  次にサーバーへ問い合わせるツール一覧取得では、到達不能なサーバーのツールと同様にそのツールが除外され、他の接続のツールは引き続き利用可能です。
  保持されたツール一覧（[ツール一覧取得](#_tool_listings) を参照）は、その `ttlMs` が経過するか破棄されるまでツールを提供し続けますが、そのうちのいずれかを呼び出すと失敗します。
  `listen=true` を設定している場合、プロセス終了に伴いリッスンストリームも終了するため、保持されていた一覧はプロセス終了後直ちに破棄されます。

`McpClientCustomizer<StdioMcpClientTransport.Builder>` Bean は、サーバープロセスが開始される前に接続のトランスポートをカスタマイズします。
以下の例は、サーバープロセスが標準エラー出力に書き込んだ内容（SDK はデフォルトで `INFO` レベルでログ出力します）をアプリケーションのロガーに転送します:

```java
@Bean
McpClientCustomizer<StdioMcpClientTransport.Builder> serverErrorOutput() {
    return (connectionName, builder) -> builder
        .stderrConsumer(line -> logger.debug("[{}] {}", connectionName, line))
        .shutdownTimeout(Duration.ofSeconds(2));
}
```

## その他のトランスポート {#_other_transports}

独自のトランスポートを介してモダンサーバーに接続するには、`List<NamedModernClientMcpTransport>` Bean を定義します。
リスト内の各トランスポートはモダン接続となり、同一の `SyncMcpToolCallbackProvider` Bean（`type=ASYNC` の場合は `AsyncMcpToolCallbackProvider`）がそのツールを返します。
プロパティで構成された同じ名前の接続が存在しない限り、接続はリクエストごとにクライアントを持ちます。同名の接続が存在する場合は、そのトランスポートはその接続の `client-scope` を引き継ぎます。

以下の例は、MCP Java SDK の `StdioMcpClientTransport` を使用して、ストリームのペアを介してモダンサーバーに接続します:

```java
@Bean
StdioMcpClientTransport pipedTransport(InputStream fromServer, OutputStream toServer) {
    return StdioMcpClientTransport.builder(fromServer, toServer).start();
}

@Bean
List<NamedModernClientMcpTransport> pipedTransports(StdioMcpClientTransport pipedTransport) {
    return List.of(new NamedModernClientMcpTransport("piped", pipedTransport));
}
```

クライアントはトランスポートを所有しないため、トランスポートは独自の Bean として定義されます。
Spring は、アプリケーションコンテキストがクローズされたときにそれをクローズします。