# Stability AI 이미지 생성

Spring AI는 Stability AI의 [텍스트-이미지 생성 모델(text to image generation model)](https://platform.stability.ai/docs/api-reference#tag/v1generation)을 지원합니다.

## 사전 요구사항 {#_prerequisites}

Stability AI의 AI 모델에 접근하려면 Stability AI에서 API 키를 생성해야 합니다. API 키를 발급받으려면 해당 서비스의 [시작하기 문서(Getting Started documentation)](https://platform.stability.ai/docs/getting-started/authentication)를 따르세요.

Spring AI 프로젝트에는 `spring.ai.stabilityai.api-key`라는 구성 프로퍼티가 정의되어 있으며, 이 프로퍼티를 Stability AI에서 발급받은 `API Key` 값으로 설정해야 합니다.

`application.properties` 파일에서 다음과 같이 이 구성 프로퍼티를 설정할 수 있습니다.

```properties
spring.ai.stabilityai.api-key=<your-stabilityai-api-key>
```

API 키와 같은 민감한 정보를 다룰 때 보안을 강화하려면 Spring Expression Language (SpEL)를 사용하여 커스텀 환경 변수를 참조할 수 있습니다.

```yaml
# application.yml
spring:
  ai:
    stabilityai:
      api-key: ${STABILITYAI_API_KEY}
```

```bash
# 환경 변수 또는 .env 파일
export STABILITYAI_API_KEY=<your-stabilityai-api-key>
```

애플리케이션 코드에서 프로그래밍 방식으로 이 구성을 설정할 수도 있습니다.

```java
// 보안 소스 또는 환경 변수에서 API 키 가져오기
String apiKey = System.getenv("STABILITYAI_API_KEY");
```

## 자동 구성 {#_auto_configuration}

::: info
Spring AI 자동 구성 및 스타터 모듈의 아티팩트 이름에 중요한 변경 사항이 있었습니다.
자세한 내용은 [업그레이드 노트](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)를 참조하세요.
:::

Spring AI는 Stability AI Image Generation Client를 위한 Spring Boot 자동 구성을 제공합니다.
이를 활성화하려면 프로젝트의 Maven `pom.xml` 파일에 다음 의존성을 추가하세요.

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-stability-ai</artifactId>
</dependency>
```

또는 Gradle `build.gradle` 빌드 파일에 추가합니다.

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-stability-ai'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하는 방법은 [의존성 관리(Dependency Management)](../../getting-started.md#dependency-management) 섹션을 참조하세요.
:::

### 이미지 생성 프로퍼티 {#_image_generation_properties}

`spring.ai.stabilityai` 접두사는 Stability AI에 연결할 수 있도록 하는 프로퍼티 접두사로 사용됩니다.

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| spring.ai.stabilityai.base-url | 연결할 URL | [api.stability.ai/v1](https://api.stability.ai/v1) |
| spring.ai.stabilityai.api-key | API 키 | - |

::: info
이미지 자동 구성의 활성화 및 비활성화는 이제 `spring.ai.model.image` 접두사가 붙은 최상위 프로퍼티를 통해 구성됩니다.

활성화: spring.ai.model.image=stabilityai (기본적으로 활성화되어 있음)

비활성화: spring.ai.model.image=none (또는 stabilityai와 일치하지 않는 모든 값)

이 변경 사항은 다중 모델 구성을 지원하기 위해 적용되었습니다.
:::

`spring.ai.stabilityai.image` 접두사는 Stability AI를 위한 `ImageModel` 구현을 구성할 수 있도록 하는 프로퍼티 접두사입니다.

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| spring.ai.stabilityai.image.enabled (제거되었으며 더 이상 유효하지 않음) | Stability AI 이미지 모델 활성화 여부. | true |
| spring.ai.model.image | Stability AI 이미지 모델 활성화. | stabilityai |
| spring.ai.stabilityai.image.base-url | 선택 사항으로, spring.ai.openai.base-url을 재정의하여 특정 URL을 제공 | `https://api.stability.ai/v1` |
| spring.ai.stabilityai.image.api-key | 선택 사항으로, spring.ai.openai.api-key를 재정의하여 특정 API 키를 제공 | - |
| spring.ai.stabilityai.image.n | 생성할 이미지의 개수. 1에서 10 사이여야 함. | 1 |
| spring.ai.stabilityai.image.model | Stability AI에서 사용할 엔진/모델. 모델은 URL 경로 매개변수로 전달됨. | `stable-diffusion-v1-6` |
| spring.ai.stabilityai.image.width | 생성할 이미지의 너비(픽셀 단위), 64로 나누어떨어지는 배수여야 함. 엔진별 크기 유효성 검사가 적용됨. | 512 |
| spring.ai.stabilityai.image.height | 생성할 이미지의 높이(픽셀 단위), 64로 나누어떨어지는 배수여야 함. 엔진별 크기 유효성 검사가 적용됨. | 512 |
| spring.ai.stabilityai.image.response-format | 생성된 이미지가 반환되는 형식. "application/json" 또는 "image/png"여야 함. | - |
| spring.ai.stabilityai.image.cfg_scale | 디퓨전(diffusion) 프로세스가 프롬프트 텍스트를 얼마나 엄격하게 준수할지 나타내는 수준. 범위: 0~35. | 7 |
| spring.ai.stabilityai.image.clip_guidance_preset | 이미지 모델이 특정 스타일을 따르도록 안내하는 스타일 프리셋 전달. 이 스타일 프리셋 목록은 변경될 수 있음. | `NONE` |
| spring.ai.stabilityai.image.sampler | 디퓨전 프로세스에 사용할 샘플러. 이 값을 생략하면 적절한 샘플러가 자동으로 선택됨. | - |
| spring.ai.stabilityai.image.seed | 랜덤 노이즈 시드 (이 옵션을 생략하거나 0을 사용하면 무작위 시드 사용). 유효 범위: 0~4294967295. | 0 |
| spring.ai.stabilityai.image.steps | 실행할 디퓨전 단계 수. 유효 범위: 10~50. | 30 |
| spring.ai.stabilityai.image.style_preset | 이미지 모델이 특정 스타일을 따르도록 안내하는 스타일 프리셋 전달. 이 스타일 프리셋 목록은 변경될 수 있음. | - |

## 런타임 옵션 {#image-options}

[StabilityAiImageOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-stabilityai/src/main/java/org/springframework/ai/stabilityai/api/StabilityAiImageOptions.java)는 사용할 모델, 스타일, 크기 등과 같은 모델 구성을 제공합니다.

시작 시 기본 옵션은 `StabilityAiImageModel(StabilityAiApi stabilityAiApi, StabilityAiImageOptions options)` 생성자를 통해 구성할 수 있습니다. 또는 앞서 설명한 `spring.ai.stabilityai.image.*` 프로퍼티를 사용할 수도 있습니다.

런타임에는 `ImagePrompt` 호출에 요청별 새로운 옵션을 추가하여 기본 옵션을 재정의할 수 있습니다.
예를 들어 화질이나 생성할 이미지 개수와 같은 Stability AI 전용 옵션을 재정의하려면 다음 코드 예제를 사용하세요.

```java
ImageResponse response = stabilityaiImageModel.call(
        new ImagePrompt("A light cream colored mini golden doodle",
        StabilityAiImageOptions.builder()
                .stylePreset("cinematic")
                .n(4)
                .height(1024)
                .width(1024).build())

);
```

::: tip
모델 전용 [StabilityAiImageOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-stabilityai/src/main/java/org/springframework/ai/stabilityai/api/StabilityAiImageOptions.java) 외에도, [ImageOptionsBuilder#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImageOptionsBuilder.java)로 생성된 범용 [ImageOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImageOptions.java) 인스턴스를 사용할 수 있습니다.
:::