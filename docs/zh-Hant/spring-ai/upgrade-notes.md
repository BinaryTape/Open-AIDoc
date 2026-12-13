---
title: "升級說明"
---

# 升級說明 {#_title}

## 升級至 2.1.0 {#upgrading-to-2-1-0}

### 決策模型 (Decision Models) {#_decision_models}

#### 新增：`DecisionModel` API {#_new_decisionmodel_api}

在 `org.springframework.ai.decision` 中新增了 `DecisionModel` API，可在一組已知的結果中進行挑選（例如「是」或「否」、多個類別中的其中一個，或量表上的某個等級），並回報每個結果的可能性。
它遵循其他模型 API 的結構形式：傳入 `DecisionPrompt`，傳回 `DecisionResponse`，並透過 `DecisionOptions` 調整呼叫。
目前提供三種實作：

- `OpenAiDecisionModel`：由 OpenAI Decisions API 支援，並由 OpenAI starter 在 `spring.ai.openai.decision` 下自動設定。
  請參閱 [OpenAI 決策模型](./api/decision/openai-decision.md)；
- `OllamaDecisionModel`：透過 `spring-ai-systemone` 的 `SystemOneClient` 由 Ollama `/v1/systemone` 端點支援，並由 Ollama starter 在 `spring.ai.ollama.decision` 下自動設定，預設模型為 `d1-omni:600m`，並使用 `spring.ai.ollama.init.decision` 在啟動時拉取決策模型。
  請參閱 [Ollama 決策模型](./api/decision/ollama-decision.md)；
- `SystemOneDecisionModel`：專為 `/v1/systemone` 端點設計，其協定的 `SystemOneClient` 位於 `spring-ai-systemone` 模組中，可與 TypeSafe、Laya、llmman、Ollama 和其他相容的推論服務搭配使用，由 `spring-ai-starter-model-systemone` starter 在 `spring.ai.systemone` 下自動設定。
  請參閱 [System One 決策模型](./api/decision/systemone-decision.md)。

決策模型的觀察操作名稱為 `decision`，而新的 `spring-ai-autoconfigure-model-decision-observation` 模組則新增了權杖使用量 (token usage) 指標。
請參閱[決策模型](./api/decision.md)。

### 訊息組件 (Message Parts) {#_message_parts}

#### 新增：`AssistantMessage` 與 `UserMessage` 上的有序 `MessagePart` 內容 {#_new_ordered_messagepart_content_on_assistantmessage_and_usermessage}

