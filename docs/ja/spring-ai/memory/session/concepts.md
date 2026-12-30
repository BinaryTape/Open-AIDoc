---
title: "セッションの概念"
---

# セッションの概念 {#_title}

会話がどのように保存され、読み取られるかを説明する4つの概念があります。セッション、そのイベント、それらが形成するターン、そしてモデルから見えるログのビューです。

![コアセッションタイプ](/spring-ai/session/session-core-classes.svg)

## セッション {#session-concepts-session}

`Session` は、1つの継続的な会話のアイデンティティです。
これはメタデータのみを保持するイミュータブルな値です。イベントは個別に保存され、オンデマンドで読み取られます。

| フィールド | 説明 |
| --- | --- |
| `id` | セッションの識別子。リクエストで指定されたもの、またはランダムなUUID。 |
| `createdAt` | セッションが作成された日時。 |
| `expiresAt` | セッションが期限切れになる日時。サービスが作成するセッションには常に設定されます（リクエストの `timeToLive`、またはサービスのデフォルトである60日）。直接構築された `Session` には設定されないため、ビルダーで設定しない限り期限切れになることはありません。 |
| `metadata` | 任意のメタデータ。所有者、エージェント属性、タグ、その他アプリケーションが追加するもの。 |

セッションには所有者フィールドがありません。
誰に属しているかはメタデータの属性であり、Spring Sessionのプリンシパル名インデックスの形式をとっています。すべてのストアが `SessionAttributes.PRINCIPAL_NAME` をインデックス化するため、`findByMetadata(SessionAttributes.PRINCIPAL_NAME, "alice")` でユーザーのセッションを一覧表示できます。
`SessionAttributes.AGENT_NAME`、`AGENT_VERSION`、`AGENT_MODEL` は、一覧表示やUI向けにセッションを実行するエージェントをラベル付けします。`SessionAttributes.agentName(session)` でそれらを読み戻すことができます。

```java
Session session = sessionService.create(CreateSessionRequest.builder()
    .id("session-abc")                       // 任意: 指定しない場合はランダムなUUID
    .timeToLive(Duration.ofDays(7))          // 任意: 指定しない場合はサービスのデフォルト
    .metadata(SessionAttributes.PRINCIPAL_NAME, "alice")
    .metadata(SessionAttributes.AGENT_NAME, "support")
    .build());
```

既に使用されているIDに対して `create` を行うと `SessionAlreadyExistsException` がスローされ、既存のセッションは変更されずにそのまま残ります。同じIDを同時に作成しようとする2つの呼び出し元がある場合、1つはセッションを取得し、もう1つは例外を受け取るため、後者は前者が作成したものを読み取ることができます。

## SessionEvent {#session-concepts-event}

`SessionEvent` は `EventType` を持つイミュータブルな値です。
`MESSAGE` イベントはSpring AIの `Message` をラップし、メッセージが意図的に省略しているもの（アイデンティティ、所有権、順序、フレームワークフラグ）のみを追加します。
それ以外のすべてのイベントタイプは、同じログ内にランタイム状態を記録し、メッセージの代わりに `payload` マップでデータを保持します。

| フィールド | 説明 |
| --- | --- |
| `id` | イベントのアイデンティティ。デフォルトではランダムなUUID。イベントIDはセッション間で一意です。 |
| `sessionId` | イベントが属するセッション。 |
| `timestamp` | イベントが記録された日時。デフォルトは `Instant.now()`。 |
| `type` | イベントが記録するもの。会話メッセージの場合はデフォルトである `MESSAGE`。 |
| `message` | `MESSAGE` イベントのSpring AIメッセージ。メッセージを持たないイベントで `getMessage()` を呼び出すと例外がスローされるため、事前に `hasMessage()` でテストしてください。 |
| `payload` | メッセージではないイベントのJSONシリアライズ可能なデータ。メッセージイベントの場合は空。 |
| `metadata` | `METADATA_SYNTHETIC`、`METADATA_COMPACTION_SOURCE`、`METADATA_COMPACTION_ID` などのフレームワークフラグ、およびアプリケーションが追加するもの。 |

