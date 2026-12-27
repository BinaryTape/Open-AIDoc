# Quixotic AI Embeddings

[jinfer](https://github.com/qxoticai/qxotic/tree/main/jinfer) は、[Quixotic AI](https://qxotic.ai) プロジェクトによるピュアJVM（pure-JVM）推論エンジンです。
独立した推論サーバーや外部サービスを必要とせず、アプリケーションのJVM内で直接GGUF埋め込み（embedding）モデルやリランキング（reranking）モデルを実行します。

Spring AIアプリケーションは、2つのクラスを通じてjinferを使用します。

- `JinferEmbeddingModel` は、Spring AIの `EmbeddingModel` を実装します。
- `JinferDocumentPostProcessor` は、RAGの `DocumentPostProcessor` を実装し、ローカルのリランカーモデルを使用して取得したドキュメントをリランキングします。
  [リランキング（Reranking）](#reranking) を参照してください。

::: info
jinferのSpring AI統合は、Spring AIリポジトリの一部ではなく、Quixotic AIプロジェクトによって管理されている外部モジュールです。
そのアーティファクトは、`com.qxotic` グループの下でMaven Centralに公開されています。
:::

## 前提条件 {#_prerequisites}

- [Quixotic AI Chat](./chat.md#_prerequisites) と同じJava 25、JVMフラグ、およびSpring Bootの要件。
- [サポートされているモデル](#_supported_models) に記載されている、クラスパス上の埋め込みまたはリランキングモデルファミリー。

モデルは、ローカルの `.gguf` パス、または `Qwen/Qwen3-Embedding-0.6B-GGUF:Q8_0` のような [モデル参照（model reference）](./chat.md#_model_references) として設定します。
モデル参照は、アプリケーションの起動時、またはモデルを手動でビルドする際にダウンロードされ、キャッシュされます。

### サポートされているモデル {#_supported_models}

<table>
<tbody>
<tr>
<td>

モデル

</td>
<td>

アーティファクト

</td>
<td>

備考

</td>
</tr>
<tr>
<td>

[EmbeddingGemma 2](https://huggingface.co/unsloth/embeddinggemma-2-GGUF)

</td>
<td>

`jinfer-gemma-embedding2`

</td>
<td>

テキストに加え、`media` プロジェクターを使用して画像、音声、動画をサポートします。[メディア埋め込み](#media-embeddings) を参照してください。768次元、Matryoshka学習により最小128次元まで縮小可能。

</td>
</tr>
<tr>
<td>

[Qwen3-Embedding](https://huggingface.co/Qwen/Qwen3-Embedding-0.6B-GGUF) (0.6B, 4B, 8B)

</td>
<td>

`jinfer-qwen3`

</td>
<td>

Matryoshka学習済み: リクエストごとに出力次元数を縮小可能。

</td>
</tr>
<tr>
<td>

[LFM2.5-Embedding-350M](https://huggingface.co/LiquidAI/LFM2.5-Embedding-350M-GGUF)

</td>
<td>

`jinfer-lfm2`

</td>
<td>

固定の出力次元数。

</td>
</tr>
<tr>
<td>

[Qwen3-Reranker](https://huggingface.co/mradermacher/Qwen3-Reranker-0.6B-GGUF)

</td>
<td>

`jinfer-qwen3`

</td>
<td>

リランカー。スコアは `[0, 1]` の範囲の確率。

</td>
</tr>
<tr>
<td>

[LFM2.5-ColBERT-350M](https://huggingface.co/LiquidAI/LFM2.5-ColBERT-350M-GGUF)

</td>
<td>

`jinfer-lfm2`

</td>
<td>

リランカー。スコアはトークンごとのMaxSimコサイン（32個）の合計であり、確率ではないため負の値になる可能性があります。

</td>
</tr>
</tbody>
</table>

`jinfer-models-all` にはすべてのモデルファミリーが含まれています。

## 自動構成 {#_auto_configuration}

jinferのSpring Bootスターターと必要なモデルファミリーを追加します。
[Quixotic AI Chat](./chat.md#_auto_configuration) に示されているように、両方のBOMをインポートしてください。

::: code-group

```xml [Maven]
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jinfer-spring-ai-spring-boot-starter</artifactId>
</dependency>
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jinfer-qwen3</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'com.qxotic:jinfer-spring-ai-spring-boot-starter'
    implementation 'com.qxotic:jinfer-qwen3'
}
```

:::

オプションの `jam-native` および `jam-vector` ランタイム依存関係を追加すると、推論が高速化されます。
[オプションの行列乗算バックエンド](./chat.md#_optional_matrix_multiplication_backends) を参照してください。

### 埋め込みプロパティ {#_embedding_properties}

::: info
チャットモデルとは異なり、jinfer埋め込みモデルは `spring.ai.model.embedding=jinfer` を使用して明示的に選択する必要があります。
`spring.ai.jinfer.embedding.model` を設定しただけでは有効になりません。
:::

`spring.ai.jinfer.embedding` プレフィックスは、jinfer埋め込みモデルのプロパティプレフィックスです。

<table>
<tbody>
<tr>
<td>

プロパティ

</td>
<td>

説明

</td>
<td>

デフォルト値

</td>
</tr>
<tr>
<td>

spring.ai.model.embedding

</td>
<td>

埋め込みプロバイダーを選択します。`jinfer` に設定してください。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.embedding.model

</td>
<td>

**必須。** ローカルのGGUFパスまたはモデル参照（例: `Qwen/Qwen3-Embedding-0.6B-GGUF:Q8_0`）。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.embedding.companions.media

</td>
<td>

EmbeddingGemma 2などのマルチモーダル埋め込みモデルのマルチモーダルプロジェクター（`mmproj`）。ローカルパスまたはモデル参照として指定します。[メディアドキュメント](#media-embeddings) を有効にします。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.embedding.context-capacity

</td>
<td>

バッチ処理ウィンドウ、および埋め込み対象となる各テキストの最大長（トークン単位）。画像、音声、動画の入力もその位置としてカウントされます。値を大きくすると1回のフォワードパスにより多くのテキストを収めることができ、より長いテキストを受け入れられますが、より多くのメモリを消費します。`0` を指定すると4096トークン、またはそれより小さい場合はモデルの最大コンテキスト長が使用されます。`-1` を指定するとモデルの最大コンテキスト長が使用されます。

</td>
<td>

`0`

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.embedding.dimensions

</td>
<td>

次元数が指定されていないすべての呼び出しで使用される埋め込みの次元数、および `dimensions()` がベクターストアに報告する次元数。`0` を指定するとモデル固有（ネイティブ）の次元数が使用されます。Matryoshkaモデルはその範囲内の任意の次元数を受け入れます（EmbeddingGemma 2: 128〜768、Qwen3-Embedding: 32〜ネイティブの次元数）。固定次元のモデルはネイティブの次元数のみを受け入れます。その他の値を設定すると起動時に失敗します。

</td>
<td>

`0`

</td>
</tr>
</tbody>
</table>

```yaml
spring:
  ai:
    model:
      embedding: jinfer
    jinfer:
      embedding:
        model: Qwen/Qwen3-Embedding-0.6B-GGUF:Q8_0
        context-capacity: 2048
```

チャットモデルと埋め込みモデルは並行して設定できます。
例えば、RAGアプリケーションでは、チャットモデル、埋め込みモデル、およびインメモリの `SimpleVectorStore` を単一のJVM内で実行できます。

## ランタイムオプション {#embedding-options}

`JinferEmbeddingModel` は、標準のSpring AI `EmbeddingOptions` を受け入れます。

- `dimensions` は、ベクトルをより小さいサイズに切り詰め（トランケート）、再度L2正規化を行います。
  これはMatryoshka学習済みモデルでのみ機能します。EmbeddingGemma 2は128から768までの任意のサイズを受け入れ、Qwen3-Embeddingは32からネイティブ次元までの任意のサイズを受け入れます。
  出力次元数が固定されているモデルでは、切り詰められたプレフィックスを返す代わりにこのオプションを拒絶します。
- `model` には、ロードされたモデルを指定するか、未設定のままにする必要があります。
  各インスタンスは単一のGGUFファイルにバインドされます。

```java
EmbeddingResponse response = embeddingModel.call(
    new EmbeddingRequest(List.of("Hello World", "World is big and salvation is near"),
        EmbeddingOptions.builder().dimensions(256).build()));
```

`dimensions(int)` ビルダーメソッド、または `spring.ai.jinfer.embedding.dimensions` プロパティは、次元数が指定されていないすべての呼び出しの幅を設定し、`dimensions()` はその幅を報告します。
ベクターストアはオプションなしで埋め込みを行い、一部のストアは `dimensions()` からテーブルのサイズを決定するため、これがより短いMatryoshkaベクトルを保存する方法となります。
リクエストごとの `dimensions` 値は、そのリクエストに対して依然として優先されます。

`JinferEmbeddingModel` は入力をバッチで処理します。1回のフォワードパスで多くのテキストを一度に埋め込みます。
したがって、数百のRAGチャンクの取り込みも、チャンクごとに1パスずつではなく、数回のパスで完了します。
返される使用量に含まれるトークン数は、推定値ではなく、モデルの実際のトークナイザーから取得されます。

### クエリとドキュメントのフレーミング {#_query_and_document_framing}

検索用埋め込みモデルは、クエリ、ドキュメント、またはその両方の前にタスクプロンプトを付加して学習されています。
`JinferEmbeddingModel` は、呼び出されたメソッドに応じて、モデルカードからのプロンプトを適用します。

- `embed(String)` は検索クエリを埋め込むため、クエリプロンプトを追加します。
  `VectorStore.similaritySearch` はこのメソッドを使用します。
- `embed(Document)` および `embed(List<Document>, EmbeddingOptions, BatchingStrategy)` はドキュメントを埋め込むため、ドキュメントプロンプトを追加します。
  ベクターストアは `add` でこれらのメソッドを使用します。
- `call(EmbeddingRequest)`、`embed(List<String>)`、および `embedForResponse(List<String>)` は、指定されたとおりにテキストをそのまま埋め込みます。

例えば、LFM2.5-Embeddingはクエリの前に `query:` を、ドキュメントの前に `document:` を付け（それぞれ後ろにスペースが続きます）、Qwen3-Embeddingはクエリの前に指示（instruction）を付け、ドキュメントはそのままにします。そしてEmbeddingGemma 2はその検索クエリおよびドキュメントプロンプトを使用します。
したがって、ベクターストアは単一の `JinferEmbeddingModel` Beanを使用して、両側を正しく埋め込むことができます。
インデックスを構築するときと検索するときで、モデルファイル、量子化、次元幅、およびフレーミングを同一に保ってください。

## メディア埋め込み {#media-embeddings}

EmbeddingGemma 2は、マルチモーダルプロジェクターが `media` コンパニオンとして設定されている場合、画像、音声、動画をテキストと同じベクトル空間に埋め込みます。
`spring.ai.jinfer.embedding.companions.media` を設定するか、ビルダーで `companion("media", …)` または `companionPath("media", …)` を呼び出します。

```yaml
spring:
  ai:
    model:
      embedding: jinfer
    jinfer:
      embedding:
        model: unsloth/embeddinggemma-2-GGUF:Q8_0
        companions:
          media: unsloth/embeddinggemma-2-GGUF/mmproj-BF16.gguf
        context-capacity: 8192
        dimensions: 256
```

テキストの代わりに画像、音声、または動画の `Media` を保持する `Document` は、モデルカードの規定に従い、タスクプロンプトなしでそのメディアから直接埋め込まれます。
テキストドキュメントとクエリはプロンプトを保持するため、テキストクエリで一致するメディアドキュメントを検索できます。

```java
float[] photo = embeddingModel.embed(Document.builder()
        .media(new Media(MimeTypeUtils.IMAGE_PNG, Path.of("photo.png").toUri()))
        .build());
float[] query = embeddingModel.embed("a photo of a cat");
```

`embed(List<Document>, EmbeddingOptions, BatchingStrategy)` はテキストとメディアドキュメントの混在を受け入れ、ドキュメントの順序でベクトルを返します。
各メディアドキュメントは、それぞれ独自のフォワードパスで埋め込まれます。

メディアはインラインのバイト配列またはローカルファイルから読み取られ、リモートURLは拒絶されます。
動画は `file:` URIとして渡す必要があり、（`PATH` 上にある）`ffmpeg` を使用して最大32フレームまで、毎秒1フレームでサンプリングされます。
PDFなどの他のメディアタイプは拒絶されます。
プロジェクターなしでロードされたモデルはメディアドキュメントを拒絶します。

::: info
Spring AIのベクターストアは `add` でテキストドキュメントのみを受け入れるため、`EmbeddingModel` から取得したメディアベクトルは自身で保存してください。
:::

## 可観測性 {#_observability}

`JinferEmbeddingModel` は、`jinfer` プロバイダー名を使用して、Spring AIの標準的な埋め込みモデルのオブザベーション（observation）を記録します。
自動構成では、アプリケーションの `ObservationRegistry` と、オプションの `EmbeddingModelObservationConvention` Beanが使用されます。
[EmbeddingModelの可観測性](../../../observability/index.md#_embeddingmodel) を参照してください。

## リランキング {#reranking}

リランカーは、埋め込みの類似性ではなく、実際にクエリに答えているかどうかに基づいて、取得された各ドキュメントをスコアリングします。
`JinferDocumentPostProcessor` は、RAGの `DocumentPostProcessor` インターフェースを実装し、ローカルのリランカーモデルを実行します。

### リランキングプロパティ {#_reranking_properties}

リランカーのBeanは、`spring.ai.jinfer.rerank.model` が設定されている場合に作成されます。

<table>
<tbody>
<tr>
<td>

プロパティ

</td>
<td>

説明

</td>
<td>

デフォルト値

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.rerank.model

</td>
<td>

リランカー用のローカルGGUFパスまたはモデル参照（例: `mradermacher/Qwen3-Reranker-0.6B-GGUF:Q8_0`）。これを設定するとBeanが作成されます。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.rerank.context-capacity

</td>
<td>

クエリとドキュメントを合わせた最大長（トークン単位）。`0` を指定すると4096トークン、またはそれより小さい場合はモデルの最大コンテキスト長が使用されます。`-1` を指定するとモデルの最大コンテキスト長が使用されます。

</td>
<td>

`0`

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.rerank.instruction

</td>
<td>

リランカーに与えられるタスク指示。設定されていない場合は、モデルカードの文言が使用されます。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.rerank.top-k

</td>
<td>

上位 `top-k` 個の最適なドキュメントのみを保持します。`0` はすべてを保持します。

</td>
<td>

`0`

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.rerank.min-score

</td>
<td>

この値を下回るスコアのドキュメントを除外します。Qwen3-Rerankerのスコアは確率であり、`0.5` はモデルが「はい」と答えることを意味します。LFM2.5-ColBERTのスコアは負の値になる可能性があり、確率ではないため、ランキングや相対的なしきい値としてのみ使用してください。

</td>
<td>

-

</td>
</tr>
</tbody>
</table>

### RAGパイプラインでのリランカーの使用 {#_using_the_reranker_in_a_rag_pipeline}

自動構成された `DocumentPostProcessor` を `RetrievalAugmentationAdvisor` に追加します。

```java
@Bean
RetrievalAugmentationAdvisor ragAdvisor(VectorStore vectorStore, DocumentPostProcessor reranker) {
    return RetrievalAugmentationAdvisor.builder()
        .documentRetriever(VectorStoreDocumentRetriever.builder()
            .vectorStore(vectorStore)
            .topK(20)                       // 多めに取得し ...
            .build())
        .documentPostProcessors(reranker)   // ... その後リランカーに最適なものを絞り込ませる
        .build();
}
```

返されるドキュメントは、評価の高い順にソートされます。
各ドキュメントの `getScore()` にはリランカーの関連性スコアが保持され、ベクターストアからの類似度スコアが上書きされます。
同じスコアを持つドキュメントは元の順序を維持します。
1回の呼び出しに含まれるすべてのドキュメントは処理済みのクエリプレフィックスを共有するため、クエリはドキュメントごとではなく一度だけ処理されます。

## 手動構成 {#_manual_configuration}

Spring Bootの自動構成を使用せずにjinferを利用するには、`com.qxotic:jinfer-spring-ai` と必要なモデルファミリーに依存関係を追加します。
リランキングを行う場合は、`org.springframework.ai:spring-ai-rag` も追加してください。

```java
try (var embeddingModel = JinferEmbeddingModel.builder()
            .model("Qwen/Qwen3-Embedding-0.6B-GGUF:Q8_0")   // または .modelPath(Path.of("embed.gguf"))
            .contextCapacity(2048)
            .build();
     var reranker = JinferDocumentPostProcessor.builder()
            .model("mradermacher/Qwen3-Reranker-0.6B-GGUF:Q8_0")
            .topK(1)
            .build()) {

    float[] vector = embeddingModel.embed("How do I reset my password?");
    System.out.println("Dimensions: " + vector.length);

    List<Document> ranked = reranker.process(new Query("How do I reset my password?"), List.of(
            new Document("Use the password reset link on the sign-in page."),
            new Document("Standard shipping takes three business days.")));
}
```

モデルを独自にビルドする場合、そのモデルの所有権はアプリケーションにあります。try-with-resources文を使用するか、シャットダウン時にクローズしてください。

## 並行性とリソース {#_concurrency_and_resources}

各インスタンスはリクエストを1つずつ処理します。
並列処理を行うには、複数のインスタンスをビルドしてください。オペレーティングシステムのページキャッシュによって、メモリマップされた重みがインスタンス間で共有されます。
あるいは、コード側で管理するアリーナ（arena）に `Models.loadEmbedder(…)` または `Models.loadReranker(…)` を使用して重みを一度ロードし、`model(loaded)` を使用して各インスタンスをビルドします。
アリーナは、そのアリーナ上で構築されたすべてのインスタンスがクローズされた後にのみクローズしてください。

## 関連ページ {#_related_pages}

- [Quixotic AI Chat](./chat.md)
- [Quixotic AI Decision Models](./decision.md)
- [Embeddings Model API](../../../models/embeddings.md)
- [Retrieval Augmented Generation](../../../rag/index.md)
- [例: 単一JVM内でのローカルRAG](https://github.com/qxoticai/qxotic/tree/main/jinfer/jinfer-example-local-rag)