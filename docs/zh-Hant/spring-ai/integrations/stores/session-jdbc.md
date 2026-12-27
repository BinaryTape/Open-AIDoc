# JDBC 存儲庫

`spring-ai-session-jdbc` 將工作階段儲存於關聯式資料庫中。
它開箱即用支援 PostgreSQL、MySQL、MariaDB、Microsoft SQL Server、H2 與 HSQLDB。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-session-jdbc</artifactId>
</dependency>
```

## 資料表 {#_tables}

```text
AI_SESSION          工作階段元資料：id, created_at, expires_at, metadata JSON, event_version
AI_SESSION_INDEX    已建立索引的元資料屬性：session_id, attr_name, attr_value (FK → AI_SESSION)
AI_SESSION_EVENT    事件記錄，依資料庫指派的 seq 排序 (FK → AI_SESSION, ON DELETE CASCADE)
```

此記錄檔為僅能附加 (append-only)：壓縮 (compaction) 會附加一筆 `COMPACTION` 列，透過事件識別碼 (event id) 指定使用中檢視 (active view)，且絕不更新或刪除任何列。

## 架構 {#_schema}

架構指令碼位於類別路徑 (classpath) 上。
每個受支援的資料庫都有一個方言（從資料庫元資料中偵測）以及一個指令碼：

| 資料庫 | 方言 | 指令碼 |
| --- | --- | --- |
| PostgreSQL | `PostgresJdbcSessionRepositoryDialect` | `org/springframework/ai/session/jdbc/schema-postgresql.sql` |
| MySQL, MariaDB | `MysqlJdbcSessionRepositoryDialect` | `org/springframework/ai/session/jdbc/schema-mysql.sql` |
| Microsoft SQL Server (2016 及更新版本) | `SqlServerJdbcSessionRepositoryDialect` | `org/springframework/ai/session/jdbc/schema-sqlserver.sql` |
| H2 | `H2JdbcSessionRepositoryDialect` | `org/springframework/ai/session/jdbc/schema-h2.sql` |
| HSQLDB | `HsqldbJdbcSessionRepositoryDialect` | `org/springframework/ai/session/jdbc/schema-hsqldb.sql` |

其他資料庫會在啟動時被拒絕並擲出 `IllegalStateException`；若要使用其他資料庫，請實作 `JdbcSessionRepositoryDialect` 並將其傳遞給 builder。
使用自動設定時，可透過 `JdbcSessionRepositoryBuilderCustomizer` bean 來傳遞；請參閱 [自動設定](#session-jdbc-auto-configuration)。

使用自動設定時，`initialize-schema` 會在啟動時套用該指令碼。
否則，請使用 Spring Boot 的 SQL 初始化：`spring.sql.init.schema-locations=classpath:org/springframework/ai/session/jdbc/schema-postgresql.sql`，或將該指令碼複製到您的遷移工具中。
這些指令碼可以安全地重複執行。

## 手動 Bean 設定 {#_manual_bean_setup}

```java
@Bean
SessionRepository sessionRepository(DataSource dataSource) {
    return JdbcSessionRepository.builder()
        .dataSource(dataSource)                               // 自動偵測方言
        .build();
}

@Bean
SessionService sessionService(SessionRepository sessionRepository) {
    return DefaultSessionService.builder().sessionRepository(sessionRepository).build();
}
```

此 builder 接受選用的覆寫項目：

```java
JdbcSessionRepository.builder()
    .dataSource(dataSource)
    .dialect(new PostgresJdbcSessionRepositoryDialect())      // 明確指定的方言
    .transactionManager(transactionManager)                   // 自訂的交易管理器
    .jsonMapper(jsonMapper)                                   // 元資料與負載的 JSON 序列化
    .indexedAttributes(Set.of("tenant"))                      // 除了主體名稱以外
    .build();
