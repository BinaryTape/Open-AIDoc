# 変更履歴

## 未リリース {id="unreleased"}

### 追加 {id="added"}

- [SQLite 3.45 Dialect] SQLite 3.45 の JSONB 関数および演算子のサポートを追加。組み込みの JSON 関数と `json_each` / `json_tree` が `sqlite-3-45-dialect` に直接含まれるようになったため、`sqlite-json-module` は不要になりました。#4851 および #5783 を参照してください（#6404、コントリビューター: @LouisLou2）
- wasmWasi のサポートを追加。このターゲットにはドライバーがありません。

### 変更 {id="changed"}

- まだありません！

### 修正 {id="fixed"}

- [Runtime] トランザクション終了時やロールバック後のフックが失敗した場合（例: SQLite が独自にトランザクションをロールバックした後の `cannot rollback - no transaction is active` など）でも、トランザクション本体の例外を保持するように修正。2 つ目の例外は suppressed（抑制された例外）として追加され、Android ドライバーは `endTransaction()` がスローした場合でも現在のトランザクションをクリアするようになりました（#6387、コントリビューター: @pyricau）
- [Gradle Plugin] Configuration.visible プロパティが効果を持たなくなりました。このプロパティは非推奨となり、Gradle 11 で削除される予定です（#6394、コントリビューター: @griffio）
- [IntelliJ Plugin] JOIN のインスペクションで誤検知（偽陽性）が表示される問題を修正（#6398、コントリビューター: @griffio）
- [JDBC Driver] コミット/ロールバックの失敗時に接続がリークする問題を修正（#6401、コントリビューター: @tKe）
- [Runtime] `TransacterImpl` または `SuspendingTransacterImpl` において、ネストされた `noEnclosing = true` の呼び出しがスローした際も外側のトランザクションをアクティブのまま維持するように修正。また、データベースのオープン時やトランザクションの開始時にスローが発生した際、`AndroidSqliteDriver` が古いカレントトランザクションを残さないように修正（#6406、コントリビューター: @kigawas）

## [2.4.1] - 2026-10-06 {id="241-2026-10-06"}
[2.4.1]: https://github.com/sqldelight/sqldelight/releases/tag/2.4.1

### 追加 {id="added_1"}

- [Documentation] Android SQLite トランザクションに関するドキュメントの追加（#6381、コントリビューター: @griffio）

### 変更 {id="changed_1"}

- [Gradle Plugin] コード生成タスク全体を通じてパース済みの `.sq` ファイルをメモリ内に保持し、ガベージコレクション後に再パースされないように変更。これにより、大規模プロジェクトにおけるコード生成が高速化される可能性があります（#6374、コントリビューター: @C2H6O）
- [IntelliJ Plugin] クラッシュレポートの送信先をカスタムの Bugsnag インスタンスから JetBrains Marketplace に変更（#6376、コントリビューター: @JakeWharton）

### 修正 {id="fixed_1"}

- [IntelliJ Plugin] IntelliJ API の使用箇所を変更し、プラグイン公開規約違反を修正（#6366 #6368、コントリビューター: @griffio）
- [Intellij Plugin] 未処理のエラーをトラップすることで、タイピング時の安定性を向上（#6355、コントリビューター: @griffio）

## [2.4.0] - 2026-09-17 {id="240-2026-09-17"}
[2.4.0]: https://github.com/sqldelight/sqldelight/releases/tag/2.4.0

### 追加 {id="added_2"}
- [Native Driver] `inMemoryDriver` に `extendedConfig` パラメーターを追加（#5539、コントリビューター: @GuilhE）
- [PostgreSQL Dialect] 暗黙的に定義されるシステム列のクエリサポートを追加（#5834、コントリビューター: @griffio）
- [PostgreSQL Dialect] 基本的な配列リテラルのサポートを追加（#5997、コントリビューター: @griffio）
- [PostgreSQL Dialect] 基本的な LTREE のサポートを追加（#5880、コントリビューター: @yesitskev @griffio）
- [MySQL Dialect] INET 関数のサポートを追加（#5072、コントリビューター: @mcxinyu）
- [PostgreSQL Dialect] ALTER INDEX のサポートを追加（#6224、コントリビューター: @griffio）
- [SQLite Dialect] SQLite 3.44 の集約関数 DISTINCT、ORDER BY、FILTER のサポートを追加（#6236、コントリビューター: @griffio）
- [SQLite Dialect] SQLite 3.37 の STRICT テーブルのサポートを追加（#6230、コントリビューター: @griffio）
- [Gradle Plugin] `codegenExcludedColumns` を使用して、生成されるモデルから特定の列を除外するサポートを追加（#6243、コントリビューター: @sokolikp）
- [Compiler] スキーマに `allTableNames` 関数を追加（#6245、コントリビューター: @edenman）
- [PostgreSQL Dialect] ANY 演算子のサポートを追加（#6253、コントリビューター: @griffio）
- [SQLite Dialect] SQLite 3.39 の RIGHT JOIN および FULL JOIN のサポートを追加（#6273、コントリビューター: @griffio）
- [PostgreSQL Dialect] トリガー関数内における `RAISE` 文および `FOUND` 変数のサポートを追加（#6297、コントリビューター: @griffio）

### 変更 {id="changed_2"}
- [PostgreSQL Dialect] arrayIntermediateType の可視性を public に変更（#5835、コントリビューター: @griffio）
- [Gradle Plugin] より厳格な MigrationFile のバージョニングを実装（#5730、コントリビューター: @madisp）
- [Gradle Plugin] サポートする最小 Gradle バージョンを 8.2.1 に引き上げ（#6217、コントリビューター: @maxsav）
- [Gradle Plugin] Gradle の Isolated Projects（分離プロジェクト）をサポート（#6217、コントリビューター: @maxsav）
- [IntelliJ Plugin] 最小バージョンを 2023.3 / Android Studio Jellyfish に変更

### 修正 {id="fixed_2"}
- [Gradle Plugin] JDK 24+ において、コンパイラワーカーからの `sun.misc.Unsafe` の非推奨警告を抑制（#6321）
- [Compiler] 生成されたコードにおける Kotlin の余分な警告を抑制（#6208、コントリビューター: @eyupcanakman）
- [Compiler] グループ化されていない集約結果セット内のその他の列が常に nullable になるよう修正
- [PostgreSQL Dialect] coalesce および ifnull の null 許容性を正しく解決するよう修正
- [PostgreSQL Dialect] PostgreSQL 方言の IDE 統合を修正
- [PostgreSQL Dialect] PostgreSQL 方言向け IDE プラグインの改善（#6209、コントリビューター: @griffio）
- [Intellij Plugin] IDE プラグインがすべての方言でコード補完を実行できるように修正（#6210、コントリビューター: @griffio）
- [Gradle Plugin] データベース検証タスクの実行時における循環依存関係エラーを修正（#6221、コントリビューター: @griffio）
- [Compiler] 複数行の更新における楽観的ロックを修正（#6240、コントリビューター: @griffio）
- [Intellij Plugin] IDEA 2026.2 でクラッシュを引き起こしていた非推奨 API の使用を修正（#6247、コントリビューター: @griffio）
- [Gradle Plugin] AGP 8.9 から 8.11 において、生成されたソースが Kotlin コンパイルで認識されない問題を修正
- [PostgreSQL Dialect] Primitive バインド引数を使用する lower および upper 関数のデフォルトが TEXT になるよう修正（#6262、コントリビューター: @griffio）
- [Compiler] アダプターを使用したデータクラスのバインディングおよび null 許容性を変更するマイグレーションを伴う insert values を修正（#6269、コントリビューター: griffio）
- [Compiler] null 安全演算子（IS および IS DISTINCT FROM）で nullable なバインド引数を使用するように修正（#6265、コントリビューター: @griffio）
- [Gradle Plugin] プロジェクト依存関係に AGP のバリアント解決を使用するように修正（#6217、コントリビューター: @maxsav）
- [Gradle Plugin] ビルド間で AGP バリアントのリストが異なる場合に生じる generateDatabaseInterface のビルドキャッシュミスを修正
- [Gradle Plugin] データベースを設定せずにプラグインを適用した場合に IDE 同期がクラッシュする問題を修正（#6088）
- [PostgreSQL Dialect] ネストされた関数呼び出しを使用する場合の JSON 集約関数を修正（#6281、コントリビューター: @griffio）
- [Paging3 Extension] 空のデータベースで KeyedQueryPagingSource がクラッシュする問題を修正（#6284、コントリビューター: @woods-marshes）
- [Compiler] `COALESCE` などのカプセル化関数でミューテーター文が使用された場合の Java 型アダプターの問題を修正（#6292、コントリビューター: @griffio）
- [Compiler] モジュール名が大文字で始まっている場合に、生成されるコードのパッケージ名も大文字になっていた問題を修正（#6316、コントリビューター: @griffio）
- [PostgreSQL Dialect] 日付データ型の大文字と小文字を区別しないように修正（#6328、コントリビューター: @griffio）
- [PostgreSQL Dialect] `string_agg` 関数が nullable になるよう修正（#6340、コントリビューター: @griffio）
- [SQLite Dialect] `GROUP BY` を使用する SQLite 3.44 の集約関数を修正（#6343、コントリビューター: @griffio）
- [Gradle Plugin] 設定（Configuration）時におけるデータベース依存関係の解決を回避（#6353、コントリビューター: @joshfriend）

## [2.4.0-rc2] - 2026-09-14 {id="240-rc2-2026-09-14"}
[2.4.0-rc2]: https://github.com/sqldelight/sqldelight/releases/tag/2.4.0-rc2

### 修正 {id="fixed_3"}

- [PostgreSQL Dialect] `string_agg` 関数が nullable になるよう修正（#6340、コントリビューター: @griffio）
- [SQLite Dialect] `GROUP BY` を使用する SQLite 3.44 の集約関数を修正（#6343、コントリビューター: @griffio）
- [Gradle Plugin] 設定（Configuration）時におけるデータベース依存関係の解決を回避（#6353、コントリビューター: @joshfriend）

## [2.4.0-rc1] - 2026-09-01 {id="240-rc1-2026-09-01"}
[2.4.0-rc1]: https://github.com/sqldelight/sqldelight/releases/tag/2.4.0-rc1

### 追加 {id="added_3"}
- [Native Driver] `inMemoryDriver` に `extendedConfig` パラメーターを追加（#5539、コントリビューター: @GuilhE）
- [PostgreSQL Dialect] 暗黙的に定義されるシステム列のクエリサポートを追加（#5834、コントリビューター: @griffio）
- [PostgreSQL Dialect] 基本的な配列リテラルのサポートを追加（#5997、コントリビューター: @griffio）
- [PostgreSQL Dialect] 基本的な LTREE のサポートを追加（#5880、コントリビューター: @yesitskev @griffio）
- [MySQL Dialect] INET 関数のサポートを追加（#5072、コントリビューター: @mcxinyu）
- [PostgreSQL Dialect] ALTER INDEX のサポートを追加（#6224、コントリビューター: @griffio）
- [SQLite Dialect] SQLite 3.44 の集約関数 DISTINCT、ORDER BY、FILTER のサポートを追加（#6236、コントリビューター: @griffio）
- [SQLite Dialect] SQLite 3.37 の STRICT テーブルのサポートを追加（#6230、コントリビューター: @griffio）
- [Gradle Plugin] `codegenExcludedColumns` を使用して、生成されるモデルから特定の列を除外するサポートを追加（#6243、コントリビューター: @sokolikp）
- [Compiler] スキーマに `allTableNames` 関数を追加（#6245、コントリビューター: @edenman）
- [PostgreSQL Dialect] ANY 演算子のサポートを追加（#6253、コントリビューター: @griffio）
- [SQLite Dialect] SQLite 3.39 の RIGHT JOIN および FULL JOIN のサポートを追加（#6273、コントリビューター: @griffio）
- [PostgreSQL Dialect] トリガー関数内における `RAISE` 文および `FOUND` 変数のサポートを追加（#6297、コントリビューター: @griffio）

### 変更 {id="changed_3"}
- [PostgreSQL Dialect] arrayIntermediateType の可視性を public に変更（#5835、コントリビューター: @griffio）
- [Gradle Plugin] より厳格な MigrationFile のバージョニングを実装（#5730、コントリビューター: @madisp）
- [Gradle Plugin] サポートする最小 Gradle バージョンを 8.2.1 に引き上げ（#6217、コントリビューター: @maxsav）
- [Gradle Plugin] Gradle の Isolated Projects（分離プロジェクト）をサポート（#6217、コントリビューター: @maxsav）
- [IntelliJ Plugin] 最小バージョンを 2023.3 / Android Studio Jellyfish に変更

### 修正 {id="fixed_4"}
- [Gradle Plugin] JDK 24+ において、コンパイラワーカーからの `sun.misc.Unsafe` の非推奨警告を抑制（#6321）
- [Compiler] 生成されたコードにおける Kotlin の余分な警告を抑制（#6208、コントリビューター: @eyupcanakman）
- [Compiler] グループ化されていない集約結果セット内のその他の列が常に nullable になるよう修正
- [PostgreSQL Dialect] coalesce および ifnull の null 許容性を正しく解決するよう修正
- [PostgreSQL Dialect] PostgreSQL 方言の IDE 統合を修正
- [PostgreSQL Dialect] PostgreSQL 方言向け IDE プラグインの改善（#6209、コントリビューター: @griffio）
- [Intellij Plugin] IDE プラグインがすべての方言でコード補完を実行できるように修正（#6210、コントリビューター: @griffio）
- [Gradle Plugin] データベース検証タスクの実行時における循環依存関係エラーを修正（#6221、コントリビューター: @griffio）
- [Compiler] 複数行の更新における楽観的ロックを修正（#6240、コントリビューター: @griffio）
- [Intellij Plugin] IDEA 2026.2 でクラッシュを引き起こしていた非推奨 API の使用を修正（#6247、コントリビューター: @griffio）
- [Gradle Plugin] AGP 8.9 から 8.11 において、生成されたソースが Kotlin コンパイルで認識されない問題を修正
- [PostgreSQL Dialect] Primitive バインド引数を使用する lower および upper 関数のデフォルトが TEXT になるよう修正（#6262、コントリビューター: @griffio）
- [Compiler] アダプターを使用したデータクラスのバインディングおよび null 許容性を変更するマイグレーションを伴う insert values を修正（#6269、コントリビューター: griffio）
- [Compiler] null 安全演算子（IS および IS DISTINCT FROM）で nullable なバインド引数を使用するように修正（#6265、コントリビューター: @griffio）
- [Gradle Plugin] プロジェクト依存関係に AGP のバリアント解決を使用するように修正（#6217、コントリビューター: @maxsav）
- [Gradle Plugin] ビルド間で AGP バリアントのリストが異なる場合に生じる generateDatabaseInterface のビルドキャッシュミスを修正
- [Gradle Plugin] データベースを設定せずにプラグインを適用した場合に IDE 同期がクラッシュする問題を修正（#6088）
- [PostgreSQL Dialect] ネストされた関数呼び出しを使用する場合の JSON 集約関数を修正（#6281、コントリビューター: @griffio）
- [Paging3 Extension] 空のデータベースで KeyedQueryPagingSource がクラッシュする問題を修正（#6284、コントリビューター: @woods-marshes）
- [Compiler] `COALESCE` などのカプセル化関数でミューテーター文が使用された場合の Java 型アダプターの問題を修正（#6292、コントリビューター: @griffio）
- [Compiler] モジュール名が大文字で始まっている場合に、生成されるコードのパッケージ名も大文字になっていた問題を修正（#6316、コントリビューター: @griffio）
- [PostgreSQL Dialect] 日付データ型の大文字と小文字を区別しないように修正（#6328、コントリビューター: @griffio）

