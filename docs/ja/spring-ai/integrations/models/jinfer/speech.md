# Quixotic AI Text-to-Speech (TTS)

[jinfer](https://github.com/qxoticai/qxotic/tree/main/jinfer) は、[Quixotic AI](https://qxotic.ai) プロジェクトによるピュア JVM 推論エンジンです。
`JinferSpeechModel` は Spring AI の `TextToSpeechModel` および `StreamingTextToSpeechModel` インターフェースを実装しています。
API キーや外部サービスを使用せず、アプリケーションの JVM 内で GGUF モデルからローカルに音声を合成します。

::: info
jinfer Spring AI 統合は Quixotic AI プロジェクトによってメンテナンスされている外部モジュールであり、Spring AI リポジトリの一部ではありません。
そのアーティファクトは `com.qxotic` グループの下で Maven Central に公開されています。
:::

## 前提条件 {#_prerequisites}

- [Quixotic AI Chat](./chat.md#_prerequisites) と同じ Java 25、JVM フラグ、および Spring Boot の要件。
- クラスパス上の音声モデルファミリー:

  <table>
  <tbody>
  <tr>
  <td>

  モデル

  </td>
  <td>

  アーティファクト

  </td>
  <td>

  コンパニオン

  </td>
  </tr>
  <tr>
  <td>

  [Inflect](https://huggingface.co/remixerdec/Inflect-Nano-v2-GGUF) (Nano, Micro)

  </td>
  <td>

  `jinfer-inflect2`

  </td>
  <td>

  `lexicon` (推奨): リポジトリの `lexicon.bin` 発音辞書。これが指定されていない場合、jinfer は GGUF ファイルの隣またはクラスパス上の `lexicon.bin` を使用するか、`PATH` 上の `espeak-ng` を使用します。

  </td>
  </tr>
  <tr>
  <td>

  [Kokoro](https://huggingface.co/simonfxr/kokoro.cpp-GGUF)

  </td>
  <td>

  `jinfer-kokoro`

  </td>
  <td>

  `voice`、音声ファイル。また、`PATH` 上に `espeak-ng` が必要です。

  </td>
  </tr>
  </tbody>
  </table>

## 自動構成 {#_auto_configuration}

jinfer Spring Boot スターターと音声モデルファミリーを追加します。
[Quixotic AI Chat](./chat.md#_auto_configuration) で示されているように、両方の BOM をインポートしてください。

::: code-group

```xml [Maven]
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jinfer-spring-ai-spring-boot-starter</artifactId>
</dependency>
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jinfer-inflect2</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'com.qxotic:jinfer-spring-ai-spring-boot-starter'
    implementation 'com.qxotic:jinfer-inflect2'
}
```

:::

### Speech プロパティ {#_speech_properties}

`spring.ai.jinfer.speech.model` が設定されている場合、`JinferSpeechModel` Bean が作成されます。
`spring.ai.model.audio.speech` が別のプロバイダーまたは `none` を選択している場合は作成されません。
Spring AI の他の音声プロバイダーもデフォルトで有効になっているため、jinfer のみを使用するには `spring.ai.model.audio.speech=jinfer` を設定してください。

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

デフォルト

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.speech.model

</td>
<td>

ローカルの GGUF パス、または音声モデルの[モデル参照](./chat.md#_model_references)。これを設定すると Bean が作成されます。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.speech.companions.&lt;capability&gt;

</td>
<td>

パスまたはモデル参照として指定された、モデル用の補助ファイル: Inflect の場合は `lexicon`、Kokoro の場合は `voice`。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.speech.speed

</td>
<td>

速度が設定されていないリクエストの発話速度。`0.5` から `2.0` の範囲で指定し、`1.0` がモデルの自然な速度です。未設定の場合はモデル自体の速度が使用されます。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.speech.max-input-chars

</td>
<td>

合成を開始する前に、この UTF-16 コード単位数（`String.length()`）を超える入力テキストを `IllegalArgumentException` で拒否します。合成コストは入力の長さに応じて増加するため、制限を設けないと 1 つのリクエストで CPU が専有される可能性があります。`0` を指定すると OpenAI の 4096 文字制限が適用されます。

</td>
<td>

`0`

</td>
</tr>
</tbody>
</table>

```yaml
spring:
  ai:
    jinfer:
      speech:
        model: remixerdec/Inflect-Nano-v2-GGUF/inflect_nano_v2_q8_0.gguf
        companions:
          lexicon: remixerdec/Inflect-Nano-v2-GGUF/lexicon.bin
```

## ランタイムオプション {#speech-options}

リクエストにはポータブルな `TextToSpeechOptions` を使用します。
これらのオプションのうち、`JinferSpeechModel` は `0.5` から `2.0` の `speed` のみをサポートします。
その範囲外の値が指定された場合、クランプ（範囲内に丸め）されるのではなく、`IllegalArgumentException` でリクエストが失敗します。

`voice`、`model`、および `format` オプションは、黙って無視されるのではなく、`UnsupportedOperationException` で拒否されます。

- 音声（voice）はロードされたモデルによって固定されます。
  別の音声を使用するには、別のモデルまたは音声コンパニオンをロードしてください。
- 各インスタンスは、ロードされた GGUF ファイルにバインドされます。
- 出力フォーマットは固定されています: `call` は WAV を返し、`stream` は raw PCM16 を返します。

```java
TextToSpeechResponse response = textToSpeechModel.call(new TextToSpeechPrompt(
    "Hello from local Java inference.",
    TextToSpeechOptions.builder().speed(1.1).build()));
```

## 出力フォーマット {#_output_format}

- `call` は完全な WAV ファイルを返します。
- `stream` はヘッダーのないリトルエンディアン PCM16 オーディオの連続チャンクを出力します。
  チャンクは順番に出力され、無音を含む場合があり、文の区切りと必ずしも一致するとは限りません。
  サブスクリプションをキャンセルすると合成が停止します。

すべてのレスポンスには、再生パラメーターが `JinferSpeechModel.SAMPLE_RATE` (Hz) および `JinferSpeechModel.CHANNELS` キー配下の整数メタデータとして保持されます。

```java
byte[] wav = textToSpeechModel.call("Hello from local Java inference.");
Files.write(Path.of("hello.wav"), wav);

textToSpeechModel.stream(new TextToSpeechPrompt("Hello again."))
    .doOnNext(response -> System.out.printf("%d PCM bytes at %s Hz%n",
        response.getResult().getOutput().length,
        response.getMetadata().get(JinferSpeechModel.SAMPLE_RATE)))
    .blockLast();
```

WebFlux アプリケーションでは、ハンドラーから `Flux` を返してください。
上記のスタンドアロンの例のような命令型の境界でのみブロックし、イベントループスレッド上では絶対にブロックしないでください。

## 可観測性 {#_observability}

`JinferSpeechModel` は、`jinfer` プロバイダー名を使用して、Spring AI の標準的なテキスト読み上げ（text-to-speech）モデルのメトリクス/トレース（observation）を記録します。
自動構成では、アプリケーションの `ObservationRegistry` とオプションの `TextToSpeechModelObservationConvention` Bean が使用されます。
詳細については、[Text-to-Speech Model の可観測性](../../../observability/index.md#_text_to_speech_model)を参照してください。

## 並行性とリソース {#_concurrency_and_resources}

`JinferSpeechModel` はスレッドセーフです。
並行リクエストは独立した合成状態を使用し、並列に実行できます。

`close()` は処理中の合成が完了するまでブロックし、その後モデルの重みを解放します。

## 手動構成 {#_manual_configuration}

`com.qxotic:jinfer-spring-ai` と音声モデルファミリーへの依存関係を追加し、モデルをビルドします:

```java
try (var speech = JinferSpeechModel.builder()
        .model("remixerdec/Inflect-Nano-v2-GGUF/inflect_nano_v2_q8_0.gguf")
        .companion("lexicon", "remixerdec/Inflect-Nano-v2-GGUF/lexicon.bin")
        .build()) {

    Files.write(Path.of("hello.wav"), speech.call("Hello from local Java inference."));
}
```

Kokoro でも同様に、音声をコンパニオンとして指定します:

```java
try (var speech = JinferSpeechModel.builder()
        .model("simonfxr/kokoro.cpp-GGUF:Q8_0")
        .companion("voice", "simonfxr/kokoro.cpp-GGUF/voices/kokoro-voice-af_heart.gguf")
        .build()) {

    Files.write(Path.of("kokoro.wav"), speech.call("Hello from Kokoro."));
}
```

## 関連ページ {#_related_pages}

- [Quixotic AI Chat](./chat.md)
- [Quixotic AI Transcriptions](./transcription.md)
- [Text-To-Speech (TTS) API](../../../models/audio/speech.md)