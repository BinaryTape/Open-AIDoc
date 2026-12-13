# 스키마 검증 및 자체 수정 (Schema Validation & Self-Correction)

기본 [`.entity(…)`](./structured-output.md) 호출은 모델에 스키마와 일치하는 JSON을 생성하도록 *요청*하지만 이를 *강제*할 수는 없습니다.
모델이 불필요한 필드를 추가로 반환하거나, 필수 필드를 누락하거나, JSON을 일반 텍스트 설명(prose)으로 감싸는 경우 파서에서 예외가 발생합니다.

잘못된 형식의 출력을 처리하는 가장 간단한 방법은 이를 감지하고 재시도하는 것입니다.
Spring AI는 `EntityParamSpec` consumer의 단일 스위치 설정을 통해 이를 자동으로 처리합니다.

```java
ActorsFilms films = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class, spec -> spec.validateSchema());
```

## 자체 수정 루프의 동작 방식 {#_how_the_self_correcting_loop_works}

`spec -> spec.validateSchema()` consumer는 자체 수정 재시도 루프를 활성화합니다.

1. 모델이 응답합니다.
2. Spring AI가 대상 타입의 JSON 스키마를 기준으로 응답을 검증합니다.
3. 검증을 통과하면 타입이 지정된 레코드(typed record)를 반환받습니다.
4. 검증에 실패하면 검증 오류(예: "missing required field `actor`", "expected `array`, got `string`")가 사용자 프롬프트에 추가되고 호출이 다시 실행됩니다(기본 최대 3회 시도).

모델은 각 재시도마다 *구체적인* 오류를 확인하므로 두 번째 시도는 맹목적인 재시도가 아닙니다. 모델은 무엇이 잘못되었는지 인지하고 이를 수정할 수 있습니다.

![Structured Output Self-Correction Loop](/spring-ai/structured-output-self-correction.png)

이 기능은 `validateSchema()`를 호출할 때 자동으로 등록되는 [재귀적 어드바이저(recursive advisor)](../advisors-recursive.md)인 `StructuredOutputValidationAdvisor`를 통해 구동됩니다.
별도로 추가 코드를 작성할 필요 없이, 해당 스위치 설정 하나만으로 모든 구성이 완료됩니다.

::: info
`validateSchema()`가 활성화된 상태에서는 스트리밍이 지원되지 않습니다.
어드바이저가 응답을 검증하려면 완전한 응답이 필요하기 때문입니다.
:::

## 어드바이저 커스터마이징 {#_customizing_the_advisor}

`StructuredOutputValidationAdvisor`는 기본적으로 **3회의 재시도 횟수**를 사용하며 Spring AI의 기본 `JsonMapper`를 사용합니다.
재시도 횟수를 늘리거나, 미리 정의된 스키마를 제공하거나, 다른 매퍼를 사용하는 등 커스터마이징하려면 자체 인스턴스를 빌드하여 `ChatClient`에 등록하면 됩니다.
명시적으로 등록된 어드바이저는 자동으로 등록되는 어드바이저를 대체합니다.

```java
var validationAdvisor = StructuredOutputValidationAdvisor.builder()
    .outputType(ActorsFilms.class)
    .maxRepeatAttempts(5)
    .build();

ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(validationAdvisor)
    .build();
```

어드바이저는 `outputType`(스키마 자동 도출) 또는 `outputJsonSchema`(미리 정의된 스키마 문자열)를 통해 구성할 수 있으며, 두 옵션은 상호 배타적입니다.

```java
var validationAdvisor = StructuredOutputValidationAdvisor.builder()
    .outputJsonSchema(myConverter.getJsonSchema())
    .build();
```

주요 동작:

- 예상 출력 타입으로부터 JSON 스키마를 도출하거나, 미리 정의된 스키마 문자열을 전달받습니다.
- JSON Schema `DRAFT_2020_12`를 사용하여 스키마에 대해 LLM 응답을 검증합니다.
- 검증에 실패하면 호출을 재시도합니다(기본값: 최대 3회 시도).
- 재시도 시 검증 오류 메시지로 프롬프트를 보강하여 모델이 자체 수정할 수 있도록 돕습니다.
- 모델의 최종 출력이 아닌 응답(도구 호출(tool call) 및 가드레일 어드바이저의 거부 등)은 검증이나 추가 재시도 없이 그대로 반환합니다. 가드레일은 `GuardrailRefusal.FINISH_REASON` finish reason으로 거부를 표시합니다. 이때 `entity(…)`는 변환 실패 대신 거부 정보를 담은 `GuardrailRefusalException`을 던집니다.
- 안전 필터(safety filter)나 모델 자체의 거부로 인해 중단된 응답은 재시도하지 않습니다. 검증 오류가 유효하지 않은 원인이 아니기 때문입니다([Finish Reason 카테고리](../chatclient.md#finish-reason-categories) 참조).
- 모든 검증 시도에 걸친 토큰 사용량을 누적하므로, 반환된 `ChatResponse`는 최종 시도뿐만 아니라 모든 재시도의 누적 사용량을 보고합니다([다단계 흐름에서의 누적 사용량](../usage-handling.md#_cumulative_usage_across_multi_step_flows) 참조).
- 선택적으로 커스텀 `JsonMapper`를 지원합니다.

이 어드바이저의 기반이 되는 재귀적 어드바이저 메커니즘에 대한 자세한 내용은 [`StructuredOutputValidationAdvisor`](../advisors-recursive.md#structured-output-validation-advisor)를 참조하세요.

## 프로바이더 네이티브 출력과 조합하기 {#_combining_with_provider_native_output}

`validateSchema()`는 *응답 측(response-side)* 안전망으로, 사후에 잘못된 출력을 포착하여 재시도합니다.
[`useProviderStructuredOutput()`](./native.md)는 이를 보완하는 *요청 측(request-side)* 제약 조건입니다.
이 두 기능은 자연스럽게 결합할 수 있습니다.

```java
ActorsFilms films = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class, spec -> spec
        .useProviderStructuredOutput()
        .validateSchema());
```

이는 네이티브 강제가 부분적으로만 지원되는 프로바이더 엣지 케이스(예: JSON 대신 일반 텍스트 추론 과정을 출력할 수 있는 Ollama 추론 모델)를 다룰 때 특히 유용합니다.
자세한 내용은 [알려진 제한 사항](./native.md#_known_limitations)을 참조하세요.