## [2.3.2] - 2026-03-16 {id="232-2026-03-16"}
[2.3.2]: https://github.com/sqldelight/sqldelight/releases/tag/2.3.2

### 追加 {id="added_4"}
- [PostgreSQL Dialect] ALTER TABLE ALTER TYPE USING 式のサポートを改善（#6116、コントリビューター: @griffio）
- [PostgreSQL Dialect] DROP COLUMN IF EXISTS のサポートを追加（#6112、コントリビューター: @griffio）
- [Gradle Plugin] Select のワイルドカード展開を無効化する expandSelectStar フラグを追加（#5813、コントリビューター: @griffio）
- [MySQL Dialect] ウィンドウ関数のサポートを追加（#6086、コントリビューター: @griffio）
- [Gradle Plugin] 開始スキーマバージョンが 1 以外かつ verifyMigrations が true の場合のビルド失敗を修正（#6017、コントリビューター: @neilgmiller）
- [Gradle Plugin] `SqlDelightWorkerTask` の設定自由度を高め、Windows 上での開発をサポートするようにデフォルト設定を更新（#5215、コントリビューター: @MSDarwish2000）
- [SQLite Dialect] FTS5 仮想テーブルにおける合成列（synthesized columns）のサポートを追加（#5986、コントリビューター: @watbe）
- [PostgreSQL Dialect] PostgreSQL の行レベルセキュリティ（RLS）のサポートを追加（#6087、コントリビューター: @shellderp）
- [PostgreSQL Dialect] OF table、NO KEY UPDATE、NO WAIT をサポートするように FOR UPDATE を拡張（#6104、コントリビューター: @shellderp）
- [PostgreSQL Dialect] PostGIS の Point 型および関連関数のサポート（#5602、コントリビューター: @vanniktech）
- [Runtime] トランザクションの `CoroutineContext` を制御するメカニズムを提供する `SuspendingTransacter.TransactionDispatcher` を追加（#5967、コントリビューター: @eygraber）
- [Gradle Plugin] Android Gradle Plugin 9.0 の新しい DSL との完全な互換性を確保（#6140）
- [PostgreSQL Dialect] PostgreSQL CREATE TABLE のストレージパラメーターをサポート（#6148、コントリビューター: @griffio）
- [PostgreSQL Dialect] PostgreSQL の一意テーブル制約における nullable な結果列を修正（#6167、コントリビューター: @griffio）

### 変更 {id="changed_4"}
- [Compiler] コンパイラの出力型を java.lang.Void から kotlin.Nothing に変更（#6099、コントリビューター: @griffio）
- [Compiler] パッケージ名にアンダースコアを使用できるように変更。以前はアンダースコアがサニタイズされ、予期しない動作が発生していました（#6027、コントリビューター: @BierDav）
- [Paging Extension] AndroidX Paging へ移行（#5910、コントリビューター: @jeffdgr8）
- [Android Driver] Android の minSdk を 23 に引き上げ（#6141）
- [Paging Extension] Paging 3.4.1 にアップグレードし、X64 Apple ターゲットを削除（#6166）

### 修正 {id="fixed_5"}
- [IntelliJ Plugin] VFS リフレッシュイベント中に EDT 上でファイルタイプ検出がブロックされることによって発生していた IDE のフリーズを修正
- [SQLite Dialect] JSON パス演算子を使用する際の SQLite 3.38 のコンパイルエラーを修正（#6070、コントリビューター: @griffio）
- [SQLite Dialect] カスタム列型を使用する際、group_concat 関数に String 型を使用するように修正（#6082、コントリビューター: @griffio）
- [Gradle Plugin] 複雑なスキーマでハングするのを防ぐため、`VerifyMigrationTask` のパフォーマンスを改善（#6073、コントリビューター: @Lightwood13）
- [Intellij Plugin] プラグイン初期化時の例外を修正し、非推奨のメソッドを更新（#6040、コントリビューター: @griffio）
- [Gradle Plugin] Android Gradle Plugin 内蔵の Kotlin との互換性を修正（#6139）

## [2.3.1] - 2025-03-12 {id="231-2025-03-12"}
[2.3.1]: https://github.com/sqldelight/sqldelight/releases/tag/2.3.1

リリースの失敗。2.3.2 を使用してください！

## [2.3.0] - 2025-03-12 {id="230-2025-03-12"}
[2.3.0]: https://github.com/sqldelight/sqldelight/releases/tag/2.3.0

リリースの失敗。2.3.2 を使用してください！

## [2.2.1] - 2025-11-13 {id="221-2025-11-13"}
[2.2.1]: https://github.com/sqldelight/sqldelight/releases/tag/2.2.1

### 追加 {id="added_5"}
- [PostgreSQL Dialect] PostgreSQL の numeric / integer / biginteger 型のマッピングを修正（#5994、コントリビューター: @griffio）
- [Compiler] CAST が必要な場合にソースファイルの位置を含むようにコンパイラのエラーメッセージを改善（#5979、コントリビューター: @griffio）
- [PostgreSQL Dialect] PostgreSQL の JSON 演算子パス抽出のサポートを追加（#5971、コントリビューター: @griffio）
- [SQLite Dialect] 共通テーブル式（CTE）を使用した MATERIALIZED クエリプランナーヒントの SQLite 3.35 サポートを追加（#5961、コントリビューター: @griffio）
- [PostgreSQL Dialect] 共通テーブル式（CTE）を使用した MATERIALIZED クエリプランナーヒントのサポートを追加（#5961、コントリビューター: @griffio）
- [PostgreSQL Dialect] PostgreSQL の JSON 集約 FILTER のサポートを追加（#5957、コントリビューター: @griffio）
- [PostgreSQL Dialect] PostgreSQL の Enum のサポートを追加（#5935、コントリビューター: @griffio）
- [PostgreSQL Dialect] PostgreSQL のトリガーの部分的なサポートを追加（#5932、コントリビューター: @griffio）
- [PostgreSQL Dialect] SQL 式が JSON としてパースできるかどうかを確認する述語を追加（#5843、コントリビューター: @griffio）
- [PostgreSQL Dialect] PostgreSQL の COMMENT ON 文の部分的なサポートを追加（#5808、コントリビューター: @griffio）
- [MySQL Dialect] インデックスの可視性オプションのサポートを追加（#5785、コントリビューター: @orenkislev-faire）
- [PostgreSql Dialect] TSQUERY データ型のサポートを追加（#5779、コントリビューター: @griffio）
- [Gradle Plugin] モジュール追加時のバージョンカタログ（Version Catalogs）のサポートを追加（#5755、コントリビューター: @DRSchlaubi）

### 変更 {id="changed_5"}
- 開発中のスナップショットは、https://central.sonatype.com/repository/maven-snapshots/ の Central Portal Snapshots リポジトリに公開されるようになりました。
- [Compiler] コンストラクタ参照を使用して、デフォルトで生成されるクエリを簡素化（#5814、コントリビューター: @jonapoul）

### 修正 {id="fixed_6"}
- [Compiler] 共通テーブル式（CTE）を含むビューを使用する際のスタックオーバーフローを修正（#5928、コントリビューター: @griffio）
- [Gradle Plugin] SqlDelight ツールウィンドウを開いて「New Connection」を追加する際のクラッシュを修正（#5906、コントリビューター: @griffio）
- [IntelliJ Plugin] copy-to-sqlite ガターアクションにおけるスレッド関連のクラッシュを回避（#5901、コントリビューター: @griffio）
- [IntelliJ Plugin] CREATE INDEX および CREATE VIEW スキーマ文を使用する際の PostgreSQL 方言の修正（#5772、コントリビューター: @griffio）
- [Compiler] 列を参照する際の FTS のスタックオーバーフローを修正（#5896、コントリビューター: @griffio）
- [Compiler] WITH RECURSIVE のスタックオーバーフローを修正（#5892、コントリビューター: @griffio）
- [Compiler] Insert|Update|Delete Returning 文の通知を修正（#5851、コントリビューター: @griffio）
- [Compiler] Long を返すトランザクションブロックの非同期結果型を修正（#5836、コントリビューター: @griffio）
- [Compiler] SQL パラメーターのバインディングの計算量を O(n²) から O(n) に最適化（#5898、コントリビューター: @chenf7）
- [SQLite Dialect] SQLite 3.18 で欠落していた関数を修正（#5759、コントリビューター: @griffio）

## [2.2.0] - 2025-11-13 {id="220-2025-11-13"}
[2.2.0]: https://github.com/sqldelight/sqldelight/releases/tag/2.2.0

成果物が一部のみ公開された失敗リリース。2.2.1 を使用してください！

## [2.1.0] - 2025-05-16 {id="210-2025-05-16"}
[2.1.0]: https://github.com/sqldelight/sqldelight/releases/tag/2.1.0

### 追加 {id="added_6"}
- [WASM Driver] Web Worker ドライバーに wasmJs のサポートを追加（#5534、コントリビューター: @IlyaGulya）
- [PostgreSQL Dialect] PostgreSQL の配列を行に展開する UNNEST のサポート（#5673、コントリビューター: @griffio）
- [PostgreSQL Dialect] PostgreSQL の TSRANGE/TSTZRANGE のサポート（#5297、コントリビューター: @griffio）
- [PostgreSQL Dialect] PostgreSQL の RIGHT FULL JOIN（#5086、コントリビューター: @griffio）
- [PostgreSQL Dialect] PostgreSQL の時間型からの EXTRACT（#5273、コントリビューター: @griffio）
- [PostgreSQL Dialect] PostgreSQL の配列包含演算子（#4933、コントリビューター: @griffio）
- [PostgreSQL Dialect] PostgreSQL の DROP CONSTRAINT（#5288、コントリビューター: @griffio）
- [PostgreSQL Dialect] PostgreSQL の型キャスト（#5089、コントリビューター: @griffio）
- [PostgreSQL Dialect] PostgreSQL のサブクエリに対する LATERAL JOIN 演算子（#5122、コントリビューター: @griffio）
- [PostgreSQL Dialect] PostgreSQL の ILIKE 演算子（#5330、コントリビューター: @griffio）
- [PostgreSQL Dialect] PostgreSQL の XML 型（#5331、コントリビューター: @griffio）
- [PostgreSQL Dialect] PostgreSQL の AT TIME ZONE（#5243、コントリビューター: @griffio）
- [PostgreSQL Dialect] PostgreSQL の ORDER BY NULLS のサポート（#5199、コントリビューター: @griffio）
- [PostgreSQL Dialect] PostgreSQL の現在日時関数のサポートを追加（#5226、コントリビューター: @drewd）
- [PostgreSQL Dialect] PostgreSQL の正規表現演算子（#5137、コントリビューター: @griffio）
- [PostgreSQL Dialect] BRIN、GiST を追加（#5059、コントリビューター: @griffio）
- [MySQL Dialect] MySQL 方言向けに RENAME INDEX をサポート（#5212、コントリビューター: @orenkislev-faire）
- [JSON Extension] JSON テーブル関数へのエイリアスを追加（#5372、コントリビューター: @griffio）

### 変更 {id="changed_6"}
- [Compiler] 生成されたクエリファイルが単純なミューテーターに対して行数を返すように変更（#4578、コントリビューター: @MariusVolkhart）
- [Native Driver] DELETE、INSERT、および UPDATE 文の readonly フラグを変更するため NativeSqlDatabase.kt を更新（#5680、コントリビューター: @griffio）
- [PostgreSQL Dialect] PgInterval を String に変更（#5403、コントリビューター: @griffio）
- [PostgreSQL Dialect] PostgreSQL 拡張を実装するための SqlDelight モジュールをサポート（#5677、コントリビューター: @griffio）

### 修正 {id="fixed_7"}
- [Compiler] 修正: 結果を伴うグループ化文の実行時にクエリへ通知するよう修正（#5006、コントリビューター: @vitorhugods）
- [Compiler] SqlDelightModule の型リゾルバーを修正（#5625、コントリビューター: @griffio）
- [Compiler] 5501 のエスケープされた列を持つオブジェクトの挿入を修正（#5503、コントリビューター: @griffio）
- [Compiler] 正しい行および文字位置のパスリンクがクリック可能になるようにエラーメッセージを改善（#5604、コントリビューター: @vanniktech）
- [Compiler] 問題 5298 を修正: キーワードをテーブル名として使用できるように修正
- [Compiler] 名前付き execute を修正し、テストを追加
- [Compiler] 初期化文のソート時に外部キーツール制約を考慮するように修正（#5325、コントリビューター: @TheMrMilchmann）
- [Compiler] タブが含まれている場合でもエラーの下線が適切に揃うように修正（#5224、コントリビューター: @drewd）
- [JDBC Driver] トランザクション終了時における connectionManager のメモリリークを修正
- [JDBC Driver] ドキュメントの記載どおり、SQLite のマイグレーションをトランザクション内で実行するように修正（#5218、コントリビューター: @morki）
- [JDBC Driver] トランザクションのコミット/ロールバック後に接続がリークする問題を修正（#5205、コントリビューター: @morki）
- [Gradle Plugin] `GenerateSchemaTask` の前に `DriverInitializer` を実行するように修正（#5562、コントリビューター: @nwagu）
- [Runtime] 実際のドライバーが非同期の場合に LogSqliteDriver で発生するクラッシュを修正（#5723、コントリビューター: @edenman）
- [Runtime] StringBuilder の初期容量を修正（#5192、コントリビューター: @janbina）
- [PostgreSQL Dialect] PostgreSQL の CREATE OR REPLACE VIEW（#5407、コントリビューター: @griffio）
- [PostgreSQL Dialect] PostgreSQL の to_json（#5606、コントリビューター: @griffio）
- [PostgreSQL Dialect] PostgreSQL の numeric リゾルバー（#5399、コントリビューター: @griffio）
- [PostgreSQL Dialect] SQLite のウィンドウ関数（#2799、コントリビューター: @griffio）
- [PostgreSQL Dialect] PostgreSQL の SELECT DISTINCT ON（#5345、コントリビューター: @griffio）
- [PostgreSQL Dialect] ALTER TABLE ADD COLUMN IF NOT EXISTS（#5309、コントリビューター: @griffio）
- [PostgreSQL Dialect] PostgreSQL の非同期バインドパラメーター（#5313、コントリビューター: @griffio）
- [PostgreSQL Dialect] PostgreSQL のブール値リテラル（#5262、コントリビューター: @griffio）
- [PostgreSQL Dialect] PostgreSQL のウィンドウ関数（#5155、コントリビューター: @griffio）
- [PostgreSQL Dialect] PostgreSQL の isNull / isNotNull 型（#5173、コントリビューター: @griffio）
- [PostgreSQL Dialect] PostgreSQL の SELECT DISTINCT（#5172、コントリビューター: @griffio）
- [Paging Extension] Paging の初回ロード更新を修正（#5615、コントリビューター: @evant）
- [Paging Extension] macOS ネイティブターゲットを追加（#5324、コントリビューター: @vitorhugods）
- [IntelliJ Plugin] K2 のサポート

