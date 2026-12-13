# PostgresML 임베딩 (Embeddings)

Spring AI는 PostgresML 텍스트 임베딩 모델을 지원합니다.

임베딩은 텍스트를 숫자로 표현한 것입니다.
임베딩은 단어와 문장을 숫자 배열인 벡터로 나타내는 데 사용됩니다.
거리 측정 방식을 사용하여 숫자 벡터 간의 유사도를 비교함으로써 유사한 텍스트 조각을 찾거나, 대부분의 머신러닝 알고리즘이 텍스트를 직접 다룰 수 없기 때문에 다른 머신러닝 모델의 입력 특성(feature)으로 임베딩을 활용할 수 있습니다.

PostgresML 내에서 사전 훈련된 다양한 LLM을 사용하여 텍스트로부터 임베딩을 생성할 수 있습니다.
Hugging Face에서 제공되는 모든 [모델](https://huggingface.co/models?library=sentence-transformers)을 탐색하여 최적의 솔루션을 찾아보세요.

## 저장소 및 BOM 추가 {#_add_repositories_and_bom}

Spring AI 아티팩트는 Maven Central 및 Spring Snapshot 저장소에 배포됩니다.
빌드 시스템에 이러한 저장소를 추가하려면 [아티팩트 저장소](../../getting-started.md#artifact-repositories) 섹션을 참조하세요.

의존성 관리를 돕기 위해 Spring AI는 전체 프로젝트에서 일관된 버전의 Spring AI가 사용되도록 보장하는 BOM(Bill of Materials)을 제공합니다. 빌드 시스템에 Spring AI BOM을 추가하려면 [의존성 관리](../../getting-started.md#dependency-management) 섹션을 참조하세요.

## 자동 구성 (Auto-configuration) {#_auto_configuration}

::: info
Spring AI 자동 구성 및 스타터 모듈의 아티팩트 이름에 중요한 변경 사항이 있었습니다.
자세한 내용은 [업그레이드 노트](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)를 참조하세요.
:::

Spring AI는 PostgresML 임베딩 모델을 위한 Spring Boot 자동 구성을 제공합니다.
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
빌드 파일에 Spring AI BOM을 추가하는 방법은 [의존성 관리](../../getting-started.md#dependency-management) 섹션을 참조하세요.
:::

`spring.ai.postgresml.embedding.*` 프로퍼티를 사용하여 `PostgresMlEmbeddingModel`을 구성합니다.

### 임베딩 프로퍼티 {#_embedding_properties}

::: info
임베딩 자동 구성의 활성화 및 비활성화는 이제 `spring.ai.model.embedding` 접두사를 가진 최상위 프로퍼티를 통해 구성됩니다.

활성화하려면: spring.ai.model.embedding=postgresml (기본적으로 활성화되어 있습니다)

비활성화하려면: spring.ai.model.embedding=none (또는 postgresml과 일치하지 않는 임의의 값)

이러한 변경은 다중 모델 구성을 지원하기 위해 적용되었습니다.
:::

접두사 `spring.ai.postgresml.embedding`은 PostgresML 임베딩용 `EmbeddingModel` 구현체를 구성하는 프로퍼티 접두사입니다.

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

spring.ai.postgresml.embedding.enabled (제거되었으며 더 이상 유효하지 않음)

</td>
<td>

PostgresML 임베딩 모델을 활성화합니다.

</td>
<td>

true

</td>
</tr>
<tr>
<td>

spring.ai.model.embedding

</td>
<td>

PostgresML 임베딩 모델을 활성화합니다.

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

익스텐션을 활성화하기 위해 'CREATE EXTENSION IF NOT EXISTS pgml' SQL을 실행합니다.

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

임베딩에 사용할 Hugging Face 트랜스포머 모델입니다.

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

추가 트랜스포머 전용 옵션입니다.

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

임베딩에 사용할 PostgresML 벡터 유형입니다. `PG_ARRAY` 및 `PG_VECTOR`의 두 가지 옵션이 지원됩니다.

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

문서 메타데이터 집계 모드입니다.

</td>
<td>

EMBED

</td>
</tr>
</tbody>
</table>

::: tip
`spring.ai.postgresml.embedding` 접두사가 붙은 모든 프로퍼티는 `EmbeddingRequest` 호출 시 요청별 [런타임 옵션](#embedding-options)을 추가하여 런타임에 재정의할 수 있습니다.
:::

## 런타임 옵션 {#embedding-options}

[PostgresMlEmbeddingOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/postgresml/PostgresMlEmbeddingOptions.java)를 사용하여 사용할 모델 등의 옵션으로 `PostgresMlEmbeddingModel`을 구성할 수 있습니다.

시작 시 `PostgresMlEmbeddingOptions`를 `PostgresMlEmbeddingModel` 생성자에 전달하여 모든 임베딩 요청에 사용될 기본 옵션을 구성할 수 있습니다.

런타임에는 `EmbeddingRequest` 내에 `PostgresMlEmbeddingOptions`를 사용하여 기본 옵션을 재정의할 수 있습니다.

예를 들어 특정 요청에 대해 기본 모델 이름을 재정의하려면 다음과 같이 합니다:

```java

EmbeddingResponse embeddingResponse = embeddingModel.call(
    new EmbeddingRequest(List.of("Hello World", "World is big and salvation is near"),
            PostgresMlEmbeddingOptions.builder()
                .transformer("intfloat/e5-small")
                .vectorType(VectorType.PG_ARRAY)
                .kwargs(Map.of("device", "gpu"))
                .build()));
```

## 샘플 컨트롤러 {#_sample_controller}

이렇게 하면 클래스에 주입할 수 있는 `EmbeddingModel` 구현체가 생성됩니다.
다음은 `EmbeddingModel` 구현체를 사용하는 간단한 `@Controller` 클래스의 예입니다.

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

Spring Boot 자동 구성을 사용하는 대신 `PostgresMlEmbeddingModel`을 직접 수동으로 생성할 수도 있습니다.
이를 위해 프로젝트의 Maven `pom.xml` 파일에 `spring-ai-postgresml` 의존성을 추가하세요:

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
빌드 파일에 Spring AI BOM을 추가하는 방법은 [의존성 관리](../../getting-started.md#dependency-management) 섹션을 참조하세요.
:::

다음으로, `PostgresMlEmbeddingModel` 인스턴스를 생성하고 이를 사용하여 두 입력 텍스트 간의 유사도를 계산합니다:

```java
var jdbcTemplate = new JdbcTemplate(dataSource); // postgresml 데이터 소스

PostgresMlEmbeddingModel embeddingModel = new PostgresMlEmbeddingModel(this.jdbcTemplate,
        PostgresMlEmbeddingOptions.builder()
            .transformer("distilbert-base-uncased") // huggingface transformer 모델 이름.
            .vectorType(VectorType.PG_VECTOR) // PostgreSQL의 벡터 타입.
            .kwargs(Map.of("device", "cpu")) // 선택적 인수.
            .metadataMode(MetadataMode.EMBED) // 문서 메타데이터 모드.
            .build());

embeddingModel.afterPropertiesSet(); // jdbc 템플릿 및 데이터베이스 초기화.

EmbeddingResponse embeddingResponse = this.embeddingModel
	.embedForResponse(List.of("Hello World", "World is big and salvation is near"));
```

::: info
수동으로 생성하는 경우, 프로퍼티를 설정한 후 클라이언트를 사용하기 전에 반드시 `afterPropertiesSet()`을 호출해야 합니다.
`PostgresMlEmbeddingModel`을 `@Bean`으로 등록하여 생성하면 더 편리하며 권장됩니다.
이 경우 `afterPropertiesSet()`을 수동으로 호출할 필요가 없습니다:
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