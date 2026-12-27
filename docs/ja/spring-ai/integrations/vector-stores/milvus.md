# Milvus

[Milvus](https://milvus.io/) は、データサイエンスおよび機械学習の分野で大きな注目を集めているオープンソースのベクトルデータベースです。
その際立った特徴の1つは、ベクトルインデックス作成とクエリに対する強力なサポートにあります。
Milvus は最先端のアルゴリズムを採用して検索プロセスを高速化しており、大規模なデータセットを扱う場合でも、類似ベクトルの取得を極めて効率的に行うことができます。

## 前提条件 {#_prerequisites}

- 実行中の Milvus インスタンス。
  以下のオプションが利用可能です:

  - [Milvus Standalone](https://milvus.io/docs/install_standalone-docker.md): Docker、Operator、Helm、DEB/RPM、Docker Compose。
  - [Milvus Cluster](https://milvus.io/docs/install_cluster-milvusoperator.md): Operator、Helm。

- 必要に応じて、`MilvusVectorStore` によって保存される埋め込み（embeddings）を生成するための [EmbeddingModel](../../models/embeddings.md#available-implementations) の API キー。

## 依存関係 {#_dependencies}

次に、プロジェクトに Milvus VectorStore の Boot Starter 依存関係を追加します:

```xml
<dependency>
	<groupId>org.springframework.ai</groupId>
	<artifactId>spring-ai-starter-vector-store-milvus</artifactId>
</dependency>
```

または Gradle の `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-milvus'
}
```

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理（Dependency Management）](../../get-started/project-setup.md#dependency-management) セクションを参照してください。
Maven Central や Snapshot リポジトリをビルドファイルに追加するには、[アーティファクトリポジトリ（Artifact Repositories）](../../get-started/project-setup.md#artifact-repositories) セクションを参照してください。
:::

ベクトルストアの実装は必要なスキーマを自動で初期化できますが、適切なコンストラクタで `initializeSchema` ブール値を指定するか、`application.properties` ファイルで `…initialize-schema=true` を設定して明示的にオプトインする必要があります。

::: info
スキーマの初期化はオプトイン方式です。
`initialize-schema` プロパティおよび `initializeSchema` ビルダーオプションは、どちらもデフォルトで `false` に設定されています。
:::

Vector Store は、ドキュメントの埋め込みを計算するために `EmbeddingModel` インスタンスも必要とします。
利用可能な [EmbeddingModel 実装](../../models/embeddings.md#available-implementations) から1つを選択できます。

`MilvusVectorStore` に接続して設定を行うには、インスタンスのアクセス詳細情報を提供する必要があります。
Spring Boot の `application.yml` を介して簡単な設定を提供できます。

```text
spring:
	ai:
		vectorstore:
			milvus:
				client:
					host: "localhost"
					port: 19530
					username: "root"
					password: "milvus"
				databaseName: "default"
				collectionName: "vector_store"
				embeddingDimension: 1536
				indexType: IVF_FLAT
				metricType: COSINE
```

::: tip
デフォルト値や設定オプションの詳細については、[設定パラメータ](#milvus-properties) のリストを確認してください。
:::

これで、アプリケーション内で Milvus Vector Store を自動配線（Auto-wire）して使用できるようになります。

```java
@Autowired VectorStore vectorStore;

// ...

List <Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// ドキュメントをMilvus Vector Storeに追加
vectorStore.add(documents);

// クエリに類似したドキュメントを取得
List<Document> results = this.vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 手動設定 {#_manual_configuration}

Spring Boot の自動設定を使用する代わりに、手動で `MilvusVectorStore` を設定することもできます。
プロジェクトに以下の依存関係を追加してください:

```xml
<dependency>
	<groupId>org.springframework.ai</groupId>
	<artifactId>spring-ai-milvus-store</artifactId>
</dependency>
```

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理（Dependency Management）](../../get-started/project-setup.md#dependency-management) セクションを参照してください。
:::

アプリケーションで MilvusVectorStore を設定するには、以下のセットアップを使用できます:

```java
	@Bean
	public VectorStore vectorStore(MilvusServiceClient milvusClient, EmbeddingModel embeddingModel) {
		return MilvusVectorStore.builder(milvusClient, embeddingModel)
				.collectionName("test_vector_store")
				.databaseName("default")
				.indexType(IndexType.IVF_FLAT)
				.metricType(MetricType.COSINE)
				.batchingStrategy(new TokenCountBatchingStrategy())
				.initializeSchema(true)
				.build();
	}

	@Bean
	public MilvusServiceClient milvusClient() {
		return new MilvusServiceClient(ConnectParam.newBuilder()
			.withAuthorization("minioadmin", "minioadmin")
			.withUri(milvusContainer.getEndpoint())
			.build());
	}
```

## メタデータフィルタリング {#_metadata_filtering}

Milvus ストアでは、汎用的でポータブルな [メタデータフィルター](../../rag/vector-store/filters.md) を活用できます。

例えば、テキスト表現言語を使用できます:

```java
vectorStore.similaritySearch(
    SearchRequest.builder()
    .query("The World")
    .topK(TOP_K)
    .similarityThreshold(SIMILARITY_THRESHOLD)
    .filterExpression("author in ['john', 'jill'] && article_type == 'blog'").build());
```

または、`Filter.Expression` DSL を使用してプログラムで記述することもできます:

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
これらのフィルター式は、同等の Milvus フィルターに変換されます。
:::

::: info
検索結果からメタデータを読み戻す際、数値は Gson を使用してデシリアライズされます。
整数値は `Long` として、小数値は `Double` として返されます。
整数のメタデータフィールドを直接 `Double` にキャストしているコードは、代わりに `Long` またはスーパータイプの `Number` を使用するように更新する必要があります。
:::

## MilvusSearchRequest の使用 {#_using_milvussearchrequest}

MilvusSearchRequest は SearchRequest を拡張しており、ネイティブ式や検索パラメータ JSON などの Milvus 固有の検索パラメータを使用できるようにします。

```java
MilvusSearchRequest request = MilvusSearchRequest.milvusBuilder()
    .query("sample query")
    .topK(5)
    .similarityThreshold(0.7)
    .nativeExpression("metadata[\"age\"] > 30") // 両方が設定されている場合、filterExpressionをオーバーライド
    .filterExpression("age <= 30") // nativeExpressionが設定されている場合は無視される
    .searchParamsJson("{\"nprobe\":128}")
    .build();
List results = vectorStore.similaritySearch(request);
```

これにより、Milvus 固有の検索機能を使用する際の柔軟性が向上します。

## `MilvusSearchRequest` における `nativeExpression` と `searchParamsJson` の重要性 {#_importance_of_nativeexpression_and_searchparamsjson_in_milvussearchrequest}

これら2つのパラメータは、Milvus の検索精度を向上させ、最適なクエリパフォーマンスを確保します:

**nativeExpression**: Milvus のネイティブフィルタリング式を使用した追加のフィルタリング機能を有効にします。
[Milvus Filtering](https://milvus.io/docs/boolean.md)

例:

```java
MilvusSearchRequest request = MilvusSearchRequest.milvusBuilder()
    .query("sample query")
    .topK(5)
    .nativeExpression("metadata['category'] == 'science'")
    .build();
```

**searchParamsJson**: Milvus のデフォルトインデックスである IVF_FLAT を使用する場合の検索動作のチューニングに不可欠です。
[Milvus Vector Index](https://milvus.io/docs/index.md?tab=floating)

デフォルトでは、正確な結果を得るために `IVF_FLAT` には `nprobe` の設定が必要です。
指定しない場合、`nprobe` はデフォルトの `1` になり、再現率（recall）の低下や検索結果がゼロ件になる原因となる可能性があります。

例:

```java
MilvusSearchRequest request = MilvusSearchRequest.milvusBuilder()
    .query("sample query")
    .topK(5)
    .searchParamsJson("{\"nprobe\":128}")
    .build();
```

`nativeExpression` を使用することで高度なフィルタリングが可能になり、`searchParamsJson` を使用することで低いデフォルトの `nprobe` 値に起因する非効率な検索を防ぐことができます。

## Milvus VectorStore のプロパティ {#milvus-properties}

Spring Boot の設定で以下のプロパティを使用して、Milvus ベクトルストアをカスタマイズできます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.vectorstore.milvus.database-name | 使用する Milvus データベースの名前。 | default |
| spring.ai.vectorstore.milvus.collection-name | ベクトルを格納する Milvus コレクション名。 | vector_store |
| spring.ai.vectorstore.milvus.partition-name | 挿入、削除、検索操作のスコープを限定するために使用される既存の Milvus パーティション名。未設定または空白の場合、Milvus のデフォルト動作が使用されます。 | - |
| spring.ai.vectorstore.milvus.initialize-schema | Milvus のバックエンドを初期化するかどうか。 | false |
| spring.ai.vectorstore.milvus.embedding-dimension | Milvus コレクションに格納されるベクトルの次元数。 | 1536 |
| spring.ai.vectorstore.milvus.index-type | Milvus コレクション用に作成されるインデックスのタイプ。 | IVF_FLAT |
| spring.ai.vectorstore.milvus.metric-type | Milvus コレクションに使用されるメトリックタイプ。 | COSINE |
| spring.ai.vectorstore.milvus.index-parameters | Milvus コレクションに使用されるインデックスパラメータ。 | {"nlist":1024} |
| spring.ai.vectorstore.milvus.id-field-name | コレクションの ID フィールド名。 | doc_id |
| spring.ai.vectorstore.milvus.auto-id | ID フィールドに auto-id を使用するかどうかを示すブール値フラグ。 | false |
| spring.ai.vectorstore.milvus.content-field-name | コレクションのコンテンツフィールド名。 | content |
| spring.ai.vectorstore.milvus.metadata-field-name | コレクションのメタデータフィールド名。 | metadata |
| spring.ai.vectorstore.milvus.embedding-field-name | コレクションの埋め込みフィールド名。 | embedding |
| spring.ai.vectorstore.milvus.client.host | ホストの名前またはアドレス。 | localhost |
| spring.ai.vectorstore.milvus.client.port | 接続ポート。 | 19530 |
| spring.ai.vectorstore.milvus.client.uri | Milvus インスタンスの URI。 | - |
| spring.ai.vectorstore.milvus.client.token | 識別および認証用のキーとして機能するトークン。 | - |
| spring.ai.vectorstore.milvus.client.connect-timeout-ms | クライアントチャネルの接続タイムアウト値。タイムアウト値はゼロより大きい必要があります。 | 10000 |
| spring.ai.vectorstore.milvus.client.keep-alive-time-ms | クライアントチャネルのキープアライブ時間値。キープアライブ値はゼロより大きい必要があります。 | 55000 |
| spring.ai.vectorstore.milvus.client.keep-alive-timeout-ms | クライアントチャネルのキープアライブタイムアウト値。タイムアウト値はゼロより大きい必要があります。 | 20000 |
| spring.ai.vectorstore.milvus.client.rpc-deadline-ms | サーバーからの応答を待機する制限時間（デッドライン）。デッドラインを設定すると、ネットワークの変動によって引き起こされる一時的な RPC 障害が発生した際にクライアントが待機します。デッドライン値はゼロ以上である必要があります。 | 0 |
| spring.ai.vectorstore.milvus.client.client-key-path | TLS 双方向認証用の client.key パス。「secure」が true の場合にのみ有効です。 | - |
| spring.ai.vectorstore.milvus.client.client-pem-path | TLS 双方向認証用の client.pem パス。「secure」が true の場合にのみ有効です。 | - |
| spring.ai.vectorstore.milvus.client.ca-pem-path | TLS 双方向認証用の ca.pem パス。「secure」が true の場合にのみ有効です。 | - |
| spring.ai.vectorstore.milvus.client.server-pem-path | TLS 一方向認証用の server.pem パス。「secure」が true の場合にのみ有効です。 | - |
| spring.ai.vectorstore.milvus.client.server-name | SSL ホスト名チェック用のターゲット名オーバーライドを設定します。「secure」が true の場合にのみ有効です。注: この値は grpc.ssl_target_name_override に渡されます。 | - |
| spring.ai.vectorstore.milvus.client.secure | この接続の認証を保護します。TLS を有効にするには true に設定します。 | false |
| spring.ai.vectorstore.milvus.client.idle-timeout-ms | クライアントチャネルのアイドルタイムアウト値。タイムアウト値はゼロより大きい必要があります。 | 24h |
| spring.ai.vectorstore.milvus.client.username | この接続用のユーザー名。 | root |
| spring.ai.vectorstore.milvus.client.password | この接続用のパスワード。 | milvus |

## Milvus Store の起動 {#_starting_milvus_store}

Milvus をローカルで実行するには、Milvus ドキュメントの [Run Milvus with Docker Compose](https://milvus.io/docs/install_standalone-docker-compose.md) ガイドに従ってください。
その後、Milvus はポート `19530` でリッスンします。これは `spring.ai.vectorstore.milvus.client.port` のデフォルト値です。

## トラブルシューティング {#_troubleshooting}

Docker からリソースに関するエラーが発生した場合は、以下を実行してください:

```bash
docker system prune --all --force --volumes
```

## ネイティブクライアントへのアクセス {#_accessing_the_native_client}

Milvus Vector Store の実装は、`getNativeClient()` メソッドを通じて基盤となるネイティブの Milvus クライアント（`MilvusServiceClient`）へのアクセスを提供します:

```java
MilvusVectorStore vectorStore = context.getBean(MilvusVectorStore.class);
Optional<MilvusServiceClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    MilvusServiceClient client = nativeClient.get();
    // Milvus固有の操作にネイティブクライアントを使用
}
```

ネイティブクライアントを使用すると、`VectorStore` インターフェースを介して公開されていない可能性のある Milvus 固有の機能や操作にアクセスできます。