# 變更記錄

## 未發布 {id="unreleased"}

### 新增 {id="added"}

- [SQLite 3.45 方言] 新增對 SQLite 3.45 JSONB 函式與運算子的支援。內建的 JSON 函式以及 `json_each` / `json_tree` 已直接包含在 `sqlite-3-45-dialect` 中，因此不再需要 `sqlite-json-module`；請參閱 #4851 與 #5783（由 @LouisLou2 貢獻於 #6404）
- 新增對 wasmWasi 的支援。此目標沒有驅動程式。

### 變更 {id="changed"}

- 尚無變更！

### 修正 {id="fixed"}

- [Runtime] 當結束交易或回復後掛鉤（post-rollback hook）也失敗時（例如在 SQLite 自行回復交易後出現 `cannot rollback - no transaction is active`），保留交易主體的例外。第二個例外會作為被抑制的例外（suppressed exception）加入，且 Android 驅動程式現在即使在 `endTransaction()` 拋出例外時也會清除其目前交易（由 @pyricau 貢獻於 #6387）
- [Gradle 外掛程式] Configuration.visible 屬性不再具有任何作用。該屬性現已棄用，並將在 Gradle 11 中移除（由 @griffio 貢獻於 #6394）
- [IntelliJ 外掛程式] 修正 JOIN 檢查顯示誤報的問題（由 @griffio 貢獻於 #6398）
- [JDBC 驅動程式] 修正提交／回復失敗時連線洩漏的問題（由 @tKe 貢獻於 #6401）
- [Runtime] 當 `TransacterImpl` 或 `SuspendingTransacterImpl` 中巢狀的 `noEnclosing = true` 呼叫拋出例外時，保持外層作用域交易處於作用中狀態，並防止 `AndroidSqliteDriver` 在開啟資料庫或啟動交易拋出例外時殘留過時的目前交易（由 @kigawas 貢獻於 #6406）

## [2.4.1] - 2026-10-06 {id="241-2026-10-06"}
[2.4.1]: https://github.com/sqldelight/sqldelight/releases/tag/2.4.1

### 新增 {id="added_1"}

- [文件] 新增 Android SQLite 交易相關文件（由 @griffio 貢獻於 #6381）

### 變更 {id="changed_1"}

- [Gradle 外掛程式] 在整個程式碼產生任務期間將剖析後的 `.sq` 檔案保留在記憶體中，使其在垃圾收集後不會再次被剖析。這能提升大型專案中的程式碼產生速度（由 @C2H6O 貢獻於 #6374）
- [IntelliJ 外掛程式] 當機回報現在會回報至 JetBrains Marketplace，而非自訂的 Bugsnag 執行個體（由 @JakeWharton 貢獻於 #6376）

### 修正 {id="fixed_1"}

- [IntelliJ 外掛程式] 透過更改 IntelliJ API 的使用方式，修正外掛程式發布違規問題（由 @griffio 貢獻於 #6366 #6368）
- [IntelliJ 外掛程式] 透過攔截未處理的錯誤，改善輸入時的穩定性。（由 @griffio 貢獻於 #6355）

## [2.4.0] - 2026-09-17 {id="240-2026-09-17"}
[2.4.0]: https://github.com/sqldelight/sqldelight/releases/tag/2.4.0

### 新增 {id="added_2"}
- [原生驅動程式] 為 `inMemoryDriver` 新增 `extendedConfig` 參數（由 @GuilhE 貢獻於 #5539）
- [PostgreSQL 方言] 為隱式定義的系統欄（System Columns）新增查詢支援（由 @griffio 貢獻於 #5834）
- [PostgreSQL 方言] 新增基礎陣列常值支援（由 @griffio 貢獻於 #5997）
- [PostgreSQL 方言] 新增基礎 LTREE 支援（由 @yesitskev @griffio 貢獻於 #5880）
- [MySQL 方言] 新增對 INET 函式的支援（由 @mcxinyu 貢獻於 #5072）
- [PostgreSQL 方言] 新增對 ALTER INDEX 的支援（由 @griffio 貢獻於 #6224）
- [SQLite 方言] 新增對 SQLite 3.44 聚合函式 DISTINCT、ORDER BY 與 FILTER 的支援（由 @griffio 貢獻於 #6236）
- [SQLite 方言] 新增對 SQLite 3.37 STRICT 資料表的支援（由 @griffio 貢獻於 #6230）
- [Gradle 外掛程式] 新增透過 `codegenExcludedColumns` 從產生的模型中排除資料欄的支援（由 @sokolikp 貢獻於 #6243）
- [編譯器] 為結構描述（schema）新增 `allTableNames` 函式（由 @edenman 貢獻於 #6245）
- [PostgreSQL 方言] 新增對 ANY 運算子的支援（由 @griffio 貢獻於 #6253）
- [SQLite 方言] 新增 SQLite 3.39 對 RIGHT JOIN 與 FULL JOIN 的支援（由 @griffio 貢獻於 #6273）
- [PostgreSQL 方言] 新增對觸發器函式中 `RAISE` 陳述式與 `FOUND` 變數的支援（由 @griffio 貢獻於 #6297）

### 變更 {id="changed_2"}
- [PostgreSQL 方言] 將 arrayIntermediateType 的可見性更改為 public（由 @griffio 貢獻於 #5835）
- [Gradle 外掛程式] 實作更嚴格的 MigrationFile 版本控制（由 @madisp 貢獻於 #5730）
- [Gradle 外掛程式] 將最低支援的 Gradle 版本提升至 8.2.1（由 @maxsav 貢獻於 #6217）
- [Gradle 外掛程式] 支援 Gradle 隔離專案（isolated projects）（由 @maxsav 貢獻於 #6217）
- [IntelliJ 外掛程式] 最低版本需求為 2023.3 / Android Studio Jellyfish

### 修正 {id="fixed_2"}
- [Gradle 外掛程式] 在 JDK 24+ 上隱藏編譯器背景工作程序中的 `sun.misc.Unsafe` 棄用警告（#6321）
- [編譯器] 隱藏產生程式碼中的 Kotlin 額外警告（由 @eyupcanakman 貢獻於 #6208）
- [編譯器] 非分組聚合結果集中的其他欄位一律為可 null（nullable）
- [PostgreSQL 方言] 正確解析 coalesce 與 ifnull 的可 null 性（nullability）
- [PostgreSQL 方言] 修正 PostgreSQL 方言的 IDE 整合問題
- [PostgreSQL 方言] 改善適用於 PostgreSQL 方言的 IDE 外掛程式（由 @griffio 貢獻於 #6209）
- [IntelliJ 外掛程式] IDE 外掛程式現在可針對所有方言執行程式碼補全（由 @griffio 貢獻於 #6210）
- [Gradle 外掛程式] 修正執行資料庫驗證任務時的循環相依性錯誤（由 @griffio 貢獻於 #6221）
- [編譯器] 修正多列更新的開放式並行控制鎖定（optimistic lock）（由 @griffio 貢獻於 #6240）
- [IntelliJ 外掛程式] 修正因 API 棄用導致在 IDEA 2026.2 中當機的問題（由 @griffio 貢獻於 #6247）
- [Gradle 外掛程式] 修正 AGP 8.9 至 8.11 上 Kotlin 編譯未正確納入所產生原始碼的問題
- [PostgreSQL 方言] 修正 lower 與 upper 函式使用 Primitive 繫結引數時預設為 TEXT 的問題（由 @griffio 貢獻於 #6262）
- [編譯器] 修正使用介面卡進行資料類別繫結且遷移變更可 null 性時的插入值問題（由 griffio 貢獻於 #6269）
- [編譯器] 在 null 安全運算子（IS 與 IS DISTINCT FROM）中使用可 null 的繫結引數（由 @griffio 貢獻於 #6265）
- [Gradle 外掛程式] 針對專案相依性使用 AGP 的變體解析（variant resolution）（由 @maxsav 貢獻於 #6217）
- [Gradle 外掛程式] 修正當組建之間的 AGP 變體清單不同時，generateDatabaseInterface 的建置快取未命中問題
- [Gradle 外掛程式] 修正套用外掛程式但未設定任何資料庫時 IDE 同步當機的問題（#6088）
- [PostgreSQL 方言] 修正使用巢狀函式呼叫時的 JSON 聚合函式問題（由 @griffio 貢獻於 #6281）
- [Paging3 擴充套件] 修正 KeyedQueryPagingSource 在空資料庫上當機的問題（由 @woods-marshes 貢獻於 #6284）
- [編譯器] 修正突變陳述式（mutator statement）與 `COALESCE` 等封裝函式一起使用時的 Java 型別介面卡問題（由 @griffio 貢獻於 #6292）
- [編譯器] 修正當模組名稱大寫時，產生程式碼的套件名稱也會被大寫的問題（由 @griffio 貢獻於 #6316）
- [PostgreSQL 方言] 允許日期資料型別不區分大小寫（由 @griffio 貢獻於 #6328）
- [PostgreSQL 方言] 修正 `string_agg` 函式為可 null（由 @griffio 貢獻於 #6340）
- [SQLite 方言] 修正使用 `GROUP BY` 時的 SQLite 3.44 聚合函式問題（由 @griffio 貢獻於 #6343）
- [Gradle 外掛程式] 避免在組態設定階段（configuration time）解析資料庫相依性。（由 @joshfriend 貢獻於 #6353）

## [2.4.0-rc2] - 2026-09-14 {id="240-rc2-2026-09-14"}
[2.4.0-rc2]: https://github.com/sqldelight/sqldelight/releases/tag/2.4.0-rc2

### 修正 {id="fixed_3"}

- [PostgreSQL 方言] 修正 `string_agg` 函式為可 null（由 @griffio 貢獻於 #6340）
- [SQLite 方言] 修正使用 `GROUP BY` 時的 SQLite 3.44 聚合函式問題（由 @griffio 貢獻於 #6343）
- [Gradle 外掛程式] 避免在組態設定階段解析資料庫相依性。（由 @joshfriend 貢獻於 #6353）

## [2.4.0-rc1] - 2026-09-01 {id="240-rc1-2026-09-01"}
[2.4.0-rc1]: https://github.com/sqldelight/sqldelight/releases/tag/2.4.0-rc1

### 新增 {id="added_3"}
- [原生驅動程式] 為 `inMemoryDriver` 新增 `extendedConfig` 參數（由 @GuilhE 貢獻於 #5539）
- [PostgreSQL 方言] 為隱式定義的系統欄新增查詢支援（由 @griffio 貢獻於 #5834）
- [PostgreSQL 方言] 新增基礎陣列常值支援（由 @griffio 貢獻於 #5997）
- [PostgreSQL 方言] 新增基礎 LTREE 支援（由 @yesitskev @griffio 貢獻於 #5880）
- [MySQL 方言] 新增對 INET 函式的支援（由 @mcxinyu 貢獻於 #5072）
- [PostgreSQL 方言] 新增對 ALTER INDEX 的支援（由 @griffio 貢獻於 #6224）
- [SQLite 方言] 新增對 SQLite 3.44 聚合函式 DISTINCT、ORDER BY 與 FILTER 的支援（由 @griffio 貢獻於 #6236）
- [SQLite 方言] 新增對 SQLite 3.37 STRICT 資料表的支援（由 @griffio 貢獻於 #6230）
- [Gradle 外掛程式] 新增透過 `codegenExcludedColumns` 從產生的模型中排除資料欄的支援（由 @sokolikp 貢獻於 #6243）
- [編譯器] 為結構描述新增 `allTableNames` 函式（由 @edenman 貢獻於 #6245）
- [PostgreSQL 方言] 新增對 ANY 運算子的支援（由 @griffio 貢獻於 #6253）
- [SQLite 方言] 新增 SQLite 3.39 對 RIGHT JOIN 與 FULL JOIN 的支援（由 @griffio 貢獻於 #6273）
- [PostgreSQL 方言] 新增對觸發器函式中 `RAISE` 陳述式與 `FOUND` 變數的支援（由 @griffio 貢獻於 #6297）

### 變更 {id="changed_3"}
- [PostgreSQL 方言] 將 arrayIntermediateType 的可見性更改為 public（由 @griffio 貢獻於 #5835）
- [Gradle 外掛程式] 實作更嚴格的 MigrationFile 版本控制（由 @madisp 貢獻於 #5730）
- [Gradle 外掛程式] 將最低支援的 Gradle 版本提升至 8.2.1（由 @maxsav 貢獻於 #6217）
- [Gradle 外掛程式] 支援 Gradle 隔離專案（由 @maxsav 貢獻於 #6217）
- [IntelliJ 外掛程式] 最低版本需求為 2023.3 / Android Studio Jellyfish

### 修正 {id="fixed_4"}
- [Gradle 外掛程式] 在 JDK 24+ 上隱藏編譯器背景工作程序中的 `sun.misc.Unsafe` 棄用警告（#6321）
- [編譯器] 隱藏產生程式碼中的 Kotlin 額外警告（由 @eyupcanakman 貢獻於 #6208）
- [編譯器] 非分組聚合結果集中的其他欄位一律為可 null
- [PostgreSQL 方言] 正確解析 coalesce 與 ifnull 的可 null 性
- [PostgreSQL 方言] 修正 PostgreSQL 方言的 IDE 整合問題
- [PostgreSQL 方言] 改善適用於 PostgreSQL 方言的 IDE 外掛程式（由 @griffio 貢獻於 #6209）
- [IntelliJ 外掛程式] IDE 外掛程式現在可針對所有方言執行程式碼補全（由 @griffio 貢獻於 #6210）
- [Gradle 外掛程式] 修正執行資料庫驗證任務時的循環相依性錯誤（由 @griffio 貢獻於 #6221）
- [編譯器] 修正多列更新的開放式並行控制鎖定（由 @griffio 貢獻於 #6240）
- [IntelliJ 外掛程式] 修正因 API 棄用導致在 IDEA 2026.2 中當機的問題（由 @griffio 貢獻於 #6247）
- [Gradle 外掛程式] 修正 AGP 8.9 至 8.11 上 Kotlin 編譯未正確納入所產生原始碼的問題
- [PostgreSQL 方言] 修正 lower 與 upper 函式使用 Primitive 繫結引數時預設為 TEXT 的問題（由 @griffio 貢獻於 #6262）
- [編譯器] 修正使用介面卡進行資料類別繫結且遷移變更可 null 性時的插入值問題（由 griffio 貢獻於 #6269）
- [編譯器] 在 null 安全運算子（IS 與 IS DISTINCT FROM）中使用可 null 的繫結引數（由 @griffio 貢獻於 #6265）
- [Gradle 外掛程式] 針對專案相依性使用 AGP 的變體解析（由 @maxsav 貢獻於 #6217）
- [Gradle 外掛程式] 修正當組建之間的 AGP 變體清單不同時，generateDatabaseInterface 的建置快取未命中問題
- [Gradle 外掛程式] 修正套用外掛程式但未設定任何資料庫時 IDE 同步當機的問題（#6088）
- [PostgreSQL 方言] 修正使用巢狀函式呼叫時的 JSON 聚合函式問題（由 @griffio 貢獻於 #6281）
- [Paging3 擴充套件] 修正 KeyedQueryPagingSource 在空資料庫上當機的問題（由 @woods-marshes 貢獻於 #6284）
- [編譯器] 修正突變陳述式與 `COALESCE` 等封裝函式一起使用時的 Java 型別介面卡問題（由 @griffio 貢獻於 #6292）
- [編譯器] 修正當模組名稱大寫時，產生程式碼的套件名稱也會被大寫的問題（由 @griffio 貢獻於 #6316）
- [PostgreSQL 方言] 允許日期資料型別不區分大小寫（由 @griffio 貢獻於 #6328）

