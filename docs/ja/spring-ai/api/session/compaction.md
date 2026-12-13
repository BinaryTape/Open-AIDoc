# コンパクション (Compaction)

会話が長くなるにつれて、モデルのコンテキストウィンドウを超過します。
コンパクションは、会話の一貫性を保ちながら、収まるようにアクティブビューを縮小します。
これを駆動するのは2つの抽象化です。**トリガー (trigger)** がいつ実行するかを指定し、**ストラテジー (strategy)** が何がビューから外れるかを指定します。

## エントリーポイント {#_entry_point}

`SessionService.compact(id, trigger, strategy)` はアクティブビューに対してトリガーを評価し、トリガーが発火した場合にのみストラテジーを実行します。
ストラテジーの結果は、バージョンチェックされた1回のアペンド（追加）で、1つの `COMPACTION` 境界イベントとそれに続く要約イベントとして記録されます。ビューから外れるべきものがない場合、何も書き込まれません。
ログが変更されることはありません。境界イベントは、それ以降ビューを構成するイベントを指定します。

```java
CompactionResult result = sessionService.compact(sessionId,
        new TurnCountTrigger(20),
        WindowCompactionStrategy.builder().lastTurns(10).build());

result.isUnchanged();           // ビューから外れたものはなく、何も書き込まれなかった
result.coveredEvents();         // ビューから外れたイベント。これらはログに残る
result.pinnedEvents();          // ビューの先頭に維持されるイベント: システムプロンプト、プリアンブル、以前の要約
result.preservedEvents();       // そのまま保持される最近のイベント
result.summary();               // メッセージとしての要約ターン。プレーンなウィンドウの場合は空
result.tokensEstimatedSaved();  // 要約を差し引いた、推定節約トークン数

// 無条件にコンパクションを実行
sessionService.compact(sessionId, request -> true, strategy);
```

`ChatClient` を使用する場合、[`SessionTurnAdvisor`](./chat-client.md) が呼び出しから戻った後に `compact` を呼び出すため、アプリケーションが直接呼び出すことはほとんどありません。

![コンパクションの型](/spring-ai/session/session-compaction-classes.svg)

![コンパクションのパス](/spring-ai/session/session-compaction-sequence.svg)

## トリガー {#_triggers}

`CompactionTrigger` は、`CompactionRequest`（セッション、そのアクティブビュー、およびビューのターン数）に基づいて決定を行う関数型インターフェースです。

```java
// ビュー内に20ターンを超える場合: 合成（synthetic）ではないユーザーメッセージがカウントされる
new TurnCountTrigger(20);

// ビューの推定トークン数が4000に達した場合
TokenCountTrigger.builder().threshold(4000).build();
TokenCountTrigger.builder().threshold(4000).tokenCountEstimator(myEstimator).build();

// いずれかに該当する場合
CompositeCompactionTrigger.anyOf(new TurnCountTrigger(20), TokenCountTrigger.builder().threshold(4000).build());
```

`TokenCountTrigger` は、モデルに送信されるもの、最新の保存されたシステムメッセージ、要約、および会話を `TokenCountEstimator`（デフォルトは JTokkit）を使用してカウントします。これはトークンバジェット（token budget）が使用するのと同じ測定基準であるため、しきい値とバジェットは同じ単位で表現されます。

## ウィンドウストラテジー {#_the_window_strategy}

`WindowCompactionStrategy` は、最近の会話をビューに保持し、残りをカバー（非表示化）します。
`CompactionWindow` は、最新のイベント、最新のターン、またはトークンバジェットに収まる範囲など、どれだけの量を残すかを指定します。

```java
WindowCompactionStrategy.builder().lastEvents(20).build();     // デフォルトのウィンドウ: 最新の20イベント
WindowCompactionStrategy.builder().lastTurns(10).build();      // 最新の10ターン
WindowCompactionStrategy.builder().tokenBudget(4000).build();  // 推定4000トークンに収まる範囲

WindowCompactionStrategy.builder()
    .window(CompactionWindow.lastTurns(10))
    .tokenCountEstimator(myEstimator)                           // トークンバジェットおよび節約推定値用
    .build();
```

| ウィンドウ | 保持対象 | 最適な用途 |
| --- | --- | --- |
| `lastEvents(n)` | 最新の `n` 個の会話イベント | 予測可能でコストのないウィンドウ |
| `lastTurns(n)` | 最新の `n` 個の完全なターン。ウィンドウは会話の構造に従います。短い10ターンも、ツールを多用した10ターンも、どちらも10としてカウントされます | ターン構造を持つ対話 |
| `tokenBudget(maxTokens)` | ピン留めされたイベントのトークンを差し引いた後、推定トークンがバジェットに収まる連続した末尾としての最新イベント | 厳密なコンテキストウィンドウ制限 |

