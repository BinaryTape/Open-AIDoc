# 扩展点

会话是一份日志以及关于它的一些规则。
本页列出了在不修改 Spring AI 的前提下，你可以基于这些规则构建的内容：自定义事件类型、从日志派生的状态、环绕会话 advisor 的自定义 advisor、经过装饰的服务以及自定义存储。

::: tip 社区：Spring AI Session Extensions
[Spring AI Session Extensions](https://spring-ai-community.github.io/spring-ai-session-extensions/latest-snapshot/) 是一个由社区维护的项目，完全基于这些扩展点构建。
它的[轮次状态 (turn status)](https://spring-ai-community.github.io/spring-ai-session-extensions/latest-snapshot/turn/turn-status/) 使用了自定义事件类型、作为最新事件的状态以及带版本检查的追加操作，其[轮次 advisor (turn advisors)](https://spring-ai-community.github.io/spring-ai-session-extensions/latest-snapshot/turn/chat-client/) 则环绕着会话 advisor。
:::

## 自定义事件类型 {#session-extending-event-types}

事件类型是一个名称。
`EventType.of(name)` 可以创建一个事件类型，并且每个存储都会保留它。

```java
static final EventType AUDIT = EventType.of("ACME.AUDIT");

sessionService.appendEvent(SessionEvent.builder()
    .sessionId(sessionId)
    .type(AUDIT)
    .payload("action", "exported")
    .build());

// 该类型的所有事件，按时间从早到晚排序
List<SessionEvent> audits = sessionService.getEvents(sessionId,
    EventFilter.builder().eventTypes(Set.of(AUDIT)).build());
```

- 名称由大写字母、数字、`_` 和 `.` 组成，以字母开头，长度最多为 64 个字符。
- 使用你自己的前缀开头，如上面的 `ACME.`。
  Spring AI 可能会在后续版本中添加事件类型，前缀可以使你的事件类型与它们区分开。
- 数据放入 payload 中，它是一个存储为 JSON 的 Map。
- 自定义类型的事件不属于对话的一部分。
  `EventFilter.active()`（会话 advisor 和压缩机制的读取操作）仅选择消息事件，因此此类事件永远不会发送给模型，压缩机制既不会读取它也不会包含它。
- 如上所示，从完整日志中读取你的事件。
  活跃视图 (active view) 并不是查找它们的地方：带有 `activeView(true)` 的筛选器仅返回最新压缩之后追加的事件。
- 与所有事件一样，只要会话存在，它就永远不会被更改或移除。

## 作为最新事件的状态 {#session-extending-state}

日志是仅追加的 (append-only)，因此发生变化的状态并不是一个被更新的字段。
它是某一类型的最新事件：谁持有该会话、它在等待什么、已使用了多少资源。
读取它只需按类型执行一次读取：

```java
List<SessionEvent> newest = sessionService.getEvents(sessionId,
    EventFilter.builder().eventTypes(Set.of(CLAIM)).lastN(1).build());
```

写入状态时必须确保安全，防止另一个写入者同时读取了相同的状态。
带有版本的 `appendEvents` 可以做到这一点：正如[乐观并发](./concepts.md#optimistic-concurrency)中所描述的那样，仅当日志自读取版本以来未发生变化时，它才会追加。

```java
for (int attempt = 0; attempt < 3; attempt++) {
    long version = sessionService.getEventVersion(sessionId); // (1)
    Optional<SessionEvent> current = newestClaim(sessionId); // (2)
    if (current.isPresent() && !isFree(current.get())) {
        throw new IllegalStateException("The session is taken");
    }
    SessionEvent claim = SessionEvent.builder().sessionId(sessionId).type(CLAIM).payload("owner", me).build();
    if (sessionService.appendEvents(sessionId, List.of(claim), version)) { // (3)
        return;
    }
}
throw new IllegalStateException("The session kept changing"); // (4)
```

1. 首先获取版本。
2. 然后获取决策所依赖的内容。
3. `false` 表示期间有另一个写入者追加了事件：重新读取并重新决策。
4. 限制尝试次数：不断发生变化的日志绝不能永远阻塞调用者。

三条规则可确保这一过程的安全：

- **仅使用带版本检查的 `appendEvents` 写入状态事件。**
  在具有相同版本发起追加的多个写入者中，有且仅有一个能追加成功。
  每个存储都保证了这一点，仓库契约测试也会对此进行验证。
  普通的 `appendEvent` 没有检查机制且总是能成功写入，因此只要有一个写入者将其用于状态事件，就会破坏针对所有写入者的这一规则。
- **在外部环绕事务之外运行。**
  当应用程序的事务管理器位于同一个 `DataSource` 上时，自动配置的 `JdbcSessionRepository` 会在该事务管理器中运行，因此调用者的事务包含了在其内部发起的会话调用。
  在隔离级别为可重复读 (repeatable read) 或更高的事务中（MySQL 和 MariaDB 的默认设置），读取版本时看不到其他写入者在此期间提交的内容。
  这样每次尝试都会读取到相同的旧版本并失败，而在某些数据库上，写入失败处会抛出异常，而不是返回 `false`。
- **预计任何追加操作都会推进版本**，而不仅仅是另一个状态事件：例如 memory advisor 存储的消息，或者压缩操作。
  这就是为什么循环会再次读取状态，而不会在第一次返回 `false` 时就放弃。

## 环绕会话 advisor 的 Advisor {#session-extending-advisors}

自定义 advisor 的位置由其他 advisor 的顺序 (order) 决定。
order 值越低，运行位置越靠外。

| Advisor | Order | 运行位置 |
| --- | --- | --- |
| `SessionTurnAdvisor.DEFAULT_ORDER` | `HIGHEST_PRECEDENCE + 200` | 每次 `ChatClient` 调用运行一次，环绕工具调用循环。 |
| `ToolCallingAdvisor.DEFAULT_ORDER` | `HIGHEST_PRECEDENCE + 300` | 循环本身。 |
| `SessionMemoryAdvisor.DEFAULT_ORDER` | `HIGHEST_PRECEDENCE + 1000` | 循环的每一轮运行一次。 |

因此，order 值低于 `SessionTurnAdvisor.DEFAULT_ORDER` 的 advisor 可以看到整个轮次（包括会话 advisor），而 order 值高于循环的 advisor 则会在每一轮中运行。
表中给出的是默认值。
如果你以其他 order 注册工具调用循环，该界线也会随之移动；而没有循环的 `ChatClient` 则没有轮次。

`SessionContexts` 从 advisor 上下文中读取会话 advisor 读取的内容，以便你的 advisor 能够完全按照它们的方式命名并创建会话：

```java
public ChatClientResponse adviseCall(ChatClientRequest request, CallAdvisorChain chain) {
    String sessionId = SessionContexts.sessionId(request.context()); // (1)
    sessionService.findOrCreate(SessionContexts.createRequest(sessionId, request.context())); // (2)
    // ... 在轮次之前
    ChatClientResponse response = chain.nextCall(request);
    // ... 在轮次之后
    return response;
}
```

1. 调用的会话 ID；当调用没有会话 ID 时抛出 `IllegalStateException`。
2. 在 `SessionTurnAdvisor` 之前运行的 advisor 自行创建具有相同元数据的会话。

这是阻塞路径。
在 `adviseStream` 中，轮次之后的工作应放在返回的 Flux 中，例如在 `doOnComplete` 中：放置在 `chain.nextStream(request)` 之后的代码会在组装 Flux 时（即轮次之前）运行。

上下文键是 `SessionMemoryAdvisor` 的常量：会话 ID、会话元数据，以及 memory advisor 为请求和回复存储的事件 ID，详见[上下文键](./chat-client.md#session-chat-client-keys)列表。

## 装饰服务 {#session-extending-service}

`SessionService` 是一个接口，并且会话 advisor 接收一个其实例。
装饰器可以为每次读取和写入添加横切关注点（例如授权）。
在 Spring Boot 中，声明一个 `SessionServiceDecorator` Bean：

```java
@Bean
SessionServiceDecorator authorizingSessionService() {
    return sessionService -> new AuthorizingSessionService(sessionService);
}
```

- **装饰器仅应用于自动配置的服务。**
  当上下文中恰好包含一个由 JDBC starter 提供的 `SessionRepository` Bean 时，Spring AI 会创建它。
  你自己定义的 `SessionService` Bean 会替换它，基于 `InMemorySessionRepository` 手动构建的服务也是如此：装饰器不会应用于这两种情况，因此你需要自行包装此类服务。
- **最后一个装饰器位于最外层。**
  装饰器按 Bean 顺序应用：第一个包装服务本身，后续每个装饰器包装上一步的结果。
  因此，调用会最先经过最后一个装饰器。
  给必须先于其他装饰器执行检查的装饰器赋予最低优先级 (lowest precedence)。

## 自定义存储 {#session-extending-repository}

[实现仓库](../../integrations/stores/session-jdbc.md#session-jdbc-custom)描述了 `SessionRepository` 的契约。
`spring-ai-test` 中的 `AbstractSessionRepositoryContractTests` 会对其进行检验：继承该类为子类并返回你的仓库即可。
在其测试项中，包含了本页所述的存储必须遵守的规则：自定义事件类型能够被存储正常处理（即使名称达到最大长度也是如此）；按类型读取可以返回该类型的事件；以及在具有相同版本发起追加的多个写入者中，有且仅有一个能够追加成功。