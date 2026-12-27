# ChatClientの統合

`SessionAdvisors` はセッションを `ChatClient` に組み込むため、アプリケーションコードで履歴を手動でロードしたり追加したりする必要がなくなります。
`ChatClient` はセッションに対する1つのハーネス（実行基盤）であり、それ自体はステートレスです。アドバイザーがビューを読み取ってイベントを追加し、セッションが状態を保持します。
`SessionAdvisors` は、`ChatClient` の呼び出しに含まれる各フェーズに対応する2つのアドバイザーを構築します。

- `SessionMemoryAdvisor` は、ツール呼び出しループ内の各モデル呼び出しで動作します。
  アクティブなビューをプロンプトにロードし、リクエストのユーザーメッセージまたはツール結果、およびモデルの返答を保存します。
- `SessionTurnAdvisor` は、ループの外側にある各 `ChatClient` 呼び出しで動作するため、ループがどのように終了したかに関わらず呼び出しの最終応答を捕捉できます。
  1回の呼び出しは、セッションの1つの[ターン（turn）](./concepts.md#session-concepts-turn)（ユーザーメッセージ、ツールラウンド、および返答）となります。
  初回使用時にセッションを作成し、モデルラウンドを経ずに終了したツールループの結果を保存し、呼び出しが戻った後にセッションをコンパクション（圧縮）します。

それぞれ単体で提供される機能：

| 登録内容 | 得られる機能 |
| --- | --- |
| `SessionAdvisors` 経由で両方 | セッション機能：履歴、コンパクション、およびモデルラウンドを経ずに終了したループの結果。 |
| `SessionMemoryAdvisor` のみ | 履歴（コンパクションなし）。`returnDirect` ツールの結果は保存されません。 |
| `SessionTurnAdvisor` のみ | 会話に関する機能なし：メッセージは一切保存されません。 |

どちらも `spring-ai-session-advisor` に含まれています。コアモジュールは `ChatClient` への依存関係を持ちません。

![ツール呼び出しループを囲むセッションアドバイザー](/spring-ai/session/spring-ai-session-advisors.png)

## アドバイザーの役割 {#_what_the_advisors_do}

![セッションアドバイザーを経由するChatClientの呼び出し](/spring-ai/session/session-chat-client-sequence.svg)

モデル呼び出しごとに、メモリアドバイザーは以下を実行します：

1. すべてのリクエストに存在する必要がある `SESSION_ID_CONTEXT_KEY` からセッションIDを解決し、セッションが存在しない場合は作成します。
   アドバイザーによって作成されたセッションには、[エージェント属性](./concepts.md#session-concepts-session)などの `SESSION_METADATA_CONTEXT_KEY` のメタデータが付与されます。
2. 設定された `eventFilter`（リクエストごとのフィルターとマージされたもの）を使用してアクティブなビューを読み取ります。これは常にビューの範囲内で行われ、コンパクションの対象となったイベントがプロンプトに到達することはありません。
3. プロンプトを構築します。まず、保存されている最新のシステムメッセージ（存在する場合）とリクエストのシステムメッセージを配置し（完全な重複は1回のみ）、次にリクエストにまだ含まれていない履歴、最後にリクエストのメッセージを配置します。
   ツールループの2ラウンド目以降は、ループのプロンプトにそれまでのターンが含まれているため、その直前までの履歴のみが先頭に追加されます。
4. `MessageFilter` に従ってリクエストの末尾のユーザーメッセージを保存するか、ツール結果を常に保存します。
5. モデルが応答した後、`MessageFilter` に従ってその返答を保存します。ただし、ツール呼び出しを含む返答は常に保存されます。

`ChatClient` の呼び出しごとに、ターンアドバイザーはセッションを検索または作成し、以前のターンで結果のないまま残されたツール呼び出しに応答します。呼び出しが戻ると、モデルラウンドを経ずに終了したループのツール結果（`returnDirect` ツール、またはツール呼び出し制限の超過）を保存し、コンパクションのトリガーを実行します。

## セットアップ {#_setup}

`SessionAdvisors` は、`ChatClient` 自身が登録するツール呼び出しループを囲むように、デフォルトの順序で両方のアドバイザーを構築します。ターンアドバイザーはループの外側（`Ordered.HIGHEST_PRECEDENCE + 200`）、メモリアドバイザーはループの内側（`HIGHEST_PRECEDENCE + 1000`）に配置されます。

![セッションアドバイザー](/spring-ai/session/session-advisors-classes.svg)

```java
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(SessionAdvisors.builder(sessionService)
        .compaction(new TurnCountTrigger(20), WindowCompactionStrategy.builder().lastTurns(10).build())
        .asyncCompaction(true)                                    // 返答が返された後にコンパクションを実行
        .sessionIdInToolContext(true)                             // セッションツールがセッションIDを検索できるようにする
        .memory(memory -> memory.eventFilter(EventFilter.lastN(50)))  // メモリアドバイザーをカスタマイズ
        .build())                                                 // List<Advisor>: ターン、メモリーの順
    .build();

String answer = chatClient.prompt()
    .user("Hello")
    .advisors(SessionAdvisors.session(sessionId))
    .call()
    .content();
```

アドバイザーを手動で配置する場合は、1つずつ構築します：

```java
SessionTurnAdvisor turn = SessionTurnAdvisor.builder(sessionService)
    .compactionTrigger(new TurnCountTrigger(20))
    .compactionStrategy(WindowCompactionStrategy.builder().lastTurns(10).build())
    .asyncCompaction(true)
    .build();

SessionMemoryAdvisor memory = SessionMemoryAdvisor.builder(sessionService)
    .eventFilter(EventFilter.lastN(50))
    .messageFilter(MessageFilter.skipEmptyMessages())
    .build();

ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(turn, memory)
    .build();
```

コンパクションのトリガーと戦略（strategy）はセットで設定します。一方のみを設定すると `build()` で例外がスローされます。
`asyncCompaction(true)` を設定すると、コンパクションは返答が返された後にアドバイザーの `Scheduler` 上で実行されるため、要約戦略によって返答のレイテンシにモデル呼び出しが追加されることはありません。また、セキュリティコンテキストなどの呼び出し元のコンテキスト（ブロッキング呼び出し元のスレッドローカル、またはリアクティブ呼び出し元の Reactor コンテキストに含まれる内容）も引き継がれます。
1つのアドバイザーからセッションごとに同時に実行されるコンパクションは1つのみです。新しいターンの書き込みによって追い抜かれたコンパクションは、それらの書き込みをビュー内に保持しつつ同じ要約で処理を完了します。別のコンパクションの境界に達した場合や、ターンによる追い抜きが継続する場合にのみ、次のターンまで処理を見合わせます。
コンパクションはベストエフォートで実行されます。失敗した場合はログが記録され、返答が返されます。

`sessionIdInToolContext(true)` を設定すると、ターンアドバイザーは各呼び出しのツールコンテキストにセッションIDを設定するため、呼び出し時に `toolContext(..)` を指定しなくても[セッションリコールツール](./recall.md#session-recall-tool)がセッションIDを特定できるようになります。
この設定はデフォルトでオフになっています。オンにすると、呼び出し内のすべてのツールがセッションIDを参照できるようになり、MCPサーバーはリクエストメタデータとしてそれを受信します。
影響の詳細については、[ツールへのセッションIDの提供](./recall.md#session-recall-session-id)を参照してください。

::: info
メモリアドバイザーのデフォルトの順序は `ToolCallingAdvisor` のループの内側にあるため、ラウンドごとに1回実行されます。
これは意図的な動作です。各ラウンドのプロンプトはセッションから再構築され、各ラウンドの末尾のメッセージとモデルの返答のみが保存されます。
`SessionMemoryAdvisor` は `MemoryAdvisor` であるため、`ChatClient` 自身が登録するループは独自の履歴をオフにした状態で動作し、システムプロンプトと最後のツール結果のみを送信します。履歴をオンにして設定されたループは、これまでのターン（ロードされた履歴の末尾にあるもの）を送信し、重複部分より前の履歴のみが先頭に追加されます。
メッセージは同一性（identity）ではなく内容（content）によって比較されるため、リポジトリがメッセージメタデータを保持していない場合でも整合性チェックが有効に機能します。
リクエストにシステムメッセージがない場合のループの代替として使用される空のシステムメッセージは送信されません。
:::

## コンテキストキー {#session-chat-client-keys}

| キー | 値 | 用途 |
| --- | --- | --- |
| `SessionMemoryAdvisor.SESSION_ID_CONTEXT_KEY` | `"chat_memory_conversation_id"`（`MemoryAdvisor.CONVERSATION_ID` と同等） | 呼び出しが実行されるセッション。`SessionAdvisors.session(id)` で設定します。省略すると `IllegalStateException` がスローされます。共有のデフォルトセッションを使用すると、異なるユーザーの履歴が意図せずマージされてしまうためです。 |
| `SessionMemoryAdvisor.SESSION_METADATA_CONTEXT_KEY` | `"chat_memory_session_metadata"` | アドバイザーが初回使用時に作成するセッションのメタデータとなる `Map<String, Object>`。既存のセッションに対しては無視されます。`.defaultAdvisors(a -> a.param(SESSION_METADATA_CONTEXT_KEY, Map.of(SessionAttributes.AGENT_NAME, "support")))` でエージェント属性を一度設定します。独自のマ​​ップを渡すリクエストは、そのデフォルト全体を置き換えます。 |
| `SessionMemoryAdvisor.EVENT_FILTER_CONTEXT_KEY` | `"chat_memory_event_filter"` | アドバイザーの設定にマージされるリクエストごとの `EventFilter`。 |
| `SessionMemoryAdvisor.REQUEST_EVENT_ID_CONTEXT_KEY` | `"chat_memory_request_event_id"` | アドバイザーによって設定されます。リクエストの末尾のユーザーメッセージまたはツールメッセージを保存したイベントのID。何も保存されなかった場合は存在しません。転送されたリクエスト、または `call().chatClientResponse().context()` から読み取ります。 |
| `SessionMemoryAdvisor.RESPONSE_EVENT_IDS_CONTEXT_KEY` | `"chat_memory_response_event_ids"` | レスポンスに対してアドバイザーによって設定されます。返答のアシスタントメッセージを保存したイベントIDのリスト（`List<String>`）。何も保存されなかった場合は空になります。 |

## リクエストごとのフィルター {#session-chat-client-filter}

アドバイザーを再設定することなく特定の1回の呼び出しの履歴を絞り込むには、`EVENT_FILTER_CONTEXT_KEY` を使用して `EventFilter` を渡します：

```java
String answer = chatClient.prompt()
    .user("Quick summary please")
    .advisors(a -> a
        .param(SessionMemoryAdvisor.SESSION_ID_CONTEXT_KEY, sessionId)
        .param(SessionMemoryAdvisor.EVENT_FILTER_CONTEXT_KEY, EventFilter.lastN(5)))
    .call()
    .content();
```

リクエストのフィルターは、`EventFilter.merge` によってアドバイザーのフィルターとマージされます。タイプとウィンドウはリクエスト側が優先され、フラグは論理和（OR）され、ビューは常にマージされます。
詳細は[イベントフィルタリング](./event-filter.md)を参照してください。

## 保存される内容 {#session-chat-client-stored}

`EventFilter` が保存されたどのイベントをプロンプトにロードするかを制御するのに対し、`MessageFilter` はどのメッセージを保存するか自体を制御します。
フィルターによって拒否されたメッセージは一切永続化されません。送信されるプロンプトには影響しません。

|  | `EventFilter`（読み取り側） | `MessageFilter`（書き込み側） |
| --- | --- | --- |
| 適用タイミング | モデル呼び出し前の履歴ロード時 | リクエストのメッセージおよび返答の追加時 |
| 対象 | 保存済みの `SessionEvent` | 保存されようとしている `Message` |
| 拒否されたアイテム | ログに残るが、プロンプトからは非表示 | 一切書き込まれない |
| ツールメッセージ | 対応する呼び出しや結果が存在しないツール呼び出し/結果はプロンプトから除外される | フィルターの指定に関わらず常に保存される |

```java
SessionMemoryAdvisor.builder(sessionService)
    // "confidential" を含むメッセージは保存せず、空の返答もスキップする
    .messageFilter(MessageFilter.containsText("confidential").negate().and(MessageFilter.skipEmptyMessages()))
    .build();
```

| ファクトリ | 挙動 |
| --- | --- |
| `MessageFilter.all()` | すべてのメッセージを保存します。 |
| `MessageFilter.skipEmptyMessages()` | テキスト、ツール呼び出し、メディアのないアシスタントメッセージをスキップします（デフォルト）。一部のモデルでは、空のアシスタントメッセージが履歴として再生されると拒否されます。 |
| `MessageFilter.byMessageType(types…)` | リストされたメッセージタイプのみを保存します。 |
| `MessageFilter.containsText(keyword)` | 大文字小文字を区別せず、テキストにキーワードが含まれるメッセージのみを保存します。 |

`MessageFilter` は関数型インターフェースであり、`and()`、`or()`、`negate()` で合成できます。
カスタムフィルターを設定するとデフォルトが置き換えられるため、空メッセージ除外の保護を維持したい場合は `skipEmptyMessages()` と合成してください。

ツール呼び出しとツール結果は、フィルターの指定に関係なく常に保存されます。どちらか一方だけでは、すべてのプロバイダーでエラーとなるプロンプトになってしまうためです。
ツールトラフィックをプロンプトに含めないようにするには、書き込みではなく読み取り時に非表示にします。その場合、アドバイザーは結果のないツール呼び出しを自動的に除外します：

```java
SessionMemoryAdvisor.builder(sessionService)
    .eventFilter(EventFilter.builder().messageTypes(Set.of(MessageType.USER, MessageType.ASSISTANT)).build())
    .build();
```

## ツール呼び出しの整合性 {#session-chat-client-integrity}

すべてのプロバイダーは、ツール呼び出しを含むアシスタントメッセージの直後にそれに応答するツールメッセージが続いていないプロンプトを拒否します。
アドバイザーは、ログを変更することなく、両端でこの問題の発生を防ぎます：

- **ウィンドウはターン全体を保持する。**
  `lastN` ウィンドウはリポジトリによって対象ターンの開始位置まで拡張されるため、ツール呼び出しがその結果なしで読み取られることはありません。
- **読み取りガード。**
  履歴をロードした後、直後に続くツールメッセージによってすべての呼び出しが応答されていないアシスタントツール呼び出しは、プロンプトから除外されます。先行する呼び出しに応答していないツールメッセージも同様です。
  アドバイザーは考えられる原因（`TOOL` イベントを非表示にする `messageTypes` フィルター、または途中で失敗したループなど）を示す `WARN` ログを出力します。
- **書き込み側。**
  ツール呼び出しとツール結果は常に保存されます。
  呼び出し後にモデルラウンドを経ずに終了するループ（`returnDirect` ツール、またはツール呼び出し制限の超過）自体は結果を保存しません。
  その場合、`SessionTurnAdvisor` がそれらを保存します。直接返された結果、または制限超過の場合は実行された呼び出しの結果、制限を超過した呼び出しに対する違反情報、およびそれ以降の呼び出しに関する注記を保存します。
- **以前のターンで未完了のまま残された呼び出し。**
  ターンは、ツール呼び出しが保存され結果がない状態で終了することがあります。[確認が必要なツール呼び出し](../../tools/confirmation.md)でループが一時停止し、ユーザーが決定ではなく新しいメッセージを送信した場合や、返答が保存された後にループが失敗した場合です。
  次のターンが開始されると、`SessionTurnAdvisor` はログ内のそのような各呼び出しに対し、`SessionTurnAdvisor.UNANSWERED_TOOL_RESULT`（"No result was recorded for this tool call."）で応答します。これによりモデルは呼び出しを認識でき、読み取りガードがプロンプトから除外する必要もなくなります。
  このテキストはログが把握している事実のみを述べています（失敗したループの後にツールが実行された可能性があるため）。
  これらの呼び出しに対する結果を伴うリクエスト（確認処理を再開する場合など）は、そのまま保持されます。
  書き込みにはバージョンチェックが行われ、別のライターが先に結果を保存していた場合は何も追加されません。

ログが記録する内容から、次の3つの制約が生じます：

- **1つのセッションにつき一度に1つの呼び出しのみ。**
  ログからはターンが現在実行中であるかどうかは判断できません。
  ツールがまだ実行中であるセッションに対して2回目の呼び出しを行うと、中断された一時停止後と同じ未完了のツール呼び出しが検出されて応答が書き込まれます。その後、実際の結果が2つ目の応答として届き、読み取りガードによって除外されてしまいます。
  また、1つのセッションに対する2つの同時呼び出しはメッセージがインターリーブ（交互に混在）してしまいます。
  アプリケーション側でセッションの呼び出しを直列化（シリアライズ）してください。
- **新しい入力によって一時停止は終了する。**
  新しいメッセージが受け入れられると、一時停止されていた呼び出しへの応答が完了します。
  その後でその確認処理を再開しないでください。そのツール結果は2重の応答になってしまいます。
  ユーザーが拒絶したことを記録するには、新しいメッセージを受け入れる前に自分で呼び出しを拒否してください。[放棄された一時停止](../../tools/confirmation.md#abandoned-pauses)を参照してください。
- **All or nothing（全か無か）。**
  未完了の呼び出しの一部に対してのみ結果を提供するリクエストは、全体としてそのまま扱われます。その場合、読み取りガードによって返答およびそれらの結果がプロンプトから除外されます。

::: tip コミュニティ: Spring AI Session Extensions
コミュニティによってメンテナンスされているプロジェクトである [Spring AI Session Extensions](https://spring-ai-community.github.io/spring-ai-session-extensions/latest-snapshot/) は、ターンが実行中かどうかをセッションのログに記録します。
その[ターンアドバイザー](https://spring-ai-community.github.io/spring-ai-session-extensions/latest-snapshot/turn/chat-client/)はセッションアドバイザーの外側に配置されます。
ターンが実行されている間はセッションに対する2回目の呼び出しを拒絶し、別のインスタンスが実行中のターンを中断できるようにし、確認待ちのツール呼び出しを任意のインスタンスが再開できる保留状態のターンとして保持します。
:::

## ストリーミングとスレッド {#_streaming_and_threads}

`stream()` の場合、両方のアドバイザーはセッションの読み取りと書き込みを `Scheduler`（デフォルトは `BaseAdvisor.DEFAULT_SCHEDULER`）上で実行します。
`call()` の場合は呼び出し元のスレッドで実行され、`asyncCompaction(true)` による非同期コンパクションのみがスケジューラー上で実行されます。
ストリームでは、返答の集約とコンパクションがスケジューラーにパブリッシュし直されるため、モデルのストリーミングスレッド上では何も実行されません。
ストリーミングされたチャンクには `RESPONSE_EVENT_IDS_CONTEXT_KEY` は含まれません。