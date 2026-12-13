# Couchbase

このセクションでは、Couchbase を使用してドキュメントの埋め込み（embeddings）を保存し、類似性検索を実行するための `CouchbaseSearchVectorStore` の設定手順について説明します。

[Couchbase](https://docs.couchbase.com/server/current/vector-search/vector-search.html) は、リレーショナルDBMSに求められるすべての機能を備えた、分散型の JSON ドキュメントデータベースです。他の機能の中でも特に、ベクトルベースのストレージと検索を使用して情報をクエリすることができます。

## 前提条件 {#_prerequisites}

稼働中の Couchbase インスタンスが必要です。以下のオプションが利用可能です：
Couchbase
* [Docker](https://hub.docker.com/_/couchbase/)
* [Capella - Couchbase as a Service](https://cloud.couchbase.com/)
* [Couchbase をローカルにインストール](https://www.couchbase.com/downloads/?family=couchbase-server)
* [Couchbase Kubernetes Operator](https://www.couchbase.com/downloads/?family=open-source-kubernetes)

## 自動構成 {#_auto_configuration}

::: info
Spring AI の自動構成およびスターターモジュールのアーティファクト名に大幅な変更がありました。
詳細については、[アップグレードノート](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)を参照してください。
:::

Spring AI は、Couchbase ベクターストア向けの Spring Boot 自動構成を提供します。
これを有効にするには、プロジェクトの Maven `pom.xml` ファイルに以下の依存関係を追加します：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-couchbase</artifactId>
</dependency>
```

または、Gradle の `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-couchbase'
}
```

::: info
Couchbase のベクトル検索には、Couchbase Server 7.6 以降および Java SDK 3.6.0 以降が必要です。
:::

::: tip
ビルドファイルへの Spring AI BOM の追加については、[依存関係の管理](../../getting-started.md#dependency-management)セクションを参照してください。
:::

::: tip
ビルドファイルへの Milestone および/または Snapshot リポジトリの追加については、[アーティファクトリポジトリ](../../getting-started.md#artifact-repositories)セクションを参照してください。
:::

ベクターストアの実装は、デフォルトのオプションを使用して設定されたバケット、スコープ、コレクション、および検索インデックスを初期化できますが、適切なコンストラクタで `initializeSchema` ブール値を指定してオプトインする必要があります。

::: info
これは破壊的変更（breaking change）です。以前のバージョンの Spring AI では、このスキーマの初期化がデフォルトで実行されていました。
:::

デフォルト値や設定オプションについては、ベクターストアの[設定プロパティ](#couchbasevector-properties)のリストを参照してください。

さらに、設定済みの `EmbeddingModel` Bean が必要になります。詳細については、[EmbeddingModel](../embeddings.md#available-implementations) セクションを参照してください。

これで、アプリケーション内で `CouchbaseSearchVectorStore` をベクターストアとしてオートワイヤリング（auto-wire）できます。

```java
@Autowired VectorStore vectorStore;

// ...

List <Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// Add the documents to Couchbase
vectorStore.add(documents);

// Retrieve documents similar to a query
List<Document> results = vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 設定プロパティ {#couchbasevector-properties}

Couchbase に接続して `CouchbaseSearchVectorStore` を使用するには、インスタンスのアクセス詳細を指定する必要があります。
設定は Spring Boot の `application.properties` 経由で提供できます：

```properties
spring.ai.openai.api-key=<key>
spring.couchbase.connection-string=<conn_string>
spring.couchbase.username=<username>
spring.couchbase.password=<password>
```

パスワードや API キーなどの機密情報に環境変数を使用したい場合は、複数のオプションがあります：

#### オプション 1: Spring Expression Language (SpEL) の使用 {#_option_1_using_spring_expression_language_spel}

カスタム環境変数名を使用し、SpEL を使用してアプリケーション設定でそれらを参照できます：

```yaml
# application.yml 内
spring:
  ai:
    openai:
      api-key: ${OPENAI_API_KEY}
  couchbase:
    connection-string: ${COUCHBASE_CONN_STRING}
    username: ${COUCHBASE_USER}
    password: ${COUCHBASE_PASSWORD}
```

```bash
# 環境内または .env ファイル内
export OPENAI_API_KEY=<api-key>
export COUCHBASE_CONN_STRING=<couchbase connection string like couchbase://localhost>
export COUCHBASE_USER=<couchbase username>
export COUCHBASE_PASSWORD=<couchbase password>
```

#### オプション 2: プログラムによる環境変数へのアクセス {#_option_2_accessing_environment_variables_programmatically}

または、Java コード内で環境変数にアクセスすることもできます：

```java
String apiKey = System.getenv("OPENAI_API_KEY");
```

このアプローチにより、機密情報をアプリケーション設定ファイルから除外しつつ、環境変数の命名に柔軟性を持たせることができます。

::: info
今後の作業を容易にするためにシェルスクリプトを作成する場合は、アプリケーションを起動する前に、ファイルを「source」して（例: `source <your_script_name>.sh`）スクリプトを必ず実行してください。
:::

Couchbase クラスター向けの Spring Boot 自動構成機能により、`CouchbaseSearchVectorStore` で使用される Bean インスタンスが作成されます。

`spring.couchbase.*` で始まる Spring Boot プロパティは、Couchbase クラスターインスタンスの設定に使用されます：

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `spring.couchbase.connection-string` | Couchbase 接続文字列 | `couchbase://localhost` |
| `spring.couchbase.password` | Couchbase 認証用パスワード。 | - |
| `spring.couchbase.username` | Couchbase 認証用ユーザー名。 | - |
| `spring.couchbase.env.io.minEndpoints` | ノードあたりの最小ソケット数。 | 1 |
| `spring.couchbase.env.io.maxEndpoints` | ノードあたりの最大ソケット数。 | 12 |
| `spring.couchbase.env.io.idleHttpConnectionTimeout` | HTTP 接続がクローズされプールから削除されるまでにアイドル状態を維持できる時間。 | 1s |
| `spring.couchbase.env.ssl.enabled` | SSL サポートを有効にするかどうか。特に指定がない限り、「bundle」が提供されている場合は自動的に有効になります。 | - |
| `spring.couchbase.env.ssl.bundle` | SSL バンドル名。 | - |
| `spring.couchbase.env.timeouts.connect` | バケット接続タイムアウト。 | 10s |
| `spring.couchbase.env.timeouts.disconnect` | バケット切断タイムアウト。 | 10s |
| `spring.couchbase.env.timeouts.key-value` | 特定のキーバリューに対する操作のタイムアウト。 | 2500ms |
| `spring.couchbase.env.timeouts.key-value` | 耐久性レベル（durability level）を指定した特定のキーバリューに対する操作のタイムアウト。 | 10s |
| `spring.couchbase.env.timeouts.key-value-durable` | 耐久性レベルを指定した特定のキーバリューに対する操作のタイムアウト。 | 10s |
| `spring.couchbase.env.timeouts.query` | SQL++ クエリ操作のタイムアウト。 | 75s |
| `spring.couchbase.env.timeouts.view` | 通常および地理空間ビュー操作のタイムアウト。 | 75s |
| `spring.couchbase.env.timeouts.search` | 検索サービスのタイムアウト。 | 75s |
| `spring.couchbase.env.timeouts.analytics` | 分析（analytics）サービスのタイムアウト。 | 75s |
| `spring.couchbase.env.timeouts.management` | 管理操作のタイムアウト。 | 75s |

プレフィックス `spring.ai.vectorstore.couchbase.*` で始まるプロパティは、`CouchbaseSearchVectorStore` の設定に使用されます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `spring.ai.vectorstore.couchbase.index-name` | ベクトルを保存するインデックスの名前。 | spring-ai-document-index |
| `spring.ai.vectorstore.couchbase.bucket-name` | スコープの親である Couchbase バケットの名前。 | default |
| `spring.ai.vectorstore.couchbase.scope-name` | コレクションの親である Couchbase スコープの名前。検索クエリはこのスコープコンテキスト内で実行されます。 | *default* |
| `spring.ai.vectorstore.couchbase.collection-name` | ドキュメントを保存する Couchbase コレクションの名前。 | *default* |
| `spring.ai.vectorstore.couchbase.dimensions` | ベクトルの次元数。設定されていない場合、既存の検索インデックスからサイズが読み取られるか、ストアがインデックスを作成するときに埋め込みモデルから取得されます。 | - |
| `spring.ai.vectorstore.couchbase.similarity` | 使用する類似度関数。 | `dot_product` |
| `spring.ai.vectorstore.couchbase.optimization` | 使用する最適化手法。 | `recall` |
| `spring.ai.vectorstore.couchbase.initialize-schema` | 必要なスキーマを初期化するかどうか。 | `false` |

以下の類似度関数が利用可能です：

- l2_norm
- dot_product

以下のインデックス最適化が利用可能です：

- recall
- latency

それぞれの詳細については、ベクトル検索に関する [Couchbase ドキュメント](https://docs.couchbase.com/server/current/search/child-field-options-reference.html)を参照してください。

## Upsert サポート {#_upsert_support}

`CouchbaseSearchVectorStore` は `upsert(List<EmbeddedDocument>)` を実装しているため、ストア側で埋め込みを生成させる代わりに、別の場所で計算した埋め込みとともにドキュメントを書き込むことができます。
同じ ID を再度書き込むとドキュメント全体が置き換えられるため、省略したメタデータキーは削除されます。
ベクトルサイズは設定された `dimensions` から取得されるか、検索インデックス内の `embedding` フィールドの `dims` から読み取られるため、埋め込みモデルは呼び出されません。
Couchbase は誤ったサイズのベクトルでもエラーを出さずに保存し、そのドキュメントを検索インデックスから除外するため、ストアは何かを書き込む前にバッチ全体をチェックし、サイズが設定されておらずインデックスからも読み取れない場合は upsert を拒絶します。
`initializeSchema` が有効になっている場合、設定された `dimensions` が既存のインデックスのサイズと一致しないと起動時に失敗します。
ドキュメントは1つずつ書き込まれるため、途中で障害が発生した場合、それ以前に書き込まれたものはそのまま残ります。
詳細については、[ユーザー提供の埋め込みの書き込み](./vectordbs.md#writing-precomputed-embeddings)を参照してください。

## メタデータフィルタリング {#_metadata_filtering}

Couchbase ストアでは、汎用的で移植性のある[メタデータフィルター](https://docs.spring.io/spring-ai/reference/api/vectordbs.html#_metadata_filters)を活用できます。

例えば、テキスト式言語を使用できます：

```java
vectorStore.similaritySearch(
    SearchRequest.builder()
    .query("The World")
    .topK(TOP_K)
    .filterExpression("author in ['john', 'jill'] && article_type == 'blog'")
    .build());
```

または、`Filter.Expression` DSL を使用してプログラムで記述することもできます：

```java
FilterExpressionBuilder b = new FilterExpressionBuilder();

vectorStore.similaritySearch(SearchRequest.builder()
    .query("The World")
    .topK(TOP_K)
    .filterExpression(b.and(
        b.in("author","john", "jill"),
        b.eq("article_type", "blog")).build())
    .build());
```

::: info
これらのフィルター式は、同等の Couchbase SQL++ フィルターに変換されます。
:::

## 手動構成 {#_manual_configuration}

Spring Boot の自動構成を使用する代わりに、Couchbase ベクターストアを手動で設定することもできます。そのためには、プロジェクトに `spring-ai-couchbase-store` を追加する必要があります：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-couchbase-store</artifactId>
</dependency>
```

または、Gradle の `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-couchbase-store'
}
```

Couchbase の `Cluster` Bean を作成します。
カスタム Cluster インスタンスの設定に関する詳細情報については、[Couchbase ドキュメント](https://docs.couchbase.com/java-sdk/current/hello-world/start-using-sdk.html)を参照してください。

```java
@Bean
public Cluster cluster() {
    return Cluster.connect("couchbase://localhost", "username", "password");
}

```

次に、ビルダーパターンを使用して `CouchbaseSearchVectorStore` Bean を作成します：

```java
@Bean
public VectorStore couchbaseSearchVectorStore(Cluster cluster,
                                              EmbeddingModel embeddingModel,
                                              Boolean initializeSchema) {
    return CouchbaseSearchVectorStore
            .builder(cluster, embeddingModel)
            .bucketName("test")
            .scopeName("test")
            .collectionName("test")
            .initializeSchema(initializeSchema)
            .build();
}

// This can be any EmbeddingModel implementation.
@Bean
public EmbeddingModel embeddingModel() {
    return OpenAiEmbeddingModel.builder()
            .options(OpenAiEmbeddingOptions.builder().apiKey(this.openaiKey).build())
            .build();
}
```

## 制限事項 {#_limitations}

::: info
Data、Query、Index、Search の Couchbase サービスが有効になっている必要があります。Data と Search だけでも動作自体は可能ですが、完全なメタデータフィルタリングメカニズムをサポートするには Query と Index が必要です。
:::