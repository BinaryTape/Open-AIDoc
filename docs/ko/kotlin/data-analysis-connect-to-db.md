[//]: # (title: 데이터베이스 연결 및 데이터 가져오기)
<web-summary>Kotlin DataFrame을 사용하여 SQL 데이터베이스에 연결하고, 테이블 스키마를 검사하며, 데이터를 가져오는 방법을 알아봅니다.</web-summary>

[Kotlin DataFrame 라이브러리](https://kotlin.github.io/dataframe/home.html)는 가장 널리 사용되는 SQL 데이터베이스를 지원합니다:

* [DuckDB](https://kotlin.github.io/dataframe/duckdb.html)
* [H2](https://kotlin.github.io/dataframe/h2.html)
* [MariaDB](https://kotlin.github.io/dataframe/mariadb.html)
* [Microsoft SQL Server](https://kotlin.github.io/dataframe/microsoft-sql-server.html)
* [MySQL](https://kotlin.github.io/dataframe/mysql.html)
* [PostgreSQL](https://kotlin.github.io/dataframe/postgresql.html)
* [SQLite](https://kotlin.github.io/dataframe/sqlite.html)

[GitHub의 Kotlin DataFrame SQL 예제](https://github.com/zaleslaw/KotlinDataFrame-SQL-Examples/tree/master/src/main/kotlin)를 살펴보세요.

## 시작하기 전에 {id="before-you-start"}

> IntelliJ IDEA 2026.2부터 Kotlin Notebook은 더 이상 IDE에 번들로 제공되지 않으며 JetBrains에서 공식 지원하지 않습니다.
> 소스 코드는 계속해서 [GitHub](https://github.com/Kotlin/kotlin-notebook)에서 이용할 수 있습니다.
>
> 자세한 내용은 [블로그 게시물](https://blog.jetbrains.com/idea/2026/06/kotlin-notebook-sunset/)에서 확인하세요.
>
{style="note"}

이 튜토리얼을 진행하려면 다음 단계를 따르세요:

1. **File** | **New** | **Kotlin Notebook**을 선택합니다.
2. 노트북의 첫 번째 셀에 사용하려는 데이터베이스의 JDBC(Java Database Connectivity) 드라이버 의존성을 추가합니다.

   예를 들어 MariaDB 데이터베이스에 연결하려면 다음과 같이 추가합니다:

   ```kotlin 
   USE {
      dependencies("org.mariadb.jdbc:mariadb-java-client:$version")
   }
   ```
3. Kotlin DataFrame을 임포트합니다:

   ```kotlin
   %use dataframe
   ```

   노트북에서 DataFrame 라이브러리와 해당 API를 사용할 수 있도록 다른 코드 셀보다 먼저 `%use dataframe` 행이 있는 코드 셀을 실행하세요.

이 튜토리얼을 진행하기 위해 DataFrame을 [Gradle](https://kotlin.github.io/dataframe/setupgradle.html) 또는 [Maven](https://kotlin.github.io/dataframe/setupmaven.html) 의존성으로 사용할 수도 있습니다.

## 데이터베이스 연결 {id="connect-to-a-database"}

데이터베이스에 연결하려면 `DbConnectionConfig()` 함수를 사용하여 연결 구성을 생성합니다:

1. 다음 기능을 임포트합니다:

   ```kotlin
   import org.jetbrains.kotlinx.dataframe.io.DbConnectionConfig
   import org.jetbrains.kotlinx.dataframe.schema.DataFrameSchema
   ```

2. `DbConnectionConfig()` 함수를 사용하여 연결 파라미터(URL, 사용자 이름, 비밀번호)를 정의합니다:

   ```kotlin
   val URL = "YOUR_URL"
   val USER_NAME = "YOUR_USERNAME"
   val PASSWORD = "YOUR_PASSWORD"
   
   val dbConfig = DbConnectionConfig(URL, USER_NAME, PASSWORD)
   ```

> SQL 데이터베이스 연결에 대한 자세한 내용은 [Kotlin DataFrame 문서의 Read from SQL databases](https://kotlin.github.io/dataframe/readsqldatabases.html)를 참고하세요.
>
{style="tip"}

## 데이터베이스 스키마 검사 {id="inspect-database-schema"}

데이터를 로드하기 전에 데이터베이스 스키마를 검사하여 어떤 테이블이 있고 각 테이블에 어떤 열이 포함되어 있는지 확인하세요. 이 스키마 정보를 바탕으로 DataFrame으로 로드할 테이블을 결정할 수 있습니다.

데이터베이스에서 사용자가 생성한 모든 테이블의 스키마를 가져오려면 `DataFrameSchema.readAllSqlTables()` 함수를 사용합니다:

```kotlin
val dataSchemas = DataFrameSchema.readAllSqlTables(dbConfig)

dataSchemas.forEach { (tableName, schema) ->
    println("---Schema for table: $tableName---")
    println(schema)
    println()
}
```

## 데이터 로드 {id="load-data"}

데이터베이스 스키마를 확인하고 데이터를 선택했다면, 이제 데이터를 DataFrame으로 로드합니다.

Kotlin DataFrame은 데이터베이스에서 데이터를 로드하는 두 가지 방법을 제공합니다:

* 테이블에서 직접 데이터 로드
* 커스텀 SQL 쿼리 결과 로드

두 방식 모두 검사, 변환, 분석할 수 있는 DataFrame을 반환합니다.

### 테이블에서 데이터 로드 {id="load-data-from-a-table"}

테이블에서 데이터를 로드하려면 [`DataFrame.readSqlTable()`](https://kotlin.github.io/dataframe/readsqldatabases.html#reading-specific-tables) 함수를 사용합니다.

다음 예제는 `movies` 테이블에서 처음 100개의 행을 로드합니다:

```kotlin
val moviesDf = DataFrame.readSqlTable(
    dbConfig = dbConfig,
    tableName = "movies",
    limit = 100
)

moviesDf
```

### SQL 쿼리로 데이터 로드 {id="load-data-with-an-sql-query"}

데이터베이스에서 특정 SQL 쿼리를 실행하려면 [`DataFrame.readSqlQuery()`](https://kotlin.github.io/dataframe/readsqldatabases.html#executing-sql-queries) 함수를 사용합니다.
이 방식은 특정 열만 로드하거나, 테이블을 조인하거나, 행을 필터링하거나, 데이터베이스 내에서 데이터를 집계해야 할 때 유용합니다.

쿠엔틴 타란티노(Quentin Tarantino) 감독의 영화와 관련된 특정 데이터 세트를 조회해 보겠습니다.
이 쿼리는 영화의 세부 정보를 선택하고 각 영화의 장르를 결합합니다:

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

## 데이터 처리 {id="process-data"}

데이터베이스의 데이터를 DataFrame으로 로드한 후, DataFrame 연산을 사용하여 조회한 데이터를 처리할 수 있습니다.

예를 들어 이전 섹션의 데이터를 조작해 보겠습니다. 다음 코드는:
1. [`.fillNA()`](https://kotlin.github.io/dataframe/fill.html#fillna) 함수를 사용하여 `year` 열의 누락된 값을 대체합니다.
2. [`.convert()`](https://kotlin.github.io/dataframe/convert.html) 함수를 사용하여 열을 `Int`로 변환합니다.
3. [`.filter()`](https://kotlin.github.io/dataframe/filter.html) 함수를 사용하여 2000년 이후에 개봉한 영화만 남깁니다.

```kotlin
val filteredTarantinoMovies = tarantinoMoviesDf
    .fillNA { year }.with { 0 }
    .convert { year }.toInt()
    .filter { year > 2000 }

filteredTarantinoMovies
```

## 데이터 분석 {id="analyze-data"}

[DataFrame 라이브러리](https://kotlin.github.io/dataframe/home.html)를 사용하여 데이터를 그룹화, 정렬, 집계함으로써 데이터 내의 패턴을 발견하고 이해할 수 있습니다.

예를 들어 `actors` 테이블에서 배우 데이터를 읽어 가장 흔한 이름(first name) 상위 20개를 찾아보겠습니다:

```kotlin
// actors 테이블에서 데이터 추출
val actorDf = DataFrame.readSqlTable(dbConfig, "actors", 10000)
val top20ActorNames = actorDf
   // first_name 열을 기준으로 데이터를 그룹화
   .groupBy { first_name }
   
   // 각 고유한 이름의 등장 횟수를 계산
   .count()
   
   // 개수 기준 내림차순으로 결과 정렬
   .sortByDesc("count")
    
   // 분석을 위해 가장 빈도가 높은 이름 상위 20개 선택
   .take(20)
```

## 다음 단계 {id="what-s-next"}

* [Kandy 라이브러리](https://kotlin.github.io/kandy/examples.html)를 사용한 데이터 시각화 알아보기
* [Kandy를 사용한 데이터 시각화](data-analysis-visualization.md)에서 데이터 시각화에 대한 추가 정보 확인하기
* Kotlin에서 데이터 과학 및 분석에 사용할 수 있는 도구와 리소스에 대한 전반적인 개요는 [데이터 분석을 위한 Kotlin 및 Java 라이브러리](data-analysis-libraries.md) 참고하기