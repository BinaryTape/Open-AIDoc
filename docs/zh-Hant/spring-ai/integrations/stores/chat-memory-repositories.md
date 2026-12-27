# Chat Memory 存儲庫

::: warning
自 2.1.0 起，`ChatMemory` API 及其存儲庫已棄用，並將在 3.0.0 中移除。
請改用 [Session Memory](../../memory/session/index.md)；[遷移至 Session Memory](../../upgrading/session-memory.md) 說明了兩者之間的對應關係。
Session memory 擁有 [JDBC 存放區](./session-jdbc.md)；針對 Cassandra、Neo4j、MongoDB 和 Redis 的工作階段存放區計畫在 3.0.0 移除已棄用的存儲庫之前推出。
:::

Spring AI 提供了用於儲存對話記憶的 `ChatMemoryRepository` 抽象。
本節將介紹 Spring AI 提供的內建存儲庫及其使用方式，但如果需要，你也可以實作自己的存儲庫。

## In-Memory 存儲庫 {#_in_memory_repository}

`InMemoryChatMemoryRepository` 使用 `ConcurrentHashMap` 將訊息儲存在記憶體中。

預設情況下，如果尚未配置其他存儲庫，Spring AI 會自動配置一個 `InMemoryChatMemoryRepository` 類型的 `ChatMemoryRepository` Bean，你可以直接在應用程式中使用它。

```java
@Autowired
ChatMemoryRepository chatMemoryRepository;
```

如果你想要手動建立 `InMemoryChatMemoryRepository`，可以透過以下方式進行：

```java
ChatMemoryRepository repository = new InMemoryChatMemoryRepository();
```

## JdbcChatMemoryRepository {#_jdbcchatmemoryrepository}

`JdbcChatMemoryRepository` 是一個內建的實作，使用 JDBC 將訊息儲存在關聯式資料庫中。
它開箱即用支援多種資料庫，適合需要持久化儲存對話記憶的應用程式。

訊息會按遞增順序（從最舊到最新）擷取，這是 LLM 對話歷程所預期的格式。
順序由 `sequence_id` 欄位維持，該欄位記錄了每條訊息在其對話中的位置。
每條訊息還會儲存一個建立時間戳記 `timestamp`，以 `java.time.Instant` 形式在 `JdbcChatMemoryRepository.CONVERSATION_TS` 鍵下的訊息元資料中公開，方便應用程式顯示訊息的建立時間。

::: warning
**`JdbcChatMemoryRepository` 不支援工具呼叫訊息。**
包含工具呼叫的 `AssistantMessage` 執行個體和 `ToolResponseMessage` 執行個體在儲存時會被靜默篩選掉，不會出現在擷取的對話歷程中。
如果你的應用程式使用了工具呼叫，請改用 [Session Memory](../../memory/session/index.md) 搭配 [JDBC 工作階段存儲庫](./session-jdbc.md)，它會持久化所有訊息類型。
:::

首先，在你的專案中新增以下相依性：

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

如果你想要手動建立 `JdbcChatMemoryRepository`，可以提供一個 `JdbcTemplate` 執行個體和一個 `JdbcChatMemoryRepositoryDialect`：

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

### 讀取訊息時間戳記 {#_reading_message_timestamps}

每條儲存的訊息都會記錄其建立時間。
該時間戳記以 `java.time.Instant` 的形式保存在 `JdbcChatMemoryRepository.CONVERSATION_TS` 鍵下的訊息元資料中，可用於在 UI 中顯示訊息時間：

```java
List<Message> messages = chatMemory.get(conversationId);
for (Message message : messages) {
    Instant createdAt = (Instant) message.getMetadata().get(JdbcChatMemoryRepository.CONVERSATION_TS);
}
```

當對話再次儲存時，時間戳記會被保留，因此訊息在其對話的整個生命週期內都保持原本的建立時間。

### 支援的資料庫與方言抽象 {#_supported_databases_and_dialect_abstraction}

Spring AI 透過方言抽象支援多種關聯式資料庫。
開箱即用支援以下資料庫：

- PostgreSQL
- MySQL / MariaDB
- SQL Server
- HSQLDB
- Oracle Database
- H2
- SQLite

