# Weaviate

このセクションでは、ドキュメントの埋め込み（embeddings）を保存し、類似度検索を実行するための Weaviate VectorStore のセットアップ手順を説明します。

[Weaviate](https://weaviate.io/) は、データオブジェクトやお気に入りのMLモデルからのベクトル埋め込みを保存し、数十億のデータオブジェクトへとシームレスにスケールできるオープンソースのベクトルデータベースです。
ドキュメントの埋め込み、コンテンツ、メタデータを保存し、メタデータフィルタリングを含む埋め込み検索を行うためのツールを提供します。

## 前提条件 {#_prerequisites}

- 稼働中の Weaviate インスタンス。以下のオプションが利用可能です：

  - [Weaviate Cloud Service](https://console.weaviate.cloud/)（アカウント作成と API キーが必要）
  - [Docker コンテナ](https://weaviate.io/developers/weaviate/installation/docker)

- 必要に応じて、`WeaviateVectorStore` によって保存される埋め込みを生成するための [EmbeddingModel](../embeddings.md#available-implementations) の API キー。

## 依存関係 {#_dependencies}

::: info
Spring AI の自動構成（auto-configuration）およびスターターモジュールのアーティファクト名に大幅な変更がありました。
詳細については、[アップグレードノート](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)を参照してください。
:::

プロジェクトに Weaviate Vector Store の依存関係を追加します。

Maven の場合：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-weaviate-store</artifactId>
</dependency>
```

または Gradle の `build.gradle` ビルドファイルの場合：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-weaviate-store'
}
```

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../getting-started.md#dependency-management)セクションを参照してください。
:::

## 構成 {#_configuration}

Weaviate に接続して `WeaviateVectorStore` を使用するには、インスタンスへのアクセス詳細情報を提供する必要があります。
構成は Spring Boot の *application.properties* 経由で指定できます：

```properties
spring.ai.vectorstore.weaviate.host=<host_of_your_weaviate_instance>
spring.ai.vectorstore.weaviate.scheme=<http_or_https>
spring.ai.vectorstore.weaviate.api-key=<your_api_key>
# 必要に応じて API キー（例: OpenAI）
spring.ai.openai.api-key=<api-key>
```

API キーなどの機密情報に環境変数を使用したい場合は、複数の選択肢があります：

### オプション 1: Spring Expression Language (SpEL) の使用 {#_option_1_using_spring_expression_language_spel}

カスタムの環境変数名を使用し、アプリケーション構成内でそれらを参照できます：

```yaml
# application.yml 内
spring:
  ai:
    vectorstore:
      weaviate:
        host: ${WEAVIATE_HOST}
        scheme: ${WEAVIATE_SCHEME}
        api-key: ${WEAVIATE_API_KEY}
    openai:
      api-key: ${OPENAI_API_KEY}
```

```bash
# 環境または .env ファイル内
export WEAVIATE_HOST=<host_of_your_weaviate_instance>
export WEAVIATE_SCHEME=<http_or_https>
export WEAVIATE_API_KEY=<your_api_key>
export OPENAI_API_KEY=<api-key>
```

### オプション 2: プログラムによる環境変数へのアクセス {#_option_2_accessing_environment_variables_programmatically}

あるいは、Java コード内で環境変数にアクセスすることもできます：

```java
String weaviateApiKey = System.getenv("WEAVIATE_API_KEY");
String openAiApiKey = System.getenv("OPENAI_API_KEY");
```

::: info
環境変数を管理するためにシェルスクリプトを作成する場合は、ファイルを「source」する（例: `source <your_script_name>.sh`）ことで、アプリケーションを起動する前に必ず実行してください。
:::

## 自動構成 {#_auto_configuration}

Spring AI は、Weaviate Vector Store 向けの Spring Boot 自動構成を提供します。
これを有効にするには、プロジェクトの Maven `pom.xml` ファイルに以下の依存関係を追加します：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-weaviate</artifactId>
</dependency>
```

または Gradle の `build.gradle` ビルドファイルに追加します：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-weaviate'
}
```

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../getting-started.md#dependency-management)セクションを参照してください。
:::

デフォルト値や構成オプションについては、ベクトルストアの[構成パラメータ](#_weaviatevectorstore_properties)の一覧を確認してください。

::: tip
ビルドファイルに Maven Central やスナップショットリポジトリを追加するには、[アーティファクトリポジトリ](../../getting-started.md#artifact-repositories)セクションを参照してください。
:::

さらに、構成済みの `EmbeddingModel` Bean が必要になります。
詳細については、[EmbeddingModel](../embeddings.md#available-implementations) セクションを参照してください。

必要な Bean の例を以下に示します：

```java
@Bean
public EmbeddingModel embeddingModel() {
    // 安全なソースまたは環境変数から API キーを取得
    String apiKey = System.getenv("OPENAI_API_KEY");

    // 他の任意の EmbeddingModel 実装でも可
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(apiKey).build());
}
```

これで、アプリケーション内でベクトルストアとして `WeaviateVectorStore` を自動ワイヤリング（auto-wire）できるようになります。

## 手動構成 {#_manual_configuration}

Spring Boot の自動構成を使用する代わりに、ビルダーパターンを使用して `WeaviateVectorStore` を手動で構成することもできます：

```java
@Bean
public WeaviateClient weaviateClient() {
    return new WeaviateClient(new Config("http", "localhost:8080"));
}

@Bean
public VectorStore vectorStore(WeaviateClient weaviateClient, EmbeddingModel embeddingModel) {
    return WeaviateVectorStore.builder(weaviateClient, embeddingModel)
        .options(options)                              // 任意: カスタムオプションを使用
        .consistencyLevel(ConsistentLevel.QUORUM)      // 任意: デフォルトは ConsistentLevel.ONE
        .filterMetadataFields(List.of(                 // 任意: フィルターで使用可能なフィールド
            MetadataField.text("country"),
            MetadataField.number("year")))
        .build();
}
```

## メタデータフィルタリング {#_metadata_filtering}

Weaviate ストアでも、汎用でポータブルな[メタデータフィルター](./vectordbs.md#metadata-filters)を活用できます。

例えば、テキスト式言語を使用することもできます：

```java
vectorStore.similaritySearch(
    SearchRequest.builder()
        .query("The World")
        .topK(TOP_K)
        .similarityThreshold(SIMILARITY_THRESHOLD)
        .filterExpression("country in ['UK', 'NL'] && year >= 2020").build());
```

または `Filter.Expression` DSL を使用してプログラムで記述することもできます：

```java
FilterExpressionBuilder b = new FilterExpressionBuilder();

vectorStore.similaritySearch(SearchRequest.builder()
    .query("The World")
    .topK(TOP_K)
    .similarityThreshold(SIMILARITY_THRESHOLD)
    .filterExpression(b.and(
        b.in("country", "UK", "NL"),
        b.gte("year", 2020)).build()).build());
```

::: info
これらの（ポータブルな）フィルター式は、Weaviate 独自の [where フィルター](https://weaviate.io/developers/weaviate/api/graphql/filters)へと自動的に変換されます。
:::

例えば、以下のポータブルなフィルター式は：

```sql
country in ['UK', 'NL'] && year >= 2020
```

独自の Weaviate GraphQL フィルター形式に変換されます：

```graphql
operator: And
operands:
    [{
        operator: Or
        operands:
            [{
                path: ["meta_country"]
                operator: Equal
                valueText: "UK"
            },
            {
                path: ["meta_country"]
                operator: Equal
                valueText: "NL"
            }]
    },
    {
        path: ["meta_year"]
        operator: GreaterThanEqual
        valueNumber: 2020
    }]
```

## Docker で Weaviate を実行する {#_run_weaviate_in_docker}

ローカルの Weaviate インスタンスですぐに使い始めるには、Docker で実行できます：

```bash
docker run -it --rm --name weaviate \
    -e AUTHENTICATION_ANONYMOUS_ACCESS_ENABLED=true \
    -e PERSISTENCE_DATA_PATH=/var/lib/weaviate \
    -e QUERY_DEFAULTS_LIMIT=25 \
    -e DEFAULT_VECTORIZER_MODULE=none \
    -e CLUSTER_HOSTNAME=node1 \
    -p 8080:8080 \
    semitechnologies/weaviate:1.31.22
```

これにより、[localhost:8080](http://localhost:8080) でアクセス可能な Weaviate インスタンスが起動します。

## WeaviateVectorStore プロパティ {#_weaviatevectorstore_properties}

Weaviate ベクトルストアをカスタマイズするために、Spring Boot 構成で以下のプロパティを使用できます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `spring.ai.vectorstore.weaviate.host` | Weaviate サーバーのホスト | localhost:8080 |
| `spring.ai.vectorstore.weaviate.scheme` | 接続スキーム | http |
| `spring.ai.vectorstore.weaviate.api-key` | 認証用の API キー |  |
| `spring.ai.vectorstore.weaviate.object-class` | ドキュメントを保存するためのクラス名。 | SpringAiWeaviate |
| `spring.ai.vectorstore.weaviate.content-field-name` | コンテンツのフィールド名 | content |
| `spring.ai.vectorstore.weaviate.meta-field-prefix` | メタデータのフィールドプレフィックス | meta_ |
| `spring.ai.vectorstore.weaviate.consistency-level` | 一貫性と速度の間のトレードオフ設定 | ConsistentLevel.ONE |
| `spring.ai.vectorstore.weaviate.filter-field` | フィルターで使用可能なメタデータフィールドを構成します。形式: spring.ai.vectorstore.weaviate.filter-field.&lt;field-name&gt;=&lt;field-type&gt; |  |

::: tip
オブジェクトクラス名は大文字で始まり、フィールド名は小文字で始まる必要があります。
詳細は [data-object-concepts](https://weaviate.io/developers/weaviate/concepts/data#data-object-concepts) を参照してください。
:::

## ネイティブクライアントへのアクセス {#_accessing_the_native_client}

Weaviate Vector Store の実装では、`getNativeClient()` メソッドを通じて基盤となるネイティブ Weaviate クライアント（`WeaviateClient`）へのアクセスが提供されます：

```java
WeaviateVectorStore vectorStore = context.getBean(WeaviateVectorStore.class);
Optional<WeaviateClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    WeaviateClient client = nativeClient.get();
    // Weaviate 固有の操作にネイティブクライアントを使用
}
```

ネイティブクライアントを使用することで、`VectorStore` インターフェース経由では公開されていない可能性がある Weaviate 固有の機能や操作にアクセスできます。