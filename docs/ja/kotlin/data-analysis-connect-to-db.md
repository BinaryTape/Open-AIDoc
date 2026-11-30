[//]: # (title: データベースへの接続とデータの取得)
<web-summary>Kotlin DataFrame を使用して SQL データベースに接続し、テーブルスキーマを検査してデータを取得する方法について学びます。</web-summary>

[Kotlin DataFrame ライブラリ](https://kotlin.github.io/dataframe/home.html)は、一般的な SQL データベースの多くをサポートしています:

* [DuckDB](https://kotlin.github.io/dataframe/duckdb.html)
* [H2](https://kotlin.github.io/dataframe/h2.html)
* [MariaDB](https://kotlin.github.io/dataframe/mariadb.html)
* [Microsoft SQL Server](https://kotlin.github.io/dataframe/microsoft-sql-server.html)
* [MySQL](https://kotlin.github.io/dataframe/mysql.html)
* [PostgreSQL](https://kotlin.github.io/dataframe/postgresql.html)
* [SQLite](https://kotlin.github.io/dataframe/sqlite.html)

[GitHub の Kotlin DataFrame SQL Examples](https://github.com/zaleslaw/KotlinDataFrame-SQL-Examples/tree/master/src/main/kotlin) も確認してください。

## 始める前に {id="before-you-start"}

> IntelliJ IDEA 2026.2 以降、Kotlin Notebook は IDE にバンドルされなくなり、JetBrains による公式サポートも終了します。
> ソースコードは引き続き [GitHub](https://github.com/Kotlin/kotlin-notebook) で入手可能です。
>
> 詳細は[ブログ記事](https://blog.jetbrains.com/idea/2026/06/kotlin-notebook-sunset/)をご覧ください。
>
{style="note"}

このチュートリアルを進めるには:

1. **File** | **New** | **Kotlin Notebook** を選択します。
2. ノートブックの最初のセルで、使用するデータベース用の Java Database Connectivity (JDBC) ドライバの依存関係を追加します。

   たとえば、MariaDB データベースに接続するには、次のように追加します:

   ```kotlin 
   USE {
      dependencies("org.mariadb.jdbc:mariadb-java-client:$version")
   }
   ```
3. Kotlin DataFrame をインポートします:

   ```kotlin
   %use dataframe
   ```

   ノートブックで DataFrame ライブラリとその API が利用可能であることを確認するため、他のどのコードセルよりも前に `%use dataframe` の行を含むコードセルを実行してください。

このチュートリアルは、DataFrame を [Gradle](https://kotlin.github.io/dataframe/setupgradle.html) または [Maven](https://kotlin.github.io/dataframe/setupmaven.html) の依存関係として使用して進めることもできます。

## データベースに接続する {id="connect-to-a-database"}

データベースに接続するには、`DbConnectionConfig()` 関数を使用して接続設定を作成します:

1. 次の機能をインポートします:

   ```kotlin
   import org.jetbrains.kotlinx.dataframe.io.DbConnectionConfig
   import org.jetbrains.kotlinx.dataframe.schema.DataFrameSchema
   ```

2. `DbConnectionConfig()` 関数を使用して接続パラメータ（URL、ユーザー名、パスワード）を定義します:

   ```kotlin
   val URL = "YOUR_URL"
   val USER_NAME = "YOUR_USERNAME"
   val PASSWORD = "YOUR_PASSWORD"
   
   val dbConfig = DbConnectionConfig(URL, USER_NAME, PASSWORD)
   ```

> SQL データベースへの接続の詳細については、[Kotlin DataFrame ドキュメントの「Read from SQL databases」](https://kotlin.github.io/dataframe/readsqldatabases.html)を参照してください。
>
{style="tip"}

## データベーススキーマを検査する {id="inspect-database-schema"}

データを読み込む前に、どのようなテーブルが存在し、どのようなカラムが含まれているかを把握するために、データベーススキーマを検査します。このスキーマを確認して、どのテーブルを DataFrame に読み込むかを決定できます。

データベース内のすべてのユーザー作成テーブルのスキーマを取得するには、`DataFrameSchema.readAllSqlTables()` 関数を使用します:

```kotlin
val dataSchemas = DataFrameSchema.readAllSqlTables(dbConfig)

dataSchemas.forEach { (tableName, schema) ->
    println("---Schema for table: $tableName---")
    println(schema)
    println()
}
```

## データを読み込む {id="load-data"}

データベーススキーマを検査してデータを選択したら、そのデータを DataFrame に読み込みます。

Kotlin DataFrame は、データベースからデータを読み込む 2 つの方法を提供しています:

* テーブルから直接データを読み込む。
* カスタム SQL クエリの結果を読み込む。

どちらのアプローチでも、検査、変換、分析が可能な DataFrame が返されます。

### テーブルからデータを読み込む {id="load-data-from-a-table"}

テーブルからデータを読み込むには、[`DataFrame.readSqlTable()`](https://kotlin.github.io/dataframe/readsqldatabases.html#reading-specific-tables) 関数を使用します。

次の例では、`movies` テーブルから最初の 100 行を読み込みます:

```kotlin
val moviesDf = DataFrame.readSqlTable(
    dbConfig = dbConfig,
    tableName = "movies",
    limit = 100
)

moviesDf
```

### SQL クエリを使用してデータを読み込む {id="load-data-with-an-sql-query"}

データベースに対して特定の SQL クエリを実行するには、[`DataFrame.readSqlQuery()`](https://kotlin.github.io/dataframe/readsqldatabases.html#executing-sql-queries) 関数を使用します。
このアプローチは、特定のカラムの取得、テーブルの結合、行のフィルタリング、データベース内でのデータ集計などを行う必要がある場合に便利です。

クエンティン・タランティーノ監督の映画に関する特定のデータセットを取得してみましょう。
このクエリは、映画の詳細を選択し、映画ごとにジャンルを結合します:

```kotlin
val TARANTINO_FILMS_SQL_QUERY = """
    SELECT name, year, rank, GROUP_CONCAT(genre) as "genres"
    FROM movies JOIN movies_directors ON movie_id = movies.id
    JOIN directors ON directors.id=director_id LEFT JOIN movies_genres ON movies.id = movies_genres.movie_id
    WHERE directors.first_name = "Quentin" AND directors.last_name = "Tarantino"
    GROUP BY name, year, rank
    ORDER BY year
    """

val tarantinoMoviesDf = DataFrame.readSqlQuery(dbConfig, TARANTINO_FILMS_SQL_QUERY)

tarantinoMoviesDf
```

## データを処理する {id="process-data"}

データベースのデータを DataFrame に読み込んだ後は、DataFrame の操作を使用して取得したデータを処理できます。

たとえば、前のセクションのデータを操作してみましょう。以下のコードは次を実行します:
1. [`.fillNA()`](https://kotlin.github.io/dataframe/fill.html#fillna) 関数を使用して、`year` カラムの欠損値を置換します。
2. [`.convert()`](https://kotlin.github.io/dataframe/convert.html) 関数を使用して、カラムを `Int` に変換します。
3. [`.filter()`](https://kotlin.github.io/dataframe/filter.html) 関数を使用して、2000 年以降に公開された映画のみを保持します。

```kotlin
val filteredTarantinoMovies = tarantinoMoviesDf
    .fillNA { year }.with { 0 }
    .convert { year }.toInt()
    .filter { year > 2000 }

filteredTarantinoMovies
```

## データを分析する {id="analyze-data"}

[DataFrame ライブラリ](https://kotlin.github.io/dataframe/home.html)を使用してデータをグループ化、並べ替え、集計することで、データ内のパターンを発見し理解できます。

たとえば、`actors` テーブルから俳優のデータを読み込み、最も一般的な上位 20 個の名（first name）を見つけてみましょう:

```kotlin
// actors テーブルからデータを抽出
val actorDf = DataFrame.readSqlTable(dbConfig, "actors", 10000)
val top20ActorNames = actorDf
   // first_name カラムでデータをグループ化
   .groupBy { first_name }
   
   // 一意の各名（first name）の出現回数をカウント
   .count()
   
   // カウントの降順で結果を並べ替え
   .sortByDesc("count")
    
   // 分析用に最も頻度の高い上位 20 件の名前を選択
   .take(20)
```

## 次のステップ {id="what-s-next"}

* [Kandy ライブラリ](https://kotlin.github.io/kandy/examples.html)を使用したデータの可視化を試す
* データの可視化に関する追加情報については、[Kandy によるデータの可視化](data-analysis-visualization.md)を参照してください
* Kotlin でのデータサイエンスおよび分析に利用できるツールやリソースの包括的な概要については、[データ分析向けの Kotlin および Java ライブラリ](data-analysis-libraries.md)を参照してください