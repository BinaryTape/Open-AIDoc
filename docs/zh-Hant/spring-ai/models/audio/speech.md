# 文字轉語音 (TTS) API

Spring AI 透過 `TextToSpeechModel` 與 `StreamingTextToSpeechModel` 介面為文字轉語音 (TTS) 提供了統一的 API。
這讓你能撰寫可在不同 TTS 提供者之間運作的可移植程式碼。

## 支援的提供者 {#_supported_providers}

- [OpenAI 的 Speech API](../../integrations/models/openai/speech.md)
- [Eleven Labs 文字轉語音 API](../../integrations/models/elevenlabs.md)
- [Google GenAI 文字轉語音 API](../../integrations/models/google-genai/speech.md)
- [Quixotic AI 文字轉語音 (本機，JVM 內)](../../integrations/models/jinfer/speech.md)

## 通用介面 {#_common_interface}

所有 TTS 提供者皆實作了以下共用介面：

### TextToSpeechModel {#_texttospeechmodel}

`TextToSpeechModel` 介面提供了將文字轉換為語音的方法：

```java
public interface TextToSpeechModel extends Model<TextToSpeechPrompt, TextToSpeechResponse>, StreamingTextToSpeechModel {

    /**
     * 使用預設選項將文字轉換為語音。
     */
    default byte[] call(String text) {
        // 預設實作
    }

    /**
     * 使用自訂選項將文字轉換為語音。
     */
    TextToSpeechResponse call(TextToSpeechPrompt prompt);

    /**
     * 傳回此模型的預設選項。
     */
    default TextToSpeechOptions getOptions() {
        // 預設實作
    }
}
```

### StreamingTextToSpeechModel {#_streamingtexttospeechmodel}

`StreamingTextToSpeechModel` 介面提供了即時串流音訊的方法：

```java
@FunctionalInterface
public interface StreamingTextToSpeechModel extends StreamingModel<TextToSpeechPrompt, TextToSpeechResponse> {

    /**
     * 串流傳輸帶有元資料的文字轉語音回應。
     */
    Flux<TextToSpeechResponse> stream(TextToSpeechPrompt prompt);

    /**
     * 串流傳輸給定文字的音訊位元組。
     */
    default Flux<byte[]> stream(String text) {
        // 預設實作
    }
}
```

### TextToSpeechPrompt {#_texttospeechprompt}

`TextToSpeechPrompt` 類別封裝了輸入文字與選項：

```java
TextToSpeechPrompt prompt = new TextToSpeechPrompt(
    "Hello, this is a text-to-speech example.",
    options
);
```

### TextToSpeechResponse {#_texttospeechresponse}

`TextToSpeechResponse` 類別包含產生的音訊與元資料：

```java
TextToSpeechResponse response = model.call(prompt);
byte[] audioBytes = response.getResult().getOutput();
TextToSpeechResponseMetadata metadata = response.getMetadata();
```

## 撰寫與提供者無關的程式碼 {#_writing_provider_agnostic_code}

共用 TTS 介面的核心優勢之一，在於能夠撰寫無需修改即可適用於任何 TTS 提供者的程式碼。
實際的提供者（OpenAI、ElevenLabs 等）由你的 Spring Boot 配置決定，讓你能切換提供者而無需變更應用程式程式碼。

### 基本服務範例 {#_basic_service_example}

共用介面讓你能撰寫適用於任何 TTS 提供者的程式碼：

```java
@Service
public class NarrationService {

    private final TextToSpeechModel textToSpeechModel;

    public NarrationService(TextToSpeechModel textToSpeechModel) {
        this.textToSpeechModel = textToSpeechModel;
    }

    public byte[] narrate(String text) {
        // 適用於任何 TTS 提供者
        return textToSpeechModel.call(text);
    }

    public byte[] narrateWithOptions(String text, TextToSpeechOptions options) {
        TextToSpeechPrompt prompt = new TextToSpeechPrompt(text, options);
        TextToSpeechResponse response = textToSpeechModel.call(prompt);
        return response.getResult().getOutput();
    }
}
```

此服務能與 OpenAI、ElevenLabs 或任何其他 TTS 提供者無縫協作，實際實作由你的 Spring Boot 配置決定。

### 進階範例：多提供者支援 {#_advanced_example_multi_provider_support}

你可以建構同時支援多個 TTS 提供者的應用程式：