## [2.0.2] - 2024-04-05 {id="202-2024-04-05"}
[2.0.2]: https://github.com/sqldelight/sqldelight/releases/tag/2.0.2

### 追加 {id="added_7"}
- [PostgreSQL Dialect] PostgreSQL の STRING_AGG 関数を追加（#4950、コントリビューター: @anddani）
- [PostgreSQL Dialect] PG 方言に SET 文を追加（#4927、コントリビューター: @de-luca）
- [PostgreSQL Dialect] PostgreSQL の ALTER COLUMN シーケンスパラメーターを追加（#4916、コントリビューター: @griffio）
- [PostgreSQL Dialect] INSERT 文における PostgreSQL の ALTER COLUMN DEFAULT のサポートを追加（#4912、コントリビューター: @griffio）
- [PostgreSQL Dialect] PostgreSQL の ALTER SEQUENCE および DROP SEQUENCE を追加（#4920、コントリビューター: @griffio）
- [PostgreSQL Dialect] PostgreSQL の正規表現関数の定義を追加（#5025、コントリビューター: @MariusVolkhart）
- [PostgreSQL Dialect] GIN の文法を追加（#5027、コントリビューター: @griffio）

### 変更 {id="changed_7"}
- [IDE Plugin] 最小バージョンを 2023.1 / Android Studio Iguana に変更
- [Compiler] encapsulatingType における型の null 許容性のオーバーライドを許可（#4882、コントリビューター: @eygraber）
- [Compiler] SELECT * の列名をインライン化
- [Gradle Plugin] processIsolation への移行（#5068、コントリビューター: @nwagu）
- [Android Runtime] Android の minSDK を 21 に引き上げ（#5094、コントリビューター: @hfhbd）
- [Drivers] 方言の開発者向けに、より多くの JDBC/R2DBC ステートメントメソッドを公開（#5098、コントリビューター: @hfhbd）

### 修正 {id="fixed_8"}
- [PostgreSQL Dialect] PostgreSQL の ALTER TABLE ALTER COLUMN を修正（#4868、コントリビューター: @griffio）
- [PostgreSQL Dialect] テーブルモデルでインポートが欠落していた 4448 を修正（#4885、コントリビューター: @griffio）
- [PostgreSQL Dialect] PostgreSQL のデフォルト制約関数に関する 4932 を修正（#4934、コントリビューター: @griffio）
- [PostgreSQL Dialect] マイグレーション中の ALTER TABLE RENAME COLUMN におけるクラスキャストエラー 4879 を修正（#4880、コントリビューター: @griffio）
- [PostgreSQL Dialect] PostgreSQL の CREATE EXTENSION に関する 4474 を修正（#4541、コントリビューター: @griffio）
- [PostgreSQL Dialect] PostgreSQL の PRIMARY KEY 追加時の non-nullable 型に関する 5018 を修正（#5020、コントリビューター: @griffio）
- [PostgreSQL Dialect] 集約式に関する 4703 を修正（#5071、コントリビューター: @griffio）
- [PostgreSQL Dialect] PostgreSQL の JSON に関する 5028 を修正（#5030、コントリビューター: @griffio）
- [PostgreSQL Dialect] PostgreSQL の JSON 演算子に関する 5040 を修正（#5041、コントリビューター: @griffio）
- [PostgreSQL Dialect] 5040 の JSON 演算子のバインディングを修正（#5100、コントリビューター: @griffio）
- [PostgreSQL Dialect] tsvector に関する 5082 を修正（#5104、コントリビューター: @griffio）
- [PostgreSQL Dialect] PostgreSQL の UPDATE FROM 文における列の隣接性に関する 5032 を修正（#5035、コントリビューター: @griffio）
- [SQLite Dialect] SQLite の ALTER TABLE RENAME COLUMN に関する 4897 を修正（#4899、コントリビューター: @griffio）
- [IDE Plugin] エラーハンドラーのクラッシュを修正（#4988、コントリビューター: @aperfilyev）
- [IDE Plugin] IDEA 2023.3 で BugSnag の初期化に失敗する問題を修正（コントリビューター: @aperfilyev）
- [IDE Plugin] プラグイン経由で IntelliJ 内の .sq ファイルを開いた際の PluginException を修正（コントリビューター: @aperfilyev）
- [IDE Plugin] すでにプラグインの依存関係として存在するため、kotlin-stdlib を IntelliJ プラグイン内にバンドルしないように変更（#5126）
- [IDE Plugin] stream の代わりに extensions 配列を使用するように修正（#5127）

## [2.0.1] - 2023-12-01 {id="201-2023-12-01"}
[2.0.1]: https://github.com/sqldelight/sqldelight/releases/tag/2.0.1

### 追加 {id="added_8"}
- [Compiler] SELECT 実行時の複数列式（multi-column-expr）のサポートを追加（#4453、コントリビューター: @Adriel-M）
- [PostgreSQL Dialect] PostgreSQL の CREATE INDEX CONCURRENTLY のサポートを追加（#4531、コントリビューター: @griffio）
- [PostgreSQL Dialect] PostgreSQL の CTE（共通テーブル式）の補助文が互いを参照できるように変更（#4493、コントリビューター: @griffio）
- [PostgreSQL Dialect] binary expr および sum に対する PostgreSQL 型のサポートを追加（#4539、コントリビューター: @Adriel-M）
- [PostgreSQL Dialect] PostgreSQL の SELECT DISTINCT ON 構文のサポートを追加（#4584、コントリビューター: @griffio）
- [PostgreSQL Dialect] SELECT 文における PostgreSQL の JSON 関数のサポートを追加（#4590、コントリビューター: @MariusVolkhart）
- [PostgreSQL Dialect] PostgreSQL の generate_series 関数を追加（#4717、コントリビューター: @griffio）
- [PostgreSQL Dialect] PostgreSQL の文字列関数の定義を追加（#4752、コントリビューター: @MariusVolkhart）
- [PostgreSQL Dialect] min および max 集約関数に PostgreSQL の DATE 型を追加（#4816、コントリビューター: @anddani）
- [PostgreSQL Dialect] SqlBinaryExpr に PostgreSQL の時間型を追加（#4657、コントリビューター: @griffio）
- [PostgreSQL Dialect] PG 方言に TRUNCATE を追加（#4817、コントリビューター: @de-luca）
- [SQLite 3.35 Dialect] 順番に評価される複数の ON CONFLICT 句を許可（#4551、コントリビューター: @griffio）
- [JDBC Driver] より快適に SQL を編集できるように Language アノテーションを追加（#4602、コントリビューター: @MariusVolkhart）
- [Native Driver] Native ドライバー: linuxArm64 のサポートを追加（#4792、コントリビューター: @hfhbd）
- [Android Driver] AndroidSqliteDriver に windowSizeBytes パラメーターを追加（#4804、コントリビューター: @BoD）
- [Paging3 Extension] 機能追加: OffsetQueryPagingSource に initialOffset を追加（#4802、コントリビューター: @MohamadJaara）

### 変更 {id="changed_8"}
- [Compiler] 適切な場合は Kotlin の型を優先するように変更（#4517、コントリビューター: @eygraber）
- [Compiler] 値型の挿入を行う際は常に列名を含めるように変更（#4864）
- [PostgreSQL Dialect] PostgreSQL 方言から実験的（experimental）ステータスを削除（#4443、コントリビューター: @hfhbd）
- [PostgreSQL Dialect] PostgreSQL の型に関するドキュメントを更新（#4569、コントリビューター: @MariusVolkhart）
- [R2DBC Driver] PostgreSQL での整数データ型の処理パフォーマンスを最適化（#4588、コントリビューター: @MariusVolkhart）

### 削除 {id="removed"}
- [SQLite Javascript Driver] sqljs-driver を削除（#4613、#4670、コントリビューター: @dellisd）

### 修正 {id="fixed_9"}
- [Compiler] パラメーターを持たず値を返すグループ化文のコンパイルを修正（#4699、コントリビューター: @griffio）
- [Compiler] SqlBinaryExpr を使用した引数のバインディングを修正（#4604、コントリビューター: @griffio）
- [IDE Plugin] 設定されている場合は IDEA プロジェクトの JDK を使用するように修正（#4689、コントリビューター: @griffio）
- [IDE Plugin] IDEA 2023.2 以降での「Unknown element type: TYPE_NAME」エラーを修正（#4727）
- [IDE Plugin] 2023.2 とのいくつかの互換性の問題を修正
- [Gradle Plugin] Gradle の verifyMigrationTask タスクのドキュメントを修正（#4713、コントリビューター: @joshfriend）
- [Gradle Plugin] データベースの検証前に生成を促す Gradle タスクの出力メッセージを追加（#4684、コントリビューター: @jingwei99）
- [PostgreSQL Dialect] PostgreSQL の列を複数回リネームする処理を修正（#4566、コントリビューター: @griffio）
- [PostgreSQL Dialect] PostgreSQL の ALTER COLUMN の null 許容性に関する 4714 を修正（#4831、コントリビューター: @griffio）
- [PostgreSQL Dialect] ALTER TABLE ALTER COLUMN に関する 4837 を修正（#4846、コントリビューター: @griffio）
- [PostgreSQL Dialect] PostgreSQL のシーケンスに関する 4501 を修正（#4528、コントリビューター: @griffio）
- [SQLite Dialect] 列式での JSON 二項演算子の使用を許可（#4776、コントリビューター: @eygraber）
- [SQLite Dialect] 同名の列が複数見つかった場合の UPDATE FROM の誤検知を修正（#4777、コントリビューター: @eygraber）
- [Native Driver] 名前付きインメモリデータベースのサポート（#4662、コントリビューター: @05nelsonm）
- [Native Driver] クエリリスナーのコレクションに対するスレッド安全性を確保（#4567、コントリビューター: @kpgalligan）
- [JDBC Driver] ConnectionManager における接続リークを修正（#4589、コントリビューター: @MariusVolkhart）
- [JDBC Driver] ConnectionManager タイプを選択する際の JdbcSqliteDriver の URL パースを修正（#4656、コントリビューター: @05nelsonm）

## [2.0.0] - 2023-07-26 {id="200-2023-07-26"}
[2.0.0]: https://github.com/sqldelight/sqldelight/releases/tag/2.0.0

### 追加 {id="added_9"}
- [MySQL Dialect] MySQL: IF 式における timestamp/bigint のサポート（#4329、コントリビューター: @shellderp）
- [MySQL Dialect] MySQL: NOW の追加（#4431、コントリビューター: @hfhbd）
- [Web Driver] NPM パッケージの公開を有効化（#4364）
- [IDE Plugin] Gradle ツール接続に失敗した際にスタックトレースを表示できるように変更（#4383）

### 変更 {id="changed_9"}
- [Sqlite Driver] JdbcSqliteDriver におけるスキーママイグレーションの利用を簡素化（#3737、コントリビューター: @morki）
- [R2DBC Driver] 真の非同期 R2DBC カーソルを実装（#4387、コントリビューター: @hfhbd）

### 修正 {id="fixed_10"}
- [IDE Plugin] 必要になるまでデータベースプロジェクトサービスをインスタンス化しないように修正（#4382）
- [IDE Plugin] 使用箇所の検索（Find Usages）中のプロセスキャンセルを適切に処理（#4340）
- [IDE Plugin] 非同期コードの IDE 生成を修正（#4406）
- [IDE Plugin] パッケージ構造の組み立てを 1 回限りの計算とし、EDT 外で行うように移動（#4417）
- [IDE Plugin] 2023.2 における Kotlin 型解決で正しいスタブインデックスキーを使用するように修正（#4416）
- [IDE Plugin] 検索を実行する前にインデックスの準備完了を待つように修正（#4419）
- [IDE Plugin] インデックスが利用できない場合は Goto を実行しないように修正（#4420）
- [Compiler] グループ化されたステートメントの結果式を修正（#4378）
- [Compiler] 仮想テーブルをインターフェース型として使用しないように修正（#4427、コントリビューター: @hfhbd）

## [2.0.0-rc02] - 2023-06-27 {id="200-rc02-2023-06-27"}
[2.0.0-rc02]: https://github.com/sqldelight/sqldelight/releases/tag/2.0.0-rc02

### 追加 {id="added_10"}
- [MySQL Dialect] 小文字の日付型、および日付型に対する min と max のサポート（#4243、コントリビューター: @shellderp）
- [MySQL Dialect] binary expr および sum に対する MySQL 型のサポート（#4254、コントリビューター: @shellderp）
- [MySQL Dialect] 表示幅（display width）を持たない符号なし整数のサポート（#4306、コントリビューター: @shellderp）
- [MySQL Dialect] LOCK IN SHARED MODE のサポート
- [PostgreSQL Dialect] min / max にブール値と Timestamp を追加（#4245、コントリビューター: @griffio）
- [PostgreSQL Dialect] PostgreSQL: ウィンドウ関数のサポートを追加（#4283、コントリビューター: @hfhbd）
- [Runtime] runtime に linuxArm64、androidNative、watchosDeviceArm ターゲットを追加（#4258、コントリビューター: @hfhbd）
- [Paging Extension] paging extension に linux および mingw x64 ターゲットを追加（#4280、コントリビューター: @chippman）

### 変更 {id="changed_10"}
- [Gradle Plugin] Android API 34 の方言サポートを自動化（#4251）
- [Paging Extension] QueryPagingSource での SuspendingTransacter のサポートを追加（#4292、コントリビューター: @daio）
- [Runtime] addListener API を改善（#4244、コントリビューター: @hfhbd）
- [Runtime] マイグレーションバージョンとして Long を使用するように変更（#4297、コントリビューター: @hfhbd）

### 修正 {id="fixed_11"}
- [Gradle Plugin] 生成されたソースに安定した出力パスを使用するように修正（#4269、コントリビューター: @joshfriend）
- [Gradle Plugin] Gradle の細かな調整（#4222、コントリビューター: @3flex）

## [2.0.0-rc01] - 2023-05-29 {id="200-rc01-2023-05-29"}
[2.0.0-rc01]: https://github.com/sqldelight/sqldelight/releases/tag/2.0.0-rc01

