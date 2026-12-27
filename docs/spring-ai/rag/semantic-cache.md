# 语义缓存

语义缓存是一种强大的优化技术，它利用 Redis 向量搜索功能，基于用户查询的**语义相似度**而非精确字符串匹配来缓存和检索 AI 聊天响应。
这样即使不同用户对相似问题的表述方式不同，也能智能地复用响应。

## 为什么使用语义缓存？ {#_why_semantic_caching}

传统缓存依赖精确键匹配，当用户使用不同措辞提出语义等价的问题时，传统缓存便会失效：

- "What is the capital of France?"（法国的首都是哪里？）
- "Tell me France’s capital city"（告诉我法国的首都城市）
- "Which city is the capital of France?"（哪座城市是法国的首都？）

这三个查询的答案相同，但传统缓存会将它们视为不同的请求，从而导致冗余的 LLM API 调用。
语义缓存通过使用向量嵌入（Vector Embeddings）比较查询的**含义**来解决这一问题。

***优势：***

- ***降低 API 成本***：避免对昂贵 LLM API 的冗余调用
- ***更低延迟***：即时返回缓存的响应，无需等待模型推理
- ***提高可扩展性***：处理更高的查询量，而不会成比例地增加 API 成本
- ***一致的响应***：为语义相似的问题返回相同的答案

## 自动配置 {#_auto_configuration}

Spring AI 为 Redis 语义缓存提供了 Spring Boot 自动配置。
目前没有专门的 starter。
请将自动配置、语义缓存模块、`spring-ai-transformers`（自动配置要求类路径中包含此项）以及 Spring Boot 的 Redis starter 添加到项目的 Maven `pom.xml` 文件中：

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

或者添加到 Gradle `build.gradle` 构建文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-autoconfigure-vector-store-redis-semantic-cache'
    implementation 'org.springframework.ai:spring-ai-redis-semantic-cache'
    implementation 'org.springframework.ai:spring-ai-transformers'
    implementation 'org.springframework.boot:spring-boot-starter-data-redis'
}
```

自动配置通过 Spring Boot 根据 `spring.data.redis.*` 属性创建的 `JedisConnectionFactory` 连接到 Redis。
Spring Boot 默认使用 Lettuce，因此请设置 `spring.data.redis.client-type=jedis`；Jedis 随 `spring-ai-redis-semantic-cache` 一同提供。

::: tip
自动配置提供了一个针对语义缓存进行优化的默认嵌入模型（`redis/langcache-embed-v1`）。
你可以通过提供自己的 `EmbeddingModel` bean 来覆盖它。
:::

## 配置属性 {#semantic-cache-properties}

以 `spring.ai.vectorstore.redis.semantic-cache.*` 开头的属性用于配置语义缓存：

| 属性 | 说明 | 默认值 |
| --- | --- | --- |
| `spring.ai.vectorstore.redis.semantic-cache.enabled` | 启用或禁用语义缓存 | `true` |
| `spring.ai.vectorstore.redis.semantic-cache.similarity-threshold` | 缓存命中的相似度阈值（0.0-1.0）。值越高，要求的语义匹配越严格。 | `0.95` |
| `spring.ai.vectorstore.redis.semantic-cache.index-name` | 缓存条目的 Redis 搜索索引名称 | `semantic-cache-index` |
| `spring.ai.vectorstore.redis.semantic-cache.prefix` | Redis 中缓存条目的键前缀 | `semantic-cache:` |
| `spring.ai.vectorstore.redis.semantic-cache.ttl` | 由自动配置的 `SemanticCacheAdvisor` 缓存的响应的存活时间，例如 `1h`。未设置时，缓存的响应永不过期。 | - |

Redis 主机、端口和凭据由 Spring Boot 的 `spring.data.redis.*` 属性配置。

`application.yml` 中的配置示例：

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

## 使用 SemanticCacheAdvisor {#_using_the_semanticcacheadvisor}

`SemanticCacheAdvisor` 与 Spring AI 的 `ChatClient` advisor 模式无缝集成。
它会自动缓存响应，并为相似的查询返回已缓存的结果。
该 advisor 需要一个 `SemanticCacheScopeResolver` 来决定哪些请求可以共享已缓存的响应，请参阅[缓存作用域](#semantic-cache-scope)：

```java
@Autowired
private SemanticCache semanticCache;

@Autowired
private ChatModel chatModel;

