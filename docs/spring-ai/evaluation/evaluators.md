# 评估器 (Evaluators)

测试 AI 应用程序需要评估生成的内容，以确保 AI 模型没有产生幻觉响应。

评估响应的一种方法是使用 AI 模型本身进行评估。
选择最适合评估的 AI 模型，它可能与用于生成响应的模型不同。

用于评估响应的 Spring AI 接口是 `Evaluator`，其定义如下：

```java
@FunctionalInterface
public interface Evaluator {
    EvaluationResponse evaluate(EvaluationRequest evaluationRequest);
}
```

评估的输入为 `EvaluationRequest`，其定义如下：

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

- `userText`：来自用户的原始输入，类型为 `String`
- `dataList`：上下文数据，以 `Document` 列表形式呈现，例如通过检索增强生成 (RAG) 检索到的文档。
- `responseContent`：AI 模型的响应内容，类型为 `String`

::: tip 社区：Spring AI Decision 扩展
[`DecisionEvaluator`](https://spring-ai-community.github.io/spring-ai-decision-extensions/latest-snapshot/judge/DecisionEvaluator/) 使用[决策模型](../models/decision.md)实现了 `Evaluator`。
它通过对答案提出类型化问题来进行评估，而不是通过向聊天模型发送提示词并解析其裁决结果。
详见[基于决策模型构建](../models/decision.md#decision-extensions)。
:::

## 相关性评估器 (Relevancy Evaluator) {#_relevancy_evaluator}

`RelevancyEvaluator` 是 `Evaluator` 接口的一种实现，旨在根据提供的上下文评估 AI 生成响应的相关性。
该评估器通过根据检索到的上下文判断 AI 模型的响应是否与用户输入相关，从而帮助评估 RAG 流程的质量。

评估基于用户输入、AI 模型的响应以及上下文信息。
它使用提示词模板询问 AI 模型该响应是否与用户输入和上下文相关。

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
您可以通过 `.promptTemplate()` 构建器方法提供自己的 `PromptTemplate` 对象来自定义提示词模板。
详情请参阅[自定义模板](#_custom_template)。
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
        // 原始用户问题
        question,
        // 从 RAG 流程中检索到的上下文
        chatResponse.getMetadata().get(RetrievalAugmentationAdvisor.DOCUMENT_CONTEXT),
        // AI 模型的响应
        chatResponse.getResult().getOutput().getText()
    );

    RelevancyEvaluator evaluator = new RelevancyEvaluator(ChatClient.builder(chatModel));

    EvaluationResponse evaluationResponse = evaluator.evaluate(evaluationRequest);

    assertThat(evaluationResponse.isPass()).isTrue();
}
```

您可以在 Spring AI 项目中找到多个使用 `RelevancyEvaluator` 测试 `QuestionAnswerAdvisor`（参见[测试](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-integration-tests/src/test/java/org/springframework/ai/integration/tests/client/advisor/QuestionAnswerAdvisorIT.java)）和 `RetrievalAugmentationAdvisor`（参见[测试](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-integration-tests/src/test/java/org/springframework/ai/integration/tests/client/advisor/RetrievalAugmentationAdvisorIT.java)）功能的集成测试。

### 自定义模板 {#_custom_template}

`RelevancyEvaluator` 使用默认模板提示 AI 模型进行评估。
您可以通过 `.promptTemplate()` 构建器方法提供自己的 `PromptTemplate` 对象来自定义此行为。

自定义的 `PromptTemplate` 可以使用任何 `TemplateRenderer` 实现。
默认情况下，它使用基于 [StringTemplate](https://www.stringtemplate.org/) 引擎的 `StTemplateRenderer`。
该模板必须包含以下占位符：

- `query` 占位符：用于接收用户问题。
- `response` 占位符：用于接收 AI 模型的响应。
- `context` 占位符：用于接收上下文信息。

## 事实核查评估器 (FactCheckingEvaluator) {#_factcheckingevaluator}

`FactCheckingEvaluator` 是 `Evaluator` 接口的另一个实现，旨在根据提供的上下文评估 AI 生成响应的事实准确性。
该评估器通过验证给定陈述 (claim) 是否在逻辑上得到所提供上下文 (document) 的支持，从而帮助检测和减少 AI 输出中的幻觉。

“claim”和“document”会被提交给 AI 模型进行评估。
目前已有专门用于此目的的小型且更高效的 AI 模型，例如 Bespoke 的 Minicheck，与 GPT-4 等旗舰模型相比，它有助于降低执行此类检查的成本。
Minicheck 也可以通过 Ollama 使用。

### 用法 {#_usage}

使用 `FactCheckingEvaluator.builder(ChatClient.Builder)` 创建评估器。
当裁判模型为 Bespoke Minicheck 时，请改用 `FactCheckingEvaluator.forBespokeMinicheck(ChatClient.Builder)`：

```java
// 以通用模型作为裁判
FactCheckingEvaluator evaluator = FactCheckingEvaluator.builder(ChatClient.builder(chatModel)).build();

// 以 Bespoke Minicheck 作为裁判
FactCheckingEvaluator minicheckEvaluator = FactCheckingEvaluator.forBespokeMinicheck(ChatClient.builder(chatModel));
```

通过 `builder(…)` 构建的评估器使用以下提示词模板。
可以在构建器上使用 `evaluationPrompt(String)` 进行替换。

```text
Evaluate whether or not the following claim is supported by the provided document.
Respond with "yes" if the claim is supported, or "no" if it is not.

Document:
{document}

Claim:
{claim}
```

通过 `forBespokeMinicheck(…)` 创建的评估器仅发送文档和陈述，即 Bespoke Minicheck 训练所使用的输入格式。

`{document}` 为上下文信息：由请求中 `dataList` 内文档的文本使用行分隔符拼接而成。
`{claim}` 为待评估的 AI 模型响应，即请求中的 `responseContent`。
当裁判回答 `yes` 时，评估通过。

### 示例 {#_example}

以下是如何将 `FactCheckingEvaluator` 与基于 Ollama 的 ChatModel（特别是 Bespoke-Minicheck 模型）结合使用的示例：

```java
@Test
void testFactChecking() {
  // 设置 Ollama API
  OllamaApi ollamaApi = OllamaApi.builder().baseUrl("http://localhost:11434").build();

  ChatModel chatModel = OllamaChatModel.builder()
      .ollamaApi(ollamaApi)
      .options(OllamaChatOptions.builder().model("bespoke-minicheck").numPredict(2).temperature(0.0d).build())
      .build();

  // 创建 FactCheckingEvaluator
  var factCheckingEvaluator = FactCheckingEvaluator.forBespokeMinicheck(ChatClient.builder(chatModel));

  // 示例上下文和陈述
  String context = "The Earth is the third planet from the Sun and the only astronomical object known to harbor life.";
  String claim = "The Earth is the fourth planet from the Sun.";

  // 创建 EvaluationRequest：上下文作为文档，陈述作为响应
  EvaluationRequest evaluationRequest = new EvaluationRequest(List.of(new Document(context)), claim);

  // 执行评估
  EvaluationResponse evaluationResponse = factCheckingEvaluator.evaluate(evaluationRequest);

  assertFalse(evaluationResponse.isPass(), "The claim should not be supported by the context");

}
```