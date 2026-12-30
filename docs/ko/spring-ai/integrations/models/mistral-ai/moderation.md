# 모더레이션 (Moderation)

## 소개 {#_introduction}

Spring AI는 Mistral AI가 도입하고 Mistral Moderation 모델을 기반으로 구동되는 새로운 모더레이션 서비스를 지원합니다.
이를 통해 여러 정책 차원에 걸쳐 유해한 텍스트 콘텐츠를 감지할 수 있습니다.
Mistral AI 모더레이션 모델에 대한 자세한 내용은 이 [링크](https://docs.mistral.ai/capabilities/guardrailing/)를 참조하세요.

## 사전 요구 사항 {#_prerequisites}

1. Mistral AI 계정을 생성하고 API 키를 발급받습니다.
   [Mistral AI 등록 페이지](https://auth.mistral.ai/ui/registration)에서 가입할 수 있으며, [API 키 페이지](https://console.mistral.ai/api-keys/)에서 API 키를 생성할 수 있습니다.
2. 프로젝트 빌드 파일에 `spring-ai-mistral-ai` 의존성을 추가합니다.
   자세한 내용은 [의존성 관리](../../../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.

## 자동 구성 {#_auto_configuration}

Spring AI는 Mistral AI Moderation 모델에 대한 Spring Boot 자동 구성을 제공합니다.
이를 활성화하려면 프로젝트의 Maven `pom.xml` 파일에 다음 의존성을 추가하세요:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-mistral-ai</artifactId>
</dependency>
```

또는 Gradle `build.gradle` 빌드 파일에 추가합니다:

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-mistral-ai'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하는 방법은 [의존성 관리](../../../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.
:::

## 모더레이션 속성 {#_moderation_properties}

### 연결 속성 {#_connection_properties}

`spring.ai.mistralai` 접두사는 Mistral AI에 연결하기 위한 프로퍼티 접두사로 사용됩니다.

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

spring.ai.mistralai.base-url

</td>
<td>

연결할 URL

</td>
<td>

[api.mistral.ai](https://api.mistral.ai)

</td>
</tr>
<tr>
<td>

spring.ai.mistralai.api-key

</td>
<td>

API 키

</td>
<td>

-

</td>
</tr>
</tbody>
</table>

### 구성 속성 {#_configuration_properties}

::: info
모더레이션 자동 구성의 활성화 및 비활성화는 이제 `spring.ai.model.moderation` 접두사를 사용하는 최상위 속성을 통해 구성됩니다.

활성화하려면: `spring.ai.model.moderation=mistral` (기본값으로 활성화됨)

비활성화하려면: `spring.ai.model.moderation=none` (또는 mistral과 일치하지 않는 임의의 값)

이 변경 사항은 여러 모델을 구성할 수 있도록 지원하기 위해 적용되었습니다.
:::

`spring.ai.mistralai.moderation` 접두사는 Mistral AI 모더레이션 모델을 구성하기 위한 프로퍼티 접두사로 사용됩니다.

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

spring.ai.model.moderation

</td>
<td>

모더레이션 모델 활성화 여부

</td>
<td>

mistral

</td>
</tr>
<tr>
<td>

spring.ai.mistralai.moderation.base-url

</td>
<td>

연결할 URL

</td>
<td>

[api.mistral.ai](https://api.mistral.ai)

</td>
</tr>
<tr>
<td>

spring.ai.mistralai.moderation.api-key

</td>
<td>

API 키

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.mistralai.moderation.model

</td>
<td>

모더레이션에 사용할 모델의 ID.

</td>
<td>

mistral-moderation-latest

</td>
</tr>
</tbody>
</table>

::: info
공통 속성인 `spring.ai.mistralai.base-url`, `spring.ai.mistralai.api-key`를 재정의(override)할 수 있습니다.
`spring.ai.mistralai.moderation.base-url`, `spring.ai.mistralai.moderation.api-key` 속성이 설정된 경우 공통 속성보다 우선 적용됩니다.
이는 모델별로 서로 다른 Mistral AI 계정이나 엔드포인트를 사용하려는 경우 유용합니다.
:::

::: tip
`spring.ai.mistralai.moderation` 접두사가 붙은 모든 속성은 런타임에 재정의할 수 있습니다.
:::

## 런타임 옵션 {#_runtime_options}

`MistralAiModerationOptions` 클래스는 모더레이션 요청 시 사용할 수 있는 옵션을 제공합니다.
시작 시에는 `spring.ai.mistralai.moderation`에 지정된 옵션이 사용되지만, 런타임에 이를 재정의할 수 있습니다.

예시:

```java
MistralAiModerationOptions moderationOptions = MistralAiModerationOptions.builder()
    .model("mistral-moderation-latest")
    .build();

ModerationPrompt moderationPrompt = new ModerationPrompt("Text to be moderated", this.moderationOptions);
ModerationResponse response = mistralAiModerationModel.call(this.moderationPrompt);

// 모더레이션 결과 접근
Moderation moderation = response.getResult().getOutput();

// 일반 정보 출력
System.out.println("Moderation ID: " + moderation.getId());
System.out.println("Model used: " + moderation.getModel());

// 모더레이션 결과 접근 (일반적으로 하나만 존재하지만 리스트 형태임)
for (ModerationResult result : moderation.getResults()) {
    System.out.println("\nModeration Result:");
    System.out.println("Flagged: " + result.isFlagged());

    // 카테고리 접근
    Categories categories = result.getCategories();
    System.out.println("\nCategories:");
    System.out.println("Law: " + categories.isLaw());
    System.out.println("Financial: " + categories.isFinancial());
    System.out.println("PII: " + categories.isPii());
    System.out.println("Sexual: " + categories.isSexual());
    System.out.println("Hate: " + categories.isHate());
    System.out.println("Harassment: " + categories.isHarassment());
    System.out.println("Self-Harm: " + categories.isSelfHarm());
    System.out.println("Sexual/Minors: " + categories.isSexualMinors());
    System.out.println("Hate/Threatening: " + categories.isHateThreatening());
    System.out.println("Violence/Graphic: " + categories.isViolenceGraphic());
    System.out.println("Self-Harm/Intent: " + categories.isSelfHarmIntent());
    System.out.println("Self-Harm/Instructions: " + categories.isSelfHarmInstructions());
    System.out.println("Harassment/Threatening: " + categories.isHarassmentThreatening());
    System.out.println("Violence: " + categories.isViolence());

    // 카테고리 점수 접근
    CategoryScores scores = result.getCategoryScores();
    System.out.println("\nCategory Scores:");
    System.out.println("Law: " + scores.getLaw());
    System.out.println("Financial: " + scores.getFinancial());
    System.out.println("PII: " + scores.getPii());
    System.out.println("Sexual: " + scores.getSexual());
    System.out.println("Hate: " + scores.getHate());
    System.out.println("Harassment: " + scores.getHarassment());
    System.out.println("Self-Harm: " + scores.getSelfHarm());
    System.out.println("Sexual/Minors: " + scores.getSexualMinors());
    System.out.println("Hate/Threatening: " + scores.getHateThreatening());
    System.out.println("Violence/Graphic: " + scores.getViolenceGraphic());
    System.out.println("Self-Harm/Intent: " + scores.getSelfHarmIntent());
    System.out.println("Self-Harm/Instructions: " + scores.getSelfHarmInstructions());
    System.out.println("Harassment/Threatening: " + scores.getHarassmentThreatening());
    System.out.println("Violence: " + scores.getViolence());
}

```

## 수동 구성 {#_manual_configuration}

프로젝트의 Maven `pom.xml` 파일에 `spring-ai-mistral-ai` 의존성을 추가합니다:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-mistral-ai</artifactId>
</dependency>
```

또는 Gradle `build.gradle` 빌드 파일에 추가합니다:

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-mistral-ai'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하는 방법은 [의존성 관리](../../../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.
:::

다음으로 `MistralAiModerationModel`을 생성합니다:

```java
MistralAiModerationApi mistralAiModerationApi = MistralAiModerationApi.builder()
    .apiKey(System.getenv("MISTRAL_AI_API_KEY"))
    .build();

MistralAiModerationModel mistralAiModerationModel = MistralAiModerationModel.builder()
    .mistralAiModerationApi(mistralAiModerationApi)
    .build();

MistralAiModerationOptions moderationOptions = MistralAiModerationOptions.builder()
    .model("mistral-moderation-latest")
    .build();

ModerationPrompt moderationPrompt = new ModerationPrompt("Text to be moderated", this.moderationOptions);
ModerationResponse response = this.mistralAiModerationModel.call(this.moderationPrompt);
```

## 예제 코드 {#_example_code}

`MistralAiModerationModelIT` 테스트는 이 라이브러리를 사용하는 방법에 대한 몇 가지 일반적인 예제를 제공합니다.
더 자세한 사용 예제는 해당 테스트 코드를 참조하세요.