# Qxotic jinfer 文字轉語音 (TTS)

## 簡介 {#_introduction}

[jinfer](https://qxotic.ai/jinfer) 是來自 [Qxotic AI](https://qxotic.ai) 專案的純 JVM 推論引擎。
`JinferSpeechModel` 實作了 Spring AI 的 `TextToSpeechModel` 與 `StreamingTextToSpeechModel` 介面。
它可以在應用程式的 JVM 內直接透過本機的 GGUF 模型合成語音，無需 API 金鑰或外部服務。

::: info
jinfer 的 Spring AI 整合是由 Qxotic AI 專案維護的外部模組，並非 Spring AI 存儲庫的一部分。
其構件發布於 Maven Central 的 `com.qxotic` 群組下。
:::

## 前置需求 {#_prerequisites}

- 與 [jinfer 聊天模型](../../chat/jinfer-chat.md#_prerequisites)相同的 Java 25、JVM 旗標以及 Spring Boot 需求。
- 類別路徑（classpath）上的語音模型系列：

  <table>
  <tbody>
  <tr>
  <td>

  模型

  </td>
  <td>

  構件

  </td>
  <td>

  伴隨檔案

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

  `lexicon`，發音辭典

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

  `voice`，聲音檔。同時需要在 `PATH` 中包含 `espeak-ng`。

  </td>
  </tr>
  </tbody>
  </table>

## 自動配置 {#_auto_configuration}

新增 jinfer Spring Boot starter 與語音模型系列。
如 [jinfer 聊天模型](../../chat/jinfer-chat.md#_auto_configuration)文件中所示匯入兩個 BOM。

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

或者使用 Gradle：

```groovy
dependencies {
    implementation 'com.qxotic:jinfer-spring-ai-spring-boot-starter'
    implementation 'com.qxotic:jinfer-inflect2'
}
```

## 語音屬性 {#_speech_properties}

當設定了 `spring.ai.jinfer.speech.model` 時，就會建立 `JinferSpeechModel` bean。
它不會使用 `spring.ai.model.audio.speech` 選擇屬性。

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

spring.ai.jinfer.speech.model

</td>
<td>

語音模型的本機 GGUF 路徑或[模型參照](../../chat/jinfer-chat.md#_model_references)。設定此屬性即可建立 bean。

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

模型的輔助檔案，指定為路徑或模型參照：Inflect 為 `lexicon`，Kokoro 為 `voice`。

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

播放速度倍率。未設定時，將使用模型本身的語速。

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

在開始合成前，拒絕超過此字元數的輸入文字。合成開銷會隨輸入長度增加，因此未受限制的長度可能會讓單一請求佔用 CPU。設定為 `0` 會套用 OpenAI 的 4096 字元限制。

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

## 執行階段選項 {#speech-options}

請求使用具可移植性的 `TextToSpeechOptions`。
在這些選項中，`JinferSpeechModel` 僅支援 `speed`。

`voice`、`model` 和 `format` 選項將拋出 `UnsupportedOperationException` 予以拒絕，而不是被靜默忽略：

- 聲音由已載入的模型決定。若要使用其他聲音，請載入不同的模型或 voice 伴隨檔案。
- 每個執行個體都繫結至其所載入的 GGUF 檔案。
- 輸出格式是固定的：`call` 回傳 WAV，而 `stream` 回傳原始 PCM16。

```java
TextToSpeechResponse response = textToSpeechModel.call(new TextToSpeechPrompt(
    "Hello from local Java inference.",
    TextToSpeechOptions.builder().speed(1.1).build()));
```

## 輸出格式 {#_output_format}

- `call` 回傳完整的 WAV 檔案。
- `stream` 依序發出無標頭、小端序（little-endian）的 PCM16 音訊區塊。區塊會依序發送，可能包含靜音片段，且不一定與句子對齊。取消訂閱即可停止合成。

每個回應都包含整數型別的播放參數元資料，分別儲存於 `JinferSpeechModel.SAMPLE_RATE`（Hz）與 `JinferSpeechModel.CHANNELS` 鍵值下。

```java
byte[] wav = textToSpeechModel.call("Hello from local Java inference.");
Files.write(Path.of("hello.wav"), wav);

textToSpeechModel.stream(new TextToSpeechPrompt("Hello again."))
    .doOnNext(response -> System.out.printf("%d PCM bytes at %s Hz%n",
        response.getResult().getOutput().length,
        response.getMetadata().get(JinferSpeechModel.SAMPLE_RATE)))
    .blockLast();
```

在 WebFlux 應用程式中，請直接從處理常式回傳 `Flux`。
僅在命令式邊界（如上述獨立範例）進行阻塞，絕不要在事件迴圈執行緒上阻塞。

`JinferSpeechModel` 是執行緒安全的。並行請求會使用各自獨立的合成狀態，並可平行執行。

## 手動設定 {#_manual_configuration}

新增 `com.qxotic:jinfer-spring-ai` 與語音模型系列的相依性，然後建構模型：

```java
try (var speech = JinferSpeechModel.builder()
        .model("remixerdec/Inflect-Nano-v2-GGUF:Q8_0")
        .companion("lexicon", "remixerdec/Inflect-Nano-v2-GGUF/lexicon.bin")
        .build()) {

    Files.write(Path.of("hello.wav"), speech.call("Hello from local Java inference."));
}
```

Kokoro 也以相同方式將聲音檔作為 companion 傳入：

```java
try (var speech = JinferSpeechModel.builder()
        .model("simonfxr/kokoro.cpp-GGUF:Q8_0")
        .companion("voice", "simonfxr/kokoro.cpp-GGUF/voices/kokoro-voice-af_heart.gguf")
        .build()) {

    Files.write(Path.of("kokoro.wav"), speech.call("Hello from Kokoro."));
}
```

`close()` 會阻塞直到進行中的合成作業完成，然後釋放模型權重。