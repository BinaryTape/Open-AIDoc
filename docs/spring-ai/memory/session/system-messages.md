# 系统消息

系统消息（System message）用于指示模型的行为表现：其人设、规则、输出格式。
Session 将其视为**配置**，而非对话的一部分；本页面将说明各项工作分别由谁负责。

简而言之：

- **切勿将系统消息存入 session 中。**
  在每次请求时由代码提供系统提示词（system prompt），并将每个 session 的设置保存在 `Session.metadata` 中。
  这样 session 就仅保留对话内容。
- **库默认强制执行此规则。**
  除非启用了 `allowSystemMessages`，否则 `DefaultSessionService` 会拒绝存储的 `SystemMessage`。
  如果已启用，则**以最新存储的系统消息为准**：它将作为 session 的系统提示词，而较早的消息会被取代，并在后续压缩（compaction）裁剪时离开视图。
- **集成方**仅使用最新存储的系统消息、将系统消息置于首位、丢弃完全相同的重复项，并且不在工具循环（tool loop）内重复发送历史记录。
  `SessionMemoryAdvisor` 针对 `ChatClient` 实现了这一机制；任何其他集成都必须自行处理。

## 对话还是配置？ {#_conversation_or_configuration}

对话是其参与者之间交流的记录：用户、助手以及助手调用的工具。
每一项记录都是某个参与者在特定时间点所说或所做的事情，其位置至关重要。
该记录即是 session 存储、筛选和压缩的内容。

系统消息通常由其他人编写：部署智能体（agent）的开发者。
有几点表明它属于配置：

- **不同的作者。** 没有参与者说过它；它来自于代码或模板。
- **不同的生命周期。** 它随应用程序一起进行版本控制和部署，并同时应用于所有 session；对话条目则属于单一 session 且永不更改。
- **没有实质性的位置意义。** “始终用法语回答”在第 1 轮和在第 50 轮含义完全相同。
- **模型 API 将其视为独立的输入。** Anthropic 的 `system` 参数、Gemini 的 `system_instruction` 以及 OpenAI 的 `instructions` 均位于消息列表之外。

将配置作为对话存储会导致记忆框架中众所周知的问题：当应用程序对其进行更改后提示词会过时、如果在每次请求中也发送该提示词就会造成重复、它会被裁剪或被总结掉，而且在历史记录中重写它会破坏提示词缓存（prompt caching）。
因此，大多数对话记忆框架会在每次请求时重新发送系统提示词，并避免将其保存在存储的历史记录中，session 也是针对相同的方法而设计的。

不过，并非所有指令都属于配置。
某些指令发生于特定时间点，其位置至关重要：“用户刚刚升级到了高级版”、“现在已将您转接至账单智能体”。
这些属于对话：可作为用户消息或应用程序自己的事件发送，并让它们与其所在的轮次一起被压缩。

## 库所做的工作 {#_what_the_library_does}

这些规则适用于每种集成，因为 `SessionService`、各仓库（repositories）以及压缩策略都实现了这些规则。

**它仅存储你追加的内容，且默认不存储系统消息。**
该库绝不会创建或注入系统消息：日志中仅保存集成方传递给 `appendEvent` 或 `appendMessage` 的确切消息。
`DefaultSessionService` 会通过抛出 `IllegalArgumentException` 来拒绝封装了 `SystemMessage` 的事件，并在异常信息中说明备选方案。
这可以捕获自定义集成中常见的错误：在每一轮都追加完整的提示词（包括系统提示词）。
只有 `DefaultSessionService` 会强制执行此规则；自定义的 `SessionService` 或直接访问 `SessionRepository` 时不会对此进行检查。

**它返回的是视图，而非日志。**
`getActiveMessages(id)` 和 `getEvents(id, EventFilter.active())` 在发生首次压缩前按日志顺序返回视图；在发生首次压缩后，视图将以固定（pinned）的最新系统消息开头，接着是摘要，然后是保留的事件及后续事件。
读取操作不会对系统消息进行去重；这留给集成方处理。

