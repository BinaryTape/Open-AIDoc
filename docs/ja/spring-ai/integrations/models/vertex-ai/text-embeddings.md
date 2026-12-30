# Google Vertex AI テキスト埋め込み

Vertex AI は、テキストとマルチモーダルの2種類の埋め込みモデルをサポートしています。
本ドキュメントでは、Vertex AI の [Text embeddings API](https://cloud.google.com/vertex-ai/generative-ai/docs/model-reference/text-embeddings-api) を使用してテキスト埋め込みを作成する方法について説明します。

Vertex AI テキスト埋め込み API は、密ベクトル（dense vector）表現を使用します。
単語を直接数値にマッピングする傾向があるスパースベクトル（sparse vector）とは異なり、密ベクトルはテキストの一節の意味をより適切に表現するように設計されています。
生成AIにおいて密ベクトル埋め込みを使用する利点は、単語や構文の直接的な一致を検索する代わりに、たとえその一節で同じ言語が使われていなくても、クエリの意味に合致する一節をより的確に検索できる点にあります。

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
これらのリポジトリをビルドシステムに追加するには、[アーティファクトリポジトリ](../../../get-started/project-setup.md#artifact-repositories)セクションを参照してください。

依存関係の管理を容易にするため、Spring AI はプロジェクト全体で一貫したバージョンの Spring AI が使用されるようにする BOM (bill of materials) を提供しています。
ビルドシステムに Spring AI BOM を追加するには、[依存関係の管理](../../../get-started/project-setup.md#dependency-management)セクションを参照してください。

## 自動構成 {#_auto_configuration}

Spring AI は、VertexAI 埋め込みモデル用の Spring Boot 自動構成（auto-configuration）を提供します。
これを有効にするには、プロジェクトの Maven `pom.xml` ファイルに次の依存関係を追加します。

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
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../../get-started/project-setup.md#dependency-management)セクションを参照してください。
:::

### 埋め込みプロパティ {#_embedding_properties}

プレフィックス `spring.ai.vertex.ai.embedding` は、VertexAI Embedding API に接続するためのプロパティプレフィックスとして使用されます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.vertex.ai.embedding.project-id | Google Cloud Platform のプロジェクト ID | - |
| spring.ai.vertex.ai.embedding.location | リージョン | - |
| spring.ai.vertex.ai.embedding.api-endpoint | Vertex AI Embedding API エンドポイント。 | - |

::: info
埋め込み自動構成の有効化および無効化は、プレフィックス `spring.ai.model.embedding` を持つトップレベルプロパティを介して構成されるようになりました。

有効にする場合: spring.ai.model.embedding.text=vertexai（デフォルトで有効）

無効にする場合: spring.ai.model.embedding.text=none（または vertexai に一致しない任意の値）

この変更は、複数のモデルの構成を可能にするために行われました。
:::

プレフィックス `spring.ai.vertex.ai.embedding.text` は、VertexAI Text Embedding の埋め込みモデル実装を構成するためのプロパティプレフィックスです。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.model.embedding.text | Vertex AI Embedding API モデルを有効にします。 | vertexai |
| spring.ai.vertex.ai.embedding.text.model | 使用する [Vertex テキスト埋め込みモデル](https://cloud.google.com/vertex-ai/generative-ai/docs/embeddings/get-text-embeddings#supported-models) | text-embedding-004 |
| spring.ai.vertex.ai.embedding.text.task-type | モデルがより高品質な埋め込みを生成できるようにするための、意図されるダウンストリームアプリケーション。利用可能な [task-types](https://cloud.google.com/vertex-ai/generative-ai/docs/model-reference/text-embeddings-api#request_body) | `RETRIEVAL_DOCUMENT` |
| spring.ai.vertex.ai.embedding.text.title | オプションのタイトル。task_type=RETRIEVAL_DOCUMENT の場合のみ有効。 | - |
| spring.ai.vertex.ai.embedding.text.output-dimensionality | 生成される出力埋め込みが持つべき次元数。モデルバージョン004以降でサポートされています。このパラメーターを使用して、ストレージの最適化などの目的で埋め込みサイズを縮小できます。 | - |

## コントローラーのサンプル {#_sample_controller}

新しい Spring Boot プロジェクトを[作成](https://start.spring.io/)し、pom（または gradle）の依存関係に `spring-ai-starter-model-vertex-ai-embedding` を追加します。

VertexAi チャットモデルを有効化および構成するために、`src/main/resources` ディレクトリ配下に `application.properties` ファイルを追加します。

```application.properties
spring.ai.vertex.ai.embedding.project-id=<YOUR_PROJECT_ID>
spring.ai.vertex.ai.embedding.location=<YOUR_PROJECT_LOCATION>
spring.ai.vertex.ai.embedding.text.model=text-embedding-004
```

これにより、クラスに注入できる `VertexAiTextEmbeddingModel` 実装が作成されます。
以下は、埋め込み生成に埋め込みモデルを使用するシンプルな `@Controller` クラスの例です。

```java
@RestController
public class EmbeddingController {

    private final EmbeddingModel embeddingModel;

    @Autowired
    public EmbeddingController(EmbeddingModel embeddingModel) {
        this.embeddingModel = embeddingModel;
    }

    @GetMapping("/ai/embedding")
    public Map embed(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        EmbeddingResponse embeddingResponse = this.embeddingModel.embedForResponse(List.of(message));
        return Map.of("embedding", embeddingResponse);
    }
}
```

## 手動構成 {#_manual_configuration}

[VertexAiTextEmbeddingModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-vertex-ai-embedding/src/main/java/org/springframework/ai/vertexai/embedding/text/VertexAiTextEmbeddingModel.java) は `EmbeddingModel` を実装しています。

プロジェクトの Maven `pom.xml` ファイルに `spring-ai-vertex-ai-embedding` 依存関係を追加します。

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
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../../get-started/project-setup.md#dependency-management)セクションを参照してください。
:::

次に、`VertexAiTextEmbeddingModel` を作成し、テキスト生成に使用します。

```java
VertexAiEmbeddingConnectionDetails connectionDetails =
    VertexAiEmbeddingConnectionDetails.builder()
        .projectId(System.getenv(<VERTEX_AI_GEMINI_PROJECT_ID>))
        .location(System.getenv(<VERTEX_AI_GEMINI_LOCATION>))
        .build();

VertexAiTextEmbeddingOptions options = VertexAiTextEmbeddingOptions.builder()
    .model(VertexAiTextEmbeddingOptions.DEFAULT_MODEL_NAME)
    .build();

var embeddingModel = new VertexAiTextEmbeddingModel(connectionDetails, options);

EmbeddingResponse embeddingResponse = embeddingModel
	.embedForResponse(List.of("Hello World", "World is big and salvation is near"));
```

### Google サービスアカウントからの認証情報の読み込み {#_load_credentials_from_a_google_service_account}

サービスアカウントの JSON ファイルからプログラムによって GoogleCredentials を読み込むには、次のように記述できます。

```java
GoogleCredentials credentials = GoogleCredentials.fromStream(<INPUT_STREAM_TO_CREDENTIALS_JSON>)
        .createScoped("https://www.googleapis.com/auth/cloud-platform");
credentials.refreshIfExpired();

VertexAiEmbeddingConnectionDetails connectionDetails =
    VertexAiEmbeddingConnectionDetails.builder()
        .projectId(System.getenv(<VERTEX_AI_GEMINI_PROJECT_ID>))
        .location(System.getenv(<VERTEX_AI_GEMINI_LOCATION>))
        .apiEndpoint(endpoint)
        .predictionServiceSettings(
            PredictionServiceSettings.newBuilder()
                .setEndpoint(endpoint)
                .setCredentialsProvider(FixedCredentialsProvider.create(credentials))
                .build())
        .build();
```