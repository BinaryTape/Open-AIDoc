# Ollama 결정 모델 (Ollama Decision Models)

[Ollama](https://ollama.com/)를 사용하면 로컬 머신에서 결정 모델(decision model)을 실행하고 [결정 모델](./decision.md) API를 통해 활용할 수 있습니다.
결정 모델은 예/아니오, 몇 가지 카테고리 중 하나, 또는 척도 상의 레벨과 같이 이미 알려진 가능한 결과 집합 중에서 하나의 결과를 선택하고, 각 결과가 얼마나 유력한지 알려줍니다.

`OllamaDecisionModel`은 [`spring-ai-systemone`](./systemone-decision.md) 모듈의 `SystemOneClient`를 통해 Ollama의 [decision](https://docs.ollama.com/capabilities/decision) 엔드포인트인 `/v1/systemone`을 사용합니다.
이 엔드포인트는 채팅(chat)과 분리되어 있으며, `decision` 기능을 가진 모델만 사용할 수 있습니다.

## 사전 요구 사항 {#_prerequisites}

다음과 같이 Ollama 인스턴스에 접근할 수 있어야 합니다:

- 로컬 머신에 [Ollama 다운로드 및 설치](https://ollama.com/download).
- [Testcontainers로 Ollama 실행](../testcontainers.md).

decision 엔드포인트는 최신 버전의 Ollama가 필요합니다.
Ollama 0.40.4 이상을 권장합니다.

Ollama 모델 라이브러리에서 사용할 결정 모델을 pull합니다:

```shellscript
ollama pull d1-omni:600m
```

모델이 결정을 지원하는지 확인하려면 `ollama show <model-name>`을 실행하세요. capabilities에 `decision`이 포함되어 있어야 합니다.

Spring AI는 [모델 자동 Pull](#auto-pulling-models)에 설명된 대로 애플리케이션 시작 시 모델을 대신 pull할 수도 있습니다.

## 자동 구성 {#_auto_configuration}

Spring AI는 Ollama 결정 모델을 위한 Spring Boot 자동 구성을 제공합니다.
이를 활성화하려면 Maven `pom.xml` 또는 Gradle `build.gradle` 빌드 파일에 다음 의존성을 추가하세요:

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
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리](../../getting-started.md#dependency-management) 섹션을 참조하세요.
:::

이 스타터에는 결정 모델에 필요한 `spring-ai-systemone` 모듈이 포함되어 있습니다.
애플리케이션에서 결정 모델을 사용하지 않는 경우, [결정 속성](#decision-properties)에 설명된 대로 `spring.ai.model.decision=none`을 설정하여 자동 구성을 비활성화할 수 있습니다.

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

결정 모델은 채팅 및 임베딩 모델과 동일한 Ollama 서버로 요청을 보냅니다.
Ollama는 API 키가 필요하지 않으므로, 자동 구성 시 `SystemOneClient`에 플레이스홀더 키가 제공됩니다.

다음 속성들은 Ollama 초기화 및 [모델 자동 Pull](#auto-pulling-models)을 구성합니다.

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

시작 시 모델을 pull할지 여부 및 방식입니다.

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

모델을 pull할 때 대기할 시간입니다.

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

모델 pull에 대한 최대 재시도 횟수입니다.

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

초기화에 결정 모델을 포함할지 여부입니다.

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

`spring.ai.ollama.decision.model`로 설정된 모델 외에 추가로 pull할 결정 모델 목록입니다.

</td>
<td>

`[]`

</td>
</tr>
</tbody>
</table>

### 결정 속성 {#decision-properties}

::: info
`spring.ai.model.decision` 속성은 결정 모델 자동 구성을 활성화하거나 비활성화합니다.

활성화하려면 `spring.ai.model.decision=ollama`로 설정하세요(기본값).

비활성화하려면 `spring.ai.model.decision=none` 또는 `ollama` 이외의 값으로 설정하세요.
:::

`spring.ai.ollama.decision` 접두사는 Ollama 결정 모델을 구성하기 위한 프로퍼티 접두사입니다.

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

Ollama 결정 모델을 활성화합니다.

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

사용할 결정 모델의 이름입니다.

</td>
<td>

`d1-omni:600m`

</td>
</tr>
</tbody>
</table>

::: tip
`DecisionPrompt`의 [런타임 옵션](#decision-options)을 사용하여 단일 호출에 대해 `spring.ai.ollama.decision.model` 속성을 변경할 수 있습니다.
:::

## 런타임 옵션 {#decision-options}

`OllamaDecisionOptions`는 결정 호출에 대한 설정을 보유합니다.
시작 시 모델은 `spring.ai.ollama.decision` 속성의 설정을 사용합니다.
프롬프트에 옵션을 설정하여 단일 호출에 대한 설정을 변경할 수 있습니다:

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

모델 이름이 유일한 설정이므로, 범용 `DecisionOptions`를 사용해도 작동합니다.

::: tip
`d1-omni:600m`과 같은 소형 결정 모델은 옵션 설명에 크게 의존합니다.
`topic` 옵션에서 볼 수 있듯이, 각 옵션이 해당하는 상황을 설명해 주세요.
:::

## 모델 자동 Pull {#auto-pulling-models}

Spring AI는 Ollama 인스턴스에 모델이 없는 경우 자동으로 모델을 pull할 수 있습니다.
전략, 타임아웃, 최대 재시도 횟수는 [채팅 모델](../chat/ollama-chat.md#auto-pulling-models)과 동일합니다.

런타임에 선택할 모델과 같이 추가적인 결정 모델을 시작 시 pull할 수 있습니다:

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

pull 전략을 다른 유형의 모델에만 적용하려면, 초기화에서 결정 모델을 제외하세요:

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
모델 다운로드는 오랜 시간이 걸릴 수 있으므로 프로덕션 환경에서는 자동 pull을 권장하지 않습니다.
대신 필요한 모델을 미리 다운로드해 두는 것이 좋습니다.
:::

## 지원되는 기능 {#_supported_features}

| 기능 | 지원 여부 | 참고 사항 |
| --- | --- | --- |
| 텍스트 입력 | 예 |  |
| 이미지가 포함된 텍스트 | 아니요 | Ollama는 텍스트에 대해서만 결정을 내리므로, 입력에 이미지가 포함되면 호출이 실패합니다. |
| 필드 입력 | 예 | 필드 순서가 바뀌면 모델의 응답이 달라질 수 있으므로 `LinkedHashMap`을 사용하세요. |
| 대화 입력 | 예 | 도구 호출(Tool calls) 및 도구 결과(Tool results)는 전송되지만, 추론(Reasoning)은 전송되지 않습니다. |
| 확률 | 예 | 세 가지 질문 유형 모두에 지원됩니다. |
| 신뢰도 | 예 | 선택형(Choice) 및 점수형(Score) 응답에 지원됩니다. 신뢰도가 `0`인 경우 서버에서 신뢰도를 보고하지 않았음을 의미할 수 있습니다. |
| 거부 | 아니요 |  |
| 응답 ID | 아니요 | `response.getMetadata().getId()`는 `null`입니다. |

## 요청 및 응답 매핑 {#_request_and_response_mapping}

Ollama는 System One 프로토콜을 제공하며, `OllamaDecisionModel`은 System One 연동과 동일한 방식으로 요청과 응답을 매핑합니다.
System One 페이지의 [요청 매핑](./systemone-decision.md#request-mapping) 및 [응답 매핑](./systemone-decision.md#response-mapping)을 참조하세요.

## 관찰 가능성 {#_observability}

Spring AI는 호출을 `decision` 작업으로 관찰하며, `gen_ai.system` 키는 `ollama`로 설정됩니다.
[결정 모델 관찰 가능성](../../observability/index.md#_decision_model)을 참조하세요.

## 샘플 컨트롤러 {#_sample_controller}

스타터는 클래스에 주입할 수 있는 `DecisionModel` 빈을 생성합니다.
다음은 이를 사용하여 고객 메시지를 분류하는 간단한 `@RestController`입니다:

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

Spring Boot를 사용하지 않는 경우 `OllamaDecisionModel`을 직접 구성할 수 있습니다.
Maven `pom.xml` 또는 Gradle `build.gradle` 빌드 파일에 `spring-ai-ollama` 의존성을 추가하세요:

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
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리](../../getting-started.md#dependency-management) 섹션을 참조하세요.
:::

이 모델은 동일한 Ollama 서버를 위해 두 개의 클라이언트가 필요합니다:

- 모델을 pull하기 위한 `OllamaApi`;
- 결정을 전송하기 위한 `SystemOneClient`.

Ollama는 API 키가 필요하지 않지만 `SystemOneClient`는 API 키를 요구하므로, 비어 있지 않은 아무 값을 입력하면 됩니다.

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

옵션에 모델을 설정하지 않으면 모델은 `d1-omni:600m`을 사용합니다.

## 예제 코드 {#_example_code}

`OllamaDecisionModelIT` 테스트에서 Ollama 결정 모델을 사용하는 방법에 대한 추가 예제를 확인할 수 있습니다.