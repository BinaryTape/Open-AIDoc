# 도구 호출 (Tool Calling)

*도구 호출(Tool calling)* — AI 모델이 애플리케이션에 정의된 함수를 호출하고 그 결과를 바탕으로 동작할 수 있도록 하는 기능 — 은 에이전트 기반(agentic) AI 시스템의 필수 구성 요소입니다.
텍스트만 생성할 수 있는 모델은 챗봇에 불과하지만, 정보를 탐색하고, 액션을 취하며, 목표를 달성할 때까지 루프를 돌 수 있는 모델은 에이전트(Agent)입니다.

![에이전트 루프](/spring-ai/tools/spring-ai-agent-loop.png)

도구는 크게 두 가지 목적으로 사용됩니다.

- ***정보 검색(Information retrieval)*** — 데이터베이스, 웹 서비스, 파일 시스템 또는 검색 엔진의 데이터로 모델의 지식을 보강합니다.
  예시: 현재 날씨 조회, 고객 기록 쿼리, 최신 뉴스 검색.
- ***액션 수행(Taking action)*** — 시스템에서 작업을 실행합니다.
  예시: 이메일 전송, 항공편 예약, 레코드 업데이트, 워크플로 트리거.

흔히 "도구 호출"을 모델의 기능으로 이야기하지만, 도구 호출 로직을 소유하는 것은 애플리케이션입니다.
모델은 도구 호출을 요청하고 입력 인수를 제공할 수 있을 뿐이며, 도구를 실행하고 결과를 반환하는 책임은 애플리케이션에 있습니다.
모델은 도구 뒤에 있는 API에 절대 직접 접근할 수 없으며, 이는 매우 중요한 보안 고려 사항입니다.

## 아키텍처 개요 {#_architecture_overview}

Spring AI 2.0에서는 도구 호출 루프가 `ChatClient` 어드바이저 체인(advisor chain)의 일급(first-class) 컴포저블 컴포넌트가 되었습니다.
전체적인 흐름은 다음과 같습니다.

1. 도구를 정의하고([도구 정의하기](./defining.md#defining-tools)) 이를 `ChatClient`에 전달합니다.
2. `ChatClient`가 루프를 구동하는 `ToolCallingAdvisor`([도구 호출 루프](./loop.md#the-tool-calling-loop))를 자동으로 등록합니다.
3. 모델이 호출할 도구를 결정하고, `ToolCallingManager`가 이를 실행하며, 모델이 도구 호출이 없는 응답을 생성할 때까지 루프가 계속됩니다.
4. 체인 내의 다른 어드바이저들 — 메모리, 관찰 가능성(observability), 재시도, 커스텀 로직 — 은 단 하나의 설정 다이얼인 ***어드바이저 순서 지정(advisor ordering)***([메모리와 도구 루프](./loop.md#memory-and-the-tool-loop))을 통해 루프와 조합됩니다.

::: info
이 아키텍처는 Spring AI 1.x의 `ChatModel`별 도구 실행 루프를 대체합니다.
로우레벨 유스케이스에서는 여전히 `ChatModel`을 직접 호출하는 방식이 지원됩니다 — [ChatModel 도구 호출](./chatmodel.md)을 참조하세요.
:::

::: tip
도구 호출을 지원하는 모델을 확인하려면 [Chat Model 비교](../integrations/models/comparison.md)를 살펴보세요.
:::

## 빠른 시작 {#quick-start}

메서드에 `@Tool` 어노테이션을 추가하여 도구를 정의합니다.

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

`.tools()`를 통해 도구를 `ChatClient`에 전달하고 해당 도구가 필요한 질문을 합니다.

```java
ChatModel chatModel = ...

String response = ChatClient.create(chatModel)
        .prompt("Can you set an alarm 10 minutes from now?")
        .tools(new DateTimeTools())
        .call()
        .content();
```

모델은 `getCurrentDateTime()`을 호출하기로 결정한 다음, 계산된 시간을 사용하여 `setAlarm(…)`을 호출합니다.
Spring AI가 전체 왕복(round-trip) 과정을 자동으로 처리합니다.

## 수백 개의 도구로 확장하기 {#scaling-to-hundreds-of-tools}

기본 `ToolCallingAdvisor`는 모든 요청마다 등록된 모든 도구 정의를 모델에 전송합니다.
도구 라이브러리가 작을 때는 문제가 없습니다.
하지만 도구가 30개 이상이거나, 하나의 세션이 수백 개의 도구 정의를 취합할 수 있는 멀티 서버 MCP 환경에서는 컨텍스트 비대화(context bloat), 정확도 저하, 불필요한 토큰 비용이 발생합니다.

`ToolSearchToolCallingAdvisor`는 **점진적 도구 공개(progressive tool disclosure)** 패턴을 구현한 드롭인(drop-in) 대체 어드바이저입니다. 세션당 한 번 전체 도구 세트를 인덱싱하고, 모델이 자연어 쿼리로 관련 도구를 검색하는 데 사용하는 내장 `toolSearchTool`만 주입합니다.
이후 요청에는 탐색된 도구만 포함됩니다.

단일 프로퍼티로 이를 활성화할 수 있습니다.

```properties
spring.ai.chat.client.tool-search-advisor.enabled=true
```

전체 구성, 인덱싱 전략, 세션 ID 시맨틱 및 튜닝 옵션에 대해서는 [도구 검색 도구](./tool-search.md)를 참조하세요.

## ChatModel 도구 호출 {#chatmodel-tool-calling}

`ChatClient`와 `ToolCallingAdvisor` 없이 `ChatModel`을 직접 구동하려는 사용자를 위해 Spring AI는 로우레벨 도구 호출 경로를 지원합니다.
요청/응답 사이클을 완벽하게 제어해야 하고 어드바이저 체인의 조합 기능이 필요하지 않은 경우에 적합한 선택입니다.

API, 기본 도구와 런타임 도구 간의 우선순위 규칙 및 실제 예제는 [ChatModel 도구 호출](./chatmodel.md)을 참조하세요.

::: info
Spring AI 1.x의 `ChatModel` 내부 도구 실행 루프는 제거되었습니다.
도구와 함께 `ChatModel`을 호출하면 도구 정의를 모델로 전송하고 모델의 응답을 반환할 뿐이며, 해당 응답에 포함된 도구 호출은 자동으로 실행되지 ***않습니다***.
루프를 직접 구동하거나, (자동으로 `ToolCallingAdvisor`를 등록해 주는) `ChatClient`를 사용해야 합니다.
:::

## 기성 도구 (Ready-Made Tools) {#_ready_made_tools}

::: tip 커뮤니티: Spring AI Agent Utils
[Spring AI Agent Utils](../agents/agent-utils.md)는 파일 시스템, grep, glob, 셸, 웹 패치(web fetch) 및 웹 검색 도구, 태스크 목록, Agent Skills 등 에이전트를 위한 기성 도구를 제공합니다.
:::

## 관련 항목 {#_in_this_section}

- [도구 정의하기](./defining.md)
- [도구 호출 루프](./loop.md)
- [ToolCallingAdvisor](./tool-calling-advisor.md)
- [도구 호출 확인](./confirmation.md)
- [도구 검색](./tool-search.md)
- [도구 인수 보강](./argument-augmentation.md)
- [MCP 도구 사용하기](./mcp.md)
- [ChatModel을 사용한 도구 호출](./chatmodel.md)
- [도구 명세 참조](./reference.md)