## [2.3.2] - 2026-03-16 {id="232-2026-03-16"}
[2.3.2]: https://github.com/sqldelight/sqldelight/releases/tag/2.3.2

### 新增 {id="added_4"}
- [PostgreSQL 方言] 改善對 ALTER TABLE ALTER TYPE USING 運算式的支援（由 @griffio 貢獻於 #6116）
- [PostgreSQL 方言] 新增對 DROP COLUMN IF EXISTS 的支援（由 @griffio 貢獻於 #6112）
- [Gradle 外掛程式] 新增 expandSelectStar 旗標以關閉 Select 萬用字元展開（由 @griffio 貢獻於 #5813）
- [MySQL 方言] 新增對視窗函式（Window Functions）的支援（由 @griffio 貢獻於 #6086）
- [Gradle 外掛程式] 修正當起始結構描述版本不為 1 且 verifyMigrations 為 true 時的建置失敗問題（由 @neilgmiller 貢獻於 #6017）
- [Gradle 外掛程式] 讓 `SqlDelightWorkerTask` 具備更高可設定性，並更新預設設定以支援在 Windows 上開發（由 @MSDarwish2000 貢獻於 #5215）
- [SQLite 方言] 新增對 FTS5 虛擬資料表中合成欄位（synthesized columns）的支援（由 @watbe 貢獻於 #5986）
- [PostgreSQL 方言] 新增對 Postgres 資料列層級安全性（row level security）的支援（由 @shellderp 貢獻於 #6087）
- [PostgreSQL 方言] 擴充 FOR UPDATE 以支援 OF table、NO KEY UPDATE、NO WAIT（由 @shellderp 貢獻於 #6104）
- [PostgreSQL 方言] 支援 Postgis Point 型別及相關函式（由 @vanniktech 貢獻於 #5602）
- [Runtime] 新增 `SuspendingTransacter.TransactionDispatcher`，提供控制交易的 `CoroutineContext` 機制（由 @eygraber 貢獻於 #5967）
- [Gradle 外掛程式] 完全相容於 Android Gradle Plugin 9.0 的新 DSL。（#6140）
- [PostgreSQL 方言] 支援 PostgreSQL CREATE TABLE 儲存參數（由 @griffio 貢獻於 #6148）
- [PostgreSQL 方言] 修正 PostgreSQL 唯一資料表條件約束可 null 的結果欄問題（由 @griffio 貢獻於 #6167）

### 變更 {id="changed_4"}
- [編譯器] 將編譯器輸出型別從 java.lang.Void 改為 kotlin.Nothing（由 @griffio 貢獻於 #6099）
- [編譯器] 允許套件名稱中包含底線。先前底線會被清除，導致非預期的行為（由 @BierDav 貢獻於 #6027）
- [分頁擴充套件] 切換至 AndroidX Paging（由 @jeffdgr8 貢獻於 #5910）
- [Android 驅動程式] 將 Android minSdk 提升至 23。（#6141）
- [分頁擴充套件] 升級至 paging 3.4.1，並移除了 X64 Apple 目標平台。（#6166）

### 修正 {id="fixed_5"}
- [IntelliJ 外掛程式] 修正 VFS 重新整理事件期間因在 EDT 上封鎖檔案型別偵測而導致的 IDE 凍結問題。
- [SQLite 方言] 修正使用 JSON 路徑運算子時的 SQLite 3.38 編譯錯誤（由 @griffio 貢獻於 #6070）
- [SQLite 方言] 當使用自訂資料欄型別時，讓 group_concat 函式使用 String 型別（由 @griffio 貢獻於 #6082）
- [Gradle 外掛程式] 提升 `VerifyMigrationTask` 的效能，避免其在複雜結構描述上停止回應（由 @Lightwood13 貢獻於 #6073）
- [IntelliJ 外掛程式] 修正外掛程式初始化例外狀況並更新已棄用的方法（由 @griffio 貢獻於 #6040）
- [Gradle 外掛程式] 修正與 Android Gradle Plugin 內建 Kotlin 的相容性（#6139）

## [2.3.1] - 2025-03-12 {id="231-2025-03-12"}
[2.3.1]: https://github.com/sqldelight/sqldelight/releases/tag/2.3.1

失敗的發佈版本。請使用 2.3.2！

## [2.3.0] - 2025-03-12 {id="230-2025-03-12"}
[2.3.0]: https://github.com/sqldelight/sqldelight/releases/tag/2.3.0

失敗的發佈版本。請使用 2.3.2！

## [2.2.1] - 2025-11-13 {id="221-2025-11-13"}
[2.2.1]: https://github.com/sqldelight/sqldelight/releases/tag/2.2.1

### 新增 {id="added_5"}
- [PostgreSQL 方言] 修正 Postgres numeric/integer/biginteger 型別對應（由 @griffio 貢獻於 #5994）
- [編譯器] 改善編譯器錯誤訊息，在需要 CAST 時包含原始程式碼檔案位置（由 @griffio 貢獻於 #5979）
- [PostgreSQL 方言] 新增對 Postgres JSON 運算子路徑擷取的支援（由 @griffio 貢獻於 #5971）
- [SQLite 方言] 新增 SQLite 3.35 對使用通用資料表運算式（CTE）的 MATERIALIZED 查詢規劃器提示的支援（由 @griffio 貢獻於 #5961）
- [PostgreSQL 方言] 新增對使用通用資料表運算式（CTE）的 MATERIALIZED 查詢規劃器提示的支援（由 @griffio 貢獻於 #5961）
- [PostgreSQL 方言] 新增對 Postgres JSON 聚合 FILTER 的支援（由 @griffio 貢獻於 #5957）
- [PostgreSQL 方言] 新增對 Postgres 列舉的支援（由 @griffio 貢獻於 #5935）
- [PostgreSQL 方言] 新增對 Postgres 觸發器的有限支援（由 @griffio 貢獻於 #5932）
- [PostgreSQL 方言] 新增述詞以檢查 SQL 運算式是否可被剖析為 JSON（由 @griffio 貢獻於 #5843）
- [PostgreSQL 方言] 新增對 PostgreSQL Comment On 陳述式的有限支援（由 @griffio 貢獻於 #5808）
- [MySQL 方言] 新增對索引可見性選項的支援（由 @orenkislev-faire 貢獻於 #5785）
- [PostgreSQL 方言] 新增對 TSQUERY 資料型別的支援（由 @griffio 貢獻於 #5779）
- [Gradle 外掛程式] 新增模組時支援版本目錄（version catalogs）（由 @DRSchlaubi 貢獻於 #5755）

### 變更 {id="changed_5"}
- 開發中的快照現在會發布至位於 https://central.sonatype.com/repository/maven-snapshots/ 的 Central Portal Snapshots 存儲庫。
- [編譯器] 使用建構函式參照簡化預設產生的查詢（由 @jonapoul 貢獻於 #5814）

### 修正 {id="fixed_6"}
- [編譯器] 修正使用包含通用資料表運算式（CTE）的檢視時發生堆疊溢位的問題（由 @griffio 貢獻於 #5928）
- [Gradle 外掛程式] 修正開啟 SqlDelight 工具視窗以新增「New Connection」時當機的問題（由 @griffio 貢獻於 #5906）
- [IntelliJ 外掛程式] 避免 copy-to-sqlite 邊欄操作中與執行緒相關的當機問題（由 @griffio 貢獻於 #5901）
- [IntelliJ 外掛程式] 修正 PostgreSQL 方言在使用結構描述陳述式 CREATE INDEX 與 CREATE VIEW 時的問題（由 @griffio 貢獻於 #5772）
- [編譯器] 修正參照欄位時的 FTS 堆疊溢位問題（由 @griffio 貢獻於 #5896）
- [編譯器] 修正 With Recursive 的堆疊溢位問題（由 @griffio 貢獻於 #5892）
- [編譯器] 修正 Insert|Update|Delete Returning 陳述式的 Notify 問題（由 @griffio 貢獻於 #5851）
- [編譯器] 修正回傳 Long 的交易區塊的非同步結果型別（由 @griffio 貢獻於 #5836）
- [編譯器] 將 SQL 參數繫結複雜度從 O(n²) 最佳化為 O(n)（由 @chenf7 貢獻於 #5898）
- [SQLite 方言] 修正 SQLite 3.18 遺失函式的問題（由 @griffio 貢獻於 #5759）

## [2.2.0] - 2025-11-13 {id="220-2025-11-13"}
[2.2.0]: https://github.com/sqldelight/sqldelight/releases/tag/2.2.0

建置產物部分發布的失敗版本。請使用 2.2.1！

## [2.1.0] - 2025-05-16 {id="210-2025-05-16"}
[2.1.0]: https://github.com/sqldelight/sqldelight/releases/tag/2.1.0

### 新增 {id="added_6"}
- [WASM 驅動程式] 為 Web Worker 驅動程式新增 wasmJs 支援（由 @IlyaGulya 貢獻於 #5534）
- [PostgreSQL 方言] 支援 PostgreSQL 將陣列展開為資料列（UnNest Array to rows）（由 @griffio 貢獻於 #5673）
- [PostgreSQL 方言] PostgreSQL TSRANGE/TSTZRANGE 支援（由 @griffio 貢獻於 #5297）
- [PostgreSQL 方言] PostgreSQL Right Full Join（由 @griffio 貢獻於 #5086）
- [PostgreSQL 方言] PostgreSQL 從時間型別中提取（extract from temporal types）（由 @griffio 貢獻於 #5273）
- [PostgreSQL 方言] PostgreSQL 陣列包含運算子（由 @griffio 貢獻於 #4933）
- [PostgreSQL 方言] PostgreSQL drop constraint（由 @griffio 貢獻於 #5288）
- [PostgreSQL 方言] PostgreSQL 型別轉換（由 @griffio 貢獻於 #5089）
- [PostgreSQL 方言] 支援子查詢的 PostgreSQL lateral join 運算子（由 @griffio 貢獻於 #5122）
- [PostgreSQL 方言] PostgreSQL ILIKE 運算子（由 @griffio 貢獻於 #5330）
- [PostgreSQL 方言] PostgreSQL XML 型別（由 @griffio 貢獻於 #5331）
- [PostgreSQL 方言] PostgreSQL AT TIME ZONE（由 @griffio 貢獻於 #5243）
- [PostgreSQL 方言] 支援 PostgreSQL order by nulls（由 @griffio 貢獻於 #5199）
- [PostgreSQL 方言] 新增 PostgreSQL 目前日期／時間函式支援（由 @drewd 貢獻於 #5226）
- [PostgreSQL 方言] PostgreSQL 正規表示式運算子（由 @griffio 貢獻於 #5137）
- [PostgreSQL 方言] 新增 brin 与 gist 支援（由 @griffio 貢獻於 #5059）
- [MySQL 方言] 為 MySQL 方言支援 RENAME INDEX（由 @orenkislev-faire 貢獻於 #5212）
- [JSON 擴充套件] 為 JSON 資料表函式新增別名（由 @griffio 貢獻於 #5372）

### 變更 {id="changed_6"}
- [編譯器] 產生的查詢檔案現在會為簡單突變操作回傳受影響的列數（由 @MariusVolkhart 貢獻於 #4578）
- [原生驅動程式] 更新 NativeSqlDatabase.kt，修改 DELETE、INSERT 與 UPDATE 陳述式的 readonly 旗標（由 @griffio 貢獻於 #5680）
- [PostgreSQL 方言] 將 PgInterval 改為 String（由 @griffio 貢獻於 #5403）
- [PostgreSQL 方言] 支援 SqlDelight 模組以實作 PostgreSQL 擴充功能（由 @griffio 貢獻於 #5677）

### 修正 {id="fixed_7"}
- [編譯器] 修正：執行具有結果的分組陳述式時通知查詢（由 @vitorhugods 貢獻於 #5006）
- [編譯器] 修正 SqlDelightModule 型別解析器（由 @griffio 貢獻於 #5625）
- [編譯器] 修正 5501 插入物件跳脫欄位（由 @griffio 貢獻於 #5503）
- [編譯器] 編譯器：改善錯誤訊息，使路徑連結可點擊並對應正確的行與字元位置。（由 @vanniktech 貢獻於 #5604）
- [編譯器] 修正問題 5298：允許將關鍵字用作資料表名稱
- [編譯器] 修正具名執行並新增測試
- [編譯器] 排序初始化陳述式時考慮外鍵資料表條件約束（由 @TheMrMilchmann 貢獻於 #5325）
- [編譯器] 當涉及定位字元（tab）時正確對齊錯誤底線（由 @drewd 貢獻於 #5224）
- [JDBC 驅動程式] 修正交易結束時 connectionManager 的記憶體洩漏問題
- [JDBC 驅動程式] 如文件所述在交易內執行 SQLite 遷移（由 @morki 貢獻於 #5218）
- [JDBC 驅動程式] 修正交易提交／回復後連線洩漏的問題（由 @morki 貢獻於 #5205）
- [Gradle 外掛程式] 在 `GenerateSchemaTask` 之前執行 `DriverInitializer`（由 @nwagu 貢獻於 #5562）
- [Runtime] 修正當實體驅動程式為非同步時 LogSqliteDriver 的當機問題（由 @edenman 貢獻於 #5723）
- [Runtime] 修正 StringBuilder 容量（由 @janbina 貢獻於 #5192）
- [PostgreSQL 方言] PostgreSQL create or replace view（由 @griffio 貢獻於 #5407）
- [PostgreSQL 方言] PostgreSQL to_json（由 @griffio 貢獻於 #5606）
- [PostgreSQL 方言] PostgreSQL numeric 解析器（由 @griffio 貢獻於 #5399）
- [PostgreSQL 方言] SQLite 視窗函式（由 @griffio 貢獻於 #2799）
- [PostgreSQL 方言] PostgreSQL SELECT DISTINCT ON（由 @griffio 貢獻於 #5345）
- [PostgreSQL 方言] alter table add column if not exists（由 @griffio 貢獻於 #5309）
- [PostgreSQL 方言] PostgreSQL 非同步繫結參數（由 @griffio 貢獻於 #5313）
- [PostgreSQL 方言] PostgreSQL 布林常值（由 @griffio 貢獻於 #5262）
- [PostgreSQL 方言] PostgreSQL 視窗函式（由 @griffio 貢獻於 #5155）
- [PostgreSQL 方言] PostgreSQL isNull isNotNull 型別（由 @griffio 貢獻於 #5173）
- [PostgreSQL 方言] PostgreSQL select distinct（由 @griffio 貢獻於 #5172）
- [分頁擴充套件] 修正分頁重新整理初始載入問題（由 @evant 貢獻於 #5615）
- [分頁擴充套件] 新增 macOS 原生目標平台（由 @vitorhugods 貢獻於 #5324）
- [IntelliJ 外掛程式] 支援 K2

