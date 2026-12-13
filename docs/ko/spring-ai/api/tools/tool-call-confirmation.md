# 도구 호출 확인 (Tool Call Confirmation)

모델이 요청했다고 해서 모든 도구가 무조건 실행되어서는 안 됩니다.
항공편 예약, 파일 삭제, 이메일 전송과 같은 작업은 사용자가 먼저 승인해야 할 수 있습니다.
Spring AI를 사용하면 이러한 도구에 확인이 필요함을 표시할 수 있습니다.
모델이 이러한 도구를 호출하면 도구 호출 루프가 *일시 중지(pause)*됩니다. 해당 응답의 어떤 도구 호출도 실행되지 않으며, 결정을 기다리는 호출 목록과 함께 응답이 애플리케이션으로 반환됩니다.
애플리케이션은 사용자에게 이를 보여주고, 사용자의 결정에 따라 응답의 호출들을 실행한 후 그 결과를 가지고 대화를 이어갑니다.

루프는 대기하는 동안 아무런 상태도 유지하지 않습니다.
일시 중지는 일반적인 응답이며, 재개(resumption)는 일반적인 요청입니다.
따라서 프레임워크 측면에서 이 기능은 상태 비저장(stateless)을 유지하며, 애플리케이션이 대화 내용을 유지하는 한 재시작 후에도 계속 작동할 수 있습니다.

::: info
도구 호출 확인 기능은 Spring AI 2.1.0부터 지원됩니다.
:::

## 작동 방식 {#how-it-works}

