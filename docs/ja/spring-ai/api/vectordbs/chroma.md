# Chroma

このセクションでは、ドキュメントの埋め込み（embeddings）を保存し、類似度検索を実行するための Chroma VectorStore のセットアップ手順を説明します。

[Chroma](https://docs.trychroma.com/) はオープンソースの埋め込みデータベースです。ドキュメントの埋め込み、コンテンツ、メタデータを保存し、メタデータフィルタリングを含むそれらの埋め込みに対する検索を実行するためのツールを提供します。

## 前提条件 {#_prerequisites}

1. ChromaDB へのアクセス。 [Chroma Cloud](https://trychroma.com/signup) と互換性があります。または、付録の [Chroma をローカルで実行する](#_run_chroma_locally) に Docker コンテナを使用してローカルに DB をセットアップする方法が記載されています。

   - Chroma Cloud の場合: Chroma Cloud ダッシュボードから API キー、テナント名、データベース名を取得する必要があります。
   - ローカルの ChromaDB の場合: コンテナを起動する以外の追加の設定は不要です。

2. ドキュメントの埋め込みを計算するための `EmbeddingModel` インスタンス。いくつかのオプションが利用可能です:

   - 必要に応じて、`ChromaVectorStore` によって保存される埋め込みを生成するための [EmbeddingModel](../embeddings.md#available-implementations) の API キー。

起動時に、必要なコレクションがまだプロビジョニングされていない場合、`ChromaVectorStore` はそれを自動的に作成します。

## 自動設定 {#_auto_configuration}

::: info
Spring AI の自動設定およびスターターモジュールのアーティファクト名に大幅な変更がありました。
詳細については、[アップグレードノート](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)を参照してください。
:::

Spring AI は、Chroma Vector Store の Spring Boot 自動設定を提供します。
これを有効にするには、プロジェクトの Maven `pom.xml` ファイルに次の依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-chroma</artifactId>
</dependency>
```

または Gradle の `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-chroma'
}
```

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../getting-started.md#dependency-management)セクションを参照してください。
:::

::: tip
Maven Central リポジトリやスナップショットリポジトリをビルドファイルに追加するには、[アーティファクトリポジトリ](../../getting-started.md#artifact-repositories)セクションを参照してください。
:::

Vector Store の実装は必要なスキーマを初期化できますが、適切なコンストラクタで `initializeSchema` ブール値を指定するか、`application.properties` ファイルで `…initialize-schema=true` を設定して明示的にオプトイン（有効化）する必要があります。

::: info
これは破壊的変更（breaking change）です。Spring AI の以前のバージョンでは、このスキーマの初期化はデフォルトで実行されていました。
:::

さらに、設定済みの `EmbeddingModel` Bean が必要になります。詳細については、[EmbeddingModel](../embeddings.md#available-implementations) セクションを参照してください。

必要な Bean の例を次に示します。

```java
@Bean
public EmbeddingModel embeddingModel() {
    // 他の EmbeddingModel 実装でもかまいません。
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

Chroma に接続するには、インスタンスのアクセス詳細情報を提供する必要があります。
Spring Boot の *application.properties* を介してシンプルな設定を提供できます。

```properties
# Chroma Vector Store 接続プロパティ
spring.ai.vectorstore.chroma.client.host=<Chroma インスタンスのホスト>  // Chroma Cloud の場合: api.trychroma.com
spring.ai.vectorstore.chroma.client.port=<Chroma インスタンスのポート> // Chroma Cloud の場合: 443
spring.ai.vectorstore.chroma.client.key-token=<アクセストークン（設定されている場合）> // Chroma Cloud の場合: API キーを使用
spring.ai.vectorstore.chroma.client.username=<ユーザー名（設定されている場合）>
spring.ai.vectorstore.chroma.client.password=<パスワード（設定されている場合）>

# Chroma Vector Store のテナントおよびデータベースプロパティ (Chroma Cloud では必須)
spring.ai.vectorstore.chroma.tenant-name=<テナント名> // デフォルト: SpringAiTenant
spring.ai.vectorstore.chroma.database-name=<データベース名> // デフォルト: SpringAiDatabase

# Chroma Vector Store コレクションプロパティ
spring.ai.vectorstore.chroma.initialize-schema=<true または false>
spring.ai.vectorstore.chroma.collection-name=<コレクション名>

# Chroma Vector Store 設定プロパティ

# OpenAI の自動設定を使用する場合の OpenAI API キー。
spring.ai.openai.api.key=<OpenAI API キー>
```

デフォルト値や設定オプションについては、Vector Store の[設定プロパティ](#_configuration_properties)一覧を参照してください。

これで、アプリケーション内で Chroma Vector Store をオートワイヤして使用できるようになります。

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

Vector Store をカスタマイズするために、Spring Boot 設定で以下のプロパティを使用できます。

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
| `spring.ai.vectorstore.chroma.initialize-schema` | 必要なスキーマを初期化するかどうか（存在しない場合はテナント/データベース/コレクションを作成） | `false` |

::: info
[Static API Token Authentication](https://docs.trychroma.com/usage-guide#static-api-token-authentication) で保護された ChromaDB の場合、認証情報を設定するには `ChromaApi#withKeyToken(<Your Token Credentials>)` メソッドを使用します。例については `ChromaWhereIT` を確認してください。

[Basic Authentication](https://docs.trychroma.com/usage-guide#basic-authentication) で保護された ChromaDB の場合、認証情報を設定するには `ChromaApi#withBasicAuth(<your user>, <your password>)` メソッドを使用します。例については `BasicAuthChromaWhereIT` を確認してください。
:::

### Chroma Cloud の設定 {#_chroma_cloud_configuration}

Chroma Cloud を使用する場合、Chroma Cloud インスタンスのテナント名とデータベース名を指定する必要があります。設定例を以下に示します。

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
- テナント名とデータベース名は、Chroma Cloud の設定と一致している必要があります
- コレクションが存在しない場合に自動的に作成するには `initialize-schema=true` を設定します（既存のテナント/データベースが再作成されることはありません）
:::

## メタデータフィルタリング {#_metadata_filtering}

ChromaVector ストアでも、汎用的でポータブルな[メタデータフィルター](https://docs.spring.io/spring-ai/reference/api/vectordbs.html#_metadata_filters)を活用できます。

たとえば、テキスト表現言語を使用できます。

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
                            b.in("john", "jill"),
                            b.eq("article_type", "blog")).build()).build());
```

::: info
これらの（ポータブルな）フィルター式は、Chroma 独自の `where` [フィルター式](https://docs.trychroma.com/usage-guide#using-where-filters)に自動的に変換されます。
:::

たとえば、次のポータブルなフィルター式は、

```sql
author in ['john', 'jill'] && article_type == 'blog'
```

Chroma 独自のフォーマットに変換されます。

```json
{"$and":[
	{"author": {"$in": ["john", "jill"]}},
	{"article_type":{"$eq":"blog"}}]
}
```

## Upsert のサポート {#_upsert_support}

`ChromaVectorStore` は `upsert(List<EmbeddedDocument>)` を実装しているため、ストアにドキュメントを埋め込ませる代わりに、別の場所で計算した埋め込みと一緒にドキュメントを書き込むことができます。
同じ ID を再度書き込むと既存のドキュメントが置き換えられるため、不変の ID（stable ids）を使用して再実行しても重複は発生しません。
Chroma は、書き込みまたは検索クエリのいずれかを通じて最初に確認された埋め込みに基づいて、新しいコレクションのベクトルサイズを固定します。
ストアはそのサイズをコレクションから読み取るため、最初の書き込みまたは検索が行われた後にのみベクトルサイズをチェックできます。
空のコレクションに送信される最初のベクトルは Chroma によって保持され、それ以降は他のサイズが拒否されるため、必ず正しいサイズであることを確認してください。
詳細については、[ユーザー指定の埋め込みの書き込み](./vectordbs.md#writing-precomputed-embeddings)を参照してください。

Chroma は、1 回の書き込みでドキュメントのメタデータを置き換えることはできません。
ストアはまず各 ID に既に保存されているキーを読み取り、書き込みの一環として新しいメタデータに含まれていないキーを削除します。
2 つのライターが同時に同じ ID をアップサート（upsert）した場合、テキストと埋め込みに関しては最後の書き込みが優先されますが、もう一方のライターによって追加されたメタデータキーが残る可能性があります。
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

- OpenAI: 埋め込みの計算に必要です。他の任意の埋め込みモデル実装を使用することもできます。

```xml
<dependency>
 <groupId>org.springframework.ai</groupId>
 <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../getting-started.md#dependency-management)セクションを参照してください。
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
   String chromaUrl = "http://localhost:8000";
   ChromaApi chromaApi = new ChromaApi(chromaUrl, restClientBuilder);
   return chromaApi;
}
```

プロジェクトに Spring Boot OpenAI スターターを追加して、OpenAI の埋め込みと統合します。これにより、Embeddings クライアントの実装が提供されます。

```java
@Bean
public VectorStore chromaVectorStore(EmbeddingModel embeddingModel, ChromaApi chromaApi) {
 return ChromaVectorStore.builder(chromaApi, embeddingModel)
    .tenantName("your-tenant-name") // default: SpringAiTenant
    .databaseName("your-database-name") // default: SpringAiDatabase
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

最後に、クエリに類似したドキュメントを取得します。

```java
List<Document> results = vectorStore.similaritySearch("Spring");
```

すべてが正常に動作すれば、"Spring AI rocks!!" というテキストを含むドキュメントが取得されます。

### Chroma をローカルで実行する {#_run_chroma_locally}

```shell
docker run -it --rm --name chroma -p 8000:8000 ghcr.io/chroma-core/chroma:1.0.0
```

[localhost:8000/api/v1](http://localhost:8000/api/v1) で chroma ストアが起動します。