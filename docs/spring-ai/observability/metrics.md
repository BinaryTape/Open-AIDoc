# 指标参考

本页列出了 Spring AI 的观测（observation）所生成的指标，以及它们在 Prometheus 中的名称。
[可观测性](./index.md)介绍了这些观测及其键。

## 观测如何转换为指标 {#_how_observations_become_metrics}

Spring Boot 会为每个观测记录两个计时器：

- 一个以观测名称命名的计时器，用于已完成的操作。
  它为观测的每个低基数（low-cardinality）键提供了一个标签，以及一个带有异常类名称的 `error` 标签（当操作成功时为 `none`）。
- 一个以观测名称后追加 `.active` 命名的长任务计时器，用于仍在运行的操作。

Prometheus 会将名称中的点号替换为下划线，并添加单位和后缀。
对于 `gen_ai.client.operation` 观测，对应的时间序列为：

| 时间序列 | 含义 |
| --- | --- |
| `gen_ai_client_operation_seconds_count` | 已完成操作的数量 |
| `gen_ai_client_operation_seconds_sum` | 已完成操作的总耗时 |
| `gen_ai_client_operation_seconds_max` | 近期时间窗口内已完成操作的最大耗时 |
| `gen_ai_client_operation_active_seconds_count` | 当前正在运行的操作数量 |
| `gen_ai_client_operation_active_seconds_sum` | 正在运行的操作截至目前所花费的时间 |
| `gen_ai_client_operation_active_seconds_max` | 运行时间最长的操作截至目前所花费的时间 |

其他观测也遵循相同的模式。
其他注册表以各自的方式命名时间序列；例如使用 OTLP 时，计时器会保持观测的原始名称。

## 计时器 {#_timers}

| 时间序列前缀 | 记录内容 | 标签（除 `error` 外） |
| --- | --- | --- |
| `spring_ai_chat_client` | `ChatClient` 调用（`call()` 与 `stream()`） | `gen_ai_operation_name` (`framework`)、`gen_ai_system` (`spring_ai`)、`spring_ai_kind` (`chat_client`)、`spring_ai_chat_client_stream` |
| `spring_ai_advisor` | `ChatClient` 调用的各个 Advisor，包括其调用的 Advisor | `gen_ai_operation_name` (`framework`)、`gen_ai_system` (`spring_ai`)、`spring_ai_kind` (`advisor`)、`spring_ai_advisor_name` |
| `gen_ai_client_operation` | 聊天、嵌入、图像、文本转语音、转录以及决策模型的调用 | `gen_ai_operation_name`（`chat`、`embedding`、`image`、`text_to_speech`、`transcription` 或 `decision`）、`gen_ai_system`（提供商，例如 `openai`）、`gen_ai_request_model`，以及针对聊天、嵌入和决策模型的 `gen_ai_response_model` |
| `spring_ai_tool` | 工具调用 | `gen_ai_operation_name` (`execute_tool`)、`gen_ai_system` (`spring_ai`)、`spring_ai_kind` (`tool_call`)、`spring_ai_tool_definition_name`、`spring_ai_tool_type` |
| `db_vector_client_operation` | 向量存储操作 | `db_operation_name`（`add`、`upsert`、`delete` 或 `query`）、`db_system`（存储系统，例如 `pg_vector`）、`spring_ai_kind` (`vector_store`) |

计时器以类似于[跟踪](./index.md#_the_trace_of_a_chatclient_call)中的 Span 方式进行嵌套。
一次调用的 `spring_ai_chat_client` 计时器包含了其 Advisor 的耗时，而每个 `spring_ai_advisor` 计时器则包含其所调用的 Advisor 的耗时，因此也包含了其内部的模型调用与工具调用耗时。
使用 `gen_ai_client_operation` 可以衡量在模型中花费的时间。

## Token 使用情况 {#_token_usage}

模型调用会将 `gen_ai.client.token.usage` 计数器累加提供商所报告的 Token 数量，导出为 `gen_ai_client_token_usage_total`。

| 标签 | 含义 |
| --- | --- |
| `gen_ai_token_type` | `input` 表示提示词 Token，`output` 表示补全 Token，`total` 表示两者之和 |
| `gen_ai_operation_name`、`gen_ai_system`、`gen_ai_request_model`、`gen_ai_response_model` | 模型调用的低基数键，与 `gen_ai_client_operation` 计时器上的相同 |

如果提供商未报告某次调用的 Token 使用量，则计数器不会增加。
求和时，请选择累加 `input` 和 `output`，或者选择累加 `total`，不要将三者一并求和。

## 查询示例 {#_example_queries}

每分钟的 Token 数（按模型和 Token 类型划分）：

```promql
sum by (gen_ai_request_model, gen_ai_token_type) (
  rate(gen_ai_client_token_usage_total{gen_ai_token_type!="total"}[5m])
) * 60
```

聊天模型调用的平均耗时（按提供商划分）：

```promql
sum by (gen_ai_system) (rate(gen_ai_client_operation_seconds_sum{gen_ai_operation_name="chat"}[5m]))
/
sum by (gen_ai_system) (rate(gen_ai_client_operation_seconds_count{gen_ai_operation_name="chat"}[5m]))
```

失败工具调用的占比（按工具划分）：

```promql
sum by (spring_ai_tool_definition_name) (rate(spring_ai_tool_seconds_count{error!="none"}[5m]))
/
sum by (spring_ai_tool_definition_name) (rate(spring_ai_tool_seconds_count[5m]))
```

正在进行的模型调用：

```promql
sum by (gen_ai_system) (gen_ai_client_operation_active_seconds_count)
```

百分位数需要直方图桶（histogram bucket），Spring Boot 默认不会发布这些指标。
可以通过配置属性为计时器启用它们：

```properties
management.metrics.distribution.percentiles-histogram.gen_ai.client.operation=true
```

之后，模型调用耗时的第 95 百分位数查询如下：

```promql
histogram_quantile(0.95,
  sum by (le, gen_ai_system) (rate(gen_ai_client_operation_seconds_bucket[5m])))
```

## 参考文档 {#_references}

- [Spring Boot 指标](https://docs.spring.io/spring-boot/reference/actuator/metrics.html)
- [Micrometer: 计量器命名](https://docs.micrometer.io/micrometer/reference/concepts/naming.html)
- [生成式 AI 的 OpenTelemetry 语义约定](https://opentelemetry.io/docs/specs/semconv/gen-ai/)