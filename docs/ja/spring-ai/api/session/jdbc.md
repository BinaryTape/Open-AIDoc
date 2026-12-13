# JDBC リポジトリ

`spring-ai-session-jdbc` はセッションをリレーショナルデータベースに保存します。
PostgreSQL、MySQL、MariaDB、Microsoft SQL Server、および H2 を標準でサポートしています。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-session-jdbc</artifactId>
</dependency>
```

## テーブル {#_tables}

```text
AI_SESSION          session metadata: id, created_at, expires_at, metadata JSON, event_version
AI_SESSION_INDEX    the indexed metadata attributes: session_id, attr_name, attr_value (FK → AI_SESSION)
AI_SESSION_EVENT    the event log, ordered by a database-assigned seq (FK → AI_SESSION, ON DELETE CASCADE)
```

ログは追記専用（append-only）です。コンパクションはアクティブビューをイベント ID で指定する `COMPACTION` 行を追記するだけであり、行を更新または削除することは決してありません。

## スキーマ {#_schema}

スキーマスクリプトはクラスパス上にあります。
サポートされている各データベースには、データベースのメタデータから検出されるダイアレクト（Dialect）とスクリプトが存在します。

| データベース | ダイアレクト | スクリプト |
| --- | --- | --- |
| PostgreSQL | `PostgresJdbcSessionRepositoryDialect` | `org/springframework/ai/session/jdbc/schema-postgresql.sql` |
| MySQL, MariaDB | `MysqlJdbcSessionRepositoryDialect` | `org/springframework/ai/session/jdbc/schema-mysql.sql` |
| Microsoft SQL Server (2016 以降) | `SqlServerJdbcSessionRepositoryDialect` | `org/springframework/ai/session/jdbc/schema-sqlserver.sql` |
| H2 | `H2JdbcSessionRepositoryDialect` | `org/springframework/ai/session/jdbc/schema-h2.sql` |

これら以外のデータベースは、起動時に `IllegalStateException` で拒否されます。それらを使用する場合は、`JdbcSessionRepositoryDialect` を実装してビルダーに渡してください。

自動設定（Auto-configuration）を使用する場合、`initialize-schema` によって起動時にスクリプトが適用されます。
それ以外の場合は、Spring Boot の SQL 初期化（`spring.sql.init.schema-locations=classpath:org/springframework/ai/session/jdbc/schema-postgresql.sql`）を使用するか、マイグレーションツールにスクリプトをコピーしてください。
スクリプトは再実行しても安全です。

## 手動での Bean セットアップ {#_manual_bean_setup}

```java
@Bean
SessionRepository sessionRepository(DataSource dataSource) {
    return JdbcSessionRepository.builder()
        .dataSource(dataSource)                               // ダイアレクトが自動検出されます
        .build();
}

@Bean
SessionService sessionService(SessionRepository sessionRepository) {
    return DefaultSessionService.builder().sessionRepository(sessionRepository).build();
}
```

ビルダーはオプションのオーバーライドを受け付けます。

```java
JdbcSessionRepository.builder()
    .dataSource(dataSource)
    .dialect(new PostgresJdbcSessionRepositoryDialect())      // 明示的なダイアレクト
    .transactionManager(transactionManager)                   // 独自のトランザクションマネージャー
    .jsonMapper(jsonMapper)                                   // メタデータとペイロードの JSON シリアライゼーション
    .indexedAttributes(Set.of("tenant"))                      // プリンシパル名以外のインデックス対象属性
    .build();
