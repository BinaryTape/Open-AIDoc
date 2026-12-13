---
title: "セッションの概念"
---

# セッションの概念 {#_title}

会話がどのように保存され、読み取られるかを説明する4つの概念があります。それは、セッション、そのイベント、それらが形成するターン、そしてモデルに見えるログのビューです。

![The core session types](/spring-ai/session/session-core-classes.svg)

## セッション {#session-concepts-session}

`Session` は、1つの継続的な会話のアイデンティティです。
メタデータのみを保持する不変の値（immutable value）であり、イベントは個別に保存され、オンデマンドで読み取られます。

| フィールド | 説明 |
| --- | --- |
| `id` | セッションの識別子。リクエストで指定されたもの、またはランダムなUUID。 |
| `createdAt` | セッションが作成された日時。 |
| `expiresAt` | セッションの有効期限。サービスによって作成されたセッションには常に設定されます。リクエストの `timeToLive`、またはサービスのデフォルトである60日です。直接構築された `Session` には設定されないため、ビルダーで設定しない限り期限切れになることはありません。 |
| `metadata` | 任意のメタデータ。所有者、エージェント属性、タグ、およびアプリケーションが追加する任意のもの。 |

セッションには所有者フィールドはありません。
誰に属しているかはメタデータの属性であり、Spring Sessionのプリンシパル名インデックスの形式をとります。すべてのストアは `SessionAttributes.PRINCIPAL_NAME` をインデックス付けするため、`findByMetadata(SessionAttributes.PRINCIPAL_NAME, "alice")` でユーザーのセッションを一覧表示できます。
`SessionAttributes.AGENT_NAME`、`AGENT_VERSION`、および `AGENT_MODEL` は、セッションが実行するエージェントを一覧表示やUI向けにラベル付けします。`SessionAttributes.agentName(session)` でそれらを読み戻します。

```java
Session session = sessionService.create(CreateSessionRequest.builder()
    .id("session-abc")                       // オプション: 指定しない場合はランダムなUUID
    .timeToLive(Duration.ofDays(7))          // オプション: 指定しない場合はサービスのデフォルト
    .metadata(SessionAttributes.PRINCIPAL_NAME, "alice")
    .metadata(SessionAttributes.AGENT_NAME, "support")
    .build());
```

すでに使用されているIDに対して `create` を行うと `SessionAlreadyExistsException` がスローされ、既存のセッションには変更が加えられません。同じIDを同時に作成しようとする2つの呼び出し元がある場合、1つはセッションを取得し、もう1つは例外を受け取るため、2番目の呼び出し元は最初の呼び出し元が作成したものを読み取ることができます。

## SessionEvent {#session-concepts-event}

`SessionEvent` は `EventType` を持つ不変の値です。
`MESSAGE` イベントはSpring AIの `Message` をラップし、メッセージが意図的に省略しているもの（アイデンティティ、所有権、順序、フレームワークフラグ）のみを追加します。
それ以外のすべてのイベントタイプは、同じログ内にランタイム状態を記録し、メッセージの代わりに `payload` マップにデータを保持します。

| フィールド | 説明 |
| --- | --- |
| `id` | イベントのアイデンティティ。デフォルトではランダムなUUID。イベントIDはセッション間で一意です。 |
| `sessionId` | イベントが属するセッション。 |
| `timestamp` | イベントが記録された日時。デフォルトでは `Instant.now()`。 |
| `type` | イベントが記録する内容。会話メッセージの場合はデフォルトである `MESSAGE`。 |
| `message` | `MESSAGE` イベントのSpring AIメッセージ。メッセージを持たないイベントで `getMessage()` を呼び出すと例外がスローされます。事前に `hasMessage()` でテストしてください。 |
| `payload` | メッセージではないイベントのJSONシリアライズ可能なデータ。メッセージイベントの場合は空です。 |
| `metadata` | `METADATA_SYNTHETIC`、`METADATA_COMPACTION_SOURCE`、`METADATA_COMPACTION_ID` などのフレームワークフラグ、およびアプリケーションが追加する任意のもの。 |

