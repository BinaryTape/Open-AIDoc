# PostgresML 임베딩

Spring AI는 PostgresML 텍스트 임베딩 모델을 지원합니다.

임베딩은 텍스트를 수치로 표현한 것입니다.
단어와 문장을 숫자 배열인 벡터로 나타내는 데 사용됩니다.
임베딩은 거리 측정 방식을 사용하여 숫자 벡터 간의 유사도를 비교함으로써 유사한 텍스트 조각을 찾는 데 사용할 수 있으며, 대부분의 머신러닝 알고리즘이 텍스트를 직접 처리하지 못하므로 다른 머신러닝 모델의 입력 특성(feature)으로도 활용할 수 있습니다.

PostgresML 내에서 텍스트로부터 임베딩을 생성하기 위해 사전 학습된 다양한 LLM을 활용할 수 있습니다.
Hugging Face에서 최적의 솔루션을 찾기 위해 사용 가능한 모든 [모델](https://huggingface.co/models?library=sentence-transformers)을 둘러볼 수 있습니다.

## 저장소 및 BOM 추가 {#_add_repositories_and_bom}

Spring AI 아티팩트는 Maven Central 및 Spring Snapshot 저장소에 배포됩니다.
빌드 시스템에 이러한 저장소를 추가하려면 [아티팩트 저장소](../../get-started/project-setup.md#artifact-repositories) 섹션을 참조하세요.

Spring AI는 의존성 관리를 돕기 위해 전체 프로젝트에서 일관된 버전의 Spring AI를 사용할 수 있도록 BOM(bill of materials)을 제공합니다.
빌드 시스템에 Spring AI BOM을 추가하려면 [의존성 관리](../../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.

## 자동 구성 {#_auto_configuration}

Spring AI는 PostgresML 임베딩 모델에 대한 Spring Boot 자동 구성을 제공합니다.
이를 활성화하려면 프로젝트의 Maven `pom.xml` 파일에 다음 의존성을 추가하세요:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-postgresml-embedding</artifactId>
</dependency>
```

또는 Gradle `build.gradle` 빌드 파일에 추가합니다.

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-postgresml-embedding'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리](../../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.
:::

`PostgresMlEmbeddingModel`을 구성하려면 `spring.ai.postgresml.embedding.*` 속성을 사용합니다.

### 임베딩 속성 {#_embedding_properties}

::: info
임베딩 자동 구성의 활성화 및 비활성화는 이제 `spring.ai.model.embedding` 접두사를 가진 최상위 속성을 통해 구성됩니다.

활성화하려면: `spring.ai.model.embedding=postgresml` (기본적으로 활성화됨)

비활성화하려면: `spring.ai.model.embedding=none` (또는 `postgresml`과 일치하지 않는 임의의 값)

이러한 변경은 다중 모델 구성을 지원하기 위해 적용되었습니다.
:::

`spring.ai.postgresml.embedding` 접두사는 PostgresML 임베딩을 위한 `EmbeddingModel` 구현체를 구성하는 속성 접두사입니다.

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

spring.ai.model.embedding

</td>
<td>

PostgresML 임베딩 모델 활성화 여부.

</td>
<td>

postgresml

</td>
</tr>
<tr>
<td>

spring.ai.postgresml.embedding.create-extension

</td>
<td>

확장 기능을 활성화하기 위해 'CREATE EXTENSION IF NOT EXISTS pgml' SQL을 실행할지 여부

</td>
<td>

false

</td>
</tr>
<tr>
<td>

spring.ai.postgresml.embedding.transformer

</td>
<td>

임베딩에 사용할 Hugging Face 트랜스포머 모델.

</td>
<td>

distilbert-base-uncased

</td>
</tr>
<tr>
<td>

spring.ai.postgresml.embedding.kwargs

</td>
<td>

트랜스포머 관련 추가 옵션.

</td>
<td>

empty map

</td>
</tr>
<tr>
<td>

spring.ai.postgresml.embedding.vector-type

</td>
<td>

임베딩에 사용할 PostgresML 벡터 타입. 두 가지 옵션(`PG_ARRAY`, `PG_VECTOR`)을 지원합니다.

</td>
<td>

PG_ARRAY

</td>
</tr>
<tr>
<td>

spring.ai.postgresml.embedding.metadata-mode

</td>
<td>

문서 메타데이터 집계 모드

</td>
<td>

EMBED

</td>
</tr>
</tbody>
</table>

::: tip
`spring.ai.postgresml.embedding` 접두사가 붙은 모든 속성은 `EmbeddingRequest` 호출에 요청별 [런타임 옵션](#embedding-options)을 추가하여 런타임에 재정의할 수 있습니다.
:::

## 런타임 옵션 {#embedding-options}

사용할 모델 등과 같은 옵션으로 `PostgresMlEmbeddingModel`을 구성하려면 [PostgresMlEmbeddingOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-postgresml/src/main/java/org/springframework/ai/postgresml/PostgresMlEmbeddingOptions.java)를 사용합니다.

시작 시 `PostgresMlEmbeddingOptions`를 `PostgresMlEmbeddingModel` 생성자에 전달하여 모든 임베딩 요청에 사용될 기본 옵션을 구성할 수 있습니다.

런타임에는 `EmbeddingRequest` 내에 `PostgresMlEmbeddingOptions`를 사용하여 기본 옵션을 재정의할 수 있습니다.

예를 들어 특정 요청에 대해 기본 모델 이름을 재정의하려면 다음과 같이 작성합니다:

```java

EmbeddingResponse embeddingResponse = embeddingModel.call(
    new EmbeddingRequest(List.of("Hello World", "World is big and salvation is near"),
            PostgresMlEmbeddingOptions.builder()
                .transformer("intfloat/e5-small")
                .vectorType(VectorType.PG_ARRAY)
                .kwargs(Map.of("device", "gpu"))
                .build()));
```

## 컨트롤러 예제 {#_sample_controller}

이렇게 하면 클래스에 주입할 수 있는 `EmbeddingModel` 구현체가 생성됩니다.
다음은 `EmbeddingModel` 구현체를 사용하는 간단한 `@Controller` 클래스의 예제입니다.

```application.properties
spring.ai.postgresml.embedding.transformer=distilbert-base-uncased
spring.ai.postgresml.embedding.vector-type=PG_ARRAY
spring.ai.postgresml.embedding.metadata-mode=EMBED
spring.ai.postgresml.embedding.kwargs.device=cpu
```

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

Spring Boot 자동 구성을 사용하는 대신 `PostgresMlEmbeddingModel`을 직접 생성할 수도 있습니다.
이를 위해 프로젝트의 Maven `pom.xml` 파일에 `spring-ai-postgresml` 의존성을 추가합니다:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-postgresml</artifactId>
</dependency>
```

또는 Gradle `build.gradle` 빌드 파일에 추가합니다.

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-postgresml'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리](../../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.
:::

그런 다음 `PostgresMlEmbeddingModel` 인스턴스를 생성하고 이를 사용하여 두 입력 텍스트 간의 유사도를 계산합니다:

```java
var jdbcTemplate = new JdbcTemplate(dataSource); // 사용자의 postgresml 데이터 소스

PostgresMlEmbeddingModel embeddingModel = new PostgresMlEmbeddingModel(this.jdbcTemplate,
        PostgresMlEmbeddingOptions.builder()
            .transformer("distilbert-base-uncased") // 허깅페이스 트랜스포머 모델 이름.
            .vectorType(VectorType.PG_VECTOR) // PostgreSQL의 벡터 타입.
            .kwargs(Map.of("device", "cpu")) // 선택적 인수.
            .metadataMode(MetadataMode.EMBED) // 문서 메타데이터 모드.
            .build());

embeddingModel.afterPropertiesSet(); // jdbc 템플릿 및 데이터베이스 초기화.

EmbeddingResponse embeddingResponse = this.embeddingModel
	.embedForResponse(List.of("Hello World", "World is big and salvation is near"));
```

::: info
수동으로 생성할 경우, 속성을 설정한 후 클라이언트를 사용하기 전에 반드시 `afterPropertiesSet()`을 호출해야 합니다.
`PostgresMlEmbeddingModel`을 `@Bean`으로 등록하는 것이 더 편리하며 권장됩니다.
`@Bean`으로 등록하면 `afterPropertiesSet()`을 직접 호출할 필요가 없습니다:
:::

```java
@Bean
public EmbeddingModel embeddingModel(JdbcTemplate jdbcTemplate) {
    return new PostgresMlEmbeddingModel(jdbcTemplate,
        PostgresMlEmbeddingOptions.builder()
             ....
            .build());
}
```