# Amazon Bedrock Knowledge Base

このセクションでは、事前に設定された Knowledge Base に対して類似度検索を実行するための、Amazon Bedrock Knowledge Base `VectorStore` のセットアップ手順を説明します。

[Amazon Bedrock Knowledge Bases](https://docs.aws.amazon.com/bedrock/latest/userguide/knowledge-base.html) は、基盤モデル（foundation models）をデータソースに接続できるようにする、フルマネージド型の RAG（Retrieval-Augmented Generation: 検索拡張生成）機能です。
他のベクトルストアとは異なり、Bedrock Knowledge Base はドキュメントの取り込み、チャンク分割、および埋め込み（エンベディング）を内部で処理します。

## 前提条件 {#_prerequisites}

1. Bedrock へのアクセスが有効になっている AWS アカウント
2. 少なくとも1つのデータソースが同期されている、設定済みの Bedrock Knowledge Base
3. 設定済みの AWS 認証情報（環境変数、AWS 設定ファイル、または IAM ロール経由）

::: info
このベクトルストアは読み取り専用です。
ドキュメントは `add()` や `delete()` メソッドではなく、Knowledge Base のデータソース同期プロセスを通じて管理されます。
:::

## 自動設定 {#_auto_configuration}

Spring AI は、Bedrock Knowledge Base Vector Store 向けの Spring Boot 自動設定（Auto-configuration）を提供します。
これを有効にするには、プロジェクトの Maven `pom.xml` ファイルに次の依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-bedrock-knowledgebase</artifactId>
</dependency>
```

Gradle の `build.gradle` ビルドファイルの場合は、次を追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-bedrock-knowledgebase'
}
```

::: tip
ビルドファイルへの Spring AI BOM の追加については、[依存関係管理](../../get-started/project-setup.md#dependency-management)セクションを参照してください。
:::

::: info
他のベクトルストアとは異なり、Bedrock Knowledge Base は `EmbeddingModel` Bean を必要としません。
Knowledge Base は、データソースの同期中に内部で埋め込みを処理します。
:::

Knowledge Base に接続するには、Spring Boot の `application.properties` 経由で Knowledge Base ID を指定します。

```properties
spring.ai.vectorstore.bedrock-knowledge-base.knowledge-base-id=YOUR_KNOWLEDGE_BASE_ID
spring.ai.vectorstore.bedrock-knowledge-base.region=us-east-1
```

または環境変数経由で指定します。

```bash
export SPRING_AI_VECTORSTORE_BEDROCK_KNOWLEDGE_BASE_KNOWLEDGE_BASE_ID=YOUR_KNOWLEDGE_BASE_ID
```

これで、アプリケーション内で Vector Store をインジェクション（auto-wire）できるようになります。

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

Bedrock Knowledge Base ベクトルストアをカスタマイズするには、Spring Boot 設定で以下のプロパティを使用できます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `spring.ai.vectorstore.bedrock-knowledge-base.knowledge-base-id` | クエリ対象の Bedrock Knowledge Base の ID | - |
| `spring.ai.vectorstore.bedrock-knowledge-base.region` | Bedrock サービスの AWS リージョン | SDK のデフォルト |
| `spring.ai.vectorstore.bedrock-knowledge-base.top-k` | 返す検索結果の件数 | 5 |
| `spring.ai.vectorstore.bedrock-knowledge-base.similarity-threshold` | 最小類似度スコア（0.0 から 1.0） | 0.0 |
| `spring.ai.vectorstore.bedrock-knowledge-base.search-type` | 検索タイプ：SEMANTIC または HYBRID | null（KB のデフォルト） |
| `spring.ai.vectorstore.bedrock-knowledge-base.reranking-model-arn` | Bedrock リランキングモデルの ARN | null（無効） |

## 検索タイプ {#_search_types}

Bedrock Knowledge Base は、以下の2つの検索タイプをサポートしています。

- `SEMANTIC` - ベクトル類似度検索のみ（デフォルト）
- `HYBRID` - セマンティック検索とキーワード検索の組み合わせ

::: info
HYBRID 検索は、OpenSearch ベースのベクトルストアでのみ利用可能です。
S3 Vectors、Aurora PostgreSQL、その他のベクトルストアタイプは SEMANTIC 検索のみをサポートします。
:::

```properties
spring.ai.vectorstore.bedrock-knowledge-base.search-type=HYBRID
```

## リランキング {#_reranking}

Bedrock リランキングモデルを有効にすることで、検索の関連性を向上させることができます。

```properties
spring.ai.vectorstore.bedrock-knowledge-base.reranking-model-arn=arn:aws:bedrock:us-west-2::foundation-model/amazon.rerank-v1:0
```

利用可能なリランキングモデル:

- Amazon Rerank 1.0 - us-west-2、ap-northeast-1、ca-central-1、eu-central-1 で利用可能
- Cohere Rerank 3.5 - AWS Marketplace のサブスクリプションが必要

## メタデータフィルタリング {#_metadata_filtering}

Bedrock Knowledge Base ストアでは、汎用的でポータブルな[メタデータフィルター](../../rag/vector-store/filters.md)を活用できます。

たとえば、テキスト表現言語を使用できます。

```java
vectorStore.similaritySearch(
    SearchRequest.builder()
        .query("travel policy")
        .topK(5)
        .similarityThreshold(0.5)
        .filterExpression("department == 'HR' && year >= 2024")
        .build());
```

または、`Filter.Expression` DSL を使用してプログラムで構築することもできます。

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
| LT | lessThan | より小さい |
| LTE | lessThanOrEquals | 以下 |
| IN | in | リストに含まれる |
| NIN | notIn | リストに含まれない |
| AND | andAll | 論理積（AND） |
| OR | orAll | 論理和（OR） |
| NOT | (negation) | 論理否定（NOT） |

::: info
メタデータフィルタリングを使用するには、Knowledge Base 内のドキュメントにメタデータ属性が付与されている必要があります。
S3 データソースの場合は、ドキュメントと同じ場所に `.metadata.json` ファイルを作成します。
:::

## 手動設定 {#_manual_configuration}

ベクトルストアを手動で設定したい場合は、Bean を直接作成することで設定できます。

プロジェクトに以下の依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-bedrock-knowledgebase-store</artifactId>
</dependency>
```

::: tip
ビルドファイルへの Spring AI BOM の追加については、[依存関係管理](../../get-started/project-setup.md#dependency-management)セクションを参照してください。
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

その後、ベクトルストアを使用します。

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

Bedrock Knowledge Base Vector Store では、`getNativeClient()` メソッドを通じて基盤底層のネイティブクライアントにアクセスできます。

```java
BedrockKnowledgeBaseVectorStore vectorStore = context.getBean(BedrockKnowledgeBaseVectorStore.class);
Optional<BedrockAgentRuntimeClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    BedrockAgentRuntimeClient client = nativeClient.get();
    // Bedrock 固有の操作にネイティブクライアントを使用
}
```

## 制限事項 {#_limitations}

- ***読み取り専用***: `add()` および `delete()` メソッドは `UnsupportedOperationException` をスローします。
  ドキュメントは、Knowledge Base のデータソース同期プロセスを通じて管理されます。
- ***HYBRID 検索***: OpenSearch ベースのベクトルストアでのみ利用可能です。
- ***リランキングの利用可否***: モデルの利用可否は AWS リージョンによって異なります。

## サポートされているデータソース {#_supported_data_sources}

Bedrock Knowledge Base は複数のデータソースタイプをサポートしています。
ソースの場所はドキュメントのメタデータに含まれます。

| データソース | メタデータフィールド | 例 |
| --- | --- | --- |
| S3 | `source` | `s3://bucket/path/document.pdf` |
| Confluence | `source` | `https://confluence.example.com/page/123` |
| SharePoint | `source` | `https://sharepoint.example.com/doc/456` |
| Salesforce | `source` | `https://salesforce.example.com/record/789` |
| Web クローラー | `source` | `https://example.com/page` |
| カスタム | `source` | カスタムドキュメント ID |