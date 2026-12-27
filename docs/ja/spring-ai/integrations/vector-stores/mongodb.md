# MongoDB Atlas

このセクションでは、Spring AI で使用するベクターストアとして MongoDB Atlas をセットアップする手順について説明します。

## MongoDB Atlas とは？ {#_what_is_mongodb_atlas}

[MongoDB Atlas](https://www.mongodb.com/products/platform/atlas-database) は、AWS、Azure、GCP で利用可能な MongoDB のフルマネージドクラウドデータベースです。
Atlas は、MongoDB のドキュメントデータに対してネイティブのベクトル検索（Vector Search）およびフルテキスト検索をサポートしています。

[MongoDB Atlas Vector Search](https://www.mongodb.com/products/platform/atlas-vector-search) を使用すると、MongoDB ドキュメント内に埋め込み（embeddings）を保存し、ベクトル検索インデックスを作成して、近似最近傍アルゴリズム（Hierarchical Navigable Small Worlds: HNSW）による KNN 検索を実行できます。
MongoDB のアグリゲーションステージで `$vectorSearch` アグリゲーション演算子を使用して、ベクトル埋め込みに対する検索を実行できます。

## 前提条件 {#_prerequisites}

- MongoDB バージョン 6.0.11、7.0.2、またはそれ以降を実行している Atlas クラスター。
  MongoDB Atlas の使用を開始するには、[こちら](https://www.mongodb.com/docs/atlas/getting-started/)の手順に従ってください。ご使用の IP アドレスが Atlas プロジェクトの[アクセスリスト](https://www.mongodb.com/docs/atlas/security/ip-access-list/#std-label-access-list)に含まれていることを確認してください。
- ベクトル検索が有効になっている稼働中の MongoDB Atlas インスタンス
- ベクトル検索インデックスが構成されたコレクション
- id（文字列）、content（文字列）、metadata（ドキュメント）、embedding（ベクトル）フィールドを持つコレクションスキーマ
- インデックスおよびコレクションの操作に対する適切なアクセス権限

## 自動構成 {#_auto_configuration}

Spring AI は、MongoDB Atlas Vector Store 向けの Spring Boot 自動構成を提供します。
これを有効にするには、プロジェクトの Maven `pom.xml` ファイルに次の依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-mongodb-atlas</artifactId>
</dependency>
```

または、Gradle の `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-mongodb-atlas'
}
```

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../get-started/project-setup.md#dependency-management)セクションを参照してください。
:::

::: tip
ビルドファイルに Maven Central リポジトリや Snapshot リポジトリを追加するには、[アーティファクトリポジトリ](../../get-started/project-setup.md#artifact-repositories)セクションを参照してください。
:::

ベクターストアの実装は必要なスキーマを自動で初期化できますが、`application.properties` ファイルで `spring.ai.vectorstore.mongodb.initialize-schema=true` を設定して明示的にオプトインする必要があります。
あるいは、初期化をオプトアウトし、MongoDB Atlas UI、Atlas Administration API、または Atlas CLI を使用して手動でインデックスを作成することもできます。これは、インデックスに高度なマッピングや追加の構成が必要な場合に役立ちます。

::: info
スキーマの初期化はオプトイン方式です。
`initialize-schema` プロパティと `initializeSchema` ビルダーオプションのデフォルト値は、いずれも `false` です。
:::

デフォルト値および構成オプションについては、ベクターストアの[構成プロパティ](#mongodbvector-properties)のリストを参照してください。

さらに、構成済みの `EmbeddingModel` Bean が必要になります。
詳細については、[EmbeddingModel](../../models/embeddings.md#available-implementations) セクションを参照してください。

これで、アプリケーション内で `MongoDBAtlasVectorStore` をベクターストアとして自動注入（auto-wire）できるようになります。

```java
@Autowired VectorStore vectorStore;

// ...

List<Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// ドキュメントを MongoDB Atlas に追加
vectorStore.add(documents);

// クエリに類似したドキュメントを取得
List<Document> results = vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 構成プロパティ {#mongodbvector-properties}

MongoDB Atlas に接続して `MongoDBAtlasVectorStore` を使用するには、インスタンスのアクセス詳細を指定する必要があります。
Spring Boot の `application.yml` を介してシンプルな構成を提供できます。

```yaml
spring:
  data:
    mongodb:
      uri: <mongodb atlas connection string>
      database: <database name>
  ai:
    vectorstore:
      mongodb:
        initialize-schema: true
        collection-name: custom_vector_store
        index-name: custom_vector_index
        path-name: custom_embedding
        metadata-fields-to-filter: author,year
```

`spring.ai.vectorstore.mongodb.*` で始まるプロパティは、`MongoDBAtlasVectorStore` の構成に使用されます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `spring.ai.vectorstore.mongodb.initialize-schema` | 必要なスキーマを初期化するかどうか | `false` |
| `spring.ai.vectorstore.mongodb.collection-name` | ベクトルを格納するコレクション名 | `vector_store` |
| `spring.ai.vectorstore.mongodb.index-name` | ベクトル検索インデックス名 | `vector_index` |
| `spring.ai.vectorstore.mongodb.path-name` | ベクトルが格納されるパス | `embedding` |
| `spring.ai.vectorstore.mongodb.metadata-fields-to-filter` | フィルタリングに使用できるメタデータフィールドのカンマ区切りリスト | 空のリスト |

## 手動構成 {#_manual_configuration}

Spring Boot の自動構成を使用する代わりに、MongoDB Atlas ベクターストアを手動で構成することもできます。
そのためには、プロジェクトに `spring-ai-mongodb-atlas-store` を追加する必要があります。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-mongodb-atlas-store</artifactId>
</dependency>
```

または、Gradle の `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-mongodb-atlas-store'
}
```

`MongoTemplate` Bean を作成します。

```java
@Bean
public MongoTemplate mongoTemplate() {
    return new MongoTemplate(MongoClients.create("<mongodb atlas connection string>"), "<database name>");
}
```

次に、ビルダーパターンを使用して `MongoDBAtlasVectorStore` Bean を作成します。

```java
@Bean
public VectorStore vectorStore(MongoTemplate mongoTemplate, EmbeddingModel embeddingModel) {
    return MongoDBAtlasVectorStore.builder(mongoTemplate, embeddingModel)
        .collectionName("custom_vector_store")           // オプション: デフォルトは "vector_store"
        .vectorIndexName("custom_vector_index")          // オプション: デフォルトは "vector_index"
        .pathName("custom_embedding")                    // オプション: デフォルトは "embedding"
        .numCandidates(500)                             // オプション: デフォルトは 200
        .metadataFieldsToFilter(List.of("author", "year")) // オプション: デフォルトは空のリスト
        .initializeSchema(true)                         // オプション: デフォルトは false
        .batchingStrategy(new TokenCountBatchingStrategy()) // オプション: デフォルトは TokenCountBatchingStrategy
        .build();
}

// これは任意の EmbeddingModel 実装でかまいません
@Bean
public EmbeddingModel embeddingModel() {
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

## Upsert のサポート {#_upsert_support}

`MongoDBAtlasVectorStore` は `upsert(List<EmbeddedDocument>)` を実装しているため、ストア側でドキュメントを埋め込み処理させる代わりに、他所で計算した埋め込みとともにドキュメントを書き込むことができます。
同じ ID を再度書き込むとドキュメント全体が置換されるため、コンテンツ、メタデータ、埋め込みが置き換えられ、省略されたメタデータのキーは削除されます。
ベクトルのサイズは検索インデックスのベクトルフィールドから読み取られるため、埋め込みモデルは呼び出されません。
Atlas は誤ったサイズのベクトルでもエラーを出さずに保存しますが、検索インデックスではスキップされるため、そのドキュメントは検索で見つからなくなります。
このため、ストアは書き込みを行う前にすべての埋め込みのサイズをチェックし、インデックスが読み取れずサイズが不明な間は書き込みを一切拒否します。
一度サイズが判明すれば保持されるため、その後インデックスの読み取りに失敗しても書き込みが停止することはありません。
Atlas は書き込みの直後に検索インデックスを更新するため、検索結果にドキュメントが表示されるまでに少し時間がかかる場合があります。
詳細については、[ユーザー指定の埋め込みの書き込み](../../rag/vector-store/index.md#writing-precomputed-embeddings)を参照してください。

デフォルトでは、各ドキュメントは個別に保存されます。
大規模なバッチに対するデータベースリクエストの数を減らすには、ビルダーで `bulkUpsertBatchSize` を設定します。これにより、最大その件数までの順序付き一括置換（ordered bulk replacements）が書き込まれます。
ドキュメントは指定された順序で書き込まれるため、ID が重複している場合は最後のエンティティが優先され、書き込みが失敗した場合はそれより前のドキュメントは保持され、それ以降のドキュメントはスキップされます。
キーの重複などの個別の書き込みエラーは、`DuplicateKeyException` ではなく `BulkOperationException` として報告されます。
一括書き込みでは `MongoTemplate` のライトコンサーン（write concern）が使用されますが、カスタムの `WriteConcernResolver` は経由しないため、これを利用している場合はこのオプションを設定しないままにしてください。

## メタデータフィルタリング {#_metadata_filtering}

MongoDB Atlas でも、汎用的でポータブルな[メタデータフィルター](../../rag/vector-store/filters.md)を利用できます。

例えば、テキスト式言語を使用できます。

```java
vectorStore.similaritySearch(SearchRequest.builder()
        .query("The World")
        .topK(5)
        .similarityThreshold(0.7)
        .filterExpression("author in ['john', 'jill'] && article_type == 'blog'").build());
```

または、`Filter.Expression` DSL を使用してプログラムで記述することもできます。

```java
FilterExpressionBuilder b = new FilterExpressionBuilder();

vectorStore.similaritySearch(SearchRequest.builder()
        .query("The World")
        .topK(5)
        .similarityThreshold(0.7)
        .filterExpression(b.and(
                b.in("author", "john", "jill"),
                b.eq("article_type", "blog")).build()).build());
```

::: info
これらの（ポータブルな）フィルター式は、MongoDB Atlas 固有のフィルター式へと自動的に変換されます。
:::

例えば、このポータブルなフィルター式は:

```sql
author in ['john', 'jill'] && article_type == 'blog'
```

MongoDB Atlas 独自のフィルター形式に変換されます:

```text
{$and:[{"metadata.author":{$in:["john","jill"]}},{"metadata.article_type":{$eq:"blog"}}]}
```

## チュートリアルとコード例 {#_tutorials_and_code_examples}

Spring AI と MongoDB の使用を開始するには:

- [Spring AI 統合のスタートガイド](https://www.mongodb.com/docs/atlas/atlas-vector-search/ai-integrations/spring-ai/#std-label-spring-ai)を参照してください。
- MongoDB Vector Search を使用した Spring AI のチュートリアルについては、MongoDB ドキュメントの [Get Started with the Spring AI Integration](https://www.mongodb.com/docs/atlas/ai-integrations/spring-ai/) を参照してください。

## ネイティブクライアントへのアクセス {#_accessing_the_native_client}

MongoDB Atlas Vector Store の実装では、`getNativeClient()` メソッドを通じて基盤となる `MongoTemplate` へのアクセスを提供します。

```java
MongoDBAtlasVectorStore vectorStore = context.getBean(MongoDBAtlasVectorStore.class);
Optional<MongoTemplate> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    MongoTemplate mongoTemplate = nativeClient.get();
    // MongoDB 固有の操作にネイティブクライアントを使用
}
```

ネイティブクライアントを使用することで、`VectorStore` インターフェース経由では公開されていない MongoDB 固有の機能や操作にアクセスできます。