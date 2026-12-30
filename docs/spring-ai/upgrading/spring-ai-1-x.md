# 升级到 1.0 和 1.1

## 升级到 1.1.0-RC1 {#upgrading-to-1-1-0-RC1}

### 破坏性变更 {#_breaking_changes}

#### 文本转语音 (TTS) API 迁移 {#_text_to_speech_tts_api_migration}

OpenAI 文本转语音实现已从提供商专用的类迁移至共享接口。
这使得编写能够在多个 TTS 提供商（OpenAI、ElevenLabs 以及未来的提供商）之间通用的可移植代码成为可能。

##### 已移除的类 {#_removed_classes}

以下已弃用的类已从 `org.springframework.ai.openai.audio.speech` 包中移除：

- `SpeechModel` → 使用 `TextToSpeechModel`（来自 `org.springframework.ai.audio.tts`）
- `StreamingSpeechModel` → 使用 `StreamingTextToSpeechModel`（来自 `org.springframework.ai.audio.tts`）
- `SpeechPrompt` → 使用 `TextToSpeechPrompt`（来自 `org.springframework.ai.audio.tts`）
- `SpeechResponse` → 使用 `TextToSpeechResponse`（来自 `org.springframework.ai.audio.tts`）
- `SpeechMessage` → 使用 `TextToSpeechMessage`（来自 `org.springframework.ai.audio.tts`）
- `Speech`（在 `org.springframework.ai.openai.audio.speech` 中）→ 使用 `Speech`（来自 `org.springframework.ai.audio.tts`）

此外，为了与其他 TTS 提供商保持一致，所有 OpenAI TTS 组件中的 `speed` 形参类型已从 `Float` 改为 `Double`。

##### 迁移步骤 {#_migration_steps}

1. ***更新导入***：将所有从 `org.springframework.ai.openai.audio.speech.**` 的导入替换为 `org.springframework.ai.audio.tts.**`
2. ***更新类型引用***：将所有出现的旧类名替换为新类名：

   ```text
   Find:    SpeechModel
   Replace: TextToSpeechModel

   Find:    StreamingSpeechModel
   Replace: StreamingTextToSpeechModel

   Find:    SpeechPrompt
   Replace: TextToSpeechPrompt

   Find:    SpeechResponse
   Replace: TextToSpeechResponse

   Find:    SpeechMessage
   Replace: TextToSpeechMessage
   ```

3. ***更新 Speed 参数***：从 `Float` 改为 `Double`：

   ```text
   Find:    .speed(1.0f)
   Replace: .speed(1.0)

   Find:    Float speed
   Replace: Double speed
   ```

4. ***更新依赖注入***：如果您注入了 `SpeechModel`，请更新为 `TextToSpeechModel`：

   ```java
   // 之前
   public MyService(SpeechModel speechModel) { ... }

   // 之后
   public MyService(TextToSpeechModel textToSpeechModel) { ... }
   ```

##### 优势 {#_benefits}

- ***可移植性***：编写一次代码，即可轻松在 OpenAI、ElevenLabs 或其他 TTS 提供商之间切换
- ***一致性***：遵循与 ChatModel 及其他 Spring AI 抽象相同的模式
- ***类型安全***：通过恰当的接口实现改进了类型层次结构
- ***面向未来***：新的 TTS 提供商将自动适配您现有的代码

##### 其他资源 {#_additional_resources}

如需包含详细代码示例的完整迁移指南，请参阅：