**压缩：以最新存储的系统消息为准。**
如果存储了系统消息，最新的系统消息即为该 session 的系统提示词；存储新的系统消息会替换前一条，因此它必须包含完整的预期内容。
压缩会将其固定在视图的首位，绝不会覆盖或对其进行总结，也不会占用事件或轮次窗口的槽位；token 预算会减去其 token，因为它是随对话一同发送的。
较早的系统消息会被取代：下一次执行裁剪的压缩无论较早的消息位于何处（即使在保留的窗口内）都会将其覆盖，且绝不会对其进行总结。
至多只有一个存储的系统消息处于活跃状态，因此每轮都存储一个系统消息的集成并不会使视图膨胀。

## 集成方所做的工作 {#_what_the_integration_does}

无论由什么来构建发送给模型的提示词，都需要负责以下步骤：

1. **在每次请求时提供系统提示词**，该提示词可由代码提供或从 `Session.metadata` 渲染而来；不要将其追加到 session 中。
2. **仅加载活跃视图**：`getActiveMessages(id)` 或 `getEvents(id, EventFilter.active())`。
3. 从加载的历史记录中**仅使用最新存储的系统消息**，并将系统消息置于首位：如果系统消息不在开头，许多模型会拒绝或忽略它。
4. **丢弃完全相同的重复项**，例如请求中同时提供的已存储系统消息；不要合并或重写文本，以保持提示词的字节级稳定性（byte-stable），从而利于提示词缓存。
5. **仅持久化对话内容**：用户消息、模型回复以及工具调用和结果。
6. **在工具调用循环中**，不要将已存储的历史记录重复添加到已经包含该历史记录的提示词中。
7. 在触发器触发时，于轮次结束后执行**压缩**。

`SessionMemoryAdvisor` 为 `ChatClient` 实现了所有这些步骤。

![Memory advisor 构建提示词的方式](/spring-ai/session/session-prompt-assembly-activity.svg)

系统提示词来自 `defaultSystem` 或 `.system(…)` 且绝不会被持久化；对于存储的系统消息，advisor 仅发送最新的那条，将所有 `SystemMessage` 置于最前，对完全重复的项仅发送一次，并且在工具循环内部只在提示词尚未包含历史记录时才在前面附加历史记录。

```java
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultSystem("You are a helpful travel assistant. Answer concisely in {language}.")
    .defaultAdvisors(SessionAdvisors.builder(sessionService).build())
    .build();

// 每次请求时从 Session.metadata 渲染 Session 设置；每次请求的
// .system(s -> s.text(...)) 会替换默认系统文本，因此仅传递参数即可
String answer = chatClient.prompt()
    .system(s -> s.param("language", session.metadata().get("language")))
    .user(question)
    .advisors(SessionAdvisors.session(session.id()))
    .call()
    .content();
```

直接基于 session 服务构建的智能体（拥有自己的循环或其他框架）需要自行实现这些步骤：读取 `getEvents(id, EventFilter.active())`，如果存在则获取最新的非合成（non-synthetic）`SYSTEM` 事件作为存储的提示词，将系统消息置于首位并通过文本去重，追加对话消息，调用模型，并仅持久化用户消息和回复。

## 何时允许存储系统消息 {#_when_storing_a_system_message_is_acceptable}

对于无法在每次请求时通过代码提供指令的情况，系统消息的存储是受支持的，例如当一个 session 由某个服务创建，并由另一个不知道其设置的服务继续处理时。
由于该功能默认处于禁用状态，因此需要首先启用它：

```java
SessionService sessionService = DefaultSessionService.builder()
    .sessionRepository(sessionRepository)
    .allowSystemMessages(true)
    .build();
```

或者，在使用自动配置时配置 `spring.ai.session.allow-system-messages=true`。
然后存储该 session 的系统提示词；在存储新提示词之前，它将保持活跃状态且不会受到压缩的影响：

```java
sessionService.appendMessage(session.id(), new SystemMessage("Answer in French."));
// 之后：以最新存储的为准，前一条被取代
sessionService.appendMessage(session.id(), new SystemMessage("Answer in German."));
```

请牢记其中的权衡取舍：它不会随代码的更改而更改；它的 token 会在每次请求时发送并计入 token 预算；此外，自定义循环仍然必须提取最新的消息、将其置于首位并丢弃重复项。