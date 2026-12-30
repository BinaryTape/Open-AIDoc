# 시맨틱 캐싱 (Semantic Caching)

시맨틱 캐싱은 Redis 벡터 검색 기능을 활용하여 정확한 문자열 일치가 아닌 사용자 쿼리의 **시맨틱 유사도(semantic similarity, 의미론적 유사도)**를 기반으로 AI 채팅 응답을 캐시하고 검색하는 강력한 최적화 기술입니다.
이를 통해 사용자가 유사한 질문을 다르게 표현하더라도 지능적으로 응답을 재사용할 수 있습니다.

## 시맨틱 캐싱을 사용하는 이유 {#_why_semantic_caching}

기존 캐싱은 정확한 키 일치에 의존하므로, 사용자가 다른 표현을 사용하여 의미상 동일한 질문을 할 때 제대로 동작하지 못합니다.

- "프랑스의 수도는 어디인가요?"
- "프랑스 수도 알려줘"
- "어느 도시가 프랑스의 수도인가요?"

세 가지 쿼리 모두 답은 동일하지만, 기존 캐싱 방식은 이를 서로 다른 요청으로 처리하여 불필요한 LLM API 호출을 발생시킵니다.
시맨틱 캐싱은 벡터 임베딩을 사용하여 쿼리의 **의미**를 비교함으로써 이 문제를 해결합니다.

***장점:***

- ***API 비용 절감***: 고비용의 LLM API에 대한 중복 호출 방지
- ***지연 시간 단축***: 모델 추론을 기다리는 대신 캐시된 응답을 즉시 반환
- ***확장성 개선***: API 비용을 비례적으로 증가시키지 않고도 더 많은 양의 쿼리 처리 가능
- ***일관된 응답 제공***: 의미상 유사한 질문에 대해 동일한 답변 반환

## 자동 구성 (Auto-configuration) {#_auto_configuration}

Spring AI는 Redis 시맨틱 캐시를 위한 Spring Boot 자동 구성을 제공합니다.
별도의 스타터(starter)는 제공되지 않습니다.
프로젝트의 Maven `pom.xml` 파일에 자동 구성, 시맨틱 캐시 모듈, `spring-ai-transformers`(자동 구성 시 클래스패스에 필요함) 및 Spring Boot의 Redis 스타터를 추가하세요.

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-vector-store-redis-semantic-cache</artifactId>
</dependency>
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-redis-semantic-cache</artifactId>
</dependency>
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-transformers</artifactId>
</dependency>
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-data-redis</artifactId>
</dependency>
```

또는 Gradle `build.gradle` 빌드 파일에 추가하세요.

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-autoconfigure-vector-store-redis-semantic-cache'
    implementation 'org.springframework.ai:spring-ai-redis-semantic-cache'
    implementation 'org.springframework.ai:spring-ai-transformers'
    implementation 'org.springframework.boot:spring-boot-starter-data-redis'
}
```

자동 구성은 Spring Boot가 `spring.data.redis.*` 프로퍼티로부터 생성하는 `JedisConnectionFactory`를 통해 Redis에 연결됩니다.
Spring Boot는 기본적으로 Lettuce를 사용하므로 `spring.data.redis.client-type=jedis`로 설정해야 합니다. Jedis는 `spring-ai-redis-semantic-cache`에 포함되어 있습니다.

::: tip
자동 구성은 시맨틱 캐싱에 최적화된 기본 임베딩 모델(`redis/langcache-embed-v1`)을 제공합니다.
자체 `EmbeddingModel` 빈을 정의하여 이를 재정의할 수 있습니다.
:::

## 구성 프로퍼티 {#semantic-cache-properties}

