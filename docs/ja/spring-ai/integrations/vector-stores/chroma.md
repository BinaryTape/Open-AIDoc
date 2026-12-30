# Chroma

このセクションでは、ドキュメントの埋め込み（Embedding）を保存し、類似度検索を実行するための Chroma VectorStore のセットアップ手順を説明します。

[Chroma](https://docs.trychroma.com/) は、オープンソースの埋め込みデータベースです。
ドキュメントの埋め込み、コンテンツ、メタデータを保存し、メタデータフィルタリングを含むそれらの埋め込みに対する検索を行うための機能を提供します。

## 前提条件 {#_prerequisites}

1. ChromaDB へのアクセス。
   [Chroma Cloud](https://trychroma.com/signup) と互換性があります。または、付録の [Chroma をローカルで実行](#_run_chroma_locally) で Docker コンテナを使用してローカルに DB をセットアップする方法を説明しています。

   - Chroma Cloud の場合: Chroma Cloud ダッシュボードから取得した API キー、テナント名、データベース名が必要です。
   - ローカル ChromaDB の場合: コンテナを起動する以外の追加設定は不要です。

2. ドキュメントの埋め込みを計算するための `EmbeddingModel` インスタンス。
   いくつかのオプションが利用可能です:

   - 必要に応じて、`ChromaVectorStore` によって保存される埋め込みを生成するための [EmbeddingModel](../../models/embeddings.md#available-implementations) 用の API キー。

起動時に、`ChromaVectorStore` はそのコレクションを検索します。
`initialize-schema` が `true` に設定されている場合、テナント、データベース、コレクションが存在しないときはそれらを作成します。
そうでない場合、コレクションが存在しないと起動に失敗します。

## 自動設定 {#_auto_configuration}

Spring AI は、Chroma Vector Store 向けの Spring Boot 自動設定（Auto-configuration）を提供します。
これを有効にするには、プロジェクトの Maven `pom.xml` ファイルに以下の依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-chroma</artifactId>
</dependency>
```

または、Gradle の `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-chroma'
}
```

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../get-started/project-setup.md#dependency-management) セクションを参照してください。
:::

::: tip
Maven Central や Snapshot リポジトリをビルドファイルに追加するには、[アーティファクトリポジトリ](../../get-started/project-setup.md#artifact-repositories) セクションを参照してください。
:::

Vector Store の実装は必要なスキーマを自動で初期化できますが、適切なコンストラクタで `initializeSchema` ブール値を指定するか、`application.properties` ファイルで `…initialize-schema=true` を設定してオプトインする必要があります。

::: info
スキーマの初期化はオプトイン方式です。
`initialize-schema` プロパティおよび `initializeSchema` ビルダーオプションのデフォルト値は、いずれも `false` です。
:::

さらに、設定済みの `EmbeddingModel` Bean が必要になります。
詳細については、[EmbeddingModel](../../models/embeddings.md#available-implementations) セクションを参照してください。

必要な Bean の例を以下に示します。

```java
@Bean
public EmbeddingModel embeddingModel() {
    // 他の任意の EmbeddingModel 実装でも構いません。
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

Chroma に接続するには、インスタンスのアクセス詳細を提供する必要があります。
Spring Boot の *application.properties* 経由でシンプルな設定を提供できます。

```properties
# Chroma Vector Store 接続プロパティ
spring.ai.vectorstore.chroma.client.host=<Chroma インスタンスのホスト>  // Chroma Cloud の場合: api.trychroma.com
spring.ai.vectorstore.chroma.client.port=<Chroma インスタンスのポート> // Chroma Cloud の場合: 443
spring.ai.vectorstore.chroma.client.key-token=<アクセストークン（設定されている場合）> // Chroma Cloud の場合: API キーを使用
spring.ai.vectorstore.chroma.client.username=<ユーザー名（設定されている場合）>
spring.ai.vectorstore.chroma.client.password=<パスワード（設定されている場合）>

# Chroma Vector Store テナントおよびデータベースプロパティ (Chroma Cloud では必須)
spring.ai.vectorstore.chroma.tenant-name=<テナント名> // デフォルト: SpringAiTenant
spring.ai.vectorstore.chroma.database-name=<データベース名> // デフォルト: SpringAiDatabase

# Chroma Vector Store コレクションプロパティ
spring.ai.vectorstore.chroma.initialize-schema=<true または false>
spring.ai.vectorstore.chroma.collection-name=<コレクション名>

# Chroma Vector Store 設定プロパティ

# OpenAI の自動設定を使用する場合の OpenAI API キー。
spring.ai.openai.api-key=<OpenAI Api キー>
```

デフォルト値と設定オプションについては、Vector Store の [設定プロパティ](#_configuration_properties) のリストを参照してください。

これで、アプリケーション内で Chroma Vector Store を自動インジェクション（auto-wire）して使用できるようになります。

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

Spring Boot の設定で以下のプロパティを使用して、Vector Store をカスタマイズできます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `spring.ai.vectorstore.chroma.client.host` | サーバー接続ホスト | [http://localhost](http://localhost) |
| `spring.ai.vectorstore.chroma.client.port` | サーバー接続ポート | `8000` |
| `spring.ai.vectorstore.chroma.client.key-token` | アクセストークン（設定されている場合） | - |
| `spring.ai.vectorstore.chroma.client.username` | アクセスユーザー名（設定されている場合） | - |
| `spring.ai.vectorstore.chroma.client.password` | アクセスパスワード（設定されている場合） | - |
| `spring.ai.vectorstore.chroma.tenant-name` | テナント（Chroma Cloud では必須） | `SpringAiTenant` |
| `spring.ai.vectorstore.chroma.database-name` | データベース名（Chroma Cloud では必須） | `SpringAiDatabase` |
| `spring.ai.vectorstore.chroma.collection-name` | コレクション名 | `SpringAiCollection` |
| `spring.ai.vectorstore.chroma.initialize-schema` | 必要なスキーマを初期化するかどうか（テナント/データベース/コレクションが存在しない場合に作成） | `false` |

::: info
静的 API トークン認証で保護された ChromaDB の場合は、`ChromaApi#withKeyToken(<認証情報トークン>)` メソッドを使用して認証情報を設定します。
例については `TokenSecuredChromaWhereIT` を確認してください。

Basic 認証で保護された ChromaDB の場合は、`ChromaApi#withBasicAuthCredentials(<ユーザー名>, <パスワード>)` メソッドを使用して認証情報を設定します。
例については `BasicAuthChromaWhereIT` を確認してください。
:::

### Chroma Cloud の設定 {#_chroma_cloud_configuration}

Chroma Cloud を使用する場合、Chroma Cloud インスタンスのテナント名とデータベース名を指定する必要があります。
設定例を以下に示します。

```properties
# Chroma Cloud 接続
spring.ai.vectorstore.chroma.client.host=api.trychroma.com
spring.ai.vectorstore.chroma.client.port=443
spring.ai.vectorstore.chroma.client.key-token=<your-chroma-cloud-api-key>

# Chroma Cloud テナントおよびデータベース (必須)
spring.ai.vectorstore.chroma.tenant-name=<your-tenant-id>
spring.ai.vectorstore.chroma.database-name=<your-database-name>

# コレクション設定
spring.ai.vectorstore.chroma.collection-name=my-collection
spring.ai.vectorstore.chroma.initialize-schema=true
```

::: info
Chroma Cloud の場合:
- ホストは `api.trychroma.com` である必要があります
- ポートは `443` (HTTPS) である必要があります
- `key-token` 経由で API キーを指定する必要があります
- テナント名とデータベース名は Chroma Cloud の設定と一致している必要があります
- コレクションが存在しない場合に自動作成するには `initialize-schema=true` を設定します（既存のテナント/データベースは再作成されません）
:::

## メタデータフィルタリング {#_metadata_filtering}

ChromaVector ストアでも、汎用的でポータブルな [メタデータフィルター](../../rag/vector-store/filters.md) を活用できます。

例えば、テキスト式言語を使用できます。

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
これらの（ポータブルな）フィルター式は、Chroma 独自の `where` [フィルター式](https://docs.trychroma.com/docs/querying-collections/metadata-filtering) に自動的に変換されます。
:::

例えば、次のポータブルなフィルター式は、

```sql
author in ['john', 'jill'] && article_type == 'blog'
```

独自の Chroma 形式に変換されます。

```json
{"$and":[
	{"author": {"$in": ["john", "jill"]}},
	{"article_type":{"$eq":"blog"}}]
}
```

## アップサートのサポート {#_upsert_support}

`ChromaVectorStore` は `upsert(List<EmbeddedDocument>)` を実装しているため、ストア側でドキュメントを埋め込ませる代わりに、別の場所で計算した埋め込みとともにドキュメントを書き込むことができます。
同じ ID を再度書き込むと既存のドキュメントが置き換えられるため、固定の ID で再実行しても重複は作成されません。
Chroma は、書き込みか検索クエリとして使用されたかにかかわらず、最初に受け取った埋め込みから新しいコレクションのベクトルサイズを決定します。
ストアはそのサイズをコレクションから読み取るため、最初の書き込みまたは検索の後にのみベクトルサイズをチェックできます。
Chroma は最初のベクトルサイズを保持し、それ以降は異なるサイズを拒否するため、空のコレクションに送信される最初のベクトルが適切なサイズであることを確認してください。
詳細については、[ユーザー提供の埋め込みの書き込み](../../rag/vector-store/index.md#writing-precomputed-embeddings) を参照してください。

Chroma は、1 回の書き込みでドキュメントのメタデータを置き換えることができません。
ストアはまず各 ID に対してすでに保存されているキーを読み取り、新しいメタデータに含まれていないキーを書き込み処理の一環として削除します。
2 つのライターが同時に同じ ID をアップサートした場合、テキストと埋め込みについては最後の書き込みが優先されますが、もう一方のライターによって追加されたメタデータキーが残る可能性があります。
異なる ID のアップサートには影響しません。

## 手動設定 {#_manual_configuration}

Chroma Vector Store を手動で設定したい場合は、Spring Boot アプリケーションで `ChromaVectorStore` Bean を作成することで設定できます。

プロジェクトに以下の依存関係を追加します。
* Chroma VectorStore。

```xml
<dependency>
  <groupId>org.springframework.ai</groupId>
  <artifactId>spring-ai-chroma-store</artifactId>
</dependency>
```

- OpenAI: 埋め込みの計算に必要です。
  他の任意の埋め込みモデル実装を使用することもできます。

```xml
<dependency>
 <groupId>org.springframework.ai</groupId>
 <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../get-started/project-setup.md#dependency-management) セクションを参照してください。
:::

### サンプルコード {#_sample_code}

適切な ChromaDB 認証設定を持つ `RestClient.Builder` インスタンスを作成し、それを使用して `ChromaApi` インスタンスを作成します。

```java
@Bean
public RestClient.Builder builder() {
    return RestClient.builder().requestFactory(new SimpleClientHttpRequestFactory());
}

@Bean
public ChromaApi chromaApi(RestClient.Builder restClientBuilder) {
   return ChromaApi.builder()
       .baseUrl("http://localhost:8000")
       .restClientBuilder(restClientBuilder)
       .build();
}
```

Spring Boot OpenAI スターターをプロジェクトに追加して、OpenAI の埋め込みと統合します。
これにより、Embeddings クライアントの実装が提供されます。

```java
@Bean
public VectorStore chromaVectorStore(EmbeddingModel embeddingModel, ChromaApi chromaApi) {
 return ChromaVectorStore.builder(chromaApi, embeddingModel)
    .tenantName("your-tenant-name") // デフォルト: SpringAiTenant
    .databaseName("your-database-name") // デフォルト: SpringAiDatabase
    .collectionName("TestCollection")
    .initializeSchema(true)
    .build();
}
```

メインコードでドキュメントを作成します。

```java
List<Document> documents = List.of(
 new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
 new Document("The World is Big and Salvation Lurks Around the Corner"),
 new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));
```

ドキュメントを Vector Store に追加します。

```java
vectorStore.add(documents);
```

そして最後に、クエリに類似したドキュメントを取得します。

```java
List<Document> results = vectorStore.similaritySearch("Spring");
```

すべてが正常に動作すれば、「Spring AI rocks!!」というテキストを含むドキュメントが取得されるはずです。

### Chroma をローカルで実行 {#_run_chroma_locally}

```shell
docker run -it --rm --name chroma -p 8000:8000 ghcr.io/chroma-core/chroma:1.0.0
```

これにより、[localhost:8000](http://localhost:8000) で Chroma サーバーが起動します。
`ChromaApi` はその `/api/v2` エンドポイントを呼び出します。