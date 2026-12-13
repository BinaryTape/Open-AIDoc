# Recall

コンパクション（Compaction）は、古いメッセージをアクティブなビューから除外することでプロンプトを小さく保ちます。
それらのメッセージはログに残ります。
Recall は、それらを再び見つけ出すための手段です。セッションのメッセージ全体に対するキーワード検索を提供し、自身のコードから利用できるだけでなく、ツールを通じてモデルからも利用できます。

## セッションの検索 {#_searching_a_session}

`SessionService.searchEvents(id, query)` は、`EventQuery` が見つけたメッセージイベントを、古い順に1ページずつ返します。

```java
// 大文字・小文字を無視して "invoice" を含むメッセージの最初のページ
List<SessionEvent> found = sessionService.searchEvents(id, EventQuery.keyword("invoice"));

// 過去1週間以内の両方の単語を含むメッセージ（20件単位の2ページ目）
EventQuery query = EventQuery.builder()
    .keywords("invoice", "refund")
    .matchMode(EventQuery.MatchMode.ALL)
    .since(Instant.now().minus(7, ChronoUnit.DAYS))
    .page(1)
    .pageSize(20)
    .build();
```

| オプション | 意味 |
| --- | --- |
| `keywords` | 1つ以上のキーワード（最大20個、各最大200文字）。メッセージのテキストにそのキーワードが含まれている場合に一致します（大文字・小文字は無視）。テキストとして扱われるため、`%`、`_`、`[` はワイルドカードにはなりません。 |
| `matchMode` | デフォルトの `ANY` はキーワードのいずれかを含むメッセージに一致し、`ALL` はすべてのキーワードを含むメッセージに一致します。 |
| `messageTypes` | 検索対象のメッセージタイプ。デフォルトはすべてのタイプです。 |
| `since` | この時点以降（マイクロ秒単位）のイベントのみを対象とします。 |
| `page`, `pageSize` | 0始まりの一致ページ番号とそのサイズ。デフォルトは10で、最大100です。検索は最初の一致1000件以内でページングされ、それを超えるページは拒否されます。 |

これらの制約により、1回の検索にかかるコストが抑えられます。ストアは最初の一致からリクエストされたページまでの一致を読み取ります。

プロンプトを提供する [`EventFilter`](./event-filter.md) の読み取りと、検索がカバーする範囲には次のような違いがあります。

- **ログ全体:**
  検索は、コンパクションの対象となったイベントも見つけ出します。
  アクティブなビューだけを見るわけではありません。
- **テキストによるメッセージのみ:**
  他のタイプのイベントは検索されません。
  ツールの結果データはメッセージテキストの外部に保持されるため、検索では見つかりません。
- **合成（Synthetic）イベントは対象外:**
  サマリー（要約）は、ログがすでに保持している内容を繰り返したものにすぎません。
- **単一セッション:**
  検索が別のセッションを読み取ることはありません。
  1人のユーザーのセッション全体を検索するには、`findByMetadata(SessionAttributes.PRINCIPAL_NAME, name)` でセッションを一覧取得し、それぞれを検索します。
- **ASCII以外の文字の扱いはストアに依存:**
  ASCIIテキストはどのストアでも同じように一致します。
  それ以外のテキストについては、データベースの照合順序（Collation）によって決定されます。たとえば、MySQLやMariaDBはデフォルトでアクセント記号を無視するため、PostgreSQLとは異なり `cafe` で `café` がヒットします。
  データベースはキーワードとテキストの両方の大文字・小文字を区別しない（Fold）ため、メッセージは常に自身の単語と一致します。

`JdbcSessionRepository` はSQLで検索を実行します。
これを実装していないリポジトリは、セッションのログを読み取ってメモリ上でマッチングを行います。これは `EventQuery.apply(events)` が行う処理と同じです。

## `conversation_search` ツール {#session-recall-tool}

`SessionRecallTools` は、モデルに対して同様の検索をツールとして提供します。
モデルは、自身のコンテキスト内に存在しなくなった情報が必要になったときに、このツールを呼び出します。

```java
ChatClient client = ChatClient.builder(chatModel)
    .defaultAdvisors(SessionAdvisors.builder(sessionService).build())
    .defaultTools(SessionRecallTools.builder(sessionService).build())
    .build();

String reply = client.prompt()
    .user(text)
    .advisors(SessionAdvisors.session(sessionId))
    .toolContext(Map.of(SessionRecallTools.SESSION_ID_CONTEXT_KEY, sessionId)) // (1)
    .call()
    .content();
```

