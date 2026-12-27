# 도구 호출 확인 (Tool Call Confirmation)

모델이 요청했다고 해서 무조건 실행되어서는 안 되는 도구들이 있습니다.
항공편 예약, 파일 삭제, 이메일 전송과 같은 작업은 사람이 먼저 승인하기를 원할 수 있는 작업입니다.
Spring AI를 사용하면 이러한 도구를 확인이 필요한 도구로 표시할 수 있습니다.
모델이 이러한 도구를 호출하면 도구 호출 루프가 *일시 중지(pause)*됩니다. 해당 응답에 포함된 어떤 도구 호출도 실행되지 않으며, 결정 대기 중인 호출들과 함께 응답이 애플리케이션으로 반환됩니다.
애플리케이션은 이를 사용자에게 보여주고, 사용자의 결정에 따라 응답의 도구 호출들을 실행한 후 그 결과를 가지고 대화를 이어갑니다.

루프는 대기하는 동안 아무것도 보관하지 않습니다.
일시 중지는 일반적인 응답이며, 재개는 일반적인 요청입니다.
이를 통해 프레임워크 측면에서 기능이 상태 비저장(stateless)으로 유지되며, 애플리케이션이 대화 상태를 유지하는 한 재시작 후에도 문제없이 동작합니다.

::: info
도구 호출 확인 기능은 Spring AI 2.1.0부터 사용할 수 있습니다.
:::

## 동작 원리 {#how-it-works}