- [OpenAI TTS 迁移指南](./text-to-speech.md)
- [编写与提供商无关的 TTS 代码](../models/audio/speech.md#_writing_provider_agnostic_code)

## 升级到 1.0.0-SNAPSHOT {#upgrading-to-1-0-0-snapshot}

### 概述 {#_overview}

1.0.0-SNAPSHOT 版本对构件 ID（artifact ID）、包名和模块结构进行了重大更改。
本节提供了针对使用 SNAPSHOT 版本的具体指导。

### 添加快照仓库 {#_add_snapshot_repositories}

要使用 1.0.0-SNAPSHOT 版本，您需要在构建文件中添加快照仓库。
有关详细说明，请参阅入门指南中的[快照 - 添加快照仓库](../get-started/project-setup.md#_snapshots_add_snapshot_repositories)部分。

### 更新依赖项管理 {#_update_dependency_management}

在构建配置中将 Spring AI BOM 版本更新为 `1.0.0-SNAPSHOT`。
有关配置依赖项管理的详细说明，请参阅入门指南中的[依赖项管理](../get-started/project-setup.md#dependency-management)部分。

### 构件 ID、包和模块变更 {#_artifact_id_package_and_module_changes}

1.0.0-SNAPSHOT 包含对构件 ID、包名和模块结构的变更。

有关详情，请参阅：
- [通用构件 ID 变更](./archive.md#common-artifact-id-changes)
- [通用包变更](./archive.md#common-package-changes)
- [通用模块结构](./archive.md#common-module-structure)

## 升级到 1.0.0-RC1 {#upgrading-to-1-0-0-RC1}

您可以使用 OpenRewrite 配方自动化升级到 1.0.0-RC1 的过程。
该配方有助于为此版本应用许多必要的代码更改。
请在 [Arconia Spring AI Migrations](https://github.com/arconia-io/arconia-migrations/blob/main/docs/spring-ai.md) 查找该配方和使用说明。

### 破坏性变更 {#_breaking_changes_2}

#### Chat Client 与 Advisor {#_chat_client_and_advisors}

影响最终用户代码的主要变更包括：

- 在 `VectorStoreChatMemoryAdvisor` 中：

  - 常量 `CHAT_MEMORY_RETRIEVE_SIZE_KEY` 已重命名为 `TOP_K`。
  - 常量 `DEFAULT_CHAT_MEMORY_RESPONSE_SIZE`（值：100）已重命名为 `DEFAULT_TOP_K`，新的默认值为 20。

- 常量 `CHAT_MEMORY_CONVERSATION_ID_KEY` 已重命名为 `CONVERSATION_ID`，并从 `AbstractChatMemoryAdvisor` 移至 `ChatMemory` 接口。
  请更新导入以使用 `org.springframework.ai.chat.memory.ChatMemory.CONVERSATION_ID`。

##### Advisor 中的独立模板 {#_self_contained_templates_in_advisors}

执行 Prompt 增强的内置 Advisor 已更新为使用独立模板（self-contained templates）。
其目标是使每个 Advisor 都能执行模板操作，既不影响其他 Advisor 中的模板与 Prompt 决策，也不受其影响。

**如果您之前为以下 Advisor 提供了自定义模板，则需要对其进行更新以确保包含所有预期的占位符。**

- `QuestionAnswerAdvisor` 期望接收包含以下占位符的模板（详细了解[更多详情](../rag/index.md#_questionansweradvisor)）：

  - `query` 占位符，用于接收用户问题。
  - `question_answer_context` 占位符，用于接收检索到的上下文。

- `VectorStoreChatMemoryAdvisor` 期望接收包含以下占位符的模板（详细了解[更多详情](../memory/chat-memory.md#_vectorstorechatmemoryadvisor)）：

  - `instructions` 占位符，用于接收原始系统消息。
  - `long_term_memory` 占位符，用于接收检索到的对话记忆。

#### 可观测性 {#_observability}

- 重构了内容观测以使用日志记录代替跟踪 ([ca843e8](https://github.com/spring-projects/spring-ai/commit/ca843e85887aa1da6300c77550c379c103500897))

  - 使用日志处理程序替换了内容观测筛选器
  - 重命名了配置属性，以更好地反映其用途：

    - `include-prompt` → `log-prompt`
    - `include-completion` → `log-completion`
    - `include-query-response` → `log-query-response`

  - 添加了 `TracingAwareLoggingObservationHandler` 用于支持跟踪感知日志记录
  - 使用 `micrometer-tracing` 替换了 `micrometer-tracing-bridge-otel`
  - 移除了基于事件的跟踪，转为直接进行日志记录
  - 移除了对 OTel SDK 的直接依赖
  - 在观测属性中将 `includePrompt` 重命名为 `logPrompt`（位于 `ChatClientBuilderProperties`、`ChatObservationProperties` 和 `ImageObservationProperties` 中）

#### 对话记忆仓库模块及自动配置重命名 {#_chat_memory_repository_module_and_autoconfiguration_renaming}

我们通过在整个代码库中添加 repository 后缀，规范化了对话记忆组件的命名模式。
此变更涉及 Cassandra、JDBC 和 Neo4j 实现，影响构件 ID、Java 包名和类名，以提高清晰度。

#### 构件 ID {#_artifact_ids}

所有与记忆相关的构件现在都遵循一致的模式：

- `spring-ai-model-chat-memory-**` → `spring-ai-model-chat-memory-repository-**`
- `spring-ai-autoconfigure-model-chat-memory-**` → `spring-ai-autoconfigure-model-chat-memory-repository-**`
- `spring-ai-starter-model-chat-memory-**` → `spring-ai-starter-model-chat-memory-repository-**`

#### Java 包 {#_java_packages}

- 包路径现在包含 `.repository.` 片段
- 示例：`org.springframework.ai.chat.memory.jdbc` → `org.springframework.ai.chat.memory.repository.jdbc`

#### 配置类 {#_configuration_classes}

- 主要自动配置类现在使用 `Repository` 后缀
- 示例：`JdbcChatMemoryAutoConfiguration` → `JdbcChatMemoryRepositoryAutoConfiguration`

#### 属性 {#_properties}

- 配置属性从 `spring.ai.chat.memory.<storage>…` 重命名为 `spring.ai.chat.memory.repository.<storage>…`

***需要迁移：***
- 更新 Maven/Gradle 依赖项以使用新的构件 ID。
- 更新所有使用了旧包名或类名的导入、类引用或配置。

#### Message Aggregator 重构 {#_message_aggregator_refactoring}

##### 变更 {#_changes}

- `MessageAggregator` 类已从 `spring-ai-client-chat` 模块中的 `org.springframework.ai.chat.model` 包移动到 `spring-ai-model` 模块（包名保持不变）
- `aggregateChatClientResponse` 方法已从 `MessageAggregator` 中移除，并移至 `org.springframework.ai.chat.client` 包中的新类 `ChatClientMessageAggregator`

##### 迁移指南 {#_migration_guide}

如果您之前直接使用了 `MessageAggregator` 中的 `aggregateChatClientResponse` 方法，则需要改用新的 `ChatClientMessageAggregator` 类：

```java
// 之前
new MessageAggregator().aggregateChatClientResponse(chatClientResponses, aggregationHandler);

// 之后
new ChatClientMessageAggregator().aggregateChatClientResponse(chatClientResponses, aggregationHandler);
```

不要忘记添加相应的导入：

```java
import org.springframework.ai.chat.client.ChatClientMessageAggregator;
```

#### Watson {#_watson}

Watson AI 模型已被移除，因为它基于较旧的文本生成，并且鉴于现在已有新的聊天生成模型，旧模型被视为已过时。
希望 Watson 能在 Spring AI 的未来版本中重新出现

#### MoonShot 和 QianFan {#_moonshot_and_qianfan}

Moonshot 和 Qianfan 已被移除，因为无法从中国境外访问它们。
它们已被移至 Spring AI Community 仓库。

#### 已移除的向量存储 {#_removed_vector_store}

- 移除了 HanaDB 向量存储自动配置 ([f3b4624](https://github.com/spring-projects/spring-ai/commit/f3b46244942c5072c2e2fa89e62cde71c61bbf25))

#### 记忆管理 {#_memory_management}

- 移除了 CassandraChatMemory 实现 ([11e3c8f](https://github.com/spring-projects/spring-ai/commit/11e3c8f9a6636d77f203968b83625d3e5694c408))
- 简化了对话记忆 Advisor 层次结构并移除了已弃用的 API ([848a3fd](https://github.com/spring-projects/spring-ai/commit/848a3fd31fadd07c9ba77f6dc30425389d095e9a))
- 移除了 JdbcChatMemory 中的已弃用项 ([356a68f](https://github.com/spring-projects/spring-ai/commit/356a68f15eea07a040bd27c66442472fc55e6475))
- 重构了对话记忆仓库构件以提高清晰度 ([2d517ee](https://github.com/spring-projects/spring-ai/commit/2d517eec5cd7ce5f88149b876ed57a06ad353e11))
- 重构了对话记忆仓库自动配置和 Spring Boot Starters 以提高清晰度 ([f6dba1b](https://github.com/spring-projects/spring-ai/commit/f6dba1bf083d847cdc07888ba62746683e3d61bb))

#### 消息与模板 API {#_message_and_template_apis}

- 移除了已弃用的 UserMessage 构造函数 ([06edee4](https://github.com/spring-projects/spring-ai/commit/06edee406978d172a1f87f4c7b255282f9d55e4c))
- 移除了已弃用的 PromptTemplate 构造函数 ([722c77e](https://github.com/spring-projects/spring-ai/commit/722c77e812f3f3ea40cf2258056fcf1578b15c62))
- 移除了 Media 中的已弃用方法 ([228ef10](https://github.com/spring-projects/spring-ai/commit/228ef10bfbfe279d7d09f2a7ba166db873372118))
- 重构了 StTemplateRenderer：将 supportStFunctions 重命名为 validateStFunctions ([0e15197](https://github.com/spring-projects/spring-ai/commit/0e15197298c0848b78a746f3d740191e6a6aee7a))
- 移除了移动后残留的 TemplateRender 接口 ([52675d8](https://github.com/spring-projects/spring-ai/commit/52675d854ccecbc702cec24c4f070520eca64938))

#### 其他客户端 API 变更 {#_additional_client_api_changes}

- 移除了 ChatClient 和 Advisors 中的已弃用项 ([4fe74d8](https://github.com/spring-projects/spring-ai/commit/4fe74d886e26d52abf6f2f5545264d422a0be4b2))
- 移除了 OllamaApi 和 AnthropicApi 中的已弃用项 ([46be898](https://github.com/spring-projects/spring-ai/commit/46be8987d6bc385bf74b9296aa4308c7a8658d2f))

#### 包结构变更 {#_package_structure_changes}

- 移除了 spring-ai-model 中的包间循环依赖 ([ebfa5b9](https://github.com/spring-projects/spring-ai/commit/ebfa5b9b2cc2ab0d20e25dc6128c4b1c9c327f89))
- 将 MessageAggregator 移动到 spring-ai-model 模块 ([54e5c07](https://github.com/spring-projects/spring-ai/commit/54e5c07428909ceec248e3bbd71e2df4b0812e49))

#### 依赖项 {#_dependencies}

- 移除了 spring-ai-openai 中未使用的 json-path 依赖项 ([9de13d1](https://github.com/spring-projects/spring-ai/commit/9de13d1b2fdb67219dc7afbf319ade789784f2b9))

### 行为变更 {#_behavior_changes}

#### Azure OpenAI {#_azure_openai}

- 为 Azure OpenAI 添加了具有整洁自动配置的 Entra ID 身份管理 ([3dc86d3](https://github.com/spring-projects/spring-ai/commit/3dc86d33ce90ebd68ec3997a0eb4704ab7774e99))

### 常规清理 {#_general_cleanup}

- 移除了所有已弃用代码 ([76bee8c](https://github.com/spring-projects/spring-ai/commit/76bee8ceb2854839f93a6c52876f50bb24219355)) 和 ([b6ce7f3](https://github.com/spring-projects/spring-ai/commit/b6ce7f3e4a7aafe6b9031043f63813dde6e73605))