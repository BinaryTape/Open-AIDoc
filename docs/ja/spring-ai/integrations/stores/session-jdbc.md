# JDBC リポジトリ

`spring-ai-session-jdbc` は、セッションをリレーショナルデータベースに保存します。
PostgreSQL、MySQL、MariaDB、Microsoft SQL Server、H2、HSQLDB を標準でサポートしています。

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

ログは追記専用（append-only）です。コンパクション（compaction）は、アクティブなビューをイベント ID によって指定する `COMPACTION` 行を追記し、行の更新や削除は一切行いません。

## スキーマ {#_schema}

スキーマスクリプトはクラスパス上にあります。
サポートされている各データベースには、データベースのメタデータから検出される方言（dialect）とスクリプトが存在します。

| データベース | Dialect | スクリプト |
| --- | --- | --- |
| PostgreSQL | `PostgresJdbcSessionRepositoryDialect` | `org/springframework/ai/session/jdbc/schema-postgresql.sql` |
| MySQL, MariaDB | `MysqlJdbcSessionRepositoryDialect` | `org/springframework/ai/session/jdbc/schema-mysql.sql` |
| Microsoft SQL Server (2016 以降) | `SqlServerJdbcSessionRepositoryDialect` | `org/springframework/ai/session/jdbc/schema-sqlserver.sql` |
| H2 | `H2JdbcSessionRepositoryDialect` | `org/springframework/ai/session/jdbc/schema-h2.sql` |
| HSQLDB | `HsqldbJdbcSessionRepositoryDialect` | `org/springframework/ai/session/jdbc/schema-hsqldb.sql` |

