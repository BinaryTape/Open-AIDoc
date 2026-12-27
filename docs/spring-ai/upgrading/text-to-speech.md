# 迁移到通用 Text-to-Speech API

如果你正在从已弃用的 `SpeechModel` 和 `SpeechPrompt` 类进行升级，本指南将为你提供迁移到新通用接口的详细说明。

## 破坏性变更摘要 {#_breaking_changes_summary}

本次迁移包含以下破坏性变更：

1. ***已移除的类***：已从 `org.springframework.ai.openai.audio.speech` 软件包中移除 6 个已弃用的类
2. ***软件包变更***：核心 TTS 类已移动到 `org.springframework.ai.audio.tts` 软件包
3. ***类型变更***：在所有 OpenAI TTS 组件中，`speed` 形参已从 `Float` 更改为 `Double`
4. ***接口层次结构***：`TextToSpeechModel` 现在扩展了 `StreamingTextToSpeechModel`

## 类映射参考 {#_class_mapping_reference}

| 已弃用（已移除） | 新接口 |
| --- | --- |
| `SpeechModel` | `TextToSpeechModel` |
| `StreamingSpeechModel` | `StreamingTextToSpeechModel` |
| `SpeechPrompt` | `TextToSpeechPrompt` |
| `SpeechResponse` | `TextToSpeechResponse` |
| `SpeechMessage` | `TextToSpeechMessage` |
| `Speech`（位于 `org.springframework.ai.openai.audio.speech`） | `Speech`（位于 `org.springframework.ai.audio.tts`） |

## 分步迁移说明 {#_step_by_step_migration_instructions}

### 第 1 步：更新导入 {#_step_1_update_imports}

将所有从旧 `org.springframework.ai.openai.audio.speech` 软件包的导入替换为新的通用接口：

```text
Find:    import org.springframework.ai.openai.audio.speech.SpeechModel;
Replace: import org.springframework.ai.audio.tts.TextToSpeechModel;

Find:    import org.springframework.ai.openai.audio.speech.StreamingSpeechModel;
Replace: import org.springframework.ai.audio.tts.StreamingTextToSpeechModel;

Find:    import org.springframework.ai.openai.audio.speech.SpeechPrompt;
Replace: import org.springframework.ai.audio.tts.TextToSpeechPrompt;

Find:    import org.springframework.ai.openai.audio.speech.SpeechResponse;
Replace: import org.springframework.ai.audio.tts.TextToSpeechResponse;

Find:    import org.springframework.ai.openai.audio.speech.SpeechMessage;
Replace: import org.springframework.ai.audio.tts.TextToSpeechMessage;

Find:    import org.springframework.ai.openai.audio.speech.Speech;
Replace: import org.springframework.ai.audio.tts.Speech;
```

### 第 2 步：更新类型引用 {#_step_2_update_type_references}

替换代码中的所有类型引用：

```text
Find:    SpeechModel
Replace: TextToSpeechModel

Find:    StreamingSpeechModel
Replace: StreamingTextToSpeechModel

Find:    SpeechPrompt
Replace: TextToSpeechPrompt

Find:    SpeechResponse
Replace: TextToSpeechResponse

Find:    SpeechMessage
Replace: TextToSpeechMessage
```

### 第 3 步：更新 speed 形参 (Float → Double) {#_step_3_update_speed_parameter_float_double}

`speed` 形参已从 `Float` 更改为 `Double`。
请更新所有出现的位置：

```text
Find:    .speed(1.0f)
Replace: .speed(1.0)

Find:    .speed(0.5f)
Replace: .speed(0.5)

Find:    Float speed
Replace: Double speed
```

如果你有包含 Float 值的序列化数据或配置文件，也需要一并更新：

```json
// 变更前
{
  "speed": 1.0
}

// 变更后（JSON 无需更改代码，但请注意 Java 中的类型变更）
{
  "speed": 1.0
}
```

### 第 4 步：更新 Bean 声明 {#_step_4_update_bean_declarations}

如果你使用了 Spring Boot 自动配置或手动 Bean 定义：

