# 배치 처리 및 스키마 초기화

## 배치 전략 {#_batching_strategy}

벡터 스토어(vector store)를 사용할 때는 대량의 문서를 임베딩해야 하는 경우가 자주 발생합니다.
모든 문서를 한 번에 임베딩하도록 단일 호출을 수행하는 것이 간단해 보일 수 있지만, 이러한 방식은 문제를 일으킬 수 있습니다.
임베딩 모델은 텍스트를 토큰 단위로 처리하며, 흔히 컨텍스트 윈도우 크기(context window size)라고 불리는 최대 토큰 한도를 가집니다.
이 한도로 인해 단일 임베딩 요청에서 처리할 수 있는 텍스트 양이 제한됩니다.
한 번의 호출에서 너무 많은 토큰을 임베딩하려고 시도하면 오류가 발생하거나 임베딩이 잘릴 수 있습니다.

이러한 토큰 한도 문제를 해결하기 위해 Spring AI는 배치 전략(batching strategy)을 구현하고 있습니다.
이 방식은 대규모 문서 집합을 임베딩 모델의 최대 컨텍스트 윈도우 내에 들어맞는 작은 배치로 분할합니다.
배치 처리는 토큰 한도 문제를 해결할 뿐만 아니라 성능을 향상시키고 API 호출 한도(rate limit)를 더 효율적으로 활용할 수 있게 해줍니다.

Spring AI는 토큰 수를 기반으로 문서를 하위 배치로 나누어 처리할 수 있도록 `BatchingStrategy` 인터페이스를 통해 이 기능을 제공합니다.

핵심 `BatchingStrategy` 인터페이스는 다음과 같이 정의되어 있습니다.

```java
public interface BatchingStrategy {
    List<List<Document>> batch(List<Document> documents);
}
```

이 인터페이스는 문서 목록을 받아 문서 배치의 목록을 반환하는 단일 메서드 `batch`를 정의합니다.

### 기본 구현체 {#_default_implementation}

Spring AI는 `TokenCountBatchingStrategy`라는 기본 구현체를 제공합니다.
이 전략은 문서의 토큰 수를 기준으로 배치를 구성하여 각 배치가 계산된 최대 입력 토큰 수를 초과하지 않도록 보장합니다.

`TokenCountBatchingStrategy`의 주요 특징:

