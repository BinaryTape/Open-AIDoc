# OpenAI 文字起こし（Transcriptions）

Spring AI は [OpenAI の文字起こしモデル](https://platform.openai.com/docs/api-reference/audio/createTranscription) をサポートしています。

::: info
Spring AI は、すべての OpenAI モデルに対して公式の `openai-java` SDK を使用しています。
従来の Spring AI OpenAI クライアントを使用していたバージョンからアップグレードする場合は、[OpenAI Java SDK Transition](../../../upgrading/spring-ai-2-0.md#_openai_java_sdk_transition) を参照してください。
問題が発生した場合は、[Spring AI GitHub Issues](https://github.com/spring-projects/spring-ai/issues) に報告してください。
:::

## 前提条件 {#_prerequisites}

ChatGPT モデルにアクセスするには、OpenAI で API キーを作成する必要があります。
[OpenAI サインアップページ](https://platform.openai.com/signup) でアカウントを作成し、[API Keys ページ](https://platform.openai.com/account/api-keys) でトークンを生成してください。
Spring AI プロジェクトでは `spring.ai.openai.api-key` という構成プロパティが定義されており、openai.com から取得した `API Key` の値を設定する必要があります。
この構成プロパティを設定する方法の 1 つとして、環境変数をエクスポートする方法があります。

## 自動設定 {#_auto_configuration}

Spring AI は、OpenAI 文字起こしクライアント向けの Spring Boot 自動設定を提供します。
これを有効にするには、プロジェクトの Maven `pom.xml` ファイルに以下の依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

または、Gradle の `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-openai'
}
```

::: tip
ビルドファイルに Spring AI BOM を追加する方法については、[依存関係の管理](../../../get-started/project-setup.md#dependency-management) セクションを参照してください。
:::

### 文字起こしプロパティ {#_transcription_properties}

#### 接続プロパティ {#_connection_properties}

`spring.ai.openai` プレフィックスは、OpenAI への接続を設定するためのプロパティプレフィックスとして使用されます。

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

接続先の URL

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

API キー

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

API リクエストに使用する組織（Organization）をオプションで指定できます。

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

OpenAI クライアントのリクエストタイムアウト。

</td>
<td>

60 秒

</td>
</tr>
<tr>
<td>

spring.ai.openai.max-retries

</td>
<td>

OpenAI クライアントの最大リトライ回数。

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

OpenAI クライアントのプロキシ設定。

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

OpenAI クライアントのリクエストに追加するカスタム HTTP ヘッダー。

</td>
<td>

空

</td>
</tr>
<tr>
<td>

spring.ai.openai.connection-pool-metrics-enabled

</td>
<td>

基盤となる OkHttp クライアントのコネクションプールメトリクスを有効にするかどうか。

</td>
<td>

false

</td>
</tr>
</tbody>
</table>

::: tip
複数の組織に所属しているユーザー（またはレガシーユーザー API キー経由でプロジェクトにアクセスしているユーザー）は、オプションで API リクエストに使用する組織とプロジェクトを指定できます。
これらの API リクエストによる使用量は、指定された組織およびプロジェクトの使用量としてカウントされます。
:::

#### 構成プロパティ {#_configuration_properties}

::: info
音声文字起こしの自動設定の有効化および無効化は、プレフィックス `spring.ai.model.audio.transcription` を持つトップレベルプロパティによって設定されるようになりました。

有効化する場合: `spring.ai.model.audio.transcription=openai`（デフォルトで有効）

無効化する場合: `spring.ai.model.audio.transcription=none`（または openai に一致しない任意の値）

この変更は、複数のモデルの構成を可能にするために行われました。
:::

プレフィックス `spring.ai.openai.audio.transcription` は、OpenAI 文字起こしモデルのリトライメカニズムなどを構成するためのプロパティプレフィックスとして使用されます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.model.audio.transcription | OpenAI 音声文字起こしモデルを有効化 | openai |
| spring.ai.openai.audio.transcription.base-url | 接続先の URL | [api.openai.com](https://api.openai.com) |
| spring.ai.openai.audio.transcription.api-key | API キー | - |
| spring.ai.openai.audio.transcription.organization-id | API リクエストに使用する組織をオプションで指定。 | - |
| spring.ai.openai.audio.transcription.model | 文字起こしに使用するモデルの ID。利用可能なモデル: `gpt-4o-transcribe`（GPT-4o による音声テキスト変換）、`gpt-4o-mini-transcribe`（GPT-4o mini による音声テキスト変換）、`gpt-4o-transcribe-diarize`（話者分離）、または `whisper-1`（汎用音声認識モデル、デフォルト）。 | whisper-1 |
| spring.ai.openai.audio.transcription.response-format | 文字起こし出力のフォーマット: `json`、`text`、`srt`、`verbose_json`、`vtt`、または `diarized_json`（話者ラベル付きセグメント、`gpt-4o-transcribe-diarize` が必要）。 | text |
| spring.ai.openai.audio.transcription.prompt | モデルのスタイルをガイドしたり、前回のオーディオセグメントを継続したりするためのオプションのテキスト。プロンプトは音声の言語と一致している必要があります。 |  |
| spring.ai.openai.audio.transcription.language | 入力音声の言語。入力言語を ISO-639-1 形式で指定すると、精度とレイテンシが向上します。 |  |
| spring.ai.openai.audio.transcription.temperature | サンプリング温度（0 から 1 の間）。0.8 などの高い値にすると出力がよりランダムになり、0.2 などの低い値にするとより集中的かつ決定論的になります。0 に設定すると、特定のしきい値に達するまで対数確率（log probability）を使用して自動的に温度を上げます。 | 0 |
| spring.ai.openai.audio.transcription.timestamp-granularities | この文字起こしで出力するタイムスタンプの粒度。タイムスタンプの粒度を使用するには、response_format を `verbose_json` に設定する必要があります。`word` または `segment` のいずれか、または両方のオプションがサポートされています。注意: セグメントタイムスタンプには追加のレイテンシは発生しませんが、単語タイムスタンプの生成には追加のレイテンシが発生します。 | segment |
| spring.ai.openai.audio.transcription.known-speaker-names | 話者名（最大 4 名）。`known-speaker-references` と位置的に一致します。`gpt-4o-transcribe-diarize` でのみ使用されます。 |  |
| spring.ai.openai.audio.transcription.known-speaker-references | 既知の話者の音声サンプル（データ URL 形式、例: `data:audio/wav;base64,…`）。`known-speaker-names` と位置的に一致します。`gpt-4o-transcribe-diarize` でのみ使用されます。 |  |
| spring.ai.openai.audio.transcription.chunking-strategy | 音声のチャンク分割方法を制御します。このプロパティでは `auto` のみサポートされています。音声活動検出（VAD）のチューニングには、プログラムから `OpenAiAudioTranscriptionOptions.Builder` を使用してください。`whisper-1` ではサポートされていません。 |  |
| spring.ai.openai.audio.transcription.diarized-json-workaround-enabled | `diarized_json` レスポンスを誤分類する既知の OpenAI Java SDK のバグ（[openai-java#802](https://github.com/openai/openai-java/issues/802)）に対する回避策を有効にするかどうか。詳細は [`diarized_json` SDK の回避策](#diarized-json-workaround) を参照してください。 | true |

::: info
共通プロパティの `spring.ai.openai.base-url`、`spring.ai.openai.api-key`、`spring.ai.openai.organization-id` はオーバーライドできます。
`spring.ai.openai.audio.transcription.base-url`、`spring.ai.openai.audio.transcription.api-key`、`spring.ai.openai.audio.transcription.organization-id` プロパティが設定されている場合、共通プロパティよりも優先されます。
これは、モデルごとやモデルエンドポイントごとに異なる OpenAI アカウントを使用したい場合に便利です。
:::

::: tip
`spring.ai.openai.audio.transcription` で始まるすべてのプロパティは、実行時にオーバーライドできます。
:::

## ランタイムオプション {#transcription-options}

`OpenAiAudioTranscriptionOptions` クラスは、文字起こしを実行する際に使用するオプションを提供します。
起動時は `spring.ai.openai.audio.transcription` で指定されたオプションが使用されますが、これらは実行時にオーバーライドできます。

例:

```java
OpenAiAudioTranscriptionOptions transcriptionOptions = OpenAiAudioTranscriptionOptions.builder()
    .language("en")
    .prompt("Ask not this, but ask that")
    .temperature(0f)
    .responseFormat(AudioResponseFormat.VTT)
    .build();
AudioTranscriptionPrompt transcriptionRequest = new AudioTranscriptionPrompt(audioFile, transcriptionOptions);
AudioTranscriptionResponse response = openAiTranscriptionModel.call(transcriptionRequest);
```

### レスポンスメタデータ {#_response_metadata}

`verbose_json` および `diarized_json` の場合、`response.getMetadata()` は `OpenAiAudioTranscriptionResponseMetadata` となり、文字起こしされたテキストに加えて `getDuration()`、`getLanguage()`、`getUsage()`、`getSegments()`、`getWords()` を公開します。
これらは、他のレスポンスフォーマットでは `null`/空になります。

### `diarized_json` SDK の回避策 {#diarized-json-workaround}

OpenAI Java SDK（`4.42.0` 時点）には `diarized_json` レスポンスを誤分類するバグがあり、生の JSON ペイロードが文字起こしテキストとして現れてしまいます（[openai-java#802](https://github.com/openai/openai-java/issues/802)）。
Spring AI はこれを検知し、クリーンなテキスト、話者セグメント、使用量を自動的に復元します。
API が返さないため、このフォーマットでは `duration` は利用できないままとなります。
この回避策を無効にするには、`OpenAiAudioTranscriptionOptions.Builder#diarizedJsonWorkaroundEnabled(false)` または `spring.ai.openai.audio.transcription.diarized-json-workaround-enabled=false` を設定します。

## 手動構成 {#_manual_configuration}

プロジェクトの Maven `pom.xml` ファイルに `spring-ai-openai` 依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-openai</artifactId>
</dependency>
```

または、Gradle の `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-openai'
}
```

::: tip
ビルドファイルに Spring AI BOM を追加する方法については、[依存関係の管理](../../../get-started/project-setup.md#dependency-management) セクションを参照してください。
:::

次に、`OpenAiAudioTranscriptionModel` を作成します。

```java
var transcriptionOptions = OpenAiAudioTranscriptionOptions.builder()
    .apiKey(System.getenv("OPENAI_API_KEY"))
    .responseFormat(AudioResponseFormat.TEXT)
    .temperature(0f)
    .build();

var openAiAudioTranscriptionModel = OpenAiAudioTranscriptionModel.builder()
    .options(transcriptionOptions)
    .build();

var audioFile = new FileSystemResource("/path/to/your/resource/speech/jfk.flac");

AudioTranscriptionPrompt transcriptionRequest = new AudioTranscriptionPrompt(audioFile, transcriptionOptions);
AudioTranscriptionResponse response = openAiAudioTranscriptionModel.call(transcriptionRequest);
```

## HTTP クライアントのカスタマイズ {#_customizing_the_http_client}

Spring AI は内部で公式の `openai-java` SDK を使用しており、その HTTP トランスポートを `SpringAiOpenAiHttpClient.Builder` によって構築されたカスタム OkHttp クライアントで構成します。
基盤となる `OkHttpClient` が作成される前に、1 つ以上の `OpenAiHttpClientBuilderCustomizer` Bean を公開することで、そのビルダーをインターセプトできます。
各カスタマイザーは、すべての OpenAI モデル（チャット、埋め込み、画像、音声、モデレーション）で使用されるのと同じビルダーを受け取るため、カスタマイズが一律に適用されます。

```java
@FunctionalInterface
public interface OpenAiHttpClientBuilderCustomizer {
    void customize(SpringAiOpenAiHttpClient.Builder builder);
}
```

代表的なユースケースは以下の通りです。

- OkHttp の `Interceptor` インスタンスの登録（認証、伝播ヘッダー、カスタムロギング）
- ディスパッチャーの `ExecutorService` の差し替え（例: 仮想スレッド経由で非同期 I/O をルーティングするため）
- ビルダーによって公開されているプロキシ、SSL、ホスト名検証、またはコネクションプールのサイズ設定の構成

複数のカスタマイザーが存在する場合、Spring AI 独自のデフォルトの後に `@Order` / `Ordered` の順序で適用されるため、ユーザーコードの設定が優先されます。

モデルを `OpenAi*Model.Builder` 経由で手動で接続する場合にも、同じフックが利用可能です。

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder().model("gpt-4o").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```

## サンプルコード {#_example_code}

- [OpenAiAudioTranscriptionModelIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/transcription/OpenAiAudioTranscriptionModelIT.java) テストには、ライブラリの使用方法に関する一般的なサンプルが含まれています。