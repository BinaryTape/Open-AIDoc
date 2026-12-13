# 文字轉語音 (TTS) API

Spring AI 透過 `TextToSpeechModel` 和 `StreamingTextToSpeechModel` 介面提供了一套統一的文字轉語音（Text-To-Speech，TTS）API。這讓你可以撰寫出跨不同 TTS 提供者運作的可移植程式碼。

## 支援的提供者 {#_supported_providers}

- [OpenAI 的 Speech API](./speech/openai-speech.md)
- [Eleven Labs 文字轉語音 API](./speech/elevenlabs-speech.md)
- [Google GenAI 文字轉語音 API](./speech/google-genai-speech.md)
- [Qxotic jinfer 文字轉語音（本機、JVM 內）](./speech/jinfer-speech.md)

## 通用介面 {#_common_interface}

所有 TTS 提供者均實作了以下共用介面：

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

`StreamingTextToSpeechModel` 介面提供了即時串流傳輸音訊的方法：

```java
@FunctionalInterface
public interface StreamingTextToSpeechModel extends StreamingModel<TextToSpeechPrompt, TextToSpeechResponse> {

    /**
     * 串流傳輸包含元資料的文字轉語音回應。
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

## 編寫與提供者無關的程式碼 {#_writing_provider_agnostic_code}

使用共用 TTS 介面的主要好處之一，就是能夠撰寫無需修改即可適用於任何 TTS 提供者的程式碼。實際使用的提供者（OpenAI、ElevenLabs 等）是由你的 Spring Boot 設定所決定，讓你在切換提供者時無需更動應用程式程式碼。

### 基本 Service 範例 {#_basic_service_example}

共用介面允許你撰寫適用於任何 TTS 提供者的程式碼：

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

此服務可無縫搭配 OpenAI、ElevenLabs 或任何其他 TTS 提供者運作，實際的實作由你的 Spring Boot 設定決定。

### 進階範例：多提供者支援 {#_advanced_example_multi_provider_support}

你可以建置同時支援多個 TTS 提供者的應用程式：

```java
@Service
public class MultiProviderNarrationService {

    private final Map<String, TextToSpeechModel> providers;

