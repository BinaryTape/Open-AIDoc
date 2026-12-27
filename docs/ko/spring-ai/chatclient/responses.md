# 응답 및 스트리밍 (Responses and Streaming)

## ChatClient 응답 {#_chatclient_responses}

`ChatClient` API는 Fluent API를 사용하여 AI 모델의 응답 형식을 지정할 수 있는 다양한 방법을 제공합니다.

### ChatResponse 반환하기 {#_returning_a_chatresponse}

AI 모델의 응답은 `[ChatResponse](../models/chat.md#ChatResponse)` 타입으로 정의되는 풍부한 구조체입니다.
여기에는 응답이 어떻게 생성되었는지에 대한 메타데이터가 포함되며, 각자의 메타데이터를 가진 여러 개의 응답([Generation](../models/chat.md#Generation))도 포함될 수 있습니다.
메타데이터에는 응답 생성에 사용된 토큰 수(토큰 하나는 대략 3/4 단어에 해당)가 포함됩니다.
호스팅되는 AI 모델은 요청당 사용된 토큰 수를 기준으로 비용을 청구하므로 이 정보는 매우 중요합니다.

다음은 `call()` 메서드 다음에 `chatResponse()`를 호출하여 메타데이터가 포함된 `ChatResponse` 객체를 반환받는 예제입니다.

```java
ChatResponse chatResponse = chatClient.prompt()
    .user("Tell me a joke")
    .call()
    .chatResponse();
```

#### Finish Reason 카테고리 {#finish-reason-categories}

각 `Generation`은 모델이 생성을 중단한 이유를 해당 제공업체(Provider)가 사용하는 명칭(`stop`, `end_turn`, `STOP`, `content_filter`, `refusal`, `SAFETY` 등)으로 보고합니다.
`getFinishReason()`은 이러한 원본 이름을 반환합니다.
`getFinishReasonCategory()`는 이를 모든 제공업체에서 동일하게 사용되는 `FinishReasonCategory`로 매핑합니다.

| 카테고리 | 의미 |
| --- | --- |
| `COMPLETED` | 모델이 답변을 완료했습니다. |
| `TRUNCATED` | 길이 또는 토큰 제한으로 인해 답변이 중간에 잘렸습니다. |
| `TOOL_CALL` | 모델이 도구(Tool) 호출을 요청했습니다. |
| `FILTERED` | 안전 필터가 답변 생성을 중단시켰거나, 모델이 답변을 거부했습니다. |
| `OTHER` | 제공업체들이 공통으로 공유하지 않는 의미의 이유이거나, Spring AI가 알지 못하는 이유입니다. |
| `UNSPECIFIED` | 제공업체가 이유를 제공하지 않았습니다. |

카테고리는 원본 finish reason과 함께 읽을 수 있습니다.

```java
ChatResponse chatResponse = chatClient.prompt()
    .user("Tell me a joke")
    .call()
    .chatResponse();

ChatGenerationMetadata metadata = chatResponse.getResult().getMetadata();
if (metadata.getFinishReasonCategory() == FinishReasonCategory.FILTERED) {
    // 안전 필터가 답변을 중단시켰거나 모델이 답변을 거부했습니다.
    String reason = metadata.getFinishReason();
}
```

`ChatResponse.hasFinishReasonCategory(…)`를 사용하면 응답의 generation 중 특정 카테고리로 종료된 것이 있는지 확인할 수 있습니다.

각 채팅 모델은 자체 제공업체의 명칭이 무엇을 의미하는지 알고 있으며 전체 제공업체 응답을 확인할 수 있으므로, 모델 자체적으로 finish reason을 분류합니다.
여기에는 finish reason만으로는 알 수 없는 중단 사유도 포함됩니다.

- OpenAI는 일반적인 `stop`과 함께 모델의 거부(refusal)를 별도의 필드로 보고합니다.
  이 경우 generation은 `FILTERED`가 되며, 거부 내용은 메시지의 `refusal` 메타데이터에 담깁니다.
- Gemini 및 Ollama는 모델이 도구를 요청할 때 일반적인 stop으로 보고합니다.
  이 경우 generation은 `TOOL_CALL`이 됩니다.

커스텀 `ChatModel`은 `ChatGenerationMetadata.builder().finishReasonCategory(…)`를 통해 카테고리를 설정합니다.
카테고리가 없는 generation의 경우, `stop`, `length`, `content_filter`와 같은 일반적인 명칭을 기반으로 원본 finish reason에서 카테고리를 도출합니다.

스트림 환경에서는 각 청크(chunk)가 포함하고 있는 내용에 따라 분류됩니다.
따라서 OpenAI의 거부나 뒤이어 finish reason이 담긴 청크가 전달되는 Gemini의 도구 호출과 같이 제공업체가 여러 청크에 걸쳐 중단 사유를 전달하는 경우, 마지막 청크나 집약된(aggregated) 응답의 카테고리가 해당 사유로 지정되지 않습니다.

### 엔티티 반환하기 {#_returning_an_entity}

반환된 `String`을 매핑하여 엔티티 클래스로 반환받고자 하는 경우가 많습니다.
`entity()` 메서드가 이 기능을 제공합니다.

예를 들어, 다음과 같은 Java record가 있다고 가정해 보겠습니다.

```java
record ActorFilms(String actor, List<String> movies) {}
```

아래와 같이 `entity()` 메서드를 사용하여 AI 모델의 출력을 이 record로 쉽게 매핑할 수 있습니다.

```java
ActorFilms actorFilms = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorFilms.class);
```

또한, 제네릭 `List`와 같은 타입을 지정할 수 있는 오버로드된 `entity(ParameterizedTypeReference<T> type)` 메서드도 제공됩니다.

```java
List<ActorFilms> actorFilms = chatClient.prompt()
    .user("Generate the filmography of 5 movies for Tom Hanks and Bill Murray.")
    .call()
    .entity(new ParameterizedTypeReference<List<ActorFilms>>() {});
```

#### 신뢰성 스위치: EntityParamSpec {#_reliability_switches_entityparamspec}

모든 `entity()` 오버로드는 서로 독립적이고 조합 가능한 두 가지 동작을 활성화하는 선택적 `Consumer<EntityParamSpec>`을 허용합니다.

- `validateSchema()` — 엔티티 스키마에 대해 JSON 응답의 유효성을 검증하고 실패 시 오류 피드백을 포함하여 자동으로 재시도합니다.
- `useProviderStructuredOutput()` — 스키마를 프롬프트 텍스트 대신 API 수준의 제약 조건으로 제공업체에 전송합니다.

```java
ActorFilms actorFilms = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorFilms.class, spec -> spec
        .useProviderStructuredOutput()
        .validateSchema());
```

이러한 스위치, 지원되는 제공업체, 제한 사항 및 하위 수준의 컨버터 API에 대한 자세한 내용은 [정형화된 출력(Structured Output)](../structured-output/index.md) 문서를 참조하세요.

#### 안전 필터로 인해 응답이 중단된 경우 {#_when_a_safety_filter_stops_the_response}

안전 필터에 의해 중단되었거나 모델이 답변을 거부한 응답은 일반적으로 비어 있거나, 중간에 잘려 있거나, 일반 텍스트로 된 거부 메시지입니다.
이는 요청된 엔티티가 아니며, 이를 파싱하려고 하면 원인을 알 수 없는 오류와 함께 실패하게 됩니다.
`entity()`가 변환하려는 generation이 `FILTERED` [카테고리](#finish-reason-categories)로 종료되었고, 텍스트가 비어 있거나 변환할 수 없는 경우 `entity()`는 `ContentFilteredException`을 발생시킵니다.

```java
try {
    ActorFilms actorFilms = chatClient.prompt()
        .user("Generate the filmography for a random actor.")
        .call()
        .entity(ActorFilms.class);
}
catch (ContentFilteredException ex) {
    String reason = ex.getFinishReason(); // 제공업체가 명명한 이름 (예: "content_filter")
    String text = ex.getText();           // 제공업체가 반환한 내용 (비어 있을 수 있음)
}
```

파싱 오류가 발생한 경우, 해당 오류가 예외의 원인(cause)이 됩니다.
필터링된 응답이더라도 정상적으로 변환이 가능한 경우에는 엔티티로 반환됩니다.

가드레일 어드바이저(Guardrail advisor)의 거부도 동일한 방식으로 `ContentFilteredException`의 하위 클래스인 `GuardrailRefusalException`을 통해 보고됩니다([Advisors](../advisors/index.md) 참조).

`responseEntity()`는 필터링된 응답에 대해 예외를 발생시키지 않습니다.
대신 엔티티가 `null`인 응답을 반환하며, finish reason은 응답 객체에서 확인할 수 있습니다.
`content()`, `chatResponse()` 및 스트리밍은 제공업체가 반환한 상태 그대로 응답을 반환합니다.

### 스트리밍 응답 {#_streaming_responses}

`stream()` 메서드를 사용하면 아래와 같이 비동기 응답을 받아올 수 있습니다.

```java

Flux<String> output = chatClient.prompt()
    .user("Tell me a joke")
    .stream()
    .content();
```

또한 `Flux<ChatResponse> chatResponse()` 메서드를 사용하여 `ChatResponse`를 스트리밍할 수도 있습니다.

`stream()` 메서드에는 `entity()` 메서드가 없습니다.
스트림에서 엔티티를 얻으려면 아래와 같이 응답을 집약(aggregate)한 후 [정형화된 출력 컨버터(Structured Output Converter)](../structured-output/converters.md)를 사용하여 변환해야 합니다.
이 예제는 문서의 후반부에서 더 자세히 설명할 Fluent API의 파라미터 사용법도 보여줍니다.

```java
var converter = new BeanOutputConverter<>(new ParameterizedTypeReference<List<ActorFilms>>() {});

Flux<String> flux = chatClient.prompt()
    .user(u -> u.text("""
                        Generate the filmography for a random actor.
                        {format}
                      """)
            .param("format", converter.getFormat()))
    .stream()
    .content();

String content = flux.collectList().block().stream().collect(Collectors.joining());

List<ActorFilms> actorFilms = converter.convert(content);
```

## call() 반환값 {#_call_return_values}

`ChatClient`에서 `call()` 메서드를 지정한 후 선택할 수 있는 응답 타입 옵션은 다음과 같습니다.

- `String content()`: 응답의 문자열 내용을 반환합니다.
- `ChatResponse chatResponse()`: 여러 generation과 함께 응답 생성에 사용된 토큰 수 등 응답에 대한 메타데이터가 포함된 `ChatResponse` 객체를 반환합니다.
- `ChatClientResponse chatClientResponse()`: `ChatResponse` 객체 및 ChatClient 실행 컨텍스트가 포함된 `ChatClientResponse` 객체를 반환하며, 이를 통해 어드바이저 실행 중에 사용된 추가 데이터(예: RAG 흐름에서 검색된 관련 문서 등)에 접근할 수 있습니다.
- Java 타입을 반환하는 `entity()`

  - `entity(ParameterizedTypeReference<T> type)`: 엔티티 타입의 `Collection`을 반환할 때 사용합니다.
  - `entity(Class<T> type)`: 특정 엔티티 타입을 반환할 때 사용합니다.
  - `entity(StructuredOutputConverter<T> structuredOutputConverter)`: `String`을 엔티티 타입으로 변환하기 위한 `StructuredOutputConverter` 인스턴스를 지정할 때 사용합니다.
  - `entity(ParameterizedTypeReference<T> type, Consumer<EntityParamSpec> spec)`: 위와 동일하며, 선택적인 [EntityParamSpec](./responses.md#_reliability_switches_entityparamspec) 구성을 지원합니다.
  - `entity(Class<T> type, Consumer<EntityParamSpec> spec)`: 위와 동일하며, 선택적인 [EntityParamSpec](./responses.md#_reliability_switches_entityparamspec) 구성을 지원합니다.
  - `entity(StructuredOutputConverter<T> converter, Consumer<EntityParamSpec> spec)`: 위와 동일하며, 선택적인 [EntityParamSpec](./responses.md#_reliability_switches_entityparamspec) 구성을 지원합니다.

- `ChatResponse`와 Java 타입을 모두 반환하는 `responseEntity()`.
  한 번의 호출로 완전한 AI 모델 응답(메타데이터 및 generation 포함)과 구조화된 출력 엔티티에 모두 접근해야 할 때 유용합니다.

  - `responseEntity(Class<T> type)`: 완전한 `ChatResponse` 객체와 특정 엔티티 타입을 모두 포함하는 `ResponseEntity`를 반환할 때 사용합니다.
  - `responseEntity(Class<T> type, Consumer<EntityParamSpec> spec)`: 위와 동일하며, 선택적인 [EntityParamSpec](./responses.md#_reliability_switches_entityparamspec) 구성을 지원합니다.
  - `responseEntity(ParameterizedTypeReference<T> type)`: 완전한 `ChatResponse` 객체와 엔티티 타입의 `Collection`을 모두 포함하는 `ResponseEntity`를 반환할 때 사용합니다.
  - `responseEntity(ParameterizedTypeReference<T> type, Consumer<EntityParamSpec> spec)`: 위와 동일하며, 선택적인 [EntityParamSpec](./responses.md#_reliability_switches_entityparamspec) 구성을 지원합니다.
  - `responseEntity(StructuredOutputConverter<T> structuredOutputConverter)`: 완전한 `ChatResponse` 객체와 지정된 `StructuredOutputConverter`를 사용하여 변환된 엔티티를 모두 포함하는 `ResponseEntity`를 반환할 때 사용합니다.
  - `responseEntity(StructuredOutputConverter<T> converter, Consumer<EntityParamSpec> spec)`: 위와 동일하며, 선택적인 [EntityParamSpec](./responses.md#_reliability_switches_entityparamspec) 구성을 지원합니다.

`call()` 대신 `stream()` 메서드를 호출할 수도 있습니다.

::: info
`call()` 메서드를 호출하는 것만으로는 실제 AI 모델 실행이 트리거되지 않습니다.
대신 Spring AI에 동기 호출을 사용할지 스트리밍 호출을 사용할지만 지시합니다.
실제 AI 모델 호출은 `content()`, `chatResponse()`, `responseEntity()`와 같은 메서드가 호출될 때 발생합니다.
:::

## stream() 반환값 {#_stream_return_values}

`ChatClient`에서 `stream()` 메서드를 지정한 후 선택할 수 있는 응답 타입 옵션은 다음과 같습니다.

- `Flux<String> content()`: AI 모델이 생성하는 문자열의 `Flux`를 반환합니다.
- `Flux<ChatResponse> chatResponse()`: 응답에 대한 추가 메타데이터가 포함된 `ChatResponse` 객체의 `Flux`를 반환합니다.
- `Flux<ChatClientResponse> chatClientResponse()`: `ChatResponse` 객체 및 ChatClient 실행 컨텍스트가 포함된 `ChatClientResponse` 객체의 `Flux`를 반환하며, 이를 통해 어드바이저 실행 중에 사용된 추가 데이터(예: RAG 흐름에서 검색된 관련 문서 등)에 접근할 수 있습니다.