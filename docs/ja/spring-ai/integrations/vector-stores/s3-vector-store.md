# S3 Vector Store

このセクションでは、ドキュメントの埋め込み（embedding）を保存し、類似度検索を実行するための `S3VectorStore` のセットアップ手順を説明します。

[AWS S3 Vector Store](https://aws.amazon.com/s3/features/vectors/) は、大規模なベクトルの保存およびクエリをサポートするサーバーレスオブジェクトストレージです。

[S3 Vector Store API](https://docs.aws.amazon.com/AmazonS3/latest/userguide/s3-vectors.html) は AWS S3 バケットのコア機能を拡張し、S3 をベクトルデータベースとして使用できるようにします:

- ベクトルバケット内のベクトルインデックスにベクトルとそのメタデータを保存
- キーによるベクトルの取得と削除
- メタデータフィルターを使用した類似度検索の実行

## 前提条件 {#_prerequisites}

1. S3 Vector Store バケット

   - [S3 ベクトルバケットの作成方法](https://docs.aws.amazon.com/AmazonS3/latest/userguide/s3-vectors-buckets-create.html)

2. ドキュメントの埋め込みを計算するための `EmbeddingModel` インスタンス。
   いくつかのオプションが利用可能です:

   - 必要に応じて、`S3VectorStore` で保存される埋め込みを生成するための [EmbeddingModel](../../models/embeddings.md#available-implementations) 用の API キー。

## 自動設定 {#_auto_configuration}

Spring AI は S3 Vector Store 用の Spring Boot 自動設定を提供します。
これを有効にするには、プロジェクトの Maven `pom.xml` ファイルに以下の依存関係を追加します:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-s3</artifactId>
</dependency>
```

または、Gradle の `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-s3'
}
```

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理 (Dependency Management)](../../get-started/project-setup.md#dependency-management) セクションを参照してください。
:::

::: tip
Maven Central リポジトリやスナップショットリポジトリをビルドファイルに追加するには、[アーティファクトリポジトリ (Artifact Repositories)](../../get-started/project-setup.md#artifact-repositories) セクションを参照してください。
:::

デフォルト値と設定オプションについては、ベクトルストアの[設定パラメーター](#s3-properties)の一覧を参照してください。

さらに、設定済みの `EmbeddingModel` Bean が必要です。
詳細については、[EmbeddingModel](../../models/embeddings.md#available-implementations) セクションを参照してください。

これで、アプリケーション内で `S3VectorStore` をベクトルストアとして自動注入（auto-wire）できるようになります。

```java
@Autowired VectorStore vectorStore;

// ...

List <Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// S3 Vector Store バケットにドキュメントを追加
vectorStore.add(documents);

// クエリに類似したドキュメントを取得
List<Document> results = this.vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 設定プロパティ {#s3-properties}

AWS S3 Vector Store に接続して `S3VectorStore` を使用するには、正しい認証情報（Credentials）とリージョン（Region）を設定した `S3VectorsClient` の `Bean` を作成する必要があります。

`spring.ai.vectorstore.s3.*` で始まるプロパティは、`S3VectorStore` の設定に使用されます:

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `spring.ai.vectorstore.s3.index-name` | ベクトルを保存するインデックスの名前（必須） | - |
| `spring.ai.vectorstore.s3.vector-bucket-name` | インデックスが配置されているベクトルバケットの名前（必須） | - |

## メタデータフィルタリング {#_metadata_filtering}

S3 Vector Store でも、汎用的でポータブルな[メタデータフィルター](../../rag/vector-store/filters.md)を利用できます。

たとえば、テキスト表現言語を使用できます:

```java
vectorStore.similaritySearch(SearchRequest.builder()
        .query("The World")
        .topK(TOP_K)
        .similarityThreshold(SIMILARITY_THRESHOLD)
        .filterExpression("country in ['UK', 'NL'] && year >= 2020").build());
```

または、`Filter.Expression` DSL を使用してプログラムで記述できます:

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
これらの（ポータブルな）フィルター式は、[AWS SDK Java V2 の Filter Document オブジェクト](https://sdk.amazonaws.com/java/api/latest/software/amazon/awssdk/core/document/Document.html)に自動的に変換されます。
:::

たとえば、以下のポータブルフィルター式は:

```sql
country in ['UK', 'NL'] && year >= 2020
```

次のような S3 Vector Store フィルター形式に変換されます:

```json
{"$and": [{"country": {"$in": ["UK", "NL"]}}, {"year": {"$gte": 2020}}]}
```

### フィルターに基づく削除 {#_filter_based_deletion}

フィルター式によってドキュメントを削除することもできます:

```java
vectorStore.delete("country in ['UK', 'NL'] && year >= 2020");
```

またはプログラムで記述します:

```java
FilterExpressionBuilder b = new FilterExpressionBuilder();

vectorStore.delete(b.and(
        b.in("country", "UK", "NL"),
        b.gte("year", 2020)).build());
```

::: info
S3 Vectors は、サーバー側のフィルター削除 API を提供していません。
フィルターに基づく削除では、インデックス内のすべてのベクトルを一覧表示し（ページネーション、1ページあたり500件）、ローカルでフィルター式を評価します。
大規模なインデックスの場合、この操作にかかる時間は保存されているベクトルの総数に比例します。
:::

## 手動設定 {#_manual_configuration}

Spring Boot の自動設定を使用する代わりに、S3 Vector Store を手動で設定することもできます。
その場合は、プロジェクトに `spring-ai-s3-vector-store` を追加する必要があります:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-s3-vector-store</artifactId>
</dependency>
```

または、Gradle の `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-s3-vector-store'
}
```

その後、ビルダーパターンを使用して `S3VectorStore` Bean を作成します:

```java
@Bean
VectorStore s3VectorStore(S3VectorsClient s3VectorsClient, EmbeddingModel embeddingModel) {
    S3VectorStore.Builder builder = new S3VectorStore.Builder(s3VectorsClient, embeddingModel); // 必須
    builder.indexName(properties.getIndexName()) // 必須（indexName の指定が必要）
            .vectorBucketName(properties.getVectorBucketName()) // 必須（vectorBucketName の指定が必要）
            .filterExpressionConverter(yourConverter);  // 任意（デフォルトの filterConverter を上書きする場合）
    return builder.build();
	}

// 任意の EmbeddingModel 実装を使用可能
@Bean
public EmbeddingModel embeddingModel() {
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

## ネイティブクライアントへのアクセス {#_accessing_the_native_client}

S3 Vector Store の実装では、基盤となるネイティブの S3VectorsClient クライアントへのアクセスを提供しています:

```java
S3VectorStore vectorStore = context.getBean(S3VectorStore.class);
Optional<S3VectorsClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    S3VectorsClient s3Client = nativeClient.get();
    // S3-Vector-Store 固有の操作にネイティブクライアントを使用
}
```

ネイティブクライアントを使用することで、`VectorStore` インターフェース経由では公開されていない可能性がある、S3 Vector Store 固有の機能や操作にアクセスできます。