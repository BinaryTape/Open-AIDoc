# 会话记忆 (Session Memory)

会话记忆将对话保存为仅追加的事件日志，并根据该日志的视图构建模型看到的 prompt。
与 [Chat Memory](./chat-memory.md) 针对每个对话 ID 存储扁平的消息列表不同，会话为 agent 在长对话中提供了所需的功能：

- **结构化事件。**
  每条消息都是一个包含 ID、时间戳、所属会话以及元数据的 `SessionEvent`；其他事件类型也在同一个日志中记录发生的操作。
- **感知轮次的压缩。**
  触发器用于判断历史记录何时过大，策略用于决定将哪些内容移出视图，且始终在轮次边界上进行，因此模型绝不会看到没有对应结果的工具调用，也不会看到没有对应提问的回答。
  压缩绝不会修改日志：它会追加一个边界，用于定义此后的视图。
- **仓库 SPI。**
  `SessionRepository` 提供了用于测试的内存实现和用于生产的 JDBC 实现；你自己的存储实现也可以通过相同的契约测试。

会话是状态；在其上运行的内容则不是。
带有会话 advisor 的 `ChatClient` 就是这样一种运行时（运行脚手架 harness）：它读取视图，调用模型，追加发生的事件，且自身不保留任何状态，因此一个轮次可由任意实例运行，而下一个轮次则可由另一个实例运行。
另一种 harness（例如你自己编写的循环）也可以通过相同的 `SessionService` 在同一个会话上运行。
后续功能构建在这一分离之上：会话将承载自身的状态、正在运行的轮次以及等待决策的轮次，并且每个 harness 都将以相同的方式读取和设置它。

## 模块 {#session-modules}

| 模块 | 构件 | 内容 |
| --- | --- | --- |
| Session | `spring-ai-session` | 核心：`Session`、`SessionEvent`、`SessionService`，包含 `InMemorySessionRepository` 的 `SessionRepository`、`EventFilter` 和压缩，包含 `ChatModelSummarizer`。不依赖 `ChatClient`。 |
| Session Advisor | `spring-ai-session-advisor` | `ChatClient` 集成：`SessionMemoryAdvisor`、`SessionTurnAdvisor` 和 `SessionAdvisors`。 |
| JDBC Session | `spring-ai-session-jdbc` | 适用于 PostgreSQL、MySQL、MariaDB、Microsoft SQL Server 和 H2 的 `JdbcSessionRepository`，附带架构脚本。 |
| 自动配置 | `spring-ai-autoconfigure-model-session`、`spring-ai-autoconfigure-model-session-jdbc` | `SessionService` 和 `JdbcSessionRepository` bean 及其属性。 |
| Starter | `spring-ai-starter-model-session-jdbc` | 包含上述所有内容以及 Spring Boot 的 JDBC starter。 |

## 快速入门 {#_quick_start}

添加 starter：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-session-jdbc</artifactId>
</dependency>
```

当类路径中存在 `DataSource` 时，Spring Boot 会创建一个 `JdbcSessionRepository` 和一个 `SessionService` bean，根据数据库元数据检测 SQL 方言，并初始化嵌入式数据库的架构。
在开发环境中针对 PostgreSQL 或 MySQL，可通过 `spring.ai.session.repository.jdbc.initialize-schema=always` 初始化架构。

将 advisor 组装到 `ChatClient` 中，并在每次调用时传入会话 ID：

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
每次调用都必须提供会话 ID：系统不会进行回退，因为共享的默认会话会悄悄合并不同用户的历史记录。

在不使用 Spring Boot 或在测试中，可以基于内存仓库构建该服务：

```java
SessionService sessionService = DefaultSessionService.builder()
    .sessionRepository(InMemorySessionRepository.builder().build())
    .build();
```

::: info
`InMemorySessionRepository` 仅用于测试和演示：重启后会话会丢失，且不会在实例之间共享。
:::

## 后续阅读 {#_where_to_go_next}

- [概念](./session/concepts.md)：会话、事件、轮次、活动视图以及 `SessionService` API。
- [事件过滤](./session/event-filter.md)：读取操作返回的内容，以及窗口为何能保持轮次完整。
- [压缩](./session/compaction.md)：触发器、窗口策略、摘要生成以及压缩过程如何被记录。
- [召回](./session/recall.md)：日志上的关键字搜索，以及将其提供给模型的 `conversation_search` 工具。
- [系统消息](./session/system-messages.md)：为什么系统 prompt 属于配置，以及如何选择存储它。
- [ChatClient 集成](./session/chat-client.md)：advisor、其上下文键以及它们存储的内容。
- [JDBC 仓库](./session/jdbc.md)：表、方言、自动配置属性，以及如何编写自定义仓库。
- [扩展点](./session/extending.md)：自定义事件类型、从日志派生的状态、围绕会话 advisor 的自定义 advisor，以及装饰后的服务。