# AI 概念

本頁面說明建構 Spring AI 所基於的核心概念。
每個小節將先以通用概念描述，接著指出 Spring AI 中對應實作的部分。
您無需具備機器學習背景也能輕鬆閱讀。

## 模型 {#_models}

AI 模型是透過從大量資料中學習模式，並利用這些模式為新輸入產生對應輸出的程式。
Spring AI 所支援的模型均為預先訓練（pre-trained）模型：模型提供者已經完成訓練，您只需透過 API 使用它們，無需自行進行任何訓練。

不同的模型在輸入與輸出方面有所不同：

![Spring AI 的模型類型及其輸入與輸出](/spring-ai/spring-ai-model-types.svg)

聊天模型（Chat models，亦稱為大型語言模型，LLM）功能最為全面，Spring AI 的大部分功能都是圍繞著它們建構的。
其他類型的模型則各司其職，通常在處理特定工作時速度更快且成本更低。

**在 Spring AI 中：** 每種模型類型都有便攜且一致的 API（例如 `ChatModel` 或 `EmbeddingModel`），並已針對多個提供者進行實作。
請參閱[模型 API](./models/index.md)與[模型提供者](./integrations/models/index.md)。

## 訊息與角色 {#_messages_and_roles}

聊天模型接收的不是單一字串，
而是一個訊息清單，且每條訊息都有其角色：

- **系統（system）**訊息指示模型的行為方式，例如使用的語氣或需遵守的規則。
- **使用者（user）**訊息包含使用者的提問。
- **助手（assistant）**訊息包含模型先前的回覆，以便模型能延續對話。
- **工具（tool）**訊息包含模型所要求的工具呼叫結果。

訊息所能承載的不僅僅是文字。
對於[多模態（multimodal）](./multimodality.md)模型，使用者訊息可以包含圖片、音訊或文件。
助手訊息可以包含推理過程（某些模型在產生回答前會先產出推理），以及呼叫工具的請求。
Spring AI 將這些內容作為每條訊息中的有序部分清單進行管理。

