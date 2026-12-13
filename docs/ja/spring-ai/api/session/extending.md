# 拡張ポイント

セッションは、ログとそれに関するいくつかのルールで構成されています。
本ページでは、Spring AIを変更することなくこれらのルールに基づいて構築できるもの（独自のイベントタイプ、ログから導出される状態、セッションアドバイザーの前後で動作するアドバイザー、デコレートされたサービス、独自のストア）について説明します。

## 独自のイベントタイプ {#session-extending-event-types}

イベントタイプとは名前のことです。
`EventType.of(name)` でイベントタイプを取得でき、すべてのストアがそれを保持します。

```java
static final EventType AUDIT = EventType.of("ACME.AUDIT");

sessionService.appendEvent(SessionEvent.builder()
    .sessionId(sessionId)
    .type(AUDIT)
    .payload("action", "exported")
    .build());

// 該当タイプのすべてのイベント（古い順）
List<SessionEvent> audits = sessionService.getEvents(sessionId,
    EventFilter.builder().eventTypes(Set.of(AUDIT)).build());
```

- 名前は大文字の英字、数字、`_`、`.` で構成され、英字で始まり、最大64文字です。
- 上記の `ACME.` のように、独自のプレフィックスで始めてください。
  Spring AIは将来のリリースでイベントタイプを追加する可能性があるため、プレフィックスを付けることでそれらと区別できます。
- データはペイロード（JSONとして保存されるマップ）に入ります。
- 独自のタイプのイベントは会話の一部ではありません。
  セッションアドバイザーおよびコンパクション（compaction）の読み取り処理である `EventFilter.active()` はメッセージイベントのみを選択するため、このようなイベントがモデルに送信されることはなく、コンパクションがそれを読み取ったり対象に含めたりすることもありません。
- 独自イベントは、上記のようにログ全体から読み出してください。
  アクティブビューはそれらを探す場所ではありません。`activeView(true)` を指定したフィルターは、最新のコンパクション後に追加されたもののみを返します。
- すべてのイベントと同様に、セッションが存在する限り変更や削除は行われません。

## 最新イベントとしての状態 {#session-extending-state}

ログは追記専用（append-only）であるため、変化する状態は更新されるフィールドではありません。
それは特定タイプの最新イベントです。誰がセッションを保持しているか、何を待機しているか、どれだけリソースを使用したか、などです。
これを読み取るには、タイプを指定して1回読み出します。

```java
List<SessionEvent> newest = sessionService.getEvents(sessionId,
    EventFilter.builder().eventTypes(Set.of(CLAIM)).lastN(1).build());
```

