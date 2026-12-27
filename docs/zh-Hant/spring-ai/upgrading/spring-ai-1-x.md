# 升級至 1.0 與 1.1

## 升級至 1.1.0-RC1 {#upgrading-to-1-1-0-RC1}

### 破壞性變更 {#_breaking_changes}

#### 文字轉語音 (TTS) API 遷移 {#_text_to_speech_tts_api_migration}

OpenAI 文字轉語音 (Text-to-Speech) 實作已從提供者專用類別遷移至共用介面。
這使得撰寫可在多個 TTS 提供者（OpenAI、ElevenLabs 及未來的提供者）之間運作的可攜式程式碼成為可能。

##### 已移除的類別 {#_removed_classes}

下列已棄用的類別已從 `org.springframework.ai.openai.audio.speech` 套件中移除：

- `SpeechModel` → 使用 `TextToSpeechModel`（來自 `org.springframework.ai.audio.tts`）
- `StreamingSpeechModel` → 使用 `StreamingTextToSpeechModel`（來自 `org.springframework.ai.audio.tts`）
- `SpeechPrompt` → 使用 `TextToSpeechPrompt`（來自 `org.springframework.ai.audio.tts`）
- `SpeechResponse` → 使用 `TextToSpeechResponse`（來自 `org.springframework.ai.audio.tts`）
- `SpeechMessage` → 使用 `TextToSpeechMessage`（來自 `org.springframework.ai.audio.tts`）
- `Speech`（位於 `org.springframework.ai.openai.audio.speech`）→ 使用 `Speech`（來自 `org.springframework.ai.audio.tts`）

此外，所有 OpenAI TTS 組件中的 `speed` 參數型別已從 `Float` 變更為 `Double`，以保持與其他 TTS 提供者的一致性。

##### 遷移步驟 {#_migration_steps}

1. ***更新匯入***：將所有來自 `org.springframework.ai.openai.audio.speech.**` 的匯入替換為 `org.springframework.ai.audio.tts.**`
2. ***更新型別參照***：將所有舊類別名稱替換為新類別名稱：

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

3. ***更新 Speed 參數***：從 `Float` 變更為 `Double`：

   ```text
   Find:    .speed(1.0f)
   Replace: .speed(1.0)

   Find:    Float speed
   Replace: Double speed
   ```

4. ***更新相依性注入***：如果您注入了 `SpeechModel`，請更新為 `TextToSpeechModel`：

   ```java
   // Before
   public MyService(SpeechModel speechModel) { ... }

   // After
   public MyService(TextToSpeechModel textToSpeechModel) { ... }
   ```

##### 優勢 {#_benefits}

- ***可攜性***：一次編寫程式碼，即可輕鬆在 OpenAI、ElevenLabs 或其他 TTS 提供者之間切換
- ***一致性***：遵循與 ChatModel 及其他 Spring AI 抽象相同的模式
- ***型別安全***：透過適當的介面實作改善型別階層結構
- ***面向未來***：新的 TTS 提供者將能自動與您現有的程式碼搭配運作

##### 其他資源 {#_additional_resources}

如需包含詳細程式碼範例的完整遷移指南，請參閱：

