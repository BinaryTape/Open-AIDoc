# Pinecone

このセクションでは、ドキュメントの埋め込み（embedding）を保存し、類似度検索を実行するための Pinecone `VectorStore` のセットアップ手順について説明します。

[Pinecone](https://www.pinecone.io/) は人気のあるクラウドベースのベクトルデータベースであり、ベクトルを効率的に保存および検索できます。

## 前提条件 {#_prerequisites}

1. Pinecone アカウント: 開始する前に、[Pinecone アカウント](https://app.pinecone.io/)にサインアップしてください。
2. Pinecone プロジェクト: 登録後、API キーを生成し、インデックスを作成します。これらは設定時に必要になります。
3. ドキュメントの埋め込みを計算するための `EmbeddingModel` インスタンス。いくつかの選択肢があります:

   - 必要に応じて、`PineconeVectorStore` によって保存される埋め込みを生成するための [EmbeddingModel](../embeddings.md#available-implementations) の API キー。

`PineconeVectorStore` をセットアップするには、Pinecone アカウントから以下の情報を収集します:

- Pinecone API キー
- Pinecone インデックス名
- Pinecone ネームスペース

::: info
この情報は Pinecone の Web ポータルで確認できます。
ネームスペースは、無料の Starter プランを含む現在のすべての Pinecone プランでサポートされています。サーバーレスインデックスあたりの最大ネームスペース数は、利用プランによって異なります。
:::

## 自動設定 {#_auto_configuration}

::: info
Spring AI の自動設定およびスターターモジュールのアーティファクト名に大きな変更がありました。
詳細については、[アップグレードノート](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)を参照してください。
:::

Spring AI は、Pinecone Vector Store 用の Spring Boot 自動設定を提供します。
これを有効にするには、プロジェクトの Maven `pom.xml` ファイルに次の依存関係を追加します:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-pinecone</artifactId>
</dependency>
```

または、Gradle の `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-pinecone'
}
```

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../getting-started.md#dependency-management)セクションを参照してください。
:::

::: tip
ビルドファイルに Maven Central リポジトリや Snapshot リポジトリを追加するには、[アーティファクトリポジトリ](../../getting-started.md#artifact-repositories)セクションを参照してください。
:::

さらに、設定済みの `EmbeddingModel` Bean が必要になります。詳細については、[EmbeddingModel](../embeddings.md#available-implementations) セクションを参照してください。

必要な Bean の例を以下に示します:

```java
@Bean
public EmbeddingModel embeddingModel() {
    // 他の EmbeddingModel 実装でも構いません。
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

Pinecone に接続するには、インスタンスのアクセス情報を提供する必要があります。
Spring Boot の *application.properties* を使用してシンプルな設定を行えます。

```properties
spring.ai.vectorstore.pinecone.api-key=<your api key>
spring.ai.vectorstore.pinecone.index-name=<your index name>

# 必要に応じて設定する API キー（例: OpenAI）
spring.ai.openai.api.key=<api-key>
```

デフォルト値や設定オプションの詳細については、ベクターストアの[設定プロパティ](#_configuration_properties)一覧を参照してください。

これで、アプリケーション内で Pinecone Vector Store を自動配線（Auto-wire）して使用できるようになります。

```java
@Autowired VectorStore vectorStore;

// ...

List <Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// ドキュメントを追加
vectorStore.add(documents);

// クエリに類似したドキュメントを取得
List<Document> results = this.vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 設定プロパティ {#_configuration_properties}

Pinecone ベクターストアをカスタマイズするには、Spring Boot の設定で以下のプロパティを使用できます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `spring.ai.vectorstore.pinecone.api-key` | Pinecone API キー | - |
| `spring.ai.vectorstore.pinecone.index-name` | Pinecone インデックス名 | - |
| `spring.ai.vectorstore.pinecone.namespace` | Pinecone ネームスペース | - |
| `spring.ai.vectorstore.pinecone.content-field-name` | 元のテキストコンテンツを保存するために使用される Pinecone のメタデータフィールド名。 | `document_content` |
| `spring.ai.vectorstore.pinecone.distance-metadata-field-name` | 計算された距離を保存するために使用される Pinecone のメタデータフィールド名。 | `distance` |
| `spring.ai.vectorstore.pinecone.server-side-timeout` |  | 20 秒 |

## メタデータフィルタリング {#_metadata_filtering}

Pinecone ストアでは、汎用的で移植性のある[メタデータフィルター](https://docs.spring.io/spring-ai/reference/api/vectordbs.html#_metadata_filters)を活用できます。

たとえば、テキスト表現言語を使用できます:

```java
vectorStore.similaritySearch(
    SearchRequest.builder()
    .query("The World")
    .topK(TOP_K)
    .similarityThreshold(SIMILARITY_THRESHOLD)
    .filterExpression("author in ['john', 'jill'] && article_type == 'blog'").build());
```

あるいは、`Filter.Expression` DSL を使用してプログラムで記述することもできます:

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
これらのフィルター式は、対応する Pinecone フィルターに変換されます。
:::

## 手動設定 {#_manual_configuration}

`PineconeVectorStore` を手動で設定したい場合は、`PineconeVectorStore#Builder` を使用できます。

プロジェクトに以下の依存関係を追加します:

- OpenAI: 埋め込みの計算に必要です。

```xml
<dependency>
	<groupId>org.springframework.ai</groupId>
	<artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

- Pinecone

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-pinecone-store</artifactId>
</dependency>
```

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../getting-started.md#dependency-management)セクションを参照してください。
:::

### サンプルコード {#_sample_code}

アプリケーション内で Pinecone を設定するには、以下のセットアップを使用します:

```java
@Bean
public VectorStore pineconeVectorStore(EmbeddingModel embeddingModel) {
    return PineconeVectorStore.builder(embeddingModel)
            .apiKey(PINECONE_API_KEY)
            .indexName(PINECONE_INDEX_NAME)
            .namespace(PINECONE_NAMESPACE)
            .contentFieldName(CUSTOM_CONTENT_FIELD_NAME) // 元のコンテンツを保存するためのオプションのフィールド。デフォルトは `document_content`
            .build();
}
```

メインコードでドキュメントを作成します:

```java
List<Document> documents = List.of(
	new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
	new Document("The World is Big and Salvation Lurks Around the Corner"),
	new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));
```

ドキュメントを Pinecone に追加します:

```java
vectorStore.add(documents);
```

そして最後に、クエリに類似したドキュメントを取得します:

```java
List<Document> results = vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

すべてが正常に動作すれば、「Spring AI rocks!!」というテキストを含むドキュメントが取得されます。

## ネイティブクライアントへのアクセス {#_accessing_the_native_client}

Pinecone Vector Store の実装では、`getNativeClient()` メソッドを通じて基盤となる Pinecone ネイティブクライアント（`Pinecone`）へのアクセスが提供されます:

```java
PineconeVectorStore vectorStore = context.getBean(PineconeVectorStore.class);
Optional<Pinecone> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    Pinecone client = nativeClient.get();
    // Pinecone 固有の操作にはネイティブクライアントを使用
}
```

ネイティブクライアントを使用することで、`VectorStore` インターフェースでは公開されていない Pinecone 固有の機能や操作にアクセスできます。