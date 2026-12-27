# 프로바이더 네이티브 구조화된 출력

기본적으로 [`.entity(…)`](./index.md)는 프롬프트에 JSON 스키마를 텍스트 지침으로 추가합니다.
이는 *응답 측(response-side)* 접근 방식으로, 모델에 지침을 준수하도록 요청한 뒤 응답을 나중에 파싱합니다.

이와 상호 보완적인 접근 방식은 *요청 측(request-side)* 제약 조건입니다. 이는 API 레벨에서 모델 프로바이더에게 응답이 스키마를 준수해야 한다고 지시하는 것입니다.
대부분의 최신 프로바이더가 이를 지원합니다(OpenAI의 Structured Outputs, Anthropic의 구조화된 출력 확장, Gemini의 `responseSchema`, Mistral의 `response_format`).

Spring AI는 `EntityParamSpec` 컨슈머의 스위치를 통해 이를 이식성 있게(portably) 제공합니다:

```java
ActorsFilms films = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class, spec -> spec.useProviderStructuredOutput());
```

와이어(wire) 레벨에서 달라지는 점은 다음과 같습니다:

- 사용자 메시지에 더 이상 JSON 포맷 지침이 포함되지 않습니다(더 깔끔해지고 토큰이 절약됨).
- 스키마가 API 레벨 필드로 프로바이더에 전송됩니다.
- 프로바이더의 런타임이 스키마 준수를 강제하므로 유효하지 않은 응답은 아예 생성될 수 없습니다.

이를 통해 다음과 같은 이점을 얻을 수 있습니다:

- **더 높은 신뢰성**: 모델이 스키마를 준수하는 출력을 보장합니다.
- **더 깔끔한 프롬프트**: 포맷 지침을 덧붙일 필요가 없습니다.
- **더 나은 성능**: 모델이 내부적으로 구조화된 출력을 최적화할 수 있습니다.

## Spring AI가 지원 여부를 감지하는 방법 {#_how_spring_ai_detects_support}

Spring AI는 모델의 채팅 옵션(chat options)이 `StructuredOutputChatOptions` 인터페이스를 구현하는지 확인하여 네이티브 지원 여부를 감지합니다.
구현되어 있지 않다면 플래그는 조용히 무시되며, 호출은 프롬프트 기반 기본 방식으로 폴백(fallback)됩니다.

## 지원되는 모델 {#_supported_models}

Spring AI 2.1 기준으로 다음 프로바이더들이 네이티브 구조화된 출력을 지원합니다.
어떤 프로바이더가 연결되어 있든 상관없이 동일한 `.useProviderStructuredOutput()` 호출이 작동합니다:

