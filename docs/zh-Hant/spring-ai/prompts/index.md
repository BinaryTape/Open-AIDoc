---
title: "提示詞 (Prompts)"
---

# 提示詞 (Prompts) {#_title}

提示詞（Prompt）是用於引導 AI 模型產生特定輸出的輸入內容。
這些提示詞的設計與措辭會顯著影響模型的回應。

在 Spring AI 與 AI 模型互動的最底層，處理提示詞的方式與在 Spring MVC 中管理「View」有些類似。
這涉及建立包含動態內容占位符號的大量文字。
隨後，這些占位符號會根據使用者請求或應用程式中的其他程式碼被替換。
另一個類比是包含特定運算式占位符號的 SQL 陳述式。

隨著 Spring AI 的發展，它將引入更高階的抽象概念來與 AI 模型進行互動。
本節所介紹的基礎類別，就其角色和功能性而言，可以比擬為 JDBC。
例如，`ChatModel` 類別類似於 JDK 中的核心 JDBC 程式庫。
`ChatClient` 類別則可比擬為 `JdbcClient`，它建構於 `ChatModel` 之上，並透過 `Advisor` 提供更進階的建構，
以考量過去與模型的互動、使用額外的上下文文件擴充提示詞，並引入代理式行為 (agentic behavior)。

在 AI 領域中，提示詞的結構隨時間不斷演進。
最初，提示詞只是單純的字串。
隨著時間推移，它們逐漸包含可供 AI 模型識別的特定輸入占位符號，例如 "USER:"。
OpenAI 則進一步為提示詞引入更多結構，在多個訊息字串被 AI 模型處理之前，將它們分類為不同的角色。

## API 概觀 {#_api_overview}

### Prompt {#_prompt}

常見的做法是使用 `ChatModel` 的 `call()` 方法，該方法接收一個 `Prompt` 執行個體並回傳 `ChatResponse`。

`Prompt` 類別充當一個容器，容納組織有序的 `Message` 物件清單以及請求選項 `ChatOptions`。
每個 `Message` 在提示詞中都體現了一個獨特角色，其內容與意圖各不相同。
這些角色可以包含各種元素，從使用者提問、AI 產生的回應到相關的背景資訊。
這種安排支援與 AI 模型進行複雜而細緻的互動，因為提示詞是由多條訊息建構而成，每條訊息在對話中都被指派了特定角色。

以下是 Prompt 類別的精簡版本，為求簡潔省略了建構函式和公用程式方法：

```java
public class Prompt implements ModelRequest<List<Message>> {

    private final List<Message> messages;

    private ChatOptions chatOptions;
}
```

#### 便利方法 {#_convenience_methods}

`Prompt` 類別提供了幾個依角色存取訊息的便利方法：

***存取單一訊息：***

- `getUserMessage()`：回傳提示詞中的最後一條使用者訊息，若不存在則回傳空的 `UserMessage`
- `getSystemMessage()`：回傳提示詞中的第一條系統訊息，若不存在則回傳空的 `SystemMessage`
- `getLastUserOrToolResponseMessage()`：回傳最後一條使用者或工具回應訊息，有助於保持對話連續性

***存取多條訊息：***

- `getUserMessages()`：回傳提示詞中所有使用者訊息的清單，並保留其原始順序
- `getSystemMessages()`：回傳提示詞中所有系統訊息的清單，並保留其原始順序

這些方法在處理多輪對話或需要依角色處理訊息時特別有用。

### Message {#_message}

`Message` 介面封裝了 `Prompt` 的文字內容、中繼資料屬性集合，以及稱為 `MessageType` 的分類。

該介面定義如下：

```java
public interface Content {

	@Nullable String getText();

	Map<String, Object> getMetadata();
}

public interface Message extends Content {

	MessageType getMessageType();
}
```

多模態（Multimodal）訊息型別還實作了 `MediaContent` 介面，提供 `Media` 內容物件清單。

```java
public interface MediaContent extends Content {

	List<Media> getMedia();

}
```

`AbstractMessage` 的所有子類別都將其內容保存為有序的 `MessagePart` 項目清單，可透過 `getParts()` 取得。
`getText()` 會將 `TextPart` 項目串接在一起，而 `getMedia()`（在 `UserMessage` 中）則會依部件順序選取 `MediaPart` 項目，因此這兩個存取子始終是部件的有效檢視。
因此，文字與媒體可以在使用者訊息中交錯出現：只需依照它們傳送給模型的預期順序新增部件即可。