public void example() {
    // 创建缓存 advisor，在所有用户之间共享已缓存的响应
    SemanticCacheAdvisor cacheAdvisor = SemanticCacheAdvisor.builder()
        .cache(semanticCache)
        .scopeResolver(request -> "shared")
        .build();

    // 第一次查询 - 调用 LLM 并缓存响应
    ChatResponse response1 = ChatClient.builder(chatModel)
        .build()
        .prompt("What is the capital of France?")
        .advisors(cacheAdvisor)
        .call()
        .chatResponse();

    // 相似查询 - 返回缓存的响应（无需调用 LLM）
    ChatResponse response2 = ChatClient.builder(chatModel)
        .build()
        .prompt("Tell me the capital city of France")
        .advisors(cacheAdvisor)
        .call()
        .chatResponse();

    // response1 和 response2 包含相同的缓存答案
}
```

该 advisor 会自动执行以下操作：

1. 在调用 LLM 之前，检查缓存中是否存在语义相似的查询
2. 当发现高于相似度阈值的匹配项时，返回已缓存的响应
3. 在 LLM 成功调用后缓存新的响应
4. 同时支持同步和流式聊天操作

::: info
仅当应用程序定义了 `SemanticCacheScopeResolver` bean 时，自动配置才会注册 `SemanticCacheAdvisor` bean。
:::

## 缓存作用域 {#semantic-cache-scope}

语义缓存会将针对一个请求生成的响应返回给任何其他语义相似的请求。
在多用户应用程序中，另一个用户提出与不同用户相似的问题可能会获取到对方的数据。

为了防止这种情况，`SemanticCacheAdvisor` 需要一个 `SemanticCacheScopeResolver`。
该解析器可以访问 `ChatClientRequest` 并返回请求的作用域，例如租户或用户标识符。
缓存的响应仅在解析为相同作用域的请求之间共享。
当解析器返回 `null` 或空白字符串时，请求将绕过缓存：既不会从中读取内容，也不会向其写入内容。

一种方法是将作用域作为 advisor 参数传递，该参数最终会进入请求上下文中：

```java
@Bean
public SemanticCacheScopeResolver semanticCacheScopeResolver() {
    return request -> (String) request.context().get("tenantId");
}

// 针对每个请求
ChatResponse response = chatClient.prompt()
    .user("What is my account balance?")
    .advisors(a -> a.param("tenantId", tenantId))
    .call()
    .chatResponse();
```

::: warning
作用域必须来自可信来源（例如经过身份验证的主体），而不能来自最终用户可以选择的值。
对于流式请求，调用解析器的线程可能与发出请求的线程不同，因此更倾向于使用请求上下文，而不是绑定到线程的状态（例如 SpringSecurity 的 `SecurityContextHolder`）。
:::

仅当所有用户都需要共享相同的缓存响应时，才返回常量。

## 直接使用缓存 {#_direct_cache_usage}

你还可以直接与 `SemanticCache` 交互以进行细粒度控制：

```java
@Autowired
private SemanticCache semanticCache;

// 将响应与查询一起存储
semanticCache.set("What is the capital of France?", chatResponse);

// 带有 TTL（存活时间）存储以便自动过期
semanticCache.set("What's the weather today?", weatherResponse, Duration.ofHours(1));

// 检索语义相似的响应
Optional<ChatResponse> cached = semanticCache.get("Tell me France's capital");

if (cached.isPresent()) {
    // 使用缓存的响应
    String answer = cached.get().getResult().getOutput().getText();
}

// 清除所有缓存条目
semanticCache.clear();
```

## 手动配置 {#_manual_configuration}

为了获得更多控制权，你可以手动配置语义缓存组件：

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
            .distanceThreshold(0.3)           // 越低 = 匹配越严格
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

## 使用命名空间进行缓存隔离 {#_cache_isolation_with_namespaces}

对于多租户应用程序或需要独立缓存空间的情况，可以使用不同的索引名称来隔离缓存条目：

```java
// 为不同的用户或上下文创建隔离的缓存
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

// 每个用户获得自己独立的缓存空间
SemanticCacheAdvisor user1Advisor = SemanticCacheAdvisor.builder()
    .cache(user1Cache)
    .scopeResolver(request -> "user-1")
    .build();
```

## 系统提示词隔离 {#_system_prompt_isolation}

作用域是 `SemanticCacheAdvisor` 唯一的隔离边界：在同一作用域内，具有不同系统提示词（system prompt）的请求会共享缓存的响应。
具有多个 AI 人设或依赖上下文行为的应用程序可以通过将系统提示词包含在作用域中来实现隔离，这样相同的用户查询在不同的系统提示词下会返回不同的缓存响应。

```java
SemanticCacheAdvisor cacheAdvisor = SemanticCacheAdvisor.builder()
    .cache(semanticCache)
    .scopeResolver(request -> {
        String tenantId = (String) request.context().get("tenantId");
        // 没有租户就没有作用域：绕过缓存，而不是共享一个 "null" 作用域
        return (tenantId != null) ? tenantId + "|" + request.prompt().getSystemMessage().getText() : null;
    })
    .build();

// 使用技术支持人设进行查询
ChatResponse technicalResponse = ChatClient.builder(chatModel)
    .build()
    .prompt()
    .system("You are a technical support specialist. Provide detailed technical answers.")
    .user("How do I reset my password?")
    .advisors(cacheAdvisor)
    .call()
    .chatResponse();

// 使用客户服务人设执行相同的查询 - 缓存未命中（不同的上下文）
ChatResponse serviceResponse = ChatClient.builder(chatModel)
    .build()
    .prompt()
    .system("You are a friendly customer service agent. Keep responses brief and helpful.")
    .user("How do I reset my password?")
    .advisors(cacheAdvisor)
    .call()
    .chatResponse();

