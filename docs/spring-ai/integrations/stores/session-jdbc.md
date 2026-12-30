# JDBC 仓库

`spring-ai-session-jdbc` 将会话存储在关系型数据库中。
它开箱即用支持 PostgreSQL、MySQL、MariaDB、Microsoft SQL Server、H2 和 HSQLDB。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-session-jdbc</artifactId>
</dependency>
```

## 表 {#_tables}

```text
AI_SESSION          session metadata: id, created_at, expires_at, metadata JSON, event_version
AI_SESSION_INDEX    the indexed metadata attributes: session_id, attr_name, attr_value (FK → AI_SESSION)
AI_SESSION_EVENT    the event log, ordered by a database-assigned seq (FK → AI_SESSION, ON DELETE CASCADE)
```

该日志仅支持追加（append-only）：压缩操作会追加一行 `COMPACTION`，通过事件 ID 指定活动视图，且绝不会更新或删除任何行。

## 架构 {#_schema}

架构脚本位于类路径（classpath）中。
每种受支持的数据库都有一个根据数据库元数据检测出的方言（dialect）以及对应的脚本：

| 数据库 | 方言 | 脚本 |
| --- | --- | --- |
| PostgreSQL | `PostgresJdbcSessionRepositoryDialect` | `org/springframework/ai/session/jdbc/schema-postgresql.sql` |
| MySQL, MariaDB | `MysqlJdbcSessionRepositoryDialect` | `org/springframework/ai/session/jdbc/schema-mysql.sql` |
| Microsoft SQL Server（2016 及更高版本） | `SqlServerJdbcSessionRepositoryDialect` | `org/springframework/ai/session/jdbc/schema-sqlserver.sql` |
| H2 | `H2JdbcSessionRepositoryDialect` | `org/springframework/ai/session/jdbc/schema-h2.sql` |
| HSQLDB | `HsqldbJdbcSessionRepositoryDialect` | `org/springframework/ai/session/jdbc/schema-hsqldb.sql` |

其他数据库在启动时将被拒绝并抛出 `IllegalStateException`；如需使用其他数据库，请实现 `JdbcSessionRepositoryDialect` 并将其传递给构建器。
使用自动配置时，可以通过 `JdbcSessionRepositoryBuilderCustomizer` Bean 进行传递；请参阅[自动配置](#session-jdbc-auto-configuration)。

使用自动配置时，`initialize-schema` 会在启动时应用该脚本。
否则，请使用 Spring Boot 的 SQL 初始化功能（如 `spring.sql.init.schema-locations=classpath:org/springframework/ai/session/jdbc/schema-postgresql.sql`），或者将脚本复制到您的数据库迁移工具中。
这些脚本均可安全地重复运行。

## 手动 Bean 配置 {#_manual_bean_setup}

```java
@Bean
SessionRepository sessionRepository(DataSource dataSource) {
    return JdbcSessionRepository.builder()
        .dataSource(dataSource)                               // 自动检测方言
        .build();
}

@Bean
SessionService sessionService(SessionRepository sessionRepository) {
    return DefaultSessionService.builder().sessionRepository(sessionRepository).build();
}
```

构建器支持以下可选的重写项：

```java
JdbcSessionRepository.builder()
    .dataSource(dataSource)
    .dialect(new PostgresJdbcSessionRepositoryDialect())      // 显式指定方言
    .transactionManager(transactionManager)                   // 自定义事务管理器
    .jsonMapper(jsonMapper)                                   // 元数据与有效负载的 JSON 序列化
    .indexedAttributes(Set.of("tenant"))                      // 除主体名称外
    .build();
