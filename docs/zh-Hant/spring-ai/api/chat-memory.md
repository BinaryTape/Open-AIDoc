# Chat Memory

::: warning
`ChatMemory` API、其存儲庫、`MessageChatMemoryAdvisor` 以及它們的自動配置自 2.1.0 起已棄用，並將在 3.0.0 中移除。
請改用 [Session Memory](./session.md)；[遷移至 Session Memory](#chat-memory-migration) 列出了兩者之間的對應關係。
針對 Cassandra、Neo4j、MongoDB 和 Redis 的工作階段儲存區，以及針對 HSQLDB、Oracle 和 SQLite 的工作階段方言，計劃在 3.0.0 移除已棄用模組之前推出。
`VectorStoreChatMemoryAdvisor` 未被棄用。
:::

大型語言模型 (LLM) 是無狀態的，這意味著它們不會保留先前互動的資訊。當你希望跨多次互動維持上下文或狀態時，這可能會成為一項限制。為了解決這個問題，Spring AI 提供了對話記憶功能，允許你跨多次與 LLM 的互動來儲存與檢索資訊。

`ChatMemory` 抽象允許你實作各種類型的記憶以支援不同的使用案例。訊息的底層儲存由 `ChatMemoryRepository` 處理，其唯一職責就是儲存和檢索訊息。由 `ChatMemory` 的實作來決定保留哪些訊息以及何時移除它們。策略範例可能包括保留最後 N 條訊息、保留特定時間範圍內的訊息，或保留訊息直到達到特定權杖限制。

在選擇記憶類型之前，必須先了解對話記憶 (chat memory) 與對話歷程記錄 (chat history) 之間的差異。

- **對話記憶 (Chat Memory)**：大型語言模型在整個對話過程中保留並用於維持上下文感知的資訊。
- **對話歷程記錄 (Chat History)**：完整的對話歷程記錄，包含使用者與模型之間交換的所有訊息。

`ChatMemory` 抽象旨在管理*對話記憶*。它允許你儲存和檢索與當前對話上下文相關的訊息。然而，它並不是儲存*對話歷程記錄*的最佳選擇。如果你需要維護所有交換訊息的完整記錄，應考慮使用不同的方法，例如仰賴 Spring Data 來有效率地儲存和檢索完整的對話歷程記錄。

## 快速入門 {#_quick_start}

Spring AI 會自動配置一個你可以直接在應用程式中使用的 `ChatMemory` Bean。預設情況下，它使用記憶體內存儲庫來儲存訊息 (`InMemoryChatMemoryRepository`)，並使用 `MessageWindowChatMemory` 實作來管理對話歷程記錄。如果已經配置了不同的存儲庫（例如 Cassandra、JDBC 或 Neo4j），Spring AI 將改用該存儲庫。

```java
@Autowired
ChatMemory chatMemory;
```

以下章節將進一步介紹 Spring AI 中可用的不同記憶類型與存儲庫。

## 使用對話 ID {#_working_with_conversation_ids}

每個對話記憶操作都以對話 ID 作為索引鍵。
`ChatMemory` 和 `ChatMemoryRepository` 抽象使用此識別碼來決定要讀取、附加或刪除哪個對話，且該識別碼必須一律明確提供。

對話 ID 是界定對話範圍的唯一依據。
系統會完全根據提供的對話 ID 來儲存和檢索訊息，因此選擇如何指派這些 ID 決定了互動是會被分組在一起還是彼此分開。

在多使用者應用程式中，請確保對話 ID 對每個使用者都是唯一的（若單一使用者可擁有多個對話，則每個對話也應唯一），以使每位使用者的訊息保持在各自的對話中。
常見的做法是在伺服器端根據當前使用者或工作階段衍生出 ID，而不是使用固定或共享的值：

```java
// 根據當前使用者／工作階段建立對話 ID，使每位使用者的訊息保持在各自的對話中。
String conversationId = currentUser.getId() + ":" + httpSession.getId();

chatClient.prompt()
    .user(userInput)
    .advisors(a -> a.param(ChatMemory.CONVERSATION_ID, conversationId))
    .call()
    .content();
```

隨著應用程式的成長，以下幾項實務有助於保持對話井然有序：

- 為每個使用者指派相異的對話 ID；當單一使用者可進行多個對話時，為每個對話指派相異的 ID。
- 在伺服器端從使用者或工作階段衍生對話 ID，而不是跨使用者重複使用固定值。
- 列出或刪除對話時，僅對屬於當前使用者的對話 ID 進行操作，而非針對所有對話 ID。

## 記憶類型 {#_memory_types}

`ChatMemory` 抽象允許你實作各種類型的記憶以符合不同的使用案例。記憶類型的選擇會顯著影響應用程式的效能與行為。本節將介紹 Spring AI 提供的內建記憶類型及其特性。

### Message Window Chat Memory {#_message_window_chat_memory}

`MessageWindowChatMemory` 會維持一個滑動訊息視窗，最多達到指定的最大大小。當訊息數量超過上限時，系統會逐出較舊的訊息，同時一律保留 `SystemMessage` 執行個體。預設視窗大小為 20 條訊息。

```java
MessageWindowChatMemory memory = MessageWindowChatMemory.builder()
    .maxMessages(10)
    .build();
```

這是 Spring AI 用於自動配置 `ChatMemory` Bean 的預設訊息類型。

#### 輪次邊界逐出 {#_turn_boundary_eviction}

當需要逐出訊息時，`MessageWindowChatMemory` 一律會移除完整的輪次，而不會在輪次中途中斷。一個*輪次 (turn)* 始於 `UserMessage`，並包含隨後所有的助手回覆、工具呼叫和工具回應，直到下一個 `UserMessage` 為止。如果原始的逐出點落在非使用者訊息上（例如工具呼叫互動過程中的助手回覆），則截斷點會向前推進至下一個 `UserMessage`，以使保留的視窗一律始於一個完整的輪次。

這意味著 `maxMessages` 是所儲存訊息數量的*上限* — 當需要對齊以尋找下一個輪次邊界時，實際數量可能會略低。

::: info
如果 `maxMessages` 小於單個完整輪次（例如超過視窗大小的多步驟工具呼叫互動），則可能會逐出所有非系統訊息，直到新增新的 `UserMessage`。請將 `maxMessages` 設定得足夠大，以容納適用於你使用案例的至少一個典型輪次。
:::

## 記憶體儲存區 {#_memory_storage}

Spring AI 提供 `ChatMemoryRepository` 抽象來儲存對話記憶。本節介紹 Spring AI 提供的內建存儲庫以及如何使用它們，但如有需要，你也可以實作自己的存儲庫。

### 記憶體內存儲庫 {#_in_memory_repository}

`InMemoryChatMemoryRepository` 使用 `ConcurrentHashMap` 將訊息儲存在記憶體中。

預設情況下，如果尚未配置其他存儲庫，Spring AI 會自動配置一個類型為 `InMemoryChatMemoryRepository` 的 `ChatMemoryRepository` Bean，你可以直接在應用程式中使用它。

```java
@Autowired
ChatMemoryRepository chatMemoryRepository;
```

如果你希望手動建立 `InMemoryChatMemoryRepository`，可以按照以下方式進行：

```java
ChatMemoryRepository repository = new InMemoryChatMemoryRepository();
```

### JdbcChatMemoryRepository {#_jdbcchatmemoryrepository}

`JdbcChatMemoryRepository` 是一個內建實作，使用 JDBC 將訊息儲存在關聯式資料庫中。它開箱即用地支援多種資料庫，適合需要持久化儲存對話記憶的應用程式。

訊息按遞增順序（由舊到新）檢索，這是 LLM 對話歷程記錄所預期的格式。排序由 `sequence_id` 欄位維持，該欄位記錄每條訊息在其對話中的位置。每條訊息還會儲存一個建立 `timestamp`，以 `java.time.Instant` 形式公開在訊息元資料的 `JdbcChatMemoryRepository.CONVERSATION_TS` 索引鍵下，以便應用程式顯示訊息的建立時間。

::: warning
**`JdbcChatMemoryRepository` 不支援工具呼叫訊息。**
包含工具呼叫的 `AssistantMessage` 執行個體和 `ToolResponseMessage` 執行個體在儲存時會被無提示地過濾掉，並且不會出現在檢索到的對話歷程記錄中。
如果你的應用程式使用工具呼叫，請改用 [Session Memory](./session.md) 搭配 [JDBC 工作階段存儲庫](./session/jdbc.md)，後者會持久化所有訊息類型。
:::

首先，將以下相依性新增至你的專案中：

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-chat-memory-repository-jdbc</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-chat-memory-repository-jdbc'
}
```

:::

Spring AI 為 `JdbcChatMemoryRepository` 提供了自動配置，你可以直接在應用程式中使用。

```java
@Autowired
JdbcChatMemoryRepository chatMemoryRepository;

