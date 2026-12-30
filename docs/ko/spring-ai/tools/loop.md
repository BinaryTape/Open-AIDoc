---
title: "The Tool Calling Loop"
---

# The Tool Calling Loop {#_title}

## 툴 호출 루프 (The Tool Calling Loop) {#the-tool-calling-loop}

`ChatClient` 요청에서 `.call()` 또는 `.stream()`을 호출하면 요청이 어드바이저 체인(advisor chain)을 통해 전달됩니다.
`DefaultChatClient`에 의해 자동으로 등록되는 `ToolCallingAdvisor`가 툴 실행 라이프사이클을 담당합니다:

![Tool Calling Advisor Flow](/spring-ai/tools/spring-ai-tool-calling-advisor-flow.png)

1. 어드바이저는 등록된 모든 툴 정의를 포함하여 모델에 요청을 보냅니다.
2. 모델은 툴을 호출할지 여부를 결정하고 응답을 반환합니다.
3. 응답에 툴 호출이 포함되어 있으면 어드바이저는 다음과 같이 동작합니다:

   1. 툴 호출을 `ToolCallingManager`에 전달하고, 관리자는 일치하는 `ToolCallback`을 찾아 실행합니다.
   2. 대화 기록에 툴 실행 결과를 추가합니다.
   3. 업데이트된 대화 기록을 모델에 다시 전송합니다.

4. 2~3단계는 모델이 툴 호출이 없는 응답을 생성할 때까지 반복되며, 해당 응답이 호출자에게 최종 반환됩니다.

블로킹 방식(`.call()`)과 스트리밍 방식(`.stream()`) 모두 완벽하게 지원됩니다.

`ToolCallingAdvisor`는 ***재귀적 어드바이저(recursive advisor)***입니다. 즉, 루프의 각 반복(iteration)마다 다운스트림 어드바이저 체인으로 다시 진입합니다.
동일한 메커니즘이 구조화된 출력(structured-output) 검증 재시도 및 기타 루프 기반 어드바이저 패턴을 구동합니다.
기본 패턴에 대한 자세한 내용은 [재귀적 어드바이저 (Recursive Advisors)](../advisors/recursive.md)를 참조하세요.

`DefaultChatClient`는 체인에 ***최대 하나의 `ToolAdvisor`만 존재***하도록 강제합니다.
두 번째 어드바이저를 등록하려고 시도하면 명시적인 오류와 함께 실패합니다.

전체 `ToolCallingAdvisor` 빌더 API, 훅(hook) 메서드 및 구성 옵션은 [ToolCallingAdvisor](./tool-calling-advisor.md)를 참조하세요.

### 스트리밍 툴 호출 인수 {#streaming-tool-call-arguments}

스트리밍 시, 툴 호출 인수 스트리밍을 지원하는 API를 갖춘 챗 모델(Anthropic, OpenAI Chat Completions 및 Responses, Amazon Bedrock Converse, DeepSeek)은 호출자에게도 인수를 스트리밍합니다. 이를 통해 모델이 인수를 작성하는 동안에도 UI에서 모델이 어떤 툴을 호출하고 있고 어떤 인수를 사용하는지 표시할 수 있습니다.
각 인수 델타(delta)는 partial로 표시된 `ToolCallPart`(`StreamingParts` 참조)를 담고 있는 청크로 도착하며, 호출의 ID와 이름, 그리고 새로운 인수 프래그먼트(fragment)만 포함합니다.
호출의 첫 번째 델타에는 이미 인수가 포함되어 있을 수도 있고, 아직 아무것도 없을 수도 있습니다.
이 프래그먼트들을 결합하면 하나의 호출에 대한 전체 인수가 되지만, 단일 프래그먼트 자체는 일반적으로 유효한 JSON이 아닙니다.
완성된 툴 호출은 여전히 약간 다를 수 있습니다. 예를 들어, Bedrock은 인수가 없는 호출을 `{}`로 완성합니다.
일부 OpenAI 호환 서버가 전송하는 방식처럼 ID와 이름이 별도의 델타로 도착하는 호출의 경우, OpenAI Chat Completions나 DeepSeek에서는 델타가 스트리밍되지 않으며 완성된 툴 호출만 도착합니다.

