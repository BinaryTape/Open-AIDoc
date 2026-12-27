# 모더레이션 (Moderation)

## 소개 {#_introduction}

Spring AI는 텍스트에서 유해하거나 민감할 수 있는 콘텐츠를 감지할 수 있는 OpenAI의 모더레이션(Moderation) 모델을 지원합니다.
OpenAI의 모더레이션 모델에 대한 자세한 정보는 이 [가이드](https://platform.openai.com/docs/guides/moderation)를 참고하세요.

::: info
Spring AI는 모든 OpenAI 모델에 공식 `openai-java` SDK를 사용합니다.
Spring AI OpenAI 클라이언트를 사용하던 이전 버전에서 업그레이드하는 경우, [OpenAI Java SDK 전환](../../../upgrading/spring-ai-2-0.md#_openai_java_sdk_transition) 문서를 참고하세요.
문제가 발생하면 [Spring AI GitHub Issues](https://github.com/spring-projects/spring-ai/issues)에 제보해 주세요.
:::

## 사전 요구사항 {#_prerequisites}

1. OpenAI 계정을 생성하고 API 키를 발급받습니다.
   [OpenAI 회원가입 페이지](https://platform.openai.com/signup)에서 가입할 수 있으며, [API 키 페이지](https://platform.openai.com/account/api-keys)에서 API 키를 생성할 수 있습니다.
2. 프로젝트 빌드 파일에 `spring-ai-openai` 의존성을 추가합니다.
   자세한 내용은 [의존성 관리](../../../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.

## 자동 구성 {#_auto_configuration}

Spring AI는 OpenAI 모더레이션 모델에 대한 Spring Boot 자동 구성(auto-configuration)을 제공합니다.
이를 활성화하려면 프로젝트의 Maven `pom.xml` 파일에 다음 의존성을 추가하세요:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

또는 Gradle `build.gradle` 빌드 파일에 추가합니다:

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-openai'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하는 방법은 [의존성 관리](../../../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.
:::

## 모더레이션 속성 {#_moderation_properties}

### 연결 속성 {#_connection_properties}

`spring.ai.openai` 접두사는 OpenAI에 연결하는 데 사용되는 프로퍼티 접두사입니다.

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

spring.ai.openai.base-url

</td>
<td>

연결할 URL

</td>
<td>

[api.openai.com](https://api.openai.com)

</td>
</tr>
<tr>
<td>

spring.ai.openai.api-key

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

spring.ai.openai.organization-id

</td>
<td>

API 요청에 사용할 조직(organization)을 선택적으로 지정할 수 있습니다.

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

60초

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

3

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

OpenAI 클라이언트 요청에 추가할 커스텀 HTTP 헤더입니다.

</td>
<td>

비어 있음

</td>
</tr>
<tr>
<td>

spring.ai.openai.connection-pool-metrics-enabled

</td>
<td>

내부 OkHttp 클라이언트의 커넥션 풀 메트릭 활성화 여부입니다.

</td>
<td>

false

</td>
</tr>
</tbody>
</table>

::: tip
여러 조직에 속해 있는 사용자(또는 레거시 사용자 API 키를 통해 프로젝트에 접근하는 사용자)의 경우, API 요청에 사용할 조직과 프로젝트를 선택적으로 지정할 수 있습니다.
이러한 API 요청을 통한 사용량은 지정된 조직 및 프로젝트의 사용량으로 집계됩니다.
:::

### 구성 속성 {#_configuration_properties}

::: info
임베딩 자동 구성의 활성화 및 비활성화는 이제 최상위 속성인 `spring.ai.model.moderation` 접두사를 통해 구성됩니다.

활성화: `spring.ai.model.moderation=openai` (기본적으로 활성화됨)

비활성화: `spring.ai.model.moderation=none` (또는 `openai`와 일치하지 않는 모든 값)

이러한 변경은 여러 모델의 구성을 지원하기 위해 적용되었습니다.
:::

`spring.ai.openai.moderation` 접두사는 OpenAI 모더레이션 모델을 구성하는 데 사용되는 프로퍼티 접두사입니다.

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

모더레이션 모델 활성화

</td>
<td>

openai

</td>
</tr>
<tr>
<td>

spring.ai.openai.moderation.base-url

</td>
<td>

연결할 URL

</td>
<td>

[api.openai.com](https://api.openai.com)

</td>
</tr>
<tr>
<td>

spring.ai.openai.moderation.api-key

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

spring.ai.openai.moderation.organization-id

</td>
<td>

API 요청에 사용할 조직(organization)을 선택적으로 지정할 수 있습니다.

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.openai.moderation.model

</td>
<td>

모더레이션에 사용할 모델의 ID입니다.

</td>
<td>

omni-moderation-latest

</td>
</tr>
</tbody>
</table>

::: info
공통 속성인 `spring.ai.openai.base-url`, `spring.ai.openai.api-key`, `spring.ai.openai.organization-id`를 재정의할 수 있습니다.
`spring.ai.openai.moderation.base-url`, `spring.ai.openai.moderation.api-key`, `spring.ai.openai.moderation.organization-id` 속성이 설정되어 있다면 공통 속성보다 우선 적용됩니다.
이 방법은 모델 및 모델 엔드포인트마다 서로 다른 OpenAI 계정을 사용하고자 할 때 유용합니다.
:::

::: tip
`spring.ai.openai.moderation`으로 시작하는 모든 속성은 런타임에 재정의할 수 있습니다.
:::

## 런타임 옵션 {#_runtime_options}

`OpenAiModerationOptions` 클래스는 모더레이션 요청을 보낼 때 사용할 옵션을 제공합니다.
애플리케이션 시작 시에는 `spring.ai.openai.moderation`에 지정된 옵션이 사용되지만, 런타임에 이를 재정의할 수 있습니다.

예시:

```java
OpenAiModerationOptions moderationOptions = OpenAiModerationOptions.builder()
    .model("omni-moderation-latest")
    .build();

ModerationPrompt moderationPrompt = new ModerationPrompt("Text to be moderated", moderationOptions);
ModerationResponse response = openAiModerationModel.call(moderationPrompt);

// 모더레이션 결과 접근
Moderation moderation = response.getResult().getOutput();

// 일반 정보 출력
System.out.println("Moderation ID: " + moderation.getId());
System.out.println("Model used: " + moderation.getModel());

// 모더레이션 결과 접근 (보통 하나만 존재하지만 리스트 형태임)
for (ModerationResult result : moderation.getResults()) {
    System.out.println("\nModeration Result:");
    System.out.println("Flagged: " + result.isFlagged());

    // 카테고리 접근
    Categories categories = result.getCategories();
    System.out.println("\nCategories:");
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

프로젝트의 Maven `pom.xml` 파일에 `spring-ai-openai` 의존성을 추가합니다:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-openai</artifactId>
</dependency>
```

또는 Gradle `build.gradle` 빌드 파일에 추가합니다:

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-openai'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하는 방법은 [의존성 관리](../../../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.
:::

그런 다음, `OpenAiModerationModel`을 생성합니다:

```java
OpenAiModerationOptions moderationOptions = OpenAiModerationOptions.builder()
    .apiKey(System.getenv("OPENAI_API_KEY"))
    .model("omni-moderation-latest")
    .build();

OpenAiModerationModel openAiModerationModel = OpenAiModerationModel.builder()
    .options(moderationOptions)
    .build();

ModerationPrompt moderationPrompt = new ModerationPrompt("Text to be moderated", moderationOptions);
ModerationResponse response = openAiModerationModel.call(moderationPrompt);
```

## HTTP 클라이언트 커스터마이징 {#_customizing_the_http_client}

Spring AI는 내부적으로 공식 `openai-java` SDK를 사용하며, `SpringAiOpenAiHttpClient.Builder`로 생성된 커스텀 OkHttp 클라이언트를 통해 HTTP 전송 계층을 구성합니다.
기본 `OkHttpClient`가 생성되기 전에 하나 이상의 `OpenAiHttpClientBuilderCustomizer` 빈(bean)을 등록하여 해당 빌더를 가로챌(intercept) 수 있습니다.
각 커스터마이저는 모든 OpenAI 모델(chat, embedding, image, audio, moderation)에서 사용하는 동일한 빌더를 전달받으므로 커스터마이징이 일관되게 적용됩니다.

```java
@FunctionalInterface
public interface OpenAiHttpClientBuilderCustomizer {
    void customize(SpringAiOpenAiHttpClient.Builder builder);
}
```

일반적인 활용 사례는 다음과 같습니다:

- OkHttp `Interceptor` 인스턴스 등록 (인증, 전파 헤더, 커스텀 로깅 등)
- 디스패처의 `ExecutorService` 교체 (예: 가상 스레드를 통해 비동기 I/O 라우팅)
- 빌더에서 노출하는 프록시, SSL, 호스트 이름 검증, 커넥션 풀 크기 구성

여러 개의 커스터마이저가 존재하는 경우 Spring AI의 자체 기본값 이후에 `@Order` / `Ordered` 순서대로 적용되므로, 사용자가 작성한 코드가 우선 적용됩니다.

`OpenAi*Model.Builder`를 통해 모델을 직접 수동 구성할 때도 동일한 훅(hook)을 사용할 수 있습니다:

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder().model("gpt-4o").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```

## 예제 코드 {#_example_code}

`OpenAiModerationModelIT` 테스트에서 라이브러리 사용 방법에 대한 일반적인 예제를 제공합니다.
더 자세한 사용 예제는 이 테스트를 참고하세요.