`JdbcChatMemoryRepositoryDialect.from(DataSource)` 會從 JDBC 元資料中的資料庫產品名稱偵測方言。
自動配置會使用它，當你未設定方言時，建構器也會使用它。
不在上述清單中的資料庫，或是無法讀取其產品名稱的資料庫，將預設使用 PostgreSQL 方言，因此針對此類資料庫請明確設定方言。
你可以透過實作 `JdbcChatMemoryRepositoryDialect` 介面來擴充對其他資料庫的支援。

### 配置屬性 {#_configuration_properties}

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

用於初始化的架構指令碼位置。支援 `classpath:` URL 和平台占位符號。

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

如果使用了 @@platform@@ 占位符號，在初始化指令碼中使用的平台。

</td>
<td>

*自動偵測*

</td>
</tr>
</tbody>
</table>

### 架構初始化 {#_schema_initialization}

自動配置將在啟動時使用針對你資料庫的特定廠商 SQL 指令碼，自動建立 `SPRING_AI_CHAT_MEMORY` 資料表。
預設情況下，架構初始化僅對嵌入式資料庫（H2、HSQL、Derby 等）執行。

::: info
自 2.0.0 起，架構中新增了決定訊息順序的 `sequence_id` 欄位，以及現有的 `timestamp` 欄位（現已透過訊息元資料公開）。
升級現有應用程式需要新增該新欄位；有關遷移步驟，請參閱 [升級說明](../../upgrading/index.md)。
:::

你可以使用 `spring.ai.chat.memory.repository.jdbc.initialize-schema` 屬性來控制架構初始化：

```properties
spring.ai.chat.memory.repository.jdbc.initialize-schema=embedded # 僅適用於嵌入式資料庫（預設）
spring.ai.chat.memory.repository.jdbc.initialize-schema=always   # 始終初始化
spring.ai.chat.memory.repository.jdbc.initialize-schema=never    # 從不初始化（在使用 Flyway/Liquibase 時很有用）
```

若要覆寫架構指令碼的位置，請使用：

```properties
spring.ai.chat.memory.repository.jdbc.schema=classpath:/custom/path/schema-mysql.sql
```

### 擴充方言 {#_extending_dialects}

若要新增對新資料庫的支援，請實作 `JdbcChatMemoryRepositoryDialect` 介面並提供用於選取、插入和刪除訊息的 SQL。
接著你可以將自訂方言傳遞給存儲庫建構器。

```java
ChatMemoryRepository chatMemoryRepository = JdbcChatMemoryRepository.builder()
    .jdbcTemplate(jdbcTemplate)
    .dialect(new MyCustomDbDialect())
    .build();
```

## CassandraChatMemoryRepository {#_cassandrachatmemoryrepository}

`CassandraChatMemoryRepository` 使用 Apache Cassandra 儲存訊息。
它適用於需要持久化儲存對話記憶的應用程式，特別是考量可用性、持久性、擴充性以及充分利用存活時間（TTL）功能的場景。

`CassandraChatMemoryRepository` 採用時間序列架構，記錄所有過往的對話視窗，對治理和稽核非常有價值。
建議將存活時間設定為某個值，例如三年。

訊息按時間戳記遞增順序（從最舊到最新）擷取，這是 LLM 對話歷程所預期的格式。

若要使用 `CassandraChatMemoryRepository`，請先在專案中新增相依性：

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

如果你想要手動建立 `CassandraChatMemoryRepository`，可以透過提供 `CassandraChatMemoryRepositoryConfig` 執行個體來實現：

```java
ChatMemoryRepository chatMemoryRepository = CassandraChatMemoryRepository
    .create(CassandraChatMemoryRepositoryConfig.builder().withCqlSession(cqlSession).build());

ChatMemory chatMemory = MessageWindowChatMemory.builder()
    .chatMemoryRepository(chatMemoryRepository)
    .maxMessages(10)
    .build();
```

### 配置屬性 {#_configuration_properties_2}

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

`spring.cassandra.contact-points`

</td>
<td>

用於啟動叢集探索的主機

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

`spring.cassandra.local-datacenter`

</td>
<td>

要連線的 Cassandra 資料中心

</td>
<td>

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.cassandra.time-to-live`

</td>
<td>

寫入 Cassandra 的訊息的存活時間（TTL），以 `Duration` 表示（例如 `1095d`）

</td>
<td>

*永不過期*

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.cassandra.keyspace`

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

`spring.ai.chat.memory.repository.cassandra.messages-column`

</td>
<td>

儲存訊息的 Cassandra 欄位名稱

</td>
<td>

