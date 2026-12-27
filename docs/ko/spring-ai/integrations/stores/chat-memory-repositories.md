# Chat Memory 리포지토리

::: warning
`ChatMemory` API와 관련 리포지토리는 2.1.0부터 지원 중단(deprecated)되었으며 3.0.0에서 제거될 예정입니다.
대신 [Session Memory](../../memory/session/index.md)를 사용하세요. [Migrating to Session Memory](../../upgrading/session-memory.md)에서 둘 간의 매핑 방법을 확인할 수 있습니다.
Session Memory는 [JDBC 스토어](./session-jdbc.md)를 지원하며, 지원 중단된 리포지토리가 제거되는 3.0.0 이전까지 Cassandra, Neo4j, MongoDB, Redis를 위한 세션 스토어가 지원될 예정입니다.
:::

Spring AI는 대화 메모리를 저장하기 위한 `ChatMemoryRepository` 추상화를 제공합니다.
이 섹션에서는 Spring AI에서 제공하는 내장 리포지토리와 그 사용법을 설명하며, 필요한 경우 직접 리포지토리를 구현할 수도 있습니다.

## In-Memory 리포지토리 {#_in_memory_repository}

`InMemoryChatMemoryRepository`는 `ConcurrentHashMap`을 사용하여 메시지를 메모리에 저장합니다.

기본적으로 다른 리포지토리가 구성되어 있지 않은 경우, Spring AI는 애플리케이션에서 직접 사용할 수 있는 `InMemoryChatMemoryRepository` 타입의 `ChatMemoryRepository` 빈을 자동으로 설정합니다.

```java
@Autowired
ChatMemoryRepository chatMemoryRepository;
```

`InMemoryChatMemoryRepository`를 직접 수동으로 생성하려면 다음과 같이 할 수 있습니다:

```java
ChatMemoryRepository repository = new InMemoryChatMemoryRepository();
```

## JdbcChatMemoryRepository {#_jdbcchatmemoryrepository}

`JdbcChatMemoryRepository`는 JDBC를 사용하여 관계형 데이터베이스에 메시지를 저장하는 내장 구현체입니다.
별도의 추가 설정 없이 여러 데이터베이스를 바로 지원하며, 대화 메모리의 영구 저장이 필요한 애플리케이션에 적합합니다.

메시지는 LLM 대화 기록에 필요한 형식인 오름차순(가장 오래된 순에서 최신 순)으로 조회됩니다.
정렬 순서는 해당 대화 내에서 각 메시지의 위치를 기록하는 `sequence_id` 열에 의해 유지됩니다.
또한 각 메시지는 생성 `timestamp`를 저장하며, 애플리케이션에서 메시지 생성 시점을 표시할 수 있도록 `JdbcChatMemoryRepository.CONVERSATION_TS` 키 아래의 `java.time.Instant`로 메시지 메타데이터에 노출됩니다.

::: warning
**`JdbcChatMemoryRepository`는 도구 호출(tool call) 메시지를 지원하지 않습니다.**
도구 호출이 포함된 `AssistantMessage` 인스턴스와 `ToolResponseMessage` 인스턴스는 저장 시 자동으로 필터링되어 제외되며, 조회된 대화 기록에 표시되지 않습니다.
애플리케이션에서 도구 호출을 사용하는 경우, 모든 메시지 유형을 영구 저장하는 [JDBC 세션 리포지토리](./session-jdbc.md)와 함께 [Session Memory](../../memory/session/index.md)를 사용하세요.
:::

먼저 프로젝트에 다음 의존성을 추가합니다:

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

Spring AI는 애플리케이션에서 바로 사용할 수 있는 `JdbcChatMemoryRepository`의 자동 설정을 제공합니다.

```java
@Autowired
JdbcChatMemoryRepository chatMemoryRepository;

ChatMemory chatMemory = MessageWindowChatMemory.builder()
    .chatMemoryRepository(chatMemoryRepository)
    .maxMessages(10)
    .build();
```

`JdbcChatMemoryRepository`를 직접 수동으로 생성하려면 `JdbcTemplate` 인스턴스와 `JdbcChatMemoryRepositoryDialect`를 제공하여 생성할 수 있습니다:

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

### 메시지 타임스탬프 읽기 {#_reading_message_timestamps}

