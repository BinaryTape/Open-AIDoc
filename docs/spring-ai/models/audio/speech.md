# 文本转语音 (TTS) API

Spring AI 通过 `TextToSpeechModel` 和 `StreamingTextToSpeechModel` 接口为文本转语音 (TTS) 提供了统一的 API。
这让你可以编写可移植的代码，在不同的 TTS 提供商之间通用。

## 支持的提供商 {#_supported_providers}

- [OpenAI 的 Speech API](../../integrations/models/openai/speech.md)
- [Eleven Labs 文本转语音 API](../../integrations/models/elevenlabs.md)
- [Google GenAI 文本转语音 API](../../integrations/models/google-genai/speech.md)
- [Quixotic AI 文本转语音 (本地，JVM 内)](../../integrations/models/jinfer/speech.md)

## 通用接口 {#_common_interface}

所有 TTS 提供商均实现了以下共享接口：

### TextToSpeechModel {#_texttospeechmodel}

`TextToSpeechModel` 接口提供了将文本转换为语音的方法：

```java
public interface TextToSpeechModel extends Model<TextToSpeechPrompt, TextToSpeechResponse>, StreamingTextToSpeechModel {

    /**
     * 使用默认选项将文本转换为语音。
     */
    default byte[] call(String text) {
        // 默认实现
    }

    /**
     * 使用自定义选项将文本转换为语音。
     */
    TextToSpeechResponse call(TextToSpeechPrompt prompt);

    /**
     * 返回此模型的默认选项。
     */
    default TextToSpeechOptions getOptions() {
        // 默认实现
    }
}
```

### StreamingTextToSpeechModel {#_streamingtexttospeechmodel}

`StreamingTextToSpeechModel` 接口提供了实时流式传输音频的方法：

```java
@FunctionalInterface
public interface StreamingTextToSpeechModel extends StreamingModel<TextToSpeechPrompt, TextToSpeechResponse> {

    /**
     * 流式传输包含元数据的文本转语音响应。
     */
    Flux<TextToSpeechResponse> stream(TextToSpeechPrompt prompt);

    /**
     * 流式传输指定文本的音频字节。
     */
    default Flux<byte[]> stream(String text) {
        // 默认实现
    }
}
```

### TextToSpeechPrompt {#_texttospeechprompt}

`TextToSpeechPrompt` 类封装了输入文本和选项：

```java
TextToSpeechPrompt prompt = new TextToSpeechPrompt(
    "Hello, this is a text-to-speech example.",
    options
);
```

### TextToSpeechResponse {#_texttospeechresponse}

`TextToSpeechResponse` 类包含生成的音频及元数据：

```java
TextToSpeechResponse response = model.call(prompt);
byte[] audioBytes = response.getResult().getOutput();
TextToSpeechResponseMetadata metadata = response.getMetadata();
```

## 编写与提供商无关的代码 {#_writing_provider_agnostic_code}

使用共享 TTS 接口的核心优势之一是能够编写无需修改即可适用于任何 TTS 提供商的代码。
实际使用的提供商（OpenAI、ElevenLabs 等）由你的 Spring Boot 配置决定，允许你在不更改应用程序代码的情况下切换提供商。

### 基础服务示例 {#_basic_service_example}

共享接口允许你编写适用于任何 TTS 提供商的代码：

```java
@Service
public class NarrationService {

    private final TextToSpeechModel textToSpeechModel;

    public NarrationService(TextToSpeechModel textToSpeechModel) {
        this.textToSpeechModel = textToSpeechModel;
    }

    public byte[] narrate(String text) {
        // 适用于任何 TTS 提供商
        return textToSpeechModel.call(text);
    }

    public byte[] narrateWithOptions(String text, TextToSpeechOptions options) {
        TextToSpeechPrompt prompt = new TextToSpeechPrompt(text, options);
        TextToSpeechResponse response = textToSpeechModel.call(prompt);
        return response.getResult().getOutput();
    }
}
```

该服务可与 OpenAI、ElevenLabs 或任何其他 TTS 提供商无缝协作，具体实现由你的 Spring Boot 配置决定。

### 高级示例：多提供商支持 {#_advanced_example_multi_provider_support}

你可以构建同时支持多个 TTS 提供商的应用程序：

```java
@Service
public class MultiProviderNarrationService {

    private final Map<String, TextToSpeechModel> providers;

    public MultiProviderNarrationService(List<TextToSpeechModel> models) {
        // Spring 将注入所有可用的 TextToSpeechModel Bean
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

### 流式音频示例 {#_streaming_audio_example}

共享接口还支持流式传输以实现实时音频生成：

```java
@Service
public class StreamingNarrationService {

    private final TextToSpeechModel textToSpeechModel;

    public StreamingNarrationService(TextToSpeechModel textToSpeechModel) {
        this.textToSpeechModel = textToSpeechModel;
    }

    public Flux<byte[]> streamNarration(String text) {
        // TextToSpeechModel 继承自 StreamingTextToSpeechModel
        return textToSpeechModel.stream(text);
    }

