# Evaluators

AI 애플리케이션을 테스트하려면 생성된 콘텐츠를 평가하여 AI 모델이 환각(hallucination) 응답을 생성하지 않았는지 확인해야 합니다.

응답을 평가하는 한 가지 방법은 AI 모델 자체를 평가에 사용하는 것입니다.
평가에 가장 적합한 AI 모델을 선택하세요. 이 모델은 응답을 생성하는 데 사용된 모델과 다를 수 있습니다.

응답을 평가하기 위한 Spring AI 인터페이스는 다음과 같이 정의된 `Evaluator`입니다:

```java
@FunctionalInterface
public interface Evaluator {
    EvaluationResponse evaluate(EvaluationRequest evaluationRequest);
}
```

평가에 사용되는 입력은 다음과 같이 정의된 `EvaluationRequest`입니다:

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

- `userText`: `String` 형태의 사용자 원시(raw) 입력
- `dataList`: RAG(Retrieval Augmented Generation)로 검색된 문서와 같은 `Document` 목록 형태의 컨텍스트 데이터
- `responseContent`: `String` 형태의 AI 모델 응답 콘텐츠

::: tip 커뮤니티: Spring AI Decision Extensions
[`DecisionEvaluator`](https://spring-ai-community.github.io/spring-ai-decision-extensions/latest-snapshot/judge/DecisionEvaluator/)는 [결정 모델(decision model)](../models/decision.md)을 사용하여 `Evaluator`를 구현합니다.
채팅 모델에 프롬프트를 전달하고 그 판정을 파싱하는 대신, 답변에 대해 타입이 지정된 질문을 던집니다.
자세한 내용은 [결정 모델 기반 구축](../models/decision.md#decision-extensions)을 참조하세요.
:::

## Relevancy Evaluator {#_relevancy_evaluator}

`RelevancyEvaluator`는 제공된 컨텍스트에 대한 AI 생성 응답의 관련성을 평가하도록 설계된 `Evaluator` 인터페이스의 구현체입니다.
이 평가자는 AI 모델의 응답이 검색된 컨텍스트를 고려했을 때 사용자의 입력과 관련이 있는지 판단하여 RAG 흐름의 품질을 평가하는 데 도움을 줍니다.

평가는 사용자 입력, AI 모델의 응답, 컨텍스트 정보를 기반으로 이루어집니다.
프롬프트 템플릿을 사용하여 AI 모델에 응답이 사용자 입력 및 컨텍스트와 관련이 있는지 질문합니다.

다음은 `RelevancyEvaluator`에서 사용하는 기본 프롬프트 템플릿입니다:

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
`.promptTemplate()` 빌더 메서드를 통해 자체 `PromptTemplate` 객체를 제공하여 프롬프트 템플릿을 커스터마이즈할 수 있습니다.
자세한 내용은 [커스텀 템플릿](#_custom_template)을 참조하세요.
:::

## 통합 테스트에서의 사용 {#_usage_in_integration_tests}

다음은 `RetrievalAugmentationAdvisor`를 사용하는 RAG 흐름의 결과를 검증하기 위해 통합 테스트에서 `RelevancyEvaluator`를 사용하는 예제입니다:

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
        // 원래 사용자 질문
        question,
        // RAG 흐름에서 검색된 컨텍스트
        chatResponse.getMetadata().get(RetrievalAugmentationAdvisor.DOCUMENT_CONTEXT),
        // AI 모델의 응답
        chatResponse.getResult().getOutput().getText()
    );

    RelevancyEvaluator evaluator = new RelevancyEvaluator(ChatClient.builder(chatModel));

    EvaluationResponse evaluationResponse = evaluator.evaluate(evaluationRequest);

    assertThat(evaluationResponse.isPass()).isTrue();
}
```

Spring AI 프로젝트에서 `RelevancyEvaluator`를 사용하여 `QuestionAnswerAdvisor`([테스트](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-integration-tests/src/test/java/org/springframework/ai/integration/tests/client/advisor/QuestionAnswerAdvisorIT.java) 참조) 및 `RetrievalAugmentationAdvisor`([테스트](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-integration-tests/src/test/java/org/springframework/ai/integration/tests/client/advisor/RetrievalAugmentationAdvisorIT.java) 참조)의 기능을 검증하는 여러 통합 테스트를 확인할 수 있습니다.

### 커스텀 템플릿 {#_custom_template}

`RelevancyEvaluator`는 평가를 위해 AI 모델에 프롬프트를 전달할 때 기본 템플릿을 사용합니다.
`.promptTemplate()` 빌더 메서드를 통해 자체 `PromptTemplate` 객체를 제공하여 이 동작을 커스터마이즈할 수 있습니다.

커스텀 `PromptTemplate`은 모든 `TemplateRenderer` 구현체를 사용할 수 있습니다.
기본적으로는 [StringTemplate](https://www.stringtemplate.org/) 엔진을 기반으로 하는 `StTemplateRenderer`를 사용합니다.
템플릿에는 다음 플레이스홀더가 포함되어야 합니다:

- 사용자 질문을 전달받는 `query` 플레이스홀더
- AI 모델의 응답을 전달받는 `response` 플레이스홀더
- 컨텍스트 정보를 전달받는 `context` 플레이스홀더

## FactCheckingEvaluator {#_factcheckingevaluator}

`FactCheckingEvaluator`는 제공된 컨텍스트에 대한 AI 생성 응답의 사실적 정확성을 평가하도록 설계된 또 다른 `Evaluator` 인터페이스 구현체입니다.
이 평가자는 주어진 진술(주장, claim)이 제공된 컨텍스트(문서, document)에 의해 논리적으로 뒷받침되는지 검증함으로써 AI 출력의 환각 현상을 감지하고 줄이는 데 도움을 줍니다.

'주장(claim)'과 '문서(document)'가 평가를 위해 AI 모델에 제공됩니다.
Bespoke의 Minicheck와 같이 이러한 목적에 특화된 더 작고 효율적인 AI 모델을 사용할 수 있으며, 이는 GPT-4와 같은 플래그십 모델에 비해 이러한 검증을 수행하는 비용을 줄이는 데 도움이 됩니다.
Minicheck는 Ollama를 통해서도 사용할 수 있습니다.

### 사용법 {#_usage}

`FactCheckingEvaluator.builder(ChatClient.Builder)`를 사용하여 평가자를 생성합니다.
판정 모델(judge)이 Bespoke Minicheck 모델인 경우 대신 `FactCheckingEvaluator.forBespokeMinicheck(ChatClient.Builder)`를 사용하세요:

```java
// 범용 모델을 판정 모델(judge)로 사용
FactCheckingEvaluator evaluator = FactCheckingEvaluator.builder(ChatClient.builder(chatModel)).build();

// Bespoke Minicheck를 판정 모델(judge)로 사용
FactCheckingEvaluator minicheckEvaluator = FactCheckingEvaluator.forBespokeMinicheck(ChatClient.builder(chatModel));
```

`builder(…)`로 빌드된 평가자는 다음 프롬프트 템플릿을 사용합니다.
빌더의 `evaluationPrompt(String)`을 사용하여 이를 대체할 수 있습니다.

```text
Evaluate whether or not the following claim is supported by the provided document.
Respond with "yes" if the claim is supported, or "no" if it is not.

Document:
{document}

Claim:
{claim}
```

`forBespokeMinicheck(…)`로 생성된 평가자는 Bespoke Minicheck가 학습된 입력 형식인 문서와 주장만을 전송합니다.

`{document}`는 컨텍스트 정보로, 요청의 `dataList`에 있는 문서들의 텍스트를 줄 바꿈 구분자로 결합한 것입니다.
`{claim}`은 평가 대상이 되는 AI 모델의 응답으로, 요청의 `responseContent`입니다.
판정 모델이 `yes`라고 응답하면 평가를 통과(pass)합니다.

### 예제 {#_example}

다음은 Ollama 기반 ChatModel, 구체적으로는 Bespoke-Minicheck 모델과 함께 `FactCheckingEvaluator`를 사용하는 방법의 예제입니다:

```java
@Test
void testFactChecking() {
  // Ollama API 설정
  OllamaApi ollamaApi = OllamaApi.builder().baseUrl("http://localhost:11434").build();

  ChatModel chatModel = OllamaChatModel.builder()
      .ollamaApi(ollamaApi)
      .options(OllamaChatOptions.builder().model("bespoke-minicheck").numPredict(2).temperature(0.0d).build())
      .build();

  // FactCheckingEvaluator 생성
  var factCheckingEvaluator = FactCheckingEvaluator.forBespokeMinicheck(ChatClient.builder(chatModel));

  // 예시 컨텍스트 및 주장
  String context = "The Earth is the third planet from the Sun and the only astronomical object known to harbor life.";
  String claim = "The Earth is the fourth planet from the Sun.";

  // EvaluationRequest 생성: 컨텍스트는 문서(document), 주장은 응답(response)
  EvaluationRequest evaluationRequest = new EvaluationRequest(List.of(new Document(context)), claim);

  // 평가 수행
  EvaluationResponse evaluationResponse = factCheckingEvaluator.evaluate(evaluationRequest);

  assertFalse(evaluationResponse.isPass(), "The claim should not be supported by the context");

}
```