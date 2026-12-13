# Qdrant

このセクションでは、ドキュメントの埋め込み（Embedding）を保存し、類似度検索を実行するための Qdrant `VectorStore` のセットアップ手順について説明します。

[Qdrant](https://www.qdrant.tech/) は、オープンソースの高性能なベクトル検索エンジン/データベースです。効率的な k-NN 検索操作のために HNSW（Hierarchical Navigable Small World）アルゴリズムを使用し、メタデータに基づくクエリに対する高度なフィルタリング機能を提供します。

## 前提条件 {#_prerequisites}

- Qdrant インスタンス: Qdrant ドキュメントの [インストール手順](https://qdrant.tech/documentation/guides/installation/) に従って、Qdrant インスタンスをセットアップします。
- 必要に応じて、`QdrantVectorStore` によって保存される埋め込みを生成するための [EmbeddingModel](../embeddings.md#available-implementations) の API キー。

::: info
適切な次元数と構成で Qdrant コレクションを事前に [作成](https://qdrant.tech/documentation/concepts/collections/#create-a-collection) しておくことをお勧めします。
コレクションが作成されていない場合、`QdrantVectorStore` は `Cosine` 類似度と設定された `dimensions`（設定されていない場合は構成された `EmbeddingModel` の次元数）を使用してコレクションの作成を試みます。
:::

## 自動構成 {#_auto_configuration}

::: info
Spring AI の自動構成およびスターターモジュールのアーティファクト名に重大な変更がありました。
詳細については、[アップグレードノート](https://docs.spring.io/spring-ai/reference/upgrade-notes.html) を参照してください。
:::

Spring AI は、Qdrant Vector Store 向けの Spring Boot 自動構成を提供します。
これを有効にするには、プロジェクトの Maven `pom.xml` ファイルに以下の依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-qdrant</artifactId>
</dependency>
```

または、Gradle の `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-qdrant'
}
```

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../getting-started.md#dependency-management) セクションを参照してください。
:::

デフォルト値や構成オプションの詳細については、ベクターストアの [構成パラメーター](#qdrant-vectorstore-properties) のリストを参照してください。

::: tip
ビルドファイルに Maven Central リポジトリやスナップショットリポジトリを追加するには、[アーティファクトリポジトリ](../../getting-started.md#artifact-repositories) セクションを参照してください。
:::

ベクターストアの実装は必要なスキーマを自動的に初期化できますが、ビルダーで `initializeSchema` ブール値を指定するか、`application.properties` ファイルで `…initialize-schema=true` を設定して明示的にオプトインする必要があります。

::: info
これは破壊的変更（breaking change）です！以前のバージョンの Spring AI では、このスキーマ初期化はデフォルトで実行されていました。
:::

さらに、構成済みの `EmbeddingModel` Bean が必要になります。詳細については、[EmbeddingModel](../embeddings.md#available-implementations) セクションを参照してください。

これで、アプリケーション内で `QdrantVectorStore` をベクターストアとして自動ワイヤリング（auto-wire）できるようになります。

```java
@Autowired VectorStore vectorStore;

// ...

List<Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// Qdrant にドキュメントを追加
vectorStore.add(documents);

// クエリに類似したドキュメントを取得
List<Document> results = vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 構成プロパティ {#qdrant-vectorstore-properties}

Qdrant に接続して `QdrantVectorStore` を使用するには、インスタンスへのアクセス詳細を指定する必要があります。
Spring Boot の `application.yml` を介してシンプルな構成を提供できます。

```yaml
spring:
  ai:
    vectorstore:
      qdrant:
        host: <qdrant host>
        port: <qdrant grpc port>
        api-key: <qdrant api key>
        collection-name: <collection name>
        content-field-name: <content field name>
        use-tls: false
        initialize-schema: true
```

`spring.ai.vectorstore.qdrant.*` で始まるプロパティは、`QdrantVectorStore` の構成に使用されます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `spring.ai.vectorstore.qdrant.host` | Qdrant サーバーのホスト | `localhost` |
| `spring.ai.vectorstore.qdrant.port` | Qdrant サーバーの gRPC ポート | `6334` |
| `spring.ai.vectorstore.qdrant.api-key` | 認証に使用する API キー | - |
| `spring.ai.vectorstore.qdrant.collection-name` | 使用するコレクション名 | `vector_store` |
| `spring.ai.vectorstore.qdrant.content-field-name` | Qdrant ペイロード内でドキュメントのコンテンツを格納するフィールド名。異なるフィールド名（例: "page_content"、"text"、"content"）を使用する既存のコレクションと統合する場合に役立ちます。 | `doc_content` |
| `spring.ai.vectorstore.qdrant.use-tls` | TLS（HTTPS）を使用するかどうか | `false` |
| `spring.ai.vectorstore.qdrant.initialize-schema` | スキーマを初期化するかどうか | `false` |
| `spring.ai.vectorstore.qdrant.dimensions` | コレクションのベクトルサイズ。`initialize-schema` によって作成されるコレクションのサイズを設定し、`upsert` がベクトルを検証する基準となるサイズです。設定されていない場合は、既存のコレクションから読み取られるか、`EmbeddingModel` から取得されます。 | - |

## Upsert のサポート {#_upsert_support}

`QdrantVectorStore` は `upsert(List<EmbeddedDocument>)` を実装しているため、ストア側で埋め込みを計算させる代わりに、別の場所で計算した埋め込みとともにドキュメントを書き込むことができます。
同じ ID を再度書き込むと既存の行が置き換えられるため、不変の ID を使用して再実行しても重複は作成されません。
詳細については、[ユーザー提供の埋め込みの書き込み](./vectordbs.md#writing-precomputed-embeddings) を参照してください。

## 手動構成 {#_manual_configuration}

Spring Boot の自動構成を使用する代わりに、Qdrant ベクターストアを手動で構成することもできます。そのためには、プロジェクトに `spring-ai-qdrant-store` を追加する必要があります。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-qdrant-store</artifactId>
</dependency>
```

または、Gradle の `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-qdrant-store'
}
```

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../getting-started.md#dependency-management) セクションを参照してください。
:::

Qdrant クライアント Bean を作成します。

```java
@Bean
public QdrantClient qdrantClient() {
    QdrantGrpcClient.Builder grpcClientBuilder =
        QdrantGrpcClient.newBuilder(
            "<QDRANT_HOSTNAME>",
            <QDRANT_GRPC_PORT>,
            <IS_TLS>);
    grpcClientBuilder.withApiKey("<QDRANT_API_KEY>");

    return new QdrantClient(grpcClientBuilder.build());
}
```

次に、ビルダーパターンを使用して `QdrantVectorStore` Bean を作成します。

```java
@Bean
public VectorStore vectorStore(QdrantClient qdrantClient, EmbeddingModel embeddingModel) {
    return QdrantVectorStore.builder(qdrantClient, embeddingModel)
        .collectionName("custom-collection")     // 任意: デフォルトは "vector_store"
        .contentFieldName("page_content")        // 任意: デフォルトは "doc_content"
        .initializeSchema(true)                  // 任意: デフォルトは false
        .batchingStrategy(new TokenCountBatchingStrategy()) // 任意: デフォルトは TokenCountBatchingStrategy
        .build();
}

// これは任意の EmbeddingModel 実装にできます
@Bean
public EmbeddingModel embeddingModel() {
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

## 既存のコレクションとの連携 {#_working_with_existing_collections}

Spring AI を既存の Qdrant コレクションと統合する場合、既に使用されているスキーマに合わせてコンテンツフィールド名を構成する必要がある場合があります。

デフォルトでは、`QdrantVectorStore` はドキュメントのコンテンツを `doc_content` という名前のフィールドに保存します。ただし、既存のコレクションでは `page_content`、`text`、`content`、またはその他のカスタム名などの異なる命名規則が使用されている場合があります。

### カスタムコンテンツフィールド名の使用 {#_using_custom_content_field_names}

既存のコレクションスキーマに合わせてコンテンツフィールド名を構成できます。

***プロパティを使用する場合:***

```yaml
spring:
  ai:
    vectorstore:
      qdrant:
        collection-name: my_existing_collection
        content-field-name: page_content  # 既存のスキーマに合わせる
```

***プログラムで指定する場合:***

```java
@Bean
public VectorStore vectorStore(QdrantClient qdrantClient, EmbeddingModel embeddingModel) {
    return QdrantVectorStore.builder(qdrantClient, embeddingModel)
        .collectionName("my_existing_collection")
        .contentFieldName("text")  // 既存のフィールド名を使用
        .initializeSchema(false)   // 既存のスキーマを再作成しない
        .build();
}
```

## メタデータフィルタリング {#_metadata_filtering}

Qdrant ストアでも、汎用的で移植性のある [メタデータフィルター](./vectordbs.md#metadata-filters) を活用できます。

例えば、テキスト表現言語を使用できます。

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
        b.in("author", "john", "jill"),
        b.eq("article_type", "blog")).build()).build());
```

::: info
これらの（移植可能な）フィルター式は、Qdrant 独自の [フィルター式](https://qdrant.tech/documentation/concepts/filtering/) に自動的に変換されます。
:::

## ネイティブクライアントへのアクセス {#_accessing_the_native_client}

Qdrant Vector Store の実装では、`getNativeClient()` メソッドを通じて基盤となるネイティブ Qdrant クライアント（`QdrantClient`）へのアクセスが提供されます。

```java
QdrantVectorStore vectorStore = context.getBean(QdrantVectorStore.class);
Optional<QdrantClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    QdrantClient client = nativeClient.get();
    // Qdrant 固有の操作にネイティブクライアントを使用
}
```

ネイティブクライアントを使用することで、`VectorStore` インターフェース経由では公開されていない可能性のある Qdrant 固有の機能や操作にアクセスできます。