`messages`

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.cassandra.table`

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

`spring.ai.chat.memory.repository.cassandra.initialize-schema`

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

### 架構初始化 {#_schema_initialization_2}

自動配置將自動建立 `ai_chat_memory` 資料表。

你可以透過將屬性 `spring.ai.chat.memory.repository.cassandra.initialize-schema` 設定為 `false` 來停用架構初始化。

::: warning
**`CassandraChatMemoryRepository` 不支援工具呼叫訊息。**
包含工具呼叫的 `AssistantMessage` 執行個體和 `ToolResponseMessage` 執行個體在儲存時會被靜默篩選掉，不會出現在擷取的對話歷程中。
如果你的應用程式使用了工具呼叫，請改用 [Session Memory](../../memory/session/index.md) 搭配 [JDBC 工作階段存儲庫](./session-jdbc.md)，它會持久化所有訊息類型。
:::

## Neo4j ChatMemoryRepository {#_neo4j_chatmemoryrepository}

`Neo4jChatMemoryRepository` 是一個內建的實作，使用 Neo4j 在屬性圖資料庫中將對話訊息儲存為節點和關聯。
它適合希望利用 Neo4j 圖形功能進行對話記憶持久化的應用程式。

訊息按訊息索引遞增順序（從最舊到最新）擷取，這是 LLM 對話歷程所預期的格式。

首先，在你的專案中新增以下相依性：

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

如果你想要手動建立 `Neo4jChatMemoryRepository`，可以透過提供以 Neo4j `Driver` 執行個體建置的 `Neo4jChatMemoryRepositoryConfig` 來實現：

```java
ChatMemoryRepository chatMemoryRepository = new Neo4jChatMemoryRepository(
    Neo4jChatMemoryRepositoryConfig.builder()
        .withDriver(driver)
        .build());

ChatMemory chatMemory = MessageWindowChatMemory.builder()
    .chatMemoryRepository(chatMemoryRepository)
    .maxMessages(10)
    .build();
```

### 配置屬性 {#_configuration_properties_3}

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

儲存工具呼叫的節點標籤（例如在 Assistant 訊息中）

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
標籤值必須是有效的 Neo4j 識別符號：它們必須以字母或底線開頭，且僅包含字母、數字或底線。
提供不符合這些要求的值將導致應用程式在啟動時擲出 `IllegalArgumentException`。
:::

### 索引初始化 {#_index_initialization}

Neo4j 存儲庫將自動確保為對話識別碼和訊息索引建立索引，以最佳化效能。
如果你使用自訂標籤，也會為這些標籤建立索引。
不需要進行架構初始化，但你應確保應用程式能夠存取你的 Neo4j 執行個體。

## CosmosDBChatMemoryRepository {#_cosmosdbchatmemoryrepository}

`CosmosDBChatMemoryRepository` 對話記憶存儲庫支援作為外部模組提供，由 Azure Cosmos DB 小組維護。
更多資訊請參閱 [相關文件](https://azurecosmosdb.github.io/spring-ai/docs/chat-memory.html)。

## MongoChatMemoryRepository {#_mongochatmemoryrepository}

`MongoChatMemoryRepository` 是一個內建的實作，使用 MongoDB 來儲存訊息。
它適用於需要靈活的、文件導向資料庫來持久化對話記憶的應用程式。

訊息按時間戳記遞增順序（從最舊到最新）擷取，這是 LLM 對話歷程所預期的格式。
這種排序方式在所有對話記憶存儲庫實作中均保持一致。

::: warning
**`MongoChatMemoryRepository` 不支援工具呼叫訊息。**
包含工具呼叫的 `AssistantMessage` 執行個體和 `ToolResponseMessage` 執行個體在儲存時會被靜默篩選掉，不會出現在擷取的對話歷程中。
如果你的應用程式使用了工具呼叫，請改用 [Session Memory](../../memory/session/index.md) 搭配 [JDBC 工作階段存儲庫](./session-jdbc.md)，它會持久化所有訊息類型。
:::

首先，在你的專案中新增以下相依性：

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

如果你想要手動建立 `MongoChatMemoryRepository`，可以透過提供 `MongoTemplate` 執行個體來實現：

```java
ChatMemoryRepository chatMemoryRepository = MongoChatMemoryRepository.builder()
    .mongoTemplate(mongoTemplate)
    .build();

ChatMemory chatMemory = MessageWindowChatMemory.builder()
    .chatMemoryRepository(chatMemoryRepository)
    .maxMessages(10)
    .build();
