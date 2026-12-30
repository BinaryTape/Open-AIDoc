# OpenAI 이미지 생성

Spring AI는 GPT Image 모델과 같은 OpenAI의 이미지 생성 모델을 지원합니다.

::: info
Spring AI는 모든 OpenAI 모델에 대해 공식 `openai-java` SDK를 사용합니다.
Spring AI OpenAI 클라이언트를 사용하던 이전 버전에서 업그레이드하는 경우, [OpenAI Java SDK 전환](../../../upgrading/spring-ai-2-0.md#_openai_java_sdk_transition)을 참고하세요.
문제가 발생하면 [Spring AI GitHub Issues](https://github.com/spring-projects/spring-ai/issues)에 제보해 주세요.
:::

## 사전 준비 작업 {#_prerequisites}

ChatGPT 모델에 접근하려면 OpenAI에서 API 키를 생성해야 합니다.

[OpenAI 회원가입 페이지](https://platform.openai.com/signup)에서 계정을 생성하고 [API Keys 페이지](https://platform.openai.com/account/api-keys)에서 토큰을 생성하세요.

Spring AI 프로젝트에는 openai.com에서 발급받은 `API Key` 값으로 설정해야 하는 `spring.ai.openai.api-key`라는 설정 프로퍼티가 정의되어 있습니다.

이 설정 프로퍼티는 `application.properties` 파일에서 설정할 수 있습니다:

```properties
spring.ai.openai.api-key=<your-openai-api-key>
```

API 키와 같은 민감한 정보를 다룰 때 보안을 강화하려면 Spring Expression Language (SpEL)를 사용하여 커스텀 환경 변수를 참조할 수 있습니다:

```yaml
# application.yml에서
spring:
  ai:
    openai:
      api-key: ${OPENAI_API_KEY}
```

```bash
# 환경 변수 또는 .env 파일에서
export OPENAI_API_KEY=<your-openai-api-key>
```

애플리케이션 코드에서 프로그래밍 방식으로 이 구성을 설정할 수도 있습니다:

```java
// 안전한 소스 또는 환경 변수에서 API 키 가져오기
String apiKey = System.getenv("OPENAI_API_KEY");
```

## 자동 구성 (Auto-configuration) {#_auto_configuration}

Spring AI는 OpenAI 이미지 생성 클라이언트에 대한 Spring Boot 자동 구성을 제공합니다.
이를 활성화하려면 프로젝트의 Maven `pom.xml` 파일에 다음 의존성을 추가하세요:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

또는 Gradle `build.gradle` 빌드 파일에 추가합니다.

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-openai'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리](../../../get-started/project-setup.md#dependency-management) 섹션을 참고하세요.
:::

### 이미지 생성 프로퍼티 {#_image_generation_properties}

#### 연결 프로퍼티 {#_connection_properties}

접두사 `spring.ai.openai`는 OpenAI에 연결할 수 있도록 하는 프로퍼티 접두사로 사용됩니다.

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

연결할 대상 URL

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

API 요청에 사용할 조직을 선택적으로 지정할 수 있습니다.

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
여러 조직에 속해 있는 사용자(또는 레거시 사용자 API 키를 통해 프로젝트에 접근하는 사용자)는 선택적으로 API 요청에 사용할 조직 및 프로젝트를 지정할 수 있습니다.
해당 API 요청으로 발생한 사용량은 지정된 조직 및 프로젝트의 사용량으로 집계됩니다.
:::

#### 재시도 프로퍼티 {#_retry_properties}

OpenAI 모듈은 `spring.ai.retry` 프로퍼티를 사용하지 않습니다.
OpenAI Java SDK 자체에서 실패한 요청을 재시도합니다. 모든 OpenAI 모델에 적용하려면 `spring.ai.openai.max-retries`(기본값 `3`)를 설정하고, 이 모델에만 적용하려면 `spring.ai.openai.image.max-retries`를 설정하세요.
Spring AI 재시도를 사용하는 제공업체에 대해서는 [재시도](../../../resilience/retry.md)를 참고하세요.

#### 설정 프로퍼티 {#_configuration_properties}

::: info
이미지 자동 구성의 활성화 및 비활성화는 이제 최상위 프로퍼티인 `spring.ai.model.image` 접두사를 통해 구성됩니다.

활성화하려면: spring.ai.model.image=openai (기본적으로 활성화되어 있습니다)

비활성화하려면: spring.ai.model.image=none (또는 openai와 일치하지 않는 모든 값)

이러한 변경은 다중 모델 구성을 지원하기 위해 이루어졌습니다.
:::

접두사 `spring.ai.openai.image`는 OpenAI용 `ImageModel` 구현체를 구성하는 데 사용되는 프로퍼티 접두사입니다.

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

spring.ai.model.image

</td>
<td>

OpenAI 이미지 모델을 활성화합니다.

</td>
<td>

openai

</td>
</tr>
<tr>
<td>

spring.ai.openai.image.base-url

</td>
<td>

(선택 사항) 채팅 전용 URL을 제공하기 위해 spring.ai.openai.base-url을 재정의합니다.

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.openai.image.api-key

</td>
<td>

(선택 사항) 채팅 전용 API 키를 제공하기 위해 spring.ai.openai.api-key를 재정의합니다.

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.openai.image.organization-id

</td>
<td>

선택적으로 API 요청에 사용할 조직을 지정할 수 있습니다.

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.openai.image.n

</td>
<td>

생성할 이미지 수입니다. 1에서 10 사이여야 합니다.

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.openai.image.model

</td>
<td>

이미지 생성에 사용할 모델입니다.

</td>
<td>

`gpt-image-2.6-flare`

</td>
</tr>
<tr>
<td>

spring.ai.openai.image.quality

</td>
<td>

생성될 이미지의 품질입니다. GPT Image 모델의 경우 `auto`(API 기본값), `low`, `medium`, `high` 중 하나입니다.

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.openai.image.response_format

</td>
<td>

지원 중단된 DALL-E 모델의 레거시 파라미터입니다: `url` 또는 `b64_json`. GPT Image 모델은 이를 지원하지 않으며 항상 base64로 인코딩된 이미지를 반환합니다.

</td>
<td>

-

</td>
</tr>
<tr>
<td>

`spring.ai.openai.image.size`

</td>
<td>

생성되는 이미지의 크기입니다(예: `1024x1024`, `1536x1024`, `1024x1536` 또는 `auto`). 지원되는 크기는 모델에 따라 다릅니다.

</td>
<td>

-

</td>
</tr>
<tr>
<td>

`spring.ai.openai.image.width`

</td>
<td>

생성되는 이미지의 너비입니다. `height`와 함께 `size`를 설정합니다.

</td>
<td>

-

</td>
</tr>
<tr>
<td>

`spring.ai.openai.image.height`

</td>
<td>

생성되는 이미지의 높이입니다. `width`와 함께 `size`를 설정합니다.

</td>
<td>

-

</td>
</tr>
<tr>
<td>

`spring.ai.openai.image.style`

</td>
<td>

지원 중단된 DALL-E 모델의 레거시 파라미터입니다: `vivid` 또는 `natural`. GPT Image 모델은 이를 지원하지 않으므로 프롬프트에 스타일을 기술해야 합니다.

</td>
<td>

-

</td>
</tr>
<tr>
<td>

`spring.ai.openai.image.user`

</td>
<td>

최종 사용자를 나타내는 고유 식별자로, OpenAI가 오남용을 모니터링하고 감지하는 데 도움이 될 수 있습니다.

</td>
<td>

-

</td>
</tr>
</tbody>
</table>

::: info
공통 프로퍼티인 `spring.ai.openai.base-url`, `spring.ai.openai.api-key`, `spring.ai.openai.organization-id`를 재정의할 수 있습니다.
`spring.ai.openai.image.base-url`, `spring.ai.openai.image.api-key`, `spring.ai.openai.image.organization-id` 프로퍼티가 설정된 경우 공통 프로퍼티보다 우선 적용됩니다.
이는 모델 및 모델 엔드포인트마다 서로 다른 OpenAI 계정을 사용하려는 경우에 유용합니다.
:::

::: tip
`spring.ai.openai.image` 접두사가 붙은 모든 프로퍼티는 런타임에 재정의할 수 있습니다.
:::

## 런타임 옵션 {#image-options}

[OpenAiImageOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiImageOptions.java)는 사용할 모델, 품질, 크기 등과 같은 모델 설정을 제공합니다.

시작 시 기본 옵션은 `OpenAiImageModel.builder().options(…)`에 `OpenAiImageOptions`를 전달하여 구성할 수 있습니다.
또는 앞서 설명한 `spring.ai.openai.image.*` 프로퍼티를 사용할 수 있습니다.

런타임에는 `ImagePrompt` 호출에 요청별 새 옵션을 추가하여 기본 옵션을 재정의할 수 있습니다.
예를 들어 화질이나 생성할 이미지 수와 같은 OpenAI 관련 옵션을 재정의하려면 다음 코드 예제를 사용하세요:

```java
ImageResponse response = openaiImageModel.call(
        new ImagePrompt("A light cream colored mini golden doodle",
        OpenAiImageOptions.builder()
                .quality("high")
                .n(4)
                .height(1024)
                .width(1024).build())

);
```

::: tip
모델 전용 [OpenAiImageOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiImageOptions.java) 외에도 [ImageOptionsBuilder#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImageOptionsBuilder.java)로 생성된 범용 [ImageOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImageOptions.java) 인스턴스를 사용할 수 있습니다.
:::

## HTTP 클라이언트 커스터마이징 {#_customizing_the_http_client}

Spring AI는 내부적으로 공식 `openai-java` SDK를 사용하며, `SpringAiOpenAiHttpClient.Builder`로 빌드된 커스텀 OkHttp 클라이언트로 HTTP 전송을 구성합니다.
하나 이상의 `OpenAiHttpClientBuilderCustomizer` 빈을 노출하여 기본 `OkHttpClient`가 생성되기 전에 해당 빌더를 가로챌 수 있습니다.
각 커스터마이저는 모든 OpenAI 모델(chat, embedding, image, audio, moderation)에서 공유하는 동일한 빌더를 전달받으므로 커스터마이징이 일괄 적용됩니다.

```java
@FunctionalInterface
public interface OpenAiHttpClientBuilderCustomizer {
    void customize(SpringAiOpenAiHttpClient.Builder builder);
}
```

일반적인 사용 사례는 다음과 같습니다:

- OkHttp `Interceptor` 인스턴스 등록(인증, 전파 헤더, 커스텀 로깅);
- 디스패처 `ExecutorService` 교체(예: 가상 스레드(virtual thread)를 통한 비동기 I/O 라우팅);
- 프록시, SSL, 호스트 이름 검증 설정 또는 빌더가 노출하는 커넥션 풀 크기 구성.

여러 커스터마이저가 존재하는 경우, Spring AI 자체의 기본값 적용 이후 `@Order` / `Ordered` 순서에 따라 적용되므로 사용자 코드가 우선권을 갖습니다.

`OpenAi*Model.Builder`를 통해 모델을 수동으로 연결할 때도 동일한 훅을 사용할 수 있습니다:

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder().model("gpt-4o").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```