イベントは一度追加されると決して変更されません。
コンパクション（Compaction）によってフラグが立てられたり移動されたりすることはありません。それ以降のビューを定義する `COMPACTION` イベントが追加されます（[アクティブビュー](#session-concepts-view)を参照）。

```java
// 現在のタイムスタンプを持つメッセージイベント
SessionEvent event = SessionEvent.builder()
    .sessionId(sessionId)
    .message(new UserMessage("Hello"))
    .build();

// メタデータと確定的なタイムスタンプを持つイベント
SessionEvent custom = SessionEvent.builder()
    .sessionId(sessionId)
    .timestamp(Instant.parse("2026-06-01T12:00:00Z"))
    .message(new AssistantMessage("Response"))
    .metadata("model", "gpt-5.4-mini")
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
よく知られているタイプは、会話メッセージである `MESSAGE` と、ペイロードが `CompactionBoundary` であるコンパクション境界の `COMPACTION` です。
アプリケーションは `EventType.of("MY_APP.PROGRESS")`（大文字、数字、アンダースコア、ドット、最大64文字）を使用して独自のタイプを定義できます。
すべてのストアが名前を保持し、タイプによるフィルタリングはいずれのストアでも機能します。プロンプトの組み立てとコンパクションに関与するのは `MESSAGE` イベントのみです。

`EventType.canCarryMessage()` は、そのタイプのイベントがメッセージを保持できるかどうかを示します。
`SessionService.getMessages()` および `getActiveMessages()` は、メッセージを保持しないイベントをスキップします。

### メッセージタイプ {#_message_types}

| メッセージ | 合成（Synthetic） | 意味 | コンパクション |
| --- | --- | --- | --- |
| `UserMessage` | いいえ | 実際のユーザー入力。ターンを開始します | ターンとともにカバーされます |
| `AssistantMessage` | いいえ | エージェントの応答（ツール呼び出しの有無を問わない） | ターンとともにカバーされ、ツール結果から分離されることはありません |
| `ToolResponseMessage` | いいえ | ツールの出力 | ターンとともにカバーされます |
| `SystemMessage` | いいえ | 保存されたシステムプロンプト。会話ではなく設定であり、保存はオプトインです | 最新のものがビューの先頭に固定（ピン留め）され、以前のものはカバーされます。要約されることはありません。[System Messages](./system-messages.md) を参照してください |
| `UserMessage` | はい | 要約ターンを開始するシャドウプロンプト | プレーンウィンドウによってピン留めされます。次の要約によって置き換えられ、カバーされます |
| `AssistantMessage` | はい | 要約ターンを終了する要約 | 上記と同様。そのテキストは、以前の要約として次の要約に入力されます |

`SessionEvent.isSynthetic()` は、コンパクションによって書き込まれたイベントに対して `true` になります。`EventFilter.excludeSynthetic(true)` を使用すると、読み取り時にそれらを非表示にできます。

## ターン {#session-concepts-turn}

ターンは会話のアトミックな単位です。1つのユーザーメッセージと、次のユーザーメッセージまでのすべての要素（アシスタントの応答、ツール呼び出し、ツールの結果）で構成されます。
これは[チャットメモリ](../chat-memory.md)がエビクション（破棄）を行う単位でもあり、ツールラウンドを含む1回の `ChatClient` 呼び出しに相当します。その中の1回のモデル呼び出しが1ラウンドとなります。

```text
Turn 1: [USER "What is Spring AI?"]  [ASSISTANT "Spring AI is..."]
Turn 2: [USER "Can it use tools?"]   [ASSISTANT (tool call)]  [TOOL result]  [ASSISTANT "Yes, ..."]
Turn 3: [USER "Show me an example"]  [ASSISTANT "Here is..."]
```

メッセージ数ではなくターン単位で処理を行うことで、コンパクションによってツール呼び出しとその結果が分断されたり、質問を残したままその応答のみがカバーされたりするのを防ぎます。
読み取りも同じルールに従います。`lastN` ウィンドウは、それが該当するターンの開始位置まで遡って拡張されるため（`SessionEvent.isTurnStart()` がユーザーメッセージをマークします）、ウィンドウから構築されたプロンプトがターンの途中で始まることもありません。
`CompactionRequest.currentTurnCount()` は非合成（non-synthetic）のユーザーメッセージをカウントするため、要約ターンのシャドウプロンプトが `TurnCountTrigger` の認識するカウントを不必要に増加させることはありません。

## アクティブビュー {#session-concepts-view}

ログは追加専用（アペンドオンリー）です。イベントは一度追加されると、編集、移動、フラグ設定されることはありません。
時間の経過とともに変化するのは**ビュー**、つまりモデルに送信されるログの部分です。
コンパクションは、ビューの開始点となるイベントをIDで指定する `COMPACTION` 境界イベントを追加します。これには、ピン留めされたイベント（最新の保存されたシステムメッセージ、およびプレーンウィンドウの場合は以前の要約）、カバーされた内容の代わりとなる要約イベント、および保持された最近のイベントが含まれます。
境界の後に追加されたすべてのイベントもビューに含まれます。境界の前にあるそれ以外のすべてのイベントは**カバー**されます。

![イベントのライフサイクル](/spring-ai/session/session-event-lifecycle.svg)

- **ビュー内（In the view）:** コンテキストウィンドウの一部。
- **カバー済み（Covered）:** 最新の境界で指定されていないもの。古いターン、新しいものに取って代わられた保存済みシステムメッセージ、または新しい要約に置き換えられた要約など。
  それ以降の境界は、自身がコンパクションしたビューのイベントのみを指定するため、カバーされたイベントはカバーされたままになります。
  イベントはログ内に残り、`EventFilter.all()` で引き続き読み取ることができます。
- **削除済み（Gone）:** `delete` または `deleteExpiredSessions` によってセッション全体が削除された場合のみ。
  コンパクションが削除を行うことはありません。

ビューはプロジェクション（投影）です。
`EventFilter.active()` を使用した読み取りでは、最新の境界が指定するイベントがその順序で返され、その後にそれ以降に追加されたすべてのイベントが続きます。`CompactionBoundary.project(log)` がそのリファレンス実装です。
ビューは会話そのものです。境界はメッセージイベントを指定するため、境界の前に対数記録された他のタイプのイベントはビューに含まれませんが、境界の後に対数記録されたものは含まれます。
ランタイム状態は、ビューを使わずに `eventTypes` を指定してログから読み取ってください。

## SessionService {#session-concepts-service}

`SessionService` は、アプリケーションやアドバイザーが使用するAPIです。`DefaultSessionService` は `SessionRepository` 上にこれを実装します。
任意のインテグレーション、独自のループ、または `ChatClient` アドバイザーによって駆動される、作成からクリーンアップまでのセッションの流れは以下のとおりです。

![作成からクリーンアップまでのセッション](/spring-ai/session/session-lifecycle-sequence.svg)

```java
SessionService sessionService = DefaultSessionService.builder()
    .sessionRepository(InMemorySessionRepository.builder().build())
    .defaultTimeToLive(Duration.ofDays(30))    // デフォルトは60日
    .allowSystemMessages(false)                // デフォルト値。System Messagesを参照
    .build();

// 1. 作成
Session session = sessionService.create(CreateSessionRequest.builder().build());

// 2. イベントの追加。ショートハンドはMessageをSessionEventでラップします
sessionService.appendMessage(session.id(), new UserMessage("What is Spring AI?"));
sessionService.appendMessage(session.id(), new AssistantMessage("Spring AI is..."));

// 3. アクティブビューをプロンプト用メッセージとして取得
List<Message> history = sessionService.getActiveMessages(session.id());

// 4. ログ全体をイベントとして取得
List<SessionEvent> log = sessionService.getEvents(session.id(), EventFilter.all());

// 5. トリガーが発火したときにコンパクションを実行
sessionService.compact(session.id(), new TurnCountTrigger(20),
        WindowCompactionStrategy.builder().lastTurns(10).build());

// 6. 1つのセッションを削除、またはスケジューラーからすべての期限切れセッションを削除
sessionService.delete(session.id());
int removed = sessionService.deleteExpiredSessions(Instant.now());
```

| メソッド | 説明 |
| --- | --- |
| `create(CreateSessionRequest)` | リクエストのID、TTL（有効期間）、メタデータを使用してセッションを作成します。使用済みのIDの場合は `SessionAlreadyExistsException` をスローします。 |
| `findOrCreate(CreateSessionRequest)` | リクエストのIDを持つセッションを取得し、存在しない場合はリクエストから作成します。初回利用の競合時も安全です（保存済みのセッションが優先されます）。 |
| `findById(id)` | セッション、または `null`。 |
| `findByMetadata(name, value)` | メタデータのインデックス付きキーにその値を保持するセッションを、古い順に返します。 |
| `appendEvent(event)`, `appendMessage(id, message)` | ログにイベントを追加します。`allowSystemMessages(true)` が設定されていない限り、`SystemMessage` は拒否されます。 |
| `appendEvents(id, events, expectedVersion)`, `getEventVersion(id)` | ログのバージョンが読み取り時のままである場合にのみ、複数のイベントを一度に追加します。バージョンが変更されていた場合は `false` を返します。バージョンは新しいイベントが追加されるたび、およびバッチの成功ごとに1回進みます。[オプティミスティック同時実行制御](#optimistic-concurrency)を参照してください。 |
| `getEvents(id, filter)`, `getEvents(id)` | [フィルター](./event-filter.md)が選択したイベントをログ順に返します。フィルターがない場合はログ全体を返します。 |
| `getMessages(id)`, `getActiveMessages(id)` | ログ全体、またはアクティブビューのメッセージ。 |
| `searchEvents(id, query)` | ログ全体からキーワード検索で見つかったメッセージイベントを1ページずつ返します。[Recall](./recall.md) を参照してください。 |
| `compact(id, trigger, strategy)` | アクティブビューでトリガーを評価し、発火した場合は戦略を実行して結果を記録します。[Compaction](./compaction.md) を参照してください。 |
| `delete(id)` | セッションとそのイベントを削除します。廃棄レコード（tombstone）はありません。 |
| `deleteExpiredSessions(before)` | 指定した日時より前に期限切れになったすべてのセッションをそのイベントとともに削除し、その件数を返します。セッションは自動的には破棄されないため、スケジューラーから呼び出してください。 |

### 冪等な追加 {#_idempotent_appends}

すでにコミットされたIDに対する `appendEvent` の再試行は、エラーや重複ではなく何もしない処理（no-op）となり、ログのバージョンを進めることはありません。
`InMemorySessionRepository` はセッションのイベントでIDをチェックし、`JdbcSessionRepository` は挿入前にIDを検索します。
JDBCストアではイベントIDがイベントテーブル全体の主キーであるため、別のセッションに属するIDを再利用した場合はリプレイとして扱われず `IllegalStateException` がスローされます。
デフォルトのIDはランダムなUUIDであるため、これが問題になるのは呼び出し元が独自のIDを提供する場合のみです。

### オプティミスティック同時実行制御 {#optimistic-concurrency}

`SessionRepository.getEventVersion(sessionId)` は、新しいイベントが追加されるたび、および `appendEvents` の呼び出しが成功するたびに進むカウンターです。
どちらも `SessionService` に同じ意味で存在するため、ログ上に構築されたものはコンパクションと同じ方法で書き込みを行うことができます。つまり、バージョンを読み取り、書き込みが依存するデータを読み取り、`appendEvents(sessionId, events, expectedVersion)` を実行し、`false` の場合は再度読み取ります。
`DefaultSessionService.compact` はバージョンを読み取り、次に最新の境界、次にビューを読み取り、戦略の結果から境界と要約イベントを構築して、そのバージョンを `appendEvents(sessionId, events, expectedVersion)` に渡します。
その間に別のライターがログを変更した場合、compare-and-swap（比較とスワップ）は `false` を返します。
より新しい境界が追加されていた場合、この結果は破棄されます（すでに失われたビューに基づいているため）。
それが単なる追加であった場合、結果はリベースされます。ビューが読み取られて以降に追加されたイベントがそのまま保持テイルに加わり、同じ要約が維持され、書き込みが最大2回まで再試行されます。
そのため、追加によって要約が無駄になることはなく、モデルが見ようとしていたものがコンパクションによってカバーされることもありません。書き込みを追い越し続けるセッションのみが、次のパスまで処理を一時中断させます。

### 順序付け {#_ordering}

イベントは実時間（wall-clock）のタイムスタンプではなく、挿入順に返されます。
JDBCリポジトリはこのために単調増加する `seq` カラムを保持しているため、コンパクションが書き込み、コンパクション時刻が刻印された要約イベントは、境界が配置した位置に正しく収まります。