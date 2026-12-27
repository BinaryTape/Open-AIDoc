# コンパクション (Compaction)

会話が長くなると、モデルのコンテキストウィンドウを超過してしまいます。
コンパクションは、会話の一貫性を維持しながら、収まるようにアクティブビューを縮小します。
これを実現するために2つの抽象化が用いられます。**トリガー (trigger)** が「いつ実行するか」を決定し、**ストラテジー (strategy)** が「何がビューから除外されるか」を決定します。

## エントリポイント {#_entry_point}

`SessionService.compact(id, trigger, strategy)` はアクティブビューに対してトリガーを評価し、トリガーが発火したときにのみストラテジーを実行します。
ストラテジーの結果は、1回のバージョンチェック付き追記処理として、1つの `COMPACTION` バウンダリイベントとそれに続く要約イベントとして記録されます。ビューから除外されるべきものがない場合は、何も書き込まれません。
ログ自体が変更されることはありません。バウンダリは、その時点以降のビューを構成するイベントを指定します。

```java
CompactionResult result = sessionService.compact(sessionId,
        new TurnCountTrigger(20),
        WindowCompactionStrategy.builder().lastTurns(10).build());

result.isUnchanged();           // ビューから何も除外されず、何も書き込まれなかった
result.coveredEvents();         // ビューから除外されたイベント（ログには残る）
result.pinnedEvents();          // ビューの先頭に保持されるもの：システムプロンプト、プリアンブル、前回の要約
result.preservedEvents();       // そのまま保持された直近のイベント
result.summary();               // メッセージ形式の要約ターン（プレーンなウィンドウの場合は空）
result.tokensEstimatedSaved();  // 推定値（要約分を差し引いた正味の節約量）

// 無条件にコンパクションを実行
sessionService.compact(sessionId, request -> true, strategy);
```

`ChatClient` を使用する場合、[`SessionTurnAdvisor`](./chat-client.md) が呼び出しから戻った後に `compact` を呼び出すため、アプリケーションが直接呼び出すことはほとんどありません。

![The compaction types](/spring-ai/session/session-compaction-classes.svg)

![A compaction pass](/spring-ai/session/session-compaction-sequence.svg)

## トリガー {#_triggers}

`CompactionTrigger` は、`CompactionRequest`（セッション、そのアクティブビュー、およびビューのターン数）に基づいて判断を行う関数型インターフェースです。

```java
// ビュー内に20ターンを超える場合：合成されていないユーザーメッセージがカウントされる
new TurnCountTrigger(20);

// ビューの推定トークン数が4000に達した場合
TokenCountTrigger.builder().threshold(4000).build();
TokenCountTrigger.builder().threshold(4000).tokenCountEstimator(myEstimator).build();

// いずれかの条件を満たす場合
CompositeCompactionTrigger.anyOf(new TurnCountTrigger(20), TokenCountTrigger.builder().threshold(4000).build());
```

`TokenCountTrigger` は、モデルに送信されるもの（最新の保存されたシステムメッセージ、要約、および会話）を `TokenCountEstimator`（デフォルトでは JTokkit）を使用してカウントします。これはトークンバジェット（token budget）が使用するのと同じ測定基準であるため、しきい値とバジェットは同じ単位で表現されます。

## ウィンドウストラテジー {#_the_window_strategy}

`WindowCompactionStrategy` は直近の会話をビューに残し、残りをカバー（除外）します。
`CompactionWindow` はどれだけ残すかを指定します（直近のイベント、直近のターン、またはトークンバジェットに収まる範囲）。

```java
WindowCompactionStrategy.builder().lastEvents(20).build();     // デフォルトのウィンドウ：直近の20イベント
WindowCompactionStrategy.builder().lastTurns(10).build();      // 直近の10ターン
WindowCompactionStrategy.builder().tokenBudget(4000).build();  // 推定4000トークンに収まる範囲

WindowCompactionStrategy.builder()
    .window(CompactionWindow.lastTurns(10))
    .tokenCountEstimator(myEstimator)                           // トークンバジェットおよび節約推定値用
    .build();
```

| ウィンドウ | 保持される内容 | 最適なユースケース |
| --- | --- | --- |
| `lastEvents(n)` | 直近の `n` 個の会話イベント | 予測可能で、オーバーヘッドのないウィンドウ |
| `lastTurns(n)` | 直近の `n` 個の完全なターン。ウィンドウは会話の形状に追従します（短い10ターンも、ツール呼び出しの多い10ターンもどちらも10としてカウントされます） | ターン構造を持つ対話 |
| `tokenBudget(maxTokens)` | ピン留めされたイベントのトークンを差し引いた後、推定トークンがバジェットに収まる最新イベント（連続した末尾として） | 厳格なコンテキストウィンドウの制限 |

### 1回のパスの流れ {#_one_pass}

ウィンドウの種類にかかわらず、1回のパス（pass）では同じ処理が行われます。