```java
@Service
public class MultiProviderNarrationService {

    private final Map<String, TextToSpeechModel> providers;

    public MultiProviderNarrationService(List<TextToSpeechModel> models) {
        // Spring 將注入所有可用的 TextToSpeechModel Bean
        this.providers = models.stream()
            .collect(Collectors.toMap(
                model -> model.getClass().getSimpleName(),
                model -> model
            ));
    }

    public byte[] narrateWithProvider(String text, String providerName) {
        TextToSpeechModel model = providers.get(providerName);
        if (model == null) {
            throw new IllegalArgumentException("Unknown provider: " + providerName);
        }
        return model.call(text);
    }

    public Set<String> getAvailableProviders() {
        return providers.keySet();
    }
}
```

### 串流音訊範例 {#_streaming_audio_example}

共用介面也支援用於即時音訊產生的串流：

```java
@Service
public class StreamingNarrationService {

    private final TextToSpeechModel textToSpeechModel;

    public StreamingNarrationService(TextToSpeechModel textToSpeechModel) {
        this.textToSpeechModel = textToSpeechModel;
    }

    public Flux<byte[]> streamNarration(String text) {
        // TextToSpeechModel 繼承自 StreamingTextToSpeechModel
        return textToSpeechModel.stream(text);
    }

    public Flux<TextToSpeechResponse> streamWithMetadata(String text, TextToSpeechOptions options) {
        TextToSpeechPrompt prompt = new TextToSpeechPrompt(text, options);
        return textToSpeechModel.stream(prompt);
    }
}
```

### REST 控制器範例 {#_rest_controller_example}

使用與提供者無關的 TTS 建構 REST API：

```java
@RestController
@RequestMapping("/api/tts")
public class TextToSpeechController {

    private final TextToSpeechModel textToSpeechModel;

    public TextToSpeechController(TextToSpeechModel textToSpeechModel) {
        this.textToSpeechModel = textToSpeechModel;
    }

    @PostMapping(value = "/synthesize", produces = "audio/mpeg")
    public ResponseEntity<byte[]> synthesize(@RequestBody SynthesisRequest request) {
        byte[] audio = textToSpeechModel.call(request.text());
        return ResponseEntity.ok()
            .contentType(MediaType.parseMediaType("audio/mpeg"))
            .header("Content-Disposition", "attachment; filename=\"speech.mp3\"")
            .body(audio);
    }

    @GetMapping(value = "/stream", produces = MediaType.APPLICATION_OCTET_STREAM_VALUE)
    public Flux<byte[]> streamSynthesis(@RequestParam String text) {
        return textToSpeechModel.stream(text);
    }

    record SynthesisRequest(String text) {}
}
```

### 將串流作為阻塞式 `InputStream` 使用 {#streaming-consume-inputstream}

某些 API 僅接受 `java.io.InputStream` 而非響應式的 `Flux`。
音訊播放程式庫，或是使用阻塞式 I/O 遞增寫入磁碟的程式碼就是典型的例子。
將 `Flux<byte[]>` 橋接為 `InputStream` 非常簡單，但值得精確釐清這種橋接實際保證了什麼。

設計良好的橋接應一次從 `Flux` 請求一個區塊 (chunk)，使其在 `InputStream` 使用端所讀取的內容之外，快取的預先接收區塊絕不超過單一一個。
當 `InputStream` 在到達串流結尾前關閉時，它也應取消底層的訂閱，因此提前停止的使用端（例如中止播放）會立即釋放提供者連線，而不是讓連線持續運作直到回應原本結束為止。
基於 `Flux#toIterable()` 建構的橋接無法提供第二個特性，因為其迭代器沒有公開取消訂閱的方法。
透過 `reactor.core.publisher.BaseSubscriber` 進行橋接可同時賦予你這兩種特性：從 `hookOnNext` 一次請求一個元素，並在 `close()` 透過 `Subscriber.dispose()` 進行取消。

暫停 `InputStream` 使用端確實會將真實的背壓 (backpressure) 傳播給用戶端使用 HTTP/2 的提供者（例如 OpenAI）。
底層傳輸層 OkHttp 只有在應用程式程式碼實際讀取緩衝位元組後，才會發送通知伺服器傳送更多資料的 `WINDOW_UPDATE` 影格 (frame)，因此停滯的使用端最終會阻止伺服器在該連線上傳送更多資料。
這種效果是真實的，但粒度較粗：只有當未讀取的資料累積到整個 HTTP/2 流量控制視窗的大小（通常為數十 KB）時才會生效，而不是在出現單一未讀區塊後立即生效。
它也僅能保證傳輸層停止發送；特定提供者的後端在傳送緩衝區填滿後，是實際減慢產生音訊的速度，還是繼續在伺服器端緩衝，取決於各個提供者的實作，並非用戶端橋接所能控制或驗證的。