저장된 각 메시지는 생성된 시점을 기록합니다.
타임스탬프는 `JdbcChatMemoryRepository.CONVERSATION_TS` 키 아래의 `java.time.Instant`로 메시지 메타데이터에서 확인할 수 있으며, UI에 메시지 시간을 표시할 때 유용합니다:

```java
List<Message> messages = chatMemory.get(conversationId);
for (Message message : messages) {
    Instant createdAt = (Instant) message.getMetadata().get(JdbcChatMemoryRepository.CONVERSATION_TS);
}
```

대화가 다시 저장될 때 타임스탬프가 보존되므로, 메시지는 대화의 수명 주기 동안 원래 생성 시간을 유지합니다.

### 지원 데이터베이스 및 방언 추상화 {#_supported_databases_and_dialect_abstraction}

Spring AI는 방언(Dialect) 추상화를 통해 여러 관계형 데이터베이스를 지원합니다.
다음 데이터베이스들이 기본적으로 지원됩니다:

- PostgreSQL
- MySQL / MariaDB
- SQL Server
- HSQLDB
- Oracle Database
- H2
- SQLite

`JdbcChatMemoryRepositoryDialect.from(DataSource)`는 JDBC 메타데이터의 데이터베이스 제품 이름으로부터 방언을 감지합니다.
자동 설정에서도 이를 사용하며, 빌더에서 방언을 설정하지 않을 때도 이를 사용합니다.
위 목록에 없거나 제품 이름을 읽을 수 없는 데이터베이스의 경우 기본적으로 PostgreSQL 방언이 적용되므로, 이러한 데이터베이스는 명시적으로 방언을 설정해야 합니다.
`JdbcChatMemoryRepositoryDialect` 인터페이스를 구현하여 다른 데이터베이스에 대한 지원을 확장할 수 있습니다.

### 구성 프로퍼티 {#_configuration_properties}

<table>
<tbody>
<tr>
<td>

속성

</td>
<td>

설명

</td>
<td>

기본값

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.jdbc.initialize-schema`

</td>
<td>

스키마를 초기화할 시점을 제어합니다. 사용 가능한 값: `embedded` (기본값), `always`, `never`.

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

초기화에 사용할 스키마 스크립트의 위치입니다. `classpath:` URL과 플랫폼 플레이스홀더를 지원합니다.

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

@@platform@@ 플레이스홀더를 사용할 경우 초기화 스크립트에서 사용할 플랫폼입니다.

</td>
<td>

*자동 감지(auto-detected)*

</td>
</tr>
</tbody>
</table>

### 스키마 초기화 {#_schema_initialization}

자동 설정을 사용하면 시작 시 데이터베이스에 맞는 벤더별 SQL 스크립트를 사용하여 `SPRING_AI_CHAT_MEMORY` 테이블이 자동으로 생성됩니다.
기본적으로 스키마 초기화는 임베디드 데이터베이스(H2, HSQL, Derby 등)에 대해서만 실행됩니다.

::: info
2.0.0부터 스키마에는 기존의 `timestamp` 열(현재 메시지 메타데이터를 통해 노출됨)과 함께 메시지 순서를 결정하는 `sequence_id` 열이 추가되었습니다.
기존 애플리케이션을 업그레이드하려면 이 새 열을 추가해야 합니다. 마이그레이션 단계는 [Upgrade Notes](../../upgrading/index.md)를 참조하세요.
:::

`spring.ai.chat.memory.repository.jdbc.initialize-schema` 프로퍼티를 사용하여 스키마 초기화를 제어할 수 있습니다:

```properties
spring.ai.chat.memory.repository.jdbc.initialize-schema=embedded # 임베디드 DB에 대해서만 실행 (기본값)
spring.ai.chat.memory.repository.jdbc.initialize-schema=always   # 항상 초기화 실행
spring.ai.chat.memory.repository.jdbc.initialize-schema=never    # 초기화하지 않음 (Flyway/Liquibase 사용 시 유용)
```

스키마 스크립트 위치를 재정의하려면 다음을 사용합니다:

```properties
spring.ai.chat.memory.repository.jdbc.schema=classpath:/custom/path/schema-mysql.sql
```

### 방언 확장하기 {#_extending_dialects}

새로운 데이터베이스 지원을 추가하려면 `JdbcChatMemoryRepositoryDialect` 인터페이스를 구현하고 메시지 조회, 삽입, 삭제를 위한 SQL을 제공하세요.
그런 다음 커스텀 방언을 리포지토리 빌더에 전달할 수 있습니다.

```java
ChatMemoryRepository chatMemoryRepository = JdbcChatMemoryRepository.builder()
    .jdbcTemplate(jdbcTemplate)
    .dialect(new MyCustomDbDialect())
    .build();
