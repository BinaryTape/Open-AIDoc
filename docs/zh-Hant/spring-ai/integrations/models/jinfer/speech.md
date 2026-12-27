# Quixotic AI 文字轉語音 (TTS)

[jinfer](https://github.com/qxoticai/qxotic/tree/main/jinfer) 是來自 [Quixotic AI](https://qxotic.ai) 專案的純 JVM 推論引擎。
`JinferSpeechModel` 實作了 Spring AI 的 `TextToSpeechModel` 與 `StreamingTextToSpeechModel` 介面。
它可以在應用程式的 JVM 內部直接透過 GGUF 模型在本機合成語音，無需 API 金鑰或外部服務。

::: info
jinfer 的 Spring AI 整合是由 Quixotic AI 專案維護的外部模組，並非 Spring AI 存儲庫的一部分。
其產物發佈於 Maven Central 的 `com.qxotic` 群組下。
:::

## 先決條件 {#_prerequisites}

- 與 [Quixotic AI Chat](./chat.md#_prerequisites) 相同的 Java 25、JVM 旗標與 Spring Boot 需求。
- 類別路徑（classpath）上的語音模型系列：

  <table>
  <tbody>
  <tr>
  <td>

  模型

  </td>
  <td>

  產物

  </td>
  <td>

  伴隨資源 (Companions)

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

  `lexicon`（建議）：存放庫中的 `lexicon.bin` 發音辭典。若未提供，jinfer 會使用 GGUF 檔案旁或類別路徑上的 `lexicon.bin`，否則會使用 `PATH` 中的 `espeak-ng`。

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

  `voice`，語音檔案。同時需要 `PATH` 中的 `espeak-ng`。

  </td>
  </tr>
  </tbody>
  </table>

## 自動設定 {#_auto_configuration}

新增 jinfer Spring Boot starter 與語音模型系列。
如 [Quixotic AI Chat](./chat.md#_auto_configuration) 所示匯入兩個 BOM。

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

### 語音屬性 {#_speech_properties}

當設定了 `spring.ai.jinfer.speech.model` 時，便會建立 `JinferSpeechModel` bean。
當 `spring.ai.model.audio.speech` 選取其他提供者或 `none` 時，則不會建立該 bean。
Spring AI 的其他語音提供者預設也是啟用的，因此若只想使用 jinfer，請設定 `spring.ai.model.audio.speech=jinfer`。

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

語音模型的本機 GGUF 路徑或[模型參照](./chat.md#_model_references)。設定此項會建立該 bean。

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

未指定語速之請求的說話速率，範圍為 `0.5` 至 `2.0`，其中 `1.0` 為模型的自然語速。未設定時，將使用模型本身的語速。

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

在合成開始前，若輸入文字超過此 UTF-16 代碼單元數量（`String.length()`），則會拋出 `IllegalArgumentException` 予以拒絕。合成成本會隨著輸入長度增長，因此無限制可能會使單一請求佔用 CPU。`0` 表示套用 OpenAI 的 4096 字元限制。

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

## 執行時選項 {#speech-options}

請求使用可移植的 `TextToSpeechOptions`。
在這些選項中，`JinferSpeechModel` 僅支援 `0.5` 至 `2.0` 的 `speed`。
超出該範圍的值將會導致請求失敗並拋出 `IllegalArgumentException`，而非被截斷限制在範圍內。

`voice`、`model` 和 `format` 選項會被拒絕並拋出 `UnsupportedOperationException`，而非被靜默忽略：

- 語音由載入的模型決定。若要使用其他聲音，請載入不同的模型或語音伴隨檔案（voice companion）。
- 每個執行個體都繫結至其所載入的 GGUF 檔案。
- 輸出格式是固定的：`call` 回傳 WAV，而 `stream` 回傳原始 PCM16。

```java
TextToSpeechResponse response = textToSpeechModel.call(new TextToSpeechPrompt(
    "Hello from local Java inference.",
    TextToSpeechOptions.builder().speed(1.1).build()));
```

## 輸出格式 {#_output_format}

- `call` 回傳完整的 WAV 檔案。
- `stream` 發出連續的無標頭（headerless）、小端序（little-endian）PCM16 音訊區塊。區塊按順序發出，可能包含靜音，且不一定會與句子邊界對齊。取消訂閱將會停止合成。

每個回應都將播放參數作為整數元資料，儲存於 `JinferSpeechModel.SAMPLE_RATE` (Hz) 與 `JinferSpeechModel.CHANNELS` 索引鍵下。

```java
byte[] wav = textToSpeechModel.call("Hello from local Java inference.");
Files.write(Path.of("hello.wav"), wav);

textToSpeechModel.stream(new TextToSpeechPrompt("Hello again."))
    .doOnNext(response -> System.out.printf("%d PCM bytes at %s Hz%n",
        response.getResult().getOutput().length,
        response.getMetadata().get(JinferSpeechModel.SAMPLE_RATE)))
    .blockLast();
```

在 WebFlux 應用程式中，請從處理常式（handler）回傳 `Flux`。
僅在指令式邊界處進行阻塞（例如上述的獨立範例），切勿在事件迴圈（event-loop）執行緒上進行阻塞。

## 可觀測性 {#_observability}

`JinferSpeechModel` 使用 `jinfer` 提供者名稱來記錄 Spring AI 的標準文字轉語音模型觀測資料。
自動設定會使用應用程式的 `ObservationRegistry` 以及選用的 `TextToSpeechModelObservationConvention` bean。
請參閱[文字轉語音模型可觀測性](../../../observability/index.md#_text_to_speech_model)。

## 並行與資源 {#_concurrency_and_resources}

`JinferSpeechModel` 是執行緒安全的。
並行請求使用獨立的合成狀態，且可以平行執行。

`close()` 會阻塞直到進行中的合成完成，接著釋放模型權重。

## 手動設定 {#_manual_configuration}

加入 `com.qxotic:jinfer-spring-ai` 以及語音模型系列的相依性，然後建構模型：

```java
try (var speech = JinferSpeechModel.builder()
        .model("remixerdec/Inflect-Nano-v2-GGUF/inflect_nano_v2_q8_0.gguf")
        .companion("lexicon", "remixerdec/Inflect-Nano-v2-GGUF/lexicon.bin")
        .build()) {

    Files.write(Path.of("hello.wav"), speech.call("Hello from local Java inference."));
}
```

Kokoro 也是以相同方式將其聲音作為伴隨資源傳入：

```java
try (var speech = JinferSpeechModel.builder()
        .model("simonfxr/kokoro.cpp-GGUF:Q8_0")
        .companion("voice", "simonfxr/kokoro.cpp-GGUF/voices/kokoro-voice-af_heart.gguf")
        .build()) {

    Files.write(Path.of("kokoro.wav"), speech.call("Hello from Kokoro."));
}
```

## 相關頁面 {#_related_pages}

- [Quixotic AI Chat](./chat.md)
- [Quixotic AI 轉錄](./transcription.md)
- [文字轉語音 (TTS) API](../../../models/audio/speech.md)