### 追加 {id="added_11"}
- [Paging] paging extensions に JS ブラウザターゲットを追加（#3843、コントリビューター: @sproctor）
- [Paging] androidx-paging3 エクステンションに iosSimulatorArm64 ターゲットを追加（#4117）
- [PostgreSQL Dialect] gen_random_uuid() のサポートとテストを追加（#3855、コントリビューター: @davidwheeler123）
- [PostgreSQL Dialect] PostgreSQL の ALTER TABLE ADD CONSTRAINT（#4116、コントリビューター: @griffio）
- [PostgreSQL Dialect] ALTER TABLE ADD CONSTRAINT CHECK（#4120、コントリビューター: @griffio）
- [PostgreSQL Dialect] PostgreSQL の文字列長関数の追加（#4121、コントリビューター: @griffio）
- [PostgreSQL Dialect] PostgreSQL の列デフォルト INTERVAL を追加（#4142、コントリビューター: @griffio）
- [PostgreSQL Dialect] PostgreSQL の INTERVAL 列の結果を追加（#4152、コントリビューター: @griffio）
- [PostgreSQL Dialect] PostgreSQL の ALTER COLUMN を追加（#4165、コントリビューター: @griffio）
- [PostgreSQL Dialect] PostgreSQL: date_part の追加（#4198、コントリビューター: @hfhbd）
- [MySQL Dialect] SQL 文字長関数の追加（#4134、コントリビューター: @griffio）
- [IDE Plugin] sqldelight ディレクトリの候補表示を追加（#3976、コントリビューター: @aperfilyev）
- [IDE Plugin] プロジェクトツリー内の中間パッケージをコンパクトに表示（#3992、コントリビューター: @aperfilyev）
- [IDE Plugin] JOIN 句の補完を追加（#4086、コントリビューター: @aperfilyev）
- [IDE Plugin] ビュー作成のインテンションとライブテンプレートを追加（#4074、コントリビューター: @aperfilyev）
- [IDE Plugin] DELETE または UPDATE 内での WHERE の欠落に関する警告を追加（#4058、コントリビューター: @aperfilyev）
- [Gradle Plugin] 型安全なプロジェクトアクセサー（Type-safe Project Accessors）を有効化（#4005、コントリビューター: @hfhbd）

### 変更 {id="changed_11"}
- [Gradle Plugin] ServiceLoader メカニズムを使用して VerifyMigrationTask に DriverInitializer を登録できるように変更（#3986、コントリビューター: @C2H6O）
- [Gradle Plugin] 明示的なコンパイラ環境を作成（#4079、コントリビューター: @hfhbd）
- [JS Driver] Web Worker ドライバーを別個のアーティファクトに分割
- [JS Driver] JsWorkerSqlCursor を公開しないように変更（#3874、コントリビューター: @hfhbd）
- [JS Driver] sqljs ドライバーの公開を無効化（#4108）
- [Runtime] 同期ドライバーには同期スキーマイニシャライザーが必要であることを強制（#4013）
- [Runtime] カーソルの非同期サポートを改善（#4102）
- [Runtime] 非推奨となったターゲットを削除（#4149、コントリビューター: @hfhbd）
- [Runtime] 古いメモリモデル（MM）のサポートを削除（#4148、コントリビューター: @hfhbd）

### 修正 {id="fixed_12"}
- [R2DBC Driver] R2DBC: ドライバーのクローズを await するように修正（#4139、コントリビューター: @hfhbd）
- [Compiler] データベースの create(SqlDriver) にマイグレーションからの PRAGMA を含めるように修正（#3845、コントリビューター: @MariusVolkhart）
- [Compiler] RETURNING 句のコード生成を修正（#3872、コントリビューター: @MariusVolkhart）
- [Compiler] 仮想テーブルの型を生成しないように修正（#4015）
- [Gradle Plugin] Gradle プラグインの利便性に関する細かな改善（#3930、コントリビューター: @zacsweers）
- [IDE Plugin] 未解決の Kotlin の型を修正（#3924、コントリビューター: @aperfilyev）
- [IDE Plugin] ワイルドカード展開インテンションが修飾子付きで動作するように修正（#3979、コントリビューター: @aperfilyev）
- [IDE Plugin] java home がない場合は利用可能な JDK を使用するように修正（#3925、コントリビューター: @aperfilyev）
- [IDE Plugin] パッケージ名に対する使用箇所の検索（Find Usages）を修正（#4010）
- [IDE Plugin] 無効な要素に対して自動インポートを表示しないように修正（#4008）
- [IDE Plugin] 方言が欠落している場合は解決を実行しないように修正（#4009）
- [IDE Plugin] 無効化された状態での IDE のコンパイラ実行を無視するように修正（#4016）
- [IDE Plugin] IntelliJ 2023.1 のサポートを追加（#4037、コントリビューター: @madisp）
- [IDE Plugin] 列名のリネーム時に名前付き引数の使用箇所もリネームするように修正（#4027、コントリビューター: @aperfilyev）
- [IDE Plugin] マイグレーション追加ポップアップを修正（#4105、コントリビューター: @aperfilyev）
- [IDE Plugin] マイグレーションファイル内で SchemaNeedsMigrationInspection を無効化（#4106、コントリビューター: @aperfilyev）
- [IDE Plugin] マイグレーション生成時に型名ではなく SQL の列名を使用するように修正（#4112、コントリビューター: @aperfilyev）

## [2.0.0-alpha05] - 2023-01-20 {id="200-alpha05-2023-01-20"}
[2.0.0-alpha05]: https://github.com/sqldelight/sqldelight/releases/tag/2.0.0-alpha05

### 追加 {id="added_12"}
- [Paging] マルチプラットフォーム向け Paging エクステンション（コントリビューター: @jeffdgr8）
- [Runtime] Listener インターフェースに fun 修飾子を追加
- [SQLite Dialect] SQLite 3.33 のサポート（UPDATE FROM）を追加（コントリビューター: @eygraber）
- [PostgreSQL Dialect] PostgreSQL での UPDATE FROM のサポート（コントリビューター: @eygraber）

### 変更 {id="changed_12"}
- [RDBC Driver] 接続を公開（コントリビューター: @hfhbd）
- [Runtime] マイグレーションのコールバックをメインの `migrate` 関数内に移動
- [Gradle Plugin] ダウンストリームプロジェクトから Configuration を隠蔽
- [Gradle Plugin] IntelliJ のみをシェーディングするように変更（コントリビューター: @hfhbd）
- [Gradle Plugin] Kotlin 1.8.0-Beta をサポートし、複数バージョンの Kotlin テストを追加（コントリビューター: @hfhbd）

### 修正 {id="fixed_13"}
- [RDBC Driver] 代わりに javaObjectType を使用するように修正（コントリビューター: @hfhbd）
- [RDBC Driver] bindStatement におけるプリミティブの null 値を修正（コントリビューター: @hfhbd）
- [RDBC Driver] R2DBC 1.0 のサポート（コントリビューター: @hfhbd）
- [PostgreSQL Dialect] PostgreSQL: 型パラメーターを持たない配列を修正（コントリビューター: @hfhbd）
- [IDE Plugin] IntelliJ を 221.6008.13 にアップデート（コントリビューター: @hfhbd）
- [Compiler] 純粋なビューから再帰的な元のテーブルを解決するように修正（コントリビューター: @hfhbd）
- [Compiler] テーブルの外部キー句から値クラスを使用するように修正（コントリビューター: @hfhbd）
- [Compiler] 括弧のないバインド式をサポートするように SelectQueryGenerator を修正（コントリビューター: @bellatoris）
- [Compiler] トランザクション使用時における ${name}Indexes 変数の重複生成を修正（コントリビューター: @sachera）

## [1.5.5] - 2023-01-20 {id="155-2023-01-20"}
[1.5.5]: https://github.com/sqldelight/sqldelight/releases/tag/1.5.5

これは Kotlin 1.8 および IntelliJ 2021+ 向けの互換性リリースであり、JDK 17 をサポートしています。

## [1.5.4] - 2022-10-06 {id="154-2022-10-06"}
[1.5.4]: https://github.com/sqldelight/sqldelight/releases/tag/1.5.4

これは Kotlin 1.7.20 および AGP 7.3.0 向けの互換性アップデートです。

## [2.0.0-alpha04] - 2022-10-03 {id="200-alpha04-2022-10-03"}
[2.0.0-alpha04]: https://github.com/sqldelight/sqldelight/releases/tag/2.0.0-alpha04

### 破壊的変更 {id="breaking-changes"}

- Paging 3 エクステンションの API が変更され、count には int 型のみが許可されるようになりました。
- coroutines エクステンションでディスパッチャーのデフォルト値が廃止され、明示的に渡すことが必須になりました。
- Dialect クラスと Driver クラスが final になったため、拡張の際は継承ではなく委譲（delegation）を使用してください。

### 追加 {id="added_13"}
- [HSQL Dialect] Hsql: INSERT 内で生成される列に対する DEFAULT の使用をサポート（#3372、コントリビューター: @hfhbd）
- [PostgreSQL Dialect] PostgreSQL: INSERT 内で生成される列に対する DEFAULT の使用をサポート（#3373、コントリビューター: @hfhbd）
- [PostgreSQL Dialect] PostgreSQL に NOW() を追加（#3403、コントリビューター: @hfhbd）
- [PostgreSQL Dialect] PostgreSQL に NOT 演算子を追加（#3504、コントリビューター: @hfhbd）
- [Paging] *QueryPagingSource への CoroutineContext の引き渡しを許可（#3384）
- [Gradle Plugin] 方言向けのバージョンカタログサポートを改善（#3435）
- [Native Driver] NativeSqliteDriver の DatabaseConfiguration 作成にフックするコールバックを追加（#3512、コントリビューター: @svenjacobs）

### 変更 {id="changed_13"}
- [Paging] KeyedQueryPagingSource をベースとする QueryPagingSource 関数にデフォルトのディスパッチャーを追加（#3385）
- [Paging] OffsetQueryPagingSource が Int のみで動作するように変更（#3386）
- [Async Runtime] await* を親クラスの ExecutableQuery に移動（#3524、コントリビューター: @hfhbd）
- [Coroutines Extensions] Flow エクステンションのデフォルト引数を削除（#3489）

### 修正 {id="fixed_14"}
- [Gradle Plugin] Kotlin 1.7.20 にアップデート（#3542、コントリビューター: @zacsweers）
- [R2DBC Driver] 常に値を送信するとは限らない R2DBC の変更に追従（#3525、コントリビューター: @hfhbd）
- [HSQL Dialect] Hsql 使用時に失敗していた SQLite の VerifyMigrationTask を修正（#3380、コントリビューター: @hfhbd）
- [Gradle Plugin] 遅延構成（Lazy Configuration）API を使用するようにタスクを変換（コントリビューター: @3flex）
- [Gradle Plugin] Kotlin 1.7.20 での NPE を回避（#3398、コントリビューター: @ZacSweers）
- [Gradle Plugin] マイグレーション統合タスクの説明を修正（#3449）
- [IDE Plugin] 新しい Kotlin プラグインでの NoSuchFieldError を修正（#3422、コントリビューター: @madisp）
- [IDE Plugin] IDEA: UnusedQueryInspection - ArrayIndexOutOfBoundsException を修正（#3427、コントリビューター: @vanniktech）
- [IDE Plugin] 古い Kotlin プラグインの参照にリフレクションを使用するように変更
- [Compiler] 拡張関数を持つカスタム方言がインポートを生成しないように修正（#3338、コントリビューター: @hfhbd）
- [Compiler] CodeBlock.of("${CodeBlock.toString()}") のエスケープを修正（#3340、コントリビューター: @hfhbd）
- [Compiler] マイグレーション内の非同期 execute 文を await するように修正（#3352）
- [Compiler] AS を修正（#3370、コントリビューター: @hfhbd）
- [Compiler] `getObject` メソッドが実際の型の自動補完をサポート（#3401、コントリビューター: @robxyy）
- [Compiler] 非同期のグループ化された returning 文のコード生成を修正（#3411）
- [Compiler] 可能であればバインドパラメーターの Kotlin 型を推論し、不可能な場合はより分かりやすいエラーメッセージで失敗するように修正（#3413、コントリビューター: @hfhbd）
- [Compiler] ABS("foo") を許可しないように修正（#3430、コントリビューター: @hfhbd）
- [Compiler] 他のパラメーターからの Kotlin 型の推論をサポート（#3431、コントリビューター: @hfhbd）
- [Compiler] 常にデータベース実装を作成するように修正（#3540、コントリビューター: @hfhbd）
- [Compiler] javaDoc を緩和し、カスタムマッパー関数にも追加（#3554、コントリビューター: @hfhbd）
- [Compiler] バインディング内の DEFAULT を修正（コントリビューター: @hfhbd）
- [Paging] Paging 3 を修正（#3396）
- [Paging] Long による OffsetQueryPagingSource の構築を許可（#3409）
- [Paging] Dispatchers.Main を静的にスワップしないように修正（#3428）

## [2.0.0-alpha03] - 2022-06-17 {id="200-alpha03-2022-06-17"}
[2.0.0-alpha03]: https://github.com/sqldelight/sqldelight/releases/tag/2.0.0-alpha03

### 破壊的変更 {id="breaking-changes_1"}

- 方言（Dialect）は、通常の Gradle 依存関係のように参照されるようになりました。
```groovy
sqldelight {
  MyDatabase {
    dialect("app.cash.sqldelight:postgres-dialect:2.0.0-alpha03")
  }
}
```
- `AfterVersionWithDriver` 型が削除され、常にドライバーを保持するようになった `AfterVersion` に統合されました。
- `Schema` 型は `SqlDriver` のサブタイプではなくなりました。
- `PreparedStatement` API は、0 から始まるインデックス（0-based index）で呼び出されるようになりました。

### 追加 {id="added_14"}
- [IDE Plugin] 実行中のデータベースに対して SQLite、MySQL、および PostgreSQL のコマンドを実行するサポートを追加（#2718、コントリビューター: @aperfilyev）
- [IDE Plugin] Android Studio の Database Inspector のサポートを追加（#3107、コントリビューター: @aperfilyev）
- [Runtime] 非同期ドライバーのサポートを追加（#3168、コントリビューター: @dellisd）
- [Native Driver] 新しい Kotlin/Native メモリモデルをサポート（#3177、コントリビューター: @kpgalligan）
- [JS Driver] SqlJs ワーカー用のドライバーを追加（#3203、コントリビューター: @dellisd）
- [Gradle Plugin] SQLDelight タスクのクラスパスを公開
- [Gradle Plugin] マイグレーションを統合（squash）する Gradle タスクを追加
- [Gradle Plugin] マイグレーションチェック中にスキーマ定義を無視するフラグを追加
- [MySQL Dialect] MySQL での FOR SHARE および FOR UPDATE のサポート（#3098）
- [MySQL Dialect] MySQL インデックスヒントのサポート（#3099）
- [PostgreSQL Dialect] date_trunc を追加（#3295、コントリビューター: @hfhbd）
- [JSON Extensions] JSON テーブル関数のサポート（#3090）

### 変更 {id="changed_14"}
- [Runtime] ドライバーを持たない AfterVersion 型を削除（#3091）
- [Runtime] Schema 型をトップレベルに移動
- [Runtime] サードパーティの実装をサポートするため、方言とリゾルバーをオープンに変更（#3232、コントリビューター: @hfhbd）
- [Compiler] 失敗レポートにコンパイルに使用された方言を含めるように変更（#3086）
- [Compiler] 未使用のアダプターをスキップ（#3162、コントリビューター: @eygraber）
- [Compiler] PreparedStatement で 0 始まりのインデックスを使用（#3269、コントリビューター: @hfhbd）
- [Gradle Plugin] 方言の指定を文字列ではなく適切な Gradle 依存関係に変更（#3085）
- [Gradle Plugin] Gradle 検証タスク: データベースファイルが存在しない場合に例外をスロー（#3126、コントリビューター: @vanniktech）