```java
UserMessage message = UserMessage.builder()
    .part(TextPart.of("What is in this picture?"))
    .part(MediaPart.of(image))
    .part(TextPart.of("Answer in one sentence."))
    .build();
```

`text(…)` 和 `media(…)` 建置器方法仍可正常運作並替換相應的部件，因此透過 `mutate().text(…)` 重寫問題的 advisor 可以保留媒體內容。
未使用明確部件的建置器會產生舊版順序（先文字後媒體）。
`AssistantMessage` 建置器遵循相同規則：`content(…)`、`toolCalls(…)` 和 `media(…)` 會就地替換文字、工具呼叫和媒體部件，因此 `mutate().content(…)` 會在不移動推理或工具呼叫的情況下重寫文字，而 `mutate().toolCalls(List.of())` 則會移除工具呼叫。
同樣地，`ToolResponseMessage` 建置器上的 `responses(…)` 會替換其工具結果部件。
這些 setter 方法在建置訊息時生效，因此它們也會替換在呼叫 setter 之後新增到建置器中的同型別部件。
當建置器中不包含該 setter 型別的部件時，新部件會放置在舊版順序所在的位置：文字在工具呼叫和媒體部件之前，工具呼叫在媒體部件之前，媒體在最後。
`getMedia()` 清單是一個不可修改的檢視；請透過建置器新增媒體。

`Message` 介面的各種實作對應於 AI 模型可處理的不同訊息類別。
模型會根據對話角色來區分訊息類別。

![The Message API](/spring-ai/spring-ai-message-api.svg)

這些角色透過 `MessageType` 進行有效對應，如下所述。

#### 角色 {#_roles}

每條訊息都會被指派一個特定角色。
這些角色對訊息進行分類，為 AI 模型釐清提示詞各個部分的上下文和目的。
這種結構化方法增強了與 AI 溝通的細微層次與有效性，因為提示詞的每個部分在互動中都扮演著明確定義的角色。

主要角色包括：

- System 角色：指導 AI 的行為和回應風格，設定 AI 解讀和回覆輸入內容的參數或規則。
  這類似於在開始對話前向 AI 提供指示說明。
- User 角色：代表使用者的輸入——即他們向 AI 提出的問題、指令或陳述。
  這個角色至關重要，因為它構成了 AI 回應的基礎。
- Assistant 角色：AI 對使用者輸入的回應。
  它不僅僅是一個答案或反應，對於維持對話流程也至關重要。
  透過追蹤 AI 先前的回應（其「Assistant 角色」訊息），系統能確保互動具備連貫性且符合上下文。
  Assistant 訊息還可能包含函式工具呼叫（Function Tool Call）請求資訊。
  這就像 AI 中的一項特殊功能，在需要執行特定函式（例如計算、擷取資料或純文字對話之外的其他任務）時使用。
- Tool/Function 角色：Tool/Function 角色的重點在於回傳額外資訊以回應工具呼叫 Assistant 訊息。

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

Spring AI 中用於提示詞範本的核心組件是 `PromptTemplate` 類別，旨在簡化結構化提示詞的建立，隨後將其傳送至 AI 模型進行處理：

```java
public class PromptTemplate implements PromptTemplateActions, PromptTemplateMessageActions {

    // Other methods to be discussed later
}
```

