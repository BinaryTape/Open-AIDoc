# Tool Search Tool

隨著 AI Agent 連接到更多服務（Slack、GitHub、Jira、MCP 伺服器），工具庫迅速膨脹。
一個典型的多伺服器架構很容易匯集超過 50 個工具，在任何對話開始之前就消耗了 ***55,000+ 個 Token***。
當模型面對 30 個以上名稱相似的工具時，工具選取的準確度也會隨之下降。

`ToolSearchToolCallingAdvisor` 透過將預設的 `ToolCallingAdvisor` 替換為**漸進式工具揭露 (progressive tool disclosure)** 模式的實作來解決這個問題：工具定義會按需求以漸進方式公開給模型，而不是預先一次性發送。
在 OpenAI、Anthropic 和 Gemini 上的效能基準測試顯示，在維持對龐大工具目錄存取的同時，可實現 ***34–64% 的 Token 縮減*** — 測量數據和方法請參閱 [Smart Tool Selection 部落格文章](https://spring.io/blog/2025/12/11/spring-ai-tool-search-tools-tzolov)。

本頁面是該 Advisor、其 `ToolIndex` 策略、配置以及 Spring Boot 自動配置的參考文件。
關於此 Advisor 在更廣泛的工具呼叫架構中的概念定位，請參閱[擴展至數百個工具](./index.md#scaling-to-hundreds-of-tools)。

## 運作原理 {#how-it-works}

![Tool Search Tool Calling Flow](/spring-ai/tools/spring-ai-tool-search-tool-calling-flow.png)

`ToolSearchToolCallingAdvisor` 繼承自 `ToolCallingAdvisor` 並覆寫了迴圈的初始化與每次反覆運算的掛鉤。
執行階段流程如下：

1. ***索引編製 (Indexing)*** — 請求中的工具會被索引至配置的 `ToolIndex` 中，每個工作階段執行一次；只有當工具集合發生變更時才會重新編製索引。
   ***不會向模型發送任何工具定義。***
2. ***初始請求 (Initial request)*** — 發送給 LLM 的第一個請求僅包含內建的 `toolSearchTool` 定義。
3. ***探索呼叫 (Discovery call)*** — 當模型需要某項功能時，它會使用自然語言查詢呼叫 `toolSearchTool`。
4. ***搜尋與展開 (Search &amp; expand)*** — `ToolIndex` 尋找相符的工具；其定義會被新增至下一個請求的工具清單中。
5. ***工具調用 (Tool invocation)*** — 模型現在配備了相關定義，發出常規的工具呼叫。
6. ***工具執行 (Tool execution)*** — `ToolCallingManager` 執行探索到的工具並返回其結果。
7. ***回應 (Response)*** — 模型使用工具結果產生最終回答。

已編製索引的工具集的作用域限定於各個工作階段（請參閱[工作階段作用域](#session-scoping)）；並行的對話擁有相互隔離的索引。

## 適用時機 {#when-to-use}

***非常適合：***

- 在 `ChatClient` 中註冊了 10 個以上的工具。
- 每次請求的工具定義消耗超過 10K 個 Token。
- 聚合工具目錄龐大的多伺服器 MCP 架構。
- 在大型工具集中出現工具選取準確度問題的徵兆。

***在以下情況請繼續使用預設的 `ToolCallingAdvisor`：***

- 您的工具庫規模較小（少於 10 個工具）。
- 所有工具在每個工作階段中都頻繁使用。
- 工具定義非常精簡（搜尋的來回開銷將超過節省的 Token）。

## 安裝 {#installation}

使用 Spring Boot Starter 進行最簡易的設定（包含 Lucene 與自動配置）：

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-tool-search-advisor</artifactId>
</dependency>
```

```gradle [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-tool-search-advisor'
}
```

:::

或者直接使用該程式庫進行手動設定：

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-tool-search-advisor</artifactId>
</dependency>
```

```gradle [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-tool-search-advisor'
}
```

:::

## 快速入門 {#quick-start}

最快的方式是使用自動配置 — 請參閱下方的 [Spring Boot 自動配置](#spring-boot-auto-configuration)。
若要手動裝配：

```java
// 1. 配置 ToolIndex（語意、關鍵字或正規表示式）
@Bean
ToolIndex toolIndex(VectorStore vectorStore) {
    return new VectorToolIndex(vectorStore);
}

// 2. 建構 Advisor
var toolSearchAdvisor = ToolSearchToolCallingAdvisor.builder()
    .toolIndex(toolIndex)
    .maxResults(5)
    .build();

// 3. 向 ChatClient 註冊 — 工具會被索引，但不會預先發送給 LLM
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultTools(new MyTools())
    .defaultAdvisors(toolSearchAdvisor)
    .build();

// 4. 發出請求 — 透過 Advisor 上下文提供工作階段 ID
String answer = chatClient.prompt("Help me plan what to wear today in Amsterdam")
    .advisors(a -> a.param(MemoryAdvisor.CONVERSATION_ID, "user-42-session"))
    .call()
    .content();
```

## 工作階段作用域 {#session-scoping}

`ToolSearchToolCallingAdvisor` 是***依工作階段***對工具編製索引。
工作階段 ID 決定了請求所看到的工具索引 — 這實現了多租戶和多對話的隔離。

呼叫端必須在每個請求中提供工作階段 ID。
預設情況下，Advisor 會從 Advisor 上下文中的 `MemoryAdvisor.CONVERSATION_ID` 鍵讀取工作階段 ID：

```java
chatClient.prompt()
    .advisors(a -> a.param(MemoryAdvisor.CONVERSATION_ID, "user-42-session"))
    .user("...")
    .call()
    .content();
```

如果您的應用程式已經在不同的鍵（例如 `tenantId` 或 `userId`）下傳遞工作階段識別碼，可透過 `sessionIdKeyName(…)`（或對應的屬性）變更查詢鍵：

```java
var advisor = ToolSearchToolCallingAdvisor.builder()
    .toolIndex(toolIndex)
    .sessionIdKeyName("tenantId")
    .build();
```

::: info
如果 Memory Advisor 已配置對話 ID（使用 `SessionAdvisors` 或已棄用的 `MessageChatMemoryAdvisor` 的標準模式），相同的鍵就已經存在於上下文中 — 憑藉記憶體設定，您即可「免費」獲得工作階段作用域功能。
:::

## 搜尋策略 {#search-strategies}

`ToolIndex` 介面抽換了搜尋實作。
開箱即用提供四種策略：

| 策略 | 實作 | 最適用於 |
| --- | --- | --- |
| ***語意 (Semantic)*** | `VectorToolIndex` | 自然語言查詢、模糊配對、新穎措辭 — 當呼叫端描述其需求而不是指定工具名稱時 |
| ***關鍵字 (Keyword)*** | `LuceneToolIndex` | 精確詞彙配對、快速擷取、已知詞彙表 |
| ***正規表示式 (Regex)*** | `RegexToolIndex` | 查詢中的單字，在工具名稱和描述中進行配對；無額外相依性的輕量級預設選項 |
| ***決策 (Decision)*** | `DecisionToolIndex` | 從自然語言請求中挑選合適的工具，並在無適用工具時拒絕；需要 `DecisionModel` |

### `VectorToolIndex`（語意） {#vector-tool-index}

使用基於嵌入向量的相似度搜尋。
最適合呼叫端用自然語言描述其需求時使用。

```java
@Bean
ToolIndex vectorToolIndex(VectorStore vectorStore) {
    return new VectorToolIndex(vectorStore);
}
```

需要一個 `VectorStore` Bean（例如透過 `spring-ai-starter-vector-store-pgvector`）。
工具描述在編製索引時會轉換為嵌入向量（名稱儲存為元資料），相符項的相似度必須至少達到 0.2；來自 `toolSearchTool` 的查詢會轉換為嵌入向量，並返回前 K 個相符項。

### `LuceneToolIndex`（關鍵字） {#lucene-tool-index}

使用 Apache Lucene 進行基於關鍵字的搜尋。
速度快，不需要嵌入模型。

```java
@Bean
ToolIndex luceneToolIndex() {
    return new LuceneToolIndex();          // 預設最低分數 0.25
    // return new LuceneToolIndex(0.4f);   // 自訂最低分數閾值
}
```

低於最低分數閾值的命中結果會被無訊息捨棄。
提高閾值以提高選取精準度；降低閾值以增加寬容度。

### `RegexToolIndex`（模式） {#regex-tool-index}

將搜尋查詢拆分為單字，捨棄停用詞，並在工具名稱和描述中不區分大小寫地比對這些單字，其中名稱相符的權重更高。
零額外相依性。

```java
@Bean
ToolIndex regexToolIndex() {
    return new RegexToolIndex();
}
```

未配置明確的 `tool-index-type` 時的預設索引。

### `DecisionToolIndex`（決策） {#decision-tool-index}

使用[決策模型](../models/decision.md)來挑選符合請求的工具，而不是配對關鍵字或嵌入向量。
最適合請求與工具描述幾乎沒有共用字詞的情況，或者「不返回任何工具」優於「返回錯誤工具」的情境。

關鍵字和向量索引一律會返回最接近的相符項，即使沒有任何工具可以處理該請求也是如此。
`DecisionToolIndex` 可以什麼都不返回。
對於每次搜尋，它會在單次呼叫中向模型提出兩個問題：

- 哪一個工具最符合請求？
- 是否有任何工具完全符合該請求？

如果模型對第二個問題的信心程度低於適用性閾值，搜尋將不返回任何工具。

```java
@Bean
ToolIndex decisionToolIndex(DecisionModel decisionModel) {
    return DecisionToolIndex.builder(decisionModel)
            .applicabilityThreshold(0.5)   // 模型對某個工具適用的信心程度
            .minimumRelevance(0.0)         // 捨棄機率較低的工具
            .build();
}
```

| Builder 方法 | 預設值 | 描述 |
| --- | --- | --- |
| `applicabilityThreshold(double)` | `0.5` | 模型對至少有一個工具適用的信心程度。低於此值時，不返回任何工具。當呼叫錯誤工具比不呼叫更糟糕時，請調高此值。 |
| `minimumRelevance(double)` | `0.0` | 工具返回所需的最低機率。設為零時，只要模型給予的機率大於零，所有工具都會被返回。 |
| `options(DecisionOptions)` | 模型的預設值 | 隨每次呼叫發送給模型的選項，例如模型名稱。 |

每個返回的工具都有模型賦予它的機率作為其 `relevanceScore()`。
模型挑選出的工具排在第一位，除非其機率低於 `minimumRelevance`，否則都會被返回。
其他工具按機率排序緊隨其後，且只有機率大於零的工具才會被返回。
因此，明確的請求所返回的工具數量通常會少於 `maxResults`（預設為 10）。

例如，「bill Acme Corp for last month」會找到 `createInvoice`（即使兩者沒有共用單字），而「what is the capital of Peru」則不返回任何工具。

其他需要了解的事項：

- 請求上的 `categoryFilter` 會將搜尋限制在名稱或描述包含該類別的工具中；當沒有工具符合時，此過濾條件將被忽略。
- 當工作階段只有一個工具時，模型僅會被詢問該工具是否合適，該機率即成為其分數。
- 未知或空白的工作階段將直接返回空工具清單，不會呼叫模型。
- 如果模型拒絕回答，則不返回任何工具。

每次搜尋時，工作階段中的所有工具都會發送給模型。
這在數十個工具的情況下運作良好，但提示詞會隨著新增的工具而膨脹。
對於數百個工具，請先使用較便宜的索引（如 `VectorToolIndex`）進行初篩產生候選清單，再讓 `DecisionToolIndex` 從候選清單中進行挑選。

## 配置 {#configuration}

`ToolSearchToolCallingAdvisor.Builder` 繼承自 `ToolCallingAdvisor.Builder` 並新增了搜尋特有的選項。
繼承的設定請參閱 [ToolCallingAdvisor Builder 選項](./tool-calling-advisor.md#builder-options)。

| 選項 | 描述 | 預設值 |
| --- | --- | --- |
| `toolIndex(ToolIndex)` | 要使用的搜尋實作。 | ***必要*** |
| `maxResults(Integer)` | 每次 `toolSearchTool` 呼叫返回的最大工具參照數。為 `null` 時，模型可自行傳遞限制；若未傳遞，索引最多返回十個。 | `null` |
| `systemMessageSuffix(String)` | 附加到系統訊息的自訂提示後綴，用於指導模型如何使用 `toolSearchTool`。 | 內建模版（參見 `DEFAULT_SYSTEM_PROMPT_SUFFIX.md`） |
| `referenceToolNameAccumulation(boolean)` | 為 `true` 時，會累加並注入在所有先前 `toolSearchTool` 呼叫中探索到的工具名稱。為 `false` 時，僅使用最近一輪的結果（包含該輪內的所有平行 `toolSearchTool` 呼叫）。 | `true` |
| `sessionIdKeyName(String)` | 用於尋找對話/工作階段 ID 的 Advisor 上下文鍵。 | `MemoryAdvisor.CONVERSATION_ID` |
| `evictionStrategy(ToolIndexEvictionStrategy)` | 決定何時釋放工作階段工具索引。請參閱[索引清除](#index-eviction)。 | `LruEvictionStrategy(1000)` |

## `ToolIndex` API {#tool-index-api}

`ToolIndex` 介面及其附屬型別（`ToolSearchRequest`、`ToolSearchResponse`、`ToolReference`）位於 `org.springframework.ai.tool.toolsearch` 套件下的 `spring-ai-tool-search-tool` 模組中。
內建的實作（`LuceneToolIndex`、`VectorToolIndex`、`RegexToolIndex`、`DecisionToolIndex`）也位於此模組中。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-tool-search-tool</artifactId>
</dependency>
```

```java
public interface ToolIndex {

    void indexTool(String sessionId, ToolReference toolReference);

    /** 預設實作會迴圈呼叫 indexTool。 */
    default void indexTools(String sessionId, List<ToolReference> toolReferences) { ... }

    ToolSearchResponse search(ToolSearchRequest request);

    void clearIndex(String sessionId);
}
```

每個操作的作用域均由 `sessionId` 限定。
當您需要自訂搜尋策略時（例如以資料庫支援且具備基於角色的篩選功能的目錄，或是快取的遠端工具註冊表），請直接實作 `ToolIndex`。

## 索引清除 {#index-eviction}

每個工作階段的工具索引都會消耗記憶體。
`ToolIndexEvictionStrategy` 決定何時釋放它們。

預設情況下（`LruEvictionStrategy(1000)`），最多保留 1,000 個作用中的工作階段，一旦超過上限，就會逐出最近最少使用 (LRU) 的工作階段。
呼叫 `advisor.evictSession(sessionId)` 可主動釋放工作階段（例如在使用者登出時）。

清除評估是在每次請求時延遲執行的 — 不需要背景工作執行緒。

開箱即用提供五種內建策略：

| 策略 | 行為 |
| --- | --- |
| `LruEvictionStrategy(maxSessions)` (***預設***) | 一旦作用中工作階段數量超過 `maxSessions`，即清除最近最少使用的工作階段。 |
| `NeverEvictStrategy.INSTANCE` | 永不自動清除；索引持續存在，直到明確呼叫 `evictSession()`。 |
| `AlwaysEvictStrategy.INSTANCE` | 在每次請求之前清除工作階段的索引，強制每輪重新進行完整索引編製。適用於測試或每次請求工具集都會變更的場景。 |
| `TtlEvictionStrategy(duration)` | 清除最後存取時間超過指定 TTL 的工作階段。 |
| `CompositeEvictionStrategy(strategies…)` | 委託給多個策略；若***任一***委託策略要求清除，即清除該工作階段。 |

```java
// 預設：1000 個工作階段的 LRU 上限 — 無需額外配置
var advisor = ToolSearchToolCallingAdvisor.builder()
    .toolIndex(toolIndex)
    .build();

// 永不清除 — 自行管理工作階段生命週期
var advisor = ToolSearchToolCallingAdvisor.builder()
    .toolIndex(toolIndex)
    .evictionStrategy(NeverEvictStrategy.INSTANCE)
    .build();

// 一律清除 — 每次請求重新編製索引（適用於測試）
var advisor = ToolSearchToolCallingAdvisor.builder()
    .toolIndex(toolIndex)
    .evictionStrategy(AlwaysEvictStrategy.INSTANCE)
    .build();

// 具有自訂上限的 LRU
var advisor = ToolSearchToolCallingAdvisor.builder()
    .toolIndex(toolIndex)
    .evictionStrategy(new LruEvictionStrategy(200))
    .build();

// 清除閒置超過 30 分鐘的工作階段
var advisor = ToolSearchToolCallingAdvisor.builder()
    .toolIndex(toolIndex)
    .evictionStrategy(new TtlEvictionStrategy(Duration.ofMinutes(30)))
    .build();

// 組合：TTL + LRU 上限
var advisor = ToolSearchToolCallingAdvisor.builder()
    .toolIndex(toolIndex)
    .evictionStrategy(new CompositeEvictionStrategy(
        new TtlEvictionStrategy(Duration.ofMinutes(30)),
        new LruEvictionStrategy(200)))
    .build();
```

## Spring Boot 自動配置 {#spring-boot-auto-configuration}

`spring-ai-starter-tool-search-advisor` Starter 提供了零樣板程式碼的設定。
只需單一屬性即可啟用：

```properties
spring.ai.chat.client.tool-search-advisor.enabled=true
```

啟用後，自動配置將會：

- 註冊一個型別為 `ToolCallingAdvisor.Builder<?>` 的 `ToolSearchToolCallingAdvisor.Builder` Bean。
  得益於預設 Builder 上的 `@ConditionalOnMissingBean` 防護，這能無縫替換預設的 `ToolCallingAdvisor` — 您的 `ChatClient` 不需要任何程式碼變更。
  基礎機制請參閱[自訂 ToolAdvisor：自動配置整合](./loop.md#custom-tool-advisor-autoconfig)。
- 自動註冊一個 `ToolIndex` Bean，除非您的應用程式已明確宣告了一個。

### `ToolIndex` 自動選取 {#tool-index-auto-selection}

設定 `spring.ai.chat.client.tool-search-advisor.tool-index-type` 以選取實作：

| 值 | 實作 | 需求 |
| --- | --- | --- |
| `regex` (***預設***) | `RegexToolIndex` | 無額外相依性 |
| `lucene` | `LuceneToolIndex` | 類別路徑中包含 `org.apache.lucene:lucene-core`（已綁定在 Starter 中） |
| `vector` | `VectorToolIndex` | 應用程式上下文中存在 `VectorStore` Bean |
| `decision` | `DecisionToolIndex` | 應用程式上下文中存在 `DecisionModel` Bean |

應用程式宣告的自訂 `ToolIndex` Bean 永遠擁有最高優先權 — `@ConditionalOnMissingBean` 將會跳過自動配置的 Bean。

### 配置屬性參考 {#properties-reference}

| 屬性 | 描述 | 預設值 |
| --- | --- | --- |
| `spring.ai.chat.client.tool-search-advisor.enabled` | 啟用 Advisor。為 `true` 時取代預設的 `ToolCallingAdvisor`。 | `false` |
| `spring.ai.chat.client.tool-search-advisor.tool-index-type` | `ToolIndex` 實作：`regex`、`lucene`、`vector` 或 `decision`。 | `regex` |
| `spring.ai.chat.client.tool-search-advisor.max-results` | 每次搜尋呼叫返回的最大工具參照數。為 `null` 時使用內建預設值。 | `null` |
| `spring.ai.chat.client.tool-search-advisor.system-message-suffix` | 附加到系統訊息的自訂提示後綴。為 `null` 時使用內建模版。 | `null` |
| `spring.ai.chat.client.tool-search-advisor.reference-tool-name-accumulation` | 為 `true` 時，累加跨所有搜尋輪次的工具名稱；為 `false` 時，僅保留最近的一輪（包含其內的所有平行呼叫）。 | `true` |
| `spring.ai.chat.client.tool-search-advisor.session-id-key-name` | 攜帶對話/工作階段 ID 的 Advisor 上下文鍵。 | `chat_memory_conversation_id` |
| `spring.ai.chat.client.tool-search-advisor.advisor-order` | 此 Advisor 在 Advisor 鏈中的順序位置。 | `HIGHEST_PRECEDENCE + 300` |
| `spring.ai.chat.client.tool-search-advisor.eviction.lru-max-sessions` | LRU 清除策略保留的最大作用中工作階段數。 | `1000` |
| `spring.ai.chat.client.tool-search-advisor.eviction.ttl` | 閒置工作階段的 TTL。設定後，將使用複合的 LRU+TTL 策略。接受 `java.time.Duration` 字串（例如 `30m`、`1h`）。 | `null` |
| `spring.ai.chat.client.tool-search-advisor.lucene.min-score-threshold` | 命中結果被納入所需的最低 Lucene 分數。適用於 `tool-index-type=lucene`。 | `0.25` |
| `spring.ai.chat.client.tool-search-advisor.decision.applicability-threshold` | 決策模型在返回任何工具前，對於至少有一個工具符合的信心程度。適用於 `tool-index-type=decision`。 | `0.5` |
| `spring.ai.chat.client.tool-search-advisor.decision.minimum-relevance` | 工具返回所需的最低機率。適用於 `tool-index-type=decision`。 | `0.0` |

### 配置範例 {#example-configurations}

***具有自訂閾值和 TTL 清除的 Lucene：***

```properties
spring.ai.chat.client.tool-search-advisor.enabled=true
spring.ai.chat.client.tool-search-advisor.tool-index-type=lucene
spring.ai.chat.client.tool-search-advisor.lucene.min-score-threshold=0.4
spring.ai.chat.client.tool-search-advisor.eviction.ttl=30m
```

***向量搜尋（需要 `VectorStore` Bean）：***

```properties
spring.ai.chat.client.tool-search-advisor.enabled=true
spring.ai.chat.client.tool-search-advisor.tool-index-type=vector
```

***僅在模型確信符合時才返回工具的決策索引（需要 `DecisionModel` Bean）：***

```properties
spring.ai.chat.client.tool-search-advisor.enabled=true
spring.ai.chat.client.tool-search-advisor.tool-index-type=decision
spring.ai.chat.client.tool-search-advisor.decision.applicability-threshold=0.7
```

***適用於多租戶部署的自訂工作階段 ID 鍵：***

```properties
spring.ai.chat.client.tool-search-advisor.enabled=true
spring.ai.chat.client.tool-search-advisor.tool-index-type=vector
spring.ai.chat.client.tool-search-advisor.session-id-key-name=tenantId
```

## 延伸閱讀 {#see-also}

- [工具呼叫：擴展至數百個工具](./index.md#scaling-to-hundreds-of-tools) — 概念概述
- [ToolCallingAdvisor](./tool-calling-advisor.md) — 基底類別與繼承的 Builder 選項
- [工具呼叫確認：工具搜尋工具](./confirmation.md#tool-search) — 在需要人員確認的已公開工具上進行暫停
- [智慧工具選取：節省 34–64% 的 Token](https://spring.io/blog/2025/12/11/spring-ai-tool-search-tools-tzolov) (2025 年 12 月) — 效能基準測試與方法論
- [動態工具探索指南](./tool-search-guide.md) — 實作範例