```

## CassandraChatMemoryRepository {#_cassandrachatmemoryrepository}

`CassandraChatMemoryRepository`는 Apache Cassandra를 사용하여 메시지를 저장합니다.
대화 메모리의 영구 저장이 필요한 애플리케이션, 특히 고가용성, 내구성, 확장성이 필요하거나 TTL(Time-to-Live) 기능을 활용하려는 경우에 적합합니다.

`CassandraChatMemoryRepository`는 시계열 스키마를 갖추고 있어 거버넌스 및 감사에 유용한 과거의 모든 대화 윈도우 기록을 보관합니다.
TTL 값을 예를 들어 3년과 같은 값으로 설정하는 것을 권장합니다.

메시지는 LLM 대화 기록에 필요한 형식인 타임스탬프 오름차순(가장 오래된 순에서 최신 순)으로 조회됩니다.

`CassandraChatMemoryRepository`를 사용하려면 먼저 프로젝트에 의존성을 추가합니다:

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

Spring AI는 애플리케이션에서 바로 사용할 수 있는 `CassandraChatMemoryRepository`의 자동 설정을 제공합니다.

```java
@Autowired
CassandraChatMemoryRepository chatMemoryRepository;

ChatMemory chatMemory = MessageWindowChatMemory.builder()
    .chatMemoryRepository(chatMemoryRepository)
    .maxMessages(10)
    .build();
```

`CassandraChatMemoryRepository`를 직접 수동으로 생성하려면 `CassandraChatMemoryRepositoryConfig` 인스턴스를 제공하여 생성할 수 있습니다:

```java
ChatMemoryRepository chatMemoryRepository = CassandraChatMemoryRepository
    .create(CassandraChatMemoryRepositoryConfig.builder().withCqlSession(cqlSession).build());

ChatMemory chatMemory = MessageWindowChatMemory.builder()
    .chatMemoryRepository(chatMemoryRepository)
    .maxMessages(10)
    .build();
```

### 구성 프로퍼티 {#_configuration_properties_2}

<table>
<tbody>
<tr>
<td>

속성

</td>
<td>

설명

</td>
<td>

기본값

</td>
</tr>
<tr>
<td>

`spring.cassandra.contact-points`

</td>
<td>

클러스터 검색을 시작할 호스트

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

연결할 Cassandra 네이티브 프로토콜 포트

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

연결할 Cassandra 데이터 센터

</td>
<td>

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.cassandra.time-to-live`

</td>
<td>

Cassandra에 작성된 메시지의 유효 기간(TTL)으로, `Duration` 형식(예: `1095d`)으로 지정

</td>
<td>

*만료 없음(no expiration)*

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.cassandra.keyspace`

</td>
<td>

Cassandra 키스페이스(keyspace)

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

메시지를 저장할 Cassandra 열 이름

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

Cassandra 테이블 이름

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

시작 시 스키마를 초기화할지 여부입니다.

</td>
<td>

`true`

</td>
</tr>
</tbody>
</table>

### 스키마 초기화 {#_schema_initialization_2}

자동 설정을 사용하면 `ai_chat_memory` 테이블이 자동으로 생성됩니다.

`spring.ai.chat.memory.repository.cassandra.initialize-schema` 프로퍼티를 `false`로 설정하여 스키마 초기화를 비활성화할 수 있습니다.

::: warning
**`CassandraChatMemoryRepository`는 도구 호출(tool call) 메시지를 지원하지 않습니다.**
도구 호출이 포함된 `AssistantMessage` 인스턴스와 `ToolResponseMessage` 인스턴스는 저장 시 자동으로 필터링되어 제외되며, 조회된 대화 기록에 표시되지 않습니다.
애플리케이션에서 도구 호출을 사용하는 경우, 모든 메시지 유형을 영구 저장하는 [JDBC 세션 리포지토리](./session-jdbc.md)와 함께 [Session Memory](../../memory/session/index.md)를 사용하세요.
:::

## Neo4j ChatMemoryRepository {#_neo4j_chatmemoryrepository}

`Neo4jChatMemoryRepository`는 대화 메시지를 프로퍼티 그래프 데이터베이스의 노드와 관계로 저장하는 내장 구현체입니다.
대화 메모리 지속성에 Neo4j의 그래프 기능을 활용하고자 하는 애플리케이션에 적합합니다.

메시지는 LLM 대화 기록에 필요한 형식인 메시지 인덱스 오름차순(가장 오래된 순에서 최신 순)으로 조회됩니다.

먼저 프로젝트에 다음 의존성을 추가합니다:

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

Spring AI는 애플리케이션에서 바로 사용할 수 있는 `Neo4jChatMemoryRepository`의 자동 설정을 제공합니다.

```java
@Autowired
Neo4jChatMemoryRepository chatMemoryRepository;

