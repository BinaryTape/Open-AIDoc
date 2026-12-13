# Cohere Embeddings

Bedrock Cohere Embedding 모델을 제공합니다.
비즈니스 성과를 향상시키는 핵심 애플리케이션 및 워크플로에 생성형 AI 기능을 통합할 수 있습니다.

AWS에서 호스팅되는 이 모델의 사용 방법에 대한 자세한 내용은 [AWS Bedrock Cohere Model 페이지](https://aws.amazon.com/bedrock/cohere-command-embed/) 및 [Amazon Bedrock 사용 설명서](https://docs.aws.amazon.com/bedrock/latest/userguide/what-is-bedrock.html)를 참조하세요.

## 사전 요구 사항 {#_prerequisites}

API 접근 설정에 대해서는 [Amazon Bedrock 관련 Spring AI 문서](../bedrock.md)를 참조하세요.

### 저장소 및 BOM 추가 {#_add_repositories_and_bom}

Spring AI 아티팩트는 Maven Central 및 Spring Snapshot 저장소에 배포됩니다.
빌드 시스템에 이러한 저장소를 추가하려면 [아티팩트 저장소](../../getting-started.md#artifact-repositories) 섹션을 참조하세요.

Spring AI는 종속성 관리를 돕기 위해 전체 프로젝트에서 일관된 Spring AI 버전을 사용하도록 보장하는 BOM(bill of materials)을 제공합니다. 빌드 시스템에 Spring AI BOM을 추가하려면 [의존성 관리](../../getting-started.md#dependency-management) 섹션을 참조하세요.

## 자동 구성(Auto-configuration) {#_auto_configuration}

::: info
Spring AI 자동 구성 및 스타터 모듈의 아티팩트 이름에 중요한 변경 사항이 있었습니다.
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

### Cohere 임베딩 지원 활성화 {#_enable_cohere_embedding_support}

기본적으로 Cohere 임베딩 모델은 비활성화되어 있습니다.
이를 활성화하려면 애플리케이션 설정에서 `spring.ai.model.embedding` 속성을 `bedrock-cohere`로 설정하세요:

```properties
spring.ai.model.embedding=bedrock-cohere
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
export AI_MODEL_EMBEDDING=bedrock-cohere
```

애플리케이션을 시작할 때 Java 시스템 프로퍼티를 사용하여 이 속성을 설정할 수도 있습니다:

```shell
java -Dspring.ai.model.embedding=bedrock-cohere -jar your-application.jar
```

### 임베딩 프로퍼티 {#_embedding_properties}

접두사 `spring.ai.bedrock.aws`는 AWS Bedrock 연결을 구성하기 위한 프로퍼티 접두사입니다.

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| spring.ai.bedrock.aws.region | 사용할 AWS 리전. | us-east-1 |
| spring.ai.bedrock.aws.access-key | AWS 액세스 키. | - |
| spring.ai.bedrock.aws.secret-key | AWS 시크릿 키. | - |
| spring.ai.bedrock.aws.profile.name | AWS 프로파일 이름. | - |
| spring.ai.bedrock.aws.profile.credentials-path | AWS 자격 증명(credentials) 파일 경로. | - |
| spring.ai.bedrock.aws.profile.configuration-path | AWS 설정(config) 파일 경로. | - |

::: info
임베딩 자동 구성의 활성화 및 비활성화는 이제 `spring.ai.model.embedding` 접두사를 사용하는 최상위 프로퍼티를 통해 구성됩니다.

활성화하려면: spring.ai.model.embedding=bedrock-cohere (기본적으로 활성화되어 있음)

비활성화하려면: spring.ai.model.embedding=none (또는 bedrock-cohere와 일치하지 않는 임의의 값)

이 변경 사항은 여러 모델을 구성할 수 있도록 하기 위해 도입되었습니다.
:::

접두사 `spring.ai.bedrock.cohere.embedding`(`BedrockCohereEmbeddingProperties`에 정의됨)은 Cohere용 임베딩 모델 구현을 구성하는 프로퍼티 접두사입니다.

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

Cohere 지원 활성화 또는 비활성화

</td>
<td>

bedrock-cohere

</td>
</tr>
<tr>
<td>

spring.ai.bedrock.cohere.embedding.enabled (제거되었으며 더 이상 유효하지 않음)

</td>
<td>

Cohere 지원 활성화 또는 비활성화

</td>
<td>

false

</td>
</tr>
<tr>
<td>

spring.ai.bedrock.cohere.embedding.model

</td>
<td>

사용할 모델 ID. 지원되는 모델은 [CohereEmbeddingModel](https://github.com/spring-projects/spring-ai/blob/056b95a00efa5b014a1f488329fbd07a46c02378/models/spring-ai-bedrock/src/main/java/org/springframework/ai/bedrock/cohere/api/CohereEmbeddingBedrockApi.java#L150)을 참조하세요.

</td>
<td>

cohere.embed-multilingual-v3

</td>
</tr>
<tr>
<td>

spring.ai.bedrock.cohere.embedding.input-type

</td>
<td>

각 타입을 서로 구분하기 위해 앞에 특수 토큰을 추가합니다. 검색 및 검색 증강(search and retrieval)을 위해 타입을 혼합하는 경우를 제외하고는 서로 다른 타입을 섞어서 사용해서는 안 됩니다. 이 경우 말뭉치(corpus)는 search_document 타입으로 임베딩하고 쿼리는 search_query 타입으로 임베딩해야 합니다.

</td>
<td>

SEARCH_DOCUMENT

</td>
</tr>
<tr>
<td>

spring.ai.bedrock.cohere.embedding.truncate

</td>
<td>

API가 최대 토큰 길이를 초과하는 입력을 처리하는 방법을 지정합니다. LEFT 또는 RIGHT를 지정하면 모델은 남은 입력이 모델의 최대 입력 토큰 길이와 정확히 일치할 때까지 입력을 버립니다.

</td>
<td>

NONE

</td>
</tr>
</tbody>
</table>

::: info
Amazon Bedrock을 통해 Cohere에 접근할 때는 자르기(truncate) 기능을 사용할 수 없습니다. 이는 Amazon Bedrock 자체의 문제입니다. Spring AI 클래스인 `BedrockCohereEmbeddingModel`은 모델에서 지원하는 최대 길이인 2048자 길이로 자릅니다.
:::

다른 모델 ID는 [CohereEmbeddingModel](https://github.com/spring-projects/spring-ai/blob/056b95a00efa5b014a1f488329fbd07a46c02378/models/spring-ai-bedrock/src/main/java/org/springframework/ai/bedrock/cohere/api/CohereEmbeddingBedrockApi.java#L150)을 확인하세요.
지원되는 값은 `cohere.embed-multilingual-v3` 및 `cohere.embed-english-v3`입니다.
모델 ID 값은 [베이스 모델 ID에 대한 AWS Bedrock 문서](https://docs.aws.amazon.com/bedrock/latest/userguide/model-ids-arns.html)에서도 확인할 수 있습니다.

::: tip
`spring.ai.bedrock.cohere.embedding`으로 시작하는 모든 프로퍼티는 `EmbeddingRequest` 호출에 요청별 [런타임 옵션](#embedding-options)을 추가하여 런타임에 재정의할 수 있습니다.
:::

## 런타임 옵션 {#embedding-options}

[BedrockCohereEmbeddingOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-bedrock/src/main/java/org/springframework/ai/bedrock/cohere/BedrockCohereEmbeddingOptions.java)는 `input-type` 또는 `truncate`와 같은 모델 설정을 제공합니다.

시작 시 기본 옵션은 `BedrockCohereEmbeddingModel(api, options)` 생성자 또는 `spring.ai.bedrock.cohere.embedding.*` 프로퍼티를 통해 구성할 수 있습니다.

런타임 시에는 `EmbeddingRequest` 호출에 요청별 새 옵션을 추가하여 기본 옵션을 재정의할 수 있습니다.
예를 들어 특정 요청에 대해 기본 입력 타입을 재정의하려면 다음과 같이 합니다:

```java
EmbeddingResponse embeddingResponse = embeddingModel.call(
    new EmbeddingRequest(List.of("Hello World", "World is big and salvation is near"),
        BedrockCohereEmbeddingOptions.builder()
        .inputType(InputType.SEARCH_DOCUMENT)
        .build()));
```

## 샘플 컨트롤러 {#_sample_controller}

새로운 Spring Boot 프로젝트를 [생성](https://start.spring.io/)하고 pom(또는 gradle) 의존성에 `spring-ai-starter-model-bedrock`을 추가합니다.

`src/main/resources` 디렉터리 아래에 `application.properties` 파일을 추가하여 Cohere 임베딩 모델을 활성화하고 구성합니다:

```
spring.ai.bedrock.aws.region=eu-central-1
spring.ai.bedrock.aws.access-key=${AWS_ACCESS_KEY_ID}
spring.ai.bedrock.aws.secret-key=${AWS_SECRET_ACCESS_KEY}

spring.ai.model.embedding=bedrock-cohere
spring.ai.bedrock.cohere.embedding.input-type=search-document
```

::: tip
`regions`, `access-key`, `secret-key`를 실제 AWS 자격 증명으로 교체하세요.
:::

이렇게 하면 클래스에 주입할 수 있는 `BedrockCohereEmbeddingModel` 구현체가 생성됩니다.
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

[BedrockCohereEmbeddingModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-bedrock/src/main/java/org/springframework/ai/bedrock/cohere/BedrockCohereEmbeddingModel.java)은 `EmbeddingModel`을 구현하며 [저수준 CohereEmbeddingBedrockApi 클라이언트](#low-level-api)를 사용하여 Bedrock Cohere 서비스에 연결합니다.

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

다음으로 [BedrockCohereEmbeddingModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-bedrock/src/main/java/org/springframework/ai/bedrock/cohere/BedrockCohereEmbeddingModel.java)을 생성하고 이를 텍스트 임베딩에 사용합니다:

```java
var cohereEmbeddingApi =new CohereEmbeddingBedrockApi(
		CohereEmbeddingModel.COHERE_EMBED_MULTILINGUAL_V1.id(),
		EnvironmentVariableCredentialsProvider.create(), Region.US_EAST_1.id(), new JsonMapper());

var embeddingModel = new BedrockCohereEmbeddingModel(this.cohereEmbeddingApi);

EmbeddingResponse embeddingResponse = this.embeddingModel
	.embedForResponse(List.of("Hello World", "World is big and salvation is near"));
```

## 저수준 CohereEmbeddingBedrockApi 클라이언트 {#low-level-api}

[CohereEmbeddingBedrockApi](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-bedrock/src/main/java/org/springframework/ai/bedrock/cohere/api/CohereEmbeddingBedrockApi.java)는 AWS Bedrock [Cohere Command 모델](https://docs.aws.amazon.com/bedrock/latest/userguide/model-parameters-cohere-command.html)을 기반으로 구축된 경량 Java 클라이언트를 제공합니다.

다음 클래스 다이어그램은 CohereEmbeddingBedrockApi 인터페이스와 빌딩 블록을 보여줍니다:

![bedrock cohere embedding low level api](/spring-ai/bedrock/bedrock-cohere-embedding-low-level-api.jpg)

CohereEmbeddingBedrockApi는 단일 및 배치 임베딩 연산을 위해 `cohere.embed-english-v3` 및 `cohere.embed-multilingual-v3` 모델을 지원합니다.

다음은 API를 프로그래밍 방식으로 사용하는 간단한 코드 스니펫입니다:

```java
CohereEmbeddingBedrockApi api = new CohereEmbeddingBedrockApi(
		CohereEmbeddingModel.COHERE_EMBED_MULTILINGUAL_V1.id(),
		EnvironmentVariableCredentialsProvider.create(),
		Region.US_EAST_1.id(), new JsonMapper());

CohereEmbeddingRequest request = new CohereEmbeddingRequest(
		List.of("I like to eat apples", "I like to eat oranges"),
		CohereEmbeddingRequest.InputType.search_document,
		CohereEmbeddingRequest.Truncate.NONE);

CohereEmbeddingResponse response = this.api.embedding(this.request);
```