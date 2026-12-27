# 对话记忆仓库

::: warning
`ChatMemory` API 及其仓库自 2.1.0 起已被弃用，并将于 3.0.0 中移除。
请改用 [会话记忆 (Session Memory)](../../memory/session/index.md)；[迁移至会话记忆](../../upgrading/session-memory.md) 介绍了两者之间的映射关系。
会话记忆提供了一个 [JDBC 存储](./session-jdbc.md)；针对 Cassandra、Neo4j、MongoDB 和 Redis 的会话存储计划在 3.0.0 之前推出，届时已弃用的仓库将被移除。
:::

Spring AI 提供了 `ChatMemoryRepository` 抽象用于存储对话记忆。
本节介绍了 Spring AI 提供的内置仓库以及如何使用它们，但如有需要，你也可以实现自己的仓库。

## 内存仓库 (In-Memory Repository) {#_in_memory_repository}

`InMemoryChatMemoryRepository` 使用 `ConcurrentHashMap` 将消息存储在内存中。

默认情况下，如果没有配置其他仓库，Spring AI 会自动配置一个 `InMemoryChatMemoryRepository` 类型的 `ChatMemoryRepository` Bean，你可以直接在应用程序中使用它。

```java
@Autowired
ChatMemoryRepository chatMemoryRepository;
```

如果你更愿意手动创建 `InMemoryChatMemoryRepository`，可以按如下方式进行：

```java
ChatMemoryRepository repository = new InMemoryChatMemoryRepository();
```

## JdbcChatMemoryRepository {#_jdbcchatmemoryrepository}

`JdbcChatMemoryRepository` 是一个内置实现，它使用 JDBC 将消息存储在关系型数据库中。
它开箱即用支持多种数据库，适用于需要持久化存储对话记忆的应用程序。

消息按升序检索（从最旧到最新），这是大型语言模型对话历史所期望的格式。
顺序由 `sequence_id` 列维护，该列记录了每条消息在其对话中的位置。
每条消息还会存储一个创建 `timestamp`，并在消息元数据中以 `java.time.Instant` 形式在 `JdbcChatMemoryRepository.CONVERSATION_TS` 键下公开，以便应用程序可以显示消息的创建时间。

::: warning
**`JdbcChatMemoryRepository` 不支持工具调用消息。**
包含工具调用的 `AssistantMessage` 实例以及 `ToolResponseMessage` 实例在保存时会被静默过滤掉，且不会出现在检索到的对话历史中。
如果你的应用程序使用了工具调用，请使用 [会话记忆 (Session Memory)](../../memory/session/index.md) 以及 [JDBC 会话仓库](./session-jdbc.md)，它会持久化所有消息类型。
:::

首先，将以下依赖项添加到你的项目中：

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

Spring AI 为 `JdbcChatMemoryRepository` 提供了自动配置，你可以直接在应用程序中使用它。

```java
@Autowired
JdbcChatMemoryRepository chatMemoryRepository;

ChatMemory chatMemory = MessageWindowChatMemory.builder()
    .chatMemoryRepository(chatMemoryRepository)
    .maxMessages(10)
    .build();
```

如果你更愿意手动创建 `JdbcChatMemoryRepository`，可以通过提供一个 `JdbcTemplate` 实例和一个 `JdbcChatMemoryRepositoryDialect` 来实现：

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

### 读取消息时间戳 {#_reading_message_timestamps}

每条存储的消息都会记录其创建时间。
该时间戳可在消息元数据中通过 `JdbcChatMemoryRepository.CONVERSATION_TS` 键以 `java.time.Instant` 形式获取，这对于在 UI 中显示消息时间非常有用：

```java
List<Message> messages = chatMemory.get(conversationId);
for (Message message : messages) {
    Instant createdAt = (Instant) message.getMetadata().get(JdbcChatMemoryRepository.CONVERSATION_TS);
}
```

再次保存对话时时间戳会保留，因此消息在对话的生命周期内会保持其原始创建时间。

### 支持的数据库与方言抽象 {#_supported_databases_and_dialect_abstraction}

