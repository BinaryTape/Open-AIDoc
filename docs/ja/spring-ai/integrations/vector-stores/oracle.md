# Oracle Database 23ai - AI Vector Search

Oracle Database 23ai（23.4+）の [AI Vector Search](https://docs.oracle.com/en/database/oracle/oracle-database/23/vecse/overview-ai-vector-search.html) 機能は、ドキュメントの埋め込み（Embedding）の保存と類似度検索をサポートする Spring AI の `VectorStore` として利用可能です。
もちろん、他のすべての機能も利用できます。

::: tip
[Oracle Database 23ai をローカルで実行する](#_run_oracle_database_23ai_locally)の付録では、軽量な Docker コンテナを使用してデータベースを起動する方法を説明しています。
:::

## 自動設定 {#_auto_configuration}

まず、プロジェクトに Oracle Vector Store の Boot Starter 依存関係を追加します。

```xml
<dependency>
	<groupId>org.springframework.ai</groupId>
	<artifactId>spring-ai-starter-vector-store-oracle</artifactId>
</dependency>
```

または、Gradle の `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-oracle'
}
```

この Vector Store にスキーマを自動で初期化させたい場合は、適切なコンストラクタで boolean パラメータ `initializeSchema` に true を渡すか、`application.properties` ファイルで `…initialize-schema=true` を設定する必要があります。

::: info
スキーマの初期化はオプトイン方式です。
`initialize-schema` プロパティおよび `initializeSchema` ビルダーオプションは、どちらもデフォルトで `false` に設定されています。
:::

また、Vector Store ではドキュメントの埋め込みを計算するために `EmbeddingModel` インスタンスが必要です。
利用可能な [EmbeddingModel の実装](../../models/embeddings.md#available-implementations)から選択できます。

例えば、[OpenAI EmbeddingModel](../models/openai/embeddings.md) を使用するには、プロジェクトに次の依存関係を追加します。

```xml
<dependency>
	<groupId>org.springframework.ai</groupId>
	<artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

または、Gradle の `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-openai'
}
```

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../get-started/project-setup.md#dependency-management)セクションを参照してください。
Maven Central や Snapshot リポジトリをビルドファイルに追加するには、[アーティファクトリポジトリ](../../get-started/project-setup.md#artifact-repositories)セクションを参照してください。
:::

`OracleVectorStore` に接続して設定するには、データベースへのアクセス詳細情報を指定する必要があります。
シンプルな構成は、Spring Boot の `application.yml` 経由で提供できます。

```text
spring:
  datasource:
    url: jdbc:oracle:thin:@//localhost:1521/freepdb1
    username: mlops
    password: mlops
  ai:
	vectorstore:
	  oracle:
		index-type: IVF
		distance-type: COSINE
		dimensions: 1536
```

::: tip
デフォルト値や設定オプションの詳細については、[構成プロパティ](#oracle-properties)のリストを確認してください。
:::

これで、アプリケーション内で `OracleVectorStore` を Auto-wire して使用できます。

```java
@Autowired VectorStore vectorStore;

// ...

List<Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// Oracle Vector Store にドキュメントを追加
vectorStore.add(documents);

// クエリに類似したドキュメントを取得
List<Document> results = this.vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 構成プロパティ {#oracle-properties}

Spring Boot の構成で以下のプロパティを使用して、`OracleVectorStore` をカスタマイズできます。

<table>
<thead>
<tr>
<th>

プロパティ

</th>
<th>

説明

</th>
<th>

デフォルト値

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`spring.ai.vectorstore.oracle.index-type`

</td>
<td>

最近傍探索（Nearest neighbor search）のインデックスタイプ。選択肢は `NONE`（厳密な最近傍探索）、`IVF`（転置ファイルインデックス）。IVF は HNSW よりも構築時間が短くメモリ消費量も少ないですが、クエリのパフォーマンス（速度と再現率のトレードオフ）は低くなります。`HNSW`（多層グラフを作成）。IVF よりも構築時間が長くメモリ消費量も多いですが、クエリのパフォーマンス（速度と再現率のトレードオフ）は優れています。

</td>
<td>

IVF

</td>
</tr>
<tr>
<td>

`spring.ai.vectorstore.oracle.distance-type`

</td>
<td>

検索の距離タイプ。`COSINE`（デフォルト）、`DOT`、`EUCLIDEAN`、`EUCLIDEAN_SQUARED`、`MANHATTAN` から選択できます。

注意: ベクトルが正規化されている場合は、パフォーマンスを最大化するために `DOT` または `COSINE` を使用できます。

</td>
<td>

COSINE

</td>
</tr>
<tr>
<td>

`spring.ai.vectorstore.oracle.forced-normalization`

</td>
<td>

挿入前および類似度検索用のベクトル正規化を有効にするかどうか（true の場合）。

注意: これを true に設定することは、[検索リクエストの類似度しきい値](../../rag/vector-store/index.md#api-overview)を有効にするための必須要件です。

注意: ベクトルが正規化されている場合は、パフォーマンスを最大化するために `DOT` または `COSINE` を使用できます。

</td>
<td>

false

</td>
</tr>
<tr>
<td>

`spring.ai.vectorstore.oracle.dimensions`

</td>
<td>

埋め込みの次元数。
デフォルトの `-1` では、固定サイズを持たない埋め込みカラム（`VECTOR(*, FLOAT64)`）が作成され、最大 65,535 次元まで受け入れます。
次元数はテーブル作成時に埋め込みカラムに設定されます。
次元数を変更する場合は、テーブルを再作成する必要があります。

</td>
<td>

-1

</td>
</tr>
<tr>
<td>

`spring.ai.vectorstore.oracle.remove-existing-vector-store-table`

</td>
<td>

起動時に既存のテーブルをドロップするかどうか。

</td>
<td>

false

</td>
</tr>
<tr>
<td>

`spring.ai.vectorstore.oracle.initialize-schema`

</td>
<td>

必要なスキーマを初期化するかどうか。

</td>
<td>

false

</td>
</tr>
<tr>
<td>

`spring.ai.vectorstore.oracle.search-accuracy`

</td>
<td>

インデックスが存在する場合に要求する目標精度。デフォルトでは無効です。デフォルトのインデックス精度（95）をオーバーライドするには、[1,100] の範囲の整数を指定する必要があります。精度を低く設定すると、速度と精度のトレードオフにより近似類似度検索が行われます。

</td>
<td>

-1 (`DEFAULT_SEARCH_ACCURACY`)

</td>
</tr>
</tbody>
</table>

## メタデータフィルタリング {#_metadata_filtering}

`OracleVectorStore` では、汎用的で移植性のある[メタデータフィルター](../../rag/vector-store/filters.md)を活用できます。

例えば、テキスト式言語を使用できます。

```java
vectorStore.similaritySearch(
    SearchRequest.builder()
    .query("The World")
    .topK(TOP_K)
    .similarityThreshold(SIMILARITY_THRESHOLD)
    .filterExpression("author in ['john', 'jill'] && article_type == 'blog'").build());
```

または、`Filter.Expression` DSL を使用してプログラムで記述することもできます。

```java
FilterExpressionBuilder b = new FilterExpressionBuilder();

vectorStore.similaritySearch(SearchRequest.builder()
    .query("The World")
    .topK(TOP_K)
    .similarityThreshold(SIMILARITY_THRESHOLD)
    .filterExpression(b.and(
        b.in("author","john", "jill"),
        b.eq("article_type", "blog")).build()).build());
```

::: info
これらのフィルター式は、対応する `OracleVectorStore` のフィルターに変換されます。
:::

## 手動設定 {#_manual_configuration}

Spring Boot の自動設定を使用する代わりに、`OracleVectorStore` を手動で構成することもできます。
そのためには、プロジェクトに Oracle JDBC ドライバと `JdbcTemplate` の自動設定の依存関係を追加する必要があります。

```xml
<dependency>
	<groupId>org.springframework.boot</groupId>
	<artifactId>spring-boot-starter-jdbc</artifactId>
</dependency>

<dependency>
	<groupId>com.oracle.database.jdbc</groupId>
	<artifactId>ojdbc11</artifactId>
	<scope>runtime</scope>
</dependency>

<dependency>
	<groupId>org.springframework.ai</groupId>
	<artifactId>spring-ai-oracle-store</artifactId>
</dependency>
```

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../get-started/project-setup.md#dependency-management)セクションを参照してください。
:::

アプリケーションで `OracleVectorStore` を構成するには、以下のセットアップを使用できます。

```java
@Bean
public VectorStore vectorStore(JdbcTemplate jdbcTemplate, EmbeddingModel embeddingModel) {
    return OracleVectorStore.builder(jdbcTemplate, embeddingModel)
        .tableName("my_vectors")
        .indexType(OracleVectorStoreIndexType.IVF)
        .distanceType(OracleVectorStoreDistanceType.COSINE)
        .dimensions(1536)
        .searchAccuracy(95)
        .initializeSchema(true)
        .build();
}
```

## Oracle Database 23ai をローカルで実行する {#_run_oracle_database_23ai_locally}

```text
docker run --rm --name oracle23ai -p 1521:1521 -e APP_USER=mlops -e APP_USER_PASSWORD=mlops -e ORACLE_PASSWORD=mlops gvenzl/oracle-free:23-slim
```

その後、以下を使用してデータベースに接続できます。

```text
sql mlops/mlops@localhost/freepdb1
```

## ネイティブクライアントへのアクセス {#_accessing_the_native_client}

Oracle Vector Store の実装では、`getNativeClient()` メソッドを介して基盤となる `JdbcTemplate` へのアクセスが提供されます。

```java
OracleVectorStore vectorStore = context.getBean(OracleVectorStore.class);
Optional<JdbcTemplate> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    JdbcTemplate jdbcTemplate = nativeClient.get();
    // Oracle固有の操作にネイティブクライアントを使用
}
```

ネイティブクライアントを使用すると、`VectorStore` インターフェースを介して公開されていない可能性のある Oracle 固有の機能や操作にアクセスできます。