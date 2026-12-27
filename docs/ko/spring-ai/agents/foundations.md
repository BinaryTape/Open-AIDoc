# Agent&lt;I, O&gt; (Incubating)

::: warning Incubating
`Agent<I, O>` 및 이를 기반으로 구축된 에이전트들은 [spring-projects-experimental/spring-ai-agent](https://github.com/spring-projects-experimental/spring-ai-agent) 리포지토리에서 인큐베이팅 중이며, Spring AI 3.0의 일부로 포함될 예정입니다.
그 전까지는 `org.springframework.experimental.ai` 그룹 ID로 자체 일정에 따라 릴리스됩니다. 자세한 내용은 [Dependencies](./foundations.md#dependencies)를 참조하세요.
해당 API는 아직 변경될 수 있으며, 설계에 대한 피드백은 [issues](https://github.com/spring-projects-experimental/spring-ai-agent/issues)를 통해 언제든 환영합니다.
:::

`Agent<I, O>`는 Java 및 Kotlin을 위한 모든 종류의 에이전트에 대한 타입 세이프(type-safe) 추상화로, Java record, Kotlin data class 또는 `String`과 같은 입력 및 출력 타입을 가집니다.

::: code-group

```java [Java]
AgentRunResult<O> result(I input);                                      // 동기 실행
AgentRun<O> run(I input);                                               // 비동기 실행
<R> AgentRunResult<O> resumeResult(RunIdentification runId, R value);   // 중단된 실행 재개
<R> AgentRun<O> resumeRun(RunIdentification runId, R value);
```

```kotlin [Kotlin]
fun result(input: I): AgentRunResult<O>                                             // 동기 실행
fun run(input: I): AgentRun<O>                                                      // 비동기 실행
fun <R : Any> resumeResult(runId: RunIdentification, value: R): AgentRunResult<O>   // 중단된 실행 재개
fun <R : Any> resumeRun(runId: RunIdentification, value: R): AgentRun<O>
```

:::

모든 에이전트는 `Agent<I, O>`이므로 서로 조합할 수 있습니다. [graph](./subagents.md#graph-agent)는 에이전트를 노드로 실행하고, 모델은 에이전트를 [tools](./subagents.md#subagents-as-tools)로 호출하며, [A2A](./protocols.md#a2a)를 통해 호출되는 원격 에이전트 또한 다른 에이전트와 동일하게 동작합니다.
[`ChatClient`](./chat-client.md)는 여전히 에이전트를 구축하는 안정적인 방법이며, `Agent<I, O>`는 이를 대체하기보다는 함께 연동되어 동작합니다.

다음 에이전트들이 `Agent<I, O>`를 구현합니다:

| 에이전트 | 용도 |
| --- | --- |
| `ModelGraphAgent` | 모델과 도구를 소유하는 그래프 형태의 에이전트를 구축합니다. 자세한 내용은 [ModelGraphAgent](./graph.md#model-graph-agent)를 참조하세요. |
| `GraphAgent` | 자체 모델 없이 그래프를 사용하여 다른 에이전트들을 오케스트레이션합니다. 자세한 내용은 [GraphAgent](./subagents.md#graph-agent)를 참조하세요. |
| `ChatClientAgent` | 도구 및 어드바이저와 함께 `ChatClient`를 `Agent<String, O>`로 노출합니다. 여기서 `O`는 구조화된 출력(structured output) 타입이거나 텍스트의 경우 `String`입니다. |
| `A2ARemoteAgent` | A2A 프로토콜을 통해 원격 에이전트를 호출합니다. 자세한 내용은 [A2A](./protocols.md#a2a)를 참조하세요. |

각 에이전트의 동작은 대화 메모리, 내구성 있는 실행(durable execution) 또는 휴먼 인 더 루프(person in the loop)와 같은 [features](#features)를 통해 확장할 수 있습니다.
개요는 [공식 발표 블로그 게시물](https://spring.io/blog/2026/12/03/spring-ai-agent-announcement)을 참조하고, 각 기능에 대한 세부 사항은 [설계 문서](https://github.com/spring-projects-experimental/spring-ai-agent/blob/main/DESIGN.md)를 참조하세요.

## Dependencies {#dependencies}

프로젝트를 시작하는 가장 간단한 방법은 [start.spring.io](https://start.spring.io/#!jvmVersion=25&amp;dependencies=spring-ai-agent)를 이용하는 것입니다.
그렇지 않은 경우, Spring AI 2.1 프로젝트에 `spring-ai-agent` 의존성을 직접 추가하세요:

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.experimental.ai</groupId>
    <artifactId>spring-ai-agent</artifactId>
    <version>{spring-ai-agent-version}</version>
</dependency>
```

```gradle [Gradle]
dependencies {
    implementation 'org.springframework.experimental.ai:spring-ai-agent:{spring-ai-agent-version}'
}
```

:::

동일한 그룹 ID를 사용하는 다른 모듈들을 통해 추가 기능 및 A2A 지원을 추가할 수 있습니다:

| 모듈 | 내용 |
| --- | --- |
| `spring-ai-agent` | 동기 및 비동기 실행을 위한 에이전트, 그래프, 실행 컨텍스트, 이벤트 및 기능. |
| `spring-ai-agent-checkpoint` | 장애(crash) 또는 중단 후 실행을 재개하기 위한 `CheckpointFeature`. |
| `spring-ai-agent-session` | 대화를 [session](../memory/session/index.md)에 유지하기 위한 `SessionFeature`. |
| `spring-ai-agent-a2a-client` | 원격 A2A 에이전트를 `Agent<I, O>`로 호출하기 위한 `A2ARemoteAgent`. |
| `spring-ai-agent-a2a-server` | `Agent<I, O>`를 A2A 에이전트로 노출하기 위한 `ConvertingAgent` 및 `AgentExecutorAdapter`. |

## 에이전트 실행 {#running-an-agent}

`result(..)`는 호출자의 스레드에서 에이전트를 실행하고, 실행 과정의 메시지와 토큰 사용량을 포함한 출력을 반환합니다.
`run(..)`은 별도의 스레드(Java 21 이상에서는 가상 스레드)에서 동일한 에이전트를 실행하고 `AgentRun`을 반환하며, 모델이 스트리밍하는 텍스트 델타(delta)와 같은 이벤트를 루프 내에서 읽을 수 있습니다:

::: code-group

```java [Java]
try (AgentRun<String> run = agent.run("Weather in Paris?")) {
    Source<AgentEvent> events = run.events();
    while (events.receiveNext()) {
        if (events.next() instanceof ModelFrameEvent event && event.frame() instanceof TextDelta delta) {
            System.out.print(delta.text());
        }
    }
}
```

```kotlin [Kotlin]
agent.run("Weather in Paris?").use { run ->
    val events = run.events()
    while (events.receiveNext()) {
        val frame = (events.next() as? ModelFrameEvent)?.frame()
        if (frame is TextDelta) {
            print(frame.text())
        }
    }
}
```

:::

`Source`는 [stream-source](https://github.com/spring-projects-experimental/stream-source) 라이브러리에서 제공됩니다. 이를 읽을 때 컨슈머 스레드가 블로킹되므로 가상 스레드를 사용하는 것이 권장되며, 컨슈머가 읽기를 중단하면 결과적으로 에이전트도 일시 중지됩니다.
델타는 미리보기(preview) 성격의 데이터로, 인터셉터나 후속 노드가 응답을 처리하기 전에 모델이 생성하는 즉시 발행됩니다.
가드레일(guardrail)이 검증한 콘텐츠는 델타가 아니라 실행의 최종 결과물(output)입니다.

`resumeResult(..)` 및 `resumeRun(..)`은 사람의 입력을 기다리기 위해 일시 중지된 실행을 재개합니다. 자세한 내용은 [Human in the Loop](#human-in-the-loop)를 참조하세요.

## Features {#features}

`Feature`는 그래프를 변경하지 않고도 에이전트 실행에 내구성, 대화 메모리, 감사(auditing) 또는 가드레일과 같은 횡단 관심사(cross-cutting concerns)를 추가합니다.
에이전트의 빌더에서 `enable(..)`을 호출하여 활성화하며, 다음 세 가지 메커니즘을 통해 실행 과정에 관여합니다:

| 메커니즘 | 용도 | 실행 방식 |
| --- | --- | --- |
| Hooks | 실행 또는 에이전트의 경계 시점(시작, 완료, 실패 및 중단)에 관여합니다. | 동기식으로 실행되며, 실행 컨텍스트를 변경할 수 있습니다. |
| Interceptors | 모델 호출, 도구 호출, 노드 및 대화 업데이트를 감싸서 인수나 결과를 변경하거나, 재시도 또는 건너뛰기를 수행합니다. | 동기식으로 실행됩니다. |
| Listeners | 로깅, 트레이싱, 메트릭 수집 또는 사용자 인터페이스를 위해 타입이 지정된 실행 이벤트를 관찰합니다. | 비동기식으로 실행되며, 실행 흐름을 방해할 수 없습니다. |

최상위 에이전트에 적용된 기능은 해당 에이전트의 [subagents](./subagents.md)에도 적용됩니다.
빌더의 `hook(..)`, `interceptor(..)`, `listener(..)` 메서드를 통해 단일 훅, 인터셉터 또는 리스너를 등록할 수 있습니다:

::: code-group

```java [Java]
Agent<String, List<Option>> agent = GraphAgent.builder(graph)
    .enable(new SessionFeature(sessionService))
    .enable(new CheckpointFeature(checkpointStore))
    .interceptor(piiRedaction)
    .listener(auditTrail)
    .build();
```

```kotlin [Kotlin]
val agent = GraphAgent.builder(graph)
    .enable(SessionFeature(sessionService))
    .enable(CheckpointFeature(checkpointStore))
    .interceptor(piiRedaction)
    .listener(auditTrail)
    .build()
```

:::

### 기본 제공 기능 {#built-in-features}

다음 두 가지 기본 기능이 제공됩니다:

- `spring-ai-agent-session` 모듈의 `SessionFeature`는 실행의 세션 ID를 키로 사용하여 대화를 [session](../memory/session/index.md)에 유지하며, 설정된 경우 대화를 [압축](../memory/session/compaction.md)합니다.
- `spring-ai-agent-checkpoint` 모듈의 `CheckpointFeature`는 임의의 깊이에서 각 노드가 끝난 후, 그리고 `ChatClientAgent`의 각 도구 라운드가 끝난 후 체크포인트를 `InMemoryCheckpointStore` 또는 `FileCheckpointStore`에 저장합니다.
  장애 발생 후 동일한 `RunIdentification`으로 에이전트를 다시 실행하면, 이미 완료된 단계의 모델이나 도구를 다시 호출하지 않고 마지막으로 완료된 단계 이후부터 실행을 재개합니다.

### Human in the Loop {#human-in-the-loop}

`AgentNodes.interrupt(..)`는 동작을 실행하기 전에 사람의 승인을 받는 등, 사용자에게 질문을 던지면서 실행을 일시 중지합니다.
이때 `result(..)`는 질문 내용을 페이로드로 갖는 `InteractionRequiredException`을 발생시키며, `resumeResult(..)`를 통해 답변과 함께 실행을 재개할 수 있습니다.
에이전트가 대기하는 동안에는 리소스가 실행되지 않으며, `FileCheckpointStore`와 같은 영구 저장소를 사용할 경우 애플리케이션을 재시작한 후에도 실행을 재개할 수 있습니다:

::: code-group

```java [Java]
record Approval(boolean approved, String comment) {}

Node<String, AssistantMessage> draft = AgentNodes.callModel("draft");
Node<String, Approval> approve = AgentNodes.interrupt("approve", String.class, Approval.class,
        text -> "Publish '%s'?".formatted(text));

Graph<String, Approval> graph = Graph.sequence()
    .inputType(String.class)
    .transform(topic -> "Write a short poem about " + topic)
    .then(draft)
    .transform(AssistantMessage::getText)
    .then(approve)
    .build();

Agent<String, Approval> agent = ModelGraphAgent.builder(graph, chatModel)
    .enable(new CheckpointFeature(new FileCheckpointStore(checkpointDirectory)))
    .build();

try {
    agent.result("spring");
}
catch (InteractionRequiredException ex) {
    Object question = ex.getPayload();    // "Publish '...'?"
    Approval approval = agent.resumeResult(ex.getRunId(), new Approval(true, "Lovely")).output();
}
```

```kotlin [Kotlin]
data class Approval(val approved: Boolean, val comment: String)

val agent = modelGraphAgent<String, Approval>(chatModel) {
    enable(CheckpointFeature(FileCheckpointStore(checkpointDirectory)))
    val draft = callModel("draft")
    val approve = interrupt<String, Approval>("approve") { text -> "Publish '$text'?" }
    transformingEdge(start, draft) { topic -> "Write a short poem about $topic" }
    transformingEdge(draft, approve) { it.text.orEmpty() }
    approve then end
}

try {
    agent.result("spring")
}
catch (ex: InteractionRequiredException) {
    val question = ex.payload    // "Publish '...'?"
    val approval = agent.resumeResult(ex.runId, Approval(true, "Lovely")).output()
}
```

:::

실행은 마지막 체크포인트에서 재개되므로 시를 다시 작성하지 않습니다.
도구 또한 `InteractionRequiredException`을 발생시켜 실행을 일시 중지할 수 있습니다.
`ChatClient`를 사용하는 경우, 사람이 도구 호출을 승인할 수 있도록 [도구 호출 확인](../tools/confirmation.md) 메커니즘을 통해 루프를 일시 중지합니다.