![How the window strategy chooses the cut](/spring-ai/session/session-compaction-activity.svg)

1. 最新の保存されたシステムメッセージはビューの先頭にピン留めされ、要約されることはありません。
   それ以前の保存されたシステムメッセージはすべて置き換えられ、どこに位置していても（保持対象のウィンドウ内であっても）、カットを行うパスによってビューから除外されます。
2. 最初のターンより前のイベント（事前にシードされたプリアンブル）もピン留めされます。
3. 要約機能（summarizer）がない場合、前回のパスが残した要約がピン留めされて引き継がれます。要約機能がある場合、それは前回の要約として要約機能に渡され、新しい要約によってカバーされます。
4. ウィンドウによってターン間の大まかなカット位置が決まります。
   ターンが分割されないようにカット位置は次のターンの開始位置へと前方に移動し、またカットがすべてをカバーしてしまう場合は最新のターンまで後退します。これにより、最新のターン単体でウィンドウを超過している場合でも、最新のターンは残ります。
5. カットより前のターンはビューから除外（カバー）され、残りは保持（保存）されます。

ピン留めされたイベントは、イベントやターンのウィンドウのスロットを消費せず、トークンバジェットから最初に差し引かれます。
トークンバジェットのサイズは、ピン留めされたイベントがあっても会話の余地が残るように設定するか、システムプロンプトをセッションの外に保持するようにしてください。

どのウィンドウであっても、次の2つの保証があります。

- **保持されたウィンドウは必ずターンの開始位置から始まる。**
  ツールの結果やアシスタントの返信が、そのターンを開始したユーザーメッセージなしに保持されることはありません。
- **最新のターンは常に保持される。**
  最新のターン単体でウィンドウを超過している場合（長いツール呼び出しループなど）でもそのまま残るため、コンパクションによって進行中のターンがカバーされることはありません。
  カットする対象のターンが存在しない場合、何もカバーされず、要約機能も呼び出されません。

```text
3イベントのウィンドウ    [u1, a1, u2, a2a, | a2b, u3, a3]   大まかなカットがターン2の途中に位置する
保持される内容           [u1, a1, u2, a2a, a2b, | u3, a3]   次のターンの開始位置に移動される
```

### 特殊なケース {#_the_tricky_cases}

`S` は保存されたシステムメッセージ、`U` と `A` はユーザーおよびアシスタントのメッセージ、`Σ` は要約ターンを表します。

| ケース | 処理前のビュー | ウィンドウ | 処理後のビュー | カバーされた内容 |
| --- | --- | --- | --- | --- |
| ターンの途中にカットが位置する | `U1 A1 U2 A2a A2b U3 A3` | `lastEvents(3)` | `U3 A3` | `U1 A1 U2 A2a A2b` |
| 最新のターン単体でウィンドウを超過 | `U1 A1 U2 A2 A3 A4` | `lastEvents(2)` | `U2 A2 A3 A4` | `U1 A1` |
| 履歴全体が1つの特大ターンである | `U1 A1 A2 A3` | `lastEvents(2)` | 変更なし | なし |
| セッション途中でシステムメッセージが更新され、カットが不要 | `S:v1 U1 A1 S:v2 U2 A2` | `lastEvents(20)` | 変更なし | なし |
| 古いターン内にシステムプロンプトが保存されている | `U1 S A1 U2 A2 U3 A3` | `lastEvents(2)` | `S U3 A3` | `U1 A1 U2 A2` |
| システムプロンプトを含むトークンバジェット（11トークン、各ターン21トークン） | `S U A U A` | `tokenBudget(45)` | `S U A` | 古いターン |
| 前回の要約が存在する要約機能の利用 | `Σold U1 A1 U2 A2 U3 A3` | `lastEvents(2)` + summarizer | `Σnew U3 A3` | `Σold U1 A1 U2 A2` |

4番目のケースでは、カットによってカバーされるまで `S:v1` はビューに残りますが、アドバイザーは常に最新の保存されたシステムメッセージのみを使用します。
6番目のケースでは、システムプロンプトのトークンが最初にバジェットから差し引かれて残り34トークンとなるため、最新のターンのみが収まります（システムプロンプトがなければ両方のターン（42トークン）が収まります）。

## ビューから除外された内容の要約 {#session-compaction-summarizer}

`CompactionSummarizer` は、カバーされたターンをそれらの代わりとなる要約ターン（ユーザーの「シャドウプロンプト (shadow prompt)」とアシスタントの要約）に凝縮し、モデルがユーザーとアシスタントの交互のやり取りを引き続き認識できるようにします。
これは、`SummaryRequest`（セッション、ベースとなる前回の要約、カバーされたイベント、および連続性のための保持されたイベント）を受け取り、要約ターンのメッセージを返す関数型インターフェースです。
メッセージを返さない要約機能は処理を辞退したとみなされます。ビューはそのまま維持され、何も書き込まれないため、モデルの呼び出しに失敗しても履歴が失われることはありません。

