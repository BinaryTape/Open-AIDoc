# 工具调用

*工具调用*（Tool calling）——即 AI 模型调用应用程序定义的函数并根据其结果采取行动的能力——是构建智能体 AI（agentic AI）系统的核心基石。
只能生成文本的模型只是聊天机器人；而能够发现信息、采取行动并通过循环直至达成目标的模型才是一个智能体（agent）。

![智能体循环](/spring-ai/tools/spring-ai-agent-loop.png)

工具主要用于两大方面：

- ***信息检索*** —— 利用来自数据库、Web 服务、文件系统或搜索引擎的数据来扩充模型的知识库。
  示例：获取当前天气、查询客户记录、查找最新新闻。
- ***执行操作*** —— 在您的系统中执行具体操作。
  示例：发送电子邮件、预订航班、更新记录、触发工作流。

虽然我们将“工具调用”称为一种模型能力，但工具调用的实际逻辑始终由应用程序掌控。
模型可以请求工具调用并提供输入实参；应用程序则负责执行该工具并返回结果。
模型永远不会直接访问工具背后的 API —— 这是一项至关重要的安全考量。

## 架构概览 {#_architecture_overview}

Spring AI 2.0 将工具调用循环作为 `ChatClient` 的 advisor 链中一等、可组合的组件。
流程概览：

1. 您定义工具（[定义工具](./defining.md#defining-tools)）并将它们传递给 `ChatClient`。
2. `ChatClient` 自动注册用于驱动该循环的 `ToolCallingAdvisor`（[工具调用循环](./loop.md#the-tool-calling-loop)）。
3. 模型决定调用哪些工具；`ToolCallingManager` 执行它们；循环持续进行，直到模型生成不包含工具调用的响应为止。
4. 链中的其他 advisor —— 内存（memory）、可观测性、重试、自定义逻辑 —— 通过唯一的调节纽带与循环组合：***advisor 排序***（[内存与工具循环](./loop.md#memory-and-the-tool-loop)）。

::: info
该架构取代了 Spring AI 1.x 中每个 `ChatModel` 独立的工具执行循环。
对于底层用例，仍支持直接调用 `ChatModel` —— 参见 [ChatModel 工具调用](./chatmodel.md)。
:::

::: tip
查看 [Chat Model 对比](../integrations/models/comparison.md)以了解哪些模型支持工具调用。
:::

## 快速入门 {#quick-start}

通过在方法上使用 `@Tool` 注解来定义工具：

```java
import org.springframework.ai.tool.annotation.Tool;
import org.springframework.context.i18n.LocaleContextHolder;

class DateTimeTools {

    @Tool(description = "Get the current date and time in the user's timezone")
    String getCurrentDateTime() {
        return LocalDateTime.now().atZone(LocaleContextHolder.getTimeZone().toZoneId()).toString();
    }

    @Tool(description = "Set a user alarm for the given time, provided in ISO-8601 format")
    void setAlarm(String time) {
        LocalDateTime alarmTime = LocalDateTime.parse(time, DateTimeFormatter.ISO_DATE_TIME);
        System.out.println("Alarm set for " + alarmTime);
    }
}
```

通过 `.tools()` 将工具传递给 `ChatClient`，并提出一个需要这些工具才能回答的问题：

```java
ChatModel chatModel = ...

String response = ChatClient.create(chatModel)
        .prompt("Can you set an alarm 10 minutes from now?")
        .tools(new DateTimeTools())
        .call()
        .content();
```

模型决定调用 `getCurrentDateTime()`，然后使用计算得出的时间调用 `setAlarm(…)`。
Spring AI 会自动处理整个往返过程。

## 扩展至数百个工具 {#scaling-to-hundreds-of-tools}

默认的 `ToolCallingAdvisor` 会在每次请求时将所有已注册的工具定义发送给模型。
在工具库较小时，这种方式运行良好。
当工具数量达到 30 个以上 —— 或者在多服务器 MCP 环境下一个会话可能聚合数百个工具定义时 —— 这会导致上下文膨胀、准确度下降以及不必要的 token 成本。

`ToolSearchToolCallingAdvisor` 是一个即插即用的替代方案，它实现了**渐进式工具披露**模式：每个会话仅对完整工具集建立一次索引，并仅注入一个内置的 `toolSearchTool`，模型可通过自然语言查询使用该工具检索相关工具。
后续请求中仅会包含已发现的工具。

只需配置一个属性即可启用它：

```properties
spring.ai.chat.client.tool-search-advisor.enabled=true
```

有关完整配置、索引策略、会话 ID 语义以及调优选项，请参阅[工具搜索工具](./tool-search.md)。

## ChatModel 工具调用 {#chatmodel-tool-calling}

对于希望直接驱动 `ChatModel` —— 不使用 `ChatClient` 且不使用 `ToolCallingAdvisor` 的用户 —— Spring AI 支持底层工具调用路径。
当您需要完全控制请求/响应周期且不需要 advisor 链的组合特性时，这是正确的选择。

有关 API、默认工具与运行时工具之间的优先级规则以及实际用例，请参阅 [ChatModel 工具调用](./chatmodel.md)。

::: info
Spring AI 1.x 中每个 `ChatModel` 内部的工具执行循环已被移除。
携带工具调用 `ChatModel` 会将工具定义发送给模型并返回模型的响应 —— 该响应中的工具调用***不会***自动执行。
您可以自行驱动循环，或者使用 `ChatClient`（它会为您自动注册 `ToolCallingAdvisor`）。
:::

## 现成工具 {#_ready_made_tools}

::: tip 社区：Spring AI Agent Utils
[Spring AI Agent Utils](../agents/agent-utils.md) 为智能体提供现成的工具：文件系统、grep、glob、shell、Web 获取与 Web 搜索工具、任务列表以及 Agent Skills。
:::

## 本节内容 {#_in_this_section}

- [定义工具](./defining.md)
- [工具调用循环](./loop.md)
- [ToolCallingAdvisor](./tool-calling-advisor.md)
- [工具调用确认](./confirmation.md)
- [工具搜索](./tool-search.md)
- [工具实参增强](./argument-augmentation.md)
- [使用 MCP 工具](./mcp.md)
- [使用 ChatModel 进行工具调用](./chatmodel.md)
- [工具规范参考](./reference.md)