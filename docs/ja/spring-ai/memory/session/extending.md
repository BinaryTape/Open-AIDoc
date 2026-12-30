# 拡張ポイント

セッションとはログであり、それに関するいくつかのルールです。
このページでは、Spring AIを変更することなくこれらのルールに基づいて構築できるものについて説明します。独自のイベントタイプ、ログから導出される状態、セッションAdvisorの前後に配置するAdvisor、デコレートされたサービス、独自のストアなどがあります。

::: tip コミュニティ: Spring AI Session Extensions
コミュニティによってメンテナンスされているプロジェクトである [Spring AI Session Extensions](https://spring-ai-community.github.io/spring-ai-session-extensions/latest-snapshot/) は、これらの拡張ポイントのみに基づいて構築されています。
その[ターンステータス](https://spring-ai-community.github.io/spring-ai-session-extensions/latest-snapshot/turn/turn-status/)は独自のイベントタイプ、最新のイベントとしての状態、バージョンチェック付きの追加（append）を使用しており、その[ターンAdvisor](https://spring-ai-community.github.io/spring-ai-session-extensions/latest-snapshot/turn/chat-client/)はセッションAdvisorの前後に配置されます。
:::

## 独自のイベントタイプ {#session-extending-event-types}

イベントタイプとは名前です。
`EventType.of(name)` でイベントタイプを取得でき、すべてのストアがそれを保持します。

```java
static final EventType AUDIT = EventType.of("ACME.AUDIT");

sessionService.appendEvent(SessionEvent.builder()
    .sessionId(sessionId)
    .type(AUDIT)
    .payload("action", "exported")
    .build());

// そのタイプのすべてのイベント（古い順）
List<SessionEvent> audits = sessionService.getEvents(sessionId,
    EventFilter.builder().eventTypes(Set.of(AUDIT)).build());
```

- 名前は大文字の英字、数字、`_`、`.` で構成され、英字で始まり、最大64文字です。
- 上記の `ACME.` のように、独自のプレフィックスで始めてください。
  Spring AIは将来のリリースでイベントタイプを追加する可能性があり、プレフィックスを付けることで独自のイベントタイプと区別できます。
- データは、JSONとして保存されるMapであるペイロード（payload）に格納されます。
- 独自のタイプのイベントは会話の一部ではありません。
  セッションAdvisorやコンパクション（compaction）による読み取りである `EventFilter.active()` はメッセージイベントのみを選択するため、このようなイベントがモデルに送信されることはなく、コンパクションによって読み取られたり対象になったりすることもありません。
- 上記のように、独自のイベントはログ全体から読み取ってください。
  アクティブビュー（active view）はそれらを探す場所ではありません。`activeView(true)` を指定したフィルターは、最新のコンパクション後に追加されたもののみを返します。
- すべてのイベントと同様に、セッションが存在する限り変更されたり削除されたりすることはありません。

## 最新のイベントとしての状態 {#session-extending-state}

ログは追加専用（append-only）であるため、変化する状態は更新されるフィールドではありません。
それはあるタイプの最新のイベントです（誰がセッションを保持しているか、何を待っているか、どれだけ使用したかなど）。
これを読み取るには、タイプごとに1回読み取ります。

```java
List<SessionEvent> newest = sessionService.getEvents(sessionId,
    EventFilter.builder().eventTypes(Set.of(CLAIM)).lastN(1).build());
```

状態を書き込む際は、同時に同じ状態を読み取る別のライター（書き込み処理）に対して安全でなければなりません。
バージョンを指定した `appendEvents` がそれを行います。[楽観的同時実行制御（Optimistic concurrency）](./concepts.md#optimistic-concurrency)で説明されているように、バージョンが読み取られて以降ログが変更されていない場合にのみ追加します。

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

1. まずバージョンを取得します。
2. 次に、判定が依存するデータを取得します。
3. `false` は、その間に別のライターが追加したことを意味します。再読み取りして再判定します。
4. 試行回数を制限します。絶えず変動するログによって呼び出し元を永久に待たせてはなりません。

これを安全にする3つのルールがあります。

- **状態イベントは、バージョンチェック付きの `appendEvents` でのみ書き込む。**
  同じバージョンで追加しようとする複数のライターのうち、確実に追加されるのは1つだけです。
  すべてのストアがこれを保証しており、リポジトリのコントラクトテスト（contract tests）でも検証されています。
  通常の `appendEvent` にはチェックがなく常に追加されるため、あるライターが状態イベントにそれを使用すると、すべてのライターに対するルールが破綻します。
- **囲んでいるトランザクションの外側で実行する。**
  自動構成される `JdbcSessionRepository` は、トランザクションマネージャーが同じ `DataSource` 上にある場合、アプリケーションのトランザクションマネージャー内で実行されるため、呼び出し元のトランザクションにはその内部で行われたセッション呼び出しが含まれます。
  MySQLやMariaDBのデフォルトであるREPEATABLE READ以上の分離レベルを持つトランザクション内部では、読み取られたバージョンにはその間に別のライターがコミットした内容が反映されません。
  その結果、すべての試行で同じ古いバージョンが読み取られて失敗し、一部のデータベースでは `false` を返す代わりに競合に敗れた書き込みが例外をスローします。
- **別の状態イベントだけでなく、あらゆる追加によってバージョンが進むことを想定する。**
  これには、メモリAdvisorが保存するメッセージやコンパクションも含まれます。
  そのため、ループは状態を再度読み取り、最初の `false` で諦めないように設計されています。

## セッションAdvisorの前後に配置するAdvisor {#session-extending-advisors}

独自のアドバイザー（Advisor）の位置付けは、他のAdvisorの順序（order）によって決まります。
orderの値が小さいほど、より外側で実行されます。

| Advisor | Order | 実行動作 |
| --- | --- | --- |
| `SessionTurnAdvisor.DEFAULT_ORDER` | `HIGHEST_PRECEDENCE + 200` | `ChatClient` の呼び出しごとに1回、ツール呼び出しループの外側で実行。 |
| `ToolCallingAdvisor.DEFAULT_ORDER` | `HIGHEST_PRECEDENCE + 300` | ループそのもの。 |
| `SessionMemoryAdvisor.DEFAULT_ORDER` | `HIGHEST_PRECEDENCE + 1000` | ループのラウンドごとに1回。 |

したがって、`SessionTurnAdvisor.DEFAULT_ORDER` より小さいorderを持つAdvisorは、セッションAdvisorを含むターン全体を参照し、ループのorderより大きいAdvisorは各ラウンドで実行されます。
上記の表はデフォルト値を示しています。
ツール呼び出しループを別のorderで登録するとその境界も一緒に移動し、ループを持たない `ChatClient` にはラウンドがありません。

`SessionContexts` は、セッションAdvisorが読み取る内容をAdvisorコンテキストから読み取るため、独自のAdvisorもセッションAdvisorとまったく同じようにセッションの名前付けと作成を行うことができます。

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

1. 呼び出しのセッションID。呼び出しにセッションIDがない場合は `IllegalStateException` が発生します。
2. `SessionTurnAdvisor` より前に実行されるAdvisorは、同じメタデータを使用してセッション自体を作成します。

これはブロッキングパスです。
`adviseStream` では、ターン後の処理は返されるFlux内（例えば `doOnComplete` など）に記述します。`chain.nextStream(request)` の後に配置されたコードは、ターンの前であるFluxの組み立て時に実行されます。

コンテキストキーは `SessionMemoryAdvisor` の定数です。これには、[コンテキストキー](./chat-client.md#session-chat-client-keys)に記載されているように、セッションID、セッションメタデータ、およびメモリAdvisorがリクエストと応答のために保存したイベントのIDが含まれます。

## サービスのデコレート {#session-extending-service}

`SessionService` はインターフェースであり、セッションAdvisorはこれを受け取ります。
デコレーターを使用すると、すべての読み取りと書き込みに対して横断的関心事（例えば認可など）を追加できます。
Spring Bootでは、`SessionServiceDecorator` Beanを宣言します。

```java
@Bean
SessionServiceDecorator authorizingSessionService() {
    return sessionService -> new AuthorizingSessionService(sessionService);
}
```

- **デコレーターは自動構成されたサービスにのみ適用されます。**
  Spring AIは、コンテキストがJDBCスターターによって提供される単一の `SessionRepository` Beanを保持している場合に、このサービスを作成します。
  独自の `SessionService` Beanを定義するとそれが置き換えられ、`InMemorySessionRepository` 上に手動で構築したサービスも同様です。デコレーターはどちらにも適用されないため、そのようなサービスは自身でラップしてください。
- **最後のデコレーターが最も外側になります。**
  デコレーターはBeanの順序で適用されます。最初のデコレーターがサービス自体をラップし、次のデコレーターがその結果をラップします。
  そのため、呼び出しはまず最後のデコレーターを通過します。
  他のデコレーターよりも前にチェックを行う必要があるデコレーターには、最も低い優先順位（lowest precedence、値としては最大）を割り当ててください。

## 独自のストア {#session-extending-repository}

[リポジトリの実装](../../integrations/stores/session-jdbc.md#session-jdbc-custom)では、`SessionRepository` の規約（contract）について説明しています。
`spring-ai-test` の `AbstractSessionRepositoryContractTests` がこれを検証します。これをサブクラス化し、自身のリポジトリを返してください。
そのテストには、ストアが遵守しなければならないこのページのルールが含まれています。独自のイベントタイプがストアを通過すること（最大長の名称を含む）、タイプ別の読み取りがそのタイプのイベントを返すこと、および同じバージョンで追加しようとする複数のライターのうち正確に1つだけが追加されることなどがテストされます。