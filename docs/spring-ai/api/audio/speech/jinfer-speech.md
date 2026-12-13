# Qxotic jinfer 文本转语音 (TTS)

## 简介 {#_introduction}

[jinfer](https://qxotic.ai/jinfer) 是来自 [Qxotic AI](https://qxotic.ai) 项目的纯 JVM 推理引擎。
`JinferSpeechModel` 实现了 Spring AI 的 `TextToSpeechModel` 和 `StreamingTextToSpeechModel` 接口。
它可以在应用程序的 JVM 内部通过 GGUF 模型本地合成语音，无需 API 密钥或外部服务。

::: info
jinfer Spring AI 集成是由 Qxotic AI 项目维护的外部模块，不属于 Spring AI 仓库的一部分。
其构件以 `com.qxotic` 分组发布至 Maven Central。
:::

## 前提条件 {#_prerequisites}

- 与 [jinfer 聊天模型](../../chat/jinfer-chat.md#_prerequisites) 相同的 Java 25、JVM 标志和 Spring Boot 要求。
- 类路径上存在语音模型系列：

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

  [Inflect](https://huggingface.co/remixerdec/Inflect-Nano-v2-GGUF) (Nano, Micro)

  </td>
  <td>

  `jinfer-inflect2`

  </td>
  <td>

  `lexicon`，即发音词典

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

  `voice`，即声音文件。此外还需要将 `espeak-ng` 添加到 `PATH` 中。

  </td>
  </tr>
  </tbody>
  </table>

## 自动配置 {#_auto_configuration}

添加 jinfer Spring Boot starter 以及语音模型系列。
如 [jinfer 聊天模型](../../chat/jinfer-chat.md#_auto_configuration) 文档中所示导入两个 BOM。

```xml
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jinfer-spring-ai-spring-boot-starter</artifactId>
</dependency>
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jinfer-inflect2</artifactId>
</dependency>
```

或者，针对 Gradle：

```groovy
dependencies {
    implementation 'com.qxotic:jinfer-spring-ai-spring-boot-starter'
    implementation 'com.qxotic:jinfer-inflect2'
}
```

## 语音属性 {#_speech_properties}

当设置了 `spring.ai.jinfer.speech.model` 时，将创建 `JinferSpeechModel` bean。
它不使用 `spring.ai.model.audio.speech` 选择属性。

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

语音模型的本地 GGUF 路径或[模型引用](../../chat/jinfer-chat.md#_model_references)。设置该属性会创建相应的 bean。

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

播放速度倍率。未设置时，使用模型自身的速率。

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

在合成开始前拒绝超过此字符数的输入文本。合成开销会随输入长度增长，因此无限制可能会使单个请求耗尽 CPU。`0` 表示采用 OpenAI 的 4096 字符限制。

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
        model: remixerdec/Inflect-Nano-v2-GGUF:Q8_0
        companions:
          lexicon: remixerdec/Inflect-Nano-v2-GGUF/lexicon.bin
```

## 运行时选项 {#speech-options}

请求使用可移植的 `TextToSpeechOptions`。
在这些选项中，`JinferSpeechModel` 仅支持 `speed`。

`voice`、`model` 和 `format` 选项会被拒绝并抛出 `UnsupportedOperationException`，而不是被静默忽略：

- 声音由加载的模型固定。若要使用其他声音，请加载不同的模型或 voice 配套文件。
- 每个实例均绑定到其加载的 GGUF 文件。
- 输出格式是固定的：`call` 返回 WAV，`stream` 返回原始 PCM16。

```java
TextToSpeechResponse response = textToSpeechModel.call(new TextToSpeechPrompt(
    "Hello from local Java inference.",
    TextToSpeechOptions.builder().speed(1.1).build()));
```

## 输出格式 {#_output_format}

- `call` 返回完整的 WAV 文件。
- `stream` 发送无头（headerless）、小端字节序（little-endian）PCM16 音频的连续数据块。数据块按序发出，可能包含静音，且不一定与句子对齐。取消订阅即可停止合成。

每个响应都在 `JinferSpeechModel.SAMPLE_RATE`（Hz）和 `JinferSpeechModel.CHANNELS` 键下以整数元数据形式携带播放参数。

```java
byte[] wav = textToSpeechModel.call("Hello from local Java inference.");
Files.write(Path.of("hello.wav"), wav);

textToSpeechModel.stream(new TextToSpeechPrompt("Hello again."))
    .doOnNext(response -> System.out.printf("%d PCM bytes at %s Hz%n",
        response.getResult().getOutput().length,
        response.getMetadata().get(JinferSpeechModel.SAMPLE_RATE)))
    .blockLast();
```

在 WebFlux 应用程序中，请从处理程序返回该 `Flux`。
仅在命令式边界（例如上述独立示例）进行阻塞，切勿在事件循环线程上进行阻塞。

`JinferSpeechModel` 是线程安全的。并发请求使用独立的合成状态，可以并行运行。

## 手动配置 {#_manual_configuration}

依赖 `com.qxotic:jinfer-spring-ai` 以及语音模型系列，然后构建模型：

```java
try (var speech = JinferSpeechModel.builder()
        .model("remixerdec/Inflect-Nano-v2-GGUF:Q8_0")
        .companion("lexicon", "remixerdec/Inflect-Nano-v2-GGUF/lexicon.bin")
        .build()) {

    Files.write(Path.of("hello.wav"), speech.call("Hello from local Java inference."));
}
```

Kokoro 也以相同的方式将其声音作为配套文件引入：

```java
try (var speech = JinferSpeechModel.builder()
        .model("simonfxr/kokoro.cpp-GGUF:Q8_0")
        .companion("voice", "simonfxr/kokoro.cpp-GGUF/voices/kokoro-voice-af_heart.gguc")
        .build()) {

    Files.write(Path.of("kokoro.wav"), speech.call("Hello from Kokoro."));
}
```

`close()` 会阻塞，直到正在进行的合成执行完毕，随后释放模型权重。