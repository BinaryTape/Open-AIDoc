# 재귀 어드바이저 (Recursive Advisors)

## 재귀 어드바이저란? {#_what_is_a_recursive_advisor}

![Advisors Recursive](/spring-ai/advisors-recursive.png)
재귀 어드바이저(Recursive Advisor)는 다운스트림 어드바이저 체인을 여러 번 반복하여 순회할 수 있는 특별한 유형의 어드바이저입니다.
이 패턴은 다음과 같이 특정 조건이 충족될 때까지 LLM을 반복해서 호출해야 할 때 유용합니다.

- 더 이상 호출할 툴이 없을 때까지 루프 내에서 툴 호출 실행
- 구조화된 출력을 검증하고 검증에 실패하면 재시도
- 요청을 수정하면서 평가 로직 구현
- 요청을 수정하면서 재시도 로직 구현

`CallAdvisorChain.copy(CallAdvisor after)` 메서드는 재귀 어드바이저 패턴을 가능하게 하는 핵심 유틸리티입니다.
이 메서드는 원본 체인에서 지정된 어드바이저 뒤에 오는 어드바이저들만 포함하는 새로운 어드바이저 체인을 생성하며, 재귀 어드바이저가 필요에 따라 이 서브 체인을 호출할 수 있도록 합니다.
이 방식을 통해 다음 사항이 보장됩니다.

- 재귀 어드바이저가 체인의 나머지 어드바이저들을 루프로 반복 실행할 수 있음
- 체인 내의 다른 어드바이저가 각 반복(iteration)을 관찰하고 가로챌 수 있음
- 어드바이저 체인이 올바른 순서와 관찰 가능성(observability)을 유지함
- 재귀 어드바이저 이전에 실행되었던 어드바이저들은 재실행되지 않음

## 내장 재귀 어드바이저 {#_built_in_recursive_advisors}

Spring AI는 이 패턴을 보여주는 두 가지 내장 재귀 어드바이저를 제공합니다.

### `ToolCallingAdvisor` {#toolcallingadvisor}

`ToolCallingAdvisor`는 각 `ChatModel`의 내부 실행에 의존하지 않고 어드바이저 체인의 일부로서 툴 호출 루프를 구현합니다. 툴이 존재하는 경우 `DefaultChatClient`에 의해 자동으로 등록되며, `ChatClient`가 툴 기반 대화를 구동하는 기본 메커니즘입니다.

주요 특징:

