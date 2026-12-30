# Quixotic AI 文字起こし

[jinfer](https://github.com/qxoticai/qxotic/tree/main/jinfer) は、[Quixotic AI](https://qxotic.ai) プロジェクトによる純粋な JVM（pure-JVM）推論エンジンです。
`JinferTranscriptionModel` は Spring AI の `TranscriptionModel` を実装しています。
API キーや外部サービスを必要とせず、アプリケーションの JVM 内で GGUF モデルからローカルに音声を文字起こしします。
CPU 上でも、リアルタイムより高速に文字起こしを行います。

::: info
jinfer Spring AI 統合は Quixotic AI プロジェクトによってメンテナンスされている外部モジュールであり、Spring AI リポジトリの一部ではありません。
そのアーティファクトは、`com.qxotic` グループのもとで Maven Central に公開されています。
:::

## 前提条件 {#_prerequisites}

- [Quixotic AI Chat](./chat.md#_prerequisites) と同様の Java 25、JVM フラグ、および Spring Boot の要件。
- クラスパス上の文字起こしモデルファミリ。
  [NVIDIA Parakeet](https://huggingface.co/nvidia/parakeet-tdt-0.6b-v3) モデルは `jinfer-parakeet` によって提供されます。

サポートされているチェックポイントは、多言語対応で言語オプションを必要としない `parakeet-tdt-0.6b-v3` と、英語専用の `parakeet-tdt-0.6b-v2`、`parakeet-tdt-1.1b`、`parakeet-tdt_ctc-1.1b`、`parakeet-tdt_ctc-110m` です。
それらの GGUF ファイルは [mudler/parakeet-cpp-gguf](https://huggingface.co/mudler/parakeet-cpp-gguf) リポジトリにあり、`Q4_K`、`Q5_K`、`Q6_K`、`Q8_0`、および `F16` が用意されています。
そのリポジトリには複数のチェックポイントが含まれているため、`mudler/parakeet-cpp-gguf/tdt-0.6b-v3-q8_0.gguf` のようにファイル名で参照してください。

## 自動構成 {#_auto_configuration}

jinfer Spring Boot スターターと Parakeet モデルファミリを追加します。
[Quixotic AI Chat](./chat.md#_auto_configuration) に示されているように、両方の BOM をインポートしてください。

::: code-group

```xml [Maven]
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jinfer-spring-ai-spring-boot-starter</artifactId>
</dependency>
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jinfer-parakeet</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'com.qxotic:jinfer-spring-ai-spring-boot-starter'
    implementation 'com.qxotic:jinfer-parakeet'
}
```

:::

### 文字起こしプロパティ {#_transcription_properties}

`JinferTranscriptionModel` Bean は、`spring.ai.jinfer.transcription.model` が設定されている場合に作成されます。
`spring.ai.model.audio.transcription` が他のプロバイダーまたは `none` を選択している場合は作成されません。
Spring AI の他の文字起こしプロバイダーもデフォルトで有効になっているため、jinfer のみを使用するには `spring.ai.model.audio.transcription=jinfer` を設定してください。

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

spring.ai.jinfer.transcription.model

</td>
<td>

文字起こしモデルのローカル GGUF パスまたは[モデル参照](./chat.md#_model_references)。設定すると Bean が作成されます。

</td>
<td>

-

</td>
</tr>
</tbody>
</table>

```yaml
spring:
  ai:
    jinfer:
      transcription:
        model: mudler/parakeet-cpp-gguf/tdt-0.6b-v3-q8_0.gguf
```

## ランタイムオプション {#transcription-options}

`JinferTranscriptionModel` には調整可能なオプションがありません。
各インスタンスはロードした GGUF ファイルにバインドされているため、リクエストごとの `model` オプションは `UnsupportedOperationException` で拒否されます。

## 音声入力 {#_audio_input}

モデルに渡された `Resource` は、ローカルで 16 kHz モノラル音声にデコードされます。
jinfer は、`PATH` 上に `ffmpeg` が存在する場合はそれを使用してデコードを行い、MP3、M4A、OGG、およびその他ほとんどの形式を読み込みます。
`ffmpeg` がない場合、JVM は `javax.sound` を使用しますが、これは WAV、AIFF、AU のみを読み込み、その他の形式は拒否されます。
常に特定のデコーダーを使用するには、`-Djinfer.audioDecoder=ffmpeg` または `-Djinfer.audioDecoder=javasound` を設定してください。
音声はデフォルトで 60 分に制限されています。
この制限は `-Djinfer.codecs.maxAudioMinutes` で 1 から 559 の間で変更できます。

```java
String text = transcriptionModel.transcribe(new FileSystemResource("speech.wav"));
```

## 単語のタイミングと信頼度 {#_word_timings_and_confidences}

移植性のある `call` メソッドはテキストのみを返します。
`JinferTranscriptionModel` は、型付きの `transcribe(Path)` および `transcribe(byte[])` メソッドに加えて、jinfer 独自の `com.qxotic.jinfer.media.Media.Audio` 型（16 kHz モノラル）にデコード済みの音声向けに `transcribe(Media.Audio)` も提供しています。
これらは jinfer の完全な `Transcription` を返します。これにはトークンごとのタイムスパンと信頼度が含まれており、`words()` を使用してトークンを単語にグループ化できます。

```java
Transcription transcription = jinferTranscriptionModel.transcribe(Path.of("speech.wav"));
System.out.println(transcription.text());
```

## 可観測性 {#_observability}

`JinferTranscriptionModel` は、`jinfer` プロバイダー名を使用して Spring AI の標準的な文字起こしモデルの Observation（観測データ）を記録します。
自動構成では、アプリケーションの `ObservationRegistry` とオプションの `TranscriptionModelObservationConvention` Bean が使用されます。
[文字起こしモデルの可観測性](../../../observability/index.md#_transcription_model)を参照してください。

## 並行性とリソース {#_concurrency_and_resources}

`JinferTranscriptionModel` はスレッドセーフです。
並行リクエストは独立した状態を使用し、並行して実行できます。

`close()` は処理中の文字起こしが完了するまでブロックし、その後モデルの重みを解放します。

## 手動構成 {#_manual_configuration}

`com.qxotic:jinfer-spring-ai` と `com.qxotic:jinfer-parakeet` に依存関係を設定し、モデルを構築します。

```java
try (var transcriber = JinferTranscriptionModel.builder()
        .model("mudler/parakeet-cpp-gguf/tdt-0.6b-v3-q8_0.gguf")   // または .modelPath(Path.of("parakeet.gguf"))
        .build()) {

    System.out.println(transcriber.transcribe(new FileSystemResource("speech.wav")));
}
```

## 関連ページ {#_related_pages}

- [Quixotic AI Chat](./chat.md)
- [Quixotic AI Text-to-Speech](./speech.md)
- [Transcription API](../../../models/audio/transcription.md)