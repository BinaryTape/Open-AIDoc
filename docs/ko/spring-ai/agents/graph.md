---
title: "그래프 형태의 에이전트"
---

# 그래프 형태의 에이전트 {#_title}

::: warning Incubating
`Agent<I, O>` 및 이를 기반으로 구축된 에이전트는 [spring-projects-experimental/spring-ai-agent](https://github.com/spring-projects-experimental/spring-ai-agent) 저장소에서 인큐베이팅 중이며, Spring AI 3.0의 일부가 될 예정입니다.
그때까지는 자체 일정에 따라 `org.springframework.experimental.ai` 그룹 ID로 릴리스됩니다. 자세한 내용은 [Dependencies](./foundations.md#dependencies)를 참고하세요.
API는 변경될 수 있으며, 설계에 대한 피드백은 [이슈(issues)](https://github.com/spring-projects-experimental/spring-ai-agent/issues)를 통해 언제든 환영합니다.
:::

`ModelGraphAgent`는 실행 하네스(harness)가 그래프로 이루어진 [`Agent<I, O>`](./foundations.md)입니다.
이 문서에서는 단일 타입 노드에서 시작하여, 크래시(비정상 종료)가 발생해도 복구되고 사람의 응답을 며칠 동안 기다릴 수 있는 실행에 이르기까지 하나씩 단계별로 구축해 봅니다.

예제는 여행 어시스턴트입니다. `Trip`이 주어지면 도구(tool)의 도움을 받아 날씨를 예측하고, 사람에게 진행 여부를 확인한 후 `PackingList`를 작성합니다:

::: code-group

```java [Java]
record Trip(String city, int days) {}
record Forecast(String summary, boolean rainExpected) {}
record Approval(boolean approved, String comment) {}
record PackingList(List<String> items) {}
```

```kotlin [Kotlin]
data class Trip(val city: String, val days: Int)
data class Forecast(val summary: String, val rainExpected: Boolean)
data class Approval(val approved: Boolean, val comment: String)
data class PackingList(val items: List<String>)
```

:::

## 왜 그래프인가 {#why-a-graph}

가장 단순한 에이전트는 루프(loop) 안에 있는 모델입니다.
모델이 답변하거나 도구 호출을 요청하고, 도구가 실행되어 그 결과가 다시 모델로 전달되며, 모델이 더 이상 도구를 요청하지 않고 답변할 때까지 이 루프가 반복됩니다.
이는 놀라울 정도로 강력하며, 단계를 미리 예측할 수 없는 개방형 문제(open-ended problems)에는 정확히 원하는 방식입니다.

![A model in a loop versus a graph](/spring-ai/agents/control-vs-autonomy.svg)

하지만 애플리케이션에 그 이상의 제어가 필요해지면 문제가 시작됩니다:

- 첫 번째 단계는 항상 특정 도구 호출이어야 하는 경우(이를 건너뛰는 것은 절대 허용되지 않음).
- 최종 답변이 시스템 외부로 전달되기 전에 검증을 거쳐야 하는 경우.
- 부작용(side effect)을 유발하는 작업이 발생하기 전에 사람이 승인해야 하는 경우.
- 특정 단계에서는 더 저렴한 모델을 사용하고, 다른 단계에서는 더 엄격한 프롬프트를 사용해야 하는 경우.

단순 루프에서는 이러한 요구 사항들이 모델이 따라주기를 바라는 마음으로 보내는 요청에 불과합니다.
반면 그래프는 작업의 형태를 직접 명시적으로 작성하는 형태로 변환해 줍니다.
노드(Node)가 실제 작업을 수행합니다. 모델 호출, 도구 실행, 일반 Java 함수, 심지어 완전히 다른 에이전트가 될 수도 있습니다.
엣지(Edge)는 다음에 수행할 작업을 결정하며, 이전 노드의 출력을 살펴보고 이를 결정할 수 있습니다.
도구 호출 루프 자체가 하나의 사이클을 가진 그래프이므로 사이클(순환)도 허용되며, 반복 예산(iteration budget)에 의해 제한됩니다.
모델은 여전히 사용자가 배치한 노드 안에서 자신이 잘하는 작업을 수행합니다.

그래프는 다른 방식으로는 얻기 힘든 몇 가지 장점을 제공합니다:

- 컴파일러가 검증하는 연결: 노드와 엣지에 타입이 지정되므로, 맞지 않는 두 요소를 연결하면 프로덕션 환경에서 뜻밖의 장애가 발생하는 대신 컴파일 에러가 발생합니다.
- 자연스러운 진행 단위: 두 노드 사이의 경계는 상태를 저장하거나, 사람의 입력을 기다리기 위해 일시 중지하거나, 이벤트를 발행하거나, 실패 후 재개하기에 명확하게 정의된 지점이 됩니다.
- 시각적으로 확인할 수 있는 구조: 그래프는 코드인 동시에 데이터이므로, 시각화하고 검토하며 논의할 수 있습니다.

::: tip
그래프가 항상 정답인 것은 아닙니다.
제어 흐름(control flow)이 해결하려는 문제의 핵심 난제가 아니라면, 모델에 의해 루프가 구동되는 [`ChatClient` 기반 에이전트](./chat-client.md)가 더 단순하므로 이를 사용하는 것이 좋습니다.
:::

## 모든 규모에 적용되는 단일 모델 {#one-model-at-every-scale}

그래프는 매우 다른 두 가지 규모(scale)에서 유용하게 사용됩니다.

대규모 관점에서는 워크플로가 여러 에이전트를 오케스트레이션합니다. 예를 들어 요청 분류(triage), 예측, 예약 등의 단계가 있습니다.
각 단계는 자체 모델과 도구를 가진 에이전트이며, 그래프는 실행 순서, 분기, 병렬 실행 여부를 결정합니다.
`GraphAgent`가 바로 이러한 작업을 위한 에이전트입니다. 자체 모델은 없고 노드만 존재합니다. 자세한 내용은 [GraphAgent](./subagents.md#graph-agent)를 참고하세요.

소규모 관점에서는 그래프가 단일 모델을 감싸는 하네스 역할을 합니다. 도구 호출 루프, 답변 검증, 사람에 대한 질의 등이 이에 해당합니다.
이것이 바로 `ModelGraphAgent`의 역할입니다. 모델과 도구를 직접 소유하며, 그래프가 모든 모델 호출과 도구 실행을 결정합니다.

![The same graph model at three scales](/spring-ai/agents/big-and-small.svg)

이 둘은 서로 다른 기술이 아닙니다. 동일한 `Node`, `Graph`, 실행 컨텍스트(execution context) 및 기능(features)을 사용합니다.
워크플로의 한 단계가 서브에이전트가 될 수 있고, 그 서브에이전트 자체가 그래프이며, 그 내부 단계에 도구 호출 루프와 같은 또 다른 그래프인 서브그래프가 포함될 수 있습니다.
한 레벨에서 배운 내용은 다른 레벨에도 동일하게 적용됩니다.
이 문서의 나머지 부분에서는 이러한 개념들을 모두 활용하는 `ModelGraphAgent`를 통해 기반 개념들을 살펴봅니다.

## ModelGraphAgent {#model-graph-agent}

에이전트는 `Agent<I, O>`입니다. 즉, `I`를 받아 `O`를 생성하며, 이는 일반적으로 풍부한 도메인 타입(rich domain types)이어야 합니다.
단순한 문자열이나 채팅 메시지 목록이 아니라 `Trip`이나 `Forecast` 같은 형태입니다.

`ModelGraphAgent`는 모델, 도구 및 지시문(instructions)을 소유하며, 그래프는 이를 필요로 하는 노드를 통해 사용합니다.
`ToolCallLoop`는 도구 호출 루프를 실행하고 모델의 답변을 출력 타입으로 변환하여 종료되는 사전 정의된(ready-made) 그래프입니다:

::: code-group

```java [Java]
Graph<Trip, Forecast> forecast = ToolCallLoop.builder()
    .inputType(Trip.class, trip -> "Forecast the weather in %s for %d days".formatted(trip.city(), trip.days()))
    .outputType(Forecast.class)
    .build();

Agent<Trip, Forecast> forecaster = ModelGraphAgent.builder(forecast, chatModel)
    .instructions("You are a weather forecaster")
    .tools(new WeatherTools())
    .build();
```

```kotlin [Kotlin]
val forecast = toolCallLoop<Trip, Forecast> { "Forecast the weather in ${it.city} for ${it.days} days" }

val forecaster = modelGraphAgent<Trip, Forecast>(chatModel) {
    instructions("You are a weather forecaster")
    tools(WeatherTools())
    start then subgraph("forecast", forecast) then end
}
```

:::

`forecaster`의 호출자는 프롬프트를 볼 필요가 없습니다.
모델과의 대화는 여전히 존재하지만, 실행의 사이드 채널인 `ExecutionContext.getConversation()`에 보관됩니다.
모델과 통신하는 노드는 대화를 읽고 확장하지만, 엣지를 따라 흐르는 데이터는 작성한 고유 타입을 그대로 유지합니다.
그래프의 엣지는 테스트하고 직렬화하며 추론할 수 있는 비즈니스 데이터를 전달하고, 대화 내용은 모델의 작업 메모리 역할을 합니다.

## 그래프의 구조 {#anatomy-of-a-graph}

그래프는 `start`부터 `end`까지 노드들과 이들을 잇는 엣지들로 구성됩니다.
`Node<I, O>`는 `I`를 `O`로 변환하며, `Graph<I, O>` 자체도 `start`로 입력되는 데이터와 `end`로 출력되는 데이터의 타입에 의해 결정됩니다.

![Anatomy of a typed graph](/spring-ai/agents/graph-anatomy.svg)

엣지 역시 타입을 가집니다. 타입이 일치할 때만 한 노드의 출력이 다른 노드의 입력으로 연결됩니다.
`Forecast`는 `Approval`이 아니므로, `forecast`를 `pack`에 바로 연결하면 컴파일되지 않습니다.
두 노드의 타입이 딱 맞지 않을 때는 변환 엣지(transforming edge)가 도중에 값을 변환합니다.

노드는 필요한 컨텍스트를 선언하고, 그래프를 실행하는 에이전트가 이를 제공합니다:

- 일반 노드는 아무것도 필요로 하지 않습니다.
- 실행 데이터를 읽거나 쓰는 노드는 `ExecutionContext`를 요청합니다.
- 모델과 통신하는 노드는 `ModelExecutionContext`를 요청합니다.

모델이 없는 `GraphAgent`는 노드 중 하나가 `ModelExecutionContext`를 필요로 하면 빌드를 거부하므로, 실행 중간이 아니라 에이전트를 빌드할 때 실수를 발견할 수 있습니다.

## 노드 연결하기 {#wiring-nodes}

직선 형태의 흐름이라면 `Graph.sequence(..)`만으로 충분합니다.
여행 어시스턴트의 그래프는 도구 호출 루프를 서브그래프로 실행하고, 일기 예보를 기억하는 노드, 승인 단계, 그리고 준비물 목록 작성 노드를 차례로 실행합니다:

::: code-group

```java [Java]
Graph<Trip, PackingList> graph = Graph.sequence(AgentNodes.subgraph("forecast", forecast))
    .then(remember)
    .then(approve)
    .then(pack)
    .build();
```

```kotlin [Kotlin]
val graph = graph<Trip, PackingList> {
    start then AgentNodes.subgraph("forecast", forecast) then remember then approve then pack then end
}
```

:::

분기나 사이클이 있는 경우에는 `Graph.builder()`를 사용하여 각 엣지를 명시적으로 추가합니다.
일반 엣지는 항상 진행되며, 조건부 엣지는 해당 노드의 출력이 일치할 때만 진행됩니다. 노드의 나가는 엣지(outgoing edges)는 추가된 순서대로 검사됩니다.
이것만으로도 "답변이 거부되면 뒤로 돌아가 다시 초안을 작성하라"와 같은 로직을 표현하기에 충분하며, `ToolCallLoop`도 바로 이러한 방식으로 구축되어 있습니다.

사이클은 반복 예산(iteration budget)으로 제한됩니다. 기본적으로 에이전트는 서브그래프와 서브에이전트를 포함하여 100회의 노드 실행 후 중지되므로, 무한 루프가 발생해도 요금 폭탄 대신 에러로 종료됩니다.
이 예산은 에이전트에 맞게 조정하거나 서브에이전트에 대해 더 낮출 수 있습니다.

## 데이터 전달 {#passing-data}

대부분의 경우 데이터는 한 노드의 출력이 다음 노드의 입력이 되는 방식으로 노드 간에 전달됩니다.
이는 타입이 안전하고 그래프 상에서 명확히 드러나며 테스트하기 쉬우므로 권장되는 방식입니다.

하지만 승인 단계 이후 준비물 목록을 작성할 때 일기 예보가 다시 필요한 것처럼, 해당 값과 관련 없는 몇 개 노드를 건너뛰어 나중에 값이 필요할 때도 있습니다.
이를 위해 모든 컨텍스트는 타입이 지정된 키(typed key)로 인덱싱되는 타입 안전 스토리지(typed storage)를 갖추고 있습니다:

::: code-group

```java [Java]
static final Key<Forecast> FORECAST = Key.of("forecast", Forecast.class);

Node<Forecast, Forecast> remember = AgentNodes.builder("remember")
    .inputType(Forecast.class)
    .outputType(Forecast.class)
    .action((weather, ctx) -> {
        ctx.getStorage().set(FORECAST, weather);
        return weather;
    })
    .build();
```

```kotlin [Kotlin]
val FORECAST = storageKey<Forecast>("forecast")

val remember = AgentNodes.builder("remember")
    .inputType<Forecast>()
    .outputType<Forecast>()
    .action { weather, ctx ->
        ctx.storage.set(FORECAST, weather)
        weather
    }
    .build()
```

:::

스토리지에는 실행 자체가 생성한 데이터가 보관되며, 실행 상태의 일부가 됩니다. 체크포인트와 함께 저장되고 재개(resume) 시 복원되므로, 스토리지의 값은 반드시 JSON으로 직렬화할 수 있어야 합니다.

이에 대응하는 개념이 속성(attributes)입니다. 테넌트, 인증된 호출자, 추적 ID(trace id)처럼 실행에 전달되는 객체를 의미합니다.
속성은 중첩된 컨텍스트에 상속되고 설정 후에는 불변(immutable)이며, 재개 시 다시 설정되므로 직렬화되지 않아 라이브 객체(live objects)를 담을 수 있습니다.
대략적인 원칙으로, 노드가 생성한 것이라면 스토리지에 저장하고, 실행 시 전달된 것이라면 속성으로 처리합니다.

## 모델과의 통신 {#talking-to-the-model}

`ModelGraphAgent`가 그래프에 추가하는 주요 기능은 한 가지입니다. 노드가 `ModelExecutionContext`를 요청할 수 있다는 점입니다. 이를 통해 모델이나 도구 자체를 외부에 직접 노출하지 않고도 모델을 호출하고 도구를 실행할 수 있습니다:

::: code-group

```java [Java]
Node<Approval, PackingList> pack = AgentNodes.builder("pack")
    .inputType(Approval.class)
    .outputType(PackingList.class)
    .actionWithModel((approval, ctx) -> ctx.callStructured(
            new UserMessage("Packing list for " + ctx.getStorage().get(FORECAST)), PackingList.class).value())
    .build();
```

```kotlin [Kotlin]
val pack = AgentNodes.builder("pack")
    .inputType<Approval>()
    .outputType<PackingList>()
    .actionWithModel { _, ctx ->
        ctx.callStructured<PackingList>(UserMessage("Packing list for ${ctx.storage.get(FORECAST)}")).value()
    }
    .build()
```

:::

모델 호출은 에이전트의 지시문을 시스템 메시지로 보낸 후 대화의 스냅샷을 전송합니다.
호출은 대화에 대한 어떤 락(lock)도 없이 발생하며, 모델이 응답하면 요청과 응답이 단일 업데이트로 함께 추가됩니다.
이를 통해 그래프의 여러 브랜치가 동시에 대화를 처리하더라도 대화의 일관성을 유지할 수 있습니다.

동일한 컨텍스트에서 일반 모델 호출을 위한 `call(..)`, 타입이 지정된 응답을 받기 위한 `callStructured(..)`, 모델이 요청한 도구 호출을 실행하기 위한 `executeToolCalls(..)`를 제공합니다.
도구가 런타임 예외로 실패하더라도 실행 자체가 실패하지는 않습니다. 예외 메시지가 호출 결과로 모델에 다시 전달되어 모델이 스스로 복구할 수 있도록 합니다.

`AgentNodes`는 대부분의 그래프에서 자체 로직과 결합하여 사용할 수 있는 사전 구축된 노드를 제공합니다:

- `builder(..)`는 `remember` 및 `pack`과 같이 함수로부터 노드를 생성합니다.
- `callModel(..)`, `callModelStructured(..)`, `executeToolCalls(..)`는 커스텀 루프를 구축하는 구성 요소입니다.
- `subgraph(..)`는 에이전트의 모델, 도구, 대화를 공유하는 그래프를 임베드합니다.
- `interrupt(..)`는 사람이 응답할 때까지 실행을 일시 중지합니다. 자세한 내용은 [내구성과 휴먼 인 더 루프](#durability)를 참고하세요.
- `subAgent(..)` 및 `parallel(..)`은 다른 에이전트와 브랜치를 실행합니다. 자세한 내용은 [세 가지 구성 방식](#composition) 및 [병렬 브랜치](#parallel)를 참고하세요.

## 도구 호출 루프도 하나의 그래프이다 {#tool-call-loop}

앞서 사용된 `ToolCallLoop`는 에이전트 내부의 특별한 메커니즘이 아니며, 세 개의 사전 정의된 노드로 구축된 일반 그래프입니다.

![The tool call loop as a graph](/spring-ai/agents/tool-loop-graph.svg)

`nodeSendInput`은 입력을 사용하여 모델을 호출합니다.
모델이 도구를 요청하면 `nodeExecuteTool`이 이를 실행하고 `nodeSendToolResult`가 그 결과를 다시 보냅니다. 이 과정에서 도구가 더 요청될 수 있으며 계속 반복됩니다.
모델이 도구를 요청하지 않고 응답하면 그래프는 해당 답변을 출력 타입으로 변환한 후 종료됩니다.

이것 역시 그래프이므로 하나의 구성 요소로 활용될 수 있습니다:

- 에이전트의 그래프로 사용하면 전형적인 루프가 됩니다.
- 여행 어시스턴트처럼 서브그래프로 임베드되면 여러 단계 중 하나의 단계가 됩니다.
- 다음 노드는 이전 노드의 전체 출력을 확인할 수 있으므로, 루프 뒤에 배치되는 가드레일(guardrail)은 최종 답변이 실행의 출력이 되기 전에 이를 검사하는 노드가 됩니다.
  모델 스트리밍을 사용할 경우 이벤트 소비자는 미리보기 형태로 이미 델타(delta)를 수신한 상태입니다.

루프가 제공하지 않는 기능이 필요하다면 `call(..)` 및 `executeToolCalls(..)`를 사용하여 노드에 작성하고 동일한 방식으로 구성하면 됩니다.

## 실행 컨텍스트 {#execution-context}

`ExecutionContext`는 에이전트 실행 시도가 시작될 때 생성되고, 해당 시도가 끝날 때 종료됩니다.
실행 식별자(run identification), 대화, 스토리지, 속성, 그리고 이벤트를 발행하고 [기능(features)](#durability)을 실행하는 파이프라인 등 실행이 공유하는 모든 것을 보관합니다.

컨텍스트는 트리 구조를 형성합니다:

![Tree of execution contexts](/spring-ai/agents/context-tree.svg)

- 루트 컨텍스트는 최상위 에이전트에 속합니다.
- 서브그래프는 중첩된 컨텍스트를 갖습니다. 동일한 에이전트의 조각이므로 부모의 대화를 공유하지만 독립된 스토리지를 갖습니다.
- 서브에이전트 역시 중첩된 컨텍스트를 갖지만, 대화는 [전파(propagation)](./subagents.md#subagent-conversation) 방식에 따라 부모의 대화로부터 파생된 자체 대화를 갖습니다.
- 각 병렬 브랜치는 자체 스레드의 중첩된 컨텍스트에서 실행되며, 기본적으로 부모의 대화에서 포크(fork)되거나 격리된 대화를 사용하고 다시 병합되지 않습니다.

각 컨텍스트는 부모 컨텍스트와 루트로부터의 경로(예: `forecast/`, `reviews[security]/`)를 알고 있습니다.
이벤트에 해당 경로가 포함되므로 트리 내 어디에서 이벤트가 발생했는지 언제든 알 수 있습니다.

## 세 가지 구성 방식 {#composition}

그래프는 다른 그래프 및 에이전트와 정확히 세 가지 방식으로 결합(compose)됩니다.

![Three ways to compose](/spring-ai/agents/composition.svg)

- 서브그래프로서의 그래프: `AgentNodes.subgraph(name, graph)`는 `Graph<A, B>`를 다른 그래프의 노드로 임베드합니다.
  동일한 에이전트의 일부이며, 여행 어시스턴트의 도구 호출 루프처럼 해당 에이전트의 모델, 도구, 지시문, 대화를 그대로 사용합니다.
- 서브에이전트로서의 에이전트: `AgentNodes.subAgent(name, agent)`는 `Agent<A, B>`를 노드로 임베드합니다.
  이는 자체 모델, 도구 및 지시문을 갖춘 별개의 에이전트이며, 대화는 전파 설정에 의해 결정됩니다. 자세한 내용은 [GraphAgent](./subagents.md#graph-agent)를 참고하세요.
- 도구로서의 에이전트: `AgentTools.asToolCallback(agent)`는 `Agent<A, B>`를 모델에 노출하며, 모델이 직접 선택한 인수로 해당 에이전트를 호출할지 여부와 시점을 결정합니다. 자세한 내용은 [Agent as a Tool](./subagents.md#subagents-as-tools)을 참고하세요.

::: code-group

```java [Java]
Node<Trip, Forecast> viaSubgraph = AgentNodes.subgraph("forecast", forecast);
Node<Trip, Forecast> viaSubagent = AgentNodes.subAgent("forecast", forecaster);
ToolCallback asTool = AgentTools.asToolCallback(forecaster);
```

```kotlin [Kotlin]
val viaSubgraph: Node<Trip, Forecast> = AgentNodes.subgraph("forecast", forecast)
val viaSubagent: Node<Trip, Forecast> = AgentNodes.subAgent("forecast", forecaster)
val asTool: ToolCallback = AgentTools.asToolCallback(forecaster)
```

:::

## 병렬 브랜치 {#parallel}

그래프는 단일 커서를 가지므로, 병렬 처리는 다른 노드와 마찬가지로 하나의 노드로 표현됩니다.
`AgentNodes.parallel(..)`은 여러 노드를 동시에 실행하고 브랜치들의 실행이 완료되면 반환합니다.
브랜치는 서브그래프나 서브에이전트를 포함한 모든 노드가 될 수 있습니다.

무엇을 완료로 간주할지는 `SelectionPolicy`에 의해 결정됩니다. 모든 브랜치를 기다리거나, 첫 번째 성공 결과를 취하고 나머지를 취소하거나, 타임아웃 내에 쿼럼(정족수)을 요구하거나, 직접 정의한 정책을 사용할 수 있습니다.
결합기(combiner)는 서로 다른 타입의 브랜치 출력이라도 해당 노드의 단일 출력으로 변환할 수 있습니다.

각 브랜치는 중첩된 컨텍스트 내의 독립된 스레드(Java 21 이상에서는 가상 스레드)에서 실행되며, 기본적으로 포크된 대화 또는 격리된 대화를 사용합니다.
내구성(durability) 측면에서 병렬 노드는 원자적(atomic)입니다. 중간에 중단된 실행은 병렬 노드 전체를 다시 실행함으로써 재개됩니다.

## 내구성과 휴먼 인 더 루프 {#durability}

그래프의 비즈니스 로직에 해당하지 않는 모든 것은 훅(hook), 인터셉터(interceptor), 리스너(listener)와 같은 [기능(features)](./foundations.md#features)을 통해 컨텍스트의 파이프라인으로 들어갑니다.
그래프는 이에 대해 알지 못하며, 최상위 에이전트에서 활성화된 기능은 서브에이전트도 함께 관찰합니다.

`CheckpointFeature`는 노드에 인터셉터를 설치합니다. 각 노드가 완료된 후 현재 실행 위치, 대화, 스토리지 상태가 포함된 체크포인트를 저장합니다.
이것이 바로 실행의 내구성을 보장하는 핵심입니다.
프로세스가 크래시되더라도 동일한 실행 식별자로 에이전트를 다시 실행하면, 이미 완료된 노드의 모델 호출이나 도구를 다시 실행하지 않고 마지막으로 완료된 노드 다음부터 실행을 이어갑니다.
이는 서브그래프와 서브에이전트 내부 등 모든 깊이에서 동작하며, 실행이 완료되면 해당 실행의 체크포인트는 삭제됩니다.

![Crash recovery with checkpoints](/spring-ai/agents/crash-recovery.svg)

추가적인 메커니즘 없이 휴먼 인 더 루프(human in the loop)가 가능해지는 이유이기도 합니다.
`AgentNodes.interrupt(..)`는 질문과 함께 실행을 일시 중지합니다.
질문에 대한 답변을 기다리는 동안에는 아무것도 실행되지 않으며, `FileCheckpointStore`와 같은 영구 저장소를 사용하면 애플리케이션 재시작을 거치더라도 몇 분 또는 며칠 동안 대기할 수 있습니다.
답변을 제공하면 중단되었던 위치에서 실행이 재개됩니다.

![Human in the loop](/spring-ai/agents/human-in-the-loop.svg)

승인 단계와 `CheckpointFeature`가 포함된 완전한 여행 어시스턴트 코드입니다:

::: code-group

```java [Java]
static final Key<Forecast> FORECAST = Key.of("forecast", Forecast.class);

Graph<Trip, Forecast> forecast = ToolCallLoop.builder()
    .inputType(Trip.class, trip -> "Forecast the weather in %s for %d days".formatted(trip.city(), trip.days()))
    .outputType(Forecast.class)
    .build();

Node<Forecast, Forecast> remember = AgentNodes.builder("remember")
    .inputType(Forecast.class)
    .outputType(Forecast.class)
    .action((weather, ctx) -> {
        ctx.getStorage().set(FORECAST, weather);
        return weather;
    })
    .build();

Node<Forecast, Approval> approve = AgentNodes.interrupt("approve", Forecast.class, Approval.class,
        weather -> "Go ahead with this forecast: %s?".formatted(weather.summary()));

Node<Approval, PackingList> pack = AgentNodes.builder("pack")
    .inputType(Approval.class)
    .outputType(PackingList.class)
    .actionWithModel((approval, ctx) -> ctx.callStructured(
            new UserMessage("Packing list for " + ctx.getStorage().get(FORECAST)), PackingList.class).value())
    .build();

Graph<Trip, PackingList> graph = Graph.sequence(AgentNodes.subgraph("forecast", forecast))
    .then(remember)
    .then(approve)
    .then(pack)
    .build();

Agent<Trip, PackingList> agent = ModelGraphAgent.builder(graph, chatModel)
    .instructions("You help travelers plan trips")
    .tools(new WeatherTools())
    .enable(new CheckpointFeature(checkpointStore))
    .build();

try {
    agent.result(new Trip("Lisbon", 4));
}
catch (InteractionRequiredException ex) {
    // ex.getPayload()는 질문 내용이며, 사람이 확인하기 편한 시점에 표시됩니다
    PackingList packingList = agent.resumeResult(ex.getRunId(), new Approval(true, "Looks good")).output();
}
```

```kotlin [Kotlin]
val FORECAST = storageKey<Forecast>("forecast")

val agent = modelGraphAgent<Trip, PackingList>(chatModel) {
    instructions("You help travelers plan trips")
    tools(WeatherTools())
    enable(CheckpointFeature(checkpointStore))
    val forecast = subgraph("forecast", toolCallLoop<Trip, Forecast> { "Forecast the weather in ${it.city} for ${it.days} days" })
    val remember = node<Forecast, Forecast>("remember") { weather, ctx ->
        ctx.storage.set(FORECAST, weather)
        weather
    }
    val approve = interrupt<Forecast, Approval>("approve") { weather -> "Go ahead with this forecast: ${weather.summary}?" }
    val pack = node<Approval, PackingList>("pack") { _, ctx ->
        ctx.callStructured<PackingList>(UserMessage("Packing list for ${ctx.storage.get(FORECAST)}")).value()
    }
    start then forecast then remember then approve then pack then end
}

try {
    agent.result(Trip("Lisbon", 4))
}
catch (ex: InteractionRequiredException) {
    // ex.payload는 질문 내용이며, 사람이 확인하기 편한 시점에 표시됩니다
    val packingList = agent.resumeResult(ex.runId, Approval(true, "Looks good")).output()
}
```

:::

실행이 재개될 때 일기 예보를 위해 모델을 다시 호출하지 않습니다. 실행은 마지막 체크포인트부터 계속되어 `approve` 단계를 다시 실행하며, 이번에는 전달받은 답변을 사용합니다.
그래프는 재개 시 마지막으로 완료된 노드의 출력으로부터 다시 엣지를 따라가므로, 엣지의 조건은 반드시 해당 출력에 대한 순수 함수(pure function)여야 합니다.

## 더 알아보기 {#learn-more}

- 이 문서의 바탕이 된 블로그 게시물: [Inside ModelGraphAgent: your agent as a graph](https://spring.io/blog/2026/12/09/spring-ai-modelgraphagent).
- `Agent<I, O>` [설계 문서(design document)](https://github.com/spring-projects-experimental/spring-ai-agent/blob/main/DESIGN.md).
- `HumanInTheLoopTests`, `ParallelTests`, `TripPlannerTests`처럼 스크립트 기반 모델로 오프라인에서 실행되는 [저장소](https://github.com/spring-projects-experimental/spring-ai-agent)의 통합 테스트.