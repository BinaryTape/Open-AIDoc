# Quixotic AI 转录

[jinfer](https://github.com/qxoticai/qxotic/tree/main/jinfer) 是来自 [Quixotic AI](https://qxotic.ai) 项目的纯 JVM 推理引擎。
`JinferTranscriptionModel` 实现了 Spring AI 的 `TranscriptionModel`。
它可以直接在应用程序的 JVM 内部利用 GGUF 模型本地转录语音，无需 API 密钥或外部服务。
在 CPU 上，它的转录速度快于实时。

::: info
jinfer Spring AI 集成是由 Quixotic AI 项目维护的外部模块，不属于 Spring AI 仓库的一部分。
其构件已发布到 Maven Central 的 `com.qxotic` 分组下。
:::

## 前提条件 {#_prerequisites}

- 与 [Quixotic AI Chat](./chat.md#_prerequisites) 相同的 Java 25、JVM 标志和 Spring Boot 要求。
- 类路径上需具备转录模型系列。
  [NVIDIA Parakeet](https://huggingface.co/nvidia/parakeet-tdt-0.6b-v3) 模型由 `jinfer-parakeet` 提供。

支持的检查点包括支持多语言且无需语言选项的 `parakeet-tdt-0.6b-v3`，以及仅支持英语的 `parakeet-tdt-0.6b-v2`、`parakeet-tdt-1.1b`、`parakeet-tdt_ctc-1.1b` 和 `parakeet-tdt_ctc-110m`。
它们的 GGUF 文件位于 [mudler/parakeet-cpp-gguf](https://huggingface.co/mudler/parakeet-cpp-gguf) 仓库中，提供 `Q4_K`、`Q5_K`、`Q6_K`、`Q8_0` 和 `F16` 格式。
该仓库包含多个检查点，因此请按名称引用具体文件，例如 `mudler/parakeet-cpp-gguf/tdt-0.6b-v3-q8_0.gguf`。

## 自动配置 {#_auto_configuration}

添加 jinfer Spring Boot starter 和 Parakeet 模型系列。
按照 [Quixotic AI Chat](./chat.md#_auto_configuration) 中所示导入这两个 BOM。

::: code-group

```xml [Maven]
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jinfer-spring-ai-spring-boot-starter</artifactId>
</dependency>
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jinfer-parakeet</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'com.qxotic:jinfer-spring-ai-spring-boot-starter'
    implementation 'com.qxotic:jinfer-parakeet'
}
```

:::

### 转录属性 {#_transcription_properties}

当设置了 `spring.ai.jinfer.transcription.model` 时，将创建 `JinferTranscriptionModel` bean。
当 `spring.ai.model.audio.transcription` 选择了其他提供者或 `none` 时，则不会创建该 bean。
Spring AI 的其他转录提供者默认也会启用，因此若要仅使用 jinfer，请设置 `spring.ai.model.audio.transcription=jinfer`。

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

默认

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.transcription.model

</td>
<td>

转录模型的本地 GGUF 路径或[模型引用](./chat.md#_model_references)。设置该属性将创建 bean。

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
针对单个请求的 `model` 选项会被拒绝并抛出 `UnsupportedOperationException`，因为每个实例都已与其加载的 GGUF 文件绑定。

## 音频输入 {#_audio_input}

传递给模型的 `Resource` 会在本地解码为 16 kHz 单声道音频。
当 `PATH` 中存在 `ffmpeg` 时，jinfer 会使用 `ffmpeg` 进行解码，支持读取 MP3、M4A、OGG 以及大多数其他格式。
如果没有 `ffmpeg`，JVM 将使用 `javax.sound`，它仅能读取 WAV、AIFF 和 AU，并会拒绝其他格式。
若要始终使用特定的解码器，请设置 `-Djinfer.audioDecoder=ffmpeg` 或 `-Djinfer.audioDecoder=javasound`。
音频默认限制为 60 分钟。
可以使用 `-Djinfer.codecs.maxAudioMinutes` 更改此限制，范围为 1 到 559。

```java
String text = transcriptionModel.transcribe(new FileSystemResource("speech.wav"));
```

## 单词时间戳与置信度 {#_word_timings_and_confidences}

通用的 `call` 方法仅返回文本。
`JinferTranscriptionModel` 还提供了强类型的 `transcribe(Path)` 和 `transcribe(byte[])` 方法，以及针对已解码为 jinfer 自身 `com.qxotic.jinfer.media.Media.Audio` 类型（16 kHz 单声道）音频的 `transcribe(Media.Audio)`。
它们返回 jinfer 完整的 `Transcription` 对象，其中包含每个 token 的时间跨度和置信度，并且可以通过 `words()` 将 token 组合为单词。

```java
Transcription transcription = jinferTranscriptionModel.transcribe(Path.of("speech.wav"));
System.out.println(transcription.text());
```

## 可观测性 {#_observability}

`JinferTranscriptionModel` 使用 `jinfer` 提供者名称来记录 Spring AI 的标准转录模型观测数据。
自动配置使用应用程序的 `ObservationRegistry` 以及可选的 `TranscriptionModelObservationConvention` bean。
请参阅[转录模型可观测性](../../../observability/index.md#_transcription_model)。

## 并发与资源 {#_concurrency_and_resources}

`JinferTranscriptionModel` 是线程安全的。
并发请求使用独立的状态，并且可以并行运行。

`close()` 会阻塞，直到正在进行的转录执行完毕，然后释放模型权重。

## 手动配置 {#_manual_configuration}

添加对 `com.qxotic:jinfer-spring-ai` 和 `com.qxotic:jinfer-parakeet` 的依赖，然后构建模型：

```java
try (var transcriber = JinferTranscriptionModel.builder()
        .model("mudler/parakeet-cpp-gguf/tdt-0.6b-v3-q8_0.gguf")   // or .modelPath(Path.of("parakeet.gguf"))
        .build()) {

    System.out.println(transcriber.transcribe(new FileSystemResource("speech.wav")));
}
```

## 相关页面 {#_related_pages}

- [Quixotic AI Chat](./chat.md)
- [Quixotic AI 文本转语音 (Text-to-Speech)](./speech.md)
- [转录 API](../../../models/audio/transcription.md)