イベントは一度追加されると決して変更されません。
コンパクション（Compaction）はイベントにフラグを立てたり移動したりしません。以降のビューを定義する `COMPACTION` イベントを追加します（[アクティブビュー](#session-concepts-view)を参照）。

```java
// 現在のタイムスタンプを持つメッセージイベント
SessionEvent event = SessionEvent.builder()
    .sessionId(sessionId)
    .message(new UserMessage("Hello"))
    .build();

// メタデータと決定論的なタイムスタンプを持つイベント
SessionEvent custom = SessionEvent.builder()
    .sessionId(sessionId)
    .timestamp(Instant.parse("2026-06-01T12:00:00Z"))
    .message(new AssistantMessage("Response"))
    .metadata("model", "gpt-5")
    .build();

// アプリケーション独自のイベント: メッセージはなく、代わりにペイロードを持つ
SessionEvent progress = SessionEvent.builder()
    .sessionId(sessionId)
    .type(EventType.of("MY_APP.PROGRESS"))
    .payload("step", "research")
    .build();
```

### イベントタイプ {#_event_types}

`EventType` はオープンです。タイプはその名前そのものです。
既知のタイプは、会話メッセージである `MESSAGE` と、ペイロードが `CompactionBoundary` であるコンパクション境界の `COMPACTION` です。
アプリケーションは `EventType.of("MY_APP.PROGRESS")` を使用して独自のタイプを定義します。大文字、数字、アンダースコア、ドットを使用でき、最大64文字です。
すべてのストアはこの名前を保持し、どのタイプでもタイプによるフィルタリングが機能します。プロンプトのアセンブリとコンパクションに参加するのは `MESSAGE` イベントのみです。

`EventType.canCarryMessage()` は、そのタイプのイベントがメッセージを保持できるかどうかを示します。
`SessionService.getMessages()` および `getActiveMessages()` は、メッセージを保持しないイベントをスキップします。

### メッセージタイプ {#_message_types}

| メッセージ | 合成（Synthetic） | 意味 | コンパクション |
| --- | --- | --- | --- |
| `UserMessage` | いいえ | 実際のユーザー入力。ターンを開始します | そのターンとともにカバーされます |
| `AssistantMessage` | いいえ | ツール呼び出しを伴うまたは伴わない、エージェントの返答 | そのターンとともにカバーされ、ツール結果から分離されることはありません |
| `ToolResponseMessage` | いいえ | ツールの出力 | そのターンとともにカバーされます |
| `SystemMessage` | いいえ | 保存されたシステムプロンプト: 会話ではなく構成。保存はオプトインです | 最新のものがビューの先頭に固定（pin）され、以前のものはカバーされます。要約されることはありません。[システムメッセージ](./system-messages.md)を参照してください |
| `UserMessage` | はい | 要約ターンを開始するシャドウプロンプト | 通常のウィンドウによって固定（pin）されます。次の要約によって置換され、カバーされます |
| `AssistantMessage` | はい | 要約ターンを終了する要約 | 上記と同様。そのテキストは前回の要約として次の要約に入力されます |

`SessionEvent.isSynthetic()` は、コンパクションによって書き込まれたイベントに対して `true` になります。`EventFilter.excludeSynthetic(true)` は、読み取り時にそれらを非表示にします。

## ターン {#session-concepts-turn}

ターンは会話のアトミックな単位です。1つのユーザーメッセージと、次のユーザーメッセージまでのすべて（つまり、アシスタントの返答、ツールの呼び出し、およびツールの結果）で構成されます。
これは[チャットメモリ](../chat-memory.md)がエビクト（破棄）する単位でもあり、ツールラウンドを伴う1回の `ChatClient` 呼び出しに相当します。その中の1回のモデル呼び出しをラウンドと呼びます。

```text
Turn 1: [USER "What is Spring AI?"]  [ASSISTANT "Spring AI is..."]
Turn 2: [USER "Can it use tools?"]   [ASSISTANT (tool call)]  [TOOL result]  [ASSISTANT "Yes, ..."]
Turn 3: [USER "Show me an example"]  [ASSISTANT "Here is..."]
```

メッセージ数ではなくターン単位で処理することにより、コンパクションによってツール呼び出しとその結果が分割されたり、返答を促した質問を保持したまま返答のみがカバーされたりするのを防ぎます。
読み取りも同じルールに従います。`lastN` ウィンドウは、該当するターンの開始位置まで遡って拡張されるため（`SessionEvent.isTurnStart()` がユーザーメッセージをマークします）、ウィンドウから構築されたプロンプトがターンの途中で始まることもありません。
`CompactionRequest.currentTurnCount()` は合成（synthetic）ではないユーザーメッセージをカウントするため、要約ターンのシャドウプロンプトが `TurnCountTrigger` の認識するカウントをつり上げることはありません。

## アクティブビュー {#session-concepts-view}

ログは追記専用（append-only）です。イベントは一度追加されると、編集、移動、フラグ付けされることはありません。
時間とともに変化するのは**ビュー（view）**、つまりモデルに送信されるログの部分です。
コンパクションは、ビューの開始となるイベントをIDで指定する `COMPACTION` 境界イベントを追加します。これには、固定されたイベント（最新の保存されたシステムメッセージ、プレーンウィンドウの場合は以前の要約）、カバーされた内容の代わりとなる要約イベント、および保持された最近のイベントが含まれます。
境界より後に追加されたものはすべてビューにも含まれます。それ以外の境界前のものはすべて**カバー（covered）**されます。

![The lifecycle of an event](/spring-ai/session/session-event-lifecycle.svg)

- **ビュー内（In the view）:** コンテキストウィンドウの一部。
- **カバー済み（Covered）:** 最新の境界で指定されていないもの。古いターン、新しいものに置き換えられた保存済みシステムメッセージ、または新しい要約に置き換えられた要約などです。
  後続の境界は、自身がコンパクションしたビューのイベントのみを指定するため、一度カバーされたイベントはカバーされたままになります。
  イベントはログ内に残り続け、`EventFilter.all()` で引き続き読み取ることができます。
- **削除済み（Gone）:** `delete` または `deleteExpiredSessions` によってセッション全体が削除された場合のみ。
  コンパクションが削除を行うことはありません。

ビューはプロジェクション（投影）です。
`EventFilter.active()` による読み取りは、最新の境界が指定するイベントをその順序で返し、その後にそれ以降に追加されたすべてのイベントを返します。`CompactionBoundary.project(log)` がその参照実装です。
ビューは会話そのものです。境界はメッセージイベントを指定するため、境界より前にログ記録された他のタイプのイベントはビューに含まれませんが、境界より後にログ記録されたものは含まれます。
ランタイム状態は、ビューを使わずに `eventTypes` を使用してログから直接読み取ります。

## SessionService {#session-concepts-service}

`SessionService` は、アプリケーションやアドバイザーが使用するAPIです。`DefaultSessionService` が `SessionRepository` 上にそれを実装しています。
任意のインテグレーション、独自のループ、または `ChatClient` アドバイザーによって駆動される、作成からクリーンアップまでのセッション:

![A session from creation to cleanup](/spring-ai/session/session-lifecycle-sequence.svg)

```java
SessionService sessionService = DefaultSessionService.builder()
    .sessionRepository(InMemorySessionRepository.builder().build())
    .defaultTimeToLive(Duration.ofDays(30))    // デフォルトは60日
    .allowSystemMessages(false)                // デフォルト値。システムメッセージを参照
    .build();

// 1. 作成
Session session = sessionService.create(CreateSessionRequest.builder().build());

// 2. イベントの追加。ショートハンドはMessageをSessionEventにラップします
sessionService.appendMessage(session.id(), new UserMessage("What is Spring AI?"));
sessionService.appendMessage(session.id(), new AssistantMessage("Spring AI is..."));

// 3. アクティブビュー（プロンプト用メッセージとして）
List<Message> history = sessionService.getActiveMessages(session.id());

// 4. ログ全体（イベントとして）
List<SessionEvent> log = sessionService.getEvents(session.id(), EventFilter.all());

// 5. トリガーが発火したときのコンパクション
sessionService.compact(session.id(), new TurnCountTrigger(20),
        WindowCompactionStrategy.builder().lastTurns(10).build());

// 6. 単一セッションの削除、またはスケジューラーからすべての期限切れセッションを削除
sessionService.delete(session.id());
int removed = sessionService.deleteExpiredSessions(Instant.now());
```

| メソッド | 説明 |
| --- | --- |
| `create(CreateSessionRequest)` | リクエストのID、有効期限（time to live）、およびメタデータを使用してセッションを作成します。すでに使用されているIDの場合は `SessionAlreadyExistsException` をスローします。 |
| `findOrCreate(CreateSessionRequest)` | リクエストのIDを持つセッションを取得し、存在しない場合はリクエストから作成します。初回利用時の同時実行下でも安全であり、保存済みのセッションが優先されます。 |
| `findById(id)` | セッション、または `null`。 |
| `findByMetadata(name, value)` | インデックス付きキーの下にその値をメタデータとして持つセッション群（古い順）。 |
| `appendEvent(event)`, `appendMessage(id, message)` | ログにイベントを追加します。`allowSystemMessages(true)` が設定されていない限り、`SystemMessage` は拒否されます。 |
| `appendEvents(id, events, expectedVersion)`, `getEventVersion(id)` | ログのバージョンが読み取った時点のもののままである場合にのみ、複数のイベントを一度に追加します。バージョンが進んでいた場合は `false` を返します。バージョンは新しいイベントの追加ごと、およびバッチの成功ごとに1回進みます。[楽観的同時実行制御](#optimistic-concurrency)を参照してください。 |
| `getEvents(id, filter)`, `getEvents(id)` | [フィルター](./event-filter.md)が選択したイベントをログ順に取得します。フィルターがない場合はログ全体を取得します。 |
| `getMessages(id)`, `getActiveMessages(id)` | ログ全体、またはアクティブビューのメッセージ。 |
| `searchEvents(id, query)` | キーワード検索によってログ全体から見つかったメッセージイベントを1ページずつ取得します。[リコール](./recall.md)を参照してください。 |
| `compact(id, trigger, strategy)` | アクティブビューでトリガーを評価し、トリガーが発火したときに戦略を実行して結果を記録します。[コンパクション](./compaction.md)を参照してください。 |
| `delete(id)` | セッションとそのイベントを削除します。廃棄標識（tombstone）はありません。 |
| `deleteExpiredSessions(before)` | 指定された時点より前に期限切れになったすべてのセッションとそのイベントを削除し、削除件数を返します。セッションは自動的には破棄されないため、スケジューラーから呼び出してください。 |

### べき等な追加 {#_idempotent_appends}

すでにコミットされたIDに対する再試行の `appendEvent` は no-op（何もしない操作）となり、エラーや重複は発生せず、ログのバージョンも進みません。
`InMemorySessionRepository` はセッションのイベントでそのIDをチェックします。`JdbcSessionRepository` は挿入前に検索します。
JDBCストアでは、イベントIDがイベントテーブル全体の主キーであるため、別のセッションに属するIDを再利用すると、リプレイとして扱われるのではなく `IllegalStateException` がスローされます。
デフォルトのIDはランダムなUUIDであるため、これが問題になるのは呼び出し元が独自のIDを提供する場合のみです。

### 楽観的同時実行制御 {#optimistic-concurrency}

`SessionRepository.getEventVersion(sessionId)` は、新しいイベントが追加されるたび、および `appendEvents` の呼び出しが成功するたびに進むカウンターです。
どちらも `SessionService` にも同じ意味で存在するため、ログ上に構築されたものはすべて、コンパクションと同じ方法で書き込みを行うことができます。すなわち、バージョンを読み取り、書き込みが依存する対象を読み取った後、`appendEvents(sessionId, events, expectedVersion)` を呼び出し、`false` の場合は再読み取りを行います。
`DefaultSessionService.compact` はこのバージョンを読み取り、次に最新の境界、次にビューを読み取り、戦略の結果から境界と要約イベントを構築して、そのバージョンを `appendEvents(sessionId, events, expectedVersion)` に渡します。
その間に別の書き込み処理によってログが変更された場合、CAS（compare-and-swap）操作は `false` を返します。
新しい境界が追加されていた場合、この結果は破棄されます。すでに存在しないビューに基づいているためです。
通常の追加であった場合、結果はリベースされます。ビューが読み取られて以降に追加されたイベントがそのまま保持対象の末尾に加わり、同じ要約が維持され、書き込みが最大2回再試行されます。
これにより、追加操作によって要約が無駄になることはなく、コンパクションがモデルに見せようとしていた内容をカバーしてしまうこともありません。書き込みを追い越し続けるセッションのみが、次のパスまで処理を中断させます。

### 順序付け {#_ordering}

イベントは実時間（wall-clock）のタイムスタンプではなく、挿入順で返されます。
JDBCリポジトリはこのために単調増加する `seq` カラムを保持しているため、コンパクションが書き込み、コンパクション時刻がタイムスタンプされた要約イベントは、境界が配置した位置に収まります。