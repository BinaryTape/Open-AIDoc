# 스키마 검증 및 자체 수정 (Schema Validation & Self-Correction)

기본 [`.entity(…)`](./index.md) 호출은 모델에 스키마와 일치하는 JSON을 생성하도록 *요청*하지만, 이를 *강제*할 수는 없습니다.
모델이 불필요한 필드를 반환하거나, 필수 필드를 누락하거나, JSON을 일반 텍스트로 감싸는 경우 파서에서 예외가 발생합니다.

잘못된 형식의 출력을 처리하는 가장 간단한 방법은 이를 감지하고 재시도하는 것입니다.
Spring AI는 `EntityParamSpec` 컨슈머(consumer)의 스위치 하나로 이를 자동으로 수행합니다:

```java
ActorsFilms films = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class, spec -> spec.validateSchema());
```

## 자체 수정 루프의 작동 원리 {#_how_the_self_correcting_loop_works}

`spec -> spec.validateSchema()` 컨슈머는 자체 수정 재시도 루프를 활성화합니다:

1. 모델이 응답합니다.
2. Spring AI가 대상 타입의 JSON 스키마를 기준으로 응답을 검증합니다.
3. 검증을 통과하면 타입이 지정된 레코드를 반환받습니다.
4. 검증에 실패하면 검증 오류(예: "missing required field `actor`", "expected `array`, got `string`")를 사용자 프롬프트에 추가하고 호출을 다시 실행합니다.
   기본적으로 호출은 최대 3회 반복되므로 모델은 최대 4회 호출됩니다.

모델은 재시도할 때마다 *구체적인* 오류를 확인하므로, 두 번째 시도는 맹목적인 재시도가 아닙니다. 모델은 무엇이 잘못되었는지 알고 이를 바로잡을 수 있습니다.

![구조화된 출력 자체 수정 루프](/spring-ai/structured-output-self-correction.png)

이는 `validateSchema()`를 호출할 때 자동으로 등록되는 [재귀적 어드바이저(recursive advisor)](../advisors/recursive.md)인 `StructuredOutputValidationAdvisor`를 통해 구동됩니다.
별도로 연결(wire)할 필요가 없으며, 이 스위치 하나가 설정의 전부입니다.

::: info
`validateSchema()`가 활성화되어 있으면 스트리밍이 지원되지 않습니다.
어드바이저가 응답을 검증하려면 전체 응답이 필요하기 때문입니다.
:::

## 어드바이저 커스터마이징 {#_customizing_the_advisor}

`StructuredOutputValidationAdvisor`는 첫 번째 호출 이후 기본 **3회의 반복 시도**를 수행하며, Spring AI의 기본 `JsonMapper`를 사용합니다.
더 많은 시도 횟수, 미리 제공된 스키마, 또는 다른 매퍼 사용과 같이 커스터마이징하려면 자체 인스턴스를 빌드하여 `ChatClient`에 등록하세요.

명시적으로 등록된 어드바이저는 `validateSchema()`가 추가하는 어드바이저를 대체하지 않습니다. 둘 다 사용할 경우 두 개의 검증기가 실행되며, 각각 자체 재시도 횟수를 갖습니다.
따라서 `validateSchema()`를 호출하는 **대신** 자체 어드바이저를 등록하고, `validateSchema()` 없이 `entity(…)`를 호출하세요.

기본 어드바이저(default advisor)는 `content()`와 같이 해당 타입을 요청하지 않는 호출을 포함하여 `ChatClient`를 통한 모든 호출을 검증합니다.
다음 예제와 같이 이 타입 전용으로 사용되는 `ChatClient`에만 `defaultAdvisors(…)`로 등록하세요.
그렇지 않은 경우에는 `.advisors(validationAdvisor)`를 사용하여 단일 호출에 추가하세요.

```java
var validationAdvisor = StructuredOutputValidationAdvisor.builder()
    .outputType(ActorsFilms.class)
    .maxRepeatAttempts(5)
    .build();

ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(validationAdvisor)
    .build();
```

어드바이저는 `outputType`(스키마 자동 파생) 또는 `outputJsonSchema`(미리 제공된 스키마 문자열)를 통해 구성할 수 있으며, 이 두 옵션은 상호 배타적입니다.

```java
var validationAdvisor = StructuredOutputValidationAdvisor.builder()
    .outputJsonSchema(myConverter.getJsonSchema())
    .build();
```

주요 동작:

- 대상 출력 타입에서 JSON 스키마를 파생하거나, 미리 제공된 스키마 문자열을 받습니다.
- JSON Schema `DRAFT_2020_12`를 사용하여 스키마를 기준으로 LLM 응답을 검증합니다.
- 검증에 실패하면 호출을 재시도합니다(기본값: 최대 3회 반복, 즉 최대 4회 호출).
- 재시도 시 검증 오류 메시지로 프롬프트를 보강하여 모델이 자체 수정할 수 있도록 돕습니다.
- 툴 호출(tool call)이나 가드레일 어드바이저의 거부(refusal)와 같이 모델의 출력이 아닌 응답은 검증이나 재시도 없이 그대로 반환합니다.
  가드레일은 거부를 `GuardrailRefusal.FINISH_REASON` 종료 사유(finish reason)로 표시합니다.
  이 경우 `entity(…)`는 변환에 실패하는 대신 거부 정보를 담은 `GuardrailRefusalException`을 던집니다.
- 안전 필터(safety filter)나 모델 자체의 거부로 인해 중단된 응답은 재시도하지 않습니다. 검증 오류가 원인이 아니기 때문입니다([종료 사유 카테고리(Finish Reason Categories)](../chatclient/responses.md#finish-reason-categories) 참조).
- 모든 검증 시도에 걸쳐 토큰 사용량을 누적하므로, 반환된 `ChatResponse`는 최종 시도뿐만 아니라 모든 재시도의 누적 사용량을 보고합니다([다단계 흐름에서의 누적 사용량](../chatclient/response-metadata.md#_cumulative_usage_across_multi_step_flows) 참조).
- 커스텀 `JsonMapper`를 선택적으로 지원합니다.

이 어드바이저 이면의 재귀적 어드바이저 메커니즘에 대한 자세한 내용은 [`StructuredOutputValidationAdvisor`](../advisors/recursive.md#structured-output-validation-advisor)를 참조하세요.

## 프로바이더 네이티브 출력과의 결합 {#_combining_with_provider_native_output}

`validateSchema()`는 *응답 측(response-side)* 안전망입니다. 즉, 사후에 잘못된 출력을 포착하여 재시도합니다.
[`useProviderStructuredOutput()`](./native.md)는 이를 보완하는 *요청 측(request-side)* 제약 조건입니다.
두 기능은 자연스럽게 결합할 수 있습니다:

```java
ActorsFilms films = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class, spec -> spec
        .useProviderStructuredOutput()
        .validateSchema());
```

이는 네이티브 강제가 부분적으로만 이루어지는 프로바이더의 엣지 케이스(예: JSON 대신 일반 텍스트 추론 과정을 출력할 수 있는 Ollama 추론 모델)에 특히 유용합니다.
자세한 내용은 [알려진 제한 사항(Known Limitations)](./native.md#_known_limitations)을 참조하세요.