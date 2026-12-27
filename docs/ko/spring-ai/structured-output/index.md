# 구조화된 출력 (Structured Output)

대규모 언어 모델(LLM)은 텍스트를 입력받아 텍스트를 출력하는 시스템입니다.
다운스트림 코드에서 특정 필드를 기반으로 라우팅하거나, 값을 영속화하거나, 결과에 따라 분기 처리를 해야 하는 순간, 해당 텍스트는 타입이 지정된 레코드(typed record)로 변환되어야 합니다.
**구조화된 출력(Structured output)** 은 이 간극을 메워줍니다. 즉, 모델이 스키마를 준수하는 텍스트를 생성하도록 유도하고, 애플리케이션은 이를 코드베이스의 다른 모든 도메인 타입처럼 다룰 수 있는 타입 지정 객체로 다시 파싱합니다.

Spring AI는 `.entity(…)`를 통해 [`ChatClient`](../chatclient/index.md) fluent API에서 구조화된 출력을 직접 제공합니다.
원하는 형태의 Java 타입을 정의하기만 하면 Spring AI가 나머지를 처리합니다. 정의한 타입으로부터 JSON 스키마가 생성되고, 모델이 이를 준수하도록 지시가 전달되며, 응답은 해당 타입으로 역직렬화됩니다.

이 페이지에서는 상위 레벨의 `ChatClient` 방식을 다룹니다.
안정성 옵션 스위치와 하위 레벨 API에 대해서는 다음 문서를 참조하세요:

- [스키마 검증 및 자체 수정 (Schema Validation &amp; Self-Correction)](./validation.md) — 잘못된 형식의 출력을 감지하고 `validateSchema()`를 통해 자동으로 재시도합니다.
- [제공자 네이티브 구조화된 출력 (Provider-Native Structured Output)](./native.md) — `useProviderStructuredOutput()`을 통해 제공자 API 수준에서 스키마를 강제합니다.
- [출력 변환기 (Output Converters)](./converters.md) — 하위 레벨의 `StructuredOutputConverter` API, 내장 변환기 및 커스텀/비 JSON 변환기를 다룹니다.

## 타입 응답 (Typed Response) {#_typed_response}

원하는 형태에 맞춰 Java 레코드를 정의합니다:

```java
record ActorsFilms(String actor, List<String> movies) {}
```

`ChatClient`에 이를 채워 넣도록 요청합니다.
원시 텍스트 응답을 반환하는 `.content()`로 호출을 마치는 대신, `.entity(…)`로 마무리하고 대상 타입을 전달합니다:

```java
ActorsFilms films = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class);
```

그 결과 코드의 나머지 부분으로 전달할 수 있는 타입 지정 `ActorsFilms` 객체를 얻게 됩니다:

```java
films.actor();     // "Tom Hanks"
films.movies();    // ["Forrest Gump", "Cast Away", ...]
```

내부적으로 Spring AI는 세 가지 작업을 수행했습니다.
스키마 생성기가 `ActorsFilms` 레코드를 JSON 스키마로 변환했습니다.
해당 스키마가 포함된 포맷 지침이 프롬프트의 사용자 메시지에 추가되었습니다.
모델의 JSON 응답이 타입 변환기로 전달되어 레코드로 다시 파싱되었습니다.

![Structured Output Basic Flow](/spring-ai/structured-output-basic.png)

이 기능은 Spring AI가 지원하는 모든 모델에서 작동하며, 특정 제공자에 종속되지 않습니다.

::: info
`.entity(…)`는 `.call()`에서만 사용할 수 있습니다.
타입 기반 파싱에는 완전한 응답이 필요하므로 스트리밍 경로에서는 사용할 수 없습니다(`.stream()`은 타입 지정 객체가 아닌 텍스트 청크를 반환합니다).
이는 이 페이지의 모든 변형 — `Class`, `ParameterizedTypeReference`, 커스텀 변환기, 안정성 스위치 사용 여부와 상관없이 모두 적용됩니다.
:::

기본 `.entity(…)` 호출에는 보장이 없습니다.
모델은 스키마와 일치하는 JSON을 생성하도록 *요청*받을 뿐이며, *강제*되지는 않습니다.
대부분의 경우 요청을 따르지만, 가끔 추가 필드를 반환하거나 필수 필드를 생략하거나 JSON을 일반 텍스트 설명으로 감싸는 경우가 있어 파서에서 예외가 발생할 수 있습니다.
아래의 두 가지 스위치가 이 문제를 해결합니다.

## 제네릭 타입: List, Map 및 기타 {#_generic_types_lists_maps_and_beyond}

`.entity(Class)`는 구체적인 클래스를 위한 것입니다.
`List<ActorsFilms>`, `Map<String, ActorsFilms>`와 같은 제네릭 타입의 경우 `ParameterizedTypeReference`를 사용합니다:

```java
List<ActorsFilms> films = chatClient.prompt()
    .user("Generate filmographies for three random actors.")
    .call()
    .entity(new ParameterizedTypeReference<List<ActorsFilms>>() {});
```

## 안정성 스위치: `EntityParamSpec` {#_reliability_switches_entityparamspec}

모든 `.entity(…)` (및 `.responseEntity(…)`) 오버로드는 독립적이고 조합 가능한 두 가지 동작을 활성화하는 선택적 `Consumer<EntityParamSpec>`을 허용합니다.

### 잘못된 형식의 출력 시 실패 방지: `validateSchema()` {#_dont_fail_on_malformed_output_validateschema}

