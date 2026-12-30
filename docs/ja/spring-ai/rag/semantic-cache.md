# セマンティックキャッシング (Semantic Caching)

セマンティックキャッシングは、厳密な文字列の一致ではなく、ユーザーのクエリの**意味的類似性（semantic similarity）**に基づいてAIチャットの応答をキャッシュおよび取得する、強力な最適化技術です。これにはRedisのベクトル検索機能が活用されています。
これにより、ユーザーが似たような質問を異なる言い回しで尋ねた場合でも、インテリジェントに応答を再利用できます。

## なぜセマンティックキャッシングなのか？ {#_why_semantic_caching}

従来のキャッシングは完全一致のキーに依存しているため、ユーザーが意味的に同等な質問を異なる言葉遣いで行った場合に対応できません。

- "フランスの首都は何ですか？"
- "フランスの首都を教えて"
- "フランスの首都はどの都市ですか？"

これら3つのクエリはすべて同じ回答になりますが、従来のキャッシングでは異なるリクエストとして扱われ、LLM APIへの冗長な呼び出しが発生します。
セマンティックキャッシングは、ベクトル埋め込み（vector embeddings）を使用してクエリの**意味**を比較することで、この問題を解決します。

***メリット:***

- ***APIコストの削減***: 高価なLLM APIへの冗長な呼び出しを回避します
- ***低レイテンシー***: モデルの推論を待つことなく、キャッシュされた応答を即座に返します
- ***スケーラビリティの向上***: APIコストを比例して増加させることなく、より多くのクエリボリュームを処理できます
- ***一貫した応答***: 意味的に類似した質問に対して同一の回答を返します

## 自動構成 (Auto-configuration) {#_auto_configuration}

Spring AIは、Redis Semantic Cache用のSpring Boot自動構成（auto-configuration）を提供します。
スターターはありません。
自動構成、セマンティックキャッシュモジュール、`spring-ai-transformers`（自動構成のクラスパスに必要）、およびSpring BootのRedisスターターをプロジェクトのMaven `pom.xml`ファイルに追加してください。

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

または、Gradleの `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-autoconfigure-vector-store-redis-semantic-cache'
    implementation 'org.springframework.ai:spring-ai-redis-semantic-cache'
    implementation 'org.springframework.ai:spring-ai-transformers'
    implementation 'org.springframework.boot:spring-boot-starter-data-redis'
}
```

自動構成は、Spring Bootが `spring.data.redis.*` プロパティから作成する `JedisConnectionFactory` を通じてRedisに接続します。
Spring BootはデフォルトでLettuceを使用するため、`spring.data.redis.client-type=jedis` を設定してください。Jedisは `spring-ai-redis-semantic-cache` に付属しています。

::: tip
自動構成は、セマンティックキャッシング用に最適化されたデフォルトの埋め込みモデル（`redis/langcache-embed-v1`）を提供します。
独自の `EmbeddingModel` Beanを提供することで、これをオーバーライドできます。
:::

## 構成プロパティ {#semantic-cache-properties}

`spring.ai.vectorstore.redis.semantic-cache.*` で始まるプロパティは、セマンティックキャッシュを構成します。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| `spring.ai.vectorstore.redis.semantic-cache.enabled` | セマンティックキャッシュを有効または無効にする | `true` |
| `spring.ai.vectorstore.redis.semantic-cache.similarity-threshold` | キャッシュヒットの類似度しきい値（0.0〜1.0）。値が大きいほど、より近い意味的マッチが必要になります。 | `0.95` |
| `spring.ai.vectorstore.redis.semantic-cache.index-name` | キャッシュエントリ用のRedis検索インデックス名 | `semantic-cache-index` |
| `spring.ai.vectorstore.redis.semantic-cache.prefix` | Redis内のキャッシュエントリのキープレフィックス | `semantic-cache:` |
| `spring.ai.vectorstore.redis.semantic-cache.ttl` | 自動構成された `SemanticCacheAdvisor` によってキャッシュされる応答の有効期間（Time-to-live）。例えば `1h`。未設定の場合、キャッシュされた応答は期限切れになりません。 | - |

Redisのホスト、ポート、および認証情報は、Spring Bootの `spring.data.redis.*` プロパティです。

`application.yml` での構成例:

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