Spring AI 通过方言抽象支持多种关系型数据库。
以下数据库开箱即用支持：

- PostgreSQL
- MySQL / MariaDB
- SQL Server
- HSQLDB
- Oracle Database
- H2
- SQLite

`JdbcChatMemoryRepositoryDialect.from(DataSource)` 会根据 JDBC 元数据中的数据库产品名称检测方言。
自动配置使用它，当你在构建器中未设置方言时也是如此。
对于不在上述列表中的数据库，或者无法读取其产品名称的数据库，将默认使用 PostgreSQL 方言，因此对于此类数据库，请显式设置方言。
你可以通过实现 `JdbcChatMemoryRepositoryDialect` 接口来扩展对其他数据库的支持。

### 配置属性 {#_configuration_properties}

<table>
<tbody>
<tr>
<td>

属性

</td>
<td>

说明

</td>
<td>

默认值

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.jdbc.initialize-schema`

</td>
<td>

控制何时初始化架构。取值：`embedded`（默认）、`always`、`never`。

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

用于初始化的架构脚本位置。支持 `classpath:` URL 和平台占位符。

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

如果使用 @@platform@@ 占位符，初始化脚本中要使用的平台。

</td>
<td>

*自动检测*

</td>
</tr>
</tbody>
</table>

### 架构初始化 {#_schema_initialization}

自动配置将在启动时使用针对你数据库的特定厂商 SQL 脚本自动创建 `SPRING_AI_CHAT_MEMORY` 表。
默认情况下，架构初始化仅对嵌入式数据库（H2、HSQL、Derby 等）运行。

::: info
从 2.0.0 开始，该架构在现有 `timestamp` 列（现通过消息元数据公开）的基础上增加了一个 `sequence_id` 列，用于确定消息顺序。
升级现有应用程序需要添加该新列；迁移步骤请参阅 [升级说明](../../upgrading/index.md)。
:::

你可以使用 `spring.ai.chat.memory.repository.jdbc.initialize-schema` 属性来控制架构初始化：

```properties
spring.ai.chat.memory.repository.jdbc.initialize-schema=embedded # 仅适用于嵌入式数据库（默认）
spring.ai.chat.memory.repository.jdbc.initialize-schema=always   # 始终初始化
spring.ai.chat.memory.repository.jdbc.initialize-schema=never    # 从不初始化（适用于 Flyway/Liquibase）
```

若要覆盖架构脚本位置，请使用：

```properties
spring.ai.chat.memory.repository.jdbc.schema=classpath:/custom/path/schema-mysql.sql
```

### 扩展方言 {#_extending_dialects}

要添加对新数据库的支持，请实现 `JdbcChatMemoryRepositoryDialect` 接口，并提供用于选择、插入和删除消息的 SQL。
然后，你可以将自定义方言传递给仓库构建器。

```java
ChatMemoryRepository chatMemoryRepository = JdbcChatMemoryRepository.builder()
    .jdbcTemplate(jdbcTemplate)
    .dialect(new MyCustomDbDialect())
    .build();
```

## CassandraChatMemoryRepository {#_cassandrachatmemoryrepository}

`CassandraChatMemoryRepository` 使用 Apache Cassandra 存储消息。
它适用于需要持久化存储对话记忆的应用程序，特别是在可用性、持久性、扩展性以及利用生存时间 (TTL) 功能方面具有优势。

`CassandraChatMemoryRepository` 具有时序架构，记录所有过往的对话窗口，对于监管和审计很有价值。
建议将生存时间设置为某个值，例如三年。

消息按时间戳升序检索（从最旧到最新），这是大型语言模型对话历史所期望的格式。

要使用 `CassandraChatMemoryRepository`，首先将依赖项添加到你的项目中：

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

Spring AI 为 `CassandraChatMemoryRepository` 提供了自动配置，你可以直接在应用程序中使用它。

```java
@Autowired
CassandraChatMemoryRepository chatMemoryRepository;

ChatMemory chatMemory = MessageWindowChatMemory.builder()
    .chatMemoryRepository(chatMemoryRepository)
    .maxMessages(10)
    .build();
