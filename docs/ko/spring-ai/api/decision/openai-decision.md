# OpenAI 디시전 모델 (Decision Models)

Spring AI는 [디시전 모델(Decision Models)](./decision.md) API를 통해 [OpenAI Decisions API](https://developers.openai.com/api/reference/resources/decisions/methods/create)를 지원합니다.
디시전 모델은 '예' 또는 '아니오', 몇 가지 카테고리 중 하나, 척도(scale)의 특정 레벨과 같이 미리 정의된 가능한 결과 집합에서 하나의 결과를 선택하고, 각 결과의 발생 가능성이 얼마나 되는지 알려줍니다.

`OpenAiDecisionModel`은 챗 컴플리션(chat completions)과는 분리된 별도의 엔드포인트인 Decisions API를 사용합니다.
기본적으로 `gpt-6-luna` 모델을 사용합니다.

## 사전 요구 사항 {#_prerequisites}

1. OpenAI 계정을 생성하고 API 키를 발급받습니다.
   [OpenAI 회원가입 페이지](https://platform.openai.com/signup)에서 가입할 수 있으며, [API 키 페이지](https://platform.openai.com/account/api-keys)에서 API 키를 생성할 수 있습니다.
2. [자동 설정](#auto-configuration)에 설명된 대로 프로젝트에 Spring AI OpenAI 스타터(starter)를 추가합니다.

## 자동 설정 {#auto-configuration}

Spring AI는 OpenAI 디시전 모델을 위한 Spring Boot 자동 설정을 제공합니다.
이를 활성화하려면 Maven `pom.xml` 또는 Gradle `build.gradle` 빌드 파일에 다음 의존성을 추가합니다.

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-openai'
}
```

:::

::: tip
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리(Dependency Management)](../../getting-started.md#dependency-management) 섹션을 참조하세요.
:::

애플리케이션에서 디시전 모델을 사용하지 않는 경우, [디시전 프로퍼티](#decision-properties)에 설명된 대로 `spring.ai.model.decision=none`을 설정하여 자동 설정을 끌 수 있습니다.

### 연결 프로퍼티 {#_connection_properties}

`spring.ai.openai` 접두사는 OpenAI 연결을 구성하기 위한 프로퍼티 접두사입니다.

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

spring.ai.openai.base-url

</td>
<td>

연결할 URL입니다.

</td>
<td>

`https://api.openai.com`

</td>
</tr>
<tr>
<td>

spring.ai.openai.api-key

</td>
<td>

API 키입니다.

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.openai.organization-id

</td>
<td>

요청에 사용할 조직(Organization) ID입니다(있는 경우).

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.openai.timeout

</td>
<td>

OpenAI 클라이언트의 요청 타임아웃 시간입니다.

</td>
<td>

`60s`

</td>
</tr>
<tr>
<td>

spring.ai.openai.max-retries

</td>
<td>

OpenAI 클라이언트의 최대 재시도 횟수입니다.

</td>
<td>

`3`

</td>
</tr>
<tr>
<td>

spring.ai.openai.proxy

</td>
<td>

OpenAI 클라이언트의 프록시 설정입니다.

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.openai.custom-headers

</td>
<td>

OpenAI 클라이언트의 요청에 추가할 커스텀 HTTP 헤더입니다.

</td>
<td>

empty

</td>
</tr>
<tr>
<td>

spring.ai.openai.connection-pool-metrics-enabled

</td>
<td>

OkHttp 클라이언트의 커넥션 풀 메트릭 활성화 여부입니다.

</td>
<td>

`false`

</td>
</tr>
</tbody>
</table>

### 디시전 프로퍼티 {#decision-properties}

::: info
`spring.ai.model.decision` 프로퍼티는 디시전 자동 설정을 활성화하거나 비활성화합니다.

활성화하려면 `spring.ai.model.decision=openai`로 설정합니다(기본값).

비활성화하려면 `spring.ai.model.decision=none` 또는 `openai` 이외의 다른 값으로 설정합니다.
:::

`spring.ai.openai.decision` 접두사는 OpenAI 디시전 모델을 구성하기 위한 프로퍼티 접두사입니다.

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

OpenAI 디시전 모델을 활성화합니다.

</td>
<td>

`openai`

</td>
</tr>
<tr>
<td>

spring.ai.openai.decision.base-url

</td>
<td>

연결할 URL입니다.

</td>
<td>

`https://api.openai.com`

</td>
</tr>
<tr>
<td>

spring.ai.openai.decision.api-key

</td>
<td>

API 키입니다.

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.openai.decision.organization-id

</td>
<td>

요청에 사용할 조직(Organization) ID입니다(있는 경우).

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.openai.decision.model

</td>
<td>

사용할 디시전 모델의 이름입니다.

</td>
<td>

`gpt-6-luna`

</td>
</tr>
<tr>
<td>

spring.ai.openai.decision.safety-identifier

</td>
<td>

남용(abuse) 탐지를 돕기 위해 OpenAI로 전송되는 최종 사용자의 고유 식별자입니다.

</td>
<td>

-

</td>
</tr>
</tbody>
</table>

::: info
`spring.ai.openai.decision.base-url`, `spring.ai.openai.decision.api-key`, `spring.ai.openai.decision.organization-id` 프로퍼티는 설정 시 공통 프로퍼티인 `spring.ai.openai` 항목보다 우선 적용됩니다.
이는 모델마다 서로 다른 OpenAI 계정을 사용할 때 유용합니다.
:::

::: tip
`DecisionPrompt`의 [런타임 옵션](#decision-options)을 사용하여 단일 호출에 대해 `spring.ai.openai.decision.model` 및 `spring.ai.openai.decision.safety-identifier` 프로퍼티를 변경할 수 있습니다.
:::

## 런타임 옵션 {#decision-options}

`OpenAiDecisionOptions`는 디시전 호출 설정을 보유합니다.
애플리케이션 시작 시 모델은 `spring.ai.openai.decision` 프로퍼티의 설정을 사용합니다.
프롬프트에 옵션을 설정하여 단일 호출에 대해 이러한 설정 중 일부를 변경할 수 있습니다.

```java
DecisionResponse response = openAiDecisionModel.call(DecisionPrompt.builder()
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
    .options(OpenAiDecisionOptions.builder()
        .model("gpt-6-luna")
        .safetyIdentifier("user-12345")
        .build())
    .build());

boolean defect = response.getYesNo("defect").isYes();
String topic = response.getChoice("topic").getValue();
int satisfaction = response.getScore("satisfaction").getNearestLevel();
```

모델만 변경하려는 경우에는 이식 가능한 `DecisionOptions`를 사용해도 동작합니다.

프롬프트에서는 `model`, `safetyIdentifier`, `timeout`, `customHeaders`, `deploymentName`을 설정할 수 있습니다.
`baseUrl`, `apiKey`, `organizationId`, `maxRetries`, `proxy`와 같은 다른 설정은 모델 빌드 시 클라이언트를 구성하므로 프롬프트에서는 효과가 없습니다.

::: info
`deploymentName`과 Microsoft Foundry 및 GitHub Models 설정은 다른 OpenAI 모델들과의 일관성을 위해 존재합니다.
해당 플랫폼이 Decisions API를 제공하는지 여부는 각 플랫폼의 문서를 확인하세요.
:::

## 지원 기능 {#_supported_features}

| 기능 | 지원 여부 | 참고 사항 |
| --- | --- | --- |
| 텍스트 입력 | 예 |  |
| 이미지가 포함된 텍스트 | 예 | 이미지만 지원되며, 호스팅된 URL이 아닌 인라인 데이터로만 지원됩니다. [요청 매핑](#request-mapping)을 참조하세요. |
| 필드 입력 | 예 |  |
| 대화 입력 | 예 | 도구 호출(tool calls)과 도구 결과(tool results)는 텍스트로 전송되지만, 추론(reasoning)은 전송되지 않습니다. |
| 확률 | 예 | 세 가지 유형의 모든 질문에 대해 지원됩니다. |
| 신뢰도 | 예 | 선택형(choice) 및 점수형(score) 답변에 대해 지원됩니다. |
| 거절 (Refusals) | 예 | OpenAI는 특정 질문에 대한 답변을 거절하면서도 다른 질문에는 정상적으로 답변할 수 있습니다. |
| 응답 ID | 예 | `x-request-id` 헤더의 요청 ID입니다. |

## 요청 매핑 {#request-mapping}

각 질문은 질문 이름을 키로 하여 요청의 `questions` 항목 중 하나가 됩니다.

| Spring AI 질문 | OpenAI 질문 유형 | 참고 사항 |
| --- | --- | --- |
| `YesNoQuestion` | `predicate` | API에는 기준을 위한 별도 필드가 없습니다. 설정 시 `whenYes`와 `whenNo`는 `Answer "yes" if: …` 및 `Answer "no" if: …` 형태의 라인으로 지시사항(instructions)에 추가됩니다. |
| `ChoiceQuestion` | `choice` | 각 옵션은 값과 설명을 가진 선택 항목(choice)이 됩니다. OpenAI는 옵션이 모든 입력을 포괄하지 못할 때를 대비해 `other`와 같은 폴백(fallback) 옵션을 둘 것을 권장합니다. |
| `ScoreQuestion` | `score` | 각 레벨은 라벨과 설명을 가진 레벨(level)이 됩니다. |

텍스트로만 구성된 입력은 문자열로 전송됩니다.
그 외의 모든 입력은 다음 순서의 파트들로 구성된 하나의 사용자 메시지로 전송됩니다.

- `DecisionInput.content(…)`의 경우: 해당 콘텐츠 파트.
- `DecisionInput.fields(…)`의 경우: 각 필드마다 `name: value` 형태의 텍스트 파트 하나로 전송되며, 맵과 리스트는 JSON으로 표현됩니다.
  콘텐츠 파트를 포함하는 필드는 `name:` 텍스트 파트가 되고 그 뒤에 해당 파트들이 이어집니다.
- `DecisionInput.conversation(…)`의 경우: 메시지 역할(role) 뒤에 각 메시지의 파트가 배치됩니다.
  도구 호출 및 도구 결과는 추가 텍스트 라인이 되고, 이미지는 나타나는 위치의 이미지 파트가 됩니다.

추론(Reasoning) 파트는 전송되지 않습니다.
지원되는 콘텐츠 파트는 `TextPart`와 `MediaPart`이며, 지원되는 유일한 미디어는 이미지입니다.

Decisions API는 이미지를 호스팅된 URL 형태가 아닌 인라인 base64 데이터 URL로만 허용합니다.
이미지는 바이트 배열이나 `Resource` 형태로 전달해야 합니다(예: `MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG, new ClassPathResource("photo.png")))`).
호스팅된 URL을 포함하는 `Media`는 거부됩니다.

## 응답 매핑 {#response-mapping}

`predicate` 답변은 `YesNoAnswer`로, `choice` 답변은 `ChoiceAnswer`로, `score` 답변은 `ScoreAnswer`로 변환됩니다.
거절된 질문에는 `RefusalAnswer`가 할당됩니다.

답변을 생성한 모델과 토큰 사용량은 응답 본문에서 가져옵니다.
사용량에는 캐시된(cached) 입력 토큰 및 캐시 쓰기(cache-write) 입력 토큰이 포함됩니다.

Decisions API는 응답 본문에 ID를 반환하지 않습니다.
대신 Spring AI는 `x-request-id` 헤더의 요청 ID를 응답 ID로 기록합니다.
이 ID는 `response.getMetadata().getId()` 및 `gen_ai.response.id` 관측(observation) 키를 통해 가져올 수 있습니다.
디시전 결과와 관련하여 OpenAI에 문의할 때 이 ID를 사용하세요.

## 관측 가능성 (Observability) {#_observability}

Spring AI는 `gen_ai.system` 키를 `openai`로 설정하고 호출을 `decision` 작업으로 관측합니다.
[디시전 모델 관측 가능성](../../observability/index.md#_decision_model)을 참조하세요.

## 컨트롤러 예시 {#_sample_controller}

스타터는 클래스에 주입할 수 있는 `DecisionModel` 빈을 생성합니다.
다음은 이를 사용하여 고객 메시지를 분류하는 간단한 `@RestController` 예시입니다.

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

## 수동 구성 {#_manual_configuration}

Spring Boot를 사용하지 않는 경우 `OpenAiDecisionModel`을 직접 구성할 수 있습니다.
Maven `pom.xml` 또는 Gradle `build.gradle` 빌드 파일에 `spring-ai-openai` 의존성을 추가합니다.

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-openai</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-openai'
}
```

:::

::: tip
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리(Dependency Management)](../../getting-started.md#dependency-management) 섹션을 참조하세요.
:::

그런 다음 `OpenAiDecisionModel`을 생성하고 이를 사용하여 고객 메시지를 분류합니다.

```java
OpenAiDecisionModel decisionModel = OpenAiDecisionModel.builder()
    .options(OpenAiDecisionOptions.builder()
        .apiKey(System.getenv("OPENAI_API_KEY"))
        .model("gpt-6-luna")
        .build())
    .build();

DecisionResponse response = decisionModel.call("Where is my order? I ordered it two weeks ago.",
        Map.of("topic", ChoiceQuestion.of("What is the message about?",
                "delivery", "product", "account", "other")));
```

## HTTP 클라이언트 커스터마이징 {#_customizing_the_http_client}

Spring AI는 내부적으로 공식 `openai-java` SDK를 사용하며, `SpringAiOpenAiHttpClient.Builder`로 빌드된 커스텀 OkHttp 클라이언트를 통해 HTTP 전송을 구성합니다.
하나 이상의 `OpenAiHttpClientBuilderCustomizer` 빈을 노출하여 기본 `OkHttpClient`가 생성되기 전에 해당 빌더를 가로챌(intercept) 수 있습니다.
각 커스터마이저는 모든 OpenAI 모델(chat, embedding, image, audio, moderation)에서 사용하는 동일한 빌더를 전달받으므로 커스터마이징이 균일하게 적용됩니다.

```java
@FunctionalInterface
public interface OpenAiHttpClientBuilderCustomizer {
    void customize(SpringAiOpenAiHttpClient.Builder builder);
}
```

일반적인 사용 사례는 다음과 같습니다.

- OkHttp `Interceptor` 인스턴스 등록(인증, 전파 헤더, 커스텀 로깅).
- 디스패처 `ExecutorService` 교체(예: 가상 스레드(virtual threads)를 통한 비동기 I/O 라우팅).
- 빌더에서 노출하는 프록시, SSL, 호스트 이름 검증 또는 커넥션 풀 크기 설정.

여러 커스터마이저가 존재하는 경우, Spring AI 자체의 기본값 이후에 `@Order` / `Ordered` 순서에 따라 적용되므로 사용자 코드가 우선합니다.

`OpenAi*Model.Builder`를 통해 모델을 수동으로 연결할 때도 동일한 훅(hook)을 사용할 수 있습니다.

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder().model("gpt-4o").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```

## 예제 코드 {#_example_code}

`OpenAiDecisionModelIT` 테스트에는 OpenAI 디시전 모델을 사용하는 방법에 대한 추가 예제가 포함되어 있습니다.