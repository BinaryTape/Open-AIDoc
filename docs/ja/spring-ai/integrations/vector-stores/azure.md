# Azure AI Search

このセクションでは、Azure AI Search Service を使用してドキュメントの埋め込み（embedding）を保存し、類似性検索を実行するための `AzureVectorStore` のセットアップ手順を説明します。

[Azure AI Search](https://azure.microsoft.com/en-us/products/ai-services/ai-search/) は、Microsoft のより広範な AI プラットフォームの一部である、多機能なクラウドホスト型の情報検索システムです。
他の機能に加えて、ベクトルベースのストレージと検索を使用して情報をクエリすることができます。

## 前提条件 {#_prerequisites}

1. Azure サブスクリプション: Azure サービスを利用するには、[Azure サブスクリプション](https://azure.microsoft.com/en-us/free/)が必要です。
2. Azure AI Search Service: [AI Search サービス](https://portal.azure.com/#create/Microsoft.Search)を作成します。
   サービスが作成されたら、`Settings` の `Keys` セクションから admin の apiKey を取得し、`Overview` セクションの `Url` フィールドからエンドポイントを取得します。
3. (オプション) Azure OpenAI Service: Azure [OpenAI サービス](https://portal.azure.com/#create/Microsoft.AIServicesOpenAI)を作成します。
   ***注意:*** Azure OpenAI サービスへのアクセスを取得するには、別途申請フォームへの記入が必要になる場合があります。
   サービスが作成されたら、`Resource Management` の `Keys and Endpoint` セクションからエンドポイントと apiKey を取得します。

## 設定 {#_configuration}

起動時に、コンストラクタで該当する `initialize-schema` の `boolean` プロパティを `true` に設定してオプトインした場合、または Spring Boot を使用している場合は `application.properties` ファイルで `…initialize-schema=true` を設定した場合、`AzureVectorStore` は AI Search サービスインスタンス内に新しいインデックスを作成しようと試みます。

::: info
スキーマの初期化はオプトインです。
`initialize-schema` プロパティと `initializeSchema` ビルダーオプションは、どちらもデフォルトで `false` です。
:::

あるいは、インデックスを手動で作成することもできます。

AzureVectorStore をセットアップするには、インデックス名に加えて、上記の前提条件で取得した以下の設定が必要です。

- Azure AI Search エンドポイント
- Azure AI Search キー
- (オプション) Azure OpenAI API エンドポイント
- (オプション) Azure OpenAI API キー

これらの値は OS の環境変数として提供できます。

```bash
export AZURE_AI_SEARCH_API_KEY=<My AI Search API Key>
export AZURE_AI_SEARCH_ENDPOINT=<My AI Search Index>
export OPENAI_API_KEY=<My Azure AI API Key> (Optional)
```

::: info
埋め込みモデルには、任意の `EmbeddingModel` 実装を使用できます。
例えば、OpenAI または Azure OpenAI によって提供される OpenAI の埋め込みモデルや、ローカルの `TransformersEmbeddingModel` を使用できます。
:::

## 依存関係 {#_dependencies}

プロジェクトに以下の依存関係を追加します。

### 1. Embeddings インターフェースの実装を選択します。以下から選択できます: {#_1_select_an_embeddings_interface_implementation_you_can_choose_between}

**OpenAI Embedding**

```xml
<dependency>
   <groupId>org.springframework.ai</groupId>
   <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

**Azure OpenAI Embedding**

Azure OpenAI は OpenAI モジュールによって提供されるため、依存関係は OpenAI と同じです。
[Azure and Microsoft Foundry](../models/openai/azure.md) で説明されているように、Azure デプロイメント用に設定してください。

```xml
<dependency>
 <groupId>org.springframework.ai</groupId>
 <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

**Local Sentence Transformers Embedding**

```xml
<dependency>
 <groupId>org.springframework.ai</groupId>
 <artifactId>spring-ai-starter-model-transformers</artifactId>
</dependency>
```

### 2. Azure (AI Search) Vector Store {#_2_azure_ai_search_vector_store}

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-azure-store</artifactId>
</dependency>
```

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../get-started/project-setup.md#dependency-management)セクションを参照してください。
:::

## 設定プロパティ {#_configuration_properties}

Spring Boot 設定で以下のプロパティを使用して、Azure ベクトルストアをカスタマイズできます。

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

アプリケーション内で Azure の `SearchIndexClient` を設定するには、次のコードを使用できます。

```java
@Bean
public SearchIndexClient searchIndexClient() {
  return new SearchIndexClientBuilder().endpoint(System.getenv("AZURE_AI_SEARCH_ENDPOINT"))
    .credential(new AzureKeyCredential(System.getenv("AZURE_AI_SEARCH_API_KEY")))
    .buildClient();
}
```

ベクトルストアを作成するには、上記のサンプルで作成した `SearchIndexClient` の Bean と、目的の Embeddings インターフェースを実装した Spring AI ライブラリ提供の `EmbeddingModel` をインジェクションして、次のコードを使用できます。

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
フィルター式で使用されるすべてのメタデータキーについて、メタデータフィールド名と型を明示的にリストする必要があります。
上記のリストでは、`TEXT` 型の `country`、`INT64` 型の `year`、`DATE` 型の `activationDate` というフィルター可能なメタデータフィールドを登録しています。

フィルター可能なメタデータフィールドに新しいエントリを追加した場合は、このメタデータを含むドキュメントを（再）アップロード/更新する必要があります。
:::

メインコード内で、いくつかのドキュメントを作成します。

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

すべてが正常に動作すれば、「Spring AI rocks!!」というテキストを含むドキュメントが取得されます。

### メタデータフィルタリング {#_metadata_filtering}

AzureVectorStore でも、汎用的でポータブルな[メタデータフィルター](../../rag/vector-store/filters.md)を活用できます。

例えば、テキスト式言語を使用できます。

```java
vectorStore.similaritySearch(
   SearchRequest.builder()
      .query("The World")
      .topK(TOP_K)
      .similarityThreshold(SIMILARITY_THRESHOLD)
      .filterExpression("country in ['UK', 'NL'] && year >= 2020").build());
```

または、式 DSL を使用してプログラムで記述することもできます。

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

ポータブルなフィルター式は、Azure Search 独自の [OData フィルター](https://learn.microsoft.com/en-us/azure/search/search-query-odata-filter)に自動的に変換されます。
例えば、次のポータブルなフィルター式は、

```sql
country in ['UK', 'NL'] && year >= 2020
```

以下の Azure OData の[フィルター式](https://learn.microsoft.com/en-us/azure/search/search-query-odata-filter)に変換されます。

```graphql
$filter search.in(meta_country, 'UK,NL', ',') and meta_year ge 2020
```

## カスタムフィールド名 {#_custom_field_names}

デフォルトでは、Azure ベクトルストアは Azure AI Search インデックス内で次のフィールド名を使用します。

- `content` - ドキュメントのテキスト用
- `embedding` - ベクトル埋め込み用
- `metadata` - ドキュメントのメタデータ用

ただし、異なるフィールド名を使用している既存の Azure AI Search インデックスを操作する場合、インデックススキーマに合わせてカスタムフィールド名を設定できます。
これにより、既存のインデックスを変更することなく、Spring AI と統合できます。

### ユースケース {#_use_cases}

カスタムフィールド名は、特に次のような場合に役立ちます。

- ***既存のインデックスとの統合***: 組織にすでに確立されたフィールド命名規則（例: `chunk_text`、`vector`、`meta_data`）を持つ Azure AI Search インデックスが存在する場合。
- ***命名標準への準拠***: チームがデフォルトとは異なる特定の命名規則に従っている場合。
- ***他のシステムからの移行***: 別のベクトルデータベースや検索システムから移行しており、一貫したフィールド名を維持したい場合。

### プロパティによる設定 {#_configuration_via_properties}

Spring Boot のアプリケーションプロパティを使用してカスタムフィールド名を設定できます。

```properties
spring.ai.vectorstore.azure.url=${AZURE_AI_SEARCH_ENDPOINT}
spring.ai.vectorstore.azure.api-key=${AZURE_AI_SEARCH_API_KEY}
spring.ai.vectorstore.azure.index-name=my-existing-index
spring.ai.vectorstore.azure.initialize-schema=false

# 既存のインデックススキーマに合わせたカスタムフィールド名
spring.ai.vectorstore.azure.content-field-name=chunk_text
spring.ai.vectorstore.azure.embedding-field-name=vector
spring.ai.vectorstore.azure.metadata-field-name=meta_data
```

::: warning
カスタムフィールド名を持つ既存のインデックスを使用する場合は、Spring AI がデフォルトのスキーマで新しいインデックスを作成しようとするのを防ぐため、`initialize-schema=false` を設定してください。
:::

### ビルダー API による設定 {#_configuration_via_builder_api}

あるいは、ビルダー API を使用してプログラムでカスタムフィールド名を設定することもできます。

```java
@Bean
public VectorStore vectorStore(SearchIndexClient searchIndexClient, EmbeddingModel embeddingModel) {

	return AzureVectorStore.builder(searchIndexClient, embeddingModel)
		.indexName("my-existing-index")
		.initializeSchema(false) // スキーマを作成しない - 既存のインデックスを使用
		// 既存のインデックスに合わせてカスタムフィールド名を設定
		.contentFieldName("chunk_text")
		.embeddingFieldName("vector")
		.metadataFieldName("meta_data")
		.filterMetadataFields(List.of(
			MetadataField.text("category"),
			MetadataField.text("source")))
		.build();
}
```

### 完全な例: 既存のインデックスの操作 {#_complete_example_working_with_existing_index}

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
			.initializeSchema(false) // 既存のインデックスを使用
			// 既存のインデックスのフィールド名にマッピング
			.contentFieldName("document_text")
			.embeddingFieldName("text_vector")
			.metadataFieldName("document_metadata")
			// 既存のスキーマからフィルター可能なメタデータフィールドを定義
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

その後、通常どおりベクトルストアを使用できます。

```java
// カスタムフィールド名を持つ既存のインデックスを使用して検索
List<Document> results = vectorStore.similaritySearch(
	SearchRequest.builder()
		.query("artificial intelligence")
		.topK(5)
		.filterExpression("department == 'Engineering' && year >= 2023")
		.build());

// 結果には 'document_text' フィールドのテキストを持つドキュメントが含まれます
results.forEach(doc -> System.out.println(doc.getText()));
```

### カスタムフィールド名を使用した新規インデックスの作成 {#_creating_new_index_with_custom_field_names}

`initializeSchema=true` を設定することで、カスタムフィールド名を使用して新しいインデックスを作成することもできます。

```java
@Bean
public VectorStore vectorStore(SearchIndexClient searchIndexClient,
		EmbeddingModel embeddingModel) {

	return AzureVectorStore.builder(searchIndexClient, embeddingModel)
		.indexName("new-custom-index")
		.initializeSchema(true) // カスタムフィールド名を持つ新しいインデックスを作成
		.contentFieldName("text_content")
		.embeddingFieldName("content_vector")
		.metadataFieldName("doc_metadata")
		.filterMetadataFields(List.of(
			MetadataField.text("category"),
			MetadataField.text("author")))
		.build();
}
```

これにより、カスタムフィールド名を持つ新しい Azure AI Search インデックスが作成され、最初から独自の命名規則を確立できます。

## ネイティブクライアントへのアクセス {#_accessing_the_native_client}

Azure Vector Store の実装では、`getNativeClient()` メソッドを通じて、基盤となるネイティブの Azure Search クライアント（`SearchClient`）へのアクセスを提供します。

```java
AzureVectorStore vectorStore = context.getBean(AzureVectorStore.class);
Optional<SearchClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    SearchClient client = nativeClient.get();
    // Azure Search 固有の操作にネイティブクライアントを使用
}
```

ネイティブクライアントを使用すると、`VectorStore` インターフェースを通じて公開されていない Azure Search 固有の機能や操作にアクセスできます。