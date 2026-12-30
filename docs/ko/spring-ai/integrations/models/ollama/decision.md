# Ollama 디시전 모델 (Ollama Decision Models)

[Ollama](https://ollama.com/)를 사용하면 로컬 머신에서 디시전 모델(decision model)을 실행하고 [Decision Models](../../../models/decision.md) API를 통해 활용할 수 있습니다.
디시전 모델은 '예/아니오', 몇 가지 범주 중 하나, 특정 척도의 단계와 같이 사전에 정의된 가능한 결과 집합에서 하나의 결과를 선택하고, 각 결과의 가능성(확률)을 알려줍니다.

`OllamaDecisionModel`은 [`spring-ai-systemone`](../systemone.md) 모듈의 `SystemOneClient`를 통해 Ollama의 [decision](https://docs.ollama.com/capabilities/decision) 엔드포인트인 `/v1/systemone`을 사용합니다.
이 엔드포인트는 채팅(chat) 엔드포인트와 분리되어 있으며, `decision` 역량을 갖춘 모델만 사용할 수 있습니다.

## 사전 요구사항 {#_prerequisites}

다음과 같이 Ollama 인스턴스에 접근할 수 있어야 합니다.

- 로컬 머신에 [Ollama 다운로드 및 설치](https://ollama.com/download)
- [Testcontainers로 Ollama 실행](../../../evaluation/testcontainers.md)

디시전 엔드포인트를 사용하려면 최신 버전의 Ollama가 필요합니다.
Ollama 0.40.4 이상의 버전을 사용하는 것을 권장합니다.

Ollama 모델 라이브러리에서 사용할 디시전 모델을 가져옵니다(pull):

```shellscript
ollama pull d1-omni:600m
```

모델이 디시전을 지원하는지 확인하려면 `ollama show <model-name>`을 실행하세요. 지원 모델의 역량(capabilities) 목록에 `decision`이 포함되어 있어야 합니다.

[모델 자동 풀(Auto-pulling)](#auto-pulling-models)에 설명된 대로, 애플리케이션 시작 시 Spring AI가 모델을 자동으로 가져오도록 설정할 수도 있습니다.

## 자동 구성 (Auto-configuration) {#_auto_configuration}

Spring AI는 Ollama 디시전 모델을 위한 Spring Boot 자동 구성을 제공합니다.
이를 활성화하려면 Maven `pom.xml` 또는 Gradle `build.gradle` 빌드 파일에 다음 의존성을 추가하세요.

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-ollama</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-ollama'
}
```

:::

::: tip
빌드 파일에 Spring AI BOM을 추가하는 방법은 [의존성 관리 (Dependency Management)](../../../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.
:::

스타터에는 디시전 모델에 필요한 `spring-ai-systemone` 모듈이 포함되어 있습니다.
애플리케이션에서 디시전 모델을 사용하지 않는 경우, [디시전 속성](#decision-properties)에 설명된 대로 `spring.ai.model.decision=none`을 설정하여 자동 구성을 비활성화할 수 있습니다.

### 연결 속성 {#_connection_properties}

`spring.ai.ollama` 접두사는 Ollama 연결을 구성하기 위한 프로퍼티 접두사입니다.

<table>
<tbody>
<tr>
<td>

속성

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

spring.ai.ollama.base-url

</td>
<td>

Ollama 서버의 기본 URL입니다.

</td>
<td>

`http://localhost:11434`

</td>
</tr>
</tbody>
</table>

디시전 모델은 채팅 및 임베딩 모델과 동일한 Ollama 서버로 요청을 전송합니다.
Ollama는 별도의 API 키가 필요하지 않으므로, 자동 구성 시 `SystemOneClient`에 플레이스홀더 키가 전달됩니다.

다음 속성들은 Ollama 초기화 및 [모델 자동 풀](#auto-pulling-models) 동작을 구성합니다.

<table>
<tbody>
<tr>
<td>

속성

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

spring.ai.ollama.init.pull-model-strategy

</td>
<td>

시작 시 모델을 풀(pull)할지 여부 및 방식입니다.

</td>
<td>

`never`

</td>
</tr>
<tr>
<td>

spring.ai.ollama.init.timeout

</td>
<td>

모델 풀을 대기하는 최대 시간입니다.

</td>
<td>

`5m`

</td>
</tr>
<tr>
<td>

spring.ai.ollama.init.max-retries

</td>
<td>

모델 풀 재시도 최대 횟수입니다.

</td>
<td>

`0`

</td>
</tr>
<tr>
<td>

spring.ai.ollama.init.decision.include

</td>
<td>

초기화 프로세스에 디시전 모델을 포함할지 여부입니다.

</td>
<td>

`true`

</td>
</tr>
<tr>
<td>

spring.ai.ollama.init.decision.additional-models

</td>
<td>

`spring.ai.ollama.decision.model`로 설정된 모델 외에 추가로 가져올 디시전 모델 목록입니다.

</td>
<td>

`[]`

</td>
</tr>
</tbody>
</table>

### 디시전 속성 {#decision-properties}

::: info
`spring.ai.model.decision` 속성은 디시전 자동 구성의 활성화 여부를 제어합니다.

활성화하려면 `spring.ai.model.decision=ollama`로 설정합니다(기본값).

비활성화하려면 `spring.ai.model.decision=none` 또는 `ollama` 이외의 다른 값을 설정합니다.
:::

`spring.ai.ollama.decision` 접두사는 Ollama 디시전 모델을 구성하기 위한 프로퍼티 접두사입니다.

<table>
<tbody>
<tr>
<td>

속성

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

Ollama 디시전 모델을 활성화합니다.

</td>
<td>

`ollama`

</td>
</tr>
<tr>
<td>

spring.ai.ollama.decision.model

</td>
<td>

사용할 디시전 모델의 이름입니다.

</td>
<td>

`d1-omni:600m`

</td>
</tr>
</tbody>
</table>

::: tip
`DecisionPrompt`의 [런타임 옵션](#decision-options)을 사용하여 단일 호출에 대한 `spring.ai.ollama.decision.model` 속성을 재정의할 수 있습니다.
:::

## 런타임 옵션 {#decision-options}

`OllamaDecisionOptions`는 디시전 호출 시 적용할 설정을 관리합니다.
시작 시 모델은 `spring.ai.ollama.decision` 속성에 지정된 설정을 사용합니다.
프롬프트에 옵션을 지정하여 단일 호출 단위로 설정을 변경할 수 있습니다.

```java
DecisionResponse response = ollamaDecisionModel.call(DecisionPrompt.builder()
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
    .options(OllamaDecisionOptions.builder()
        .model("d1-omni:2b")
        .build())
    .build());

boolean defect = response.getYesNo("defect").isYes();
String topic = response.getChoice("topic").getValue();
int satisfaction = response.getScore("satisfaction").getNearestLevel();
```

유일한 설정 항목이 모델 이름뿐이므로, 이식성이 있는 범용 `DecisionOptions`를 사용할 수도 있습니다.

::: tip
`d1-omni:600m`과 같은 소형 디시전 모델은 각 옵션의 설명에 크게 의존합니다.
`topic` 옵션에서 볼 수 있듯이, 각 옵션이 해당하는 상황을 명확하게 설명해 주는 것이 좋습니다.
:::

## 모델 자동 풀 (Auto-pulling Models) {#auto-pulling-models}

Spring AI는 Ollama 인스턴스에 해당 모델이 없는 경우 모델을 자동으로 다운로드(pull)할 수 있습니다.
풀 전략, 타임아웃, 최대 재시도 횟수는 [채팅 모델](./chat.md#auto-pulling-models)과 동일합니다.

런타임 시 동적으로 선택할 모델 등 시작 시 추가로 풀할 디시전 모델을 지정할 수 있습니다.

```yaml
spring:
  ai:
    ollama:
      init:
        pull-model-strategy: when_missing
        decision:
          additional-models:
            - d1-omni:2b
```

풀링 전략을 다른 유형의 모델에만 적용하려면 초기화 단계에서 디시전 모델을 제외하면 됩니다.

```yaml
spring:
  ai:
    ollama:
      init:
        pull-model-strategy: always
        decision:
          include: false
```

::: danger
모델 다운로드에는 오랜 시간이 소요될 수 있으므로 운영(production) 환경에서는 자동 풀 방식을 권장하지 않습니다.
대신 필요한 모델을 사전에 미리 다운로드해 두는 것을 권장합니다.
:::

## 지원 기능 {#_supported_features}

| 기능 | 지원 여부 | 비고 |
| --- | --- | --- |
| 텍스트 입력 | 예 |  |
| 이미지 포함 텍스트 | 아니요 | Ollama는 텍스트에 대해서만 결정을 내리므로, 입력에 이미지가 포함되면 호출이 실패합니다. |
| 필드 입력 | 예 | 필드의 순서가 바뀌면 모델의 응답이 달라질 수 있으므로 `LinkedHashMap`을 사용하세요. |
| 대화 입력 | 예 | 툴 호출(Tool calls) 및 툴 결과는 전송되지만, 추론(reasoning) 과정은 전송되지 않습니다. |
| 확률 | 예 | 세 가지 유형의 모든 질문에 지원됩니다. |
| 신뢰도(Confidence) | 예 | 선택형(choice) 및 점수형(score) 답변에 지원됩니다. 신뢰도가 `0`인 경우 서버에서 보고되지 않았음을 의미할 수 있습니다. |
| 거절(Refusals) | 아니요 |  |
| 응답 ID | 아니요 | `response.getMetadata().getId()`는 `null`을 반환합니다. |

## 요청 및 응답 매핑 {#_request_and_response_mapping}

Ollama는 System One 프로토콜을 지원하며, `OllamaDecisionModel`은 System One 연동과 동일한 방식으로 요청과 응답을 매핑합니다.
자세한 내용은 System One 페이지의 [요청 매핑](../systemone.md#request-mapping) 및 [응답 매핑](../systemone.md#response-mapping)을 참조하세요.

## 관측 가능성 (Observability) {#_observability}

Spring AI는 호출을 `decision` 작업으로 관측하며, `gen_ai.system` 키의 값은 `ollama`로 지정됩니다.
자세한 내용은 [디시전 모델 관측 가능성](../../../observability/index.md#_decision_model)을 참조하세요.

## 컨트롤러 예제 {#_sample_controller}

스타터는 클래스에 주입할 수 있는 `DecisionModel` 빈을 생성합니다.
다음은 이를 사용하여 고객 메시지를 분류하는 간단한 `@RestController` 예제입니다.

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

Spring Boot를 사용하지 않는 경우, `OllamaDecisionModel`을 직접 구성할 수 있습니다.
Maven `pom.xml` 또는 Gradle `build.gradle` 빌드 파일에 `spring-ai-ollama` 의존성을 추가하세요.

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-ollama</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-ollama'
}
```

:::

::: tip
빌드 파일에 Spring AI BOM을 추가하는 방법은 [의존성 관리 (Dependency Management)](../../../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.
:::

이 모델은 동일한 Ollama 서버를 대상으로 두 개의 클라이언트가 필요합니다.

- 모델을 풀(pull)하기 위한 `OllamaApi`
- 디시전 요청을 전송하기 위한 `SystemOneClient`

Ollama 자체는 API 키를 요구하지 않지만 `SystemOneClient`에는 API 키가 필수이므로, 비어 있지 않은 아무 문자열이나 지정하면 됩니다.

```java
OllamaApi ollamaApi = OllamaApi.builder().build();

SystemOneClient systemOneClient = SystemOneClient.builder()
    .baseUrl("http://localhost:11434")
    .apiKey("ollama")
    .build();

OllamaDecisionModel decisionModel = OllamaDecisionModel.builder()
    .ollamaApi(ollamaApi)
    .systemOneClient(systemOneClient)
    .decisionOptions(OllamaDecisionOptions.builder()
        .model("d1-omni:600m")
        .build())
    .build();

DecisionResponse response = decisionModel.call("Where is my order? I ordered it two weeks ago.",
        Map.of("topic", ChoiceQuestion.of("What is the message about?",
                "delivery", "product", "account", "other")));
```

옵션에 모델이 지정되지 않은 경우 기본값으로 `d1-omni:600m` 모델이 사용됩니다.

## 예제 코드 {#_example_code}

`OllamaDecisionModelIT` 테스트 코드에서 Ollama 디시전 모델 사용법에 관한 더 다양한 예제를 확인할 수 있습니다.