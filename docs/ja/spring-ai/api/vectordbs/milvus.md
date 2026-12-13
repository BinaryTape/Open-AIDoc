# Milvus

[Milvus](https://milvus.io/) は、データサイエンスや機械学習の分野で大きな注目を集めているオープンソースのベクトルデータベースです。その際立った特徴の1つは、ベクトルのインデックス作成とクエリに対する堅牢なサポートにあります。Milvus は最先端のアルゴリズムを採用して検索プロセスを高速化し、大規模なデータセットを扱う場合でも類似ベクトルの取得を極めて効率的に行えます。

## 前提条件 {#_prerequisites}

- 稼働中の Milvus インスタンス。以下のオプションが利用可能です:

  - [Milvus Standalone](https://milvus.io/docs/install_standalone-docker.md): Docker、Operator、Helm、DEB/RPM、Docker Compose。
  - [Milvus Cluster](https://milvus.io/docs/install_cluster-milvusoperator.md): Operator、Helm。

- 必要に応じて、`MilvusVectorStore` によって保存される埋め込み（Embeddings）を生成するための [EmbeddingModel](../embeddings.md#available-implementations) の API キー。

## 依存関係 {#_dependencies}

::: info
Spring AI の自動設定およびスターターモジュールのアーティファクト名に大幅な変更がありました。
詳細については、[アップグレードノート](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)を参照してください。
:::

次に、Milvus VectorStore boot starter の依存関係をプロジェクトに追加します。

```xml
<dependency>
	<groupId>org.springframework.ai</groupId>
	<artifactId>spring-ai-starter-vector-store-milvus</artifactId>
</dependency>
```

または、Gradle の `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-milvus'
}
```

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理 (Dependency Management)](../../getting-started.md#dependency-management) セクションを参照してください。
ビルドファイルに Maven Central リポジトリや Snapshot リポジトリを追加するには、[アーティファクトリポジトリ (Artifact Repositories)](../../getting-started.md#artifact-repositories) セクションを参照してください。
:::

ベクトルストアの実装は必要なスキーマを自動で初期化できますが、適切なコンストラクタで `initializeSchema` ブール値を指定するか、`application.properties` ファイルで `…initialize-schema=true` を設定して明示的にオプトインする必要があります。

::: info
これは破壊的変更（breaking change）です。以前のバージョンの Spring AI では、このスキーマの初期化はデフォルトで行われていました。
:::

また、Vector Store はドキュメントの埋め込みを計算するために `EmbeddingModel` インスタンスも必要とします。
利用可能な [EmbeddingModel の実装](../embeddings.md#available-implementations) から1つを選択できます。

`MilvusVectorStore` に接続して設定するには、インスタンスのアクセス詳細情報を提供する必要があります。
シンプルな構成は、Spring Boot の `application.yml` 経由で提供できます。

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
デフォルト値や設定オプションについては、[設定プロパティ](#milvus-properties) のリストを確認してください。
:::

これで、アプリケーション内で Milvus Vector Store を自動ワイヤリング（Auto-wire）して使用できるようになります。

```java
@Autowired VectorStore vectorStore;

// ...

List <Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// Milvus Vector Store にドキュメントを追加
vectorStore.add(documents);

// クエリに類似したドキュメントを取得
List<Document> results = this.vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 手動設定 {#_manual_configuration}

Spring Boot の自動設定を使用する代わりに、手動で `MilvusVectorStore` を設定することもできます。
プロジェクトに以下の依存関係を追加します。

```xml
<dependency>
	<groupId>org.springframework.ai</groupId>
	<artifactId>spring-ai-milvus-store</artifactId>
</dependency>
```

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理 (Dependency Management)](../../getting-started.md#dependency-management) セクションを参照してください。
:::

アプリケーションで MilvusVectorStore を設定するには、以下のセットアップを使用できます。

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

Milvus ストアでは、汎用的でポータブルな [メタデータフィルター](https://docs.spring.io/spring-ai/reference/api/vectordbs.html#_metadata_filters) を活用できます。

例えば、テキスト式言語を使用できます。

```java
vectorStore.similaritySearch(
    SearchRequest.builder()
    .query("The World")
    .topK(TOP_K)
    .similarityThreshold(SIMILARITY_THRESHOLD)
    .filterExpression("author in ['john', 'jill'] && article_type == 'blog'").build());
```

あるいは、`Filter.Expression` DSL を使用してプログラムで記述することもできます。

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
これらのフィルター式は、対応する Milvus フィルターへと変換されます。
:::

::: info
検索結果からメタデータを読み戻す際、数値は Gson を使用してデシリアライズされます。
整数値は `Long` として、小数値は `Double` として返されます。
整数のメタデータフィールドを直接 `Double` にキャストしているコードは、代わりに `Long` またはスーパークラスの `Number` を使用するように更新する必要があります。
:::

## MilvusSearchRequest の使用 {#_using_milvussearchrequest}

MilvusSearchRequest は SearchRequest を拡張したものであり、ネイティブ式や検索パラメーター JSON などの Milvus 固有の検索パラメーターを使用できます。

```java
MilvusSearchRequest request = MilvusSearchRequest.milvusBuilder()
    .query("sample query")
    .topK(5)
    .similarityThreshold(0.7)
    .nativeExpression("metadata[\"age\"] > 30") // 両方が設定されている場合、filterExpression を上書き
    .filterExpression("age <= 30") // nativeExpression が設定されている場合は無視される
    .searchParamsJson("{\"nprobe\":128}")
    .build();
List results = vectorStore.similaritySearch(request);
```

これにより、Milvus 固有の検索機能を使用する際の柔軟性が高まります。

## `MilvusSearchRequest` における `nativeExpression` と `searchParamsJson` の重要性 {#_importance_of_nativeexpression_and_searchparamsjson_in_milvussearchrequest}

これら2つのパラメーターは、Milvus の検索精度を向上させ、最適なクエリパフォーマンスを確保します。

**nativeExpression**: Milvus のネイティブなフィルタリング式を使用した、追加のフィルタリング機能を有効にします。
[Milvus フィルタリング](https://milvus.io/docs/boolean.md)

例:

```java
MilvusSearchRequest request = MilvusSearchRequest.milvusBuilder()
    .query("sample query")
    .topK(5)
    .nativeExpression("metadata['category'] == 'science'")
    .build();
```

**searchParamsJson**: Milvus のデフォルトインデックスである IVF_FLAT を使用する際に、検索動作を調整するために不可欠です。
[Milvus ベクトルインデックス](https://milvus.io/docs/index.md?tab=floating)

デフォルトでは、`IVF_FLAT` で正確な結果を得るためには `nprobe` を設定する必要があります。指定されていない場合、`nprobe` のデフォルト値は `1` となり、再現率が低下したり、検索結果が0件になったりする可能性があります。

例:

```java
MilvusSearchRequest request = MilvusSearchRequest.milvusBuilder()
    .query("sample query")
    .topK(5)
    .searchParamsJson("{\"nprobe\":128}")
    .build();
```

`nativeExpression` を使用することで高度なフィルタリングが可能になり、`searchParamsJson` を使用することで低いデフォルトの `nprobe` 値による非効率な検索を防ぐことができます。

## Milvus VectorStore プロパティ {#milvus-properties}

Spring Boot 設定で以下のプロパティを使用して、Milvus ベクトルストアをカスタマイズできます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.vectorstore.milvus.database-name | 使用する Milvus データベースの名前。 | default |
| spring.ai.vectorstore.milvus.collection-name | ベクトルを格納する Milvus コレクション名 | vector_store |
| spring.ai.vectorstore.milvus.partition-name | 挿入、削除、検索操作のスコープを制限するために使用される既存の Milvus パーティション名。未設定または空白の場合、Milvus のデフォルトの動作が使用されます。 | - |
| spring.ai.vectorstore.milvus.initialize-schema | Milvus のバックエンドを初期化するかどうか | false |
| spring.ai.vectorstore.milvus.embedding-dimension | Milvus コレクションに格納されるベクトルの次元数。 | 1536 |
| spring.ai.vectorstore.milvus.index-type | Milvus コレクション用に作成されるインデックスのタイプ。 | IVF_FLAT |
| spring.ai.vectorstore.milvus.metric-type | Milvus コレクションに使用されるメトリックタイプ。 | COSINE |
| spring.ai.vectorstore.milvus.index-parameters | Milvus コレクションに使用されるインデックスパラメーター。 | {"nlist":1024} |
| spring.ai.vectorstore.milvus.id-field-name | コレクションの ID フィールド名 | doc_id |
| spring.ai.vectorstore.milvus.auto-id | ID フィールドに auto-id を使用するかどうかを示すブール値フラグ | false |
| spring.ai.vectorstore.milvus.content-field-name | コレクションのコンテンツフィールド名 | content |
| spring.ai.vectorstore.milvus.metadata-field-name | コレクションのメタデータフィールド名 | metadata |
| spring.ai.vectorstore.milvus.embedding-field-name | コレクションの埋め込み（Embedding）フィールド名 | embedding |
| spring.ai.vectorstore.milvus.client.host | ホストの名前またはアドレス。 | localhost |
| spring.ai.vectorstore.milvus.client.port | 接続ポート。 | 19530 |
| spring.ai.vectorstore.milvus.client.uri | Milvus インスタンスの URI | - |
| spring.ai.vectorstore.milvus.client.token | 識別および認証目的のキーとして機能するトークン。 | - |
| spring.ai.vectorstore.milvus.client.connect-timeout-ms | クライアントチャネルの接続タイムアウト値。タイムアウト値は0より大きい必要があります。 | 10000 |
| spring.ai.vectorstore.milvus.client.keep-alive-time-ms | クライアントチャネルのキープアライブ時間値。キープアライブ値は0より大きい必要があります。 | 55000 |
| spring.ai.vectorstore.milvus.client.keep-alive-timeout-ms | クライアントチャネルのキープアライブタイムアウト値。タイムアウト値は0より大きい必要があります。 | 20000 |
| spring.ai.vectorstore.milvus.client.rpc-deadline-ms | サーバーからの応答を待機する制限時間。デッドラインを設定すると、ネットワークの変動によって引き起こされる RPC の急激な失敗（fast RPC fail）が発生した場合にクライアントは待機します。デッドライン値は0以上である必要があります。 | 0 |
| spring.ai.vectorstore.milvus.client.client-key-path | TLS 双方向認証用の client.key パス。"secure" が true の場合にのみ有効です | - |
| spring.ai.vectorstore.milvus.client.client-pem-path | TLS 双方向認証用の client.pem パス。"secure" が true の場合にのみ有効です | - |
| spring.ai.vectorstore.milvus.client.ca-pem-path | TLS 双方向認証用の ca.pem パス。"secure" が true の場合にのみ有効です | - |
| spring.ai.vectorstore.milvus.client.server-pem-path | TLS 一方向認証用の server.pem パス。"secure" が true の場合にのみ有効です。 | - |
| spring.ai.vectorstore.milvus.client.server-name | SSL ホスト名チェックのターゲット名オーバーライドを設定します。"secure" が True の場合にのみ有効です。注: この値は grpc.ssl_target_name_override に渡されます | - |
| spring.ai.vectorstore.milvus.client.secure | この接続の認証を保護します。TLS を有効にするには True に設定します。 | false |
| spring.ai.vectorstore.milvus.client.idle-timeout-ms | クライアントチャネルのアイドルタイムアウト値。タイムアウト値は0より大きい必要があります。 | 24h |
| spring.ai.vectorstore.milvus.client.username | この接続のユーザー名。 | root |
| spring.ai.vectorstore.milvus.client.password | この接続のパスワード。 | milvus |

## Milvus ストアの起動 {#_starting_milvus_store}

`src/test/resources/` フォルダ内から次を実行します。

```bash
docker-compose up
```

環境をクリーンアップするには、次を実行します。

```bash
docker-compose down; rm -Rf ./volumes
```

その後、ベクトルストアには [http://localhost:19530](http://localhost:19530) で、管理用には [http://localhost:9001](http://localhost:9001) （ユーザー: `minioadmin`、パスワード: `minioadmin`）で接続します。

## トラブルシューティング {#_troubleshooting}

Docker がリソースに関する問題を報告した場合は、次を実行してください。

```bash
docker system prune --all --force --volumes
```

## ネイティブクライアントへのアクセス {#_accessing_the_native_client}

Milvus Vector Store の実装では、`getNativeClient()` メソッドを通じて基礎となるネイティブの Milvus クライアント（`MilvusServiceClient`）へのアクセスが提供されます。

```java
MilvusVectorStore vectorStore = context.getBean(MilvusVectorStore.class);
Optional<MilvusServiceClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    MilvusServiceClient client = nativeClient.get();
    // Milvus 固有の操作にネイティブクライアントを使用
}
```

ネイティブクライアントを使用することで、`VectorStore` インターフェース経由では公開されていない可能性のある Milvus 固有の機能や操作にアクセスできます。