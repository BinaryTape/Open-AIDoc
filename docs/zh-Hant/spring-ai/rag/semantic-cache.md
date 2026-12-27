# 語意快取 (Semantic Caching)

語意快取是一種強大的最佳化技術，利用 Redis 向量搜尋功能，根據使用者查詢的**語意相似度**而非精確的字串比對，來快取並擷取 AI 對話回應。
這使得即使使用者以不同的措辭提出類似的問題，也能智慧地重用回應。

## 為什麼需要語意快取？ {#_why_semantic_caching}

傳統快取依賴精確的鍵值比對，當使用者以不同用詞詢問語意相同的問題時，傳統快取就會失效：

- "What is the capital of France?"（法國的首都是哪裡？）
- "Tell me France’s capital city"（告訴我法國的首都城市）
- "Which city is the capital of France?"（哪座城市是法國的首都？）

這三個查詢的答案完全相同，但傳統快取會將它們視為不同的請求，導致對 LLM API 進行多餘的重複呼叫。
語意快取透過向量嵌入 (vector embeddings) 比較查詢的**語意**來解決此問題。

***優勢：***

- ***降低 API 成本***：避免對昂貴的 LLM API 進行多餘的呼叫
- ***降低延遲***：立即傳回快取的回應，而無需等待模型推論
- ***提高可擴展性***：處理更高的查詢量，而不會等比例增加 API 成本
- ***一致的回應***：針對語意相似的問題傳回完全相同的答案

## 自動配置 {#_auto_configuration}

Spring AI 為 Redis 語意快取提供了 Spring Boot 自動配置。
目前沒有為其提供專屬的 starter。
請在專案的 Maven `pom.xml` 檔案中加入自動配置、語意快取模組、`spring-ai-transformers`（自動配置需要在類別路徑中包含它）以及 Spring Boot 的 Redis starter：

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

或加入至 Gradle `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-autoconfigure-vector-store-redis-semantic-cache'
    implementation 'org.springframework.ai:spring-ai-redis-semantic-cache'
    implementation 'org.springframework.ai:spring-ai-transformers'
    implementation 'org.springframework.boot:spring-boot-starter-data-redis'
}
```

自動配置會透過 Spring Boot 根據 `spring.data.redis.*` 屬性所建立的 `JedisConnectionFactory` 連線至 Redis。
Spring Boot 預設使用 Lettuce，因此請設定 `spring.data.redis.client-type=jedis`；`spring-ai-redis-semantic-cache` 已經隨附了 Jedis。

::: tip
自動配置提供了一個針對語意快取最佳化的預設嵌入模型 (`redis/langcache-embed-v1`)。
你可以透過提供自己的 `EmbeddingModel` Bean 來覆寫它。
:::

## 設定屬性 {#semantic-cache-properties}

以 `spring.ai.vectorstore.redis.semantic-cache.*` 開頭的屬性可用於設定語意快取：

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `spring.ai.vectorstore.redis.semantic-cache.enabled` | 啟用或停用語意快取 | `true` |
| `spring.ai.vectorstore.redis.semantic-cache.similarity-threshold` | 快取命中的相似度閾值 (0.0-1.0)。數值越高，要求的語意匹配越嚴格。 | `0.95` |
| `spring.ai.vectorstore.redis.semantic-cache.index-name` | 用於快取項目的 Redis 搜尋索引名稱 | `semantic-cache-index` |
| `spring.ai.vectorstore.redis.semantic-cache.prefix` | Redis 中快取項目的鍵值前綴 | `semantic-cache:` |
| `spring.ai.vectorstore.redis.semantic-cache.ttl` | 自動配置的 `SemanticCacheAdvisor` 所快取回應的存活時間 (TTL)，例如 `1h`。未設定時，快取的回應永不過期。 | - |

Redis 主機、連接埠與認證憑據則使用 Spring Boot 的 `spring.data.redis.*` 屬性。

