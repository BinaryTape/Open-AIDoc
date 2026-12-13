# Qxotic jinfer 音声文字起こし (Transcriptions)

[jinfer](https://qxotic.ai/jinfer) は、[Qxotic AI](https://qxotic.ai) プロジェクトによる Pure-JVM 推論エンジンです。
`JinferTranscriptionModel` は、Spring AI の `TranscriptionModel` を実装しています。
API キーや外部サービスを必要とせず、アプリケーションの JVM 内にある GGUF モデルからローカルで音声を文字起こしします。
CPU 上で、リアルタイムよりも高速に文字起こしを行います。

::: info
jinfer Spring AI 統合は、Qxotic AI プロジェクトによって保守されている外部モジュールであり、Spring AI リポジトリの一部ではありません。
そのアーティファクトは、`com.qxotic` グループの下で Maven Central に公開されています。
:::

## 前提条件 {#_prerequisites}

- [jinfer チャットモデル](../../chat/jinfer-chat.md#_prerequisites) と同様の Java 25、JVM フラグ、および Spring Boot の要件。
- クラスパス上に文字起こしモデルファミリーが必要です。[NVIDIA Parakeet](https://huggingface.co/nvidia/parakeet-tdt-0.6b-v3) モデルは `jinfer-parakeet` によって提供されます。

## 自動設定 {#_auto_configuration}

jinfer Spring Boot スターターと Parakeet モデルファミリーを追加します。
[jinfer チャットモデル](../../chat/jinfer-chat.md#_auto_configuration) のドキュメントに記載されているように、両方の BOM をインポートしてください。

```xml
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jinfer-spring-ai-spring-boot-starter</artifactId>
</dependency>
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jinfer-parakeet</artifactId>
</dependency>
```

または Gradle の場合:

```groovy
dependencies {
    implementation 'com.qxotic:jinfer-spring-ai-spring-boot-starter'
    implementation 'com.qxotic:jinfer-parakeet'
}
```

### 文字起こしのプロパティ {#_transcription_properties}

`spring.ai.jinfer.transcription.model` が設定されている場合、`JinferTranscriptionModel` Bean が作成されます。
これは `spring.ai.model.audio.transcription` 選択プロパティを使用しません。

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

文字起こしモデル用のローカル GGUF パス、または [モデル参照](../../chat/jinfer-chat.md#_model_references)。これを設定すると Bean が作成されます。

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

`JinferTranscriptionModel` には調整可能なオプションはありません。
各インスタンスはロードした GGUF ファイルにバインドされているため、リクエストごとの `model` オプションは `UnsupportedOperationException` で拒否されます。

## 音声入力 {#_audio_input}

モデルに渡された `Resource` は、ローカルで 16 kHz モノラル音声にデコードされます。
JVM 上でのデコードには `javax.sound` が使用され、WAV、AIFF、AU を処理できます。
MP3、M4A、OGG などのその他の形式は、自動的に `ffmpeg` にフォールバックします（`ffmpeg` が `PATH` 上に存在する必要があります）。
常にどちらか一方のデコーダーを使用するには、`-Djinfer.audioDecoder=ffmpeg` または `-Djinfer.audioDecoder=javasound` を設定します。
音声はデフォルトで 60 分に制限されています。上限を引き上げるには `-Djinfer.codecs.maxAudioMinutes` を設定してください。

```java
String text = transcriptionModel.transcribe(new FileSystemResource("speech.wav"));
```

## 単語のタイミングと信頼度 {#_word_timings_and_confidences}

ポータブルな `call` メソッドはテキストのみを返します。
`JinferTranscriptionModel` では、型付けされた `transcribe(Path)` および `transcribe(byte[])` メソッドに加え、jinfer 独自の `com.qxotic.jinfer.media.Media.Audio` 型（16 kHz モノラル）にデコード済みの音声用の `transcribe(Media.Audio)` も提供されています。
これらは、トークンごとの時間範囲と信頼度を含み、`words()` を使用してトークンを単語にグループ化できる jinfer 完全版の `Transcription` を返します。

```java
Transcription transcription = jinferTranscriptionModel.transcribe(Path.of("speech.wav"));
System.out.println(transcription.text());
```

`JinferTranscriptionModel` はスレッドセーフです。同時リクエストは独立した状態を使用するため、並列で実行できます。

## 手動設定 {#_manual_configuration}

`com.qxotic:jinfer-spring-ai` と `com.qxotic:jinfer-parakeet` への依存関係を追加し、モデルをビルドします。

```java
try (var transcriber = JinferTranscriptionModel.builder()
        .model("mudler/parakeet-cpp-gguf/tdt-0.6b-v3-q8_0.gguf")   // または .modelPath(Path.of("parakeet.gguf"))
        .build()) {

    System.out.println(transcriber.transcribe(new FileSystemResource("speech.wav")));
}
```

`close()` は処理中の文字起こしが完了するまでブロックし、その後モデルの重みを解放します。