```

## 設計注意事項 {#_design_notes}

**事件序列化。**
事件儲存於四個欄位中：`event_type`、`message_type`（攜帶訊息之事件的 `MessageType`，否則為 `NULL`）、`message_content`（該訊息的純文字，設為獨立欄位以便存儲庫搜尋）以及 `payload`（JSON，絕不為 `NULL`）。
工作階段與事件的 `metadata` 欄位也是 JSON 且絕不為 `NULL`；若資料表是從較舊版本的指令碼建立且欄位為 nullable，則需要手動加入條件約束。
對於包含訊息的事件，payload 儲存該訊息依序排列的 Spring AI ``MessagePart`s` 及其元資料，並使用各部分自身的多型 JSON 進行序列化，因此媒體、工具呼叫、工具結果以及提供者簽署的推論內容都能在序列化與反序列化 (round trip) 過程中完整保留。
對於任何其他事件類型，它儲存 `SessionEvent.getPayload()`。
`SessionEventCodec` 定義了此結構，因此您自訂的存儲庫也能保持相同的格式。

**等冪附加。**
`appendEvent` 在插入前會在工作階段列鎖定 (session row lock) 下查詢事件 ID。
若同一個工作階段中已儲存該 ID，則視為重試附加且不執行任何操作 (no-op)；若該 ID 已被另一個工作階段使用，則予以拒絕。
先進行檢查而非依賴唯一性條件約束違反，可避免重播時將呼叫者的外層交易標記為僅回復 (rollback-only)，或避免在 PostgreSQL 以及啟用 `XACT_ABORT ON` 的 SQL Server 上中止交易。
出於相同原因，`saveIfAbsent` 在這兩個資料庫上也避免了約束違反：PostgreSQL 上的 `INSERT … ON CONFLICT DO NOTHING` 與 SQL Server 上僅執行的 `MERGE` 插入操作會透過更新計數回報已存在的 ID。

**樂觀並行。**
每當附加新事件以及每次 `appendEvents` 成功時，`AI_SESSION` 的 `event_version` 欄位就會遞增。
`appendEvents` 在插入之前會使用 `UPDATE … WHERE event_version = ?` 鎖定版本，因此兩個並行壓縮作業不會同時建立分界 (boundary)。
`appendEvent` 也會在相同的列鎖定下優先遞增版本，因此壓縮絕不會遺漏正在附加的事件：該事件的 `seq` 僅在壓縮認可 (committed) 後才會指派，並作為在此之後附加的事件進入檢視中。

![壓縮與並行附加](/spring-ai/session/session-jdbc-append-sequence.svg)

**使用中檢視。**
帶有檢視旗標的讀取操作會選取該工作階段最新的 `COMPACTION` 列，透過單一查詢擷取其指定的列以及從該分界起按 `seq` 排序的所有列，並讓 `EventFilter.apply` 將它們依檢視順序排列、篩選並進行視窗劃分 (window)。

**視窗。**
`lastN` 視窗即為 `ORDER BY seq DESC LIMIT ?`，在 SQL Server 上則為 `OFFSET 0 ROWS FETCH NEXT ? ROWS ONLY`。
當視窗落在對話輪次 (turn) 中間時，會透過由 `(session_id, seq)` 索引支援的有界額外查詢，擷取距離最近的前一則使用者訊息與該視窗之間的資料列，從而確保視窗保留完整的對話輪次。
在每次讀取檢視前讀取的工作階段最新分界，由 `(session_id, event_type, seq)` 索引提供支援。

**鍵值區分大小寫。**
在 MySQL 與 MariaDB 上，id 與 index 欄位使用 `utf8mb4_bin` 定序 (collation)，而在 SQL Server 上則使用 `Latin1_General_100_BIN2` 定序，因此 `findByMetadata` 與 id 查詢與其他資料庫一樣區分大小寫。
這三個資料庫以及 HSQLDB 在比較鍵值時會忽略尾隨空白，因此工作階段 ID 或事件 ID 不得僅因尾隨空白而不同：在這些資料庫中，`abc` 與後接空格的 `abc` 是相同的 ID，而在 PostgreSQL 與 H2 上則是不同的 ID。
`findByMetadata` 不受影響，因為它會在查詢傳回的工作階段上再次比對完整值。

**建立索引的屬性。**
每次儲存時，存儲庫會將設定為建立索引的元資料項目（一律包含 `SessionAttributes.PRINCIPAL_NAME`）複製到 `AI_SESSION_INDEX` 中，每個屬性一列，取值的前 512 個字元；接著會在查詢傳回的工作階段上比對完整值，因此該列是前綴索引，而非完全符合的比對。
`findByMetadata(name, value)` 是對該資料表執行的單一查詢，並對其傳回的結果進行精確比對。

**`synthetic` 欄位**獨立儲存，而不僅存在於元資料 JSON 中，因此 `excludeSynthetic` 是一個 SQL 述詞 (predicate)，而非處理程序內的掃描。

**搜尋。**
`searchEvents` 是針對工作階段訊息列的單一查詢：每個關鍵字對應一個 `LOWER(COALESCE(message_content, '')) LIKE LOWER(?) ESCAPE '!'` 述詞，以 `OR` 或 `AND` 連接，並按 `seq` 排序。
資料庫會將兩端都轉為小寫，因此由同一套規則對關鍵字和文字進行大小寫摺疊。
關鍵字會綁定在兩個 `%` 之間，並對 `!`、`%` 和 `_` 進行跳脫，在 SQL Server 上也會對 `[`（方括號）進行跳脫，以便將其作為純文字進行比對。
分頁是從第一個相符項開始讀取：查詢被限制在該頁面及其之前的頁面，並且存儲庫保留該頁面。
這裡沒有文字索引：搜尋會掃描單一工作階段的資料列，並由 `(session_id, seq)` 索引限制範圍。
方言可以透過 `getKeywordPredicate()` 和 `toKeywordParameter(keyword)` 來變更述詞和綁定值。

## 自動設定 {#session-jdbc-auto-configuration}

Starter `spring-ai-starter-model-session-jdbc` 隨 Spring Boot 的 JDBC starter 一併引入兩個自動設定。
當存在單一 `DataSource` bean 時，`JdbcSessionRepositoryAutoConfiguration` 會建立 `JdbcSessionRepository`；而無論其具體實作為何，`SessionServiceAutoConfiguration` 都會在單一 `SessionRepository` bean 之上建立 `DefaultSessionService`。
兩者皆使用 `@ConditionalOnMissingBean`：宣告您自己任一型別的 bean，自動設定就會退出。
當應用程式的單一 `PlatformTransactionManager` 位於相同的 `DataSource`（JDBC、JPA 或 Hibernate，亦或是 JTA 管理器）時，存儲庫會在該管理器中執行寫入操作；若為任何其他管理器（例如訊息代理或文件儲存庫的管理器），它會使用自訂的 `DataSourceTransactionManager`。
同樣地，當應用程式的單一 `JdbcTemplate`（帶有 `spring.jdbc.template.*` 設定）位於相同的 `DataSource` 時，它會使用該範本執行其陳述式，否則會使用自訂的 `JdbcTemplate`。
`SessionServiceDecorator` bean 可封裝自動設定的服務，以處理授權等橫切關注點 (cross-cutting concern)，而無需對每個 `SessionService` bean 進行後處理。

`JdbcSessionRepositoryBuilderCustomizer` bean 可以在不取代 bean 的情況下變更自動設定存儲庫的 builder：

```java
@Bean
JdbcSessionRepositoryBuilderCustomizer sessionJsonMapper() {
    JsonMapper sessionMapper = JsonMapper.builder().addModule(new MyMetadataModule()).build();
    return builder -> builder.jsonMapper(sessionMapper);
}
```

Mapper 的設定決定了元資料與負載的儲存格式，因此請保持其穩定。
請為存儲庫提供專屬的 mapper，而非使用應用程式的 `JsonMapper` bean，因為後者的 `spring.jackson.*` 設定可能會因其他原因而變更。

自訂器 (customizers) 會在自動設定完成資料來源、已索引屬性、`JdbcTemplate` 及交易管理器的設定之後，且在建置存儲庫之前，依序套用。
自訂器可以設定 JSON mapper 與方言，並取代 `JdbcTemplate`、交易管理器與已建立索引的屬性。
其設定的已索引屬性會取代 `spring.ai.session.repository.jdbc.indexed-attributes` 所設定的屬性，而不會累加。
自訂器必須讓存儲庫保持在自動設定的 `DataSource` 上：絕不能設定另一個資料來源，其設定的 `JdbcTemplate` 必須直接或透過 `TransactionAwareDataSourceProxy` 建立在該資料來源上，且其設定的交易管理器必須管理該資料來源（建置在其上的 JDBC、JPA 或 Hibernate 管理器，或者是 JTA 管理器）。
自動設定會在自訂器套用後檢查 builder，若不符合則會使啟動失敗。
若要將存儲庫建置在另一個 `DataSource` 上，請宣告您自己的 `SessionRepository` bean。

自訂器也可以為未內建支援的資料庫指定方言，否則自動設定會在啟動時拒絕該資料庫。
此類資料庫也需要專屬的架構指令碼：可透過 `spring.ai.session.repository.jdbc.schema` 與 `spring.ai.session.repository.jdbc.initialize-schema=always` 進行設定，或使用遷移工具來建立資料表。

| 屬性 | 預設值 | 說明 |
| --- | --- | --- |
| `spring.ai.session.time-to-live` | `60d` | 服務所建立之未自訂存活時間的工作階段存活時間；可為任何 `Duration`，例如 `2h` 或 `30d`。 |
| `spring.ai.session.allow-system-messages` | `false` | 是否允許在工作階段中儲存 `SystemMessage`；請參閱 [系統訊息](../../memory/session/system-messages.md)。 |
| `spring.ai.session.repository.jdbc.initialize-schema` | `embedded` | 架構指令碼執行的時機：`embedded`（嵌入式資料庫，如 H2）、`always` 或 `never`。 |
| `spring.ai.session.repository.jdbc.schema` | `classpath:org/springframework/ai/session/jdbc/schema-@@platform@@.sql` | 架構指令碼；`@@platform@@` 會解析為偵測到的資料庫。 |
| `spring.ai.session.repository.jdbc.platform` | detected | 覆寫用於解析 `@@platform@@` 的平台偵測機制。 |
| `spring.ai.session.repository.jdbc.continue-on-error` | `true` | 當架構指令碼執行失敗時是否繼續啟動。 |
| `spring.ai.session.repository.jdbc.indexed-attributes` | empty | 除了主體名稱之外要建立索引的元資料鍵，以便 `findByMetadata` 為其提供查詢。 |

## 實作存儲庫 {#session-jdbc-custom}

存儲庫在實作 `SessionRepository` 時遵循一項規則：後端負責選取 (selection)，核心負責解讀 (interpretation)。
篩選和視窗劃分是後端的工作，因為其成本會隨著記錄檔增長；壓縮的含義由核心決定，並以純寫入的形式交給後端處理。

- **讀取操作下推 (push down) 篩選條件。**
  `findEvents(sessionId, filter)` 會在查詢中評估型別、synthetic 旗標以及視窗。
  `EventFilter.apply(events)` 是針對以清單形式保存之記錄檔的參考實作；可用於存儲庫無法直接表達的操作。
  檢視讀取操作會擷取最新分界所指定的列以及從該分界起的所有列，並讓 `EventFilter.apply` 對其進行投影、篩選與視窗劃分。
  如同 [篩選器頁面](../../memory/session/event-filter.md#session-event-filter-turns) 所述，`lastN` 視窗會保持對話輪次的完整性。
- **搜尋操作亦可下推。**
  `searchEvents(sessionId, query)` 具有預設實作，會讀取記錄檔並執行 `EventQuery.apply(events)`。
  當存儲庫可在其查詢中比對文字時覆寫此方法，並保持與參考實作一致：涵蓋整個記錄檔、僅包含訊息事件、絕不包含 synthetic 事件、最舊的優先。
- **事件具有單一持久化結構。**
  `SessionEventCodec` 將事件編碼為其類型、訊息類型、文字與 JSON 負載，並將其解碼還原。
- **壓縮即為附加。**
  `appendEvents(sessionId, events, expectedVersion)` 在單一版本檢查寫入中附加分界及其摘要事件，並在版本過期時傳回 `false`。
  現有事件絕不移動、變更或消失；`CompactionBoundary.project(log)` 為參考投影實作。
- **`findByMetadata` 是唯一的範圍查詢**：每個存儲庫都會為 `SessionAttributes.PRINCIPAL_NAME` 建立索引。

`spring-ai-test` 提供了 `AbstractSessionRepositoryContractTests`，這是記憶體內 (in-memory)、H2、HSQLDB、PostgreSQL、MySQL、MariaDB 與 SQL Server 存儲庫所執行的測試套件。
繼承它並傳回您的存儲庫：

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
        return new MySessionRepository(/* 全新或已清空的存儲庫 */);
    }

}
```

它涵蓋了等冪附加、版本規則、並行建立下的 `saveIfAbsent`、過期清理、所有篩選準則與視窗，以及所有壓縮規則：過期版本下的不可分割附加 (atomic append)、拒絕的 ID，以及跨鏈結分界所定義的檢視。