```java
// 变更前
@Bean
public SpeechModel speechModel(OpenAiAudioApi audioApi) {
    return new OpenAiAudioSpeechModel(audioApi);
}

// 变更后
@Bean
public TextToSpeechModel textToSpeechModel(OpenAiAudioApi audioApi) {
    return new OpenAiAudioSpeechModel(audioApi);
}
```

## 代码迁移示例 {#_code_migration_examples}

### 示例 1：基本文本转语音转换 {#_example_1_basic_text_to_speech_conversion}

***变更前（已弃用）：***

```java
import org.springframework.ai.openai.audio.speech.*;

@Service
public class OldNarrationService {

    private final SpeechModel speechModel;

    public OldNarrationService(SpeechModel speechModel) {
        this.speechModel = speechModel;
    }

    public byte[] createNarration(String text) {
        SpeechPrompt prompt = new SpeechPrompt(text);
        SpeechResponse response = speechModel.call(prompt);
        return response.getResult().getOutput();
    }
}
```

***变更后（使用通用接口）：***

```java
import org.springframework.ai.audio.tts.*;
import org.springframework.ai.openai.OpenAiAudioSpeechModel;

@Service
public class NarrationService {

    private final TextToSpeechModel textToSpeechModel;

    public NarrationService(TextToSpeechModel textToSpeechModel) {
        this.textToSpeechModel = textToSpeechModel;
    }

    public byte[] createNarration(String text) {
        TextToSpeechPrompt prompt = new TextToSpeechPrompt(text);
        TextToSpeechResponse response = textToSpeechModel.call(prompt);
        return response.getResult().getOutput();
    }
}
```

### 示例 2：带有自定义选项的文本转语音 {#_example_2_text_to_speech_with_custom_options}

***变更前（已弃用）：***

```java
import org.springframework.ai.openai.audio.speech.*;
import org.springframework.ai.openai.api.OpenAiAudioApi;

SpeechModel model = new OpenAiAudioSpeechModel(audioApi);

OpenAiAudioSpeechOptions options = OpenAiAudioSpeechOptions.builder()
    .model("tts-1")
    .voice(OpenAiAudioApi.SpeechRequest.Voice.NOVA)
    .speed(1.0f)  // Float 值
    .responseFormat(OpenAiAudioApi.SpeechRequest.AudioResponseFormat.MP3)
    .build();

SpeechPrompt prompt = new SpeechPrompt("Hello, world!", options);
SpeechResponse response = model.call(prompt);
byte[] audio = response.getResult().getOutput();
```

***变更后（使用通用接口）：***

```java
import org.springframework.ai.audio.tts.*;
import org.springframework.ai.openai.OpenAiAudioSpeechModel;
import org.springframework.ai.openai.OpenAiAudioSpeechOptions;
import org.springframework.ai.openai.api.OpenAiAudioApi;

TextToSpeechModel model = new OpenAiAudioSpeechModel(audioApi);

OpenAiAudioSpeechOptions options = OpenAiAudioSpeechOptions.builder()
    .model("tts-1")
    .voice(OpenAiAudioApi.SpeechRequest.Voice.NOVA)
    .speed(1.0)  // Double 值
    .responseFormat(OpenAiAudioApi.SpeechRequest.AudioResponseFormat.MP3)
    .build();

TextToSpeechPrompt prompt = new TextToSpeechPrompt("Hello, world!", options);
TextToSpeechResponse response = model.call(prompt);
byte[] audio = response.getResult().getOutput();
```

### 示例 3：流式文本转语音 {#_example_3_streaming_text_to_speech}

***变更前（已弃用）：***

```java
import org.springframework.ai.openai.audio.speech.*;
import reactor.core.publisher.Flux;

StreamingSpeechModel model = new OpenAiAudioSpeechModel(audioApi);
SpeechPrompt prompt = new SpeechPrompt("Stream this text");

Flux<SpeechResponse> stream = model.stream(prompt);
stream.subscribe(response -> {
    byte[] audioChunk = response.getResult().getOutput();
    // 处理音频块
});
```

***变更后（使用通用接口）：***