::: tip
一個完整且經過測試的參考實作 `FluxInputStream`，可於 `spring-ai-openai` 模組的測試原始碼中的 `OpenAiAudioSpeechModelIT` 找到。
:::

### 基於配置的提供者選擇 {#_configuration_based_provider_selection}

使用 Spring Profile 或屬性在提供者之間切換：

```yaml
# application-openai.yml
spring:
  ai:
    model:
      audio:
        speech: openai
    openai:
      api-key: ${OPENAI_API_KEY}
      audio:
        speech:
          model: gpt-4o-mini-tts
          voice: alloy

# application-elevenlabs.yml
spring:
  ai:
    model:
      audio:
        speech: elevenlabs
    elevenlabs:
      api-key: ${ELEVENLABS_API_KEY}
      tts:
        model-id: eleven_turbo_v2_5
        voice-id: your_voice_id
```

接著啟用所需的提供者：

```bash
# 使用 OpenAI
java -jar app.jar --spring.profiles.active=openai

# 使用 ElevenLabs
java -jar app.jar --spring.profiles.active=elevenlabs
```

### 使用可移植選項 {#_using_portable_options}

為了達到最大的可移植性，請僅使用通用 `TextToSpeechOptions` 介面方法：

```java
@Service
public class PortableNarrationService {

    private final TextToSpeechModel textToSpeechModel;

    public PortableNarrationService(TextToSpeechModel textToSpeechModel) {
        this.textToSpeechModel = textToSpeechModel;
    }

    public byte[] createPortableNarration(String text) {
        // 使用提供者的預設選項以獲得最大的可移植性
        TextToSpeechOptions options = textToSpeechModel.getOptions();
        TextToSpeechPrompt prompt = new TextToSpeechPrompt(text, options);
        TextToSpeechResponse response = textToSpeechModel.call(prompt);
        return response.getResult().getOutput();
    }
}
```

### 使用提供者專屬功能 {#_working_with_provider_specific_features}

當你需要提供者專屬的功能時，依然可以在保持程式碼庫可移植性的同時使用它們：

```java
@Service
public class FlexibleNarrationService {

    private final TextToSpeechModel textToSpeechModel;

    public FlexibleNarrationService(TextToSpeechModel textToSpeechModel) {
        this.textToSpeechModel = textToSpeechModel;
    }

    public byte[] narrate(String text, TextToSpeechOptions baseOptions) {
        TextToSpeechOptions options = baseOptions;

        // 若可用，套用提供者專屬的最佳化設定
        if (textToSpeechModel instanceof OpenAiAudioSpeechModel) {
            options = OpenAiAudioSpeechOptions.builder()
                .merge(baseOptions)
                .model("gpt-4o-mini-tts")  // OpenAI 專屬模型
                .speed(1.0)
                .build();
        } else if (textToSpeechModel instanceof ElevenLabsTextToSpeechModel) {
            // ElevenLabs 專屬選項可放在此處
        }

        TextToSpeechPrompt prompt = new TextToSpeechPrompt(text, options);
        TextToSpeechResponse response = textToSpeechModel.call(prompt);
        return response.getResult().getOutput();
    }
}
```

### 可移植程式碼的最佳實務 {#_best_practices_for_portable_code}

1. ***依賴介面***：一律注入 `TextToSpeechModel` 而非具體實作
2. ***使用通用選項***：堅持使用 `TextToSpeechOptions` 介面方法以獲得最大的可移植性
3. ***得體地處理元資料***：不同的提供者會傳回不同的元資料；請以通用方式處理
4. ***使用多個提供者進行測試***：確保你的程式碼可在至少兩個 TTS 提供者上運作
5. ***記錄提供者假設***：如果你依賴特定的提供者行為，請清楚記錄在文件中

## 提供者專屬功能 {#_provider_specific_features}

雖然共用介面提供了可移植性，但每個提供者也透過特定於提供者的選項類別（例如 `OpenAiAudioSpeechOptions`、`ElevenLabsTextToSpeechOptions`）提供專屬功能。
這些類別實作了 `TextToSpeechOptions` 介面，同時增加了提供者專屬的功能。