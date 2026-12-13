# 모더레이션 (Moderation)

## 소개 {#_introduction}

Spring AI는 텍스트에서 잠재적으로 유해하거나 민감한 콘텐츠를 감지할 수 있는 OpenAI의 모더레이션(Moderation) 모델을 지원합니다.
OpenAI의 모더레이션 모델에 대한 자세한 내용은 이 [가이드](https://platform.openai.com/docs/guides/moderation)를 참고하세요.

::: info
`2.0.0-M5` 버전부터 Spring AI는 내부적으로 모든 OpenAI 모델에 대해 공식 `openai-java` SDK를 사용합니다. 이러한 전환은 원활하게 이루어질 것으로 예상되며, 기존 OpenAI API 프로퍼티 및 빌더 사용자를 위한 호환성을 깨뜨리는 변경 사항(breaking changes)은 없습니다. 문제가 발견되면 [Spring AI GitHub Issues](https://github.com/spring-projects/spring-ai/issues)에 제보해 주세요.
:::

## 사전 요구 사항 {#_prerequisites}

1. OpenAI 계정을 생성하고 API 키를 발급받습니다. [OpenAI 회원가입 페이지](https://platform.openai.com/signup)에서 가입할 수 있으며, [API 키 페이지](https://platform.openai.com/account/api-keys)에서 API 키를 생성할 수 있습니다.
2. 프로젝트의 빌드 파일에 `spring-ai-openai` 의존성을 추가합니다. 자세한 내용은 [의존성 관리](../../getting-started.md#dependency-management) 섹션을 참고하세요.

## 자동 설정 {#_auto_configuration}

::: info
Spring AI 자동 설정 및 스타터 모듈의 아티팩트 이름에 중대한 변경 사항이 있습니다.
자세한 내용은 [업그레이드 노트](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)를 참고하세요.
:::

Spring AI는 OpenAI 모더레이션 모델에 대한 Spring Boot 자동 설정을 제공합니다.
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
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리](../../getting-started.md#dependency-management) 섹션을 참고하세요.
:::

## 모더레이션 프로퍼티 {#_moderation_properties}

### 연결 프로퍼티 {#_connection_properties}

`spring.ai.openai` 접두사는 OpenAI 연결에 사용되는 프로퍼티 접두사입니다.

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

선택 사항으로 API 요청에 사용할 조직을 지정할 수 있습니다.

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.openai.project-id

</td>
<td>

선택 사항으로 API 요청에 사용할 프로젝트를 지정할 수 있습니다.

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

OpenAI 클라이언트의 요청 타임아웃입니다.

</td>
<td>

60 sec.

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

empty

</td>
</tr>
<tr>
<td>

spring.ai.openai.connection-pool-metrics-enabled

</td>
<td>

하위 OkHttp 클라이언트의 커넥션 풀 메트릭 활성화 여부입니다.

</td>
<td>

false

</td>
</tr>
</tbody>
</table>

::: tip
여러 조직에 속해 있거나 레거시 사용자 API 키를 통해 프로젝트에 접근하는 사용자의 경우, 선택적으로 API 요청에 사용할 조직 및 프로젝트를 지정할 수 있습니다.
이러한 API 요청으로 발생한 사용량은 지정된 조직 및 프로젝트의 사용량으로 집계됩니다.
:::

### 구성 프로퍼티 {#_configuration_properties}

::: info
임베딩 자동 설정의 활성화 및 비활성화는 이제 `spring.ai.model.moderation` 접두사를 가진 최상위 프로퍼티를 통해 구성됩니다.

활성화하려면: `spring.ai.model.moderation=openai` (기본적으로 활성화됨)

비활성화하려면: `spring.ai.model.moderation=none` (또는 `openai`와 일치하지 않는 임의의 값)

이 변경 사항은 여러 모델을 구성할 수 있도록 지원하기 위해 도입되었습니다.
:::

`spring.ai.openai.moderation` 접두사는 OpenAI 모더레이션 모델을 구성하기 위한 프로퍼티 접두사로 사용됩니다.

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

spring.ai.model.moderation

</td>
<td>

모더레이션 모델 활성화 여부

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

선택 사항으로 API 요청에 사용할 조직을 지정할 수 있습니다.

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.openai.moderation.project-id

</td>
<td>

선택 사항으로 API 요청에 사용할 프로젝트를 지정할 수 있습니다.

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
공통 프로퍼티인 `spring.ai.openai.base-url`, `spring.ai.openai.api-key`, `spring.ai.openai.organization-id`, `spring.ai.openai.project-id`를 재정의할 수 있습니다.
`spring.ai.openai.moderation.base-url`, `spring.ai.openai.moderation.api-key`, `spring.ai.openai.moderation.organization-id`, `spring.ai.openai.moderation.project-id` 프로퍼티가 설정된 경우, 공통 프로퍼티보다 우선 적용됩니다.
이는 모델 및 모델 엔드포인트마다 서로 다른 OpenAI 계정을 사용하려는 경우에 유용합니다.
:::

::: tip
`spring.ai.openai.moderation` 접두사가 붙은 모든 프로퍼티는 런타임에 재정의할 수 있습니다.
:::

## 런타임 옵션 {#_runtime_options}

`OpenAiModerationOptions` 클래스는 모더레이션 요청 시 사용할 옵션을 제공합니다.
애플리케이션 시작 시에는 `spring.ai.openai.moderation`에 지정된 옵션이 사용되지만, 런타임에 이를 재정의할 수 있습니다.

예시:

```java
OpenAiModerationOptions moderationOptions = OpenAiModerationOptions.builder()
    .model("omni-moderation-latest")
    .build();

ModerationPrompt moderationPrompt = new ModerationPrompt("Text to be moderated", this.moderationOptions);
ModerationResponse response = openAiModerationModel.call(this.moderationPrompt);

// 모더레이션 결과 접근
Moderation moderation = moderationResponse.getResult().getOutput();

// 일반 정보 출력
System.out.println("Moderation ID: " + moderation.getId());
System.out.println("Model used: " + moderation.getModel());

// 모더레이션 결과 접근 (보통 하나만 존재하지만 리스트 형태로 반환됨)
for (ModerationResult result : moderation.getResults()) {
    System.out.println("\nModeration Result:");
    System.out.println("Flagged: " + result.isFlagged());

    // 카테고리 접근
    Categories categories = this.result.getCategories();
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
    CategoryScores scores = this.result.getCategoryScores();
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
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리](../../getting-started.md#dependency-management) 섹션을 참고하세요.
:::

다음으로 `OpenAiModerationModel`을 생성합니다:

```java
OpenAiModerationApi openAiModerationApi = new OpenAiModerationApi(System.getenv("OPENAI_API_KEY"));

OpenAiModerationModel openAiModerationModel = new OpenAiModerationModel(this.openAiModerationApi);

OpenAiModerationOptions moderationOptions = OpenAiModerationOptions.builder()
    .model("omni-moderation-latest")
    .build();

ModerationPrompt moderationPrompt = new ModerationPrompt("Text to be moderated", this.moderationOptions);
ModerationResponse response = this.openAiModerationModel.call(this.moderationPrompt);
```

## HTTP 클라이언트 커스터마이징 {#_customizing_the_http_client}

Spring AI는 내부적으로 공식 `openai-java` SDK를 사용하며, `SpringAiOpenAiHttpClient.Builder`로 빌드된 커스텀 OkHttp 클라이언트를 통해 HTTP 전송을 구성합니다.
하나 이상의 `OpenAiHttpClientBuilderCustomizer` 빈을 노출하여 기본 `OkHttpClient`가 생성되기 전에 해당 빌더를 가로챌 수 있습니다.
각 커스터마이저는 모든 OpenAI 모델(chat, embedding, image, audio, moderation)에서 사용하는 동일한 빌더를 수신하므로 커스터마이징이 일관되게 적용됩니다.

```java
@FunctionalInterface
public interface OpenAiHttpClientBuilderCustomizer {
    void customize(SpringAiOpenAiHttpClient.Builder builder);
}
```

일반적인 사용 사례는 다음과 같습니다:

- OkHttp `Interceptor` 인스턴스 등록 (인증, 전파 헤더, 커스텀 로깅)
- 디스패처 `ExecutorService` 교체 (예: 가상 스레드를 통해 비동기 I/O 라우팅)
- 빌더에서 제공하는 프록시, SSL, 호스트 이름 검증 또는 커넥션 풀 크기 설정

여러 커스터마이저가 존재하는 경우, Spring AI 자체 기본값 적용 후 `@Order` / `Ordered` 순서대로 적용되므로 사용자 코드가 우선권을 갖습니다.

`OpenAi*Model.Builder`를 통해 모델을 수동으로 연결할 때도 동일한 훅을 사용할 수 있습니다:

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder().model("gpt-4o").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```

## 예제 코드 {#_example_code}

`OpenAiModerationModelIT` 테스트는 라이브러리 사용 방법에 대한 전반적인 예제를 제공합니다. 더 자세한 사용 예제는 이 테스트를 참고하세요.