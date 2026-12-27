# ChatClient 中的 Advisor 与记忆

## Advisor {#_advisors}

每次 `ChatClient` 调用均由一个 Advisor 链执行。
[Advisor](../advisors/index.md) 解释了 Advisor 链、Advisor 的执行顺序以及它们共享的上下文。
本页将介绍如何在 `ChatClient` 上配置 Advisor。

在使用用户文本调用 AI 模型时，一种常见模式是使用上下文数据附加或增强提示词。

这些上下文数据可以有不同的类型。
常见类型包括：

- ***你自己的数据***：这是 AI 模型尚未经过训练的数据。
  即使模型见过类似的数据，附加的上下文数据在生成响应时也会优先采用。
- ***对话历史***：聊天模型的 API 是无状态的。
  如果你告诉 AI 模型你的名字，它在后续交互中不会记住它。
  每次请求都必须附带对话历史，以确保在生成响应时考虑先前的交互。

### ChatClient 中的 Advisor 配置 {#_advisor_configuration_in_chatclient}

ChatClient 的流式 API 提供了用于配置 Advisor 的 `AdvisorSpec` 接口。
该接口提供了添加参数、一次性设置多个参数以及向链中添加一个或多个 Advisor 的方法。

```java
interface AdvisorSpec {
    AdvisorSpec param(String k, Object v);
    AdvisorSpec params(Map<String, Object> p);
    AdvisorSpec advisors(Advisor... advisors);
    AdvisorSpec advisors(List<Advisor> advisors);
}
```

