---
title: "도구 명세 레퍼런스"
---

# 도구 명세 레퍼런스 {#_title}

## 도구 명세 레퍼런스 {#tool-specification-reference}

[도구 정의](./defining.md)에서는 도구를 정의하고 사용하는 일반적인 방법을 다룹니다.
이 레퍼런스 문서에서는 기본 인터페이스와 커스터마이징 지점을 다룹니다.

### `ToolCallback` {#tool-callback}

`ToolCallback` 인터페이스는 도구를 모델링합니다. 모델이 확인하는 정의와 모델이 도구를 호출할 때 실행되는 로직을 전달합니다.

```java
public interface ToolCallback {

    /** AI 모델이 도구를 호출할 시점과 방법을 결정하는 데 사용하는 정의입니다. */
    ToolDefinition getToolDefinition();

    /** 도구 처리 방식을 제어하는 메타데이터입니다(예: return-direct). */
    ToolMetadata getToolMetadata();

    /** 제공된 JSON 입력을 사용하여 실행하고 결과를 반환합니다. */
    String call(String toolInput);

    /** 제공된 입력과 도구 컨텍스트를 사용하여 실행합니다. */
    String call(String toolInput, ToolContext toolContext);
}
```

Spring AI는 기본 구현체로 `MethodToolCallback` 및 `FunctionToolCallback`을 제공합니다.
전체적인 제어가 필요한 경우(예: MCP 통합처럼 원격 도구 소스를 프록시해야 하는 경우) `ToolCallback`을 직접 구현하세요.

### `ToolDefinition` {#tool-definition}

`ToolDefinition`은 모델이 보게 되는 계약(이름, 설명, 입력 스키마)입니다.

```java
public interface ToolDefinition {

    /** 모델에 제공되는 도구 세트 내에서 유일한 도구 이름입니다. */
    String name();

    /** 모델이 도구를 호출할 시점을 결정하는 데 사용하는 설명입니다. */
    String description();

    /** 도구 입력 매개변수의 JSON 스키마입니다. */
    String inputSchema();
}
```

`ToolDefinition.builder()`를 사용하여 빌드할 수 있습니다.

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

메서드 기반 도구의 경우, `ToolDefinitions.from(method)`가 자동으로 정의를 생성합니다.
메서드의 `@Tool` 애너테이션에 지정된 이름과 설명은 기본값인 메서드 이름을 재정의(override)합니다.

### JSON 스키마 {#json-schema}

입력 스키마는 모델에게 도구를 호출하는 방법을 알려줍니다.
Spring AI의 `JsonSchemaGenerator`는 메서드 또는 함수의 매개변수 목록으로부터 스키마를 생성하며, 여러 커스터마이징 애너테이션을 지원합니다.

***매개변수 설명***

다음 중 원하는 것을 사용할 수 있습니다(Spring AI의 애너테이션이 가장 높은 우선순위를 갖습니다).

- `@ToolParam(description = "…")` — Spring AI
- `@JsonPropertyDescription("…")` — Jackson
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

***필수(Required) vs 선택(Optional)***

기본적으로 모든 매개변수는 필수입니다.
다음 방법을 통해 매개변수를 선택 사항으로 설정할 수 있습니다(우선순위 순).

- `@ToolParam(required = false)` — Spring AI
- `@JsonProperty(required = false)` — Jackson; `required` 속성이 없는 `@JsonProperty` 또한 매개변수를 선택 사항으로 만듭니다. Jackson의 기본값이 `false`이기 때문입니다.
- `@Schema(requiredMode = Schema.RequiredMode.NOT_REQUIRED)` — Swagger; 기본 모드인 `AUTO`는 필수로 간주됩니다.
- `@Nullable` — Spring Framework / JSpecify

::: warning
올바른 필수 여부를 정의하는 것은 환각(hallucination)을 줄이는 데 매우 중요합니다.
필수로 표시된 매개변수는 모델이 반드시 값을 제공하도록 강제하며, 선택 매개변수는 생략할 수 있도록 합니다.
매개변수를 필수로 표시했으나 모델이 해당 값을 확인할 방법이 없는 경우, 모델은 값을 지어내게 됩니다.
:::

