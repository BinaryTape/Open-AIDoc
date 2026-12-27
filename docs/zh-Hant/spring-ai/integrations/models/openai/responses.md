# OpenAI Responses API

Spring AI 透過 `OpenAiResponsesChatModel` 支援 OpenAI 的 Responses API (`/v1/responses`)，這是除 [OpenAI Chat](./chat.md) 中所述的 Chat Completions 之外的第二個 OpenAI `ChatModel`。

Responses API 是 OpenAI 推出新功能的端點。
選擇它的兩個原因：

- ***推理與工具呼叫並行。*** 從 GPT-5.4 開始，Chat Completions 不支援在 reasoning effort 非 `none` 的情況下進行工具呼叫。
  Responses 則支援。
  如果你正在基於目前的旗艦模型建構 Agent，這是一個正確性落差，而不僅是缺少某項功能。
- ***推理摘要與伺服器端執行的工具。*** Web 搜尋、檔案搜尋、程式碼直譯器、遠端 MCP 和影像產生都在 OpenAI 自身的請求內部執行，且會傳回推理摘要而非隱藏。

::: warning
`OpenAiResponsesChatModel` 是***無狀態的***。
每次呼叫都會發送完整的 `Prompt`；永遠不會要求 OpenAI 記住你的對話。
此處的「Responses API」並不代表「OpenAI 為你儲存 thread」— 請參閱[無狀態性](#statelessness)。
:::

::: warning
在對話記憶體存儲庫中，只有 `InMemoryChatMemoryRepository` 能完整保留包含推理在內的對話。
[工作階段記憶體](../../../memory/session/index.md) 會儲存每則訊息的各個部分，因此其存儲庫（例如 [JDBC 存儲庫](../../stores/session-jdbc.md)）也會保留推理內容。

在遺失連貫性的情況下，對話仍然有效且答案依然正確；模型只是在每個輪次從頭開始推理。
在單一工具迴圈內部，連貫性一律會被保留，因為對話記憶體位於迴圈外部。
:::

## 前置需求 {#_prerequisites}

與 [OpenAI Chat](./chat.md) 相同：透過 `spring.ai.openai.api-key` 設定 API 金鑰，並在類別路徑中加入 `spring-ai-starter-model-openai` starter。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

## 選取端點 {#_selecting_the_endpoint}

OpenAI 是 Spring AI 的預設聊天提供者，且 `ChatClient` 自動設定正好需要一個 `ChatModel` Bean，因此這兩個 OpenAI 端點是互斥的，而不是同時配置。
可透過一個屬性來選擇要使用哪一個：

```properties
# chat-completions (預設值) | responses
spring.ai.openai.chat.api=responses
```

設定為 `responses` 時，自動設定會建立單一 `OpenAiResponsesChatModel` Bean，且不會建立 `OpenAiChatModel` Bean。
連線設定保持不變，仍位於 `spring.ai.openai` 下。

如果你確實兩者都需要 — 例如使用 Chat Completions 進行低成本分類，並使用 Responses 執行 Agent — 請將該屬性保留為預設值，並自行宣告第二個模型：

```java
@Bean
OpenAiResponsesChatModel agentChatModel() {
	return OpenAiResponsesChatModel.builder()
		.options(OpenAiResponsesChatOptions.builder()
			.model("gpt-5.4-mini")
			.reasoningEffort("medium")
			.build())
		.build();
}
```

請注意，宣告第二個 `ChatModel` Bean 會使 `ChatClient` 自動設定產生模稜兩可的情況，因此請將其中一個標記為 `@Primary`，或明確建構你的 `ChatClient` 執行個體。

## 聊天屬性 {#_chat_properties}

使用 `spring.ai.openai.responses` 前綴來配置模型。

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| spring.ai.openai.responses.model | 要使用的模型。 | `gpt-5.4-mini` |
| spring.ai.openai.responses.max-output-tokens | 產生的 token 上限，包含推理 token。 | - |
| spring.ai.openai.responses.temperature | 取樣溫度。 | - |
| spring.ai.openai.responses.top-p | 核取樣 (Nucleus sampling)。 | - |
| spring.ai.openai.responses.reasoning-effort | `none`、`minimal`、`low`、`medium` 或 `high`。 | - |
| spring.ai.openai.responses.reasoning-summary | `auto`、`concise` 或 `detailed`。 | - |
| spring.ai.openai.responses.verbosity | `low`、`medium` 或 `high`。 | - |
| spring.ai.openai.responses.strict | 是否以 strict 模式發送工具結構描述 (schema)。 | false |
| spring.ai.openai.responses.parallel-tool-calls | 模型是否可以同時請求多個工具。 | - |
| spring.ai.openai.responses.max-tool-calls | 單次回應中工具呼叫的上限。 | - |
| spring.ai.openai.responses.tool-choice | `auto`、`none`、`required`，或指定函式或託管工具類型的 JSON 物件。 | - |
| spring.ai.openai.responses.include | 額外的回應欄位，例如 `web_search_call.results`。 | - |
| spring.ai.openai.responses.truncation | `auto` 表示在上下文溢位時捨棄項目，`disabled` 表示直接失敗。 | - |
| spring.ai.openai.responses.service-tier | 處理層級。 | - |
| spring.ai.openai.responses.prompt-cache-key | 提示快取的快取索引鍵。 | - |
| spring.ai.openai.responses.safety-identifier | 穩定且非識別性的終端使用者識別碼。 | - |
| spring.ai.openai.responses.metadata | 附加到回應的任意鍵/值組。 | - |
| spring.ai.openai.responses.extra-body | 額外的請求主體屬性。 | - |
| spring.ai.openai.responses.hosted-tools.web-search.enabled | 啟用伺服器端 Web 搜尋。 | false |
| spring.ai.openai.responses.hosted-tools.web-search.search-context-size | `low`、`medium` 或 `high`。 | - |
| spring.ai.openai.responses.hosted-tools.web-search.allowed-domains | 將結果限制在這些網域中。 | - |
| spring.ai.openai.responses.hosted-tools.file-search.vector-store-ids | 要搜尋的向量存儲庫；設定任一項即可啟用該工具。 | - |
| spring.ai.openai.responses.hosted-tools.file-search.max-num-results | 最大結果數量。 | - |
| spring.ai.openai.responses.hosted-tools.code-interpreter.enabled | 啟用伺服器端 Python 執行。 | false |
| spring.ai.openai.responses.hosted-tools.image-generation.enabled | 啟用伺服器端影像產生。 | false |

::: info
預設模型 `gpt-5.4-mini` 僅在推理投入程度 (reasoning effort) 為 `none`（亦為其預設值）時才接受 `temperature` 和 `top-p`。
:::

連線屬性（`api-key`、`base-url`、`timeout`、`max-retries`、`proxy`、`custom-headers`、Microsoft Foundry 和 GitHub Models 旗標）與 `spring.ai.openai` 下的其他 OpenAI 模型共用，並可在 `spring.ai.openai.responses` 下針對個別模型覆寫。

所有這些設定也可以透過 `OpenAiResponsesChatOptions` 在每次請求時個別指定：

```java
ChatResponse response = chatModel.call(new Prompt("Plan a two-day trip to Rome.",
		OpenAiResponsesChatOptions.builder()
			.model("gpt-5.4-mini")
			.reasoningEffort("medium")
			.reasoningSummary("auto")
			.maxOutputTokens(1024)
			.build()));
```

## 無狀態性 {#statelessness}

Spring AI 目前僅實作 Responses API 的無狀態模式。

因此，每次請求都會發送 `store: false`，且此設定不可自訂。
基於以下兩個原因，這兩者都關乎正確性而非單純的偏好：

- OpenAI 沒有需要保留的內容。
  對話記錄存在於 `Prompt` 中，且不支援 `previous_response_id` 亦不支援伺服器端對話，因此儲存的回應只是一份無人讀取的副本。
- 這是使推理重播能夠正常運作的關鍵。
  若設定為 `store: true`，OpenAI 會在伺服器端保留推理內容以供 `previous_response_id` 參照，且不會回傳推理內容供後續傳回，因此 `include: ["reasoning.encrypted_content"]` 將一無所獲，連貫性也會在不知不覺中遺失。

因此，OpenAI 不會代表 Spring AI 保留回應；但你所屬組織的資料保留設定仍然適用於請求本身。

## Assistant 輪次的無損重播 {#lossless-replay}

推理模型將其思維鏈以***不透明的加密二進位大型物件 (Blob)*** 形式傳回，你無法直接讀取。
為了在工具呼叫或後續輪次中保持模型的思緒連貫，必須在下一次請求中將完全相同的二進位大型物件 (Blob) 傳回。
遺漏它不會產生錯誤 — 只會導致較差的回答、消耗更多 token 以及重複運算。

因此，整個 Assistant 輪次並非單一訊息，而是具有型別項目的記錄副本 (transcript) — 一個推理項目，接著是它產生的函式呼叫，最後是文字訊息。
該副本即為 Assistant 訊息中有序的 `List<MessagePart>`，每個項目對應一個部分，從而保留了交錯結構，且加密二進位大型物件 (Blob) 會隨著其所屬的推理內容一同傳遞：

| 輸出項目 | 訊息部分 |
| --- | --- |
| `reasoning` | `ReasoningPart`，其 `payload()` 為 `OpaquePayload("openai.responses", "encrypted_content", <blob>)` |
| `message` | `TextPart` |
| `function_call` | `ToolCallPart`，其 `ToolCall.id()` 即為 `call_id` |
| 帶有結果的 `image_generation_call` | `MediaPart`，亦可透過 `getMedia()` 檢視 |
| 其他任何項目，包含 SDK 尚未建立模型的項目類型 | `UnknownPart`，逐字保留該項目 |

在下一次請求中，每個部分都會依照部分順序轉換回其原本的項目。
項目的識別碼、項目狀態以及 Assistant 訊息的 `phase` 會隨附在該部分的 `attributes()` 中，因為若沒有這些資訊便無法重建項目。

有兩項內容特意不進行重播：前一個 Assistant 輪次中的引文 `annotations`（它們仍可在產生元資料中讀取，但對模型毫無用處），以及產生的媒體（API 沒有對應的輸入項目）。

僅當推理部分的有效負載來自此提供者時才會重播，這由 `ReasoningPart.replayableTo("openai.responses")` 回報。
Responses API 會拒絕沒有自身加密內容的推理，因此由 Anthropic 或 Bedrock 產生的推理部分，或是有效負載在傳輸途中遺失的部分，都會以 `DEBUG` 日誌跳過，而不是發送後被拒絕。
該輪次仍會繼續執行；模型只會單純地從頭開始推理。

## 工具呼叫 {#_tool_calling}

應用程式端工具的運作方式與在 `OpenAiChatModel` 中完全相同，皆透過 `ToolCallingAdvisor` 進行。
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

此端點具有兩種特有行為：

- ***除非設定了 `strict`，否則工具結構描述會以 non-strict 形式發送***。
  省略該旗標時，Responses API 會嘗試使用 strict 模式，而 Spring AI 產生的結構描述往往無法滿足該模式，因此明確發送該旗標可確保工具在兩個 OpenAI 模型之間的行為保持一致。
- ***伺服器端執行的工具永遠不會以工具呼叫的形式出現。***
  它們會回報在產生元資料的 `openai.responses.hosted_tool_calls` 索引鍵下，因此 `ToolCallingAdvisor` 絕不會尋找名為 `web_search` 的本機回呼。

## 伺服器端執行的工具 {#_server_executed_tools}

這些工具在 OpenAI 的請求內部執行；你的應用程式無需執行任何動作。

```java
var options = OpenAiResponsesChatOptions.builder()
	.model("gpt-5.4-mini")
	.hostedTools(
			new HostedTool.WebSearch("high", List.of("spring.io")),
			HostedTool.FileSearch.of("vs_abc123"),
			HostedTool.CodeInterpreter.of(),
			HostedTool.Mcp.of("my-server", "https://mcp.example.com"),
			HostedTool.ImageGeneration.of())
	.build();
```

`HostedTool.Raw` 是在 Spring AI 支援具型別宣告之前，使用 OpenAI 新推出工具的應急途徑：

```java
new HostedTool.Raw(Map.of("type", "local_shell"))
```

來自 Web 與檔案搜尋的引文會出現在產生元資料的 `annotations` 索引鍵下。
產生的影像會作為 `Media` 出現在 Assistant 訊息中，並標記有該項目回報的 `output_format`。

由於 MCP 核准的來回交互尚未實作，因此 `HostedTool.Mcp` 在建構時會拒絕 `requireApproval = "always"`：因為 `mcp_approval_request` 會導致輪次結束且工具未執行。
請使用 `never`。

## 推理 {#_reasoning}

```java
var options = OpenAiResponsesChatOptions.builder()
	.model("gpt-5.4-mini")
	.reasoningEffort("medium")
	.reasoningSummary("auto")
	.build();

ChatResponse response = chatModel.call(new Prompt("...", options));
String summary = response.getResult().getMetadata().get(OpenAiResponsesMetadata.REASONING_CONTENT);
```

OpenAI 絕不傳回原始推理文字 — 僅傳回摘要和加密二進位大型物件 (Blob)。
推理 token 計數可透過原生用量物件取得：`response.getMetadata().getUsage().getNativeUsage()`。

Spring AI 始終會在請求中加入 `include: ["reasoning.encrypted_content"]`。
這是此模型僅有的兩個架構層級預設值之一，其存在是為了確保正確性：如果沒有傳回二進位大型物件 (Blob)，重播推理輪次將變得完全不可能，而不僅僅是效果降級。
另一個預設值是上述的 non-strict 工具結構描述。

## 結構化輸出 {#_structured_output}

`ChatClient.entity()` 的運作方式保持不變。
在底層實作中，`response_format` 會轉換為 `text.format`。

```java
ActorFilms films = ChatClient.create(chatModel)
	.prompt("Generate the filmography for a random actor.")
	.call()
	.entity(ActorFilms.class);
```

## 多模態輸入 {#_multimodal_input}

支援影像（透過 URL 或位元組）與 PDF。

::: code-group

```java [MediaPart]
var media = Media.builder()
    .mimeType(MimeTypeUtils.IMAGE_PNG)
    .data(new ClassPathResource("/chart.png"))
    .build();

var userMessage = UserMessage.builder()
    .part(TextPart.of("Explain this chart."))
    .part(MediaPart.of(media))
    .build();

String description = ChatClient.create(chatModel)
    .prompt()
    .messages(userMessage)
    .call()
    .content();
```

```java [media(…)]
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

:::

此端點不支援音訊輸入與輸出，且會傳回明確的錯誤訊息進行拒絕；若需音訊功能，請使用 `OpenAiChatModel`。

## 存取具型別的輪次記錄 {#_typed_access_to_the_turn_transcript}

如果你需要結構化記錄而非扁平化的訊息，可以讀取其各個組成部分：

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

`getReasoning()`、`getToolCalls()`、`getMedia()` 和 `getText()` 是相同清單的檢視，因此熟悉的存取子方法仍可繼續使用。
此處沒有特定於 OpenAI 的 `AssistantMessage` 子類別：各個部分皆獨立於提供者，這使得在串流聚合或對話記憶體往返之後，重播功能仍可正常運作。

## 元資料參考 {#metadata-reference}

Assistant 訊息不攜帶任何元資料。
輪次中除了組成部分之外所回報的所有內容，描述的都是單次回應而非訊息本身，因此它們存在於產生元資料與回應元資料上；訊息元資料會被某些對話記憶體存儲庫保留，而被其他存儲庫捨棄，因此它不適合存放任何關鍵資訊。
這與 `OpenAiChatModel` 不同，後者會在訊息上發佈 `id`、`role`、`finishReason`、`refusal`、`annotations` 以及 `reasoningContent`。
下表中的鍵名在適用之處保留了這些名稱，因此更換 Bean 僅會改變你讀取它們的位置。

在產生元資料上，使用 `response.getResult().getMetadata()` 進行讀取：

| 索引鍵 | 含義 |
| --- | --- |
| `getFinishReason()` | 透過具型別存取子而非索引鍵取得 `STOP`、`TOOL_CALLS`、`LENGTH` 或 `CONTENT_FILTER` |
| `openai.responses.status` | `completed`、`incomplete`、`failed`，… |
| `openai.responses.incomplete_reason` | `max_output_tokens` 或 `content_filter` |
| `openai.responses.hosted_tool_calls` | 伺服器端執行的工具呼叫，格式為 `{type, id, status}` 項目 |
| `refusal` | 模型的拒絕文字，或空字串 |
| `annotations` | 附加至產生文字的引文 |
| `reasoningContent` | 推理摘要：推理項目之間以換行分隔，單一項目的摘要項目之間以空行分隔 |

`reasoningContent` 是扁平化的檢視，發佈在 `OpenAiChatModel` 與 DeepSeek 所使用的索引鍵下。
具權威性的形式是 `ReasoningPart`，它將每個推理項目分開保留在所論證的工具呼叫位置中，並攜帶重播所需的加密內容。

`openai.responses.hosted_tool_calls` 概括了單一請求內部的活動，因此在下一輪中無需重播任何內容；每個項目的權威副本是其對應到的 `UnknownPart`，其中逐字保存了該項目。

`annotations` 索引鍵僅在名稱上與 `OpenAiChatModel` 相符。
此模型發佈 `List<Map<String, Object>>`；而 `OpenAiChatModel` 發佈 OpenAI SDK 自身的註解物件。
當你在兩者之間切換 Bean 時，轉換項目的程式碼需要相應調整。

在回應元資料上，使用 `response.getMetadata()` 進行讀取：

| 索引鍵 | 含義 |
| --- | --- |
| `getId()` | 透過具型別存取子取得回應的 `resp_…` 識別碼 |
| `openai.responses.created_at` | 回應建立時間（自 Unix 紀元以來的秒數） |
| `openai.responses.status` | `completed`、`incomplete`、`failed`，… |
| `openai.responses.incomplete_reason` | `max_output_tokens` 或 `content_filter` |

請注意，在串流聚合期間，`response.getMetadata()` 會根據固定的欄位集重建，因此 `openai.responses.*` 索引鍵會存在於每個串流區塊 (chunk) 中，但不會出現在聚合後的回應中。
`getId()`、`getModel()` 和 `getUsage()` 在聚合後仍會保留。

結束原因 (Finish reasons)：
`STOP`、`TOOL_CALLS`、`LENGTH`（因 `max_output_tokens` 而未完成）以及 `CONTENT_FILTER`。
狀態為 `failed` 的回應會擲回 `OpenAiResponsesException`，而不是傳回空的答案。

## 限制 {#_limitations}

| 領域 | 行為 |
| --- | --- |
| `n`、停止序列 (stop sequences)、頻率與目前狀態懲罰 (frequency and presence penalties)、`seed`、`logit_bias`、`topK` | Responses 中無對等項目。每個選項會發出一次警告並被忽略。 |
| 音訊輸入與輸出 | 該端點不支援。會以明確的訊息拒絕。 |
| 伺服器端對話狀態 | 未實作；請參閱[無狀態性](#statelessness)。 |
| `store` | 始終發送為 `false` 且不可配置，因為儲存的回應不會傳回可重播的推理內容。請參閱[無狀態性](#statelessness)。 |
| 背景執行、上下文壓縮、MCP 核准、WebSocket 模式 | 未實作。 |
| 跨輪次的推理連貫性 | 除 `InMemoryChatMemoryRepository` 外的對話記憶體存儲庫將會遺失連貫性，因為它們不會保留訊息部分。在 `InMemoryChatMemoryRepository`、[工作階段記憶體](../../../memory/session/index.md) 存儲庫以及工具迴圈內部則會保留。請參閱[無損重播](#lossless-replay)。 |
| 相容 OpenAI 的後端（vLLM、Ollama、LiteLLM、閘道器） | 通常實作 `/v1/chat/completions` 但未實作 `/v1/responses`。出於這個原因，Chat Completions 仍為預設值。 |
| GitHub Models | GitHub Models 不支援 Responses API。 |

## 從 Chat Completions 遷移 {#_migrating_from_chat_completions}

1. 設定 `spring.ai.openai.chat.api=responses`。
2. 將選項屬性從 `spring.ai.openai.chat.**` 移至 `spring.ai.openai.responses.**`。
   大部分名稱均沿用；`max-tokens` 變更為 `max-output-tokens`，而從使用者的角度來看，`response-format`/`verbosity` 保持不變。
3. 移除任何 `n`、停止序列、懲罰、`seed` 或 `logit_bias` 設定 — 它們在此處會被忽略。
4. 將對 `id`、`role`、`finishReason`、`refusal`、`annotations` 或 `reasoningContent` 的任何讀取從 Assistant 訊息的元資料移至 `response.getResult().getMetadata()`。
   此模型不會在訊息上發佈任何內容；請參閱[元資料參考](#metadata-reference)。
5. 如果你依賴跨輪次的推理連貫性，請使用 `InMemoryChatMemoryRepository` 或[工作階段記憶體](../../../memory/session/index.md)。
   其他對話記憶體存儲庫不會保留訊息部分，因此會遺失連貫性。
6. 移除任何 `store` 設定。
   此端點一律發送 `store=false`；如果你先前依賴 OpenAI 保留 Chat Completions 的輸出，在此處將不再支援。
7. 將任何請求時使用的 `OpenAiChatOptions` 替換為 `OpenAiResponsesChatOptions`。
   `OpenAiChatOptions` 建構器會像其他提供者的選項一樣合併到此模型中：`model`、`temperature`、`top-p`、`max-tokens` 和工具會被沿用，但 OpenAI 特定的設定（例如 `reasoningEffort`、`responseFormat` 和 `toolChoice`）則不會。
8. `ChatClient` 程式碼、Advisors、`.tools()` 和 `.entity()` 無需變更。