# 升级至 2.0

## 升级至 2.0.3 {#upgrading-to-2-0-3}

### 带有缓存的 Prompt Token 用量 {#_prompt_token_usage_with_caching}

对于同步和流式响应，Anthropic 和 Bedrock Converse 现在都会在 `Usage.getPromptTokens()` 以及 `gen_ai.usage.input_tokens` 观测属性中计入缓存读取与缓存写入 token。
此前，这些值仅统计未缓存的输入 token。
Anthropic 的 `Usage.getTotalTokens()` 也包含了已缓存的输入 token；Bedrock 由提供商报告的总数中此前已包含这些 token。
独立的缓存读取和缓存写入用量字段仍然可用。
如果您的应用程序此前为了弥补旧行为而手动将缓存 token 添加到 prompt token 计数中，请移除该调整以避免重复计数。

### TikaDocumentReader 文本提取限制 {#_tikadocumentreader_text_extraction_limit}

`TikaDocumentReader` 现在从单个文档中最多提取 `TikaDocumentReader.DEFAULT_MAX_CHARACTERS`（10,000,000）个字符。
在此之前，整个文档都会被提取到内存中，因此一次读取所占用的内存仅受文档大小的限制。

#### 影响 {#_impact}

读取文本超过 10,000,000 个字符的文档现在会抛出 `IllegalStateException`，而不是返回 `Document`。
该限制大致相当于数千页文本，因此常规文档不受影响。

接受 `ContentHandler` 的构造函数不受影响，因为该处理程序会继续控制其自身的写入限制。

#### 迁移 {#_migration}

如需读取更大的文档，请传递显式限制；或传递 `-1` 以恢复之前的行为。
由于提取出的文本保存在内存中，因此仅对于来自受信任来源的文档，禁用此限制才是安全的。

```java
// 修改前
new TikaDocumentReader(resource, ExtractedTextFormatter.defaults());

// 修改后：读取最多 50,000,000 个字符的文档
new TikaDocumentReader(resource, 50_000_000, ExtractedTextFormatter.defaults());

// 修改后：无任何限制
new TikaDocumentReader(resource, -1, ExtractedTextFormatter.defaults());
```

### Typesense 向量存储过滤值转义强化 {#_typesense_vector_store_filter_value_escaping_hardened}

`TypesenseFilterExpressionConverter` 不再将过滤值序列化为 JSON。
`filter_by` 语法不是 JSON：只有反引号用于定界字符串文字，而双引号会被匹配为值本身的一部分，而不是定界符。
值现在会以反引号文字的形式输出，包含反引号的值将被拒绝，且 `java.util.Date` 值会输出为纪元毫秒数。

#### 影响 {#_impact_2}

- 为字符串值过滤器生成的 `filter_by` 字符串更改了格式，使用反引号代替双引号来定界值：

```
# 修改前
metadata.country: "BG"

# 修改后
metadata.country: `BG`
```

对于不包含反引号、双引号、圆括号、方括号、逗号、`&&` 或 `||` 的值，Typesense 对这两种形式的求值方式完全相同，因此大多数应用程序除传输格式外不会察觉到任何行为变更。
在本次变更之前，包含上述任意字符的值都会被错误匹配。
* 包含字面量反引号字符的过滤值现在在转换时会被拒绝，并抛出 `IllegalArgumentException`。
Typesense 的 `filter_by` 解析器没有针对嵌入反引号的转义机制，因此这类值无法安全表示，在本次变更前本身就是不可靠的。
* 既不是 `Number`、`Boolean` 也不是 `Date` 的值将使用 `String#valueOf` 进行转换，并作为反引号文字输出。
此前，这些值会被 JSON 序列化并用双引号包裹。
例如，枚举过滤值现在会生成 `` `metadata.day: `MONDAY `` `` `，而不是 `metadata.day: "MONDAY" ``。
* `java.util.Date` 过滤值现在会输出为纪元毫秒数，与 Typesense 客户端存储它们时使用的表示形式一致：

```
# 修改前
metadata.activationDate: "1970-01-01T00:00:02.000Z"

# 修改后
metadata.activationDate: 2000
```

在此项变更之前，日期过滤器无法匹配任何文档，因为存储的值是数字，而过滤器却在与带引号的字符串进行比较。

#### 迁移 {#_migration_2}

除非您的应用程序存在以下情况，否则无需更改代码：

- 断言由 `TypesenseFilterExpressionConverter#convertExpression()` 生成的确切字符串（例如在测试中）。
  请将预期结果更新为反引号定界的格式。
- 将包含反引号字符的元数据值传递到基于 Typesense 的向量存储的 `SearchRequest.filterExpression()` 中。
  请移除或替换反引号，因为不再接受此类值。
- 针对之前损坏的日期过滤编写了变通方案，例如传递作为数字的纪元毫秒数而不是 `Date`。
  此类过滤器仍可正常工作，并且现在也可以直接传递 `Date` 值。

## 升级至 2.0.2 {#upgrading-to-2-0-2}

### 文本转语音与转录模型的观测指标 {#_observations_for_text_to_speech_and_transcription_models}

OpenAI 文本转语音和转录模型、ElevenLabs 文本转语音模型以及 Stability AI 图像模型现在会在 `ObservationRegistry` 可用时报告观测指标（`gen_ai.client.operation`，其中 `gen_ai.operation.name` 设置为 `text_to_speech`、`transcription` 或 `image`）。
配置了注册表的应用程序将看到针对这些调用的新指标序列和 Span。
内容日志记录处理程序默认处于关闭状态；请参阅[可观测性](../observability/index.md)。

### Neo4j 聊天记忆仓库 {#_neo4j_chat_memory_repository}

#### 将陈旧索引替换为正确的属性索引 {#_stale_indexes_replaced_with_correct_property_indexes}

由 `Neo4jChatMemoryRepositoryConfig` 创建的索引此前引用了错误的节点属性，因此始终为空，导致每次会话查询都会回退到全标签扫描。

##### 影响 {#_impact_3}

现有部署中存在两个陈旧的索引，它们索引了没有节点携带的属性：

- `Session.conversationId` 上的 `session_conversation_id_index`（仓库实际查询的是 `Session.id`）
- `Message.index` 上的 `message_index_index`（仓库实际按 `Message.idx` 排序）

启动时将创建两个具有正确属性的新索引：

- `Session.id` 上的 `session_id_index`
- `Message.idx` 上的 `message_idx_index`

##### 迁移 {#_migration_3}

陈旧索引虽然无害，但会浪费空间。
升级后请手动将其移除：

```cypher
DROP INDEX session_conversation_id_index IF EXISTS;
DROP INDEX message_index_index IF EXISTS;
```

### `SemanticCacheAdvisor` 强制要求 Scope 解析器 {#_mandatory_scope_resolver_for_semanticcacheadvisor}