## [2.0.2] - 2024-04-05 {id="202-2024-04-05"}
[2.0.2]: https://github.com/sqldelight/sqldelight/releases/tag/2.0.2

### 新增 {id="added_7"}
- [PostgreSQL 方言] 新增 PostgreSQL STRING_AGG 函式（由 @anddani 貢獻於 #4950）
- [PostgreSQL 方言] 為 pg 方言新增 SET 陳述式（由 @de-luca 貢獻於 #4927）
- [PostgreSQL 方言] 新增 PostgreSQL alter column 序列參數（由 @griffio 貢獻於 #4916）
- [PostgreSQL 方言] 為 insert 陳述式新增 PostgreSQL alter column default 支援（由 @griffio 貢獻於 #4912）
- [PostgreSQL 方言] 新增 PostgreSQL alter sequence 與 drop sequence（由 @griffio 貢獻於 #4920）
- [PostgreSQL 方言] 新增 Postgres 正規表示式函式定義（由 @MariusVolkhart 貢獻於 #5025）
- [PostgreSQL 方言] 為 GIN 新增語法（由 @griffio 貢獻於 #5027）

### 變更 {id="changed_7"}
- [IDE 外掛程式] 最低版本需求為 2023.1 / Android Studio Iguana
- [編譯器] 允許在 encapsulatingType 中覆寫型別的可 null 性（由 @eygraber 貢獻於 #4882）
- [編譯器] 將 SELECT * 的欄位名稱內嵌
- [Gradle 外掛程式] 切換至 processIsolation（由 @nwagu 貢獻於 #5068）
- [Android Runtime] 將 Android minSDK 提升至 21（由 @hfhbd 貢獻於 #5094）
- [驅動程式] 為方言作者公開更多 JDBC/R2DBC 陳述式方法（由 @hfhbd 貢獻於 #5098）

### 修正 {id="fixed_8"}
- [PostgreSQL 方言] 修正 PostgreSQL alter table alter column（由 @griffio 貢獻於 #4868）
- [PostgreSQL 方言] 修正 4448 資料表模型遺失匯入的問題（由 @griffio 貢獻於 #4885）
- [PostgreSQL 方言] 修正 4932 PostgreSQL 預設條件約束函式（由 @griffio 貢獻於 #4934）
- [PostgreSQL 方言] 修正 4879 遷移期間 alter table rename column 中的 PostgreSQL 型別轉換錯誤（class-cast error）（由 @griffio 貢獻於 #4880）
- [PostgreSQL 方言] 修正 4474 PostgreSQL create extension（由 @griffio 貢獻於 #4541）
- [PostgreSQL 方言] 修正 5018 PostgreSQL 新增主鍵非 null 型別（由 @griffio 貢獻於 #5020）
- [PostgreSQL 方言] 修正 4703 聚合運算式（由 @griffio 貢獻於 #5071）
- [PostgreSQL 方言] 修正 5028 PostgreSQL JSON（由 @griffio 貢獻於 #5030）
- [PostgreSQL 方言] 修正 5040 PostgreSQL JSON 運算子（由 @griffio 貢獻於 #5041）
- [PostgreSQL 方言] 修正 5040 的 JSON 運算子繫結（由 @griffio 貢獻於 #5100）
- [PostgreSQL 方言] 修正 5082 tsvector（由 @griffio 貢獻於 #5104）
- [PostgreSQL 方言] 修正 5032 PostgreSQL UPDATE FROM 陳述式的欄位相鄰性（由 @griffio 貢獻於 #5035）
- [SQLite 方言] 修正 4897 SQLite alter table rename column（由 @griffio 貢獻於 #4899）
- [IDE 外掛程式] 修正錯誤處理常式當機問題（由 @aperfilyev 貢獻於 #4988）
- [IDE 外掛程式] BugSnag 在 IDEA 2023.3 中初始化失敗（由 @aperfilyev 貢獻）
- [IDE 外掛程式] 透過外掛程式在 IntelliJ 中開啟 .sq 檔案時出現 PluginException（由 @aperfilyev 貢獻）
- [IDE 外掛程式] 不要將 Kotlin 程式庫打包進 IntelliJ 外掛程式中，因為它已是外掛程式的相依性（#5126）
- [IDE 外掛程式] 使用 extensions 陣列取代 stream（#5127）

## [2.0.1] - 2023-12-01 {id="201-2023-12-01"}
[2.0.1]: https://github.com/sqldelight/sqldelight/releases/tag/2.0.1

### 新增 {id="added_8"}
- [編譯器] 在執行 SELECT 時新增對多欄位運算式（multi-column-expr）的支援（由 @Adriel-M 貢獻於 #4453）
- [PostgreSQL 方言] 新增對 PostgreSQL CREATE INDEX CONCURRENTLY 的支援（由 @griffio 貢獻於 #4531）
- [PostgreSQL 方言] 允許 PostgreSQL CTE 輔助陳述式相互參照（由 @griffio 貢獻於 #4493）
- [PostgreSQL 方言] 新增對二元運算式與 sum 的 PostgreSQL 型別支援（由 @Adriel-M 貢獻於 #4539）
- [PostgreSQL 方言] 新增對 PostgreSQL SELECT DISTINCT ON 語法的支援（由 @griffio 貢獻於 #4584）
- [PostgreSQL 方言] 在 SELECT 陳述式中新增對 PostgreSQL JSON 函式的支援（由 @MariusVolkhart 貢獻於 #4590）
- [PostgreSQL 方言] 新增 generate_series PostgreSQL 函式（由 @griffio 貢獻於 #4717）
- [PostgreSQL 方言] 新增額外的 Postgres 字串函式定義（由 @MariusVolkhart 貢獻於 #4752）
- [PostgreSQL 方言] 在 min 與 max 聚合函式中新增 DATE PostgreSQL 型別（由 @anddani 貢獻於 #4816）
- [PostgreSQL 方言] 為 SqlBinaryExpr 新增 PostgreSQL 時間型別（由 @griffio 貢獻於 #4657）
- [PostgreSQL 方言] 為 postgres 方言新增 TRUNCATE（由 @de-luca 貢獻於 #4817）
- [SQLite 3.35 方言] 允許依序評估的多個 ON CONFLICT 子句（由 @griffio 貢獻於 #4551）
- [JDBC 驅動程式] 新增語言註解以獲得更順暢的 SQL 編輯體驗（由 @MariusVolkhart 貢獻於 #4602）
- [原生驅動程式] Native-driver：新增對 linuxArm64 的支援（由 @hfhbd 貢獻於 #4792）
- [Android 驅動程式] 為 AndroidSqliteDriver 新增 windowSizeBytes 參數（由 @BoD 貢獻於 #4804）
- [Paging3 擴充套件] 功能：為 OffsetQueryPagingSource 新增 initialOffset（由 @MohamadJaara 貢獻於 #4802）

### 變更 {id="changed_8"}
- [編譯器] 在適當情況下優先使用 Kotlin 型別（由 @eygraber 貢獻於 #4517）
- [編譯器] 執行值型別插入時一律包含欄位名稱（#4864）
- [PostgreSQL 方言] 移除 PostgreSQL 方言的實驗性狀態（由 @hfhbd 貢獻於 #4443）
- [PostgreSQL 方言] 更新 PostgreSQL 型別文件（由 @MariusVolkhart 貢獻於 #4569）
- [R2DBC 驅動程式] 最佳化在 PostgreSQL 中處理整數資料型別時的效能（由 @MariusVolkhart 貢獻於 #4588）

### 移除 {id="removed"}
- [SQLite JavaScript 驅動程式] 移除 sqljs-driver（由 @dellisd 貢獻於 #4613, #4670）

### 修正 {id="fixed_9"}
- [編譯器] 修正具有回傳值且無參數的分組陳述式編譯問題（由 @griffio 貢獻於 #4699）
- [編譯器] 修正使用 SqlBinaryExpr 的引數繫結（由 @griffio 貢獻於 #4604）
- [IDE 外掛程式] 若有設定則使用 IDEA 專案 JDK（由 @griffio 貢獻於 #4689）
- [IDE 外掛程式] 修正 IDEA 2023.2 及更高版本中的「Unknown element type: TYPE_NAME」錯誤（#4727）
- [IDE 外掛程式] 修正與 2023.2 的部分相容性問題
- [Gradle 外掛程式] 修正 verifyMigrationTask Gradle 任務的文件（由 @joshfriend 貢獻於 #4713）
- [Gradle 外掛程式] 新增 Gradle 任務輸出訊息，以協助使用者在驗證資料庫之前先產生資料庫（由 @jingwei99 貢獻於 #4684）
- [PostgreSQL 方言] 修正多次重新命名 PostgreSQL 欄位的問題（由 @griffio 貢獻於 #4566）
- [PostgreSQL 方言] 修正 4714 PostgreSQL alter column 可 null 性問題（由 @griffio 貢獻於 #4831）
- [PostgreSQL 方言] 修正 4837 alter table alter column（由 @griffio 貢獻於 #4846）
- [PostgreSQL 方言] 修正 4501 PostgreSQL 序列（由 @griffio 貢獻於 #4528）
- [SQLite 方言] 允許在欄位運算式上使用 JSON 二元運算子（由 @eygraber 貢獻於 #4776）
- [SQLite 方言] 修正 Update From 因找到同名多個欄位而產生的誤報（由 @eygraber 貢獻於 #4777）
- [原生驅動程式] 支援具名的記憶體內部資料庫（由 @05nelsonm 貢獻於 #4662）
- [原生驅動程式] 確保查詢接聽程式集合的執行緒安全（由 @kpgalligan 貢獻於 #4567）
- [JDBC 驅動程式] 修正 ConnectionManager 中的連線洩漏問題（由 @MariusVolkhart 貢獻於 #4589）
- [JDBC 驅動程式] 修正選擇 ConnectionManager 型別時 JdbcSqliteDriver 的 URL 剖析問題（由 @05nelsonm 貢獻於 #4656）

## [2.0.0] - 2023-07-26 {id="200-2023-07-26"}
[2.0.0]: https://github.com/sqldelight/sqldelight/releases/tag/2.0.0

### 新增 {id="added_9"}
- [MySQL 方言] MySQL：在 IF 運算式中支援 timestamp/bigint（由 @shellderp 貢獻於 #4329）
- [MySQL 方言] MySQL：新增 now（由 @hfhbd 貢獻於 #4431）
- [Web 驅動程式] 啟用 NPM 套件發布（#4364）
- [IDE 外掛程式] 允許使用者在 Gradle 工具連線失敗時顯示堆疊追蹤（#4383）

### 變更 {id="changed_9"}
- [SQLite 驅動程式] 簡化 JdbcSqliteDriver 的結構描述遷移使用方式（由 @morki 貢獻於 #3737）
- [R2DBC 驅動程式] 真實非同步 R2DBC 游標（由 @hfhbd 貢獻於 #4387）

### 修正 {id="fixed_10"}
- [IDE 外掛程式] 直到需要時才具現化資料庫專案服務（#4382）
- [IDE 外掛程式] 處理尋找用法期間的程序取消（#4340）
- [IDE 外掛程式] 修正 IDE 產生非同步程式碼的問題（#4406）
- [IDE 外掛程式] 將套件結構的組裝改為一次性計算，並移出 EDT（#4417）
- [IDE 外掛程式] 在 2023.2 上使用正確的虛設常式索引鍵進行 Kotlin 型別解析（#4416）
- [IDE 外掛程式] 在執行搜尋之前等待索引就緒（#4419）
- [IDE 外掛程式] 若索引不可用則不執行跳轉（#4420）
- [編譯器] 修正分組陳述式的結果運算式（#4378）
- [編譯器] 不要將虛擬資料表作為介面型別使用（由 @hfhbd 貢獻於 #4427）

## [2.0.0-rc02] - 2023-06-27 {id="200-rc02-2023-06-27"}
[2.0.0-rc02]: https://github.com/sqldelight/sqldelight/releases/tag/2.0.0-rc02

### 新增 {id="added_10"}
- [MySQL 方言] 支援小寫日期型別以及日期型別上的 min 與 max（由 @shellderp 貢獻於 #4243）
- [MySQL 方言] 支援二元運算式與 sum 的 MySQL 型別（由 @shellderp 貢獻於 #4254）
- [MySQL 方言] 支援不帶顯示寬度的無正負號整數（unsigned int）（由 @shellderp 貢獻於 #4306）
- [MySQL 方言] 支援 LOCK IN SHARED MODE
- [PostgreSQL 方言] 為 min max 新增 boolean 與 Timestamp（由 @griffio 貢獻於 #4245）
- [PostgreSQL 方言] Postgres：新增視窗函式支援（由 @hfhbd 貢獻於 #4283）
- [Runtime] 為 runtime 新增 linuxArm64、androidNative 與 watchosDeviceArm 目標（由 @hfhbd 貢獻於 #4258）
- [分頁擴充套件] 為分頁擴充套件新增 linux 與 mingw x64 目標（由 @chippman 貢獻於 #4280）

### 變更 {id="changed_10"}
- [Gradle 外掛程式] 新增對 Android API 34 的自動方言支援（#4251）
- [分頁擴充套件] 在 QueryPagingSource 中新增對 SuspendingTransacter 的支援（由 @daio 貢獻於 #4292）
- [Runtime] 改善 addListener API（由 @hfhbd 貢獻於 #4244）
- [Runtime] 使用 Long 作為遷移版本（由 @hfhbd 貢獻於 #4297）

### 修正 {id="fixed_11"}
- [Gradle 外掛程式] 為產生的原始碼使用穩定的輸出路徑（由 @joshfriend 貢獻於 #4269）
- [Gradle 外掛程式] Gradle 調整（由 @3flex 貢獻於 #4222）

