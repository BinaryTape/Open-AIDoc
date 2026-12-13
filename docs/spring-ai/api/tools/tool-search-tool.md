# 工具搜索工具 (Tool Search Tool)

随着 AI Agent 连接到越来越多的服务（如 Slack、GitHub、Jira、MCP 服务器），工具库迅速膨胀。典型的多服务器架构很容易聚合超过 50 个工具，在任何对话开始前就会消耗 ***55,000+ 个 token***。当模型面对 30 多个命名相似的工具时，工具选择的准确率也会明显下降。

`ToolSearchToolCallingAdvisor` 解决了这一问题，它取代了默认的 `ToolCallingAdvisor`，并实现了**渐进式工具公开 (progressive tool disclosure)** 模式：工具定义会按需增量公开给模型，而不是预先一次性全部发送。针对 OpenAI、Anthropic 和 Gemini 的基准测试显示，在保持可访问大型工具目录的同时，该模式可实现 ***34–64% 的 token 缩减*** —— 测试结果与方法详见 [智能工具选择博客文章](https://spring.io/blog/2025/12/11/spring-ai-tool-search-tools-tzolov)。

本页面是该 Advisor、其 `ToolIndex` 策略、配置以及 Spring Boot 自动配置的参考文档。关于该 Advisor 在更广泛的工具调用架构中的概念定位，请参阅[扩展至数百个工具](./tools.md#scaling-to-hundreds-of-tools)。

## 工作原理 {#how-it-works}

![Tool Search Tool 调用流程](/spring-ai/tools/spring-ai-tool-search-tool-calling-flow.png)

`ToolSearchToolCallingAdvisor` 继承自 `ToolCallingAdvisor`，并重写了循环的初始化以及单次迭代的生命周期钩子。运行时流程如下：

1. ***索引编制 (Indexing)*** —— 在会话开始时，所有已注册的工具都会被编入配置的 `ToolIndex` 中。***此时不会向模型发送任何工具定义。***
2. ***初始请求 (Initial request)*** —— 发送给大语言模型 (LLM) 的第一个请求仅包含内置的 `toolSearchTool` 定义。
3. ***发现调用 (Discovery call)*** —— 当模型需要某项功能时，它会使用自然语言查询调用 `toolSearchTool`。
4. ***搜索与扩展 (Search &amp; expand)*** —— `ToolIndex` 查找匹配的工具；它们的定义会被追加到对话中，供下一次迭代使用。
5. ***工具调用 (Tool invocation)*** —— 模型此时已掌握相关定义，随即发起正常的工具调用。
6. ***工具执行 (Tool execution)*** —— `ToolCallingManager` 执行发现的工具并返回其结果。
7. ***响应 (Response)*** —— 模型利用工具执行结果生成最终答案。

索引的工具集的作用域为单个会话（参见[会话作用域](#session-scoping)）；并发对话之间拥有相互隔离的索引。

## 适用场景 {#when-to-use}

***适用场景：***

- 在 `ChatClient` 中注册了 10 个以上的工具。
- 每次请求中工具定义消耗超过 10,000 个 token。
- 聚合工具目录庞大的多服务器 MCP 配置。
- 工具数量较多时出现工具选择准确率下降的问题。

***在以下情况下请继续使用默认的 `ToolCallingAdvisor`：***

- 工具库较小（10 个工具以下）。
- 所有工具在每次会话中都频繁使用。
- 工具定义非常紧凑（搜索带来的往返开销将超过节省的 token）。

## 安装 {#installation}

使用 Spring Boot starter 是最简单的配置方式（包含 Lucene 和自动配置）：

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

或者直接引入该库以进行手动配置：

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

最快捷的途径是使用自动配置 —— 参见下方的 [Spring Boot 自动配置](#spring-boot-auto-configuration)。对于手动装配：

```java
// 1. 配置一个 ToolIndex（语义、关键字或正则表达式）
@Bean
ToolIndex toolIndex(VectorStore vectorStore) {
    return new VectorToolIndex(vectorStore);
}

// 2. 构建 Advisor
var toolSearchAdvisor = ToolSearchToolCallingAdvisor.builder()
    .toolIndex(toolIndex)
    .maxResults(5)
    .build();

// 3. 注册到 ChatClient —— 工具已被编制索引，但不会预先发送给 LLM
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultTools(new MyTools())
    .defaultAdvisors(toolSearchAdvisor)
    .build();

// 4. 发起请求 —— 通过 Advisor 上下文提供会话 ID
String answer = chatClient.prompt("Help me plan what to wear today in Amsterdam")
    .advisors(a -> a.param(MemoryAdvisor.CONVERSATION_ID, "user-42-session"))
    .call()
    .content();
```

## 会话作用域 {#session-scoping}

`ToolSearchToolCallingAdvisor` 按***会话***编制工具索引。会话 ID 决定了请求能够访问哪个工具索引 —— 这实现了多租户与多对话之间的隔离。

调用者在发起每个请求时必须提供会话 ID。默认情况下，Advisor 会从 Advisor 上下文的 `MemoryAdvisor.CONVERSATION_ID` 键中读取会话 ID：

```java
chatClient.prompt()
    .advisors(a -> a.param(MemoryAdvisor.CONVERSATION_ID, "user-42-session"))
    .user("...")
    .call()
    .content();
```

如果应用程序已在其他键（例如 `tenantId` 或 `userId`）下传递了会话标识符，可以通过 `sessionIdKeyName(…)`（或对应的配置属性）更改查找键：

```java
var advisor = ToolSearchToolCallingAdvisor.builder()
    .toolIndex(toolIndex)
    .sessionIdKeyName("tenantId")
    .build();
```

::: info
如果 Memory Advisor 已配置了对话 ID（`SessionAdvisors` 或已弃用的 `MessageChatMemoryAdvisor` 的标准模式），相同的键已经存在于上下文中 —— 借助现有的内存设置，即可“免费”获得会话作用域功能。
:::

## 搜索策略 {#search-strategies}

`ToolIndex` 接口抽象了搜索实现。开箱即用提供了四种策略：

| 策略 | 实现 | 最佳适用场景 |
| --- | --- | --- |
| ***语义搜索 (Semantic)*** | `VectorToolIndex` | 自然语言查询、模糊匹配、新颖的表述 —— 适用于调用者描述需求而非直接指明工具名称的场景 |
| ***关键字搜索 (Keyword)*** | `LuceneToolIndex` | 精确词项匹配、快速检索、词汇表已知的场景 |
| ***模式匹配 (Regex)*** | `RegexToolIndex` | 工具名称模式（例如 `get_*_data`）；无依赖项的轻量级默认策略 |
| ***决策模型 (Decision)*** | `DecisionToolIndex` | 从自然语言请求中挑选合适的工具，并在没有工具适用时拒绝；需要 `DecisionModel` |

### `VectorToolIndex`（语义搜索） {#vector-tool-index}

使用基于嵌入 (embedding) 的相似度搜索。最适合调用者使用自然语言描述其需求的场景。

```java
@Bean
ToolIndex vectorToolIndex(VectorStore vectorStore) {
    return new VectorToolIndex(vectorStore);
}
```

需要一个 `VectorStore` Bean（例如通过 `spring-ai-starter-vector-store-pgvector`）。编制索引时会对工具名称和描述生成嵌入；来自 `toolSearchTool` 的查询会被向量化，并返回 Top-K 匹配项。

### `LuceneToolIndex`（关键字搜索） {#lucene-tool-index}

使用 Apache Lucene 进行基于关键字的搜索。速度快，不需要嵌入模型。

```java
@Bean
ToolIndex luceneToolIndex() {
    return new LuceneToolIndex();          // 默认最低分阈值为 0.25
    // return new LuceneToolIndex(0.4f);   // 自定义最低分阈值
}
```

低于最低分阈值的匹配项会被静默丢弃。提高阈值可以获得更精确的筛选结果；降低阈值则允许更宽松的匹配。

### `RegexToolIndex`（模式匹配） {#regex-tool-index}

针对工具名称使用正则表达式模式匹配。当工具名称遵循严格的命名约定时非常有用（例如 `get_*`、`***database***`）。无需任何额外依赖项。

```java
@Bean
ToolIndex regexToolIndex() {
    return new RegexToolIndex();
}
```

未配置显式 `tool-index-type` 时的默认索引。

### `DecisionToolIndex`（决策模型） {#decision-tool-index}

使用[决策模型](../decision.md)来挑选符合请求的工具，而不是匹配关键字或嵌入向量。
最适合请求与工具描述共享词汇极少，或者返回空工具优于返回错误工具的场景。

关键字索引和向量索引始终会返回最接近的匹配项，即使没有工具能够处理该请求。
而 `DecisionToolIndex` 可以返回空结果。
对于每次搜索，它会在单次调用中向模型提出两个问题：

- 哪个工具最符合该请求？
- 是否有工具能够处理该请求？

如果模型对第二个问题的置信度低于适用性阈值，搜索将不返回任何工具。

```java
@Bean
ToolIndex decisionToolIndex(DecisionModel decisionModel) {
    return DecisionToolIndex.builder(decisionModel)
            .applicabilityThreshold(0.5)   // 模型对某个工具适用的置信度要求
            .minimumRelevance(0.0)         // 丢弃概率较低的工具
            .build();
}
```

| Builder 方法 | 默认值 | 描述 |
| --- | --- | --- |
| `applicabilityThreshold(double)` | `0.5` | 模型认为至少有一个工具适用的置信度。低于该值将不返回任何工具。当调用错误工具的代价高于不调用任何工具时，请调高该值。 |
| `minimumRelevance(double)` | `0.0` | 工具被返回所需的最低概率。设为 0 时，模型给出大于 0 概率的每个工具都会被返回。 |
| `options(DecisionOptions)` | 模型的默认设置 | 随每次调用发送给模型的选项，例如模型名称。 |

每个返回的工具都包含模型给出的概率作为其 `relevanceScore()`。
模型选中的工具排在首位，除非其概率低于 `minimumRelevance`，否则均会被返回。
其他工具按概率降序排列，仅返回概率大于 0 的工具。
因此，明确的请求通常返回的工具数量少于 `maxResults`（默认值为 10）。

例如，"bill Acme Corp for last month" 会匹配到 `createInvoice`，即使它们之间没有共享任何词汇；而 "what is the capital of Peru" 则不会返回任何工具。

其他须知事项：

- 请求中的 `categoryFilter` 会将搜索限制为名称或描述包含该分类的工具；当没有工具匹配时，该过滤器会被忽略。
- 当会话中仅有一个工具时，只会询问模型该工具是否适用，且该概率即成为其得分。
- 未知或空的会话不会调用模型，直接返回空结果。
- 如果模型拒绝回答，则不返回任何工具。

每次搜索时，会话中的所有工具都会发送给模型。
这对几十个工具效果很好，但 Prompt 会随着添加的每个工具而增大。
对于数百个工具，建议先使用开销更低的索引（如 `VectorToolIndex`）进行初筛，然后再让 `DecisionToolIndex` 从候选名单中进行挑选。

## 配置 {#configuration}

`ToolSearchToolCallingAdvisor.Builder` 继承自 `ToolCallingAdvisor.Builder` 并添加了搜索专用的选项。有关继承的设置，请参阅 [ToolCallingAdvisor Builder 选项](./tool-calling-advisor.md#builder-options)。

| 选项 | 描述 | 默认值 |
| --- | --- | --- |
| `toolIndex(ToolIndex)` | 所使用的搜索实现。 | ***必填*** |
| `maxResults(Integer)` | 每次 `toolSearchTool` 调用返回的最大工具引用数。为 `null` 时由 LLM 自行决定（内置工具描述建议为 5）。 | `null` |
| `systemMessageSuffix(String)` | 追加到系统消息的自定义 Prompt 后缀，用于指导模型如何使用 `toolSearchTool`。 | 内置模板（参见 `DEFAULT_SYSTEM_PROMPT_SUFFIX.md`） |
| `referenceToolNameAccumulation(boolean)` | 为 `true` 时，累加并注入之前所有 `toolSearchTool` 调用中发现的工具名称。为 `false` 时，仅使用最近一轮的结果（包括该轮内的所有并行 `toolSearchTool` 调用）。 | `true` |
| `sessionIdKeyName(String)` | 用于查找对话/会话 ID 的 Advisor 上下文键。 | `MemoryAdvisor.CONVERSATION_ID` |
| `evictionStrategy(ToolIndexEvictionStrategy)` | 决定何时释放会话工具索引。参见[索引逐出](#index-eviction)。 | `LruEvictionStrategy(1000)` |

## `ToolIndex` API {#tool-index-api}

`ToolIndex` 接口及其配套类型（`ToolSearchRequest`、`ToolSearchResponse`、`ToolReference`）位于 `spring-ai-tool-search-tool` 模块的 `org.springframework.ai.tool.toolsearch` 包下。内置的实现（`LuceneToolIndex`、`VectorToolIndex`、`RegexToolIndex`）也位于该模块中。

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
    void indexTools(String sessionId, List<ToolReference> toolReferences);

    ToolSearchResponse search(ToolSearchRequest request);

    void clearIndex(String sessionId);
}
```

所有操作的作用域均由 `sessionId` 确定。当需要自定义搜索策略时，可直接实现 `ToolIndex` —— 例如基于数据库并带有角色过滤的工具目录，或带缓存的远程工具注册中心。

## 索引逐出 {#index-eviction}

每个会话的工具索引都会占用内存。`ToolIndexEvictionStrategy` 决定了何时释放它们。

默认情况下（`LruEvictionStrategy(1000)`），最多保留 1,000 个活跃会话，超出上限后将逐出最近最少使用的会话。调用 `advisor.evictSession(sessionId)` 可以显式提前释放会话（例如在注销登录时）。

逐出评估在每次请求时惰性执行 —— 无需后台线程。

提供了五种内置策略：

| 策略 | 行为 |
| --- | --- |
| `LruEvictionStrategy(maxSessions)`（***默认***） | 当活跃会话数超过 `maxSessions` 时，逐出最近最少使用的会话。 |
| `NeverEvictStrategy.INSTANCE` | 从不自动逐出；索引将一直保留，直到显式调用 `evictSession()`。 |
| `AlwaysEvictStrategy.INSTANCE` | 在每次请求前清空会话索引，强制每轮全量重新编制索引。适用于测试或每次请求工具集都会发生变化的场景。 |
| `TtlEvictionStrategy(duration)` | 逐出最后访问时间超过指定 TTL 的会话。 |
| `CompositeEvictionStrategy(strategies…)` | 委托给多个策略；只要***任一***委托策略请求逐出，就会逐出会话。 |

```java
// 默认：LRU 容量上限为 1000 个会话 —— 无需额外配置
var advisor = ToolSearchToolCallingAdvisor.builder()
    .toolIndex(toolIndex)
    .build();

// 从不逐出 —— 自行管理会话生命周期
var advisor = ToolSearchToolCallingAdvisor.builder()
    .toolIndex(toolIndex)
    .evictionStrategy(NeverEvictStrategy.INSTANCE)
    .build();

// 始终逐出 —— 每次请求重新编制索引（适用于测试）
var advisor = ToolSearchToolCallingAdvisor.builder()
    .toolIndex(toolIndex)
    .evictionStrategy(AlwaysEvictStrategy.INSTANCE)
    .build();

// 带有自定义容量上限的 LRU
var advisor = ToolSearchToolCallingAdvisor.builder()
    .toolIndex(toolIndex)
    .evictionStrategy(new LruEvictionStrategy(200))
    .build();

// 逐出空闲超过 30 分钟的会话
var advisor = ToolSearchToolCallingAdvisor.builder()
    .toolIndex(toolIndex)
    .evictionStrategy(new TtlEvictionStrategy(Duration.ofMinutes(30)))
    .build();

// 组合策略：TTL + LRU 容量上限
var advisor = ToolSearchToolCallingAdvisor.builder()
    .toolIndex(toolIndex)
    .evictionStrategy(new CompositeEvictionStrategy(
        new TtlEvictionStrategy(Duration.ofMinutes(30)),
        new LruEvictionStrategy(200)))
    .build();
```

## Spring Boot 自动配置 {#spring-boot-auto-configuration}

`spring-ai-starter-tool-search-advisor` starter 提供了零模板代码的开箱即用设置。通过单个属性即可启用：

```properties
spring.ai.chat.client.tool-search-advisor.enabled=true
```

启用后，自动配置将执行以下操作：

- 注册一个类型为 `ToolCallingAdvisor.Builder<?>` 的 `ToolSearchToolCallingAdvisor.Builder` Bean。由于默认 Builder 上带有 `@ConditionalOnMissingBean` 防护条件，此操作会无缝替换默认的 `ToolCallingAdvisor` —— 你的 `ChatClient` 无需修改任何代码。底层机制请参阅[自定义 ToolAdvisor：自动配置集成](./tools.md#custom-tool-advisor-autoconfig)。
- 自动注册一个 `ToolIndex` Bean，除非应用程序显式声明了一个。

### `ToolIndex` 自动选择 {#tool-index-auto-selection}

设置 `spring.ai.chat.client.tool-search-advisor.tool-index-type` 以选择实现：

| 值 | 实现 | 依赖要求 |
| --- | --- | --- |
| `regex`（***默认***） | `RegexToolIndex` | 无额外依赖 |
| `lucene` | `LuceneToolIndex` | 类路径中存在 `org.apache.lucene:lucene-core`（已打包在 starter 中） |
| `vector` | `VectorToolIndex` | 应用程序上下文中存在 `VectorStore` Bean |
| `decision` | `DecisionToolIndex` | 应用程序上下文中存在 `DecisionModel` Bean |

应用程序显式声明的自定义 `ToolIndex` Bean 优先级始终最高 —— `@ConditionalOnMissingBean` 会跳过自动配置的 Bean。

### 配置属性参考 {#properties-reference}

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `spring.ai.chat.client.tool-search-advisor.enabled` | 启用 Advisor。设为 `true` 时替换默认的 `ToolCallingAdvisor`。 | `false` |
| `spring.ai.chat.client.tool-search-advisor.tool-index-type` | `ToolIndex` 实现方式：`regex`、`lucene`、`vector` 或 `decision`。 | `regex` |
| `spring.ai.chat.client.tool-search-advisor.max-results` | 每次搜索调用返回的最大工具引用数。`null` 表示使用内置默认值。 | `null` |
| `spring.ai.chat.client.tool-search-advisor.system-message-suffix` | 追加到系统消息的自定义 Prompt 后缀。`null` 表示使用内置模板。 | `null` |
| `spring.ai.chat.client.tool-search-advisor.reference-tool-name-accumulation` | 为 `true` 时，累加跨越所有搜索轮次的工具名称；为 `false` 时，仅保留最近一轮（包含该轮内的所有并行调用）。 | `true` |
| `spring.ai.chat.client.tool-search-advisor.session-id-key-name` | 携带对话/会话 ID 的 Advisor 上下文键。 | `chat_memory_conversation_id` |
| `spring.ai.chat.client.tool-search-advisor.advisor-order` | 该 Advisor 在 Advisor 链中的位置。 | `HIGHEST_PRECEDENCE + 300` |
| `spring.ai.chat.client.tool-search-advisor.eviction.lru-max-sessions` | LRU 逐出策略保留的最大活跃会话数。 | `1000` |
| `spring.ai.chat.client.tool-search-advisor.eviction.ttl` | 空闲会话的 TTL。设置后，将使用 LRU+TTL 的组合策略。接受 `java.time.Duration` 字符串（例如 `30m`、`1h`）。 | `null` |
| `spring.ai.chat.client.tool-search-advisor.lucene.min-score-threshold` | 命中项包含在结果中的最低 Lucene 得分。在 `tool-index-type=lucene` 时适用。 | `0.25` |
| `spring.ai.chat.client.tool-search-advisor.decision.applicability-threshold` | 返回任何工具前，决策模型对至少有一个工具适用的置信度要求。在 `tool-index-type=decision` 时适用。 | `0.5` |
| `spring.ai.chat.client.tool-search-advisor.decision.minimum-relevance` | 工具被返回所需的最低概率。在 `tool-index-type=decision` 时适用。 | `0.0` |

### 配置示例 {#example-configurations}

***带有自定义阈值和 TTL 逐出的 Lucene：***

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

***仅在模型确认有合适工具时才返回工具的决策索引（需要 `DecisionModel` Bean）：***

```properties
spring.ai.chat.client.tool-search-advisor.enabled=true
spring.ai.chat.client.tool-search-advisor.tool-index-type=decision
spring.ai.chat.client.tool-search-advisor.decision.applicability-threshold=0.7
```

***针对多租户部署自定义会话 ID 键：***

```properties
spring.ai.chat.client.tool-search-advisor.enabled=true
spring.ai.chat.client.tool-search-advisor.tool-index-type=vector
spring.ai.chat.client.tool-search-advisor.session-id-key-name=tenantId
```

## 另请参阅 {#see-also}

- [工具调用：扩展至数百个工具](./tools.md#scaling-to-hundreds-of-tools) —— 概念概述
- [ToolCallingAdvisor](./tool-calling-advisor.md) —— 基类及继承的 Builder 选项
- [工具调用确认：工具搜索工具](./tool-call-confirmation.md#tool-search) —— 在公开需要人工确认的工具时暂停
- [智能工具选择：节省 34–64% 的 Token](https://spring.io/blog/2025/12/11/spring-ai-tool-search-tools-tzolov)（2025 年 12 月） —— 基准测试与方法论
- [动态工具发现指南](../../guides/dynamic-tool-search.md) —— 实践范例