### 修正 {id="fixed_15"}
- [Gradle Plugin] Gradle プラグインの軽微なクリーンアップと調整（#3171、コントリビューター: @3flex）
- [Gradle Plugin] 生成ディレクトリに AGP の文字列を使用しないように修正
- [Gradle Plugin] AGP の namespace 属性を使用するように修正（#3220）
- [Gradle Plugin] Gradle プラグインのランタイム依存関係に kotlin-stdlib を追加しないように修正（#3245、コントリビューター: @mbonnin）
- [Gradle Plugin] マルチプラットフォーム構成を簡素化（#3246、コントリビューター: @mbonnin）
- [Gradle Plugin] JS のみのプロジェクトをサポート（#3310、コントリビューター: @hfhbd）
- [IDE Plugin] Gradle Tooling API に java home を使用するように修正（#3078）
- [IDE Plugin] IDE プラグイン内で適切な ClassLoader 上に JDBC ドライバーをロードするように修正（#3080）
- [IDE Plugin] 既存の PSI 変更中のエラーを回避するため、無効化する前にファイル要素を null としてマークするように修正（#3082）
- [IDE Plugin] ALTER TABLE 文で新しいテーブル名の使用箇所を検索する際にクラッシュしないように修正（#3106）
- [IDE Plugin] インスペクターを最適化し、予期される例外タイプでは通知なしで失敗できるように修正（#3121）
- [IDE Plugin] 生成ディレクトリであるべきファイルを削除するように修正（#3198）
- [IDE Plugin] not-safe 演算子の呼び出しを修正
- [Compiler] RETURNING 文を伴う UPDATE および DELETE が確実にクエリを実行するように修正（#3084）
- [Compiler] 複合 SELECT における引数の型を正しく推論するように修正（#3096）
- [Compiler] 共通テーブル式（CTE）はデータクラスを生成しないため、それらを返さないように修正（#3097）
- [Compiler] 最上位のマイグレーションファイルをより高速に検出するように修正（#3108）
- [Compiler] パイプ演算子で null 許容性を適切に継承するように修正
- [Compiler] ANSI SQL の iif 関数をサポート
- [Compiler] 空のクエリファイルを生成しないように修正（#3300、コントリビューター: @hfhbd）
- [Compiler] クエスチョンマークのみのアダプターを修正（#3314、コントリビューター: @hfhbd）
- [PostgreSQL Dialect] PostgreSQL の主キー列が常に非 null になるように修正（#3092）
- [PostgreSQL Dialect] 複数テーブルで同名の COPY を修正（#3297、コントリビューター: @hfhbd）
- [SQLite 3.35 Dialect] 変更されたテーブルからインデックス付きの列を削除する場合にのみエラーを表示するように修正（#3158、コントリビューター: @eygraber）

## [2.0.0-alpha02] - 2022-04-13 {id="200-alpha02-2022-04-13"}
[2.0.0-alpha02]: https://github.com/sqldelight/sqldelight/releases/tag/2.0.0-alpha02

### 破壊的変更 {id="breaking-changes_2"}

- `app.cash.sqldelight.runtime.rx` をすべて `app.cash.sqldelight.rx2` に置き換える必要があります。

### 追加 {id="added_15"}
- [Compiler] グループ化されたステートメントの最後での returning をサポート
- [Compiler] 方言モジュールによるコンパイラ拡張をサポートし、SQLite JSON 拡張を追加（#1379、#2087）
- [Compiler] 値を返す PRAGMA 文のサポート（#1106）
- [Compiler] マークされた列に対する値型の生成をサポート
- [Compiler] 楽観的ロックとバリデーションのサポートを追加（#1952）
- [Compiler] 複数行の更新文をサポート
- [PostgreSQL] PostgreSQL の RETURNING 文をサポート
- [PostgreSQL] PostgreSQL の日付型をサポート
- [PostgreSQL] PostgreSQL の INTERVAL をサポート
- [PostgreSQL] PostgreSQL のブール値をサポートし、ALTER TABLE での挿入を修正
- [PostgreSQL] PostgreSQL におけるオプションの LIMIT をサポート
- [PostgreSQL] PostgreSQL の BYTEA 型をサポート
- [PostgreSQL] PostgreSQL の serial 型のテストを追加
- [PostgreSQL] PostgreSQL の FOR UPDATE 構文をサポート
- [PostgreSQL] PostgreSQL の配列型をサポート
- [PostgreSQL] PostgreSQL における UUID 型の適切な保存と取得をサポート
- [PostgreSQL] PostgreSQL の NUMERIC 型をサポート（#1882）
- [PostgreSQL] 共通テーブル式（CTE）内での RETURNING クエリをサポート（#2471）
- [PostgreSQL] JSON 固有の演算子をサポート
- [PostgreSQL] PostgreSQL の COPY を追加（コントリビューター: @hfhbd）
- [MySQL] MySQL の REPLACE をサポート
- [MySQL] MySQL の NUMERIC/BigDecimal 型をサポート（#2051）
- [MySQL] MySQL の TRUNCATE 文をサポート
- [MySQL] MySQL における JSON 固有の演算子をサポート（コントリビューター: @eygraber）
- [MySQL] MySQL の INTERVAL をサポート（#2969、コントリビューター: @eygraber）
- [HSQL] HSQL のウィンドウ機能を追加
- [SQLite] WHERE 句内の nullable なパラメーターに対する等価性チェックを置き換えないように修正（#1490、コントリビューター: @eygraber）
- [SQLite] SQLite 3.35 の RETURNING 文をサポート（#1490、コントリビューター: @eygraber）
- [SQLite] GENERATED 句のサポート
- [SQLite] SQLite 3.38 方言のサポートを追加（コントリビューター: @eygraber）

### 変更 {id="changed_15"}
- [Compiler] 生成されたコードを少しクリーンアップ
- [Compiler] グループ化されたステートメント内でのテーブルパラメーターの使用を禁止（#1822）
- [Compiler] グループ化されたクエリをトランザクション内に配置（#2785）
- [Runtime] ドライバーの execute メソッドから更新された行数を返すように変更
- [Runtime] SqlCursor を接続にアクセスするクリティカルセクション内に限定（#2123、コントリビューター: @andersio）
- [Gradle Plugin] マイグレーション用にスキーマ定義を比較するように変更（#841）
- [PostgreSQL] PostgreSQL での二重引用符を禁止
- [MySQL] MySQL での == の使用に対してエラーを表示（#2673）

### 修正 {id="fixed_16"}
- [Compiler] 異なるテーブルの同一アダプター型が 2.0 alpha でコンパイルエラーを引き起こす問題を修正
- [Compiler] UPSERT 文のコンパイルに関する問題を修正（#2791）
- [Compiler] 複数のマッチが存在する場合、クエリ結果が SELECT 内のテーブルを使用するように修正（#1874、#2313）
- [Compiler] INSTEAD OF トリガーを持つビューの更新をサポート（#1018）
- [Compiler] 関数名における FROM および FOR の使用をサポート
- [Compiler] 関数式内で SEPARATOR キーワードを許可
- [Compiler] ORDER BY 内でエイリアスされたテーブルの ROWID にアクセスできない問題を修正
- [Compiler] MySQL の HAVING 句でエイリアスされた列名が認識されない問題を修正
- [Compiler] 誤った「Multiple columns found」エラーを修正
- [Compiler] PRAGMA locking_mode = EXCLUSIVE; を設定できない問題を修正
- [PostgreSQL] PostgreSQL の列名リネームを修正
- [MySQL] UNIX_TIMESTAMP、TO_SECONDS、JSON_ARRAYAGG MySQL 関数が認識されない問題を修正
- [SQLite] SQLite のウィンドウ機能を修正
- [IDE Plugin] 空のプログレスインジケーター内で Goto ハンドラーを実行するように修正（#2990）
- [IDE Plugin] プロジェクトが構成されていない場合はハイライトビジターを実行しないように修正（#2981、#2976）
- [IDE Plugin] 推移的に生成されたコードも IDE 内で確実に更新されるように修正（#1837）
- [IDE Plugin] 方言の更新時にインデックスを無効化するように修正

## [2.0.0-alpha01] - 2022-03-31 {id="200-alpha01-2022-03-31"}
[2.0.0-alpha01]: https://github.com/sqldelight/sqldelight/releases/tag/2.0.0-alpha01

これは 2.0 の最初のアルファリリースであり、いくつかの破壊的変更が含まれています。今後も ABI の破壊的変更が予定されているため、このリリースに依存するライブラリは公開しないでください（アプリケーションでの利用は問題ありません）。

### 破壊的変更 {id="breaking-changes_3"}

