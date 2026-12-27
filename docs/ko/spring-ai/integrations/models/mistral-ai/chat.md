# Mistral AI Chat

Spring AI는 Mistral AI의 다양한 AI 언어 모델을 지원합니다.
Mistral AI 언어 모델과 상호작용하고 Mistral 모델을 기반으로 다국어 대화형 어시스턴트를 구축할 수 있습니다.

::: tip
Mistral AI는 OpenAI API와 호환되는 엔드포인트도 제공합니다.
[OpenAI API 호환성](#_openai_api_compatibility) 섹션에서 [Spring AI OpenAI](../openai/chat.md) 연동을 사용하여 Mistral 엔드포인트와 통신하는 방법을 확인하세요.
:::

## 사전 요구사항 {#_prerequisites}

Mistral AI 언어 모델에 접근하려면 Mistral AI에서 API를 생성해야 합니다.

[Mistral AI 등록 페이지](https://auth.mistral.ai/ui/registration)에서 계정을 생성하고 [API 키 페이지](https://console.mistral.ai/api-keys/)에서 토큰을 생성하세요.

Spring AI 프로젝트에는 console.mistral.ai에서 발급받은 `API Key` 값으로 설정해야 하는 `spring.ai.mistralai.api-key`라는 구성 속성이 정의되어 있습니다.

이 구성 속성은 `application.properties` 파일에 설정할 수 있습니다.

```properties
spring.ai.mistralai.api-key=<your-mistralai-api-key>
```

API 키와 같은 민감한 정보를 처리할 때 보안을 강화하려면 Spring Expression Language (SpEL)를 사용하여 커스텀 환경 변수를 참조할 수 있습니다.

```yaml
# application.yml에서
spring:
  ai:
    mistralai:
      api-key: ${MISTRALAI_API_KEY}
```

```bash
# 환경 변수 또는 .env 파일에서
export MISTRALAI_API_KEY=<your-mistralai-api-key>
```

애플리케이션 코드에서 프로그래밍 방식으로 이 구성을 설정할 수도 있습니다.

```java
// 안전한 소스 또는 환경 변수에서 API 키를 가져옵니다
String apiKey = System.getenv("MISTRALAI_API_KEY");
```

### 저장소 및 BOM 추가 {#_add_repositories_and_bom}

Spring AI 아티팩트는 Maven Central 및 Spring Snapshot 저장소에 배포됩니다.
빌드 시스템에 이러한 저장소를 추가하려면 [아티팩트 저장소](../../../get-started/project-setup.md#artifact-repositories) 섹션을 참조하세요.

의존성 관리를 돕기 위해 Spring AI는 전체 프로젝트에서 일관된 버전의 Spring AI를 사용하도록 보장하는 BOM(Bill of Materials)을 제공합니다.
빌드 시스템에 Spring AI BOM을 추가하려면 [의존성 관리](../../../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.

## 자동 구성 {#_auto_configuration}

Spring AI는 Mistral AI Chat Client를 위한 Spring Boot 자동 구성을 제공합니다.
이를 활성화하려면 프로젝트의 Maven `pom.xml` 파일에 다음 의존성을 추가하세요.

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-mistral-ai</artifactId>
</dependency>
```

또는 Gradle의 `build.gradle` 빌드 파일에 추가합니다.

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-mistral-ai'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리](../../../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.
:::

### Chat 속성 {#_chat_properties}

#### 재시도 속성 {#_retry_properties}

`spring.ai.retry` 접두사는 Mistral AI 챗 모델의 재시도 메커니즘을 구성하는 데 사용되는 속성 접두사입니다.

| 속성 | 설명 | 기본값 |
| --- | --- | --- |
| spring.ai.retry.max-attempts | 최대 재시도 횟수. | 10 |
| spring.ai.retry.backoff.initial-interval | 지수 백오프 정책의 초기 대기 시간. | 2초 |
| spring.ai.retry.backoff.multiplier | 백오프 간격 배수. | 5 |
| spring.ai.retry.backoff.max-interval | 최대 백오프 시간. | 3분 |
| spring.ai.retry.on-client-errors | false인 경우 NonTransientAiException을 던지고 `4xx` 클라이언트 오류 코드에 대해 재시도하지 않음 | false |
| spring.ai.retry.exclude-on-http-codes | 재시도를 트리거하지 않아야 하는 HTTP 상태 코드 목록(예: NonTransientAiException 발생). | 비어 있음 |
| spring.ai.retry.on-http-codes | 재시도를 트리거해야 하는 HTTP 상태 코드 목록(예: TransientAiException 발생). | 비어 있음 |

#### 연결 속성 {#_connection_properties}

`spring.ai.mistralai` 접두사는 OpenAI에 연결하는 데 사용되는 속성 접두사입니다.

| 속성 | 설명 | 기본값 |
| --- | --- | --- |
| spring.ai.mistralai.base-url | 연결할 URL | [api.mistral.ai](https://api.mistral.ai) |
| spring.ai.mistralai.api-key | API 키 | - |

#### 구성 속성 {#_configuration_properties}

::: info
챗 자동 구성의 활성화 및 비활성화는 이제 `spring.ai.model.chat` 접두사를 사용하는 최상위 속성을 통해 구성됩니다.

활성화하려면: spring.ai.model.chat=mistral (기본적으로 활성화되어 있음)

비활성화하려면: spring.ai.model.chat=none (또는 mistral과 일치하지 않는 모든 값)

이 변경 사항은 여러 모델을 구성할 수 있도록 하기 위해 적용되었습니다.
:::

`spring.ai.mistralai.chat` 접두사는 Mistral AI용 챗 모델 구현을 구성하는 데 사용되는 속성 접두사입니다.

| 속성 | 설명 | 기본값 |
| --- | --- | --- |
| spring.ai.model.chat | Mistral AI 챗 모델을 활성화합니다. | mistral |
| spring.ai.mistralai.chat.base-url | 챗 전용 URL을 제공하기 위한 `spring.ai.mistralai.base-url` 속성의 선택적 재정의 값. | - |
| spring.ai.mistralai.chat.api-key | 챗 전용 API 키를 제공하기 위한 `spring.ai.mistralai.api-key` 속성의 선택적 재정의 값. | - |
| spring.ai.mistralai.chat.model | 사용할 Mistral AI 챗 모델. | `mistral-small-2603` |
| spring.ai.mistralai.chat.temperature | 생성된 완성본의 겉보기 창의성을 제어하는 데 사용할 샘플링 온도. 값이 높을수록 출력이 더 무작위해지고, 값이 낮을수록 결과가 더 집중적이고 결정론적이 됩니다. 두 설정 간의 상호작용을 예측하기 어려우므로 동일한 완성 요청에 대해 `temperature`와 `top_p`를 함께 수정하는 것은 권장하지 않습니다. | 0.7 |
| spring.ai.mistralai.chat.max-tokens | 챗 완성에서 생성할 최대 토큰 수입니다. 입력 토큰과 생성된 토큰의 총 길이는 모델의 컨텍스트 길이에 의해 제한됩니다. | - |
| spring.ai.mistralai.chat.safe-prompt | 모든 대화 전에 보안 프롬프트를 삽입할지 여부를 나타냅니다. | false |
| spring.ai.mistralai.chat.random-seed | 이 기능은 베타(Beta) 버전입니다. 지정된 경우, 시스템은 동일한 시드와 파라미터를 사용한 반복 요청이 동일한 결과를 반환하도록 결정론적으로 샘플링하기 위해 최선을 다합니다. | - |
| spring.ai.mistralai.chat.stop | 이 토큰이 감지되면 생성을 중지합니다. 배열을 제공한 경우 해당 토큰 중 하나가 감지되면 중지합니다. | - |
| spring.ai.mistralai.chat.top-p | 온도 샘플링의 대안인 핵 샘플링(nucleus sampling)으로, 모델이 top_p 확률 질량을 가진 토큰의 결과를 고려합니다. 따라서 0.1은 상위 10% 확률 질량을 구성하는 토큰만 고려됨을 의미합니다. 일반적으로 이것 또는 `temperature` 중 하나만 변경하는 것을 권장합니다. | - |
| spring.ai.mistralai.chat.response-format | 모델이 출력해야 하는 형식을 지정하는 객체입니다. `{ "type": "json_object" }`로 설정하면 JSON 모드가 활성화되어 모델이 생성하는 메시지가 유효한 JSON임을 보장합니다. 스키마와 함께 `{ "type": "json_schema" }`로 설정하면 네이티브 구조화된 출력이 활성화되어 모델이 제공된 JSON 스키마와 일치함을 보장합니다. 자세한 내용은 [구조화된 출력](#structured-output) 섹션을 참조하세요. | - |
| spring.ai.mistralai.chat.reasoning-effort | 조정 가능한 추론 모델의 추론 노력 수준을 제어합니다. 유효한 값은 `high` 또는 `none`입니다. | - |
| spring.ai.mistralai.chat.tools | 모델이 호출할 수 있는 도구 목록입니다. 현재는 도구로서 함수만 지원됩니다. 모델이 JSON 입력을 생성할 수 있는 함수 목록을 제공하는 데 사용합니다. | - |
| spring.ai.mistralai.chat.tool-choice | 모델이 호출할 함수(있는 경우)를 제어합니다. `none`은 모델이 함수를 호출하지 않고 대신 메시지를 생성함을 의미합니다. `auto`는 모델이 메시지 생성 또는 함수 호출 중에서 선택할 수 있음을 의미합니다. `{"type: "function", "function": {"name": "my_function"}}`을 통해 특정 함수를 지정하면 모델이 해당 함수를 강제로 호출하도록 합니다. 함수가 없으면 기본값은 `none`입니다. 함수가 있으면 기본값은 `auto`입니다. | - |

::: info
`ChatModel` 및 `EmbeddingModel` 구현을 위해 공통 `spring.ai.mistralai.base-url` 및 `spring.ai.mistralai.api-key`를 재정의할 수 있습니다.
`spring.ai.mistralai.chat.base-url` 및 `spring.ai.mistralai.chat.api-key` 속성이 설정된 경우 공통 속성보다 우선 적용됩니다.
이는 서로 다른 모델 및 모델 엔드포인트에 대해 서로 다른 Mistral AI 계정을 사용하려는 경우에 유용합니다.
:::

::: tip
`spring.ai.mistralai.chat` 접두사가 붙은 모든 속성은 `Prompt` 호출 시 요청별 [런타임 옵션](#chat-options)을 추가하여 런타임에 재정의할 수 있습니다.
:::

## 런타임 옵션 {#chat-options}

[MistralAiChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/main/java/org/springframework/ai/mistralai/MistralAiChatOptions.java)는 사용할 모델, temperature, frequency penalty 등과 같은 모델 구성을 제공합니다.

시작 시 기본 옵션은 `MistralAiChatModel.builder().options(…)` 빌더 메서드 또는 `spring.ai.mistralai.chat.*` 속성을 통해 구성할 수 있습니다.

런타임에는 `Prompt` 호출에 새로운 요청별 옵션을 추가하여 기본 옵션을 재정의할 수 있습니다.
예를 들어 특정 요청에 대해 기본 모델과 temperature를 재정의하려면 다음과 같이 작성합니다.

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the names of 5 famous pirates.",
        MistralAiChatOptions.builder()
            .model(MistralAiApi.ChatModel.MISTRAL_MEDIUM.getValue())
            .temperature(0.5)
        .build()
    ));
```

::: tip
모델별 [MistralAiChatOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/main/java/org/springframework/ai/mistralai/MistralAiChatOptions.java) 외에도 [ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java)로 생성된 범용 [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) 인스턴스를 사용할 수 있습니다.
:::

## 도구 호출 {#_tool_calling}

`MistralAiChatModel`은 도구 호출을 지원합니다.
모델은 도구 실행을 요청할 수 있지만 도구를 직접 실행하지는 않으며, Spring AI가 실행을 처리합니다.

대부분의 애플리케이션의 경우 자동 등록되는 `ToolCallingAdvisor`와 함께 `ChatClient`를 사용하세요. [도구 호출](../../../tools/index.md)을 참조하세요.
직접 루프를 제어하는 저수준 제어의 경우 [ChatModel 도구 호출](../../../tools/chatmodel.md)을 참조하세요.

## 구조화된 출력 {#structured-output}

Mistral AI는 JSON Schema를 통한 네이티브 구조화된 출력을 지원하여 모델이 사용자가 지정한 구조를 엄격하게 준수하는 응답을 생성하도록 보장합니다.
이 기능은 Mistral Small 및 이후 모델에서 사용할 수 있습니다.

### 네이티브 구조화된 출력과 함께 ChatClient 사용하기 {#_using_chatclient_with_native_structured_output}

구조화된 출력을 사용하는 가장 간단한 방법은 `ChatClient` 고수준 API와 `ENABLE_NATIVE_STRUCTURED_OUTPUT` 어드바이저를 사용하는 것입니다.

```java
record ActorsFilms(String actor, List<String> movies) {}

ActorsFilms actorsFilms = ChatClient.create(chatModel).prompt()
    .advisors(AdvisorParams.ENABLE_NATIVE_STRUCTURED_OUTPUT)
    .user("Generate the filmography of 5 movies for Tom Hanks.")
    .call()
    .entity(ActorsFilms.class);
```

이 접근 방식은 다음 작업을 자동으로 수행합니다.
- Java 클래스로부터 JSON 스키마 생성
- 네이티브 구조화된 출력을 사용하도록 모델 구성
- 응답을 지정된 타입으로 파싱

### ResponseFormat 직접 사용하기 {#_using_responseformat_directly}

더 세밀한 제어를 위해 `MistralAiChatOptions`와 함께 `ResponseFormat` 클래스를 사용할 수 있습니다.

```java
record MovieRecommendation(String title, String director, int year, String plotSummary) {}

var options = MistralAiChatOptions.builder()
    .model(MistralAiApi.ChatModel.MISTRAL_SMALL.getValue())
    .responseFormat(ResponseFormat.jsonSchema(MovieRecommendation.class))
    .build();

ChatResponse response = chatModel.call(
    new Prompt("Recommend a classic science fiction movie.", options));
```

`ResponseFormat` 클래스는 여러 팩토리 메서드를 제공합니다.

- `ResponseFormat.text()` - 일반 텍스트 출력을 반환합니다 (기본값).
- `ResponseFormat.jsonObject()` - 유효한 JSON을 반환합니다 (스키마 강제 없음).
- `ResponseFormat.jsonSchema(Class<?>)` - Java 클래스로부터 스키마를 생성합니다.
- `ResponseFormat.jsonSchema(String)` - JSON 스키마 문자열을 사용합니다.
- `ResponseFormat.jsonSchema(Map)` - JSON 스키마 맵을 사용합니다.

### JSON 모드 vs 구조화된 출력 {#_json_mode_vs_structured_output}

Mistral AI는 두 가지 JSON 관련 모드를 지원합니다.

- ***JSON 모드*** (`json_object`): 유효한 JSON 출력을 보장하지만 특정 구조를 강제하지는 않습니다.
- ***구조화된 출력*** (`json_schema`): 사용자의 JSON 스키마와 일치하는 출력을 보장합니다.

```java
// JSON 모드 - 유효한 모든 JSON 허용
var jsonMode = MistralAiChatOptions.builder()
    .responseFormat(ResponseFormat.jsonObject())
    .build();

// 구조화된 출력 - 특정 스키마 강제 적용
var structuredOutput = MistralAiChatOptions.builder()
    .responseFormat(ResponseFormat.jsonSchema(MyClass.class))
    .build();
```

구조화된 출력에 대한 자세한 내용은 [구조화된 출력](../../../structured-output/index.md) 문서를 참조하세요.

## 추론 모델 {#_reasoning_models}

Mistral은 추론에 대해 두 가지 접근 방식을 제공합니다.

- 조정 가능(Adjustable): `reasoning_effort` 파라미터를 통해 Mistral Small 4 및 Mistral Medium 3.5에서 사용할 수 있습니다.
  모델이 다양한 수준으로 생각할 수 있도록 합니다.
- 네이티브(Native): Magistral 모델 제품군에서 사용할 수 있습니다.
  이러한 모델은 항상 추론 추적(reasoning traces)을 생성하며 심층 추론 작업을 위해 특별히 제작되었습니다.

### 추론 노력 {#_reasoning_effort}

`MistralAiChatOptions`의 `reasoningEffort` 속성을 사용하여 추론 노력을 구성할 수 있습니다.
이를 통해 모델이 응답을 생성하기 전에 추론에 소비하는 계산 노력의 양을 조정할 수 있습니다.

```java
var options = MistralAiChatOptions.builder()
    .model(MistralAiApi.ChatModel.MISTRAL_SMALL.getValue()) // 또는 조정 가능한 모든 추론 모델
    .reasoningEffort(MistralAiApi.ChatCompletionRequest.ReasoningEffort.HIGH)
    .build();

ChatResponse response = chatModel.call(
    new Prompt("Solve this complex math problem...", options));
```

### 추론 내용 {#_reasoning_content}

Mistral은 답변의 내용을 순서가 지정된 청크(chunk) 목록으로 반환합니다. 여기에는 추론 모델의 생각(thinking), 텍스트, 인용 참조가 포함됩니다.
Spring AI는 각 청크를 청크 순서대로 `AssistantMessage`의 `MessagePart` 하나에 매핑합니다.

- thinking 청크는 `ReasoningPart`가 되며, `getReasoning()`을 통해 읽을 수 있습니다.
  해당 청크의 `provider` 속성(`MessagePart.PROVIDER_ATTRIBUTE`)은 `mistral_ai`로 설정되며, Mistral이 thinking에 첨부한 서명이 페이로드에 유지됩니다.
- text 청크는 `TextPart`가 되며, `getText()`가 이를 결합합니다.
- 인용 참조 또는 이미지 청크는 청크를 JSON으로 보관하는 `UnknownPart`가 되어 제자리에서 재생(replay)됩니다.
  thinking 내부의 참조는 `ReasoningPart`에 유지되지 않으므로 `reference_thinking_content` 메타데이터에서 읽어야 합니다.
- Mistral이 별도의 필드로 반환하는 도구 호출은 내용 뒤에 오는 `ToolCallPart`가 됩니다.

스트리밍 시 thinking 및 text 델타는 `MessageAggregator`에 의해 일련의 델타당 하나의 파트로 집계됩니다.

```java
ChatResponse response = chatModel.call(new Prompt("Solve this complex math problem..."));

AssistantMessage message = response.getResult().getOutput();

for (ReasoningPart reasoning : message.getReasoning()) {
    System.out.println("Model's thinking process:");
    System.out.println(reasoning.text());
}
```

Mistral은 추론 모델의 thinking을 나머지 대화와 함께 다시 보낼 것을 권장합니다.
따라서 어시스턴트 메시지는 파트 순서대로 콘텐츠 청크로 재생되고, 그 추론은 thinking 청크로 재생되어 도구 호출 루프의 라운드 간에도 추론이 유지됩니다.
`provider` 속성에 명시된 대로 Mistral이 생성한 추론만 재생됩니다. 메시지 파트 없이 대화 기록이 저장되거나 재구성되면 손실되며, 다른 프로바이더가 생성한 추론은 전송되지 않습니다.
이전 버전에서 빌드된 메시지와 같이 추론 파트가 없는 어시스턴트 메시지는 `thinking_content` 메타데이터 키 아래의 thinking으로 폴백(fallback)되며, 텍스트 앞에 thinking 청크로 재생됩니다.
추론이나 다른 Mistral 청크가 없는 어시스턴트 메시지는 이전과 마찬가지로 텍스트로 전송됩니다.

`AssistantMessage`에는 다음과 같은 메타데이터 키도 사용할 수 있습니다.

- `reference_content`: 추적성 및 인용을 위해 모델 응답을 소스 문서에 연결하는 고유 키입니다.
- `reference_thinking_content`: 추적성 및 인용을 위해 모델의 추론 단계를 소스 문서에 연결하는 고유 키입니다(추론 모델에서만 접근 가능할 수 있음).
- `thinking_content`: `getReasoning()`으로 대체되어 지원 중단(deprecated)된 thinking 텍스트입니다.

## 멀티모달 {#_multimodal}

멀티모달리티(Multimodality)는 텍스트, 이미지, 오디오 및 기타 데이터 형식을 포함한 다양한 소스의 정보를 모델이 동시에 이해하고 처리할 수 있는 능력을 의미합니다.
Mistral AI는 텍스트 및 시각(vision) 모달리티를 지원합니다.

### 비전 {#_vision}

Mistral AI 모델은 비전 멀티모달 지원을 제공합니다.
자세한 내용은 [Vision](https://docs.mistral.ai/capabilities/vision/) 가이드를 참조하세요.

Mistral AI의 [User Message API](https://docs.mistral.ai/api/#tag/chat/operation/chat_completion_v1_chat_completions_post)는 메시지와 함께 base64로 인코딩된 이미지 목록 또는 이미지 URL을 포함할 수 있습니다.
Spring AI의 [Message](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/messages/Message.java) 인터페이스는 [Media](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-commons/src/main/java/org/springframework/ai/content/Media.java) 타입을 도입하여 멀티모달 AI 모델을 지원합니다.
이 타입은 Spring의 `org.springframework.util.MimeType`과 원시 미디어 데이터를 위한 `org.springframework.core.io.Resource`를 활용하여 메시지의 미디어 첨부 파일에 대한 데이터와 세부 정보를 포함합니다.

다음은 사용자 텍스트와 이미지의 결합을 보여주는 `MistralAiChatModelIT.java`에서 발췌한 코드 예제입니다.

::: code-group

```java [MediaPart]
var imageResource = new ClassPathResource("/multimodal.test.png");

var userMessage = UserMessage.builder()
    .part(TextPart.of("Explain what do you see on this picture?"))
    .part(MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG, imageResource)))
    .build();

ChatResponse response = chatModel.call(new Prompt(userMessage,
        ChatOptions.builder().model(MistralAiApi.ChatModel.MISTRAL_MEDIUM.getValue()).build()));
```

```java [media(…)]
var imageResource = new ClassPathResource("/multimodal.test.png");

var userMessage = UserMessage.builder()
    .text("Explain what do you see on this picture?")
    .media(new Media(MimeTypeUtils.IMAGE_PNG, imageResource))
    .build();

ChatResponse response = chatModel.call(new Prompt(userMessage,
        ChatOptions.builder().model(MistralAiApi.ChatModel.MISTRAL_MEDIUM.getValue()).build()));
```

:::

또는 이미지 URL을 사용하는 방식도 동일합니다.

::: code-group

```java [MediaPart]
var userMessage = UserMessage.builder()
    .part(TextPart.of("Explain what do you see on this picture?"))
    .part(MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG,
            URI.create("https://docs.spring.io/spring-ai/reference/_images/multimodal.test.png"))))
    .build();

