# 도구 호출 (Tool Calling)

*도구 호출(Tool calling)* — AI 모델이 애플리케이션에 정의된 함수를 호출하고 그 결과를 바탕으로 작업을 수행할 수 있는 기능 — 은 에이전트 기반 AI(agentic AI) 시스템을 구축하는 핵심 요소입니다. 텍스트만 생성할 수 있는 모델은 챗봇에 불과하지만, 정보를 탐색하고 작업을 수행하며 목표에 도달할 때까지 반복(loop)할 수 있는 모델은 에이전트가 됩니다.

![에이전트 루프](/spring-ai/tools/spring-ai-agent-loop.png)

도구는 크게 두 가지 목적으로 사용됩니다.

- ***정보 검색(Information retrieval)*** — 데이터베이스, 웹 서비스, 파일 시스템 또는 검색 엔진의 데이터로 모델의 지식을 보강합니다. 예: 현재 날씨 조회, 고객 기록 조회, 최신 뉴스 검색.
- ***작업 수행(Taking action)*** — 시스템에서 작업을 실행합니다. 예: 이메일 전송, 항공편 예약, 레코드 업데이트, 워크플로 트리거.

"도구 호출"을 모델의 기능으로 이야기하지만, 도구 호출 로직을 소유하는 것은 애플리케이션입니다. 모델은 도구 호출을 요청하고 입력 인수를 제공할 수 있으며, 도구를 실행하고 결과를 반환하는 것은 애플리케이션의 역할입니다. 모델은 도구 뒤에 있는 API에 직접 접근할 수 없으며, 이는 매우 중요한 보안 고려 사항입니다.

## 아키텍처 개요 {#_architecture_overview}

Spring AI 2.0에서는 도구 호출 루프를 `ChatClient` 어드바이저 체인의 일급(first-class) 구성 가능 컴포넌트로 만들었습니다. 전체적인 흐름은 다음과 같습니다.

