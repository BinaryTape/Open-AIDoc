# 可观测性

Spring AI 基于 Spring 生态系统中的可观测性功能，为与 AI 相关的操作提供洞察。它为其核心组件提供指标和跟踪功能：`ChatClient`（包括 `Advisor`）、`ChatModel`、`EmbeddingModel`、`ImageModel` 和 `VectorStore`。

请参阅 [Spring Boot Metrics](https://docs.spring.io/spring-boot/reference/actuator/metrics.html) 与 [Spring Boot Tracing](https://docs.spring.io/spring-boot/reference/actuator/tracing.html) 文档，在你的应用程序中启用指标与跟踪支持。

::: info
低基数键将同时添加到指标和跟踪中，而高基数键仅会添加到跟踪中。
:::

## Chat Client {#_chat_client}

当调用 ChatClient 的 `call()` 或 `stream()` 操作时，会记录 `spring.ai.chat.client` 观测。
它们测量执行调用所花费的时间，并传播相关的跟踪信息。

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

始终为 `framework`。

</td>
</tr>
<tr>
<td>

`gen_ai.system`

</td>
<td>

始终为 `spring_ai`。

</td>
</tr>
<tr>
<td>

`spring.ai.chat.client.stream`

</td>
<td>

Chat 模型的响应是否为流式 - `true or false`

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

已配置的 Chat Client Advisor 列表。

</td>
</tr>
<tr>
<td>

`spring.ai.chat.client.conversation.id`

</td>
<td>

使用聊天记忆（Chat Memory）时对话的标识符。

</td>
</tr>
<tr>
<td>

`spring.ai.chat.client.tool.names`

</td>
<td>

传递给 Chat Client 的工具名称。

</td>
</tr>
</tbody>
</table>

### Prompt 和 Completion 数据 {#_prompt_and_completion_data}

`ChatClient` 的 Prompt 和 Completion 数据通常体积较大，且可能包含敏感信息。
出于这些原因，默认不会导出它们。

Spring AI 支持记录 Prompt 和 Completion 数据的日志，以帮助进行调试和故障排除。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `spring.ai.chat.client.observations.log-prompt` | 是否记录 Chat Client 的 Prompt 内容日志。 | `false` |
| `spring.ai.chat.client.observations.log-completion` | 是否记录 Chat Client 的 Completion 内容日志。 | `false` |

::: warning
如果启用 Chat Client 的 Prompt 和 Completion 数据的日志记录，会有泄露敏感或私密信息的风险。请务必谨慎！
:::

### Chat Client Advisor {#_chat_client_advisors}

当 Advisor 执行时，会记录 `spring.ai.advisor` 观测。
它们测量在 Advisor 中花费的时间（包括在内部 Advisor 上花费的时间），并传播相关的跟踪信息。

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

始终为 `framework`。

</td>
</tr>
<tr>
<td>

`gen_ai.system`

</td>
<td>

始终为 `spring_ai`。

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

Advisor 链中的 Advisor 顺序。

</td>
</tr>
</tbody>
</table>

## Chat Model {#_chat_model}

::: info
OpenAI 和 Anthropic 的 Chat 模型***确实***会发出 HTTP 层观测（Chat Model 层 + HTTP 层），但对 OpenAI 流式调用存在一项限制。
HTTP 层观测携带 HTTP 方法、URI、状态码，并通过网络线路向下游服务（AI 网关、代理、OpenAI 兼容推理服务器）传播 `traceparent`。

对于同步调用以及 Anthropic 流式调用，`okhttp.requests` Span 会正确嵌套在 `gen_ai.client.operation` Span 之下。
对于 OpenAI 流式调用，虽然记录了 HTTP Span，但它***没有***挂在 Chat Model Span 下作为父级——SDK 的异步流式处理路径在调用 Spring AI 的 HTTP 客户端之前跳转到了 `ForkJoinPool.commonPool()`，在此边界处丢失了调用线程的观测上下文。

详情请参阅 [OpenAI 聊天文档](../api/chat/openai-chat.md#_observability) 和 [Anthropic 聊天文档](../api/chat/anthropic-chat.md#_observability)。
:::

当调用 ChatModel 的 `call` 或 `stream` 方法时，会记录 `gen_ai.client.operation` 观测。
它们测量方法完成所花费的时间，并传播相关的跟踪信息。

::: warning
`gen_ai.client.token.usage` 指标测量单次模型调用所使用的输入与输出 Token 数量。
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

正在执行的操作的名称。

</td>
</tr>
<tr>
<td>

`gen_ai.system`

</td>
<td>

客户端插桩识别的模型提供商。

</td>
</tr>
<tr>
<td>

`gen_ai.request.model`

</td>
<td>

正在请求的模型名称。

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

模型为请求生成的最大 Token 数量。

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

模型用于停止继续生成 Token 的停止序列列表。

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

模型请求的采样温度（temperature）设置。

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

模型停止生成 Token 的原因，对应收到的每个生成项。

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

写入提供商托管缓存的输入 Token 数量。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.cache_read.input_tokens`

</td>
<td>

从提供商托管缓存中提供的输入 Token 数量。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.input_tokens`

</td>
<td>

模型输入（Prompt）中使用的 Token 数量。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.output_tokens`

</td>
<td>

模型输出（Completion）中使用的 Token 数量。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.total_tokens`

</td>
<td>

模型交互中使用的总 Token 数量。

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
关于测量用户 Token，上表列出了观测跟踪中存在的值。
请使用 `ChatModel` 提供的指标名称 `gen_ai.client.token.usage`。
:::

### Chat Prompt 和 Completion 数据 {#_chat_prompt_and_completion_data}

Chat Prompt 和 Completion 数据通常体积较大，且可能包含敏感信息。
出于这些原因，默认不会导出它们。

Spring AI 支持记录 Chat Prompt 和 Completion 数据的日志，这在排查故障场景下非常有用。当跟踪可用时，日志将包含跟踪信息以便更好地进行关联。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `spring.ai.chat.observations.log-prompt` | 记录 Prompt 内容日志。`true` 或 `false` | `false` |
| `spring.ai.chat.observations.log-completion` | 记录 Completion 内容日志。`true` 或 `false` | `false` |
| `spring.ai.chat.observations.include-error-logging` | 在观测中包含错误日志记录。`true` 或 `false` | `false` |

::: warning
如果启用 Chat Prompt 和 Completion 数据的日志记录，会有泄露敏感或私密信息的风险。请务必谨慎！
:::

## 工具调用 {#_tool_calling}

在 Chat 模型交互的上下文中执行工具调用时，会记录 `spring.ai.tool` 观测。它们测量完成工具调用所花费的时间，并传播相关的跟踪信息。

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

正在执行的操作的名称。始终为 `execute_tool`。

</td>
</tr>
<tr>
<td>

`gen_ai.system`

</td>
<td>

负责该操作的提供商。始终为 `spring_ai`。

</td>
</tr>
<tr>
<td>

`spring.ai.kind`

</td>
<td>

Spring AI 执行的操作类型。始终为 `tool_call`。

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

工具的类型。默认情况下为 `function`。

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

工具调用的 ID，由 Chat 模型识别。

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

工具调用的输入实参和结果默认不会导出，因为它们可能包含敏感内容。

Spring AI 支持将工具调用的实参与结果数据导出为 Span 属性。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `spring.ai.tools.observations.include-content` | 在观测中包含工具调用内容。`true` 或 `false` | `false` |

::: warning
如果启用在观测中包含工具调用实参与结果，会有泄露敏感或私密信息的风险。请务必谨慎！
:::

## EmbeddingModel {#_embeddingmodel}

::: info
可观测性功能目前仅支持来自以下 AI 模型提供商的 `EmbeddingModel` 实现：Mistral AI、Ollama 和 OpenAI。
未来的版本将支持更多的 AI 模型提供商。
:::

在调用 Embedding 模型方法时会记录 `gen_ai.client.operation` 观测。
它们测量方法完成所花费的时间，并传播相关的跟踪信息。

::: warning
`gen_ai.client.token.usage` 指标测量单次模型调用所使用的输入与输出 Token 数量。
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

正在执行的操作的名称。

</td>
</tr>
<tr>
<td>

`gen_ai.system`

</td>
<td>

客户端插桩识别的模型提供商。

</td>
</tr>
<tr>
<td>

`gen_ai.request.model`

</td>
<td>

正在请求的模型名称。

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

生成的输出 Embedding 所具有的维度数。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.input_tokens`

</td>
<td>

模型输入中使用的 Token 数量。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.total_tokens`

</td>
<td>

模型交互中使用的总 Token 数量。

</td>
</tr>
</tbody>
</table>

::: info
关于测量用户 Token，上表列出了观测跟踪中存在的值。
请使用 `EmbeddingModel` 提供的指标名称 `gen_ai.client.token.usage`。
:::

## Image Model {#_image_model}

::: info
可观测性功能目前仅支持来自以下 AI 模型提供商的 `ImageModel` 实现：OpenAI、Stability AI。
未来的版本将支持更多的 AI 模型提供商。
:::

在调用 Image 模型方法时会记录 `gen_ai.client.operation` 观测。
它们测量方法完成所花费的时间，并传播相关的跟踪信息。

::: warning
`gen_ai.client.token.usage` 指标测量单次模型调用所使用的输入与输出 Token 数量。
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

正在执行的操作的名称。

</td>
</tr>
<tr>
<td>

`gen_ai.system`

</td>
<td>

客户端插桩识别的模型提供商。

</td>
</tr>
<tr>
<td>

`gen_ai.request.model`

</td>
<td>

正在请求的模型名称。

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

返回所生成图像的格式。

</td>
</tr>
<tr>
<td>

`gen_ai.request.image.size`

</td>
<td>

要生成的图像尺寸（例如 `1024x1024`）。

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

模型输入中使用的 Token 数量。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.output_tokens`

</td>
<td>

模型输出中使用的 Token 数量。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.total_tokens`

</td>
<td>

模型交互中使用的总 Token 数量。

</td>
</tr>
</tbody>
</table>

### 图像 Prompt 数据 {#_image_prompt_data}

图像 Prompt 数据通常体积较大，且可能包含敏感信息。
出于这些原因，默认不会导出它们。

Spring AI 支持记录图像 Prompt 数据日志，这在排查故障场景下非常有用。当跟踪可用时，日志将包含跟踪信息以便更好地进行关联。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `spring.ai.image.observations.log-prompt` | 记录图像 Prompt 内容日志。`true` 或 `false` | `false` |

::: warning
如果启用图像 Prompt 数据的日志记录，会有泄露敏感或私密信息的风险。请务必谨慎！
:::

## Text-to-Speech Model {#_text_to_speech_model}

::: info
可观测性功能目前仅支持来自以下 AI 模型提供商的 `TextToSpeechModel` 实现：OpenAI、ElevenLabs、Google GenAI。
:::

在调用文本转语音模型方法时（无论是 `call` 还是 `stream`，流式调用为一个观测，从订阅开始直到流结束），都会记录 `gen_ai.client.operation` 观测。
它们测量方法完成所花费的时间，并传播相关的跟踪信息。

::: warning
`gen_ai.client.token.usage` 指标测量单次模型调用所使用的输入与输出 Token 数量。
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

正在执行的操作的名称：`text_to_speech`。

</td>
</tr>
<tr>
<td>

`gen_ai.system`

</td>
<td>

客户端插桩识别的模型提供商。

</td>
</tr>
<tr>
<td>

`gen_ai.request.model`

</td>
<td>

正在请求的模型名称。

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

用于合成语音的音色。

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

合成语音的语速。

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

提供给模型的文本可能包含敏感信息，因此默认不会导出。
返回的音频则绝不会导出。

Spring AI 支持记录文本日志，这在排查故障场景下非常有用。
当跟踪可用时，日志将包含跟踪信息以便更好地进行关联。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `spring.ai.audio.speech.observations.log-text` | 记录提供给文本转语音模型的文本日志。`true` 或 `false` | `false` |

::: warning
如果启用文本转语音文本的日志记录，会有泄露敏感或私密信息的风险。请务必谨慎！
:::

## Transcription Model {#_transcription_model}

::: info
可观测性功能目前仅支持来自以下 AI 模型提供商的 `TranscriptionModel` 实现：OpenAI、Google GenAI。
:::

在调用转录模型方法时（无论是 `call` 还是 `stream`），都会记录 `gen_ai.client.operation` 观测。
它们测量方法完成所花费的时间，并传播相关的跟踪信息。

::: warning
`gen_ai.client.token.usage` 指标测量单次模型调用所使用的输入与输出 Token 数量。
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

正在执行的操作的名称：`transcription`。

</td>
</tr>
<tr>
<td>

`gen_ai.system`

</td>
<td>

客户端插桩识别的模型提供商。

</td>
</tr>
<tr>
<td>

`gen_ai.request.model`

</td>
<td>

正在请求的模型名称。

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

提供给模型的音频绝不会被描述（其名称通常是调用方计算机上的路径），并且绝不会被观测处理程序读取，因为该音频可能是一个模型仅消费一次的流。

### 转录数据 {#_transcript_data}

转录模型返回的转录文本通常属于个人数据，因此默认不会导出。

Spring AI 支持记录转录文本日志，这在排查故障场景下非常有用。
当跟踪可用时，日志将包含跟踪信息以便更好地进行关联。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `spring.ai.audio.transcription.observations.log-transcript` | 记录转录模型返回的转录文本日志。`true` 或 `false` | `false` |

::: warning
如果启用转录文本的日志记录，会有泄露敏感或私密信息的风险。请务必谨慎！
:::

## Decision Model {#_decision_model}

在调用 Decision 模型方法时会记录 `gen_ai.client.operation` 观测，其操作名称为 `decision`。
它们测量方法完成所花费的时间，并传播相关的跟踪信息。
包含多个问题的请求被视为单个操作：其持续时间和 Token 使用量仅记录一次。
Decision 请求不携带任何生成参数，因此不会记录任何生成参数。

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

正在执行的操作的名称，始终为 `decision`。

</td>
</tr>
<tr>
<td>

`gen_ai.system`

</td>
<td>

客户端插桩识别的模型提供商。

</td>
</tr>
<tr>
<td>

`gen_ai.request.model`

</td>
<td>

正在请求的模型名称。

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

AI 响应的唯一标识符（当提供商上报时）。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.input_tokens`

</td>
<td>

模型输入中使用的 Token 数量。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.output_tokens`

</td>
<td>

模型输出中使用的 Token 数量。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.total_tokens`

</td>
<td>

模型交互中使用的总 Token 数量。

</td>
</tr>
</tbody>
</table>

## 向量存储 (Vector Stores) {#_vector_stores}

Spring AI 中的所有向量存储实现都经过插桩，可通过 Micrometer 提供指标和分布式跟踪数据。

当与 Vector Store 交互时，会记录 `db.vector.client.operation` 观测。
它们测量在 `query`、`add`、`upsert` 和 `delete` 操作上花费的时间，并传播相关的跟踪信息。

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

正在执行的操作或命令的名称。取值为 `add`、`upsert`、`delete` 或 `query` 之一。

</td>
</tr>
<tr>
<td>

`db.system`

</td>
<td>

客户端插桩识别的数据库管理系统（DBMS）产品。取值为 `pg_vector`、`azure`、`cassandra`、`chroma`、`elasticsearch`、`milvus`、`neo4j`、`opensearch`、`qdrant`、`redis`、`typesense`、`weaviate`、`pinecone`、`oracle`、`mongodb`、`gemfire`、`simple` 之一。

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

数据库内的集合（表、容器）名称。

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

`db.vector.query.response.documents`

</td>
<td>

相似度搜索查询返回的文档。可选。

</td>
</tr>
<tr>
<td>

`db.vector.query.similarity_threshold`

</td>
<td>

接受所有搜索分数的相似度阈值。阈值 0.0 表示接受任意相似度或禁用相似度阈值筛选。阈值 1.0 表示要求完全匹配。

</td>
</tr>
<tr>
<td>

`db.vector.query.top_k`

</td>
<td>

查询返回的前 k 个最相似向量。

</td>
</tr>
</tbody>
</table>

### 响应数据 {#_response_data}

向量搜索响应数据通常体积较大，且可能包含敏感信息。
出于这些原因，默认不会导出它们。

Spring AI 支持记录向量搜索响应数据日志，这在排查故障场景下非常有用。当跟踪可用时，日志将包含跟踪信息以便更好地进行关联。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `spring.ai.vectorstore.observations.log-query-response` | 记录向量存储查询响应内容日志。`true` 或 `false` | `false` |

::: warning
如果启用向量搜索响应数据的日志记录，会有泄露敏感或私密信息的风险。请务必谨慎！
:::

## 更多指标参考 {#_more_metrics_reference}

本节记录了 Spring AI 组件发出的指标在 Prometheus 中的呈现形式。

### 指标命名约定 {#_metric_naming_conventions}

Spring AI 使用 Micrometer。基础指标名称使用点号（例如 `gen_ai.client.operation`），Prometheus 会将其导出为带下划线和标准后缀的形式：

- ***Timers（计时器）*** → `<base>_seconds_count`、`<base>_seconds_sum`、`<base>_seconds_max` 以及（受支持时）`<base>_active_count`
- ***Counters（计数器）*** → `<base>_total`（单调递增）

::: info
以下展示了基础指标名称如何展开为 Prometheus 时间序列。

| 基础指标名称 | 导出的时间序列 |
| --- | --- |
| `gen_ai.client.operation` | `gen_ai_client_operation_seconds_count`<br> `gen_ai_client_operation_seconds_sum`<br> `gen_ai_client_operation_seconds_max`<br> `gen_ai_client_operation_active_count` |
| `db.vector.client.operation` | `db_vector_client_operation_seconds_count`<br> `db_vector_client_operation_seconds_sum`<br> `db_vector_client_operation_seconds_max`<br> `db_vector_client_operation_active_count` |
:::

#### 参考 {#_references}

- OpenTelemetry — [生成式 AI 语义约定（概览）](https://opentelemetry.io/docs/specs/semconv/gen-ai/)
- Micrometer — [计量器命名（Naming Meters）](https://docs.micrometer.io/micrometer/reference/concepts/naming.html)

### Chat Client 指标 {#_chat_client_metrics}

| 指标名称 | 类型 | 单位 | 描述 |
| --- | --- | --- | --- |
| `gen_ai_chat_client_operation_seconds_sum` | Timer | seconds | 在 ChatClient 操作（call/stream）中花费的总时间 |
| `gen_ai_chat_client_operation_seconds_count` | Counter | count | 已完成的 ChatClient 操作数量 |
| `gen_ai_chat_client_operation_seconds_max` | Gauge | seconds | 观测到的 ChatClient 操作最大持续时间 |
| `gen_ai_chat_client_operation_active_count` | Gauge | count | 当前正在进行的 ChatClient 操作数量 |

**活动中（Active）对比已完成（Completed）**：`***active_count` 显示正在进行的调用；`_seconds***` 系列仅反映已完成的调用。

### Chat Model 指标（模型提供商执行） {#_chat_model_metrics_model_provider_execution}

| 指标名称 | 类型 | 单位 | 描述 |
| --- | --- | --- | --- |
| `gen_ai_client_operation_seconds_sum` | Timer | seconds | 执行 Chat 模型操作的总时间 |
| `gen_ai_client_operation_seconds_count` | Counter | count | 已完成的 Chat 模型操作数量 |
| `gen_ai_client_operation_seconds_max` | Gauge | seconds | 观测到的 Chat 模型操作最大持续时间 |
| `gen_ai_client_operation_active_count` | Gauge | count | 当前正在进行的 Chat 模型操作数量 |

#### Token 使用量 {#_token_usage}

| 指标名称 | 类型 | 单位 | 描述 |
| --- | --- | --- | --- |
| `gen_ai_client_token_usage_total` | Counter | tokens | 消耗的总 Token 数，按 Token 类型标记 |

#### 标签 {#_labels}

| 标签 | 含义 |
| --- | --- |
| `gen_ai_token_type=input` | 发送给模型的 Prompt Token |
| `gen_ai_token_type=output` | 模型返回的 Completion Token |
| `gen_ai_token_type=total` | 输入 + 输出 |

### Vector Store 指标 {#_vector_store_metrics}

| 指标名称 | 类型 | 单位 | 描述 |
| --- | --- | --- | --- |
| `db_vector_client_operation_seconds_sum` | Timer | seconds | 在向量存储操作（add/upsert/delete/query）中花费的总时间 |
| `db_vector_client_operation_seconds_count` | Counter | count | 已完成的向量存储操作数量 |
| `db_vector_client_operation_seconds_max` | Gauge | seconds | 观测到的向量存储操作最大持续时间 |
| `db_vector_client_operation_active_count` | Gauge | count | 当前正在进行的向量存储操作数量 |

#### 标签 {#_labels_2}

| 标签 | 含义 |
| --- | --- |
| `db_operation_name` | 操作类型（`add`、`upsert`、`delete`、`query`） |
| `db_system` | 向量数据库/提供商（`redis`、`chroma`、`pgvector` 等） |
| `spring_ai_kind` | `vector_store` |

### 理解活动中（Active）与已完成（Completed） {#_understanding_active_vs_completed}

- ***活动中（`*_active_count`）*** — 正在进行的操作的瞬时度量（并发/负载）。
- ***已完成（`*_seconds_sum|count|max`）*** — 已完成操作的统计信息：
- `_seconds_sum / _seconds_count` → 平均延迟
- `_seconds_max` → 自上次抓取以来的最高水位线（取决于注册表行为）