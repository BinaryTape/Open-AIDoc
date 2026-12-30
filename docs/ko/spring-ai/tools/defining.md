---
title: "도구 정의하기"
---

# 도구 정의하기 {#_title}

## 도구 정의하기 {#defining-tools}

Spring AI는 가장 높은 수준의 추상화부터 가장 명시적인 방식까지, 세 가지 도구 정의 방법을 제공합니다.

| 스타일 | 사용 시점 | 섹션 |
| --- | --- | --- |
| 선언적 `@Tool` | 메서드를 직접 소유하고 있고 최소한의 코드(ceremony)만 작성하고 싶을 때 | [선언적 방식](#declarative-tool) |
| `MethodToolCallback` | 메서드 기반 도구를 프로그래밍 방식으로 제어해야 할 때 | [프로그래밍 방식: 메서드](#method-tool-callback) |
| `FunctionToolCallback` | `Function` / `Supplier` / `Consumer` 람다 또는 메서드 참조를 노출하고 싶을 때 | [프로그래밍 방식: 함수](#function-tool-callback) |

세 가지 방식 모두 동일한 루프를 통해 처리되는 `ToolCallback` 인스턴스를 생성합니다.
스타일을 자유롭게 조합하여 사용할 수도 있습니다.

### 선언적 방식: `@Tool` {#declarative-tool}

public, package-private, private, static, 인스턴스 여부에 관계없이 모든 메서드에 `@Tool`을 지정할 수 있습니다.

```java
class WeatherTools {

    @Tool(description = "Get the current weather for a given city")
    public String getWeather(String city) {
        return weatherService.fetch(city);
    }
}
```

`@Tool` 애너테이션은 다음 속성들을 지원합니다.

- `name` — 도구의 이름입니다.
  기본값은 메서드 이름입니다.
  모델에 제공되는 도구 세트 내에서 고유해야 합니다.
- `description` — 도구가 수행하는 작업과 도구를 사용할 시점입니다.
  지정하는 것을 강력히 권장합니다. 설명이 없으면 메서드 이름이 기본 설명으로 사용되는데, 이는 모델에 도구를 호출할 타이밍을 알려주기에 불충분한 경우가 많습니다.
- `returnDirect` — 결과를 모델로 다시 전달하는 대신 호출자에게 직접 반환할지 여부입니다.
  [결과 직접 반환(Return Direct)](./reference.md#return-direct)을 참고하세요.
- `requiresConfirmation` — 도구 호출이 실행되기 전에 도구 호출 루프를 일시 중지하여 사용자가 이를 승인하거나 거부할 수 있도록 합니다.
  [도구 호출 확인(Tool Call Confirmation)](./confirmation.md)을 참고하세요.
- `resultConverter` — 사용할 `ToolCallResultConverter`입니다.
  [결과 변환(Result Conversion)](./reference.md#result-conversion)을 참고하세요.

::: info
AOT 컴파일(GraalVM native image)의 경우, `@Tool` 메서드를 포함하는 클래스는 Spring 빈(예: `@Component`)이어야 합니다.
그렇지 않은 경우 클래스에 `@RegisterReflection(memberCategories = MemberCategory.INVOKE_DECLARED_METHODS)`를 지정해야 합니다.
:::

개별 매개변수를 설명하려면 `@ToolParam`을 추가하세요.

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

기본적으로 모든 매개변수는 필수(required)입니다.
`@ToolParam(required = false)` 또는 `@Nullable`을 사용하면 매개변수를 선택 사항(optional)으로 설정할 수 있습니다.
전체 스키마 커스터마이징 옵션은 [JSON Schema](./reference.md#json-schema)를 참고하세요.

### 프로그래밍 방식: `MethodToolCallback` {#method-tool-callback}

소스 클래스를 직접 수정할 수 없거나 런타임에 동적으로 도구 정의를 구성해야 하는 등 동적 도구 등록이 필요한 경우에는 `MethodToolCallback`을 사용하세요.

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

`toolObject`는 인스턴스 메서드의 경우 필수이며, static 메서드의 경우 선택 사항입니다.
전체 빌더 API는 [도구 사양 참조(Tool Specification Reference)](./reference.md#tool-specification-reference)를 확인하세요.

### 프로그래밍 방식: `FunctionToolCallback` {#function-tool-callback}

람다 및 메서드 참조를 포함하여 `Function`, `Supplier`, `Consumer`, 또는 `BiFunction` 기반의 도구인 경우에는 `FunctionToolCallback`을 사용하세요.

```java
FunctionToolCallback callback = FunctionToolCallback.builder("currentWeather", weatherService::getWeather)
    .description("Get the weather in location")
    .inputType(WeatherRequest.class)
    .build();
```

팩토리 메서드는 이름과 함수 참조를 받습니다.
빌더에서는 설명과 입력 타입(JSON 스키마 생성에 사용됨)을 설정합니다.

### `ToolCallback` 빈 {#tool-callback-beans}

도구를 `ToolCallback` 빈으로 한 번 정의해 두면 필요한 곳에 주입한 뒤 `.tools(…)`로 전달할 수 있습니다.
또한 Spring AI는 [도구 리졸루션(resolution fallback)](./reference.md#tool-resolution)이 활성화되어 있을 때 이름으로 도구를 확인할 수 있도록 `ToolCallback` 빈을 `ToolCallbackResolver`에 등록합니다.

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

빈을 주입하여 `ChatClient`에 전달합니다.

```java
@Autowired ToolCallback currentWeather;

ChatClient.create(chatModel)
    .prompt("What's the weather in Copenhagen?")
    .tools(currentWeather)
    .call()
    .content();
```

::: info
Spring AI 2.0에서는 `toolNames(&#8230;&#8203;)`를 통해 순수 `Function` 빈을 이름으로 확인하던 `SpringBeanToolCallbackResolver` 패턴이 제거되었습니다.
이제 도구는 명시적인 `ToolCallback` 빈으로 등록해야 합니다.
[1.x에서 2.0으로 도구 호출 업그레이드하기](../upgrading/spring-ai-2-0.md#tool-calling-1x-to-2x)를 참고하세요.
:::

## ChatClient에 도구 전달하기 {#passing-tools}

`ChatClient`는 도구를 제공하기 위한 두 가지 메서드를 지원합니다.

```java
// 호출 단위(Per call) — 해당 단일 요청에만 도구를 사용할 수 있음
chatClient.prompt(...)
    .tools(new WeatherTools(), currentWeather)
    .call();

// 기본값(Defaults) — 이 클라이언트에서 생성되는 모든 요청에서 도구를 사용할 수 있음
ChatClient client = ChatClient.builder(chatModel)
    .defaultTools(new WeatherTools(), currentWeather)
    .build();
```

두 메서드 모두 ***이종 타입(heterogeneous)***을 지원합니다. 즉, `@Tool` 애너테이션이 추가된 POJO 인스턴스, `ToolCallback` 인스턴스, `ToolCallbackProvider` 인스턴스뿐만 아니라 이들의 배열이나 컬렉션도 허용합니다.
단일 호출 내에서 여러 스타일을 조합하여 사용할 수 있습니다.

호출 단위의 `.tools(…)`는 클라이언트의 기본값에 도구를 ***추가(append)***하며 대체하지는 않습니다.
모델에 최종 전달되는 도구 목록은 `.defaultTools(…)`와 호출 지점에서 추가된 모든 `.tools(…)`의 합집합입니다.

::: warning
기본 도구(Default tools)는 동일한 `ChatClient.Builder`로 생성된 모든 요청에서 공유됩니다.
항상 사용 가능해야 하는 도구에는 유용하지만, 부주의하게 사용할 경우 위험할 수 있습니다. 위험도가 높은 도구나 파괴적인(destructive) 도구는 일반적으로 기본값이 아닌 호출 단위로 추가해야 합니다.
:::

::: info
기반 `ChatModel`의 `ToolCallingChatOptions.toolCallbacks(&#8230;&#8203;)`를 통해 등록된 도구는 요청 수준의 도구 목록에 의해 ***재정의(override)***됩니다.
우선순위 규칙에 대한 자세한 내용은 [ChatModel 도구 호출](./chatmodel.md)을 참고하세요.
:::