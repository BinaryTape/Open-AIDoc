# 升級至 2.1

## 升級至 2.1.1 {#upgrading-to-2-1-1}

### Google GenAI Java SDK 2.x {#_google_genai_java_sdk_2_x}

Google GenAI 模組現在使用 [Google GenAI Java SDK](https://github.com/googleapis/java-genai) 的 2.x 版本（原為 1.x）。
它們需要 SDK 2.7.0 或更高版本。

#### 影響 {#_impact}

- SDK 現在會將 Gemini Developer API 用戶端（即使用 API 金鑰進行驗證的用戶端）的請求傳送至 API 的 `v1` 版本，而非 `v1beta`。
  `v1` 版本為穩定版，提供的功能較少。
  在撰寫本文時，它會拒絕函式呼叫 (function calling) 與 JSON 輸出；而上下文快取 (context caching)、預覽模型以及 `-latest` 模型別名僅由 `v1beta` 提供。
- Spring AI 為 Gemini Developer API 建構的用戶端會繼續使用 `v1beta`：包括自動設定的對話用戶端，以及嵌入 (embedding)、圖像、文字轉語音和轉錄連線詳細資料的用戶端。
  這些用戶端沒有任何變更，Vertex AI 亦無變更（它保有自己的版本）。
  若設定了 SDK 的 `GOOGLE_GENAI_API_VERSION` 環境變數，這些用戶端將改用該變數所指定的版本。
  SDK 會將該變數套用至每個用戶端（包含 Vertex AI 用戶端），並原樣使用其指定的版本。
  建議使用值 `beta`，它會為 Gemini Developer API 選擇 `v1beta`，並為 Vertex AI 選擇 `v1beta1`。
- 您自行建構的 `Client` 會取得 `v1` 預設值。
  若未進行以下變更，包含工具的對話呼叫將失敗並顯示 `Function calling is not enabled for api version v1`，且對預覽模型的呼叫將以 `404` 失敗。

#### 遷移 {#_migration}

在您為 Gemini Developer API 建構的用戶端上設定 API 版本：

```java
// 變更前
Client genAiClient = Client.builder()
    .apiKey(System.getenv("GOOGLE_API_KEY"))
    .build();

// 變更後
Client genAiClient = Client.builder()
    .apiKey(System.getenv("GOOGLE_API_KEY"))
    .httpOptions(HttpOptions.builder().apiVersion("v1beta").build())
    .build();
```

SDK 的 `GOOGLE_GENAI_API_VERSION=beta` 環境變數對這些用戶端也具有相同的效果。

### Markdown Document Reader {#_markdown_document_reader}

#### 變更：`String` 建構函式讀取單一資源 {#_changed_the_string_constructors_read_a_single_resource}

`MarkdownDocumentReader` 的 `String` 建構函式現在與其他文件讀取器一樣，使用 `DefaultResourceLoader` 解析其位置，而不是使用 `PathMatchingResourcePatternResolver`。

##### 影響 {#_impact_2}

- 不含模式的位置（例如 `classpath:docs/guide.md`）將像以往一樣正常讀取。
- 含有模式的位置（例如 `classpath:docs/**.md` 或以 `classpath**:` 開頭的位置）會被拒絕並擲出 `IllegalArgumentException`。

##### 遷移 {#_migration_2}

若要讀取符合模式的所有資源，請使用 `ResourcePatternResolver` 解析它們，並傳入接受 `List<Resource>` 的建構函式：

```java
// 變更前
MarkdownDocumentReader reader = new MarkdownDocumentReader("classpath:docs/*.md", config);

// 變更後
Resource[] resources = new PathMatchingResourcePatternResolver().getResources("classpath:docs/*.md");
MarkdownDocumentReader reader = new MarkdownDocumentReader(List.of(resources), config);
```

### Redis 向量存放庫 `searchByText` 篩選值跳脫 {#_redis_vector_store_searchbytext_filter_values_escaped}

當傳遞給 `RedisVectorStore.searchByText` 的篩選運算式形式為 `field == 'value'` 時，該值在放入 RediSearch TAG 子句之前現在會先進行跳脫，以便始終依常值精準比對。

#### 影響 {#_impact_3}

以往，包含 `-`、`.`、`@` 或 `:` 等字元的值會導致 RediSearch 語法錯誤，除非手動將其跳脫。
現在手動跳脫的值會被跳脫第二次，導致無法比對任何文件。
例如，`tenant == 'tenant\-a'` 現在會比對常值標籤值 `tenant\-a`，而非 `tenant-a`。

值中的 RediSearch 查詢語法（例如 `|` 或 `*`）也不再被解析。

#### 遷移 {#_migration_3}

移除 `field == 'value'` 篩選運算式中數值的任何手動跳脫字元：

```java
// 變更前
vectorStore.searchByText("query", "content", 10, "tenant == 'tenant\\-a'");

// 變更後
vectorStore.searchByText("query", "content", 10, "tenant == 'tenant-a'");
```

若要使用 RediSearch 查詢語法，請改為傳遞不含 `==` 簡寫的原始查詢子句，例如 `@tenant:{tenant\-a | tenant\-b}`。
原始查詢子句會原樣附加到查詢中，且絕不能包含不受信任的輸入。

## 升級至 2.1.0 {#upgrading-to-2-1-0}

### Spring Boot 4.2 {#_spring_boot_4_2}

Spring AI 2.1 建置於 Spring Boot 4.2 之上，而 Spring AI 2.0 則建置於 Spring Boot 4.1。
請在升級至 Spring AI 2.1 的同時，將您的應用程式升級至 Spring Boot 4.2。

### 2.1 新功能 {#_new_in_2_1}

這些功能為新推出，無需進行遷移：

- `VectorStore.upsert(…)` 可將文件連同您自行計算的嵌入 (embeddings) 一同寫入，並取代具有相同識別碼的文件。
  請參閱[寫入使用者提供的嵌入](../rag/vector-store/index.md#writing-precomputed-embeddings)。
- `VectorStoreRetriever.similaritySearch(float[], SearchRequest)` 使用您自行計算的查詢嵌入進行搜尋，無需透過存放庫的嵌入模型。
  請參閱[使用使用者提供的查詢嵌入進行搜尋](../rag/vector-store/index.md#searching-with-precomputed-embeddings)。
- 工作階段記憶 (Session memory) 將對話（包含工具呼叫）作為事件日誌保存，並在對話增長時進行壓縮。
  它取代了已棄用的 `ChatMemory` API，請參閱[對話記憶](#_chat_memory)與[工作階段記憶](../memory/session/index.md)。
- 工具呼叫確認 (Tool call confirmation) 可暫停工具呼叫迴圈，以便人員在工具呼叫執行前進行核准。
  請參閱[工具呼叫確認](../tools/confirmation.md)。
- `OpenAiResponsesChatModel` 除了支援 `OpenAiChatModel` 的 Chat Completions API 外，亦支援 OpenAI Responses API。
  請參閱 [OpenAI Responses API](../integrations/models/openai/responses.md)。
- `DecisionModel` 是一個新的模型 API，詳見下一節。

### 決策模型 (Decision Models) {#_decision_models}

#### 新功能：`DecisionModel` API {#_new_decisionmodel_api}

位於 `org.springframework.ai.decision` 的新 `DecisionModel` API 可從已知的結果集（例如「是」或「否」、多個類別之一或量表上的等級）中進行選擇，並報告每個結果的可能性。
它遵循其他模型 API 的設計模式：傳入 `DecisionPrompt`，輸出 `DecisionResponse`，並由 `DecisionOptions` 微調呼叫。
目前提供三種實作：

- `OpenAiDecisionModel`：由 OpenAI Decisions API 支援，並由 OpenAI starter 在 `spring.ai.openai.decision` 下自動設定。
  請參閱 [OpenAI 決策模型](../integrations/models/openai/decision.md)；
- `OllamaDecisionModel`：透過 `spring-ai-systemone` 的 `SystemOneClient` 由 Ollama `/v1/systemone` 端點支援，並由 Ollama starter 在 `spring.ai.ollama.decision` 下自動設定，預設模型為 `d1-omni:600m`，並使用 `spring.ai.ollama.init.decision` 在啟動時提取決策模型。
  請參閱 [Ollama 決策模型](../integrations/models/ollama/decision.md)；
- `SystemOneDecisionModel`：專為 `/v1/systemone` 端點設計，在 `spring-ai-systemone` 模組中提供該協定的 `SystemOneClient`，可與 TypeSafe、Laya、llmman、Ollama 和其他相容的推論服務搭配使用，並由 `spring-ai-starter-model-systemone` starter 在 `spring.ai.systemone` 下自動設定。
  請參閱 [System One 決策模型](../integrations/models/systemone.md)。

決策模型透過 `decision` 操作名稱進行觀測，而新的 `spring-ai-autoconfigure-model-decision-observation` 模組增加了 token 使用量計量指標。
請參閱[決策模型](../models/decision.md)。

### 訊息部分 (Message Parts) {#_message_parts}

#### 新功能：`AssistantMessage` 與 `UserMessage` 上具有順序的 `MessagePart` 內容 {#_new_ordered_messagepart_content_on_assistantmessage_and_usermessage}

`AssistantMessage` 和 `UserMessage` 現在將其內容保存為有序的 `MessagePart` 項目清單（`TextPart`、`ReasoningPart`、`ToolCallPart`、`ToolResultPart`、`MediaPart`、`UnknownPart`），可透過 `getParts()` 取得。
`getText()`、`getMedia()`、`getToolCalls()` 以及新的 `getReasoning()` 則是這些部分的視圖。
請參閱[訊息部分](../models/chat.md#message-parts)。

##### 影響 {#_impact_4}

建構函式與現有的 builder 方法仍可正常運作，並依文字、工具呼叫、媒體的順序產生各個部分，因此無需變更程式碼。

- `getMedia()` 和 `getToolCalls()` 回傳不可變清單；請透過 builder 新增媒體與工具呼叫，而非直接修改回傳的清單。
- 這兩種訊息類型的 `equals()` 和 `hashCode()` 都會比對各個部分，因此媒體現在也會參與相等性比較；`Media` 針對 id、MIME 類型與資料獲得了數值相等性（名稱被排除，因為其預設為隨機值）。
- 含有各部分但沒有文字部分的訊息，其文字為空；僅當訊息完全沒有任何部分時，`getText()` 才會為 `null`。
- 在同樣持有部分的 builder 上（例如由 `mutate()` 回傳的 builder），舊版 setter 會就地替換其對應類型的部分，而不是向其附加：`content(…)` 替換文字部分、`toolCalls(…)` 替換工具呼叫部分、`media(…)` 替換媒體部分，而在 `ToolResponseMessage` 上，`responses(…)` 替換工具結果部分。
  若要保留現有的文字部分並在各部分的末尾附加新的文字部分，請改用 `part(TextPart.of(…))`。

##### 已棄用 {#_deprecated}

以下項目在一個版本中仍會寫入或被接受，之後將會移除。

- 所有 AbstractMessage 子類別的 protected `textContent` 欄位已保留，但應透過 `getText()` 存取。
- `AssistantMessage` 與 `UserMessage` 的 protected `media` 欄位，為讀取它的子類別保留。
- `ToolResponseMessage` 的 protected `responses` 欄位，為讀取它的子類別保留。

#### 新功能：各部分的串流協定 {#_new_streaming_contract_for_parts}

串流區塊帶有索引部分片段 (`StreamingParts`) 與回應識別碼，而 `MessageAggregator` 則從中重建完整的部分。
僅讀取 `getText()` 的原始 `ChatModel.stream()` 訂閱者看到的文字增量與以往完全相同。
推理增量現在將其文字置於 `ReasoningPart` 中傳遞。

##### 影響 {#_impact_5}

串流區塊的文字絕不會為 `null`，因此 `map(AssistantMessage::getText).collect(Collectors.joining())` 仍可正常運作。
API 支援串流工具呼叫引數的對話模型（Anthropic、OpenAI Chat Completions 與 Responses、Bedrock Converse、DeepSeek）會在完整呼叫像以往一樣送達之前，將每個引數增量作為帶有部分 `ToolCallPart` 的區塊發出。
部分 `ToolCallPart` 並非真正的工具呼叫：`getToolCalls()` 與 `hasToolCalls()` 會略過它，因此不會對其執行任何操作，且 `MessageAggregator` 也會略過它，因此對話記憶絕不會持久化它。
`ChatClient` 會傳遞這些區塊，以便 UI 能夠顯示正在進行中的呼叫；`.stream().content()` 不受影響，因為它們不包含文字。
請參閱[串流工具呼叫引數](../tools/loop.md#streaming-tool-call-arguments)。

在 2.1.0-M1 與 2.1.0-RC1 中，`MessageAggregator` 會將部分 `ToolCallPart` 的引數附加到其呼叫中。
現在它會略過這些引數，因此若自訂對話模型僅以部分 `ToolCallPart` 形式串流工具呼叫，聚合後的訊息將不包含該工具呼叫。
此類對話模型必須像內建對話模型一樣，在其增量的相同索引處發出完整的 `ToolCallPart`。

### Anthropic {#_anthropic}

#### 變更：Anthropic Java SDK 3.x {#_changed_anthropic_java_sdk_3_x}

Anthropic 模組現在使用 Java SDK `3.8.0` 與 API 版本 `2026-10-21`。
請從模型預設值與請求選項中移除 `temperature`、`topP` 和 `topK`（包含明確的預設值）。
請移除 `spring.ai.anthropic.chat.temperature`、`spring.ai.anthropic.chat.top-p` 和 `spring.ai.anthropic.chat.top-k`（包含其舊版 `.options` 別名）。
保留的 Java 方法與 Boot 屬性自 `2.1.0` 起已棄用；舊版別名自 `2.0.0` 起維持棄用狀態。
模型預設值與請求選項中的取樣值會被捨棄，並記錄一則 `WARN` 訊息。

API 金鑰現在使用 `Authorization: Bearer` 取代 `X-Api-Key`。
請更新依賴先前標頭的代理伺服器、攔截器與標頭允許清單。
詳細資訊請參閱 [Anthropic Java SDK 3.x 遷移](./anthropic-sdk.md#anthropic-sdk-3)。

#### 變更：思考過程作為單一 Generation 的 `ReasoningPart` 回傳 {#_changed_thinking_is_returned_as_reasoningparts_of_a_single_generation}

`AnthropicChatModel` 將回應的每個內容區塊依區塊順序對應至一個 `MessagePart`：思考 (thinking) 與編輯後思考 (redacted thinking) 轉為 `ReasoningPart`，其負載 (payload) 攜帶簽名或已編輯的區塊資料；而 Spring AI 尚未建立模型的區塊（伺服器端工具使用、伺服器端工具結果、容器上傳）則轉為 `UnknownPart` 而非被丟棄。
Assistant 訊息會依部分順序重新傳送給 Anthropic，因此已簽名的思考區塊會保留在其所證明的工具呼叫之前，且伺服器端工具區塊會以其送達時的 JSON 格式傳回；由其他提供者產生的推理與 `UnknownPart` 則不會重新傳送。
請參閱[回應結構](../integrations/models/anthropic/chat.md#_response_structure)。

##### 影響 {#_impact_6}

- 非串流回應具有單一 `Generation`；個別獨立的思考與已編輯思考代數已不復存在。
  請從 `getResult().getOutput().getReasoning()` 讀取推理內容。
- 套件私有的 `AnthropicChatModel.AnthropicAssistantMessage` 與 `anthropicThinkingContents` 元資料項目已被移除。
  從較早版本寫入的對話記憶中還原的訊息在重新傳送時會遺失其思考區塊。
- `signature` 與 `data` 元資料鍵不再於非串流回應上設定。
- 已編輯思考的 `ReasoningPart` 沒有文字；其負載種類為 `AnthropicChatModel.PAYLOAD_REDACTED_THINKING`。

##### 已棄用 {#_deprecated_2}

串流區塊在一個版本內仍會攜帶 `thinking` (`AnthropicChatModel.THINKING_METADATA_KEY`)、`thinkingText` (`AnthropicChatModel.THINKING_TEXT_METADATA_KEY`)、`signature` 與 `data` 元資料鍵；請改為讀取區塊的各個部分。

### Google GenAI {#_google_genai}

#### 變更：每個候選項目對應一個 `Generation`，且訊息部分具有順序 {#_changed_one_generation_per_candidate_with_ordered_message_parts}

`GoogleGenAiChatModel` 現在為每個回應候選項目回傳一個 `Generation`，其訊息依序包含 Gemini 的各個部分：思考作為 `ReasoningPart`、文字作為 `TextPart`、函式呼叫作為 `ToolCallPart`、內嵌資料作為 `MediaPart`，而伺服器端工具呼叫與回應、可執行程式碼、程式碼執行結果與檔案資料則作為 `UnknownPart`。
每個思考簽名皆為攜帶它的部分之 `OpaquePayload`，並會在該相同部分上重新傳送。
請參閱[訊息部分](../integrations/models/google-genai/chat.md#message-parts)。

##### 影響 {#_impact_7}

- 啟用 `includeThoughts` 後，思考不再是以 `isThought` 元資料鍵標記的獨立 generations，函式呼叫候選項目也不再被拆分為思考、工具呼叫與回答三個 generation。
  `getResult()` 即為完整的候選項目，因此 `ChatClient…content()` 會回傳回答而非第一個思考。
  請使用 `AssistantMessage.getReasoning()` 讀取思考內容。
- 同一候選項目中位於函式呼叫之前的文字屬於訊息文字的一部分。
- 重新傳送訊息時，伺服器端工具部分、可執行程式碼與程式碼執行結果會傳回給 Gemini，而非被丟棄。
- 串流區塊帶有回應識別碼與具有索引的部分片段，如上述串流協定中所述。

##### 遷移 {#_migration_4}

替換逐一查看 `getResults()` 並依 `isThought` 元資料鍵篩選的程式碼：

```java
// 變更前
List<String> thoughts = response.getResults().stream()
    .filter(g -> Boolean.TRUE.equals(g.getOutput().getMetadata().get("isThought")))
    .map(g -> g.getOutput().getText())
    .toList();

// 變更後
List<String> thoughts = response.getResult().getOutput().getReasoning().stream()
    .map(ReasoningPart::text)
    .toList();
```

##### 已移除 {#_removed}

- 在 2.0.x 系列中新增的 `GoogleGenAiChatModel.THOUGHT_METADATA_KEY` 及其所命名的 `isThought` 元資料鍵已移除。
  仍帶有該鍵的 assistant 訊息（例如從 2.0.x 寫入的對話記憶中還原的訊息）在重新傳送至 Gemini 時將不再被視為思考：其文字會作為純文字傳送，Gemini 可以接受這種形式。

##### 已棄用 {#_deprecated_3}

- `thoughtSignatures` 訊息元資料清單仍會被寫入，並用於重新傳送各部分中未攜帶簽名的訊息簽名，但各部分的 payload 才是事實來源。

### OpenAI Chat Completions {#_openai_chat_completions}

#### 變更：`OpenAiChatModel` 從訊息部分建構其訊息 {#_changed_openaichatmodel_builds_its_messages_from_message_parts}

`OpenAiChatModel` 將 Chat Completions 回應的每個選項對應至有序的訊息部分：與 OpenAI 相容之伺服器的 `reasoning_content`（或 `reasoning`）欄位轉為 `ReasoningPart`、內容轉為 `TextPart`、每個函式工具呼叫轉為 `ToolCallPart`，而音訊輸出則轉為 `MediaPart`。
伺服器在工具呼叫中回傳的額外欄位（例如 `extra_content` 中的 Gemini 思考簽名）為該 `ToolCallPart` 的 `OpaquePayload`（提供者為 `OpenAiChatModel.CHAT_COMPLETIONS_PROVIDER`，種類為 `OpenAiChatModel.PAYLOAD_TOOL_CALL_ADDITIONAL_PROPERTIES`）。
Assistant 訊息會從其各部分重新傳送，而使用者訊息的各部分則依其順序傳送，因此文字與媒體可以交錯排列。
請參閱[訊息部分](../integrations/models/openai/chat.md#message-parts)。

##### 影響 {#_impact_8}

- 僅包含工具呼叫的選項不再持有空的 `TextPart`；`getText()` 仍會回傳空字串。
- 不帶負載的推理部分會作為 `reasoning_content` 重新傳送，包含由其他對話模型產生的推理部分，例如 `OpenAiResponsesChatModel` 為不帶加密內容的推理項目回傳的推理文字（例如來自相容於 Responses 之伺服器背後的 `gpt-oss`）。
  由其他提供者簽名的推理不會重新傳送，持有此類簽名之訊息的任何推理亦不會重新傳送。
  對於拒絕 `reasoning_content` 的伺服器，請將 `replayReasoningContent` 設定為 `false`。
- 串流區塊帶有索引的部分推理與文字片段，如上述串流協定中所述。
- 伺服器在一個輪次中與工具呼叫增量一同串流或在其之後串流的文字，不再被截斷為第一個片段。

##### 已棄用 {#_deprecated_4}

以下訊息元資料鍵在一個版本內仍會被寫入，並在各部分未攜帶該值時於重新傳送時讀取；請改為讀取各個部分。

- `reasoningContent`：請使用 `AssistantMessage.getReasoning()`。
  在串流區塊上，它保存迄今累積的推理，而不是增量。
- `openai.tool_calls.additional_properties`：請使用 `ToolCallPart` 的 payload。

#### 變更：保留 API 未定義的完成原因 {#_changed_a_finish_reason_that_the_api_does_not_define_is_kept}

與 OpenAI 相容的提供者可能會傳送 OpenAI API 未定義的完成原因（例如 `eos`）。
`OpenAiChatModel` 以往對此會回報 `null`。
`ChatGenerationMetadata.getFinishReason()` 現在會如實回傳傳送來的值。
API 定義的完成原因則與以往相同，依其名稱（例如 `STOP`）回報。

### DeepSeek {#_deepseek}

#### 變更：`DeepSeekChatModel` 從訊息部分建構其訊息 {#_changed_deepseekchatmodel_builds_its_messages_from_message_parts}

`DeepSeekChatModel` 將每個選項對應至有序的訊息部分：`reasoning_content` 轉為 `ReasoningPart`、內容轉為 `TextPart`，每個工具呼叫轉為 `ToolCallPart`。
Assistant 訊息會從其各部分重新傳送，且對話前綴補全旗標為新的 `DeepSeekChatModel.PREFIX_METADATA_KEY` (`deepseek.prefix`) 元資料項目，因此普通的 `AssistantMessage` 可以同時攜帶兩者。
請參閱[訊息部分](../integrations/models/deepseek.md#message-parts)。

##### 影響 {#_impact_9}

- 僅包含工具呼叫的選項不再持有空的 `TextPart`；`getText()` 會回傳空字串。
- 沒有任何內容的選項其文字為空，而不是 `null`。
- 串流回應現在會保留推理：聚合後的訊息持有 `ReasoningPart`，並作為 `reasoning_content` 重新傳送，這是 DeepSeek 文件在思考模式下對帶有工具之請求的每則 assistant 訊息所要求的。
- 較早的 assistant 訊息（包含串流訊息）的推理，在不含工具的請求中也會作為 `reasoning_content` 傳送，此時 API 會忽略它。
- 與工具呼叫在同一串流區塊中傳送的推理（DeepSeek 通常會在工具呼叫前串流該推理），不再被截斷至最後一個片段。
- 前綴旗標僅在提示的最後一則訊息上生效。

##### 已棄用 {#_deprecated_5}

`DeepSeekAssistantMessage` 已棄用並將在未來移除。
`DeepSeekChatModel` 仍會回傳它，因此現有的強制型別轉換仍可運作，且其存取子為普通 `AssistantMessage` 狀態的視圖：

- `getReasoningContent()` 會連接各 `ReasoningPart` 的文字，且 builder 的 `reasoningContent(…)` 會替換它們；請改用 `AssistantMessage.getReasoning()`。
  `setReasoningContent(…)` 無法變更不可變的部分：它會覆寫 `getReasoningContent()` 的回傳值以及重新傳送的內容，而 `copy()` 或 `mutate()` 則會將此覆寫轉換為新訊息的推理部分。
- `getPrefix()`、`setPrefix(…)` 和 builder 的 `prefix(…)` 會讀取並寫入 `DeepSeekChatModel.PREFIX_METADATA_KEY` 元資料項目；請改為直接設定該項目。

##### 已移除 {#_removed_2}

自 2.0.0 起棄用的 `DeepSeekAssistantMessage.prefixAssistantMessage(…)` 工廠方法已被移除。

##### 遷移 {#_migration_5}

```java
// 變更前
String reasoning = ((DeepSeekAssistantMessage) response.getResult().getOutput()).getReasoningContent();
Message prefix = DeepSeekAssistantMessage.builder().content("```python\n").prefix(true).build();

// 變更後
List<ReasoningPart> reasoning = response.getResult().getOutput().getReasoning();
Message prefix = AssistantMessage.builder()
	.content("```python\n")
	.properties(Map.of(DeepSeekChatModel.PREFIX_METADATA_KEY, true))
	.build();
```

將前綴訊息的推理內容新增為 `ReasoningPart`，例如使用 `AssistantMessage.builder().part(ReasoningPart.of(…))`。

#### 變更：`DeepSeekChatModel` 透過 `DeepSeekApi.chatCompletionStreamRaw` 進行串流 {#_changed_deepseekchatmodel_streams_through_deepseekapi_chatcompletionstreamraw}

`DeepSeekChatModel` 透過新的 `DeepSeekApi.chatCompletionStreamRaw` 進行串流，該方法會依伺服器傳送的方式原樣回傳區塊，以便能串流工具呼叫引數增量。
`DeepSeekApi.chatCompletionStream` 仍會合併工具呼叫的區塊，且不再被 `DeepSeekChatModel` 使用。

##### 影響 {#_impact_10}

覆寫 `chatCompletionStream` 的 `DeepSeekApi` 子類別不再被 `DeepSeekChatModel` 呼叫。
僅對 `chatCompletionStream` 進行虛設常式 (stub) 的測試 mock 物件會從 `chatCompletionStreamRaw` 回傳 `null`，進而導致串流因 `NullPointerException` 而失敗。

##### 遷移 {#_migration_6}

請改為覆寫或虛設常式 `chatCompletionStreamRaw`，而非 `chatCompletionStream`。

### OpenAI 服務連線 {#_openai_service_connections}

#### 新功能：`OpenAiConnectionDetails` {#_new_openaiconnectiondetails}

OpenAI 自動設定現在透過 Spring Boot 的 `ConnectionDetails` bean（即 `OpenAiConnectionDetails`）來解析基底 URL 和 API 金鑰。
預設情況下，該 bean 由 `spring.ai.openai.base-url` 和 `spring.ai.openai.api-key` 屬性支援，因此現有設定仍可繼續運作。
宣告您自己的 `OpenAiConnectionDetails` bean 將取代這兩個屬性，而模型層級的覆寫（例如 `spring.ai.openai.chat.base-url` 和 `spring.ai.openai.chat.api-key`）仍然具有較高優先權。
這是在容器中執行之相容於 OpenAI 的伺服器（例如透過 Testcontainers 或 Docker Compose）指向 OpenAI 模型的進入點。
請參閱[連線詳細資料](../integrations/models/openai/chat.md#_connection_details)。

### Bedrock Converse {#_bedrock_converse}

#### 變更：回應為由有序 `MessagePart` 組成的單一 Generation {#_changed_a_response_is_a_single_generation_of_ordered_messageparts}

`BedrockProxyChatModel` 將回應的每個內容區塊依區塊順序對應至一個 `MessagePart`：文字轉為 `TextPart`、工具使用轉為 `ToolCallPart`，而已簽名或已編輯的推理轉為 `ReasoningPart`，其 payload 攜帶簽名或 Base64 編碼的已編輯內容。
Assistant 訊息會依部分順序重新傳送給 Bedrock，而 `UserMessage` 的各部分則依其順序傳送，因此文字與媒體可以交錯排列。
串流回應現在會攜帶先前丟棄的推理，因此具有延伸思考 (extended thinking) 的串流工具迴圈也會重新傳送其推理。
請參閱[推理](../integrations/models/bedrock/converse.md#_reasoning)。

##### 影響 {#_impact_11}

- 非串流回應具有單一 `Generation`。
  以往具有多個文字區塊、或同時包含文字與工具使用的回應，會為每個文字區塊產生一個 generation，再加上一個用於工具呼叫的 generation；現在請從 `getResult().getOutput().getText()` 讀取連接後的文字，並從 `getResult().getOutput().getToolCalls()` 讀取工具呼叫。
- 套件私有的 `BedrockAssistantMessage` 與 `BedrockReasoningContent` 已被移除。
  請從 `getResult().getOutput().getReasoning()` 讀取推理內容。
- 回傳時未帶有簽名的推理（例如 OpenAI gpt-oss 模型所回傳者），僅在其 `ReasoningPart` 的 `provider` 屬性 (`MessagePart.PROVIDER_ATTRIBUTE`) 設定為 `bedrock` 時才會重新傳送，因此若對話歷程在儲存或重建時未包含部分屬性，該推理將會遺失；由其他提供者產生的未簽名推理不會重新傳送。
- 串流文字增量現在將其文字置於帶有索引的部分 `TextPart` 中傳遞；每個區塊上的 `getText()` 會像以往一樣回傳相同的增量。
- 串流現在會針對推理增量、推理簽名以及已編輯推理發出額外的區塊。
  它們具有空的 `getText()` 且不包含工具呼叫，因此計算區塊數量或將每個區塊都視為回答文字的程式碼將會看到它們。

#### `BedrockChatOptions.requestParameters` 型別放寬為 `Map<String, Object>` {#_bedrockchatoptions_requestparameters_widened_to_map}

`BedrockChatOptions.requestParameters`（及其對應的 Spring Boot 屬性 `BedrockConverseProxyChatProperties.requestParameters`）已從 `Map<String, String>` 放寬為 `Map<String, Object>`。
這允許使用巢狀 map 與 list 作為值，這對於透過 Bedrock Converse 的 `additionalModelRequestFields` 傳遞結構化的特定提供者欄位（例如 Anthropic 的 `output_config`）而言是必要的。

##### 影響 {#_impact_12}

對於在指派給此 API 或從此 API 讀取時持有明確型別 `Map<String, String>` 變數的呼叫端而言，這是一個原始碼層級的破壞性變更。
內嵌 map 常值以及已經使用 `Map<String, Object>`（或 `var`）的呼叫端不受影響。

##### 遷移 {#_migration_7}

將任何明確型別的 `Map<String, String>` 變數變更為 `Map<String, Object>`：

```java
// 變更前
Map<String, String> params = Map.of("anthropic_version", "bedrock-2023-05-31");
BedrockChatOptions options = BedrockChatOptions.builder()
    .requestParameters(params)
    .build();

// 變更後
Map<String, Object> params = Map.of("anthropic_version", "bedrock-2023-05-31");
BedrockChatOptions options = BedrockChatOptions.builder()
    .requestParameters(params)
    .build();
```

現在支援巢狀值：

```java
BedrockChatOptions options = BedrockChatOptions.builder()
    .requestParameters(Map.of("output_config", Map.of("effort", "low")))
    .build();
```

```yaml
spring:
  ai:
    bedrock:
      converse:
        chat:
          request-parameters:
            output_config:
              effort: low
            anthropic_version: bedrock-2023-05-31
```

::: info
Map 鍵採原樣綁定 — 請使用精確的提供者欄位名稱（例如 `output_config`，而非 `output-config`）。
:::

### Mistral AI {#_mistral_ai}

#### 變更：`MistralAiChatModel` 從訊息部分建構其訊息 {#_changed_mistralaichatmodel_builds_its_messages_from_message_parts}

`MistralAiChatModel` 將回應的每個內容區塊依區塊順序對應至一個 `MessagePart`：思考轉為 `ReasoningPart`、文字轉為 `TextPart`，引文參照或圖像區塊轉為 `UnknownPart`；隨後為工具呼叫的 `ToolCallPart`。
帶有 Mistral 推理或其他 Mistral 區塊的 assistant 訊息會依部分順序作為內容區塊重新傳送，因此推理模型能像 Mistral 建議的那樣取回其思考內容。
包含媒體的 `UserMessage` 之各部分會依其順序傳送，因此文字與圖像可以交錯排列。
請參閱[推理內容](../integrations/models/mistral-ai/chat.md#_reasoning_content)。

##### 影響 {#_impact_13}

- `getText()` 連接回應的文字區塊時不使用分隔符號；以往它使用平台的分行符號進行連接，這會將引文周圍的文字分割開來。
- 串流區塊現在一律在其 `ChatResponseMetadata` 中攜帶回應識別碼與模型；沒有使用量資訊的區塊會回報空的使用量。
- 僅當 `ReasoningPart` 攜帶設定為 `mistral_ai` 的 `provider` 屬性 (`MessagePart.PROVIDER_ATTRIBUTE`) 時，才會重新傳送推理，因此若對話歷程在儲存或重建時沒有部分屬性，該推理將會遺失。
- 沒有推理部分的 assistant 訊息（例如由較早版本建構的訊息），會將 `thinking_content` 元資料鍵下的思考作為思考區塊重新傳送；較早版本從未將思考傳回。
- 包含媒體的 `UserMessage` 在沒有文字時不再傳送空的文字區塊。
- `MistralAiApi.ChatCompletionMessage.ThinkChunk` 增加了 `signature` 元件；使用記錄模式對其進行解構的程式碼必須新增該元件。

##### 已棄用 {#_deprecated_6}

- `MistralAiChatModel.THINKING_CONTENT_METADATA`：請從 `getResult().getOutput().getReasoning()` 讀取推理內容。
  該元資料項目仍會被寫入，且僅在重新傳送不含推理部分的 assistant 訊息時被讀取。

### Ollama {#_ollama}

#### 變更：`OllamaChatModel` 從訊息部分建構其訊息 {#_changed_ollamachatmodel_builds_its_messages_from_message_parts}

`OllamaChatModel` 將回應訊息依序對應至有序的訊息部分：思考轉為 `ReasoningPart`、內容轉為 `TextPart`、每個工具呼叫轉為 `ToolCallPart`。
帶有推理部分的 assistant 訊息會連同其思考內容一同傳回給 Ollama，因此思考模型能夠看到它先前的推理（例如在工具呼叫迴圈的各個輪次之間）。
較早版本並不會傳回思考內容。
請參閱[思考模式（推理）](../integrations/models/ollama/chat.md#_thinking_mode_reasoning)。

##### 影響 {#_impact_14}

- 使用 `getResult().getOutput().getReasoning()` 讀取思考內容。
- 空的思考或內容不會產生任何部分，因此包含工具呼叫的回應在其前面不會有空的文字部分。
  沒有任何部分的訊息（例如串流的最後一個區塊）其文字仍為空。
- 在串流中，思考與內容增量是帶有串流索引的部分片段，`MessageAggregator` 會將它們組裝成完整的部分。
  Ollama 完整串流的工具呼叫則是完整的部分。
- Ollama 只有單一思考欄位，因此多個推理部分會使用換行符號連接後傳回。
  帶有 payload 的推理部分（例如另一個提供者已簽名或加密的推理）不會傳送給 Ollama。

##### 已棄用 {#_deprecated_7}

- 訊息元資料與 generation 元資料的 `thinking` 項目：請從 `getResult().getOutput().getReasoning()` 讀取推理。
  該項目仍會被寫入，且僅在重新傳送不含推理部分的 assistant 訊息（例如由較早版本儲存的訊息）時被讀取。

### 向量存放庫 (Vector Stores) {#_vector_stores}

#### 變更：向量大小取自存放庫，而非嵌入模型 {#_changed_the_vector_size_comes_from_the_store_not_from_the_embedding_model}

支援 `upsert` 與使用查詢嵌入搜尋的向量存放庫，在傳送向量之前會根據索引的寬度檢查每個向量。
它們從設定的 `dimensions` 取得該寬度，否則從現有的索引、資料表或集合中取得。
只有在自行建立索引時，它們才會向嵌入模型查詢。
`QdrantVectorStore` 與 `RedisVectorStore` 增加了 `dimensions` builder 選項，以及 `spring.ai.vectorstore.qdrant.dimensions` 和 `spring.ai.vectorstore.redis.dimensions` 屬性。
請參閱[寫入使用者提供的嵌入](../rag/vector-store/index.md#writing-precomputed-embeddings)。

##### 影響 {#_impact_15}

- 使用 `upsert` 寫入現有索引或已設定 `dimensions` 的應用程式，不會呼叫嵌入模型來取得寬度。
- `PgVectorStore` 在啟動時會先尋找現有的資料表，才會向嵌入模型查詢，且不會檢查宣告為普通 `vector` 的欄位。
- `ElasticsearchVectorStore` 在無法讀取索引的對應時，會使用已設定的 `dimensions`。
- 當無法讀取寬度時，它會保持未知狀態並在下一次呼叫時重新讀取，且資料庫會拒絕尺寸錯誤的向量。
  `RedisVectorStore` 則會直接拒絕寫入，因為 Redis 會在不報錯的情況下儲存尺寸錯誤的向量，但永遠搜尋不到它。
- 當寬度未知時，觀測會省略 dimension 標籤。

#### 變更：空的 `upsert` 不執行任何操作 {#_changed_an_empty_upsert_does_nothing}

`upsert` 是 2.1 的新功能。
在 2.1.0-M1 中，包含空清單的 `upsert` 會傳送至存放庫。
繼承 `AbstractObservationVectorStore` 的存放庫（如內建存放庫）現在遇到空清單時會立即回傳，不會呼叫資料庫，也不會產生觀測。
對於不支援 `upsert` 的存放庫也是如此：它僅會在清單非空時擲出 `UnsupportedOperationException`。

### ETL 管線 {#_etl_pipeline}

#### 新功能：`TokenTextSplitter` 中的選擇性區塊重疊 {#_new_opt_in_chunk_overlap_in_tokentextsplitter}

`TokenTextSplitter.builder().withChunkOverlap(int)` 使每個區塊以前一個區塊的最後幾個 token 開始，讓區塊邊界附近的文字至少在一個區塊中能完整呈現。
請參閱[區塊重疊](../rag/etl/transformers.md#_chunk_overlap)。

##### 影響 {#_impact_16}

- 預設重疊為 `0`，因此沒有重疊的切分器會產生與以往相同的區塊。
- 重疊必須大於或等於零，且小於區塊大小。
- 覆寫 `doSplit(String, int)` 的子類別會替換整個演算法，因此除非它呼叫新的 `doSplit(String, int, int)`，否則重疊不適用於該子類別。

### PgVector 存放庫 {#_pgvector_store}

#### `distance` 在 `PgVectorStore` 中為保留的元資料鍵 {#_distance_is_a_reserved_metadata_key_in_pgvectorstore}

`PgVectorStore` 會將計算出的相似度距離寫入每個回傳文件的元資料中，鍵為 `distance`（透過 `DocumentMetadata.DISTANCE`）。
以往，若儲存的文件本身元資料中已包含 `distance` 鍵，它會被計算出的值靜默覆寫。
這已修復：儲存的值現在會被保留，並在偵測到衝突時記錄警告。

##### 影響 {#_impact_17}

若您的文件儲存了名為 `distance` 的領域特定資料欄位（例如地理距離），該值現在在相似度搜尋後仍會保留。
系統會針對每份受影響的文件發出一則 `WARN` 層級的記錄項目：

```text
Skipping computed similarity distance for document <id> because its metadata already contains a 'distance' key
```

無論元資料鍵是否寫入，計算出的相似度分數仍可透過 `Document.getScore()` 取得。

##### 遷移 {#_migration_8}

若您依賴從 `document.getMetadata().get("distance")` 讀取計算出的相似度距離，請改用 `document.getScore()`，該方法一律會填入數值並回傳 `1.0 - distance`（數值越高表示越相似）。
若您的文件將 `distance` 用於領域特定資料，建議重新命名該欄位以避免衝突與警告。

### 對話用戶端 (Chat Client) {#_chat_client}

#### 新功能：完成原因類別 (Finish Reason Categories) {#_new_finish_reason_categories}

`ChatGenerationMetadata.getFinishReasonCategory()` 將提供者的完成原因對應至 `FinishReasonCategory`（`COMPLETED`、`TRUNCATED`、`TOOL_CALL`、`FILTERED`、`OTHER`、`UNSPECIFIED`），而 `ChatResponse.hasFinishReasonCategory(…)` 會檢查回應的所有 generations。
`getFinishReason()` 仍會回傳提供者使用的名稱。
Spring AI 的對話模型會自行對其完成原因進行分類。
自訂的 `ChatModel` 也可以使用 `ChatGenerationMetadata.builder().finishReasonCategory(…)` 執行相同的操作。
若未指定，該類別將從原始完成原因推導而來。
請參閱[完成原因類別](../chatclient/responses.md#finish-reason-categories)。

#### 變更：`entity(…)` 對於無法轉換的已過濾回應擲出 `ContentFilteredException` {#_changed_entity_throws_a_contentfilteredexception_for_a_filtered_response_it_cannot_convert}

當 `entity(…)` 轉換的 generation 以 `FILTERED` 類別結束（例如 `content_filter`、`refusal`、`guardrail_intervened` 或 `SAFETY`），且其文字為空或無法轉換時，`entity(…)` 會擲出 `ContentFilteredException`。
在相同情況下，`responseEntity(…)` 會回傳帶有 `null` entity 的回應。

##### 影響 {#_impact_18}

- 可成功轉換的已過濾回應會像以往一樣正常回傳。
- 以往，`entity(…)` 會因轉換器的剖析錯誤而失敗，或在回應沒有文字時回傳 `null`。
  現在，針對已過濾回應攔截剖析錯誤或處理 `null` 的程式碼將會收到 `ContentFilteredException`。
  剖析錯誤是其原因。
- 以往，`responseEntity(…)` 會因剖析錯誤而失敗。
  現在它會回傳 `null` entity。
- `content()`、`chatResponse()` 與串流保持不變。

##### 遷移 {#_migration_9}

在應處理已過濾回應的地方攔截 `ContentFilteredException`。
它攜帶了完成原因、提供者回傳的文字以及回應。

#### 變更：`StructuredOutputValidationAdvisor` 不會重試已過濾的回應 {#_changed_structuredoutputvalidationadvisor_does_not_repeat_a_filtered_response}

當回應驗證失敗且以 `FILTERED` 類別結束時，advisor 會直接回傳該回應，而不會再次向模型發出請求。
以往，它會帶著驗證錯誤重複發送請求最多 `maxRepeatAttempts` 次，且每次嘗試都以相同方式被終止。

### 對話記憶 (Chat Memory) {#_chat_memory}

#### 棄用：棄用 `ChatMemory` 改用工作階段記憶 {#_deprecated_chatmemory_in_favor_of_session_memory}

`ChatMemory` API（`ChatMemory`、`MessageWindowChatMemory`、`ChatMemoryRepository`、`InMemoryChatMemoryRepository`）、`MessageChatMemoryAdvisor`、JDBC、Cassandra、Neo4j、MongoDB 和 Redis 對話記憶存放庫及其自動設定均已棄用，並預計在 3.0.0 中移除。
[工作階段記憶](../memory/session/index.md)取代了它們；[遷移至工作階段記憶](./session-memory.md)提供了兩者的對照。
在 3.0.0 移除已棄用模組之前，計畫新增適用於 Cassandra、Neo4j、MongoDB 和 Redis 的工作階段存放庫，以及適用於 HSQLDB、Oracle、SQL Server 和 SQLite 的工作階段方言。

##### 影響 {#_impact_19}

執行階段沒有任何變更：已棄用的型別將持續運作至 3.0.0。

- 對話鍵移至 `MemoryAdvisor.CONVERSATION_ID`，其值與 `ChatMemory.CONVERSATION_ID` 相同，因此請求能同時送達對話記憶與工作階段 advisors。
- `getConversationId(context)` 從 `BaseChatMemoryAdvisor` 上移至 `MemoryAdvisor`；`BaseChatMemoryAdvisor` 繼承了它，因此其實作無需變更。
- `VectorStoreChatMemoryAdvisor` 未被棄用。

### Advisors {#_advisors}

#### 變更：護欄拒絕 (Guardrail Refusals) 已標記 {#_changed_guardrail_refusals_are_marked}

`SafeGuardAdvisor` 的失敗回應現在被標記為護欄拒絕，具有 `GuardrailRefusal.FINISH_REASON` 完成原因 (`guardrailRefusal`)。
`GuardrailRefusal.isRefusal(chatResponse)` 可區分此類回覆與模型的回答，而 `GuardrailRefusal.generation(text)` 則可在您自訂的護欄 advisor 中建構此類回應。
請參閱 [Advisors](../advisors/index.md)。

##### 影響 {#_impact_20}

失敗回應的文字以及 `content()`、`chatResponse()` 和 `stream()` 的結果與以往相同。

- 以往 `ChatClient.entity(…)` 會將失敗回應傳遞給輸出轉換器，現在則會擲出攜帶該拒絕資訊的 `GuardrailRefusalException`。
  它是一個 `ContentFilteredException`。
  使用預設 JSON 轉換器時該轉換原本就會失敗，因此例外狀況的型別發生了變化。
  使用接受純文字的轉換器（例如 `ListOutputConverter`）時，該呼叫以往會回傳轉換後的失敗回應，現在則會擲出例外狀況。
- `ChatClient.responseEntity(…)` 回傳帶有 `null` entity 的回應以取代轉換。
- `StructuredOutputValidationAdvisor` 會原樣回傳拒絕，而不會對其進行驗證或再次向模型發出請求。
- `SemanticCacheAdvisor` 不會快取拒絕。
- 以往失敗回應沒有完成原因。
  在串流中，建置於 `BaseAdvisor` 上的 advisors 會在帶有完成原因的回應上執行其 `after` 步驟，因此責任鏈中位於 `SafeGuardAdvisor` 之前的 advisors 現在會在該拒絕上執行該步驟，就像它們對一般呼叫所做的一樣。

##### 遷移 {#_migration_10}

在責任鏈中存在 `SafeGuardAdvisor` 的情況下，圍繞 `entity(…)` 攔截 `GuardrailRefusalException`，並使用 `getRefusal()` 讀取拒絕資訊。
使用 `responseEntity(…)` 可以在不發生例外狀況的情況下取得拒絕資訊。

### 現代 MCP 伺服器 (Modern MCP Server) {#_modern_mcp_server}

#### 變更：Completions 歸屬於其提示或範本 {#upgrading-modern-mcp-completions}

在 Spring AI 2.1.0-RC2 中，現代 MCP 伺服器 (`spring.ai.mcp.server.protocol=MODERN`) 透過獨立的 `List<SyncCompletionRegistration>` bean 和 `McpSyncCompletionRepository` 提供補全 (completions)。
這兩者現已移除：補全現在歸屬於其提示或資源範本。
請參閱[補全](../mcp/server/modern.md#_completions)。

##### 遷移 {#_migration_11}

- 將以程式化方式定義的補全移至其提示或範本上的 `withCompletionHandler`。
- `SyncResourceTemplateRegistration` 現在持有 SDK 的 `McpSyncResourceTemplate`。
  其 `of(…)` 工廠方法保持不變，但存取子為 `template()`（其 `definition()` 為 `resourceTemplate()` 原本回傳的 `ResourceTemplate`），且標準建構函數接受 SDK 範本。