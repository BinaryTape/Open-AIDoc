# 可觀測性

Spring AI 建構於 Spring 生態系統中的可觀測性功能之上，以提供對 AI 相關操作的深入見解。它為其核心組件提供指標與執行緒功能：`ChatClient`（包括 `Advisor`）、`ChatModel`、`EmbeddingModel`、`ImageModel` 和 `VectorStore`。

請參閱 [Spring Boot 指標](https://docs.spring.io/spring-boot/reference/actuator/metrics.html) 與 [Spring Boot 執行緒](https://docs.spring.io/spring-boot/reference/actuator/tracing.html) 文件，以在您的應用程式中啟用指標與執行緒支援。

::: info
低基數（Low-cardinality）索引鍵將會新增至指標與追蹤中，而高基數（high-cardinality）索引鍵則僅會新增至追蹤中。
:::

## Chat Client {#_chat_client}

當叫用 ChatClient 的 `call()` 或 `stream()` 操作時，將會記錄 `spring.ai.chat.client` 觀測值。
它們會測量執行該叫用所花費的時間，並傳播相關的執行緒資訊。

**低基數索引鍵 (Low Cardinality Keys)**

<table>
<thead>
<tr>
<th>

名稱

</th>
<th>

說明

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`gen_ai.operation.name`

</td>
<td>

一律為 `framework`。

</td>
</tr>
<tr>
<td>

`gen_ai.system`

</td>
<td>

一律為 `spring_ai`。

</td>
</tr>
<tr>
<td>

`spring.ai.chat.client.stream`

</td>
<td>

Chat 模型回應是否為串流 — `true 或 false`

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

**高基數索引鍵 (High Cardinality Keys)**

<table>
<tbody>
<tr>
<td>

名稱

</td>
<td>

說明

</td>
</tr>
<tr>
<td>

`spring.ai.chat.client.advisors`

</td>
<td>

已設定的 Chat Client Advisor 清單。

</td>
</tr>
<tr>
<td>

`spring.ai.chat.client.conversation.id`

</td>
<td>

使用對話記憶時的對話識別碼。

</td>
</tr>
<tr>
<td>

`spring.ai.chat.client.tool.names`

</td>
<td>

傳遞給 Chat Client 的工具名稱。

</td>
</tr>
</tbody>
</table>

### 提示詞與補全資料 {#_prompt_and_completion_data}

`ChatClient` 的提示詞（Prompt）與補全（Completion）資料通常很大，且可能包含敏感資訊。
基於這些原因，預設情況下不會匯出它們。

Spring AI 支援記錄提示詞與補全資料的記錄檔，以協助進行偵錯與疑難排解。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `spring.ai.chat.client.observations.log-prompt` | 是否記錄 Chat Client 提示詞內容。 | `false` |
| `spring.ai.chat.client.observations.log-completion` | 是否記錄 Chat Client 補全內容。 | `false` |

::: warning
如果您啟用 Chat Client 提示詞與補全資料的記錄功能，會有洩漏敏感或私人資訊的風險。請務必小心！
:::

### Chat Client Advisor {#_chat_client_advisors}

當執行 Advisor 時，將會記錄 `spring.ai.advisor` 觀測值。
它們會測量在 Advisor 中所花費的時間（包括在內部 Advisor 上花費的時間），並傳播相關的執行緒資訊。

**低基數索引鍵 (Low Cardinality Keys)**

<table>
<thead>
<tr>
<th>

名稱

</th>
<th>

說明

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`gen_ai.operation.name`

</td>
<td>

一律為 `framework`。

</td>
</tr>
<tr>
<td>

`gen_ai.system`

</td>
<td>

一律為 `spring_ai`。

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

**高基數索引鍵 (High Cardinality Keys)**

<table>
<thead>
<tr>
<th>

名稱

</th>
<th>

說明

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`spring.ai.advisor.order`

</td>
<td>

Advisor 在 Advisor 鏈中的順序。

</td>
</tr>
</tbody>
</table>

## Chat Model {#_chat_model}

::: info
OpenAI 和 Anthropic Chat 模型***確實***會發出 HTTP 層的觀測值（Chat 模型層 + HTTP 層），但對 OpenAI 串流呼叫有一項特定限制。
HTTP 層的觀測值帶有 HTTP 方法、URI、狀態碼，並在網絡傳輸中將 `traceparent` 傳播至下游服務（AI 閘道、代理伺服器、相容於 OpenAI 的推論伺服器）。

對於同步呼叫以及 Anthropic 串流呼叫，`okhttp.requests` Span 會正確巢狀置於 `gen_ai.client.operation` Span 之下。
對於 OpenAI 串流呼叫，HTTP Span 雖會被記錄，但***未***以 Chat 模型 Span 作為父項 — 這是因為 SDK 的非同步串流路徑在叫用 Spring AI 的 HTTP 用戶端之前跳轉至 `ForkJoinPool.commonPool()`，在該邊界丟失了呼叫執行緒的觀測上下文。

詳情請參閱 [OpenAI Chat 文件](../api/chat/openai-chat.md#_observability) 與 [Anthropic Chat 文件](../api/chat/anthropic-chat.md#_observability)。
:::

當呼叫 ChatModel 的 `call` 或 `stream` 方法時，會記錄 `gen_ai.client.operation` 觀測值。
它們會測量方法完成所花費的時間，並傳播相關的執行緒資訊。

::: warning
`gen_ai.client.token.usage` 指標用於測量單次模型呼叫所使用的輸入和輸出權杖（Token）數量。
:::

**低基數索引鍵 (Low Cardinality Keys)**

<table>
<thead>
<tr>
<th>

名稱

</th>
<th>

說明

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

發送請求的目標模型名稱。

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

**高基數索引鍵 (High Cardinality Keys)**

<table>
<thead>
<tr>
<th>

名稱

</th>
<th>

說明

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

模型針對請求所產生的最大權杖數量。

</td>
</tr>
<tr>
<td>

`gen_ai.request.presence_penalty`

</td>
<td>

模型請求的存在懲罰（presence penalty）設定。

</td>
</tr>
<tr>
<td>

`gen_ai.request.stop_sequences`

</td>
<td>

模型用來停止繼續產生權杖的序列清單。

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

模型停止產生權杖的原因，對應於收到的每個生成結果。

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

寫入至提供者代管快取的輸入權杖數量。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.cache_read.input_tokens`

</td>
<td>

從提供者代管快取提供的輸入權杖數量。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.input_tokens`

</td>
<td>

模型輸入（提示詞）所使用的權杖數量。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.output_tokens`

</td>
<td>

模型輸出（補全）所使用的權杖數量。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.total_tokens`

</td>
<td>

模型交換中使用的權杖總數。

</td>
</tr>
<tr>
<td>

`spring.ai.model.request.tool.names`

</td>
<td>

在請求中提供給模型的工具定義清單。

</td>
</tr>
</tbody>
</table>

::: info
針對測量使用者權杖，上表列出了觀測追蹤中所呈現的數值。
請使用 `ChatModel` 所提供的指標名稱 `gen_ai.client.token.usage`。
:::

### Chat 提示詞與補全資料 {#_chat_prompt_and_completion_data}

Chat 提示詞與補全資料通常很大，且可能包含敏感資訊。
基於這些原因，預設情況下不會匯出它們。

Spring AI 支援記錄 Chat 提示詞與補全資料，這在疑難排解情境中非常實用。當可使用追蹤功能時，記錄檔將包含追蹤資訊以便於更好地關聯分析。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `spring.ai.chat.observations.log-prompt` | 記錄提示詞內容。`true` 或 `false` | `false` |
| `spring.ai.chat.observations.log-completion` | 記錄補全內容。`true` 或 `false` | `false` |
| `spring.ai.chat.observations.include-error-logging` | 在觀測值中包含錯誤記錄。`true` 或 `false` | `false` |

::: warning
如果您啟用 Chat 提示詞與補全資料的記錄功能，會有洩漏敏感或私人資訊的風險。請務必小心！
:::

## 工具呼叫 (Tool Calling) {#_tool_calling}

在 Chat 模型互動的上下文中執行工具呼叫時，會記錄 `spring.ai.tool` 觀測值。它們會測量工具呼叫完成所花費的時間，並傳播相關的執行緒資訊。

**低基數索引鍵 (Low Cardinality Keys)**

<table>
<thead>
<tr>
<th>

名稱

</th>
<th>

說明

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`gen_ai.operation.name`

</td>
<td>

正在執行的操作名稱。一律為 `execute_tool`。

</td>
</tr>
<tr>
<td>

`gen_ai.system`

</td>
<td>

負責該操作的提供者。一律為 `spring_ai`。

</td>
</tr>
<tr>
<td>

`spring.ai.kind`

</td>
<td>

Spring AI 執行的操作種類。一律為 `tool_call`。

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

工具的類型。預設為 `function`。

</td>
</tr>
</tbody>
</table>

**高基數索引鍵 (High Cardinality Keys)**

<table>
<tbody>
<tr>
<td>

名稱

</td>
<td>

說明

</td>
</tr>
<tr>
<td>

`spring.ai.tool.definition.description`

</td>
<td>

工具的說明。

</td>
</tr>
<tr>
<td>

`spring.ai.tool.definition.schema`

</td>
<td>

呼叫工具時所使用參數的結構描述（Schema）。

</td>
</tr>
<tr>
<td>

`spring.ai.tool.call.id`

</td>
<td>

由 Chat 模型識別的工具呼叫識別碼。

</td>
</tr>
<tr>
<td>

`spring.ai.tool.call.arguments`

</td>
<td>

工具呼叫的輸入引數。（僅在啟用時）

</td>
</tr>
<tr>
<td>

`spring.ai.tool.call.result`

</td>
<td>

工具呼叫執行的結果。（僅在啟用時）

</td>
</tr>
</tbody>
</table>

### 工具呼叫引數與結果資料 {#_tool_call_arguments_and_result_data}

來自工具呼叫的輸入引數和結果在預設情況下不會匯出，因為它們可能具有潛在敏感性。

Spring AI 支援將工具呼叫引數與結果資料匯出為 Span 屬性。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `spring.ai.tools.observations.include-content` | 在觀測值中包含工具呼叫內容。`true` 或 `false` | `false` |

::: warning
如果您啟用在觀測值中包含工具呼叫引數與結果，會有洩漏敏感或私人資訊的風險。請務必小心！
:::

## EmbeddingModel {#_embeddingmodel}

::: info
可觀測性功能目前僅支援下列 AI 模型提供者的 `EmbeddingModel` 實作：Mistral AI、Ollama 與 OpenAI。
未來的版本將會支援更多 AI 模型提供者。
:::

當呼叫嵌入模型的方法時，會記錄 `gen_ai.client.operation` 觀測值。
它們會測量方法完成所花費的時間，並傳播相關的執行緒資訊。

::: warning
`gen_ai.client.token.usage` 指標用於測量單次模型呼叫所使用的輸入和輸出權杖數量。
:::

**低基數索引鍵 (Low Cardinality Keys)**

<table>
<thead>
<tr>
<th>

名稱

</th>
<th>

說明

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

發送請求的目標模型名稱。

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

**高基數索引鍵 (High Cardinality Keys)**

<table>
<thead>
<tr>
<th>

名稱

</th>
<th>

說明

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`gen_ai.request.embedding.dimensions`

</td>
<td>

產生的輸出嵌入向量所具備的維度數量。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.input_tokens`

</td>
<td>

模型輸入所使用的權杖數量。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.total_tokens`

</td>
<td>

模型交換中使用的權杖總數。

</td>
</tr>
</tbody>
</table>

::: info
針對測量使用者權杖，上表列出了觀測追蹤中所呈現的數值。
請使用 `EmbeddingModel` 所提供的指標名稱 `gen_ai.client.token.usage`。
:::

## 圖片模型 (Image Model) {#_image_model}

::: info
可觀測性功能目前僅支援下列 AI 模型提供者的 `ImageModel` 實作：OpenAI、Stability AI。
未來的版本將會支援更多 AI 模型提供者。
:::

當呼叫圖片模型的方法時，會記錄 `gen_ai.client.operation` 觀測值。
它們會測量方法完成所花費的時間，並傳播相關的執行緒資訊。

::: warning
`gen_ai.client.token.usage` 指標用於測量單次模型呼叫所使用的輸入和輸出權杖數量。
:::

**低基數索引鍵 (Low Cardinality Keys)**

<table>
<thead>
<tr>
<th>

名稱

</th>
<th>

說明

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

發送請求的目標模型名稱。

</td>
</tr>
</tbody>
</table>

**高基數索引鍵 (High Cardinality Keys)**

<table>
<thead>
<tr>
<th>

名稱

</th>
<th>

說明

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`gen_ai.request.image.response_format`

</td>
<td>

傳回產生圖片的格式。

</td>
</tr>
<tr>
<td>

`gen_ai.request.image.size`

</td>
<td>

要產生的圖片大小（例如 `1024x1024`）。

</td>
</tr>
<tr>
<td>

`gen_ai.request.image.style`

</td>
<td>

要產生的圖片樣式。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.input_tokens`

</td>
<td>

模型輸入所使用的權杖數量。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.output_tokens`

</td>
<td>

模型輸出所使用的權杖數量。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.total_tokens`

</td>
<td>

模型交換中使用的權杖總數。

</td>
</tr>
</tbody>
</table>

### 圖片提示詞資料 {#_image_prompt_data}

圖片提示詞資料通常很大，且可能包含敏感資訊。
基於這些原因，預設情況下不會匯出它們。

Spring AI 支援記錄圖片提示詞資料，這在疑難排解情境中非常實用。當可使用追蹤功能時，記錄檔將包含追蹤資訊以便於更好地關聯分析。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `spring.ai.image.observations.log-prompt` | 記錄圖片提示詞內容。`true` 或 `false` | `false` |

::: warning
如果您啟用圖片提示詞資料的記錄功能，會有洩漏敏感或私人資訊的風險。請務必小心！
:::

## 語音合成模型 (Text-to-Speech Model) {#_text_to_speech_model}

::: info
可觀測性功能目前僅支援下列 AI 模型提供者的 `TextToSpeechModel` 實作：OpenAI、ElevenLabs、Google GenAI。
:::

`gen_ai.client.operation` 觀測值會記錄在語音合成模型的方法呼叫上，無論是 `call` 還是 `stream`（串流呼叫屬於單一觀測值，從訂閱開始直至串流結束）。
它們會測量方法完成所花費的時間，並傳播相關的執行緒資訊。

::: warning
`gen_ai.client.token.usage` 指標用於測量單次模型呼叫所使用的輸入和輸出權杖數量。
:::

**低基數索引鍵 (Low Cardinality Keys)**

<table>
<thead>
<tr>
<th>

名稱

</th>
<th>

說明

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

發送請求的目標模型名稱。

</td>
</tr>
</tbody>
</table>

**高基數索引鍵 (High Cardinality Keys)**

<table>
<thead>
<tr>
<th>

名稱

</th>
<th>

說明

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

合成語音的播放速度。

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

### 語音合成文字資料 {#_text_to_speech_text_data}

提供給模型的文字可能包含敏感資訊，因此預設情況下不會匯出。
傳回的音訊則絕不會匯出。

Spring AI 支援記錄文字內容，這在疑難排解情境中非常實用。
當可使用追蹤功能時，記錄檔將包含追蹤資訊以便於更好地關聯分析。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `spring.ai.audio.speech.observations.log-text` | 記錄提供給語音合成模型的文字。`true` 或 `false` | `false` |

::: warning
如果您啟用語音合成文字的記錄功能，會有洩漏敏感或私人資訊的風險。請務必小心！
:::

## 語音轉文字模型 (Transcription Model) {#_transcription_model}

::: info
可觀測性功能目前僅支援下列 AI 模型提供者的 `TranscriptionModel` 實作：OpenAI、Google GenAI。
:::

`gen_ai.client.operation` 觀測值會記錄在語音轉文字模型的方法呼叫上，無論是 `call` 還是 `stream`。
它們會測量方法完成所花費的時間，並傳播相關的執行緒資訊。

::: warning
`gen_ai.client.token.usage` 指標用於測量單次模型呼叫所使用的輸入和輸出權杖數量。
:::

**低基數索引鍵 (Low Cardinality Keys)**

<table>
<thead>
<tr>
<th>

名稱

</th>
<th>

說明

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

發送請求的目標模型名稱。

</td>
</tr>
</tbody>
</table>

**高基數索引鍵 (High Cardinality Keys)**

<table>
<thead>
<tr>
<th>

名稱

</th>
<th>

說明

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

提供給模型的音訊絕不會被描述（其名稱可能是呼叫端電腦上的路徑），且絕不會被觀測處理常式讀取，因為它可能是模型僅消耗一次的串流。

### 轉錄資料 {#_transcript_data}

語音轉文字模型所傳回的逐字稿原則上屬於個人資料，因此預設情況下不會匯出。

Spring AI 支援記錄逐字稿內容，這在疑難排解情境中非常實用。
當可使用追蹤功能時，記錄檔將包含追蹤資訊以便於更好地關聯分析。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `spring.ai.audio.transcription.observations.log-transcript` | 記錄語音轉文字模型傳回的逐字稿。`true` 或 `false` | `false` |

::: warning
如果您啟用逐字稿的記錄功能，會有洩漏敏感或私人資訊的風險。請務必小心！
:::

## 決策模型 (Decision Model) {#_decision_model}

在決策模型的方法呼叫上會記錄 `gen_ai.client.operation` 觀測值，其操作名稱為 `decision`。
它們會測量方法完成所花費的時間，並傳播相關的執行緒資訊。
包含多個問題的請求視為單一操作：其持續時間和權杖使用量只會記錄一次。
決策請求不帶有任何生成參數，因此不會記錄任何參數。

**低基數索引鍵 (Low Cardinality Keys)**

<table>
<thead>
<tr>
<th>

名稱

</th>
<th>

說明

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`gen_ai.operation.name`

</td>
<td>

正在執行的操作名稱，一律為 `decision`。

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

發送請求的目標模型名稱。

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

**高基數索引鍵 (High Cardinality Keys)**

<table>
<thead>
<tr>
<th>

名稱

</th>
<th>

說明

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

模型輸入所使用的權杖數量。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.output_tokens`

</td>
<td>

模型輸出所使用的權杖數量。

</td>
</tr>
<tr>
<td>

`gen_ai.usage.total_tokens`

</td>
<td>

模型交換中使用的權杖總數。

</td>
</tr>
</tbody>
</table>

## 向量存放區 (Vector Stores) {#_vector_stores}

Spring AI 中的所有向量存放區實作均已內建檢測功能，以透過 Micrometer 提供指標和分散式執行緒資料。

與向量存放區進行互動時，會記錄 `db.vector.client.operation` 觀測值。
它們會測量在 `query`、`add`、`upsert` 與 `delete` 操作上花費的時間，並傳播相關的執行緒資訊。

**低基數索引鍵 (Low Cardinality Keys)**

<table>
<thead>
<tr>
<th>

名稱

</th>
<th>

說明

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`db.operation.name`

</td>
<td>

正在執行的操作或指令名稱。為 `add`、`upsert`、`delete` 或 `query` 其中之一。

</td>
</tr>
<tr>
<td>

`db.system`

</td>
<td>

由用戶端檢測機制識別的資料庫管理系統（DBMS）產品。為 `pg_vector`、`azure`、`cassandra`、`chroma`、`elasticsearch`、`milvus`、`neo4j`、`opensearch`、`qdrant`、`redis`、`typesense`、`weaviate`、`pinecone`、`oracle`、`mongodb`、`gemfire`、`simple` 其中之一。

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

**高基數索引鍵 (High Cardinality Keys)**

<table>
<thead>
<tr>
<th>

名稱

</th>
<th>

說明

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

`db.collection.name`

</td>
<td>

資料庫內集合（集合、資料表、容器）的名稱。

</td>
</tr>
<tr>
<td>

`db.namespace`

</td>
<td>

包含伺服器位址和連接埠的完整限定資料庫名稱。

</td>
</tr>
<tr>
<td>

`db.search.similarity_metric`

</td>
<td>

相似度搜尋中所使用的計量指標。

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

搜尋查詢中所使用的元資料篩選器。

</td>
</tr>
<tr>
<td>

`db.vector.query.response.documents`

</td>
<td>

相似度搜尋查詢所傳回的文件。選填。

</td>
</tr>
<tr>
<td>

`db.vector.query.similarity_threshold`

</td>
<td>

接受所有搜尋分數的相似度閾值。閾值 0.0 表示接受任何相似度，或停用相似度閾值篩選。閾值 1.0 表示需要完全相符。

</td>
</tr>
<tr>
<td>

`db.vector.query.top_k`

</td>
<td>

查詢所傳回的最相似 top-k 向量。

</td>
</tr>
</tbody>
</table>

### 回應資料 {#_response_data}

向量搜尋回應資料通常很大，且可能包含敏感資訊。
基於這些原因，預設情況下不會匯出它們。

Spring AI 支援記錄向量搜尋回應資料，這在疑難排解情境中非常實用。當可使用追蹤功能時，記錄檔將包含追蹤資訊以便於更好地關聯分析。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `spring.ai.vectorstore.observations.log-query-response` | 記錄向量存放區查詢回應內容。`true` 或 `false` | `false` |

::: warning
如果您啟用向量搜尋回應資料的記錄功能，會有洩漏敏感或私人資訊的風險。請務必小心！
:::

## 更多指標參考 {#_more_metrics_reference}

本節記錄了 Spring AI 組件所發出、並呈現於 Prometheus 中的指標。

### 指標命名慣例 {#_metric_naming_conventions}

Spring AI 使用 Micrometer。基礎指標名稱使用點號（例如 `gen_ai.client.operation`），Prometheus 匯出時會將其轉換為底線與標準後綴：

- ***Timers（計時器）*** → `<base>_seconds_count`、`<base>_seconds_sum`、`<base>_seconds_max`，以及（支援時）`<base>_active_count`
- ***Counters（計數器）*** → `<base>_total`（單調遞增）

::: info
下表展示了基礎指標名稱如何展開為 Prometheus 時間序列。

| 基礎指標名稱 | 匯出的時間序列 |
| --- | --- |
| `gen_ai.client.operation` | `gen_ai_client_operation_seconds_count`<br> `gen_ai_client_operation_seconds_sum`<br> `gen_ai_client_operation_seconds_max`<br> `gen_ai_client_operation_active_count` |
| `db.vector.client.operation` | `db_vector_client_operation_seconds_count`<br> `db_vector_client_operation_seconds_sum`<br> `db_vector_client_operation_seconds_max`<br> `db_vector_client_operation_active_count` |
:::

#### 參考資料 {#_references}

- OpenTelemetry — [生成式 AI 語意慣例（概述）](https://opentelemetry.io/docs/specs/semconv/gen-ai/)
- Micrometer — [Meters 命名](https://docs.micrometer.io/micrometer/reference/concepts/naming.html)

### Chat Client 指標 {#_chat_client_metrics}

| 指標名稱 | 類型 | 單位 | 說明 |
| --- | --- | --- | --- |
| `gen_ai_chat_client_operation_seconds_sum` | Timer | seconds | 在 ChatClient 操作（call/stream）中花費的總時間 |
| `gen_ai_chat_client_operation_seconds_count` | Counter | count | 已完成的 ChatClient 操作數量 |
| `gen_ai_chat_client_operation_seconds_max` | Gauge | seconds | ChatClient 操作觀測到的最大持續時間 |
| `gen_ai_chat_client_operation_active_count` | Gauge | count | 目前正在進行中的 ChatClient 操作數量 |

**進行中與已完成的差異**：`***active_count` 顯示處理中的呼叫；`_seconds***` 系列則僅反映已完成的呼叫。

### Chat 模型指標（模型提供者執行） {#_chat_model_metrics_model_provider_execution}

| 指標名稱 | 類型 | 單位 | 說明 |
| --- | --- | --- | --- |
| `gen_ai_client_operation_seconds_sum` | Timer | seconds | 執行 Chat 模型操作的總時間 |
| `gen_ai_client_operation_seconds_count` | Counter | count | 已完成的 Chat 模型操作數量 |
| `gen_ai_client_operation_seconds_max` | Gauge | seconds | Chat 模型操作觀測到的最大持續時間 |
| `gen_ai_client_operation_active_count` | Gauge | count | 目前正在進行中的 Chat 模型操作數量 |

#### 權杖使用量 {#_token_usage}

| 指標名稱 | 類型 | 單位 | 說明 |
| --- | --- | --- | --- |
| `gen_ai_client_token_usage_total` | Counter | tokens | 消耗的權杖總數，依權杖類型標記 |

#### 標籤 (Labels) {#_labels}

| 標籤 | 含義 |
| --- | --- |
| `gen_ai_token_type=input` | 發送至模型的提示詞權杖 |
| `gen_ai_token_type=output` | 模型傳回的補全權杖 |
| `gen_ai_token_type=total` | 輸入 + 輸出 |

### 向量存放區指標 {#_vector_store_metrics}

| 指標名稱 | 類型 | 單位 | 說明 |
| --- | --- | --- | --- |
| `db_vector_client_operation_seconds_sum` | Timer | seconds | 在向量存放區操作（add/upsert/delete/query）中花費的總時間 |
| `db_vector_client_operation_seconds_count` | Counter | count | 已完成的向量存放區操作數量 |
| `db_vector_client_operation_seconds_max` | Gauge | seconds | 向量存放區操作觀測到的最大持續時間 |
| `db_vector_client_operation_active_count` | Gauge | count | 目前正在進行中的向量存放區操作數量 |

#### 標籤 (Labels) {#_labels_2}

| 標籤 | 含義 |
| --- | --- |
| `db_operation_name` | 操作類型（`add`、`upsert`、`delete`、`query`） |
| `db_system` | 向量資料庫／提供者（`redis`、`chroma`、`pgvector`、…） |
| `spring_ai_kind` | `vector_store` |

### 了解進行中與已完成的差異 {#_understanding_active_vs_completed}

- ***進行中 (`*_active_count`)*** — 正在進行之操作的瞬時量表（並行度／負載）。
- ***已完成 (`*_seconds_sum|count|max`)*** — 已完成操作的統計資料：
- `_seconds_sum / _seconds_count` → 平均延遲
- `_seconds_max` → 自上次抓取以來的最高水位線（取決於註冊表行為）