partial `ToolCallPart`는 완성된 툴 호출이 아닙니다. `AssistantMessage.getToolCalls()` 및 `hasToolCalls()`는 이를 건너뛰므로 `ToolCallingManager`가 이를 실행하지 않으며, `MessageAggregator`도 이를 집계하지 않아 메모리 어드바이저가 영속화하지 않습니다.
챗 모델은 동일한 응답 내에서 나중에 완성된 툴 호출을 내보내며, `ToolCallingAdvisor`는 이를 실행하고 이전과 마찬가지로 해당 청크를 스트림에서 제외합니다.

```java
chatClient.prompt("Write a hello world script to hello.py")
    .tools(new FileTools())
    .stream()
    .chatResponse()
    .subscribe(response -> response.getResults().forEach(generation -> {
        for (MessagePart part : generation.getOutput().getParts()) {
            if (part instanceof ToolCallPart toolCallPart && StreamingParts.isPartial(part)) {
                ToolCall delta = toolCallPart.toolCall();
                ui.showToolCallProgress(delta.id(), delta.name(), delta.arguments());
            }
        }
    }));
```

`.stream().content()`는 영향을 받지 않습니다. 인수 델타 청크에는 텍스트가 포함되어 있지 않기 때문입니다.

## 메모리와 툴 루프 {#memory-and-the-tool-loop}

::: info
`MessageChatMemoryAdvisor`와 `ChatMemory` API는 2.1.0부터 지원 중단(deprecated)되었으며 3.0.0에서 제거될 예정입니다. 대신 [세션 메모리 (session memory)](../memory/session/index.md)를 사용하는 것을 권장합니다. 자세한 내용은 [세션 메모리로 마이그레이션](../upgrading/session-memory.md)을 참조하세요.
세션 메모리 어드바이저는 기본적으로 루프 내부에 위치합니다. [ChatClient 연동](../memory/session/chat-client.md)을 참조하세요.
:::

`ToolCallingAdvisor`(기본 순서 `HIGHEST_PRECEDENCE + 300`)를 기준으로 `MessageChatMemoryAdvisor`를 어디에 배치하느냐에 따라 메모리 저장소가 캡처하는 대화 컨텍스트의 양이 결정됩니다.

### 루프 외부 (기본값) {#outside-the-loop}

`MessageChatMemoryAdvisor`의 기본 순서는 `HIGHEST_PRECEDENCE + 200`으로, `ToolCallingAdvisor`보다 우선순위가 높아 루프 ***외부***에 배치됩니다.
이 경우 메모리 어드바이저는 다음과 같이 동작합니다:

- 루프가 시작되기 전에 대화 기록을 한 번 로드합니다.
- 루프가 완료된 후 최종 사용자 메시지와 최종 어시스턴트 메시지만 영속화합니다.
- 툴 호출 요청이나 툴 응답 메시지는 전혀 확인하지 않습니다.

이것이 안전한 기본값이며 모든 `ChatMemoryRepository` 구현체와 호환됩니다.
또한 툴 루프가 각 `ChatModel` 내부에 존재하여 메모리가 툴 메시지를 관찰할 수 없었던 Spring AI 1.x의 동작 방식과도 일치합니다.

```java
var chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory).build())  // 기본적으로 루프 외부에 위치
    .build();
```

### 루프 내부 {#inside-the-loop}

이후 턴(turn)에서 모델이 이미 시도한 작업, 호출된 툴, 툴이 반환한 결과를 추론할 수 있도록 전체 툴 트랜스크립트(transcript)를 제공하려면, 메모리 어드바이저의 순서를 `ToolCallingAdvisor.DEFAULT_ORDER`보다 크게 설정하여 루프 ***내부***에 배치해야 합니다:

