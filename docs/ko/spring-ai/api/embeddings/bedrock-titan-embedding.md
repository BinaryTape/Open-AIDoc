# Titan 임베딩

Bedrock Titan 임베딩 모델을 제공합니다.
[Amazon Titan](https://aws.amazon.com/bedrock/titan/) 파운데이션 모델(FM)은 완전 관리형 API를 통해 다양한 고성능 이미지, 멀티모달 임베딩 및 텍스트 모델 선택지를 고객에게 제공합니다.
Amazon Titan 모델은 AWS에서 제작하고 대규모 데이터셋으로 사전 학습하여, 책임감 있는 AI 사용을 지원하면서도 다양한 사용 사례를 뒷받침하도록 구축된 강력한 범용 모델입니다.
있는 그대로 사용하거나 자체 데이터를 활용해 비공개로 맞춤 구성(커스터마이징)할 수 있습니다.

::: info
Bedrock Titan 임베딩은 텍스트 및 이미지 임베딩을 지원합니다.
:::

::: info
Bedrock Titan 임베딩은 배치(batch) 임베딩을 지원하지 않습니다.
:::

AWS 호스팅 모델 사용법에 대한 자세한 정보는 [AWS Bedrock Titan 모델 페이지](https://aws.amazon.com/bedrock/titan/) 및 [Amazon Bedrock 사용 설명서](https://docs.aws.amazon.com/bedrock/latest/userguide/what-is-bedrock.html)에서 확인할 수 있습니다.

## 사전 요구사항 {#_prerequisites}

API 액세스 설정은 [Amazon Bedrock에 대한 Spring AI 문서](../bedrock.md)를 참조하세요.

### 리포지토리 및 BOM 추가 {#_add_repositories_and_bom}

Spring AI 아티팩트는 Maven Central 및 Spring Snapshot 리포지토리에 배포됩니다.
빌드 시스템에 이러한 리포지토리를 추가하려면 [아티팩트 리포지토리](../../getting-started.md#artifact-repositories) 섹션을 참조하세요.

의존성 관리를 지원하기 위해 Spring AI는 전체 프로젝트에서 일관된 버전의 Spring AI가 사용되도록 BOM(bill of materials)을 제공합니다. 빌드 시스템에 Spring AI BOM을 추가하려면 [의존성 관리](../../getting-started.md#dependency-management) 섹션을 참조하세요.

## 자동 구성 {#_auto_configuration}

::: info
Spring AI 자동 구성 및 스타터 모듈의 아티팩트 이름에 상당한 변경 사항이 있었습니다.
자세한 내용은 [업그레이드 노트](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)를 참조하세요.
:::

프로젝트의 Maven `pom.xml` 파일에 `spring-ai-starter-model-bedrock` 의존성을 추가합니다:

```xml
<dependency>
  <groupId>org.springframework.ai</groupId>
  <artifactId>spring-ai-starter-model-bedrock</artifactId>
</dependency>
```

또는 Gradle `build.gradle` 빌드 파일에 추가합니다.

```gradle
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-bedrock'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리](../../getting-started.md#dependency-management) 섹션을 참조하세요.
:::

### Titan 임베딩 지원 활성화 {#_enable_titan_embedding_support}

기본적으로 Titan 임베딩 모델은 비활성화되어 있습니다.
이를 활성화하려면 애플리케이션 구성에서 `spring.ai.model.embedding` 프로퍼티를 `bedrock-titan`으로 설정하세요:

```properties
spring.ai.model.embedding=bedrock-titan
```

또는 Spring Expression Language(SpEL)를 사용하여 환경 변수를 참조할 수도 있습니다:

```yaml
# application.yml에서
spring:
  ai:
    model:
      embedding: ${AI_MODEL_EMBEDDING}
```

```bash
# 환경 변수 또는 .env 파일에서
export AI_MODEL_EMBEDDING=bedrock-titan
```

애플리케이션을 시작할 때 Java 시스템 프로퍼티를 사용하여 이 프로퍼티를 설정할 수도 있습니다:

```shell
java -Dspring.ai.model.embedding=bedrock-titan -jar your-application.jar
```

### 임베딩 프로퍼티 {#_embedding_properties}

접두사 `spring.ai.bedrock.aws`는 AWS Bedrock 연결을 구성하기 위한 프로퍼티 접두사입니다.

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| spring.ai.bedrock.aws.region | 사용할 AWS 리전. | us-east-1 |
| spring.ai.bedrock.aws.access-key | AWS 액세스 키. | - |
| spring.ai.bedrock.aws.secret-key | AWS 시크릿 키. | - |
| spring.ai.bedrock.aws.profile.name | AWS 프로필 이름. | - |
| spring.ai.bedrock.aws.profile.credentials-path | AWS 자격 증명 파일 경로. | - |
| spring.ai.bedrock.aws.profile.configuration-path | AWS 설정 파일 경로. | - |

::: info
임베딩 자동 구성의 활성화 및 비활성화는 이제 `spring.ai.model.embedding` 접두사를 사용하는 최상위 프로퍼티를 통해 구성됩니다.

활성화하려면: spring.ai.model.embedding=bedrock-titan (기본적으로 활성화됨)

비활성화하려면: spring.ai.model.embedding=none (또는 bedrock-titan과 일치하지 않는 임의의 값)

이 변경 사항은 여러 모델의 구성을 허용하기 위해 도입되었습니다.
:::

접두사 `spring.ai.bedrock.titan.embedding`(`BedrockTitanEmbeddingProperties`에 정의됨)은 Titan용 임베딩 모델 구현을 구성하는 프로퍼티 접두사입니다.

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

spring.ai.bedrock.titan.embedding.enabled (제거되었으며 더 이상 유효하지 않음)

</td>
<td>

Titan 임베딩 지원 활성화 또는 비활성화

</td>
<td>

false

</td>
</tr>
<tr>
<td>

spring.ai.model.embedding

</td>
<td>

Titan 임베딩 지원 활성화 또는 비활성화

</td>
<td>

bedrock-titan

</td>
</tr>
<tr>
<td>

spring.ai.bedrock.titan.embedding.model

</td>
<td>

사용할 모델 ID. 지원되는 모델은 `TitanEmbeddingModel`을 참조하세요.

</td>
<td>

amazon.titan-embed-image-v1

</td>
</tr>
</tbody>
</table>

지원되는 값은 `amazon.titan-embed-image-v1`, `amazon.titan-embed-text-v1`, `amazon.titan-embed-text-v2:0`입니다.
모델 ID 값은 [기본 모델 ID에 대한 AWS Bedrock 설명서](https://docs.aws.amazon.com/bedrock/latest/userguide/model-ids-arns.html)에서도 확인할 수 있습니다.

## 런타임 옵션 {#embedding-options}

[BedrockTitanEmbeddingOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-bedrock/src/main/java/org/springframework/ai/bedrock/titan/BedrockTitanEmbeddingOptions.java)는 `input-type`과 같은 모델 구성을 제공합니다.
시작 시 기본 옵션은 `BedrockTitanEmbeddingOptions.builder().inputType(type).build()` 메서드나 `spring.ai.bedrock.titan.embedding.input-type` 프로퍼티를 통해 구성할 수 있습니다.

런타임에는 `EmbeddingRequest` 호출에 요청별 새 옵션을 추가하여 기본 옵션을 재정의할 수 있습니다.
예를 들어 특정 요청에 대해 기본 온도를 재정의하는 방법은 다음과 같습니다:

```java
EmbeddingResponse embeddingResponse = embeddingModel.call(
    new EmbeddingRequest(List.of("Hello World", "World is big and salvation is near"),
        BedrockTitanEmbeddingOptions.builder()
        .inputType(InputType.TEXT)
        .build()));
```

## 샘플 컨트롤러 {#_sample_controller}

새 Spring Boot 프로젝트를 [생성](https://start.spring.io/)하고 `spring-ai-starter-model-bedrock`을 pom(또는 gradle) 의존성에 추가합니다.

Titan 임베딩 모델을 활성화하고 구성하기 위해 `src/main/resources` 디렉터리 아래에 `application.properties` 파일을 추가합니다:

```
spring.ai.bedrock.aws.region=eu-central-1
spring.ai.bedrock.aws.access-key=${AWS_ACCESS_KEY_ID}
spring.ai.bedrock.aws.secret-key=${AWS_SECRET_ACCESS_KEY}

spring.ai.model.embedding=bedrock-titan
```

::: tip
`regions`, `access-key`, `secret-key`를 실제 AWS 자격 증명으로 대체하세요.
:::

이렇게 하면 클래스에 주입할 수 있는 `EmbeddingController` 구현체가 생성됩니다.
다음은 텍스트 생성을 위해 챗 모델을 사용하는 간단한 `@Controller` 클래스의 예시입니다.

```java
@RestController
public class EmbeddingController {

    private final EmbeddingModel embeddingModel;

    @Autowired
    public EmbeddingController(EmbeddingModel embeddingModel) {
        this.embeddingModel = embeddingModel;
    }

    @GetMapping("/ai/embedding")
    public Map embed(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        EmbeddingResponse embeddingResponse = this.embeddingModel.embedForResponse(List.of(message));
        return Map.of("embedding", embeddingResponse);
    }
}
```

## 수동 구성 {#_manual_configuration}

[BedrockTitanEmbeddingModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-bedrock/src/main/java/org/springframework/ai/bedrock/titan/BedrockTitanEmbeddingModel.java)은 `EmbeddingModel`을 구현하며, Bedrock Titan 서비스에 연결하기 위해 [저수준 TitanEmbeddingBedrockApi 클라이언트](#low-level-api)를 사용합니다.

프로젝트의 Maven `pom.xml` 파일에 `spring-ai-bedrock` 의존성을 추가합니다:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-bedrock</artifactId>
</dependency>
```

또는 Gradle `build.gradle` 빌드 파일에 추가합니다.

```gradle
dependencies {
    implementation 'org.springframework.ai:spring-ai-bedrock'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리](../../getting-started.md#dependency-management) 섹션을 참조하세요.
:::

다음으로 [BedrockTitanEmbeddingModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-bedrock/src/main/java/org/springframework/ai/bedrock/titan/BedrockTitanEmbeddingModel.java)을 생성하고 텍스트 임베딩에 사용합니다:

```java
var titanEmbeddingApi = new TitanEmbeddingBedrockApi(
	TitanEmbeddingModel.TITAN_EMBED_IMAGE_V1.id(), Region.US_EAST_1.id());

var embeddingModel = new BedrockTitanEmbeddingModel(this.titanEmbeddingApi);

EmbeddingResponse embeddingResponse = this.embeddingModel
	.embedForResponse(List.of("Hello World")); // 참고: titan은 배치 임베딩을 지원하지 않습니다.
```

## 저수준 TitanEmbeddingBedrockApi 클라이언트 {#low-level-api}

[TitanEmbeddingBedrockApi](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-bedrock/src/main/java/org/springframework/ai/bedrock/titan/api/TitanEmbeddingBedrockApi.java)는 AWS Bedrock [Titan 임베딩 모델](https://docs.aws.amazon.com/bedrock/latest/userguide/titan-multiemb-models.html)을 기반으로 구축된 경량 Java 클라이언트를 제공합니다.

다음 클래스 다이어그램은 TitanEmbeddingBedrockApi 인터페이스와 빌딩 블록을 보여줍니다:

![bedrock titan embedding low level api](/spring-ai/bedrock/bedrock-titan-embedding-low-level-api.jpg)

TitanEmbeddingBedrockApi는 단일 및 배치 임베딩 연산을 위해 `amazon.titan-embed-image-v1` 및 `amazon.titan-embed-image-v1` 모델을 지원합니다.

다음은 프로그래밍 방식으로 API를 사용하는 간단한 코드 스니펫입니다:

```java
TitanEmbeddingBedrockApi titanEmbedApi = new TitanEmbeddingBedrockApi(
		TitanEmbeddingModel.TITAN_EMBED_TEXT_V1.id(), Region.US_EAST_1.id());

TitanEmbeddingRequest request = TitanEmbeddingRequest.builder()
	.withInputText("I like to eat apples.")
	.build();

TitanEmbeddingResponse response = this.titanEmbedApi.embedding(this.request);
```

이미지를 임베딩하려면 `base64` 형식으로 변환해야 합니다:

```java
TitanEmbeddingBedrockApi titanEmbedApi = new TitanEmbeddingBedrockApi(
		TitanEmbeddingModel.TITAN_EMBED_IMAGE_V1.id(), Region.US_EAST_1.id());

byte[] image = new DefaultResourceLoader()
	.getResource("classpath:/spring_framework.png")
	.getContentAsByteArray();

TitanEmbeddingRequest request = TitanEmbeddingRequest.builder()
	.withInputImage(Base64.getEncoder().encodeToString(this.image))
	.build();

TitanEmbeddingResponse response = this.titanEmbedApi.embedding(this.request);
```