ChatResponse response = chatModel.call(new Prompt(userMessage,
        ChatOptions.builder().model(MistralAiApi.ChatModel.MISTRAL_MEDIUM.getValue()).build()));
```

```java [media(…)]
var userMessage = UserMessage.builder()
    .text("Explain what do you see on this picture?")
    .media(new Media(MimeTypeUtils.IMAGE_PNG,
            URI.create("https://docs.spring.io/spring-ai/reference/_images/multimodal.test.png")))
    .build();

ChatResponse response = chatModel.call(new Prompt(userMessage,
        ChatOptions.builder().model(MistralAiApi.ChatModel.MISTRAL_MEDIUM.getValue()).build()));
```

:::

::: tip
여러 이미지를 전달할 수도 있습니다.
:::

이 예제는 모델이 `multimodal.test.png` 이미지를 입력으로 받는 것을 보여줍니다.

![Multimodal Test Image](/spring-ai/multimodal.test.png)

"Explain what do you see on this picture?"라는 텍스트 메시지와 함께 다음과 같은 응답을 생성합니다.

```text
This is an image of a fruit bowl with a simple design. The bowl is made of metal with curved wire edges that
create an open structure, allowing the fruit to be visible from all angles. Inside the bowl, there are two
yellow bananas resting on top of what appears to be a red apple. The bananas are slightly overripe, as
indicated by the brown spots on their peels. The bowl has a metal ring at the top, likely to serve as a handle
for carrying. The bowl is placed on a flat surface with a neutral-colored background that provides a clear
view of the fruit inside.
```

## OpenAI API 호환성 {#_openai_api_compatibility}

Mistral은 OpenAI API와 호환되므로 [Spring AI OpenAI](../openai/chat.md) 클라이언트를 사용하여 Mistral과 통신할 수 있습니다.
이를 위해 OpenAI 기본 URL을 Mistral AI 플랫폼으로 설정하고(`spring.ai.openai.chat.base-url=https://api.mistral.ai/v1`), Mistral 모델을 선택한 후(`spring.ai.openai.chat.model=mistral-small-latest`), Mistral AI API 키를 설정해야 합니다(`spring.ai.openai.chat.api-key=<YOUR MISTRAL API KEY`).