## [2.0.0-rc01] - 2023-05-29 {id="200-rc01-2023-05-29"}
[2.0.0-rc01]: https://github.com/sqldelight/sqldelight/releases/tag/2.0.0-rc01

### 新增 {id="added_11"}
- [分頁] 為分頁擴充套件新增 JS 瀏覽器目標平台（由 @sproctor 貢獻於 #3843）
- [分頁] 為 androidx-paging3 擴充套件新增 iosSimulatorArm64 目標平台（#4117）
- [PostgreSQL 方言] 新增對 gen_random_uuid() 的支援與測試（由 @davidwheeler123 貢獻於 #3855）
- [PostgreSQL 方言] Postgres alter table add constraint（由 @griffio 貢獻於 #4116）
- [PostgreSQL 方言] Alter table add constraint check（由 @griffio 貢獻於 #4120）
- [PostgreSQL 方言] 新增 PostgreSQL 字元長度函式（由 @griffio 貢獻於 #4121）
- [PostgreSQL 方言] 新增 PostgreSQL 欄位預設 interval（由 @griffio 貢獻於 #4142）
- [PostgreSQL 方言] 新增 PostgreSQL interval 欄位結果（由 @griffio 貢獻於 #4152）
- [PostgreSQL 方言] 新增 PostgreSQL Alter Column（由 @griffio 貢獻於 #4165）
- [PostgreSQL 方言] PostgreSQL：新增 date_part（由 @hfhbd 貢獻於 #4198）
- [MySQL 方言] 新增 SQL 字元長度函式（由 @griffio 貢獻於 #4134）
- [IDE 外掛程式] 新增 sqldelight 目錄建議（由 @aperfilyev 貢獻於 #3976）
- [IDE 外掛程式] 在專案樹中壓縮中繼套件（由 @aperfilyev 貢獻於 #3992）
- [IDE 外掛程式] 新增 JOIN 子句補全（由 @aperfilyev 貢獻於 #4086）
- [IDE 外掛程式] 建立檢視意圖操作與即時範本（由 @aperfilyev 貢獻於 #4074）
- [IDE 外掛程式] 針對 DELETE 或 UPDATE 中缺少 WHERE 發出警告（由 @aperfilyev 貢獻於 #4058）
- [Gradle 外掛程式] 啟用型別安全的專案存取器（typesafe project accessors）（由 @hfhbd 貢獻於 #4005）

### 變更 {id="changed_11"}
- [Gradle 外掛程式] 允許透過 ServiceLoader 機制為 VerifyMigrationTask 註冊 DriverInitializer（由 @C2H6O 貢獻於 #3986）
- [Gradle 外掛程式] 建立明確的編譯器環境（由 @hfhbd 貢獻於 #4079）
- [JS 驅動程式] 將 Web Worker 驅動程式拆分為獨立的產物
- [JS 驅動程式] 不要公開 JsWorkerSqlCursor（由 @hfhbd 貢獻於 #3874）
- [JS 驅動程式] 停用 sqljs 驅動程式的發佈（#4108）
- [Runtime] 強制同步驅動程式必須使用同步的結構描述初始設定式（#4013）
- [Runtime] 改善游標的非同步支援（#4102）
- [Runtime] 移除已棄用的目標平台（由 @hfhbd 貢獻於 #4149）
- [Runtime] 移除對舊版記憶體管理器的支援（由 @hfhbd 貢獻於 #4148）

### 修正 {id="fixed_12"}
- [R2DBC 驅動程式] R2DBC：等待關閉驅動程式（由 @hfhbd 貢獻於 #4139）
- [編譯器] 在資料庫 create(SqlDriver) 中納入遷移中的 PRAGMA（由 @MariusVolkhart 貢獻於 #3845）
- [編譯器] 修正 RETURNING 子句的程式碼產生（由 @MariusVolkhart 貢獻於 #3872）
- [編譯器] 不要為虛擬資料表產生型別（#4015）
- [Gradle 外掛程式] Gradle 外掛程式的小幅使用體驗改善（由 @zacsweers 貢獻於 #3930）
- [IDE 外掛程式] 修正未解析的 Kotlin 型別（由 @aperfilyev 貢獻於 #3924）
- [IDE 外掛程式] 修正展開萬用字元意圖操作以支援限定詞（由 @aperfilyev 貢獻於 #3979）
- [IDE 外掛程式] 若缺少 java home 則使用可用的 JDK（由 @aperfilyev 貢獻於 #3925）
- [IDE 外掛程式] 修正套件名稱上的尋找用法（#4010）
- [IDE 外掛程式] 不要為無效元素顯示自動匯入（#4008）
- [IDE 外掛程式] 若缺少方言則不進行解析（#4009）
- [IDE 外掛程式] 在無效狀態下忽略編譯器的 IDE 執行（#4016）
- [IDE 外掛程式] 新增對 IntelliJ 2023.1 的支援（由 @madisp 貢獻於 #4037）
- [IDE 外掛程式] 在欄位重新命名時重新命名具名引數的使用情況（由 @aperfilyev 貢獻於 #4027）
- [IDE 外掛程式] 修正新增遷移快顯視窗（由 @aperfilyev 貢獻於 #4105）
- [IDE 外掛程式] 在遷移檔案中停用 SchemaNeedsMigrationInspection（由 @aperfilyev 貢獻於 #4106）
- [IDE 外掛程式] 產生遷移時使用 SQL 欄位名稱取代型別名稱（由 @aperfilyev 貢獻於 #4112）

## [2.0.0-alpha05] - 2023-01-20 {id="200-alpha05-2023-01-20"}
[2.0.0-alpha05]: https://github.com/sqldelight/sqldelight/releases/tag/2.0.0-alpha05

### 新增 {id="added_12"}
- [分頁] 多平台分頁擴充套件（由 @jeffdgr8 貢獻）
- [Runtime] 為 Listener 介面新增 fun 修飾詞。
- [SQLite 方言] 新增 SQLite 3.33 支援（UPDATE FROM）（由 @eygraber 貢獻）
- [PostgreSQL 方言] 在 PostgreSQL 中支援 UPDATE FROM（由 @eygraber 貢獻）

### 變更 {id="changed_12"}
- [RDBC 驅動程式] 公開連線（由 @hfhbd 貢獻）
- [Runtime] 將遷移回呼移至主要 `migrate` 函式中
- [Gradle 外掛程式] 對下游專案隱藏 Configurations
- [Gradle 外掛程式] 僅對 IntelliJ 進行 shade（由 @hfhbd 貢獻）
- [Gradle 外掛程式] 支援 Kotlin 1.8.0-Beta 並新增多版本 Kotlin 測試（由 @hfhbd 貢獻）

### 修正 {id="fixed_13"}
- [RDBC 驅動程式] 改用 javaObjectType（由 @hfhbd 貢獻）
- [RDBC 驅動程式] 修正 bindStatement 中的基底 null 值（由 @hfhbd 貢獻）
- [RDBC 驅動程式] 支援 R2DBC 1.0（由 @hfhbd 貢獻）
- [PostgreSQL 方言] Postgres：修正不帶型別參數的陣列（由 @hfhbd 貢獻）
- [IDE 外掛程式] 將 IntelliJ 版本提升至 221.6008.13（由 @hfhbd 貢獻）
- [編譯器] 從純檢視解析遞迴原始資料表（由 @hfhbd 貢獻）
- [編譯器] 使用來自資料表外鍵子句的 value class（由 @hfhbd 貢獻）
- [編譯器] 修正 SelectQueryGenerator 以支援不帶括號的繫結運算式（由 @bellatoris 貢獻）
- [編譯器] 修正使用交易時 `${name}Indexes` 變數重複產生的問題（由 @sachera 貢獻）

## [1.5.5] - 2023-01-20 {id="155-2023-01-20"}
[1.5.5]: https://github.com/sqldelight/sqldelight/releases/tag/1.5.5

此版本為 Kotlin 1.8 與 IntelliJ 2021+ 的相容性發佈版本，支援 JDK 17。

## [1.5.4] - 2022-10-06 {id="154-2022-10-06"}
[1.5.4]: https://github.com/sqldelight/sqldelight/releases/tag/1.5.4

此版本為 Kotlin 1.7.20 與 AGP 7.3.0 的相容性更新。

## [2.0.0-alpha04] - 2022-10-03 {id="200-alpha04-2022-10-03"}
[2.0.0-alpha04]: https://github.com/sqldelight/sqldelight/releases/tag/2.0.0-alpha04

### 重大變更 {id="breaking-changes"}

- Paging 3 擴充套件 API 已變更為僅允許計數使用 int 型別。
- 協同程式擴充套件現在必須傳入分派器（dispatcher），不再提供預設值。
- 方言與驅動程式類別為 final，請改用委派（delegation）。

### 新增 {id="added_13"}
- [HSQL 方言] Hsql：在 Insert 中支援為產生欄位（generated columns）使用 DEFAULT（由 @hfhbd 貢獻於 #3372）
- [PostgreSQL 方言] PostgreSQL：在 INSERT 中支援為產生欄位使用 DEFAULT（由 @hfhbd 貢獻於 #3373）
- [PostgreSQL 方言] 為 PostgreSQL 新增 NOW()（由 @hfhbd 貢獻於 #3403）
- [PostgreSQL 方言] PostgreSQL 新增 NOT 運算子（由 @hfhbd 貢獻於 #3504）
- [分頁] 允許將 CoroutineContext 傳入 *QueryPagingSource（#3384）
- [Gradle 外掛程式] 為方言新增更好的版本目錄支援（#3435）
- [原生驅動程式] 新增回呼以掛鉤 NativeSqliteDriver 的 DatabaseConfiguration 建立流程（由 @svenjacobs 貢獻於 #3512）

### 變更 {id="changed_13"}
- [分頁] 為以 KeyedQueryPagingSource 為基礎的 QueryPagingSource 函式新增預設分派器（#3385）
- [分頁] 讓 OffsetQueryPagingSource 僅適用於 Int（#3386）
- [非同步 Runtime] 將 await* 移至父類別 ExecutableQuery（由 @hfhbd 貢獻於 #3524）
- [協同程式擴充套件] 移除 Flow 擴充函式的預設參數（#3489）

### 修正 {id="fixed_14"}
- [Gradle 外掛程式] 更新至 Kotlin 1.7.20（由 @zacsweers 貢獻於 #3542）
- [R2DBC 驅動程式] 採用不一定會傳送值的 R2DBC 變更（由 @hfhbd 貢獻於 #3525）
- [HSQL 方言] 修正 Hsql 導致 SQLite VerifyMigrationTask 失敗的問題（由 @hfhbd 貢獻於 #3380）
- [Gradle 外掛程式] 將任務轉換為使用消極設定（lazy configuration）API（由 @3flex 貢獻）
- [Gradle 外掛程式] 避免 Kotlin 1.7.20 中的 NPE（由 @ZacSweers 貢獻於 #3398）
- [Gradle 外掛程式] 修正壓縮遷移任務的描述（#3449）
- [IDE 外掛程式] 修正較新 Kotlin 外掛程式中的 NoSuchFieldError（由 @madisp 貢獻於 #3422）
- [IDE 外掛程式] IDEA：UnusedQueryInspection - 修正 ArrayIndexOutOfBoundsException。（由 @vanniktech 貢獻於 #3427）
- [IDE 外掛程式] 對舊版 Kotlin 外掛程式參照使用反射
- [編譯器] 帶有擴充函式的自訂方言不會建立匯入（由 @hfhbd 貢獻於 #3338）
- [編譯器] 修正跳脫 CodeBlock.of("${CodeBlock.toString()}") 的問題（由 @hfhbd 貢獻於 #3340）
- [編譯器] 在遷移中等待非同步 execute 陳述式（#3352）
- [編譯器] 修正 AS（由 @hfhbd 貢獻於 #3370）
- [編譯器] `getObject` 方法支援自動填入實際型別。（由 @robxyy 貢獻於 #3401）
- [編譯器] 修正非同步分組 returning 陳述式的程式碼產生（#3411）
- [編譯器] 盡可能推論繫結參數的 Kotlin 型別，否則提供更清楚的錯誤訊息失敗退出（由 @hfhbd 貢獻於 #3413）
- [編譯器] 禁止 ABS("foo")（由 @hfhbd 貢獻於 #3430）
- [編譯器] 支援從其他參數推論 Kotlin 型別（由 @hfhbd 貢獻於 #3431）
- [編譯器] 一律建立資料庫實作（由 @hfhbd 貢獻於 #3540）
- [編譯器] 放寬 javaDoc 並將其一併加入至自訂對應函式（由 @hfhbd 貢獻於 #3554）
- [編譯器] 修正繫結中的 DEFAULT（由 @hfhbd 貢獻）
- [分頁] 修正 Paging 3（#3396）
- [分頁] 允許使用 Long 建構 OffsetQueryPagingSource（#3409）
- [分頁] 不要靜態替換 Dispatchers.Main（#3428）

## [2.0.0-alpha03] - 2022-06-17 {id="200-alpha03-2022-06-17"}
[2.0.0-alpha03]: https://github.com/sqldelight/sqldelight/releases/tag/2.0.0-alpha03

### 重大變更 {id="breaking-changes_1"}

- 方言現在如同實際的 Gradle 相依性一樣被參照。
```groovy
sqldelight {
  MyDatabase {
    dialect("app.cash.sqldelight:postgres-dialect:2.0.0-alpha03")
  }
}
```
- `AfterVersionWithDriver` 型別已被移除，改用現在一律包含驅動程式的 `AfterVersion`。
- `Schema` 型別不再是 `SqlDriver` 的子型別
- `PreparedStatement` API 現在使用以零為起始的索引（zero-based index）進行呼叫。

### 新增 {id="added_14"}
- [IDE 外掛程式] 新增對執行中資料庫執行 SQLite、MySQL 與 PostgreSQL 指令的支援（由 @aperfilyev 貢獻於 #2718）
- [IDE 外掛程式] 新增對 Android Studio 資料庫檢查器（DB inspector）的支援（由 @aperfilyev 貢獻於 #3107）
- [Runtime] 新增對非同步驅動程式的支援（由 @dellisd 貢獻於 #3168）
- [原生驅動程式] 支援新的 Kotlin/Native 記憶體模型（由 @kpgalligan 貢獻於 #3177）
- [JS 驅動程式] 為 SqlJs 背景工作程序新增驅動程式（由 @dellisd 貢獻於 #3203）
- [Gradle 外掛程式] 為 SQLDelight 任務公開類別路徑（classpath）
- [Gradle 外掛程式] 新增用於壓縮遷移的 Gradle 任務
- [Gradle 外掛程式] 新增旗標以在遷移檢查期間忽略結構描述定義
- [MySQL 方言] 在 MySQL 中支援 FOR SHARE 與 FOR UPDATE（#3098）
- [MySQL 方言] 支援 MySQL 索引提示（index hints）（#3099）
- [PostgreSQL 方言] 新增 date_trunc（由 @hfhbd 貢獻於 #3295）
- [JSON 擴充套件] 支援 JSON 資料表函式（#3090）