    public Flux<TextToSpeechResponse> streamWithMetadata(String text, TextToSpeechOptions options) {
        TextToSpeechPrompt prompt = new TextToSpeechPrompt(text, options);
        return textToSpeechModel.stream(prompt);
    }
}
```

### REST 控制器示例 {#_rest_controller_example}

使用与提供商无关的 TTS 构建 REST API：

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

### 将流作为阻塞式 `InputStream` 消费 {#streaming-consume-inputstream}

某些 API 仅接受 `java.io.InputStream` 而不是响应式 `Flux`。
音频播放库或使用阻塞 I/O 增量写入磁盘的代码就是典型的例子。
将 `Flux<byte[]>` 桥接为 `InputStream` 非常简单，但有必要明确说明此类桥接实际能提供哪些保证。

设计良好的桥接应该每次从 `Flux` 请求一个数据块（chunk），这样它在 `InputStream` 消费者已读取的内容之前所缓冲的已接收数据块绝不会超过一个。
它还应该在 `InputStream` 在到达流末尾之前关闭时取消底层订阅，这样过早停止的消费者（例如中止播放）就能立即释放提供商连接，而不是让其继续运行直至响应正常结束。
基于 `Flux#toIterable()` 构建的桥接无法提供第二种特性，因为它的迭代器没有暴露取消订阅的方法。
通过 `reactor.core.publisher.BaseSubscriber` 进行桥接可以同时兼顾这两种特性：从 `hookOnNext` 中一次请求一个元素，并在 `close()` 中通过 `Subscriber.dispose()` 取消订阅。

暂停 `InputStream` 消费者确实会向客户端使用 HTTP/2 的提供商（如 OpenAI）传递真正的背压（backpressure）。
底层传输层 OkHttp 只有在应用程序代码实际读取缓冲字节后，才会发送告知服务器发送更多数据的 `WINDOW_UPDATE` 帧，因此停滞的消费者最终会让服务器停止在该连接上发送进一步的数据。
这种效果是真实存在的，但粒度较粗：只有在累积了整个 HTTP/2 流控制窗口大小的未读数据（通常为数十 KB）后才会生效，而不是在出现单个未读数据块后立刻生效。
此外，它仅能保证传输层停止发送；当发送缓冲区填满时，特定提供商的后端是否会真正放缓生成音频的速度，而不是在服务器端继续缓冲，这取决于具体提供商，且无法由客户端桥接进行控制或验证。

::: tip
完整且经过测试的参考实现 `FluxInputStream` 可在 `spring-ai-openai` 模块&#8217;的测试源码中的 `OpenAiAudioSpeechModelIT` 中找到。
:::

### 基于配置的提供商选择 {#_configuration_based_provider_selection}

使用 Spring profile 或属性在不同提供商之间切换：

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

然后激活所需的提供商：

```bash
# 使用 OpenAI
java -jar app.jar --spring.profiles.active=openai

# 使用 ElevenLabs
java -jar app.jar --spring.profiles.active=elevenlabs
```

### 使用可移植选项 {#_using_portable_options}

为了获得最大的可移植性，仅使用通用 `TextToSpeechOptions` 接口的方法：

```java
@Service
public class PortableNarrationService {

    private final TextToSpeechModel textToSpeechModel;

    public PortableNarrationService(TextToSpeechModel textToSpeechModel) {
        this.textToSpeechModel = textToSpeechModel;
    }

    public byte[] createPortableNarration(String text) {
        // 使用提供商的默认选项以实现最大的可移植性
        TextToSpeechOptions options = textToSpeechModel.getOptions();
        TextToSpeechPrompt prompt = new TextToSpeechPrompt(text, options);
        TextToSpeechResponse response = textToSpeechModel.call(prompt);
        return response.getResult().getOutput();
    }
}
```

### 使用特定于提供商的功能 {#_working_with_provider_specific_features}

当你需要使用特定于提供商的功能时，仍可以在保持代码库可移植性的同时使用它们：

```java
@Service
public class FlexibleNarrationService {

    private final TextToSpeechModel textToSpeechModel;

    public FlexibleNarrationService(TextToSpeechModel textToSpeechModel) {
        this.textToSpeechModel = textToSpeechModel;
    }

    public byte[] narrate(String text, TextToSpeechOptions baseOptions) {
        TextToSpeechOptions options = baseOptions;

        // 如果可用，应用特定于提供商的优化
        if (textToSpeechModel instanceof OpenAiAudioSpeechModel) {
            options = OpenAiAudioSpeechOptions.builder()
                .merge(baseOptions)
                .model("gpt-4o-mini-tts")  // OpenAI 专属模型
                .speed(1.0)
                .build();
        } else if (textToSpeechModel instanceof ElevenLabsTextToSpeechModel) {
            // 此处可添加 ElevenLabs 专属选项
        }

        TextToSpeechPrompt prompt = new TextToSpeechPrompt(text, options);
        TextToSpeechResponse response = textToSpeechModel.call(prompt);
        return response.getResult().getOutput();
    }
}
```

### 编写可移植代码的最佳做法 {#_best_practices_for_portable_code}

1. ***依赖接口***：始终注入 `TextToSpeechModel` 而不是具体实现
2. ***使用通用选项***：坚持使用 `TextToSpeechOptions` 接口方法以实现最大的可移植性
3. ***妥善处理元数据***：不同的提供商返回不同的元数据；请采用通用方式进行处理
4. ***使用多个提供商进行测试***：确保你的代码至少可以在两个 TTS 提供商上正常工作
5. ***记录对提供商的假设***：如果你依赖于特定提供商的行为，请明确记录在文档中

## 特定于提供商的功能 {#_provider_specific_features}

虽然共享接口提供了可移植性，但每个提供商还通过特定于提供商的选项类（例如 `OpenAiAudioSpeechOptions`、`ElevenLabsTextToSpeechOptions`）提供专有功能。
这些类实现了 `TextToSpeechOptions` 接口，同时添加了特定于提供商的功能。