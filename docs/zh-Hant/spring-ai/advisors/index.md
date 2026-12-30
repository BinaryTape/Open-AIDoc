# Advisor

每個 `ChatClient` 呼叫都由一條 Advisor 鏈執行。
Advisor 是一個環繞模型呼叫執行的組建：它可以在模型看到請求之前修改請求、在你的程式碼看到回應之前修改回應、多次呼叫模型，或完全不呼叫模型直接返回回應。
Advisor 之於 `ChatClient`，就像篩選器（Filter）之於 Servlet 容器一樣。

`ChatClient` 的大部分功能都是 Advisor：
[工作階段記憶體](../memory/session/chat-client.md)、[檢索增強生成](../rag/index.md)、[工具呼叫迴圈](../tools/loop.md)、[架構驗證](../structured-output/validation.md)、[護欄 (Guardrails)](../resilience/guardrails.md) 以及記錄。
甚至對模型的呼叫也是由鏈中的最後一個 Advisor 完成的。
要了解 `ChatClient` 呼叫執行了什麼操作，請查看其 Advisor 鏈。
對於建構在 `ChatClient` 上的 Agent 而言，這條鏈是其 [Harness（控管基架）](../agents/index.md#agent-harness) 的骨幹，也就是 Agent 中非模型的部分。

## Advisor 模型的四項規則 {#advisor-model}

1. **呼叫是沿著已排序堆疊向下傳遞的一趟執行。**
   `ChatClient` 會根據順序對一次呼叫中的所有 Advisor 進行排序，並從第一個執行到最後一個（最後一個負責呼叫模型）。
   請求以 `ChatClientRequest` 的形式向下傳遞，回應則以 `ChatClientResponse` 的形式向上返回。
2. **每個 Advisor 都環繞著鏈的其餘部分執行。**
   它包含在呼叫下一個 Advisor 之前執行的程式碼，以及在下一個 Advisor 返回後執行的程式碼。
   兩者都可以讀取與寫入生命週期超越該次呼叫的狀態，例如[工作階段](../memory/session/index.md)。
3. **Advisor 決定鏈中其餘部分的執行方式。**
   它可以繼續傳遞請求、多次執行鏈的其餘部分，或者完全不執行並直接給出回應。
4. **遞迴 Advisor 會倍增其後續內容的執行次數。**
   位於所有遞迴 Advisor 之前的 Advisor，每次呼叫只執行一次。
   位於遞迴 Advisor 之後的 Advisor，在該遞迴 Advisor 的每一輪中都會執行一次。

以下章節將詳細解釋各項規則。

## Advisor 鏈 {#_the_advisor_chain}

針對每次呼叫，`ChatClient` 都會建構一條鏈：

1. 取得在 Builder 上透過 `defaultAdvisors(…)` 註冊的 Advisor，以及在呼叫時透過 `advisors(…)` 新增的 Advisor。
2. 新增 `ToolCallingAdvisor`，除非鏈中已存在一個，或是已停用自動註冊。
   即使該呼叫未設定任何工具，它也會執行此操作，因為其他 Advisor 可以在呼叫執行期間新增工具。
3. 在末尾新增 `ChatModelCallAdvisor` 與 `ChatModelStreamAdvisor`。
   它們會將 `.entity(…)` 的格式指示新增至提示詞（Prompt）中，或是新增[原生結構化輸出](../structured-output/native.md)的架構，然後呼叫 Chat 模型。
4. 根據 Advisor 的順序（Order）進行排序。

以下鏈使用了工作階段記憶體、檢索與架構驗證：

![ChatClient 呼叫的 Advisor 鏈](/spring-ai/spring-ai-advisor-chain.svg)

鏈在執行時會被逐步消耗：每個 Advisor 都會從中取出下一個 Advisor。
因此，`ChatClient` 會為每次呼叫建構一條全新的鏈。

每個 Advisor 決定要做什麼：

- **傳遞請求，並修改請求或回應。** `QuestionAnswerAdvisor` 會將文件新增至提示詞中，而 `SessionMemoryAdvisor` 則會在模型呼叫前儲存請求的最後一則訊息，並在模型呼叫後儲存回覆。
- **多次執行鏈的其餘部分。** `ToolCallingAdvisor` 在每個工具輪次中都會重新執行其後的所有內容，而 `StructuredOutputValidationAdvisor` 則會在回答不符合其架構時執行此操作。
  請參閱[遞迴 Advisor](./recursive.md)。
- **不呼叫鏈的其餘部分直接回答。** `SafeGuardAdvisor` 在輸入包含被封鎖的字詞時直接回傳拒絕訊息，而 `SemanticCacheAdvisor` 則直接回傳快取的回答。

## 順序 {#_order}

Advisor 的順序由 `getOrder()` 提供，決定了其在鏈中的位置：

- 順序值最低的 Advisor 在前往模型時最先執行，而在返回時最後執行。
  這條鏈的運作方式類似於堆疊。
- `Ordered.HIGHEST_PRECEDENCE` 是最低值，而 `Ordered.LOWEST_PRECEDENCE` 是最高值。
- 順序值相同的 Advisor 之間的執行順序未定義。

相對於遞迴 Advisor 的位置最為關鍵，而工具迴圈是每個鏈都具備的結構。
位於 `ToolCallingAdvisor` 之前的 Advisor 每次呼叫僅執行一次。
位於其後的 Advisor 則會在每個工具輪次中再次執行，並能看到每一次的中間請求與回應。
例如，`SessionTurnAdvisor` 被置於迴圈之前，以便每次對話回合僅記錄一次；而 `SessionMemoryAdvisor` 置於其後，以便每一輪都能看到包含先前輪次工具呼叫在內的對話內容。

這對任何其他遞迴 Advisor 也同樣適用，且輪次會倍增：位於兩個遞迴 Advisor 之後的 Advisor，會針對這兩個 Advisor 的每一輪都執行一次。

| Advisor | 預設順序 | 位置 |
| --- | --- | --- |
| `SessionTurnAdvisor`, `MessageChatMemoryAdvisor`, `VectorStoreChatMemoryAdvisor`, `SemanticCacheAdvisor` | `HIGHEST_PRECEDENCE + 200` | 在工具迴圈之前 |
| `ToolCallingAdvisor`, `ToolSearchToolCallingAdvisor` | `HIGHEST_PRECEDENCE + 300` | 工具迴圈 |
| `SessionMemoryAdvisor` | `HIGHEST_PRECEDENCE + 1000` | 工具迴圈內部 |
| `QuestionAnswerAdvisor`, `RetrievalAugmentationAdvisor`, `SafeGuardAdvisor`, `SimpleLoggerAdvisor` | `0` | 工具迴圈內部 |
| `StructuredOutputValidationAdvisor` | `LOWEST_PRECEDENCE - 2000` | 靠近模型，讓重試僅重複執行模型呼叫 |
| `ChatModelCallAdvisor`, `ChatModelStreamAdvisor` | `LOWEST_PRECEDENCE` | 最後：呼叫模型 |

內建的 Advisor 允許你透過其 Builder 修改順序。
當 `ChatClient` 自動註冊 `ToolCallingAdvisor` 並在鏈中發現位於其後的 `MemoryAdvisor`（例如 `SessionMemoryAdvisor`）時，它會關閉該 Advisor 的內部對話歷程記錄，並將工具輪次的歷程記錄交由該記憶體 Advisor 處理。
如果你是自行註冊 `ToolCallingAdvisor`，可以在其 Builder 上呼叫 `disableInternalConversationHistory()` 來獲得相同行為。

## Advisor 多次執行 {#advisors-repeatable}

Advisor 可能會針對同一個使用者請求執行多次：

- **在它之前的遞迴 Advisor 每執行一輪，它就執行一次。**
  在預設鏈中，位於 `ToolCallingAdvisor` 之後的每個 Advisor 都會在每個工具輪次中重新執行。
- **當你的應用程式再次傳送請求時再次執行。**
  失敗後的重試會從第一個 Advisor 開始執行整條鏈。
  在工具呼叫等待確認後[恢復對話](../tools/confirmation.md#resuming)的呼叫也是如此。

因此，Advisor 必須具備可重複性（Repeatable）：當它再次執行時，產生的結果應與僅執行一次相同。

- **僅修改請求或回應的 Advisor，只要根據其收到的請求來計算變更，就是可重複的。**
  遞迴 Advisor 會自行建構每一輪的請求。
  某個 Advisor 在某一輪中所做的變更不會保留在下一輪的請求中，因此該 Advisor 會重新套用變更。
- **每次呼叫必須僅發生一次的工作，應置於遞迴 Advisor 之前。**
  `SessionTurnAdvisor` 正是基於此原因而在工具迴圈之前執行。
- **絕不可重複發生的工作需要記錄。**
  負責傳送通知或扣款帳戶的 Advisor，必須先在生命週期超越該次呼叫的儲存區中檢查是否已執行過該操作。
  當你的應用程式再次傳送請求時，Advisor 保存在記憶體中的任何資料都不會保留下來。

[編寫 Advisor](./custom.md#repeatable-advisors) 展示了如何在自訂的 Advisor 中遵循此規則。

## 註冊 Advisor {#_registering_advisors}

在 Builder 上註冊每次呼叫都需要的一次性 Advisor；將單次呼叫所需的 Advisor 新增至該呼叫：

```java
ChatClient chatClient = ChatClient.builder(chatModel)
	.defaultAdvisors(SessionAdvisors.builder(sessionService).build()) // 工作階段記憶體 Advisor
	.defaultAdvisors(QuestionAnswerAdvisor.builder(vectorStore).build()) // 檢索
	.build();

String answer = chatClient.prompt()
	.user(userText)
	.advisors(SessionAdvisors.session(sessionId)) // 提供給工作階段 Advisor 的參數
	.advisors(new SimpleLoggerAdvisor()) // 僅用於本次呼叫的 Advisor
	.call()
	.content();
```

`advisors(…)` 還可以向鏈中的 Advisor 傳遞參數。
`SessionAdvisors.session(sessionId)` 是 `advisors(a -> a.param(SessionMemoryAdvisor.SESSION_ID_CONTEXT_KEY, sessionId))` 的捷徑，其鍵與 `MemoryAdvisor.CONVERSATION_ID` 相同。
各 Advisor 的文件中皆有說明其讀取的參數。

[ChatClient 中的 Advisor 與記憶體](../chatclient/advisors.md)展示了更多配置，例如記錄以及工具呼叫 Advisor 的選項。

## 請求、回應與上下文 {#_the_request_the_response_and_the_context}

`ChatClientRequest` 包含 `Prompt` 與上下文 Map，而 `ChatClientResponse` 則包含 `ChatResponse` 以及相同的上下文。
`ChatClient` 會根據 `advisors(…)` 所提供的參數為每次呼叫建立上下文，並新增自己的項目，例如 `.entity(…)` 的輸出格式。

Advisor 利用上下文相互傳遞資訊，也可以在自身內部傳遞：Advisor 可以在向下傳遞時將項目放入上下文中，並在向上返回時讀取它。
請求與回應的 `mutate()` 方法可建立修改後的複本，例如包含增強提示詞的複本。

## 工具呼叫 Advisor {#_the_tool_calling_advisor}

除了呼叫模型的 Advisor 之外，`ToolCallingAdvisor` 是 `ChatClient` 唯一會自行新增的 Advisor。
一條鏈最多只能有一個實作 `ToolAdvisor` 的 Advisor，因此新增自訂的 `ToolCallingAdvisor` 或其子類別（如 `ToolSearchToolCallingAdvisor`）將會取代預設的 Advisor。

若要停用自動註冊（例如想要自行執行工具迴圈）：

- 若要套用至自動設定的 `ChatClient` 的所有呼叫，請設定 `spring.ai.chat.client.tool-calling.enabled=false`；
- 若僅針對單次呼叫，請新增 `.advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))`。

請參閱 [ToolCallingAdvisor](../tools/tool-calling-advisor.md) 與[工具呼叫迴圈](../tools/loop.md)。

## 可觀測性 {#_observability}

鏈中的每個 Advisor 都會被觀測：`spring.ai.advisor` 觀測指標會衡量在該 Advisor（包含其後續 Advisor）中所花費的時間，並帶有其名稱與順序。
在追蹤中，呼叫的 Advisor 鏈會顯示為巢狀 Span。
請參閱[可觀測性](../observability/index.md#_chat_client_advisors)。

## Advisor API {#_the_advisor_api}

Advisor 介面位於 `org.springframework.ai.chat.client.advisor.api` 套件中：

![Advisor API](/spring-ai/spring-ai-advisor-api.svg)

- `CallAdvisor` 用於增強 `call()`，而 `StreamAdvisor` 用於增強 `stream()`。
  若 Advisor 需要同時支援兩者，則實作這兩個介面。
- `BaseAdvisor` 透過 `before(…)` 與 `after(…)` 兩個方法同時實作了這兩者，適用於僅需修改請求與回應、而無需控制鏈中其餘部分呼叫的 Advisor。
- `CallAdvisorChain` 與 `StreamAdvisorChain` 負責呼叫下一個 Advisor。
  它們的 `copy(after)` 方法會建立特定 Advisor 之後的所有 Advisor 鏈，遞迴 Advisor 會多次呼叫此鏈。
- `ToolAdvisor` 與 `MemoryAdvisor` 是標記介面。
  `ChatClient` 使用它們來尋找鏈中的工具呼叫 Advisor 與記憶體 Advisor。

[編寫 Advisor](./custom.md) 展示了如何實作它們。

## 本節內容 {#_in_this_section}

- [內建 Advisor](./built-in.md)
- [編寫 Advisor](./custom.md)
- [遞迴 Advisor](./recursive.md)