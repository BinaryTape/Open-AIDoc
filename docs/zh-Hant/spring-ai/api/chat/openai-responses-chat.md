# OpenAI Responses API

Spring AI 透過 `OpenAiResponsesChatModel` 支援 OpenAI 的 Responses API (`/v1/responses`)，這是除 [OpenAI Chat](./openai-chat.md) 中介紹的 Chat Completions 之外的第二個 OpenAI `ChatModel`。

Responses API 是 OpenAI 推出新功能的端點。
選擇它的兩個原因：

- ***推理與工具呼叫並行。*** 從 GPT-5.4 開始，Chat Completions 不支援在推理工作量（reasoning effort）非 `none` 的情況下進行工具呼叫。而 Responses API 支援。如果你正在基於當前的旗艦模型建構 Agent，這屬於正確性差距，而非僅僅是缺少一項功能。
- ***推理摘要與伺服器端執行的工具。*** 網路搜尋、檔案搜尋、程式碼直譯器、遠端 MCP 和影像生成均在 OpenAI 自己的請求內部執行，並且會返回推理摘要，而不是將其隱藏。

::: warning
`OpenAiResponsesChatModel` 是***無狀態的***。
每次呼叫都會傳送整個 `Prompt`；絕不會要求 OpenAI 記住你的對話。
在此處，「Responses API」並不意味著「OpenAI 會為你儲存對話執行緒」— 請參閱[無狀態性](#statelessness)。
:::

::: warning
目前尚無聊天記憶體存儲庫（chat memory repository）能持久化訊息部分（message parts），因此只有 `InMemoryChatMemoryRepository` 能保留完整的對話（包含推理內容）。
記憶體實作預計將於 2.1.0-M2 中推出。

在連續性遺失的情況下，對話仍然有效且回答依然正確；模型會在每個回合中從頭開始推理。
在單一工具迴圈內部，連續性一律會被保留，因為聊天記憶體位於該迴圈之外。
:::

## 前提條件 {#_prerequisites}

與 [OpenAI Chat](./openai-chat.md) 相同：透過 `spring.ai.openai.api-key` 設定 API 金鑰，並在類別路徑（classpath）中引入 `spring-ai-starter-model-openai` starter。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

## 選取端點 {#_selecting_the_endpoint}

OpenAI 是 Spring AI 的預設聊天提供者，而 `ChatClient` 自動配置需要且僅需要一個 `ChatModel` Bean，因此這兩個 OpenAI 端點是互斥的，無法同時配置。
你可以透過單一屬性來選擇使用哪一個：

```properties
# chat-completions (預設) | responses
spring.ai.openai.chat.api=responses
```

設為 `responses` 時，自動配置會建立單一 `OpenAiResponsesChatModel` Bean，而不會建立 `OpenAiChatModel` Bean。
連線設定保持不變，仍位於 `spring.ai.openai` 下。

如果你確實需要兩者 — 例如使用 Chat Completions 進行低成本分類，使用 Responses 來建構 Agent — 請將該屬性保持為預設值，並自行宣告第二個模型：

```java
@Bean
OpenAiResponsesChatModel agentChatModel() {
	return OpenAiResponsesChatModel.builder()
		.options(OpenAiResponsesChatOptions.builder()
			.model("gpt-5-mini")
			.reasoningEffort("medium")
			.build())
		.build();
}
```

請注意，宣告第二個 `ChatModel` Bean 會導致 `ChatClient` 自動配置產生歧義，因此請將其中一個標記為 `@Primary`，或者明確建構你的 `ChatClient` 執行個體。

## 聊天屬性 {#_chat_properties}

使用 `spring.ai.openai.responses` 前綴來配置模型。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.openai.responses.model | 要使用的模型。 | gpt-5-mini |
| spring.ai.openai.responses.max-output-tokens | 生成 Token 數量的上限，包含推理 Token。 | - |
| spring.ai.openai.responses.temperature | 取樣溫度。 | - |
| spring.ai.openai.responses.top-p | 核取樣（Nucleus sampling）。 | - |
| spring.ai.openai.responses.reasoning-effort | `none`、`minimal`、`low`、`medium` 或 `high`。 | - |
| spring.ai.openai.responses.reasoning-summary | `auto`、`concise` 或 `detailed`。 | - |
| spring.ai.openai.responses.verbosity | `low`、`medium` 或 `high`。 | - |
| spring.ai.openai.responses.strict | 是否將工具結構結構描述（schema）以 strict 模式傳送。 | false |
| spring.ai.openai.responses.parallel-tool-calls | 模型是否可以同時請求多個工具。 | - |
| spring.ai.openai.responses.max-tool-calls | 單次回應中工具呼叫的上限。 | - |
| spring.ai.openai.responses.tool-choice | `auto`、`none`、`required`，或是指定函式或託管工具類型的 JSON 物件。 | - |
| spring.ai.openai.responses.include | 額外的回應欄位，例如 `web_search_call.results`。 | - |
| spring.ai.openai.responses.truncation | `auto` 表示在上下文溢位時捨棄項目，`disabled` 表示直接失敗。 | - |
| spring.ai.openai.responses.service-tier | 處理層級（Processing tier）。 | - |
| spring.ai.openai.responses.prompt-cache-key | 用於 Prompt 快取的快取金鑰。 | - |
| spring.ai.openai.responses.safety-identifier | 穩定且非識別性的終端使用者 ID。 | - |
| spring.ai.openai.responses.metadata | 附加至回應的任意鍵／值組。 | - |
| spring.ai.openai.responses.extra-body | 額外的請求主體屬性。 | - |
| spring.ai.openai.responses.hosted-tools.web-search.enabled | 啟用伺服器端 Web 搜尋。 | false |
| spring.ai.openai.responses.hosted-tools.web-search.search-context-size | `low`、`medium` 或 `high`。 | - |
| spring.ai.openai.responses.hosted-tools.web-search.allowed-domains | 將結果限制在這些網域中。 | - |
| spring.ai.openai.responses.hosted-tools.file-search.vector-store-ids | 要搜尋的向量存放區；設定其中一個即可啟用該工具。 | - |
| spring.ai.openai.responses.hosted-tools.file-search.max-num-results | 最大結果數。 | - |
| spring.ai.openai.responses.hosted-tools.code-interpreter.enabled | 啟用伺服器端 Python 執行。 | false |
| spring.ai.openai.responses.hosted-tools.image-generation.enabled | 啟用伺服器端影像生成。 | false |

連線屬性（`api-key`、`base-url`、`timeout`、`max-retries`、`proxy`、`custom-headers`、Microsoft Foundry 與 GitHub Models 旗標）與 `spring.ai.openai` 下的其他 OpenAI 模型共用，並且可以在 `spring.ai.openai.responses` 下針對個別模型進行覆寫。

所有這些屬性也都可以透過 `OpenAiResponsesChatOptions` 在個別請求層級進行設定：

```java
ChatResponse response = chatModel.call(new Prompt("Plan a two-day trip to Rome.",
		OpenAiResponsesChatOptions.builder()
			.model("gpt-5-mini")
			.reasoningEffort("medium")
			.reasoningSummary("auto")
			.maxOutputTokens(1024)
			.build()));
```

## 無狀態性 {#statelessness}

Spring AI 目前僅實作了 Responses API 的無狀態模式。

因此，每個請求都會傳送 `store: false`，且此設定不可變更。
原因有二，均關乎正確性而非偏好：

- OpenAI 端沒有任何內容需要保留。對話內容存在於 `Prompt` 中，且目前不支援 `previous_response_id` 亦不支援伺服器端對話，因此儲存的回應只會是一份無人讀取的複本。
- 這是使推理重播（reasoning replay）得以運作的關鍵。若設定為 `store: true`，OpenAI 會在伺服器端保留推理內容供 `previous_response_id` 定位使用，並且不會返回任何推理內容供後續傳回，因此 `include: ["reasoning.encrypted_content"]` 將一無所獲，導致連續性在不知不覺中遺失。

因此，OpenAI 不會代表 Spring AI 保留回應；但你組織的資料保留設定仍然適用於請求本身。

## 助理回合的無損重播 {#lossless-replay}

推理模型會將其思維鏈以**不透明的加密二進位大型物件 (Blob)** 的形式返回，此內容你無法直接讀取。
若要在工具呼叫或後續回合中維持模型的思路，就必須在下一個請求中原封不動地傳回該 Blob。
捨棄它不會產生錯誤 — 只會導致較差的回答、消耗更多 Token 並產生重複工作。

因此，整個助理回合並非單一訊息，而是一份由具型別項目組成的逐字紀錄（transcript）— 先是推理項目，接著是其產生的函式呼叫，最後是文字訊息。
該紀錄即為助理訊息的有序 `List<MessagePart>`，每個項目對應一個組件（part），使得交錯順序得以保留，且加密的 Blob 會隨附於所屬的推理項目中：

| 輸出項目 | 訊息部分（Message part） |
| --- | --- |
| `reasoning` | `ReasoningPart`，其 `payload()` 為 `OpaquePayload("openai.responses", "encrypted_content", <blob>)` |
| `message` | `TextPart` |
| `function_call` | `ToolCallPart`，其 `ToolCall.id()` 即為 `call_id` |
| 帶有結果的 `image_generation_call` | `MediaPart`，亦可透過 `getMedia()` 檢視 |
| 其他任何內容，包含 SDK 尚未建模的項目類型 | `UnknownPart`，逐字保留該項目 |

在下一個請求中，每個組件都會按照組件順序轉換回其原本所屬的項目。
項目的 ID、項目狀態以及助理訊息的 `phase` 會隨附於組件的 `attributes()` 中，因為若缺少這些資訊就無法重新建構項目。

有兩項內容被刻意排除在重播之外：前一個助理回合上的引用標註 `annotations`（其仍可在生成元資料中讀取，但對模型毫無用處），以及生成的媒體（API 對此沒有輸入項目）。

僅當推理組件的負載（payload）來自此提供者時才會進行重播，此狀態可透過 `ReasoningPart.replayableTo("openai.responses")` 取得。
Responses API 會拒絕未包含其自身加密內容的推理項目，因此若推理組件是由 Anthropic 或 Bedrock 產生的，或者其負載在傳遞過程中遺失，系統會記錄 `DEBUG` 日誌並將其略過，而不是傳送後被拒絕。
回合仍會正常進行；模型只是從頭開始推理。

## 工具呼叫 {#_tool_calling}

應用程式端的工具透過 `ToolCallingAdvisor` 運作，其運作方式與 `OpenAiChatModel` 完全相同。
模型本身不執行任何工具迴圈。

```java
String answer = ChatClient.create(chatModel)
	.prompt()
	.advisors(ToolCallingAdvisor.builder().build())
	.tools(new WeatherTools())
	.user("What is the weather in Paris?")
	.call()
	.content();
```

此端點具有兩種特有的行為：

- ***工具結構結構描述預設以非 strict 模式傳送***，除非你設定了 `strict`。省略該旗標時，Responses API 會嘗試使用 strict 模式，而 Spring AI 生成的結構結構描述通常無法滿足該要求，因此明確傳送該旗標可確保工具在兩個 OpenAI 模型中的行為保持一致。
- ***伺服器端執行的工具絕不會以工具呼叫（tool calls）的形式出現。***
  它們會被回報在生成元資料的 `openai.responses.hosted_tool_calls` 索引鍵下，因此 `ToolCallingAdvisor` 絕不會去尋找名為 `web_search` 的本機回呼。

## 伺服器端執行的工具 {#_server_executed_tools}

這些工具在 OpenAI 的請求內部執行；你的應用程式無需執行任何操作。

```java
var options = OpenAiResponsesChatOptions.builder()
	.model("gpt-5-mini")
	.hostedTools(
			new HostedTool.WebSearch("high", List.of("spring.io")),
			HostedTool.FileSearch.of("vs_abc123"),
			HostedTool.CodeInterpreter.of(),
			HostedTool.Mcp.of("my-server", "https://mcp.example.com"),
			HostedTool.ImageGeneration.of())
	.build();
```

`HostedTool.Raw` 是在 Spring AI 尚未為 OpenAI 推出的新工具提供型別支援時的應急途徑：

```java
new HostedTool.Raw(Map.of("type", "local_shell"))
```

來自 Web 與檔案搜尋的引用會置於生成元資料的 `annotations` 索引鍵下。
生成的影像會作為 `Media` 出現在助理訊息中，並標記該項目所報告的 `output_format`。

由於 MCP 核准來回流程尚未實作，`HostedTool.Mcp` 在建構時會拒絕 `requireApproval = "always"`：因為 `mcp_approval_request` 會在工具未執行的情況下結束該回合。請使用 `never`。

## 推理 {#_reasoning}

```java
var options = OpenAiResponsesChatOptions.builder()
	.model("gpt-5-mini")
	.reasoningEffort("medium")
	.reasoningSummary("auto")
	.build();

ChatResponse response = chatModel.call(new Prompt("...", options));
String summary = response.getResult().getMetadata().get(OpenAiResponsesMetadata.REASONING_CONTENT);
```

OpenAI 絕不會傳回原始推理文字 — 僅傳回摘要與加密的 Blob。
推理 Token 數量可透過原生用量物件取得：`response.getMetadata().getUsage().getNativeUsage()`。

Spring AI 一律會在請求中加入 `include: ["reasoning.encrypted_content"]`。
這是該模型僅有的兩個架構層級預設設定之一，其目的在於確保正確性：若未傳回該 Blob，重播推理回合將變得不可能，而不僅僅是效果降級。
另一個預設設定即是上述的非 strict 工具結構結構描述。

## 結構化輸出 {#_structured_output}

`ChatClient.entity()` 的運作方式維持不變。
在底層實作中，`response_format` 會轉換為 `text.format`。

```java
ActorFilms films = ChatClient.create(chatModel)
	.prompt("Generate the filmography for a random actor.")
	.call()
	.entity(ActorFilms.class);
```

## 多模態輸入 {#_multimodal_input}

支援影像（透過 URL 或位元組）與 PDF。

```java
var media = Media.builder()
	.mimeType(MimeTypeUtils.IMAGE_PNG)
	.data(new ClassPathResource("/chart.png"))
	.build();

String description = ChatClient.create(chatModel)
	.prompt()
	.user(user -> user.text("Explain this chart.").media(media))
	.call()
	.content();
```

此端點不支援音訊輸入與輸出，若使用將會被拒絕並顯示明確的錯誤訊息；如需音訊功能，請使用 `OpenAiChatModel`。

## 具型別存取回合逐字紀錄 {#_typed_access_to_the_turn_transcript}

若你需要逐字紀錄而非扁平化的訊息，可以讀取其組件（parts）：

```java
ChatResponse response = chatModel.call(new Prompt("..."));
AssistantMessage message = response.getResult().getOutput();

for (MessagePart part : message.getParts()) {
	if (part instanceof ReasoningPart reasoning) {
		System.out.println("thought: " + reasoning.summary());
	}
	else if (part instanceof ToolCallPart toolCall) {
		System.out.println("calls: " + toolCall.toolCall().name());
	}
	else if (part instanceof UnknownPart hostedTool) {
		System.out.println("ran server-side: " + hostedTool.kind());
	}
}
```

`getReasoning()`、`getToolCalls()`、`getMedia()` 與 `getText()` 是針對同一份清單的檢視（view），因此常用的存取方法可繼續正常運作。
這裡沒有特定於 OpenAI 的 `AssistantMessage` 子類別：這些組件是獨立於提供者的（provider-neutral），這使得重播功能在串流聚合或經過聊天記憶體來回存取後仍能繼續運作。

## 元資料參考 {#metadata-reference}

助理訊息本身不攜帶任何元資料。
回合中除了組件之外所報告的所有內容，描述的都是單次回應而非訊息本身，因此它們存在於生成與回應的元資料中；某些聊天記憶體存儲庫會持久化訊息元資料，而其他存儲庫則會將其捨棄，這使得訊息元資料不適合作為儲存重要資訊的地方。
這與 `OpenAiChatModel` 不同，後者會將 `id`、`role`、`finishReason`、`refusal`、`annotations` 及 `reasoningContent` 發布於訊息上。
下表中的鍵在適用時沿用了這些名稱，因此切換 Bean 時僅需變更讀取它們的位置。

在生成元資料上，透過 `response.getResult().getMetadata()` 讀取：

| 索引鍵 | 含義 |
| --- | --- |
| `getFinishReason()` | `STOP`、`TOOL_CALLS`、`LENGTH` 或 `CONTENT_FILTER`，透過具型別存取器而非索引鍵讀取 |
| `openai.responses.status` | `completed`、`incomplete`、`failed`，… |
| `openai.responses.incomplete_reason` | `max_output_tokens` 或 `content_filter` |
| `openai.responses.hosted_tool_calls` | 伺服器端執行的工具呼叫，表現為 `{type, id, status}` 項目 |
| `refusal` | 模型的拒絕文字，或為空字串 |
| `annotations` | 附加至生成文字的引用 |
| `reasoningContent` | 推理摘要，每個推理項目一行 |

`reasoningContent` 是一個扁平化的檢視，發布於 `OpenAiChatModel` 和 DeepSeek 所使用的索引鍵下。
權威的形式是 `ReasoningPart` 清單，它將每個推理項目分開保留在其所論證的工具呼叫之間，並攜帶重播所需的加密內容。

`openai.responses.hosted_tool_calls` 總結了單一請求內部的活動，因此在下一回合中無需重播任何內容；每個項目的權威複本為其對應的 `UnknownPart`，其中逐字保存了該項目。

`annotations` 索引鍵僅在名稱上與 `OpenAiChatModel` 相同。
此模型發布的是 `List<Map<String, Object>>`；而 `OpenAiChatModel` 發布的是 OpenAI SDK 自有的標註物件。
當你在兩者之間切換 Bean 時，轉換這些項目的程式碼需要進行調整。

在回應元資料上，透過 `response.getMetadata()` 讀取：

| 索引鍵 | 含義 |
| --- | --- |
| `getId()` | 回應的 `resp_…` ID，透過具型別存取器讀取 |
| `openai.responses.created_at` | 回應建立時間，以自 Epoch 以來的秒數計算 |
| `openai.responses.status` | `completed`、`incomplete`、`failed`，… |
| `openai.responses.incomplete_reason` | `max_output_tokens` 或 `content_filter` |

請注意，`response.getMetadata()` 是在串流聚合過程中根據固定欄位集重新建構的，因此 `openai.responses.*` 索引鍵會存在於每個串流區塊（chunk）中，但不會存在於聚合後的回應中。
`getId()`、`getModel()` 與 `getUsage()` 會在聚合後保留。

完成原因（Finish reasons）：
`STOP`、`TOOL_CALLS`、`LENGTH`（因 `max_output_tokens` 而未完成）以及 `CONTENT_FILTER`。
狀態為 `failed` 的回應會擲回 `OpenAiResponsesException`，而不會返回空回答。

## 限制 {#_limitations}

| 領域 | 行為 |
| --- | --- |
| `n`、停止序列（stop sequences）、頻率與目前狀態懲罰（frequency and presence penalties）、`seed`、`logit_bias`、`topK` | 在 Responses API 中無對等項。每個選項會發出一次警告並被忽略。 |
| 音訊輸入與輸出 | 端點不支援。將直接拒絕並顯示明確的錯誤訊息。 |
| 伺服器端對話狀態 | 未實作；請參閱[無狀態性](#statelessness)。 |
| `store` | 一律以 `false` 傳送且不可配置，因為儲存的回應不會傳回可供重播的推理內容。請參閱[無狀態性](#statelessness)。 |
| 背景執行、上下文壓縮、MCP 核准、WebSocket 模式 | 未實作。 |
| 使用儲存備援聊天記憶體時的推理連續性 | 會遺失，因為目前尚無存儲庫能夠持久化訊息組件。使用 `InMemoryChatMemoryRepository` 以及在工具迴圈內部時可保留。請參閱[無損重播](#lossless-replay)。 |
| 相容 OpenAI 的後端（vLLM、Ollama、LiteLLM、閘道） | 通常實作了 `/v1/chat/completions` 但未實作 `/v1/responses`。因此 Chat Completions 仍為預設設定。 |
| GitHub Models | GitHub Models 不支援 Responses API。 |

## 從 Chat Completions 遷移 {#_migrating_from_chat_completions}

1. 設定 `spring.ai.openai.chat.api=responses`。
2. 將選項屬性從 `spring.ai.openai.chat.**` 移至 `spring.ai.openai.responses.**`。大部分名稱維持不變；`max-tokens` 變更為 `max-output-tokens`，而從你的角度來看 `response-format`／`verbosity` 維持不變。
3. 移除任何 `n`、停止序列、懲罰、`seed` 或 `logit_bias` 設定 — 它們在此處會被忽略。
4. 將對 `id`、`role`、`finishReason`、`refusal`、`annotations` 或 `reasoningContent` 的讀取，從助理訊息的元資料移至 `response.getResult().getMetadata()`。此模型不會在訊息上發布任何內容；請參閱[元資料參考](#metadata-reference)。
5. 若你依賴跨回合的推理連續性，請對照[無損重播](#lossless-replay)中的表格檢查你的聊天記憶體存儲庫。目前只有 `InMemoryChatMemoryRepository` 能保留該連續性。
6. 移除任何 `store` 設定。此端點一律傳送 `store=false`；若你依賴 OpenAI 保留 Chat Completions 的輸出，此行為在此處將不再發生。
7. 將請求時的任何 `OpenAiChatOptions` 替換為 `OpenAiResponsesChatOptions`。`OpenAiChatOptions` 的 Builder 可以像其他提供者的選項一樣合併至此模型：`model`、`temperature`、`top-p`、`max-tokens` 和工具會被沿用，但 OpenAI 特有的設定（如 `reasoningEffort`、`responseFormat` 和 `toolChoice`）則不會。
8. `ChatClient` 程式碼、Advisor、`.tools()` 與 `.entity()` 均無需變更。