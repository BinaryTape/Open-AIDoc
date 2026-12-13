# Google VertexAI Multimodal Embeddings

::: info
実験的（EXPERIMENTAL）。実験目的でのみ使用されます。まだ `VectorStores` との互換性はありません。
:::

Vertex AI は、テキストとマルチモーダルの2種類の埋め込みモデルをサポートしています。
このドキュメントでは、Vertex AI の [Multimodal embeddings API](https://cloud.google.com/vertex-ai/generative-ai/docs/embeddings/get-multimodal-embeddings) を使用してマルチモーダル埋め込みを作成する方法について説明します。

マルチモーダル埋め込みモデルは、指定された入力（画像、テキスト、動画データの組み合わせが可能）に基づいて、1408次元のベクトルを生成します。
生成された埋め込みベクトルは、画像分類や動画のコンテンツモデレーションなどの後続タスクに使用できます。

画像埋め込みベクトルとテキスト埋め込みベクトルは、同じ次元数の同一セマンティック空間（意味空間）に存在します。
その結果、テキストによる画像検索や、画像による動画検索などのユースケースにおいて、これらのベクトルを相互に利用できます。

::: info
VertexAI Multimodal API には [次の制限事項](https://cloud.google.com/vertex-ai/generative-ai/docs/embeddings/get-multimodal-embeddings#api-limits) が課されています。
:::

::: tip
テキストのみの埋め込みのユースケースでは、代わりに [Vertex AI text-embeddings model](./vertexai-embeddings-text.md) を使用することをお勧めします。
:::

## 前提条件 {#_prerequisites}

- お使いの OS に適した [gcloud](https://cloud.google.com/sdk/docs/install) CLI をインストールします。
- 次のコマンドを実行して認証を行います。
  `PROJECT_ID` を Google Cloud のプロジェクト ID に、`ACCOUNT` を Google Cloud のユーザー名に置き換えてください。

```
gcloud config set project <PROJECT_ID> &&
gcloud auth application-default login <ACCOUNT>
```

### リポジトリと BOM の追加 {#_add_repositories_and_bom}

Spring AI のアーティファクトは、Maven Central および Spring Snapshot リポジトリで公開されています。
これらのリポジトリをビルドシステムに追加するには、[アーティファクトリポジトリ](../../getting-started.md#artifact-repositories) セクションを参照してください。

依存関係の管理を容易にするため、Spring AI はプロジェクト全体で一貫したバージョンの Spring AI が使用されるように BOM（部品表: bill of materials）を提供しています。ビルドシステムに Spring AI BOM を追加するには、[依存関係の管理](../../getting-started.md#dependency-management) セクションを参照してください。

## 自動構成 {#_auto_configuration}

::: info
Spring AI の自動構成およびスターターモジュールのアーティファクト名に大きな変更がありました。
詳細については、[アップグレードノート](https://docs.spring.io/spring-ai/reference/upgrade-notes.html) を参照してください。
:::

Spring AI は VertexAI Embedding Model 用の Spring Boot 自動構成を提供します。
これを有効にするには、プロジェクトの Maven `pom.xml` ファイルに次の依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-vertex-ai-embedding</artifactId>
</dependency>
```

または Gradle の `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-vertex-ai-embedding'
}
```

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../getting-started.md#dependency-management) セクションを参照してください。
:::

### 埋め込みプロパティ {#_embedding_properties}

プレフィックス `spring.ai.vertex.ai.embedding` は、VertexAI Embedding API に接続するためのプロパティプレフィックスとして使用されます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.vertex.ai.embedding.project-id | Google Cloud Platform のプロジェクト ID | - |
| spring.ai.vertex.ai.embedding.location | リージョン | - |
| spring.ai.vertex.ai.embedding.api-endpoint | Vertex AI Embedding API のエンドポイント。 | - |

::: info
埋め込みの自動構成の有効化および無効化は、プレフィックス `spring.ai.model.embedding` を持つトップレベルのプロパティを介して構成するようになりました。

有効にする場合: spring.ai.model.embedding.multimodal=vertexai（デフォルトで有効）

無効にする場合: spring.ai.model.embedding.multimodal=none（または vertexai に一致しない任意の値）

この変更は、複数のモデルの構成を可能にするために行われました。
:::

プレフィックス `spring.ai.vertex.ai.embedding.multimodal` は、VertexAI Multimodal Embedding の埋め込みモデル実装を構成するためのプロパティプレフィックスです。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.vertex.ai.embedding.multimodal.enabled（削除され、無効になりました） | Vertex AI Embedding API モデルを有効にします。 | true |
| spring.ai.model.embedding.multimodal=vertexai | Vertex AI Embedding API モデルを有効にします。 | vertexai |
| spring.ai.vertex.ai.embedding.multimodal.model | マルチモーダル埋め込みを取得するには、次のモデルを使用できます: | multimodalembedding@001 |
| spring.ai.vertex.ai.embedding.multimodal.dimensions | 低次元の埋め込みを指定します。デフォルトでは、埋め込みリクエストはデータ型に対して 1408 の float ベクトルを返します。テキストおよび画像データに対して、より低次元の埋め込み（128、256、または 512 の float ベクトル）を指定することもできます。 | 1408 |
| spring.ai.vertex.ai.embedding.multimodal.video-start-offset-sec | 動画セグメントの開始オフセット（秒単位）。指定しない場合は、max(0, endOffsetSec - 120) で計算されます。 | - |
| spring.ai.vertex.ai.embedding.multimodal.video-end-offset-sec | 動画セグメントの終了オフセット（秒単位）。指定しない場合は、min(video length, startOffSec + 120) で計算されます。startOffSec と endOffSec の両方が指定されている場合、endOffsetSec は min(startOffsetSec+120, endOffsetSec) に調整されます。 | - |
| spring.ai.vertex.ai.embedding.multimodal.video-interval-sec | 埋め込みが生成される動画の間隔。interval_sec の最小値は 4 です。間隔が 4 未満の場合、InvalidArgumentError が返されます。間隔の最大値に制限はありません。ただし、間隔が min(video length, 120s) より大きい場合、生成される埋め込みの品質に影響します。デフォルト値: 16。 | - |

## 手動構成 {#_manual_configuration}

[VertexAiMultimodalEmbeddingModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-vertex-ai-embedding/src/main/java/org/springframework/ai/vertexai/embedding/VertexAiMultimodalEmbeddingModel.java) は `DocumentEmbeddingModel` を実装しています。

プロジェクトの Maven `pom.xml` ファイルに `spring-ai-vertex-ai-embedding` 依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-vertex-ai-embedding</artifactId>
</dependency>
```

または Gradle の `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-vertex-ai-embedding'
}
```

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../getting-started.md#dependency-management) セクションを参照してください。
:::

次に、`VertexAiMultimodalEmbeddingModel` を作成し、埋め込みの生成に使用します。

```java
VertexAiEmbeddingConnectionDetails connectionDetails =
    VertexAiEmbeddingConnectionDetails.builder()
        .projectId(System.getenv(<VERTEX_AI_GEMINI_PROJECT_ID>))
        .location(System.getenv(<VERTEX_AI_GEMINI_LOCATION>))
        .build();

VertexAiMultimodalEmbeddingOptions options = VertexAiMultimodalEmbeddingOptions.builder()
    .model(VertexAiMultimodalEmbeddingOptions.DEFAULT_MODEL_NAME)
    .build();

var embeddingModel = new VertexAiMultimodalEmbeddingModel(this.connectionDetails, this.options);

Media imageMedial = new Media(MimeTypeUtils.IMAGE_PNG, new ClassPathResource("/test.image.png"));
Media videoMedial = new Media(new MimeType("video", "mp4"), new ClassPathResource("/test.video.mp4"));

var document = new Document("Explain what do you see on this video?", List.of(this.imageMedial, this.videoMedial), Map.of());

EmbeddingResponse embeddingResponse = this.embeddingModel
	.embedForResponse(List.of("Hello World", "World is big and salvation is near"));

DocumentEmbeddingRequest embeddingRequest = new DocumentEmbeddingRequest(List.of(this.document),
        EmbeddingOptions.EMPTY);

EmbeddingResponse embeddingResponse = multiModelEmbeddingModel.call(this.embeddingRequest);

assertThat(embeddingResponse.getResults()).hasSize(3);
```