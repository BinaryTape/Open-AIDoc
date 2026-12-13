# Amazon Bedrock Knowledge Base

このセクションでは、事前に設定されたナレッジベース（Knowledge Base）に対して類似度検索を実行するための Amazon Bedrock Knowledge Base `VectorStore` のセットアップ手順について説明します。

[Amazon Bedrock Knowledge Bases](https://docs.aws.amazon.com/bedrock/latest/userguide/knowledge-base.html) は、基底モデル（Foundation Model）をデータソースに接続できるようにするフルマネージド型の RAG（Retrieval-Augmented Generation：検索拡張生成）機能です。他のベクターストアとは異なり、Bedrock Knowledge Base はドキュメントの取り込み（ingestion）、チャンク分割（chunking）、エンベディング（embedding）を内部で処理します。

## 前提条件 {#_prerequisites}

1. Bedrock へのアクセスが有効になっている AWS アカウント
2. 少なくとも1つのデータソースが同期されている、設定済みの Bedrock Knowledge Base
3. 設定済みの AWS 認証情報（環境変数、AWS 設定ファイル、または IAM ロール経由）

::: info
このベクターストアは読み取り専用です。ドキュメントは `add()` や `delete()` メソッドを介してではなく、Knowledge Base のデータソース同期プロセスを通じて管理されます。
:::

## 自動構成 {#_auto_configuration}

Spring AI は、Bedrock Knowledge Base Vector Store 向けの Spring Boot 自動構成（auto-configuration）を提供します。
これを有効にするには、プロジェクトの Maven `pom.xml` ファイルに以下の依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-bedrock-knowledgebase</artifactId>
</dependency>
```

または、Gradle の `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-bedrock-knowledgebase'
}
```

::: tip
Spring AI BOM をビルドファイルに追加するには、[依存関係の管理](../../getting-started.md#dependency-management) セクションを参照してください。
:::

::: info
他のベクターストアとは異なり、Bedrock Knowledge Base は `EmbeddingModel` の Bean を必要としません。Knowledge Base はデータソースの同期中に内部でエンベディングを処理します。
:::

Knowledge Base に接続するには、Spring Boot の `application.properties` 経由で Knowledge Base ID を指定します。

```properties
spring.ai.vectorstore.bedrock-knowledge-base.knowledge-base-id=YOUR_KNOWLEDGE_BASE_ID
spring.ai.vectorstore.bedrock-knowledge-base.region=us-east-1
```

または環境変数を経由して指定します。

```bash
export SPRING_AI_VECTORSTORE_BEDROCK_KNOWLEDGE_BASE_KNOWLEDGE_BASE_ID=YOUR_KNOWLEDGE_BASE_ID
```

これで、アプリケーション内で Vector Store を自動ワイヤリング（auto-wire）できるようになります。

```java
@Autowired VectorStore vectorStore;

// ...

// クエリに類似したドキュメントを取得
List<Document> results = vectorStore.similaritySearch(
    SearchRequest.builder()
        .query("What is the return policy?")
        .topK(5)
        .build());
```

### 設定プロパティ {#_configuration_properties}

Spring Boot の設定で以下のプロパティを使用して、Bedrock Knowledge Base ベクターストアをカスタマイズできます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `spring.ai.vectorstore.bedrock-knowledge-base.knowledge-base-id` | クエリ対象の Bedrock Knowledge Base の ID | - |
| `spring.ai.vectorstore.bedrock-knowledge-base.region` | Bedrock サービスの AWS リージョン | SDK デフォルト |
| `spring.ai.vectorstore.bedrock-knowledge-base.top-k` | 返却する検索結果の件数 | 5 |
| `spring.ai.vectorstore.bedrock-knowledge-base.similarity-threshold` | 最小類似度スコア（0.0 〜 1.0） | 0.0 |
| `spring.ai.vectorstore.bedrock-knowledge-base.search-type` | 検索タイプ：SEMANTIC または HYBRID | null（KB デフォルト） |
| `spring.ai.vectorstore.bedrock-knowledge-base.reranking-model-arn` | Bedrock リランキングモデルの ARN | null（無効） |

## 検索タイプ {#_search_types}

Bedrock Knowledge Base は2つの検索タイプをサポートしています。

- `SEMANTIC` - ベクトル類似度検索のみ（デフォルト）
- `HYBRID` - セマンティック検索とキーワード検索を組み合わせた検索

::: info
HYBRID 検索は OpenSearch ベースのベクターストアでのみ利用可能です。S3 Vectors、Aurora PostgreSQL、およびその他のベクターストアタイプは SEMANTIC 検索のみをサポートします。
:::

```properties
spring.ai.vectorstore.bedrock-knowledge-base.search-type=HYBRID
```

## リランキング {#_reranking}

Bedrock リランキングモデルを有効にすることで、検索の関連性を向上させることができます。

```properties
spring.ai.vectorstore.bedrock-knowledge-base.reranking-model-arn=arn:aws:bedrock:us-west-2::foundation-model/amazon.rerank-v1:0
```

利用可能なリランキングモデル：

- Amazon Rerank 1.0 - us-west-2、ap-northeast-1、ca-central-1、eu-central-1 で利用可能
- Cohere Rerank 3.5 - AWS Marketplace のサブスクリプションが必要

## メタデータフィルタリング {#_metadata_filtering}

Bedrock Knowledge Base ストアでは、汎用的でポータブルな [メタデータフィルター](https://docs.spring.io/spring-ai/reference/api/vectordbs.html#_metadata_filters) を活用できます。

例えば、テキスト式言語を使用できます。

```java
vectorStore.similaritySearch(
    SearchRequest.builder()
        .query("travel policy")
        .topK(5)
        .similarityThreshold(0.5)
        .filterExpression("department == 'HR' && year >= 2024")
        .build());