```java
import org.springframework.ai.audio.tts.*;
import org.springframework.ai.openai.OpenAiAudioSpeechModel;
import reactor.core.publisher.Flux;

TextToSpeechModel model = new OpenAiAudioSpeechModel(audioApi);
TextToSpeechPrompt prompt = new TextToSpeechPrompt("Stream this text");

Flux<TextToSpeechResponse> stream = model.stream(prompt);
stream.subscribe(response -> {
    byte[] audioChunk = response.getResult().getOutput();
    // 处理音频块
});
```

### 示例 4：使用 Spring Boot 进行依赖注入 {#_example_4_dependency_injection_with_spring_boot}

***变更前（已弃用）：***

```java
@RestController
public class OldSpeechController {

    private final SpeechModel speechModel;

    @Autowired
    public OldSpeechController(SpeechModel speechModel) {
        this.speechModel = speechModel;
    }

    @PostMapping("/narrate")
    public ResponseEntity<byte[]> narrate(@RequestBody String text) {
        SpeechPrompt prompt = new SpeechPrompt(text);
        SpeechResponse response = speechModel.call(prompt);
        return ResponseEntity.ok()
            .contentType(MediaType.parseMediaType("audio/mpeg"))
            .body(response.getResult().getOutput());
    }
}
```

***变更后（使用通用接口）：***

```java
@RestController
public class SpeechController {

    private final TextToSpeechModel textToSpeechModel;

    @Autowired
    public SpeechController(TextToSpeechModel textToSpeechModel) {
        this.textToSpeechModel = textToSpeechModel;
    }

    @PostMapping("/narrate")
    public ResponseEntity<byte[]> narrate(@RequestBody String text) {
        TextToSpeechPrompt prompt = new TextToSpeechPrompt(text);
        TextToSpeechResponse response = textToSpeechModel.call(prompt);
        return ResponseEntity.ok()
            .contentType(MediaType.parseMediaType("audio/mpeg"))
            .body(response.getResult().getOutput());
    }
}
```

## Spring Boot 配置变更 {#_spring_boot_configuration_changes}

Spring Boot 自动配置属性保持不变。
你的 `application.properties` 或 `application.yml` 文件无需进行任何更改。

但是，如果你包含显式 Bean 引用或限定符（qualifier），请对其进行更新：

```java
// 变更前
@Qualifier("speechModel")

// 变更后
@Qualifier("textToSpeechModel")
```

## 迁移优势 {#_benefits_of_the_migration}

- ***可移植性***：编写一次代码，即可在 OpenAI、ElevenLabs 或其他 TTS 提供商之间轻松切换
- ***一致性***：与 ChatModel 及其他 Spring AI 抽象采用相同的模式
- ***类型安全***：通过规范的接口实现改进了类型层次结构
- ***面向未来***：新的 TTS 提供商将自动与你现有的代码协同工作
- ***标准化***：所有 TTS 提供商的 speed 形参均统一采用 `Double` 类型

## 常见迁移问题与解决方案 {#_common_migration_issues_and_solutions}

### 问题 1：编译错误 - 找不到符号 SpeechModel {#_issue_1_compilation_error_cannot_find_symbol_speechmodel}

***错误：***

```
error: cannot find symbol SpeechModel
```

***解决方案：*** 按照第 1 步中的说明更新导入，将 `SpeechModel` 更改为 `TextToSpeechModel`。

### 问题 2：类型不匹配 - 无法将 Float 转换为 Double {#_issue_2_type_mismatch_float_cannot_be_converted_to_double}

***错误：***

```
error: incompatible types: float cannot be converted to Double
```

***解决方案：*** 移除浮点字面量中的 `f` 后缀（例如，将 `1.0f` 更改为 `1.0`）。

### 问题 3：运行时 Bean 创建错误 {#_issue_3_bean_creation_error_at_runtime}

***错误：***

```
NoSuchBeanDefinitionException: No qualifying bean of type 'SpeechModel'
```

***解决方案：*** 更新你的依赖注入，改用 `TextToSpeechModel` 代替 `SpeechModel`。