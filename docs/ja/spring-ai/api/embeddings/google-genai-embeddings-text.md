# Google GenAI テキスト埋め込み (Text Embeddings)

[Google GenAI Embeddings API](https://ai.google.dev/gemini-api/docs/embeddings) は、Gemini Developer API または Vertex AI のいずれかを介して、Google の埋め込みモデルを使用したテキスト埋め込みの生成機能を提供します。
このドキュメントでは、Google GenAI Text Embeddings API を使用してテキスト埋め込みを作成する方法について説明します。

Google GenAI テキスト埋め込み API は、密ベクトル表現 (dense vector representations) を使用します。
単語を数値に直接マッピングする傾向がある疎ベクトル (sparse vectors) とは異なり、密ベクトルはテキストの意味をより適切に表現できるように設計されています。
生成AI (Generative AI) で密ベクトル埋め込みを使用する利点は、単語や構文の完全一致を検索する代わりに、同じ言語が使われていなくても、クエリの意味に合致するパッセージをより効果的に検索できる点にあります。

::: info
現在、Google GenAI SDK はテキスト埋め込みのみをサポートしています。マルチモーダル埋め込みのサポートは保留中であり、SDK で利用可能になり次第追加される予定です。
:::

この実装では、2 つの認証モードが提供されています。

- ***Gemini Developer API***: プロトタイピングや開発を迅速に行うための API キーを使用
- ***Vertex AI***: エンタープライズ機能を備えた本番環境へのデプロイ用の Google Cloud 認証情報を使用

## 前提条件 {#_prerequisites}

次のいずれかの認証方法を選択してください。

### オプション 1: Gemini Developer API (API キー) {#_option_1_gemini_developer_api_api_key}

- [Google AI Studio](https://aistudio.google.com/app/apikey) から API キーを取得します
- API キーを環境変数またはアプリケーションプロパティに設定します

### オプション 2: Vertex AI (Google Cloud) {#_option_2_vertex_ai_google_cloud}

- お使いの OS に適した [gcloud](https://cloud.google.com/sdk/docs/install) CLI をインストールします。
- 次のコマンドを実行して認証します。
  `PROJECT_ID` を Google Cloud のプロジェクト ID に、`ACCOUNT` を Google Cloud のユーザー名に置き換えてください。

```
gcloud config set project <PROJECT_ID> &&
gcloud auth application-default login <ACCOUNT>
```

### リポジトリと BOM の追加 {#_add_repositories_and_bom}

Spring AI のアーティファクトは、Maven Central および Spring Snapshot リポジトリで公開されています。
ビルドシステムにこれらのリポジトリを追加するには、[アーティファクトリポジトリ](../../getting-started.md#artifact-repositories)セクションを参照してください。

依存関係の管理を容易にするために、Spring AI はプロジェクト全体で一貫したバージョンの Spring AI が使用されるようにする BOM (bill of materials) を提供しています。ビルドシステムに Spring AI BOM を追加するには、[依存関係の管理](../../getting-started.md#dependency-management)セクションを参照してください。

## 自動設定 {#_auto_configuration}

::: info
Spring AI の自動設定スターターモジュールのアーティファクト名に大幅な変更がありました。
詳細については、[アップグレードノート](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)を参照してください。
:::

Spring AI は、Google GenAI 埋め込みモデル用の Spring Boot 自動設定を提供します。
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
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../getting-started.md#dependency-management)セクションを参照してください。
:::

### 埋め込みプロパティ {#_embedding_properties}

#### 接続プロパティ {#_connection_properties}

Google GenAI Embedding API への接続には、`spring.ai.google.genai.embedding` プレフィックスがプロパティプレフィックスとして使用されます。

::: info
接続プロパティは Google GenAI Chat モジュールと共有されます。チャットと埋め込みの両方を使用している場合、接続の設定は `spring.ai.google.genai` プレフィックス (チャット用) または `spring.ai.google.genai.embedding` プレフィックス (埋め込み用) のいずれかを使用して 1 回だけ行えば済みます。
:::

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.google.genai.embedding.api-key | Gemini Developer API の API キー。指定された場合、クライアントは Vertex AI ではなく Gemini Developer API を使用します。 | - |
| spring.ai.google.genai.embedding.project-id | Google Cloud Platform のプロジェクト ID (Vertex AI モードで必須) | - |
| spring.ai.google.genai.embedding.location | Google Cloud のリージョン (Vertex AI モードで必須) | - |
| spring.ai.google.genai.embedding.credentials-uri | Google Cloud 認証情報への URI。指定された場合、認証用の `GoogleCredentials` インスタンスを作成するために使用されます。 | - |

::: info
埋め込みの自動設定の有効化と無効化は、プレフィックス `spring.ai.model.embedding` を持つトップレベルのプロパティを介して設定するようになりました。

有効にする場合: spring.ai.model.embedding.text=google-genai (デフォルトで有効になっています)

無効にする場合: spring.ai.model.embedding.text=none (または google-genai と一致しない任意の値)

この変更は、複数のモデルの構成を可能にするために行われました。
:::

#### テキスト埋め込みプロパティ {#_text_embedding_properties}

プレフィックス `spring.ai.google.genai.embedding.text` は、Google GenAI テキスト埋め込みの埋め込みモデル実装を構成するためのプロパティプレフィックスです。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.model.embedding.text | Google GenAI Embedding API モデルを有効にします。 | google-genai |
| spring.ai.google.genai.embedding.text.model | 使用する [Google GenAI テキスト埋め込みモデル](https://ai.google.dev/gemini-api/docs/models/gemini#text-embedding)。サポートされているモデルには、`text-embedding-004` および `text-multilingual-embedding-002` が含まれます。 | text-embedding-004 |
| spring.ai.google.genai.embedding.text.task-type | モデルがより高品質な埋め込みを生成できるようにするための、意図されたダウンストリームアプリケーション。利用可能な [タスクタイプ (task-types)](https://ai.google.dev/api/embeddings#tasktype): `RETRIEVAL_QUERY`、`RETRIEVAL_DOCUMENT`、`SEMANTIC_SIMILARITY`、`CLASSIFICATION`、`CLUSTERING`、`QUESTION_ANSWERING`、`FACT_VERIFICATION` | `RETRIEVAL_DOCUMENT` |
| spring.ai.google.genai.embedding.text.title | オプションのタイトル。task_type=RETRIEVAL_DOCUMENT の場合のみ有効です。 | - |
| spring.ai.google.genai.embedding.text.dimensions | 結果として出力される埋め込みが持つ次元数。モデルバージョン 004 以降でサポートされています。このパラメーターを使用して、ストレージの最適化などのために埋め込みサイズを縮小できます。 | - |
| spring.ai.google.genai.embedding.text.auto-truncate | true に設定すると、入力テキストが切り詰められます。false に設定すると、入力テキストがモデルでサポートされている最大長を超えている場合にエラーが返されます。 | true |

## サンプルコントローラー {#_sample_controller}

新しい Spring Boot プロジェクトを[作成](https://start.spring.io/)し、pom (または gradle) の依存関係に `spring-ai-starter-model-google-genai-embedding` を追加します。

`src/main/resources` ディレクトリの下に `application.properties` ファイルを追加して、Google GenAI 埋め込みモデルを有効化および設定します。

### Gemini Developer API (API キー) を使用する場合 {#_using_gemini_developer_api_api_key}

```application.properties
spring.ai.google.genai.embedding.api-key=YOUR_API_KEY
spring.ai.google.genai.embedding.text.model=text-embedding-004
```

### Vertex AI を使用する場合 {#_using_vertex_ai}

```application.properties
spring.ai.google.genai.embedding.project-id=YOUR_PROJECT_ID
spring.ai.google.genai.embedding.location=YOUR_PROJECT_LOCATION
spring.ai.google.genai.embedding.text.model=text-embedding-004
```

これにより、クラスにインジェクトできる `GoogleGenAiTextEmbeddingModel` 実装が作成されます。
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
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../getting-started.md#dependency-management)セクションを参照してください。
:::

次に、`GoogleGenAiTextEmbeddingModel` を作成し、テキスト埋め込みに使用します。

### API キーを使用する場合 {#_using_api_key}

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

### Vertex AI を使用する場合 {#_using_vertex_ai_2}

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

Google GenAI embeddings API は、特定のユースケースに合わせて埋め込みを最適化するために、さまざまなタスクタイプをサポートしています。

- `RETRIEVAL_QUERY`: 検索システムにおける検索クエリ向けに最適化
- `RETRIEVAL_DOCUMENT`: 検索システムにおけるドキュメント向けに最適化
- `SEMANTIC_SIMILARITY`: テキスト間の意味的類似性の測定向けに最適化
- `CLASSIFICATION`: テキスト分類タスク向けに最適化
- `CLUSTERING`: 類似したテキストのクラスタリング向けに最適化
- `QUESTION_ANSWERING`: 質問応答システム向けに最適化
- `FACT_VERIFICATION`: 事実確認タスク向けに最適化

異なるタスクタイプを使用する例:

```java
// ドキュメントのインデックス用
GoogleGenAiTextEmbeddingOptions docOptions = GoogleGenAiTextEmbeddingOptions.builder()
    .model("text-embedding-004")
    .taskType(TaskType.RETRIEVAL_DOCUMENT)
    .title("Product Documentation")  // ドキュメント用のオプションタイトル
    .build();

// 検索クエリ用
GoogleGenAiTextEmbeddingOptions queryOptions = GoogleGenAiTextEmbeddingOptions.builder()
    .model("text-embedding-004")
    .taskType(TaskType.RETRIEVAL_QUERY)
    .build();
```

## 次元の削減 {#_dimension_reduction}

モデルバージョン 004 以降では、ストレージの最適化のために埋め込みの次元数を削減できます。

```java
GoogleGenAiTextEmbeddingOptions options = GoogleGenAiTextEmbeddingOptions.builder()
    .model("text-embedding-004")
    .dimensions(256)  // デフォルトの 768 から 256 次元に削減
    .build();
```

## Vertex AI Text Embeddings からの移行 {#_migration_from_vertex_ai_text_embeddings}

現在 Vertex AI Text Embeddings 実装 (`spring-ai-vertex-ai-embedding`) を使用している場合は、最小限の変更で Google GenAI に移行できます。

主な相違点:

1. ***SDK***: Google GenAI は Vertex AI SDK の代わりに新しい `com.google.genai.Client` を使用します
2. ***認証***: API キーと Google Cloud 認証情報 (Vertex AI モード) の両方をサポートします
3. ***パッケージ名***: クラスは `org.springframework.ai.vertexai.embedding` ではなく `org.springframework.ai.google.genai.text` に配置されています
4. ***プロパティプレフィックス***: `spring.ai.vertex.ai.embedding` ではなく `spring.ai.google.genai.embedding` を使用します
5. ***接続詳細***: `VertexAiEmbeddingConnectionDetails` ではなく `GoogleGenAiEmbeddingConnectionDetails` を使用します

Google GenAI は、API キーを使用した迅速なプロトタイピングと、Google Cloud 認証情報を通じた Vertex AI を使用した本番環境へのデプロイの両方をサポートしています。