- [OpenAI TTS 遷移指南](./text-to-speech.md)
- [撰寫無關提供者的 TTS 程式碼](../models/audio/speech.md#_writing_provider_agnostic_code)

## 升級至 1.0.0-SNAPSHOT {#upgrading-to-1-0-0-snapshot}

### 概覽 {#_overview}

1.0.0-SNAPSHOT 版本包含對 artifact ID、套件名稱及模組結構的重大變更。
本節提供使用 SNAPSHOT 版本的專門指引。

### 新增快照存儲庫 {#_add_snapshot_repositories}

若要使用 1.0.0-SNAPSHOT 版本，您需要在組建檔案中新增快照存儲庫。
詳細說明請參閱入門指南中的 [快照 - 新增快照存儲庫](../get-started/project-setup.md#_snapshots_add_snapshot_repositories) 章節。

### 更新相依性管理 {#_update_dependency_management}

在組建組態中將您的 Spring AI BOM 版本更新為 `1.0.0-SNAPSHOT`。
有關設定相依性管理的詳細指示，請參閱入門指南中的 [相依性管理](../get-started/project-setup.md#dependency-management) 章節。

### Artifact ID、套件與模組變更 {#_artifact_id_package_and_module_changes}

1.0.0-SNAPSHOT 包含對 artifact ID、套件名稱與模組結構的變更。

詳細資訊請參閱：
- [常見 Artifact ID 變更](./archive.md#common-artifact-id-changes)
- [常見套件變更](./archive.md#common-package-changes)
- [常見模組結構](./archive.md#common-module-structure)

## 升級至 1.0.0-RC1 {#upgrading-to-1-0-0-RC1}

您可以使用 OpenRewrite 配方 (recipe) 自動化升級至 1.0.0-RC1 的流程。
此配方有助於套用此版本所需的大部分程式碼變更。
請在 [Arconia Spring AI Migrations](https://github.com/arconia-io/arconia-migrations/blob/main/docs/spring-ai.md) 找到該配方與使用說明。

### 破壞性變更 {#_breaking_changes_2}

#### Chat Client 與 Advisor {#_chat_client_and_advisors}

影響使用者程式碼的主要變更包括：

- 在 `VectorStoreChatMemoryAdvisor` 中：

  - 常數 `CHAT_MEMORY_RETRIEVE_SIZE_KEY` 已重新命名為 `TOP_K`。
  - 常數 `DEFAULT_CHAT_MEMORY_RESPONSE_SIZE`（值：100）已重新命名為 `DEFAULT_TOP_K`，新的預設值為 20。

- 常數 `CHAT_MEMORY_CONVERSATION_ID_KEY` 已重新命名為 `CONVERSATION_ID`，並從 `AbstractChatMemoryAdvisor` 移至 `ChatMemory` 介面。
  請更新您的匯入以使用 `org.springframework.ai.chat.memory.ChatMemory.CONVERSATION_ID`。

##### Advisor 中的獨立範本 {#_self_contained_templates_in_advisors}

執行提示增強 (prompt augmentation) 的內建 advisor 已更新為使用獨立範本 (self-contained templates)。
其目標是讓每個 advisor 能夠執行範本操作，而不會影響其他 advisor 中的範本與提示詞決策，亦不受其影響。

**如果您先前為下列 advisor 提供了自訂範本，您需要更新它們以確保包含所有預期的占位符號。**

- `QuestionAnswerAdvisor` 需要包含下列占位符號的範本（請參閱[更多詳細資訊](../rag/index.md#_questionansweradvisor)）：

  - 用於接收使用者問題的 `query` 占位符號。
  - 用於接收檢索上下文的 `question_answer_context` 占位符號。

- `VectorStoreChatMemoryAdvisor` 需要包含下列占位符號的範本（請參閱[更多詳細資訊](../memory/chat-memory.md#_vectorstorechatmemoryadvisor)）：

  - 用於接收原始系統訊息的 `instructions` 占位符號。
  - 用於接收檢索對話記憶的 `long_term_memory` 占位符號。

#### 可觀測性 {#_observability}

- 重構內容觀察以使用記錄 (logging) 代替追蹤 (tracing) ([ca843e8](https://github.com/spring-projects/spring-ai/commit/ca843e85887aa1da6300c77550c379c103500897))

  - 將內容觀察篩選器替換為記錄處理常式
  - 重新命名組態屬性以更好地反映其用途：

    - `include-prompt` → `log-prompt`
    - `include-completion` → `log-completion`
    - `include-query-response` → `log-query-response`

  - 新增 `TracingAwareLoggingObservationHandler` 以提供感知追蹤的記錄
  - 將 `micrometer-tracing-bridge-otel` 替換為 `micrometer-tracing`
  - 移除基於事件的追蹤，改用直接記錄
  - 移除對 OTel SDK 的直接相依性
  - 在觀察屬性（`ChatClientBuilderProperties`、`ChatObservationProperties` 及 `ImageObservationProperties`）中將 `includePrompt` 重新命名為 `logPrompt`

#### Chat Memory 存儲庫模組與自動設定重新命名 {#_chat_memory_repository_module_and_autoconfiguration_renaming}

我們在整個程式碼庫中透過新增 repository 後綴，標準化了對話記憶組件的命名模式。
此變更影響 Cassandra、JDBC 及 Neo4j 實作，為了清晰起見，變更了 artifact ID、Java 套件名稱以及類別名稱。

#### Artifact ID {#_artifact_ids}

所有記憶相關的 artifact 現在都遵循一致的模式：

- `spring-ai-model-chat-memory-**` → `spring-ai-model-chat-memory-repository-**`
- `spring-ai-autoconfigure-model-chat-memory-**` → `spring-ai-autoconfigure-model-chat-memory-repository-**`
- `spring-ai-starter-model-chat-memory-**` → `spring-ai-starter-model-chat-memory-repository-**`

#### Java 套件 {#_java_packages}

- 套件路徑現在包含 `.repository.` 片段
- 範例：`org.springframework.ai.chat.memory.jdbc` → `org.springframework.ai.chat.memory.repository.jdbc`

#### 設定類別 {#_configuration_classes}

- 主要自動設定類別現在使用 `Repository` 後綴
- 範例：`JdbcChatMemoryAutoConfiguration` → `JdbcChatMemoryRepositoryAutoConfiguration`

#### 屬性 {#_properties}

- 組態屬性從 `spring.ai.chat.memory.<storage>…` 重新命名為 `spring.ai.chat.memory.repository.<storage>…`

***需要遷移：***
- 更新您的 Maven/Gradle 相依性以使用新的 artifact ID。
- 更新任何使用了舊套件名稱或類別名稱的匯入、類別參照或設定。

#### Message Aggregator 重構 {#_message_aggregator_refactoring}

##### 變更 {#_changes}

- `MessageAggregator` 類別已從 `spring-ai-client-chat` 模組中的 `org.springframework.ai.chat.model` 套件移至 `spring-ai-model` 模組（套件名稱相同）
- `aggregateChatClientResponse` 方法已從 `MessageAggregator` 中移除，並移至 `org.springframework.ai.chat.client` 套件中的新類別 `ChatClientMessageAggregator`

##### 遷移指引 {#_migration_guide}

如果您先前直接使用 `MessageAggregator` 的 `aggregateChatClientResponse` 方法，您需要改為使用新的 `ChatClientMessageAggregator` 類別：

```java
// Before
new MessageAggregator().aggregateChatClientResponse(chatClientResponses, aggregationHandler);

// After
new ChatClientMessageAggregator().aggregateChatClientResponse(chatClientResponses, aggregationHandler);
```

別忘了新增相應的匯入：

```java
import org.springframework.ai.chat.client.ChatClientMessageAggregator;
```

#### Watson {#_watson}

Watson AI 模型已被移除，因為它是基於較舊的文字生成技術，該技術在有新的對話生成模型可用的情況下被視為過時。
希望 Watson 能在未來的 Spring AI 版本中重新回歸。

#### MoonShot 與 QianFan {#_moonshot_and_qianfan}

Moonshot 與 Qianfan 已被移除，因為它們無法從中國境外存取。
這些已移至 Spring AI Community 存儲庫。

#### 已移除的向量存儲庫 {#_removed_vector_store}

- 移除 HanaDB 向量存儲庫的自動設定 ([f3b4624](https://github.com/spring-projects/spring-ai/commit/f3b46244942c5072c2e2fa89e62cde71c61bbf25))

#### 記憶體管理 {#_memory_management}

- 移除 CassandraChatMemory 實作 ([11e3c8f](https://github.com/spring-projects/spring-ai/commit/11e3c8f9a6636d77f203968b83625d3e5694c408))
- 簡化對話記憶 advisor 階層結構並移除已棄用的 API ([848a3fd](https://github.com/spring-projects/spring-ai/commit/848a3fd31fadd07c9ba77f6dc30425389d095e9a))
- 移除 JdbcChatMemory 中已棄用的項目 ([356a68f](https://github.com/spring-projects/spring-ai/commit/356a68f15eea07a040bd27c66442472fc55e6475))
- 為了清晰起見，重構對話記憶存儲庫 artifact ([2d517ee](https://github.com/spring-projects/spring-ai/commit/2d517eec5cd7ce5f88149b876ed57a06ad353e11))
- 為了清晰起見，重構對話記憶存儲庫自動設定與 Spring Boot starter ([f6dba1b](https://github.com/spring-projects/spring-ai/commit/f6dba1bf083d847cdc07888ba62746683e3d61bb))

#### Message 與 Template API {#_message_and_template_apis}

- 移除已棄用的 UserMessage 建構函式 ([06edee4](https://github.com/spring-projects/spring-ai/commit/06edee406978d172a1f87f4c7b255282f9d55e4c))
- 移除已棄用的 PromptTemplate 建構函式 ([722c77e](https://github.com/spring-projects/spring-ai/commit/722c77e812f3f3ea40cf2258056fcf1578b15c62))
- 移除 Media 中已棄用的方法 ([228ef10](https://github.com/spring-projects/spring-ai/commit/228ef10bfbfe279d7d09f2a7ba166db873372118))
- 重構 StTemplateRenderer：將 supportStFunctions 重新命名為 validateStFunctions ([0e15197](https://github.com/spring-projects/spring-ai/commit/0e15197298c0848b78a746f3d740191e6a6aee7a))
- 移除搬移後殘留的 TemplateRender 介面 ([52675d8](https://github.com/spring-projects/spring-ai/commit/52675d854ccecbc702cec24c4f070520eca64938))

#### 其他 Client API 變更 {#_additional_client_api_changes}

- 移除 ChatClient 與 Advisor 中已棄用的項目 ([4fe74d8](https://github.com/spring-projects/spring-ai/commit/4fe74d886e26d52abf6f2f5545264d422a0be4b2))
- 移除 OllamaApi 與 AnthropicApi 中已棄用的項目 ([46be898](https://github.com/spring-projects/spring-ai/commit/46be8987d6bc385bf74b9296aa4308c7a8658d2f))

#### 套件結構變更 {#_package_structure_changes}

- 移除 spring-ai-model 中跨套件的循環相依 ([ebfa5b9](https://github.com/spring-projects/spring-ai/commit/ebfa5b9b2cc2ab0d20e25dc6128c4b1c9c327f89))
- 將 MessageAggregator 移至 spring-ai-model 模組 ([54e5c07](https://github.com/spring-projects/spring-ai/commit/54e5c07428909ceec248e3bbd71e2df4b0812e49))

#### 相依性 {#_dependencies}

- 移除 spring-ai-openai 中未使用的 json-path 相依性 ([9de13d1](https://github.com/spring-projects/spring-ai/commit/9de13d1b2fdb67219dc7afbf319ade789784f2b9))

### 行為變更 {#_behavior_changes}

#### Azure OpenAI {#_azure_openai}

- 為 Azure OpenAI 新增具有乾淨自動設定的 Entra ID 身分識別管理 ([3dc86d3](https://github.com/spring-projects/spring-ai/commit/3dc86d33ce90ebd68ec3997a0eb4704ab7774e99))

### 一般清理 {#_general_cleanup}

- 移除所有已棄用的程式碼 ([76bee8c](https://github.com/spring-projects/spring-ai/commit/76bee8ceb2854839f93a6c52876f50bb24219355)) 與 ([b6ce7f3](https://github.com/spring-projects/spring-ai/commit/b6ce7f3e4a7aafe6b9031043f63813dde6e73605))