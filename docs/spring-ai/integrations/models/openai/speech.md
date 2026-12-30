# OpenAI 文本转语音 (TTS)

## 简介 {#_introduction}

Audio API 提供了基于 OpenAI TTS（文本转语音）模型的语音端点，让用户能够：

- 朗读书面博客文章。
- 生成多种语言的语音音频。
- 使用流式传输提供实时音频输出。

::: info
Spring AI 为所有 OpenAI 模型使用官方的 `openai-java` SDK。
如果您正在从使用 Spring AI OpenAI 客户端的版本升级，请参阅 [OpenAI Java SDK 迁移](../../../upgrading/spring-ai-2-0.md#_openai_java_sdk_transition)。
如有任何问题，请在 [Spring AI GitHub Issues](https://github.com/spring-projects/spring-ai/issues) 中报告。
:::

## 先决条件 {#_prerequisites}

1. 创建 OpenAI 帐户并获取 API 密钥。您可以在 [OpenAI 注册页面](https://platform.openai.com/signup)注册，并在 [API 密钥页面](https://platform.openai.com/account/api-keys)生成 API 密钥。
2. 将 `spring-ai-openai` 依赖项添加到项目的构建文件中。有关详细信息，请参阅[依赖管理](../../../get-started/project-setup.md#dependency-management)部分。

## 自动配置 {#_auto_configuration}

Spring AI 为 OpenAI 文本转语音客户端提供了 Spring Boot 自动配置。
要启用它，请将以下依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

或添加到 Gradle `build.gradle` 构建文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-openai'
}
```

::: tip
请参阅[依赖管理](../../../get-started/project-setup.md#dependency-management)部分，将 Spring AI BOM 添加到您的构建文件中。
:::

## 语音属性 {#_speech_properties}

### 连接属性 {#_connection_properties}

前缀 `spring.ai.openai` 用作可连接到 OpenAI 的属性前缀。

<table>
<tbody>
<tr>
<td>

属性

</td>
<td>

描述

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

（可选）您可以指定用于 API 请求的组织。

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

60 秒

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

要添加到 OpenAI 客户端请求中的自定义 HTTP 标头。

</td>
<td>

空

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
对于属于多个组织的用户（或通过其旧版用户 API 密钥访问其项目的用户），可以选择指定用于 API 请求的组织和项目。
来自这些 API 请求的用量将计为指定组织和项目的用量。
:::

### 配置属性 {#_configuration_properties}

::: info
音频语音自动配置的启用和禁用现在通过带有前缀 `spring.ai.model.audio.speech` 的顶级属性进行配置。

要启用：spring.ai.model.audio.speech=openai（默认启用）

要禁用：spring.ai.model.audio.speech=none（或任何不匹配 openai 的值）

进行此更改是为了允许配置多个模型。
:::

前缀 `spring.ai.openai.audio.speech` 用作配置 OpenAI 文本转语音客户端的属性前缀。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.model.audio.speech | 启用音频语音模型 | openai |
| spring.ai.openai.audio.speech.base-url | 要连接的 URL | [api.openai.com](https://api.openai.com) |
| spring.ai.openai.audio.speech.api-key | API 密钥 | - |
| spring.ai.openai.audio.speech.organization-id | （可选）您可以指定用于 API 请求的组织。 | - |
| spring.ai.openai.audio.speech.model | 用于生成音频的模型 ID。可用模型：`gpt-4o-mini-tts`（默认，针对速度和成本优化）、`gpt-4o-tts`（更高质量）、`tts-1`（旧版，针对速度优化）或 `tts-1-hd`（旧版，针对质量优化）。 | gpt-4o-mini-tts |
| spring.ai.openai.audio.speech.voice | 用于合成的声音。对于 OpenAI 的 TTS API，为所选模型的可用声音之一：alloy、echo、fable、onyx、nova 和 shimmer。 | alloy |
| spring.ai.openai.audio.speech.response-format | 音频输出的格式。支持的格式有 mp3、opus、aac、flac、wav 和 pcm。 | mp3 |
| spring.ai.openai.audio.speech.speed | 语音合成的速度。可接受的范围为 0.25（最慢）到 4.0（最快）。 | 1.0 |
| spring.ai.openai.audio.speech.instructions | 语音呈现的控制指令（例如语气、语速）。仅由 `gpt-4o-mini-tts` 等模型支持；被 `tts-1` 和 `tts-1-hd` 忽略。 | - |

::: info
您可以覆盖通用的 `spring.ai.openai.base-url`、`spring.ai.openai.api-key`、`spring.ai.openai.organization-id` 属性。
如果设置了 `spring.ai.openai.audio.speech.base-url`、`spring.ai.openai.audio.speech.api-key` 和 `spring.ai.openai.audio.speech.organization-id` 属性，则其优先级高于通用属性。
如果您想为不同的模型和不同的模型端点使用不同的 OpenAI 帐户，这将非常有用。
:::

::: tip
所有带有 `spring.ai.openai.audio.speech` 前缀的属性都可以在运行时被覆盖。
:::

## 运行时选项 {#speech-options}

`OpenAiAudioSpeechOptions` 类提供了在发出文本转语音请求时使用的选项。
启动时，会使用 `spring.ai.openai.audio.speech` 指定的选项，但您可以在运行时覆盖它们。

`OpenAiAudioSpeechOptions` 类实现了 `TextToSpeechOptions` 接口，同时提供了可移植的配置选项和 OpenAI 特有的配置选项。

例如：

```java
OpenAiAudioSpeechOptions speechOptions = OpenAiAudioSpeechOptions.builder()
    .model("gpt-4o-mini-tts")
    .voice(OpenAiAudioSpeechOptions.Voice.ALLOY)
    .responseFormat(OpenAiAudioSpeechOptions.AudioResponseFormat.MP3)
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

或添加到 Gradle `build.gradle` 构建文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-openai'
}
```

::: tip
请参阅[依赖管理](../../../get-started/project-setup.md#dependency-management)部分，将 Spring AI BOM 添加到您的构建文件中。
:::

接下来，创建 `OpenAiAudioSpeechModel`：

```java
var openAiAudioSpeechModel = OpenAiAudioSpeechModel.builder()
    .options(OpenAiAudioSpeechOptions.builder()
        .apiKey(System.getenv("OPENAI_API_KEY"))
        .build())
    .build();

var speechOptions = OpenAiAudioSpeechOptions.builder()
    .responseFormat(OpenAiAudioSpeechOptions.AudioResponseFormat.MP3)
    .speed(1.0)
    .model("gpt-4o-mini-tts")
    .build();

var speechPrompt = new TextToSpeechPrompt("Hello, this is a text-to-speech example.", speechOptions);
TextToSpeechResponse response = openAiAudioSpeechModel.call(speechPrompt);

// 访问元数据（速率限制信息）
OpenAiAudioSpeechResponseMetadata metadata = (OpenAiAudioSpeechResponseMetadata) response.getMetadata();

byte[] responseAsBytes = response.getResult().getOutput();
```

## 流式传输实时音频 {#_streaming_real_time_audio}

Speech API 支持使用分块传输编码（chunk transfer encoding）进行实时音频流式传输。
这意味着在完整文件生成完毕并可供访问之前，就可以开始播放音频。

`OpenAiAudioSpeechModel` 实现了 `StreamingTextToSpeechModel` 接口，兼具标准功能与流式处理能力。

```java
var openAiAudioSpeechModel = OpenAiAudioSpeechModel.builder()
    .options(OpenAiAudioSpeechOptions.builder()
        .apiKey(System.getenv("OPENAI_API_KEY"))
        .build())
    .build();

OpenAiAudioSpeechOptions speechOptions = OpenAiAudioSpeechOptions.builder()
    .voice(OpenAiAudioSpeechOptions.Voice.ALLOY)
    .speed(1.0)
    .responseFormat(OpenAiAudioSpeechOptions.AudioResponseFormat.MP3)
    .model("gpt-4o-mini-tts")
    .build();

TextToSpeechPrompt speechPrompt = new TextToSpeechPrompt("Today is a wonderful day to build something people love!", speechOptions);

Flux<TextToSpeechResponse> responseStream = openAiAudioSpeechModel.stream(speechPrompt);

// 您也可以直接流式传输原始音频字节
Flux<byte[]> audioByteStream = openAiAudioSpeechModel.stream("Hello, world!");
```

流中的每个元素最多携带 8 KB 的音频数据，这是 `OpenAiAudioSpeechModel` 从底层 HTTP 响应拉取字节时使用的内部读取缓冲区大小；数据块可以小于该大小，具体取决于每次读取时已从 OpenAI 到达的数据量。

::: tip
如果您需要将此流传递给仅接受阻塞式 `java.io.InputStream` 的 API，请参阅[将流作为阻塞式 InputStream 消费](../../../models/audio/speech.md#streaming-consume-inputstream)，了解重要实践和经过测试的参考实现。
:::

每个打开的流在其整个响应期间都会固定占用一个线程，因此 `OpenAiAudioSpeechModel` 在专用的弹性受限调度器（bounded-elastic scheduler）上运行流式传输，而不是使用 Reactor 共享的 `Schedulers.boundedElastic()`，从而避免大量的语音流式传输负载导致应用程序中其他不相关的阻塞任务发生饥饿。
使用 `OpenAiAudioSpeechModel.builder().streamScheduler(customScheduler)` 可以覆盖此设置，以便跨组件共享调度器，或者根据预期的并发流负载调整线程池大小。

## 自定义 HTTP 客户端 {#_customizing_the_http_client}

Spring AI 在底层使用官方的 `openai-java` SDK，并通过由 `SpringAiOpenAiHttpClient.Builder` 构建的自定义 OkHttp 客户端来配置其 HTTP 传输。
您可以通过公开一个或多个 `OpenAiHttpClientBuilderCustomizer` Bean，在创建底层 `OkHttpClient` 之前拦截该构建器。
每个定制器都会接收所有 OpenAI 模型（聊天、嵌入、图像、音频、审查）使用的同一个构建器，因此定制设置会统一生效。

```java
@FunctionalInterface
public interface OpenAiHttpClientBuilderCustomizer {
    void customize(SpringAiOpenAiHttpClient.Builder builder);
}
```

典型用例包括：

- 注册 OkHttp `Interceptor` 实例（身份验证、传播标头、自定义日志记录）；
- 替换调度程序 `ExecutorService`（例如，将异步 I/O 路由通过虚拟线程）；
- 配置构建器公开的代理、SSL、主机名验证或连接池大小。

当存在多个定制器时，它们会按照 `@Order` / `Ordered` 顺序在 Spring AI 自身的默认设置之后应用，因此用户代码优先生效。

通过 `OpenAi*Model.Builder` 手动配置模型时，也可以使用相同的钩子：

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder().model("gpt-4o").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```

## 示例代码 {#_example_code}

- [OpenAiAudioSpeechModelIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/audio/OpenAiAudioSpeechModelIT.java) 测试提供了有关如何使用该库的一些通用示例。