    public MultiProviderNarrationService(List<TextToSpeechModel> models) {
        // Spring 將會注入所有可用的 TextToSpeechModel bean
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

共用介面也支援即時產生音訊的串流功能：

```java
@Service
public class StreamingNarrationService {

    private final TextToSpeechModel textToSpeechModel;

    public StreamingNarrationService(TextToSpeechModel textToSpeechModel) {
        this.textToSpeechModel = textToSpeechModel;
    }

    public Flux<byte[]> streamNarration(String text) {
        // TextToSpeechModel 繼承了 StreamingTextToSpeechModel
        return textToSpeechModel.stream(text);
    }

    public Flux<TextToSpeechResponse> streamWithMetadata(String text, TextToSpeechOptions options) {
        TextToSpeechPrompt prompt = new TextToSpeechPrompt(text, options);
        return textToSpeechModel.stream(prompt);
    }
}
```

### REST Controller 範例 {#_rest_controller_example}

使用與提供者無關的 TTS 建置 REST API：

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

某些 API 僅接受 `java.io.InputStream`，而非響應式 `Flux`。
音訊播放程式庫或是使用阻塞式 I/O 漸進寫入磁碟的程式碼就是典型範例。
將 `Flux<byte[]>` 橋接為 `InputStream` 相當直覺，但值得詳細釐清此種橋接機制實際上能保證什麼。

一個運作良好的橋接器應當一次向 `Flux` 請求一個資料塊（chunk），使其在 `InputStream` 消費端讀取的進度之前，永遠不會快取超過一個已接收的資料塊。
此外，當 `InputStream` 在到達串流結尾前被關閉時，它也應取消底層的訂閱；這樣一來，提前停止的取用端（例如中止播放）便能立即釋放提供者的連線，而不會任由其繼續運作直到回應正常結束。
基於 `Flux#toIterable()` 建置的橋接器無法提供這項特性，因為其迭代器未提供取消訂閱的途徑。
透過 `reactor.core.publisher.BaseSubscriber` 進行橋接則能同時具備這兩種特性：從 `hookOnNext` 一次請求一個元素，並在 `close()` 時透過 `Subscriber.dispose()` 進行取消。

暫停 `InputStream` 消費端確實會將真實的反壓（backpressure）傳遞給用戶端使用 HTTP/2 的提供者（例如 OpenAI）。
底層傳輸層 OkHttp 只有在應用程式程式碼實際讀取已緩衝的位元組後，才會傳送通知伺服器傳送更多資料的 `WINDOW_UPDATE` 影格（frame）；因此，停滯的取用端最終會讓伺服器停止在該連線上傳送進一步資料。
這種效果是真實存在的，但粒度較粗：它會在累積了相當於整個 HTTP/2 流量控制視窗大小的未讀資料（通常為數十 KB）後才觸發，而不是在單個未讀資料塊後立即觸發。
同時，它也僅保證傳輸層停止傳送；特定提供者的後端在傳送緩衝區填滿後，是會真正放慢產生音訊的速度，還是繼續在伺服器端進行緩衝，這取決於具體提供者，並非用戶端橋接器所能控制或驗證的。

::: tip
`spring-ai-openai` 模組的測試原始碼中提供了完整且經過測試的參考實作 `FluxInputStream`，位於 `OpenAiAudioSpeechModelIT`。
:::

### 基於設定檔的提供者選取 {#_configuration_based_provider_selection}

使用 Spring profile 或屬性在提供者之間切換：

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
          options:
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
        options:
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

### 使用具可移植性的選項 {#_using_portable_options}

若要達到最大的可移植性，請僅使用通用 `TextToSpeechOptions` 介面的方法：

```java
@Service
public class PortableNarrationService {

    private final TextToSpeechModel textToSpeechModel;

    public PortableNarrationService(TextToSpeechModel textToSpeechModel) {
        this.textToSpeechModel = textToSpeechModel;
    }

    public byte[] createPortableNarration(String text) {
        // 使用提供者的預設選項以達到最大的可移植性
        TextToSpeechOptions options = textToSpeechModel.getOptions();
        TextToSpeechPrompt prompt = new TextToSpeechPrompt(text, options);
        TextToSpeechResponse response = textToSpeechModel.call(prompt);
        return response.getResult().getOutput();
    }
}
```

### 運用特定提供者的功能 {#_working_with_provider_specific_features}

當你需要特定提供者的專屬功能時，仍可在保持程式碼庫可移植性的同時使用它們：

```java
@Service
public class FlexibleNarrationService {

    private final TextToSpeechModel textToSpeechModel;

    public FlexibleNarrationService(TextToSpeechModel textToSpeechModel) {
        this.textToSpeechModel = textToSpeechModel;
    }

    public byte[] narrate(String text, TextToSpeechOptions baseOptions) {
        TextToSpeechOptions options = baseOptions;

        // 若有特定提供者的最佳化設定，則套用之
        if (textToSpeechModel instanceof OpenAiAudioSpeechModel) {
            options = OpenAiAudioSpeechOptions.builder()
                .from(baseOptions)
                .model("gpt-4o-tts")  // OpenAI 專屬：使用高品質模型
                .speed(1.0)
                .build();
        } else if (textToSpeechModel instanceof ElevenLabsTextToSpeechModel) {
            // 此處可放置 ElevenLabs 專屬選項
        }

        TextToSpeechPrompt prompt = new TextToSpeechPrompt(text, options);
        TextToSpeechResponse response = textToSpeechModel.call(prompt);
        return response.getResult().getOutput();
    }
}
```

### 可移植程式碼的最佳實務 {#_best_practices_for_portable_code}

1. ***依賴介面***：一律注入 `TextToSpeechModel`，而非具體實作類別
2. ***使用通用選項***：堅持使用 `TextToSpeechOptions` 介面方法以獲得最大可移植性
3. ***從容處理元資料***：不同的提供者傳回不同的元資料；請以通用方式處理
4. ***使用多個提供者進行測試***：確保你的程式碼至少能與兩個 TTS 提供者搭配運作
5. ***記錄對提供者的假設***：如果你依賴特定提供者的行為，請清楚記錄於文件

## 特定提供者的功能 {#_provider_specific_features}

雖然共用介面提供了可移植性，但每個提供者也透過特定提供者的選項類別（例如 `OpenAiAudioSpeechOptions`、`ElevenLabsSpeechOptions`）提供了專屬功能。這些類別實作了 `TextToSpeechOptions` 介面，同時加入了提供者專屬的功能特性。