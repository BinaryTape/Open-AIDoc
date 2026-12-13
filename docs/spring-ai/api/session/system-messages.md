# 系统消息

系统消息（system message）用于告知模型应如何表现：其人设（persona）、规则以及输出格式。
会话将其视为**配置**，而非对话的一部分；本页面将阐明各项工作各自由谁负责。

简而言之：

- **避免将系统消息存入会话中。**
  在每次请求时由代码提供系统提示词（system prompt），并将针对每个会话的设置保存在 `Session.metadata` 中。
  这样，会话就只需保存对话内容。
- **库默认会强制执行此规则。**
  除非启用了 `allowSystemMessages`，否则 `DefaultSessionService` 会拒绝存储的 `SystemMessage`。
  如果已启用，则**以最新存储的系统消息为准**：它将作为会话的系统提示词，而较早的系统消息则会被取代，并在随后的压缩（compaction）截断时移出视图。
- **集成**仅使用最新存储的系统消息，将系统消息置于首位，丢弃完全重复的内容，并且不会在工具循环中重复发送历史记录。
  `SessionMemoryAdvisor` 为 `ChatClient` 实现了这一逻辑；其他任何集成都必须自行处理。

## 是对话还是配置？ {#_conversation_or_configuration}

对话是参与者之间交流的记录，参与者包括：用户、助手（assistant）以及助手调用的工具。
每一条记录都是某个参与者在特定时间点所说或所做的事情，其所在位置至关重要。
会话所存储、筛选和压缩的，正是这一记录。

系统消息通常由其他人编写，即部署智能体（agent）的开发者。
以下几点表明了其作为配置的属性：

- **不同的编写者。** 没有参与者说过它；它来源于代码或模板。
- **不同的生命周期。** 它是随应用程序一起进行版本控制和部署的，并且同时应用于每个会话；而对话条目属于单个会话且永不改变。
- **没有有意义的位置。** “始终用法语回答”在第 1 轮和在第 50 轮含义完全相同。
- **模型 API 将其视为单独的输入。** Anthropic 的 `system` 参数、Gemini 的 `system_instruction` 以及 OpenAI 的 `instructions` 都位于消息列表之外。

将配置作为对话存储会在记忆框架中引发众所周知的问题：当应用程序更改 prompt 后，该 prompt 会过时；若每次请求也都发送它，则会出现重复；它可能会被修剪或摘要丢弃；在历史记录中重写它还会破坏 prompt 缓存（prompt caching）。
因此，大多数对话记忆框架在每次请求时重新发送系统提示词，并避免将其保存在存储的历史记录中，会话的设计也采用了相同的方法。

不过，并非所有指令都是配置。
有些指令发生在特定时间点，且其位置至关重要，例如：“用户刚刚升级到了高级版”、“您现在已被转接给计费客服”。
这些属于对话：可以将它们作为用户消息发送，或者作为应用程序自带的事件发送，让它们随着所属轮次一起被压缩。

## 库所做的工作 {#_what_the_library_does}

这些规则适用于每一种集成，因为 `SessionService`、仓库（repository）以及压缩策略都实现了它们。

**它仅存储你追加的内容，且默认不存储系统消息。**
该库绝不会创建或注入系统消息：日志中仅保存集成传递给 `appendEvent` 或 `appendMessage` 的消息。
`DefaultSessionService` 会拒绝包装了 `SystemMessage` 的事件，并抛出 `IllegalArgumentException` 说明替代方案。
这可以捕获自定义集成中的常见错误：在每一轮都追加完整的 prompt（包括系统提示词）。
只有 `DefaultSessionService` 会强制执行此规则；自定义的 `SessionService` 或直接访问 `SessionRepository` 时则不会进行检查。

**它返回视图，而不是日志。**
在首次压缩之前，`getActiveMessages(id)` 和 `getEvents(id, EventFilter.active())` 会按日志顺序返回视图；压缩之后，视图以固定的最新系统消息开头，接着是摘要，然后是保留的事件及后续事件。
读取操作不会对系统消息进行去重；这交由集成来处理。

