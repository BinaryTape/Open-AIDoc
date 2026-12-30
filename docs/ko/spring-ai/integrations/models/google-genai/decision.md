# Google GenAI Decision Models

Spring AI는 [Decision Models](../../../models/decision.md) API를 통해 [Gemini Decisions API](https://aistudio.google.com/docs/decisions-api)를 지원합니다.
의사결정 모델(decision model)은 예/아니오, 소수의 카테고리 중 하나, 또는 척도 수준과 같이 알려진 가능한 결과 세트 중에서 하나의 결과를 선택하고, 각 결과의 가능성(확률)을 알려줍니다.

`GoogleGenAiDecisionModel`은 [Google GenAI Java SDK](https://github.com/googleapis/java-genai)를 통해 콘텐츠 생성과 분리된 엔드포인트인 Decisions API를 사용합니다.
기본적으로 `gemini-decision-1` 모델을 사용합니다.
이 모델은 텍스트, 이미지, 오디오, 비디오 및 PDF 문서를 기반으로 판단을 내리며, 텍스트를 생성하지 않으므로 입력 토큰에 대해서만 비용이 청구됩니다.

::: info
Decisions API는 Gemini Developer API를 통해서만 제공됩니다.
Vertex AI를 통해서는 사용할 수 없으므로, 의사결정 모델은 API 키를 사용하며 Vertex AI 관련 설정이 없습니다.
:::

## 필수 구성 요소 (Prerequisites) {#_prerequisites}

1. [Google AI Studio API Keys 페이지](https://aistudio.google.com/app/apikey)에서 API 키를 생성합니다.
2. [자동 구성(Auto-configuration)](#auto-configuration)에 설명된 대로 프로젝트에 Spring AI Google GenAI decision starter를 추가합니다.

## 자동 구성 (Auto-configuration) {#auto-configuration}

Spring AI는 Google GenAI decision 모델에 대한 Spring Boot 자동 구성을 제공합니다.
이를 활성화하려면 Maven `pom.xml` 또는 Gradle `build.gradle` 빌드 파일에 다음 의존성을 추가하세요.

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-google-genai-decision</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-google-genai-decision'
}
```

:::

::: tip
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리 (Dependency Management)](../../../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.
:::

### Decision 프로퍼티 {#decision-properties}

::: info
`spring.ai.model.decision` 프로퍼티는 decision 자동 구성을 활성화하거나 비활성화합니다.

활성화하려면 `spring.ai.model.decision=google-genai`로 설정합니다(기본값).

비활성화하려면 `spring.ai.model.decision=none` 또는 `google-genai` 이외의 값으로 설정합니다.
:::

`spring.ai.google.genai.decision` 접두사는 Google GenAI decision 모델 및 해당 연결을 구성하기 위한 프로퍼티 접두사입니다.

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

spring.ai.model.decision

</td>
<td>

Google GenAI decision 모델을 활성화합니다.

</td>
<td>

`google-genai`

</td>
</tr>
<tr>
<td>

spring.ai.google.genai.decision.api-key

</td>
<td>

Gemini Developer API의 API 키입니다. 필수 항목입니다.

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.google.genai.decision.timeout

</td>
<td>

요청의 각 시도에 대한 타임아웃입니다.

</td>
<td>

`120s`

</td>
</tr>
<tr>
<td>

spring.ai.google.genai.decision.model

</td>
<td>

사용할 decision 모델의 이름입니다.

</td>
<td>

`gemini-decision-1`

</td>
</tr>
</tbody>
</table>

::: info
decision 모델은 자체 연결을 사용합니다.
chat 모델의 `spring.ai.google.genai.api-key` 프로퍼티는 사용하지 않습니다.
:::

::: tip
`DecisionPrompt`의 [런타임 옵션 (Runtime Options)](#decision-options)을 사용하여 단일 호출에 대해 `spring.ai.google.genai.decision.model` 프로퍼티를 변경할 수 있습니다.
:::

## 런타임 옵션 (Runtime Options) {#decision-options}

`GoogleGenAiDecisionOptions`는 모델 이름과 같은 decision 호출 설정을 담고 있습니다.
시작 시 모델은 `spring.ai.google.genai.decision.model` 프로퍼티를 사용합니다.
프롬프트에 옵션을 설정하여 단일 호출에 대해 이를 변경할 수 있습니다.

```java
DecisionResponse response = googleGenAiDecisionModel.call(DecisionPrompt.builder()
    .text("My new headphones arrived yesterday, but the left side doesn't work. Can I get my money back?")
    .question("defect", YesNoQuestion.builder()
        .text("Does the customer report a defect?")
        .whenYes("Part of the item does not work as it should")
        .whenNo("The item works, and the message is about something else")
        .build())
    .question("topic", ChoiceQuestion.builder()
        .text("What is the message about?")
        .option("delivery", "Where an order is, or when it will arrive")
        .option("product", "A problem with an item the customer received")
        .option("account", "Login, address or payment details")
        .option("other", "None of the above")
        .build())
    .question("satisfaction", ScoreQuestion.of("How satisfied is the customer?", "unhappy", "neutral", "happy"))
    .options(GoogleGenAiDecisionOptions.builder()
        .model("gemini-decision-1")
        .build())
    .build());

boolean defect = response.getYesNo("defect").isYes();
String topic = response.getChoice("topic").getValue();
int satisfaction = response.getScore("satisfaction").getNearestLevel();
```

이식 가능한 `DecisionOptions`도 동작합니다.

## 지원되는 기능 (Supported Features) {#_supported_features}

| 기능 | 지원 여부 | 참고 사항 |
| --- | --- | --- |
| 텍스트 입력 | 예 |  |
| 미디어가 포함된 텍스트 | 예 | 이미지, 오디오, 비디오 및 PDF 문서를 인라인 데이터 또는 URL로 전달할 수 있습니다. [요청 매핑 (Request Mapping)](#request-mapping)을 참조하세요. |
| 필드 입력 | 예 | 텍스트로 전송됩니다. |
| 대화 입력 | 예 | 텍스트로 전송됩니다. 툴 호출과 툴 결과는 텍스트로 전송되지만, 추론(reasoning)은 전송되지 않습니다. |
| 확률 | 예 | 세 가지 질문 유형 모두에 지원됩니다. |
| 신뢰도 | 예 | 선택형(choice) 및 점수형(score) 답변에 지원됩니다. |
| 거절 (Refusals) | 예 | 단일 질문이 아닌 전체 요청에 대해 처리됩니다. [차단된 요청 (Blocked Requests)](#blocked-requests)을 참조하세요. |
| 응답 ID | 아니요 | API가 반환하지 않습니다. |

## 요청 매핑 (Request Mapping) {#request-mapping}

각 질문은 요청의 `questions` 항목 중 하나가 됩니다.

| Spring AI 질문 | Gemini 질문 유형 | 참고 사항 |
| --- | --- | --- |
| `YesNoQuestion` | `noul` | `whenYes` 및 `whenNo`는 `true_description` 및 `false_description` 기준으로 전송됩니다. |
| `ChoiceQuestion` | `choice` | 각 옵션은 설명과 함께 전송됩니다. API는 2개에서 255개 사이의 옵션을 허용합니다. |
| `ScoreQuestion` | `score` | API에는 각 레벨에 대한 개별 설명이 없으므로, 각 레벨은 `label: description` 형태의 단일 텍스트로 전송됩니다. API는 2개에서 255개 사이의 레벨을 허용합니다. |

API는 최대 64자의 영문자, 숫자, 밑줄, 하이픈으로 구성된 키로 질문을 식별합니다.
`is_spam`과 같이 형식에 맞는 질문 이름은 키로 직접 사용됩니다.
`is it spam?`과 같은 그 외의 이름은 생성된 키로 전송되며, 답변은 원래 지정한 이름으로 반환됩니다.
모델은 이 키를 보지 못하므로 이름이 답변에 영향을 주지 않습니다.

텍스트로만 구성된 입력은 문자열로 전송됩니다.
그 외의 입력은 순서대로 콘텐츠 블록 목록으로 전송됩니다.

- `DecisionInput.content(…)`의 경우: 해당 콘텐츠 파트(content parts) 목록;
- `DecisionInput.fields(…)`의 경우: 각 필드당 한 줄씩 `name: value` 형태로 전송되며, 맵과 리스트는 JSON으로 변환됩니다. 콘텐츠 파트를 담고 있는 필드는 `name:` 줄 다음에 해당 파트들이 이어집니다;
- `DecisionInput.conversation(…)`의 경우: API가 대화 이력을 직접 받지 않으므로, 각 메시지의 내용이 메시지 역할(role)로 시작하는 한 줄로 전송됩니다. 툴 호출과 툴 결과는 추가 줄로 생성되며, 미디어는 나타나는 위치의 블록으로 변환됩니다.

추론(reasoning) 파트는 전송되지 않습니다.
지원되는 콘텐츠 파트는 `TextPart` 및 `MediaPart`입니다.

`Media`는 MIME 타입에 따라 `image`, `audio`, `video`, `document` 블록으로 변환됩니다.
유일하게 지원되는 문서 타입은 `application/pdf`입니다.
바이트를 담고 있는 `Media`는 base64 데이터로 인라인 전송됩니다.
URL을 담고 있는 `Media`는 참조로 전송되며, API는 Gemini Files API의 URI 및 퍼블릭 또는 서명된 HTTPS URL을 지원합니다.

```java
Media invoice = new Media(Media.Format.DOC_PDF, new ClassPathResource("invoice.pdf"));

DecisionResponse response = decisionModel.call(
        DecisionInput.content(TextPart.of("An invoice from a supplier: "), MediaPart.of(invoice)),
        Map.of("overdue", YesNoQuestion.of("Is the invoice past its due date?")));
```

## 응답 매핑 (Response Mapping) {#response-mapping}

`noul` 응답은 `YesNoAnswer`로, `choice` 응답은 `ChoiceAnswer`로, `score` 응답은 `ScoreAnswer`로 변환됩니다.

API는 선택지(choice)의 확률을 옵션 이름순으로 정렬하여 보고합니다.
Spring AI는 이를 사용자가 옵션을 선언한 순서대로 반환합니다.

토큰 사용량은 응답 본문에서 가져옵니다.
API는 텍스트를 생성하지 않으므로 출력 토큰은 항상 0입니다.
API가 응답 ID와 모델 이름을 반환하지 않기 때문에 메타데이터에는 ID가 없으며, 모델은 요청된 모델로 설정됩니다.

### 차단된 요청 (Blocked Requests) {#blocked-requests}

API의 안전 필터는 요청 전체를 차단합니다.
요청이 차단되어도 호출 자체가 실패하지는 않습니다.
대신 프롬프트의 모든 질문이 `RefusalAnswer`를 받게 되며, `getReason()`은 `safety: Request blocked due to safety violations`와 같이 API가 제공한 이유를 반환합니다.

```java
if (response.isRefused("defect")) {
    String reason = response.getAnswer("defect", RefusalAnswer.class).getReason();
}
```

그 외의 API 오류는 예외로 발생합니다.
타임아웃, 속도 제한(rate limit) 또는 서버 오류는 `TransientAiException`으로 발생합니다.
잘못된 요청과 같은 그 외의 오류는 API 메시지와 함께 `NonTransientAiException`으로 발생합니다.
연결 실패나 타임아웃 경과로 인해 응답을 받지 못한 요청 역시 `TransientAiException`으로 발생합니다.

## 타임아웃 및 재시도 (Timeouts and Retries) {#_timeouts_and_retries}

요청의 각 시도는 기본적으로 120초의 타임아웃을 갖습니다.
`spring.ai.google.genai.decision.timeout` 프로퍼티나 연결 세부 정보의 `timeout`을 통해 이를 변경할 수 있습니다.
이 시간 내에 응답을 받지 못한 시도는 실패하며 다시 시도되지 않습니다.

`GoogleGenAiDecisionModel`은 자체적으로 재시도하지 않습니다.
Google GenAI SDK의 클라이언트가 타임아웃, 속도 제한 또는 서버 오류로 응답된 요청을 기본적으로 최대 5회까지 재시도합니다.
이를 변경하려면 [수동 구성(Manual Configuration)](#manual-configuration)에 설명된 대로 클라이언트를 직접 빌드하고, 해당 클라이언트의 `HttpOptions`에서 `retryOptions`를 설정하세요.

## 관측 가능성 (Observability) {#_observability}

Spring AI는 호출을 `decision` 작업으로 관찰하며, `gen_ai.system` 키는 `google_genai`로 설정됩니다.
자세한 내용은 [Decision Model 관측 가능성](../../../observability/index.md#_decision_model)을 참조하세요.

## 샘플 컨트롤러 (Sample Controller) {#_sample_controller}

스타터는 클래스에 주입할 수 있는 `DecisionModel` 빈을 생성합니다.
다음은 이를 사용하여 고객 메시지를 분류하는 간단한 `@RestController`입니다.

```java
@RestController
public class DecisionController {

    private final DecisionModel decisionModel;

    public DecisionController(DecisionModel decisionModel) {
        this.decisionModel = decisionModel;
    }

    @GetMapping("/ai/decision")
    public Map<String, Object> triage(@RequestParam(value = "message",
            defaultValue = "Where is my order? I ordered it two weeks ago.") String message) {
        DecisionResponse response = this.decisionModel.call(DecisionPrompt.builder()
            .text(message)
            .question("defect", YesNoQuestion.of("Does the customer report a defect?"))
            .question("topic", ChoiceQuestion.of("What is the message about?",
                    "delivery", "product", "account", "other"))
            .build());
        return Map.of("defect", response.getYesNo("defect").isYes(),
                "topic", response.getChoice("topic").getValue());
    }

}
```

## 수동 구성 (Manual Configuration) {#manual-configuration}

Spring Boot를 사용하지 않는 경우 `GoogleGenAiDecisionModel`을 직접 구성할 수 있습니다.
Maven `pom.xml` 또는 Gradle `build.gradle` 빌드 파일에 `spring-ai-google-genai-decision` 의존성을 추가하세요.

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-google-genai-decision</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-google-genai-decision'
}
```

:::

::: tip
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리 (Dependency Management)](../../../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.
:::

그런 다음 `GoogleGenAiDecisionModel`을 생성하고 고객 메시지를 분류하는 데 사용합니다.

```java
GoogleGenAiDecisionModel decisionModel = GoogleGenAiDecisionModel.builder()
    .connectionDetails(GoogleGenAiDecisionConnectionDetails.builder()
        .apiKey(System.getenv("GOOGLE_API_KEY"))
        .build())
    .build();

DecisionResponse response = decisionModel.call("Where is my order? I ordered it two weeks ago.",
        Map.of("topic", ChoiceQuestion.of("What is the message about?",
                "delivery", "product", "account", "other")));
```

재시도나 프록시 설정 등 연결을 추가로 제어하려면 직접 빌드한 Google GenAI SDK 클라이언트를 연결 세부 정보에 전달하세요.
SDK는 이러한 클라이언트에 타임아웃을 기본으로 설정하지 않으므로 직접 설정해야 합니다.

```java
Client client = Client.builder()
    .apiKey(System.getenv("GOOGLE_API_KEY"))
    .httpOptions(HttpOptions.builder()
        .timeout(30_000)
        .retryOptions(HttpRetryOptions.builder().attempts(2).build())
        .build())
    .build();

GoogleGenAiDecisionModel decisionModel = GoogleGenAiDecisionModel.builder()
    .connectionDetails(GoogleGenAiDecisionConnectionDetails.builder().client(client).build())
    .build();
```

decision 모델은 클라이언트가 다른 호출에 사용하는 버전과 관계없이 API의 `v1beta` 버전을 요청합니다.
연결 세부 정보의 `apiVersion`으로 이를 변경할 수 있습니다.

Spring Boot 환경에서는 직접 정의한 `GoogleGenAiDecisionConnectionDetails` 빈이 자동 구성된 연결을 대체합니다.

## 예제 코드 {#_example_code}

`GoogleGenAiDecisionModelIT` 테스트에 Google GenAI decision 모델을 사용하는 방법에 대한 추가 예제가 포함되어 있습니다.