ChatMemory chatMemory = MessageWindowChatMemory.builder()
    .chatMemoryRepository(chatMemoryRepository)
    .maxMessages(10)
    .build();
```

`Neo4jChatMemoryRepository`를 직접 수동으로 생성하려면 Neo4j `Driver` 인스턴스로 빌드된 `Neo4jChatMemoryRepositoryConfig`를 제공하여 생성할 수 있습니다:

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

### 구성 프로퍼티 {#_configuration_properties_3}

<table>
<tbody>
<tr>
<td>

속성

</td>
<td>

설명

</td>
<td>

기본값

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.neo4j.session-label`

</td>
<td>

대화 세션을 저장하는 노드의 레이블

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

메시지를 저장하는 노드의 레이블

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

도구 호출을 저장하는 노드의 레이블(예: Assistant Message 내)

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

메시지 메타데이터를 저장하는 노드의 레이블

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

도구 응답을 저장하는 노드의 레이블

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

메시지와 연결된 미디어를 저장하는 노드의 레이블

</td>
<td>

`Media`

</td>
</tr>
</tbody>
</table>

::: info
레이블 값은 유효한 Neo4j 식별자여야 합니다. 문자 또는 밑줄로 시작해야 하며 문자, 숫자 또는 밑줄만 포함해야 합니다.
이 요구 사항을 충족하지 않는 값을 제공하면 애플리케이션 시작 시 `IllegalArgumentException`이 발생합니다.
:::

### 인덱스 초기화 {#_index_initialization}

Neo4j 리포지토리는 성능 최적화를 위해 대화 ID 및 메시지 인덱스에 대한 인덱스가 생성되도록 자동으로 처리합니다.
사용자 정의 레이블을 사용하는 경우 해당 레이블에 대해서도 인덱스가 생성됩니다.
스키마 초기화는 필요하지 않지만, 애플리케이션에서 Neo4j 인스턴스에 접근할 수 있는지 확인해야 합니다.

## CosmosDBChatMemoryRepository {#_cosmosdbchatmemoryrepository}

