# 1.0 之前的升级说明

这些说明涵盖了 1.0.0 之前的里程碑版本，仅供参考。

## 升级到 1.0.0-M8 {#upgrading-to-1-0-0-m8}

你可以使用 OpenRewrite 配方自动执行向 1.0.0-M8 的升级过程。
该配方有助于为此版本应用许多必要的代码更改。
配方及使用说明请参阅 [Arconia Spring AI Migrations](https://github.com/arconia-io/arconia-migrations/blob/main/docs/spring-ai.md)。

### 破坏性变更 {#_breaking_changes}

从 Spring AI 1.0 M7 升级到 1.0 M8 时，之前注册过工具回调的用户会遇到破坏性变更，导致工具调用功能静默失败。
这具体影响了使用已弃用 `tools()` 方法的代码。

#### 示例 {#_example}

以下是在 M7 中可以正常工作但在 M8 中不再按预期工作的代码示例：

```java
// 这在 M7 中有效，但在 M8 中会静默失败
ChatClient chatClient = new OpenAiChatClient(api)
    .tools(List.of(
        new Tool("get_current_weather", "Get the current weather in a given location",
            new ToolSpecification.ToolParameter("location", "The city and state, e.g. San Francisco, CA", true))
    ))
    .toolCallbacks(List.of(
        new ToolCallback("get_current_weather", (toolName, params) -> {
            // 天气获取逻辑
            return Map.of("temperature", 72, "unit", "fahrenheit", "description", "Sunny");
        })
    ));
```

#### 解决方案 {#_solution}

解决方案是使用 `toolSpecifications()` 方法替代已弃用的 `tools()` 方法：

```java
// 这在 M8 中有效
ChatClient chatClient = new OpenAiChatClient(api)
    .toolSpecifications(List.of(
        new Tool("get_current_weather", "Get the current weather in a given location",
            new ToolSpecification.ToolParameter("location", "The city and state, e.g. San Francisco, CA", true))
    ))
    .toolCallbacks(List.of(
        new ToolCallback("get_current_weather", (toolName, params) -> {
            // 天气获取逻辑
            return Map.of("temperature", 72, "unit", "fahrenheit", "description", "Sunny");
        })
    ));
```

### 移除的实现与 API {#_removed_implementations_and_apis}

#### 内存管理 {#_memory_management}

- 移除了 CassandraChatMemory 实现（[11e3c8f](https://github.com/spring-projects/spring-ai/commit/11e3c8f9a6636d77f203968b83625d3e5694c408)）
- 简化了对话内存 advisor 层次结构并移除了已弃用的 API（[848a3fd](https://github.com/spring-projects/spring-ai/commit/848a3fd31fadd07c9ba77f6dc30425389d095e9a)）
- 移除了 JdbcChatMemory 中的弃用内容（[356a68f](https://github.com/spring-projects/spring-ai/commit/356a68f15eea07a040bd27c66442472fc55e6475))
- 重构了对话内存仓库构件以提高清晰度（[2d517ee](https://github.com/spring-projects/spring-ai/commit/2d517eec5cd7ce5f88149b876ed57a06ad353e11)）
- 重构了对话内存仓库自动配置以及 Spring Boot starter 以提高清晰度（[f6dba1b](https://github.com/spring-projects/spring-ai/commit/f6dba1bf083d847cdc07888ba62746683e3d61bb)）

#### 客户端 API {#_client_apis}

- 移除了 ChatClient 和 Advisor 中的弃用内容（[4fe74d8](https://github.com/spring-projects/spring-ai/commit/4fe74d886e26d52abf6f2f5545264d422a0be4b2)）
- 对 chatclient 工具调用引入破坏性变更（[5b7849d](https://github.com/spring-projects/spring-ai/commit/5b7849de088b3c93c7ec894fcaddc85a611a8572)）
- 移除了 OllamaApi 和 AnthropicApi 中的弃用内容（[46be898](https://github.com/spring-projects/spring-ai/commit/46be8987d6bc385bf74b9296aa4308c7a8658d2f)）

#### 消息与模板 API {#_message_and_template_apis}

- 移除了已弃用的 UserMessage 构造函数（[06edee4](https://github.com/spring-projects/spring-ai/commit/06edee406978d172a1f87f4c7b255282f9d55e4c)）
- 移除了已弃用的 PromptTemplate 构造函数（[722c77e](https://github.com/spring-projects/spring-ai/commit/722c77e812f3f3ea40cf2258056fcf1578b15c62)）
- 移除了 Media 中已弃用的方法（[228ef10](https://github.com/spring-projects/spring-ai/commit/228ef10bfbfe279d7d09f2a7ba166db873372118)）
- 重构了 StTemplateRenderer：将 supportStFunctions 重命名为 validateStFunctions（[0e15197](https://github.com/spring-projects/spring-ai/commit/0e15197298c0848b78a746f3d740191e6a6aee7a)）
- 移动 TemplateRender 接口后移除了残留项（[52675d8](https://github.com/spring-projects/spring-ai/commit/52675d854ccecbc702cec24c4f070520eca64938)）

#### 模型实现 {#_model_implementations}

- 移除了 Watson 文本生成模型（[9e71b16](https://github.com/spring-projects/spring-ai/commit/9e71b163e315199fe7b46495d87a0828a807b88f)）
- 移除了千帆（Qianfan）代码（[bfcaad7](https://github.com/spring-projects/spring-ai/commit/bfcaad7b5495c5927a62b44169e8713e044c2497)）
- 移除了 HanaDB 向量存储自动配置（[f3b4624](https://github.com/spring-projects/spring-ai/commit/f3b46244942c5072c2e2fa89e62cde71c61bbf25)）
- 移除了 OpenAiApi 中的 deepseek 选项（[59b36d1](https://github.com/spring-projects/spring-ai/commit/59b36d14dab72d76f2f3d49ce9385a69faaabbba)）

#### 包结构变更 {#_package_structure_changes}

- 移除了 spring-ai-model 中的跨包循环依赖（[ebfa5b9](https://github.com/spring-projects/spring-ai/commit/ebfa5b9b2cc2ab0d20e25dc6128c4b1c9c327f89)）
- 将 MessageAggregator 移动到 spring-ai-model 模块（[54e5c07](https://github.com/spring-projects/spring-ai/commit/54e5c07428909ceec248e3bbd71e2df4b0812e49)）

#### 依赖项 {#_dependencies}

- 移除了 spring-ai-openai 中未使用的 json-path 依赖（[9de13d1](https://github.com/spring-projects/spring-ai/commit/9de13d1b2fdb67219dc7afbf319ade789784f2b9)）

### 行为变更 {#_behavior_changes}

#### 可观测性 {#_observability}

- 重构了内容观测，改用日志记录替代跟踪（[ca843e8](https://github.com/spring-projects/spring-ai/commit/ca843e85887aa1da6300c77550c379c103500897)）

  - 使用日志记录处理程序替换了内容观测筛选器
  - 重命名了配置属性以更好地反映其用途：

    - `include-prompt` → `log-prompt`
    - `include-completion` → `log-completion`
    - `include-query-response` → `log-query-response`

  - 添加了 `TracingAwareLoggingObservationHandler` 用于支持跟踪感知的日志记录
  - 使用 `micrometer-tracing` 替换了 `micrometer-tracing-bridge-otel`
  - 移除了基于事件的跟踪，转而支持直接日志记录
  - 移除了对 OTel SDK 的直接依赖
  - 在观测属性中将 `includePrompt` 重命名为 `logPrompt`（位于 `ChatClientBuilderProperties`、`ChatObservationProperties` 和 `ImageObservationProperties` 中）

#### Azure OpenAI {#_azure_openai}

- 为 Azure OpenAI 添加了 Entra ID 身份管理以及简洁的自动配置（[3dc86d3](https://github.com/spring-projects/spring-ai/commit/3dc86d33ce90ebd68ec3997a0eb4704ab7774e99)）

### 通用清理 {#_general_cleanup}

- 移除了 1.0.0-M8 中的所有弃用内容（[76bee8c](https://github.com/spring-projects/spring-ai/commit/76bee8ceb2854839f93a6c52876f50bb24219355)）
- 通用弃用清理（[b6ce7f3](https://github.com/spring-projects/spring-ai/commit/b6ce7f3e4a7aafe6b9031043f63813dde6e73605)）

## 升级到 1.0.0-M7 {#upgrading-to-1-0-0-m7}

### 变更概述 {#_overview_of_changes}

Spring AI 1.0.0-M7 是 RC1 和 GA 版本之前的最后一个里程碑版本。
它对构件 ID（artifact ID）、包名称和模块结构引入了几项重要更改，这些更改将在最终版本中保持不变。

### 构件 ID、包与模块变更 {#_artifact_id_package_and_module_changes}

1.0.0-M7 包含与 1.0.0-SNAPSHOT 相同的结构变更。

有关详情，请参阅：
- [通用构件 ID 变更](./archive.md#common-artifact-id-changes)
- [通用包变更](./archive.md#common-package-changes)
- [通用模块结构](./archive.md#common-module-structure)

### MCP Java SDK 升级至 0.9.0 {#_mcp_java_sdk_upgrade_to_0_9_0}

Spring AI 1.0.0-M7 现在使用 MCP Java SDK 0.9.0 版本，该版本相较于早期版本包含重大变更。
如果你在应用程序中使用了 MCP，则需要更新代码以适应这些更改。

主要变更包括：

#### 接口重命名 {#_interface_renaming}

- `ClientMcpTransport` → `McpClientTransport`
- `ServerMcpTransport` → `McpServerTransport`
- `DefaultMcpSession` → `McpClientSession` 或 `McpServerSession`
- 所有 `*Registration` 类 → `*Specification` 类

#### 服务端创建变更 {#_server_creation_changes}

- 使用 `McpServerTransportProvider` 代替 `ServerMcpTransport`

```java
// 变更前
ServerMcpTransport transport = new WebFluxSseServerTransport(objectMapper, "/mcp/message");
var server = McpServer.sync(transport)
    .serverInfo("my-server", "1.0.0")
    .build();

// 变更后
McpServerTransportProvider transportProvider = new WebFluxSseServerTransportProvider(objectMapper, "/mcp/message");
var server = McpServer.sync(transportProvider)
    .serverInfo("my-server", "1.0.0")
    .build();
```

#### 处理程序签名变更 {#_handler_signature_changes}

所有处理程序现在都接收一个 `exchange` 形参作为其第一个实参：

```java
// 变更前
.tool(calculatorTool, args -> new CallToolResult("Result: " + calculate(args)))

// 变更后
.tool(calculatorTool, (exchange, args) -> new CallToolResult("Result: " + calculate(args)))
```

#### 通过 Exchange 进行客户端交互 {#_client_interaction_via_exchange}

以前在服务端上可用的方法现在通过 exchange 对象访问：

```java
// 变更前
ClientCapabilities capabilities = server.getClientCapabilities();
CreateMessageResult result = server.createMessage(new CreateMessageRequest(...));

// 变更后
ClientCapabilities capabilities = exchange.getClientCapabilities();
CreateMessageResult result = exchange.createMessage(new CreateMessageRequest(...));
```

#### Roots 变更处理程序 {#_roots_change_handlers}

```java
// 变更前
.rootsChangeConsumers(List.of(
    roots -> System.out.println("Roots changed: " + roots)
))

// 变更后
.rootsChangeHandlers(List.of(
    (exchange, roots) -> System.out.println("Roots changed: " + roots)
))
```

### 启用/禁用模型自动配置 {#_enablingdisabling_model_auto_configuration}

之前用于启用/禁用模型自动配置的配置属性已被移除：

- `spring.ai.<provider>.chat.enabled`
- `spring.ai.<provider>.embedding.enabled`
- `spring.ai.<provider>.image.enabled`
- `spring.ai.<provider>.moderation.enabled`

默认情况下，如果在类路径中找到某个模型提供商（例如 OpenAI、Ollama），则会启用其对应相关模型类型（chat、embedding 等）的自动配置。
如果存在同一模型类型的多个提供商（例如同时存在 `spring-ai-openai-spring-boot-starter` 和 `spring-ai-ollama-spring-boot-starter`），你可以使用以下属性来选择**哪个**提供商的自动配置应当处于活动状态，从而针对该特定模型类型有效地禁用其他提供商。

若要完全禁用特定模型类型的自动配置（即使只存在一个提供商），请将相应属性设置为与类路径上的任何提供商都不匹配的值（例如 `none` 或 `disabled`）。

你可以参考 [`SpringAIModels`](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/model/SpringAIModels.java) 枚举以获取已知提供商值的列表。

- `spring.ai.model.audio.speech=<model-provider|none>`
- `spring.ai.model.audio.transcription=<model-provider|none>`
- `spring.ai.model.chat=<model-provider|none>`
- `spring.ai.model.embedding=<model-provider|none>`
- `spring.ai.model.embedding.multimodal=<model-provider|none>`
- `spring.ai.model.embedding.text=<model-provider|none>`
- `spring.ai.model.image=<model-provider|none>`
- `spring.ai.model.moderation=<model-provider|none>`

### 使用 AI 自动化升级 {#_automating_upgrading_using_ai}

你可以使用 Claude Code CLI 工具配合提供的提示词（prompt）自动执行向 1.0.0-M7 的升级过程：

1. 下载 [Claude Code CLI 工具](https://docs.anthropic.com/en/docs/agents-and-tools/claude-code/overview)
2. 从 [update-to-m7.txt](https://github.com/spring-projects/spring-ai/blob/main/src/prompts/update-to-m7.txt) 文件中复制提示词
3. 将提示词粘贴到 Claude Code CLI 中
4. AI 将分析你的项目并做出必要的更改

::: info
自动化升级提示词目前处理构件 ID 变更、包重定位以及模块结构变更，但尚不包含针对升级到 MCP 0.9.0 的自动更改。
如果你正在使用 MCP，则需要按照 [MCP Java SDK 升级](./archive.md#_mcp_java_sdk_upgrade_to_0_9_0) 一节中的指导手动更新代码。
:::

## 跨版本通用变更 {#common-sections}

### 构件 ID 变更 {#common-artifact-id-changes}

Spring AI starter 构件的命名模式已发生更改。
你需要根据以下模式更新依赖项：

- 模型 starter：`spring-ai-{model}-spring-boot-starter` → `spring-ai-starter-model-{model}`
- 向量存储 starter：`spring-ai-{store}-store-spring-boot-starter` → `spring-ai-starter-vector-store-{store}`
- MCP starter：`spring-ai-mcp-{type}-spring-boot-starter` → `spring-ai-starter-mcp-{type}`

#### 示例 {#_examples}

::: code-group

```xml [Maven]
<!-- 变更前 -->
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-openai-spring-boot-starter</artifactId>
</dependency>

<!-- 变更后 -->
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

```groovy [Gradle]
// 变更前
implementation 'org.springframework.ai:spring-ai-openai-spring-boot-starter'
implementation 'org.springframework.ai:spring-ai-redis-store-spring-boot-starter'

// 变更后
implementation 'org.springframework.ai:spring-ai-starter-model-openai'
implementation 'org.springframework.ai:spring-ai-starter-vector-store-redis'
```

:::

#### Spring AI 自动配置构件的变更 {#_changes_to_spring_ai_autoconfiguration_artifacts}

Spring AI 自动配置已从单一庞大的构件拆分为按模型、向量存储和其他组件划分的独立自动配置构件。
做出此更改是为了尽量减少不同版本依赖库冲突的影响，例如 Google Protocol Buffers、Google RPC 等。
通过将自动配置分离为特定于组件的构件，你可以避免引入不必要的依赖项，并降低应用程序中版本冲突的风险。

原先的单体构件已不再提供：

```xml
<!-- 不再提供 -->
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-spring-boot-autoconfigure</artifactId>
    <version>${project.version}</version>
</dependency>
```

现在，每个组件都有遵循以下模式的专属自动配置构件：

- 模型自动配置：`spring-ai-autoconfigure-model-{model}`
- 向量存储自动配置：`spring-ai-autoconfigure-vector-store-{store}`
- MCP 自动配置：`spring-ai-autoconfigure-mcp-{type}`

#### 新自动配置构件示例 {#_examples_of_new_autoconfiguration_artifacts}

::: code-group

```xml [Models]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-model-openai</artifactId>
</dependency>

<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-model-anthropic</artifactId>
</dependency>
```

```xml [Vector Stores]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-vector-store-redis</artifactId>
</dependency>

<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-vector-store-pgvector</artifactId>
</dependency>

<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-vector-store-chroma</artifactId>
</dependency>
```

```xml [MCP]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-mcp-client</artifactId>
</dependency>

<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-mcp-server</artifactId>
</dependency>
```

:::

::: info
在大多数情况下，你无需显式添加这些自动配置依赖项。
在使用相应的 starter 依赖项时，它们会被传递依赖自动引入。
:::

### 包名变更 {#common-package-changes}

你的 IDE 应当有助于重构到新的包位置。

- `KeywordMetadataEnricher` 和 `SummaryMetadataEnricher` 已从 `org.springframework.ai.transformer` 移动到 `org.springframework.ai.chat.transformer`。
- `Content`、`MediaContent` 和 `Media` 已从 `org.springframework.ai.model` 移动到 `org.springframework.ai.content`。

### 模块结构 {#common-module-structure}

该项目的模块和构件结构经历了重大调整。
此前，`spring-ai-core` 包含了所有核心接口，但现在已被拆分为专门的领域模块，以减少应用程序中不必要的依赖项。

![Spring AI Dependencies](/spring-ai/spring-ai-dependencies.png)

#### spring-ai-commons {#_spring_ai_commons}

基础模块，不依赖其他任何 Spring AI 模块。
包含：
- 核心领域模型（`Document`、`TextSplitter`）
- JSON 实用工具与资源处理
- 结构化日志记录和可观测性支持

#### spring-ai-model {#_spring_ai_model}

提供 AI 能力抽象：
- `ChatModel`、`EmbeddingModel` 和 `ImageModel` 等接口
- 消息类型和提示词模板
- 函数调用（Function-calling）框架（`ToolDefinition`、`ToolCallback`）
- 内容筛选和观测支持

#### spring-ai-vector-store {#_spring_ai_vector_store}

统一的向量数据库抽象：
- 用于相似度搜索的 `VectorStore` 接口
- 支持类似 SQL 表达式的高级筛选
- 用于内存中使用的 `SimpleVectorStore`
- 对 Embedding 的批处理支持

#### spring-ai-client-chat {#_spring_ai_client_chat}

高层级对话式 AI API：
- `ChatClient` 接口
- 通过 `ChatMemory` 实现对话持久化
- 使用 `OutputConverter` 进行响应转换
- 基于 Advisor 的拦截机制
- 同步和响应式流式传输支持

#### spring-ai-vector-store-advisor {#_spring_ai_vector_store_advisor}

连接对话与向量存储以实现 RAG：
- `QuestionAnswerAdvisor`：将上下文注入到提示词中
- `VectorStoreChatMemoryAdvisor`：存储/检索对话历史记录

#### spring-ai-model-chat-memory-cassandra {#_spring_ai_model_chat_memory_cassandra}

用于 `ChatMemory` 的 Apache Cassandra 持久化支持：
- `CassandraChatMemory` 实现
- 结合 Cassandra QueryBuilder 的类型安全 CQL
==== spring-ai-model-chat-memory-neo4j

用于对话的 Neo4j 图数据库持久化支持。

#### spring-ai-rag {#_spring_ai_rag}

用于检索增强生成（Retrieval Augmented Generation）的综合框架：
- RAG 流水线的模块化架构
- 以 `RetrievalAugmentationAdvisor` 作为主入口点
- 基于可组合组件的函数式编程原则

### 依赖结构 {#_dependency_structure}

依赖层次结构可概括为：

- `spring-ai-commons`（基础）
- `spring-ai-model`（依赖 commons）
- `spring-ai-vector-store` 和 `spring-ai-client-chat`（均依赖 model）
- `spring-ai-vector-store-advisor` 和 `spring-ai-rag`（均依赖 client-chat 和 vector-store）
- `spring-ai-model-chat-memory-*` 模块（依赖 client-chat）

### ToolContext 变更 {#common-toolcontext-changes}

`ToolContext` 类已得到增强，支持显式和隐式工具解析。
工具现在可以是：

1. ***显式包含***：在提示词中显式请求并在对模型的调用中包含的工具。
2. ***隐式可用***：可供运行时动态解析使用，但除非显式请求，否则绝不包含在任何模型调用中的工具。

从 1.0.0-M7 开始，仅当在提示词中显式请求或在调用中显式包含时，工具才会包含在对模型的调用中。

此外，`ToolContext` 类现已被标记为 final，无法再被继承。
它原本就不应该被子类化。
在实例化 `ToolContext` 时，你可以以 `Map<String, Object>` 的形式添加所需的所有上下文数据。
更多信息请查阅[文档](https://docs.spring.io/spring-ai/reference/api/tools.html#_tool_context)。

## 升级到 1.0.0-M6 {#upgrading-to-1-0-0-m6}

### Usage 接口与 DefaultUsage 实现的变更 {#_changes_to_usage_interface_and_defaultusage_implementation}

`Usage` 接口及其默认实现 `DefaultUsage` 经历了以下变更：

1. 方法重命名：

   - `getGenerationTokens()` 现已更名为 `getCompletionTokens()`

2. 类型变更：

   - `DefaultUsage` 中的所有 Token 计数命名字段均从 `Long` 更改为 `Integer`：

     - `promptTokens`
     - `completionTokens`（原为 `generationTokens`）
     - `totalTokens`

#### 必需操作 {#_required_actions}

- 将所有对 `getGenerationTokens()` 的调用替换为 `getCompletionTokens()`
- 更新 `DefaultUsage` 构造函数调用：

```text
// 旧版 (M5)
new DefaultUsage(Long promptTokens, Long generationTokens, Long totalTokens)

// 新版 (M6)
new DefaultUsage(Integer promptTokens, Integer completionTokens, Integer totalTokens)
```

::: info
有关处理 Usage 的更多信息，请参阅[此处](../chatclient/response-metadata.md)
:::

#### JSON 序列化/反序列化变更 {#_json_serdeser_changes}

虽然 M6 保持了对 `generationTokens` 字段 JSON 反序列化的向后兼容性，但该字段将在 M7 中被移除。
任何使用旧字段名称持久化存储的 JSON 文档均应更新为使用 `completionTokens`。

新 JSON 格式示例：

```json
{
  "promptTokens": 100,
  "completionTokens": 50,
  "totalTokens": 150
}
```

### 工具调用的 FunctionCallingOptions 用法变更 {#_changes_to_usage_of_functioncallingoptions_for_tool_calling}

每个 `ChatModel` 实例在构造时均接受一个可选的 `ChatOptions` 或 `FunctionCallingOptions` 实例，
该实例可用于配置调用模型时使用的默认工具。

在 1.0.0-M6 之前：

- 通过默认 `FunctionCallingOptions` 实例的 `functions()` 方法传递的任何工具，都会包含在该 `ChatModel` 实例对模型的每次调用中，并可能被运行时选项覆盖。
- 通过默认 `FunctionCallingOptions` 实例的 `functionCallbacks()` 方法传递的任何工具，仅可用于运行时动态解析（参见[工具解析](../tools/reference.md#tool-resolution)），但除非显式请求，否则绝不包含在任何模型调用中。

从 1.0.0-M6 开始：

- 通过默认 `FunctionCallingOptions` 实例的 `functions()` 方法或 `functionCallbacks()` 传递的任何工具，现在都以相同的方式处理：它会包含在该 `ChatModel` 实例对模型的每次调用中，并可能被运行时选项覆盖。
  由此，工具包含在模型调用中的方式保持了一致性，并避免了由于 `functionCallbacks()` 与所有其他选项之间的行为差异而造成的混淆。

如果你希望某个工具仅在显式请求时才可供运行时动态解析并包含在发送给模型的对话请求中，可以使用[工具解析](../tools/reference.md#tool-resolution)中描述的策略之一。

::: info
1.0.0-M6 引入了用于处理工具调用的新 API。
除了上述情况外，旧版 API 在所有场景下都保持了向后兼容性。
旧版 API 仍然可用，但已被弃用，并将在 1.0.0-M7 中移除。
:::

### 移除已弃用的 Amazon Bedrock 对话模型 {#_removal_of_deprecated_amazon_bedrock_chat_models}

从 1.0.0-M6 开始，Spring AI 将 Spring AI 中的所有 Chat 对话实现过渡为使用 Amazon Bedrock 的 Converse API。
除了 Cohere 和 Titan 的 Embedding 模型之外，所有 Amazon Bedrock Chat 模型均已被移除。

::: info
有关使用对话模型的信息，请参阅 [Bedrock Converse](../integrations/models/bedrock/converse.md) 文档。
:::

### 改用 Spring Boot 3.4.2 进行依赖管理 {#_changes_to_use_spring_boot_3_4_2_for_dependency_management}

Spring AI 更新为使用 Spring Boot 3.4.2 进行依赖管理。
你可以参考[此处](https://github.com/spring-projects/spring-boot/blob/v3.4.2/spring-boot-project/spring-boot-dependencies/build.gradle)了解由 Spring Boot 3.4.2 管理的依赖项。

#### 必需操作 {#_required_actions_2}

- 如果你正在升级到 Spring Boot 3.4.2，请务必参考[此文档](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.4-Release-Notes#upgrading-from-spring-boot-33)以了解配置 REST Client 所需的更改。
  值得注意的是，如果类路径上没有 HTTP 客户端库，这可能会导致在先前使用 `SimpleClientHttpRequestFactory` 的地方改用 `JdkClientHttpRequestFactory`。
  要切换回使用 `SimpleClientHttpRequestFactory`，你需要设置 `spring.http.client.factory=simple`。
- 如果你使用的是其他版本的 Spring Boot（例如 Spring Boot 3.3.x）并且需要特定版本的依赖项，可以在构建配置中对其进行覆盖。

### 向量存储 API 变更 {#_vector_store_api_changes}

在 1.0.0-M6 版本中，`VectorStore` 接口中的 `delete` 方法已修改为 void 操作，不再返回 `Optional<Boolean>`。
如果你之前的代码检查了删除操作的返回值，则需要移除该检查。
如果删除失败，该操作现在会抛出异常，从而提供更直接的错误处理。

#### 1.0.0-M6 之前：{#_before_1_0_0_m6}

```java
Optional<Boolean> result = vectorStore.delete(ids);
if (result.isPresent() && result.get()) {
    // 处理删除成功
}
```

#### 1.0.0-M6 及之后：{#_in_1_0_0_m6_and_later}

```java
vectorStore.delete(ids);
// 如果未抛出异常，则表示删除成功
```

## 升级到 1.0.0.M5 {#_upgrading_to_1_0_0_m5}

- 重构了 Vector Builder 以保持一致性。
- 当前 VectorStore 实现的构造函数已被弃用，请使用构建器（builder）模式。
- VectorStore 实现包已移动到唯一的包名下，避免了构件之间的冲突。
  例如从 `org.springframework.ai.vectorstore` 变更为 `org.springframework.ai.pgvector.vectorstore`。

## 升级到 1.0.0.RC3 {#_upgrading_to_1_0_0_rc3}

- 通用对话选项（`frequencyPenalty`、`presencePenalty`、`temperature`、`topP`）的类型已从 `Float` 更改为 `Double`。

## 升级到 1.0.0.M2 {#_upgrading_to_1_0_0_m2}

- Chroma 向量存储的配置前缀已从 `spring.ai.vectorstore.chroma.store` 更改为 `spring.ai.vectorstore.chroma`，以便与其他向量存储的命名约定保持一致。
- 支持初始化架构的向量存储上，`initialize-schema` 属性的默认值现在设置为 `false`。
  这意味着，如果期望在应用程序启动时创建架构，则应用程序现在需要在受支持的向量存储上显式选择启用架构初始化。
  并非所有向量存储都支持此属性。
  有关更多详细信息，请参阅相应的向量存储文档。
  以下是当前不支持 `initialize-schema` 属性的向量存储：

  1. Pinecone
  2. Weaviate

- 在 Bedrock Jurassic 2 中，对话选项 `countPenalty`、`frequencyPenalty` 和 `presencePenalty`
  已重命名为 `countPenaltyOptions`、`frequencyPenaltyOptions` 和 `presencePenaltyOptions`。
  此外，对话选项 `stopSequences` 的类型已从 `String[]` 更改为 `List<String>`。
- 在 Azure OpenAI 中，对话选项 `frequencyPenalty` 和 `presencePenalty` 的类型
  已从 `Double` 更改为 `Float`，与所有其他实现保持一致。

## 升级到 1.0.0.M1 {#_upgrading_to_1_0_0_m1}

在发布 1.0.0 M1 的进程中，我们做出了若干破坏性变更。
对此造成的不便深表歉意，但一切都是为了提供更好的设计！

### ChatClient 变更 {#_chatclient_changes}

进行了一项重大更改：提取了“旧”的 `ChatClient` 并将其功能移动到了 `ChatModel` 中。
“新”的 `ChatClient` 现在接收一个 `ChatModel` 实例。
这样做是为了支持以流式（fluent）API 的方式创建和执行提示词，其风格类似于 Spring 生态系统中的其他客户端类，例如 `RestClient`、`WebClient` 和 `JdbcClient`。
有关 Fluent API 的更多信息，请参考 [JavaDoc](https://docs.spring.io/spring-ai/docs/current/api/)，正式的参考文档即将推出。

我们将“旧”的 `ModelClient` 重命名为了 `Model` 并重命名了实现类，例如 `ImageClient` 已重命名为 `ImageModel`。
`Model` 实现代表了在 Spring AI API 与底层 AI 模型 API 之间进行转换的可移植层。

新增了 `model` 包，其中包含接口和基类，用以支持为任意输入/输出数据类型组合创建 AI 模型客户端。
目前，chat 和 image 模型包实现了这一点。
我们很快就会将 embedding 包更新为这种新模式。

全新的“可移植选项”（portable options）设计模式。
我们希望在不同的基于对话的 AI 模型之间为 `ModelCall` 提供尽可能高的可移植性。
既有一组通用的生成选项，也有特定于模型提供商的选项。
这里采用了类似“鸭子类型”（duck typing）的方法。
model 包中的 `ModelOptions` 是一个标记接口，表明此类的实现将为模型提供选项。
请参阅 `ImageOptions`，这是一个子接口，定义了跨所有文本→图像 `ImageModel` 实现的可移植选项。
接着由 `StabilityAiImageOptions` 和 `OpenAiImageOptions` 提供特定于各个模型提供商的选项。
所有选项类都是通过 fluent API 构建器创建的，并且都可以传递给可移植的 `ImageModel` API。
这些选项数据类型用于 `ImageModel` 实现的自动配置/配置属性中。

### 构件名称变更 {#_artifact_name_changes}

重命名后的 POM 构件名称：
- spring-ai-qdrant → spring-ai-qdrant-store
- spring-ai-cassandra → spring-ai-cassandra-store
- spring-ai-pinecone → spring-ai-pinecone-store
- spring-ai-redis → spring-ai-redis-store
- spring-ai-qdrant → spring-ai-qdrant-store
- spring-ai-gemfire → spring-ai-gemfire-store
- spring-ai-azure-vector-store-spring-boot-starter → spring-ai-azure-store-spring-boot-starter
- spring-ai-redis-spring-boot-starter → spring-ai-starter-vector-store-redis

## 升级到 0.8.1 {#_upgrading_to_0_8_1}

原有的 `spring-ai-vertex-ai` 已重命名为 `spring-ai-vertex-ai-palm2`，且 `spring-ai-vertex-ai-spring-boot-starter` 已重命名为 `spring-ai-vertex-ai-palm2-spring-boot-starter`。

因此，你需要将依赖项从

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-vertex-ai</artifactId>
</dependency>
```

更改为

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-vertex-ai-palm2</artifactId>
</dependency>
```

并且与 Palm2 模型相关的 Boot starter 已从

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-vertex-ai-spring-boot-starter</artifactId>
</dependency>
```

更改为

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-vertex-ai-palm2-spring-boot-starter</artifactId>
</dependency>
```

- 重命名的类（2024 年 3 月 1 日）

  - VertexAiApi → VertexAiPalm2Api
  - VertexAiClientChat → VertexAiPalm2ChatClient
  - VertexAiEmbeddingClient → VertexAiPalm2EmbeddingClient
  - VertexAiChatOptions → VertexAiPalm2ChatOptions

## 升级到 0.8.0 {#_upgrading_to_0_8_0}

### 2024 年 1 月 24 日更新 {#_january_24_2024_update}

- 将 `prompt`、`messages` 和 `metadata` 包移动到 `org.springframework.ai.chat` 的子包中。
- 新功能为**文本生成图像**（text to image）客户端。
  类包括 `OpenAiImageModel` 和 `StabilityAiImageModel`。
  用法请参阅集成测试，文档即将推出。
- 新增 `model` 包，其中包含接口和基类，用以支持为任意输入/输出数据类型组合创建 AI 模型客户端。
  目前，chat 和 image 模型包实现了这一点。
  我们很快就会将 embedding 包更新为这种新模式。
- 全新的“可移植选项”（portable options）设计模式。
  我们希望在不同的基于对话的 AI 模型之间为 `ModelCall` 提供尽可能高的可移植性。
  既有一组通用的生成选项，也有特定于模型提供商的选项。
  这里采用了类似“鸭子类型”的方法。
  model 包中的 `ModelOptions` 是一个标记接口，表明此类的实现将为模型提供选项。
  请参阅 `ImageOptions`，这是一个子接口，定义了跨所有文本→图像 `ImageModel` 实现的可移植选项。
  接着由 `StabilityAiImageOptions` 和 `OpenAiImageOptions` 提供特定于各个模型提供商的选项。
  所有选项类都是通过 fluent API 构建器创建的，并且都可以传递给可移植的 `ImageModel` API。
  这些选项数据类型用于 `ImageModel` 实现的自动配置/配置属性中。

### 2024 年 1 月 13 日更新 {#_january_13_2024_update}

以下 OpenAi 自动配置对话属性已发生更改

- 从 `spring.ai.openai.model` 变更为 `spring.ai.openai.chat.model`。
- 从 `spring.ai.openai.temperature` 变更为 `spring.ai.openai.chat.temperature`。

关于 OpenAi 属性的最新文档请参阅：[docs.spring.io/spring-ai/reference/api/chat/openai-chat.html](https://docs.spring.io/spring-ai/reference/api/chat/openai-chat.html)

### 2023 年 12 月 27 日更新 {#_december_27_2023_update}

将 SimplePersistentVectorStore 和 InMemoryVectorStore 合并为 SimpleVectorStore
* 使用 SimpleVectorStore 替代 InMemoryVectorStore

### 2023 年 12 月 20 日更新 {#_december_20_2023_update}

重构 Ollama 客户端及相关类和包名

- 使用 org.springframework.ai.ollama.OllamaModelCall 替代 org.springframework.ai.ollama.client.OllamaClient。
- OllamaChatClient 方法签名已更改。
- 将 org.springframework.ai.autoconfigure.ollama.OllamaProperties 重命名为 org.springframework.ai.model.ollama.autoconfigure.OllamaChatProperties，并将后缀更改为：`spring.ai.ollama.chat`。
  部分属性也发生了更改。

### 2023 年 12 月 19 日更新 {#_december_19_2023_update}

重命名 AiClient 及相关类和包名

- 将 AiClient 重命名为 ChatClient
- 将 AiResponse 重命名为 ChatResponse
- 将 AiStreamClient 重命名为 StreamingChatClient
- 将包 org.sf.ai.client 重命名为 org.sf.ai.chat

重命名以下构件 ID（artifact ID）

- `transformers-embedding` 更改为 `spring-ai-transformers`

将顶层目录和 `embedding-clients` 子目录中的 Maven 模块移动到统一的 `models` 目录下。

### 2023 年 12 月 1 日 {#_december_1_2023}

我们正在过渡项目的 Group ID：

- **从**：`org.springframework.experimental.ai`
- **变更为**：`org.springframework.ai`

构件仍将托管在快照仓库中，如下所示。

主分支将升级到版本 `0.8.0-SNAPSHOT`。
预计会有一两周的不稳定期。
如果你不希望接触前沿不稳定版本，请使用 0.7.1-SNAPSHOT。

你可以像以前一样访问 `0.7.1-SNAPSHOT` 构件，并仍可访问 [0.7.1-SNAPSHOT 文档](https://markpollack.github.io/spring-ai-0.7.1/)。

### 0.7.1-SNAPSHOT 依赖项 {#_0_7_1_snapshot_dependencies}

- Azure OpenAI

  ```xml
  <dependency>
      <groupId>org.springframework.experimental.ai</groupId>
      <artifactId>spring-ai-azure-openai-spring-boot-starter</artifactId>
      <version>0.7.1-SNAPSHOT</version>
  </dependency>
  ```

- OpenAI

  ```xml
  <dependency>
      <groupId>org.springframework.experimental.ai</groupId>
      <artifactId>spring-ai-openai-spring-boot-starter</artifactId>
      <version>0.7.1-SNAPSHOT</version>
  </dependency>
  ```

## 破坏性 API 变更 {#_breaking_api_changes}

### Advisor 接口 {#_advisor_interfaces}

- 在 1.0 M2 中，存在独立的 `RequestAdvisor` 和 `ResponseAdvisor` 接口。

  - `RequestAdvisor` 在 `ChatModel.call` 和 `ChatModel.stream` 方法之前被调用。
  - `ResponseAdvisor` 在这些方法之后被调用。

- 在 1.0 M3 中，这些接口已被替换为：

  - `CallAroundAdvisor`
  - `StreamAroundAdvisor`

- 此前属于 `ResponseAdvisor` 一部分的 `StreamResponseMode` 已被移除。
- 在 1.0.0 中，这些接口已被替换：

  - `CallAroundAdvisor` → `CallAdvisor`，`StreamAroundAdvisor` → `StreamAdvisor`，`CallAroundAdvisorChain` → `CallAdvisorChain`，以及 `StreamAroundAdvisorChain` → `StreamAdvisorChain`。
  - `AdvisedRequest` → `ChatClientRequest`，以及 `AdivsedResponse` → `ChatClientResponse`。

### 上下文 Map 处理 {#_context_map_handling}

- 在 1.0 M2 中：

  - 上下文 map 是一个独立的方法实参。
  - map 是可变的，并在调用链中传递。

- 在 1.0 M3 中：

  - 上下文 map 现在是 `AdvisedRequest` 和 `AdvisedResponse` record 的一部分。
  - map 是不可变的。
  - 要更新上下文，请使用 `updateContext` 方法，该方法会创建一个包含已更新内容的新不可修改 map。