それ以外のデータベースは、起動時に `IllegalStateException` で拒否されます。使用するには、`JdbcSessionRepositoryDialect` を実装してビルダーに渡してください。
自動構成を使用する場合、`JdbcSessionRepositoryBuilderCustomizer` Bean を介して渡します。[自動構成](#session-jdbc-auto-configuration)を参照してください。

自動構成では、起動時に `initialize-schema` がスクリプトを適用します。
それ以外の場合は、Spring Boot の SQL 初期化（`spring.sql.init.schema-locations=classpath:org/springframework/ai/session/jdbc/schema-postgresql.sql`）を使用するか、スクリプトをマイグレーションツールにコピーしてください。
スクリプトは再実行しても安全です。

## 手動での Bean セットアップ {#_manual_bean_setup}

```java
@Bean
SessionRepository sessionRepository(DataSource dataSource) {
    return JdbcSessionRepository.builder()
        .dataSource(dataSource)                               // 方言が自動検出されます
        .build();
}

@Bean
SessionService sessionService(SessionRepository sessionRepository) {
    return DefaultSessionService.builder().sessionRepository(sessionRepository).build();
}
```

ビルダーはオプションのオーバーライドを受け入れます。

```java
JdbcSessionRepository.builder()
    .dataSource(dataSource)
    .dialect(new PostgresJdbcSessionRepositoryDialect())      // 明示的な方言
    .transactionManager(transactionManager)                   // 独自のトランザクションマネージャー
    .jsonMapper(jsonMapper)                                   // メタデータとペイロードの JSON シリアライズ
    .indexedAttributes(Set.of("tenant"))                      // プリンシパル名に加えて設定
    .build();
```

## 設計上の注意点 {#_design_notes}

**イベントのシリアライズ**
イベントは4つのカラムに保存されます。`event_type`、`message_type`（メッセージを持つイベントの `MessageType`、それ以外は `NULL`）、`message_content`（そのメッセージのプレーンテキスト。ストアが検索できるように独自のカラムになっています）、および `payload`（JSON、常に非 `NULL`）です。
セッションおよびイベントの `metadata` カラムも JSON であり、同様に非 `NULL` です。これらが NULL 許容だった以前のスクリプトで作成されたテーブルには、制約を追加する必要があります。
メッセージを含むイベントの場合、ペイロードにはメッセージの順序付けられた Spring AI の `MessagePart` 群とそのメタデータが保持され、各パート固有のポリモーフィックな JSON でシリアライズされるため、メディア、ツール呼び出し、ツール実行結果、プロバイダー署名付きの推論（reasoning）のすべてがラウンドトリップ後も保持されます。
他のすべてのイベントタイプでは、`SessionEvent.getPayload()` が保持されます。
`SessionEventCodec` がこの構造を定義しているため、独自のストアでも同じ形式を維持できます。

**冪等な追記**
`appendEvent` は挿入前に、セッション行のロックを取得した上でイベント ID を検索します。
同じセッションに対してすでに保存されている ID の場合は、追記の再試行とみなされ何も行いません（no-op）。他のセッションで使用されている ID の場合は拒否されます。
一意性制約（unique-constraint）違反に頼るのではなく、事前にチェックすることで、リプレイによって呼び出し元のトランザクション全体がロールバック専用（rollback-only）としてマークされたり、PostgreSQL や `XACT_ABORT ON` 設定時の SQL Server でトランザクションが中断されたりするのを防ぎます。
`saveIfAbsent` も同じ理由から、これら2つのデータベースで違反を回避します。PostgreSQL の `INSERT … ON CONFLICT DO NOTHING` および SQL Server の挿入専用 `MERGE` は、更新件数（update count）を通じて既存の ID をレポートします。

**楽観的排他制御**
`AI_SESSION` の `event_version` カラムは、新しいイベントの追記や、`appendEvents` が成功するたびにインクリメントされます。
`appendEvents` は挿入前に `UPDATE … WHERE event_version = ?` でバージョンを確保するため、並行する2つのコンパクションが同時に境界を設定することはできません。
`appendEvent` も同様に同じ行ロックの下で最初にバージョンをインクリメントするため、コンパクション処理が追記中のイベントを見逃すことはありません。イベントの `seq` はコンパクションがコミットされた後にのみ割り当てられ、以降に追記されたものとしてビューに入ります。

![コンパクションと並行追記](/spring-ai/session/session-jdbc-append-sequence.svg)

**アクティブなビュー**
ビューフラグを指定した読み取りでは、セッションの最新の `COMPACTION` 行を選択し、それが指定する行と境界以降のすべての行を `seq` 順で1つのクエリで取得し、`EventFilter.apply` にビューの順序への整列、フィルタリング、およびウィンドウ処理を行わせます。

**ウィンドウ**
`lastN` ウィンドウは、`ORDER BY seq DESC LIMIT ?`（SQL Server では `OFFSET 0 ROWS FETCH NEXT ? ROWS ONLY`）です。
ウィンドウがターンの途中に位置する場合、直前の最も近いユーザーメッセージとウィンドウの間の行を、`(session_id, seq)` インデックスを利用した範囲制限付きの追加クエリ1回で取得するため、ウィンドウ内でターンが完全な状態に保たれます。
セッションの最新の境界は、すべてのビューの前に読み取られ、`(session_id, event_type, seq)` インデックスによって処理されます。

**キーは大文字と小文字を区別**
MySQL および MariaDB では ID およびインデックスカラムに `utf8mb4_bin` 照合順序（collation）を使用し、SQL Server では `Latin1_General_100_BIN2` 照合順序を使用するため、他のデータベースと同様に `findByMetadata` や ID の検索で大文字と小文字が区別されます。
これら3つのデータベースと HSQLDB はキーの比較時に末尾の空白を無視するため、セッション ID やイベント ID は末尾の空白のみが異なる状態にしてはなりません。これらの DB では `abc` とそれに続く空白を含む `abc ` は同一の ID とみなされますが、PostgreSQL や H2 では異なる ID とみなされます。
`findByMetadata` は、クエリが返したセッションに対して値全体を再度比較するため、この影響を受けません。

**インデックス付き属性**
保存ごとに、リポジトリはインデックス対象として設定されたキーを持つメタデータエントリ（常に `SessionAttributes.PRINCIPAL_NAME` を含む）を、値の先頭 512 文字で `AI_SESSION_INDEX` に属性ごとに1行ずつコピーします。その後、クエリが返したセッションに対して値全体が比較されるため、この行は完全一致ではなく前方一致インデックス（prefix index）となります。
`findByMetadata(name, value)` は、そのテーブルに対する1つのクエリと、返された結果に対する完全一致比較を行います。

**`synthetic` カラム** は、メタデータ JSON だけでなく単独でも保存されるため、`excludeSynthetic` はインプロセスでのスキャンではなく SQL 述語（predicate）として処理されます。

**検索**
`searchEvents` は、セッションのメッセージ行に対する1つのクエリです。キーワードごとに1つの `LOWER(COALESCE(message_content, '')) LIKE LOWER(?) ESCAPE '!'` 述語が生成され、`OR` または `AND` で結合され、`seq` 順に並べられます。
データベースが両辺を小文字に変換するため、単一のルールセットでキーワードとテキストのケースフォールディングが行われます。
キーワードは2つの `%` で囲まれ、`!`、`%`、`_`（SQL Server では `[` も）がエスケープされるため、テキストとして一致します。
ページは最初の一致から読み取られます。クエリは対象のページおよびそれ以前のページに制限され、リポジトリがそのページを保持します。
テキストインデックスはありません。検索は、`(session_id, seq)` インデックスによって範囲が限定された1つのセッションの行をスキャンします。
方言（dialect）は、`getKeywordPredicate()` および `toKeywordParameter(keyword)` を使用して述語とバインド値を変更できます。

## 自動構成 {#session-jdbc-auto-configuration}

スターターである `spring-ai-starter-model-session-jdbc` は、Spring Boot の JDBC スターターとともに2つの自動構成を提供します。
`JdbcSessionRepositoryAutoConfiguration` は、単一の `DataSource` Bean が存在する場合に `JdbcSessionRepository` を作成し、`SessionServiceAutoConfiguration` は、実装に関係なく単一の `SessionRepository` Bean の上に `DefaultSessionService` を作成します。
どちらも `@ConditionalOnMissingBean` を使用しているため、いずれかのタイプの独自の Bean を宣言すると、自動構成は無効化（バックオフ）されます。
リポジトリは、アプリケーションの単一の `PlatformTransactionManager` が同じ `DataSource`（JDBC、JPA、Hibernate、または JTA）上にある場合、そのマネージャー内で書き込みを実行します。メッセージブローカーやドキュメントストア用など、それ以外のマネージャーの場合は、独自の `DataSourceTransactionManager` を使用します。
同様に、アプリケーションの単一の `JdbcTemplate`（`spring.jdbc.template.*` 設定を持つ）が同じ `DataSource` 上にある場合はそのテンプレートでステートメントを実行し、それ以外の場合は独自の `JdbcTemplate` で実行します。
`SessionServiceDecorator` Bean は、すべての `SessionService` Bean を後処理することなく、認可などの横断的関心事（cross-cutting concern）のために自動構成されたサービスをラップします。

`JdbcSessionRepositoryBuilderCustomizer` Bean は、Bean を置き換えることなく、自動構成されたリポジトリのビルダーを変更します。

```java
@Bean
JdbcSessionRepositoryBuilderCustomizer sessionJsonMapper() {
    JsonMapper sessionMapper = JsonMapper.builder().addModule(new MyMetadataModule()).build();
    return builder -> builder.jsonMapper(sessionMapper);
}
```

マッパーの設定はメタデータとペイロードの保存形式となるため、安定した状態を保ってください。
アプリケーションの `JsonMapper` Bean（その `spring.jackson.*` 設定は他の理由で変更される可能性があります）ではなく、リポジトリに独自のマッパーを指定してください。

カスタマイザーは、自動構成がデータソース、インデックス付き属性、`JdbcTemplate`、およびトランザクションマネージャーを設定した後、リポジトリがビルドされる直前に、その順序で適用されます。
カスタマイザーは、JSON マッパーと方言を設定でき、`JdbcTemplate`、トランザクションマネージャー、およびインデックス付き属性を置き換えることができます。
カスタマイザーが設定するインデックス付き属性は、`spring.ai.session.repository.jdbc.indexed-attributes` の属性を置き換えるものであり、それらに追加されるわけではありません。
カスタマイザーは、リポジトリが自動構成された `DataSource` 上に留まるようにしなければなりません。別のデータソースを設定してはならず、設定する `JdbcTemplate` は直接または `TransactionAwareDataSourceProxy` を介してそのデータソース上にある必要があり、設定するトランザクションマネージャーはそのデータソースを管理するものでなければなりません（データソース上の JDBC、JPA、Hibernate マネージャー、または JTA マネージャー）。
自動構成はカスタマイザーの適用後にビルダーをチェックし、条件を満たさない場合は起動を失敗させます。
別の `DataSource` 上のリポジトリを使用する場合は、独自の `SessionRepository` Bean を宣言してください。

カスタマイザーは、方言が存在しないデータベースの方言を指定することもできます。そうしない場合、自動構成は起動時にそのデータベースを拒否します。
そのようなデータベースには独自のスキーマスクリプトも必要です。`spring.ai.session.repository.jdbc.schema` と `spring.ai.session.repository.jdbc.initialize-schema=always` で設定するか、マイグレーションツールを使用してテーブルを作成してください。

| プロパティ | デフォルト値 | 説明 |
| --- | --- | --- |
| `spring.ai.session.time-to-live` | `60d` | サービスが独自の有効期間（TTL）を持たずに作成するセッションの有効期間。`2h` や `30d` など、任意の `Duration`。 |
| `spring.ai.session.allow-system-messages` | `false` | `SystemMessage` をセッションに保存できるかどうか。[システムメッセージ](../../memory/session/system-messages.md)を参照してください。 |
| `spring.ai.session.repository.jdbc.initialize-schema` | `embedded` | スキーマスクリプトを実行するタイミング：`embedded`（H2 などの組み込みデータベース）、`always`、または `never`。 |
| `spring.ai.session.repository.jdbc.schema` | `classpath:org/springframework/ai/session/jdbc/schema-@@platform@@.sql` | スキーマスクリプト。`@@platform@@` は検出されたデータベースに解決されます。 |
| `spring.ai.session.repository.jdbc.platform` | detected | `@@platform@@` の解決に使用されるプラットフォーム検出をオーバーライドします。 |
| `spring.ai.session.repository.jdbc.continue-on-error` | `true` | スキーマスクリプトが失敗した場合に起動を続行するかどうか。 |
| `spring.ai.session.repository.jdbc.indexed-attributes` | empty | プリンシパル名に加えてインデックス付けされるメタデータキー。`findByMetadata` がこれらに応答できるようになります。 |

## リポジトリの実装 {#session-jdbc-custom}

ストアは1つのルールに基づいて `SessionRepository` を実装します。「選択（selection）はバックエンドが担い、解釈（interpretation）はコアが担う」という点です。
フィルタリングとウィンドウ処理は、ログの増加に伴ってコストが増大するため、バックエンドの役割です。コンパクションの意味はコアで決定され、単純な書き込みとしてバックエンドに渡されます。

- **読み取りはフィルターをプッシュダウンする。**
  `findEvents(sessionId, filter)` は、クエリ内でタイプ、`synthetic` フラグ、およびウィンドウを評価します。
  `EventFilter.apply(events)` は、リストとして保持されるログの参照実装です。ストアで表現できない処理に使用してください。
  ビューの読み取りでは、最新の境界が指定する行と境界以降の行を取得し、`EventFilter.apply` に射影（project）、フィルタリング、およびウィンドウ処理を行わせます。
  `lastN` ウィンドウは、[フィルターのページ](../../memory/session/event-filter.md#session-event-filter-turns)で説明されているように、ターンを完全な状態に保ちます。
- **検索もプッシュダウン可能。**
  `searchEvents(sessionId, query)` には、ログを読み取って `EventQuery.apply(events)` を実行するデフォルト実装があります。
  ストアがクエリ内でテキストを一致させることができる場合はこれをオーバーライドし、参照実装と整合させてください（ログ全体、メッセージイベントのみ、synthetic イベントは除外、古い順）。
- **イベントは単一の永続化形状を持つ。**
  `SessionEventCodec` は、イベントをそのタイプ、メッセージタイプ、テキスト、および JSON ペイロードにエンコードし、元にデコードします。
- **コンパクションは追記である。**
  `appendEvents(sessionId, events, expectedVersion)` は、バージョンチェックされた1回の書き込みで境界とその要約イベントを追記し、バージョンが古い場合は `false` を返します。
  既存のイベントが移動、変更、または消失することはありません。`CompactionBoundary.project(log)` が参照射影（reference projection）です。
- **`findByMetadata` はスコープ付き検索の1つ**: すべてのストアは `SessionAttributes.PRINCIPAL_NAME` にインデックスを付けます。

`spring-ai-test` は、インメモリ、H2、HSQLDB、PostgreSQL、MySQL、MariaDB、SQL Server リポジトリが実行するテストスイートである `AbstractSessionRepositoryContractTests` を提供しています。
これを拡張し、自身のリポジトリを返してください。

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
        return new MySessionRepository(/* a fresh or emptied store */);
    }

}
```

これは、冪等な追記、バージョニングルール、並行作成時の `saveIfAbsent`、有効期限切れのクリーンアップ、すべてのフィルター条件とウィンドウ、そしてすべてのコンパクションルール（古いバージョンでのアトミックな追記、拒否された ID、連鎖した境界にわたって境界が定義するビュー）をカバーしています。