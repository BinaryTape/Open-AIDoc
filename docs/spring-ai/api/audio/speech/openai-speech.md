# OpenAI 文本转语音 (TTS)

## 简介 {#_introduction}

Audio API 提供了基于 OpenAI 的 TTS（文本转语音）模型的 speech 端点，使用户能够：

- 朗读编写的博客文章。
- 生成多种语言的语音音频。
- 使用流式传输提供实时音频输出。

::: info
从版本 `2.0.0-M5` 开始，Spring AI 在底层对所有 OpenAI 模型使用官方的 `openai-java` SDK。此过渡应是无缝的，对于 OpenAI API 属性和构建器的现有用户不会产生任何破坏性变更。如果您发现任何问题，请在 [Spring AI GitHub Issues](https://github.com/spring-projects/spring-ai/issues) 上向我们报告。
:::

## 前提条件 {#_prerequisites}

1. 创建 OpenAI 帐户并获取 API 密钥。您可以在 [OpenAI 注册页面](https://platform.openai.com/signup) 注册，并在 [API 密钥页面](https://platform.openai.com/account/api-keys) 生成 API 密钥。
2. 将 `spring-ai-openai` 依赖项添加到项目的构建文件中。有关更多信息，请参阅[依赖项管理](../../../getting-started.md#dependency-management)部分。

## 自动配置 {#_auto_configuration}

::: info
Spring AI 的自动配置、Starter 模块的工件名称发生了重大变化。
有关更多信息，请参阅[升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

Spring AI 为 OpenAI 文本转语音客户端提供 Spring Boot 自动配置。
要启用它，请将以下依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

或者添加到 Gradle 的 `build.gradle` 构建文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-openai'
}
```

::: tip
请参阅[依赖项管理](../../../getting-started.md#dependency-management)部分，将 Spring AI BOM 添加到您的构建文件中。
:::

## 语音属性 {#_speech_properties}

### 连接属性 {#_connection_properties}

前缀 `spring.ai.openai` 用作可让您连接到 OpenAI 的属性前缀。

<table>
<tbody>
<tr>
<td>

属性

</td>
<td>

说明

</td>
<td>

默认值

</td>
</tr>
<tr>
<td>

spring.ai.openai.base-url

</td>
<td>

要连接的 URL

</td>
<td>

[api.openai.com](https://api.openai.com)

</td>
</tr>
<tr>
<td>

spring.ai.openai.api-key

</td>
<td>

API 密钥

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.openai.organization-id

</td>
<td>

可选项，您可以指定用于 API 请求的组织。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.openai.project-id

</td>
<td>

可选项，您可以指定用于 API 请求的项目。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.openai.timeout

</td>
<td>

OpenAI 客户端的请求超时时间。

</td>
<td>

60 sec.

</td>
</tr>
<tr>
<td>

spring.ai.openai.max-retries

</td>
<td>

OpenAI 客户端的最大重试次数。

</td>
<td>

3

</td>
</tr>
<tr>
<td>

spring.ai.openai.proxy

</td>
<td>

OpenAI 客户端的代理设置。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.openai.custom-headers

</td>
<td>

要添加到 OpenAI 客户端请求中的自定义 HTTP 请求头。

</td>
<td>

empty

</td>
</tr>
<tr>
<td>

spring.ai.openai.connection-pool-metrics-enabled

</td>
<td>

是否为底层 OkHttp 客户端启用连接池指标。

</td>
<td>

false

</td>
</tr>
</tbody>
</table>

::: tip
对于属于多个组织（或者通过其旧版用户 API 密钥访问其项目）的用户，可以选择指定用于 API 请求的组织和项目。
来自这些 API 请求的用量将计为指定组织和项目的用量。
:::

### 配置属性 {#_configuration_properties}

::: info
音频语音自动配置的启用和禁用现在通过前缀为 `spring.ai.model.audio.speech` 的顶层属性进行配置。

若要启用，`spring.ai.model.audio.speech=openai`（默认处于启用状态）

若要禁用，`spring.ai.model.audio.speech=none`（或任何不匹配 openai 的值）

进行此项更改是为了支持配置多种模型。
:::

前缀 `spring.ai.openai.audio.speech` 用作可让您配置 OpenAI 文本转语音客户端的属性前缀。

| 属性 | 说明 | 默认值 |
| --- | --- | --- |
| spring.ai.model.audio.speech | 启用音频语音模型 | openai |
| spring.ai.openai.audio.speech.base-url | 要连接的 URL | [api.openai.com](https://api.openai.com) |
| spring.ai.openai.audio.speech.api-key | API 密钥 | - |
| spring.ai.openai.audio.speech.organization-id | 可选项，您可以指定用于 API 请求的组织。 | - |
| spring.ai.openai.audio.speech.project-id | 可选项，您可以指定用于 API 请求的项目。 | - |
| spring.ai.openai.audio.speech.model | 用于生成音频的模型 ID。可用模型：`gpt-4o-mini-tts`（默认，针对速度和成本进行了优化）、`gpt-4o-tts`（更高质量）、`tts-1`（旧版，针对速度进行了优化）或 `tts-1-hd`（旧版，针对质量进行了优化）。 | gpt-4o-mini-tts |
| spring.ai.openai.audio.speech.voice | 用于合成的声音。对于 OpenAI 的 TTS API，为所选模型可用的声音之一：alloy、echo、fable、onyx、nova 和 shimmer。 | alloy |
| spring.ai.openai.audio.speech.response-format | 音频输出的格式。支持的格式有 mp3、opus、aac、flac、wav 和 pcm。 | mp3 |
| spring.ai.openai.audio.speech.speed | 语音合成的速度。可接受的范围是 0.25（最慢）到 4.0（最快）。 | 1.0 |
| spring.ai.openai.audio.speech.instructions | 语音呈现的控制指令（例如语调、语速）。仅由诸如 `gpt-4o-mini-tts` 的模型支持；`tts-1` 和 `tts-1-hd` 会忽略此项。 | - |

::: info
您可以重写通用的 `spring.ai.openai.base-url`、`spring.ai.openai.api-key`、`spring.ai.openai.organization-id` 和 `spring.ai.openai.project-id` 属性。
如果设置了 `spring.ai.openai.audio.speech.base-url`、`spring.ai.openai.audio.speech.api-key`、`spring.ai.openai.audio.speech.organization-id` 和 `spring.ai.openai.audio.speech.project-id` 属性，它们将优先于通用属性。
如果您想针对不同的模型和不同的模型端点使用不同的 OpenAI 帐户，这将非常有用。
:::

::: tip
所有以 `spring.ai.openai.audio.speech` 为前缀的属性都可以在运行时重写。
:::

## 运行时选项 {#speech-options}

`OpenAiAudioSpeechOptions` 类提供了在发出文本转语音请求时要使用的选项。
启动时，将使用 `spring.ai.openai.audio.speech` 指定的选项，但您可以在运行时重写这些选项。

`OpenAiAudioSpeechOptions` 类实现了 `TextToSpeechOptions` 接口，同时提供了通用选项与特定于 OpenAI 的配置选项。

例如：

```java
OpenAiAudioSpeechOptions speechOptions = OpenAiAudioSpeechOptions.builder()
    .model("gpt-4o-mini-tts")
    .voice(OpenAiAudioApi.SpeechRequest.Voice.ALLOY)
    .responseFormat(OpenAiAudioApi.SpeechRequest.AudioResponseFormat.MP3)
    .speed(1.0)
    .instructions("Friendly; warm tone; natural pauses")
    .build();

TextToSpeechPrompt speechPrompt = new TextToSpeechPrompt("Hello, this is a text-to-speech example.", speechOptions);
TextToSpeechResponse response = openAiAudioSpeechModel.call(speechPrompt);
```

## 手动配置 {#_manual_configuration}

将 `spring-ai-openai` 依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-openai</artifactId>
</dependency>
```

或者添加到 Gradle 的 `build.gradle` 构建文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-openai'
}
```

::: tip
请参阅[依赖项管理](../../../getting-started.md#dependency-management)部分，将 Spring AI BOM 添加到您的构建文件中。
:::

接下来，创建一个 `OpenAiAudioSpeechModel`：

```java
var openAiAudioApi = new OpenAiAudioApi()
    .apiKey(System.getenv("OPENAI_API_KEY"))
    .build();

var openAiAudioSpeechModel = new OpenAiAudioSpeechModel(openAiAudioApi);

var speechOptions = OpenAiAudioSpeechOptions.builder()
    .responseFormat(OpenAiAudioApi.SpeechRequest.AudioResponseFormat.MP3)
    .speed(1.0)
    .model(OpenAiAudioApi.TtsModel.GPT_4_O_MINI_TTS.value)
    .build();

var speechPrompt = new TextToSpeechPrompt("Hello, this is a text-to-speech example.", speechOptions);
TextToSpeechResponse response = openAiAudioSpeechModel.call(speechPrompt);

// 访问元数据（速率限制信息）
OpenAiAudioSpeechResponseMetadata metadata = (OpenAiAudioSpeechResponseMetadata) response.getMetadata();

byte[] responseAsBytes = response.getResult().getOutput();
```

## 实时音频流式传输 {#_streaming_real_time_audio}

Speech API 支持使用分块传输编码进行实时音频流式传输。这意味着在完整文件生成完毕并变为可用之前，音频就可以开始播放。

`OpenAiAudioSpeechModel` 实现了 `StreamingTextToSpeechModel` 接口，同时提供标准与流式处理能力。

```java
var openAiAudioApi = new OpenAiAudioApi()
    .apiKey(System.getenv("OPENAI_API_KEY"))
    .build();

var openAiAudioSpeechModel = new OpenAiAudioSpeechModel(openAiAudioApi);

OpenAiAudioSpeechOptions speechOptions = OpenAiAudioSpeechOptions.builder()
    .voice(OpenAiAudioApi.SpeechRequest.Voice.ALLOY)
    .speed(1.0)
    .responseFormat(OpenAiAudioApi.SpeechRequest.AudioResponseFormat.MP3)
    .model(OpenAiAudioApi.TtsModel.GPT_4_O_MINI_TTS.value)
    .build();

TextToSpeechPrompt speechPrompt = new TextToSpeechPrompt("Today is a wonderful day to build something people love!", speechOptions);

Flux<TextToSpeechResponse> responseStream = openAiAudioSpeechModel.stream(speechPrompt);

// 您也可以直接流式传输原始音频字节
Flux<byte[]> audioByteStream = openAiAudioSpeechModel.stream("Hello, world!");
```

流的每个元素最多携带 8 KB 的音频数据，这是 `OpenAiAudioSpeechModel` 从底层 HTTP 响应拉取字节时使用的内部读取缓冲区大小；分块可以小于该大小，具体取决于每次读取时从 OpenAI 处已到达的数据量。

::: tip
如果您需要将此流交给仅接受阻塞 `java.io.InputStream` 的 API，请参阅[将流作为阻塞 InputStream 使用](./speech.md#streaming-consume-inputstream)，了解重要实践及经过测试的参考实现。
:::

每个打开的流都会在整个响应期间占用一个线程，因此 `OpenAiAudioSpeechModel` 在专用的弹性受限调度器上运行流式传输，而不是使用 Reactor 共享的 `Schedulers.boundedElastic()`，从而避免大量的语音流式传输负载导致应用程序中其他位置无关的阻塞任务饥饿。
您可以通过 `OpenAiAudioSpeechModel.builder().streamScheduler(customScheduler)` 进行重写，以便在组件之间共享调度器，或针对预期的并发流负载调整线程池大小。

## 自定义 HTTP 客户端 {#_customizing_the_http_client}

Spring AI 在底层使用官方的 `openai-java` SDK，并通过由 `SpringAiOpenAiHttpClient.Builder` 构建的自定义 OkHttp 客户端来配置其 HTTP 传输。
您可以通过公开一个或多个 `OpenAiHttpClientBuilderCustomizer` bean，在创建底层 `OkHttpClient` 之前拦截该构建器。
每个定制器都会接收用于每个 OpenAI 模型（chat、embedding、image、audio、moderation）的相同构建器，因此该自定义设置将统一应用。

```java
@FunctionalInterface
public interface OpenAiHttpClientBuilderCustomizer {
    void customize(SpringAiOpenAiHttpClient.Builder builder);
}
```

典型用例包括：

- 注册 OkHttp `Interceptor` 实例（身份验证、传递请求头、自定义日志记录）；
- 替换分发器 `ExecutorService`（例如，通过虚拟线程路由异步 I/O）；
- 配置构建器公开的代理、SSL、主机名验证或连接池大小。

当存在多个定制器时，它们会按照 `@Order` / `Ordered` 的顺序在 Spring AI 自身的默认设置之后应用，因此用户代码优先。

通过 `OpenAi*Model.Builder` 手动装配模型时也可以使用相同的钩子：

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder().model("gpt-4o").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```

## 迁移指南 {#_migration_guide}

如果您要从已弃用的 `SpeechModel` 和 `SpeechPrompt` 类进行升级，本指南将提供迁移到新共享接口的详细说明。

### 破坏性变更摘要 {#_breaking_changes_summary}

本次迁移包含以下破坏性变更：

1. ***移除的类***：已从 `org.springframework.ai.openai.audio.speech` 包中移除 6 个已弃用的类
2. ***包变更***：核心 TTS 类已移动到 `org.springframework.ai.audio.tts` 包
3. ***类型变更***：所有 OpenAI TTS 组件中的 `speed` 形参从 `Float` 更改为 `Double`
4. ***接口层次结构***：`TextToSpeechModel` 现在继承了 `StreamingTextToSpeechModel`

### 类映射参考 {#_class_mapping_reference}

| 已弃用（已移除） | 新接口 |
| --- | --- |
| `SpeechModel` | `TextToSpeechModel` |
| `StreamingSpeechModel` | `StreamingTextToSpeechModel` |
| `SpeechPrompt` | `TextToSpeechPrompt` |
| `SpeechResponse` | `TextToSpeechResponse` |
| `SpeechMessage` | `TextToSpeechMessage` |
| `Speech`（在 `org.springframework.ai.openai.audio.speech` 中） | `Speech`（在 `org.springframework.ai.audio.tts` 中） |

### 逐步迁移说明 {#_step_by_step_migration_instructions}

#### 步骤 1：更新导入 {#_step_1_update_imports}

将旧 `org.springframework.ai.openai.audio.speech` 包中的所有导入替换为新的共享接口：

```text
查找：    import org.springframework.ai.openai.audio.speech.SpeechModel;
替换为： import org.springframework.ai.audio.tts.TextToSpeechModel;

查找：    import org.springframework.ai.openai.audio.speech.StreamingSpeechModel;
替换为： import org.springframework.ai.audio.tts.StreamingTextToSpeechModel;

查找：    import org.springframework.ai.openai.audio.speech.SpeechPrompt;
替换为： import org.springframework.ai.audio.tts.TextToSpeechPrompt;

查找：    import org.springframework.ai.openai.audio.speech.SpeechResponse;
替换为： import org.springframework.ai.audio.tts.TextToSpeechResponse;

查找：    import org.springframework.ai.openai.audio.speech.SpeechMessage;
替换为： import org.springframework.ai.audio.tts.TextToSpeechMessage;

查找：    import org.springframework.ai.openai.audio.speech.Speech;
替换为： import org.springframework.ai.audio.tts.Speech;
```

#### 步骤 2：更新类型引用 {#_step_2_update_type_references}

替换代码中的所有类型引用：

```text
查找：    SpeechModel
替换为： TextToSpeechModel

查找：    StreamingSpeechModel
替换为： StreamingTextToSpeechModel

查找：    SpeechPrompt
替换为： TextToSpeechPrompt

查找：    SpeechResponse
替换为： TextToSpeechResponse

查找：    SpeechMessage
替换为： TextToSpeechMessage
```

#### 步骤 3：更新 Speed 形参 (Float → Double) {#_step_3_update_speed_parameter_float_double}

`speed` 形参已从 `Float` 更改为 `Double`。更新所有出现的位置：

```text
查找：    .speed(1.0f)
替换为： .speed(1.0)

查找：    .speed(0.5f)
替换为： .speed(0.5)

查找：    Float speed
替换为： Double speed
```

如果您包含带有 Float 值的序列化数据或配置文件，也需要对它们进行更新：

```json
// 之前
{
  "speed": 1.0
}

// 之后（对于 JSON 不需要修改代码，但需注意 Java 中的类型变化）
{
  "speed": 1.0
}
```

#### 步骤 4：更新 Bean 声明 {#_step_4_update_bean_declarations}

如果您有 Spring Boot 自动配置或手动 bean 定义：

```java
// 之前
@Bean
public SpeechModel speechModel(OpenAiAudioApi audioApi) {
    return new OpenAiAudioSpeechModel(audioApi);
}

// 之后
@Bean
public TextToSpeechModel textToSpeechModel(OpenAiAudioApi audioApi) {
    return new OpenAiAudioSpeechModel(audioApi);
}
```

### 代码迁移示例 {#_code_migration_examples}

#### 示例 1：基本文本转语音转换 {#_example_1_basic_text_to_speech_conversion}

***之前（已弃用）：***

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

***之后（使用共享接口）：***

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

#### 示例 2：带有自定义选项的文本转语音 {#_example_2_text_to_speech_with_custom_options}

***之前（已弃用）：***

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

***之后（使用共享接口）：***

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

#### 示例 3：流式文本转语音 {#_example_3_streaming_text_to_speech}

***之前（已弃用）：***

```java
import org.springframework.ai.openai.audio.speech.*;
import reactor.core.publisher.Flux;

StreamingSpeechModel model = new OpenAiAudioSpeechModel(audioApi);
SpeechPrompt prompt = new SpeechPrompt("Stream this text");

Flux<SpeechResponse> stream = model.stream(prompt);
stream.subscribe(response -> {
    byte[] audioChunk = response.getResult().getOutput();
    // 处理音频分块
});
```

***之后（使用共享接口）：***

```java
import org.springframework.ai.audio.tts.*;
import org.springframework.ai.openai.OpenAiAudioSpeechModel;
import reactor.core.publisher.Flux;

TextToSpeechModel model = new OpenAiAudioSpeechModel(audioApi);
TextToSpeechPrompt prompt = new TextToSpeechPrompt("Stream this text");

Flux<TextToSpeechResponse> stream = model.stream(prompt);
stream.subscribe(response -> {
    byte[] audioChunk = response.getResult().getOutput();
    // 处理音频分块
});
```

#### 示例 4：结合 Spring Boot 的依赖注入 {#_example_4_dependency_injection_with_spring_boot}

***之前（已弃用）：***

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

***之后（使用共享接口）：***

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

### Spring Boot 配置变更 {#_spring_boot_configuration_changes}

Spring Boot 自动配置属性保持不变。您的 `application.properties` 或 `application.yml` 文件不需要做任何修改。

但是，如果您有显式的 bean 引用或限定符，请更新它们：

```java
// 之前
@Qualifier("speechModel")

// 之后
@Qualifier("textToSpeechModel")
```

### 迁移带来的优势 {#_benefits_of_the_migration}

- ***可移植性***：编写一次代码，轻松在 OpenAI、ElevenLabs 或其他 TTS 提供商之间切换
- ***一致性***：与 ChatModel 以及其他 Spring AI 抽象保持相同的模式
- ***类型安全***：通过规范的接口实现改进了类型层次结构
- ***面向未来***：新的 TTS 提供商将自动与您的现有代码协同工作
- ***标准化***：在所有 TTS 提供商中为 speed 形参统一使用 `Double` 类型

### 常见迁移问题与解决方案 {#_common_migration_issues_and_solutions}

#### 问题 1：编译错误 - 找不到符号 SpeechModel {#_issue_1_compilation_error_cannot_find_symbol_speechmodel}

***错误：***

```
error: cannot find symbol SpeechModel
```

***解决方案：*** 按照步骤 1 中所述更新导入，将 `SpeechModel` 更改为 `TextToSpeechModel`。

#### 问题 2：类型不匹配 - float 无法转换为 Double {#_issue_2_type_mismatch_float_cannot_be_converted_to_double}

***错误：***

```
error: incompatible types: float cannot be converted to Double
```

***解决方案：*** 移除浮点字面量中的 `f` 后缀（例如，将 `1.0f` 更改为 `1.0`）。

#### 问题 3：运行时 Bean 创建错误 {#_issue_3_bean_creation_error_at_runtime}

***错误：***

```
NoSuchBeanDefinitionException: No qualifying bean of type 'SpeechModel'
```

***解决方案：*** 更新您的依赖注入，使用 `TextToSpeechModel` 替代 `SpeechModel`。

## 示例代码 {#_example_code}

- [OpenAiAudioSpeechModelIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/audio/OpenAiAudioSpeechModelIT.java) 测试提供了有关如何使用该库的一些通用示例。