1. ツールは、検索対象のセッションをツールコンテキストから読み取ります。
   `UUID` など `String` ではない値は、その文字列表現として扱われます。
   Advisor のパラメータはツールには届かないため、セッションIDは2回渡されます（Advisor とツールコンテキストのそれぞれに渡します）。
   両方とも同じキーを使用します。
   [ツールへのセッションIDの受け渡し](#session-recall-session-id) では、これを1回で渡す方法を説明しています。

ツールはモデルから以下の引数を受け取ります。

| 引数 | 意味 |
| --- | --- |
| `query` | カンマ区切りの1つ以上のキーワード。キーワードはリテラルテキストです。`invoice, refund` は2つの単語を検索し、`invoice refund` はその完全なフレーズを検索します。 |
| `match` | デフォルトの `any`、または `all`。それ以外の値が渡された場合はエラーテキストが返されます。 |
| `page` | 一致結果のページ番号（0から開始）。 |

結果は、古い順の一致結果を1ページ分のJSONとして返します。

```json
{
  "results": [
    { "timestamp": "2026-11-11T09:30:00Z", "type": "user", "text": "Where is my invoice?" }
  ],
  "nextPage": 1
}
```

`nextPage` はページが一杯の場合に存在し、後続の一致結果が存在する可能性があること、および検索がそのページをまだ読み取れることを示します。
一致する結果がない場合、ツールは「No results found.」と返し、それ以降のページでは「No more results.」と返します。
上記の制限を超えたクエリに対しては、モデルがそれに対応できるようにエラーテキストを返します。

ビルダーの2つのオプションによって、1回の呼び出しでプロンプトに含まれる内容が制限されます。

- `pageSize(n)`: 1ページあたりに含まれる一致件数（デフォルトは10件）。
- `maxTextLength(n)`: 結果テキストの最大長（デフォルトは1000文字）。
  これより長いメッセージは、最初に見つかったキーワードの前後を抜粋したテキストに切り詰められ、省略された部分には `…` が付けられます。
  この制限がない場合、コンパクションによって削除された情報が検索によって再びプロンプトに戻されてしまう可能性があります。

検索は現在のターンを含むログ全体を対象とするため、質問をしているメッセージ自体が検索結果に含まれる場合があります。

モデルがセッションを指定することはありません。
ツールはツールコンテキストのセッションのみを検索し、それ以外のセッションは検索しません。また、読み取り専用です。

## ツールへのセッションIDの受け渡し {#session-recall-session-id}

ツールは、呼び出し時のツールコンテキスト内にセッションIDを必要とします。
これを設定するには2つの方法があります。

### 呼び出しごとに渡す {#_pass_it_on_every_call}

これは前述のデフォルトの方法です。`advisors(SessionAdvisors.session(sessionId))` と並んで `toolContext(Map.of(SessionRecallTools.SESSION_ID_CONTEXT_KEY, sessionId))` を指定します。
自身のコードが明示的に設定したもの以外はツールコンテキストに渡されません。

これを指定しない呼び出しは、モデルが検索を実行することを決定した場合に限り、次の2つのいずれかの方法で失敗します。

- セッションIDを保持していないツールコンテキストの場合、ツールは何も検索せず、モデルに対して検索が利用できない旨を伝えます。
- ツールコンテキストがまったく指定されていない場合、呼び出しは `IllegalArgumentException` で失敗します。この場合、Spring AI は `ToolContext` を受け取るツールを呼び出しません。

### ターンAdvisorに追加させる {#_let_the_turn_advisor_add_it}

`sessionIdInToolContext(true)` を指定すると、`SessionTurnAdvisor` は自身が処理するすべての呼び出しのツールコンテキストにセッションIDを追加します。
これにより、セッションIDは1回渡すだけで済みます。

```java
ChatClient client = ChatClient.builder(chatModel)
    .defaultAdvisors(SessionAdvisors.builder(sessionService)
        .sessionIdInToolContext(true)
        .build())
    .defaultTools(SessionRecallTools.builder(sessionService).build())
    .build();

String reply = client.prompt()
    .user(text)
    .advisors(SessionAdvisors.session(sessionId))
    .call()
    .content();
```

自身のコードでツールコンテキストに設定したセッションIDが優先され、ツールコンテキストのその他のエントリも保持されます。
このオプションはターンAdvisorに備わっているため、`SessionAdvisors` または独自実装の `SessionTurnAdvisor` が必要です。メモリAdvisor単体ではIDは追加されません。

ツールコンテキストはセッションツール専用ではないため、デフォルトでは無効（off）になっています。
コンテキストは、その呼び出しのすべてのツールに渡されます。
このオプションを有効にすると、次のような影響があります。

- **`ToolContext` を受け取るすべてのツールがセッションIDを参照できるようになります**（`conversation_search` だけでなくすべてのツール）。
- **MCPサーバーがそれを受信します。**
  Spring AI は、ツールコンテキストのエントリをツール呼び出しのメタデータとして MCP サーバーに送信します。
  このオプションを有効にすると、モデルが呼び出す各 MCP ツールのサーバーにセッションIDが送信されます。
  送信を防ぐには、そのキーを除外する `ToolContextToMcpMetaConverter` Bean を宣言します。

  ```java
  @Bean
  ToolContextToMcpMetaConverter toolContextToMcpMetaConverter() {
      ToolContextToMcpMetaConverter defaults = ToolContextToMcpMetaConverter.defaultConverter();
      return toolContext -> {
          Map<String, Object> meta = new HashMap<>(defaults.convert(toolContext));
          meta.remove(SessionRecallTools.SESSION_ID_CONTEXT_KEY);
          return meta;
      };
  }
  ```

- **`ToolContext` を受け取るツールが、ツールコンテキスト不足で拒否されなくなります。**
  このオプションがない場合、Spring AI はツールコンテキストなしでそのようなツールに到達した呼び出しを失敗させます。
  オプションを有効にするとツールコンテキストが空になることはなくなるため、ツールは実行されますが、コンテキストにはセッションIDしか保持されておらず、そのツールが期待しているエントリが含まれていない可能性があります。

最初の2つの影響は、自身のコードでツールコンテキストにセッションIDを設定した時点から、1つ目の方法にも同様に適用されます。
違いは、1つ目の方法では呼び出しごとにコード側で選択できる点にあります。