`spring.ai.vectorstore.redis.semantic-cache.*`로 시작하는 프로퍼티로 시맨틱 캐시를 구성합니다.

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| `spring.ai.vectorstore.redis.semantic-cache.enabled` | 시맨틱 캐시 활성화 또는 비활성화 | `true` |
| `spring.ai.vectorstore.redis.semantic-cache.similarity-threshold` | 캐시 히트(cache hit)를 위한 유사도 임계값 (0.0-1.0). 값이 높을수록 더 엄격한 시맨틱 일치가 요구됩니다. | `0.95` |
| `spring.ai.vectorstore.redis.semantic-cache.index-name` | 캐시 엔트리를 위한 Redis 검색 인덱스 이름 | `semantic-cache-index` |
| `spring.ai.vectorstore.redis.semantic-cache.prefix` | Redis에 캐시된 엔트리의 키 접두사(prefix) | `semantic-cache:` |
| `spring.ai.vectorstore.redis.semantic-cache.ttl` | 자동 구성된 `SemanticCacheAdvisor`에 의해 캐시되는 응답의 TTL(Time-to-live), 예: `1h`. 설정하지 않으면 캐시된 응답이 만료되지 않습니다. | - |

Redis 호스트, 포트 및 인증 정보는 Spring Boot의 `spring.data.redis.*` 프로퍼티를 사용합니다.

`application.yml` 구성 예시:

```yaml
spring:
  data:
    redis:
      host: localhost
      port: 6379
      client-type: jedis
  ai:
    vectorstore:
      redis:
        semantic-cache:
          enabled: true
          similarity-threshold: 0.85
          index-name: my-app-cache
          prefix: "my-app:semantic-cache:"
```

## SemanticCacheAdvisor 사용하기 {#_using_the_semanticcacheadvisor}