- `ToolExecutionEligibilityChecker`가 더 이상 툴 호출이 없다고 보고할 때까지 어드바이저 체인을 반복 실행합니다.
- 재귀 호출을 위한 서브 체인을 생성하기 위해 `callAdvisorChain.copy(this)`를 사용합니다. 따라서 다른 어드바이저가 모든 반복을 관찰하고 가로챌 수 있습니다.
- return-direct 지원: 툴의 결과에 `returnDirect = true`가 설정되어 있으면, 어드바이저는 루프를 중단하고 LLM으로 다시 보내지 않은 채 툴 결과를 호출자에게 반환합니다.
- `ToolAdvisor` 마커 인터페이스를 구현하며, `DefaultChatClient`는 이를 사용해 단일 툴 어드바이저 불변성을 강제합니다. 커스텀 서브클래스는 대체재로서 투명하게 등록됩니다.
- 루프의 모든 반복에 걸쳐 토큰 사용량을 누적하므로, 최종 `ChatResponse`는 마지막 호출의 사용량만이 아닌 모든 모델 호출의 누적 사용량을 보고합니다([멀티 스텝 흐름에서의 누적 사용량](./usage-handling.md#_cumulative_usage_across_multi_step_flows) 참조).

간단한 예시:

```java
var toolCallingAdvisor = ToolCallingAdvisor.builder()
    .toolCallingManager(toolCallingManager)
    .advisorOrder(BaseAdvisor.HIGHEST_PRECEDENCE + 300)
    .build();

var chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(toolCallingAdvisor)
    .build();
```

전체 빌더 API, 훅 메서드, 설정 옵션, 메모리 어드바이저와의 순서 상호작용, 사용자 제어 실행 패턴 및 커스텀 서브클래스 확장 패턴에 대해서는 [`ToolCallingAdvisor`](./tools/tool-calling-advisor.md)를 참조하세요.

툴 루프가 더 넓은 툴 호출 아키텍처에 어떻게 부합하는지에 대한 개념적 개요는 [Tool Calling: The Tool Calling Loop](./tools.md#the-tool-calling-loop)을 참조하세요.

`ToolCallingAdvisor`의 확장 훅을 사용하여 점진적 툴 공개(progressive tool disclosure)를 구현한 구체적인 서브클래스는 [Tool Search Tool](./tools/tool-search-tool.md)을 참조하세요.

### `StructuredOutputValidationAdvisor` {#structured-output-validation-advisor}

`StructuredOutputValidationAdvisor`는 구조화된 JSON 출력을 JSON 스키마에 대해 검증하고, 검증에 실패할 경우 설정 가능한 최대 시도 횟수까지 호출을 재시도합니다.

주요 기능:

- 예상되는 출력 타입으로부터 JSON 스키마를 도출하거나, 사전에 제공된 스키마 문자열을 받습니다.
- LLM 응답을 스키마와 비교하여 검증합니다.
- 검증 실패 시 호출을 재시도합니다(기본값: 최대 3회 시도).
- 재시도 시 모델이 스스로 수정(self-correct)할 수 있도록 검증 오류 메시지로 프롬프트를 보강합니다.
- 재귀 호출을 위한 서브 체인을 생성하기 위해 `callAdvisorChain.copy(this)`를 사용합니다.
- 모든 검증 시도에 걸쳐 토큰 사용량을 누적하므로, 반환되는 `ChatResponse`는 최종 시도뿐만 아니라 모든 재시도의 누적 사용량을 보고합니다([멀티 스텝 흐름에서의 누적 사용량](./usage-handling.md#_cumulative_usage_across_multi_step_flows) 참조).
- 커스텀 `JsonMapper`를 선택적으로 지원합니다.

이 어드바이저는 `outputType`(스키마 자동 도출) 또는 `outputJsonSchema`(사전 제공된 스키마 문자열)를 통해 구성할 수 있으며, 두 옵션은 상호 배타적입니다.

`outputType` 사용 예시:

```java
var validationAdvisor = StructuredOutputValidationAdvisor.builder()
    .outputType(MyResponseType.class)
    .maxRepeatAttempts(3)
    .build();

var chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(validationAdvisor)
    .build();
```

사전 제공된 JSON 스키마 사용 예시:

```java
var validationAdvisor = StructuredOutputValidationAdvisor.builder()
    .outputJsonSchema(myConverter.getJsonSchema())
    .build();
```

또는 `EntityParamSpec` 컨슈머를 통해 어드바이저를 수동으로 구성하지 않고도 `entity()` 호출 시 직접 스키마 검증을 활성화할 수 있습니다.

```java
ActorFilms actorFilms = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorFilms.class, spec -> spec.validateSchema());
```

개괄적인 사용법은 [Schema Validation &amp; Self-Correction](./structured-output/validation.md)을 참조하세요.

## 커스텀 재귀 어드바이저에서 토큰 사용량 누적하기 {#_accumulating_token_usage_in_custom_recursive_advisors}

재귀 어드바이저는 한 번 호출될 때 모델을 둘 이상 호출하므로, 정확한 누적 합계를 보고하려면 모든 호출의 토큰 사용량을 누적해야 합니다. 그렇지 않으면 호출자에게 마지막 호출의 사용량만 표시됩니다.
Spring AI는 이를 간편하게 처리할 수 있도록 `org.springframework.ai.chat.client.advisor.UsageAccumulator`를 제공합니다.
`adviseCall` 호출당 하나씩 인스턴스를 생성(스트림 구독의 경우 구독 로컬 상태로 유지하기 위해 `Flux.defer` 내부에서 생성)하고, 각 라운드의 응답을 `addRoundResponse(…)`로 취합한 다음, `applyAccumulatedUsage(…)`를 통해 최종 응답에 누적 합계를 반영합니다.

```java
UsageAccumulator usage = new UsageAccumulator();
ChatClientResponse response;
do {
    response = callAdvisorChain.copy(this).nextCall(request);
    usage.addRoundResponse(response.chatResponse());
    // ... decide whether to loop again ...
}
while (loopAgain);
return usage.applyAccumulatedUsage(response);
```

기반이 되는 토큰 연산 로직은 `UsageAccumulator`가 래핑하고 있는 `org.springframework.ai.support.UsageCalculator`(`accumulateResponseUsage` 및 `withUsage`)에 있습니다.