`validateSchema()`는 자체 수정 재시도 루프를 활성화합니다.
Spring AI는 엔티티의 스키마에 대해 응답을 검증합니다.
검증에 실패하면 구체적인 오류 내용이 프롬프트에 추가되고 호출이 다시 실행됩니다.
기본적으로 호출은 최대 3회까지 반복되므로, 모델은 최대 4회 호출됩니다.

```java
ActorsFilms films = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class, spec -> spec.validateSchema());
```

재시도 루프의 작동 방식과 커스터마이징 방법에 대한 자세한 내용은 [스키마 검증 및 자체 수정 (Schema Validation &amp; Self-Correction)](./validation.md)을 참조하세요.

### 더 강력한 업스트림 보장: `useProviderStructuredOutput()` {#_stronger_upstream_guarantees_useproviderstructuredoutput}

`useProviderStructuredOutput()`은 프롬프트 지침에 의존하는 대신 제공자의 런타임이 규칙 준수를 강제할 수 있도록 스키마를 API 수준의 제약 조건으로 제공자에게 전송합니다.

```java
ActorsFilms films = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class, spec -> spec.useProviderStructuredOutput());
```

이 기능을 사용하려면 기본 모델이 네이티브 구조화된 출력을 지원해야 합니다.
지원되는 제공자 및 제한 사항은 [제공자 네이티브 구조화된 출력 (Provider-Native Structured Output)](./native.md)을 참조하세요.

### 두 스위치 조합하기 {#_combining_both}

두 스위치는 서로 다른 문제를 해결하며 자연스럽게 조합할 수 있습니다:

```java
ActorsFilms films = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class, spec -> spec
        .useProviderStructuredOutput()
        .validateSchema());
```

`useProviderStructuredOutput()`은 API 수준에서 모델을 제약하여 잘못된 형식의 출력이 생성될 가능성을 최소화합니다.
`validateSchema()`는 제공자의 엣지 케이스나 추론 모델의 특이 동작 등 잔여 케이스를 포착하여 자동으로 수정합니다.
다운스트림 코드에서 형태 변화(shape drift)를 허용할 수 없을 때 두 옵션을 모두 적용하세요.

## 전체 응답 가져오기 {#_getting_the_full_response}

`.entity(…)`는 파싱된 객체만 반환합니다.
토큰 사용량, 관측 가능성(observability) 메타데이터 등 엔티티 이상의 정보가 담긴 기본 `ChatResponse`도 필요한 경우 `.responseEntity(…)`를 사용하세요:

```java
ResponseEntity<ChatResponse, ActorsFilms> result = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .responseEntity(ActorsFilms.class);

ActorsFilms films = result.entity();
ChatResponse raw = result.response();
long totalTokens = raw.getMetadata().getUsage().getTotalTokens();
```

이 메서드는 `.entity(…)`와 동일한 오버로드 세트를 가지고 있어 `Class`, `ParameterizedTypeReference`, 커스텀 `StructuredOutputConverter`, `EntityParamSpec` 컨슈머 모두 그대로 적용됩니다.

## 커스텀 및 비 JSON 출력 {#_custom_and_non_json_output}

내장된 JSON 파싱만으로 충분하지 않은 경우(모델이 JSON을 마크다운 코드 블록으로 감싸거나 YAML, CSV와 같은 비 JSON 포맷이 필요한 경우)에는 직접 구현한 `StructuredOutputConverter<T>`를 `.entity(…)`에 전달하세요.
자세한 내용은 [출력 변환기 (Output Converters)](./converters.md)를 참조하세요.

## 요약 표 (Cheat Sheet) {#_cheat_sheet}

| 필요한 작업 | 사용 방법 |
| --- | --- |
| 기본 동작 — 모든 제공자에서 작동 | `.entity(Type.class)` |
| `List<T>`, `Map<K,V>`와 같은 제네릭 타입 | `.entity(new ParameterizedTypeReference<…>() {})` |
| 잘못된 형식의 출력 시 실패 방지 | `.entity(Type.class, spec -> spec.validateSchema())` |
| 제공자로부터 더 강력한 업스트림 보장 확보 | `.entity(Type.class, spec -> spec.useProviderStructuredOutput())` |
| 둘 다 사용 — 요청 제약 + 응답 재시도 | `.entity(Type.class, spec -> spec.useProviderStructuredOutput().validateSchema())` |
| 엔티티와 함께 토큰 사용량 / 메타데이터 가져오기 | `.responseEntity(…)` (동일한 오버로드 제공) |
| 모델이 JSON을 마크다운 코드 블록으로 감싸거나 비 JSON 포맷인 경우 | [`StructuredOutputConverter<T>`](./converters.md)를 구현하여 `.entity(…)`에 전달 |
| 스트리밍 응답 | 지원되지 않음 — `.entity(…)`는 `.call()` 전용이며, `.stream()`은 타입 객체가 아닌 텍스트 청크를 반환함 |

::: tip
구조화된 출력은 모델 출력을 구조화된 타입으로 변환하기 위한 최선의 노력(best effort)입니다.
모델이 요청된 구조를 반환한다는 보장은 없습니다.
정확성이 중요한 경우 `validateSchema()` 및/또는 `useProviderStructuredOutput()`을 사용하세요.
:::

::: info
LLM [도구 호출 (Tool Calling)](../tools/index.md) 기능은 기본적으로 구조화된 출력을 제공하므로 `StructuredOutputConverter`는 사용되지 않습니다.
:::