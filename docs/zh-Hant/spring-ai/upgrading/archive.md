# 1.0 之前版本升級說明

這些說明涵蓋了 1.0.0 之前的里程碑版本，僅供參考。

## 升級至 1.0.0-M8 {#upgrading-to-1-0-0-m8}

您可以使用 OpenRewrite recipe 來自動化升級至 1.0.0-M8 的流程。
此 recipe 有助於套用此版本所需的許多程式碼變更。
請在 [Arconia Spring AI Migrations](https://github.com/arconia-io/arconia-migrations/blob/main/docs/spring-ai.md) 尋找該 recipe 及使用說明。

### 重大變更 {#_breaking_changes}

從 Spring AI 1.0 M7 升級至 1.0 M8 時，先前註冊了工具回呼 (tool callbacks) 的使用者會遇到重大變更，導致工具呼叫功能以無提示方式失敗 (silently fail)。
這特別會影響使用已棄用之 `tools()` 方法的程式碼。

#### 範例 {#_example}

以下是在 M7 中可正常運作，但在 M8 中不再如預期運作的程式碼範例：

```java
// This worked in M7 but silently fails in M8
ChatClient chatClient = new OpenAiChatClient(api)
    .tools(List.of(
        new Tool("get_current_weather", "Get the current weather in a given location",
            new ToolSpecification.ToolParameter("location", "The city and state, e.g. San Francisco, CA", true))
    ))
    .toolCallbacks(List.of(
        new ToolCallback("get_current_weather", (toolName, params) -> {
            // Weather retrieval logic
            return Map.of("temperature", 72, "unit", "fahrenheit", "description", "Sunny");
        })
    ));
```

#### 解決方案 {#_solution}

解決方案是使用 `toolSpecifications()` 方法取代已棄用的 `tools()` 方法：

```java
// This works in M8
ChatClient chatClient = new OpenAiChatClient(api)
    .toolSpecifications(List.of(
        new Tool("get_current_weather", "Get the current weather in a given location",
            new ToolSpecification.ToolParameter("location", "The city and state, e.g. San Francisco, CA", true))
    ))
    .toolCallbacks(List.of(
        new ToolCallback("get_current_weather", (toolName, params) -> {
            // Weather retrieval logic
            return Map.of("temperature", 72, "unit", "fahrenheit", "description", "Sunny");
        })
    ));
```

### 已移除的實作與 API {#_removed_implementations_and_apis}

#### 記憶體管理 {#_memory_management}

- 移除 CassandraChatMemory 實作 ([11e3c8f](https://github.com/spring-projects/spring-ai/commit/11e3c8f9a6636d77f203968b83625d3e5694c408))
- 簡化交談記憶體 Advisor 階層並移除已棄用的 API ([848a3fd](https://github.com/spring-projects/spring-ai/commit/848a3fd31fadd07c9ba77f6dc30425389d095e9a))
- 移除 JdbcChatMemory 中已棄用的項目 ([356a68f](https://github.com/spring-projects/spring-ai/commit/356a68f15eea07a040bd27c66442472fc55e6475))
- 重構交談記憶體儲存庫構件以提高清晰度 ([2d517ee](https://github.com/spring-projects/spring-ai/commit/2d517eec5cd7ce5f88149b876ed57a06ad353e11))
- 重構交談記憶體儲存庫自動配置與 Spring Boot starters 以提高清晰度 ([f6dba1b](https://github.com/spring-projects/spring-ai/commit/f6dba1bf083d847cdc07888ba62746683e3d61bb))

#### 用戶端 API {#_client_apis}

- 移除 ChatClient 與 Advisors 中已棄用的項目 ([4fe74d8](https://github.com/spring-projects/spring-ai/commit/4fe74d886e26d52abf6f2f5545264d422a0be4b2))
- 對 ChatClient 工具呼叫進行重大變更 ([5b7849d](https://github.com/spring-projects/spring-ai/commit/5b7849de088b3c93c7ec894fcaddc85a611a8572))
- 移除 OllamaApi 與 AnthropicApi 中已棄用的項目 ([46be898](https://github.com/spring-projects/spring-ai/commit/46be8987d6bc385bf74b9296aa4308c7a8658d2f))

#### 訊息與範本 API {#_message_and_template_apis}

- 移除已棄用的 UserMessage 建構函式 ([06edee4](https://github.com/spring-projects/spring-ai/commit/06edee406978d172a1f87f4c7b255282f9d55e4c))
- 移除已棄用的 PromptTemplate 建構函式 ([722c77e](https://github.com/spring-projects/spring-ai/commit/722c77e812f3f3ea40cf2258056fcf1578b15c62))
- 移除 Media 中已棄用的方法 ([228ef10](https://github.com/spring-projects/spring-ai/commit/228ef10bfbfe279d7d09f2a7ba166db873372118))
- 重構 StTemplateRenderer：將 supportStFunctions 重新命名為 validateStFunctions ([0e15197](https://github.com/spring-projects/spring-ai/commit/0e15197298c0848b78a746f3d740191e6a6aee7a))
- 移除移動後殘留的 TemplateRender 介面 ([52675d8](https://github.com/spring-projects/spring-ai/commit/52675d854ccecbc702cec24c4f070520eca64938))

#### 模型實作 {#_model_implementations}

- 移除 Watson 文字生成模型 ([9e71b16](https://github.com/spring-projects/spring-ai/commit/9e71b163e315199fe7b46495d87a0828a807b88f))
- 移除千帆 (Qianfan) 程式碼 ([bfcaad7](https://github.com/spring-projects/spring-ai/commit/bfcaad7b5495c5927a62b44169e8713e044c2497))
- 移除 HanaDB 向量存放區自動配置 ([f3b4624](https://github.com/spring-projects/spring-ai/commit/f3b46244942c5072c2e2fa89e62cde71c61bbf25))
- 從 OpenAiApi 移除 deepseek 選項 ([59b36d1](https://github.com/spring-projects/spring-ai/commit/59b36d14dab72d76f2f3d49ce9385a69faaabbba))

#### 套件結構變更 {#_package_structure_changes}

- 移除 spring-ai-model 中的套件間循環相依性 ([ebfa5b9](https://github.com/spring-projects/spring-ai/commit/ebfa5b9b2cc2ab0d20e25dc6128c4b1c9c327f89))
- 將 MessageAggregator 移至 spring-ai-model 模組 ([54e5c07](https://github.com/spring-projects/spring-ai/commit/54e5c07428909ceec248e3bbd71e2df4b0812e49))

#### 相依性 {#_dependencies}

- 移除 spring-ai-openai 中未使用的 json-path 相依性 ([9de13d1](https://github.com/spring-projects/spring-ai/commit/9de13d1b2fdb67219dc7afbf319ade789784f2b9))

### 行為變更 {#_behavior_changes}

#### 可觀測性 {#_observability}

- 重構內容觀測，改用記錄 (logging) 而非追蹤 (tracing) ([ca843e8](https://github.com/spring-projects/spring-ai/commit/ca843e85887aa1da6300c77550c379c103500897))

  - 將內容觀測篩選器取代為記錄處理常式
  - 重新命名設定屬性以更準確反映其用途：

    - `include-prompt` → `log-prompt`
    - `include-completion` → `log-completion`
    - `include-query-response` → `log-query-response`

  - 新增用於追蹤感知記錄的 `TracingAwareLoggingObservationHandler`
  - 將 `micrometer-tracing-bridge-otel` 取代為 `micrometer-tracing`
  - 移除基於事件的追蹤，改用直接記錄
  - 移除對 OTel SDK 的直接相依性
  - 在觀測屬性中將 `includePrompt` 重新命名為 `logPrompt`（位於 `ChatClientBuilderProperties`、`ChatObservationProperties` 和 `ImageObservationProperties` 中）

#### Azure OpenAI {#_azure_openai}

- 新增適用於 Azure OpenAI 的 Entra ID 身分識別管理，並提供簡潔的自動配置 ([3dc86d3](https://github.com/spring-projects/spring-ai/commit/3dc86d33ce90ebd68ec3997a0eb4704ab7774e99))

### 一般清理 {#_general_cleanup}

- 移除 1.0.0-M8 中所有已棄用的項目 ([76bee8c](https://github.com/spring-projects/spring-ai/commit/76bee8ceb2854839f93a6c52876f50bb24219355))
- 一般棄用項目清理 ([b6ce7f3](https://github.com/spring-projects/spring-ai/commit/b6ce7f3e4a7aafe6b9031043f63813dde6e73605))

## 升級至 1.0.0-M7 {#upgrading-to-1-0-0-m7}

### 變更概觀 {#_overview_of_changes}

Spring AI 1.0.0-M7 是 RC1 和 GA 發行版本之前的最後一個里程碑版本。
它針對構件 ID (artifact IDs)、套件名稱和模組結構引入了幾項重要變更，這些變更將在最終發行版本中保留。

### 構件 ID、套件與模組變更 {#_artifact_id_package_and_module_changes}

1.0.0-M7 包含與 1.0.0-SNAPSHOT 相同的結構性變更。

有關詳細資訊，請參閱：
- [常見構件 ID 變更](./archive.md#common-artifact-id-changes)
- [常見套件變更](./archive.md#common-package-changes)
- [常見模組結構](./archive.md#common-module-structure)

### MCP Java SDK 升級至 0.9.0 {#_mcp_java_sdk_upgrade_to_0_9_0}

Spring AI 1.0.0-M7 現已採用 MCP Java SDK 0.9.0 版，該版本與舊版本相比有重大變更。
若您在應用程式中使用 MCP，則需要更新程式碼以因應這些變更。

主要變更包括：

#### 介面重新命名 {#_interface_renaming}

- `ClientMcpTransport` → `McpClientTransport`
- `ServerMcpTransport` → `McpServerTransport`
- `DefaultMcpSession` → `McpClientSession` 或 `McpServerSession`
- 所有 `*Registration` 類別 → `*Specification` 類別

#### 伺服器建立變更 {#_server_creation_changes}

- 使用 `McpServerTransportProvider` 取代 `ServerMcpTransport`

```java
// Before
ServerMcpTransport transport = new WebFluxSseServerTransport(objectMapper, "/mcp/message");
var server = McpServer.sync(transport)
    .serverInfo("my-server", "1.0.0")
    .build();

// After
McpServerTransportProvider transportProvider = new WebFluxSseServerTransportProvider(objectMapper, "/mcp/message");
var server = McpServer.sync(transportProvider)
    .serverInfo("my-server", "1.0.0")
    .build();
```

#### 處理常式簽章變更 {#_handler_signature_changes}

所有處理常式現在皆接收 `exchange` 參數作為其第一個引數：

```java
// Before
.tool(calculatorTool, args -> new CallToolResult("Result: " + calculate(args)))

// After
.tool(calculatorTool, (exchange, args) -> new CallToolResult("Result: " + calculate(args)))
```

#### 透過 Exchange 進行用戶端互動 {#_client_interaction_via_exchange}

先前可在伺服器上使用的方法現在改為透過 exchange 物件存取：

```java
// Before
ClientCapabilities capabilities = server.getClientCapabilities();
CreateMessageResult result = server.createMessage(new CreateMessageRequest(...));

// After
ClientCapabilities capabilities = exchange.getClientCapabilities();
CreateMessageResult result = exchange.createMessage(new CreateMessageRequest(...));
```

#### Roots 變更處理常式 {#_roots_change_handlers}

```java
// Before
.rootsChangeConsumers(List.of(
    roots -> System.out.println("Roots changed: " + roots)
))

// After
.rootsChangeHandlers(List.of(
    (exchange, roots) -> System.out.println("Roots changed: " + roots)
))
```

### 啟用／停用模型自動配置 {#_enablingdisabling_model_auto_configuration}

先前的啟用／停用模型自動配置設定屬性已移除：

- `spring.ai.<provider>.chat.enabled`
- `spring.ai.<provider>.embedding.enabled`
- `spring.ai.<provider>.image.enabled`
- `spring.ai.<provider>.moderation.enabled`

依預設，如果在 classpath 上找到模型提供者（例如 OpenAI、Ollama），則會啟用其針對相關模型類型（chat、embedding 等）的對應自動配置。
若同時存在相同模型類型的多個提供者（例如同時存在 `spring-ai-openai-spring-boot-starter` 和 `spring-ai-ollama-spring-boot-starter`），您可以使用下列屬性來選擇**哪一個**提供者的自動配置應該處於啟用狀態，從而有效地為該特定模型類型停用其他提供者。

若要完全停用特定模型類型的自動配置（即使只存在一個提供者），請將相應的屬性設定為與 classpath 上的任何提供者都不相符的值（例如 `none` 或 `disabled`）。

您可以參閱 [`SpringAIModels`](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/model/SpringAIModels.java) 列舉以取得已知提供者值的清單。

- `spring.ai.model.audio.speech=<model-provider|none>`
- `spring.ai.model.audio.transcription=<model-provider|none>`
- `spring.ai.model.chat=<model-provider|none>`
- `spring.ai.model.embedding=<model-provider|none>`
- `spring.ai.model.embedding.multimodal=<model-provider|none>`
- `spring.ai.model.embedding.text=<model-provider|none>`
- `spring.ai.model.image=<model-provider|none>`
- `spring.ai.model.moderation=<model-provider|none>`

### 使用 AI 自動化升級 {#_automating_upgrading_using_ai}

您可以使用 Claude Code CLI 工具搭配提供的提示詞 (prompt) 來自動化升級至 1.0.0-M7 的流程：

1. 下載 [Claude Code CLI 工具](https://docs.anthropic.com/en/docs/agents-and-tools/claude-code/overview)
2. 從 [update-to-m7.txt](https://github.com/spring-projects/spring-ai/blob/main/src/prompts/update-to-m7.txt) 檔案中複製提示詞
3. 將提示詞貼入 Claude Code CLI
4. AI 將分析您的專案並進行必要的變更

::: info
自動化升級提示詞目前可處理構件 ID 變更、套件重定位與模組結構變更，但尚未包含升級至 MCP 0.9.0 的自動變更。
如果您正在使用 MCP，您需要按照 [MCP Java SDK 升級](./archive.md#_mcp_java_sdk_upgrade_to_0_9_0) 一節中的指引手動更新程式碼。
:::

## 跨版本的常見變更 {#common-sections}

### 構件 ID 變更 {#common-artifact-id-changes}

Spring AI starter 構件的命名模式已變更。
您需要根據以下模式更新您的相依性：

- 模型 starters：`spring-ai-{model}-spring-boot-starter` → `spring-ai-starter-model-{model}`
- 向量存放區 starters：`spring-ai-{store}-store-spring-boot-starter` → `spring-ai-starter-vector-store-{store}`
- MCP starters：`spring-ai-mcp-{type}-spring-boot-starter` → `spring-ai-starter-mcp-{type}`

#### 範例 {#_examples}

::: code-group

```xml [Maven]
<!-- BEFORE -->
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-openai-spring-boot-starter</artifactId>
</dependency>

<!-- AFTER -->
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

```groovy [Gradle]
// BEFORE
implementation 'org.springframework.ai:spring-ai-openai-spring-boot-starter'
implementation 'org.springframework.ai:spring-ai-redis-store-spring-boot-starter'

// AFTER
implementation 'org.springframework.ai:spring-ai-starter-model-openai'
implementation 'org.springframework.ai:spring-ai-starter-vector-store-redis'
```

:::

#### Spring AI 自動配置構件的變更 {#_changes_to_spring_ai_autoconfiguration_artifacts}

Spring AI 自動配置已從單一整體 (monolithic) 構件變更為針對每個模型、向量存放區和其他元件的個別自動配置構件。
做出此變更旨在盡量減少相依程式庫不同版本發生衝突的影響（例如 Google Protocol Buffers、Google RPC 等）。
透過將自動配置拆分為特定元件的構件，您可以避免引入不必要的相依性，並降低應用程式中版本衝突的風險。

原始的整體構件已不再提供：

```xml
<!-- NO LONGER AVAILABLE -->
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-spring-boot-autoconfigure</artifactId>
    <version>${project.version}</version>
</dependency>
```

相反地，每個元件現在都有自己的自動配置構件，並遵循以下模式：

- 模型自動配置：`spring-ai-autoconfigure-model-{model}`
- 向量存放區自動配置：`spring-ai-autoconfigure-vector-store-{store}`
- MCP 自動配置：`spring-ai-autoconfigure-mcp-{type}`

#### 新自動配置構件範例 {#_examples_of_new_autoconfiguration_artifacts}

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
在大多數情況下，您不需要明確新增這些自動配置相依性。
當使用相應的 starter 相依性時，它們會以遞移方式引入。
:::

### 套件名稱變更 {#common-package-changes}

您的 IDE 應該會協助重構至新的套件位置。

- `KeywordMetadataEnricher` 與 `SummaryMetadataEnricher` 已從 `org.springframework.ai.transformer` 移至 `org.springframework.ai.chat.transformer`。
- `Content`、`MediaContent` 與 `Media` 已從 `org.springframework.ai.model` 移至 `org.springframework.ai.content`。

### 模組結構 {#common-module-structure}

該專案的模組與構件結構經歷了重大變更。
先前，`spring-ai-core` 包含了所有核心介面，但現在已拆分為專門的領域模組，以減少應用程式中不必要的相依性。

![Spring AI Dependencies](/spring-ai/spring-ai-dependencies.png)

#### spring-ai-commons {#_spring_ai_commons}

基礎模組，不相依於其他 Spring AI 模組。
包含：
- 核心領域模型（`Document`、`TextSplitter`）
- JSON 工具與資源處理
- 結構化記錄與可觀測性支援

#### spring-ai-model {#_spring_ai_model}

提供 AI 功能抽象：
- 介面，如 `ChatModel`、`EmbeddingModel` 和 `ImageModel`
- 訊息類型與提示範本 (prompt templates)
- 函式呼叫架構（`ToolDefinition`、`ToolCallback`）
- 內容篩選與觀測支援

#### spring-ai-vector-store {#_spring_ai_vector_store}

統一向量資料庫抽象：
- 用於相似度搜尋的 `VectorStore` 介面
- 使用類似 SQL 運算式的高級篩選
- 用於記憶體內使用的 `SimpleVectorStore`
- 向量嵌入 (embeddings) 的批次處理支援

#### spring-ai-client-chat {#_spring_ai_client_chat}

高階對話式 AI API：
- `ChatClient` 介面
- 透過 `ChatMemory` 實現對話持久化
- 透過 `OutputConverter` 進行回應轉換
- 基於 Advisor 的攔截
- 同步與反應式串流支援

#### spring-ai-vector-store-advisor {#_spring_ai_vector_store_advisor}

為 RAG 連接聊天與向量存放區：
- `QuestionAnswerAdvisor`：將上下文注入提示中
- `VectorStoreChatMemoryAdvisor`：儲存／擷取對話歷程記錄

#### spring-ai-model-chat-memory-cassandra {#_spring_ai_model_chat_memory_cassandra}

適用於 `ChatMemory` 的 Apache Cassandra 持久化：
- `CassandraChatMemory` 實作
- 使用 Cassandra 的 QueryBuilder 實現型別安全 CQL
==== spring-ai-model-chat-memory-neo4j

Neo4j 圖形資料庫聊天對話持久化。

#### spring-ai-rag {#_spring_ai_rag}

檢索增強生成 (Retrieval Augmented Generation) 的綜合架構：
- RAG 管線的模組化架構
- 以 `RetrievalAugmentationAdvisor` 作為主要入口點
- 具備可組合元件的函數式程式設計原則

### 相依性結構 {#_dependency_structure}

相依性階層可歸納為：

- `spring-ai-commons`（基礎）
- `spring-ai-model`（相依於 commons）
- `spring-ai-vector-store` 與 `spring-ai-client-chat`（兩者皆相依於 model）
- `spring-ai-vector-store-advisor` 與 `spring-ai-rag`（相依於 client-chat 和 vector-store）
- `spring-ai-model-chat-memory-*` 模組（相依於 client-chat）

### ToolContext 變更 {#common-toolcontext-changes}

`ToolContext` 類別已增強，可同時支援明確與隱式的工具解析。
工具現在可以處於以下狀態：

1. ***明確包含 (Explicitly Included)***：在提示中明確要求並包含在模型呼叫中的工具。
2. ***隱式可用 (Implicitly Available)***：可用於執行階段動態解析的工具，但除非明確要求，否則絕不會包含在對模型的任何呼叫中。

從 1.0.0-M7 開始，工具只有在提示中明確要求或在呼叫中明確包含時，才會包含在對模型的呼叫中。

此外，`ToolContext` 類別現在已被標記為 `final`，不能再被擴充。
它本就不應該被子類別化。
您可以在具現化 `ToolContext` 時，以 `Map<String, Object>` 的形式新增所需的全部上下文資料。
如需更多資訊，請查看[文件](https://docs.spring.io/spring-ai/reference/api/tools.html#_tool_context)。

## 升級至 1.0.0-M6 {#upgrading-to-1-0-0-m6}

### Usage 介面與 DefaultUsage 實作的變更 {#_changes_to_usage_interface_and_defaultusage_implementation}

`Usage` 介面及其預設實作 `DefaultUsage` 經歷了以下變更：

1. 方法重新命名：

   - `getGenerationTokens()` 現為 `getCompletionTokens()`

2. 型別變更：

   - `DefaultUsage` 中的所有權杖計數欄位由 `Long` 變更為 `Integer`：

     - `promptTokens`
     - `completionTokens`（原為 `generationTokens`）
     - `totalTokens`

#### 所需操作 {#_required_actions}

- 將所有對 `getGenerationTokens()` 的呼叫取代為 `getCompletionTokens()`
- 更新 `DefaultUsage` 建構函式呼叫：

```text
// Old (M5)
new DefaultUsage(Long promptTokens, Long generationTokens, Long totalTokens)

// New (M6)
new DefaultUsage(Integer promptTokens, Integer completionTokens, Integer totalTokens)
```

::: info
如需處理 Usage 的更多資訊，請參閱[此處](../chatclient/response-metadata.md)
:::

#### JSON 序列化／還原序列化變更 {#_json_serdeser_changes}

雖然 M6 針對 `generationTokens` 欄位的 JSON 還原序列化維持了向下相容性，但該欄位將在 M7 中移除。
任何使用舊欄位名稱的已持久化 JSON 文件都應更新為使用 `completionTokens`。

新 JSON 格式範例：

```json
{
  "promptTokens": 100,
  "completionTokens": 50,
  "totalTokens": 150
}
```

### 用於工具呼叫的 FunctionCallingOptions 用法變更 {#_changes_to_usage_of_functioncallingoptions_for_tool_calling}

每個 `ChatModel` 執行個體在建構時接受一個可選的 `ChatOptions` 或 `FunctionCallingOptions` 執行個體，可用於設定呼叫模型時使用的預設工具。

在 1.0.0-M6 之前：

- 透過預設 `FunctionCallingOptions` 執行個體的 `functions()` 方法傳遞的任何工具，都會包含在該 `ChatModel` 執行個體對模型的每次呼叫中，可能會被執行階段選項覆寫。
- 透過預設 `FunctionCallingOptions` 執行個體的 `functionCallbacks()` 方法傳遞的任何工具，僅可用於執行階段動態解析（請參閱[工具解析](../tools/reference.md#tool-resolution)），但除非明確要求，否則絕不會包含在對模型的任何呼叫中。

從 1.0.0-M6 開始：

- 透過預設 `FunctionCallingOptions` 執行個體的 `functions()` 方法或 `functionCallbacks()` 傳遞的任何工具現在均以相同方式處理：它會包含在該 `ChatModel` 執行個體對模型的每次呼叫中，可能會被執行階段選項覆寫。
  藉此，工具包含在模型呼叫中的方式保持一致，並防止因 `functionCallbacks()` 與所有其他選項之間的行為差異而產生任何混淆。

如果您希望讓工具可用於執行階段動態解析，且僅在明確要求時才將其包含在對模型的交談請求中，您可以使用[工具解析](../tools/reference.md#tool-resolution)中所述的策略之一。

::: info
1.0.0-M6 引入了用於處理工具呼叫的新 API。
除上述情況外，所有情境下的舊 API 均保持向下相容性。
舊 API 仍可使用，但已棄用，並將在 1.0.0-M7 中移除。
:::

### 移除已棄用的 Amazon Bedrock 聊天模型 {#_removal_of_deprecated_amazon_bedrock_chat_models}

從 1.0.0-M6 開始，Spring AI 轉換為在 Spring AI 中的所有 Chat 交談實作均使用 Amazon Bedrock 的 Converse API。
除了 Cohere 和 Titan 的 Embedding 模型之外，所有 Amazon Bedrock Chat 模型均已移除。

::: info
有關使用聊天模型的資訊，請參閱 [Bedrock Converse](../integrations/models/bedrock/converse.md) 文件。
:::

### 改用 Spring Boot 3.4.2 進行相依性管理的變更 {#_changes_to_use_spring_boot_3_4_2_for_dependency_management}

Spring AI 更新為使用 Spring Boot 3.4.2 進行相依性管理。
您可以參考[此處](https://github.com/spring-projects/spring-boot/blob/v3.4.2/spring-boot-project/spring-boot-dependencies/build.gradle)以查看 Spring Boot 3.4.2 管理的相依性。

#### 所需操作 {#_required_actions_2}

- 如果您正在升級至 Spring Boot 3.4.2，請務必參閱[此文件](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.4-Release-Notes#upgrading-from-spring-boot-33)以了解設定 REST Client 所需的變更。
  值得注意的是，如果您的 classpath 上沒有 HTTP 用戶端程式庫，這可能會導致使用 `JdkClientHttpRequestFactory`，而先前原本會使用 `SimpleClientHttpRequestFactory`。
  若要切換為使用 `SimpleClientHttpRequestFactory`，您需要設定 `spring.http.client.factory=simple`。
- 如果您使用的是不同版本的 Spring Boot（例如 Spring Boot 3.3.x）且需要特定版本的相依性，您可以在組建組態中將其覆寫。

### 向量存放區 API 變更 {#_vector_store_api_changes}

在 1.0.0-M6 版本中，`VectorStore` 介面中的 `delete` 方法已修改為 void 操作，而非傳回 `Optional<Boolean>`。
如果您的程式碼先前檢查了刪除操作的傳回值，則需要移除此檢查。
該操作現在如果刪除失敗將會拋出例外，提供更直接的錯誤處理。

#### 1.0.0-M6 之前：{#_before_1_0_0_m6}

```java
Optional<Boolean> result = vectorStore.delete(ids);
if (result.isPresent() && result.get()) {
    // handle successful deletion
}
```

#### 1.0.0-M6 及更新版本：{#_in_1_0_0_m6_and_later}

```java
vectorStore.delete(ids);
// deletion successful if no exception is thrown
```

## 升級至 1.0.0.M5 {#_upgrading_to_1_0_0_m5}

- Vector Builders 已重構以保持一致性。
- 目前的 VectorStore 實作建構函式已棄用，請使用 Builder 模式。
- VectorStore 實作套件已移至不重複的套件名稱中，避免跨構件衝突。
  例如從 `org.springframework.ai.vectorstore` 移至 `org.springframework.ai.pgvector.vectorstore`。

## 升級至 1.0.0.RC3 {#_upgrading_to_1_0_0_rc3}

- 可攜式交談選項（`frequencyPenalty`、`presencePenalty`、`temperature`、`topP`）的型別已從 `Float` 變更為 `Double`。

## 升級至 1.0.0.M2 {#_upgrading_to_1_0_0_m2}

- Chroma Vector Store 的設定前綴已從 `spring.ai.vectorstore.chroma.store` 變更為 `spring.ai.vectorstore.chroma`，以與其他向量存放區的命名慣例保持一致。
- 在支援初始化結構描述 (schema) 的向量存放區上，`initialize-schema` 屬性的預設值現在設為 `false`。
  這意味著如果預期在應用程式啟動時建立結構描述，應用程式現在需要在受支援的向量存放區上明確宣告啟用 (opt-in) 結構描述初始化。
  並非所有向量存放區都支援此屬性。
  如需詳細資訊，請參閱相應的向量存放區文件。
  以下是目前不支援 `initialize-schema` 屬性的向量存放區：

  1. Pinecone
  2. Weaviate

- 在 Bedrock Jurassic 2 中，聊天選項 `countPenalty`、`frequencyPenalty` 和 `presencePenalty`
  已重新命名為 `countPenaltyOptions`、`frequencyPenaltyOptions` 和 `presencePenaltyOptions`。
  此外，聊天選項 `stopSequences` 的型別已從 `String[]` 變更為 `List<String>`。
- 在 Azure OpenAI 中，聊天選項 `frequencyPenalty` 和 `presencePenalty` 的型別
  已從 `Double` 變更為 `Float`，與所有其他實作保持一致。

## 升級至 1.0.0.M1 {#_upgrading_to_1_0_0_m1}

在邁向發布 1.0.0 M1 的過程中，我們做出了幾項重大變更。
非常抱歉造成不便，但一切都是為了更好！

### ChatClient 變更 {#_chatclient_changes}

我們做出了一項重大變更，將「舊版」`ChatClient` 的功能移至 `ChatModel` 中。
「新版」`ChatClient` 現在接收一個 `ChatModel` 執行個體。
這樣做是為了支援流暢 API (Fluent API)，以類似於 Spring 生態系統中其他用戶端類別（例如 `RestClient`、`WebClient` 和 `JdbcClient`）的風格來建立並執行提示。
有關 Fluent API 的更多資訊，請參閱 [JavaDoc](https://docs.spring.io/spring-ai/docs/current/api/)，正式的參考文件即將推出。

我們將「舊版」`ModelClient` 重新命名為 `Model`，並重新命名了實作類別，例如 `ImageClient` 重新命名為 `ImageModel`。
`Model` 實作代表了在 Spring AI API 與底層 AI 模型 API 之間進行轉換的可攜層。

新增了 `model` 套件，其中包含用於支援為任何輸入／輸出資料型別組合建立 AI 模型用戶端的介面和基底類別。
目前，chat 和 image 模型套件已實作此功能。
我們很快會將 embedding 套件更新為這個新模型。

全新的「可攜式選項 (portable options)」設計模式。
我們希望在跨不同基於聊天的 AI 模型時，在 `ModelCall` 中提供盡可能多的可攜性。
其中包含一組常見的生成選項，以及特定於模型提供者的選項。
這裡採用了一種「鴨子型別 (duck typing)」方法。
model 套件中的 `ModelOptions` 是一個標記介面，表示此類別的實作將為模型提供選項。
請參閱 `ImageOptions`，這是一個子介面，定義了跨所有文字→圖像 `ImageModel` 實作的可攜式選項。
接著由 `StabilityAiImageOptions` 和 `OpenAiImageOptions` 提供特定於每個模型提供者的選項。
所有選項類別都是透過流暢 API 建構器建立的，並且都可以傳入可攜式 `ImageModel` API。
這些選項資料型別用於 `ImageModel` 實作的自動配置／設定屬性中。

### 構件名稱變更 {#_artifact_name_changes}

重新命名的 POM 構件名稱：
- spring-ai-qdrant → spring-ai-qdrant-store
- spring-ai-cassandra → spring-ai-cassandra-store
- spring-ai-pinecone → spring-ai-pinecone-store
- spring-ai-redis → spring-ai-redis-store
- spring-ai-qdrant → spring-ai-qdrant-store
- spring-ai-gemfire → spring-ai-gemfire-store
- spring-ai-azure-vector-store-spring-boot-starter → spring-ai-azure-store-spring-boot-starter
- spring-ai-redis-spring-boot-starter → spring-ai-starter-vector-store-redis

## 升級至 0.8.1 {#_upgrading_to_0_8_1}

前身 `spring-ai-vertex-ai` 已重新命名為 `spring-ai-vertex-ai-palm2`，且 `spring-ai-vertex-ai-spring-boot-starter` 已重新命名為 `spring-ai-vertex-ai-palm2-spring-boot-starter`。

因此，您需要將相依性從

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-vertex-ai</artifactId>
</dependency>
```

變更為

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-vertex-ai-palm2</artifactId>
</dependency>
```

且 Palm2 模型的相關 Boot starter 也已從

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-vertex-ai-spring-boot-starter</artifactId>
</dependency>
```

變更為

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-vertex-ai-palm2-spring-boot-starter</artifactId>
</dependency>
```

- 重新命名的類別 (2024-03-01)

  - VertexAiApi → VertexAiPalm2Api
  - VertexAiClientChat → VertexAiPalm2ChatClient
  - VertexAiEmbeddingClient → VertexAiPalm2EmbeddingClient
  - VertexAiChatOptions → VertexAiPalm2ChatOptions

## 升級至 0.8.0 {#_upgrading_to_0_8_0}

### 2024 年 1 月 24 日更新 {#_january_24_2024_update}

- 將 `prompt`、`messages` 和 `metadata` 套件移至 `org.springframework.ai.chat` 的子套件
- 新功能為**文字轉圖像**用戶端。
  類別為 `OpenAiImageModel` 和 `StabilityAiImageModel`。
  用法請參閱整合測試，說明文件即將推出。
- 新增了 `model` 套件，其中包含用於支援為任何輸入／輸出資料型別組合建立 AI 模型用戶端的介面和基底類別。
  目前，chat 和 image 模型套件已實作此功能。
  我們很快會將 embedding 套件更新為這個新模型。
- 全新的「可攜式選項 (portable options)」設計模式。
  我們希望在跨不同基於聊天的 AI 模型時，在 `ModelCall` 中提供盡可能多的可攜性。
  其中包含一組常見的生成選項，以及特定於模型提供者的選項。
  這裡採用了一種「鴨子型別 (duck typing)」方法。
  model 套件中的 `ModelOptions` 是一個標記介面，表示此類別的實作將為模型提供選項。
  請參閱 `ImageOptions`，這是一個子介面，定義了跨所有文字→圖像 `ImageModel` 實作的可攜式選項。
  接著由 `StabilityAiImageOptions` 和 `OpenAiImageOptions` 提供特定於每個模型提供者的選項。
  所有選項類別都是透過流暢 API 建構器建立的，並且都可以傳入可攜式 `ImageModel` API。
  這些選項資料型別用於 `ImageModel` 實作的自動配置／設定屬性中。

### 2024 年 1 月 13 日更新 {#_january_13_2024_update}

下列 OpenAi 自動配置聊天屬性已變更

- 從 `spring.ai.openai.model` 改為 `spring.ai.openai.chat.model`。
- 從 `spring.ai.openai.temperature` 改為 `spring.ai.openai.chat.temperature`。

尋找有關 OpenAi 屬性的最新文件：[docs.spring.io/spring-ai/reference/api/chat/openai-chat.html](https://docs.spring.io/spring-ai/reference/api/chat/openai-chat.html)

### 2023 年 12 月 27 日更新 {#_december_27_2023_update}

將 SimplePersistentVectorStore 和 InMemoryVectorStore 合併為 SimpleVectorStore
* 使用 SimpleVectorStore 取代 InMemoryVectorStore

### 2023 年 12 月 20 日更新 {#_december_20_2023_update}

重構 Ollama 用戶端與相關類別及套件名稱

- 使用 org.springframework.ai.ollama.OllamaModelCall 取代 org.springframework.ai.ollama.client.OllamaClient。
- OllamaChatClient 方法簽章已變更。
- 將 org.springframework.ai.autoconfigure.ollama.OllamaProperties 重新命名為 org.springframework.ai.model.ollama.autoconfigure.OllamaChatProperties，並將後綴變更為：`spring.ai.ollama.chat`。
  部分屬性也已變更。

### 2023 年 12 月 19 日更新 {#_december_19_2023_update}

重新命名 AiClient 與相關類別及套件名稱

- 將 AiClient 重新命名為 ChatClient
- 將 AiResponse 重新命名為 ChatResponse
- 將 AiStreamClient 重新命名為 StreamingChatClient
- 將套件 org.sf.ai.client 重新命名為 org.sf.ai.chat

將構件 ID 重新命名：

- `transformers-embedding` 改為 `spring-ai-transformers`

將 Maven 模組從頂層目錄和 `embedding-clients` 子目錄移動，使其全部位於單一 `models` 目錄下。

### 2023 年 12 月 1 日 {#_december_1_2023}

我們正在轉換專案的 Group ID：

- **原為**：`org.springframework.experimental.ai`
- **改為**：`org.springframework.ai`

構件仍將代管在如下所示的快照存儲庫中。

main 分支將切換至版本 `0.8.0-SNAPSHOT`。
未來一到兩週內它將處於不穩定狀態。
如果您不想嘗試最新實驗版本，請使用 0.7.1-SNAPSHOT。

您可以照常存取 `0.7.1-SNAPSHOT` 構件，並仍可存取 [0.7.1-SNAPSHOT 文件](https://markpollack.github.io/spring-ai-0.7.1/)。

### 0.7.1-SNAPSHOT 相依性 {#_0_7_1_snapshot_dependencies}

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

## 破壞性 API 變更 {#_breaking_api_changes}

### Advisor 介面 {#_advisor_interfaces}

- 在 1.0 M2 中，有獨立的 `RequestAdvisor` 和 `ResponseAdvisor` 介面。

  - `RequestAdvisor` 在 `ChatModel.call` 和 `ChatModel.stream` 方法之前調用。
  - `ResponseAdvisor` 在這些方法之後調用。

- 在 1.0 M3 中，這些介面已被下列項目取代：

  - `CallAroundAdvisor`
  - `StreamAroundAdvisor`

- 先前屬於 `ResponseAdvisor` 一部分的 `StreamResponseMode` 已被移除。
- 在 1.0.0 中，這些介面已被取代：

  - `CallAroundAdvisor` → `CallAdvisor`、`StreamAroundAdvisor` → `StreamAdvisor`、`CallAroundAdvisorChain` → `CallAdvisorChain` 和 `StreamAroundAdvisorChain` → `StreamAdvisorChain`。
  - `AdvisedRequest` → `ChatClientRequest` 以及 `AdivsedResponse` → `ChatClientResponse`。

### Context Map 處理 {#_context_map_handling}

- 在 1.0 M2 中：

  - Context map 是一個獨立的方法引數。
  - Map 是可變的 (mutable)，並沿著呼叫鏈傳遞。

- 在 1.0 M3 中：

  - Context map 現在是 `AdvisedRequest` 和 `AdvisedResponse` record 的一部分。
  - Map 是不可變的 (immutable)。
  - 若要更新上下文，請使用 `updateContext` 方法，該方法會以更新後的內容建立一個新的不可修改 map。