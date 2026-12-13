# Chat Memory

::: warning
`ChatMemory` API, 해당 레포지토리, `MessageChatMemoryAdvisor` 및 자동 구성(auto-configuration)은 2.1.0부터 지원 중단(deprecated)되었으며 3.0.0에서 완전히 제거될 예정입니다.
대신 [Session Memory](./session.md)를 사용하세요. [세션 메모리로 마이그레이션](#chat-memory-migration)에서 두 기능 간의 매핑 정보를 확인할 수 있습니다.
지원 중단된 모듈이 제거되는 3.0.0 이전까지 Cassandra, Neo4j, MongoDB, Redis를 위한 세션 저장소와 HSQLDB, Oracle, SQLite를 위한 세션 방언(dialect)이 추가될 예정입니다.
`VectorStoreChatMemoryAdvisor`는 지원 중단되지 않았습니다.
:::

대규모 언어 모델(LLM)은 상태를 저장하지 않는(stateless) 구조이므로 이전 상호작용에 대한 정보를 유지하지 않습니다. 이는 여러 상호작용에 걸쳐 문맥(context)이나 상태를 유지해야 할 때 한계가 될 수 있습니다. 이를 해결하기 위해 Spring AI는 LLM과의 여러 상호작용 간에 정보를 저장하고 조회할 수 있는 챗 메모리(chat memory) 기능을 제공합니다.

`ChatMemory` 추상화를 사용하면 다양한 유스케이스를 지원하는 여러 유형의 메모리를 구현할 수 있습니다. 메시지의 기본 저장은 메시지 저장 및 조회가 유일한 역할인 `ChatMemoryRepository`에서 처리합니다. 어떤 메시지를 유지하고 언제 제거할지는 `ChatMemory` 구현체에 따라 결정됩니다. 전략의 예로는 최근 N개의 메시지 유지, 특정 기간 동안 메시지 유지, 또는 특정 토큰 제한까지 메시지 유지 등이 있습니다.

메모리 유형을 선택하기 전에 챗 메모리(chat memory)와 대화 기록(chat history)의 차이를 이해하는 것이 중요합니다.

- **챗 메모리 (Chat Memory)**: 대규모 언어 모델이 대화 전반에 걸쳐 문맥을 인식하기 위해 유지하고 사용하는 정보입니다.
- **대화 기록 (Chat History)**: 사용자와 모델 간에 오고 간 모든 메시지를 포함한 전체 대화 내역입니다.

`ChatMemory` 추상화는 *챗 메모리*를 관리하도록 설계되었습니다. 현재 대화 문맥과 관련된 메시지를 저장하고 조회할 수 있습니다. 하지만 *대화 기록*을 저장하기에는 적합하지 않습니다. 주고받은 모든 메시지의 전체 기록을 보관해야 한다면, 전체 대화 기록을 효율적으로 저장하고 조회할 수 있는 Spring Data 등을 활용하는 다른 접근 방식을 고려해야 합니다.

## 빠른 시작 (Quick Start) {#_quick_start}

Spring AI는 애플리케이션에서 직접 사용할 수 있는 `ChatMemory` 빈을 자동으로 구성합니다. 기본적으로 메시지를 저장하기 위해 인메모리 레포지토리(`InMemoryChatMemoryRepository`)를 사용하며, 대화 내역 관리를 위해 `MessageWindowChatMemory` 구현체를 사용합니다. 이미 다른 레포지토리(예: Cassandra, JDBC, Neo4j)가 구성되어 있다면 Spring AI는 해당 레포지토리를 대신 사용합니다.

```java
@Autowired
ChatMemory chatMemory;
```

다음 섹션에서는 Spring AI에서 사용할 수 있는 다양한 메모리 유형과 레포지토리에 대해 자세히 설명합니다.

## 대화 ID 작업하기 {#_working_with_conversation_ids}

모든 챗 메모리 작업은 대화 ID(conversation ID)를 키로 사용합니다.
`ChatMemory` 및 `ChatMemoryRepository` 추상화는 이 식별자를 사용하여 어떤 대화를 읽고, 추가하고, 삭제할지 결정하므로 항상 명시적으로 제공되어야 합니다.

대화 ID는 대화의 범위를 지정하는 유일한 요소입니다.
메시지는 정확히 제공된 대화 ID에 대해서만 저장되고 조회되므로, 이 ID를 할당하는 방식에 따라 상호작용을 함께 그룹화할지 아니면 분리하여 보관할지가 결정됩니다.

다중 사용자 애플리케이션에서는 각 사용자의 메시지가 자신의 대화 내에 유지되도록 사용자별로 고유한 대화 ID를 생성해야 합니다(사용자가 여러 대화를 가질 수 있는 경우 대화별로도 고유해야 함).
일반적인 접근 방식은 고정되거나 공유된 값을 사용하는 대신 현재 사용자 또는 세션으로부터 서버에서 ID를 도출하는 것입니다:

```java
// 각 사용자의 메시지가 자체 대화 내에 유지되도록
// 현재 사용자/세션에서 대화 ID를 생성합니다.
String conversationId = currentUser.getId() + ":" + httpSession.getId();

chatClient.prompt()
    .user(userInput)
    .advisors(a -> a.param(ChatMemory.CONVERSATION_ID, conversationId))
    .call()
    .content();
```

애플리케이션이 성장함에 따라 대화를 체계적으로 유지하는 데 도움이 되는 몇 가지 실무 지침은 다음과 같습니다:

- 사용자별로 고유한 대화 ID를 할당하고, 한 사용자가 여러 대화를 진행할 수 있는 경우 대화별로도 고유한 ID를 할당합니다.
- 여러 사용자에 걸쳐 고정된 값을 재사용하지 말고 서버에서 사용자 또는 세션을 기반으로 대화 ID를 도출합니다.
- 대화 목록을 조회하거나 삭제할 때는 모든 대화 ID가 아닌 현재 사용자에게 속한 대화 ID를 대상으로 작업합니다.

## 메모리 유형 {#_memory_types}

`ChatMemory` 추상화를 사용하면 다양한 사용 사례에 맞게 여러 유형의 메모리를 구현할 수 있습니다. 메모리 유형 선택은 애플리케이션의 성능과 동작에 상당한 영향을 미칠 수 있습니다. 이 섹션에서는 Spring AI에서 제공하는 기본 메모리 유형과 그 특성을 설명합니다.

### Message Window Chat Memory {#_message_window_chat_memory}

`MessageWindowChatMemory`는 지정된 최대 크기까지 메시지의 슬라이딩 윈도우(sliding window)를 유지합니다. 메시지 수가 최댓값을 초과하면 `SystemMessage` 인스턴스를 항상 보존하면서 오래된 메시지를 제거합니다. 기본 윈도우 크기는 20개의 메시지입니다.

```java
MessageWindowChatMemory memory = MessageWindowChatMemory.builder()
    .maxMessages(10)
    .build();
```

이것은 Spring AI가 `ChatMemory` 빈을 자동 구성할 때 사용하는 기본 메시지 유형입니다.

#### 턴 경계 축출 (Turn-boundary eviction) {#_turn_boundary_eviction}

축출(eviction)이 필요할 때 `MessageWindowChatMemory`는 턴 중간을 자르지 않고 항상 전체 턴을 단위로 제거합니다. *턴(turn)*은 `UserMessage`에서 시작하여 다음 `UserMessage` 직전까지의 모든 후속 어시스턴트 응답, 도구 호출(tool call), 도구 응답을 포함합니다. 원래의 축출 기준점이 사용자가 아닌 메시지(예: 도구 호출 교환 도중의 어시스턴트 응답)에 위치하는 경우, 유지되는 윈도우가 항상 완전한 턴에서 시작하도록 다음 `UserMessage`까지 잘라내는 지점을 앞으로 이동시킵니다.

즉, `maxMessages`는 저장되는 메시지 수의 *상한선(upper bound)*이며, 다음 턴 경계를 맞추기 위해 스냅(snapping)이 발생하면 실제 메시지 수는 다소 적을 수 있습니다.

::: info
`maxMessages`가 단일 완전한 턴보다 작으면(예: 윈도우 크기를 초과하는 다단계 도구 호출 교환), 새 `UserMessage`가 추가될 때까지 모든 시스템 외 메시지가 축출될 수 있습니다. 유스케이스에 맞는 최소 1개의 대표적인 턴을 담을 수 있도록 `maxMessages` 크기를 충분히 여유 있게 설정하세요.
:::

## 메모리 스토리지 {#_memory_storage}

Spring AI는 챗 메모리를 저장하기 위한 `ChatMemoryRepository` 추상화를 제공합니다. 이 섹션에서는 Spring AI가 제공하는 기본 레포지토리와 사용법을 설명하며, 필요한 경우 직접 레포지토리를 구현할 수도 있습니다.

### In-Memory Repository {#_in_memory_repository}

`InMemoryChatMemoryRepository`는 `ConcurrentHashMap`을 사용하여 메모리에 메시지를 저장합니다.

기본적으로 다른 레포지토리가 구성되어 있지 않으면 Spring AI는 애플리케이션에서 바로 사용할 수 있는 `InMemoryChatMemoryRepository` 타입의 `ChatMemoryRepository` 빈을 자동 구성합니다.

```java
@Autowired
ChatMemoryRepository chatMemoryRepository;
```

`InMemoryChatMemoryRepository`를 직접 수동으로 생성하려면 다음과 같이 할 수 있습니다:

```java
ChatMemoryRepository repository = new InMemoryChatMemoryRepository();
```

### JdbcChatMemoryRepository {#_jdbcchatmemoryrepository}

`JdbcChatMemoryRepository`는 JDBC를 사용하여 관계형 데이터베이스에 메시지를 저장하는 내장 구현체입니다. 다양한 데이터베이스를 기본적으로 지원하며 챗 메모리의 영구 저장이 필요한 애플리케이션에 적합합니다.

메시지는 LLM 대화 기록의 예상 형식인 오름차순(오래된 순에서 최신 순)으로 조회됩니다. 정렬 순서는 해당 대화 내에서 각 메시지의 위치를 기록하는 `sequence_id` 컬럼으로 유지됩니다. 각 메시지는 생성 시간인 `timestamp`도 저장하며, 애플리케이션에서 메시지 작성 시간을 표시할 수 있도록 `java.time.Instant` 형태로 `JdbcChatMemoryRepository.CONVERSATION_TS` 키 아래의 메시지 메타데이터에 노출됩니다.

::: warning
**`JdbcChatMemoryRepository`는 도구 호출(tool call) 메시지를 지원하지 않습니다.**
도구 호출을 포함하는 `AssistantMessage` 인스턴스와 `ToolResponseMessage` 인스턴스는 저장 시 자동으로 필터링되어 조회된 대화 내역에 표시되지 않습니다.
애플리케이션에서 도구 호출을 사용하는 경우, 모든 메시지 타입을 영구 저장하는 [JDBC 세션 레포지토리](./session/jdbc.md)와 함께 [Session Memory](./session.md)를 사용하세요.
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

Spring AI는 애플리케이션에서 바로 사용할 수 있는 `JdbcChatMemoryRepository` 자동 구성을 제공합니다.

```java
@Autowired
JdbcChatMemoryRepository chatMemoryRepository;

ChatMemory chatMemory = MessageWindowChatMemory.builder()
    .chatMemoryRepository(chatMemoryRepository)
    .maxMessages(10)
    .build();
```

`JdbcChatMemoryRepository`를 수동으로 생성하려면 `JdbcTemplate` 인스턴스와 `JdbcChatMemoryRepositoryDialect`를 제공하면 됩니다:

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

#### 메시지 타임스탬프 읽기 {#_reading_message_timestamps}

저장된 각 메시지에는 생성된 시점이 기록됩니다. 타임스탬프는 `java.time.Instant` 형태로 `JdbcChatMemoryRepository.CONVERSATION_TS` 키 아래의 메시지 메타데이터에서 확인할 수 있으며, UI에 메시지 시간을 표시할 때 유용합니다:

```java
List<Message> messages = chatMemory.get(conversationId);
for (Message message : messages) {
    Instant createdAt = (Instant) message.getMetadata().get(JdbcChatMemoryRepository.CONVERSATION_TS);
}
```

타임스탬프는 대화가 다시 저장될 때도 보존되므로 메시지는 대화가 유지되는 동안 원래의 생성 시간을 유지합니다.

#### 지원되는 데이터베이스 및 방언 추상화 {#_supported_databases_and_dialect_abstraction}

Spring AI는 방언(dialect) 추상화를 통해 여러 관계형 데이터베이스를 지원합니다. 다음 데이터베이스가 기본적으로 지원됩니다:

- PostgreSQL
- MySQL / MariaDB
- SQL Server
- HSQLDB
- Oracle Database

`JdbcChatMemoryRepositoryDialect.from(DataSource)`를 사용하면 JDBC URL로부터 적절한 방언을 자동으로 감지할 수 있습니다. `JdbcChatMemoryRepositoryDialect` 인터페이스를 구현하여 다른 데이터베이스에 대한 지원을 확장할 수도 있습니다.

#### 구성 속성 {#_configuration_properties}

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

스키마 초기화 시점을 제어합니다. 사용 가능한 값: `embedded` (기본값), `always`, `never`.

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

초기화에 사용할 스키마 스크립트의 위치입니다. `classpath:` URL 및 플랫폼 플레이스홀더를 지원합니다.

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

@@platform@@ 플레이스홀더를 사용할 때 초기화 스크립트에 적용할 플랫폼입니다.

</td>
<td>

*자동 감지(auto-detected)*

</td>
</tr>
</tbody>
</table>

#### 스키마 초기화 {#_schema_initialization}

자동 구성은 애플리케이션 시작 시 데이터베이스에 맞는 벤더별 SQL 스크립트를 사용하여 `SPRING_AI_CHAT_MEMORY` 테이블을 자동으로 생성합니다. 기본적으로 스키마 초기화는 임베디드 데이터베이스(H2, HSQL, Derby 등)에 대해서만 실행됩니다.

::: info
2.0.0부터 스키마에는 기존의 `timestamp` 컬럼(현재 메시지 메타데이터를 통해 노출됨)과 함께 메시지 순서를 결정하는 `sequence_id` 컬럼이 추가되었습니다. 기존 애플리케이션을 업그레이드하려면 새 컬럼을 추가해야 합니다. 마이그레이션 단계는 [업그레이드 노트](../upgrade-notes.md)를 참조하세요.
:::

`spring.ai.chat.memory.repository.jdbc.initialize-schema` 속성을 사용하여 스키마 초기화를 제어할 수 있습니다:

```properties
spring.ai.chat.memory.repository.jdbc.initialize-schema=embedded # 임베디드 DB 전용 (기본값)
spring.ai.chat.memory.repository.jdbc.initialize-schema=always   # 항상 초기화
spring.ai.chat.memory.repository.jdbc.initialize-schema=never    # 초기화 안 함 (Flyway/Liquibase 사용 시 유용)
```

스키마 스크립트 위치를 재정의하려면 다음을 사용합니다:

```properties
spring.ai.chat.memory.repository.jdbc.schema=classpath:/custom/path/schema-mysql.sql
```

#### 방언 확장하기 {#_extending_dialects}

새로운 데이터베이스 지원을 추가하려면 `JdbcChatMemoryRepositoryDialect` 인터페이스를 구현하고 메시지 조회, 삽입, 삭제를 위한 SQL을 제공하세요. 그런 다음 커스텀 방언을 레포지토리 빌더에 전달하면 됩니다.

```java
ChatMemoryRepository chatMemoryRepository = JdbcChatMemoryRepository.builder()
    .jdbcTemplate(jdbcTemplate)
    .dialect(new MyCustomDbDialect())
    .build();
```

### CassandraChatMemoryRepository {#_cassandrachatmemoryrepository}

`CassandraChatMemoryRepository`는 Apache Cassandra를 사용하여 메시지를 저장합니다. 가용성, 내구성, 확장성이 뛰어나며 TTL(Time-to-Live) 기능을 활용할 수 있어 챗 메모리의 영구 저장이 필요한 애플리케이션에 적합합니다.

`CassandraChatMemoryRepository`는 시계열 스키마를 사용하여 과거의 모든 대화 윈도우 기록을 유지하므로 거버넌스 및 감사(auditing)에 유용합니다. TTL 값을 3년 등의 값으로 설정하는 것이 권장됩니다.

메시지는 LLM 대화 기록의 예상 형식인 타임스탬프 오름차순(오래된 순에서 최신 순)으로 조회됩니다.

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

Spring AI는 애플리케이션에서 바로 사용할 수 있는 `CassandraChatMemoryRepository` 자동 구성을 제공합니다.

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
    .create(CassandraChatMemoryRepositoryConfig.builder().withCqlSession(cqlSession));

ChatMemory chatMemory = MessageWindowChatMemory.builder()
    .chatMemoryRepository(chatMemoryRepository)
    .maxMessages(10)
    .build();
```

#### 구성 속성 {#_configuration_properties_2}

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

`spring.cassandra.contactPoints`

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

`spring.cassandra.localDatacenter`

</td>
<td>

연결할 Cassandra 데이터센터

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

Cassandra에 기록되는 메시지의 유효 기간(TTL)

</td>
<td>

</td>
</tr>
<tr>
<td>

`spring.ai.chat.memory.cassandra.keyspace`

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

`spring.ai.chat.memory.cassandra.messages-column`

</td>
<td>

메시지용 Cassandra 컬럼 이름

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

Cassandra 테이블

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

애플리케이션 시작 시 스키마를 초기화할지 여부

</td>
<td>

`true`

</td>
</tr>
</tbody>
</table>

#### 스키마 초기화 {#_schema_initialization_2}

자동 구성은 `ai_chat_memory` 테이블을 자동으로 생성합니다.

`spring.ai.chat.memory.repository.cassandra.initialize-schema` 속성을 `false`로 설정하여 스키마 초기화를 비활성화할 수 있습니다.

::: warning
**`CassandraChatMemoryRepository`는 도구 호출(tool call) 메시지를 지원하지 않습니다.**
도구 호출을 포함하는 `AssistantMessage` 인스턴스와 `ToolResponseMessage` 인스턴스는 저장 시 자동으로 필터링되어 조회된 대화 내역에 나타나지 않습니다.
애플리케이션에서 도구 호출을 사용하는 경우, 모든 메시지 타입을 영구 저장하는 [JDBC 세션 레포지토리](./session/jdbc.md)와 함께 [Session Memory](./session.md)를 사용하세요.
:::

### Neo4j ChatMemoryRepository {#_neo4j_chatmemoryrepository}

`Neo4jChatMemoryRepository`는 Neo4j를 사용하여 속성 그래프(property graph) 데이터베이스의 노드와 관계로 대화 메시지를 저장하는 내장 구현체입니다. 챗 메모리 영속화를 위해 Neo4j의 그래프 기능을 활용하려는 애플리케이션에 적합합니다.

메시지는 LLM 대화 기록의 예상 형식인 메시지 인덱스 오름차순(오래된 순에서 최신 순)으로 조회됩니다.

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

Spring AI는 애플리케이션에서 바로 사용할 수 있는 `Neo4jChatMemoryRepository` 자동 구성을 제공합니다.

```java
@Autowired
Neo4jChatMemoryRepository chatMemoryRepository;

ChatMemory chatMemory = MessageWindowChatMemory.builder()
    .chatMemoryRepository(chatMemoryRepository)
    .maxMessages(10)
    .build();
```

`Neo4jChatMemoryRepository`를 직접 수동으로 생성하려면 Neo4j `Driver` 인스턴스를 제공하면 됩니다:

```java
ChatMemoryRepository chatMemoryRepository = Neo4jChatMemoryRepository.builder()
    .driver(driver)
    .build();

ChatMemory chatMemory = MessageWindowChatMemory.builder()
    .chatMemoryRepository(chatMemoryRepository)
    .maxMessages(10)
    .build();
```

#### 구성 속성 {#_configuration_properties_3}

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

도구 호출을 저장하는 노드의 레이블 (예: Assistant Messages 내)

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
레이블 값은 유효한 Neo4j 식별자여야 합니다. 즉, 문자나 밑줄(_)로 시작해야 하며 문자, 숫자 또는 밑줄만 포함해야 합니다.
이 요구 사항을 충족하지 않는 값을 제공하면 애플리케이션 시작 시 `IllegalArgumentException`이 발생합니다.
:::

#### 인덱스 초기화 {#_index_initialization}

Neo4j 레포지토리는 성능 최적화를 위해 대화 ID와 메시지 인덱스에 대한 인덱스가 생성되도록 자동으로 처리합니다. 커스텀 레이블을 사용하는 경우 해당 레이블에 대해서도 인덱스가 생성됩니다. 별도의 스키마 초기화는 필요하지 않지만 애플리케이션에서 Neo4j 인스턴스에 접근할 수 있는지 확인해야 합니다.

### CosmosDBChatMemoryRepository {#_cosmosdbchatmemoryrepository}

`CosmosDBChatMemoryRepository` 챗 메모리 레포지토리 지원은 Azure Cosmos DB 팀에서 관리하는 외부 모듈로 제공됩니다. 자세한 정보는 [관련 문서](https://azurecosmosdb.github.io/spring-ai/docs/chat-memory.html)를 참조하세요.

### MongoChatMemoryRepository {#_mongochatmemoryrepository}

`MongoChatMemoryRepository`는 MongoDB를 사용하여 메시지를 저장하는 내장 구현체입니다. 챗 메모리 영속화를 위해 유연한 문서 지향적 데이터베이스가 필요한 애플리케이션에 적합합니다.

메시지는 LLM 대화 기록의 예상 형식인 타임스탬프 오름차순(오래된 순에서 최신 순)으로 조회됩니다. 이 정렬 순서는 모든 챗 메모리 레포지토리 구현체 전반에서 일관되게 유지됩니다.

::: warning
**`MongoChatMemoryRepository`는 도구 호출(tool call) 메시지를 지원하지 않습니다.**
도구 호출을 포함하는 `AssistantMessage` 인스턴스와 `ToolResponseMessage` 인스턴스는 저장 시 자동으로 필터링되어 조회된 대화 내역에 나타나지 않습니다.
애플리케이션에서 도구 호출을 사용하는 경우, 모든 메시지 타입을 영구 저장하는 [JDBC 세션 레포지토리](./session/jdbc.md)와 함께 [Session Memory](./session.md)를 사용하세요.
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

Spring AI는 애플리케이션에서 바로 사용할 수 있는 `MongoChatMemoryRepository` 자동 구성을 제공합니다.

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

#### 구성 속성 {#_configuration_properties_4}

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

애플리케이션 시작 시 인덱스를 자동으로 생성 또는 재생성할지 여부. 참고: TTL 값을 변경하면 기존 TTL 인덱스를 삭제하고 다시 생성합니다.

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

MongoDB에 기록된 메시지의 유효 기간(TTL, 초 단위). 설정하지 않으면 메시지가 무기한 저장됩니다.

</td>
<td>

`0`

</td>
</tr>
</tbody>
</table>

#### 컬렉션 초기화 {#_collection_initialization}

자동 구성은 `ai_chat_memory` 컬렉션이 아직 존재하지 않는 경우 시작 시 자동으로 생성합니다.

### RedisChatMemoryRepository {#_redischatmemoryrepository}

`RedisChatMemoryRepository`는 대화 메시지를 저장하기 위해 Redis Stack(Redis Query Engine 및 RedisJSON 포함)을 사용하는 내장 구현체입니다.
선택적인 TTL(Time-to-Live) 지원 및 고급 쿼리 기능과 함께 고성능, 저지연 챗 메모리 영속화가 필요한 애플리케이션에 적합합니다.

이 레포지토리는 메시지를 JSON 문서로 저장하고 효율적인 쿼리를 위해 검색 인덱스를 생성합니다.
또한 내용, 유형, 시간 범위 및 메타데이터별로 메시지를 검색할 수 있도록 `AdvancedRedisChatMemoryRepository` 인터페이스를 통해 확장된 쿼리 기능을 제공합니다.

메시지는 LLM 대화 기록의 예상 형식인 타임스탬프 오름차순(오래된 순에서 최신 순)으로 조회됩니다.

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

Spring AI는 애플리케이션에서 바로 사용할 수 있는 `RedisChatMemoryRepository` 자동 구성을 제공합니다.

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

#### 구성 속성 {#_configuration_properties_5}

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

*없음*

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

*없음*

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

챗 메모리 항목의 키 접두사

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

챗 메모리 항목의 유효 기간(예: `24h`, `30d`)

</td>
<td>

*만료 없음*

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

#### 고급 쿼리 (Advanced Querying) {#_advanced_querying}

`RedisChatMemoryRepository`는 확장된 쿼리 기능을 제공하는 `AdvancedRedisChatMemoryRepository`도 구현합니다:

```java
// 고급 기능에 접근하기 위해 캐스팅
AdvancedRedisChatMemoryRepository advancedRepo = (AdvancedRedisChatMemoryRepository) chatMemoryRepository;

// 모든 대화에서 타입별로 메시지 찾기
List<MessageWithConversation> userMessages = advancedRepo.findByType(MessageType.USER, 100);

// 특정 내용을 포함하는 메시지 찾기
List<MessageWithConversation> results = advancedRepo.findByContent("Spring AI", 50);

// 시간 범위 내의 메시지 찾기
List<MessageWithConversation> recentMessages = advancedRepo.findByTimeRange(
    conversationId,
    Instant.now().minus(Duration.ofHours(1)),
    Instant.now(),
    100
);

// 메타데이터로 메시지 찾기
List<MessageWithConversation> priorityMessages = advancedRepo.findByMetadata("priority", "high", 50);

// 커스텀 Redis 쿼리 실행
List<MessageWithConversation> customResults = advancedRepo.executeQuery("@type:USER @content:Redis", 100);
```

#### 메타데이터 필드 인덱싱 {#_metadata_field_indexing}

커스텀 메타데이터 필드에 대해 효율적인 쿼리를 활성화하기 위해 메타데이터 필드 정의를 구성할 수 있습니다:

```properties
spring.ai.chat.memory.repository.redis.metadata-fields[0].name=priority
spring.ai.chat.memory.repository.redis.metadata-fields[0].type=tag
spring.ai.chat.memory.repository.redis.metadata-fields[1].name=score
spring.ai.chat.memory.repository.redis.metadata-fields[1].type=numeric
spring.ai.chat.memory.repository.redis.metadata-fields[2].name=category
spring.ai.chat.memory.repository.redis.metadata-fields[2].type=tag
```

지원되는 필드 유형은 `tag`(정확한 일치 필터링용), `text`(전체 텍스트 검색용), `numeric`(범위 쿼리용)입니다.

#### 스키마 초기화 {#_schema_initialization_3}

자동 구성은 애플리케이션 시작 시 Redis 검색 인덱스가 아직 존재하지 않는 경우 자동으로 생성합니다.
`spring.ai.chat.memory.repository.redis.initialize-schema=false`로 설정하여 이 동작을 비활성화할 수 있습니다.

#### 요구 사항 {#_requirements}

- Redis Stack 7.0 이상 (Redis Query Engine 및 RedisJSON 모듈 포함)
- Jedis 클라이언트 라이브러리 (의존성으로 포함됨)

## Chat Client에서의 메모리 {#_memory_in_chat_client}

ChatClient API를 사용할 때 여러 상호작용 간에 대화 문맥을 유지하기 위해 `ChatMemory` 구현체를 제공할 수 있습니다.

Spring AI는 필요에 따라 `ChatClient`의 메모리 동작을 구성할 수 있는 몇 가지 내장 어드바이저(Advisor)를 제공합니다.

::: warning
현재 도구 호출(tool call)을 수행할 때 대규모 언어 모델과 교환된 중간 메시지는 메모리에 저장되지 않습니다. 이는 현재 구현의 한계이며 향후 릴리스에서 해결될 예정입니다. 이러한 메시지를 저장해야 하는 경우 [사용자 제어 도구 실행 (User Controlled Tool Execution)](./tools.md#user-controlled-tool-execution)의 지침을 참조하세요.
:::

- `MessageChatMemoryAdvisor`: 제공된 `ChatMemory` 구현체를 사용하여 대화 메모리를 관리하는 어드바이저입니다. 각 상호작용 시 메모리에서 대화 기록을 조회하고 이를 프롬프트에 메시지 컬렉션으로 포함합니다.
- `VectorStoreChatMemoryAdvisor`: 제공된 `VectorStore` 구현체를 사용하여 대화 메모리를 관리하는 어드바이저입니다. 각 상호작용 시 벡터 저장소에서 대화 기록을 조회하고 일반 텍스트로 시스템 메시지에 추가합니다.

예를 들어 `MessageChatMemoryAdvisor`와 함께 `MessageWindowChatMemory`를 사용하려면 다음과 같이 구성할 수 있습니다:

```java
ChatMemory chatMemory = MessageWindowChatMemory.builder().build();

ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory).build())
    .build();
