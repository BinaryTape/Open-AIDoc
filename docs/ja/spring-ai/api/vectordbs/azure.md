# Azure AI Service

本セクションでは、Azure AI Search Service を使用してドキュメントの埋め込み（embedding）を保存し、類似性検索を実行するための `AzureVectorStore` のセットアップ手順を説明します。

[Azure AI Search](https://azure.microsoft.com/en-us/products/ai-services/ai-search/) は、Microsoft の広範な AI プラットフォームの一部を構成する、クラウドホスト型の汎用的な情報検索システムです。数ある機能の中でも、ベクトルベースのストレージと検索を使用して情報にクエリを実行できる機能を備えています。

## 前提条件 {#_prerequisites}

1. Azure サブスクリプション: Azure サービスを利用するには、[Azure サブスクリプション](https://azure.microsoft.com/en-us/free/) が必要です。
2. Azure AI Search サービス: [AI Search サービス](https://portal.azure.com/#create/Microsoft.Search) を作成します。サービスが作成されたら、`Settings` の下の `Keys` セクションから admin apiKey を取得し、`Overview` セクションの `Url` フィールドからエンドポイントを取得します。
3. （オプション）Azure OpenAI サービス: Azure [OpenAI サービス](https://portal.azure.com/#create/Microsoft.AIServicesOpenAI) を作成します。***注意:*** Azure OpenAI サービスへのアクセスを取得するには、別途フォームへの記入が必要な場合があります。サービスが作成されたら、`Resource Management` の下の `Keys and Endpoint` セクションからエンドポイントと apiKey を取得します。

## 設定 {#_configuration}

起動時、`AzureVectorStore` は、コンストラクタで該当する `initialize-schema` の `boolean` プロパティを `true` に設定するか、Spring Boot を使用している場合は `application.properties` ファイルで `…initialize-schema=true` を設定して明示的にオプトインしている場合、AI Search サービスインスタンス内に新しいインデックスを作成しようと試行します。

::: info
これは破壊的変更（breaking change）です。Spring AI の以前のバージョンでは、このスキーマの初期化がデフォルトで実行されていました。
:::

あるいは、インデックスを手動で作成することもできます。

AzureVectorStore を設定するには、上記の前提条件で取得した設定と、インデックス名が必要になります。

- Azure AI Search エンドポイント
- Azure AI Search キー
- （オプション）Azure OpenAI API エンドポイント
- （オプション）Azure OpenAI API キー

これらの値は、OS の環境変数として提供できます。

```bash
export AZURE_AI_SEARCH_API_KEY=<My AI Search API Key>
export AZURE_AI_SEARCH_ENDPOINT=<My AI Search Index>
export OPENAI_API_KEY=<My Azure AI API Key> (Optional)
```

::: info
Azure OpenAI の実装は、Embeddings インターフェースをサポートする任意の有効な OpenAI 実装に置き換えることができます。例えば、埋め込みに Azure の実装の代わりに Spring AI の OpenAI 実装や `TransformersEmbedding` 実装を使用することも可能です。
:::

## 依存関係 {#_dependencies}

::: info
Spring AI のオートコンフィギュレーションおよびスターターモジュールのアーティファクト名に大幅な変更がありました。
詳細については、[アップグレードノート](https://docs.spring.io/spring-ai/reference/upgrade-notes.html) を参照してください。
:::

以下の依存関係をプロジェクトに追加します。

### 1. Embeddings インターフェースの実装を選択します。以下から選択できます: {#_1_select_an_embeddings_interface_implementation_you_can_choose_between}

::: code-group

```xml [OpenAI Embedding]
<dependency>
   <groupId>org.springframework.ai</groupId>
   <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

```xml [Azure AI Embedding]
<dependency>
 <groupId>org.springframework.ai</groupId>
 <artifactId>spring-ai-starter-model-azure-openai</artifactId>
</dependency>
```

```xml [Local Sentence Transformers Embedding]
<dependency>
 <groupId>org.springframework.ai</groupId>
 <artifactId>spring-ai-starter-model-transformers</artifactId>
</dependency>
```

:::

### 2. Azure (AI Search) ベクトルストア {#_2_azure_ai_search_vector_store}

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-azure-store</artifactId>
</dependency>
```

::: tip
ビルドファイルに Spring AI BOM を追加する方法については、[依存関係の管理 (Dependency Management)](../../getting-started.md#dependency-management) セクションを参照してください。
:::

## 設定プロパティ {#_configuration_properties}

Spring Boot の設定で以下のプロパティを使用して、Azure ベクトルストアをカスタマイズできます。

| プロパティ | デフォルト値 |
| --- | --- |
| `spring.ai.vectorstore.azure.url` |  |
| `spring.ai.vectorstore.azure.api-key` |  |
| `spring.ai.vectorstore.azure.use-keyless-auth` | false |
| `spring.ai.vectorstore.azure.initialize-schema` | false |
| `spring.ai.vectorstore.azure.index-name` | spring_ai_azure_vector_store |
| `spring.ai.vectorstore.azure.default-top-k` | 4 |
| `spring.ai.vectorstore.azure.default-similarity-threshold` | 0.0 |
| `spring.ai.vectorstore.azure.content-field-name` | content |
| `spring.ai.vectorstore.azure.embedding-field-name` | embedding |
| `spring.ai.vectorstore.azure.metadata-field-name` | metadata |

## サンプルコード {#_sample_code}

アプリケーションで Azure の `SearchIndexClient` を設定するには、次のコードを使用できます。

```java
@Bean
public SearchIndexClient searchIndexClient() {
  return new SearchIndexClientBuilder().endpoint(System.getenv("AZURE_AI_SEARCH_ENDPOINT"))
    .credential(new AzureKeyCredential(System.getenv("AZURE_AI_SEARCH_API_KEY")))
    .buildClient();
}
```

ベクトルストアを作成するには、上記のサンプルで作成した `SearchIndexClient` Bean と、目的の Embeddings インターフェースを実装した Spring AI ライブラリ提供の `EmbeddingModel` をインジェクトして、次のコードを使用します。

```java
@Bean
public VectorStore vectorStore(SearchIndexClient searchIndexClient, EmbeddingModel embeddingModel) {

  return AzureVectorStore.builder(searchIndexClient, embeddingModel)
    .initializeSchema(true)
    // 類似性検索フィルターで使用される
    // メタデータフィールドを定義します。
    .filterMetadataFields(List.of(MetadataField.text("country"), MetadataField.int64("year"),
            MetadataField.date("activationDate")))
    .defaultTopK(5)
    .defaultSimilarityThreshold(0.7)
    .indexName("spring-ai-document-index")
    .build();
}
```

::: info
フィルター式で使用されるすべてのメタデータキーについて、メタデータフィールド名と型を明示的にリストする必要があります。上記のリストでは、`TEXT` 型の `country`、`INT64` 型の `year`、および `BOOLEAN` 型の `active` というフィルター可能なメタデータフィールドが登録されています。

フィルター可能なメタデータフィールドに新しいエントリを追加した場合は、このメタデータを使用してドキュメントを（再）アップロード/更新する必要があります。
:::

メインコードでドキュメントを作成します。

```java
List<Document> documents = List.of(
	new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("country", "BG", "year", 2020)),
	new Document("The World is Big and Salvation Lurks Around the Corner"),
	new Document("You walk forward facing the past and you turn back toward the future.", Map.of("country", "NL", "year", 2023)));
```

ドキュメントをベクトルストアに追加します。

```java
vectorStore.add(documents);
```

そして最後に、クエリに類似したドキュメントを取得します。

```java
List<Document> results = vectorStore.similaritySearch(
    SearchRequest.builder()
      .query("Spring")
      .topK(5).build());
```

すべて正常に動作していれば、"Spring AI rocks!!" というテキストを含むドキュメントが取得されます。

### メタデータフィルタリング {#_metadata_filtering}

AzureVectorStore では、汎用的でポータブルな [メタデータフィルター](https://docs.spring.io/spring-ai/reference/api/vectordbs.html#_metadata_filters) も利用できます。

例えば、テキスト表現言語を使用できます。

```java
vectorStore.similaritySearch(
   SearchRequest.builder()
      .query("The World")
      .topK(TOP_K)
      .similarityThreshold(SIMILARITY_THRESHOLD)
      .filterExpression("country in ['UK', 'NL'] && year >= 2020").build());
```

また、式 DSL を使用してプログラムで記述することもできます。

```java
FilterExpressionBuilder b = new FilterExpressionBuilder();

vectorStore.similaritySearch(
    SearchRequest.builder()
      .query("The World")
      .topK(TOP_K)
      .similarityThreshold(SIMILARITY_THRESHOLD)
      .filterExpression(b.and(
         b.in("country", "UK", "NL"),
         b.gte("year", 2020)).build()).build());
```

ポータブルなフィルター式は、Azure Search 独自の [OData フィルター](https://learn.microsoft.com/en-us/azure/search/search-query-odata-filter) に自動的に変換されます。例えば、以下のポータブルフィルター式は:

```sql
country in ['UK', 'NL'] && year >= 2020
```

次の Azure OData [フィルター式](https://learn.microsoft.com/en-us/azure/search/search-query-odata-filter) に変換されます。

```graphql
$filter search.in(meta_country, 'UK,NL', ',') and meta_year ge 2020
```

## カスタムフィールド名 {#_custom_field_names}

デフォルトでは、Azure ベクトルストアは Azure AI Search インデックス内で次のフィールド名を使用します。

- `content` - ドキュメントのテキスト用
- `embedding` - ベクトル埋め込み用
- `metadata` - ドキュメントのメタデータ用

ただし、異なるフィールド名を使用している既存の Azure AI Search インデックスを扱う場合は、インデックススキーマに合わせてカスタムフィールド名を設定できます。これにより、既存のインデックスを変更することなく Spring AI と統合できます。

### ユースケース {#_use_cases}

カスタムフィールド名は、次のような場合に特に役立ちます。

- ***既存のインデックスとの統合***: 組織ですでにフィールド命名規則（例: `chunk_text`, `vector`, `meta_data`）が確立された Azure AI Search インデックスが存在する場合。
- ***命名規則の遵守***: チームがデフォルトとは異なる特定の命名規則に従っている場合。
- ***他のシステムからの移行***: 他のベクトルデータベースや検索システムから移行する際、一貫したフィールド名を維持したい場合。

### プロパティによる設定 {#_configuration_via_properties}

Spring Boot のアプリケーションプロパティを使用してカスタムフィールド名を設定できます。

```properties
spring.ai.vectorstore.azure.url=${AZURE_AI_SEARCH_ENDPOINT}
spring.ai.vectorstore.azure.api-key=${AZURE_AI_SEARCH_API_KEY}
spring.ai.vectorstore.azure.index-name=my-existing-index
spring.ai.vectorstore.azure.initialize-schema=false

# 既存のインデックススキーマに一致させるカスタムフィールド名
spring.ai.vectorstore.azure.content-field-name=chunk_text
spring.ai.vectorstore.azure.embedding-field-name=vector
spring.ai.vectorstore.azure.metadata-field-name=meta_data
```

::: warning
カスタムフィールド名を持つ既存のインデックスを使用する場合は、Spring AI がデフォルトのスキーマで新しいインデックスを作成しようとするのを防ぐため、`initialize-schema=false` を設定してください。
:::

### Builder API による設定 {#_configuration_via_builder_api}

あるいは、Builder API を使用してプログラムからカスタムフィールド名を設定することもできます。

```java
@Bean
public VectorStore vectorStore(SearchIndexClient searchIndexClient, EmbeddingModel embeddingModel) {

	return AzureVectorStore.builder(searchIndexClient, embeddingModel)
		.indexName("my-existing-index")
		.initializeSchema(false) // スキーマを作成せず、既存のインデックスを使用する
		// 既存のインデックスに合わせてカスタムフィールド名を設定する
		.contentFieldName("chunk_text")
		.embeddingFieldName("vector")
		.metadataFieldName("meta_data")
		.filterMetadataFields(List.of(
			MetadataField.text("category"),
			MetadataField.text("source")))
		.build();
}
```

### 完全な例: 既存のインデックスの利用 {#_complete_example_working_with_existing_index}

カスタムフィールド名を持つ既存の Azure AI Search インデックスで Spring AI を使用する方法を示す完全な例を以下に示します。

```java
@Configuration
public class VectorStoreConfig {

	@Bean
	public SearchIndexClient searchIndexClient() {
		return new SearchIndexClientBuilder()
			.endpoint(System.getenv("AZURE_AI_SEARCH_ENDPOINT"))
			.credential(new AzureKeyCredential(System.getenv("AZURE_AI_SEARCH_API_KEY")))
			.buildClient();
	}

	@Bean
	public VectorStore vectorStore(SearchIndexClient searchIndexClient,
			EmbeddingModel embeddingModel) {

		return AzureVectorStore.builder(searchIndexClient, embeddingModel)
			.indexName("production-documents-index")
			.initializeSchema(false) // 既存のインデックスを使用する
			// 既存のインデックスフィールド名にマッピングする
			.contentFieldName("document_text")
			.embeddingFieldName("text_vector")
			.metadataFieldName("document_metadata")
			// 既存のスキーマからフィルタリング可能なメタデータフィールドを定義する
			.filterMetadataFields(List.of(
				MetadataField.text("department"),
				MetadataField.int64("year"),
				MetadataField.date("created_date")))
			.defaultTopK(10)
			.defaultSimilarityThreshold(0.75)
			.build();
	}
}
```

その後、通常どおりにベクトルストアを使用できます。

```java
// カスタムフィールド名を持つ既存のインデックスを使用して検索する
List<Document> results = vectorStore.similaritySearch(
	SearchRequest.builder()
		.query("artificial intelligence")
		.topK(5)
		.filterExpression("department == 'Engineering' && year >= 2023")
		.build());

// 結果には 'document_text' フィールドのテキストを含むドキュメントが含まれる
results.forEach(doc -> System.out.println(doc.getText()));
```

### カスタムフィールド名を使用した新しいインデックスの作成 {#_creating_new_index_with_custom_field_names}

`initializeSchema=true` を設定することで、カスタムフィールド名を持つ新しいインデックスを作成することもできます。

```java
@Bean
public VectorStore vectorStore(SearchIndexClient searchIndexClient,
		EmbeddingModel embeddingModel) {

	return AzureVectorStore.builder(searchIndexClient, embeddingModel)
		.indexName("new-custom-index")
		.initializeSchema(true) // カスタムフィールド名で新しいインデックスを作成する
		.contentFieldName("text_content")
		.embeddingFieldName("content_vector")
		.metadataFieldName("doc_metadata")
		.filterMetadataFields(List.of(
			MetadataField.text("category"),
			MetadataField.text("author")))
		.build();
}
```

これにより、カスタムフィールド名を持つ新しい Azure AI Search インデックスが作成され、最初から独自の命名規則を適用できます。

## ネイティブクライアントへのアクセス {#_accessing_the_native_client}

Azure ベクトルストアの実装では、`getNativeClient()` メソッドを介して、基盤となるネイティブの Azure Search クライアント（`SearchClient`）へのアクセスが提供されています。

```java
AzureVectorStore vectorStore = context.getBean(AzureVectorStore.class);
Optional<SearchClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    SearchClient client = nativeClient.get();
    // Azure Search 固有の操作にネイティブクライアントを使用する
}
```

ネイティブクライアントを使用すると、`VectorStore` インターフェース経由では公開されていない可能性のある Azure Search 固有の機能や操作にアクセスできます。