ChatMemory chatMemory = MessageWindowChatMemory.builder()
    .chatMemoryRepository(chatMemoryRepository)
    .maxMessages(10)
    .build();
```

如果你希望手動建立 `JdbcChatMemoryRepository`，可以透過提供 `JdbcTemplate` 執行個體和 `JdbcChatMemoryRepositoryDialect` 來進行：

```java
ChatMemoryRepository chatMemoryRepository = JdbcChatMemoryRepository.builder()
    .jdbcTemplate(jdbcTemplate)
    .dialect(new PostgresChatMemoryRepositoryDialect())
    .build();

ChatMemory chatMemory = MessageWindowChatMemory.builder()
    .chatMemoryRepository(chatMemoryRepository)
    .maxMessages(10)
    .build();
```

#### 讀取訊息時間戳記 {#_reading_message_timestamps}

每條儲存的訊息都會記錄其建立時間。時間戳記可透過 `JdbcChatMemoryRepository.CONVERSATION_TS` 索引鍵在訊息元資料中以 `java.time.Instant` 形式取得，這對於在 UI 中顯示訊息時間非常有用：

```java
List<Message> messages = chatMemory.get(conversationId);
for (Message message : messages) {
    Instant createdAt = (Instant) message.getMetadata().get(JdbcChatMemoryRepository.CONVERSATION_TS);
}
```

當對話再次儲存時，時間戳記會被保留，因此訊息在其整個對話生命週期中都會保留其原始建立時間。

#### 支援的資料庫與方言抽象 {#_supported_databases_and_dialect_abstraction}

Spring AI 透過方言抽象支援多種關聯式資料庫。開箱即用支援以下資料庫：

- PostgreSQL
- MySQL / MariaDB
- SQL Server
- HSQLDB
- Oracle Database

使用 `JdbcChatMemoryRepositoryDialect.from(DataSource)` 時，可以從 JDBC URL 自動偵測正確的方言。你可以透過實作 `JdbcChatMemoryRepositoryDialect` 介面來擴充對其他資料庫的支援。

#### 配置屬性 {#_configuration_properties}

<table>
<tbody>
<tr>
<td>

屬性

</td>
<td>

說明

</td>
<td>

預設值

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.jdbc.initialize-schema`

