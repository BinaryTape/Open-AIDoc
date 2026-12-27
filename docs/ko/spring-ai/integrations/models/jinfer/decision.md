# Quixotic AI Decision Models

[jinfer](https://github.com/qxoticai/qxotic/tree/main/jinfer)는 [Quixotic AI](https://qxotic.ai) 프로젝트에서 개발한 순수 JVM(pure-JVM) 추론 엔진입니다.
API 키나 외부 서비스 없이도 [Decision Models](../../../models/decision.md) API를 통해 애플리케이션의 JVM 내부에서 GGUF 결정 모델(decision model)을 실행합니다.
결정 모델은 예/아니오, 몇 가지 카테고리 중 하나, 척도 상의 레벨과 같이 알려진 가능한 결과 세트 중에서 하나의 결과를 선택하고 각 결과의 확률을 알려줍니다.

`JinferDecisionModel`은 텍스트를 생성하지 않고, 모델의 단 한 번의 순전파(forward pass)를 통해 호출에 포함된 모든 질문에 답변합니다.

::: info
jinfer Spring AI 통합은 Quixotic AI 프로젝트에서 유지 관리하는 외부 모듈이며, Spring AI 리포지토리의 일부가 아닙니다.
해당 아티팩트는 `com.qxotic` 그룹으로 Maven Central에 배포됩니다.
자세한 최신 정보는 [jinfer Spring AI README](https://github.com/qxoticai/qxotic/tree/main/jinfer/jinfer-spring-ai)를 참고하세요.
:::

## 필수 구성 요소 (Prerequisites) {#_prerequisites}

- [Quixotic AI Chat](./chat.md#_prerequisites)과 동일한 Java 25, JVM 플래그 및 Spring Boot 요구 사항.
- 클래스패스에 결정 모델 계열 라이브러리 필요:

  <table>
  <tbody>
  <tr>
  <td>

  모델

  </td>
  <td>

  입력

  </td>
  <td>

  아티팩트

  </td>
  </tr>
  <tr>
  <td>

  [Liquid AI d1](https://huggingface.co/LiquidAI/d1-2B-GGUF)

  </td>
  <td>

  텍스트, 이미지, 비디오

  </td>
  <td>

  `jinfer-lfm3`

  </td>
  </tr>
  <tr>
  <td>

  [Liquid AI d1-Omni](https://huggingface.co/LiquidAI/d1-Omni-2B-GGUF)

  </td>
  <td>

  텍스트, 이미지, 비디오, 오디오

  </td>
  <td>

  `jinfer-lfm3`

  </td>
  </tr>
  <tr>
  <td>

  [vLLM Semantic Router d3](https://huggingface.co/ggml-org/vllm-d3-mini-GGUF) (edge, lite, nano 및 mini)

  </td>
  <td>

  텍스트, 이미지

  </td>
  <td>

  `jinfer-qwen35`

  </td>
  </tr>
  </tbody>
  </table>

모델은 로컬 `.gguf` 경로 또는 `LiquidAI/d1-2B-GGUF:Q8_0`과 같은 [모델 참조(model reference)](./chat.md#_model_references)로 설정할 수 있습니다.
모델 참조는 애플리케이션이 시작될 때나 모델을 직접 빌드할 때 다운로드된 후 캐시됩니다.
별도의 API 키나 외부 서비스는 필요하지 않습니다.

## 자동 구성 (Auto-configuration) {#_auto_configuration}

jinfer Spring Boot 스타터와 결정 모델 패밀리를 추가합니다.
[Quixotic AI Chat](./chat.md#_auto_configuration)에 나온 것과 같이 두 BOM을 모두 임포트합니다.

::: code-group

```xml [Maven]
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jinfer-spring-ai-spring-boot-starter</artifactId>
</dependency>
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jinfer-lfm3</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'com.qxotic:jinfer-spring-ai-spring-boot-starter'
    implementation 'com.qxotic:jinfer-lfm3'
}
```

:::

### 결정 모델 프로퍼티 (Decision Properties) {#decision-properties}

::: info
`spring.ai.model.decision` 프로퍼티는 결정 모델 자동 구성을 활성화하거나 비활성화합니다.

활성화하려면 `spring.ai.model.decision=jinfer`로 설정하세요.
임베딩과 마찬가지로, `spring.ai.jinfer.decision.model`만 설정한다고 해서 활성화되지는 않습니다.

비활성화하려면 `spring.ai.model.decision`을 설정하지 않은 채로 두거나 `none`과 같은 다른 값으로 설정하세요.
:::

`spring.ai.jinfer.decision` 접두사는 jinfer 결정 모델을 설정하기 위한 프로퍼티 접두사입니다.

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

jinfer 결정 모델을 활성화합니다. `jinfer`로 설정합니다.

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.decision.model

</td>
<td>

**필수.** 결정 모델의 로컬 GGUF 경로 또는 모델 참조입니다.

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.decision.companions.media

</td>
<td>

경로 또는 모델 참조로 지정된 모델의 멀티모달 프로젝터(`mmproj`)입니다. 이미지, 비디오, 오디오 입력에 필요합니다.

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.decision.context-capacity

</td>
<td>

입력과 해당 질문들의 상한 토큰 수(미디어 임베딩의 각 행은 1개의 토큰으로 계산됨)입니다. `0`은 4096을 사용하거나 모델의 최대 컨텍스트 길이가 이보다 작을 경우 그 값을 사용합니다. `-1`은 모델의 최대 컨텍스트 길이를 사용합니다. 모델의 최댓값을 초과하는 값을 설정하면 시작 시 실패합니다.

</td>
<td>

`0`

</td>
</tr>
<tr>
<td>

spring.ai.jinfer.decision.independent

</td>
<td>

호출의 각 질문을 단독으로 질문한 것처럼 응답합니다. [한 번의 호출에서 여러 질문 처리하기](#independent-questions)를 참고하세요.

</td>
<td>

`false`

</td>
</tr>
</tbody>
</table>

이미지 및 비디오 입력을 위한 프로젝터가 포함된 Liquid AI의 d1 설정 예시는 다음과 같습니다:

```yaml
spring:
  ai:
    model:
      decision: jinfer
    jinfer:
      decision:
        model: LiquidAI/d1-2B-GGUF:Q8_0
        companions:
          media: LiquidAI/d1-2B-GGUF/mmproj-d1-2B-F16.gguf
```

애플리케이션에서 자체적인 `DecisionModel` 빈을 정의하지 않는 한, 자동 구성은 `JinferDecisionModel` 빈을 생성합니다.
Spring은 애플리케이션 종료 시 빈을 닫으며(close), 이때 모델 가중치가 해제됩니다.
비디오 프레임 샘플링 방식을 변경하려면 `VideoSampler` 빈을 선언하세요.

## 런타임 옵션 (Runtime Options) {#_runtime_options}

`JinferDecisionModel`에는 별도의 옵션 클래스가 없습니다.
모델, 컨텍스트 용량 및 `independent` 설정은 모델이 빌드될 때 고정됩니다.

이식 가능한 `DecisionOptions`를 전달할 수는 있지만, 각 `JinferDecisionModel`은 하나의 GGUF 파일에 바인딩되어 있으므로 로드된 모델과 다른 `model` 옵션을 지정하면 `UnsupportedOperationException`과 함께 실패합니다.
로드된 모델의 이름은 `d1-2B-Q8_0.gguf`와 같은 파일 이름입니다.

## 한 번의 호출에서 여러 질문 처리하기 {#independent-questions}

기본적으로 호출에 포함된 질문들은 모델이 여러 질문을 처리하도록 훈련된 방식에 따라 처리됩니다.
d1과 d1-Omni는 한 번의 호출에 포함된 모든 질문에 대해 입력을 한 번만 읽으므로, 질문당 한 번씩 호출하는 것보다 몇 배 더 빠릅니다.
대신 질문들이 서로 격리되지 않으므로, 호출에 포함된 다른 질문들에 의해 답변이 달라질 수 있습니다.

각 질문을 마치 독립적으로 질문받은 것처럼 답변하도록 하려면 `spring.ai.jinfer.decision.independent=true`로 설정하거나 빌더에서 `independent(true)`를 설정하세요.
d3는 여러 질문을 함께 읽도록 훈련되지 않았으므로, 어느 설정이든 각 질문에 개별적으로 답변합니다.

## 지원되는 기능 {#_supported_features}

| 기능 | 지원 여부 | 참고 사항 |
| --- | --- | --- |
| 텍스트 입력 | 예 | |
| 미디어가 포함된 텍스트 | 예 | d1은 이미지와 비디오를 읽고, d1-Omni는 오디오도 읽으며, d3는 이미지를 읽습니다. `media` 컴패니언(companion)이 설정되어 있어야 합니다. 비디오는 `new Media(mimeType, uri)`에서 `file:` URI를 사용하는 로컬 파일로 전달해야 하며, 인라인 비디오 바이트 및 원격 URL은 실패합니다. 비디오 프레임은 `ffmpeg`를 사용해 샘플링되므로 `PATH`에 `ffmpeg`가 등록되어 있어야 합니다. |
| 필드 입력 | 예 | 필드는 d1이 훈련된 형태인 JSON으로 모델에 전송되므로, 순서를 유지하려면 `LinkedHashMap`을 사용하세요. 콘텐츠 파트를 포함하는 필드는 해당 텍스트로 전송되고 미디어는 입력에 추가됩니다. 미디어만 포함하는 필드는 `image`와 같이 해당 미디어의 종류로 전송됩니다. |
| 대화 입력 | 예 | 대화는 System One 통합에서 전송하는 방식과 동일하게 `{"messages": […]}` 트랜스크립트로 전송됩니다. 도구 호출(Tool calls) 및 도구 결과는 전송되지만, 추론(reasoning)은 전송되지 않습니다. 미디어를 포함하는 메시지는 `UnsupportedOperationException`과 함께 실패하므로, 대신 `content(…)`를 통해 미디어를 전달하세요. |
| 확률 (Probabilities) | 예 | 세 가지 종류의 질문 모두 지원됩니다. |
| 신뢰도 (Confidence) | 예 | 선택형(choice) 및 점수형(score) 답변의 경우: 가장 가능성이 높은 옵션 또는 레벨의 확률입니다. |
| 거부 (Refusals) | 아니요 | |
| 응답 ID (Response id) | 아니요 | `response.getMetadata().getId()`는 `null`입니다. |
| 모델 이름 | 예 | 로드된 GGUF의 파일 이름이며, 코드에서 직접 로드한 가중치로 빌드된 모델의 경우 `null`입니다. |
| 토큰 사용량 | 예 | 입력 토큰은 호출 시 읽은 토큰 수이며, 미디어 임베딩의 각 행은 1개의 토큰으로 계산됩니다. 결정 모델은 텍스트를 생성하지 않으므로 출력 토큰은 `0`입니다. |

`ChoiceAnswer`는 가장 가능성이 높은 옵션을 선택하며, 동일한 확률을 가진 옵션이 여러 개일 경우 가장 먼저 나열된 옵션을 선택합니다.
`ScoreAnswer`의 `getValue()`는 기댓값 수준(확률로 가중 평균한 레벨)을 나타냅니다.

예를 들어, 고객이 메시지와 함께 보낸 사진에 대해 질의하는 방법은 다음과 같습니다:

```java
Media photo = new Media(MimeTypeUtils.IMAGE_JPEG, new FileSystemResource("parcel.jpg"));

DecisionResponse response = decisionModel.call(DecisionPrompt.builder()
    .content(TextPart.of("The parcel arrived like this. Can I get a refund?"),
            MediaPart.of(photo))
    .question("damaged", YesNoQuestion.of("Is the parcel damaged?"))
    .build());
```

## 관측 가능성 (Observability) {#_observability}

Spring AI는 호출을 `decision` 작업으로 관찰하며, `gen_ai.system` 키는 `jinfer`로, `gen_ai.request.model` 키는 로드된 GGUF의 파일 이름으로 기록합니다.
자동 구성은 애플리케이션의 `ObservationRegistry` 및 선택적 `DecisionModelObservationConvention` 빈을 사용합니다.
모델을 직접 빌드할 때는 빌더에서 `observationRegistry(…)`와 `observationConvention(…)`을 통해 전달하세요.
자세한 내용은 [결정 모델 관측 가능성(Decision Model observability)](../../../observability/index.md#_decision_model)을 참고하세요.

## 동시성 및 리소스 {#_concurrency_and_resources}

`JinferDecisionModel`은 한 번에 하나의 호출만 처리하며, 동시 호출은 공정 큐(fair queue)에서 대기합니다.
병렬 호출을 처리하려면 인스턴스를 여러 개 빌드하세요.
인스턴스 간에 가중치를 공유하려면 `Models.loadDecisionModel(path, arena, companions)`를 사용하여 코드가 직접 관리하는 아레나(arena)에 모델을 한 번 로드한 후, 각 인스턴스를 `model(loaded)`로 빌드하세요.
아레나를 닫기 전에 먼저 인스턴스들을 닫아야 합니다.

`close()`는 진행 중인 호출이 완료될 때까지 대기한 후, 모델 상태와 인스턴스가 로드한 가중치를 해제합니다.
그 이후의 호출은 `IllegalStateException`과 함께 실패합니다.

## 컨트롤러 예제 {#_sample_controller}

스타터는 클래스에 주입할 수 있는 `DecisionModel` 빈을 생성합니다.
다음은 이를 사용하여 고객 메시지를 분류하는 간단한 `@RestController` 예제입니다:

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

Spring Boot 자동 구성 없이 jinfer를 사용하려면 스타터를 `com.qxotic:jinfer-spring-ai`로 교체하고 BOM과 모델 계열 의존성은 유지합니다:

::: code-group

```xml [Maven]
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jinfer-spring-ai</artifactId>
</dependency>
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jinfer-lfm3</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'com.qxotic:jinfer-spring-ai'
    implementation 'com.qxotic:jinfer-lfm3'
}
```

:::

그런 다음 모델을 빌드합니다:

```java
try (var decisionModel = JinferDecisionModel.builder()
        // or .modelPath(Path.of("d1-2B-Q8_0.gguf"))
        .model("LiquidAI/d1-2B-GGUF:Q8_0")
        // the projector, for images and video
        .companion("media", "LiquidAI/d1-2B-GGUF/mmproj-d1-2B-F16.gguf")
        .build()) {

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
        .build());

    boolean defect = response.getYesNo("defect").isYes();
    String topic = response.getChoice("topic").getValue();
    int satisfaction = response.getScore("satisfaction").getNearestLevel();
}
```

직접 모델을 빌드하는 경우 애플리케이션이 모델의 소유권을 가집니다. 따라서 try-with-resources를 사용하거나 애플리케이션 종료 시 명시적으로 닫아주어야(close) 합니다.
로컬 컴패니언 파일은 `companionPath(capability, path)`를 통해 설정할 수 있습니다.

## 관련 페이지 {#_related_pages}

- [Quixotic AI Chat](./chat.md)
- [Quixotic AI Embeddings and Reranking](./embeddings.md)
- [Decision Model API](../../../models/decision.md)