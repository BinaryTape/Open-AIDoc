# ベクターストア API

ベクターデータベースは、AI アプリケーションにおいて不可欠な役割を果たす特殊なタイプのデータベースです。

ベクターデータベースにおけるクエリは、従来のリレーショナルデータベースとは異なります。
完全一致の代わりに、類似度検索（similarity search）を実行します。
クエリとしてベクターが与えられると、ベクターデータベースはクエリベクターに「類似した」ベクターを返します。
この類似度が大まかにどのように計算されるかの詳細については、[ベクターの類似度](./vectors.md#vectordbs-similarity)を参照してください。

ベクターデータベースは、データを AI モデルと統合するために使用されます。
利用の最初のステップは、データをベクターデータベースにロードすることです。
その後、ユーザークエリが AI モデルに送信される際に、まず類似したドキュメントのセットが取得されます。
これらのドキュメントはユーザーの質問のコンテキスト（文脈情報）として機能し、ユーザークエリとともに AI モデルへ送信されます。
この技術は [検索拡張生成（Retrieval Augmented Generation: RAG）](../../concepts.md#concept-rag) として知られています。

以下のセクションでは、複数のベクターデータベース実装を使用するための Spring AI インターフェースと、いくつかの高レベルな使用例について説明します。

最後のセクションは、ベクターデータベースにおける類似度検索の基盤となるアプローチを解明することを目的としています。

## API の概要 {#api-overview}

このセクションは、Spring AI フレームワーク内の `VectorStore` インターフェースおよびその関連クラスのガイドとして機能します。

Spring AI は、`VectorStore` インターフェースおよびその読み取り専用のカウンターパートである `VectorStoreRetriever` インターフェースを通じて、ベクターデータベースとやり取りするための抽象化された API を提供します。

### VectorStoreRetriever インターフェース {#_vectorstoreretriever_interface}

Spring AI は、ドキュメント取得機能のみを公開する `VectorStoreRetriever` と呼ばれる読み取り専用インターフェースを提供します。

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

この関数型インターフェースは、変更操作を実行することなくベクターストアからドキュメントを取得するだけでよいユースケース向けに設計されています。
ドキュメント取得に必要な機能のみを公開することで、最小権限の原則（principle of least privilege）に従っています。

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

`VectorStore` インターフェースは読み取り操作と書き込み操作の両方を統合しており、ベクターデータベース内のドキュメントの追加、削除、検索を行うことができます。
`add` が埋め込み（embeddings）を自動で計算するのに対し、`upsert` はユーザー自身が提供した埋め込みを書き込みます。詳細は [ユーザー提供の埋め込みの書き込み](#writing-precomputed-embeddings) を参照してください。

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

ベクターデータベースにデータを挿入するには、データを `Document` オブジェクト内にカプセル化します。
`Document` クラスは、PDF や Word ドキュメントなどのデータソースからのコンテンツをカプセル化し、文字列として表現されるテキストを含みます。
また、ファイル名などの詳細情報を含む、キーと値のペア形式のメタデータも保持します。

ベクターデータベースへの挿入時に、テキストコンテンツは埋め込みモデル（embedding model）を使用して、ベクター埋め込み（vector embeddings）と呼ばれる数値配列（`float[]`）に変換されます。
[Word2Vec](https://en.wikipedia.org/wiki/Word2vec)、[GLoVE](https://en.wikipedia.org/wiki/GloVe_(machine_learning))、[BERT](https://en.wikipedia.org/wiki/BERT_(language_model))、または OpenAI の `text-embedding-ada-002` などの埋め込みモデルは、単語、文、または段落をこれらのベクター埋め込みに変換するために使用されます。

ベクターデータベースの役割は、これらの埋め込みを保存し、類似度検索を容易にすることです。
データベース自体が埋め込みを生成するわけではありません。
ベクター埋め込みを作成するには、`EmbeddingModel` を利用する必要があります。

インターフェース内の `similaritySearch` メソッドを使用すると、指定されたクエリ文字列に類似したドキュメントを取得できます。
これらのメソッドは、次のパラメータを使用して微調整できます。

- `k`: 返す類似ドキュメントの最大数を指定する整数。
  これは「top K」検索、または「K近傍法（KNN）」と呼ばれることがよくあります。
- `threshold`: 0 から 1 の範囲の double 値。1 に近いほど類似度が高いことを示します。
  たとえばデフォルトで閾値を 0.75 に設定した場合、この値を超える類似度を持つドキュメントのみが返されます。
- `Filter.Expression`: SQL の「where」句と同様に機能する流れるような DSL（ドメイン固有言語）式を渡すために使用されるクラスですが、`Document` のメタデータのキーと値のペアにのみ適用されます。
- `filterExpression`: フィルター式を文字列として受け付ける ANTLR4 ベースの外部 DSL。
  たとえば、country、year、`isActive` などのメタデータキーがある場合、`country == 'UK' && year >= 2020 && isActive == true` のような式を使用できます。

`Filter.Expression` の詳細については、[メタデータフィルター](./filters.md) セクションを参照してください。

## 使用例 {#_example_usage}

ベクターデータベース用の埋め込みを計算するには、使用している上位レベルの AI モデルに一致する埋め込みモデルを選択する必要があります。

たとえば、OpenAI の ChatGPT を使用する場合、`OpenAiEmbeddingModel` と `text-embedding-ada-002` という名前のモデルを使用します。

Spring Boot Starter の OpenAI 用自動設定により、依存性注入のために Spring アプリケーションコンテキストで `EmbeddingModel` の実装が利用可能になります。

### ベクターストアへの書き込み {#_writing_to_a_vector_store}

ベクターストアにデータをロードする一般的な用途はバッチのようなジョブで行う処理であり、まず Spring AI の `Document` クラスにデータをロードしてから、`VectorStore` インターフェースの `add` メソッドを呼び出します。

ベクターデータベースにロードしたいデータを持つ JSON ファイルを表すソースファイルへの `String` 参照がある場合、Spring AI の `JsonReader` を使用して JSON 内の特定のフィールドをロードします。これにより、フィールドが小さなチャンクに分割され、それらのチャンクがベクターストア実装に渡されます。
`VectorStore` 実装は埋め込みを計算し、JSON と埋め込みをベクターデータベースに保存します。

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

`add` は埋め込みを自動的に計算します。
すでにベクターがある場合は、代わりに `upsert` を使用してそのまま書き込みます。[ユーザー提供の埋め込みの書き込み](#writing-precomputed-embeddings) を参照してください。

### ユーザー提供の埋め込みの書き込み {#writing-precomputed-embeddings}

`add` はストアの埋め込みモデルを使用して、ストア内のすべてのドキュメントの埋め込みを計算します。
プロバイダーのバッチ API が夜間に半額で計算した場合、別のチームが埋め込みパイプラインを所有している場合、あるいはテキストとベクターを一緒に出力するシステムから移行している場合など、すでにベクターを持っていて再度埋め込みを行わずに書き込みたい場合があります。
そのような場合のために、`VectorStore` インターフェースは `upsert` を提供しています。これは `EmbeddedDocument` 内でペアになったドキュメントとベクターを受け取り、自身では埋め込みを行いません。

```java
public record EmbeddedDocument(Document document, float[] embedding) {
}
```

名前が示すように、`upsert` は ID による置換を行います。同じ ID を再度書き込むと、重複を追加するのではなく既存の行を上書きします。
これにより、固定された ID を使用した再実行が安全になり、失敗後に再試行される可能性のある取り込みジョブに役立ちます。

```java
@Autowired
VectorStore vectorStore;

// 別の場所で計算したベクター
float[] embedding = ...;
Document document = new Document("8f14e45f-ceea-467a-9a3e-5b1c2d6f7a90", "some text",
        Map.of("source", "manual"));

this.vectorStore.upsert(List.of(new EmbeddedDocument(document, embedding)));
```

::: info
一部のストアではドキュメント ID に制約があります。
Qdrant は UUID を必要とし、`PgVectorStore` は `idType` を設定しない限り UUID カラムに ID を保存するため、これらのストアでは任意の文字列を指定すると失敗します。
自身のキーから UUID を導出する（例: `UUID.nameUUIDFromBytes(key.getBytes(UTF_8))`）ことで、実行間で ID を不変に保つことができます。これにより、再実行時に2つ目の行を追加するのではなく行を置換できるようになります。
:::

`upsert` 経由でプレーンテキストを書き込むには、まず埋め込みを行ってからその結果を渡します。

```java
@Autowired
EmbeddingModel embeddingModel;

float[] vector = this.embeddingModel.embed(document);
this.vectorStore.upsert(List.of(new EmbeddedDocument(document, vector)));
```

`upsert` はストアごとのオプトイン方式です。デフォルトの実装は `UnsupportedOperationException` をスローするため、実装されて初めてストアでサポートされます。
pgvector、Redis、Elasticsearch、Qdrant、OpenSearch、Chroma、MariaDB、MongoDB Atlas、Typesense、Neo4j、Couchbase で利用可能であり、今後さらに多くのストアが対応予定です。
`AbstractObservationVectorStore` を拡張するカスタムストアは、`doUpsert` を実装し、`supportsUpsert()` をオーバーライドして `true` を返すことでオプトインします。クエリ埋め込みによる検索の場合、そのペアは `doSimilaritySearch(float[], SearchRequest)` と `supportsQueryEmbeddingSearch()` です。
`EmbeddedDocument` は、空のベクター、または `NaN` や無限大を含むベクターを拒否します。これは、制御下にないパイプラインからベクターが渡される場合に知っておく価値があります。そうでない場合、`NaN` は失敗するのではなく距離計算を破損させてしまいます。
一部のストア（Redis や Qdrant など）はコサイン類似度のためにベクターを正規化するため、ストアが保持するベクターは、同じ方向を指していても書き込んだものと長さが異なる場合があります。
検索には影響しませんが、ストアのネイティブクライアントから元の正確なベクターを読み戻すことに依存しないでください。
ストアが自身のインデックス次元（dimension）を把握している場合、書き込みを行う前にバッチ内のすべてのベクターをその次元と照合してチェックするため、サイズが異なるベクターはフェイルファストし、部分的な書き込みは発生しません。
ストアはその次元を設定された `dimensions` の値から割り出すか、あるいは既存のインデックス、テーブル、コレクションから読み取ります。
埋め込みモデルに次元幅を問い合わせるのは自身でインデックスを作成する必要がある場合のみであり、既存のインデックスに対してベクターをチェックするために問い合わせることは決してありません。モデルの幅は既存のインデックスの幅について何も示さないためです。
したがって、既存のインデックスへの upsert のみを行うアプリケーションや、`dimensions` を設定しているアプリケーションは、埋め込みモデルと通信することはなく、モデルに到達できる必要もありません。
インデックスが現在読み取れないなどの理由で次元を特定できない場合、チェックはデータベースに委ねられ、データベース自身のエラーでベクターが拒否されます。
ストアは次回の呼び出し時に次元の読み取りを再試行します。
サイズ指定なしのプレーンな `vector` として宣言された pgvector のカラムは任意の幅を受け入れるため、そこでもチェックは行われません。
Redis はチェックをデータベースに委ねることができません。サイズの異なるベクターも警告なしに保存し、その後二度と見つけられなくなるため、`RedisVectorStore` は代わりに書き込みを拒否します。
次元が判明するとストアはそれを記憶するため、異なる幅でインデックスを再作成した後は、新しいストアインスタンスを作成してください。

ベクターはストアの外部から提供されるため、それらをインデックスと一致させる責任は利用者にあります。
次の3つの要素が一致している必要があり、自動でチェックされるのは最初の1つだけです。

- **幅（Width）**

  使用する埋め込みモデルによって幅が決まり、インデックスも同じ幅で作成される必要があります（例: ストアビルダーの `dimensions(1024)`、またはマッピングが 1024 と指定されている事前作成済みインデックス）。
  不一致があると最初の書き込み時に失敗します。

- **ベクター空間（Vector space）**

  どのモデルが行を生成したかは記録されないため、あるモデルで書き込まれ、異なる埋め込み空間のモデルで検索されたベクターは、エラーは発生しないものの、一見もっともらしく見えてまったく意味のない結果を返します。
  モデル名とバージョンをメタデータに書き込むコストはわずかであり、その行が実際に何を保持しているかを後から確認するのに役立ちます。

- **クエリ側（The query side）**

  クエリテキストを使用した `similaritySearch` は、ストア自身の `EmbeddingModel` でクエリを埋め込むため、そのモデルは upsert したものと同じ空間かつ同じ幅のベクターを生成する必要があります。
  ストアのモデルを関与させないようにするには、同じモデルでクエリを自身で埋め込み、そのベクターを使って検索します。[ユーザー提供のクエリ埋め込みによる検索](#searching-with-precomputed-embeddings) を参照してください。

### 非テキストコンテンツやサイズ超過コンテンツのインデックス作成 {#_indexing_non_text_or_oversized_content}

テキストの場合、ストアはドキュメントとそのベクターを1つの行にまとめて保持します。検索はベクターで一致し、テキストを返します。
マルチモーダルモデルはこの前提を覆します。
画像、動画セグメント、音声クリップに対して検索可能なベクターを提供しますが、コンテンツ自体は S3、CDN、またはデータベースに存在し、行に配置するテキストは存在しません。
チャンクとしてインデックスが作成された記事全文など、行に収めるには大きすぎるテキストにも同じことが当てはまります。

その場合、行にはコンテンツを除くすべて（ID、メタデータ、ベクター、およびコンテンツが存在する場所へのポインタ）が保持されます。
ポインタは `DocumentMetadata.CONTENT_REF` の下のメタデータに格納され、ストアがそれを解釈することはありません。これは S3 URI、CDN URL、またはアプリケーションのみが解決するデータベースキーです。
このような行は、マルチモーダルモデルからのベクターを自身で提供するため、`upsert` を使用して書き込まれます。

```java
byte[] frame = ...;                                 // 画像/動画/音声のバイトデータ
float[] embedding = multimodalModel.embed(frame);   // マルチモーダルモデル

String key = "video-42/frame-4711";

Document reference = Document.builder()
    // 安定したUUID形式のため、再実行時にこの行が置換される
    .id(UUID.nameUUIDFromBytes(key.getBytes(UTF_8)).toString())
    .text("")                                       // 空: コンテンツは別の場所に存在
    .metadata(DocumentMetadata.CONTENT_REF.value(), "s3://media/video-42.mp4#t=4711")
    .metadata("camera", "north-gate")               // 通常の行と同様にフィルタリング可能
    .build();

this.vectorStore.upsert(List.of(new EmbeddedDocument(reference, embedding)));
```

::: info
空のテキストはドキュメントを有効にするためのものであり、コンテンツではありません。
`CONTENT_REF` を持つドキュメントは、`isText()` が true を返したとしても参照行です。
このため、`upsert` にはテキストが必要です。テキストを持たない行を永続化できるストアは存在しないため、メディアドキュメントが中途半端に書き込まれるのではなく拒否されます。
:::

ポインタは通常のメタデータエントリです。
フレームワーク内のいかなる部分もそれを読み取ったり検証したりしないため、空にならないように維持するのは利用者の責任です。
それ自体の実際のテキストをまだ持っている行は `add` を使用して書き込むことができます。これは、要約やチャンクが記事全文へのポインタを保持する方法です。

```java
Document chunk = Document.builder()
    .text(chunkText)                                                  // 実際のテキスト。addが埋め込み可能
    .metadata(DocumentMetadata.CONTENT_REF.value(), "articles/1042")  // 記事全文が存在する場所
    .build();

this.vectorStore.add(List.of(chunk));
```

テキストが空の行のみが `upsert` を経由する必要があります。`add` はテキストを埋め込もうとしますが、埋め込むものが何もないためです。

検索は従来と変わりません。
`similaritySearch` はベクターでマッチングを行い、通常どおり `Document` を返します。これらの行について、呼び出し元はポインタをたどります。

```java
List<Document> results = this.vectorStore.similaritySearch(SearchRequest.builder()
    .query("a truck at the north gate after dark")   // 同じマルチモーダルモデルによって埋め込まれる
    .filterExpression("camera == 'north-gate'")
    .build());

for (Document doc : results) {
    String ref = (String) doc.getMetadata().get(DocumentMetadata.CONTENT_REF.value());
    byte[] frame = mediaStorage.fetch(ref);           // S3、CDNなど、ポインタが指す先
}
```

::: warning
ここでは2つのモデルが関係しており、それらは同じ空間かつ同じ幅のベクターを生成する必要があります。コンテンツを埋め込むモデルと、`similaritySearch` 内でクエリを埋め込むストア自身の `EmbeddingModel` です。
Spring AI の `VertexAiMultimodalEmbeddingModel` はテキストと画像を単一の 1408 次元空間に配置しますが、これは `EmbeddingModel` ではなく `DocumentEmbeddingModel` を実装しているため、両側で使用するにはストア用にラップする必要があります。
代わりに通常のテキストモデルを接続すると、クエリはまったく別の場所を指すことになります。幅が異なる場合はエラーになり、たまたま一致した場合は警告なしに意味のない結果が返されます。
:::

::: info
Redis はストアの構築時に宣言されたメタデータフィールドのみを返すため、読み取り時にポインタを保持するには `content_ref` を宣言する必要があります: `.metadataFields(MetadataField.tag(DocumentMetadata.CONTENT_REF.value()))`。
上記コードの `camera` など、フィルタリングの対象となるフィールドについても同様です。
すでにインデックスが存在するストアにフィールドを追加する場合は、インデックスを再作成する必要があります。
:::

### ベクターストアからの読み取り {#_reading_from_a_vector_store}

その後、ユーザーの質問が AI モデルに渡されると、類似度検索が実行されて類似ドキュメントが取得され、それらがユーザーの質問に対するコンテキストとしてプロンプトに「詰め込まれ（stuffed）」ます。

読み取り専用操作には、`VectorStore` インターフェース、またはより特化した `VectorStoreRetriever` インターフェースのいずれかを使用できます。

```java
@Autowired
VectorStoreRetriever retriever; // ここではVectorStoreも使用可能

String question = "<question from user>";
List<Document> similarDocuments = retriever.similaritySearch(question);

// または、より具体的な検索パラメータを使用する場合
SearchRequest request = SearchRequest.builder()
    .query(question)
    .topK(5)                       // 上位5件の結果を返す
    .similarityThreshold(0.7)      // 類似度スコアが0.7以上の結果のみを返す
    .build();

List<Document> filteredDocuments = retriever.similaritySearch(request);
```

取得するドキュメント数や類似度検索の閾値を定義するために、追加のオプションを `similaritySearch` メソッドに渡すことができます。

### ユーザー提供のクエリ埋め込みによる検索 {#searching-with-precomputed-embeddings}

テキストを使用した検索では、ストア自身の `EmbeddingModel` でクエリを埋め込みます。
アプリケーションが独自に埋め込みを計算する場合（たとえば、ベクターが `upsert` で書き込まれた場合など）、同じ方法でクエリを埋め込み、そのベクターを使用して検索できます。

```java
float[] queryEmbedding = myEmbeddingPipeline.embed(question);

SearchRequest request = SearchRequest.builder()
    .topK(5)
    .similarityThreshold(0.7)
    .filterExpression("tenant == 'acme'")
    .build();

List<Document> documents = retriever.similaritySearch(queryEmbedding, request);
```

リクエストには、クエリ以外のすべて（`topK`、類似度の閾値、フィルター式）を指定します。
設定されている場合でも、クエリテキストは無視されます。
ストアの `EmbeddingModel` は一切使用されないため、`upsert` で書き込み、この方法で検索するアプリケーションは、埋め込みモデルに到達できる必要はありません。

クエリ埋め込みは、比較対象となるベクターと同じ埋め込み空間にある互換性のあるエンコーダーから取得する必要があります。
通常は同じモデルですが、一部のプロバイダーはドキュメント用とクエリ用で異なる設定（それぞれ別個の入力タイプなど）を想定しているため、クエリ用として意図されている設定を使用してください。
異なる埋め込み空間のクエリベクターであっても、幅がたまたま一致した場合は拒否されません。検索は単に、もっともらしく見えて意味のない結果を返します。
自動的にチェックされる項目: ベクターは空であってはならず、`NaN` や無限大を含んではならず、ストアが次元を把握している場合はその幅がストアの次元と一致している必要があります。

クエリ埋め込みによる検索は、`upsert` と同様にストアごとのオプトイン方式です。デフォルトの実装は `UnsupportedOperationException` をスローします。
pgvector、Redis、Elasticsearch、Qdrant、OpenSearch、Chroma、MariaDB、MongoDB Atlas、Typesense、Neo4j、Couchbase で利用可能です。

### 読み取り操作と書き込み操作の分離 {#_separation_of_read_and_write_operations}

個別のインターフェースを使用することで、どのコンポーネントが書き込みアクセスを必要とし、どのコンポーネントが読み取りアクセスのみを必要とするかを明確に定義できます。

```java
// 完全なアクセス権が必要なサービスにおける書き込み操作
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

// 検索のみが必要なサービスにおける読み取り専用操作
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

この関心事の分離（separation of concerns）により、更新操作へのアクセスを真に必要とするコンポーネントのみに制限できるため、保守性と安全性の高いアプリケーションを作成するのに役立ちます。

## VectorStoreRetriever による取得操作 {#_retrieval_operations_with_vectorstoreretriever}

`VectorStoreRetriever` インターフェースは、類似度検索機能のみを公開し、ベクターストアの読み取り専用ビューを提供します。
これは最小権限の原則に従っており、基盤となるデータを変更することなくドキュメントを取得するだけでよい RAG（Retrieval-Augmented Generation）アプリケーションで特に役立ちます。

### VectorStoreRetriever を使用するメリット {#_benefits_of_using_vectorstoreretriever}

1. ***関心事の分離***: 読み取り操作と書き込み操作を明確に分離します。
2. ***インターフェース分離***: 検索機能のみを必要とするクライアントに、変更メソッドが公開されません。
3. ***関数型インターフェース***: シンプルなユースケースでは、ラムダ式やメソッド参照で実装できます。
4. ***依存関係の削減***: 検索を実行するだけでよいコンポーネントは、完全な `VectorStore` インターフェースに依存する必要がありません。

### 使用例 {#_example_usage_2}

類似度検索のみを実行する必要がある場合は、`VectorStoreRetriever` を直接使用できます。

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

この例では、サービスは `VectorStoreRetriever` インターフェースにのみ依存しているため、取得操作のみを実行し、ベクターストアを変更しないことが明確になっています。

### RAG アプリケーションとの統合 {#_integration_with_rag_applications}

`VectorStoreRetriever` インターフェースは、AI モデルにコンテキストを提供するために関連ドキュメントを取得する必要がある RAG アプリケーションで特に役立ちます。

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

        // コンテキストとして使用するためにドキュメントからコンテンツを抽出
        String context = relevantDocs.stream()
            .map(Document::getText)
            .collect(Collectors.joining("\n\n"));

        // 取得したコンテキストを使用して応答を生成
        String prompt = "Context information:\n" + context + "\n\nUser query: " + userQuery;
        return chatModel.call(prompt);
    }
}
```

このパターンにより、RAG アプリケーションにおける取得コンポーネントと生成コンポーネントのクリーンな分離が可能になります。

## ベクターの理解 {#_understanding_vectors}

[ベクターの理解](./vectors.md)

## このセクションの内容 {#_in_this_section}

- [メタデータフィルター](./filters.md)
- [バッチ処理とスキーマの初期化](./batching.md)
- [ドキュメントの削除](./delete.md)
- [ベクターの理解](./vectors.md)