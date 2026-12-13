# 효과적인 에이전트 구축하기

최근 연구 간행물인 [Building Effective Agents](https://www.anthropic.com/research/building-effective-agents)에서 Anthropic은 효과적인 대규모 언어 모델(LLM) 에이전트를 구축하는 방법에 대한 유용한 인사이트를 공유했습니다. 이 연구가 특히 흥미로운 점은 복잡한 프레임워크보다 단순성과 조합성(composability)을 강조한다는 것입니다. 이러한 원칙들이 [Spring AI](https://docs.spring.io/spring-ai/reference/index.html)를 통해 어떻게 실용적인 구현으로 이어질 수 있는지 살펴보겠습니다.

![Agent Systems](https://raw.githubusercontent.com/spring-io/spring-io-static/refs/heads/main/blog/tzolov/spring-ai-agentic-systems.jpg)

패턴에 대한 설명과 다이어그램은 Anthropic의 원본 간행물에서 가져왔지만, 여기서는 모델 이식성(portability)과 정형화된 출력(structured output)을 제공하는 Spring AI의 기능을 활용해 이러한 패턴을 구현하는 방법에 초점을 맞춥니다. 먼저 원본 논문을 읽어보시는 것을 권장합니다.

spring-ai-examples 저장소의 [agentic-patterns](https://github.com/spring-projects/spring-ai-examples/tree/main/agentic-patterns) 디렉터리에 아래 이어지는 모든 예제 코드가 포함되어 있습니다.

## 에이전트 시스템(Agentic Systems) {#_agentic_systems}

해당 연구 간행물에서는 에이전틱 시스템(agentic systems)을 크게 두 가지 아키텍처 유형으로 구분합니다.

1. **워크플로(Workflows)**: 사전 정의된 코드 경로를 통해 LLM과 도구가 오케스트레이션되는 시스템 (예: 규범적 시스템)
2. **에이전트(Agents)**: LLM이 자체 프로세스와 도구 사용을 동적으로 직접 제어하는 시스템

핵심적인 통찰은 완전 자율 에이전트가 매력적으로 보일 수 있지만, 명확하게 정의된 작업의 경우 워크플로가 훨씬 더 나은 예측 가능성과 일관성을 제공한다는 점입니다. 이는 신뢰성과 유지보수성이 핵심인 엔터프라이즈의 요구 사항과 완벽하게 부합합니다.

Spring AI가 특정 사용 사례를 지원하는 다섯 가지 기본 패턴을 통해 이러한 개념을 어떻게 구현하는지 살펴보겠습니다.

### 1. [체인 워크플로(Chain Workflow)](https://github.com/spring-projects/spring-ai-examples/tree/main/agentic-patterns/chain-workflow) {#_1_chain_workflowhttpsgithub_comspring_projectsspring_ai_examplestreemainagentic_patternschain_workflow}

체인 워크플로 패턴은 복잡한 작업을 더 단순하고 관리하기 쉬운 단계들로 분해하는 원칙을 잘 보여줍니다.

![Prompt Chaining Workflow](https://www.anthropic.com/_next/image?url=https%3A%2F%2Fwww-cdn.anthropic.com%2Fimages%2F4zrzovbb%2Fwebsite%2F7418719e3dab222dccb379b8879e1dc08ad34c78-2401x1000.png&w=3840&q=75)

**사용 시점:**
- 순차적인 단계가 명확한 작업인 경우
- 지연 시간(latency)을 감수하고 더 높은 정확도를 얻고자 할 때
- 각 단계가 이전 단계의 출력을 기반으로 동작할 때

다음은 Spring AI 구현의 실용적인 예입니다.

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

- 각 단계는 집중된 단일 책임을 가짐
- 한 단계의 출력이 다음 단계의 입력이 됨
- 체인을 쉽게 확장하고 유지보수할 수 있음

### 2. [병렬화 워크플로(Parallelization Workflow)](https://github.com/spring-projects/spring-ai-examples/tree/main/agentic-patterns/parallelization-workflow) {#_2_parallelization_workflowhttpsgithub_comspring_projectsspring_ai_examplestreemainagentic_patternsparallelization_workflow}

LLM이 여러 작업을 동시에 처리하도록 하고 그 결과물을 프로그래밍 방식으로 집계할 수 있습니다.

![Parallelization Workflow](https://www.anthropic.com/_next/image?url=https%3A%2F%2Fwww-cdn.anthropic.com%2Fimages%2F4zrzovbb%2Fwebsite%2F406bb032ca007fd1624f261af717d70e6ca86286-2401x1000.png&w=3840&q=75)

**사용 시점:**
- 유사하지만 서로 독립적인 대량의 항목을 처리할 때
- 독립적인 여러 관점이 필요한 작업인 경우
- 처리 시간이 중요하고 작업을 병렬화할 수 있을 때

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

### 3. [라우팅 워크플로(Routing Workflow)](https://github.com/spring-projects/spring-ai-examples/tree/main/agentic-patterns/routing-workflow) {#_3_routing_workflowhttpsgithub_comspring_projectsspring_ai_examplestreemainagentic_patternsrouting_workflow}

라우팅 패턴은 지능적인 작업 분배를 구현하여 다양한 유형의 입력에 대한 특화된 처리를 가능하게 합니다.

![Routing Workflow](https://www.anthropic.com/_next/image?url=https%3A%2F%2Fwww-cdn.anthropic.com%2Fimages%2F4zrzovbb%2Fwebsite%2F5c0c0e9fe4def0b584c04d37849941da55e5e71c-2401x1000.png&w=3840&q=75)

**사용 시점:**
- 입력 카테고리가 명확히 구분되는 복잡한 작업인 경우
- 서로 다른 입력에 특화된 처리가 필요할 때
- 분류 작업을 정확하게 처리할 수 있을 때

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

### 4. [오케스트레이터-워커(Orchestrator-Workers)](https://github.com/spring-projects/spring-ai-examples/tree/main/agentic-patterns/orchestrator-workers) {#_4_orchestrator_workershttpsgithub_comspring_projectsspring_ai_examplestreemainagentic_patternsorchestrator_workers}

![Orchestration Workflow](https://www.anthropic.com/_next/image?url=https%3A%2F%2Fwww-cdn.anthropic.com%2Fimages%2F4zrzovbb%2Fwebsite%2F8985fc683fae4780fb34eab1365ab78c7e51bc8e-2401x1000.png&w=3840&q=75)

**사용 시점:**
- 하위 작업을 사전에 예측할 수 없는 복잡한 작업인 경우
- 다양한 접근 방식이나 관점이 필요한 작업인 경우
- 적응형 문제 해결이 필요한 상황

```java
public class OrchestratorWorkersWorkflow {
    public WorkerResponse process(String taskDescription) {
        // 1. 오케스트레이터가 작업을 분석하고 하위 작업을 결정합니다
        OrchestratorResponse orchestratorResponse = // ...

        // 2. 워커가 하위 작업을 병렬로 처리합니다
        List<String> workerResponses = // ...

        // 3. 결과를 종합하여 최종 응답을 생성합니다
        return new WorkerResponse(/*...*/);
    }
}
```

사용 예제:

```java
ChatClient chatClient = // ... chat client 초기화
OrchestratorWorkersWorkflow workflow = new OrchestratorWorkersWorkflow(chatClient);

WorkerResponse response = workflow.process(
    "Generate both technical and user-friendly documentation for a REST API endpoint"
);

System.out.println("Analysis: " + response.analysis());
System.out.println("Worker Outputs: " + response.workerResponses());
```

### 5. [평가자-최적화자(Evaluator-Optimizer)](https://github.com/spring-projects/spring-ai-examples/tree/main/agentic-patterns/evaluator-optimizer) {#_5_evaluator_optimizerhttpsgithub_comspring_projectsspring_ai_examplestreemainagentic_patternsevaluator_optimizer}

![Evaluator-Optimizer Workflow](https://www.anthropic.com/_next/image?url=https%3A%2F%2Fwww-cdn.anthropic.com%2Fimages%2F4zrzovbb%2Fwebsite%2F14f51e6406ccb29e695da48b17017e899a6119c7-2401x1000.png&w=3840&q=75)

**사용 시점:**
- 명확한 평가 기준이 있는 경우
- 반복적인 개선(iterative refinement)을 통해 측정 가능한 가치를 얻을 수 있을 때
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
ChatClient chatClient = // ... chat client 초기화
EvaluatorOptimizerWorkflow workflow = new EvaluatorOptimizerWorkflow(chatClient);

RefinedResponse response = workflow.loop(
    "Create a Java class implementing a thread-safe counter"
);

System.out.println("Final Solution: " + response.solution());
System.out.println("Evolution: " + response.chainOfThought());
```

## Spring AI 구현의 장점 {#_spring_ais_implementation_advantages}

이러한 패턴에 대한 Spring AI의 구현은 Anthropic의 권장 사항과 부합하는 여러 가지 이점을 제공합니다.

### [모델 이식성(Model Portability)](https://docs.spring.io/spring-ai/reference/api/chat/comparison.html) {#_model_portabilityhttpsdocs_spring_iospring_aireferenceapichatcomparison_html}

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

### [정형화된 출력(Structured Output)](https://docs.spring.io/spring-ai/reference/api/structured-output.html) {#_structured_outputhttpsdocs_spring_iospring_aireferenceapistructured_output_html}

```java
EvaluationResponse response = chatClient.prompt(prompt)
    .call()
    .entity(EvaluationResponse.class);
```

### [일관된 API(Consistent API)](https://docs.spring.io/spring-ai/reference/api/chatclient.html) {#_consistent_apihttpsdocs_spring_iospring_aireferenceapichatclient_html}

- 서로 다른 LLM 제공자 간의 일관된 인터페이스
- 내장된 오류 처리 및 재시도 기능
- 유연한 프롬프트 관리

## 모범 사례 및 권장 사항 {#_best_practices_and_recommendations}

- **단순하게 시작하기**
- 복잡성을 더하기 전에 기본 워크플로부터 시작
- 요구 사항을 충족하는 가장 단순한 패턴 사용
- 꼭 필요한 경우에만 복잡한 기법 추가
- **신뢰성을 고려한 설계**
- 명확한 오류 처리 구현
- 가능한 경우 타입 세이프(type-safe)한 응답 사용
- 각 단계마다 유효성 검사 내장
- **트레이드오프 고려**
- 지연 시간과 정확도 간의 균형 유지
- 병렬 처리를 적용할 시점 평가
- 고정된 워크플로와 동적 에이전트 중 적합한 방식 선택

## 향후 계획 {#_future_work}

이 가이드는 이러한 기초 패턴과 정교한 기능을 결합하여 더욱 고도화된 에이전트를 구축하는 방법을 다루도록 업데이트될 예정입니다.

**패턴 조합 (Pattern Composition)**
- 여러 패턴을 조합하여 더욱 강력한 워크플로 생성
- 각 패턴의 장점을 활용하는 하이브리드 시스템 구축
- 변화하는 요구 사항에 적응할 수 있는 유연한 아키텍처 구현

**고급 에이전트 메모리 관리 (Advanced Agent Memory Management)**
- 대화 전반에 걸친 영속적 메모리(persistent memory) 구현
- 컨텍스트 윈도우(context window)를 효율적으로 관리
- 장기적인 지식 유지를 위한 전략 개발

**도구 및 모델 컨텍스트 프로토콜(MCP) 통합**
- 표준화된 인터페이스를 통한 외부 도구 활용
- 모델 상호작용 향상을 위한 MCP 구현
- 확장 가능한 에이전트 아키텍처 구축

## 결론 {#_conclusion}

Anthropic의 연구 인사이트와 Spring AI의 실용적인 구현 방식이 결합하여 효과적인 LLM 기반 시스템을 구축하기 위한 강력한 프레임워크를 제공합니다.

개발자는 이러한 패턴과 원칙을 따름으로써 불필요한 복잡성을 피하면서도 실질적인 가치를 제공하는 견고하고 유지보수하기 쉬우며 효과적인 AI 애플리케이션을 만들 수 있습니다.

때로는 가장 단순한 해결책이 가장 효과적이라는 점을 기억하는 것이 중요합니다. 기본 패턴부터 시작하고, 사용 사례를 철저히 이해한 뒤, 시스템의 성능이나 기능을 명확히 향상시킬 수 있을 때에만 복잡성을 추가하세요.