```

### 配置屬性 {#_configuration_properties_4}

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

是否在啟動時建立索引。變更 TTL 值會刪除 TTL 索引並重新建立。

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

寫入 MongoDB 的訊息的存活時間（TTL），以 `Duration` 表示（例如 `30d`）。它僅透過 TTL 索引生效，因此需要 `create-indices=true`。`0` 表示無限期儲存訊息。

</td>
<td>

`0`

</td>
</tr>
</tbody>
</table>

### 集合初始化 {#_collection_initialization}

訊息儲存在 `ai_chat_memory` 集合中，MongoDB 會在第一次寫入時建立該集合。
設定 `spring.ai.chat.memory.repository.mongo.create-indices=true` 時，自動配置會在啟動時於 `conversationId` 和 `timestamp` 上建立索引，並且當設定了 `ttl` 時，會在 `timestamp` 上建立 TTL 索引。

## RedisChatMemoryRepository {#_redischatmemoryrepository}

::: warning
自 2.1.0 起，`RedisChatMemoryRepository`、`AdvancedRedisChatMemoryRepository` 及其自動配置已棄用，並將在 3.0.0 中移除。
目前尚無適用於 Redis 的工作階段存放區；計畫在 3.0.0 移除此模組之前推出。
:::

`RedisChatMemoryRepository` 是一個內建的實作，使用 Redis Stack（包含 Redis Query Engine 和 RedisJSON）來儲存對話訊息。
它適用於需要高效能、低延遲對話記憶持久化，並可選擇支援 TTL（存活時間）和進階查詢功能的應用程式。

該存儲庫將訊息儲存為 JSON 文件，並建立搜尋索引以進行高效查詢。
它還透過 `AdvancedRedisChatMemoryRepository` 介面提供擴充的查詢功能，用於依內容、類型、時間範圍和元資料搜尋訊息。

訊息按時間戳記遞增順序（從最舊到最新）擷取，這是 LLM 對話歷程所預期的格式。

首先，在你的專案中新增以下相依性：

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

如果你想要手動建立 `RedisChatMemoryRepository`，可以透過提供 `RedisClient` 用戶端來實現：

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

### 配置屬性 {#_configuration_properties_5}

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

Redis 搜尋索引的名稱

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

要傳回的最大對話 ID 數量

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

每個對話要傳回的最大訊息數量

</td>
<td>

`1000`

</td>
</tr>
</tbody>
</table>

### 進階查詢 {#_advanced_querying}

`RedisChatMemoryRepository` 還實作了 `AdvancedRedisChatMemoryRepository`，提供擴充的查詢功能：

```java
// 轉換型別以存取進階功能
AdvancedRedisChatMemoryRepository advancedRepo = (AdvancedRedisChatMemoryRepository) chatMemoryRepository;

// 在所有對話中依類型尋找訊息
List<MessageWithConversation> userMessages = advancedRepo.findByType(MessageType.USER, 100);

// 尋找包含特定內容的訊息
List<MessageWithConversation> results = advancedRepo.findByContent("Spring AI", 50);

// 在時間範圍內尋找訊息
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

### 元資料欄位索引 {#_metadata_field_indexing}

若要在自訂元資料欄位上啟用高效查詢，你可以配置元資料欄位定義：

```properties
spring.ai.chat.memory.repository.redis.metadata-fields[0].name=priority
spring.ai.chat.memory.repository.redis.metadata-fields[0].type=tag
spring.ai.chat.memory.repository.redis.metadata-fields[1].name=score
spring.ai.chat.memory.repository.redis.metadata-fields[1].type=numeric
spring.ai.chat.memory.repository.redis.metadata-fields[2].name=category
spring.ai.chat.memory.repository.redis.metadata-fields[2].type=tag
```

支援的欄位類型包括：`tag`（用於精確比對篩選）、`text`（用於全文搜尋）以及 `numeric`（用於範圍查詢）。

### 架構初始化 {#_schema_initialization_3}

如果 Redis 搜尋索引尚不存在，自動配置將在啟動時自動建立該索引。
你可以透過設定 `spring.ai.chat.memory.repository.redis.initialize-schema=false` 來停用此行為。

### 需求 {#_requirements}

- Redis Stack 7.0 或更高版本（包含 Redis Query Engine 和 RedisJSON 模組）
- Jedis 用戶端程式庫（作為相依性包含）