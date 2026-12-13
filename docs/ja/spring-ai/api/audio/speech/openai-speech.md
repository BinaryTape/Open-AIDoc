# OpenAI Text-to-Speech (TTS)

## はじめに {#_introduction}

Audio APIは、OpenAIのTTS（text-to-speech）モデルに基づいた音声エンドポイントを提供し、ユーザーは以下のことが可能になります。

- 書かれたブログ記事のナレーションを行う。
- 複数の言語で音声を生成する。
- ストリーミングを使用してリアルタイムの音声出力を提供する。

::: info
バージョン `2.0.0-M5` 以降、Spring AIはすべてのOpenAIモデルの内部処理において公式の `openai-java` SDKを使用しています。この移行はシームレスに行われる見込みであり、OpenAI APIのプロパティおよびビルダーの既存ユーザーに対して破壊的変更はありません。問題が発生した場合は、[Spring AI GitHub Issues](https://github.com/spring-projects/spring-ai/issues) までご報告ください。
:::

## 前提条件 {#_prerequisites}

1. OpenAIアカウントを作成し、APIキーを取得します。[OpenAIサインアップページ](https://platform.openai.com/signup)で登録し、[APIキーページ](https://platform.openai.com/account/api-keys)でAPIキーを生成できます。
2. プロジェクトのビルドファイルに `spring-ai-openai` 依存関係を追加します。詳細については、[依存関係の管理](../../../getting-started.md#dependency-management)セクションを参照してください。

## 自動設定 {#_auto_configuration}

::: info
Spring AIの自動設定（Auto-configuration）およびスターターモジュールのアーティファクト名に大幅な変更がありました。
詳細については、[アップグレードノート](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)を参照してください。
:::

Spring AIは、OpenAI Text-to-SpeechクライアントのSpring Boot自動設定を提供します。
有効にするには、プロジェクトのMaven `pom.xml` ファイルに以下の依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

またはGradleの `build.gradle` ファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-openai'
}
```

::: tip
ビルドファイルにSpring AI BOMを追加するには、[依存関係の管理](../../../getting-started.md#dependency-management)セクションを参照してください。
:::

## 音声プロパティ {#_speech_properties}

### 接続プロパティ {#_connection_properties}

プレフィックス `spring.ai.openai` は、OpenAIへの接続を設定するためのプロパティプレフィックスとして使用されます。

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

spring.ai.openai.base-url

</td>
<td>

接続先のURL

</td>
<td>

[api.openai.com](https://api.openai.com)

</td>
</tr>
<tr>
<td>

spring.ai.openai.api-key

</td>
<td>

APIキー

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.openai.organization-id

</td>
<td>

任意で、APIリクエストに使用する組織（organization）を指定できます。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.openai.project-id

</td>
<td>

任意で、APIリクエストに使用するプロジェクトを指定できます。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.openai.timeout

</td>
<td>

OpenAIクライアントのリクエストタイムアウト。

</td>
<td>

60 sec.

</td>
</tr>
<tr>
<td>

spring.ai.openai.max-retries

</td>
<td>

OpenAIクライアントの最大リトライ回数。

</td>
<td>

3

</td>
</tr>
<tr>
<td>

spring.ai.openai.proxy

</td>
<td>

OpenAIクライアントのプロキシ設定。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.openai.custom-headers

</td>
<td>

OpenAIクライアントのリクエストに追加するカスタムHTTPヘッダー。

</td>
<td>

empty

</td>
</tr>
<tr>
<td>

spring.ai.openai.connection-pool-metrics-enabled

</td>
<td>

基盤となるOkHttpクライアントのコネクションプールメトリクスを有効にするかどうか。

</td>
<td>

false

</td>
</tr>
</tbody>
</table>

::: tip
複数の組織に所属しているユーザー（またはレガシーなユーザーAPIキーを通じてプロジェクトにアクセスしているユーザー）は、任意でAPIリクエストに使用する組織およびプロジェクトを指定できます。
これらのAPIリクエストによる利用量は、指定された組織およびプロジェクトの使用量としてカウントされます。
:::

### 設定プロパティ {#_configuration_properties}

::: info
音声スピーチの自動設定の有効化および無効化は、プレフィックス `spring.ai.model.audio.speech` を持つ最上位のプロパティを介して設定されるようになりました。

有効にする場合: `spring.ai.model.audio.speech=openai`（デフォルトで有効）

無効にする場合: `spring.ai.model.audio.speech=none`（または `openai` に一致しない任意の値）

この変更は、複数のモデルの設定を可能にするために行われました。
:::

プレフィックス `spring.ai.openai.audio.speech` は、OpenAI Text-to-Speechクライアントを設定するためのプロパティプレフィックスとして使用されます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.model.audio.speech | 音声スピーチモデルを有効にする | openai |
| spring.ai.openai.audio.speech.base-url | 接続先のURL | [api.openai.com](https://api.openai.com) |
| spring.ai.openai.audio.speech.api-key | APIキー | - |
| spring.ai.openai.audio.speech.organization-id | 任意で、APIリクエストに使用する組織を指定できます。 | - |
| spring.ai.openai.audio.speech.project-id | 任意で、APIリクエストに使用するプロジェクトを指定できます。 | - |
| spring.ai.openai.audio.speech.model | 音声生成に使用するモデルのID。利用可能なモデル: `gpt-4o-mini-tts`（デフォルト、速度とコストに最適化）、`gpt-4o-tts`（高品質）、`tts-1`（レガシー、速度に最適化）、`tts-1-hd`（レガシー、品質に最適化）。 | gpt-4o-mini-tts |
| spring.ai.openai.audio.speech.voice | 音声合成に使用する声（ボイス）。OpenAIのTTS APIでは、選択したモデルで利用可能なボイスのいずれか: alloy、echo、fable、onyx、nova、shimmer。 | alloy |
| spring.ai.openai.audio.speech.response-format | 音声出力のフォーマット。サポートされているフォーマットは mp3、opus、aac、flac、wav、pcm。 | mp3 |
| spring.ai.openai.audio.speech.speed | 音声合成の速度。許容範囲は 0.25（最も遅い）から 4.0（最も速い）まで。 | 1.0 |
| spring.ai.openai.audio.speech.instructions | 音声の話し方（トーン、ペースなど）の制御手順。`gpt-4o-mini-tts` などのモデルでのみサポートされ、`tts-1` および `tts-1-hd` では無視されます。 | - |

::: info
共通の `spring.ai.openai.base-url`、`spring.ai.openai.api-key`、`spring.ai.openai.organization-id`、および `spring.ai.openai.project-id` プロパティをオーバーライドできます。
`spring.ai.openai.audio.speech.base-url`、`spring.ai.openai.audio.speech.api-key`、`spring.ai.openai.audio.speech.organization-id`、および `spring.ai.openai.audio.speech.project-id` プロパティが設定されている場合、共通プロパティよりも優先されます。
これは、モデルやモデルエンドポイントごとに異なるOpenAIアカウントを使用したい場合に便利です。
:::

::: tip
プレフィックスが `spring.ai.openai.audio.speech` のすべてのプロパティは、実行時にオーバーライドできます。
:::

## ランタイムオプション {#speech-options}

`OpenAiAudioSpeechOptions` クラスは、Text-to-Speechリクエストを行う際に使用するオプションを提供します。
起動時には `spring.ai.openai.audio.speech` で指定されたオプションが使用されますが、これらは実行時にオーバーライドできます。

`OpenAiAudioSpeechOptions` クラスは `TextToSpeechOptions` インターフェースを実装しており、ポータブルな設定オプションとOpenAI固有の設定オプションの両方を提供します。

例:

```java
OpenAiAudioSpeechOptions speechOptions = OpenAiAudioSpeechOptions.builder()
    .model("gpt-4o-mini-tts")
    .voice(OpenAiAudioApi.SpeechRequest.Voice.ALLOY)
    .responseFormat(OpenAiAudioApi.SpeechRequest.AudioResponseFormat.MP3)
    .speed(1.0)
    .instructions("Friendly; warm tone; natural pauses")
    .build();

TextToSpeechPrompt speechPrompt = new TextToSpeechPrompt("Hello, this is a text-to-speech example.", speechOptions);
TextToSpeechResponse response = openAiAudioSpeechModel.call(speechPrompt);
```

## 手動設定 {#_manual_configuration}

プロジェクトのMaven `pom.xml` ファイルに `spring-ai-openai` 依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-openai</artifactId>
</dependency>
```

またはGradleの `build.gradle` ファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-openai'
}
```

::: tip
ビルドファイルにSpring AI BOMを追加するには、[依存関係の管理](../../../getting-started.md#dependency-management)セクションを参照してください。
:::

次に、`OpenAiAudioSpeechModel` を作成します。

```java
var openAiAudioApi = new OpenAiAudioApi()
    .apiKey(System.getenv("OPENAI_API_KEY"))
    .build();

var openAiAudioSpeechModel = new OpenAiAudioSpeechModel(openAiAudioApi);

var speechOptions = OpenAiAudioSpeechOptions.builder()
    .responseFormat(OpenAiAudioApi.SpeechRequest.AudioResponseFormat.MP3)
    .speed(1.0)
    .model(OpenAiAudioApi.TtsModel.GPT_4_O_MINI_TTS.value)
    .build();

var speechPrompt = new TextToSpeechPrompt("Hello, this is a text-to-speech example.", speechOptions);
TextToSpeechResponse response = openAiAudioSpeechModel.call(speechPrompt);

// メタデータ（レート制限情報）へのアクセス
OpenAiAudioSpeechResponseMetadata metadata = (OpenAiAudioSpeechResponseMetadata) response.getMetadata();

byte[] responseAsBytes = response.getResult().getOutput();
```

## リアルタイム音声のストリーミング {#_streaming_real_time_audio}

Speech APIは、チャンク転送エンコーディングを使用したリアルタイム音声ストリーミングをサポートしています。これにより、ファイル全体が生成されて利用可能になる前に音声を再生できます。

`OpenAiAudioSpeechModel` は `StreamingTextToSpeechModel` インターフェースを実装しており、標準機能とストリーミング機能の両方を提供します。

```java
var openAiAudioApi = new OpenAiAudioApi()
    .apiKey(System.getenv("OPENAI_API_KEY"))
    .build();

var openAiAudioSpeechModel = new OpenAiAudioSpeechModel(openAiAudioApi);

OpenAiAudioSpeechOptions speechOptions = OpenAiAudioSpeechOptions.builder()
    .voice(OpenAiAudioApi.SpeechRequest.Voice.ALLOY)
    .speed(1.0)
    .responseFormat(OpenAiAudioApi.SpeechRequest.AudioResponseFormat.MP3)
    .model(OpenAiAudioApi.TtsModel.GPT_4_O_MINI_TTS.value)
    .build();

TextToSpeechPrompt speechPrompt = new TextToSpeechPrompt("Today is a wonderful day to build something people love!", speechOptions);

Flux<TextToSpeechResponse> responseStream = openAiAudioSpeechModel.stream(speechPrompt);

// 生の音声バイトを直接ストリーミングすることも可能です
Flux<byte[]> audioByteStream = openAiAudioSpeechModel.stream("Hello, world!");
```

ストリームの各要素は最大8KBの音声を保持します。これは、`OpenAiAudioSpeechModel` が基盤となるHTTPレスポンスからバイトを取得する際に使用する内部読み込みバッファサイズです。各読み込みの時点でOpenAIからどれだけのデータが到達しているかによって、チャンクはそれより小さくなる場合があります。

::: tip
このストリームをブロッキングな `java.io.InputStream` のみを受け付けるAPIに渡す必要がある場合は、重要なプラクティスとテスト済みの参照実装について [ブロッキングなInputStreamとしてのストリームの消費](./speech.md#streaming-consume-inputstream) を参照してください。
:::

オープンな各ストリームはレスポンスの全期間にわたってスレッドを占有するため、`OpenAiAudioSpeechModel` はReactorの共有 `Schedulers.boundedElastic()` ではなく、専用のバウンデッドエラスティックスケジューラ上でストリーミングを実行します。これにより、重い音声ストリーミング負荷がアプリケーション内の他の無関係なブロッキング処理を枯渇させるのを防ぎます。
コンポーネント間でスケジューラを共有したい場合や、予想される同時ストリーム負荷に合わせてプールサイズを個別に設定したい場合は、`OpenAiAudioSpeechModel.builder().streamScheduler(customScheduler)` でオーバーライドしてください。

## HTTPクライアントのカスタマイズ {#_customizing_the_http_client}

Spring AIは内部で公式の `openai-java` SDKを使用し、`SpringAiOpenAiHttpClient.Builder` によって構築されたカスタムOkHttpクライアントでそのHTTPトランスポートを設定します。
基盤となる `OkHttpClient` が作成される前に、1つ以上の `OpenAiHttpClientBuilderCustomizer` Beanを公開することで、そのビルダーに介入（インターセプト）できます。
各カスタマイザーは、すべてのOpenAIモデル（チャット、埋め込み、画像、音声、モデレーション）で使用されるのと同じビルダーを受け取るため、カスタマイズが一様に適用されます。

```java
@FunctionalInterface
public interface OpenAiHttpClientBuilderCustomizer {
    void customize(SpringAiOpenAiHttpClient.Builder builder);
}
```

一般的なユースケースは以下のとおりです。

- OkHttpの `Interceptor` インスタンスの登録（認証、プロパゲーションヘッダー、カスタムロギング）
- ディスパッチャーの `ExecutorService` の差し替え（例: 仮想スレッドを介して非同期I/Oをルーティングする）
- ビルダーによって公開されているプロキシ、SSL、ホスト名検証、またはコネクションプールサイズの設定

複数のカスタマイザーが存在する場合、Spring AI独自のデフォルトの後に `@Order` / `Ordered` の順序で適用されるため、ユーザーコードの設定が優先されます。

`OpenAi*Model.Builder` を介してモデルを手動で構成する場合にも、同じフックを利用できます。

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder().model("gpt-4o").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```

## マイグレーションガイド {#_migration_guide}

非推奨となった `SpeechModel` および `SpeechPrompt` クラスからアップグレードする場合は、このガイドで新しい共通インターフェースへの移行手順を詳しく説明します。

### 破壊的変更の概要 {#_breaking_changes_summary}

この移行には、以下の破壊的変更が含まれます。

1. ***クラスの削除***: 非推奨となった6つのクラスが `org.springframework.ai.openai.audio.speech` パッケージから削除されました
2. ***パッケージの変更***: コアTTSクラスが `org.springframework.ai.audio.tts` パッケージに移動しました
3. ***型の変更***: すべてのOpenAI TTSコンポーネントにわたり、`speed` パラメータが `Float` から `Double` に変更されました
4. ***インターフェース階層***: `TextToSpeechModel` が `StreamingTextToSpeechModel` を継承するようになりました

### クラスマッピングリファレンス {#_class_mapping_reference}

| 非推奨（削除済み） | 新しいインターフェース |
| --- | --- |
| `SpeechModel` | `TextToSpeechModel` |
| `StreamingSpeechModel` | `StreamingTextToSpeechModel` |
| `SpeechPrompt` | `TextToSpeechPrompt` |
| `SpeechResponse` | `TextToSpeechResponse` |
| `SpeechMessage` | `TextToSpeechMessage` |
| `Speech`（`org.springframework.ai.openai.audio.speech` 内） | `Speech`（`org.springframework.ai.audio.tts` 内） |

### ステップバイステップの移行手順 {#_step_by_step_migration_instructions}

#### ステップ1: インポートの更新 {#_step_1_update_imports}

古い `org.springframework.ai.openai.audio.speech` パッケージからのすべてのインポートを、新しい共通インターフェースに置き換えます。

```text
Find:    import org.springframework.ai.openai.audio.speech.SpeechModel;
Replace: import org.springframework.ai.audio.tts.TextToSpeechModel;

Find:    import org.springframework.ai.openai.audio.speech.StreamingSpeechModel;
Replace: import org.springframework.ai.audio.tts.StreamingTextToSpeechModel;

Find:    import org.springframework.ai.openai.audio.speech.SpeechPrompt;
Replace: import org.springframework.ai.audio.tts.TextToSpeechPrompt;

Find:    import org.springframework.ai.openai.audio.speech.SpeechResponse;
Replace: import org.springframework.ai.audio.tts.TextToSpeechResponse;

Find:    import org.springframework.ai.openai.audio.speech.SpeechMessage;
Replace: import org.springframework.ai.audio.tts.TextToSpeechMessage;

Find:    import org.springframework.ai.openai.audio.speech.Speech;
Replace: import org.springframework.ai.audio.tts.Speech;
```

#### ステップ2: 型参照の更新 {#_step_2_update_type_references}

コード内のすべての型参照を置き換えます。

```text
Find:    SpeechModel
Replace: TextToSpeechModel

Find:    StreamingSpeechModel
Replace: StreamingTextToSpeechModel

Find:    SpeechPrompt
Replace: TextToSpeechPrompt

Find:    SpeechResponse
Replace: TextToSpeechResponse

Find:    SpeechMessage
Replace: TextToSpeechMessage
```

#### ステップ3: speedパラメータの更新（Float → Double） {#_step_3_update_speed_parameter_float_double}

`speed` パラメータが `Float` から `Double` に変更されました。すべての出現箇所を更新します。

```text
Find:    .speed(1.0f)
Replace: .speed(1.0)

Find:    .speed(0.5f)
Replace: .speed(0.5)

Find:    Float speed
Replace: Double speed
```

Float値を持つシリアライズされたデータや設定ファイルがある場合は、それらも更新する必要があります。

```json
// 変更前
{
  "speed": 1.0
}

// 変更後 (JSON自体のコード変更は不要ですが、Java側の型の変更に注意してください)
{
  "speed": 1.0
}
```

#### ステップ4: Bean定義の更新 {#_step_4_update_bean_declarations}

Spring Bootの自動設定または手動のBean定義がある場合:

```java
// 変更前
@Bean
public SpeechModel speechModel(OpenAiAudioApi audioApi) {
    return new OpenAiAudioSpeechModel(audioApi);
}

// 変更後
@Bean
public TextToSpeechModel textToSpeechModel(OpenAiAudioApi audioApi) {
    return new OpenAiAudioSpeechModel(audioApi);
}
```

### コード移行例 {#_code_migration_examples}

#### 例1: 基本的なText-to-Speech変換 {#_example_1_basic_text_to_speech_conversion}

***変更前（非推奨）:***

```java
import org.springframework.ai.openai.audio.speech.*;

@Service
public class OldNarrationService {

    private final SpeechModel speechModel;

    public OldNarrationService(SpeechModel speechModel) {
        this.speechModel = speechModel;
    }

    public byte[] createNarration(String text) {
        SpeechPrompt prompt = new SpeechPrompt(text);
        SpeechResponse response = speechModel.call(prompt);
        return response.getResult().getOutput();
    }
}
```

***変更後（共通インターフェースを使用）:***

```java
import org.springframework.ai.audio.tts.*;
import org.springframework.ai.openai.OpenAiAudioSpeechModel;

@Service
public class NarrationService {

    private final TextToSpeechModel textToSpeechModel;

    public NarrationService(TextToSpeechModel textToSpeechModel) {
        this.textToSpeechModel = textToSpeechModel;
    }

    public byte[] createNarration(String text) {
        TextToSpeechPrompt prompt = new TextToSpeechPrompt(text);
        TextToSpeechResponse response = textToSpeechModel.call(prompt);
        return response.getResult().getOutput();
    }
}
```

#### 例2: カスタムオプションを指定したText-to-Speech {#_example_2_text_to_speech_with_custom_options}

***変更前（非推奨）:***

```java
import org.springframework.ai.openai.audio.speech.*;
import org.springframework.ai.openai.api.OpenAiAudioApi;

SpeechModel model = new OpenAiAudioSpeechModel(audioApi);

OpenAiAudioSpeechOptions options = OpenAiAudioSpeechOptions.builder()
    .model("tts-1")
    .voice(OpenAiAudioApi.SpeechRequest.Voice.NOVA)
    .speed(1.0f)  // Float値
    .responseFormat(OpenAiAudioApi.SpeechRequest.AudioResponseFormat.MP3)
    .build();

SpeechPrompt prompt = new SpeechPrompt("Hello, world!", options);
SpeechResponse response = model.call(prompt);
byte[] audio = response.getResult().getOutput();
```

***変更後（共通インターフェースを使用）:***

```java
import org.springframework.ai.audio.tts.*;
import org.springframework.ai.openai.OpenAiAudioSpeechModel;
import org.springframework.ai.openai.OpenAiAudioSpeechOptions;
import org.springframework.ai.openai.api.OpenAiAudioApi;

TextToSpeechModel model = new OpenAiAudioSpeechModel(audioApi);

OpenAiAudioSpeechOptions options = OpenAiAudioSpeechOptions.builder()
    .model("tts-1")
    .voice(OpenAiAudioApi.SpeechRequest.Voice.NOVA)
    .speed(1.0)  // Double値
    .responseFormat(OpenAiAudioApi.SpeechRequest.AudioResponseFormat.MP3)
    .build();

TextToSpeechPrompt prompt = new TextToSpeechPrompt("Hello, world!", options);
TextToSpeechResponse response = model.call(prompt);
byte[] audio = response.getResult().getOutput();
```

#### 例3: ストリーミングText-to-Speech {#_example_3_streaming_text_to_speech}

***変更前（非推奨）:***

```java
import org.springframework.ai.openai.audio.speech.*;
import reactor.core.publisher.Flux;

StreamingSpeechModel model = new OpenAiAudioSpeechModel(audioApi);
SpeechPrompt prompt = new SpeechPrompt("Stream this text");

Flux<SpeechResponse> stream = model.stream(prompt);
stream.subscribe(response -> {
    byte[] audioChunk = response.getResult().getOutput();
    // 音声チャンクを処理
});
```

***変更後（共通インターフェースを使用）:***

```java
import org.springframework.ai.audio.tts.*;
import org.springframework.ai.openai.OpenAiAudioSpeechModel;
import reactor.core.publisher.Flux;

TextToSpeechModel model = new OpenAiAudioSpeechModel(audioApi);
TextToSpeechPrompt prompt = new TextToSpeechPrompt("Stream this text");

Flux<TextToSpeechResponse> stream = model.stream(prompt);
stream.subscribe(response -> {
    byte[] audioChunk = response.getResult().getOutput();
    // 音声チャンクを処理
});
```

#### 例4: Spring Bootでの依存性注入（DI） {#_example_4_dependency_injection_with_spring_boot}

***変更前（非推奨）:***

```java
@RestController
public class OldSpeechController {

    private final SpeechModel speechModel;

    @Autowired
    public OldSpeechController(SpeechModel speechModel) {
        this.speechModel = speechModel;
    }

    @PostMapping("/narrate")
    public ResponseEntity<byte[]> narrate(@RequestBody String text) {
        SpeechPrompt prompt = new SpeechPrompt(text);
        SpeechResponse response = speechModel.call(prompt);
        return ResponseEntity.ok()
            .contentType(MediaType.parseMediaType("audio/mpeg"))
            .body(response.getResult().getOutput());
    }
}
```

***変更後（共通インターフェースを使用）:***

```java
@RestController
public class SpeechController {

    private final TextToSpeechModel textToSpeechModel;

    @Autowired
    public SpeechController(TextToSpeechModel textToSpeechModel) {
        this.textToSpeechModel = textToSpeechModel;
    }

    @PostMapping("/narrate")
    public ResponseEntity<byte[]> narrate(@RequestBody String text) {
        TextToSpeechPrompt prompt = new TextToSpeechPrompt(text);
        TextToSpeechResponse response = textToSpeechModel.call(prompt);
        return ResponseEntity.ok()
            .contentType(MediaType.parseMediaType("audio/mpeg"))
            .body(response.getResult().getOutput());
    }
}
```

### Spring Boot設定の変更点 {#_spring_boot_configuration_changes}

Spring Bootの自動設定プロパティは変更されていません。`application.properties` または `application.yml` ファイルの変更は不要です。

ただし、明示的なBean参照または修飾子（Qualifier）がある場合は、それらを更新してください。

```java
// 変更前
@Qualifier("speechModel")

// 変更後
@Qualifier("textToSpeechModel")
```

### 移行のメリット {#_benefits_of_the_migration}

- ***ポータビリティ***: 一度コードを書けば、OpenAI、ElevenLabs、その他のTTSプロバイダー間を簡単に切り替え可能
- ***一貫性***: ChatModelやその他のSpring AI抽象化と同じパターン
- ***型安全性***: 適切なインターフェース実装による型階層の改善
- ***将来性（Future-Proof）***: 新しいTTSプロバイダーが既存のコードで自動的に機能
- ***標準化***: すべてのTTSプロバイダーにわたるspeedパラメータの `Double` 型への統一

### よくある移行の課題と解決策 {#_common_migration_issues_and_solutions}

#### 課題1: コンパイルエラー - シンボル SpeechModel が見つかりません {#_issue_1_compilation_error_cannot_find_symbol_speechmodel}

***エラー:***

```
error: cannot find symbol SpeechModel
```

***解決策:*** ステップ1で説明されているとおりインポートを更新し、`SpeechModel` を `TextToSpeechModel` に変更します。

#### 課題2: 型の不一致 - float を Double に変換できません {#_issue_2_type_mismatch_float_cannot_be_converted_to_double}

***エラー:***

```
error: incompatible types: float cannot be converted to Double
```

***解決策:*** 浮動小数点リテラルから `f` サフィックスを削除します（例: `1.0f` を `1.0` に変更）。

#### 課題3: 実行時のBean作成エラー {#_issue_3_bean_creation_error_at_runtime}

***エラー:***

```
NoSuchBeanDefinitionException: No qualifying bean of type 'SpeechModel'
```

***解決策:*** 依存性注入を更新し、`SpeechModel` の代わりに `TextToSpeechModel` を使用するようにします。

## サンプルコード {#_example_code}

- [OpenAiAudioSpeechModelIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/audio/OpenAiAudioSpeechModelIT.java) テストには、ライブラリの使用方法に関する一般的なサンプルが用意されています。