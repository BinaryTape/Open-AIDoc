# Qxotic jinfer Embeddings

[jinfer](https://qxotic.ai/jinfer) は、[Qxotic AI](https://qxotic.ai) プロジェクトによるピュア JVM 推論エンジンです。
独立した推論サーバーや外部サービスを必要とせず、アプリケーションの JVM 内で直接 GGUF 埋め込みモデルおよびリランキングモデルを実行します。

Spring AI アプリケーションは、以下の 2 つのクラスを介して jinfer を使用します。

- `JinferEmbeddingModel`: Spring AI の `EmbeddingModel` を実装します。
- `JinferDocumentPostProcessor`: RAG の `DocumentPostProcessor` を実装し、ローカルのリランカーモデルを使用して取得したドキュメントをリランキングします。[リランキング](#reranking)を参照してください。

::: info
jinfer の Spring AI 統合は Qxotic AI プロジェクトによって保守されている外部モジュールであり、Spring AI リポジトリの一部ではありません。
そのアーティファクトは、`com.qxotic` グループ配下の Maven Central に公開されています。
:::

## 前提条件 {#_prerequisites}

jinfer 埋め込みモデルには、[jinfer チャットモデル](../chat/jinfer-chat.md#_prerequisites)と同じ要件があります。

- Java 25 以降。
- JVM フラグ `--add-modules jdk.incubator.vector --enable-native-access=ALL-UNNAMED`。
- Spring Boot 4.1 および Spring AI 2.0。

モデルは、ローカルの `.gguf` パス、または `Qwen/Qwen3-Embedding-0.6B-GGUF:Q8_0` のような[モデル参照](../chat/jinfer-chat.md#_model_references)として設定されます。
モデル参照は初回使用時にダウンロードされ、キャッシュされます。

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

[Qwen3-Embedding](https://huggingface.co/Qwen/Qwen3-Embedding-0.6B-GGUF) (0.6B, 4B, 8B)

</td>
<td>

`jinfer-qwen3`

</td>
<td>

Matryoshka 学習済み: リクエストごとに出力次元を縮小可能。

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

固定の出力次元。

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

リランカー。スコアは `[0, 1]` の確率値。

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

リランカー。スコアは上限のない MaxSim 合計値。

</td>
</tr>
</tbody>
</table>

`jinfer-models-all` にはすべてのモデルファミリが含まれています。

## 自動設定 {#_auto_configuration}

jinfer Spring Boot スターターと必要なモデルファミリを追加します。
[jinfer チャットモデル](../chat/jinfer-chat.md#_auto_configuration)のドキュメントに示されているように、両方の BOM をインポートしてください。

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
    implementation platform('org.springframework.ai:spring-ai-bom:2.0.1')
    implementation platform('com.qxotic:jinfer-bom:0.3.1')
    implementation 'com.qxotic:jinfer-spring-ai-spring-boot-starter'
    implementation 'com.qxotic:jinfer-qwen3'
}
```

:::

オプションの `jam-native` および `jam-vector` ランタイム依存関係を使用すると、推論を高速化できます。
[オプションの行列乗算バックエンド](../chat/jinfer-chat.md#_optional_matrix_multiplication_backends)を参照してください。

### 埋め込みプロパティ {#_embedding_properties}

::: info
チャットモデルとは異なり、jinfer 埋め込みモデルは `spring.ai.model.embedding=jinfer` で明示的に選択する必要があります。
`spring.ai.jinfer.embedding.model` を設定しただけでは有効になりません。
:::

`spring.ai.jinfer.embedding` プレフィックスは、jinfer 埋め込みモデルのプロパティプレフィックスです。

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

埋め込みプロバイダーを選択します。`jinfer` に設定します。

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

**必須。** ローカルの GGUF パスまたはモデル参照（例: `Qwen/Qwen3-Embedding-0.6B-GGUF:Q8_0`）。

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

バッチ処理ウィンドウ、および埋め込まれる各テキストの最大長（トークン単位）。値を大きくすると、1 回のフォワードパス（forward pass）により多くのテキストが収まり、より長いテキストを受け付けるようになりますが、メモリ使用量が増加します。`0` を指定すると、モデルの最大コンテキスト長が使用されます。

</td>
<td>

`2048`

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
たとえば、RAG アプリケーションは、そのチャットモデル、埋め込みモデル、およびインメモリの `SimpleVectorStore` を単一の JVM 内で実行できます。

## ランタイムオプション {#embedding-options}

`JinferEmbeddingModel` は、標準の Spring AI `EmbeddingOptions` を受け付けます。

- `dimensions`: ベクトルをより小さなサイズに切り詰め、再度 L2 正規化を行います。これは Matryoshka 学習されたモデルでのみ機能します。Qwen3-Embedding は 32 からネイティブ次元までの任意のサイズを受け付けます。固定の出力次元を持つモデルは、切り詰められたプレフィックスを返す代わりに、このオプションを拒否します。
- `model`: ロードされたモデルと一致するか、未設定である必要があります。各インスタンスは 1 つの GGUF ファイルにバインドされます。

```java
EmbeddingResponse response = embeddingModel.call(
    new EmbeddingRequest(List.of("Hello World", "World is big and salvation is near"),
        EmbeddingOptions.builder().dimensions(256).build()));
```

`JinferEmbeddingModel` は入力をバッチで処理します。1 回のフォワードパスで多数のテキストを一度に埋め込みます。
そのため、数百個の RAG チャンクを取り込む場合でも、チャンクごとに 1 回ずつパスを実行するのではなく、数回のパスで完了します。
返される使用状況（usage）のトークン数は、推定値ではなく、モデルの実際のトークナイザーによって計測されたものです。

`JinferEmbeddingModel` は、`jinfer` プロバイダー名を使用して Spring AI の標準的な埋め込みモデルのオブザーバビリティ情報（observations）を記録します。

## リランキング {#reranking}

リランカーは、埋め込みの類似度ではなく、取得した各ドキュメントが実際にクエリの回答になっているかどうかに基づいてスコアリングします。
`JinferDocumentPostProcessor` は、RAG の `DocumentPostProcessor` インターフェースを実装し、ローカルのリランカーモデルを実行します。

### リランキングプロパティ {#_reranking_properties}

リランカーの Bean は、`spring.ai.jinfer.rerank.model` が設定されたときに作成されます。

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

リランカー用のローカル GGUF パスまたはモデル参照（例: `mradermacher/Qwen3-Reranker-0.6B-GGUF:Q8_0`）。これを設定すると Bean が作成されます。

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

クエリとドキュメントを合わせた最大長（トークン単位）。`0` を指定すると、モデルの最大コンテキスト長が使用されます。

</td>
<td>

`2048`

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.rerank.instruction

</td>
<td>

リランカーに与えるタスク指示（instruction）。未設定の場合は、モデルカードに記載されている文言が使用されます。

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

上位 `top-k` 件の最適なドキュメントのみを保持します。`0` を指定すると、すべて保持します。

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

この値を下回るスコアのドキュメントを除外します。Qwen3-Reranker のスコアは確率値であり、`0.5` はモデルが「はい」と答えることを意味します。LFM2.5-ColBERT のスコアには上限がないため、順位付けまたは相対的な閾値としてのみ使用してください。

</td>
<td>

-

</td>
</tr>
</tbody>
</table>

### RAG パイプラインでのリランカーの使用 {#_using_the_reranker_in_a_rag_pipeline}

自動設定された `DocumentPostProcessor` を `RetrievalAugmentationAdvisor` に追加します。

```java
@Bean
RetrievalAugmentationAdvisor ragAdvisor(VectorStore vectorStore, DocumentPostProcessor reranker) {
    return RetrievalAugmentationAdvisor.builder()
        .documentRetriever(VectorStoreDocumentRetriever.builder()
            .vectorStore(vectorStore)
            .topK(20)                       // 多めに取得し...
            .build())
        .documentPostProcessors(reranker)   // ...リランカーに最適なものを絞り込ませる
        .build();
}
```

返されるドキュメントは、スコアの高い順にソートされます。
各ドキュメントの `getScore()` にはリランカーの関連性スコアが格納され、ベクターストアからの類似度スコアが置き換えられます。
スコアが同じドキュメントは、元の順序が維持されます。
1 回の呼び出しに含まれるすべてのドキュメントは処理済みのクエリプレフィックスを共有するため、クエリはドキュメントごとではなく 1 回だけ処理されます。

## 手動設定 {#_manual_configuration}

Spring Boot の自動設定を使用せずに jinfer を利用するには、`com.qxotic:jinfer-spring-ai` と必要なモデルファミリに依存関係を設定します。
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

モデルを独自にビルドする場合、そのモデルの管理責任はアプリケーション側にあります。try-with-resources を使用するか、シャットダウン時にクローズしてください。

各インスタンスはリクエストを 1 つずつ処理します。
並列処理を行う場合は複数のインスタンスをビルドしてください。OS のページキャッシュによって、インスタンス間でメモリマップされた重みが共有されます。
あるいは、コード側で管理する arena（アリーナ）に重みをロードし、`model(loaded)` を指定してビルドした上で、`fork()` を使って追加のパイプラインを作成することも可能です。

## 関連ページ {#_related_pages}

- [Qxotic jinfer Chat](../chat/jinfer-chat.md)
- [Retrieval Augmented Generation](../retrieval-augmented-generation.md)
- [Example: local RAG in a single JVM](https://github.com/qxoticai/qxotic/tree/main/jinfer/jinfer-example-local-rag)