Spring AI OpenAI를 통해 Mistral을 사용하는 예제는 [MistralWithOpenAiChatModelIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/proxy/MistralWithOpenAiChatModelIT.java) 테스트를 확인하세요.

## 샘플 컨트롤러 (자동 구성) {#_sample_controller_auto_configuration}

새로운 Spring Boot 프로젝트를 [생성](https://start.spring.io/)하고 pom(또는 gradle) 의존성에 `spring-ai-starter-model-mistral-ai`를 추가합니다.

Mistral AI 챗 모델을 활성화하고 구성하려면 `src/main/resources` 디렉터리 아래에 `application.properties` 파일을 추가합니다.

```application.properties
spring.ai.mistralai.api-key=YOUR_API_KEY
spring.ai.mistralai.chat.model=mistral-small-latest
spring.ai.mistralai.chat.temperature=0.7
```

::: tip
`api-key`를 본인의 Mistral AI 인증 정보로 교체하세요.
:::

이렇게 하면 클래스에 주입할 수 있는 `MistralAiChatModel` 구현체가 생성됩니다.
다음은 텍스트 생성을 위해 챗 모델을 사용하는 간단한 `@RestController` 클래스의 예제입니다.

```java
@RestController
public class ChatController {

    private final MistralAiChatModel chatModel;

    @Autowired
    public ChatController(MistralAiChatModel chatModel) {
        this.chatModel = chatModel;
    }

    @GetMapping("/ai/generate")
    public Map<String,String> generate(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        return Map.of("generation", this.chatModel.call(message));
    }

    @GetMapping("/ai/generateStream")
	public Flux<ChatResponse> generateStream(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        var prompt = new Prompt(new UserMessage(message));
        return this.chatModel.stream(prompt);
    }
}
```

## 수동 구성 {#_manual_configuration}

[MistralAiChatModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/main/java/org/springframework/ai/mistralai/MistralAiChatModel.java)은 `ChatModel` 및 `StreamingChatModel`을 구현하며, [저수준 MistralAiApi 클라이언트](#low-level-api)를 사용하여 Mistral AI 서비스에 연결합니다.

프로젝트의 Maven `pom.xml` 파일에 `spring-ai-mistral-ai` 의존성을 추가합니다.

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-mistral-ai</artifactId>
</dependency>
```

또는 Gradle의 `build.gradle` 빌드 파일에 추가합니다.

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-mistral-ai'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리](../../../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.
:::

그런 다음 `MistralAiChatModel`을 생성하고 텍스트 생성에 사용합니다.

```java
var mistralAiApi = MistralAiApi.builder()
    .apiKey(System.getenv("MISTRAL_AI_API_KEY"))
    .build();

var chatModel = MistralAiChatModel.builder()
    .mistralAiApi(mistralAiApi)
    .options(MistralAiChatOptions.builder()
        .model(MistralAiApi.ChatModel.MISTRAL_MEDIUM.getValue())
        .temperature(0.4)
        .maxTokens(200)
        .build())
    .build();

ChatResponse response = this.chatModel.call(
    new Prompt("Generate the names of 5 famous pirates."));

// 또는 스트리밍 응답 사용 시
Flux<ChatResponse> response = this.chatModel.stream(
    new Prompt("Generate the names of 5 famous pirates."));
```

`MistralAiChatOptions`는 챗 요청에 대한 구성 정보를 제공합니다.
`MistralAiChatOptions.Builder`는 플루언트(fluent) 방식의 옵션 빌더입니다.

### 저수준 MistralAiApi 클라이언트 {#low-level-api}

[MistralAiApi](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/main/java/org/springframework/ai/mistralai/api/MistralAiApi.java)는 [Mistral AI API](https://docs.mistral.ai/api/)를 위한 경량 Java 클라이언트를 제공합니다.

다음은 API를 프로그래밍 방식으로 사용하는 방법을 보여주는 간단한 코드 스니펫입니다.

```java
MistralAiApi mistralAiApi = MistralAiApi.builder()
    .apiKey(System.getenv("MISTRAL_AI_API_KEY"))
    .build();

ChatCompletionMessage chatCompletionMessage =
    new ChatCompletionMessage("Hello world", Role.USER);

// 동기식 요청
ResponseEntity<ChatCompletion> response = this.mistralAiApi.chatCompletionEntity(
    new ChatCompletionRequest(List.of(this.chatCompletionMessage), MistralAiApi.ChatModel.MISTRAL_MEDIUM.getValue(), 0.8, false));

// 스트리밍 요청
Flux<ChatCompletionChunk> streamResponse = this.mistralAiApi.chatCompletionStream(
        new ChatCompletionRequest(List.of(this.chatCompletionMessage), MistralAiApi.ChatModel.MISTRAL_MEDIUM.getValue(), 0.8, true));
```

자세한 내용은 [MistralAiApi.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/main/java/org/springframework/ai/mistralai/api/MistralAiApi.java)의 JavaDoc을 참조하세요.

#### MistralAiApi 샘플 {#_mistralaiapi_samples}

- [MistralAiApiIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/test/java/org/springframework/ai/mistralai/api/MistralAiApiIT.java) 테스트는 경량 라이브러리를 사용하는 방법에 대한 몇 가지 일반적인 예제를 제공합니다.
- [PaymentStatusFunctionCallingIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/test/java/org/springframework/ai/mistralai/api/tool/PaymentStatusFunctionCallingIT.java) 테스트는 저수준 API를 사용하여 도구 함수를 호출하는 방법을 보여줍니다.
  [Mistral AI 함수 호출](https://docs.mistral.ai/guides/function-calling/) 튜토리얼을 기반으로 합니다.

## Mistral AI OCR {#_mistral_ai_ocr}

Spring AI는 Mistral AI를 통한 광학 문자 인식(OCR)을 지원합니다.
이를 통해 문서에서 텍스트와 이미지 데이터를 추출할 수 있습니다.

## 사전 요구사항 {#_prerequisites_2}

Mistral AI 언어 모델에 접근하려면 Mistral AI에서 API를 생성해야 합니다.
[Mistral AI 등록 페이지](https://auth.mistral.ai/ui/registration)에서 계정을 생성하고 [API 키 페이지](https://console.mistral.ai/api-keys/)에서 토큰을 생성하세요.

### 의존성 추가 {#_add_dependencies}

Mistral AI OCR API를 사용하려면 프로젝트에 `spring-ai-mistral-ai` 의존성을 추가해야 합니다.

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-mistral-ai</artifactId>
</dependency>
```

또는 Gradle의 `build.gradle` 빌드 파일에 추가합니다.

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-mistral-ai'
}
```

### 자동 구성 {#_auto_configuration_2}

`spring-ai-starter-model-mistral-ai` 스타터는 `MistralOcrApi` 빈도 자동으로 구성합니다(`MistralAiOcrAutoConfiguration`).
다른 Mistral AI 모델과 마찬가지로 기본적으로 활성화되어 있습니다.
Spring AI에는 범용 OCR 모델이 없으므로, 다음과 같이 `MistralOcrApi`를 주입하여 호출하세요.

| 속성 | 설명 | 기본값 |
| --- | --- | --- |
| spring.ai.model.ocr | Mistral AI OCR 클라이언트를 활성화합니다. 비활성화하려면 `none`으로 설정하세요. | mistral |
| spring.ai.mistralai.ocr.api-key | OCR을 위한 `spring.ai.mistralai.api-key`의 선택적 재정의 값. | - |
| spring.ai.mistralai.ocr.base-url | OCR API의 기본 URL. | [api.mistral.ai](https://api.mistral.ai) |

### 저수준 MistralOcrApi 클라이언트 {#_low_level_mistralocrapi_client}

[MistralOcrApi](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/main/java/org/springframework/ai/mistralai/ocr/MistralOcrApi.java)는 [Mistral AI OCR API](https://docs.mistral.ai/api/#tag/OCR)를 위한 경량 Java 클라이언트를 제공합니다.

다음은 API를 프로그래밍 방식으로 사용하는 방법을 보여주는 간단한 코드 스니펫입니다.

```java
MistralOcrApi mistralAiApi = new MistralOcrApi(System.getenv("MISTRAL_AI_API_KEY"));

String documentUrl = "https://arxiv.org/pdf/2201.04234";
MistralOcrApi.OCRRequest request = new MistralOcrApi.OCRRequest(
        MistralOcrApi.OCRModel.MISTRAL_OCR_LATEST.getValue(), "test_id",
        new MistralOcrApi.OCRRequest.DocumentURLChunk(documentUrl), List.of(0, 1, 2), true, 5, 50);

ResponseEntity<MistralOcrApi.OCRResponse> response = mistralAiApi.ocr(request);
```

자세한 내용은 [MistralOcrApi.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/main/java/org/springframework/ai/mistralai/ocr/MistralOcrApi.java)의 JavaDoc을 참조하세요.

#### MistralOcrApi 샘플 {#_mistralocrapi_sample}

- [MistralOcrApiIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/test/java/org/springframework/ai/mistralai/ocr/MistralOcrApiIT.java) 테스트는 경량 라이브러리를 사용하는 방법에 대한 몇 가지 일반적인 예제를 제공합니다.