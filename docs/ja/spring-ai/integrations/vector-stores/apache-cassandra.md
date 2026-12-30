# Apache Cassandra ベクターストア

このセクションでは、ドキュメントの埋め込み（embedding）を保存し、類似度検索を実行するための `CassandraVectorStore` のセットアップ手順を説明します。

## Apache Cassandra とは？ {#_what_is_apache_cassandra}

[Apache Cassandra®](https://cassandra.apache.org) は、線形スケーラビリティ、実績のある耐障害性、低レイテンシーで定評のある真のオープンソース分散型データベースであり、ミッションクリティカルなトランザクションデータに最適なプラットフォームです。

そのベクトル類似度検索（Vector Similarity Search: VSS）は、最高水準のパフォーマンスと関連性を保証する JVector ライブラリに基づいています。

Apache Cassandra でのベクトル検索は、次のようにシンプルに実行できます。

```sql
SELECT content FROM table ORDER BY content_vector ANN OF query_embedding;
```

これに関する詳細なドキュメントは[こちら](https://cassandra.apache.org/doc/latest/cassandra/getting-started/vector-search-quickstart.html)で参照できます。

この Spring AI ベクターストアは、新規の RAG アプリケーションだけでなく、既存のデータやテーブルへの後付け（retrofit）にも対応できるように設計されています。

また、このストアは、セマンティック検索や地理的近接検索など、既存のデータベースにおける非 RAG のユースケースにも使用できます。

ストアは、設定に応じて必要に応じてスキーマを自動的に作成または拡張します。
スキーマを変更したくない場合は、ストアで `initializeSchema` を設定してください。

spring-boot-autoconfigure を使用する場合、Spring Boot の標準に従って `initializeSchema` のデフォルトは `false` に設定されており、`application.properties` ファイルで `…initialize-schema=true` を設定してスキーマの作成/変更を明示的に有効にする（オプトインする）必要があります。

## JVector とは？ {#_what_is_jvector}

[JVector](https://github.com/jbellis/jvector) は、純粋な Java で書かれた組み込み型のベクトル検索エンジンです。

他の HNSW ベクトル類似度検索実装と比べて、以下の点で優れています。

- アルゴリズムの高速性:
  JVector は、DiskANN や関連研究に着想を得た最先端のグラフアルゴリズムを使用しており、高い再現率（recall）と低レイテンシーを提供します。
- 実装の高速性:
  JVector は Panama SIMD API を使用して、インデックスの構築とクエリを高速化します。
- メモリ効率:
  JVector は直積量子化（Product Quantization）を使用してベクトルを圧縮するため、検索中もメモリ内に保持できます。
- ディスク対応:
  JVector のディスクレイアウトは、クエリ時に最小限必要な IOPS のみを行うように設計されています。
- 並行処理性:
  インデックスの構築は少なくとも 32 スレッドまで線形にスケールします。スレッド数を 2 倍にすれば、構築時間は半分になります。
- インクリメンタル（逐次更新対応）:
  インデックスを構築しながらクエリを実行できます。ベクトルを追加してから検索結果に反映されるまでの遅延はありません。
- 組み込みの容易さ:
  本番環境で実際に使用している人々によって、簡単に組み込めるよう設計された API です。

## 前提条件 {#_prerequisites}

1. ドキュメントの埋め込みを計算するための `EmbeddingModel` インスタンス。通常は Spring Bean として構成されます。いくつかのオプションが利用可能です。

   - `Transformers Embedding` - ローカル環境で埋め込みを計算します。デフォルトは ONNX と all-MiniLM-L6-v2 Sentence Transformers を使用します。特別な設定なしですぐに動作します。
   - OpenAI の Embeddings を使用する場合 - OpenAI の embedding エンドポイントを使用します。[OpenAI Signup](https://platform.openai.com/signup) でアカウントを作成し、[API Keys](https://platform.openai.com/account/api-keys) で API キートークンを生成する必要があります。
   - 他にも多くの選択肢があります。詳細は `Embeddings API` のドキュメントを参照してください。

2. Apache Cassandra インスタンス（バージョン 5.0-beta1 以降）

   1. [DIY クイックスタート](https://cassandra.apache.org/_/quickstart.html)
   2. マネージドサービスの場合、[Astra DB](https://astra.datastax.com/) が充実した無料利用枠を提供しています。

## 依存関係 {#_dependencies}

::: tip
依存関係の管理には、[依存関係の管理](../../get-started/project-setup.md#dependency-management)セクションで説明されている Spring AI BOM の使用を推奨します。
:::

プロジェクトに以下の依存関係を追加します。

- Cassandra ベクターストアのみの場合:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-cassandra-store</artifactId>
</dependency>
```

- または、ストアとその `CqlSession` の Spring Boot 自動構成（auto-configuration）を利用する場合:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-cassandra</artifactId>
</dependency>
```

スターターには埋め込みモデル（embedding model）は含まれていません。
[EmbeddingModel](../../models/embeddings.md#available-implementations) 実装のいずれかを追加してください（例: ローカルの ONNX all-MiniLM-L6-v2 モデル用の `spring-ai-starter-model-transformers`）。

## 設定プロパティ {#_configuration_properties}

Spring Boot の設定で以下のプロパティを使用して、Apache Cassandra ベクターストアをカスタマイズできます。

| プロパティ | デフォルト値 |
| --- | --- |
| `spring.ai.vectorstore.cassandra.keyspace` | springframework |
| `spring.ai.vectorstore.cassandra.table` | ai_vector_store |
| `spring.ai.vectorstore.cassandra.initialize-schema` | false |
| `spring.ai.vectorstore.cassandra.index-name` |  |
| `spring.ai.vectorstore.cassandra.content-column-name` | content |
| `spring.ai.vectorstore.cassandra.embedding-column-name` | embedding |
| `spring.ai.vectorstore.cassandra.fixed-thread-pool-executor-size` | 16 |

## 使用方法 {#_usage}

### 基本的な使用方法 {#_basic_usage}

`CassandraVectorStore` インスタンスを Spring Bean として作成します。

```java
@Bean
public VectorStore vectorStore(CqlSession session, EmbeddingModel embeddingModel) {
    return CassandraVectorStore.builder(embeddingModel)
        .session(session)
        .keyspace("my_keyspace")
        .table("my_vectors")
        // メタデータキーは、カラムとして構成されている場合にのみ保存およびフィルタリング可能です
        .addMetadataColumns(new SchemaColumn("key1", DataTypes.TEXT, SchemaColumnTags.INDEXED))
        .build();
}
```

ベクターストアのインスタンスを取得したら、ドキュメントを追加して検索を実行できます。

```java
// ドキュメントの追加
vectorStore.add(List.of(
    new Document("1", "content1", Map.of("key1", "value1")),
    new Document("2", "content2", Map.of("key2", "value2"))
));

// フィルター付き検索
List<Document> results = vectorStore.similaritySearch(
    SearchRequest.builder().query("search text")
        .topK(5)
        .similarityThreshold(0.7)
        .filterExpression("key1 == 'value1'")
        .build()
);
```

### 高度な設定 {#_advanced_configuration}

より複雑なユースケースでは、Spring Bean で追加の設定を行うことができます。

```java
@Bean
public VectorStore vectorStore(CqlSession session, EmbeddingModel embeddingModel) {
    return CassandraVectorStore.builder(embeddingModel)
        .session(session)
        .keyspace("my_keyspace")
        .table("my_vectors")
        // プライマリキーの設定
        .partitionKeys(List.of(
            new SchemaColumn("id", DataTypes.TEXT),
            new SchemaColumn("category", DataTypes.TEXT)
        ))
        .clusteringKeys(List.of(
            new SchemaColumn("timestamp", DataTypes.TIMESTAMP)
        ))
        // オプションでインデックス作成を指定したメタデータカラムの追加
        .addMetadataColumns(
            new SchemaColumn("category", DataTypes.TEXT, SchemaColumnTags.INDEXED),
            new SchemaColumn("score", DataTypes.DOUBLE)
        )
        // カラム名のカスタマイズ
        .contentColumnName("text")
        .embeddingColumnName("vector")
        // パフォーマンスチューニング
        .fixedThreadPoolExecutorSize(32)
        // スキーマ管理
        .initializeSchema(true)
        // カスタムバッチ処理戦略
        .batchingStrategy(new TokenCountBatchingStrategy())
        .build();
}
```

### 接続設定 {#_connection_configuration}

Cassandra への接続を設定するには、2 つの方法があります。

- インジェクションされた CqlSession を使用する方法（推奨）:

```java
@Bean
public VectorStore vectorStore(CqlSession session, EmbeddingModel embeddingModel) {
    return CassandraVectorStore.builder(embeddingModel)
        .session(session)
        .keyspace("my_keyspace")
        .table("my_vectors")
        .build();
}
```

- ビルダー内で直接接続詳細を設定する方法:

```java
@Bean
public VectorStore vectorStore(EmbeddingModel embeddingModel) {
    return CassandraVectorStore.builder(embeddingModel)
        .contactPoint(new InetSocketAddress("localhost", 9042))
        .localDatacenter("datacenter1")
        .keyspace("my_keyspace")
        .build();
}
```

### メタデータフィルタリング {#_metadata_filtering}

CassandraVectorStore では、汎用的で移植性のあるメタデータフィルターを利用できます。
メタデータカラムを検索可能にするには、プライマリキーであるか、SAI（Storage-Attached Index）インデックスが作成されている必要があります。
プライマリキー以外のカラムにインデックスを作成するには、メタデータカラムに `SchemaColumnTags.INDEXED` を設定します。

たとえば、テキスト表現言語を使用できます。

```java
vectorStore.similaritySearch(
    SearchRequest.builder().query("The World")
        .topK(5)
        .filterExpression("country in ['UK', 'NL'] && year >= 2020").build());
```

または、表現 DSL を使用してプログラムで記述することもできます。

```java
FilterExpressionBuilder b = new FilterExpressionBuilder();
Filter.Expression f = b.and(
        b.in("country", "UK", "NL"),
        b.gte("year", 2020)
    ).build();

vectorStore.similaritySearch(
    SearchRequest.builder().query("The World")
        .topK(5)
        .filterExpression(f).build());
```

移植性のあるフィルター式は、自動的に [CQL クエリ](https://cassandra.apache.org/doc/latest/cassandra/developing/cql/index.html) に変換されます。

サポートされている演算子は `==`、`!=`、`>`、`>=`、`<`、`<=`、`in` であり、`&&` および `||` と組み合わせて使用できます。
`nin` や `not` などのその他の演算子は、`UnsupportedOperationException` をスローします。

## 高度な例: Wikipedia データセット上のベクターストア {#_advanced_example_vector_store_on_top_of_wikipedia_dataset}

以下の例では、既存のスキーマ上でストアを使用する方法を示します。
ここでは、事前にベクトル化された完全な Wikipedia データセットが付属している [github.com/datastax-labs/colbert-wikipedia-data](https://github.com/datastax-labs/colbert-wikipedia-data) プロジェクトのスキーマを使用します。

まず、Cassandra データベースにスキーマを作成します。

```bash
wget https://s.apache.org/colbert-wikipedia-schema-cql -O colbert-wikipedia-schema.cql
cqlsh -f colbert-wikipedia-schema.cql
```

次に、ビルダーパターンを使用してストアを構成します。

```java
@Bean
public VectorStore vectorStore(CqlSession session, EmbeddingModel embeddingModel) {
    List<SchemaColumn> partitionColumns = List.of(
        new SchemaColumn("wiki", DataTypes.TEXT),
        new SchemaColumn("language", DataTypes.TEXT),
        new SchemaColumn("title", DataTypes.TEXT)
    );

    List<SchemaColumn> clusteringColumns = List.of(
        new SchemaColumn("chunk_no", DataTypes.INT),
        new SchemaColumn("bert_embedding_no", DataTypes.INT)
    );

    List<SchemaColumn> extraColumns = List.of(
        new SchemaColumn("revision", DataTypes.INT),
        new SchemaColumn("id", DataTypes.INT)
    );

    return CassandraVectorStore.builder(embeddingModel)
        .session(session)
        .keyspace("wikidata")
        .table("articles")
        .partitionKeys(partitionColumns)
        .clusteringKeys(clusteringColumns)
        .contentColumnName("body")
        .embeddingColumnName("all_minilm_l6_v2_embedding")
        .indexName("all_minilm_l6_v2_ann")
        .initializeSchema(false)
        .addMetadataColumns(extraColumns)
        .primaryKeyTranslator((List<Object> primaryKeys) -> {
            if (primaryKeys.isEmpty()) {
                return "test§¶0";
            }
            return String.format("%s§¶%s", primaryKeys.get(2), primaryKeys.get(3));
        })
        .documentIdTranslator((id) -> {
            String[] parts = id.split("§¶");
            String title = parts[0];
            int chunk_no = parts.length > 1 ? Integer.parseInt(parts[1]) : 0;
            return List.of("simplewiki", "en", title, chunk_no, 0);
        })
        .build();
}

@Bean
public EmbeddingModel embeddingModel() {
    // デフォルトは ONNX all-MiniLM-L6-v2 であり、これが目的のモデルです
    return new TransformersEmbeddingModel();
}
```

### 完全な Wikipedia データセットのロード {#_loading_the_complete_wikipedia_dataset}

完全な Wikipedia データセットをロードするには:

1. [s.apache.org/simplewiki-sstable-tar](https://s.apache.org/simplewiki-sstable-tar) から `simplewiki-sstable.tar` をダウンロードします（ファイルサイズが数十 GB あるため、時間がかかります）。
2. データをロードします:

```text
tar -xf simplewiki-sstable.tar -C ${CASSANDRA_DATA}/data/wikidata/articles-*/
nodetool import wikidata articles ${CASSANDRA_DATA}/data/wikidata/articles-*/
```

::: info
- このテーブルに既存のデータがある場合は、`tar` を実行する際に tarball のファイルが既存の sstable を上書きしないことを確認してください。
- `nodetool import` の代わりに、Cassandra を単に再起動することもできます。
- インデックスに障害が発生した場合は、自動的に再構築されます。
:::

## ネイティブクライアントへのアクセス {#_accessing_the_native_client}

Cassandra ベクターストアの実装では、`getNativeClient()` メソッドを介して基盤となるネイティブの Cassandra クライアント（`CqlSession`）へのアクセスが提供されます。

```java
CassandraVectorStore vectorStore = context.getBean(CassandraVectorStore.class);
Optional<CqlSession> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    CqlSession session = nativeClient.get();
    // Cassandra 固有の操作にネイティブクライアントを使用
}
```

ネイティブクライアントを使用することで、`VectorStore` インターフェースを介して公開されていない Cassandra 固有の機能や操作にアクセスできます。