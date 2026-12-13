---
title: "提示詞 (Prompts)"
---

# 提示詞 (Prompts) {#_title}

提示詞（Prompt）是引導 AI 模型產生特定輸出的輸入。
這些提示詞的設計與措辭會顯著影響模型的回應品質。

在 Spring AI 與 AI 模型互動的最底層中，處理提示詞的方式有些類似於管理 Spring MVC 中的「檢視 (View)」。
這涉及建立包含動態內容占位符號的大量文字。
隨後，這些占位符號會根據使用者請求或應用程式中的其他程式碼進行替換。
另一個類似的比喻是包含特定運算式占位符號的 SQL 陳述式。

隨著 Spring AI 的演進，它將為與 AI 模型的互動引入更高層級的抽象概念。
本節中說明的基礎類別，就其角色與功能性而言，可以比擬為 JDBC。
例如，`ChatModel` 類別就類似於 JDK 中的核心 JDBC 程式庫。
`ChatClient` 類別則可比擬為 `JdbcClient`，它建置在 `ChatModel` 之上，並透過 `Advisor` 提供更進階的建構，以考量過去與模型的互動、使用額外的上下文文件擴充提示詞，並引入代理行為 (agentic behavior)。

在 AI 領域中，提示詞的結構隨著時間不斷演進。
最初，提示詞只是簡單的字串。
隨著時間推進，它們逐漸擴展為包含特定輸入的占位符號（例如 AI 模型可識別的「USER:」）。
OpenAI 則透過在 AI 模型處理之前將多個訊息字串分類為不同的角色，為提示詞引入了更嚴謹的結構。

## API 概觀 {#_api_overview}

### Prompt {#_prompt}

通常會使用 `ChatModel` 的 `call()` 方法，該方法接受一個 `Prompt` 執行個體並傳回 `ChatResponse`。

`Prompt` 類別作為一個容器，用於存放組織良好的 `Message` 物件序列以及請求的 `ChatOptions`。
每個 `Message` 都體現了提示詞中獨特的角色，其內容和意圖各有不同。
這些角色可以包含各種元素，從使用者提問、AI 產生的回應到相關的背景資訊。
這種安排使我們能夠與 AI 模型進行複雜且詳細的互動，因為提示詞是由多個訊息建構而成，每個訊息都在對話中扮演特定的角色。

以下是 Prompt 類別的精簡版本，為求簡潔省略了建構函式和工具方法：

```java
public class Prompt implements ModelRequest<List<Message>> {

    private final List<Message> messages;

    private ChatOptions chatOptions;
}
```

#### 便利方法 {#_convenience_methods}

`Prompt` 類別提供了數個便利方法，可依角色存取訊息：

***單一訊息存取：***

- `getUserMessage()`：傳回提示詞中的最後一個使用者訊息，若不存在則傳回空的 `UserMessage`
- `getSystemMessage()`：傳回提示詞中的第一個系統訊息，若不存在則傳回空的 `SystemMessage`
- `getLastUserOrToolResponseMessage()`：傳回最後一個使用者或工具回應訊息，有助於維持對話的連貫性

***多個訊息存取：***

- `getUserMessages()`：傳回提示詞中所有使用者訊息的清單，並保留其原始順序
- `getSystemMessages()`：傳回提示詞中所有系統訊息的清單，並保留其原始順序

在處理多輪對話或需要依角色處理訊息時，這些方法特別實用。

### Message {#_message}

`Message` 介面封裝了 `Prompt` 的文字內容、中繼資料屬性集合，以及稱為 `MessageType` 的分類。

該介面定義如下：

```java
public interface Content {

	String getContent();

	Map<String, Object> getMetadata();
}

public interface Message extends Content {

	MessageType getMessageType();
}
```

多模態訊息型別還實作了 `MediaContent` 介面，以提供 `Media` 內容物件清單。

```java
public interface MediaContent extends Content {

	Collection<Media> getMedia();

}
```

`AbstractMessage` 的所有子類別都將其內容保存為有序的 `MessagePart` 項目清單，可透過 `getParts()` 取得。
`getText()` 會將 `TextPart` 項目串接在一起，而 `getMedia()`（在 `UserMessage` 中）則會依分部順序選取 `MediaPart` 項目，因此這兩個存取子始終維持對各分部的有效檢視。
因此，文字和媒體可以在使用者訊息中交錯出現：只需依它們傳送至模型時應具備的順序新增各分部即可。