// 再次使用技术支持人设执行相同的查询 - 缓存命中
ChatResponse technicalAgain = ChatClient.builder(chatModel)
    .build()
    .prompt()
    .system("You are a technical support specialist. Provide detailed technical answers.")
    .user("How do I reset my password?")
    .advisors(cacheAdvisor)
    .call()
    .chatResponse();
// 返回缓存的技术响应
```

***工作原理：***

Advisor 会计算作用域的确定性哈希，并在存储和检索已缓存响应时将其用作元数据筛选器：

- 相同的作用域 + 语义相似的用户问题 → 缓存命中
- 不同的作用域 → 无论用户问题是什么，均缓存未命中
- 使用上述作用域解析器时，不同的系统提示词会导致不同的作用域，从而产生缓存未命中

## 上下文感知缓存 API {#_context_aware_cache_api}

对于高级用例，你可以直接使用上下文感知的缓存方法：

```java
// 使用显式上下文哈希进行存储
String contextHash = "technical-support-context";
semanticCache.set("How do I reset my password?", response, contextHash);

// 使用上下文筛选进行检索
Optional<ChatResponse> cached = semanticCache.get("How do I reset my password?", contextHash);

// 不同的上下文哈希返回空（不匹配）
Optional<ChatResponse> otherContext = semanticCache.get("How do I reset my password?", "billing-context");
```

## 调整相似度阈值 {#_tuning_the_similarity_threshold}

相似度阈值决定了查询与缓存条目的匹配程度达到多少才被视为命中。
该阈值表示为介于 0.0 和 1.0 之间的值：

- ***更高的阈值（例如 0.95）***：需要非常接近的语义匹配。
  减少误报，但可能会错过有效的缓存命中。
- ***更低的阈值（例如 0.70）***：允许更宽泛的语义匹配。
  提高缓存命中率，但可能会返回相关度较低的缓存响应。

```java
// 严格匹配 - 只有非常相似的查询才会命中缓存
SemanticCache strictCache = DefaultSemanticCache.builder()
    .jedisClient(jedisClient)
    .embeddingModel(embeddingModel)
    .distanceThreshold(0.2)  // 严格（基于距离，越小 = 越严格）
    .build();

// 宽松匹配 - 接受更宽泛的语义相似度
SemanticCache lenientCache = DefaultSemanticCache.builder()
    .jedisClient(jedisClient)
    .embeddingModel(embeddingModel)
    .distanceThreshold(0.5)  // 宽松
    .build();
```

::: tip
建议先从较高的阈值（更严格的匹配）开始，然后根据应用程序对语义变化的容忍度逐渐降低。
:::

## TTL 和缓存过期 {#_ttl_and_cache_expiration}

可以为缓存的响应配置存活时间（TTL）以实现自动过期。
这对于时效性数据至关重要：

```java
// 将天气数据缓存 1 小时
semanticCache.set("What's the weather in New York?", weatherResponse, Duration.ofHours(1));

// 永久缓存常识性知识（无 TTL）
semanticCache.set("What is photosynthesis?", scienceResponse);

// Redis 会自动移除过期的条目
```

`SemanticCacheAdvisor` 默认在存储缓存响应时不带 TTL，因此它们永不过期。
可以在 advisor 上配置 TTL，或者通过自动配置 advisor 的 `spring.ai.vectorstore.redis.semantic-cache.ttl` 属性来进行配置，以使其过期。
这也限制了一个请求生成的响应对相同作用域的其他请求保持有效的时间：

```java
SemanticCacheAdvisor cacheAdvisor = SemanticCacheAdvisor.builder()
    .cache(semanticCache)
    .scopeResolver(request -> (String) request.context().get("tenantId"))
    .ttl(Duration.ofHours(1))
    .build();
```

::: info
TTL 要求 `DefaultSemanticCache` 底层由 `RedisVectorStore` 支持，否则存储响应时会失败并抛出 `UnsupportedOperationException`，而不是存储一个永不过期的条目。
:::

## 工作原理 {#_how_it_works}

语义缓存按以下流程运行：

1. ***查询嵌入***：当查询到达时，使用配置的 `EmbeddingModel` 将其转换为向量嵌入
2. ***向量搜索***：带有上下文哈希时（advisor 始终将其作为作用域的哈希传递），Redis 会对具有相同 `context_hash` 的最近 5 个条目运行 KNN 搜索，并保留处于阈值范围内的条目。
   没有上下文哈希时（直接调用 `SemanticCache` 时），它会运行范围查询（`VECTOR_RANGE`），返回相似度阈值范围内的缓存条目。
3. ***缓存命中***：如果找到语义相似的查询，立即返回缓存的 `ChatResponse`
4. ***缓存未命中***：如果未找到匹配项，查询将继续发送给 LLM，并将响应缓存以供将来使用

该实现利用 Redis 高效的向量索引（HNSW 算法）实现快速相似度搜索，即使在缓存容量很大的情况下也能保持高性能。