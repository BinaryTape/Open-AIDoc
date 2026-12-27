# 升級至 2.0

## 升級至 2.0.3 {#upgrading-to-2-0-3}

### 包含快取的 Prompt Token 用量 {#_prompt_token_usage_with_caching}

Anthropic 與 Bedrock Converse 現在在同步與串流回應中，均將快取讀取（cache read）與快取寫入（cache write）權杖包含在 `Usage.getPromptTokens()` 以及 `gen_ai.usage.input_tokens` 觀察屬性中。
在此之前，這些值僅計算未快取的輸入權杖。
Anthropic 的 `Usage.getTotalTokens()` 也包含了快取的輸入權杖；Bedrock 提供者回報的總量則本就包含這些權杖。
獨立的快取讀取與快取寫入用量欄位仍可使用。
若您的應用程式先前手動將快取權杖累加至提示詞權杖計數以補償舊有行為，請移除該項調整以避免重複計算。

### TikaDocumentReader 文字擷取限制 {#_tikadocumentreader_text_extraction_limit}

`TikaDocumentReader` 現在從文件中最多擷取 `TikaDocumentReader.DEFAULT_MAX_CHARACTERS`（10,000,000）個字元。
先前會將整份文件擷取至記憶體中，因此讀取所耗用的記憶體僅受限於文件的大小。

#### 影響 {#_impact}

讀取文字超過 10,000,000 個字元的文件現在會擲出 `IllegalStateException`，而不是傳回 `Document`。
這大約相當於數千頁的文字，因此一般文件不會受到影響。

接受 `ContentHandler` 的建構函式不受影響，因為該處理常式會繼續控制自身的寫入限制。

#### 遷移 {#_migration}

傳遞明確的限制以讀取較大的文件，或傳遞 `-1` 以還原先前的行為。
由於擷取的文字會保留在記憶體中，因此停用限制僅對來自受信任來源的文件是安全的。

```java
// 之前
new TikaDocumentReader(resource, ExtractedTextFormatter.defaults());

// 之後，讀取最多 50,000,000 個字元的文件
new TikaDocumentReader(resource, 50_000_000, ExtractedTextFormatter.defaults());

// 之後，不設任何限制
new TikaDocumentReader(resource, -1, ExtractedTextFormatter.defaults());
```

### Typesense 向量存儲篩選值跳脫強化 {#_typesense_vector_store_filter_value_escaping_hardened}

`TypesenseFilterExpressionConverter` 不再將篩選值序列化為 JSON。
`filter_by` 語法並非 JSON：僅能使用反引號分隔字串常值，而雙引號會被視為值的一部分進行配對，而非作為分隔符號。
現在值會以反引號常值輸出，包含反引號的值會被拒絕，且 `java.util.Date` 值會以 Epoch 毫秒數輸出。

#### 影響 {#_impact_2}

- 針對字串型別的篩選條件，產生的 `filter_by` 字串變更了格式，使用反引號而非雙引號來分隔值：

```
# 之前
metadata.country: "BG"

# 之後
metadata.country: `BG`
```

對於不包含反引號、雙引號、圓括號、方括號、逗號、`&&` 或 `||` 的值，Typesense 對這兩種形式的評估完全相同，因此多數應用程式除了傳輸格式之外，不會察覺任何行為改變。
在本次變更之前，包含上述任何字元的值都會配對錯誤。
* 包含反引號常值字元的篩選值現在會在轉換時被拒絕，並擲出 `IllegalArgumentException`。
Typesense 的 `filter_by` 剖析器沒有內嵌反引號的跳脫機制，因此這類值無法安全表示，且在本次變更前就已不可靠。
* 既非 `Number`、`Boolean` 亦非 `Date` 的值會透過 `String#valueOf` 進行轉換，並以反引號常值輸出。
先前這些值會被 JSON 序列化，並用雙引號包裹。
例如，列舉篩選值現在會產生 `` `metadata.day: `MONDAY `` `` ` 而非 `metadata.day: "MONDAY" ``。
* `java.util.Date` 篩選值現在會以 Epoch 毫秒數輸出，與 Typesense 用戶端儲存它們時所使用的表示方式一致：

```
# 之前
metadata.activationDate: "1970-01-01T00:00:02.000Z"

# 之後
metadata.activationDate: 2000
```

在此變更之前，日期篩選無法配對任何文件，因為儲存的值為數字，而篩選器卻與帶引號的字串進行比對。

#### 遷移 {#_migration_2}

除非您的應用程式有以下情況，否則無需變更程式碼：

- 斷言（Assert）由 `TypesenseFilterExpressionConverter#convertExpression()` 產生的確切字串（例如在測試中）。
  請將預期更新為反引號分隔的格式。
- 將包含反引號字元的元資料值傳遞至 Typesense 支援的向量存儲之 `SearchRequest.filterExpression()` 中。
  請移除或替換反引號，因為此類值已不再被接受。
- 繞過了先前存在問題的日期篩選機制，例如傳遞 Epoch 毫秒數字而非 `Date`。
  此類篩選器將繼續運作，且現在也可以直接傳遞 `Date` 值。

## 升級至 2.0.2 {#upgrading-to-2-0-2}

### 文字轉語音與轉錄模型的觀測資料 {#_observations_for_text_to_speech_and_transcription_models}

OpenAI 文字轉語音與轉錄模型、ElevenLabs 文字轉語音模型以及 Stability AI 影像模型，現在當 `ObservationRegistry` 可用時會回報觀測資料（`gen_ai.client.operation`，其中 `gen_ai.operation.name` 設定為 `text_to_speech`、`transcription` 或 `image`）。
擁有註冊表的應用程式將會看到這些呼叫產生的新指標序列與 Span。
內容記錄處理常式預設為關閉；請參閱[可觀測性](../observability/index.md)。

### Neo4j 對話記憶體存儲庫 {#_neo4j_chat_memory_repository}

#### 過時索引替換為正確的屬性索引 {#_stale_indexes_replaced_with_correct_property_indexes}

由 `Neo4jChatMemoryRepositoryConfig` 建立的索引先前參照了錯誤的節點屬性，
因此始終為空，導致每次對話查詢都會退回到完整的標籤掃描。

##### 影響 {#_impact_3}

現有的部署中包含兩個過時索引，它們索引了沒有任何節點具備的屬性：

- `Session.conversationId` 上的 `session_conversation_id_index`（存儲庫查詢的是 `Session.id`）
- `Message.index` 上的 `message_index_index`（存儲庫依 `Message.idx` 排序）

啟動時會建立兩個具有正確屬性的新索引：

- `Session.id` 上的 `session_id_index`
- `Message.idx` 上的 `message_idx_index`

##### 遷移 {#_migration_3}

這些過時的索引無害但會浪費空間。
升級後請手動將其移除：

```cypher
DROP INDEX session_conversation_id_index IF EXISTS;
DROP INDEX message_index_index IF EXISTS;
```

### `SemanticCacheAdvisor` 的強制作用域解析器 {#_mandatory_scope_resolver_for_semanticcacheadvisor}

