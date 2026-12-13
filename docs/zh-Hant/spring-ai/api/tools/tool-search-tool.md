# 工具搜尋工具 (Tool Search Tool)

隨著 AI 代理 (Agent) 連線到更多服務 — Slack、GitHub、Jira、MCP 伺服器 — 工具庫迅速增長。典型的多伺服器設定可以輕鬆彙整 50+ 個工具，在任何對話開始前就消耗 ***55,000+ 個 Token***。當模型面對 30+ 個名稱相似的工具時，工具選取的準確度也會隨之降低。

`ToolSearchToolCallingAdvisor` 透過將預設的 `ToolCallingAdvisor` 替換為**漸進式工具揭露 (progressive tool disclosure)** 模式的實作來解決此問題：工具定義是按需遞增地向模型公開，而不是預先發送。在 OpenAI、Anthropic 和 Gemini 上的效能基準測試顯示，在保持對龐大工具目錄存取的同時，可實現 ***34–64% 的 Token 縮減*** — 測量數據與方法請參閱 [智慧工具選取部落格文章](https://spring.io/blog/2025/12/11/spring-ai-tool-search-tools-tzolov)。

本頁面是此 Advisor、其 `ToolIndex` 策略、配置以及 Spring Boot 自動配置的參考文件。關於此 Advisor 在更廣泛的工具呼叫架構中的概念定位，請參閱[擴展至數百個工具](./tools.md#scaling-to-hundreds-of-tools)。

## 運作方式 {#how-it-works}

![Tool Search Tool Calling Flow](/spring-ai/tools/spring-ai-tool-search-tool-calling-flow.png)

`ToolSearchToolCallingAdvisor` 繼承了 `ToolCallingAdvisor`，並覆寫了迴圈的初始化與每次迭代的掛鉤 (hooks)。執行階段流程如下：

1. ***建立索引 (Indexing)*** — 在工作階段開始時，所有已註冊的工具都會在配置的 `ToolIndex` 中建立索引。***不會向模型發送任何工具定義。***
2. ***初始請求 (Initial request)*** — 發送給 LLM 的第一個請求僅包含內建的 `toolSearchTool` 定義。
3. ***探索呼叫 (Discovery call)*** — 當模型需要某項功能時，它會透過自然語言查詢呼叫 `toolSearchTool`。
4. ***搜尋與擴展 (Search &amp; expand)*** — `ToolIndex` 尋找符合的工具；其定義會附加至對話中，供下一次迭代使用。
5. ***工具叫用 (Tool invocation)*** — 現在配備了相關定義的模型會發出一般工具呼叫。
6. ***工具執行 (Tool execution)*** — `ToolCallingManager` 執行探索到的工具並傳回其結果。
7. ***回應 (Response)*** — 模型使用工具結果產生最終答案。

已建立索引的工具集的作用域限定於各個工作階段（請參閱[工作階段範圍](#session-scoping)）；並行對話擁有隔離的索引。

## 使用時機 {#when-to-use}

***適合的情境：***

- 向 `ChatClient` 註冊了 10 個以上的工具。
- 工具定義在每個請求中消耗超過 10K 個 Token。
- 彙整工具目錄龐大的多伺服器 MCP 設定。
- 在工具集龐大時出現工具選取準確度問題的徵兆。

***在以下情況下請繼續使用預設的 `ToolCallingAdvisor`：***

- 您的工具庫規模較小（少於 10 個工具）。
- 所有工具在每個工作階段中都頻繁使用。
- 工具定義非常精簡（搜尋往返的開銷會超過節省的 Token）。

## 安裝 {#installation}

使用 Spring Boot starter 獲得最簡單的設定（包含 Lucene 與自動配置）：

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

或者直接使用程式庫進行手動配置：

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

## 快速開始 {#quick-start}

最快的途徑是使用自動配置 — 請參閱下方的 [Spring Boot 自動配置](#spring-boot-auto-configuration)。若要手動裝配：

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

// 3. 註冊至 ChatClient — 工具已建立索引，但不會預先發送給 LLM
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

## 工作階段範圍 {#session-scoping}

`ToolSearchToolCallingAdvisor` 會***針對每個工作階段***為工具建立索引。工作階段 ID 決定了請求可以看到哪個工具索引 — 這實現了多租戶和多對話的隔離。

呼叫者必須在每個請求中提供工作階段 ID。預設情況下，Advisor 會從 Advisor 上下文中的 `MemoryAdvisor.CONVERSATION_ID` 金鑰讀取工作階段 ID：

```java
chatClient.prompt()
    .advisors(a -> a.param(MemoryAdvisor.CONVERSATION_ID, "user-42-session"))
    .user("...")
    .call()
    .content();
```

如果您的應用程式已經在不同的索引鍵下傳遞工作階段識別碼 — 例如 `tenantId` 或 `userId` — 請透過 `sessionIdKeyName(…)`（或對應的屬性）變更查詢鍵：

```java
var advisor = ToolSearchToolCallingAdvisor.builder()
    .toolIndex(toolIndex)
    .sessionIdKeyName("tenantId")
    .build();
```

::: info
如果 Memory Advisor 配置了對話 ID（使用 `SessionAdvisors` 的標準模式，或已棄用的 `MessageChatMemoryAdvisor`），同一個鍵就已經存在於上下文中 — 藉由 Memory 的設定，您即可「免費」獲得工作階段範圍隔離。
:::

## 搜尋策略 {#search-strategies}

`ToolIndex` 介面抽象化了搜尋實作。開箱即用提供了四種策略：

| 策略 | 實作 | 適用情境 |
| --- | --- | --- |
| ***Semantic (語意)*** | `VectorToolIndex` | 自然語言查詢、模糊匹配、新穎詞句表達 — 當呼叫者描述其需求而不是指定工具名稱時 |
| ***Keyword (關鍵字)*** | `LuceneToolIndex` | 精確字詞匹配、快速檢索、已知詞彙 |
| ***Regex (正規表示式)*** | `RegexToolIndex` | 工具名稱模式（例如 `get_*_data`）；無相依性的輕量級預設選項 |
| ***Decision (決策)*** | `DecisionToolIndex` | 從自然語言請求中選取合適的工具，並在皆不適用時拒絕；需要 `DecisionModel` |

### `VectorToolIndex` (語意) {#vector-tool-index}

使用以嵌入 (Embedding) 為基礎的相似度搜尋。最適合呼叫者以自然語言描述其需求時。

```java
@Bean
ToolIndex vectorToolIndex(VectorStore vectorStore) {
    return new VectorToolIndex(vectorStore);
}
```

需要一個 `VectorStore` Bean（例如透過 `spring-ai-starter-vector-store-pgvector`）。工具名稱和描述會在建立索引時產生嵌入；來自 `toolSearchTool` 的查詢會被嵌入，並傳回前 K 個最相符的結果。

### `LuceneToolIndex` (關鍵字) {#lucene-tool-index}

使用 Apache Lucene 進行關鍵字搜尋。速度快，不需要嵌入模型。

```java
@Bean
ToolIndex luceneToolIndex() {
    return new LuceneToolIndex();          // 預設最低分數 0.25
    // return new LuceneToolIndex(0.4f);   // 自訂最低分數閾值
}
```

低於最低分數閾值的命中結果會被無訊息捨棄。提高閾值可提高選取嚴格度；降低閾值則更為寬鬆。

### `RegexToolIndex` (模式) {#regex-tool-index}

對工具名稱使用正規表示式模式匹配。當工具名稱遵循嚴格的命名慣例（例如 `get_*`、`***database***`）時很有用。零額外相依性。

```java
@Bean
ToolIndex regexToolIndex() {
    return new RegexToolIndex();
}
```

當未配置明確的 `tool-index-type` 時的預設索引。

### `DecisionToolIndex` (決策) {#decision-tool-index}

使用[決策模型](../decision.md)來挑選適合請求的工具，而不是匹配關鍵字或嵌入。
最適合請求與工具描述共享字詞很少的情況，或者當傳回「無工具」優於傳回「錯誤工具」時。

關鍵字和向量索引總是傳回最接近的相符項，即使沒有任何工具可以處理該請求。
`DecisionToolIndex` 則可以傳回空結果。
在每次搜尋中，它會在單次呼叫中向模型提出兩個問題：

- 哪一個工具最符合請求？
- 是否有任何工具符合請求？

如果模型對第二個答案的信心低於適用性閾值，則搜尋不會傳回任何工具。

```java
@Bean
ToolIndex decisionToolIndex(DecisionModel decisionModel) {
    return DecisionToolIndex.builder(decisionModel)
            .applicabilityThreshold(0.5)   // 模型對某個工具符合請求所需的信心程度
            .minimumRelevance(0.0)         // 捨棄機率較低的工具
            .build();
}
```

| Builder 方法 | 預設值 | 說明 |
| --- | --- | --- |
| `applicabilityThreshold(double)` | `0.5` | 模型對於至少有一個工具符合的信心程度。低於此值時，不傳回任何工具。當呼叫錯誤工具比不呼叫工具更糟時，請提高此值。 |
| `minimumRelevance(double)` | `0.0` | 工具被傳回所需的最低機率。設定為 0 時，模型給予大於 0 之機率的所有工具都會被傳回。 |
| `options(DecisionOptions)` | 模型的預設值 | 每次呼叫模型時發送的選項，例如模型名稱。 |

每個傳回的工具都會將模型賦予它的機率作為其 `relevanceScore()`。
模型挑選的工具會排在第一位，除非其機率低於 `minimumRelevance`，否則都會被傳回。
其他工具按機率排序緊隨其後，且只有機率大於 0 的工具才會被傳回。
因此，明確清晰的請求傳回的工具數量通常會少於 `maxResults`（預設為 10）。

例如，「bill Acme Corp for last month」會找到 `createInvoice`，即使兩者沒有任何共同詞彙；而「what is the capital of Peru」則不會傳回任何工具。

其他需要了解的事項：

- 請求中的 `categoryFilter` 會將搜尋限制在名稱或描述包含該分類的工具上，當沒有工具匹配時會被忽略。
- 當工作階段中只有一個工具時，模型僅會被詢問該工具是否符合，該機率即成為其分數。
- 未知或空白的工作階段將在不呼叫模型的情況下傳回無工具。
- 如果模型拒絕回答，則不傳回任何工具。

工作階段中的所有工具都會在每次搜尋時發送給模型。
這在數十個工具的情況下運作良好，但提示詞會隨著新增的工具而膨脹。
若有數百個工具，請先使用成本較低的索引（例如 `VectorToolIndex`）建立候選清單，並讓 `DecisionToolIndex` 從候選清單中進行選擇。

## 配置 {#configuration}

`ToolSearchToolCallingAdvisor.Builder` 繼承了 `ToolCallingAdvisor.Builder` 並新增了搜尋特定的選項。繼承的設定請參閱 [ToolCallingAdvisor Builder 選項](./tool-calling-advisor.md#builder-options)。

| 選項 | 說明 | 預設值 |
| --- | --- | --- |
| `toolIndex(ToolIndex)` | 要使用的搜尋實作。 | ***必要*** |
| `maxResults(Integer)` | 每次 `toolSearchTool` 呼叫傳回的最大工具參考數量。當為 `null` 時，由 LLM 決定（內建工具描述提示為 5）。 | `null` |
| `systemMessageSuffix(String)` | 附加到系統訊息的自訂提示詞後綴，用於指導模型如何使用 `toolSearchTool`。 | 內建範本（請參閱 `DEFAULT_SYSTEM_PROMPT_SUFFIX.md`） |
| `referenceToolNameAccumulation(boolean)` | 當為 `true` 時，會累積並注入所有先前 `toolSearchTool` 呼叫所探索到的工具名稱。當為 `false` 時，僅使用最近一輪的結果（包含該輪內的所有平行 `toolSearchTool` 呼叫）。 | `true` |
| `sessionIdKeyName(String)` | 用於查詢對話/工作階段 ID 的 Advisor 上下文索引鍵。 | `MemoryAdvisor.CONVERSATION_ID` |
| `evictionStrategy(ToolIndexEvictionStrategy)` | 決定何時釋放工作階段工具索引。請參閱[索引逐出](#index-eviction)。 | `LruEvictionStrategy(1000)` |

## `ToolIndex` API {#tool-index-api}

`ToolIndex` 介面及其伴隨型別（`ToolSearchRequest`、`ToolSearchResponse`、`ToolReference`）位於 `org.springframework.ai.tool.toolsearch` 套件下的 `spring-ai-tool-search-tool` 模組中。內建的實作（`LuceneToolIndex`、`VectorToolIndex`、`RegexToolIndex`）也位於此模組中。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-tool-search-tool</artifactId>
</dependency>
```

```java
public interface ToolIndex {

    void indexTool(String sessionId, ToolReference toolReference);

    /** 預設實作會對 indexTool 進行迴圈呼叫。 */
    void indexTools(String sessionId, List<ToolReference> toolReferences);

    ToolSearchResponse search(ToolSearchRequest request);

    void clearIndex(String sessionId);
}
```

每個操作的作用域均由 `sessionId` 限定。當您需要自訂搜尋策略時（例如具有基於角色篩選的資料庫後端目錄，或快取的遠端工具註冊表），請直接實作 `ToolIndex`。

## 索引逐出 {#index-eviction}

個別工作階段的工具索引會消耗記憶體。`ToolIndexEvictionStrategy` 決定何時釋放它們。

預設情況下（`LruEvictionStrategy(1000)`），最多保留 1,000 個作用中的工作階段，一旦超過上限，就會逐出最近最少使用 (LRU) 的工作階段。呼叫 `advisor.evictSession(sessionId)` 可主動釋放工作階段（例如在登出時）。

逐出評估是在每次請求時延遲執行的 — 不需要背景工作執行緒。

提供了五種內建策略：

| 策略 | 行為 |
| --- | --- |
| `LruEvictionStrategy(maxSessions)` (***預設***) | 一旦作用中的工作階段數量超過 `maxSessions`，即逐出最近最少使用的工作階段。 |
| `NeverEvictStrategy.INSTANCE` | 絕不自動逐出；索引將持續保留，直到明確呼叫 `evictSession()`。 |
| `AlwaysEvictStrategy.INSTANCE` | 在每次請求前清除工作階段的索引，強迫每輪都進行完整重新索引。適用於測試或工具集在每次請求時都會變更的情況。 |
| `TtlEvictionStrategy(duration)` | 逐出最後存取時間超過指定 TTL 的工作階段。 |
| `CompositeEvictionStrategy(strategies…)` | 委派給多個策略；若***任一***委派策略要求逐出，即逐出該工作階段。 |

```java
// 預設：1000 個工作階段的 LRU 上限 — 無需額外配置
var advisor = ToolSearchToolCallingAdvisor.builder()
    .toolIndex(toolIndex)
    .build();

// 永不逐出 — 自行管理工作階段生命週期
var advisor = ToolSearchToolCallingAdvisor.builder()
    .toolIndex(toolIndex)
    .evictionStrategy(NeverEvictStrategy.INSTANCE)
    .build();

// 總是逐出 — 每次請求都重新建立索引（適用於測試）
var advisor = ToolSearchToolCallingAdvisor.builder()
    .toolIndex(toolIndex)
    .evictionStrategy(AlwaysEvictStrategy.INSTANCE)
    .build();

// 具有自訂上限的 LRU
var advisor = ToolSearchToolCallingAdvisor.builder()
    .toolIndex(toolIndex)
    .evictionStrategy(new LruEvictionStrategy(200))
    .build();

// 逐出閒置超過 30 分鐘的工作階段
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

`spring-ai-starter-tool-search-advisor` starter 提供零樣板程式碼的設定。只需透過單一屬性啟用：

```properties
spring.ai.chat.client.tool-search-advisor.enabled=true
```

啟用後，自動配置將會：

- 註冊一個型別為 `ToolCallingAdvisor.Builder<?>` 的 `ToolSearchToolCallingAdvisor.Builder` Bean。由於預設 Builder 上存在 `@ConditionalOnMissingBean` 防護，這會以透明的方式取代預設的 `ToolCallingAdvisor` — 無需對 `ChatClient` 進行任何程式碼變更。有關底層機制的說明，請參閱[自訂 ToolAdvisor：自動配置整合](./tools.md#custom-tool-advisor-autoconfig)。
- 自動註冊 `ToolIndex` Bean，除非您的應用程式明確宣告了一個。

### `ToolIndex` 自動選取 {#tool-index-auto-selection}

設定 `spring.ai.chat.client.tool-search-advisor.tool-index-type` 以選取實作：

| 值 | 實作 | 需求條件 |
| --- | --- | --- |
| `regex` (***預設***) | `RegexToolIndex` | 無額外相依性 |
| `lucene` | `LuceneToolIndex` | 類別路徑 (classpath) 上有 `org.apache.lucene:lucene-core`（已隨附於 starter 中） |
| `vector` | `VectorToolIndex` | 應用程式上下文中有 `VectorStore` Bean |
| `decision` | `DecisionToolIndex` | 應用程式上下文中有 `DecisionModel` Bean |

由應用程式宣告的自訂 `ToolIndex` Bean 始終具有優先權 — `@ConditionalOnMissingBean` 會略過自動配置的 Bean。

### 配置屬性參考 {#properties-reference}

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `spring.ai.chat.client.tool-search-advisor.enabled` | 啟用此 Advisor。為 `true` 時取代預設的 `ToolCallingAdvisor`。 | `false` |
| `spring.ai.chat.client.tool-search-advisor.tool-index-type` | `ToolIndex` 實作：`regex`、`lucene`、`vector` 或 `decision`。 | `regex` |
| `spring.ai.chat.client.tool-search-advisor.max-results` | 每次搜尋呼叫傳回的最大工具參考數量。`null` 使用內建預設值。 | `null` |
| `spring.ai.chat.client.tool-search-advisor.system-message-suffix` | 附加到系統訊息的自訂提示詞後綴。`null` 使用內建範本。 | `null` |
| `spring.ai.chat.client.tool-search-advisor.reference-tool-name-accumulation` | 當為 `true` 時，累積所有搜尋輪次的工具名稱；當為 `false` 時，僅保留最近一輪（包含該輪內的所有平行呼叫）。 | `true` |
| `spring.ai.chat.client.tool-search-advisor.session-id-key-name` | 攜帶對話/工作階段 ID 的 Advisor 上下文金鑰。 | `chat_memory_conversation_id` |
| `spring.ai.chat.client.tool-search-advisor.advisor-order` | 此 Advisor 在 Advisor 鏈中的位置。 | `HIGHEST_PRECEDENCE + 300` |
| `spring.ai.chat.client.tool-search-advisor.eviction.lru-max-sessions` | LRU 逐出策略保留的最大作用中工作階段數量。 | `1000` |
| `spring.ai.chat.client.tool-search-advisor.eviction.ttl` | 閒置工作階段的 TTL。設定後，將使用複合式 LRU+TTL 策略。接受 `java.time.Duration` 字串（例如 `30m`、`1h`）。 | `null` |
| `spring.ai.chat.client.tool-search-advisor.lucene.min-score-threshold` | 納入命中的最低 Lucene 分數。於 `tool-index-type=lucene` 時套用。 | `0.25` |
| `spring.ai.chat.client.tool-search-advisor.decision.applicability-threshold` | 在傳回任何工具之前，決策模型對於至少有一個工具符合請求所需的信心程度。於 `tool-index-type=decision` 時套用。 | `0.5` |
| `spring.ai.chat.client.tool-search-advisor.decision.minimum-relevance` | 工具被傳回所需的最低機率。於 `tool-index-type=decision` 時套用。 | `0.0` |

### 範例配置 {#example-configurations}

***Lucene 搭配自訂閾值與 TTL 逐出：***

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

***僅在模型確信符合時才傳回工具的決策索引（需要 `DecisionModel` Bean）：***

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

## 相關參考 {#see-also}

- [工具呼叫：擴展至數百個工具](./tools.md#scaling-to-hundreds-of-tools) — 概念概述
- [ToolCallingAdvisor](./tool-calling-advisor.md) — 基底類別與繼承的 Builder 選項
- [工具呼叫確認：工具搜尋工具](./tool-call-confirmation.md#tool-search) — 在需要人員確認的已揭露工具上暫停
- [智慧工具選取：節省 34–64% Token](https://spring.io/blog/2025/12/11/spring-ai-tool-search-tools-tzolov) (2025 年 12 月) — 效能基準測試與方法論
- [動態工具探索指南](../../guides/dynamic-tool-search.md) — 實作範例