```

`ChatClient`를 호출할 때 메모리는 `MessageChatMemoryAdvisor`에 의해 자동으로 관리됩니다. 대화 기록은 지정된 대화 ID를 기반으로 메모리에서 조회됩니다.

::: warning
`ChatMemory.CONVERSATION_ID` 파라미터는 모든 메모리 어드바이저에 **필수**입니다. 이 파라미터를 생략한 호출은 런타임에 `IllegalArgumentException`을 발생시킵니다. 기본 대화 ID는 제공되지 않습니다.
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

#### 커스텀 템플릿 {#_custom_template}

`VectorStoreChatMemoryAdvisor`는 기본 템플릿을 사용하여 조회된 대화 메모리로 시스템 메시지를 보강합니다. `.promptTemplate()` 빌더 메서드를 통해 직접 작성한 `PromptTemplate` 객체를 전달하여 이 동작을 커스터마이즈할 수 있습니다.

::: info
여기서 제공되는 `PromptTemplate`은 어드바이저가 조회된 메모리를 시스템 메시지와 병합하는 방식을 커스터마이즈합니다. 이는 어드바이저가 실행되기 **전**에 초기 사용자/시스템 프롬프트 내용의 렌더링에 영향을 미치는 `ChatClient` 자체의 `TemplateRenderer` 설정(`.templateRenderer()` 사용)과는 다릅니다. 클라이언트 수준의 템플릿 렌더링에 대한 자세한 내용은 [ChatClient Prompt Templates](./chatclient.md#_prompt_templates)를 참조하세요.
:::

커스텀 `PromptTemplate`은 모든 `TemplateRenderer` 구현체를 사용할 수 있습니다(기본적으로 [StringTemplate](https://www.stringtemplate.org/) 엔진 기반의 `StPromptTemplate`을 사용함). 중요한 요구 사항은 템플릿에 다음 두 개의 플레이스홀더가 포함되어야 한다는 점입니다:

- 원래 시스템 메시지를 전달받을 `instructions` 플레이스홀더
- 조회된 대화 메모리를 전달받을 `long_term_memory` 플레이스홀더

## Chat Model에서의 메모리 {#_memory_in_chat_model}

`ChatClient` 대신 `ChatModel`을 직접 사용하는 경우 메모리를 명시적으로 관리할 수 있습니다:

```java
// 메모리 인스턴스 생성
ChatMemory chatMemory = MessageWindowChatMemory.builder().build();
String conversationId = "007";

