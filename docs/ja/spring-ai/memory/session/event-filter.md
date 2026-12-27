# イベントフィルタリング

`EventFilter` は、`SessionService.getEvents(id, filter)` が何を返すか（ログ全体かアクティブビューか、どのイベントタイプやメッセージタイプを含めるか、合成サマリーイベント（synthetic summary events）を含めるかどうか、およびウィンドウの範囲）を選択します。
これは読み取り側のフィルターです。除外されたイベントもログには残り続け、取得結果から省かれるだけです。

## ショートカット {#_shortcuts}

```java
// ログの全イベント（境界イベントやカバーされたイベントも含む）
sessionService.getEvents(id, EventFilter.all());

// アクティブビューのメッセージイベント：コンテキストウィンドウ
sessionService.getEvents(id, EventFilter.active());

// 最新の20件のイベント（ウィンドウが含まれるターンの開始位置まで拡張される）
sessionService.getEvents(id, EventFilter.lastN(20));
```

## ビルダー {#_builder}

```java
EventFilter filter = EventFilter.builder()
    .activeView(true)                                         // ログ全体ではなくビューを対象にする
    .messageTypes(Set.of(MessageType.USER, MessageType.ASSISTANT))
    .eventTypes(Set.of(EventType.MESSAGE))                   // 任意のタイプ（独自に定義したものを含む）
    .excludeSynthetic(true)                                   // サマリーイベントを除外
    .lastN(50)                                                // ウィンドウ：最新の一致する50件（ターン全体を保持）
    .build();

EventFilter again = filter.toBuilder().lastN(10).build();
```

| フィールド | 型 | 説明 |
| --- | --- | --- |
| `activeView` | `boolean` | `true` の場合、フィルターはログ全体ではなく、最新のコンパクション境界（compaction boundary）によって定義されるアクティブビュー（ピン留めされたイベント、サマリー、および保持されたイベントが先頭に並び、その後にそれ以降追加されたすべてのイベントが続く）に適用されます。`EventFilter.active()` によって設定されます。 |
| `messageTypes` | `Set<MessageType>` | これらのタイプのメッセージを持つイベントのみを保持します。空のセットは制限なしを意味します。 |
| `eventTypes` | `Set<EventType>` | アプリケーション独自のもの（`EventType.of("MY_APP.PROGRESS")`）を含め、これらのタイプのイベントのみを保持します。空のセットはすべてのタイプを意味します。`EventFilter.active()` によって `MESSAGE` が設定されます。 |
| `excludeSynthetic` | `boolean` | `true` の場合、コンパクションによって書き込まれた合成イベントが除外されます。 |
| `window` | `EventFilter.Window` | デフォルトの `Window.ALL`、またはビルダーの `lastN(n)` によって設定される `Window.last(n)`。`n` は正の値である必要があります。 |

ビューが最初に適用され、その後に各条件が適用され、最後に一致したイベントに対してウィンドウが適用されます。

![How a read is answered](/spring-ai/session/session-event-filter-activity.svg)

## ウィンドウはターン全体を保持する {#session-event-filter-turns}

`lastN` ウィンドウは下限として機能します。
最も古いイベントが [ターンの開始（turn start）](./concepts.md#session-concepts-turn) でない場合、ウィンドウはその直前の最も近いターンの開始位置まで遡って拡張されます。これにより、質問が途切れたアシスタントの返答や、ツール呼び出しのないツール結果、シャドウプロンプトのないサマリーなどから結果が始まるのを防ぎます。
そのため、ツール呼び出しがその結果なしに返されることはなく、ウィンドウから構築されたプロンプトはすべてのプロバイダーで受け入れられる形式になります。

```text
log:          U1 A1 U2 A2[tool call] T2[result] A2'
lastN(2):     U2 A2[tool call] T2[result] A2'      "T2 A2'" からターンの開始位置まで拡張
lastN(5):     U1 A1 U2 A2[tool call] T2[result] A2'
```

拡張の範囲は1ターンに制限されており、適用できない場合はスキップされます。たとえば、最初のターンの前にあるプリアンブルイベントにウィンドウが収まる場合や、ユーザーメッセージを非表示にする `messageTypes` フィルターが適用されている場合は、通常のウィンドウがそのまま返されます。
ログのサイズよりも大きいウィンドウを指定した場合は、ログ全体が返されます。

`EventFilter.apply(events)` は、リストとして保持されたログに対する読み取り処理全体の参照実装です。JDBC リポジトリは条件とウィンドウを SQL にプッシュダウンし、ターンの途中に位置する場合は制限付きの追加クエリを1回実行してウィンドウを拡張します。

## フィルターのマージ {#_merging_filters}

`EventFilter.merge(other)` は2つのフィルターを結合します。もう一方のフィルターのタイプとウィンドウがこのフィルターのものを上書きします（ただし、`Window.ALL` の場合はウィンドウは変更されずそのまま残ります）。また、2つのフラグは論理和（OR）されるため、どちらか一方が有効になっていれば有効になります。
`SessionMemoryAdvisor` は、この方法で自身のフィルターの上に [リクエストごとのフィルター](./chat-client.md#session-chat-client-filter) をマージし、プロンプトがコンパクションでカバーされたイベントを参照しないよう、常に `EventFilter.active()` もマージします。

```java
EventFilter merged = EventFilter.lastN(50).merge(EventFilter.lastN(5));
// merged.window() == Window.last(5): リクエストレベルのウィンドウが優先される

EventFilter view = EventFilter.lastN(50).merge(EventFilter.active());
// ウィンドウはそのまま保持され、view フラグと MESSAGE タイプが取り込まれる
```

## 保存される内容 {#_what_is_stored}

`EventFilter` は読み取り操作が何を返すかを決定します。
そもそも何が保存されるかは書き込み側で決定されます。`SessionMemoryAdvisor` の `MessageFilter` がどのメッセージを永続化するかを指定します。詳細は [保存される内容](./chat-client.md#session-chat-client-stored) を参照してください。