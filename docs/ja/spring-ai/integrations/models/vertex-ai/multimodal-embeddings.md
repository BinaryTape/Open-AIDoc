# Google Vertex AI マルチモーダル埋め込み

::: info
実験的（EXPERIMENTAL）。
実験目的でのみ使用されます。
現時点では `VectorStores` との互換性はありません。
:::

Vertex AI は、テキストとマルチモーダルの2種類の埋め込みモデルをサポートしています。
このドキュメントでは、Vertex AI [Multimodal embeddings API](https://cloud.google.com/vertex-ai/generative-ai/docs/embeddings/get-multimodal-embeddings) を使用してマルチモーダル埋め込みを作成する方法について説明します。

マルチモーダル埋め込みモデルは、画像、テキスト、動画データを組み合わせた入力に基づいて、1408次元のベクトルを生成します。
生成された埋め込みベクトルは、画像分類や動画コンテンツのモデレーションといった後続のタスクに使用できます。

画像埋め込みベクトルとテキスト埋め込みベクトルは、同じ次元数を持つ同一の意味空間に存在します。
そのため、テキストによる画像検索や、画像による動画検索などのユースケースにおいて、これらのベクトルを相互に利用できます。

::: info
Vertex AI Multimodal API には[以下の制限](https://cloud.google.com/vertex-ai/generative-ai/docs/embeddings/get-multimodal-embeddings#api-limits)が適用されます。
:::

::: tip
テキストのみの埋め込みのユースケースには、代わりに [Vertex AI text-embeddings model](./text-embeddings.md) を使用することをお勧めします。
:::

## 前提条件 {#_prerequisites}

- お使いのOSに適した [gcloud](https://cloud.google.com/sdk/docs/install) CLI をインストールします。
- 以下のコマンドを実行して認証を行います。
  `PROJECT_ID` を Google Cloud のプロジェクトIDに、`ACCOUNT` を Google Cloud のユーザー名に置き換えてください。

```
gcloud config set project <PROJECT_ID> &&
gcloud auth application-default login <ACCOUNT>
```

### リポジトリとBOMの追加 {#_add_repositories_and_bom}

Spring AI のアーティファクトは、Maven Central および Spring Snapshot リポジトリで公開されています。
これらのリポジトリをビルドシステムに追加するには、[アーティファクトリポジトリ](../../../get-started/project-setup.md#artifact-repositories)セクションを参照してください。

依存関係の管理を容易にするため、Spring AI はプロジェクト全体で一貫したバージョンの Spring AI が使用されるように BOM（bill of materials）を提供しています。
Spring AI BOM をビルドシステムに追加するには、[依存関係の管理](../../../get-started/project-setup.md#dependency-management)セクションを参照してください。

## 自動構成 {#_auto_configuration}

Spring AI は、Vertex AI 埋め込みモデル用の Spring Boot 自動構成を提供します。
これを有効にするには、プロジェクトの Maven `pom.xml` ファイルに以下の依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-vertex-ai-embedding</artifactId>
</dependency>
```

または、Gradle の `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-vertex-ai-embedding'
}
```

::: tip
ビルドファイルへの Spring AI BOM の追加については、[依存関係の管理](../../../get-started/project-setup.md#dependency-management)セクションを参照してください。
:::

### 埋め込みプロパティ {#_embedding_properties}

プレフィックス `spring.ai.vertex.ai.embedding` は、Vertex AI Embedding API に接続するためのプロパティプレフィックスとして使用されます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.vertex.ai.embedding.project-id | Google Cloud Platform のプロジェクト ID | - |
| spring.ai.vertex.ai.embedding.location | リージョン | - |
| spring.ai.vertex.ai.embedding.api-endpoint | Vertex AI Embedding API エンドポイント。 | - |

::: info
埋め込みの自動構成の有効化および無効化は、プレフィックス `spring.ai.model.embedding` を持つトップレベルプロパティを介して構成されるようになりました。

有効化する場合: spring.ai.model.embedding.multimodal=vertexai（デフォルトで有効）

無効化する場合: spring.ai.model.embedding.multimodal=none（または vertexai に一致しない任意の値）

この変更は、複数のモデルの設定を可能にするために行われました。
:::

プレフィックス `spring.ai.vertex.ai.embedding.multimodal` は、Vertex AI Multimodal Embedding 用の埋め込みモデル実装を構成するためのプロパティプレフィックスです。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.model.embedding.multimodal=vertexai | Vertex AI Embedding API モデルを有効化します。 | vertexai |
| spring.ai.vertex.ai.embedding.multimodal.model | マルチモーダル埋め込みを取得するために使用するモデル: | multimodalembedding@001 |
| spring.ai.vertex.ai.embedding.multimodal.output-dimensionality | より低次元の埋め込みを指定します。デフォルトでは、埋め込みリクエストはデータタイプに対して 1408 の float ベクトルを返します。テキストおよび画像データに対して、より低次元の埋め込み（128、256、または 512 の float ベクトル）を指定することも可能です。 | 1408 |

## 手動構成 {#_manual_configuration}

[VertexAiMultimodalEmbeddingModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-vertex-ai-embedding/src/main/java/org/springframework/ai/vertexai/embedding/multimodal/VertexAiMultimodalEmbeddingModel.java) は `DocumentEmbeddingModel` を実装しています。

プロジェクトの Maven `pom.xml` ファイルに `spring-ai-vertex-ai-embedding` の依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-vertex-ai-embedding</artifactId>
</dependency>
```

または、Gradle の `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-vertex-ai-embedding'
}
```

::: tip
ビルドファイルへの Spring AI BOM の追加については、[依存関係の管理](../../../get-started/project-setup.md#dependency-management)セクションを参照してください。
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

var embeddingModel = new VertexAiMultimodalEmbeddingModel(connectionDetails, options);

// ドキュメントはテキストまたは1つのメディアアイテムを保持します: 入力ごとに1つのドキュメントを埋め込みます
var textDocument = Document.builder().text("Hello World").build();

var imageDocument = Document.builder()
    .media(new Media(MimeTypeUtils.IMAGE_PNG, new ClassPathResource("/test.image.png")))
    .build();

var videoDocument = Document.builder()
    .media(new Media(new MimeType("video", "mp4"), new ClassPathResource("/test.video.mp4")))
    .build();

DocumentEmbeddingRequest embeddingRequest = new DocumentEmbeddingRequest(
        List.of(textDocument, imageDocument, videoDocument));

// ドキュメントごとに1つの結果が同じ順序で返されます: テキスト、画像、動画
EmbeddingResponse embeddingResponse = embeddingModel.call(embeddingRequest);
```