- **OpenAI**: Chat Completions API와 [Responses API](../integrations/models/openai/responses.md) 모두를 통한 JSON Schema를 지원하는 GPT-4o 및 이후 모델.
- **Anthropic**: Claude 3.5 Sonnet 및 이후 모델.
- **Amazon Bedrock Converse**: Converse API를 통해 구조화된 출력을 지원하는 모델 ([Bedrock Converse Structured Output](../integrations/models/bedrock/converse.md#structured-output) 참조).
- **Google GenAI**: Gemini 1.5 Pro 및 이후 모델.
- **Mistral AI**: JSON Schema를 지원하는 Mistral Small 및 이후 모델.
- **Ollama**: JSON Schema를 지원하는 모델 (모델에 따라 다름. [알려진 제한 사항](#_known_limitations) 참조).
- **Quixotic AI Jinfer**: 모든 채팅 모델.
  스키마가 문법(grammar)으로 컴파일되어 토큰 샘플링 중에 강제됩니다 ([jinfer Structured Output](../integrations/models/jinfer/chat.md#structured-output) 참조).

## 기본적으로 비활성화되어 있는 이유 {#_why_its_off_by_default}

호환성 때문입니다.
구버전 모델이나 이를 지원하지 않는 모델은 요청을 거부할 수 있으며, 프롬프트 기반 기본 방식은 모든 환경에서 동작합니다.

::: warning
모델과 프로바이더마다 지원 현황이 크게 다르기 때문에 네이티브 구조화된 출력은 **기본적으로 활성화되어 있지 않습니다**.
더 강력한 API 레벨의 스키마 강제가 필요할 때만 활성화하고, 항상 특정 모델 버전으로 테스트하세요.
:::

## 알려진 제한 사항 {#_known_limitations}

이 기능을 지원한다고 명시한 프로바이더에서도 네이티브 구조화된 출력 지원은 *부분적*인 경우가 많으며, 허용되는 JSON Schema의 범위가 다릅니다.
`$ref`, 깊게 중첩된 배열, `allOf`/`anyOf`/`oneOf`, 정규식 패턴 및 재귀적 타입(recursive types)은 흔히 겪는 제한 사항입니다.
이로 인해 발생할 수 있는 형태 불일치(shape drift)를 잡아내는 데는 [`validateSchema()`](./validation.md)가 매우 유용합니다.

### Ollama: 모델별 불안정성 {#_ollama_model_specific_instability}

모든 Ollama 모델이 구조화된 출력 스키마 제약 조건을 안정적으로 준수하는 것은 아닙니다.
특히 추론(reasoning) 또는 "생각(thinking)" 모드가 내장된 모델(예: `qwen3:8b`, `qwen3.5:9b` 및 기타 최신 Qwen 변형 모델)은 내부 추론 과정을 구조화된 JSON 대신 일반 텍스트로 반환할 수 있어, 다음과 같이 `BeanOutputConverter`에서 역직렬화 오류가 발생할 수 있습니다:

```text
StreamReadException: Unrecognized token 'The': was expecting (JSON String, Number, Array, Object or token 'null', 'true' or 'false')
```

Ollama에서 이 문제가 발생하면 다른 모델(예: `llama3.1:latest`)을 사용해 보거나 기본 프롬프트 기반 방식으로 폴백하세요.
형식이 잘못된 응답을 자동으로 재시도하도록 `useProviderStructuredOutput()`과 `validateSchema()`를 함께 결합할 수도 있습니다:

```java
ActorsFilms films = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class, spec -> spec
        .useProviderStructuredOutput()
        .validateSchema());
```

### OpenAI: 최상위 배열 미지원 {#_openai_no_top_level_array_support}

OpenAI Structured Outputs API는 최상위(top-level) JSON 배열을 응답 스키마로 허용하지 않습니다([OpenAI 커뮤니티 토론](https://community.openai.com/t/support-top-level-array-in-json-schema/896048) 참조).
네이티브 구조화된 출력이 활성화된 상태에서 `List<T>`를 요청하면 API 오류가 발생합니다.

```java
// OpenAI 네이티브 구조화된 출력에서는 작동하지 않음:
List<ActorsFilms> films = chatClient.prompt()
    .user("Generate filmographies for Tom Hanks and Bill Murray.")
    .call()
    .entity(new ParameterizedTypeReference<List<ActorsFilms>>() {},
            spec -> spec.useProviderStructuredOutput()); // OpenAI에서 실패함
```

대신 다음 대안 중 하나를 사용하세요:

```java
// 옵션 1: 리스트를 컨테이너 레코드로 감싸기
record FilmographyList(List<ActorsFilms> films) {}

FilmographyList result = chatClient.prompt()
    .user("Generate filmographies for Tom Hanks and Bill Murray.")
    .call()
    .entity(FilmographyList.class, spec -> spec.useProviderStructuredOutput());
List<ActorsFilms> films = result.films();

// 옵션 2: 기본 프롬프트 기반 방식 사용(네이티브 출력 필요 없음)
List<ActorsFilms> films = chatClient.prompt()
    .user("Generate filmographies for Tom Hanks and Bill Murray.")
    .call()
    .entity(new ParameterizedTypeReference<List<ActorsFilms>>() {});
```

기본 프롬프트 기반 흐름에는 이러한 제한이 없으므로 `useProviderStructuredOutput()` 없이도 최상위 배열이 정상적으로 작동합니다.

## 전역으로 활성화하기 {#_enabling_globally}

`useProviderStructuredOutput()`은 호출 단위(per-call) 스위치입니다.
`ChatClient`의 모든 호출에 네이티브 구조화된 출력을 활성화하려면 빌더의 기본값으로 설정하거나 요청마다 `AdvisorParams.ENABLE_NATIVE_STRUCTURED_OUTPUT` 어드바이저 파라미터를 설정하세요:

```java
// 요청 단위
ActorsFilms films = chatClient.prompt()
    .advisors(AdvisorParams.ENABLE_NATIVE_STRUCTURED_OUTPUT)
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class);

// 빌더에서 전역으로 설정
@Bean
ChatClient chatClient(ChatClient.Builder builder) {
    return builder
        .defaultAdvisors(AdvisorParams.ENABLE_NATIVE_STRUCTURED_OUTPUT)
        .build();
}
```

## 프로바이더 내장 JSON 모드 {#_provider_built_in_json_mode}

`useProviderStructuredOutput()`과 별개로, 일부 AI 모델은 구조화된 출력(주로 JSON)을 직접 생성할 수 있는 전용 구성 옵션을 제공합니다:

- [OpenAI Structured Outputs](../integrations/models/openai/chat.md#_structured_outputs)를 사용하면 모델이 제공된 JSON Schema를 엄격히 준수하는 응답을 생성하도록 할 수 있습니다.
  `JSON_OBJECT`(유효한 JSON) 또는 제공된 스키마를 사용하는 `JSON_SCHEMA` 중 선택할 수 있습니다(`spring.ai.openai.chat.response-format` 옵션).
- [Ollama](../integrations/models/ollama/chat.md)는 응답 형식을 지정하는 `spring.ai.ollama.chat.format` 옵션을 제공합니다. 임의의 JSON 구조를 위한 `json`이나 응답이 따라야 하는 JSON 스키마를 지정할 수 있습니다.
- [Quixotic AI Jinfer](../integrations/models/jinfer/chat.md#structured-output)는 응답을 임의의 [GBNF 문법(grammar)](https://github.com/ggml-org/llama.cpp/blob/master/grammars/README.md)으로 제한하는 `JinferChatOptions.grammar(…)` 옵션을 제공합니다.
- [Mistral AI](../integrations/models/mistral-ai/chat.md)는 `spring.ai.mistralai.chat.response-format` 옵션을 제공합니다.
  이 값을 `{ "type": "json_object" }`로 설정하면 JSON 모드가 활성화되고, 스키마와 함께 `{ "type": "json_schema" }`로 설정하면 해당 스키마와 일치하는 네이티브 구조화된 출력이 활성화됩니다.