# OpenAI 转录

Spring AI 支持 [OpenAI 转录模型](https://platform.openai.com/docs/api-reference/audio/createTranscription)。

::: info
从 `2.0.0-M5` 版本开始，Spring AI 在底层对所有 OpenAI 模型使用官方 `openai-java` SDK。该过渡预计是无缝的，对于现有使用 OpenAI API 属性和构建器的用户，不存在破坏性变更。如果您发现任何问题，请在 [Spring AI GitHub Issues](https://github.com/spring-projects/spring-ai/issues) 上向我们报告。
:::

## 先决条件 {#_prerequisites}

您需要向 OpenAI 创建一个 API 密钥以访问 ChatGPT 模型。
请在 [OpenAI 注册页面](https://platform.openai.com/signup)创建帐户，并在 [API 密钥页面](https://platform.openai.com/account/api-keys)生成令牌。
Spring AI 项目定义了一个名为 `spring.ai.openai.api-key` 的配置属性，您应将其设置为从 openai.com 获取的 `API Key` 值。
导出环境变量是设置该配置属性的一种方式：

## 自动配置 {#_auto_configuration}

::: info
Spring AI 自动配置、Starter 模块的构件名称发生了重大变化。
有关更多信息，请参阅[升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

Spring AI 为 OpenAI 转录客户端提供了 Spring Boot 自动配置。
若要启用它，请将以下依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

或添加到 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-openai'
}
```

::: tip
请参阅[依赖管理](../../../getting-started.md#dependency-management)小节，将 Spring AI BOM 添加到您的构建文件中。
:::

### 转录属性 {#_transcription_properties}

#### 连接属性 {#_connection_properties}

前缀 `spring.ai.openai` 用作允许您连接到 OpenAI 的属性前缀。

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

（可选）您可以指定用于 API 请求的组织。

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

（可选）您可以指定用于 API 请求的项目。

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

要添加到 OpenAI 客户端请求中的自定义 HTTP 标头。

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
对于属于多个组织（或通过旧版用户 API 密钥访问其项目）的用户，可以选择指定用于 API 请求的组织和项目。
来自这些 API 请求的使用量将计入指定组织和项目的使用量中。
:::

#### 配置属性 {#_configuration_properties}

::: info
音频转录自动配置的启用和禁用现已通过前缀为 `spring.ai.model.audio.transcription` 的顶级属性进行配置。

启用：spring.ai.model.audio.transcription=openai（默认启用）

禁用：spring.ai.model.audio.transcription=none（或任何不匹配 openai 的值）

进行此项更改是为了支持多个模型的配置。
:::

前缀 `spring.ai.openai.audio.transcription` 用作允许您配置 OpenAI 转录模型重试机制的属性前缀。

| 属性 | 说明 | 默认值 |
| --- | --- | --- |
| spring.ai.model.audio.transcription | 启用 OpenAI 音频转录模型 | openai |
| spring.ai.openai.audio.transcription.base-url | 要连接的 URL | [api.openai.com](https://api.openai.com) |
| spring.ai.openai.audio.transcription.api-key | API 密钥 | - |
| spring.ai.openai.audio.transcription.organization-id | （可选）您可以指定用于 API 请求的组织。 | - |
| spring.ai.openai.audio.transcription.project-id | （可选）您可以指定用于 API 请求的项目。 | - |
| spring.ai.openai.audio.transcription.model | 用于转录的模型 ID。可用模型：`gpt-4o-transcribe`（由 GPT-4o 提供支持的语音转文本）、`gpt-4o-mini-transcribe`（由 GPT-4o mini 提供支持的语音转文本）、`gpt-4o-transcribe-diarize`（说话人区分）或 `whisper-1`（通用语音识别模型，默认值）。 | whisper-1 |
| spring.ai.openai.audio.transcription.response-format | 转录输出的格式：`json`、`text`、`srt`、`verbose_json`、`vtt` 或 `diarized_json`（标注说话人的片段，需要 `gpt-4o-transcribe-diarize`）。 | text |
| spring.ai.openai.audio.transcription.prompt | 用于引导模型风格或续接前一个音频片段的可选文本。提示词应与音频语言相匹配。 |  |
| spring.ai.openai.audio.transcription.language | 输入音频的语言。以 ISO-639-1 格式提供输入语言将提升准确性并降低延迟。 |  |
| spring.ai.openai.audio.transcription.temperature | 采样温度，介于 0 和 1 之间。较高的值（如 0.8）会使输出更具随机性，而较低的值（如 0.2）会使其更集中且更具确定性。如果设置为 0，模型将使用对数概率自动提高温度，直到达到特定阈值。 | 0 |
| spring.ai.openai.audio.transcription.timestamp-granularities | 要为此转录填充的时间戳粒度。必须将 response_format 设置为 `verbose_json` 才能使用时间戳粒度。支持以下选项之一或两者：`word` 或 `segment`。注意：片段时间戳不会产生额外延迟，但生成单词时间戳会产生额外延迟。 | segment |
| spring.ai.openai.audio.transcription.known-speaker-names | 说话人姓名（最多 4 个），按位置与 `known-speaker-references` 匹配。仅与 `gpt-4o-transcribe-diarize` 配合使用。 |  |
| spring.ai.openai.audio.transcription.known-speaker-references | 已知说话人的音频样本（采用 Data URL 格式，例如 `data:audio/wav;base64,…`），按位置与 `known-speaker-names` 匹配。仅与 `gpt-4o-transcribe-diarize` 配合使用。 |  |
| spring.ai.openai.audio.transcription.chunking-strategy | 控制音频的分块方式。通过此属性仅支持 `auto`；若要进行语音活动检测微调，请以编程方式使用 `OpenAiAudioTranscriptionOptions.Builder`。`whisper-1` 不支持此属性。 |  |
| spring.ai.openai.audio.transcription.diarized-json-workaround-enabled | 是否规避已知 OpenAI Java SDK 中错误分类 `diarized_json` 响应的缺陷（[openai-java#802](https://github.com/openai/openai-java/issues/802)）。请参阅 [`diarized_json` SDK 规避方案](#diarized-json-workaround)。 | true |

::: info
您可以重写通用的 `spring.ai.openai.base-url`、`spring.ai.openai.api-key`、`spring.ai.openai.organization-id` 和 `spring.ai.openai.project-id` 属性。
如果设置了 `spring.ai.openai.audio.transcription.base-url`、`spring.ai.openai.audio.transcription.api-key`、`spring.ai.openai.audio.transcription.organization-id` 和 `spring.ai.openai.audio.transcription.project-id` 属性，它们将优先于通用属性生效。
当您希望针对不同的模型和不同的模型端点使用不同的 OpenAI 账户时，这非常有用。
:::

::: tip
所有以 `spring.ai.openai.audio.transcription` 为前缀的属性均可在运行时重写。
:::

## 运行时选项 {#transcription-options}

`OpenAiAudioTranscriptionOptions` 类提供了进行转录时使用的选项。
启动时会使用 `spring.ai.openai.audio.transcription` 指定的选项，但您可以在运行时重写这些选项。

例如：

```java
OpenAiAudioTranscriptionOptions transcriptionOptions = OpenAiAudioTranscriptionOptions.builder()
    .language("en")
    .prompt("Ask not this, but ask that")
    .temperature(0f)
    .responseFormat(AudioResponseFormat.VTT)
    .build();
AudioTranscriptionPrompt transcriptionRequest = new AudioTranscriptionPrompt(audioFile, transcriptionOptions);
AudioTranscriptionResponse response = openAiTranscriptionModel.call(transcriptionRequest);
```

### 响应元数据 {#_response_metadata}

对于 `verbose_json` 和 `diarized_json`，`response.getMetadata()` 是一个 `OpenAiAudioTranscriptionResponseMetadata`，除转录文本外，还公开了 `getDuration()`、`getLanguage()`、`getUsage()`、`getSegments()` 和 `getWords()`。对于其他响应格式，这些值均为 `null`/空。

### `diarized_json` SDK 规避方案 {#diarized-json-workaround}

OpenAI Java SDK（截至 `4.42.0`）错误分类了 `diarized_json` 响应，否则会导致将原始 JSON 负载直接暴露为转录文本（[openai-java#802](https://github.com/openai/openai-java/issues/802)）。Spring AI 检测到此问题并自动恢复干净的文本、说话人片段以及使用量。由于 API 未返回持续时间，因此对于该格式，`duration` 仍不可用。可通过 `OpenAiAudioTranscriptionOptions.Builder#diarizedJsonWorkaroundEnabled(false)` 或 `spring.ai.openai.audio.transcription.diarized-json-workaround-enabled=false` 禁用该规避方案。

## 手动配置 {#_manual_configuration}

将 `spring-ai-openai` 依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-openai</artifactId>
</dependency>
```

或添加到 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-openai'
}
```

::: tip
请参阅[依赖管理](../../../getting-started.md#dependency-management)小节，将 Spring AI BOM 添加到您的构建文件中。
:::

接下来，创建 `OpenAiAudioTranscriptionModel`

```java
var transcriptionOptions = OpenAiAudioTranscriptionOptions.builder()
    .apiKey(System.getenv("OPENAI_API_KEY"))
    .responseFormat(AudioResponseFormat.TEXT)
    .temperature(0f)
    .build();

var openAiAudioTranscriptionModel = OpenAiAudioTranscriptionModel.builder()
    .options(transcriptionOptions)
    .build();

var audioFile = new FileSystemResource("/path/to/your/resource/speech/jfk.flac");

AudioTranscriptionPrompt transcriptionRequest = new AudioTranscriptionPrompt(audioFile, transcriptionOptions);
AudioTranscriptionResponse response = openAiAudioTranscriptionModel.call(transcriptionRequest);
```

## 自定义 HTTP 客户端 {#_customizing_the_http_client}

Spring AI 底层使用官方 `openai-java` SDK，并通过 `SpringAiOpenAiHttpClient.Builder` 构建的自定义 OkHttp 客户端来配置其 HTTP 传输。
您可以通过公开一个或多个 `OpenAiHttpClientBuilderCustomizer` Bean，在创建底层 `OkHttpClient` 之前拦截该构建器。
每个定制器接收的构建器与每个 OpenAI 模型（chat、embedding、image、audio、moderation）所使用的构建器相同，因此定制能够统一应用。

```java
@FunctionalInterface
public interface OpenAiHttpClientBuilderCustomizer {
    void customize(SpringAiOpenAiHttpClient.Builder builder);
}
```

典型用例包括：

- 注册 OkHttp `Interceptor` 实例（身份验证、传播标头、自定义日志记录）；
- 替换调度程序 `ExecutorService`（例如，通过虚拟线程路由异步 I/O）；
- 配置构建器公开的代理、SSL、主机名验证或连接池大小。

当存在多个定制器时，它们会在 Spring AI 自身的默认设置之后，按照 `@Order` / `Ordered` 顺序应用，因此用户代码优先。

通过 `OpenAi*Model.Builder` 手动装配模型时，也可以使用相同的钩子：

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder().model("gpt-4o").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```

## 示例代码 {#_example_code}

- [OpenAiAudioTranscriptionModelIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/transcription/OpenAiAudioTranscriptionModelIT.java) 测试提供了一些关于如何使用该库的通用示例。