`CosmosDBChatMemoryRepository` 대화 메모리 리포지토리 지원은 Azure Cosmos DB 팀에서 유지 관리하는 외부 모듈로 제공됩니다.
자세한 내용은 [관련 문서](https://azurecosmosdb.github.io/spring-ai/docs/chat-memory.html)를 참조하세요.

## MongoChatMemoryRepository {#_mongochatmemoryrepository}

`MongoChatMemoryRepository`는 MongoDB를 사용하여 메시지를 저장하는 내장 구현체입니다.
대화 메모리 영구 저장을 위해 유연한 문서 지향(document-oriented) 데이터베이스가 필요한 애플리케이션에 적합합니다.

메시지는 LLM 대화 기록에 필요한 형식인 타임스탬프 오름차순(가장 오래된 순에서 최신 순)으로 조회됩니다.
이 정렬 순서는 모든 대화 메모리 리포지토리 구현체에서 일관되게 적용됩니다.

::: warning
**`MongoChatMemoryRepository`는 도구 호출(tool call) 메시지를 지원하지 않습니다.**
도구 호출이 포함된 `AssistantMessage` 인스턴스와 `ToolResponseMessage` 인스턴스는 저장 시 자동으로 필터링되어 제외되며, 조회된 대화 기록에 표시되지 않습니다.
애플리케이션에서 도구 호출을 사용하는 경우, 모든 메시지 유형을 영구 저장하는 [JDBC 세션 리포지토리](./session-jdbc.md)와 함께 [Session Memory](../../memory/session/index.md)를 사용하세요.
:::

먼저 프로젝트에 다음 의존성을 추가합니다:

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

Spring AI는 애플리케이션에서 바로 사용할 수 있는 `MongoChatMemoryRepository`의 자동 설정을 제공합니다.

```java
@Autowired
MongoChatMemoryRepository chatMemoryRepository;

ChatMemory chatMemory = MessageWindowChatMemory.builder()
    .chatMemoryRepository(chatMemoryRepository)
    .maxMessages(10)
    .build();
```

`MongoChatMemoryRepository`를 직접 수동으로 생성하려면 `MongoTemplate` 인스턴스를 제공하여 생성할 수 있습니다:

```java
ChatMemoryRepository chatMemoryRepository = MongoChatMemoryRepository.builder()
    .mongoTemplate(mongoTemplate)
    .build();

ChatMemory chatMemory = MessageWindowChatMemory.builder()
    .chatMemoryRepository(chatMemoryRepository)
    .maxMessages(10)
    .build();
```

### 구성 프로퍼티 {#_configuration_properties_4}

<table>
<tbody>
<tr>
<td>

속성

</td>
<td>

설명

</td>
<td>

기본값

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.mongo.create-indices`

</td>
<td>

시작 시 인덱스를 생성할지 여부입니다. TTL 값을 변경하면 기존 TTL 인덱스를 삭제하고 다시 생성합니다.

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

MongoDB에 저장된 메시지의 유효 기간(TTL)으로, `Duration` 형식(예: `30d`)으로 지정합니다. TTL 인덱스를 통해서만 적용되므로 `create-indices=true`가 필요합니다. `0`으로 설정하면 메시지를 무기한 저장합니다.

</td>
<td>

`0`

</td>
</tr>
</tbody>
</table>

### 컬렉션 초기화 {#_collection_initialization}

메시지는 `ai_chat_memory` 컬렉션에 저장되며, MongoDB는 첫 번째 쓰기 시 이 컬렉션을 생성합니다.
`spring.ai.chat.memory.repository.mongo.create-indices=true`로 설정하면 자동 설정이 시작 시 `conversationId` 및 `timestamp`에 대한 인덱스를 생성하며, `ttl`이 설정된 경우 `timestamp`에 대한 TTL 인덱스도 함께 생성합니다.

## RedisChatMemoryRepository {#_redischatmemoryrepository}

::: warning
`RedisChatMemoryRepository`, `AdvancedRedisChatMemoryRepository` 및 해당 자동 설정은 2.1.0부터 지원 중단(deprecated)되었으며 3.0.0에서 제거될 예정입니다.
아직 Redis용 세션 스토어는 제공되지 않으나, 이 모듈이 제거되는 3.0.0 이전에 지원될 예정입니다.
:::

`RedisChatMemoryRepository`는 Redis Stack(Redis Query Engine 및 RedisJSON 포함)을 사용하여 대화 메시지를 저장하는 내장 구현체입니다.
선택적 TTL(Time-to-Live) 지원 및 고급 쿼리 기능과 함께 고성능, 저지연 대화 메모리 영구 저장이 필요한 애플리케이션에 적합합니다.

이 리포지토리는 메시지를 JSON 문서로 저장하고 효율적인 조회를 위한 검색 인덱스를 생성합니다.
또한 내용, 유형, 시간 범위 및 메타데이터별로 메시지를 검색할 수 있는 `AdvancedRedisChatMemoryRepository` 인터페이스를 통해 확장된 쿼리 기능을 제공합니다.

메시지는 LLM 대화 기록에 필요한 형식인 타임스탬프 오름차순(가장 오래된 순에서 최신 순)으로 조회됩니다.

먼저 프로젝트에 다음 의존성을 추가합니다:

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

Spring AI는 애플리케이션에서 바로 사용할 수 있는 `RedisChatMemoryRepository`의 자동 설정을 제공합니다.

```java
@Autowired
RedisChatMemoryRepository chatMemoryRepository;

ChatMemory chatMemory = MessageWindowChatMemory.builder()
    .chatMemoryRepository(chatMemoryRepository)
    .maxMessages(10)
    .build();
```

`RedisChatMemoryRepository`를 직접 수동으로 생성하려면 `RedisClient` 클라이언트를 제공하여 생성할 수 있습니다:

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

### 구성 프로퍼티 {#_configuration_properties_5}

<table>
<tbody>
<tr>
<td>

속성

</td>
<td>

설명

</td>
<td>

기본값

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.redis.host`

</td>
<td>

Redis 서버 호스트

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

Redis 서버 포트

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

Redis ACL 사용자 이름

</td>
<td>

*없음(none)*

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.redis.password`

</td>
<td>

Redis 서버 비밀번호

</td>
<td>

*없음(none)*

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.redis.index-name`

</td>
<td>

Redis 검색 인덱스 이름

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

대화 메모리 항목의 키 접두사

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

대화 메모리 항목의 유효 기간(TTL)(예: `24h`, `30d`)

</td>
<td>

*만료 없음(no expiration)*

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.repository.redis.initialize-schema`

</td>
<td>

시작 시 Redis 스키마를 초기화할지 여부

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

반환할 최대 대화 ID 수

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

대화당 반환할 최대 메시지 수

</td>
<td>

`1000`

</td>
</tr>
</tbody>
</table>

### 고급 쿼리 기능 {#_advanced_querying}

`RedisChatMemoryRepository`는 확장된 쿼리 기능을 제공하는 `AdvancedRedisChatMemoryRepository`도 함께 구현합니다:

```java
// 고급 기능에 접근하기 위해 타입 캐스팅
AdvancedRedisChatMemoryRepository advancedRepo = (AdvancedRedisChatMemoryRepository) chatMemoryRepository;

// 모든 대화에서 메시지 유형별로 메시지 찾기
List<MessageWithConversation> userMessages = advancedRepo.findByType(MessageType.USER, 100);

// 특정 내용이 포함된 메시지 찾기
List<MessageWithConversation> results = advancedRepo.findByContent("Spring AI", 50);

// 특정 시간 범위 내의 메시지 찾기
List<MessageWithConversation> recentMessages = advancedRepo.findByTimeRange(
    conversationId,
    Instant.now().minus(Duration.ofHours(1)),
    Instant.now(),
    100
);

// 메타데이터별 메시지 찾기
List<MessageWithConversation> priorityMessages = advancedRepo.findByMetadata("priority", "high", 50);

// 커스텀 Redis 쿼리 실행
List<MessageWithConversation> customResults = advancedRepo.executeQuery("@type:USER @content:Redis", 100);
```

### 메타데이터 필드 인덱싱 {#_metadata_field_indexing}

사용자 정의 메타데이터 필드에 대한 효율적인 쿼리를 활성화하기 위해 메타데이터 필드 정의를 구성할 수 있습니다:

```properties
spring.ai.chat.memory.repository.redis.metadata-fields[0].name=priority
spring.ai.chat.memory.repository.redis.metadata-fields[0].type=tag
spring.ai.chat.memory.repository.redis.metadata-fields[1].name=score
spring.ai.chat.memory.repository.redis.metadata-fields[1].type=numeric
spring.ai.chat.memory.repository.redis.metadata-fields[2].name=category
spring.ai.chat.memory.repository.redis.metadata-fields[2].type=tag
```

지원되는 필드 유형은 `tag`(정확한 일치 필터링용), `text`(전체 텍스트 검색용), `numeric`(범위 쿼리용)입니다.

### 스키마 초기화 {#_schema_initialization_3}

자동 설정을 사용하면 시작 시 Redis 검색 인덱스가 아직 존재하지 않는 경우 자동으로 생성됩니다.
`spring.ai.chat.memory.repository.redis.initialize-schema=false`로 설정하여 이 동작을 비활성화할 수 있습니다.

### 요구 사항 {#_requirements}

- Redis Stack 7.0 이상 (Redis Query Engine 및 RedisJSON 모듈 포함)
- Jedis 클라이언트 라이브러리 (의존성으로 포함되어 있음)