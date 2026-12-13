# 评估测试

测试 AI 应用程序需要对生成的内容进行评估，以确保 AI 模型没有产生幻觉响应。

评估响应的一种方法是使用 AI 模型本身进行评估。选择最适合用于评估的 AI 模型，该模型可能与用于生成响应的模型不同。

用于评估响应的 Spring AI 接口是 `Evaluator`，定义如下：

```java
@FunctionalInterface
public interface Evaluator {
    EvaluationResponse evaluate(EvaluationRequest evaluationRequest);
}
```

评估的输入是 `EvaluationRequest`，定义如下：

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

- `userText`：来自用户的原始输入，类型为 `String`
- `dataList`：追加到原始输入的上下文数据，例如来自检索增强生成 (Retrieval Augmented Generation) 的数据。
- `responseContent`：AI 模型的响应内容，类型为 `String`

## 相关性评估器 (Relevancy Evaluator) {#_relevancy_evaluator}

`RelevancyEvaluator` 是 `Evaluator` 接口的一个实现，旨在根据提供的上下文评估 AI 生成响应的相关性。该评估器通过根据检索到的上下文确定 AI 模型的响应是否与用户输入相关，从而帮助评估 RAG 流程的质量。

该评估基于用户输入、AI 模型的响应以及上下文信息。它使用提示词模板询问 AI 模型该响应是否与用户输入和上下文相关。

以下是 `RelevancyEvaluator` 使用的默认提示词模板：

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
你可以通过 `.promptTemplate()` 构建器方法提供自定义的 `PromptTemplate` 对象来自定义提示词模板。详情请参阅[自定义模板](#_custom_template)。
:::

## 在集成测试中的用法 {#_usage_in_integration_tests}

以下是在集成测试中使用 `RelevancyEvaluator` 验证使用 `RetrievalAugmentationAdvisor` 的 RAG 流程结果的示例：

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
        // 用户的原始提问
        question,
        // 从 RAG 流程检索到的上下文
        chatResponse.getMetadata().get(RetrievalAugmentationAdvisor.DOCUMENT_CONTEXT),
        // AI 模型的响应
        chatResponse.getResult().getOutput().getText()
    );

    RelevancyEvaluator evaluator = new RelevancyEvaluator(ChatClient.builder(chatModel));

    EvaluationResponse evaluationResponse = evaluator.evaluate(evaluationRequest);

    assertThat(evaluationResponse.isPass()).isTrue();
}
```

你可以在 Spring AI 项目中找到多个使用 `RelevancyEvaluator` 测试 `QuestionAnswerAdvisor`（参见[测试](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-integration-tests/src/test/java/org/springframework/ai/integration/tests/client/advisor/QuestionAnswerAdvisorIT.java)）和 `RetrievalAugmentationAdvisor`（参见[测试](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-integration-tests/src/test/java/org/springframework/ai/integration/tests/client/advisor/RetrievalAugmentationAdvisorIT.java)）功能的集成测试。

### 自定义模板 {#_custom_template}

`RelevancyEvaluator` 使用默认模板提示 AI 模型进行评估。你可以通过 `.promptTemplate()` 构建器方法提供自己的 `PromptTemplate` 对象来自定义此行为。

自定义 `PromptTemplate` 可以使用任何 `TemplateRenderer` 实现（默认情况下，它使用基于 [StringTemplate](https://www.stringtemplate.org/) 引擎的 `StPromptTemplate`）。重要的要求是模板必须包含以下占位符：

- `query` 占位符，用于接收用户的问题。
- `response` 占位符，用于接收 AI 模型的响应。
- `context` 占位符，用于接收上下文信息。

## 事实核查评估器 (FactCheckingEvaluator) {#_factcheckingevaluator}

FactCheckingEvaluator 是 Evaluator 接口的另一个实现，旨在根据提供的上下文评估 AI 生成响应的事实准确性。该评估器通过验证给定的陈述（断言/claim）是否在逻辑上由所提供的上下文（文档/document）支持，从而帮助检测和减少 AI 输出中的幻觉。

“断言”和“文档”会被提供给 AI 模型进行评估。市面上存在专门用于此目的的更小、更高效的 AI 模型，例如 Bespoke 的 Minicheck，与 GPT-4 等旗舰模型相比，它有助于降低执行这些检查的成本。Minicheck 也可以通过 Ollama 使用。

### 用法 {#_usage}

FactCheckingEvaluator 构造函数接受一个 ChatClient.Builder 作为形参：

```java
public FactCheckingEvaluator(ChatClient.Builder chatClientBuilder) {
  this.chatClientBuilder = chatClientBuilder;
}
```

该评估器使用以下提示词模板进行事实核查：

```text
Document: {document}
Claim: {claim}
```

其中 `{document}` 是上下文信息，`{claim}` 是待评估的 AI 模型响应。

### 示例 {#_example}

以下是如何将 FactCheckingEvaluator 与基于 Ollama 的 ChatModel（特别是 Bespoke-Minicheck 模型）结合使用的示例：

```java
@Test
void testFactChecking() {
  // 设置 Ollama API
  OllamaApi ollamaApi = new OllamaApi("http://localhost:11434");

  ChatModel chatModel = new OllamaChatModel(ollamaApi,
				OllamaChatOptions.builder().model(BESPOKE_MINICHECK).numPredict(2).temperature(0.0d).build())

  // 创建 FactCheckingEvaluator
  var factCheckingEvaluator = new FactCheckingEvaluator(ChatClient.builder(chatModel));

  // 示例上下文和断言
  String context = "The Earth is the third planet from the Sun and the only astronomical object known to harbor life.";
  String claim = "The Earth is the fourth planet from the Sun.";

  // 创建 EvaluationRequest
  EvaluationRequest evaluationRequest = new EvaluationRequest(context, Collections.emptyList(), claim);

  // 执行评估
  EvaluationResponse evaluationResponse = factCheckingEvaluator.evaluate(evaluationRequest);

  assertFalse(evaluationResponse.isPass(), "The claim should not be supported by the context");

}
```