- まず、`com.squareup.sqldelight` のすべての出現箇所を `app.cash.sqldelight` に置き換える必要があります。
- 次に、`app.cash.sqldelight.android` のすべての出現箇所を `app.cash.sqldelight.driver.android` に置き換える必要があります。
- 3 つ目に、`app.cash.sqldelight.sqlite.driver` のすべての出現箇所を `app.cash.sqldelight.driver.jdbc.sqlite` に置き換える必要があります。
- 4 つ目に、`app.cash.sqldelight.drivers.native` のすべての出現箇所を `app.cash.sqldelight.driver.native` に置き換える必要があります。
- IDE プラグインは 2.X バージョンに更新する必要があります。これらは [alpha または eap チャンネル](https://plugins.jetbrains.com/plugin/8191-sqldelight/versions/alpha) で入手できます。
- 方言（Dialect）は、Gradle 内で指定する依存関係になりました。

```gradle
sqldelight {
  MyDatabase {
    packageName = "com.example"
    dialect = "app.cash.sqldelight:mysql-dialect:2.0.0-alpha01"
  }
}
```

現在サポートされている方言は、`mysql-dialect`、`postgresql-dialect`、`hsql-dialect`、`sqlite-3-18-dialect`、`sqlite-3-24-dialect`、`sqlite-3-25-dialect`、`sqlite-3-30-dialect`、および `sqlite-3-35-dialect` です。

- プリミティブ型は明示的にインポートする必要があります（例えば `INTEGER AS Boolean` の場合、`import kotlin.Boolean` を行う必要があります）。以前サポートされていた一部の型にはアダプターが必要になりました。大半の変換用プリミティブアダプターは `app.cash.sqldelight:primitive-adapters:2.0.0-alpha01` で提供されています（`Integer AS kotlin.Int` を行うための `IntColumnAdapter` など）。

### 追加 {id="added_16"}
- [IDE Plugin] マイグレーション候補の基本的な提示機能（コントリビューター: @aperfilyev）
- [IDE Plugin] インポートヒントアクションを追加（コントリビューター: @aperfilyev）
- [IDE Plugin] Kotlin クラスの補完を追加（コントリビューター: @aperfilyev）
- [Gradle Plugin] Gradle の型安全なプロジェクトアクセサー向けのショートカットを追加（コントリビューター: @hfhbd）
- [Compiler] 方言に基づいたコード生成のカスタマイズ（コントリビューター: @MariusVolkhart）
- [JDBC Driver] JdbcDriver に共通の型を追加（コントリビューター: @MariusVolkhart）
- [SQLite] SQLite 3.35 のサポートを追加（コントリビューター: @eygraber）
- [SQLite] ALTER TABLE DROP COLUMN のサポートを追加（コントリビューター: @eygraber）
- [SQLite] SQLite 3.30 方言のサポートを追加（コントリビューター: @eygraber）
- [SQLite] SQLite での NULLS FIRST/LAST のサポート（コントリビューター: @eygraber）
- [HSQL] HSQL での generated 句のサポートを追加（コントリビューター: @MariusVolkhart）
- [HSQL] HSQL での名前付きパラメーターのサポートを追加（コントリビューター: @MariusVolkhart）
- [HSQL] HSQL の insert クエリのカスタマイズ（コントリビューター: @MariusVolkhart）

### 変更 {id="changed_16"}
- [Everything] パッケージ名が com.squareup.sqldelight から app.cash.sqldelight に変更されました。
- [Runtime] 方言をそれぞれ独立した Gradle モジュールに分離
- [Runtime] ドライバー実装によるクエリ通知に切り替え
- [Runtime] デフォルトの列アダプターを別個のモジュールに抽出（#2056、#2060）
- [Compiler] 各モジュールで再実行するのではなく、モジュール側でクエリ実装を生成するように変更
- [Compiler] 生成されたデータクラスのカスタム toString 生成を削除（コントリビューター: @PaulWoitaschek）
- [JS Driver] sqljs-driver から sql.js の依存関係を削除（コントリビューター: @dellisd）
- [Paging] Android Paging 2 エクステンションを削除
- [IDE Plugin] SQLDelight の同期中にエディターバナーを表示するように追加（#2511）
- [IDE Plugin] サポートされる IntelliJ の最小バージョンは 2021.1

### 修正 {id="fixed_17"}
- [Runtime] メモリアロケーションとポインタの追跡を減らすため、リスナーリストをフラット化（コントリビューター: @andersio）
- [IDE Plugin] エラー箇所へジャンプできるようにエラーメッセージを修正（コントリビューター: @hfhbd）
- [IDE Plugin] 不足していたインスペクションの説明を追加（#2768、コントリビューター: @aperfilyev）
- [IDE Plugin] GotoDeclarationHandler における例外を修正（#2531、#2688、#2804、コントリビューター: @aperfilyev）
- [IDE Plugin] import キーワードのハイライト（コントリビューター: @aperfilyev）
- [IDE Plugin] 未解決の Kotlin の型を修正（#1678、コントリビューター: @aperfilyev）
- [IDE Plugin] 未解決パッケージのハイライトを修正（#2543、コントリビューター: @aperfilyev）
- [IDE Plugin] プロジェクトインデックスがまだ初期化されていない場合は、不一致列のインスペクションを試行しないように修正
- [IDE Plugin] Gradle 同期が実行されるまでファイルインデックスを初期化しないように修正
- [IDE Plugin] Gradle 同期が開始された場合は SQLDelight のインポートをキャンセルするように修正
- [IDE Plugin] 元に戻す（Undo）アクションが実行されたスレッドの外部でデータベースを再生成するように修正
- [IDE Plugin] 参照を解決できない場合は空白の Java 型を使用するように修正
- [IDE Plugin] ファイルパース中は適切にメインスレッドから離脱し、書き込み時のみメインスレッドに戻るように修正
- [IDE Plugin] 古いバージョンの IntelliJ との互換性を改善（コントリビューター: @3flex）
- [IDE Plugin] より高速なアノテーション API を使用するように変更
- [Gradle Plugin] ランタイム追加時に JS/Android プラグインを明示的にサポート（コントリビューター: @ZacSweers）
- [Gradle Plugin] マイグレーションからスキーマを導出することなくマイグレーション出力タスクを登録するように修正（#2744、コントリビューター: @kevincianfarini）
- [Gradle Plugin] マイグレーションタスクがクラッシュした場合、実行時にクラッシュしたファイルを出力するように修正
- [Gradle Plugin] べき等な出力を保証するため、コード生成時にファイルをソートするように修正（コントリビューター: @ZacSweers）
- [Compiler] ファイルの反復処理により高速な API を使用し、PSI グラフ全体を走査しないように修正
- [Compiler] select 関数のパラメーターにキーワードマングリングを追加（#2759、コントリビューター: @aperfilyev）
- [Compiler] マイグレーションアダプターの packageName を修正（コントリビューター: @hfhbd）
- [Compiler] アノテーションを型ではなくプロパティに出力するように修正（#2798、コントリビューター: @aperfilyev）
- [Compiler] Query のサブタイプに渡す前に引数をソートするように修正（#2379、コントリビューター: @aperfilyev）

## [1.5.3] - 2021-11-23 {id="153-2021-11-23"}
[1.5.3]: https://github.com/sqldelight/sqldelight/releases/tag/1.5.3

### 追加 {id="added_17"}
- [JDBC Driver] サードパーティのドライバー実装向けに JdbcDriver をオープンに変更（#2672、コントリビューター: @hfhbd）
- [MySQL Dialect] 時間加算用の不足していた関数を追加（#2671、コントリビューター: @sdoward）
- [Coroutines Extension] coroutines-extensions に M1 ターゲットを追加（コントリビューター: @PhilipDukhov）

### 変更 {id="changed_17"}
- [Paging3 Extension] sqldelight-android-paging3 を AAR ではなく JAR として配布するように変更（#2634、コントリビューター: @julioromano）
- ソフトキーワードでもあるプロパティ名には、末尾にアンダースコアが付加されるようになりました（例: `value` は `value_` として公開されます）。

### 修正 {id="fixed_18"}
- [Compiler] 重複する配列パラメーターに対して変数を抽出しないように修正（コントリビューター: @aperfilyev）
- [Gradle Plugin] kotlin.mpp.enableCompatibilityMetadataVariant を追加（#2628、コントリビューター: @martinbonnin）
- [IDE Plugin] 使用箇所の検索（Find Usages）処理に Read Action が必要だった問題を修正

## [1.5.2] - 2021-10-12 {id="152-2021-10-12"}
[1.5.2]: https://github.com/sqldelight/sqldelight/releases/tag/1.5.2

### 追加 {id="added_18"}
- [Gradle Plugin] HMPP（階層型マルチプラットフォームプロジェクト）のサポート（#2548、コントリビューター: @martinbonnin）
- [IDE Plugin] NULL 比較のインスペクションを追加（コントリビューター: @aperfilyev）
- [IDE Plugin] インスペクションの抑制機能（Suppressor）を追加（#2519、コントリビューター: @aperfilyev）
- [IDE Plugin] 名前付きパラメーターと位置指定パラメーターの混在に関するインスペクションを追加（コントリビューター: @aperfilyev）
- [SQLite Driver] mingwX86 ターゲットを追加（#2558、コントリビューター: @enginegl）
- [SQLite Driver] M1 ターゲットを追加
- [SQLite Driver] linuxX64 のサポートを追加（#2456、コントリビューター: @chippmann）
- [MySQL Dialect] MySQL に ROW_COUNT 関数を追加（#2523）
- [PostgreSQL Dialect] PostgreSQL の列リネーム、列削除（コントリビューター: @pabl0rg）
- [PostgreSQL Dialect] PostgreSQL の文法が CITEXT を認識しない問題を修正
- [PostgreSQL Dialect] TIMESTAMP WITH TIME ZONE および TIMESTAMPTZ を含めるように修正
- [PostgreSQL Dialect] PostgreSQL の GENERATED 列の文法を追加
- [Runtime] AfterVersion のパラメーターとして SqlDriver を提供（#2534、2614、コントリビューター: @ahmedre）

### 変更 {id="changed_18"}
- [Gradle Plugin] 明示的に Gradle 7.0 を要求するように変更（#2572、コントリビューター: @martinbonnin）
- [Gradle Plugin] VerifyMigrationTask が Gradle の最新性チェック（up-to-date checks）をサポートするように変更（#2533、コントリビューター: @3flex）
- [IDE Plugin] nullable な型と non-nullable な型を結合する際、「Join compares two columns of different types（JOIN が異なる型の 2 つの列を比較しています）」という警告を出さないように変更（#2550、コントリビューター: @pchmielowski）
- [IDE Plugin] 列型における小文字の 'as' に対するエラーメッセージを明確化（コントリビューター: @aperfilyev）

### 修正 {id="fixed_19"}
- [IDE Plugin] プロジェクトがすでに破棄されている場合は、新しい方言での再パースを行わないように修正（#2609）
- [IDE Plugin] 関連付けられた仮想ファイルが null の場合、モジュールも null になるよう修正（#2607）
- [IDE Plugin] 未使用クエリのインスペクション中にクラッシュするのを回避（#2610）
- [IDE Plugin] データベース同期の書き込みを Write Action 内で実行するように修正（#2605）
- [IDE Plugin] SQLDelight の同期スケジュールを IDE に委ねるように修正
- [IDE Plugin] JavaTypeMixin における NPE を修正（#2603、コントリビューター: @aperfilyev）
- [IDE Plugin] MismatchJoinColumnInspection における IndexOutOfBoundsException を修正（#2602、コントリビューター: @aperfilyev）
- [IDE Plugin] UnusedColumnInspection の説明を追加（#2600、コントリビューター: @aperfilyev）
- [IDE Plugin] PsiElement.generatedVirtualFiles を Read Action でラップするように修正（#2599、コントリビューター: @aperfilyev）
- [IDE Plugin] 不要な non-null キャストを削除（#2596）
- [IDE Plugin] 使用箇所の検索（Find Usages）で null を適切に処理するように修正（#2595）
- [IDE Plugin] Android 向けに生成されたファイルの IDE オートコンプリートを修正（#2573、コントリビューター: @martinbonnin）
- [IDE Plugin] SqlDelightGotoDeclarationHandler における NPE を修正（コントリビューター: @aperfilyev）
- [IDE Plugin] insert 文内の引数に含まれる Kotlin キーワードをマングリングするように修正（#2433、コントリビューター: @aperfilyev）
- [IDE Plugin] SqlDelightFoldingBuilder における NPE を修正（#2382、コントリビューター: @aperfilyev）
- [IDE Plugin] CopyPasteProcessor における ClassCastException をキャッチするように修正（#2369、コントリビューター: @aperfilyev）
- [IDE Plugin] 更新のライブテンプレートを修正（コントリビューター: @IliasRedissi）
- [IDE Plugin] インテンションアクションに説明を追加（#2489、コントリビューター: @aperfilyev）
- [IDE Plugin] テーブルが見つからない場合の CreateTriggerMixin における例外を修正（コントリビューター: @aperfilyev）
- [Compiler] テーブル作成文をトポロジカルソートするように修正
- [Compiler] ディレクトリに対して `forDatabaseFiles` コールバックを呼び出すのを停止（#2532）
- [Gradle Plugin] generateDatabaseInterface タスクの依存関係を潜在的なコンシューマーに伝播するように修正（#2518、コントリビューター: @martinbonnin）

## [1.5.1] - 2021-07-16 {id="151-2021-07-16"}
[1.5.1]: https://github.com/sqldelight/sqldelight/releases/tag/1.5.1

### 追加 {id="added_19"}
- [PostgreSQL Dialect] PostgreSQL の JSONB および ON CONFLICT DO NOTHING（コントリビューター: @satook）
- [PostgreSQL Dialect] PostgreSQL の ON CONFLICT (column, ...) DO UPDATE のサポートを追加（コントリビューター: @satook）
- [MySQL Dialect] MySQL の生成列（generated columns）をサポート（コントリビューター: @JGulbronson）
- [Native Driver] watchosX64 のサポートを追加
- [IDE Plugin] パラメーターの型とアノテーションを追加（コントリビューター: @aperfilyev）
- [IDE Plugin] 'select all' クエリを生成するアクションを追加（コントリビューター: @aperfilyev）
- [IDE Plugin] オートコンプリートで列の型を表示（コントリビューター: @aperfilyev）
- [IDE Plugin] オートコンプリートにアイコンを追加（コントリビューター: @aperfilyev）
- [IDE Plugin] 'select by primary key' クエリを生成するアクションを追加（コントリビューター: @aperfilyev）
- [IDE Plugin] 'insert into' クエリを生成するアクションを追加（コントリビューター: @aperfilyev）
- [IDE Plugin] 列名、ステートメント識別子、関数名に対するハイライトを追加（コントリビューター: @aperfilyev）
- [IDE Plugin] 残りのクエリ生成アクションを追加（#489、コントリビューター: @aperfilyev）
- [IDE Plugin] insert 文からのパラメーターヒントを表示（コントリビューター: @aperfilyev）
- [IDE Plugin] テーブルエイリアスのインテンションアクション（コントリビューター: @aperfilyev）
- [IDE Plugin] 列名修飾のインテンション（コントリビューター: @aperfilyev）
- [IDE Plugin] Kotlin プロパティへの宣言へジャンプ（Go to declaration）（コントリビューター: @aperfilyev）

### 変更 {id="changed_19"}
- [Native Driver] 可能な限りフリーズや共有可能データ構造を回避することにより、ネイティブトランザクションのパフォーマンスを改善（コントリビューター: @andersio）
- [Paging 3] Paging3 のバージョンを 3.0.0 安定版にアップデート
- [JS Driver] sql.js を 1.5.0 にアップグレード

### 修正 {id="fixed_20"}
- [JDBC SQLite Driver] ThreadLocal をクリアする前に接続の close() を呼び出すように修正（#2444、コントリビューター: @hannesstruss）
- [RX extensions] 購読/破棄の競合によるリークを修正（#2403、コントリビューター: @pyricau）
- [Coroutines extension] 通知前にクエリリスナーを確実に登録するように修正
- [Compiler] 一貫した Kotlin 出力ファイルを得られるよう notifyQueries をソート（コントリビューター: @thomascjy）
- [Compiler] select クエリクラスのプロパティに @JvmField アノテーションを付加しないように修正（コントリビューター: @eygraber）
- [IDE Plugin] インポートの最適化を修正（#2350、コントリビューター: @aperfilyev）
- [IDE Plugin] 未使用列のインスペクションを修正（コントリビューター: @aperfilyev）
- [IDE Plugin] インポートインスペクションおよびクラスアノテーターにネストされたクラスのサポートを追加（コントリビューター: @aperfilyev）
- [IDE Plugin] CopyPasteProcessor における NPE を修正（#2363、コントリビューター: @aperfilyev）
- [IDE Plugin] InlayParameterHintsProvider におけるクラッシュを修正（#2359、コントリビューター: @aperfilyev）
- [IDE Plugin] create table 文にテキストをコピー＆ペーストした際に空白行が挿入される問題を修正（#2431、コントリビューター: @aperfilyev）

## [1.5.0] - 2021-04-23 {id="150-2021-04-23"}
[1.5.0]: https://github.com/sqldelight/sqldelight/releases/tag/1.5.0

### 追加 {id="added_20"}
- [SQLite Javascript Driver] sqljs-driver の公開を有効化 (#1667 by @dellisd)
- [Paging3 Extension] Android Paging 3 ライブラリ用拡張 (#1786 by @kevincianfarini)
- [MySQL Dialect] MySQL の ON DUPLICATE KEY UPDATE 競合解決のサポートを追加 (by @rharter)
- [SQLite Dialect] SQLite offsets() のコンパイラサポートを追加 (by @qjroberts)
- [IDE Plugin] 未知の型に対するインポートのクイックフィックスを追加 (#683 by @aperfilyev)
- [IDE Plugin] 未使用のインポートのインスペクションを追加 (#1161 by @aperfilyev)
- [IDE Plugin] 未使用のクエリのインスペクションを追加 (by @aperfilyev)
- [IDE Plugin] 未使用のカラムのインスペクションを追加 (#569 by @aperfilyev)
- [IDE Plugin] コピー＆ペースト時に自動的にインポートを取り込む機能を追加 (#684 by @aperfilyev)
- [IDE Plugin] Gradle と IntelliJ プラグインのバージョン間に非互換性がある場合にバルーン通知を表示
- [IDE Plugin] Insert Into ... VALUES(?) のパラメータヒントを追加 (#506 by @aperfilyev)
- [IDE Plugin] インラインパラメータヒントを追加 (by @aperfilyev)
- [Runtime] コールバックを伴うマイグレーション実行用の API をランタイムに追加 (#1844)

### 変更 {id="changed_20"}
- [Compiler] "IS NOT NULL" クエリをスマートキャスト (#867)
- [Compiler] ランタイムで失敗するキーワードに対する保護を追加 (#1471, #1629)
- [Gradle Plugin] Gradle プラグインのサイズを 60MB から 13MB に削減
- [Gradle Plugin] Android のバリアントを適切にサポートし、KMM のターゲット固有 SQL のサポートを削除 (#1039)
- [Gradle Plugin] minsdk に基づいて最小 SQLite バージョンを選択 (#1684)
- [Native Driver] Native ドライバのコネクションプールとパフォーマンスのアップデート

### 修正 {id="fixed_21"}
- [Compiler] ラムダ前の NBSP (by @oldergod)
- [Compiler] 生成された bind* および cursor.get* 文における型の非互換性を修正
- [Compiler] SQL 句で適合された型を保持するように修正 (#2067)
- [Compiler] NULL キーワードのみのカラムを nullable に修正
- [Compiler] 型アノテーション付きのマッパーラムダを生成しないように修正 (#1957)
- [Compiler] カスタムクエリが競合する場合、追加のパッケージサフィックスとしてファイル名を使用するように修正 (#1057, #1278)
- [Compiler] 外部キーの連鎖（CASCADE）によってクエリリスナーに通知されることを保証 (#1325, #1485)
- [Compiler] 同じ型の 2 つを UNION する場合、テーブルの型を返すように修正 (#1342)
- [Compiler] ifnull および coalesce へのパラメータが nullable になれるように修正 (#1263)
- [Compiler] 式に対してクエリによって課される null 可能性を正しく使用するように修正
- [MySQL Dialect] MySQL の IF 文をサポート
- [PostgreSQL Dialect] PostgreSQL で NUMERIC および DECIMAL を Double として取得するように修正 (#2118)
- [SQLite Dialect] UPSERT の通知で BEFORE/AFTER UPDATE トリガーを考慮するように修正 (#2198 by @andersio)
- [SQLite Driver] インメモリでない限り、SqliteDriver 内のスレッドに対して複数のコネクションを使用するように修正 (#1832)
- [JDBC Driver] JDBC Driver が autoCommit を true と仮定していた問題を修正 (#2041)
- [JDBC Driver] 例外発生時に確実にコネクションを閉じるように修正 (#2306)
- [IDE Plugin] パス区切り文字のバグにより Windows で GoToDeclaration/FindUsages が壊れていた問題を修正 (#2054 by @angusholder)
- [IDE Plugin] IDE でクラッシュする代わりに Gradle エラーを無視するように修正
- [IDE Plugin] sqldelight ファイルが非 sqldelight モジュールに移動された場合、コード生成を試行しないように修正
- [IDE Plugin] IDE 内でのコード生成エラーを無視するように修正
- [IDE Plugin] 負のインデックスで substring を試行しないように修正 (#2068)
- [IDE Plugin] Gradle アクションを実行する前にプロジェクトが破棄されていないかも確認するように修正 (#2155)
- [IDE Plugin] nullable 型に対する算術演算も nullable になるように修正 (#1853)
- [IDE Plugin] 追加のプロジェクションで「* の展開（expand * intention）」が動作するように修正 (#2173 by @aperfilyev)
- [IDE Plugin] GoTo 中に Kotlin の解決に失敗した場合、sqldelight ファイルへの移動を試行しないように修正
- [IDE Plugin] sqldelight のインデックス作成中に IntelliJ で例外が発生してもクラッシュしないように修正
- [IDE Plugin] IDE でのコード生成前にエラーを検出した際に発生する例外を処理するように修正
- [IDE Plugin] IDE プラグインを Dynamic Plugins と互換性があるように修正 (#1536)
- [Gradle Plugin] WorkerApi を使用してデータベースを生成する際の競合状態を修正 (#2062 by @stephanenicolas)
- [Gradle Plugin] classLoaderIsolation がカスタム JDBC の使用を妨げていた問題を修正 (#2048 by @benasher44)
- [Gradle Plugin] packageName が見つからない際のエラーメッセージを改善 (by @vanniktech)
- [Gradle Plugin] SQLDelight が buildscript のクラスパスに IntelliJ の依存関係を混入させていた問題を修正 (#1998)
- [Gradle Plugin] Gradle のビルドキャッシングを修正 (#2075)
- [Gradle Plugin] Gradle プラグインで kotlin-native-utils に依存しないように修正 (by @ilmat192)
- [Gradle Plugin] マイグレーションファイルのみが存在する場合でもデータベースを書き出すように修正 (#2094)
- [Gradle Plugin] 菱形依存関係（diamond dependencies）が最終コンパイルユニットで一度だけ取得されることを保証 (#1455)

また、今回のリリースで SQLDelight のインフラ改善に多大な貢献をしてくれた @3flex に感謝します。

## [1.4.4] - 2020-10-08 {id="144-2020-10-08"}
[1.4.4]: https://github.com/sqldelight/sqldelight/releases/tag/1.4.4

### 追加 {id="added_21"}
- [PostgreSQL Dialect] WITH 内のデータ変更文をサポート
- [PostgreSQL Dialect] substring 関数をサポート
- [Gradle Plugin] SQLDelight コンパイル中にマイグレーションを検証するための verifyMigrations フラグを追加 (#1872)

### 変更 {id="changed_21"}
- [Compiler] SQLite 固有の関数を非 SQLite ダイアレクトでは未知としてフラグ付け
- [Gradle Plugin] sqldelight プラグインが適用されているにもかかわらずデータベースが設定されていない場合に警告を表示 (#1421)

### 修正 {id="fixed_22"}
- [Compiler] ORDER BY 句でカラム名をバインドする際のエラーを報告 (#1187 by @eygraber)
- [Compiler] DB インターフェース生成時にレジストリの警告が表示される問題を修正 (#1792)
- [Compiler] CASE 式の誤った型推論を修正 (#1811)
- [Compiler] バージョンのないマイグレーションファイルに対してより適切なエラーを表示 (#2006)
- [Compiler] 一部のデータベース型 ColumnAdapter でマーシャリングに必要なデータベース型が正しくなかった問題を修正 (#2012)
- [Compiler] CAST の null 可能性を修正 (#1261)
- [Compiler] クエリラッパーで名前がシャドウイングされる多くの警告を修正 (#1946 by @eygraber)
- [Compiler] 生成されたコードが完全修飾名を使用するように修正 (#1939)
- [IDE Plugin] Gradle の同期から SQLDelight のコード生成をトリガーするように修正
- [IDE Plugin] .sq ファイルの変更時にプラグインがデータベースインターフェースを再生成しない問題を修正 (#1945)
- [IDE Plugin] ファイルを新しいパッケージに移動した際の問題を修正 (#444)
- [IDE Plugin] カーソルを移動する場所がない場合、クラッシュする代わりに何もしないように修正 (#1994)
- [IDE Plugin] Gradle プロジェクト外のファイルには空のパッケージ名を使用するように修正 (#1973)
- [IDE Plugin] 無効な型に対して正常に処理を失敗させるように修正 (#1943)
- [IDE Plugin] 未知の式に遭遇した際により適切なエラーメッセージをスローするように修正 (#1958)
- [Gradle Plugin] SQLDelight が buildscript のクラスパスに IntelliJ の依存関係を混入させていた問題を修正 (#1998)
- [Gradle Plugin] *.sq ファイルにメソッドのドキュメントを追加した際の "JavadocIntegrationKt not found" コンパイルエラーを修正 (#1982)
- [Gradle Plugin] SQLDelight Gradle プラグインが Configuration Caching (CoCa) をサポートしていなかった問題を修正 (#1947 by @stephanenicolas)
- [SQLite JDBC Driver] SQLException: database in auto-commit mode を修正 (#1832)
- [Coroutines Extension] coroutines-extensions の IR バックエンドを修正 (#1918 by @dellisd)

## [1.4.3] - 2020-09-04 {id="143-2020-09-04"}
[1.4.3]: https://github.com/sqldelight/sqldelight/releases/tag/1.4.3

### 追加 {id="added_22"}
- [MySQL Dialect] MySQL の last_insert_id 関数のサポートを追加 (by @lawkai)
- [PostgreSQL Dialect] SERIAL データ型をサポート (by @veyndan & @felipecsl)
- [PostgreSQL Dialect] PostgreSQL の RETURNING をサポート (by @veyndan)

### 修正 {id="fixed_23"}
- [MySQL Dialect] MySQL の AUTO_INCREMENT にデフォルト値があるものとして扱うように修正 (#1823)
- [Compiler] Upsert 文のコンパイラエラーを修正 (#1809 by @eygraber)
- [Compiler] 無効な Kotlin コードが生成される問題を修正 (#1925 by @eygraber)
- [Compiler] 未知の関数に対してより適切なエラーメッセージを表示するように修正 (#1843)
- [Compiler] instr の第 2 パラメータの型として String を公開するように修正
- [IDE Plugin] IDE プラグインによるデーモンの肥大化と UI スレッドのストールを修正 (#1916)
- [IDE Plugin] null モジュールのシナリオを処理できるように修正 (#1902)
- [IDE Plugin] 未設定の sq ファイルではパッケージ名に空文字列を返すように修正 (#1920)
- [IDE Plugin] グループ化されたステートメントを修正し、それらの統合テストを追加 (#1820)
- [IDE Plugin] 要素のモジュールを見つけるために組み込みの ModuleUtil を使用するように修正 (#1854)
- [IDE Plugin] ルックアップに有効な要素のみを追加するように修正 (#1909)
- [IDE Plugin] 親が null になり得るケースを処理 (#1857)

## [1.4.2] - 2020-08-27 {id="142-2020-08-27"}
[1.4.2]: https://github.com/sqldelight/sqldelight/releases/tag/1.4.2

### 追加 {id="added_23"}
- [Runtime] 新しい JS IR バックエンドをサポート
- [Gradle Plugin] generateSqlDelightInterface Gradle タスクを追加 (by @vanniktech)
- [Gradle Plugin] verifySqlDelightMigration Gradle タスクを追加 (by @vanniktech)

### 修正 {id="fixed_24"}
- [IDE Plugin] IDE と Gradle 間のデータ共有を促進するために Gradle Tooling API を使用するように修正
- [IDE Plugin] スキーマ導出のデフォルトを false に変更
- [IDE Plugin] commonMain ソースセットを適切に取得するように修正
- [MySQL Dialect] mySqlFunctionType() に minute を追加 (by @maaxgr)

## [1.4.1] - 2020-08-21 {id="141-2020-08-21"}
[1.4.1]: https://github.com/sqldelight/sqldelight/releases/tag/1.4.1

### 追加 {id="added_24"}
- [Runtime] Kotlin 1.4.0 をサポート (#1859)

### 変更 {id="changed_22"}
- [Gradle Plugin] AGP 依存関係を compileOnly に変更 (#1362)

### 修正 {id="fixed_25"}
- [Compiler] カラム定義ルールおよびテーブルインターフェースジェネレータに任意の Javadoc を追加 (#1224 by @endanke)
- [SQLite Dialect] SQLite FTS5 の補助関数 highlight、snippet、および bm25 のサポートを追加 (by @drampelt)
- [MySQL Dialect] MySQL の bit データ型をサポート
- [MySQL Dialect] MySQL のバイナリリテラルをサポート
- [PostgreSQL Dialect] sql-psi から SERIAL を公開 (by @veyndan)
- [PostgreSQL Dialect] BOOLEAN データ型を追加 (by @veyndan)
- [PostgreSQL Dialect] NULL カラム制約を追加 (by @veyndan)
- [HSQL Dialect] HSQL に `AUTO_INCREMENT` のサポートを追加 (by @rharter)

## [1.4.0] - 2020-06-22 {id="140-2020-06-22"}
[1.4.0]: https://github.com/sqldelight/sqldelight/releases/tag/1.4.0

### 追加 {id="added_25"}
- [MySQL Dialect] MySQL をサポート (by @JGulbronson & @veyndan)
- [PostgreSQL Dialect] 実験的な PostgreSQL サポート (by @veyndan)
- [HSQL Dialect] 実験的な H2 サポート (by @MariusVolkhart)
- [SQLite Dialect] SQLite FTS5 をサポート (by @benasher44 & @jpalawaga)
- [SQLite Dialect] ALTER TABLE RENAME COLUMN をサポート (#1505 by @angusholder)
- [IDE] マイグレーション (.sqm) ファイルの IDE サポート
- [IDE] 組み込みの SQL ライブテンプレートを模倣した SQLDelight ライブテンプレートを追加 (#1154 by @veyndan)
- [IDE] 新しい SqlDelight ファイル作成アクションを追加 (#42 by @romtsn)
- [Runtime] 結果を返すトランザクション用の transactionWithReturn API
- [Compiler] .sq ファイル内で複数の SQL 文をグループ化するための構文
- [Compiler] マイグレーションファイルからのスキーマ生成をサポート
- [Gradle Plugin] マイグレーションファイルを有効な SQL として出力するタスクを追加

### 変更 {id="changed_23"}
- [Documentation] ドキュメント Web サイトの刷新 (by @saket)
- [Gradle Plugin] サポートされていないダイアレクトのエラーメッセージを改善 (by @veyndan)
- [IDE] ダイアレクトに基づいてファイルアイコンを動的に変更 (by @veyndan)
- [JDBC Driver] javax.sql.DataSource から JdbcDriver コンストラクタを公開 (#1614)

### 修正 {id="fixed_26"}
- [Compiler] テーブルでの Javadoc をサポートし、1 つのファイルに複数の Javadoc がある場合を修正 (#1224)
- [Compiler] 合成カラム（synthesized columns）への値の挿入を有効化 (#1351)
- [Compiler] ディレクトリ名のサニタイズにおける不整合を修正 (by @ZacSweers)
- [Compiler] 合成カラムが JOIN 間で null 可能性を保持するように修正 (#1656)
- [Compiler] DELETE 文を DELETE キーワードに固定 (#1643)
- [Compiler] クォート処理を修正 (#1525 by @angusholder)
- [Compiler] BETWEEN 演算子が式を適切に再帰処理するように修正 (#1279)
- [Compiler] インデックス作成時にテーブル/カラムが存在しない場合のエラーメッセージを改善 (#1372)
- [Compiler] JOIN 制約で外側クエリのプロジェクションを使用できるように修正 (#1346)
- [Native Driver] execute が transactionPool を使用するように修正 (by @benasher44)
- [JDBC Driver] SQLite の代わりに JDBC トランザクション API を使用するように修正 (#1693)
- [IDE] virtualFile の参照が常に元のファイルになるように修正 (#1782)
- [IDE] Bugsnag へのエラー報告時に正しい Throwable を使用するように修正 (#1262)
- [Paging Extension] DataSource のリークを修正 (#1628)
- [Gradle Plugin] スキーマ生成時に出力 DB ファイルが既に存在する場合は削除するように修正 (#1645)
- [Gradle Plugin] マイグレーションにギャップがある場合にマイグレーションの検証を失敗させるように修正
- [Gradle Plugin] 設定したファイルインデックスを明示的に使用するように修正 (#1644)

## [1.3.0] - 2020-04-03 {id="130-2020-04-03"}
[1.3.0]: https://github.com/sqldelight/sqldelight/releases/tag/1.3.0

* 新機能: [Gradle] コンパイル対象の SQL ダイアレクトを指定する dialect プロパティを追加。
* 新機能: [Compiler] #1009 MySQL ダイアレクトの実験的サポート。
* 新機能: [Compiler] #1436 sqlite:3.24 ダイアレクトと UPSERT のサポート。
* 新機能: [JDBC Driver] SQLite JVM ドライバから JDBC ドライバを分離。
* 修正: [Compiler] #1199 任意の長さのラムダをサポート。
* 修正: [Compiler] #1610 avg() の戻り値の型を nullable に修正。
* 修正: [IntelliJ] #1594 Windows 上で Goto および Find Usages を破壊していたパス区切り文字の処理を修正。

## [1.2.2] - 2020-01-22 {id="122-2020-01-22"}
[1.2.2]: https://github.com/sqldelight/sqldelight/releases/tag/1.2.2

* 新機能: [Runtime] Windows (mingW)、tvOS、watchOS、および macOS アーキテクチャのサポート。
* 修正: [Compiler] sum() の戻り値の型を nullable に修正。
* 修正: [Paging] 競合状態を回避するため、Transacter を QueryDataSourceFactory に渡すように修正。
* 修正: [IntelliJ Plugin] ファイルのパッケージ名を検索する際に依存関係内を検索しないように修正。
* 修正: [Gradle] #862 Gradle でのバリデータログをデバッグレベルに変更。
* 改善: [Gradle] GenerateSchemaTask が Gradle ワーカーを使用するように変換。
* 注意: sqldelight-runtime アーティファクトの名前を runtime に変更しました。

## [1.2.1] - 2019-12-11 {id="121-2019-12-11"}
[1.2.1]: https://github.com/sqldelight/sqldelight/releases/tag/1.2.1

* 修正: [Gradle] Kotlin Native 1.3.60 をサポート。
* 修正: [Gradle] #1287 同期時の警告を修正。
* 修正: [Compiler] #1469 クエリ用の SyntheticAccessor の作成を修正。
* 修正: [JVM Driver] メモリリークを修正。
* 注意: コルーチン拡張アーティファクトを使用するには、buildscript に kotlinx Bintray Maven リポジトリを追加する必要があります。

## [1.2.0] - 2019-08-30 {id="120-2019-08-30"}
[1.2.0]: https://github.com/sqldelight/sqldelight/releases/tag/1.2.0

* 新機能: [Runtime] 安定版 Flow API。
* 修正: [Gradle] Kotlin Native 1.3.50 をサポート。
* 修正: [Gradle] #1380 クリーンビルドが失敗することがある問題を修正。
* 修正: [Gradle] #1348 検証タスクを実行すると "Could not retrieve functions" と出力される問題を修正。
* 修正: [Compile] #1405 クエリに FTS テーブルの JOIN が含まれている場合にプロジェクトをビルドできない問題を修正。
* 修正: [Gradle] #1266 複数のデータベースモジュールがある場合に散発的に Gradle ビルドが失敗する問題を修正。

## [1.1.4] - 2019-07-11 {id="114-2019-07-11"}
[1.1.4]: https://github.com/sqldelight/sqldelight/releases/tag/1.1.4

* 新機能: [Runtime] 実験的な Kotlin Flow API。
* 修正: [Gradle] Kotlin/Native 1.3.40 との互換性。
* 修正: [Gradle] #1243 Gradle のオンデマンド設定（configure on demand）使用時における SQLDelight の問題を修正。
* 修正: [Gradle] #1385 インクリメンタルアノテーション処理使用時における SQLDelight の問題を修正。
* 修正: [Gradle] Gradle タスクのキャッシュを許可。
* 修正: [Gradle] #1274 Kotlin DSL での sqldelight 拡張機能の使用を有効化。
* 修正: [Compiler] 各クエリに対して一意の ID が決定論的に生成されるように修正。
* 修正: [Compiler] トランザクション完了時にのみリスニングクエリに通知するように修正。
* 修正: [JVM Driver] #1370 JdbcSqliteDriver のユーザーに DB URL の指定を強制するように変更。

## [1.1.3] - 2019-04-14 {id="113-2019-04-14"}
[1.1.3]: https://github.com/sqldelight/sqldelight/releases/tag/1.1.3

* Gradle Metadata 1.0 リリース。

## [1.1.2] - 2019-04-14 {id="112-2019-04-14"}
[1.1.2]: https://github.com/sqldelight/sqldelight/releases/tag/1.1.2

* 新機能: [Runtime] #1267 ロギングドライバデコレータ。
* 修正: [Compiler] #1254 2^16 文字を超える文字列リテラルを分割するように修正。
* 修正: [Gradle] #1260 マルチプラットフォームプロジェクトで生成されたソースが iOS ソースとして認識される問題を修正。
* 修正: [IDE] #1290 CopyAsSqliteAction.kt:43 での kotlin.KotlinNullPointerException を修正。
* 修正: [Gradle] #1268 最近のバージョンで linkDebugFrameworkIos* タスクの実行が失敗する問題を修正。

## [1.1.1] - 2019-03-01 {id="111-2019-03-01"}
[1.1.1]: https://github.com/sqldelight/sqldelight/releases/tag/1.1.1

* 修正: [Gradle] Android プロジェクトのモジュール依存関係のコンパイルを修正。
* 修正: [Gradle] #1246 afterEvaluate で API 依存関係を設定するように修正。
* 修正: [Compiler] 配列型が適切に出力されるように修正。

## [1.1.0] - 2019-02-27 {id="110-2019-02-27"}
[1.1.0]: https://github.com/sqldelight/sqldelight/releases/tag/1.1.0

* 新機能: [Gradle] #502 スキーマモジュールの依存関係の指定を許可。
* 改善: [Compiler] #1111 テーブルのエラーを他のエラーよりも前にソート。
* 修正: [Compiler] #1225 REAL リテラルに対して正しい型を返すように修正。
* 修正: [Compiler] #1218 docid がトリガーを経由して伝播するように修正。

## [1.0.3] - 2019-01-30 {id="103-2019-01-30"}
[1.0.3]: https://github.com/sqldelight/sqldelight/releases/tag/1.0.3

* 改善: [Runtime] #1195 Native Driver/Runtime Arm32。
* 改善: [Runtime] #1190 Query 型からマッパーを公開。

## [1.0.2] - 2019-01-26 {id="102-2019-01-26"}
[1.0.2]: https://github.com/sqldelight/sqldelight/releases/tag/1.0.2

* 修正: [Gradle Plugin] Kotlin 1.3.20 へのアップデート。
* 修正: [Runtime] トランザクションが例外を握りつぶさないように修正。

## [1.0.1] - 2019-01-21 {id="101-2019-01-21"}
[1.0.1]: https://github.com/sqldelight/sqldelight/releases/tag/1.0.1

* 改善: [Native Driver] DatabaseConfiguration へのディレクトリ名の受け渡しを許可。
* 改善: [Compiler] #1173 パッケージのないファイルでコンパイルを失敗させるように変更。
* 修正: [IDE] IDE エラーを Square に適切に報告するように修正。
* 修正: [IDE] #1162 同じパッケージ内の型がエラーとして表示されるものの正常に機能する問題を修正。
* 修正: [IDE] #1166 テーブルのリネームが NPE で失敗する問題を修正。
* 修正: [Compiler] #1167 UNION と SELECT を含む複雑な SQL 文をパースしようとすると例外がスローされる問題を修正。

## [1.0.0] - 2019-01-08 {id="100-2019-01-08"}
[1.0.0]: https://github.com/sqldelight/sqldelight/releases/tag/1.0.0

* 新機能: 生成されるコードの完全な刷新、Kotlin での出力に対応。
* 新機能: RxJava2 拡張アーティファクト。
* 新機能: Android Paging 拡張アーティファクト。
* 新機能: Kotlin Multiplatform サポート。
* 新機能: Android、iOS、および JVM 向けの SQLite ドライバアーティファクト。
* 新機能: トランザクション API。

## [0.7.0] - 2018-02-12 {id="070-2018-02-12"}
[0.7.0]: https://github.com/sqldelight/sqldelight/releases/tag/0.7.0

 * 新機能: 生成コードが Support SQLite ライブラリのみを使用するように更新。すべてのクエリが生の文字列の代わりにステートメントオブジェクトを生成するように変更。
 * 新機能: IDE でのステートメント折りたたみ（Statement folding）。
 * 新機能: Boolean 型の自動処理に対応。
 * 修正: 非推奨となった marshal をコード生成から削除。
 * 修正: 'avg' SQL 関数の型マッピングが REAL になるよう修正。
 * 修正: 'julianday' SQL 関数を正しく検出するように修正。

## [0.6.1] - 2017-03-22 {id="061-2017-03-22"}
[0.6.1]: https://github.com/sqldelight/sqldelight/releases/tag/0.6.1

 * 新機能: 引数のない DELETE、UPDATE、INSERT 文に対して、コンパイル済みステートメントが生成されるように対応。
 * 修正: サブクエリで使用されるビュー内の USING 句でエラーが発生しないように修正。
 * 修正: 生成された Mapper で重複していた型を削除。
 * 修正: 引数に対してチェックを行う式でサブクエリを使用できるように修正。

## [0.6.0] - 2017-03-06 {id="060-2017-03-06"}
[0.6.0]: https://github.com/sqldelight/sqldelight/releases/tag/0.6.0

 * 新機能: SELECT クエリを文字列定数の代わりに `SqlDelightStatement` ファクトリとして公開するように変更。
 * 新機能: クエリの JavaDoc がステートメントおよびマッパーのファクトリにコピーされるように対応。
 * 新機能: ビュー名用の文字列定数を出力。
 * 修正: ファクトリを必要とするビューに対するクエリで、それらのファクトリが引数として正しく要求されるように修正。
 * 修正: INSERT への引数の数が指定されたカラム数と一致するかを検証。
 * 修正: WHERE 句で使用される Blob リテラルを適切にエンコードするように修正。
 * このリリースには Gradle 3.3 以降が必要です。

## [0.5.1] - 2016-10-24 {id="051-2016-10-24"}
[0.5.1]: https://github.com/sqldelight/sqldelight/releases/tag/0.5.1

 * 新機能: コンパイル済みステートメントが抽象型を継承するように変更。
 * 修正: パラメータ内のプリミティブ型が nullable の場合にボクシングされるように修正。
 * 修正: バインド引数に必要なすべてのファクトリがファクトリメソッドに存在するように修正。
 * 修正: エスケープされたカラム名が正しくマーシャリングされるように修正。

## [0.5.0] - 2016-10-19 {id="050-2016-10-19"}
[0.5.0]: https://github.com/sqldelight/sqldelight/releases/tag/0.5.0

 * 新機能: SQLite の引数を Factory 経由で型安全に渡せるように対応。
 * 新機能: IntelliJ プラグインが .sq ファイルのフォーマットを実行するように対応。
 * 新機能: SQLite の timestamp リテラルをサポート。
 * 修正: IntelliJ でパラメータ化された型をクリックして移動できるように修正。
 * 修正: エスケープされたカラム名を Cursor から取得しても RuntimeException がスローされないように修正。
 * 修正: 例外を出力しようとする際に Gradle プラグインがクラッシュしないように修正。

## [0.4.4] - 2016-07-20 {id="044-2016-07-20"}
[0.4.4]: https://github.com/sqldelight/sqldelight/releases/tag/0.4.4

 * 新機能: カラムの Java 型としての short をネイティブサポート。
 * 新機能: 生成されたマッパーおよびファクトリメソッドに Javadoc を付与。
 * 修正: group_concat および nullif 関数の適切な null 可能性を設定。
 * 修正: Android Studio 2.2-alpha との互換性。
 * 修正: WITH RECURSIVE でプラグインがクラッシュしないように修正。

## [0.4.3] - 2016-07-07 {id="043-2016-07-07"}
[0.4.3]: https://github.com/sqldelight/sqldelight/releases/tag/0.4.3

 * 新機能: コンパイルエラーがソースファイルにリンクするように対応。
 * 新機能: 右クリックで SQLDelight コードを有効な SQLite としてコピーする機能を追加。
 * 新機能: 名前付きステートメントの Javadoc が生成された String 上に表示されるように対応。
 * 修正: 生成されたビューモデルに null 可能性アノテーションを含めるように修正。
 * 修正: UNION から生成されたコードが、すべての可能なカラムをサポートするための適切な型と null 可能性を持つように修正。
 * 修正: sum および round SQLite 関数が生成コード内で適切な型を持つように修正。
 * 修正: CAST および内部 SELECT のバグ修正。
 * 修正: CREATE TABLE 文でのオートコンプリートを修正。
 * 修正: パッケージ名で SQLite キーワードを使用できるように修正。

## [0.4.2] - 2016-06-16 {id="042-2016-06-16"}
[0.4.2]: https://github.com/sqldelight/sqldelight/releases/tag/0.4.2

 * 新機能: Marshal をファクトリから作成できるように対応。
 * 修正: IntelliJ プラグインが適切なジェネリクスの順序でファクトリメソッドを生成するように修正。
 * 修正: 関数名の大文字小文字を問わず使用できるように修正。

## [0.4.1] - 2016-06-14 {id="041-2016-06-14"}
[0.4.1]: https://github.com/sqldelight/sqldelight/releases/tag/0.4.1

 * 修正: IntelliJ プラグインが適切なジェネリクスの順序でクラスを生成するように修正。
 * 修正: カラム定義の大文字小文字を問わず使用できるように修正。

## [0.4.0] - 2016-06-14 {id="040-2016-06-14"}
[0.4.0]: https://github.com/sqldelight/sqldelight/releases/tag/0.4.0

 * 新機能: マッパーがテーブル単位ではなくクエリ単位で生成されるように変更。
 * 新機能: .sq ファイル内で Java 型をインポートできるように対応。
 * 新機能: SQLite 関数を検証するように対応。
 * 修正: 重複したエラーを削除。
 * 修正: 大文字のカラム名および Java キーワードのカラム名でエラーが発生しないように修正。

## [0.3.2] - 2016-05-14 {id="032-2016-05-14"}
[0.3.2]: https://github.com/sqldelight/sqldelight/releases/tag/0.3.2

 * 新機能: ビューおよびエイリアスに対するオートコンプリートと使用箇所の検索（Find Usages）に対応。
 * 修正: コンパイル時検証により、SELECT 内で関数を使用できるように修正。
 * 修正: デフォルト値のみを宣言する INSERT 文をサポート。
 * 修正: SQLDelight を使用していないプロジェクトをインポートした際にプラグインがクラッシュしないように修正。

## [0.3.1] - 2016-04-27 {id="031-2016-04-27"}
[0.3.1]: https://github.com/sqldelight/sqldelight/releases/tag/0.3.1

  * 修正: メソッド参照からの不正アクセス（Illegal Access）ランタイム例外を回避するため、インターフェースの可視性を public に戻すよう修正。
  * 修正: 部分式が適切に評価されるように修正。

## [0.3.0] - 2016-04-26 {id="030-2016-04-26"}
[0.3.0]: https://github.com/sqldelight/sqldelight/releases/tag/0.3.0

  * 新機能: カラム定義で SQLite 型を使用し、Java 型を指定するための追加の 'AS' 制約を持てるように対応。
  * 新機能: IDE からバグレポートを送信できるように対応。
  * 修正: オートコンプリートが適切に機能するように修正。
  * 修正: .sq ファイルの編集時に SQLDelight モデルファイルが更新されるように修正。
  * 削除: アタッチされたデータベースのサポートを終了。

## [0.2.2] - 2016-03-07 {id="022-2016-03-07"}
[0.2.2]: https://github.com/sqldelight/sqldelight/releases/tag/0.2.2

 * 新機能: INSERT、UPDATE、DELETE、INDEX、および TRIGGER 文で使用されるカラムのコンパイル時検証。
 * 修正: ファイルの移動/作成時に IDE プラグインがクラッシュしないように修正。

## [0.2.1] - 2016-03-07 {id="021-2016-03-07"}
[0.2.1]: https://github.com/sqldelight/sqldelight/releases/tag/0.2.1

 * 新機能: Ctrl+`/`（OSX では Cmd+`/`）で選択した行のコメントを切り替えられるように対応。
 * 新機能: SQL クエリで使用されるカラムのコンパイル時検証。
 * 修正: IDE プラグインと Gradle プラグインの両方で Windows パスをサポート。

## [0.2.0] - 2016-02-29 {id="020-2016-02-29"}
[0.2.0]: https://github.com/sqldelight/sqldelight/releases/tag/0.2.0

 * 新機能: Marshal クラスにコピーコンストラクタを追加。
 * 新機能: Kotlin 1.0 正式版にアップデート。
 * 修正: 'sqldelight' フォルダ構造の問題をビルド失敗にならない方法で報告するように修正。
 * 修正: `table_name` という名前のカラムを禁止（生成される定数がテーブル名定数と競合するため）。
 * 修正: `.sq` ファイルが開かれているかどうかにかかわらず、IDE プラグインがモデルクラスを即座に生成することを保証。
 * 修正: IDE プラグインと Gradle プラグインの両方で Windows パスをサポート。

## [0.1.2] - 2016-02-13 {id="012-2016-02-13"}
[0.1.2]: https://github.com/sqldelight/sqldelight/releases/tag/0.1.2

 * 修正: ほとんどのプロジェクトで Gradle プラグインが使用できなくなっていたコードを削除。
 * 修正: Antlr ランタイムに対する不足していたコンパイラ依存関係を追加。

## [0.1.1] - 2016-02-12 {id="011-2016-02-12"}
[0.1.1]: https://github.com/sqldelight/sqldelight/releases/tag/0.1.1

 * 修正: Gradle プラグインが自身と同じバージョンのランタイムを指すように修正。

## [0.1.0] - 2016-02-12 {id="010-2016-02-12"}
[0.1.0]: https://github.com/sqldelight/sqldelight/releases/tag/0.1.0

初期リリース。