**在 Spring AI 中：** `SystemMessage`、`UserMessage`、`AssistantMessage` 與 `ToolResponseMessage`，以及它們的[訊息組成部分](./models/chat.md#message-parts)。

## 提示詞與提示詞範本 {#_prompts_and_prompt_templates}

提示詞（Prompt）是指在單一請求中傳送給模型的所有內容：包括訊息以及相關選項（如模型名稱或溫度值 temperature）。

提示詞的措辭會對回覆結果產生巨大影響。
撰寫效果良好的提示詞稱為「提示工程」（prompt engineering），其技巧會隨著模型的演進而改變。
一個著名的例子是，在問題中加入「讓我們一步一步思考」（Let’s think step by step），能讓模型在推理任務上表現得更出色（[Kojima et al., 2022](https://arxiv.org/abs/2205.11916)）。

大多數提示詞都包含固定部分以及隨著每個請求變化的動態部分。
提示詞範本保留了固定部分，並為其餘部分提供占位符號：

```text
Tell me a {adjective} joke about {topic}.
```

範本就像 Spring MVC 中的檢視：透過鍵值對應的 Map 來填入占位符號，最終生成的結果文字將發送給模型。

**在 Spring AI 中：** `PromptTemplate`，由 `TemplateRenderer` 進行轉譯，預設以 [StringTemplate](https://www.stringtemplate.org/) 為基礎。
請參閱[提示詞與範本](./prompts/index.md)以及[提示工程模式](./prompts/patterns.md)。

## Token 與上下文視窗 {#_tokens_and_the_context_window}

模型閱讀的不是單字，而是 Token：即單詞的片段。
以英文來說，一個 Token 平均大約是四分之三個單字，因此 100 個英文單字大約相當於 130 個 Token。

![拆分為 Token 的句子](/spring-ai/spring-ai-tokens.svg)

Token 的重要性體現在兩個層面：

- **成本。** 託管模型會根據輸入與輸出的 Token 數量進行計費。
- **上下文視窗（Context window）。** 模型在單一請求中能處理的 Token 數量是有限的。
  這個限制取決於模型本身，範圍從幾千到上百萬個 Token 不等。

過長的對話、大型文件或過多的工具都可能填滿上下文視窗。
因此，應用程式必須做出取捨：是傳送文件的相關片段、對話的近期部分，還是特定任務所需的工具。

**在 Spring AI 中：** 每次呼叫的 Token 使用量都會記錄在[回應元資料](./chatclient/response-metadata.md)與[指標](./observability/index.md)中。
[壓實（Compaction）](./memory/session/compaction.md)可讓對話保持在上下文視窗內，[擷取（Retrieval）](./rag/index.md)可篩選出文件的相關部分，而[工具搜尋](./tools/tool-search.md)則負責選取相關的工具。

## 串流 {#_streaming}

聊天模型是逐個 Token 產生回答的，對於較長的回覆可能需要耗費數秒。
應用程式無需等待完整回答產生，而是可以採用串流（streaming）方式：在產生回應時以小片段形式接收，並即時展示給使用者。

**在 Spring AI 中：** `ChatClient` 除了 `call()` 之外，還提供了 `stream()` 方法，傳回響應式的 `Flux`。
聊天模型、文字轉語音（text-to-speech）模型與語音轉錄（transcription）模型皆支援串流。
請參閱[回應與串流](./chatclient/responses.md)。

## 嵌入向量 {#_embeddings}

嵌入向量（Embedding）是由一組數字構成的清單（即向量），用來表示一段文字或一張圖片的語意。
它由嵌入模型計算得出。

語意相似的文字所轉換出的向量在空間中會彼此接近。
透過測量兩個向量之間的距離，應用程式即可計算出兩段文字的相似程度，即使它們使用的是截然不同的詞彙。
這正是語意搜尋、推薦系統以及檢索增強生成（RAG）的基礎。

![文字、其嵌入向量以及在向量空間中的距離](/spring-ai/spring-ai-embeddings.svg)

您不需要知道這些數字是如何計算出來的即可使用嵌入向量。
只需了解「向量接近代表語意相似」即可。

**在 Spring AI 中：** [`EmbeddingModel`](./models/embeddings.md) 用於計算嵌入向量，而 [`VectorStore`](./rag/vector-store/index.md) 則負責儲存它們並找出與查詢最接近的結果。

## 結構化輸出 {#_structured_output}

聊天模型預設以純文字回答。
然而，應用程式通常需要結構化資料：例如 Java 物件、清單或 Map。

從模型取得結構化資料有兩種方式：

- **格式指示（Format instructions）。** 應用程式在提示詞中加入預期格式的描述（例如 JSON 結構結構定義 schema），並對回覆的文字進行轉換。
  這種方式適用於任何模型，但模型仍有可能以非預期格式回答。
- **原生結構化輸出（Native structured output）。** 許多提供者本身就能將回覆限制在特定的 JSON schema 內。

在這兩種情況下，應用程式都可以根據 schema 驗證回覆內容，並在回答無效時要求模型進行自我修正。

![帶有格式指示的結構化輸出](/spring-ai/spring-ai-structured-output.svg)

**在 Spring AI 中：** `ChatClient` 可透過 `.entity(…)` 傳回 Java 型別。
請參閱[結構化輸出](./structured-output/index.md)、[提供者原生結構化輸出](./structured-output/native.md)以及[結構結構定義驗證與自我修正](./structured-output/validation.md)。

## 將您的資料與 API 導入模型 {#_bringing_your_data_apis_to_the_ai_model}

模型只能掌握其訓練資料中包含的知識。
它的知識截止於特定的日期，且從未見過非公開的資料，例如貴公司的內部文件與資料庫。
此外，模型本身無法獨立採取行動：它無法主動查詢資料或更改任何內容。

有三種方法可以改變這一點：

- **微調（Fine-tuning）**：使用您的資料對模型進行進一步訓練。
  這需要機器學習專業知識與大量的運算資源，且許多模型並不提供此功能。
- **在提示詞中新增上下文**：在發出請求時，將該請求所需的資訊一併提供給模型。
  這是最常見的方法，其中檢索增強生成（RAG）是其核心技術。
- **工具呼叫（Tool calling）**：允許模型要求您的應用程式執行程式碼、提取資訊或採取行動。

### 檢索增強生成 {#concept-rag}

檢索增強生成（Retrieval Augmented Generation，RAG）會將與問題相關的文件片段加入到提示詞中。
它包含兩個階段：

1. **資料攝取（Ingestion）**，預先完成。
   讀取文件、將其拆分成多個區塊（chunks）、計算每個區塊的嵌入向量，並將這些區塊儲存在向量存儲庫中。
   一個區塊應盡可能保持相關內容的完整性（例如整個段落或整個表格），且相對於上下文視窗而言應該要足夠小。
2. **檢索（Retrieval）**，針對每個問題即時執行。
   找出嵌入向量與問題最接近的區塊，將它們加入提示詞中，並讓模型根據這些資料進行回答。

![檢索增強生成：資料攝取與檢索](/spring-ai/spring-ai-rag.svg)

**在 Spring AI 中：** [ETL 管線](./rag/etl/index.md)負責資料攝取，而 `QuestionAnswerAdvisor` 與 `RetrievalAugmentationAdvisor` 負責檢索。
請參閱[檢索增強生成](./rag/index.md)以及[與您的文件對話](./tutorials/rag.md)教學。

### 工具呼叫 {#concept-fc}

工具呼叫（Tool calling）允許模型使用您的程式碼。
應用程式向模型描述其工具：包含名稱、描述以及每個工具的參數架構（schema）。
當模型需要使用工具時，它不會直接產生回答，而是發出呼叫該工具的請求，並附帶它所選擇的引數。
應用程式執行該工具並將結果傳回給模型，模型隨後繼續處理，直到能給出最終回答。

![工具呼叫迴圈](/spring-ai/spring-ai-tool-calling.svg)

模型本身絕不會直接執行程式碼。
它只負責提出請求，最終由您的應用程式決定要執行什麼。

**在 Spring AI 中：** 工具是標註有 `@Tool` 的方法，透過 `.tools(…)` 傳遞給 `ChatClient`。
`ToolCallingAdvisor` 會自動為您處理呼叫循環。
請參閱[工具呼叫](./tools/index.md)以及[為模型賦予工具](./tutorials/tools.md)教學。

### 模型上下文協定 {#concept-mcp}

模型上下文協定（Model Context Protocol，MCP）是一種開放標準，用於向 AI 應用程式提供工具、資源與提示詞。
提供這些內容的程式稱為 MCP 伺服器，而 AI 應用程式則透過 MCP 用戶端來使用它們。
藉由 MCP，工具只需撰寫一次，即可被任何支援該協定的應用程式重複使用。

**在 Spring AI 中：** MCP 用戶端將 MCP 伺服器上的工具包裝為可用的 Spring AI 工具，而 MCP 伺服器則可公開您自己的工具、資源與提示詞。
請參閱[模型上下文協定](./mcp/index.md)以及 Spring AI 應用程式中用戶端與伺服器的[架構圖](./mcp/index.md#mcp-architecture)。

## 建議器 {#_advisors}

許多應用程式在呼叫模型時都需要類似的環節：加入對話歷程記錄、加入擷取的文件、執行工具、記錄請求日誌，或驗證回答內容。
建議器（Advisor）是在呼叫模型前後執行的組件，能夠修改請求與回應內容。
多個 Advisor 可以鏈接在一起（類似 Servlet 過濾器），使每個 Advisor 各自負責單一關注點。

**在 Spring AI 中：** 記憶機制、RAG、工具呼叫與防護欄均以 Advisor 的形式實作，您也可以自訂專屬的 Advisor。
請參閱[建議器](./advisors/index.md)。

## 記憶與工作階段 {#_memory_and_sessions}

模型是無狀態的：它不會記住先前的請求。
為了維持對話連續性，應用程式必須儲存先前的對話內容，並在發送新請求時將相關部分一併傳送。

工作階段（Session）負責保存單次對話，將對話中發生的訊息與事件記錄為日誌。
當對話長度超過上下文視窗的限制時，應用程式會對其進行壓實，例如僅保留最近的對話輪次，或是對先前的對話進行摘要。

**在 Spring AI 中：** [工作階段記憶](./memory/session/index.md)儲存對話、壓縮內容，並允許模型對其進行搜尋。
請參閱[記憶](./memory/index.md)以及[具有工作階段的對話應用程式](./tutorials/sessions.md)教學。

## 代理 {#_agents}

代理（Agent）是一種由模型決定下一步行動的應用程式。
它呼叫工具、讀取結果，並決定下一個步驟，在此迴圈中持續運作，直到任務完成。
由於模型會採取實際行動，代理通常會請求人為介入以核准關鍵操作。
圍繞模型以使其正常運作的所有支援機制（從迴圈與工具到記憶與檢查機制），統稱為代理的*安全裝備*（harness）：代理（Agent）= 模型（Model）+ 安全裝備（Harness）。

工作流程（Workflow）則是相反的做法：由應用程式決定步驟，並在固定節點呼叫模型。
許多應用程式會將兩者結合使用。

**在 Spring AI 中：** 代理是由本頁面提到的各個基礎模組所構建而成。
對於基於 `ChatClient` 構建的代理，其 Harness 的骨幹就是用戶端的 Advisor 鏈。
透過孵化中的 [`Agent<I, O>`](./agents/foundations.md) API，`ModelGraphAgent` 可以將 Harness 建構為型別安全的圖（graph），而 `GraphAgent` 則能在工作流程中協調多個代理。
請參閱[代理 Harness](./agents/index.md#agent-harness)、[以圖形表示的代理](./agents/graph.md)、[工作流程模式範例](./agents/patterns.md)與[工具呼叫確認](./tools/confirmation.md)。

## 評估與防護輸出 {#concept-evaluating-ai-responses}

模型的回答並非完全確定性的，且可能會出現錯誤。
兩種實務做法有助於改善此問題：

- **評估（Evaluation）**：檢查回答的品質，通常在測試階段進行。
  常見的做法是要求另一個模型來判斷該回答是否與問題相關，或是否有檢索到的文件作為依據支援。
- **防護欄（Guardrails）**：在應用程式執行時檢查輸入與輸出，並阻擋不合規的內容（例如提示詞注入或有害內容）。
  審核（moderation）或決策模型執行此檢查時，通常比一般聊天模型更快且更便宜。

**在 Spring AI 中：** `Evaluator` API 提供 `RelevancyEvaluator` 與 `FactCheckingEvaluator`，請參閱[評估與測試](./evaluation/index.md)。
關於防護欄，請參閱[防護欄](./resilience/guardrails.md)。

## 可觀測性 {#_observability}

AI 應用程式通常比多數傳統應用程式更難掌握其運作狀況：模型的回覆不固定、呼叫耗時且伴隨成本，而且代理可能需要執行多個步驟。
可觀測性（Observability）讓這一切變得透明可見，包括每次呼叫的耗時與 Token 使用量等指標，以及追蹤請求在模型、Advisor、工具與向量存儲庫之間傳遞路徑的追蹤（traces）。

**在 Spring AI 中：** 透過 Micrometer 為 `ChatClient`、Advisor、模型、工具及向量存儲庫提供指標與追蹤支援。
請參閱[可觀測性](./observability/index.md)。