</td>
<td>

控制何時初始化架構。值：`embedded`（預設）、`always`、`never`。

</td>
<td>

`embedded`

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.jdbc.schema`

</td>
<td>

用於初始化的架構指令碼位置。支援 `classpath:` URL 與平台占位符號。

</td>
<td>

`classpath:org/springframework/ai/chat/memory/repository/jdbc/schema-@@platform@@.sql`

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.jdbc.platform`

</td>
<td>

如果使用 @@platform@@ 占位符號，在初始化指令碼中使用的平台名稱。

</td>
<td>

*自動偵測*

</td>
</tr>
</tbody>
</table>

#### 架構初始化 {#_schema_initialization}

自動配置將在啟動時使用針對你資料庫的廠商專用 SQL 指令碼自動建立 `SPRING_AI_CHAT_MEMORY` 資料表。預設情況下，架構初始化僅針對嵌入式資料庫（H2、HSQL、Derby 等）執行。

::: info
自 2.0.0 起，除了現有的 `timestamp` 欄位（現透過訊息元資料公開）外，該架構還新增了決定訊息排序的 `sequence_id` 欄位。升級現有應用程式需要新增此新欄位；有關移轉步驟，請參閱[升級說明](../upgrade-notes.md)。
:::

你可以使用 `spring.ai.chat.memory.repository.jdbc.initialize-schema` 屬性控制架構初始化：

```properties
spring.ai.chat.memory.repository.jdbc.initialize-schema=embedded # 僅適用於嵌入式資料庫（預設）
spring.ai.chat.memory.repository.jdbc.initialize-schema=always   # 一律初始化
spring.ai.chat.memory.repository.jdbc.initialize-schema=never    # 永不初始化（與 Flyway/Liquibase 搭配使用時很有用）
```

若要覆寫架構指令碼位置，請使用：

```properties
spring.ai.chat.memory.repository.jdbc.schema=classpath:/custom/path/schema-mysql.sql
```

#### 擴充方言 {#_extending_dialects}

若要新增對新資料庫的支援，請實作 `JdbcChatMemoryRepositoryDialect` 介面並提供用於選取、插入和刪除訊息的 SQL。然後你可以將自訂方言傳遞給存儲庫建構器。

```java
ChatMemoryRepository chatMemoryRepository = JdbcChatMemoryRepository.builder()
    .jdbcTemplate(jdbcTemplate)
    .dialect(new MyCustomDbDialect())
    .build();
```

### CassandraChatMemoryRepository {#_cassandrachatmemoryrepository}

