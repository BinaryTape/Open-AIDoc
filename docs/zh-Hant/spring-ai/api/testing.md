# 評估測試

測試 AI 應用程式需要評估產生的內容，以確保 AI 模型沒有產生幻覺回應。

評估回應的一種方法是使用 AI 模型本身進行評估。為評估選擇最佳的 AI 模型，該模型可能與用於產生回應的模型不同。

用於評估回應的 Spring AI 介面是 `Evaluator`，其定義如下：

```java
@FunctionalInterface
public interface Evaluator {
    EvaluationResponse evaluate(EvaluationRequest evaluationRequest);
}
```

評估的輸入為 `EvaluationRequest`，其定義如下：

```java
public class EvaluationRequest {

	private final String userText;

	private final List<Content> dataList;

	private final String responseContent;

	public EvaluationRequest(String userText, List<Content> dataList, String responseContent) {
		this.userText = userText;
		this.dataList = dataList;
		this.responseContent = responseContent;
	}

  ...
}
```

- `userText`：來自使用者的原始輸入，型別為 `String`
- `dataList`：附加到原始輸入的上下文資料，例如來自檢索增強生成（Retrieval Augmented Generation）的資料。
- `responseContent`：AI 模型的回應內容，型別為 `String`

## Relevancy Evaluator {#_relevancy_evaluator}

`RelevancyEvaluator` 是 `Evaluator` 介面的實作，旨在評估 AI 產生的回應與所提供上下文的相關性。此評估器透過判斷 AI 模型的回應在檢索到的上下文下是否與使用者輸入相關，協助評估 RAG 流程的品質。

評估是基於使用者輸入、AI 模型的回應以及上下文資訊。它使用提示範本詢問 AI 模型該回應是否與使用者輸入及上下文相關。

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
你可以透過 `.promptTemplate()` 建構器方法提供自己的 `PromptTemplate` 物件來自訂提示範本。詳情請參閱[自訂範本](#_custom_template)。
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

你可以在 Spring AI 專案中找到數個整合測試，它們使用 `RelevancyEvaluator` 來測試 `QuestionAnswerAdvisor`（請參閱[測試](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-integration-tests/src/test/java/org/springframework/ai/integration/tests/client/advisor/QuestionAnswerAdvisorIT.java)）和 `RetrievalAugmentationAdvisor`（請參閱[測試](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-integration-tests/src/test/java/org/springframework/ai/integration/tests/client/advisor/RetrievalAugmentationAdvisorIT.java)）的功能。

### 自訂範本 {#_custom_template}

`RelevancyEvaluator` 使用預設範本來提示 AI 模型進行評估。你可以透過 `.promptTemplate()` 建構器方法提供自己的 `PromptTemplate` 物件來自訂此行為。

自訂的 `PromptTemplate` 可以使用任何 `TemplateRenderer` 實作（預設情況下，它使用基於 [StringTemplate](https://www.stringtemplate.org/) 引擎的 `StPromptTemplate`）。重要的要求是範本必須包含以下占位符號：

- 用於接收使用者問題的 `query` 占位符號。
- 用於接收 AI 模型回應的 `response` 占位符號。
- 用於接收上下文資訊的 `context` 占位符號。

## FactCheckingEvaluator {#_factcheckingevaluator}

`FactCheckingEvaluator` 是 `Evaluator` 介面的另一個實作，旨在評估 AI 產生的回應相對於所提供上下文的事實準確性。此評估器透過驗證給定陳述（claim）在邏輯上是否獲得所提供上下文（document）的支援，協助偵測並減少 AI 輸出中的幻覺。

「claim」與「document」會提交給 AI 模型進行評估。已有專門用於此目的且更小巧、更高效率的 AI 模型，例如 Bespoke 的 Minicheck，相較於 GPT-4 等旗艦模型，這有助於降低執行這些檢查的成本。Minicheck 也可以透過 Ollama 使用。

### 用法 {#_usage}

`FactCheckingEvaluator` 建構函式接受一個 `ChatClient.Builder` 作為參數：

```java
public FactCheckingEvaluator(ChatClient.Builder chatClientBuilder) {
  this.chatClientBuilder = chatClientBuilder;
}
```

評估器使用以下提示範本進行事實查核：

```text
Document: {document}
Claim: {claim}
```

其中 `{document}` 為上下文資訊，而 `{claim}` 為待評估的 AI 模型回應。

### 範例 {#_example}

以下是如何搭配基於 Ollama 的 `ChatModel`（特別是 Bespoke-Minicheck 模型）使用 `FactCheckingEvaluator` 的範例：

```java
@Test
void testFactChecking() {
  // 設定 Ollama API
  OllamaApi ollamaApi = new OllamaApi("http://localhost:11434");

  ChatModel chatModel = new OllamaChatModel(ollamaApi,
				OllamaChatOptions.builder().model(BESPOKE_MINICHECK).numPredict(2).temperature(0.0d).build())

  // 建立 FactCheckingEvaluator
  var factCheckingEvaluator = new FactCheckingEvaluator(ChatClient.builder(chatModel));

  // 上下文與主張範例
  String context = "The Earth is the third planet from the Sun and the only astronomical object known to harbor life.";
  String claim = "The Earth is the fourth planet from the Sun.";

  // 建立 EvaluationRequest
  EvaluationRequest evaluationRequest = new EvaluationRequest(context, Collections.emptyList(), claim);

  // 執行評估
  EvaluationResponse evaluationResponse = factCheckingEvaluator.evaluate(evaluationRequest);

  assertFalse(evaluationResponse.isPass(), "The claim should not be supported by the context");

}
```