該類別使用 `TemplateRenderer` API 來轉譯範本。
預設情況下，Spring AI 使用基於 Terence Parr 開發的開源 [StringTemplate](https://www.stringtemplate.org/) 引擎的 `StTemplateRenderer` 實作。
範本變數透過 `{}` 語法識別，但你也可以設定分隔符號以使用其他語法。

```java
public interface TemplateRenderer extends BiFunction<String, Map<String, ? extends @Nullable Object>, String> {

	@Override
	String apply(String template, Map<String, ? extends @Nullable Object> variables);

}
```

Spring AI 使用 `TemplateRenderer` 介面來處理將變數實際代換至範本字串的工作。
預設實作使用 [StringTemplate](https://www.stringtemplate.org/)。
如果需要自訂邏輯，你可以提供自己的 `TemplateRenderer` 實作。
對於不需要範本轉譯的場景（例如範本字串已經完整），可以使用提供的 `NoOpTemplateRenderer`。

**使用帶有 '&lt;' 和 '&gt;' 分隔符號的自訂 StringTemplate 轉譯器範例**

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

`PromptTemplateStringActions` 專注於建立和轉譯提示詞字串，代表最基礎的提示詞產生形式。

`PromptTemplateMessageActions` 專為透過產生和操作 `Message` 物件來建立提示詞而量身打造。

`PromptTemplateActions` 旨在回傳 `Prompt` 物件，該物件可傳遞給 `ChatModel` 以產生回應。

雖然這些介面在許多專案中可能不會被廣泛使用，但它們展示了建立提示詞的不同途徑。

實作的介面如下：

```java
public interface PromptTemplateStringActions {

	String render();

	String render(Map<String, Object> model);

}
```

方法 `String render()`：在沒有外部輸入的情況下將提示詞範本轉譯為最終字串格式，適用於不包含占位符號或動態內容的範本。

方法 `String render(Map<String, Object> model)`：增強轉譯功能以納入動態內容。
它使用一個 `Map<String, Object>`，其中 Map 的鍵為提示詞範本中的占位符號名稱，值為要插入的動態內容。

```java
public interface PromptTemplateMessageActions {

	Message createMessage();

    Message createMessage(List<Media> mediaList);

	Message createMessage(Map<String, Object> model);

}
```

方法 `Message createMessage()`：在不使用額外資料的情況下建立 `Message` 物件，用於靜態或預先定義的訊息內容。

方法 `Message createMessage(List<Media> mediaList)`：建立帶有靜態文字與媒體內容的 `Message` 物件。

方法 `Message createMessage(Map<String, Object> model)`：擴充訊息建立功能以整合動態內容，接收一個 `Map<String, Object>`，其中每個項目代表訊息範本中的占位符號及其對應的動態值。

```java
public interface PromptTemplateActions extends PromptTemplateStringActions {

	Prompt create();

	Prompt create(ChatOptions modelOptions);

	Prompt create(Map<String, Object> model);

	Prompt create(Map<String, Object> model, ChatOptions modelOptions);

}
```

方法 `Prompt create()`：在沒有外部資料輸入的情況下產生 `Prompt` 物件，非常適合靜態或預先定義的提示詞。

方法 `Prompt create(ChatOptions modelOptions)`：在沒有外部資料輸入且帶有對話請求特定選項的情況下產生 `Prompt` 物件。

方法 `Prompt create(Map<String, Object> model)`：擴展提示詞建立功能以納入動態內容，接收一個 `Map<String, Object>`，其中每個 Map 項目為提示詞範本中的占位符號及其關聯的動態值。

方法 `Prompt create(Map<String, Object> model, ChatOptions modelOptions)`：擴展提示詞建立功能以納入動態內容，接收一個 `Map<String, Object>`（其中每個 Map 項目為提示詞範本中的占位符號及其關聯動態值）以及對話請求的特定選項。

## 使用範例 {#_example_usage}

以下是取自 [AI Workshop on PromptTemplates](https://github.com/Azure-Samples/spring-ai-azure-workshop/blob/main/2-README-prompt-templating.md) 的簡單範例。

```java
PromptTemplate promptTemplate = new PromptTemplate("Tell me a {adjective} joke about {topic}");

Prompt prompt = promptTemplate.create(Map.of("adjective", adjective, "topic", topic));

return chatModel.call(prompt).getResult();
```

另一個取自 [AI Workshop on Roles](https://github.com/Azure-Samples/spring-ai-azure-workshop/blob/main/3-README-prompt-roles.md) 的範例如下。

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

這展示了如何透過使用 `SystemPromptTemplate` 建立具有系統角色的 `Message`（傳入占位符號值）來建構 `Prompt` 執行個體。
接著，將角色為 `user` 的訊息與角色為 `system` 的訊息結合形成提示詞。
然後將該提示詞傳遞給 ChatModel 以取得生成式回應。

### 使用自訂範本轉譯器 {#_using_a_custom_template_renderer}

你可以透過實作 `TemplateRenderer` 介面並將其傳遞給 `PromptTemplate` 建置器的 `renderer(…)` 方法來使用自訂範本轉譯器。
你也可以繼續使用預設的 `StTemplateRenderer`，但採用自訂設定。

預設情況下，範本變數透過 `{}` 語法識別。
如果你打算在提示詞中包含 JSON，建議使用不同的語法以避免與 JSON 語法衝突。
例如，你可以使用 `<` 和 `>` 分隔符號。

```java
PromptTemplate promptTemplate = PromptTemplate.builder()
    .renderer(StTemplateRenderer.builder().startDelimiterToken('<').endDelimiterToken('>').build())
    .template("""
            Tell me the names of 5 movies whose soundtrack was composed by <composer>.
            """)
    .build();

String prompt = promptTemplate.render(Map.of("composer", "John Williams"));
```

### 遺漏範本變數 {#_missing_template_variables}

預設情況下，`StTemplateRenderer` 會檢查範本中的每個變數是否都有值，並在遺漏變數時擲出 `IllegalStateException`。
其建置器的 `validationMode(…)` 方法接收一個 `ValidationMode`（位於 `org.springframework.ai.template` 中）以變更此檢查行為：

- `THROW`（預設值）：擲出例外狀況。
- `WARN`：記錄警告訊息並照常轉譯範本。
- `NONE`：跳過檢查。

```java
PromptTemplate promptTemplate = PromptTemplate.builder()
    .renderer(StTemplateRenderer.builder().validationMode(ValidationMode.WARN).build())
    .template("Tell me a {adjective} joke about {topic}")
    .build();
```

符合 StringTemplate 函式名稱的識別符號（例如 `first` 或 `length`）在檢查時會被視為變數。
可在建置器上呼叫 `validateStFunctions()` 將它們排除。

### 使用 Resource 取代原始字串 {#_using_resources_instead_of_raw_strings}

Spring AI 支援 `org.springframework.core.io.Resource` 抽象概念，因此你可以將提示詞資料放在檔案中，直接用於 `PromptTemplate`。
例如，你可以在 Spring 受控組件中定義欄位來擷取 `Resource`：

```java
@Value("classpath:/prompts/system-message.st")
private Resource systemResource;
```

接著直接將該資源傳遞給 `SystemPromptTemplate`：

```java
SystemPromptTemplate systemPromptTemplate = new SystemPromptTemplate(systemResource);
```

## 提示詞工程 (Prompt Engineering) {#_prompt_engineering}

在生成式 AI 中，提示詞的建立對開發人員而言是一項至關重要的任務。
這些提示詞的品質和結構會顯著影響 AI 輸出的成效。
投入時間和精力設計深思熟慮的提示詞，可以大幅改善 AI 的輸出結果。

在 AI 社群中，分享和討論提示詞是一種常見實踐。
這種協作方式不僅營造了共享的學習環境，還能發掘並應用高效的提示詞。

此領域的研究通常涉及分析和比較不同的提示詞，以評估它們在各種情境下的有效性。
例如，一項重要研究顯示，以 "Take a deep breath and work on this problem step by step" 開頭的提示詞顯著提升了解決問題的效率。
這凸顯了精挑細選的文字對生成式 AI 系統效能帶來的影響。

掌握提示詞最有效的使用方式是一項持續的挑戰，尤其是在 AI 技術日新月異的背景下。
你應當體認到提示詞工程的重要性，並考慮運用來自社群和研究的見解來改進提示詞建立策略。

### 建立有效的提示詞 {#_creating_effective_prompts}

在開發提示詞時，整合幾個關鍵組件以確保清晰度與有效性至關重要：

- **指示說明 (Instructions)**：向 AI 提供清晰直接的指示，就像你與真人溝通一樣。
  這種清晰度對於協助 AI「理解」預期目標非常關鍵。
- **外部上下文 (External Context)**：必要時加入相關背景資訊或針對 AI 回應的特定指引。
  這種「外部上下文」構建了提示詞的框架，並幫助 AI 掌握整體情境。
- **使用者輸入 (User Input)**：這是最直觀的部分——使用者的直接請求或問題，構成提示詞的核心。
- **輸出指示符 (Output Indicator)**：這部分可能較為棘手。
  它涉及指定 AI 回應所需的格式，例如 JSON。
  但請注意，AI 可能不會總是嚴格遵守此格式。
  例如，它可能會在實際 JSON 資料之前加上類似 "here is your JSON" 的短語，或者有時會產生不精準的類 JSON 結構。

在撰寫提示詞時，為 AI 提供預期問答格式的範例會大有裨益。
這種做法有助於 AI「理解」查詢的結構與意圖，進而產生更精準且具相關性的回應。
雖然本文件並未深入探討這些技巧，但它們為進一步探索 AI 提示詞工程提供了起點。

以下是供進一步研究的資源清單。

#### 基礎技巧 {#_simple_techniques}

- **https://www.promptingguide.ai/introduction/examples.en#text-summarization[Text Summarization]**：<br>
  將冗長文字濃縮為簡明摘要，擷取關鍵要點和主要思想，同時省略較不重要的細節。
- **https://www.promptingguide.ai/introduction/examples.en#question-answering[Question Answering]**：<br>
  專注於根據使用者提出的問題，從提供的文字中獲取特定答案。
  其核心在於精確定位並擷取與查詢相關的資訊。
- **https://www.promptingguide.ai/introduction/examples.en#text-classification[Text Classification]**：<br>
  系統化地將文字分類到預先定義的類別或分組中，分析文字並根據其內容分配到最合適的類別。
- **https://www.promptingguide.ai/introduction/examples.en#conversation[Conversation]**：<br>
  建立互動式對話，讓 AI 與使用者進行來回溝通，模擬自然的對話流程。
- **https://www.promptingguide.ai/introduction/examples.en#code-generation[Code Generation]**：<br>
  根據特定使用者需求或描述產生具功能的程式碼片段，將自然語言指示轉換為可執行的程式碼。

#### 進階技巧 {#_advanced_techniques}

- **https://www.promptingguide.ai/techniques/zeroshot[Zero-shot], [Few-shot Learning](https://www.promptingguide.ai/techniques/fewshot)**：<br>
  使模型能夠在對特定問題類型幾乎沒有或完全沒有先前範例的情況下進行準確預測或回應，利用習得的通用能力理解並執行新任務。
- **https://www.promptingguide.ai/techniques/cot[Chain-of-Thought]**：<br>
  連結多個 AI 回應以建立連貫且具備上下文感知的對話。
  它幫助 AI 保持討論的脈絡，確保相關性與連續性。
- **https://www.promptingguide.ai/techniques/react[ReAct (Reason + Act)]**：<br>
  在此方法中，AI 首先分析（推理）輸入內容，然後決定最適當的行動方針或回應。
  它結合了理解與決策能力。

#### 微軟指引 (Microsoft Guidance) {#_microsoft_guidance}

- **https://github.com/microsoft/guidance[Framework for Prompt Creation and Optimization]**：<br>
  微軟提供了一套用於開發和改進提示詞的結構化方法。
  該架構引導使用者建立有效的提示詞，以引發 AI 模型的預期回應，從而最佳化互動的清晰度與效率。

## Token {#_tokens}

Token 在 AI 模型處理文字時扮演著不可或缺的角色，它是將我們所理解的詞彙轉換為 AI 模型可處理格式的橋樑。
這種轉換分兩個階段進行：詞彙在輸入時轉換為 Token，然後這些 Token 在輸出時再轉換回詞彙。

Token 化（Tokenization）是將文字拆解為 Token 的過程，這是 AI 模型理解和處理語言的基礎。
AI 模型使用這種 Token 格式來理解並回應提示詞。

為了更好地理解 Token，可以將它們視為詞彙的組成片段。
通常，一個 Token 大約代表四分之三個詞。
例如，莎士比亞全集大約包含 90 萬個單字，換算下來約為 120 萬個 Token。

你可以嘗試使用 [OpenAI Tokenizer UI](https://platform.openai.com/tokenizer) 來觀察單字是如何轉換為 Token 的。

除了在 AI 處理中的技術角色之外，Token 還具有實際影響，尤其是在計費與模型能力方面：

- 計費：AI 模型服務通常根據 Token 使用量計費。
  輸入（提示詞）和輸出（回應）都會計入總 Token 數，因此較短的提示詞更具成本效益。
- 模型限制：不同的 AI 模型具有不同的 Token 上限，這定義了它們的「上下文視窗 (Context Window)」——即它們一次可以處理的最大資訊量。
  例如，GPT-3 的限制為 4K Token，而其他模型如 Claude 2 和 Meta Llama 2 的限制為 100K Token，某些研究模型甚至可以處理高達 100 萬個 Token。
- 上下文視窗：模型的 Token 限制決定了其上下文視窗。
  超出此限制的輸入將不會被模型處理。
  關鍵在於僅發送處理所需的最精簡有效資訊集。
  例如，在詢問關於《哈姆雷特》的問題時，無需包含莎士比亞其他所有作品的 Token。
- 回應中繼資料：AI 模型回應的中繼資料包含了所使用的 Token 數量，這是管理用量與成本的重要資訊。