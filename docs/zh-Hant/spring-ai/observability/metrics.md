# 指標參考

本頁列出了 Spring AI 的觀察（observation）所產生的指標，並以它們在 Prometheus 中的名稱呈現。
[可觀測性](./index.md) 說明了這些觀察及其索引鍵（keys）。

## 觀察如何轉換為指標 {#_how_observations_become_metrics}

Spring Boot 會為每個觀察記錄兩個計時器（timer）：

- 一個與觀察同名的計時器，用於已完成的操作。
  它為觀察的每個低基數（low-cardinality）索引鍵包含一個標籤，以及一個包含例外類別名稱的 `error` 標籤，若操作成功則為 `none`。
- 一個以觀察名稱後接 `.active` 命名的長任務計時器，用於仍在執行的操作。

Prometheus 會將名稱中的點替換為底線，並新增單位和後綴。
對於 `gen_ai.client.operation` 觀察，其時間序列（series）如下：

| 時間序列 | 意義 |
| --- | --- |
| `gen_ai_client_operation_seconds_count` | 已完成操作的數量 |
| `gen_ai_client_operation_seconds_sum` | 已完成操作的總耗時 |
| `gen_ai_client_operation_seconds_max` | 近期時間範圍內最長的已完成操作耗時 |
| `gen_ai_client_operation_active_seconds_count` | 目前正在執行的操作數量 |
| `gen_ai_client_operation_active_seconds_sum` | 正在執行的操作到目前為止所花費的時間 |
| `gen_ai_client_operation_active_seconds_max` | 執行時間最長的操作到目前為止所花費的時間 |

其他觀察也遵循相同的模式。
其他註冊表會以各自的方式為時間序列命名；例如在 OTLP 中，計時器會保留觀察的原名。

## 計時器 {#_timers}

| 時間序列前綴 | 記錄內容 | 標籤（除 `error` 外） |
| --- | --- | --- |
| `spring_ai_chat_client` | `ChatClient` 呼叫，包含 `call()` 與 `stream()` | `gen_ai_operation_name` (`framework`)、`gen_ai_system` (`spring_ai`)、`spring_ai_kind` (`chat_client`)、`spring_ai_chat_client_stream` |
| `spring_ai_advisor` | `ChatClient` 呼叫的每個 advisor，包含其呼叫的 advisor | `gen_ai_operation_name` (`framework`)、`gen_ai_system` (`spring_ai`)、`spring_ai_kind` (`advisor`)、`spring_ai_advisor_name` |
| `gen_ai_client_operation` | 聊天、嵌入（embedding）、圖像、文字轉語音、語音轉文字和決策模型的呼叫 | `gen_ai_operation_name` (`chat`、`embedding`、`image`、`text_to_speech`、`transcription` 或 `decision`)、`gen_ai_system`（提供者，例如 `openai`）、`gen_ai_request_model`，以及用於聊天、嵌入與決策模型的 `gen_ai_response_model` |
| `spring_ai_tool` | 工具呼叫 | `gen_ai_operation_name` (`execute_tool`)、`gen_ai_system` (`spring_ai`)、`spring_ai_kind` (`tool_call`)、`spring_ai_tool_definition_name`、`spring_ai_tool_type` |
| `db_vector_client_operation` | 向量儲存操作 | `db_operation_name` (`add`、`upsert`、`delete` 或 `query`)、`db_system`（儲存存放區，例如 `pg_vector`）、`spring_ai_kind` (`vector_store`) |

這些計時器會像[追蹤](./index.md#_the_trace_of_a_chatclient_call)的 span 一樣相互嵌套。
呼叫的 `spring_ai_chat_client` 計時器包含其 advisor 的耗時，而每個 `spring_ai_advisor` 計時器則包含它所呼叫的 advisor 的耗時，因此也包含其內部的模型呼叫與工具呼叫耗時。
請使用 `gen_ai_client_operation` 來測量模型本身所花費的時間。

## Token 使用量 {#_token_usage}

模型呼叫會依據提供者回報的 token 數量累加 `gen_ai.client.token.usage` 計數器，並以 `gen_ai_client_token_usage_total` 名稱匯出。

| 標籤 | 意義 |
| --- | --- |
| `gen_ai_token_type` | `input` 代表提示詞（prompt）token，`output` 代表補全（completion）token，`total` 代表兩者合計 |
| `gen_ai_operation_name`, `gen_ai_system`, `gen_ai_request_model`, `gen_ai_response_model` | 模型呼叫的低基數索引鍵，與 `gen_ai_client_operation` 計時器上的相同 |

未回報該次呼叫 token 使用量的提供者不會增加計數器的值。
請計算 `input` 與 `output` 的總和，或是計算 `total`，請勿三者同時加總。

## 查詢範例 {#_example_queries}

每分鐘的 token 數量，依模型與 token 類型區分：

```promql
sum by (gen_ai_request_model, gen_ai_token_type) (
  rate(gen_ai_client_token_usage_total{gen_ai_token_type!="total"}[5m])
) * 60
```

聊天模型呼叫的平均持續時間，依提供者區分：

```promql
sum by (gen_ai_system) (rate(gen_ai_client_operation_seconds_sum{gen_ai_operation_name="chat"}[5m]))
/
sum by (gen_ai_system) (rate(gen_ai_client_operation_seconds_count{gen_ai_operation_name="chat"}[5m]))
```

失敗工具呼叫的比例，依工具區分：

```promql
sum by (spring_ai_tool_definition_name) (rate(spring_ai_tool_seconds_count{error!="none"}[5m]))
/
sum by (spring_ai_tool_definition_name) (rate(spring_ai_tool_seconds_count[5m]))
```

進行中的模型呼叫：

```promql
sum by (gen_ai_system) (gen_ai_client_operation_active_seconds_count)
```

百分位數（Percentiles）需要長條圖儲存區（histogram buckets），Spring Boot 預設不會發佈這些資訊。
可透過設定屬性為計時器啟用：

```properties
management.metrics.distribution.percentiles-histogram.gen_ai.client.operation=true
```

接著模型呼叫持續時間的第 95 百分位數為：

```promql
histogram_quantile(0.95,
  sum by (le, gen_ai_system) (rate(gen_ai_client_operation_seconds_bucket[5m])))
```

## 參考資料 {#_references}

- [Spring Boot Metrics](https://docs.spring.io/spring-boot/reference/actuator/metrics.html)
- [Micrometer: Naming Meters](https://docs.micrometer.io/micrometer/reference/concepts/naming.html)
- [OpenTelemetry Semantic Conventions for Generative AI](https://opentelemetry.io/docs/specs/semconv/gen-ai/)