// 첫 번째 상호작용
UserMessage userMessage1 = new UserMessage("My name is James Bond");
chatMemory.add(conversationId, userMessage1);
ChatResponse response1 = chatModel.call(new Prompt(chatMemory.get(conversationId)));
chatMemory.add(conversationId, response1.getResult().getOutput());

// 두 번째 상호작용
UserMessage userMessage2 = new UserMessage("What is my name?");
chatMemory.add(conversationId, userMessage2);
ChatResponse response2 = chatModel.call(new Prompt(chatMemory.get(conversationId)));
chatMemory.add(conversationId, response2.getResult().getOutput());

// 응답에 "James Bond"가 포함됩니다.
```

## 세션 메모리로 마이그레이션 {#chat-memory-migration}

[세션 메모리(Session memory)](./session.md)는 `ChatMemory` API를 대체합니다.
세션은 대화를 이벤트의 추가 전용(append-only) 로그로 보관하며, 프롬프트는 이 로그의 뷰(view)로부터 빌드되므로 윈도우나 압축(compaction) 처리 시에도 대화 내용이 손실되지 않고 턴이 중간에 끊기지 않습니다.

| 챗 메모리 (Chat memory) | 세션 메모리 (Session memory) |
| --- | --- |
| `MessageChatMemoryAdvisor.builder(chatMemory)` | `SessionAdvisors.builder(sessionService)` (`spring-ai-session-advisor` 제공) |
| `ChatMemory.CONVERSATION_ID` | 동일한 키인 `MemoryAdvisor.CONVERSATION_ID`, 또는 `SessionAdvisors.session(conversationId)` |
| `MessageWindowChatMemory`, `maxMessages` | 메모리 어드바이저의 윈도우, `EventFilter.lastN`, 또는 [컴팩션(compaction)](./session/compaction.md) |
| `chatMemory.get(id)`, `add(id, messages)`, `clear(id)` | `sessionService.getActiveMessages(id)`, `appendMessage(id, message)`, `delete(id)`; 세션을 먼저 생성하려면 `findOrCreate` |
| `ChatMemoryRepository`, `InMemoryChatMemoryRepository` | `SessionRepository`, `InMemorySessionRepository` |
| `JdbcChatMemoryRepository`, `spring-ai-starter-model-chat-memory-repository-jdbc` | `JdbcSessionRepository`, `spring-ai-starter-model-session-jdbc`: PostgreSQL, MySQL, MariaDB, Microsoft SQL Server 및 H2 |
| Cassandra, Neo4j, MongoDB 및 Redis 레포지토리; HSQLDB, Oracle 및 SQLite 방언 | 아직 세션 대응 모듈이 없습니다. 해당 모듈들이 제거되는 3.0.0 이전에 지원될 예정입니다. 그 전까지는 저장소의 경우 `SessionRepository`를 구현하고 `spring-ai-test`의 `AbstractSessionRepositoryContractTests`로 직접 검증할 수 있으며, 방언의 경우 `JdbcSessionRepositoryDialect`를 구현할 수 있습니다. |

컨텍스트 키는 동일하게 유지되므로 `ChatMemory.CONVERSATION_ID`를 설정한 요청은 변경 없이 세션 어드바이저에 전달됩니다:

```java
// 이전 (Before)
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory).build())
    .build();

// 이후 (After)
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(SessionAdvisors.builder(sessionService).build())
    .build();

chatClient.prompt()
    .user("Hello")
    .advisors(SessionAdvisors.session(conversationId))
    .call()
    .content();
```

클래스패스에 `spring-ai-starter-model-session-jdbc`가 있으면 애플리케이션의 `DataSource`를 기반으로 `SessionService`가 자동 구성됩니다.

두 저장소는 테이블을 공유하지 않습니다. 즉, `SPRING_AI_CHAT_MEMORY`에 보관된 대화는 세션 메모리에서 읽지 않습니다.