### 1回のパス {#_one_pass}

ウィンドウの種類にかかわらず、1回のパスで行われる処理は同じです。

![ウィンドウストラテジーがカットを選択する方法](/spring-ai/session/session-compaction-activity.svg)

1. 最新の保存されたシステムメッセージはビューの先頭にピン留めされ、要約されることはありません。
   それ以前の保存されたすべてのシステムメッセージは置き換えられ、保持対象ウィンドウの内側にある場合でも、カットを行うパスによってビューから外れます。
2. 最初のターンの前のイベント（事前に設定されたプリアンブル）もピン留めされます。
3. 要約機能（summarizer）がない場合、前回のパスが残した要約がピン留めされて引き継がれます。要約機能がある場合、それは前回の要約として要約機能に渡され、新しい要約によってカバーされます。
4. ウィンドウによって、ターン間の生のカット位置が決まります。
   ターンが途中で分割されないよう、カット位置は次のターンの開始位置まで前進します。また、すべてがカバーされてしまう場合は最新のターンまで後退するため、最新のターン単体でウィンドウを超過する場合でも、最新のターンは残ります。
5. カットより前のターンはビューから外れ（カバーされ）、残りはそのまま残ります（保持されます）。

ピン留めされたイベントは、イベントまたはターンウィンドウのスロットを消費せず、トークンバジェットから最初に差し引かれます。
ピン留めされたイベントがあっても会話の余地が残るようにトークンバジェットのサイズを設定するか、システムプロンプトをセッションの外に保持してください。

ウィンドウの設定にかかわらず、次の2つの保証が適用されます。

- **保持されるウィンドウは常にターンの先頭から始まる。**
  ツールの結果やアシスタントの返答が、そのターンを開始したユーザーメッセージなしに保持されることはありません。
- **最新のターンは常に保持される。**
  長いツール呼び出しループなど、最新のターン単体でウィンドウを超過する場合でも、常に保持されるため、コンパクションによって進行中のターンがカバーされることはありません。
  カットする対象のターンが存在しない場合、何もカバーされず、要約機能も呼び出されません。

```text
3イベントのウィンドウ    [u1, a1, u2, a2a, | a2b, u3, a3]   生のカット位置はターン2の内側に入る
保持される内容           [u1, a1, u2, a2a, a2b, | u3, a3]   次のターンの開始位置へ移動する
```

### 特殊なケース {#_the_tricky_cases}

`S` は保存されたシステムメッセージ、`U` と `A` はユーザーメッセージとアシスタントメッセージ、`Σ` は要約ターンを表します。

| ケース | 処理前のビュー | ウィンドウ | 処理後のビュー | カバーされた内容 |
| --- | --- | --- | --- | --- |
| ターンの途中にカットが位置する | `U1 A1 U2 A2a A2b U3 A3` | `lastEvents(3)` | `U3 A3` | `U1 A1 U2 A2a A2b` |
| 最新のターン単体でウィンドウを超える | `U1 A1 U2 A2 A3 A4` | `lastEvents(2)` | `U2 A2 A3 A4` | `U1 A1` |
| 履歴全体が1つの巨大なターンである | `U1 A1 A2 A3` | `lastEvents(2)` | 変更なし | なし |
| セッション途中でシステムメッセージが更新され、カットは不要 | `S:v1 U1 A1 S:v2 U2 A2` | `lastEvents(20)` | 変更なし | なし |
| システムプロンプトが古いターンに保存されている | `U1 S A1 U2 A2 U3 A3` | `lastEvents(2)` | `S U3 A3` | `U1 A1 U2 A2` |
| システムプロンプトを含むトークンバジェット（システム: 11トークン、ターン各: 21トークン） | `S U A U A` | `tokenBudget(45)` | `S U A` | 古い方のターン |
| 前回の要約が存在する状態での要約機能 | `Σold U1 A1 U2 A2 U3 A3` | `lastEvents(2)` + summarizer | `Σnew U3 A3` | `Σold U1 A1 U2 A2` |

4番目のケースでは、カットによってカバーされるまで `S:v1` はビューに残りますが、アドバイザーはいずれにせよ最新の保存されたシステムメッセージのみを使用します。
6番目のケースでは、システムプロンプトのトークンが最初にバジェットから差し引かれて残り34となるため、最新のターンのみが収まります。システムプロンプトがなければ、両方のターン（42）が収まります。

## ビューから外れる内容の要約 {#session-compaction-summarizer}

