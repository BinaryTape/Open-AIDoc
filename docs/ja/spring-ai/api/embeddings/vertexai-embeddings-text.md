# Google VertexAI Text Embeddings

Vertex AI は、テキストとマルチモーダルの2種類の埋め込み（embeddings）モデルをサポートしています。
このドキュメントでは、Vertex AI の [Text embeddings API](https://cloud.google.com/vertex-ai/generative-ai/docs/model-reference/text-embeddings-api) を使用してテキスト埋め込みを作成する方法について説明します。

Vertex AI text embeddings API は密ベクトル（dense vector）表現を使用します。
単語を直接数値にマッピングしがちな疎ベクトル（sparse vector）とは異なり、密ベクトルはテキストの意味をより適切に表現するように設計されています。
生成AIにおいて密ベクトル埋め込みを使用する利点は、単語や構文の直接的な一致を検索する代わりに、同じ言語を使用していなくても、クエリの意味に合致するテキストパッセージをより的確に検索できる点にあります。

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
ビルドシステムへのこれらリポジトリの追加については、[アーティファクトリポジトリ](../../getting-started.md#artifact-repositories)セクションを参照してください。

依存関係の管理を容易にするため、Spring AI はプロジェクト全体で一貫したバージョンの Spring AI が使用されるように BOM（bill of materials）を提供しています。ビルドシステムへの Spring AI BOM の追加については、[依存関係管理](../../getting-started.md#dependency-management)セクションを参照してください。

## 自動設定 {#_auto_configuration}

::: info
Spring AI の自動設定およびスターターモジュールのアーティファクト名に大幅な変更がありました。
詳細については、[アップグレードノート](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)を参照してください。
:::

Spring AI は、VertexAI Embedding Model 向けの Spring Boot 自動設定を提供します。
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
ビルドファイルへの Spring AI BOM の追加については、[依存関係管理](../../getting-started.md#dependency-management)セクションを参照してください。
:::

### 埋め込みプロパティ {#_embedding_properties}

VertexAI Embedding API に接続するためのプロパティプレフィックスとして、`spring.ai.vertex.ai.embedding` が使用されます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.vertex.ai.embedding.project-id | Google Cloud Platform のプロジェクト ID | - |
| spring.ai.vertex.ai.embedding.location | リージョン | - |
| spring.ai.vertex.ai.embedding.api-endpoint | Vertex AI Embedding API エンドポイント。 | - |

::: info
埋め込みの自動設定の有効化と無効化は、プレフィックス `spring.ai.model.embedding` を持つトップレベルプロパティを介して設定するようになりました。

有効にする場合: spring.ai.model.embedding.text=vertexai（デフォルトで有効）

無効にする場合: spring.ai.model.embedding.text=none（または vertexai に一致しない任意の値）

この変更は、複数のモデルの設定を可能にするために行われました。
:::

プレフィックス `spring.ai.vertex.ai.embedding.text` は、VertexAI Text Embedding の埋め込みモデル実装を設定するためのプロパティプレフィックスです。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.vertex.ai.embedding.text.enabled（削除され、無効になりました） | Vertex AI Embedding API モデルを有効にします。 | true |
| spring.ai.model.embedding.text | Vertex AI Embedding API モデルを有効にします。 | vertexai |
| spring.ai.vertex.ai.embedding.text.model | 使用する [Vertex Text Embedding モデル](https://cloud.google.com/vertex-ai/generative-ai/docs/embeddings/get-text-embeddings#supported-models)。 | text-embedding-004 |
| spring.ai.vertex.ai.embedding.text.task-type | モデルがより質の高い埋め込みを生成できるようにするための、想定されるダウンストリームアプリケーション。利用可能な [タスクタイプ](https://cloud.google.com/vertex-ai/generative-ai/docs/model-reference/text-embeddings-api#request_body) | `RETRIEVAL_DOCUMENT` |
| spring.ai.vertex.ai.embedding.text.title | オプションのタイトル。task_type=RETRIEVAL_DOCUMENT の場合のみ有効。 | - |
| spring.ai.vertex.ai.embedding.text.dimensions | 出力される埋め込み結果の次元数。モデルバージョン 004 以降でサポートされています。このパラメータを使用すると、ストレージの最適化などのために埋め込みサイズを削減できます。 | - |
| spring.ai.vertex.ai.embedding.text.auto-truncate | true に設定すると、入力テキストが切り詰められます。false に設定した場合、入力テキストがモデルでサポートされる最大長を超えているとエラーが返されます。 | true |

## サンプルコントローラー {#_sample_controller}

新しい Spring Boot プロジェクトを[作成](https://start.spring.io/)し、pom（または gradle）の依存関係に `spring-ai-starter-model-vertex-ai-embedding` を追加します。

`src/main/resources` ディレクトリ配下に `application.properties` ファイルを追加して、VertexAi チャットモデルを有効化および設定します。

```application.properties
spring.ai.vertex.ai.embedding.project-id=<YOUR_PROJECT_ID>
spring.ai.vertex.ai.embedding.location=<YOUR_PROJECT_LOCATION>
spring.ai.vertex.ai.embedding.text.model=text-embedding-004
```

これにより、クラスにインジェクション可能な `VertexAiTextEmbeddingModel` 実装が作成されます。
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

## 手動設定 {#_manual_configuration}

[VertexAiTextEmbeddingModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-vertex-ai-embedding/src/main/java/org/springframework/ai/vertexai/embedding/VertexAiTextEmbeddingModel.java) は `EmbeddingModel` を実装しています。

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
ビルドファイルへの Spring AI BOM の追加については、[依存関係管理](../../getting-started.md#dependency-management)セクションを参照してください。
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

var embeddingModel = new VertexAiTextEmbeddingModel(this.connectionDetails, this.options);

EmbeddingResponse embeddingResponse = this.embeddingModel
	.embedForResponse(List.of("Hello World", "World is big and salvation is near"));
```

### Google サービスアカウントからの認証情報の読み込み {#_load_credentials_from_a_google_service_account}

サービスアカウントの json ファイルからプログラムによって GoogleCredentials を読み込むには、次のように記述できます。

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
                .build());
```