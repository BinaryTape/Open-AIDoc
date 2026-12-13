# Typesense

本セクションでは、ドキュメントの埋め込み（Embedding）を保存し、類似度検索を実行するための `TypesenseVectorStore` のセットアップ手順について説明します。

[Typesense](https://typesense.org) は、直感的な開発者エクスペリエンスを提供しながら、50ミリ秒未満の瞬時検索に最適化されたオープンソースのタイポ（誤字）耐性検索エンジンです。通常の検索データとともに高次元ベクトルを保存・クエリできるベクトル検索機能を提供します。

## 前提条件 {#_prerequisites}

- 稼働中の Typesense インスタンス。以下のオプションが利用可能です:

  - [Typesense Cloud](https://typesense.org/docs/guide/install-typesense.html)（推奨）
  - [Docker](https://hub.docker.com/r/typesense/typesense/) イメージ *typesense/typesense:latest*

- 必要に応じて、`TypesenseVectorStore` に保存する埋め込みを生成するための [EmbeddingModel](../embeddings.md#available-implementations) の API キー。

## 自動構成 {#_auto_configuration}

::: info
Spring AI の自動構成およびスターターモジュールのアーティファクト名に大幅な変更がありました。
詳細については、[アップグレードノート](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)を参照してください。
:::

Spring AI は Typesense Vector Store 向けの Spring Boot 自動構成を提供します。
有効にするには、プロジェクトの Maven `pom.xml` ファイルに以下の依存関係を追加します:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-typesense</artifactId>
</dependency>
```

または、Gradle の `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-typesense'
}
```

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../getting-started.md#dependency-management)セクションを参照してください。
:::

デフォルト値や設定オプションについては、ベクターストアの[構成プロパティ](#_configuration_properties)一覧を確認してください。

::: tip
ビルドファイルに Maven Central リポジトリや Snapshot リポジトリを追加するには、[アーティファクトリポジトリ](../../getting-started.md#artifact-repositories)セクションを参照してください。
:::

ベクターストアの実装は必要なスキーマを自動的に初期化できますが、`application.properties` ファイルで `…initialize-schema=true` を設定して明示的にオプトインする必要があります。

さらに、構成済みの `EmbeddingModel` Bean が必要になります。詳細については、[EmbeddingModel](../embeddings.md#available-implementations) セクションを参照してください。

これで、アプリケーション内で `TypesenseVectorStore` をベクターストアとして自動注入（Auto-wire）できます:

```java
@Autowired VectorStore vectorStore;

// ...

List<Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// Typesense にドキュメントを追加
vectorStore.add(documents);

// クエリに類似したドキュメントを取得
List<Document> results = vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 構成プロパティ {#_configuration_properties}

Typesense に接続して `TypesenseVectorStore` を使用するには、インスタンスのアクセス詳細情報を指定する必要があります。
Spring Boot の `application.yml` を使用したシンプルな設定例は以下のとおりです:

```yaml
spring:
  ai:
    vectorstore:
      typesense:
        initialize-schema: true
        collection-name: vector_store
        embedding-dimension: 1536
        client:
          protocol: http
          host: localhost
          port: 8108
          api-key: xyz
```

`spring.ai.vectorstore.typesense.*` で始まるプロパティは、`TypesenseVectorStore` を構成するために使用されます:

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `spring.ai.vectorstore.typesense.initialize-schema` | 必要なスキーマを初期化するかどうか | `false` |
| `spring.ai.vectorstore.typesense.collection-name` | ベクトルを保存するコレクションの名前 | `vector_store` |
| `spring.ai.vectorstore.typesense.embedding-dimension` | ベクトルの次元数。未設定の場合、コレクションスキーマから読み取られるか、新しいコレクションの場合は埋め込みモデルから読み取られます。埋め込みモデルがサイズを報告できない場合、新しいコレクションのサイズは `1536` になります。 | - |
| `spring.ai.vectorstore.typesense.client.protocol` | HTTP プロトコル | `http` |
| `spring.ai.vectorstore.typesense.client.host` | ホスト名 | `localhost` |
| `spring.ai.vectorstore.typesense.client.port` | ポート番号 | `8108` |
| `spring.ai.vectorstore.typesense.client.api-key` | API キー | `xyz` |

## 手動構成 {#_manual_configuration}

Spring Boot の自動構成を使用する代わりに、Typesense ベクターストアを手動で構成することもできます。そのためには、プロジェクトに `spring-ai-typesense-store` を追加する必要があります:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-typesense-store</artifactId>
</dependency>
```

または、Gradle の `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-typesense-store'
}
```

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../getting-started.md#dependency-management)セクションを参照してください。
:::

Typesense の `Client` Bean を作成します:

```java
@Bean
public Client typesenseClient() {
    List<Node> nodes = new ArrayList<>();
    nodes.add(new Node("http", "localhost", "8108"));
    Configuration configuration = new Configuration(nodes, Duration.ofSeconds(5), "xyz");
    return new Client(configuration);
}
```

次に、ビルダーパターンを使用して `TypesenseVectorStore` Bean を作成します:

```java
@Bean
public VectorStore vectorStore(Client client, EmbeddingModel embeddingModel) {
    return TypesenseVectorStore.builder(client, embeddingModel)
        .collectionName("custom_vectors")     // 任意: デフォルトは "vector_store"
        .embeddingDimension(1536)            // 任意: デフォルトはスキーマまたはモデルのサイズ
        .initializeSchema(true)              // 任意: デフォルトは false
        .batchingStrategy(new TokenCountBatchingStrategy()) // 任意: デフォルトは TokenCountBatchingStrategy
        .build();
}

// 任意の EmbeddingModel 実装を使用可能
@Bean
public EmbeddingModel embeddingModel() {
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

## Upsert サポート {#_upsert_support}

`TypesenseVectorStore` は `upsert(List<EmbeddedDocument>)` を実装しているため、ストアに埋め込みを生成させる代わりに、別の場所で計算した埋め込みとともにドキュメントを書き込むことができます。
同じ ID を再度書き込むとドキュメント全体が置き換えられるため、コンテンツ、メタデータ、埋め込みが置き換えられ、省略されたメタデータのキーは削除されます。
ベクトルのサイズは、設定された `embeddingDimension` から取得されるか、コレクションスキーマ内の埋め込みフィールドの `num_dim` から読み取られるため、埋め込みモデルは呼び出されません。
Typesense はバッチを1ドキュメントずつ書き込むため、1つのドキュメントが拒否されても、他のドキュメントの書き込みは停止しません。
ストアがベクトルサイズを把握している場合は、書き込みを行う前にバッチ全体をチェックします。それ以外の場合、拒否されたドキュメントがあると他のドキュメントが書き込まれた後に upsert が失敗します。
Typesense クライアントは、例えば `java.time.Instant` のメタデータ値を持つドキュメントのように JSON にシリアライズできないドキュメントを除外し、その後他のドキュメントが書き込まれた後に upsert が失敗します。
詳細については、[ユーザー提供の埋め込みの書き込み](./vectordbs.md#writing-precomputed-embeddings)を参照してください。

## メタデータフィルタリング {#_metadata_filtering}

Typesense ストアでも、汎用的なポータブル[メタデータフィルター](./vectordbs.md#metadata-filters)を利用できます。

例えば、テキスト表現言語を使用できます:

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
これらの（ポータブルな）フィルター式は、[Typesense 検索フィルター](https://typesense.org/docs/0.24.0/api/search.html#filter-parameters)に自動的に変換されます。
:::

例えば、以下のポータブルフィルター式は:

```sql
country in ['UK', 'NL'] && year >= 2020
```

Typesense 独自のフィルター形式に変換されます:

```text
country: ['UK', 'NL'] && year: >=2020
```

::: info
期待した順序でドキュメントが取得できない場合や、検索結果が想定通りでない場合は、使用している埋め込みモデルを確認してください。

埋め込みモデルは検索結果に大きな影響を与える可能性があります（例: データがスペイン語の場合は、スペイン語用または多言語対応の埋め込みモデルを使用していることを確認してください）。
:::

## ネイティブクライアントへのアクセス {#_accessing_the_native_client}

Typesense Vector Store の実装では、`getNativeClient()` メソッドを通じて基盤となるネイティブ Typesense クライアント（`Client`）へのアクセスが提供されます:

```java
TypesenseVectorStore vectorStore = context.getBean(TypesenseVectorStore.class);
Optional<Client> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    Client client = nativeClient.get();
    // Typesense 固有の操作にはネイティブクライアントを使用
}
```

ネイティブクライアントを使用すると、`VectorStore` インターフェースでは公開されていない可能性のある Typesense 固有の機能や操作にアクセスできます。