**压缩：以最新存储的系统消息为准。**
如果存储了系统消息，最新的一条即为该会话的系统提示词；存储新的系统消息会替换前一条，因此它必须包含全部预期内容。
压缩会将其固定在视图的首位，绝不会覆盖或摘要它，并且不会为它分配事件或轮次窗口槽位；Token 预算会扣除其占用的 Token，因为它是与对话一同发送的。
较早的系统消息则会被取代：下一次进行截断的压缩无论它们位于何处（即使在保留的窗口内）都会将其覆盖，且绝不会对其生成摘要。
在任何时候最多只有一条存储的系统消息处于激活状态，因此即使集成在每一轮中都存储一条系统消息，也不会导致视图无限增长。

## 集成所做的工作 {#_what_the_integration_does}

负责构建发送给模型的 prompt 的组件需要承担以下步骤：

1. **在每次请求时提供系统提示词**，可以来自代码或从 `Session.metadata` 渲染；不要将其追加到会话中。
2. **仅加载活动视图**：`getActiveMessages(id)` 或 `getEvents(id, EventFilter.active())`。
3. 从加载的历史记录中**仅使用最新存储的系统消息**，并将系统消息置于首位：许多模型会拒绝或忽略不在开头的系统消息。
4. **丢弃完全重复的内容**，例如已存储的系统消息同时也随请求一起提供；不要合并或重写文本，以便 prompt 保持字节级稳定以利用 prompt 缓存。
5. **仅持久化对话内容**：用户消息、模型的回复，以及工具调用和结果。
6. **在工具调用循环中**，不要将已存储的历史记录重复添加到已经包含它的 prompt 中。
7. 当触发条件满足时，在某一轮结束后执行**压缩**。

`SessionMemoryAdvisor` 为 `ChatClient` 实现了所有这些步骤。

![Memory Advisor 如何构建 prompt](/spring-ai/session/session-prompt-assembly-activity.svg)

系统提示词来源于 `defaultSystem` 或 `.system(…)`，且绝不会被持久化；对于已存储的系统消息，advisor 仅发送最新的一条，将每个 `SystemMessage` 放在最前面，完全重复的内容只发送一次，并且在工具循环内部仅前置当前轮次的 prompt 尚未包含的历史记录。

```java
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultSystem("You are a helpful travel assistant. Answer concisely in {language}.")
    .defaultAdvisors(SessionAdvisors.builder(sessionService).build())
    .build();

// 每次请求时从 Session.metadata 渲染会话设置；
// 针对单个请求的 .system(s -> s.text(...)) 会替换默认的系统文本，因此仅传递参数
String answer = chatClient.prompt()
    .system(s -> s.param("language", session.metadata().get("language")))
    .user(question)
    .advisors(SessionAdvisors.session(session.id()))
    .call()
    .content();
```

如果智能体是直接基于会话服务构建的（使用其自己的循环或另一个框架），则必须自行实现这些步骤：读取 `getEvents(id, EventFilter.active())`，如果存在则获取最新的非合成（non-synthetic）`SYSTEM` 事件作为已存储的 prompt，将系统消息置于首位并通过文本去重，追加对话消息，调用模型，并仅持久化用户消息和回复。

## 何时允许存储系统消息 {#_when_storing_a_system_message_is_acceptable}

对于指令无法在每次请求时由代码提供的情况（例如，当会话由一个服务创建，并由另一个不了解其设置的服务继续执行时），支持进行存储。
请先启用该功能，因为默认情况下它是禁用的：

```java
SessionService sessionService = DefaultSessionService.builder()
    .sessionRepository(sessionRepository)
    .allowSystemMessages(true)
    .build();
```

或者，通过自动配置设置 `spring.ai.session.allow-system-messages=true`。
然后存储该会话的系统提示词；在存储新的提示词之前，它将保持激活状态并免于被压缩：

```java
sessionService.appendMessage(session.id(), new SystemMessage("Answer in French."));
// 稍后：以最新的为准，先前的被取代
sessionService.appendMessage(session.id(), new SystemMessage("Answer in German."));
```

请牢记这些权衡：当代码发生变化时它不会改变；其 Token 会在每次请求时发送并计入 Token 预算；而且自定义循环仍然必须提取最新的系统消息、将其置于首位并丢弃重复项。