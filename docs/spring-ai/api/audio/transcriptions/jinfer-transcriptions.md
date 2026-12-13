# Qxotic jinfer 转录

[jinfer](https://qxotic.ai/jinfer) 是来自 [Qxotic AI](https://qxotic.ai) 项目的纯 JVM 推理引擎。
`JinferTranscriptionModel` 实现了 Spring AI 的 `TranscriptionModel`。
它可以在应用程序的 JVM 内部，直接使用 GGUF 模型在本地转录语音，无需 API 密钥或外部服务。
在 CPU 上，它的转录速度比实时播放更快。

::: info
jinfer Spring AI 集成是由 Qxotic AI 项目维护的外部模块，不属于 Spring AI 仓库的一部分。
其构建工件发布在 Maven Central 的 `com.qxotic` 分组下。
:::

## 前提条件 {#_prerequisites}

- 与 [jinfer 聊天模型](../../chat/jinfer-chat.md#_prerequisites)相同的 Java 25、JVM 标志以及 Spring Boot 要求。
- 类路径中需包含转录模型系列。`jinfer-parakeet` 提供了 [NVIDIA Parakeet](https://huggingface.co/nvidia/parakeet-tdt-0.6b-v3) 模型。

## 自动配置 {#_auto_configuration}

添加 jinfer Spring Boot starter 和 Parakeet 模型系列。
按照 [jinfer 聊天模型](../../chat/jinfer-chat.md#_auto_configuration)文档所示导入两个 BOM。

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

或者，对于 Gradle：

```groovy
dependencies {
    implementation 'com.qxotic:jinfer-spring-ai-spring-boot-starter'
    implementation 'com.qxotic:jinfer-parakeet'
}
```

### 转录属性 {#_transcription_properties}

当设置了 `spring.ai.jinfer.transcription.model` 时，将创建 `JinferTranscriptionModel` Bean。
它不使用 `spring.ai.model.audio.transcription` 选择属性。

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

spring.ai.jinfer.transcription.model

</td>
<td>

转录模型的本地 GGUF 路径或[模型引用](../../chat/jinfer-chat.md#_model_references)。设置此项将创建该 Bean。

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

## 运行时选项 {#transcription-options}

`JinferTranscriptionModel` 没有可调选项。
在单次请求中指定的 `model` 选项将被拒绝并抛出 `UnsupportedOperationException`，因为每个实例均已与其加载的 GGUF 文件绑定。

## 音频输入 {#_audio_input}

传递给模型的 `Resource` 会在本地解码为 16 kHz 单声道音频。
在 JVM 上，解码使用 `javax.sound`，它支持 WAV、AIFF 和 AU 格式。
其他格式（例如 MP3、M4A 或 OGG）会自动回退到 `ffmpeg`，此时 `ffmpeg` 必须位于系统的 `PATH` 中。
若要始终使用某种解码器，请设置 `-Djinfer.audioDecoder=ffmpeg` 或 `-Djinfer.audioDecoder=javasound`。
默认情况下音频时长限制为 60 分钟。可通过 `-Djinfer.codecs.maxAudioMinutes` 调高此限制。

```java
String text = transcriptionModel.transcribe(new FileSystemResource("speech.wav"));
```

## 单词时间戳与置信度 {#_word_timings_and_confidences}

通用的 `call` 方法仅返回文本。
`JinferTranscriptionModel` 还提供了类型化的 `transcribe(Path)` 和 `transcribe(byte[])` 方法，以及用于已解码为 jinfer 自有 `com.qxotic.jinfer.media.Media.Audio` 类型（16 kHz 单声道）音频的 `transcribe(Media.Audio)`。
这些方法会返回 jinfer 完整的 `Transcription` 对象，其中包含每个 token 的时间范围和置信度，并且可以通过 `words()` 将这些 token 分组为单词。

```java
Transcription transcription = jinferTranscriptionModel.transcribe(Path.of("speech.wav"));
System.out.println(transcription.text());
```

`JinferTranscriptionModel` 是线程安全的。并发请求使用独立的状态，并可以并行运行。

## 手动配置 {#_manual_configuration}

引入 `com.qxotic:jinfer-spring-ai` 和 `com.qxotic:jinfer-parakeet` 依赖，然后构建模型：

```java
try (var transcriber = JinferTranscriptionModel.builder()
        .model("mudler/parakeet-cpp-gguf/tdt-0.6b-v3-q8_0.gguf")   // 或 .modelPath(Path.of("parakeet.gguf"))
        .build()) {

    System.out.println(transcriber.transcribe(new FileSystemResource("speech.wav")));
}
```

`close()` 会持续阻塞，直到正在进行的转录任务执行完毕，然后释放模型权重。