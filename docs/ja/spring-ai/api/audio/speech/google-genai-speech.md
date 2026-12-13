# Google GenAI Text-to-Speech (TTS)

Spring AI は、ポータブルな `TextToSpeechModel` インターフェースの実装である `GoogleGenAiTextToSpeechModel` を通じて、Google [Gemini-TTS](https://ai.google.dev/gemini-api/docs/speech-generation) モデルによるテキスト読み上げ（Text-to-Speech）をサポートしています。

::: info
Gemini-TTS は、Google GenAI のチャット、埋め込み（Embedding）、画像モデルで使用されているのと同じクライアントである Google GenAI SDK（`com.google.genai`）をベースにしています。音声は、従来の `google-cloud-texttospeech` ライブラリ経由ではなく、`AUDIO` レスポンスモダリティと `speechConfig` を指定した `generateContent` を介して生成されます。
:::

## 前提条件 {#_prerequisites}

以下の認証方法のいずれかを選択してください。

### オプション 1: Gemini Developer API (API キー) {#_option_1_gemini_developer_api_api_key}

- [Google AI Studio](https://aistudio.google.com/app/apikey) から API キーを取得します。
- API キーを環境変数またはアプリケーションプロパティに設定します。
  Google Cloud プロジェクトは必要ありません。

### オプション 2: Vertex AI (Google Cloud) {#_option_2_vertex_ai_google_cloud}

- お使いの OS に適した [gcloud](https://cloud.google.com/sdk/docs/install) CLI をインストールします。
- 次のコマンドを実行して認証を行います。
  `PROJECT_ID` を Google Cloud プロジェクト ID に、`ACCOUNT` を Google Cloud のユーザー名に置き換えてください。

```
gcloud config set project <PROJECT_ID> &&
gcloud auth application-default login <ACCOUNT>
```

- または、`spring.ai.google.genai.credentials-uri` にサービスアカウントの JSON を指定します。

## 自動設定 {#_auto_configuration}

::: info
Spring AI の自動設定およびスターターモジュールのアーティファクト名に大幅な変更がありました。
詳細については、[アップグレードノート](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)を参照してください。
:::

Spring AI は、Google GenAI Text To Speech Model 向けの Spring Boot 自動設定を提供します。
これを有効にするには、プロジェクトの Maven `pom.xml` ファイルに以下の依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-google-genai-tts</artifactId>
</dependency>
```

または、Gradle の `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-google-genai-tts'
}
```

::: tip
ビルドファイルへの Spring AI BOM の追加については、[依存関係の管理](../../../getting-started.md#dependency-management)セクションを参照してください。
:::

## Text To Speech プロパティ {#_text_to_speech_properties}

### 接続プロパティ {#_connection_properties}

Gemini API への接続には、プレフィックス `spring.ai.google.genai` を持つプロパティを使用します。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.google.genai.api-key | Gemini Developer API の API キー。指定された場合、クライアントは Vertex AI の代わりに Gemini Developer API を使用します。 | - |
| spring.ai.google.genai.project-id | Google Cloud プロジェクト ID（Vertex AI モードで必須）。 | - |
| spring.ai.google.genai.location | Vertex AI のロケーション。 | global |
| spring.ai.google.genai.credentials-uri | Google Cloud 認証情報 JSON へのリソース URI。未設定の場合、Application Default Credentials (ADC) が使用されます。Vertex AI にのみ適用されます。 | - |

### Text To Speech 自動設定の有効化と無効化 {#_enabling_and_disabling_text_to_speech_auto_configuration}

Spring AI では、設定プロパティ `spring.ai.model.audio.speech` を使用して TTS モデルの有効化または無効化を切り替えることができます。

有効にするには、`spring.ai.model.audio.speech` を `google-genai` に設定します（デフォルトで有効になっています）。

無効にするには、`spring.ai.model.audio.speech` を `none`（または `google-genai` に一致しない任意の値）に設定します。

この設定は、複数の異なる TTS プロバイダーを切り替えて使用したい場合に役立ちます。

```application.properties
spring.ai.model.audio.speech=google-genai
```

### Text To Speech 生成プロパティ {#_text_to_speech_generation_properties}

プレフィックス `spring.ai.google.genai.tts` は、TTS モデルを設定するためのプロパティプレフィックスです。これらのプロパティは、`AUDIO` レスポンスモダリティでリクエストされた `GenerateContentConfig` の `speechConfig` フィールドにマッピングされます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.google.genai.tts.model | 使用する Gemini-TTS モデル。`gemini-2.5-flash-tts`、`gemini-2.5-pro-tts`、`gemini-2.5-flash-lite-tts` のいずれか。 | gemini-2.5-flash-tts |
| spring.ai.google.genai.tts.voice-name | 単一話者の音声合成に使用する事前定義済み音声の名前（`speechConfig.voiceConfig.prebuiltVoiceConfig.voiceName` にマッピング）。例: `Kore`、`Leda`、`Callirrhoe`。`speaker-voice-configs` とは排他です。 | Kore |
| spring.ai.google.genai.tts.language-code | 音声合成の言語コード（ISO 639-1）（`speechConfig.languageCode` にマッピング）。例: `en`。 | - |
| spring.ai.google.genai.tts.style-prompt | テキストをどのように話すかを指示する任意の自然言語によるスタイリング指示。例: "Say the following in a curious way"。これは `TextToSpeechPrompt` に含まれるテキストの先頭に付加されます。 | - |
| spring.ai.google.genai.tts.speaker-voice-configs | 複数話者の音声合成における話者と音声のマッピングのリスト（`speechConfig.multiSpeakerVoiceConfig.speakerVoiceConfigs` にマッピング）。テキスト内で使用される話者ラベルに一致する `speaker` と、事前定義済み音声である `voice-name` をペアにしたエントリを正確に2つ指定する必要があります。`voice-name` とは排他です。 | - |
| spring.ai.google.genai.tts.multi-speaker-turns | 音声合成を行う複数話者のターンのリスト。`Speaker: text` 形式の行としてレンダリングされ、`TextToSpeechPrompt` で渡されたプレーンテキストの代わりに使用されます。各エントリは、`speaker-voice-configs` の話者と一致する `speaker` と、そのターンで発話する `text` をペアにします。 | - |
| spring.ai.google.genai.tts.audio-encoding | 音声バイトストリームのフォーマット。Gemini-TTS モデルは常に 24 kHz、16 ビット、モノラルの PCM 音声を生成します。`PCM` は生バイトを返し、`LINEAR16` はそれらを WAV ヘッダーでラップします。`LINEAR16` または `PCM` のいずれかを指定します。 | LINEAR16 |

::: info
Google GenAI SDK は、`speechConfig.voiceConfig.replicatedVoiceConfig`（音声サンプルと録音された同意）による音声クローニングもサポートしています。これは `GoogleGenAiAudioSpeechOptions.ReplicatedVoice` を介してプログラムから利用可能であり（[ランタイムオプション](#_runtime_options)を参照）、設定プロパティによるバインドはできません。
:::

::: tip
Gemini-TTS モデルは自然言語のみで制御されます。`speed`、`pitch`、音量パラメータはありません。トーン、ペース、アクセント、感情は、テキスト自体または `style-prompt` オプションを通じて制御します。
:::

## モデルの選択 {#_model_selection}

Google は、それぞれ異なる機能を持つ複数の Gemini-TTS モデル世代を提供しています。

- `gemini-2.5-flash-tts`: 低レイテンシかつコスト効率に優れ、単一話者および複数話者の両方の音声合成をサポートします。リアルタイム音声アシスタントや大量処理を行う日常的なアプリケーションに最適です。
- `gemini-2.5-pro-tts`: ポッドキャスト生成、オーディオブック、カスタマーサポートなどの構造化されたワークフロー向けに高度な制御を提供します。
- `gemini-2.5-flash-lite-tts`: 単一話者の音声合成のみをサポートする、低レイテンシでコスト効率の高いプレビューモデルです。

すべての Gemini-TTS モデルは制御可能です。テキスト内に埋め込むか `style-prompt` で設定する自然言語のスタイリング指示によって、トーン、ペース、アクセント、感情表現をガイドできます。

## ランタイムオプション {#_runtime_options}

`GoogleGenAiAudioSpeechOptions` クラスは、TTS を実行する際に使用するオプションを提供します。
起動時には `spring.ai.google.genai.tts` プロパティで指定されたオプションが使用されますが、実行時にこれらをオーバーライドできます。

例えば、選択した音声とスタイルプロンプトを使用した単一話者の音声合成は次のようになります。

```java
GoogleGenAiAudioSpeechOptions ttsOptions = GoogleGenAiAudioSpeechOptions.builder()
    .model("gemini-2.5-flash-tts")
    .voiceName("Kore")
    .languageCode("en")
    .stylePrompt("Say the following in a curious way")
    .build();

TextToSpeechPrompt ttsRequest = new TextToSpeechPrompt(text, ttsOptions);
TextToSpeechResponse response = ttsModel.call(ttsRequest);
```

あるいは、テキスト内で各話者を指定し、`speakerVoiceConfigs` で各話者を音声にマッピングする複数話者の音声合成の例です。

```java
GoogleGenAiAudioSpeechOptions ttsOptions = GoogleGenAiAudioSpeechOptions.builder()
    .model("gemini-2.5-flash-tts")
    .speakerVoiceConfigs(List.of(
        new SpeakerVoiceConfig("Sam", "Kore"),
        new SpeakerVoiceConfig("Bob", "Charon")))
    .build();

String text = """
        Sam: How's it going today?
        Bob: Not too bad, how about you?
        """;

TextToSpeechPrompt ttsRequest = new TextToSpeechPrompt(text, ttsOptions);
TextToSpeechResponse response = ttsModel.call(ttsRequest);
```

複数話者の入力は、モデルによるプレーンテキストからの話者ラベル解析に頼る代わりに、`multiSpeakerTurns` を介して直接指定することも可能です。

```java
GoogleGenAiAudioSpeechOptions ttsOptions = GoogleGenAiAudioSpeechOptions.builder()
    .model("gemini-2.5-flash-tts")
    .speakerVoiceConfigs(List.of(
        new SpeakerVoiceConfig("Sam", "Kore"),
        new SpeakerVoiceConfig("Bob", "Charon")))
    .multiSpeakerTurns(List.of(
        new MultiSpeakerTurn("Sam", "How's it going today?"),
        new MultiSpeakerTurn("Bob", "Not too bad, how about you?")))
    .build();

TextToSpeechPrompt ttsRequest = new TextToSpeechPrompt("ignored, turns take precedence", ttsOptions);
TextToSpeechResponse response = ttsModel.call(ttsRequest);
```

音声クローニングは、複製音声（24 kHz、16 ビット、モノラルの WAV 音声サンプルと録音された同意、または以前に検証された同意の署名）を通じてサポートされています。

```java
byte[] voiceSample = Files.readAllBytes(Path.of("voice-sample.wav"));
byte[] consent = Files.readAllBytes(Path.of("consent.wav"));

GoogleGenAiAudioSpeechOptions ttsOptions = GoogleGenAiAudioSpeechOptions.builder()
    .model("gemini-2.5-flash-tts")
    .replicatedVoice(new GoogleGenAiAudioSpeechOptions.ReplicatedVoice(
        voiceSample, consent, "audio/wav", null))
    .build();

TextToSpeechPrompt ttsRequest = new TextToSpeechPrompt(text, ttsOptions);
TextToSpeechResponse response = ttsModel.call(ttsRequest);
```

## サンプルコントローラー {#_sample_controller}

新しい Spring Boot プロジェクトを作成し、依存関係に `spring-ai-starter-model-google-genai-tts` を追加します。

`src/main/resources` 配下に `application.properties` ファイルを追加します。

### Gemini Developer API (API キー) を使用する場合 {#_using_gemini_developer_api_api_key}

```application.properties
spring.ai.google.genai.api-key=YOUR_API_KEY
spring.ai.google.genai.tts.model=gemini-2.5-flash-tts
spring.ai.google.genai.tts.voice-name=Kore
```

### Vertex AI を使用する場合 {#_using_vertex_ai}

```application.properties
spring.ai.google.genai.project-id=YOUR_PROJECT_ID
spring.ai.google.genai.location=global
spring.ai.google.genai.tts.model=gemini-2.5-flash-tts
spring.ai.google.genai.tts.voice-name=Kore
```

```java
@RestController
public class TextToSpeechController {

    private final GoogleGenAiTextToSpeechModel ttsModel;

    TextToSpeechController(GoogleGenAiTextToSpeechModel ttsModel) {
        this.ttsModel = ttsModel;
    }

    @GetMapping("/ai/tts")
    public List<Speech> synthetize(String text) {
        TextToSpeechPrompt ttsRequest = new TextToSpeechPrompt(text);
        TextToSpeechResponse response = ttsModel.call(ttsRequest);
        return response.getResults();
    }
}
```

## 手動設定 {#_manual_configuration}

プロジェクトの Maven `pom.xml` ファイルに `spring-ai-google-genai-tts` 依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-google-genai-tts</artifactId>
</dependency>
```

または、Gradle の `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-google-genai-tts'
}
```

::: tip
ビルドファイルへの Spring AI BOM の追加については、[依存関係の管理](../../../getting-started.md#dependency-management)セクションを参照してください。
:::

次に、`GoogleGenAiTextToSpeechModel` を作成します。

### API キーを使用する場合 {#_using_api_key}

```java
var connectionDetails = GoogleGenAiTextToSpeechConnectionDetails.builder()
    .apiKey(System.getenv("GOOGLE_API_KEY"))
    .build();

var options = GoogleGenAiAudioSpeechOptions.builder()
    .model("gemini-2.5-flash-tts")
    .voiceName("Kore")
    .build();

var ttsModel = new GoogleGenAiTextToSpeechModel(connectionDetails, options);

TextToSpeechResponse response = ttsModel
    .call(new TextToSpeechPrompt("Hello from Spring AI and Gemini text to speech."));
System.out.println(response.getResults());
```

### Vertex AI を使用する場合 {#_using_vertex_ai_2}

```java
var connectionDetails = GoogleGenAiTextToSpeechConnectionDetails.builder()
    .projectId("YOUR_PROJECT_ID")
    .location("global")
    .build();

var options = GoogleGenAiAudioSpeechOptions.builder()
    .model("gemini-2.5-flash-tts")
    .voiceName("Kore")
    .build();

var ttsModel = new GoogleGenAiTextToSpeechModel(connectionDetails, options);

TextToSpeechResponse response = ttsModel
    .call(new TextToSpeechPrompt("Hello from Spring AI and Gemini text to speech."));
System.out.println(response.getResults());
```