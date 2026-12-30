# 可观测性

Spring AI 会为每个 AI 操作记录一次 [Micrometer observation](https://docs.micrometer.io/micrometer/reference/observation.html)。
Spring Boot 会将每个 observation 转换为定时器指标（timer metric），并且在启用跟踪时将其转换为 span。
模型调用还会统计它们所使用的 token 数量。

## 被观测的内容 {#_what_is_observed}

| 组件 | Observation 名称 | 可记录或导出的内容 |
| --- | --- | --- |
| [ChatClient](#_chat_client) | `spring.ai.chat.client` | 提示词（Prompt）与补全（Completion） |
| [Advisors](#_chat_client_advisors) | `spring.ai.advisor`，每个 advisor 一个 | 无 |
| [Chat](#_chat_model)、[embedding](#_embeddingmodel)、[image](#_image_model)、[text-to-speech](#_text_to_speech_model)、[transcription](#_transcription_model) 和 [decision](#_decision_model) 模型 | `gen_ai.client.operation`，通过 `gen_ai.operation.name` 键进行区分 | 聊天提示词与补全、图像提示词、文本转语音文本、语音转录文本 |
| [工具调用](#_tool_calling) | `spring.ai.tool` | 工具调用实参与结果 |
| [向量存储](#_vector_stores) | `db.vector.client.operation` | 查询响应 |

模型调用还会递增 `gen_ai.client.token.usage` 计数器。
[指标参考](./metrics.md)列出了这些 observation 在 Prometheus 中生成的时间序列。

每个 observation 都包含低基数键（low-cardinality keys，会转换为指标的标签以及 span 的属性）和高基数键（high-cardinality keys，仅转换为 span 的属性）。
提示词、补全内容、工具实参以及其他内容默认从不记录，因为它们可能非常庞大且可能包含个人数据。
下文各节中的配置属性可以开启对这些内容的日志记录。

## ChatClient 调用的跟踪 {#_the_trace_of_a_chatclient_call}

`ChatClient` 调用本质上是一个 [advisor 链](../advisors/index.md)，其跟踪（trace）会展现出该调用链。
`spring.ai.chat.client` span 为每个 advisor 包含一个 `spring.ai.advisor` span，并按照 advisor 的运行顺序嵌套。
模型调用则是位于最后一个 advisor（`ChatModelCallAdvisor`）内部的 `gen_ai.client.operation` span。

以下跟踪是一个包含 [`QuestionAnswerAdvisor`](../rag/index.md#_questionansweradvisor) 和一次工具调用的调用示例。
位于 `ToolCallingAdvisor` 之后的 advisor 会在工具循环的每一轮中运行一次，因此向量存储查询和模型调用会出现两次：

![ChatClient 调用的 span](/spring-ai/spring-ai-trace.svg)

## 启用指标与跟踪 {#_enabling_metrics_and_tracing}

只要 `ObservationRegistry` 可用，Spring AI 就会立即创建 observation。
添加 Spring Boot Actuator 以获取注册表和指标，并添加一个包含导出器（exporter）的跟踪桥接器（tracing bridge）以获取 span：

```xml
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-actuator</artifactId>
</dependency>

<!-- Prometheus 格式的指标，位于 /actuator/prometheus -->
<dependency>
    <groupId>io.micrometer</groupId>
    <artifactId>micrometer-registry-prometheus</artifactId>
</dependency>

<!-- 通过 OpenTelemetry (OTLP) 获取跟踪和指标 -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-opentelemetry</artifactId>
</dependency>
```

有关导出器及其配置，请参阅 [Spring Boot 指标](https://docs.spring.io/spring-boot/reference/actuator/metrics.html)与 [Spring Boot 跟踪](https://docs.spring.io/spring-boot/reference/actuator/tracing.html)。
Spring Boot 默认按 10% 的比例对跟踪进行采样；在开发过程中，可设置 `management.tracing.sampling.probability=1.0` 来查看每次调用。

::: tip
若要修改 observation 的键，可以定义一个对应约定类型的 Bean（例如 `ChatModelObservationConvention`）或一个 `ObservationFilter`。
:::

## Chat Client {#_chat_client}

当调用 ChatClient 的 `call()` 或 `stream()` 操作时，会记录 `spring.ai.chat.client` observation。
它们会度量执行调用所花费的时间，并传播相关的跟踪信息。

**低基数键**

<table>
<thead>
<tr>
<th>

名称

</th>
<th>

描述

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`gen_ai.operation.name`

</td>
<td>

固定为 `framework`。

</td>
</tr>
<tr>
<td>

`gen_ai.system`

</td>
<td>

固定为 `spring_ai`。

</td>
</tr>
<tr>
<td>

`spring.ai.chat.client.stream`

</td>
<td>

聊天模型响应是否为流式 — `true 或 false`

</td>
</tr>
<tr>
<td>

`spring.ai.kind`

</td>
<td>

Spring AI 中的框架 API 类型：`chat_client`。

</td>
</tr>
</tbody>
</table>

**高基数键**

<table>
<tbody>
<tr>
<td>

名称

</td>
<td>

描述

</td>
</tr>
<tr>
<td>

`spring.ai.chat.client.advisors`

</td>
<td>

已配置的聊天客户端 advisor 列表。

</td>
</tr>
<tr>
<td>

`spring.ai.chat.client.conversation.id`

</td>
<td>

会话标识符：聊天内存（chat memory）的会话 ID，或会话内存（session memory）的 session ID。

</td>
</tr>
<tr>
<td>

`spring.ai.chat.client.tool.names`

</td>
<td>

传递给聊天客户端的工具名称。

</td>
</tr>
</tbody>
</table>

### 提示词与补全数据 {#_prompt_and_completion_data}

`ChatClient` 的提示词与补全数据通常体量较大，且可能包含敏感信息。
出于这些原因，默认情况下不会将其导出。

Spring AI 支持记录提示词与补全数据的日志，以帮助进行调试和故障排除。

| 属性 | 描述 | 默认 |
| --- | --- | --- |
| `spring.ai.chat.client.observations.log-prompt` | 是否记录聊天客户端提示词内容。 | `false` |
| `spring.ai.chat.client.observations.log-completion` | 是否记录聊天客户端补全内容。 | `false` |

::: warning
如果启用聊天客户端提示词与补全数据的日志记录，可能会有泄露敏感或隐私信息的风险。
请谨慎操作！
:::

### Chat Client Advisors {#_chat_client_advisors}

当执行 advisor 时，会记录 `spring.ai.advisor` observation。
它们会度量在 advisor 中花费的时间（包括在内部嵌套的 advisor 中花费的时间），并传播相关的跟踪信息。

**低基数键**

<table>
<thead>
<tr>
<th>

名称

</th>
<th>

描述

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`gen_ai.operation.name`

</td>
<td>

固定为 `framework`。

</td>
</tr>
<tr>
<td>

`gen_ai.system`

</td>
<td>

固定为 `spring_ai`。

</td>
</tr>
<tr>
<td>

`spring.ai.advisor.name`

</td>
<td>

Advisor 的名称。

</td>
</tr>
<tr>
<td>

`spring.ai.kind`

</td>
<td>

Spring AI 中的框架 API 类型：`advisor`。

</td>
</tr>
</tbody>
</table>

**高基数键**

<table>
<thead>
<tr>
<th>

名称

</th>
<th>

描述

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`spring.ai.advisor.order`

</td>
<td>

Advisor 在 advisor 链中的顺序。

</td>
</tr>
</tbody>
</table>

## Chat Model {#_chat_model}

::: info
OpenAI 和 Anthropic 聊天模型***确实***会发出 HTTP 层 observation（聊天模型层 + HTTP 层），但针对 OpenAI 流式调用存在一项限制。
HTTP 层 observation 包含 HTTP 方法、URI、状态码，并在网络上传播 `traceparent` 至下游服务（AI 网关、代理、兼容 OpenAI 的推理服务器）。

对于同步调用以及 Anthropic 流式调用，`okhttp.requests` span 会正确嵌套在 `gen_ai.client.operation` span 下。
对于 OpenAI 流式调用，HTTP span 会被记录，但***不会***以聊天模型 span 为父级——因为该 SDK 的异步流式执行路径在调用 Spring AI 的 HTTP 客户端之前跳转到了 `ForkJoinPool.commonPool()`，从而在该边界处丢失了调用线程的 observation 上下文。

有关详细信息，请参阅 [OpenAI 聊天文档](../integrations/models/openai/chat.md#_observability)和 [Anthropic 聊天文档](../integrations/models/anthropic/chat.md#_observability)。
:::

调用 ChatModel 的 `call` 或 `stream` 方法时，会记录 `gen_ai.client.operation` observation。
它们度量完成方法所花费的时间，并传播相关的跟踪信息。

::: warning
`gen_ai.client.token.usage` 指标用于度量单次模型调用所使用的输入与输出 token 数量。
:::

**低基数键**

<table>
<thead>
<tr>
<th>

名称

</th>
<th>

描述

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`gen_ai.operation.name`

</td>
<td>

正在执行的操作名称。

</td>
</tr>
<tr>
<td>

`gen_ai.system`

</td>
<td>

客户端仪表化识别出的模型提供商。

</td>
</tr>
<tr>
<td>

`gen_ai.request.model`

</td>
<td>

请求所发送到的模型名称。

</td>
</tr>
<tr>
<td>

`gen_ai.response.model`

</td>
<td>

生成响应的模型名称。

</td>
</tr>
</tbody>
</table>

**高基数键**

<table>
<thead>
<tr>
<th>

名称

</th>
<th>

描述

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`gen_ai.request.frequency_penalty`

</td>
<td>

模型请求的频率惩罚（frequency penalty）设置。

</td>
</tr>
<tr>
<td>

`gen_ai.request.max_tokens`

</td>
<td>

模型为请求生成的最大 token 数量。

</td>
</tr>
<tr>
<td>

`gen_ai.request.presence_penalty`

</td>
<td>

模型请求的存在惩罚（presence penalty）设置。

</td>
</tr>
<tr>
<td>

`gen_ai.request.stop_sequences`

</td>
<td>

模型用于停止生成后续 token 的序列列表。

</td>
</tr>
<tr>
<td>

`gen_ai.request.stream`

</td>
<td>

请求是否以流式模式发起。仅在为 `true` 时存在。

</td>
</tr>
<tr>
<td>

`gen_ai.request.temperature`

</td>
<td>

模型请求的温度（temperature）设置。

</td>
</tr>
<tr>
<td>

`gen_ai.request.top_k`

</td>
<td>

模型请求的 top_k 采样设置。

</td>
</tr>
<tr>
<td>

`gen_ai.request.top_p`

</td>
<td>

模型请求的 top_p 采样设置。

</td>
</tr>
<tr>
<td>

`gen_ai.response.finish_reasons`

</td>
<td>

模型停止生成 token 的原因，对应于接收到的每个生成结果。

</td>
</tr>
<tr>
<td>

`gen_ai.response.id`

</td>
<td>

AI 响应的唯一标识符。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.cache_creation.input_tokens`

</td>
<td>

写入提供商托管缓存的输入 token 数量。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.cache_read.input_tokens`

</td>
<td>

从提供商托管缓存中读取的输入 token 数量。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.input_tokens`

</td>
<td>

模型输入（提示词）中使用的 token 数量。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.output_tokens`

</td>
<td>

模型输出（补全）中使用的 token 数量。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.total_tokens`

</td>
<td>

模型交互中使用的 token 总数。

</td>
</tr>
<tr>
<td>

`spring.ai.model.request.tool.names`

</td>
<td>

请求中提供给模型的工具定义列表。

</td>
</tr>
</tbody>
</table>

::: info
对于用户 token 的度量，上表列出了 observation 跟踪中存在的值。
请使用 `ChatModel` 提供的指标名称 `gen_ai.client.token.usage`。
:::

### 聊天提示词与补全数据 {#_chat_prompt_and_completion_data}

聊天提示词与补全数据通常体量较大，且可能包含敏感信息。
出于这些原因，默认情况下不会将其导出。

Spring AI 支持记录聊天提示词与补全数据的日志，这在故障排除场景中非常有用。
当跟踪可用时，日志将包含跟踪信息以便更好地进行关联分析。

| 属性 | 描述 | 默认 |
| --- | --- | --- |
| `spring.ai.chat.observations.log-prompt` | 记录提示词内容。`true` 或 `false` | `false` |
| `spring.ai.chat.observations.log-completion` | 记录补全内容。`true` 或 `false` | `false` |
| `spring.ai.chat.observations.include-error-logging` | 在 observation 中包含错误日志。`true` 或 `false` | `false` |

::: warning
如果启用聊天提示词与补全数据的日志记录，可能会有泄露敏感或隐私信息的风险。
请谨慎操作！
:::

## 工具调用 {#_tool_calling}

在聊天模型交互的上下文中执行工具调用时，会记录 `spring.ai.tool` observation。
它们度量完成工具调用所花费的时间，并传播相关的跟踪信息。

**低基数键**

<table>
<thead>
<tr>
<th>

名称

</th>
<th>

描述

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`gen_ai.operation.name`

</td>
<td>

正在执行的操作名称。固定为 `execute_tool`。

</td>
</tr>
<tr>
<td>

`gen_ai.system`

</td>
<td>

负责该操作的提供商。固定为 `spring_ai`。

</td>
</tr>
<tr>
<td>

`spring.ai.kind`

</td>
<td>

Spring AI 执行的操作类型。固定为 `tool_call`。

</td>
</tr>
<tr>
<td>

`spring.ai.tool.definition.name`

</td>
<td>

工具的名称。

</td>
</tr>
<tr>
<td>

`spring.ai.tool.type`

</td>
<td>

工具的类型。默认值为 `function`。

</td>
</tr>
</tbody>
</table>

**高基数键**

<table>
<tbody>
<tr>
<td>

名称

</td>
<td>

描述

</td>
</tr>
<tr>
<td>

`spring.ai.tool.definition.description`

</td>
<td>

工具的描述。

</td>
</tr>
<tr>
<td>

`spring.ai.tool.definition.schema`

</td>
<td>

用于调用该工具的形参架构（schema）。

</td>
</tr>
<tr>
<td>

`spring.ai.tool.call.id`

</td>
<td>

聊天模型识别出的工具调用 ID。

</td>
</tr>
<tr>
<td>

`spring.ai.tool.call.arguments`

</td>
<td>

工具调用的输入实参。（仅在启用时）

</td>
</tr>
<tr>
<td>

`spring.ai.tool.call.result`

</td>
<td>

工具调用执行的结果。（仅在启用时）

</td>
</tr>
</tbody>
</table>

### 工具调用实参与结果数据 {#_tool_call_arguments_and_result_data}

来自工具调用的输入实参和结果默认不会导出，因为它们可能包含敏感数据。

Spring AI 支持将工具调用实参与结果数据导出为 span 属性。

| 属性 | 描述 | 默认 |
| --- | --- | --- |
| `spring.ai.tools.observations.include-content` | 在 observation 中包含工具调用内容。`true` 或 `false` | `false` |

::: warning
如果在 observation 中启用工具调用实参和结果的包含选项，可能会有泄露敏感或隐私信息的风险。
请谨慎操作！
:::

## EmbeddingModel {#_embeddingmodel}

::: info
Google GenAI、Mistral AI、Ollama、OpenAI、Transformers (ONNX) 和 Google Vertex AI 的 `EmbeddingModel` 实现均会记录 observation。
:::

调用嵌入模型方法时会记录 `gen_ai.client.operation` observation。
它们度量完成方法所花费的时间，并传播相关的跟踪信息。

::: warning
`gen_ai.client.token.usage` 指标用于度量单次模型调用所使用的输入与输出 token 数量。
:::

**低基数键**

<table>
<thead>
<tr>
<th>

名称

</th>
<th>

描述

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`gen_ai.operation.name`

</td>
<td>

正在执行的操作名称。

</td>
</tr>
<tr>
<td>

`gen_ai.system`

</td>
<td>

客户端仪表化识别出的模型提供商。

</td>
</tr>
<tr>
<td>

`gen_ai.request.model`

</td>
<td>

请求所发送到的模型名称。

</td>
</tr>
<tr>
<td>

`gen_ai.response.model`

</td>
<td>

生成响应的模型名称。

</td>
</tr>
</tbody>
</table>

**高基数键**

<table>
<thead>
<tr>
<th>

名称

</th>
<th>

描述

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`gen_ai.request.embedding.dimensions`

</td>
<td>

生成的输出嵌入所具有的维度数。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.input_tokens`

</td>
<td>

模型输入中使用的 token 数量。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.total_tokens`

</td>
<td>

模型交互中使用的 token 总数。

</td>
</tr>
</tbody>
</table>

::: info
对于用户 token 的度量，上表列出了 observation 跟踪中存在的值。
请使用 `EmbeddingModel` 提供的指标名称 `gen_ai.client.token.usage`。
:::

## Image Model {#_image_model}

::: info
Google GenAI、OpenAI 和 Stability AI 的 `ImageModel` 实现均会记录 observation。
:::

调用图像模型方法时会记录 `gen_ai.client.operation` observation。
它们度量完成方法所花费的时间，并传播相关的跟踪信息。

::: warning
`gen_ai.client.token.usage` 指标用于度量单次模型调用所使用的输入与输出 token 数量。
:::

**低基数键**

<table>
<thead>
<tr>
<th>

名称

</th>
<th>

描述

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`gen_ai.operation.name`

</td>
<td>

正在执行的操作名称。

</td>
</tr>
<tr>
<td>

`gen_ai.system`

</td>
<td>

客户端仪表化识别出的模型提供商。

</td>
</tr>
<tr>
<td>

`gen_ai.request.model`

</td>
<td>

请求所发送到的模型名称。

</td>
</tr>
</tbody>
</table>

**高基数键**

<table>
<thead>
<tr>
<th>

名称

</th>
<th>

描述

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`gen_ai.request.image.response_format`

</td>
<td>

返回生成图像的格式。

</td>
</tr>
<tr>
<td>

`gen_ai.request.image.size`

</td>
<td>

要生成的图像大小（例如 `1024x1024`）。

</td>
</tr>
<tr>
<td>

`gen_ai.request.image.style`

</td>
<td>

要生成的图像风格。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.input_tokens`

</td>
<td>

模型输入中使用的 token 数量。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.output_tokens`

</td>
<td>

模型输出中使用的 token 数量。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.total_tokens`

</td>
<td>

模型交互中使用的 token 总数。

</td>
</tr>
</tbody>
</table>

### 图像提示词数据 {#_image_prompt_data}

图像提示词数据通常体量较大，且可能包含敏感信息。
出于这些原因，默认情况下不会将其导出。

Spring AI 支持记录图像提示词数据的日志，这在故障排除场景中非常有用。
当跟踪可用时，日志将包含跟踪信息以便更好地进行关联分析。

| 属性 | 描述 | 默认 |
| --- | --- | --- |
| `spring.ai.image.observations.log-prompt` | 记录图像提示词内容。`true` 或 `false` | `false` |

::: warning
如果启用图像提示词数据的日志记录，可能会有泄露敏感或隐私信息的风险。
请谨慎操作！
:::

## Text-to-Speech Model {#_text_to_speech_model}

::: info
可观测性功能目前仅支持来自以下 AI 模型提供商的 `TextToSpeechModel` 实现：OpenAI、ElevenLabs、Google GenAI。
:::

调用文本转语音模型的方法时（无论 `call` 还是 `stream`，流式调用为单个 observation，从订阅开始直到流结束），都会记录 `gen_ai.client.operation` observation。
它们度量完成方法所花费的时间，并传播相关的跟踪信息。

::: warning
`gen_ai.client.token.usage` 指标用于度量单次模型调用所使用的输入与输出 token 数量。
:::

**低基数键**

<table>
<thead>
<tr>
<th>

名称

</th>
<th>

描述

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`gen_ai.operation.name`

</td>
<td>

正在执行的操作名称：`text_to_speech`。

</td>
</tr>
<tr>
<td>

`gen_ai.system`

</td>
<td>

客户端仪表化识别出的模型提供商。

</td>
</tr>
<tr>
<td>

`gen_ai.request.model`

</td>
<td>

请求所发送到的模型名称。

</td>
</tr>
</tbody>
</table>

**高基数键**

<table>
<thead>
<tr>
<th>

名称

</th>
<th>

描述

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`gen_ai.request.audio.voice`

</td>
<td>

用于合成语音的声音。

</td>
</tr>
<tr>
<td>

`gen_ai.request.audio.response_format`

</td>
<td>

返回合成音频的格式。

</td>
</tr>
<tr>
<td>

`gen_ai.request.audio.speed`

</td>
<td>

合成语音的速度。

</td>
</tr>
<tr>
<td>

`gen_ai.request.stream`

</td>
<td>

请求是否以流式模式发起。仅在为 `true` 时存在。

</td>
</tr>
</tbody>
</table>

### 文本转语音文本数据 {#_text_to_speech_text_data}

提供给模型的文本可能包含敏感信息，因此默认情况下不会将其导出。
返回的音频则绝不会被导出。

Spring AI 支持记录文本的日志，这在故障排除场景中非常有用。
当跟踪可用时，日志将包含跟踪信息以便更好地进行关联分析。

| 属性 | 描述 | 默认 |
| --- | --- | --- |
| `spring.ai.audio.speech.observations.log-text` | 记录提供给文本转语音模型的文本。`true` 或 `false` | `false` |

::: warning
如果启用文本转语音文本的日志记录，可能会有泄露敏感或隐私信息的风险。
请谨慎操作！
:::

## Transcription Model {#_transcription_model}

::: info
可观测性功能目前仅支持来自以下 AI 模型提供商的 `TranscriptionModel` 实现：OpenAI、Google GenAI。
:::

调用语音转录模型的方法时（无论 `call` 还是 `stream`），都会记录 `gen_ai.client.operation` observation。
它们度量完成方法所花费的时间，并传播相关的跟踪信息。

::: warning
`gen_ai.client.token.usage` 指标用于度量单次模型调用所使用的输入与输出 token 数量。
:::

**低基数键**

<table>
<thead>
<tr>
<th>

名称

</th>
<th>

描述

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`gen_ai.operation.name`

</td>
<td>

正在执行的操作名称：`transcription`。

</td>
</tr>
<tr>
<td>

`gen_ai.system`

</td>
<td>

客户端仪表化识别出的模型提供商。

</td>
</tr>
<tr>
<td>

`gen_ai.request.model`

</td>
<td>

请求所发送到的模型名称。

</td>
</tr>
</tbody>
</table>

**高基数键**

<table>
<thead>
<tr>
<th>

名称

</th>
<th>

描述

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`gen_ai.request.stream`

</td>
<td>

请求是否以流式模式发起。仅在为 `true` 时存在。

</td>
</tr>
</tbody>
</table>

提供给模型的音频绝不会被描述（其名称通常是调用方机器上的路径），也绝不会被 observation 处理程序读取，因为该音频可能是模型仅消费一次的流。

### 语音转录文本数据 {#_transcript_data}

转录模型返回的转录文本通常属于个人数据，因此默认情况下不会将其导出。

Spring AI 支持记录转录文本的日志，这在故障排除场景中非常有用。
当跟踪可用时，日志将包含跟踪信息以便更好地进行关联分析。

| 属性 | 描述 | 默认 |
| --- | --- | --- |
| `spring.ai.audio.transcription.observations.log-transcript` | 记录转录模型返回的转录文本。`true` 或 `false` | `false` |

::: warning
如果启用转录文本的日志记录，可能会有泄露敏感或隐私信息的风险。
请谨慎操作！
:::

## Decision Model {#_decision_model}

调用决策模型方法时，会记录带有 `decision` 操作名称的 `gen_ai.client.operation` observation。
它们度量完成方法所花费的时间，并传播相关的跟踪信息。
包含多个问题的请求被视为单个操作：其持续时间和 token 使用量仅记录一次。
决策请求不携带生成参数，因此不会记录任何生成参数。

**低基数键**

<table>
<thead>
<tr>
<th>

名称

</th>
<th>

描述

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`gen_ai.operation.name`

</td>
<td>

正在执行的操作名称，固定为 `decision`。

</td>
</tr>
<tr>
<td>

`gen_ai.system`

</td>
<td>

客户端仪表化识别出的模型提供商。

</td>
</tr>
<tr>
<td>

`gen_ai.request.model`

</td>
<td>

请求所发送到的模型名称。

</td>
</tr>
<tr>
<td>

`gen_ai.response.model`

</td>
<td>

生成响应的模型名称。

</td>
</tr>
</tbody>
</table>

**高基数键**

<table>
<thead>
<tr>
<th>

名称

</th>
<th>

描述

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`gen_ai.response.id`

</td>
<td>

AI 响应的唯一标识符（当提供商返回时）。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.input_tokens`

</td>
<td>

模型输入中使用的 token 数量。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.output_tokens`

</td>
<td>

模型输出中使用的 token 数量。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.total_tokens`

</td>
<td>

模型交互中使用的 token 总数。

</td>
</tr>
</tbody>
</table>

## 向量存储 {#_vector_stores}

除 [Amazon Bedrock Knowledge Base](../integrations/vector-stores/bedrock-knowledge-base.md) 存储之外，Spring AI 中的所有向量存储实现均已完成仪表化，可通过 Micrometer 提供指标和分布式跟踪数据。

与向量存储交互时，会记录 `db.vector.client.operation` observation。
它们度量在 `query`、`add`、`upsert` 和 `delete` 操作上花费的时间，并传播相关的跟踪信息。

**低基数键**

<table>
<thead>
<tr>
<th>

名称

</th>
<th>

描述

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`db.operation.name`

</td>
<td>

正在执行的操作或命令名称。为 `add`、`upsert`、`delete` 或 `query` 之一。

</td>
</tr>
<tr>
<td>

`db.system`

</td>
<td>

客户端仪表化识别出的数据库管理系统（DBMS）产品。为 `VectorStoreProvider` 的值之一：`azure`、`cassandra`、`chroma`、`couchbase`、`elasticsearch`、`gemfire`、`mariadb`、`milvus`、`mongodb`、`neo4j`、`opensearch`、`oracle`、`pg_vector`、`pinecone`、`qdrant`、`redis`、`s3_vector`、`simple`、`typesense`、`weaviate`。

</td>
</tr>
<tr>
<td>

`spring.ai.kind`

</td>
<td>

Spring AI 中的框架 API 类型：`vector_store`。

</td>
</tr>
</tbody>
</table>

**高基数键**

<table>
<thead>
<tr>
<th>

名称

</th>
<th>

描述

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`db.collection.name`

</td>
<td>

数据库中集合（表、容器）的名称。

</td>
</tr>
<tr>
<td>

`db.namespace`

</td>
<td>

包含服务器地址和端口的完全限定数据库名称。

</td>
</tr>
<tr>
<td>

`db.search.similarity_metric`

</td>
<td>

相似度搜索中使用的度量指标。

</td>
</tr>
<tr>
<td>

`db.vector.dimension_count`

</td>
<td>

向量的维度。

</td>
</tr>
<tr>
<td>

`db.vector.field_name`

</td>
<td>

向量的字段名称（例如字段名）。

</td>
</tr>
<tr>
<td>

`db.vector.query.content`

</td>
<td>

正在执行的搜索查询内容。

</td>
</tr>
<tr>
<td>

`db.vector.query.filter`

</td>
<td>

搜索查询中使用的元数据筛选器。

</td>
</tr>
<tr>
<td>

`db.vector.query.similarity_threshold`

</td>
<td>

接受所有搜索得分的相似度阈值。阈值 0.0 表示接受任何相似度或禁用相似度阈值筛选。阈值 1.0 表示要求完全匹配。

</td>
</tr>
<tr>
<td>

`db.vector.query.top_k`

</td>
<td>

查询返回的 top-k 个最相似向量。

</td>
</tr>
</tbody>
</table>

### 响应数据 {#_response_data}

向量搜索响应数据通常体量较大，且可能包含敏感信息。
出于这些原因，默认情况下不会将其导出。

Spring AI 支持以 `INFO` 级别记录查询返回的文档日志，这在故障排除场景中非常有用。
文档仅写入日志，绝不会添加到 observation 中。
当跟踪可用时，日志将包含跟踪信息以便更好地进行关联分析。

| 属性 | 描述 | 默认 |
| --- | --- | --- |
| `spring.ai.vectorstore.observations.log-query-response` | 记录向量存储查询响应内容。`true` 或 `false` | `false` |

::: warning
如果启用向量搜索响应数据的日志记录，可能会有泄露敏感或隐私信息的风险。
请谨慎操作！
:::

## 本节内容 {#_in_this_section}

- [指标参考](./metrics.md)