## SemanticCacheAdvisor の使用 {#_using_the_semanticcacheadvisor}

`SemanticCacheAdvisor` は、Spring AIの `ChatClient` アドバイザーパターンとシームレスに統合されます。
応答を自動的にキャッシュし、類似したクエリに対してキャッシュされた結果を返します。
このアドバイザーには、どのリクエストがキャッシュされた応答を共有できるかを決定する `SemanticCacheScopeResolver` が必要です。[キャッシュスコープ](#semantic-cache-scope) を参照してください。

```java
@Autowired
private SemanticCache semanticCache;

@Autowired
private ChatModel chatModel;

public void example() {
    // すべてのユーザー間でキャッシュされた応答を共有するキャッシュアドバイザーを作成
    SemanticCacheAdvisor cacheAdvisor = SemanticCacheAdvisor.builder()
        .cache(semanticCache)
        .scopeResolver(request -> "shared")
        .build();

    // 最初のクエリ - LLMを呼び出して応答をキャッシュ
    ChatResponse response1 = ChatClient.builder(chatModel)
        .build()
        .prompt("What is the capital of France?")
        .advisors(cacheAdvisor)
        .call()
        .chatResponse();

    // 類似したクエリ - キャッシュされた応答を返す（LLMの呼び出しなし）
    ChatResponse response2 = ChatClient.builder(chatModel)
        .build()
        .prompt("Tell me the capital city of France")
        .advisors(cacheAdvisor)
        .call()
        .chatResponse();

    // response1とresponse2には同じキャッシュされた回答が含まれる
}
```

このアドバイザーは自動的に以下を実行します:

1. LLMを呼び出す前に、意味的に類似したクエリがないかキャッシュを確認する
2. 類似度しきい値を超える一致が見つかった場合、キャッシュされた応答を返す
3. LLMの呼び出しが成功した後、新しい応答をキャッシュする
4. 同期とストリーミングの両方のチャット操作をサポートする

::: info
自動構成は、アプリケーションが `SemanticCacheScopeResolver` Beanを定義している場合にのみ `SemanticCacheAdvisor` Beanを登録します。
:::

## キャッシュスコープ {#semantic-cache-scope}

セマンティックキャッシュは、あるリクエストに対して生成された応答を、意味的に類似した他のすべてのリクエストに返します。
マルチユーザーアプリケーションでは、別のユーザーに類似した質問をしたユーザーが、そのユーザーのデータにアクセスできてしまう可能性があります。

これを防ぐため、`SemanticCacheAdvisor` には `SemanticCacheScopeResolver` が必要です。
リゾルバーは `ChatClientRequest` にアクセスでき、テナントやユーザー識別子などのリクエストのスコープを返します。
キャッシュされた応答は、同一のスコープに解決されるリクエスト間でのみ共有されます。
リゾルバーが `null` または空白の文字列を返した場合、リクエストはキャッシュをバイパスし、キャッシュからの読み出しも書き込みも行われません。

アプローチの1つとして、スコープをアドバイザーのパラメータとして渡し、リクエストコンテキストに格納する方法があります。

```java
@Bean
public SemanticCacheScopeResolver semanticCacheScopeResolver() {
    return request -> (String) request.context().get("tenantId");
}

// 各リクエストに対して
ChatResponse response = chatClient.prompt()
    .user("What is my account balance?")
    .advisors(a -> a.param("tenantId", tenantId))
    .call()
    .chatResponse();
```

::: warning
スコープは、認証されたプリンシパルなどの信頼できるソースから取得する必要があり、エンドユーザーが選択できる値であってはなりません。
ストリーミングリクエストの場合、リゾルバーはリクエストを発行したスレッドとは異なるスレッドで呼び出される可能性があるため、SpringSecurityの `SecurityContextHolder` などのスレッドバインドされた状態よりもリクエストコンテキストを優先してください。
:::

すべてのユーザーが同じキャッシュされた応答を共有することを意図している場合にのみ、定数を返してください。

## キャッシュの直接利用 {#_direct_cache_usage}

きめ細かい制御を行うために、`SemanticCache` と直接やり取りすることも可能です。

```java
@Autowired
private SemanticCache semanticCache;

// クエリと共に応答を保存
semanticCache.set("What is the capital of France?", chatResponse);

// 自動失効のためのTTL（有効期間）を指定して保存
semanticCache.set("What's the weather today?", weatherResponse, Duration.ofHours(1));

// 意味的に類似した応答を取得
Optional<ChatResponse> cached = semanticCache.get("Tell me France's capital");

if (cached.isPresent()) {
    // キャッシュされた応答を使用
    String answer = cached.get().getResult().getOutput().getText();
}

// キャッシュされたすべてのエントリをクリア
semanticCache.clear();
```

## 手動構成 {#_manual_configuration}

より細かく制御するために、セマンティックキャッシュコンポーネントを手動で構成できます。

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
            .distanceThreshold(0.3)           // 低いほど厳密なマッチング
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

## 名前空間によるキャッシュの分離 {#_cache_isolation_with_namespaces}

マルチテナントアプリケーションや個別のキャッシュスペースが必要な場合は、異なるインデックス名を使用してキャッシュエントリを分離します。

```java
// 異なるユーザーまたはコンテキスト用に分離されたキャッシュを作成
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

// 各ユーザーはそれぞれ独立したキャッシュスペースを取得
SemanticCacheAdvisor user1Advisor = SemanticCacheAdvisor.builder()
    .cache(user1Cache)
    .scopeResolver(request -> "user-1")
    .build();
```

## システムプロンプトの分離 {#_system_prompt_isolation}

スコープは `SemanticCacheAdvisor` の唯一の分離境界です。異なるシステムプロンプトを持つリクエストであっても、同一スコープ内ではキャッシュされた応答を共有します。
複数のAIペルソナやコンテキストに依存した動作を持つアプリケーションでは、システムプロンプトをスコープに含めることでこれらを分離できるため、異なるシステムプロンプトを持つ同じユーザークエリに対して異なるキャッシュ応答を返すことができます。

```java
SemanticCacheAdvisor cacheAdvisor = SemanticCacheAdvisor.builder()
    .cache(semanticCache)
    .scopeResolver(request -> {
        String tenantId = (String) request.context().get("tenantId");
        // テナントがない場合はスコープなし: "null" スコープを共有するのではなく、キャッシュをバイパスする
        return (tenantId != null) ? tenantId + "|" + request.prompt().getSystemMessage().getText() : null;
    })
    .build();

// テクニカルサポートのペルソナでのクエリ
ChatResponse technicalResponse = ChatClient.builder(chatModel)
    .build()
    .prompt()
    .system("You are a technical support specialist. Provide detailed technical answers.")
    .user("How do I reset my password?")
    .advisors(cacheAdvisor)
    .call()
    .chatResponse();

// カスタマーサービスのペルソナでの同じクエリ - キャッシュMISS（異なるコンテキスト）
ChatResponse serviceResponse = ChatClient.builder(chatModel)
    .build()
    .prompt()
    .system("You are a friendly customer service agent. Keep responses brief and helpful.")
    .user("How do I reset my password?")
    .advisors(cacheAdvisor)
    .call()
    .chatResponse();

// 再びテクニカルサポートのペルソナでの同じクエリ - キャッシュHIT
ChatResponse technicalAgain = ChatClient.builder(chatModel)
    .build()
    .prompt()
    .system("You are a technical support specialist. Provide detailed technical answers.")
    .user("How do I reset my password?")
    .advisors(cacheAdvisor)
    .call()
    .chatResponse();
// キャッシュされたテクニカルサポートの応答を返す
```

***仕組み:***

アドバイザーはスコープの決定論的ハッシュを計算し、キャッシュされた応答を保存および取得する際のメタデータフィルターとして使用します。

- 同じスコープ + 意味的に類似したユーザーの質問 → キャッシュヒット
- 異なるスコープ → ユーザーの質問に関係なくキャッシュミス
- 上記のスコープリゾルバーを使用すると、異なるシステムプロンプトは異なるスコープとなり、キャッシュミスが発生します

## コンテキスト対応キャッシュAPI {#_context_aware_cache_api}

高度なユースケースでは、コンテキスト対応キャッシュメソッドを直接使用できます。

```java
// 明示的なコンテキストハッシュを指定して保存
String contextHash = "technical-support-context";
semanticCache.set("How do I reset my password?", response, contextHash);

// コンテキストフィルタリングを使用して取得
Optional<ChatResponse> cached = semanticCache.get("How do I reset my password?", contextHash);

// 異なるコンテキストハッシュは空を返す（一致なし）
Optional<ChatResponse> otherContext = semanticCache.get("How do I reset my password?", "billing-context");
```

## 類似度しきい値の調整 {#_tuning_the_similarity_threshold}

類似度しきい値は、キャッシュヒットとみなされるためにクエリがキャッシュエントリとどの程度一致していなければならないかを決定します。
しきい値は0.0から1.0の間の値で表されます。

- ***高しきい値（例: 0.95）***: 非常に近い意味的一致が必要です。
  誤検知は減少しますが、有効なキャッシュヒットを逃す可能性があります。
- ***低しきい値（例: 0.70）***: より広範な意味的一致を許容します。
  キャッシュヒット率は向上しますが、関連性の低いキャッシュ応答が返される可能性があります。

```java
// 厳密なマッチング - 非常に類似したクエリのみがキャッシュにヒット
SemanticCache strictCache = DefaultSemanticCache.builder()
    .jedisClient(jedisClient)
    .embeddingModel(embeddingModel)
    .distanceThreshold(0.2)  // 厳密（距離ベース、低いほど厳密）
    .build();

// 緩やかなマッチング - より広範な意味的類似性を許容
SemanticCache lenientCache = DefaultSemanticCache.builder()
    .jedisClient(jedisClient)
    .embeddingModel(embeddingModel)
    .distanceThreshold(0.5)  // 緩やか
    .build();
```

::: tip
高いしきい値（より厳密なマッチング）から始めて、アプリケーションの意味的バリエーションに対する許容度に基づいて徐々に下げてください。
:::

## TTLとキャッシュの失効 {#_ttl_and_cache_expiration}

キャッシュされた応答には、自動失効のための有効期間（TTL）を構成できます。
これは時間の影響を受けやすいデータにとって不可欠です。

```java
// 天気データを1時間キャッシュ
semanticCache.set("What's the weather in New York?", weatherResponse, Duration.ofHours(1));

// 一般的な知識を無期限にキャッシュ（TTLなし）
semanticCache.set("What is photosynthesis?", scienceResponse);

// Redisが期限切れのエントリを自動的に削除
```

`SemanticCacheAdvisor` はデフォルトでTTLなしでキャッシュされた応答を保存するため、期限切れになりません。
期限切れにするには、アドバイザー上でTTLを設定するか、自動構成されたアドバイザー用に `spring.ai.vectorstore.redis.semantic-cache.ttl` プロパティを設定してください。
これにより、あるリクエストに対して生成された応答が、同じスコープの他のリクエストで利用可能な期間も制限されます。

```java
SemanticCacheAdvisor cacheAdvisor = SemanticCacheAdvisor.builder()
    .cache(semanticCache)
    .scopeResolver(request -> (String) request.context().get("tenantId"))
    .ttl(Duration.ofHours(1))
    .build();
```

::: info
TTLを使用するには、`DefaultSemanticCache` が `RedisVectorStore` によってサポートされている必要があります。そうでない場合、期限切れにならないエントリが保存されるのではなく、応答の保存時に `UnsupportedOperationException` が発生して失敗します。
:::

## 動作の仕組み {#_how_it_works}

セマンティックキャッシュは、以下のフローを使用して動作します。

1. ***クエリの埋め込み***: クエリが到達すると、構成された `EmbeddingModel` を使用してベクトル埋め込みに変換されます
2. ***ベクトル検索***: コンテキストハッシュがある場合（アドバイザーは常にスコープのハッシュとして渡します）、Redisは同じ `context_hash` を持つ最も近い5つのエントリに対してKNN検索を実行し、しきい値内のものを保持します。
   コンテキストハッシュがない場合（`SemanticCache` を直接呼び出した場合）、類似度しきい値内のキャッシュエントリを返す範囲クエリ（`VECTOR_RANGE`）を実行します。
3. ***キャッシュヒット***: 意味的に類似したクエリが見つかった場合、キャッシュされた `ChatResponse` が即座に返されます
4. ***キャッシュミス***: 一致するものが見つからない場合、クエリはLLMに送られ、今後の使用のために応答がキャッシュされます

この実装は、Redisの効率的なベクトルインデックス作成（HNSWアルゴリズム）を活用して、キャッシュサイズが大きい場合でも高速な類似度検索を実現します。