# Quixotic AI 文本转语音 (TTS)

[jinfer](https://github.com/qxoticai/qxotic/tree/main/jinfer) 是来自 [Quixotic AI](https://qxotic.ai) 项目的纯 JVM 推理引擎。
`JinferSpeechModel` 实现了 Spring AI 的 `TextToSpeechModel` 和 `StreamingTextToSpeechModel` 接口。
它在应用程序的 JVM 内部通过 GGUF 模型在本地合成语音，无需 API 密钥或外部服务。

::: info
jinfer Spring AI 集成是由 Quixotic AI 项目维护的外部模块，不属于 Spring AI 仓库的一部分。
其构件以 `com.qxotic` 组名发布到 Maven Central。
:::

## 先决条件 {#_prerequisites}

- 与 [Quixotic AI 聊天](./chat.md#_prerequisites) 相同的 Java 25、JVM 标志和 Spring Boot 要求。
- 类路径上的语音模型系列：

  <table>
  <tbody>
  <tr>
  <td>

  模型

  </td>
  <td>

  构件

  </td>
  <td>

  配套文件

  </td>
  </tr>
  <tr>
  <td>

  [Inflect](https://huggingface.co/remixerdec/Inflect-Nano-v2-GGUF) (Nano、Micro)

  </td>
  <td>

  `jinfer-inflect2`

  </td>
  <td>

  `lexicon`（推荐）：仓库中的 `lexicon.bin` 发音词典。若不提供，jinfer 将使用 GGUF 文件同目录下或类路径中的 `lexicon.bin`，否则使用 `PATH` 中的 `espeak-ng`。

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

  `voice`，声音文件。还需要 `PATH` 中包含 `espeak-ng`。

  </td>
  </tr>
  </tbody>
  </table>

## 自动配置 {#_auto_configuration}

添加 jinfer Spring Boot starter 和语音模型系列。
按照 [Quixotic AI 聊天](./chat.md#_auto_configuration) 中所示导入两个 BOM。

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

### 语音属性 {#_speech_properties}

当设置了 `spring.ai.jinfer.speech.model` 时，将创建 `JinferSpeechModel` bean。
当 `spring.ai.model.audio.speech` 选择其他提供商或 `none` 时，则不会创建。
Spring AI 的其他语音提供商默认也是启用的，因此请设置 `spring.ai.model.audio.speech=jinfer` 以仅使用 jinfer。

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

spring.ai.jinfer.speech.model

</td>
<td>

语音模型的本地 GGUF 路径或[模型引用](./chat.md#_model_references)。设置此项将创建该 bean。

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

模型的辅助文件，指定为路径或模型引用：Inflect 对应 `lexicon`，Kokoro 对应 `voice`。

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

未显式设置语速的请求的语速，范围为 `0.5` 到 `2.0`，其中 `1.0` 为模型的自然语速。未设置时，使用模型自身的语速。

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

在合成开始前，若输入文本长度超过此 UTF-16 代码单元数（`String.length()`），则拒绝并抛出 `IllegalArgumentException`。合成开销会随输入长度增长，因此无限制的上限可能会导致单个请求占用 CPU。`0` 表示采用 OpenAI 的 4096 字符限制。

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

## 运行时选项 {#speech-options}

请求使用可移植的 `TextToSpeechOptions`。
在这些选项中，`JinferSpeechModel` 仅支持 `speed`，范围为 `0.5` 到 `2.0`。
超出该范围的值会导致请求失败并抛出 `IllegalArgumentException`，而不是被截断处理。

`voice`、`model` 和 `format` 选项会被拒绝并抛出 `UnsupportedOperationException`，而不是被静默忽略：

- 声音由加载的模型固定。
  若要使用其他声音，请加载不同的模型或声音配套文件。
- 每个实例都与其加载的 GGUF 文件绑定。
- 输出格式是固定的：`call` 返回 WAV，`stream` 返回原始 PCM16。

```java
TextToSpeechResponse response = textToSpeechModel.call(new TextToSpeechPrompt(
    "Hello from local Java inference.",
    TextToSpeechOptions.builder().speed(1.1).build()));
```

## 输出格式 {#_output_format}

- `call` 返回完整的 WAV 文件。
- `stream` 发出无头部、小端序（little-endian）PCM16 音频的连续数据块。
  数据块按顺序发出，可能包含静音，且不一定与句子对齐。
  取消订阅将停止合成。

每个响应都会在 `JinferSpeechModel.SAMPLE_RATE`（Hz）和 `JinferSpeechModel.CHANNELS` 键下将播放参数作为整数元数据携带。

```java
byte[] wav = textToSpeechModel.call("Hello from local Java inference.");
Files.write(Path.of("hello.wav"), wav);

textToSpeechModel.stream(new TextToSpeechPrompt("Hello again."))
    .doOnNext(response -> System.out.printf("%d PCM bytes at %s Hz%n",
        response.getResult().getOutput().length,
        response.getMetadata().get(JinferSpeechModel.SAMPLE_RATE)))
    .blockLast();
```

在 WebFlux 应用程序中，从处理程序返回 `Flux`。
仅在命令式边界（如上面的独立示例）进行阻塞，切勿在事件循环线程上阻塞。

## 可观测性 {#_observability}

`JinferSpeechModel` 使用 `jinfer` 提供商名称记录 Spring AI 的标准文本转语音模型观测指标。
自动配置使用应用程序的 `ObservationRegistry` 和可选的 `TextToSpeechModelObservationConvention` bean。
请参阅[文本转语音模型可观测性](../../../observability/index.md#_text_to_speech_model)。

## 并发与资源 {#_concurrency_and_resources}

`JinferSpeechModel` 是线程安全的。
并发请求使用独立的合成状态，可以并行运行。

`close()` 会一直阻塞，直到正在进行的合成完成，然后释放模型权重。

## 手动配置 {#_manual_configuration}

添加对 `com.qxotic:jinfer-spring-ai` 和语音模型系列的依赖，然后构建模型：

```java
try (var speech = JinferSpeechModel.builder()
        .model("remixerdec/Inflect-Nano-v2-GGUF/inflect_nano_v2_q8_0.gguf")
        .companion("lexicon", "remixerdec/Inflect-Nano-v2-GGUF/lexicon.bin")
        .build()) {

    Files.write(Path.of("hello.wav"), speech.call("Hello from local Java inference."));
}
```

Kokoro 以相同的方式将声音作为配套项传入：

```java
try (var speech = JinferSpeechModel.builder()
        .model("simonfxr/kokoro.cpp-GGUF:Q8_0")
        .companion("voice", "simonfxr/kokoro.cpp-GGUF/voices/kokoro-voice-af_heart.gguf")
        .build()) {

    Files.write(Path.of("kokoro.wav"), speech.call("Hello from Kokoro."));
}
```

## 相关页面 {#_related_pages}

- [Quixotic AI 聊天](./chat.md)
- [Quixotic AI 语音转录](./transcription.md)
- [文本转语音 (TTS) API](../../../models/audio/speech.md)