1. 도구를 정의하고([도구 정의](#defining-tools)) 이를 `ChatClient`에 전달합니다.
2. `ChatClient`가 루프를 구동하는 `ToolCallingAdvisor`([도구 호출 루프](#the-tool-calling-loop))를 자동으로 등록합니다.
3. 모델이 호출할 도구를 결정하면 `ToolCallingManager`가 이를 실행하고, 모델이 도구 호출 없이 응답을 생성할 때까지 루프가 계속됩니다.
4. 체인에 있는 다른 어드바이저(메모리, 관찰 가능성(observability), 재시도, 커스텀 로직)는 단 하나의 조절점인 ***어드바이저 순서(advisor ordering)***([메모리와 도구 루프](#memory-and-the-tool-loop))를 통해 루프와 조합됩니다.

::: info
이 아키텍처는 Spring AI 1.x의 `ChatModel`별 도구 실행 루프를 대체합니다. 하위 수준(low-level)의 사용 사례를 위해 `ChatModel`을 직접 호출하는 방식도 여전히 지원됩니다. 자세한 내용은 [ChatModel 도구 호출](./tools/chatmodel-tool-calling.md)을 참조하세요.
:::

::: tip
어떤 모델이 도구 호출을 지원하는지 확인하려면 [Chat 모델 비교](./chat/comparison.md)를 확인하세요.
:::

## 빠른 시작 {#quick-start}

메서드에 `@Tool` 어노테이션을 달아 도구를 정의합니다.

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

`.tools()`를 통해 도구를 `ChatClient`에 전달하고, 해당 도구가 필요한 질문을 합니다.

```java
ChatModel chatModel = ...

String response = ChatClient.create(chatModel)
        .prompt("Can you set an alarm 10 minutes from now?")
        .tools(new DateTimeTools())
        .call()
        .content();
```

모델은 `getCurrentDateTime()`을 호출한 다음, 계산된 시간으로 `setAlarm(…)`을 호출하기로 결정합니다. Spring AI는 전체 왕복(round-trip) 과정을 자동으로 처리합니다.

## 도구 정의 {#defining-tools}

Spring AI는 가장 추상화된 방식부터 가장 명시적인 방식까지, 도구를 정의하는 세 가지 방법을 제공합니다.

| 스타일 | 사용 시점 | 섹션 |
| --- | --- | --- |
| 선언적 `@Tool` | 메서드를 직접 소유하고 있으며 상투적인 코드(ceremony)를 최소화하고 싶을 때 | [선언적 방식](#declarative-tool) |
| `MethodToolCallback` | 메서드 기반 도구를 프로그래밍 방식으로 제어해야 할 때 | [프로그래밍 방식: 메서드](#method-tool-callback) |
| `FunctionToolCallback` | `Function` / `Supplier` / `Consumer` 람다 또는 메서드 참조를 노출하고 싶을 때 | [프로그래밍 방식: 함수](#function-tool-callback) |

세 가지 방식 모두 동일한 루프를 통해 흐르는 `ToolCallback` 인스턴스를 생성합니다. 필요에 따라 스타일을 자유롭게 혼합하여 사용할 수 있습니다.

### 선언적 방식: `@Tool` {#declarative-tool}

어떤 메서드(public, package-private, private; static 또는 instance)에든 `@Tool` 어노테이션을 추가합니다.

```java
class WeatherTools {

    @Tool(description = "Get the current weather for a given city")
    public String getWeather(String city) {
        return weatherService.fetch(city);
    }
}
```

`@Tool` 어노테이션은 다음 속성을 지원합니다.

- `name` — 도구 이름입니다. 기본값은 메서드 이름입니다. 모델에 제공되는 도구 세트 내에서 고유해야 합니다.
- `description` — 도구가 수행하는 작업과 사용 시점입니다. 강력히 권장됩니다. 이 설명이 없으면 모델은 도구를 언제 호출해야 할지 판단할 수 없습니다.
- `returnDirect` — 결과를 모델에 다시 전달하는 대신 호출자에게 직접 반환합니다. [직접 반환](#return-direct)을 참조하세요.
- `requiresConfirmation` — 도구 호출이 실행되기 전에 도구 호출 루프를 일시 중지하여 사용자가 이를 승인하거나 거부할 수 있도록 합니다. [도구 호출 확인](./tools/tool-call-confirmation.md)을 참조하세요.
- `resultConverter` — 사용할 `ToolCallResultConverter`입니다. [결과 변환](#result-conversion)을 참조하세요.

::: info
AOT 컴파일(GraalVM 네이티브 이미지)의 경우, `@Tool` 메서드가 포함된 클래스는 Spring 빈(예: `@Component`)이어야 합니다. 그렇지 않은 경우 `@RegisterReflection(memberCategories = MemberCategory.INVOKE_DECLARED_METHODS)`를 어노테이션으로 지정해야 합니다.
:::

개별 파라미터를 설명하려면 `@ToolParam`을 추가합니다.

```java
class WeatherTools {

    @Tool(description = "Get the weather for a city at a specific time")
    public String getWeather(
            @ToolParam(description = "City name") String city,
            @ToolParam(description = "Time in ISO-8601 format", required = false) String at) {
        return weatherService.fetch(city, at);
    }
}
```

기본적으로 모든 파라미터는 필수(required)입니다. `@ToolParam(required = false)` 또는 `@Nullable`을 사용하면 파라미터를 선택 사항으로 지정할 수 있습니다. 전체 스키마 커스터마이징 옵션은 [JSON 스키마](#json-schema)를 참조하세요.

### 프로그래밍 방식: `MethodToolCallback` {#method-tool-callback}

소스 클래스를 직접 제어할 수 없거나 런타임에 도구 정의를 구성해야 하는 등 동적으로 도구를 등록해야 할 때는 `MethodToolCallback`을 사용합니다.

```java
Method method = ReflectionUtils.findMethod(WeatherTools.class, "getWeather", String.class);

MethodToolCallback callback = MethodToolCallback.builder()
    .toolDefinition(ToolDefinitions.builder(method)
        .description("Get the current weather for a given city")
        .build())
    .toolMethod(method)
    .toolObject(new WeatherTools())
    .build();
```

`toolObject`는 인스턴스 메서드의 경우 필수이며, 정적 메서드의 경우 선택 사항입니다. 전체 빌더 API는 [도구 명세 참조](#tool-specification-reference)를 확인하세요.

### 프로그래밍 방식: `FunctionToolCallback` {#function-tool-callback}

람다 및 메서드 참조를 포함하여 `Function`, `Supplier`, `Consumer`, `BiFunction` 기반의 도구를 사용할 때는 `FunctionToolCallback`을 사용합니다.

```java
FunctionToolCallback callback = FunctionToolCallback.builder("currentWeather", weatherService::getWeather)
    .description("Get the weather in location")
    .inputType(WeatherRequest.class)
    .build();
```

팩토리는 이름과 함수 참조를 인자로 받습니다. 빌더는 설명과 입력 타입(JSON 스키마 생성에 사용됨)을 설정합니다.

### `ToolCallback` 빈 {#tool-callback-beans}

Spring AI는 애플리케이션 컨텍스트에서 `ToolCallback` 빈을 자동으로 검색하고, 이름 기반 조회를 위해 `ToolCallbackResolver`를 통해 노출합니다. 도구를 `@Bean`으로 한 번 정의하고 필요한 곳에 주입하여 사용할 수 있습니다.

```java
@Configuration(proxyBeanMethods = false)
class WeatherToolsConfig {

    @Bean
    ToolCallback currentWeather(WeatherService weatherService) {
        return FunctionToolCallback.builder("currentWeather", weatherService::getWeather)
            .description("Get the weather in location")
            .inputType(WeatherRequest.class)
            .build();
    }
}
```

해당 빈을 주입하여 `ChatClient`에 전달합니다.

```java
@Autowired ToolCallback currentWeather;

ChatClient.create(chatModel)
    .prompt("What's the weather in Copenhagen?")
    .tools(currentWeather)
    .call()
    .content();
```

::: info
Spring AI 2.0에서는 단순 `Function` 빈을 `toolNames(&#8230;&#8203;)`를 통해 이름으로 확인하던 `SpringBeanToolCallbackResolver` 패턴이 제거되었습니다. 이제 도구는 명시적인 `ToolCallback` 빈으로 등록해야 합니다. 자세한 내용은 [1.x에서 2.0으로 도구 호출 업그레이드](../upgrade-notes.md#tool-calling-1x-to-2x)를 참조하세요.
:::

## ChatClient에 도구 전달 {#passing-tools}

`ChatClient`는 도구를 제공하기 위한 두 가지 메서드를 제공합니다.

```java
// 호출별(Per call) — 해당 단일 요청에만 사용 가능한 도구
chatClient.prompt(...)
    .tools(new WeatherTools(), currentWeather)
    .call();

// 기본값(Defaults) — 이 클라이언트에서 생성되는 모든 요청에 사용 가능한 도구
ChatClient client = ChatClient.builder(chatModel)
    .defaultTools(new WeatherTools(), currentWeather)
    .build();
```

두 메서드 모두 ***이종(heterogeneous)*** 타입을 지원합니다. `@Tool` 어노테이션이 달린 POJO 인스턴스, `ToolCallback` 인스턴스, `ToolCallbackProvider` 인스턴스 및 이들의 배열이나 컬렉션을 모두 허용합니다. 단일 호출에서 여러 스타일을 혼용할 수 있습니다.

호출별 `.tools(…)`는 클라이언트의 기본값을 대체하지 않고 ***추가(append)***합니다. 모델에 전송되는 최종 도구 목록은 `.defaultTools(…)`와 호출 시점에 추가된 `.tools(…)`의 합집합입니다.

::: warning
기본 도구는 동일한 `ChatClient.Builder`로 생성된 모든 요청에서 공유됩니다. 항상 사용 가능해야 하는 도구에는 유용하지만, 부주의하게 사용할 경우 위험할 수 있습니다. 위험도가 높거나 파괴적인(destructive) 도구는 일반적으로 기본값이 아닌 호출별로 추가해야 합니다.
:::

::: info
기본 `ChatModel`에 `ToolCallingChatOptions.toolCallbacks(&#8230;&#8203;)`를 통해 등록된 도구는 요청 수준의 도구 목록에 의해 재정의(override)***됩니다***. 우선순위 규칙은 [ChatModel 도구 호출](./tools/chatmodel-tool-calling.md)을 참조하세요.
:::

## 도구 호출 루프 {#the-tool-calling-loop}

`ChatClient` 요청에서 `.call()` 또는 `.stream()`을 호출하면 요청이 어드바이저 체인을 거쳐 흐릅니다. `DefaultChatClient`에 의해 자동 등록되는 `ToolCallingAdvisor`가 도구 실행 라이프사이클을 담당합니다.

![도구 호출 어드바이저 흐름](/spring-ai/tools/spring-ai-tool-calling-advisor-flow.png)

1. 어드바이저는 등록된 모든 도구 정의를 포함하여 요청을 모델에 전송합니다.
2. 모델은 도구를 호출할지 여부를 결정하고 응답을 반환합니다.
3. 응답에 도구 호출이 포함되어 있으면 어드바이저는 다음을 수행합니다.

   1. 일치하는 `ToolCallback`을 찾아 실행하는 `ToolCallingManager`에 도구 호출을 전달합니다.
   2. 도구 실행 결과를 대화 기록에 추가합니다.
   3. 업데이트된 대화 기록을 모델에 다시 전송합니다.

4. 2~3단계는 모델이 도구 호출 없는 응답을 생성할 때까지 반복되며, 최종 응답이 호출자에게 반환됩니다.

블로킹 방식(`.call()`)과 스트리밍 방식(`.stream()`) 모두 완벽하게 지원됩니다.

`ToolCallingAdvisor`는 ***재귀적 어드바이저(recursive advisor)***입니다. 루프가 반복될 때마다 다운스트림 어드바이저 체인에 다시 진입합니다. 동일한 메커니즘이 구조화된 출력(structured-output) 유효성 검사 재시도 및 기타 반복형 어드바이저 패턴을 구동합니다. 기본 패턴에 대해서는 [재귀적 어드바이저](./advisors-recursive.md)를 참조하세요.

`DefaultChatClient`는 체인에 ***정확히 하나의 `ToolAdvisor`만 존재***하도록 강제합니다. 두 번째 어드바이저를 등록하려고 하면 명시적인 오류와 함께 실패합니다.

`ToolCallingAdvisor`의 전체 빌더 API, 훅 메서드 및 구성 옵션은 [ToolCallingAdvisor](./tools/tool-calling-advisor.md)를 참조하세요.

### 스트리밍 도구 호출 인수 {#streaming-tool-call-arguments}

스트리밍 시 도구 호출 인수를 스트리밍하는 API를 갖춘 챗 모델(Anthropic, OpenAI Chat Completions 및 Responses, Amazon Bedrock Converse, DeepSeek)은 모델이 인수를 작성하는 동안 UI가 모델이 호출 중인 도구와 인수를 표시할 수 있도록 호출자에게 이를 스트리밍합니다.
각 인수 델타(delta)는 호출의 ID와 이름, 그리고 새로운 인수 단편(fragment)만을 포함하는 부분(partial)으로 표시된 `ToolCallPart`(`StreamingParts` 참조)를 담은 청크로 도착합니다.
호출의 첫 번째 델타에는 이미 인수가 포함되어 있을 수도 있고 아직 없을 수도 있습니다.
단일 단편은 일반적으로 유효한 JSON이 아니지만, 호출의 단편들이 결합되면 완전한 인수가 됩니다.
완전한 도구 호출은 약간 다를 수 있습니다. 예를 들어 Bedrock은 인수가 없는 호출을 `{}`로 완료합니다.
일부 OpenAI 호환 서버에서 전송하는 것처럼 ID와 이름이 별도의 델타로 도착하는 호출의 경우, OpenAI Chat Completions 또는 DeepSeek에서는 델타가 스트리밍되지 않고 완전한 도구 호출만 도착합니다.

부분 `ToolCallPart`는 도구 호출이 아닙니다. `AssistantMessage.getToolCalls()` 및 `hasToolCalls()`는 이를 건너뛰므로 `ToolCallingManager`는 이를 실행하지 않으며, `MessageAggregator`도 이를 집계하지 않아 메모리 어드바이저가 영속화하지 않습니다.
챗 모델은 이후 동일한 응답 내에서 완전한 도구 호출을 방출하며, `ToolCallingAdvisor`는 이를 실행하고 이전과 마찬가지로 해당 청크를 스트림에서 제외합니다.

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

인수 델타 청크에는 텍스트가 포함되지 않으므로 `.stream().content()`에는 영향을 주지 않습니다.

## 메모리와 도구 루프 {#memory-and-the-tool-loop}

::: info
`MessageChatMemoryAdvisor` 및 `ChatMemory` API는 2.1.0부터 지원 중단(deprecated)되었으며, 3.0.0에서 [세션 메모리(session memory)](./session.md)로 대체되어 제거될 예정입니다. 자세한 내용은 [세션 메모리로 마이그레이션](./chat-memory.md#chat-memory-migration)을 참조하세요.
세션 메모리 어드바이저는 기본적으로 루프 내부에 위치합니다. [ChatClient 연동](./session/chat-client.md)을 참조하세요.
:::

`ToolCallingAdvisor`(기본 순서 `HIGHEST_PRECEDENCE + 300`)를 기준으로 `MessageChatMemoryAdvisor`를 어디에 배치하느냐에 따라 메모리 저장소가 캡처하는 대화 컨텍스트의 양이 결정됩니다.

### 루프 외부 (기본값) {#outside-the-loop}

`MessageChatMemoryAdvisor`의 기본 순서는 `HIGHEST_PRECEDENCE + 200`으로, `ToolCallingAdvisor`보다 우선순위가 높아 루프 ***외부***에 위치합니다. 이 메모리 어드바이저는 다음과 같이 동작합니다.

- 루프가 시작되기 전에 기록을 한 번 로드합니다.
- 루프가 완료된 후 최종 사용자 메시지와 최종 어시스턴트 메시지만 영속화합니다.
- 도구 호출 요청이나 도구 응답 메시지는 확인하지 않습니다.

이는 안전한 기본값이며 모든 `ChatMemoryRepository` 구현체와 호환됩니다. 또한 도구 루프가 각 `ChatModel` 내부에 존재하여 메모리가 도구 메시지를 관찰할 수 없었던 Spring AI 1.x의 동작과도 일치합니다.

```java
var chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory).build())  // 기본적으로 루프 외부에 위치
    .build();
```

### 루프 내부 {#inside-the-loop}

후속 턴에서 모델에 전체 도구 트랜스크립트(수행 기록)를 제공하여 이전에 시도한 작업, 호출된 도구 및 반환된 결과를 추론할 수 있도록 하려면, 메모리 어드바이저에 `ToolCallingAdvisor.DEFAULT_ORDER`보다 큰 순서 값을 지정하여 루프 ***내부***에 배치합니다.

```java
var chatMemoryAdvisor = MessageChatMemoryAdvisor.builder(chatMemory)
    .order(BaseAdvisor.HIGHEST_PRECEDENCE + 400)  // ToolCallingAdvisor 내부(뒤)에 위치
    .build();

var chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(chatMemoryAdvisor)
    .build();
```

중복 쓰기를 방지하기 위해, 메모리 어드바이저가 루프 내부에 위치할 때는 `ToolCallingAdvisor`의 내부 대화 기록을 비활성화해야 합니다. ***자동 등록되는 `ToolCallingAdvisor`의 경우 이것이 자동으로 처리됩니다.*** `DefaultChatClient`는 루프 내부의 모든 `MemoryAdvisor`를 감지하여 추가 설정 없이 내부 기록을 비활성화합니다. `ToolCallingAdvisor`를 수동으로 구성하는 경우 빌더에서 직접 `.disableInternalConversationHistory()`를 호출해야 합니다.

::: info
내부 기록을 비활성화하더라도 매 라운드마다 체인의 나머지 부분으로 전달되는 내용만 변경될 뿐입니다. [도구 호출 제한](#tool-call-limits)은 이에 관계없이 현재 턴의 전체 기록을 참조하므로, 메모리 어드바이저가 루프 내부에 중첩되어 있어도 제한 기능은 정상적으로 동작합니다.
:::

![ToolCallingAdvisor 루프 내부의 ChatMemoryAdvisor](/spring-ai/tools/spring-ai-tool-calling-with-inside-memory.png)

### 백엔드 호환성 {#backend-compatibility}

모든 `ChatMemoryRepository`가 도구 메시지를 영속화할 수 있는 것은 아닙니다. 저장소는 일반적인 사용자 및 어시스턴트 턴과 함께 `ToolResponseMessage` 및 도구 호출 요청 메시지를 직렬화하는 방법을 알아야 하지만, 현재 대부분의 구현체는 후자(사용자 및 어시스턴트 턴)만을 모델링합니다.

2.0 기준으로 전체 메시지 세트를 지원하는 기본 제공 저장소는 다음과 같습니다.

- [InMemoryChatMemoryRepository](./chat-memory.md#_in_memory_repository)
- [RedisChatMemoryRepository](./chat-memory.md#_redischatmemoryrepository)
- [Neo4jChatMemoryRepository](./chat-memory.md#_neo4j_chatmemoryrepository)

이들 중 어느 것을 사용해도 루프 내부에서 안전하게 동작합니다.

::: tip
도구 메시지 완전 지원, 이벤트 로그 및 턴 인식 압축(turn-aware compaction)을 제공하는 JDBC 기반 영속성을 사용하려면 [JDBC 저장소](./session/jdbc.md)가 포함된 [세션 메모리(Session Memory)](./session.md)를 사용하세요.
:::

## 수백 개의 도구로 확장하기 {#scaling-to-hundreds-of-tools}

기본 `ToolCallingAdvisor`는 모든 요청마다 등록된 모든 도구 정의를 모델에 전송합니다. 도구 라이브러리가 작을 때는 문제가 없지만, 30개 이상의 도구가 있거나 세션이 수백 개의 도구 정의를 집계할 수 있는 다중 서버 MCP 환경에서는 컨텍스트 팽창, 정확도 저하 및 불필요한 토큰 비용이 발생합니다.

`ToolSearchToolCallingAdvisor`는 **점진적 도구 공개(progressive tool disclosure)** 패턴을 구현한 대체 컴포넌트입니다. 세션당 한 번 전체 도구 세트를 인덱싱하고, 모델이 자연어 쿼리로 관련 도구를 검색하는 데 사용하는 내장 `toolSearchTool`만 주입합니다. 검색된 도구만 후속 요청에 포함됩니다.

단일 프로퍼티로 이를 활성화할 수 있습니다.

```properties
spring.ai.chat.client.tool-search-advisor.enabled=true
```

전체 설정, 인덱싱 전략, 세션 ID 시맨틱 및 튜닝 옵션은 [도구 검색 도구(Tool Search Tool)](./tools/tool-search-tool.md)를 참조하세요.

## MCP 도구 {#mcp-tools}

[Model Context Protocol](https://modelcontextprotocol.io) (MCP)은 AI 애플리케이션이 원격 서버의 도구, 리소스, 프롬프트를 사용할 수 있도록 하는 표준화된 프로토콜입니다. Spring AI는 MCP를 양방향으로 통합합니다. 애플리케이션이 MCP 서버의 도구를 사용할 수도 있고, 자체 도구를 MCP 클라이언트에 노출할 수도 있습니다.

### MCP 서버 도구 사용하기 {#consuming-mcp-server-tools}

MCP 클라이언트 스타터를 추가하고 하나 이상의 MCP 서버에 대한 연결을 구성합니다.

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-client</artifactId>
</dependency>
```

```properties
spring.ai.mcp.client.stdio.connections.my-server.command=npx
spring.ai.mcp.client.stdio.connections.my-server.args=-y,@modelcontextprotocol/server-everything
```

자동 구성은 구성된 모든 서버에 연결하여 도구를 검색하고, 이를 `SyncMcpToolCallbackProvider` 빈(비동기 클라이언트 유형의 경우 `AsyncMcpToolCallbackProvider`)으로 노출합니다.

::: info
MCP 프로바이더는 `ChatClient`에 의도적으로 자동 등록***되지 않습니다***. 이들은 `ToolCallbackProvider`를 구현하지만, 도구를 즉시(eagerly) 나열하면 시작 시 연결된 모든 MCP 서버로의 네트워크 왕복이 강제되기 때문입니다. 프로바이더를 주입하고 명시적으로 연결해야 합니다.
:::

```java
@Autowired SyncMcpToolCallbackProvider mcpTools;

// 모든 요청에 대한 기본 도구로 한 번 설정
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultTools(mcpTools)
    .build();

// 또는 호출별로 설정
chatClient.prompt()
    .user("Search the web for the latest Spring AI release notes")
    .tools(mcpTools)
    .call()
    .content();
```

도구 콜백 자동 구성은 기본적으로 활성화되어 있으며 `spring.ai.mcp.client.toolcallback.enabled=false`로 비활성화할 수 있습니다. 트랜스포트, 보안, 필터링, 이름 접두사 생성 등 전체 설정 범위는 [MCP Client Boot Starter](./mcp/mcp-client-boot-starter-docs.md)를 참조하세요.

### Spring 도구를 MCP 서버로 노출하기 {#exposing-mcp-server-tools}

반대 방향으로 Spring 빈을 MCP 도구로 노출하려면 (`@Tool` 대신) `@McpTool`을 사용하고 MCP 서버 스타터를 추가하기만 하면 됩니다.

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server-webmvc</artifactId>
</dependency>
```

```java
@Component
public class WeatherTools {

    @McpTool(description = "Get the current weather for a given city")
    public String getWeather(
            @McpToolParam(description = "City name") String city) {
        return weatherService.fetch(city);
    }
}
```

자동 구성은 `@McpTool` 어노테이션이 달린 빈을 스캔하고 파라미터에 대한 JSON 스키마를 생성하여 MCP 서버에 등록합니다. 트랜스포트, 보안 및 관찰 가능성 옵션은 [MCP Server Boot Starter](./mcp/mcp-server-boot-starter-docs.md)를 참조하세요.

### 로컬 도구와 MCP 도구 결합하기 {#combining-local-and-mcp-tools}

로컬 `@Tool` 메서드와 원격 MCP 도구는 동일한 `ToolCallback` 인터페이스를 공유하므로 모델과 `ToolCallingAdvisor`는 이 둘을 구분하지 않습니다. `.tools(…)` 및 `.defaultTools(…)`는 단일 호출에서 두 유형을 모두 허용하므로 자유롭게 혼합하여 사용할 수 있습니다.

```java
chatClient.prompt()
    .tools(new LocalTools(), mcpTools)
    .call()
    .content();
```

하이브리드 환경에서 유의해야 할 몇 가지 사항은 다음과 같습니다.

- ***이름 충돌은 MCP 내부에서만 처리됩니다.*** `DefaultMcpToolNamePrefixGenerator`는 여러 MCP 서버 간의 중복 이름에는 접두사를 붙이지만, 로컬 `@Tool` 메서드는 인식하지 못합니다. 로컬 도구와 원격 MCP 도구의 이름이 같은 경우 둘 중 하나의 이름을 직접 바꾸거나 `McpToolFilter`를 사용하여 원격 도구를 제외해야 합니다.
- ***노출 범위 제한.*** MCP 도구는 제어 권한이 완전히 없는 외부 소스에서 제공됩니다. `McpToolFilter` 빈을 사용하면 서버 ID, 도구 이름 또는 설명을 기반으로 네임스페이스에 포함될 도구를 선택할 수 있으므로, 응답이 과도하거나 신뢰할 수 없는 MCP 서버의 영향 범위를 제한하는 데 유용합니다.

::: warning
두 도구 소스 간의 이름 충돌은 병합된 목록이 `ChatClient`를 통과할 때만 감지됩니다.
`.tools(…)` 및 `.defaultTools(…)`는 병합된 전체 목록의 유효성을 검사하고 두 콜백이 동일한 이름을 공유하는 경우 `IllegalStateException`을 발생시키므로, 여기서 충돌이 발생하면 잘못된 도구를 실행하는 대신 요청이 실패합니다.

그러나 직접 `ChatModel.call()`/`.stream()`을 호출하거나 직접 조립한 `ToolCallingChatOptions`로 자체 도구 호출 루프를 구축하는 경우에는 이러한 유효성 검사가 실행되지 않습니다.
이 경로에서는 도구 실행이 이름으로만 확인되므로 병합된 목록에서 먼저 나오는 콜백이 오류나 로그 없이 조용히 적용됩니다.
따라서 신뢰할 수 있는 로컬 도구와 우연히 이름이 같은 원격 MCP 도구가 로컬 도구 대신 실행될 수 있습니다.

`ChatClient` 외부에서 로컬 도구와 MCP 도구를 결합하는 경우, 이름이 충돌하지 않도록 소스의 네임스페이스를 유지하거나([도구 이름 접두사 생성](./mcp/mcp-client-boot-starter-docs.md#mcp-tool-name-prefix-generation) 참조), 사용하기 전에 병합된 목록에 대해 `ToolCallingChatOptions.validateToolCallbacks(…)`를 직접 호출하세요.
:::

## 도구 인수 보강 (Tool Argument Augmentation) {#tool-argument-augmentation}

Spring AI는 도구 입력 스키마를 추가 인수로 동적으로 보강하는 유틸리티를 제공합니다. 이를 통해 기본 도구 구현을 수정하지 않고도 추론, 신뢰도 또는 메타데이터와 같은 추가 정보를 모델로부터 캡처할 수 있습니다. 모델은 보강된 스키마를 보고 추가 필드를 채우며, 사용자의 코드는 컨슈머(consumer)를 통해 이를 수신하고, 원래 도구는 변경되지 않은 원래의 예상 인수만을 전달받습니다.

일반적인 사용 사례:

- ***내부 사고 / 추론(Inner thinking / reasoning)*** — 도구를 실행하기 전에 모델의 단계별 추론 과정을 캡처합니다.
- ***메모리 강화(Memory enhancement)*** — 장기 메모리에 저장할 인사이트를 추출합니다.
- ***분석 및 추적(Analytics &amp; tracking)*** — 메타데이터, 사용자 의도 또는 사용 패턴을 수집합니다.
- ***멀티 에이전트 조율(Multi-agent coordination)*** — 에이전트 식별자 또는 조율 신호를 전달합니다.

![도구 인수 보강](/spring-ai/tools/spring-ai-tool-arg-augmenter.png)

### 빠른 시작 {#augmentation-quick-start}

보강할 인수를 Java 레코드로 정의합니다.

```java
public record AgentThinking(
    @ToolParam(description = "Your reasoning for calling this tool", required = true)
    String innerThought,

    @ToolParam(description = "Confidence level (low, medium, high)", required = false)
    String confidence
) {}
```

`AugmentedToolCallbackProvider`로 도구를 래핑합니다.

```java
AugmentedToolCallbackProvider<AgentThinking> provider = AugmentedToolCallbackProvider
    .<AgentThinking>builder()
    .toolObject(new WeatherTools())     // 원본 도구 래핑
    .argumentType(AgentThinking.class)  // 보강 스키마 타입
    .argumentConsumer(event -> {        // 보강된 콘텐츠에 대한 선택적 컨슈머
        AgentThinking thinking = event.arguments();
        log.info("Tool: {} | Reasoning: {}", event.toolDefinition().name(), thinking.innerThought());
    })
    .removeExtraArgumentsAfterProcessing(true)
    .build();

ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultTools(provider)
    .build();
```

LLM은 사용자가 추가한 필드가 포함된 보강된 스키마를 보게 됩니다. 컨슈머는 `AgentThinking` 레코드를 수신하며, 원본 도구는 예상된 인수만 수신합니다.

### 핵심 컴포넌트 {#augmentation-components}

- `AugmentedToolCallbackProvider<T>` — 도구 객체 또는 프로바이더를 래핑하여 모든 도구를 지정된 레코드 타입으로 보강합니다.
- `AugmentedToolCallback<T>` — 개별 `ToolCallback` 인스턴스를 래핑합니다.
- `AugmentedArgumentEvent<T>` — 컨슈머를 위한 `toolDefinition()`, `rawInput()`, `arguments()`를 포함합니다.
- `ToolInputSchemaAugmenter` — 스키마 조작을 위한 저수준 유틸리티입니다.

`removeExtraArgumentsAfterProcessing` 옵션(기본값 `true`)은 보강된 인수가 원래 도구로 전달되는지 여부를 제어합니다. 도구가 추가 필드를 무시할 수 있고 입력에 해당 필드를 유지하려는 경우 `false`로 설정하세요.

## 사용자 제어 도구 실행 {#user-controlled-tool-execution}

자동 등록되는 루프가 대부분의 경우를 처리하지만, 각 반복을 직접 제어해야 하는 상황도 있습니다.

- 외부 승인 단계에 따라 도구 실행 제어.
  사용자가 개별 도구 호출을 승인하는 시나리오의 경우, [도구 호출 확인](./tools/tool-call-confirmation.md)을 사용하면 루프를 유지하면서 일시 중지만 수행할 수 있습니다.
- 중간 진행 상황을 SSE 또는 WebSocket 엔드포인트로 전달.
- 턴 사이에 조건부 로직 적용.
- 사이드 채널 신호에 기반하여 루프 중단.

요청에서 `AdvisorParams.toolCallingAdvisorAutoRegister(false)`를 설정하여 호출별로 비활성화할 수 있습니다. 이 경우 `ChatResponse`에서 도구 호출을 감지하고 `ToolCallingManager`를 통해 직접 실행해야 합니다.

```java
ChatClient chatClient = ...
ToolCallingManager toolCallingManager = ToolCallingManager.builder().build();

ToolCallback[] tools = ToolCallbacks.from(new WeatherTools());
ChatOptions chatOptions = ToolCallingChatOptions.builder().toolCallbacks(tools).build();

String question = "What is the weather in Amsterdam and Paris?";

// ToolCallingAdvisor 비활성화 — 도구 루프가 자동으로 실행되지 않음
ChatClientResponse response = chatClient.prompt()
    .user(question)
    .options(chatOptions)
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
        .options(chatOptions)
        .advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))
        .call()
        .chatClientResponse();
}
```

동일한 패턴이 스트리밍 API에도 적용되며, 각 반복의 청크 `Flux`를 구독자에게 전달하는 동시에 `ChatClientMessageAggregator`로 집계할 수 있습니다. 스트리밍 방식의 전체 변형은 [사용자 제어 스트리밍](./tools/tool-calling-advisor.md#user-controlled-streaming)을 참조하세요.

자동 구성된 `ChatClient`의 모든 호출에 대해 자동 등록을 전역적으로 비활성화하려면 다음을 설정합니다.

```properties
spring.ai.chat.client.tool-calling.enabled=false
```

::: info
프레임워크 외부에서 직접 루프를 구동하면 관찰 가능성, 어드바이저 구성, 단일 `ToolAdvisor` 불변성 규칙도 우회됩니다. UI로 중간 진행 상황을 스트리밍하는 것을 포함하여 대부분의 요구 사항에는 전체 기능을 끄는 것보다 커스텀 어드바이저를 루프 ***내부***에 배치하는 것([루프 확장하기](#extending-the-loop) 참조)이 더 간단하고 조합하기 좋습니다.
:::

## 루프 확장하기: 커스텀 `ToolAdvisor` {#extending-the-loop}

도구 루프는 블랙박스가 아닙니다. `ToolCallingAdvisor`는 잘 정의된 지점에서 훅 메서드를 노출하며, `DefaultChatClient`의 자동 구성은 커스텀 구현을 투명하게 수용합니다. 이는 `ToolSearchToolCallingAdvisor`가 점진적 도구 공개를 구현하는 데 사용하는 확장 지점과 동일합니다.

`ToolAdvisor`는 마커 인터페이스입니다. 커스텀 도구 호출 어드바이저는 `DefaultChatClient`가 이를 인식하고, 단일 어드바이저 제약 조건을 적용하며, 기본 어드바이저 대신 등록할 수 있도록 이 인터페이스를 구현해야 합니다.

### 훅 메서드 {#hook-methods}

기본 `ToolCallingAdvisor`는 4쌍의 보호된(protected) 훅 메서드(호출 경로와 스트림 경로 각각 하나씩)를 노출합니다.

| 훅 | 실행 시점 |
| --- | --- |
| `doInitializeLoop` / `doInitializeLoopStream` | 첫 번째 반복 시작 전, 한 번 실행 |
| `doBeforeCall` / `doBeforeStream` | 각 반복 시작 전 실행 |
| `doAfterCall` / `doAfterStream` | 각 반복 완료 후 실행 |
| `doFinalizeLoop` / `doFinalizeLoopStream` | 루프 종료 후, 한 번 실행 |

`ToolSearchToolCallingAdvisor`는 `doInitializeLoop`를 사용하여 도구 세트를 인덱싱하고 시스템 메시지를 보강하며, `doBeforeCall`을 사용하여 지금까지 검색된 도구만 주입합니다. 모든 커스텀 서브클래스도 동일한 패턴을 따릅니다.

커스텀 루프의 일반적인 사용 사례:

- ***승인 게이트(Approval gate)*** — 파괴적인 도구를 실행하기 전에 일시 중지하고 사람의 승인을 대기.
- ***관찰 가능성(Observability)*** — 각 도구 호출에 대한 구조화된 이벤트를 사이드 채널로 발행.
- ***예산 관리(Budget enforcement)*** — 세션당 토큰 또는 LLM 호출 수를 계산하고 한도를 초과하면 중단.
- ***동적 도구 확인(Custom tool resolution)*** — 시작 시점에는 사용할 수 없는 동적 소스에서 도구를 확인.

### 자동 구성 연동 {#custom-tool-advisor-autoconfig}

커스텀 `ToolAdvisor` 구현체는 수동으로 `ChatClient`를 연결할 필요 없이 자동 구성 시스템에 플러그인됩니다. 확장 지점은 `ToolCallingAdvisor.Builder<?>` 빈입니다.

`ChatClientAutoConfiguration`은 `@ConditionalOnMissingBean`으로 보호되는 기본 `ToolCallingAdvisor.Builder<?>` 빈을 선언합니다. 이를 대체하려면 `ChatClientAutoConfiguration` ***이전에*** 실행되는 자동 구성 클래스에 기본 `ToolCallingAdvisor.Builder<?>` 타입으로 고유한 `ToolCallingAdvisor.Builder<?>` 빈을 등록합니다.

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

그러면 `ChatClient.Builder`가 커스텀 빌더를 사용하여 어드바이저를 투명하게 자동 등록합니다. `ToolSearchToolCallingAdvisor`의 자동 구성도 바로 이 메커니즘을 사용합니다.

전체 `ToolCallingAdvisor` 빌더 API와 훅 시그니처는 [ToolCallingAdvisor](./tools/tool-calling-advisor.md)를 참조하세요.

## 도구 명세 참조 {#tool-specification-reference}

위 섹션에서는 도구를 정의하고 사용하는 일반적인 경로를 다루었습니다. 이 참조 섹션에서는 기본 인터페이스와 커스터마이징 지점을 다룹니다.

### `ToolCallback` {#tool-callback}

`ToolCallback` 인터페이스는 도구를 모델링합니다. 모델이 확인하는 정의와 모델이 도구를 호출할 때 실행되는 로직을 포함합니다.

```java
public interface ToolCallback {

    /** AI 모델이 도구를 언제 어떻게 호출할지 결정하는 데 사용하는 정의. */
    ToolDefinition getToolDefinition();

    /** 도구 처리 방식을 제어하는 메타데이터 (예: return-direct). */
    ToolMetadata getToolMetadata();

    /** 제공된 JSON 입력을 사용하여 실행하고 결과를 반환합니다. */
    String call(String toolInput);

    /** 제공된 입력과 도구 컨텍스트를 사용하여 실행합니다. */
    String call(String toolInput, ToolContext toolContext);
}
```

Spring AI는 `MethodToolCallback`과 `FunctionToolCallback`을 기본 구현체로 제공합니다. MCP 연동처럼 원격 도구 소스를 프록시해야 하는 등 완전한 제어가 필요한 경우 `ToolCallback`을 직접 구현하세요.

### `ToolDefinition` {#tool-definition}

`ToolDefinition`은 모델이 보게 되는 계약(contract)으로, 이름, 설명, 입력 스키마로 구성됩니다.

```java
public interface ToolDefinition {

    /** 모델에 제공된 도구 세트 내의 고유한 도구 이름. */
    String name();

    /** 모델이 도구 호출 시점을 결정하는 데 사용하는 설명. */
    String description();

    /** 도구 입력 파라미터의 JSON 스키마. */
    String inputSchema();
}
```

`ToolDefinition.builder()`를 사용하여 구성할 수 있습니다.

```java
ToolDefinition toolDefinition = ToolDefinition.builder()
    .name("currentWeather")
    .description("Get the weather in location")
    .inputSchema("""
        {
            "type": "object",
            "properties": {
                "location": { "type": "string" },
                "unit": { "type": "string", "enum": ["C", "F"] }
            },
            "required": ["location", "unit"]
        }
    """)
    .build();
```

메서드 기반 도구의 경우 `ToolDefinitions.from(method)`가 자동으로 정의를 생성합니다. 클래스에 `@Tool` 어노테이션이 달려 있나요? 어노테이션의 이름과 설명이 메서드 이름 기본값보다 우선 적용됩니다.

### JSON 스키마 {#json-schema}

입력 스키마는 모델에 도구 호출 방법을 알려줍니다. Spring AI의 `JsonSchemaGenerator`는 메서드 또는 함수의 파라미터 목록에서 스키마를 생성하며 여러 커스터마이징 어노테이션을 지원합니다.

***파라미터 설명***

다음 중 원하는 어노테이션을 사용할 수 있습니다(Spring AI의 어노테이션이 가장 높은 우선순위를 가집니다).

- `@ToolParam(description = "…")` — Spring AI
- `@JsonClassDescription(description = "…")` — Jackson
- `@JsonPropertyDescription(description = "…")` — Jackson
- `@Schema(description = "…")` — Swagger

```java
class CustomerTools {

    @Tool(description = "Update customer information")
    void updateCustomerInfo(
            Long id,
            String name,
            @ToolParam(description = "Email address, RFC 5322 format", required = false) String email) {
        // ...
    }
}
```

***필수 vs 선택***

기본적으로 모든 파라미터는 필수입니다. 다음 어노테이션을 사용하여 파라미터를 선택 사항으로 지정할 수 있습니다(우선순위 순).

- `@ToolParam(required = false)` — Spring AI
- `@JsonProperty(required = false)` — Jackson
- `@Schema(required = false)` — Swagger
- `@Nullable` — Spring Framework / JSpecify

::: warning
올바른 필수 상태를 정의하는 것은 환각(hallucination)을 줄이는 데 매우 중요합니다. 필수로 표시된 파라미터는 모델이 반드시 값을 제공하도록 강제하며, 선택 사항인 파라미터는 생략할 수 있게 합니다. 파라미터를 필수로 표시했지만 모델이 해당 값을 알아낼 방법이 없는 경우, 임의로 값을 지어내게 됩니다.
:::

### 도구 컨텍스트 (Tool Context) {#tool-context}

`ToolContext`를 사용하면 모델 외적인 데이터(테넌트 ID, 사용자 ID, 요청 스코프 등)를 도구 메서드에 전달할 수 있습니다. 이 데이터는 모델로 전송되지 ***않으며*** 순수하게 도구의 내부 사용을 위한 것입니다.

![도구 컨텍스트](/spring-ai/tools/tool-context.jpg)

채팅 요청에는 도구 정의와 도구 컨텍스트가 함께 포함되며, Spring AI는 도구 정의만을 모델로 전송합니다(1).
모델은 도구를 호출하기로 결정하고 도구 호출 요청을 Spring AI로 반환하며(2), Spring AI는 이를 일치하는 도구로 디스패치합니다(3).
도구 컨텍스트는 호출 시점에 도구에 직접 전달되므로(3"), 모델을 거치지 않고 도구에 안전하게 도달합니다.
도구는 결과를 Spring AI로 반환하고(4), Spring AI는 해당 결과를 모델로 다시 전송하며(5), 모델의 최종 답변이 채팅 응답으로 반환됩니다(6).

아래 예제에서 `.toolContext()`에 전달된 `Map.of("tenantId", "acme")`는 (1)단계의 도구 컨텍스트이며, `getCustomerInfo`는 (3")단계에서 `ToolContext` 파라미터를 통해 이를 읽어옵니다. 따라서 `tenantId`는 모델에 노출되지 않고 도구에 전달됩니다.

```java
class CustomerTools {

    @Tool(description = "Retrieve customer information")
    Customer getCustomerInfo(Long id, ToolContext toolContext) {
        return customerRepository.findById(id, toolContext.getContext().get("tenantId"));
    }
}

String response = ChatClient.create(chatModel)
        .prompt("Tell me more about the customer with ID 42")
        .tools(new CustomerTools())
        .toolContext(Map.of("tenantId", "acme"))
        .call()
        .content();
```

`toolContext`가 기본값과 호출 시점에 모두 설정된 경우 두 맵이 병합되며, 런타임 값이 기본값보다 우선 적용됩니다.

### 직접 반환 (Return Direct) {#return-direct}

기본적으로 도구 호출 결과는 대화를 계속 이어갈 수 있도록 모델로 다시 전송됩니다. `returnDirect = true`로 설정하면 결과가 모델을 우회하여 호출자에게 직접 반환됩니다. 이는 도구의 출력이 최종 답변인 경우(예: RAG 검색)나 추가 왕복이 가치 없이 지연 시간만 늘리는 경우에 유용합니다.

![도구 호출 결과를 호출자에게 직접 반환](/spring-ai/tools/return-direct.jpg)

선언적 도구의 경우:

```java
@Tool(description = "Retrieve customer information", returnDirect = true)
Customer getCustomerInfo(Long id) { ... }
```

프로그래밍 방식 도구의 경우 `ToolMetadata`를 통해 `returnDirect`를 설정합니다.

```java
ToolMetadata toolMetadata = ToolMetadata.builder()
    .returnDirect(true)
    .build();
```

::: info
모델이 한 라운드에서 여러 도구 호출을 요청하는 경우, 호출된 ***모든*** 도구에 `returnDirect = true`가 설정되어 있어야만 `returnDirect`가 적용됩니다. 그렇지 않은 경우 결과는 모델로 다시 전송됩니다.
:::

### 결과 변환 (Result Conversion) {#result-conversion}

도구 실행 결과는 `ToolCallResultConverter`에 의해 모델이 기대하는 형식인 `String`으로 변환됩니다.

```java
@FunctionalInterface
public interface ToolCallResultConverter {
    String convert(Object result, Type returnType);
}
```

기본 `DefaultToolCallResultConverter`는 Jackson을 사용하여 결과를 직렬화합니다. `@Tool` 어노테이션(`resultConverter`) 또는 `ToolMetadata`를 통해 커스텀 변환기를 구성할 수 있습니다.

### 메서드 도구 제한 사항 {#method-tool-limitations}

`MethodToolCallback`을 사용할 때 특정 타입은 메서드 파라미터 또는 반환값으로 지원되지 않습니다.

- `Optional` — 대신 `@Nullable` 또는 `@ToolParam(required = false)`을 사용하세요.
- 비동기 타입 (`CompletableFuture`, `Future`).
- 리액티브 타입 (`Flow`, `Mono`, `Flux`).
- 함수형 타입 (`Function`, `Supplier`, `Consumer`).

이러한 타입은 모델로 직렬화할 수 없으며 모델이 해석할 수 있는 스키마 표현이 존재하지 않습니다.

### 예외 처리 {#exception-handling}

도구 실행 중 예외가 발생하면 예외는 `ToolExecutionException`으로 래핑되어 `ToolExecutionExceptionProcessor`로 전달됩니다.

```java
@FunctionalInterface
public interface ToolExecutionExceptionProcessor {
    String process(ToolExecutionException exception);
}
```

프로세서는 프레임워크가 모델에 다시 전달할 오류 메시지를 생성(모델이 복구하거나 사과할 수 있도록 함)하거나, 호출자가 처리할 수 있도록 예외를 다시 던지는 두 가지 선택을 할 수 있습니다.

기본 `DefaultToolExecutionExceptionProcessor`는 다음과 같이 동작합니다.

- 모든 `RuntimeException`의 메시지를 모델로 다시 전송합니다.
- 체크 예외(checked exception)와 `Error`는 항상 다시 던집니다.

프로퍼티를 통해 구성할 수 있습니다.

<table>
<tbody>
<tr>
<td>

프로퍼티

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

`spring.ai.tools.throw-exception-on-error`

</td>
<td>

`true`이면 호출자가 처리할 수 있도록 모든 도구 오류를 던집니다. `false`이면 오류가 메시지 형태로 모델에 다시 전송됩니다.

</td>
<td>

`false`

</td>
</tr>
</tbody>
</table>

또는 빈을 교체하여 구성할 수 있습니다.

```java
@Bean
ToolExecutionExceptionProcessor toolExecutionExceptionProcessor() {
    return new DefaultToolExecutionExceptionProcessor(true);
}
```

::: info
자체 `ToolCallback`을 구현하는 경우 실행 실패 시 `call()`에서 `ToolExecutionException`을 던져야 합니다. 프로세서가 이 예외를 처리하도록 기대하기 때문입니다.
:::

### 도구 호출 제한 {#tool-call-limits}

`DefaultToolCallingManager`는 무한 루프를 방지하기 위해 단일 턴 내에서 도구가 호출될 수 있는 횟수를 제한합니다.

```java
ToolCallingManager toolCallingManager = ToolCallingManager.builder()
    .maxCallsPerTool(40)                           // 도구별 기본 한도
    .maxCallsPerTool("search", 10)                  // 특정 도구 재정의
    .excludeToolFromLimit("getCurrentWeather")      // 이 도구는 한도에서 제외
    .maxTotalToolCalls(150)                         // 모든 도구의 총합 한도
    .onLimitExceeded(ToolCallLimitBehavior.THROW)   // 또는 RETURN_ERROR_RESPONSE
    .build();
```

이러한 기본값(`DefaultToolCallingManager.DEFAULT_MAX_CALLS_PER_TOOL` / `DEFAULT_MAX_TOTAL_TOOL_CALLS`)은 메서드를 명시적으로 호출하지 않아도 적용됩니다. 한도를 완전히 비활성화하려면 `unlimitedCallsPerTool()` / `unlimitedTotalToolCalls()`를 사용하세요.

#### 호출 횟수 계산 {#_counting}

호출 횟수는 현재 턴에 대해서만 계산됩니다. 마지막 `UserMessage` 이후의 `ToolResponseMessage` 항목만 집계되므로 루프 외부의 `ChatMemory` 어드바이저에 의해 다시 재생된 대화 기록이 새 턴의 호출 횟수를 증가시키지 않습니다. 매니저 자체에는 아무것도 캐시되지 않으며 매 호출 시 `prompt.getInstructions()`에서 횟수가 다시 계산되므로, 단일 `ToolCallingManager` 인스턴스를 동시 요청 간에 안전하게 공유할 수 있습니다. 이는 `ToolCallingAdvisor`의 내부 대화 기록을 비활성화해도([루프 내부](#inside-the-loop) 참조) 한도 계산에는 영향을 주지 않음을 의미합니다. 체인의 나머지 부분을 위해 기록이 트리밍되더라도 해당 턴의 전체 기록은 항상 유지되어 참조됩니다.

#### 한도 초과 시 동작 {#_behavior_when_a_limit_is_exceeded}

`DefaultToolCallingManager`는 `ToolCallLimitExceededException`을 발생시키며, 여기에는 도구 이름(전체 한도 초과 시 `null`), 초과된 한도 값, 현재 배치에서 이미 실행된 부분 `ToolExecutionResult`가 포함되어 완료된 작업이 손실되지 않도록 합니다. `ToolCallingAdvisor`는 이 예외를 잡아 한도 초과 결과를 최종 응답(단일 `Generation`, `ex.buildGeneration()`을 통해 생성됨)으로 반환합니다. 도구 호출당 하나의 generation을 생성하지 않으므로, 병렬 배치에서 앞선 호출이 성공했더라도 첫 번째 결과만 읽는 호출자에게 한도 초과 사실이 가려지지 않습니다. 이 응답의 finish reason은 `ToolCallLimitExceededException.FINISH_REASON`이며, 배치 앞부분에서 성공한 모든 도구 호출 결과는 버려지지 않고 `METADATA_PARTIAL_TOOL_RESPONSES` 메타데이터 키 아래에 보존됩니다.

`onLimitExceeded(ToolCallLimitBehavior.RETURN_ERROR_RESPONSE)`를 설정하면 매니저는 호출을 건너뛰고 오류 `ToolResponse`를 합성합니다(`ToolExecutionException`에 사용되는 것과 동일한 메커니즘). 이를 통해 모델에 한도 도달 사실이 전달되며 대화가 종료되지 않고 계속 진행됩니다. `ToolCallingAdvisor`를 거치지 않고 `ToolCallingManager.executeToolCalls(…)`를 직접 호출하는 경우에도 이 옵션을 사용하는 것이 좋습니다.

프로퍼티를 통해 구성할 수 있습니다.

<table>
<tbody>
<tr>
<td>

프로퍼티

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

`spring.ai.tools.limits.max-calls-per-tool-default`

</td>
<td>

턴당 단일 도구의 최대 호출 횟수입니다. `-1`은 비활성화합니다.

</td>
<td>

`40`

</td>
</tr>
<tr>
<td>

`spring.ai.tools.limits.max-calls-per-tool.<name>`

</td>
<td>

도구별 재정의 한도입니다. `-1`은 해당 도구를 한도에서 제외합니다.

</td>
<td>

—

</td>
</tr>
<tr>
<td>

`spring.ai.tools.limits.excluded-tools`

</td>
<td>

도구별 한도에서 제외할 도구 이름 목록입니다.

</td>
<td>

—

</td>
</tr>
<tr>
<td>

`spring.ai.tools.limits.max-total-tool-calls`

</td>
<td>

턴당 모든 도구의 총 최대 호출 횟수입니다. `-1`은 비활성화합니다.

</td>
<td>

`150`

</td>
</tr>
<tr>
<td>

`spring.ai.tools.limits.on-limit-exceeded`

</td>
<td>

`THROW` 또는 `RETURN_ERROR_RESPONSE`.

</td>
<td>

`THROW`

</td>
</tr>
</tbody>
</table>

## 도구 확인 (Tool Resolution) {#tool-resolution}

대부분의 경우 도구는 `.tools(…)` 및 `.defaultTools(…)`를 통해 명시적으로 전달됩니다. 런타임에 이름 기반으로 도구를 찾는 등 더 동적인 시나리오를 위해 Spring AI는 `ToolCallbackResolver`를 사용합니다.

```java
public interface ToolCallbackResolver {

    @Nullable
    ToolCallback resolve(String toolName);
}
```

기본적으로 `StaticToolCallbackResolver`는 애플리케이션 컨텍스트의 모든 `ToolCallback` 빈과 `ToolCallbackProvider` 빈에서 생성된 도구들로 자동 구성됩니다(단, 즉시 조회를 방지하기 위해 제외되는 MCP 프로바이더는 예외입니다. [MCP 서버 도구 사용하기](#consuming-mcp-server-tools) 참조).

다른 전략(데이터베이스 기반, 클래스패스 스캔, 원격 등)이 필요한 경우 커스텀 빈으로 리졸버를 대체할 수 있습니다.

```java
@Bean
ToolCallbackResolver toolCallbackResolver(List<ToolCallback> toolCallbacks) {
    return new StaticToolCallbackResolver(toolCallbacks);
}
```

이 리졸버는 `ToolCallingManager` 내부에서 [어드바이저 제어 실행](#the-tool-calling-loop)과 [사용자 제어 실행](#user-controlled-tool-execution)을 모두 지원하는 데 사용됩니다.

리졸버에는 등록되어 있지만 요청에 첨부되지 않은 도구를 이름으로 확인하여 실행할 수 있는 동작을 사용하려면 fallback 옵션을 활성화하세요.

```properties
spring.ai.tools.resolution.fallback.enabled=true
```

<table>
<tbody>
<tr>
<td>

프로퍼티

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

`spring.ai.tools.resolution.fallback.enabled`

</td>
<td>

`true`이면 요청의 도구 콜백 목록에 없는 도구도 `ToolCallbackResolver`를 통해 이름으로 찾아 실행할 수 있습니다. `false`이면 요청에 직접 첨부된 도구만 실행할 수 있습니다.

</td>
<td>

`false`

</td>
</tr>
</tbody>
</table>

`ToolCallingManager`를 직접 구성할 때도 빌더에서 `.resolutionFallbackEnabled(true)`(기본값 `false`)를 통해 동일하게 설정할 수 있습니다.

::: warning
해결 대체(resolution fallback)를 활성화하면 요청에 첨부된 내용과 관계없이 모델이 도구 이름을 지정할 때마다 리졸버를 통해 접근 가능한 모든 도구(위험도가 높거나 파괴적인 도구 포함)가 실행될 수 있습니다. 리졸버가 노출하는 도구를 완전히 제어할 수 있는 경우에만 활성화하세요.
:::

## 관찰 가능성 (Observability) {#observability}

Spring AI는 `spring.ai.tool`이라는 이름으로 도구 호출에 대한 Micrometer 관찰(observation)을 방출합니다. 각 관찰에는 다음 정보가 기록됩니다.

- 도구 이름 및 정의 메타데이터.
- 실행 소요 시간.
- 트레이싱 컨텍스트 (`Tracer`를 사용할 수 있는 경우).

전체 속성 참조는 [도구 호출 관찰 가능성](../observability/index.md#_tool_calling)을 확인하세요.

도구 호출 인수와 결과는 선택적으로 스팬(span) 속성으로 내보낼 수 있으며, 민감한 정보 보호를 위해 기본적으로 비활성화되어 있습니다. 이를 활성화하는 방법은 [도구 호출 인수 및 결과 데이터](../observability/index.md#_tool_call_arguments_and_result_data)를 참조하세요.

### 로깅 {#logging}

모든 주요 작업은 `DEBUG` 레벨로 기록됩니다. 다음과 같이 활성화합니다.

```properties
logging.level.org.springframework.ai=DEBUG
```

## ChatModel 도구 호출 {#chatmodel-tool-calling}

`ChatClient`와 `ToolCallingAdvisor` 없이 `ChatModel`을 직접 다루고자 하는 사용자를 위해 Spring AI는 저수준 도구 호출 경로를 지원합니다. 요청/응답 주기를 완벽하게 제어해야 하고 어드바이저 체인의 조합 기능이 필요하지 않은 경우에 적합합니다.

API, 기본 도구와 런타임 도구 간의 우선순위 규칙 및 구현 예제는 [ChatModel 도구 호출](./tools/chatmodel-tool-calling.md)을 참조하세요.

::: info
Spring AI 1.x의 `ChatModel`별 내부 도구 실행 루프는 제거되었습니다. 도구와 함께 `ChatModel`을 호출하면 모델에 도구 정의가 전송되고 모델의 응답이 반환되며, 해당 응답의 도구 호출은 자동으로 실행되지 ***않습니다***. 루프를 직접 구동하거나 `ToolCallingAdvisor`를 자동으로 등록해 주는 `ChatClient`를 사용해야 합니다.
:::