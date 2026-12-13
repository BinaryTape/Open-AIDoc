---
title: "ベクトルデータベース"
---

# ベクトルデータベース {#_title}

ベクトルデータベース（Vector Database）は、AIアプリケーションにおいて不可欠な役割を果たす特殊なタイプのデータベースです。

ベクトルデータベースにおけるクエリは、従来のリレーショナルデータベースとは異なります。
完全一致の代わりに、類似度検索（Similarity Search）を実行します。
クエリとしてベクトルが渡されると、ベクトルデータベースはクエリベクトルに「類似した」ベクトルを返します。
この類似性が概念的にどのように計算されるかの詳細については、[ベクトルの類似性](./vectordbs/understand-vectordbs.md#vectordbs-similarity)で説明されています。

ベクトルデータベースは、データをAIモデルと統合するために使用されます。
利用における最初のステップは、データをベクトルデータベースにロードすることです。
その後、ユーザーのクエリがAIモデルに送信される際に、まず類似したドキュメントのセットが取得されます。
これらのドキュメントはユーザーの質問に対するコンテキストとして機能し、ユーザーのクエリとともにAIモデルに送信されます。
この手法は[検索拡張生成（RAG: Retrieval Augmented Generation）](../concepts.md#concept-rag)として知られています。

以降のセクションでは、複数のベクトルデータベース実装を使用するためのSpring AIインターフェースと、いくつかの高レベルな使用例について説明します。

最後のセクションは、ベクトルデータベースにおける類似度検索の基礎となるアプローチを解明することを目的としています。

## APIの概要 {#api-overview}

このセクションは、Spring AIフレームワーク内の `VectorStore` インターフェースおよび関連クラスのガイドとして機能します。

Spring AIは、`VectorStore` インターフェースと、その読み取り専用の対応物である `VectorStoreRetriever` インターフェースを通じて、ベクトルデータベースと対話するための抽象化されたAPIを提供します。

### VectorStoreRetriever インターフェース {#_vectorstoreretriever_interface}

Spring AIは、ドキュメントの取得機能のみを公開する `VectorStoreRetriever` と呼ばれる読み取り専用インターフェースを提供します。

```java
@FunctionalInterface
public interface VectorStoreRetriever {

    List<Document> similaritySearch(SearchRequest request);

    default List<Document> similaritySearch(String query) {
        return this.similaritySearch(SearchRequest.builder().query(query).build());
    }

    default List<Document> similaritySearch(float[] queryEmbedding, SearchRequest request) { ... }
}
```

この関数型インターフェースは、変更操作を実行することなくベクトルストアからドキュメントを取得するだけでよいユースケース向けに設計されています。ドキュメント取得に必要な機能のみを公開することで、最小権限の原則に従っています。

### VectorStore インターフェース {#_vectorstore_interface}

`VectorStore` インターフェースは `VectorStoreRetriever` を拡張し、変更機能を追加します。

```java
public interface VectorStore extends DocumentWriter, VectorStoreRetriever {

    default String getName() {
		return this.getClass().getSimpleName();
	}

    void add(List<Document> documents);

    default void upsert(List<EmbeddedDocument> entries) { ... }

    void delete(List<String> idList);

    void delete(Filter.Expression filterExpression);

    default void delete(String filterExpression) { ... }

    default <T> Optional<T> getNativeClient() {
		return Optional.empty();
	}
}
```

`VectorStore` インターフェースは読み取り操作と書き込み操作の両方を組み合わせ、ベクトルデータベース内のドキュメントの追加、削除、および検索を可能にします。
`add` は自動的に埋め込み（Embedding）を計算しますが、`upsert` は独自に提供したものを書き込みます。[ユーザー提供の埋め込みの書き込み](#writing-precomputed-embeddings)を参照してください。

### SearchRequest ビルダー {#_searchrequest_builder}

```java
public class SearchRequest {

	public static final double SIMILARITY_THRESHOLD_ACCEPT_ALL = 0.0;

	public static final int DEFAULT_TOP_K = 4;

	private String query = "";

	private int topK = DEFAULT_TOP_K;

	private double similarityThreshold = SIMILARITY_THRESHOLD_ACCEPT_ALL;

	@Nullable
	private Filter.Expression filterExpression;

    public static Builder from(SearchRequest originalSearchRequest) {
		return builder().query(originalSearchRequest.getQuery())
			.topK(originalSearchRequest.getTopK())
			.similarityThreshold(originalSearchRequest.getSimilarityThreshold())
			.filterExpression(originalSearchRequest.getFilterExpression());
	}

	public static class Builder {

		private final SearchRequest searchRequest = new SearchRequest();

		public Builder query(String query) {
			Assert.notNull(query, "Query can not be null.");
			this.searchRequest.query = query;
			return this;
		}

		public Builder topK(int topK) {
			Assert.isTrue(topK >= 0, "TopK should be positive.");
			this.searchRequest.topK = topK;
			return this;
		}

		public Builder similarityThreshold(double threshold) {
			Assert.isTrue(threshold >= 0 && threshold <= 1, "Similarity threshold must be in [0,1] range.");
			this.searchRequest.similarityThreshold = threshold;
			return this;
		}

		public Builder similarityThresholdAll() {
			this.searchRequest.similarityThreshold = 0.0;
			return this;
		}

		public Builder filterExpression(@Nullable Filter.Expression expression) {
			this.searchRequest.filterExpression = expression;
			return this;
		}

		public Builder filterExpression(@Nullable String textExpression) {
			this.searchRequest.filterExpression = (textExpression != null)
					? new FilterExpressionTextParser().parse(textExpression) : null;
			return this;
		}

		public SearchRequest build() {
			return this.searchRequest;
		}

	}

	public String getQuery() {...}
	public int getTopK() {...}
	public double getSimilarityThreshold() {...}
	public Filter.Expression getFilterExpression() {...}
}

```

ベクトルデータベースにデータを挿入するには、データを `Document` オブジェクト内にカプセル化します。
`Document` クラスは、PDFやWordドキュメントなどのデータソースからのコンテンツをカプセル化し、文字列として表現されるテキストを含みます。
また、ファイル名などの詳細を含むキー・バリューペア形式のメタデータも保持します。

ベクトルデータベースへの挿入時に、テキストコンテンツは埋め込みモデル（Embedding Model）を使用して、ベクトル埋め込みとして知られる数値配列（`float[]`）に変換されます。[Word2Vec](https://en.wikipedia.org/wiki/Word2vec)、[GLoVE](https://en.wikipedia.org/wiki/GloVe_(machine_learning))、[BERT](https://en.wikipedia.org/wiki/BERT_(language_model))などの埋め込みモデル、またはOpenAIの `text-embedding-ada-002` を使用して、単語、文、または段落をこれらのベクトル埋め込みに変換します。

ベクトルデータベースの役割は、これらの埋め込みを保存し、類似度検索を容易にすることです。ベクトルデータベース自体は埋め込みを生成しません。ベクトル埋め込みを作成するには、`EmbeddingModel` を利用する必要があります。

インターフェースの `similaritySearch` メソッドを使用すると、指定されたクエリ文字列に類似したドキュメントを取得できます。これらのメソッドは、次のパラメーターを使用して細かく調整できます。

- `k`: 返す類似ドキュメントの最大数を指定する整数。これは多くの場合、「top K」検索または「K近傍法」（KNN）と呼ばれます。
- `threshold`: 0から1の範囲のdouble値。1に近い値ほど高い類似性を示します。デフォルトでは、例えばしきい値を0.75に設定した場合、この値を超える類似度を持つドキュメントのみが返されます。
- `Filter.Expression`: SQLの「where」句と同様に機能する流暢なDSL（ドメイン固有言語）式を渡すために使用されるクラス。ただし、`Document` のメタデータキー・バリューペアにのみ適用されます。
- `filterExpression`: フィルター式を文字列として受け入れるANTLR4ベースの外部DSL。たとえば、country、year、`isActive` などのメタデータキーがある場合、`country == 'UK' && year >= 2020 && isActive == true` のような式を使用できます。

`Filter.Expression` の詳細については、[メタデータフィルター](#metadata-filters)セクションを参照してください。

## スキーマの初期化 {#_schema_initialization}

一部のベクトルストアでは、使用する前にバックエンドスキーマを初期化する必要があります。
デフォルトでは自動的に初期化されません。
適切なコンストラクター引数に `boolean` を渡すか、Spring Bootを使用している場合は `application.properties` または `application.yml` で適切な `initialize-schema` プロパティを `true` に設定して、オプトインする必要があります。
具体的なプロパティ名については、使用しているベクトルストアのドキュメントを確認してください。

## バッチ処理戦略 {#_batching_strategy}

ベクトルストアを扱う際、多数のドキュメントを埋め込む必要があることがよくあります。
すべてのドキュメントを一度に埋め込む単一の呼び出しを行うのは簡単そうに見えますが、このアプローチは問題を引き起こす可能性があります。
埋め込みモデルはテキストをトークンとして処理し、コンテキストウィンドウサイズと呼ばれることが多い最大トークン制限を持っています。
この制限により、単一の埋め込みリクエストで処理できるテキストの量が制限されます。
1回の呼び出しで過剰なトークンを埋め込もうとすると、エラーが発生したり、埋め込みが切り捨てられたりする可能性があります。

このトークン制限に対処するため、Spring AIはバッチ処理戦略を実装しています。
このアプローチでは、ドキュメントの大規模なセットを、埋め込みモデルの最大コンテキストウィンドウ内に収まる小さなバッチに分割します。
バッチ処理はトークン制限の問題を解決するだけでなく、パフォーマンスの向上やAPIレート制限のより効率的な使用にもつながります。

Spring AIは `BatchingStrategy` インターフェースを通じてこの機能を提供し、トークン数に基づいてドキュメントをサブバッチで処理できるようにします。

コアとなる `BatchingStrategy` インターフェースは次のように定義されています。

```java
public interface BatchingStrategy {
    List<List<Document>> batch(List<Document> documents);
}
```

このインターフェースは、ドキュメントのリストを受け取り、ドキュメントバッチのリストを返す単一のメソッド `batch` を定義します。

### デフォルト実装 {#_default_implementation}

Spring AIは、`TokenCountBatchingStrategy` と呼ばれるデフォルト実装を提供します。
この戦略はトークン数に基づいてドキュメントをバッチ処理し、各バッチが計算された最大入力トークン数を超えないようにします。

`TokenCountBatchingStrategy` の主な機能：

1. デフォルトの上限として [OpenAIの最大入力トークン数](https://platform.openai.com/docs/guides/embeddings/embedding-models) (8191) を使用します。
2. 潜在的なオーバーヘッドのためのバッファを提供するために、予備パーセンテージ（デフォルトは10%）を組み込みます。
3. 実際の最大入力トークン数を次のように計算します: `actualMaxInputTokenCount = originalMaxInputTokenCount * (1 - RESERVE_PERCENTAGE)`

この戦略は、各ドキュメントのトークン数を見積もり、最大入力トークン数を超えないようにバッチにグループ化し、単一のドキュメントがこの制限を超えた場合は例外をスローします。

また、特定の要件に合わせて `TokenCountBatchingStrategy` をカスタマイズすることもできます。これは、Spring Bootの `@Configuration` クラスでカスタムパラメーターを指定して新しいインスタンスを作成することで実現できます。

カスタム `TokenCountBatchingStrategy` Beanを作成する方法の例を次に示します。

```java
@Configuration
public class EmbeddingConfig {
    @Bean
    public BatchingStrategy customTokenCountBatchingStrategy() {
        return new TokenCountBatchingStrategy(
            EncodingType.CL100K_BASE,  // エンコーディングタイプを指定
            8000,                      // 最大入力トークン数を設定
            0.1                        // 予備パーセンテージを設定
        );
    }
}
```

この設定では：

1. `EncodingType.CL100K_BASE`: トークン化に使用されるエンコーディングタイプを指定します。このエンコーディングタイプは、`JTokkitTokenCountEstimator` がトークン数を正確に見積もるために使用されます。
2. `8000`: 最大入力トークン数を設定します。この値は、埋め込みモデルの最大コンテキストウィンドウサイズ以下である必要があります。
3. `0.1`: 予備パーセンテージを設定します。最大入力トークン数から予約するトークンの割合です。これにより、処理中に発生する可能性のあるトークン数の増加に対するバッファが作成されます。

デフォルトでは、このコンストラクターはコンテンツのフォーマットに `Document.DEFAULT_CONTENT_FORMATTER` を使用し、メタデータの処理に `MetadataMode.NONE` を使用します。これらのパラメーターをカスタマイズする必要がある場合は、追加のパラメーターを持つ完全なコンストラクターを使用できます。

定義されると、このカスタム `TokenCountBatchingStrategy` Beanはアプリケーション内の `EmbeddingModel` 実装によって自動的に使用され、デフォルトの戦略を置き換えます。

`TokenCountBatchingStrategy` は内部で `TokenCountEstimator`（具体的には `JTokkitTokenCountEstimator`）を使用して、効率的なバッチ処理のためのトークン数を計算します。これにより、指定されたエンコーディングタイプに基づいた正確なトークン推定が保証されます。

さらに、`TokenCountBatchingStrategy` は、`TokenCountEstimator` インターフェースの独自の実装を渡すことができる柔軟性を提供します。この機能により、特定のニーズに合わせたカスタムトークンカウント戦略を使用できます。例：

```java
TokenCountEstimator customEstimator = new YourCustomTokenCountEstimator();
TokenCountBatchingStrategy strategy = new TokenCountBatchingStrategy(
		this.customEstimator,
    8000,  // maxInputTokenCount
    0.1,   // reservePercentage
    Document.DEFAULT_CONTENT_FORMATTER,
    MetadataMode.NONE
);
```

### 自動切り捨ての操作 {#_working_with_auto_truncation}

Vertex AI テキスト埋め込みなどの一部の埋め込みモデルは、`auto_truncate` 機能をサポートしています。有効にすると、モデルは最大サイズを超えるテキスト入力を自動的に切り捨てて処理を続行します。無効にすると、大きすぎる入力に対して明示的なエラーをスローします。

バッチ処理戦略で自動切り捨てを使用する場合、モデルの実際の最大値よりもはるかに大きい入力トークン数でバッチ処理戦略を構成する必要があります。これにより、バッチ処理戦略が大きなドキュメントに対して例外を発生させるのを防ぎ、埋め込みモデルが内部で切り捨てを処理できるようになります。

#### 自動切り捨ての設定 {#_configuration_for_auto_truncation}

自動切り捨てを有効にする場合は、バッチ処理戦略の最大入力トークン数をモデルの実際の制限よりもはるかに高く設定します。これにより、バッチ処理戦略が大きなドキュメントに対して例外を発生させるのを防ぎ、埋め込みモデルが内部で切り捨てを処理できるようになります。

以下は、自動切り捨てとカスタム `BatchingStrategy` を指定してVertex AIを使用し、それらをPgVectorStoreで使用するための設定例です。

```java
@Configuration
public class AutoTruncationEmbeddingConfig {

    @Bean
    public VertexAiTextEmbeddingModel vertexAiEmbeddingModel(
            VertexAiEmbeddingConnectionDetails connectionDetails) {

        VertexAiTextEmbeddingOptions options = VertexAiTextEmbeddingOptions.builder()
                .model(VertexAiTextEmbeddingOptions.DEFAULT_MODEL_NAME)
                .autoTruncate(true)  // 自動切り捨てを有効化
                .build();

        return new VertexAiTextEmbeddingModel(connectionDetails, options);
    }

    @Bean
    public BatchingStrategy batchingStrategy() {
        // 埋め込みモデルで自動切り捨てが有効になっている場合のみ、高いトークン制限を使用してください。
        // モデルが実際にサポートしている数よりもはるかに高いトークン数を設定します
        // （例: Vertex AIが最大20,000までしかサポートしていない場合に132,900など）
        return new TokenCountBatchingStrategy(
                EncodingType.CL100K_BASE,
                132900,  // 人為的に高く設定した制限値
                0.1      // 10%の予備
        );
    }

    @Bean
    public VectorStore vectorStore(JdbcTemplate jdbcTemplate, EmbeddingModel embeddingModel, BatchingStrategy batchingStrategy) {
        return PgVectorStore.builder(jdbcTemplate, embeddingModel)
            // その他のプロパティはここでは省略
            .build();
    }
}
```

この設定では：

1. 埋め込みモデルで自動切り捨てが有効になっており、サイズ超過の入力を適切に処理できるようになっています。
2. バッチ処理戦略は、実際のモデル制限（20,000）よりもはるかに大きい、人為的に高いトークン制限（132,900）を使用します。
3. ベクトルストアは、構成された埋め込みモデルとカスタム `BatchingStrategy` Beanを使用します。

#### これが機能する理由 {#_why_this_works}

このアプローチが機能する理由は次のとおりです。

1. `TokenCountBatchingStrategy` は単一のドキュメントが構成された最大値を超えているかどうかをチェックし、超えている場合は `IllegalArgumentException` をスローします。
2. バッチ処理戦略で非常に高い制限を設定することにより、このチェックが決して失敗しないようにします。
3. モデルの制限を超えるドキュメントまたはバッチは自動的に切り捨てられ、埋め込みモデルの自動切り捨て機能によって処理されます。

#### ベストプラクティス {#_best_practices}

自動切り捨てを使用する場合：

- バッチ処理戦略からの早期例外を回避するために、バッチ処理戦略の最大入力トークン数をモデルの実際の制限の少なくとも5〜10倍に設定します。
- 埋め込みモデルからの切り捨て警告がないかログを監視します（注: すべてのモデルが切り捨てイベントをログに記録するわけではありません）。
- サイレントな切り捨てが埋め込みの品質に与える影響を考慮します。
- サンプルドキュメントでテストして、切り捨てられた埋め込みが要件を満たしていることを確認します。
- これは非標準的な設定であるため、将来のメンテナのためにこの設定を文書化しておきます。

::: danger
自動切り捨てによってエラーは回避されますが、不完全な埋め込みになる可能性があります。長いドキュメントの末尾にある重要な情報が失われる恐れがあります。アプリケーションですべてのコンテンツを埋め込む必要がある場合は、埋め込む前にドキュメントをより小さなチャンクに分割してください。
:::

#### Spring Bootの自動構成 {#_spring_boot_auto_configuration}

Spring Bootの自動構成を使用している場合は、Spring AIに付属するデフォルトの戦略をオーバーライドするために、カスタムの `BatchingStrategy` Beanを提供する必要があります。

```java
@Bean
public BatchingStrategy customBatchingStrategy() {
    // このBeanがデフォルトのBatchingStrategyをオーバーライドします
    return new TokenCountBatchingStrategy(
            EncodingType.CL100K_BASE,
            132900,  // モデルの実際の制限よりもはるかに大きい値
            0.1
    );
}
```

アプリケーションコンテキストにこのBeanが存在すると、すべてのベクトルストアで使用されるデフォルトのバッチ処理戦略が自動的に置き換えられます。

### カスタム実装 {#_custom_implementation}

`TokenCountBatchingStrategy` は堅牢なデフォルト実装を提供しますが、特定のニーズに合わせてバッチ処理戦略をカスタマイズできます。
これは、Spring Bootの自動構成を通じて行うことができます。

バッチ処理戦略をカスタマイズするには、Spring Bootアプリケーションで `BatchingStrategy` Beanを定義します。

```java
@Configuration
public class EmbeddingConfig {
    @Bean
    public BatchingStrategy customBatchingStrategy() {
        return new CustomBatchingStrategy();
    }
}
```

このカスタム `BatchingStrategy` は、アプリケーション内の `EmbeddingModel` 実装によって自動的に使用されます。

::: info
Spring AIでサポートされているベクトルストアは、デフォルトの `TokenCountBatchingStrategy` を使用するように構成されています。
:::

## VectorStore の実装 {#_vectorstore_implementations}

以下は、`VectorStore` インターフェースの利用可能な実装です。

- [Azure Vector Search](./vectordbs/azure.md) - [Azure](https://learn.microsoft.com/en-us/azure/search/vector-search-overview) ベクトルストア。
- [Apache Cassandra](./vectordbs/apache-cassandra.md) - [Apache Cassandra](https://cassandra.apache.org/doc/latest/cassandra/vector-search/overview.html) ベクトルストア。
- [Chroma Vector Store](./vectordbs/chroma.md) - [Chroma](https://www.trychroma.com/) ベクトルストア。
- [Elasticsearch Vector Store](./vectordbs/elasticsearch.md) - [Elasticsearch](https://www.elastic.co/) ベクトルストア。
- [GemFire Vector Store](./vectordbs/gemfire.md) - [GemFire](https://tanzu.vmware.com/content/blog/vmware-gemfire-vector-database-extension) ベクトルストア。
- [MariaDB Vector Store](./vectordbs/mariadb.md) - [MariaDB](https://mariadb.com/) ベクトルストア。
- [Milvus Vector Store](./vectordbs/milvus.md) - [Milvus](https://milvus.io/) ベクトルストア。
- [MongoDB Atlas Vector Store](./vectordbs/mongodb.md) - [MongoDB Atlas](https://www.mongodb.com/atlas/database) ベクトルストア。
- [Neo4j Vector Store](./vectordbs/neo4j.md) - [Neo4j](https://neo4j.com/) ベクトルストア。
- [OpenSearch Vector Store](./vectordbs/opensearch.md) - [OpenSearch](https://opensearch.org/platform/search/vector-database.html) ベクトルストア。
- [Oracle Vector Store](./vectordbs/oracle.md) - [Oracle Database](https://docs.oracle.com/en/database/oracle/oracle-database/23/vecse/overview-ai-vector-search.html) ベクトルストア。
- [PgVector Store](./vectordbs/pgvector.md) - [PostgreSQL/PGVector](https://github.com/pgvector/pgvector) ベクトルストア。
- [Pinecone Vector Store](./vectordbs/pinecone.md) - [Pinecone](https://www.pinecone.io/) ベクトルストア。
- [Qdrant Vector Store](./vectordbs/qdrant.md) - [Qdrant](https://www.qdrant.tech/) ベクトルストア。
- [Redis Vector Store](./vectordbs/redis.md) - [Redis](https://redis.io/) ベクトルストア。
- [Typesense Vector Store](./vectordbs/typesense.md) - [Typesense](https://typesense.org/docs/0.24.0/api/vector-search.html) ベクトルストア。
- [Weaviate Vector Store](./vectordbs/weaviate.md) - [Weaviate](https://weaviate.io/) ベクトルストア。
- [S3 Vector Store](./vectordbs/s3-vector-store.md) - [AWS S3](https://aws.amazon.com/s3/features/vectors/) ベクトルストア。
- [SimpleVectorStore](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-vector-store/src/main/java/org/springframework/ai/vectorstore/SimpleVectorStore.java) - テスト目的のみに適した、シンプルなベクトルストレージの実装。

::: info
Azure Cosmos DBベクトルストアのサポートは、Azure Cosmos DBチームによって保守されている外部モジュールとして利用可能です。
詳細については、[azurecosmosdb.github.io/spring-ai/docs/index.html](https://azurecosmosdb.github.io/spring-ai/docs/index.html) を参照してください。
:::

::: warning
`SimpleVectorStore` 実装は本番環境での使用を目的として設計されておらず、テストまたはデモンストレーション目的でのみ使用する必要があります。
:::

将来のリリースでさらに多くの実装がサポートされる可能性があります。

Spring AIでサポートが必要なベクトルデータベースがある場合は、GitHubでIssueを開くか、実装を含むPull Requestを送信してください。

各 `VectorStore` 実装の詳細については、本章の各サブセクションを参照してください。

## 使用例 {#_example_usage}

ベクトルデータベース用の埋め込みを計算するには、使用する高レベルAIモデルに一致する埋め込みモデルを選択する必要があります。

たとえば、OpenAIのChatGPTでは、`OpenAiEmbeddingModel` と `text-embedding-ada-002` という名前のモデルを使用します。

OpenAI用のSpring Boot Starterの自動構成により、依存性注入用として `EmbeddingModel` の実装がSpringアプリケーションコンテキストで使用可能になります。

### ベクトルストアへの書き込み {#_writing_to_a_vector_store}

ベクトルストアにデータをロードする一般的な使い方は、まずSpring AIの `Document` クラスにデータをロードし、次に `VectorStore` インターフェースの `add` メソッドを呼び出すという、バッチ的なジョブで行われます。

ベクトルデータベースにロードしたいデータを含むJSONファイルを表すソースファイルへの `String` 参照がある場合、Spring AIの `JsonReader` を使用してJSON内の特定のフィールドを読み込み、それらを小さなピースに分割して、ベクトルストア実装に渡します。
`VectorStore` 実装は埋め込みを計算し、JSONと埋め込みをベクトルデータベースに保存します。

```java
@Autowired
VectorStore vectorStore;

void load(String sourceFile) {
    JsonReader jsonReader = new JsonReader(new FileSystemResource(sourceFile),
            "price", "name", "shortDescription", "description", "tags");
    List<Document> documents = jsonReader.get();
    this.vectorStore.add(documents);
}
```

`add` は自動的に埋め込みを計算します。
すでにベクトルがある場合は、代わりに `upsert` を使用してそのまま書き込みます。[ユーザー提供の埋め込みの書き込み](#writing-precomputed-embeddings)を参照してください。

### ユーザー提供の埋め込みの書き込み {#writing-precomputed-embeddings}

`add` はストアの埋め込みモデルを使用して、ストア内のすべてのドキュメントの埋め込みを計算します。
プロバイダーのバッチAPIが夜間に半額で計算した場合、別のチームが埋め込みパイプラインを所有している場合、またはテキストとベクトルを一緒にエクスポートするシステムから移行する場合など、すでにベクトルが存在し、何も再埋め込みせずに書き込みたい場合があります。
そうしたケース向けに、`VectorStore` インターフェースは `upsert` を提供しています。これは `EmbeddedDocument` 内でペアになったドキュメントとベクトルを受け取り、自身では埋め込みを一切行いません。

```java
public record EmbeddedDocument(Document document, float[] embedding) {
}
```

名前が示すように、`upsert` はIDによって置換します。同じIDを再度書き込むと、重複を追加するのではなく既存の行が上書きされます。
これにより、安定したIDでの再実行が安全になり、障害後に再試行される可能性のある取り込みジョブに役立ちます。

```java
@Autowired
VectorStore vectorStore;

// 他の場所で計算したベクトル
float[] embedding = ...;
Document document = new Document("8f14e45f-ceea-467a-9a3e-5b1c2d6f7a90", "some text",
        Map.of("source", "manual"));

this.vectorStore.upsert(List.of(new EmbeddedDocument(document, embedding)));
```

::: info
一部のストアではドキュメントIDに制約があります。
QdrantはUUIDを必要とし、`PgVectorStore` は `idType` を設定しない限りUUID列にIDを格納するため、これらでは任意の文字列を使用すると失敗します。
独自の一意なキーからUUIDを導出する（たとえば `UUID.nameUUIDFromBytes(key.getBytes(UTF_8))`）ことで、実行間でIDの一貫性が保たれ、再実行時に2つ目の行が追加されるのではなく既存の行が置換されるようになります。
:::

`upsert` 経由でプレーンテキストを書き込むには、まず埋め込みを行ってからその結果を渡します。

```java
@Autowired
EmbeddingModel embeddingModel;

float[] vector = this.embeddingModel.embed(document);
this.vectorStore.upsert(List.of(new EmbeddedDocument(document, vector)));
```

`upsert` はストアごとのオプトインです。デフォルトの実装は `UnsupportedOperationException` をスローするため、実装されて初めてストアでサポートされます。
pgvector、Redis、Elasticsearch、Qdrant、OpenSearch、Chroma、MariaDB、MongoDB Atlas、Typesense、Neo4j、Couchbaseで利用可能であり、今後さらに多くのストアが対応予定です。
`AbstractObservationVectorStore` を拡張するカスタムストアは、`doUpsert` を実装し、`supportsUpsert()` をオーバーライドして `true` を返すことでオプトインします。クエリ埋め込みによる検索の場合、そのペアは `doSimilaritySearch(float[], SearchRequest)` と `supportsQueryEmbeddingSearch()` です。
`EmbeddedDocument` は、空のベクトル、または `NaN` や無限大を含むベクトルを拒否します。これは、管理外のパイプラインからベクトルが提供される場合に知っておく価値があります。そうでない場合、`NaN` は失敗せずに距離計算を破壊してしまうためです。
一部のストア（RedisやQdrantなど）は、コサイン類似度のためにベクトルを正規化するため、ストアが保持するベクトルは、向きは同じでも書き込んだものと長さが異なる場合があります。
検索には影響しませんが、ストアのネイティブクライアントから元の正確なベクトルを読み戻すことに依存しないでください。
ストアが自身のインデックス次元を認識している場合、書き込みを行う前にバッチ内のすべてのベクトルをチェックするため、サイズの異なるベクトルは早期に失敗し、部分的な書き込みを防ぐことができます。
ストアはその次元を設定された `dimensions` 値から算出するか、それ以外の場合は既存のインデックス、テーブル、またはコレクションから読み取ります。
ストア自身がインデックスを作成する必要がある場合にのみ埋め込みモデルに幅を問い合わせ、すでに存在するインデックスに対してベクトルをチェックするためにモデルに問い合わせることはありません。既存のインデックスの幅についてはモデルの幅からは何も分からないためです。
したがって、既存のインデックスへのアップサートのみを行うアプリケーション、または `dimensions` を設定しているアプリケーションは、埋め込みモデルと通信することはなく、モデルに到達できる必要もありません。
現時点でインデックスが読み取れないなどの理由で次元を特定できない場合、チェックはデータベースに委ねられ、データベース自身のエラーでベクトルが拒否されます。
ストアは次の呼び出し時に次元の再読み込みを試みます。
サイズ指定なしで単純な `vector` として宣言されたpgvectorの列は任意の幅を受け入れるため、そこでもチェックは行われません。
Redisはチェックをデータベースに委ねることができません。サイズの異なるベクトルも問題なく保存し、二度と見つけることができなくなるため、代わりに `RedisVectorStore` が書き込みを拒否します。
次元が一度認識されるとストアはそれを記憶するため、異なる幅でインデックスを再作成した後は新しいストアインスタンスを作成してください。

ベクトルはストアの外部から提供されるため、インデックスとの整合性を保つ責任はユーザー側にあります。
次の3つを一致させる必要があり、自動でチェックされるのは最初の1つだけです。

- **幅（Width）**

  使用する埋め込みモデルによって幅が決まり、インデックスも同じ幅で作成されている必要があります（例: ストアビルダーの `dimensions(1024)` や、マッピングが1024と記載された事前作成済みインデックスなど）。
  不一致があると最初の書き込みで失敗します。

- **ベクトル空間（Vector space）**

  どのモデルが行を生成したかは記録されないため、あるモデルで書き込まれ、別の埋め込み空間のモデルで検索されたベクトルは、エラーは発生しないもののもっともらしく見えて意味のない結果を返します。
  モデル名とバージョンをメタデータに書き込むことにはコストがかからず、後で参照する際にその行が実際に何を保持しているかがわかります。

- **クエリ側（The query side）**

  クエリテキストを使用した `similaritySearch` は、ストア自身の `EmbeddingModel` でクエリを埋め込むため、そのモデルはアップサートしたものと同じ空間かつ同じ幅のベクトルを生成する必要があります。
  ストアのモデルを関与させないようにするには、同じモデルを使用してクエリを独自に埋め込み、そのベクトルで検索します。[ユーザー提供のクエリ埋め込みによる検索](#searching-with-precomputed-embeddings)を参照してください。

### 非テキストまたはサイズ超過コンテンツのインデックス作成 {#_indexing_non_text_or_oversized_content}

テキストの場合、ストアはドキュメントとそのベクトルを1つの行にまとめて保持します。検索はベクトルに一致し、テキストを返します。
マルチモーダルモデルはこの前提を覆します。画像、ビデオセグメント、音声クリップに対して検索可能なベクトルを提供しますが、コンテンツ自体はS3、CDN、またはデータベースに存在し、行に配置するテキストはありません。
チャンクがインデックスされた記事全体など、行に対して単純に大きすぎるテキストにも同じことが当てはまります。

その場合、行にはコンテンツ以外のすべて（ID、メタデータ、ベクトル、およびコンテンツが存在する場所へのポインター）が保持されます。
ポインターは `DocumentMetadata.CONTENT_REF` の下のメタデータに格納され、ストアがこれを解釈することはありません。これは、アプリケーションのみが解決するS3 URI、CDN URL、またはデータベースキーです。
このような行は、マルチモーダルモデルからのベクトルを独自に提供するため、`upsert` を使用して書き込まれます。

```java
byte[] frame = ...;                                 // 画像/ビデオ/音声のバイトデータ
float[] embedding = multimodalModel.embed(frame);   // マルチモーダルモデル

String key = "video-42/frame-4711";

Document reference = Document.builder()
    // 安定したUUID形式であるため、再実行時にこの行が置換される
    .id(UUID.nameUUIDFromBytes(key.getBytes(UTF_8)).toString())
    .text("")                                       // 空: コンテンツは別の場所に存在
    .metadata(DocumentMetadata.CONTENT_REF.value(), "s3://media/video-42.mp4#t=4711")
    .metadata("camera", "north-gate")               // 他の行と同様にフィルタリング可能
    .build();

this.vectorStore.upsert(List.of(new EmbeddedDocument(reference, embedding)));
```

::: info
空のテキストはドキュメントを有効にするためのものであり、コンテンツではありません。`CONTENT_REF` を持つドキュメントは、`isText()` がtrueを報告したとしても参照行です。`upsert` がテキストを必要とするのはこのためです。どのストアもテキストを持たない行を永続化することはできないため、メディアドキュメントは中途半端に書き込まれるのではなく拒否されます。
:::

ポインターは通常のメタデータエントリです。
フレームワーク内でこれを読み取ったり検証したりするものはないため、空にしないようにするのは開発者の責任です。
それ自体の実際のテキストがまだ存在する行は `add` を使用して書き込むことができます。これは、要約やチャンクが完全な記事へのポインターを保持する方法です。

```java
Document chunk = Document.builder()
    .text(chunkText)                                                  // 実際のテキスト。addが埋め込み可能
    .metadata(DocumentMetadata.CONTENT_REF.value(), "articles/1042")  // 完全な記事が存在する場所
    .build();

this.vectorStore.add(List.of(chunk));
```

空のテキストを持つ行のみが `upsert` を通過する必要があります。`add` はテキストを埋め込もうとしますが、埋め込むものが何もないためです。

検索は変更されません。`similaritySearch` はベクトルで一致し、通常どおり `Document` を返します。これらの行について、呼び出し元はポインターをたどります。

```java
List<Document> results = this.vectorStore.similaritySearch(SearchRequest.builder()
    .query("a truck at the north gate after dark")   // 同じマルチモーダルモデルによって埋め込まれる
    .filterExpression("camera == 'north-gate'")
    .build());

for (Document doc : results) {
    String ref = (String) doc.getMetadata().get(DocumentMetadata.CONTENT_REF.value());
    byte[] frame = mediaStorage.fetch(ref);           // S3、CDNなど、ポインターが指す任意の場所
}
```

::: warning
ここでは2つのモデルが関与しており、それらは同じ空間かつ同じ幅のベクトルを生成する必要があります。コンテンツを埋め込むモデルと、`similaritySearch` 内でクエリを埋め込むストア独自の `EmbeddingModel` です。
Spring AIの `VertexAiMultimodalEmbeddingModel` はテキストと画像を1つの1408次元空間に配置しますが、`EmbeddingModel` ではなく `DocumentEmbeddingModel` を実装しているため、両側で使用するにはストア用にラップする必要があります。
代わりに通常のテキストモデルを接続すると、クエリはまったく別の場所に着地します。幅が異なる場合はエラーになり、偶然一致した場合は暗黙のうちに意味のない結果が返されます。
:::

::: info
Redisはストアのビルド時に宣言されたメタデータフィールドのみを返すため、ポインターが読み取り後も残るようにするには `content_ref` を宣言する必要があります: `.metadataFields(MetadataField.tag(DocumentMetadata.CONTENT_REF.value()))`。
上記で使用した `camera` など、フィルタリングの対象となるすべてのフィールドについても同様です。
すでにインデックスが存在するストアにフィールドを追加する場合は、インデックスを再作成する必要があります。
:::

### ベクトルストアからの読み取り {#_reading_from_a_vector_store}

後でユーザーの質問がAIモデルに渡されると、類似したドキュメントを取得するために類似度検索が行われ、それらがユーザーの質問に対するコンテキストとしてプロンプトに「詰め込まれ（stuff）」ます。

読み取り専用操作の場合は、`VectorStore` インターフェース、またはより特化した `VectorStoreRetriever` インターフェースのいずれかを使用できます。

```java
@Autowired
VectorStoreRetriever retriever; // ここでVectorStoreを使用することも可能

String question = "<question from user>";
List<Document> similarDocuments = retriever.similaritySearch(question);

// または、より具体的な検索パラメーターを使用
SearchRequest request = SearchRequest.builder()
    .query(question)
    .topK(5)                       // 上位5件の結果を返す
    .similarityThreshold(0.7)      // 類似度スコアが0.7以上の結果のみを返す
    .build();

List<Document> filteredDocuments = retriever.similaritySearch(request);
```

取得するドキュメントの数や類似度検索のしきい値を定義するために、追加のオプションを `similaritySearch` メソッドに渡すことができます。

### ユーザー提供のクエリ埋め込みによる検索 {#searching-with-precomputed-embeddings}

テキストを使用した検索では、ストア独自の `EmbeddingModel` でクエリを埋め込みます。
ベクトルが `upsert` で書き込まれたなどの理由でアプリケーションが独自に埋め込みを計算する場合、同様の方法でクエリを埋め込み、そのベクトルを使用して検索できます。

```java
float[] queryEmbedding = myEmbeddingPipeline.embed(question);

SearchRequest request = SearchRequest.builder()
    .topK(5)
    .similarityThreshold(0.7)
    .filterExpression("tenant == 'acme'")
    .build();

List<Document> documents = retriever.similaritySearch(queryEmbedding, request);
```

リクエストには、クエリ以外のすべて（`topK`、類似度のしきい値、およびフィルター式）を指定します。
設定されている場合でも、そのクエリテキストは無視されます。
ストアの `EmbeddingModel` は一切使用されないため、`upsert` で書き込み、この方法で検索するアプリケーションは、モデルに到達できる必要はありません。

クエリの埋め込みは、比較対象のベクトルと同じ埋め込み空間にある互換性のあるエンコーダーからのものである必要があります。
通常は同じモデルですが、プロバイダーによってはドキュメント用とクエリ用で異なる設定（それぞれ個別の入力タイプなど）を想定している場合があるため、クエリ用を対象とした設定を使用してください。
異なる埋め込み空間からのクエリベクトルは、偶然幅が一致した場合でも拒否されず、検索結果は見かけ上もっともらしくても意味のない結果を返します。
自動的にチェックされる項目: ベクトルが空でなく、`NaN` や無限大を含んでおらず、ストアが認識している場合はストアの次元と幅が一致している必要があります。

クエリ埋め込みによる検索は、`upsert` と同様にストアごとのオプトインです。デフォルトの実装は `UnsupportedOperationException` をスローします。
pgvector、Redis、Elasticsearch、Qdrant、OpenSearch、Chroma、MariaDB、MongoDB Atlas、Typesense、Neo4j、Couchbaseで利用可能です。

### 読み取り操作と書き込み操作の分離 {#_separation_of_read_and_write_operations}

個別のインターフェースを使用することで、どのコンポーネントが書き込みアクセスを必要とし、どのコンポーネントが読み取りアクセスのみを必要とするかを明確に定義できます。

```java
// 完全なアクセスを必要とするサービスでの書き込み操作
@Service
class DocumentIndexer {
    private final VectorStore vectorStore;

    DocumentIndexer(VectorStore vectorStore) {
        this.vectorStore = vectorStore;
    }

    public void indexDocuments(List<Document> documents) {
        vectorStore.add(documents);
    }
}

// 取得のみを必要とするサービスでの読み取り専用操作
@Service
class DocumentRetriever {
    private final VectorStoreRetriever retriever;

    DocumentRetriever(VectorStoreRetriever retriever) {
        this.retriever = retriever;
    }

    public List<Document> findSimilar(String query) {
        return retriever.similaritySearch(query);
    }
}
```

この関心の分離により、変更操作へのアクセスを真に必要とするコンポーネントのみに制限することで、より保守性が高く安全なアプリケーションを作成できます。

## VectorStoreRetriever を使用した取得操作 {#_retrieval_operations_with_vectorstoreretriever}

`VectorStoreRetriever` インターフェースは、ベクトルストアの読み取り専用ビューを提供し、類似度検索機能のみを公開します。これは最小権限の原則に従っており、基盤となるデータを変更せずにドキュメントを取得するだけでよいRAG（検索拡張生成）アプリケーションで特に役立ちます。

### VectorStoreRetriever を使用するメリット {#_benefits_of_using_vectorstoreretriever}

1. ***関心の分離（Separation of Concerns）***: 読み取り操作と書き込み操作を明確に分離します。
2. ***インターフェース分離（Interface Segregation）***: 取得機能のみを必要とするクライアントに変更メソッドが公開されません。
3. ***関数型インターフェース（Functional Interface）***: 単純なユースケースでは、ラムダ式またはメソッド参照を使用して実装できます。
4. ***依存関係の削減（Reduced Dependencies）***: 検索を実行するだけでよいコンポーネントは、完全な `VectorStore` インターフェースに依存する必要がありません。

### 使用例 {#_example_usage_2}

類似度検索を実行するだけでよい場合は、`VectorStoreRetriever` を直接使用できます。

```java
@Service
public class DocumentRetrievalService {

    private final VectorStoreRetriever retriever;

    public DocumentRetrievalService(VectorStoreRetriever retriever) {
        this.retriever = retriever;
    }

    public List<Document> findSimilarDocuments(String query) {
        return retriever.similaritySearch(query);
    }

    public List<Document> findSimilarDocumentsWithFilters(String query, String country) {
        SearchRequest request = SearchRequest.builder()
            .query(query)
            .topK(5)
            .filterExpression("country == '" + country + "'")
            .build();

        return retriever.similaritySearch(request);
    }
}
```

この例では、サービスは `VectorStoreRetriever` インターフェースにのみ依存しており、取得操作のみを実行し、ベクトルストアを変更しないことが明確になっています。

### RAG アプリケーションとの統合 {#_integration_with_rag_applications}

`VectorStoreRetriever` インターフェースは、AIモデルにコンテキストを提供するために関連ドキュメントを取得する必要があるRAGアプリケーションで特に便利です。

```java
@Service
public class RagService {

    private final VectorStoreRetriever retriever;
    private final ChatModel chatModel;

    public RagService(VectorStoreRetriever retriever, ChatModel chatModel) {
        this.retriever = retriever;
        this.chatModel = chatModel;
    }

    public String generateResponse(String userQuery) {
        // 関連ドキュメントを取得
        List<Document> relevantDocs = retriever.similaritySearch(userQuery);

        // ドキュメントからコンテンツを抽出してコンテキストとして使用
        String context = relevantDocs.stream()
            .map(Document::getContent)
            .collect(Collectors.joining("\n\n"));

        // 取得したコンテキストを使用してレスポンスを生成
        String prompt = "Context information:\n" + context + "\n\nUser query: " + userQuery;
        return chatModel.generate(prompt);
    }
}
```

このパターンにより、RAGアプリケーションにおける取得コンポーネントと生成コンポーネントのクリーンな分離が可能になります。

## メタデータフィルター {#metadata-filters}

このセクションでは、クエリの結果に対して使用できるさまざまなフィルターについて説明します。

### フィルター文字列 {#_filter_string}

`similaritySearch` のオーバーロードのいずれかに、SQLライクなフィルター式を `String` として渡すことができます。

以下の例を考慮してください。

- `"country == 'BG'"`
- `"genre == 'drama' && year >= 2020"`
- `"genre in ['comedy', 'documentary', 'drama']"`

### Filter.Expression {#_filter_expression}

流暢なAPIを公開する `FilterExpressionBuilder` を使用して、`Filter.Expression` のインスタンスを作成できます。
簡単な例を以下に示します。

```java
FilterExpressionBuilder b = new FilterExpressionBuilder();
Expression expression = this.b.eq("country", "BG").build();
```

以下の演算子を使用して、高度な式を構築できます。

```text
EQUALS: '=='
MINUS : '-'
PLUS: '+'
GT: '>'
GE: '>='
LT: '<'
LE: '<='
NE: '!='
```

以下の演算子を使用して式を組み合わせることができます。

```text
AND: 'AND' | 'and' | '&&';
OR: 'OR' | 'or' | '||';
```

以下の例を考慮してください。

```java
Expression exp = b.and(b.eq("genre", "drama"), b.gte("year", 2020)).build();
```

次の演算子を使用することもできます。

```text
IN: 'IN' | 'in';
NIN: 'NIN' | 'nin';
NOT: 'NOT' | 'not';
```

以下の例を考慮してください。

```java
Expression exp = b.and(b.in("genre", "drama", "documentary"), b.not(b.lt("year", 2020))).build();
```

次の演算子を使用することもできます。

```text
IS: 'IS' | 'is';
NULL: 'NULL' | 'null';
NOT NULL: 'NOT NULL' | 'not null';
```

以下の例を考慮してください。

```java
Expression exp = b.and(b.isNull("year")).build();
Expression exp = b.and(b.isNotNull("year")).build();
```

::: info
`IS NULL` および `IS NOT NULL` は、まだすべてのベクトルストアで実装されているわけではありません。
:::

### 共有インデックスのパーティショニング {#_partitioning_a_shared_index}

多くの場合、単一のベクトルストアは、ドキュメントの多くの論理グループによって共有されます（たとえば、複数の顧客、プロジェクト、またはナレッジベースのコンテンツを保持する1つのインデックスなど）。
`VectorStore` はインデックス全体に対して動作し、類似度と指定されたフィルターに基づいてドキュメントを返したり削除したりするため、フィルター式によって操作対象のグループを選択します。

アプローチとしては、各ドキュメントの書き込み時にそのグループを識別するメタデータでタグ付けし、検索や削除時に一致するフィルターを適用します。

```java
// 書き込み時に、ドキュメントが属するグループを記録する
Document document = new Document(content, Map.of("group", groupId));
vectorStore.add(List.of(document));

// 検索時に、そのグループからドキュメントを選択する
List<Document> results = vectorStore.similaritySearch(SearchRequest.builder()
    .query(query)
    .filterExpression("group == '" + groupId + "'")
    .build());

// フィルターで削除する場合、同じグループを対象にする
Filter.Expression scoped = new FilterExpressionBuilder().eq("group", groupId).build();
vectorStore.delete(scoped);
```

いくつかのプラクティスにより、グループをクリーンに分離できます。

- 書き込み時にすべてのドキュメントに識別用メタデータを追加し、後で常にフィルタリングできるようにします。
- 検索および削除時に対応するフィルターを一貫して適用し、操作が対象のグループにのみ影響を与えるようにします。

## ベクトルストアからのドキュメントの削除 {#_deleting_documents_from_vector_store}

Vector Storeインターフェースはドキュメントを削除するための複数のメソッドを提供しており、特定のドキュメントIDまたはフィルター式を使用してデータを削除できます。

### ドキュメントIDによる削除 {#_delete_by_document_ids}

ドキュメントを削除する最も簡単な方法は、ドキュメントIDのリストを提供することです。

```java
void delete(List<String> idList);
```

このメソッドは、指定されたリスト内のIDと一致するすべてのドキュメントを削除します。
リスト内のいずれかのIDがストアに存在しない場合、それは無視されます。

**使用例**

```java
// ドキュメントを作成して追加
Document document = new Document("The World is Big",
    Map.of("country", "Netherlands"));
vectorStore.add(List.of(document));

// IDでドキュメントを削除
vectorStore.delete(List.of(document.getId()));
```

### フィルター式による削除 {#_delete_by_filter_expression}

より複雑な削除基準の場合は、フィルター式を使用できます。

```java
void delete(Filter.Expression filterExpression);
```

このメソッドは、削除するドキュメントの基準を定義する `Filter.Expression` オブジェクトを受け入れます。
これは、メタデータプロパティに基づいてドキュメントを削除する必要がある場合に特に便利です。

**使用例**

```java
// 異なるメタデータを持つテストドキュメントを作成
Document bgDocument = new Document("The World is Big",
    Map.of("country", "Bulgaria"));
Document nlDocument = new Document("The World is Big",
    Map.of("country", "Netherlands"));

// ストアにドキュメントを追加
vectorStore.add(List.of(bgDocument, nlDocument));

// フィルター式を使用してブルガリアからのドキュメントを削除
Filter.Expression filterExpression = new Filter.Expression(
    Filter.ExpressionType.EQ,
    new Filter.Key("country"),
    new Filter.Value("Bulgaria")
);
vectorStore.delete(filterExpression);

// 検索で削除を検証
SearchRequest request = SearchRequest.builder()
    .query("World")
    .filterExpression("country == 'Bulgaria'")
    .build();
List<Document> results = vectorStore.similaritySearch(request);
// ブルガリアのドキュメントが削除されたため、resultsは空になります
```

### 文字列フィルター式による削除 {#_delete_by_string_filter_expression}

利便性のために、文字列ベースのフィルター式を使用してドキュメントを削除することもできます。

```java
void delete(String filterExpression);
```

このメソッドは、指定された文字列フィルターを内部で `Filter.Expression` オブジェクトに変換します。
文字列形式のフィルター条件がある場合に役立ちます。

**使用例**

```java
// ドキュメントを作成して追加
Document bgDocument = new Document("The World is Big",
    Map.of("country", "Bulgaria"));
Document nlDocument = new Document("The World is Big",
    Map.of("country", "Netherlands"));
vectorStore.add(List.of(bgDocument, nlDocument));

// 文字列フィルターを使用してブルガリアのドキュメントを削除
vectorStore.delete("country == 'Bulgaria'");

// 残りのドキュメントを確認
SearchRequest request = SearchRequest.builder()
    .query("World")
    .topK(5)
    .build();
List<Document> results = vectorStore.similaritySearch(request);
// resultsにはオランダのドキュメントのみが含まれます
```

### 削除API呼び出し時のエラー処理 {#_error_handling_when_calling_the_delete_api}

すべての削除メソッドは、エラーが発生した場合に例外をスローする可能性があります。

ベストプラクティスは、削除操作をtry-catchブロックでラップすることです。

**使用例**

```java
try {
    vectorStore.delete("country == 'Bulgaria'");
}
catch (Exception  e) {
    logger.error("Invalid filter expression", e);
}
```

### ドキュメントのバージョニングのユースケース {#_document_versioning_use_case}

一般的なシナリオは、古いバージョンを削除しながら新しいバージョンのドキュメントをアップロードする必要があるドキュメントバージョンの管理です。フィルター式を使用してこれを処理する方法は次のとおりです。

**使用例**

```java
// バージョンメタデータを持つ初期ドキュメント (v1) を作成
Document documentV1 = new Document(
    "AI and Machine Learning Best Practices",
    Map.of(
        "docId", "AIML-001",
        "version", "1.0",
        "lastUpdated", "2024-01-01"
    )
);

// v1をベクトルストアに追加
vectorStore.add(List.of(documentV1));

// 同じドキュメントの更新バージョン (v2) を作成
Document documentV2 = new Document(
    "AI and Machine Learning Best Practices - Updated",
    Map.of(
        "docId", "AIML-001",
        "version", "2.0",
        "lastUpdated", "2024-02-01"
    )
);

// まず、フィルター式を使用して古いバージョンを削除
Filter.Expression deleteOldVersion = new Filter.Expression(
    Filter.ExpressionType.AND,
    new Filter.Expression(
        Filter.ExpressionType.EQ,
        new Filter.Key("docId"),
        new Filter.Value("AIML-001")
    ),
    new Filter.Expression(
        Filter.ExpressionType.EQ,
        new Filter.Key("version"),
        new Filter.Value("1.0")
    )
);
vectorStore.delete(deleteOldVersion);

// 新しいバージョンを追加
vectorStore.add(List.of(documentV2));

// v2のみが存在することを確認
SearchRequest request = SearchRequest.builder()
    .query("AI and Machine Learning")
    .filterExpression("docId == 'AIML-001'")
    .build();
List<Document> results = vectorStore.similaritySearch(request);
// resultsにはドキュメントのv2のみが含まれます
```

文字列フィルター式を使用しても同じことを達成できます。

**使用例**

```java
// 文字列フィルターを使用して古いバージョンを削除
vectorStore.delete("docId == 'AIML-001' AND version == '1.0'");

// 新しいバージョンを追加
vectorStore.add(List.of(documentV2));
```

### ドキュメント削除時のパフォーマンスに関する考慮事項 {#_performance_considerations_while_deleting_documents}

- 削除するドキュメントが正確にわかっている場合は、通常、IDリストによる削除の方が高速です。
- フィルターベースの削除では、一致するドキュメントを見つけるためにインデックスをスキャンする必要がある場合があります（ただし、これはベクトルストアの実装に依存します）。
- システムへの過大な負荷を避けるために、大規模な削除操作はバッチ処理する必要があります。
- 最初にIDを収集するのではなく、ドキュメントのプロパティに基づいて削除する場合は、フィルター式の使用を検討してください。

## ベクトルについて理解する {#_understanding_vectors}

[ベクトルについて理解する](./vectordbs/understand-vectordbs.md)