```

如果你更愿意手动创建 `CassandraChatMemoryRepository`，可以通过提供一个 `CassandraChatMemoryRepositoryConfig` 实例来实现：

```java
ChatMemoryRepository chatMemoryRepository = CassandraChatMemoryRepository
    .create(CassandraChatMemoryRepositoryConfig.builder().withCqlSession(cqlSession).build());

ChatMemory chatMemory = MessageWindowChatMemory.builder()
    .chatMemoryRepository(chatMemoryRepository)
    .maxMessages(10)
    .build();
```

### 配置属性 {#_configuration_properties_2}

<table>
<tbody>
<tr>
<td>

属性

</td>
<td>

说明

</td>
<td>

默认值

</td>
</tr>
<tr>
<td>

`spring.cassandra.contact-points`

</td>
<td>

用于启动集群发现的主机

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

要连接的 Cassandra 原生协议端口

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

要连接的 Cassandra 数据中心

</td>
<td>

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.cassandra.time-to-live`

</td>
<td>

写入 Cassandra 的消息的生存时间 (TTL)，表示为 `Duration`（例如 `1095d`）

</td>
<td>

*永不过期*

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.cassandra.keyspace`

</td>
<td>

Cassandra 键空间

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

存储消息的 Cassandra 列名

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

Cassandra 表名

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

是否在启动时初始化架构。

</td>
<td>

`true`

</td>
</tr>
</tbody>
</table>

### 架构初始化 {#_schema_initialization_2}

自动配置将自动创建 `ai_chat_memory` 表。

你可以通过将属性 `spring.ai.chat.memory.repository.cassandra.initialize-schema` 设置为 `false` 来禁用架构初始化。

::: warning
**`CassandraChatMemoryRepository` 不支持工具调用消息。**
包含工具调用的 `AssistantMessage` 实例以及 `ToolResponseMessage` 实例在保存时会被静默过滤掉，且不会出现在检索到的对话历史中。
如果你的应用程序使用了工具调用，请使用 [会话记忆 (Session Memory)](../../memory/session/index.md) 以及 [JDBC 会话仓库](./session-jdbc.md)，它会持久化所有消息类型。
:::

## Neo4j ChatMemoryRepository {#_neo4j_chatmemoryrepository}

`Neo4jChatMemoryRepository` 是一个内置实现，它使用 Neo4j 将对话消息作为节点和关系存储在属性图数据库中。
它适用于希望利用 Neo4j 图能力进行对话记忆持久化的应用程序。

消息按消息索引升序检索（从最旧到最新），这是大型语言模型对话历史所期望的格式。

首先，将以下依赖项添加到你的项目中：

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

Spring AI 为 `Neo4jChatMemoryRepository` 提供了自动配置，你可以直接在应用程序中使用它。

```java
@Autowired
Neo4jChatMemoryRepository chatMemoryRepository;

ChatMemory chatMemory = MessageWindowChatMemory.builder()
    .chatMemoryRepository(chatMemoryRepository)
    .maxMessages(10)
    .build();
```

如果你更愿意手动创建 `Neo4jChatMemoryRepository`，可以通过提供使用 Neo4j `Driver` 实例构建的 `Neo4jChatMemoryRepositoryConfig` 来实现：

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

### 配置属性 {#_configuration_properties_3}

<table>
<tbody>
<tr>
<td>

属性

</td>
<td>

说明

</td>
<td>

默认值

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.neo4j.session-label`

</td>
<td>

存储对话会话的节点标签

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

存储消息的节点标签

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

存储工具调用的节点标签（例如在 Assistant 消息中）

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

存储消息元数据的节点标签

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

存储工具响应的节点标签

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

存储与消息关联的媒体资源的节点标签

</td>
<td>

`Media`

</td>
</tr>
</tbody>
</table>

::: info
标签值必须是有效的 Neo4j 标识符：它们必须以字母或下划线开头，并且仅包含字母、数字或下划线。
提供不符合这些要求的值将导致应用程序在启动时抛出 `IllegalArgumentException`。
:::

### 索引初始化 {#_index_initialization}