`ChatModelSummarizer` は、`ChatModel` にローリングサマリー（逐次的な要約）を要求します。より小さなモデルに処理させたい場合は、独自の `ChatOptions` を指定することもできます。
前回の要約がコンテキストとしてフィードバックされるため、各要約はそれまでの要約を基にして構築されます。また、連続性を保つために、保持されたイベントの先頭 `overlapSize` 件が引用されます（保存されたシステムメッセージは含まれません）。

```java
CompactionStrategy strategy = WindowCompactionStrategy.builder()
    .lastTurns(10)
    .summarizer(ChatModelSummarizer.builder(chatModel)
        .chatOptions(ChatOptions.builder().model("small-model").build())  // オプション：要約呼び出しのオプション
        .overlapSize(2)                             // 連続性のために引用される保持イベント数（デフォルトは2）
        .systemPrompt("...")                        // オプション：要約呼び出しのシステムプロンプト
        .shadowPrompt("Fasse unser Gespräch zusammen.")  // オプション：要約ターンを開始するユーザーメッセージ
        .eventFormatter(event -> ...)               // オプション：プロンプト内でのイベントのレンダリング方法
        .onSummarizationFailure(request -> ...)     // オプション：呼び出し失敗時または空の返答時に呼び出されるコールバック
        .build())
    .build();
```

要約呼び出しは直接 `ChatModel` に送られます。アドバイザーがそれを確認することはなく、会話として保存されることもありません。

モデル呼び出しの失敗、または null や空白の返答があった場合は `WARN` レベルでログに記録され、失敗コールバックが呼び出され、ビューは変更されません。
要約機能はモデル呼び出し失敗の例外をキャッチするため、例外が外部へ伝播することはありません。
一方、ストラテジーや独自の要約機能など、パス内の別の場所で発生した例外は `SessionService.compact` の外部へと伝播します。この場合も `SessionTurnAdvisor` が例外をキャッチしてログに記録するため、ユーザーの呼び出し自体は成功します。

`EventText.of(event)` は、トークン推定やデフォルトのプロンプトで使用されるイベントの1行表現です（例: `User: …`、`Assistant: …`、`Assistant [tool calls: name(args)]`、`Tool [responses: name -> data]`）。
したがって、ツール呼び出しとツールの結果は、どちらも `null` となる `getText()` ではなく、完全なレンダリング結果でカウントされます。

## パスが記録される仕組み {#session-compaction-boundary}

ストラテジーは「今、ビューはどのように見えるべきか？」という1つの問いに答えます。
ストアには別の問いが投げかけられます：「何を書き込むべきか？」
ストラテジーが何であれ、その答えは1つの形式になります。ペイロードとして `CompactionBoundary` を持つ1つの `COMPACTION` イベントと、それに続く要約メッセージごとの1つの合成 `MESSAGE` イベントであり、`appendEvents(sessionId, events, expectedVersion)` を使用して追記されます。

- **ビューは位置ではなく、IDによって指定される。**
  バウンダリは、ピン留めされたイベント、要約イベント、および保持されたイベントのIDをビューの順序でリストします。最初のバウンダリより前に保存されたピン留めシステムメッセージは、それ以降のすべてのバウンダリでも再度指定されます。
- **指定されていないものはカバー（除外）される。**
  カバーされたイベントはリストされません。レポート用に `coveredEventCount` と `tokensEstimatedSaved` が保持されます。
- **ビューは読み取りごとに投影（project）される。**
  `CompactionBoundary.project(log)` は、ログと照合して最新のバウンダリのIDを解決し、バウンダリ以降のすべてのイベントを末尾に追加します。
  バウンダリ自体や古いバウンダリがビューに含まれることはありません。

```text
処理前のログ      U1 A1 ⊥1 Σold U2 A2 U3 A3
処理前のビュー    Σold U2 A2 U3 A3                 (⊥1 は Σold を指定。U2 A2 U3 A3 がその後に続く)

lastEvents(2) を使用した要約パス:
  covered   = [Σold U2 A2]      pinned = []      preserved = [U3 A3]      summary = [Σnew]

追記される内容    ⊥2 {summary: [Σnew], preserved: [U3, A3]}   Σnew

処理後のログ      U1 A1 ⊥1 Σold U2 A2 U3 A3 ⊥2 Σnew
処理後のビュー    Σnew U3 A3
```

既存のすべてのイベントは、その位置とコンテンツを保持します。
`Σold` はログ内に残るため、このパスの前にモデルに何が伝えられていたかを後から確認できます。
新しい要約は、書き込み処理ではなく投影（projection）によって `U3` の前に配置されます。書き込みは単純な追記のみであるため、コストが低く抑えられ、ログを忠実な記録として維持できます。