### 變更 {id="changed_14"}
- [Runtime] 移除不帶驅動程式的 AfterVersion 型別（#3091）
- [Runtime] 將 Schema 型別移至頂層
- [Runtime] 開放方言與解析器以支援第三方實作（由 @hfhbd 貢獻於 #3232）
- [編譯器] 在失敗報告中納入編譯所使用的方言（#3086）
- [編譯器] 跳過未使用的介面卡（由 @eygraber 貢獻於 #3162）
- [編譯器] 在 PrepareStatement 中使用以零為起始的索引（由 @hfhbd 貢獻於 #3269）
- [Gradle 外掛程式] 將方言改為正式的 Gradle 相依性，而非字串（#3085）
- [Gradle 外掛程式] Gradle 驗證任務：遺失資料庫檔案時拋出例外。（由 @vanniktech 貢獻於 #3126）

### 修正 {id="fixed_15"}
- [Gradle 外掛程式] Gradle 外掛程式的小幅清理與調整（由 @3flex 貢獻於 #3171）
- [Gradle 外掛程式] 產生目錄不要使用 AGP 字串
- [Gradle 外掛程式] 使用 AGP namespace 屬性（#3220）
- [Gradle 外掛程式] 不要將 kotlin-stdlib 作為 Gradle 外掛程式的執行時期相依性加入（由 @mbonnin 貢獻於 #3245）
- [Gradle 外掛程式] 簡化多平台設定（由 @mbonnin 貢獻於 #3246）
- [Gradle 外掛程式] 支援純 JS 專案（由 @hfhbd 貢獻於 #3310）
- [IDE 外掛程式] 為 Gradle 工具 API 使用 java home（#3078）
- [IDE 外掛程式] 在 IDE 外掛程式內部的正確 classLoader 上載入 JDBC 驅動程式（#3080）
- [IDE 外掛程式] 在使元素失效前將檔案元素標記為 null，以避免在現有 PSI 變更期間發生錯誤（#3082）
- [IDE 外掛程式] 在 ALTER TABLE 陳述式中尋找新資料表名稱的用法時不要當機（#3106）
- [IDE 外掛程式] 最佳化檢查器，使其在遇到預期的例外型別時無訊息失敗（#3121）
- [IDE 外掛程式] 刪除本應為產生目錄的檔案（#3198）
- [IDE 外掛程式] 修正不安全運算子呼叫
- [編譯器] 確保帶有 RETURNING 陳述式的更新與刪除會執行查詢。（#3084）
- [編譯器] 在複合查詢選取中正確推論引數型別（#3096）
- [編譯器] 通用資料表不會產生資料類別，因此不要回傳它們（#3097）
- [編譯器] 更快速地尋找頂層遷移檔案（#3108）
- [編譯器] 在管道運算子上正確繼承可 null 性
- [編譯器] 支援 iif ANSI SQL 函式
- [編譯器] 不要產生空的查詢檔案（由 @hfhbd 貢獻於 #3300）
- [編譯器] 修正僅有問號的介面卡問題（由 @hfhbd 貢獻於 #3314）
- [PostgreSQL 方言] Postgres 主鍵欄位一律為非 null（#3092）
- [PostgreSQL 方言] 修正多個資料表中使用相同名稱複製的問題（由 @hfhbd 貢獻於 #3297）
- [SQLite 3.35 方言] 僅在從修改後的資料表中刪除已建立索引的欄位時顯示錯誤（由 @eygraber 貢獻於 #3158）

## [2.0.0-alpha02] - 2022-04-13 {id="200-alpha02-2022-04-13"}
[2.0.0-alpha02]: https://github.com/sqldelight/sqldelight/releases/tag/2.0.0-alpha02

### 重大變更 {id="breaking-changes_2"}

- 您需要將所有出現的 `app.cash.sqldelight.runtime.rx` 替換為 `app.cash.sqldelight.rx2`

### 新增 {id="added_15"}
- [編譯器] 支援在分組陳述式結尾進行 returning
- [編譯器] 透過方言模組支援編譯器擴充套件，並新增 SQLite JSON 擴充套件（#1379, #2087）
- [編譯器] 支援回傳值的 PRAGMA 陳述式（#1106）
- [編譯器] 支援為標記的欄位產生值型別
- [編譯器] 新增對開放式並行控制鎖定與驗證的支援（#1952）
- [編譯器] 支援多重更新陳述式
- [PostgreSQL] 支援 Postgres returning 陳述式
- [PostgreSQL] 支援 Postgres 日期型別
- [PostgreSQL] 支援 PG intervals
- [PostgreSQL] 支援 PG 布林值並修正 alter table 上的插入問題
- [PostgreSQL] 支援 Postgres 中的選用 limit
- [PostgreSQL] 支援 PG BYTEA 型別
- [PostgreSQL] 為 Postgres serials 新增測試
- [PostgreSQL] 支援 for update Postgres 語法
- [PostgreSQL] 支援 PostgreSQL 陣列型別
- [PostgreSQL] 在 PG 中正確儲存／擷取 UUID 型別
- [PostgreSQL] 支援 PostgreSQL NUMERIC 型別（#1882）
- [PostgreSQL] 支援在通用資料表運算式內部回傳查詢（#2471）
- [PostgreSQL] 支援 JSON 特定運算子
- [PostgreSQL] 新增 Postgres Copy（由 @hfhbd 貢獻）
- [MySQL] 支援 MySQL Replace
- [MySQL] 支援 NUMERIC/BigDecimal MySQL 型別（#2051）
- [MySQL] 支援 MySQL truncate 陳述式
- [MySQL] 在 MySQL 中支援 JSON 特定運算子（由 @eygraber 貢獻）
- [MySQL] 支援 MySQL INTERVAL（由 @eygraber 貢獻於 #2969）
- [HSQL] 新增 HSQL 視窗功能
- [SQLite] 不要在 WHERE 中替換可 null 參數的相等性檢查（由 @eygraber 貢獻於 #1490）
- [SQLite] 支援 SQLite 3.35 returning 陳述式（由 @eygraber 貢獻於 #1490）
- [SQLite] 支援 GENERATED 子句
- [SQLite] 新增對 SQLite 3.38 方言的支援（由 @eygraber 貢獻）

### 變更 {id="changed_15"}
- [編譯器] 稍微精簡產生的程式碼
- [編譯器] 禁止在分組陳述式中使用資料表參數（#1822）
- [編譯器] 將分組查詢置於交易內部（#2785）
- [Runtime] 從驅動程式的 execute 方法回傳更新的列數
- [Runtime] 將 SqlCursor 限制在存取連線的關鍵區段內。（由 @andersio 貢獻於 #2123）
- [Gradle 外掛程式] 比較遷移的結構描述定義（#841）
- [PostgreSQL] PG 禁止使用雙引號
- [MySQL] 在 MySQL 中使用 == 時報錯（#2673）

### 修正 {id="fixed_16"}
- [編譯器] 來自不同資料表的相同介面卡型別在 2.0 alpha 中導致編譯錯誤
- [編譯器] 編譯 upsert 陳述式時的問題（#2791）
- [編譯器] 若有多個符合項，查詢結果應使用 select 中的資料表（#1874, #2313）
- [編譯器] 支援更新具有 INSTEAD OF 觸發器的檢視（#1018）
- [編譯器] 支援函式名稱中使用 from 與 for
- [編譯器] 允許函式運算式中使用 SEPARATOR 關鍵字
- [編譯器] 無法在 ORDER BY 中存取具別名資料表的 ROWID
- [編譯器] MySQL 的 HAVING 子句中無法辨識具別名的欄位名稱
- [編譯器] 錯誤的「Multiple columns found」錯誤
- [編譯器] 無法設定 PRAGMA locking_mode = EXCLUSIVE;
- [PostgreSQL] PostgreSQL 重新命名欄位
- [MySQL] 無法辨識 UNIX_TIMESTAMP、TO_SECONDS、JSON_ARRAYAGG 等 MySQL 函式
- [SQLite] 修正 SQLite 視窗功能
- [IDE 外掛程式] 在空進度指示器中執行跳轉處理常式（#2990）
- [IDE 外掛程式] 確保未設定專案時不執行醒目提示造訪程式（highlight visitor）（#2981, #2976）
- [IDE 外掛程式] 確保在 IDE 中傳遞產生的程式碼也會更新（#1837）
- [IDE 外掛程式] 更新方言時使索引失效

## [2.0.0-alpha01] - 2022-03-31 {id="200-alpha01-2022-03-31"}
[2.0.0-alpha01]: https://github.com/sqldelight/sqldelight/releases/tag/2.0.0-alpha01

這是 2.0 的第一個 Alpha 版本，包含一些重大變更。我們預期後續還會有更多 ABI 重大變更，因此請勿發布相依於此版本的程式庫（應用程式則不受影響）。

### 重大變更 {id="breaking-changes_3"}

