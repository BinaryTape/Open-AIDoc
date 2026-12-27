# ChatClient에서의 어드바이저와 메모리

## 어드바이저 {#_advisors}

모든 `ChatClient` 호출은 어드바이저 체인에 의해 실행됩니다.
[Advisors](../advisors/index.md) 문서에서 어드바이저 체인, 어드바이저의 순서 및 공유되는 컨텍스트에 대해 설명합니다.
이 페이지에서는 `ChatClient`에서 어드바이저를 구성하는 방법을 보여줍니다.

사용자 텍스트로 AI 모델을 호출할 때 흔히 사용되는 패턴은 컨텍스트 데이터를 프롬프트에 추가하거나 프롬프트를 보강(augment)하는 것입니다.

이러한 컨텍스트 데이터는 다양한 유형이 될 수 있습니다.
일반적인 유형은 다음과 같습니다.

- ***자체 데이터(Your own data)***: AI 모델이 학습하지 않은 데이터입니다.
  모델이 유사한 데이터를 보았더라도 추가된 컨텍스트 데이터가 응답 생성 시 우선순위를 갖습니다.
- ***대화 이력(Conversational history)***: 채팅 모델의 API는 상태를 저장하지 않습니다(stateless).
  AI 모델에 이름을 알려주더라도 후속 상호작용에서는 이를 기억하지 못합니다.
  응답을 생성할 때 이전 상호작용이 고려되도록 하려면 각 요청마다 대화 이력을 함께 전송해야 합니다.

### ChatClient의 어드바이저 구성 {#_advisor_configuration_in_chatclient}

ChatClient의 플루언트(fluent) API는 어드바이저 구성을 위한 `AdvisorSpec` 인터페이스를 제공합니다.
이 인터페이스는 파라미터를 추가하거나, 여러 파라미터를 한 번에 설정하고, 체인에 하나 이상의 어드바이저를 추가하는 메서드를 제공합니다.

```java
interface AdvisorSpec {
    AdvisorSpec param(String k, Object v);
    AdvisorSpec params(Map<String, Object> p);
    AdvisorSpec advisors(Advisor... advisors);
    AdvisorSpec advisors(List<Advisor> advisors);
}
```

