# 재귀 어드바이저

재귀 어드바이저(recursive advisor)는 단일 `ChatClient` 호출 내에서 나머지 어드바이저 체인을 한 번 이상 호출합니다.
이는 모델을 둘러싼 모든 루프에 적용되는 패턴입니다:

- 모델이 요청을 멈출 때까지 툴을 계속 실행하는 경우
- 구조화된 출력(structured output)을 검증하고 유효하지 않을 때 다시 요청하는 경우
- 응답을 평가하고 더 나은 답변을 다시 요청하는 경우
- 변경된 요청으로 재시도하는 경우

![재귀 어드바이저](/spring-ai/spring-ai-advisor-recursive.svg)

## 동작 원리 {#_how_it_works}

`CallAdvisorChain.copy(CallAdvisor after)`는 현재 체인에서 `after` 뒤에 오는 어드바이저들로 구성된 새 체인을 반환합니다.
재귀 어드바이저는 `copy(this)`로 생성된 이러한 복사본을 매 라운드마다 한 번씩 호출합니다:

- 재귀 어드바이저 이전의 어드바이저는 호출당 한 번 실행됩니다.
- 재귀 어드바이저 이후의 어드바이저와 모델은 매 라운드마다 실행되며, 각 라운드를 관찰하고 변경할 수 있습니다.
- 재귀 어드바이저는 중첩될 수 있습니다. 두 재귀 어드바이저 뒤에 위치한 어드바이저는 두 어드바이저의 모든 라운드마다 실행됩니다.
- 각 라운드는 재귀 어드바이저가 복사본에 전달한 요청에서 시작됩니다. 후속 어드바이저가 이전 라운드의 요청에 적용한 변경 사항은 여기에 포함되지 않습니다.
- 각 라운드는 체인의 다른 일반적인 호출과 마찬가지로 관찰(observe)됩니다.

