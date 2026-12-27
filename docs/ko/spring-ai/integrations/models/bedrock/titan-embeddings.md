# Titan Embeddings

Bedrock Titan Embedding 모델을 제공합니다.
[Amazon Titan](https://aws.amazon.com/bedrock/titan/) 파운데이션 모델(FM)은 완전 관리형 API를 통해 고성능 이미지, 멀티모달 임베딩 및 텍스트 모델 등 폭넓은 선택지를 고객에게 제공합니다.
Amazon Titan 모델은 AWS에서 제작하고 대규모 데이터셋으로 사전 훈련하여, 다양한 유스케이스를 지원하도록 구축된 강력한 범용 모델인 동시에 책임감 있는 AI 사용을 지원합니다.
모델을 그대로 사용하거나 자체 데이터를 활용해 비공개로 커스터마이징할 수 있습니다.

::: info
Bedrock Titan Embedding은 텍스트 및 이미지 임베딩을 지원합니다.
:::

::: info
Bedrock Titan Embedding은 배치(batch) 임베딩을 지원하지 않습니다.
:::

AWS에서 호스팅하는 모델의 사용 방법에 대한 자세한 정보는 [AWS Bedrock Titan 모델 페이지](https://aws.amazon.com/bedrock/titan/) 및 [Amazon Bedrock 사용 설명서](https://docs.aws.amazon.com/bedrock/latest/userguide/what-is-bedrock.html)에서 확인할 수 있습니다.

## 사전 요구 사항 {#_prerequisites}

API 접근 설정에 대해서는 [Amazon Bedrock 관련 Spring AI 문서](./index.md)를 참조하세요.

### 저장소 및 BOM 추가 {#_add_repositories_and_bom}

Spring AI 아티팩트는 Maven Central 및 Spring Snapshot 저장소에 게시됩니다.
이러한 저장소를 빌드 시스템에 추가하려면 [아티팩트 저장소](../../../get-started/project-setup.md#artifact-repositories) 섹션을 참조하세요.

Spring AI는 의존성 관리를 돕기 위해 프로젝트 전체에서 일관된 버전의 Spring AI를 사용할 수 있도록 BOM(bill of materials)을 제공합니다.
빌드 시스템에 Spring AI BOM을 추가하려면 [의존성 관리](../../../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.

## 자동 구성(Auto-configuration) {#_auto_configuration}

프로젝트의 Maven `pom.xml` 파일에 `spring-ai-starter-model-bedrock` 의존성을 추가합니다.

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
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리](../../../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.
:::

### Titan Embedding 지원 활성화 {#_enable_titan_embedding_support}

Titan 임베딩 모델은 동일한 스타터에 포함된 Cohere 임베딩 모델과 함께 기본적으로 활성화되어 있습니다.
Titan 모델만 사용하려면 애플리케이션 설정에서 `spring.ai.model.embedding` 프로퍼티를 `bedrock-titan`으로 설정하세요.

```properties
spring.ai.model.embedding=bedrock-titan
```

또는 Spring Expression Language(SpEL)를 사용하여 환경 변수를 참조할 수도 있습니다.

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

애플리케이션을 시작할 때 Java 시스템 프로퍼티를 사용하여 이 프로퍼티를 설정할 수도 있습니다.

```shell
java -Dspring.ai.model.embedding=bedrock-titan -jar your-application.jar
```

### 임베딩 프로퍼티 {#_embedding_properties}

`spring.ai.bedrock.aws` 접두사는 AWS Bedrock 연결을 구성하기 위한 프로퍼티 접두사입니다.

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

활성화하려면: `spring.ai.model.embedding=bedrock-titan` (기본적으로 활성화되어 있음)

비활성화하려면: `spring.ai.model.embedding=none` (또는 `bedrock-titan`과 일치하지 않는 임의의 값)

이 변경 사항은 다중 모델 구성을 허용하기 위해 적용되었습니다.
:::

`spring.ai.bedrock.titan.embedding` 접두사(`BedrockTitanEmbeddingProperties`에 정의됨)는 Titan용 임베딩 모델 구현체를 구성하는 프로퍼티 접두사입니다.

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

사용할 모델 ID. 지원되는 모델은 `TitanEmbeddingBedrockApi.TitanEmbeddingModel` 열거형(enum)을 참조하세요.

</td>
<td>

amazon.titan-embed-image-v1

</td>
</tr>
<tr>
<td>

spring.ai.bedrock.titan.embedding.input-type

</td>
<td>

입력 전송 방식: `IMAGE`(base64로 인코딩된 이미지) 또는 `TEXT`. 텍스트를 임베딩하려면 `TEXT`로 설정하세요.

</td>
<td>

IMAGE

</td>
</tr>
</tbody>
</table>

지원되는 값은 `amazon.titan-embed-image-v1`, `amazon.titan-embed-text-v1`, `amazon.titan-embed-text-v2:0`입니다.
모델 ID 값은 [기본 모델 ID에 대한 AWS Bedrock 문서](https://docs.aws.amazon.com/bedrock/latest/userguide/model-ids-arns.html)에서도 확인할 수 있습니다.

## 런타임 옵션 {#embedding-options}

[BedrockTitanEmbeddingOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-bedrock/src/main/java/org/springframework/ai/bedrock/titan/BedrockTitanEmbeddingOptions.java)는 `input-type`과 같은 모델 구성을 제공합니다.
시작 시 기본 입력 유형은 `BedrockTitanEmbeddingModel#withInputType(…)` 메서드 또는 `spring.ai.bedrock.titan.embedding.input-type` 프로퍼티를 통해 설정됩니다.

런타임 시에는 `EmbeddingRequest` 호출에 요청별 새로운 옵션을 추가하여 기본 옵션을 재정의할 수 있습니다.
예를 들어, 특정 요청에 대해 기본 입력 유형을 재정의하려면 다음과 같이 합니다.

```java
EmbeddingResponse embeddingResponse = embeddingModel.call(
    new EmbeddingRequest(List.of("Hello World", "World is big and salvation is near"),
        BedrockTitanEmbeddingOptions.builder()
        .inputType(InputType.TEXT)
        .build()));
```

## 샘플 컨트롤러 {#_sample_controller}

새로운 Spring Boot 프로젝트를 [생성](https://start.spring.io/)하고 `spring-ai-starter-model-bedrock`을 pom(또는 gradle) 의존성에 추가합니다.

Titan Embedding 모델을 활성화하고 구성하기 위해 `src/main/resources` 디렉터리 아래에 `application.properties` 파일을 추가합니다.

```
spring.ai.bedrock.aws.region=eu-central-1
spring.ai.bedrock.aws.access-key=${AWS_ACCESS_KEY_ID}
spring.ai.bedrock.aws.secret-key=${AWS_SECRET_ACCESS_KEY}

spring.ai.model.embedding=bedrock-titan
spring.ai.bedrock.titan.embedding.model=amazon.titan-embed-text-v2:0
spring.ai.bedrock.titan.embedding.input-type=text
```

::: tip
`regions`, `access-key`, `secret-key`를 실제 AWS 자격 증명으로 바꾸세요.
:::

이렇게 하면 클래스에 주입할 수 있는 `EmbeddingController` 구현체가 생성됩니다.
다음은 텍스트 생성에 챗 모델을 사용하는 간단한 `@Controller` 클래스의 예시입니다.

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

프로젝트의 Maven `pom.xml` 파일에 `spring-ai-bedrock` 의존성을 추가합니다.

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
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리](../../../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.
:::

그런 다음 [BedrockTitanEmbeddingModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-bedrock/src/main/java/org/springframework/ai/bedrock/titan/BedrockTitanEmbeddingModel.java)을 생성하고 이를 텍스트 임베딩에 사용합니다.

```java
var titanEmbeddingApi = new TitanEmbeddingBedrockApi(
	TitanEmbeddingModel.TITAN_EMBED_TEXT_V2.id(), Region.US_EAST_1.id(), Duration.ofMinutes(1));

var embeddingModel = new BedrockTitanEmbeddingModel(titanEmbeddingApi, ObservationRegistry.NOOP);

EmbeddingResponse embeddingResponse = embeddingModel
	.embedForResponse(List.of("Hello World")); // 입력 텍스트당 하나의 Bedrock 호출 발생
```

## 저수준 TitanEmbeddingBedrockApi 클라이언트 {#low-level-api}

[TitanEmbeddingBedrockApi](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-bedrock/src/main/java/org/springframework/ai/bedrock/titan/api/TitanEmbeddingBedrockApi.java)는 AWS Bedrock [Titan 임베딩 모델](https://docs.aws.amazon.com/bedrock/latest/userguide/titan-multiemb-models.html)을 기반으로 구축된 경량 Java 클라이언트를 제공합니다.

다음 클래스 다이어그램은 `TitanEmbeddingBedrockApi` 인터페이스와 구성 요소를 보여줍니다.

![bedrock titan embedding low level api](/spring-ai/bedrock/bedrock-titan-embedding-low-level-api.jpg)

`TitanEmbeddingBedrockApi`는 `amazon.titan-embed-image-v1`, `amazon.titan-embed-text-v1`, `amazon.titan-embed-text-v2:0` 모델을 지원합니다.
각 요청은 하나의 임베딩을 계산합니다. Titan API에는 배치 임베딩 기능이 없으므로 `BedrockTitanEmbeddingModel`은 입력당 하나의 요청을 전송합니다.

다음은 프로그래밍 방식으로 API를 사용하는 간단한 코드 스니펫입니다.

```java
TitanEmbeddingBedrockApi titanEmbedApi = new TitanEmbeddingBedrockApi(
		TitanEmbeddingModel.TITAN_EMBED_TEXT_V2.id(), Region.US_EAST_1.id(), Duration.ofMinutes(1));

TitanEmbeddingRequest request = TitanEmbeddingRequest.builder()
	.inputText("I like to eat apples.")
	.build();

TitanEmbeddingResponse response = titanEmbedApi.embedding(request);
```

이미지를 임베딩하려면 이미지를 `base64` 형식으로 변환해야 합니다.

```java
TitanEmbeddingBedrockApi titanEmbedApi = new TitanEmbeddingBedrockApi(
		TitanEmbeddingModel.TITAN_EMBED_IMAGE_V1.id(), Region.US_EAST_1.id(), Duration.ofMinutes(1));

byte[] image = new DefaultResourceLoader()
	.getResource("classpath:/spring_framework.png")
	.getContentAsByteArray();

TitanEmbeddingRequest request = TitanEmbeddingRequest.builder()
	.inputImage(Base64.getEncoder().encodeToString(image))
	.build();

TitanEmbeddingResponse response = titanEmbedApi.embedding(request);
```