### 도구 컨텍스트 (Tool Context) {#tool-context}

`ToolContext`를 사용하면 모델과 무관한 데이터(테넌트 ID, 사용자 ID, 요청 스코프 등)를 도구 메서드에 전달할 수 있습니다.
이 데이터는 모델로 전송되지 **않으며**, 순수하게 도구의 내부 용도로만 사용됩니다.

![Tool Context](/spring-ai/tools/tool-context.jpg)

채팅 요청에는 도구 정의와 도구 컨텍스트가 함께 포함되며, Spring AI는 도구 정의만 모델로 전송합니다 (1).
모델은 도구 호출을 결정하고 도구 호출 요청을 Spring AI에 반환하며 (2), Spring AI는 이를 일치하는 도구로 디스패치합니다 (3).
도구 컨텍스트는 호출 시점에 도구로 직접 전달되므로 (3"), 모델을 거치지 않고 도구에 도달합니다.
도구는 결과를 Spring AI로 반환하고 (4), Spring AI는 해당 결과를 다시 모델로 보냅니다 (5). 그리고 모델의 최종 응답이 채팅 응답으로 반환됩니다 (6).

아래 예제에서 `.toolContext()`에 전달된 `Map.of("tenantId", "acme")`는 (1) 단계의 도구 컨텍스트이며, `getCustomerInfo`는 (3") 단계에서 `ToolContext` 매개변수를 통해 이를 읽어옵니다. 따라서 `tenantId`는 모델에 노출되지 않고 도구에 전달됩니다.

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

`toolContext`가 기본값과 호출 시점에 모두 설정된 경우 두 맵이 병합되며, 런타임 값이 기본값보다 우선합니다.

### 직접 반환 (Return Direct) {#return-direct}

기본적으로 도구 호출의 결과는 대화를 이어갈 수 있도록 모델로 다시 전송됩니다.
`returnDirect = true`로 설정하면 결과가 모델을 우회하여 호출자에게 직접 반환됩니다. 도구의 출력이 최종 답변인 경우(예: RAG 검색)에 유용하며, 불필요한 추가 왕복(round-trip)으로 인한 지연 시간을 방지할 수 있습니다.

![도구 호출 결과를 호출자에게 직접 반환하기](/spring-ai/tools/return-direct.jpg)

선언적 도구의 경우:

```java
@Tool(description = "Retrieve customer information", returnDirect = true)
Customer getCustomerInfo(Long id) { ... }
```

프로그래밍 방식 도구의 경우, `ToolMetadata`를 통해 `returnDirect`를 설정합니다.

```java
ToolMetadata toolMetadata = ToolMetadata.builder()
    .returnDirect(true)
    .build();
```

::: info
모델이 단일 라운드에서 여러 도구 호출을 요청하는 경우, 호출된 **모든** 도구의 `returnDirect = true`인 경우에만 `returnDirect`가 적용됩니다.
그렇지 않은 경우 결과는 모델로 다시 전송됩니다.
:::

### 결과 변환 (Result Conversion) {#result-conversion}

도구 결과는 `ToolCallResultConverter`에 의해 `String`(모델이 기대하는 형식)으로 변환됩니다.

```java
@FunctionalInterface
public interface ToolCallResultConverter {
    String convert(Object result, Type returnType);
}
```

기본 `DefaultToolCallResultConverter`는 Jackson을 사용하여 결과를 직렬화합니다.
`@Tool` 애너테이션(`resultConverter`)이나 `MethodToolCallback` 및 `FunctionToolCallback` 빌더의 `toolCallResultConverter(…)`를 통해 커스텀 변환기를 구성할 수 있습니다.
기본 변환기는 `void` 메서드에 대해 `"Done"`을 반환하고, `RenderedImage`에 대해서는 Base64로 인코딩된 PNG가 포함된 JSON 객체를 반환합니다.

### 메서드 도구 제한 사항 {#method-tool-limitations}

`MethodToolCallbackProvider`는 함수형 타입(`Function`, `Supplier`, `Consumer`)을 반환하는 `@Tool` 메서드를 무시하고 경고 로그를 남깁니다.

Spring AI는 `Optional`, 비동기 타입(`CompletableFuture`, `Future`) 또는 리액티브 타입(`Flow`, `Mono`, `Flux`)의 래핑을 해제하지 않으므로 매개변수 및 반환 타입으로 사용하지 마십시오.
`Optional` 대신 `@Nullable` 또는 `@ToolParam(required = false)`을 사용하고, Future나 Publisher 대신 값 자체를 직접 반환하세요.

### 예외 처리 (Exception Handling) {#exception-handling}

도구에서 예외가 발생하면 예외가 `ToolExecutionException`으로 래핑되어 `ToolExecutionExceptionProcessor`로 전달됩니다.

```java
@FunctionalInterface
public interface ToolExecutionExceptionProcessor {
    String process(ToolExecutionException exception);
}
```

프로세서는 두 가지 선택을 할 수 있습니다. 프레임워크가 모델에 다시 전달할 오류 메시지를 생성하거나(모델이 복구하거나 사과할 수 있도록 함), 호출자가 처리할 수 있도록 예외를 다시 던지는(re-throw) 것입니다.

기본 `DefaultToolExecutionExceptionProcessor`의 동작 방식:

- 모든 `RuntimeException`의 메시지를 모델로 다시 전송합니다.
- 체크 예외(Checked Exception)와 `Error`는 항상 다시 던집니다.

프로퍼티를 통한 구성:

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

`true`이면 모든 도구 오류를 던져서 호출자가 처리하도록 합니다. `false`이면 오류가 메시지 형태로 모델에 다시 전송됩니다.

</td>
<td>

`false`

</td>
</tr>
</tbody>
</table>

또는 빈(bean)을 교체하여 구성할 수도 있습니다.

```java
@Bean
ToolExecutionExceptionProcessor toolExecutionExceptionProcessor() {
    return new DefaultToolExecutionExceptionProcessor(true);
}
```

::: info
자체 `ToolCallback`을 구현하는 경우, 실행 실패 시 `call()`에서 `ToolExecutionException`을 던지세요. 이것이 프로세서가 기대하는 동작입니다.
:::

### 도구 호출 제한 (Tool Call Limits) {#tool-call-limits}

`DefaultToolCallingManager`는 무한 루프를 방지하기 위해 한 턴 내에서 도구가 호출될 수 있는 횟수를 제한합니다.

```java
ToolCallingManager toolCallingManager = ToolCallingManager.builder()
    .maxCallsPerTool(40)                           // 도구별 기본 제한
    .maxCallsPerTool("search", 10)                  // 특정 도구에 대한 재정의
    .excludeToolFromLimit("getCurrentWeather")      // 도구별 제한에서 제외(전체 호출 수 합계에는 여전히 포함됨)
    .maxTotalToolCalls(150)                         // 모든 도구를 합산한 전체 제한
    .onLimitExceeded(ToolCallLimitBehavior.THROW)   // 또는 RETURN_ERROR_RESPONSE
    .build();
```

이러한 기본값(`DefaultToolCallingManager.DEFAULT_MAX_CALLS_PER_TOOL` / `DEFAULT_MAX_TOTAL_TOOL_CALLS`)은 이 메서드들을 호출하지 않아도 적용됩니다.
제한을 완전히 비활성화하려면 `unlimitedCallsPerTool()` / `unlimitedTotalToolCalls()`를 사용하세요.

#### 횟수 계산 방식 {#_counting}

호출 횟수는 현재 턴에 대해서만 범위가 한정됩니다. 마지막 `UserMessage` 이후의 `ToolResponseMessage` 항목만 집계되므로, 루프 외부의 `ChatMemory` 어드바이저가 재생한 이전 기록이 새로운 턴의 횟수를 부풀리지 않습니다.
매니저 자체에는 아무것도 캐시되지 않습니다. 호출할 때마다 `prompt.getInstructions()`에서 횟수를 다시 계산하므로, 단일 `ToolCallingManager` 인스턴스를 동시 요청 간에 안전하게 공유할 수 있습니다.
이는 또한 `ToolCallingAdvisor`의 내부 대화 기록을 비활성화하더라도(참조: [루프 내부 동작](./loop.md#inside-the-loop)) 제한 계산에는 영향을 주지 않음을 의미합니다. 체인의 나머지 부분을 위해 기록이 잘려 나가더라도 제한 계산은 항상 완전한 턴 기록을 참조합니다.

#### 제한 초과 시 동작 {#_behavior_when_a_limit_is_exceeded}

`DefaultToolCallingManager`는 `ToolCallLimitExceededException`을 던집니다. 이 예외에는 도구 이름(전체 제한 위반 시 `null`), 도달한 제한 값, 그리고 현재 배치에서 이미 실행된 부분 `ToolExecutionResult`가 포함되어 완료된 작업이 폐기되지 않도록 합니다.
`ToolCallingAdvisor`는 이를 캐치하여 위반 사항을 최종 응답으로 반환합니다. 이는 단일 `Generation`(`ex.buildGeneration()`을 통해)이며, 도구 호출당 하나의 생성이 아니므로 병렬 배치의 앞선 성공적인 호출이 첫 번째 결과만 읽는 호출자로부터 위반 사항을 숨길 수 없습니다.
종료 사유(finish reason)는 `ToolCallLimitExceededException.FINISH_REASON`이며, 배치에서 앞서 성공한 도구 호출은 폐기되지 않고 `METADATA_PARTIAL_TOOL_RESPONSES` 메타데이터 키 아래에 보존됩니다.

`onLimitExceeded(ToolCallLimitBehavior.RETURN_ERROR_RESPONSE)`를 사용하면 매니저는 호출을 건너뛰고 오류 `ToolResponse`를 합성합니다(`ToolExecutionException`에 사용되는 것과 동일한 메커니즘). 따라서 모델은 제한에 도달했음을 전달받고 대화가 종료되지 않고 계속 진행됩니다.
이는 `ToolCallingAdvisor`를 거치지 않고 `ToolCallingManager.executeToolCalls(…)`를 직접 호출할 때 사용할 수 있는 옵션이기도 합니다.

프로퍼티를 통한 구성:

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

턴당 단일 도구의 최대 호출 수입니다. `-1`은 비활성화를 의미합니다.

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

도구별 재정의 설정입니다. `-1`은 해당 도구를 제한에서 면제합니다.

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

도구별 제한에서 면제할 도구 이름 목록입니다.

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

턴당 모든 도구의 최대 호출 합계입니다. `-1`은 비활성화를 의미합니다.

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

## 도구 해결 (Tool Resolution) {#tool-resolution}

대부분의 경우 도구는 `.tools(…)` 및 `.defaultTools(…)`를 통해 명시적으로 전달됩니다.
보다 동적인 시나리오(런타임 시 이름 기반 해결)를 위해 Spring AI는 `ToolCallbackResolver`를 사용합니다.

```java
public interface ToolCallbackResolver {

    @Nullable
    ToolCallback resolve(String toolName);
}
```

기본적으로 `StaticToolCallbackResolver`를 감싸는 `DelegatingToolCallbackResolver`는 애플리케이션 컨텍스트의 모든 `ToolCallback` 빈과 `ToolCallbackProvider` 빈에서 생성된 도구로 자동 구성됩니다(이른 목록 조회를 방지하기 위해 제외된 MCP 제공자는 예외 — 참조: [MCP 서버 도구 사용](./mcp.md#consuming-mcp-server-tools)).

다른 전략(데이터베이스 기반, 클래스패스 스캔, 원격)이 필요한 경우 리졸버를 커스텀 빈으로 교체하세요.

```java
@Bean
ToolCallbackResolver toolCallbackResolver(List<ToolCallback> toolCallbacks) {
    return new StaticToolCallbackResolver(toolCallbacks);
}
```

`ToolCallingManager`는 요청에 연결된 도구를 실행합니다.
모델이 호출했으나 요청에 연결되지 않은 도구에 대해서만, 그리고 해결 폴백(resolution fallback)이 활성화된 경우에만 리졸버에 도구를 요청합니다.

리졸버가 알고 있지만 요청에 연결되지 않은 도구를 이름으로 해결하여 실행할 수 있도록 하려면 해결 폴백을 활성화하세요.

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

`true`이면 요청의 도구 콜백에 없는 요청된 도구를 `ToolCallbackResolver`를 통해 이름으로 해결하여 실행할 수 있습니다. `false`이면 요청에 연결된 도구만 실행할 수 있습니다.

</td>
<td>

`false`

</td>
</tr>
</tbody>
</table>

`ToolCallingManager`를 직접 구성할 때도 빌더에서 `.resolutionFallbackEnabled(true)`(기본값 `false`)를 통해 동일한 스위치를 사용할 수 있습니다.

::: warning
해결 폴백을 활성화하면 요청에 연결된 항목과 관계없이 모델이 이름을 지정할 때마다 리졸버를 통해 접근 가능한 모든 도구(위험 등급 및 파괴적 도구 포함)를 실행할 수 있게 됩니다.
리졸버가 노출하는 도구를 완벽히 제어할 수 있는 경우에만 이 기능을 활성화하세요.
:::

## 관측 가능성 (Observability) {#observability}

Spring AI는 `spring.ai.tool`이라는 이름으로 도구 호출에 대한 Micrometer 관측(observation)을 방출합니다.
각 관측은 다음 항목을 캡처합니다.

- 도구 이름 및 정의 메타데이터.
- 실행 소요 시간.
- 트레이싱 컨텍스트 (`Tracer`를 사용할 수 있는 경우).

전체 속성 레퍼런스는 [도구 호출 관측 가능성](../observability/index.md#_tool_calling)을 참조하세요.

도구 호출 인수와 결과는 선택적으로 스팬(span) 속성으로 내보낼 수 있습니다. 이 기능은 민감한 정보 보호를 위해 기본적으로 비활성화되어 있습니다.
활성화 방법은 [도구 호출 인수 및 결과 데이터](../observability/index.md#_tool_call_arguments_and_result_data)를 참조하세요.

### 로깅 (Logging) {#logging}

모든 주요 작업은 `DEBUG` 레벨로 로그를 남깁니다.
다음과 같이 활성화할 수 있습니다.

```properties
logging.level.org.springframework.ai=DEBUG
```

## 알아두어야 할 동작 (Behavior to Know) {#behavior-to-know}

- **알 수 없는 도구(Unknown tool):** 모델이 요청에 연결되지 않은 도구를 호출하고 해결 폴백에서도 찾지 못한 경우, `ToolCallingManager`는 모델에 오류를 보고하는 대신 `IllegalStateException`("No ToolCallback found for tool name")을 던집니다.
- **누락된 도구 컨텍스트(Missing tool context):** `ToolContext` 매개변수를 선언한 `@Tool` 메서드는 요청에 도구 컨텍스트가 없거나 비어 있는 경우 `IllegalArgumentException`과 함께 실패합니다.
  이 매개변수는 모델이 보게 되는 스키마에 나타나지 않습니다.
- **중복된 도구 이름(Duplicate tool names):** `ChatClient`를 통해 도구를 전달할 때 하나의 요청에 이름이 같은 도구가 둘 이상 있으면 `IllegalStateException`이 발생합니다.
  자체 `ToolCallingChatOptions`를 사용하여 `ChatModel`을 통해 전달하는 경우 오류 없이 해당 이름을 가진 첫 번째 도구가 우선 적용됩니다. 참조: [MCP 도구](./mcp.md).
- **두 곳에서 설정된 도구:** `.tools(…)`를 통해 `ChatClient`에 전달된 도구는 `.options(…)`를 통해 설정된 도구 콜백을 대체합니다.
- **커스텀 예외 프로세서:** 자동 구성된 `ToolExecutionExceptionProcessor`는 OAuth2 흐름이 이에 반응할 수 있도록 Spring Security의 `ClientAuthorizationException`을 다시 던집니다. 해당 동작이 필요한 경우 직접 작성한 프로세서에서도 동일하게 처리해야 합니다.

관련 프로퍼티:

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| `spring.ai.chat.client.tool-calling.advisor-order` | 자동 등록되는 `ToolCallingAdvisor`의 순서입니다. | `HIGHEST_PRECEDENCE + 300` |
| `spring.ai.tools.observations.include-content` | 도구 관측에 도구 인수와 결과가 포함되는지 여부입니다. | `false` |