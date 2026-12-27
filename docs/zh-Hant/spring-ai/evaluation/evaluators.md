# Evaluator

測試 AI 應用程式需要對產生的內容進行評估，以確保 AI 模型沒有產生幻覺（hallucination）回應。

評估回應的一種方法是使用 AI 模型本身來進行評估。
選擇最適合進行評估的 AI 模型，該模型不一定需要與產生回應時使用的模型相同。

Spring AI 用於評估回應的介面為 `Evaluator`，定義如下：

```java
@FunctionalInterface
public interface Evaluator {
    EvaluationResponse evaluate(EvaluationRequest evaluationRequest);
}
```

評估的輸入為 `EvaluationRequest`，定義如下：

```java
public class EvaluationRequest {

	private final String userText;

	private final List<Document> dataList;

	private final String responseContent;

	public EvaluationRequest(String userText, List<Document> dataList, String responseContent) {
		this.userText = userText;
		this.dataList = dataList;
		this.responseContent = responseContent;
	}

  ...
}
```

- `userText`：使用者的原始輸入，型別為 `String`
- `dataList`：上下文資料，型別為 `Document` 的清單，例如透過檢索增強生成（Retrieval Augmented Generation）檢索到的文件。
- `responseContent`：AI 模型的回應內容，型別為 `String`

