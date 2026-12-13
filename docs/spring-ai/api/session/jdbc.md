# JDBC 仓库

`spring-ai-session-jdbc` 将会话存储在关系型数据库中。
它开箱即用支持 PostgreSQL、MySQL、MariaDB、Microsoft SQL Server 以及 H2。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-session-jdbc</artifactId>
</dependency>
```

## 表 {#_tables}

```text
AI_SESSION          会话元数据：id、created_at、expires_at、metadata JSON、event_version
AI_SESSION_INDEX    索引的元数据属性：session_id、attr_name、attr_value (FK → AI_SESSION)
AI_SESSION_EVENT    事件日志，按数据库分配的 seq 排序 (FK → AI_SESSION, ON DELETE CASCADE)
```

日志是仅追加（append-only）的：压缩操作会追加一行 `COMPACTION`，通过事件 ID 指定活动视图，并且绝不会更新或删除行。

## 架构 {#_schema}

架构脚本位于类路径（classpath）中。
每种受支持的数据库都对应一个从数据库元数据中检测到的方言（dialect）以及一个脚本：

| 数据库 | 方言 | 脚本 |
| --- | --- | --- |
| PostgreSQL | `PostgresJdbcSessionRepositoryDialect` | `org/springframework/ai/session/jdbc/schema-postgresql.sql` |
| MySQL, MariaDB | `MysqlJdbcSessionRepositoryDialect` | `org/springframework/ai/session/jdbc/schema-mysql.sql` |
| Microsoft SQL Server (2016 及更高版本) | `SqlServerJdbcSessionRepositoryDialect` | `org/springframework/ai/session/jdbc/schema-sqlserver.sql` |
| H2 | `H2JdbcSessionRepositoryDialect` | `org/springframework/ai/session/jdbc/schema-h2.sql` |

其他数据库在启动时将被拒绝，并抛出 `IllegalStateException`；若要使用其他数据库，请实现 `JdbcSessionRepositoryDialect` 并将其传入 builder。

使用自动配置时，`initialize-schema` 会在启动时应用该脚本。
否则，请使用 Spring Boot 的 SQL 初始化：`spring.sql.init.schema-locations=classpath:org/springframework/ai/session/jdbc/schema-postgresql.sql`，或将该脚本复制到您的数据库迁移工具中。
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

Builder 支持以下可选的覆盖设置：

```java
JdbcSessionRepository.builder()
    .dataSource(dataSource)
    .dialect(new PostgresJdbcSessionRepositoryDialect())      // 显式指定方言
    .transactionManager(transactionManager)                   // 您自定义的事务管理器
    .jsonMapper(jsonMapper)                                   // 元数据与有效负载的 JSON 序列化
    .indexedAttributes(Set.of("tenant"))                      // 除主体名称外
    .build();
