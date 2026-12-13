# Qxotic jinfer 語音轉文字 (Transcriptions)

[jinfer](https://qxotic.ai/jinfer) 是來自 [Qxotic AI](https://qxotic.ai) 專案的純 JVM 推論引擎。
`JinferTranscriptionModel` 實作了 Spring AI 的 `TranscriptionModel`。
它可以在您應用程式的 JVM 內，透過本機的 GGUF 模型轉錄語音，不需要 API 金鑰或外部服務。
在 CPU 上，它的轉錄速度比即時語音更快。

::: info
jinfer Spring AI 整合是由 Qxotic AI 專案維護的外部模組，並非 Spring AI 存儲庫的一部分。
其產物以 `com.qxotic` 群組發佈至 Maven Central。
:::

## 先決條件 {#_prerequisites}

- 與 [jinfer 聊天模型](../../chat/jinfer-chat.md#_prerequisites) 相同的 Java 25、JVM 旗標以及 Spring Boot 需求。
- 類別路徑 (classpath) 上需有轉錄模型家族。`jinfer-parakeet` 提供了 [NVIDIA Parakeet](https://huggingface.co/nvidia/parakeet-tdt-0.6b-v3) 模型。

## 自動設定 {#_auto_configuration}

新增 jinfer Spring Boot starter 以及 Parakeet 模型家族。
如 [jinfer 聊天模型](../../chat/jinfer-chat.md#_auto_configuration) 文件所示匯入兩個 BOM。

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

或者使用 Gradle：

```groovy
dependencies {
    implementation 'com.qxotic:jinfer-spring-ai-spring-boot-starter'
    implementation 'com.qxotic:jinfer-parakeet'
}
```

### 轉錄屬性 {#_transcription_properties}

當設定了 `spring.ai.jinfer.transcription.model` 時，會建立 `JinferTranscriptionModel` bean。
它不會使用 `spring.ai.model.audio.transcription` 選取屬性。

<table>
<tbody>
<tr>
<td>

屬性

</td>
<td>

說明

</td>
<td>

預設值

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.transcription.model

</td>
<td>

轉錄模型的本機 GGUF 路徑或[模型參照](../../chat/jinfer-chat.md#_model_references)。設定此項將建立 bean。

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
針對單一請求的 `model` 選項會被拒絕並擲出 `UnsupportedOperationException`，因為每個執行個體都已繫結至其載入的 GGUF 檔案。

## 音訊輸入 {#_audio_input}

傳遞給模型的 `Resource` 會在本機解碼為 16 kHz 單聲道音訊。
在 JVM 上，解碼使用 `javax.sound`，支援 WAV、AIFF 和 AU。
其他格式（例如 MP3、M4A 或 OGG）會自動備援回退至 `ffmpeg`，該工具必須存在於 `PATH` 中。
若要一律使用特定解碼器，請設定 `-Djinfer.audioDecoder=ffmpeg` 或 `-Djinfer.audioDecoder=javasound`。
音訊預設限制為 60 分鐘。可使用 `-Djinfer.codecs.maxAudioMinutes` 提高限制。

```java
String text = transcriptionModel.transcribe(new FileSystemResource("speech.wav"));
```

## 字詞時間戳記與信心度 {#_word_timings_and_confidences}

通用的 `call` 方法僅傳回文字。
`JinferTranscriptionModel` 還提供了型別化的 `transcribe(Path)` 與 `transcribe(byte[])` 方法，以及適用於已解碼為 jinfer 自有 `com.qxotic.jinfer.media.Media.Audio` 型別（16 kHz 單聲道）音訊的 `transcribe(Media.Audio)`。
它們會傳回 jinfer 完整的 `Transcription`，其中包含每個 token 的時間範圍與信心度，並可透過 `words()` 將權杖分組成單詞。

```java
Transcription transcription = jinferTranscriptionModel.transcribe(Path.of("speech.wav"));
System.out.println(transcription.text());
```

`JinferTranscriptionModel` 是執行緒安全的。並行請求會使用獨立的狀態，並可平行執行。

## 手動設定 {#_manual_configuration}

相依於 `com.qxotic:jinfer-spring-ai` 和 `com.qxotic:jinfer-parakeet`，然後建構模型：

```java
try (var transcriber = JinferTranscriptionModel.builder()
        .model("mudler/parakeet-cpp-gguf/tdt-0.6b-v3-q8_0.gguf")   // 或 .modelPath(Path.of("parakeet.gguf"))
        .build()) {

    System.out.println(transcriber.transcribe(new FileSystemResource("speech.wav")));
}
```

`close()` 會阻塞直到進行中的轉錄作業完成，接著釋放模型權重。