状態を書き込む際は、同時に同じ状態を読み取った別のライターに対して安全でなければなりません。
バージョンを指定する `appendEvents` がこれを実現します。[Optimistic concurrency](./concepts.md#optimistic-concurrency)（楽観的並行性制御）で説明されているように、バージョンを読み取ってからログが変更されていない場合にのみ追記を行います。

```java
for (int attempt = 0; attempt < 3; attempt++) {
    long version = sessionService.getEventVersion(sessionId); // (1)
    Optional<SessionEvent> current = newestClaim(sessionId); // (2)
    if (current.isPresent() && !isFree(current.get())) {
        throw new IllegalStateException("The session is taken");
    }
    SessionEvent claim = SessionEvent.builder().sessionId(sessionId).type(CLAIM).payload("owner", me).build();
    if (sessionService.appendEvents(sessionId, List.of(claim), version)) { // (3)
        return;
    }
}
throw new IllegalStateException("The session kept changing"); // (4)
```

1. まずはバージョンを取得します。
2. 次に、判定の根拠となる情報を取得します。
3. `false` はその間に別のライターが追記したことを意味します。再度読み取り、再判定します。
4. 試行回数を制限します。更新が続くログによって呼び出し元が永久にブロックされてはなりません。

3つのルールによってこれが安全になります。

- **状態イベントの書き込みには、バージョンチェックを行う `appendEvents` のみを使用する。**
  同じバージョンで追記を試みる複数のライターのうち、追記されるのは厳密に1つだけです。
  すべてのストアがこれを保証し、リポジトリのコントラクトテスト（contract test）で検証されます。
  通常の `appendEvent` はチェックを行わず常に成功するため、状態イベントにこれを使用するライターが1つでもあると、すべてのライターに対するルールが破綻します。
- **外側のトランザクションの範囲外で実行する。**
  自動構成される `JdbcSessionRepository` は、アプリケーションのトランザクションマネージャーが同じ `DataSource` 上にある場合、そのマネージャー内で実行されるため、呼び出し元のトランザクションには内部で行われたセッション呼び出しが含まれます。
  MySQLやMariaDBでデフォルトとなっているREPEATABLE READ以上の分離レベルを持つトランザクション内では、バージョンの読み取り時に別のライターがその間にコミットした内容が見えません。
  その結果、すべての試行で同じ古いバージョンが読み取られて失敗し、一部のデータベースでは競合に敗れた書き込みが `false` を返す代わりに例外をスローします。
- 別の状態イベントだけでなく、**あらゆる追記によってバージョンが進むことを想定する**（メモリアドバイザーが保存するメッセージや、コンパクションなど）。
  そのため、ループ処理では最初の `false` で諦めずに状態を再読み込みします。

## セッションアドバイザーの前後で動作するアドバイザー {#session-extending-advisors}

独自のアドバイザーは、他のアドバイザーの順序（order）に基づいて実行順序が決まります。
オーダー値が小さいほど、より外側で実行されます。

| Advisor | Order | Runs |
| --- | --- | --- |
| `SessionTurnAdvisor.DEFAULT_ORDER` | `HIGHEST_PRECEDENCE + 200` | `ChatClient` の呼び出しごとに1回、ツール呼び出しループの外側で実行。 |
| `ToolCallingAdvisor.DEFAULT_ORDER` | `HIGHEST_PRECEDENCE + 300` | ループ自体。 |
| `SessionMemoryAdvisor.DEFAULT_ORDER` | `HIGHEST_PRECEDENCE + 1000` | ループのラウンドごとに1回。 |

したがって、`SessionTurnAdvisor.DEFAULT_ORDER` より小さいオーダーを持つアドバイザーはセッションアドバイザーを含むターン全体を参照し、ループより大きいオーダーを持つアドバイザーは各ラウンドで実行されます。
上記の表はデフォルト値を示しています。
ツール呼び出しループを別のオーダーで登録した場合はその境界も一緒に移動し、ループを持たない `ChatClient` にはラウンドが存在しません。

`SessionContexts` はセッションアドバイザーが読み取る内容をアドバイザーコンテキストから読み取るため、独自のアドバイザーでもセッションアドバイザーとまったく同じようにセッションの名前付けや作成を行うことができます。

```java
public ChatClientResponse adviseCall(ChatClientRequest request, CallAdvisorChain chain) {
    String sessionId = SessionContexts.sessionId(request.context()); // (1)
    sessionService.findOrCreate(SessionContexts.createRequest(sessionId, request.context())); // (2)
    // ... ターンの前
    ChatClientResponse response = chain.nextCall(request);
    // ... ターンの後
    return response;
}
```

1. 呼び出しのセッションID。呼び出しにセッションIDがない場合は `IllegalStateException` がスローされます。
2. `SessionTurnAdvisor` より前に実行されるアドバイザーは、同じメタデータを使用してセッション自体を作成します。

これはブロッキング処理のパスです。
`adviseStream` では、ターンの後の処理は返却されるFlux内（例: `doOnComplete`）に配置する必要があります。`chain.nextStream(request)` の後に置かれたコードは、ターン前であるFluxのアセンブル時に実行されるためです。

コンテキストキーは `SessionMemoryAdvisor` の定数です。これには、[Context keys](./chat-client.md#session-chat-client-keys)（コンテキストキー）に記載されているように、セッションID、セッションメタデータ、およびメモリアドバイザーがリクエストと応答に対して保存したイベントのIDが含まれます。

## サービスのデコレート {#session-extending-service}

`SessionService` はインターフェースであり、セッションアドバイザーはこれを受け取ります。
デコレーターを使用すると、すべての読み取りおよび書き込みに対して認可などの横断的関心事（cross-cutting concern）を追加できます。
Spring Bootでは、`SessionServiceDecorator` Beanを宣言します。

```java
@Bean
SessionServiceDecorator authorizingSessionService() {
    return sessionService -> new AuthorizingSessionService(sessionService);
}
```

- **デコレーターは自動構成されたサービスにのみ適用されます。**
  Spring AIは、コンテキスト内に `SessionRepository` Beanが厳密に1つだけ存在する場合（JDBCスターターによって提供される場合など）にサービスを作成します。
  独自の `SessionService` Beanを定義した場合や、`InMemorySessionRepository` 上に手動で構築したサービスはこれを置き換えます。どちらの場合もデコレーターは適用されないため、そのようなサービスは自身でラップする必要があります。
- **最後のデコレーターが最も外側になります。**
  デコレーターはBeanの順序で適用されます。最初のデコレーターがサービス自体をラップし、後続のデコレーターがその結果を順次ラップします。
  したがって、呼び出しはまず最後のデコレーターを通過します。
  他のデコレーターよりも前にチェックを行う必要があるデコレーターには、最も低い優先順位（lowest precedence）を指定してください。

## 独自のストア {#session-extending-repository}

[リポジトリの実装](./jdbc.md#session-jdbc-custom) では、`SessionRepository` のコントラクト（規約）について説明しています。
`spring-ai-test` の `AbstractSessionRepositoryContractTests` がこれを検証します。これをサブクラス化し、独自のリポジトリを返却するように実装してください。
そのテストには、ストアが遵守すべき本ページのルールが含まれています。独自のイベントタイプがストアを通過すること（最長文字数の名前を含む）、タイプによる読み出しがそのタイプのイベントを返すこと、同じバージョンで追記を試みる複数のライターのうち厳密に1つだけが追記されること、などです。