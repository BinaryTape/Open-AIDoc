# 평가 테스트 (Evaluation Testing)

AI 애플리케이션을 테스트하려면 생성된 콘텐츠를 평가하여 AI 모델이 환각(hallucination) 응답을 생성하지 않았는지 확인해야 합니다.

응답을 평가하는 한 가지 방법은 AI 모델 자체를 평가에 사용하는 것입니다. 평가에 가장 적합한 AI 모델을 선택할 수 있으며, 이 모델은 응답 생성에 사용된 모델과 반드시 같을 필요는 없습니다.

응답 평가를 위한 Spring AI 인터페이스는 `Evaluator`이며, 다음과 같이 정의되어 있습니다.

```java
@FunctionalInterface
public interface Evaluator {
    EvaluationResponse evaluate(EvaluationRequest evaluationRequest);
}
```

평가에 전달되는 입력은 다음과 같이 정의된 `EvaluationRequest`입니다.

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

- `userText`: `String` 형태의 사용자 원시(raw) 입력
- `dataList`: 검색 증강 생성(Retrieval Augmented Generation, RAG) 등에서 가져와 원시 입력에 추가된 컨텍스트 데이터
- `responseContent`: `String` 형태의 AI 모델 응답 내용

## Relevancy Evaluator {#_relevancy_evaluator}

`RelevancyEvaluator`는 `Evaluator` 인터페이스의 구현체로, 제공된 컨텍스트 대비 AI가 생성한 응답의 관련성을 평가하도록 설계되었습니다. 이 평가기는 AI 모델의 응답이 검색된 컨텍스트를 기준으로 사용자의 입력과 관련이 있는지 확인하여 RAG 흐름의 품질을 평가하는 데 도움을 줍니다.

평가는 사용자 입력, AI 모델의 응답, 컨텍스트 정보를 기반으로 이루어집니다. 프롬프트 템플릿을 사용하여 AI 모델에게 해당 응답이 사용자 입력 및 컨텍스트와 관련이 있는지 질문합니다.

다음은 `RelevancyEvaluator`에서 사용하는 기본 프롬프트 템플릿입니다.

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
`.promptTemplate()` 빌더 메서드를 통해 고유한 `PromptTemplate` 객체를 전달하여 프롬프트 템플릿을 사용자 정의할 수 있습니다. 자세한 내용은 [커스텀 템플릿](#_custom_template)을 참조하세요.
:::

## 통합 테스트에서의 사용법 {#_usage_in_integration_tests}

다음은 `RetrievalAugmentationAdvisor`를 사용하는 RAG 흐름의 결과를 검증하기 위해 통합 테스트에서 `RelevancyEvaluator`를 사용하는 예제입니다.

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
        // 원래의 사용자 질문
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

Spring AI 프로젝트 내에서 `RelevancyEvaluator`를 사용하여 `QuestionAnswerAdvisor`의 기능([테스트 코드](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-integration-tests/src/test/java/org/springframework/ai/integration/tests/client/advisor/QuestionAnswerAdvisorIT.java) 참조) 및 `RetrievalAugmentationAdvisor`의 기능([테스트 코드](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-integration-tests/src/test/java/org/springframework/ai/integration/tests/client/advisor/RetrievalAugmentationAdvisorIT.java) 참조)을 테스트하는 여러 통합 테스트를 확인할 수 있습니다.

### 커스텀 템플릿 {#_custom_template}

`RelevancyEvaluator`는 기본 템플릿을 사용하여 AI 모델에 평가를 요청합니다. `.promptTemplate()` 빌더 메서드를 통해 고유한 `PromptTemplate` 객체를 제공함으로써 이 동작을 커스터마이징할 수 있습니다.

커스텀 `PromptTemplate`은 모든 `TemplateRenderer` 구현체를 사용할 수 있습니다(기본적으로는 [StringTemplate](https://www.stringtemplate.org/) 엔진 기반의 `StPromptTemplate`을 사용합니다). 중요한 요구 사항은 템플릿에 다음 플레이스홀더가 포함되어 있어야 한다는 점입니다.

- 사용자 질문을 전달받는 `query` 플레이스홀더
- AI 모델의 응답을 전달받는 `response` 플레이스홀더
- 컨텍스트 정보를 전달받는 `context` 플레이스홀더

## FactCheckingEvaluator {#_factcheckingevaluator}

`FactCheckingEvaluator`는 `Evaluator` 인터페이스의 또 다른 구현체로, 제공된 컨텍스트 대비 AI가 생성한 응답의 사실적 정확성을 평가하도록 설계되었습니다. 이 평가기는 주어진 진술(claim)이 제공된 컨텍스트(document)에 의해 논리적으로 뒷받침되는지 검증함으로써 AI 결과물에서 발생하는 환각을 감지하고 줄이는 데 도움을 줍니다.

'claim'과 'document'는 평가를 위해 AI 모델에 전달됩니다. GPT-4와 같은 플래그십 모델 대비 검증 비용을 줄이는 데 도움이 되는 Bespoke의 Minicheck처럼 이 목적에 특화된 더 작고 효율적인 AI 모델을 사용할 수 있습니다. Minicheck는 Ollama를 통해서도 사용할 수 있습니다.

### 사용법 {#_usage}

`FactCheckingEvaluator` 생성자는 `ChatClient.Builder`를 매개변수로 받습니다.

```java
public FactCheckingEvaluator(ChatClient.Builder chatClientBuilder) {
  this.chatClientBuilder = chatClientBuilder;
}
```

이 평가기는 사실 확인을 위해 다음 프롬프트 템플릿을 사용합니다.

```text
Document: {document}
Claim: {claim}
```

여기서 `{document}`는 컨텍스트 정보이고, `{claim}`은 평가 대상이 되는 AI 모델의 응답입니다.

### 예제 {#_example}

다음은 Ollama 기반의 ChatModel, 구체적으로 Bespoke-Minicheck 모델과 함께 `FactCheckingEvaluator`를 사용하는 방법의 예제입니다.

```java
@Test
void testFactChecking() {
  // Ollama API 설정
  OllamaApi ollamaApi = new OllamaApi("http://localhost:11434");

  ChatModel chatModel = new OllamaChatModel(ollamaApi,
				OllamaChatOptions.builder().model(BESPOKE_MINICHECK).numPredict(2).temperature(0.0d).build())

  // FactCheckingEvaluator 생성
  var factCheckingEvaluator = new FactCheckingEvaluator(ChatClient.builder(chatModel));

  // 컨텍스트 및 클레임(claim) 예시
  String context = "The Earth is the third planet from the Sun and the only astronomical object known to harbor life.";
  String claim = "The Earth is the fourth planet from the Sun.";

  // EvaluationRequest 생성
  EvaluationRequest evaluationRequest = new EvaluationRequest(context, Collections.emptyList(), claim);

  // 평가 수행
  EvaluationResponse evaluationResponse = factCheckingEvaluator.evaluate(evaluationRequest);

  assertFalse(evaluationResponse.isPass(), "The claim should not be supported by the context");

}
```