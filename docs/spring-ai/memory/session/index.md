# Session API

Session API 将对话中发生的事情保留为仅追加（append-only）的事件日志。
它的首要用途是会话记忆：模型看到的 prompt 是根据该日志的视图构建的。
该日志并不局限于对话消息：应用程序或库也可以在其中记录自己的事件，例如 agent harness 的状态，如[扩展点](./extending.md)中所述。
相比 [Chat Memory](../chat-memory.md) 按每个对话 ID 存储扁平的消息列表，会话则为智能体在长对话中提供了所需的功能：

- **结构化事件。**
  每条消息都是一个包含 ID、时间戳、所属会话以及元数据的 `SessionEvent`；其他事件类型也在同一日志中记录所发生的操作。
- **轮次感知压缩。**
  触发器决定历史记录何时变得过大，策略则决定哪些内容移出视图，且始终在轮次边界上进行，从而使模型绝不会看到缺少结果的工具调用或缺少问题的回答。
  压缩永远不会修改日志：它只会追加一个边界，用于定义自此之后的视图。
- **仓库 SPI。**
  `SessionRepository` 提供了用于测试的内存实现和用于生产环境的 JDBC 实现；你自己的存储实现也可以通过相同的契约测试。

会话即状态；在其上运行的组件则不是。
配备会话 Advisor 的 `ChatClient` 就是这样的一种运行时，即一种 harness：它读取视图、调用模型、追加发生的事情，且自身不保留任何状态，因此一个轮次可由任意实例运行，而下一个轮次则可由另一个实例运行。
另一个 harness（例如你自定义的循环）可以通过同一个 `SessionService` 在同一个会话上运行。

## 模块 {#session-modules}

| 模块 | 构件 | 内容 |
| --- | --- | --- |
| Session | `spring-ai-session` | 核心部分：`Session`、`SessionEvent`、`SessionService`、包含 `InMemorySessionRepository` 的 `SessionRepository`、`EventFilter` 和压缩功能，包括 `ChatModelSummarizer`。不依赖 `ChatClient`。 |
| Session Advisor | `spring-ai-session-advisor` | `ChatClient` 集成：`SessionMemoryAdvisor`、`SessionTurnAdvisor` 和 `SessionAdvisors`。 |
| JDBC Session | `spring-ai-session-jdbc` | 适用于 PostgreSQL、MySQL、MariaDB、Microsoft SQL Server、H2 和 HSQLDB 的 `JdbcSessionRepository`，附带架构脚本。 |
| 自动配置 | `spring-ai-autoconfigure-model-session`、`spring-ai-autoconfigure-model-session-jdbc` | `SessionService` 和 `JdbcSessionRepository` Bean 及其属性。 |
| Starter | `spring-ai-starter-model-session-jdbc` | 上述所有内容以及 Spring Boot 的 JDBC starter。 |

## 快速入门 {#_quick_start}

添加 starter：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-session-jdbc</artifactId>
</dependency>
```

当应用程序具有单个 `DataSource` Bean，或者标有 `@Primary` 的 Bean 时，Spring Boot 会创建一个 `JdbcSessionRepository` 和一个 `SessionService` Bean，从数据库元数据中检测 SQL 方言，并初始化嵌入式数据库的架构。
同样，`SessionService` Bean 也需要单个或主要的 `SessionRepository` Bean。
如果没有 JDBC starter，除非你自己声明一个 `SessionRepository` Bean，否则不会存在任何 `SessionService` Bean。
在开发环境中使用 PostgreSQL 或 MySQL 时，可以通过 `spring.ai.session.repository.jdbc.initialize-schema=always` 来初始化架构。

将 Advisor 装配到 `ChatClient` 中，并在每次调用时传递会话 ID：

```java
@Bean
ChatClient chatClient(ChatModel chatModel, SessionService sessionService) {
    return ChatClient.builder(chatModel)
        .defaultAdvisors(SessionAdvisors.builder(sessionService)
            .compaction(new TurnCountTrigger(20), WindowCompactionStrategy.builder().lastTurns(10).build())
            .build())
        .build();
}

String answer = chatClient.prompt()
    .user("Hello!")
    .advisors(SessionAdvisors.session("session-abc"))
    .call()
    .content();
```

尚不存在的会话将在首次使用时创建。
每次调用都必须提供会话 ID：没有回退机制，因为共享默认会话会悄悄合并不同用户的历史记录。

在不使用 Spring Boot 或在测试中，可以在内存仓库的基础上构建该服务：

```java
SessionService sessionService = DefaultSessionService.builder()
    .sessionRepository(InMemorySessionRepository.builder().build())
    .build();
```

::: info
`InMemorySessionRepository` 仅用于测试和演示：会话在重启时会丢失，且不会跨实例共享。
:::

## 后续步骤 {#_where_to_go_next}

- [概念](./concepts.md)：会话、事件、轮次、活跃视图以及 `SessionService` API。
- [事件过滤](./event-filter.md)：读取操作返回的内容，以及为什么窗口要保持轮次的完整性。
- [压缩](./compaction.md)：触发器、窗口策略、摘要生成以及压缩过程是如何记录的。
- [召回](./recall.md)：对日志的关键字搜索，以及将其提供给模型的 `conversation_search` 工具。
- [系统消息](./system-messages.md)：为什么系统提示词属于配置，以及选择性存储它的方式。
- [ChatClient 集成](./chat-client.md)：Advisor、它们的上下文键以及它们存储的内容。
- [JDBC 仓库](../../integrations/stores/session-jdbc.md)：数据表、方言、自动配置属性，以及如何编写自定义仓库。
- [扩展点](./extending.md)：自定义事件类型、从日志派生的状态、围绕会话 Advisor 的外部 Advisor，以及装饰后的服务。