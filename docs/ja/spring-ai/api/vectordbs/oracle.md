# Oracle Database 23ai - AI Vector Search

Oracle Database 23ai (23.4+) の [AI Vector Search](https://docs.oracle.com/en/database/oracle/oracle-database/23/vecse/overview-ai-vector-search.html) 機能は、ドキュメントの埋め込み（Embedding）の保存や類似度検索の実行を支援する Spring AI の `VectorStore` として利用できます。もちろん、他のすべての機能も利用可能です。

::: tip
付録の [Oracle Database 23ai をローカルで実行する](#_run_oracle_database_23ai_locally) では、軽量な Docker コンテナを使用してデータベースを起動する方法を説明しています。
:::

## 自動構成 (Auto-Configuration) {#_auto_configuration}

::: info
Spring AI の自動構成およびスターターモジュールのアーティファクト名に重大な変更がありました。詳細については、[アップグレードノート](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)を参照してください。
:::

まず、プロジェクトに Oracle Vector Store の Boot スターター依存関係を追加します。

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

このベクターストアにスキーマを自動で初期化させたい場合は、適切なコンストラクタで boolean パラメータ `initializeSchema` に `true` を渡すか、`application.properties` ファイルで `…initialize-schema=true` を設定する必要があります。

::: info
これは破壊的変更（breaking change）です！以前のバージョンの Spring AI では、このスキーマ初期化はデフォルトで行われていました。
:::

Vector Store は、ドキュメントの埋め込みを計算するための `EmbeddingModel` インスタンスも必要とします。
利用可能な [EmbeddingModel 実装](../embeddings.md#available-implementations)の中から選択できます。

例えば、[OpenAI EmbeddingModel](../embeddings/openai-embeddings.md) を使用するには、プロジェクトに以下の依存関係を追加します。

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
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理 (Dependency Management)](../../getting-started.md#dependency-management) セクションを参照してください。
Maven Central やスナップショットリポジトリを追加するには、[アーティファクトリポジトリ (Artifact Repositories)](../../getting-started.md#artifact-repositories) セクションを参照してください。
:::

`OracleVectorStore` に接続して構成するには、データベースの接続情報を提供する必要があります。
Spring Boot の `application.yml` を使用して、次のようにシンプルに構成できます。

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
デフォルト値と構成オプションについては、[構成プロパティ](#oracle-properties)の一覧を確認してください。
:::

これで、アプリケーション内で `OracleVectorStore` をインジェクション（Auto-wire）して使用できるようになります。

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

最近傍探索（Nearest neighbor search）のインデックスタイプ。選択肢は `NONE`（完全一致の最近傍探索）、`IVF`（Inverted Flat File インデックス：HNSW よりも構築時間が短くメモリ使用量が少ないが、速度と再現率のトレードオフの観点からクエリパフォーマンスが劣る）、`HNSW`（多層グラフを作成：IVF よりも構築時間が長くメモリ使用量が多いが、速度と再現率のトレードオフの観点でクエリパフォーマンスが優れている）。

</td>
<td>

NONE

</td>
</tr>
<tr>
<td>

`spring.ai.vectorstore.oracle.distance-type`

</td>
<td>

探索の距離タイプ。`COSINE`（デフォルト）、`DOT`、`EUCLIDEAN`、`EUCLIDEAN_SQUARED`、`MANHATTAN` から選択します。

注意: ベクトルが正規化されている場合は、最高のパフォーマンスを得るために `DOT` または `COSINE` を使用できます。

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

挿入前および類似度検索において、ベクトル正規化を有効にするかどうか（true の場合）。

注意: [検索リクエストの類似度しきい値](./vectordbs.md#api-overview)を有効にするには、これを true に設定する必要があります。

注意: ベクトルが正規化されている場合は、最高のパフォーマンスを得るために `DOT` または `COSINE` を使用できます。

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

埋め込みベクトルの次元数。明示的に指定しない場合、OracleVectorStore は最大値である 65535 を許可します。次元数はテーブル作成時に埋め込みカラムに設定されます。次元数を変更する場合は、テーブルを再作成する必要があります。

</td>
<td>

65535

</td>
</tr>
<tr>
<td>

`spring.ai.vectorstore.oracle.remove-existing-vector-store-table`

</td>
<td>

起動時に既存のテーブルをドロップします。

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

インデックスが存在する場合に要求される目標精度を示します。デフォルトでは無効です。デフォルトのインデックス精度（95）をオーバーライドするには、[1,100] の範囲の整数を指定する必要があります。低い精度を使用すると、速度と精度のトレードオフにより、近似類似度検索が行われます。

</td>
<td>

-1 (`DEFAULT_SEARCH_ACCURACY`)

</td>
</tr>
</tbody>
</table>

## メタデータフィルタリング {#_metadata_filtering}

`OracleVectorStore` では、汎用的で移植性の高い[メタデータフィルター](https://docs.spring.io/spring-ai/reference/api/vectordbs.html#_metadata_filters)を活用できます。

例えば、テキスト式言語を使用することもできます。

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
これらのフィルター式は、対応する同等の `OracleVectorStore` フィルターに変換されます。
:::

## 手動構成 {#_manual_configuration}

Spring Boot の自動構成を使用する代わりに、`OracleVectorStore` を手動で構成することもできます。
そのためには、Oracle JDBC ドライバと `JdbcTemplate` の自動構成依存関係をプロジェクトに追加する必要があります。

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
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理 (Dependency Management)](../../getting-started.md#dependency-management) セクションを参照してください。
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

Oracle Vector Store の実装では、`getNativeClient()` メソッドを通じて基盤となるネイティブの Oracle クライアント（`OracleConnection`）へのアクセスが提供されます。

```java
OracleVectorStore vectorStore = context.getBean(OracleVectorStore.class);
Optional<OracleConnection> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    OracleConnection connection = nativeClient.get();
    // ネイティブクライアントを使用して Oracle 固有の操作を実行
}
```

ネイティブクライアントを使用すると、`VectorStore` インターフェースでは公開されていない可能性のある Oracle 固有の機能や操作にアクセスできます。