`SemanticCacheAdvisor` 現在需要一個回傳每個請求作用域（例如租戶或使用者識別碼）的 `SemanticCacheScopeResolver`。
快取的回應僅在解析為相同作用域的請求之間共享，因此為某個使用者產生的回應不再會傳回給提出相似問題的另一個使用者。
請參閱[快取作用域](../rag/semantic-cache.md#semantic-cache-scope)。

#### 影響 {#_impact_4}

- `SemanticCacheAdvisor` 建構函式接受 `SemanticCacheScopeResolver` 作為第二個引數，且若未設定 `scopeResolver`，`SemanticCacheAdvisor.Builder.build()` 將會失敗。
- 當解析器傳回 `null` 或空白字串時，請求會繞過快取：不會從中讀取或寫入任何內容。
- 自動配置僅在應用程式定義了 `SemanticCacheScopeResolver` Bean 時才會註冊 `SemanticCacheAdvisor` Bean。
- 作用域取代了系統提示詞（System Prompt）作為隔離邊界：除非解析器將系統提示詞包含在作用域內，否則具有不同系統提示詞的請求會在同一作用域內共享快取回應。
- 自訂 `SemanticCache` 實作必須實作上下文雜湊方法，請參閱 [`SemanticCache` 介面變更](#semantic-cache-interface-changes)。
- `SemanticCacheAdvisor` 可透過 `SemanticCacheAdvisor.Builder.ttl(Duration)` 接受快取回應的選用存活時間（TTL），或針對自動配置的顧問使用 `spring.ai.vectorstore.redis.semantic-cache.ttl` 屬性。
  若未設定，快取回應將永不過期，與先前相同。
- 隨每個快取項目儲存的上下文雜湊現在是作用域的雜湊值，因此舊版本快取的項目將不再被傳回；可透過 `SemanticCache.clear()` 將其移除，或者若儲存時帶有 TTL 則等待其過期。

#### 遷移 {#_migration_4}

提供一個從受信任來源衍生作用域的作用域解析器，例如由應用程式從已驗證的主體中設定的 Advisor 參數：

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

當依賴自動配置時，請將解析器宣告為 Bean：

```java
@Bean
SemanticCacheScopeResolver semanticCacheScopeResolver() {
    return request -> (String) request.context().get("tenantId");
}
```

若要保留先前由所有使用者共享且透過系統提示詞隔離的單一快取行為，請將系統提示詞包含在常數作用域中，例如 `request -> "shared|" + request.prompt().getSystemMessage().getText()`。

### `SemanticCache` 介面變更 {#semantic-cache-interface-changes}

`SemanticCacheAdvisor` 透過將作用域的雜湊值作為上下文雜湊傳遞給 `SemanticCache` 來隔離快取回應。
`SemanticCache` 的上下文雜湊方法過去是忽略上下文雜湊的預設方法，因此未覆寫它們的自訂實作會在所有作用域之間共享快取回應。

#### 影響 {#_impact_5}

- `set(String query, ChatResponse response, @Nullable String contextHash)` 與 `get(String query, @Nullable String contextHash)` 現在改為抽象方法。
- 新增的抽象方法 `set(String query, ChatResponse response, @Nullable String contextHash, Duration ttl)` 可儲存在指定存活時間後過期的快取回應。
  當配置了 TTL 時，它會被 `SemanticCacheAdvisor` 所使用。
- 自訂 `SemanticCache` 實作在實作這些方法之前將無法編譯。
  `DefaultSemanticCache` 已實作這些方法；其 TTL 變體要求底層的向量存儲必須是 `RedisVectorStore`，否則會擲出 `UnsupportedOperationException`。

#### 遷移 {#_migration_5}

在自訂 `SemanticCache` 實作中實作這三個方法。
將上下文雜湊與每個項目一同儲存，且僅傳回使用相同上下文雜湊儲存的項目：

```java
@Override
public void set(String query, ChatResponse response, @Nullable String contextHash) {
    // 將項目與上下文雜湊一同儲存
}

@Override
public void set(String query, ChatResponse response, @Nullable String contextHash, Duration ttl) {
    // 將項目與上下文雜湊一同儲存，在 TTL 之後過期
}

@Override
public Optional<ChatResponse> get(String query, @Nullable String contextHash) {
    // 僅比對使用相同上下文雜湊儲存的項目
}
```

切勿在忽略上下文雜湊的情況下委派給 `set(String, ChatResponse)` 或 `get(String)`，因為這會導致快取回應跨作用域共享。

## 升級至 2.0.1 {#upgrading-to-2-0-1}

### Redis 對話記憶體存儲庫自動配置模組重新命名 {#_redis_chat_memory_repository_auto_configuration_module_renaming}

Redis 對話記憶體自動配置模組已重新命名為 `spring-ai-autoconfigure-model-chat-memory-repository-redis`。

#### 影響 {#_impact_6}

Redis 對話記憶體自動配置模組的產物 ID（Artifact ID）與組態屬性已變更：

- **產物：** `spring-ai-autoconfigure-model-chat-memory-redis` → `spring-ai-autoconfigure-model-chat-memory-repository-redis`
- **組態屬性：** `spring.ai.chat.memory.redis.**` → `spring.ai.chat.memory.repository.redis.**`

#### 遷移 {#_migration_6}

- 更新您的 Maven/Gradle 相依性以使用新的產物 ID：

```xml
<!-- 之前 -->
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-model-chat-memory-redis</artifactId>
</dependency>

<!-- 之後 -->
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-model-chat-memory-repository-redis</artifactId>
</dependency>
```

- 更新您的組態屬性以使用新的前綴：

```properties
# 之前
spring.ai.chat.memory.redis.*=xxx

# 之後
spring.ai.chat.memory.repository.redis.*=xxx
```

#### 平滑過渡 {#_smooth_transition}

新模組提供了從已棄用模組平滑過渡的機制：

- 已棄用的 `spring-ai-autoconfigure-model-chat-memory-redis` 模組仍然存在，並透過傳遞相依性依賴於新模組，因此現有的相依性可繼續運作而無需修改。
- 已棄用的 `RedisChatMemoryProperties`（`spring.ai.chat.memory.redis`）會將每個屬性委派給目前的 `RedisChatMemoryRepositoryProperties`（`spring.ai.chat.memory.repository.redis`），該委派機制與本頁稍後介紹的 `.options` 棄用機制相同，因此現有的屬性配置可繼續運作。

::: info
已棄用的模組和舊版組態前綴都將在未來的版本中移除。
:::

### Mistral AI 審查類別重構 {#_mistral_ai_moderation_categories_restructured}

Mistral AI 審查模型已從 `mistral-moderation-2411`（於 2026 年 6 月 30 日退役）遷移至 `mistral-moderation-2603`。
作為此遷移的一部分，原本單一的 `dangerousAndCriminalContent` 類別已被拆分為兩個獨立類別：`dangerous` 與 `criminal`。
同時也新增了 `jailbreaking` 類別。

#### 影響 {#_impact_7}

`Categories` 與 `CategoryScores` 上的下列方法已被棄用，並將在未來版本中移除：

- `Categories.isDangerousAndCriminalContent()`
- `Categories.Builder.dangerousAndCriminalContent(boolean)`
- `CategoryScores.getDangerousAndCriminalContent()`
- `CategoryScores.Builder.dangerousAndCriminalContent(double)`

#### 遷移 {#_migration_7}

將已棄用的 `dangerousAndCriminalContent` 方法取代為新的 `criminal` 與 `dangerous` 對應項：

```java
// 之前
boolean flagged = categories.isDangerousAndCriminalContent();
double score = categoryScores.getDangerousAndCriminalContent();

Categories categories = Categories.builder()
    .dangerousAndCriminalContent(true)
    .build();

// 之後
boolean flagged = categories.isCriminal() || categories.isDangerous();
double score = categoryScores.getCriminal() + categoryScores.getDangerous();

Categories categories = Categories.builder()
    .criminal(true)
    .dangerous(true)
    .build();
```

您也可以檢查新的 `jailbreaking` 類別，該類別先前沒有對應項目：

```java
boolean jailbreakAttempt = categories.isJailbreaking();
double jailbreakScore = categoryScores.getJailbreaking();
```

### Mistral AI 對話模型列舉更新 {#_mistral_ai_chat_model_enumeration_updated}

`MistralAiApi.ChatModel` 已更新以追蹤 Mistral AI 的[最新模型陣容](https://docs.mistral.ai/models/overview#legacy-models)。
若干常數所指向的模型已被 Mistral AI 淘汰退役。

#### 影響 {#_impact_8}

- `ChatModel.MAGISTRAL_MEDIUM`、`ChatModel.MAGISTRAL_SMALL`、`ChatModel.DEVSTRAL` 與 `ChatModel.OPEN_MISTRAL_NEMO` 已被移除。
  它們所指向的模型（`magistral-medium-latest`、`magistral-small-latest`、`devstral-latest`、`open-mistral-nemo`）均已超過退役日期，因此參照這些常數的程式碼將無法編譯。
- `ChatModel.MISTRAL_SMALL` 現在指向 `mistral-small-2603`（先前為 `mistral-small-latest`）。
- `ChatModel.MISTRAL_MEDIUM` 現在指向 `mistral-medium-3-5`（先前為 `mistral-medium-latest`）。
- `ChatModel.MISTRAL_LARGE` 現在也指向 `mistral-medium-3-5`。
  Mistral Large 已退役，Mistral AI 建議使用 Mistral Medium 3.5 作為其替代方案；保留 `MISTRAL_LARGE` 僅是為了向下相容的別名。

#### 遷移 {#_migration_8}

將對已移除常數的所有參照替換為受支援的模型：

```java
// 之前
String model = MistralAiApi.ChatModel.MAGISTRAL_MEDIUM.getValue();

// 之後
String model = MistralAiApi.ChatModel.MISTRAL_MEDIUM.getValue();
```

若您依賴 Magistral 的推理（"thinking"）輸出，請改用 `MistralAiApi.ChatCompletionRequest.ReasoningEffort` 搭配 `MISTRAL_SMALL` 或 `MISTRAL_MEDIUM`。

### MCP 工具例外處理 {#_mcp_tool_exception_handling}

#### 變更：`@McpTool` 例外處理現在與 `@Tool` 一致 {#_changed_mcptool_exception_handling_now_mirrors_tool}

標註有 `@McpTool` 的伺服器方法的例外處理約定已調整為與 `@Tool` 一致。
先前，`@McpTool` 方法擲出的所有例外——包括宣告的受檢例外（checked exception）、`Error` 子型別以及協定層級的 `McpError`——都會被攔截並靜默轉換為錯誤 `CallToolResult` 傳遞給模型。
自 2.0.1 起，例外分派遵循與 `@Tool` 相同的型別規則：

| 例外型別 | 行為 |
| --- | --- |
| `RuntimeException`（非 `McpError`） | 轉換為錯誤 `CallToolResult` 並傳遞給模型 |
| 宣告的受檢例外 | 作為 `UndeclaredThrowableException` 向上拋出——嚴重失敗（hard failure），永遠不會到達模型 |
| `Error` 子型別 | 原樣向上拋出——嚴重失敗 |
| `McpError` | 原樣向上拋出——嚴重失敗（協定層級訊號，例如 URL 導引/elicitation） |

##### 影響 {#_impact_9}

故意擲出受檢例外或 `Error` 來提示問題、並期望該例外作為錯誤訊息傳遞給模型的 `@McpTool` 方法，現在會直接將例外傳播出去。

##### 遷移 {#_migration_9}

若您的 `@McpTool` 方法會擲出受檢例外或 `Error`，且您希望模型看到錯誤訊息，請在擲出前於方法主體內將其轉換為 `RuntimeException`（或其子類別）：

```java
// 之前 — 受檢例外會被靜默轉換為錯誤結果
@McpTool(description = "Look up an order")
public String lookupOrder(String orderId) throws NotFoundException {
    throw new NotFoundException("Order not found: " + orderId);
}

// 之後 — 包裝在 RuntimeException 中以將錯誤傳達給模型，
//         或移除受檢例外宣告並讓其向上傳播
@McpTool(description = "Look up an order")
public String lookupOrder(String orderId) {
    throw new RuntimeException("Order not found: " + orderId); // 作為錯誤結果傳達給模型
}
```

若您希望受檢例外作為嚴重失敗處理，則無需進行任何變更——它預設已會作為 `UndeclaredThrowableException` 向上拋出。

#### 棄用：`toolCallExceptionClass` 建構函式參數 {#_deprecated_toolcallexceptionclass_constructor_parameter}

下列類別中的 `toolCallExceptionClass` 參數已被棄用，並將在 2.1.0 中移除。
它在執行時會被忽略——例外分派現在是基於型別而非基於類別。

- `SyncMcpToolMethodCallback(ReturnMode, Method, Object, Class<? extends Throwable>)`
- `AsyncMcpToolMethodCallback(ReturnMode, Method, Object, Class<? extends Throwable>)`
- `SyncStatelessMcpToolMethodCallback(ReturnMode, Method, Object, Class<? extends Throwable>)`
- `AsyncStatelessMcpToolMethodCallback(ReturnMode, Method, Object, Class<? extends Throwable>)`
- `AbstractMcpToolProvider.doGetToolCallException()`

##### 遷移 {#_migration_10}

請使用三參數的建構函式。
`toolCallExceptionClass` 引數雖然仍可被接受，但已不再具有任何作用：

```java
// 之前
new SyncMcpToolMethodCallback(ReturnMode.TEXT, method, provider, Exception.class);

// 之後
new SyncMcpToolMethodCallback(ReturnMode.TEXT, method, provider);
```

### 工具呼叫（Tool Calling） {#_tool_calling}

#### 新增：工具呼叫限制 {#_new_tool_call_limits}

`DefaultToolCallingManager` 現在限制了每輪的工具呼叫次數——每個工具 `DefaultToolCallingManager.DEFAULT_MAX_CALLS_PER_TOOL`（40 次），總計 `DEFAULT_MAX_TOTAL_TOOL_CALLS`（150 次）——而在此之前完全沒有限制。

大多數應用程式不會受到影響，因為這些預設值相當寬鬆。
若合理的業務工作負載超過了這些限制，請透過 `ToolCallingManager.builder().maxCallsPerTool(…)` / `.unlimitedCallsPerTool()`（或 `spring.ai.tools.limits.*` 屬性）調高或停用該限制。
請參閱[工具呼叫限制](../tools/reference.md#tool-call-limits)。

#### 變更：`ToolCallingAdvisor` 用量現在會在迴圈中累計 {#_changed_toolcallingadvisor_usage_now_accumulated_across_the_loop}

`ToolCallingAdvisor` 現在會在工具呼叫迴圈中累計每次內部模型呼叫的權杖用量，而不是僅在最終的 `ChatClientResponse` 上公開最後一次呼叫的 `Usage`。
在工具呼叫互動後斷言確切 `Usage`/權杖數量的程式碼或測試將會觀察到更高的累積值。
不需要變更 API。

### OpenAI {#_openai}

#### 變更：工具呼叫嚴格模式（Strict Mode）現在預設為 `false` {#_changed_tool_calling_strict_mode_now_defaults_to_false}

`OpenAiChatModel` 不再將工具架構（Tool Schema）預設為 `strict(true)`。
`JsonSchemaGenerator` 會將選用參數從 `required` 中省略，而不是使用 OpenAI 嚴格模式所要求的可 null 型別模式，因此任何包含選用參數的工具在舊的預設值下都會被 OpenAI 拒絕並傳回 400 錯誤。

##### 影響 {#_impact_10}

依賴隱式 `strict(true)` 預設值的工具，現在除非明確請求，否則將以非嚴格模式傳送。
這僅會影響 OpenAI 自身的架構符合性檢查；工具的執行和結果保持不變。

##### 遷移 {#_migration_11}

透過 `OpenAiChatOptions#strict(true)` 重新啟用。
啟用後，選用參數會自動放寬為可 null 型別，並回填至 `required` 中，使架構仍能滿足 OpenAI 的嚴格模式約定：

```java
OpenAiChatOptions options = OpenAiChatOptions.builder()
    .strict(true)
    .build();
```

#### 變更：`OpenAiAudioSpeechModel` 串流現在會發送真正的音訊區塊（Chunks） {#_changed_openaiaudiospeechmodel_streaming_now_emits_real_audio_chunks}

`OpenAiAudioSpeechModel.stream(TextToSpeechPrompt)` 先前會緩衝整個回應，並將其作為單一 `Flux` 元素發送。
現在它會向 OpenAI 請求 `stream_format=audio`，並在區塊抵達時立即發送。

##### 影響 {#_impact_11}

先前假定第一個元素包含完整音訊、因而僅取用 `Flux` 第一個元素（例如透過 `blockFirst()`）的程式碼，現在將只會取得第一個區塊。

##### 遷移 {#_migration_12}

請串聯所有發送的區塊，而非僅取得第一個元素。
完整範例請參閱[橋接串流回應](../models/audio/speech.md#streaming-consume-inputstream)。

### TranscriptionModel 現在繼承自 StreamingTranscriptionModel {#_transcriptionmodel_now_extends_streamingtranscriptionmodel}

`TranscriptionModel` 現在繼承自 `StreamingTranscriptionModel`，使串流轉錄成為每個轉錄模型的一等公民功能。

`StreamingTranscriptionModel` 提供了預設的 `stream(AudioTranscriptionPrompt)` 實作，其傳回 `Flux.error(new UnsupportedOperationException(…))`，因此現有的 `TranscriptionModel` 自訂實作無需修改即可繼續編譯。

#### 影響 {#_impact_12}

在未覆寫該方法的自訂實作上呼叫 `stream()` 將會傳回發出 `UnsupportedOperationException` 的 `Flux`。

#### 遷移 {#_migration_13}

若您的自訂 `TranscriptionModel` 需要支援串流轉錄，請覆寫 `stream(AudioTranscriptionPrompt)` 方法。
您可以提供原生串流實作，或將同步 `call()` 結果包裝為單元素 `Flux`：

```java
public class CustomTranscriptionModel implements TranscriptionModel {

    @Override
    public AudioTranscriptionResponse call(AudioTranscriptionPrompt prompt) {
        // ...
    }

    @Override
    public Flux<AudioTranscriptionResponse> stream(AudioTranscriptionPrompt prompt) {
        // 將同步呼叫結果包裝為單元素 Flux
        return Flux.just(call(prompt));
    }
}
```

若不需要串流功能，則無需採取任何動作——系統會自動繼承預設實作。

### Media Builder：型別化的 `data()` 多載取代了 `data(Object)` {#_media_builder_typed_data_overloads_replace_dataobject}

`Media.Builder.data(Object)` 已被具型別的多載所取代：`data(byte[])`、`data(String)`、`data(URI)`、`data(URL)` 以及 `data(Resource)`。

#### 影響 {#_impact_13}

使用靜態型別為 `Object` 的引數呼叫 `.data(…)` 的程式碼將無法再編譯——因為找不到相符的多載。

#### 遷移 {#_migration_14}

在呼叫 `.data(…)` 之前先縮小（Narrow）為具體型別：

```java
// 之前
Object data = getMediaData();
Media.builder().mimeType(mimeType).data(data).build();

// 之後
Object data = getMediaData();
if (data instanceof byte[] bytes) {
    Media.builder().mimeType(mimeType).data(bytes).build();
}
else if (data instanceof String s) {
    Media.builder().mimeType(mimeType).data(s).build();
}
```

### 工具解析備援預設停用 {#_tool_resolution_fallback_disabled_by_default}

解析並執行註冊為 Bean 但未附加至請求的工具之備援機制，現在已預設停用。
先前，當模型傳回未附加至請求的工具呼叫時，`DefaultToolCallingManager` 會退回使用應用程式層級的 `ToolCallbackResolver`（由應用程式上下文中的所有 `ToolCallback` Bean 支援）並執行解析出的工具。
自 2.0.1 起，透過 `.tools(…)`、`.defaultTools(…)` 或 `ToolCallingChatOptions.toolCallbacks(…)` 附加至請求的工具，是該請求唯一可執行的工具。

若要還原先前的行為，請重新啟用解析備援：

```properties
spring.ai.tools.resolution.fallback.enabled=true
```

直接建構 `ToolCallingManager` 時，請改用 Builder 開關：

```java
ToolCallingManager toolCallingManager = ToolCallingManager.builder()
    .toolCallbackResolver(toolCallbackResolver)
    .resolutionFallbackEnabled(true) // 預設為 false
    .build();
```

詳細資訊請參閱[工具解析](../tools/reference.md#tool-resolution)。

## 升級至 2.0.0 {#upgrading-to-2-0-0}

本節涵蓋從 Spring AI 1.1.x 升級至 2.0.0 時的所有重大變更 (breaking changes) 和遷移步驟。

### Advisor {#_advisors}

#### `spring-ai-advisors-vector-store` 重新命名為 `spring-ai-vector-store-advisor` {#_spring_ai_advisors_vector_store_renamed_to_spring_ai_vector_store_advisor}

`spring-ai-advisors-vector-store` 模組已重新命名為 `spring-ai-vector-store-advisor`，以更好地與其他 Spring AI 模組的命名慣例保持一致。

#### 新增：`ToolSearchToolCallingAdvisor` 自動設定與 Starter {#_new_toolsearchtoolcallingadvisor_auto_configuration_and_starter}

現已提供 Spring Boot 自動設定 (`spring-ai-autoconfigure-tool-search-advisor`) 以及對應的 starter (`spring-ai-starter-tool-search-advisor`)。
啟用後，`ToolSearchToolCallingAdvisor` 會取代自動設定的 `ChatClient` 中的預設 `ToolCallingAdvisor`，將每次呼叫傳送給 LLM 的工具定義限制為僅最相關的工具（透過關鍵字或語意搜尋）。

若要啟用，請新增 starter 並設定屬性：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-tool-search-advisor</artifactId>
</dependency>
```

```properties
spring.ai.chat.client.tool-search-advisor.enabled=true

# 選擇索引類型：regex（預設）、lucene 或 vector
spring.ai.chat.client.tool-search-advisor.tool-index-type=regex
```

`regex` 索引不需要額外的相依性。
`lucene` 索引需要在類別路徑 (classpath) 中包含 `org.apache.lucene:lucene-core`。
`vector` 索引需要一個 `VectorStore` bean（類別路徑中需包含 `spring-ai-vector-store`）。

#### 變更：`Advisor.DEFAULT_CHAT_MEMORY_PRECEDENCE_ORDER` 預設值 {#_changed_advisor_default_chat_memory_precedence_order_default_value}

`Advisor.DEFAULT_CHAT_MEMORY_PRECEDENCE_ORDER` 從 `Ordered.HIGHEST_PRECEDENCE + 1000` 變更為 `Ordered.HIGHEST_PRECEDENCE + 200`，將記憶體 advisor 依其預設順序置於 `ToolCallingAdvisor` (`HIGHEST_PRECEDENCE + 300`) *之外*。

`ToolCallingAdvisor` 現在預設在跨工具呼叫反覆運算中於內部管理對話歷程記錄。
記憶體 advisor 僅儲存最終的使用者/助手互動，絕不將工具呼叫訊息寫入 `ChatMemoryRepository`。
這是正確的預設行為，因為大多數存儲庫實作都不支援這些訊息類型。

如果您需要在迴圈*內部*使用記憶體（例如搭配 `InMemoryChatMemoryRepository`），請明確將 advisor 順序設定在 `ToolCallingAdvisor.DEFAULT_ORDER` 之上，並呼叫 `.disableInternalConversationHistory()`：

```java
var toolCallingAdvisor = ToolCallingAdvisor.builder()
    .disableInternalConversationHistory()
    .build();
var chatMemoryAdvisor = MessageChatMemoryAdvisor.builder(chatMemory)
    .advisorOrder(Ordered.HIGHEST_PRECEDENCE + 400)
    .build();
```

::: tip
自 2.1.0 起，[工作階段記憶體](../memory/session/index.md) 取代了 `ChatMemory`：它會保留工具呼叫訊息、預設在工具迴圈內執行，並從對話的輪次感知檢視建構每個提示詞 (prompt)。
請參閱[遷移至工作階段記憶體](./session-memory.md)。
:::

### 工具呼叫 (Tool Calling) {#tool-calling-1x-to-2x}

#### 移除：`ToolCallingChatOptions` 中的 `internalToolExecutionEnabled` {#_removed_internaltoolexecutionenabled_from_toolcallingchatoptions}

`internalToolExecutionEnabled` 選項已從 `ToolCallingChatOptions` 以及所有提供者特定的 `ChatOptions` 類別中移除（例如 `OpenAiChatOptions`、`AnthropicChatOptions`）。
對應的 Spring Boot 設定屬性 `spring.ai.<provider>.chat.internal-tool-execution-enabled` 也已移除。

##### 影響 {#_impact_14}

設定 `.internalToolExecutionEnabled(false)` 以選擇使用者控制工具執行的程式碼將無法再通過編譯。
設定 `.internalToolExecutionEnabled(true)`（明確啟用內部迴圈）的程式碼將無法通過編譯，且其所隱含的行為已不復存在 —— 每個模型內部的工具執行已從所有 `ChatModel` 實作中移除。

##### 遷移 {#_migration_15}

移除所有對 `.internalToolExecutionEnabled(…)` 的呼叫。
建議的做法如下：

- ***透過 `ChatClient` 使用 `ToolCallingAdvisor`***（建議做法）— 存在工具時自動註冊；無需任何旗標。
- ***直接透過 `ChatModel` 進行使用者控制的迴圈*** — 直接叫用 `ChatModel` 而不使用 `ToolCallingAdvisor`。
  工具呼叫不會自動執行；請自行檢查 `chatResponse.hasToolCalls()` 並使用 `ToolCallingManager` 驅動迴圈。

```java
// 修改前
ChatOptions options = ToolCallingChatOptions.builder()
    .toolCallbacks(ToolCallbacks.from(new MyTools()))
    .internalToolExecutionEnabled(false)   // <-- 移除此行
    .build();

// 修改後
ChatOptions options = ToolCallingChatOptions.builder()
    .toolCallbacks(ToolCallbacks.from(new MyTools()))
    .build();
```

#### 移除：`ToolExecutionEligibilityPredicate` 與 `DefaultToolExecutionEligibilityPredicate` {#_removed_toolexecutioneligibilitypredicate_and_defaulttoolexecutioneligibilitypredicate}

`ToolExecutionEligibilityPredicate`（自 2.0.0 起已棄用）及其預設實作 `DefaultToolExecutionEligibilityPredicate` 已被移除。
這些介面結合了基於選項的策略檢查 (`internalToolExecutionEnabled`) 與回應檢查 (`hasToolCalls()`)。
由於基於選項的旗標已不存在，因此在 `ChatModel` 層級沒有替代方案。

##### 遷移 {#_migration_16}

如果您實作了 `ToolExecutionEligibilityPredicate` 來客製化何時觸發工具執行，請遷移至 `ToolExecutionEligibilityChecker`（見下文）並將其提供給 `ToolCallingAdvisor`。

#### 新增：`ToolCallingAdvisor` 中的 `ToolExecutionEligibilityChecker` {#_new_toolexecutioneligibilitychecker_in_toolcallingadvisor}

現在可以在 `ToolCallingAdvisor.Builder` 上設定 `ToolExecutionEligibilityChecker` (`Function<ChatResponse, Boolean>`)，以客製化工具呼叫迴圈何時進行反覆運算。
預設值為 `chatResponse -> chatResponse != null && chatResponse.hasToolCalls()`。

這是提供者特定停止原因邏輯的擴充點（例如，除了工具呼叫是否存在之外，還檢查完成原因）：

```java
ToolCallingAdvisor advisor = ToolCallingAdvisor.builder()
    .toolExecutionEligibilityChecker(response ->
        response != null && response.hasToolCalls()
            && !"stop".equals(response.getResult().getMetadata().getFinishReason()))
    .build();
```

Spring Boot 使用者可以提供一個 `ToolExecutionEligibilityChecker` bean；它將由自動設定的 `ToolCallingAdvisor.Builder` 自動取得：

```java
@Bean
ToolExecutionEligibilityChecker myChecker() {
    return response -> response != null && response.hasToolCalls();
}
```

#### 新增：`spring.ai.chat.client.tool-calling.enabled` 屬性 {#_new_spring_ai_chat_client_tool_calling_enabled_property}

新增的 `spring.ai.chat.client.tool-calling.enabled` 屬性（預設為 `true`）控制自動設定的 `ChatClient` 是否自動註冊 `ToolCallingAdvisor`。
將其設定為 `false` 可停用所有呼叫的自動工具執行 —— 工具仍會作為定義傳送至 AI 模型，但工具呼叫回應不會自動執行。

```properties
spring.ai.chat.client.tool-calling.enabled=false
```

這是在每次個別呼叫中使用 `AdvisorParams.toolCallingAdvisorAutoRegister(false)` 的全域替代方案。

#### 移除：Advisor Builder 與自動設定中的 `streamToolCallResponses` {#_removed_streamtoolcallresponses_from_advisor_builders_and_auto_configuration}

`streamToolCallResponses` 選項已從 `ToolCallingAdvisor.Builder`、`ToolCallAdvisor.Builder` 和 `ToolSearchToolCallingAdvisor.Builder`，以及它們對應的 Spring Boot 自動設定屬性中移除：

- `spring.ai.chat.client.tool-calling.stream-tool-call-responses`
- `spring.ai.chat.client.tool-search-advisor.stream-tool-call-responses`

##### 原因 {#_why}

當 `streamToolCallResponses=true` 時，中間的工具呼叫請求區塊會串流至下游，但配對的 `ToolResponseMessage`（傳回給 LLM）則不會。
記錄這些區塊的任何下游記憶體 advisor 都會收到沒有對應工具回應的工具呼叫請求，從而產生損毀的對話歷程記錄。
如果不對 `ChatClientResponse` 引入重大變更，就無法修復此設計缺陷，因此該選項已被完全移除。

##### 影響 {#_impact_15}

- 任何在 advisor builder 上呼叫 `.streamToolCallResponses(true)` 或 `.streamToolCallResponses(false)` 的程式碼都將編譯失敗。
- 在 `application.properties` 或 `application.yml` 中針對已移除屬性的任何項目都將被以靜默方式忽略。

##### 遷移 {#_migration_17}

從您的 builder 鏈中移除所有對 `.streamToolCallResponses(…)` 的呼叫：

```java
// 修改前
var advisor = ToolCallingAdvisor.builder()
    .streamToolCallResponses(true)   // <-- 移除此行
    .build();

// 修改後
var advisor = ToolCallingAdvisor.builder().build();
```

若要深入了解工具呼叫迴圈的每次反覆運算 —— 即 `streamToolCallResponses=true` 原本打算處理的使用案例 —— 請停用自動註冊的 advisor，並使用 `AdvisorParams.toolCallingAdvisorAutoRegister(false)` 手動驅動迴圈：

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
    // 在執行前於此處檢查或轉發工具呼叫區塊
    ToolExecutionResult result = toolCallingManager.executeToolCalls(prompt, response.chatResponse());
    prompt = new Prompt(result.conversationHistory(), chatOptions);
    response = chatClient.prompt()
        .messages(result.conversationHistory())
        .tools(tools)
        .advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))
        .call()
        .chatClientResponse();
}
// 於此處轉發或處理最終答案
```

如需包含串流路徑的完整範例，請參閱[使用者控制的工具執行 — 使用 ChatClient](../tools/loop.md#user-controlled-tool-execution)。

#### 移除：`ChatModel` 中的內部工具執行迴圈 {#_removed_internal_tool_execution_loop_in_chatmodel}

在 Spring AI 1.x 中，每個 `ChatModel` 實作都包含自己的內部工具執行迴圈：附帶工具呼叫 `chatModel.call(prompt)` 會執行回應中的任何工具呼叫並自動重新呼叫模型，持續循環直到模型產生非工具呼叫的回應為止。

在 2.0 中，此內部迴圈已從每個 `ChatModel` 實作中移除（OpenAI、Anthropic、Ollama、DeepSeek、Bedrock、MiniMax、Mistral、Google GenAI）。
`ChatModel.call(prompt)` 和 `ChatModel.stream(prompt)` 現在傳回模型的原始回應 —— 工具呼叫不會自動執行。

##### 影響 {#_impact_16}

直接附帶工具呼叫 `ChatModel` 並依賴自動執行的程式碼，現在會在回應中收到模型的工具呼叫請求，但不會被執行。

##### 遷移 {#_migration_18}

對於大多數應用程式，請切換至 `ChatClient`。
自動註冊的 `ToolCallingAdvisor` 會為您執行迴圈：

```java
ChatClient.create(chatModel)
    .prompt(question)
    .tools(new MyTools())
    .call()
    .content();
```

當您確實需要直接使用 `ChatModel` 時（自訂協調器、基礎結構程式碼），請使用 `ToolCallingManager` 手動驅動迴圈。
請參閱 [ChatModel 工具呼叫：手動驅動迴圈](../tools/chatmodel.md#driving-the-loop-manually)。

#### 移除：`SpringBeanToolCallbackResolver` 與 `toolNames()` {#_removed_springbeantoolcallbackresolver_and_toolnames}

`SpringBeanToolCallbackResolver` 以及 `toolNames()` API（透過名稱從純 `Function`/`Supplier`/`Consumer` bean 解析工具）已被移除。
工具現在必須註冊為明確的 `ToolCallback` 執行個體或帶有 `@Tool` 註解的物件。

##### 影響 {#_impact_17}

宣告 `Function` bean 並透過 `toolNames(…)` 按名稱參照它們的程式碼將無法再通過編譯或解析。

##### 遷移 {#_migration_19}

直接宣告 `ToolCallback` bean（對於函式風格的工具，請使用 `FunctionToolCallback.builder()`）：

```java
// 修改前 (1.x) — 透過名稱解析的純 Function bean
@Bean
@Description("Get the weather in location")
Function<WeatherRequest, WeatherResponse> currentWeather() {
    return weatherService::getWeather;
}
chatClient.prompt().toolNames("currentWeather"); // 已不存在

// 修改後 (2.0) — 明確的 ToolCallback bean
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

基於方法的工具也可以使用 `@Tool` 宣告：

```java
class WeatherTools {
    @Tool(description = "Get the weather in location")
    WeatherResponse currentWeather(WeatherRequest request) {
        return weatherService.getWeather(request);
    }
}

chatClient.prompt().tools(new WeatherTools()).call().content();
```

#### 重新命名：`ToolCallAdvisor` → `ToolCallingAdvisor` {#_renamed_toolcalladvisor_toolcallingadvisor}

遞迴工具呼叫 advisor 類別已重新命名以求精確。
如果您直接參照了 `ToolCallAdvisor`（例如，透過註冊自訂執行個體或擴充它），請將參照更新為 `ToolCallingAdvisor`。

```java
// 修改前 (1.x)
var advisor = ToolCallAdvisor.builder()...;

// 修改後 (2.0)
var advisor = ToolCallingAdvisor.builder()...;
```

#### 重新命名：`FunctionCallback` API → `ToolCallback` API {#_renamed_functioncallback_api_toolcallback_api}

Spring AI 1.0 引入了 `ToolCallback` 作為舊版 `FunctionCallback` API 的替代方案；2.0 則完全移除了已棄用的 `FunctionCallback` 型別與方法。
現在術語已達到統一 —— 全面使用「工具 (tools)」，不再使用「函式 (functions)」。

如果您是從仍在使用舊版 `FunctionCallback` API 的版本升級：

| 修改前（舊版） | 修改後 (2.0) |
| --- | --- |
| `FunctionCallback` | `ToolCallback` |
| `FunctionCallback.builder().function(name, fn)` | `FunctionToolCallback.builder(name, fn)` |
| `FunctionCallback.builder().method(…)` | 帶有 `ToolDefinition` 的 `MethodToolCallback.builder()` |
| `FunctionCallingOptions` | `ToolCallingChatOptions` |
| `FunctionCallingOptions.builder().functionCallbacks(…)` | `ToolCallingChatOptions.builder().toolCallbacks(…)` |
| `ChatClient.Builder#defaultFunctions(…)` | `ChatClient.Builder#defaultTools(…)` |
| `ChatClient.prompt().functions(…)` | `ChatClient.prompt().tools(…)` |

範例：

```java
// 修改前 — 函式風格回呼
FunctionCallback.builder()
    .function("getCurrentWeather", new MockWeatherService())
    .description("Get the weather in location")
    .inputType(MockWeatherService.Request.class)
    .build();

// 修改後 — 透過 FunctionToolCallback 明確建立 ToolCallback
FunctionToolCallback.builder("getCurrentWeather", new MockWeatherService())
    .description("Get the weather in location")
    .inputType(MockWeatherService.Request.class)
    .build();
```

```java
// 修改前 — builder 中的 defaultFunctions
ChatClient.builder(chatModel)
    .defaultFunctions(
        FunctionCallback.builder()
            .function("WeatherInfo", new MockWeatherService())
            .description("Get the current weather")
            .inputType(MockWeatherService.Request.class)
            .build())
    .build();

// 修改後 — builder 中的 defaultTools
ChatClient.builder(chatModel)
    .defaultTools(
        FunctionToolCallback.builder("WeatherInfo", new MockWeatherService())
            .description("Get the current weather")
            .inputType(MockWeatherService.Request.class)
            .build())
    .build();
```

```java
// 修改前 — 每次呼叫 functions()
chatClient.prompt()
    .user("...")
    .functions(callback)
    .call();

// 修改後 — 每次呼叫 tools()
chatClient.prompt()
    .user("...")
    .tools(callback)
    .call();
```

對於新程式碼，建議優先使用宣告式的 `@Tool` 註解 —— 請參閱[定義工具](../tools/defining.md#defining-tools)。

### JDBC 聊天記憶體 `sequence_id` 欄位 {#_jdbc_chat_memory_sequence_id_column}

`JdbcChatMemoryRepository` 架構新增了一個 `sequence_id BIGINT` 欄位，用於決定對話中的訊息順序。
以往排序依賴於 `timestamp` 欄位，但各資料庫之間的 `TIMESTAMP` 精度有所不同 —— 在 MySQL 和 MariaDB 上，預設精度為一秒，因此在同一秒內儲存的訊息會以非確定性順序傳回。
專用的整數序列可在每個支援的資料庫中實現相同的排序。

`timestamp` 欄位予以保留。
它現在儲存訊息建立時間，並於 `JdbcChatMemoryRepository.CONVERSATION_TS` 金鑰（`java.time.Instant`）下的訊息元資料中公開，讓應用程式可以顯示訊息的建立時間。
時間戳記在跨次儲存時會保留：重新儲存對話會保留每則現有訊息的原始建立時間。

#### 影響 {#_impact_18}

- `SPRING_AI_CHAT_MEMORY` 資料表增加了一個 `sequence_id` 欄位（在 Oracle 上為 `BIGINT` 或 `NUMBER(19)`，在 SQLite 上為 `INTEGER`）以及一個 `SPRING_AI_CHAT_MEMORY_CONVERSATION_ID_SEQUENCE_ID_IDX` 索引。
  `timestamp` 欄位及其索引保持不變。
- 由 Spring AI 1.x 建立的現有資料表需要新增此欄位才能正常運作，因為訊息現在按 `sequence_id` 排序。
- 從存儲庫讀取的訊息現在會在元資料中攜帶其建立時間戳記。
  由於元資料不同，檢索到的訊息與程式碼中建構的其他完全相同的訊息不再相等 (`Message.equals`)。
  按值比較訊息或依賴 Set 或 Map 中的訊息識別性的程式碼應考量這一點。

#### 遷移 {#_migration_20}

此變更為累加性質：新增欄位並根據現有的每對話順序回填資料。
不會遺失任何資料，且 `timestamp` 欄位保持不變。
以 PostgreSQL 為例：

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

請根據您的資料庫調整識別符號引號和列識別運算式（上述範例中的 `ctid`）。
`ROW_NUMBER() OVER (PARTITION BY conversation_id ORDER BY <timestamp>)` 模式在每個支援的引擎上都能重現既有的每對話順序。
另外，由於聊天記憶體保存的是近期的對話上下文而非永久歷程記錄，您也可以透過更新後的 `schema-<platform>.sql` 指令碼刪除並重新建立資料表。

### Options 不可變性與預設值 {#_options_immutability_and_default_values}

#### Options 的嚴格不可變性 {#_strict_immutability_for_options}

Options 類別（如 `ChatOptions`、`EmbeddingOptions` 等）現在具有嚴格的不可變性。
Options 內的集合（如 `toolCallbacks`、`stopSequences`、`customHeaders`）現在儲存為不可修改的集合。
此外，現在使用可為 null 的集合代替空集合，以更好地表示缺少值的情況。

##### 影響 {#_impact_19}

- `ChatOptions#copy()` 與 `*Options#fromOptions(*Options)` 方法已被移除，因為 options 現在是嚴格不可變的。
- 修改 options getter 傳回的集合將擲出 `UnsupportedOperationException`。

##### 遷移 {#_migration_21}

若要建立 options 執行個體的修改後副本，請使用 `mutate()` 方法代替 `copy()` 或 `fromOptions()`：

```java
// 修改前
OllamaChatOptions options = originalOptions.copy();
options.setFoo("...");

// 修改後
OllamaChatOptions options = originalOptions.mutate()
        .foo("...")
        .build();
```

#### 預設值移至 Options 建構函式 {#_default_values_moved_to_options_constructors}

Options 的預設值（如預設模型名稱、溫度等）已從 `Model` 實作和 `*Properties` 設定類別移至 options 建構函式本身。
`*Properties` 類別中的預設設定屬性已移除，因為它們不再需要，並且應與 options 層級的預設值保持一致。

##### 影響 {#_impact_20}

- `ChatModel#getDefaultOptions()` 已棄用，建議改用 `ChatModel#getOptions()`。
- 預設值不再於 `*Properties` 類別中重複定義。

##### 遷移 {#_migration_22}

在檢索模型的預設 options 時，請使用 `getOptions()` 代替 `getDefaultOptions()`：

```java
// 修改前
ChatOptions options = chatModel.getDefaultOptions();

// 修改後
ChatOptions options = chatModel.getOptions();
```

#### 設定屬性扁平化 {#_configuration_properties_flattening}

基於上述的聊天設定變更，所有其他模型（Embedding、Image、Audio、Moderation、OCR 等）的設定屬性不再使用 `.options` 前綴。
例如，先前的 `spring.ai.openai.embedding.options.model` 現在變為 `spring.ai.openai.embedding.model`。
為了確保更平順的遷移體驗，針對 `.options` 變體提供了已棄用的設定屬性。

##### 影響 {#_impact_21}

- `*Properties` 類別中的 `getOptions()` 方法已棄用。
- `*Properties` 中的巢狀 `Options` 類別已棄用。
- `toOptions()` 方法已從巢狀 `Options` 類別移至根 `*Properties` 類別。

##### 遷移 {#_migration_23}

更新您的 `application.properties` 或 `application.yml`，以從屬性索引鍵中移除 `.options` 片段。

```properties
# 修改前
spring.ai.openai.embedding.options.model=text-embedding-3-small

# 修改後
spring.ai.openai.embedding.model=text-embedding-3-small
```

在 Java 程式碼中，直接使用根 properties 類別來存取 options 或呼叫 `toOptions()`：

```java
// 修改前
String model = properties.getOptions().getModel();
OpenAiEmbeddingOptions options = properties.getOptions().toOptions();

// 修改後
String model = properties.getModel();
OpenAiEmbeddingOptions options = properties.toOptions();
```

#### Options Builder 中的 `N()` 重新命名為 `n()` {#_renamed_n_to_n_in_options_builders}

各種 `*Options` 和設定屬性類別中的 `N()` builder 方法已重新命名為 `n()`，以符合 Java 命名慣例。

##### 影響 {#_impact_22}

- 任何在這些 builder 上呼叫 `.N(value)` 的 Java 程式碼都將編譯失敗。

##### 遷移 {#_migration_24}

更新程式碼以呼叫 `.n(value)`。

```java
// 修改前
OpenAiChatOptions.builder().N(1).build();

// 修改後
OpenAiChatOptions.builder().n(1).build();
```

### Ollama {#_ollama}

#### 重新命名：`spring.ai.ollama.chat.think-option` 改為 `spring.ai.ollama.chat.think` {#_renamed_spring_ai_ollama_chat_think_option_to_spring_ai_ollama_chat_think}

設定屬性 `spring.ai.ollama.chat.think-option` 已重新命名為 `spring.ai.ollama.chat.think`。

請相應更新您的 `application.properties` 或 `application.yml`：

```properties
# 修改前
spring.ai.ollama.chat.think-option=true

# 修改後
spring.ai.ollama.chat.think=true
```

### Minimax 專用支援由 Anthropic 支援取代 {#_minimax_dedicated_support_superseded_by_anthropic_support}

Minimax 專用支援已移除，改為採用 [Minimax 官方建議](https://platform.minimax.io/docs/api-reference/text-anthropic-api)的 Anthropic 支援。
請改用 Spring AI Anthropic 支援，並使用 `\https://api.minimax.io/anthropic` 基本 URL 和 MiniMax 模型進行設定。
不再支援 Embedding。

### JSON 公用程式重構 {#_json_utilities_refactoring}

#### 新增：`JsonHelper` 與更新後的 `JacksonUtils` {#_new_jsonhelper_and_updated_jacksonutils}

在 `spring-ai-commons` 中引入了新的 `JsonHelper` 類別，作為執行 JSON 序列化與還原序列化的規範方式。
它是可具現化的，並且接受自訂的 `JsonMapper`，使得針對每個使用案例客製化 JSON 行為變得非常簡單。
`JacksonUtils` 獲得了一個新的 `getDefaultJsonMapper()` 靜態方法，該方法傳回一個共用、預先設定的 `JsonMapper` 執行個體。

`JsonHelper` 集中了先前分散在 `JsonParser`、`ModelOptionsUtils` 和 `McpJsonParser` 中的 JSON 操作。
預設建構函式使用來自 `JacksonUtils.getDefaultJsonMapper()` 的共用 mapper。
如果需要不同的序列化設定，請插入自訂的 `JsonMapper`：

```java
// 預設 — 使用來自 JacksonUtils 的共用 JsonMapper
JsonHelper jsonHelper = new JsonHelper();

// 自訂 — 提供您自己的 JsonMapper
JsonMapper myMapper = JsonMapper.builder()
    .addModule(new JavaTimeModule())
    .build();
JsonHelper customHelper = new JsonHelper(myMapper);
```

#### 棄用：`JsonParser` {#_deprecated_jsonparser}

`JsonParser`（位於 `org.springframework.ai.util.json`）已被棄用並將在未來移除。
所有方法現在都委派給 `JsonHelper`。

##### 影響 {#_impact_23}

呼叫 `JsonParser` 方法的程式碼將在編譯期看到棄用警告。

##### 遷移 {#_migration_25}

| 修改前 | 修改後 |
| --- | --- |
| `JsonParser.getJsonMapper()` | `JacksonUtils.getDefaultJsonMapper()` |
| `JsonParser.fromJson(json, MyType.class)` | `jsonHelper.fromJson(json, MyType.class)` |
| `JsonParser.fromJson(json, type)` | `jsonHelper.fromJson(json, type)` |
| `JsonParser.toJson(object)` | `jsonHelper.toJson(object)` |
| `JsonParser.toTypedObject(value, type)` | `jsonHelper.convertToTypedObject(value, type)` |

#### 移除：`ModelOptionsUtils` 中的 JSON 方法 {#_removed_json_methods_from_modeloptionsutils}

由於模型選項不再直接依賴 Jackson，`ModelOptionsUtils` 的下列成員已被移除。

| 移除的成員 | 替代方案 |
| --- | --- |
| `ModelOptionsUtils.JSON_MAPPER` | `JacksonUtils.getDefaultJsonMapper()` |
| `ModelOptionsUtils.jsonToMap(String)` | `jsonHelper.fromJsonToMap(json)` |
| `ModelOptionsUtils.jsonToObject(String, Class<T>)` | `jsonHelper.fromJson(json, type)` |
| `ModelOptionsUtils.toJsonString(Object)` | `jsonHelper.toJson(object)` |
| `ModelOptionsUtils.toJsonStringPrettyPrinter(Object)` | `JacksonUtils.getDefaultJsonMapper().writerWithDefaultPrettyPrinter().writeValueAsString(object)` |
| `ModelOptionsUtils.getJsonSchema(Type, boolean)` | `JsonSchemaUtils.getJsonSchema(type, toUpperCase)` |
| `ModelOptionsUtils.getJsonSchema(Type)` | `JsonSchemaUtils.getJsonSchema(type)` |
| `ModelOptionsUtils.toUpperCaseTypeValues(ObjectNode)` | `JsonSchemaUtils.toUpperCaseTypeValues(node)` |

##### 影響 {#_impact_24}

參照已移除欄位或方法的程式碼將編譯失敗。

##### 遷移 {#_migration_26}

```java
// 修改前
import org.springframework.ai.model.ModelOptionsUtils;

Map<String, Object> map = ModelOptionsUtils.jsonToMap(jsonString);
String json = ModelOptionsUtils.toJsonString(myObject);
JsonMapper mapper = ModelOptionsUtils.JSON_MAPPER;

// 修改後
import org.springframework.ai.util.JsonHelper;
import org.springframework.ai.util.JacksonUtils;

private static final JsonHelper jsonHelper = new JsonHelper();

Map<String, Object> map = jsonHelper.fromJsonToMap(jsonString);
String json = jsonHelper.toJson(myObject);
JsonMapper mapper = JacksonUtils.getDefaultJsonMapper();
```

#### 移除：`McpJsonParser` {#_removed_mcpjsonparser}

`McpJsonParser`（位於 `org.springframework.ai.mcp.annotation.method.tool.utils`）已被刪除。
其功能現在由 `JsonHelper` 涵蓋。

##### 遷移 {#_migration_27}

| 修改前 | 修改後 |
| --- | --- |
| `McpJsonParser.toMap(object)` | `jsonHelper.convertToMap(object)` |
| `McpJsonParser.fromMap(map, MyType.class)` | `jsonHelper.convertFromMap(map, MyType.class)` |
| `McpJsonParser.fromMap(map, typeReference)` | `jsonHelper.convertFromMap(map, parameterizedTypeReference)` |

### MCP 引導 (Elicitation) API：`TypeReference` 由 `ParameterizedTypeReference` 取代 {#_mcp_elicitation_api_typereference_replaced_by_parameterizedtypereference}

先前在 `McpAsyncRequestContext` 和 `McpSyncRequestContext` 中接受 `tools.jackson.core.type.TypeReference<T>` 的 `elicit(…)` 多載，現在接受 `org.springframework.core.ParameterizedTypeReference<T>`。

#### 影響 {#_impact_25}

任何使用 Jackson `TypeReference` 呼叫這些方法的程式碼都將編譯失敗。

受影響的方法簽章：

- `McpAsyncRequestContext.elicit(TypeReference<T>)`
- `McpAsyncRequestContext.elicit(Consumer<ElicitationSpec>, TypeReference<T>)`
- `McpSyncRequestContext.elicit(TypeReference<T>)`
- `McpSyncRequestContext.elicit(Consumer<ElicitationSpec>, TypeReference<T>)`

#### 遷移 {#_migration_28}

將 Jackson `TypeReference` 匿名類別替換為 Spring `ParameterizedTypeReference` 匿名類別：

```java
// 修改前
import tools.jackson.core.type.TypeReference;

Mono<StructuredElicitResult<Map<String, Object>>> result =
    context.elicit(e -> e.message("Please fill in the form"),
        new TypeReference<Map<String, Object>>() {});

// 修改後
import org.springframework.core.ParameterizedTypeReference;

Mono<StructuredElicitResult<Map<String, Object>>> result =
    context.elicit(e -> e.message("Please fill in the form"),
        new ParameterizedTypeReference<Map<String, Object>>() {});
```

相同的變更適用於 `McpSyncRequestContext`：

```java
// 修改前
StructuredElicitResult<Person> result =
    context.elicit(e -> e.message("Provide your details"),
        new TypeReference<Person>() {});

// 修改後
StructuredElicitResult<Person> result =
    context.elicit(e -> e.message("Provide your details"),
        new ParameterizedTypeReference<Person>() {});
```

### Google GenAI Embedding：`GoogleGenAiEmbeddingConnectionDetails` 套件變更 {#_google_genai_embedding_googlegenaiembeddingconnectiondetails_package_change}

`GoogleGenAiEmbeddingConnectionDetails` 已從 `org.springframework.ai.google.genai`
移至 `org.springframework.ai.google.genai.embedding`。

#### 影響 {#_impact_26}

任何直接匯入 `GoogleGenAiEmbeddingConnectionDetails` 的程式碼都將編譯失敗。

#### 遷移 {#_migration_29}

更新匯入陳述式：

```java
// 修改前
import org.springframework.ai.google.genai.GoogleGenAiEmbeddingConnectionDetails;

// 修改後
import org.springframework.ai.google.genai.embedding.GoogleGenAiEmbeddingConnectionDetails;
```

### ChatClient 工具呼叫 {#_chatclient_tool_calling}

#### 自動 `ToolCallingAdvisor` 註冊 {#_automatic_toolcallingadvisor_registration}

`ChatClient` 現在一律會在 advisor 鏈中自動註冊 `ToolCallingAdvisor`（除非明確停用），因此無論工具是靜態設定還是由另一個 advisor 在執行期注入，模型請求的工具呼叫都會自動處理。

##### 影響 {#_impact_27}

明確新增 `ToolCallingAdvisor` 的現有程式碼將導致該 advisor 在鏈中出現兩次 —— 一次來自明確新增，另一次來自自動註冊。

##### 遷移 {#_migration_30}

從鏈中移除明確的 `ToolCallingAdvisor`，讓自動註冊進行處理。
如果您需要自訂設定，可以在 `ChatClient` 建構時提供預先設定的 `ToolCallingAdvisor.Builder`（請參閱[自訂預設 ToolCallingAdvisor](../chatclient/advisors.md#_customizing_the_default_toolcallingadvisor) 一節），或者停用自動註冊並手動註冊該 advisor：

```java
// 修改前 — 手動註冊
chatClient.prompt("What's the weather?")
    .tools(weatherTool)
    .advisors(ToolCallingAdvisor.builder().build())
    .call().content();

// 修改後 — 自動註冊會自動處理；無需明確指定 advisor
chatClient.prompt("What's the weather?")
    .tools(weatherTool)
    .call().content();

// 或者，若要保留完全控制權，請明確停用自動註冊
chatClient.prompt("What's the weather?")
    .tools(weatherTool)
    .advisors(
        AdvisorParams.toolCallingAdvisorAutoRegister(false),
        ToolCallingAdvisor.builder().build()
    )
    .call().content();
```

#### 新增：`ToolAdvisor` 標記介面 {#_new_tooladvisor_marker_interface}

新增了 `ToolAdvisor` 標記介面。
`ToolCallingAdvisor` 實作了該介面。
`DefaultChatClient` 會檢查此標記以決定是否自動註冊 `ToolCallingAdvisor` —— 如果鏈中的任何 advisor 已經實作了 `ToolAdvisor`，則會略過自動註冊。

掌控工具呼叫生命週期的自訂 advisor 應實作 `ToolAdvisor`，以防止系統自動新增重複的 `ToolCallingAdvisor`。

#### 新增：`MemoryAdvisor` 標記介面 {#_new_memoryadvisor_marker_interface}

新增了 `MemoryAdvisor` 標記介面。
`BaseChatMemoryAdvisor` 現在擴充了該介面。
`DefaultChatClient` 使用此標記來偵測下游記憶體 advisor，並在存在下游記憶體 advisor 時停用 `ToolCallingAdvisor` 的內部對話歷程記錄。

未擴充 `BaseChatMemoryAdvisor` 但應與工具呼叫自動註冊邏輯整合的自訂記憶體 advisor 應實作 `MemoryAdvisor`。

#### 新增：用於自訂 `ToolCallingAdvisor` 設定的 `ChatClient.builder()` 多載 {#_new_chatclient_builder_overload_for_custom_toolcallingadvisor_configuration}

新增的 5 引數 `ChatClient.builder()` 靜態方法和相符的 `DefaultChatClientBuilder` 建構函式接受一個 `ToolCallingAdvisor.Builder<?>`，以設定自動註冊期間使用的 advisor：

```java
ChatClient chatClient = ChatClient
    .builder(chatModel, observationRegistry, null, null,
            ToolCallingAdvisor.builder().toolCallingManager(myToolCallingManager))
    .build();
```

Spring Boot 使用者應改為優先考慮以下方式之一：

- 設定 `spring.ai.chat.client.tool-calling.advisor-order` 以控制 advisor 在鏈中的位置。
- 宣告一個 `ToolCallingAdvisor.Builder<?>` bean 以完全替換自動設定的 builder（透過 `@ConditionalOnMissingBean` 抑制）。

#### 移除：`ChatClient` 上的 `ToolSpec` Consumer API {#_removed_toolspec_consumer_api_on_chatclient}

`tools(Consumer<ToolSpec>)` / `defaultTools(Consumer<ToolSpec>)` API 以及 `ChatClient.ToolSpec` 介面已被移除。
`tools(Object…)` / `defaultTools(Object…)` 方法現在直接接受 `ToolCallback`、`ToolCallbackProvider`、帶有 `@Tool` 註解的 POJO 執行個體，以及任何這些類型的集合或陣列。
上下文則透過專用的 `toolContext()` / `defaultToolContext()` 方法單獨設定。

##### 遷移 {#_migration_31}

```java
// 修改前
chatClient.prompt()
    .tools(t -> t.callbacks(myCallback).context("tenantId", "acme"))
    .call().content();

// 修改後
chatClient.prompt()
    .tools(myCallback)
    .toolContext(Map.of("tenantId", "acme"))
    .call().content();
```

`ChatClientRequestSpec` 上的個別 `toolCallbacks()` 方法和 `ChatClient.Builder` 上的 `defaultToolCallbacks()` 已棄用，建議改用 `tools(Object…)` / `defaultTools(Object…)`。

#### 變更：`MethodToolCallbackProvider` 擲出 `IllegalArgumentException` 而非 `IllegalStateException` {#_changed_methodtoolcallbackprovider_throws_illegalargumentexception_instead_of_illegalstateexception}

`MethodToolCallbackProvider` 現在在以下兩種情況下會擲出 `IllegalArgumentException`（而非 `IllegalStateException`）：

- 當工具物件沒有標註 `@Tool` 的方法時。
- 當多個工具物件產生具有重複名稱的回呼時。

##### 影響 {#_impact_28}

從 `MethodToolCallbackProvider`（直接或透過 `ToolCallbacks.from()`）攔截 `IllegalStateException` 的程式碼必須進行更新。

```java
// 修改前
try {
    ToolCallbacks.from(myObject);
}
catch (IllegalStateException e) { ... }

// 修改後
try {
    ToolCallbacks.from(myObject);
}
catch (IllegalArgumentException e) { ... }
```

#### 移除：Spring Bean 工具解析 (`SpringBeanToolCallbackResolver`) {#_removed_spring_bean_tool_resolution_springbeantoolcallbackresolver}

`SpringBeanToolCallbackResolver` 以及宣告純 `Function` / `Supplier` / `Consumer` bean 並透過 `toolNames()` 按名稱參照它們的模式已被移除。
`toolNames()` 方法已從所有聊天選項類別及 `ChatClient` 中移除。

##### 遷移 {#_migration_32}

直接宣告 `ToolCallback` bean，而不是原始的函式型 bean：

```java
// 修改前 — 執行期依名稱解析的純 Function bean
@Bean
@Description("Get the weather in location")
Function<WeatherRequest, WeatherResponse> currentWeather() {
    return weatherService::getWeather;
}

// 修改後 — 明確的 ToolCallback bean
@Bean
ToolCallback currentWeather() {
    return FunctionToolCallback.builder("currentWeather", weatherService::getWeather)
        .description("Get the weather in location")
        .inputType(WeatherRequest.class)
        .build();
}
```

然後使用 `tools()` 直接註冊該 bean：

```java
chatClient.prompt("What's the weather like in Copenhagen?")
    .tools(currentWeather)
    .call().content();
```

或者，使用標註 `@Tool` 的方法採用宣告式做法（請參閱[工具 API](../tools/index.md)）。

### Cloud Bindings {#_cloud_bindings}

為 [github.com/spring-cloud/spring-cloud-bindings](https://github.com/spring-cloud/spring-cloud-bindings) 提供整合的 `spring-ai-spring-cloud-bindings` 模組已被移除。

### BeanOutputConverter JSON Schema 產生 {#_beanoutputconverter_json_schema_generation}

`BeanOutputConverter` 現在將 JSON Schema 產生作業委派給 `JsonSchemaGenerator`，使結構化輸出轉換與工具呼叫所使用的 JSON Schema 行為保持一致。

#### 影響 {#_impact_29}

- 在其主建構函數中為可選的 Kotlin 屬性（可為 null 或宣告時帶有預設值）不再包含在 JSON Schema 的 `required` 陣列中。
- 標註有 `@JsonProperty(required = false)` 的屬性，包括未指定 `required` 的 `@JsonProperty` 宣告，不再被視為必要屬性。
- 產生的 schema 現在包含針對基底型別的 OpenAPI 風格 `format` 提示（例如，針對 `int` 為 `int32`，針對 `long` 為 `int64`，針對 `LocalDateTime` 為 `date-time`），與工具呼叫所使用的格式慣例相符。
- `BeanOutputConverter.postProcessSchema(JsonNode)` 擴充點已被移除。
  覆寫此方法的自訂子類別將編譯失敗。

#### 遷移 {#_migration_33}

若要客製化 JSON Schema 產生，請改為覆寫 `BeanOutputConverter.generateSchema()`。
子類別可以透過委派給 `super.generateSchema()` 來對預設 schema 進行後處理。

```java
// 修改前
class CustomConverter extends BeanOutputConverter<MyType> {

    CustomConverter() {
        super(MyType.class);
    }

    @Override
    protected void postProcessSchema(JsonNode schema) {
        // 修改 schema
    }
}

// 修改後
class CustomConverter extends BeanOutputConverter<MyType> {

    CustomConverter() {
        super(MyType.class);
    }

    @Override
    protected String generateSchema() {
        String schema = super.generateSchema();
        // 對 schema 進行後處理
        return schema;
    }
}
```

### Azure Cosmos DB 支援 {#_azure_cosmos_db_support}

Azure Cosmos DB 向量存儲 (`spring-ai-azure-cosmos-db-store`) 與聊天記憶體存儲庫 (`spring-ai-model-chat-memory-repository-cosmos-db`) 模組，以及其對應的自動設定和 starter，已從 Spring AI 專案中移除。

Azure Cosmos DB 支援現作為由 Azure Cosmos DB 團隊維護的外部模組提供。
請參閱 [azurecosmosdb.github.io/spring-ai/docs/index.html](https://azurecosmosdb.github.io/spring-ai/docs/index.html) 以取得文件和相依性座標。

### MCP SDK 重大變更：必要欄位 {#_mcp_sdk_breaking_changes_required_fields}

MCP SDK 透過精簡 record 建構函式中的 `Assert.notNull()`，在建構時強制將先前可選的欄位設為必填。

#### 重大變更：`CreateMessageResult` — 現在需要 `model` {#_breaking_createmessageresult_model_now_required}

```java
// 修改前
CreateMessageResult.builder()
    .content(TextContent.builder(response).build())
    .build();

// 修改後
CreateMessageResult.builder(Role.ASSISTANT, response, modelHint)
    .build();
```

#### 重大變更：`CreateMessageRequest` — 現在需要 `maxTokens` {#_breaking_createmessagerequest_maxtokens_now_required}

```java
// 修改前
CreateMessageRequest.builder()
    .messages(messages)
    .build();

// 修改後
CreateMessageRequest.builder(messages, 500)
    .build();
```

#### 已棄用的 Builder API {#_deprecated_builder_apis}

下列無引數建構函式和 `builder()` 方法已被棄用，建議改用預先要求必要引數的工廠方法：

| 已棄用 | 替代方案 |
| --- | --- |
| `new TextContent(text)` | `TextContent.builder(text).build()` |
| `new ReadResourceResult(contents)` | `ReadResourceResult.builder(contents).build()` |
| `new GetPromptResult(description, messages)` | `GetPromptResult.builder(messages).description(description).build()` |
| `new ProgressNotification(token, progress, total, message)` | `ProgressNotification.builder(token, progress).total(total).message(message).build()` |
| `LoggingMessageNotification.builder()` | `LoggingMessageNotification.builder(level, data)` |
| `ElicitRequest.builder()` | `ElicitRequest.builder(message, requestedSchema)` |
| `CallToolRequest.builder()` | `CallToolRequest.builder(name)` |

### 可觀測性 (Observability) {#_observability}

#### 工具呼叫 {#_tool_calling_2}

為工具呼叫操作產生的觀測資料已變更如下：

- span 名稱為 `execute_tool <tool-name>` 而非 `tool_call <tool-name>`。
- 指標/span 屬性 `gen_ai.operation.name` 的值為 `execute_tool` 而非 `framework`。
- 引入了新的 `spring.ai.tool.type` 指標/span 屬性以擷取工具類型（例如 `function`）。
- 引入了新的 `spring.ai.tool.call.id` span 屬性以擷取由聊天模型識別的工具呼叫 ID。

### 移除的模組 {#_removed_modules}

#### `spring-ai-hanadb-store` 模組移除 {#_spring_ai_hanadb_store_module_removal}

`spring-ai-hanadb-store` 模組已從 Spring AI 中***移除***。

### 聊天記憶體 Advisor：現在必須提供對話 ID {#_chat_memory_advisors_conversation_id_is_now_required}

對於內建的記憶體 advisor（`MessageChatMemoryAdvisor` 和 `VectorStoreChatMemoryAdvisor`），對話 ID 不再是可選的。
透過這些 advisor 的每次呼叫都必須透過 advisor 上下文提供 `ChatMemory.CONVERSATION_ID`。
如果缺少該值或為 `null`，advisor 會立即擲出 `IllegalArgumentException`。

#### 移除：`ChatMemory.DEFAULT_CONVERSATION_ID` {#_removed_chatmemory_default_conversation_id}

常數 `ChatMemory.DEFAULT_CONVERSATION_ID`（值為 `"default"`）已從 `ChatMemory` 介面中移除。

##### 影響 {#_impact_30}

參照此常數的程式碼將編譯失敗。

##### 遷移 {#_migration_34}

將對 `ChatMemory.DEFAULT_CONVERSATION_ID` 的任何參照替換為明確的對話 ID 字串，或從您的工作階段/使用者上下文衍生出的值。

```java
// 修改前
String conversationId = ChatMemory.DEFAULT_CONVERSATION_ID;

// 修改後
String conversationId = "my-conversation-id";
```

#### 移除：記憶體 Advisor 上的 `.conversationId()` Builder 方法 {#_removed_conversationid_builder_method_on_memory_advisors}

`.conversationId(String)` builder 方法已從 `MessageChatMemoryAdvisor.Builder` 和 `VectorStoreChatMemoryAdvisor.Builder` 中移除。
不再支援在建構時設定預設對話 ID。

##### 影響 {#_impact_31}

在這些 builder 上呼叫 `.conversationId()` 的程式碼將編譯失敗。

##### 遷移 {#_migration_35}

移除 `.conversationId()` builder 呼叫，並一律在呼叫時透過 advisor 上下文使用 `ChatMemory.CONVERSATION_ID` 提供對話 ID：

```java
// 修改前
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory)
        .conversationId("my-session")
        .build())
    .build();

chatClient.prompt()
    .user("Hello!")
    .call()
    .content();

// 修改後
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory).build())
    .build();

chatClient.prompt()
    .user("Hello!")
    .advisors(a -> a.param(ChatMemory.CONVERSATION_ID, "my-session"))
    .call()
    .content();
```

#### 變更：`BaseChatMemoryAdvisor.getConversationId()` 簽章 {#_changed_basechatmemoryadvisor_getconversationid_signature}

預設方法 `BaseChatMemoryAdvisor.getConversationId(Map, String)` 已被 `getConversationId(Map)` 取代。

##### 影響 {#_impact_32}

覆寫或呼叫雙引數形式的自訂 advisor 實作將編譯失敗。

##### 遷移 {#_migration_36}

將覆寫和呼叫點更新為單一引數形式。
在呼叫該方法之前，請確保上下文一律包含 `ChatMemory.CONVERSATION_ID`。

```java
// 修改前
String conversationId = getConversationId(context, this.defaultConversationId);

// 修改後
String conversationId = getConversationId(context); // 若 CONVERSATION_ID 不存在則擲出例外
```

### 移除：`PromptChatMemoryAdvisor` {#_removed_promptchatmemoryadvisor}

`PromptChatMemoryAdvisor` 已被移除。
請使用 `MessageChatMemoryAdvisor` 作為替代。

#### 影響 {#_impact_33}

匯入或參照 `PromptChatMemoryAdvisor` 的程式碼將編譯失敗。

#### 遷移 {#_migration_37}

將 `PromptChatMemoryAdvisor` 替換為 `MessageChatMemoryAdvisor`。
Builder API 完全相同。
`MessageChatMemoryAdvisor` 不再將記憶體以純文字形式注入系統提示詞中，而是將對話歷程記錄直接作為聊天訊息包含在提示詞中。

```java
// 修改前
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(PromptChatMemoryAdvisor.builder(chatMemory).build())
    .build();

// 修改後
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory).build())
    .build();
```

### ChatClient Options 現在需要 Builder {#_chatclient_options_now_require_a_builder}

使用 `ChatClient` 時，`.options()` / `.defaultOptions()` 方法現在接受 `ChatOptions.Builder`（或任何提供者特定的 builder 子型別），而非完全建構好的 `ChatOptions` 執行個體。
此變更在編譯期由該方法的泛型型別條件約束 `<B extends ChatOptions.Builder<?>>` 強制執行。

在呼叫第一個 advisor 之前，options builder 會與模型的預設選項合併，因此只有您明確設定的欄位會覆蓋預設值。

```java
// 修改前 — 傳遞建構好的 ChatOptions 執行個體（搭配 ChatClient 無法再通過編譯）
ChatOptions opts = AnthropicChatOptions.builder()
    .maxTokens(100)
    .temperature(0.7)
    .build();
String response = chatClient.prompt("Tell me a joke")
    .options(opts)
    .call().content();

// 修改後 — 直接傳遞 builder
String response = chatClient.prompt("Tell me a joke")
    .options(AnthropicChatOptions.builder()
        .maxTokens(100)
        .temperature(0.7))
    .call().content();
```

::: info
此限制僅適用於 `ChatClient`。
當直接呼叫 `ChatModel.call(Prompt)` 時，提示詞必須攜帶模型所預期的具體型別的已完全建構 `ChatOptions` 執行個體（*例如* `AnthropicChatModel` 需搭配 `AnthropicChatOptions`）。
`ChatModel` ***不會*** 合併 options：如果 `Prompt.getOptions()` 為非 null，則按原樣使用；如果為 `null`，則改用模型本身的預設 options。
在 `ChatModel` 層級不會發生部分合併。
:::

#### 從公開 API 中移除 `buildRequestPrompt` {#_buildrequestprompt_removed_from_public_api}

`buildRequestPrompt` 方法不再是公開 API 的一部分。
該方法先前因疏忽而被公開，現已還原為其 private 或 package-private 可見性。

### OpenAI Java SDK 轉換 {#_openai_java_sdk_transition}

在 `spring-ai-openai` 模組中，Spring AI 現在於底層為所有 OpenAI 模型（Chat、Embeddings、Image、Audio Speech、Audio Transcription 和 Moderation）使用官方的 `openai-java` SDK。

轉換過程應該是無縫的，對於 `spring-ai-openai` 模組的現有使用者來說，***預計不會有重大的破壞性變更***。
所有屬性（帶有 `spring.ai.openai.*` 前綴）、builder 和 options 均保持完好。
現有的 `extraBody` 設定參數會透明地對應到底層 `openai-java` SDK 中的 `additionalBodyProperties`。

#### `spring-ai-azure-openai` 模組移除 {#_spring_ai_azure_openai_module_removal}

`spring-ai-azure-openai` 模組（及其相關的 Spring Boot starter `spring-ai-starter-model-azure-openai` 和自動設定 `spring-ai-autoconfigure-model-azure-openai`）已從 Spring AI 中***移除***。

現有使用者應改用 `spring-ai-openai` 模組（以及相關的 starter 和自動設定），並相應調整類別名稱（例如移除 `Azure` 前綴）和設定屬性。

#### `spring-ai-openai-sdk` 模組移除 {#_spring_ai_openai_sdk_module_removal}

`spring-ai-openai-sdk` 模組（及其相關的 Spring Boot starter `spring-ai-starter-model-openai-sdk` 和自動設定 `spring-ai-autoconfigure-model-openai-sdk`）已從 Spring AI 中***移除***。

現有使用者應改用 `spring-ai-openai` 模組（以及相關的 starter 和自動設定），並相應調整類別名稱（例如移除 `Sdk` 後綴）和設定屬性。

#### `spring-ai-oci-genai` 模組移除 {#_spring_ai_oci_genai_module_removal}

相關模組現在可以在 [github.com/oracle/spring-cloud-oracle/tree/main/spring-ai-oracle](https://github.com/oracle/spring-cloud-oracle/tree/main/spring-ai-oracle) 找到。

### MCP Java SDK 升級至 2.0.0 {#_mcp_java_sdk_upgraded_to_2_0_0}

Spring AI 2.0.0 將 MCP Java SDK 從 `1.1.x` 升級至 `2.0.0`。
此版本在 SDK 層級引入了若干重大變更，可能會影響直接與 MCP 型別互動的應用程式。

#### 伺服器端工具輸入驗證預設啟用 {#_server_side_tool_input_validation_enabled_by_default}

MCP 伺服器現在會在叫用工具處理常式之前，根據工具的 JSON schema 驗證傳入的工具引數。
驗證失敗會產生一個 `isError=true` 且帶有描述性錯誤訊息的 `CallToolResult`。

##### 影響 {#_impact_34}

先前接受寬鬆型別或缺少工具引數的現有 MCP 伺服器，現在可能會對傳送不符合規格引數的用戶端傳回驗證錯誤。

##### 遷移 {#_migration_38}

確保您的工具定義帶有準確的 JSON schema，並且所有用戶端都傳送合規的引數。
若要停用驗證並還原 2.0 之前的行為，請在伺服器 builder 上設定 `validateToolInputs(false)`：

```java
McpServer.sync(transportProvider)
    .validateToolInputs(false)
    .tool(myTool, handler)
    .build();
```

::: info
使用 `@McpTool` 註解時，Spring AI 會自動從方法參數產生 JSON schema。
這些 schema 與內建的驗證器相容，無需採取額外動作。
:::

#### `Tool.inputSchema` 從 `JsonSchema` 變更為 `Map<String, Object>` {#_tool_inputschema_changed_from_jsonschema_to_map}

`McpSchema.Tool.inputSchema()`（以及 `outputSchema()`）現在傳回 `Map<String, Object>`，而不是先前的 `JsonSchema` record。
這允許任意的 JSON Schema 方言關鍵字（`$ref`、`unevaluatedProperties`、廠商擴充套件）在往返過程中不被修剪。

##### 影響 {#_impact_35}

將 `tool.inputSchema()` 作為 `JsonSchema` 物件使用的程式碼將編譯失敗。

##### 遷移 {#_migration_39}

切換至 `Map<String, Object>`：

```java
// 修改前
McpSchema.JsonSchema schema = tool.inputSchema();

// 修改後
Map<String, Object> schema = tool.inputSchema();
```

透過 `McpSchema.Tool.Builder` 建構工具時，已棄用的 `inputSchema(JsonSchema)` 協助程式仍可用於維持回溯相容性，但建議優先使用 `inputSchema(Map)` 或 `inputSchema(McpJsonMapper, String)`。

::: info
使用 `@McpTool` 註解或 Spring AI 的 `SyncMcpToolProvider` / `AsyncMcpToolProvider` 的應用程式不受影響 —— Spring AI 會在內部處理 schema 產生。
:::

#### 從 HTTP 用戶端傳輸中移除 `Builder.customizeRequest()` {#_builder_customizerequest_removed_from_http_client_transports}

已棄用的 `Builder.customizeRequest()` 方法已從 `HttpClientSseClientTransport.Builder` 和 `HttpClientStreamableHttpTransport.Builder` 中移除。

##### 影響 {#_impact_36}

任何直接在這些 builder 型別上呼叫 `.customizeRequest()` 的程式碼都將編譯失敗。

##### 遷移 {#_migration_40}

將 `customizeRequest()` 替換為 `httpRequestCustomizer()`（同步）或 `asyncHttpRequestCustomizer()`（非同步）：

```java
// 修改前
HttpClientSseClientTransport.builder(baseUrl)
    .customizeRequest(req -> req.header("Authorization", "Bearer token"))
    .build();

// 修改後
HttpClientSseClientTransport.builder(baseUrl)
    .httpRequestCustomizer(req -> req.header("Authorization", "Bearer token"))
    .build();
```

::: info
如果您已經遷移至 `McpClientCustomizer<B>` API，則無需進一步操作。
:::

#### 移除 Sealed MCP Schema 介面 {#_sealed_mcp_schema_interfaces_removed}

下列介面不再是 `sealed`：
`McpSchema.JSONRPCMessage`、`McpSchema.Request`、`McpSchema.Result`、`McpSchema.Notification`、
`McpSchema.ResourceContents`、`McpSchema.CompleteReference` 以及 `McpSchema.Content`。

##### 影響 {#_impact_37}

針對這些型別、且先前依賴 sealed 階層結構來確保完整性的窮舉 `switch` 表達式，如果沒有 `default` 分支將無法通過編譯。

##### 遷移 {#_migration_41}

為針對這些型別的任何窮舉 `switch` 新增 `default` 分支：

```java
// 修改前（當 McpSchema.Content 為 sealed 時不需要 default）
String text = switch (content) {
    case McpSchema.TextContent tc   -> tc.text();
    case McpSchema.ImageContent ic  -> "[image]";
    case McpSchema.EmbeddedResource er -> "[resource]";
};

// 修改後
String text = switch (content) {
    case McpSchema.TextContent tc   -> tc.text();
    case McpSchema.ImageContent ic  -> "[image]";
    case McpSchema.EmbeddedResource er -> "[resource]";
    default -> throw new IllegalArgumentException("Unknown content type: " + content);
};
```

::: info
此變更不太可能影響大多數透過註解或 Spring AI 高階抽象與 MCP 互動的 Spring AI 使用者。
:::

#### `Usage` 上的整合快取使用量指標 {#_unified_cache_usage_metrics_on_usage}

`org.springframework.ai.chat.metadata.Usage` 介面獲得了兩個預設方法：`getCacheReadInputTokens()` 和 `getCacheWriteInputTokens()`。
當提供者未回報值時，兩者均傳回 `null`。

Anthropic、Bedrock Converse、OpenAI 和 Google GenAI 會填入這些方法：Anthropic 和 Bedrock 支援雙向填入，OpenAI 和 Google 僅支援快取讀取。

為了獲取這些數值而轉換為原生型別或讀取特定提供者元資料索引鍵的程式碼，可以切換至介面方法。
有關範例，請參閱[提示詞快取使用量指標](../chatclient/response-metadata.md#_prompt_cache_usage_metrics)。

### Anthropic 模組 {#_anthropic_module}

`spring-ai-anthropic` 現在建置於 `com.anthropic:anthropic-java` 之上，取代了自行編寫的 `RestClient` / `WebClient` 實作。

對大多數應用程式而言，這項變更是透明無感的。
Maven 構件 (artifact)、`spring.ai.anthropic.*` 設定，以及 `AnthropicChatModel` / `AnthropicChatOptions` / `ChatClient` API 均被保留，透過 `ChatClient` 或 `ChatModel.call(Prompt)` 執行的程式碼無需更新。

從 `org.springframework.ai.anthropic.api` 匯入、使用 `AnthropicApi` 引數建構 `AnthropicChatModel`，或依賴舊版 `maxTokens` 預設值的程式碼則需要特別注意。

#### 影響 {#_impact_38}

- `org.springframework.ai.anthropic.api.AnthropicApi` 及其所有巢狀 record 型別（`ChatCompletionRequest`、`ContentBlock`、`Tool`、`ToolChoice*`、串流事件 record）皆已移除。
  參照這些內容的程式碼將無法通過編譯。
- 公開的 `AnthropicChatModel(AnthropicApi, AnthropicChatOptions, …)` 建構函式已移除。
  請改用 `AnthropicChatModel.builder()`。
- `AnthropicChatOptions#maxTokens` 預設為 `4096` 而非 `500`。
  過去達到舊上限的回應現在會執行更久，並相應產生更高的 token 使用量。
- `AnthropicCacheOptions`、`AnthropicCacheStrategy`、`AnthropicCacheTtl`、`CacheBreakpointTracker` 與 `CacheEligibilityResolver` 已從 `api`（以及 `api.utils`）移至根套件 `org.springframework.ai.anthropic`。
- `AnthropicCacheType`、`StreamHelper` 以及 `metadata.AnthropicRateLimit` 已被移除；改為直接使用相對應的 SDK 型別（`CacheControlEphemeral`、`AsyncStreamResponse<RawMessageStreamEvent>`、`RateLimitException`）。
- `CitationDocument` 已重新命名為 `AnthropicCitationDocument`。
- `com.anthropic:anthropic-java` 會間接傳遞引入 `com.squareup.okhttp3:okhttp` 至類別路徑 (classpath)。

#### 遷移指南 {#_migration_42}

為已移動的快取和引文類別更新匯入：

| 變更前 | 變更後 |
| --- | --- |
| `org.springframework.ai.anthropic.api.AnthropicCacheOptions` | `org.springframework.ai.anthropic.AnthropicCacheOptions` |
| `org.springframework.ai.anthropic.api.AnthropicCacheStrategy` | `org.springframework.ai.anthropic.AnthropicCacheStrategy` |
| `org.springframework.ai.anthropic.api.AnthropicCacheTtl` | `org.springframework.ai.anthropic.AnthropicCacheTtl` |
| `org.springframework.ai.anthropic.api.utils.CacheBreakpointTracker` | `org.springframework.ai.anthropic.CacheBreakpointTracker` |
| `org.springframework.ai.anthropic.api.utils.CacheEligibilityResolver` | `org.springframework.ai.anthropic.CacheEligibilityResolver` |
| `org.springframework.ai.anthropic.api.CitationDocument` | `org.springframework.ai.anthropic.AnthropicCitationDocument` |

`AnthropicCacheStrategy`（`NONE`、`TOOLS_ONLY`、`SYSTEM_ONLY`、`SYSTEM_AND_TOOLS`、`CONVERSATION_HISTORY`）與 `AnthropicCacheTtl`（`FIVE_MINUTES`、`ONE_HOUR`）保留相同的列舉值。

將直接使用建構函式替換為 builder：

```java
// 變更前
AnthropicApi anthropicApi = new AnthropicApi(apiKey);
AnthropicChatModel chatModel = new AnthropicChatModel(anthropicApi, options);

// 變更後
AnthropicChatModel chatModel = AnthropicChatModel.builder()
    .apiKey(apiKey)
    .defaultOptions(options)
    .build();
```

如果您依賴 500 個 token 的預設值來限制成本，請明確設定它：

```java
AnthropicChatOptions.builder()
    .maxTokens(500)
    // ...
    .build();
```

[將 Anthropic 模組遷移至官方 Java SDK](./anthropic-sdk.md) 涵蓋了其餘內容：直接存取 SDK、串流行為、提示詞快取 (prompt caching)、引文 (citations) 以及已移除的型別。

#### 新增的聊天選項 {#_new_chat_options}

`spring-ai-anthropic` 同時新增了四個聊天選項。
各選項的完整參考文件位於 [Anthropic 聊天](../integrations/models/anthropic/chat.md)；重點摘要如下：

| 選項 | 新增內容 |
| --- | --- |
| 思考顯示 (Thinking display) | 在 `thinkingEnabled` / `thinkingAdaptive` builder 上提供 `Display.SUMMARIZED` 與 `Display.OMITTED`，讓 Claude 能使用思考預算 (thinking budget) 而不必顯示完整的推理過程。 |
| 服務層級 (Service tier) | 適用於 Anthropic 優先容量層級的 `AnthropicServiceTier.AUTO` / `STANDARD_ONLY`。屬性為 `spring.ai.anthropic.chat.service-tier`。 |
| 內建網路搜尋 (Built-in web search) | `AnthropicWebSearchTool` 讓 Claude 可以在請求處理期間搜尋網路。屬性位於 `spring.ai.anthropic.chat.web-search-tool.*` 下。 |
| 推論地理區域 (Inference geo) | 用於資料落地 (data-residency) 路由的 `inferenceGeo("us")` 或 `inferenceGeo("eu")`。屬性為 `spring.ai.anthropic.chat.inference-geo`。 |

::: info
若您是從 `1.1.x`（或 `1.0.x`）升級，請參閱 [將 Anthropic 模組遷移至官方 Java SDK](./anthropic-sdk.md) 以取得完整的 `RestClient` → SDK 轉移指南。
:::

### MCP 註解已遷移至 Spring AI {#_mcp_annotations_migrated_into_spring_ai}

外部程式庫 `org.springaicommunity:mcp-annotations` 已作為 `mcp-annotations` 模組的相依性被移除。
其類別現在成為 Spring AI 本身的一部分，並採用全新的套件結構。

#### 影響 {#_impact_39}

- 所有 MCP 註解與 provider 類別皆擁有新的完全限定名稱 (fully-qualified names)。
- Spring AI 不再間接提供 `org.springaicommunity:mcp-annotations` 構件。
- 任何從 `org.springaicommunity.mcp.*` 匯入的程式碼都將編譯失敗。

#### 套件重新命名 {#_package_rename}

| 舊套件 | 新套件 |
| --- | --- |
| `org.springaicommunity.mcp.annotation.*` | `org.springframework.ai.mcp.annotation.*` |
| `org.springaicommunity.mcp.method.*` | `org.springframework.ai.mcp.annotation.method.*` |
| `org.springaicommunity.mcp.provider.*` | `org.springframework.ai.mcp.annotation.provider.*` |

#### 遷移指南 {#_migration_43}

更新應用程式程式碼中的所有匯入：

```java
// 變更前
import org.springaicommunity.mcp.annotation.McpTool;
import org.springaicommunity.mcp.annotation.McpPrompt;
import org.springaicommunity.mcp.annotation.McpResource;
import org.springaicommunity.mcp.annotation.McpSampling;
import org.springaicommunity.mcp.provider.tool.SyncMcpToolProvider;
import org.springaicommunity.mcp.provider.prompt.AsyncMcpPromptProvider;

// 變更後
import org.springframework.ai.mcp.annotation.McpTool;
import org.springframework.ai.mcp.annotation.McpPrompt;
import org.springframework.ai.mcp.annotation.McpResource;
import org.springframework.ai.mcp.annotation.McpSampling;
import org.springframework.ai.mcp.annotation.provider.tool.SyncMcpToolProvider;
import org.springframework.ai.mcp.annotation.provider.prompt.AsyncMcpPromptProvider;
```

若您曾將 `org.springaicommunity:mcp-annotations` 宣告為 Maven 或 Gradle 的直接相依性，請將其移除 — 這些類別現已由 Spring AI 的 `spring-ai-mcp-annotations` 模組提供。

#### 使用 OpenRewrite 進行自動化遷移 {#_automated_migration_with_openrewrite}

您可以使用提供的 OpenRewrite recipe 自動完成所有匯入和相依性變更。

從命令列套用 [`migrate-to-2-0-0-M3.yaml`](https://github.com/spring-projects/spring-ai/blob/main/src/rewrite/migrate-to-2-0-0-M3.yaml) recipe：

```shell
mvn org.openrewrite.maven:rewrite-maven-plugin:6.32.0:run \
  -Drewrite.configLocation=https://raw.githubusercontent.com/spring-projects/spring-ai/refs/heads/main/src/rewrite/migrate-to-2-0-0-M3.yaml \
  -Drewrite.activeRecipes=org.springframework.ai.migration.M3MigrateMcpAnnotations \
  -Dmaven.compiler.failOnError=false
```

該 recipe 會自動執行兩項變更：

1. ***移除*** `org.springaicommunity:mcp-annotations` Maven 相依性。
2. ***重寫*** 所有 `.java` 檔案中的 `import` 陳述式，以指向新的 `org.springframework.ai.mcp.annotation.*` 套件。

若要一次執行所有 M3 遷移，請改為啟用統籌 recipe (umbrella recipe) `org.springframework.ai.migration.MigrateToSpringAI200M3`。

### MCP Spring Transport 模組移至 Spring AI {#_mcp_spring_transport_modules_moved_to_spring_ai}

MCP Java SDK 不再隨附 `mcp-spring-webflux` 與 `mcp-spring-webmvc` transport 模組。
從 Spring AI 2.0 開始，它們成為 Spring AI 專案本身的一部分。

#### 影響 {#_impact_40}

- 兩個構件的 Maven group ID 皆已變更。
- 所有 Spring 專用 transport 類別的 Java 套件名稱皆已變更。
- MCP Java SDK 的版本需求已從 `0.18.x` 提升至 `1.0.x`。

#### Maven 相依性 Group ID 變更 {#_maven_dependency_group_id_change}

**變更前**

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

**變更後**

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
當使用 `spring-ai-bom` 或 Spring AI MCP starter（`spring-ai-starter-mcp-server-webflux`、`spring-ai-starter-mcp-server-webmvc`、`spring-ai-starter-mcp-client-webflux`）時，***不需要指定明確版本*** — BOM 會自動管理。
:::

#### Java 套件重定向 {#_java_package_relocation}

所有 Spring 專用 transport 類別皆已移至 `org.springframework.ai` 套件。

**伺服器端 transport (Server transports)**

| 類別 | 舊套件 | 新套件 |
| --- | --- | --- |
| `WebFluxSseServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webflux.transport` |
| `WebFluxStreamableServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webflux.transport` |
| `WebFluxStatelessServerTransport` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webflux.transport` |
| `WebMvcSseServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webmvc.transport` |
| `WebMvcStreamableServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webmvc.transport` |
| `WebMvcStatelessServerTransport` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webmvc.transport` |

**用戶端 transport (Client transports)**

| 類別 | 舊套件 | 新套件 |
| --- | --- | --- |
| `WebFluxSseClientTransport` | `io.modelcontextprotocol.client.transport` | `org.springframework.ai.mcp.client.webflux.transport` |
| `WebClientStreamableHttpTransport` | `io.modelcontextprotocol.client.transport` | `org.springframework.ai.mcp.client.webflux.transport` |

#### 遷移指南 {#_migration_44}

更新您的 Java 匯入：

```java
// 變更前
import io.modelcontextprotocol.server.transport.WebFluxSseServerTransportProvider;
import io.modelcontextprotocol.server.transport.WebMvcSseServerTransportProvider;
import io.modelcontextprotocol.client.transport.WebFluxSseClientTransport;
import io.modelcontextprotocol.client.transport.WebClientStreamableHttpTransport;

// 變更後
import org.springframework.ai.mcp.server.webflux.transport.WebFluxSseServerTransportProvider;
import org.springframework.ai.mcp.server.webmvc.transport.WebMvcSseServerTransportProvider;
import org.springframework.ai.mcp.client.webflux.transport.WebFluxSseClientTransport;
import org.springframework.ai.mcp.client.webflux.transport.WebClientStreamableHttpTransport;
```

::: info
若您完全透過 Spring AI starter 依賴 Spring Boot 自動設定，則***不需要變更任何 Java 程式碼***。
僅需依照上述說明更新您的 `pom.xml`/`build.gradle` 相依性座標即可。
:::

完整的 MCP transport 遷移參考文件請參閱 [升級至 Spring AI 2.0](./mcp-2-0.md)。

#### 使用 OpenRewrite 進行自動化遷移 {#_automated_migration_with_openrewrite_2}

您可以使用提供的 OpenRewrite recipe 自動完成所有 Maven 相依性與 Java 匯入變更：

```shell
mvn org.openrewrite.maven:rewrite-maven-plugin:6.32.0:run \
  -Drewrite.configLocation=https://raw.githubusercontent.com/spring-projects/spring-ai/refs/heads/main/src/rewrite/migrate-to-2-0-0-M3.yaml \
  -Drewrite.activeRecipes=org.springframework.ai.migration.M3MigrateMcpSpringTransports \
  -Dmaven.compiler.failOnError=false
```

::: warning
如果您的專案宣告了 `io.modelcontextprotocol.sdk:mcp-spring-webflux` 或 `mcp-spring-webmvc` 且**未**明確指定 `<version>`（由 BOM 管理版本），Maven 將拒絕解析 `pom.xml`，且 recipe 將無法執行。
請先手動修補這些檔案，然後再執行 OpenRewrite：
:::

```shell
# 步驟 1 – 直接修補 groupId，讓 Maven 能夠載入模組
find . -name "pom.xml" -print0 \
  | xargs -0 perl -i -0pe \
    's{<groupId>io\.modelcontextprotocol\.sdk</groupId>(\s+)<artifactId>mcp-spring-webflux</artifactId>}{<groupId>org.springframework.ai</groupId>$1<artifactId>mcp-spring-webflux</artifactId>}g;
     s{<groupId>io\.modelcontextprotocol\.sdk</groupId>(\s+)<artifactId>mcp-spring-webmvc</artifactId>}{<groupId>org.springframework.ai</groupId>$1<artifactId>mcp-spring-webmvc</artifactId>}g'

# 步驟 2 – 執行 OpenRewrite 遷移 Java 匯入及剩餘的 POM 變更
mvn org.openrewrite.maven:rewrite-maven-plugin:6.32.0:run \
  -Drewrite.configLocation=https://raw.githubusercontent.com/spring-projects/spring-ai/refs/heads/main/src/rewrite/migrate-to-2-0-0-M3.yaml \
  -Drewrite.activeRecipes=org.springframework.ai.migration.M3MigrateMcpSpringTransports \
  -Dmaven.compiler.failOnError=false
```

若要一次執行所有 M3 遷移，請改為啟用統籌 recipe `org.springframework.ai.migration.MigrateToSpringAI200M3`。

### MCP Client Customizer API 整合 {#_mcp_client_customizer_api_consolidated}

`McpAsyncClientCustomizer` 與 `McpSyncClientCustomizer` 已被移除，並由單一泛型介面 `McpClientCustomizer<B>` 取代。

#### 影響 {#_impact_41}

- `McpAsyncClientCustomizer` 不復存在 — 任何實作它的 Bean 都會發生編譯錯誤。
- `McpSyncClientCustomizer` 不復存在 — 任何實作它的 Bean 都會發生編譯錯誤。
- `McpSyncClientConfigurer` 與 `McpAsyncClientConfigurer` 的建構函式現在接受 `List<McpClientCustomizer<…>>`，取代舊有的特定型別清單。
- 在以 HttpClient 為基礎的 transport 自動設定（`SseHttpClientTransportAutoConfiguration`、`StreamableHttpHttpClientTransportAutoConfiguration`）中，SDK 層級的 `McpSyncHttpClientRequestCustomizer` 與 `McpAsyncHttpClientRequestCustomizer` Bean ***不再套用***。
  Transport 層級的自訂現在分別改由 `McpClientCustomizer<HttpClientSseClientTransport.Builder>` 與 `McpClientCustomizer<HttpClientStreamableHttpTransport.Builder>` 處理。

#### 遷移指南 {#_migration_45}

將自訂的 Customizer Bean 替換為新的泛型介面，並以所需的 spec 或 builder 型別作為參數：

```java
// 變更前
@Bean
public McpSyncClientCustomizer mySyncCustomizer() {
    return (name, spec) -> spec.requestTimeout(Duration.ofSeconds(30));
}

@Bean
public McpAsyncClientCustomizer myAsyncCustomizer() {
    return (name, spec) -> spec.requestTimeout(Duration.ofSeconds(30));
}

// 變更後
@Bean
public McpClientCustomizer<McpClient.SyncSpec> mySyncCustomizer() {
    return (name, spec) -> spec.requestTimeout(Duration.ofSeconds(30));
}

@Bean
public McpClientCustomizer<McpClient.AsyncSpec> myAsyncCustomizer() {
    return (name, spec) -> spec.requestTimeout(Duration.ofSeconds(30));
}
```

針對 HttpClient transport 自訂（先前透過 `McpSyncHttpClientRequestCustomizer` / `McpAsyncHttpClientRequestCustomizer` 進行）：

```java
// 變更前
@Bean
public McpSyncHttpClientRequestCustomizer myRequestCustomizer() {
    return requestBuilder -> requestBuilder.header("Authorization", "Bearer token");
}

// 變更後
@Bean
public McpClientCustomizer<HttpClientSseClientTransport.Builder> mySseTransportCustomizer() {
    return (name, builder) -> builder.httpRequestCustomizer(
        req -> req.header("Authorization", "Bearer token")
    );
}
```

#### 使用 OpenRewrite 進行自動化遷移 {#_automated_migration_with_openrewrite_3}

您可以使用提供的 OpenRewrite recipe 自動完成匯入與型別變更：

```shell
mvn org.openrewrite.maven:rewrite-maven-plugin:6.32.0:run \
  -Drewrite.configLocation=https://raw.githubusercontent.com/spring-projects/spring-ai/refs/heads/main/src/rewrite/migrate-to-2-0-0-M3.yaml \
  -Drewrite.activeRecipes=org.springframework.ai.migration.M3MigrateMcpClientCustomizer \
  -Dmaven.compiler.failOnError=false
```

該 recipe 會自動執行下列變更：

1. ***替換*** `McpAsyncClientCustomizer` 與 `McpSyncClientCustomizer` 的匯入為 `McpClientCustomizer`，並加入必要的 `import io.modelcontextprotocol.client.McpClient;`。
2. 將 `implements McpAsyncClientCustomizer` ***重寫***為 `implements McpClientCustomizer<McpClient.AsyncSpec>`。
3. 將 `implements McpSyncClientCustomizer` ***重寫***為 `implements McpClientCustomizer<McpClient.SyncSpec>`。
4. ***重寫***所有其餘用法（傳回型別、變數宣告、參數型別）。

::: info
`McpSyncHttpClientRequestCustomizer` 與 `McpAsyncHttpClientRequestCustomizer` Bean 不再由 transport 自動設定套用。
將它們遷移至 `McpClientCustomizer<TransportBuilder>` 需要手動處理 — 目標 builder 型別取決於您正在設定哪一種 transport（SSE 或 Streamable HTTP）。
:::

若要一次執行所有 M3 遷移，請改為啟用統籌 recipe `org.springframework.ai.migration.MigrateToSpringAI200M3`。

### MCP WebMvc Transport 標頭已正規化為小寫 {#_mcp_webmvc_transport_headers_normalized_to_lowercase}

在 `WebMvcSseServerTransportProvider`、`WebMvcStatelessServerTransport` 與 `WebMvcStreamableServerTransportProvider` 中，傳遞給 `securityValidator.validateHeaders(headers)` 的 `Map<String, List<String>>` 已將所有標頭名稱正規化為***小寫***。

先前，標頭名稱是以原始 HTTP 大小寫傳遞（例如 `"Authorization"`、`"Content-Type"`）。
現在一律為小寫（例如 `"authorization"`、`"content-type"`）。

#### 影響 {#_impact_42}

使用大小寫混合名稱查詢標頭的自訂 `ServerTransportSecurityValidator` 實作將會找不到標頭，且不會拋出錯誤提示。

#### 遷移指南 {#_migration_46}

更新 `ServerTransportSecurityValidator` 中的所有標頭名稱查詢，改用全小寫鍵值：

```java
// 變更前
public void validateHeaders(Map<String, List<String>> headers) {
    List<String> authHeader = headers.get("Authorization");
    // ...
}

// 變更後
public void validateHeaders(Map<String, List<String>> headers) {
    List<String> authHeader = headers.get("authorization");
    // ...
}
```

### 對話歷程記錄已從 ToolContext 中移除 {#_conversation_history_removed_from_toolcontext}

對話歷程記錄不再自動加入至 `ToolContext`。
`TOOL_CALL_HISTORY` 常數與 `getToolCallHistory()` 方法已從 `ToolContext` 類別中移除。

#### 影響 {#_impact_43}

- `ToolContext.TOOL_CALL_HISTORY` 常數不復存在
- `ToolContext.getToolCallHistory()` 方法不復存在
- 對話歷程記錄不再自動填入 `ToolContext` 中

#### 為何進行此變更？ {#_why_this_change}

1. ***記憶體效率***：避免長對話中記憶體無限制增長
2. ***關注點分離***：工具應專注於處理其參數，而非管理對話狀態
3. ***架構一致性***：對話上下文屬於 Advisor 層級，而非工具執行階段

#### 遷移指南 {#_migration_47}

若您的應用程式需要管理對話歷程記錄，請使用 `ToolCallingAdvisor`：

**使用 ToolCallingAdvisor 管理對話歷程記錄**

```java
ChatClient chatClient = ChatClient.builder()
    .defaultAdvisors(
        ToolCallingAdvisor.builder()
            .conversationHistoryEnabled(true)  // 完整歷程記錄（預設）
            .build()
    )
    .build();
```

***ToolCallingAdvisor 的運作方式：***

`ToolCallingAdvisor` 在 Advisor 層級管理對話歷程記錄：

- ***conversationHistoryEnabled=true***（預設）：在工具呼叫反覆運算之間維護並向 LLM 發送完整的對話歷程記錄，讓 LLM 能夠結合完整上下文彙整結果
- ***conversationHistoryEnabled=false***：僅向 LLM 發送最新的工具回應（當 ChatMemory Advisor 獨立管理歷程記錄時非常有用）

***關鍵重點：*** 對話歷程記錄是由 **LLM** 用來理解上下文並構建回應，而非由**工具**本身使用。
工具僅會接收其輸入參數以及您明確提供的任何自訂上下文。

***工具中的自訂上下文：***

`ToolContext` 仍可用於向工具傳遞自訂、應用程式專屬的資料：

**向工具傳遞自訂上下文**

```java
ChatResponse response = chatClient.prompt()
    .user("What's the weather in SF?")
    .toolContext(Map.of("userId", "user123", "apiKey", "secret"))
    .call()
    .chatResponse();
```

***流程範例：***

1. 使用者詢問：「舊金山 (SF) 與洛杉磯 (LA) 的天氣如何？」
2. LLM 請求工具呼叫：`getWeather(SF)` 與 `getWeather(LA)`
3. 工具僅依據其參數執行（無對話歷程記錄）
4. ToolCallingAdvisor 收集工具結果與對話歷程記錄
5. LLM 從 Advisor 接收對話上下文並彙整輸出：「舊金山的天氣為 72°F，洛杉磯為 85°F」

LLM 是透過 Advisor 鏈看到完整的對話，而非透過 `ToolContext`。

#### 模型內部方法的存取層級已變更為 private {#_the_access_level_of_model_internal_methods_changed_to_private}

- 模型類別中所有的 `internalCall` 與 `internalStream` 方法皆已變更為 `private`。

##### 影響 {#_impact_44}

- 直接呼叫 `xxxModel.internalCall` 或 `xxxModel.internalStream` 方法將導致編譯失敗。

##### 遷移指南 {#_migration_48}

- 將所有對 `xxxModel.internalCall` 的呼叫替換為 `xxxModel.call`。
- 將所有對 `xxxModel.internalStream` 的呼叫替換為 `xxxModel.stream`。

  ```java
  // 變更前
  ChatResponse response = model.internalCall(prompt, previousChatResponse);
  Flux<ChatResponse> responseFlux = model.internalStream(prompt, previousChatResponse);

  // 變更後
  ChatResponse response = model.call(prompt);
  Flux<ChatResponse> responseFlux = model.stream(prompt);
  ```

### OpenSearch 相依性已升級 {#_opensearch_dependencies_upgraded}

OpenSearch 向量存放區 (vector store) 相依性已升級至較新版本：

- ***OpenSearch Java Client***：`2.23.0` → `3.6.0`
- ***OpenSearch Testcontainers***：`2.0.1` → `4.1.0`

#### 背景 {#_background}

此升級是為了與 Spring Boot 4.1.x 相容所必需的，該版本使用版本 5.6 的 HttpClient5 (`org.apache.httpcomponents.client5:httpclient5`)。
此版本的 HttpClient 包含一個破壞性的 gzip 內容格式化程式變更，因而需要升級 OpenSearch Java Client。
詳細資訊請參閱 [OpenSearch Java PR #1851](https://github.com/opensearch-project/opensearch-java/pull/1851)。

#### 影響 {#_impact_45}

OpenSearch Java Client 3.x 引入了重大 API 變更，會影響直接與原生 OpenSearch 用戶端互動的自訂程式碼。

#### 遷移指南 {#_migration_49}

若您是透過 Spring AI 的 `VectorStore` 介面使用 OpenSearch 向量存放區，則無需進行任何操作。
升級過程是透明無感的。

***Testcontainers 類別重新命名***：`OpensearchContainer` → `OpenSearchContainer`（修正為正確的駝峰式大小寫）

Spring AI 的內部實作已進行更新，以自動處理這些變更。

### AbstractFilterExpressionConverter：doSingleValue 現為 abstract {#_abstractfilterexpressionconverter_dosinglevalue_is_now_abstract}

在 `AbstractFilterExpressionConverter`（由向量存放區篩選運算式轉換器所使用）中，`doSingleValue(Object value, StringBuilder context)` 方法已由具體方法變更為抽象方法。
繼承 `AbstractFilterExpressionConverter` 的自訂向量存放區實作現在必須明確實作此方法。

#### 影響 {#_impact_46}

- 任何繼承 `AbstractFilterExpressionConverter` 且未覆寫 `doSingleValue()` 的自訂 `FilterExpressionConverter` 都將編譯失敗。
- 實作必須將單一篩選值（String、Number、Boolean、Date 等）轉換為目標格式，並附加至傳入的 `StringBuilder` 上下文中。

#### 遷移指南 {#_migration_50}

在您的自訂轉換器中實作 `doSingleValue(Object value, StringBuilder context)`。
您可以使用所提供的靜態輔助方法：

- ***以 JSON 為基礎的篩選器***（例如 PostgreSQL JSONPath、Neo4j Cypher、Weaviate）：使用 `emitJsonValue(Object value, StringBuilder context)` 序列化值，並加上適當的引號與跳脫字元。
- ***以 Lucene 為基礎的篩選器***（例如 Elasticsearch、OpenSearch、GemFire）：對字串值使用 `emitLuceneString(String value, StringBuilder context)`，並根據您的存放區查詢語法處理其他型別（數字、布林值、日期）。
- ***其他格式***：實作您自己的邏輯並將結果附加至 `context`。

::: info
架構在叫用 `doSingleValue` 之前會先將值正規化（例如將 ISO 日期字串轉換為 `Date`），因此您的實作會接收到已完成正規化的值。
如果您在標準流程之外建構運算式時需要相同的正規化，可以使用靜態輔助方法 `normalizeDateString(Object)`。
:::

### MongoDB 對話記憶訊息排序問題已修正 {#_mongodb_chat_memory_message_ordering_fixed}

`MongoChatMemoryRepository` 現已修正為按照傳送順序（由舊至新）返回訊息，與所有其他對話記憶儲存機制實作保持一致。
先前它錯誤地以反向順序（由新至舊）返回訊息，這破壞了 LLM 的對話流程。

#### 影響 {#_impact_47}

如果您的應用程式先前使用 `MongoChatMemoryRepository` 並採用了因應措施來解決錯誤的排序（例如在擷取訊息後將其反轉），您將需要移除該因應措施。

##### 遷移指南 {#_migration_51}

移除任何在從 MongoDB 對話記憶擷取訊息後反轉訊息順序的程式碼：

```java
// 變更前（包含針對錯誤的因應措施）：
List<Message> messages = chatMemoryRepository.findByConversationId(conversationId);
Collections.reverse(messages); // 移除此因應措施

// 變更後（正確排序）：
List<Message> messages = chatMemoryRepository.findByConversationId(conversationId);
// 訊息現在已按時間順序正確排序
```

所有對話記憶儲存庫現在皆一致地依發送順序（由舊至新）返回訊息，這正是 LLM 對話歷程記錄所預期的格式。

### 開發階段服務 (Development-time Services) {#_development_time_services}

- MongoDB Atlas 的 Docker Compose 和 Testcontainers 支援現在已由 Spring Boot MongoDB 模組原生提供。
  此遷移應該是透明無感的，不需要修改任何程式碼。
  關於相依性，您不再需要匯入 `org.springframework.ai:spring-ai-spring-boot-testcontainers`。
  只需依賴 `org.springframework.boot:spring-boot-testcontainers` 即可。

### 預設 Temperature 設定已移除 {#_default_temperature_configuration_removed}

Spring AI 不再為聊天模型自動設定屬性提供預設的 temperature 值。
先前，Spring AI 為大多數聊天模型設定了預設 temperature `0.7`。
現已移除此預設值，以允許使用各 AI 提供者的原生預設 temperature。

#### 影響 {#_impact_48}

如果您的應用程式未明確設定 temperature 值，且依賴 Spring AI 預設的 `0.7`，升級後您可能會注意到行為有所不同。
實際的預設值現在將由各 AI 提供者的 API 決定，可能各有不同：

- 部分提供者預設為 `1.0`
- 部分提供者預設為 `0.7`
- 部分提供者則有特定模型的預設值

#### 遷移指南 {#_migration_52}

如果您希望維持先前的行為，請在設定中明確指定 temperature：

```properties
# OpenAI 範例
spring.ai.openai.chat.temperature=0.7

# 僅適用於 Spring AI 2.1.0 之前的 Anthropic；升級至 2.1.0 時請移除此屬性。
spring.ai.anthropic.chat.temperature=0.7

# Azure OpenAI 範例
spring.ai.azure.openai.chat.temperature=0.7
```

或者在建構請求時透過程式碼設定：

```java
ChatResponse response = chatModel.call(
    new Prompt("Your prompt here",
        OpenAiChatOptions.builder()
            .temperature(0.7)
            .build()));
```