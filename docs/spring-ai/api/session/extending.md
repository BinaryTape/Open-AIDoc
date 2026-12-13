# 扩展点

会话是一个日志以及关于它的一组规则。
本页列出了在不修改 Spring AI 的情况下，你可以基于这些规则构建的内容：自定义事件类型、从日志派生的状态、环绕在会话 Advisor 周围的 Advisor、经过装饰的服务，以及自定义存储。

## 自定义事件类型 {#session-extending-event-types}

事件类型是一个名称。
`EventType.of(name)` 可以为你提供一个事件类型，并且每个存储都会保存它。

```java
static final EventType AUDIT = EventType.of("ACME.AUDIT");

sessionService.appendEvent(SessionEvent.builder()
    .sessionId(sessionId)
    .type(AUDIT)
    .payload("action", "exported")
    .build());

// 该类型的所有事件，按时间从早到晚排列
List<SessionEvent> audits = sessionService.getEvents(sessionId,
    EventFilter.builder().eventTypes(Set.of(AUDIT)).build());
```

- 名称由大写字母、数字、`_` 和 `.` 组成，以字母开头，且长度最多为 64 个字符。
- 请以自定义前缀开头，如上面的 `ACME.`。
  Spring AI 可能会在后续版本中添加事件类型，添加前缀可以使你的事件类型与它们区分开来。
- 数据存入负载（payload）中，这是一个以 JSON 形式存储的 Map。
- 自定义类型的事件不属于对话的一部分。
  `EventFilter.active()`（即会话 Advisor 和压缩的读取操作）仅会选择消息事件，因此此类事件永远不会发送给模型，压缩也既不会读取也不会覆盖它。
- 如上所示，从整个日志中读取你的事件。
  活跃视图并不是查找它们的地方：带有 `activeView(true)` 的筛选器仅返回在最新一次压缩之后追加的事件。
- 与所有事件一样，只要会话存在，它就永远不会被更改或移除。

## 作为最新事件的状态 {#session-extending-state}

日志是仅追加（append-only）的，因此发生变化的状态并不是一个被更新的字段。
它是某种类型的最新事件：谁持有该会话、它在等待什么、它已经使用了多少资源。
读取状态只需按类型进行一次读取：

```java
List<SessionEvent> newest = sessionService.getEvents(sessionId,
    EventFilter.builder().eventTypes(Set.of(CLAIM)).lastN(1).build());
```

