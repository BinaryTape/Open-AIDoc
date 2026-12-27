# Google GenAI テキスト埋め込み (Text Embeddings)

[Google GenAI Embeddings API](https://ai.google.dev/gemini-api/docs/embeddings) は、Gemini Developer API または Vertex AI のいずれかを介して、Google の埋め込みモデルを使用したテキスト埋め込み生成を提供します。
このドキュメントでは、Google GenAI Text embeddings API を使用してテキスト埋め込みを作成する方法について説明します。

Google GenAI text embeddings API は密ベクトル (dense vector) 表現を使用します。
単語を直接数値にマッピングしがちな疎ベクトル (sparse vector) とは異なり、密ベクトルはテキストの意味をより的確に表現できるように設計されています。
生成AIで密ベクトル埋め込みを使用する利点は、単語や構文の直接的な一致を検索する代わりに、たとえ同じ言語を使用していなくても、クエリの意味に合致する一節をより適切に検索できる点にあります。

::: info
現在、Google GenAI SDK はテキスト埋め込みのみをサポートしています。
マルチモーダル埋め込みのサポートは保留中であり、SDK で利用可能になり次第追加される予定です。
:::

この実装では、2つの認証モードが提供されています。

- ***Gemini Developer API***: 迅速なプロトタイピングと開発のために API キーを使用
- ***Vertex AI***: エンタープライズ機能を備えた本番環境へのデプロイのために Google Cloud 認証情報を使用

## 前提条件 {#_prerequisites}

次の認証方法のいずれかを選択してください。

### オプション 1: Gemini Developer API (API キー) {#_option_1_gemini_developer_api_api_key}

- [Google AI Studio](https://aistudio.google.com/app/apikey) から API キーを取得します
- API キーを環境変数またはアプリケーションプロパティに設定します

### オプション 2: Vertex AI (Google Cloud) {#_option_2_vertex_ai_google_cloud}

- お使いの OS に適した [gcloud](https://cloud.google.com/sdk/docs/install) CLI をインストールします。
- 次のコマンドを実行して認証を行います。
  `PROJECT_ID` を Google Cloud プロジェクト ID に、`ACCOUNT` を Google Cloud のユーザー名に置き換えてください。

```
gcloud config set project <PROJECT_ID> &&
gcloud auth application-default login <ACCOUNT>
```

### リポジトリと BOM の追加 {#_add_repositories_and_bom}

Spring AI のアーティファクトは、Maven Central および Spring Snapshot リポジトリで公開されています。
ビルドシステムにこれらのリポジトリを追加するには、[アーティファクトリポジトリ](../../../get-started/project-setup.md#artifact-repositories)セクションを参照してください。

依存関係の管理を容易にするため、Spring AI はプロジェクト全体で一貫したバージョンの Spring AI が使用されるようにする BOM (bill of materials) を提供しています。
ビルドシステムに Spring AI BOM を追加するには、[依存関係の管理](../../../get-started/project-setup.md#dependency-management)セクションを参照してください。

## 自動設定 {#_auto_configuration}

Spring AI は、Google GenAI Embedding Model 用の Spring Boot 自動設定 (auto-configuration) を提供します。
これを有効にするには、プロジェクトの Maven `pom.xml` ファイルに次の依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-google-genai-embedding</artifactId>
</dependency>
```

または、Gradle の `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-google-genai-embedding'
}
```

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../../get-started/project-setup.md#dependency-management)セクションを参照してください。
:::

### 埋め込みプロパティ {#_embedding_properties}

#### 接続プロパティ {#_connection_properties}

`spring.ai.google.genai.embedding` プレフィックスは、Google GenAI Embedding API への接続を構成するためのプロパティプレフィックスとして使用されます。

::: info
埋め込みモデルはチャットの接続設定を共有しません。`spring.ai.google.genai.embedding.*` 接続プロパティのみを読み込みます。
チャットと埋め込みの両方を使用する場合は、両方のプレフィックス配下で接続を設定してください。
:::

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.google.genai.embedding.api-key | Gemini Developer API 用の API キー。指定された場合、クライアントは Vertex AI の代わりに Gemini Developer API を使用します。 | - |
| spring.ai.google.genai.embedding.project-id | Google Cloud Platform のプロジェクト ID (Vertex AI モードで必須) | - |
| spring.ai.google.genai.embedding.location | Google Cloud リージョン (Vertex AI モードで必須) | - |

::: info
`spring.ai.google.genai.embedding.credentials-uri` および `spring.ai.google.genai.embedding.vertex-ai` は受け入れられますが、まだ効果はありません。
埋め込みモデルは、`api-key` が設定されている場合は Gemini Developer API を使用し、それ以外の場合は Google のアプリケーションのデフォルト認証情報 (Application Default Credentials) を使用して Vertex AI を利用します。
:::

::: info
埋め込みの自動設定の有効化および無効化は、プレフィックス `spring.ai.model.embedding` を持つトップレベルのプロパティを介して構成するようになりました。

有効化する場合: `spring.ai.model.embedding.text=google-genai` (デフォルトで有効になっています)

無効化する場合: `spring.ai.model.embedding.text=none` (または `google-genai` に一致しない任意の値)

この変更は、複数のモデルの設定を可能にするために行われました。
:::

#### テキスト埋め込みプロパティ {#_text_embedding_properties}

`spring.ai.google.genai.embedding.text` プレフィックスは、Google GenAI Text Embedding の埋め込みモデル実装を構成するためのプロパティプレフィックスです。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.model.embedding.text | Google GenAI Embedding API モデルを有効にします。 | google-genai |
| spring.ai.google.genai.embedding.text.model | 使用する [Google GenAI Text Embedding モデル](https://ai.google.dev/gemini-api/docs/models/gemini#text-embedding)。サポートされているモデルには、`gemini-embedding-001`、`text-embedding-004`、`text-multilingual-embedding-002` が含まれます。 | `gemini-embedding-001` |
| spring.ai.google.genai.embedding.text.task-type | モデルがより高品質な埋め込みを生成できるようにするための、意図されるダウンストリームアプリケーション。利用可能な [タスクタイプ](https://ai.google.dev/api/embeddings#tasktype): `RETRIEVAL_QUERY`、`RETRIEVAL_DOCUMENT`、`SEMANTIC_SIMILARITY`、`CLASSIFICATION`、`CLUSTERING`、`QUESTION_ANSWERING`、`FACT_VERIFICATION` | `RETRIEVAL_DOCUMENT` |
| spring.ai.google.genai.embedding.text.title | オプションのタイトル。task_type=RETRIEVAL_DOCUMENT の場合のみ有効です。 | - |
| spring.ai.google.genai.embedding.text.dimensions | 出力される埋め込みが持つ次元数。モデルバージョン 004 以降でサポートされています。このパラメータを使用すると、ストレージの最適化などのために埋め込みサイズを縮小できます。 | - |

## サンプルコントローラー {#_sample_controller}

新しい Spring Boot プロジェクトを[作成](https://start.spring.io/)し、pom (または gradle) の依存関係に `spring-ai-starter-model-google-genai-embedding` を追加します。

`src/main/resources` ディレクトリの下に `application.properties` ファイルを追加して、Google GenAI 埋め込みモデルを有効化および構成します。

### Gemini Developer API (API キー) の使用 {#_using_gemini_developer_api_api_key}

```application.properties
spring.ai.google.genai.embedding.api-key=YOUR_API_KEY
spring.ai.google.genai.embedding.text.model=gemini-embedding-001
```

### Vertex AI の使用 {#_using_vertex_ai}

```application.properties
spring.ai.google.genai.embedding.project-id=YOUR_PROJECT_ID
spring.ai.google.genai.embedding.location=YOUR_PROJECT_LOCATION
spring.ai.google.genai.embedding.text.model=gemini-embedding-001
```

これにより、クラスにインジェクションできる `GoogleGenAiTextEmbeddingModel` 実装が作成されます。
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

[GoogleGenAiTextEmbeddingModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-google-genai-embedding/src/main/java/org/springframework/ai/google/genai/text/GoogleGenAiTextEmbeddingModel.java) は `EmbeddingModel` を実装しています。

プロジェクトの Maven `pom.xml` ファイルに `spring-ai-google-genai-embedding` 依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-google-genai-embedding</artifactId>
</dependency>
```

または、Gradle の `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-google-genai-embedding'
}
```

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../../get-started/project-setup.md#dependency-management)セクションを参照してください。
:::

次に、`GoogleGenAiTextEmbeddingModel` を作成し、テキスト埋め込みに使用します。

### API キーの使用 {#_using_api_key}

```java
GoogleGenAiEmbeddingConnectionDetails connectionDetails =
    GoogleGenAiEmbeddingConnectionDetails.builder()
        .apiKey(System.getenv("GOOGLE_API_KEY"))
        .build();

GoogleGenAiTextEmbeddingOptions options = GoogleGenAiTextEmbeddingOptions.builder()
    .model(GoogleGenAiTextEmbeddingOptions.DEFAULT_MODEL_NAME)
    .taskType(TaskType.RETRIEVAL_DOCUMENT)
    .build();

var embeddingModel = new GoogleGenAiTextEmbeddingModel(connectionDetails, options);

EmbeddingResponse embeddingResponse = embeddingModel
	.embedForResponse(List.of("Hello World", "World is big and salvation is near"));
```

### Vertex AI の使用 {#_using_vertex_ai_2}

```java
GoogleGenAiEmbeddingConnectionDetails connectionDetails =
    GoogleGenAiEmbeddingConnectionDetails.builder()
        .projectId(System.getenv("GOOGLE_CLOUD_PROJECT"))
        .location(System.getenv("GOOGLE_CLOUD_LOCATION"))
        .build();

GoogleGenAiTextEmbeddingOptions options = GoogleGenAiTextEmbeddingOptions.builder()
    .model(GoogleGenAiTextEmbeddingOptions.DEFAULT_MODEL_NAME)
    .taskType(TaskType.RETRIEVAL_DOCUMENT)
    .build();

var embeddingModel = new GoogleGenAiTextEmbeddingModel(connectionDetails, options);

EmbeddingResponse embeddingResponse = embeddingModel
	.embedForResponse(List.of("Hello World", "World is big and salvation is near"));
```

## タスクタイプ {#_task_types}

Google GenAI embeddings API は、特定のユースケースに合わせて埋め込みを最適化するためのさまざまなタスクタイプをサポートしています。

- `RETRIEVAL_QUERY`: 検索システム内の検索クエリ用に最適化
- `RETRIEVAL_DOCUMENT`: 検索システム内のドキュメント用に最適化
- `SEMANTIC_SIMILARITY`: テキスト間の意味的類似性の測定用に最適化
- `CLASSIFICATION`: テキスト分類タスク用に最適化
- `CLUSTERING`: 類似したテキストのクラスタリング用に最適化
- `QUESTION_ANSWERING`: 質問応答システム用に最適化
- `FACT_VERIFICATION`: ファクトチェック（事実検証）タスク用に最適化

さまざまなタスクタイプを使用する例:

```java
// ドキュメントのインデックス作成用
GoogleGenAiTextEmbeddingOptions docOptions = GoogleGenAiTextEmbeddingOptions.builder()
    .model("gemini-embedding-001")
    .taskType(TaskType.RETRIEVAL_DOCUMENT)
    .title("Product Documentation")  // ドキュメント用のオプションのタイトル
    .build();

// 検索クエリ用
GoogleGenAiTextEmbeddingOptions queryOptions = GoogleGenAiTextEmbeddingOptions.builder()
    .model("gemini-embedding-001")
    .taskType(TaskType.RETRIEVAL_QUERY)
    .build();
```

## 次元削減 {#_dimension_reduction}

モデルバージョン 004 以降では、ストレージの最適化のために埋め込みの次元数を削減できます。

```java
GoogleGenAiTextEmbeddingOptions options = GoogleGenAiTextEmbeddingOptions.builder()
    .model("gemini-embedding-001")
    .dimensions(256)  // デフォルトの 3072 から 256 次元に削減
    .build();
```

## Vertex AI Text Embeddings からの移行 {#_migration_from_vertex_ai_text_embeddings}

現在 Vertex AI Text Embeddings の実装 (`spring-ai-vertex-ai-embedding`) を使用している場合は、最小限の変更で Google GenAI に移行できます。

主な相違点:

1. ***SDK***: Google GenAI は Vertex AI SDK の代わりに新しい `com.google.genai.Client` を使用します
2. ***認証***: API キーと Google Cloud 認証情報 (Vertex AI モード) の両方をサポートします
3. ***パッケージ名***: クラスは `org.springframework.ai.vertexai.embedding` ではなく `org.springframework.ai.google.genai.text` に配置されています
4. ***プロパティプレフィックス***: `spring.ai.vertex.ai.embedding` ではなく `spring.ai.google.genai.embedding` を使用します
5. ***接続詳細***: `VertexAiEmbeddingConnectionDetails` ではなく `GoogleGenAiEmbeddingConnectionDetails` を使用します

Google GenAI は、API キーを使用した迅速なプロトタイピングと、Google Cloud 認証情報を通じた Vertex AI による本番環境へのデプロイの両方をサポートしています。