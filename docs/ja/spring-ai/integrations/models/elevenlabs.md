# ElevenLabs Text-to-Speech (TTS)

## はじめに {#_introduction}

ElevenLabsは、ディープラーニングを活用した自然な音声合成ソフトウェアを提供しています。
同社のAIオーディオモデルは、32言語にわたり、リアルで汎用性が高く、コンテキストを考慮した音声、声、および効果音を生成します。
ElevenLabs Text-to-Speech APIを使用すると、書籍、記事、PDF、ニュースレター、その他あらゆるテキストを、極めてリアルなAIナレーションで生き生きと表現できます。

## 前提条件 {#_prerequisites}

1. ElevenLabsアカウントを作成し、APIキーを取得します。
   [ElevenLabsのサインアップページ](https://elevenlabs.io/sign-up)から登録できます。
   ログイン後、プロフィールページでAPIキーを確認できます。
2. プロジェクトのビルドファイルに `spring-ai-elevenlabs` 依存関係を追加します。
   詳細については、[依存関係の管理](../../get-started/project-setup.md#dependency-management)セクションを参照してください。

## 自動構成 {#_auto_configuration}

Spring AIは、ElevenLabs Text-to-Speech Client用のSpring Boot自動構成（Auto-configuration）を提供します。
これを有効にするには、プロジェクトのMaven `pom.xml` ファイルに以下の依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-elevenlabs</artifactId>
</dependency>
```

または、Gradleの `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-elevenlabs'
}
```

::: tip
ビルドファイルにSpring AI BOMを追加するには、[依存関係の管理](../../get-started/project-setup.md#dependency-management)セクションを参照してください。
:::

## 音声プロパティ {#_speech_properties}

### 接続プロパティ {#_connection_properties}

プレフィックス `spring.ai.elevenlabs` は、接続設定とTTS固有の設定の両方を含む、**すべて**のElevenLabs関連の構成のプロパティプレフィックスとして使用されます。
これは `ElevenLabsConnectionProperties` で定義されています。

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

ElevenLabs APIのベースURL。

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

ElevenLabsのAPIキー。

</td>
<td>

-

</td>
</tr>
</tbody>
</table>

### 構成プロパティ {#_configuration_properties}

::: info
音声合成の自動構成の有効化および無効化は、プレフィックス `spring.ai.model.audio.speech` を持つ最上位のプロパティを通じて構成されるようになりました。

有効にする場合: `spring.ai.model.audio.speech=elevenlabs`（デフォルトで有効）

無効にする場合: `spring.ai.model.audio.speech=none`（または elevenlabs に一致しない任意の値）

この変更は、複数のモデルの構成を可能にするために行われました。
:::

プレフィックス `spring.ai.elevenlabs.tts` は、特にElevenLabs Text-to-Speechクライアントを構成するためのプロパティプレフィックスとして使用されます。
これは `ElevenLabsSpeechProperties` で定義されています。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.model.audio.speech | 音声合成モデルを有効化 | elevenlabs |
| spring.ai.elevenlabs.tts.model-id | 使用するモデルのID。 | - |
| spring.ai.elevenlabs.tts.voice-id | 必須: 使用する音声のID。これは音声の名前ではなく**音声ID (voice ID)** です。 | - |
| spring.ai.elevenlabs.tts.output-format | 生成されるオーディオの出力形式。以下の[出力形式](#output-formats)を参照してください。 | - |

::: info
ベースURLとAPIキーはすべてのElevenLabsモデルで共有され、`spring.ai.elevenlabs.base-url` および `spring.ai.elevenlabs.api-key` で設定されます。
ただし、異なるElevenLabsサービスに対して異なる認証情報を使用する特定の理由がない限り、シンプルにするためにグローバルな `spring.ai.elevenlabs` プレフィックスを使用することが一般的に推奨されます。
より具体的な `tts` プロパティは、グローバルなプロパティを上書きします。
:::

::: tip
`spring.ai.elevenlabs.tts` で始まるすべてのプロパティは、実行時に上書きできます。
:::

**利用可能な出力形式**

<a id="output-formats"></a>

<table>
<tbody>
<tr>
<td>

列挙型の値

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

## 実行時オプション {#speech-options}

`ElevenLabsTextToSpeechOptions` クラスは、Text-to-Speechリクエストを行う際に使用するオプションを提供します。
起動時には `spring.ai.elevenlabs.tts` で指定されたオプションが使用されますが、これらは実行時に上書きできます。
以下のオプションが利用可能です:

- `modelId`: 使用するモデルのID。
- `voiceId`: 使用する音声のID。
- `outputFormat`: 生成されるオーディオの出力形式。
- `voiceSettings`: `stability`、`similarityBoost`、`style`、`useSpeakerBoost`、`speed` などの音声設定を含むオブジェクト。
- `enableLogging`: ロギングを有効または無効にするブール値。
- `languageCode`: 入力テキストの言語コード（例: 英語の場合は "en"）。
- `pronunciationDictionaryLocators`: 発音辞書ロケーターのリスト。
- `seed`: 再現性を確保するための乱数生成用シード値。
- `previousText`: メインテキストの前のテキスト（マルチターンの会話における文脈用）。
- `nextText`: メインテキストの後のテキスト（マルチターンの会話における文脈用）。
- `previousRequestIds`: 会話の前のターンからのリクエストID。
- `nextRequestIds`: 会話の以降のターンのリクエストID。
- `applyTextNormalization`: テキスト正規化の適用（"auto"、"on"、または "off"）。
- `applyLanguageTextNormalization`: 言語テキスト正規化の適用。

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

### 音声設定の使用 {#_using_voice_settings}

オプションで `VoiceSettings` を提供することで、音声出力をカスタマイズできます。
これにより、安定性（stability）や類似性（similarity）などのプロパティを制御できます。

```java
// stability, similarity boost, style, speaker boost, speed
var voiceSettings = new ElevenLabsApi.SpeechRequest.VoiceSettings(0.75, 0.75, 0.0, true, 1.0);

ElevenLabsTextToSpeechOptions speechOptions = ElevenLabsTextToSpeechOptions.builder()
    .model("eleven_multilingual_v2")
    .voiceId("your_voice_id")
    .voiceSettings(voiceSettings)
    .build();

TextToSpeechPrompt speechPrompt = new TextToSpeechPrompt("This is a test with custom voice settings!", speechOptions);
TextToSpeechResponse response = elevenLabsTextToSpeechModel.call(speechPrompt);
```

## 手動構成 {#_manual_configuration}

プロジェクトのMaven `pom.xml` ファイルに `spring-ai-elevenlabs` 依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-elevenlabs</artifactId>
</dependency>
```

または、Gradleの `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-elevenlabs'
}
```

::: tip
ビルドファイルにSpring AI BOMを追加するには、[依存関係の管理](../../get-started/project-setup.md#dependency-management)セクションを参照してください。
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

// この呼び出しでは、上記で構成されたデフォルトオプションが使用されます。
TextToSpeechPrompt speechPrompt = new TextToSpeechPrompt("Hello, this is a text-to-speech example.");
TextToSpeechResponse response = elevenLabsTextToSpeechModel.call(speechPrompt);

byte[] responseAsBytes = response.getResult().getOutput();
```

## リアルタイムオーディオのストリーミング {#_streaming_real_time_audio}

ElevenLabs Speech APIは、チャンク転送エンコーディング（chunk transfer encoding）を使用したリアルタイムオーディオストリーミングをサポートしています。
これにより、オーディオファイル全体が生成される前に音声の再生を開始できます。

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

// ストリームを処理します（例: オーディオチャンクを再生）
responseStream.subscribe(speechResponse -> {
    byte[] audioChunk = speechResponse.getResult().getOutput();
    // audioChunkを再生
});

```

## Voices API {#_voices_api}

ElevenLabs Voices APIを使用すると、利用可能な音声、その設定、およびデフォルトの音声設定に関する情報を取得できます。
このAPIを使用して、音声リクエストで使用する `voiceId` を検索できます。

Voices APIを使用するには、`ElevenLabsVoicesApi` のインスタンスを作成する必要があります。

```java
ElevenLabsVoicesApi voicesApi = ElevenLabsVoicesApi.builder()
        .apiKey(System.getenv("ELEVEN_LABS_API_KEY"))
        .build();
```

その後、以下のメソッドを使用できます:

- `getVoices()`: 利用可能なすべての音声のリストを取得します。
- `getDefaultVoiceSettings()`: 音声のデフォルト設定を取得します。
- `getVoiceSettings(String voiceId)`: 特定の音声の設定を返します。
- `getVoice(String voiceId)`: 特定の音声に関するメタデータを返します。

例:

```java
// すべての音声を取得
ResponseEntity<ElevenLabsVoicesApi.Voices> voicesResponse = voicesApi.getVoices();
List<ElevenLabsVoicesApi.Voice> voices = voicesResponse.getBody().voices();

// デフォルトの音声設定を取得
ResponseEntity<ElevenLabsVoicesApi.VoiceSettings> defaultSettingsResponse = voicesApi.getDefaultVoiceSettings();
ElevenLabsVoicesApi.VoiceSettings defaultSettings = defaultSettingsResponse.getBody();

// 特定の音声の設定を取得
ResponseEntity<ElevenLabsVoicesApi.VoiceSettings> voiceSettingsResponse = voicesApi.getVoiceSettings(voiceId);
ElevenLabsVoicesApi.VoiceSettings voiceSettings = voiceSettingsResponse.getBody();

// 特定の音声の詳細を取得
ResponseEntity<ElevenLabsVoicesApi.Voice> voiceDetailsResponse = voicesApi.getVoice(voiceId);
ElevenLabsVoicesApi.Voice voiceDetails = voiceDetailsResponse.getBody();
```

## サンプルコード {#_example_code}

- [ElevenLabsTextToSpeechModelIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-elevenlabs/src/test/java/org/springframework/ai/elevenlabs/ElevenLabsTextToSpeechModelIT.java) テストでは、ライブラリの使用方法に関する一般的な例が提供されています。
- [ElevenLabsApiIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-elevenlabs/src/test/java/org/springframework/ai/elevenlabs/api/ElevenLabsApiIT.java) テストでは、低レベルの `ElevenLabsApi` を使用する例が提供されています。