확인 검사는 도구 호출을 실행하는 컴포넌트인 `ToolCallingManager` 내에서 수행됩니다.
`ToolCallingAdvisor` 루프, 커스텀 루프, [사용자 제어 실행](./loop.md#user-controlled-tool-execution)을 포함하여 이 매니저를 호출하는 모든 호출자가 이 기능을 사용할 수 있습니다.

1. 모델이 하나 이상의 도구 호출이 포함된 응답을 반환합니다.
2. 응답의 호출이 실행되기 전에, 매니저는 `ToolCallConfirmationPolicy`에 어떤 호출이 확인을 필요로 하는지 확인합니다.
3. 확인이 필요한 호출이 하나라도 있으면 매니저는 `ToolCallConfirmationRequiredException`을 발생시키며, 해당 응답의 어떤 도구 호출도 실행되지 않습니다.
4. `ToolCallingAdvisor`가 이 예외를 잡아서 호출자에게 응답을 반환하며, 응답 메타데이터에 결정 대기 중인 호출의 키 목록을 포함합니다.
   키는 일반적으로 도구 호출의 ID입니다.
5. 애플리케이션은 응답의 각 도구 호출에 대해 하나의 `ToolCallDecision`을 수집합니다. 즉, 허용하거나 메시지와 함께 거부합니다.
6. 애플리케이션은 `ToolCallingManager.executeToolCalls(prompt, reply, decisions)`를 통해 수집된 결정을 바탕으로 응답의 호출들을 실행합니다.
   허용된 호출은 실행되고, 거부된 호출은 실행되는 대신 결정 메시지를 모델에 응답으로 전달합니다.
7. 애플리케이션은 도구 실행 결과를 다음 요청으로 모델에 전송하고 대화가 계속 이어집니다.

## 확인이 필요한 도구 표시하기 {#marking-tools}

기본 정책에서는 메타데이터에 지정되어 있을 때 도구 확인이 필요하다고 판단합니다.
`@Tool` 메서드의 경우 `requiresConfirmation`을 설정합니다:

```java
class BookingTools {

    @Tool(description = "Book a flight", requiresConfirmation = true)
    String bookFlight(String flightNumber) {
        return bookingService.book(flightNumber);
    }

    @Tool(description = "Get the status of a flight")
    String flightStatus(String flightNumber) {
        return bookingService.status(flightNumber);
    }

}
```

프로그래밍 방식으로 등록하는 도구의 경우 `ToolMetadata`에 설정합니다:

```java
ToolCallback bookFlight = FunctionToolCallback.builder("bookFlight", bookingService::book)
    .description("Book a flight")
    .inputType(BookingRequest.class)
    .toolMetadata(ToolMetadata.builder().requiresConfirmation(true).build())
    .build();
```

`flightStatus` 호출은 평소처럼 실행됩니다.
`flightStatus`와 `bookFlight`를 모두 요청하는 응답은 전체가 일시 중지되므로, 어떤 호출도 실행되기 전에 사용자가 응답에 대해 결정을 내릴 수 있습니다.

## 확인 정책 {#confirmation-policy}

`ToolCallConfirmationPolicy`는 어떤 호출에 확인이 필요한지 결정합니다.
이 정책은 호출될 이름 및 인수와 함께 해당 도구 호출을 확인하고, 해당 호출이 실행될 도구의 메타데이터도 함께 확인합니다.

| 정책 | 확인이 필요한 호출 |
| --- | --- |
| `ToolCallConfirmationPolicy.fromToolMetadata()` | `requiresConfirmation`으로 표시된 도구의 호출. 기본값입니다. |
| `ToolCallConfirmationPolicy.forTools("bookFlight", "cancelBooking")` | 메타데이터와 관계없이 지정된 이름의 도구 호출. MCP 도구처럼 직접 소유하지 않은 도구에 유용합니다. |
| `ToolCallConfirmationPolicy.none()` | 확인이 필요한 호출 없음. |
| `policy.or(other)` | 두 정책 중 하나라도 지정한 호출. |

정책은 함수형 인터페이스이므로 전달된 인수를 직접 검사할 수도 있습니다:

```java
ToolCallConfirmationPolicy expensiveTransfers = (toolCall, toolMetadata) ->
        toolCall.name().equals("transferMoney") && amountOf(toolCall.arguments()) > 1_000;
```

`ToolCallingManager`에 정책을 설정하고, 해당 매니저를 도구 호출 어드바이저에 전달합니다:

```java
ToolCallingManager toolCallingManager = ToolCallingManager.builder()
    .toolCallConfirmationPolicy(ToolCallConfirmationPolicy.fromToolMetadata()
        .or(ToolCallConfirmationPolicy.forTools("deleteFile")))
    .build();

ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(ToolCallingAdvisor.builder().toolCallingManager(toolCallingManager).build())
    .defaultTools(new BookingTools())
    .build();
```

작업을 재개할 때 결정을 실행하려면 동일한 매니저를 사용해야 합니다.

### Spring Boot {#spring-boot}

자동 구성된 `ToolCallingManager`는 기본적으로 `requiresConfirmation` 플래그를 준수합니다.
`ChatClient` 및 Tool Search Tool 자동 구성은 이 매니저를 사용하며, 애플리케이션에서도 재개 시 이를 주입받아 사용할 수 있습니다.

MCP 도구처럼 애너테이션을 추가할 수 없는 도구 등 추가 도구를 지정하려면 프로퍼티를 사용합니다:

```properties
spring.ai.tools.confirmation.tools=deleteFile,transferMoney
```

일치하는 도구가 없으면 아무런 효과가 없으므로 접두사를 포함하여 모델이 인식하는 이름을 그대로 사용해야 합니다.

호출 자체를 검사하는 규칙을 적용하려면 `ToolCallConfirmationPolicy` 빈을 선언합니다:

```java
@Bean
ToolCallConfirmationPolicy largeTransfers() {
    return (toolCall, toolMetadata) -> toolCall.name().equals("transferMoney")
            && amountOf(toolCall.arguments()) > 1_000;
}
```

자동 구성은 플래그, 프로퍼티 및 모든 정책 빈을 `or` 조건으로 결합합니다. 즉, 이 중 하나라도 확인이 필요하다고 지정하면 확인 대상이 됩니다.
따라서 프로퍼티나 빈은 확인이 필요한 호출을 추가할 수만 있으며, 제거할 수는 없습니다.
`requiresConfirmation` 플래그 준수를 중단하는 유일한 방법은 이를 명시적으로 비활성화하는 것이며, 이 경우 시작 시 경고 로그가 출력됩니다:

```properties
spring.ai.tools.confirmation.enabled=false
```

이 설정은 테스트나 배치 작업과 같이 사람이 확인할 수 없는 환경에서만 사용해야 합니다.
프로퍼티에 명시된 도구 목록과 정책 빈은 여전히 적용됩니다.

<table>
<tbody>
<tr>
<td>

속성

</td>
<td>

설명

</td>
<td>

기본값

</td>
</tr>
<tr>
<td>

`spring.ai.tools.confirmation.enabled`

</td>
<td>

`requiresConfirmation`으로 표시된 도구의 호출에 사람의 확인이 필요한지 여부.

</td>
<td>

`true`

</td>
</tr>
<tr>
<td>

`spring.ai.tools.confirmation.tools`

</td>
<td>

메타데이터와 상관없이 호출 시 확인이 필요한 도구 이름 목록.

</td>
<td>

—

</td>
</tr>
</tbody>
</table>

정책을 완전히 제어하려면 자동 구성된 빈을 대체하는 자체 `ToolCallingManager` 빈을 선언하세요.

## 일시 중지된 응답 식별하기 {#pausing}

일시 중지된 응답은 어시스턴트 메시지가 도구 호출을 담고 있는 일반 `ChatResponse`입니다.
`ToolCallDecisions.awaitingDecision(response)`는 결정 대기 중인 호출의 키 목록을 반환하며, 그 외의 다른 응답에 대해서는 빈 리스트를 반환합니다.
키는 일반적으로 도구 호출의 ID입니다. 자세한 내용은 [도구 호출 키](#tool-call-keys)를 참조하세요.

```java
ChatResponse reply = chatClient.prompt()
    .user("Book flight VX205 for tomorrow")
    .call()
    .chatResponse();

List<String> awaiting = ToolCallDecisions.awaitingDecision(reply);
if (!awaiting.isEmpty()) {
    List<AssistantMessage.ToolCall> toolCalls = reply.getResult().getOutput().getToolCalls();
    // 사용자에게 도구 이름과 인수를 포함하여 호출 목록을 보여줍니다
}
```

::: warning
응답은 `chatResponse()` 또는 `chatClientResponse()`를 통해 확인해야 합니다.
`content()`는 일시 중지된 응답의 텍스트를 반환하는데, 이 텍스트는 비어 있는 경우가 많으며 루프가 일시 중지되었다는 표시를 전혀 제공하지 않습니다.
스트리밍 방식의 `content()`는 단순히 종료됩니다.
:::

키는 확인이 필요한 호출을 식별합니다.
그렇더라도 결정은 응답에 포함된 *모든* 호출을 다루어야 합니다. 자세한 내용은 [결정](#decisions)을 참조하세요.

스트리밍 사용 시, 응답 텍스트는 평소처럼 스트리밍되며 마지막 청크에 도구 호출과 대기 중인 키가 전달됩니다.
집계된(aggregated) 응답에는 키가 포함되지 않으므로 마지막 청크를 확인해야 합니다:

```java
List<ChatResponse> chunks = chatClient.prompt()
    .user("Book flight VX205 for tomorrow")
    .stream()
    .chatResponse()
    .collectList()
    .block();

ChatResponse last = chunks.get(chunks.size() - 1);
List<String> awaiting = ToolCallDecisions.awaitingDecision(last);
```

마지막 청크는 응답의 종료 이유(finish reason)를 유지하므로 루프 외부의 어드바이저는 평소와 같이 턴(turn)의 끝을 확인할 수 있습니다.

### 도구 호출 키 {#tool-call-keys}

결정(Decisions)은 키를 통해 응답의 호출을 지정합니다.
호출의 키는 해당 호출의 ID입니다.
일부 모델 제공자는 ID 없이 도구 호출을 반환하기도 하며, 하나의 응답에서 두 호출에 동일한 ID를 부여할 수도 있습니다.
이러한 호출은 ID 대신 응답 내의 위치로 이름이 지정됩니다. 즉, 첫 번째 호출은 `#0`, 두 번째 호출은 `#1`과 같은 방식으로 지정됩니다.

`ToolCallDecisions.toolCallKeys(message)`는 `message.getToolCalls()` 순서대로 응답 호출의 키를 반환하므로, 각 호출을 키와 함께 표시할 수 있습니다:

```java
AssistantMessage message = reply.getResult().getOutput();
List<String> keys = ToolCallDecisions.toolCallKeys(message);
for (int i = 0; i < keys.size(); i++) {
    AssistantMessage.ToolCall toolCall = message.getToolCalls().get(i);
    // keys.get(i)에 대한 toolCall.name() 및 toolCall.arguments() 표시
}
```

응답 자체는 변경되지 않습니다. 일시 중지된 응답과 도구 결과는 모델이 제공한 ID를 그대로 유지합니다.
위치 기반 키는 응답 내 도구 호출의 순서에 의존하므로, 호출이 원래 순서대로 유지된 저장 당시의 응답으로 재개해야 합니다.

## 결정(Decisions) {#decisions}

`ToolCallDecisions`는 일시 중지된 응답의 도구 호출당 하나의 `ToolCallDecision`을 가집니다:

```java
ToolCallDecisions decisions = ToolCallDecisions.of(
        ToolCallDecision.allow("call_1"),
        ToolCallDecision.deny("call_2"),
        ToolCallDecision.deny("call_3", "The user wants an aisle seat, ask again."));
```

- `allow(key)`: 해당 호출의 실행을 허용합니다.
- `deny(key)`: 호출 결과로 `ToolCallDecision.DEFAULT_DENY_MESSAGE`를 모델에 반환합니다.
- `deny(key, message)`: 모델이 상황에 대응할 수 있도록(예: 사용자에게 질문하기) 지정한 메시지를 모델에 반환합니다.

매니저는 실행 전에 세 가지 규칙을 검증하며, 이를 위반할 경우 `IllegalArgumentException`을 발생시킵니다:

- **응답의 모든 호출에 대해 결정이 있어야 합니다.** 정책에서 플래그를 지정하지 않은 호출도 포함됩니다.
  재개 시에는 정책을 다시 조회하지 않으므로, 중간에 도구나 정책이 변경되어 의도치 않은 호출이 통과되는 것을 방지합니다.
- **결정은 응답 내의 호출을 가리켜야 합니다.**
- **허용된 호출은 프롬프트에 포함된 도구로만 실행됩니다.**
  재개 과정에서 이름으로 도구를 찾는 폴백(fallback) 메커니즘은 동작하지 않습니다.

## 대화 재개하기 {#resuming}

도구가 포함되어 있고 모델이 응답했던 프롬프트와 일시 중지된 응답을 함께 전달하여 매니저를 통해 결정을 실행합니다.
결과의 대화 기록은 일시 중지된 응답과 모델이 요청한 순서대로 각 호출의 결과를 담은 `ToolResponseMessage`로 끝납니다.

대화를 계속 이어가는 방법은 대화를 누가 보관하느냐에 따라 달라집니다.

### 애플리케이션에서 대화를 유지하는 경우 {#resuming-application-conversation}

대화 내용을 프롬프트로 전달하고 전체 히스토리를 다시 전송합니다:

```java
ToolCallingChatOptions options = ToolCallingChatOptions.builder()
    .toolCallbacks(ToolCallbacks.from(new BookingTools()))
    .build();

// 모델이 일시 중지된 응답을 반환했던 대화 내용
Prompt prompt = new Prompt(conversation, options);

ToolExecutionResult result = toolCallingManager.executeToolCalls(prompt, reply, decisions);

String answer = chatClient.prompt()
    .messages(result.conversationHistory())
    .call()
    .content();
```

프롬프트는 일시 중지된 응답 자체로 끝날 수 있으며, 이 경우 히스토리에는 한 번만 포함됩니다.

### Chat Memory Advisor에서 대화를 유지하는 경우 {#resuming-chat-memory}

::: info
`MessageChatMemoryAdvisor`와 `ChatMemory` API는 2.1.0부터 지원 중단(deprecated)되었으며, 3.0.0에서 제거될 예정입니다. 대신 [세션 메모리(session memory)](../memory/session/index.md)를 사용하세요. 자세한 내용은 [세션 메모리로 마이그레이션](../upgrading/session-memory.md)을 참조하세요.
:::

메모리에는 이미 사용자 메시지와 일시 중지된 응답이 포함되어 있습니다.
따라서 히스토리의 마지막 메시지인 도구 결과만 전송하면 됩니다:

```java
ToolExecutionResult result = toolCallingManager.executeToolCalls(
        new Prompt(List.of(), options), reply, decisions);

List<Message> history = result.conversationHistory();

String answer = chatClient.prompt()
    .messages(history.get(history.size() - 1))
    .advisors(a -> a.param(MemoryAdvisor.CONVERSATION_ID, conversationId))
    .call()
    .content();
```

이 방식은 메모리 어드바이저가 [루프 외부](./loop.md#outside-the-loop)(기본값)에 있든 [루프 내부](./loop.md#inside-the-loop)에 있든 동일하게 작동합니다.
두 경우 모두 메모리에는 모델 제공자가 기대하는 순서인 사용자 메시지, 도구 호출이 포함된 응답, 도구 결과, 최종 답변 순으로 저장됩니다.

### 여러 라운드로 구성된 턴(Turn) {#multi-round-turns}

하나의 턴에서 일시 중지되기 전에 도구를 먼저 실행할 수 있습니다.
예를 들어 모델이 제한되지 않은 도구로 항공편을 조회한 후, 확인이 필요한 도구로 예약을 요청하는 경우입니다.
일시 중지된 응답에는 일시 중지된 해당 응답만 포함되며 이전 라운드의 내용은 포함되지 않습니다. 이전 라운드의 도구 호출과 도구 결과는 루프 내부에 남아 있습니다.

이러한 라운드들이 최종적으로 어디에 저장되는지는 메모리 어드바이저의 위치에 따라 달라집니다:

- **루프 외부**(기본값)의 경우 메모리는 이전 라운드를 전혀 알지 못합니다.
  재개된 요청이 이전 결과 없이 모델에 전달되므로 모델은 일시 중지된 호출의 기반이 되었던 정보를 잃어버릴 수 있습니다.
  대화를 직접 관리하는 애플리케이션도 일시 중지된 응답만 수신하므로 동일한 누락이 발생합니다.
- **루프 내부**의 경우 메모리는 각 라운드가 발생할 때마다 저장합니다.
  재개된 요청은 이전 도구 호출 및 결과를 포함한 전체 턴을 담게 됩니다.

애플리케이션의 턴에서 확인 대상 도구 이전에 다른 도구를 실행할 가능성이 있다면 메모리 어드바이저를 루프 내부에 배치하세요:

```java
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory)
        .order(ToolCallingAdvisor.DEFAULT_ORDER + 100)
        .build())
    .defaultTools(new BookingTools())
    .build();
```

이렇게 하면 자동 등록된 `ToolCallingAdvisor`는 각 라운드의 시스템 메시지와 최신 메시지만 전달하고 대화 기록 관리는 메모리에 위임합니다.
`ToolCallingAdvisor`를 직접 등록하는 경우 빌더에서 `disableInternalConversationHistory()`를 호출하세요.
재개는 [Chat Memory Advisor에서 대화를 유지하는 경우](#resuming-chat-memory)에 설명된 대로 수행합니다.
루프 내부에서는 메모리에 도구 호출과 도구 결과가 저장되므로 `ChatMemoryRepository`가 이를 지원하는지 확인해야 합니다.
자세한 내용은 [도구 호출: 루프 내부](./loop.md#inside-the-loop)를 참조하세요.

### Return Direct {#return-direct}

응답의 모든 호출이 허용되고 호출된 모든 도구의 `returnDirect = true`인 경우 `result.returnDirect()`는 `true`가 됩니다.
이 경우 도구 결과 자체가 최종 답변이 되며, 모델이 결과를 다시 확인할 필요가 없습니다.
`ToolExecutionResult.buildGenerations(result)`를 사용하여 호출자를 위한 생성 결과(generations)로 변환할 수 있습니다.
거부된 호출이 있는 경우에는 항상 결과를 모델에 다시 전송합니다.

### 도구 호출 제한 {#limits}

[도구 호출 제한](./reference.md#tool-call-limits)은 허용된 호출에 적용됩니다.
재개 시 매니저는 프롬프트에서 발견된 현재 턴의 호출 수를 계산하므로, 해당 턴의 이전 라운드가 포함되지 않은 프롬프트는 호출 수가 더 적게 계산됩니다.
기본 설정인 `onLimitExceeded(THROW)`에서 제한을 초과하면 이를 응답으로 변환할 루프가 없기 때문에 매니저가 애플리케이션으로 `ToolCallLimitExceededException`을 발생시킵니다.
`RETURN_ERROR_RESPONSE`를 사용하면 제한 위반이 도구 결과로 대신 전달됩니다.

## 보안 고려 사항 {#security}

매니저는 제공된 응답의 도구 호출을 해당 인수와 함께 그대로 실행합니다.
**일시 중지된 응답은 반드시 최종 사용자가 수정할 수 없는 저장소(자체 대화 저장소, 채팅 메모리 또는 세션 로그)에서 읽어와야 합니다.**
절대로 클라이언트 요청에서 직접 가져와서는 안 됩니다.
응답을 수정할 수 있는 클라이언트는 임의의 인수로 임의의 도구를 실행하고, 그 호출을 스스로 승인할 수 있기 때문입니다.

프레임워크는 다음 작업을 수행하지 않습니다:

- **승인자 인증.**
  결정을 내리는 사용자가 해당 호출을 승인할 권한이 있는지 확인하는 것은 애플리케이션의 역할입니다.
- **재실행(Replay) 방지.**
  동일한 결정을 두 번 실행하면 도구가 두 번 실행됩니다.
  재개 작업을 멱등성(idempotent)을 갖도록 구현하거나 일시 중지가 해결되었음을 기록해야 합니다.
- **거부 메시지 정제(Sanitization).**
  거부 메시지는 도구 결과로서 모델에 전달됩니다.
  결정을 제공하는 주체로부터 들어오는 모델 입력으로 간주하고 처리해야 합니다.

## 방치된 일시 중지(Abandoned Pauses) {#abandoned-pauses}

사용자가 결정을 내리지 않으면 채팅 메모리에는 도구 호출만 있고 도구 결과는 없는 응답이 남게 됩니다.
대부분의 모델 제공자는 다음 요청 시 이러한 대화 형태를 거부합니다.
보류 중인 일시 중지가 있는 대화에서 새로운 입력을 수락하기 전에, "사용자가 다른 작업을 진행했습니다."와 같은 메시지와 함께 모든 호출을 거부하는 방식으로 일시 중지 상태를 해결해야 합니다.

[세션 메모리](../memory/session/chat-client.md#session-chat-client-integrity)를 사용하는 경우, `SessionTurnAdvisor`는 다음 턴이 시작될 때 보류 중인 일시 중지 호출에 대해 중립적인 메시지("이 도구 호출에 대해 기록된 결과가 없습니다.")로 응답하므로, 사용자가 직접 일시 중지를 해결하지 않아도 대화가 유효한 상태로 유지됩니다.
사용자가 거절했음을 모델에 알리고자 할 때는 직접 호출을 거부하세요.
새로운 입력이 수락된 후에는 해당 일시 중지를 다시 재개해서는 안 됩니다.

::: tip 커뮤니티: Spring AI Session Extensions
[세션 메모리](../memory/session/index.md)를 사용할 때 커뮤니티에서 유지 관리하는 프로젝트인 [Spring AI Session Extensions](https://spring-ai-community.github.io/spring-ai-session-extensions/latest-snapshot/)의 [턴 어드바이저](https://spring-ai-community.github.io/spring-ai-session-extensions/latest-snapshot/turn/chat-client/)를 사용하면 일시 중지를 보관하고 재개할 수 있습니다.
이 어드바이저는 세션 로그에 보류 중인 호출을 기록하므로 재시작 후에도 모든 인스턴스에서 사용자에게 해당 호출을 표시할 수 있습니다.
사용자의 결정만 전달하는 호출은 허용된 도구를 실행하고 턴을 이어갑니다.
대신 새로운 입력이 들어오면 새 입력을 수락하기 전에 보류 중인 호출을 거부합니다.
:::

## 도구 검색 도구(Tool Search Tool) {#tool-search}

도구 호출 확인은 [도구 검색 도구(Tool Search Tool)](./tool-search.md)와 함께 작동합니다.
검색을 통해 공개된(disclosed) 도구는 고유의 메타데이터를 유지하므로, `requiresConfirmation`으로 표시된 도구가 공개되면 다른 도구와 마찬가지로 루프가 일시 중지됩니다.
`ChatClient`에 구성했던 것과 동일하게 전체 도구 세트가 포함된 프롬프트로 재개해야 합니다.

[여러 라운드로 구성된 턴](#multi-round-turns)과 마찬가지로, 루프는 이전 검색 라운드가 아닌 일시 중지된 응답만을 반환합니다.
메모리 어드바이저가 [루프 내부](./loop.md#inside-the-loop)에 있는 경우 메모리는 해당 라운드들을 유지하므로 재개 후에도 공개된 도구들이 다시 제공됩니다.
그렇지 않은 경우 모델은 다시 검색 도구만 보게 되며 다른 도구가 필요할 때 새로 검색해야 합니다.

## 커스텀 Tool Calling Manager {#custom-tool-calling-managers}

`ToolCallingManager.executeToolCalls(Prompt, ChatResponse, ToolCallDecisions)`는 `UnsupportedOperationException`을 던지는 기본(default) 메서드입니다.
`DefaultToolCallingManager`에 위임하는 커스텀 매니저는 `GoogleGenAiToolCallingManager`와 마찬가지로 이 메서드 역시 위임해야 합니다.

## 사용자에게 질문하기 {#_asking_the_user_a_question}

확인(Confirmation) 기능은 모델이 이미 결정한 도구 호출을 승인하도록 사람에게 요청하는 것입니다.
모델이 작업 수행 중에 여러 옵션 중 하나를 선택하는 등 사용자에게 질문할 수 있도록 하려면 이를 위한 도구를 모델에 제공하세요.

::: tip 커뮤니티: Spring AI Agent Utils
[Spring AI Agent Utils](../agents/agent-utils.md)는 애플리케이션에서 구현한 핸들러를 통해 사용자에게 객관식 질문을 할 수 있는 `AskUserQuestionTool`을 제공합니다.
:::

## 참고 항목 {#see-also}

- [도구 호출: 사용자 제어 도구 실행](./loop.md#user-controlled-tool-execution) — 전체 루프를 직접 제어하기
- [ToolCallingAdvisor](./tool-calling-advisor.md) — 일시 중지되는 루프
- [도구 호출: 메모리와 도구 루프](./loop.md#memory-and-the-tool-loop) — 메모리 어드바이저 배치
- [도구 검색 도구(Tool Search Tool)](./tool-search.md) — 점진적 도구 공개 (Progressive Tool Disclosure)