`CassandraChatMemoryRepository` 使用 Apache Cassandra 來儲存訊息。它適用於需要持久化儲存對話記憶的應用程式，特別是在考量可用性、持久性、擴充性以及利用存活時間 (TTL) 功能時。

`CassandraChatMemoryRepository` 具有時間序列架構，會記錄所有過往的對話視窗，這對治理和稽核非常有價值。建議將存活時間設定為某個值，例如三年。

訊息按時間戳記遞增順序（由舊到新）檢索，這是 LLM 對話歷程記錄所預期的格式。

若要使用 `CassandraChatMemoryRepository`，首先將相依性新增至你的專案：

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-chat-memory-repository-cassandra</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-chat-memory-repository-cassandra'
}
```

:::

Spring AI 為 `CassandraChatMemoryRepository` 提供了自動配置，你可以直接在應用程式中使用。

```java
@Autowired
CassandraChatMemoryRepository chatMemoryRepository;

ChatMemory chatMemory = MessageWindowChatMemory.builder()
    .chatMemoryRepository(chatMemoryRepository)
    .maxMessages(10)
    .build();
```

如果你希望手動建立 `CassandraChatMemoryRepository`，可以透過提供 `CassandraChatMemoryRepositoryConfig` 執行個體來進行：

```java
ChatMemoryRepository chatMemoryRepository = CassandraChatMemoryRepository
    .create(CassandraChatMemoryRepositoryConfig.builder().withCqlSession(cqlSession));

ChatMemory chatMemory = MessageWindowChatMemory.builder()
    .chatMemoryRepository(chatMemoryRepository)
    .maxMessages(10)
    .build();
```

#### 配置屬性 {#_configuration_properties_2}

<table>
<tbody>
<tr>
<td>

屬性

</td>
<td>

說明

</td>
<td>

預設值

</td>
</tr>
<tr>
<td>

`spring.cassandra.contactPoints`

</td>
<td>

用於起始叢集探索的主機

</td>
<td>

`127.0.0.1`

</td>
</tr>
<tr>
<td>

`spring.cassandra.port`

</td>
<td>

要連線的 Cassandra 原生通訊協定連接埠

</td>
<td>

`9042`

</td>
</tr>
<tr>
<td>

`spring.cassandra.localDatacenter`

</td>
<td>

要連線的 Cassandra 資料中心

</td>
<td>

`datacenter1`

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.cassandra.time-to-live`

</td>
<td>

寫入 Cassandra 的訊息存活時間 (TTL)

</td>
<td>

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.cassandra.keyspace`

</td>
<td>

Cassandra keyspace

</td>
<td>

`springframework`

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.cassandra.messages-column`

</td>
<td>

訊息的 Cassandra 欄位名稱

</td>
<td>

`springframework`

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.cassandra.table`

</td>
<td>

Cassandra 資料表

</td>
<td>

`ai_chat_memory`

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.cassandra.initialize-schema`

</td>
<td>

是否在啟動時初始化架構。

</td>
<td>

`true`

</td>
</tr>
</tbody>
</table>

#### 架構初始化 {#_schema_initialization_2}

自動配置將自動建立 `ai_chat_memory` 資料表。

你可以透過將屬性 `spring.ai.chat.memory.repository.cassandra.initialize-schema` 設定為 `false` 來停用架構初始化。

::: warning
**`CassandraChatMemoryRepository` 不支援工具呼叫訊息。**
包含工具呼叫的 `AssistantMessage` 執行個體和 `ToolResponseMessage` 執行個體在儲存時會被無提示地過濾掉，並且不會出現在檢索到的對話歷程記錄中。
如果你的應用程式使用工具呼叫，請改用 [Session Memory](./session.md) 搭配 [JDBC 工作階段存儲庫](./session/jdbc.md)，後者會持久化所有訊息類型。
:::

### Neo4j ChatMemoryRepository {#_neo4j_chatmemoryrepository}

`Neo4jChatMemoryRepository` 是一個內建實作，使用 Neo4j 將對話訊息儲存為屬性圖形資料庫中的節點和關聯。它適合希望利用 Neo4j 的圖形功能來進行對話記憶持久化的應用程式。

訊息按訊息索引遞增順序（由舊到新）檢索，這是 LLM 對話歷程記錄所預期的格式。

首先，將以下相依性新增至你的專案中：

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-chat-memory-repository-neo4j</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-chat-memory-repository-neo4j'
}
```

:::

Spring AI 為 `Neo4jChatMemoryRepository` 提供了自動配置，你可以直接在應用程式中使用。

```java
@Autowired
Neo4jChatMemoryRepository chatMemoryRepository;