```java
var chatMemoryAdvisor = MessageChatMemoryAdvisor.builder(chatMemory)
    .order(BaseAdvisor.HIGHEST_PRECEDENCE + 400)  // ToolCallingAdvisor 내부(뒤)에 위치
    .build();

var chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(chatMemoryAdvisor)
    .build();
```

중복 저장을 방지하기 위해, 메모리 어드바이저가 루프 내부에 위치할 때는 `ToolCallingAdvisor`의 내부 대화 기록 기능을 비활성화해야 합니다.
***자동 등록된 `ToolCallingAdvisor`를 사용할 경우 이 작업은 자동으로 처리됩니다.*** `DefaultChatClient`가 루프 내부의 모든 `MemoryAdvisor`를 감지하여 추가 구성 없이도 내부 대화 기록을 비활성화합니다.
`ToolCallingAdvisor`를 수동으로 생성하는 경우에는 빌더에서 `.disableInternalConversationHistory()`를 직접 호출해야 합니다.

::: info
내부 대화 기록을 비활성화하면 매 라운드마다 체인의 나머지 부분으로 전달되는 내용만 변경됩니다. [툴 호출 제한](./reference.md#tool-call-limits)은 상관없이 현재 턴의 전체 기록을 그대로 참조하므로, 메모리 어드바이저가 루프 내부에 중첩되어 있어도 제한 기능은 계속 정상 작동합니다.
:::

![ToolCallingAdvisor 루프 내부의 ChatMemoryAdvisor](/spring-ai/tools/spring-ai-tool-calling-with-inside-memory.png)

### 백엔드 호환성 {#backend-compatibility}

모든 `ChatMemoryRepository`가 툴 메시지를 영속화할 수 있는 것은 아닙니다.
저장소는 일반적인 사용자 및 어시스턴트 턴과 함께 `ToolResponseMessage` 및 툴 호출 요청 메시지를 직렬화하는 방법을 알고 있어야 하지만, 현재 대부분의 구현체는 후자(사용자 및 어시스턴트 턴)만 모델링합니다.

2.0 기준으로 전체 메시지 세트를 지원하는 기본 제공 저장소는 다음과 같습니다:

- [InMemoryChatMemoryRepository](../integrations/stores/chat-memory-repositories.md#_in_memory_repository)
- [RedisChatMemoryRepository](../integrations/stores/chat-memory-repositories.md#_redischatmemoryrepository)
- [Neo4jChatMemoryRepository](../integrations/stores/chat-memory-repositories.md#_neo4j_chatmemoryrepository)

이들 저장소는 모두 루프 내부에서 안전하게 사용할 수 있습니다.

::: tip
완전한 툴 메시지 지원, 이벤트 로그 및 턴 인식 압축(turn-aware compaction)을 갖춘 JDBC 기반 영속성을 사용하려면 [JDBC 저장소](../integrations/stores/session-jdbc.md)와 함께 [세션 메모리](../memory/session/index.md)를 사용하세요.
:::

## 사용자 제어 툴 실행 {#user-controlled-tool-execution}

자동 등록되는 루프가 대부분의 사용 사례를 다루지만, 각 반복을 직접 제어해야 하는 특수한 시나리오도 있습니다:

- 외부 승인 단계에 툴 실행을 연계하는 경우.
  사람이 개별 툴 호출을 승인하는 시나리오의 경우, [툴 호출 확인 (Tool Call Confirmation)](./confirmation.md)을 사용하면 루프를 유지하면서 일시 중지만 할 수 있습니다.
- 중간 진행 상황을 SSE나 WebSocket 엔드포인트로 전달하는 경우.
- 턴 사이에 조건부 로직을 적용하는 경우.
- 사이드 채널(side-channel) 신호에 따라 루프를 중단하는 경우.

요청 시 `AdvisorParams.toolCallingAdvisorAutoRegister(false)`를 설정하여 호출별로 기능을 끌 수 있습니다. 이 경우 `ChatResponse`에서 툴 호출을 감지하고 `ToolCallingManager`를 통해 직접 실행해야 합니다:

```java
ChatClient chatClient = ...
ToolCallingManager toolCallingManager = ToolCallingManager.builder().build();

ToolCallback[] tools = ToolCallbacks.from(new WeatherTools());
ToolCallingChatOptions chatOptions = ToolCallingChatOptions.builder().toolCallbacks(tools).build();

String question = "What is the weather in Amsterdam and Paris?";

// ToolCallingAdvisor 비활성화 — 툴 루프가 자동으로 실행되지 않음
ChatClientResponse response = chatClient.prompt()
    .user(question)
    .tools(tools)
    .advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))
    .call()
    .chatClientResponse();

Prompt prompt = new Prompt(List.of(new UserMessage(question)), chatOptions);

// 루프를 직접 구동 — 각 반복을 관찰하고 중단할 수 있음
while (response.chatResponse() != null && response.chatResponse().hasToolCalls()) {
    ToolExecutionResult result = toolCallingManager.executeToolCalls(prompt, response.chatResponse());
    prompt = new Prompt(result.conversationHistory(), chatOptions);
    response = chatClient.prompt()
        .messages(result.conversationHistory())
        .tools(tools)
        .advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))
        .call()
        .chatClientResponse();
}
```

동일한 패턴이 스트리밍 API에도 적용되며, 각 반복의 청크 `Flux`를 `ChatClientMessageAggregator`로 집계하면서 구독자에게 전달할 수 있습니다.
전체 스트리밍 변형에 대한 자세한 내용은 [사용자 제어 스트리밍](./tool-calling-advisor.md#user-controlled-streaming)을 참조하세요.

자동 구성된 `ChatClient`의 모든 호출에 대해 전역적으로 자동 등록을 비활성화하려면 다음과 같이 설정합니다:

```properties
spring.ai.chat.client.tool-calling.enabled=false
```

::: info
프레임워크 외부에서 직접 루프를 구동하면 각 라운드의 관찰(observation)과 루프 내부에서 실행될 어드바이저도 우회됩니다.
UI로 중간 진행 상황을 스트리밍하는 것을 포함하여 대부분의 요구 사항에서는, 전체를 직접 구현하는 것보다 루프 ***내부***에 커스텀 어드바이저를 배치하는 것([루프 확장](#extending-the-loop) 참조)이 더 간단하고 조합하기 쉽습니다.
:::

## 루프 확장: 커스텀 `ToolAdvisor` {#extending-the-loop}

툴 루프는 블랙박스가 아닙니다.
`ToolCallingAdvisor`는 명확히 정의된 지점에서 훅 메서드를 노출하며, `DefaultChatClient`의 자동 구성은 커스텀 구현체를 투명하게 수용합니다.
이는 `ToolSearchToolCallingAdvisor`가 점진적 툴 공개(progressive tool disclosure)를 구현하는 데 사용하는 확장 지점과 동일합니다.

`ToolAdvisor`는 마커 인터페이스(marker interface)입니다. 커스텀 툴 호출 어드바이저는 이를 구현해야 `DefaultChatClient`가 인식하고, 단일 어드바이저 제약 조건을 적용하며, 기본 어드바이저 대신 등록할 수 있습니다.

### 훅 메서드 {#hook-methods}

기본 `ToolCallingAdvisor`는 5쌍의 protected 훅 메서드(호출 및 스트림 경로 각각에 대해 하나씩)를 제공합니다:

| 훅 | 실행 시점 |
| --- | --- |
| `doInitializeLoop` / `doInitializeLoopStream` | 첫 번째 반복 시작 전, 한 번 실행 |
| `doBeforeCall` / `doBeforeStream` | 각 반복 시작 전 실행 |
| `doAfterCall` / `doAfterStream` | 각 반복 완료 후 실행 |
| `doFinalizeLoop` / `doFinalizeLoopStream` | 루프가 종료된 후, 한 번 실행 |
| `doGetNextInstructionsForToolCall` / `doGetNextInstructionsForToolCallStream` | 툴이 실행된 후, 다음 반복의 메시지를 구성하기 위해 실행 |

`ToolSearchToolCallingAdvisor`는 `doInitializeLoop`를 사용하여 툴 세트를 인덱싱하고 시스템 메시지를 보강하며, `doBeforeCall`을 사용하여 지금까지 발견된 툴만 주입합니다.
모든 커스텀 서브클래스도 동일한 패턴을 따릅니다.

커스텀 루프의 일반적인 사용 사례:

- ***승인 게이트 (Approval gate)*** — 파괴적인 툴을 실행하기 전에 일시 중지하고 사람의 승인을 대기.
- ***관측 가능성 (Observability)*** — 각 툴 호출에 대한 구조화된 이벤트를 사이드 채널로 발행.
- ***예산 제약 강제 (Budget enforcement)*** — 세션당 토큰 또는 LLM 호출 횟수를 계산하고 제한을 초과하면 중단.
- ***동적 툴 확인 (Custom tool resolution)*** — 시작 시점에는 사용할 수 없는 동적 소스에서 툴을 확인(resolve).

### 자동 구성 연동 {#custom-tool-advisor-autoconfig}

커스텀 `ToolAdvisor` 구현체는 수동으로 `ChatClient`를 연결할 필요 없이 자동 구성 시스템에 플러그인할 수 있습니다.
확장 지점은 `ToolCallingAdvisor.Builder<?>` 빈(bean)입니다.

`ChatClientAutoConfiguration`은 `@ConditionalOnMissingBean`이 지정된 기본 `ToolCallingAdvisor.Builder<?>` 빈을 선언합니다.
이를 대체하려면 `ChatClientAutoConfiguration`보다 ***먼저*** 실행되는 자동 구성에서 기본 `ToolCallingAdvisor.Builder<?>` 타입으로 커스텀 `ToolCallingAdvisor.Builder<?>` 빈을 등록하세요:

```java
@AutoConfiguration(beforeName = "org.springframework.ai.model.chat.client.autoconfigure.ChatClientAutoConfiguration")
@ConditionalOnProperty(prefix = "my.advisor", name = "enabled", havingValue = "true")
public class MyToolAdvisorAutoConfiguration {

    @Bean
    @ConditionalOnMissingBean
    ToolCallingAdvisor.Builder<?> toolCallingAdvisorBuilder(ToolCallingManager toolCallingManager) {
        return MyCustomToolCallingAdvisor.builder()
            .toolCallingManager(toolCallingManager);
    }
}
```

그러면 `ChatClient.Builder`는 커스텀 빌더를 사용하여 어드바이저를 투명하게 자동 등록합니다.
`ToolSearchToolCallingAdvisor`의 자동 구성도 정확히 이 메커니즘을 사용합니다.
빌더는 [서브클래스 예제](./tool-calling-advisor.md#subclass-example)에서와 같이 반드시 `newCopy()`와 `copy()`를 오버라이드해야 합니다.
`ChatClient`는 모든 요청마다 빌더의 `copy()`를 호출하며, 오버라이드하지 않으면 서브클래스 대신 일반 `ToolCallingAdvisor`를 자동으로 등록하게 됩니다.

전체 `ToolCallingAdvisor` 빌더 API 및 훅 시그니처에 대한 자세한 내용은 [ToolCallingAdvisor](./tool-calling-advisor.md)를 참조하세요.

## 루프 중단 및 관찰 {#_stopping_and_observing_the_loop}

루프는 모델이 최종 답변을 생성할 때까지 실행됩니다.
중지 버튼을 누르거나 예산이 소진되었을 때와 같이 루프를 조기에 종료하려면, 루프 내부의 어드바이저가 각 모델 요청 전에 신호를 확인할 수 있습니다.

::: tip 커뮤니티: Spring AI Agent Utils
[Spring AI Agent Utils](../agents/agent-utils.md#_stopping_and_observing_the_loop)는 이 작업을 수행하는 `InterruptAdvisor`와 모든 툴 호출을 관찰하는 `ToolCallListener`를 제공합니다.
:::