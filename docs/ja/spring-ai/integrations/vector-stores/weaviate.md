# Weaviate

このセクションでは、ドキュメントの埋め込み（Embedding）を保存し、類似性検索を実行するための Weaviate VectorStore のセットアップについて説明します。

[Weaviate](https://weaviate.io/) は、好みの機械学習モデルからのデータオブジェクトやベクトル埋め込みを保存し、数十億のデータオブジェクトへとシームレスにスケールさせることができるオープンソースのベクトルデータベースです。
ドキュメントの埋め込み、コンテンツ、メタデータを保存し、メタデータフィルタリングを含むそれらの埋め込みに対する検索を実行するツールを提供します。

## 前提条件 {#_prerequisites}

- 稼働中の Weaviate インスタンス。
  以下のオプションが利用可能です:

  - [Weaviate Cloud Service](https://console.weaviate.cloud/)（アカウントの作成と API キーが必要）
  - [Docker コンテナ](https://weaviate.io/developers/weaviate/installation/docker)

- 必要に応じて、`WeaviateVectorStore` によって保存される埋め込みを生成するための [EmbeddingModel](../../models/embeddings.md#available-implementations) の API キー。

## 依存関係 {#_dependencies}

Weaviate Vector Store の依存関係をプロジェクトに追加します:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-weaviate-store</artifactId>
</dependency>
```

または、Gradle の `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-weaviate-store'
}
```

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../get-started/project-setup.md#dependency-management)セクションを参照してください。
:::

## 設定 {#_configuration}

Weaviate に接続して `WeaviateVectorStore` を使用するには、インスタンスのアクセス詳細を提供する必要があります。
設定は Spring Boot の *application.properties* 経由で提供できます:

```properties
spring.ai.vectorstore.weaviate.host=<host_of_your_weaviate_instance>
spring.ai.vectorstore.weaviate.scheme=<http_or_https>
spring.ai.vectorstore.weaviate.api-key=<your_api_key>
# API key if needed, e.g. OpenAI
spring.ai.openai.api-key=<api-key>
```

API キーなどの機密情報に環境変数を使用したい場合は、複数のオプションがあります:

### オプション 1: Spring Expression Language (SpEL) の使用 {#_option_1_using_spring_expression_language_spel}

カスタムの環境変数名を使用し、アプリケーション設定内でそれらを参照できます:

```yaml
# In application.yml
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
# In your environment or .env file
export WEAVIATE_HOST=<host_of_your_weaviate_instance>
export WEAVIATE_SCHEME=<http_or_https>
export WEAVIATE_API_KEY=<your_api_key>
export OPENAI_API_KEY=<api-key>
```

### オプション 2: プログラムによる環境変数へのアクセス {#_option_2_accessing_environment_variables_programmatically}

または、Java コード内で環境変数にアクセスすることもできます:

```java
String weaviateApiKey = System.getenv("WEAVIATE_API_KEY");
String openAiApiKey = System.getenv("OPENAI_API_KEY");
```

::: info
環境変数を管理するためにシェルスクリプトを作成する場合は、ファイルを「source」する（例: `source <your_script_name>.sh`）ことで、アプリケーションを起動する前に必ず実行してください。
:::

## 自動設定 {#_auto_configuration}

Spring AI は、Weaviate Vector Store 用の Spring Boot 自動設定（Auto-configuration）を提供します。
これを有効にするには、プロジェクトの Maven `pom.xml` ファイルに以下の依存関係を追加します:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-weaviate</artifactId>
</dependency>
```

または、Gradle の `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-weaviate'
}
```

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../get-started/project-setup.md#dependency-management)セクションを参照してください。
:::

デフォルト値および設定オプションについては、ベクターストアの[設定パラメータ](#_weaviatevectorstore_properties)のリストを参照してください。

::: tip
ビルドファイルに Maven Central や Snapshot リポジトリを追加するには、[アーティファクトリポジトリ](../../get-started/project-setup.md#artifact-repositories)セクションを参照してください。
:::

さらに、設定済みの `EmbeddingModel` Bean が必要になります。
詳細については、[EmbeddingModel](../../models/embeddings.md#available-implementations) セクションを参照してください。

必要な Bean の例を以下に示します:

```java
@Bean
public EmbeddingModel embeddingModel() {
    // Retrieve API key from a secure source or environment variable
    String apiKey = System.getenv("OPENAI_API_KEY");

    // Can be any other EmbeddingModel implementation
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(apiKey).build());
}
```

これで、アプリケーション内で `WeaviateVectorStore` をベクターストアとしてオートワイヤリングできるようになります。

## 手動設定 {#_manual_configuration}

Spring Boot の自動設定を使用する代わりに、Builder パターンを使用して `WeaviateVectorStore` を手動で設定することもできます:

```java
@Bean
public WeaviateClient weaviateClient() {
    return new WeaviateClient(new Config("http", "localhost:8080"));
}

@Bean
public VectorStore vectorStore(WeaviateClient weaviateClient, EmbeddingModel embeddingModel) {
    return WeaviateVectorStore.builder(weaviateClient, embeddingModel)
        .options(options)                              // Optional: use custom options
        .consistencyLevel(ConsistentLevel.QUORUM)      // Optional: defaults to ConsistentLevel.ONE
        .filterMetadataFields(List.of(                 // Optional: fields that can be used in filters
            MetadataField.text("country"),
            MetadataField.number("year")))
        .build();
}
```

## メタデータフィルタリング {#_metadata_filtering}

Weaviate ストアでも、汎用的でポータブルな[メタデータフィルター](../../rag/vector-store/filters.md)を利用できます。

例えば、テキスト式言語を使用できます:

```java
vectorStore.similaritySearch(
    SearchRequest.builder()
        .query("The World")
        .topK(TOP_K)
        .similarityThreshold(SIMILARITY_THRESHOLD)
        .filterExpression("country in ['UK', 'NL'] && year >= 2020").build());
```

または、`Filter.Expression` DSL を使用してプログラムで記述することもできます:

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

例えば、このポータブルなフィルター式は:

```sql
country in ['UK', 'NL'] && year >= 2020
```

Weaviate 独自の GraphQL フィルター形式へと変換されます:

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

## Docker での Weaviate の実行 {#_run_weaviate_in_docker}

ローカルの Weaviate インスタンスをすばやく使い始めるには、Docker で実行できます:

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

Weaviate ベクターストアをカスタマイズするには、Spring Boot 設定で以下のプロパティを使用できます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `spring.ai.vectorstore.weaviate.host` | Weaviate サーバーのホスト | localhost:8080 |
| `spring.ai.vectorstore.weaviate.scheme` | 接続スキーマ | http |
| `spring.ai.vectorstore.weaviate.api-key` | 認証用の API キー |  |
| `spring.ai.vectorstore.weaviate.object-class` | ドキュメントを保存するためのクラス名 | SpringAiWeaviate |
| `spring.ai.vectorstore.weaviate.content-field-name` | コンテンツのフィールド名 | content |
| `spring.ai.vectorstore.weaviate.meta-field-prefix` | メタデータのフィールドプレフィックス | meta_ |
| `spring.ai.vectorstore.weaviate.consistency-level` | 一貫性と速度の間の望ましいトレードオフ | ConsistentLevel.ONE |
| `spring.ai.vectorstore.weaviate.filter-field` | フィルターで使用できるメタデータフィールドを設定します。形式: spring.ai.vectorstore.weaviate.filter-field.&lt;field-name&gt;=&lt;field-type&gt; |  |

::: tip
オブジェクトクラス名は英大文字で始め、フィールド名は英小文字で始める必要があります。
[data-object-concepts](https://weaviate.io/developers/weaviate/concepts/data#data-object-concepts) を参照してください。
:::

## ネイティブクライアントへのアクセス {#_accessing_the_native_client}

Weaviate Vector Store の実装は、`getNativeClient()` メソッドを通じて基盤となるネイティブの Weaviate クライアント（`WeaviateClient`）へのアクセスを提供します:

```java
WeaviateVectorStore vectorStore = context.getBean(WeaviateVectorStore.class);
Optional<WeaviateClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    WeaviateClient client = nativeClient.get();
    // Use the native client for Weaviate-specific operations
}
```

ネイティブクライアントを使用すると、`VectorStore` インターフェースを介して公開されていない可能性がある、Weaviate 固有の機能や操作にアクセスできます。