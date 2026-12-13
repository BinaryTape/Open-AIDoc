# 文本转语音 (TTS) API

Spring AI 通过 `TextToSpeechModel` 和 `StreamingTextToSpeechModel` 接口为文本转语音（Text-To-Speech，TTS）提供了统一的 API。这允许您编写可在不同 TTS 提供商之间通用的可移植代码。

## 支持的提供商 {#_supported_providers}

- [OpenAI 的 Speech API](./speech/openai-speech.md)
- [Eleven Labs 文本转语音 API](./speech/elevenlabs-speech.md)
- [Google GenAI 文本转语音 API](./speech/google-genai-speech.md)
- [Qxotic jinfer 文本转语音（本地，JVM 内）](./speech/jinfer-speech.md)

## 通用接口 {#_common_interface}

所有 TTS 提供商都实现了以下共享接口：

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
     * 流式传输带有元数据的文本转语音响应。
     */
    Flux<TextToSpeechResponse> stream(TextToSpeechPrompt prompt);

    /**
     * 流式传输给定文本的音频字节。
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

`TextToSpeechResponse` 类包含生成的音频和元数据：

```java
TextToSpeechResponse response = model.call(prompt);
byte[] audioBytes = response.getResult().getOutput();
TextToSpeechResponseMetadata metadata = response.getMetadata();
```

## 编写与提供商无关的代码 {#_writing_provider_agnostic_code}

共享 TTS 接口的关键优势之一是能够编写无需修改即可适用于任何 TTS 提供商的代码。实际使用的提供商（OpenAI、ElevenLabs 等）由您的 Spring Boot 配置决定，从而允许您在不更改应用程序代码的情况下切换提供商。

### 基本服务示例 {#_basic_service_example}

共享接口允许您编写适用于任何 TTS 提供商的代码：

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

该服务可与 OpenAI、ElevenLabs 或任何其他 TTS 提供商无缝协作，实际实现由您的 Spring Boot 配置决定。

### 高级示例：多提供商支持 {#_advanced_example_multi_provider_support}

您可以构建同时支持多个 TTS 提供商的应用程序：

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

### 音频流式传输示例 {#_streaming_audio_example}

共享接口还支持流式传输以进行实时音频生成：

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

某些 API 仅接受 `java.io.InputStream`，而不是响应式 `Flux`。
音频播放库或使用阻塞式 I/O 增量写入磁盘的代码都是典型的例子。
将 `Flux<byte[]>` 桥接为 `InputStream` 很直接，但有必要明确此类桥接实际保证了什么。

表现良好的桥接应该一次从 `Flux` 请求一个数据块，因此在 `InputStream` 消费者读取进度之前，其缓冲的已接收数据块绝不会超过一个。
当 `InputStream` 在到达流末尾之前关闭时，它还应该取消底层订阅；这样一来，提前停止的消费者（例如中止播放）会立即释放提供商连接，而不是让其继续运行直到响应本应自然完成。
基于 `Flux#toIterable()` 构建的桥接无法提供这第二项特性，因为其迭代器没有公开取消订阅的方法。
通过 `reactor.core.publisher.BaseSubscriber` 进行桥接可以同时获得这两种特性：在 `hookOnNext` 中一次请求一个元素，并在 `close()` 时通过 `Subscriber.dispose()` 进行取消。

暂停 `InputStream` 消费者确实会向客户端使用 HTTP/2 的提供商（如 OpenAI）传播真正的背压。
底层传输层 OkHttp 只有在应用程序代码实际读取了缓冲的字节后，才会发送告知服务器发送更多数据的 `WINDOW_UPDATE` 帧，因此停滞的消费者最终会阻止服务器在该连接上发送更多数据。
这种效果是真实的，但粒度较粗：它只有在累积了整整一个 HTTP/2 流控制窗口大小的未读数据（通常是数十 KB）后才会触发，而不是在单个未读数据块之后立即生效。
此外，它也仅保证传输层停止发送；给定提供商的后端在发送缓冲区填满后是否真的会减慢音频生成速度，而不是继续在服务端进行缓冲，这取决于具体的提供商，并不是客户端桥接能够控制或验证的。

::: tip
完整且经过测试的参考实现 `FluxInputStream` 位于 `spring-ai-openai` 模块的测试源代码中的 `OpenAiAudioSpeechModelIT` 内。
:::

### 基于配置的提供商选择 {#_configuration_based_provider_selection}

使用 Spring Profile 或属性在提供商之间切换：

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

然后激活所需的提供商：

```bash
# 使用 OpenAI
java -jar app.jar --spring.profiles.active=openai

# 使用 ElevenLabs
java -jar app.jar --spring.profiles.active=elevenlabs
```

### 使用通用选项 {#_using_portable_options}

为实现最大的可移植性，请仅使用通用的 `TextToSpeechOptions` 接口方法：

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

### 使用提供商专用特性 {#_working_with_provider_specific_features}

当您需要提供商专用特性时，仍然可以在保持代码库可移植性的同时使用它们：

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
                .from(baseOptions)
                .model("gpt-4o-tts")  // OpenAI 专有：使用高质量模型
                .speed(1.0)
                .build();
        } else if (textToSpeechModel instanceof ElevenLabsTextToSpeechModel) {
            // 此处可以添加 ElevenLabs 专用选项
        }

        TextToSpeechPrompt prompt = new TextToSpeechPrompt(text, options);
        TextToSpeechResponse response = textToSpeechModel.call(prompt);
        return response.getResult().getOutput();
    }
}
```

### 编写可移植代码的最佳做法 {#_best_practices_for_portable_code}

1. ***依赖接口***：始终注入 `TextToSpeechModel`，而不是具体的实现
2. ***使用通用选项***：坚持使用 `TextToSpeechOptions` 接口方法以实现最大的可移植性
3. ***优雅处理元数据***：不同提供商返回不同的元数据；请通用地处理它们
4. ***针对多个提供商进行测试***：确保您的代码至少适用于两个 TTS 提供商
5. ***记录对提供商的前提假设***：如果您依赖特定提供商的行为，请清晰地记录下来

## 提供商专用特性 {#_provider_specific_features}

虽然共享接口提供了可移植性，但每个提供商还通过特定于提供商的选项类（例如 `OpenAiAudioSpeechOptions`、`ElevenLabsSpeechOptions`）提供特定功能。这些类实现了 `TextToSpeechOptions` 接口，同时添加了特定于提供商的功能。