`AssistantMessage` 與 `UserMessage` 現在將其內容保存為有序的 `MessagePart` 項目清單 (`TextPart`、`ReasoningPart`、`ToolCallPart`、`ToolResultPart`、`MediaPart`、`UnknownPart`)，可透過 `getParts()` 取得。
`getText()`、`getMedia()`、`getToolCalls()` 以及新增的 `getReasoning()` 則是基於這些組件的檢視。
請參閱[訊息組件](./api/chatmodel.md#message-parts)。

##### 影響 {#_impact}

建構函式與既有的 builder 方法仍可正常運作，並按文字、工具呼叫、媒體的順序產生組件，因此無需修改程式碼。

- `getMedia()` 與 `getToolCalls()` 傳回不可修改的清單；請透過 builder 新增媒體與工具呼叫，而非修改傳回的清單。
- 兩種訊息類型的 `equals()` 和 `hashCode()` 都會比較各個組件，因此媒體現在也參與相等性比較；`Media` 針對 id、MIME 類型和資料獲得了數值相等性（名稱被排除在外，因為它預設為隨機值）。
- 包含組件但沒有文字組件的訊息具有空文字；只有在訊息沒有任何組件時，`getText()` 才會為 `null`。
- 在同時持有組件的 builder 上（例如由 `mutate()` 傳回的 builder），舊版 setter 會直接就地取代對應型別的組件，而不是追加它們：`content(…)` 取代文字組件，`toolCalls(…)` 取代工具呼叫組件，`media(…)` 取代媒體組件，而在 `ToolResponseMessage` 上，`responses(…)` 則取代工具結果組件。
  若要保留既有的文字組件並在組件結尾附加新組件，請改用 `part(TextPart.of(…))`。

##### 棄用 {#_deprecated}

以下內容在一個版本內仍支援寫入或接受，隨後將被移除：

- AbstractMessage 所有子類別的受保護 `textContent` 欄位予以保留，但應改透過 `getText()` 存取。
- `AssistantMessage` 與 `UserMessage` 的受保護 `media` 欄位，保留給讀取它的子類別。
- `ToolResponseMessage` 的受保護 `responses` 欄位，保留給讀取它的子類別。

#### 新增：組件的串流協定 {#_new_streaming_contract_for_parts}

串流資料塊 (Streamed chunks) 攜帶帶有索引的部分組件 (`StreamingParts`) 以及回應識別碼，而 `MessageAggregator` 會從中重建完整的組件。
只讀取 `getText()` 的原生 `ChatModel.stream()` 訂閱者看到的文字增量 (text deltas) 與先前完全一致。
推論增量 (Reasoning deltas) 現在將其文字攜帶在 `ReasoningPart` 中。

##### 影響 {#_impact_2}

串流資料塊的文字絕不會為 `null`，因此 `map(AssistantMessage::getText).collect(Collectors.joining())` 仍可正常運作。
其 API 支援串流工具呼叫引數的聊天模型（Anthropic、OpenAI Chat Completions 與 Responses、Bedrock Converse、DeepSeek）會將每個引數增量發出為包含部分 `ToolCallPart` 的資料塊，最後才如以往一樣送達完整的呼叫。
部分的 `ToolCallPart` 並非工具呼叫：`getToolCalls()` 與 `hasToolCalls()` 會跳過它，因此不會對其執行任何操作，而 `MessageAggregator` 也會跳過它，因此聊天記憶體絕不會將其持久化。
`ChatClient` 會傳遞這些資料塊，以便 UI 能夠顯示正在進行中的呼叫；`.stream().content()` 則不受影響，因為它們不包含文字。
請參閱[串流工具呼叫引數](./api/tools.md#streaming-tool-call-arguments)。

在 2.1.0-M1 與 2.1.0-RC1 中，`MessageAggregator` 會將部分 `ToolCallPart` 的引數附加至其呼叫中。
現在它會跳過它們，因此如果自訂聊天模型僅將工具呼叫串流為部分 `ToolCallPart`，則聚合後的訊息將不包含該工具呼叫。
此類聊天模型必須像內建聊天模型一樣，在與其增量相同的索引處發出完整的 `ToolCallPart`。

### Anthropic {#_anthropic}

#### 變更：Anthropic Java SDK 3.x {#_changed_anthropic_java_sdk_3_x}

Anthropic 模組現在使用 Java SDK `3.4.0` 與 API 版本 `2026-10-21`。
請從模型預設值與請求選項中移除 `temperature`、`topP` 與 `topK`，包括明確的預設值。
移除 `spring.ai.anthropic.chat.temperature`、`spring.ai.anthropic.chat.top-p` 與 `spring.ai.anthropic.chat.top-k`，包括其舊版的 `.options` 別名。
保留的 Java 方法和 Boot 屬性自 `2.1.0` 起已被棄用；舊版別名自 `2.0.0` 起維持棄用狀態。
模型預設值與請求選項中的取樣值將被捨棄，並記錄一條 `WARN` 訊息。

API 金鑰現在使用 `Authorization: Bearer` 代替 `X-Api-Key`。
請更新依賴先前標頭的代理伺服器、攔截器和標頭允許清單。
詳情請參閱 [Anthropic Java SDK 3.x 遷移指南](./api/chat/anthropic-migration.md#anthropic-sdk-3)。

#### 變更：思考過程作為單一 Generation 的 `ReasoningPart` 傳回 {#_changed_thinking_is_returned_as_reasoningparts_of_a_single_generation}

`AnthropicChatModel` 依區塊順序將回應的每個內容區塊對應至一個 `MessagePart`：思考 (thinking) 和編輯後的思考 (redacted thinking) 變為 `ReasoningPart`，其負載攜帶簽名或編輯後的區塊資料；而 Spring AI 尚未建模的區塊（伺服器端工具使用、伺服器端工具結果、容器上傳）則變為 `UnknownPart` 而非被捨棄。
助手訊息會按組件順序重新傳送 (replay) 給 Anthropic，因此帶有簽名的思考區塊會保留在其所說明的工具呼叫之前，伺服器端工具區塊則按送達時的 JSON 格式傳回；由其他提供者產生的推論和 `UnknownPart` 則不會被重新傳送。
請參閱[回應結構](./api/chat/anthropic-chat.md#_response_structure)。

##### 影響 {#_impact_3}

- 非串流回應具有單一 `Generation`；獨立的思考和編輯後的思考 generation 已不復存在。
  請從 `getResult().getOutput().getReasoning()` 讀取推論內容。
- 套件私有的 `AnthropicChatModel.AnthropicAssistantMessage` 已被移除，連同 `anthropicThinkingContents` 元資料項目一起移除。
  從舊版本寫入的聊天記憶體中還原的訊息在重新傳送時會遺失其思考區塊。
- 非串流回應上不再設定 `signature` 與 `data` 元資料金鑰。
- 編輯後的思考 `ReasoningPart` 沒有文字；其負載類型為 `AnthropicChatModel.PAYLOAD_REDACTED_THINKING`。

##### 棄用 {#_deprecated_2}

串流資料塊在一個版本內仍會攜帶 `thinking` (`AnthropicChatModel.THINKING_METADATA_KEY`)、`thinkingText` (`AnthropicChatModel.THINKING_TEXT_METADATA_KEY`)、`signature` 和 `data` 元資料金鑰；請改讀取資料塊的組件。

### Google GenAI {#_google_genai}

#### 變更：每個 Candidate 對應一個 `Generation`，並包含有序的訊息組件 {#_changed_one_generation_per_candidate_with_ordered_message_parts}

`GoogleGenAiChatModel` 現在為每個回應候選 (candidate) 傳回一個 `Generation`，其訊息依序包含 Gemini 組件：思考為 `ReasoningPart`、文字為 `TextPart`、函式呼叫為 `ToolCallPart`、內嵌資料為 `MediaPart`，而伺服器端工具呼叫與回應、可執行程式碼、程式碼執行結果以及檔案資料則為 `UnknownPart`。
每個思考簽名都是攜帶該簽名之組件的 `OpaquePayload`，並會在同一個組件上重新傳送。
請參閱[訊息組件](./api/chat/google-genai-chat.md#message-parts)。

##### 影響 {#_impact_4}

- 在啟用 `includeThoughts` 的情況下，思考不再是標記有 `isThought` 元資料金鑰的獨立 generation，函式呼叫候選也不再被拆分為思考、工具呼叫和回答 generation。
  `getResult()` 即為整個候選，因此 `ChatClient…content()` 會傳回回答而非第一個思考。
  請使用 `AssistantMessage.getReasoning()` 讀取思考內容。
- 在同一候選中先於函式呼叫出現的文字屬於訊息文字的一部分。
- 重新傳送訊息時，伺服器端工具組件、可執行程式碼和程式碼執行結果會傳送回 Gemini，而不會被捨棄。
- 串流資料塊攜帶回應識別碼與帶有索引的部分組件，如上述串流協定中所述。

##### 遷移 {#_migration}

替換遍歷 `getResults()` 並根據 `isThought` 元資料金鑰進行篩選的程式碼：

```java
// 修改前
List<String> thoughts = response.getResults().stream()
    .filter(g -> Boolean.TRUE.equals(g.getOutput().getMetadata().get("isThought")))
    .map(g -> g.getOutput().getText())
    .toList();

// 修改後
List<String> thoughts = response.getResult().getOutput().getReasoning().stream()
    .map(ReasoningPart::text)
    .toList();
```

##### 移除 {#_removed}

- 在 2.0.x 分支中新增的 `GoogleGenAiChatModel.THOUGHT_METADATA_KEY` 及其指定的 `isThought` 元資料金鑰已不復存在。
  仍攜帶該金鑰的助手訊息（例如從 2.0.x 寫入的聊天記憶體中還原的訊息）在重新傳送給 Gemini 時不再作為思考傳送：其文字會作為純文字傳送，Gemini 支援接受此格式。

##### 棄用 {#_deprecated_3}

- `thoughtSignatures` 訊息元資料清單仍會寫入，並用於為組件未攜帶簽名的訊息重新傳送簽名，但組件的負載才是信任來源 (source of truth)。

### OpenAI Chat Completions {#_openai_chat_completions}

#### 變更：`OpenAiChatModel` 從訊息組件建構其訊息 {#_changed_openaichatmodel_builds_its_messages_from_message_parts}

`OpenAiChatModel` 將 Chat Completions 回應的每個 choice 對應至有序的訊息組件：OpenAI 相容伺服器的 `reasoning_content`（或 `reasoning`）欄位變為 `ReasoningPart`，內容變為 `TextPart`，每個函式工具呼叫變為 `ToolCallPart`，音訊輸出變為 `MediaPart`。
伺服器在工具呼叫中傳回的額外欄位（例如 `extra_content` 中的 Gemini 思考簽名）即為該 `ToolCallPart` 的 `OpaquePayload`（提供者為 `OpenAiChatModel.CHAT_COMPLETIONS_PROVIDER`，類型為 `OpenAiChatModel.PAYLOAD_TOOL_CALL_ADDITIONAL_PROPERTIES`）。
助手訊息從其組件中重新傳送，使用者訊息組件則按其順序傳送，因此文字和媒體可以交錯排列。
請參閱[訊息組件](./api/chat/openai-chat.md#message-parts)。

##### 影響 {#_impact_5}

- 僅包含工具呼叫的 choice 不再持有空的 `TextPart`；`getText()` 仍傳回空字串。
- 沒有負載的推論組件會作為 `reasoning_content` 重新傳送，包括由其他聊天模型產生的組件，例如 `OpenAiResponsesChatModel` 為不包含加密內容的推論項目傳回的推論文字（例如來自 Responses 相容伺服器後方的 `gpt-oss`）。
  由其他提供者簽名的推論不會被重新傳送，攜帶推論之訊息中的任何推論也不會被重新傳送。
  對於拒絕 `reasoning_content` 的伺服器，請將 `replayReasoningContent` 設定為 `false`。
- 串流資料塊攜帶帶有索引的部分推論和文字組件，如上述串流協定中所述。
- 伺服器在一個回合的工具呼叫增量旁邊或之後串流傳輸的文字不再被截斷為其第一個片段。

##### 棄用 {#_deprecated_4}

以下訊息元資料金鑰在一個版本內仍會寫入，且當組件未攜帶該值時在重新傳送時讀取；請改為讀取組件內容。

- `reasoningContent`：請使用 `AssistantMessage.getReasoning()`。
  在串流資料塊上，它保存的是目前為止累積的推論內容，而非增量。
- `openai.tool_calls.additional_properties`：請使用 `ToolCallPart` 的負載。

#### 變更：保留 API 未定義的結束原因 (Finish Reason) {#_changed_a_finish_reason_that_the_api_does_not_define_is_kept}

OpenAI 相容的提供者可能會傳送 OpenAI API 未定義的結束原因，例如 `eos`。
`OpenAiChatModel` 先前會將其回報為 `null`。
`ChatGenerationMetadata.getFinishReason()` 現在會如實傳回傳送來的值。
API 定義的結束原因則一如既往透過其名稱回報，例如 `STOP`。

### DeepSeek {#_deepseek}

#### 變更：`DeepSeekChatModel` 從訊息組件建構其訊息 {#_changed_deepseekchatmodel_builds_its_messages_from_message_parts}

`DeepSeekChatModel` 將每個 choice 對應至有序的訊息組件：`reasoning_content` 變為 `ReasoningPart`，內容變為 `TextPart`，每個工具呼叫變為 `ToolCallPart`。
助手訊息從其組件中重新傳送，而聊天前綴補全旗標則是新的 `DeepSeekChatModel.PREFIX_METADATA_KEY` (`deepseek.prefix`) 元資料項目，因此一般的 `AssistantMessage` 可以同時攜帶兩者。
請參閱[訊息組件](./api/chat/deepseek-chat.md#message-parts)。

##### 影響 {#_impact_6}

- 僅包含工具呼叫的 choice 不再持有空的 `TextPart`；`getText()` 傳回空字串。
- 沒有任何內容的 choice 具有空文字，而不是 `null`。
- 串流回應現在保留推論內容：聚合後的訊息持有 `ReasoningPart`，並作為 `reasoning_content` 重新傳送，這是 DeepSeek 文件在思考模式下對於攜帶工具的請求中每個助手訊息的要求。
- 先前助手訊息的推論（包括串流訊息）在沒有工具的請求中也會作為 `reasoning_content` 傳送，此時 API 會忽略它。
- 與工具呼叫在同一串流資料塊中傳送的推論（DeepSeek 通常會在工具呼叫之前串流傳送）不再被截斷為其最後一個片段。
- 前綴旗標僅在提示的最後一條訊息上生效。

##### 棄用 {#_deprecated_5}

`DeepSeekAssistantMessage` 已被棄用並將被移除。
`DeepSeekChatModel` 仍會傳回它，因此既有的轉型仍可運作，其存取子是一般 `AssistantMessage` 狀態的檢視：

- `getReasoningContent()` 會連接 `ReasoningPart` 的文字，而 builder 的 `reasoningContent(…)` 則會取代它們；請改用 `AssistantMessage.getReasoning()`。
  `setReasoningContent(…)` 無法變更不可變的組件：它會覆寫 `getReasoningContent()` 傳回的內容以及重新傳送的內容，而 `copy()` 或 `mutate()` 則會將覆寫轉換為新訊息的推論組件。
- `getPrefix()`、`setPrefix(…)` 以及 builder 的 `prefix(…)` 用於讀寫 `DeepSeekChatModel.PREFIX_METADATA_KEY` 元資料項目；請改為直接設定該項目。

##### 移除 {#_removed_2}

自 2.0.0 起棄用的 `DeepSeekAssistantMessage.prefixAssistantMessage(…)` 工廠方法已被移除。

##### 遷移 {#_migration_2}

```java
// 修改前
String reasoning = ((DeepSeekAssistantMessage) response.getResult().getOutput()).getReasoningContent();
Message prefix = DeepSeekAssistantMessage.builder().content("```python\n").prefix(true).build();

// 修改後
List<ReasoningPart> reasoning = response.getResult().getOutput().getReasoning();
Message prefix = AssistantMessage.builder()
	.content("```python\n")
	.properties(Map.of(DeepSeekChatModel.PREFIX_METADATA_KEY, true))
	.build();
```

將前綴訊息的推論內容作為 `ReasoningPart` 新增，例如使用 `AssistantMessage.builder().part(ReasoningPart.of(…))`。

#### 變更：`DeepSeekChatModel` 透過 `DeepSeekApi.chatCompletionStreamRaw` 進行串流 {#_changed_deepseekchatmodel_streams_through_deepseekapi_chatcompletionstreamraw}

`DeepSeekChatModel` 透過新的 `DeepSeekApi.chatCompletionStreamRaw` 進行串流傳輸，該方法會按伺服器傳送的原樣傳回資料塊，以便串流傳輸工具呼叫引數增量。
`DeepSeekApi.chatCompletionStream` 仍會合併工具呼叫的資料塊，且不再被 `DeepSeekChatModel` 使用。

##### 影響 {#_impact_7}

覆寫了 `chatCompletionStream` 的 `DeepSeekApi` 子類別將不再被 `DeepSeekChatModel` 呼叫。
僅對 `chatCompletionStream` 進行虛設常式處理 (stub) 的測試 mock 在呼叫 `chatCompletionStreamRaw` 時會傳回 `null`，串流隨後將因 `NullPointerException` 而失敗。

##### 遷移 {#_migration_3}

請覆寫或 stub `chatCompletionStreamRaw`，而非 `chatCompletionStream`。

### OpenAI 服務連線 (Service Connections) {#_openai_service_connections}

#### 新增：`OpenAiConnectionDetails` {#_new_openaiconnectiondetails}

OpenAI 自動設定現在透過 Spring Boot `ConnectionDetails` bean（即 `OpenAiConnectionDetails`）來解析基底 URL 和 API 金鑰。
預設情況下，該 bean 由 `spring.ai.openai.base-url` 與 `spring.ai.openai.api-key` 屬性支援，因此既有的設定仍可正常運作。
宣告自訂的 `OpenAiConnectionDetails` bean 將取代這兩個屬性，而模型層級的覆寫（如 `spring.ai.openai.chat.base-url` 和 `spring.ai.openai.chat.api-key`）仍然具有較高優先權。
這是將 OpenAI 模型指向容器中執行的 OpenAI 相容伺服器的掛鉤點（例如透過 Testcontainers 或 Docker Compose）。
請參閱[連線詳細資訊](./api/chat/openai-chat.md#_connection_details)。

### Bedrock Converse {#_bedrock_converse}

#### 變更：回應為包含有序 `MessagePart` 的單一 Generation {#_changed_a_response_is_a_single_generation_of_ordered_messageparts}

`BedrockProxyChatModel` 依區塊順序將回應的每個內容區塊對應至一個 `MessagePart`：文字變為 `TextPart`，工具使用變為 `ToolCallPart`，帶簽名或編輯後的推論變為 `ReasoningPart`，其負載攜帶簽名或經過 Base64 編碼的編輯後內容。
助手訊息會按組件順序重新傳送至 Bedrock，`UserMessage` 的組件也會按順序傳送，因此文字和媒體可以交錯排列。
串流回應現在會攜帶先前捨棄的推論內容，因此具有擴展思考的串流工具迴圈也會重新傳送其推論。
請參閱[推論 (Reasoning)](./api/chat/bedrock-converse.md#_reasoning)。

##### 影響 {#_impact_8}

- 非串流回應具有單一 `Generation`。
  先前具有多個文字區塊或同時具有文字與工具使用的回應，會針對每個文字區塊產生一個 generation，並為工具呼叫產生另一個 generation；現在請從 `getResult().getOutput().getText()` 讀取合併後的文字，並從 `getResult().getOutput().getToolCalls()` 讀取工具呼叫。
- 套件私有的 `BedrockAssistantMessage` 與 `BedrockReasoningContent` 已被移除。
  請從 `getResult().getOutput().getReasoning()` 讀取推論內容。
- 未帶簽名傳回的推論（例如由 OpenAI gpt-oss 模型傳回），僅在其 `ReasoningPart` 攜帶設定為 `bedrock` 的 `provider` 屬性 (`MessagePart.PROVIDER_ATTRIBUTE`) 時才會被重新傳送；因此，如果在儲存或重建對話歷程記錄時未保留組件屬性，該推論將會遺失；由其他提供者產生的無簽名推論不會被重新傳送。
- 串流文字增量現在將其文字攜帶在帶有索引的部分 `TextPart` 中；每個資料塊上的 `getText()` 傳回與先前相同的增量。
- 串流現在會針對推論增量、推論簽名和編輯後的推論發出額外的資料塊。
  它們的 `getText()` 為空且不攜帶任何工具呼叫，因此計算資料塊數量或將每個資料塊視為回答文字的程式碼會看到它們。

#### `BedrockChatOptions.requestParameters` 放寬為 `Map<String, Object>` {#_bedrockchatoptions_requestparameters_widened_to_map}

`BedrockChatOptions.requestParameters`（及其對應的 Spring Boot 屬性 `BedrockConverseProxyChatProperties.requestParameters`）已從 `Map<String, String>` 放寬為 `Map<String, Object>`。
這允許巢狀 map 和清單作為值，這對於透過 Bedrock Converse 的 `additionalModelRequestFields` 傳遞結構化的提供者專屬欄位（例如 Anthropic 的 `output_config`）是必要的。

##### 影響 {#_impact_9}

對於持有指派至此 API 或從此 API 讀取的顯式類型 `Map<String, String>` 變數的呼叫者而言，這是一項原始碼層級的破壞性變更 (breaking change)。
內嵌 map 常值以及已使用 `Map<String, Object>`（或 `var`）的呼叫者不受影響。

##### 遷移 {#_migration_4}

將所有顯式類型的 `Map<String, String>` 變數變更為 `Map<String, Object>`：

```java
// 修改前
Map<String, String> params = Map.of("anthropic_version", "bedrock-2023-05-31");
BedrockChatOptions options = BedrockChatOptions.builder()
    .requestParameters(params)
    .build();

// 修改後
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
Map 的鍵採用字面值綁定 — 請使用精確的提供者欄位名稱（例如 `output_config`，而非 `output-config`）。
:::

### Mistral AI {#_mistral_ai}

#### 變更：`MistralAiChatModel` 從訊息組件建構其訊息 {#_changed_mistralaichatmodel_builds_its_messages_from_message_parts}

`MistralAiChatModel` 依資料塊順序將回應的每個內容資料塊對應至一個 `MessagePart`：思考變為 `ReasoningPart`，文字變為 `TextPart`，引文參考或圖片資料塊變為 `UnknownPart`；隨後是作為 `ToolCallPart` 的工具呼叫。
攜帶 Mistral 推論或其他 Mistral 資料塊的助手訊息會按組件順序作為內容資料塊重新傳送，因此推論模型可如 Mistral 建議的那樣重新取得其思考內容。
包含媒體的 `UserMessage` 組件會按其順序傳送，因此文字和圖片可以交錯排列。
請參閱[推論內容](./api/chat/mistralai-chat.md#_reasoning_content)。

##### 影響 {#_impact_10}

- `getText()` 會在沒有分隔符號的情況下連接回應的文字區塊；先前它使用平台換行符號連接它們，這會在引文周圍將文字分開。
- 串流資料塊現在一律在 `ChatResponseMetadata` 中攜帶回應識別碼和模型；沒有使用量的資料塊回報空的使用量。
- 僅當其 `ReasoningPart` 攜帶設定為 `mistral_ai` 的 `provider` 屬性 (`MessagePart.PROVIDER_ATTRIBUTE`) 時，才會重新傳送推論，因此在儲存或重建對話歷程記錄時若未保留組件屬性，推論將會遺失。
- 沒有推論組件的助手訊息（例如由舊版本建構的訊息），其位於 `thinking_content` 元資料金鑰下的思考內容會作為思考資料塊重新傳送；舊版本從不重新傳送思考內容。
- 包含媒體的 `UserMessage` 在沒有文字時不再傳送空的文字資料塊。
- `MistralAiApi.ChatCompletionMessage.ThinkChunk` 增加了 `signature` 組件；使用記錄模式 (record patterns) 對其進行解構的程式碼必須新增該組件。

##### 棄用 {#_deprecated_6}

- `MistralAiChatModel.THINKING_CONTENT_METADATA`：請從 `getResult().getOutput().getReasoning()` 讀取推論內容。
  該元資料項目仍會寫入，但在重新傳送時僅從沒有推論組件的助手訊息中讀取。

### PgVector 向量存儲庫 (PgVector Store) {#_pgvector_store}

#### `distance` 在 `PgVectorStore` 中是保留的元資料金鑰 {#_distance_is_a_reserved_metadata_key_in_pgvectorstore}

`PgVectorStore` 會將計算出的相似度距離寫入每個傳回文件的元資料中，鍵名為 `distance`（透過 `DocumentMetadata.DISTANCE`）。
先前，如果儲存的文件在其自身的元資料中已包含 `distance` 鍵，則該鍵會被計算出的值靜默覆寫。
現已修復此問題：儲存的值現在予以保留，並在偵測到衝突時記錄一條警告。

##### 影響 {#_impact_11}

如果您的文件儲存名為 `distance` 的欄位用於特定領域資料（例如地理距離），該值現在會在相似度搜尋後保留下來。
針對每個受影響的文件會發出一條 `WARN` 層級的記錄項目：

```text
Skipping computed similarity distance for document <id> because its metadata already contains a 'distance' key
```

無論是否寫入元資料金鑰，計算出的相似度分數仍可透過 `Document.getScore()` 取得。

##### 遷移 {#_migration_5}

如果您依賴從 `document.getMetadata().get("distance")` 讀取計算出的相似度距離，請改用 `document.getScore()`，該方法一律會填入值並傳回 `1.0 - distance`（值越高表示越相似）。
如果您的文件使用 `distance` 儲存特定領域資料，請考慮重新命名該欄位以避免衝突和警告。

### Chat Client {#_chat_client}

#### 新增：結束原因類別 (Finish Reason Categories) {#_new_finish_reason_categories}

`ChatGenerationMetadata.getFinishReasonCategory()` 將提供者的結束原因對應至 `FinishReasonCategory` (`COMPLETED`、`TRUNCATED`、`TOOL_CALL`、`FILTERED`、`OTHER`、`UNSPECIFIED`)，而 `ChatResponse.hasFinishReasonCategory(…)` 檢查回應的所有 generation。
`getFinishReason()` 仍傳回提供者使用的名稱。
Spring AI 的聊天模型會對其自身的結束原因進行分類。
自訂 `ChatModel` 可透過 `ChatGenerationMetadata.builder().finishReasonCategory(…)` 達成相同目的。
若未提供，該類別將從原始結束原因衍生而來。
請參閱[結束原因類別](./api/chatclient.md#finish-reason-categories)。

#### 變更：`entity(…)` 對於無法轉換的已篩選回應拋出 `ContentFilteredException` {#_changed_entity_throws_a_contentfilteredexception_for_a_filtered_response_it_cannot_convert}

當 `entity(…)` 進行轉換的 generation 以 `FILTERED` 類別結束時（例如 `content_filter`、`refusal`、`guardrail_intervened` 或 `SAFETY`），且其文字為空或無法轉換時，`entity(…)` 會拋出 `ContentFilteredException`。
在相同情況下，`responseEntity(…)` 傳回包含 `null` entity 的回應。

##### 影響 {#_impact_12}

- 能夠成功轉換的已篩選回應將如以往一樣傳回。
- 先前，`entity(…)` 會因轉換器的剖析錯誤而失敗，或在回應沒有文字時傳回 `null`。
  對於已篩選的回應，擷取剖析錯誤或處理 `null` 的程式碼現在會收到 `ContentFilteredException`。
  剖析錯誤為其原因 (cause)。
- 先前，`responseEntity(…)` 會因剖析錯誤而失敗。
  現在它傳回一個 `null` entity。
- `content()`、`chatResponse()` 和串流傳輸保持不變。

##### 遷移 {#_migration_6}

在需要處理已篩選回應的地方擷取 `ContentFilteredException`。
它攜帶結束原因、提供者傳回的文字以及回應。

#### 變更：`StructuredOutputValidationAdvisor` 不再重複發送已篩選的回應 {#_changed_structuredoutputvalidationadvisor_does_not_repeat_a_filtered_response}

當回應未通過驗證且以 `FILTERED` 類別結束時，advisor 會直接傳回該回應，而不會再次請求模型。
先前，它會攜帶驗證錯誤重複請求最多 `maxRepeatAttempts` 次，且每次嘗試都以相同方式被終止。

### 聊天記憶體 (Chat Memory) {#_chat_memory}

#### 棄用：`ChatMemory` 被棄用，改用工作階段記憶體 (Session Memory) {#_deprecated_chatmemory_in_favor_of_session_memory}

`ChatMemory` API (`ChatMemory`、`MessageWindowChatMemory`、`ChatMemoryRepository`、`InMemoryChatMemoryRepository`)、`MessageChatMemoryAdvisor`、JDBC、Cassandra、Neo4j、MongoDB 和 Redis 聊天記憶體儲存庫及其自動設定已被棄用，將在 3.0.0 中移除。
[工作階段記憶體](./api/session.md)取代了它們；[遷移至工作階段記憶體](./api/chat-memory.md#chat-memory-migration)說明了兩者之間的對應關係。
針對 Cassandra、Neo4j、MongoDB 和 Redis 的工作階段存儲庫，以及針對 HSQLDB、Oracle、SQL Server 和 SQLite 的工作階段方言，計劃在 3.0.0 移除已棄用模組之前推出。

##### 影響 {#_impact_13}

執行階段沒有任何改變：已棄用的型別在 3.0.0 之前仍可正常運作。

- 對話金鑰移至 `MemoryAdvisor.CONVERSATION_ID`，其值與 `ChatMemory.CONVERSATION_ID` 相同，因此請求會同時送達聊天記憶體和工作階段 advisor。
- `getConversationId(context)` 從 `BaseChatMemoryAdvisor` 向上移至 `MemoryAdvisor`；`BaseChatMemoryAdvisor` 繼承了它，因此其實作無需變更。
- `VectorStoreChatMemoryAdvisor` 未被棄用。

### Advisors {#_advisors}

#### 變更：護欄拒絕 (Guardrail Refusals) 已被標記 {#_changed_guardrail_refusals_are_marked}

`SafeGuardAdvisor` 的失敗回應現在被標記為護欄的拒絕，其結束原因為 `GuardrailRefusal.FINISH_REASON` (`guardrailRefusal`)。
`GuardrailRefusal.isRefusal(chatResponse)` 可區分此類回覆與模型的正常回答，而 `GuardrailRefusal.generation(text)` 可以在您自己的護欄 advisor 中建構一個拒絕回應。
請參閱 [Advisors](./api/advisors.md)。

##### 影響 {#_impact_14}

失敗回應的文字以及 `content()`、`chatResponse()` 和 `stream()` 的結果與先前相同。

- `ChatClient.entity(…)` 在先前將失敗回應傳遞給輸出轉換器的地方，現在會拋出 `GuardrailRefusalException`（其中攜帶拒絕資訊）。
  它是一個 `ContentFilteredException`。
  使用預設的 JSON 轉換器時該轉換會失敗，因此例外的型別發生了改變。
  使用接受純文字的轉換器（例如 `ListOutputConverter`）時，該呼叫先前會傳回轉換後的失敗回應，現在則會拋出例外。
- `ChatClient.responseEntity(…)` 傳回回應，並以 `null` entity 取代轉換結果。
- `StructuredOutputValidationAdvisor` 如實傳回拒絕回應，而不對其進行驗證或再次請求模型。
- `SemanticCacheAdvisor` 不快取拒絕回應。
- 失敗回應先前沒有結束原因。
  在串流中，基於 `BaseAdvisor` 建構的 advisor 會在具有結束原因的回應上執行其 `after` 步驟，因此鏈中位於 `SafeGuardAdvisor` 之前的 advisor 現在會在拒絕回應上執行該步驟，就像它們在一般呼叫中已經做的那樣。

##### 遷移 {#_migration_7}

當呼叫鏈中包含 `SafeGuardAdvisor` 時，在 `entity(…)` 周圍擷取 `GuardrailRefusalException`，並透過 `getRefusal()` 讀取拒絕資訊。
使用 `responseEntity(…)` 可在不拋出例外的情況下取得拒絕資訊。

### 現代 MCP 伺服器 (Modern MCP Server) {#_modern_mcp_server}

#### 變更：補全 (Completions) 歸屬於其提示或範本 {#upgrading-modern-mcp-completions}

在 Spring AI 2.1.0-RC2 中，現代 MCP 伺服器 (`spring.ai.mcp.server.protocol=MODERN`) 從獨立的 `List<SyncCompletionRegistration>` bean 和 `McpSyncCompletionRepository` 提供補全。
這兩者現已移除：補全現在歸屬於其提示 (prompt) 或資源範本 (resource template)。
請參閱[補全](./api/mcp/mcp-modern-server-boot-starter-docs.md#_completions)。

##### 遷移 {#_migration_8}

- 將程式化補全移至其提示或範本上的 `withCompletionHandler`。
- `SyncResourceTemplateRegistration` 現在持有 SDK 的 `McpSyncResourceTemplate`。
  其 `of(…)` 工廠方法保持不變，但存取子為 `template()`，其 `definition()` 為先前 `resourceTemplate()` 傳回的 `ResourceTemplate`，且標準建構函數接受 SDK 範本。

## 升級至 2.0.3 {#upgrading-to-2-0-3}

### 具備快取的提示權杖使用量 (Prompt Token Usage with Caching) {#_prompt_token_usage_with_caching}

Anthropic 和 Bedrock Converse 現在在同步和串流回應中，均將快取讀取和快取寫入權杖納入 `Usage.getPromptTokens()` 以及 `gen_ai.usage.input_tokens` 觀察屬性中。
先前，這些值僅計算未快取的輸入權杖。
Anthropic 的 `Usage.getTotalTokens()` 也包含了快取的輸入權杖；Bedrock 提供者回報的總量則已經包含它們。
獨立的快取讀取和快取寫入使用量欄位仍然可用。
如果您的應用程式先前手動將快取權杖新增至提示權杖計數以補償先前的行為，請移除該項調整以避免重複計算。

### TikaDocumentReader 文字擷取限制 {#_tikadocumentreader_text_extraction_limit}

`TikaDocumentReader` 現在從文件中最多擷取 `TikaDocumentReader.DEFAULT_MAX_CHARACTERS` (10,000,000) 個字元。
先前，整個文件都會被擷取至記憶體中，因此讀取所消耗的記憶體僅受限於文件的大小。

#### 影響 {#_impact_15}

讀取文字超過 10,000,000 字元的文件現在會拋出 `IllegalStateException`，而不是傳回 `Document`。
這大約相當於幾千頁的文字，因此一般文件不受影響。

接受 `ContentHandler` 的建構函式不受影響，因為 handler 仍控制其自身的寫入限制。

#### 遷移 {#_migration_9}

傳入明確的限制值以讀取較大的文件，或傳入 `-1` 以還原先前的行為。
由於擷取的文字保存在記憶體中，因此僅對來自受信任來源的文件停用限制才是安全的。

```java
// 修改前
new TikaDocumentReader(resource, ExtractedTextFormatter.defaults());

// 修改後，讀取最多 50,000,000 字元的文件
new TikaDocumentReader(resource, 50_000_000, ExtractedTextFormatter.defaults());

// 修改後，不設定任何限制
new TikaDocumentReader(resource, -1, ExtractedTextFormatter.defaults());
```

### Typesense 向量存儲庫篩選值跳脫強化 {#_typesense_vector_store_filter_value_escaping_hardened}

`TypesenseFilterExpressionConverter` 不再將篩選值序列化為 JSON。
`filter_by` 語法並非 JSON：僅使用反引號分隔字串常值，而雙引號則作為值的一部分進行比對，而非作為分隔符號。
現在值會作為反引號常值發出，包含反引號的值會被拒絕，而 `java.util.Date` 值則作為 epoch 毫秒發出。

#### 影響 {#_impact_16}

- 字串值篩選條件產生的 `filter_by` 字串變更了格式，使用反引號取代雙引號來分隔值：

```
# 修改前
metadata.country: "BG"

# 修改後
metadata.country: `BG`
```

對於不包含反引號、雙引號、圓括號、方括號、逗號、`&&` 或 `||` 的值，Typesense 對這兩種形式的評估完全相同，因此大多數應用程式在傳輸格式之外不會看到任何行為變化。
在此變更之前，包含上述任何字元的值都會被錯誤比對。
* 包含反引號字元的篩選值現在在轉換時會被拒絕並拋出 `IllegalArgumentException`。
Typesense 的 `filter_by` 剖析器沒有針對內嵌反引號的轉義機制，因此這類值無法安全表示，在此變更之前本就不可靠。
* 既不是 `Number`、`Boolean` 也不是 `Date` 的值會使用 `String#valueOf` 進行轉換，並作為反引號常值發出。
先前這類值會被 JSON 序列化，從而使用雙引號將其括起。
例如，列舉篩選值現在會產生 `` `metadata.day: `MONDAY `` `` ` 而非 `metadata.day: "MONDAY" ``。
* `java.util.Date` 篩選值現在作為 epoch 毫秒發出，符合 Typesense 用戶端儲存它們時使用的表示法：

```
# 修改前
metadata.activationDate: "1970-01-01T00:00:02.000Z"

# 修改後
metadata.activationDate: 2000
```

在此變更之前，日期篩選條件無法比對任何文件，因為儲存的值是數字，而篩選條件則是與加引號的字串進行比較。

#### 遷移 {#_migration_10}

除非您的應用程式存在以下情況，否則無需變更程式碼：

- 斷言 `TypesenseFilterExpressionConverter#convertExpression()` 產生的精確字串（例如在測試中）。
  請將預期更新為反引號分隔的格式。
- 將包含反引號字元的元資料值傳入 Typesense 支援的向量存儲庫的 `SearchRequest.filterExpression()`。
  請移除或取代反引號，因為此類值已不再被接受。
- 解決了先前損壞的日期篩選問題（例如傳入 epoch 毫秒作為數字而非 `Date`）。
  此類篩選條件仍可運作，且現在可以直接傳遞 `Date` 值。

## 升級至 2.0.2 {#upgrading-to-2-0-2}

### 文字轉語音與轉錄模型的觀察 (Observations) {#_observations_for_text_to_speech_and_transcription_models}

當 `ObservationRegistry` 可用時，OpenAI 文字轉語音與轉錄模型、ElevenLabs 文字轉語音模型以及 Stability AI 影像模型現在會回報觀察指標（`gen_ai.client.operation`，其中 `gen_ai.operation.name` 設定為 `text_to_speech`、`transcription` 或 `image`）。
配置了 registry 的應用程式將會看到這些呼叫產生的新計量序列和 span。
內容記錄處理常式預設為關閉；請參閱[可觀測性](./observability/index.md)。

### Neo4j 聊天記憶體存儲庫 {#_neo4j_chat_memory_repository}

#### 過時的索引被正確的屬性索引取代 {#_stale_indexes_replaced_with_correct_property_indexes}

由 `Neo4jChatMemoryRepositoryConfig` 建立的索引先前參照了錯誤的節點屬性，
因此一律為空，導致每次對話查詢都會退回至全標籤掃描。

##### 影響 {#_impact_17}

既有的部署中存在兩個過時的索引，它們索引了沒有節點攜帶的屬性：

- `Session.conversationId` 上的 `session_conversation_id_index`（儲存庫查詢的是 `Session.id`）
- `Message.index` 上的 `message_index_index`（儲存庫依 `Message.idx` 排序）

啟動時會建立兩個具有正確屬性的新索引：

- `Session.id` 上的 `session_id_index`
- `Message.idx` 上的 `message_idx_index`

##### 遷移 {#_migration_11}

過時的索引無害但浪費空間。
升級後請手動將其移除：

```cypher
DROP INDEX session_conversation_id_index IF EXISTS;
DROP INDEX message_index_index IF EXISTS;
```

### `SemanticCacheAdvisor` 的強制性範圍解析器 (Scope Resolver) {#_mandatory_scope_resolver_for_semanticcacheadvisor}

`SemanticCacheAdvisor` 現在需要一個傳回每個請求範圍（例如租戶或使用者識別碼）的 `SemanticCacheScopeResolver`。
快取的回應僅在解析為相同範圍的請求之間共用，因此為某位使用者產生的回應不再傳回給詢問類似問題的另一位使用者。
請參閱[快取範圍](./api/vectordbs/redis.md#semantic-cache-scope)。

#### 影響 {#_impact_18}

- `SemanticCacheAdvisor` 建構函式接受 `SemanticCacheScopeResolver` 作為第二個引數，若未設定 `scopeResolver`，`SemanticCacheAdvisor.Builder.build()` 將會失敗。
- 當解析器傳回 `null` 或空白字串時，請求會繞過快取：不會從中讀取任何內容，也不會寫入任何內容。
- 自動設定僅在應用程式定義了 `SemanticCacheScopeResolver` bean 時才會註冊 `SemanticCacheAdvisor` bean。
- 範圍取代了系統提示作為隔離邊界：具有不同系統提示的請求會在一個範圍內共用快取的回應，除非解析器將系統提示包含在範圍內。
- 自訂 `SemanticCache` 實作必須實作上下文雜湊方法，請參閱 [`SemanticCache` 介面變更](#semantic-cache-interface-changes)。
- `SemanticCacheAdvisor` 透過 `SemanticCacheAdvisor.Builder.ttl(Duration)` 或自動設定 advisor 的 `spring.ai.vectorstore.redis.semantic-cache.ttl` 屬性接受快取回應的選用存留時間 (time-to-live)。
  若未設定，快取的回應如先前一樣永不過期。
- 每個快取項目儲存的上下文雜湊現在是範圍的雜湊，因此舊版本快取的項目將不再被傳回；可透過 `SemanticCache.clear()` 將其移除，或者如果它們儲存時帶有 TTL，則等待其過期。

#### 遷移 {#_migration_12}

提供一個從受信任來源衍生範圍的範圍解析器，例如應用程式從經過驗證的 principal 設定的 advisor 參數：

```java
SemanticCacheAdvisor cacheAdvisor = SemanticCacheAdvisor.builder()
    .cache(semanticCache)
    .scopeResolver(request -> (String) request.context().get("tenantId"))
    .build();

chatClient.prompt()
    .user(question)
    .advisors(a -> a.param("tenantId", tenantId))
    .call();
```

依賴自動設定時，將解析器宣告為 bean：

```java
@Bean
SemanticCacheScopeResolver semanticCacheScopeResolver() {
    return request -> (String) request.context().get("tenantId");
}
```

若要保留先前由所有使用者共用並透過系統提示進行隔離的單一快取行為，請將系統提示包含在常數範圍內，例如 `request -> "shared|" + request.prompt().getSystemMessage().getText()`。

### `SemanticCache` 介面變更 {#semantic-cache-interface-changes}

`SemanticCacheAdvisor` 透過將範圍的雜湊作為上下文雜湊傳遞給 `SemanticCache` 來隔離快取的回應。
`SemanticCache` 的上下文雜湊方法先前是忽略上下文雜湊的預設方法，因此未覆寫它們的自訂實作會在所有範圍之間共用快取的回應。

#### 影響 {#_impact_19}

- `set(String query, ChatResponse response, @Nullable String contextHash)` 與 `get(String query, @Nullable String contextHash)` 現在為抽象方法。
- 新增的抽象方法 `set(String query, ChatResponse response, @Nullable String contextHash, Duration ttl)` 用於儲存在給定存留時間後過期的快取回應。
  當設定了 TTL 時，它會被 `SemanticCacheAdvisor` 使用。
- 自訂 `SemanticCache` 實作在實作這些方法之前將無法編譯。
  `DefaultSemanticCache` 實作了這些方法；其 TTL 變體要求底層向量存儲庫必須是 `RedisVectorStore`，否則會拋出 `UnsupportedOperationException`。

#### 遷移 {#_migration_13}

在自訂 `SemanticCache` 實作中實作這三個方法。
將上下文雜湊與每個項目一起儲存，並僅傳回以相同上下文雜湊儲存的項目：

```java
@Override
public void set(String query, ChatResponse response, @Nullable String contextHash) {
    // 將項目與上下文雜湊一起儲存
}

@Override
public void set(String query, ChatResponse response, @Nullable String contextHash, Duration ttl) {
    // 將項目與上下文雜湊一起儲存，並在 TTL 後過期
}

@Override
public Optional<ChatResponse> get(String query, @Nullable String contextHash) {
    // 僅比對以相同上下文雜湊儲存的項目
}
```

請勿委派給 `set(String, ChatResponse)` 或 `get(String)` 同時忽略上下文雜湊，因為這會在各個範圍之間共用快取回應。

## 升級至 2.0.1 {#upgrading-to-2-0-1}

### Redis 聊天記憶體存儲庫自動設定模組更名 {#_redis_chat_memory_repository_auto_configuration_module_renaming}

Redis 聊天記憶體自動設定模組更名為 `spring-ai-autoconfigure-model-chat-memory-repository-redis`。

#### 影響 {#_impact_20}

Redis 聊天記憶體自動設定模組的構件 ID 和設定屬性已變更：

- **構件：** `spring-ai-autoconfigure-model-chat-memory-redis` → `spring-ai-autoconfigure-model-chat-memory-repository-redis`
- **設定屬性：** `spring.ai.chat.memory.redis.**` → `spring.ai.chat.memory.repository.redis.**`

#### 遷移 {#_migration_14}

- 更新您的 Maven/Gradle 相依性以使用新的構件 ID：

```xml
<!-- 修改前 -->
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-model-chat-memory-redis</artifactId>
</dependency>

<!-- 修改後 -->
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-model-chat-memory-repository-redis</artifactId>
</dependency>
```

- 更新您的設定屬性以使用新的前綴：

```properties
# 修改前
spring.ai.chat.memory.redis.*=xxx

# 修改後
spring.ai.chat.memory.repository.redis.*=xxx
```

#### 平滑過渡 {#_smooth_transition}

新模組提供了從已棄用模組平滑過渡的途徑：

- 已棄用的 `spring-ai-autoconfigure-model-chat-memory-redis` 模組仍然存在，並透過傳遞相依性依賴於新模組，因此現有相依性無需更改即可繼續運作。
- 已棄用的 `RedisChatMemoryProperties` (`spring.ai.chat.memory.redis`) 將每個屬性委派給目前的 `RedisChatMemoryRepositoryProperties` (`spring.ai.chat.memory.repository.redis`)，這與本頁後文提到的 `.options` 棄用所使用的委派機制相同，因此現有屬性設定仍可繼續運作。

::: info
已棄用的模組和舊版設定前綴都將在未來的版本中移除。
:::

### Mistral AI 審查類別重構 {#_mistral_ai_moderation_categories_restructured}

Mistral AI 審查模型已從 `mistral-moderation-2411`（2026 年 6 月 30 日除役）遷移至 `mistral-moderation-2603`。
作為此遷移的一部分，單一的 `dangerousAndCriminalContent` 類別已拆分為兩個獨立類別：`dangerous` 和 `criminal`。
此外還新增了 `jailbreaking` 類別。

#### 影響 {#_impact_21}

`Categories` 和 `CategoryScores` 上的以下方法已被棄用，並將在未來版本中移除：

- `Categories.isDangerousAndCriminalContent()`
- `Categories.Builder.dangerousAndCriminalContent(boolean)`
- `CategoryScores.getDangerousAndCriminalContent()`
- `CategoryScores.Builder.dangerousAndCriminalContent(double)`

#### 遷移 {#_migration_15}

將已棄用的 `dangerousAndCriminalContent` 方法取代為新的 `criminal` 和 `dangerous` 等效項：

```java
// 修改前
boolean flagged = categories.isDangerousAndCriminalContent();
double score = categoryScores.getDangerousAndCriminalContent();

Categories categories = Categories.builder()
    .dangerousAndCriminalContent(true)
    .build();

// 修改後
boolean flagged = categories.isCriminal() || categories.isDangerous();
double score = categoryScores.getCriminal() + categoryScores.getDangerous();

Categories categories = Categories.builder()
    .criminal(true)
    .dangerous(true)
    .build();
```

您也可以檢查新的 `jailbreaking` 類別，它先前沒有對應的等效項：

```java
boolean jailbreakAttempt = categories.isJailbreaking();
double jailbreakScore = categoryScores.getJailbreaking();
```

### Mistral AI 聊天模型列舉更新 {#_mistral_ai_chat_model_enumeration_updated}

`MistralAiApi.ChatModel` 已更新以追蹤 Mistral AI 的[最新模型陣容](https://docs.mistral.ai/models/overview#legacy-models)。若干常數指向了 Mistral AI 現已除役的模型。

#### 影響 {#_impact_22}

- `ChatModel.MAGISTRAL_MEDIUM`、`ChatModel.MAGISTRAL_SMALL`、`ChatModel.DEVSTRAL` 和 `ChatModel.OPEN_MISTRAL_NEMO` 已被移除。它們指向的模型（`magistral-medium-latest`、`magistral-small-latest`、`devstral-latest`、`open-mistral-nemo`）均已超過除役日期，因此參照這些常數的程式碼將無法通過編譯。
- `ChatModel.MISTRAL_SMALL` 現在指向 `mistral-small-2603`（先前為 `mistral-small-latest`）。
- `ChatModel.MISTRAL_MEDIUM` 現在指向 `mistral-medium-3-5`（先前為 `mistral-medium-latest`）。
- `ChatModel.MISTRAL_LARGE` 現在也指向 `mistral-medium-3-5`。Mistral Large 已除役，Mistral AI 建議使用 Mistral Medium 3.5 作為其替代品；`MISTRAL_LARGE` 僅保留作為向後相容的別名。

#### 遷移 {#_migration_16}

將任何對已移除常數的參照替換為受支援的模型：

```java
// 修改前
String model = MistralAiApi.ChatModel.MAGISTRAL_MEDIUM.getValue();

// 修改後
String model = MistralAiApi.ChatModel.MISTRAL_MEDIUM.getValue();
```

如果您依賴 Magistral 的推論（「思考」）輸出，請改用 `MistralAiApi.ChatCompletionRequest.ReasoningEffort` 搭配 `MISTRAL_SMALL` 或 `MISTRAL_MEDIUM`。

### MCP 工具例外處理 {#_mcp_tool_exception_handling}

#### 變更：`@McpTool` 例外處理現在與 `@Tool` 一致 {#_changed_mcptool_exception_handling_now_mirrors_tool}

以 `@McpTool` 註解的伺服器端方法的例外處理協定已與 `@Tool` 保持一致。
先前，`@McpTool` 方法拋出的所有例外 — 包括宣告的受檢例外、`Error` 子類別和協定層級的 `McpError` — 都會被攔截並靜默轉換為傳遞給模型的錯誤 `CallToolResult`。
自 2.0.1 起，例外分派遵循與 `@Tool` 相同的型別規則：

| 例外型別 | 行為 |
| --- | --- |
| `RuntimeException`（非 `McpError`） | 轉換為錯誤 `CallToolResult` 並傳遞給模型 |
| 宣告的受檢例外 | 向上冒泡為 `UndeclaredThrowableException` — 硬性失敗，絕不傳達給模型 |
| `Error` 子類別 | 原樣向上冒泡 — 硬性失敗 |
| `McpError` | 原樣向上冒泡 — 硬性失敗（協定層級訊號，例如 URL 引導） |

##### 影響 {#_impact_23}

有意拋出受檢例外或 `Error` 來發出問題訊號、並期望將例外作為錯誤訊息傳達給模型的 `@McpTool` 方法，現在會直接傳播該例外。

##### 遷移 {#_migration_17}

如果您的 `@McpTool` 方法拋出受檢例外或 `Error`，且您希望模型看到錯誤訊息，請在拋出前於方法主體內將其轉換為 `RuntimeException`（或其子類別）：

```java
// 修改前 — 受檢例外被靜默轉換為錯誤結果
@McpTool(description = "查詢訂單")
public String lookupOrder(String orderId) throws NotFoundException {
    throw new NotFoundException("找不到訂單：" + orderId);
}

// 修改後 — 包裝在 RuntimeException 中以將錯誤傳達給模型，
//         或移除受檢例外宣告並讓其向上傳播
@McpTool(description = "查詢訂單")
public String lookupOrder(String orderId) {
    throw new RuntimeException("找不到訂單：" + orderId); // 作為錯誤結果送達模型
}
```

如果您希望受檢例外成為硬性失敗，則無需任何變更 — 它預設已經會作為 `UndeclaredThrowableException` 向上冒泡。

#### 棄用：`toolCallExceptionClass` 建構函式參數 {#_deprecated_toolcallexceptionclass_constructor_parameter}

以下類別上的 `toolCallExceptionClass` 參數已被棄用，並將在 2.1.0 中移除。
它在執行階段會被忽略 — 例外分派現在基於型別而非特定類別。

- `SyncMcpToolMethodCallback(ReturnMode, Method, Object, Class<? extends Throwable>)`
- `AsyncMcpToolMethodCallback(ReturnMode, Method, Object, Class<? extends Throwable>)`
- `SyncStatelessMcpToolMethodCallback(ReturnMode, Method, Object, Class<? extends Throwable>)`
- `AsyncStatelessMcpToolMethodCallback(ReturnMode, Method, Object, Class<? extends Throwable>)`
- `AbstractMcpToolProvider.doGetToolCallException()`

##### 遷移 {#_migration_18}

請使用三引數建構函式。
`toolCallExceptionClass` 引數雖然仍可接受，但已不再具有任何作用：

```java
// 修改前
new SyncMcpToolMethodCallback(ReturnMode.TEXT, method, provider, Exception.class);

// 修改後
new SyncMcpToolMethodCallback(ReturnMode.TEXT, method, provider);
```

### 工具呼叫 (Tool Calling) {#_tool_calling}

#### 新增：工具呼叫限制 {#_new_tool_call_limits}

`DefaultToolCallingManager` 現在限制每個回合的工具呼叫次數 — 每個工具上限為 `DefaultToolCallingManager.DEFAULT_MAX_CALLS_PER_TOOL` (40) 次，總體上限為 `DEFAULT_MAX_TOTAL_TOOL_CALLS` (150) 次 — 而先前完全沒有任何限制。

大多數應用程式不會注意到這一點，因為這些預設值相當寬鬆。如果有合法的繁重工作負載超過了這些限制，可透過 `ToolCallingManager.builder().maxCallsPerTool(…)` / `.unlimitedCallsPerTool()`（或 `spring.ai.tools.limits.*` 屬性）調高或停用該限制。請參閱[工具呼叫限制](./api/tools.md#tool-call-limits)。

#### 變更：`ToolCallingAdvisor` 使用量現在在整個迴圈中累計 {#_changed_toolcallingadvisor_usage_now_accumulated_across_the_loop}

`ToolCallingAdvisor` 現在會將工具呼叫迴圈中每個內部模型呼叫的權杖使用量進行組合，而不是僅在最終的 `ChatClientResponse` 上公開最後一次呼叫的 `Usage`。在工具呼叫互動後斷言精確 `Usage`/權杖計數的程式碼或測試將觀察到更高的累計值。無需任何 API 變更。

### OpenAI {#_openai}

#### 變更：工具呼叫 Strict 模式現在預設為 `false` {#_changed_tool_calling_strict_mode_now_defaults_to_false}

`OpenAiChatModel` 不再將工具結構結構定義預設為 `strict(true)`。`JsonSchemaGenerator` 會從 `required` 中省略選用參數，而不是使用 OpenAI 的 strict 模式所要求的可為 null 型別模式，因此在舊的預設設定下，任何具有選用參數的工具都會被 OpenAI 拒絕並報錯 400。

##### 影響 {#_impact_24}

依賴隱式 `strict(true)` 預設值的工具現在會以 non-strict 形式傳送，除非明確請求。這僅影響 OpenAI 自身的結構結構定義相符性檢查；工具執行和結果保持不變。

##### 遷移 {#_migration_19}

透過 `OpenAiChatOptions#strict(true)` 重新選擇啟用。啟用後，選用參數會自動放寬為可為 null 的型別並回填至 `required` 中，以便結構結構定義仍然滿足 OpenAI 的 strict 模式協定：

```java
OpenAiChatOptions options = OpenAiChatOptions.builder()
    .strict(true)
    .build();
```

#### 變更：`OpenAiAudioSpeechModel` 串流現在發出真正的音訊資料塊 {#_changed_openaiaudiospeechmodel_streaming_now_emits_real_audio_chunks}

`OpenAiAudioSpeechModel.stream(TextToSpeechPrompt)` 先前會緩衝整個回應並將其作為單一 `Flux` 元素發出。現在它會向 OpenAI 請求 `stream_format=audio`，並在資料塊送達時發出它們。

##### 影響 {#_impact_25}

假設其持有完整音訊而僅使用 `Flux` 的第一個元素（例如透過 `blockFirst()`）的程式碼，現在將只取得第一個資料塊。

##### 遷移 {#_migration_20}

請連接每個發出的資料塊，而不是僅取第一個元素。完整範例請參閱[橋接串流回應](./api/audio/speech.md#streaming-consume-inputstream)。

### TranscriptionModel 現在繼承 StreamingTranscriptionModel {#_transcriptionmodel_now_extends_streamingtranscriptionmodel}

`TranscriptionModel` 現在繼承了 `StreamingTranscriptionModel`，使串流轉錄成為每個轉錄模型的一等公民能力。

`StreamingTranscriptionModel` 提供了一個預設的 `stream(AudioTranscriptionPrompt)` 實作，該實作傳回 `Flux.error(new UnsupportedOperationException(…))`，因此現有的自訂 `TranscriptionModel` 實作無需更改即可繼續編譯。

#### 影響 {#_impact_26}

在未覆寫該方法的自訂實作上呼叫 `stream()` 將傳回發出 `UnsupportedOperationException` 的 `Flux`。

#### 遷移 {#_migration_21}

如果您的自訂 `TranscriptionModel` 需要支援串流轉錄，請覆寫 `stream(AudioTranscriptionPrompt)` 方法。
您可以提供原生串流實作，或將同步 `call()` 結果包裝在單元素 `Flux` 中：

```java
public class CustomTranscriptionModel implements TranscriptionModel {

    @Override
    public AudioTranscriptionResponse call(AudioTranscriptionPrompt prompt) {
        // ...
    }

    @Override
    public Flux<AudioTranscriptionResponse> stream(AudioTranscriptionPrompt prompt) {
        // 將同步呼叫結果包裝為單元素 Flux
        return Flux.just(call(prompt));
    }
}
```

如果不需要串流，則無需採取任何動作 — 系統會自動繼承預設實作。

### Media Builder：型別化 `data()` 多載取代 `data(Object)` {#_media_builder_typed_data_overloads_replace_dataobject}

`Media.Builder.data(Object)` 已被具型別的多載取代：`data(byte[])`、`data(String)`、`data(URI)`、`data(URL)` 和 `data(Resource)`。

#### 影響 {#_impact_27}

使用靜態型別為 `Object` 的引數呼叫 `.data(…)` 的程式碼將無法再通過編譯 — 因為沒有相符的多載。

#### 遷移 {#_migration_22}

在呼叫 `.data(…)` 之前先縮窄至具體型別：

```java
// 修改前
Object data = getMediaData();
Media.builder().mimeType(mimeType).data(data).build();

// 修改後
Object data = getMediaData();
if (data instanceof byte[] bytes) {
    Media.builder().mimeType(mimeType).data(bytes).build();
}
else if (data instanceof String s) {
    Media.builder().mimeType(mimeType).data(s).build();
}
```

### 工具解析備援預設停用 {#_tool_resolution_fallback_disabled_by_default}

用於解析並執行註冊為 bean 但未附加至請求的工具的備援機制，現在已預設停用。
先前，當模型傳回未附加至請求的工具的工具呼叫時，`DefaultToolCallingManager` 會退回使用應用程式範圍的 `ToolCallbackResolver`（由應用程式上下文中的每個 `ToolCallback` bean 支援）並執行解析出的工具。
自 2.0.1 起，透過 `.tools(…)`、`.defaultTools(…)` 或 `ToolCallingChatOptions.toolCallbacks(…)` 附加至請求的工具，是該請求唯一可以執行的工具。

若要還原先前的行為，請重新啟用解析備援：

```properties
spring.ai.tools.resolution.fallback.enabled=true
```

直接建構 `ToolCallingManager` 時，請改用 builder 切換開關：

```java
ToolCallingManager toolCallingManager = ToolCallingManager.builder()
    .toolCallbackResolver(toolCallbackResolver)
    .resolutionFallbackEnabled(true) // 預設為 false
    .build();
```

詳情請參閱[工具解析](./api/tools.md#tool-resolution)。

## 升級至 2.0.0 {#upgrading-to-2-0-0}

本節涵蓋從 Spring AI 1.1.x 升級至 2.0.0 時的所有重大變更和遷移步驟。

### Advisors {#_advisors_2}

#### `spring-ai-advisors-vector-store` 更名為 `spring-ai-vector-store-advisor` {#_spring_ai_advisors_vector_store_renamed_to_spring_ai_vector_store_advisor}

`spring-ai-advisors-vector-store` 模組已更名為 `spring-ai-vector-store-advisor`，以更好地符合其他 Spring AI 模組的命名慣例。

#### 新增：`ToolSearchToolCallingAdvisor` 自動設定與 Starter {#_new_toolsearchtoolcallingadvisor_auto_configuration_and_starter}

現已提供 Spring Boot 自動設定 (`spring-ai-autoconfigure-tool-search-advisor`) 和相符的 starter (`spring-ai-starter-tool-search-advisor`)。
啟用後，`ToolSearchToolCallingAdvisor` 會取代自動設定的 `ChatClient` 中的預設 `ToolCallingAdvisor`，將每次呼叫傳送給 LLM 的工具定義限制為最相關的工具（透過關鍵字或語意搜尋）。

透過新增 starter 並設定屬性來選擇加入：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-tool-search-advisor</artifactId>
</dependency>
```

```properties
spring.ai.chat.client.tool-search-advisor.enabled=true

# 選擇索引型別：regex（預設）、lucene 或 vector
spring.ai.chat.client.tool-search-advisor.tool-index-type=regex
```

`regex` 索引不需要額外的相依性。
`lucene` 索引需要在類別路徑中包含 `org.apache.lucene:lucene-core`。
`vector` 索引需要類別路徑中包含 `VectorStore` bean (`spring-ai-vector-store`)。

#### 變更：`Advisor.DEFAULT_CHAT_MEMORY_PRECEDENCE_ORDER` 預設值 {#_changed_advisor_default_chat_memory_precedence_order_default_value}

`Advisor.DEFAULT_CHAT_MEMORY_PRECEDENCE_ORDER` 從 `Ordered.HIGHEST_PRECEDENCE + 1000` 變更為 `Ordered.HIGHEST_PRECEDENCE + 200`，將記憶體 advisor 置於其預設順序中 `ToolCallingAdvisor`（`HIGHEST_PRECEDENCE + 300`）的*外部*。

`ToolCallingAdvisor` 現在預設在跨工具呼叫反覆運算中於內部管理對話歷程記錄。記憶體 advisor 僅儲存最終的使用者/助手互動，絕不會將工具呼叫訊息寫入 `ChatMemoryRepository`。這是正確的預設行為，因為大多數儲存庫實作不支援這些訊息型別。

如果您需要在迴圈*內部*使用記憶體（例如搭配 `InMemoryChatMemoryRepository`），請明確將 advisor 順序設定在 `ToolCallingAdvisor.DEFAULT_ORDER` 之上，並呼叫 `.disableInternalConversationHistory()`：

```java
var toolCallingAdvisor = ToolCallingAdvisor.builder()
    .disableInternalConversationHistory()
    .build();
var chatMemoryAdvisor = MessageChatMemoryAdvisor.builder(chatMemory)
    .advisorOrder(Ordered.HIGHEST_PRECEDENCE + 400)
    .build();
```

::: tip
自 2.1.0 起，[工作階段記憶體](./api/session.md)取代了 `ChatMemory`：它保留工具呼叫訊息，預設在工具迴圈內部執行，並根據對話的回合感知檢視建構每個提示。請參閱[遷移至工作階段記憶體](./api/chat-memory.md#chat-memory-migration)。
:::

### 工具呼叫 (Tool Calling) {#tool-calling-1x-to-2x}

#### 移除：從 `ToolCallingChatOptions` 中移除 `internalToolExecutionEnabled` {#_removed_internaltoolexecutionenabled_from_toolcallingchatoptions}

`internalToolExecutionEnabled` 選項已從 `ToolCallingChatOptions` 以及所有提供者專屬的 `ChatOptions` 類別中移除（例如 `OpenAiChatOptions`、`AnthropicChatOptions`）。對應的 Spring Boot 設定屬性 `spring.ai.<provider>.chat.internal-tool-execution-enabled` 也已被移除。

##### 影響 {#_impact_28}

設定 `.internalToolExecutionEnabled(false)` 以選擇使用者控制的工具執行的程式碼將無法再通過編譯。
設定 `.internalToolExecutionEnabled(true)`（明確啟用內部迴圈）的程式碼將無法編譯，且其所暗示的行為也不復存在 — 針對個別模型的內部工具執行功能已從所有 `ChatModel` 實作中移除。

##### 遷移 {#_migration_23}

移除所有對 `.internalToolExecutionEnabled(…)` 的呼叫。建議的方法為：

- ***透過 `ChatClient` 使用 `ToolCallingAdvisor`***（推薦）— 存在工具時自動註冊；無需旗標。
- ***直接透過 `ChatModel` 使用使用者控制的迴圈*** — 直接呼叫 `ChatModel` 而不使用 `ToolCallingAdvisor`。工具呼叫將不會自動執行；請自行檢查 `chatResponse.hasToolCalls()` 並使用 `ToolCallingManager` 驅動迴圈。

```java
// 修改前
ChatOptions options = ToolCallingChatOptions.builder()
    .toolCallbacks(ToolCallbacks.from(new MyTools()))
    .internalToolExecutionEnabled(false)   // <-- 移除此行
    .build();

// 修改後
ChatOptions options = ToolCallingChatOptions.builder()
    .toolCallbacks(ToolCallbacks.from(new MyTools()))
    .build();
```

#### 移除：`ToolExecutionEligibilityPredicate` 與 `DefaultToolExecutionEligibilityPredicate` {#_removed_toolexecutioneligibilitypredicate_and_defaulttoolexecutioneligibilitypredicate}

`ToolExecutionEligibilityPredicate`（先前自 2.0.0 起棄用）及其預設實作 `DefaultToolExecutionEligibilityPredicate` 已被移除。這些介面結合了基於選項的策略檢查 (`internalToolExecutionEnabled`) 與回應檢查 (`hasToolCalls()`)。由於基於選項的旗標已不存在，因此在 `ChatModel` 層級沒有替代方案。

##### 遷移 {#_migration_24}

如果您實作了 `ToolExecutionEligibilityPredicate` 來自訂工具執行何時觸發，請遷移至 `ToolExecutionEligibilityChecker`（見下文）並將其提供給 `ToolCallingAdvisor`。

#### 新增：`ToolCallingAdvisor` 中的 `ToolExecutionEligibilityChecker` {#_new_toolexecutioneligibilitychecker_in_toolcallingadvisor}

`ToolExecutionEligibilityChecker` (`Function<ChatResponse, Boolean>`) 現在可在 `ToolCallingAdvisor.Builder` 上進行設定，來自訂工具呼叫迴圈何時進行反覆運算。預設為 `chatResponse -> chatResponse != null && chatResponse.hasToolCalls()`。

這是提供者專屬停止原因邏輯的擴充點（例如除了工具呼叫是否存在之外，還檢查結束原因）：

```java
ToolCallingAdvisor advisor = ToolCallingAdvisor.builder()
    .toolExecutionEligibilityChecker(response ->
        response != null && response.hasToolCalls()
            && !"stop".equals(response.getResult().getMetadata().getFinishReason()))
    .build();
```

Spring Boot 使用者可以提供 `ToolExecutionEligibilityChecker` bean；自動設定的 `ToolCallingAdvisor.Builder` 會自動擷取它：

```java
@Bean
ToolExecutionEligibilityChecker myChecker() {
    return response -> response != null && response.hasToolCalls();
}
```

#### 新增：`spring.ai.chat.client.tool-calling.enabled` 屬性 {#_new_spring_ai_chat_client_tool_calling_enabled_property}

新增的 `spring.ai.chat.client.tool-calling.enabled` 屬性（預設為 `true`）控制自動設定的 `ChatClient` 是否自動註冊 `ToolCallingAdvisor`。
將其設定為 `false` 可停用所有呼叫的自動工具執行 — 工具仍會作為定義傳送給 AI 模型，但工具呼叫回應不會自動執行。

```properties
spring.ai.chat.client.tool-calling.enabled=false
```

這是在每次呼叫時使用 `AdvisorParams.toolCallingAdvisorAutoRegister(false)` 的全域替代方案。

#### 移除：從 Advisor Builder 與自動設定中移除 `streamToolCallResponses` {#_removed_streamtoolcallresponses_from_advisor_builders_and_auto_configuration}

`streamToolCallResponses` 選項已從 `ToolCallingAdvisor.Builder`、`ToolCallAdvisor.Builder` 和 `ToolSearchToolCallingAdvisor.Builder` 以及其對應的 Spring Boot 自動設定屬性中移除：

- `spring.ai.chat.client.tool-calling.stream-tool-call-responses`
- `spring.ai.chat.client.tool-search-advisor.stream-tool-call-responses`

##### 原因 {#_why}

當 `streamToolCallResponses=true` 時，中繼的工具呼叫請求資料塊會向下游串流傳輸，但成對的 `ToolResponseMessage`（傳送回 LLM 的訊息）則不會。
記錄這些資料塊的任何下游記憶體 advisor 都會收到沒有對應工具回應的工具呼叫請求，從而產生損壞的對話歷程記錄。
如果不對 `ChatClientResponse` 引入破壞性變更，就無法修復此設計缺陷，因此該選項已被完全移除。

##### 影響 {#_impact_29}

- 在 advisor builder 上呼叫 `.streamToolCallResponses(true)` 或 `.streamToolCallResponses(false)` 的任何程式碼都將無法編譯。
- 針對已移除屬性的任何 `application.properties` 或 `application.yml` 項目都會被靜默忽略。

##### 遷移 {#_migration_25}

從您的 builder 鏈中移除所有對 `.streamToolCallResponses(…)` 的呼叫：

```java
// 修改前
var advisor = ToolCallingAdvisor.builder()
    .streamToolCallResponses(true)   // <-- 移除此行
    .build();

// 修改後
var advisor = ToolCallingAdvisor.builder().build();
```

若要深入了解工具呼叫迴圈的每次反覆運算（這原本是 `streamToolCallResponses=true` 旨在解決的使用案例），請選擇退出自動註冊的 advisor，並使用 `AdvisorParams.toolCallingAdvisorAutoRegister(false)` 手動驅動迴圈：

```java
ToolCallingManager toolCallingManager = ToolCallingManager.builder().build();
ToolCallback[] tools = ToolCallbacks.from(new WeatherTools());
ChatOptions chatOptions = ToolCallingChatOptions.builder()
    .toolCallbacks(tools)
    .build();

String question = "阿姆斯特丹和巴黎的天氣如何？";
Prompt prompt = new Prompt(List.of(new UserMessage(question)), chatOptions);

ChatClientResponse response = chatClient.prompt()
    .user(question)
    .options(chatOptions)
    .advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))
    .call()
    .chatClientResponse();

while (response.chatResponse() != null && response.chatResponse().hasToolCalls()) {
    // 在執行前於此處檢查或轉發工具呼叫資料塊
    ToolExecutionResult result = toolCallingManager.executeToolCalls(prompt, response.chatResponse());
    prompt = new Prompt(result.conversationHistory(), chatOptions);
    response = chatClient.prompt()
        .messages(result.conversationHistory())
        .options(chatOptions)
        .advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))
        .call()
        .chatClientResponse();
}
// 在此處轉發或處理最終回答
```

包含串流路徑的完整範例請參閱[使用者控制的工具執行 — 搭配 ChatClient](./api/tools.md#user-controlled-tool-execution)。

#### 移除：`ChatModel` 中的內部工具執行迴圈 {#_removed_internal_tool_execution_loop_in_chatmodel}

在 Spring AI 1.x 中，每個 `ChatModel` 實作都包含其自身的內部工具執行迴圈：攜帶工具呼叫 `chatModel.call(prompt)` 會自動執行回應中的任何工具呼叫並重新呼叫模型，不斷循環直到模型產生非工具呼叫回應。

在 2.0 中，此內部迴圈已從每個 `ChatModel` 實作（OpenAI、Anthropic、Ollama、DeepSeek、Bedrock、MiniMax、Mistral、Google GenAI）中移除。`ChatModel.call(prompt)` 和 `ChatModel.stream(prompt)` 現在傳回模型的原始回應 — 工具呼叫不會自動執行。

##### 影響 {#_impact_30}

直接使用工具呼叫 `ChatModel` 並依賴自動執行的程式碼，現在會在回應中收到模型的工具呼叫請求，但不會執行該請求。

##### 遷移 {#_migration_26}

對於大多數應用程式，請切換至 `ChatClient`。自動註冊的 `ToolCallingAdvisor` 會為您執行迴圈：

```java
ChatClient.create(chatModel)
    .prompt(question)
    .tools(new MyTools())
    .call()
    .content();
```

當您確實需要直接使用 `ChatModel` 時（自訂協調器、基礎結構程式碼），請使用 `ToolCallingManager` 手動驅動迴圈。請參閱 [ChatModel 工具呼叫：手動驅動迴圈](./api/tools/chatmodel-tool-calling.md#driving-the-loop-manually)。

#### 移除：`SpringBeanToolCallbackResolver` 與 `toolNames()` {#_removed_springbeantoolcallbackresolver_and_toolnames}

`SpringBeanToolCallbackResolver` 以及透過名稱從裸 `Function`/`Supplier`/`Consumer` bean 解析工具的 `toolNames()` API 已被移除。工具現在必須註冊為明確的 `ToolCallback` 執行個體或以 `@Tool` 註解的物件。

##### 影響 {#_impact_31}

宣告 `Function` bean 並透過 `toolNames(…)` 按名稱參照它們的程式碼將無法再通過編譯或解析。

##### 遷移 {#_migration_27}

直接宣告 `ToolCallback` bean（對於函式風格的工具，請使用 `FunctionToolCallback.builder()`）：

```java
// 修改前 (1.x) — 依名稱解析的裸 Function bean
@Bean
@Description("取得指定地點的天氣")
Function<WeatherRequest, WeatherResponse> currentWeather() {
    return weatherService::getWeather;
}
chatClient.prompt().toolNames("currentWeather"); // 已不存在

// 修改後 (2.0) — 明確的 ToolCallback bean
@Bean
ToolCallback currentWeather() {
    return FunctionToolCallback.builder("currentWeather", weatherService::getWeather)
        .description("取得指定地點的天氣")
        .inputType(WeatherRequest.class)
        .build();
}

@Autowired ToolCallback currentWeather;

chatClient.prompt()
    .user("哥本哈根的天氣如何？")
    .tools(currentWeather)
    .call()
    .content();
```

基於方法的工具也可以使用 `@Tool` 宣告：

```java
class WeatherTools {
    @Tool(description = "取得指定地點的天氣")
    WeatherResponse currentWeather(WeatherRequest request) {
        return weatherService.getWeather(request);
    }
}

chatClient.prompt().tools(new WeatherTools()).call().content();
```

#### 更名：`ToolCallAdvisor` → `ToolCallingAdvisor` {#_renamed_toolcalladvisor_toolcallingadvisor}

遞迴工具呼叫 advisor 類別已更名以提高精確度。如果您直接參照了 `ToolCallAdvisor`（例如透過註冊自訂執行個體或繼承它），請將參照更新為 `ToolCallingAdvisor`。

```java
// 修改前 (1.x)
var advisor = ToolCallAdvisor.builder()...;

// 修改後 (2.0)
var advisor = ToolCallingAdvisor.builder()...;
```

#### 更名：`FunctionCallback` API → `ToolCallback` API {#_renamed_functioncallback_api_toolcallback_api}

Spring AI 1.0 引入了 `ToolCallback` 作為舊版 `FunctionCallback` API 的替代品；2.0 則徹底移除了已棄用的 `FunctionCallback` 型別與方法。術語現在保持一致 — 到處都是「tools」，不再出現「functions」。

如果您是從仍在使用舊版 `FunctionCallback` API 的版本升級：

| 修改前（舊版） | 修改後 (2.0) |
| --- | --- |
| `FunctionCallback` | `ToolCallback` |
| `FunctionCallback.builder().function(name, fn)` | `FunctionToolCallback.builder(name, fn)` |
| `FunctionCallback.builder().method(…)` | `MethodToolCallback.builder()` 搭配 `ToolDefinition` |
| `FunctionCallingOptions` | `ToolCallingChatOptions` |
| `FunctionCallingOptions.builder().functionCallbacks(…)` | `ToolCallingChatOptions.builder().toolCallbacks(…)` |
| `ChatClient.Builder#defaultFunctions(…)` | `ChatClient.Builder#defaultTools(…)` |
| `ChatClient.prompt().functions(…)` | `ChatClient.prompt().tools(…)` |

範例：

```java
// 修改前 — 函式風格回呼
FunctionCallback.builder()
    .function("getCurrentWeather", new MockWeatherService())
    .description("取得指定地點的天氣")
    .inputType(MockWeatherService.Request.class)
    .build();

// 修改後 — 透過 FunctionToolCallback 明確建立 ToolCallback
FunctionToolCallback.builder("getCurrentWeather", new MockWeatherService())
    .description("取得指定地點的天氣")
    .inputType(MockWeatherService.Request.class)
    .build();
```

```java
// 修改前 — builder 中的 defaultFunctions
ChatClient.builder(chatModel)
    .defaultFunctions(
        FunctionCallback.builder()
            .function("WeatherInfo", new MockWeatherService())
            .description("取得目前天氣")
            .inputType(MockWeatherService.Request.class)
            .build())
    .build();

// 修改後 — builder 中的 defaultTools
ChatClient.builder(chatModel)
    .defaultTools(
        FunctionToolCallback.builder("WeatherInfo", new MockWeatherService())
            .description("取得目前天氣")
            .inputType(MockWeatherService.Request.class)
            .build())
    .build();
```

```java
// 修改前 — 單次呼叫的 functions()
chatClient.prompt()
    .user("...")
    .functions(callback)
    .call();

// 修改後 — 單次呼叫的 tools()
chatClient.prompt()
    .user("...")
    .tools(callback)
    .call();
```

對於新程式碼，建議使用宣告式的 `@Tool` 註解 — 請參閱[定義工具](./api/tools.md#defining-tools)。

### JDBC 聊天記憶體 `sequence_id` 欄位 {#_jdbc_chat_memory_sequence_id_column}

`JdbcChatMemoryRepository` 結構描述新增了一個 `sequence_id BIGINT` 欄位，用於決定對話中的訊息順序。先前，排序依賴於 `timestamp` 欄位，但 `TIMESTAMP` 精度在不同資料庫之間存在差異 — 在 MySQL 和 MariaDB 上預設精度為一秒，因此在同一秒內儲存的訊息會以非確定性的順序傳回。專用的整數序列在每個受支援的資料庫中都能提供相同的排序方式。

`timestamp` 欄位予以保留。它現在儲存訊息建立時間，並在訊息元資料中透過 `JdbcChatMemoryRepository.CONVERSATION_TS` 金鑰公開（一個 `java.time.Instant`），以便應用程式顯示訊息何時建立。時間戳記在跨次儲存時會被保留：重新儲存對話會保留每條既有訊息的原始建立時間。

#### 影響 {#_impact_32}

- `SPRING_AI_CHAT_MEMORY` 資料表增加了 `sequence_id` 欄位（`BIGINT`，在 Oracle 上為 `NUMBER(19)`，在 SQLite 上為 `INTEGER`）和一個 `SPRING_AI_CHAT_MEMORY_CONVERSATION_ID_SEQUENCE_ID_IDX` 索引。`timestamp` 欄位及其索引保持不變。
- 由 Spring AI 1.x 建立的現有資料表需要新增此欄位才能正常運作，因為訊息現在按 `sequence_id` 排序。
- 從存儲庫讀取的訊息現在在元資料中攜帶其建立時間戳記。由於元資料不同，檢索到的訊息不再等於（`Message.equals`）在程式碼中建構的其他方面相同的訊息。透過數值比較訊息或依賴 Set 或 Map 中的訊息識別的程式碼應考慮到這一點。

#### 遷移 {#_migration_28}

該變更是附加性的：新增欄位並從現有的對話順序中回填。不會遺失資料，且 `timestamp` 欄位保持不變。針對 PostgreSQL：

```sql
ALTER TABLE SPRING_AI_CHAT_MEMORY ADD COLUMN sequence_id BIGINT;

WITH ordered AS (
    SELECT ctid, ROW_NUMBER() OVER (PARTITION BY conversation_id ORDER BY "timestamp") - 1 AS seq
    FROM SPRING_AI_CHAT_MEMORY
)
UPDATE SPRING_AI_CHAT_MEMORY t
SET sequence_id = o.seq
FROM ordered o
WHERE t.ctid = o.ctid;

ALTER TABLE SPRING_AI_CHAT_MEMORY ALTER COLUMN sequence_id SET NOT NULL;

CREATE INDEX SPRING_AI_CHAT_MEMORY_CONVERSATION_ID_SEQUENCE_ID_IDX
ON SPRING_AI_CHAT_MEMORY(conversation_id, sequence_id);
```

請根據您的資料庫調整識別碼引號和資料列識別運算式（上述的 `ctid`）。`ROW_NUMBER() OVER (PARTITION BY conversation_id ORDER BY <timestamp>)` 模式在每個受支援的引擎上都能再現現有的對話順序。或者，由於聊天記憶體保存的是最近的對話上下文而非永久歷程記錄，您可以從更新後的 `schema-<platform>.sql` 指令碼中捨棄並重新建立資料表。

### Options 不可變性與預設值 {#_options_immutability_and_default_values}

#### Options 的嚴格不可變性 {#_strict_immutability_for_options}

Options 類別（例如 `ChatOptions`、`EmbeddingOptions` 等）現在是嚴格不可變的。
Options 內的集合（例如 `toolCallbacks`、`stopSequences`、`customHeaders`）現在儲存為不可修改的集合。
此外，現在使用可為 null 的集合代替空集合，以更好地表示不存在值。

##### 影響 {#_impact_33}

- 由於 options 現在是嚴格不可變的，因此 `ChatOptions#copy()` 和 `*Options#fromOptions(*Options)` 方法已被移除。
- 修改 options getter 傳回的集合將拋出 `UnsupportedOperationException`。

##### 遷移 {#_migration_29}

若要建立 options 執行個體的修改複本，請使用 `mutate()` 方法代替 `copy()` 或 `fromOptions()`：

```java
// 修改前
OllamaChatOptions options = originalOptions.copy();
options.setFoo("...");

// 修改後
OllamaChatOptions options = originalOptions.mutate()
        .foo("...")
        .build();
```

#### 預設值移至 Options 建構函式 {#_default_values_moved_to_options_constructors}

Options 的預設值（例如預設模型名稱、溫度等）已從 `Model` 實作和 `*Properties` 設定類別移至 options 建構函式本身。
`*Properties` 類別中的預設設定屬性已移除，因為它們已不再需要，並且應與 options 層級的預設值保持一致。

##### 影響 {#_impact_34}

- `ChatModel#getDefaultOptions()` 已被棄用，建議改用 `ChatModel#getOptions()`。
- 預設值不再在 `*Properties` 類別中重複存在。

##### 遷移 {#_migration_30}

擷取模型的預設 options 時，請使用 `getOptions()` 代替 `getDefaultOptions()`：

```java
// 修改前
ChatOptions options = chatModel.getDefaultOptions();

// 修改後
ChatOptions options = chatModel.getOptions();
```

#### 設定屬性扁平化 {#_configuration_properties_flattening}

基於上述聊天設定變更，所有其他模型（Embedding、Image、Audio、Moderation、OCR 等）的設定屬性不再使用 `.options` 前綴。
例如，原先的 `spring.ai.openai.embedding.options.model` 現在變更為 `spring.ai.openai.embedding.model`。
已針對 `.options` 變體提供了棄用的設定屬性，以確保更平滑的遷移體驗。

##### 影響 {#_impact_35}

- `*Properties` 類別中的 `getOptions()` 方法已被棄用。
- `*Properties` 內的巢狀 `Options` 類別已被棄用。
- `toOptions()` 方法已從巢狀 `Options` 類別移至根 `*Properties` 類別。

##### 遷移 {#_migration_31}

更新您的 `application.properties` 或 `application.yml`，以從屬性索引鍵中移除 `.options` 部分。

```properties
# 修改前
spring.ai.openai.embedding.options.model=text-embedding-3-small

# 修改後
spring.ai.openai.embedding.model=text-embedding-3-small
```

在 Java 程式碼中，直接使用根屬性類別存取 options 或呼叫 `toOptions()`：

```java
// 修改前
String model = properties.getOptions().getModel();
OpenAiEmbeddingOptions options = properties.getOptions().toOptions();

// 修改後
String model = properties.getModel();
OpenAiEmbeddingOptions options = properties.toOptions();
```

#### Options Builder 中的 `N()` 更名為 `n()` {#_renamed_n_to_n_in_options_builders}

各種 `*Options` 和設定屬性類別中的 `N()` builder 方法已更名為 `n()`，以符合 Java 命名慣例。

##### 影響 {#_impact_36}

- 在這些 builder 上呼叫 `.N(value)` 的任何 Java 程式碼都將無法編譯。

##### 遷移 {#_migration_32}

更新您的程式碼以改為呼叫 `.n(value)`。

```java
// 修改前
OpenAiChatOptions.builder().N(1).build();

// 修改後
OpenAiChatOptions.builder().n(1).build();
```

### Ollama {#_ollama}

#### 更名：`spring.ai.ollama.chat.think-option` 更名為 `spring.ai.ollama.chat.think` {#_renamed_spring_ai_ollama_chat_think_option_to_spring_ai_ollama_chat_think}

`spring.ai.ollama.chat.think-option` 設定屬性已更名為 `spring.ai.ollama.chat.think`。

請相應更新您的 `application.properties` 或 `application.yml`：

```properties
# 修改前
spring.ai.ollama.chat.think-option=true

# 修改後
spring.ai.ollama.chat.think=true
```

### Minimax 專用支援被 Anthropic 支援取代 {#_minimax_dedicated_support_superseded_by_anthropic_support}

Minimax 專用支援已被移除，改用 [Minimax 官方建議](https://platform.minimax.io/docs/api-reference/text-anthropic-api)的 Anthropic 支援。
請改用 Spring AI Anthropic 支援，並將其設定為使用 `\https://api.minimax.io/anthropic` 基底 URL 以及 MiniMax 模型。
不再支援 Embeddings。

### JSON 工具重構 {#_json_utilities_refactoring}

#### 新增：`JsonHelper` 與更新後的 `JacksonUtils` {#_new_jsonhelper_and_updated_jacksonutils}

在 `spring-ai-commons` 中引入了新的 `JsonHelper` 類別，作為執行 JSON 序列化與反序列化的標準方式。
它是可具現化的，並接受自訂 `JsonMapper`，使得針對每個使用案例自訂 JSON 行為變得非常簡單。
`JacksonUtils` 獲得了一個新的靜態方法 `getDefaultJsonMapper()`，用於傳回共用、預先設定的 `JsonMapper` 執行個體。

`JsonHelper` 將先前分散在 `JsonParser`、`ModelOptionsUtils` 和 `McpJsonParser` 中的 JSON 操作集中化。
預設建構函式使用來自 `JacksonUtils.getDefaultJsonMapper()` 的共用對應器。
如果您需要不同的序列化設定，請注入自訂 `JsonMapper`：

```java
// 預設 — 使用來自 JacksonUtils 的共用 JsonMapper
JsonHelper jsonHelper = new JsonHelper();

// 自訂 — 提供您自己的 JsonMapper
JsonMapper myMapper = JsonMapper.builder()
    .addModule(new JavaTimeModule())
    .build();
JsonHelper customHelper = new JsonHelper(myMapper);
```

#### 棄用：`JsonParser` {#_deprecated_jsonparser}

`JsonParser`（位於 `org.springframework.ai.util.json`）已被棄用並將被移除。所有方法現在都委派給 `JsonHelper`。

##### 影響 {#_impact_37}

呼叫 `JsonParser` 方法的程式碼在編譯時會看到棄用警告。

##### 遷移 {#_migration_33}

| 修改前 | 修改後 |
| --- | --- |
| `JsonParser.getJsonMapper()` | `JacksonUtils.getDefaultJsonMapper()` |
| `JsonParser.fromJson(json, MyType.class)` | `jsonHelper.fromJson(json, MyType.class)` |
| `JsonParser.fromJson(json, type)` | `jsonHelper.fromJson(json, type)` |
| `JsonParser.toJson(object)` | `jsonHelper.toJson(object)` |
| `JsonParser.toTypedObject(value, type)` | `jsonHelper.convertToTypedObject(value, type)` |

#### 移除：從 `ModelOptionsUtils` 中移除 JSON 方法 {#_removed_json_methods_from_modeloptionsutils}

由於模型 options 不再直接依賴 Jackson，因此 `ModelOptionsUtils` 的以下成員已被移除。

| 已移除的成員 | 替代方案 |
| --- | --- |
| `ModelOptionsUtils.JSON_MAPPER` | `JacksonUtils.getDefaultJsonMapper()` |
| `ModelOptionsUtils.jsonToMap(String)` | `jsonHelper.fromJsonToMap(json)` |
| `ModelOptionsUtils.jsonToObject(String, Class<T>)` | `jsonHelper.fromJson(json, type)` |
| `ModelOptionsUtils.toJsonString(Object)` | `jsonHelper.toJson(object)` |
| `ModelOptionsUtils.toJsonStringPrettyPrinter(Object)` | `JacksonUtils.getDefaultJsonMapper().writerWithDefaultPrettyPrinter().writeValueAsString(object)` |
| `ModelOptionsUtils.getJsonSchema(Type, boolean)` | `JsonSchemaUtils.getJsonSchema(type, toUpperCase)` |
| `ModelOptionsUtils.getJsonSchema(Type)` | `JsonSchemaUtils.getJsonSchema(type)` |
| `ModelOptionsUtils.toUpperCaseTypeValues(ObjectNode)` | `JsonSchemaUtils.toUpperCaseTypeValues(node)` |

##### 影響 {#_impact_38}

參照已移除欄位或方法的程式碼將無法通過編譯。

##### 遷移 {#_migration_34}

```java
// 修改前
import org.springframework.ai.model.ModelOptionsUtils;

Map<String, Object> map = ModelOptionsUtils.jsonToMap(jsonString);
String json = ModelOptionsUtils.toJsonString(myObject);
JsonMapper mapper = ModelOptionsUtils.JSON_MAPPER;

// 修改後
import org.springframework.ai.util.JsonHelper;
import org.springframework.ai.util.JacksonUtils;

private static final JsonHelper jsonHelper = new JsonHelper();

Map<String, Object> map = jsonHelper.fromJsonToMap(jsonString);
String json = jsonHelper.toJson(myObject);
JsonMapper mapper = JacksonUtils.getDefaultJsonMapper();
```

#### 移除：`McpJsonParser` {#_removed_mcpjsonparser}

`McpJsonParser`（位於 `org.springframework.ai.mcp.annotation.method.tool.utils`）已被刪除。
其功能現在由 `JsonHelper` 涵蓋。

##### 遷移 {#_migration_35}

| 修改前 | 修改後 |
| --- | --- |
| `McpJsonParser.toMap(object)` | `jsonHelper.convertToMap(object)` |
| `McpJsonParser.fromMap(map, MyType.class)` | `jsonHelper.convertFromMap(map, MyType.class)` |
| `McpJsonParser.fromMap(map, typeReference)` | `jsonHelper.convertFromMap(map, parameterizedTypeReference)` |

### MCP 引導 API：`TypeReference` 被 `ParameterizedTypeReference` 取代 {#_mcp_elicitation_api_typereference_replaced_by_parameterizedtypereference}

在 `McpAsyncRequestContext` 和 `McpSyncRequestContext` 中，先前接受 `tools.jackson.core.type.TypeReference<T>` 的 `elicit(…)` 多載現在接受 `org.springframework.core.ParameterizedTypeReference<T>`。

#### 影響 {#_impact_39}

使用 Jackson `TypeReference` 呼叫這些方法的任何程式碼都將無法通過編譯。

受影響的方法簽章：

- `McpAsyncRequestContext.elicit(TypeReference<T>)`
- `McpAsyncRequestContext.elicit(Consumer<ElicitationSpec>, TypeReference<T>)`
- `McpSyncRequestContext.elicit(TypeReference<T>)`
- `McpSyncRequestContext.elicit(Consumer<ElicitationSpec>, TypeReference<T>)`

#### 遷移 {#_migration_36}

將 Jackson `TypeReference` 匿名類別替換為 Spring `ParameterizedTypeReference` 匿名類別：

```java
// 修改前
import tools.jackson.core.type.TypeReference;

Mono<StructuredElicitResult<Map<String, Object>>> result =
    context.elicit(e -> e.message("請填寫表單"),
        new TypeReference<Map<String, Object>>() {});

// 修改後
import org.springframework.core.ParameterizedTypeReference;

Mono<StructuredElicitResult<Map<String, Object>>> result =
    context.elicit(e -> e.message("請填寫表單"),
        new ParameterizedTypeReference<Map<String, Object>>() {});
```

相同變更亦適用於 `McpSyncRequestContext`：

```java
// 修改前
StructuredElicitResult<Person> result =
    context.elicit(e -> e.message("請提供您的詳細資訊"),
        new TypeReference<Person>() {});

// 修改後
StructuredElicitResult<Person> result =
    context.elicit(e -> e.message("請提供您的詳細資訊"),
        new ParameterizedTypeReference<Person>() {});
```

### Google GenAI Embedding：`GoogleGenAiEmbeddingConnectionDetails` 套件變更 {#_google_genai_embedding_googlegenaiembeddingconnectiondetails_package_change}

`GoogleGenAiEmbeddingConnectionDetails` 已從 `org.springframework.ai.google.genai`
移動至 `org.springframework.ai.google.genai.embedding`。

#### 影響 {#_impact_40}

直接匯入 `GoogleGenAiEmbeddingConnectionDetails` 的任何程式碼都將無法通過編譯。

#### 遷移 {#_migration_37}

更新 import 陳述式：

```java
// 修改前
import org.springframework.ai.google.genai.GoogleGenAiEmbeddingConnectionDetails;

// 修改後
import org.springframework.ai.google.genai.embedding.GoogleGenAiEmbeddingConnectionDetails;
```

### ChatClient 工具呼叫 {#_chatclient_tool_calling}

#### 自動註冊 `ToolCallingAdvisor` {#_automatic_toolcallingadvisor_registration}

`ChatClient` 現在一律會在 advisor 鏈中自動註冊 `ToolCallingAdvisor`（除非明確停用），因此無論工具是靜態設定的還是由另一個 advisor 在執行階段注入的，模型請求的工具呼叫都會被自動處理。

##### 影響 {#_impact_41}

已經明確新增 `ToolCallingAdvisor` 的現有程式碼將會使 advisor 在鏈中出現兩次 — 一次來自明確新增，另一次來自自動註冊。

##### 遷移 {#_migration_38}

從鏈中移除明確的 `ToolCallingAdvisor`，讓自動註冊處理它。如果您需要自訂設定，可以在 `ChatClient` 建構時提供預先設定好的 `ToolCallingAdvisor.Builder`（請參閱[自訂預設的 ToolCallingAdvisor](./api/chatclient.md#_customizing_the_default_toolcallingadvisor) 一節），或者停用自動註冊並手動註冊 advisor：

```java
// 修改前 — 手動註冊
chatClient.prompt("天氣如何？")
    .tools(weatherTool)
    .advisors(ToolCallingAdvisor.builder().build())
    .call().content();

// 修改後 — 自動註冊負責處理；無需明確的 advisor
chatClient.prompt("天氣如何？")
    .tools(weatherTool)
    .call().content();

// 或者，若要保持完全控制，請明確停用自動註冊
chatClient.prompt("天氣如何？")
    .tools(weatherTool)
    .advisors(
        AdvisorParams.toolCallingAdvisorAutoRegister(false),
        ToolCallingAdvisor.builder().build()
    )
    .call().content();
```

#### 新增：`ToolAdvisor` 標記介面 {#_new_tooladvisor_marker_interface}

新增了 `ToolAdvisor` 標記介面。`ToolCallingAdvisor` 實作了它。`DefaultChatClient` 檢查此標記以決定是否自動註冊 `ToolCallingAdvisor` — 如果鏈中的任何 advisor 已經實作了 `ToolAdvisor`，則會略過自動註冊。

擁有工具呼叫生命週期的自訂 advisor 應實作 `ToolAdvisor`，以防止自動新增重複的 `ToolCallingAdvisor`。

#### 新增：`MemoryAdvisor` 標記介面 {#_new_memoryadvisor_marker_interface}

新增了 `MemoryAdvisor` 標記介面。`BaseChatMemoryAdvisor` 現在擴充了它。`DefaultChatClient` 使用此標記來偵測下游記憶體 advisor，並在存在下游記憶體 advisor 時停用 `ToolCallingAdvisor` 的內部對話歷程記錄。

未繼承 `BaseChatMemoryAdvisor` 但應與工具呼叫自動註冊邏輯整合的自訂記憶體 advisor 應實作 `MemoryAdvisor`。

#### 新增：用於自訂 `ToolCallingAdvisor` 設定的 `ChatClient.builder()` 多載 {#_new_chatclient_builder_overload_for_custom_toolcallingadvisor_configuration}

新增的 5 引數 `ChatClient.builder()` 靜態方法和相符的 `DefaultChatClientBuilder` 建構函式接受 `ToolCallingAdvisor.Builder<?>`，以設定自動註冊期間使用的 advisor：

```java
ChatClient chatClient = ChatClient
    .builder(chatModel, observationRegistry, null, null,
            ToolCallingAdvisor.builder().toolCallingManager(myToolCallingManager))
    .build();
```

Spring Boot 使用者應優先選擇以下方式之一：

- 設定 `spring.ai.chat.client.tool-calling.advisor-order` 以控制 advisor 在鏈中的位置。
- 宣告 `ToolCallingAdvisor.Builder<?>` bean 以完全取代自動設定的 builder（透過 `@ConditionalOnMissingBean` 隱藏）。

#### 移除：`ChatClient` 上的 `ToolSpec` Consumer API {#_removed_toolspec_consumer_api_on_chatclient}

`tools(Consumer<ToolSpec>)` / `defaultTools(Consumer<ToolSpec>)` API 以及 `ChatClient.ToolSpec` 介面已被移除。`tools(Object…)` / `defaultTools(Object…)` 方法現在直接接受 `ToolCallback`、`ToolCallbackProvider`、帶有 `@Tool` 註解的 POJO 執行個體，以及上述任何型別的集合或陣列。上下文則透過專用的 `toolContext()` / `defaultToolContext()` 方法單獨設定。

##### 遷移 {#_migration_39}

```java
// 修改前
chatClient.prompt()
    .tools(t -> t.callbacks(myCallback).context("tenantId", "acme"))
    .call().content();

// 修改後
chatClient.prompt()
    .tools(myCallback)
    .toolContext(Map.of("tenantId", "acme"))
    .call().content();
```

`ChatClientRequestSpec` 上的個別 `toolCallbacks()` 方法和 `ChatClient.Builder` 上的 `defaultToolCallbacks()` 方法已被棄用，建議改用 `tools(Object…)` / `defaultTools(Object…)`。

#### 變更：`MethodToolCallbackProvider` 拋出 `IllegalArgumentException` 代替 `IllegalStateException` {#_changed_methodtoolcallbackprovider_throws_illegalargumentexception_instead_of_illegalstateexception}

`MethodToolCallbackProvider` 現在在兩種情況下會拋出 `IllegalArgumentException`（而非 `IllegalStateException`）：

- 當工具物件沒有帶有 `@Tool` 註解的方法時。
- 當多個工具物件產生具有重複名稱的回呼時。

##### 影響 {#_impact_42}

直接或透過 `ToolCallbacks.from()` 擷取來自 `MethodToolCallbackProvider` 的 `IllegalStateException` 的程式碼必須進行更新。

```java
// 修改前
try {
    ToolCallbacks.from(myObject);
}
catch (IllegalStateException e) { ... }

// 修改後
try {
    ToolCallbacks.from(myObject);
}
catch (IllegalArgumentException e) { ... }
```

#### 移除：Spring Bean 工具解析 (`SpringBeanToolCallbackResolver`) {#_removed_spring_bean_tool_resolution_springbeantoolcallbackresolver}

`SpringBeanToolCallbackResolver` 以及宣告裸 `Function` / `Supplier` / `Consumer` bean 並透過 `toolNames()` 按名稱參照它們的模式已被移除。`toolNames()` 方法已從所有聊天 options 類別和 `ChatClient` 中移除。

##### 遷移 {#_migration_40}

直接宣告 `ToolCallback` bean，而不是原始的函式式 bean：

```java
// 修改前 — 在執行階段依名稱解析的裸 Function bean
@Bean
@Description("取得指定地點的天氣")
Function<WeatherRequest, WeatherResponse> currentWeather() {
    return weatherService::getWeather;
}

// 修改後 — 明確的 ToolCallback bean
@Bean
ToolCallback currentWeather() {
    return FunctionToolCallback.builder("currentWeather", weatherService::getWeather)
        .description("取得指定地點的天氣")
        .inputType(WeatherRequest.class)
        .build();
}
```

然後直接使用 `tools()` 註冊該 bean：

```java
chatClient.prompt("哥本哈根的天氣如何？")
    .tools(currentWeather)
    .call().content();
```

或者，使用帶有 `@Tool` 註解的方法來採用宣告式方法（請參閱[工具 API](./api/tools.md)）。

### 雲端繫結 (Cloud Bindings) {#_cloud_bindings}

為 [github.com/spring-cloud/spring-cloud-bindings](https://github.com/spring-cloud/spring-cloud-bindings) 提供整合的 `spring-ai-spring-cloud-bindings` 模組已被移除。

### BeanOutputConverter JSON 結構結構定義產生 {#_beanoutputconverter_json_schema_generation}

`BeanOutputConverter` 現在將 JSON Schema 產生作業委派給 `JsonSchemaGenerator`，使結構化輸出轉換與工具呼叫所使用的 JSON Schema 行為保持一致。

#### 影響 {#_impact_43}

- 在其主建構函式中為選用項（可為 null 或宣告了預設值）的 Kotlin 屬性不再包含在 JSON Schema 的 `required` 陣列中。
- 標註有 `@JsonProperty(required = false)` 的屬性，包括未指定 `required` 的 `@JsonProperty` 宣告，不再被視為必填項目。
- 產生的結構結構定義現在包含基本型別的 OpenAPI 風格 `format` 提示（例如 `int` 為 `int32`，`long` 為 `int64`，`LocalDateTime` 為 `date-time`），符合工具呼叫所使用的格式慣例。
- `BeanOutputConverter.postProcessSchema(JsonNode)` 擴充點已被移除。覆寫此方法的自訂子類別將無法編譯。

#### 遷移 {#_migration_41}

若要自訂 JSON Schema 產生，請改為覆寫 `BeanOutputConverter.generateSchema()`。子類別可透過委派給 `super.generateSchema()` 來對預設結構定義進行後處理。

```java
// 修改前
class CustomConverter extends BeanOutputConverter<MyType> {

    CustomConverter() {
        super(MyType.class);
    }

    @Override
    protected void postProcessSchema(JsonNode schema) {
        // 修改結構定義
    }
}

// 修改後
class CustomConverter extends BeanOutputConverter<MyType> {

    CustomConverter() {
        super(MyType.class);
    }

    @Override
    protected String generateSchema() {
        String schema = super.generateSchema();
        // 對結構定義進行後處理
        return schema;
    }
}
```

### Azure Cosmos DB 支援 {#_azure_cosmos_db_support}

Azure Cosmos DB 向量存儲庫 (`spring-ai-azure-cosmos-db-store`) 與聊天記憶體儲存庫 (`spring-ai-model-chat-memory-repository-cosmos-db`) 模組，以及其對應的自動設定和 starter，已從 Spring AI 專案中移除。

Azure Cosmos DB 支援現在作為外部模組提供，由 Azure Cosmos DB 團隊維護。
說明文件和相依性座標請參閱 [azurecosmosdb.github.io/spring-ai/docs/index.html](https://azurecosmosdb.github.io/spring-ai/docs/index.html)。

### MCP SDK 重大變更：必填欄位 {#_mcp_sdk_breaking_changes_required_fields}

MCP SDK 透過簡湊 record 建構函式中的 `Assert.notNull()`，在建構時強制將先前選用的欄位設為必填。

#### 重大變更：`CreateMessageResult` — `model` 現在為必填項 {#_breaking_createmessageresult_model_now_required}

```java
// 修改前
CreateMessageResult.builder()
    .content(TextContent.builder(response).build())
    .build();

// 修改後
CreateMessageResult.builder(Role.ASSISTANT, response, modelHint)
    .build();
```

#### 重大變更：`CreateMessageRequest` — `maxTokens` 現在為必填項 {#_breaking_createmessagerequest_maxtokens_now_required}

```java
// 修改前
CreateMessageRequest.builder()
    .messages(messages)
    .build();

// 修改後
CreateMessageRequest.builder(messages, 500)
    .build();
```

#### 已棄用的 Builder API {#_deprecated_builder_apis}

以下無引數建構函式與 `builder()` 方法已被棄用，建議改用預先要求必要引數的工廠方法：

| 已棄用 | 替代方案 |
| --- | --- |
| `new TextContent(text)` | `TextContent.builder(text).build()` |
| `new ReadResourceResult(contents)` | `ReadResourceResult.builder(contents).build()` |
| `new GetPromptResult(description, messages)` | `GetPromptResult.builder(messages).description(description).build()` |
| `new ProgressNotification(token, progress, total, message)` | `ProgressNotification.builder(token, progress).total(total).message(message).build()` |
| `LoggingMessageNotification.builder()` | `LoggingMessageNotification.builder(level, data)` |
| `ElicitRequest.builder()` | `ElicitRequest.builder(message, requestedSchema)` |
| `CallToolRequest.builder()` | `CallToolRequest.builder(name)` |

### 可觀測性 (Observability) {#_observability}

#### 工具呼叫 {#_tool_calling_2}

為工具呼叫操作產生的觀察指標變更如下：

- span 名稱為 `execute_tool <tool-name>` 而非 `tool_call <tool-name>`。
- 指標/span 屬性 `gen_ai.operation.name` 的值為 `execute_tool` 而非 `framework`。
- 引入了新的 `spring.ai.tool.type` 指標/span 屬性以擷取工具型別（例如 `function`）。
- 引入了新的 `spring.ai.tool.call.id` span 屬性以擷取聊天模型識別的工具呼叫 ID。

### 已移除的模組 {#_removed_modules}

#### `spring-ai-hanadb-store` 模組移除 {#_spring_ai_hanadb_store_module_removal}

`spring-ai-hanadb-store` 模組已從 Spring AI 中***移除***。

### 聊天記憶體 Advisor：對話識別碼 (Conversation ID) 現在為必填項 {#_chat_memory_advisors_conversation_id_is_now_required}

對於內建的記憶體 advisor (`MessageChatMemoryAdvisor` 和 `VectorStoreChatMemoryAdvisor`)，對話 ID 不再是選填項。
透過這些 advisor 進行的每次呼叫都必須透過 advisor 上下文提供 `ChatMemory.CONVERSATION_ID`。
如果該值不存在或為 `null`，advisor 會立即拋出 `IllegalArgumentException`。

#### 移除：`ChatMemory.DEFAULT_CONVERSATION_ID` {#_removed_chatmemory_default_conversation_id}

常數 `ChatMemory.DEFAULT_CONVERSATION_ID`（值為 `"default"`）已從 `ChatMemory` 介面中移除。

##### 影響 {#_impact_44}

參照此常數的程式碼將無法通過編譯。

##### 遷移 {#_migration_42}

將任何對 `ChatMemory.DEFAULT_CONVERSATION_ID` 的參照替換為明確的對話 ID 字串或衍生自您的工作階段/使用者上下文的值。

```java
// 修改前
String conversationId = ChatMemory.DEFAULT_CONVERSATION_ID;

// 修改後
String conversationId = "my-conversation-id";
```

#### 移除：記憶體 Advisor 上的 `.conversationId()` Builder 方法 {#_removed_conversationid_builder_method_on_memory_advisors}

`.conversationId(String)` builder 方法已從 `MessageChatMemoryAdvisor.Builder` 和 `VectorStoreChatMemoryAdvisor.Builder` 中移除。
不再支援在建構時設定預設對話 ID。

##### 影響 {#_impact_45}

在這些 builder 上呼叫 `.conversationId()` 的程式碼將無法編譯。

##### 遷移 {#_migration_43}

移除 `.conversationId()` builder 呼叫，並一律在呼叫時透過 advisor 上下文使用 `ChatMemory.CONVERSATION_ID` 提供對話 ID：

```java
// 修改前
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory)
        .conversationId("my-session")
        .build())
    .build();

chatClient.prompt()
    .user("Hello!")
    .call()
    .content();

// 修改後
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory).build())
    .build();

chatClient.prompt()
    .user("Hello!")
    .advisors(a -> a.param(ChatMemory.CONVERSATION_ID, "my-session"))
    .call()
    .content();
```

#### 變更：`BaseChatMemoryAdvisor.getConversationId()` 簽章 {#_changed_basechatmemoryadvisor_getconversationid_signature}

預設方法 `BaseChatMemoryAdvisor.getConversationId(Map, String)` 已被替換為 `getConversationId(Map)`。

##### 影響 {#_impact_46}

覆寫或呼叫雙引數形式的自訂 advisor 實作將無法通過編譯。

##### 遷移 {#_migration_44}

將覆寫和呼叫點更新為單一引數形式。在呼叫該方法之前，請確保上下文一律包含 `ChatMemory.CONVERSATION_ID`。

```java
// 修改前
String conversationId = getConversationId(context, this.defaultConversationId);

// 修改後
String conversationId = getConversationId(context); // 若 CONVERSATION_ID 不存在則拋出例外
```

### 移除：`PromptChatMemoryAdvisor` {#_removed_promptchatmemoryadvisor}

`PromptChatMemoryAdvisor` 已被移除。請使用 `MessageChatMemoryAdvisor` 作為替代品。

#### 影響 {#_impact_47}

匯入或參照 `PromptChatMemoryAdvisor` 的程式碼將無法編譯。

#### 遷移 {#_migration_45}

將 `PromptChatMemoryAdvisor` 取代為 `MessageChatMemoryAdvisor`。Builder API 完全相同。
`MessageChatMemoryAdvisor` 不再將記憶體作為純文字注入系統提示中，而是直接將對話歷程記錄作為聊天訊息包含在提示中。

```java
// 修改前
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(PromptChatMemoryAdvisor.builder(chatMemory).build())
    .build();

// 修改後
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory).build())
    .build();
```

### ChatClient Options 現在需要 Builder {#_chatclient_options_now_require_a_builder}

使用 `ChatClient` 時，`.options()` / `.defaultOptions()` 方法現在接受 `ChatOptions.Builder`（或任何提供者專屬的 builder 子型別），而非完全建構好的 `ChatOptions` 執行個體。
此變更在編譯期由該方法的泛型型別條件約束 `<B extends ChatOptions.Builder<?>>` 強制執行。

Options builder 在第一個 advisor 被呼叫之前會與模型的預設 options 合併，因此只有您明確設定的欄位才會覆寫預設值。

```java
// 修改前 — 傳遞已建構的 ChatOptions 執行個體（搭配 ChatClient 時無法再通過編譯）
ChatOptions opts = AnthropicChatOptions.builder()
    .maxTokens(100)
    .temperature(0.7)
    .build();
String response = chatClient.prompt("說個笑話")
    .options(opts)
    .call().content();

// 修改後 — 直接傳遞 builder
String response = chatClient.prompt("說個笑話")
    .options(AnthropicChatOptions.builder()
        .maxTokens(100)
        .temperature(0.7))
    .call().content();
```

::: info
此限制僅適用於 `ChatClient`。直接呼叫 `ChatModel.call(Prompt)` 時，提示必須攜帶模型所預期的具體型別之完全建構好的 `ChatOptions` 執行個體（*例如* `AnthropicChatModel` 需使用 `AnthropicChatOptions`）。`ChatModel` ***不會*** 合併 options：如果 `Prompt.getOptions()` 非空，則如實使用它；如果為 `null`，則改用模型自身的預設 options。在 `ChatModel` 層級不會發生部分合併。
:::

#### 從公用 API 中移除 `buildRequestPrompt` {#_buildrequestprompt_removed_from_public_api}

`buildRequestPrompt` 方法不再是公用 API 的一部分。
它先前是因疏忽而公開的，現已還原為其 private 或 package-private 可見性。

### OpenAI Java SDK 轉移 {#_openai_java_sdk_transition}

Spring AI 在 `spring-ai-openai` 模組中，底層針對所有 OpenAI 模型（Chat、Embeddings、Image、Audio Speech、Audio Transcription 和 Moderation）改用官方的 `openai-java` SDK。

轉移過程應該是無縫的，對於 `spring-ai-openai` 模組的現有使用者來說，***預計不會有重大破壞性變更***。
所有屬性（以 `spring.ai.openai.*` 為前綴）、builder 和 options 均完全保留。現有的 `extraBody` 設定參數會透明地對應至 `openai-java` SDK 中底層的 `additionalBodyProperties`。

#### `spring-ai-azure-openai` 模組移除 {#_spring_ai_azure_openai_module_removal}

`spring-ai-azure-openai` 模組（及其關聯的 Spring Boot starter `spring-ai-starter-model-azure-openai` 和自動設定 `spring-ai-autoconfigure-model-azure-openai`）已從 Spring AI 中***移除***。

現有使用者應改用 `spring-ai-openai` 模組（及相關的 starter 與自動設定），並相應調整類別名稱（例如移除 `Azure` 前綴）和設定屬性。

#### `spring-ai-openai-sdk` 模組移除 {#_spring_ai_openai_sdk_module_removal}

`spring-ai-openai-sdk` 模組（及其關聯的 Spring Boot starter `spring-ai-starter-model-openai-sdk` 和自動設定 `spring-ai-autoconfigure-model-openai-sdk`）已從 Spring AI 中***移除***。

現有使用者應改用 `spring-ai-openai` 模組（及相關的 starter 與自動設定），並相應調整類別名稱（例如移除 `Sdk` 後綴）和設定屬性。

#### `spring-ai-oci-genai` 模組移除 {#_spring_ai_oci_genai_module_removal}

相關模組現在可以在 [github.com/oracle/spring-cloud-oracle/tree/main/spring-ai-oracle](https://github.com/oracle/spring-cloud-oracle/tree/main/spring-ai-oracle) 找到。

### MCP Java SDK 升級至 2.0.0 {#_mcp_java_sdk_upgraded_to_2_0_0}

Spring AI 2.0.0 將 MCP Java SDK 從 `1.1.x` 升級至 `2.0.0`。此版本在 SDK 層級引入了若干重大變更，可能會影響直接與 MCP 型別互動的應用程式。

#### 伺服器端工具輸入驗證預設啟用 {#_server_side_tool_input_validation_enabled_by_default}

MCP 伺服器現在會在呼叫工具處理常式之前，根據工具的 JSON 結構結構定義驗證傳入的工具引數。
驗證失敗會產生帶有 `isError=true` 和描述性錯誤訊息的 `CallToolResult`。

##### 影響 {#_impact_48}

先前接受寬鬆型別或遺漏工具引數的現有 MCP 伺服器，現在可能會向傳送不合規引數的用戶端傳回驗證錯誤。

##### 遷移 {#_migration_46}

請確保您的工具定義帶有準確的 JSON 結構結構定義，且所有用戶端均傳送符合規範的引數。
若要停用驗證並還原 2.0 之前的行為，請在伺服器 builder 上設定 `validateToolInputs(false)`：

```java
McpServer.sync(transportProvider)
    .validateToolInputs(false)
    .tool(myTool, handler)
    .build();
```

::: info
使用 `@McpTool` 註解時，Spring AI 會自動從方法參數產生 JSON 結構結構定義。這些結構定義與內建驗證器相容，不需要採取額外動作。
:::

#### `Tool.inputSchema` 從 `JsonSchema` 變更為 `Map<String, Object>` {#_tool_inputschema_changed_from_jsonschema_to_map}

`McpSchema.Tool.inputSchema()`（以及 `outputSchema()`）現在傳回 `Map<String, Object>`，而非先前的 `JsonSchema` record。
這允許任意 JSON Schema 方言語法關鍵字（`$ref`、`unevaluatedProperties`、廠商擴充）在往返過程中不被修剪。

##### 影響 {#_impact_49}

將 `tool.inputSchema()` 作為 `JsonSchema` 物件使用的程式碼將無法通過編譯。

##### 遷移 {#_migration_47}

切換至 `Map<String, Object>`：

```java
// 修改前
McpSchema.JsonSchema schema = tool.inputSchema();

// 修改後
Map<String, Object> schema = tool.inputSchema();
```

透過 `McpSchema.Tool.Builder` 建構工具時，已棄用的 `inputSchema(JsonSchema)` 幫助程式仍可用於向後相容，但建議改用 `inputSchema(Map)` 或 `inputSchema(McpJsonMapper, String)`。

::: info
使用 `@McpTool` 註解或 Spring AI 的 `SyncMcpToolProvider` / `AsyncMcpToolProvider` 的應用程式不受影響 — Spring AI 會在內部處理結構結構定義產生。
:::

#### 從 HTTP Client 傳輸中移除 `Builder.customizeRequest()` {#_builder_customizerequest_removed_from_http_client_transports}

已棄用的 `Builder.customizeRequest()` 方法已從 `HttpClientSseClientTransport.Builder` 和 `HttpClientStreamableHttpTransport.Builder` 中移除。

##### 影響 {#_impact_50}

直接在這些 builder 型別上呼叫 `.customizeRequest()` 的任何程式碼都將無法編譯。

##### 遷移 {#_migration_48}

將 `customizeRequest()` 取代為 `httpRequestCustomizer()`（同步）或 `asyncHttpRequestCustomizer()`（非同步）：

```java
// 修改前
HttpClientSseClientTransport.builder(baseUrl)
    .customizeRequest(req -> req.header("Authorization", "Bearer token"))
    .build();

// 修改後
HttpClientSseClientTransport.builder(baseUrl)
    .httpRequestCustomizer(req -> req.header("Authorization", "Bearer token"))
    .build();
```

::: info
如果您已經遷移至 `McpClientCustomizer<B>` API，則無需進一步動作。
:::

#### 密封 MCP Schema 介面已解除密封 {#_sealed_mcp_schema_interfaces_removed}

以下介面不再是 `sealed`：
`McpSchema.JSONRPCMessage`、`McpSchema.Request`、`McpSchema.Result`、`McpSchema.Notification`、
`McpSchema.ResourceContents`、`McpSchema.CompleteReference` 和 `McpSchema.Content`。

##### 影響 {#_impact_51}

針對這些型別、且依賴密封階層結構以確保完整性的窮舉 `switch` 運算式，在沒有 `default` 分支的情況下將無法再通過編譯。

##### 遷移 {#_migration_49}

為針對這些型別的任何窮舉 `switch` 新增 `default` 分支：

```java
// 修改前（當 McpSchema.Content 為密封時不需要 default）
String text = switch (content) {
    case McpSchema.TextContent tc   -> tc.text();
    case McpSchema.ImageContent ic  -> "[image]";
    case McpSchema.EmbeddedResource er -> "[resource]";
};

// 修改後
String text = switch (content) {
    case McpSchema.TextContent tc   -> tc.text();
    case McpSchema.ImageContent ic  -> "[image]";
    case McpSchema.EmbeddedResource er -> "[resource]";
    default -> throw new IllegalArgumentException("未知的內容型別：" + content);
};
```

::: info
此變更不太可能影響大多數透過註解或 Spring AI 高階抽象與 MCP 互動的 Spring AI 使用者。
:::

### `Usage` 上的統一快取使用量指標 {#_unified_cache_usage_metrics_on_usage}

`org.springframework.ai.chat.metadata.Usage` 介面增加了兩個預設方法：`getCacheReadInputTokens()` 與 `getCacheWriteInputTokens()`。當提供者未回報值時，兩者均傳回 `null`。

Anthropic、Bedrock Converse、OpenAI 和 Google GenAI 會填入它們：Anthropic 和 Bedrock 在雙向均填入，OpenAI 和 Google 僅針對快取讀取填入。

先前透過強制轉型為原生型別或讀取提供者專屬元資料金鑰來取得這些數值的程式碼，現在可以切換至介面方法。範例請參閱[提示快取使用量指標](./api/usage-handling.md#_prompt_cache_usage_metrics)。

### Anthropic 模組 {#_anthropic_module}

`spring-ai-anthropic` 現在建構於 `com.anthropic:anthropic-java` 之上，而非手刻的 `RestClient` / `WebClient` 實作。

對於大多數應用程式而言，此變更是透明的。Maven 構件、`spring.ai.anthropic.*` 設定以及 `AnthropicChatModel` / `AnthropicChatOptions` / `ChatClient` API 均予以保留，且透過 `ChatClient` 或 `ChatModel.call(Prompt)` 呼叫的程式碼無需更新。

從 `org.springframework.ai.anthropic.api` 匯入、使用 `AnthropicApi` 引數建構 `AnthropicChatModel`，或依賴舊版 `maxTokens` 預設值的程式碼則需要注意。

#### 影響 {#_impact_52}

- `org.springframework.ai.anthropic.api.AnthropicApi` 及其所有巢狀 record 型別（`ChatCompletionRequest`、`ContentBlock`、`Tool`、`ToolChoice*`、串流事件 record）已不復存在。參照這些型別的程式碼將無法編譯。
- 公用建構函式 `AnthropicChatModel(AnthropicApi, AnthropicChatOptions, …)` 已不復存在。請使用 `AnthropicChatModel.builder()`。
- `AnthropicChatOptions#maxTokens` 預設為 `4096` 而非 `500`。觸及舊上限的回應現在將執行更長時間，並產生相應更高的權杖使用量。
- `AnthropicCacheOptions`、`AnthropicCacheStrategy`、`AnthropicCacheTtl`、`CacheBreakpointTracker` 和 `CacheEligibilityResolver` 已移出 `api`（以及 `api.utils`），進入根套件 `org.springframework.ai.anthropic`。
- `AnthropicCacheType`、`StreamHelper` 和 `metadata.AnthropicRateLimit` 已被移除；直接使用等效的 SDK 型別（`CacheControlEphemeral`、`AsyncStreamResponse<RawMessageStreamEvent>`、`RateLimitException`）。
- `CitationDocument` 更名為 `AnthropicCitationDocument`。
- `com.anthropic:anthropic-java` 傳遞性地將 `com.squareup.okhttp3:okhttp` 帶入類別路徑中。

#### 遷移 {#_migration_50}

更新已移動的快取與引文類別的匯入路徑：

| 修改前 | 修改後 |
| --- | --- |
| `org.springframework.ai.anthropic.api.AnthropicCacheOptions` | `org.springframework.ai.anthropic.AnthropicCacheOptions` |
| `org.springframework.ai.anthropic.api.AnthropicCacheStrategy` | `org.springframework.ai.anthropic.AnthropicCacheStrategy` |
| `org.springframework.ai.anthropic.api.AnthropicCacheTtl` | `org.springframework.ai.anthropic.AnthropicCacheTtl` |
| `org.springframework.ai.anthropic.api.utils.CacheBreakpointTracker` | `org.springframework.ai.anthropic.CacheBreakpointTracker` |
| `org.springframework.ai.anthropic.api.utils.CacheEligibilityResolver` | `org.springframework.ai.anthropic.CacheEligibilityResolver` |
| `org.springframework.ai.anthropic.api.CitationDocument` | `org.springframework.ai.anthropic.AnthropicCitationDocument` |

`AnthropicCacheStrategy` (`NONE`、`TOOLS_ONLY`、`SYSTEM_ONLY`、`SYSTEM_AND_TOOLS`、`CONVERSATION_HISTORY`) 與 `AnthropicCacheTtl` (`FIVE_MINUTES`、`ONE_HOUR`) 保留相同的列舉值。

將直接建構函式用法替換為 builder：

```java
// 修改前
AnthropicApi anthropicApi = new AnthropicApi(apiKey);
AnthropicChatModel chatModel = new AnthropicChatModel(anthropicApi, options);

// 修改後
AnthropicChatModel chatModel = AnthropicChatModel.builder()
    .apiKey(apiKey)
    .defaultOptions(options)
    .build();
```

如果您依賴 `500` 權杖的預設值來限制成本，請明確進行設定：

```java
AnthropicChatOptions.builder()
    .maxTokens(500)
    // ...
    .build();
```

其餘內容請參閱[將 Anthropic 模組遷移至官方 Java SDK](./api/chat/anthropic-migration.md)：直接存取 SDK、串流行為、提示快取、引文以及已移除的型別。

#### 新增 Chat Options {#_new_chat_options}

`spring-ai-anthropic` 也增加了四個新的聊天選項。各選項的完整參考位於 [Anthropic Chat](./api/chat/anthropic-chat.md)；重點摘要如下：

| 選項 | 新增內容 |
| --- | --- |
| 思考顯示 (Thinking display) | 在 `thinkingEnabled` / `thinkingAdaptive` builder 上提供 `Display.SUMMARIZED` 和 `Display.OMITTED`，讓 Claude 可以使用思考預算而無需呈現完整的推論過程。 |
| 服務層級 (Service tier) | 針對 Anthropic 的優先容量層級提供 `AnthropicServiceTier.AUTO` / `STANDARD_ONLY`。屬性為 `spring.ai.anthropic.chat.service-tier`。 |
| 內建網路搜尋 | `AnthropicWebSearchTool` 允許 Claude 在請求期間搜尋網路。屬性位於 `spring.ai.anthropic.chat.web-search-tool.*` 下。 |
| 推論地理位置 (Inference geo) | `inferenceGeo("us")` 或 `inferenceGeo("eu")` 用於資料落地路由。屬性為 `spring.ai.anthropic.chat.inference-geo`。 |

::: info
如果您是從 `1.1.x`（或 `1.0.x`）升級，請參閱[將 Anthropic 模組遷移至官方 Java SDK](./api/chat/anthropic-migration.md) 以取得完整的 `RestClient` → SDK 轉移指南。
:::

### MCP 註解移入 Spring AI {#_mcp_annotations_migrated_into_spring_ai}

外部程式庫 `org.springaicommunity:mcp-annotations` 已作為 `mcp-annotations` 模組的相依項被移除。
其類別現在作為 Spring AI 本身的一部分存在於新的套件結構下。

#### 影響 {#_impact_53}

- 所有 MCP 註解和提供者類別都具有新的完整限定名稱。
- Spring AI 不再傳遞提供 `org.springaicommunity:mcp-annotations` 構件。
- 從 `org.springaicommunity.mcp.*` 匯入的任何程式碼都將無法通過編譯。

#### 套件更名 {#_package_rename}

| 舊套件 | 新套件 |
| --- | --- |
| `org.springaicommunity.mcp.annotation.*` | `org.springframework.ai.mcp.annotation.*` |
| `org.springaicommunity.mcp.method.*` | `org.springframework.ai.mcp.annotation.method.*` |
| `org.springaicommunity.mcp.provider.*` | `org.springframework.ai.mcp.annotation.provider.*` |

#### 遷移 {#_migration_51}

更新您應用程式程式碼中的所有 import：

```java
// 修改前
import org.springaicommunity.mcp.annotation.McpTool;
import org.springaicommunity.mcp.annotation.McpPrompt;
import org.springaicommunity.mcp.annotation.McpResource;
import org.springaicommunity.mcp.annotation.McpSampling;
import org.springaicommunity.mcp.provider.tool.SyncMcpToolProvider;
import org.springaicommunity.mcp.provider.prompt.AsyncMcpPromptProvider;

// 修改後
import org.springframework.ai.mcp.annotation.McpTool;
import org.springframework.ai.mcp.annotation.McpPrompt;
import org.springframework.ai.mcp.annotation.McpResource;
import org.springframework.ai.mcp.annotation.McpSampling;
import org.springframework.ai.mcp.annotation.provider.tool.SyncMcpToolProvider;
import org.springframework.ai.mcp.annotation.provider.prompt.AsyncMcpPromptProvider;
```

如果您將 `org.springaicommunity:mcp-annotations` 宣告為直接的 Maven 或 Gradle 相依性，請將其移除 — 這些類別現在由 Spring AI 的 `spring-ai-mcp-annotations` 模組提供。

#### 使用 OpenRewrite 進行自動遷移 {#_automated_migration_with_openrewrite}

您可以使用提供的 OpenRewrite 配方自動執行所有 import 和相依性變更。

從命令列套用 [`migrate-to-2-0-0-M3.yaml`](https://github.com/spring-projects/spring-ai/blob/main/src/rewrite/migrate-to-2-0-0-M3.yaml) 配方：

```shell
mvn org.openrewrite.maven:rewrite-maven-plugin:6.32.0:run \
  -Drewrite.configLocation=https://raw.githubusercontent.com/spring-projects/spring-ai/refs/heads/main/src/rewrite/migrate-to-2-0-0-M3.yaml \
  -Drewrite.activeRecipes=org.springframework.ai.migration.M3MigrateMcpAnnotations \
  -Dmaven.compiler.failOnError=false
```

該配方會自動執行兩項變更：

1. ***移除*** `org.springaicommunity:mcp-annotations` Maven 相依性。
2. ***改寫*** `.java` 檔案中的所有 `import` 陳述式，使其指向新的 `org.springframework.ai.mcp.annotation.*` 套件。

若要一次執行所有 M3 遷移，請使用總括配方 — 請參閱 [run-all-m3-migrations](#run-all-m3-migrations)。

### MCP Spring Transport 模組移至 Spring AI {#_mcp_spring_transport_modules_moved_to_spring_ai}

`mcp-spring-webflux` 和 `mcp-spring-webmvc` 傳輸模組不再由 MCP Java SDK 提供。從 Spring AI 2.0 開始，它們成為 Spring AI 專案本身的一部分。

#### 影響 {#_impact_54}

- 兩個構件的 Maven group ID 均已變更。
- 所有 Spring 專屬傳輸類別的 Java 套件名稱均已變更。
- MCP Java SDK 版本需求已從 `0.18.x` 提升至 `1.0.x`。

#### Maven 相依性 Group ID 變更 {#_maven_dependency_group_id_change}

**修改前**

```xml
<dependency>
    <groupId>io.modelcontextprotocol.sdk</groupId>
    <artifactId>mcp-spring-webflux</artifactId>
</dependency>

<dependency>
    <groupId>io.modelcontextprotocol.sdk</groupId>
    <artifactId>mcp-spring-webmvc</artifactId>
</dependency>
```

**修改後**

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>mcp-spring-webflux</artifactId>
</dependency>

<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>mcp-spring-webmvc</artifactId>
</dependency>
```

::: info
使用 `spring-ai-bom` 或 Spring AI MCP starter（`spring-ai-starter-mcp-server-webflux`、`spring-ai-starter-mcp-server-webmvc`、`spring-ai-starter-mcp-client-webflux`）時，***不需要指定明確版本*** — BOM 會自動管理它。
:::

#### Java 套件遷移 {#_java_package_relocation}

所有 Spring 專屬的傳輸類別均已移至 `org.springframework.ai` 套件。

**伺服器傳輸**

| 類別 | 舊套件 | 新套件 |
| --- | --- | --- |
| `WebFluxSseServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webflux.transport` |
| `WebFluxStreamableServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webflux.transport` |
| `WebFluxStatelessServerTransport` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webflux.transport` |
| `WebMvcSseServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webmvc.transport` |
| `WebMvcStreamableServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webmvc.transport` |
| `WebMvcStatelessServerTransport` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webmvc.transport` |

**用戶端傳輸**

| 類別 | 舊套件 | 新套件 |
| --- | --- | --- |
| `WebFluxSseClientTransport` | `io.modelcontextprotocol.client.transport` | `org.springframework.ai.mcp.client.webflux.transport` |
| `WebClientStreamableHttpTransport` | `io.modelcontextprotocol.client.transport` | `org.springframework.ai.mcp.client.webflux.transport` |

#### 遷移 {#_migration_52}

更新您的 Java import：

```java
// 修改前
import io.modelcontextprotocol.server.transport.WebFluxSseServerTransportProvider;
import io.modelcontextprotocol.server.transport.WebMvcSseServerTransportProvider;
import io.modelcontextprotocol.client.transport.WebFluxSseClientTransport;
import io.modelcontextprotocol.client.transport.WebClientStreamableHttpTransport;

// 修改後
import org.springframework.ai.mcp.server.webflux.transport.WebFluxSseServerTransportProvider;
import org.springframework.ai.mcp.server.webmvc.transport.WebMvcSseServerTransportProvider;
import org.springframework.ai.mcp.client.webflux.transport.WebFluxSseClientTransport;
import org.springframework.ai.mcp.client.webflux.transport.WebClientStreamableHttpTransport;
```

::: info
如果您完全依賴透過 Spring AI starter 進行的 Spring Boot 自動設定，***則無需進行 Java 程式碼變更***。只需按上述說明更新您的 `pom.xml`/`build.gradle` 相依性座標即可。
:::

完整的 MCP 傳輸遷移參考請參閱[升級至 Spring AI 2.0](./api/mcp/mcp-overview.md#_upgrading_to_spring_ai_2_0)。

#### 使用 OpenRewrite 進行自動遷移 {#_automated_migration_with_openrewrite_2}

您可以使用提供的 OpenRewrite 配方自動執行所有 Maven 相依性和 Java import 變更：

```shell
mvn org.openrewrite.maven:rewrite-maven-plugin:6.32.0:run \
  -Drewrite.configLocation=https://raw.githubusercontent.com/spring-projects/spring-ai/refs/heads/main/src/rewrite/migrate-to-2-0-0-M3.yaml \
  -Drewrite.activeRecipes=org.springframework.ai.migration.M3MigrateMcpSpringTransports \
  -Dmaven.compiler.failOnError=false
```

::: warning
如果您的專案宣告了 `io.modelcontextprotocol.sdk:mcp-spring-webflux` 或 `mcp-spring-webmvc` **且沒有** 明確的 `<version>`（版本由 BOM 管理），Maven 將拒絕剖析 `pom.xml`，且配方將永遠無法執行。
請先修補這些檔案，然後再執行 OpenRewrite：
:::

```shell
# 步驟 1 – 直接修補 groupId，以便 Maven 可以載入模組
find . -name "pom.xml" -print0 \
  | xargs -0 perl -i -0pe \
    's{<groupId>io\.modelcontextprotocol\.sdk</groupId>(\s+)<artifactId>mcp-spring-webflux</artifactId>}{<groupId>org.springframework.ai</groupId>$1<artifactId>mcp-spring-webflux</artifactId>}g;
     s{<groupId>io\.modelcontextprotocol\.sdk</groupId>(\s+)<artifactId>mcp-spring-webmvc</artifactId>}{<groupId>org.springframework.ai</groupId>$1<artifactId>mcp-spring-webmvc</artifactId>}g'

# 步驟 2 – 執行 OpenRewrite 以遷移 Java import 和其餘 POM 變更
mvn org.openrewrite.maven:rewrite-maven-plugin:6.32.0:run \
  -Drewrite.configLocation=https://raw.githubusercontent.com/spring-projects/spring-ai/refs/heads/main/src/rewrite/migrate-to-2-0-0-M3.yaml \
  -Drewrite.activeRecipes=org.springframework.ai.migration.M3MigrateMcpSpringTransports \
  -Dmaven.compiler.failOnError=false
```

若要一次執行所有 M3 遷移，請使用總括配方 — 請參閱 [run-all-m3-migrations](#run-all-m3-migrations)。

### MCP Client Customizer API 整合 {#_mcp_client_customizer_api_consolidated}

`McpAsyncClientCustomizer` 和 `McpSyncClientCustomizer` 已被移除，並由單一泛型介面 `McpClientCustomizer<B>` 取代。

#### 影響 {#_impact_55}

- `McpAsyncClientCustomizer` 已不復存在 — 任何實作它的 bean 都會發生編譯錯誤。
- `McpSyncClientCustomizer` 已不復存在 — 任何實作它的 bean 都會發生編譯錯誤。
- `McpSyncClientConfigurer` 與 `McpAsyncClientConfigurer` 建構函式現在接受 `List<McpClientCustomizer<…>>`，而非舊的特定型別清單。
- 在基於 HttpClient 的傳輸自動設定中（`SseHttpClientTransportAutoConfiguration`、`StreamableHttpHttpClientTransportAutoConfiguration`），SDK 層級的 `McpSyncHttpClientRequestCustomizer` 和 `McpAsyncHttpClientRequestCustomizer` bean ***不再被套用***。傳輸層級的自訂現在分別透過 `McpClientCustomizer<HttpClientSseClientTransport.Builder>` 和 `McpClientCustomizer<HttpClientStreamableHttpTransport.Builder>` 進行。

#### 遷移 {#_migration_53}

將您的 customizer bean 替換為新的泛型介面，並以您需要的 spec 或 builder 型別進行參數化：

```java
// 修改前
@Bean
public McpSyncClientCustomizer mySyncCustomizer() {
    return (name, spec) -> spec.requestTimeout(Duration.ofSeconds(30));
}

@Bean
public McpAsyncClientCustomizer myAsyncCustomizer() {
    return (name, spec) -> spec.requestTimeout(Duration.ofSeconds(30));
}

// 修改後
@Bean
public McpClientCustomizer<McpClient.SyncSpec> mySyncCustomizer() {
    return (name, spec) -> spec.requestTimeout(Duration.ofSeconds(30));
}

@Bean
public McpClientCustomizer<McpClient.AsyncSpec> myAsyncCustomizer() {
    return (name, spec) -> spec.requestTimeout(Duration.ofSeconds(30));
}
```

針對 HttpClient 傳輸自訂（先前透過 `McpSyncHttpClientRequestCustomizer` / `McpAsyncHttpClientRequestCustomizer` 完成）：

```java
// 修改前
@Bean
public McpSyncHttpClientRequestCustomizer myRequestCustomizer() {
    return requestBuilder -> requestBuilder.header("Authorization", "Bearer token");
}

// 修改後
@Bean
public McpClientCustomizer<HttpClientSseClientTransport.Builder> mySseTransportCustomizer() {
    return (name, builder) -> builder.httpRequestCustomizer(
        req -> req.header("Authorization", "Bearer token")
    );
}
```

#### 使用 OpenRewrite 進行自動遷移 {#_automated_migration_with_openrewrite_3}

您可以使用提供的 OpenRewrite 配方自動執行 import 和型別變更：

```shell
mvn org.openrewrite.maven:rewrite-maven-plugin:6.32.0:run \
  -Drewrite.configLocation=https://raw.githubusercontent.com/spring-projects/spring-ai/refs/heads/main/src/rewrite/migrate-to-2-0-0-M3.yaml \
  -Drewrite.activeRecipes=org.springframework.ai.migration.M3MigrateMcpClientCustomizer \
  -Dmaven.compiler.failOnError=false
```

該配方會自動執行以下變更：

1. ***替換*** `McpAsyncClientCustomizer` 和 `McpSyncClientCustomizer` 的匯入為 `McpClientCustomizer`，並新增所需的 `import io.modelcontextprotocol.client.McpClient;`。
2. 將 `implements McpAsyncClientCustomizer` ***改寫*** 為 `implements McpClientCustomizer<McpClient.AsyncSpec>`。
3. 將 `implements McpSyncClientCustomizer` ***改寫*** 為 `implements McpClientCustomizer<McpClient.SyncSpec>`。
4. ***改寫*** 所有其餘用法（傳回型別、變數宣告、參數型別）。

::: info
傳輸自動設定不再套用 `McpSyncHttpClientRequestCustomizer` 和 `McpAsyncHttpClientRequestCustomizer` bean。它們遷移至 `McpClientCustomizer<TransportBuilder>` 需要手動步驟 — 目標 builder 型別取決於您正在設定的傳輸（SSE 還是 Streamable HTTP）。
:::

若要一次執行所有 M3 遷移，請使用總括配方 — 請參閱 [run-all-m3-migrations](#run-all-m3-migrations)。

### MCP WebMvc 傳輸標頭正規化為小寫 {#_mcp_webmvc_transport_headers_normalized_to_lowercase}

在 `WebMvcSseServerTransportProvider`、`WebMvcStatelessServerTransport` 和 `WebMvcStreamableServerTransportProvider` 中，傳遞給 `securityValidator.validateHeaders(headers)` 的 `Map<String, List<String>>` 現在將所有標頭名稱均正規化為***小寫***。

先前，標頭名稱以其原始的 HTTP 大小寫傳遞（例如 `"Authorization"`、`"Content-Type"`）。現在它們一律為小寫（例如 `"authorization"`、`"content-type"`）。

#### 影響 {#_impact_56}

按大小寫混合名稱查詢標頭的自訂 `ServerTransportSecurityValidator` 實作將會靜默找不到它們。

#### 遷移 {#_migration_54}

更新您的 `ServerTransportSecurityValidator` 中的所有標頭名稱查詢以使用小寫鍵：

```java
// 修改前
public void validateHeaders(Map<String, List<String>> headers) {
    List<String> authHeader = headers.get("Authorization");
    // ...
}

// 修改後
public void validateHeaders(Map<String, List<String>> headers) {
    List<String> authHeader = headers.get("authorization");
    // ...
}
```

### 對話歷程記錄已從 ToolContext 中移除 {#_conversation_history_removed_from_toolcontext}

對話歷程記錄不再自動新增至 `ToolContext`。常數 `TOOL_CALL_HISTORY` 和方法 `getToolCallHistory()` 已從 `ToolContext` 類別中移除。

#### 影響 {#_impact_57}

- `ToolContext.TOOL_CALL_HISTORY` 常數已不復存在
- `ToolContext.getToolCallHistory()` 方法已不復存在
- 對話歷程記錄不再自動填入 `ToolContext` 中

#### 為何進行此變更？ {#_why_this_change}

1. ***記憶體效率***：防止在長對話中出現無限制的記憶體增長
2. ***關注點分離***：工具應對其參數進行操作，而不是管理對話狀態
3. ***架構對齊***：對話上下文屬於 advisor 層級，而非工具執行層級

#### 遷移 {#_migration_55}

如果您的應用程式需要管理對話歷程記錄，請使用 `ToolCallingAdvisor`：

**使用 ToolCallingAdvisor 管理對話歷程記錄**

```java
ChatClient chatClient = ChatClient.builder()
    .defaultAdvisors(
        ToolCallingAdvisor.builder()
            .conversationHistoryEnabled(true)  // 完整歷程記錄（預設）
            .build()
    )
    .build();
```

***ToolCallingAdvisor 的運作方式：***

`ToolCallingAdvisor` 在 advisor 層級管理對話歷程記錄：

- ***conversationHistoryEnabled=true***（預設）：在工具呼叫反覆運算之間維護並向 LLM 傳送完整的對話歷程記錄，讓 LLM 能夠結合完整上下文綜合結果
- ***conversationHistoryEnabled=false***：僅向 LLM 傳送最近的工具回應（當 ChatMemory advisor 單獨管理歷程記錄時很有用）

***重點：*** 對話歷程記錄由 **LLM** 用於理解上下文並組織回答，而非由**工具**本身使用。工具僅接收其輸入參數以及您明確提供的任何自訂上下文。

***工具中的自訂上下文：***

`ToolContext` 仍可用於向工具傳遞自訂的應用程式專屬資料：

**向工具傳遞自訂上下文**

```java
ChatResponse response = chatClient.prompt()
    .user("舊金山的天氣如何？")
    .toolContext(Map.of("userId", "user123", "apiKey", "secret"))
    .call()
    .chatResponse();
```

***流程範例：***

1. 使用者提問："舊金山和洛杉磯的天氣如何？"
2. LLM 請求工具呼叫：`getWeather(SF)` 與 `getWeather(LA)`
3. 工具僅使用其參數執行（無對話歷程記錄）
4. ToolCallingAdvisor 收集工具結果與對話歷程記錄
5. LLM 從 advisor 接收對話上下文並進行綜合："舊金山的天氣為 72°F，洛杉磯為 85°F"

LLM 是透過 advisor 鏈看到完整的對話，而不是透過 ToolContext。

#### 模型內部方法的存取層級變更為 private {#_the_access_level_of_model_internal_methods_changed_to_private}

- 模型類別中的所有 `internalCall` 和 `internalStream` 方法均已變更為 `private`。

##### 影響 {#_impact_58}

- 直接呼叫 `xxxModel.internalCall` 或 `xxxModel.internalStream` 方法將無法編譯。

##### 遷移 {#_migration_56}

- 將所有對 `xxxModel.internalCall` 的呼叫替換為 `xxxModel.call`。
- 將所有對 `xxxModel.internalStream` 的呼叫替換為 `xxxModel.stream`。

  ```java
  // 修改前
  ChatResponse response = model.internalCall(prompt, previousChatResponse);
  Flux<ChatResponse> responseFlux = model.internalStream(prompt, previousChatResponse);

  // 修改後
  ChatResponse response = model.call(prompt);
  Flux<ChatResponse> responseFlux = model.stream(prompt);
  ```

### OpenSearch 相依性升級 {#_opensearch_dependencies_upgraded}

OpenSearch 向量存儲庫的相依性已升級至較新版本：

- ***OpenSearch Java Client***：`2.23.0` → `3.6.0`
- ***OpenSearch Testcontainers***：`2.0.1` → `4.1.0`

#### 背景 {#_background}

為了與使用 HttpClient5 (`org.apache.httpcomponents.client5:httpclient5`) 5.6 版的 Spring Boot 4.1.x 相容，此升級是必要的。該版本的 HttpClient 包含一項 gzip 內容格式化程式破壞性變更，需要升級 OpenSearch Java Client。詳情請參閱 [OpenSearch Java PR #1851](https://github.com/opensearch-project/opensearch-java/pull/1851)。

#### 影響 {#_impact_59}

OpenSearch Java Client 3.x 引入了重大 API 變更，會影響直接與原生 OpenSearch 用戶端互動的自訂程式碼。

#### 遷移 {#_migration_57}

如果您是透過 Spring AI 的 `VectorStore` 介面使用 OpenSearch 向量存儲庫，則無需採取任何動作。升級是透明的。

***Testcontainers 類別更名***：`OpensearchContainer` → `OpenSearchContainer`（正確的駝峰式大小寫）

Spring AI 的內部實作已更新以自動處理這些變更。

### AbstractFilterExpressionConverter：doSingleValue 現在為抽象方法 {#_abstractfilterexpressionconverter_dosinglevalue_is_now_abstract}

在 `AbstractFilterExpressionConverter`（由向量存儲庫篩選運算式轉換器使用）中，方法 `doSingleValue(Object value, StringBuilder context)` 已從具體方法變更為抽象方法。擴充 `AbstractFilterExpressionConverter` 的自訂向量存儲庫實作現在必須明確實作此方法。

#### 影響 {#_impact_60}

- 任何擴充 `AbstractFilterExpressionConverter` 且未覆寫 `doSingleValue()` 的自訂 `FilterExpressionConverter` 都將無法編譯。
- 實作必須將單一篩選值（String、Number、Boolean、Date 等）轉換為目標格式，並附加至提供的 `StringBuilder` 上下文中。

#### 遷移 {#_migration_58}

在您的自訂轉換器中實作 `doSingleValue(Object value, StringBuilder context)`。您可以使用提供的靜態幫助程式方法：

- ***基於 JSON 的篩選條件***（例如 PostgreSQL JSONPath、Neo4j Cypher、Weaviate）：使用 `emitJsonValue(Object value, StringBuilder context)` 序列化數值，並進行正確的引用與轉義。
- ***基於 Lucene 的篩選條件***（例如 Elasticsearch、OpenSearch、GemFire）：針對字串值使用 `emitLuceneString(String value, StringBuilder context)`，並根據存儲庫的查詢語法處理其他型別（數字、布林值、日期）。
- ***其他格式***：實作您自己的邏輯並將結果附加至 `context`。

::: info
架構在呼叫 `doSingleValue` 之前會將值正規化（例如將 ISO 日期字串轉換為 `Date`），因此您的實作接收到的是已經正規化的值。如果您需要在標準流程之外建立運算式時進行相同的正規化，可以使用靜態幫助程式 `normalizeDateString(Object)`。
:::

### MongoDB 聊天記憶體訊息排序修復 {#_mongodb_chat_memory_message_ordering_fixed}

`MongoChatMemoryRepository` 已修復，現在按照傳送訊息的順序（由舊至新）傳回訊息，與所有其他聊天記憶體儲存庫實作相符。先前，它錯誤地按相反順序（由新至舊）傳回訊息，破壞了 LLM 的對話流程。

#### 影響 {#_impact_61}

如果您的應用程式先前使用 `MongoChatMemoryRepository` 且對錯誤的排序進行了解決方案處理（例如在檢索後反轉訊息），您將需要移除該臨時因應措施。

##### 遷移 {#_migration_59}

移除從 MongoDB 聊天記憶體檢索後反轉訊息順序的任何程式碼：

```java
// 修改前（針對錯誤的暫時解決方案）：
List<Message> messages = chatMemoryRepository.findByConversationId(conversationId);
Collections.reverse(messages); // 移除此臨時處理
 
// 修改後（正確的排序）：
List<Message> messages = chatMemoryRepository.findByConversationId(conversationId);
// 訊息現在按時間順序正確排列
```

現在，所有聊天記憶體存儲庫都一致地按傳送訊息的順序（由舊至新）傳回訊息，這是 LLM 對話歷程記錄的預期格式。

### 開發階段服務 (Development-time Services) {#_development_time_services}

- MongoDB Atlas 的 Docker Compose 和 Testcontainers 支援現在由 Spring Boot MongoDB 模組原生提供。遷移過程應該是透明的，不需要任何程式碼更改。在相依性方面，您不再需要匯入 `org.springframework.ai:spring-ai-spring-boot-testcontainers`。只需依賴 `org.springframework.boot:spring-boot-testcontainers` 即可。

### 預設溫度設定已移除 {#_default_temperature_configuration_removed}

Spring AI 不再為聊天模型自動設定屬性提供預設溫度值。先前，Spring AI 為大多數聊天模型設定了 `0.7` 的預設溫度。該預設值已被移除，以便使用各個 AI 提供者的原生預設溫度。

#### 影響 {#_impact_62}

如果您的應用程式沒有明確設定溫度值，且依賴 Spring AI 的預設值 `0.7`，升級後您可能會注意到行為有所不同。實際的預設值現在將由每個 AI 提供者的 API 決定，具體可能有所不同：

- 某些提供者預設為 `1.0`
- 某些提供者預設為 `0.7`
- 某些提供者具有模型專屬的預設值

#### 遷移 {#_migration_60}

如果您想維持先前的行為，請在設定中明確設定溫度：

```properties
# OpenAI 範例
spring.ai.openai.chat.temperature=0.7

# 僅適用於 Spring AI 2.1.0 之前的 Anthropic；升級至 2.1.0 時請移除此屬性。
spring.ai.anthropic.chat.temperature=0.7

# Azure OpenAI 範例
spring.ai.azure.openai.chat.temperature=0.7
```

或在建構請求時透過程式碼進行設定：

```java
ChatResponse response = chatModel.call(
    new Prompt("您的提示文字",
        OpenAiChatOptions.builder()
            .temperature(0.7)
            .build()));
```

## 升級至 1.1.0-RC1 {#upgrading-to-1-1-0-RC1}

### 重大變更 {#_breaking_changes}

#### 文字轉語音 (TTS) API 遷移 {#_text_to_speech_tts_api_migration}

OpenAI 文字轉語音實作已從提供者專屬類別遷移至共用介面。這使得編寫可在多個 TTS 提供者（OpenAI、ElevenLabs 和未來的提供者）之間運作的可移植程式碼成為可能。

##### 已移除的類別 {#_removed_classes}

以下已棄用的類別已從 `org.springframework.ai.openai.audio.speech` 套件中移除：

- `SpeechModel` → 改用 `TextToSpeechModel`（來自 `org.springframework.ai.audio.tts`）
- `StreamingSpeechModel` → 改用 `StreamingTextToSpeechModel`（來自 `org.springframework.ai.audio.tts`）
- `SpeechPrompt` → 改用 `TextToSpeechPrompt`（來自 `org.springframework.ai.audio.tts`）
- `SpeechResponse` → 改用 `TextToSpeechResponse`（來自 `org.springframework.ai.audio.tts`）
- `SpeechMessage` → 改用 `TextToSpeechMessage`（來自 `org.springframework.ai.audio.tts`）
- `Speech`（位於 `org.springframework.ai.openai.audio.speech`）→ 改用 `Speech`（來自 `org.springframework.ai.audio.tts`）

此外，為了與其他 TTS 提供者保持一致，所有 OpenAI TTS 組件中的 `speed` 參數型別已從 `Float` 變更為 `Double`。

##### 遷移步驟 {#_migration_steps}

1. ***更新 Import***：將所有來自 `org.springframework.ai.openai.audio.speech.**` 的匯入替換為 `org.springframework.ai.audio.tts.**`
2. ***更新型別參照***：將舊類別名稱的所有出現項目替換為新名稱：

   ```text
   尋找：   SpeechModel
   取代為：TextToSpeechModel

   尋找：   StreamingSpeechModel
   取代為：StreamingTextToSpeechModel

   尋找：   SpeechPrompt
   取代為：TextToSpeechPrompt

   尋找：   SpeechResponse
   取代為：TextToSpeechResponse

   尋找：   SpeechMessage
   取代為：TextToSpeechMessage
   ```

3. ***更新 Speed 參數***：從 `Float` 變更為 `Double`：

   ```text
   尋找：   .speed(1.0f)
   取代為：.speed(1.0)

   尋找：   Float speed
   取代為：Double speed
   ```

4. ***更新相依性注入***：如果您注入了 `SpeechModel`，請更新為 `TextToSpeechModel`：

   ```java
   // 修改前
   public MyService(SpeechModel speechModel) { ... }

   // 修改後
   public MyService(TextToSpeechModel textToSpeechModel) { ... }
   ```

##### 優點 {#_benefits}

- ***可移植性***：編寫一次程式碼，即可在 OpenAI、ElevenLabs 或其他 TTS 提供者之間輕鬆切換
- ***一致性***：採用與 ChatModel 及其他 Spring AI 抽象相同的模式
- ***型別安全***：透過適當的介面實作改進了型別階層結構
- ***面向未來***：新的 TTS 提供者將自動與您現有的程式碼搭配使用

##### 其他資源 {#_additional_resources}

有關包含詳細程式碼範例的全面遷移指南，請參閱：

- [OpenAI TTS 遷移指南](./api/audio/speech/openai-speech.md#_migration_guide)
- [編寫與提供者無關的 TTS 程式碼](./api/audio/speech.md#_writing_provider_agnostic_code)

## 升級至 1.0.0-SNAPSHOT {#upgrading-to-1-0-0-snapshot}

### 概觀 {#_overview}

1.0.0-SNAPSHOT 版本包含對構件 ID、套件名稱和模組結構的重大變更。本節提供使用 SNAPSHOT 版本的專屬指引。

### 新增 Snapshot 存儲庫 {#_add_snapshot_repositories}

若要使用 1.0.0-SNAPSHOT 版本，您需要在組建檔案中新增 snapshot 存儲庫。
詳細說明請參閱快速入門指南中的 [Snapshots - 新增 Snapshot 存儲庫](./getting-started.md#_snapshots_add_snapshot_repositories) 一節。

### 更新相依性管理 {#_update_dependency_management}

在組建組態中將 Spring AI BOM 版本更新為 `1.0.0-SNAPSHOT`。
有關設定相依性管理的詳細說明，請參閱快速入門指南中的[相依性管理](./getting-started.md#dependency-management)一節。

### 構件 ID、套件和模組變更 {#_artifact_id_package_and_module_changes}

1.0.0-SNAPSHOT 包含對構件 ID、套件名稱和模組結構的變更。

詳情請參閱：
- [常見構件 ID 變更](./upgrade-notes.md#common-artifact-id-changes)
- [常見套件變更](./upgrade-notes.md#common-package-changes)
- [通用模組結構](./upgrade-notes.md#common-module-structure)

## 升級至 1.0.0-RC1 {#upgrading-to-1-0-0-RC1}

您可以使用 OpenRewrite 配方自動完成升級至 1.0.0-RC1 的過程。
該配方有助於套用此版本所需的許多程式碼變更。
配方及使用說明請參閱 [Arconia Spring AI Migrations](https://github.com/arconia-io/arconia-migrations/blob/main/docs/spring-ai.md)。

### 重大變更 {#_breaking_changes_2}

#### Chat Client 與 Advisors {#_chat_client_and_advisors}

影響終端使用者程式碼的主要變更為：

- 在 `VectorStoreChatMemoryAdvisor` 中：

  - 常數 `CHAT_MEMORY_RETRIEVE_SIZE_KEY` 已更名為 `TOP_K`。
  - 常數 `DEFAULT_CHAT_MEMORY_RESPONSE_SIZE`（值：100）已更名為 `DEFAULT_TOP_K`，新的預設值為 20。

- 常數 `CHAT_MEMORY_CONVERSATION_ID_KEY` 已更名為 `CONVERSATION_ID`，並從 `AbstractChatMemoryAdvisor` 移至 `ChatMemory` 介面。請更新您的匯入以使用 `org.springframework.ai.chat.memory.ChatMemory.CONVERSATION_ID`。

##### Advisors 中的自包含範本 {#_self_contained_templates_in_advisors}

執行提示擴增的內建 advisor 已更新為使用自包含範本。其目標是讓每個 advisor 都能夠執行範本操作，而不會影響其他 advisor 中的範本和提示決策，也不會受其影響。

**如果您先前為以下 advisor 提供自訂範本，則需要更新它們以確保包含所有預期的占位符號。**

- `QuestionAnswerAdvisor` 需要包含以下占位符號的範本（請參閱[更多詳細資訊](./api/retrieval-augmented-generation.md#_questionansweradvisor)）：

  - 用於接收使用者問題的 `query` 占位符號。
  - 用於接收檢索到的上下文的 `question_answer_context` 占位符號。

- `VectorStoreChatMemoryAdvisor` 需要包含以下占位符號的範本（請參閱[更多詳細資訊](./api/chat-memory.md#_vectorstorechatmemoryadvisor)）：

  - 用於接收原始系統訊息的 `instructions` 占位符號。
  - 用於接收檢索到的對話記憶體的 `long_term_memory` 占位符號。

#### 可觀測性 (Observability) {#_observability_2}

- 重構了內容觀察，改用記錄而非追蹤 ([ca843e8](https://github.com/spring-projects/spring-ai/commit/ca843e85887aa1da6300c77550c379c103500897))

  - 將內容觀察篩選器替換為記錄處理常式
  - 重新命名設定屬性以更好地反映其用途：

    - `include-prompt` → `log-prompt`
    - `include-completion` → `log-completion`
    - `include-query-response` → `log-query-response`

  - 新增了 `TracingAwareLoggingObservationHandler` 以實現感知追蹤的記錄
  - 將 `micrometer-tracing-bridge-otel` 替換為 `micrometer-tracing`
  - 移除了基於事件的追蹤，改用直接記錄
  - 移除了對 OTel SDK 的直接相依性
  - 在觀察屬性中將 `includePrompt` 重新命名為 `logPrompt`（在 `ChatClientBuilderProperties`、`ChatObservationProperties` 和 `ImageObservationProperties` 中）

#### 聊天記憶體存儲庫模組與自動設定更名 {#_chat_memory_repository_module_and_autoconfiguration_renaming}

我們透過在整個程式碼庫中新增 repository 後綴，標準化了聊天記憶體組件的命名模式。此變更影響 Cassandra、JDBC 和 Neo4j 實作，為了提高清晰度，進一步影響了構件 ID、Java 套件名稱和類別名稱。

#### 構件 ID (Artifact IDs) {#_artifact_ids}

所有與記憶體相關的構件現在都遵循一致的模式：

- `spring-ai-model-chat-memory-**` → `spring-ai-model-chat-memory-repository-**`
- `spring-ai-autoconfigure-model-chat-memory-**` → `spring-ai-autoconfigure-model-chat-memory-repository-**`
- `spring-ai-starter-model-chat-memory-**` → `spring-ai-starter-model-chat-memory-repository-**`

#### Java 套件 {#_java_packages}

- 套件路徑現在包含 `.repository.` 部分
- 範例：`org.springframework.ai.chat.memory.jdbc` → `org.springframework.ai.chat.memory.repository.jdbc`

#### 設定類別 {#_configuration_classes}

- 主要自動設定類別現在使用 `Repository` 後綴
- 範例：`JdbcChatMemoryAutoConfiguration` → `JdbcChatMemoryRepositoryAutoConfiguration`

#### 屬性 {#_properties}

- 設定屬性已從 `spring.ai.chat.memory.<storage>…` 重新命名為 `spring.ai.chat.memory.repository.<storage>…`

***需要遷移：***
- 更新您的 Maven/Gradle 相依性以使用新的構件 ID。
- 更新任何使用了舊套件或類別名稱的匯入、類別參照或設定。

#### Message Aggregator 重構 {#_message_aggregator_refactoring}

##### 變更 {#_changes}

- `MessageAggregator` 類別已從 `spring-ai-client-chat` 模組中的 `org.springframework.ai.chat.model` 套件移動至 `spring-ai-model` 模組（相同的套件名稱）
- `aggregateChatClientResponse` 方法已從 `MessageAggregator` 中移除，並移至 `org.springframework.ai.chat.client` 套件中的新類別 `ChatClientMessageAggregator`

##### 遷移指南 {#_migration_guide}

如果您先前直接使用來自 `MessageAggregator` 的 `aggregateChatClientResponse` 方法，現在需要改用新的 `ChatClientMessageAggregator` 類別：

```java
// 修改前
new MessageAggregator().aggregateChatClientResponse(chatClientResponses, aggregationHandler);

// 修改後
new ChatClientMessageAggregator().aggregateChatClientResponse(chatClientResponses, aggregationHandler);
```

請記得新增適當的 import：

```java
import org.springframework.ai.chat.client.ChatClientMessageAggregator;
```

#### Watson {#_watson}

Watson AI 模型已被移除，因為它是基於舊的文字產生模型，該模型被認為已經過時，且目前已有新的聊天產生模型可用。
希望 Watson 能在未來的 Spring AI 版本中重新出現。

#### MoonShot 與 QianFan {#_moonshot_and_qianfan}

Moonshot 和 Qianfan 由於無法從中國境外存取，因此已被移除。它們已移至 Spring AI Community 儲存庫。

#### 已移除的向量存儲庫 {#_removed_vector_store}

- 移除了 HanaDB 向量存儲庫自動設定 ([f3b4624](https://github.com/spring-projects/spring-ai/commit/f3b46244942c5072c2e2fa89e62cde71c61bbf25))

#### 記憶體管理 {#_memory_management}

- 移除了 CassandraChatMemory 實作 ([11e3c8f](https://github.com/spring-projects/spring-ai/commit/11e3c8f9a6636d77f203968b83625d3e5694c408))
- 簡化了聊天記憶體 advisor 階層結構並移除了已棄用的 API ([848a3fd](https://github.com/spring-projects/spring-ai/commit/848a3fd31fadd07c9ba77f6dc30425389d095e9a))
- 移除了 JdbcChatMemory 中的棄用項目 ([356a68f](https://github.com/spring-projects/spring-ai/commit/356a68f15eea07a040bd27c66442472fc55e6475))
- 為求清晰重構了聊天記憶體儲存庫構件 ([2d517ee](https://github.com/spring-projects/spring-ai/commit/2d517eec5cd7ce5f88149b876ed57a06ad353e11))
- 為求清晰重構了聊天記憶體儲存庫自動設定與 Spring Boot starters ([f6dba1b](https://github.com/spring-projects/spring-ai/commit/f6dba1bf083d847cdc07888ba62746683e3d61bb))

#### 訊息與範本 API {#_message_and_template_apis}

- 移除了已棄用的 UserMessage 建構函式 ([06edee4](https://github.com/spring-projects/spring-ai/commit/06edee406978d172a1f87f4c7b255282f9d55e4c))
- 移除了已棄用的 PromptTemplate 建構函式 ([722c77e](https://github.com/spring-projects/spring-ai/commit/722c77e812f3f3ea40cf2258056fcf1578b15c62))
- 移除了 Media 中已棄用的方法 ([228ef10](https://github.com/spring-projects/spring-ai/commit/228ef10bfbfe279d7d09f2a7ba166db873372118))
- 重構了 StTemplateRenderer：將 supportStFunctions 重新命名為 validateStFunctions ([0e15197](https://github.com/spring-projects/spring-ai/commit/0e15197298c0848b78a746f3d740191e6a6aee7a))
- 在移動 TemplateRender 介面後移除了殘留的介面檔案 ([52675d8](https://github.com/spring-projects/spring-ai/commit/52675d854ccecbc702cec24c4f070520eca64938))

#### 其他 Client API 變更 {#_additional_client_api_changes}

- 移除了 ChatClient 與 Advisors 中的棄用項目 ([4fe74d8](https://github.com/spring-projects/spring-ai/commit/4fe74d886e26d52abf6f2f5545264d422a0be4b2))
- 移除了 OllamaApi 與 AnthropicApi 中的棄用項目 ([46be898](https://github.com/spring-projects/spring-ai/commit/46be8987d6bc385bf74b9296aa4308c7a8658d2f))

#### 套件結構變更 {#_package_structure_changes}

- 移除了 spring-ai-model 中的套件間循環相依性 ([ebfa5b9](https://github.com/spring-projects/spring-ai/commit/ebfa5b9b2cc2ab0d20e25dc6128c4b1c9c327f89))
- 將 MessageAggregator 移至 spring-ai-model 模組 ([54e5c07](https://github.com/spring-projects/spring-ai/commit/54e5c07428909ceec248e3bbd71e2df4b0812e49))

#### 相依性 {#_dependencies}

- 移除了 spring-ai-openai 中未使用的 json-path 相依性 ([9de13d1](https://github.com/spring-projects/spring-ai/commit/9de13d1b2fdb67219dc7afbf319ade789784f2b9))

### 行為變更 {#_behavior_changes}

#### Azure OpenAI {#_azure_openai}

- 為 Azure OpenAI 新增了具備簡潔自動設定的 Entra ID 身分識別管理 ([3dc86d3](https://github.com/spring-projects/spring-ai/commit/3dc86d33ce90ebd68ec3997a0eb4704ab7774e99))

### 一般清理 {#_general_cleanup}

- 移除了所有程式碼棄用項目 ([76bee8c](https://github.com/spring-projects/spring-ai/commit/76bee8ceb2854839f93a6c52876f50bb24219355)) 與 ([b6ce7f3](https://github.com/spring-projects/spring-ai/commit/b6ce7f3e4a7aafe6b9031043f63813dde6e73605))

## 升級至 1.0.0-M8 {#upgrading-to-1-0-0-m8}

您可以使用 OpenRewrite 配方自動完成升級至 1.0.0-M8 的過程。
該配方有助於套用此版本所需的許多程式碼變更。
配方及使用說明請參閱 [Arconia Spring AI Migrations](https://github.com/arconia-io/arconia-migrations/blob/main/docs/spring-ai.md)。

### 重大變更 {#_breaking_changes_3}

從 Spring AI 1.0 M7 升級至 1.0 M8 時，先前註冊了工具回呼的使用者遇到破壞性變更，導致工具呼叫功能靜默失敗。這具體影響了使用已棄用 `tools()` 方法的程式碼。

#### 範例 {#_example}

以下是在 M7 中可正常運作但在 M8 中不再按預期運作的程式碼範例：

```java
// 這在 M7 中有效，但在 M8 中會靜默失敗
ChatClient chatClient = new OpenAiChatClient(api)
    .tools(List.of(
        new Tool("get_current_weather", "取得給定地點的目前天氣",
            new ToolSpecification.ToolParameter("location", "城市與州，例如 San Francisco, CA", true))
    ))
    .toolCallbacks(List.of(
        new ToolCallback("get_current_weather", (toolName, params) -> {
            // 天氣擷取邏輯
            return Map.of("temperature", 72, "unit", "fahrenheit", "description", "晴天");
        })
    ));
```

#### 解決方案 {#_solution}

解決方案是改用 `toolSpecifications()` 方法，而非已棄用的 `tools()` 方法：

```java
// 這在 M8 中有效
ChatClient chatClient = new OpenAiChatClient(api)
    .toolSpecifications(List.of(
        new Tool("get_current_weather", "取得給定地點的目前天氣",
            new ToolSpecification.ToolParameter("location", "城市與州，例如 San Francisco, CA", true))
    ))
    .toolCallbacks(List.of(
        new ToolCallback("get_current_weather", (toolName, params) -> {
            // 天氣擷取邏輯
            return Map.of("temperature", 72, "unit", "fahrenheit", "description", "晴天");
        })
    ));
```

### 已移除的實作與 API {#_removed_implementations_and_apis}

#### 記憶體管理 {#_memory_management_2}

- 移除了 CassandraChatMemory 實作 ([11e3c8f](https://github.com/spring-projects/spring-ai/commit/11e3c8f9a6636d77f203968b83625d3e5694c408))
- 簡化了聊天記憶體 advisor 階層結構並移除了已棄用的 API ([848a3fd](https://github.com/spring-projects/spring-ai/commit/848a3fd31fadd07c9ba77f6dc30425389d095e9a))
- 移除了 JdbcChatMemory 中的棄用項目 ([356a68f](https://github.com/spring-projects/spring-ai/commit/356a68f15eea07a040bd27c66442472fc55e6475))
- 為求清晰重構了聊天記憶體儲存庫構件 ([2d517ee](https://github.com/spring-projects/spring-ai/commit/2d517eec5cd7ce5f88149b876ed57a06ad353e11))
- 為求清晰重構了聊天記憶體儲存庫自動設定與 Spring Boot starters ([f6dba1b](https://github.com/spring-projects/spring-ai/commit/f6dba1bf083d847cdc07888ba62746683e3d61bb))

#### 用戶端 API {#_client_apis}

- 移除了 ChatClient 與 Advisors 中的棄用項目 ([4fe74d8](https://github.com/spring-projects/spring-ai/commit/4fe74d886e26d52abf6f2f5545264d422a0be4b2))
- 對 chatclient 工具呼叫的破壞性變更 ([5b7849d](https://github.com/spring-projects/spring-ai/commit/5b7849de088b3c93c7ec894fcaddc85a611a8572))
- 移除了 OllamaApi 與 AnthropicApi 中的棄用項目 ([46be898](https://github.com/spring-projects/spring-ai/commit/46be8987d6bc385bf74b9296aa4308c7a8658d2f))

#### 訊息與範本 API {#_message_and_template_apis_2}

- 移除了已棄用的 UserMessage 建構函式 ([06edee4](https://github.com/spring-projects/spring-ai/commit/06edee406978d172a1f87f4c7b255282f9d55e4c))
- 移除了已棄用的 PromptTemplate 建構函式 ([722c77e](https://github.com/spring-projects/spring-ai/commit/722c77e812f3f3ea40cf2258056fcf1578b15c62))
- 移除了 Media 中已棄用的方法 ([228ef10](https://github.com/spring-projects/spring-ai/commit/228ef10bfbfe279d7d09f2a7ba166db873372118))
- 重構了 StTemplateRenderer：將 supportStFunctions 重新命名為 validateStFunctions ([0e15197](https://github.com/spring-projects/spring-ai/commit/0e15197298c0848b78a746f3d740191e6a6aee7a))
- 在移動 TemplateRender 介面後移除了殘留的介面檔案 ([52675d8](https://github.com/spring-projects/spring-ai/commit/52675d854ccecbc702cec24c4f070520eca64938))

#### 模型實作 {#_model_implementations}

- 移除了 Watson 文字產生模型 ([9e71b16](https://github.com/spring-projects/spring-ai/commit/9e71b163e315199fe7b46495d87a0828a807b88f))
- 移除了 Qianfan 程式碼 ([bfcaad7](https://github.com/spring-projects/spring-ai/commit/bfcaad7b5495c5927a62b44169e8713e044c2497))
- 移除了 HanaDB 向量存儲庫自動設定 ([f3b4624](https://github.com/spring-projects/spring-ai/commit/f3b46244942c5072c2e2fa89e62cde71c61bbf25))
- 從 OpenAiApi 中移除了 deepseek options ([59b36d1](https://github.com/spring-projects/spring-ai/commit/59b36d14dab72d76f2f3d49ce9385a69faaabbba))

#### 套件結構變更 {#_package_structure_changes_2}

- 移除了 spring-ai-model 中的套件間循環相依性 ([ebfa5b9](https://github.com/spring-projects/spring-ai/commit/ebfa5b9b2cc2ab0d20e25dc6128c4b1c9c327f89))
- 將 MessageAggregator 移至 spring-ai-model 模組 ([54e5c07](https://github.com/spring-projects/spring-ai/commit/54e5c07428909ceec248e3bbd71e2df4b0812e49))

#### 相依性 {#_dependencies_2}

- 移除了 spring-ai-openai 中未使用的 json-path 相依性 ([9de13d1](https://github.com/spring-projects/spring-ai/commit/9de13d1b2fdb67219dc7afbf319ade789784f2b9))

### 行為變更 {#_behavior_changes_2}

#### 可觀測性 (Observability) {#_observability_3}

- 重構了內容觀察，改用記錄而非追蹤 ([ca843e8](https://github.com/spring-projects/spring-ai/commit/ca843e85887aa1da6300c77550c379c103500897))

  - 將內容觀察篩選器替換為記錄處理常式
  - 重新命名設定屬性以更好地反映其用途：

    - `include-prompt` → `log-prompt`
    - `include-completion` → `log-completion`
    - `include-query-response` → `log-query-response`

  - 新增了 `TracingAwareLoggingObservationHandler` 以實現感知追蹤的記錄
  - 將 `micrometer-tracing-bridge-otel` 替換為 `micrometer-tracing`
  - 移除了基於事件的追蹤，改用直接記錄
  - 移除了對 OTel SDK 的直接相依性
  - 在觀察屬性中將 `includePrompt` 重新命名為 `logPrompt`（在 `ChatClientBuilderProperties`、`ChatObservationProperties` 和 `ImageObservationProperties` 中）

#### Azure OpenAI {#_azure_openai_2}

- 為 Azure OpenAI 新增了具備簡潔自動設定的 Entra ID 身分識別管理 ([3dc86d3](https://github.com/spring-projects/spring-ai/commit/3dc86d33ce90ebd68ec3997a0eb4704ab7774e99))

### 一般清理 {#_general_cleanup_2}

- 移除了 1.0.0-M8 中的所有棄用項目 ([76bee8c](https://github.com/spring-projects/spring-ai/commit/76bee8ceb2854839f93a6c52876f50bb24219355))
- 一般棄用清理 ([b6ce7f3](https://github.com/spring-projects/spring-ai/commit/b6ce7f3e4a7aafe6b9031043f63813dde6e73605))

## 升級至 1.0.0-M7 {#upgrading-to-1-0-0-m7}

### 變更概觀 {#_overview_of_changes}

Spring AI 1.0.0-M7 是 RC1 和 GA 版本之前的最後一個里程碑版本。它引入了對構件 ID、套件名稱和模組結構的若干重要變更，這些變更將在最終版本中保持不變。

### 構件 ID、套件和模組變更 {#_artifact_id_package_and_module_changes_2}

1.0.0-M7 包含與 1.0.0-SNAPSHOT 相同的結構性變更。

詳情請參閱：
- [常見構件 ID 變更](./upgrade-notes.md#common-artifact-id-changes)
- [常見套件變更](./upgrade-notes.md#common-package-changes)
- [通用模組結構](./upgrade-notes.md#common-module-structure)

### MCP Java SDK 升級至 0.9.0 {#_mcp_java_sdk_upgrade_to_0_9_0}

Spring AI 1.0.0-M7 現在使用 MCP Java SDK 0.9.0 版，相較於先前版本包含顯著變更。如果您在應用程式中使用 MCP，則需要更新程式碼以適應這些變更。

主要變更包括：

#### 介面更名 {#_interface_renaming}

- `ClientMcpTransport` → `McpClientTransport`
- `ServerMcpTransport` → `McpServerTransport`
- `DefaultMcpSession` → `McpClientSession` 或 `McpServerSession`
- 所有 `*Registration` 類別 → `*Specification` 類別

#### 伺服器建立變更 {#_server_creation_changes}

- 使用 `McpServerTransportProvider` 代替 `ServerMcpTransport`

```java
// 修改前
ServerMcpTransport transport = new WebFluxSseServerTransport(objectMapper, "/mcp/message");
var server = McpServer.sync(transport)
    .serverInfo("my-server", "1.0.0")
    .build();

// 修改後
McpServerTransportProvider transportProvider = new WebFluxSseServerTransportProvider(objectMapper, "/mcp/message");
var server = McpServer.sync(transportProvider)
    .serverInfo("my-server", "1.0.0")
    .build();
```

#### 處理常式簽章變更 {#_handler_signature_changes}

所有處理常式現在接收 `exchange` 參數作為其第一個引數：

```java
// 修改前
.tool(calculatorTool, args -> new CallToolResult("Result: " + calculate(args)))

// 修改後
.tool(calculatorTool, (exchange, args) -> new CallToolResult("Result: " + calculate(args)))
```

#### 透過 Exchange 進行用戶端互動 {#_client_interaction_via_exchange}

先前在伺服器上可用的方法現在透過 exchange 物件存取：

```java
// 修改前
ClientCapabilities capabilities = server.getClientCapabilities();
CreateMessageResult result = server.createMessage(new CreateMessageRequest(...));

// 修改後
ClientCapabilities capabilities = exchange.getClientCapabilities();
CreateMessageResult result = exchange.createMessage(new CreateMessageRequest(...));
```

#### Roots 變更處理常式 {#_roots_change_handlers}

```java
// 修改前
.rootsChangeConsumers(List.of(
    roots -> System.out.println("Roots changed: " + roots)
))

// 修改後
.rootsChangeHandlers(List.of(
    (exchange, roots) -> System.out.println("Roots changed: " + roots)
))
```

有關遷移 MCP 程式碼的完整指南，請參閱 [MCP 遷移指南](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-docs/src/main/antora/modules/ROOT/pages/mcp-migration.adoc)。

### 啟用/停用模型自動設定 {#_enablingdisabling_model_auto_configuration}

先前用於啟用/停用模型自動設定的設定屬性已被移除：

- `spring.ai.<provider>.chat.enabled`
- `spring.ai.<provider>.embedding.enabled`
- `spring.ai.<provider>.image.enabled`
- `spring.ai.<provider>.moderation.enabled`

依預設，如果在類別路徑中找到模型提供者（例如 OpenAI、Ollama），則會啟用其針對相關模型型別（chat、embedding 等）的對應自動設定。如果存在同一模型型別的多個提供者（例如同時存在 `spring-ai-openai-spring-boot-starter` 和 `spring-ai-ollama-spring-boot-starter`），您可以使用以下屬性來選擇**哪一個**提供者的自動設定處於使用中狀態，從而針對該特定模型型別有效地停用其他提供者。

若要完全停用特定模型型別的自動設定（即使只存在一個提供者），請將相應屬性設定為與類別路徑中任何提供者都不相符的值（例如 `none` 或 `disabled`）。

您可以參閱 [`SpringAIModels`](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/model/SpringAIModels.java) 列舉以取得已知提供者值的清單。

- `spring.ai.model.audio.speech=<model-provider|none>`
- `spring.ai.model.audio.transcription=<model-provider|none>`
- `spring.ai.model.chat=<model-provider|none>`
- `spring.ai.model.embedding=<model-provider|none>`
- `spring.ai.model.embedding.multimodal=<model-provider|none>`
- `spring.ai.model.embedding.text=<model-provider|none>`
- `spring.ai.model.image=<model-provider|none>`
- `spring.ai.model.moderation=<model-provider|none>`

### 使用 AI 自動化升級 {#_automating_upgrading_using_ai}

您可以使用 Claude Code CLI 工具搭配提供的提示文字，自動完成升級至 1.0.0-M7 的過程：

1. 下載 [Claude Code CLI 工具](https://docs.anthropic.com/en/docs/agents-and-tools/claude-code/overview)
2. 從 [update-to-m7.txt](https://github.com/spring-projects/spring-ai/blob/main/src/prompts/update-to-m7.txt) 檔案中複製提示文字
3. 將提示文字貼入 Claude Code CLI
4. AI 將分析您的專案並進行必要的變更

::: info
自動化升級提示目前支援處理構件 ID 變更、套件位置遷移和模組結構變更，但尚不包含升級至 MCP 0.9.0 的自動變更。如果您使用的是 MCP，則需要按照 [MCP Java SDK 升級](./upgrade-notes.md#_mcp_java_sdk_upgrade_to_0_9_0) 一節中的指引手動更新程式碼。
:::

## 跨版本的常見變更 {#common-sections}

### 構件 ID 變更 {#common-artifact-id-changes}

Spring AI starter 構件的命名模式已變更。
您需要按照以下模式更新相依性：

- 模型 starters：`spring-ai-{model}-spring-boot-starter` → `spring-ai-starter-model-{model}`
- 向量存儲庫 starters：`spring-ai-{store}-store-spring-boot-starter` → `spring-ai-starter-vector-store-{store}`
- MCP starters：`spring-ai-mcp-{type}-spring-boot-starter` → `spring-ai-starter-mcp-{type}`

#### 範例 {#_examples}

::: code-group

```xml [Maven]
<!-- 修改前 -->
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-openai-spring-boot-starter</artifactId>
</dependency>

<!-- 修改後 -->
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

```groovy [Gradle]
// 修改前
implementation 'org.springframework.ai:spring-ai-openai-spring-boot-starter'
implementation 'org.springframework.ai:spring-ai-redis-store-spring-boot-starter'

// 修改後
implementation 'org.springframework.ai:spring-ai-starter-model-openai'
implementation 'org.springframework.ai:spring-ai-starter-vector-store-redis'
```

:::

#### Spring AI 自動設定構件變更 {#_changes_to_spring_ai_autoconfiguration_artifacts}

Spring AI 自動設定已從單一龐大的構件變更為針對每個模型、向量存儲庫和其他組件的獨立自動設定構件。
做出此變更旨在最大程度減少依賴程式庫不同版本發生衝突的影響，例如 Google Protocol Buffers、Google RPC 等。
透過將自動設定拆分為組件專屬的構件，您可以避免引入不必要的相依性，並降低應用程式中版本衝突的風險。

原始的單體構件已不再提供：

```xml
<!-- 不再提供 -->
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-spring-boot-autoconfigure</artifactId>
    <version>${project.version}</version>
</dependency>
```

現在，每個組件都擁有自己的自動設定構件，並遵循以下模式：

- 模型自動設定：`spring-ai-autoconfigure-model-{model}`
- 向量存儲庫自動設定：`spring-ai-autoconfigure-vector-store-{store}`
- MCP 自動設定：`spring-ai-autoconfigure-mcp-{type}`

#### 新自動設定構件的範例 {#_examples_of_new_autoconfiguration_artifacts}

::: code-group

```xml [模型]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-model-openai</artifactId>
</dependency>

<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-model-anthropic</artifactId>
</dependency>
```

```xml [向量存儲庫]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-vector-store-redis</artifactId>
</dependency>

<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-vector-store-pgvector</artifactId>
</dependency>

<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-vector-store-chroma</artifactId>
</dependency>
```

```xml [MCP]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-mcp-client</artifactId>
</dependency>

<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-mcp-server</artifactId>
</dependency>
```

:::

::: info
在大多數情況下，您無需明確新增這些自動設定相依性。
在使用對應的 starter 相依性時，它們會被傳遞性地包含在內。
:::

### 套件名稱變更 {#common-package-changes}

您的 IDE 應該會協助重構至新的套件位置。

- `KeywordMetadataEnricher` 與 `SummaryMetadataEnricher` 已從 `org.springframework.ai.transformer` 移至 `org.springframework.ai.chat.transformer`。
- `Content`、`MediaContent` 和 `Media` 已從 `org.springframework.ai.model` 移至 `org.springframework.ai.content`。

### 模組結構 {#common-module-structure}

該專案的模組和構件結構發生了重大變化。先前，`spring-ai-core` 包含了所有核心介面，但現在已拆分為專門的領域模組，以減少應用程式中不必要的相依性。

![Spring AI 相依性](/spring-ai/spring-ai-dependencies.png)

#### spring-ai-commons {#_spring_ai_commons}

基礎模組，不依賴其他 Spring AI 模組。包含：
- 核心網域模型 (`Document`、`TextSplitter`)
- JSON 工具與資源處理
- 結構化記錄與可觀測性支援

#### spring-ai-model {#_spring_ai_model}

提供 AI 功能抽象：
- `ChatModel`、`EmbeddingModel` 和 `ImageModel` 等介面
- 訊息型別與提示範本
- 函式呼叫架構 (`ToolDefinition`、`ToolCallback`)
- 內容篩選與觀察支援

#### spring-ai-vector-store {#_spring_ai_vector_store}

統一的向量資料庫抽象：
- 用於相似度搜尋的 `VectorStore` 介面
- 使用類 SQL 運算式的高階篩選
- 適用於記憶體內使用的 `SimpleVectorStore`
- 對 embeddings 的批次處理支援

#### spring-ai-client-chat {#_spring_ai_client_chat}

高階對話型 AI API：
- `ChatClient` 介面
- 透過 `ChatMemory` 進行對話持久化
- 使用 `OutputConverter` 進行回應轉換
- 基於 Advisor 的攔截
- 同步與反應式串流支援

#### spring-ai-vector-store-advisor {#_spring_ai_vector_store_advisor}

為 RAG 將聊天與向量存儲庫橋接：
- `QuestionAnswerAdvisor`：將上下文注入提示中
- `VectorStoreChatMemoryAdvisor`：儲存/檢索對話歷程記錄

#### spring-ai-model-chat-memory-cassandra {#_spring_ai_model_chat_memory_cassandra}

針對 `ChatMemory` 的 Apache Cassandra 持久化：
- `CassandraChatMemory` 實作
- 搭配 Cassandra QueryBuilder 的型別安全 CQL
==== spring-ai-model-chat-memory-neo4j

針對聊天對話的 Neo4j 圖形資料庫持久化。

#### spring-ai-rag {#_spring_ai_rag}

檢索增強生成 (Retrieval Augmented Generation) 的綜合架構：
- 適用於 RAG 管線的模組化架構
- 以 `RetrievalAugmentationAdvisor` 作為主要進入點
- 採用具備可組合組件的函式式程式設計原則

#### 相依性結構 {#_dependency_structure}

相依性階層結構可歸納為：

- `spring-ai-commons`（基礎）
- `spring-ai-model`（依賴 commons）
- `spring-ai-vector-store` 與 `spring-ai-client-chat`（均依賴 model）
- `spring-ai-vector-store-advisor` 與 `spring-ai-rag`（同時依賴 client-chat 和 vector-store）
- `spring-ai-model-chat-memory-*` 模組（依賴 client-chat）

### ToolContext 變更 {#common-toolcontext-changes}

`ToolContext` 類別已增強，支援明確與隱式工具解析。工具現在可以是：

1. ***明確包含***：在提示中明確請求並包含在對模型的呼叫中的工具。
2. ***隱式可用***：可用於執行階段動態解析的工具，但除非明確請求，否則絕不會包含在對模型的任何呼叫中。

自 1.0.0-M7 起，僅當工具在提示中被明確請求或在呼叫中被明確包含時，才會包含在對模型的呼叫中。

此外，`ToolContext` 類別現在已被標記為 final，無法再被繼承。它原本就不應該被子類別化。在具現化 `ToolContext` 時，您可以以 `Map<String, Object>` 的形式新增所需的所有上下文資料。如需更多資訊，請查閱[文件](https://docs.spring.io/spring-ai/reference/api/tools.html#_tool_context)。

## 升級至 1.0.0-M6 {#upgrading-to-1-0-0-m6}

### Usage 介面與 DefaultUsage 實作的變更 {#_changes_to_usage_interface_and_defaultusage_implementation}

`Usage` 介面及其預設實作 `DefaultUsage` 經歷了以下變更：

1. 方法更名：

   - `getGenerationTokens()` 現在變更為 `getCompletionTokens()`

2. 型別變更：

   - `DefaultUsage` 中的所有權杖計數欄位均從 `Long` 變更為 `Integer`：

     - `promptTokens`
     - `completionTokens`（原為 `generationTokens`）
     - `totalTokens`

#### 必要動作 {#_required_actions}

- 將所有對 `getGenerationTokens()` 的呼叫替換為 `getCompletionTokens()`
- 更新 `DefaultUsage` 建構函式呼叫：

```text
// 舊版 (M5)
new DefaultUsage(Long promptTokens, Long generationTokens, Long totalTokens)

// 新版 (M6)
new DefaultUsage(Integer promptTokens, Integer completionTokens, Integer totalTokens)
```

::: info
如需處理 Usage 的更多資訊，請參閱[此處](./api/usage-handling.md)
:::

#### JSON 序列化/反序列化變更 {#_json_serdeser_changes}

雖然 M6 在 JSON 反序列化時保持了對 `generationTokens` 欄位的向後相容性，但該欄位將在 M7 中移除。任何使用舊欄位名稱的持久化 JSON 文件都應更新為使用 `completionTokens`。

新 JSON 格式範例：

```json
{
  "promptTokens": 100,
  "completionTokens": 50,
  "totalTokens": 150
}
```

### 用於工具呼叫的 FunctionCallingOptions 用法變更 {#_changes_to_usage_of_functioncallingoptions_for_tool_calling}

每個 `ChatModel` 執行個體在建構時接受一個選用的 `ChatOptions` 或 `FunctionCallingOptions` 執行個體，
該執行個體可用於設定呼叫模型時所使用的預設工具。

在 1.0.0-M6 之前：

- 透過預設 `FunctionCallingOptions` 執行個體的 `functions()` 方法傳遞的任何工具，
  都會包含在來自該 `ChatModel` 執行個體的對模型的每次呼叫中，並可能被執行階段 options 覆寫。
- 透過預設 `FunctionCallingOptions` 執行個體的 `functionCallbacks()` 方法傳遞的任何工具，
  僅可用於執行階段動態解析（請參閱[工具解析](./api/tools.md#tool-resolution)），
  除非明確請求，否則絕不會包含在對模型的任何呼叫中。

自 1.0.0-M6 開始：

- 透過預設 `FunctionCallingOptions` 執行個體的 `functions()` 方法或 `functionCallbacks()` 傳遞的任何工具，
  現在都以相同方式處理：它們會包含在來自該 `ChatModel` 執行個體的對模型的每次呼叫中，
  並可能被執行階段 options 覆寫。藉此，工具包含在對模型的呼叫中的方式保持了一致性，
  並防止了因 `functionCallbacks()` 與所有其他 options 之間的行為差異而造成的任何混淆。

如果您希望某個工具可用於執行階段動態解析，且僅在明確請求時才將其包含在對模型的聊天請求中，可以使用[工具解析](./api/tools.md#tool-resolution)中所述的策略之一。

::: info
1.0.0-M6 引入了用於處理工具呼叫的新 API。在所有場景中（除上述場景外），舊 API 均保持向後相容性。舊 API 仍然可用，但它們已被棄用，並將在 1.0.0-M7 中移除。
:::

### 移除已棄用的 Amazon Bedrock 聊天模型 {#_removal_of_deprecated_amazon_bedrock_chat_models}

自 1.0.0-M6 起，Spring AI 在所有聊天對話實作中轉為使用 Amazon Bedrock 的 Converse API。
除了針對 Cohere 和 Titan 的 Embedding 模型之外，所有 Amazon Bedrock 聊天模型均已被移除。

::: info
使用聊天模型請參閱 [Bedrock Converse](./api/chat/bedrock-converse.md) 文件。
:::

### 變更為使用 Spring Boot 3.4.2 進行相依性管理 {#_changes_to_use_spring_boot_3_4_2_for_dependency_management}

Spring AI 更新為使用 Spring Boot 3.4.2 進行相依性管理。您可以參閱[此處](https://github.com/spring-projects/spring-boot/blob/v3.4.2/spring-boot-project/spring-boot-dependencies/build.gradle)以取得 Spring Boot 3.4.2 所管理的相依性清單。

#### 必要動作 {#_required_actions_2}

- 如果您要升級至 Spring Boot 3.4.2，請務必參閱[此文件](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.4-Release-Notes#upgrading-from-spring-boot-33)以了解設定 REST Client 所需的變更。值得注意的是，如果您的類別路徑中沒有 HTTP 用戶端程式庫，這可能會導致使用 `JdkClientHttpRequestFactory`，而先前原本會使用 `SimpleClientHttpRequestFactory`。若要切換為使用 `SimpleClientHttpRequestFactory`，您需要設定 `spring.http.client.factory=simple`。
- 如果您使用的是不同版本的 Spring Boot（例如 Spring Boot 3.3.x）且需要特定版本的相依性，可以在組建組態中將其覆寫。

### 向量存儲庫 API 變更 {#_vector_store_api_changes}

在 1.0.0-M6 版本中，`VectorStore` 介面中的 `delete` 方法已被修改為 void 操作，而非傳回 `Optional<Boolean>`。
如果您的程式碼先前檢查了刪除操作的傳回值，則需要移除此檢查。
如果刪除失敗，該操作現在會拋出例外，從而提供更直接的錯誤處理方式。

#### 1.0.0-M6 之前：{#_before_1_0_0_m6}

```java
Optional<Boolean> result = vectorStore.delete(ids);
if (result.isPresent() && result.get()) {
    // 處理成功刪除的情況
}
```

#### 在 1.0.0-M6 及更高版本中：{#_in_1_0_0_m6_and_later}

```java
vectorStore.delete(ids);
// 若未拋出例外則表示刪除成功
```

## 升級至 1.0.0.M5 {#_upgrading_to_1_0_0_m5}

- 為求一致性重構了 Vector Builders。
- 目前的 VectorStore 實作建構函式已被棄用，請使用 builder 模式。
- VectorStore 實作套件已移至唯一的套件名稱中，避免了跨構件的衝突。例如從 `org.springframework.ai.vectorstore` 移至 `org.springframework.ai.pgvector.vectorstore`。

## 升級至 1.0.0.RC3 {#_upgrading_to_1_0_0_rc3}

- 可移植聊天選項（`frequencyPenalty`、`presencePenalty`、`temperature`、`topP`）的型別已從 `Float` 變更為 `Double`。

## 升級至 1.0.0.M2 {#_upgrading_to_1_0_0_m2}

- Chroma 向量存儲庫的設定前綴已從 `spring.ai.vectorstore.chroma.store` 變更為 `spring.ai.vectorstore.chroma`，以便與其他向量存儲庫的命名慣例保持一致。
- 支援初始化結構結構定義的向量存儲庫上的 `initialize-schema` 屬性預設值現在設定為 `false`。
  這意味著如果期望在應用程式啟動時建立架構，應用程式現在需要在受支援的向量存儲庫上明確選擇啟用結構結構定義初始化。
  並非所有向量存儲庫都支援此屬性。
  詳細資訊請參閱對應的向量存儲庫文件。
  以下是目前不支援 `initialize-schema` 屬性的向量存儲庫：

  1. Pinecone
  2. Weaviate

- 在 Bedrock Jurassic 2 中，聊天選項 `countPenalty`、`frequencyPenalty` 和 `presencePenalty`
  已更名為 `countPenaltyOptions`、`frequencyPenaltyOptions` 和 `presencePenaltyOptions`。
  此外，聊天選項 `stopSequences` 的型別已從 `String[]` 變更為 `List<String>`。
- 在 Azure OpenAI 中，聊天選項 `frequencyPenalty` 和 `presencePenalty` 的型別
  已從 `Double` 變更為 `Float`，與所有其他實作保持一致。

## 升級至 1.0.0.M1 {#_upgrading_to_1_0_0_m1}

在邁向 1.0.0 M1 版本的過程中，我們進行了若干重大變更。非常抱歉，但這一切都是為了更好的架構！

### ChatClient 變更 {#_chatclient_changes}

我們進行了一項重大變更，將「舊版」`ChatClient` 的功能移入了 `ChatModel`。「新版」`ChatClient` 現在接受一個 `ChatModel` 執行個體。這樣做是為了支援流暢風格的 API (fluent API) 來建立和執行提示，風格類似於 Spring 生態系統中的其他用戶端類別，例如 `RestClient`、`WebClient` 和 `JdbcClient`。有關 Fluent API 的更多資訊請參閱 [JavaDoc](https://docs.spring.io/spring-ai/docs/current/api/)，正式的參考文件即將推出。

我們將「舊版」`ModelClient` 重新命名為 `Model`，並重新命名了實作類別，例如 `ImageClient` 更名為 `ImageModel`。`Model` 實作代表了在 Spring AI API 與底層 AI Model API 之間進行轉換的可移植層。

新增的套件 `model` 包含介面和基底類別，用於支援針對任何輸入/輸出資料型別組合建立 AI Model Clients。目前，chat 和 image 模型套件已實作了此功能。我們很快將更新 embedding 套件以採用此新模型。

全新的「可移植選項 (portable options)」設計模式。我們希望在不同基於聊天的 AI 模型之間的 `ModelCall` 中提供盡可能多的可移植性。存在一組通用的生成選項，以及模型提供者特有的選項。此處採用了一種「鴨子型別 (duck typing)」方法。model 套件中的 `ModelOptions` 是一個標記介面，表示此類別的實作將為模型提供 options。請參閱 `ImageOptions`，這是一個子介面，定義了跨所有文字→影像 `ImageModel` 實作的可移植選項。然後由 `StabilityAiImageOptions` 和 `OpenAiImageOptions` 提供特定於每個模型提供者的選項。所有 options 類別均透過流暢風格的 API builder 建立，並且都可以傳入可移植的 `ImageModel` API 中。這些選項資料型別用於 `ImageModel` 實作的自動設定/設定屬性中。

### 構件名稱變更 {#_artifact_name_changes}

重新命名的 POM 構件名稱：
- spring-ai-qdrant → spring-ai-qdrant-store
- spring-ai-cassandra → spring-ai-cassandra-store
- spring-ai-pinecone → spring-ai-pinecone-store
- spring-ai-redis → spring-ai-redis-store
- spring-ai-qdrant → spring-ai-qdrant-store
- spring-ai-gemfire → spring-ai-gemfire-store
- spring-ai-azure-vector-store-spring-boot-starter → spring-ai-azure-store-spring-boot-starter
- spring-ai-redis-spring-boot-starter → spring-ai-starter-vector-store-redis

## 升級至 0.8.1 {#_upgrading_to_0_8_1}

原 `spring-ai-vertex-ai` 已更名為 `spring-ai-vertex-ai-palm2`，且 `spring-ai-vertex-ai-spring-boot-starter` 已更名為 `spring-ai-vertex-ai-palm2-spring-boot-starter`。

因此，您需要將相依性從

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-vertex-ai</artifactId>
</dependency>
```

變更為

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-vertex-ai-palm2</artifactId>
</dependency>
```

且適用於 Palm2 模型的相關 Boot starter 已從

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-vertex-ai-spring-boot-starter</artifactId>
</dependency>
```

變更為

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-vertex-ai-palm2-spring-boot-starter</artifactId>
</dependency>
```

- 重新命名的類別 (2024.03.01)

  - VertexAiApi → VertexAiPalm2Api
  - VertexAiClientChat → VertexAiPalm2ChatClient
  - VertexAiEmbeddingClient → VertexAiPalm2EmbeddingClient
  - VertexAiChatOptions → VertexAiPalm2ChatOptions

## 升級至 0.8.0 {#_upgrading_to_0_8_0}

### 2024 年 1 月 24 日更新 {#_january_24_2024_update}

- 將 `prompt`、`messages` 和 `metadata` 套件移至 `org.springframework.ai.chat` 的子套件中
- 新功能為**文字轉影像**用戶端。類別為 `OpenAiImageModel` 和 `StabilityAiImageModel`。使用方法請參閱整合測試，說明文件即將推出。
- 新增的套件 `model` 包含介面和基底類別，用於支援針對任何輸入/輸出資料型別組合建立 AI Model Clients。目前，chat 和 image 模型套件已實作了此功能。我們很快將更新 embedding 套件以採用此新模型。
- 全新的「可移植選項」設計模式。我們希望在不同基於聊天的 AI 模型之間的 `ModelCall` 中提供盡可能多的可移植性。存在一組通用的生成選項，以及模型提供者特有的選項。此處採用了一種「鴨子型別」方法。model 套件中的 `ModelOptions` 是一個標記介面，表示此類別的實作將為模型提供 options。請參閱 `ImageOptions`，這是一個子介面，定義了跨所有文字→影像 `ImageModel` 實作的可移植選項。然後由 `StabilityAiImageOptions` 和 `OpenAiImageOptions` 提供特定於每個模型提供者的選項。所有 options 類別均透過流暢風格的 API builder 建立，並且都可以傳入可移植的 `ImageModel` API 中。這些選項資料型別用於 `ImageModel` 實作的自動設定/設定屬性中。

### 2024 年 1 月 13 日更新 {#_january_13_2024_update}

以下 OpenAi 自動設定 chat 屬性已變更

- 從 `spring.ai.openai.model` 變更為 `spring.ai.openai.chat.model`。
- 從 `spring.ai.openai.temperature` 變更為 `spring.ai.openai.chat.temperature`。

請在以下位置找到更新後的 OpenAi 屬性文件：[docs.spring.io/spring-ai/reference/api/chat/openai-chat.html](https://docs.spring.io/spring-ai/reference/api/chat/openai-chat.html)

### 2023 年 12 月 27 日更新 {#_december_27_2023_update}

將 SimplePersistentVectorStore 和 InMemoryVectorStore 合併為 SimpleVectorStore
* 將 InMemoryVectorStore 取代為 SimpleVectorStore

### 2023 年 12 月 20 日更新 {#_december_20_2023_update}

重構 Ollama 用戶端及相關類別和套件名稱

- 將 org.springframework.ai.ollama.client.OllamaClient 取代為 org.springframework.ai.ollama.OllamaModelCall。
- OllamaChatClient 方法簽章已變更。
- 將 org.springframework.ai.autoconfigure.ollama.OllamaProperties 更名為 org.springframework.ai.model.ollama.autoconfigure.OllamaChatProperties，並將後綴變更為：`spring.ai.ollama.chat`。部分屬性也已變更。

### 2023 年 12 月 19 日更新 {#_december_19_2023_update}

重命名 AiClient 及相關類別和套件名稱

- 將 AiClient 更名為 ChatClient
- 將 AiResponse 更名為 ChatResponse
- 將 AiStreamClient 更名為 StreamingChatClient
- 將套件 org.sf.ai.client 更名為 org.sf.ai.chat

重命名以下構件 ID：

- `transformers-embedding` 更名為 `spring-ai-transformers`

將 Maven 模組從頂層目錄和 `embedding-clients` 子目錄移動至全部歸入單一 `models` 目錄下。

### 2023 年 12 月 1 日 {#_december_1_2023}

我們正在遷移專案的 Group ID：

- **原為**：`org.springframework.experimental.ai`
- **現為**：`org.springframework.ai`

構件仍將代管於 snapshot 存儲庫中，如下所示。

主分支將移至版本 `0.8.0-SNAPSHOT`。
它將會有一到兩週的不穩定時期。
如果您不想使用最尖端的開發版本，請使用 0.7.1-SNAPSHOT。

您可以照常存取 `0.7.1-SNAPSHOT` 構件，並且仍可存取 [0.7.1-SNAPSHOT 文件](https://markpollack.github.io/spring-ai-0.7.1/)。

### 0.7.1-SNAPSHOT 相依性 {#_0_7_1_snapshot_dependencies}

- Azure OpenAI

  ```xml
  <dependency>
      <groupId>org.springframework.experimental.ai</groupId>
      <artifactId>spring-ai-azure-openai-spring-boot-starter</artifactId>
      <version>0.7.1-SNAPSHOT</version>
  </dependency>
  ```

- OpenAI

  ```xml
  <dependency>
      <groupId>org.springframework.experimental.ai</groupId>
      <artifactId>spring-ai-openai-spring-boot-starter</artifactId>
      <version>0.7.1-SNAPSHOT</version>
  </dependency>
  ```