`SemanticCacheAdvisor` 现在需要一个 `SemanticCacheScopeResolver`，用于返回每个请求的作用域（例如租户或用户标识符）。
缓存的响应仅在解析为相同作用域的请求之间共享，因此为某一用户生成的响应不再会被返回给提出类似问题的另一用户。
请参阅[缓存作用域](../rag/semantic-cache.md#semantic-cache-scope)。

#### 影响 {#_impact_4}

- `SemanticCacheAdvisor` 构造函数接受一个 `SemanticCacheScopeResolver` 作为第二个实参，如果未设置 `scopeResolver`，`SemanticCacheAdvisor.Builder.build()` 将失败。
- 当解析器返回 `null` 或空白字符串时，请求将绕过缓存：既不从中读取内容，也不向其写入内容。
- 仅当应用程序定义了 `SemanticCacheScopeResolver` bean 时，自动配置才会注册 `SemanticCacheAdvisor` bean。
- 作用域取代系统提示词成为隔离边界：具有不同系统提示词的请求将在同一作用域内共享缓存响应，除非解析器将系统提示词包含在作用域中。
- 自定义 `SemanticCache` 实现必须实现上下文哈希方法，请参阅 [`SemanticCache` 接口变更](#semantic-cache-interface-changes)。
- `SemanticCacheAdvisor` 通过 `SemanticCacheAdvisor.Builder.ttl(Duration)` 接受缓存响应的可选生存时间（TTL），对于自动配置的 Advisor，则可通过 `spring.ai.vectorstore.redis.semantic-cache.ttl` 属性进行配置。
  若未配置，缓存的响应将像以前一样永不过期。
- 随每个缓存条目一起存储的上下文哈希现在是作用域的哈希，因此由之前版本缓存的条目将不再返回；可以使用 `SemanticCache.clear()` 清理它们，或者如果它们带有 TTL 存储，可以等待其过期。

#### 迁移 {#_migration_4}

提供一个从受信任来源派生作用域的 Scope 解析器，例如应用程序从已认证主体设置的 Advisor 参数：

```java
SemanticCacheAdvisor cacheAdvisor = SemanticCacheAdvisor.builder()
    .cache(semanticCache)
    .scopeResolver(request -> (String) request.context().get("tenantId"))
    .build();

chatClient.prompt()
    .user(question)
    .advisors(a -> a.param("tenantId", tenantId))
    .call();
```

依赖自动配置时，请将解析器声明为一个 bean：

```java
@Bean
SemanticCacheScopeResolver semanticCacheScopeResolver() {
    return request -> (String) request.context().get("tenantId");
}
```

要保留之前所有用户共享单个缓存并按系统提示词隔离的行为，请将系统提示词包含在常量作用域中，例如 `request -> "shared|" + request.prompt().getSystemMessage().getText()`。

### `SemanticCache` 接口变更 {#semantic-cache-interface-changes}

`SemanticCacheAdvisor` 通过将作用域的哈希作为上下文哈希传递给 `SemanticCache` 来隔离缓存响应。
`SemanticCache` 的上下文哈希方法以前是忽略上下文哈希的默认方法，因此未重写这些方法的自定义实现会在所有作用域之间共享缓存响应。

#### 影响 {#_impact_5}

- `set(String query, ChatResponse response, @Nullable String contextHash)` 和 `get(String query, @Nullable String contextHash)` 现在是抽象方法。
- 新的抽象方法 `set(String query, ChatResponse response, @Nullable String contextHash, Duration ttl)` 用于存储在给定生存时间后过期的缓存响应。
  当配置了 TTL 时，`SemanticCacheAdvisor` 会使用它。
- 自定义 `SemanticCache` 实现必须实现这些方法，否则无法通过编译。
  `DefaultSemanticCache` 实现了它们；其 TTL 变体要求底层向量存储为 `RedisVectorStore`，否则抛出 `UnsupportedOperationException`。

#### 迁移 {#_migration_5}

在自定义 `SemanticCache` 实现中实现这三个方法。
将上下文哈希与每个条目一起存储，并且仅返回以相同上下文哈希存储的条目：

```java
@Override
public void set(String query, ChatResponse response, @Nullable String contextHash) {
    // 将条目与上下文哈希一同存储
}

@Override
public void set(String query, ChatResponse response, @Nullable String contextHash, Duration ttl) {
    // 将条目与上下文哈希一同存储，在 TTL 过后过期
}

@Override
public Optional<ChatResponse> get(String query, @Nullable String contextHash) {
    // 仅匹配以相同上下文哈希存储的条目
}
```

切勿在忽略上下文哈希的情况下委托给 `set(String, ChatResponse)` 或 `get(String)`，因为这会导致缓存响应跨作用域共享。

## 升级至 2.0.1 {#upgrading-to-2-0-1}

### Redis 聊天记忆仓库自动配置模块重命名 {#_redis_chat_memory_repository_auto_configuration_module_renaming}

Redis 聊天记忆自动配置模块已重命名为 `spring-ai-autoconfigure-model-chat-memory-repository-redis`。

#### 影响 {#_impact_6}

Redis 聊天记忆自动配置模块的构件 ID 和配置属性已发生更改：

- **构件：** `spring-ai-autoconfigure-model-chat-memory-redis` → `spring-ai-autoconfigure-model-chat-memory-repository-redis`
- **配置属性：** `spring.ai.chat.memory.redis.**` → `spring.ai.chat.memory.repository.redis.**`

#### 迁移 {#_migration_6}

- 更新 Maven/Gradle 依赖项以使用新的构件 ID：

```xml
<!-- 修改前 -->
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-model-chat-memory-redis</artifactId>
</dependency>

<!-- 修改后 -->
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-model-chat-memory-repository-redis</artifactId>
</dependency>
```

- 更新配置属性以使用新前缀：

```properties
# 修改前
spring.ai.chat.memory.redis.*=xxx

# 修改后
spring.ai.chat.memory.repository.redis.*=xxx
```

#### 平滑过渡 {#_smooth_transition}

新模块提供了从已弃用模块平滑过渡的支持：

- 已弃用的 `spring-ai-autoconfigure-model-chat-memory-redis` 模块仍然存在，并通过传递依赖项依赖新模块，因此现有依赖项无需更改即可继续工作。
- 已弃用的 `RedisChatMemoryProperties`（`spring.ai.chat.memory.redis`）将每个属性委托给当前的 `RedisChatMemoryRepositoryProperties`（`spring.ai.chat.memory.repository.redis`），所使用的委托机制与本页后面提到的 `.options` 弃用机制相同，因此现有的属性配置仍然可以继续工作。

::: info
已弃用的模块和旧版配置前缀都将在未来版本中被移除。
:::

### Mistral AI 审查类别重构 {#_mistral_ai_moderation_categories_restructured}

Mistral AI 审查模型已从 `mistral-moderation-2411`（于 2026 年 6 月 30 日退役）迁移至 `mistral-moderation-2603`。
作为此次迁移的一部分，原来的单个 `dangerousAndCriminalContent` 类别已拆分为两个独立的类别：`dangerous` 和 `criminal`。
此外还新增了 `jailbreaking` 类别。

#### 影响 {#_impact_7}

`Categories` 和 `CategoryScores` 上的以下方法已被弃用，并将在未来版本中移除：

- `Categories.isDangerousAndCriminalContent()`
- `Categories.Builder.dangerousAndCriminalContent(boolean)`
- `CategoryScores.getDangerousAndCriminalContent()`
- `CategoryScores.Builder.dangerousAndCriminalContent(double)`

#### 迁移 {#_migration_7}

将弃用的 `dangerousAndCriminalContent` 方法替换为新的 `criminal` 和 `dangerous` 等效方法：

```java
// 修改前
boolean flagged = categories.isDangerousAndCriminalContent();
double score = categoryScores.getDangerousAndCriminalContent();

Categories categories = Categories.builder()
    .dangerousAndCriminalContent(true)
    .build();

// 修改后
boolean flagged = categories.isCriminal() || categories.isDangerous();
double score = categoryScores.getCriminal() + categoryScores.getDangerous();

Categories categories = Categories.builder()
    .criminal(true)
    .dangerous(true)
    .build();
```

您还可以检查新增的 `jailbreaking` 类别，该类别之前没有对应项：

```java
boolean jailbreakAttempt = categories.isJailbreaking();
double jailbreakScore = categoryScores.getJailbreaking();
```

### Mistral AI 聊天模型枚举更新 {#_mistral_ai_chat_model_enumeration_updated}

`MistralAiApi.ChatModel` 已更新，以跟踪 Mistral AI 的[当前模型阵容](https://docs.mistral.ai/models/overview#legacy-models)。
若干常量所指向的模型已被 Mistral AI 退役。

#### 影响 {#_impact_8}

- `ChatModel.MAGISTRAL_MEDIUM`、`ChatModel.MAGISTRAL_SMALL`、`ChatModel.DEVSTRAL` 和 `ChatModel.OPEN_MISTRAL_NEMO` 已被移除。
  它们指向的模型（`magistral-medium-latest`、`magistral-small-latest`、`devstral-latest`、`open-mistral-nemo`）均已超过退役日期，因此引用这些常量的代码将无法编译。
- `ChatModel.MISTRAL_SMALL` 现在指向 `mistral-small-2603`（此前为 `mistral-small-latest`）。
- `ChatModel.MISTRAL_MEDIUM` 现在指向 `mistral-medium-3-5`（此前为 `mistral-medium-latest`）。
- `ChatModel.MISTRAL_LARGE` 现在也指向 `mistral-medium-3-5`。
  Mistral Large 已退役，Mistral AI 推荐使用 Mistral Medium 3.5 作为其替代品；保留 `MISTRAL_LARGE` 仅用于向后兼容的别名。

#### 迁移 {#_migration_8}

将对已移除常量的任何引用替换为受支持的模型：

```java
// 修改前
String model = MistralAiApi.ChatModel.MAGISTRAL_MEDIUM.getValue();

// 修改后
String model = MistralAiApi.ChatModel.MISTRAL_MEDIUM.getValue();
```

如果您此前依赖 Magistral 的推理（“思考”）输出，请改用 `MistralAiApi.ChatCompletionRequest.ReasoningEffort` 配合 `MISTRAL_SMALL` 或 `MISTRAL_MEDIUM`。

### MCP 工具异常处理 {#_mcp_tool_exception_handling}

#### 变更：`@McpTool` 异常处理现在与 `@Tool` 保持一致 {#_changed_mcptool_exception_handling_now_mirrors_tool}

带有 `@McpTool` 注解的服务器方法的异常处理契约已与 `@Tool` 保持一致。
此前，`@McpTool` 方法抛出的所有异常——包括声明的受检异常、`Error` 子类型以及协议级 `McpError`——都会被捕获并静默转换为错误的 `CallToolResult` 传递给模型。
从 2.0.1 开始，异常分派遵循与 `@Tool` 相同的基于类型的规则：

| 异常类型 | 行为 |
| --- | --- |
| `RuntimeException`（非 `McpError`） | 转换为错误的 `CallToolResult` 并传递给模型 |
| 声明的受检异常 | 作为 `UndeclaredThrowableException` 向上抛出——硬失败，绝不传递给模型 |
| `Error` 子类型 | 原样向上抛出——硬失败 |
| `McpError` | 原样向上抛出——硬失败（协议级信号，例如 URL 引出） |

##### 影响 {#_impact_9}

那些有意抛出受检异常或 `Error` 来指示问题、并期望将该异常作为错误消息传达给模型的 `@McpTool` 方法，现在将改为直接传播该异常。

##### 迁移 {#_migration_9}

如果您的 `@McpTool` 方法抛出受检异常或 `Error`，并且您希望模型看到错误消息，请在方法体中将其转换为 `RuntimeException`（或其子类）后再抛出：

```java
// 修改前——受检异常被静默转换为错误结果
@McpTool(description = "Look up an order")
public String lookupOrder(String orderId) throws NotFoundException {
    throw new NotFoundException("Order not found: " + orderId);
}

// 修改后——包装在 RuntimeException 中以向模型传达错误，
//         或移除受检异常声明并让其传播
@McpTool(description = "Look up an order")
public String lookupOrder(String orderId) {
    throw new RuntimeException("Order not found: " + orderId); // 作为错误结果传递给模型
}
```

如果您希望受检异常作为硬失败处理，则无需做任何更改——它默认就会作为 `UndeclaredThrowableException` 向上抛出。

#### 弃用：`toolCallExceptionClass` 构造函数形参 {#_deprecated_toolcallexceptionclass_constructor_parameter}

以下类上的 `toolCallExceptionClass` 形参已被弃用，并将在 2.1.0 中移除。
它在运行时会被忽略——异常分派现在是基于类型的，而不是基于类的。

- `SyncMcpToolMethodCallback(ReturnMode, Method, Object, Class<? extends Throwable>)`
- `AsyncMcpToolMethodCallback(ReturnMode, Method, Object, Class<? extends Throwable>)`
- `SyncStatelessMcpToolMethodCallback(ReturnMode, Method, Object, Class<? extends Throwable>)`
- `AsyncStatelessMcpToolMethodCallback(ReturnMode, Method, Object, Class<? extends Throwable>)`
- `AbstractMcpToolProvider.doGetToolCallException()`

##### 迁移 {#_migration_10}

请使用三参数构造函数。
虽然仍接受 `toolCallExceptionClass` 实参，但它已不再起任何作用：

```java
// 修改前
new SyncMcpToolMethodCallback(ReturnMode.TEXT, method, provider, Exception.class);

// 修改后
new SyncMcpToolMethodCallback(ReturnMode.TEXT, method, provider);
```

### 工具调用 {#_tool_calling}

#### 新增：工具调用限制 {#_new_tool_call_limits}

`DefaultToolCallingManager` 现在对每轮的工具调用设置了上限——每个工具限制为 `DefaultToolCallingManager.DEFAULT_MAX_CALLS_PER_TOOL`（40）次，总体限制为 `DEFAULT_MAX_TOTAL_TOOL_CALLS`（150）次——而此前没有任何限制。

大多数应用程序不会受到影响，因为这些默认值相当宽裕。
如果有合理的业务负载超过了这些值，可以通过 `ToolCallingManager.builder().maxCallsPerTool(…)` / `.unlimitedCallsPerTool()`（或 `spring.ai.tools.limits.*` 属性）调高或禁用限制。
请参阅[工具调用限制](../tools/reference.md#tool-call-limits)。

#### 变更：`ToolCallingAdvisor` 用量现在在循环中累计 {#_changed_toolcallingadvisor_usage_now_accumulated_across_the_loop}

`ToolCallingAdvisor` 现在会在工具调用循环中组合每次内部模型调用的 token 用量，而不再仅在最终的 `ChatClientResponse` 上公开最后一次调用的 `Usage`。
在工具调用交互后断言精确 `Usage`/token 计数的代码或测试将观察到更高的、现已累计的数值。
无需任何 API 变更。

### OpenAI {#_openai}

#### 变更：工具调用严格模式默认值现在为 `false` {#_changed_tool_calling_strict_mode_now_defaults_to_false}

`OpenAiChatModel` 的工具模式默认不再设置为 `strict(true)`。
`JsonSchemaGenerator` 会从 `required` 中省略可选形参，而不是使用 OpenAI 严格模式所要求的可空类型模式，因此在旧的默认设置下，任何带有可选形参的工具都会被 OpenAI 拒绝并返回 400 错误。

##### 影响 {#_impact_10}

依赖隐式 `strict(true)` 默认值的工具现在将作为非严格工具发送，除非显式请求。
这仅影响 OpenAI 自身的模式遵从性检查；工具执行和结果保持不变。

##### 迁移 {#_migration_11}

通过 `OpenAiChatOptions#strict(true)` 重新启用。
启用后，可选形参会自动扩充为可空类型并回填至 `required` 中，以便模式仍能满足 OpenAI 的严格模式契约：

```java
OpenAiChatOptions options = OpenAiChatOptions.builder()
    .strict(true)
    .build();
```

#### 变更：`OpenAiAudioSpeechModel` 流式传输现在会发出真正的音频块 {#_changed_openaiaudiospeechmodel_streaming_now_emits_real_audio_chunks}

`OpenAiAudioSpeechModel.stream(TextToSpeechPrompt)` 此前会缓冲整个响应并将其作为单个 `Flux` 元素发出。
现在它会向 OpenAI 请求 `stream_format=audio`，并在音频块到达时依次发出。

##### 影响 {#_impact_11}

假设 `Flux` 包含完整音频而仅消费其第一个元素（例如通过 `blockFirst()`）的代码，现在将只能获取到第一个音频块。

##### 迁移 {#_migration_12}

连接每个发出的音频块，而不是只获取第一个元素。
完整示例请参阅[桥接流式响应](../models/audio/speech.md#streaming-consume-inputstream)。

### TranscriptionModel 现在继承了 StreamingTranscriptionModel {#_transcriptionmodel_now_extends_streamingtranscriptionmodel}

`TranscriptionModel` 现在继承了 `StreamingTranscriptionModel`，使流式转录成为每个转录模型的一等能力。

`StreamingTranscriptionModel` 提供了一个默认的 `stream(AudioTranscriptionPrompt)` 实现，返回 `Flux.error(new UnsupportedOperationException(…))`，因此 `TranscriptionModel` 的现有自定义实现无需修改即可继续编译。

#### 影响 {#_impact_12}

在未重写该方法的自定义实现上调用 `stream()` 将返回一个发出 `UnsupportedOperationException` 的 `Flux`。

#### 迁移 {#_migration_13}

如果您的自定义 `TranscriptionModel` 需要支持流式转录，请重写 `stream(AudioTranscriptionPrompt)` 方法。
您可以提供原生流式实现，也可以将同步 `call()` 结果包装为单元素 `Flux`：

```java
public class CustomTranscriptionModel implements TranscriptionModel {

    @Override
    public AudioTranscriptionResponse call(AudioTranscriptionPrompt prompt) {
        // ...
    }

    @Override
    public Flux<AudioTranscriptionResponse> stream(AudioTranscriptionPrompt prompt) {
        // 将同步调用结果包装为单元素 Flux
        return Flux.just(call(prompt));
    }
}
```

如果不需要流式传输，则无需执行任何操作——默认实现会自动继承。

### Media Builder：类型化 `data()` 重载取代 `data(Object)` {#_media_builder_typed_data_overloads_replace_dataobject}

`Media.Builder.data(Object)` 已被类型化重载取代：`data(byte[])`、`data(String)`、`data(URI)`、`data(URL)` 和 `data(Resource)`。

#### 影响 {#_impact_13}

使用静态类型为 `Object` 的实参调用 `.data(…)` 的代码将无法再编译——因为没有匹配的重载。

#### 迁移 {#_migration_14}

在调用 `.data(…)` 之前先将其收窄为具体类型：

```java
// 修改前
Object data = getMediaData();
Media.builder().mimeType(mimeType).data(data).build();

// 修改后
Object data = getMediaData();
if (data instanceof byte[] bytes) {
    Media.builder().mimeType(mimeType).data(bytes).build();
}
else if (data instanceof String s) {
    Media.builder().mimeType(mimeType).data(s).build();
}
```

### 工具解析回退默认禁用 {#_tool_resolution_fallback_disabled_by_default}

解析并执行已注册为 bean 但未附加到请求的工具的回退机制已默认禁用。
此前，当模型返回未附加到请求的工具调用时，`DefaultToolCallingManager` 会回退到应用程序级的 `ToolCallbackResolver`（由应用程序上下文中的每个 `ToolCallback` bean 提供支持）并执行解析出的工具。
从 2.0.1 开始，通过 `.tools(…)`、`.defaultTools(…)` 或 `ToolCallingChatOptions.toolCallbacks(…)` 附加到请求的工具，是唯一可针对该请求执行的工具。

如需恢复之前的行为，请重新启用解析回退：

```properties
spring.ai.tools.resolution.fallback.enabled=true
```

当直接构造 `ToolCallingManager` 时，请改用构建器开关：

```java
ToolCallingManager toolCallingManager = ToolCallingManager.builder()
    .toolCallbackResolver(toolCallbackResolver)
    .resolutionFallbackEnabled(true) // 默认值为 false
    .build();
```

详情请参阅[工具解析](../tools/reference.md#tool-resolution)。

## 升级到 2.0.0 {#upgrading-to-2-0-0}

本节涵盖从 Spring AI 1.1.x 升级到 2.0.0 时的所有重大变更（Breaking Changes）和迁移步骤。

### Advisor {#_advisors}

#### `spring-ai-advisors-vector-store` 重命名为 `spring-ai-vector-store-advisor` {#_spring_ai_advisors_vector_store_renamed_to_spring_ai_vector_store_advisor}

`spring-ai-advisors-vector-store` 模块已重命名为 `spring-ai-vector-store-advisor`，以更好地与其他 Spring AI 模块的命名约定保持一致。

#### 新增：`ToolSearchToolCallingAdvisor` 自动配置与 Starter {#_new_toolsearchtoolcallingadvisor_auto_configuration_and_starter}

现已提供 Spring Boot 自动配置（`spring-ai-autoconfigure-tool-search-advisor`）及配套的 starter（`spring-ai-starter-tool-search-advisor`）。
启用后，`ToolSearchToolCallingAdvisor` 将替换自动配置的 `ChatClient` 中的默认 `ToolCallingAdvisor`，将每次调用发送给大语言模型（LLM）的工具定义仅限制为最相关的工具（通过关键字或语义搜索）。

通过添加 starter 并配置属性来启用：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-tool-search-advisor</artifactId>
</dependency>
```

```properties
spring.ai.chat.client.tool-search-advisor.enabled=true

# 选择索引类型：regex（默认）、lucene 或 vector
spring.ai.chat.client.tool-search-advisor.tool-index-type=regex
```

`regex` 索引无需额外的依赖项。
`lucene` 索引需要类路径中包含 `org.apache.lucene:lucene-core`。
`vector` 索引需要 `VectorStore` Bean（类路径中包含 `spring-ai-vector-store`）。

#### 变更：`Advisor.DEFAULT_CHAT_MEMORY_PRECEDENCE_ORDER` 默认值 {#_changed_advisor_default_chat_memory_precedence_order_default_value}

`Advisor.DEFAULT_CHAT_MEMORY_PRECEDENCE_ORDER` 从 `Ordered.HIGHEST_PRECEDENCE + 1000` 更改为 `Ordered.HIGHEST_PRECEDENCE + 200`，将内存 Advisor 的默认顺序置于 `ToolCallingAdvisor`（`HIGHEST_PRECEDENCE + 300`）*之外*。

`ToolCallingAdvisor` 现在默认在工具调用迭代中在内部管理会话历史记录。
内存 Advisor 仅存储最终的 user/assistant 交互，绝不将工具调用消息写入 `ChatMemoryRepository`。
这是正确的默认行为，因为大多数仓库实现都不支持这些消息类型。

如果你需要在循环*内部*使用内存（例如使用 `InMemoryChatMemoryRepository`），请显式将 Advisor 顺序设置为高于 `ToolCallingAdvisor.DEFAULT_ORDER` 并调用 `.disableInternalConversationHistory()`：

```java
var toolCallingAdvisor = ToolCallingAdvisor.builder()
    .disableInternalConversationHistory()
    .build();
var chatMemoryAdvisor = MessageChatMemoryAdvisor.builder(chatMemory)
    .advisorOrder(Ordered.HIGHEST_PRECEDENCE + 400)
    .build();
```

::: tip
从 2.1.0 开始，[会话内存](../memory/session/index.md) 替代了 `ChatMemory`：它保留工具调用消息，默认在工具循环内部运行，并根据轮次感知（turn-aware）的会话视图构建每个提示词。
请参阅 [迁移到会话内存](./session-memory.md)。
:::

### 工具调用 {#tool-calling-1x-to-2x}

#### 移除：`ToolCallingChatOptions` 中的 `internalToolExecutionEnabled` {#_removed_internaltoolexecutionenabled_from_toolcallingchatoptions}

`internalToolExecutionEnabled` 选项已从 `ToolCallingChatOptions` 以及所有特定于提供商的 `ChatOptions` 类（例如 `OpenAiChatOptions`、`AnthropicChatOptions`）中移除。
对应的 Spring Boot 配置属性 `spring.ai.<provider>.chat.internal-tool-execution-enabled` 也已被移除。

##### 影响 {#_impact_14}

设置 `.internalToolExecutionEnabled(false)` 以启用用户受控工具执行的代码将无法再编译。
设置 `.internalToolExecutionEnabled(true)`（显式启用内部循环）的代码也将无法再编译，且其暗含的行为已不复存在——每个模型的内部工具执行已从所有 `ChatModel` 实现中移除。

##### 迁移 {#_migration_15}

移除对 `.internalToolExecutionEnabled(…)` 的所有调用。
推荐的方法包括：

- ***通过 `ChatClient` 使用 `ToolCallingAdvisor`***（推荐）——存在工具时自动注册；无需任何标志。
- ***直接通过 `ChatModel` 进行用户受控循环***——只需在不使用 `ToolCallingAdvisor` 的情况下调用 `ChatModel`。
  工具调用不会自动执行；请自行检查 `chatResponse.hasToolCalls()` 并使用 `ToolCallingManager` 驱动循环。

```java
// 迁移前
ChatOptions options = ToolCallingChatOptions.builder()
    .toolCallbacks(ToolCallbacks.from(new MyTools()))
    .internalToolExecutionEnabled(false)   // <-- 移除此行
    .build();

// 迁移后
ChatOptions options = ToolCallingChatOptions.builder()
    .toolCallbacks(ToolCallbacks.from(new MyTools()))
    .build();
```

#### 移除：`ToolExecutionEligibilityPredicate` 与 `DefaultToolExecutionEligibilityPredicate` {#_removed_toolexecutioneligibilitypredicate_and_defaulttoolexecutioneligibilitypredicate}

`ToolExecutionEligibilityPredicate`（自 2.0.0 起已废弃）及其默认实现 `DefaultToolExecutionEligibilityPredicate` 已被移除。
这些接口将基于选项的策略检查（`internalToolExecutionEnabled`）与响应检查（`hasToolCalls()`）结合在了一起。
由于基于选项的标志已不复存在，因此在 `ChatModel` 级别没有替代方案。

##### 迁移 {#_migration_16}

如果你实现了 `ToolExecutionEligibilityPredicate` 来自定义何时触发工具执行，请迁移到 `ToolExecutionEligibilityChecker`（见下文）并将其提供给 `ToolCallingAdvisor`。

#### 新增：`ToolCallingAdvisor` 中的 `ToolExecutionEligibilityChecker` {#_new_toolexecutioneligibilitychecker_in_toolcallingadvisor}

现在可以在 `ToolCallingAdvisor.Builder` 上设置 `ToolExecutionEligibilityChecker`（`Function<ChatResponse, Boolean>`），以自定义工具调用循环何时进行迭代。
默认值为 `chatResponse -> chatResponse != null && chatResponse.hasToolCalls()`。

这是特定于提供商的停止原因逻辑的扩展点（例如，除检查工具调用是否存在外，还检查完成原因）：

```java
ToolCallingAdvisor advisor = ToolCallingAdvisor.builder()
    .toolExecutionEligibilityChecker(response ->
        response != null && response.hasToolCalls()
            && !"stop".equals(response.getResult().getMetadata().getFinishReason()))
    .build();
```

Spring Boot 用户可以提供一个 `ToolExecutionEligibilityChecker` Bean；它将被自动配置的 `ToolCallingAdvisor.Builder` 自动拾取：

```java
@Bean
ToolExecutionEligibilityChecker myChecker() {
    return response -> response != null && response.hasToolCalls();
}
```

#### 新增：`spring.ai.chat.client.tool-calling.enabled` 属性 {#_new_spring_ai_chat_client_tool_calling_enabled_property}

新增的 `spring.ai.chat.client.tool-calling.enabled` 属性（默认为 `true`）用于控制自动配置的 `ChatClient` 是否自动注册 `ToolCallingAdvisor`。
将其设置为 `false` 可对所有调用禁用自动工具执行——工具仍将作为定义发送给 AI 模型，但工具调用响应不会自动执行。

```properties
spring.ai.chat.client.tool-calling.enabled=false
```

这是一种全局替代方案，无需在每次单独调用时使用 `AdvisorParams.toolCallingAdvisorAutoRegister(false)`。

#### 移除：Advisor Builder 和自动配置中的 `streamToolCallResponses` {#_removed_streamtoolcallresponses_from_advisor_builders_and_auto_configuration}

`streamToolCallResponses` 选项已从 `ToolCallingAdvisor.Builder`、`ToolCallAdvisor.Builder` 和 `ToolSearchToolCallingAdvisor.Builder` 中移除，并从它们对应的 Spring Boot 自动配置属性中移除：

- `spring.ai.chat.client.tool-calling.stream-tool-call-responses`
- `spring.ai.chat.client.tool-search-advisor.stream-tool-call-responses`

##### 原因 {#_why}

当 `streamToolCallResponses=true` 时，中间的工具调用请求分块会流式向下游传输，但配对的 `ToolResponseMessage`（发送回 LLM）则不会。
任何记录这些分块的下游内存 Advisor 都会收到工具调用请求而缺少相应的工具响应，从而导致对话历史记录损坏。
若不引入针对 `ChatClientResponse` 的重大变更，该设计缺陷便无法修复，因此该选项已被完全移除。

##### 影响 {#_impact_15}

- 任何在 Advisor Builder 上调用 `.streamToolCallResponses(true)` 或 `.streamToolCallResponses(false)` 的代码都将无法编译。
- `application.properties` 或 `application.yml` 中针对已移除属性的任何配置项都将被静默忽略。

##### 迁移 {#_migration_17}

从你的 Builder 链中移除对 `.streamToolCallResponses(…)` 的所有调用：

```java
// 迁移前
var advisor = ToolCallingAdvisor.builder()
    .streamToolCallResponses(true)   // <-- 移除此行
    .build();

// 迁移后
var advisor = ToolCallingAdvisor.builder().build();
```

为了获得工具调用循环每次迭代的可见性（这正是 `streamToolCallResponses=true` 原本旨在解决的用例），请选择退出自动注册的 Advisor，并使用 `AdvisorParams.toolCallingAdvisorAutoRegister(false)` 手动驱动循环：

```java
ToolCallingManager toolCallingManager = ToolCallingManager.builder().build();
ToolCallback[] tools = ToolCallbacks.from(new WeatherTools());
ChatOptions chatOptions = ToolCallingChatOptions.builder()
    .toolCallbacks(tools)
    .build();

String question = "What is the weather in Amsterdam and Paris?";
Prompt prompt = new Prompt(List.of(new UserMessage(question)), chatOptions);

ChatClientResponse response = chatClient.prompt()
    .user(question)
    .tools(tools)
    .advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))
    .call()
    .chatClientResponse();

while (response.chatResponse() != null && response.chatResponse().hasToolCalls()) {
    // 在执行前在此检查或转发工具调用分块
    ToolExecutionResult result = toolCallingManager.executeToolCalls(prompt, response.chatResponse());
    prompt = new Prompt(result.conversationHistory(), chatOptions);
    response = chatClient.prompt()
        .messages(result.conversationHistory())
        .tools(tools)
        .advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))
        .call()
        .chatClientResponse();
}
// 在此转发或处理最终答案
```

有关包括流式路径在内的完整示例，请参阅 [用户受控工具执行 — 结合 ChatClient](../tools/loop.md#user-controlled-tool-execution)。

#### 移除：`ChatModel` 中的内部工具执行循环 {#_removed_internal_tool_execution_loop_in_chatmodel}

在 Spring AI 1.x 中，每个 `ChatModel` 实现都包含自己的内部工具执行循环：携带工具调用 `chatModel.call(prompt)` 会执行响应中的任何工具调用并自动重新调用模型，不断循环直到模型生成非工具调用的响应。

在 2.0 中，该内部循环已从每个 `ChatModel` 实现（OpenAI、Anthropic、Ollama、DeepSeek、Bedrock、MiniMax、Mistral、Google GenAI）中移除。
`ChatModel.call(prompt)` 和 `ChatModel.stream(prompt)` 现在返回模型的原始响应——工具调用不会自动执行。

##### 影响 {#_impact_16}

直接携带工具调用 `ChatModel` 并依赖自动执行的代码，现在将在响应中收到模型的工具调用请求，而不会被执行。

##### 迁移 {#_migration_18}

对于大多数应用程序，请切换到 `ChatClient`。
自动注册的 `ToolCallingAdvisor` 会为你运行循环：

```java
ChatClient.create(chatModel)
    .prompt(question)
    .tools(new MyTools())
    .call()
    .content();
```

当你确实需要直接使用 `ChatModel` 时（自定义编排器、基础架构代码），请使用 `ToolCallingManager` 手动驱动循环。
请参阅 [ChatModel 工具调用：手动驱动循环](../tools/chatmodel.md#driving-the-loop-manually)。

#### 移除：`SpringBeanToolCallbackResolver` 与 `toolNames()` {#_removed_springbeantoolcallbackresolver_and_toolnames}

`SpringBeanToolCallbackResolver` 和 `toolNames()` API——用于按名称从纯 `Function`/`Supplier`/`Consumer` Bean 解析工具——已被移除。
工具现在必须注册为显式 `ToolCallback` 实例或带有 `@Tool` 注解的对象。

##### 影响 {#_impact_17}

声明 `Function` Bean 并通过 `toolNames(…)` 按名称引用它们的代码将无法再编译或解析。

##### 迁移 {#_migration_19}

直接声明一个 `ToolCallback` Bean（对于函数式工具，请使用 `FunctionToolCallback.builder()`）：

```java
// 迁移前 (1.x) — 按名称解析的纯 Function Bean
@Bean
@Description("Get the weather in location")
Function<WeatherRequest, WeatherResponse> currentWeather() {
    return weatherService::getWeather;
}
chatClient.prompt().toolNames("currentWeather"); // 不再存在

// 迁移后 (2.0) — 显式 ToolCallback Bean
@Bean
ToolCallback currentWeather() {
    return FunctionToolCallback.builder("currentWeather", weatherService::getWeather)
        .description("Get the weather in location")
        .inputType(WeatherRequest.class)
        .build();
}

@Autowired ToolCallback currentWeather;

chatClient.prompt()
    .user("What's the weather in Copenhagen?")
    .tools(currentWeather)
    .call()
    .content();
```

基于方法的工具也可以使用 `@Tool` 进行声明：

```java
class WeatherTools {
    @Tool(description = "Get the weather in location")
    WeatherResponse currentWeather(WeatherRequest request) {
        return weatherService.getWeather(request);
    }
}

chatClient.prompt().tools(new WeatherTools()).call().content();
```

#### 重命名：`ToolCallAdvisor` → `ToolCallingAdvisor` {#_renamed_toolcalladvisor_toolcallingadvisor}

递归工具调用 Advisor 类已重命名以提高准确性。
如果你直接引用了 `ToolCallAdvisor`（例如通过注册自定义实例或对其进行扩展），请将引用更新为 `ToolCallingAdvisor`。

```java
// 迁移前 (1.x)
var advisor = ToolCallAdvisor.builder()...;

// 迁移后 (2.0)
var advisor = ToolCallingAdvisor.builder()...;
```

#### 重命名：`FunctionCallback` API → `ToolCallback` API {#_renamed_functioncallback_api_toolcallback_api}

Spring AI 1.0 引入了 `ToolCallback` 作为旧版 `FunctionCallback` API 的替代品；2.0 则完全移除了已弃用的 `FunctionCallback` 类型和方法。
术语现已保持一致——全面使用“工具 (tools)”，不再使用“函数 (functions)”。

如果你正在从仍使用旧版 `FunctionCallback` API 的版本进行升级：

| 迁移前（旧版） | 迁移后 (2.0) |
| --- | --- |
| `FunctionCallback` | `ToolCallback` |
| `FunctionCallback.builder().function(name, fn)` | `FunctionToolCallback.builder(name, fn)` |
| `FunctionCallback.builder().method(…)` | `MethodToolCallback.builder()` 配合 `ToolDefinition` |
| `FunctionCallingOptions` | `ToolCallingChatOptions` |
| `FunctionCallingOptions.builder().functionCallbacks(…)` | `ToolCallingChatOptions.builder().toolCallbacks(…)` |
| `ChatClient.Builder#defaultFunctions(…)` | `ChatClient.Builder#defaultTools(…)` |
| `ChatClient.prompt().functions(…)` | `ChatClient.prompt().tools(…)` |

示例：

```java
// 迁移前 — 函数风格的回调
FunctionCallback.builder()
    .function("getCurrentWeather", new MockWeatherService())
    .description("Get the weather in location")
    .inputType(MockWeatherService.Request.class)
    .build();

// 迁移后 — 通过 FunctionToolCallback 显式定义 ToolCallback
FunctionToolCallback.builder("getCurrentWeather", new MockWeatherService())
    .description("Get the weather in location")
    .inputType(MockWeatherService.Request.class)
    .build();
```

```java
// 迁移前 — Builder 中的 defaultFunctions
ChatClient.builder(chatModel)
    .defaultFunctions(
        FunctionCallback.builder()
            .function("WeatherInfo", new MockWeatherService())
            .description("Get the current weather")
            .inputType(MockWeatherService.Request.class)
            .build())
    .build();

// 迁移后 — Builder 中的 defaultTools
ChatClient.builder(chatModel)
    .defaultTools(
        FunctionToolCallback.builder("WeatherInfo", new MockWeatherService())
            .description("Get the current weather")
            .inputType(MockWeatherService.Request.class)
            .build())
    .build();
```

```java
// 迁移前 — 每次调用的 functions()
chatClient.prompt()
    .user("...")
    .functions(callback)
    .call();

// 迁移后 — 每次调用的 tools()
chatClient.prompt()
    .user("...")
    .tools(callback)
    .call();
```

对于新代码，建议使用声明式的 `@Tool` 注解——请参阅 [定义工具](../tools/defining.md#defining-tools)。

### JDBC 对话内存 `sequence_id` 列 {#_jdbc_chat_memory_sequence_id_column}

`JdbcChatMemoryRepository` 架构添加了一个 `sequence_id BIGINT` 列，用于确定会话内的消息顺序。
在此之前，排序依赖于 `timestamp` 列，但不同数据库之间的 `TIMESTAMP` 精度有所不同——在 MySQL 和 MariaDB 上，默认精度为一秒，因此在同一秒内保存的消息返回的顺序是不确定的。
专用的整数序列在所有受支持的数据库中均按相同规则排序。

`timestamp` 列得以保留。
它现在存储消息创建时间，并在消息元数据中的 `JdbcChatMemoryRepository.CONVERSATION_TS` 键（一个 `java.time.Instant`）下公开，以便应用程序可以显示消息创建时间。
时间戳在多次保存之间保持不变：重新保存会话将保留每条现有消息的原始创建时间。

#### 影响 {#_impact_18}

- `SPRING_AI_CHAT_MEMORY` 表新增了 `sequence_id` 列（Oracle 上为 `BIGINT` 或 `NUMBER(19)`，SQLite 上为 `INTEGER`）以及 `SPRING_AI_CHAT_MEMORY_CONVERSATION_ID_SEQUENCE_ID_IDX` 索引。
  `timestamp` 列及其索引保持不变。
- 由 Spring AI 1.x 创建的现有表需要新增该列才能正常工作，因为消息现在按 `sequence_id` 排序。
- 从仓库读取的消息现在会在元数据中携带其创建时间戳。
  因为元数据不同，检索出的消息不再等于（`Message.equals`）在代码中构建的完全相同的消息。
  按值比较消息、或依赖 Set 或 Map 中消息一致性的代码应考虑这一点。

#### 迁移 {#_migration_20}

该变更是递增式的：添加新列并根据现有的每个会话的顺序进行回填。
不会丢失任何数据，且 `timestamp` 列保持不变。
以 PostgreSQL 为例：

```sql
ALTER TABLE SPRING_AI_CHAT_MEMORY ADD COLUMN sequence_id BIGINT;

WITH ordered AS (
    SELECT ctid, ROW_NUMBER() OVER (PARTITION BY conversation_id ORDER BY "timestamp") - 1 AS seq
    FROM SPRING_AI_CHAT_MEMORY
)
UPDATE SPRING_AI_CHAT_MEMORY t
SET sequence_id = o.seq
FROM ordered o
WHERE t.ctid = o.ctid;

ALTER TABLE SPRING_AI_CHAT_MEMORY ALTER COLUMN sequence_id SET NOT NULL;

CREATE INDEX SPRING_AI_CHAT_MEMORY_CONVERSATION_ID_SEQUENCE_ID_IDX
ON SPRING_AI_CHAT_MEMORY(conversation_id, sequence_id);
```

请根据你的数据库调整标识符引号规则和行标识表达式（上述中的 `ctid`）。
`ROW_NUMBER() OVER (PARTITION BY conversation_id ORDER BY <timestamp>)` 模式在每个受支持的引擎上都能重现现有的每个会话的顺序。
另外，由于对话内存保存的是近期的会话上下文而非永久历史记录，你也可以从更新后的 `schema-<platform>.sql` 脚本中删除并重新创建该表。

### Options 不可变性与默认值 {#_options_immutability_and_default_values}

#### Options 的严格不可变性 {#_strict_immutability_for_options}

Options 类（如 `ChatOptions`、`EmbeddingOptions` 等）现在具有严格的不可变性。
Options 内部的集合（如 `toolCallbacks`、`stopSequences`、`customHeaders`）现在作为不可修改的集合存储。
此外，现在使用可为空的集合代替空集合，以更好地表示值的缺失。

##### 影响 {#_impact_19}

- `ChatOptions#copy()` 和 `*Options#fromOptions(*Options)` 方法已被移除，因为 Options 现已严格不可变。
- 修改 Options 的 getter 返回的集合将抛出 `UnsupportedOperationException`。

##### 迁移 {#_migration_21}

若要创建 Options 实例的修改副本，请使用 `mutate()` 方法代替 `copy()` 或 `fromOptions()`：

```java
// 迁移前
OllamaChatOptions options = originalOptions.copy();
options.setFoo("...");

// 迁移后
OllamaChatOptions options = originalOptions.mutate()
        .foo("...")
        .build();
```

#### 默认值移至 Options 构造函数 {#_default_values_moved_to_options_constructors}

Options 的默认值（如默认模型名称、温度等）已从 `Model` 实现和 `*Properties` 配置类移动到 Options 构造函数本身。
`*Properties` 类中的默认配置属性已被移除，因为它们不再需要，并且应与 Options 级别的默认值保持一致。

##### 影响 {#_impact_20}

- `ChatModel#getDefaultOptions()` 已弃用，推荐使用 `ChatModel#getOptions()`。
- 默认值不再在 `*Properties` 类中重复定义。

##### 迁移 {#_migration_22}

在检索模型的默认 Options 时，使用 `getOptions()` 代替 `getDefaultOptions()`：

```java
// 迁移前
ChatOptions options = chatModel.getDefaultOptions();

// 迁移后
ChatOptions options = chatModel.getOptions();
```

#### 配置属性扁平化 {#_configuration_properties_flattening}

基于上述聊天配置的变更，所有其他模型（Embedding、Image、Audio、Moderation、OCR 等）的配置属性不再使用 `.options` 前缀。
例如，原先的 `spring.ai.openai.embedding.options.model` 现在为 `spring.ai.openai.embedding.model`。
为 `.options` 变体提供了已弃用的配置属性，以确保更平滑的迁移体验。

##### 影响 {#_impact_21}

- `*Properties` 类中的 `getOptions()` 方法已被弃用。
- `*Properties` 中嵌套的 `Options` 类已被弃用。
- `toOptions()` 方法已从嵌套的 `Options` 类移至根 `*Properties` 类。

##### 迁移 {#_migration_23}

更新你的 `application.properties` 或 `application.yml`，以从属性键中移除 `.options` 片段。

```properties
# 迁移前
spring.ai.openai.embedding.options.model=text-embedding-3-small

# 迁移后
spring.ai.openai.embedding.model=text-embedding-3-small
```

在 Java 代码中，直接使用根属性类来访问 Options 或调用 `toOptions()`：

```java
// 迁移前
String model = properties.getOptions().getModel();
OpenAiEmbeddingOptions options = properties.getOptions().toOptions();

// 迁移后
String model = properties.getModel();
OpenAiEmbeddingOptions options = properties.toOptions();
```

#### 将 Options Builder 中的 `N()` 重命名为 `n()` {#_renamed_n_to_n_in_options_builders}

各种 `*Options` 和配置属性类中的 `N()` Builder 方法已重命名为 `n()`，以符合 Java 命名约定。

##### 影响 {#_impact_22}

- 任何在这些 Builder 上调用 `.N(value)` 的 Java 代码都将无法编译。

##### 迁移 {#_migration_24}

更新你的代码以改用 `.n(value)`。

```java
// 迁移前
OpenAiChatOptions.builder().N(1).build();

// 迁移后
OpenAiChatOptions.builder().n(1).build();
```

### Ollama {#_ollama}

#### 重命名：`spring.ai.ollama.chat.think-option` 改为 `spring.ai.ollama.chat.think` {#_renamed_spring_ai_ollama_chat_think_option_to_spring_ai_ollama_chat_think}

`spring.ai.ollama.chat.think-option` 配置属性已重命名为 `spring.ai.ollama.chat.think`。

请相应更新你的 `application.properties` 或 `application.yml`：

```properties
# 迁移前
spring.ai.ollama.chat.think-option=true

# 迁移后
spring.ai.ollama.chat.think=true
```

### MiniMax 专用支持被 Anthropic 支持取代 {#_minimax_dedicated_support_superseded_by_anthropic_support}

MiniMax 专用支持已被移除，转为推荐按照 [MiniMax 官方建议](https://platform.minimax.io/docs/api-reference/text-anthropic-api) 使用 Anthropic 支持。
请改用 Spring AI Anthropic 支持，将其配置为使用 `https://api.minimax.io/anthropic` 基本 URL 和 MiniMax 模型。
不再支持嵌入（Embeddings）。

### JSON 工具类重构 {#_json_utilities_refactoring}

#### 新增：`JsonHelper` 与更新后的 `JacksonUtils` {#_new_jsonhelper_and_updated_jacksonutils}

`spring-ai-commons` 中引入了一个新的 `JsonHelper` 类，作为执行 JSON 序列化和反序列化的规范方式。
它是可实例化的并接受自定义的 `JsonMapper`，使得按用例自定义 JSON 行为变得非常简单。
`JacksonUtils` 新增了一个 `getDefaultJsonMapper()` 静态方法，返回一个共享的预配置 `JsonMapper` 实例。

`JsonHelper` 集中管理了以前分散在 `JsonParser`、`ModelOptionsUtils` 和 `McpJsonParser` 中的 JSON 操作。
默认构造函数使用来自 `JacksonUtils.getDefaultJsonMapper()` 的共享映射器。
如果需要不同的序列化设置，可以注入自定义的 `JsonMapper`：

```java
// 默认 — 使用来自 JacksonUtils 的共享 JsonMapper
JsonHelper jsonHelper = new JsonHelper();

// 自定义 — 提供你自己的 JsonMapper
JsonMapper myMapper = JsonMapper.builder()
    .addModule(new JavaTimeModule())
    .build();
JsonHelper customHelper = new JsonHelper(myMapper);
```

#### 弃用：`JsonParser` {#_deprecated_jsonparser}

`JsonParser`（位于 `org.springframework.ai.util.json`）已被弃用并计划移除。
所有方法现在都委托给 `JsonHelper`。

##### 影响 {#_impact_23}

调用 `JsonParser` 方法的代码在编译时将看到弃用警告。

##### 迁移 {#_migration_25}

| 迁移前 | 迁移后 |
| --- | --- |
| `JsonParser.getJsonMapper()` | `JacksonUtils.getDefaultJsonMapper()` |
| `JsonParser.fromJson(json, MyType.class)` | `jsonHelper.fromJson(json, MyType.class)` |
| `JsonParser.fromJson(json, type)` | `jsonHelper.fromJson(json, type)` |
| `JsonParser.toJson(object)` | `jsonHelper.toJson(object)` |
| `JsonParser.toTypedObject(value, type)` | `jsonHelper.convertToTypedObject(value, type)` |

#### 移除：`ModelOptionsUtils` 中的 JSON 方法 {#_removed_json_methods_from_modeloptionsutils}

由于模型 Options 不再直接依赖 Jackson，`ModelOptionsUtils` 的以下成员已被移除。

| 已移除成员 | 替代方案 |
| --- | --- |
| `ModelOptionsUtils.JSON_MAPPER` | `JacksonUtils.getDefaultJsonMapper()` |
| `ModelOptionsUtils.jsonToMap(String)` | `jsonHelper.fromJsonToMap(json)` |
| `ModelOptionsUtils.jsonToObject(String, Class<T>)` | `jsonHelper.fromJson(json, type)` |
| `ModelOptionsUtils.toJsonString(Object)` | `jsonHelper.toJson(object)` |
| `ModelOptionsUtils.toJsonStringPrettyPrinter(Object)` | `JacksonUtils.getDefaultJsonMapper().writerWithDefaultPrettyPrinter().writeValueAsString(object)` |
| `ModelOptionsUtils.getJsonSchema(Type, boolean)` | `JsonSchemaUtils.getJsonSchema(type, toUpperCase)` |
| `ModelOptionsUtils.getJsonSchema(Type)` | `JsonSchemaUtils.getJsonSchema(type)` |
| `ModelOptionsUtils.toUpperCaseTypeValues(ObjectNode)` | `JsonSchemaUtils.toUpperCaseTypeValues(node)` |

##### 影响 {#_impact_24}

引用已移除字段或方法的代码将无法编译。

##### 迁移 {#_migration_26}

```java
// 迁移前
import org.springframework.ai.model.ModelOptionsUtils;

Map<String, Object> map = ModelOptionsUtils.jsonToMap(jsonString);
String json = ModelOptionsUtils.toJsonString(myObject);
JsonMapper mapper = ModelOptionsUtils.JSON_MAPPER;

// 迁移后
import org.springframework.ai.util.JsonHelper;
import org.springframework.ai.util.JacksonUtils;

private static final JsonHelper jsonHelper = new JsonHelper();

Map<String, Object> map = jsonHelper.fromJsonToMap(jsonString);
String json = jsonHelper.toJson(myObject);
JsonMapper mapper = JacksonUtils.getDefaultJsonMapper();
```

#### 移除：`McpJsonParser` {#_removed_mcpjsonparser}

`McpJsonParser`（位于 `org.springframework.ai.mcp.annotation.method.tool.utils`）已被删除。
其功能现已由 `JsonHelper` 涵盖。

##### 迁移 {#_migration_27}

| 迁移前 | 迁移后 |
| --- | --- |
| `McpJsonParser.toMap(object)` | `jsonHelper.convertToMap(object)` |
| `McpJsonParser.fromMap(map, MyType.class)` | `jsonHelper.convertFromMap(map, MyType.class)` |
| `McpJsonParser.fromMap(map, typeReference)` | `jsonHelper.convertFromMap(map, parameterizedTypeReference)` |

### MCP Elicitation API：`TypeReference` 替换为 `ParameterizedTypeReference` {#_mcp_elicitation_api_typereference_replaced_by_parameterizedtypereference}

在 `McpAsyncRequestContext` 和 `McpSyncRequestContext` 中，先前接受 `tools.jackson.core.type.TypeReference<T>` 的 `elicit(…)` 重载现在接受 `org.springframework.core.ParameterizedTypeReference<T>`。

#### 影响 {#_impact_25}

任何使用 Jackson 的 `TypeReference` 调用这些方法的代码都将无法编译。

受影响的方法签名：

- `McpAsyncRequestContext.elicit(TypeReference<T>)`
- `McpAsyncRequestContext.elicit(Consumer<ElicitationSpec>, TypeReference<T>)`
- `McpSyncRequestContext.elicit(TypeReference<T>)`
- `McpSyncRequestContext.elicit(Consumer<ElicitationSpec>, TypeReference<T>)`

#### 迁移 {#_migration_28}

将 Jackson 的 `TypeReference` 匿名类替换为 Spring 的 `ParameterizedTypeReference` 匿名类：

```java
// 迁移前
import tools.jackson.core.type.TypeReference;

Mono<StructuredElicitResult<Map<String, Object>>> result =
    context.elicit(e -> e.message("Please fill in the form"),
        new TypeReference<Map<String, Object>>() {});

// 迁移后
import org.springframework.core.ParameterizedTypeReference;

Mono<StructuredElicitResult<Map<String, Object>>> result =
    context.elicit(e -> e.message("Please fill in the form"),
        new ParameterizedTypeReference<Map<String, Object>>() {});
```

相同的更改适用于 `McpSyncRequestContext`：

```java
// 迁移前
StructuredElicitResult<Person> result =
    context.elicit(e -> e.message("Provide your details"),
        new TypeReference<Person>() {});

// 迁移后
StructuredElicitResult<Person> result =
    context.elicit(e -> e.message("Provide your details"),
        new ParameterizedTypeReference<Person>() {});
```

### Google GenAI Embedding：`GoogleGenAiEmbeddingConnectionDetails` 包变更 {#_google_genai_embedding_googlegenaiembeddingconnectiondetails_package_change}

`GoogleGenAiEmbeddingConnectionDetails` 已从 `org.springframework.ai.google.genai`
移动到 `org.springframework.ai.google.genai.embedding`。

#### 影响 {#_impact_26}

任何直接导入 `GoogleGenAiEmbeddingConnectionDetails` 的代码都将无法编译。

#### 迁移 {#_migration_29}

更新 import 语句：

```java
// 迁移前
import org.springframework.ai.google.genai.GoogleGenAiEmbeddingConnectionDetails;

// 迁移后
import org.springframework.ai.google.genai.embedding.GoogleGenAiEmbeddingConnectionDetails;
```

### ChatClient 工具调用 {#_chatclient_tool_calling}

#### 自动 `ToolCallingAdvisor` 注册 {#_automatic_toolcallingadvisor_registration}

`ChatClient` 现在总是在 Advisor 链中自动注册 `ToolCallingAdvisor`（除非显式禁用），因此模型请求的工具调用会自动处理，无论工具是静态配置的还是由另一个 Advisor 在运行时注入的。

##### 影响 {#_impact_27}

显式添加 `ToolCallingAdvisor` 的现有代码将在链中存在两个该 Advisor——一次来自显式添加，一次来自自动注册。

##### 迁移 {#_migration_30}

从链中移除显式的 `ToolCallingAdvisor`，由自动注册来处理。
如果需要自定义配置，可以在构建 `ChatClient` 时提供预配置的 `ToolCallingAdvisor.Builder`（请参阅 [自定义默认 ToolCallingAdvisor](../chatclient/advisors.md#_customizing_the_default_toolcallingadvisor) 节），或者禁用自动注册并手动注册 Advisor：

```java
// 迁移前 — 手动注册
chatClient.prompt("What's the weather?")
    .tools(weatherTool)
    .advisors(ToolCallingAdvisor.builder().build())
    .call().content();

// 迁移后 — 由自动注册处理；无需显式指定 Advisor
chatClient.prompt("What's the weather?")
    .tools(weatherTool)
    .call().content();

// 或者显式禁用自动注册以保持完全控制
chatClient.prompt("What's the weather?")
    .tools(weatherTool)
    .advisors(
        AdvisorParams.toolCallingAdvisorAutoRegister(false),
        ToolCallingAdvisor.builder().build()
    )
    .call().content();
```

#### 新增：`ToolAdvisor` 标记接口 {#_new_tooladvisor_marker_interface}

添加了一个 `ToolAdvisor` 标记接口。
`ToolCallingAdvisor` 实现了它。
`DefaultChatClient` 会检查该标记以决定是否自动注册 `ToolCallingAdvisor`——如果链中的任何 Advisor 已实现 `ToolAdvisor`，则跳过自动注册。

拥有工具调用生命周期的自定义 Advisor 应该实现 `ToolAdvisor`，以防止自动添加重复的 `ToolCallingAdvisor`。

#### 新增：`MemoryAdvisor` 标记接口 {#_new_memoryadvisor_marker_interface}

添加了一个 `MemoryAdvisor` 标记接口。
`BaseChatMemoryAdvisor` 现在扩展了它。
`DefaultChatClient` 使用该标记来检测下游内存 Advisor，并在存在该 Advisor 时禁用 `ToolCallingAdvisor` 的内部会话历史记录。

未扩展 `BaseChatMemoryAdvisor` 但应与工具调用自动注册逻辑集成的自定义内存 Advisor 应该实现 `MemoryAdvisor`。

#### 新增：用于自定义 `ToolCallingAdvisor` 配置的 `ChatClient.builder()` 重载 {#_new_chatclient_builder_overload_for_custom_toolcallingadvisor_configuration}

新增了一个 5 参数的 `ChatClient.builder()` 静态方法和对应的 `DefaultChatClientBuilder` 构造函数，它们接受一个 `ToolCallingAdvisor.Builder<?>` 来配置自动注册期间使用的 Advisor：

```java
ChatClient chatClient = ChatClient
    .builder(chatModel, observationRegistry, null, null,
            ToolCallingAdvisor.builder().toolCallingManager(myToolCallingManager))
    .build();
```

Spring Boot 用户应优先考虑以下方式之一：

- 设置 `spring.ai.chat.client.tool-calling.advisor-order` 来控制 Advisor 在链中的位置。
- 声明一个 `ToolCallingAdvisor.Builder<?>` Bean 以完全替换自动配置的 Builder（通过 `@ConditionalOnMissingBean` 抑制）。

#### 移除：`ChatClient` 上的 `ToolSpec` Consumer API {#_removed_toolspec_consumer_api_on_chatclient}

`tools(Consumer<ToolSpec>)` / `defaultTools(Consumer<ToolSpec>)` API 以及 `ChatClient.ToolSpec` 接口已被移除。
`tools(Object…)` / `defaultTools(Object…)` 方法现在直接接受 `ToolCallback`、`ToolCallbackProvider`、带有 `@Tool` 注解的 POJO 实例，以及这些类型的集合或数组。
上下文通过专用的 `toolContext()` / `defaultToolContext()` 方法单独设置。

##### 迁移 {#_migration_31}

```java
// 迁移前
chatClient.prompt()
    .tools(t -> t.callbacks(myCallback).context("tenantId", "acme"))
    .call().content();

// 迁移后
chatClient.prompt()
    .tools(myCallback)
    .toolContext(Map.of("tenantId", "acme"))
    .call().content();
```

`ChatClientRequestSpec` 上的各个 `toolCallbacks()` 方法和 `ChatClient.Builder` 上的 `defaultToolCallbacks()` 已弃用，推荐使用 `tools(Object…)` / `defaultTools(Object…)`.

#### 变更：`MethodToolCallbackProvider` 抛出 `IllegalArgumentException` 而非 `IllegalStateException` {#_changed_methodtoolcallbackprovider_throws_illegalargumentexception_instead_of_illegalstateexception}

`MethodToolCallbackProvider` 现在在以下两种情况下抛出 `IllegalArgumentException`（而非 `IllegalStateException`）：

- 当工具对象没有带有 `@Tool` 注解的方法时。
- 当多个工具对象生成具有重复名称的回调时。

##### 影响 {#_impact_28}

捕获来自 `MethodToolCallbackProvider`（直接或通过 `ToolCallbacks.from()`）的 `IllegalStateException` 的代码必须进行更新。

```java
// 迁移前
try {
    ToolCallbacks.from(myObject);
}
catch (IllegalStateException e) { ... }

// 迁移后
try {
    ToolCallbacks.from(myObject);
}
catch (IllegalArgumentException e) { ... }
```

#### 移除：Spring Bean 工具解析 (`SpringBeanToolCallbackResolver`) {#_removed_spring_bean_tool_resolution_springbeantoolcallbackresolver}

`SpringBeanToolCallbackResolver` 以及声明纯 `Function` / `Supplier` / `Consumer` Bean 并通过 `toolNames()` 按名称引用它们的模式已被移除。
`toolNames()` 方法已从所有聊天选项类和 `ChatClient` 中移除。

##### 迁移 {#_migration_32}

直接声明 `ToolCallback` Bean，而不是原始的函数式 Bean：

```java
// 迁移前 — 在运行时按名称解析的纯 Function Bean
@Bean
@Description("Get the weather in location")
Function<WeatherRequest, WeatherResponse> currentWeather() {
    return weatherService::getWeather;
}

// 迁移后 — 显式 ToolCallback Bean
@Bean
ToolCallback currentWeather() {
    return FunctionToolCallback.builder("currentWeather", weatherService::getWeather)
        .description("Get the weather in location")
        .inputType(WeatherRequest.class)
        .build();
}
```

然后直接通过 `tools()` 注册该 Bean：

```java
chatClient.prompt("What's the weather like in Copenhagen?")
    .tools(currentWeather)
    .call().content();
```

或者，使用带有 `@Tool` 注解的方法作为声明式方法（请参阅 [Tools API](../tools/index.md)）。

### Cloud Bindings {#_cloud_bindings}

为 [github.com/spring-cloud/spring-cloud-bindings](https://github.com/spring-cloud/spring-cloud-bindings) 提供集成的 `spring-ai-spring-cloud-bindings` 模块已被移除。

### BeanOutputConverter JSON Schema 生成 {#_beanoutputconverter_json_schema_generation}

`BeanOutputConverter` 现在将 JSON Schema 生成委托给 `JsonSchemaGenerator`，使结构化输出转换与用于工具调用的 JSON Schema 行为保持一致。

#### 影响 {#_impact_29}

- Kotlin 中主构造函数中可选的属性（可为空或声明了默认值）不再包含在 JSON Schema 的 `required` 数组中。
- 使用 `@JsonProperty(required = false)` 注解的属性，包括未指定 `required` 的 `@JsonProperty` 声明，不再被视为必填项。
- 生成的 Schema 现在包含基元类型的 OpenAPI 风格 `format` 提示（例如 `int` 对应 `int32`，`long` 对应 `int64`，`LocalDateTime` 对应 `date-time`），与工具调用使用的格式约定相匹配。
- `BeanOutputConverter.postProcessSchema(JsonNode)` 扩展点已被移除。
  重写该方法的自定义子类将无法编译。

#### 迁移 {#_migration_33}

若要自定义 JSON Schema 生成，请重写 `BeanOutputConverter.generateSchema()`。
子类可以通过委托给 `super.generateSchema()` 来对默认 Schema 进行后处理。

```java
// 迁移前
class CustomConverter extends BeanOutputConverter<MyType> {

    CustomConverter() {
        super(MyType.class);
    }

    @Override
    protected void postProcessSchema(JsonNode schema) {
        // 修改 schema
    }
}

// 迁移后
class CustomConverter extends BeanOutputConverter<MyType> {

    CustomConverter() {
        super(MyType.class);
    }

    @Override
    protected String generateSchema() {
        String schema = super.generateSchema();
        // 对 schema 进行后处理
        return schema;
    }
}
```

### Azure Cosmos DB 支持 {#_azure_cosmos_db_support}

Azure Cosmos DB 向量存储（`spring-ai-azure-cosmos-db-store`）和对话内存仓库（`spring-ai-model-chat-memory-repository-cosmos-db`）模块，连同其对应的自动配置和 Starter，已从 Spring AI 项目中移除。

Azure Cosmos DB 支持现在作为由 Azure Cosmos DB 团队维护的外部模块提供。
有关文档和依赖项坐标，请参阅 [azurecosmosdb.github.io/spring-ai/docs/index.html](https://azurecosmosdb.github.io/spring-ai/docs/index.html)。

### MCP SDK 重大变更：必填字段 {#_mcp_sdk_breaking_changes_required_fields}

MCP SDK 通过紧凑型 Record 构造函数中的 `Assert.notNull()`，在构造时将先前可选的字段强制要求为必填项。

#### 重大变更：`CreateMessageResult` — `model` 现为必填 {#_breaking_createmessageresult_model_now_required}

```java
// 迁移前
CreateMessageResult.builder()
    .content(TextContent.builder(response).build())
    .build();

// 迁移后
CreateMessageResult.builder(Role.ASSISTANT, response, modelHint)
    .build();
```

#### 重大变更：`CreateMessageRequest` — `maxTokens` 现为必填 {#_breaking_createmessagerequest_maxtokens_now_required}

```java
// 迁移前
CreateMessageRequest.builder()
    .messages(messages)
    .build();

// 迁移后
CreateMessageRequest.builder(messages, 500)
    .build();
```

#### 已弃用的 Builder API {#_deprecated_builder_apis}

以下无参构造函数和 `builder()` 方法已被弃用，推荐使用预先要求必填参数的工厂方法：

| 已弃用 | 替代方案 |
| --- | --- |
| `new TextContent(text)` | `TextContent.builder(text).build()` |
| `new ReadResourceResult(contents)` | `ReadResourceResult.builder(contents).build()` |
| `new GetPromptResult(description, messages)` | `GetPromptResult.builder(messages).description(description).build()` |
| `new ProgressNotification(token, progress, total, message)` | `ProgressNotification.builder(token, progress).total(total).message(message).build()` |
| `LoggingMessageNotification.builder()` | `LoggingMessageNotification.builder(level, data)` |
| `ElicitRequest.builder()` | `ElicitRequest.builder(message, requestedSchema)` |
| `CallToolRequest.builder()` | `CallToolRequest.builder(name)` |

### 可观测性 {#_observability}

#### 工具调用 {#_tool_calling_2}

针对工具调用操作生成的观测指标发生如下变化：

- span 名称由 `tool_call <tool-name>` 变为 `execute_tool <tool-name>`。
- 指标/span 属性 `gen_ai.operation.name` 的值由 `framework` 变为 `execute_tool`。
- 引入了新的 `spring.ai.tool.type` 指标/span 属性以捕获工具类型（例如 `function`）。
- 引入了新的 `spring.ai.tool.call.id` span 属性以捕获聊天模型标识的工具调用 ID。

### 移除的模块 {#_removed_modules}

#### `spring-ai-hanadb-store` 模块移除 {#_spring_ai_hanadb_store_module_removal}

`spring-ai-hanadb-store` 模块已从 Spring AI 中***移除***。

### 对话内存 Advisor：Conversation ID 现为必填项 {#_chat_memory_advisors_conversation_id_is_now_required}

对于内置的内存 Advisor（`MessageChatMemoryAdvisor` 和 `VectorStoreChatMemoryAdvisor`），Conversation ID 不再是可选的。
通过这些 Advisor 进行的每次调用都必须通过 Advisor 上下文提供 `ChatMemory.CONVERSATION_ID`。
如果该值缺失或为 `null`，Advisor 将立即抛出 `IllegalArgumentException`。

#### 移除：`ChatMemory.DEFAULT_CONVERSATION_ID` {#_removed_chatmemory_default_conversation_id}

常量 `ChatMemory.DEFAULT_CONVERSATION_ID`（值为 `"default"`）已从 `ChatMemory` 接口中移除。

##### 影响 {#_impact_30}

引用此常量的代码将无法编译。

##### 迁移 {#_migration_34}

将对 `ChatMemory.DEFAULT_CONVERSATION_ID` 的任何引用替换为显式会话 ID 字符串或从你的会话/用户上下文中派生的值。

```java
// 迁移前
String conversationId = ChatMemory.DEFAULT_CONVERSATION_ID;

// 迁移后
String conversationId = "my-conversation-id";
```

#### 移除：内存 Advisor 上的 `.conversationId()` Builder 方法 {#_removed_conversationid_builder_method_on_memory_advisors}

`.conversationId(String)` Builder 方法已从 `MessageChatMemoryAdvisor.Builder` 和 `VectorStoreChatMemoryAdvisor.Builder` 中移除。
不再支持在构造时设置默认 Conversation ID。

##### 影响 {#_impact_31}

在这些 Builder 上调用 `.conversationId()` 的代码将无法编译。

##### 迁移 {#_migration_35}

移除 `.conversationId()` Builder 调用，始终在调用时通过 Advisor 上下文使用 `ChatMemory.CONVERSATION_ID` 提供 Conversation ID：

```java
// 迁移前
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory)
        .conversationId("my-session")
        .build())
    .build();

chatClient.prompt()
    .user("Hello!")
    .call()
    .content();

// 迁移后
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory).build())
    .build();

chatClient.prompt()
    .user("Hello!")
    .advisors(a -> a.param(ChatMemory.CONVERSATION_ID, "my-session"))
    .call()
    .content();
```

#### 变更：`BaseChatMemoryAdvisor.getConversationId()` 签名 {#_changed_basechatmemoryadvisor_getconversationid_signature}

默认方法 `BaseChatMemoryAdvisor.getConversationId(Map, String)` 已替换为 `getConversationId(Map)`。

##### 影响 {#_impact_32}

重写或调用双参数形式的自定义 Advisor 实现将无法编译。

##### 迁移 {#_migration_36}

将重写和调用点更新为单参数形式。
在调用该方法之前，确保上下文始终包含 `ChatMemory.CONVERSATION_ID`。

```java
// 迁移前
String conversationId = getConversationId(context, this.defaultConversationId);

// 迁移后
String conversationId = getConversationId(context); // 若 CONVERSATION_ID 缺失则抛出异常
```

### 移除：`PromptChatMemoryAdvisor` {#_removed_promptchatmemoryadvisor}

`PromptChatMemoryAdvisor` 已被移除。
请使用 `MessageChatMemoryAdvisor` 作为替代方案。

#### 影响 {#_impact_33}

导入或引用 `PromptChatMemoryAdvisor` 的代码将无法编译。

#### 迁移 {#_migration_37}

将 `PromptChatMemoryAdvisor` 替换为 `MessageChatMemoryAdvisor`。
Builder API 完全相同。
`MessageChatMemoryAdvisor` 不会将内存作为纯文本注入到系统提示词中，而是将对话历史记录直接作为聊天消息包含在提示词中。

```java
// 迁移前
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(PromptChatMemoryAdvisor.builder(chatMemory).build())
    .build();

// 迁移后
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory).build())
    .build();
```

### ChatClient Options 现要求传入 Builder {#_chatclient_options_now_require_a_builder}

使用 `ChatClient` 时，`.options()` / `.defaultOptions()` 方法现在接受 `ChatOptions.Builder`（或任何特定于提供商的 Builder 子类型），而不是完全构建好的 `ChatOptions` 实例。
此项变更通过方法的泛型类型约束 `<B extends ChatOptions.Builder<?>>` 在编译时进行强制约束。

Options Builder 在调用第一个 Advisor 之前与模型的默认 Options 合并，因此只有你显式设置的字段才会覆盖默认值。

```java
// 迁移前 — 传递构建好的 ChatOptions 实例（在 ChatClient 中无法再编译）
ChatOptions opts = AnthropicChatOptions.builder()
    .maxTokens(100)
    .temperature(0.7)
    .build();
String response = chatClient.prompt("Tell me a joke")
    .options(opts)
    .call().content();

// 迁移后 — 直接传递 Builder
String response = chatClient.prompt("Tell me a joke")
    .options(AnthropicChatOptions.builder()
        .maxTokens(100)
        .temperature(0.7))
    .call().content();
```

::: info
此限制仅适用于 `ChatClient`。
当直接调用 `ChatModel.call(Prompt)` 时，Prompt 必须携带模型所期望的具体类型的完全构建好的 `ChatOptions` 实例（*例如* `AnthropicChatModel` 对应 `AnthropicChatOptions`）。
`ChatModel` ***不会***合并 Options：如果 `Prompt.getOptions()` 非空，则原样使用；如果为 `null`，则使用模型自身的默认 Options。
在 `ChatModel` 级别不会发生部分合并。
:::

#### 从公共 API 中移除 `buildRequestPrompt` {#_buildrequestprompt_removed_from_public_api}

`buildRequestPrompt` 方法不再属于公共 API。
此前它是被错误公开的，现已恢复为私有（private）或包私有（package-private）可见性。

### 过渡到 OpenAI Java SDK {#_openai_java_sdk_transition}

Spring AI 现已在 `spring-ai-openai` 模块底层为所有 OpenAI 模型（Chat、Embeddings、Image、Audio Speech、Audio Transcription 和 Moderation）使用官方 `openai-java` SDK。

这一过渡应当是无缝的，对于 `spring-ai-openai` 模块的现有用户而言，***预计不会出现重大的破坏性变更***。
所有属性（带有 `spring.ai.openai.*` 前缀）、Builder 和 Options 均完整保留。
现有的 `extraBody` 配置参数透明地映射到底层 `openai-java` SDK 中的 `additionalBodyProperties`。

#### `spring-ai-azure-openai` 模块移除 {#_spring_ai_azure_openai_module_removal}

`spring-ai-azure-openai` 模块（及其关联的 Spring Boot starter `spring-ai-starter-model-azure-openai` 和自动配置 `spring-ai-autoconfigure-model-azure-openai`）已从 Spring AI 中***移除***。

现有用户应改用 `spring-ai-openai` 模块（及相关的 starter 和自动配置），并相应调整类名（例如移除 `Azure` 前缀）和配置属性。

#### `spring-ai-openai-sdk` 模块移除 {#_spring_ai_openai_sdk_module_removal}

`spring-ai-openai-sdk` 模块（及其关联的 Spring Boot starter `spring-ai-starter-model-openai-sdk` 和自动配置 `spring-ai-autoconfigure-model-openai-sdk`）已从 Spring AI 中***移除***。

现有用户应改用 `spring-ai-openai` 模块（及相关的 starter 和自动配置），并相应调整类名（例如移除 `Sdk` 后缀）和配置属性。

#### `spring-ai-oci-genai` 模块移除 {#_spring_ai_oci_genai_module_removal}

相关模块现在可以在 [github.com/oracle/spring-cloud-oracle/tree/main/spring-ai-oracle](https://github.com/oracle/spring-cloud-oracle/tree/main/spring-ai-oracle) 找到。

### MCP Java SDK 升级至 2.0.0 {#_mcp_java_sdk_upgraded_to_2_0_0}

Spring AI 2.0.0 将 MCP Java SDK 从 `1.1.x` 升级到了 `2.0.0`。
此版本在 SDK 级别引入了多项破坏性变更，可能会影响直接与 MCP 类型进行交互的应用程序。

#### 服务端工具输入校验默认启用 {#_server_side_tool_input_validation_enabled_by_default}

MCP 服务端现在在调用工具处理程序之前，会根据工具的 JSON Schema 对传入的工具实参进行校验。
校验失败将生成一个带有 `isError=true` 和描述性错误消息的 `CallToolResult`。

##### 影响 {#_impact_34}

先前接受宽松类型或缺失工具实参的现有 MCP 服务端，现在可能会向发送不符合规范实参的客户端返回校验错误。

##### 迁移 {#_migration_38}

确保你的工具定义携带准确的 JSON Schema，并且所有客户端发送符合规范的实参。
若要禁用校验并恢复 2.0 之前的行为，请在服务端 Builder 上设置 `validateToolInputs(false)`：

```java
McpServer.sync(transportProvider)
    .validateToolInputs(false)
    .tool(myTool, handler)
    .build();
```

::: info
当使用 `@McpTool` 注解时，Spring AI 会自动从方法形参生成 JSON Schema。
这些 Schema 与内置校验器兼容，无需额外操作。
:::

#### `Tool.inputSchema` 从 `JsonSchema` 更改为 `Map<String, Object>` {#_tool_inputschema_changed_from_jsonschema_to_map}

`McpSchema.Tool.inputSchema()`（以及 `outputSchema()`）现在返回 `Map<String, Object>`，而不是之前的 `JsonSchema` Record。
这允许任意 JSON Schema 方言关键字（`$ref`、`unevaluatedProperties`、供应商扩展）进行往返传输而不会被截断。

##### 影响 {#_impact_35}

将 `tool.inputSchema()` 作为 `JsonSchema` 对象使用的代码将无法编译。

##### 迁移 {#_migration_39}

切换为 `Map<String, Object>`：

```java
// 迁移前
McpSchema.JsonSchema schema = tool.inputSchema();

// 迁移后
Map<String, Object> schema = tool.inputSchema();
```

通过 `McpSchema.Tool.Builder` 构建工具时，已弃用的 `inputSchema(JsonSchema)` 辅助方法仍可用于向后兼容，但建议优先使用 `inputSchema(Map)` 或 `inputSchema(McpJsonMapper, String)`。

::: info
使用 `@McpTool` 注解或 Spring AI 的 `SyncMcpToolProvider` / `AsyncMcpToolProvider` 的应用程序不受影响——Spring AI 在内部处理 Schema 生成。
:::

#### 从 HTTP Client Transport 中移除 `Builder.customizeRequest()` {#_builder_customizerequest_removed_from_http_client_transports}

已弃用的 `Builder.customizeRequest()` 方法已从 `HttpClientSseClientTransport.Builder` 和 `HttpClientStreamableHttpTransport.Builder` 中移除。

##### 影响 {#_impact_36}

直接在这些 Builder 类型上调用 `.customizeRequest()` 的任何代码都将无法编译。

##### 迁移 {#_migration_40}

将 `customizeRequest()` 替换为 `httpRequestCustomizer()`（同步）或 `asyncHttpRequestCustomizer()`（异步）：

```java
// 迁移前
HttpClientSseClientTransport.builder(baseUrl)
    .customizeRequest(req -> req.header("Authorization", "Bearer token"))
    .build();

// 迁移后
HttpClientSseClientTransport.builder(baseUrl)
    .httpRequestCustomizer(req -> req.header("Authorization", "Bearer token"))
    .build();
```

::: info
如果你已经迁移到了 `McpClientCustomizer<B>` API，则无需执行进一步操作。
:::

#### 密封 MCP Schema 接口解除密封 {#_sealed_mcp_schema_interfaces_removed}

以下接口不再为密封（`sealed`）接口：
`McpSchema.JSONRPCMessage`、`McpSchema.Request`、`McpSchema.Result`、`McpSchema.Notification`、
`McpSchema.ResourceContents`、`McpSchema.CompleteReference` 以及 `McpSchema.Content`。

##### 影响 {#_impact_37}

对这些类型进行穷举式 `switch` 表达式且依赖密封层次结构实现完备性的代码，在缺少 `default` 分支的情况下将无法再编译。

##### 迁移 {#_migration_41}

为针对这些类型的任何穷举式 `switch` 添加 `default` 分支：

```java
// 迁移前（在 McpSchema.Content 为 sealed 时不需要 default）
String text = switch (content) {
    case McpSchema.TextContent tc   -> tc.text();
    case McpSchema.ImageContent ic  -> "[image]";
    case McpSchema.EmbeddedResource er -> "[resource]";
};

// 迁移后
String text = switch (content) {
    case McpSchema.TextContent tc   -> tc.text();
    case McpSchema.ImageContent ic  -> "[image]";
    case McpSchema.EmbeddedResource er -> "[resource]";
    default -> throw new IllegalArgumentException("Unknown content type: " + content);
};
```

::: info
这项变更不太可能影响大多数通过注解或 Spring AI 更高级抽象与 MCP 进行交互的 Spring AI 用户。
:::

### `Usage` 上的统一缓存用量指标 {#_unified_cache_usage_metrics_on_usage}

`org.springframework.ai.chat.metadata.Usage` 接口新增了两个默认方法：`getCacheReadInputTokens()` 和 `getCacheWriteInputTokens()`。
当提供商未报告对应数值时，两者均返回 `null`。

Anthropic、Bedrock Converse、OpenAI 和 Google GenAI 会填充它们：Anthropic 和 Bedrock 会在读写两个方向上填充，OpenAI 和 Google 仅填充缓存读取部分。

先前通过转换为原生类型或读取特定于提供商的元数据键来获取这些数值的代码，现在可以切换为调用接口方法。
有关示例，请参阅 [Prompt 缓存用量指标](../chatclient/response-metadata.md#_prompt_cache_usage_metrics)。

### Anthropic 模块 {#_anthropic_module}

`spring-ai-anthropic` 现基于 `com.anthropic:anthropic-java` 构建，而非此前自行编写的 `RestClient` / `WebClient` 实现。

对于大多数应用程序，此更改是透明的。
Maven 构件、`spring.ai.anthropic.*` 配置以及 `AnthropicChatModel` / `AnthropicChatOptions` / `ChatClient` API 均得以保留，通过 `ChatClient` 或 `ChatModel.call(Prompt)` 调用的代码无需任何更新。

但从 `org.springframework.ai.anthropic.api` 导入、使用 `AnthropicApi` 实参构造 `AnthropicChatModel`，或依赖旧版 `maxTokens` 默认值的代码则需要特别注意。

#### 影响 {#_impact_38}

- `org.springframework.ai.anthropic.api.AnthropicApi` 及其所有嵌套 record 类型（`ChatCompletionRequest`、`ContentBlock`、`Tool`、`ToolChoice*`、流式事件 record）均已移除。
  引用这些类型的代码将无法编译。
- 公共构造函数 `AnthropicChatModel(AnthropicApi, AnthropicChatOptions, …)` 已被移除。
  请使用 `AnthropicChatModel.builder()`。
- `AnthropicChatOptions#maxTokens` 的默认值从 `500` 更改为 `4096`。
  此前触及旧上限的响应现在运行时间会更长，相应的 token 用量也会更高。
- `AnthropicCacheOptions`、`AnthropicCacheStrategy`、`AnthropicCacheTtl`、`CacheBreakpointTracker` 和 `CacheEligibilityResolver` 已从 `api`（及 `api.utils`）移至根包 `org.springframework.ai.anthropic` 下。
- `AnthropicCacheType`、`StreamHelper` 和 `metadata.AnthropicRateLimit` 已移除；直接使用对应的 SDK 类型（`CacheControlEphemeral`、`AsyncStreamResponse<RawMessageStreamEvent>`、`RateLimitException`）。
- `CitationDocument` 已重命名为 `AnthropicCitationDocument`。
- `com.anthropic:anthropic-java` 会间接（传递性地）将 `com.squareup.okhttp3:okhttp` 引入类路径。

#### 迁移 {#_migration_42}

更新已移动的缓存与引用类的导入：

| 变更前 | 变更后 |
| --- | --- |
| `org.springframework.ai.anthropic.api.AnthropicCacheOptions` | `org.springframework.ai.anthropic.AnthropicCacheOptions` |
| `org.springframework.ai.anthropic.api.AnthropicCacheStrategy` | `org.springframework.ai.anthropic.AnthropicCacheStrategy` |
| `org.springframework.ai.anthropic.api.AnthropicCacheTtl` | `org.springframework.ai.anthropic.AnthropicCacheTtl` |
| `org.springframework.ai.anthropic.api.utils.CacheBreakpointTracker` | `org.springframework.ai.anthropic.CacheBreakpointTracker` |
| `org.springframework.ai.anthropic.api.utils.CacheEligibilityResolver` | `org.springframework.ai.anthropic.CacheEligibilityResolver` |
| `org.springframework.ai.anthropic.api.CitationDocument` | `org.springframework.ai.anthropic.AnthropicCitationDocument` |

`AnthropicCacheStrategy`（`NONE`、`TOOLS_ONLY`、`SYSTEM_ONLY`、`SYSTEM_AND_TOOLS`、`CONVERSATION_HISTORY`）和 `AnthropicCacheTtl`（`FIVE_MINUTES`、`ONE_HOUR`）保留相同的枚举值。

将直接使用构造函数的调用替换为构建器：

```java
// 变更前
AnthropicApi anthropicApi = new AnthropicApi(apiKey);
AnthropicChatModel chatModel = new AnthropicChatModel(anthropicApi, options);

// 变更后
AnthropicChatModel chatModel = AnthropicChatModel.builder()
    .apiKey(apiKey)
    .defaultOptions(options)
    .build();
```

如果您依赖 `500` token 的默认值来控制成本，请显式进行设置：

```java
AnthropicChatOptions.builder()
    .maxTokens(500)
    // ...
    .build();
```

[将 Anthropic 模块迁移到官方 Java SDK](./anthropic-sdk.md) 涵盖了其余内容：直接 SDK 访问、流式行为、Prompt 缓存、引用（citations）以及已移除的类型。

#### 新增聊天选项 {#_new_chat_options}

`spring-ai-anthropic` 还增加了四个新的聊天选项。
各选项的完整参考请参见 [Anthropic 聊天](../integrations/models/anthropic/chat.md)；主要亮点如下：

| 选项 | 新增内容 |
| --- | --- |
| 思考展示（Thinking display） | `thinkingEnabled` / `thinkingAdaptive` 构建器上的 `Display.SUMMARIZED` 和 `Display.OMITTED`，使 Claude 能够在不公开完整推理过程的情况下使用思考预算。 |
| 服务层级（Service tier） | 用于 Anthropic 优先容量层级的 `AnthropicServiceTier.AUTO` / `STANDARD_ONLY`。配置属性 `spring.ai.anthropic.chat.service-tier`。 |
| 内置 Web 搜索（Built-in web search） | `AnthropicWebSearchTool` 允许 Claude 在请求期间搜索 Web。配置属性位于 `spring.ai.anthropic.chat.web-search-tool.*` 下。 |
| 推理地域（Inference geo） | 用于数据驻留路由的 `inferenceGeo("us")` 或 `inferenceGeo("eu")`。配置属性 `spring.ai.anthropic.chat.inference-geo`。 |

::: info
如果您从 `1.1.x`（或 `1.0.x`）进行升级，请参阅[将 Anthropic 模块迁移到官方 Java SDK](./anthropic-sdk.md)以获取完整的 `RestClient` → SDK 迁移指南。
:::

### MCP 注解已迁移至 Spring AI {#_mcp_annotations_migrated_into_spring_ai}

外部库 `org.springaicommunity:mcp-annotations` 已不再作为 `mcp-annotations` 模块的依赖项。
其包含的类现已归入 Spring AI 本身的新包结构下。

#### 影响 {#_impact_39}

- 所有 MCP 注解和提供者类均已采用新的完全限定名。
- Spring AI 不再传递性提供 `org.springaicommunity:mcp-annotations` 构件。
- 任何从 `org.springaicommunity.mcp.*` 导入的代码都将无法编译。

#### 包重命名 {#_package_rename}

| 旧包名 | 新包名 |
| --- | --- |
| `org.springaicommunity.mcp.annotation.*` | `org.springframework.ai.mcp.annotation.*` |
| `org.springaicommunity.mcp.method.*` | `org.springframework.ai.mcp.annotation.method.*` |
| `org.springaicommunity.mcp.provider.*` | `org.springframework.ai.mcp.annotation.provider.*` |

#### 迁移 {#_migration_43}

更新应用程序代码中的所有导入：

```java
// 变更前
import org.springaicommunity.mcp.annotation.McpTool;
import org.springaicommunity.mcp.annotation.McpPrompt;
import org.springaicommunity.mcp.annotation.McpResource;
import org.springaicommunity.mcp.annotation.McpSampling;
import org.springaicommunity.mcp.provider.tool.SyncMcpToolProvider;
import org.springaicommunity.mcp.provider.prompt.AsyncMcpPromptProvider;

// 变更后
import org.springframework.ai.mcp.annotation.McpTool;
import org.springframework.ai.mcp.annotation.McpPrompt;
import org.springframework.ai.mcp.annotation.McpResource;
import org.springframework.ai.mcp.annotation.McpSampling;
import org.springframework.ai.mcp.annotation.provider.tool.SyncMcpToolProvider;
import org.springframework.ai.mcp.annotation.provider.prompt.AsyncMcpPromptProvider;
```

如果您曾将 `org.springaicommunity:mcp-annotations` 声明为直接的 Maven 或 Gradle 依赖项，请将其移除——这些类现已由 Spring AI 的 `spring-ai-mcp-annotations` 模块提供。

#### 使用 OpenRewrite 进行自动化迁移 {#_automated_migration_with_openrewrite}

您可以使用提供的 OpenRewrite 方案自动化完成所有导入和依赖项更改。

通过命令行应用 [`migrate-to-2-0-0-M3.yaml`](https://github.com/spring-projects/spring-ai/blob/main/src/rewrite/migrate-to-2-0-0-M3.yaml) 方案：

```shell
mvn org.openrewrite.maven:rewrite-maven-plugin:6.32.0:run \
  -Drewrite.configLocation=https://raw.githubusercontent.com/spring-projects/spring-ai/refs/heads/main/src/rewrite/migrate-to-2-0-0-M3.yaml \
  -Drewrite.activeRecipes=org.springframework.ai.migration.M3MigrateMcpAnnotations \
  -Dmaven.compiler.failOnError=false
```

该方案会自动执行两项更改：

1. ***移除*** `org.springaicommunity:mcp-annotations` Maven 依赖项。
2. ***重写***所有 `.java` 文件中的 `import` 语句，使其指向新的 `org.springframework.ai.mcp.annotation.*` 包。

若要一次性运行所有 M3 迁移，请改为激活汇总方案 `org.springframework.ai.migration.MigrateToSpringAI200M3`。

### MCP Spring 传输模块已移至 Spring AI {#_mcp_spring_transport_modules_moved_to_spring_ai}

`mcp-spring-webflux` 和 `mcp-spring-webmvc` 传输模块不再由 MCP Java SDK 提供。
从 Spring AI 2.0 开始，它们已成为 Spring AI 项目本身的一部分。

#### 影响 {#_impact_40}

- 两个构件的 Maven group ID 均已变更。
- 所有特定于 Spring 的传输类的 Java 包名均已变更。
- MCP Java SDK 版本要求已从 `0.18.x` 提升至 `1.0.x`。

#### Maven 依赖 Group ID 变更 {#_maven_dependency_group_id_change}

**变更前**

```xml
<dependency>
    <groupId>io.modelcontextprotocol.sdk</groupId>
    <artifactId>mcp-spring-webflux</artifactId>
</dependency>

<dependency>
    <groupId>io.modelcontextprotocol.sdk</groupId>
    <artifactId>mcp-spring-webmvc</artifactId>
</dependency>
```

**变更后**

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>mcp-spring-webflux</artifactId>
</dependency>

<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>mcp-spring-webmvc</artifactId>
</dependency>
```

::: info
当使用 `spring-ai-bom` 或 Spring AI MCP starter（`spring-ai-starter-mcp-server-webflux`、`spring-ai-starter-mcp-server-webmvc`、`spring-ai-starter-mcp-client-webflux`）时，***无需指定显式版本***——BOM 会自动进行管理。
:::

#### Java 包重定位 {#_java_package_relocation}

所有特定于 Spring 的传输类已移至 `org.springframework.ai` 包下。

**服务端传输**

| 类 | 旧包名 | 新包名 |
| --- | --- | --- |
| `WebFluxSseServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webflux.transport` |
| `WebFluxStreamableServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webflux.transport` |
| `WebFluxStatelessServerTransport` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webflux.transport` |
| `WebMvcSseServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webmvc.transport` |
| `WebMvcStreamableServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webmvc.transport` |
| `WebMvcStatelessServerTransport` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webmvc.transport` |

**客户端传输**

| 类 | 旧包名 | 新包名 |
| --- | --- | --- |
| `WebFluxSseClientTransport` | `io.modelcontextprotocol.client.transport` | `org.springframework.ai.mcp.client.webflux.transport` |
| `WebClientStreamableHttpTransport` | `io.modelcontextprotocol.client.transport` | `org.springframework.ai.mcp.client.webflux.transport` |

#### 迁移 {#_migration_44}

更新您的 Java 导入：

```java
// 变更前
import io.modelcontextprotocol.server.transport.WebFluxSseServerTransportProvider;
import io.modelcontextprotocol.server.transport.WebMvcSseServerTransportProvider;
import io.modelcontextprotocol.client.transport.WebFluxSseClientTransport;
import io.modelcontextprotocol.client.transport.WebClientStreamableHttpTransport;

// 变更后
import org.springframework.ai.mcp.server.webflux.transport.WebFluxSseServerTransportProvider;
import org.springframework.ai.mcp.server.webmvc.transport.WebMvcSseServerTransportProvider;
import org.springframework.ai.mcp.client.webflux.transport.WebFluxSseClientTransport;
import org.springframework.ai.mcp.client.webflux.transport.WebClientStreamableHttpTransport;
```

::: info
如果您完全依赖通过 Spring AI starter 实现的 Spring Boot 自动配置，***则无需更改任何 Java 代码***。
只需按上文说明更新 `pom.xml`/`build.gradle` 的依赖项坐标即可。
:::

有关完整的 MCP 传输迁移参考，请参阅[升级到 Spring AI 2.0](./mcp-2-0.md)。

#### 使用 OpenRewrite 进行自动化迁移 {#_automated_migration_with_openrewrite_2}

您可以使用提供的 OpenRewrite 方案自动化完成所有 Maven 依赖和 Java 导入更改：

```shell
mvn org.openrewrite.maven:rewrite-maven-plugin:6.32.0:run \
  -Drewrite.configLocation=https://raw.githubusercontent.com/spring-projects/spring-ai/refs/heads/main/src/rewrite/migrate-to-2-0-0-M3.yaml \
  -Drewrite.activeRecipes=org.springframework.ai.migration.M3MigrateMcpSpringTransports \
  -Dmaven.compiler.failOnError=false
```

::: warning
如果您的项目声明了 `io.modelcontextprotocol.sdk:mcp-spring-webflux` 或 `mcp-spring-webmvc` 且**未指定**显式 `<version>`（版本由 BOM 管理），Maven 将拒绝解析 `pom.xml`，导致该方案无法运行。
请先预修补这些文件，然后再运行 OpenRewrite：
:::

```shell
# 步骤 1 – 直接修补 groupId，以便 Maven 能够加载这些模块
find . -name "pom.xml" -print0 \
  | xargs -0 perl -i -0pe \
    's{<groupId>io\.modelcontextprotocol\.sdk</groupId>(\s+)<artifactId>mcp-spring-webflux</artifactId>}{<groupId>org.springframework.ai</groupId>$1<artifactId>mcp-spring-webflux</artifactId>}g;
     s{<groupId>io\.modelcontextprotocol\.sdk</groupId>(\s+)<artifactId>mcp-spring-webmvc</artifactId>}{<groupId>org.springframework.ai</groupId>$1<artifactId>mcp-spring-webmvc</artifactId>}g'

# 步骤 2 – 运行 OpenRewrite 以迁移 Java 导入及剩余的 POM 更改
mvn org.openrewrite.maven:rewrite-maven-plugin:6.32.0:run \
  -Drewrite.configLocation=https://raw.githubusercontent.com/spring-projects/spring-ai/refs/heads/main/src/rewrite/migrate-to-2-0-0-M3.yaml \
  -Drewrite.activeRecipes=org.springframework.ai.migration.M3MigrateMcpSpringTransports \
  -Dmaven.compiler.failOnError=false
```

若要一次性运行所有 M3 迁移，请改为激活汇总方案 `org.springframework.ai.migration.MigrateToSpringAI200M3`。

### MCP 客户端定制器 API 已合并 {#_mcp_client_customizer_api_consolidated}

`McpAsyncClientCustomizer` 和 `McpSyncClientCustomizer` 已被移除，并由统一的泛型接口 `McpClientCustomizer<B>` 取代。

#### 影响 {#_impact_41}

- `McpAsyncClientCustomizer` 不再存在——任何实现它的 Bean 都会导致编译错误。
- `McpSyncClientCustomizer` 不再存在——任何实现它的 Bean 都会导致编译错误。
- `McpSyncClientConfigurer` 和 `McpAsyncClientConfigurer` 构造函数现在接收 `List<McpClientCustomizer<…>>`，而非先前的特定类型列表。
- 在基于 HttpClient 的传输自动配置（`SseHttpClientTransportAutoConfiguration`、`StreamableHttpHttpClientTransportAutoConfiguration`）中，SDK 级别的 `McpSyncHttpClientRequestCustomizer` 和 `McpAsyncHttpClientRequestCustomizer` Bean ***不再生效***。
  传输级别的定制现在分别通过 `McpClientCustomizer<HttpClientSseClientTransport.Builder>` 和 `McpClientCustomizer<HttpClientStreamableHttpTransport.Builder>` 进行。

#### 迁移 {#_migration_45}

将您的定制器 Bean 替换为新的泛型接口，并按需指定 spec 或 builder 类型参数：

```java
// 变更前
@Bean
public McpSyncClientCustomizer mySyncCustomizer() {
    return (name, spec) -> spec.requestTimeout(Duration.ofSeconds(30));
}

@Bean
public McpAsyncClientCustomizer myAsyncCustomizer() {
    return (name, spec) -> spec.requestTimeout(Duration.ofSeconds(30));
}

// 变更后
@Bean
public McpClientCustomizer<McpClient.SyncSpec> mySyncCustomizer() {
    return (name, spec) -> spec.requestTimeout(Duration.ofSeconds(30));
}

@Bean
public McpClientCustomizer<McpClient.AsyncSpec> myAsyncCustomizer() {
    return (name, spec) -> spec.requestTimeout(Duration.ofSeconds(30));
}
```

针对 HttpClient 传输定制（此前通过 `McpSyncHttpClientRequestCustomizer` / `McpAsyncHttpClientRequestCustomizer` 完成）：

```java
// 变更前
@Bean
public McpSyncHttpClientRequestCustomizer myRequestCustomizer() {
    return requestBuilder -> requestBuilder.header("Authorization", "Bearer token");
}

// 变更后
@Bean
public McpClientCustomizer<HttpClientSseClientTransport.Builder> mySseTransportCustomizer() {
    return (name, builder) -> builder.httpRequestCustomizer(
        req -> req.header("Authorization", "Bearer token")
    );
}
```

#### 使用 OpenRewrite 进行自动化迁移 {#_automated_migration_with_openrewrite_3}

您可以使用提供的 OpenRewrite 方案自动化完成导入和类型更改：

```shell
mvn org.openrewrite.maven:rewrite-maven-plugin:6.32.0:run \
  -Drewrite.configLocation=https://raw.githubusercontent.com/spring-projects/spring-ai/refs/heads/main/src/rewrite/migrate-to-2-0-0-M3.yaml \
  -Drewrite.activeRecipes=org.springframework.ai.migration.M3MigrateMcpClientCustomizer \
  -Dmaven.compiler.failOnError=false
```

该方案会自动执行以下更改：

1. ***替换*** `McpAsyncClientCustomizer` 和 `McpSyncClientCustomizer` 导入为 `McpClientCustomizer`，并添加所需的 `import io.modelcontextprotocol.client.McpClient;`。
2. 将 `implements McpAsyncClientCustomizer` ***重写***为 `implements McpClientCustomizer<McpClient.AsyncSpec>`。
3. 将 `implements McpSyncClientCustomizer` ***重写***为 `implements McpClientCustomizer<McpClient.SyncSpec>`。
4. ***重写***所有剩余的用法（返回值类型、变量声明、形参类型）。

::: info
`McpSyncHttpClientRequestCustomizer` 和 `McpAsyncHttpClientRequestCustomizer` Bean 不再由传输自动配置应用。
将它们迁移至 `McpClientCustomizer<TransportBuilder>` 需要手动操作——目标 builder 类型取决于您正在配置哪种传输方式（SSE 还是 Streamable HTTP）。
:::

若要一次性运行所有 M3 迁移，请改为激活汇总方案 `org.springframework.ai.migration.MigrateToSpringAI200M3`。

### MCP WebMvc 传输请求头规范化为小写 {#_mcp_webmvc_transport_headers_normalized_to_lowercase}

在 `WebMvcSseServerTransportProvider`、`WebMvcStatelessServerTransport` 和 `WebMvcStreamableServerTransportProvider` 中，传递给 `securityValidator.validateHeaders(headers)` 的 `Map<String, List<String>>` 中所有请求头名称现已规范化为***小写***。

此前，请求头名称按其原本的 HTTP 大小写传递（例如 `"Authorization"`、`"Content-Type"`）。
现在它们始终为小写（例如 `"authorization"`、`"content-type"`）。

#### 影响 {#_impact_42}

通过大小写混合名称查找请求头的自定义 `ServerTransportSecurityValidator` 实现将无法找到这些请求头，且不会报错（静默失败）。

#### 迁移 {#_migration_46}

更新 `ServerTransportSecurityValidator` 中所有的请求头名称查找，改用小写键：

```java
// 变更前
public void validateHeaders(Map<String, List<String>> headers) {
    List<String> authHeader = headers.get("Authorization");
    // ...
}

// 变更后
public void validateHeaders(Map<String, List<String>> headers) {
    List<String> authHeader = headers.get("authorization");
    // ...
}
```

### 对话历史已从 ToolContext 中移除 {#_conversation_history_removed_from_toolcontext}

对话历史不再自动添加到 `ToolContext` 中。
`ToolContext` 类中已移除了 `TOOL_CALL_HISTORY` 常量和 `getToolCallHistory()` 方法。

#### 影响 {#_impact_43}

- `ToolContext.TOOL_CALL_HISTORY` 常量不再存在
- `ToolContext.getToolCallHistory()` 方法不再存在
- 对话历史不再自动填充至 `ToolContext`

#### 产生此变更的原因 {#_why_this_change}

1. ***内存效率***：防止长对话中内存无上限增长
2. ***关注点分离***：工具应当针对其形参进行操作，而不是管理对话状态
3. ***架构对齐***：对话上下文属于 Advisor 级别，而非工具执行级别

#### 迁移 {#_migration_47}

如果您的应用程序需要管理对话历史，请使用 `ToolCallingAdvisor`：

**使用 ToolCallingAdvisor 管理对话历史**

```java
ChatClient chatClient = ChatClient.builder()
    .defaultAdvisors(
        ToolCallingAdvisor.builder()
            .conversationHistoryEnabled(true)  // 完整历史记录（默认）
            .build()
    )
    .build();
```

***ToolCallingAdvisor 的工作原理：***

`ToolCallingAdvisor` 在 Advisor 级别管理对话历史：

- ***conversationHistoryEnabled=true***（默认）：在多次工具调用迭代之间保留完整的对话历史并发送给 LLM，允许 LLM 在拥有完整上下文的情况下综合处理结果
- ***conversationHistoryEnabled=false***：仅将最近一次工具响应发送给 LLM（当 ChatMemory advisor 单独管理历史记录时很有用）

***关键要点：*** 对话历史供 **LLM** 理解上下文并组织回答使用，而非由**工具**本身使用。
工具仅接收其输入参数以及您显式提供的任何自定义上下文。

***工具中的自定义上下文：***

`ToolContext` 仍可用于向工具传递自定义的、特定于应用程序的数据：

**向工具传递自定义上下文**

```java
ChatResponse response = chatClient.prompt()
    .user("What's the weather in SF?")
    .toolContext(Map.of("userId", "user123", "apiKey", "secret"))
    .call()
    .chatResponse();
```

***流程示例：***

1. 用户提问：“旧金山和洛杉矶的天气怎么样？”
2. LLM 发起工具调用请求：`getWeather(SF)` 和 `getWeather(LA)`
3. 工具仅使用其参数执行（无对话历史）
4. ToolCallingAdvisor 收集工具执行结果和对话历史
5. LLM 从 Advisor 接收对话上下文并进行综合：“旧金山气温为 72°F，洛杉矶为 85°F”

LLM 通过 Advisor 链查看完整对话，而不是通过 ToolContext。

#### 模型内部方法的访问级别变更为 private {#_the_access_level_of_model_internal_methods_changed_to_private}

- 模型类中的所有 `internalCall` 和 `internalStream` 方法均已更改为 `private`。

##### 影响 {#_impact_44}

- 直接调用 `xxxModel.internalCall` 或 `xxxModel.internalStream` 方法将导致编译失败。

##### 迁移 {#_migration_48}

- 将所有对 `xxxModel.internalCall` 的调用替换为 `xxxModel.call`。
- 将所有对 `xxxModel.internalStream` 的调用替换为 `xxxModel.stream`。

  ```java
  // 变更前
  ChatResponse response = model.internalCall(prompt, previousChatResponse);
  Flux<ChatResponse> responseFlux = model.internalStream(prompt, previousChatResponse);

  // 变更后
  ChatResponse response = model.call(prompt);
  Flux<ChatResponse> responseFlux = model.stream(prompt);
  ```

### OpenSearch 依赖项已升级 {#_opensearch_dependencies_upgraded}

OpenSearch 向量存储依赖项已升级至更新版本：

- ***OpenSearch Java Client***：`2.23.0` → `3.6.0`
- ***OpenSearch Testcontainers***：`2.0.1` → `4.1.0`

#### 背景 {#_background}

本次升级是为了兼容 Spring Boot 4.1.x，后者使用的是 5.6 版本的 HttpClient5（`org.apache.httpcomponents.client5:httpclient5`）。
该版本的 HttpClient 存在破坏性的 gzip 内容格式化程序变更，需要升级 OpenSearch Java Client。
详情请参见 [OpenSearch Java PR #1851](https://github.com/opensearch-project/opensearch-java/pull/1851)。

#### 影响 {#_impact_45}

OpenSearch Java Client 3.x 引入了破坏性的 API 变更，这会影响直接与原生 OpenSearch 客户端交互的自定义代码。

#### 迁移 {#_migration_49}

如果您通过 Spring AI 的 `VectorStore` 接口使用 OpenSearch 向量存储，则无需采取任何操作。
本次升级是透明的。

***Testcontainers 类已重命名***：`OpensearchContainer` → `OpenSearchContainer`（规范的大小写规范）

Spring AI 的内部实现已更新以自动处理这些变更。

### AbstractFilterExpressionConverter：doSingleValue 现已变为 abstract {#_abstractfilterexpressionconverter_dosinglevalue_is_now_abstract}

在 `AbstractFilterExpressionConverter`（用于向量存储过滤表达式转换器）中，方法 `doSingleValue(Object value, StringBuilder context)` 已从具体方法更改为抽象方法。
继承 `AbstractFilterExpressionConverter` 的自定义向量存储实现现在必须显式实现此方法。

#### 影响 {#_impact_46}

- 任何继承了 `AbstractFilterExpressionConverter` 且未重写 `doSingleValue()` 的自定义 `FilterExpressionConverter` 都将编译失败。
- 实现必须将单个过滤值（String、Number、Boolean、Date 等）转换为目标格式，并将其追加到提供的 `StringBuilder` 上下文中。

#### 迁移 {#_migration_50}

在您的自定义转换器中实现 `doSingleValue(Object value, StringBuilder context)`。
您可以使用提供的静态帮助程序方法：

- ***基于 JSON 的过滤器***（例如 PostgreSQL JSONPath、Neo4j Cypher、Weaviate）：使用 `emitJsonValue(Object value, StringBuilder context)` 对值进行序列化，并包含适当的引号和转义。
- ***基于 Lucene 的过滤器***（例如 Elasticsearch、OpenSearch、GemFire）：对字符串值使用 `emitLuceneString(String value, StringBuilder context)`，并根据存储的查询语法处理其他类型（数字、布尔值、日期）。
- ***其他格式***：实现您自己的逻辑并将结果追加到 `context`。

::: info
框架在调用 `doSingleValue` 之前已对值进行了规范化（例如，将 ISO 日期字符串转换为 `Date`），因此您的实现接收到的已经是规范化后的值。
如果您在标准流程之外构建表达式时需要相同的规范化处理，可以使用静态帮助程序 `normalizeDateString(Object)`。
:::

### MongoDB 对话记忆消息顺序已修复 {#_mongodb_chat_memory_message_ordering_fixed}

`MongoChatMemoryRepository` 已被修复为按照发送顺序（从最旧到最新）返回消息，与其他所有对话记忆仓库实现保持一致。
此前，它错误地以逆序（从最新到最旧）返回消息，从而破坏了 LLM 的对话流程。

#### 影响 {#_impact_47}

如果您的应用程序使用了 `MongoChatMemoryRepository` 并且针对此排序错误进行了规避处理（例如，在检索消息后将其反转），您将需要移除该临时方案。

##### 迁移 {#_migration_51}

移除在从 MongoDB 对话记忆检索消息后反转消息顺序的所有代码：

```java
// 变更前（包含针对错误的临时方案）：
List<Message> messages = chatMemoryRepository.findByConversationId(conversationId);
Collections.reverse(messages); // 移除此临时方案

// 变更后（正确的排序）：
List<Message> messages = chatMemoryRepository.findByConversationId(conversationId);
// 消息现在按时间顺序正确排序
```

所有对话记忆仓库现在均一致地按消息发送顺序（从最旧到最新）返回消息，这是 LLM 对话历史所期望的格式。

### 开发期服务 {#_development_time_services}

- 对 MongoDB Atlas 的 Docker Compose 和 Testcontainers 支持现已由 Spring Boot MongoDB 模块原生提供。
  迁移过程应当是透明的，不需要更改任何代码。
  关于依赖项，您不再需要导入 `org.springframework.ai:spring-ai-spring-boot-testcontainers`。
  仅依赖 `org.springframework.boot:spring-boot-testcontainers` 即可。

### 已移除默认 Temperature 配置 {#_default_temperature_configuration_removed}

Spring AI 不再为聊天模型自动配置属性提供默认的 temperature 值。
此前，Spring AI 为大多数聊天模型设置了 `0.7` 的默认 temperature。
现已移除此默认值，以便使用各个 AI 提供商原生默认的 temperature。

#### 影响 {#_impact_48}

如果您的应用程序未显式配置 temperature 值并依赖 Spring AI 默认的 `0.7`，升级后可能会注意到行为有所变化。
实际的默认值现在将由各个 AI 提供商的 API 决定，不同提供商可能有所不同：

- 某些提供商默认为 `1.0`
- 某些提供商默认为 `0.7`
- 某些提供商具有特定于模型的默认值

#### 迁移 {#_migration_52}

如果您希望保持先前的行为，请在配置中显式设置 temperature：

```properties
# OpenAI 示例
spring.ai.openai.chat.temperature=0.7

# 仅适用于 Spring AI 2.1.0 之前的 Anthropic；升级到 2.1.0 时请移除此属性。
spring.ai.anthropic.chat.temperature=0.7

# Azure OpenAI 示例
spring.ai.azure.openai.chat.temperature=0.7
```

或者在构建请求时通过编程方式设置：

```java
ChatResponse response = chatModel.call(
    new Prompt("Your prompt here",
        OpenAiChatOptions.builder()
            .temperature(0.7)
            .build()));
```