ChatMemory chatMemory = MessageWindowChatMemory.builder()
    .chatMemoryRepository(chatMemoryRepository)
    .maxMessages(10)
    .build();
```

如果你希望手動建立 `Neo4jChatMemoryRepository`，可以透過提供 Neo4j `Driver` 執行個體來進行：

```java
ChatMemoryRepository chatMemoryRepository = Neo4jChatMemoryRepository.builder()
    .driver(driver)
    .build();

ChatMemory chatMemory = MessageWindowChatMemory.builder()
    .chatMemoryRepository(chatMemoryRepository)
    .maxMessages(10)
    .build();
```

#### 配置屬性 {#_configuration_properties_3}

<table>
<tbody>
<tr>
<td>

屬性

</td>
<td>

說明

</td>
<td>

預設值

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.neo4j.session-label`

</td>
<td>

儲存對話工作階段的節點標籤

</td>
<td>

`Session`

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.neo4j.message-label`

</td>
<td>

儲存訊息的節點標籤

</td>
<td>

`Message`

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.neo4j.tool-call-label`

</td>
<td>

儲存工具呼叫的節點標籤（例如在 Assistant Messages 中）

</td>
<td>

`ToolCall`

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.neo4j.metadata-label`

</td>
<td>

儲存訊息元資料的節點標籤

</td>
<td>

`Metadata`

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.neo4j.tool-response-label`

</td>
<td>

儲存工具回應的節點標籤

</td>
<td>

`ToolResponse`

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.neo4j.media-label`

</td>
<td>

儲存與訊息關聯之媒體的節點標籤

</td>
<td>

`Media`

</td>
</tr>
</tbody>
</table>

::: info
標籤值必須是有效的 Neo4j 識別符：它們必須以字母或底線開頭，且僅包含字母、數字或底線。
提供不符合這些要求的值將導致應用程式在啟動時擲出 `IllegalArgumentException`。
:::

#### 索引初始化 {#_index_initialization}

Neo4j 存儲庫將自動確保為對話 ID 和訊息索引建立索引以最佳化效能。如果你使用自訂標籤，也會為這些標籤建立索引。不需要進行架構初始化，但你應確保應用程式可存取你的 Neo4j 執行個體。

### CosmosDBChatMemoryRepository {#_cosmosdbchatmemoryrepository}

`CosmosDBChatMemoryRepository` 對話記憶存儲庫支援作為由 Azure Cosmos DB 小組維護的外部模組提供。如需更多資訊，請參閱[相關文件](https://azurecosmosdb.github.io/spring-ai/docs/chat-memory.html)。

### MongoChatMemoryRepository {#_mongochatmemoryrepository}

`MongoChatMemoryRepository` 是一個內建實作，使用 MongoDB 來儲存訊息。它適用於需要靈活的文件導向資料庫來持久化對話記憶的應用程式。

訊息按時間戳記遞增順序（由舊到新）檢索，這是 LLM 對話歷程記錄所預期的格式。此排序在所有對話記憶存儲庫實作中均保持一致。

::: warning
**`MongoChatMemoryRepository` 不支援工具呼叫訊息。**
包含工具呼叫的 `AssistantMessage` 執行個體和 `ToolResponseMessage` 執行個體在儲存時會被無提示地過濾掉，並且不會出現在檢索到的對話歷程記錄中。
如果你的應用程式使用工具呼叫，請改用 [Session Memory](./session.md) 搭配 [JDBC 工作階段存儲庫](./session/jdbc.md)，後者會持久化所有訊息類型。
:::

首先，將以下相依性新增至你的專案中：

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-chat-memory-repository-mongodb</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-chat-memory-repository-mongodb'
}
```

:::

Spring AI 為 `MongoChatMemoryRepository` 提供了自動配置，你可以直接在應用程式中使用。

```java
@Autowired
MongoChatMemoryRepository chatMemoryRepository;

ChatMemory chatMemory = MessageWindowChatMemory.builder()
    .chatMemoryRepository(chatMemoryRepository)
    .maxMessages(10)
    .build();
```

如果你希望手動建立 `MongoChatMemoryRepository`，可以透過提供 `MongoTemplate` 執行個體來進行：

```java
ChatMemoryRepository chatMemoryRepository = MongoChatMemoryRepository.builder()
    .mongoTemplate(mongoTemplate)
    .build();

ChatMemory chatMemory = MessageWindowChatMemory.builder()
    .chatMemoryRepository(chatMemoryRepository)
    .maxMessages(10)
    .build();
```