::: warning
链按照 Advisor 的 `getOrder()` 值排序运行，而不是按你注册它们的顺序运行。
关于顺序如何决定 Advisor 在何处运行，以及内置 Advisor 的默认顺序，请参阅[顺序](../advisors/index.md#_order)。
:::

以下示例将[会话记忆](../memory/session/index.md)与检索结合使用：

```java
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(SessionAdvisors.builder(sessionService).build())
    .build();

String answer = chatClient.prompt()
    .advisors(QuestionAnswerAdvisor.builder(vectorStore).build())
    .advisors(SessionAdvisors.session(sessionId))
    .user(userText)
    .call()
    .content();
```

`SessionAdvisors` 会构建一个 `SessionTurnAdvisor`（顺序为 `HIGHEST_PRECEDENCE + 200`）和一个 `SessionMemoryAdvisor`（顺序为 `HIGHEST_PRECEDENCE + 1000`），而 `QuestionAnswerAdvisor` 的顺序为 `0`。
`SessionTurnAdvisor` 首先运行并在工具调用循环之外记录一次轮次（turn）。
然后 `SessionMemoryAdvisor` 将对话历史添加到提示词中。
`QuestionAnswerAdvisor` 在它们之后运行，在向量存储中搜索用户的问题并添加其找到的文档。
以其他顺序注册这些 Advisor 得到的执行链也是相同的。

::: info
每次调用都必须携带会话 ID，在此处通过 `SessionAdvisors.session(sessionId)` 传递。
不存在默认会话。
:::

[了解问答 Advisor](../rag/index.md#_questionansweradvisor)

### 检索增强生成 (RAG) {#_retrieval_augmented_generation}

请参阅[检索增强生成](../rag/index.md)指南。

### 日志记录 {#_logging}

`SimpleLoggerAdvisor` 是一个用于记录 `ChatClient` 的 `request` 和 `response` 数据的 Advisor。
这对于调试和监控你的 AI 交互非常有用。

::: tip
Spring AI 支持针对大语言模型 (LLM) 和向量存储交互的可观测性。
有关更多信息，请参阅[可观测性](../observability/index.md)指南。
:::

要启用日志记录，请在创建 ChatClient 时将 `SimpleLoggerAdvisor` 添加到 Advisor 链中。
它的默认顺序是 `0`，这会将其置于工具调用循环内部，因此它会记录对模型的每次请求和每次响应。
要在链中的其他位置记录日志，请传入不同的顺序：

```java
ChatResponse response = ChatClient.create(chatModel).prompt()
        .advisors(new SimpleLoggerAdvisor())
        .user("Tell me a joke?")
        .call()
        .chatResponse();
```

要查看日志，请将该 Advisor 对应软件包的日志级别设置为 `DEBUG`：

```text
logging.level.org.springframework.ai.chat.client.advisor=DEBUG
```

将上述内容添加到你的 `application.properties` 或 `application.yaml` 文件中。

你可以通过使用以下构造函数自定义从 `ChatClientRequest` 和 `ChatResponse` 记录哪些数据：

```java
SimpleLoggerAdvisor(
    Function<ChatClientRequest, String> requestToString,
    Function<ChatResponse, String> responseToString,
    int order
)
```

使用示例：

```java
SimpleLoggerAdvisor customLogger = new SimpleLoggerAdvisor(
    request -> "Custom request: " + request.prompt().getUserMessage(),
    response -> "Custom response: " + response.getResult(),
    0
);
```

这样你可以根据自己的特定需求定制记录的信息。

::: tip
在生产环境中记录敏感信息时请务必谨慎。
:::

### 工具调用 {#_tool_calling}

除非显式禁用了自动注册（见下文），否则 `ChatClient` 始终会在 Advisor 链中自动注册 `ToolCallingAdvisor`。
这可确保即使在调用上没有配置静态工具，由其他 Advisor 在运行时动态注入的工具也能得到正确处理。

```java
String response = ChatClient.builder(chatModel)
    .build()
    .prompt("What day is tomorrow?")
    .tools(new DateTimeTools())   // ToolCallingAdvisor 会自动注册
    .call()
    .content();
```

`ToolCallingAdvisor` 默认注册在 `Ordered.HIGHEST_PRECEDENCE + 300` 位置。

#### 禁用自动注册 {#_disabling_auto_registration}

##### 全局（所有调用） {#_globally_all_calls}

设置 `spring.ai.chat.client.tool-calling.enabled=false` 可以为通过自动配置的 `ChatClient` 发起的每一次调用禁用自动注册：

```properties
spring.ai.chat.client.tool-calling.enabled=false
```

当设置该属性后，工具仍会作为定义发送给 AI 模型，但响应中的工具调用将不会自动执行。
可使用[用户控制的工具执行](../tools/loop.md#user-controlled-tool-execution)来由你自己驱动该循环。

##### 单次调用 {#_per_call}

你可以使用 `AdvisorParams.toolCallingAdvisorAutoRegister(false)` 针对单个调用禁用自动注册：

```java
chatClient.prompt("What day is tomorrow?")
    .tools(new DateTimeTools())
    .advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))
    .call()
    .content();
```

或者，你也可以提供自己的 `ToolCallingAdvisor`（或任何实现 `ToolAdvisor` 的其他 Advisor）——在这种情况下，自动注册会自动被抑制，因为链中已经包含了一个 `ToolAdvisor`。

你可以通过 `.advisors()` 传入自定义 Advisor：

```java
chatClient.prompt("What day is tomorrow?")
    .tools(new DateTimeTools())
    .advisors(customAdvisor)    // 自动注册被抑制
    .call()
    .content();
```

#### 自定义默认的 ToolCallingAdvisor {#_customizing_the_default_toolcallingadvisor}

`spring.ai.chat.client.tool-calling.*` 属性用于控制自动配置的 `ToolCallingAdvisor`：

| 属性 | 默认值 | 描述 |
| --- | --- | --- |
| `spring.ai.chat.client.tool-calling.enabled` | `true` | 设置为 `false` 可对所有调用禁用 `ToolCallingAdvisor` 自动注册。工具仍会发送给模型，但工具调用不会自动执行。 |
| `spring.ai.chat.client.tool-calling.advisor-order` | `Ordered.HIGHEST_PRECEDENCE + 300` | 自动注册的 `ToolCallingAdvisor` 在 Advisor 链中的位置。 |

##### Spring Boot：Advisor 顺序属性 {#_spring_boot_advisor_order_property}

调整自动注册 Advisor 最简单的方法是通过 `spring.ai.chat.client.tool-calling.advisor-order` 属性。
它控制了 `ToolCallingAdvisor` 插入到 Advisor 链中的位置：

```properties
spring.ai.chat.client.tool-calling.advisor-order=0
```

该值必须小于任何应当在工具调用循环*内部*运行的 Advisor 的顺序（即在每次迭代中重复执行），且必须大于任何应当在其*外部*运行的 Advisor 的顺序（即每个用户请求仅执行一次）。
默认值为 `ToolCallingAdvisor.DEFAULT_ORDER`。

##### Spring Boot：用户控制的工具执行 {#_spring_boot_user_controlled_tool_execution}

为了观察工具调用循环的每次迭代——例如将中间分块转发给 UI——可通过 `AdvisorParams.toolCallingAdvisorAutoRegister(false)` 按调用禁用自动注册的 Advisor，并自行驱动该循环。
完整示例请参阅[用户控制的工具执行 — 结合 ChatClient](../tools/loop.md#user-controlled-tool-execution)。

##### Spring Boot：自定义 `ToolCallingAdvisor.Builder` Bean {#_spring_boot_custom_toolcallingadvisor_builder_bean}

对于更深层次的自定义——例如提供自定义的 `ToolCallingManager`——请声明一个 `ToolCallingAdvisor.Builder<?>` Bean。
Spring Boot 在自动配置的 Bean 上使用了 `@ConditionalOnMissingBean`，这意味着你的 Bean 将优先生效：

```java
@Bean
ToolCallingAdvisor.Builder<?> toolCallingAdvisorBuilder(ToolCallingManager myToolCallingManager) {
    return ToolCallingAdvisor.builder()
        .toolCallingManager(myToolCallingManager)
        .advisorOrder(Ordered.LOWEST_PRECEDENCE);
}
```

随后，`ChatClient.Builder` Bean 将自动装配此自定义 Builder。

##### 不使用 Spring Boot {#_without_spring_boot}

如果不使用 Spring Boot 自动配置，可将预配置的 `ToolCallingAdvisor.Builder` 直接传递给 `ChatClient.builder()`：

```java
ToolCallingManager customManager = ToolCallingManager.builder()
    // 自定义解析器、异常处理器等
    .build();

ChatClient chatClient = ChatClient
    .builder(chatModel, observationRegistry, null, null,
            ToolCallingAdvisor.builder().toolCallingManager(customManager))
    .build();

// 每个注册了工具的 prompt 都会在自动注册的 Advisor 中使用 customManager
chatClient.prompt("What day is tomorrow?")
    .tools(new DateTimeTools())
    .call()
    .content();
```

#### ToolAdvisor 标记接口 {#_tooladvisor_marker_interface}

`ToolAdvisor` 是一个标记接口，用于向 `ChatClient` 表明 Advisor 链已经处理了工具执行。
在自定义 Advisor 上实现该接口可以防止自动注册第二个 `ToolCallingAdvisor`。

有关更多详细信息，请参阅[扩展循环：自定义 ToolAdvisor](../tools/loop.md#extending-the-loop)。

## 聊天记忆 {#_chat_memory}

::: info
自 2.1.0 起，`MessageChatMemoryAdvisor` 和 `ChatMemory` API 已被弃用，并将在 3.0.0 中移除，推荐使用[会话记忆](../memory/session/index.md)；请参阅[迁移到会话记忆](../upgrading/session-memory.md)。
:::

接口 `ChatMemory` 代表聊天对话记忆的存储。
它提供了向对话添加消息、从对话中检索消息以及清除对话历史的方法。

目前有一个内置实现：`MessageWindowChatMemory`。

`MessageWindowChatMemory` 是一种聊天记忆实现，它维护一个最大大小受限的消息窗口（默认：20 条消息）。
当消息数量超过此限制时，较早的消息将被逐出，但系统消息会予以保留。
如果添加了新的系统消息，则所有先前的系统消息都会从记忆中移除。
这可确保对话始终可以使用最新的上下文，同时将内存使用限制在一定范围内。

`MessageWindowChatMemory` 底层由 `ChatMemoryRepository` 抽象支持，该抽象为聊天对话记忆提供了存储实现。
目前有多个可用实现，包括 `InMemoryChatMemoryRepository`、`JdbcChatMemoryRepository`、`CassandraChatMemoryRepository`、`Neo4jChatMemoryRepository`、`MongoChatMemoryRepository` 以及 `RedisChatMemoryRepository`。

::: warning
`MemoryAdvisor.CONVERSATION_ID` 参数对于所有记忆 Advisor 都是**必需的**。
每次调用都必须通过 `.advisors(a -> a.param(MemoryAdvisor.CONVERSATION_ID, conversationId))` 提供它。
省略该参数将抛出 `IllegalArgumentException`。
不存在默认会话 ID。
:::

有关更多详细信息和使用示例，请参阅[聊天记忆](../memory/chat-memory.md)文档。

### MemoryAdvisor 标记接口 {#_memoryadvisor_marker_interface}

`MemoryAdvisor` 是一个由 `BaseChatMemoryAdvisor` 继承的标记接口。
`DefaultChatClient` 在自动注册逻辑中使用此标记来检测下游的记忆 Advisor。

未继承 `BaseChatMemoryAdvisor` 但需要参与此检测的自定义记忆 Advisor 应当实现 `MemoryAdvisor`。