1. [OpenAI의 최대 입력 토큰 수](https://developers.openai.com/api/docs/guides/embeddings#embedding-models)(8191)를 기본 상한선으로 사용합니다.
2. 잠재적인 오버헤드에 대한 버퍼를 제공하기 위해 예비 비율(기본값 10%)을 포함합니다.
3. 실제 최대 입력 토큰 수를 다음과 같이 계산합니다: `actualMaxInputTokenCount = originalMaxInputTokenCount * (1 - RESERVE_PERCENTAGE)`

이 전략은 각 문서의 토큰 수를 추정하고, 최대 입력 토큰 수를 초과하지 않도록 문서를 배치로 그룹화하며, 단일 문서가 이 한도를 초과하면 예외를 던집니다.

또한 특정 요구사항에 맞게 `TokenCountBatchingStrategy`를 커스터마이징할 수도 있습니다.
Spring Boot `@Configuration` 클래스에서 커스텀 파라미터를 사용하여 새 인스턴스를 생성하면 됩니다.

다음은 커스텀 `TokenCountBatchingStrategy` 빈(Bean)을 생성하는 예시입니다.

```java
@Configuration
public class EmbeddingConfig {
    @Bean
    public BatchingStrategy customTokenCountBatchingStrategy() {
        return new TokenCountBatchingStrategy(
            EncodingType.CL100K_BASE,  // 인코딩 타입 지정
            8000,                      // 최대 입력 토큰 수 설정
            0.1                        // 예비 비율(reserve percentage) 설정
        );
    }
}
```

이 구성의 세부 사항은 다음과 같습니다.

1. `EncodingType.CL100K_BASE`: 토큰화에 사용되는 인코딩 타입을 지정합니다.
   이 인코딩 타입은 `JTokkitTokenCountEstimator`가 토큰 수를 정확하게 추정하는 데 사용됩니다.
2. `8000`: 최대 입력 토큰 수를 설정합니다.
   이 값은 사용하는 임베딩 모델의 최대 컨텍스트 윈도우 크기보다 작거나 같아야 합니다.
3. `0.1`: 예비 비율을 설정합니다.
   최대 입력 토큰 수에서 예비로 남겨둘 토큰의 비율입니다.
   이는 처리 과정에서 발생할 수 있는 잠재적인 토큰 수 증가에 대비한 버퍼 역할을 합니다.

기본적으로 이 생성자는 콘텐츠 포맷팅을 위해 `Document.DEFAULT_CONTENT_FORMATTER`를 사용하고 메타데이터 처리를 위해 `MetadataMode.NONE`을 사용합니다.
이러한 파라미터를 커스터마이징해야 하는 경우 추가 파라미터가 포함된 전체 생성자를 사용할 수 있습니다.

빈이 정의되면 벡터 스토어 자동 구성(auto-configuration)은 기본 전략 대신 이 빈을 사용합니다.
벡터 스토어는 문서를 추가할 때 문서를 임베딩하기 위해 자체 `BatchingStrategy`를 `EmbeddingModel`에 전달합니다.

`TokenCountBatchingStrategy`는 효율적인 배치를 위해 토큰 수를 계산하고자 내부적으로 `TokenCountEstimator`(구체적으로는 `JTokkitTokenCountEstimator`)를 사용합니다.
이를 통해 지정된 인코딩 타입을 기반으로 정확한 토큰 추정이 가능합니다.

또한 `TokenCountBatchingStrategy`는 `TokenCountEstimator` 인터페이스의 자체 구현체를 전달할 수 있도록 유연성을 제공합니다.
이 기능을 사용하면 특정 요구사항에 맞춘 커스텀 토큰 계산 전략을 사용할 수 있습니다.
예를 들면 다음과 같습니다.

```java
TokenCountEstimator customEstimator = new YourCustomTokenCountEstimator();
TokenCountBatchingStrategy strategy = new TokenCountBatchingStrategy(
		this.customEstimator,
    8000,  // maxInputTokenCount
    0.1,   // reservePercentage
    Document.DEFAULT_CONTENT_FORMATTER,
    MetadataMode.NONE
);
```

### 자동 자르기(Auto-Truncation)와 함께 사용하기 {#_working_with_auto_truncation}

Google Vertex AI 텍스트 임베딩과 같은 일부 임베딩 모델은 `auto_truncate` 기능을 지원합니다.
이 기능이 활성화되면 모델은 최대 크기를 초과하는 텍스트 입력을 자동으로 자르고(truncate) 처리를 계속하며, 비활성화된 경우에는 너무 큰 입력에 대해 명시적인 오류를 발생시킵니다.

배치 전략과 함께 자동 자르기를 사용할 때는 배치 전략의 입력 토큰 수를 모델의 실제 최댓값보다 훨씬 높게 구성해야 합니다.
이렇게 하면 배치 전략이 대용량 문서에 대해 예외를 발생시키지 않고 임베딩 모델이 내부적으로 자르기를 처리할 수 있습니다.

#### 자동 자르기 설정 {#_configuration_for_auto_truncation}

자동 자르기를 활성화할 때는 배치 전략의 최대 입력 토큰 수를 모델의 실제 한도보다 훨씬 높게 설정하십시오.
이렇게 하면 배치 전략이 대용량 문서에 대해 예외를 발생시키지 않고 임베딩 모델이 내부적으로 자르기를 처리할 수 있습니다.

다음은 자동 자르기와 커스텀 `BatchingStrategy`를 함께 사용하는 Vertex AI 설정 예시이며, 이를 PgVectorStore에서 사용하는 방법입니다.

```java
@Configuration
public class AutoTruncationEmbeddingConfig {

    @Bean
    public VertexAiTextEmbeddingModel vertexAiEmbeddingModel(
            VertexAiEmbeddingConnectionDetails connectionDetails) {

        VertexAiTextEmbeddingOptions options = VertexAiTextEmbeddingOptions.builder()
                .model(VertexAiTextEmbeddingOptions.DEFAULT_MODEL_NAME)
                .autoTruncate(true)  // 자동 자르기 활성화
                .build();

        return new VertexAiTextEmbeddingModel(connectionDetails, options);
    }

    @Bean
    public BatchingStrategy batchingStrategy() {
        // 임베딩 모델에서 자동 자르기가 활성화된 경우에만 높은 토큰 한도를 사용하세요.
        // 모델이 실제로 지원하는 것보다 훨씬 높은 토큰 수를 설정합니다.
        // (예: Vertex AI가 최대 20,000개만 지원할 때 132,900으로 설정)
        return new TokenCountBatchingStrategy(
                EncodingType.CL100K_BASE,
                132900,  // 인위적으로 높게 설정한 한도
                0.1      // 10% 예비
        );
    }

    @Bean
    public VectorStore vectorStore(JdbcTemplate jdbcTemplate, EmbeddingModel embeddingModel, BatchingStrategy batchingStrategy) {
        return PgVectorStore.builder(jdbcTemplate, embeddingModel)
            .batchingStrategy(batchingStrategy)  // 커스텀 전략 사용
            // 기타 프로퍼티는 여기에 생략됨
            .build();
    }
}
```

이 구성의 세부 사항은 다음과 같습니다.

1. 임베딩 모델에 자동 자르기가 활성화되어 있어 크기를 초과한 입력을 문제없이 유연하게 처리할 수 있습니다.
2. 배치 전략은 실제 모델 한도(20,000)보다 훨씬 큰 인위적으로 높은 토큰 한도(132,900)를 사용합니다.
3. 벡터 스토어는 구성된 임베딩 모델과 커스텀 `BatchingStrategy` 빈을 사용합니다.

#### 작동 원리 {#_why_this_works}

이 접근 방식이 작동하는 이유는 다음과 같습니다.

1. `TokenCountBatchingStrategy`는 개별 문서가 구성된 최댓값을 초과하는지 확인하고, 초과할 경우 `IllegalArgumentException`을 던집니다.
2. 배치 전략에 매우 높은 한도를 설정함으로써 이 유효성 검사가 실패하지 않도록 보장합니다.
3. 모델의 한도를 초과하는 문서나 배치는 임베딩 모델의 자동 자르기 기능에 의해 자동으로 잘려 처리됩니다.

#### 모범 사례 {#_best_practices}

자동 자르기를 사용할 때 권장 사항:

- 배치 전략에서 조기에 예외가 발생하는 것을 방지하기 위해, 배치 전략의 최대 입력 토큰 수를 모델의 실제 한도보다 최소 5~10배 크게 설정하십시오.
- 임베딩 모델에서 발생하는 자르기 경고를 확인하기 위해 로그를 모니터링하십시오(참고: 모든 모델이 자르기 이벤트를 로깅하는 것은 아닙니다).
- 의도치 않게 잘려 나가는 현상이 임베딩 품질에 미칠 영향을 고려하십시오.
- 잘려 나간 임베딩이 여전히 요구사항을 충족하는지 샘플 문서를 통해 테스트하십시오.
- 이는 표준적인 방식이 아니므로 향후 유지보수 담당자를 위해 이 구성을 문서화해 두십시오.

::: danger
자동 자르기를 사용하면 오류 발생을 방지할 수 있지만 불완전한 임베딩이 생성될 수 있습니다.
긴 문서의 끝부분에 있는 중요한 정보가 유실될 수 있습니다.
애플리케이션에서 모든 콘텐츠를 빠짐없이 임베딩해야 하는 경우, 임베딩하기 전에 문서를 더 작은 청크로 분할하십시오.
:::

#### Spring Boot 자동 구성 {#_spring_boot_auto_configuration}

Spring Boot 자동 구성을 사용하는 경우, Spring AI와 함께 제공되는 기본 빈을 오버라이드하려면 커스텀 `BatchingStrategy` 빈을 제공해야 합니다.

```java
@Bean
public BatchingStrategy customBatchingStrategy() {
    // 이 빈은 기본 BatchingStrategy를 재정의합니다.
    return new TokenCountBatchingStrategy(
            EncodingType.CL100K_BASE,
            132900,  // 모델의 실제 한도보다 훨씬 높게 설정
            0.1
    );
}
```

애플리케이션 컨텍스트에 이 빈이 존재하면 자동 구성된 벡터 스토어의 기본 배치 전략이 대체됩니다.

### 커스텀 구현 {#_custom_implementation}

`TokenCountBatchingStrategy`는 견고한 기본 구현을 제공하지만, 특정 요구사항에 맞게 배치 전략을 커스터마이징할 수 있습니다.
이는 Spring Boot의 자동 구성을 통해 수행할 수 있습니다.

배치 전략을 커스터마이징하려면 Spring Boot 애플리케이션에서 `BatchingStrategy` 빈을 정의하십시오.

```java
@Configuration
public class EmbeddingConfig {
    @Bean
    public BatchingStrategy customBatchingStrategy() {
        return new CustomBatchingStrategy();
    }
}
```

그러면 자동 구성된 벡터 스토어에서 이 커스텀 `BatchingStrategy`를 사용합니다.
벡터 스토어를 직접 빌드하는 경우 빌더의 `batchingStrategy(…)` 메서드를 사용하여 전략을 전달하십시오.

::: info
Spring AI가 지원하는 벡터 스토어는 기본적으로 `TokenCountBatchingStrategy`를 사용하도록 구성되어 있습니다.
:::

## 스키마 초기화 {#_schema_initialization}

일부 벡터 스토어는 사용하기 전에 백엔드 스키마를 초기화해야 합니다.
기본적으로 스키마가 자동으로 초기화되지는 않습니다.
해당 생성자 인수에 `boolean` 값을 전달하거나, Spring Boot를 사용하는 경우 `application.properties` 또는 `application.yml`에서 적절한 `initialize-schema` 프로퍼티를 `true`로 설정하여 명시적으로 활성화해야 합니다.
구체적인 프로퍼티 이름은 사용 중인 벡터 스토어의 문서를 확인하십시오.