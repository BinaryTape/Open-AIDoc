# JDBC 存儲庫

`spring-ai-session-jdbc` 將工作階段（session）儲存在關聯式資料庫中。
它開箱即用支援 PostgreSQL、MySQL、MariaDB、Microsoft SQL Server 以及 H2。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-session-jdbc</artifactId>
</dependency>
```

## 資料表 {#_tables}

```text
AI_SESSION          工作階段元資料：id、created_at、expires_at、metadata JSON、event_version
AI_SESSION_INDEX    建立索引的元資料屬性：session_id、attr_name、attr_value（FK → AI_SESSION）
AI_SESSION_EVENT    事件日誌，依資料庫指派的 seq 排序（FK → AI_SESSION，ON DELETE CASCADE）
```

此日誌為僅附加（append-only）：壓縮（compaction）操作會附加一筆 `COMPACTION` 資料列，透過事件 ID 指定使用中的檢視，且絕不更新或刪除任何資料列。

## 架構 (Schema) {#_schema}

架構指令碼位於 classpath 上。
每個支援的資料庫都有一個方言（從資料庫元資料中偵測得出）以及對應的指令碼：

| 資料庫 | 方言 | 指令碼 |
| --- | --- | --- |
| PostgreSQL | `PostgresJdbcSessionRepositoryDialect` | `org/springframework/ai/session/jdbc/schema-postgresql.sql` |
| MySQL, MariaDB | `MysqlJdbcSessionRepositoryDialect` | `org/springframework/ai/session/jdbc/schema-mysql.sql` |
| Microsoft SQL Server（2016 及更新版本） | `SqlServerJdbcSessionRepositoryDialect` | `org/springframework/ai/session/jdbc/schema-sqlserver.sql` |
| H2 | `H2JdbcSessionRepositoryDialect` | `org/springframework/ai/session/jdbc/schema-h2.sql` |

其他資料庫在啟動時會被拒絕並擲出 `IllegalStateException`；若要使用其他資料庫，請實作 `JdbcSessionRepositoryDialect` 並將其傳遞給 builder。

若使用自動設定，`initialize-schema` 會在啟動時套用該指令碼。
否則，請使用 Spring Boot 的 SQL 初始化機制：`spring.sql.init.schema-locations=classpath:org/springframework/ai/session/jdbc/schema-postgresql.sql`，或是將該指令碼複製到您的資料庫遷移工具中。
這些指令碼均可安全地重複執行。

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

Builder 接受選用的覆寫設定：

```java
JdbcSessionRepository.builder()
    .dataSource(dataSource)
    .dialect(new PostgresJdbcSessionRepositoryDialect())      // 明確指定方言
    .transactionManager(transactionManager)                   // 自訂的交易管理器
    .jsonMapper(jsonMapper)                                   // 元資料與有效負載的 JSON 序列化工具
    .indexedAttributes(Set.of("tenant"))                      // 除主體名稱（principal name）之外的屬性
    .build();
