# Recall

コンパクション（compaction）は、古いメッセージをアクティブなビューから除外することで、プロンプトのサイズを小さく保ちます。
それらのメッセージはログ内に残ります。
Recall（想起）は、それらを再び見つけ出すための仕組みです。自身のコードから、またツールを介してモデルから、セッションのメッセージに対してキーワード検索を実行します。

## セッションの検索 {#_searching_a_session}

`SessionService.searchEvents(id, query)` は、`EventQuery` が見つけたメッセージイベントを、古い順に1ページずつ返します。

```java
// 大文字と小文字を区別せず、"invoice" を含むメッセージの最初のページを取得
List<SessionEvent> found = sessionService.searchEvents(id, EventQuery.keyword("invoice"));

// 過去1週間以内の両方の単語を含むメッセージ、20件ごとの2ページ目を取得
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
| `keywords` | 1つ以上のキーワード。最大20個、それぞれ最大200文字。大文字と小文字を区別せず、メッセージのテキストにキーワードが含まれている場合に一致します。プレーンテキストとして扱われるため、`%`、`_`、`[` はワイルドカードになりません。 |
| `matchMode` | デフォルトの `ANY` はキーワードのいずれかを含むメッセージに一致し、`ALL` はすべてのキーワードを含むメッセージに一致します。 |
| `messageTypes` | 検索対象のメッセージタイプ。デフォルトではすべてのタイプです。 |
| `since` | マイクロ秒単位で、この時点以降のイベントのみを対象とします。 |
| `page`, `pageSize` | 0から始まる一致結果のページ番号とそのサイズ。デフォルトは10で、最大100です。検索は最初の1000件の一致結果内でページネーションを行い、それを超えるページは拒否されます。 |

これらの制限により、1回の検索コストが抑えられます。ストアは、最初の一致結果から要求されたページまでを読み込みます。

検索の対象範囲は、プロンプト用に使用される [`EventFilter`](./event-filter.md) の読み込みとは異なります。

- **ログ全体。**
  検索はコンパクションの対象となったイベントも見つけ出します。
  アクティブなビューのみを見るわけではありません。
- **メッセージのみ、テキスト単位。**
  他のタイプのイベントは検索されません。
  ツールの結果データはメッセージテキストの外部に保持されるため、検索で見つかりません。
- **合成イベントは対象外。**
  要約は、ログにまだ保持されている内容を繰り返したものに過ぎません。
- **1つのセッション。**
  検索が別のセッションを読み込むことはありません。
  1人のユーザーのセッションを検索するには、`findByMetadata(SessionAttributes.PRINCIPAL_NAME, name)` でセッションを一覧取得し、それぞれを検索します。
- **ASCII以外の文字はストアの仕様に従う。**
  ASCIIテキストはどこでも同じように照合されます。
  それ以外のテキストは、データベースの照合順序（collation）によって決定されます。たとえばMySQLやMariaDBはデフォルトでアクセント記号を無視するため、`cafe` で検索すると `café` がヒットしますが、PostgreSQLではヒットしません。
  データベースはキーワードとテキストの両方の大文字/小文字を揃える（fold）ため、メッセージは常に自身の単語と一致します。

`JdbcSessionRepository` はSQLで検索を実行します。
これを実装していないリポジトリは、セッションのログを読み込んでメモリ内で照合します。これは `EventQuery.apply(events)` が行う処理と同じです。

## `conversation_search` ツール {#session-recall-tool}

`SessionRecallTools` は、モデルに同様の検索機能をツールとして提供します。
モデルはコンテキスト内に存在しなくなった情報が必要になったときに、このツールを呼び出します。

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
   `UUID` などの `String` ではない値は、その文字列表現として扱われます。
   Advisorのパラメータはツールには届かないため、セッションIDはAdvisorとツールコンテキストの2箇所に渡されます。
   どちらも同じキーを使用します。
   [ツールへのセッションIDの受け渡し](#session-recall-session-id) では、1度だけ渡す方法を説明しています。

ツールはモデルから以下の引数を受け取ります。

| 引数 | 意味 |
| --- | --- |
| `query` | カンマで区切られた1つ以上のキーワード。キーワードはリテラルテキストです。`invoice, refund` は2つの単語を検索し、`invoice refund` はその完全なフレーズを検索します。 |
| `match` | デフォルトの `any`、または `all`。それ以外の値が渡されるとエラーテキストが返されます。 |
| `page` | 0から始まる一致結果のページ番号。 |

一致結果の1ページ分を、古い順のJSONとして返します。

```json
{
  "results": [
    { "timestamp": "2026-11-11T09:30:00Z", "type": "user", "text": "Where is my invoice?" }
  ],
  "nextPage": 1
}
```

`nextPage` はページが満杯のときに存在し、さらに一致結果が続く可能性があること、そして検索がそのページをまだ読み込めることを示します。
一致する結果がない場合、ツールは "No results found." と返し、以降のページでは "No more results." と返します。
上記の制限を超えたクエリに対しては、モデルが対処可能なエラーテキストが返されます。

2つのビルダーオプションにより、1回の呼び出しでプロンプトに投入されるデータ量が制限されます。

- `pageSize(n)`: 1ページあたりの一致件数。デフォルトは10です。
- `maxTextLength(n)`: 結果の最大テキスト長。デフォルトは1000文字です。
  これより長いメッセージは、最初に見つかったキーワードの前後を抜粋し、切り捨てられた部分には `…` が付加されます。
  この制限がない場合、コンパクションによって削除された内容が検索によってプロンプトへ再び戻されてしまう可能性があります。

検索は現在のターンを含むログ全体を対象とするため、質問を行っているメッセージ自体が一致結果に含まれる場合もあります。

モデルがセッションを指定することはありません。
ツールはツールコンテキストにあるセッションのみを検索し、他のセッションは検索しません。また、読み取りのみを行います。

## ツールへのセッションIDの受け渡し {#session-recall-session-id}

ツールは、呼び出し時のツールコンテキスト内にセッションIDを必要とします。
これを受け渡すには2つの方法があります。

### 呼び出しごとに渡す {#_pass_it_on_every_call}

これは上記で示したデフォルトの方法です。`advisors(SessionAdvisors.session(sessionId))` の横に `toolContext(Map.of(SessionRecallTools.SESSION_ID_CONTEXT_KEY, sessionId))` を指定します。
自身のコードで設定したもの以外はツールコンテキストには届きません。

これを省略した呼び出しは、モデルが検索を実行しようとした場合にのみ、以下の2つのいずれかの形で失敗します。

- ツールコンテキストにセッションIDが含まれていない場合、ツールは何も検索せず、検索が利用できない旨をモデルに伝えます。
- ツールコンテキスト自体が存在しない場合、呼び出しは `IllegalArgumentException` で失敗します。この場合、Spring AIは `ToolContext` を受け取るツールを呼び出しません。

### ターンAdvisorに追加させる {#_let_the_turn_advisor_add_it}

`sessionIdInToolContext(true)` を設定すると、`SessionTurnAdvisor` は自身がアドバイスするすべての呼び出しのツールコンテキストにセッションIDを追加します。
これにより、セッションIDは1度渡すだけで済みます。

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

自身のコードでツールコンテキストに設定したセッションIDが優先され、ツールコンテキストの他のエントリも維持されます。
このオプションはターンAdvisorに備わっているため、`SessionAdvisors` または独自の `SessionTurnAdvisor` が必要です。メモリAdvisor単体ではIDを追加しません。

ツールコンテキストはセッションツール専用ではないため、デフォルトでは無効になっています。
ツールコンテキストは、その呼び出しに含まれるすべてのツールに渡されます。
このオプションを有効にすると、以下の影響があります。

- **`conversation_search` だけでなく、`ToolContext` を受け取るすべてのツールからセッションIDが見えるようになります**。
- **MCPサーバーがそれを受信します。**
  Spring AIは、ツールコンテキストのエントリをツール呼び出しのメタデータとしてMCPサーバーに送信します。
  このオプションが有効な場合、モデルが呼び出すすべてのMCPツールがそのサーバーにセッションIDを送信します。
  これを除外するには、キーを取り除く `ToolContextToMcpMetaConverter` Beanを宣言します。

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

- **`ToolContext` を受け取るツールが、ツールコンテキストの欠落によって拒否されなくなります。**
  このオプションがない場合、Spring AIはツールコンテキストなしでそのようなツールに到達した呼び出しを失敗させます。
  オプションがある場合、ツールコンテキストは決して空にならないため、ツールは実行されます。ただし、そのコンテキストにはセッションIDのみが含まれ、ツールが期待する他のエントリが含まれていない可能性があります。

最初の2つの影響は、自身のコードがツールコンテキストにセッションIDを設定した瞬間から、最初の方法にも同様に当てはまります。
違いは、最初の方法では呼び出しごとにコード側で選択できるという点です。