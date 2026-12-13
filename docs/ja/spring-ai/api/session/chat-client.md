# ChatClient の統合

`SessionAdvisors` はセッションを `ChatClient` に連携させるため、アプリケーションコードで履歴を手動でロードしたり追加したりする必要がなくなります。
`ChatClient` はセッションに対する1つのハーネスであり、それ自体はステートレスです。アドバイザーがビューを読み取ってイベントを追加し、セッションが状態を保持します。
`SessionAdvisors` は、`ChatClient` 呼び出しの実行位置に応じた2つのアドバイザーを構築します。

- `SessionMemoryAdvisor` は、ツール呼び出しループの内側で、モデル呼び出しごとに動作します。
  アクティブなビューをプロンプトにロードし、リクエストのユーザーメッセージまたはツール実行結果、およびモデルの応答を保存します。
- `SessionTurnAdvisor` は、ループの外側で、`ChatClient` 呼び出しごとに動作するため、ループがどのように終了したとしても呼び出しの最終的なレスポンスを確認できます。
  呼び出しはセッションの1つの[ターン](./concepts.md#session-concepts-turn)（ユーザーメッセージ、ツールラウンド、および応答）となります。
  初回使用時にセッションを作成し、モデルラウンドを経ずに終了したツールループの結果を保存し、呼び出しが戻った後にセッションをコンパクション（圧縮）します。

それぞれを単独で使用した場合に得られる機能：

| 登録内容 | 得られる機能 |
| --- | --- |
| `SessionAdvisors` 経由で両方 | セッション機能：履歴、コンパクション、およびモデルラウンドを経ずに終了したループの結果。 |
| `SessionMemoryAdvisor` のみ | 履歴（コンパクションなし）。`returnDirect` ツールの結果は保存されません。 |
| `SessionTurnAdvisor` のみ | 会話内容はなし：メッセージは一切保存されません。 |

どちらも `spring-ai-session-advisor` に含まれています。コアモジュールには `ChatClient` への依存関係はありません。

![The session advisors around the tool-calling loop](/spring-ai/session/spring-ai-session-advisors.png)

## アドバイザーの動作 {#_what_the_advisors_do}

![A ChatClient call through the session advisors](/spring-ai/session/session-chat-client-sequence.svg)

モデル呼び出しごとに、メモリアドバイザーは以下を行います。

1. すべてのリクエストに存在する必要がある `SESSION_ID_CONTEXT_KEY` からセッション ID を解決し、セッションが存在しない場合は作成します。
   アドバイザーによって作成されたセッションには、[エージェント属性](./concepts.md#session-concepts-session)などの `SESSION_METADATA_CONTEXT_KEY` のメタデータが付与されます。
2. 設定された `eventFilter`（リクエストごとのフィルターとマージされたもの）を使用してアクティブなビューを読み取ります。これは常にビューの範囲内で行われ、コンパクションの対象となったイベントがプロンプトに到達することはありません。
3. プロンプトを構築します。最新の保存されたシステムメッセージ（存在する場合）およびリクエストのシステムメッセージを先頭に配置（完全な重複は1回のみ保持）、続いてリクエストにまだ含まれていない履歴、最後にリクエストのメッセージを配置します。
   ツールループの2ラウンド目以降は、ループのプロンプトにそれまでのターンが含まれるため、その重複箇所の前にある履歴のみが先頭に追加されます。
4. `MessageFilter` の対象となるリクエストの末尾のユーザーメッセージ、またはツール結果（常に保存）を保存します。
5. モデルが応答した後、`MessageFilter` の対象となる応答を保存します（ただし、ツール呼び出しを含む応答は常に保存されます）。

`ChatClient` 呼び出しごとに、ターンアドバイザーはセッションを検索または作成し、以前のターンで結果のないまま残されたツール呼び出しに応答します。呼び出しが戻ると、モデルラウンドを経ずに終了したループ（`returnDirect` ツール、またはツール呼び出し制限の超過）のツール結果を保存し、コンパクションのトリガーを実行します。

## セットアップ {#_setup}

`SessionAdvisors` は、`ChatClient` 自体が登録するツール呼び出しループの前後におけるデフォルトの順序で両方のアドバイザーを構築します。ターンアドバイザーはその外側（`Ordered.HIGHEST_PRECEDENCE + 200`）、メモリアドバイザーはその内側（`HIGHEST_PRECEDENCE + 1000`）に配置されます。

![The session advisors](/spring-ai/session/session-advisors-classes.svg)

```java
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(SessionAdvisors.builder(sessionService)
        .compaction(new TurnCountTrigger(20), WindowCompactionStrategy.builder().lastTurns(10).build())
        .asyncCompaction(true)                                    // 応答が返された後にコンパクションを実行
        .sessionIdInToolContext(true)                             // セッションツールがセッション ID を検出できるようにする
        .memory(memory -> memory.eventFilter(EventFilter.lastN(50)))  // メモリアドバイザーをカスタマイズ
        .build())                                                 // List<Advisor>: ターン、続いてメモリ
    .build();

String answer = chatClient.prompt()
    .user("Hello")
    .advisors(SessionAdvisors.session(sessionId))
    .call()
    .content();
```

アドバイザーの配置順序を自分で設定したい場合は、個別に構築します。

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

コンパクションのトリガーと戦略はセットで設定します。どちらか一方のみを設定すると `build()` 時に例外がスローされます。
`asyncCompaction(true)` を設定すると、応答が返された後にアドバイザーの `Scheduler` 上でコンパクションが実行されるため、要約戦略によって応答のレイテンシにモデル呼び出しのオーバーヘッドが加わることがなくなります。セキュリティコンテキストなどの呼び出し元のコンテキスト（ブロッキング呼び出し元のスレッドローカル、またはリアクティブ呼び出し元が Reactor コンテキストに保持しているもの）も一緒に引き継がれます。
1つのセッションに対して1つのアドバイザーから同時に実行されるコンパクションは1つのみです。新しいターンの書き込みによって追い抜かれたコンパクションは、それらの書き込みをビュー内に保持したまま同じ要約で適用され、別のコンパクションの境界に達するか、何度もターンに追い抜かれ続ける場合にのみ、次のターンまで待機します。
コンパクションはベストエフォートで実行されます。失敗した場合はログが記録され、応答が返されます。

`sessionIdInToolContext(true)` を設定すると、ターンアドバイザーが各呼び出しのツールコンテキストにセッション ID を設定するため、呼び出し側で `toolContext(..)` を指定しなくても[セッションリコールツール](./recall.md#session-recall-tool)がセッション ID を見つけられるようになります。
これはデフォルトでは無効（off）になっています。有効にすると、その呼び出しのすべてのツールにセッション ID が公開され、MCP サーバーにもリクエストのメタデータとして送信されます。
影響についての詳細は、[ツールへのセッション ID の提供](./recall.md#session-recall-session-id)を参照してください。

::: info
メモリアドバイザーのデフォルトの順序では `ToolCallingAdvisor` のループの内側に配置されるため、ラウンドごとに1回実行されます。
これは意図的な設計です。各ラウンドのプロンプトはセッションから再構築され、各ラウンドの末尾のメッセージとモデルの応答のみが保存されます。
`SessionMemoryAdvisor` は `MemoryAdvisor` であるため、`ChatClient` 自体が登録するループは自身の履歴をオフにして実行され、システムプロンプトと最後のツール結果のみを送信します。履歴をオンにして構成されたループは、ロードされた履歴の末尾にあるそれまでのターンを送信し、重複する前の履歴のみが先頭に追加されます。
メッセージは同一性ではなく内容によって比較されるため、リポジトリがメッセージメタデータを保持していない場合でもこのチェックは有効です。
システムメッセージがないリクエストに対してループが代用として使用する空のシステムメッセージは送信されません。
:::

## コンテキストキー {#session-chat-client-keys}

| キー | 値 | 用途 |
| --- | --- | --- |
| `SessionMemoryAdvisor.SESSION_ID_CONTEXT_KEY` | `"chat_memory_conversation_id"`（`MemoryAdvisor.CONVERSATION_ID` と同一） | 呼び出しが実行されるセッション。`SessionAdvisors.session(id)` で設定します。省略すると `IllegalStateException` がスローされます（共有のデフォルトセッションを使用すると、異なるユーザーの履歴が暗黙的にマージされてしまうためです）。 |
| `SessionMemoryAdvisor.SESSION_METADATA_CONTEXT_KEY` | `"chat_memory_session_metadata"` | アドバイザーが初回使用時に作成するセッションのメタデータを含む `Map<String, Object>`。既存のセッションでは無視されます。エージェント属性を設定するには、`.defaultAdvisors(a -> a.param(SESSION_METADATA_CONTEXT_KEY, Map.of(SessionAttributes.AGENT_NAME, "support")))` で設定します。独自のマトリックス/マップを渡すリクエストは、そのデフォルト全体を置き換えます。 |
| `SessionMemoryAdvisor.EVENT_FILTER_CONTEXT_KEY` | `"chat_memory_event_filter"` | アドバイザーのフィルターとマージされる、リクエストごとの `EventFilter`。 |
| `SessionMemoryAdvisor.REQUEST_EVENT_ID_CONTEXT_KEY` | `"chat_memory_request_event_id"` | アドバイザーによって設定される、リクエストの末尾のユーザーメッセージまたはツールメッセージを保存したイベントの ID（何も保存されなかった場合は不在）。転送されたリクエスト、または `call().chatClientResponse().context()` から読み取ります。 |
| `SessionMemoryAdvisor.RESPONSE_EVENT_IDS_CONTEXT_KEY` | `"chat_memory_response_event_ids"` | アドバイザーによってレスポンスに設定される、応答のアシスタントメッセージを保存したイベント ID の `List<String>`（何も保存されなかった場合は空）。 |

## リクエストごとのフィルター {#session-chat-client-filter}

`EVENT_FILTER_CONTEXT_KEY` とともに `EventFilter` を渡すことで、アドバイザーを再構成せずに1回の呼び出しの履歴を絞り込むことができます。

```java
String answer = chatClient.prompt()
    .user("Quick summary please")
    .advisors(a -> a
        .param(SessionMemoryAdvisor.SESSION_ID_CONTEXT_KEY, sessionId)
        .param(SessionMemoryAdvisor.EVENT_FILTER_CONTEXT_KEY, EventFilter.lastN(5)))
    .call()
    .content();
```

リクエストのフィルターは、`EventFilter.merge` を使用してアドバイザーのフィルターとマージされます。タイプとウィンドウはリクエスト側の設定が優先され、フラグは論理和（OR）され、ビューは常にマージされます。
詳細については、[イベントのフィルタリング](./event-filter.md)を参照してください。

## 保存される内容 {#session-chat-client-stored}

`EventFilter` が保存されたイベントのうちプロンプトにロードするものを制御するのに対し、`MessageFilter` はそもそもどのメッセージを保存するかを制御します。
フィルターによって拒否されたメッセージは一切永続化されませんが、送信されるプロンプトには影響しません。

|  | `EventFilter`（読み取り側） | `MessageFilter`（書き込み側） |
| --- | --- | --- |
| 適用タイミング | モデル呼び出し前の履歴のロード時 | リクエストのメッセージおよび応答の追加時 |
| 対象 | 保存されている `SessionEvent` | 保存されようとしている `Message` |
| 拒否された項目 | ログに残るが、プロンプトからは非表示 | 一切書き込まれない |
| ツールメッセージ | 対応する相手のないツール呼び出しまたは結果はプロンプトから除外される | フィルターの指定に関わらず常に保存される |

```java
SessionMemoryAdvisor.builder(sessionService)
    // "confidential" を含むメッセージは保存せず、空の応答もスキップする
    .messageFilter(MessageFilter.containsText("confidential").negate().and(MessageFilter.skipEmptyMessages()))
    .build();
```

| ファクトリ | 動作 |
| --- | --- |
| `MessageFilter.all()` | すべてのメッセージを保存します。 |
| `MessageFilter.skipEmptyMessages()` | テキスト、ツール呼び出し、メディアのないアシスタントメッセージをスキップします（デフォルト）。一部のモデルでは、空のアシスタントメッセージが履歴として再生されると拒否される場合があります。 |
| `MessageFilter.byMessageType(types…)` | リストされたメッセージタイプのみを保存します。 |
| `MessageFilter.containsText(keyword)` | 大文字と小文字を区別せず、指定したキーワードをテキストに含むメッセージのみを保存します。 |

`MessageFilter` は関数型インターフェースであり、`and()`、`or()`、`negate()` を使用してフィルターを組み合わせることができます。
カスタムフィルターを設定するとデフォルトのフィルターが置き換わるため、空メッセージ除外の保護を維持したい場合は `skipEmptyMessages()` と組み合わせてください。

ツールの呼び出しとツールの実行結果は、フィルターの指定に関わらず常に保存されます。どちらか一方しか存在しないプロンプトは、どのプロバイダーでも拒否されるためです。
ツールのやり取りをプロンプトに含めたくない場合は、読み取り時に非表示にしてください。そうすることで、アドバイザーは結果のないツール呼び出しをプロンプトから除外します。

```java
SessionMemoryAdvisor.builder(sessionService)
    .eventFilter(EventFilter.builder().messageTypes(Set.of(MessageType.USER, MessageType.ASSISTANT)).build())
    .build();
```

## ツール呼び出しの整合性 {#session-chat-client-integrity}

どのプロバイダーでも、ツール呼び出しを含むアシスタントメッセージの直後に、それに応答するツールメッセージが続いていないプロンプトは拒否されます。
アドバイザーは、ログを変更することなく、両端でそのような事態が発生するのを防ぎます。

- **ウィンドウはターン全体を維持する。**
  `lastN` ウィンドウは、リポジトリによってそれが含まれるターンの開始位置まで自動的に拡張されるため、ツール呼び出しがその結果なしで読み取られることはありません。
- **読み取りガード。**
  履歴をロードした後、直後に続くツールメッセージによってすべての呼び出しに応答されていないアシスタントのツール呼び出しはプロンプトから除外されます。また、先行する呼び出しに応答していないツールメッセージも同様に除外されます。
  アドバイザーは `WARN` ログを出力し、考えられる原因（`TOOL` イベントを非表示にしている `messageTypes` フィルター、または途中で失敗したループなど）を示します。
- **書き込み側。**
  ツールの呼び出しと結果は常に保存されます。
  呼び出し後にモデルラウンドを経ずに終了するループ（`returnDirect` ツール、またはツール呼び出し制限の超過）は、自身で結果を保存しません。
  その場合、`SessionTurnAdvisor` がそれらを保存します。直接返された結果、または制限超過の場合は実行された呼び出しの結果、制限を超過させた呼び出しに対する超過情報、およびそれ以降の呼び出しに対する注記が保存されます。
- **以前のターンで未完了のまま残された呼び出し。**
  ターンは、ツール呼び出しが保存されたものの結果がない状態で終了することがあります。例えば、ループが[確認が必要なツール呼び出し](../tools/tool-call-confirmation.md)で一時停止し、ユーザーが判断の代わりに新しいメッセージを送信した場合や、応答が保存された後にループが失敗した場合などです。
  次のターンが開始されると、`SessionTurnAdvisor` はログ内のそのような各呼び出しに対して `SessionTurnAdvisor.UNANSWERED_TOOL_RESULT`（"No result was recorded for this tool call."）で応答します。これにより、モデルは呼び出しを認識でき、読み取りガードが何も除外する必要がなくなります。
  このテキストはログが把握している情報のみを伝えます（失敗したループの後でも、ツール自体は実行された可能性があるためです）。
  これらの呼び出しに対する結果を伴うリクエスト（確認を再開する場合の動作）は、変更されずにそのまま保持されます。
  書き込みはバージョンチェックされます。別のライターによって先に結果が保存された場合は、何も追加されません。

ログの記録仕様により、以下の3つの制約が生じます。

- **1つのセッションにつき一度に1つの呼び出しのみ。**
  ログにはターンが現在実行中であるかどうかは記録されません。
  ツールがまだ実行中であるセッションに対して2回目の呼び出しを行うと、放棄された一時停止後と同じように未完了のツール呼び出しが検出され、それに応答してしまいます。その結果、実際の結果が2つ目の応答として届き、読み取りガードによって除外されてしまいます。
  また、1つのセッションで2つの呼び出しが並行して実行されると、メッセージが入り乱れる原因にもなります。
  セッションの呼び出しは、アプリケーション側で直列化（シリアライズ）してください。
- **新しい入力は一時停止を閉じる。**
  新しいメッセージが受け入れられると、一時停止されていた呼び出しは解決されたとみなされます。
  その後でその確認を再開しないでください。そのツール結果は2つ目の応答になってしまいます。
  ユーザーが拒否したことを記録するには、新しいメッセージを受け入れる前に、自身で呼び出しを拒否（deny）してください。[放棄された一時停止](../tools/tool-call-confirmation.md#abandoned-pauses)を参照してください。
- **すべてかゼロか（All or nothing）。**
  未完了の呼び出しの一部に対してのみ結果をもたらすリクエストは、全体としてそのまま扱われます。その場合、読み取りガードによって応答とその結果がプロンプトから除外されます。

## ストリーミングとスレッド {#_streaming_and_threads}

どちらのアドバイザーも、`call()` および `stream()` のセッションの読み取りと書き込みを `Scheduler`（デフォルトでは `BaseAdvisor.DEFAULT_SCHEDULER`）上で実行します。
ストリームでは、応答の集約とコンパクションがスケジューラー上に再度パブリッシュされるため、モデルのストリーミングスレッド上で処理が実行されることはありません。
ストリーミングされたチャンクには `RESPONSE_EVENT_IDS_CONTEXT_KEY` は含まれません。