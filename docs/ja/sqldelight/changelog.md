# チェンジログ

## 未リリース {id="unreleased"}

### 追加 {id="added"}

- [SQLite 3.45 Dialect] SQLite 3.45 の JSONB 関数および演算子のサポートを追加。組み込みの JSON 関数と `json_each` / `json_tree` は `sqlite-3-45-dialect` に直接含まれるようになったため、`sqlite-json-module` は不要になりました。#4851 および #5783 を参照してください (#6404 by @LouisLou2)

### 変更 {id="changed"}

- まだありません！

### 修正 {id="fixed"}

- [Runtime] SQLite がトランザクションを独自にロールバックした後に `cannot rollback - no transaction is active` が発生するなど、トランザクションの終了処理やロールバック後のフックも失敗した場合に、トランザクション本体の例外を保持するように修正。2つ目の例外は抑制された例外（suppressed exception）として追加され、Android ドライバは `endTransaction()` がスローした場合でも現在のトランザクションをクリアするようになりました (#6387 by @pyricau)
- [Gradle Plugin] `Configuration.visible` プロパティが効果を持たなくなりました。このプロパティは非推奨となり、Gradle 11 で削除されます (#6394 by @griffio)
- [IntelliJ Plugin] JOIN インスペクションが誤検知（偽陽性）を表示する問題を修正 (#6398 by @griffio)
- [JDBC Driver] commit/rollback 失敗時の接続リークを修正 (#6401 by @tKe)
- [Runtime] `TransacterImpl` または `SuspendingTransacterImpl` でネストされた `noEnclosing = true` の呼び出しがスローした場合でも囲んでいる（親の）トランザクションをアクティブなまま維持し、データベースのオープンやトランザクションの開始時にスローされた場合に `AndroidSqliteDriver` が古い現在のトランザクションを残さないように修正 (#6406 by @kigawas)

## [2.4.1] - 2026-10-06 {id="241-2026-10-06"}
[2.4.1]: https://github.com/sqldelight/sqldelight/releases/tag/2.4.1

### 追加 {id="added_1"}

- [Documentation] Android SQLite トランザクションに関するドキュメントを追加 (#6381 by @griffio)

### 変更 {id="changed_1"}

- [Gradle Plugin] パースされた `.sq` ファイルをコード生成タスク全体を通してメモリ内に保持し、ガベージコレクション後に再パースされないように変更。これにより、大規模プロジェクトでのコード生成が高速化される可能性があります (#6374 by @C2H6O)
- [IntelliJ Plugin] クラッシュレポートの送信先を、カスタム Bugsnag インスタンスから JetBrains Marketplace に変更 (#6376 by @JakeWharton)

### 修正 {id="fixed_1"}

- [IntelliJ Plugin] IntelliJ API の使用方法を変更することでプラグイン公開違反を修正 (#6366 #6368 by @griffio)
- [Intellij Plugin] 未処理のエラーをトラップすることで、入力中の安定性を向上 (#6355 by @griffio)

## [2.4.0] - 2026-09-17 {id="240-2026-09-17"}
[2.4.0]: https://github.com/sqldelight/sqldelight/releases/tag/2.4.0

### 追加 {id="added_2"}
- [Native Driver] `inMemoryDriver` に `extendedConfig` パラメータを追加 (#5539 by @GuilhE)
- [PostgreSQL Dialect] 暗黙的に定義されたシステム列のクエリサポートを追加 (#5834 by @griffio)
- [PostgreSQL Dialect] 基本的な配列リテラルのサポートを追加 (#5997 by @griffio)
- [PostgreSQL Dialect] 基本的な LTREE のサポートを追加 (#5880 by @yesitskev @griffio)
- [MySQL Dialect] INET 関数のサポートを追加 (#5072 by @mcxinyu)
- [PostgreSQL Dialect] ALTER INDEX のサポートを追加 (#6224 by @griffio)
- [SQLite Dialect] SQLite 3.44 の集約関数 DISTINCT、ORDER BY、FILTER のサポートを追加 (#6236 by @griffio)
- [SQLite Dialect] SQLite 3.37 の STRICT テーブルのサポートを追加 (#6230 by @griffio)
- [Gradle Plugin] `codegenExcludedColumns` を使用して生成モデルから列を除外するサポートを追加 (#6243 by @sokolikp)
- [Compiler] スキーマに `allTableNames` 関数を追加 (#6245 by @edenman)
- [PostgreSQL Dialect] ANY 演算子のサポートを追加 (#6253 by @griffio)
- [SQLite Dialect] SQLite 3.39 の RIGHT JOIN および FULL JOIN のサポートを追加 (#6273 by @griffio)
- [PostgreSQL Dialect] トリガー関数における `RAISE` 文と `FOUND` 変数のサポートを追加 (#6297 by @griffio)

### 変更 {id="changed_2"}
- [PostgreSQL Dialect] arrayIntermediateType の可視性を public に変更 (#5835 by @griffio)
- [Gradle Plugin] より厳格な MigrationFile バージョニングを実装 (#5730 by @madisp)
- [Gradle Plugin] サポートする最小 Gradle バージョンを 8.2.1 に引き上げ (#6217 by @maxsav)
- [Gradle Plugin] Gradle の isolated projects をサポート (#6217 by @maxsav)
- [IntelliJ Plugin] 最小バージョンを 2023.3 / Android Studio Jellyfish に変更

### 修正 {id="fixed_2"}
- [Gradle Plugin] JDK 24+ 上のコンパイラワーカーからの `sun.misc.Unsafe` 非推奨警告を抑制 (#6321)
- [Compiler] 生成コードにおける Kotlin の余分な警告を抑制 (#6208 by @eyupcanakman)
- [Compiler] 非グループ化集約結果セット内の他の列が常に null 許容（nullable）になるよう修正
- [PostgreSQL Dialect] coalesce および ifnull の null 許容性を正しく解決するように修正
- [PostgreSQL Dialect] PostgreSQL ダイアレクトの IDE 統合を修正
- [PostgreSQL Dialect] PostgreSQL ダイアレクト向けの IDE プラグインを改善 (#6209 by @griffio)
- [Intellij Plugin] IDE プラグインがすべてのダイアレクトでコード補完を実行できるように修正 (#6210 by @griffio)
- [Gradle Plugin] verify database タスク実行時の循環依存関係エラーを修正 (#6221 by @griffio)
- [Compiler] 複数行更新（multirow update）の楽観的ロックを修正 (#6240 by @griffio)
- [Intellij Plugin] IDEA 2026.2 でクラッシュを引き起こす非推奨要素を修正 (#6247 by @griffio)
- [Gradle Plugin] AGP 8.9 から 8.11 において、生成されたソースが Kotlin コンパイルで認識されない問題を修正
- [PostgreSQL Dialect] プリミティブなバインド引数を使用する lower および upper 関数のデフォルトが TEXT になるよう修正 (#6262 by @griffio)
- [Compiler] アダプタを使用するデータクラスバインディングでの INSERT 値および null 許容性を変更するマイグレーションを修正 (#6269 by griffio)
- [Compiler] null 安全な演算子（IS および IS DISTINCT FROM）で null 許容バインド引数を使用するように修正 (#6265 by @griffio)
- [Gradle Plugin] プロジェクトの依存関係に AGP のバリアント解決を使用するように変更 (#6217 by @maxsav)
- [Gradle Plugin] ビルド間で AGP バリアントのリストが異なる場合の generateDatabaseInterface のビルドキャッシュミスを修正
- [Gradle Plugin] データベースを設定せずにプラグインを適用した場合に IDE 同期がクラッシュする問題を修正 (#6088)
- [PostgreSQL Dialect] ネストされた関数呼び出しを使用する場合の JSON 集約関数を修正 (#6281 by @griffio)
- [Paging3 Extension] 空のデータベースで KeyedQueryPagingSource がクラッシュする問題を修正 (#6284 by @woods-marshes)
- [Compiler] `COALESCE` などのカプセル化関数とともにミューテーター（更新系）ステートメントが使用された場合の Java 型アダプタの問題を修正 (#6292 by @griffio)
- [Compiler] モジュール名が大文字で始まっている場合に、生成されるコードのパッケージ名も大文字になってしまう問題を修正 (#6316 by @griffio)
- [PostgreSQL Dialect] 日付データ型の大文字と小文字を区別しないように許可 (#6328 by @griffio)
- [PostgreSQL Dialect] `string_agg` 関数が null 許容になるよう修正 (#6340 by @griffio)
- [SQLite Dialect] `GROUP BY` を使用する SQLite 3.44 の集約関数を修正 (#6343 by @griffio)
- [Gradle Plugin] コンフィグレーション時（configuration time）でのデータベース依存関係の解決を回避 (#6353 by @joshfriend)

## [2.4.0-rc2] - 2026-09-14 {id="240-rc2-2026-09-14"}
[2.4.0-rc2]: https://github.com/sqldelight/sqldelight/releases/tag/2.4.0-rc2

### 修正 {id="fixed_3"}

- [PostgreSQL Dialect] `string_agg` 関数が null 許容になるよう修正 (#6340 by @griffio)
- [SQLite Dialect] `GROUP BY` を使用する SQLite 3.44 の集約関数を修正 (#6343 by @griffio)
- [Gradle Plugin] コンフィグレーション時でのデータベース依存関係の解決を回避 (#6353 by @joshfriend)

## [2.4.0-rc1] - 2026-09-01 {id="240-rc1-2026-09-01"}
[2.4.0-rc1]: https://github.com/sqldelight/sqldelight/releases/tag/2.4.0-rc1

### 追加 {id="added_3"}
- [Native Driver] `inMemoryDriver` に `extendedConfig` パラメータを追加 (#5539 by @GuilhE)
- [PostgreSQL Dialect] 暗黙的に定義されたシステム列のクエリサポートを追加 (#5834 by @griffio)
- [PostgreSQL Dialect] 基本的な配列リテラルのサポートを追加 (#5997 by @griffio)
- [PostgreSQL Dialect] 基本的な LTREE のサポートを追加 (#5880 by @yesitskev @griffio)
- [MySQL Dialect] INET 関数のサポートを追加 (#5072 by @mcxinyu)
- [PostgreSQL Dialect] ALTER INDEX のサポートを追加 (#6224 by @griffio)
- [SQLite Dialect] SQLite 3.44 の集約関数 DISTINCT、ORDER BY、FILTER のサポートを追加 (#6236 by @griffio)
- [SQLite Dialect] SQLite 3.37 の STRICT テーブルのサポートを追加 (#6230 by @griffio)
- [Gradle Plugin] `codegenExcludedColumns` を使用して生成モデルから列を除外するサポートを追加 (#6243 by @sokolikp)
- [Compiler] スキーマに `allTableNames` 関数を追加 (#6245 by @edenman)
- [PostgreSQL Dialect] ANY 演算子のサポートを追加 (#6253 by @griffio)
- [SQLite Dialect] SQLite 3.39 の RIGHT JOIN および FULL JOIN のサポートを追加 (#6273 by @griffio)
- [PostgreSQL Dialect] トリガー関数における `RAISE` 文と `FOUND` 変数のサポートを追加 (#6297 by @griffio)

### 変更 {id="changed_3"}
- [PostgreSQL Dialect] arrayIntermediateType の可視性を public に変更 (#5835 by @griffio)
- [Gradle Plugin] より厳格な MigrationFile バージョニングを実装 (#5730 by @madisp)
- [Gradle Plugin] サポートする最小 Gradle バージョンを 8.2.1 に引き上げ (#6217 by @maxsav)
- [Gradle Plugin] Gradle の isolated projects をサポート (#6217 by @maxsav)
- [IntelliJ Plugin] 最小バージョンを 2023.3 / Android Studio Jellyfish に変更

### 修正 {id="fixed_4"}
- [Gradle Plugin] JDK 24+ 上のコンパイラワーカーからの `sun.misc.Unsafe` 非推奨警告を抑制 (#6321)
- [Compiler] 生成コードにおける Kotlin の余分な警告を抑制 (#6208 by @eyupcanakman)
- [Compiler] 非グループ化集約結果セット内の他の列が常に null 許容になるよう修正
- [PostgreSQL Dialect] coalesce および ifnull の null 許容性を正しく解決するように修正
- [PostgreSQL Dialect] PostgreSQL ダイアレクトの IDE 統合を修正
- [PostgreSQL Dialect] PostgreSQL ダイアレクト向けの IDE プラグインを改善 (#6209 by @griffio)
- [Intellij Plugin] IDE プラグインがすべてのダイアレクトでコード補完を実行できるように修正 (#6210 by @griffio)
- [Gradle Plugin] verify database タスク実行時の循環依存関係エラーを修正 (#6221 by @griffio)
- [Compiler] 複数行更新の楽観的ロックを修正 (#6240 by @griffio)
- [Intellij Plugin] IDEA 2026.2 でクラッシュを引き起こす非推奨要素を修正 (#6247 by @griffio)
- [Gradle Plugin] AGP 8.9 から 8.11 において、生成されたソースが Kotlin コンパイルで認識されない問題を修正
- [PostgreSQL Dialect] プリミティブなバインド引数を使用する lower および upper 関数のデフォルトが TEXT になるよう修正 (#6262 by @griffio)
- [Compiler] アダプタを使用するデータクラスバインディングでの INSERT 値および null 許容性を変更するマイグレーションを修正 (#6269 by griffio)
- [Compiler] null 安全な演算子（IS および IS DISTINCT FROM）で null 許容バインド引数を使用するように修正 (#6265 by @griffio)
- [Gradle Plugin] プロジェクトの依存関係に AGP のバリアント解決を使用するように変更 (#6217 by @maxsav)
- [Gradle Plugin] ビルド間で AGP バリアントのリストが異なる場合の generateDatabaseInterface のビルドキャッシュミスを修正
- [Gradle Plugin] データベースを設定せずにプラグインを適用した場合に IDE 同期がクラッシュする問題を修正 (#6088)
- [PostgreSQL Dialect] ネストされた関数呼び出しを使用する場合の JSON 集約関数を修正 (#6281 by @griffio)
- [Paging3 Extension] 空のデータベースで KeyedQueryPagingSource がクラッシュする問題を修正 (#6284 by @woods-marshes)
- [Compiler] `COALESCE` などのカプセル化関数とともにミューテーター（更新系）ステートメントが使用された場合の Java 型アダプタの問題を修正 (#6292 by @griffio)
- [Compiler] モジュール名が大文字で始まっている場合に、生成されるコードのパッケージ名も大文字になってしまう問題を修正 (#6316 by @griffio)
- [PostgreSQL Dialect] 日付データ型の大文字と小文字を区別しないように許可 (#6328 by @griffio)

## [2.3.2] - 2026-03-16 {id="232-2026-03-16"}
[2.3.2]: https://github.com/sqldelight/sqldelight/releases/tag/2.3.2

### 追加 {id="added_4"}
- [PostgreSQL Dialect] ALTER TABLE ALTER TYPE USING 式のサポートを改善 (#6116 by @griffio)
- [PostgreSQL Dialect] DROP COLUMN IF EXISTS のサポートを追加 (#6112 by @griffio)
- [Gradle Plugin] SELECT のワイルドカード展開を無効化するための `expandSelectStar` フラグを追加 (#5813 by @griffio)
- [MySQL Dialect] ウィンドウ関数のサポートを追加 (#6086 by @griffio)
- [Gradle Plugin] 開始スキーマバージョンが 1 以外で verifyMigrations が true の場合にビルドが失敗する問題を修正 (#6017 by @neilgmiller)
- [Gradle Plugin] `SqlDelightWorkerTask` の設定可能性を高め、Windows 上での開発をサポートするようにデフォルト設定を更新 (#5215 by @MSDarwish2000)
- [SQLite Dialect] FTS5 仮想テーブルにおける合成列（synthesized column）のサポートを追加 (#5986 by @watbe)
- [PostgreSQL Dialect] Postgres の行レベルセキュリティ（RLS）のサポートを追加 (#6087 by @shellderp)
- [PostgreSQL Dialect] FOR UPDATE を拡張し、OF table、NO KEY UPDATE、NO WAIT をサポート (#6104 by @shellderp)
- [PostgreSQL Dialect] PostGIS の Point 型および関連関数をサポート (#5602 by @vanniktech)
- [Runtime] トランザクションの `CoroutineContext` を制御する仕組みを提供する `SuspendingTransacter.TransactionDispatcher` を追加 (#5967 by @eygraber)
- [Gradle Plugin] Android Gradle Plugin 9.0 の新しい DSL との完全な互換性を確保 (#6140)
- [PostgreSQL Dialect] PostgreSQL の CREATE TABLE ストレージパラメータをサポート (#6148 by @griffio)
- [PostgreSQL Dialect] PostgreSQL の一意テーブル制約における null 許容結果列を修正 (#6167 by @griffio)

### 変更 {id="changed_4"}
- [Compiler] コンパイラの出力型を java.lang.Void から kotlin.Nothing に変更 (#6099 by @griffio)
- [Compiler] パッケージ名にアンダースコアを使用できるように変更。以前はアンダースコアがサニタイズされ予期しない動作が発生していました (#6027 by @BierDav)
- [Paging Extension] AndroidX Paging に切り替え (#5910 by @jeffdgr8)
- [Android Driver] Android の minSdk を 23 に引き上げ (#6141)
- [Paging Extension] Paging 3.4.1 にアップグレードし、X64 Apple ターゲットを削除 (#6166)

### 修正 {id="fixed_5"}
- [IntelliJ Plugin] VFS リフレッシュイベント中に EDT 上でファイルタイプ検出がブロックされることによって発生していた IDE のフリーズを修正
- [SQLite Dialect] JSON パス演算子を使用した場合の SQLite 3.38 のコンパイルエラーを修正 (#6070 by @griffio)
- [SQLite Dialect] カスタム列型を使用する場合に group_concat 関数で String 型を使用するように修正 (#6082 by @griffio)
- [Gradle Plugin] 複雑なスキーマでハングするのを防ぐため、`VerifyMigrationTask` のパフォーマンスを改善 (#6073 by @Lightwood13)
- [Intellij Plugin] プラグイン初期化時の例外を修正し、非推奨メソッドを更新 (#6040 by @griffio)
- [Gradle Plugin] Android Gradle Plugin の組み込み Kotlin との互換性を修正 (#6139)

## [2.3.1] - 2025-03-12 {id="231-2025-03-12"}
[2.3.1]: https://github.com/sqldelight/sqldelight/releases/tag/2.3.1

リリース失敗。2.3.2 を使用してください！

## [2.3.0] - 2025-03-12 {id="230-2025-03-12"}
[2.3.0]: https://github.com/sqldelight/sqldelight/releases/tag/2.3.0

リリース失敗。2.3.2 を使用してください！

## [2.2.1] - 2025-11-13 {id="221-2025-11-13"}
[2.2.1]: https://github.com/sqldelight/sqldelight/releases/tag/2.2.1

### 追加 {id="added_5"}
- [PostgreSQL Dialect] Postgres の numeric/integer/biginteger 型マッピングを修正 (#5994 by @griffio)
- [Compiler] CAST が必要な場合にソースファイルの位置を含むようコンパイラエラーメッセージを改善 (#5979 by @griffio)
- [PostgreSQL Dialect] Postgres の JSON 演算子パス抽出のサポートを追加 (#5971 by @griffio)
- [SQLite Dialect] 共通テーブル式（CTE）を使用した MATERIALIZED クエリプランナーヒントに対する SQLite 3.35 のサポートを追加 (#5961 by @griffio)
- [PostgreSQL Dialect] 共通テーブル式（CTE）を使用した MATERIALIZED クエリプランナーヒントのサポートを追加 (#5961 by @griffio)
- [PostgreSQL Dialect] Postgres の JSON 集約 FILTER のサポートを追加 (#5957 by @griffio)
- [PostgreSQL Dialect] Postgres の Enum のサポートを追加 (#5935 by @griffio)
- [PostgreSQL Dialect] Postgres のトリガーの部分的なサポートを追加 (#5932 by @griffio)
- [PostgreSQL Dialect] SQL 式を JSON としてパースできるかどうかを確認する述語を追加 (#5843 by @griffio)
- [PostgreSQL Dialect] PostgreSQL の Comment On 文の部分的なサポートを追加 (#5808 by @griffio)
- [MySQL Dialect] インデックスの可視性（visibility）オプションのサポートを追加 (#5785 by @orenkislev-faire)
- [PostgreSql Dialect] TSQUERY データ型のサポートを追加 (#5779 by @griffio)
- [Gradle Plugin] モジュール追加時のバージョンカタログのサポートを追加 (#5755 by @DRSchlaubi)

### 変更 {id="changed_5"}
- 開発中のスナップショットは、Central Portal Snapshots リポジトリ（https://central.sonatype.com/repository/maven-snapshots/）に公開されるようになりました。
- [Compiler] コンストラクタ参照を使用して、デフォルトで生成されるクエリを簡素化 (#5814 by @jonapoul)

### 修正 {id="fixed_6"}
- [Compiler] 共通テーブル式（CTE）を含む View を使用した際のスタックオーバーフローを修正 (#5928 by @griffio)
- [Gradle Plugin] SqlDelight ツールウィンドウを開いて「New Connection」を追加する際のクラッシュを修正 (#5906 by @griffio)
- [IntelliJ Plugin] copy-to-sqlite ガターアクションにおけるスレッド関連のクラッシュを回避 (#5901 by @griffio)
- [IntelliJ Plugin] CREATE INDEX および CREATE VIEW スキーマ文を使用した場合の PostgreSQL ダイアレクトの修正 (#5772 by @griffio)
- [Compiler] 列を参照する際の FTS のスタックオーバーフローを修正 (#5896 by @griffio)
- [Compiler] With Recursive のスタックオーバーフローを修正 (#5892 by @griffio)
- [Compiler] Insert|Update|Delete Returning 文に対する通知を修正 (#5851 by @griffio)
- [Compiler] Long を返すトランザクションブロックの非同期結果型を修正 (#5836 by @griffio)
- [Compiler] SQL パラメータバインディングの計算量を O(n²) から O(n) に最適化 (#5898 by @chenf7)
- [SQLite Dialect] SQLite 3.18 で不足していた関数を修正 (#5759 by @griffio)

## [2.2.0] - 2025-11-13 {id="220-2025-11-13"}
[2.2.0]: https://github.com/sqldelight/sqldelight/releases/tag/2.2.0

アーティファクトが一部のみ公開されたリリース失敗版。2.2.1 を使用してください！

## [2.1.0] - 2025-05-16 {id="210-2025-05-16"}
[2.1.0]: https://github.com/sqldelight/sqldelight/releases/tag/2.1.0

### 追加 {id="added_6"}
- [WASM Driver] Web Worker ドライバに wasmJs のサポートを追加 (#5534 by @IlyaGulya)
- [PostgreSQL Dialect] PostgreSQL の配列を行に展開する UnNest のサポート (#5673 by @griffio)
- [PostgreSQL Dialect] PostgreSQL の TSRANGE/TSTZRANGE サポート (#5297 by @griffio)
- [PostgreSQL Dialect] PostgreSQL の Right Full Join (#5086 by @griffio)
- [PostgreSQL Dialect] PostgreSQL の日時・時間型からの extract (#5273 by @griffio)
- [PostgreSQL Dialect] PostgreSQL の配列包含演算子 (#4933 by @griffio)
- [PostgreSQL Dialect] PostgreSQL の drop constraint (#5288 by @griffio)
- [PostgreSQL Dialect] PostgreSQL の型キャスト (#5089 by @griffio)
- [PostgreSQL Dialect] サブクエリに対する PostgreSQL の lateral join 演算子 (#5122 by @griffio)
- [PostgreSQL Dialect] PostgreSQL の ILIKE 演算子 (#5330 by @griffio)
- [PostgreSQL Dialect] PostgreSQL の XML 型 (#5331 by @griffio)
- [PostgreSQL Dialect] PostgreSQL の AT TIME ZONE (#5243 by @griffio)
- [PostgreSQL Dialect] PostgreSQL の order by nulls のサポート (#5199 by @griffio)
- [PostgreSQL Dialect] PostgreSQL の現在日時関数のサポートを追加 (#5226 by @drewd)
- [PostgreSQL Dialect] PostgreSQL の正規表現演算子 (#5137 by @griffio)
- [PostgreSQL Dialect] BRIN、GiST を追加 (#5059 by @griffio)
- [MySQL Dialect] MySQL ダイアレクト向けの RENAME INDEX をサポート (#5212 by @orenkislev-faire)
- [JSON Extension] json table 関数にエイリアスを追加 (#5372 by @griffio)

### 変更 {id="changed_6"}
- [Compiler] 生成されたクエリファイルが、単純なミューテーターに対して更新行数を返すように変更 (#4578 by @MariusVolkhart)
- [Native Driver] DELETE、INSERT、UPDATE 文の readonly フラグを変更するため NativeSqlDatabase.kt を更新 (#5680 by @griffio)
- [PostgreSQL Dialect] PgInterval を String に変更 (#5403 by @griffio)
- [PostgreSQL Dialect] PostgreSQL 拡張機能を実装するための SqlDelight モジュールをサポート (#5677 by @griffio)

### 修正 {id="fixed_7"}
- [Compiler] 修正: 結果を伴うグループ化ステートメントを実行する際にクエリへ通知するよう修正 (#5006 by @vitorhugods)
- [Compiler] SqlDelightModule の型リゾルバを修正 (#5625 by @griffio)
- [Compiler] 5501 のエスケープされた列へのオブジェクト挿入を修正 (#5503 by @griffio)
- [Compiler] パスリンクが正しい行と文字位置でクリック可能になるようコンパイラのエラーメッセージを改善 (#5604 by @vanniktech)
- [Compiler] issue 5298 を修正: キーワードをテーブル名として使用できるように対応
- [Compiler] 名前付き execute を修正し、テストを追加
- [Compiler] 初期化ステートメントのソート時に外部キータスク制約を考慮するように修正 (#5325 by @TheMrMilchmann)
- [Compiler] タブが含まれている場合のエラー波線の位置を正しく調整 (#5224 by @drewd)
- [JDBC Driver] トランザクション終了時における connectionManager のメモリリークを修正
- [JDBC Driver] ドキュメントの記載どおり、SQLite のマイグレーションをトランザクション内で実行するように修正 (#5218 by @morki)
- [JDBC Driver] トランザクションの commit / rollback 後における接続リークを修正 (#5205 by @morki)
- [Gradle Plugin] `GenerateSchemaTask` の前に `DriverInitializer` を実行するように修正 (#5562 by @nwagu)
- [Runtime] 実際のドライバが非同期の場合に LogSqliteDriver でクラッシュする問題を修正 (#5723 by @edenman)
- [Runtime] StringBuilder の容量を修正 (#5192 by @janbina)
- [PostgreSQL Dialect] PostgreSQL の create or replace view (#5407 by @griffio)
- [PostgreSQL Dialect] PostgreSQL の to_json (#5606 by @griffio)
- [PostgreSQL Dialect] PostgreSQL の数値リゾルバ (#5399 by @griffio)
- [PostgreSQL Dialect] SQLite ウィンドウ関数 (#2799 by @griffio)
- [PostgreSQL Dialect] PostgreSQL の SELECT DISTINCT ON (#5345 by @griffio)
- [PostgreSQL Dialect] alter table add column if not exists (#5309 by @griffio)
- [PostgreSQL Dialect] PostgreSQL の非同期バインドパラメータ (#5313 by @griffio)
- [PostgreSQL Dialect] PostgreSQL のブールリテラル (#5262 by @griffio)
- [PostgreSQL Dialect] PostgreSQL のウィンドウ関数 (#5155 by @griffio)
- [PostgreSQL Dialect] PostgreSQL の isNull isNotNull 型 (#5173 by @griffio)
- [PostgreSQL Dialect] PostgreSQL の select distinct (#5172 by @griffio)
- [Paging Extension] Paging の初回読み込みリフレッシュを修正 (#5615 by @evant)
- [Paging Extension] macOS Native ターゲットを追加 (#5324 by @vitorhugods)
- [IntelliJ Plugin] K2 をサポート

## [2.0.2] - 2024-04-05 {id="202-2024-04-05"}
[2.0.2]: https://github.com/sqldelight/sqldelight/releases/tag/2.0.2

### 追加 {id="added_7"}
- [PostgreSQL Dialect] PostgreSQL の STRING_AGG 関数を追加 (#4950 by @anddani)
- [PostgreSQL Dialect] pg ダイアレクトに SET 文を追加 (#4927 by @de-luca)
- [PostgreSQL Dialect] PostgreSQL の alter column シーケンスパラメータを追加 (#4916 by @griffio)
- [PostgreSQL Dialect] INSERT 文における PostgreSQL の alter column default サポートを追加 (#4912 by @griffio)
- [PostgreSQL Dialect] PostgreSQL の alter sequence および drop sequence を追加 (#4920 by @griffio)
- [PostgreSQL Dialect] Postgres の正規表現関数定義を追加 (#5025 by @MariusVolkhart)
- [PostgreSQL Dialect] GIN のグラマーを追加 (#5027 by @griffio)

### 変更 {id="changed_7"}
- [IDE Plugin] 最小バージョンを 2023.1 / Android Studio Iguana に変更
- [Compiler] encapsulatingType で型の null 許容性をオーバーライドできるように変更 (#4882 by @eygraber)
- [Compiler] SELECT * の列名をインライン化
- [Gradle Plugin] processIsolation に切り替え (#5068 by @nwagu)
- [Android Runtime] Android の minSDK を 21 に引き上げ (#5094 by @hfhbd)
- [Drivers] ダイアレクト開発者向けに、より多くの JDBC/R2DBC ステートメントメソッドを公開 (#5098 by @hfhbd)

### 修正 {id="fixed_8"}
- [PostgreSQL Dialect] PostgreSQL の alter table alter column を修正 (#4868 by @griffio)
- [PostgreSQL Dialect] テーブルモデルのインポート欠落に関する 4448 を修正 (#4885 by @griffio)
- [PostgreSQL Dialect] PostgreSQL のデフォルト制約関数に関する 4932 を修正 (#4934 by @griffio)
- [PostgreSQL Dialect] マイグレーション中の alter table rename column における PostgreSQL の ClassCastException（4879）を修正 (#4880 by @griffio)
- [PostgreSQL Dialect] PostgreSQL の create extension に関する 4474 を修正 (#4541 by @griffio)
- [PostgreSQL Dialect] PostgreSQL の add Primary Key での非 null 型に関する 5018 を修正 (#5020 by @griffio)
- [PostgreSQL Dialect] 集約式に関する 4703 を修正 (#5071 by @griffio)
- [PostgreSQL Dialect] PostgreSQL の JSON に関する 5028 を修正 (#5030 by @griffio)
- [PostgreSQL Dialect] PostgreSQL の JSON 演算子に関する 5040 を修正 (#5041 by @griffio)
- [PostgreSQL Dialect] 5040 に対する JSON 演算子のバインディングを修正 (#5100 by @griffio)
- [PostgreSQL Dialect] tsvector に関する 5082 を修正 (#5104 by @griffio)
- [PostgreSQL Dialect] PostgreSQL の UPDATE FROM 文における列の隣接関係に関する 5032 を修正 (#5035 by @griffio)
- [SQLite Dialect] SQLite の alter table rename column に関する 4897 を修正 (#4899 by @griffio)
- [IDE Plugin] エラーハンドラのクラッシュを修正 (#4988 by @aperfilyev)
- [IDE Plugin] IDEA 2023.3 で BugSnag の初期化に失敗する問題を修正 (by @aperfilyev)
- [IDE Plugin] プラグイン経由で IntelliJ で .sq ファイルを開いた際の PluginException を修正 (by @aperfilyev)
- [IDE Plugin] すでにプラグインの依存関係に含まれているため、kotlin lib を IntelliJ プラグイン内にバンドルしないように変更 (#5126)
- [IDE Plugin] stream の代わりに extensions 配列を使用するように変更 (#5127)

## [2.0.1] - 2023-12-01 {id="201-2023-12-01"}
[2.0.1]: https://github.com/sqldelight/sqldelight/releases/tag/2.0.1

### 追加 {id="added_8"}
- [Compiler] SELECT 実行時の複数列式（multi-column-expr）のサポートを追加 (#4453 by @Adriel-M)
- [PostgreSQL Dialect] PostgreSQL の CREATE INDEX CONCURRENTLY のサポートを追加 (#4531 by @griffio)
- [PostgreSQL Dialect] PostgreSQL の CTE 補助ステートメントが互いを参照できるように許可 (#4493 by @griffio)
- [PostgreSQL Dialect] 二項式および SUM に対する PostgreSQL 型のサポートを追加 (#4539 by @Adriel-M)
- [PostgreSQL Dialect] PostgreSQL の SELECT DISTINCT ON 構文のサポートを追加 (#4584 by @griffio)
- [PostgreSQL Dialect] SELECT 文における PostgreSQL JSON 関数のサポートを追加 (#4590 by @MariusVolkhart)
- [PostgreSQL Dialect] generate_series PostgreSQL 関数を追加 (#4717 by @griffio)
- [PostgreSQL Dialect] Postgres の文字列関数定義を追加 (#4752 by @MariusVolkhart)
- [PostgreSQL Dialect] min および max 集約関数に DATE PostgreSQL 型を追加 (#4816 by @anddani)
- [PostgreSQL Dialect] SqlBinaryExpr に PostgreSQL の日時・時間型を追加 (#4657 by @griffio)
- [PostgreSQL Dialect] postgres ダイアレクトに TRUNCATE を追加 (#4817 by @de-luca)
- [SQLite 3.35 Dialect] 順番に評価される複数の ON CONFLICT 節を許可 (#4551 by @griffio)
- [JDBC Driver] より快適な SQL 編集のために Language アノテーションを追加 (#4602 by @MariusVolkhart)
- [Native Driver] Native ドライバ: linuxArm64 のサポートを追加 (#4792 by @hfhbd)
- [Android Driver] AndroidSqliteDriver に windowSizeBytes パラメータを追加 (#4804 by @BoD)
- [Paging3 Extension] 機能追加: OffsetQueryPagingSource に initialOffset を追加 (#4802 by @MohamadJaara)

### 変更 {id="changed_8"}
- [Compiler] 適切な箇所で Kotlin の型を優先するように変更 (#4517 by @eygraber)
- [Compiler] 値型の INSERT を行う際、常に列名を含めるように変更 (#4864)
- [PostgreSQL Dialect] PostgreSQL ダイアレクトから実験的（experimental）ステータスを削除 (#4443 by @hfhbd)
- [PostgreSQL Dialect] PostgreSQL の型に関するドキュメントを更新 (#4569 by @MariusVolkhart)
- [R2DBC Driver] PostgreSQL での整数データ型処理時のパフォーマンスを最適化 (#4588 by @MariusVolkhart)

### 削除 {id="removed"}
- [SQLite Javascript Driver] sqljs-driver を削除 (#4613, #4670 by @dellisd)

### 修正 {id="fixed_9"}
- [Compiler] パラメータがなく戻り値を持つグループ化ステートメントのコンパイルを修正 (#4699 by @griffio)
- [Compiler] SqlBinaryExpr での引数バインディングを修正 (#4604 by @griffio)
- [IDE Plugin] 設定されている場合は IDEA Project JDK を使用するように修正 (#4689 by @griffio)
- [IDE Plugin] IDEA 2023.2 以降での "Unknown element type: TYPE_NAME" エラーを修正 (#4727)
- [IDE Plugin] 2023.2 とのいくつかの互換性の問題を修正
- [Gradle Plugin] `verifyMigrationTask` Gradle タスクのドキュメントを訂正 (#4713 by @joshfriend)
- [Gradle Plugin] データベースを検証する前にデータベースを生成するよう促す Gradle タスク出力メッセージを追加 (#4684 by @jingwei99)
- [PostgreSQL Dialect] PostgreSQL の列の名前変更を複数回行う処理を修正 (#4566 by @griffio)
- [PostgreSQL Dialect] PostgreSQL の alter column の null 許容性に関する 4714 を修正 (#4831 by @griffio)
- [PostgreSQL Dialect] alter table alter column に関する 4837 を修正 (#4846 by @griffio)
- [PostgreSQL Dialect] PostgreSQL のシーケンスに関する 4501 を修正 (#4528 by @griffio)
- [SQLite Dialect] 列式で JSON 二項演算子を使用できるように許可 (#4776 by @eygraber)
- [SQLite Dialect] 名前で複数の列が見つかった場合の Update From の誤検知を修正 (#4777 by @eygraber)
- [Native Driver] 名前付きインメモリデータベースをサポート (#4662 by @05nelsonm)
- [Native Driver] クエリリスナーコレクションのスレッド安全性を確保 (#4567 by @kpgalligan)
- [JDBC Driver] ConnectionManager での接続リークを修正 (#4589 by @MariusVolkhart)
- [JDBC Driver] ConnectionManager タイプを選択する際の JdbcSqliteDriver の URL パースを修正 (#4656 by @05nelsonm)

## [2.0.0] - 2023-07-26 {id="200-2023-07-26"}
[2.0.0]: https://github.com/sqldelight/sqldelight/releases/tag/2.0.0

### 追加 {id="added_9"}
- [MySQL Dialect] MySQL: IF 式での timestamp/bigint をサポート (#4329 by @shellderp)
- [MySQL Dialect] MySQL: now を追加 (#4431 by @hfhbd)
- [Web Driver] NPM パッケージの公開を有効化 (#4364)
- [IDE Plugin] Gradle ツーリング接続が失敗した際にスタックトレースを表示できるように対応 (#4383)

### 変更 {id="changed_9"}
- [Sqlite Driver] JdbcSqliteDriver におけるスキーママイグレーションの使用を簡素化 (#3737 by @morki)
- [R2DBC Driver] 真の非同期 R2DBC カーソルに対応 (#4387 by @hfhbd)

### 修正 {id="fixed_10"}
- [IDE Plugin] 必要になるまでデータベースプロジェクトサービスをインスタンス化しないように変更 (#4382)
- [IDE Plugin] find usages 中のプロセスキャンセルを適切に処理 (#4340)
- [IDE Plugin] 非同期コードの IDE 生成を修正 (#4406)
- [IDE Plugin] パッケージ構造の組み立てを1回のみ計算するようにし、EDT 外に移動 (#4417)
- [IDE Plugin] 2023.2 での Kotlin 型解決に正しいスタブインデックスキーを使用するように修正 (#4416)
- [IDE Plugin] 検索を実行する前にインデックスの準備が整うのを待つように修正 (#4419)
- [IDE Plugin] インデックスが利用できない場合は定義元ジャンプ（goto）を実行しないように変更 (#4420)
- [Compiler] グループ化ステートメントの結果式を修正 (#4378)
- [Compiler] 仮想テーブルをインターフェース型として使用しないように修正 (#4427 by @hfhbd)

## [2.0.0-rc02] - 2023-06-27 {id="200-rc02-2023-06-27"}
[2.0.0-rc02]: https://github.com/sqldelight/sqldelight/releases/tag/2.0.0-rc02

### 追加 {id="added_10"}
- [MySQL Dialect] 小文字の日付型、および日付型に対する min と max をサポート (#4243 by @shellderp)
- [MySQL Dialect] 二項式および SUM に対する MySQL の型をサポート (#4254 by @shellderp)
- [MySQL Dialect] 表示幅（display width）のない符号なし整数（unsigned int）をサポート (#4306 by @shellderp)
- [MySQL Dialect] LOCK IN SHARED MODE をサポート
- [PostgreSQL Dialect] min max に boolean と Timestamp を追加 (#4245 by @griffio)
- [PostgreSQL Dialect] Postgres: ウィンドウ関数のサポートを追加 (#4283 by @hfhbd)
- [Runtime] ランタイムに linuxArm64、androidNative、watchosDeviceArm ターゲットを追加 (#4258 by @hfhbd)
- [Paging Extension] Paging エクステンションに linux および mingw x64 ターゲットを追加 (#4280 by @chippman)

### 変更 {id="changed_10"}
- [Gradle Plugin] Android API 34 の自動ダイアレクトサポートを追加 (#4251)
- [Paging Extension] QueryPagingSource で SuspendingTransacter のサポートを追加 (#4292 by @daio)
- [Runtime] addListener API を改善 (#4244 by @hfhbd)
- [Runtime] マイグレーションバージョンとして Long を使用するように変更 (#4297 by @hfhbd)

### 修正 {id="fixed_11"}
- [Gradle Plugin] 生成されるソースに対して安定した出力パスを使用するように修正 (#4269 by @joshfriend)
- [Gradle Plugin] Gradle の細かな調整 (#4222 by @3flex)

## [2.0.0-rc01] - 2023-05-29 {id="200-rc01-2023-05-29"}
[2.0.0-rc01]: https://github.com/sqldelight/sqldelight/releases/tag/2.0.0-rc01

### 追加 {id="added_11"}
- [Paging] Paging エクステンションに js browser ターゲットを追加 (#3843 by @sproctor)
- [Paging] androidx-paging3 エクステンションに iosSimulatorArm64 ターゲットを追加 (#4117)
- [PostgreSQL Dialect] gen_random_uuid() のサポートとテストを追加 (#3855 by @davidwheeler123)
- [PostgreSQL Dialect] PostgreSQL の ALTER TABLE ADD CONSTRAINT (#4116 by @griffio)
- [PostgreSQL Dialect] ALTER TABLE ADD CONSTRAINT CHECK (#4120 by @griffio)
- [PostgreSQL Dialect] PostgreSQL の文字長関数を追加 (#4121 by @griffio)
- [PostgreSQL Dialect] PostgreSQL の列デフォルト interval を追加 (#4142 by @griffio)
- [PostgreSQL Dialect] PostgreSQL の interval 列結果を追加 (#4152 by @griffio)
- [PostgreSQL Dialect] PostgreSQL の Alter Column を追加 (#4165 by @griffio)
- [PostgreSQL Dialect] PostgreSQL: date_part を追加 (#4198 by @hfhbd)
- [MySQL Dialect] SQL の文字長関数を追加 (#4134 by @griffio)
- [IDE Plugin] sqldelight ディレクトリの候補サジェストを追加 (#3976 by @aperfilyev)
- [IDE Plugin] プロジェクトツリー内の中間パッケージをコンパクト化 (#3992 by @aperfilyev)
- [IDE Plugin] JOIN 節のコード補完を追加 (#4086 by @aperfilyev)
- [IDE Plugin] ビュー作成のインテンションとライブテンプレートを追加 (#4074 by @aperfilyev)
- [IDE Plugin] DELETE または UPDATE 内での WHERE の欠落に関する警告を追加 (#4058 by @aperfilyev)
- [Gradle Plugin] 型安全なプロジェクトアクセサを有効化 (#4005 by @hfhbd)

### 変更 {id="changed_11"}
- [Gradle Plugin] ServiceLoader メカニズムを使用して VerifyMigrationTask に DriverInitializer を登録できるように変更 (#3986 by @C2H6O)
- [Gradle Plugin] 明示的なコンパイラ環境を作成 (#4079 by @hfhbd)
- [JS Driver] Web Worker ドライバを別のアーティファクトに分割
- [JS Driver] JsWorkerSqlCursor を非公開に変更 (#3874 by @hfhbd)
- [JS Driver] sqljs ドライバの公開を無効化 (#4108)
- [Runtime] 同期ドライバには同期スキーマイニシャライザが必要であることを強制 (#4013)
- [Runtime] カーソルの非同期サポートを改善 (#4102)
- [Runtime] 非推奨ターゲットを削除 (#4149 by @hfhbd)
- [Runtime] レガシーメモリモデル（old MM）のサポートを削除 (#4148 by @hfhbd)

### 修正 {id="fixed_12"}
- [R2DBC Driver] R2DBC: ドライバのクローズを await するように修正 (#4139 by @hfhbd)
- [Compiler] database create(SqlDriver) にマイグレーションからの PRAGMA を含めるように修正 (#3845 by @MariusVolkhart)
- [Compiler] RETURNING 節のコード生成を修正 (#3872 by @MariusVolkhart)
- [Compiler] 仮想テーブルの型を生成しないように修正 (#4015)
- [Gradle Plugin] Gradle プラグインの細かな QoL 改善 (#3930 by @zacsweers)
- [IDE Plugin] 未解決の Kotlin 型を修正 (#3924 by @aperfilyev)
- [IDE Plugin] ワイルドカード展開インテンションが修飾子付きで動作するよう修正 (#3979 by @aperfilyev)
- [IDE Plugin] JAVA_HOME が見つからない場合に利用可能な JDK を使用するように修正 (#3925 by @aperfilyev)
- [IDE Plugin] パッケージ名に対する find usages を修正 (#4010)
- [IDE Plugin] 無効な要素に対して自動インポートを表示しないように変更 (#4008)
- [IDE Plugin] ダイアレクトが見つからない場合は名前解決を行わないように変更 (#4009)
- [IDE Plugin] 無効化された状態の間はコンパイラの IDE 実行を無視するように修正 (#4016)
- [IDE Plugin] IntelliJ 2023.1 のサポートを追加 (#4037 by @madisp)
- [IDE Plugin] 列名変更時に名前付き引数の使用箇所も名前変更するよう修正 (#4027 by @aperfilyev)
- [IDE Plugin] マイグレーション追加ポップアップを修正 (#4105 by @aperfilyev)
- [IDE Plugin] マイグレーションファイル内の SchemaNeedsMigrationInspection を無効化 (#4106 by @aperfilyev)
- [IDE Plugin] マイグレーション生成に型名ではなく SQL の列名を使用するように修正 (#4112 by @aperfilyev)

## [2.0.0-alpha05] - 2023-01-20 {id="200-alpha05-2023-01-20"}
[2.0.0-alpha05]: https://github.com/sqldelight/sqldelight/releases/tag/2.0.0-alpha05

### 追加 {id="added_12"}
- [Paging] マルチプラットフォーム Paging エクステンション (by @jeffdgr8)
- [Runtime] Listener インターフェースに fun 修飾子を追加
- [SQLite Dialect] SQLite 3.33 のサポートを追加（UPDATE FROM）(by @eygraber)
- [PostgreSQL Dialect] PostgreSQL での UPDATE FROM をサポート (by @eygraber)

### 変更 {id="changed_12"}
- [RDBC Driver] コネクションを公開 (by @hfhbd)
- [Runtime] マイグレーションコールバックをメインの `migrate` 関数内に移動
- [Gradle Plugin] ダウンストリームプロジェクトから Configuration を非表示化
- [Gradle Plugin] IntelliJ のみを shade するよう変更 (by @hfhbd)
- [Gradle Plugin] Kotlin 1.8.0-Beta をサポートし、マルチバージョン Kotlin テストを追加 (by @hfhbd)

### 修正 {id="fixed_13"}
- [RDBC Driver] 代わりに javaObjectType を使用するように修正 (by @hfhbd)
- [RDBC Driver] bindStatement でのプリミティブな null 値を修正 (by @hfhbd)
- [RDBC Driver] R2DBC 1.0 をサポート (by @hfhbd)
- [PostgreSQL Dialect] Postgres: 型パラメータのない配列を修正 (by @hfhbd)
- [IDE Plugin] IntelliJ を 221.6008.13 にアップデート (by @hfhbd)
- [Compiler] 純粋なビューから再帰的な元のテーブルを解決するように修正 (by @hfhbd)
- [Compiler] テーブルの外部キー節の値クラスを使用するように修正 (by @hfhbd)
- [Compiler] 括弧なしのバインド式をサポートするよう SelectQueryGenerator を修正 (by @bellatoris)
- [Compiler] トランザクション使用時に ${name}Indexes 変数が重複生成される問題を修正 (by @sachera)

## [1.5.5] - 2023-01-20 {id="155-2023-01-20"}
[1.5.5]: https://github.com/sqldelight/sqldelight/releases/tag/1.5.5

これは Kotlin 1.8 および IntelliJ 2021+ 向けの互換性リリースであり、JDK 17 をサポートしています。

## [1.5.4] - 2022-10-06 {id="154-2022-10-06"}
[1.5.4]: https://github.com/sqldelight/sqldelight/releases/tag/1.5.4

これは Kotlin 1.7.20 および AGP 7.3.0 向けの互換性アップデートです。

## [2.0.0-alpha04] - 2022-10-03 {id="200-alpha04-2022-10-03"}
[2.0.0-alpha04]: https://github.com/sqldelight/sqldelight/releases/tag/2.0.0-alpha04

### 破壊的変更 {id="breaking-changes"}

- Paging 3 エクステンション API が変更され、count には int 型のみが許可されるようになりました。
- コルーチンエクステンションで、ディスパッチャのデフォルト値がなくなり、渡すことが必須になりました。
- Dialect および Driver クラスが final になったため、継承ではなく委譲（delegation）を使用してください。

### 追加 {id="added_13"}
- [HSQL Dialect] Hsql: INSERT の生成列で DEFAULT の使用をサポート (#3372 by @hfhbd)
- [PostgreSQL Dialect] PostgreSQL: INSERT の生成列で DEFAULT の使用をサポート (#3373 by @hfhbd)
- [PostgreSQL Dialect] PostgreSQL に NOW() を追加 (#3403 by @hfhbd)
- [PostgreSQL Dialect] PostgreSQL に NOT 演算子を追加 (#3504 by @hfhbd)
- [Paging] *QueryPagingSource への CoroutineContext の受け渡しを許可 (#3384)
- [Gradle Plugin] ダイアレクトに対するバージョンカタログサポートを改善 (#3435)
- [Native Driver] NativeSqliteDriver の DatabaseConfiguration 作成時に介入できるコールバックを追加 (#3512 by @svenjacobs)

### 変更 {id="changed_13"}
- [Paging] KeyedQueryPagingSource を利用する QueryPagingSource 関数にデフォルトディスパッチャを追加 (#3385)
- [Paging] OffsetQueryPagingSource が Int のみで動作するように変更 (#3386)
- [Async Runtime] await* を上位クラスの ExecutableQuery に移動 (#3524 by @hfhbd)
- [Coroutines Extensions] Flow エクステンションのデフォルトパラメータを削除 (#3489)

### 修正 {id="fixed_14"}
- [Gradle Plugin] Kotlin 1.7.20 に更新 (#3542 by @zacsweers)
- [R2DBC Driver] 常に値を送信するとは限らない R2DBC の変更に追従 (#3525 by @hfhbd)
- [HSQL Dialect] Hsql で失敗していた SQLite の VerifyMigrationTask を修正 (#3380 by @hfhbd)
- [Gradle Plugin] タスクを遅延コンフィグレーション（lazy configuration）API を使用するように変換 (by @3flex)
- [Gradle Plugin] Kotlin 1.7.20 での NPE を回避 (#3398 by @ZacSweers)
- [Gradle Plugin] squash migrations タスクの説明を修正 (#3449)
- [IDE Plugin] 新しい Kotlin プラグインでの NoSuchFieldError を修正 (#3422 by @madisp)
- [IDE Plugin] IDEA: UnusedQueryInspection の ArrayIndexOutOfBoundsException を修正 (#3427 by @vanniktech)
- [IDE Plugin] 古い Kotlin プラグインの参照にリフレクションを使用するように変更
- [Compiler] 拡張関数を持つカスタムダイアレクトでインポートが作成されない問題を修正 (#3338 by @hfhbd)
- [Compiler] `CodeBlock.of("${CodeBlock.toString()}")` のエスケープを修正 (#3340 by @hfhbd)
- [Compiler] マイグレーション内の非同期 execute 文を await するように修正 (#3352)
- [Compiler] AS を修正 (#3370 by @hfhbd)
- [Compiler] `getObject` メソッドが実際の型の自動補完をサポート (#3401 by @robxyy)
- [Compiler] 非同期のグループ化された returning 文のコード生成を修正 (#3411)
- [Compiler] 可能であればバインドパラメータの Kotlin 型を推論し、不可能な場合はより分かりやすいエラーメッセージで失敗するように改善 (#3413 by @hfhbd)
- [Compiler] ABS("foo") を許可しないように修正 (#3430 by @hfhbd)
- [Compiler] 他のパラメータからの Kotlin 型推論をサポート (#3431 by @hfhbd)
- [Compiler] 常にデータベース実装を作成するように修正 (#3540 by @hfhbd)
- [Compiler] JavaDoc を緩和し、カスタムマッパー関数にも追加 (#3554 @hfhbd)
- [Compiler] バインディング内の DEFAULT を修正 (by @hfhbd)
- [Paging] Paging 3 を修正 (#3396)
- [Paging] Long による OffsetQueryPagingSource の構築を許可 (#3409)
- [Paging] 静的に Dispatchers.Main を置き換えないように修正 (#3428)

## [2.0.0-alpha03] - 2022-06-17 {id="200-alpha03-2022-06-17"}
[2.0.0-alpha03]: https://github.com/sqldelight/sqldelight/releases/tag/2.0.0-alpha03

### 破壊的変更 {id="breaking-changes_1"}

- ダイアレクトは通常の Gradle 依存関係のように参照されるようになりました。
```groovy
sqldelight {
  MyDatabase {
    dialect("app.cash.sqldelight:postgres-dialect:2.0.0-alpha03")
  }
}
```
- `AfterVersionWithDriver` 型が削除され、常にドライバを持つ `AfterVersion` に統合されました。
- `Schema` 型は `SqlDriver` のサブタイプではなくなりました。
- `PreparedStatement` API のインデックスが 0 始まり（zero-based）で呼び出されるようになりました。

### 追加 {id="added_14"}
- [IDE Plugin] 実行中のデータベースに対して SQLite、MySQL、PostgreSQL のコマンドを実行するサポートを追加 (#2718 by @aperfilyev)
- [IDE Plugin] Android Studio の Database Inspector のサポートを追加 (#3107 by @aperfilyev)
- [Runtime] 非同期ドライバのサポートを追加 (#3168 by @dellisd)
- [Native Driver] 新しい Kotlin/Native メモリモデルをサポート (#3177 by @kpgalligan)
- [JS Driver] SqlJs ワーカー用のドライバを追加 (#3203 by @dellisd)
- [Gradle Plugin] SQLDelight タスクのクラスパスを公開
- [Gradle Plugin] マイグレーションを統合（squash）する Gradle タスクを追加
- [Gradle Plugin] マイグレーションチェック中にスキーマ定義を無視するフラグを追加
- [MySQL Dialect] MySQL での FOR SHARE および FOR UPDATE をサポート (#3098)
- [MySQL Dialect] MySQL のインデックスヒントをサポート (#3099)
- [PostgreSQL Dialect] date_trunc を追加 (#3295 by @hfhbd)
- [JSON Extensions] JSON テーブル関数をサポート (#3090)

### 変更 {id="changed_14"}
- [Runtime] ドライバを持たない AfterVersion 型を削除 (#3091)
- [Runtime] Schema 型をトップレベルに移動
- [Runtime] サードパーティ実装をサポートするため、ダイアレクトとリゾルバを open に変更 (#3232 by @hfhbd)
- [Compiler] 失敗レポートにコンパイルに使用されたダイアレクトを含めるように変更 (#3086)
- [Compiler] 未使用のアダプタをスキップするように変更 (#3162 by @eygraber)
- [Compiler] PrepareStatement で 0 始まりのインデックスを使用するように変更 (#3269 by @hfhbd)
- [Gradle Plugin] ダイアレクトを文字列ではなく適切な Gradle 依存関係として指定するように変更 (#3085)
- [Gradle Plugin] Gradle Verify Task: データベースファイルが存在しない場合に例外をスローするように変更 (#3126 by @vanniktech)

### 修正 {id="fixed_15"}
- [Gradle Plugin] Gradle プラグインの細かなクリーンアップと調整 (#3171 by @3flex)
- [Gradle Plugin] 生成ディレクトリに AGP 文字列を使用しないように変更
- [Gradle Plugin] AGP の namespace 属性を使用するように変更 (#3220)
- [Gradle Plugin] kotlin-stdlib を Gradle プラグインのランタイム依存関係として追加しないように変更 (#3245 by @mbonnin)
- [Gradle Plugin] マルチプラットフォーム設定を簡素化 (#3246 by @mbonnin)
- [Gradle Plugin] JS のみのプロジェクトをサポート (#3310 by @hfhbd)
- [IDE Plugin] Gradle ツーリング API に JAVA_HOME を使用するように変更 (#3078)
- [IDE Plugin] IDE プラグイン内部で正しいクラスローダー上に JDBC ドライバをロードするように修正 (#3080)
- [IDE Plugin] 既存の PSI 変更中のエラーを回避するため、無効化する前にファイル要素を null としてマーク (#3082)
- [IDE Plugin] ALTER TABLE 文で新しいテーブル名の使用箇所を検索する際にクラッシュしないよう修正 (#3106)
- [IDE Plugin] インスペクタを最適化し、予期される例外タイプに対してサイレントに失敗できるように対応 (#3121)
- [IDE Plugin] 生成ディレクトリであるべきファイルを削除するように修正 (#3198)
- [IDE Plugin] not-safe な演算子の呼び出しを修正
- [Compiler] RETURNING 文を伴う UPDATE および DELETE が確実にクエリを実行するように修正 (#3084)
- [Compiler] 複合 SELECT（compound selects）で引数の型を正しく推論するように修正 (#3096)
- [Compiler] 共通テーブル式（CTE）はデータクラスを生成しないため、それらを返さないように修正 (#3097)
- [Compiler] 最上位のマイグレーションファイルの検索を高速化 (#3108)
- [Compiler] パイプ演算子で null 許容性を適切に継承するように修正
- [Compiler] ANSI SQL の iif 関数をサポート
- [Compiler] 空のクエリファイルを生成しないように修正 (#3300 by @hfhbd)
- [Compiler] 疑問符のみのアダプタを修正 (#3314 by @hfhbd)
- [PostgreSQL Dialect] Postgres の主キー列が常に非 null になるよう修正 (#3092)
- [PostgreSQL Dialect] 複数テーブルで同名の場合の copy を修正 (#3297 by @hfhbd)
- [SQLite 3.35 Dialect] 変更対象テーブルからインデックス付きの列を削除する場合にのみエラーを表示するように修正 (#3158 by @eygraber)

## [2.0.0-alpha02] - 2022-04-13 {id="200-alpha02-2022-04-13"}
[2.0.0-alpha02]: https://github.com/sqldelight/sqldelight/releases/tag/2.0.0-alpha02

### 破壊的変更 {id="breaking-changes_2"}

- すべての `app.cash.sqldelight.runtime.rx` を `app.cash.sqldelight.rx2` に置換する必要があります

### 追加 {id="added_15"}
- [Compiler] グループ化ステートメントの末尾での RETURNING をサポート
- [Compiler] ダイアレクトモジュールによるコンパイラ拡張をサポートし、SQLite JSON 拡張機能を追加 (#1379, #2087)
- [Compiler] 値を返す PRAGMA 文をサポート (#1106)
- [Compiler] マークされた列に対する値型（value types）の生成をサポート
- [Compiler] 楽観的ロックとバリデーションのサポートを追加 (#1952)
- [Compiler] 複数更新ステートメントをサポート
- [PostgreSQL] Postgres の RETURNING 文をサポート
- [PostgreSQL] Postgres の日付型をサポート
- [PostgreSQL] Postgres の INTERVAL 型をサポート
- [PostgreSQL] Postgres の BOOLEAN 型をサポートし、ALTER TABLE での INSERT を修正
- [PostgreSQL] Postgres でのオプションの LIMIT をサポート
- [PostgreSQL] Postgres の BYTEA 型をサポート
- [PostgreSQL] Postgres の SERIAL 型のテストを追加
- [PostgreSQL] Postgres の FOR UPDATE 構文をサポート
- [PostgreSQL] PostgreSQL の配列型をサポート
- [PostgreSQL] Postgres における UUID 型の適切な保存・取得に対応
- [PostgreSQL] PostgreSQL の NUMERIC 型をサポート (#1882)
- [PostgreSQL] 共通テーブル式内でのクエリの RETURNING をサポート (#2471)
- [PostgreSQL] JSON 固有の演算子をサポート
- [PostgreSQL] Postgres の COPY を追加 (by @hfhbd)
- [MySQL] MySQL の REPLACE をサポート
- [MySQL] MySQL の NUMERIC/BigDecimal 型をサポート (#2051)
- [MySQL] MySQL の TRUNCATE 文をサポート
- [MySQL] MySQL の JSON 固有の演算子をサポート (by @eygraber)
- [MySQL] MySQL の INTERVAL をサポート (#2969 by @eygraber)
- [HSQL] HSQL のウィンドウ機能を追加
- [SQLite] WHERE 句内の null 許容パラメータに対する等価性チェックを置き換えないように修正 (#1490 by @eygraber)
- [SQLite] SQLite 3.35 の RETURNING 文をサポート (#1490 by @eygraber)
- [SQLite] GENERATED 句をサポート
- [SQLite] SQLite 3.38 ダイアレクトのサポートを追加 (by @eygraber)

### 変更 {id="changed_15"}
- [Compiler] 生成コードを整理
- [Compiler] グループ化ステートメント内でのテーブルパラメータの使用を禁止 (#1822)
- [Compiler] グループ化されたクエリをトランザクション内に配置 (#2785)
- [Runtime] ドライバの execute メソッドから更新行数を返すように変更
- [Runtime] コネクションにアクセスするクリティカルセクション内に SqlCursor を閉じ込めるように変更 (#2123 by @andersio)
- [Gradle Plugin] マイグレーションのスキーマ定義を比較するように変更 (#841)
- [PostgreSQL] Postgres での二重引用符（ダブルクォート）を不許可に変更
- [MySQL] MySQL での == の使用をエラーとするように変更 (#2673)

### 修正 {id="fixed_16"}
- [Compiler] 異なるテーブルからの同一アダプタ型が 2.0 alpha でコンパイルエラーを引き起こす問題を修正
- [Compiler] UPSERT 文のコンパイル時の問題を修正 (#2791)
- [Compiler] 複数のマッチが存在する場合、クエリ結果が SELECT 内のテーブルを使用するように修正 (#1874, #2313)
- [Compiler] INSTEAD OF トリガーを持つビューの更新をサポート (#1018)
- [Compiler] 関数名における FROM および FOR をサポート
- [Compiler] 関数式で SEPARATOR キーワードを許可
- [Compiler] ORDER BY 内でエイリアスされたテーブルの ROWID にアクセスできない問題を修正
- [Compiler] MySQL の HAVING 句でエイリアスされた列名が認識されない問題を修正
- [Compiler] 誤った 'Multiple columns found' エラーを修正
- [Compiler] PRAGMA locking_mode = EXCLUSIVE; を設定できない問題を修正
- [PostgreSQL] PostgreSQL の列名変更を修正
- [MySQL] MySQL 関数の UNIX_TIMESTAMP、TO_SECONDS、JSON_ARRAYAGG が認識されない問題を修正
- [SQLite] SQLite のウィンドウ機能を修正
- [IDE Plugin] 空の進捗インジケータ内で goto ハンドラを実行するように修正 (#2990)
- [IDE Plugin] プロジェクトが未設定の場合にハイライトビジターが実行されないように修正 (#2981, #2976)
- [IDE Plugin] 伝播して生成されるコードも IDE 内で確実に更新されるよう修正 (#1837)
- [IDE Plugin] ダイアレクト更新時にインデックスを無効化するように修正

## [2.0.0-alpha01] - 2022-03-31 {id="200-alpha01-2022-03-31"}
[2.0.0-alpha01]: https://github.com/sqldelight/sqldelight/releases/tag/2.0.0-alpha01

これは 2.0 の最初のアルファリリースであり、いくつかの破壊的変更が含まれています。今後も ABI を破壊する変更が予想されるため、このリリースに依存するライブラリは公開しないでください（アプリケーションでの利用は問題ありません）。

### 破壊的変更 {id="breaking-changes_3"}

- まず、`com.squareup.sqldelight` のすべての記述を `app.cash.sqldelight` に置換する必要があります
- 次に、`app.cash.sqldelight.android` のすべての記述を `app.cash.sqldelight.driver.android` に置換する必要があります
- 続いて、`app.cash.sqldelight.sqlite.driver` のすべての記述を `app.cash.sqldelight.driver.jdbc.sqlite` に置換する必要があります
- さらに、`app.cash.sqldelight.drivers.native` のすべての記述を `app.cash.sqldelight.driver.native` に置換する必要があります
- IDE プラグインは 2.X バージョンへアップデートする必要があります。これは [alpha または EAP チャンネル](https://plugins.jetbrains.com/plugin/8191-sqldelight/versions/alpha) から入手できます
- ダイアレクトは Gradle 内で指定可能な依存関係になりました：

```gradle
sqldelight {
  MyDatabase {
    packageName = "com.example"
    dialect = "app.cash.sqldelight:mysql-dialect:2.0.0-alpha01"
  }
}
```

現在サポートされているダイアレクトは、`mysql-dialect`、`postgresql-dialect`、`hsql-dialect`、`sqlite-3-18-dialect`、`sqlite-3-24-dialect`、`sqlite-3-25-dialect`、`sqlite-3-30-dialect`、`sqlite-3-35-dialect` です。

- プリミティブ型は明示的にインポートする必要があります（例えば `INTEGER AS Boolean` では `import kotlin.Boolean` を行う必要があります）。以前サポートされていた型の一部にはアダプタが必要になりました。ほとんどの変換用プリミティブアダプタ（例: `Integer AS kotlin.Int` 用の `IntColumnAdapter`）は `app.cash.sqldelight:primitive-adapters:2.0.0-alpha01` で提供されています。

### 追加 {id="added_16"}
- [IDE Plugin] 基本的なマイグレーション提案機能を追加 (by @aperfilyev)
- [IDE Plugin] インポートヒントアクションを追加 (by @aperfilyev)
- [IDE Plugin] Kotlin クラスのコード補完を追加 (by @aperfilyev)
- [Gradle Plugin] Gradle の型安全なプロジェクトアクセサ用のショートカットを追加 (by @hfhbd)
- [Compiler] ダイアレクトに基づいたコード生成のカスタマイズ (by @MariusVolkhart)
- [JDBC Driver] JdbcDriver に共通型を追加 (by @MariusVolkhart)
- [SQLite] SQLite 3.35 のサポートを追加 (by @eygraber)
- [SQLite] ALTER TABLE DROP COLUMN のサポートを追加 (by @eygraber)
- [SQLite] SQLite 3.30 ダイアレクトのサポートを追加 (by @eygraber)
- [SQLite] SQLite での NULLS FIRST/LAST をサポート (by @eygraber)
- [HSQL] HSQL に GENERATED 句のサポートを追加 (by @MariusVolkhart)
- [HSQL] HSQL での名前付きパラメータのサポートを追加 (by @MariusVolkhart)
- [HSQL] HSQL の INSERT クエリをカスタマイズ (by @MariusVolkhart)

### 変更 {id="changed_16"}
- [すべて] パッケージ名が `com.squareup.sqldelight` から `app.cash.sqldelight` に変更されました。
- [Runtime] 各ダイアレクトを独立した Gradle モジュールに分離
- [Runtime] ドライバ側で実装されるクエリ通知に切り替え
- [Runtime] デフォルトの列アダプタを独立したモジュールに抽出 (#2056, #2060)
- [Compiler] 各モジュールで再生成するのではなく、モジュール側にクエリ実装を生成させるよう変更
- [Compiler] 生成されるデータクラスのカスタム toString 生成を削除 (by @PaulWoitaschek)
- [JS Driver] sqljs-driver から sql.js への依存関係を削除 (by @dellisd)
- [Paging] Android Paging 2 エクステンションを削除
- [IDE Plugin] SQLDelight の同期中にエディタバナーを表示するように変更 (#2511)
- [IDE Plugin] サポートする最小 IntelliJ バージョンを 2021.1 に変更

### 修正 {id="fixed_17"}
- [Runtime] アロケーションとポインタ追跡を減らすためにリスナーリストをフラット化 (by @andersio)
- [IDE Plugin] エラー箇所へのジャンプを可能にするためエラーメッセージを修正 (by @hfhbd)
- [IDE Plugin] 不足していたインスペクションの説明を追加 (#2768 by @aperfilyev)
- [IDE Plugin] GotoDeclarationHandler での例外を修正 (#2531, #2688, #2804 by @aperfilyev)
- [IDE Plugin] import キーワードのハイライトを修正 (by @aperfilyev)
- [IDE Plugin] 未解決の Kotlin 型を修正 (#1678 by @aperfilyev)
- [IDE Plugin] 未解決パッケージのハイライトを修正 (#2543 by @aperfilyev)
- [IDE Plugin] プロジェクトインデックスがまだ初期化されていない場合は不一致な列の検査を試みないよう変更
- [IDE Plugin] Gradle 同期が実行されるまでファイルインデックスを初期化しないよう変更
- [IDE Plugin] Gradle 同期が開始された場合は SQLDelight のインポートをキャンセルするように変更
- [IDE Plugin] 元に戻す（Undo）操作が実行されたスレッドの外部でデータベースを再生成するように変更
- [IDE Plugin] 参照を解決できない場合は空の Java 型を使用するように修正
- [IDE Plugin] ファイルパース中にメインスレッドから適切に離脱し、書き込み時のみ戻るように修正
- [IDE Plugin] 古い IntelliJ バージョンとの互換性を改善 (by @3flex)
- [IDE Plugin] より高速なアノテーション API を使用するように変更
- [Gradle Plugin] ランタイム追加時に JS/Android プラグインを明示的にサポート (by @ZacSweers)
- [Gradle Plugin] マイグレーションからスキーマを導出せずにマイグレーション出力タスクを登録するように修正 (#2744 by @kevincianfarini)
- [Gradle Plugin] マイグレーションタスクがクラッシュした場合に、実行中だったクラッシュ原因ファイルを出力するように修正
- [Gradle Plugin] 出力の冪等性を確保するため、コード生成時にファイルをソート (by @ZacSweers)
- [Compiler] ファイルの反復処理により高速な API を使用し、PSI グラフ全体を走査しないよう改善
- [Compiler] SELECT 関数のパラメータにキーワードのマングリングを追加 (#2759 by @aperfilyev)
- [Compiler] マイグレーションアダプタの packageName を修正 (by @hfhbd)
- [Compiler] 型ではなくプロパティにアノテーションを出力するように修正 (#2798 by @aperfilyev)
- [Compiler] Query サブタイプに渡す前に引数をソートするように修正 (#2379 by @aperfilyev)

## [1.5.3] - 2021-11-23 {id="153-2021-11-23"}
[1.5.3]: https://github.com/sqldelight/sqldelight/releases/tag/1.5.3

### 追加 {id="added_17"}
- [JDBC Driver] サードパーティのドライバ実装向けに JdbcDriver を open に変更 (#2672 by @hfhbd)
- [MySQL Dialect] 時間増分用の不足していた関数を追加 (#2671 by @sdoward)
- [Coroutines Extension] coroutines-extensions に M1 ターゲットを追加 (by @PhilipDukhov)

### 変更 {id="changed_17"}
- [Paging3 Extension] sqldelight-android-paging3 を AAR ではなく JAR として配布するように変更 (#2634 by @julioromano)
- ソフトキーワードでもあるプロパティ名にアンダースコアのサフィックスが付加されるようになりました。例えば `value` は `value_` として公開されます

### 修正 {id="fixed_18"}
- [Compiler] 重複する配列パラメータに対して変数を抽出しないように修正 (by @aperfilyev)
- [Gradle Plugin] kotlin.mpp.enableCompatibilityMetadataVariant を追加 (#2628 by @martinbonnin)
- [IDE Plugin] find usages の処理に Read アクションが必要な問題を修正

## [1.5.2] - 2021-10-12 {id="152-2021-10-12"}
[1.5.2]: https://github.com/sqldelight/sqldelight/releases/tag/1.5.2

### 追加 {id="added_18"}
- [Gradle Plugin] HMPP をサポート (#2548 by @martinbonnin)
- [IDE Plugin] NULL 比較インスペクションを追加 (by @aperfilyev)
- [IDE Plugin] インスペクション抑制機能（suppressor）を追加 (by @aperfilyev)
- [IDE Plugin] 名前付きパラメータと位置指定パラメータの混在に対するインスペクションを追加 (by @aperfilyev)
- [SQLite Driver] mingwX86 ターゲットを追加 (#2558 by @enginegl)
- [SQLite Driver] M1 ターゲットを追加
- [SQLite Driver] linuxX64 のサポートを追加 (#2456 by @chippmann)
- [MySQL Dialect] MySQL に ROW_COUNT 関数を追加 (#2523)
- [PostgreSQL Dialect] Postgres の列名変更および列削除に対応 (by @pabl0rg)
- [PostgreSQL Dialect] PostgreSQL グラマーが CITEXT を認識しない問題を修正
- [PostgreSQL Dialect] TIMESTAMP WITH TIME ZONE および TIMESTAMPTZ を追加
- [PostgreSQL Dialect] PostgreSQL の GENERATED 列のグラマーを追加
- [Runtime] AfterVersion にパラメータとして SqlDriver を提供 (#2534, 2614 by @ahmedre)

### 変更 {id="changed_18"}
- [Gradle Plugin] 明示的に Gradle 7.0 を必須化 (#2572 by @martinbonnin)
- [Gradle Plugin] VerifyMigrationTask が Gradle の最新性チェック（up-to-date checks）をサポートするように変更 (#2533 by @3flex)
- [IDE Plugin] null 許容型と非 null 型を結合する際に "Join compares two columns of different types"（異なる型の2つの列を比較する結合です）の警告を出さないように変更 (#2550 by @pchmielowski)
- [IDE Plugin] 列型での小文字の 'as' に対するエラーメッセージを明確化 (by @aperfilyev)

### 修正 {id="fixed_19"}
- [IDE Plugin] プロジェクトがすでに破棄（dispose）されている場合は新しいダイアレクトでの再パースを行わないように修正 (#2609)
- [IDE Plugin] 関連付けられた仮想ファイルが null の場合、モジュールも null になるように修正 (#2607)
- [IDE Plugin] 未使用クエリインスペクション中のクラッシュを回避 (#2610)
- [IDE Plugin] データベース同期の書き込みを Write アクション内で実行するように修正 (#2605)
- [IDE Plugin] SQLDelight の同期スケジューリングを IDE に委ねるように変更
- [IDE Plugin] JavaTypeMixin での NPE を修正 (#2603 by @aperfilyev)
- [IDE Plugin] MismatchJoinColumnInspection での IndexOutOfBoundsException を修正 (#2602 by @aperfilyev)
- [IDE Plugin] UnusedColumnInspection の説明を追加 (#2600 by @aperfilyev)
- [IDE Plugin] PsiElement.generatedVirtualFiles を Read アクション内にラップ (#2599 by @aperfilyev)
- [IDE Plugin] 不要な非 null キャストを削除 (#2596)
- [IDE Plugin] find usages での null を適切に処理 (#2595)
- [IDE Plugin] Android 向け生成ファイルに対する IDE のオートコンプリートを修正 (#2573 by @martinbonnin)
- [IDE Plugin] SqlDelightGotoDeclarationHandler での NPE を修正 (by @aperfilyev)
- [IDE Plugin] INSERT 文内の引数で Kotlin キーワードをマングル処理するように修正 (#2433 by @aperfilyev)
- [IDE Plugin] SqlDelightFoldingBuilder での NPE を修正 (#2382 by @aperfilyev)
- [IDE Plugin] CopyPasteProcessor で ClassCastException をキャッチするように修正 (#2369 by @aperfilyev)
- [IDE Plugin] UPDATE のライブテンプレートを修正 (by @IliasRedissi)
- [IDE Plugin] インテンションアクションに説明を追加 (#2489 by @aperfilyev)
- [IDE Plugin] テーブルが見つからない場合の CreateTriggerMixin での例外を修正 (by @aperfilyev)
- [Compiler] テーブル作成ステートメントをトポロジカルソートするように修正
- [Compiler] ディレクトリに対して `forDatabaseFiles` コールバックを呼び出さないように修正 (#2532)
- [Gradle Plugin] generateDatabaseInterface タスクの依存関係を潜在的なコンシューマーに伝播 (#2518 by @martinbonnin)

## [1.5.1] - 2021-07-16 {id="151-2021-07-16"}
[1.5.1]: https://github.com/sqldelight/sqldelight/releases/tag/1.5.1

### 追加 {id="added_19"}
- [PostgreSQL Dialect] PostgreSQL の JSONB および ON Conflict Do Nothing (by @satook)
- [PostgreSQL Dialect] PostgreSQL の ON CONFLICT (column, ...) DO UPDATE のサポートを追加 (by @satook)
- [MySQL Dialect] MySQL の生成列をサポート (by @JGulbronson)
- [Native Driver] watchosX64 のサポートを追加
- [IDE Plugin] パラメータの型とアノテーションを追加 (by @aperfilyev)
- [IDE Plugin] 'select all' クエリを生成するアクションを追加 (by @aperfilyev)
- [IDE Plugin] オートコンプリートに列の型を表示 (by @aperfilyev)
- [IDE Plugin] オートコンプリートにアイコンを追加 (by @aperfilyev)
- [IDE Plugin] 'select by primary key' クエリを生成するアクションを追加 (by @aperfilyev)
- [IDE Plugin] 'insert into' クエリを生成するアクションを追加 (by @aperfilyev)
- [IDE Plugin] 列名、ステートメント識別子、関数名のハイライトを追加 (by @aperfilyev)
- [IDE Plugin] 残りのクエリ生成アクションを追加 (#489 by @aperfilyev)
- [IDE Plugin] INSERT 文からのパラメータヒントを表示 (by @aperfilyev)
- [IDE Plugin] テーブルエイリアスのインテンションアクションを追加 (by @aperfilyev)
- [IDE Plugin] 列名修飾（クオリファイ）のインテンションを追加 (by @aperfilyev)
- [IDE Plugin] Kotlin プロパティへの定義ジャンプを追加 (by @aperfilyev)

### 変更 {id="changed_19"}
- [Native Driver] 可能な限りフリーズや共有データ構造を避けることで、Native トランザクションのパフォーマンスを改善 (by @andersio)
- [Paging 3] Paging3 のバージョンを 3.0.0 安定版にアップデート
- [JS Driver] sql.js を 1.5.0 にアップグレード

### 修正 {id="fixed_20"}
- [JDBC SQLite Driver] ThreadLocal をクリアする前にコネクションの close() を呼び出すように修正 (#2444 by @hannesstruss)
- [RX extensions] 購読 / 破棄の競合によるリークを修正 (#2403 by @pyricau)
- [Coroutines extension] 通知前にクエリリスナーを確実に登録するように修正
- [Compiler] 一貫性のある Kotlin 出力ファイルを得るために notifyQueries をソート (by @thomascjy)
- [Compiler] SELECT クエリクラスのプロパティに @JvmField をアノテーションしないように修正 (by @eygraber)
- [IDE Plugin] インポートの最適化を修正 (#2350 by @aperfilyev)
- [IDE Plugin] 未使用列のインスペクションを修正 (by @aperfilyev)
- [IDE Plugin] インポートインスペクションおよびクラスアノテーターにネストされたクラスのサポートを追加 (by @aperfilyev)
- [IDE Plugin] CopyPasteProcessor での NPE を修正 (#2363 by @aperfilyev)
- [IDE Plugin] InlayParameterHintsProvider でのクラッシュを修正 (#2359 by @aperfilyev)
- [IDE Plugin] CREATE TABLE 文にテキストをコピー＆ペーストした際に空白行が挿入される問題を修正 (#2431 by @aperfilyev)

## [1.5.0] - 2021-04-23 {id="150-2021-04-23"}
[1.5.0]: https://github.com/sqldelight/sqldelight/releases/tag/1.5.0

### 追加 {id="added_20"}
- [SQLite Javascript Driver] sqljs-driver のパブリッシュを有効化 (#1667 by @dellisd)
- [Paging3 Extension] Android Paging 3 ライブラリ用拡張 (#1786 by @kevincianfarini)
- [MySQL Dialect] MySQL の ON DUPLICATE KEY UPDATE による競合解決のサポートを追加 (by @rharter)
- [SQLite Dialect] SQLite の offsets() に対するコンパイラサポートを追加 (by @qjroberts)
- [IDE Plugin] 未知の型に対するインポートのクイックフィックスを追加 (#683 by @aperfilyev)
- [IDE Plugin] 未使用のインポートのインスペクションを追加 (#1161 by @aperfilyev)
- [IDE Plugin] 未使用のクエリのインスペクションを追加 (by @aperfilyev)
- [IDE Plugin] 未使用のカラムのインスペクションを追加 (#569 by @aperfilyev)
- [IDE Plugin] コピー＆ペースト時にインポートを自動追加 (#684 by @aperfilyev)
- [IDE Plugin] Gradle / IntelliJ プラグインのバージョン間に互換性がない場合にバルーン通知を表示
- [IDE Plugin] Insert Into ... VALUES(?) のパラメータヒントを追加 (#506 by @aperfilyev)
- [IDE Plugin] インラインパラメータヒントを追加 (by @aperfilyev)
- [Runtime] コールバック付きでマイグレーションを実行するための API をランタイムに追加 (#1844)

### 変更 {id="changed_20"}
- [Compiler] "IS NOT NULL" クエリのスマートキャスト (#867)
- [Compiler] ランタイムで失敗するキーワードに対する保護 (#1471, #1629)
- [Gradle Plugin] Gradle プラグインのサイズを 60MB から 13MB に削減
- [Gradle Plugin] Android バリアントを適切にサポートし、KMM のターゲット固有 SQL のサポートを削除 (#1039)
- [Gradle Plugin] minsdk に基づいて最小 SQLite バージョンを選択 (#1684)
- [Native Driver] Native ドライバのコネクションプールとパフォーマンスのアップデート

### 修正 {id="fixed_21"}
- [Compiler] ラムダ前の NBSP（ノーブレークスペース）を修正 (by @oldergod)
- [Compiler] 生成された bind* および cursor.get* 文における型の非互換性を修正
- [Compiler] SQL 句で適合された型（adapted type）を保持するように修正 (#2067)
- [Compiler] NULL キーワードのみのカラムを nullable（null 許容）として扱うように修正
- [Compiler] 型アノテーション付きの mapper ラムダを生成しないように修正 (#1957)
- [Compiler] カスタムクエリが衝突する場合、ファイル名を追加のパッケージサフィックスとして使用 (#1057, #1278)
- [Compiler] 外部キーのカスケードによってクエリリスナーに通知されるように修正 (#1325, #1485)
- [Compiler] 同一の型同士を UNION する場合、テーブル型を返すように修正 (#1342)
- [Compiler] ifnull および coalesce へのパラメータが nullable になれるように修正 (#1263)
- [Compiler] 式に対してクエリによって課される null 許容性を正しく適用
- [MySQL Dialect] MySQL の IF 文をサポート
- [PostgreSQL Dialect] PostgreSQL で NUMERIC および DECIMAL を Double として取得 (#2118)
- [SQLite Dialect] UPSERT の通知で BEFORE/AFTER UPDATE トリガーを考慮するように修正 (#2198 by @andersio)
- [SQLite Driver] インメモリでない限り、SqliteDriver のスレッドに対して複数接続を使用 (#1832)
- [JDBC Driver] JDBC ドライバが autoCommit を true と仮定してしまう問題を修正 (#2041)
- [JDBC Driver] 例外発生時に確実に接続をクローズするように修正 (#2306)
- [IDE Plugin] パス区切り文字のバグにより Windows で GoToDeclaration / FindUsages が壊れていた問題を修正 (#2054 by @angusholder)
- [IDE Plugin] IDE でクラッシュする代わりに Gradle エラーを無視するように修正
- [IDE Plugin] SQLDelight ファイルが非 SQLDelight モジュールに移動された場合、コード生成を試行しないように修正
- [IDE Plugin] IDE 内でのコード生成エラーを無視
- [IDE Plugin] 負のインデックスで substring を試行しないように修正 (#2068)
- [IDE Plugin] Gradle アクションを実行する前にプロジェクトが破棄（dispose）されていないことも確認 (#2155)
- [IDE Plugin] nullable 型の算術演算結果も nullable になるように修正 (#1853)
- [IDE Plugin] 追加のプロジェクションでも「expand *」インテンションが動作するように修正 (#2173 by @aperfilyev)
- [IDE Plugin] GoTo 時に Kotlin の解決に失敗した場合、SQLDelight ファイルへの移動を試行しないように修正
- [IDE Plugin] SQLDelight のインデックス作成中に IntelliJ が例外を検出してもクラッシュしないように修正
- [IDE Plugin] IDE 内でコード生成前のエラー検出中に発生する例外を処理
- [IDE Plugin] IDE プラグインを動的プラグイン（Dynamic Plugins）に対応 (#1536)
- [Gradle Plugin] WorkerApi を使用したデータベース生成における競合状態を修正 (#2062 by @stephanenicolas)
- [Gradle Plugin] classLoaderIsolation によりカスタム JDBC の使用が妨げられていた問題を修正 (#2048 by @benasher44)
- [Gradle Plugin] packageName が見つからない場合のエラーメッセージを改善 (by @vanniktech)
- [Gradle Plugin] SQLDelight が buildscript のクラスパスに IntelliJ の依存関係を混入させていた問題を修正 (#1998)
- [Gradle Plugin] Gradle のビルドキャッシュを修正 (#2075)
- [Gradle Plugin] Gradle プラグインで kotlin-native-utils に依存しないように修正 (by @ilmat192)
- [Gradle Plugin] マイグレーションファイルのみの場合でもデータベースを出力するように修正 (#2094)
- [Gradle Plugin] 菱形依存関係（diamond dependencies）が最終コンパイル単位で一度だけ取得されるように修正 (#1455)

また、今リリースで SQLDelight のインフラ改善に多大な貢献をしてくれた @3flex に感謝します。

## [1.4.4] - 2020-10-08 {id="144-2020-10-08"}
[1.4.4]: https://github.com/sqldelight/sqldelight/releases/tag/1.4.4

### 追加 {id="added_21"}
- [PostgreSQL Dialect] WITH 内でのデータ変更文をサポート
- [PostgreSQL Dialect] substring 関数をサポート
- [Gradle Plugin] SQLDelight コンパイル中にマイグレーションを検証するための verifyMigrations フラグを追加 (#1872)

### 変更 {id="changed_21"}
- [Compiler] SQLite 以外のダイアレクトにおいて、SQLite 固有の関数を未知（unknown）としてフラグ付け
- [Gradle Plugin] sqldelight プラグインが適用されているにもかかわらずデータベースが設定されていない場合に警告を表示 (#1421)

### 修正 {id="fixed_22"}
- [Compiler] ORDER BY 句でカラム名をバインドした際にエラーを報告 (#1187 by @eygraber)
- [Compiler] DB インターフェース生成時にレジストリの警告が表示される問題を修正 (#1792)
- [Compiler] CASE 文における不正確な型推論を修正 (#1811)
- [Compiler] バージョンのないマイグレーションファイルに対してより適切なエラーを表示 (#2006)
- [Compiler] 一部のデータベース型 ColumnAdapter でマーシャリングに必要なデータベース型が正しくなかった問題を修正 (#2012)
- [Compiler] CAST の null 許容性を修正 (#1261)
- [Compiler] クエリラッパー内で発生していた大量の名前シャドウイング警告を修正 (#1946 by @eygraber)
- [Compiler] 生成されたコードが完全修飾名を使用するように修正 (#1939)
- [IDE Plugin] Gradle 同期から SQLDelight のコード生成をトリガー
- [IDE Plugin] .sq ファイルの変更時にプラグインがデータベースインターフェースを再生成しない問題を修正 (#1945)
- [IDE Plugin] 新しいパッケージにファイルを移動した際の問題を修正 (#444)
- [IDE Plugin] カーソルの移動先がない場合、クラッシュする代わりに何もしないように修正 (#1994)
- [IDE Plugin] Gradle プロジェクト外のファイルには空のパッケージ名を使用 (#1973)
- [IDE Plugin] 無効な型に対して正常に失敗（フェイルソフト）するように修正 (#1943)
- [IDE Plugin] 未知の式に遭遇した際により適切なエラーメッセージをスロー (#1958)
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
- [MySQL Dialect] MySQL の AUTO_INCREMENT をデフォルト値を持つものとして扱うように修正 (#1823)
- [Compiler] Upsert 文のコンパイラエラーを修正 (#1809 by @eygraber)
- [Compiler] 無効な Kotlin コードが生成される問題を修正 (#1925 by @eygraber)
- [Compiler] 未知の関数に対してより適切なエラーメッセージを表示 (#1843)
- [Compiler] instr の第2引数の型として String を公開
- [IDE Plugin] IDE プラグインにおけるデーモンの肥大化と UI スレッドの停止（ストール）を修正 (#1916)
- [IDE Plugin] モジュールが null のシナリオを処理 (#1902)
- [IDE Plugin] 未設定の sq ファイルにおいてパッケージ名に空文字列を返すように修正 (#1920)
- [IDE Plugin] グループ化された文を修正し、統合テストを追加 (#1820)
- [IDE Plugin] 要素のモジュールを検索するために組み込みの ModuleUtil を使用 (#1854)
- [IDE Plugin] ルックアップに有効な要素のみを追加 (#1909)
- [IDE Plugin] 親要素が null になり得るケースを処理 (#1857)

## [1.4.2] - 2020-08-27 {id="142-2020-08-27"}
[1.4.2]: https://github.com/sqldelight/sqldelight/releases/tag/1.4.2

### 追加 {id="added_23"}
- [Runtime] 新しい JS IR バックエンドをサポート
- [Gradle Plugin] generateSqlDelightInterface Gradle タスクを追加 (by @vanniktech)
- [Gradle Plugin] verifySqlDelightMigration Gradle タスクを追加 (by @vanniktech)

### 修正 {id="fixed_24"}
- [IDE Plugin] IDE と Gradle 間のデータ共有を円滑にするために Gradle Tooling API を使用
- [IDE Plugin] スキーマ導出のデフォルトを false に設定
- [IDE Plugin] commonMain ソースセットを適切に取得するように修正
- [MySQL Dialect] mySqlFunctionType() に minute を追加 (by @maaxgr)

## [1.4.1] - 2020-08-21 {id="141-2020-08-21"}
[1.4.1]: https://github.com/sqldelight/sqldelight/releases/tag/1.4.1

### 追加 {id="added_24"}
- [Runtime] Kotlin 1.4.0 をサポート (#1859)

### 変更 {id="changed_22"}
- [Gradle Plugin] AGP の依存関係を compileOnly に変更 (#1362)

### 修正 {id="fixed_25"}
- [Compiler] カラム定義ルールおよびテーブルインターフェースジェネレーターにオプションの javadoc を追加 (#1224 by @endanke)
- [SQLite Dialect] SQLite FTS5 の補助関数 highlight、snippet、bm25 のサポートを追加 (by @drampelt)
- [MySQL Dialect] MySQL の bit データ型をサポート
- [MySQL Dialect] MySQL のバイナリリテラルをサポート
- [PostgreSQL Dialect] sql-psi から SERIAL を公開 (by @veyndan)
- [PostgreSQL Dialect] BOOLEAN データ型を追加 (by @veyndan)
- [PostgreSQL Dialect] NULL カラム制約を追加 (by @veyndan)
- [HSQL Dialect] HSQL に `AUTO_INCREMENT` サポートを追加 (by @rharter)

## [1.4.0] - 2020-06-22 {id="140-2020-06-22"}
[1.4.0]: https://github.com/sqldelight/sqldelight/releases/tag/1.4.0

### 追加 {id="added_25"}
- [MySQL Dialect] MySQL サポート (by @JGulbronson & @veyndan)
- [PostgreSQL Dialect] 実験的な PostgreSQL サポート (by @veyndan)
- [HSQL Dialect] 実験的な H2 サポート (by @MariusVolkhart)
- [SQLite Dialect] SQLite FTS5 サポート (by @benasher44 & @jpalawaga)
- [SQLite Dialect] ALTER TABLE RENAME COLUMN のサポート (#1505 by @angusholder)
- [IDE] マイグレーションファイル（.sqm）の IDE サポート
- [IDE] 組み込みの SQL Live Templates を模した SQLDelight Live Templates を追加 (#1154 by @veyndan)
- [IDE] 新規 SqlDelight ファイル作成アクションを追加 (#42 by @romtsn)
- [Runtime] 結果を返すトランザクション用の transactionWithReturn API
- [Compiler] .sq ファイル内で複数の SQL 文をグループ化するための構文
- [Compiler] マイグレーションファイルからのスキーマ生成をサポート
- [Gradle Plugin] マイグレーションファイルを有効な SQL として出力するタスクを追加

### 変更 {id="changed_23"}
- [Documentation] ドキュメント Web サイトの刷新 (by @saket)
- [Gradle Plugin] サポートされていないダイアレクトのエラーメッセージを改善 (by @veyndan)
- [IDE] ダイアレクトに基づいてファイルアイコンを動的に変更 (by @veyndan)
- [JDBC Driver] javax.sql.DataSource から JdbcDriver のコンストラクタを公開 (#1614)

### 修正 {id="fixed_26"}
- [Compiler] テーブルの Javadoc をサポートし、1つのファイルに複数の Javadoc がある場合を修正 (#1224)
- [Compiler] 合成カラム（synthesized columns）への値の挿入を有効化 (#1351)
- [Compiler] ディレクトリ名のサニタイズにおける不整合を修正 (by @ZacSweers)
- [Compiler] 結合（JOIN）をまたいでも合成カラムが null 許容性を維持するように修正 (#1656)
- [Compiler] DELETE 文を DELETE キーワードに固定 (#1643)
- [Compiler] クォート処理を修正 (#1525 by @angusholder)
- [Compiler] between 演算子が式を適切に再帰処理するように修正 (#1279)
- [Compiler] インデックス作成時にテーブル/カラムが存在しない場合のエラー表示を改善 (#1372)
- [Compiler] 結合制約で外部クエリのプロジェクションを使用できるように修正 (#1346)
- [Native Driver] execute で transationPool を使用するように修正 (by @benasher44)
- [JDBC Driver] SQLite の代わりに JDBC トランザクション API を使用 (#1693)
- [IDE] virtualFile の参照が常に元のファイルになるように修正 (#1782)
- [IDE] bugsnag にエラーを報告する際に正しい throwable を使用 (#1262)
- [Paging Extension] DataSource のリークを修正 (#1628)
- [Gradle Plugin] スキーマ生成時に出力先 DB ファイルが既に存在する場合は削除するように修正 (#1645)
- [Gradle Plugin] マイグレーションにギャップ（欠番）がある場合は検証を失敗させるように修正
- [Gradle Plugin] 設定したファイルインデックスを明示的に使用 (#1644)

## [1.3.0] - 2020-04-03 {id="130-2020-04-03"}
[1.3.0]: https://github.com/sqldelight/sqldelight/releases/tag/1.3.0

* 新機能: [Gradle] コンパイル対象の SQL ダイアレクトを指定する Dialect プロパティを追加。
* 新機能: [Compiler] #1009 MySQL ダイアレクトの実験的サポート。
* 新機能: [Compiler] #1436 sqlite:3.24 ダイアレクトおよび UPSERT のサポート。
* 新機能: [JDBC Driver] SQLite JVM ドライバから JDBC ドライバを分離。
* 修正: [Compiler] #1199 任意の長さのラムダをサポート。
* 修正: [Compiler] #1610 avg() の戻り値の型を nullable に修正。
* 修正: [IntelliJ] #1594 Windows で Goto および Find Usages が破損していたパス区切り文字の処理を修正。

## [1.2.2] - 2020-01-22 {id="122-2020-01-22"}
[1.2.2]: https://github.com/sqldelight/sqldelight/releases/tag/1.2.2

* 新機能: [Runtime] Windows (mingW)、tvOS、watchOS、macOS アーキテクチャのサポート。
* 修正: [Compiler] sum() の戻り値の型が nullable であるべき問題を修正。
* 修正: [Paging] 競合状態を避けるため、QueryDataSourceFactory に Transacter を渡すように修正。
* 修正: [IntelliJ Plugin] ファイルのパッケージ名を検索する際に依存関係内を検索しないように修正。
* 修正: [Gradle] #862 Gradle 内のバリデータログを debug レベルに変更。
* 改善: [Gradle] GenerateSchemaTask を Gradle ワーカーを使用するように変換。
* 備考: sqldelight-runtime アーティファクトの名前が runtime に変更されました。

## [1.2.1] - 2019-12-11 {id="121-2019-12-11"}
[1.2.1]: https://github.com/sqldelight/sqldelight/releases/tag/1.2.1

* 修正: [Gradle] Kotlin Native 1.3.60 をサポート。
* 修正: [Gradle] #1287 同期時の警告を修正。
* 修正: [Compiler] #1469 クエリに対する SyntheticAccessor の生成を修正。
* 修正: [JVM Driver] メモリリークを修正。
* 備考: coroutine extension アーティファクトを使用するには、buildscript に kotlinx bintray maven リポジトリを追加する必要があります。

## [1.2.0] - 2019-08-30 {id="120-2019-08-30"}
[1.2.0]: https://github.com/sqldelight/sqldelight/releases/tag/1.2.0

* 新機能: [Runtime] 安定版 Flow API。
* 修正: [Gradle] Kotlin Native 1.3.50 をサポート。
* 修正: [Gradle] #1380 クリーンビルドが失敗することがある問題を修正。
* 修正: [Gradle] #1348 verify タスク実行時に "Could not retrieve functions" と出力される問題を修正。
* 修正: [Compile] #1405 クエリに FTS テーブルの結合が含まれている場合にプロジェクトをビルドできない問題を修正。
* 修正: [Gradle] #1266 複数のデータベースモジュールがある場合に Gradle ビルドが散発的に失敗する問題を修正。

## [1.1.4] - 2019-07-11 {id="114-2019-07-11"}
[1.1.4]: https://github.com/sqldelight/sqldelight/releases/tag/1.1.4

* 新機能: [Runtime] 実験的 Kotlin Flow API。
* 修正: [Gradle] Kotlin/Native 1.3.40 との互換性。
* 修正: [Gradle] #1243 Gradle の configure on demand との SQLDelight の併用に関する修正。
* 修正: [Gradle] #1385 インクリメンタルアノテーション処理との SQLDelight の併用に関する修正。
* 修正: [Gradle] Gradle タスクのキャッシュを許可。
* 修正: [Gradle] #1274 Kotlin DSL での sqldelight 拡張機能の使用を有効化。
* 修正: [Compiler] 各クエリに対して一意の ID が決定論的に生成されるように修正。
* 修正: [Compiler] トランザクション完了時にのみリスニング中のクエリへ通知するように修正。
* 修正: [JVM Driver] #1370 JdbcSqliteDriver のユーザーに DB URL の指定を強制。

## [1.1.3] - 2019-04-14 {id="113-2019-04-14"}
[1.1.3]: https://github.com/sqldelight/sqldelight/releases/tag/1.1.3

* Gradle Metadata 1.0 リリース。

## [1.1.2] - 2019-04-14 {id="112-2019-04-14"}
[1.1.2]: https://github.com/sqldelight/sqldelight/releases/tag/1.1.2

* 新機能: [Runtime] #1267 ロギングドライバデコレータ。
* 修正: [Compiler] #1254 2^16 文字を超える文字列リテラルの分割。
* 修正: [Gradle] #1260 マルチプラットフォームプロジェクトにおいて生成されたソースが iOS ソースとして認識される問題を修正。
* 修正: [IDE] #1290 CopyAsSqliteAction.kt:43 における kotlin.KotlinNullPointerException を修正。
* 修正: [Gradle] #1268 最近のバージョンで linkDebugFrameworkIos* タスクの実行が失敗する問題を修正。

## [1.1.1] - 2019-03-01 {id="111-2019-03-01"}
[1.1.1]: https://github.com/sqldelight/sqldelight/releases/tag/1.1.1

* 修正: [Gradle] Android プロジェクトのモジュール依存関係のコンパイルを修正。
* 修正: [Gradle] #1246 afterEvaluate で API 依存関係をセットアップするように修正。
* 修正: [Compiler] 配列型が適切に出力されるように修正。

## [1.1.0] - 2019-02-27 {id="110-2019-02-27"}
[1.1.0]: https://github.com/sqldelight/sqldelight/releases/tag/1.1.0

* 新機能: [Gradle] #502 スキーマモジュールの依存関係の指定を許可。
* 改善: [Compiler] #1111 テーブルのエラーが他のエラーより前にソートされるように改善。
* 修正: [Compiler] #1225 REAL リテラルに対して正しい型を返すように修正。
* 修正: [Compiler] #1218 docid がトリガーを通じて伝播するように修正。

## [1.0.3] - 2019-01-30 {id="103-2019-01-30"}
[1.0.3]: https://github.com/sqldelight/sqldelight/releases/tag/1.0.3

* 改善: [Runtime] #1195 Native ドライバ / ランタイムの Arm32 サポート。
* 改善: [Runtime] #1190 Query 型から mapper を公開。

## [1.0.2] - 2019-01-26 {id="102-2019-01-26"}
[1.0.2]: https://github.com/sqldelight/sqldelight/releases/tag/1.0.2

* 修正: [Gradle Plugin] Kotlin 1.3.20 へのアップデート。
* 修正: [Runtime] トランザクションが例外を握り潰さないように修正。

## [1.0.1] - 2019-01-21 {id="101-2019-01-21"}
[1.0.1]: https://github.com/sqldelight/sqldelight/releases/tag/1.0.1

* 改善: [Native Driver] DatabaseConfiguration へのディレクトリ名の受け渡しを許可。
* 改善: [Compiler] #1173 パッケージのないファイルでコンパイルが失敗するように改善。
* 修正: [IDE] IDE エラーを Square に適切に報告するように修正。
* 修正: [IDE] #1162 同じパッケージ内の型がエラーとして表示されるものの正常に機能する問題を修正。
* 修正: [IDE] #1166 テーブルのリネームが NPE で失敗する問題を修正。
* 修正: [Compiler] #1167 UNION と SELECT を含む複雑な SQL 文をパースしようとした際に例外がスローされる問題を修正。

## [1.0.0] - 2019-01-08 {id="100-2019-01-08"}
[1.0.0]: https://github.com/sqldelight/sqldelight/releases/tag/1.0.0

* 新機能: 生成コードの完全刷新（Kotlin コードを生成）。
* 新機能: RxJava2 拡張アーティファクト。
* 新機能: Android Paging 拡張アーティファクト。
* 新機能: Kotlin Multiplatform サポート。
* 新機能: Android、iOS、JVM 用 SQLite ドライバアーティファクト。
* 新機能: Transaction API。

## [0.7.0] - 2018-02-12 {id="070-2018-02-12"}
[0.7.0]: https://github.com/sqldelight/sqldelight/releases/tag/0.7.0

 * 新機能: 生成コードが Support SQLite ライブラリのみを使用するように更新。すべてのクエリが生の文字列ではなくステートメントオブジェクトを生成するように変更。
 * 新機能: IDE でのステートメント折りたたみ機能。
 * 新機能: Boolean 型の自動処理。
 * 修正: コード生成から非推奨の marshal を削除。
 * 修正: 'avg' SQL 関数の型マッピングを REAL に修正。
 * 修正: 'julianday' SQL 関数の検出を修正。

## [0.6.1] - 2017-03-22 {id="061-2017-03-22"}
[0.6.1]: https://github.com/sqldelight/sqldelight/releases/tag/0.6.1

 * 新機能: 引数のない Delete、Update、Insert 文に対してコンパイル済みステートメントを生成。
 * 修正: サブクエリで使用されるビュー内の USING 句でエラーが発生しないように修正。
 * 修正: 生成された Mapper 上の重複した型を削除。
 * 修正: 引数に対してチェックを行う式でサブクエリを使用できるように修正。

## [0.6.0] - 2017-03-06 {id="060-2017-03-06"}
[0.6.0]: https://github.com/sqldelight/sqldelight/releases/tag/0.6.0

 * 新機能: SELECT クエリを文字列定数ではなく `SqlDelightStatement` ファクトリとして公開。
 * 新機能: クエリの JavaDoc がステートメントおよびマッパーファクトリにコピーされるように変更。
 * 新機能: ビュー名用の文字列定数を出力。
 * 修正: ファクトリを必要とするビューに対するクエリにおいて、それらのファクトリが引数として正しく要求されるように修正。
 * 修正: INSERT への引数の数が指定されたカラム数と一致するかを検証。
 * 修正: WHERE 句で使用される BLOB リテラルが適切にエンコードされるように修正。
 * 本リリースには Gradle 3.3 以降が必要です。

## [0.5.1] - 2016-10-24 {id="051-2016-10-24"}
[0.5.1]: https://github.com/sqldelight/sqldelight/releases/tag/0.5.1

 * 新機能: コンパイル済みステートメントが抽象型を継承するように変更。
 * 修正: パラメータ内のプリミティブ型が nullable の場合にボックス化されるように修正。
 * 修正: バインド引数に必要なすべてのファクトリがファクトリメソッドに存在するように修正。
 * 修正: エスケープされたカラム名が正しくマーシャリングされるように修正。

## [0.5.0] - 2016-10-19 {id="050-2016-10-19"}
[0.5.0]: https://github.com/sqldelight/sqldelight/releases/tag/0.5.0

 * 新機能: Factory を介して SQLite 引数を型安全に渡すことが可能に。
 * 新機能: IntelliJ プラグインによる .sq ファイルのフォーマット機能。
 * 新機能: SQLite タイムスタンプリテラルのサポート。
 * 修正: IntelliJ でパラメータ化された型をクリックして遷移できるように修正。
 * 修正: エスケープされたカラム名を Cursor から取得した際に RuntimeException がスローされないように修正。
 * 修正: 例外を出力しようとして Gradle プラグインがクラッシュしないように修正。

## [0.4.4] - 2016-07-20 {id="044-2016-07-20"}
[0.4.4]: https://github.com/sqldelight/sqldelight/releases/tag/0.4.4

 * 新機能: カラムの Java 型としての Short をネイティブサポート。
 * 新機能: 生成されたマッパーおよびファクトリメソッドへの Javadoc 付与。
 * 修正: group_concat および nullif 関数の適切な null 許容性を修正。
 * 修正: Android Studio 2.2-alpha との互換性。
 * 修正: WITH RECURSIVE でプラグインがクラッシュしなくなりました。

## [0.4.3] - 2016-07-07 {id="043-2016-07-07"}
[0.4.3]: https://github.com/sqldelight/sqldelight/releases/tag/0.4.3

 * 新機能: コンパイルエラーからソースファイルへのリンクを追加。
 * 新機能: 右クリックで SQLDelight コードを有効な SQLite としてコピー可能に。
 * 新機能: 名前付きステートメントの Javadoc が生成された String に反映されるように追加。
 * 修正: 生成されたビューモデルに null 許容性アノテーションが含まれるように修正。
 * 修正: UNION から生成されたコードが、すべての候補カラムをサポートするための適切な型と null 許容性を持つように修正。
 * 修正: sum および round SQLite 関数が生成コード内で適切な型を持つように修正。
 * 修正: CAST および内部 SELECT に関するバグ修正。
 * 修正: CREATE TABLE 文でのオートコンプリートを修正。
 * 修正: パッケージ名に SQLite キーワードを使用できるように修正。

## [0.4.2] - 2016-06-16 {id="042-2016-06-16"}
[0.4.2]: https://github.com/sqldelight/sqldelight/releases/tag/0.4.2

 * 新機能: ファクトリから Marshal を作成可能に。
 * 修正: IntelliJ プラグインが適切なジェネリクスの順序でファクトリメソッドを生成するように修正。
 * 修正: 関数名の大文字小文字を問わず使用できるように修正。

## [0.4.1] - 2016-06-14 {id="041-2016-06-14"}
[0.4.1]: https://github.com/sqldelight/sqldelight/releases/tag/0.4.1

 * 修正: IntelliJ プラグインが適切なジェネリクスの順序でクラスを生成するように修正。
 * 修正: カラム定義の大文字小文字を問わず使用できるように修正。

## [0.4.0] - 2016-06-14 {id="040-2016-06-14"}
[0.4.0]: https://github.com/sqldelight/sqldelight/releases/tag/0.4.0

 * 新機能: マッパーがテーブル単位ではなくクエリ単位で生成されるように変更。
 * 新機能: .sq ファイル内で Java 型をインポート可能に。
 * 新機能: SQLite 関数の検証機能を追加。
 * 修正: 重複したエラーを削除。
 * 修正: 大文字のカラム名や Java キーワードと同じカラム名でエラーが発生しないように修正。

## [0.3.2] - 2016-05-14 {id="032-2016-05-14"}
[0.3.2]: https://github.com/sqldelight/sqldelight/releases/tag/0.3.2

 * 新機能: ビューおよびエイリアスに対するオートコンプリートと使用箇所の検索（find usages）が機能するように追加。
 * 修正: コンパイル時の検証において、SELECT 内で関数を使用できるように修正。
 * 修正: デフォルト値のみを宣言する INSERT 文をサポート。
 * 修正: SQLDelight を使用していないプロジェクトをインポートした際にプラグインがクラッシュしないように修正。

## [0.3.1] - 2016-04-27 {id="031-2016-04-27"}
[0.3.1]: https://github.com/sqldelight/sqldelight/releases/tag/0.3.1

  * 修正: メソッド参照による Illegal Access 実行時例外を回避するため、インターフェースの可視性を public に戻しました。
  * 修正: 部分式が適切に評価されるように修正。

## [0.3.0] - 2016-04-26 {id="030-2016-04-26"}
[0.3.0]: https://github.com/sqldelight/sqldelight/releases/tag/0.3.0

  * 新機能: カラム定義で SQLite の型を使用し、Java 型を指定するための追加の 'AS' 制約を使用可能に。
  * 新機能: IDE からバグ報告を送信可能に。
  * 修正: オートコンプリートが適切に機能するように修正。
  * 修正: .sq ファイル編集時に SQLDelight モデルファイルが更新されるように修正。
  * 削除: アタッチされたデータベース（Attached databases）のサポートを終了。

## [0.2.2] - 2016-03-07 {id="022-2016-03-07"}
[0.2.2]: https://github.com/sqldelight/sqldelight/releases/tag/0.2.2

 * 新機能: INSERT、UPDATE、DELETE、INDEX、TRIGGER 文で使用されるカラムのコンパイル時検証。
 * 修正: ファイルの移動/作成時に IDE プラグインがクラッシュしないように修正。

## [0.2.1] - 2016-03-07 {id="021-2016-03-07"}
[0.2.1]: https://github.com/sqldelight/sqldelight/releases/tag/0.2.1

 * 新機能: Ctrl+`/`（OSX では Cmd+`/`）で選択した行のコメントを切り替え可能に。
 * 新機能: SQL クエリで使用されるカラムのコンパイル時検証。
 * 修正: IDE および Gradle プラグインの双方で Windows パスをサポート。

## [0.2.0] - 2016-02-29 {id="020-2016-02-29"}
[0.2.0]: https://github.com/sqldelight/sqldelight/releases/tag/0.2.0

 * 新機能: Marshal クラスにコピーコンストラクタを追加。
 * 新機能: Kotlin 1.0 正式版へアップデート。
 * 修正: 'sqldelight' フォルダ構造の問題をビルド失敗にならない形で報告するように修正。
 * 修正: `table_name` という名前のカラムを禁止（生成される定数がテーブル名定数と衝突するため）。
 * 修正: `.sq` ファイルが開かれているかどうかにかかわらず、IDE プラグインが直ちにモデルクラスを生成するように修正。
 * 修正: IDE および Gradle プラグインの双方で Windows パスをサポート。

## [0.1.2] - 2016-02-13 {id="012-2016-02-13"}
[0.1.2]: https://github.com/sqldelight/sqldelight/releases/tag/0.1.2

 * 修正: ほとんどのプロジェクトで Gradle プラグインが使用できなくなっていたコードを削除。
 * 修正: Antlr ランタイムに対する不足していたコンパイラ依存関係を追加。

## [0.1.1] - 2016-02-12 {id="011-2016-02-12"}
[0.1.1]: https://github.com/sqldelight/sqldelight/releases/tag/0.1.1

 * 修正: Gradle プラグインが自身と同じバージョンのランタイムを指すように修正。

## [0.1.0] - 2016-02-12 {id="010-2016-02-12"}
[0.1.0]: https://github.com/sqldelight/sqldelight/releases/tag/0.1.0

初回リリース。