```

## 設計上の注意点 {#_design_notes}

**イベントのシリアライゼーション。**
イベントは 4 つのカラムに保存されます: `event_type`、`message_type`（メッセージを持つイベントの `MessageType`、それ以外は `NULL`）、`message_content`（そのメッセージのプレーンテキスト。ストア側で検索できるように独立したカラム）、および `payload`（JSON、決して `NULL` にはならない）。
セッションおよびイベントの `metadata` カラムも JSON であり、決して `NULL` にはなりません。null 許容だった以前のスクリプトから作成されたテーブルには、制約を追加する必要があります。
メッセージを持つイベントの場合、ペイロードにはメッセージの順序付けられた Spring AI の `MessagePart` とそのメタデータが保持され、パーツ固有のポリモーフィックな JSON でシリアライズされるため、メディア、ツール呼び出し、ツールの結果、およびプロバイダー署名付き推論（provider-signed reasoning）がすべてラウンドトリップ後も保持されます。
その他のイベントタイプの場合は、`SessionEvent.getPayload()` が保持されます。
`SessionEventCodec` がこの構造を定義しているため、独自のストアでも同じ形式を維持できます。

**べき等なアペンド。**
`appendEvent` は、挿入前にセッションの行ロック下でイベント ID を検索します。
同じセッションに対してすでに保存されている ID の場合は、リトライされた追加とみなされ何もしません（no-op）。別のセッションで使用されている ID は拒否されます。
一意制約（unique-constraint）違反に頼るのではなく事前にチェックすることで、リプレイによって呼び出し元のトランザクション全体がロールバック専用にマークされたり、PostgreSQL や（`XACT_ABORT ON` の）SQL Server でトランザクションが中断されたりするのを防ぎます。
`saveIfAbsent` も同じ理由で、これら 2 つのデータベースにおいて違反を回避します。PostgreSQL の `INSERT … ON CONFLICT DO NOTHING` や SQL Server の挿入専用 `MERGE` は、更新件数（update count）を通じて既存の ID を通知します。

**楽観的排他制御（Optimistic Concurrency）。**
`AI_SESSION` の `event_version` カラムは、新しいイベントの追加ごと、および成功した `appendEvents` ごとにインクリメントされます。
`appendEvents` は挿入前に `UPDATE … WHERE event_version = ?` でバージョンを確保するため、2 つの並行するコンパクションが両方とも境界を設定してしまうことはありません。
`appendEvent` も同様に、同じ行ロック下で最初にバージョンをインクリメントするため、コンパクションが追加中のイベントを見逃すことはありません。イベントの `seq` はコンパクションがコミットされた後にのみ割り当てられ、以降に追加されたものとしてビューに入ります。

![コンパクションと並行したアペンド](/spring-ai/session/session-jdbc-append-sequence.svg)

**アクティブビュー。**
ビューフラグを指定した読み取りは、セッションの最新の `COMPACTION` 行を選択し、それが指定する行とその境界以降のすべての行を `seq` 順に並べて 1 つのクエリで取得し、`EventFilter.apply` に渡してビューの順序に並べ替え、フィルタリングおよびウィンドウ処理を行います。

**ウィンドウ。**
`lastN` ウィンドウは `ORDER BY seq DESC LIMIT ?`（SQL Server では `OFFSET 0 ROWS FETCH NEXT ? ROWS ONLY`）です。
ウィンドウがターンの途中に位置する場合、`(session_id, seq)` インデックスを使用して、直前のユーザーメッセージとウィンドウの間の行を 1 つの制限付き追加クエリで取得し、ウィンドウがターンを完全に保持できるようにします。
すべてのビューの前に読み取られるセッションの最新の境界は、`(session_id, event_type, seq)` インデックスによって提供されます。

**キーの大文字・小文字の区別。**
MySQL および MariaDB では ID およびインデックスのカラムに `utf8mb4_bin` 照合順序（collation）を使用し、SQL Server では `Latin1_General_100_BIN2` 照合順序を使用するため、他のデータベースと同様に `findByMetadata` や ID の検索で大文字・小文字が区別されます。
これら 3 つのデータベースはキーを比較する際に末尾のスペースを無視するため、セッション ID やイベント ID が末尾のスペースのみで他の ID と異なることがあってはなりません。例えば、それらの環境では `abc` と末尾にスペースが続く `abc` は同一の ID とみなされますが、PostgreSQL や H2 では異なる ID となります。
`findByMetadata` はクエリから返されたセッションに対して値全体を再度比較するため、影響を受けません。

**インデックス付き属性。**
保存のたびに、リポジトリはインデックス対象として設定されたキー（常に `SessionAttributes.PRINCIPAL_NAME` を含む）を持つメタデータエントリを、値の先頭 512 文字で `AI_SESSION_INDEX` に属性ごとに 1 行ずつコピーします。その後、クエリが返したセッション上で完全な値が比較されるため、この行は完全一致用ではなくプレフィックスインデックスとして機能します。
`findByMetadata(name, value)` は、そのテーブルに対する 1 つのクエリと、返された結果に対する完全一致判定を行います。

**`synthetic` カラム** は、メタデータ JSON だけでなく単独でも保存されるため、`excludeSynthetic` はインプロセスでの走査ではなく SQL 述語として処理されます。

**検索。**
`searchEvents` は、セッションのメッセージ行に対する 1 つのクエリです。キーワードごとに 1 つの `LOWER(COALESCE(message_content, '')) LIKE LOWER(?) ESCAPE '!'` 述語が生成され、`OR` または `AND` で結合され、`seq` 順にソートされます。
データベース側で両辺を小文字に変換するため、単一のルールセットでキーワードとテキストの表記ゆれを統一します。
キーワードは 2 つの `%` で挟まれ、`!`、`%`、`_` がエスケープされます（SQL Server では `[` もエスケープ）。これにより、純粋なテキストとして一致判定されます。
ページは最初の一致から読み取られます。クエリは対象ページおよびそれ以前のページに制限され、リポジトリが対象ページを保持します。
テキストインデックスは存在しません。検索は 1 つのセッションの行をスキャンし、これは `(session_id, seq)` インデックスによって範囲が制限されます。
ダイアレクトは、`getKeywordPredicate()` および `toKeywordParameter(keyword)` を使用して述語とバインド値を変更できます。

## 自動設定 {#_auto_configuration}

スターターである `spring-ai-starter-model-session-jdbc` は、Spring Boot の JDBC スターターとともに 2 つの自動設定を提供します。
`JdbcSessionRepositoryAutoConfiguration` は、単一の `DataSource` Bean が存在する場合に `JdbcSessionRepository` を作成し、`SessionServiceAutoConfiguration` は、実装に関係なく単一の `SessionRepository` Bean 上に `DefaultSessionService` を作成します。
どちらも `@ConditionalOnMissingBean` を使用しているため、いずれかのタイプの独自の Bean を宣言すると自動設定は適用されなくなります。
リポジトリは、JDBC や JPA、あるいは JTA など、同じ `DataSource` 上にある場合、アプリケーションの単一の `PlatformTransactionManager` 内で書き込みを実行します。メッセージブローカーやドキュメントストア用などの別のマネージャーが存在する場合、独自に `DataSourceTransactionManager` を使用します。
`SessionServiceDecorator` Bean は、すべての `SessionService` Bean を後処理することなく、認可などの横断的関心事（cross-cutting concern）のために自動設定されたサービスをラップします。

| プロパティ | デフォルト値 | 説明 |
| --- | --- | --- |
| `spring.ai.session.time-to-live` | `60d` | 独自の有効期間を持たないサービスが作成するセッションの有効期間（TTL）。`2h` や `30d` などの任意の `Duration`。 |
| `spring.ai.session.allow-system-messages` | `false` | `SystemMessage` をセッションに保存できるかどうか。[System Messages](./system-messages.md) を参照。 |
| `spring.ai.session.repository.jdbc.initialize-schema` | `embedded` | スキーマスクリプトを実行するタイミング: `embedded`（H2 などの組み込みデータベース）、`always`、または `never`。 |
| `spring.ai.session.repository.jdbc.schema` | `classpath:org/springframework/ai/session/jdbc/schema-@@platform@@.sql` | スキーマスクリプト。`@@platform@@` は検出されたデータベースに解決されます。 |
| `spring.ai.session.repository.jdbc.platform` | detected | `@@platform@@` の解決に使用されるプラットフォーム検出をオーバーライドします。 |
| `spring.ai.session.repository.jdbc.continue-on-error` | `true` | スキーマスクリプトが失敗した場合に起動を続行するかどうか。 |
| `spring.ai.session.repository.jdbc.indexed-attributes` | （空） | プリンシパル名以外にインデックスを作成するメタデータキー。`findByMetadata` がこれらに応答できるようになります。 |

## リポジトリの実装 {#session-jdbc-custom}

ストアは「選択はバックエンドが担い、解釈はコアが担う」という単一のルールの下で `SessionRepository` を実装します。
ログが増大するにつれてコストが高くなるため、フィルタリングとウィンドウ処理はバックエンドの役割です。コンパクションが何を意味するかはコアで決定され、単純な書き込みとしてバックエンドに渡されます。

- **読み取りはフィルターをプッシュダウンする。**
  `findEvents(sessionId, filter)` は、クエリ内でタイプ、`synthetic` フラグ、およびウィンドウを評価します。
  `EventFilter.apply(events)` は、リストとして保持されるログの参照実装です。ストアで表現できない部分に対して使用してください。
  ビューの読み取りでは、最新の境界が指定する行と、その境界以降の行を取得し、`EventFilter.apply` に投影、フィルタリング、およびウィンドウ処理を行わせます。
  [フィルターのページ](./event-filter.md#session-event-filter-turns) で説明されているように、`lastN` ウィンドウはターンを完全に保持します。
- **検索もプッシュダウンできる。**
  `searchEvents(sessionId, query)` には、ログを読み取って `EventQuery.apply(events)` を実行するデフォルト実装があります。
  ストアがクエリ内でテキストを一致させることができる場合はこれをオーバーライドし、参照動作（ログ全体、メッセージイベントのみ、合成（synthetic）イベントは除外、古い順）に一致させてください。
- **イベントは単一の永続化形式を持つ。**
  `SessionEventCodec` は、イベントをそのタイプ、メッセージタイプ、テキスト、および JSON ペイロードにエンコードし、元にデコードします。
- **コンパクションは追記である。**
  `appendEvents(sessionId, events, expectedVersion)` は、バージョンがチェックされた 1 回の書き込みで境界とその要約イベントを追加し、バージョンが古い場合は `false` を返します。
  既存のイベントが移動、変更、または消失することは決してありません。`CompactionBoundary.project(log)` が参照投影となります。
- **`findByMetadata` はスコープ指定された唯一の検索である**: すべてのストアは `SessionAttributes.PRINCIPAL_NAME` のインデックスを作成します。

`spring-ai-test` は、インメモリ、H2、PostgreSQL、MySQL、MariaDB、および SQL Server のリポジトリが実行するテストスイートである `AbstractSessionRepositoryContractTests` を提供しています。
これを拡張して、独自のリポジトリを返してください。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-test</artifactId>
    <scope>test</scope>
</dependency>
```

```java
class MySessionRepositoryContractTests extends AbstractSessionRepositoryContractTests {

    @Override
    protected SessionRepository createRepository() {
        return new MySessionRepository(/* 新規または空にしたストア */);
    }

}
```

これは、べき等なアペンド、バージョンルール、並行作成下での `saveIfAbsent`、有効期限切れのクリーンアップ、すべてのフィルター条件とウィンドウ、およびすべてのコンパクションルール（古いバージョンでのアトミックな追記、拒否された ID、連鎖した境界にわたって境界が定義するビュー）をカバーしています。