`CompactionSummarizer` は、カバーされたターンを、それらの代わりとなる要約ターン（ユーザーの「シャドウプロンプト」とアシスタントの要約）に凝縮し、モデルがユーザーとアシスタントの交互のやり取りを見続けられるようにします。
これは `SummaryRequest`（セッション、ベースとなる前回の要約、カバーされたイベント、および継続性のための保持イベント）を受け取り、要約ターンのメッセージを返す関数型インターフェースです。
メッセージを返さない要約機能は辞退したとみなされ、ビューはそのまま維持され、何も書き込まれません。そのため、モデル呼び出しが失敗しても履歴が失われることはありません。

`ChatModelSummarizer` は、`ChatModel` にローリング要約を要求します。より小さなモデルで要約を行う場合は、独自の `ChatOptions` を指定できます。
前回の要約がコンテキストとしてフィードバックされるため、各要約は前の要約に基づいて構築されます。また、継続性のために最初の `overlapSize` 個の保持イベントが引用されます。保存されたシステムメッセージは決して含まれません。

```java
CompactionStrategy strategy = WindowCompactionStrategy.builder()
    .lastTurns(10)
    .summarizer(ChatModelSummarizer.builder(chatModel)
        .chatOptions(ChatOptions.builder().model("small-model").build())  // オプション: 要約呼び出しのオプション
        .overlapSize(2)                             // 継続性のために引用される保持イベント数。デフォルトは2
        .systemPrompt("...")                        // オプション: 要約呼び出しのシステムプロンプト
        .shadowPrompt("Fasse unser Gespräch zusammen.")  // オプション: 要約ターンを開始するユーザーメッセージ
        .eventFormatter(event -> ...)               // オプション: プロンプト内でのイベントのレンダリング方法
        .onSummarizationFailure(request -> ...)     // オプション: 呼び出し失敗時または空の返答時に呼び出される
        .build())
    .build();
```

要約の呼び出しは直接 `ChatModel` に送られます。アドバイザーを通過することはなく、会話として保存されることもありません。

モデル呼び出しの失敗、または null もしくは空の返答があった場合は `WARN` レベルでログに記録され、失敗コールバックが呼び出され、ビューは変更されません。
モデル呼び出しからの例外は `SessionService.compact` の外部へと伝播します。`SessionTurnAdvisor` がそれをキャッチしてログに記録するため、ユーザーの呼び出し自体は成功します。

`EventText.of(event)` は、トークン推定値およびデフォルトプロンプトが使用するイベントの1行レンダリングです（例: `User: …`、`Assistant: …`、`Assistant [tool calls: name(args)]`、`Tool [responses: name -> data]`）。
したがって、ツール呼び出しとツールの結果は、両方とも `null` となる `getText()` ではなく、完全なレンダリング結果でカウントされます。

## パスが記録される仕組み {#session-compaction-boundary}

ストラテジーは「現在ビューはどのように見えるべきか？」という1つの問いに答えます。
ストアには別の問いが投げかけられます。「私は何を書き込むべきか？」
その答えは、ストラテジーにかかわらず1つの形式を持ちます。ペイロードが `CompactionBoundary` である1つの `COMPACTION` イベントと、それに続く要約メッセージごとの合成 `MESSAGE` イベントであり、これらは `appendEvents(sessionId, events, expectedVersion)` によって追加されます。

- **ビューは位置ではなく ID で指定される。**
  境界イベントは、ピン留めされたイベント、要約イベント、および保持されたイベントの ID をビューの順序でリストします。最初の境界より前に保存されたピン留めシステムメッセージは、それ以降のすべての境界によって再度指定されます。
- **指定されていないものはカバーされる。**
  カバーされたイベントはリストされません。`coveredEventCount` と `tokensEstimatedSaved` がレポート用に保持されます。
- **ビューは読み取りのたびに投影される。**
  `CompactionBoundary.project(log)` は、最新の境界の ID をログと照合して解決し、その境界以降のすべてのイベントを追加します。
  境界自体も古い境界もビューには含まれません。

```text
処理前のログ      U1 A1 ⊥1 Σold U2 A2 U3 A3
処理前のビュー    Σold U2 A2 U3 A3                 (⊥1 は Σold を指定。U2 A2 U3 A3 がその後に続く)

lastEvents(2) を使用した要約パス:
  covered   = [Σold U2 A2]      pinned = []      preserved = [U3 A3]      summary = [Σnew]

追加された内容    ⊥2 {summary: [Σnew], preserved: [U3, A3]}   Σnew

処理後のログ      U1 A1 ⊥1 Σold U2 A2 U3 A3 ⊥2 Σnew
処理後のビュー    Σnew U3 A3
```

既存のすべてのイベントは、その位置とコンテンツを維持します。
`Σold` はログに残るため、このパスの前にモデルに何が伝えられていたかを引き続き示します。
新しい要約は、書き込みによってではなく投影によって `U3` の前に配置されます。書き込みは単なるアペンド（追記）であるため、低コストに抑えられ、ログを忠実な記録として維持できます。