확인 검사는 도구 호출을 실행하는 컴포넌트인 `ToolCallingManager`에서 이루어집니다.
`ToolCallingAdvisor` 루프, 커스텀 루프, [사용자 제어 실행](./tools.md#user-controlled-tool-execution)을 포함하여 매니저를 호출하는 모든 주체가 이 기능을 활용합니다.

1. 모델이 하나 이상의 도구 호출을 포함하여 응답합니다.
2. 응답의 호출이 실행되기 전에, 매니저는 `ToolCallConfirmationPolicy`에 확인이 필요한 호출이 무엇인지 확인합니다.
3. 확인이 필요한 호출이 하나라도 있으면 매니저는 `ToolCallConfirmationRequiredException`을 발생시키며, 응답 내 어떤 호출도 실행되지 않습니다.
4. `ToolCallingAdvisor`가 예외를 포착하여 결정을 기다리는 호출의 키 목록을 응답 메타데이터에 포함시켜 호출자에게 반환합니다. 키는 일반적으로 호출의 ID입니다.
5. 애플리케이션은 응답의 각 도구 호출마다 하나의 `ToolCallDecision`을 수집합니다(허용하거나, 메시지와 함께 거부).
6. 애플리케이션은 `ToolCallingManager.executeToolCalls(prompt, reply, decisions)`를 통해 해당 결정들과 함께 응답의 호출들을 실행합니다.
   허용된 호출은 실행되며, 거부된 호출은 실행되는 대신 결정에 포함된 메시지로 모델에 응답합니다.
7. 애플리케이션은 도구 결과를 다음 요청으로 모델에 전송하고 대화가 계속됩니다.

## 확인이 필요한 도구 표시하기 {#marking-tools}

기본 정책에서는 도구의 메타데이터에 지정된 경우 확인이 필요합니다.
`@Tool` 메서드의 경우 `requiresConfirmation`을 설정합니다.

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

프로그래밍 방식으로 등록하는 도구의 경우 `ToolMetadata`에 설정합니다.

```java
ToolCallback bookFlight = FunctionToolCallback.builder("bookFlight", bookingService::book)
    .description("Book a flight")
    .inputType(BookingRequest.class)
    .toolMetadata(ToolMetadata.builder().requiresConfirmation(true).build())
    .build();
```

`flightStatus` 호출은 평소처럼 실행됩니다.
`flightStatus`와 `bookFlight`를 모두 요청하는 응답의 경우 전체가 일시 중지되므로, 어떤 도구도 실행되기 전에 사용자가 응답에 대해 결정을 내릴 수 있습니다.

## 확인 정책 (Confirmation Policy) {#confirmation-policy}

`ToolCallConfirmationPolicy`는 어떤 호출에 확인이 필요한지 결정합니다.
이 정책은 이름과 인수를 포함한 도구 호출 정보와 호출이 실행될 도구의 메타데이터를 확인합니다.

| 정책 | 확인이 필요한 호출 |
| --- | --- |
| `ToolCallConfirmationPolicy.fromToolMetadata()` | `requiresConfirmation`으로 표시된 도구의 호출입니다. 기본값입니다. |
| `ToolCallConfirmationPolicy.forTools("bookFlight", "cancelBooking")` | 메타데이터 설정과 관계없이 지정된 도구들의 호출입니다. MCP 도구처럼 직접 수정할 수 없는 도구에 유용합니다. |
| `ToolCallConfirmationPolicy.none()` | 확인이 필요한 호출이 없습니다. |
| `policy.or(other)` | 두 정책 중 하나라도 지정한 호출입니다. |

정책은 함수형 인터페이스이므로 인수도 검사할 수 있습니다.

```java
ToolCallConfirmationPolicy expensiveTransfers = (toolCall, toolMetadata) ->
        toolCall.name().equals("transferMoney") && amountOf(toolCall.arguments()) > 1_000;
```

`ToolCallingManager`에 정책을 구성하고, 해당 매니저를 도구 호출 어드바이저에 전달합니다.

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

재개할 때 결정을 실행하기 위해 동일한 매니저를 사용합니다.

### Spring Boot {#spring-boot}

자동 구성된 `ToolCallingManager`는 기본적으로 `requiresConfirmation` 플래그를 따릅니다.
`ChatClient` 및 Tool Search Tool 자동 구성은 이 매니저를 사용하며, 애플리케이션이 재개할 때 이를 주입하여 사용할 수도 있습니다.

MCP 도구처럼 애너테이션을 추가할 수 없는 도구는 프로퍼티를 통해 추가로 지정할 수 있습니다.

```properties
spring.ai.tools.confirmation.tools=deleteFile,transferMoney
```

도구와 일치하지 않는 이름은 아무런 효과가 없으므로, 접두사를 포함하여 모델에 표시되는 이름을 사용해야 합니다.

호출 자체를 검사하는 규칙의 경우 `ToolCallConfirmationPolicy` 빈을 선언합니다.

```java
@Bean
ToolCallConfirmationPolicy largeTransfers() {
    return (toolCall, toolMetadata) -> toolCall.name().equals("transferMoney")
            && amountOf(toolCall.arguments()) > 1_000;
}
```

자동 구성은 플래그, 프로퍼티, 모든 정책 빈을 `or` 조건으로 결합합니다. 즉, 이들 중 하나라도 확인이 필요하다고 지정하면 해당 호출에는 확인이 필요합니다.
따라서 프로퍼티나 빈은 확인이 필요한 호출을 추가할 수만 있을 뿐, 제거할 수는 없습니다.
`requiresConfirmation` 플래그 적용을 중지하는 유일한 방법은 명시적으로 비활성화하는 것이며, 이때 시작 시 경고 로그가 출력됩니다.

```properties
spring.ai.tools.confirmation.enabled=false
```

테스트나 배치 작업처럼 승인할 사용자가 없는 환경에서만 비활성화해야 합니다.
비활성화하더라도 나열된 도구와 정책 빈은 여전히 적용됩니다.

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

`requiresConfirmation`으로 표시된 도구의 호출에 사용자의 확인이 필요한지 여부입니다.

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

메타데이터 설정과 관계없이 호출에 확인이 필요한 도구 이름 목록입니다.

</td>
<td>

—

</td>
</tr>
</tbody>
</table>

정책을 완전히 제어하려면 자체 `ToolCallingManager` 빈을 선언하여 자동 구성된 빈을 대체할 수 있습니다.

## 일시 중지된 응답 감지하기 {#pausing}

일시 중지된 응답은 어시스턴트 메시지에 도구 호출이 포함된 일반적인 `ChatResponse`입니다.
`ToolCallDecisions.awaitingDecision(response)`는 결정을 기다리는 호출의 키 목록을 반환하며, 그 외의 다른 응답에 대해서는 빈 리스트를 반환합니다.
키는 일반적으로 호출의 ID입니다. 자세한 내용은 [도구 호출 키](#tool-call-keys)를 참조하세요.

```java
ChatResponse reply = chatClient.prompt()
    .user("Book flight VX205 for tomorrow")
    .call()
    .chatResponse();

List<String> awaiting = ToolCallDecisions.awaitingDecision(reply);
if (!awaiting.isEmpty()) {
    List<AssistantMessage.ToolCall> toolCalls = reply.getResult().getOutput().getToolCalls();
    // 사용자에게 호출 이름 및 인수와 함께 호출 목록을 보여줍니다
}
```

::: warning
응답은 `chatResponse()` 또는 `chatClientResponse()`로 읽어야 합니다.
`content()`는 일시 중지된 응답의 텍스트(대부분 비어 있음)를 반환하며, 루프가 일시 중지되었다는 표시를 전혀 제공하지 않습니다.
스트리밍 시 `content()`는 그대로 종료됩니다.
:::

키는 확인이 필요한 호출을 지정합니다.
그러나 결정은 응답의 *모든* 호출을 다루어야 합니다. 자세한 내용은 [결정 (Decisions)](#decisions)을 참조하세요.

스트리밍 시 응답 텍스트는 평소처럼 스트리밍되며, 마지막 청크에 도구 호출과 대기 중인 키 목록이 포함됩니다.
집계된 응답에는 키가 포함되지 않으므로 마지막 청크를 확인해야 합니다.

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

마지막 청크는 응답의 완료 사유(finish reason)를 유지하므로 루프 외부의 어드바이저는 평소처럼 턴의 끝을 확인할 수 있습니다.

### 도구 호출 키 {#tool-call-keys}

결정(Decisions)은 키를 통해 응답의 호출을 지정합니다.
호출의 키는 해당 호출의 ID입니다.
일부 모델 제공자는 ID 없이 도구 호출을 반환하기도 하며, 하나의 응답에서 두 호출에 동일한 ID를 부여할 수도 있습니다.
이러한 호출은 ID 대신 응답 내의 위치로 지정됩니다(첫 번째 호출은 `#0`, 두 번째는 `#1` 등).

`ToolCallDecisions.toolCallKeys(message)`는 `message.getToolCalls()` 순서대로 응답 호출의 키들을 반환하므로, 각 호출을 해당 키와 함께 표시할 수 있습니다.

```java
AssistantMessage message = reply.getResult().getOutput();
List<String> keys = ToolCallDecisions.toolCallKeys(message);
for (int i = 0; i < keys.size(); i++) {
    AssistantMessage.ToolCall toolCall = message.getToolCalls().get(i);
    // keys.get(i)에 대해 toolCall.name() 및 toolCall.arguments() 표시
}
```

응답 자체는 결코 변경되지 않습니다. 일시 중지된 응답과 도구 결과는 모델이 제공한 ID를 그대로 유지합니다.
위치 키는 응답 내 도구 호출의 순서에 의존하므로, 저장되었던 응답 그대로 호출의 원래 순서를 유지하여 재개해야 합니다.

## 결정 (Decisions) {#decisions}

`ToolCallDecisions`는 일시 중지된 응답의 도구 호출마다 하나의 `ToolCallDecision`을 보유합니다.

```java
ToolCallDecisions decisions = ToolCallDecisions.of(
        ToolCallDecision.allow("call_1"),
        ToolCallDecision.deny("call_2"),
        ToolCallDecision.deny("call_3", "The user wants an aisle seat, ask again."));
```

- `allow(key)`는 호출 실행을 허용합니다.
- `deny(key)`는 호출 결과로 `ToolCallDecision.DEFAULT_DENY_MESSAGE`를 모델에 응답합니다.
- `deny(key, message)`는 사용자가 작성한 메시지로 모델에 응답하므로, 모델이 사용자에게 다시 질문하는 등의 방식으로 대응할 수 있습니다.

매니저는 실행 전에 세 가지 규칙을 적용하며, 하나라도 위반되면 `IllegalArgumentException`을 발생시킵니다.

- **응답의 모든 호출에 대해 결정이 필요합니다.** 정책에서 플래그를 지정하지 않은 호출도 포함됩니다.
  재개 시에는 정책을 다시 조회하지 않으므로, 그 사이에 도구나 정책이 변경되어 호출이 부주의하게 통과되는 것을 방지합니다.
- **결정은 응답의 호출을 지정해야 합니다.**
- **허용된 호출은 프롬프트에 포함된 도구로만 실행됩니다.**
  재개 시 도구 이름으로 해결(resolve)하는 대체 방식을 사용하지 않습니다.

## 대화 재개하기 {#resuming}

도구를 포함하는, 모델이 응답했던 프롬프트와 일시 중지된 응답을 사용하여 매니저를 통해 결정을 실행합니다.
결과의 대화 기록은 해당 응답과 모델이 요청한 순서대로 호출당 하나의 결과를 담은 `ToolResponseMessage`로 끝납니다.

대화를 이어가는 방법은 누가 대화를 유지하고 있는지에 따라 달라집니다.

### 애플리케이션이 대화를 유지하는 경우 {#resuming-application-conversation}

대화 내용을 프롬프트로 전달하고 전체 기록을 계속 전송합니다.

```java
ToolCallingChatOptions options = ToolCallingChatOptions.builder()
    .toolCallbacks(ToolCallbacks.from(new BookingTools()))
    .build();

// 모델이 일시 중지된 응답으로 응답했던 대화
Prompt prompt = new Prompt(conversation, options);

ToolExecutionResult result = toolCallingManager.executeToolCalls(prompt, reply, decisions);

String answer = chatClient.prompt()
    .messages(result.conversationHistory())
    .call()
    .content();
```

프롬프트는 일시 중지된 응답 자체로 끝날 수 있으며, 이 경우 대화 기록에는 해당 응답이 한 번만 포함됩니다.

### Chat Memory Advisor가 대화를 유지하는 경우 {#resuming-chat-memory}

::: info
`MessageChatMemoryAdvisor` 및 `ChatMemory` API는 [세션 메모리(session memory)](../session.md)를 지원하기 위해 2.1.0부터 지원 중단(deprecated)되었으며 3.0.0에서 제거될 예정입니다. 자세한 내용은 [세션 메모리로 마이그레이션](../chat-memory.md#chat-memory-migration)을 참조하세요.
:::

메모리에는 이미 사용자 메시지와 일시 중지된 응답이 포함되어 있습니다.
기록의 마지막 메시지인 도구 결과만 전송하면 됩니다.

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

이 방식은 메모리 어드바이저가 [루프 외부](./tools.md#outside-the-loop)(기본값)에 있든 [루프 내부](./tools.md#inside-the-loop)에 있든 모두 작동합니다.
두 경우 모두 메모리에는 사용자 메시지, 도구 호출이 포함된 응답, 도구 결과, 최종 답변이 순서대로 저장되며, 이는 모델 제공자가 기대하는 순서입니다.

### 여러 라운드로 구성된 턴 {#multi-round-turns}

하나의 턴에서 일시 중지되기 전에 도구를 먼저 실행할 수 있습니다.
예를 들어, 모델이 확인이 필요 없는 도구로 항공편을 조회한 다음, 확인이 필요한 도구로 예약을 요청하는 경우입니다.
일시 중지된 응답에는 일시 중지된 해당 응답만 포함되며 턴의 이전 라운드는 포함되지 않습니다. 이전 라운드의 도구 호출과 결과는 루프 내부에 남아 있습니다.

이러한 이전 라운드가 어디에 보관되는지는 메모리 어드바이저의 배치 위치에 따라 달라집니다.

- **루프 외부**(기본값)에 있는 경우, 메모리는 이전 라운드를 전혀 알지 못합니다.
  재개된 요청은 이전 결과 없이 모델에 전달되므로, 모델이 일시 중지된 호출의 기반이 되었던 정보를 잃을 수 있습니다.
  대화를 직접 유지하는 애플리케이션도 일시 중지된 응답만 수신하므로 동일한 문제가 발생합니다.
- **루프 내부**에 있는 경우, 메모리는 각 라운드가 발생하는 즉시 저장합니다.
  재개된 요청에는 이전 도구 호출 및 결과를 포함한 전체 턴이 포함됩니다.

애플리케이션의 턴에서 확인이 필요한 도구 이전에 다른 도구를 실행할 수 있다면 메모리 어드바이저를 루프 내부에 배치해야 합니다.

```java
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory)
        .order(ToolCallingAdvisor.DEFAULT_ORDER + 100)
        .build())
    .defaultTools(new BookingTools())
    .build();
```

자동 등록된 `ToolCallingAdvisor`는 각 라운드의 최신 메시지만 전달하고 대화 기록 관리는 메모리에 맡깁니다.
`ToolCallingAdvisor`를 직접 등록하는 경우 빌더에서 `disableInternalConversationHistory()`를 호출하세요.
[Chat Memory Advisor가 대화를 유지하는 경우](#resuming-chat-memory)에 설명된 대로 재개합니다.
루프 내부에서 메모리는 도구 호출과 결과를 저장하므로, 사용하는 `ChatMemoryRepository`가 이를 지원하는지 확인하세요.
자세한 내용은 [도구 호출: 루프 내부](./tools.md#inside-the-loop)를 참조하세요.

### 직접 반환 (Return Direct) {#return-direct}

응답의 모든 호출이 허용되었고 호출된 모든 도구에 `returnDirect = true`가 설정되어 있으면 `result.returnDirect()`는 `true`가 됩니다.
이 경우 도구 결과가 곧 응답이 되므로 모델에 다시 전달할 필요가 없습니다.
호출자를 위한 생성 결과를 만들려면 `ToolExecutionResult.buildGenerations(result)`를 사용하세요.
거부된 호출이 하나라도 있으면 항상 결과가 모델로 다시 전송됩니다.

### 도구 호출 제한 {#limits}

[도구 호출 제한](./tools.md#tool-call-limits)은 허용된 호출에 적용됩니다.
재개 시 매니저는 프롬프트에서 찾은 현재 턴의 호출 수를 계산하므로, 턴의 이전 라운드가 없는 프롬프트는 더 적은 호출 수로 계산됩니다.
제한을 초과하면 이를 응답으로 변환할 루프가 없으므로 매니저는 애플리케이션에 `ToolCallLimitExceededException`을 발생시킵니다.

## 보안 고려 사항 {#security}

매니저는 제공된 응답의 도구 호출을 인수와 함께 실행합니다.
**일시 중지된 응답은 자체 대화 저장소, 챗 메모리, 세션 로그 등 최종 사용자가 변경할 수 없는 저장소에서 읽어와야 합니다.**
절대로 클라이언트 요청에서 직접 가져와서는 안 됩니다.
응답을 수정할 수 있는 클라이언트는 어떤 도구든 원하는 인수로 실행하고 직접 승인해 버릴 수 있습니다.

프레임워크는 다음 작업을 수행하지 않습니다.

- **승인자 인증.**
  결정을 내리는 사용자에게 호출을 승인할 권한이 있는지 확인하는 것은 애플리케이션의 몫입니다.
- **재전송(Replay) 방지.**
  동일한 결정을 두 번 실행하면 도구가 두 번 실행됩니다.
  재개 과정을 멱등성(idempotent) 있게 구현하거나, 일시 중지가 이미 해결되었음을 기록해야 합니다.
- **거부 메시지 살균(Sanitize).**
  거부 메시지는 도구 결과로서 모델에 전달됩니다.
  결정을 제공하는 주체로부터 전달된 모델 입력으로 취급하고 적절히 처리해야 합니다.

## 방치된 일시 중지 {#abandoned-pauses}

사용자가 결정을 내리지 않으면 챗 메모리에는 도구 호출은 있지만 도구 결과는 없는 응답이 유지됩니다.
대부분의 모델 제공자는 다음 요청 시 이러한 대화를 거부합니다.
대기 중인 일시 중지가 있는 대화에서 새 입력을 받기 전에, "사용자가 다른 작업으로 이동했습니다."와 같은 메시지와 함께 모든 호출을 거부하는 등의 방법으로 일시 중지를 해결해야 합니다.

[세션 메모리](../session/chat-client.md#session-chat-client-integrity)를 사용하면, 다음 턴이 시작될 때 `SessionTurnAdvisor`가 중립적인 메시지("이 도구 호출에 대해 기록된 결과가 없습니다.")로 대기 중인 일시 중지의 호출에 응답하므로 일시 중지를 직접 해결하지 않아도 대화가 유효하게 유지됩니다.
사용자가 거절했음을 모델에 알려야 하는 경우에는 직접 호출을 거부하세요.
새 입력이 수락된 후에는 해당 일시 중지를 재개하지 마세요.

## Tool Search Tool {#tool-search}

도구 호출 확인 기능은 [Tool Search Tool](./tool-search-tool.md)과 함께 작동합니다.
검색을 통해 공개된(disclosed) 도구는 메타데이터를 유지하므로, `requiresConfirmation`으로 표시된 공개 도구는 다른 도구와 마찬가지로 루프를 일시 중지합니다.
`ChatClient`에 구성했던 것과 동일하게 전체 도구 세트가 포함된 프롬프트로 재개해야 합니다.

[여러 라운드로 구성된 턴](#multi-round-turns)과 마찬가지로, 루프는 이전 검색 라운드가 아닌 일시 중지된 응답만 반환합니다.
메모리 어드바이저가 [루프 내부](./tools.md#inside-the-loop)에 있는 경우 메모리는 해당 라운드를 유지하므로 재개 후에도 공개된 도구가 다시 제공됩니다.
그렇지 않으면 모델은 검색 도구만 다시 보게 되며, 다른 도구가 필요한 경우 새로 검색해야 합니다.

## 커스텀 Tool Calling Manager {#custom-tool-calling-managers}

`ToolCallingManager.executeToolCalls(Prompt, ChatResponse, ToolCallDecisions)`는 `UnsupportedOperationException`을 발생시키는 기본 메서드(default method)입니다.
`DefaultToolCallingManager`에 위임하는 커스텀 매니저는 `GoogleGenAiToolCallingManager`와 마찬가지로 이 메서드도 함께 위임해야 합니다.

## 관련 내용 {#see-also}

- [도구 호출: 사용자 제어 도구 실행](./tools.md#user-controlled-tool-execution) — 전체 루프를 직접 구동하기
- [ToolCallingAdvisor](./tool-calling-advisor.md) — 일시 중지되는 루프
- [도구 호출: 메모리 및 도구 루프](./tools.md#memory-and-the-tool-loop) — 메모리 어드바이저 배치 위치
- [Tool Search Tool](./tool-search-tool.md) — 점진적 도구 공개 (Progressive tool disclosure)