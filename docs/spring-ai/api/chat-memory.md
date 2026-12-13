# 对话记忆（Chat Memory）

::: warning
`ChatMemory` API、其仓库、`MessageChatMemoryAdvisor` 以及它们的自动配置自 2.1.0 起已弃用，并将在 3.0.0 中移除。
请改用[会话记忆（Session Memory）](./session.md)；[迁移到会话记忆](#chat-memory-migration)提供了两者之间的对应关系映射。
适用于 Cassandra、Neo4j、MongoDB 和 Redis 的会话存储，以及适用于 HSQLDB、Oracle 和 SQLite 的会话方言计划在 3.0.0 移除废弃模块之前推出。
`VectorStoreChatMemoryAdvisor` 未被弃用。
:::

大型语言模型 (LLM) 是无状态的，这意味着它们不会保留先前交互的信息。当您希望在多次交互中保持上下文或状态时，这可能会成为一种限制。为了解决这个问题，Spring AI 提供了对话记忆功能，允许您在与 LLM 的多次交互中存储和检索信息。

`ChatMemory` 抽象允许您实现各种类型的记忆以支持不同的用例。消息的底层存储由 `ChatMemoryRepository` 处理，其唯一职责是存储和检索消息。由 `ChatMemory` 的实现来决定保留哪些消息以及何时移除它们。策略示例包括保留最近 N 条消息、在特定时间段内保留消息或在特定令牌限制内保留消息。

在选择记忆类型之前，必须了解对话记忆（Chat Memory）与对话历史（Chat History）之间的区别。

- **对话记忆 (Chat Memory)**：大型语言模型在整个对话过程中保留并用于保持上下文感知的认知信息。
- **对话历史 (Chat History)**：完整的对话历史记录，包括用户与模型之间交换的所有消息。

`ChatMemory` 抽象旨在管理*对话记忆*。它允许您存储和检索与当前对话上下文相关的消息。但是，它并不是存储*对话历史*的最佳选择。如果您需要保留所有已交换消息的完整记录，应考虑使用不同的方法，例如依赖 Spring Data 来高效存储和检索完整的对话历史。

## 快速入门 {#_quick_start}

Spring AI 会自动配置一个可以在应用程序中直接使用的 `ChatMemory` Bean。默认情况下，它使用内存仓库来存储消息 (`InMemoryChatMemoryRepository`)，并使用 `MessageWindowChatMemory` 实现来管理对话历史。如果已经配置了其他仓库（例如 Cassandra、JDBC 或 Neo4j），Spring AI 将改用该仓库。

```java
@Autowired
ChatMemory chatMemory;
```

以下各节将进一步介绍 Spring AI 中可用的不同记忆类型和仓库。

## 使用对话 ID {#_working_with_conversation_ids}

每个对话记忆操作都以对话 ID 为键。
`ChatMemory` 和 `ChatMemoryRepository` 抽象使用此标识符来决定要读取、追加或删除哪个对话，并且必须始终显式提供该标识符。

对话 ID 是唯一限定对话作用域的要素。
存储和检索消息严格对应所提供的对话 ID，因此选择如何分配这些 ID 决定了交互是被归纳在一起还是相互隔开。

在多用户应用程序中，请确保对话 ID 在每个用户之间唯一（如果一个用户可以有多个对话，则在每个对话之间也要唯一），以便每个用户的消息都保留在他们自己的对话中。
一种常见的方法是在服务器端根据当前用户或会话派生 ID，而不是使用固定值或共享值：

```java
// 根据当前用户/会话构建对话 ID，以便每个用户的消息都保留在他们自己的对话中。
String conversationId = currentUser.getId() + ":" + httpSession.getId();

chatClient.prompt()
    .user(userInput)
    .advisors(a -> a.param(ChatMemory.CONVERSATION_ID, conversationId))
    .call()
    .content();
```

随着应用程序规模的扩大，以下做法有助于保持对话的组织性：

- 为每个用户分配独立的对话 ID；当单个用户可以拥有多个对话时，为每个对话分配独立的 ID。
- 在服务器端从用户或会话派生对话 ID，而不是跨用户复用固定值。
- 在列出或删除对话时，针对属于当前用户的对话 ID 进行操作，而不是跨所有对话 ID。

## 记忆类型 {#_memory_types}

`ChatMemory` 抽象允许您实现各种类型的记忆以适应不同的用例。记忆类型的选择会显著影响应用程序的性能和行为。本节介绍 Spring AI 提供的内置记忆类型及其特性。

### 消息窗口对话记忆 {#_message_window_chat_memory}

`MessageWindowChatMemory` 维护一个滑动消息窗口，最大容量达到指定的最大大小。当消息数量超过最大值时，较旧的消息将被逐出，同时始终保留 `SystemMessage` 实例。默认窗口大小为 20 条消息。

```java
MessageWindowChatMemory memory = MessageWindowChatMemory.builder()
    .maxMessages(10)
    .build();
```

这是 Spring AI 用于自动配置 `ChatMemory` Bean 的默认消息类型。

#### 轮次边界逐出 {#_turn_boundary_eviction}

当需要逐出时，`MessageWindowChatMemory` 始终移除完整的轮次，而不是在中途截断。一个*轮次（turn）*始于 `UserMessage`，包括所有后续的助手回复、工具调用和工具响应，直到下一个 `UserMessage` 为止。如果原始逐出点落在非用户消息上（例如，工具调用交互中间的助手回复），则截断点会向前推进到下一个 `UserMessage`，从而使保留的窗口始终从完整的轮次开始。

这意味着 `maxMessages` 是存储消息数量的*上限*——当需要对齐以寻找下一个轮次边界时，实际数量可能会略低。

::: info
如果 `maxMessages` 小于单个完整轮次（例如，超出窗口大小的多步骤工具调用交互），则可能会逐出所有非系统消息，直到添加新的 `UserMessage`。请将 `maxMessages` 的大小设置得足够大，以容纳用例中至少一个具有代表性的轮次。
:::

## 记忆存储 {#_memory_storage}

Spring AI 提供了用于存储对话记忆的 `ChatMemoryRepository` 抽象。本节介绍 Spring AI 提供的内置仓库以及如何使用它们，但如果需要，您也可以实现自己的仓库。

### 内存仓库 {#_in_memory_repository}

`InMemoryChatMemoryRepository` 使用 `ConcurrentHashMap` 将消息存储在内存中。

默认情况下，如果没有配置其他仓库，Spring AI 会自动配置一个 `InMemoryChatMemoryRepository` 类型的 `ChatMemoryRepository` Bean，您可以直接在应用程序中使用它。

```java
@Autowired
ChatMemoryRepository chatMemoryRepository;
```

如果您更倾向于手动创建 `InMemoryChatMemoryRepository`，可以按如下方式进行：

```java
ChatMemoryRepository repository = new InMemoryChatMemoryRepository();
```

### JdbcChatMemoryRepository {#_jdbcchatmemoryrepository}

`JdbcChatMemoryRepository` 是一个内置实现，使用 JDBC 将消息存储在关系数据库中。它开箱即用地支持多种数据库，适用于需要持久存储对话记忆的应用程序。

消息按升序（从旧到新）检索，这是 LLM 对话历史的预期格式。顺序由记录每条消息在其对话中位置的 `sequence_id` 列维护。每条消息还会存储一个创建时间戳 `timestamp`，作为 `java.time.Instant` 暴露在消息元数据的 `JdbcChatMemoryRepository.CONVERSATION_TS` 键下，以便应用程序显示消息的创建时间。

::: warning
**`JdbcChatMemoryRepository` 不支持工具调用消息。**
包含工具调用的 `AssistantMessage` 实例和 `ToolResponseMessage` 实例在保存时会被静默过滤掉，不会出现在检索到的对话历史中。
如果您的应用程序使用工具调用，请改用[会话记忆](./session.md)搭配 [JDBC 会话仓库](./session/jdbc.md)，它支持持久化所有消息类型。
:::

首先，将以下依赖项添加到您的项目中：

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

Spring AI 为 `JdbcChatMemoryRepository` 提供了自动配置，您可以直接在应用程序中使用它。

```java
@Autowired
JdbcChatMemoryRepository chatMemoryRepository;

ChatMemory chatMemory = MessageWindowChatMemory.builder()
    .chatMemoryRepository(chatMemoryRepository)
    .maxMessages(10)
    .build();
```

如果您更倾向于手动创建 `JdbcChatMemoryRepository`，可以通过提供 `JdbcTemplate` 实例和 `JdbcChatMemoryRepositoryDialect` 来实现：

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

#### 读取消息时间戳 {#_reading_message_timestamps}

存储的每条消息都会记录其创建时间。时间戳作为 `java.time.Instant` 存在于消息元数据的 `JdbcChatMemoryRepository.CONVERSATION_TS` 键下，这在 UI 中显示消息时间时非常有用：

```java
List<Message> messages = chatMemory.get(conversationId);
for (Message message : messages) {
    Instant createdAt = (Instant) message.getMetadata().get(JdbcChatMemoryRepository.CONVERSATION_TS);
}
```

重新保存对话时时间戳会予以保留，因此消息在对话的整个生命周期内都将保持其最初的创建时间。

#### 支持的数据库与方言抽象 {#_supported_databases_and_dialect_abstraction}

Spring AI 通过方言抽象支持多种关系数据库。开箱即用支持以下数据库：

- PostgreSQL
- MySQL / MariaDB
- SQL Server
- HSQLDB
- Oracle Database

使用 `JdbcChatMemoryRepositoryDialect.from(DataSource)` 时，可以从 JDBC URL 自动检测正确的方言。您可以通过实现 `JdbcChatMemoryRepositoryDialect` 接口来扩展对其他数据库的支持。

#### 配置属性 {#_configuration_properties}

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

如果使用了 @@platform@@ 占位符，用于初始化脚本中的平台名称。

</td>
<td>

*自动检测*

</td>
</tr>
</tbody>
</table>

#### 架构初始化 {#_schema_initialization}

自动配置将在启动时针对您的数据库使用供应商专用的 SQL 脚本自动创建 `SPRING_AI_CHAT_MEMORY` 表。默认情况下，架构初始化仅对嵌入式数据库（H2、HSQL、Derby 等）运行。

::: info
从 2.0.0 开始，架构添加了一个决定消息顺序的 `sequence_id` 列，与现有的 `timestamp` 列（现在通过消息元数据暴露）并存。升级现有应用程序需要添加此新列；有关迁移步骤，请参阅[升级说明](../upgrade-notes.md)。
:::

您可以使用 `spring.ai.chat.memory.repository.jdbc.initialize-schema` 属性控制架构初始化：

```properties
spring.ai.chat.memory.repository.jdbc.initialize-schema=embedded # 仅适用于嵌入式数据库（默认）
spring.ai.chat.memory.repository.jdbc.initialize-schema=always   # 始终初始化
spring.ai.chat.memory.repository.jdbc.initialize-schema=never    # 从不初始化（配合 Flyway/Liquibase 时很有用）
```

若要覆盖架构脚本位置，请使用：

```properties
spring.ai.chat.memory.repository.jdbc.schema=classpath:/custom/path/schema-mysql.sql
```

#### 扩展方言 {#_extending_dialects}

要添加对新数据库的支持，请实现 `JdbcChatMemoryRepositoryDialect` 接口，并提供用于查询、插入和删除消息的 SQL。然后，您可以将自定义方言传递给仓库构建器。

```java
ChatMemoryRepository chatMemoryRepository = JdbcChatMemoryRepository.builder()
    .jdbcTemplate(jdbcTemplate)
    .dialect(new MyCustomDbDialect())
    .build();
```

### CassandraChatMemoryRepository {#_cassandrachatmemoryrepository}

`CassandraChatMemoryRepository` 使用 Apache Cassandra 存储消息。它适用于需要持久存储对话记忆的应用程序，特别是在可用性、持久性、扩展性以及利用生存时间 (TTL) 功能方面表现出色。

`CassandraChatMemoryRepository` 具有时序架构，保留所有以往对话窗口的记录，对于监管和审计很有价值。建议将生存时间设置为某个值，例如三年。

消息按时间戳升序（从旧到新）检索，这是 LLM 对话历史的预期格式。

要使用 `CassandraChatMemoryRepository`，首先将依赖项添加到您的项目中：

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

Spring AI 为 `CassandraChatMemoryRepository` 提供了自动配置，您可以直接在应用程序中使用它。

```java
@Autowired
CassandraChatMemoryRepository chatMemoryRepository;

ChatMemory chatMemory = MessageWindowChatMemory.builder()
    .chatMemoryRepository(chatMemoryRepository)
    .maxMessages(10)
    .build();
```

如果您更倾向于手动创建 `CassandraChatMemoryRepository`，可以通过提供 `CassandraChatMemoryRepositoryConfig` 实例来实现：

```java
ChatMemoryRepository chatMemoryRepository = CassandraChatMemoryRepository
    .create(CassandraChatMemoryRepositoryConfig.builder().withCqlSession(cqlSession));

ChatMemory chatMemory = MessageWindowChatMemory.builder()
    .chatMemoryRepository(chatMemoryRepository)
    .maxMessages(10)
    .build();
```

#### 配置属性 {#_configuration_properties_2}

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

`spring.cassandra.contactPoints`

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

`spring.cassandra.localDatacenter`

</td>
<td>

要连接的 Cassandra 数据中心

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

写入 Cassandra 的消息的生存时间 (TTL)

</td>
<td>

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.cassandra.keyspace`

</td>
<td>

Cassandra 键空间 (keyspace)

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

消息对应的 Cassandra 列名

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

Cassandra 表名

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

是否在启动时初始化架构。

</td>
<td>

`true`

</td>
</tr>
</tbody>
</table>

#### 架构初始化 {#_schema_initialization_2}

自动配置将自动创建 `ai_chat_memory` 表。

您可以通过将属性 `spring.ai.chat.memory.repository.cassandra.initialize-schema` 设置为 `false` 来禁用架构初始化。

::: warning
**`CassandraChatMemoryRepository` 不支持工具调用消息。**
包含工具调用的 `AssistantMessage` 实例和 `ToolResponseMessage` 实例在保存时会被静默过滤掉，不会出现在检索到的对话历史中。
如果您的应用程序使用工具调用，请改用[会话记忆](./session.md)搭配 [JDBC 会话仓库](./session/jdbc.md)，它支持持久化所有消息类型。
:::

### Neo4j ChatMemoryRepository {#_neo4j_chatmemoryrepository}

`Neo4jChatMemoryRepository` 是一个内置实现，使用 Neo4j 将对话消息作为节点和关系存储在属性图数据库中。它适用于希望利用 Neo4j 图数据库功能来实现对话记忆持久化的应用程序。

消息按消息索引升序（从旧到新）检索，这是 LLM 对话历史的预期格式。

首先，将以下依赖项添加到您的项目中：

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

Spring AI 为 `Neo4jChatMemoryRepository` 提供了自动配置，您可以直接在应用程序中使用它。

```java
@Autowired
Neo4jChatMemoryRepository chatMemoryRepository;

ChatMemory chatMemory = MessageWindowChatMemory.builder()
    .chatMemoryRepository(chatMemoryRepository)
    .maxMessages(10)
    .build();
```

如果您更倾向于手动创建 `Neo4jChatMemoryRepository`，可以通过提供 Neo4j `Driver` 实例来实现：

```java
ChatMemoryRepository chatMemoryRepository = Neo4jChatMemoryRepository.builder()
    .driver(driver)
    .build();

ChatMemory chatMemory = MessageWindowChatMemory.builder()
    .chatMemoryRepository(chatMemoryRepository)
    .maxMessages(10)
    .build();
```

#### 配置属性 {#_configuration_properties_3}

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

存储工具调用的节点标签（例如助手消息中的工具调用）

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

存储与消息关联的媒体的节点标签

</td>
<td>

`Media`

</td>
</tr>
</tbody>
</table>

::: info
标签值必须是有效的 Neo4j 标识符：必须以字母或下划线开头，并且仅包含字母、数字或下划线。
提供不满足这些要求的值将导致在应用程序启动时抛出 `IllegalArgumentException`。
:::

#### 索引初始化 {#_index_initialization}

Neo4j 仓库将自动确保为对话 ID 和消息索引创建索引，以优化性能。如果使用自定义标签，也会为这些标签创建索引。不需要进行架构初始化，但您应确保应用程序能够访问 Neo4j 实例。

### CosmosDBChatMemoryRepository {#_cosmosdbchatmemoryrepository}

`CosmosDBChatMemoryRepository` 对话记忆仓库支持作为一个由 Azure Cosmos DB 团队维护的外部模块提供。有关更多信息，请参阅[相关文档](https://azurecosmosdb.github.io/spring-ai/docs/chat-memory.html)。

### MongoChatMemoryRepository {#_mongochatmemoryrepository}

`MongoChatMemoryRepository` 是一个内置实现，使用 MongoDB 来存储消息。它适用于需要灵活的面向文档数据库来进行对话记忆持久化的应用程序。

消息按时间戳升序（从旧到新）检索，这是 LLM 对话历史的预期格式。该排序在所有对话记忆仓库实现中均保持一致。

::: warning
**`MongoChatMemoryRepository` 不支持工具调用消息。**
包含工具调用的 `AssistantMessage` 实例和 `ToolResponseMessage` 实例在保存时会被静默过滤掉，不会出现在检索到的对话历史中。
如果您的应用程序使用工具调用，请改用[会话记忆](./session.md)搭配 [JDBC 会话仓库](./session/jdbc.md)，它支持持久化所有消息类型。
:::

首先，将以下依赖项添加到您的项目中：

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

Spring AI 为 `MongoChatMemoryRepository` 提供了自动配置，您可以直接在应用程序中使用它。

```java
@Autowired
MongoChatMemoryRepository chatMemoryRepository;

ChatMemory chatMemory = MessageWindowChatMemory.builder()
    .chatMemoryRepository(chatMemoryRepository)
    .maxMessages(10)
    .build();
```

如果您更倾向于手动创建 `MongoChatMemoryRepository`，可以通过提供 `MongoTemplate` 实例来实现：

```java
ChatMemoryRepository chatMemoryRepository = MongoChatMemoryRepository.builder()
    .mongoTemplate(mongoTemplate)
    .build();

ChatMemory chatMemory = MessageWindowChatMemory.builder()
    .chatMemoryRepository(chatMemoryRepository)
    .maxMessages(10)
    .build();
```

#### 配置属性 {#_configuration_properties_4}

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

是否在启动时自动创建或重新创建索引。注意：更改 TTL 值将删除 TTL 索引并重新创建它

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

写入 MongoDB 的消息的生存时间 (TTL)，以秒为单位。如果未设置，消息将无限期存储。

</td>
<td>

`0`

</td>
</tr>
</tbody>
</table>

#### 集合初始化 {#_collection_initialization}

如果集合尚不存在，自动配置将在启动时自动创建 `ai_chat_memory` 集合。

### RedisChatMemoryRepository {#_redischatmemoryrepository}

`RedisChatMemoryRepository` 是一个内置实现，使用 Redis Stack（配备 Redis Query Engine 和 RedisJSON）来存储对话消息。
它适用于需要高性能、低延迟的对话记忆持久化，并具有可选 TTL（生存时间）支持和高级查询功能的应用程序。

该仓库将消息存储为 JSON 文档，并创建搜索索引以实现高效查询。
它还通过 `AdvancedRedisChatMemoryRepository` 接口提供扩展查询功能，支持按内容、类型、时间范围和元数据搜索消息。

消息按时间戳升序（从旧到新）检索，这是 LLM 对话历史的预期格式。

首先，将以下依赖项添加到您的项目中：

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

Spring AI 为 `RedisChatMemoryRepository` 提供了自动配置，您可以直接在应用程序中使用它。

```java
@Autowired
RedisChatMemoryRepository chatMemoryRepository;

ChatMemory chatMemory = MessageWindowChatMemory.builder()
    .chatMemoryRepository(chatMemoryRepository)
    .maxMessages(10)
    .build();
```

如果您更倾向于手动创建 `RedisChatMemoryRepository`，可以通过提供 `RedisClient` 客户端来实现：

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

#### 配置属性 {#_configuration_properties_5}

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

返回的最大对话 ID 数量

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

#### 高级查询 {#_advanced_querying}

`RedisChatMemoryRepository` 还实现了 `AdvancedRedisChatMemoryRepository`，提供扩展的查询能力：

```java
// 强转以访问高级功能
AdvancedRedisChatMemoryRepository advancedRepo = (AdvancedRedisChatMemoryRepository) chatMemoryRepository;

// 跨所有对话按类型查找消息
List<MessageWithConversation> userMessages = advancedRepo.findByType(MessageType.USER, 100);

// 查找包含特定内容的消息
List<MessageWithConversation> results = advancedRepo.findByContent("Spring AI", 50);

// 查找指定时间范围内的消息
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

#### 元数据字段索引 {#_metadata_field_indexing}

为了在自定义元数据字段上启用高效查询，您可以配置元数据字段定义：

```properties
spring.ai.chat.memory.repository.redis.metadata-fields[0].name=priority
spring.ai.chat.memory.repository.redis.metadata-fields[0].type=tag
spring.ai.chat.memory.repository.redis.metadata-fields[1].name=score
spring.ai.chat.memory.repository.redis.metadata-fields[1].type=numeric
spring.ai.chat.memory.repository.redis.metadata-fields[2].name=category
spring.ai.chat.memory.repository.redis.metadata-fields[2].type=tag
```

支持的字段类型为：`tag`（用于精确匹配过滤）、`text`（用于全文搜索）和 `numeric`（用于范围查询）。

#### 架构初始化 {#_schema_initialization_3}

如果 Redis 搜索索引尚不存在，自动配置将在启动时自动创建它。
您可以通过设置 `spring.ai.chat.memory.repository.redis.initialize-schema=false` 来禁用此行为。

#### 环境要求 {#_requirements}

- Redis Stack 7.0 或更高版本（包含 Redis Query Engine 和 RedisJSON 模块）
- Jedis 客户端库（作为依赖项包含）

## Chat Client 中的记忆 {#_memory_in_chat_client}

使用 ChatClient API 时，您可以提供 `ChatMemory` 实现以在多次交互中维护对话上下文。

Spring AI 提供了一些内置 Advisor，您可以根据需要使用它们来配置 `ChatClient` 的记忆行为。

::: warning
目前，在执行工具调用时与大型语言模型交换的中间消息不会存储在记忆中。这是当前实现的一个限制，将在未来版本中予以解决。如果需要存储这些消息，请参阅[用户受控的工具执行](./tools.md#user-controlled-tool-execution)的说明。
:::

- `MessageChatMemoryAdvisor`。该 Advisor 使用提供的 `ChatMemory` 实现来管理对话记忆。在每次交互时，它会从记忆中检索对话历史，并将其作为消息集合包含在提示词（Prompt）中。
- `VectorStoreChatMemoryAdvisor`。该 Advisor 使用提供的 `VectorStore` 实现来管理对话记忆。在每次交互时，它会从向量存储中检索对话历史，并将其作为纯文本追加到系统消息中。

例如，如果您想将 `MessageWindowChatMemory` 与 `MessageChatMemoryAdvisor` 一起使用，可以按如下方式进行配置：

```java
ChatMemory chatMemory = MessageWindowChatMemory.builder().build();

ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory).build())
    .build();
```

在调用 `ChatClient` 时，记忆将由 `MessageChatMemoryAdvisor` 自动管理。对话历史将根据指定的对话 ID 从记忆中检索。

::: warning
`ChatMemory.CONVERSATION_ID` 参数对于所有记忆 Advisor 都是**必需**的。省略此参数的调用将在运行时抛出 `IllegalArgumentException`。没有默认的对话 ID。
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

#### 自定义模板 {#_custom_template}

`VectorStoreChatMemoryAdvisor` 使用默认模板通过检索到的对话记忆来增强系统消息。您可以通过 `.promptTemplate()` 构建器方法提供自己的 `PromptTemplate` 对象来自定义此行为。

::: info
此处提供的 `PromptTemplate` 用于自定义 Advisor 如何将检索到的记忆与系统消息合并。这与在 `ChatClient` 本身配置 `TemplateRenderer`（使用 `.templateRenderer()`）不同，后者影响在 Advisor 运行**之前**对初始用户/系统提示词内容的渲染。有关客户端级模板渲染的更多详细信息，请参阅 [ChatClient Prompt 模板](./chatclient.md#_prompt_templates)。
:::

自定义 `PromptTemplate` 可以使用任何 `TemplateRenderer` 实现（默认情况下，它使用基于 [StringTemplate](https://www.stringtemplate.org/) 引擎的 `StPromptTemplate`）。重要的要求是模板必须包含以下两个占位符：

- `instructions` 占位符，用于接收原始系统消息。
- `long_term_memory` 占位符，用于接收检索到的对话记忆。

## Chat Model 中的记忆 {#_memory_in_chat_model}

如果您直接使用 `ChatModel` 而不是 `ChatClient`，可以显式管理记忆：

```java
// 创建一个记忆实例
ChatMemory chatMemory = MessageWindowChatMemory.builder().build();
String conversationId = "007";

// 第一次交互
UserMessage userMessage1 = new UserMessage("My name is James Bond");
chatMemory.add(conversationId, userMessage1);
ChatResponse response1 = chatModel.call(new Prompt(chatMemory.get(conversationId)));
chatMemory.add(conversationId, response1.getResult().getOutput());

// 第二次交互
UserMessage userMessage2 = new UserMessage("What is my name?");
chatMemory.add(conversationId, userMessage2);
ChatResponse response2 = chatModel.call(new Prompt(chatMemory.get(conversationId)));
chatMemory.add(conversationId, response2.getResult().getOutput());

// 响应将包含 "James Bond"
```

## 迁移到会话记忆 {#chat-memory-migration}

[会话记忆（Session Memory）](./session.md)取代了 `ChatMemory` API。
会话将对话作为仅追加的事件日志进行保留，并且提示词是根据该日志的视图构建的，因此窗口截取或压紧（compaction）操作永远不会丢失说过的内容，也不会拆分轮次。

| 对话记忆 (Chat memory) | 会话记忆 (Session memory) |
| --- | --- |
| `MessageChatMemoryAdvisor.builder(chatMemory)` | `SessionAdvisors.builder(sessionService)`，来自 `spring-ai-session-advisor` |
| `ChatMemory.CONVERSATION_ID` | `MemoryAdvisor.CONVERSATION_ID`，相同的键，或者使用 `SessionAdvisors.session(conversationId)` |
| `MessageWindowChatMemory`、`maxMessages` | 记忆 Advisor 上的窗口、`EventFilter.lastN`，或[压紧 (compaction)](./session/compaction.md) |
| `chatMemory.get(id)`、`add(id, messages)`、`clear(id)` | `sessionService.getActiveMessages(id)`、`appendMessage(id, message)`、`delete(id)`；首先创建会话，即 `findOrCreate` |
| `ChatMemoryRepository`、`InMemoryChatMemoryRepository` | `SessionRepository`、`InMemorySessionRepository` |
| `JdbcChatMemoryRepository`、`spring-ai-starter-model-chat-memory-repository-jdbc` | `JdbcSessionRepository`、`spring-ai-starter-model-session-jdbc`：PostgreSQL、MySQL、MariaDB、Microsoft SQL Server 和 H2 |
| Cassandra、Neo4j、MongoDB 和 Redis 仓库；HSQLDB、Oracle 和 SQLite 方言 | 尚无会话对应项；计划在 3.0.0 移除这些模块之前提供。在此之前，存储组件需实现 `SessionRepository` 并使用来自 `spring-ai-test` 的 `AbstractSessionRepositoryContractTests` 进行契约测试校验，方言需实现 `JdbcSessionRepositoryDialect`。 |

上下文键保持不变，因此设置 `ChatMemory.CONVERSATION_ID` 的请求会原封不动地传递给会话 Advisor：

```java
// 之前
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory).build())
    .build();

// 之后
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(SessionAdvisors.builder(sessionService).build())
    .build();

chatClient.prompt()
    .user("Hello")
    .advisors(SessionAdvisors.session(conversationId))
    .call()
    .content();
```

类路径中引入 `spring-ai-starter-model-session-jdbc` 后，`SessionService` 会在应用程序的 `DataSource` 上自动配置。

这两个存储不共享数据表：保留在 `SPRING_AI_CHAT_MEMORY` 中的对话不会被会话记忆读取。