```

## 设计说明 {#_design_notes}

**事件序列化。**
事件存储在四个列中：`event_type`、`message_type`（携带消息的事件对应的 `MessageType`，否则为 `NULL`）、`message_content`（该消息的纯文本，作为独立列存储以便存储进行搜索）以及 `payload`（JSON 格式，绝不为 `NULL`）。
会话和事件的 `metadata` 列同样也是 JSON 格式且绝不为 `NULL`；如果是基于早期脚本创建的表（当时这些列允许为 null），则需要添加该约束。
对于包含消息的事件，有效负载保存了消息有序的 Spring AI ``MessagePart` 及其元数据，并使用各部分自身的多态 JSON 进行序列化，从而确保媒体、工具调用、工具结果以及提供方签名的推理在往返序列化后均能完整保留。
对于任何其他事件类型，它保存的是 `SessionEvent.getPayload()``。
`SessionEventCodec` 定义了这种结构，因此您的自定义存储也可以保持相同的规范。

**幂等追加。**
`appendEvent` 在插入前会在会话行锁保护下查找事件 ID。
若相同的 ID 已存储在同一会话中，则视为重试追加并作为空操作（no-op）处理；若该 ID 已被其他会话使用，则会被拒绝。
先进行检查而不是依赖唯一约束冲突，可以防止重放操作导致调用方外层事务被标记为仅回滚（rollback-only），或者在 PostgreSQL 以及启用了 `XACT_ABORT ON` 的 SQL Server 上中止事务。
出于同样的原因，`saveIfAbsent` 在这两个数据库上也避免了违反约束：PostgreSQL 上的 `INSERT … ON CONFLICT DO NOTHING` 和 SQL Server 上的仅插入 `MERGE` 会通过更新计数报告已存在的 ID。

**乐观并发。**
每追加一个新事件以及每次成功执行 `appendEvents` 时，`AI_SESSION` 的 `event_version` 列都会递增。
`appendEvents` 在插入之前会通过 `UPDATE … WHERE event_version = ?` 获取版本号，因此两个并发的压缩操作不可能同时写入边界。
`appendEvent` 同样会在相同的行锁下先递增版本号，因此压缩操作绝不会遗漏正在追加的事件：该事件的 `seq` 仅在压缩提交后才会分配，并作为自压缩之后追加的事件进入视图。

![压缩与并发追加](/spring-ai/session/session-jdbc-append-sequence.svg)

**活动视图。**
带有视图标志的读取操作会选择会话中最新的 `COMPACTION` 行，在单次查询中获取其指定的行以及从该边界起按 `seq` 排序的每一行，并交由 `EventFilter.apply` 按视图顺序排列、过滤和应用窗口。

**窗口。**
`lastN` 窗口对应 `ORDER BY seq DESC LIMIT ?`，在 SQL Server 上则为 `OFFSET 0 ROWS FETCH NEXT ? ROWS ONLY`。
当窗口边界落在轮次（turn）中间时，会利用 `(session_id, seq)` 索引执行一次有界额外查询，获取最近的上一个用户消息与窗口之间的行，从而确保窗口保持轮次的完整性。
会话的最新边界会在每次读取视图之前读取，由 `(session_id, event_type, seq)` 索引提供支持。

**键区分大小写。**
在 MySQL 和 MariaDB 上，ID 和索引列使用 `utf8mb4_bin` 排序规则（collation），在 SQL Server 上使用 `Latin1_General_100_BIN2` 排序规则，因此与其他数据库一样，`findByMetadata` 和 ID 查找均区分大小写。
这三种数据库以及 HSQLDB 在比较键时会忽略尾随空格，因此会话 ID 或事件 ID 绝不能仅通过尾随空格来区分：在这些数据库中，`abc` 和带空格的 `abc ` 会被视为相同的 ID，而在 PostgreSQL 和 H2 上则被视为不同的 ID。
`findByMetadata` 不受影响，因为它会在查询返回的会话上重新比对完整的值。

**索引属性。**
在每次保存时，仓库都会将配置为建立索引的元数据条目（始终包括 `SessionAttributes.PRINCIPAL_NAME`）复制到 `AI_SESSION_INDEX` 中，每个属性一行，取值的前 512 个字符；随后会在查询返回的会话上对完整值进行比对，因此该行充当前缀索引，而非匹配结果。
`findByMetadata(name, value)` 是针对该表的一次查询，并对其返回结果进行精确匹配。

**`synthetic` 列**作为独立列存储，而不仅存在于元数据 JSON 中，因此 `excludeSynthetic` 是一个 SQL 谓词，而非进程内扫描。

**搜索。**
`searchEvents` 是对会话的消息行执行的单次查询：每个关键字对应一个 `LOWER(COALESCE(message_content, '')) LIKE LOWER(?) ESCAPE '!'` 谓词，通过 `OR` 或 `AND` 连接，并按 `seq` 排序。
数据库会将两端都转换为小写，因此使用同一套规则对关键字和文本进行折叠。
关键字两端绑定 `%`，并对 `!`、`%` 和 `_` 进行转义，在 SQL Server 上还会转义 `[`，以便作为纯文本进行匹配。
分页从第一个匹配项开始读取：查询限制在当前页及其前面的页面，仓库保留该页。
这里没有文本索引：搜索会扫描单个会话的行，并由 `(session_id, seq)` 索引限定范围。
方言可以通过 `getKeywordPredicate()` 和 `toKeywordParameter(keyword)` 来更改谓词及绑定的值。

## 自动配置 {#session-jdbc-auto-configuration}

Starter 组件 `spring-ai-starter-model-session-jdbc` 随 Spring Boot 的 JDBC starter 一起提供了两项自动配置。
当存在唯一的 `DataSource` Bean 时，`JdbcSessionRepositoryAutoConfiguration` 会创建一个 `JdbcSessionRepository`；而无论底层实现是什么，`SessionServiceAutoConfiguration` 都会在唯一的 `SessionRepository` Bean 之上创建一个 `DefaultSessionService`。
两者均使用 `@ConditionalOnMissingBean`：声明您自己任一类型的 Bean，自动配置就会退让。
当应用程序的唯一 `PlatformTransactionManager` 基于相同的 `DataSource`（JDBC、JPA 或 Hibernate）或是 JTA 事务管理器时，仓库会在该管理器中执行其写入操作；对于任何其他事务管理器（例如用于消息代理或文档存储的管理器），它会使用自带的 `DataSourceTransactionManager`。
同样，当应用程序的唯一 `JdbcTemplate`（携带 `spring.jdbc.template.*` 设置）基于相同的 `DataSource` 时，仓库会使用它来执行语句，否则使用自带的 `JdbcTemplate`。
`SessionServiceDecorator` Bean 可用于包装自动配置的服务，以处理授权等横切关注点，而无需对每个 `SessionService` Bean 进行后置处理。

`JdbcSessionRepositoryBuilderCustomizer` Bean 可以在不替换整个 Bean 的情况下修改自动配置仓库的构建器：

```java
@Bean
JdbcSessionRepositoryBuilderCustomizer sessionJsonMapper() {
    JsonMapper sessionMapper = JsonMapper.builder().addModule(new MyMetadataModule()).build();
    return builder -> builder.jsonMapper(sessionMapper);
}
```

Mapper 的配置决定了元数据和有效负载的存储格式，因此请保持其稳定性。
建议为仓库提供独立的 Mapper，而不是使用应用程序的 `JsonMapper` Bean，因为后者的 `spring.jackson.*` 设置可能会由于其他原因发生变动。

Customizer 按照其顺序在自动配置设置了数据源、索引属性、`JdbcTemplate` 和事务管理器之后，且紧邻构建仓库之前被应用。
Customizer 可以设置 JSON 映射器和方言，并替换 `JdbcTemplate`、事务管理器以及索引属性。
它设置的索引属性会直接替换 `spring.ai.session.repository.jdbc.indexed-attributes` 中的属性，而不是追加到其中。
Customizer 必须将仓库保持在自动配置的 `DataSource` 上：绝不能设置其他数据源，其设置的 `JdbcTemplate` 必须直接或通过 `TransactionAwareDataSourceProxy` 基于该数据源，且其设置的事务管理器必须管理该数据源（即基于该数据源的 JDBC、JPA 或 Hibernate 管理器，或者是 JTA 管理器）。
自动配置会在应用 Customizer 之后检查构建器，若不符合要求则会导致启动失败。
若要在其他 `DataSource` 上创建仓库，请声明您自己的 `SessionRepository` Bean。

Customizer 还可以为未内置支持的数据库指定方言，否则自动配置在启动时会将其拒绝。
此类数据库还需要专属的架构脚本：可通过 `spring.ai.session.repository.jdbc.schema` 和 `spring.ai.session.repository.jdbc.initialize-schema=always` 进行设置，或使用数据库迁移工具创建相关表。

| 属性 | 默认值 | 描述 |
| --- | --- | --- |
| `spring.ai.session.time-to-live` | `60d` | 服务创建的会话在未指定存活时间时的默认存活时间；可为任意 `Duration`，如 `2h` 或 `30d`。 |
| `spring.ai.session.allow-system-messages` | `false` | 是否允许在会话中存储 `SystemMessage`；请参阅[系统消息](../../memory/session/system-messages.md)。 |
| `spring.ai.session.repository.jdbc.initialize-schema` | `embedded` | 架构脚本的运行契机：`embedded`（嵌入式数据库，例如 H2）、`always` 或 `never`。 |
| `spring.ai.session.repository.jdbc.schema` | `classpath:org/springframework/ai/session/jdbc/schema-@@platform@@.sql` | 架构脚本路径；`@@platform@@` 解析为检测到的数据库。 |
| `spring.ai.session.repository.jdbc.platform` | detected | 覆盖用于解析 `@@platform@@` 的平台检测结果。 |
| `spring.ai.session.repository.jdbc.continue-on-error` | `true` | 当架构脚本执行失败时是否继续启动。 |
| `spring.ai.session.repository.jdbc.indexed-attributes` | empty | 除主体名称外要建立索引的元数据键，以便 `findByMetadata` 能够对其进行响应。 |

## 实现仓库 {#session-jdbc-custom}

存储实现 `SessionRepository` 时需遵循一条准则：后端负责筛选，核心负责解释。
过滤与窗口化是后端的职责，因为其开销会随日志增长；压缩的语义则由核心模块决定，并以普通写入的形式交给后端执行。

- **读取操作将过滤器下推。**
  `findEvents(sessionId, filter)` 在查询中对类型、合成（synthetic）标志和窗口进行求值。
  `EventFilter.apply(events)` 是针对以列表形式保存日志的参考实现；对于存储本身无法表达的逻辑，可使用它。
  视图读取会获取最新边界指定的行以及从该边界起的所有行，并交由 `EventFilter.apply` 进行投影、过滤和应用窗口。
  `lastN` 窗口保持轮次的完整性，如[过滤器页面](../../memory/session/event-filter.md#session-event-filter-turns)所述。
- **搜索也可以下推。**
  `searchEvents(sessionId, query)` 具有默认实现，用于读取日志并运行 `EventQuery.apply(events)`。
  当存储能够在查询中直接进行文本匹配时，可重写该方法，但需与参考实现保持一致：针对全量日志、仅限消息事件、绝不包含合成事件，且按时间由旧到新排序。
- **事件具有统一的持久化形态。**
  `SessionEventCodec` 将事件编码为其类型、消息类型、文本和 JSON 有效负载，并能将其解码还原。
- **压缩是一种追加操作。**
  `appendEvents(sessionId, events, expectedVersion)` 在一次经过版本检查的写入中追加边界及其摘要事件，并在版本过时时返回 `false`。
  已存在的事件绝不会移动、更改或消失；`CompactionBoundary.project(log)` 为参考投影实现。
- **`findByMetadata` 是唯一的作用域查找**：所有存储都会对 `SessionAttributes.PRINCIPAL_NAME` 建立索引。

`spring-ai-test` 提供了 `AbstractSessionRepositoryContractTests` 测试套件，内存版、H2、HSQLDB、PostgreSQL、MySQL、MariaDB 以及 SQL Server 仓库均运行该套件。
继承它并返回您的仓库实例：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-test</artifactId>
    <scope>test</scope>
</dependency>
```

```java
class MySessionRepositoryContractTests extends AbstractSessionRepositoryContractTests {

    @Override
    protected SessionRepository createRepository() {
        return new MySessionRepository(/* 全新或已清空的存储 */);
    }

}
```

它涵盖了幂等追加、版本规则、并发创建下的 `saveIfAbsent`、过期清理、所有过滤条件与窗口，以及所有压缩规则：过时版本下的原子追加、被拒绝的 ID，以及跨链式边界由边界定义的视图。