재귀 어드바이저 뒤에 오는 어드바이저는 반복 가능(repeatable)해야 합니다. [여러 번 실행되는 어드바이저](./index.md#advisors-repeatable)를 참고하세요.

매 라운드마다 새로운 복사본을 만들어야 합니다.
체인은 실행되면서 소모됩니다. 각 어드바이저가 체인에서 다음 어드바이저를 꺼내 쓰므로, 이미 실행된 체인은 다시 실행할 수 없습니다.

스트리밍의 경우 `StreamAdvisorChain.copy(StreamAdvisor after)`가 동일한 역할을 수행합니다.

순서에 따라 반복 실행될 어드바이저가 결정되므로 순서를 신중하게 선택해야 합니다. 자세한 내용은 [순서](./index.md#_order)를 참고하세요.
예를 들어 `ToolCallingAdvisor`는 `HIGHEST_PRECEDENCE + 300`에서 실행되므로, 그 뒤에 배치된 메모리는 모든 툴 라운드를 확인할 수 있습니다.

## 재귀 어드바이저 작성하기 {#_writing_a_recursive_advisor}

다음 어드바이저는 모델이 빈 답변을 반환할 때 지정된 최대 횟수까지 모델에 다시 요청합니다:

```java
public class RetryOnEmptyAnswerAdvisor implements CallAdvisor {

	private final int maxRetries;

	public RetryOnEmptyAnswerAdvisor(int maxRetries) {
		this.maxRetries = maxRetries;
	}

	@Override
	public ChatClientResponse adviseCall(ChatClientRequest request, CallAdvisorChain chain) {
		UsageAccumulator usage = new UsageAccumulator();
		ChatClientResponse response = chain.copy(this).nextCall(request);
		usage.addRoundResponse(response.chatResponse());

		for (int retry = 0; retry < this.maxRetries && isEmpty(response); retry++) {
			response = chain.copy(this).nextCall(request);
			usage.addRoundResponse(response.chatResponse());
		}
		return usage.applyAccumulatedUsage(response);
	}

	private boolean isEmpty(ChatClientResponse response) {
		ChatResponse chatResponse = response.chatResponse();
		return chatResponse == null || chatResponse.getResult() == null
				|| !StringUtils.hasText(chatResponse.getResult().getOutput().getText());
	}

	@Override
	public String getName() {
		return "RetryOnEmptyAnswerAdvisor";
	}

	@Override
	public int getOrder() {
		return Ordered.LOWEST_PRECEDENCE - 1000;
	}
}
```

### 토큰 사용량 누적 {#_accumulating_token_usage}

재귀 어드바이저는 모델을 두 번 이상 호출하지만, 반환하는 응답은 마지막 라운드에서 생성된 것입니다.
모든 라운드의 사용량을 보고하려면 예제처럼 `UsageAccumulator`를 사용하여 누적해야 합니다:

- `adviseCall(…)` 호출마다 하나의 `UsageAccumulator`를 생성합니다.
  스트리밍의 경우 각 구독(subscription)이 독립적으로 가질 수 있도록 `Flux.defer(…)` 내부에서 생성합니다.
- `addRoundResponse(…)`를 사용하여 각 라운드의 응답을 추가합니다.
- `applyAccumulatedUsage(…)`를 호출하여 총 사용량이 적용된 마지막 응답을 반환합니다.

`UsageAccumulator`는 `org.springframework.ai.support` 패키지의 `UsageCalculator`(`accumulateResponseUsage` 및 `withUsage`)를 사용합니다.
자세한 내용은 [다단계 플로우에 걸친 누적 사용량](../chatclient/response-metadata.md#_cumulative_usage_across_multi_step_flows)을 참고하세요.

## 내장 재귀 어드바이저 {#_built_in_recursive_advisors}

### `ToolCallingAdvisor` {#toolcallingadvisor}

`ToolCallingAdvisor`는 툴 호출 루프를 실행합니다.
`ChatClient`는 비활성화되어 있거나 체인에 이미 `ToolAdvisor`가 포함되어 있지 않은 한 모든 호출에 이를 등록합니다.

- 나머지 체인을 호출하고, 모델이 요청한 툴을 실행한 뒤, 그 결과를 가지고 다시 나머지 체인을 호출하는 과정을 `ToolExecutionEligibilityChecker`가 더 이상 툴 호출이 없다고 판단할 때까지 반복합니다.
- 결과를 직접 반환하도록 설정된 툴의 경우, 루프를 종료하고 결과를 모델에 다시 전달하지 않은 채 툴 결과를 바로 반환합니다.
- `call()`과 `stream()`을 모두 지원합니다.
- 모든 라운드의 토큰 사용량을 누적합니다.
- `ToolAdvisor` 마커 인터페이스를 구현하므로, 사용자가 등록한 하위 클래스가 기본 인스턴스를 대체합니다.

직접 구성하려면 자체 인스턴스를 등록하세요:

```java
var toolCallingAdvisor = ToolCallingAdvisor.builder()
	.toolCallingManager(toolCallingManager)
	.build();

var chatClient = ChatClient.builder(chatModel)
	.defaultAdvisors(toolCallingAdvisor)
	.build();
```

옵션과 확장 지점은 [ToolCallingAdvisor](../tools/tool-calling-advisor.md), 개념은 [툴 호출 루프](../tools/loop.md), 하위 클래스에 대해서는 [툴 검색](../tools/tool-search.md)을 참고하세요.

### `StructuredOutputValidationAdvisor` {#structured-output-validation-advisor}

`StructuredOutputValidationAdvisor`는 JSON 스키마를 기준으로 응답을 검증하고, 일치하지 않으면 다시 요청합니다.

- `outputType(…)`으로 타입에서 스키마를 도출하거나, `outputJsonSchema(…)`로 스키마를 직접 전달받습니다.
  두 옵션은 상호 배타적입니다.
- 응답이 일치하지 않으면 사용자 메시지에 검증 오류를 추가하고 나머지 체인을 다시 호출합니다.
- `maxRepeatAttempts(…)`는 첫 번째 호출 이후 다시 요청할 횟수를 설정하며(기본값은 3), 따라서 모델은 최대 4회까지 호출됩니다.
- 모델이 툴을 요청하는 라운드는 검증하지 않고 툴 호출 어드바이저로 반환합니다.
- 답변이 [가드레일 거부(guardrail refusal)](../resilience/guardrails.md#_refusals)이거나 제공업체의 안전 필터에 의해 답변이 중단된 경우 다시 요청하지 않고 중단합니다.
- 모든 시도의 토큰 사용량을 누적합니다.
- `call()`만 지원하며, `stream()`을 사용하면 `UnsupportedOperationException`이 발생합니다.

기본 순서인 `LOWEST_PRECEDENCE - 2000`은 모델 호출 바로 직전에 위치하도록 하여, 재시도 시 모델 호출만 반복되도록 합니다.

```java
var validationAdvisor = StructuredOutputValidationAdvisor.builder()
	.outputType(ActorFilms.class)
	.maxRepeatAttempts(3)
	.build();

var chatClient = ChatClient.builder(chatModel)
	.defaultAdvisors(validationAdvisor)
	.build();
```

대부분의 애플리케이션은 이를 직접 등록하지 않고 단일 `entity(…)` 호출에서 활성화합니다:

```java
ActorFilms actorFilms = chatClient.prompt()
	.user("Generate the filmography for a random actor.")
	.call()
	.entity(ActorFilms.class, spec -> spec.validateSchema());
```

자세한 내용은 [스키마 검증 및 자체 수정](../structured-output/validation.md)을 참고하세요.