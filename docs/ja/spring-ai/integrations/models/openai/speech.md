# OpenAI Text-to-Speech (TTS)

## はじめに {#_introduction}

Audio API は、OpenAI の TTS（Text-to-Speech）モデルをベースにした音声エンドポイントを提供し、以下の機能を実現します。

- 作成したブログ記事のナレーション。
- 複数言語での音声生成。
- ストリーミングを使用したリアルタイム音声出力。

::: info
Spring AI は、すべての OpenAI モデルに公式の `openai-java` SDK を使用しています。
Spring AI 独自の OpenAI クライアントを使用していたバージョンからアップグレードする場合は、[OpenAI Java SDK Transition](../../../upgrading/spring-ai-2-0.md#_openai_java_sdk_transition) を参照してください。
問題が発生した場合は、[Spring AI GitHub Issues](https://github.com/spring-projects/spring-ai/issues) に報告してください。
:::

## 前提条件 {#_prerequisites}

1. OpenAI アカウントを作成し、API キーを取得します。
   [OpenAI サインアップページ](https://platform.openai.com/signup) でサインアップし、[API キーのページ](https://platform.openai.com/account/api-keys) で API キーを生成できます。
2. プロジェクトのビルドファイルに `spring-ai-openai` の依存関係を追加します。
   詳細については、[依存関係の管理 (Dependency Management)](../../../get-started/project-setup.md#dependency-management) セクションを参照してください。

## 自動構成 {#_auto_configuration}

Spring AI は、OpenAI Text-to-Speech クライアント用の Spring Boot 自動構成（Auto-configuration）を提供しています。
これを有効にするには、プロジェクトの Maven `pom.xml` ファイルに以下の依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

Gradle の `build.gradle` ビルドファイルの場合は以下を追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-openai'
}
```

::: tip
ビルドファイルへの Spring AI BOM の追加については、[依存関係の管理 (Dependency Management)](../../../get-started/project-setup.md#dependency-management) セクションを参照してください。
:::

## 音声プロパティ {#_speech_properties}

### 接続プロパティ {#_connection_properties}

プレフィックス `spring.ai.openai` は、OpenAI への接続に使用するプロパティプレフィックスです。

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

任意で、API リクエストに使用する組織（Organization）を指定できます。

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

empty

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
複数の組織に所属しているユーザー（またはレガシーユーザー API キーを介してプロジェクトにアクセスしているユーザー）は、任意で API リクエストに使用する組織およびプロジェクトを指定できます。
これらの API リクエストの使用量は、指定された組織およびプロジェクトの使用量としてカウントされます。
:::

### 構成プロパティ {#_configuration_properties}

::: info
音声合成（Audio Speech）自動構成の有効化および無効化は、プレフィックス `spring.ai.model.audio.speech` を持つトップレベルプロパティを介して構成されるようになりました。

有効にする場合: `spring.ai.model.audio.speech=openai`（デフォルトで有効）

無効にする場合: `spring.ai.model.audio.speech=none`（または openai に一致しない任意の値）

この変更は、複数のモデルの設定を可能にするために行われました。
:::

プレフィックス `spring.ai.openai.audio.speech` は、OpenAI Text-to-Speech クライアントの構成に使用するプロパティプレフィックスです。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.model.audio.speech | 音声合成モデルの有効化 | openai |
| spring.ai.openai.audio.speech.base-url | 接続先の URL | [api.openai.com](https://api.openai.com) |
| spring.ai.openai.audio.speech.api-key | API キー | - |
| spring.ai.openai.audio.speech.organization-id | 任意で、API リクエストに使用する組織を指定できます。 | - |
| spring.ai.openai.audio.speech.model | 音声生成に使用するモデルの ID。利用可能なモデル: `gpt-4o-mini-tts`（デフォルト、速度とコスト重視）、`gpt-4o-tts`（高品質）、`tts-1`（レガシー、速度重視）、または `tts-1-hd`（レガシー、品質重視）。 | gpt-4o-mini-tts |
| spring.ai.openai.audio.speech.voice | 合成に使用する音声（ボイス）。OpenAI の TTS API において、選択したモデルで利用可能なボイスのいずれか: alloy, echo, fable, onyx, nova, shimmer。 | alloy |
| spring.ai.openai.audio.speech.response-format | 音声出力のフォーマット。サポートされているフォーマットは mp3、opus、aac、flac、wav、pcm です。 | mp3 |
| spring.ai.openai.audio.speech.speed | 音声合成の速度。許容される範囲は 0.25（最も遅い）から 4.0（最も速い）までです。 | 1.0 |
| spring.ai.openai.audio.speech.instructions | 音声の話し方（トーン、ペースなど）を制御する指示。`gpt-4o-mini-tts` などのモデルでのみサポートされ、`tts-1` および `tts-1-hd` では無視されます。 | - |

::: info
共通プロパティの `spring.ai.openai.base-url`、`spring.ai.openai.api-key`、`spring.ai.openai.organization-id` をオーバーライドできます。
`spring.ai.openai.audio.speech.base-url`、`spring.ai.openai.audio.speech.api-key`、`spring.ai.openai.audio.speech.organization-id` プロパティが設定されている場合、共通プロパティよりも優先されます。
これは、モデルごとやモデルエンドポイントごとに異なる OpenAI アカウントを使用したい場合に役立ちます。
:::

::: tip
`spring.ai.openai.audio.speech` で始まるすべてのプロパティは、実行時にオーバーライドできます。
:::

## ランタイムオプション {#speech-options}

`OpenAiAudioSpeechOptions` クラスは、Text-to-Speech リクエストを行う際に使用するオプションを提供します。
起動時には `spring.ai.openai.audio.speech` で指定されたオプションが使用されますが、これらは実行時にオーバーライドできます。

`OpenAiAudioSpeechOptions` クラスは `TextToSpeechOptions` インターフェースを実装しており、ポータブルな構成オプションと OpenAI 固有の構成オプションの両方を提供します。

例:

```java
OpenAiAudioSpeechOptions speechOptions = OpenAiAudioSpeechOptions.builder()
    .model("gpt-4o-mini-tts")
    .voice(OpenAiAudioSpeechOptions.Voice.ALLOY)
    .responseFormat(OpenAiAudioSpeechOptions.AudioResponseFormat.MP3)
    .speed(1.0)
    .instructions("Friendly; warm tone; natural pauses")
    .build();

TextToSpeechPrompt speechPrompt = new TextToSpeechPrompt("Hello, this is a text-to-speech example.", speechOptions);
TextToSpeechResponse response = openAiAudioSpeechModel.call(speechPrompt);
```

## 手動構成 {#_manual_configuration}

プロジェクトの Maven `pom.xml` ファイルに `spring-ai-openai` の依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-openai</artifactId>
</dependency>
```

または Gradle の `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-openai'
}
```

::: tip
ビルドファイルへの Spring AI BOM の追加については、[依存関係の管理 (Dependency Management)](../../../get-started/project-setup.md#dependency-management) セクションを参照してください。
:::

次に、`OpenAiAudioSpeechModel` を作成します。

```java
var openAiAudioSpeechModel = OpenAiAudioSpeechModel.builder()
    .options(OpenAiAudioSpeechOptions.builder()
        .apiKey(System.getenv("OPENAI_API_KEY"))
        .build())
    .build();

var speechOptions = OpenAiAudioSpeechOptions.builder()
    .responseFormat(OpenAiAudioSpeechOptions.AudioResponseFormat.MP3)
    .speed(1.0)
    .model("gpt-4o-mini-tts")
    .build();

var speechPrompt = new TextToSpeechPrompt("Hello, this is a text-to-speech example.", speechOptions);
TextToSpeechResponse response = openAiAudioSpeechModel.call(speechPrompt);

// メタデータへのアクセス（レート制限情報）
OpenAiAudioSpeechResponseMetadata metadata = (OpenAiAudioSpeechResponseMetadata) response.getMetadata();

byte[] responseAsBytes = response.getResult().getOutput();
```

## リアルタイムオーディオのストリーミング {#_streaming_real_time_audio}

Speech API は、chunked transfer encoding を使用したリアルタイム音声ストリーミングのサポートを提供します。
これにより、ファイル全体が生成されてアクセス可能になる前であっても、音声を再生することができます。

`OpenAiAudioSpeechModel` は `StreamingTextToSpeechModel` インターフェースを実装しており、標準機能とストリーミング機能の両方を提供します。

```java
var openAiAudioSpeechModel = OpenAiAudioSpeechModel.builder()
    .options(OpenAiAudioSpeechOptions.builder()
        .apiKey(System.getenv("OPENAI_API_KEY"))
        .build())
    .build();

OpenAiAudioSpeechOptions speechOptions = OpenAiAudioSpeechOptions.builder()
    .voice(OpenAiAudioSpeechOptions.Voice.ALLOY)
    .speed(1.0)
    .responseFormat(OpenAiAudioSpeechOptions.AudioResponseFormat.MP3)
    .model("gpt-4o-mini-tts")
    .build();

TextToSpeechPrompt speechPrompt = new TextToSpeechPrompt("Today is a wonderful day to build something people love!", speechOptions);

Flux<TextToSpeechResponse> responseStream = openAiAudioSpeechModel.stream(speechPrompt);

// 生のオーディオバイトを直接ストリーミングすることも可能です
Flux<byte[]> audioByteStream = openAiAudioSpeechModel.stream("Hello, world!");
```

ストリームの各要素は最大 8 KB の音声を保持します。これは、基盤となる HTTP レスポンスからバイトを読み出す際に `OpenAiAudioSpeechModel` が使用する内部読み取りバッファのサイズです。各読み取り時点で OpenAI から受信したデータ量に応じて、チャンクサイズはこれよりも小さくなる場合があります。

::: tip
このストリームをブロッキングな `java.io.InputStream` のみを受け付ける API に渡す必要がある場合は、重要なプラクティスとテスト済みの参照実装について [Consuming the Stream as a Blocking InputStream](../../../models/audio/speech.md#streaming-consume-inputstream) を参照してください。
:::

各オープントリームはレスポンスの処理期間全体を通じてスレッドを占有するため、`OpenAiAudioSpeechModel` は Reactor の共有 `Schedulers.boundedElastic()` ではなく、専用の bounded-elastic スケジューラでストリーミングを実行します。これにより、重い音声ストリーミングの負荷によってアプリケーション内の無関係なブロッキング処理がリソース不足に陥るのを防ぎます。
コンポーネント間でスケジューラを共有したい場合や、予想される同時ストリーム負荷に合わせてプールのサイズを変更したい場合は、`OpenAiAudioSpeechModel.builder().streamScheduler(customScheduler)` でオーバーライドしてください。

## HTTP クライアントのカスタマイズ {#_customizing_the_http_client}

Spring AI は内部で公式の `openai-java` SDK を使用しており、その HTTP トランスポートには `SpringAiOpenAiHttpClient.Builder` によって構築されるカスタム OkHttp クライアントを設定します。
1 つ以上の `OpenAiHttpClientBuilderCustomizer` Bean を公開することで、基盤となる `OkHttpClient` が作成される前にそのビルダーにインターセプトを挟むことができます。
各カスタマイザーは、すべての OpenAI モデル（チャット、埋め込み、画像、オーディオ、モデレーション）で使用される同一のビルダーを受け取るため、カスタマイズが一様に適用されます。

```java
@FunctionalInterface
public interface OpenAiHttpClientBuilderCustomizer {
    void customize(SpringAiOpenAiHttpClient.Builder builder);
}
```

代表的なユースケースは以下のとおりです。

- OkHttp の `Interceptor` インスタンスの登録（認証、プロパゲーションヘッダー、カスタムロギング）。
- ディスパッチャーの `ExecutorService` の差し替え（例: 非同期 I/O を仮想スレッド (Virtual Threads) 経由でルーティングするため）。
- プロキシ、SSL、ホスト名検証、またはビルダーによって公開されているコネクションプールサイズの構成。

複数のカスタマイザーが存在する場合、それらは Spring AI 自身のデフォルトの後に `@Order` / `Ordered` の順序で適用されるため、ユーザーのコードが優先されます。

同様のフックは、`OpenAi*Model.Builder` を介してモデルを手動で接続（配線）する場合にも使用できます。

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder().model("gpt-4o").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```

## サンプルコード {#_example_code}

- [OpenAiAudioSpeechModelIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/audio/OpenAiAudioSpeechModelIT.java) テストには、ライブラリの使用方法に関する一般的なサンプルが用意されています。