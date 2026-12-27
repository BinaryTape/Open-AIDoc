# 可觀測性

Spring AI 為每個 AI 操作記錄一個 [Micrometer observation](https://docs.micrometer.io/micrometer/reference/observation.html)。
Spring Boot 會將每個 observation 轉換為計時器指標（timer metric），並在啟用追蹤時將其轉換為 span。
模型呼叫也會計算其使用的權杖（token）數量。

## 被觀測的內容 {#_what_is_observed}

| 元件 | Observation 名稱 | 可記錄或匯出的內容 |
| --- | --- | --- |
| [ChatClient](#_chat_client) | `spring.ai.chat.client` | 提示（prompt）與補全（completion） |
| [Advisors](#_chat_client_advisors) | `spring.ai.advisor`，每個 advisor 一個 | 無 |
| [Chat](#_chat_model)、[embedding](#_embeddingmodel)、[image](#_image_model)、[text-to-speech](#_text_to_speech_model)、[transcription](#_transcription_model) 和 [decision](#_decision_model) 模型 | `gen_ai.client.operation`，透過 `gen_ai.operation.name` 鍵值進行區分 | 對話提示與補全、圖像提示、文字轉語音文字、轉錄文字 |
| [工具呼叫](#_tool_calling) | `spring.ai.tool` | 工具呼叫引數與結果 |
| [向量儲存庫](#_vector_stores) | `db.vector.client.operation` | 查詢回應 |

模型呼叫還會遞增 `gen_ai.client.token.usage` 計數器。
[指標參考文件](./metrics.md) 列出了這些 observation 在 Prometheus 中產生的序列。

每個 observation 都有低基數（low-cardinality）鍵與高基數（high-cardinality）鍵：低基數鍵會成為指標的標籤（tag）以及 span 的屬性；高基數鍵則僅會成為 span 的屬性。
預設情況下絕不會記錄提示、補全、工具引數和其他內容，因為它們可能很大且可能包含個人資料。
以下各節中的屬性設定可用於啟用這些內容的日誌記錄。

## ChatClient 呼叫的追蹤 {#_the_trace_of_a_chatclient_call}

`ChatClient` 呼叫是一個 [advisor 鏈](../advisors/index.md)，其追蹤會顯示該鏈路。
`spring.ai.chat.client` span 為每個 advisor 包含一個 `spring.ai.advisor` span，並依照 advisor 執行的順序嵌套。
模型呼叫則是位於最後一個 advisor `ChatModelCallAdvisor` 內部的 `gen_ai.client.operation` span。

以下追蹤是包含 [`QuestionAnswerAdvisor`](../rag/index.md#_questionansweradvisor) 和一個工具呼叫的呼叫歷程。
`ToolCallingAdvisor` 之後的 advisor 會在工具迴圈的每一輪中執行一次，因此向量儲存庫查詢和模型呼叫會出現兩次：

![ChatClient 呼叫的 span](/spring-ai/spring-ai-trace.svg)

## 啟用指標與追蹤 {#_enabling_metrics_and_tracing}

一旦 `ObservationRegistry` 可用，Spring AI 就會立即建立 observation。
新增 Spring Boot Actuator 以取得登錄表和指標，並新增帶有匯出工具（exporter）的追蹤橋接器以取得 span：

```xml
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-actuator</artifactId>
</dependency>

<!-- Prometheus 格式的指標，位於 /actuator/prometheus -->
<dependency>
    <groupId>io.micrometer</groupId>
    <artifactId>micrometer-registry-prometheus</artifactId>
</dependency>

<!-- 透過 OpenTelemetry (OTLP) 的追蹤與指標 -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-opentelemetry</artifactId>
</dependency>
```

有關匯出工具及其設定，請參閱 [Spring Boot Metrics](https://docs.spring.io/spring-boot/reference/actuator/metrics.html) 與 [Spring Boot Tracing](https://docs.spring.io/spring-boot/reference/actuator/tracing.html)。
Spring Boot 預設以 10% 的取樣率擷取追蹤；在開發時，可設定 `management.tracing.sampling.probability=1.0` 來檢視每一次呼叫。

::: tip
若要修改 observation 的鍵，請定義其慣例型別的 Bean（例如 `ChatModelObservationConvention`）或定義一個 `ObservationFilter`。
:::

## Chat Client {#_chat_client}

當叫用 ChatClient 的 `call()` 或 `stream()` 操作時，會記錄 `spring.ai.chat.client` observation。
它們測量執行叫用所花費的時間，並傳播相關的追蹤資訊。

**低基數鍵**

<table>
<thead>
<tr>
<th>

名稱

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

固定為 `framework`。

</td>
</tr>
<tr>
<td>

`gen_ai.system`

</td>
<td>

固定為 `spring_ai`。

</td>
</tr>
<tr>
<td>

`spring.ai.chat.client.stream`

</td>
<td>

對話模型回應是否為串流 — `true 或 false`

</td>
</tr>
<tr>
<td>

`spring.ai.kind`

</td>
<td>

Spring AI 中的架構 API 種類：`chat_client`。

</td>
</tr>
</tbody>
</table>

**高基數鍵**

<table>
<tbody>
<tr>
<td>

名稱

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

已設定的對話用戶端 advisor 清單。

</td>
</tr>
<tr>
<td>

`spring.ai.chat.client.conversation.id`

</td>
<td>

對話的識別碼：對話記憶體的 conversation id，或工作階段記憶體的 session id。

</td>
</tr>
<tr>
<td>

`spring.ai.chat.client.tool.names`

</td>
<td>

傳遞給對話用戶端的工具名稱。

</td>
</tr>
</tbody>
</table>

### 提示與補全資料 {#_prompt_and_completion_data}

`ChatClient` 的提示與補全資料通常較大，且可能包含敏感資訊。
基於這些原因，預設情況下不會匯出它們。

Spring AI 支援記錄提示與補全資料的日誌，以協助偵錯與疑難排解。

| 屬性 | 描述 | 預設值 |
| --- | --- | --- |
| `spring.ai.chat.client.observations.log-prompt` | 是否記錄對話用戶端提示內容。 | `false` |
| `spring.ai.chat.client.observations.log-completion` | 是否記錄對話用戶端補全內容。 | `false` |

::: warning
如果啟用對話用戶端提示與補全資料的日誌記錄，將有洩漏敏感或隱私資訊的風險。
請務必小心！
:::

### Chat Client Advisors {#_chat_client_advisors}

當 advisor 執行時，會記錄 `spring.ai.advisor` observation。
它們測量在該 advisor 中花費的時間（包括內部 advisor 所花費的時間），並傳播相關的追蹤資訊。

**低基數鍵**

<table>
<thead>
<tr>
<th>

名稱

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

固定為 `framework`。

</td>
</tr>
<tr>
<td>

`gen_ai.system`

</td>
<td>

固定為 `spring_ai`。

</td>
</tr>
<tr>
<td>

`spring.ai.advisor.name`

</td>
<td>

Advisor 的名稱。

</td>
</tr>
<tr>
<td>

`spring.ai.kind`

</td>
<td>

Spring AI 中的架構 API 種類：`advisor`。

</td>
</tr>
</tbody>
</table>

**高基數鍵**

<table>
<thead>
<tr>
<th>

名稱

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

Advisor 在 advisor 鏈中的順序。

</td>
</tr>
</tbody>
</table>

## 對話模型 {#_chat_model}

::: info
OpenAI 和 Anthropic 的對話模型***確實***都會發出 HTTP 層的 observation（對話模型層 + HTTP 層），但 OpenAI 串流呼叫有一項限制。
HTTP 層的 observation 帶有 HTTP 方法、URI、狀態碼，並在傳輸線上將 `traceparent` 傳播至下游服務（AI 閘道、代理伺服器、與 OpenAI 相容的推論伺服器）。

對於同步呼叫以及 Anthropic 串流呼叫，`okhttp.requests` span 會正確嵌套在 `gen_ai.client.operation` span 之下。
對於 OpenAI 串流呼叫，HTTP span 雖會被記錄，但***不會***以對話模型 span 作為父層 — SDK 的非同步串流路徑在叫用 Spring AI 的 HTTP 用戶端之前會跳轉到 `ForkJoinPool.commonPool()`，在此邊界處遺失了呼叫執行緒的 observation 上下文。

詳細資訊請參閱 [OpenAI 對話文件](../integrations/models/openai/chat.md#_observability) 與 [Anthropic 對話文件](../integrations/models/anthropic/chat.md#_observability)。
:::

當呼叫 ChatModel 的 `call` 或 `stream` 方法時，會記錄 `gen_ai.client.operation` observation。
它們測量方法完成所花費的時間，並傳播相關的追蹤資訊。

::: warning
`gen_ai.client.token.usage` 指標用於測量單次模型呼叫所使用的輸入與輸出 token 數量。
:::

**低基數鍵**

<table>
<thead>
<tr>
<th>

名稱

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

正在執行的操作名稱。

</td>
</tr>
<tr>
<td>

`gen_ai.system`

</td>
<td>

由用戶端檢測機制識別的模型提供者。

</td>
</tr>
<tr>
<td>

`gen_ai.request.model`

</td>
<td>

請求所發送至的模型名稱。

</td>
</tr>
<tr>
<td>

`gen_ai.response.model`

</td>
<td>

產生回應的模型名稱。

</td>
</tr>
</tbody>
</table>

**高基數鍵**

<table>
<thead>
<tr>
<th>

名稱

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

模型請求的頻率懲罰（frequency penalty）設定。

</td>
</tr>
<tr>
<td>

`gen_ai.request.max_tokens`

</td>
<td>

模型針對單次請求所產生的最大 token 數。

</td>
</tr>
<tr>
<td>

`gen_ai.request.presence_penalty`

</td>
<td>

模型請求的現身懲罰（presence penalty）設定。

</td>
</tr>
<tr>
<td>

`gen_ai.request.stop_sequences`

</td>
<td>

模型用於停止繼續產生 token 的序列清單。

</td>
</tr>
<tr>
<td>

`gen_ai.request.stream`

</td>
<td>

請求是否以串流模式發送。僅在為 `true` 時存在。

</td>
</tr>
<tr>
<td>

`gen_ai.request.temperature`

</td>
<td>

模型請求的溫度（temperature）設定。

</td>
</tr>
<tr>
<td>

`gen_ai.request.top_k`

</td>
<td>

模型請求的 top_k 取樣設定。

</td>
</tr>
<tr>
<td>

`gen_ai.request.top_p`

</td>
<td>

模型請求的 top_p 取樣設定。

</td>
</tr>
<tr>
<td>

`gen_ai.response.finish_reasons`

</td>
<td>

模型停止產生 token 的原因，對應於接收到的每個生成結果。

</td>
</tr>
<tr>
<td>

`gen_ai.response.id`

</td>
<td>

AI 回應的唯一識別碼。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.cache_creation.input_tokens`

</td>
<td>

寫入提供者代管快取的輸入 token 數量。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.cache_read.input_tokens`

</td>
<td>

從提供者代管快取中讀取的輸入 token 數量。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.input_tokens`

</td>
<td>

模型輸入（提示）中使用的 token 數量。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.output_tokens`

</td>
<td>

模型輸出（補全）中使用的 token 數量。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.total_tokens`

</td>
<td>

模型互動中使用的 token 總數。

</td>
</tr>
<tr>
<td>

`spring.ai.model.request.tool.names`

</td>
<td>

請求中提供給模型的工具定義清單。

</td>
</tr>
</tbody>
</table>

::: info
關於度量使用者 token 的部分，上表列出了 observation 追蹤中出現的數值。
請使用 `ChatModel` 所提供的指標名稱 `gen_ai.client.token.usage`。
:::

### 對話提示與補全資料 {#_chat_prompt_and_completion_data}

對話提示與補全資料通常較大，且可能包含敏感資訊。
基於這些原因，預設情況下不會匯出它們。

Spring AI 支援記錄對話提示與補全資料的日誌，這對於疑難排解情境非常有用。
當追蹤可用時，日誌將包含追蹤資訊以便更好地進行關聯分析。

| 屬性 | 描述 | 預設值 |
| --- | --- | --- |
| `spring.ai.chat.observations.log-prompt` | 記錄提示內容。`true` 或 `false` | `false` |
| `spring.ai.chat.observations.log-completion` | 記錄補全內容。`true` 或 `false` | `false` |
| `spring.ai.chat.observations.include-error-logging` | 在 observation 中包含錯誤日誌。`true` 或 `false` | `false` |

::: warning
如果啟用對話提示與補全資料的日誌記錄，將有洩漏敏感或隱私資訊的風險。
請務必小心！
:::

## 工具呼叫 {#_tool_calling}

在對話模型互動的上下文中執行工具呼叫時，會記錄 `spring.ai.tool` observation。
它們測量工具呼叫完成所花費的時間，並傳播相關的追蹤資訊。

**低基數鍵**

<table>
<thead>
<tr>
<th>

名稱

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

正在執行的操作名稱。固定為 `execute_tool`。

</td>
</tr>
<tr>
<td>

`gen_ai.system`

</td>
<td>

負責該操作的提供者。固定為 `spring_ai`。

</td>
</tr>
<tr>
<td>

`spring.ai.kind`

</td>
<td>

Spring AI 執行的操作種類。固定為 `tool_call`。

</td>
</tr>
<tr>
<td>

`spring.ai.tool.definition.name`

</td>
<td>

工具的名稱。

</td>
</tr>
<tr>
<td>

`spring.ai.tool.type`

</td>
<td>

工具的型別。預設為 `function`。

</td>
</tr>
</tbody>
</table>

**高基數鍵**

<table>
<tbody>
<tr>
<td>

名稱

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

用於呼叫工具的參數架構（schema）。

</td>
</tr>
<tr>
<td>

`spring.ai.tool.call.id`

</td>
<td>

由對話模型識別的工具呼叫 ID。

</td>
</tr>
<tr>
<td>

`spring.ai.tool.call.arguments`

</td>
<td>

工具呼叫的輸入引數。（僅在啟用時提供）

</td>
</tr>
<tr>
<td>

`spring.ai.tool.call.result`

</td>
<td>

工具呼叫執行的結果。（僅在啟用時提供）

</td>
</tr>
</tbody>
</table>

### 工具呼叫引數與結果資料 {#_tool_call_arguments_and_result_data}

來自工具呼叫的輸入引數和結果預設不會匯出，因為它們可能具有潛在敏感性。

Spring AI 支援將工具呼叫引數和結果資料匯出為 span 屬性。

| 屬性 | 描述 | 預設值 |
| --- | --- | --- |
| `spring.ai.tools.observations.include-content` | 在 observation 中包含工具呼叫內容。`true` 或 `false` | `false` |

::: warning
如果在 observation 中啟用工具呼叫引數和結果，將有洩漏敏感或隱私資訊的風險。
請務必小心！
:::

## EmbeddingModel {#_embeddingmodel}

::: info
Google GenAI、Mistral AI、Ollama、OpenAI、Transformers (ONNX) 和 Google Vertex AI 的 `EmbeddingModel` 實作會記錄 observation。
:::

在嵌入模型的方法呼叫上會記錄 `gen_ai.client.operation` observation。
它們測量方法完成所花費的時間，並傳播相關的追蹤資訊。

::: warning
`gen_ai.client.token.usage` 指標用於測量單次模型呼叫所使用的輸入與輸出 token 數量。
:::

**低基數鍵**

<table>
<thead>
<tr>
<th>

名稱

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

正在執行的操作名稱。

</td>
</tr>
<tr>
<td>

`gen_ai.system`

</td>
<td>

由用戶端檢測機制識別的模型提供者。

</td>
</tr>
<tr>
<td>

`gen_ai.request.model`

</td>
<td>

請求所發送至的模型名稱。

</td>
</tr>
<tr>
<td>

`gen_ai.response.model`

</td>
<td>

產生回應的模型名稱。

</td>
</tr>
</tbody>
</table>

**高基數鍵**

<table>
<thead>
<tr>
<th>

名稱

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

輸出嵌入結果所具有的維度數量。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.input_tokens`

</td>
<td>

模型輸入中使用的 token 數量。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.total_tokens`

</td>
<td>

模型互動中使用的 token 總數。

</td>
</tr>
</tbody>
</table>

::: info
關於度量使用者 token 的部分，上表列出了 observation 追蹤中出現的數值。
請使用 `EmbeddingModel` 所提供的指標名稱 `gen_ai.client.token.usage`。
:::

## 圖像模型 {#_image_model}

::: info
Google GenAI、OpenAI 和 Stability AI 的 `ImageModel` 實作會記錄 observation。
:::

在圖像模型的方法呼叫上會記錄 `gen_ai.client.operation` observation。
它們測量方法完成所花費的時間，並傳播相關的追蹤資訊。

::: warning
`gen_ai.client.token.usage` 指標用於測量單次模型呼叫所使用的輸入與輸出 token 數量。
:::

**低基數鍵**

<table>
<thead>
<tr>
<th>

名稱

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

正在執行的操作名稱。

</td>
</tr>
<tr>
<td>

`gen_ai.system`

</td>
<td>

由用戶端檢測機制識別的模型提供者。

</td>
</tr>
<tr>
<td>

`gen_ai.request.model`

</td>
<td>

請求所發送至的模型名稱。

</td>
</tr>
</tbody>
</table>

**高基數鍵**

<table>
<thead>
<tr>
<th>

名稱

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

傳回生成圖像的格式。

</td>
</tr>
<tr>
<td>

`gen_ai.request.image.size`

</td>
<td>

要生成的圖像尺寸（例如 `1024x1024`）。

</td>
</tr>
<tr>
<td>

`gen_ai.request.image.style`

</td>
<td>

要生成的圖像風格。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.input_tokens`

</td>
<td>

模型輸入中使用的 token 數量。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.output_tokens`

</td>
<td>

模型輸出中使用的 token 數量。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.total_tokens`

</td>
<td>

模型互動中使用的 token 總數。

</td>
</tr>
</tbody>
</table>

### 圖像提示資料 {#_image_prompt_data}

圖像提示資料通常較大，且可能包含敏感資訊。
基於這些原因，預設情況下不會匯出它們。

Spring AI 支援記錄圖像提示資料的日誌，這對於疑難排解情境非常有用。
當追蹤可用時，日誌將包含追蹤資訊以便更好地進行關聯分析。

| 屬性 | 描述 | 預設值 |
| --- | --- | --- |
| `spring.ai.image.observations.log-prompt` | 記錄圖像提示內容。`true` 或 `false` | `false` |

::: warning
如果啟用圖像提示資料的日誌記錄，將有洩漏敏感或隱私資訊的風險。
請務必小心！
:::

## 文字轉語音模型 {#_text_to_speech_model}

::: info
目前僅有來自以下 AI 模型提供者的 `TextToSpeechModel` 實作支援可觀測性功能：OpenAI、ElevenLabs、Google GenAI。
:::

文字轉語音模型的方法呼叫（包含 `call` 和 `stream`）都會記錄 `gen_ai.client.operation` observation（串流呼叫視為一個 observation，從訂閱開始直到串流結束）。
它們測量方法完成所花費的時間，並傳播相關的追蹤資訊。

::: warning
`gen_ai.client.token.usage` 指標用於測量單次模型呼叫所使用的輸入與輸出 token 數量。
:::

**低基數鍵**

<table>
<thead>
<tr>
<th>

名稱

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

正在執行的操作名稱：`text_to_speech`。

</td>
</tr>
<tr>
<td>

`gen_ai.system`

</td>
<td>

由用戶端檢測機制識別的模型提供者。

</td>
</tr>
<tr>
<td>

`gen_ai.request.model`

</td>
<td>

請求所發送至的模型名稱。

</td>
</tr>
</tbody>
</table>

**高基數鍵**

<table>
<thead>
<tr>
<th>

名稱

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

用於合成語音的聲音。

</td>
</tr>
<tr>
<td>

`gen_ai.request.audio.response_format`

</td>
<td>

傳回合成音訊的格式。

</td>
</tr>
<tr>
<td>

`gen_ai.request.audio.speed`

</td>
<td>

合成語音的速度。

</td>
</tr>
<tr>
<td>

`gen_ai.request.stream`

</td>
<td>

請求是否以串流模式發送。僅在為 `true` 時存在。

</td>
</tr>
</tbody>
</table>

### 文字轉語音文字資料 {#_text_to_speech_text_data}

提供給模型的文字可能包含敏感資訊，因此預設不會匯出。
傳回的音訊則一律不會匯出。

Spring AI 支援記錄該文字的日誌，這對於疑難排解情境非常有用。
當追蹤可用時，日誌將包含追蹤資訊以便更好地進行關聯分析。

| 屬性 | 描述 | 預設值 |
| --- | --- | --- |
| `spring.ai.audio.speech.observations.log-text` | 記錄提供給文字轉語音模型的文字。`true` 或 `false` | `false` |

::: warning
如果啟用文字轉語音文字的日誌記錄，將有洩漏敏感或隱私資訊的風險。
請務必小心！
:::

## 轉錄模型 {#_transcription_model}

::: info
目前僅有來自以下 AI 模型提供者的 `TranscriptionModel` 實作支援可觀測性功能：OpenAI、Google GenAI。
:::

轉錄模型的方法呼叫（包含 `call` 和 `stream`）都會記錄 `gen_ai.client.operation` observation。
它們測量方法完成所花費的時間，並傳播相關的追蹤資訊。

::: warning
`gen_ai.client.token.usage` 指標用於測量單次模型呼叫所使用的輸入與輸出 token 數量。
:::

**低基數鍵**

<table>
<thead>
<tr>
<th>

名稱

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

正在執行的操作名稱：`transcription`。

</td>
</tr>
<tr>
<td>

`gen_ai.system`

</td>
<td>

由用戶端檢測機制識別的模型提供者。

</td>
</tr>
<tr>
<td>

`gen_ai.request.model`

</td>
<td>

請求所發送至的模型名稱。

</td>
</tr>
</tbody>
</table>

**高基數鍵**

<table>
<thead>
<tr>
<th>

名稱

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

請求是否以串流模式發送。僅在為 `true` 時存在。

</td>
</tr>
</tbody>
</table>

傳遞給模型的音訊絕不會被描述（其名稱將是呼叫者電腦上的路徑），且絕不會被 observation 處理常式讀取，因為它可能是模型僅消費一次的串流。

### 轉錄資料 {#_transcript_data}

轉錄模型傳回的逐字稿原則上屬於個人資料，因此預設不會匯出。

Spring AI 支援記錄逐字稿日誌，這對於疑難排解情境非常有用。
當追蹤可用時，日誌將包含追蹤資訊以便更好地進行關聯分析。

| 屬性 | 描述 | 預設值 |
| --- | --- | --- |
| `spring.ai.audio.transcription.observations.log-transcript` | 記錄轉錄模型傳回的逐字稿。`true` 或 `false` | `false` |

::: warning
如果啟用逐字稿的日誌記錄，將有洩漏敏感或隱私資訊的風險。
請務必小心！
:::

## 決策模型 {#_decision_model}

在決策模型的方法呼叫上會記錄 `gen_ai.client.operation` observation，其操作名稱為 `decision`。
它們測量方法完成所花費的時間，並傳播相關的追蹤資訊。
包含多個問題的單次請求視為單一操作：其持續時間和 token 用量僅記錄一次。
決策請求不攜帶生成參數，因此不會記錄任何生成參數。

**低基數鍵**

<table>
<thead>
<tr>
<th>

名稱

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

正在執行的操作名稱，固定為 `decision`。

</td>
</tr>
<tr>
<td>

`gen_ai.system`

</td>
<td>

由用戶端檢測機制識別的模型提供者。

</td>
</tr>
<tr>
<td>

`gen_ai.request.model`

</td>
<td>

請求所發送至的模型名稱。

</td>
</tr>
<tr>
<td>

`gen_ai.response.model`

</td>
<td>

產生回應的模型名稱。

</td>
</tr>
</tbody>
</table>

**高基數鍵**

<table>
<thead>
<tr>
<th>

名稱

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

AI 回應的唯一識別碼（當提供者回報時）。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.input_tokens`

</td>
<td>

模型輸入中使用的 token 數量。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.output_tokens`

</td>
<td>

模型輸出中使用的 token 數量。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.total_tokens`

</td>
<td>

模型互動中使用的 token 總數。

</td>
</tr>
</tbody>
</table>

## 向量儲存庫 {#_vector_stores}

除了 [Amazon Bedrock Knowledge Base](../integrations/vector-stores/bedrock-knowledge-base.md) 儲存庫外，Spring AI 中的所有向量儲存庫實作均已內建檢測支援，以透過 Micrometer 提供指標和分散式追蹤資料。

與向量儲存庫互動時會記錄 `db.vector.client.operation` observation。
它們測量在 `query`、`add`、`upsert` 和 `delete` 操作上花費的時間，並傳播相關的追蹤資訊。

**低基數鍵**

<table>
<thead>
<tr>
<th>

名稱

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

正在執行的操作或指令名稱。為 `add`、`upsert`、`delete` 或 `query` 之一。

</td>
</tr>
<tr>
<td>

`db.system`

</td>
<td>

由用戶端檢測機制識別的資料庫管理系統（DBMS）產品。為 `VectorStoreProvider` 的值之一：`azure`、`cassandra`、`chroma`、`couchbase`、`elasticsearch`、`gemfire`、`mariadb`、`milvus`、`mongodb`、`neo4j`、`opensearch`、`oracle`、`pg_vector`、`pinecone`、`qdrant`、`redis`、`s3_vector`、`simple`、`typesense`、`weaviate`。

</td>
</tr>
<tr>
<td>

`spring.ai.kind`

</td>
<td>

Spring AI 中的架構 API 種類：`vector_store`。

</td>
</tr>
</tbody>
</table>

**高基數鍵**

<table>
<thead>
<tr>
<th>

名稱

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

資料庫內集合（資料表、容器）的名稱。

</td>
</tr>
<tr>
<td>

`db.namespace`

</td>
<td>

資料庫的名稱，包含伺服器位址與連接埠的完整限定名稱。

</td>
</tr>
<tr>
<td>

`db.search.similarity_metric`

</td>
<td>

相似度搜尋中使用的度量指標。

</td>
</tr>
<tr>
<td>

`db.vector.dimension_count`

</td>
<td>

向量的維度。

</td>
</tr>
<tr>
<td>

`db.vector.field_name`

</td>
<td>

向量的名稱欄位（例如欄位名稱）。

</td>
</tr>
<tr>
<td>

`db.vector.query.content`

</td>
<td>

正在執行的搜尋查詢內容。

</td>
</tr>
<tr>
<td>

`db.vector.query.filter`

</td>
<td>

搜尋查詢中使用的元資料篩選器。

</td>
</tr>
<tr>
<td>

`db.vector.query.similarity_threshold`

</td>
<td>

接受所有搜尋分數的相似度閾值。閾值 0.0 表示接受任何相似度或停用相似度閾值篩選。閾值 1.0 表示需要完全相符。

</td>
</tr>
<tr>
<td>

`db.vector.query.top_k`

</td>
<td>

查詢傳回的最相似前 k 個向量。

</td>
</tr>
</tbody>
</table>

### 回應資料 {#_response_data}

向量搜尋回應資料通常較大，且可能包含敏感資訊。
基於這些原因，預設情況下不會匯出它們。

Spring AI 支援在 `INFO` 層級記錄查詢傳回的文件，這對於疑難排解情境非常有用。
這些文件僅會寫入日誌中；絕不會新增至 observation。
當追蹤可用時，日誌將包含追蹤資訊以便更好地進行關聯分析。

| 屬性 | 描述 | 預設值 |
| --- | --- | --- |
| `spring.ai.vectorstore.observations.log-query-response` | 記錄向量儲存庫查詢回應內容。`true` 或 `false` | `false` |

::: warning
如果啟用向量搜尋回應資料的日誌記錄，將有洩漏敏感或隱私資訊的風險。
請務必小心！
:::

## 本節內容 {#_in_this_section}

- [指標參考文件](./metrics.md)