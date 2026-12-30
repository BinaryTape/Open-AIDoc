# System One 결정 모델 (System One Decision Models)

Spring AI는 [Decision Models](../../models/decision.md) API를 통해 System One 프로토콜을 지원합니다.
결정 모델(Decision model)은 예/아니오, 소수의 카테고리 중 하나, 또는 척도 상의 레벨과 같이 알려진 가능한 결과 집합 중에서 하나의 결과를 선택하고, 각 결과의 발생 가능성이 얼마나 되는지 알려줍니다.

System One은 [TypeSafe](https://www.typesafe.ai) 결정 모델의 `POST /v1/systemone` 프로토콜입니다.
[Laya](https://github.com/NandhaKishorM/laya), [llmman](https://llmmanorg.github.io/), [Ollama](https://ollama.com)에서도 이를 지원하므로, 하나의 구현체로 네 가지 모두와 연동할 수 있습니다.
`SystemOneDecisionModel`은 `spring-ai-systemone` 모듈에서 제공하는 프로토콜 클라이언트인 `SystemOneClient`를 기반으로 구축되었습니다.

## 사전 요구 사항 {#_prerequisites}

1. 다음 중 하나의 System One 서버:

   - TypeSafe: [typesafe.ai](https://www.typesafe.ai)에서 계정 및 API 키 생성
   - `d1-omni:600m`과 같은 결정 모델이 포함된 Ollama 0.35 이상 (Ollama 0.40.4 이상 권장)
   - `laya-serve`를 실행하는 Laya
   - `llmman serve`를 실행하는 llmman 0.1.497 이상

2. [자동 구성(Auto-configuration)](#auto-configuration)에 설명된 `spring-ai-starter-model-systemone` 의존성, 또는 [수동 구성(Manual configuration)](#manual-configuration)을 위한 `spring-ai-systemone` 의존성.

## 자동 구성 {#auto-configuration}

Spring AI는 System One 결정 모델을 위한 Spring Boot 자동 구성을 제공합니다.
이를 활성화하려면 Maven `pom.xml` 또는 Gradle `build.gradle` 빌드 파일에 다음 의존성을 추가합니다.

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-systemone</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-systemone'
}
```

:::

::: tip
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리(Dependency Management)](../../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.
:::

자동 구성은 `SystemOneClient`와 그 위에서 동작하는 `SystemOneDecisionModel`을 생성합니다.
둘 다 일반적인 빈(Bean)입니다. `listModels()`를 호출하려면 클라이언트를 주입하고, 자동 구성된 빈을 대체하려면 두 타입 중 하나의 고유한 빈을 정의하세요.

애플리케이션에서 결정 모델을 사용하지 않는 경우, [결정 속성(Decision Properties)](#decision-properties)에 설명된 대로 `spring.ai.model.decision=none`을 설정하여 자동 구성을 비활성화할 수 있습니다.

### 연결 속성 {#_connection_properties}

`spring.ai.systemone` 접두사는 System One 서버로의 연결을 구성하는 프로퍼티 접두사입니다.

<table>
<tbody>
<tr>
<td>

속성(Property)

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

spring.ai.systemone.api-key

</td>
<td>

API 키입니다.
자동 구성되는 클라이언트에는 필수 항목이며, 이 값이 없으면 클라이언트가 생성되지 않습니다.
자체적인 `SystemOneClient` 빈이나 자체 클라이언트 기반의 `SystemOneDecisionModel` 빈을 직접 정의하는 경우에는 필요하지 않습니다.

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.systemone.base-url

</td>
<td>

API 루트입니다.
Laya, llmman 또는 해당 프로토콜을 지원하는 다른 서버를 가리키도록 설정합니다.

</td>
<td>

`https://api.typesafe.ai`

</td>
</tr>
<tr>
<td>

spring.ai.systemone.timeout

</td>
<td>

각 시도의 읽기 타임아웃(read timeout)입니다.
설정하지 않으면 애플리케이션의 `spring.http.clients.read-timeout`이 적용되며, 클라이언트가 자체 트랜스포트를 빌드할 때는 `10s`가 적용됩니다.

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.systemone.retry.max-retries

</td>
<td>

최초 시도 이후의 재시도 횟수입니다.
`0`으로 설정하면 재시도가 비활성화됩니다.

</td>
<td>

`2`

</td>
</tr>
<tr>
<td>

spring.ai.systemone.retry.initial-backoff

</td>
<td>

첫 번째 대기 시간이며, 재시도할 때마다 두 배로 증가합니다.

</td>
<td>

`500ms`

</td>
</tr>
<tr>
<td>

spring.ai.systemone.retry.max-backoff

</td>
<td>

단일 대기 시간의 상한선입니다.

</td>
<td>

`5s`

</td>
</tr>
<tr>
<td>

spring.ai.systemone.retry.timeout

</td>
<td>

첫 번째 시도로부터 이 시간이 지나면 추가 시도를 시작하지 않습니다.

</td>
<td>

`30s`

</td>
</tr>
</tbody>
</table>

클라이언트는 애플리케이션에 `RestClient.Builder`가 존재하는 경우 이를 통해 요청을 전송하므로, 등록된 `RestClientCustomizer` 빈과 연결 타임아웃, 리디렉션, SSL 번들과 같은 `spring.http.clients` 설정이 함께 적용됩니다.
`spring.ai.systemone.timeout`을 설정하면, 클라이언트의 요청 팩토리가 해당 읽기 타임아웃과 함께 애플리케이션의 `ClientHttpRequestFactoryBuilder` 및 `spring.http.clients` 설정을 바탕으로 다시 빌드됩니다.
이는 `RestClientCustomizer`가 설정한 요청 팩토리를 대체하므로, 이러한 경우에는 해당 프로퍼티를 비워두고 자체 팩토리에 타임아웃을 직접 설정해야 합니다.
재시도는 연결 실패, 요청 타임아웃, 속도 제한(rate limit) 및 서버 오류를 처리하며, 속도 제한 시에는 서버가 요구하는 시간만큼 대기합니다.
다른 모델의 `spring.ai.retry` 프로퍼티는 이 클라이언트에 적용되지 않습니다.

### 결정 속성 {#decision-properties}

::: info
`spring.ai.model.decision` 프로퍼티는 결정 모델 자동 구성을 활성화하거나 비활성화합니다.

활성화하려면 `spring.ai.model.decision=systemone`으로 설정하세요 (기본값).

비활성화하려면 `spring.ai.model.decision=none` 또는 `systemone` 이외의 다른 값으로 설정하세요.
:::

`spring.ai.systemone.decision` 접두사는 System One 결정 모델을 구성하는 프로퍼티 접두사입니다.

<table>
<tbody>
<tr>
<td>

속성(Property)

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

System One 결정 모델을 활성화합니다.

</td>
<td>

`systemone`

</td>
</tr>
<tr>
<td>

spring.ai.systemone.decision.model

</td>
<td>

모델 이름 또는 별칭(alias)입니다.
설정하지 않으면 `SystemOneClient`의 기본 모델이 적용됩니다. 자동 구성된 클라이언트의 경우 `jev-latest`가 적용되고, 직접 정의한 클라이언트 빈의 경우 `defaultModel(…)`이 적용됩니다.
Ollama, Laya, llmman에는 `jev-latest`가 없으므로 해당 서버를 가리킬 때는 이 값을 설정해야 합니다.

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.systemone.decision.provider

</td>
<td>

관측(observation)에 기록되는 프로바이더 이름입니다 (예: `laya`, `llmman`).

</td>
<td>

`systemone`

</td>
</tr>
</tbody>
</table>

::: info
클래스패스에 Ollama 또는 OpenAI 스타터가 함께 포함되어 있는 경우, 각각 기본적으로 자체 결정 모델을 자동 구성합니다.
`spring.ai.model.decision`을 사용하여 하나를 선택하거나, 주입 시점에 한정자(qualifier)를 지정하세요.
:::

::: tip
`DecisionPrompt`의 [런타임 옵션(Runtime Options)](#decision-options)을 사용하여 단일 호출에 대한 모델을 변경할 수 있습니다.
:::

## 수동 구성 {#manual-configuration}

스타터 없이 `SystemOneDecisionModel`을 직접 구성할 수도 있습니다.
Maven `pom.xml` 또는 Gradle `build.gradle` 빌드 파일에 `spring-ai-systemone` 의존성을 추가합니다.

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-systemone</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-systemone'
}
```

:::

::: tip
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리(Dependency Management)](../../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.
:::

`SystemOneClient`는 기본 URL, API 키, 기본 모델, 빌드하는 트랜스포트의 타임아웃, 재시도 정책 등의 연결 설정을 관리합니다.
모델은 클라이언트를 전달받으며, 선택적으로 기본 옵션과 관측용 프로바이더 이름을 전달받을 수 있습니다.

```java
SystemOneClient client = SystemOneClient.builder()
    .apiKey(System.getenv("SYSTEMONE_API_KEY"))
    .defaultModel("jev-latest")
    .timeout(Duration.ofSeconds(10))
    .build();

SystemOneDecisionModel decisionModel = SystemOneDecisionModel.builder(client).build();

DecisionResponse response = decisionModel.call("Where is my order? I ordered it two weeks ago.",
        Map.of("topic", ChoiceQuestion.of("What is the message about?",
                "delivery", "product", "account", "other")));
```

API 키는 필수입니다.
기본 URL의 기본값은 `https://api.typesafe.ai`이며, 기본 모델은 `jev-latest`입니다.

| 빌더 메서드 | 설명 | 기본값 |
| --- | --- | --- |
| `options(SystemOneDecisionOptions)` | 기본 옵션입니다. 옵션에서 모델을 설정하지 않으면 클라이언트의 기본 모델이 사용됩니다. | 클라이언트의 기본 모델 |
| `provider(String)` | 관측용 프로바이더 이름입니다. 클라이언트가 특정 서버를 가리킬 때 `ollama`, `laya`, `llmman` 등으로 설정합니다. | `systemone` |
| `observationRegistry(ObservationRegistry)` | 호출을 관측하는 레지스트리입니다. | `ObservationRegistry.NOOP` |
| `observationConvention(DecisionModelObservationConvention)` | 관측이 따르는 규약(convention)입니다. | 기본 규약 |

## 백엔드 {#backends}

모든 백엔드는 동일한 프로토콜을 사용합니다.
차이점은 클라이언트가 가리키는 대상과 응답에서 생략되는 내용에 있습니다.

| 백엔드 | 클라이언트 | 모델 | 차이점 |
| --- | --- | --- | --- |
| TypeSafe Jev | `baseUrl` `https://api.typesafe.ai`(기본값), 그리고 API 키 | `jev-latest`(기본값) 또는 다른 `SystemOneModel` 별칭 | 참조 구현체입니다. 요청 ID를 보고하며, 이는 응답 ID가 됩니다. |
| Ollama 0.35+ | `baseUrl` `http://localhost:11434`, 그리고 비어 있지 않은 임의의 API 키(예: `ollama`) | pull한 모델(예: `d1-omni:600m`). Ollama에는 `jev-latest`가 없으므로 `defaultModel(…)`을 설정해야 합니다. | 요청 ID가 없습니다. 텍스트가 없는 예/아니오 질문을 거부합니다. 필드의 순서가 바뀌면 다르게 응답할 수 있습니다. 첫 번째 호출 시 모델을 로드하므로 첫 호출에는 타임아웃을 길게 설정하세요. |
| Laya 0.3.7+ | `laya-serve`의 `baseUrl`(예: `http://localhost:8002`), 그리고 설정된 경우 해당 `LAYA_API_KEY` | Laya의 체크포인트 이름(예: `english`). Laya는 다른 이름을 자동으로 라우팅합니다. | 요청 ID가 없습니다. 출력 토큰은 항상 `0`입니다. 한 번에 하나의 요청만 처리합니다. |
| llmman 0.1.497+ | `baseUrl` `http://127.0.0.1:17434`(`llmman serve`의 기본값), 그리고 설정된 경우 `LLMMAN_API_KEYS` 중 하나, 또는 비어 있지 않은 임의의 API 키(예: `llmman`) | 로컬 GGUF 모델(예: `gemma4`). llmman에는 `jev-latest`가 없으므로 `defaultModel(…)`을 설정해야 합니다. | 요청 ID가 없습니다. 출력 토큰은 항상 `0`입니다. |

::: tip
Ollama의 경우, [`OllamaDecisionModel`](./ollama/decision.md)은 동일한 프로토콜을 사용하면서 Spring Boot 자동 구성 및 모델 pull 기능을 추가로 제공합니다.
:::

백엔드마다 서로 다른 모델을 사용하므로 응답 결과가 다를 수 있습니다.
한 백엔드에서 다른 백엔드로 전환할 때는 임계값(threshold)을 다시 확인하세요.

관측 시 백엔드를 구분할 수 있도록 프로바이더 이름을 설정하세요.

```java
SystemOneClient ollama = SystemOneClient.builder()
    .baseUrl("http://localhost:11434")
    .apiKey("ollama")
    .defaultModel("d1-omni:600m")
    .timeout(Duration.ofSeconds(60))
    .retryTemplate(SystemOneRetryUtils.noRetryTemplate())
    .build();

SystemOneDecisionModel decisionModel = SystemOneDecisionModel.builder(ollama)
    .provider("ollama")
    .build();
```

## 런타임 옵션 {#decision-options}

`SystemOneDecisionOptions`는 프로토콜이 각 요청마다 받아들이는 유일한 설정인 모델 이름을 보유합니다.
프롬프트에 옵션을 설정하여 단일 호출에 대해 이를 변경할 수 있습니다.

```java
DecisionResponse response = decisionModel.call(DecisionPrompt.builder()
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
    .options(SystemOneDecisionOptions.builder()
        .model("jev-preview")
        .build())
    .build());

boolean defect = response.getYesNo("defect").isYes();
String topic = response.getChoice("topic").getValue();
int satisfaction = response.getScore("satisfaction").getNearestLevel();
```

이식 가능한(portable) `DecisionOptions`도 동작합니다.
타임아웃, 재시도 정책 및 헤더는 `SystemOneClient`의 설정이며 모든 호출에 적용됩니다.

## 지원하는 기능 {#_supported_features}

| 기능 | 지원 여부 | 참고 사항 |
| --- | --- | --- |
| 텍스트 입력 | 예 |  |
| 이미지가 포함된 텍스트 | 아니오 | System One은 텍스트에 대해서만 결정을 내리므로, 입력에 이미지가 포함되면 호출이 실패합니다. |
| 필드 입력 | 예 | 필드의 순서를 유지하려면 `LinkedHashMap`을 사용하세요. |
| 대화 입력 | 예 | 툴 호출 및 툴 결과는 전송되지만, 추론(reasoning)은 전송되지 않습니다. |
| 확률 | 예 | 세 가지 유형의 질문 모두 지원합니다. |
| 신뢰도 | 예 | 선택형(choice) 및 점수형(score) 답변에 대해 지원합니다. 신뢰도가 `0`인 경우 서버가 값을 보고하지 않았음을 의미할 수 있습니다. |
| 거부(Refusal) | 아니오 |  |
| 응답 ID | 백엔드에 따라 다름 | TypeSafe Jev만 보고합니다. [백엔드](#backends)를 참조하세요. |

## 요청 매핑 {#request-mapping}

각 질문은 질문 이름을 키로 하여 요청의 `questions` 항목 중 하나가 됩니다.

| Spring AI 질문 | System One 질문 | 참고 사항 |
| --- | --- | --- |
| `YesNoQuestion` | `noul` | 설정된 경우 `whenYes` 및 `whenNo`가 `true` 및 `false` 기준으로 전송됩니다. |
| `ChoiceQuestion` | `choice` | 각 옵션은 옵션 이름과 해당 설명(설명이 없으면 `null`)을 가진 기준이 됩니다. |
| `ScoreQuestion` | `score` | 가장 낮은 단계부터 가장 높은 단계까지 각 레벨이 기준이 됩니다. 라벨 자체이거나 설명이 있는 경우 `{"label", "description"}` 객체가 됩니다. |

입력값은 요청의 `state`가 됩니다.

- `DecisionInput.text(…)` 또는 텍스트 파트로만 구성된 입력의 경우: 텍스트를 문자열로 전달합니다.
- `DecisionInput.fields(…)`의 경우: 맵의 순서대로 필드가 나열된 JSON 객체입니다. 콘텐츠 파트를 담고 있는 필드는 해당 텍스트로 변환됩니다.
- `DecisionInput.conversation(…)`의 경우: 전송할 내용이 있는 각 메시지마다 하나의 엔트리를 가진 `{"messages": […]}` 객체입니다. 각 엔트리에는 메시지의 `role`, 텍스트인 `content`, 툴 호출인 `tool_calls`, 툴 결과인 `tool_results`가 포함됩니다. 툴 호출의 인자가 JSON인 경우 중첩된 객체로 전송됩니다.

System One은 텍스트만 판단합니다.
입력의 어느 곳에든 `MediaPart`가 포함되어 있으면 호출이 실패합니다.
대화에서 메시지의 추론(reasoning) 파트 및 알 수 없는 파트는 전송되지 않습니다.
추론만 포함된 메시지와 같이 전송할 내용이 남지 않은 메시지는 제외됩니다.

## 응답 매핑 {#response-mapping}

`noul` 응답은 `YesNoAnswer`가 됩니다.
`choice` 응답은 각 옵션의 확률과 신뢰도를 포함하는 `ChoiceAnswer`가 됩니다.
`score` 응답은 각 레벨의 확률과 신뢰도를 포함하는 `ScoreAnswer`가 됩니다.

Spring AI는 프롬프트와 대조하여 응답을 검증합니다.
프롬프트에서 요청하지 않은 질문에 대한 응답이거나 잘못된 유형의 응답인 경우 호출이 실패합니다.
클라이언트가 인식하지 못하는 유형의 응답인 경우에도 호출이 실패합니다.

서버가 신뢰도를 보내지 않으면 클라이언트는 신뢰도를 `0`으로 보고하므로, 신뢰도가 `0`인 것은 신뢰도 값이 없음을 의미할 수 있습니다.

응답한 모델과 토큰 사용량은 응답 본문에서 가져옵니다.
서버가 `x-typesafe-request-id` 헤더에 요청 ID를 전달하면, Spring AI는 이를 응답 ID로 기록합니다.
이 값은 `response.getMetadata().getId()` 및 `gen_ai.response.id` 관측 키에서 확인할 수 있습니다.
Ollama, Laya, llmman은 요청 ID를 보내지 않으므로 ID는 `null`이 되며 관측 키도 생성되지 않습니다.

오류는 [저수준 SystemOneClient](#low-level-api)에 나열된 `SystemOneBadRequestException` 또는 `SystemOneRateLimitException`과 같은 `SystemOneException` 계층 구조의 예외로 발생합니다.
이 예외들은 클라이언트 `RetryTemplate`의 재시도 후에 발생합니다. 기본적으로 연결 실패, 요청 타임아웃, 속도 제한, 서버 오류에 대해 2회 재시도하며, 속도 제한 시에는 서버가 요청한 시간만큼 대기합니다.
기본 정책과 자체 정책에서 사용해야 하는 조건자(predicate) 및 래퍼는 `SystemOneRetryUtils`를 참조하세요.

## 저수준 SystemOneClient {#low-level-api}

`SystemOneClient`는 결정 모델의 기반이 되는 `/v1/systemone` 프로토콜 클라이언트입니다.
스타터를 사용하는 경우 일반적인 빈으로 제공되지만, `SystemOneDecisionModel`을 사용하는 것이 권장되는 방식입니다.
서버의 모델 목록을 조회하거나 프로토콜 요청을 있는 그대로 전송해야 하는 경우에 직접 클라이언트를 사용할 수 있습니다.

### 빌더 {#_builder}

| 빌더 메서드 | 설명 | 기본값 |
| --- | --- | --- |
| `apiKey(String)` | Bearer 토큰으로 전송되는 API 키입니다. `systemOneApi`가 트랜스포트를 제공하지 않는 한 필수입니다. | - |
| `apiKey(Supplier<String>)` | 매 요청마다 참조되므로 클라이언트를 다시 빌드하지 않고도 로테이션된 키를 적용할 수 있습니다. | - |
| `baseUrl(String)` | API 루트입니다. | `https://api.typesafe.ai` |
| `defaultModel(String)` | 모델명을 지정하지 않은 요청에 적용되는 모델입니다. | `jev-latest` |
| `timeout(Duration)` | 클라이언트가 빌드하는 트랜스포트의 읽기 타임아웃입니다. 사용자가 직접 트랜스포트를 제공하는 경우에는 적용되지 않습니다. | `10s` |
| `retryTemplate(RetryTemplate)` | 일시적인 오류를 재시도하는 방법입니다. 기본 정책 및 사용자 정의 정책 구성 요소는 `SystemOneRetryUtils`를 참조하세요. | `SystemOneRetryUtils.defaultRetryTemplate()` |
| `headers(HttpHeaders)` | 모든 요청에 전송되는 헤더입니다. 두 번 호출하면 두 세트가 모두 전송됩니다. `Authorization`, `Content-Type`, `Accept`는 사용자 설정 헤더 뒤에 클라이언트가 설정합니다. | 없음 |
| `restClientBuilder(RestClient.Builder)` | HTTP 클라이언트를 파생시킬 빌더입니다. 변경되지 않고 복제(clone)되므로 인터셉터 및 관측 가능성에 대한 제어권을 유지할 수 있습니다. | 클라이언트가 자체 빌드 |
| `systemOneApi(SystemOneApi)` | 다른 모든 트랜스포트 설정을 대신하여 완전히 조립된 트랜스포트를 직접 지정합니다. | - |

클라이언트는 불변(immutable) 객체이며 스레드 간에 안전하게 공유할 수 있습니다.

### 요청 전송 {#_sending_a_request}

`systemOne` 메서드는 텍스트, 맵, 리스트 또는 `JsonContent` 형태의 상태(state)와 질문 맵을 인자로 받습니다.
`SystemOneRequest.builder()`로 빌드된 요청은 단일 호출에 사용할 모델을 지정할 수도 있습니다.

```java
SystemOneResponse response = client.systemOne(SystemOneRequest.builder()
    .state(JsonContent.object("message", "Help! My payouts have been failing for 3 days."))
    .model("jev-preview")
    .question("is_urgent", Noul.of("Does this convey urgency?"))
    .question("department", Choice.builder()
        .instructions("Which team should handle this?")
        .option("billing", "Payments, invoicing, refunds")
        .option("technical", "Bugs, outages, integrations")
        .build())
    .build());
```

서버는 상태, 질문, 기준을 전송된 순서대로 읽으며, 순서가 달라지면 응답 결과가 변경될 수 있습니다.
`Map.of(…)`는 순서를 보장하지 않으므로, 둘 이상의 키를 가진 콘텐츠를 빌드할 때는 `JsonContent.object(…)`, 빌더의 `question(…)` 호출, 또는 `LinkedHashMap`을 사용하세요.

### 응답 읽기 {#_reading_the_answers}

```java
double urgency = response.noulValue("is_urgent");
String department = response.choiceValue("department");

ChoiceAnswer choice = response.choice("department");
choice.confidence();
choice.probabilityOf("billing");
choice.optionsAbove(0.1); // 임계값 이상의 옵션들을 가능성이 높은 순서대로 반환

response.usage().inputTokens();
response.requestId(); // 문제 보고 시 참조할 수 있는 ID
```

다른 유형의 답변을 요청하면 `SystemOneAnswerTypeException`이 발생하고, 응답에 포함되지 않은 이름을 요청하면 `SystemOneMissingAnswerException`이 발생합니다.
두 예외 모두 요청한 이름과 응답에 포함된 내용을 명시합니다.

### 모델 목록 조회 {#_listing_the_models}

```java
for (ModelMetadata model : client.listModels()) {
    System.out.printf("%s: %s (%s)%n", model.name(), model.description(), model.releaseDate());
}
```

호스팅 서비스의 별칭은 `SystemOneModel`에 정의되어 있습니다.
응답에는 별칭이 확인(resolve)된 실제 모델이 보고되므로, `jev-latest`로 요청하더라도 고정된(pinned) 버전이 반환됩니다.

### 오류 {#_errors}

클라이언트의 모든 실패는 재시도 이후에 던져지는 `SystemOneException`입니다.

| 예외 | 발생 조건 |
| --- | --- |
| `SystemOneApiException` | HTTP 오류 응답입니다. `status()`, 원시 `body()`, `requestId()`, 파싱된 `errorDetail()`을 포함합니다. |
| `SystemOneBadRequestException`, `SystemOneAuthenticationException`, `SystemOnePermissionDeniedException`, `SystemOneNotFoundException`, `SystemOneUnprocessableEntityException` | 400, 401, 403, 404 또는 422 응답인 경우. |
| `SystemOneRateLimitException` | 429 응답인 경우. `retryAfter()`에는 서버가 요청한 대기 시간이 포함되며, 기본 재시도 정책은 이를 준수합니다. |
| `SystemOneInternalServerException` | 5xx 응답인 경우. `SystemOneOverloadedException`은 호스팅 서비스의 비표준 529 응답입니다. |
| `SystemOneApiConnectionException` | HTTP 응답을 전혀 받지 못한 경우. 시도가 타임아웃된 경우는 `SystemOneApiTimeoutException`이 발생합니다. |
| `SystemOneApiResponseValidationException` | 성공적인 응답이지만 빈 본문이나 응답 결과 누락 등 클라이언트에 필요한 내용이 누락된 경우. |
| `SystemOneAnswerTypeException`, `SystemOneMissingAnswerException` | 다른 유형의 답변을 읽으려고 하거나 응답에 포함되지 않은 답변을 읽으려고 할 때 클라이언트에서 발생합니다. |

## 관측 가능성 {#_observability}

Spring AI는 호출을 `decision` 작업으로 관측하며, 설정된 프로바이더 이름을 `gen_ai.system` 키로 사용합니다.
자세한 내용은 [결정 모델 관측 가능성(Decision Model observability)](../../observability/index.md#_decision_model)을 참조하세요.

## 예제 코드 {#_example_code}

`SystemOneDecisionModelIT` 테스트는 `SYSTEMONE_BASE_URL`, `SYSTEMONE_API_KEY`, `SYSTEMONE_MODEL` 환경 변수가 가리키는 서버를 대상으로 실행됩니다.
이 테스트는 세 가지 유형의 질문과 필드 및 대화 입력을 사용하는 방법을 보여줍니다.