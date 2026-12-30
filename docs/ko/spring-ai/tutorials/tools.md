# 모델에 도구 제공하기

모델은 학습 데이터와 프롬프트에 기반해서만 답변할 수 있습니다.
도구를 사용하면 그 이상의 작업을 수행할 수 있습니다. 모델이 애플리케이션에 Java 메서드 실행을 요청하고, 그 결과를 활용하여 작업을 이어갑니다.
이 튜토리얼에서는 [빠른 시작](../get-started/quickstart.md)의 애플리케이션에 두 가지 도구를 추가해 봅니다.

## 도구 정의하기 {#_define_the_tools}

도구는 `@Tool` 애너테이션이 지정된 메서드입니다.
`description`은 모델에 도구의 용도를 알려주므로 신중하게 작성해야 합니다:

```java
import org.springframework.ai.tool.annotation.Tool;
import org.springframework.context.i18n.LocaleContextHolder;

class DateTimeTools {

    @Tool(description = "Get the current date and time in the user's timezone")
    String getCurrentDateTime() {
        return LocalDateTime.now().atZone(LocaleContextHolder.getTimeZone().toZoneId()).toString();
    }

    @Tool(description = "Set a user alarm for the given time, provided in ISO-8601 format")
    void setAlarm(String time) {
        LocalDateTime alarmTime = LocalDateTime.parse(time, DateTimeFormatter.ISO_DATE_TIME);
        System.out.println("Alarm set for " + alarmTime);
    }
}
```

첫 번째 도구는 모델이 가지고 있지 않은 정보를 제공합니다.
두 번째 도구는 특정 작업을 수행합니다.

## ChatClient에 도구 전달하기 {#_pass_the_tools_to_chatclient}

요청의 `tools` 메서드에 클래스의 인스턴스를 전달합니다:

```java
@RestController
class AssistantController {

    private final ChatClient chatClient;

    AssistantController(ChatClient.Builder chatClientBuilder) {
        this.chatClient = chatClientBuilder.build();
    }

    @GetMapping("/assistant")
    String assistant(@RequestParam String message) {
        return this.chatClient.prompt()
            .user(message)
            .tools(new DateTimeTools())
            .call()
            .content();
    }
}
```

모든 요청에서 도구를 사용할 수 있도록 하려면, 대신 `ChatClient.Builder`의 `defaultTools`에 한 번만 등록하면 됩니다.

## 실행 및 테스트 {#_run_and_test}

두 도구가 모두 필요한 질문을 해봅니다:

```shell
curl 'http://localhost:8080/assistant?message=Can+you+set+an+alarm+10+minutes+from+now'
```

모델은 `getCurrentDateTime()`을 호출하기로 결정한 다음, 계산된 시간을 사용하여 `setAlarm(…)`을 호출합니다.
애플리케이션 로그에 `Alarm set for …`가 출력되고, 응답을 통해 알람 설정을 확인하게 됩니다.

## 내부 동작 과정 {#_what_happened}

`ChatClient`는 메시지와 함께 도구 정의를 모델에 전송했습니다.
모델은 도구 호출 요청으로 응답했습니다.
Spring AI는 메서드를 실행하고 그 결과를 다시 모델로 보냈으며, 모델이 최종 답변을 생성할 때까지 이 과정을 반복했습니다.
이러한 왕복 과정을 [도구 호출 루프(tool calling loop)](../tools/loop.md)라고 하며, Spring AI가 이 과정을 자동으로 처리해 줍니다.

## 다음 단계 {#_next_steps}

- [도구 정의하기](../tools/defining.md): 파라미터, 설명(description) 및 프로그래밍 방식으로 도구를 정의하는 방법을 다룹니다.
- [도구 호출 승인](../tools/confirmation.md): 도구가 실행되기 전에 사용자에게 승인을 요청하는 방법을 알아봅니다.
- [MCP 도구 사용하기](../tools/mcp.md): MCP 서버의 도구를 모델에서 사용할 수 있도록 지원합니다.
- [도구 검색](../tools/tool-search.md): 애플리케이션에 도구가 매우 많을 때 유용한 기능을 다룹니다.