写入状态时必须防范同时读取了相同状态的第二个写入者。
带有版本的 `appendEvents` 可以做到这一点：仅当自读取版本以来日志未发生改变时，它才会进行追加，如[乐观并发](./concepts.md#optimistic-concurrency)中所述。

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
3. `false` 表示在此期间有另一个写入者追加了事件：重新读取并重新决策。
4. 限制尝试次数：不断变动的日志绝不能让调用者陷入无限等待。

三条规则保证了这种安全性：

- **仅使用经过版本检查的 `appendEvents` 写入状态事件。**
  在以相同版本追加的多个写入者中，恰好只有一个能够成功追加。
  每个存储都保证了这一点，仓库契约测试也会对其进行检查。
  普通的 `appendEvent` 没有检查机制且总是会落盘，因此只要有一个写入者将其用于状态事件，就会破坏针对所有写入者的规则。
- **在外部事务之外运行它。**
  当应用程序的事务管理器位于同一个 `DataSource` 上时，自动配置的 `JdbcSessionRepository` 会在该事务管理器中运行，因此调用者的事务将包含在其内部进行的会话调用。
  在隔离级别为可重复读（repeatable read）或更高的事务内部（MySQL 和 MariaDB 的默认设置），读取版本时看不到另一个写入者在此期间已提交的内容。
  这样每次尝试都会读取到相同的旧版本并失败，而且在某些数据库上，写入失败的一方本应返回 `false`，此时却会抛出异常。
- **预期任何追加操作都会推进版本**，而不仅仅是另一个状态事件：比如内存 Advisor 存储的一条消息，或者一次压缩。
  这就是为什么循环会再次读取状态，而不是在第一次遇到 `false` 时就放弃。

## 环绕在会话 Advisor 周围的 Advisor {#session-extending-advisors}

自定义 Advisor 会根据其他 Advisor 的顺序（order）来确定其位置。
顺序值越低，运行越靠外。

| Advisor | Order | 运行机制 |
| --- | --- | --- |
| `SessionTurnAdvisor.DEFAULT_ORDER` | `HIGHEST_PRECEDENCE + 200` | 每次 `ChatClient` 调用运行一次，环绕在工具调用循环外。 |
| `ToolCallingAdvisor.DEFAULT_ORDER` | `HIGHEST_PRECEDENCE + 300` | 循环本身。 |
| `SessionMemoryAdvisor.DEFAULT_ORDER` | `HIGHEST_PRECEDENCE + 1000` | 工具调用循环的每一轮运行一次。 |

因此，顺序值低于 `SessionTurnAdvisor.DEFAULT_ORDER` 的 Advisor 会看到整个轮次（turn），包括会话 Advisor；而顺序值高于该循环的 Advisor 则会在每一轮中运行。
表中给出的是默认值。
如果注册带有其他顺序值的工具调用循环，该界限也会随之移动；而没有循环的 `ChatClient` 则没有轮次。

`SessionContexts` 会从 Advisor 上下文中读取会话 Advisor 所读取的内容，以便你的 Advisor 能够以与它们完全相同的方式命名和创建会话：

```java
public ChatClientResponse adviseCall(ChatClientRequest request, CallAdvisorChain chain) {
    String sessionId = SessionContexts.sessionId(request.context()); // (1)
    sessionService.findOrCreate(SessionContexts.createRequest(sessionId, request.context())); // (2)
    // ... 轮次之前
    ChatClientResponse response = chain.nextCall(request);
    // ... 轮次之后
    return response;
}
```

1. 该调用的会话 ID；当调用没有会话 ID 时抛出 `IllegalStateException`。
2. 在 `SessionTurnAdvisor` 之前运行的 Advisor 会使用相同的元数据自行创建会话。

这是阻塞调用路径。
在 `adviseStream` 中，轮次结束后的工作应置于返回的 Flux 中，例如在 `doOnComplete` 中：位于 `chain.nextStream(request)` 之后的代码会在 Flux 装配时运行，此时轮次尚未开始。

上下文键是 `SessionMemoryAdvisor` 的常量：会话 ID、会话元数据，以及内存 Advisor 为请求和回复存储的事件 ID，正如[上下文键](./chat-client.md#session-chat-client-keys)中所列出的那样。

## 装饰服务 {#session-extending-service}

`SessionService` 是一个接口，会话 Advisor 接受一个该接口的实例。
装饰器可以为每次读写添加横切关注点（例如授权）。
在 Spring Boot 中，声明一个 `SessionServiceDecorator` Bean：

```java
@Bean
SessionServiceDecorator authorizingSessionService() {
    return sessionService -> new AuthorizingSessionService(sessionService);
}
```

- **装饰器仅适用于自动配置的服务。**
  当上下文中恰好包含一个由 JDBC starter 提供的 `SessionRepository` Bean 时，Spring AI 会创建该服务。
  自定义的 `SessionService` Bean 会替换它，手动基于 `InMemorySessionRepository` 构建的服务也是如此：装饰器不会应用于这两者，因此需要自行包装此类服务。
- **最后一个装饰器位于最外层。**
  装饰器按 Bean 顺序应用：第一个包装服务本身，随后的每个装饰器包装上一个结果。
  因此，调用会最先经过最后一个装饰器。
  如果某个装饰器必须在其他装饰器之前执行检查，应赋予其最低优先级（lowest precedence）。

## 自定义存储 {#session-extending-repository}

[实现仓库](./jdbc.md#session-jdbc-custom)描述了 `SessionRepository` 的契约。
`spring-ai-test` 中的 `AbstractSessionRepositoryContractTests` 对其进行了检查：继承该类并返回你的仓库。
它的测试中包含了本页中存储必须遵守的规则：自定义事件类型能够正常流经存储，包括具有最大长度名称的事件类型；按类型读取会返回该类型的事件；以及在以相同版本进行追加的多个写入者中，恰好只有一个能够成功追加。