# ElevenLabs Text-to-Speech (TTS)

## はじめに {#_introduction}

ElevenLabs は、ディープラーニングを使用した自然な音声合成ソフトウェアを提供しています。同社の AI 音声モデルは、32 言語にわたってリアルで汎用性が高く、コンテキストを認識した音声、ボイス、効果音を生成します。ElevenLabs Text-to-Speech API を使用することで、書籍、記事、PDF、ニュースレター、その他のあらゆるテキストを、極めてリアルな AI ナレーションで生き生きと再現できます。

## 前提条件 {#_prerequisites}

1. ElevenLabs アカウントを作成し、API キーを取得します。[ElevenLabs サインアップページ](https://elevenlabs.io/sign-up)から登録できます。API キーはログイン後、プロフィールページで確認できます。
2. プロジェクトのビルドファイルに `spring-ai-elevenlabs` 依存関係を追加します。詳細については、[依存関係の管理](../../../getting-started.md#dependency-management)セクションを参照してください。

## 自動設定 {#_auto_configuration}

Spring AI は、ElevenLabs Text-to-Speech クライアント向けの Spring Boot 自動設定（Auto-configuration）を提供します。
有効にするには、プロジェクトの Maven `pom.xml` ファイルに以下の依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-elevenlabs</artifactId>
</dependency>
```

Gradle の `build.gradle` ビルドファイルの場合は以下を追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-elevenlabs'
}
```

::: tip
ビルドファイルに Spring AI BOM を追加する方法については、[依存関係の管理](../../../getting-started.md#dependency-management)セクションを参照してください。
:::

## 音声プロパティ {#_speech_properties}

### 接続プロパティ {#_connection_properties}

プレフィックス `spring.ai.elevenlabs` は、ElevenLabs に関連する**すべての**設定（接続設定および TTS 固有設定の両方）のプロパティプレフィックスとして使用されます。これは `ElevenLabsConnectionProperties` で定義されています。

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

spring.ai.elevenlabs.base-url

</td>
<td>

ElevenLabs API のベース URL。

</td>
<td>

[api.elevenlabs.io](https://api.elevenlabs.io)

</td>
</tr>
<tr>
<td>

spring.ai.elevenlabs.api-key

</td>
<td>

ElevenLabs API キー。

</td>
<td>

-

</td>
</tr>
</tbody>
</table>

### 構成プロパティ {#_configuration_properties}

::: info
音声合成（Audio Speech）自動設定の有効化と無効化は、プレフィックス `spring.ai.model.audio.speech` を持つトップレベルプロパティによって設定されるようになりました。

有効化する場合: `spring.ai.model.audio.speech=elevenlabs`（デフォルトで有効です）

無効化する場合: `spring.ai.model.audio.speech=none`（または elevenlabs に一致しない任意の値）

この変更は、複数のモデルの設定を可能にするために行われました。
:::

プレフィックス `spring.ai.elevenlabs.tts` は、特に ElevenLabs Text-to-Speech クライアントを設定するためのプロパティプレフィックスとして使用されます。これは `ElevenLabsSpeechProperties` で定義されています。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.model.audio.speech | 音声合成モデルを有効化する | elevenlabs |
| spring.ai.elevenlabs.tts.model-id | 使用するモデルの ID。 | eleven_turbo_v2_5 |
| spring.ai.elevenlabs.tts.voice-id | 使用するボイスの ID。ボイス名ではなく**ボイス ID** です。 | 9BWtsMINqrJLrRacOk9x |
| spring.ai.elevenlabs.tts.output-format | 生成される音声の出力フォーマット。後述の [出力フォーマット](#output-formats) を参照してください。 | mp3_22050_32 |

::: info
ベース URL と API キーは、`spring.ai.elevenlabs.tts.base-url` および `spring.ai.elevenlabs.tts.api-key` を使用して TTS **固有**に設定することも可能です。ただし、異なる ElevenLabs サービスで異なる認証情報を使用する明確な理由がない限り、簡潔さのためにグローバルの `spring.ai.elevenlabs` プレフィックスを使用することをお勧めします。より具体的な `tts` プロパティは、グローバルプロパティを上書きします。
:::

::: tip
プレフィックス `spring.ai.elevenlabs.tts` で始まるすべてのプロパティは、実行時にオーバーライドできます。
:::

**利用可能な出力フォーマット**

<a id="output-formats"></a>

<table>
<tbody>
<tr>
<td>

Enum 値

</td>
<td>

説明

</td>
</tr>
<tr>
<td>

MP3_22050_32

</td>
<td>

MP3, 22.05 kHz, 32 kbps

</td>
</tr>
<tr>
<td>

MP3_44100_32

</td>
<td>

MP3, 44.1 kHz, 32 kbps

</td>
</tr>
<tr>
<td>

MP3_44100_64

</td>
<td>

MP3, 44.1 kHz, 64 kbps

</td>
</tr>
<tr>
<td>

MP3_44100_96

</td>
<td>

MP3, 44.1 kHz, 96 kbps

</td>
</tr>
<tr>
<td>

MP3_44100_128

</td>
<td>

MP3, 44.1 kHz, 128 kbps

</td>
</tr>
<tr>
<td>

MP3_44100_192

</td>
<td>

MP3, 44.1 kHz, 192 kbps

</td>
</tr>
<tr>
<td>

PCM_8000

</td>
<td>

PCM, 8 kHz

</td>
</tr>
<tr>
<td>

PCM_16000

</td>
<td>

PCM, 16 kHz

</td>
</tr>
<tr>
<td>

PCM_22050

</td>
<td>

PCM, 22.05 kHz

</td>
</tr>
<tr>
<td>

PCM_24000

</td>
<td>

PCM, 24 kHz

</td>
</tr>
<tr>
<td>

PCM_44100

</td>
<td>

PCM, 44.1 kHz

</td>
</tr>
<tr>
<td>

PCM_48000

</td>
<td>

PCM, 48 kHz

</td>
</tr>
<tr>
<td>

ULAW_8000

</td>
<td>

µ-law, 8 kHz

</td>
</tr>
<tr>
<td>

ALAW_8000

</td>
<td>

A-law, 8 kHz

</td>
</tr>
<tr>
<td>

OPUS_48000_32

</td>
<td>

Opus, 48 kHz, 32 kbps

</td>
</tr>
<tr>
<td>

OPUS_48000_64

</td>
<td>

Opus, 48 kHz, 64 kbps

</td>
</tr>
<tr>
<td>

OPUS_48000_96

</td>
<td>

Opus, 48 kHz, 96 kbps

</td>
</tr>
<tr>
<td>

OPUS_48000_128

</td>
<td>

Opus, 48 kHz, 128 kbps

</td>
</tr>
<tr>
<td>

OPUS_48000_192

</td>
<td>

Opus, 48 kHz, 192 kbps

</td>
</tr>
</tbody>
</table>

## ランタイムオプション {#speech-options}

`ElevenLabsTextToSpeechOptions` クラスは、Text-to-Speech リクエストを行う際に使用するオプションを提供します。起動時には `spring.ai.elevenlabs.tts` で指定されたオプションが使用されますが、実行時にこれらをオーバーライドできます。以下のオプションが利用可能です。

- `modelId`: 使用するモデルの ID。
- `voiceId`: 使用するボイスの ID。
- `outputFormat`: 生成される音声の出力フォーマット。
- `voiceSettings`: `stability`、`similarityBoost`、`style`、`useSpeakerBoost`、`speed` などのボイス設定を含むオブジェクト。
- `enableLogging`: ロギングの有効/無効を切り替えるブール値。
- `languageCode`: 入力テキストの言語コード（例: 英語の場合は "en"）。
- `pronunciationDictionaryLocators`: 発音辞書ロケーターのリスト。
- `seed`: 再現性を確保するための乱数生成用シード。
- `previousText`: マルチターンの会話でコンテキストとして使用する、メインテキストの前のテキスト。
- `nextText`: マルチターンの会話でコンテキストとして使用する、メインテキストの後のテキスト。
- `previousRequestIds`: 会話の前のターンからのリクエスト ID。
- `nextRequestIds`: 会話の後続ターン向けのリクエスト ID。
- `applyTextNormalization`: テキスト正規化を適用するかどうか（"auto"、"on"、"off"）。
- `applyLanguageTextNormalization`: 言語テキスト正規化を適用するかどうか。

例:

```java
ElevenLabsTextToSpeechOptions speechOptions = ElevenLabsTextToSpeechOptions.builder()
    .model("eleven_multilingual_v2")
    .voiceId("your_voice_id")
    .outputFormat(ElevenLabsApi.OutputFormat.MP3_44100_128.getValue())
    .build();

TextToSpeechPrompt speechPrompt = new TextToSpeechPrompt("Hello, this is a text-to-speech example.", speechOptions);
TextToSpeechResponse response = elevenLabsTextToSpeechModel.call(speechPrompt);
```

### ボイス設定の使用 {#_using_voice_settings}

オプションに `VoiceSettings` を指定することで、音声出力をカスタマイズできます。これにより、安定性（stability）や類似性（similarity）などのプロパティを制御できます。

```java
var voiceSettings = new ElevenLabsApi.SpeechRequest.VoiceSettings(0.75f, 0.75f, 0.0f, true);

ElevenLabsTextToSpeechOptions speechOptions = ElevenLabsTextToSpeechOptions.builder()
    .model("eleven_multilingual_v2")
    .voiceId("your_voice_id")
    .voiceSettings(voiceSettings)
    .build();

TextToSpeechPrompt speechPrompt = new TextToSpeechPrompt("This is a test with custom voice settings!", speechOptions);
TextToSpeechResponse response = elevenLabsTextToSpeechModel.call(speechPrompt);
```

## 手動設定 {#_manual_configuration}

プロジェクトの Maven `pom.xml` ファイルに `spring-ai-elevenlabs` 依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-elevenlabs</artifactId>
</dependency>
```

Gradle の `build.gradle` ビルドファイルの場合は以下を追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-elevenlabs'
}
```

::: tip
ビルドファイルに Spring AI BOM を追加する方法については、[依存関係の管理](../../../getting-started.md#dependency-management)セクションを参照してください。
:::

次に、`ElevenLabsTextToSpeechModel` を作成します。

```java
ElevenLabsApi elevenLabsApi = ElevenLabsApi.builder()
		.apiKey(System.getenv("ELEVEN_LABS_API_KEY"))
		.build();

ElevenLabsTextToSpeechModel elevenLabsTextToSpeechModel = ElevenLabsTextToSpeechModel.builder()
	.elevenLabsApi(elevenLabsApi)
	.options(ElevenLabsTextToSpeechOptions.builder()
		.model("eleven_turbo_v2_5")
		.voiceId("your_voice_id") // 例: "9BWtsMINqrJLrRacOk9x"
		.outputFormat("mp3_44100_128")
		.build())
	.build();

// 呼び出しには上記で設定されたデフォルトオプションが使用されます。
TextToSpeechPrompt speechPrompt = new TextToSpeechPrompt("Hello, this is a text-to-speech example.");
TextToSpeechResponse response = elevenLabsTextToSpeechModel.call(speechPrompt);

byte[] responseAsBytes = response.getResult().getOutput();
```

## リアルタイム音声のストリーミング {#_streaming_real_time_audio}

ElevenLabs Speech API は、チャンク転送エンコーディング（chunk transfer encoding）を使用したリアルタイム音声ストリーミングをサポートしています。これにより、音声ファイル全体が生成されるのを待たずに、音声の再生を開始できます。

```java
ElevenLabsApi elevenLabsApi = ElevenLabsApi.builder()
		.apiKey(System.getenv("ELEVEN_LABS_API_KEY"))
		.build();

ElevenLabsTextToSpeechModel elevenLabsTextToSpeechModel = ElevenLabsTextToSpeechModel.builder()
	.elevenLabsApi(elevenLabsApi)
	.build();

ElevenLabsTextToSpeechOptions streamingOptions = ElevenLabsTextToSpeechOptions.builder()
    .model("eleven_turbo_v2_5")
    .voiceId("your_voice_id")
    .outputFormat("mp3_44100_128")
    .build();

TextToSpeechPrompt speechPrompt = new TextToSpeechPrompt("Today is a wonderful day to build something people love!", streamingOptions);

Flux<TextToSpeechResponse> responseStream = elevenLabsTextToSpeechModel.stream(speechPrompt);

// ストリームを処理します（例: 音声チャンクを再生）
responseStream.subscribe(speechResponse -> {
    byte[] audioChunk = speechResponse.getResult().getOutput();
    // audioChunk を再生
});

```

## Voices API {#_voices_api}

ElevenLabs Voices API を使用すると、利用可能なボイス、その設定、およびデフォルトのボイス設定に関する情報を取得できます。この API を使用して、音声リクエストで使用する `voiceId` を確認できます。

Voices API を使用するには、`ElevenLabsVoicesApi` のインスタンスを作成する必要があります。

```java
ElevenLabsVoicesApi voicesApi = ElevenLabsVoicesApi.builder()
        .apiKey(System.getenv("ELEVEN_LABS_API_KEY"))
        .build();
```

その後、以下のメソッドを使用できます。

- `getVoices()`: 利用可能なすべてのボイスのリストを取得します。
- `getDefaultVoiceSettings()`: ボイスのデフォルト設定を取得します。
- `getVoiceSettings(String voiceId)`: 特定のボイスの設定を返します。
- `getVoice(String voiceId)`: 特定のボイスに関するメタデータを返します。

例:

```java
// すべてのボイスを取得
ResponseEntity<ElevenLabsVoicesApi.Voices> voicesResponse = voicesApi.getVoices();
List<ElevenLabsVoicesApi.Voice> voices = voicesResponse.getBody().voices();

// デフォルトのボイス設定を取得
ResponseEntity<ElevenLabsVoicesApi.VoiceSettings> defaultSettingsResponse = voicesApi.getDefaultVoiceSettings();
ElevenLabsVoicesApi.VoiceSettings defaultSettings = defaultSettingsResponse.getBody();

// 特定のボイスの設定を取得
ResponseEntity<ElevenLabsVoicesApi.VoiceSettings> voiceSettingsResponse = voicesApi.getVoiceSettings(voiceId);
ElevenLabsVoicesApi.VoiceSettings voiceSettings = voiceSettingsResponse.getBody();

// 特定のボイスの詳細情報を取得
ResponseEntity<ElevenLabsVoicesApi.Voice> voiceDetailsResponse = voicesApi.getVoice(voiceId);
ElevenLabsVoicesApi.Voice voiceDetails = voiceDetailsResponse.getBody();
```

## サンプルコード {#_example_code}

- [ElevenLabsTextToSpeechModelIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-elevenlabs/src/test/java/org/springframework/ai/elevenlabs/ElevenLabsTextToSpeechModelIT.java) テストは、ライブラリを使用するための一般的な例を提供しています。
- [ElevenLabsApiIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-elevenlabs/src/test/java/org/springframework/ai/elevenlabs/api/ElevenLabsApiIT.java) テストは、低レベルの `ElevenLabsApi` を使用する例を提供しています。