```

## 設計備註 {#_design_notes}

**事件序列化。**
事件儲存在四個欄位中：`event_type`、`message_type`（帶有訊息之事件的 `MessageType`，否則為 `NULL`）、`message_content`（該訊息的純文字，獨立欄位以便儲存庫進行搜尋）以及 `payload`（JSON，絕不為 `NULL`）。
工作階段與事件的 `metadata` 欄位也是 JSON 格式且絕不為 `NULL`；若資料表是透過早期指令碼建立（當時允許為 null），則需要補上非空約束。
對於包含訊息的事件，payload 會保存該訊息依序排列的 Spring AI `MessagePart` 及其元資料，並使用各部分自身的多型 JSON 進行序列化，因此媒體（media）、工具呼叫（tool calls）、工具結果（tool results）與提供者簽署的推論內容（provider-signed reasoning）在經歷來回轉換後均能完整保留。
對於其他任何事件型別，它保存 `SessionEvent.getPayload()`。
`SessionEventCodec` 定義了此結構，因此您自訂的儲存庫也能維持相同的資料格式。

**冪等附加 (Idempotent append)。**
`appendEvent` 在插入前會在工作階段資料列鎖定下查詢事件 ID。
若相同的 ID 已儲存在同一個工作階段中，則視為重試附加而不執行任何操作（no-op）；若該 ID 已被其他工作階段使用，則會予以拒絕。
透過先行檢查而非依賴唯一條件約束違規，可避免重新播放（replay）將呼叫端的外層交易標記為僅能復原（rollback-only），或是在 PostgreSQL 以及開啟 `XACT_ABORT ON` 的 SQL Server 上中止交易。
`saveIfAbsent` 在這兩個資料庫上基於相同原因避免了條件違規：PostgreSQL 上的 `INSERT … ON CONFLICT DO NOTHING` 以及 SQL Server 上僅執行插入的 `MERGE` 都會透過更新筆數回報已存在的 ID。

**樂觀並行 (Optimistic concurrency)。**
每當附加新事件以及每次成功執行 `appendEvents` 時，`AI_SESSION` 的 `event_version` 欄位都會遞增。
`appendEvents` 在插入前會透過 `UPDATE … WHERE event_version = ?` 取得版本，因此兩個並行的壓縮作業不可能同時確立邊界。
`appendEvent` 也會在相同的資料列鎖定下先行遞增版本，確保壓縮作業絕不會遺漏正在附加中的事件：事件的 `seq` 只有在壓縮作業提交後才會指派，並作為壓縮之後附加的事件進入檢視中。

![壓縮與並行附加](/spring-ai/session/session-jdbc-append-sequence.svg)

**使用中的檢視 (The active view)。**
帶有檢視旗標的讀取操作會選取工作階段最新的 `COMPACTION` 資料列，在單一查詢中擷取它所指定的資料列以及從該邊界起依 `seq` 排序的所有資料列，並由 `EventFilter.apply` 將它們依檢視順序排列、篩選並設定視窗。

**視窗 (Windows)。**
`lastN` 視窗對應為 `ORDER BY seq DESC LIMIT ?`，在 SQL Server 上則為 `OFFSET 0 ROWS FETCH NEXT ? ROWS ONLY`。
當視窗剛好落在輪次（turn）中間時，會透過 `(session_id, seq)` 索引執行一次有範圍限制的額外查詢，擷取距離最近的前一則使用者訊息與該視窗之間的資料列，從而使視窗保持輪次的完整性。
在每次檢視前讀取的工作階段最新邊界，則由 `(session_id, event_type, seq)` 索引提供服務。

**索引鍵區分大小寫。**
在 MySQL 和 MariaDB 上，ID 與索引欄位使用 `utf8mb4_bin` 定序（collation），在 SQL Server 上則使用 `Latin1_General_100_BIN2` 定序，因此 `findByMetadata` 與 ID 查詢如同在其他資料庫上一樣區分大小寫。
這三個資料庫在比較索引鍵時會忽略結尾的空白字元，因此工作階段 ID 或事件 ID 之間不得僅有結尾空白字元的差異：在這些資料庫中，`abc` 與後隨空格的 `abc ` 會被視為相同 ID，但在 PostgreSQL 和 H2 上則是不同 ID。
`findByMetadata` 不受影響，因為它會對查詢傳回的工作階段重新比對完整值。

**建立索引的屬性。**
在每次儲存時，存儲庫會將鍵值設定為需建立索引的元資料項目（一律包含 `SessionAttributes.PRINCIPAL_NAME`）複製到 `AI_SESSION_INDEX` 中，每個屬性一筆資料列，並取值的前 512 個字元；接著會對查詢傳回的工作階段比對完整值，因此該資料列是前綴索引，而非最終的完全比對。
`findByMetadata(name, value)` 是針對該資料表進行的一次查詢，並對其傳回的結果進行精確比對。

**`synthetic` 欄位**是獨立儲存的，而不僅僅存在於元資料 JSON 中，因此 `excludeSynthetic` 可以作為 SQL 述詞（predicate）執行，而非行程內的逐筆掃描。

**搜尋。**
`searchEvents` 是針對該工作階段訊息資料列進行的單一查詢：每個關鍵字對應一個 `LOWER(COALESCE(message_content, '')) LIKE LOWER(?) ESCAPE '!'` 述詞，以 `OR` 或 `AND` 連接，並依 `seq` 排序。
資料庫會將兩側轉換為小寫，因此採用同一套規則對關鍵字與內文進行大小寫摺疊。
關鍵字會被綁定在兩個 `%` 之間，並對 `!`、`%` 和 `_` 進行跳脫處理，在 SQL Server 上也會跳脫 `[`，以確保其作為純文字比對。
分頁是從第一筆相符項目開始讀取：查詢範圍限制在該頁面及其前面的頁面，存儲庫則保留該分頁內容。
此處未建立全文索引：搜尋只會掃描單一工作階段的資料列，並由 `(session_id, seq)` 索引界定範圍。
方言可透過 `getKeywordPredicate()` 和 `toKeywordParameter(keyword)` 自訂述詞與繫結值。

## 自動設定 (Auto-configuration) {#_auto_configuration}

Starter 套件 `spring-ai-starter-model-session-jdbc` 隨附了兩項自動設定以及 Spring Boot 的 JDBC starter。
當存在單一 `DataSource` bean 時，`JdbcSessionRepositoryAutoConfiguration` 會建立一個 `JdbcSessionRepository`；而無論具體實作為何，`SessionServiceAutoConfiguration` 都會在該單一 `SessionRepository` bean 之上建立一個 `DefaultSessionService`。
兩者皆使用 `@ConditionalOnMissingBean`：宣告您自訂的任一型別 bean，自動設定便會讓位退讓。
當應用程式的單一 `PlatformTransactionManager` 與該 `DataSource`（JDBC、JPA 或 JTA）處於同一資料來源時，存儲庫會在該交易管理器中執行寫入操作；若是其他任何管理器（例如訊息代理程式或文件存放庫的管理器），它會使用專屬的 `DataSourceTransactionManager`。
`SessionServiceDecorator` bean 可以包裝自動設定的服務，以處理橫切關注點（如授權），而無需對每個 `SessionService` bean 進行後置處理。

| 屬性 | 預設值 | 說明 |
| --- | --- | --- |
| `spring.ai.session.time-to-live` | `60d` | 當服務建立未自訂 TTL 的工作階段時所套用的存活時間；可為任何 `Duration`，例如 `2h` 或 `30d`。 |
| `spring.ai.session.allow-system-messages` | `false` | 是否允許在工作階段中儲存 `SystemMessage`；請參閱 [系統訊息](./system-messages.md)。 |
| `spring.ai.session.repository.jdbc.initialize-schema` | `embedded` | 架構指令碼執行的時機：`embedded`（嵌入式資料庫，如 H2）、`always` 或 `never`。 |
| `spring.ai.session.repository.jdbc.schema` | `classpath:org/springframework/ai/session/jdbc/schema-@@platform@@.sql` | 架構指令碼；`@@platform@@` 會解析為偵測到的資料庫。 |
| `spring.ai.session.repository.jdbc.platform` | detected | 覆寫用來解析 `@@platform@@` 的平台偵測結果。 |
| `spring.ai.session.repository.jdbc.continue-on-error` | `true` | 當架構指令碼執行失敗時是否繼續啟動。 |
| `spring.ai.session.repository.jdbc.indexed-attributes` | empty | 除了主體名稱（principal name）之外要建立索引的元資料鍵，以便 `findByMetadata` 能夠進行查詢。 |

## 實作存儲庫 {#session-jdbc-custom}

儲存後端在實作 `SessionRepository` 時遵循一項原則：後端負責選取，核心負責解譯。
篩選與設定視窗是後端的工作，因為它們的開銷會隨日誌增長；壓縮所代表的意義則由核心決定，並以純粹寫入的形式交付給後端。

- **讀取操作下推篩選條件。**
  `findEvents(sessionId, filter)` 會在查詢中評估型別、synthetic 旗標和視窗。
  `EventFilter.apply(events)` 是針對以清單保存之日誌的參考實作；可用於儲存後端無法直接表達的邏輯。
  檢視讀取會擷取最新邊界指定的資料列以及從該邊界起的所有資料列，並由 `EventFilter.apply` 進行投影、篩選與視窗化處理。
  `lastN` 視窗會維持輪次的完整性，如[篩選器頁面](./event-filter.md#session-event-filter-turns)所述。
- **搜尋亦可下推。**
  `searchEvents(sessionId, query)` 具有預設實作，會讀取日誌並執行 `EventQuery.apply(events)`。
  當儲存後端能在查詢中進行文字比對時可予以覆寫，且須與參考實作保持一致：涵蓋整個日誌、僅限訊息事件、絕不包含 synthetic 事件，並依時間從舊到新排序。
- **事件具有統一的持久化結構。**
  `SessionEventCodec` 將事件編碼為其型別、訊息型別、文字與 JSON payload，並能將其反解碼。
- **壓縮即附加。**
  `appendEvents(sessionId, events, expectedVersion)` 會在單次版本檢查寫入中附加邊界及其摘要事件，若版本過期則傳回 `false`。
  現有的事件絕不移動、變更或消失；`CompactionBoundary.project(log)` 為參考投影實作。
- **`findByMetadata` 是唯一的範圍查詢**：每個儲存後端都會為 `SessionAttributes.PRINCIPAL_NAME` 建立索引。

`spring-ai-test` 提供了 `AbstractSessionRepositoryContractTests`，這是記憶體內部、H2、PostgreSQL、MySQL、MariaDB 與 SQL Server 存儲庫所執行的測試套件。
繼承它並傳回您的存儲庫即可進行測試：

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
        return new MySessionRepository(/* 全新或已清空的儲存庫 */);
    }

}
```

它涵蓋了冪等附加、版本規則、並行建立下的 `saveIfAbsent`、過期清理、每種篩選準則與視窗，以及所有壓縮規則：在過期版本下的不可分割附加、拒絕的 ID，以及由邊界在跨多個鏈結邊界中所定義的檢視。