```

## 设计说明 {#_design_notes}

**事件序列化。**
事件存储在四个列中：`event_type`、`message_type`（携带消息的事件的 `MessageType`，否则为 `NULL`）、`message_content`（该消息的纯文本内容，独立为一列以便存储能够对其进行搜索）以及 `payload`（JSON，绝不为 `NULL`）。
会话与事件的 `metadata` 列同样为 JSON 格式且绝不为 `NULL`；对于从早期脚本创建的表（当时这些列可为 null），需要添加该约束。
对于包含消息的事件，有效负载保存消息按顺序排列的 Spring AI ``MessagePart` 及其元数据，并使用 part 自身的多态 JSON 进行序列化，因此媒体、工具调用、工具结果以及提供商签名的推理内容均能在往返中完好保存。
对于任何其他事件类型，它保存 `SessionEvent.getPayload()``。
`SessionEventCodec` 定义了此结构，因此您自定义的存储也可以保留相同的形式。

**幂等追加。**
`appendEvent` 在插入之前，会在会话行锁保护下查找该事件 ID。
若相同的会话中已存储该 ID，则视为重试追加并执行空操作（no-op）；若该 ID 已被其他会话使用，则会被拒绝。
先行检查（而非依赖唯一约束冲突）可以防止重放操作将调用方的外层事务标记为仅回滚（rollback-only），或防止在 PostgreSQL 以及启用了 `XACT_ABORT ON` 的 SQL Server 上中止事务。
出于同样的原因，`saveIfAbsent` 在这两个数据库上也避免了违反约束：PostgreSQL 上的 `INSERT … ON CONFLICT DO NOTHING` 以及 SQL Server 上仅用于插入的 `MERGE` 会通过更新计数来反映 ID 是否已存在。

**乐观并发。**
每当追加新事件以及每次 `appendEvents` 成功时，`AI_SESSION` 的 `event_version` 列都会递增。
`appendEvents` 在插入前会通过 `UPDATE … WHERE event_version = ?` 锁定版本，因此两个并发的压缩操作无法同时确定边界。
`appendEvent` 同样会在同一个行锁下首先递增版本号，这样压缩操作绝不会遗漏正在追加的事件：只有当压缩提交后，才会为该事件分配 `seq`，并将其作为压缩之后追加的内容纳入视图。

![压缩与并发追加](/spring-ai/session/session-jdbc-append-sequence.svg)

**活动视图。**
带有视图标志的读取操作会选择会话最新的 `COMPACTION` 行，在单次查询中获取其指定的所有行以及从该边界起的所有行（按 `seq` 排序），并让 `EventFilter.apply` 将它们按视图顺序排列、进行过滤和窗口化处理。

**窗口。**
`lastN` 窗口对应 `ORDER BY seq DESC LIMIT ?`，或者在 SQL Server 上对应 `OFFSET 0 ROWS FETCH NEXT ? ROWS ONLY`。
当窗口落在对话轮次（turn）中间时，会通过 `(session_id, seq)` 索引执行一次有界的额外查询，获取距离最近的前一条用户消息与该窗口之间的所有行，从而确保窗口保持轮次的完整性。
在每次视图之前读取的会话最新边界，则由 `(session_id, event_type, seq)` 索引提供支持。

**键区分大小写。**
在 MySQL 和 MariaDB 上，ID 和索引列使用 `utf8mb4_bin` 排序规则，而在 SQL Server 上使用 `Latin1_General_100_BIN2` 排序规则，因此与其他数据库一样，`findByMetadata` 和 ID 查找均区分大小写。
这三种数据库在比较键时会忽略尾随空格，因此会话 ID 或事件 ID 之间绝不能仅因尾随空格而不同：在这些数据库中，`abc` 和带有后置空格的 `abc ` 会被视为相同的 ID，而在 PostgreSQL 和 H2 上则被视为不同的 ID。
`findByMetadata` 不受此影响，因为它会对查询返回的会话再次比较完整的值。

**索引属性。**
在每次保存时，仓库会将配置为需索引的元数据条目（始终包含 `SessionAttributes.PRINCIPAL_NAME`）复制到 `AI_SESSION_INDEX` 中，每个属性一行，取值的前 512 个字符；随后在查询返回的会话上比较完整的值，因此该行记录属于前缀索引，而非最终匹配。
`findByMetadata(name, value)` 针对该表执行一次查询，并对返回的结果进行精确匹配。

**`synthetic` 列**独立存储，而不仅仅存在于元数据 JSON 中，因此 `excludeSynthetic` 是一个 SQL 谓词，而非进程内扫描。

**搜索。**
`searchEvents` 是针对会话消息行的一次查询：每个关键字对应一个 `LOWER(COALESCE(message_content, '')) LIKE LOWER(?) ESCAPE '!'` 谓词，使用 `OR` 或 `AND` 连接，并按 `seq` 排序。
数据库会将两端都转换为小写，因此使用同一套规则对关键字和文本进行大小写折叠。
关键字被绑定在两个 `%` 之间，其中的 `!`、`%` 和 `_` 均被转义（在 SQL Server 上 `[` 也会被转义），以便将其作为文本进行匹配。
分页是从第一个匹配项开始读取：查询范围限制为当前页及其前面的所有页，然后由仓库保留目标页。
此处没有文本索引：搜索会扫描单个会话的所有行，扫描范围受 `(session_id, seq)` 索引限制。
方言可以通过 `getKeywordPredicate()` 和 `toKeywordParameter(keyword)` 自定义谓词及绑定值。

## 自动配置 {#_auto_configuration}

Starter 组件 `spring-ai-starter-model-session-jdbc` 随 Spring Boot 的 JDBC starter 一并引入了两个自动配置类。
当存在单个 `DataSource` bean 时，`JdbcSessionRepositoryAutoConfiguration` 会创建 `JdbcSessionRepository`；而 `SessionServiceAutoConfiguration` 则会在单个 `SessionRepository` bean（无论其具体实现为何）之上创建 `DefaultSessionService`。
两者均使用了 `@ConditionalOnMissingBean`：只要您声明了任一类型的自定义 bean，自动配置就会退让。
当应用程序的单个 `PlatformTransactionManager` 基于相同的 `DataSource`（无论是 JDBC、JPA 还是 JTA 事务管理器）时，仓库会在该事务管理器中执行写入操作；如果配置了其他事务管理器（例如用于消息代理或文档存储的管理器），仓库将使用其自身的 `DataSourceTransactionManager`。
`SessionServiceDecorator` bean 可以包装自动配置的服务，以处理授权等横切关注点，而无需后置处理每一个 `SessionService` bean。

| 属性 | 默认值 | 描述 |
| --- | --- | --- |
| `spring.ai.session.time-to-live` | `60d` | 服务创建未自带生存时间的会话时的生存时间；可为任意 `Duration`，例如 `2h` 或 `30d`。 |
| `spring.ai.session.allow-system-messages` | `false` | 是否允许在会话中存储 `SystemMessage`；参见[系统消息](./system-messages.md)。 |
| `spring.ai.session.repository.jdbc.initialize-schema` | `embedded` | 何时运行架构脚本：`embedded`（嵌入式数据库，如 H2）、`always` 或 `never`。 |
| `spring.ai.session.repository.jdbc.schema` | `classpath:org/springframework/ai/session/jdbc/schema-@@platform@@.sql` | 架构脚本；`@@platform@@` 会解析为检测到的数据库。 |
| `spring.ai.session.repository.jdbc.platform` | detected | 覆盖用于解析 `@@platform@@` 的平台检测结果。 |
| `spring.ai.session.repository.jdbc.continue-on-error` | `true` | 当架构脚本执行失败时是否继续启动。 |
| `spring.ai.session.repository.jdbc.indexed-attributes` | empty | 除主体名称外需要建立索引的元数据键，以便 `findByMetadata` 支持根据它们进行查询。 |

## 实现自定义仓库 {#session-jdbc-custom}

存储实现 `SessionRepository` 须遵循一条准则：后端负责筛选，核心负责解释。
过滤和窗口化处理是后端的工作，因为其开销会随日志增长；而压缩的含义则由核心决定，并以普通写入的形式交给后端执行。

- **读取操作下推过滤器。**
  `findEvents(sessionId, filter)` 会在查询中对类型、合成标志（synthetic flag）以及窗口进行求值。
  `EventFilter.apply(events)` 是针对以列表形式保存日志的参考实现；对于存储无法表达的逻辑，可使用它来处理。
  视图读取会获取最新边界所指定的行以及从该边界起的所有行，并让 `EventFilter.apply` 对它们进行投影、过滤和窗口化处理。
  `lastN` 窗口会保持轮次的完整性，如[过滤器页面](./event-filter.md#session-event-filter-turns)所述。
- **搜索同样可以下推。**
  `searchEvents(sessionId, query)` 具有默认实现，会读取日志并运行 `EventQuery.apply(events)`。
  当存储可以在其查询中匹配文本时，请重写此方法，并与参考实现保持一致：涵盖完整日志、仅限消息事件、绝不包含合成事件，且按时间由远及近排序。
- **事件具有统一的持久化形态。**
  `SessionEventCodec` 将事件编码为其类型、消息类型、文本及 JSON 有效负载，并能反向解码。
- **压缩是一次追加操作。**
  `appendEvents(sessionId, events, expectedVersion)` 在一次受版本检查保护的写入中追加边界及其摘要事件，若版本过期则返回 `false`。
  现有的事件绝不会被移动、更改或消失；`CompactionBoundary.project(log)` 是参考投影实现。
- **`findByMetadata` 是唯一的受作用域限制的查找操作**：每个存储都会为 `SessionAttributes.PRINCIPAL_NAME` 建立索引。

`spring-ai-test` 提供了 `AbstractSessionRepositoryContractTests`，这是内存版、H2、PostgreSQL、MySQL、MariaDB 和 SQL Server 仓库所运行的测试套件。
继承该类并返回您的仓库：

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
        return new MySessionRepository(/* a fresh or emptied store */);
    }

}
```

它涵盖了幂等追加、版本规则、并发创建下的 `saveIfAbsent`、过期清理、每项过滤标准与窗口，以及所有压缩规则：过期版本下的原子追加、被拒绝的 ID，以及跨链式边界由边界定义的视图。