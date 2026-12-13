# MongoDB Atlas

このセクションでは、Spring AIで使用するベクターストアとしてMongoDB Atlasをセットアップする手順を説明します。

## MongoDB Atlasとは？ {#_what_is_mongodb_atlas}

[MongoDB Atlas](https://www.mongodb.com/products/platform/atlas-database)は、AWS、Azure、GCPで利用可能なMongoDBのフルマネージドクラウドデータベースです。
Atlasは、MongoDBドキュメントデータに対するネイティブのベクトル検索（Vector Search）および全文検索（Full text search）をサポートしています。

[MongoDB Atlas Vector Search](https://www.mongodb.com/products/platform/atlas-vector-search)を使用すると、埋め込み（embeddings）をMongoDBドキュメントに保存し、ベクトル検索インデックスを作成して、近似最近傍アルゴリズム（HNSW: Hierarchical Navigable Small Worlds）によるKNN検索を実行できます。
MongoDBのアグリゲーションステージで`$vectorSearch`アグリゲーションオペレーターを使用することで、ベクトル埋め込みに対する検索を実行できます。

## 前提条件 {#_prerequisites}

- MongoDBバージョン6.0.11、7.0.2、またはそれ以降を実行しているAtlasクラスター。MongoDB Atlasの使用を開始するには、[こちら](https://www.mongodb.com/docs/atlas/getting-started/)の手順に従ってください。ご使用のIPアドレスがAtlasプロジェクトの[アクセスリスト](https://www.mongodb.com/docs/atlas/security/ip-access-list/#std-label-access-list)に含まれていることを確認してください。
- Vector Searchが有効になっている、稼働中のMongoDB Atlasインスタンス
- ベクトル検索インデックスが構成されたコレクション
- id (string)、content (string)、metadata (document)、およびembedding (vector) フィールドを持つコレクションスキーマ
- インデックスおよびコレクションの操作に対する適切なアクセス権限

## 自動構成 {#_auto_configuration}

::: info
Spring AIの自動構成（auto-configuration）およびスターターモジュールのアーティファクト名に大幅な変更がありました。
詳細については、[アップグレードノート](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)を参照してください。
:::

Spring AIは、MongoDB Atlas Vector Store向けのSpring Boot自動構成を提供します。
これを有効にするには、プロジェクトのMaven `pom.xml`ファイルに次の依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-mongodb-atlas</artifactId>
</dependency>
```

または、Gradleの`build.gradle`ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-mongodb-atlas'
}
```

::: tip
ビルドファイルにSpring AI BOMを追加する方法については、[依存関係の管理](../../getting-started.md#dependency-management)セクションを参照してください。
:::

::: tip
ビルドファイルにMaven CentralやSnapshotリポジトリを追加する方法については、[アーティファクトリポジトリ](../../getting-started.md#artifact-repositories)セクションを参照してください。
:::

ベクターストアの実装は必要なスキーマを自動的に初期化できますが、`application.properties`ファイルで`spring.ai.vectorstore.mongodb.initialize-schema=true`を設定してオプトイン（明示的に有効化）する必要があります。
あるいは、初期化をオプトアウトして、MongoDB Atlas UI、Atlas Administration API、またはAtlas CLIを使用して手動でインデックスを作成することもできます。これは、インデックスに高度なマッピングや追加の構成が必要な場合に役立ちます。

::: info
これは破壊的変更（breaking change）です！以前のバージョンのSpring AIでは、このスキーマ初期化がデフォルトで実行されていました。
:::

デフォルト値や構成オプションについては、ベクターストアの[構成プロパティ](#mongodbvector-properties)のリストを参照してください。

さらに、構成済みの`EmbeddingModel` Beanが必要になります。詳細については、[EmbeddingModel](../embeddings.md#available-implementations)セクションを参照してください。

これで、アプリケーション内で`MongoDBAtlasVectorStore`をベクターストアとして自動注入（auto-wire）できるようになります。

```java
@Autowired VectorStore vectorStore;

// ...

List<Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// ドキュメントをMongoDB Atlasに追加
vectorStore.add(documents);

// クエリに類似したドキュメントを取得
List<Document> results = vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 構成プロパティ {#mongodbvector-properties}

MongoDB Atlasに接続して`MongoDBAtlasVectorStore`を使用するには、インスタンスのアクセス詳細を指定する必要があります。
Spring Bootの`application.yml`を使用して、シンプルな構成を指定できます。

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

`spring.ai.vectorstore.mongodb.*`で始まるプロパティは、`MongoDBAtlasVectorStore`の構成に使用されます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `spring.ai.vectorstore.mongodb.initialize-schema` | 必要なスキーマを初期化するかどうか | `false` |
| `spring.ai.vectorstore.mongodb.collection-name` | ベクトルを保存するコレクションの名前 | `vector_store` |
| `spring.ai.vectorstore.mongodb.index-name` | ベクトル検索インデックスの名前 | `vector_index` |
| `spring.ai.vectorstore.mongodb.path-name` | ベクトルが保存されるパス | `embedding` |
| `spring.ai.vectorstore.mongodb.metadata-fields-to-filter` | フィルタリングに使用できるメタデータフィールドのカンマ区切りリスト | 空のリスト |

## 手動構成 {#_manual_configuration}

Spring Bootの自動構成を使用する代わりに、MongoDB Atlasベクターストアを手動で構成することもできます。そのためには、プロジェクトに`spring-ai-mongodb-atlas-store`を追加する必要があります。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-mongodb-atlas-store</artifactId>
</dependency>
```

または、Gradleの`build.gradle`ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-mongodb-atlas-store'
}
```

`MongoTemplate` Beanを作成します。

```java
@Bean
public MongoTemplate mongoTemplate() {
    return new MongoTemplate(MongoClients.create("<mongodb atlas connection string>"), "<database name>");
}
```

次に、ビルダーパターンを使用して`MongoDBAtlasVectorStore` Beanを作成します。

```java
@Bean
public VectorStore vectorStore(MongoTemplate mongoTemplate, EmbeddingModel embeddingModel) {
    return MongoDBAtlasVectorStore.builder(mongoTemplate, embeddingModel)
        .collectionName("custom_vector_store")           // 任意: デフォルトは "vector_store"
        .vectorIndexName("custom_vector_index")          // 任意: デフォルトは "vector_index"
        .pathName("custom_embedding")                    // 任意: デフォルトは "embedding"
        .numCandidates(500)                             // 任意: デフォルトは 200
        .metadataFieldsToFilter(List.of("author", "year")) // 任意: デフォルトは空のリスト
        .initializeSchema(true)                         // 任意: デフォルトは false
        .batchingStrategy(new TokenCountBatchingStrategy()) // 任意: デフォルトは TokenCountBatchingStrategy
        .build();
}

// これは任意のEmbeddingModel実装にすることができます
@Bean
public EmbeddingModel embeddingModel() {
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

## アップサートのサポート {#_upsert_support}

`MongoDBAtlasVectorStore`は`upsert(List<EmbeddedDocument>)`を実装しているため、ストア側で埋め込みを生成させる代わりに、別の場所で計算した埋め込みとともにドキュメントを書き込むことができます。
同じidを再度書き込むとドキュメント全体が置き換えられるため、コンテンツ、メタデータ、および埋め込みが置換され、除外したメタデータキーは削除されます。
ベクトルサイズは検索インデックスのベクトルフィールドから読み取られるため、埋め込みモデルは呼び出されません。
Atlasは誤ったサイズのベクトルでもエラーを出さずに保存しますが、検索インデックスではそれがスキップされるため、そのドキュメントは検索で見つからなくなります。
この理由から、ストアは書き込みを行う前にすべての埋め込みのサイズをチェックし、インデックスが読み取れずサイズが不明な間は書き込みを完全に拒否します。
サイズが一度判明すれば保持されるため、その後にインデックスの読み取りに失敗しても書き込みが停止することはありません。
Atlasは書き込み直後に検索インデックスを更新するため、ドキュメントが検索結果に反映されるまでに少し時間がかかる場合があります。
詳細については、[ユーザー提供の埋め込みの書き込み](./vectordbs.md#writing-precomputed-embeddings)を参照してください。

デフォルトでは、各ドキュメントは個別に保存されます。
大規模なバッチでデータベースへのリクエスト数を減らすには、ビルダーで`bulkUpsertBatchSize`を設定します。これにより、最大でその件数までのドキュメントが順序付き一括置換（ordered bulk replacement）として書き込まれます。
ドキュメントは指定された順序で書き込まれるため、idが重複している場合は最後のエントリが優先され、書き込みが失敗した場合はそれより前のドキュメントは保持され、それ以降のドキュメントはスキップされます。
この場合、重複キーなどの個別の書き込みエラーは`DuplicateKeyException`ではなく`BulkOperationException`として報告されます。
一括書き込み（bulk write）では`MongoTemplate`のWrite Concernが使用されますが、カスタムの`WriteConcernResolver`は経由しないため、これらに依存している場合はこのオプションを未設定のままにしてください。

## メタデータフィルタリング {#_metadata_filtering}

MongoDB Atlasでも、汎用的でポータブルな[メタデータフィルター](./vectordbs.md#metadata-filters)を活用できます。

たとえば、テキスト表現言語を使用できます。

```java
vectorStore.similaritySearch(SearchRequest.builder()
        .query("The World")
        .topK(5)
        .similarityThreshold(0.7)
        .filterExpression("author in ['john', 'jill'] && article_type == 'blog'").build());
```

または、`Filter.Expression` DSLを使用してプログラムから構築することもできます。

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
これらの（ポータブルな）フィルター式は、MongoDB Atlas独自のフィルター式に自動的に変換されます。
:::

たとえば、このポータブルなフィルター式は、

```sql
author in ['john', 'jill'] && article_type == 'blog'
```

次のようにMongoDB Atlas独自のフィルター形式に変換されます。

```json
{
  "$and": [
    {
      "$or": [
        { "metadata.author": "john" },
        { "metadata.author": "jill" }
      ]
    },
    {
      "metadata.article_type": "blog"
    }
  ]
}
```

## チュートリアルとコード例 {#_tutorials_and_code_examples}

Spring AIとMongoDBの利用を始めるには:

- [Spring AI統合のスタートガイド](https://www.mongodb.com/docs/atlas/atlas-vector-search/ai-integrations/spring-ai/#std-label-spring-ai)を参照してください。
- Spring AIとMongoDBを使用した検索拡張生成（RAG: Retrieval Augmented Generation）を実演する包括的なコード例については、この[詳細なチュートリアル](https://www.mongodb.com/developer/languages/java/retrieval-augmented-generation-spring-ai/)を参照してください。

## ネイティブクライアントへのアクセス {#_accessing_the_native_client}

MongoDB Atlas Vector Storeの実装では、`getNativeClient()`メソッドを通じて基盤となるネイティブのMongoDBクライアント（`MongoClient`）へのアクセスが提供されます。

```java
MongoDBAtlasVectorStore vectorStore = context.getBean(MongoDBAtlasVectorStore.class);
Optional<MongoClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    MongoClient client = nativeClient.get();
    // MongoDB固有の操作にネイティブクライアントを使用
}
```

ネイティブクライアントを使用することで、`VectorStore`インターフェースを介して公開されていない可能性があるMongoDB固有の機能や操作にアクセスできます。