#### 配置屬性 {#_configuration_properties_4}

<table>
<tbody>
<tr>
<td>

屬性

</td>
<td>

說明

</td>
<td>

預設值

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.mongo.create-indices`

</td>
<td>

是否應在啟動時自動建立或重新建立索引。注意：變更
* TTL 值將刪除 TTL 索引並重新建立

</td>
<td>

`false`

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.mongo.ttl`

</td>
<td>

寫入 MongoDB 的訊息存活時間 (TTL)，以秒為單位。如果未設定，訊息將無限期儲存。

</td>
<td>

`0`

</td>
</tr>
</tbody>
</table>

#### 集合初始化 {#_collection_initialization}

如果 `ai_chat_memory` 集合尚不存在，自動配置將在啟動時自動建立它。

### RedisChatMemoryRepository {#_redischatmemoryrepository}

`RedisChatMemoryRepository` 是一個內建實作，使用 Redis Stack（包含 Redis Query Engine 和 RedisJSON）來儲存對話訊息。
它適用於需要高效能、低延遲對話記憶持久化，並具備可選的 TTL（存活時間）支援與進階查詢功能的應用程式。

此存儲庫將訊息儲存為 JSON 文件，並建立搜尋索引以進行有效率的查詢。
它還透過 `AdvancedRedisChatMemoryRepository` 介面提供擴充的查詢功能，可依內容、類型、時間範圍和元資料搜尋訊息。

訊息按時間戳記遞增順序（由舊到新）檢索，這是 LLM 對話歷程記錄所預期的格式。

首先，將以下相依性新增至你的專案中：

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-chat-memory-repository-redis</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-chat-memory-repository-redis'
}
```

:::

Spring AI 為 `RedisChatMemoryRepository` 提供了自動配置，你可以直接在應用程式中使用。

```java
@Autowired
RedisChatMemoryRepository chatMemoryRepository;

ChatMemory chatMemory = MessageWindowChatMemory.builder()
    .chatMemoryRepository(chatMemoryRepository)
    .maxMessages(10)
    .build();
```

如果你希望手動建立 `RedisChatMemoryRepository`，可以透過提供 `RedisClient` 用戶端來進行：

```java
RedisClient jedisClient = RedisClient.builder().hostAndPort("localhost", 6379).build();

ChatMemoryRepository chatMemoryRepository = RedisChatMemoryRepository.builder()
    .jedisClient(jedisClient)
    .indexName("my-chat-index")
    .keyPrefix("my-chat:")
    .timeToLive(Duration.ofHours(24))
    .build();

ChatMemory chatMemory = MessageWindowChatMemory.builder()
    .chatMemoryRepository(chatMemoryRepository)
    .maxMessages(10)
    .build();
```

#### 配置屬性 {#_configuration_properties_5}

<table>
<tbody>
<tr>
<td>

屬性

</td>
<td>

說明

</td>
<td>

預設值

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.redis.host`

</td>
<td>

Redis 伺服器主機

</td>
<td>

`localhost`

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.redis.port`

</td>
<td>

Redis 伺服器連接埠

</td>
<td>

`6379`

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.redis.username`

</td>
<td>

Redis ACL 使用者名稱

</td>
<td>

*無*

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.redis.password`

</td>
<td>

Redis 伺服器密碼

</td>
<td>

*無*

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.redis.index-name`

</td>
<td>

Redis 搜尋索引名稱

</td>
<td>

`chat-memory-idx`

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.redis.key-prefix`

</td>
<td>

對話記憶項目的索引鍵前綴

</td>
<td>

`chat-memory:`

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.redis.time-to-live`

</td>
<td>

對話記憶項目的存活時間（例如 `24h`、`30d`）

</td>
<td>

*永不過期*

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.redis.initialize-schema`

</td>
<td>

是否在啟動時初始化 Redis 架構

</td>
<td>

`true`

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.redis.max-conversation-ids`

</td>
<td>

傳回的對話 ID 上限

</td>
<td>

`1000`

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.redis.max-messages-per-conversation`

</td>
<td>

每個對話傳回的訊息數量上限

</td>
<td>

`1000`

</td>
</tr>
</tbody>
</table>

#### 進階查詢 {#_advanced_querying}

`RedisChatMemoryRepository` 還實作了 `AdvancedRedisChatMemoryRepository`，提供擴充的查詢功能：

```java
// 轉型以存取進階功能
AdvancedRedisChatMemoryRepository advancedRepo = (AdvancedRedisChatMemoryRepository) chatMemoryRepository;

