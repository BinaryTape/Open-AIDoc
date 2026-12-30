---
title: "서브에이전트"
---

# 서브에이전트 {#_title}

::: warning Incubating
`Agent<I, O>` 및 이를 기반으로 구축된 에이전트들은 [spring-projects-experimental/spring-ai-agent](https://github.com/spring-projects-experimental/spring-ai-agent) 리포지토리에서 인큐베이팅(시험 운영) 중이며, Spring AI 3.0의 일부가 될 예정입니다.
그전까지는 `org.springframework.experimental.ai` 그룹 ID로 자체 일정에 따라 출시됩니다. 자세한 내용은 [Dependencies](./foundations.md#dependencies)를 참조하세요.
API는 여전히 변경될 수 있으며, 설계에 대한 피드백은 [이슈(issues)](https://github.com/spring-projects-experimental/spring-ai-agent/issues)를 통해 환영합니다.
:::

서브에이전트(Subagent)는 자체 모델, 도구, 지침(instructions) 및 대화를 사용하여 작업의 일부를 수행한 다음 출력을 반환하는 또 다른 [`Agent<I, O>`](./foundations.md)입니다.
이를 통해 각 에이전트의 컨텍스트를 집중된 상태로 유지하고, 각 에이전트 작업에 필요한 도구와 권한만 부여할 수 있습니다.
에이전트는 두 가지 방식으로 서브에이전트를 실행합니다.

|  | 노드로 사용 시 | 도구로 사용 시 |
| --- | --- | --- |
| 생성 방식 | `AgentNodes.subAgent(name, agent)` | `AgentTools.asToolCallback(agent)` |
| 실행 시점 | 부모 에이전트의 그래프가 해당 노드에 도달할 때 | 부모 에이전트의 모델이 해당 도구를 호출할 때 |
| 입력 및 출력 | 에이전트의 타입이 지정된 입력과 출력 | 모델이 선택한 인수(arguments) 및 JSON으로 직렬화된 출력 |
| 대화 | 기본적으로 부모 대화의 복사본 | 비어 있음: 서브에이전트는 모델이 전달한 내용만 알고 있음 |
| 권장 사용 시나리오 | 사전 분류 후 검색과 같이 미리 알려진 단계. [GraphAgent](#graph-agent) 참조. | 필요할 때 작업의 일부를 특화된 에이전트에 넘기는 어시스턴트처럼 모델이 결정하는 위임. [도구로서의 에이전트](#subagents-as-tools) 참조. |

## GraphAgent {#graph-agent}

`GraphAgent`에는 모델, 도구 또는 지침이 없습니다. 노드는 `AgentNodes.subAgent(..)`로 생성된 서브에이전트를 실행하며, 그래프가 다음에 실행할 서브에이전트를 결정합니다.
단계의 순서가 결정론적(deterministic)이고 각 단계에 타입이 지정되어 있으므로, 수행할 단계가 미리 알려져 있을 때 적합합니다.
해당 그래프는 작업의 일부를 위임하기 위해 서브에이전트 노드를 실행할 수도 있는 [`ModelGraphAgent`](./graph.md)와 동일한 노드 및 엣지(edge)로 구축됩니다.
동일한 에이전트의 조각인 서브그래프(subgraph)와 달리, 서브에이전트는 자체 모델, 도구 및 지침을 가집니다.

`ChatClientAgent`는 자체 모델, 도구 및 어드바이저(advisors)를 갖춘 기존 [`ChatClient`](./chat-client.md)를 그래프에 가져옵니다.
다음 에이전트는 결항된 항공편을 처리합니다. `ChatClient`가 승객의 메시지를 분류(`Disruption`)한 다음, 두 에이전트가 각자의 지침과 도구를 사용하여 재예약 옵션을 동시에 검색하고 가장 먼저 발견된 옵션이 채택됩니다.

![A GraphAgent running a ChatClientAgent](/spring-ai/agents/graph-agent.svg)

::: code-group

```java [Java]
Agent<String, Disruption> triage = ChatClientAgent.of(triageClient, Disruption.class);

Graph<Disruption, Option> search = ToolCallLoop.builder()
    .inputType(Disruption.class)
    .outputType(Option.class)
    .build();
Agent<Disruption, Option> flights = ModelGraphAgent.builder(search, chatModel)
    .instructions("Find a seat on another flight of our airline")
    .tools(flightTools)
    .build();
Agent<Disruption, Option> rail = ModelGraphAgent.builder(search, chatModel)
    .instructions("Find a train to the destination")
    .tools(railTools)
    .build();

Node<Disruption, List<Option>> rebook = AgentNodes.parallel("rebook",
        List.of(AgentNodes.subAgent("flights", flights), AgentNodes.subAgent("rail", rail)),
        SelectionPolicy.<Option>first().withTimeout(Duration.ofSeconds(30)));

Graph<String, List<Option>> graph = Graph.sequence(AgentNodes.subAgent("triage", triage))
    .then(rebook)
    .build();
Agent<String, List<Option>> agent = GraphAgent.builder(graph).build();

List<Option> options = agent.result("My flight to Lyon is cancelled").output();
```

```kotlin [Kotlin]
val triage = ChatClientAgent.of(triageClient, Disruption::class.java)

val search = toolCallLoop<Disruption, Option>()
val flights = modelGraphAgent<Disruption, Option>(chatModel) {
    instructions("Find a seat on another flight of our airline")
    tools(flightTools)
    start then subgraph("search", search) then end
}
val rail = modelGraphAgent<Disruption, Option>(chatModel) {
    instructions("Find a train to the destination")
    tools(railTools)
    start then subgraph("search", search) then end
}

val agent = graphAgent<String, List<Option>> {
    val rebook = parallel("rebook", SelectionPolicy.first<Option>().withTimeout(Duration.ofSeconds(30)),
            subAgent("flights", flights), subAgent("rail", rail))
    start then subAgent("triage", triage) then rebook then end
}

val options = agent.result("My flight to Lyon is cancelled").output()
```

:::

`AgentNodes.parallel(..)`는 노드들을 한 번에 실행하며, 각 노드는 자체 스레드(Java 21 이상에서는 가상 스레드)에서 실행됩니다.
`SelectionPolicy`는 노드가 반환할 출력과 다른 브랜치의 대기를 중단(이후 취소됨)할 시점을 결정합니다. 사용 가능한 정책으로는 `all()`, 가장 먼저 성공한 결과를 취하는 `first()`, 정족수(quorum)를 위한 `atLeast(n, timeout)` 등이 있습니다.

::: info
`ChatClientAgent`는 실행(run)의 대화 기록에서 히스토리를 가져오므로 해당 `ChatClient`에는 메모리 어드바이저(memory advisor)가 없어야 합니다. 대신 최상위 에이전트에서 `SessionFeature`를 활성화하세요. 자세한 내용은 [Built-in Features](./foundations.md#built-in-features)를 참조하세요.
:::

### 서브에이전트의 대화 {#subagent-conversation}

`AgentNodes.subAgent(..)`에 전달되는 `ExecutionContextPropagation`은 서브에이전트의 대화가 무엇으로부터 시작될지를 결정합니다.

| 전파 방식(Propagation) | 서브에이전트의 대화 |
| --- | --- |
| `DELEGATED` (기본값) | 부모 대화의 복사본으로 시작합니다. 완료 시 서브에이전트의 도구 호출은 제외되고, 요청과 최종 응답만 부모의 대화에 추가됩니다. |
| `FORKED` (병렬 브랜치의 기본값) | 부모 대화의 복사본으로 시작하며, 부모에게 아무것도 반환되지 않습니다. |
| `ISOLATED` | 빈 상태로 시작합니다. |

`ExecutionContextPropagation.builder()`를 사용하면 선택한 메시지로 서브에이전트의 대화를 시작하거나 반복 예산(iteration budget)을 낮출 수 있는 커스텀 전파 방식을 생성할 수 있습니다.

## 도구로서의 에이전트 {#subagents-as-tools}

`AgentTools.asToolCallback(agent)`는 모든 `Agent<I, O>`를 [도구](../tools/index.md)로 변환합니다. 이때 에이전트의 `name(..)`과 `description(..)`으로 도구의 이름과 설명이 지정되며, 에이전트의 입력이 도구의 인수가 됩니다.
부모의 모델이 다른 도구와 마찬가지로 이를 언제 호출할지 결정하므로 `ModelGraphAgent`뿐만 아니라 `ChatClient`와도 함께 작동합니다.

`ChatClient`와 `ModelGraphAgent`로 구축된 다음 어시스턴트는 자체 에이전트에 의해 실행되는 [ModelGraphAgent](./graph.md#model-graph-agent)의 예측 그래프를 도구로서 호출합니다.

::: code-group

```java [Java]
Agent<Trip, Forecast> forecaster = ModelGraphAgent.builder(forecast, chatModel)
    .name("forecaster")
    .description("Forecasts the weather of a trip")
    .tools(new WeatherTools())
    .build();

// ChatClient 사용 시
ChatClient chatClientAssistant = chatClientBuilder
    .defaultSystem("You help travelers plan trips")
    .defaultTools(AgentTools.asToolCallback(forecaster))
    .build();

// ModelGraphAgent 사용 시
Agent<String, String> modelGraphAssistant = ModelGraphAgent.builder(ToolCallLoop.create(), chatModel)
    .instructions("You help travelers plan trips")
    .toolCallbacks(AgentTools.asToolCallback(forecaster))
    .build();
```

```kotlin [Kotlin]
val forecaster = modelGraphAgent<Trip, Forecast>(chatModel) {
    name("forecaster")
    description("Forecasts the weather of a trip")
    tools(WeatherTools())
    start then subgraph("forecast", forecast) then end
}

// ChatClient 사용 시
val chatClientAssistant = chatClientBuilder
    .defaultSystem("You help travelers plan trips")
    .defaultTools(AgentTools.asToolCallback(forecaster))
    .build()

// ModelGraphAgent 사용 시
val modelGraphAssistant = modelGraphAgent<String, String>(chatModel) {
    instructions("You help travelers plan trips")
    toolCallbacks(AgentTools.asToolCallback(forecaster))
    start then subgraph("loop", toolCallLoop<String, String>()) then end
}
```

:::

서브에이전트는 빈 대화로 시작하며, 도구 호출의 결과로 출력만 부모에게 반환되므로 서브에이전트 자체의 도구 호출이 부모의 컨텍스트에 포함되지 않습니다.
`Agent<I, O>`에 의해 호출되는 경우, 서브에이전트는 부모의 실행(run) 내에 중첩되어 실행됩니다. 이때 서브에이전트는 모델이 보거나 위조할 수 없는 인증된 호출자(authenticated caller)와 같은 실행 속성을 상속받으며, 부모의 기능(features)이 서브에이전트의 단계를 관찰합니다.
일반 `ChatClient`에 의해 호출되면 자체 실행 내에서 실행됩니다.