```java
UserMessage message = UserMessage.builder()
    .part(TextPart.of("What is in this picture?"))
    .part(MediaPart.of(image))
    .part(TextPart.of("Answer in one sentence."))
    .build();
```

`text(…)` 與 `media(…)` 的建置器方法依然有效，並會取代對應的分部，因此透過 `mutate().text(…)` 改寫問題的 Advisor 可以保留媒體。
未明確指定分部的建置器會產生舊版順序：先文字後媒體。
`AssistantMessage` 建置器遵循相同的規則：`content(…)`、`toolCalls(…)` 和 `media(…)` 會就地取代文字、工具呼叫和媒體分部，因此 `mutate().content(…)` 可在不移動推理或工具呼叫的情況下改寫文字，而 `mutate().toolCalls(List.of())` 則會移除工具呼叫。
同樣地，`ToolResponseMessage` 建置器上的 `responses(…)` 會取代其工具結果分部。
這些 setter 會在建置訊息時生效，因此它們也會取代在呼叫 setter 之後新增至建置器中的同型別分部。
當建置器中不包含該 setter 型別的分部時，新分部將按照舊版順序排列：文字在工具呼叫和媒體分部之前，工具呼叫在媒體分部之前，媒體置於最後。
`getMedia()` 清單是一個不可修改的檢視；請透過建置器新增媒體。

`Message` 介面的各種實作對應於 AI 模型可處理的不同訊息類別。
模型會根據對話角色來區分訊息類別。

![Spring AI Message API](/spring-ai/spring-ai-message-api.jpg)

這些角色透過 `MessageType` 進行有效對應，如下文所述。

#### 角色 (Roles) {#_roles}

每個訊息都會被指派一個特定的角色。
這些角色對訊息進行分類，為 AI 模型釐清提示詞各個區段的上下文與目的。
這種結構化方法增強了與 AI 通訊的細緻度與有效性，因為提示詞的每個部分都在互動中扮演著獨特且明確的角色。

主要角色包括：

- 系統角色 (System Role)：引導 AI 的行為與回應風格，為 AI 如何解讀並回覆輸入設定參數或規則。這類似於在開始對話前向 AI 提供指示。
- 使用者角色 (User Role)：代表使用者的輸入——即他們向 AI 提出的問題、指令或陳述。這個角色至關重要，因為它構成了 AI 回應的基礎。
- 助手角色 (Assistant Role)：AI 對使用者輸入的回應。
  它不僅僅是一個答案或反應，對於維持對話流程更是關鍵。
  透過追蹤 AI 先前的回應（即其「助手角色」訊息），系統可確保互動具備連貫性且符合上下文。
  助手訊息還可能包含函式工具呼叫（Function Tool Call）請求資訊。
  這就像 AI 中的一項特殊功能，在需要執行特定函式（例如計算、擷取資料或進行純對話之外的其他任務）時使用。
- 工具／函式角色 (Tool/Function Role)：工具／函式角色專注於傳回額外資訊，以回應工具呼叫助手訊息。

角色在 Spring AI 中以列舉表示，如下所示：

```java
public enum MessageType {

	USER("user"),

	ASSISTANT("assistant"),

	SYSTEM("system"),

	TOOL("tool");

    ...
}
```

### PromptTemplate {#_prompttemplate}

Spring AI 中用於提示詞範本的核心元件是 `PromptTemplate` 類別，旨在簡化結構化提示詞的建立，隨後將其傳送給 AI 模型進行處理。

```java
public class PromptTemplate implements PromptTemplateActions, PromptTemplateMessageActions {

    // 其他方法稍後討論
}
```

