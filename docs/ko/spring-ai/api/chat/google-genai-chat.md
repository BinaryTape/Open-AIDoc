# Google GenAI Chat

[Google GenAI API](https://ai.google.dev/gemini-api/docs)를 사용하면 개발자가 Gemini Developer API 또는 Vertex AI를 통해 Google의 Gemini 모델을 활용하는 생성형 AI 애플리케이션을 구축할 수 있습니다.
Google GenAI API는 멀티모달(multimodal) 프롬프트를 입력으로 지원하며 텍스트 또는 코드를 출력합니다.
멀티모달 모델은 이미지, 비디오, 텍스트 등 여러 양식(modality)의 정보를 처리할 수 있습니다. 예를 들어, 모델에 쿠키 접시 사진을 전송하고 해당 쿠키의 레시피를 요청할 수 있습니다.

Gemini는 멀티모달 사용 사례를 위해 설계된 Google DeepMind에서 개발한 생성형 AI 모델 제품군입니다. Gemini API를 사용하면 Gemini Flash-Lite, Gemini Flash 또는 Gemini Pro와 같은 [다양한 모델](https://ai.google.dev/gemini-api/docs/models)에 액세스할 수 있습니다.

이 구현체는 두 가지 인증 모드를 제공합니다:

- ***Gemini Developer API***: 빠른 프로토타이핑 및 개발을 위해 API 키 사용
- ***Vertex AI***: 엔터프라이즈 기능을 포함한 프로덕션 배포를 위해 Google Cloud 자격 증명 사용

[Gemini API 레퍼런스](https://ai.google.dev/api)

## 사전 요구 사항 {#_prerequisites}

다음 인증 방법 중 하나를 선택하세요:

### 옵션 1: Gemini Developer API (API 키) {#_option_1_gemini_developer_api_api_key}

- [Google AI Studio](https://aistudio.google.com/app/apikey)에서 API 키를 발급받습니다.
- API 키를 환경 변수 또는 애플리케이션 프로퍼티에 설정합니다.

### 옵션 2: Vertex AI (Google Cloud) {#_option_2_vertex_ai_google_cloud}

- 사용 중인 OS에 적합한 [gcloud](https://cloud.google.com/sdk/docs/install) CLI를 설치합니다.
- 다음 명령을 실행하여 인증합니다.
  `PROJECT_ID`를 Google Cloud 프로젝트 ID로, `ACCOUNT`를 Google Cloud 사용자 이름으로 바꿉니다.

```
gcloud config set project <PROJECT_ID> &&
gcloud auth application-default login <ACCOUNT>
```

## 자동 구성 (Auto-configuration) {#_auto_configuration}

::: info
Spring AI 자동 구성 및 스타터 모듈의 아티팩트 이름에 중요한 변경 사항이 있었습니다.
자세한 내용은 [업그레이드 노트](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)를 참조하세요.
:::

Spring AI는 Google GenAI Chat Client에 대한 Spring Boot 자동 구성을 제공합니다.
이를 활성화하려면 프로젝트의 Maven `pom.xml` 또는 Gradle `build.gradle` 빌드 파일에 다음 의존성을 추가하세요:

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-google-genai</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-google-genai'
}
```

:::

::: tip
빌드 파일에 Spring AI BOM을 추가하는 방법은 [의존성 관리(Dependency Management)](../../getting-started.md#dependency-management) 섹션을 참조하세요.
:::

### Chat 프로퍼티 {#_chat_properties}

::: info
Chat 자동 구성의 활성화 및 비활성화는 이제 `spring.ai.model.chat` 접두사를 사용하는 최상위 프로퍼티를 통해 구성됩니다.

활성화하려면: `spring.ai.model.chat=google-genai` (기본적으로 활성화되어 있음)

비활성화하려면: `spring.ai.model.chat=none` (또는 `google-genai`와 일치하지 않는 임의의 값)

이 변경 사항은 다중 모델 구성을 지원하기 위해 적용되었습니다.
:::

#### 연결 프로퍼티 {#_connection_properties}

`spring.ai.google.genai` 접두사는 Google GenAI에 연결할 수 있도록 하는 프로퍼티 접두사로 사용됩니다.

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| spring.ai.model.chat | Chat Model 클라이언트 활성화 | google-genai |
| spring.ai.google.genai.api-key | Gemini Developer API용 API 키. 제공되면 클라이언트는 Vertex AI 대신 Gemini Developer API를 사용합니다. | - |
| spring.ai.google.genai.project-id | Google Cloud Platform 프로젝트 ID (Vertex AI 모드에 필수) | - |
| spring.ai.google.genai.location | Google Cloud 리전 (Vertex AI 모드에 필수) | - |
| spring.ai.google.genai.credentials-uri | Google Cloud 자격 증명 URI. 제공되면 인증을 위한 `GoogleCredentials` 인스턴스를 생성하는 데 사용됩니다. | - |

#### Chat 모델 프로퍼티 {#_chat_model_properties}

`spring.ai.google.genai.chat` 접두사는 Google GenAI Chat의 채팅 모델 구현을 구성할 수 있는 프로퍼티 접두사입니다.

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| spring.ai.google.genai.chat.model | 사용할 지원되는 [Google GenAI Chat 모델](https://ai.google.dev/gemini-api/docs/models). `gemini-2.5-flash`, `gemini-2.5-flash-lite`, `gemini-2.5-pro`, `gemini-3.1-pro-preview`, `gemini-3.1-flash-lite`, `gemini-3.5-flash` 등이 포함됩니다. | gemini-2.5-flash |
| spring.ai.google.genai.chat.response-mime-type | 생성된 후보 텍스트의 출력 응답 MIME 타입. | `text/plain`: (기본값) 텍스트 출력 또는 `application/json`: JSON 응답. |
| spring.ai.google.genai.chat.google-search-retrieval | Google 검색 접지(Grounding) 기능 사용 여부 | `true` 또는 `false`, 기본값은 `false`. |
| spring.ai.google.genai.chat.include-server-side-tool-invocations | `true`인 경우 API 응답의 메타데이터에 서버 측 도구 호출 및 응답(예: Google 검색 호출)이 포함되어 서버의 도구 사용 내역을 확인할 수 있습니다. Vertex AI는 지원하지 않으며 Gemini Developer API (MLDev)에서만 지원됩니다. [서버 측 도구 호출](#server-side-tool-invocations)을 참조하세요. | `false` |
| spring.ai.google.genai.chat.temperature | 출력의 무작위성을 제어합니다. 값의 범위는 [0.0, 1.0]입니다. 1.0에 가까울수록 더 다양한 응답이 생성되고, 0.0에 가까울수록 일반적으로 모델로부터 덜 파격적인(일관된) 응답이 생성됩니다. | - |
| spring.ai.google.genai.chat.top-k | 샘플링 시 고려할 최대 토큰 수입니다. 생성 모델은 Top-k와 핵(nucleus) 샘플링을 결합하여 사용합니다. Top-k 샘플링은 확률이 가장 높은 topK개 토큰의 집합을 고려합니다. | - |
| spring.ai.google.genai.chat.top-p | 샘플링 시 고려할 토큰의 최대 누적 확률입니다. 생성 모델은 Top-k와 핵 샘플링을 결합하여 사용합니다. 핵 샘플링은 확률 합이 최소 topP 이상인 가장 작은 토큰 집합을 고려합니다. | - |
| spring.ai.google.genai.chat.candidate-count | 반환할 생성 응답 메시지의 수입니다. 이 값은 [1, 8] 사이여야 합니다. 기본값은 1입니다. | 1 |
| spring.ai.google.genai.chat.max-output-tokens | 생성할 최대 토큰 수입니다. | - |
| spring.ai.google.genai.chat.frequency-penalty | 반복을 줄이기 위한 빈도 페널티(Frequency penalty)입니다. | - |
| spring.ai.google.genai.chat.presence-penalty | 반복을 줄이기 위한 프레즌스 페널티(Presence penalty)입니다. | - |
| spring.ai.google.genai.chat.thinking-budget | 생각(thinking) 프로세스를 위한 생각 예산(토큰 수)입니다. [Thinking 구성](#thinking-config)을 참조하세요. | - |
| spring.ai.google.genai.chat.thinking-level | 모델이 생성해야 하는 생각 토큰의 수준입니다. 유효한 값: `LOW`, `HIGH`, `THINKING_LEVEL_UNSPECIFIED`. [Thinking 구성](#thinking-config)을 참조하세요. | - |
| spring.ai.google.genai.chat.include-thoughts | 함수 호출을 위한 사고 서명(thought signatures)을 활성화합니다. 도구 호출 루프 중 유효성 검사 오류를 방지하기 위해 Gemini 3 Pro에서는 ***필수***입니다. [사고 서명](#thought-signatures)을 참조하세요. | false |
| spring.ai.google.genai.chat.tool-callbacks | ChatModel에 등록할 도구 콜백입니다. | - |
| spring.ai.google.genai.chat.safety-settings | [Google GenAI Safety Settings](https://ai.google.dev/gemini-api/docs/safety-settings)에 정의된 안전 필터를 제어하기 위한 안전 설정 목록입니다. 각 안전 설정에는 메서드, 임계값 및 카테고리가 포함될 수 있습니다. | - |
| spring.ai.google.genai.chat.cached-content-name | 이 요청에 사용할 캐시된 콘텐츠의 이름입니다. `use-cached-content=true`와 함께 설정하면 캐시된 콘텐츠가 컨텍스트로 사용됩니다. [캐시된 콘텐츠](#cached-content)를 참조하세요. | - |
| spring.ai.google.genai.chat.use-cached-content | 사용 가능한 경우 캐시된 콘텐츠를 사용할지 여부입니다. `true`이고 `cached-content-name`이 설정된 경우 시스템은 캐시된 콘텐츠를 사용합니다. | false |
| spring.ai.google.genai.chat.auto-cache-threshold | 이 토큰 임계값을 초과하는 프롬프트를 자동으로 캐시합니다. 설정하면 이 값보다 큰 프롬프트는 재사용을 위해 자동으로 캐시됩니다. 자동 캐싱을 비활성화하려면 null로 설정하세요. | - |
| spring.ai.google.genai.chat.auto-cache-ttl | ISO-8601 형식의 자동 캐시 콘텐츠 유효 기간(Duration)입니다(예: 1시간의 경우 `PT1H`). 자동 캐싱이 활성화된 경우 사용됩니다. | PT1H |
| spring.ai.google.genai.chat.enable-cached-content | 캐시된 콘텐츠 관리를 위한 `GoogleGenAiCachedContentService` 빈을 활성화합니다. | true |
| spring.ai.google.genai.chat.service-tier | 요청에 사용할 서비스 티어입니다. 유효한 값: `STANDARD`, `PRIORITY`, `FLEX`. | - |
| spring.ai.google.genai.chat.tool-choice.mode | 도구가 제공될 때 모델이 함수를 선택하는 방식을 제어합니다. 유효한 값: `AUTO` (모델이 결정), `ANY` (항상 함수 호출), `VALIDATED` (함수 호출 또는 자연어), `NONE` (함수 호출 없음). [도구 선택](#tool-choice)을 참조하세요. | - |
| spring.ai.google.genai.chat.tool-choice.allowed-function-names | 모델이 호출할 수 있는 함수 이름의 쉼표로 구분된 목록입니다. `tool-choice.mode`가 `ANY` 또는 `VALIDATED`일 때만 적용되며, 다른 모드에서는 무시됩니다. | - |

::: tip
`spring.ai.google.genai.chat` 접두사가 붙은 모든 프로퍼티는 `Prompt` 호출에 요청별 [런타임 옵션](#chat-options)을 추가하여 런타임에 재정의할 수 있습니다.
:::

## 런타임 옵션 {#chat-options}

[GoogleGenAiChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-google-genai/src/main/java/org/springframework/ai/google/genai/GoogleGenAiChatOptions.java)는 temperature, topK 등과 같은 모델 구성을 제공합니다.

시작 시 기본 옵션은 `GoogleGenAiChatModel(client, options)` 생성자 또는 `spring.ai.google.genai.chat.*` 프로퍼티를 통해 구성할 수 있습니다.

런타임 시 `Prompt` 호출에 요청별 새 옵션을 추가하여 기본 옵션을 재정의할 수 있습니다.
예를 들어, 특정 요청에 대해 기본 temperature를 재정의하려면 다음과 같이 작성합니다:

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the names of 5 famous pirates.",
        GoogleGenAiChatOptions.builder()
            .temperature(0.4)
        .build()
    ));
```

::: tip
모델별 전용 `GoogleGenAiChatOptions` 외에도 [ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java)로 생성된 범용 [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) 인스턴스를 사용할 수도 있습니다.
:::

## 도구 호출 (Tool Calling) {#_tool_calling}

`GoogleGenAiChatModel`은 도구 호출을 지원합니다. 모델은 도구 실행을 요청할 수 있지만 도구를 직접 실행하지는 않으며, Spring AI가 실행을 처리합니다.

대부분의 애플리케이션의 경우 자동 등록되는 `ToolCallingAdvisor`와 함께 `ChatClient`를 사용하는 것이 좋습니다. 자세한 내용은 [도구 호출](../tools.md)을 참조하세요. 루프를 직접 제어하는 저수준 제어가 필요한 경우 [ChatModel 도구 호출](../tools/chatmodel-tool-calling.md)을 참조하세요.

Google의 기본 제공 도구(검색, 지도, URL 컨텍스트) 및 이를 클라이언트 측 함수 호출과 결합하는 방법은 아래의 [서버 측 도구 호출](#server-side-tool-invocations)을 참조하세요.

### 도구 선택 (Tool Choice) {#tool-choice}

`GoogleGenAiChatOptions.ToolChoice`는 도구가 제공될 때 모델이 함수를 선택하는 방식을 구성합니다.
이는 Google GenAI의 [FunctionCallingConfig](https://ai.google.dev/api/generate-content#v1beta.FunctionCallingConfig)에 매핑됩니다.

| 모드 | 동작 |
| --- | --- |
| `AUTO` | 모델이 함수를 호출할지 아니면 자연어 응답을 반환할지 결정합니다 (기본 동작). |
| `ANY` | 모델이 항상 함수 호출을 예측합니다. `allowedFunctionNames`가 설정된 경우 해당 함수로 호출이 제한됩니다. |
| `VALIDATED` | 모델이 함수를 호출하거나 자연어 응답을 반환할 수 있습니다. `allowedFunctionNames`가 설정된 경우 해당 함수로 호출이 제한됩니다. |
| `NONE` | 모델이 어떤 함수도 호출하지 않고 자연어 응답을 반환합니다. |

::: info
`allowedFunctionNames`는 모드가 `ANY` 또는 `VALIDATED`일 때만 적용되며, `AUTO` 및 `NONE`의 경우에는 자동으로 무시됩니다.
:::

#### 프로그래밍 방식 구성 {#_programmatic_configuration}

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "What is the weather in Paris?",
        GoogleGenAiChatOptions.builder()
            .toolChoice(new GoogleGenAiChatOptions.ToolChoice(
                GoogleGenAiChatOptions.ToolChoice.Mode.ANY,
                List.of("get_weather")))
            .build()
    ));
```

특정 함수로 제한하지 않고 모드를 적용하려면 다음과 같이 작성합니다:

```java
GoogleGenAiChatOptions.builder()
    .toolChoice(new GoogleGenAiChatOptions.ToolChoice(
        GoogleGenAiChatOptions.ToolChoice.Mode.NONE, null))
    .build();
```

#### 프로퍼티 기반 구성 {#_property_based_configuration}

```application.properties
# 모델이 항상 함수를 호출하도록 강제
spring.ai.google.genai.chat.tool-choice.mode=ANY

# 선택적으로 특정 함수로 제한 (모드가 ANY 또는 VALIDATED일 때만 적용됨)
spring.ai.google.genai.chat.tool-choice.allowed-function-names=get_weather,get_forecast
```

또는 YAML 설정:

```yaml
spring:
  ai:
    google:
      genai:
        chat:
          tool-choice:
            mode: ANY
            allowed-function-names:
              - get_weather
              - get_forecast
```

## 서버 측 도구 호출 {#server-side-tool-invocations}

`googleSearchRetrieval(true)`를 통해 Google 검색이나 기타 서버 측 도구가 활성화되면 모델은 서버에서 이러한 도구를 실행합니다. 기본적으로 이러한 호출은 클라이언트에 표시되지 않으며 최종 텍스트 응답만 볼 수 있습니다. `includeServerSideToolInvocations(true)`를 설정하면 API 응답 콘텐츠에 서버의 도구 호출 및 응답이 포함되므로 모델이 검색한 내용과 수신한 결과를 확인할 수 있습니다.

::: warning
이 기능은 ***Gemini Developer API*** (MLDev / API 키 인증)에서만 지원됩니다. Vertex AI에서는 ***지원되지 않습니다***.
:::

### 구성 {#_configuration}

애플리케이션 프로퍼티를 통한 활성화:

```application.properties
spring.ai.google.genai.chat.google-search-retrieval=true
spring.ai.google.genai.chat.include-server-side-tool-invocations=true
```

또는 런타임에 프로그래밍 방식으로 활성화:

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "What are the latest developments in quantum computing?",
        GoogleGenAiChatOptions.builder()
            .model("gemini-2.0-flash")
            .googleSearchRetrieval(true)
            .includeServerSideToolInvocations(true)
            .build()
    ));
```

### 서버 측 도구 호출 메타데이터 액세스 {#_accessing_server_side_tool_invocation_metadata}

이 기능이 활성화되면 서버 측 도구 호출 내역은 응답 메시지 메타데이터의 `serverSideToolInvocations` 키 아래에서 확인할 수 있습니다:

```java
ChatResponse response = chatModel.call(prompt);

Map<String, Object> metadata = response.getResult().getOutput().getMetadata();

@SuppressWarnings("unchecked")
List<Map<String, Object>> invocations =
    (List<Map<String, Object>>) metadata.get("serverSideToolInvocations");

if (invocations != null) {
    for (Map<String, Object> invocation : invocations) {
        String type = (String) invocation.get("type");       // "toolCall" 또는 "toolResponse"
        String id = (String) invocation.get("id");            // 고유 호출 ID
        String toolType = (String) invocation.get("toolType"); // 예: "GOOGLE_SEARCH_WEB"

        if ("toolCall".equals(type)) {
            Map<String, Object> args = (Map<String, Object>) invocation.get("args");
            // 모델이 검색한 내용 검사
        } else if ("toolResponse".equals(type)) {
            Map<String, Object> responseData = (Map<String, Object>) invocation.get("response");
            // 모델이 수신한 검색 결과 검사
        }
    }
}
```

목록의 각 항목에는 다음 필드가 포함됩니다:

| 필드 | 설명 |
| --- | --- |
| `type` | `"toolCall"` (모델의 호출 요청) 또는 `"toolResponse"` (서버의 결과) |
| `id` | `toolCall`과 해당하는 `toolResponse`를 연결하는 고유 식별자 |
| `toolType` | 서버 측 도구의 유형 (예: `GOOGLE_SEARCH_WEB`, `GOOGLE_SEARCH_IMAGE`, `URL_CONTEXT`, `GOOGLE_MAPS`) |
| `args` | (toolCall 전용) 도구에 전달된 인수 |
| `response` | (toolResponse 전용) 도구에서 반환된 결과 |

### 클라이언트 측 도구 호출과 결합 {#_combined_with_client_side_tool_calling}

서버 측 도구 호출은 클라이언트 측 도구 호출과 함께 작동합니다. 동일한 요청에서 Google 검색(서버 측)과 커스텀 도구(클라이언트 측)를 모두 활성화할 수 있습니다:

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "What's the weather in San Francisco? Also search for the latest news about the city.",
        GoogleGenAiChatOptions.builder()
            .model("gemini-2.0-flash")
            .googleSearchRetrieval(true)
            .includeServerSideToolInvocations(true)
            .toolCallbacks(List.of(
                FunctionToolCallback.builder("get_current_weather", new WeatherService())
                    .description("Get the current weather in a given location")
                    .inputType(WeatherRequest.class)
                    .build()))
            .build()
    ));

// 응답에는 다음이 포함됩니다:
// - 클라이언트 측 함수 호출에서 얻은 날씨 데이터 (로컬에서 실행됨)
// - 메타데이터에서 볼 수 있는 Google 검색 호출 (서버 측에서 실행됨)
```

::: info
서버 측 도구 호출은 관찰 전용으로, 클라이언트가 이를 직접 실행하지 않습니다. 도구 실행 루프를 방해하지 않도록 클라이언트 측 함수 호출과 분리되어 메타데이터에 표시됩니다.
:::

서버 측 도구 호출 및 응답 파트는 메시지 파트에도 순서대로 유지되며, provider가 `google`이고 kind가 `toolCall` 또는 `toolResponse`인 `UnknownPart`로서 Gemini 파트를 원시 JSON 형태로 보관합니다.
이들은 클라이언트 도구 호출이 아니므로 `ToolCallingAdvisor`가 이를 실행하려고 시도하지 않습니다.
도구 호출 루프의 다음 라운드 등에서 어시스턴트 메시지가 Gemini로 다시 전송될 때, 이 파트들은 사고 서명과 함께 그대로(verbatim) 재전송됩니다.

## Thinking 구성 {#thinking-config}

Gemini 모델은 응답을 생성하기 전에 더 깊은 추론을 수행할 수 있는 "생각(thinking)" 기능을 지원합니다. 이는 `thinkingBudget`, `thinkingLevel`, `includeThoughts`의 세 가지 관련 옵션을 포함하는 `ThinkingConfig`를 통해 제어됩니다.

### 생각 수준 (Thinking Level) {#_thinking_level}

`thinkingLevel` 옵션은 모델이 생성하는 추론 토큰의 깊이를 제어합니다. 이 옵션은 생각을 지원하는 모델(예: Gemini 3 Pro Preview)에서 사용할 수 있습니다.

| 값 | 설명 |
| --- | --- |
| `THINKING_LEVEL_UNSPECIFIED` | 모델이 기본 동작을 사용합니다. |
| `MINIMAL` | 대부분의 쿼리에 대해 "생각 없음" 설정과 일치합니다. 대기 시간을 최소화합니다. |
| `LOW` | 낮은 수준의 생각입니다. 최소한의 추론 토큰을 사용합니다. |
| `MEDIUM` | 대부분의 작업에 적합한 균형 잡힌 생각 수준입니다. |
| `HIGH` | 광범위한 생각입니다. 심층 분석과 단계별 추론이 필요한 복잡한 문제에 사용합니다. |

#### 프로퍼티를 통한 구성 {#_configuration_via_properties}

```application.properties
spring.ai.google.genai.chat.model=gemini-3.1-pro-preview
spring.ai.google.genai.chat.thinking-level=HIGH
```

#### 프로그래밍 방식 구성 {#_programmatic_configuration_2}

```java
import org.springframework.ai.google.genai.common.GoogleGenAiThinkingLevel;

ChatResponse response = chatModel.call(
    new Prompt(
        "Explain the theory of relativity in simple terms.",
        GoogleGenAiChatOptions.builder()
            .model("gemini-3.1-pro-preview")
            .thinkingLevel(GoogleGenAiThinkingLevel.HIGH)
            .build()
    ));
```

### 생각 예산 (Thinking Budget) {#_thinking_budget}

`thinkingBudget` 옵션은 생각 프로세스를 위한 토큰 예산을 설정합니다:

- ***양수 값***: 생각을 위한 최대 토큰 수 (예: `8192`)
- ***0 (`0`)***: 생각을 완전히 비활성화
- ***설정되지 않음***: 쿼리 복잡도에 따라 모델이 자동으로 결정

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Solve this complex math problem step by step.",
        GoogleGenAiChatOptions.builder()
            .model("gemini-2.5-pro")
            .thinkingBudget(8192)
            .build()
    ));
```

### 옵션 호환성 {#_option_compatibility}

::: warning
***`thinkingLevel`과 `thinkingBudget`은 상호 배타적입니다.*** 동일한 요청에서 둘 다 사용할 수 없으며, 그렇게 하면 API 오류가 발생합니다.

- ***Gemini 3.x*** 모델에는 `thinkingLevel`을 사용하세요. Gemini 3 Pro는 `LOW` 및 `HIGH`만 지원하며, Gemini 3 Flash 모델은 모든 수준(`MINIMAL`, `LOW`, `MEDIUM`, `HIGH`)을 지원합니다.
- ***Gemini 2.5*** 시리즈 모델에는 `thinkingBudget`(토큰 수)을 사용하세요.
:::

`includeThoughts`는 `thinkingLevel` 또는 `thinkingBudget` 중 하나와 결합하여 사용할 수 있습니다 (둘 다와 결합할 수는 없음):

```java
// Gemini 3.x용 (예: Pro): thinkingLevel + includeThoughts 사용
ChatResponse response = chatModel.call(
    new Prompt(
        "Analyze this complex scenario.",
        GoogleGenAiChatOptions.builder()
            .model("gemini-3.1-pro-preview")
            .thinkingLevel(GoogleGenAiThinkingLevel.HIGH)
            .includeThoughts(true)
            .build()
    ));

// Gemini 2.5용: thinkingBudget + includeThoughts 사용
ChatResponse response = chatModel.call(
    new Prompt(
        "Analyze this complex scenario.",
        GoogleGenAiChatOptions.builder()
            .model("gemini-2.5-pro")
            .thinkingBudget(8192)
            .includeThoughts(true)
            .build()
    ));
```

### 모델별 지원 현황 {#_model_support}

생각 구성 옵션은 모델별로 다릅니다:

| 모델 | 모델 ID | thinkingLevel | thinkingBudget | 참고 사항 |
| --- | --- | --- | --- | --- |
| Gemini 3 Pro Preview | `gemini-3.1-pro-preview` | ✅ `LOW` 및 `HIGH`만 지원 | ⚠️ 하위 호환용으로만 지원 | `thinkingLevel`을 사용하세요. 생각을 비활성화할 수 없습니다. ***global*** 엔드포인트가 필요합니다. |
| Gemini 3.5 Flash | `gemini-3.5-flash` | ✅ 모든 수준 지원 | ❌ 지원되지 않음 | `MINIMAL` 및 `MEDIUM`을 포함한 모든 수준의 `thinkingLevel`을 사용하세요. |
| Gemini 3.1 Flash-Lite | `gemini-3.1-flash-lite` | ✅ 모든 수준 지원 | ❌ 지원되지 않음 | `MINIMAL` 및 `MEDIUM`을 포함한 모든 수준의 `thinkingLevel`을 사용하세요. |
| Gemini 2.5 Pro | `gemini-2.5-pro` | ❌ 지원되지 않음 | ✅ 지원됨 | `thinkingBudget`을 사용하세요. 비활성화하려면 0으로 설정하고, 동적 처리는 -1로 설정합니다. |
| Gemini 2.5 Flash | `gemini-2.5-flash` | ❌ 지원되지 않음 | ✅ 지원됨 | `thinkingBudget`을 사용하세요. 비활성화하려면 0으로 설정하고, 동적 처리는 -1로 설정합니다. |
| Gemini 2.5 Flash-Lite | `gemini-2.5-flash-lite` | ❌ 지원되지 않음 | ✅ 지원됨 | 기본적으로 생각이 비활성화되어 있습니다. 활성화하려면 `thinkingBudget`을 설정하세요. |
| Gemini 2.0 Flash | `gemini-2.0-flash-001` | ❌ 지원되지 않음 | ❌ 지원되지 않음 | 생각을 지원하지 않습니다. |

::: warning
- 지원되지 않는 모델(예: Gemini 2.5 이하)에서 `thinkingLevel`을 사용하면 API 오류가 발생합니다.
- Gemini 3 Pro 모델에서 `MINIMAL` 또는 `MEDIUM`을 사용하면 `IllegalArgumentException`이 발생합니다.
- Gemini 3 Pro Preview는 ***global*** 엔드포인트에서만 사용할 수 있습니다. `spring.ai.google.genai.location=global` 또는 `GOOGLE_CLOUD_LOCATION=global`로 설정하세요.
- 최신 모델 기능은 [Google GenAI Thinking 문서](https://ai.google.dev/gemini-api/docs/thinking)를 확인하세요.
:::

::: info
생각 기능을 활성화하면 토큰 사용량과 API 비용이 증가합니다. 쿼리의 복잡도에 따라 적절하게 사용하세요.
:::

## 사고 서명 (Thought Signatures) {#thought-signatures}

Gemini 3 Pro에는 함수 호출 중에 모델의 추론 컨텍스트를 보존하는 불투명 바이트 배열인 사고 서명(thought signatures)이 도입되었습니다. `includeThoughts`가 활성화되면 모델은 사고 서명을 반환하며, 이는 도구 호출 루프 동안 ***동일한 턴(turn)*** 내에서 다시 전달되어야 합니다.

### 사고 서명이 중요한 경우 {#_when_thought_signatures_matter}

***중요***: 사고 서명 유효성 검사는 모델이 함수 호출을 수행하는 도구 호출 루프 중(병렬 및 순차 모두)인 ***현재 턴***에만 적용됩니다. API는 대화 기록의 이전 턴에 대한 사고 서명은 유효성 검사를 수행하지 ***않습니다***.

[Google 공식 문서](https://ai.google.dev/gemini-api/docs/thought-signatures)에 따르면:

- 유효성 검사는 현재 턴 내의 함수 호출에 대해서만 강제됩니다.
- 이전 턴의 서명은 보존할 필요가 없습니다.
- 현재 턴의 함수 호출에서 서명이 누락되면 Gemini 3 Pro에서 HTTP 400 오류가 발생합니다.
- 병렬 함수 호출의 경우 첫 번째 `functionCall` 파트만 서명을 전달합니다.

Gemini 2.5 Pro 및 이전 모델의 경우 사고 서명은 선택 사항이며 API가 관대하게 처리합니다.

### 구성 {#_configuration_2}

구성 프로퍼티를 사용하여 사고 서명을 활성화합니다:

```application.properties
spring.ai.google.genai.chat.model=gemini-3.1-pro-preview
spring.ai.google.genai.chat.include-thoughts=true
```

또는 런타임에 프로그래밍 방식으로 활성화:

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Your question here",
        GoogleGenAiChatOptions.builder()
            .model("gemini-3.1-pro-preview")
            .includeThoughts(true)
            .toolCallbacks(callbacks)
            .build()
    ));
```

### ChatClient를 통한 자동 처리 (권장) {#_automatic_handling_via_chatclient_recommended}

`ToolCallingAdvisor`와 함께 `ChatClient`를 사용할 때(권장 접근 방식), Spring AI는 사고 서명을 자동으로 처리합니다:

1. 모델 응답에서 사고 서명을 ***추출***합니다.
2. 함수 응답을 다시 보낼 때 올바른 `functionCall` 파트에 사고 서명을 ***첨부***합니다.
3. 단일 턴 내의 함수 호출(병렬 및 순차 모두) 중에 올바르게 ***전파***합니다.

```java
@Bean
ToolCallback weatherFunction() {
    return FunctionToolCallback.builder("weatherFunction", new WeatherService())
        .description("Get the weather in a location")
        .inputType(WeatherRequest.class)
        .build();
}

// 함수 호출을 사용하는 Gemini 3 Pro를 위해 includeThoughts 활성화
String response = ChatClient.create(this.chatModel)
        .prompt("What's the weather like in Boston?")
        .options(GoogleGenAiChatOptions.builder()
            .model("gemini-3.1-pro-preview")
            .includeThoughts(true)
            .build())
        .tools(weatherFunction)
        .call()
        .content();
```

### 사고 서명을 포함한 사용자 제어 도구 실행 {#_user_controlled_tool_execution_with_thought_signatures}

수동 도구 실행 루프를 사용하는 경우, 대화 기록에 원본 `AssistantMessage`를 유지하여 사고 서명을 보존해야 합니다.
각 사고 서명은 이를 전달한 메시지 파트의 `OpaquePayload`로 전달되며([메시지 파트](#message-parts) 참조), Spring AI는 메시지를 변환할 때 정확히 해당 Gemini 파트에 서명을 복원합니다.

***사고 서명을 포함한 수동 도구 실행 요구 사항:***

1. 서명을 검사해야 하는 경우 파트에서 읽어옵니다:

   ```java
   AssistantMessage assistantMessage = response.getResult().getOutput();
   for (MessagePart part : assistantMessage.getParts()) {
       OpaquePayload payload = part.payload();
       if (payload != null && GoogleGenAiChatModel.GOOGLE_PROVIDER.equals(payload.provider())) {
           // kind는 GoogleGenAiChatModel.PAYLOAD_THOUGHT_SIGNATURE,
           // data는 Base64로 인코딩된 서명입니다.
       }
   }
   ```

2. 함수 응답을 다시 보낼 때 메시지 기록에 파트가 손상되지 않은 원본 `AssistantMessage`를 포함합니다.
   Spring AI가 자동으로 올바른 파트에 사고 서명을 첨부합니다.
3. Gemini 3 Pro의 경우, 현재 턴 동안 사고 서명을 보존하지 못하면 API에서 HTTP 400 오류가 발생합니다.

::: info
메시지 파트가 아닌 메시지 메타데이터만 유지하는 채팅 메모리를 위해, 메시지 메타데이터는 여전히 바이트 배열 목록인 `thoughtSignatures`로 응답의 모든 서명을 전달합니다.
어시스턴트 메시지의 어떤 파트도 Google 페이로드를 전달하지 않는 경우, 해당 목록의 서명이 함수 호출에 순서대로 첨부되며, 이를 통해 이전 버전에서 작성된 메시지를 계속 재생(replay)할 수 있습니다.
:::

::: warning
현재 턴의 함수 호출에만 사고 서명이 필요합니다. (함수 호출 라운드를 완료한 후) 새로운 대화 턴을 시작할 때는 이전 턴의 서명을 보존할 필요가 없습니다.
:::

::: info
`includeThoughts`를 활성화하면 응답에 생각 프로세스가 포함되므로 토큰 사용량이 증가합니다. 이는 API 비용에 영향을 주지만 추론의 투명성을 높여줍니다.
:::

## 메시지 파트 {#message-parts}

응답 후보는 [메시지 파트](../chatmodel.md#message-parts)로서 Gemini 파트를 순서대로 보관하는 `AssistantMessage`를 가진 단일 `Generation`입니다:

| Gemini 파트 | 메시지 파트 |
| --- | --- |
| 생각 텍스트 (`thought: true`) | `ReasoningPart` |
| 텍스트 | `TextPart` |
| `functionCall` | 함수 호출 ID를 `ToolCall` ID로 사용하는 `ToolCallPart` |
| `inlineData` | `MediaPart` |
| 기타 모든 항목: 서버 측 `toolCall` 및 `toolResponse`, `executableCode`, `codeExecutionResult`, `fileData` | 원시 JSON 형식의 Gemini 파트를 담고 있는 provider가 `google`인 `UnknownPart` |

사고 서명은 해당 파트를 전달한 파트의 `OpaquePayload`입니다.
`getText()`는 답변 텍스트만 반환하며, 생각 요약은 `getReasoning()`을 통해 확인할 수 있습니다:

```java
AssistantMessage message = chatModel.call(prompt).getResult().getOutput();

String answer = message.getText();
List<String> thoughts = message.getReasoning().stream().map(ReasoningPart::text).toList();
```

메시지가 Gemini로 다시 전송될 때 모든 파트는 수신된 그대로 재전송됩니다. 생각은 생각 파트로, 각 서명은 자체 파트에, 알 수 없는 파트는 그대로 전송됩니다.
다른 제공자가 생성한 추론 및 알 수 없는 파트는 건너뜁니다.

스트리밍 시 모든 청크는 응답 ID를 전달하며 파트에는 합성된 콘텐츠 블록 인덱스가 찍히므로, `MessageAggregator`는 연속된 텍스트 또는 생각 델타를 연결하고 파트의 마지막 델타에서 Gemini가 보낸 서명을 유지합니다.

## 멀티모달 (Multimodal) {#_multimodal}

멀티모달리티(Multimodality)는 모델이 `text`, `pdf`, `images`, `audio` 및 기타 데이터 형식을 포함한 다양한 (입력) 소스의 정보를 동시에 이해하고 처리할 수 있는 능력을 말합니다.

### 이미지, 오디오, 비디오 {#_image_audio_video}

Google의 Gemini AI 모델은 텍스트, 코드, 오디오, 이미지 및 비디오를 이해하고 통합하여 이 기능을 지원합니다.
자세한 내용은 [Introducing Gemini](https://blog.google/technology/ai/google-gemini-ai/#introducing-gemini) 블로그 게시물을 참조하세요.

Spring AI의 `Message` 인터페이스는 Media 타입을 도입하여 멀티모달 AI 모델을 지원합니다.
이 타입은 Spring의 `org.springframework.util.MimeType`과 원시 미디어 데이터용 `java.lang.Object`를 사용하여 메시지의 미디어 첨부 파일에 대한 데이터와 정보를 포함합니다.

다음은 [GoogleGenAiChatModelIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-google-genai/src/test/java/org/springframework/ai/google/genai/GoogleGenAiChatModelIT.java)에서 발췌한 간단한 코드 예제로, 사용자 텍스트와 이미지의 결합을 보여줍니다.

```java
byte[] data = new ClassPathResource("/vertex-test.png").getContentAsByteArray();

var userMessage = UserMessage.builder()
			.text("Explain what do you see o this picture?")
			.media(List.of(new Media(MimeTypeUtils.IMAGE_PNG, data)))
			.build();

ChatResponse response = chatModel.call(new Prompt(List.of(this.userMessage)));
```

`UserMessage`의 파트는 순서대로 Gemini에 전송되므로, 파트로 메시지를 구성할 때 텍스트와 미디어가 인터리브(교차 배치)될 수 있습니다. 예를 들어 `UserMessage.builder().part(TextPart.of("Look at ")).part(MediaPart.of(image)).part(TextPart.of("this.")).build()`와 같이 구성할 수 있습니다.
`text(…)`와 `media(…)`로 빌드된 메시지는 텍스트 다음 미디어 순서를 유지합니다.

### PDF {#_pdf}

Google GenAI는 PDF 입력 형식을 지원합니다.
메시지에 PDF 파일을 첨부하려면 `application/pdf` 미디어 타입을 사용하세요:

```java
var pdfData = new ClassPathResource("/spring-ai-reference-overview.pdf");

var userMessage = UserMessage.builder()
			.text("You are a very professional document summarization specialist. Please summarize the given document.")
			.media(List.of(new Media(new MimeType("application", "pdf"), pdfData)))
			.build();

var response = this.chatModel.call(new Prompt(List.of(userMessage)));
```

## 캐시된 콘텐츠 (Cached Content) {#cached-content}

Google GenAI의 [컨텍스트 캐싱(Context Caching)](https://ai.google.dev/gemini-api/docs/caching)을 사용하면 대용량 콘텐츠(예: 긴 문서, 코드 저장소 또는 미디어)를 캐시하고 여러 요청에 걸쳐 재사용할 수 있습니다. 이를 통해 동일한 콘텐츠에 대한 반복 쿼리의 API 비용을 크게 절감하고 응답 지연 시간을 단축할 수 있습니다.

### 장점 {#_benefits}

- ***비용 절감***: 캐시된 토큰은 일반 입력 토큰보다 훨씬 저렴한 비용으로 청구됩니다 (일반적으로 75~90% 저렴).
- ***성능 향상***: 캐시된 콘텐츠를 재사용하면 대용량 컨텍스트의 처리 시간이 단축됩니다.
- ***일관성***: 동일한 캐시 컨텍스트를 사용하므로 여러 요청 간에 일관된 응답이 보장됩니다.

### 캐시 요구 사항 {#_cache_requirements}

- 최소 캐시 크기: 32,768 토큰 (약 25,000 단어)
- 최대 캐시 기간: 기본 1시간 (TTL을 통해 구성 가능)
- 캐시된 콘텐츠에는 시스템 지침(system instructions) 또는 대화 기록이 포함되어야 합니다.

### 캐시 콘텐츠 서비스 사용 {#_using_cached_content_service}

Spring AI는 프로그래밍 방식의 캐시 관리를 위해 `GoogleGenAiCachedContentService`를 제공합니다. 이 서비스는 Spring Boot 자동 구성을 사용할 때 자동으로 구성됩니다.

#### 캐시된 콘텐츠 생성 {#_creating_cached_content}

```java
@Autowired
private GoogleGenAiCachedContentService cachedContentService;

// 대용량 문서로 캐시된 콘텐츠 생성
String largeDocument = "... your large context here (>32k tokens) ...";

CachedContentRequest request = CachedContentRequest.builder()
    .model("gemini-2.5-flash")
    .contents(List.of(
        Content.builder()
            .role("user")
            .parts(List.of(Part.fromText(largeDocument)))
            .build()
    ))
    .displayName("My Large Document Cache")
    .ttl(Duration.ofHours(1))
    .build();

GoogleGenAiCachedContent cachedContent = cachedContentService.create(request);
String cacheName = cachedContent.getName(); // 재사용을 위해 저장
```

#### Chat 요청에서 캐시된 콘텐츠 사용 {#_using_cached_content_in_chat_requests}

캐시된 콘텐츠를 생성한 후 채팅 요청에서 이를 참조합니다:

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Summarize the key points from the document",
        GoogleGenAiChatOptions.builder()
            .useCachedContent(true)
            .cachedContentName(cacheName) // 캐시된 콘텐츠 이름 사용
            .build()
    ));
```

또는 구성 프로퍼티를 통해 사용:

```application.properties
spring.ai.google.genai.chat.use-cached-content=true
spring.ai.google.genai.chat.cached-content-name=cachedContent/your-cache-name
```

#### 캐시된 콘텐츠 관리 {#_managing_cached_content}

`GoogleGenAiCachedContentService`는 포괄적인 캐시 관리 기능을 제공합니다:

```java
// 캐시된 콘텐츠 조회
GoogleGenAiCachedContent content = cachedContentService.get(cacheName);

// 캐시 TTL 업데이트
CachedContentUpdateRequest updateRequest = CachedContentUpdateRequest.builder()
    .ttl(Duration.ofHours(2))
    .build();
GoogleGenAiCachedContent updated = cachedContentService.update(cacheName, updateRequest);

// 모든 캐시된 콘텐츠 나열
List<GoogleGenAiCachedContent> allCaches = cachedContentService.listAll();

// 캐시된 콘텐츠 삭제
boolean deleted = cachedContentService.delete(cacheName);

// 캐시 TTL 연장
GoogleGenAiCachedContent extended = cachedContentService.extendTtl(cacheName, Duration.ofMinutes(30));

// 만료된 캐시 정리
int removedCount = cachedContentService.cleanupExpired();
```

#### 비동기 작업 {#_asynchronous_operations}

모든 작업에는 비동기 변형이 있습니다:

```java
CompletableFuture<GoogleGenAiCachedContent> futureCache =
    cachedContentService.createAsync(request);

CompletableFuture<GoogleGenAiCachedContent> futureGet =
    cachedContentService.getAsync(cacheName);

CompletableFuture<Boolean> futureDelete =
    cachedContentService.deleteAsync(cacheName);
```

### 자동 캐싱 (Auto-Caching) {#_auto_caching}

Spring AI는 대용량 프롬프트가 지정된 토큰 임계값을 초과할 때 자동으로 캐시할 수 있습니다:

```application.properties
# 100,000 토큰보다 큰 프롬프트 자동 캐시
spring.ai.google.genai.chat.auto-cache-threshold=100000
# 자동 캐시 TTL을 1시간으로 설정
spring.ai.google.genai.chat.auto-cache-ttl=PT1H
```

또는 프로그래밍 방식으로 설정:

```java
ChatResponse response = chatModel.call(
    new Prompt(
        largePrompt,
        GoogleGenAiChatOptions.builder()
            .autoCacheThreshold(100000)
            .autoCacheTtl(Duration.ofHours(1))
            .build()
    ));
```

::: info
자동 캐싱은 일회성 대용량 컨텍스트에 유용합니다. 동일한 컨텍스트를 반복적으로 사용하는 경우에는 캐시된 콘텐츠를 수동으로 생성하고 참조하는 것이 더 효율적입니다.
:::

### 캐시 사용량 모니터링 {#_monitoring_cache_usage}

캐시된 콘텐츠에는 서비스를 통해 접근 가능한 사용량 메타데이터가 포함되어 있습니다:

```java
GoogleGenAiCachedContent content = cachedContentService.get(cacheName);

// 캐시 만료 여부 확인
boolean expired = content.isExpired();

// 남은 TTL 확인
Duration remaining = content.getRemainingTtl();

// 사용량 메타데이터 가져오기
CachedContentUsageMetadata metadata = content.getUsageMetadata();
if (metadata != null) {
    System.out.println("Total tokens: " + metadata.totalTokenCount().orElse(0));
}
```

### 모범 사례 {#_best_practices}

1. ***캐시 수명 주기***: 사용 사례에 따라 적절한 TTL을 설정하세요. 자주 변경되는 콘텐츠는 더 짧은 TTL을, 정적 콘텐츠는 더 긴 TTL을 적용합니다.
2. ***캐시 명명***: 캐시된 콘텐츠를 쉽게 식별할 수 있도록 설명이 포함된 표시 이름(display name)을 사용하세요.
3. ***정리***: 깔끔한 관리를 위해 만료된 캐시를 주기적으로 정리하세요.
4. ***토큰 임계값***: 최소 임계값(32,768 토큰)을 초과하는 콘텐츠만 캐시하세요.
5. ***비용 최적화***: 비용 절감 효과를 극대화하려면 여러 요청에 걸쳐 캐시된 콘텐츠를 재사용하세요.

### 구성 예시 {#_configuration_example}

전체 구성 예시:

```application.properties
# 캐시 콘텐츠 서비스 활성화 (기본적으로 활성화됨)
spring.ai.google.genai.chat.enable-cached-content=true

# 특정 캐시 콘텐츠 사용
spring.ai.google.genai.chat.use-cached-content=true
spring.ai.google.genai.chat.cached-content-name=cachedContent/my-cache-123

# 자동 캐싱 구성
spring.ai.google.genai.chat.auto-cache-threshold=50000
spring.ai.google.genai.chat.auto-cache-ttl=PT30M
```

## 샘플 컨트롤러 {#_sample_controller}

새로운 Spring Boot 프로젝트를 [생성](https://start.spring.io/)하고 pom(또는 gradle) 의존성에 `spring-ai-starter-model-google-genai`를 추가합니다.

`src/main/resources` 디렉터리 아래에 `application.properties` 파일을 추가하여 Google GenAI 채팅 모델을 활성화하고 구성합니다:

### Gemini Developer API (API 키) 사용 시 {#_using_gemini_developer_api_api_key}

```application.properties
spring.ai.google.genai.api-key=YOUR_API_KEY
spring.ai.google.genai.chat.model=gemini-2.5-flash
spring.ai.google.genai.chat.temperature=0.5
```

### Vertex AI 사용 시 {#_using_vertex_ai}

```application.properties
spring.ai.google.genai.project-id=PROJECT_ID
spring.ai.google.genai.location=LOCATION
spring.ai.google.genai.chat.model=gemini-2.5-flash
spring.ai.google.genai.chat.temperature=0.5
```

::: tip
`project-id`를 Google Cloud 프로젝트 ID로 변경하고, `location`은 `us-central1`, `europe-west1` 등과 같은 Google Cloud 리전으로 변경하세요.
:::

::: info
각 모델마다 지원되는 리전 목록이 다릅니다. 지원되는 리전 목록은 모델 페이지에서 확인할 수 있습니다.
:::

이렇게 하면 클래스에 주입할 수 있는 `GoogleGenAiChatModel` 구현체가 생성됩니다.
다음은 텍스트 생성을 위해 채팅 모델을 사용하는 간단한 `@Controller` 클래스의 예입니다.

```java
@RestController
public class ChatController {

    private final GoogleGenAiChatModel chatModel;

    @Autowired
    public ChatController(GoogleGenAiChatModel chatModel) {
        this.chatModel = chatModel;
    }

    @GetMapping("/ai/generate")
    public Map generate(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        return Map.of("generation", this.chatModel.call(message));
    }

    @GetMapping("/ai/generateStream")
	public Flux<ChatResponse> generateStream(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        Prompt prompt = new Prompt(new UserMessage(message));
        return this.chatModel.stream(prompt);
    }
}
```

## 수동 구성 {#_manual_configuration}

[GoogleGenAiChatModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-google-genai/src/main/java/org/springframework/ai/google/genai/GoogleGenAiChatModel.java)은 `ChatModel`을 구현하며 Google GenAI 서비스에 연결하기 위해 `com.google.genai.Client`를 사용합니다.

프로젝트의 Maven `pom.xml` 파일에 `spring-ai-google-genai` 의존성을 추가합니다:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-google-genai</artifactId>
</dependency>
```

또는 Gradle `build.gradle` 빌드 파일에 추가합니다.

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-google-genai'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하는 방법은 [의존성 관리](../../getting-started.md#dependency-management) 섹션을 참조하세요.
:::

다음으로, `GoogleGenAiChatModel`을 생성하고 이를 사용하여 텍스트 생성을 수행합니다:

### API 키 사용 시 {#_using_api_key}

```java
Client genAiClient = Client.builder()
    .apiKey(System.getenv("GOOGLE_API_KEY"))
    .build();

var chatModel = new GoogleGenAiChatModel(genAiClient,
    GoogleGenAiChatOptions.builder()
        .model(ChatModel.GEMINI_2_0_FLASH)
        .temperature(0.4)
    .build());

ChatResponse response = this.chatModel.call(
    new Prompt("Generate the names of 5 famous pirates."));
```

### Vertex AI 사용 시 {#_using_vertex_ai_2}

```java
Client genAiClient = Client.builder()
    .project(System.getenv("GOOGLE_CLOUD_PROJECT"))
    .location(System.getenv("GOOGLE_CLOUD_LOCATION"))
    .vertexAI(true)
    .build();

var chatModel = new GoogleGenAiChatModel(genAiClient,
    GoogleGenAiChatOptions.builder()
        .model(ChatModel.GEMINI_2_0_FLASH)
        .temperature(0.4)
    .build());

ChatResponse response = this.chatModel.call(
    new Prompt("Generate the names of 5 famous pirates."));
```

`GoogleGenAiChatOptions`는 채팅 요청에 대한 구성 정보를 제공합니다.
`GoogleGenAiChatOptions.Builder`는 fluent 옵션 빌더입니다.

## Vertex AI Gemini에서의 마이그레이션 {#_migration_from_vertex_ai_gemini}

이전에 사용 중이던 Vertex AI Gemini 구현체(`spring-ai-vertex-ai-gemini`)는 제거되었으므로, Google GenAI로 마이그레이션해야 합니다:

주요 차이점:

1. ***SDK***: Google GenAI는 `com.google.cloud.vertexai.VertexAI` 대신 새로운 `com.google.genai.Client`를 사용합니다.
2. ***인증***: API 키 및 Google Cloud 자격 증명(Vertex AI 모드)을 모두 지원합니다.
3. ***패키지 이름***: 클래스가 `org.springframework.ai.vertexai.gemini` 대신 `org.springframework.ai.google.genai`에 위치합니다.
4. ***프로퍼티 접두사***: `spring.ai.vertex.ai.gemini` 대신 `spring.ai.google.genai`를 사용합니다.

Google GenAI는 API 키를 사용한 빠른 프로토타이핑과 Google Cloud 자격 증명을 통한 Vertex AI 기반의 프로덕션 배포를 모두 지원합니다.

## 저수준(Low-level) Java 클라이언트 {#low-level-api}

Google GenAI 구현체는 Gemini 모델에 액세스하기 위한 현대적이고 간소화된 API를 제공하는 새로운 Google GenAI Java SDK를 기반으로 구축되었습니다.