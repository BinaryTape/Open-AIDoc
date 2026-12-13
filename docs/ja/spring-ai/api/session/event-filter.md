# イベントフィルタリング

`EventFilter` は、`SessionService.getEvents(id, filter)` が何を返すかを選択します。ログ全体かアクティブビューか、どのイベントタイプおよびメッセージタイプか、合成サマリーイベントを含めるかどうか、そしてウィンドウを指定します。
これは読み取り側のフィルターです。除外されたイベントはログ内に残り、結果から省かれるだけです。

## ショートカット {#_shortcuts}

```java
// 境界やカバーされたイベントを含む、ログのすべてのイベント
sessionService.getEvents(id, EventFilter.all());

// アクティブビューのメッセージイベント: コンテキストウィンドウ
sessionService.getEvents(id, EventFilter.active());

// ウィンドウが収まるターンの開始位置まで拡張された、最新の20件のイベント
sessionService.getEvents(id, EventFilter.lastN(20));
```

## ビルダー {#_builder}

```java
EventFilter filter = EventFilter.builder()
    .activeView(true)                                         // ログの代わりにビューを対象にする
    .messageTypes(Set.of(MessageType.USER, MessageType.ASSISTANT))
    .eventTypes(Set.of(EventType.MESSAGE))                   // 任意のタイプ（独自のタイプを含む）
    .excludeSynthetic(true)                                   // サマリーイベントを除外
    .lastN(50)                                                // ウィンドウ: 最新の50件の一致、完全なターン
    .build();

EventFilter again = filter.toBuilder().lastN(10).build();
```

| フィールド | 型 | 説明 |
| --- | --- | --- |
| `activeView` | `boolean` | `true` の場合、フィルターはログ全体ではなく、最新のコンパクション境界によって定義されるアクティブビュー（ピン留めされたイベント、サマリー、保持されたイベントが最初、その後にそれ以降に追加されたすべてのイベント）に適用されます。`EventFilter.active()` によって設定されます。 |
| `messageTypes` | `Set<MessageType>` | これらのタイプのメッセージを含むイベントのみを保持します。空のセットは制限がないことを意味します。 |
| `eventTypes` | `Set<EventType>` | これらのタイプのイベント（アプリケーション独自のもの（`EventType.of("MY_APP.PROGRESS")`）を含む）のみを保持します。空のセットはすべてのタイプを意味します。`EventFilter.active()` は `MESSAGE` を設定します。 |
| `excludeSynthetic` | `boolean` | `true` の場合、コンパクションによって書き込まれた合成イベントは除外されます。 |
| `window` | `EventFilter.Window` | デフォルトの `Window.ALL`、またはビルダーの `lastN(n)` で設定される `Window.last(n)`（`n` は正の数である必要があります）。 |

まずビューが適用され、その後に各条件が適用され、最後に一致したイベントに対してウィンドウが適用されます。

![読み取りがどのように処理されるか](/spring-ai/session/session-event-filter-activity.svg)

## ウィンドウはターン全体を保持する {#session-event-filter-turns}

`lastN` ウィンドウは下限です。
その最も古いイベントが[ターンの開始](./concepts.md#session-concepts-turn)ではない場合、ウィンドウはその直前の最も近いターン開始位置まで過去に遡って拡張されます。これにより、質問が切り捨てられたアシスタントの返答や、ツール呼び出しを伴わないツール結果、シャドウプロンプトを伴わないサマリーから結果が始まることは決してありません。
そのため、ツール呼び出しがその結果を伴わずに返されることはなく、ウィンドウから構築されたプロンプトはすべてのプロバイダーが受け入れ可能なものになります。

```text
log:          U1 A1 U2 A2[tool call] T2[result] A2'
lastN(2):     U2 A2[tool call] T2[result] A2'      extended from "T2 A2'" to the turn start
lastN(5):     U1 A1 U2 A2[tool call] T2[result] A2'
```

この拡張は1ターンに制限されており、適用できない場合はスキップされます。例えば、最初のターンより前のプリアンブルイベントに収まるウィンドウや、ユーザーメッセージを隠す `messageTypes` フィルターの場合は、そのままのウィンドウが返されます。
ログよりも大きなウィンドウの場合は、ログ全体が返されます。

`EventFilter.apply(events)` は、リストとして保持されるログに対する読み取り全体の参照実装です。JDBCリポジトリは、条件とウィンドウをSQLにプッシュダウンし、ターン途中に収まる場合は制限付きの追加クエリ1回でウィンドウを拡張します。

## フィルターのマージ {#_merging_filters}

`EventFilter.merge(other)` は2つのフィルターを結合します。`Window.ALL` の場合はウィンドウがそのまま維持される点を除き、相手側のフィルターのタイプとウィンドウがこのフィルターのものを置き換えます。また、2つのフラグはOR結合されるため、どちらか一方が有効にしていれば有効になります。
`SessionMemoryAdvisor` は、この方法で自身のフィルターの上に[リクエストごとのフィルター](./chat-client.md#session-chat-client-filter)をマージし、プロンプトがコンパクションでカバーされたイベントを参照しないよう、常に `EventFilter.active()` をマージします。

```java
EventFilter merged = EventFilter.lastN(50).merge(EventFilter.lastN(5));
// merged.window() == Window.last(5): リクエストレベルのウィンドウが優先される

EventFilter view = EventFilter.lastN(50).merge(EventFilter.active());
// ウィンドウは維持され、view フラグと MESSAGE タイプが追加される
```

## 何が保存されるか {#_what_is_stored}

`EventFilter` は読み取りが何を返すかを決定します。
そもそも何が保存されるかは書き込み側で決定されます。`SessionMemoryAdvisor` の `MessageFilter` が、どのメッセージを永続化するかを指定します。[何が保存されるか](./chat-client.md#session-chat-client-stored)を参照してください。