::: warning
체인은 어드바이저를 등록한 순서가 아니라, 각 어드바이저의 `getOrder()` 값에 따라 정렬하여 실행합니다.
순서가 어드바이저의 실행 위치를 결정하는 방식과 기본 내장 어드바이저들의 순서에 대해서는 [Order](../advisors/index.md#_order)를 참조하세요.
:::

다음 예제는 [세션 메모리](../memory/session/index.md)와 검색(retrieval)을 결합합니다.

```java
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(SessionAdvisors.builder(sessionService).build())
    .build();

String answer = chatClient.prompt()
    .advisors(QuestionAnswerAdvisor.builder(vectorStore).build())
    .advisors(SessionAdvisors.session(sessionId))
    .user(userText)
    .call()
    .content();
```

`SessionAdvisors`는 `SessionTurnAdvisor`(순서: `HIGHEST_PRECEDENCE + 200`) 및 `SessionMemoryAdvisor`(순서: `HIGHEST_PRECEDENCE + 1000`)를 빌드하며, `QuestionAnswerAdvisor`의 순서는 `0`입니다.
`SessionTurnAdvisor`가 가장 먼저 실행되어 도구 호출(tool-calling) 루프 외부에서 턴을 한 번 기록합니다.
그런 다음 `SessionMemoryAdvisor`가 프롬프트에 대화 이력을 추가합니다.
그 후 `QuestionAnswerAdvisor`가 실행되어 사용자의 질문에 대해 벡터 스토어를 검색하고 찾아낸 문서를 추가합니다.
어드바이저를 다른 순서로 등록하더라도 동일한 체인이 구성됩니다.

::: info
여기서 `SessionAdvisors.session(sessionId)`를 통한 것처럼, 모든 호출에는 반드시 세션 ID가 포함되어야 합니다.
기본 세션은 존재하지 않습니다.
:::

[Question Answer Advisor 자세히 알아보기](../rag/index.md#_questionansweradvisor)

### 검색 증강 생성(Retrieval Augmented Generation) {#_retrieval_augmented_generation}

[검색 증강 생성(Retrieval Augmented Generation)](../rag/index.md) 가이드를 참조하세요.

### 로깅 {#_logging}

`SimpleLoggerAdvisor`는 `ChatClient`의 `request` 및 `response` 데이터를 로깅하는 어드바이저입니다.
이는 AI 상호작용을 디버깅하고 모니터링하는 데 유용할 수 있습니다.

::: tip
Spring AI는 LLM 및 벡터 스토어 상호작용에 대한 관측 가능성(observability)을 지원합니다.
자세한 내용은 [Observability](../observability/index.md) 가이드를 참조하세요.
:::

로깅을 활성화하려면 ChatClient를 생성할 때 `SimpleLoggerAdvisor`를 어드바이저 체인에 추가하세요.
기본 순서는 `0`으로 도구 호출 루프 내부에 위치하므로 모델에 대한 모든 요청과 모든 응답을 로깅합니다.
체인의 다른 위치에서 로깅하려면 다른 순서를 전달하세요.

```java
ChatResponse response = ChatClient.create(chatModel).prompt()
        .advisors(new SimpleLoggerAdvisor())
        .user("Tell me a joke?")
        .call()
        .chatResponse();
```

로그를 확인하려면 어드바이저 패키지의 로깅 레벨을 `DEBUG`로 설정하세요.

```text
logging.level.org.springframework.ai.chat.client.advisor=DEBUG
```

이를 `application.properties` 또는 `application.yaml` 파일에 추가합니다.

다음 생성자를 사용하여 `ChatClientRequest` 및 `ChatResponse`에서 로깅할 데이터를 커스터마이즈할 수 있습니다.

```java
SimpleLoggerAdvisor(
    Function<ChatClientRequest, String> requestToString,
    Function<ChatResponse, String> responseToString,
    int order
)
```

사용 예시:

```java
SimpleLoggerAdvisor customLogger = new SimpleLoggerAdvisor(
    request -> "Custom request: " + request.prompt().getUserMessage(),
    response -> "Custom response: " + response.getResult(),
    0
);
```

이를 통해 로깅되는 정보를 특정 요구사항에 맞게 조정할 수 있습니다.

::: tip
프로덕션 환경에서는 민감한 정보가 로깅되지 않도록 주의하세요.
:::

### 도구 호출(Tool Calling) {#_tool_calling}

`ChatClient`는 자동 등록이 명시적으로 비활성화되지 않는 한(아래 참조) 항상 어드바이저 체인에 `ToolCallingAdvisor`를 자동으로 등록합니다.
이를 통해 호출 시 정적 도구가 구성되지 않은 경우에도 다른 어드바이저에 의해 런타임에 동적으로 주입된 도구가 올바르게 처리되도록 보장합니다.

```java
String response = ChatClient.builder(chatModel)
    .build()
    .prompt("What day is tomorrow?")
    .tools(new DateTimeTools())   // ToolCallingAdvisor가 자동 등록됨
    .call()
    .content();
```

`ToolCallingAdvisor`는 기본적으로 `Ordered.HIGHEST_PRECEDENCE + 300`으로 등록됩니다.

#### 자동 등록 비활성화 {#_disabling_auto_registration}

##### 전역 설정 (모든 호출 대상) {#_globally_all_calls}

자동 구성된 `ChatClient`에서 이루어지는 모든 호출에 대해 자동 등록을 비활성화하려면 `spring.ai.chat.client.tool-calling.enabled=false`로 설정합니다.

```properties
spring.ai.chat.client.tool-calling.enabled=false
```

이 속성이 설정되면 도구 정의는 AI 모델에 계속 전송되지만, 응답의 도구 호출은 자동으로 실행되지 않습니다.
루프를 직접 제어하려면 [사용자 제어 도구 실행(user-controlled tool execution)](../tools/loop.md#user-controlled-tool-execution)을 사용하세요.

##### 호출 단위 설정 {#_per_call}

`AdvisorParams.toolCallingAdvisorAutoRegister(false)`를 사용하여 단일 호출에 대해 자동 등록을 비활성화할 수 있습니다.

```java
chatClient.prompt("What day is tomorrow?")
    .tools(new DateTimeTools())
    .advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))
    .call()
    .content();
```

또는 고유한 `ToolCallingAdvisor`(또는 `ToolAdvisor`를 구현하는 다른 어드바이저)를 직접 제공할 수도 있습니다. 이 경우 체인에 이미 `ToolAdvisor`가 포함되어 있으므로 자동 등록이 자동으로 억제됩니다.

`.advisors()`를 통해 커스텀 어드바이저를 전달할 수 있습니다.

```java
chatClient.prompt("What day is tomorrow?")
    .tools(new DateTimeTools())
    .advisors(customAdvisor)    // 자동 등록이 억제됨
    .call()
    .content();
```

#### 기본 ToolCallingAdvisor 커스터마이징 {#_customizing_the_default_toolcallingadvisor}

`spring.ai.chat.client.tool-calling.*` 속성은 자동 구성되는 `ToolCallingAdvisor`를 제어합니다.

| 속성 | 기본값 | 설명 |
| --- | --- | --- |
| `spring.ai.chat.client.tool-calling.enabled` | `true` | 모든 호출에 대해 `ToolCallingAdvisor` 자동 등록을 비활성화하려면 `false`로 설정합니다. 도구는 모델에 계속 전송되지만 도구 호출이 자동으로 실행되지는 않습니다. |
| `spring.ai.chat.client.tool-calling.advisor-order` | `Ordered.HIGHEST_PRECEDENCE + 300` | 어드바이저 체인 내에서 자동 등록된 `ToolCallingAdvisor`의 위치입니다. |

##### Spring Boot: 어드바이저 순서 속성 {#_spring_boot_advisor_order_property}

자동 등록된 어드바이저를 조정하는 가장 간단한 방법은 `spring.ai.chat.client.tool-calling.advisor-order` 속성을 사용하는 것입니다.
이 속성은 어드바이저 체인 내에서 `ToolCallingAdvisor`가 삽입되는 위치를 제어합니다.

```properties
spring.ai.chat.client.tool-calling.advisor-order=0
```

이 값은 도구 호출 루프 *내부*에서 실행되어야 하는(즉, 매 반복마다 재실행되어야 하는) 모든 어드바이저의 순서보다 낮아야 하며, 루프 *외부*에서 실행되어야 하는(즉, 사용자 요청당 한 번만 실행되어야 하는) 모든 어드바이저보다는 높아야 합니다.
기본값은 `ToolCallingAdvisor.DEFAULT_ORDER`입니다.

##### Spring Boot: 사용자 제어 도구 실행 {#_spring_boot_user_controlled_tool_execution}

도구 호출 루프의 각 반복을 관찰하려면(예: 중간 청크를 UI로 전달하기 위해) 호출별로 자동 등록된 어드바이저를 비활성화하고 `AdvisorParams.toolCallingAdvisorAutoRegister(false)`를 사용하여 루프를 직접 제어하세요.
전체 예제는 [User-Controlled Tool Execution — With ChatClient](../tools/loop.md#user-controlled-tool-execution)를 참조하세요.

##### Spring Boot: 커스텀 `ToolCallingAdvisor.Builder` 빈 {#_spring_boot_custom_toolcallingadvisor_builder_bean}

더 깊은 커스터마이징을 위해(예: 커스텀 `ToolCallingManager` 제공) `ToolCallingAdvisor.Builder<?>` 빈을 선언할 수 있습니다.
자동 구성 빈에 적용된 Spring Boot의 `@ConditionalOnMissingBean` 덕분에 사용자가 정의한 빈이 우선권을 갖습니다.

```java
@Bean
ToolCallingAdvisor.Builder<?> toolCallingAdvisorBuilder(ToolCallingManager myToolCallingManager) {
    return ToolCallingAdvisor.builder()
        .toolCallingManager(myToolCallingManager)
        .advisorOrder(Ordered.LOWEST_PRECEDENCE);
}
```

그러면 `ChatClient.Builder` 빈이 이 커스텀 빌더로 자동 주입(wired)됩니다.

##### Spring Boot를 사용하지 않는 경우 {#_without_spring_boot}

Spring Boot 자동 구성을 사용하지 않는 경우, 사전 구성된 `ToolCallingAdvisor.Builder`를 `ChatClient.builder()`에 직접 전달하세요.

```java
ToolCallingManager customManager = ToolCallingManager.builder()
    // 커스텀 리졸버, 예외 처리기 등
    .build();

ChatClient chatClient = ChatClient
    .builder(chatModel, observationRegistry, null, null,
            ToolCallingAdvisor.builder().toolCallingManager(customManager))
    .build();

// 도구를 등록하는 모든 프롬프트는 자동 등록된 어드바이저에서 customManager를 사용함
chatClient.prompt("What day is tomorrow?")
    .tools(new DateTimeTools())
    .call()
    .content();
```

#### ToolAdvisor 마커 인터페이스 {#_tooladvisor_marker_interface}

`ToolAdvisor`는 어드바이저 체인이 이미 도구 실행을 처리하고 있음을 `ChatClient`에 알리는 마커 인터페이스(marker interface)입니다.
커스텀 어드바이저에서 이 인터페이스를 구현하면 두 번째 `ToolCallingAdvisor`의 자동 등록을 방지할 수 있습니다.

자세한 내용은 [Extending the Loop: Custom ToolAdvisor](../tools/loop.md#extending-the-loop)를 참조하세요.

## 채팅 메모리(Chat Memory) {#_chat_memory}

::: info
`MessageChatMemoryAdvisor` 및 `ChatMemory` API는 [세션 메모리](../memory/session/index.md)로 대체됨에 따라 2.1.0부터 deprecated되었으며 3.0.0에서 제거될 예정입니다. [Migrating to Session Memory](../upgrading/session-memory.md)를 참조하세요.
:::

`ChatMemory` 인터페이스는 채팅 대화 메모리를 위한 스토리지를 나타냅니다.
대화에 메시지를 추가하고, 대화에서 메시지를 검색하며, 대화 이력을 지우는 메서드를 제공합니다.

현재 내장된 구현체로 `MessageWindowChatMemory`가 있습니다.

`MessageWindowChatMemory`는 지정된 최대 크기(기본값: 메시지 20개)까지 메시지 윈도우를 유지하는 채팅 메모리 구현체입니다.
메시지 수가 이 제한을 초과하면 오래된 메시지는 제거(evict)되지만 시스템 메시지는 보존됩니다.
새로운 시스템 메시지가 추가되면 이전의 모든 시스템 메시지가 메모리에서 제거됩니다.
이를 통해 메모리 사용량을 제한하면서도 대화에 가장 최근의 컨텍스트를 항상 사용할 수 있도록 보장합니다.

`MessageWindowChatMemory`는 채팅 대화 메모리의 스토리지 구현을 제공하는 `ChatMemoryRepository` 추상화를 기반으로 동작합니다.
`InMemoryChatMemoryRepository`, `JdbcChatMemoryRepository`, `CassandraChatMemoryRepository`, `Neo4jChatMemoryRepository`, `MongoChatMemoryRepository`, `RedisChatMemoryRepository` 등 여러 구현체를 사용할 수 있습니다.

::: warning
모든 메모리 어드바이저에는 `MemoryAdvisor.CONVERSATION_ID` 파라미터가 **필수**입니다.
`.advisors(a -> a.param(MemoryAdvisor.CONVERSATION_ID, conversationId))`를 통해 모든 호출에서 제공되어야 합니다.
이를 생략하면 `IllegalArgumentException`이 발생합니다.
기본 대화 ID는 존재하지 않습니다.
:::

자세한 내용과 사용 예제는 [Chat Memory](../memory/chat-memory.md) 문서를 참조하세요.

### MemoryAdvisor 마커 인터페이스 {#_memoryadvisor_marker_interface}

`MemoryAdvisor`는 `BaseChatMemoryAdvisor`가 확장하는 마커 인터페이스입니다.
`DefaultChatClient`는 이 마커를 사용하여 자동 등록 로직에서 다운스트림 메모리 어드바이저를 감지합니다.

`BaseChatMemoryAdvisor`를 상속하지 않지만 이 감지 과정에 참여해야 하는 커스텀 메모리 어드바이저는 `MemoryAdvisor`를 구현해야 합니다.