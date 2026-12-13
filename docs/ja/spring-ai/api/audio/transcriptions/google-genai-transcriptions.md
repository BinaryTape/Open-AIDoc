# Google GenAI 文字起こし

Spring AI は、ポータブルな `TranscriptionModel` インターフェースの実装である `GoogleGenAiTranscriptionModel` を通じて、Google の [Gemini Transcribe](https://ai.google.dev/gemini-api/docs/models/gemini-3.5-transcribe) モデルによる音声文字起こしをサポートしています。
音声は Google Gen AI SDK（`com.google.genai`）を介してインラインで Gemini 文字起こしモデルに送信され、モデルは文字起こしされたテキストを返します。
Gemini Developer API と Vertex AI の両方がサポートされています。

この実装では、2 つの認証モードが提供されています:

- ***Gemini Developer API***: 迅速なプロトタイピングや開発用の API キーを使用
- ***Vertex AI***: エンタープライズ機能を備えた本番デプロイ用の Google Cloud 認証情報を使用

## 前提条件 {#_prerequisites}

次のいずれかの認証方法を選択してください:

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

または、`spring.ai.google.genai.transcription.project-id` と共に、`spring.ai.google.genai.transcription.credentials-uri` でサービスアカウントの JSON を指定します。
Vertex AI のデフォルトロケーションは `global` です。

### リポジトリと BOM の追加 {#_add_repositories_and_bom}

Spring AI のアーティファクトは Maven Central および Spring Snapshot リポジトリで公開されています。
これらのリポジトリをビルドシステムに追加する方法については、[アーティファクトリポジトリ](../../../getting-started.md#artifact-repositories)セクションを参照してください。

依存関係の管理を容易にするために、Spring AI はプロジェクト全体で一貫したバージョンの Spring AI が使用されるようにする BOM (bill of materials) を提供しています。Spring AI BOM をビルドシステムに追加する方法については、[依存関係管理](../../../getting-started.md#dependency-management)セクションを参照してください。

## 自動構成 {#_auto_configuration}

::: info
Spring AI の自動構成およびスターターモジュールのアーティファクト名に大きな変更がありました。
詳細については、[アップグレードノート](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)を参照してください。
:::

Spring AI は、Google GenAI 文字起こしモデル向けの Spring Boot 自動構成を提供します。
これを有効にするには、プロジェクトの Maven `pom.xml` ファイルに次の依存関係を追加します:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-google-genai-transcription</artifactId>
</dependency>
```

または Gradle の `build.gradle` ビルドファイルに追加します:

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-google-genai-transcription'
}
```

::: tip
Spring AI BOM をビルドファイルに追加する方法については、[依存関係管理](../../../getting-started.md#dependency-management)セクションを参照してください。
:::

## 文字起こしプロパティ {#_transcription_properties}

### 接続プロパティ {#_connection_properties}

プレフィックス `spring.ai.google.genai.transcription` は、Gemini API に接続するためのプロパティプレフィックスとして使用されます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.google.genai.transcription.api-key | Gemini Developer API の API キー。指定された場合、クライアントは Vertex AI の代わりに Gemini Developer API を使用します。 | - |
| spring.ai.google.genai.transcription.project-id | Google Cloud Platform のプロジェクト ID（Vertex AI モードで必須）。 | - |
| spring.ai.google.genai.transcription.location | Google Cloud のリージョン（Vertex AI モードで必須）、例: `global`、`us`、`eu`。 | global |
| spring.ai.google.genai.transcription.credentials-uri | Google Cloud 認証情報 JSON への URI。指定された場合、認証用の `GoogleCredentials` インスタンスを作成するために使用されます。未設定の場合は、アプリケーションのデフォルト認証情報 (ADC) が使用されます。 | - |
| spring.ai.google.genai.transcription.vertex-ai | Vertex AI モードを明示的に有効にします。API キーと Vertex AI 構成の両方が存在する場合に役立ちます。それ以外の場合、モードは自動的に決定されます（API キーが優先されます）。 | false |

### 文字起こし自動構成の有効化と無効化 {#_enabling_and_disabling_transcription_auto_configuration}

Spring AI は、構成プロパティ `spring.ai.model.audio.transcription` を使用して文字起こしモデルの有効化または無効化を行います。

有効にするには、`spring.ai.model.audio.transcription` を `google-genai` に設定します（デフォルトで有効になっています）。

無効にするには、`spring.ai.model.audio.transcription` を `none`（または `google-genai` に一致しない任意の値）に設定します。

この構成は、複数の異なる文字起こしプロバイダーを共存させたい場合に便利です。

```application.properties
spring.ai.model.audio.transcription=google-genai
```

### 文字起こし生成プロパティ {#_transcription_generation_properties}

プレフィックス `spring.ai.google.genai.transcription` は、文字起こしモデルを構成するためのプロパティプレフィックスです。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.google.genai.transcription.model | 使用する Gemini 文字起こしモデル（`gemini-3.5-transcribe` または `gemini-3.5-transcribe-live`）。 | gemini-3.5-transcribe |
| spring.ai.google.genai.transcription.prompt | 文字起こしをガイドする自然言語の指示（例: フォーマット、語彙のヒント）。 | Transcribe the audio. |
| spring.ai.google.genai.transcription.language | 音声の BCP-47 言語コード（例: `en-US`）。文字起こしの指示におけるヒントとして使用されます。 | - |
| spring.ai.google.genai.transcription.temperature | 文字起こしリクエストに使用するサンプリング温度。 | - |
| spring.ai.google.genai.transcription.top-p | サンプリング時に考慮するトークンの最大累積確率（ニュークリアスサンプリング）。 | - |
| spring.ai.google.genai.transcription.top-k | サンプリング時に考慮するトークンの最大数（top-k サンプリング）。 | - |
| spring.ai.google.genai.transcription.candidate-count | 生成する文字起こし候補の数。 | - |
| spring.ai.google.genai.transcription.max-output-tokens | 文字起こしで生成するトークンの最大数。 | - |
| spring.ai.google.genai.transcription.stop-sequences | モデルが文字起こしの生成を停止するシーケンス。 | - |
| spring.ai.google.genai.transcription.response-mime-type | 文字起こしレスポンスの MIME タイプ（例: `text/plain`）。 | - |
| spring.ai.google.genai.transcription.presence-penalty | 生成された文字起こしに含まれているかどうかに基づいてトークンに適用されるペナルティ。 | - |
| spring.ai.google.genai.transcription.frequency-penalty | 生成された文字起こしにおける出現頻度に基づいてトークンに適用されるペナルティ。 | - |
| spring.ai.google.genai.transcription.seed | 決定論的サンプリングに使用されるシード値。 | - |

## モデルの選択 {#_model_selection}

利用可能な Gemini 文字起こしモデルは 2 つあります:

- `gemini-3.5-transcribe` (デフォルト) は、標準の `generateContent` リクエストを通じて音声ファイルを文字起こしします。
- `gemini-3.5-transcribe-live` は、Gemini Live API を介したリアルタイム（ストリーミング）の音声テキスト変換（speech-to-text）向けに設計されています。

## ランタイムオプション {#_runtime_options}

`GoogleGenAiAudioTranscriptionOptions` クラスは、文字起こしを実行する際に使用するオプションを提供します。
起動時には `spring.ai.google.genai.transcription` プロパティで指定されたオプションが使用されますが、これらは実行時にオーバーライドできます。

例:

```java
GoogleGenAiAudioTranscriptionOptions transcriptionOptions = GoogleGenAiAudioTranscriptionOptions.builder()
    .model("gemini-3.5-transcribe")
    .prompt("Transcribe this interview verbatim, including speaker labels.")
    .language("en-US")
    .temperature(0.1f)
    .build();

AudioTranscriptionPrompt transcriptionRequest = new AudioTranscriptionPrompt(audioFile, transcriptionOptions);
AudioTranscriptionResponse response = transcriptionModel.call(transcriptionRequest);
```

## サンプルコントローラー {#_sample_controller}

新規 Spring Boot プロジェクトを作成し、依存関係に `spring-ai-starter-model-google-genai-transcription` を追加します。

`src/main/resources` の下に `application.properties` ファイルを追加して、Google GenAI 文字起こしモデルを有効化および構成します:

### Gemini Developer API (API キー) を使用する場合 {#_using_gemini_developer_api_api_key}

```application.properties
spring.ai.google.genai.transcription.api-key=YOUR_API_KEY
spring.ai.google.genai.transcription.model=gemini-3.5-transcribe
spring.ai.google.genai.transcription.language=en-US
```

### Vertex AI を使用する場合 {#_using_vertex_ai}

```application.properties
spring.ai.google.genai.transcription.project-id=YOUR_PROJECT_ID
spring.ai.google.genai.transcription.location=YOUR_PROJECT_LOCATION
spring.ai.google.genai.transcription.model=gemini-3.5-transcribe
```

```java
@RestController
public class TranscriptionController {

    private final GoogleGenAiTranscriptionModel transcriptionModel;

    @Value("classpath:/speech/jfk.flac")
    private Resource audioFile;

    TranscriptionController(GoogleGenAiTranscriptionModel transcriptionModel) {
        this.transcriptionModel = transcriptionModel;
    }

    @GetMapping("/ai/transcription")
    public String transcribe() {
        AudioTranscriptionPrompt prompt = new AudioTranscriptionPrompt(this.audioFile);
        AudioTranscriptionResponse response = this.transcriptionModel.call(prompt);
        return response.getResult().getOutput();
    }
}
```

## 手動構成 {#_manual_configuration}

プロジェクトの Maven `pom.xml` ファイルに `spring-ai-google-genai-transcription` 依存関係を追加します:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-google-genai-transcription</artifactId>
</dependency>
```

または Gradle の `build.gradle` ビルドファイルに追加します:

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-google-genai-transcription'
}
```

::: tip
Spring AI BOM をビルドファイルに追加する方法については、[依存関係管理](../../../getting-started.md#dependency-management)セクションを参照してください。
:::

次に、`GoogleGenAiTranscriptionModel` を作成します:

### API キーを使用する場合 {#_using_api_key}

```java
var connectionDetails = GoogleGenAiTranscriptionConnectionDetails.builder()
    .apiKey(System.getenv("GOOGLE_API_KEY"))
    .build();

var options = GoogleGenAiAudioTranscriptionOptions.builder()
    .model("gemini-3.5-transcribe")
    .language("en-US")
    .build();

var transcriptionModel = new GoogleGenAiTranscriptionModel(connectionDetails, options);

var audioFile = new FileSystemResource("/path/to/audio.wav");
AudioTranscriptionResponse response = transcriptionModel
    .call(new AudioTranscriptionPrompt(audioFile));
System.out.println(response.getResult().getOutput());
```

### Vertex AI を使用する場合 {#_using_vertex_ai_2}

```java
var connectionDetails = GoogleGenAiTranscriptionConnectionDetails.builder()
    .projectId(System.getenv("GOOGLE_CLOUD_PROJECT"))
    .location(System.getenv("GOOGLE_CLOUD_LOCATION"))
    .build();

var options = GoogleGenAiAudioTranscriptionOptions.builder()
    .model("gemini-3.5-transcribe")
    .language("en-US")
    .build();

var transcriptionModel = new GoogleGenAiTranscriptionModel(connectionDetails, options);

var audioFile = new FileSystemResource("/path/to/audio.wav");
AudioTranscriptionResponse response = transcriptionModel
    .call(new AudioTranscriptionPrompt(audioFile));
System.out.println(response.getResult().getOutput());
```