# Qxotic jinfer Text-to-Speech (TTS)

## はじめに {#_introduction}

[jinfer](https://qxotic.ai/jinfer) は、[Qxotic AI](https://qxotic.ai) プロジェクトによる純粋な JVM 推論エンジンです。
`JinferSpeechModel` は Spring AI の `TextToSpeechModel` および `StreamingTextToSpeechModel` インターフェースを実装しています。
API キーや外部サービスを使用せず、アプリケーションの JVM 内で GGUF モデルからローカルに音声を合成します。

::: info
jinfer Spring AI 統合は Qxotic AI プロジェクトによってメンテナンスされている外部モジュールであり、Spring AI リポジトリの一部ではありません。
そのアーティファクトは、`com.qxotic` グループの下で Maven Central に公開されています。
:::

## 前提条件 {#_prerequisites}

- [jinfer チャットモデル](../../chat/jinfer-chat.md#_prerequisites) と同じ Java 25、JVM フラグ、および Spring Boot の要件。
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

  発音辞書である `lexicon`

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

  音声ファイルである `voice`。また、`PATH` 上に `espeak-ng` が必要です。

  </td>
  </tr>
  </tbody>
  </table>

## 自動設定 {#_auto_configuration}

jinfer Spring Boot スターターと音声モデルファミリーを追加します。
[jinfer チャットモデル](../../chat/jinfer-chat.md#_auto_configuration) のドキュメントに示されているように、両方の BOM をインポートします。

```xml
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jinfer-spring-ai-spring-boot-starter</artifactId>
</dependency>
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jinfer-inflect2</artifactId>
</dependency>
```

または、Gradle の場合:

```groovy
dependencies {
    implementation 'com.qxotic:jinfer-spring-ai-spring-boot-starter'
    implementation 'com.qxotic:jinfer-inflect2'
}
```

## 音声プロパティ {#_speech_properties}

`spring.ai.jinfer.speech.model` が設定されると、`JinferSpeechModel` の Bean が作成されます。
`spring.ai.model.audio.speech` 選択プロパティは使用しません。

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

音声モデルのローカル GGUF パスまたは[モデル参照](../../chat/jinfer-chat.md#_model_references)。これを設定すると Bean が作成されます。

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

パスまたはモデル参照として指定される、モデルの補助ファイル: Inflect の場合は `lexicon`、Kokoro の場合は `voice`。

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

再生速度の倍率。未設定の場合は、モデル自身のペースが使用されます。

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

合成が開始される前に、この文字数を超える入力テキストを拒否します。合成コストは入力の長さに応じて増加するため、制限がないと 1 つのリクエストで CPU が占有される可能性があります。`0` を指定すると、OpenAI の 4096 文字の制限が適用されます。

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
        model: remixerdec/Inflect-Nano-v2-GGUF:Q8_0
        companions:
          lexicon: remixerdec/Inflect-Nano-v2-GGUF/lexicon.bin
```

## ランタイムオプション {#speech-options}

リクエストには移植性のある `TextToSpeechOptions` を使用します。
これらのオプションのうち、`JinferSpeechModel` がサポートしているのは `speed` のみです。

`voice`、`model`、および `format` オプションは、暗黙的に無視されるのではなく、`UnsupportedOperationException` で拒否されます。

- 音声（ボイス）は読み込まれたモデルによって固定されます。別の音声を使用するには、別のモデルまたは音声コンパニオンを読み込んでください。
- 各インスタンスは、読み込まれた GGUF ファイルにバインドされます。
- 出力フォーマットは固定されています: `call` は WAV を返し、`stream` は生の PCM16 を返します。

```java
TextToSpeechResponse response = textToSpeechModel.call(new TextToSpeechPrompt(
    "Hello from local Java inference.",
    TextToSpeechOptions.builder().speed(1.1).build()));
```

## 出力フォーマット {#_output_format}

- `call` は完全な WAV ファイルを返します。
- `stream` は、ヘッダーのないリトルエンディアン PCM16 オーディオのチャンクを連続して発行します。チャンクは順番に発行され、無音を含む場合があり、必ずしも文の区切りと一致するとは限りません。サブスクリプションをキャンセルすると合成が停止します。

すべてのレスポンスには、`JinferSpeechModel.SAMPLE_RATE` (Hz) および `JinferSpeechModel.CHANNELS` キーの下に、再生パラメーターが整数のメタデータとして含まれます。

```java
byte[] wav = textToSpeechModel.call("Hello from local Java inference.");
Files.write(Path.of("hello.wav"), wav);

textToSpeechModel.stream(new TextToSpeechPrompt("Hello again."))
    .doOnNext(response -> System.out.printf("%d PCM bytes at %s Hz%n",
        response.getResult().getOutput().length,
        response.getMetadata().get(JinferSpeechModel.SAMPLE_RATE)))
    .blockLast();
```

WebFlux アプリケーションでは、ハンドラーから `Flux` を返します。
上記のスタンドアロンの例のように命令型の境界でのみブロックし、イベントループスレッドでは決してブロックしないでください。

`JinferSpeechModel` はスレッドセーフです。同時リクエストは独立した合成状態を使用し、並行して実行できます。

## 手動設定 {#_manual_configuration}

`com.qxotic:jinfer-spring-ai` と音声モデルファミリーに依存関係を設定し、モデルを構築します。

```java
try (var speech = JinferSpeechModel.builder()
        .model("remixerdec/Inflect-Nano-v2-GGUF:Q8_0")
        .companion("lexicon", "remixerdec/Inflect-Nano-v2-GGUF/lexicon.bin")
        .build()) {

    Files.write(Path.of("hello.wav"), speech.call("Hello from local Java inference."));
}
```

Kokoro も同様に音声をコンパニオンとして受け取ります:

```java
try (var speech = JinferSpeechModel.builder()
        .model("simonfxr/kokoro.cpp-GGUF:Q8_0")
        .companion("voice", "simonfxr/kokoro.cpp-GGUF/voices/kokoro-voice-af_heart.gguf")
        .build()) {

    Files.write(Path.of("kokoro.wav"), speech.call("Hello from Kokoro."));
}
```

`close()` は実行中の合成が完了するまでブロックし、その後モデルの重みを解放します。