在 `application.yml` 中的設定範例：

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

`SemanticCacheAdvisor` 與 Spring AI 的 `ChatClient` advisor 模式無縫整合。
它會自動快取回應，並針對相似的查詢傳回快取結果。
該 advisor 需要一個 `SemanticCacheScopeResolver` 來決定哪些請求可以共享快取回應，請參閱[快取作用域](#semantic-cache-scope)：

```java
@Autowired
private SemanticCache semanticCache;

@Autowired
private ChatModel chatModel;

public void example() {
    // 建立快取 advisor，在所有使用者之間共享快取回應
    SemanticCacheAdvisor cacheAdvisor = SemanticCacheAdvisor.builder()
        .cache(semanticCache)
        .scopeResolver(request -> "shared")
        .build();

    // 第一次查詢 - 呼叫 LLM 並快取回應
    ChatResponse response1 = ChatClient.builder(chatModel)
        .build()
        .prompt("What is the capital of France?")
        .advisors(cacheAdvisor)
        .call()
        .chatResponse();

    // 相似的查詢 - 傳回快取的回應（不呼叫 LLM）
    ChatResponse response2 = ChatClient.builder(chatModel)
        .build()
        .prompt("Tell me the capital city of France")
        .advisors(cacheAdvisor)
        .call()
        .chatResponse();

    // response1 與 response2 包含相同的快取答案
}
```

該 advisor 會自動執行以下操作：

1. 在呼叫 LLM 之前，先檢查快取中是否存在語意相似的查詢
2. 當找到高於相似度閾值的相符項時，傳回快取回應
3. 在 LLM 呼叫成功後，將新回應寫入快取
4. 同時支援同步與串流對話操作

::: info
僅當應用程式定義了 `SemanticCacheScopeResolver` Bean 時，自動配置才會註冊 `SemanticCacheAdvisor` Bean。
:::

## 快取作用域 {#semantic-cache-scope}

語意快取會將針對某個請求產生的回應，傳回給任何其他語意相似的請求。
在多使用者應用程式中，若另一位使用者提出與其他使用者類似的問題，可能會存取到對方的資料。

為防止這種情況，`SemanticCacheAdvisor` 需要一個 `SemanticCacheScopeResolver`。
該解析器可以存取 `ChatClientRequest` 並傳回請求的作用域，例如租戶或使用者識別碼。
快取回應僅在解析為相同作用域的請求之間共享。
當解析器傳回 `null` 或空白字串時，該請求將繞過快取：不會從快取中讀取或寫入任何資料。

一種常見做法是將作用域作為 advisor 參數傳遞，該參數最終會進入請求上下文 (context) 中：

```java
@Bean
public SemanticCacheScopeResolver semanticCacheScopeResolver() {
    return request -> (String) request.context().get("tenantId");
}

// 針對每個請求
ChatResponse response = chatClient.prompt()
    .user("What is my account balance?")
    .advisors(a -> a.param("tenantId", tenantId))
    .call()
    .chatResponse();
```

::: warning
作用域必須來自受信任的來源（例如經過驗證的 Principal），而非終端使用者可以自行選擇的值。
對於串流請求，叫用解析器的執行緒可能與發出請求的執行緒不同，因此建議優先使用請求上下文，而非與執行緒繫結的狀態（例如 SpringSecurity 的 `SecurityContextHolder`）。
:::

僅在預期所有使用者共享相同快取回應時，才傳回常數。

## 直接使用快取 {#_direct_cache_usage}

你也可以直接與 `SemanticCache` 互動以進行細部控制：

```java
@Autowired
private SemanticCache semanticCache;

// 儲存查詢與回應
semanticCache.set("What is the capital of France?", chatResponse);

// 帶有 TTL（存活時間）儲存以自動過期
semanticCache.set("What's the weather today?", weatherResponse, Duration.ofHours(1));

// 擷取語意相似的回應
Optional<ChatResponse> cached = semanticCache.get("Tell me France's capital");

if (cached.isPresent()) {
    // 使用快取回應
    String answer = cached.get().getResult().getOutput().getText();
}

// 清除所有快取項目
semanticCache.clear();
```

## 手動配置 {#_manual_configuration}

若需要更多控制權，你可以手動配置語意快取元件：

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
            .distanceThreshold(0.3)           // 越低 = 比對越嚴格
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

## 使用命名空間隔離快取 {#_cache_isolation_with_namespaces}

對於多租戶應用程式或當你需要獨立的快取空間時，可以使用不同的索引名稱來隔離快取項目：

```java
// 為不同使用者或情境建立隔離的快取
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

// 每個使用者都會獲得自己專屬的隔離快取空間
SemanticCacheAdvisor user1Advisor = SemanticCacheAdvisor.builder()
    .cache(user1Cache)
    .scopeResolver(request -> "user-1")
    .build();
```

## 系統提示詞隔離 {#_system_prompt_isolation}

作用域是 `SemanticCacheAdvisor` 的唯一隔離邊界：在同一個作用域內，具有不同系統提示詞的請求會共享快取回應。
具有多個 AI 角色 (personas) 或依賴上下文行為的應用程式，可以透過在作用域中包含系統提示詞來將它們隔離，這樣即使是相同的使用者查詢，搭配不同的系統提示詞也能傳回不同的快取回應。

```java
SemanticCacheAdvisor cacheAdvisor = SemanticCacheAdvisor.builder()
    .cache(semanticCache)
    .scopeResolver(request -> {
        String tenantId = (String) request.context().get("tenantId");
        // 無租戶則無作用域：繞過快取，而不是共享 "null" 作用域
        return (tenantId != null) ? tenantId + "|" + request.prompt().getSystemMessage().getText() : null;
    })
    .build();

// 使用技術支援角色進行查詢
ChatResponse technicalResponse = ChatClient.builder(chatModel)
    .build()
    .prompt()
    .system("You are a technical support specialist. Provide detailed technical answers.")
    .user("How do I reset my password?")
    .advisors(cacheAdvisor)
    .call()
    .chatResponse();

// 使用客戶服務角色進行相同查詢 - 快取未命中 (cache MISS)（不同的上下文）
ChatResponse serviceResponse = ChatClient.builder(chatModel)
    .build()
    .prompt()
    .system("You are a friendly customer service agent. Keep responses brief and helpful.")
    .user("How do I reset my password?")
    .advisors(cacheAdvisor)
    .call()
    .chatResponse();

// 再次使用技術支援角色進行相同查詢 - 快取命中 (cache HIT)
ChatResponse technicalAgain = ChatClient.builder(chatModel)
    .build()
    .prompt()
    .system("You are a technical support specialist. Provide detailed technical answers.")
    .user("How do I reset my password?")
    .advisors(cacheAdvisor)
    .call()
    .chatResponse();
// 傳回快取的技術支援回應
```

***運作方式：***

advisor 會計算作用域的決定性雜湊 (deterministic hash)，並在儲存與擷取快取回應時將其作為元資料篩選器：

- 相同作用域 + 語意相似的使用者問題 → 快取命中
- 不同作用域 → 快取未命中，無論使用者問題為何
- 搭配上述作用域解析器，不同的系統提示詞會產生不同的作用域，從而導致快取未命中

## 上下文感知快取 API {#_context_aware_cache_api}

對於進階使用案例，你可以直接使用上下文感知快取方法：

```java
// 帶有顯式上下文雜湊進行儲存
String contextHash = "technical-support-context";
semanticCache.set("How do I reset my password?", response, contextHash);

// 使用上下文篩選進行擷取
Optional<ChatResponse> cached = semanticCache.get("How do I reset my password?", contextHash);

// 不同的上下文雜湊將傳回空值（不相符）
Optional<ChatResponse> otherContext = semanticCache.get("How do I reset my password?", "billing-context");
```

## 微調相似度閾值 {#_tuning_the_similarity_threshold}

相似度閾值決定了查詢必須與快取項目的接近程度才能被視為命中。
閾值表示為 0.0 到 1.0 之間的值：

- ***較高的閾值（例如 0.95）***：需要非常接近的語意匹配。
  減少誤報 (false positives)，但可能會錯過有效的快取命中。
- ***較低的閾值（例如 0.70）***：允許更寬鬆的語意匹配。
  提高快取命中率，但可能會傳回關聯性較低的快取回應。

```java
// 嚴格匹配 - 只有高度相似的查詢才會命中快取
SemanticCache strictCache = DefaultSemanticCache.builder()
    .jedisClient(jedisClient)
    .embeddingModel(embeddingModel)
    .distanceThreshold(0.2)  // 嚴格（基於距離，數值越低 = 比對越嚴格）
    .build();

// 寬鬆匹配 - 接受更廣泛的語意相似度
SemanticCache lenientCache = DefaultSemanticCache.builder()
    .jedisClient(jedisClient)
    .embeddingModel(embeddingModel)
    .distanceThreshold(0.5)  // 寬鬆
    .build();
```

::: tip
建議先從較高的閾值（較嚴格的比對）開始，然後根據應用程式對語意差異的容忍度逐漸調低。
:::

## TTL 與快取過期 {#_ttl_and_cache_expiration}

快取回應可以設定存活時間 (TTL) 以實現自動過期。
這對於時效性資料至關重要：

```java
// 快取天氣資料 1 小時
semanticCache.set("What's the weather in New York?", weatherResponse, Duration.ofHours(1));

// 無限期快取常識（無 TTL）
semanticCache.set("What is photosynthesis?", scienceResponse);

// Redis 會自動移除過期項目
```

`SemanticCacheAdvisor` 預設在儲存快取回應時不帶 TTL，因此它們永不過期。
可以在 advisor 上設定 TTL，或者針對自動配置的 advisor 使用 `spring.ai.vectorstore.redis.semantic-cache.ttl` 屬性來設定過期時間。
這同時也會限制為某個請求產生的回應可供同作用域其他請求使用的有效時間：

```java
SemanticCacheAdvisor cacheAdvisor = SemanticCacheAdvisor.builder()
    .cache(semanticCache)
    .scopeResolver(request -> (String) request.context().get("tenantId"))
    .ttl(Duration.ofHours(1))
    .build();
```

::: info
使用 TTL 需要 `DefaultSemanticCache` 由 `RedisVectorStore` 提供支援，否則儲存回應時將失敗並擲出 `UnsupportedOperationException`，而不是儲存一個永不過期的項目。
:::

## 運作原理 {#_how_it_works}

語意快取依照以下流程運作：

1. ***查詢嵌入 (Query embedding)***：當查詢到達時，使用設定的 `EmbeddingModel` 將其轉換為向量嵌入
2. ***向量搜尋 (Vector search)***：若帶有上下文雜湊（advisor 始終將其作為作用域的雜湊傳遞），Redis 會針對具有相同 `context_hash` 的最近 5 個項目執行 KNN 搜尋，並保留閾值範圍內的項目。
   如果沒有上下文雜湊（當你直接呼叫 `SemanticCache` 時），它會執行範圍查詢 (`VECTOR_RANGE`)，傳回相似度閾值內的快取項目。
3. ***快取命中 (Cache hit)***：如果找到語意相似的查詢，則立即傳回快取的 `ChatResponse`
4. ***快取未命中 (Cache miss)***：如果未找到相符項，查詢將繼續傳送至 LLM，並將回應快取以供未來使用

該實作利用 Redis 高效的向量索引（HNSW 演算法），即使在龐大的快取規模下也能實現快速的相似度搜尋。