此類別使用 `TemplateRenderer` API 來渲染範本。預設情況下，Spring AI 使用 `StTemplateRenderer` 實作，該實作以 Terence Parr 開發的開源 [StringTemplate](https://www.stringtemplate.org/) 引擎為基礎。範本變數由 `{}` 語法識別，但你也可以設定分隔符號以使用其他語法。

```java
public interface TemplateRenderer extends BiFunction<String, Map<String, Object>, String> {

	@Override
	String apply(String template, Map<String, Object> variables);

}
```

Spring AI 使用 `TemplateRenderer` 介面來處理變數至範本字串中的實際替換作業。
預設實作使用 [StringTemplate](#StringTemplate)。
如果你需要自訂邏輯，可以提供自己的 `TemplateRenderer` 實作。
對於不需要範本渲染的情境（例如範本字串已完整），可以使用所提供的 `NoOpTemplateRenderer`。

**使用帶有 '&lt;' 與 '&gt;' 分隔符號的自訂 StringTemplate 渲染器範例**

```java
PromptTemplate promptTemplate = PromptTemplate.builder()
    .renderer(StTemplateRenderer.builder().startDelimiterToken('<').endDelimiterToken('>').build())
    .template("""
            Tell me the names of 5 movies whose soundtrack was composed by <composer>.
            """)
    .build();

String prompt = promptTemplate.render(Map.of("composer", "John Williams"));
```

此類別實作的介面支援提示詞建立的不同面向：

`PromptTemplateStringActions` 專注於建立與渲染提示詞字串，代表最基本的提示詞產生形式。

`PromptTemplateMessageActions` 專門用於透過產生和操作 `Message` 物件來建立提示詞。

`PromptTemplateActions` 旨在傳回 `Prompt` 物件，該物件可傳遞給 `ChatModel` 以產生回應。

雖然這些介面在許多專案中可能不會被廣泛直接使用，但它們展示了建立提示詞的不同途徑。

所實作的介面如下：

```java
public interface PromptTemplateStringActions {

	String render();

	String render(Map<String, Object> model);

}
```

`String render()` 方法：在沒有外部輸入的情況下，將提示詞範本渲染為最終字串格式，適用於沒有占位符號或動態內容的範本。

`String render(Map<String, Object> model)` 方法：增強渲染功能以包含動態內容。它使用 `Map<String, Object>`，其中 Map 的鍵為提示詞範本中的占位符號名稱，值為要插入的動態內容。

```java
public interface PromptTemplateMessageActions {

	Message createMessage();

    Message createMessage(List<Media> mediaList);

	Message createMessage(Map<String, Object> model);

}
```

`Message createMessage()` 方法：建立不含額外資料的 `Message` 物件，用於靜態或預定義的訊息內容。

`Message createMessage(List<Media> mediaList)` 方法：建立包含靜態文字與媒體內容的 `Message` 物件。

`Message createMessage(Map<String, Object> model)` 方法：擴充訊息建立以整合動態內容，接受一個 `Map<String, Object>`，其中每個項目代表訊息範本中的占位符號及其對應的動態值。

```java
public interface PromptTemplateActions extends PromptTemplateStringActions {

	Prompt create();

	Prompt create(ChatOptions modelOptions);

	Prompt create(Map<String, Object> model);

	Prompt create(Map<String, Object> model, ChatOptions modelOptions);

}
```

`Prompt create()` 方法：在沒有外部資料輸入的情況下產生 `Prompt` 物件，非常適合靜態或預定義的提示詞。

`Prompt create(ChatOptions modelOptions)` 方法：在沒有外部資料輸入且包含對話請求特定選項的情況下產生 `Prompt` 物件。

`Prompt create(Map<String, Object> model)` 方法：擴展提示詞建立功能以包含動態內容，接受一個 `Map<String, Object>`，其中每個 Map 項目代表提示詞範本中的占位符號及其關聯的動態值。

`Prompt create(Map<String, Object> model, ChatOptions modelOptions)` 方法：擴展提示詞建立功能以包含動態內容與對話請求的特定選項，接受一個 `Map<String, Object>`，其中每個 Map 項目代表提示詞範本中的占位符號及其關聯的動態值。

## 使用範例 {#_example_usage}

以下展示取自 [PromptTemplates AI 工作坊](https://github.com/Azure-Samples/spring-ai-azure-workshop/blob/main/2-README-prompt-templating.md) 的簡單範例。

```java
PromptTemplate promptTemplate = new PromptTemplate("Tell me a {adjective} joke about {topic}");

Prompt prompt = promptTemplate.create(Map.of("adjective", adjective, "topic", topic));

return chatModel.call(prompt).getResult();
```

另一個取自 [Roles AI 工作坊](https://github.com/Azure-Samples/spring-ai-azure-workshop/blob/main/3-README-prompt-roles.md) 的範例如下。

```java
String userText = """
    Tell me about three famous pirates from the Golden Age of Piracy and why they did.
    Write at least a sentence for each pirate.
    """;

Message userMessage = new UserMessage(userText);

String systemText = """
  You are a helpful AI assistant that helps people find information.
  Your name is {name}
  You should reply to the user's request with your name and also in the style of a {voice}.
  """;

SystemPromptTemplate systemPromptTemplate = new SystemPromptTemplate(systemText);
Message systemMessage = systemPromptTemplate.createMessage(Map.of("name", name, "voice", voice));

Prompt prompt = new Prompt(List.of(userMessage, systemMessage));

List<Generation> response = chatModel.call(prompt).getResults();
```

這展示了如何透過 `SystemPromptTemplate` 傳入占位符號值來建立具有系統角色的 `Message`，進而建構出 `Prompt` 執行個體。
隨後，將角色為 `user` 的訊息與角色為 `system` 的訊息結合組成提示詞。
最後將該提示詞傳遞給 ChatModel 以取得生成式回應。

### 使用自訂範本渲染器 {#_using_a_custom_template_renderer}

你可以透過實作 `TemplateRenderer` 介面並將其傳遞給 `PromptTemplate` 建構函式來使用自訂範本渲染器。你也可以繼續使用預設的 `StTemplateRenderer`，但採用自訂設定。

預設情況下，範本變數由 `{}` 語法識別。如果你計劃在提示詞中包含 JSON，建議使用不同的語法以避免與 JSON 語法衝突。例如，你可以使用 `<` 和 `>` 分隔符號。

```java
PromptTemplate promptTemplate = PromptTemplate.builder()
    .renderer(StTemplateRenderer.builder().startDelimiterToken('<').endDelimiterToken('>').build())
    .template("""
            Tell me the names of 5 movies whose soundtrack was composed by <composer>.
            """)
    .build();

String prompt = promptTemplate.render(Map.of("composer", "John Williams"));
```

### 使用資源而非原始字串 {#_using_resources_instead_of_raw_strings}

Spring AI 支援 `org.springframework.core.io.Resource` 抽象化，因此你可以將提示詞資料存放在檔案中，直接供 `PromptTemplate` 使用。
例如，你可以在 Spring 代管的元件中定義一個欄位來擷取 `Resource`：

```java
@Value("classpath:/prompts/system-message.st")
private Resource systemResource;
```

接著直接將該資源傳遞給 `SystemPromptTemplate`：

```java
SystemPromptTemplate systemPromptTemplate = new SystemPromptTemplate(systemResource);
```

## 提示詞工程 (Prompt Engineering) {#_prompt_engineering}

在生成式 AI 中，建立提示詞是開發人員的一項關鍵任務。
這些提示詞的品質與結構會大幅影響 AI 輸出的成效。
投入時間與精力設計構思縝密的提示詞，可以顯著改善 AI 的輸出結果。

在 AI 社群中，分享與討論提示詞是常見的做法。
這種協作方式不僅營造了共享的學習環境，還促成了高度有效提示詞的發掘與應用。

此領域的研究通常涉及分析與比較不同的提示詞，以評估它們在各種情況下的有效性。
例如，一項重要研究顯示，在提示詞開頭加上「請深呼吸，一步一步解決這個問題」(Take a deep breath and work on this problem step by step) 可大幅提升問題解決效率。
這凸顯了精心挑選的語言對生成式 AI 系統效能所帶來的深遠影響。

掌握提示詞最有效的使用方式是一項持續的挑戰，尤其是在 AI 技術快速發展的背景下。
你應當體認到提示詞工程的重要性，並考慮運用來自社群與研究的洞察來改善提示詞建立策略。

### 建立有效的提示詞 {#_creating_effective_prompts}

在開發提示詞時，整合幾個關鍵元件以確保清晰度與有效性至關重要：

- **指示 (Instructions)**：向 AI 提供清晰直接的指示，就像你與真人溝通一樣。這種清晰度對於幫助 AI「理解」預期目標至關重要。
- **外部上下文 (External Context)**：在必要時加入相關的背景資訊或針對 AI 回應的具體指引。這種「外部上下文」構建了提示詞的框架，並協助 AI 掌握整體情境。
- **使用者輸入 (User Input)**：這是最直接的部分——使用者的直接請求或問題，構成了提示詞的核心。
- **輸出指示 (Output Indicator)**：這個層面可能較為棘手。它涉及指定 AI 回應的預期格式（例如 JSON）。然而請注意，AI 可能不會總是嚴格遵守此格式。例如，它可能會在實際 JSON 資料前加上類似「這是你的 JSON」的語句，或者有時會產生不精準的類 JSON 結構。

在撰寫提示詞時，向 AI 提供預期問答格式的範例會大有裨益。
這種做法有助於 AI「理解」查詢的結構與意圖，進而產生更精準且相關的回應。
雖然本文件並未深入探討這些技術，但它們為進一步探索 AI 提示詞工程提供了起點。

以下是供進一步研究的資源清單：

#### 簡易技術 {#_simple_techniques}

- **https://www.promptingguide.ai/introduction/examples.en#text-summarization[文字摘要 (Text Summarization)]**：<br>
  將大量文字縮減為簡短摘要，擷取關鍵重點與主要觀點，同時省略較不重要的細節。
- **https://www.promptingguide.ai/introduction/examples.en#question-answering[問答 (Question Answering)]**：<br>
  著重於根據使用者提出的問題，從提供的文字中推導出具體答案。其核心在於精確定位並擷取與查詢相關的資訊。
- **https://www.promptingguide.ai/introduction/examples.en#text-classification[文字分類 (Text Classification)]**：<br>
  有系統地將文字歸入預先定義的類別或群組，分析文字並根據其內容分配至最合適的類別。
- **https://www.promptingguide.ai/introduction/examples.en#conversation[對話 (Conversation)]**：<br>
  建立互動式對話，讓 AI 能與使用者進行來回溝通，模擬自然的對話流程。
- **https://www.promptingguide.ai/introduction/examples.en#code-generation[程式碼產生 (Code Generation)]**：<br>
  根據特定使用者需求或描述產生具備功能的程式碼片段，將自然語言指示轉化為可執行程式碼。

#### 進階技術 {#_advanced_techniques}

- **https://www.promptingguide.ai/techniques/zeroshot[零樣本 (Zero-shot)]、[少樣本學習 (Few-shot Learning)](https://www.promptingguide.ai/techniques/fewshot)**：<br>
  使模型能夠在特定問題型別幾乎沒有或完全沒有先前範例的情況下，做出精準的預測或回應，利用已學習的泛化能力來理解並執行新任務。
- **https://www.promptingguide.ai/techniques/cot[思維鏈 (Chain-of-Thought)]**：<br>
  串聯多個 AI 回應以建立連貫且具備上下文感知的對話。它有助於 AI 掌握討論脈絡，確保相關性與延續性。
- **https://www.promptingguide.ai/techniques/react[ReAct (推理 + 行動)]**：<br>
  在此方法中，AI 首先分析（推理）輸入，然後確定最適當的行動方針或回應。它結合了理解與決策能力。

#### Microsoft 指引 {#_microsoft_guidance}

- **https://github.com/microsoft/guidance[提示詞建立與最佳化架構 (Framework for Prompt Creation and Optimization)]**：<br>
  Microsoft 提供了一種結構化方法來開發與調整提示詞。此架構引導使用者建立有效的提示詞，以引導出 AI 模型的預期回應，最佳化互動的清晰度與效率。

## Token {#_tokens}

Token 在 AI 模型處理文字的過程中至關重要，它扮演著將單字（我們所理解的形式）轉換為 AI 模型可處理格式的橋樑。
這種轉換分為兩個階段：輸入時單字被轉換為 Token，輸出時這些 Token 再被轉換回單字。

Token 化 (Tokenization) 是將文字分解為 Token 的過程，也是 AI 模型理解和處理語言的基礎。
AI 模型透過這種 Token 化格式來理解並回應提示詞。

為了更好地理解 Token，可以將它們視為單字的一部分。通常，一個 Token 大約代表四分之三個單字。例如，莎士比亞全集總計約 90 萬字，轉換後大約為 120 萬個 Token。

你可以透過 [OpenAI Tokenizer UI](https://platform.openai.com/tokenizer) 進行體驗，觀察單字是如何轉換為 Token 的。

除了在 AI 處理中的技術角色外，Token 還具有實際影響，特別是在計費與模型功能方面：

- 計費：AI 模型服務通常依據 Token 使用量進行計費。輸入（提示詞）和輸出（回應）都會計入 Token 總數，因此較短的提示詞更具成本效益。
- 模型限制：不同的 AI 模型具有不同的 Token 限制，這定義了它們的「上下文視窗 (Context Window)」——即它們一次可以處理的最大資訊量。例如，GPT-3 的限制為 4K 個 Token，而 Claude 2 和 Meta Llama 2 等其他模型的限制為 100K 個 Token，某些研究模型的處理能力甚至可達 100 萬個 Token。
- 上下文視窗：模型的 Token 限制決定了其上下文視窗大小。超過此限制的輸入將無法被模型處理。因此，僅傳送最少且有效的資訊集進行處理至關重要。例如，在詢問有關《哈姆雷特》的問題時，沒有必要包含莎士比亞所有其他作品的 Token。
- 回應中繼資料：AI 模型回應的中繼資料中包含所使用的 Token 數量，這是管理使用量與成本的重要資訊。