// 跨所有對話依類型尋找訊息
List<MessageWithConversation> userMessages = advancedRepo.findByType(MessageType.USER, 100);

// 尋找包含特定內容的訊息
List<MessageWithConversation> results = advancedRepo.findByContent("Spring AI", 50);

// 尋找特定時間範圍內的訊息
List<MessageWithConversation> recentMessages = advancedRepo.findByTimeRange(
    conversationId,
    Instant.now().minus(Duration.ofHours(1)),
    Instant.now(),
    100
);

// 依元資料尋找訊息
List<MessageWithConversation> priorityMessages = advancedRepo.findByMetadata("priority", "high", 50);

// 執行自訂 Redis 查詢
List<MessageWithConversation> customResults = advancedRepo.executeQuery("@type:USER @content:Redis", 100);
```

#### 元資料欄位索引 {#_metadata_field_indexing}

若要對自訂元資料欄位進行高效查詢，你可以配置元資料欄位定義：

```properties
spring.ai.chat.memory.repository.redis.metadata-fields[0].name=priority
spring.ai.chat.memory.repository.redis.metadata-fields[0].type=tag
spring.ai.chat.memory.repository.redis.metadata-fields[1].name=score
spring.ai.chat.memory.repository.redis.metadata-fields[1].type=numeric
spring.ai.chat.memory.repository.redis.metadata-fields[2].name=category
spring.ai.chat.memory.repository.redis.metadata-fields[2].type=tag
```

支援的欄位類型包括：`tag`（用於精準比對篩選）、`text`（用於全文搜尋）以及 `numeric`（用於範圍查詢）。

#### 架構初始化 {#_schema_initialization_3}

如果 Redis 搜尋索引尚不存在，自動配置將在啟動時自動建立它。
你可以透過設定 `spring.ai.chat.memory.repository.redis.initialize-schema=false` 來停用此行為。

#### 需求條件 {#_requirements}

- Redis Stack 7.0 或更高版本（包含 Redis Query Engine 和 RedisJSON 模組）
- Jedis 用戶端程式庫（已作為相依性包含在內）

## Chat Client 中的記憶 {#_memory_in_chat_client}

使用 ChatClient API 時，你可以提供一個 `ChatMemory` 實作來跨多次互動維持對話上下文。

Spring AI 提供了一些內建的 Advisor，你可以根據需求使用它們來配置 `ChatClient` 的記憶行為。

::: warning
目前，在執行工具呼叫時與大型語言模型交換的中間訊息不會儲存在記憶中。這是當前實作的限制，將在未來的版本中解決。如果你需要儲存這些訊息，請參閱[使用者控制的工具執行](./tools.md#user-controlled-tool-execution)的說明。
:::

- `MessageChatMemoryAdvisor`：此 Advisor 使用提供的 `ChatMemory` 實作來管理對話記憶。在每次互動時，它會從記憶中檢索對話歷程記錄，並將其作為訊息集合包含在提示詞 (prompt) 中。
- `VectorStoreChatMemoryAdvisor`：此 Advisor 使用提供的 `VectorStore` 實作來管理對話記憶。在每次互動時，它會從向量存儲區檢索對話歷程記錄，並將其作為純文字附加至系統訊息中。

例如，如果你想將 `MessageWindowChatMemory` 與 `MessageChatMemoryAdvisor` 搭配使用，可以按如下方式進行配置：

```java
ChatMemory chatMemory = MessageWindowChatMemory.builder().build();

ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory).build())
    .build();
```

呼叫 `ChatClient` 時，記憶將由 `MessageChatMemoryAdvisor` 自動管理。系統將根據指定的對話 ID 從記憶中檢索對話歷程記錄。

::: warning
所有記憶 Advisor 都**必須**提供 `ChatMemory.CONVERSATION_ID` 參數。省略此參數的呼叫將在執行期擲出 `IllegalArgumentException`。沒有預設的對話 ID。
:::

```java
String conversationId = "007";

chatClient.prompt()
    .user("Do I have license to code?")
    .advisors(a -> a.param(ChatMemory.CONVERSATION_ID, conversationId))
    .call()
    .content();
