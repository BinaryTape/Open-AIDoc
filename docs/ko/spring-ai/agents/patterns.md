# 워크플로 패턴 예제

::: info
이 예제들은 `ChatClient`를 사용합니다.
인큐베이팅 중인 [`Agent<I, O>`](./foundations.md) API 기반의 `GraphAgent`로 구축된 버전도 곧 제공될 예정입니다.
:::

최근 연구 간행물인 [Building Effective Agents](https://www.anthropic.com/research/building-effective-agents)에서 Anthropic은 효과적인 대규모 언어 모델(LLM) 에이전트를 구축하는 방법에 대한 유용한 인사이트를 공유했습니다.
이 연구가 특히 흥미로운 이유는 복잡한 프레임워크보다 단순성과 조합 가능성(composability)을 강조한다는 점입니다.
이러한 원칙들이 [Spring AI](../index.md)를 사용해 어떻게 실질적인 구현으로 이어지는지 살펴보겠습니다.

![Agent Systems](https://raw.githubusercontent.com/spring-io/spring-io-static/refs/heads/main/blog/tzolov/spring-ai-agentic-systems.jpg)

패턴에 대한 설명과 다이어그램은 Anthropic의 원본 간행물을 기반으로 하지만, 여기서는 모델 이식성과 구조화된 출력(structured output)을 제공하는 Spring AI의 기능을 활용하여 이러한 패턴들을 구현하는 방법에 중점을 둡니다.
먼저 원본 논문을 읽어보시는 것을 권장합니다.

spring-ai-examples 리포지토리의 [agentic-patterns](https://github.com/spring-projects/spring-ai-examples/tree/main/agentic-patterns) 디렉터리에 아래 예제에 사용된 모든 코드가 포함되어 있습니다.

::: info
이 문서의 코드들은 애플리케이션에 바로 추가할 수 있는 라이브러리가 아니라 패턴 적용 방법을 보여주는 예제입니다.
현재 Spring AI 애플리케이션에서 즉시 사용할 수 있는 기성 에이전틱 블록에 대해서는 [Spring AI Agent Utils](./agent-utils.md)(커뮤니티)를 참조하세요.
:::

## 에이전틱 시스템 {#_agentic_systems}

해당 연구 간행물에서는 두 가지 유형의 에이전틱 시스템(agentic system) 간에 중요한 아키텍처적 구분을 제시합니다.

1. **워크플로(Workflows)**: 사전 정의된 코드 경로를 통해 LLM과 도구가 오케스트레이션되는 시스템 (예: 규범적 시스템)
2. **에이전트(Agents)**: LLM이 자체 프로세스와 도구 사용을 동적으로 지시하는 시스템

핵심 인사이트는 완전 자율 에이전트가 매력적으로 보일 수 있지만, 명확하게 정의된 작업의 경우 워크플로가 훨씬 더 나은 예측 가능성과 일관성을 제공한다는 점입니다.
이는 안정성과 유지보수성이 필수적인 엔터프라이즈 요구 사항과 완벽하게 일치합니다.

Spring AI가 각각 특정 사용 사례를 지원하는 다섯 가지 기본 패턴을 통해 이러한 개념을 어떻게 구현하는지 살펴보겠습니다.

### 1. [체인 워크플로 (Chain Workflow)](https://github.com/spring-projects/spring-ai-examples/tree/main/agentic-patterns/chain-workflow) {#_1_chain_workflowhttpsgithub_comspring_projectsspring_ai_examplestreemainagentic_patternschain_workflow}

체인 워크플로(Chain Workflow) 패턴은 복잡한 작업을 보다 단순하고 관리하기 쉬운 단계들로 분해하는 원칙을 잘 보여줍니다.

![Prompt Chaining Workflow](https://www.anthropic.com/_next/image?url=https%3A%2F%2Fwww-cdn.anthropic.com%2Fimages%2F4zrzovbb%2Fwebsite%2F7418719e3dab222dccb379b8879e1dc08ad34c78-2401x1000.png&w=3840&q=75)

**사용 시점:**
- 순차적인 단계가 명확한 작업
- 지연 시간(latency)을 감수하고 더 높은 정확도를 얻고자 할 때
- 각 단계가 이전 단계의 출력을 기반으로 빌드될 때

다음은 Spring AI 구현의 실질적인 예제입니다.

```java
public class ChainWorkflow {
    private final ChatClient chatClient;
    private final String[] systemPrompts;

    public String chain(String userInput) {
        String response = userInput;
        for (String prompt : systemPrompts) {
            String input = String.format("{%s}\n {%s}", prompt, response);
            response = chatClient.prompt(input).call().content();
        }
        return response;
    }
}
```

이 구현은 몇 가지 핵심 원칙을 보여줍니다.

- 각 단계는 집중된 책임을 가집니다.
- 한 단계의 출력이 다음 단계의 입력이 됩니다.
- 체인을 쉽게 확장하고 유지보수할 수 있습니다.

### 2. [병렬화 워크플로 (Parallelization Workflow)](https://github.com/spring-projects/spring-ai-examples/tree/main/agentic-patterns/parallelization-workflow) {#_2_parallelization_workflowhttpsgithub_comspring_projectsspring_ai_examplestreemainagentic_patternsparallelization_workflow}

LLM이 여러 작업을 동시에 수행하고 프로그래밍 방식으로 그 출력을 집계할 수 있습니다.

![Parallelization Workflow](https://www.anthropic.com/_next/image?url=https%3A%2F%2Fwww-cdn.anthropic.com%2Fimages%2F4zrzovbb%2Fwebsite%2F406bb032ca007fd1624f261af717d70e6ca86286-2401x1000.png&w=3840&q=75)

**사용 시점:**
- 유사하지만 독립적인 대량의 항목을 처리할 때
- 여러 독립적인 관점이 필요한 작업
- 처리 시간이 매우 중요하고 작업을 병렬화할 수 있는 경우

```java
List<String> parallelResponse = new ParallelizationWorkflow(chatClient)
    .parallel(
        "Analyze how market changes will impact this stakeholder group.",
        List.of(
            "Customers: ...",
            "Employees: ...",
            "Investors: ...",
            "Suppliers: ..."
        ),
        4
    );
```

### 3. [라우팅 워크플로 (Routing Workflow)](https://github.com/spring-projects/spring-ai-examples/tree/main/agentic-patterns/routing-workflow) {#_3_routing_workflowhttpsgithub_comspring_projectsspring_ai_examplestreemainagentic_patternsrouting_workflow}

라우팅(Routing) 패턴은 지능적인 작업 분배를 구현하여 다양한 유형의 입력에 대해 특화된 처리를 가능하게 합니다.

![Routing Workflow](https://www.anthropic.com/_next/image?url=https%3A%2F%2Fwww-cdn.anthropic.com%2Fimages%2F4zrzovbb%2Fwebsite%2F5c0c0e9fe4def0b584c04d37849941da55e5e71c-2401x1000.png&w=3840&q=75)

**사용 시점:**
- 뚜렷하게 구분되는 입력 카테고리가 있는 복잡한 작업
- 입력마다 특화된 처리가 필요한 경우
- 분류를 정확하게 처리할 수 있는 경우

```java
@Autowired
private ChatClient chatClient;

RoutingWorkflow workflow = new RoutingWorkflow(chatClient);

Map<String, String> routes = Map.of(
    "billing", "You are a billing specialist. Help resolve billing issues...",
    "technical", "You are a technical support engineer. Help solve technical problems...",
    "general", "You are a customer service representative. Help with general inquiries..."
);

String input = "My account was charged twice last week";
String response = workflow.route(input, routes);
```

### 4. [오케스트레이터-워커 (Orchestrator-Workers)](https://github.com/spring-projects/spring-ai-examples/tree/main/agentic-patterns/orchestrator-workers) {#_4_orchestrator_workershttpsgithub_comspring_projectsspring_ai_examplestreemainagentic_patternsorchestrator_workers}

![Orchestration Workflow](https://www.anthropic.com/_next/image?url=https%3A%2F%2Fwww-cdn.anthropic.com%2Fimages%2F4zrzovbb%2Fwebsite%2F8985fc683fae4780fb34eab1365ab78c7e51bc8e-2401x1000.png&w=3840&q=75)

**사용 시점:**
- 하위 작업을 사전에 예측할 수 없는 복잡한 작업
- 서로 다른 접근 방식이나 관점이 필요한 작업
- 적응형 문제 해결이 필요한 상황

```java
public class OrchestratorWorkersWorkflow {
    public WorkerResponse process(String taskDescription) {
        // 1. 오케스트레이터가 작업을 분석하고 하위 작업을 결정
        OrchestratorResponse orchestratorResponse = // ...

        // 2. 워커들이 하위 작업을 병렬로 처리
        List<String> workerResponses = // ...

        // 3. 결과가 최종 응답으로 결합됨
        return new WorkerResponse(/*...*/);
    }
}
```

사용 예제:

```java
ChatClient chatClient = // ... chatClient 초기화
OrchestratorWorkersWorkflow workflow = new OrchestratorWorkersWorkflow(chatClient);

WorkerResponse response = workflow.process(
    "Generate both technical and user-friendly documentation for a REST API endpoint"
);

System.out.println("Analysis: " + response.analysis());
System.out.println("Worker Outputs: " + response.workerResponses());
```

### 5. [평가자-최적화자 (Evaluator-Optimizer)](https://github.com/spring-projects/spring-ai-examples/tree/main/agentic-patterns/evaluator-optimizer) {#_5_evaluator_optimizerhttpsgithub_comspring_projectsspring_ai_examplestreemainagentic_patternsevaluator_optimizer}

![Evaluator-Optimizer Workflow](https://www.anthropic.com/_next/image?url=https%3A%2F%2Fwww-cdn.anthropic.com%2Fimages%2F4zrzovbb%2Fwebsite%2F14f51e6406ccb29e695da48b17017e899a6119c7-2401x1000.png&w=3840&q=75)

**사용 시점:**
- 명확한 평가 기준이 존재하는 경우
- 반복적인 개선(refinement)이 측정 가능한 가치를 제공할 때
- 여러 차례의 비판과 피드백을 통해 작업 품질이 향상되는 경우

```java
public class EvaluatorOptimizerWorkflow {
    public RefinedResponse loop(String task) {
        Generation generation = generate(task, context);
        EvaluationResponse evaluation = evaluate(generation.response(), task);
        return new RefinedResponse(finalSolution, chainOfThought);
    }
}
```

사용 예제:

```java
ChatClient chatClient = // ... chatClient 초기화
EvaluatorOptimizerWorkflow workflow = new EvaluatorOptimizerWorkflow(chatClient);

RefinedResponse response = workflow.loop(
    "Create a Java class implementing a thread-safe counter"
);

System.out.println("Final Solution: " + response.solution());
System.out.println("Evolution: " + response.chainOfThought());
```

## Spring AI 구현의 장점 {#_spring_ais_implementation_advantages}

이러한 패턴들에 대한 Spring AI의 구현은 Anthropic의 권장 사항과 부합하는 몇 가지 이점을 제공합니다.

### [모델 이식성 (Model Portability)](../integrations/models/comparison.md) {#_model_portability_integrationsmodelscomparison_md}

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

### [구조화된 출력 (Structured Output)](../structured-output/index.md) {#_structured_output_structured_outputindex_md}

```java
EvaluationResponse response = chatClient.prompt(prompt)
    .call()
    .entity(EvaluationResponse.class);
```

### [일관된 API (Consistent API)](../chatclient/index.md) {#_consistent_api_chatclientindex_md}

- 서로 다른 LLM 제공자 간의 통일된 인터페이스
- 모델 연동 계층 내에서 실패한 모델 호출 재시도 지원 ([재시도(Retry)](../resilience/retry.md) 참조)
- 유연한 프롬프트 관리

## 모범 사례 및 권장 사항 {#_best_practices_and_recommendations}

- **단순하게 시작하기 (Start Simple)**
  - 복잡성을 추가하기 전에 기본적인 워크플로부터 시작합니다.
  - 요구 사항을 충족하는 가장 단순한 패턴을 사용합니다.
  - 꼭 필요한 경우에만 고도화합니다.
- **안정성을 고려한 설계 (Design for Reliability)**
  - 명확한 오류 처리를 구현합니다.
  - 가능한 경우 타입 세이프(type-safe)한 응답을 사용합니다.
  - 각 단계마다 유효성 검증을 구축합니다.
- **트레이드오프 고려 (Consider Trade-offs)**
  - 지연 시간과 정확도 사이의 균형을 맞춥니다.
  - 병렬 처리를 사용할 시점을 신중히 평가합니다.
  - 고정된 워크플로와 동적 에이전트 중에서 적절히 선택합니다.

## 더 알아보기 {#_future_work}

이러한 패턴들을 다른 Spring AI 기능과 결합하면 더욱 강력한 에이전트를 구축할 수 있습니다.

- [Spring AI Agent Utils](./agent-utils.md)(커뮤니티)는 `ChatClient`에 추가할 수 있는 툴, Agent Skills, 장기 메모리, 하위 에이전트, 루프 제어 등 기성 에이전틱 블록을 제공합니다.
- [세션 메모리(Session memory)](../memory/session/index.md)는 요청 전반에 걸쳐 툴 호출을 포함한 대화를 유지하고, 대화가 길어지면 이를 압축합니다.
- [도구 호출(Tool calling)](../tools/index.md) 및 [MCP](../mcp/index.md)는 Java 메서드로 정의되거나 MCP 서버에서 제공되는 액션을 에이전트가 실행할 수 있도록 지원합니다.
- [도구 호출 확인(Tool call confirmation)](../tools/confirmation.md)은 툴 호출이 실행되기 전에 사용자의 승인을 요청합니다.
- [재귀적 어드바이저(Recursive advisors)](../advisors/recursive.md)를 통해 평가자-최적화자 루프와 같은 고유한 루프를 어드바이저 형태로 작성할 수 있습니다.
- [에이전트(Agents)](./index.md)에서는 에이전트의 구성 요소와 이를 기반으로 구축된 커뮤니티 라이브러리 목록을 확인할 수 있습니다.

## 결론 {#_conclusion}

Anthropic의 연구 인사이트와 Spring AI의 실용적인 구현이 결합되어 효과적인 LLM 기반 시스템을 구축하기 위한 강력한 프레임워크를 제공합니다.

이러한 패턴과 원칙을 따르면 개발자는 불필요한 복잡성을 피하면서 실질적인 가치를 제공하는 견고하고 유지보수하기 쉬우며 효과적인 AI 애플리케이션을 만들 수 있습니다.

핵심은 때로는 가장 단순한 솔루션이 가장 효과적이라는 점을 기억하는 것입니다.
기본적인 패턴부터 시작하여 사용 사례를 철저히 이해하고, 시스템의 성능이나 기능이 명백하게 향상될 때에만 복잡성을 추가하시기 바랍니다.