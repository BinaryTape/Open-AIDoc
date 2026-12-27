# 工具搜索工具

随着 AI Agent 连接到更多服务——Slack、GitHub、Jira、MCP 服务器——工具库迅速膨胀。
典型的多服务器设置可以轻松聚合 50 多个工具，在任何对话开始前就消耗 ***55,000 多个 Token***。
当模型面对 30 多个名称相似的工具时，工具选择的准确率也会下降。

`ToolSearchToolCallingAdvisor` 通过将默认的 `ToolCallingAdvisor` 替换为**渐进式工具披露 (progressive tool disclosure)** 模式的实现来解决此问题：工具定义按需、增量地向模型公开，而不是预先一次性全部发送。
在 OpenAI、Anthropic 和 Gemini 上的基准测试显示，在保持对庞大工具目录访问能力的同时，***Token 消耗减少了 34–64%***——有关评测数据和方法论，请参阅[智能工具选择博客文章](https://spring.io/blog/2025/12/11/spring-ai-tool-search-tools-tzolov)。

本页是该 Advisor、其 `ToolIndex` 策略、配置以及 Spring Boot 自动配置的参考文档。
关于该 Advisor 在更广泛的工具调用架构中的概念定位，请参阅[扩展到数百个工具](./index.md#scaling-to-hundreds-of-tools)。

## 工作原理 {#how-it-works}

![工具搜索工具调用流程](/spring-ai/tools/spring-ai-tool-search-tool-calling-flow.png)

`ToolSearchToolCallingAdvisor` 继承自 `ToolCallingAdvisor`，并重写了循环的初始化钩子和每次迭代钩子。
其运行时流程如下：

1. ***索引建立*** — 请求中的工具会被索引到配置的 `ToolIndex` 中，每个会话仅执行一次；仅当工具集发生更改时才会重新索引。
   ***不会向模型发送任何工具定义。***
2. ***初始请求*** — 发送给 LLM 的第一个请求仅包含内置的 `toolSearchTool` 定义。
3. ***发现调用*** — 当模型需要某种能力时，它会使用自然语言查询调用 `toolSearchTool`。
4. ***搜索与扩展*** — `ToolIndex` 查找匹配的工具；它们的定义将被添加到下一个请求的工具列表中。
5. ***工具调用*** — 模型在获取到相关定义后，发起正常的工具调用。
6. ***工具执行*** — `ToolCallingManager` 执行发现的工具并返回其结果。
7. ***响应*** — 模型使用工具返回的结果生成最终回答。

索引的工具集的作用域限定在每个会话内（参见[会话作用域](#session-scoping)）；并发对话拥有相互隔离的索引。

## 适用场景 {#when-to-use}

***非常适合：***

- 向 `ChatClient` 注册了 10 个以上的工具。
- 工具定义每次请求消耗超过 10K Token。
- 聚合工具目录非常庞大的多服务器 MCP 设置。
- 在大型工具集下出现工具选择准确率下降的情况。

***建议继续使用默认的 `ToolCallingAdvisor` 的场景：***

- 工具库较小（10 个工具以下）。
- 所有工具在每个会话中都频繁使用。
- 工具定义非常紧凑（搜索带来的往返开销将超过节省的 Token 收益）。

## 安装 {#installation}

使用 Spring Boot starter 可以获得最简便的配置体验（包含 Lucene 和自动配置）：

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

或者直接使用该库进行手动配置：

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

## 快速入门 {#quick-start}

最快捷的方法是使用自动配置——请参阅下方的 [Spring Boot 自动配置](#spring-boot-auto-configuration)。
手动装配示例：

```java
// 1. 配置 ToolIndex（语义、关键字或正则表达式）
@Bean
ToolIndex toolIndex(VectorStore vectorStore) {
    return new VectorToolIndex(vectorStore);
}

// 2. 构建 advisor
var toolSearchAdvisor = ToolSearchToolCallingAdvisor.builder()
    .toolIndex(toolIndex)
    .maxResults(5)
    .build();

// 3. 注册到 ChatClient — 工具已被索引，但不会预先发送给 LLM
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultTools(new MyTools())
    .defaultAdvisors(toolSearchAdvisor)
    .build();

// 4. 发起请求 — 通过 advisor 上下文提供会话 ID
String answer = chatClient.prompt("Help me plan what to wear today in Amsterdam")
    .advisors(a -> a.param(MemoryAdvisor.CONVERSATION_ID, "user-42-session"))
    .call()
    .content();
```

## 会话作用域 {#session-scoping}

`ToolSearchToolCallingAdvisor` 会***按会话***索引工具。
会话 ID 决定了请求能看到哪一个工具索引——这实现了多租户和多对话之间的隔离。

调用方必须在每次请求时提供会话 ID。
默认情况下，该 advisor 会从 advisor 上下文中的 `MemoryAdvisor.CONVERSATION_ID` 键读取会话 ID：

```java
chatClient.prompt()
    .advisors(a -> a.param(MemoryAdvisor.CONVERSATION_ID, "user-42-session"))
    .user("...")
    .call()
    .content();
```

如果应用程序已经在其他键（例如 `tenantId` 或 `userId`）下传递了会话标识符，可以通过 `sessionIdKeyName(…)`（或对应的配置属性）更改查找键：

```java
var advisor = ToolSearchToolCallingAdvisor.builder()
    .toolIndex(toolIndex)
    .sessionIdKeyName("tenantId")
    .build();
```

::: info
如果配置了带对话 ID 的 Memory Advisor（`SessionAdvisors` 的标准模式，或已弃用的 `MessageChatMemoryAdvisor`），相同的键已存在于上下文中——凭借 Memory 配置，即可“顺带”获得会话作用域隔离。
:::

## 搜索策略 {#search-strategies}

`ToolIndex` 接口对搜索实现进行了抽象。
开箱即用提供了四种策略：

| 策略 | 实现 | 最适合 |
| --- | --- | --- |
| ***语义 (Semantic)*** | `VectorToolIndex` | 自然语言查询、模糊匹配、新颖措辞——调用方描述其需求而非工具名称时 |
| ***关键字 (Keyword)*** | `LuceneToolIndex` | 精确词项匹配、快速检索、已知词汇 |
| ***正则表达式 (Regex)*** | `RegexToolIndex` | 查询中的单词在工具名称和描述中匹配；轻量级默认策略，无额外依赖 |
| ***决策 (Decision)*** | `DecisionToolIndex` | 从自然语言请求中挑选合适的工具，并在没有适用工具时予以拒绝；需要 `DecisionModel` |

### `VectorToolIndex`（语义） {#vector-tool-index}

使用基于嵌入的相似度搜索。
最适合调用方使用自然语言描述其需求的场景。

```java
@Bean
ToolIndex vectorToolIndex(VectorStore vectorStore) {
    return new VectorToolIndex(vectorStore);
}
```

需要一个 `VectorStore` Bean（例如通过 `spring-ai-starter-vector-store-pgvector`）。
工具描述在索引时会被向量化嵌入（名称作为元数据存储），匹配项需要至少达到 0.2 的相似度；来自 `toolSearchTool` 的查询会被向量化，并返回 Top-K 匹配项。

### `LuceneToolIndex`（关键字） {#lucene-tool-index}

使用 Apache Lucene 进行基于关键字的搜索。
速度快，不需要嵌入模型。

```java
@Bean
ToolIndex luceneToolIndex() {
    return new LuceneToolIndex();          // 默认最低得分为 0.25
    // return new LuceneToolIndex(0.4f);   // 自定义最低得分阈值
}
```

低于最低得分阈值的命中结果将被静默丢弃。
提高阈值以增加筛选严格度；降低阈值以放宽筛选条件。

### `RegexToolIndex`（模式匹配） {#regex-tool-index}

将搜索查询拆分为单词，去除停用词，并在工具名称和描述中不区分大小写地匹配这些单词，工具名称匹配的权重更高。
零额外依赖项。

```java
@Bean
ToolIndex regexToolIndex() {
    return new RegexToolIndex();
}
```

未显式配置 `tool-index-type` 时的默认索引。

### `DecisionToolIndex`（决策） {#decision-tool-index}

使用[决策模型](../models/decision.md)来选择适合请求的工具，而不是匹配关键字或嵌入向量。
最适合请求与工具描述共用词汇较少，或者返回“无工具”优于返回“错误工具”的场景。

关键字索引和向量索引总是返回最接近的匹配项，即使没有任何工具能够处理该请求也是如此。
`DecisionToolIndex` 可以返回空结果。
每次搜索时，它会在单次调用中向模型询问两个问题：

- 哪个工具最适合该请求？
- 是否有任何工具完全适合该请求？

如果模型对第二个问题的置信度低于适用性阈值，搜索将不返回任何工具。

```java
@Bean
ToolIndex decisionToolIndex(DecisionModel decisionModel) {
    return DecisionToolIndex.builder(decisionModel)
            .applicabilityThreshold(0.5)   // 模型确信某个工具适用的置信度阈值
            .minimumRelevance(0.0)         // 丢弃概率较低的工具
            .build();
}
```

| Builder 方法 | 默认值 | 描述 |
| --- | --- | --- |
| `applicabilityThreshold(double)` | `0.5` | 模型确信至少有一个工具适用的置信度。低于该值时不返回任何工具。当调用错误工具的后果比不调用任何工具更严重时，可提高此值。 |
| `minimumRelevance(double)` | `0.0` | 工具被返回所需的最低概率。设置为零时，模型赋予概率大于零的所有工具都将被返回。 |
| `options(DecisionOptions)` | 模型的默认设置 | 随每次模型调用发送的选项，例如模型名称。 |

每个返回的工具都包含模型赋予它的概率作为 `relevanceScore()`。
模型选中的工具排在第一位，除非其概率低于 `minimumRelevance`，否则都会被返回。
其他工具按概率降序排列，仅返回概率大于零的工具。
因此，明确的请求通常返回的工具数量少于 `maxResults`（默认为 10）。

例如，“bill Acme Corp for last month（为 Acme 公司结算上月账单）”即使与工具没有共享单词，也能找到 `createInvoice`；而“what is the capital of Peru（秘鲁的首都是哪里）”则不会返回任何工具。

其他须知事项：

- 请求中的 `categoryFilter` 会将搜索限制在名称或描述包含该分类的工具中，当没有工具匹配时该过滤器会被忽略。
- 当会话中只有一个工具时，仅会向模型询问该工具是否合适，该概率即成为其得分。
- 未知或空的会话不会调用模型，直接返回空工具列表。
- 如果模型拒绝回答，则不返回任何工具。

会话中的所有工具都会在每次搜索时发送给模型。
这对于数十个工具效果良好，但提示词会随着添加的工具增多而膨胀。
面对数百个工具时，可先使用较轻量的索引（例如 `VectorToolIndex`）生成候选短名单，然后让 `DecisionToolIndex` 从短名单中进行选择。

## 配置 {#configuration}

`ToolSearchToolCallingAdvisor.Builder` 继承自 `ToolCallingAdvisor.Builder` 并添加了搜索特有的选项。
继承的设置项请参阅 [ToolCallingAdvisor Builder 选项](./tool-calling-advisor.md#builder-options)。

| 选项 | 描述 | 默认值 |
| --- | --- | --- |
| `toolIndex(ToolIndex)` | 要使用的搜索实现。 | ***必需*** |
| `maxResults(Integer)` | 每次 `toolSearchTool` 调用返回的最大工具引用数。为 `null` 时，模型可以传递限制；如果模型未传递，索引最多返回 10 个。 | `null` |
| `systemMessageSuffix(String)` | 附加到系统消息末尾的自定义提示词后缀，用于指导模型如何使用 `toolSearchTool`。 | 内置模板（参见 `DEFAULT_SYSTEM_PROMPT_SUFFIX.md`） |
| `referenceToolNameAccumulation(boolean)` | 为 `true` 时，累积并注入所有历史 `toolSearchTool` 调用中发现的工具名称。为 `false` 时，仅使用最近一轮的结果（包括该轮次内的所有并行 `toolSearchTool` 调用）。 | `true` |
| `sessionIdKeyName(String)` | 用于查找对话/会话 ID 的 advisor 上下文键。 | `MemoryAdvisor.CONVERSATION_ID` |
| `evictionStrategy(ToolIndexEvictionStrategy)` | 决定何时释放会话工具索引。参见[索引逐出](#index-eviction)。 | `LruEvictionStrategy(1000)` |

## `ToolIndex` API {#tool-index-api}

`ToolIndex` 接口及其关联类型（`ToolSearchRequest`、`ToolSearchResponse`、`ToolReference`）位于 `spring-ai-tool-search-tool` 模块的 `org.springframework.ai.tool.toolsearch` 包下。
内置实现（`LuceneToolIndex`、`VectorToolIndex`、`RegexToolIndex`、`DecisionToolIndex`）也位于该模块中。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-tool-search-tool</artifactId>
</dependency>
```

```java
public interface ToolIndex {

    void indexTool(String sessionId, ToolReference toolReference);

    /** 默认实现循环调用 indexTool。 */
    default void indexTools(String sessionId, List<ToolReference> toolReferences) { ... }

    ToolSearchResponse search(ToolSearchRequest request);

    void clearIndex(String sessionId);
}
```

每个操作的作用域都由 `sessionId` 限定。
当需要自定义搜索策略时，可以直接实现 `ToolIndex`——例如基于数据库且带有基于角色的过滤的目录，或是带缓存的远程工具注册中心。

## 索引逐出 {#index-eviction}

每个会话的工具索引都会占用内存。
`ToolIndexEvictionStrategy` 决定何时释放它们。

默认情况下（`LruEvictionStrategy(1000)`），最多保留 1,000 个活跃会话，超出上限后将逐出最近最少使用的会话。
可以调用 `advisor.evictSession(sessionId)` 显式提前释放会话（例如在用户注销时）。

逐出评估在每次请求时延迟执行——无需后台线程。

提供了五种内置策略：

| 策略 | 行为 |
| --- | --- |
| `LruEvictionStrategy(maxSessions)`（***默认***） | 当活跃会话数超过 `maxSessions` 时，逐出最近最少使用的会话。 |
| `NeverEvictStrategy.INSTANCE` | 从不自动逐出；索引将一直保留，直到显式调用 `evictSession()`。 |
| `AlwaysEvictStrategy.INSTANCE` | 在每次请求前清空会话索引，强制每轮对话完全重新索引。适用于测试或工具集在每次请求时都会变化的场景。 |
| `TtlEvictionStrategy(duration)` | 逐出最后访问时间超过给定 TTL 的会话。 |
| `CompositeEvictionStrategy(strategies…)` | 委托给多个策略；只要***任一***委托策略要求逐出，就会逐出会话。 |

```java
// 默认：1000 个会话的 LRU 上限 — 无需额外配置
var advisor = ToolSearchToolCallingAdvisor.builder()
    .toolIndex(toolIndex)
    .build();

// 从不逐出 — 自行管理会话生命周期
var advisor = ToolSearchToolCallingAdvisor.builder()
    .toolIndex(toolIndex)
    .evictionStrategy(NeverEvictStrategy.INSTANCE)
    .build();

// 总是逐出 — 每次请求重新索引（适用于测试）
var advisor = ToolSearchToolCallingAdvisor.builder()
    .toolIndex(toolIndex)
    .evictionStrategy(AlwaysEvictStrategy.INSTANCE)
    .build();

// 具有自定义上限的 LRU
var advisor = ToolSearchToolCallingAdvisor.builder()
    .toolIndex(toolIndex)
    .evictionStrategy(new LruEvictionStrategy(200))
    .build();

// 逐出空闲超过 30 分钟的会话
var advisor = ToolSearchToolCallingAdvisor.builder()
    .toolIndex(toolIndex)
    .evictionStrategy(new TtlEvictionStrategy(Duration.ofMinutes(30)))
    .build();

// 组合策略：TTL + LRU 上限
var advisor = ToolSearchToolCallingAdvisor.builder()
    .toolIndex(toolIndex)
    .evictionStrategy(new CompositeEvictionStrategy(
        new TtlEvictionStrategy(Duration.ofMinutes(30)),
        new LruEvictionStrategy(200)))
    .build();
```

## Spring Boot 自动配置 {#spring-boot-auto-configuration}

`spring-ai-starter-tool-search-advisor` starter 提供了零模板代码设置。
只需配置单个属性即可启用：

```properties
spring.ai.chat.client.tool-search-advisor.enabled=true
```

启用后，自动配置将执行以下操作：

- 注册一个类型为 `ToolCallingAdvisor.Builder<?>` 的 `ToolSearchToolCallingAdvisor.Builder` Bean。
  得益于默认 builder 上的 `@ConditionalOnMissingBean` 防护，这将无缝替换默认的 `ToolCallingAdvisor`——无需修改 `ChatClient` 代码。
  底层机制请参阅[自定义 ToolAdvisor：自动配置集成](./loop.md#custom-tool-advisor-autoconfig)。
- 自动注册一个 `ToolIndex` Bean，除非应用程序已显式声明了一个。

### `ToolIndex` 自动选择 {#tool-index-auto-selection}

设置 `spring.ai.chat.client.tool-search-advisor.tool-index-type` 以选择具体实现：

| 值 | 实现 | 要求 |
| --- | --- | --- |
| `regex`（***默认***） | `RegexToolIndex` | 无额外依赖项 |
| `lucene` | `LuceneToolIndex` | 类路径中存在 `org.apache.lucene:lucene-core`（已打包在 starter 中） |
| `vector` | `VectorToolIndex` | 应用程序上下文中存在 `VectorStore` Bean |
| `decision` | `DecisionToolIndex` | 应用程序上下文中存在 `DecisionModel` Bean |

应用程序声明的自定义 `ToolIndex` Bean 始终具有更高优先级——`@ConditionalOnMissingBean` 会跳过自动配置的 Bean。

### 配置属性参考 {#properties-reference}

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `spring.ai.chat.client.tool-search-advisor.enabled` | 启用该 advisor。为 `true` 时替换默认的 `ToolCallingAdvisor`。 | `false` |
| `spring.ai.chat.client.tool-search-advisor.tool-index-type` | `ToolIndex` 实现方式：`regex`、`lucene`、`vector` 或 `decision`。 | `regex` |
| `spring.ai.chat.client.tool-search-advisor.max-results` | 每次搜索调用返回的最大工具引用数。`null` 表示使用内置默认值。 | `null` |
| `spring.ai.chat.client.tool-search-advisor.system-message-suffix` | 附加到系统消息末尾的自定义提示词后缀。`null` 表示使用内置模板。 | `null` |
| `spring.ai.chat.client.tool-search-advisor.reference-tool-name-accumulation` | 为 `true` 时，累积所有搜索轮次中的工具名称；为 `false` 时，仅保留最近一轮（包含该轮次内的所有并行调用）。 | `true` |
| `spring.ai.chat.client.tool-search-advisor.session-id-key-name` | 携带对话/会话 ID 的 advisor 上下文键。 | `chat_memory_conversation_id` |
| `spring.ai.chat.client.tool-search-advisor.advisor-order` | 该 advisor 在 advisor 链中的位置顺序。 | `HIGHEST_PRECEDENCE + 300` |
| `spring.ai.chat.client.tool-search-advisor.eviction.lru-max-sessions` | LRU 逐出策略保留的最大活跃会话数。 | `1000` |
| `spring.ai.chat.client.tool-search-advisor.eviction.ttl` | 空闲会话的 TTL。设置后将使用复合 LRU+TTL 策略。接受 `java.time.Duration` 字符串（例如 `30m`、`1h`）。 | `null` |
| `spring.ai.chat.client.tool-search-advisor.lucene.min-score-threshold` | 纳入命中结果所需的最低 Lucene 得分。在 `tool-index-type=lucene` 时生效。 | `0.25` |
| `spring.ai.chat.client.tool-search-advisor.decision.applicability-threshold` | 在返回任何工具之前，决策模型确信至少有一个工具适用所需的置信度。在 `tool-index-type=decision` 时生效。 | `0.5` |
| `spring.ai.chat.client.tool-search-advisor.decision.minimum-relevance` | 工具被返回所需的最低概率。在 `tool-index-type=decision` 时生效。 | `0.0` |

### 配置示例 {#example-configurations}

***使用自定义阈值和 TTL 逐出的 Lucene：***

```properties
spring.ai.chat.client.tool-search-advisor.enabled=true
spring.ai.chat.client.tool-search-advisor.tool-index-type=lucene
spring.ai.chat.client.tool-search-advisor.lucene.min-score-threshold=0.4
spring.ai.chat.client.tool-search-advisor.eviction.ttl=30m
```

***向量搜索（需要 `VectorStore` Bean）：***

```properties
spring.ai.chat.client.tool-search-advisor.enabled=true
spring.ai.chat.client.tool-search-advisor.tool-index-type=vector
```

***仅在模型确信存在适用工具时才返回工具的决策索引（需要 `DecisionModel` Bean）：***

```properties
spring.ai.chat.client.tool-search-advisor.enabled=true
spring.ai.chat.client.tool-search-advisor.tool-index-type=decision
spring.ai.chat.client.tool-search-advisor.decision.applicability-threshold=0.7
```

***多租户部署下的自定义会话 ID 键：***

```properties
spring.ai.chat.client.tool-search-advisor.enabled=true
spring.ai.chat.client.tool-search-advisor.tool-index-type=vector
spring.ai.chat.client.tool-search-advisor.session-id-key-name=tenantId
```

## 相关参考 {#see-also}

- [工具调用：扩展到数百个工具](./index.md#scaling-to-hundreds-of-tools) — 概念概述
- [ToolCallingAdvisor](./tool-calling-advisor.md) — 基类及继承的 builder 选项
- [工具调用确认：工具搜索工具](./confirmation.md#tool-search) — 在披露需要人工确认的工具时暂停
- [智能工具选择：节省 34–64% Token](https://spring.io/blog/2025/12/11/spring-ai-tool-search-tools-tzolov)（2025 年 12 月）— 基准测试与方法论
- [动态工具发现指南](./tool-search-guide.md) — 实践案例指南