```

### VectorStoreChatMemoryAdvisor {#_vectorstorechatmemoryadvisor}

#### 自訂範本 {#_custom_template}

`VectorStoreChatMemoryAdvisor` 使用預設範本來以檢索到的對話記憶擴增系統訊息。你可以透過 `.promptTemplate()` 建構器方法提供自己的 `PromptTemplate` 物件來自訂此行為。

::: info
此處提供的 `PromptTemplate` 用於自訂 Advisor 如何將檢索到的記憶與系統訊息合併。這與在 `ChatClient` 本身配置 `TemplateRenderer`（使用 `.templateRenderer()`）不同，後者影響的是 Advisor 執行**之前**初始使用者／系統提示詞內容的轉譯。有關客戶端層級範本轉譯的更多詳細資訊，請參閱 [ChatClient Prompt Templates](./chatclient.md#_prompt_templates)。
:::

自訂的 `PromptTemplate` 可以使用任何 `TemplateRenderer` 實作（預設使用基於 [StringTemplate](https://www.stringtemplate.org/) 引擎的 `StPromptTemplate`）。重要的要求是該範本必須包含以下兩個占位符號：

- 一個 `instructions` 占位符號，用於接收原始系統訊息。
- 一個 `long_term_memory` 占位符號，用於接收檢索到的對話記憶。

## Chat Model 中的記憶 {#_memory_in_chat_model}

如果你直接使用 `ChatModel` 而非 `ChatClient`，則可以明確管理記憶：

```java
// 建立記憶執行個體
ChatMemory chatMemory = MessageWindowChatMemory.builder().build();
String conversationId = "007";

// 第一次互動
UserMessage userMessage1 = new UserMessage("My name is James Bond");
chatMemory.add(conversationId, userMessage1);
ChatResponse response1 = chatModel.call(new Prompt(chatMemory.get(conversationId)));
chatMemory.add(conversationId, response1.getResult().getOutput());

// 第二次互動
UserMessage userMessage2 = new UserMessage("What is my name?");
chatMemory.add(conversationId, userMessage2);
ChatResponse response2 = chatModel.call(new Prompt(chatMemory.get(conversationId)));
chatMemory.add(conversationId, response2.getResult().getOutput());

// 回應將包含 "James Bond"
```

## 遷移至 Session Memory {#chat-memory-migration}

[Session memory](./session.md) 取代了 `ChatMemory` API。
工作階段將對話保留為唯附加 (append-only) 的事件記錄檔，而提示詞是從該記錄檔的檢視建立的，因此視窗或壓縮永遠不會遺失已說過的內容，也永遠不會分割輪次。

| Chat memory | Session memory |
| --- | --- |
| `MessageChatMemoryAdvisor.builder(chatMemory)` | 來自 `spring-ai-session-advisor` 的 `SessionAdvisors.builder(sessionService)` |
| `ChatMemory.CONVERSATION_ID` | `MemoryAdvisor.CONVERSATION_ID`（相同的索引鍵），或 `SessionAdvisors.session(conversationId)` |
| `MessageWindowChatMemory`、`maxMessages` | 記憶 Advisor 上的視窗、`EventFilter.lastN` 或[壓縮](./session/compaction.md) |
| `chatMemory.get(id)`、`add(id, messages)`、`clear(id)` | `sessionService.getActiveMessages(id)`、`appendMessage(id, message)`、`delete(id)`；需先建立工作階段，`findOrCreate` |
| `ChatMemoryRepository`、`InMemoryChatMemoryRepository` | `SessionRepository`、`InMemorySessionRepository` |
| `JdbcChatMemoryRepository`、`spring-ai-starter-model-chat-memory-repository-jdbc` | `JdbcSessionRepository`、`spring-ai-starter-model-session-jdbc`：PostgreSQL、MySQL、MariaDB、Microsoft SQL Server 與 H2 |
| Cassandra、Neo4j、MongoDB 和 Redis 存儲庫；HSQLDB、Oracle 和 SQLite 方言 | 尚無工作階段對應項；計劃在 3.0.0 移除這些模組之前推出。在此之前，儲存區實作 `SessionRepository` 並透過來自 `spring-ai-test` 的 `AbstractSessionRepositoryContractTests` 進行自我檢查，而方言則實作 `JdbcSessionRepositoryDialect`。 |

上下文索引鍵維持不變，因此設定 `ChatMemory.CONVERSATION_ID` 的請求會原封不動地傳遞至工作階段 Advisor：

```java
// 之前
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory).build())
    .build();

// 之後
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(SessionAdvisors.builder(sessionService).build())
    .build();

chatClient.prompt()
    .user("Hello")
    .advisors(SessionAdvisors.session(conversationId))
    .call()
    .content();
```

當類別路徑中包含 `spring-ai-starter-model-session-jdbc` 時，`SessionService` 會在應用程式的 `DataSource` 上自動配置。

這兩個儲存區不共用它們的資料表：保留在 `SPRING_AI_CHAT_MEMORY` 中的對話不會被工作階段記憶讀取。