::: tip 社群：Spring AI Decision Extensions
[`DecisionEvaluator`](https://spring-ai-community.github.io/spring-ai-decision-extensions/latest-snapshot/judge/DecisionEvaluator/) 透過[決策模型](../models/decision.md)實作了 `Evaluator`。
它針對答案提出具型別的問題，而不是向聊天模型提示並剖析其判定結果。
請參閱[建置在決策模型之上](../models/decision.md#decision-extensions)。
:::

## 相關性評估器 (Relevancy Evaluator) {#_relevancy_evaluator}

`RelevancyEvaluator` 是 `Evaluator` 介面的一個實作，專門設計用於根據提供的上下文評估 AI 產生回應的相關性。
此評估器透過判斷 AI 模型的回應是否與檢索到的上下文及使用者輸入相關，來協助評估 RAG 流程的品質。

評估基於使用者輸入、AI 模型的回應以及上下文資訊。
它使用提示範本來詢問 AI 模型該回應是否與使用者輸入和上下文相關。

這是 `RelevancyEvaluator` 使用的預設提示範本：

```text
Your task is to evaluate if the response for the query
is in line with the context information provided.

You have two options to answer. Either YES or NO.

Answer YES, if the response for the query
is in line with context information otherwise NO.

Query:
{query}

Response:
{response}

Context:
{context}

Answer:
```

::: info
你可以透過 `.promptTemplate()` builder 方法提供自訂的 `PromptTemplate` 物件來客製化提示範本。
詳情請參閱[自訂範本](#_custom_template)。
:::

## 在整合測試中的用法 {#_usage_in_integration_tests}

以下是在整合測試中使用 `RelevancyEvaluator` 驗證使用 `RetrievalAugmentationAdvisor` 的 RAG 流程結果的範例：

```java
@Test
void evaluateRelevancy() {
    String question = "Where does the adventure of Anacletus and Birba take place?";

    RetrievalAugmentationAdvisor ragAdvisor = RetrievalAugmentationAdvisor.builder()
        .documentRetriever(VectorStoreDocumentRetriever.builder()
            .vectorStore(pgVectorStore)
            .build())
        .build();

    ChatResponse chatResponse = ChatClient.builder(chatModel).build()
        .prompt(question)
        .advisors(ragAdvisor)
        .call()
        .chatResponse();

    EvaluationRequest evaluationRequest = new EvaluationRequest(
        // 原始使用者問題
        question,
        // 從 RAG 流程檢索到的上下文
        chatResponse.getMetadata().get(RetrievalAugmentationAdvisor.DOCUMENT_CONTEXT),
        // AI 模型的回應
        chatResponse.getResult().getOutput().getText()
    );

    RelevancyEvaluator evaluator = new RelevancyEvaluator(ChatClient.builder(chatModel));

    EvaluationResponse evaluationResponse = evaluator.evaluate(evaluationRequest);

    assertThat(evaluationResponse.isPass()).isTrue();
}
```

你可以在 Spring AI 專案中找到數個使用 `RelevancyEvaluator` 測試 `QuestionAnswerAdvisor` 功能（請參閱[測試](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-integration-tests/src/test/java/org/springframework/ai/integration/tests/client/advisor/QuestionAnswerAdvisorIT.java)）以及 `RetrievalAugmentationAdvisor` 功能（請參閱[測試](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-integration-tests/src/test/java/org/springframework/ai/integration/tests/client/advisor/RetrievalAugmentationAdvisorIT.java)）的整合測試。

### 自訂範本 {#_custom_template}

`RelevancyEvaluator` 使用預設範本向 AI 模型發出評估提示。
你可以透過 `.promptTemplate()` builder 方法提供自己的 `PromptTemplate` 物件來客製化此行為。

自訂的 `PromptTemplate` 可以使用任何 `TemplateRenderer` 實作。
預設情況下，它使用以 [StringTemplate](https://www.stringtemplate.org/) 引擎為基礎的 `StTemplateRenderer`。
該範本必須包含以下占位符號：

- 一個用於接收使用者問題的 `query` 占位符號。
- 一個用於接收 AI 模型回應的 `response` 占位符號。
- 一個用於接收上下文資訊的 `context` 占位符號。

## 事實查核評估器 (FactCheckingEvaluator) {#_factcheckingevaluator}

FactCheckingEvaluator 是 Evaluator 介面的另一種實作，旨在根據提供的上下文評估 AI 產生回應的事實準確性。
此評估器藉由驗證特定陳述（主張，claim）在邏輯上是否受到所提供上下文（文件，document）的支援，來協助偵測並減少 AI 輸出中的幻覺。

「主張」與「文件」會提供給 AI 模型進行評估。
市面上有專門用於此目的且更小、更高效的 AI 模型，例如 Bespoke 的 Minicheck，相較於 GPT-4 等旗艦模型，它有助於降低執行這些檢查的成本。
Minicheck 也可以透過 Ollama 使用。

### 用法 {#_usage}

使用 `FactCheckingEvaluator.builder(ChatClient.Builder)` 建立評估器。
當裁判模型為 Bespoke Minicheck 時，改用 `FactCheckingEvaluator.forBespokeMinicheck(ChatClient.Builder)`：

```java
// 使用通用模型作為裁判
FactCheckingEvaluator evaluator = FactCheckingEvaluator.builder(ChatClient.builder(chatModel)).build();

// 使用 Bespoke Minicheck 作為裁判
FactCheckingEvaluator minicheckEvaluator = FactCheckingEvaluator.forBespokeMinicheck(ChatClient.builder(chatModel));
```

透過 `builder(…)` 建構的評估器使用以下提示範本。
可在 builder 上使用 `evaluationPrompt(String)` 進行替換。

```text
Evaluate whether or not the following claim is supported by the provided document.
Respond with "yes" if the claim is supported, or "no" if it is not.

Document:
{document}

Claim:
{claim}
```

來自 `forBespokeMinicheck(…)` 的評估器僅發送文件和主張，這是訓練 Bespoke Minicheck 所使用的輸入格式。

`{document}` 是上下文資訊：請求中 `dataList` 內文件的文字，以行分隔符連接。
`{claim}` 是要評估的 AI 模型回應，即請求的 `responseContent`。
當裁判回答 `yes` 時，評估即為通過。

### 範例 {#_example}

以下是如何搭配基於 Ollama 的 ChatModel（特別是 Bespoke-Minicheck 模型）使用 FactCheckingEvaluator 的範例：

```java
@Test
void testFactChecking() {
  // 設定 Ollama API
  OllamaApi ollamaApi = OllamaApi.builder().baseUrl("http://localhost:11434").build();

  ChatModel chatModel = OllamaChatModel.builder()
      .ollamaApi(ollamaApi)
      .options(OllamaChatOptions.builder().model("bespoke-minicheck").numPredict(2).temperature(0.0d).build())
      .build();

  // 建立 FactCheckingEvaluator
  var factCheckingEvaluator = FactCheckingEvaluator.forBespokeMinicheck(ChatClient.builder(chatModel));

  // 上下文與主張範例
  String context = "The Earth is the third planet from the Sun and the only astronomical object known to harbor life.";
  String claim = "The Earth is the fourth planet from the Sun.";

  // 建立 EvaluationRequest：上下文為文件，主張為回應
  EvaluationRequest evaluationRequest = new EvaluationRequest(List.of(new Document(context)), claim);

  // 執行評估
  EvaluationResponse evaluationResponse = factCheckingEvaluator.evaluate(evaluationRequest);

  assertFalse(evaluationResponse.isPass(), "The claim should not be supported by the context");

}
```