Neo4j 仓库将自动确保为对话 ID 和消息索引创建索引，以优化性能。
如果你使用了自定义标签，也会为这些标签创建索引。
无需进行架构初始化，但应确保你的应用程序可以访问 Neo4j 实例。

## CosmosDBChatMemoryRepository {#_cosmosdbchatmemoryrepository}

`CosmosDBChatMemoryRepository` 对话记忆仓库支持作为一个外部模块提供，由 Azure Cosmos DB 团队维护。
更多信息请参阅[相关文档](https://azurecosmosdb.github.io/spring-ai/docs/chat-memory.html)。

## MongoChatMemoryRepository {#_mongochatmemoryrepository}

`MongoChatMemoryRepository` 是一个内置实现，它使用 MongoDB 存储消息。
它适用于需要灵活的面向文档数据库来进行对话记忆持久化的应用程序。

消息按时间戳升序检索（从最旧到最新），这是大型语言模型对话历史所期望的格式。
这种排序在所有对话记忆仓库实现中都是一致的。

::: warning
**`MongoChatMemoryRepository` 不支持工具调用消息。**
包含工具调用的 `AssistantMessage` 实例以及 `ToolResponseMessage` 实例在保存时会被静默过滤掉，且不会出现在检索到的对话历史中。
如果你的应用程序使用了工具调用，请使用 [会话记忆 (Session Memory)](../../memory/session/index.md) 以及 [JDBC 会话仓库](./session-jdbc.md)，它会持久化所有消息类型。
:::

首先，将以下依赖项添加到你的项目中：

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

Spring AI 为 `MongoChatMemoryRepository` 提供了自动配置，你可以直接在应用程序中使用它。

```java
@Autowired
MongoChatMemoryRepository chatMemoryRepository;

ChatMemory chatMemory = MessageWindowChatMemory.builder()
    .chatMemoryRepository(chatMemoryRepository)
    .maxMessages(10)
    .build();
```

如果你更愿意手动创建 `MongoChatMemoryRepository`，可以通过提供一个 `MongoTemplate` 实例来实现：

```java
ChatMemoryRepository chatMemoryRepository = MongoChatMemoryRepository.builder()
    .mongoTemplate(mongoTemplate)
    .build();

ChatMemory chatMemory = MessageWindowChatMemory.builder()
    .chatMemoryRepository(chatMemoryRepository)
    .maxMessages(10)
    .build();
```

### 配置属性 {#_configuration_properties_4}

<table>
<tbody>
<tr>
<td>

属性

</td>
<td>

说明

</td>
<td>

默认值

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.mongo.create-indices`

</td>
<td>

是否在启动时创建索引。更改 TTL 值将删除 TTL 索引并重新创建。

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

写入 MongoDB 的消息的生存时间 (TTL)，表示为 `Duration`（例如 `30d`）。它仅通过 TTL 索引生效，因此需要 `create-indices=true`。`0` 表示无限期存储消息。

</td>
<td>

`0`

</td>
</tr>
</tbody>
</table>

### 集合初始化 {#_collection_initialization}

消息存储在 `ai_chat_memory` 集合中，MongoDB 会在首次写入时创建该集合。
当配置 `spring.ai.chat.memory.repository.mongo.create-indices=true` 时，自动配置会在启动时在 `conversationId` 和 `timestamp` 上创建索引，并在设置了 `ttl` 时在 `timestamp` 上创建 TTL 索引。

## RedisChatMemoryRepository {#_redischatmemoryrepository}

::: warning
`RedisChatMemoryRepository`、`AdvancedRedisChatMemoryRepository` 及其自动配置自 2.1.0 起已被弃用，并将于 3.0.0 中移除。
目前尚无针对 Redis 的会话存储；计划在 3.0.0 移除该模块之前推出。
:::

`RedisChatMemoryRepository` 是一个内置实现，它使用 Redis Stack（结合 Redis Query Engine 和 RedisJSON）来存储对话消息。
它适用于需要高性能、低延迟对话记忆持久化，并具有可选 TTL（生存时间）支持和高级查询功能的应用程序。

该仓库将消息存储为 JSON 文档，并创建搜索索引以实现高效查询。
它还通过 `AdvancedRedisChatMemoryRepository` 接口提供扩展的查询功能，用于按内容、类型、时间范围和元数据搜索消息。

消息按时间戳升序检索（从最旧到最新），这是大型语言模型对话历史所期望的格式。

首先，将以下依赖项添加到你的项目中：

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

Spring AI 为 `RedisChatMemoryRepository` 提供了自动配置，你可以直接在应用程序中使用它。

```java
@Autowired
RedisChatMemoryRepository chatMemoryRepository;

ChatMemory chatMemory = MessageWindowChatMemory.builder()
    .chatMemoryRepository(chatMemoryRepository)
    .maxMessages(10)
    .build();
```

如果你更愿意手动创建 `RedisChatMemoryRepository`，可以通过提供一个 `RedisClient` 客户端来实现：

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

### 配置属性 {#_configuration_properties_5}

<table>
<tbody>
<tr>
<td>

属性

</td>
<td>

说明

</td>
<td>

默认值

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.redis.host`

</td>
<td>

Redis 服务器主机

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

Redis 服务器端口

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

Redis ACL 用户名

</td>
<td>

*无*

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.redis.password`

</td>
<td>

Redis 服务器密码

</td>
<td>

*无*

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.redis.index-name`

</td>
<td>

Redis 搜索索引的名称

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

对话记忆条目的键前缀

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

对话记忆条目的生存时间（例如 `24h`、`30d`）

</td>
<td>

*永不过期*

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.redis.initialize-schema`

</td>
<td>

是否在启动时初始化 Redis 架构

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

要返回的最大对话 ID 数量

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

每个对话返回的最大消息数量

</td>
<td>

`1000`

</td>
</tr>
</tbody>
</table>

### 高级查询 {#_advanced_querying}

`RedisChatMemoryRepository` 还实现了 `AdvancedRedisChatMemoryRepository`，它提供了扩展查询功能：

```java
// 强制转换以访问高级功能
AdvancedRedisChatMemoryRepository advancedRepo = (AdvancedRedisChatMemoryRepository) chatMemoryRepository;

// 跨所有对话按类型查找消息
List<MessageWithConversation> userMessages = advancedRepo.findByType(MessageType.USER, 100);

// 查找包含特定内容的消息
List<MessageWithConversation> results = advancedRepo.findByContent("Spring AI", 50);

// 查找时间范围内的消息
List<MessageWithConversation> recentMessages = advancedRepo.findByTimeRange(
    conversationId,
    Instant.now().minus(Duration.ofHours(1)),
    Instant.now(),
    100
);

// 按元数据查找消息
List<MessageWithConversation> priorityMessages = advancedRepo.findByMetadata("priority", "high", 50);

// 执行自定义 Redis 查询
List<MessageWithConversation> customResults = advancedRepo.executeQuery("@type:USER @content:Redis", 100);
```

### 元数据字段索引 {#_metadata_field_indexing}

为了对自定义元数据字段进行高效查询，你可以配置元数据字段定义：

```properties
spring.ai.chat.memory.repository.redis.metadata-fields[0].name=priority
spring.ai.chat.memory.repository.redis.metadata-fields[0].type=tag
spring.ai.chat.memory.repository.redis.metadata-fields[1].name=score
spring.ai.chat.memory.repository.redis.metadata-fields[1].type=numeric
spring.ai.chat.memory.repository.redis.metadata-fields[2].name=category
spring.ai.chat.memory.repository.redis.metadata-fields[2].type=tag
```

支持的字段类型为：`tag`（用于精确匹配筛选）、`text`（用于全文搜索）和 `numeric`（用于范围查询）。

### 架构初始化 {#_schema_initialization_3}

如果 Redis 搜索索引尚不存在，自动配置将在启动时自动创建它。
你可以通过设置 `spring.ai.chat.memory.repository.redis.initialize-schema=false` 来禁用此行为。

### 要求 {#_requirements}

- Redis Stack 7.0 或更高版本（包含 Redis Query Engine 和 RedisJSON 模块）
- Jedis 客户端库（作为依赖项包含）