- 首先，您需要將所有出現的 `com.squareup.sqldelight` 替換為 `app.cash.sqldelight`
- 其次，您需要將所有出現的 `app.cash.sqldelight.android` 替換為 `app.cash.sqldelight.driver.android`
- 第三，您需要將所有出現的 `app.cash.sqldelight.sqlite.driver` 替換為 `app.cash.sqldelight.driver.jdbc.sqlite`
- 第四，您需要將所有出現的 `app.cash.sqldelight.drivers.native` 替換為 `app.cash.sqldelight.driver.native`
- IDE 外掛程式必須更新至 2.X 版本，可在 [alpha 或 EAP 頻道](https://plugins.jetbrains.com/plugin/8191-sqldelight/versions/alpha)中找到
- 方言現在是在 Gradle 中指定的相依性：

```gradle
sqldelight {
  MyDatabase {
    packageName = "com.example"
    dialect = "app.cash.sqldelight:mysql-dialect:2.0.0-alpha01"
  }
}
```

目前支援的方言有 `mysql-dialect`、`postgresql-dialect`、`hsql-dialect`、`sqlite-3-18-dialect`、`sqlite-3-24-dialect`、`sqlite-3-25-dialect`、`sqlite-3-30-dialect` 與 `sqlite-3-35-dialect`

- 基本型別現在必須明確匯入（例如 `INTEGER AS Boolean` 必須 `import kotlin.Boolean`），先前支援的某些型別現在需要介面卡。`app.cash.sqldelight:primitive-adapters:2.0.0-alpha01` 中提供了大多數轉換的基本介面卡（例如用於 `Integer AS kotlin.Int` 的 `IntColumnAdapter`）。

### 新增 {id="added_16"}
- [IDE 外掛程式] 基礎建議遷移（由 @aperfilyev 貢獻）
- [IDE 外掛程式] 新增匯入提示操作（由 @aperfilyev 貢獻）
- [IDE 外掛程式] 新增 Kotlin 類別補全（由 @aperfilyev 貢獻）
- [Gradle 外掛程式] 為 Gradle 型別安全專案存取器新增捷徑（由 @hfhbd 貢獻）
- [編譯器] 根據方言自訂程式碼產生（由 @MariusVolkhart 貢獻）
- [JDBC 驅動程式] 為 JdbcDriver 新增通用型別（由 @MariusVolkhart 貢獻）
- [SQLite] 新增對 SQLite 3.35 的支援（由 @eygraber 貢獻）
- [SQLite] 新增對 ALTER TABLE DROP COLUMN 的支援（由 @eygraber 貢獻）
- [SQLite] 新增對 SQLite 3.30 方言的支援（由 @eygraber 貢獻）
- [SQLite] 在 SQLite 中支援 NULLS FIRST/LAST（由 @eygraber 貢獻）
- [HSQL] 為 HSQL 新增 generated 子句支援（由 @MariusVolkhart 貢獻）
- [HSQL] 在 HSQL 中新增對具名參數的支援（由 @MariusVolkhart 貢獻）
- [HSQL] 自訂 HSQL 插入查詢（由 @MariusVolkhart 貢獻）

### 變更 {id="changed_16"}
- [全部] 套件名稱已從 com.squareup.sqldelight 變更為 app.cash.sqldelight。
- [Runtime] 將各方言移入獨立隔離的 Gradle 模組中
- [Runtime] 切換為由驅動程式實作的查詢通知。
- [Runtime] 將預設欄位介面卡提取至獨立模組（#2056, #2060）
- [編譯器] 讓模組產生查詢實作，而非在每個模組中重複執行
- [編譯器] 移除所產生資料類別的自訂 toString 產生。（由 @PaulWoitaschek 貢獻）
- [JS 驅動程式] 從 sqljs-driver 中移除 sql.js 相依性（由 @dellisd 貢獻）
- [分頁] 移除 Android Paging 2 擴充套件
- [IDE 外掛程式] 在 SQLDelight 同步時新增編輯器橫幅橫條（#2511）
- [IDE 外掛程式] 最低支援的 IntelliJ 版本為 2021.1

### 修正 {id="fixed_17"}
- [Runtime] 扁平化接聽程式清單以減少記憶體配置與指標追蹤。（由 @andersio 貢獻）
- [IDE 外掛程式] 修正錯誤訊息以允許跳轉至錯誤處（由 @hfhbd 貢獻）
- [IDE 外掛程式] 新增遺漏的檢查描述（由 @aperfilyev 貢獻於 #2768）
- [IDE 外掛程式] 修正 GotoDeclarationHandler 中的例外（由 @aperfilyev 貢獻於 #2531, #2688, #2804）
- [IDE 外掛程式] 醒目提示 import 關鍵字（由 @aperfilyev 貢獻）
- [IDE 外掛程式] 修正未解析的 Kotlin 型別（由 @aperfilyev 貢獻於 #1678）
- [IDE 外掛程式] 修正未解析套件的醒目提示（由 @aperfilyev 貢獻於 #2543）
- [IDE 外掛程式] 若專案索引尚未初始化，則不嘗試檢查不相符的欄位
- [IDE 外掛程式] 直到 Gradle 同步完成後才初始化檔案索引
- [IDE 外掛程式] 若 Gradle 同步開始，則取消 SQLDelight 匯入
- [IDE 外掛程式] 在執行復原操作的執行緒之外重新產生資料庫
- [IDE 外掛程式] 若參照無法解析，則使用空白 Java 型別
- [IDE 外掛程式] 在檔案剖析期間正確移出主執行緒，且僅在寫入時切回
- [IDE 外掛程式] 改善與較舊 IntelliJ 版本的相容性（由 @3flex 貢獻）
- [IDE 外掛程式] 使用更快速的註解 API
- [Gradle 外掛程式] 新增 runtime 時明確支援 JS/Android 外掛程式（由 @ZacSweers 貢獻）
- [Gradle 外掛程式] 註冊遷移輸出任務，而不從遷移推導結構描述（由 @kevincianfarini 貢獻於 #2744）
- [Gradle 外掛程式] 若遷移任務當機，印出其執行時當機的檔案
- [Gradle 外掛程式] 產生程式碼時對檔案排序以確保等冪輸出（由 @ZacSweers 貢獻）
- [編譯器] 使用更快的 API 逐一查看檔案，不遍歷整個 PSI 圖
- [編譯器] 為 select 函式參數新增關鍵字重整（mangling）（由 @aperfilyev 貢獻於 #2759）
- [編譯器] 修正遷移介面卡的 packageName（由 @hfhbd 貢獻）
- [編譯器] 在屬性上發出註解，而非在型別上（由 @aperfilyev 貢獻於 #2798）
- [編譯器] 將引數傳遞給 Query 子型別之前進行排序（由 @aperfilyev 貢獻於 #2379）

## [1.5.3] - 2021-11-23 {id="153-2021-11-23"}
[1.5.3]: https://github.com/sqldelight/sqldelight/releases/tag/1.5.3

### 新增 {id="added_17"}
- [JDBC 驅動程式] 開放 JdbcDriver 以供第三方驅動程式實作（由 @hfhbd 貢獻於 #2672）
- [MySQL 方言] 為時間增量新增遺漏的函式（由 @sdoward 貢獻於 #2671）
- [協同程式擴充套件] 為 coroutines-extensions 新增 M1 目標（由 @PhilipDukhov 貢獻）

### 變更 {id="changed_17"}
- [Paging3 擴充套件] 以 JAR 取代 AAR 發行 sqldelight-android-paging3（由 @julioromano 貢獻於 #2634）
- 同時為軟關鍵字的屬性名稱現在將帶有底線後綴。例如 `value` 將公開為 `value_`

### 修正 {id="fixed_18"}
- [編譯器] 不要為重複的陣列參數提取變數（由 @aperfilyev 貢獻）
- [Gradle 外掛程式] 新增 kotlin.mpp.enableCompatibilityMetadataVariant。（由 @martinbonnin 貢獻於 #2628）
- [IDE 外掛程式] 尋找用法處理需要讀取操作（read action）

## [1.5.2] - 2021-10-12 {id="152-2021-10-12"}
[1.5.2]: https://github.com/sqldelight/sqldelight/releases/tag/1.5.2

### 新增 {id="added_18"}
- [Gradle 外掛程式] HMPP 支援（由 @martinbonnin 貢獻於 #2548）
- [IDE 外掛程式] 新增 NULL 比較檢查（由 @aperfilyev 貢獻）
- [IDE 外掛程式] 新增檢查抑制器（由 @aperfilyev 貢獻於 #2519）
- [IDE 外掛程式] 具名參數與位置參數混合檢查（由 @aperfilyev 貢獻）
- [SQLite 驅動程式] 新增 mingwX86 目標。（由 @enginegl 貢獻於 #2558）
- [SQLite 驅動程式] 新增 M1 目標
- [SQLite 驅動程式] 新增 linuxX64 支援（由 @chippmann 貢獻於 #2456）
- [MySQL 方言] 為 MySQL 新增 ROW_COUNT 函式（#2523）
- [PostgreSQL 方言] Postgres rename、drop column（由 @pabl0rg 貢獻）
- [PostgreSQL 方言] PostgreSQL 語法無法辨識 CITEXT
- [PostgreSQL 方言] 納入 TIMESTAMP WITH TIME ZONE 與 TIMESTAMPTZ
- [PostgreSQL 方言] 為 PostgreSQL GENERATED 欄位新增語法
- [Runtime] 提供 SqlDriver 作為 AfterVersion 的參數（由 @ahmedre 貢獻於 #2534, 2614）

### 變更 {id="changed_18"}
- [Gradle 外掛程式] 明確要求 Gradle 7.0（由 @martinbonnin 貢獻於 #2572）
- [Gradle 外掛程式] 讓 VerifyMigrationTask 支援 Gradle 的最新狀態（up-to-date）檢查（由 @3flex 貢獻於 #2533）
- [IDE 外掛程式] 當將可 null 型別與不可 null 型別進行 JOIN 時，不發出「Join compares two columns of different types」警告（由 @pchmielowski 貢獻於 #2550）
- [IDE 外掛程式] 澄清欄位型別中小寫 'as' 的錯誤提示（由 @aperfilyev 貢獻）

### 修正 {id="fixed_19"}
- [IDE 外掛程式] 若專案已處置，則不在新方言下重新剖析（#2609）
- [IDE 外掛程式] 若關聯的虛擬檔案為 null，則模組為 null（#2607）
- [IDE 外掛程式] 避免在未使用查詢檢查期間當機（#2610）
- [IDE 外掛程式] 在寫入操作內部執行資料庫同步寫入（#2605）
- [IDE 外掛程式] 讓 IDE 排程 SQLDelight 同步作業
- [IDE 外掛程式] 修正 JavaTypeMixin 中的 NPE（由 @aperfilyev 貢獻於 #2603）
- [IDE 外掛程式] 修正 MismatchJoinColumnInspection 中的 IndexOutOfBoundsException（由 @aperfilyev 貢獻於 #2602）
- [IDE 外掛程式] 為 UnusedColumnInspection 新增描述（由 @aperfilyev 貢獻於 #2600）
- [IDE 外掛程式] 將 PsiElement.generatedVirtualFiles 包裝至讀取操作中（由 @aperfilyev 貢獻於 #2599）
- [IDE 外掛程式] 移除不必要的非 null 轉換（#2596）
- [IDE 外掛程式] 正確處理尋找用法的 null 值（#2595）
- [IDE 外掛程式] 修正 Android 產生檔案的 IDE 自動補全（由 @martinbonnin 貢獻於 #2573）
- [IDE 外掛程式] 修正 SqlDelightGotoDeclarationHandler 中的 NPE（由 @aperfilyev 貢獻）
- [IDE 外掛程式] 在 insert 陳述式內部的引數中重整 Kotlin 關鍵字（由 @aperfilyev 貢獻於 #2433）
- [IDE 外掛程式] 修正 SqlDelightFoldingBuilder 中的 NPE（由 @aperfilyev 貢獻於 #2382）
- [IDE 外掛程式] 在 CopyPasteProcessor 中擷取 ClassCastException（由 @aperfilyev 貢獻於 #2369）
- [IDE 外掛程式] 修正 update 即時範本（由 @IliasRedissi 貢獻）
- [IDE 外掛程式] 為意圖操作新增描述（由 @aperfilyev 貢獻於 #2489）
- [IDE 外掛程式] 修正找不到資料表時 CreateTriggerMixin 中的例外（由 @aperfilyev 貢獻）
- [編譯器] 對資料表建立陳述式進行拓撲排序
- [編譯器] 停止在目錄上叫用 `forDatabaseFiles` 回呼（#2532）
- [Gradle 外掛程式] 將 generateDatabaseInterface 任務相依性傳遞給潛在取用者（由 @martinbonnin 貢獻於 #2518）

## [1.5.1] - 2021-07-16 {id="151-2021-07-16"}
[1.5.1]: https://github.com/sqldelight/sqldelight/releases/tag/1.5.1

### 新增 {id="added_19"}
- [PostgreSQL 方言] PostgreSQL JSONB 與 ON Conflict Do Nothing（由 @satook 貢獻）
- [PostgreSQL 方言] 新增對 PostgreSQL ON CONFLICT (column, ...) DO UPDATE 的支援（由 @satook 貢獻）
- [MySQL 方言] 支援 MySQL 產生欄位（由 @JGulbronson 貢獻）
- [原生驅動程式] 新增 watchosX64 支援
- [IDE 外掛程式] 新增參數型別與註解（由 @aperfilyev 貢獻）
- [IDE 外掛程式] 新增產生「select all」查詢的操作（由 @aperfilyev 貢獻）
- [IDE 外掛程式] 在自動補全中顯示欄位型別（由 @aperfilyev 貢獻）
- [IDE 外掛程式] 為自動補全新增圖示（由 @aperfilyev 貢獻）
- [IDE 外掛程式] 新增產生「select by primary key」查詢的操作（由 @aperfilyev 貢獻）
- [IDE 外掛程式] 新增產生「insert into」查詢的操作（由 @aperfilyev 貢獻）
- [IDE 外掛程式] 為欄位名稱、陳述式識別符號、函式名稱新增醒目提示（由 @aperfilyev 貢獻）
- [IDE 外掛程式] 新增其餘查詢產生操作（由 @aperfilyev 貢獻於 #489）
- [IDE 外掛程式] 顯示來自 insert-stmt 的參數提示（由 @aperfilyev 貢獻）
- [IDE 外掛程式] 資料表別名意圖操作（由 @aperfilyev 貢獻）
- [IDE 外掛程式] 限定欄位名稱意圖操作（由 @aperfilyev 貢獻）
- [IDE 外掛程式] Kotlin 屬性的跳轉至宣告（由 @aperfilyev 貢獻）

### 變更 {id="changed_19"}
- [原生驅動程式] 透過在可能情況下避免凍結（freezing）與可共享資料結構，改善原生交易效能（由 @andersio 貢獻）
- [Paging 3] 將 Paging3 版本提升至 3.0.0 穩定版
- [JS 驅動程式] 升級 sql.js 至 1.5.0

### 修正 {id="fixed_20"}
- [JDBC SQLite 驅動程式] 清除 ThreadLocal 之前在連線上呼叫 close()（由 @hannesstruss 貢獻於 #2444）
- [RX 擴充套件] 修正訂閱／處置競態洩漏問題（由 @pyricau 貢獻於 #2403）
- [協同程式擴充套件] 確保在通知之前先註冊查詢接聽程式
- [編譯器] 對 notifyQueries 排序以產出一致的 Kotlin 輸出檔案（由 @thomascjy 貢獻）
- [編譯器] 不要使用 @JvmField 註解 select 查詢類別屬性（由 @eygraber 貢獻）
- [IDE 外掛程式] 修正匯入最佳化器（由 @aperfilyev 貢獻於 #2350）
- [IDE 外掛程式] 修正未使用欄位檢查（由 @aperfilyev 貢獻）
- [IDE 外掛程式] 為匯入檢查與類別註解器新增巢狀類別支援（由 @aperfilyev 貢獻）
- [IDE 外掛程式] 修正 CopyPasteProcessor 中的 NPE（由 @aperfilyev 貢獻於 #2363）
- [IDE 外掛程式] 修正 InlayParameterHintsProvider 中的當機問題（由 @aperfilyev 貢獻於 #2359）
- [IDE 外掛程式] 修正複製貼上任何文字至 create table 陳述式時插入空白行讀取的問題（由 @aperfilyev 貢獻於 #2431）

## [1.5.0] - 2021-04-23 {id="150-2021-04-23"}
[1.5.0]: https://github.com/sqldelight/sqldelight/releases/tag/1.5.0

### Added {id="added_20"}
- [SQLite Javascript Driver] 啟用 sqljs-driver 發佈（#1667 由 @dellisd 貢獻）
- [Paging3 Extension] Android Paging 3 程式庫的擴充套件（#1786 由 @kevincianfarini 貢獻）
- [MySQL Dialect] 新增對 MySQL 的 ON DUPLICATE KEY UPDATE 衝突解決的支援。（由 @rharter 貢獻）
- [SQLite Dialect] 為 SQLite offsets() 新增編譯器支援（由 @qjroberts 貢獻）
- [IDE Plugin] 為未知的型別新增匯入快速修正（#683 由 @aperfilyev 貢獻）
- [IDE Plugin] 新增未使用的匯入檢查（#1161 由 @aperfilyev 貢獻）
- [IDE Plugin] 新增未使用的查詢檢查（由 @aperfilyev 貢獻）
- [IDE Plugin] 新增未使用的欄位檢查（#569 由 @aperfilyev 貢獻）
- [IDE Plugin] 在複製/貼上時自動帶入匯入項目（#684 由 @aperfilyev 貢獻）
- [IDE Plugin] 當 Gradle/IntelliJ 外掛程式版本之間不相容時彈出提示氣球
- [IDE Plugin] Insert Into ... VALUES(?) 參數提示（#506 由 @aperfilyev 貢獻）
- [IDE Plugin] 內嵌參數提示（由 @aperfilyev 貢獻）
- [Runtime] 在 Runtime 中包含用於執行帶有回呼的遷移的 API（#1844）

### Changed {id="changed_20"}
- [Compiler] 智慧轉換（Smart cast）"IS NOT NULL" 查詢（#867）
- [Compiler] 防範在執行時期會失敗的關鍵字（#1471、#1629）
- [Gradle Plugin] 將 Gradle 外掛程式的大小從 60 MB 縮減至 13 MB。
- [Gradle Plugin] 正確支援 Android variants，並移除對 KMM 特定目標 SQL 的支援（#1039）
- [Gradle Plugin] 根據 minsdk 選取最低 SQLite 版本（#1684）
- [Native Driver] Native 驅動程式連線池與效能更新

### Fixed {id="fixed_21"}
- [Compiler] Lambda 前的 NBSP（由 @oldergod 貢獻）
- [Compiler] 修復產生的 bind* 與 cursor.get* 陳述式中不相容的型別
- [Compiler] SQL 子句應保留改編後的型別（#2067）
- [Compiler] 僅有 NULL 關鍵字的欄位應為可 null（#2067）
- [Compiler] 不要產生帶有型別註解的 mapper Lambda（#1957）
- [Compiler] 如果自訂查詢發生衝突，請使用檔案名稱作為額外的套件後綴（#1057、#1278）
- [Compiler] 確保外鍵串聯會觸發查詢監聽器發出通知（#1325、#1485）
- [Compiler] 如果對兩個相同型別進行 union 操作，則傳回資料表型別（#1342）
- [Compiler] 確保傳入 ifnull 與 coalesce 的參數可以為可 null（#1263）
- [Compiler] 正確對運算式套用查詢強制的可 null 性
- [MySQL Dialect] 支援 MySQL if 陳述式
- [PostgreSQL Dialect] 在 PostgreSQL 中將 NUMERIC 與 DECIMAL 作為 Double 檢索（#2118）
- [SQLite Dialect] UPSERT 通知應將 BEFORE/AFTER UPDATE 觸發器納入考量。（#2198 由 @andersio 貢獻）
- [SQLite Driver] 在 SqliteDriver 中為執行緒使用多個連線，除非我們處於記憶體模式（#1832）
- [JDBC Driver] JDBC Driver 預設 autoCommit 為 true（#2041）
- [JDBC Driver] 確保在發生例外狀況時關閉連線（#2306）
- [IDE Plugin] 修復由於路徑分隔符號錯誤導致 Windows 上的 GoToDeclaration/FindUsages 損壞的問題（#2054 由 @angusholder 貢獻）
- [IDE Plugin] 忽略 Gradle 錯誤，而不是在 IDE 中當機。
- [IDE Plugin] 如果 sqldelight 檔案被移動到非 sqldelight 模組，則不要嘗試產生程式碼
- [IDE Plugin] 忽略 IDE 中的程式碼產生錯誤
- [IDE Plugin] 確保不會嘗試進行負數子字串擷取（#2068）
- [IDE Plugin] 同時確保在執行 Gradle 操作之前專案未被處置（#2155）
- [IDE Plugin] 對可 null 型別的算術運算也應為可 null（#1853）
- [IDE Plugin] 讓「展開 * 意圖」可與額外的投影搭配運作（#2173 由 @aperfilyev 貢獻）
- [IDE Plugin] 如果在 GoTo 期間 Kotlin 解析失敗，請勿嘗試跳轉至 sqldelight 檔案
- [IDE Plugin] 如果 IntelliJ 在 sqldelight 建立索引時遇到例外狀況，請勿當機
- [IDE Plugin] 處理在 IDE 中產生程式碼前偵測錯誤時發生的例外狀況
- [IDE Plugin] 讓 IDE 外掛程式與 Dynamic Plugins 相容（#1536）
- [Gradle Plugin] 使用 WorkerApi 產生資料庫時的競爭條件（#2062 由 @stephanenicolas 貢獻）
- [Gradle Plugin] classLoaderIsolation 阻止了自訂 JDBC 的使用（#2048 由 @benasher44 貢獻）
- [Gradle Plugin] 改善缺少 packageName 的錯誤訊息（由 @vanniktech 貢獻）
- [Gradle Plugin] SQLDelight 將 IntelliJ 相依性洩漏到 buildscript 類別路徑中（#1998）
- [Gradle Plugin] 修復 Gradle 建置快取（#2075）
- [Gradle Plugin] 在 Gradle 外掛程式中不相依於 kotlin-native-utils（由 @ilmat192 貢獻）
- [Gradle Plugin] 如果只有遷移檔案，也寫入資料庫（#2094）
- [Gradle Plugin] 確保菱形相依性在最終編譯單元中僅被擷取一次（#1455）

另外特別感謝 @3flex，他在這個版本中做了大量工作來改進 SQLDelight 的基礎結構。

## [1.4.4] - 2020-10-08 {id="144-2020-10-08"}
[1.4.4]: https://github.com/sqldelight/sqldelight/releases/tag/1.4.4

### Added {id="added_21"}
- [PostgreSQL Dialect] 支援 WITH 中的資料修改陳述式
- [PostgreSQL Dialect] 支援 substring 函式
- [Gradle Plugin] 新增 verifyMigrations 旗標，用於在 SQLDelight 編譯期間驗證遷移（#1872）

### Changed {id="changed_21"}
- [Compiler] 在非 SQLite 方言中將 SQLite 特定的函式標記為未知
- [Gradle Plugin] 當套用了 sqldelight 外掛程式但未設定任何資料庫時發出警告（#1421）

### Fixed {id="fixed_22"}
- [Compiler] 在 ORDER BY 子句中繫結欄位名稱時回報錯誤（#1187 由 @eygraber 貢獻）
- [Compiler] 產生資料庫介面時出現登錄檔警告（#1792）
- [Compiler] case 陳述式的型別推論不正確（#1811）
- [Compiler] 為沒有版本的遷移檔案提供更好的錯誤訊息（#2006）
- [Compiler] 某些資料庫型別 ColumnAdapter 所需封送的資料庫型別不正確（#2012）
- [Compiler] CAST 的可 null 性（#1261）
- [Compiler] 查詢包裝函式中出現大量名稱遮蔽警告（#1946 由 @eygraber 貢獻）
- [Compiler] 產生的程式碼使用了完整的限定名稱（#1939）
- [IDE Plugin] 從 Gradle 同步觸發 sqldelight 程式碼產生
- [IDE Plugin] 變更 .sq 檔案時外掛程式不會重新產生資料庫介面（#1945）
- [IDE Plugin] 將檔案移動到新套件時發生的問題（#444）
- [IDE Plugin] 如果游標無處可移，則不執行任何操作而不是當機（#1994）
- [IDE Plugin] 對於 Gradle 專案之外的檔案使用空套件名稱（#1973）
- [IDE Plugin] 針對無效型別適度失敗（#1943）
- [IDE Plugin] 遇到未知運算式時擲出更明確的錯誤訊息（#1958）
- [Gradle Plugin] SQLDelight 將 IntelliJ 相依性洩漏到 buildscript 類別路徑中（#1998）
- [Gradle Plugin] 在 *.sq 檔案中新增方法文件時出現 "JavadocIntegrationKt not found" 編譯錯誤（#1982）
- [Gradle Plugin] SqlDeslight Gradle 外掛程式不支援組態快取 (CoCa)。（#1947 由 @stephanenicolas 貢獻）
- [SQLite JDBC Driver] SQLException：資料庫處於自動認可模式（#1832）
- [Coroutines Extension] 修復 coroutines-extensions 的 IR 後端（#1918 由 @dellisd 貢獻）

## [1.4.3] - 2020-09-04 {id="143-2020-09-04"}
[1.4.3]: https://github.com/sqldelight/sqldelight/releases/tag/1.4.3

### Added {id="added_22"}
- [MySQL Dialect] 新增對 MySQL last_insert_id 函式的支援（由 @lawkai 貢獻）
- [PostgreSQL Dialect] 支援 SERIAL 資料型別（由 @veyndan 與 @felipecsl 貢獻）
- [PostgreSQL Dialect] 支援 PostgreSQL RETURNING（由 @veyndan 貢獻）

### Fixed {id="fixed_23"}
- [MySQL Dialect] 將 MySQL AUTO_INCREMENT 視為具有預設值（#1823）
- [Compiler] 修復 Upsert 陳述式編譯器錯誤（#1809 由 @eygraber 貢獻）
- [Compiler] 修復產生無效 Kotlin 程式碼的問題（#1925 由 @eygraber 貢獻）
- [Compiler] 針對未知的函式提供更好的錯誤訊息（#1843）
- [Compiler] 將 instr 的第二個參數型別公開為字串
- [IDE Plugin] 修復 IDE 外掛程式的守護程序膨脹與 UI 執行緒停頓問題（#1916）
- [IDE Plugin] 處理模組為 null 的情況（#1902）
- [IDE Plugin] 在未設定的 sq 檔案中為套件名稱傳回空字串（#1920）
- [IDE Plugin] 修復分組陳述式並為其新增整合測試（#1820）
- [IDE Plugin] 使用內建的 ModuleUtil 尋找元素的模組（#1854）
- [IDE Plugin] 僅將有效元素新增至查詢（#1909）
- [IDE Plugin] 父項可以為 null（#1857）

## [1.4.2] - 2020-08-27 {id="142-2020-08-27"}
[1.4.2]: https://github.com/sqldelight/sqldelight/releases/tag/1.4.2

### Added {id="added_23"}
- [Runtime] 支援新的 JS IR 後端
- [Gradle Plugin] 新增 generateSqlDelightInterface Gradle 任務。（由 @vanniktech 貢獻）
- [Gradle Plugin] 新增 verifySqlDelightMigration Gradle 任務。（由 @vanniktech 貢獻）

### Fixed {id="fixed_24"}
- [IDE Plugin] 使用 Gradle tooling API 來促進 IDE 與 Gradle 之間的資料共享
- [IDE Plugin] 架構推導預設為 false
- [IDE Plugin] 正確檢索 commonMain 原始碼集
- [MySQL Dialect] 在 mySqlFunctionType() 中新增 minute（由 @maaxgr 貢獻）

## [1.4.1] - 2020-08-21 {id="141-2020-08-21"}
[1.4.1]: https://github.com/sqldelight/sqldelight/releases/tag/1.4.1

### Added {id="added_24"}
- [Runtime] 支援 Kotlin 1.4.0（#1859）

### Changed {id="changed_22"}
- [Gradle Plugin] 將 AGP 相依性設為 compileOnly（#1362）

### Fixed {id="fixed_25"}
- [Compiler] 為欄位定義規則及資料表介面產生器新增選用的 Javadoc（#1224 由 @endanke 貢獻）
- [SQLite Dialect] 新增對 SQLite FTS5 輔助函式 highlight、snippet 與 bm25 的支援（由 @drampelt 貢獻）
- [MySQL Dialect] 支援 MySQL bit 資料型別
- [MySQL Dialect] 支援 MySQL 二進位常值
- [PostgreSQL Dialect] 從 sql-psi 公開 SERIAL（由 @veyndan 貢獻）
- [PostgreSQL Dialect] 新增 BOOLEAN 資料型別（由 @veyndan 貢獻）
- [PostgreSQL Dialect] 新增 NULL 欄位條件約束（由 @veyndan 貢獻）
- [HSQL Dialect] 為 HSQL 新增 `AUTO_INCREMENT` 支援（由 @rharter 貢獻）

## [1.4.0] - 2020-06-22 {id="140-2020-06-22"}
[1.4.0]: https://github.com/sqldelight/sqldelight/releases/tag/1.4.0

### Added {id="added_25"}
- [MySQL Dialect] MySQL 支援（由 @JGulbronson 與 @veyndan 貢獻）
- [PostgreSQL Dialect] 實驗性 PostgreSQL 支援（由 @veyndan 貢獻）
- [HSQL Dialect] 實驗性 H2 支援（由 @MariusVolkhart 貢獻）
- [SQLite Dialect] SQLite FTS5 支援（由 @benasher44 與 @jpalawaga 貢獻）
- [SQLite Dialect] 支援 alter table rename column（#1505 由 @angusholder 貢獻）
- [IDE] 對遷移（.sqm）檔案的 IDE 支援
- [IDE] 新增模仿內建 SQL 即時範本的 SQLDelight 即時範本（#1154 由 @veyndan 貢獻）
- [IDE] 新增 SqlDelight 檔案操作（#42 由 @romtsn 貢獻）
- [Runtime] 用於傳回結果之交易的 transactionWithReturn API
- [Compiler] 在 .sq 檔案中將多個 SQL 陳述式分組在一起的語法
- [Compiler] 支援從遷移檔案產生結構結構綱要
- [Gradle Plugin] 新增將遷移檔案輸出為有效 SQL 的任務

### Changed {id="changed_23"}
- [Documentation] 徹底翻新說明文件網站（由 @saket 貢獻）
- [Gradle Plugin] 改善不支援方言的錯誤訊息（由 @veyndan 貢獻）
- [IDE] 根據方言動態變更檔案圖示（由 @veyndan 貢獻）
- [JDBC Driver] 從 javax.sql.DataSource 公開 JdbcDriver 建構函式（#1614）

### Fixed {id="fixed_26"}
- [Compiler] 支援資料表上的 Javadoc 並修復單一檔案中的多個 Javadoc 問題（#1224）
- [Compiler] 允許為合成欄位插入值（#1351）
- [Compiler] 修復目錄名稱清理的不一致問題（由 @ZacSweers 貢獻）
- [Compiler] 合成欄位在跨 join 時應保留可 null 性（#1656）
- [Compiler] 將 delete 陳述式鎖定在 delete 關鍵字上（#1643）
- [Compiler] 修復引號處理（#1525 由 @angusholder 貢獻）
- [Compiler] 修復 between 運算子以正確遞迴至運算式中（#1279）
- [Compiler] 建立索引時缺少資料表/欄位提供更好的錯誤訊息（#1372）
- [Compiler] 允許在 join 條件約束中使用外部查詢的投影（#1346）
- [Native Driver] 讓 execute 使用 transationPool（由 @benasher44 貢獻）
- [JDBC Driver] 使用 JDBC 交易 API 代替 SQLite API（#1693）
- [IDE] 修復 virtualFile 參照使其始終為原始檔案（#1782）
- [IDE] 向 bugsnag 回報錯誤時使用正確的 throwable（#1262）
- [Paging Extension] 修復 DataSource 洩漏（#1628）
- [Gradle Plugin] 如果在產生架構時輸出的資料庫檔案已存在，則將其刪除（#1645）
- [Gradle Plugin] 如果遷移驗證存在缺口，則使其失敗
- [Gradle Plugin] 明確使用我們設定的檔案索引（#1644）

## [1.3.0] - 2020-04-03 {id="130-2020-04-03"}
[1.3.0]: https://github.com/sqldelight/sqldelight/releases/tag/1.3.0

* 新功能：[Gradle] 用於指定要針對哪種 SQL 方言進行編譯的 Dialect 屬性。
* 新功能：[Compiler] #1009 實驗性支援 MySQL 方言。
* 新功能：[Compiler] #1436 支援 sqlite:3.24 方言與 upsert。
* 新功能：[JDBC Driver] 從 SQLite JVM 驅動程式中獨立出 JDBC 驅動程式。
* 修復：[Compiler] #1199 支援任意長度的 Lambda。
* 修復：[Compiler] #1610 將 avg() 的傳回型別修復為可 null。
* 修復：[IntelliJ] #1594 修復路徑分隔符號處理問題，該問題曾導致 Windows 上的 Goto 與尋找用法功能損壞。

## [1.2.2] - 2020-01-22 {id="122-2020-01-22"}
[1.2.2]: https://github.com/sqldelight/sqldelight/releases/tag/1.2.2

* 新功能：[Runtime] 支援 Windows (mingW)、tvOS、watchOS 與 macOS 架構。
* 修復：[Compiler] sum() 的傳回型別應為可 null。
* 修復：[Paging] 將 Transacter 傳入 QueryDataSourceFactory 以避免競爭條件。
* 修復：[IntelliJ Plugin] 尋找檔案的套件名稱時不要搜尋相依性。
* 修復：[Gradle] #862 將 Gradle 中的驗證器記錄變更為偵錯等級。
* 增強功能：[Gradle] 將 GenerateSchemaTask 轉換為使用 Gradle worker。
* 附註：sqldelight-runtime 構件已重新命名為 runtime。

## [1.2.1] - 2019-12-11 {id="121-2019-12-11"}
[1.2.1]: https://github.com/sqldelight/sqldelight/releases/tag/1.2.1

* 修復：[Gradle] Kotlin Native 1.3.60 支援。
* 修復：[Gradle] #1287 同步時出現警告。
* 修復：[Compiler] #1469 為查詢建立 SyntheticAccessor。
* 修復：[JVM Driver] 修復記憶體洩漏。
* 附註：協同程式擴充套件構件需要在 buildscript 中新增 kotlinx bintray maven 儲存庫。

## [1.2.0] - 2019-08-30 {id="120-2019-08-30"}
[1.2.0]: https://github.com/sqldelight/sqldelight/releases/tag/1.2.0

* 新功能：[Runtime] 穩定版 Flow API。
* 修復：[Gradle] Kotlin Native 1.3.50 支援。
* 修復：[Gradle] #1380 乾淨建置有時會失敗。
* 修復：[Gradle] #1348 執行驗證任務時印出 "Could not retrieve functions"。
* 修復：[Compile] #1405 如果查詢包含 FTS 資料表 join，則無法組建專案。
* 修復：[Gradle] #1266 具有多個資料庫模組時 Gradle 建置偶發失敗。

## [1.1.4] - 2019-07-11 {id="114-2019-07-11"}
[1.1.4]: https://github.com/sqldelight/sqldelight/releases/tag/1.1.4

* 新功能：[Runtime] 實驗性 Kotlin Flow API。
* 修復：[Gradle] Kotlin/Native 1.3.40 相容性。
* 修復：[Gradle] #1243 修復將 SQLDelight 與 Gradle 按需配置（configure on demand）搭配使用的問題。
* 修復：[Gradle] #1385 修復將 SQLDelight 與增量註解處理搭配使用的問題。
* 修復：[Gradle] 允許快取 Gradle 任務。
* 修復：[Gradle] #1274 允許在 Kotlin DSL 中使用 sqldelight 擴充。
* 修復：[Compiler] 確定性地為每個查詢產生唯一 ID。
* 修復：[Compiler] 僅在交易完成時才通知監聽的查詢。
* 修復：[JVM Driver] #1370 強制 JdbcSqliteDriver 使用者提供資料庫 URL。

## [1.1.3] - 2019-04-14 {id="113-2019-04-14"}
[1.1.3]: https://github.com/sqldelight/sqldelight/releases/tag/1.1.3

* Gradle Metadata 1.0 版本發佈。

## [1.1.2] - 2019-04-14 {id="112-2019-04-14"}
[1.1.2]: https://github.com/sqldelight/sqldelight/releases/tag/1.1.2

* 新功能：[Runtime] #1267 記錄驅動程式裝飾器。
* 修復：[Compiler] #1254 拆分長度超過 2^16 個字元的字串常值。
* 修復：[Gradle] #1260 產生的原始碼在多平台專案中被識別為 iOS 原始碼。
* 修復：[IDE] #1290 CopyAsSqliteAction.kt:43 中的 kotlin.KotlinNullPointerException。
* 修復：[Gradle] #1268 在最近的版本中執行 linkDebugFrameworkIos* 任務失敗。

## [1.1.1] - 2019-03-01 {id="111-2019-03-01"}
[1.1.1]: https://github.com/sqldelight/sqldelight/releases/tag/1.1.1

* 修復：[Gradle] 修復 Android 專案的模組相依性編譯。
* 修復：[Gradle] #1246 在 afterEvaluate 中設定 API 相依性。
* 修復：[Compiler] 正確印出陣列型別。

## [1.1.0] - 2019-02-27 {id="110-2019-02-27"}
[1.1.0]: https://github.com/sqldelight/sqldelight/releases/tag/1.1.0

* 新功能：[Gradle] #502 允許指定架構模組相依性。
* 增強功能：[Compiler] #1111 資料表錯誤排序在其他錯誤之前。
* 修復：[Compiler] #1225 為 REAL 常值傳回正確的型別。
* 修復：[Compiler] #1218 docid 透過觸發器傳播。

## [1.0.3] - 2019-01-30 {id="103-2019-01-30"}
[1.0.3]: https://github.com/sqldelight/sqldelight/releases/tag/1.0.3

* 增強功能：[Runtime] #1195 Native 驅動程式 / Runtime Arm32。
* 增強功能：[Runtime] #1190 從 Query 型別公開 mapper。

## [1.0.2] - 2019-01-26 {id="102-2019-01-26"}
[1.0.2]: https://github.com/sqldelight/sqldelight/releases/tag/1.0.2

* 修復：[Gradle Plugin] 更新至 Kotlin 1.3.20。
* 修復：[Runtime] 交易不再吞掉例外狀況。

## [1.0.1] - 2019-01-21 {id="101-2019-01-21"}
[1.0.1]: https://github.com/sqldelight/sqldelight/releases/tag/1.0.1

* 增強功能：[Native Driver] 允許將目錄名稱傳遞給 DatabaseConfiguration。
* 增強功能：[Compiler] #1173 沒有套件的檔案編譯失敗。
* 修復：[IDE] 正確向 Square 回報 IDE 錯誤。
* 修復：[IDE] #1162 同一套件中的型別顯示為錯誤但運作正常。
* 修復：[IDE] #1166 重新命名資料表時失敗並擲出 NPE。
* 修復：[Compiler] #1167 嘗試剖析帶有 UNION 和 SELECT 的複雜 SQL 陳述式時擲出例外狀況。

## [1.0.0] - 2019-01-08 {id="100-2019-01-08"}
[1.0.0]: https://github.com/sqldelight/sqldelight/releases/tag/1.0.0

* 新功能：徹底翻新產生的程式碼，現在改用 Kotlin。
* 新功能：RxJava2 擴充套件構件。
* 新功能：Android Paging 擴充套件構件。
* 新功能：Kotlin 多平台支援。
* 新功能：Android、iOS 與 JVM SQLite 驅動程式構件。
* 新功能：交易 API。

## [0.7.0] - 2018-02-12 {id="070-2018-02-12"}
[0.7.0]: https://github.com/sqldelight/sqldelight/releases/tag/0.7.0

 * 新功能：產生的程式碼已更新為僅使用 Support SQLite 程式庫。所有查詢現在都會產生陳述式物件，而不是原始字串。
 * 新功能：IDE 中的陳述式摺疊。
 * 新功能：布林型別現在會自動處理。
 * 修復：從程式碼產生中移除已棄用的 marshals。
 * 修復：修正 'avg' SQL 函式型別對應為 REAL。
 * 修復：正確偵測 'julianday' SQL 函式。

## [0.6.1] - 2017-03-22 {id="061-2017-03-22"}
[0.6.1]: https://github.com/sqldelight/sqldelight/releases/tag/0.6.1

 * 新功能：不帶引數的 Delete、Update 與 Insert 陳述式會產生已編譯的陳述式。
 * 修復：在子查詢中使用的檢視內使用 using 子句不會出錯。
 * 修復：移除了產生的 Mapper 上的重複型別。
 * 修復：子查詢可用於檢查引數的運算式中。

## [0.6.0] - 2017-03-06 {id="060-2017-03-06"}
[0.6.0]: https://github.com/sqldelight/sqldelight/releases/tag/0.6.0

 * 新功能：Select 查詢現在公開為 `SqlDelightStatement` 工廠，而不是字串常數。
 * 新功能：查詢 JavaDoc 現在會複製到陳述式與 mapper 工廠中。
 * 新功能：為檢視名稱發出字串常數。
 * 修復：需要工廠之檢視上的查詢，現在能正確要求將這些工廠作為引數。
 * 修復：驗證 insert 的引數數量與指定的欄位數量是否相符。
 * 修復：正確編碼在 where 子句中使用的 blob 常值。
 * 本版本需要 Gradle 3.3 或更高版本。

## [0.5.1] - 2016-10-24 {id="051-2016-10-24"}
[0.5.1]: https://github.com/sqldelight/sqldelight/releases/tag/0.5.1

 * 新功能：已編譯的陳述式繼承自抽象型別。
 * 修復：參數中的基本型別如果是可 null，將會進行裝箱（boxed）。
 * 修復：用於繫結引數的所有必要工廠都會存在於工廠方法中。
 * 修復：逸出的欄位名稱能正確封送。

## [0.5.0] - 2016-10-19 {id="050-2016-10-19"}
[0.5.0]: https://github.com/sqldelight/sqldelight/releases/tag/0.5.0

 * 新功能：SQLite 引數可以透過 Factory 進行型別安全地傳遞
 * 新功能：IntelliJ 外掛程式對 .sq 檔案執行格式化
 * 新功能：支援 SQLite 時間戳記常值
 * 修復：在 IntelliJ 中可以透過點擊跳轉至參數化型別
 * 修復：逸出的欄位名稱若從 Cursor 獲取，不再擲出 RuntimeException。
 * 修復：Gradle 外掛程式在嘗試印出例外狀況時不會當機。

## [0.4.4] - 2016-07-20 {id="044-2016-07-20"}
[0.4.4]: https://github.com/sqldelight/sqldelight/releases/tag/0.4.4

 * 新功能：原生支援 short 作為欄位的 Java 型別
 * 新功能：產生的 mapper 與工廠方法上附帶 Javadoc
 * 修復：group_concat 與 nullif 函式具備正確的可 null 性
 * 修復：與 Android Studio 2.2-alpha 的相容性
 * 修復：WITH RECURSIVE 不再導致外掛程式當機

## [0.4.3] - 2016-07-07 {id="043-2016-07-07"}
[0.4.3]: https://github.com/sqldelight/sqldelight/releases/tag/0.4.3

 * 新功能：編譯錯誤連結至原始程式碼檔案。
 * 新功能：右鍵點擊將 SQLDelight 程式碼複製為有效的 SQLite。
 * 新功能：具名陳述式上的 Javadoc 將會出現在產生的 String 上。
 * 修復：產生的檢視模型包含可 null 性註解。
 * 修復：從 union 產生的程式碼具備正確的型別與可 null 性，以支援所有可能的欄位。
 * 修復：sum 與 round SQLite 函式在產生的程式碼中具有正確的型別。
 * 修復：CAST、內部 select 的錯誤修正。
 * 修復：CREATE TABLE 陳述式中的自動補全。
 * 修復：SQLite 關鍵字可用於套件中。

## [0.4.2] - 2016-06-16 {id="042-2016-06-16"}
[0.4.2]: https://github.com/sqldelight/sqldelight/releases/tag/0.4.2

 * 新功能：Marshal 可以從工廠建立。
 * 修復：IntelliJ 外掛程式產生具備正確泛型順序的工廠方法。
 * 修復：函式名稱可以使用任何大小寫。

## [0.4.1] - 2016-06-14 {id="041-2016-06-14"}
[0.4.1]: https://github.com/sqldelight/sqldelight/releases/tag/0.4.1

 * 修復：IntelliJ 外掛程式產生具備正確泛型順序的類別。
 * 修復：欄位定義可以使用任何大小寫。

## [0.4.0] - 2016-06-14 {id="040-2016-06-14"}
[0.4.0]: https://github.com/sqldelight/sqldelight/releases/tag/0.4.0

 * 新功能：Mapper 是按每個查詢產生，而不是按每個資料表產生。
 * 新功能：可以在 .sq 檔案中匯入 Java 型別。
 * 新功能：驗證 SQLite 函式。
 * 修復：移除重複的錯誤。
 * 修復：大寫欄位名稱與 Java 關鍵字欄位名稱不會出錯。

## [0.3.2] - 2016-05-14 {id="032-2016-05-14"}
[0.3.2]: https://github.com/sqldelight/sqldelight/releases/tag/0.3.2

 * 新功能：自動補全與尋找用法現在適用於檢視與別名。
 * 修復：編譯期檢查現在允許在 select 中使用函式。
 * 修復：支援僅宣告預設值的 insert 陳述式。
 * 修復：匯入未使用 SQLDelight 的專案時，外掛程式不再當機。

## [0.3.1] - 2016-04-27 {id="031-2016-04-27"}
[0.3.1]: https://github.com/sqldelight/sqldelight/releases/tag/0.3.1

  * 修復：介面可見性改回 public，以避免方法參照發生 Illegal Access 執行時期例外狀況。
  * 修復：子運算式得到正確評估。

## [0.3.0] - 2016-04-26 {id="030-2016-04-26"}
[0.3.0]: https://github.com/sqldelight/sqldelight/releases/tag/0.3.0

  * 新功能：欄位定義使用 SQLite 型別，並可包含額外的 'AS' 條件約束以指定 Java 型別。
  * 新功能：可以從 IDE 發送錯誤回報。
  * 修復：自動補全功能運作正常。
  * 修復：編輯 .sq 檔案時 SQLDelight 模型檔案會更新。
  * 移除：不再支援附加的資料庫（Attached databases）。

## [0.2.2] - 2016-03-07 {id="022-2016-03-07"}
[0.2.2]: https://github.com/sqldelight/sqldelight/releases/tag/0.2.2

 * 新功能：編譯期驗證 insert、update、delete、index 與 trigger 陳述式所使用的欄位。
 * 修復：在檔案移動/建立時不要使 IDE 外掛程式當機。

## [0.2.1] - 2016-03-07 {id="021-2016-03-07"}
[0.2.1]: https://github.com/sqldelight/sqldelight/releases/tag/0.2.1

 * 新功能：Ctrl+`/`（OSX 上為 Cmd+`/`）切換所選行的註解。
 * 新功能：編譯期驗證 SQL 查詢所使用的欄位。
 * 修復：在 IDE 與 Gradle 外掛程式中均支援 Windows 路徑。

## [0.2.0] - 2016-02-29 {id="020-2016-02-29"}
[0.2.0]: https://github.com/sqldelight/sqldelight/releases/tag/0.2.0

 * 新功能：在 Marshal 類別中新增複製構造函數。
 * 新功能：更新至 Kotlin 1.0 正式版。
 * 修復：以不導致失敗的方式回報 'sqldelight' 資料夾結構問題。
 * 修復：禁止命名為 `table_name` 的欄位。其產生的常數會與資料表名稱常數發生衝突。
 * 修復：確保 IDE 外掛程式立即產生模型類別，無論 `.sq` 檔案是否已開啟。
 * 修復：在 IDE 與 Gradle 外掛程式中均支援 Windows 路徑。

## [0.1.2] - 2016-02-13 {id="012-2016-02-13"}
[0.1.2]: https://github.com/sqldelight/sqldelight/releases/tag/0.1.2

 * 修復：移除阻礙 Gradle 外掛程式在多數專案中使用的程式碼。
 * 修復：新增編譯器對 Antlr 執行階段遺漏的相依性。

## [0.1.1] - 2016-02-12 {id="011-2016-02-12"}
[0.1.1]: https://github.com/sqldelight/sqldelight/releases/tag/0.1.1

 * 修復：確保 Gradle 外掛程式指向與其自身相同版本的 Runtime。

## [0.1.0] - 2016-02-12 {id="010-2016-02-12"}
[0.1.0]: https://github.com/sqldelight/sqldelight/releases/tag/0.1.0

初始版本。