```

または、`Filter.Expression` DSL を使用してプログラムから記述することもできます。

```java
FilterExpressionBuilder b = new FilterExpressionBuilder();

vectorStore.similaritySearch(
    SearchRequest.builder()
        .query("travel policy")
        .topK(5)
        .filterExpression(b.and(
            b.eq("department", "HR"),
            b.gte("year", 2024)).build())
        .build());
```

### サポートされているフィルター演算子 {#_supported_filter_operators}

| Spring AI | Bedrock | 説明 |
| --- | --- | --- |
| EQ | equals | 等しい |
| NE | notEquals | 等しくない |
| GT | greaterThan | より大きい |
| GTE | greaterThanOrEquals | 以上 |
| LT | lessThan | 未満 |
| LTE | lessThanOrEquals | 以下 |
| IN | in | リストに含まれる |
| NIN | notIn | リストに含まれない |
| AND | andAll | 論理積（AND） |
| OR | orAll | 論理和（OR） |
| NOT | (negation) | 論理否定（NOT） |

::: info
メタデータフィルタリングを行うには、Knowledge Base 内のドキュメントにメタデータ属性が含まれている必要があります。S3 データソースの場合、ドキュメントと同じ場所に `.metadata.json` ファイルを作成してください。
:::

## 手動構成 {#_manual_configuration}

ベクターストアを手動で設定したい場合は、Bean を直接作成して構成できます。

プロジェクトに以下の依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-bedrock-knowledgebase-store</artifactId>
</dependency>
```

::: tip
Spring AI BOM をビルドファイルに追加するには、[依存関係の管理](../../getting-started.md#dependency-management) セクションを参照してください。
:::

### サンプルコード {#_sample_code}

```java
@Bean
public BedrockAgentRuntimeClient bedrockAgentRuntimeClient() {
    return BedrockAgentRuntimeClient.builder()
        .region(Region.US_EAST_1)
        .build();
}

@Bean
public VectorStore vectorStore(BedrockAgentRuntimeClient client) {
    return BedrockKnowledgeBaseVectorStore.builder(client, "YOUR_KNOWLEDGE_BASE_ID")
        .topK(10)
        .similarityThreshold(0.5)
        .searchType(SearchType.SEMANTIC)
        .build();
}
```

その後、ベクターストアを使用します。

```java
List<Document> results = vectorStore.similaritySearch(
    SearchRequest.builder()
        .query("What are the company holidays?")
        .topK(3)
        .build());

for (Document doc : results) {
    System.out.println("Content: " + doc.getText());
    System.out.println("Score: " + doc.getScore());
    System.out.println("Source: " + doc.getMetadata().get("source"));
}
```

## ネイティブクライアントへのアクセス {#_accessing_the_native_client}

Bedrock Knowledge Base Vector Store は、`getNativeClient()` メソッドを介して基盤となるネイティブクライアントへのアクセスを提供します。

```java
BedrockKnowledgeBaseVectorStore vectorStore = context.getBean(BedrockKnowledgeBaseVectorStore.class);
Optional<BedrockAgentRuntimeClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    BedrockAgentRuntimeClient client = nativeClient.get();
    // Bedrock 固有の操作にネイティブクライアントを使用
}
```

## 制限事項 {#_limitations}

- ***読み取り専用（Read-only）***: `add()` および `delete()` メソッドは `UnsupportedOperationException` をスローします。ドキュメントは Knowledge Base のデータソース同期プロセスを通じて管理されます。
- ***HYBRID 検索***: OpenSearch ベースのベクターストアでのみ利用可能です。
- ***リランキングの利用可否***: モデルの利用可否は AWS リージョンによって異なります。

## サポートされているデータソース {#_supported_data_sources}

Bedrock Knowledge Base は複数のデータソースタイプをサポートしています。ソースの場所はドキュメントのメタデータに含まれます。

| データソース | メタデータフィールド | 例 |
| --- | --- | --- |
| S3 | `source` | `s3://bucket/path/document.pdf` |
| Confluence | `source` | `https://confluence.example.com/page/123` |
| SharePoint | `source` | `https://sharepoint.example.com/doc/456` |
| Salesforce | `source` | `https://salesforce.example.com/record/789` |
| Web Crawler | `source` | `https://example.com/page` |
| Custom | `source` | カスタムドキュメント ID |