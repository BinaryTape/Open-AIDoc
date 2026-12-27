# Quixotic AI 轉錄

[jinfer](https://github.com/qxoticai/qxotic/tree/main/jinfer) 是來自 [Quixotic AI](https://qxotic.ai) 專案的純 JVM 推論引擎。
`JinferTranscriptionModel` 實作了 Spring AI 的 `TranscriptionModel`。
它直接在應用程式的 JVM 內，透過 GGUF 模型在本機轉錄語音，無需 API 金鑰或外部服務。
在 CPU 上，其轉錄速度快於即時。

::: info
jinfer 的 Spring AI 整合是由 Quixotic AI 專案維護的外部模組，而非 Spring AI 存儲庫的一部分。
其產物以 `com.qxotic` 群組發佈至 Maven Central。
:::

## 必要條件 {#_prerequisites}

- 與 [Quixotic AI Chat](./chat.md#_prerequisites) 相同的 Java 25、JVM 旗標與 Spring Boot 需求。
- 類別路徑（classpath）上的轉錄模型系列。
  [NVIDIA Parakeet](https://huggingface.co/nvidia/parakeet-tdt-0.6b-v3) 模型由 `jinfer-parakeet` 提供。

支援的檢查點包含多語言且無需語言選項的 `parakeet-tdt-0.6b-v3`，以及僅限英文的 `parakeet-tdt-0.6b-v2`、`parakeet-tdt-1.1b`、`parakeet-tdt_ctc-1.1b` 與 `parakeet-tdt_ctc-110m`。
它們的 GGUF 檔案位於 [mudler/parakeet-cpp-gguf](https://huggingface.co/mudler/parakeet-cpp-gguf) 存儲庫中，提供 `Q4_K`、`Q5_K`、`Q6_K`、`Q8_0` 及 `F16` 格式。
該存儲庫包含多個檢查點，因此請依檔名進行參照，例如 `mudler/parakeet-cpp-gguf/tdt-0.6b-v3-q8_0.gguf`。

## 自動配置 {#_auto_configuration}

新增 jinfer Spring Boot starter 與 Parakeet 模型系列。
如 [Quixotic AI Chat](./chat.md#_auto_configuration) 所示匯入這兩個 BOM。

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

### 轉錄屬性 {#_transcription_properties}

當設定了 `spring.ai.jinfer.transcription.model` 時，便會建立 `JinferTranscriptionModel` bean。
當 `spring.ai.model.audio.transcription` 選擇其他提供者或設為 `none` 時，則不會建立該 bean。
Spring AI 的其他轉錄提供者預設也是啟用的，因此若要僅使用 jinfer，請設定 `spring.ai.model.audio.transcription=jinfer`。

<table>
<tbody>
<tr>
<td>

屬性

</td>
<td>

描述

</td>
<td>

預設

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.transcription.model

</td>
<td>

用於轉錄模型的本機 GGUF 路徑或[模型參照](./chat.md#_model_references)。設定此屬性將建立 bean。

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

## 執行時期選項 {#transcription-options}

`JinferTranscriptionModel` 沒有可調整的選項。
針對個別請求設定的 `model` 選項將被拒絕並擲出 `UnsupportedOperationException`，因為每個執行個體皆已繫結至其所載入的 GGUF 檔案。

## 音訊輸入 {#_audio_input}

傳遞給模型的 `Resource` 會在本機解碼為 16 kHz 單聲道音訊。
當 `PATH` 中存在 `ffmpeg` 時，jinfer 會使用它進行解碼，支援讀取 MP3、M4A、OGG 以及大多數其他格式。
如果沒有 `ffmpeg`，JVM 會使用 `javax.sound`，其僅能讀取 WAV、AIFF 和 AU，並會拒絕其他格式。
若要固定使用特定解碼器，請設定 `-Djinfer.audioDecoder=ffmpeg` 或 `-Djinfer.audioDecoder=javasound`。
音訊長度預設限制為 60 分鐘。
可透過 `-Djinfer.codecs.maxAudioMinutes` 調整限制，範圍為 1 至 559。

```java
String text = transcriptionModel.transcribe(new FileSystemResource("speech.wav"));
```

## 字詞時序與可信度 {#_word_timings_and_confidences}

通用的 `call` 方法僅傳回文字。
`JinferTranscriptionModel` 還提供了具型別的 `transcribe(Path)` 與 `transcribe(byte[])` 方法，以及適用於已解碼為 jinfer 自訂 `com.qxotic.jinfer.media.Media.Audio` 型別（16 kHz 單聲道）音訊的 `transcribe(Media.Audio)`。
它們會傳回 jinfer 完整的 `Transcription` 物件，其中包含每個 token 的時間範圍與可信度，並能透過 `words()` 將 token 分組為單詞。

```java
Transcription transcription = jinferTranscriptionModel.transcribe(Path.of("speech.wav"));
System.out.println(transcription.text());
```

## 可觀測性 {#_observability}

`JinferTranscriptionModel` 使用 `jinfer` 提供者名稱記錄 Spring AI 的標準轉錄模型觀測資料。
自動配置使用應用程式的 `ObservationRegistry` 與可選的 `TranscriptionModelObservationConvention` bean。
請參閱[轉錄模型可觀測性](../../../observability/index.md#_transcription_model)。

## 並行與資源 {#_concurrency_and_resources}

`JinferTranscriptionModel` 是執行緒安全的。
並行請求使用獨立狀態，可以平行執行。

`close()` 會阻塞直到進行中的轉錄作業完成，然後釋放模型權重。

## 手動配置 {#_manual_configuration}

新增 `com.qxotic:jinfer-spring-ai` 與 `com.qxotic:jinfer-parakeet` 相依性，然後建構模型：

```java
try (var transcriber = JinferTranscriptionModel.builder()
        .model("mudler/parakeet-cpp-gguf/tdt-0.6b-v3-q8_0.gguf")   // or .modelPath(Path.of("parakeet.gguf"))
        .build()) {

    System.out.println(transcriber.transcribe(new FileSystemResource("speech.wav")));
}
```

## 相關頁面 {#_related_pages}

- [Quixotic AI Chat](./chat.md)
- [Quixotic AI Text-to-Speech](./speech.md)
- [Transcription API](../../../models/audio/transcription.md)