`SemanticCacheAdvisor`는 Spring AI의 `ChatClient` 어드바이저 패턴과 원활하게 통합됩니다.
응답을 자동으로 캐시하고 유사한 쿼리에 대해 캐시된 결과를 반환합니다.
어드바이저에는 캐시된 응답을 공유할 수 있는 요청을 결정하는 `SemanticCacheScopeResolver`가 필요합니다. 자세한 내용은 [캐시 스코프](#semantic-cache-scope)를 참조하세요.

```java
@Autowired
private SemanticCache semanticCache;

@Autowired
private ChatModel chatModel;

public void example() {
    // 모든 사용자 간에 캐시된 응답을 공유하는 캐시 어드바이저 생성
    SemanticCacheAdvisor cacheAdvisor = SemanticCacheAdvisor.builder()
        .cache(semanticCache)
        .scopeResolver(request -> "shared")
        .build();

    // 첫 번째 쿼리 - LLM을 호출하고 응답을 캐시함
    ChatResponse response1 = ChatClient.builder(chatModel)
        .build()
        .prompt("What is the capital of France?")
        .advisors(cacheAdvisor)
        .call()
        .chatResponse();

    // 유사한 쿼리 - 캐시된 응답 반환 (LLM 호출 없음)
    ChatResponse response2 = ChatClient.builder(chatModel)
        .build()
        .prompt("Tell me the capital city of France")
        .advisors(cacheAdvisor)
        .call()
        .chatResponse();

    // response1과 response2는 동일한 캐시된 답변을 포함함
}
```

어드바이저는 자동으로 다음과 같은 작업을 수행합니다.

1. LLM을 호출하기 전에 캐시에서 시맨틱하게 유사한 쿼리가 있는지 확인합니다.
2. 유사도 임계값을 초과하는 일치 항목이 발견되면 캐시된 응답을 반환합니다.
3. 성공적인 LLM 호출 후 새로운 응답을 캐시합니다.
4. 동기 및 스트리밍 채팅 작업을 모두 지원합니다.

::: info
자동 구성은 애플리케이션에 `SemanticCacheScopeResolver` 빈이 정의되어 있을 때만 `SemanticCacheAdvisor` 빈을 등록합니다.
:::

## 캐시 스코프 (Cache Scope) {#semantic-cache-scope}

시맨틱 캐시는 한 요청에 대해 생성된 응답을 의미상 유사한 다른 모든 요청에 반환합니다.
다중 사용자 애플리케이션에서는 다른 사용자가 다른 사용자에게 한 유사한 질문을 함으로써 해당 사용자의 데이터에 접근할 수 있는 위험이 있습니다.

이를 방지하기 위해 `SemanticCacheAdvisor`에는 `SemanticCacheScopeResolver`가 필요합니다.
리졸버는 `ChatClientRequest`에 접근할 수 있으며, 테넌트 또는 사용자 식별자와 같은 요청의 스코프를 반환합니다.
캐시된 응답은 동일한 스코프로 확인(resolve)되는 요청 간에만 공유됩니다.
리졸버가 `null` 또는 빈 문자열을 반환하면 해당 요청은 캐시를 우회합니다(캐시에서 아무것도 읽거나 쓰지 않음).

한 가지 방법은 스코프를 어드바이저 파라미터로 전달하여 요청 컨텍스트에 포함시키는 것입니다.

```java
@Bean
public SemanticCacheScopeResolver semanticCacheScopeResolver() {
    return request -> (String) request.context().get("tenantId");
}

// 각 요청마다
ChatResponse response = chatClient.prompt()
    .user("What is my account balance?")
    .advisors(a -> a.param("tenantId", tenantId))
    .call()
    .chatResponse();
```

::: warning
스코프는 최종 사용자가 직접 선택할 수 있는 값이 아니라, 인증된 주체(authenticated principal)와 같은 신뢰할 수 있는 소스에서 가져와야 합니다.
스트리밍 요청의 경우 리졸버가 요청을 발행한 스레드와 다른 스레드에서 호출될 수 있으므로, Spring Security의 `SecurityContextHolder`와 같은 스레드 바인딩 상태보다 요청 컨텍스트를 사용하는 것이 좋습니다.
:::

모든 사용자가 동일한 캐시 응답을 공유하도록 의도된 경우에만 상수를 반환하세요.

## 직접 캐시 사용하기 {#_direct_cache_usage}

세부적인 제어를 위해 `SemanticCache`와 직접 상호작용할 수도 있습니다.

```java
@Autowired
private SemanticCache semanticCache;

// 쿼리와 함께 응답 저장
semanticCache.set("What is the capital of France?", chatResponse);

// 자동 만료를 위한 TTL(유효 기간)과 함께 저장
semanticCache.set("What's the weather today?", weatherResponse, Duration.ofHours(1));

// 시맨틱하게 유사한 응답 조회
Optional<ChatResponse> cached = semanticCache.get("Tell me France's capital");

if (cached.isPresent()) {
    // 캐시된 응답 사용
    String answer = cached.get().getResult().getOutput().getText();
}

// 모든 캐시된 엔트리 삭제
semanticCache.clear();
```

## 수동 구성 {#_manual_configuration}

보다 세밀한 제어가 필요한 경우 시맨틱 캐시 컴포넌트를 수동으로 구성할 수 있습니다.

```java
@Configuration
public class SemanticCacheConfig {

    @Bean
    public RedisClient jedisClient() {
        return RedisClient.builder().hostAndPort("localhost", 6379).build();
    }

    @Bean
    public SemanticCache semanticCache(RedisClient jedisClient, EmbeddingModel embeddingModel) {
        return DefaultSemanticCache.builder()
            .jedisClient(jedisClient)
            .embeddingModel(embeddingModel)
            .distanceThreshold(0.3)           // 낮을수록 더 엄격한 일치
            .indexName("my-semantic-cache")
            .prefix("cache:")
            .build();
    }

    @Bean
    public SemanticCacheAdvisor semanticCacheAdvisor(SemanticCache cache) {
        return SemanticCacheAdvisor.builder()
            .cache(cache)
            .scopeResolver(request -> (String) request.context().get("tenantId"))
            .build();
    }
}
```

## 네임스페이스를 통한 캐시 격리 {#_cache_isolation_with_namespaces}

멀티 테넌트 애플리케이션이나 분리된 캐시 공간이 필요한 경우 서로 다른 인덱스 이름을 사용하여 캐시 엔트리를 격리할 수 있습니다.

```java
// 서로 다른 사용자 또는 컨텍스트를 위한 격리된 캐시 생성
SemanticCache user1Cache = DefaultSemanticCache.builder()
    .jedisClient(jedisClient)
    .embeddingModel(embeddingModel)
    .indexName("user-1-cache")
    .build();

SemanticCache user2Cache = DefaultSemanticCache.builder()
    .jedisClient(jedisClient)
    .embeddingModel(embeddingModel)
    .indexName("user-2-cache")
    .build();

// 각 사용자에게 고유한 격리된 캐시 공간 부여
SemanticCacheAdvisor user1Advisor = SemanticCacheAdvisor.builder()
    .cache(user1Cache)
    .scopeResolver(request -> "user-1")
    .build();
```

## 시스템 프롬프트 격리 {#_system_prompt_isolation}

스코프는 `SemanticCacheAdvisor`의 유일한 격리 경계입니다. 서로 다른 시스템 프롬프트를 가진 요청이라도 스코프가 같다면 캐시된 응답을 공유하게 됩니다.
다양한 AI 페르소나(persona)나 컨텍스트에 따라 동작이 달라지는 애플리케이션에서는 스코프에 시스템 프롬프트를 포함하여 이를 격리할 수 있습니다. 이렇게 하면 동일한 사용자 쿼리라도 시스템 프롬프트가 다르면 서로 다른 캐시된 응답이 반환됩니다.

```java
SemanticCacheAdvisor cacheAdvisor = SemanticCacheAdvisor.builder()
    .cache(semanticCache)
    .scopeResolver(request -> {
        String tenantId = (String) request.context().get("tenantId");
        // 테넌트가 없으면 스코프도 없음: "null" 스코프를 공유하는 대신 캐시를 우회함
        return (tenantId != null) ? tenantId + "|" + request.prompt().getSystemMessage().getText() : null;
    })
    .build();

// 기술 지원 페르소나를 사용한 쿼리
ChatResponse technicalResponse = ChatClient.builder(chatModel)
    .build()
    .prompt()
    .system("You are a technical support specialist. Provide detailed technical answers.")
    .user("How do I reset my password?")
    .advisors(cacheAdvisor)
    .call()
    .chatResponse();

// 고객 서비스 페르소나를 사용한 동일한 쿼리 - 캐시 미스 (서로 다른 컨텍스트)
ChatResponse serviceResponse = ChatClient.builder(chatModel)
    .build()
    .prompt()
    .system("You are a friendly customer service agent. Keep responses brief and helpful.")
    .user("How do I reset my password?")
    .advisors(cacheAdvisor)
    .call()
    .chatResponse();

// 기술 지원 페르소나를 사용한 동일한 쿼리 재호출 - 캐시 히트
ChatResponse technicalAgain = ChatClient.builder(chatModel)
    .build()
    .prompt()
    .system("You are a technical support specialist. Provide detailed technical answers.")
    .user("How do I reset my password?")
    .advisors(cacheAdvisor)
    .call()
    .chatResponse();
// 캐시된 기술 지원 응답 반환
```

***작동 방식:***

어드바이저는 스코프의 결정론적 해시(deterministic hash)를 계산하여 캐시된 응답을 저장하고 검색할 때 메타데이터 필터로 사용합니다.

- 동일한 스코프 + 시맨틱하게 유사한 사용자 질문 → 캐시 히트
- 서로 다른 스코프 → 사용자 질문과 무관하게 캐시 미스
- 위의 스코프 리졸버를 사용하면 시스템 프롬프트가 다를 경우 서로 다른 스코프가 생성되므로 캐시 미스가 발생합니다.

## 컨텍스트 인식 캐시 API {#_context_aware_cache_api}

고급 사용 사례의 경우 컨텍스트 인식 캐시 메서드를 직접 사용할 수 있습니다.

```java
// 명시적 컨텍스트 해시와 함께 저장
String contextHash = "technical-support-context";
semanticCache.set("How do I reset my password?", response, contextHash);

// 컨텍스트 필터링을 사용하여 조회
Optional<ChatResponse> cached = semanticCache.get("How do I reset my password?", contextHash);

// 다른 컨텍스트 해시는 빈 값을 반환함 (일치 항목 없음)
Optional<ChatResponse> otherContext = semanticCache.get("How do I reset my password?", "billing-context");
```

## 유사도 임계값 튜닝 {#_tuning_the_similarity_threshold}

유사도 임계값은 쿼리가 캐시 엔트리와 얼마나 가깝게 일치해야 히트로 간주할지를 결정합니다.
임계값은 0.0과 1.0 사이의 값으로 표현됩니다.

- ***더 높은 임계값 (예: 0.95)***: 매우 근접한 시맨틱 일치가 필요합니다.
  오탐(false positive)을 줄이지만 유효한 캐시 히트를 놓칠 수 있습니다.
- ***더 낮은 임계값 (예: 0.70)***: 더 넓은 범위의 시맨틱 일치를 허용합니다.
  캐시 히트율은 높아지지만 관련성이 떨어지는 캐시 응답이 반환될 수 있습니다.

```java
// 엄격한 일치 - 매우 유사한 쿼리만 캐시에 히트됨
SemanticCache strictCache = DefaultSemanticCache.builder()
    .jedisClient(jedisClient)
    .embeddingModel(embeddingModel)
    .distanceThreshold(0.2)  // 엄격함 (거리 기반, 낮을수록 더 엄격함)
    .build();

// 관대한 일치 - 더 넓은 범위의 시맨틱 유사도 허용
SemanticCache lenientCache = DefaultSemanticCache.builder()
    .jedisClient(jedisClient)
    .embeddingModel(embeddingModel)
    .distanceThreshold(0.5)  // 관대함
    .build();
```

::: tip
더 높은 임계값(더 엄격한 일치)으로 시작한 다음, 애플리케이션의 시맨틱 변형에 대한 허용 수준에 맞춰 점진적으로 낮추는 것이 좋습니다.
:::

## TTL 및 캐시 만료 {#_ttl_and_cache_expiration}

캐시된 응답에 유효 기간(TTL)을 구성하여 자동으로 만료되도록 할 수 있습니다.
이는 시간에 민감한 데이터에 필수적입니다.

```java
// 날씨 데이터를 1시간 동안 캐시
semanticCache.set("What's the weather in New York?", weatherResponse, Duration.ofHours(1));

// 일반적인 지식은 무기한 캐시 (TTL 없음)
semanticCache.set("What is photosynthesis?", scienceResponse);

// Redis가 만료된 엔트리를 자동으로 제거함
```

`SemanticCacheAdvisor`는 기본적으로 TTL 없이 캐시된 응답을 저장하므로 만료되지 않습니다.
엔트리를 만료시키려면 어드바이저에 직접 TTL을 구성하거나, 자동 구성된 어드바이저의 경우 `spring.ai.vectorstore.redis.semantic-cache.ttl` 프로퍼티를 설정하세요.
이는 특정 요청에 대해 생성된 응답이 동일한 스코프의 다른 요청에 제공될 수 있는 유효 시간을 제한하는 역할도 합니다.

```java
SemanticCacheAdvisor cacheAdvisor = SemanticCacheAdvisor.builder()
    .cache(semanticCache)
    .scopeResolver(request -> (String) request.context().get("tenantId"))
    .ttl(Duration.ofHours(1))
    .build();
```

::: info
TTL을 사용하려면 `DefaultSemanticCache`가 `RedisVectorStore`를 기반으로 동작해야 합니다. 그렇지 않으면 만료되지 않는 엔트리를 저장하는 대신 `UnsupportedOperationException`과 함께 응답 저장이 실패합니다.
:::

## 작동 방식 {#_how_it_works}

시맨틱 캐시는 다음과 같은 흐름으로 작동합니다.

1. ***쿼리 임베딩***: 쿼리가 도착하면 구성된 `EmbeddingModel`을 사용하여 벡터 임베딩으로 변환됩니다.
2. ***벡터 검색***: 어드바이저가 항상 스코프의 해시로 전달하는 컨텍스트 해시가 있는 경우, Redis는 동일한 `context_hash`를 가진 가장 가까운 5개의 엔트리에 대해 KNN 검색을 실행하고 임계값 내에 있는 엔트리들을 유지합니다.
   `SemanticCache`를 직접 호출하여 컨텍스트 해시가 없는 경우에는 유사도 임계값 내의 캐시된 엔트리를 반환하는 범위 쿼리(`VECTOR_RANGE`)를 실행합니다.
3. ***캐시 히트***: 의미상 유사한 쿼리가 발견되면 캐시된 `ChatResponse`가 즉시 반환됩니다.
4. ***캐시 미스***: 일치하는 항목이 없으면 쿼리가 LLM으로 전달되고, 응답은 향후 사용을 위해 캐시됩니다.

이 구현은 대용량 캐시 크기에서도 빠른 유사도 검색을 수행하기 위해 Redis의 효율적인 벡터 인덱싱(HNSW 알고리즘)을 활용합니다.