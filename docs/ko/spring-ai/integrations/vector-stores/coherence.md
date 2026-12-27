# Oracle Coherence

이 문서는 Oracle Coherence 24.09 이상 버전을 `VectorStore`로 사용하는 방법을 설명합니다.

`CoherenceVectorStore`는 다음 기능을 지원합니다.

- 지정되지 않았거나 고정된 차원의 벡터
- 유사도 검색(similarity search)을 위해 설정 가능한 거리 유형
- HNSW 또는 바이너리 양자화(binary quantization) 벡터 인덱스
- 정확(Exact) 및 근사(Approximate) 유사도 검색
- [메타데이터 필터](../../rag/vector-store/filters.md) 표현식

## 의존성 {#_dependency}

프로젝트에 Coherence 벡터 스토어 모듈을 추가합니다.

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-coherence-store</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-coherence-store'
}
```

:::

::: tip
빌드 파일에 Spring AI BOM을 추가하는 방법은 [의존성 관리](../../get-started/project-setup.md#dependency-management)를 참조하세요.
:::

Spring AI는 이 스토어에 대한 Spring Boot 스타터나 자동 구성(auto-configuration)을 제공하지 않습니다.
따라서 `CoherenceVectorStore` 빈을 직접 생성해야 합니다.

## 수동 구성 {#_manual_configuration}

스토어를 사용하려면 Coherence `Session`과 `EmbeddingModel`이 필요합니다.

```java
@Bean
public VectorStore vectorStore(Session session, EmbeddingModel embeddingModel) {
    return CoherenceVectorStore.builder(session, embeddingModel)
        .mapName("spring-ai-documents")
        .distanceType(CoherenceVectorStore.DistanceType.COSINE)
        .indexType(CoherenceVectorStore.IndexType.HNSW)
        .build();
}
```

| 빌더 메서드 | 설명 | 기본값 |
| --- | --- | --- |
| `mapName` | 문서를 저장할 Coherence 맵의 이름입니다. | `spring-ai-documents` |
| `distanceType` | 유사도 검색에 사용할 거리 유형: `COSINE`, `IP`(내적, inner product) 또는 `L2`(제곱 유클리디안 거리). | `COSINE` |
| `indexType` | 벡터 인덱스 유형: `NONE`(정확한 브루트 포스 검색), `BINARY`(바이너리 양자화) 또는 `HNSW`. | `NONE` |
| `forcedNormalization` | 벡터를 수집(ingest)할 때 정규화할지 여부입니다. 수집된 벡터가 정규화된 경우에만 `COSINE` 및 `IP` 거리 유형에서 유사도 임계값(threshold)을 사용할 수 있습니다. | `false` |

## 네이티브 클라이언트 접근 {#_accessing_the_native_client}

Coherence Vector Store 구현체는 `getNativeClient()` 메서드를 통해 기본 네이티브 Coherence 클라이언트(`Session`)에 접근할 수 있는 기능을 제공합니다.

```java
CoherenceVectorStore vectorStore = context.getBean(CoherenceVectorStore.class);
Optional<Session> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    Session session = nativeClient.get();
    // Coherence 전용 작업에 네이티브 클라이언트를 사용합니다.
}
```

네이티브 클라이언트를 사용하면 `VectorStore` 인터페이스를 통해 노출되지 않는 Coherence 고유의 기능 및 작업에 접근할 수 있습니다.