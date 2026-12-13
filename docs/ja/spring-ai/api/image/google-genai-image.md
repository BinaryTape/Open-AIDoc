# Google GenAI Image

[Gemini 2.5 Flash Image Model](https://ai.google.dev/gemini-api/docs/models/gemini-2.5-flash-image) および [Gemini 3.1 Flash Image Model](https://ai.google.dev/gemini-api/docs/models/gemini-3.1-flash-image) は、Gemini Developer API または Vertex AI を介して Google の画像モデルを使用した画像生成機能を提供します。

これらは、手頃な価格帯と低レイテンシーで高品質な画像生成および対話型編集を提供します。

速度と大量処理を行う開発者のユースケース向けに最適化されており、[Gemini 3 Pro Image Model](https://ai.google.dev/gemini-api/docs/models/gemini-3-pro-image) の高効率な対応モデルとして機能します。

この実装では、2 つの認証モードが提供されています。

- ***Gemini Developer API***: 迅速なプロトタイピングと開発のために API キーを使用
- ***Vertex AI***: エンタープライズ機能を備えた本番デプロイのために Google Cloud 認証情報を使用

## 前提条件 {#_prerequisites}

以下のいずれかの認証方法を選択してください。

### オプション 1: Gemini Developer API (API キー) {#_option_1_gemini_developer_api_api_key}

- [Google AI Studio](https://aistudio.google.com/app/apikey) から API キーを取得します
- API キーを環境変数またはアプリケーションプロパティに設定します

### オプション 2: Vertex AI (Google Cloud) {#_option_2_vertex_ai_google_cloud}

- お使いの OS に適した [gcloud](https://cloud.google.com/sdk/docs/install) CLI をインストールします。
- 以下のコマンドを実行して認証を行います。
  `PROJECT_ID` を Google Cloud のプロジェクト ID に、`ACCOUNT` を Google Cloud のユーザー名に置き換えてください。

```
gcloud config set project <PROJECT_ID> &&
gcloud auth application-default login <ACCOUNT>
```

### リポジトリと BOM の追加 {#_add_repositories_and_bom}

Spring AI のアーティファクトは、Maven Central および Spring Snapshot リポジトリに公開されています。
これらのリポジトリをビルドシステムに追加するには、[Artifact Repositories](../../getting-started.md#artifact-repositories) セクションを参照してください。

依存関係の管理を容易にするために、Spring AI はプロジェクト全体で一貫したバージョンの Spring AI が使用されるようにする BOM (bill of materials) を提供しています。Spring AI BOM をビルドシステムに追加するには、[Dependency Management](../../getting-started.md#dependency-management) セクションを参照してください。

## 自動設定 {#_auto_configuration}

::: info
Spring AI の自動設定およびスターターモジュールのアーティファクト名に大幅な変更がありました。
詳細については、[アップグレードノート](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)を参照してください。
:::

Spring AI は、Google GenAI 画像モデル用の Spring Boot 自動設定を提供します。
これを有効にするには、プロジェクトの Maven `pom.xml` ファイルに以下の依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-google-genai-image</artifactId>
</dependency>
```

または Gradle の `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-google-genai-image'
}
```

::: tip
ビルドファイルへの Spring AI BOM の追加については、[Dependency Management](../../getting-started.md#dependency-management) セクションを参照してください。
:::

### 画像生成プロパティ {#_image_generation_properties}

#### 接続プロパティ {#_connection_properties}

プレフィックス `spring.ai.google.genai.image` は、Google GenAI 画像生成 API への接続を構成するためのプロパティプレフィックスとして使用されます。

::: info
接続プロパティは Google GenAI Chat モジュールと共有されます。チャットと画像の両方を使用している場合、接続設定は `spring.ai.google.genai` プレフィックス（チャット用）または `spring.ai.google.genai.image` プレフィックス（画像用）のいずれかを使用して 1 度だけ構成すれば十分です。
:::

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.google.genai.image.api-key | Gemini Developer API 用の API キー。指定された場合、クライアントは Vertex AI の代わりに Gemini Developer API を使用します。 | - |
| spring.ai.google.genai.image.project-id | Google Cloud Platform のプロジェクト ID（Vertex AI モードで必須） | - |
| spring.ai.google.genai.image.location | Google Cloud のリージョン（Vertex AI モードで必須） | - |
| spring.ai.google.genai.image.credentials-uri | Google Cloud 認証情報への URI。指定された場合、認証用の `GoogleCredentials` インスタンスを作成するために使用されます。 | - |

::: info
自動設定の有効化と無効化は、プレフィックス `spring.ai.model.image` を持つトップレベルプロパティを介して構成されるようになりました。

有効化するには: spring.ai.model.image=google-genai（デフォルトで有効）

無効化するには: spring.ai.model.image=none（または google-genai に一致しない任意の値）

この変更は、複数のモデルの構成を可能にするために行われました。
:::

#### 画像生成プロパティ {#_image_generation_properties_2}

プレフィックス `spring.ai.google.genai.image` は、Google GenAI 用の画像モデル実装を構成するためのプロパティプレフィックスです。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.model.image | Google GenAI API モデルを有効にします。 | google-genai |
| spring.ai.google.genai.image.n | 生成する画像の数。1 から 4 の間でなければなりません。 | - |
| spring.ai.google.genai.image.model | 使用する [Google GenAI モデル](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models)。サポートされるモデルには、`gemini-2.5-flash-image`、`gemini-3-pro-image`、`gemini-3.1-flash-image` が含まれます。 | - |
| spring.ai.google.genai.image.aspect-ratio | 生成される画像のアスペクト比。サポートされる値は 1:1、3:4、4:3、9:16、16:9 です。 | 1:1 |
| spring.ai.google.genai.image.seed | 画像生成用のランダムシード。`add-watermark` が true に設定されている場合は利用できません。 | - |
| spring.ai.google.genai.image.safety-filter-level | セーフティフィルタリングのフィルターレベル。サポートされる値は BLOCK_LOW_AND_ABOVE、BLOCK_MEDIUM_AND_ABOVE、BLOCK_ONLY_HIGH、BLOCK_NONE です。 | - |
| spring.ai.google.genai.image.person-generation | モデルによる人物の生成を許可するかどうか。サポートされる値は DONT_ALLOW、ALLOW_ADULT、ALLOW_ALL です。 | - |
| spring.ai.google.genai.image.output-mime-type | 生成される画像の MIME タイプ。 | - |
| spring.ai.google.genai.image.output-compression-quality | 生成される画像の圧縮品質（`image/jpeg` のみ）。 | - |
| spring.ai.google.genai.image.labels | 請求の利用状況を追跡するためのユーザー指定ラベル。 | - |
| spring.ai.google.genai.image.image-size | 生成される画像の最大寸法のサイズ。サポートされるサイズは 1K および 2K です。 | - |
| spring.ai.google.genai.image.temperature | トークン選択のランダム性の度合いを制御します。値が低いほど自由度が低く決定論的なレスポンスが生成され、値が高いほど多様または創造的な結果が生成されます。 | - |
| spring.ai.google.genai.image.top-p | 確率の合計がこの値に達するまで、確率が最も高いものから順にトークンが選択されます。 | - |
| spring.ai.google.genai.image.top-k | 各トークン選択ステップで、最も高い確率を持つ `top-k` 個のトークンがサンプリングされます。 | - |
| spring.ai.google.genai.image.max-output-tokens | レスポンスで生成可能な最大トークン数。 | - |

## サンプルコントローラー {#_sample_controller}

新しい Spring Boot プロジェクトを[作成](https://start.spring.io/)し、pom（または gradle）の依存関係に `spring-ai-starter-model-google-genai-image` を追加します。

`src/main/resources` ディレクトリの下に `application.properties` ファイルを追加して、Google GenAI 画像モデルを有効化および構成します。

### Gemini Developer API (API キー) の使用 {#_using_gemini_developer_api_api_key}

```application.properties
spring.ai.google.genai.image.api-key=YOUR_API_KEY
spring.ai.google.genai.image.model=gemini-2.5-flash-image
```

### Vertex AI の使用 {#_using_vertex_ai}

```application.properties
spring.ai.google.genai.image.project-id=YOUR_PROJECT_ID
spring.ai.google.genai.image.location=YOUR_PROJECT_LOCATION
spring.ai.google.genai.image.model=gemini-2.5-flash-image
```

これにより、クラスにインジェクト可能な `GoogleGenAiImageModel` 実装が作成されます。
以下は、画像生成に画像モデルを使用するシンプルな `@Controller` クラスの例です。

```java
@RestController
public class ImageController {

    private final ImageModel imageModel;

    @Autowired
    public ImageController(ImageModel imageModel) {
        this.imageModel = imageModel;
    }

    @GetMapping("/ai/image")
    public Map generate(@RequestParam(value = "message", defaultValue = "A painting of a sunset over a mountain") String message) {
        ImagePrompt imagePrompt = new ImagePrompt(message);
        ImageResponse imageResponse = this.imageModel.call(imagePrompt);
        return Map.of("images", imageResponse);
    }
}
```

## 手動構成 {#_manual_configuration}

[GoogleGenAiImageModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-google-genai-image/src/main/java/org/springframework/ai/google/genai/image/GoogleGenAiImageModel.java) は `ImageModel` を実装しています。

プロジェクトの Maven `pom.xml` ファイルに `spring-ai-google-genai-image` の依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-google-genai-image</artifactId>
</dependency>
```

または Gradle の `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-google-genai-image'
}
```

::: tip
ビルドファイルへの Spring AI BOM の追加については、[Dependency Management](../../getting-started.md#dependency-management) セクションを参照してください。
:::

次に、`GoogleGenAiImageModel` を作成して画像生成に使用します。

### API キーの使用 {#_using_api_key}

```java
GoogleGenAiImageConnectionDetails connectionDetails =
    GoogleGenAiImageConnectionDetails.builder()
        .apiKey(System.getenv("GOOGLE_API_KEY"))
        .build();

GoogleGenAiImageOptions options = GoogleGenAiImageOptions.builder()
    .model(GoogleGenAiImageOptions.DEFAULT_MODEL_NAME)
    .build();

var imageModel = new GoogleGenAiImageModel(connectionDetails, options);

ImageResponse imageResponse = imageModel
	.call(new ImagePrompt("A painting of a sunset over a mountain"));
```

### Vertex AI の使用 {#_using_vertex_ai_2}

```java
GoogleGenAiImageConnectionDetails connectionDetails =
    GoogleGenAiImageConnectionDetails.builder()
        .projectId(System.getenv("GOOGLE_CLOUD_PROJECT"))
        .location(System.getenv("GOOGLE_CLOUD_LOCATION"))
        .build();

GoogleGenAiImageOptions options = GoogleGenAiImageOptions.builder()
    .model(GoogleGenAiImageOptions.DEFAULT_MODEL_NAME)
    .build();

var imageModel = new GoogleGenAiImageModel(connectionDetails, options);

ImageResponse imageResponse = imageModel
	.call(new ImagePrompt("A painting of a sunset over a mountain"));
```

## セーフティフィルターレベル {#_safety_filter_levels}

Google GenAI 画像 API は、セーフティフィルタリング向けにさまざまなフィルターレベルをサポートしています。

- `BLOCK_LOW_AND_ABOVE`: 安全でないコンテンツの可能性が低、中、高の場合にブロック
- `BLOCK_MEDIUM_AND_ABOVE`: 安全でないコンテンツの可能性が中、高の場合にブロック
- `BLOCK_ONLY_HIGH`: 安全でないコンテンツの可能性が高い場合にのみブロック
- `BLOCK_NONE`: 安全でないコンテンツの可能性に関係なく常に表示
- `SAFETY_FILTER_LEVEL_UNSPECIFIED`: しきい値は未指定、デフォルトのしきい値を使用してブロック

## 人物生成 {#_person_generation}

Google GenAI 画像 API では、モデルによる人物の画像生成をさまざまなレベルで制御できます。

- `DONT_ALLOW`: 人物の画像生成をブロック
- `ALLOW_ADULT`: 大人の画像生成は許可するが、子供は許可しない
- `ALLOW_ALL`: 大人および子供を含む画像生成を許可
- `PERSON_GENERATION_UNSPECIFIED`: しきい値は未指定、デフォルトのしきい値を使用して人物の画像を生成