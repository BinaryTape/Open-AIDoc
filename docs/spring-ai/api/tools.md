# 工具调用

*工具调用 (Tool calling)* —— 即 AI 模型调用应用程序定义的函数并根据其结果采取行动的能力 —— 是构建 Agent 式 AI 系统的基石。一个只能生成文本的模型只是聊天机器人；而一个能够发现信息、采取行动并不断循环直到达成目标的设计则是智能体 (Agent)。

![智能体循环](/spring-ai/tools/spring-ai-agent-loop.png)

工具主要用于两大类目的：

- ***信息检索 (Information retrieval)*** —— 使用来自数据库、Web 服务、文件系统或搜索引擎的数据来扩充模型的知识库。例如：获取当前天气、查询客户记录、查找最新新闻。
- ***采取行动 (Taking action)*** —— 在您的系统中执行具体操作。例如：发送电子邮件、预订航班、更新记录、触发工作流。

尽管我们将“工具调用”称为一种模型能力，但实际上是应用程序拥有工具调用的逻辑。模型可以请求调用工具并提供输入实参；应用程序则负责执行该工具并返回结果。模型绝不会直接访问工具背后的 API —— 这是一项至关重要的安全考量。

## 架构概述 {#_architecture_overview}

Spring AI 2.0 将工具调用循环作为 `ChatClient` 的 advisor 链中一等、可组合的组件。流程概览如下：

1. 您定义工具（参见[定义工具](#defining-tools)）并将其传递给 `ChatClient`。
2. `ChatClient` 会自动注册一个用于驱动该循环的 `ToolCallingAdvisor`（参见[工具调用循环](#the-tool-calling-loop)）。
3. 模型决定调用哪些工具；`ToolCallingManager` 执行这些工具；循环将持续进行，直到模型生成不再包含工具调用的响应。
4. 链中的其他 advisor —— 记忆、可观测性、重试、自定义逻辑 —— 通过唯一的控制旋钮与循环进行组合：***advisor 排序***（参见[记忆与工具循环](#memory-and-the-tool-loop)）。

::: info
该架构取代了 Spring AI 1.x 中针对每个 `ChatModel` 的工具执行循环。对于底层用例，仍然支持直接调用 `ChatModel` —— 参见 [ChatModel 工具调用](./tools/chatmodel-tool-calling.md)。
:::

::: tip
请查看 [Chat 模型对比](./chat/comparison.md)以了解哪些模型支持工具调用。
:::

## 快速入门 {#quick-start}

通过使用 `@Tool` 注解方法来定义工具：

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

通过 `.tools()` 将工具传递给 `ChatClient`，并提出需要使用这些工具的问题：

```java
ChatModel chatModel = ...

String response = ChatClient.create(chatModel)
        .prompt("Can you set an alarm 10 minutes from now?")
        .tools(new DateTimeTools())
        .call()
        .content();
```

模型决定调用 `getCurrentDateTime()`，随后使用计算出的时间调用 `setAlarm(…)`。Spring AI 会自动处理完整的往返交互。

## 定义工具 {#defining-tools}

Spring AI 提供了三种定义工具的方法，从最高抽象级别到最显式的方式：

| 方式 | 适用场景 | 章节 |
| --- | --- | --- |
| 声明式 `@Tool` | 您拥有该方法并希望尽可能减少样板代码 | [声明式](#declarative-tool) |
| `MethodToolCallback` | 您需要对基于方法的工具有编程式控制能力 | [编程式：方法](#method-tool-callback) |
| `FunctionToolCallback` | 您想要公开 `Function` / `Supplier` / `Consumer` 的 lambda 或方法引用 | [编程式：函数](#function-tool-callback) |

这三种方式都会生成在同一循环中流转的 `ToolCallback` 实例。您可以自由混合使用这些风格。

### 声明式：`@Tool` {#declarative-tool}

可以使用 `@Tool` 注解任何方法 —— public、package-private、private；static 或实例方法均可：

```java
class WeatherTools {

    @Tool(description = "Get the current weather for a given city")
    public String getWeather(String city) {
        return weatherService.fetch(city);
    }
}
```

`@Tool` 注解支持：

- `name` —— 工具名称。默认使用方法名。在提供给模型的工具集中必须唯一。
- `description` —— 工具的功能以及何时使用它。强烈推荐填写；如果没有该描述，模型将无法获得何时调用该工具的指导。
- `returnDirect` —— 将结果直接返回给调用方，而不是将其反馈回模型。参见[直接返回](#return-direct)。
- `requiresConfirmation` —— 在运行该工具调用之前暂停工具调用循环，以便人工允许或拒绝该操作。参见[工具调用确认](./tools/tool-call-confirmation.md)。
- `resultConverter` —— 要使用的 `ToolCallResultConverter`。参见[结果转换](#result-conversion)。

::: info
对于 AOT 编译（GraalVM 原生镜像），包含 `@Tool` 方法的类必须是 Spring Bean（例如 `@Component`）。否则，需要使用 `@RegisterReflection(memberCategories = MemberCategory.INVOKE_DECLARED_METHODS)` 对其进行注解。
:::

添加 `@ToolParam` 可以描述各个形参：

```java
class WeatherTools {

    @Tool(description = "Get the weather for a city at a specific time")
    public String getWeather(
            @ToolParam(description = "City name") String city,
            @ToolParam(description = "Time in ISO-8601 format", required = false) String at) {
        return weatherService.fetch(city, at);
    }
}
```

默认情况下，所有形参均为必填。使用 `@ToolParam(required = false)` 或 `@Nullable` 可以将形参设为可选。完整的 Schema 自定义选项请参阅 [JSON Schema](#json-schema)。

### 编程式：`MethodToolCallback` {#method-tool-callback}

对于动态工具注册 —— 当您无法控制源码类，或者希望在运行时构建工具定义时 —— 请使用 `MethodToolCallback`：

```java
Method method = ReflectionUtils.findMethod(WeatherTools.class, "getWeather", String.class);

MethodToolCallback callback = MethodToolCallback.builder()
    .toolDefinition(ToolDefinitions.builder(method)
        .description("Get the current weather for a given city")
        .build())
    .toolMethod(method)
    .toolObject(new WeatherTools())
    .build();
```

对于实例方法，`toolObject` 是必填的；对于静态方法则是可选的。完整的构建器 API 请参阅[工具规范参考](#tool-specification-reference)。

### 编程式：`FunctionToolCallback` {#function-tool-callback}

对于由 `Function`、`Supplier`、`Consumer` 或 `BiFunction` 支持的工具（包括 lambda 和方法引用），请使用 `FunctionToolCallback`：

```java
FunctionToolCallback callback = FunctionToolCallback.builder("currentWeather", weatherService::getWeather)
    .description("Get the weather in location")
    .inputType(WeatherRequest.class)
    .build();
```

工厂方法接收一个名称和函数引用。构建器用于设置描述和输入类型（用于生成 JSON Schema）。

### `ToolCallback` Bean {#tool-callback-beans}

Spring AI 会自动发现应用程序上下文中的 `ToolCallback` Bean，并通过 `ToolCallbackResolver` 公开它们以支持基于名称的查找。只需将工具定义为 `@Bean`，即可在需要的地方注入使用：

```java
@Configuration(proxyBeanMethods = false)
class WeatherToolsConfig {

    @Bean
    ToolCallback currentWeather(WeatherService weatherService) {
        return FunctionToolCallback.builder("currentWeather", weatherService::getWeather)
            .description("Get the weather in location")
            .inputType(WeatherRequest.class)
            .build();
    }
}
```

注入并将该 Bean 传递给 `ChatClient`：

```java
@Autowired ToolCallback currentWeather;

ChatClient.create(chatModel)
    .prompt("What's the weather in Copenhagen?")
    .tools(currentWeather)
    .call()
    .content();
```

::: info
Spring AI 2.0 移除了通过 `toolNames(…)` 按名称解析纯 `Function` Bean 的 `SpringBeanToolCallbackResolver` 模式。工具现在必须注册为显式的 `ToolCallback` Bean。参见[从 1.x 升级工具调用至 2.0](../upgrade-notes.md#tool-calling-1x-to-2x)。
:::

## 将工具传递给 ChatClient {#passing-tools}

`ChatClient` 公开了两种提供工具的方法：

```java
// 单次调用级别 —— 工具仅对该单次请求可用
chatClient.prompt(...)
    .tools(new WeatherTools(), currentWeather)
    .call();

// 作为默认配置 —— 从该客户端构建的每个请求均可使用这些工具
ChatClient client = ChatClient.builder(chatModel)
    .defaultTools(new WeatherTools(), currentWeather)
    .build();
```

这两种方法都支持***异构参数***：它们接受带有 `@Tool` 注解的 POJO 实例、`ToolCallback` 实例、`ToolCallbackProvider` 实例，以及上述任意类型的数组或集合。您可以在单次调用中混合使用这些风格。

单次调用级别的 `.tools(…)` 会***追加***到客户端的默认工具中 —— 而不是替换它们。最终发送给模型的工具列表是 `.defaultTools(…)` 与调用处添加的所有 `.tools(…)` 的并集。

::: warning
默认工具在从同一个 `ChatClient.Builder` 构建的每个请求之间共享。它们适用于应该始终可用的工具，但如果使用不当也可能存在风险 —— 高风险和具有破坏性的工具通常应当按需在单次调用级别添加，而不是作为默认工具。
:::

::: info
通过底层 `ChatModel` 上的 `ToolCallingChatOptions.toolCallbacks(…)` 注册的工具***会被***请求级别的工具列表覆盖。优先级规则请参阅 [ChatModel 工具调用](./tools/chatmodel-tool-calling.md)。
:::

## 工具调用循环 {#the-tool-calling-loop}

当您对 `ChatClient` 请求调用 `.call()` 或 `.stream()` 时，请求将在 advisor 链中流转。由 `DefaultChatClient` 自动注册的 `ToolCallingAdvisor` 负责管理工具执行的生命周期：

![Tool Calling Advisor 流程](/spring-ai/tools/spring-ai-tool-calling-advisor-flow.png)

1. 该 advisor 向模型发送请求，其中包含所有已注册的工具定义。
2. 模型决定是否调用任何工具并返回响应。
3. 如果响应包含工具调用，advisor 将：

   1. 将它们交给 `ToolCallingManager`，后者找到匹配的 `ToolCallback` 并执行它。
   2. 将工具执行结果追加到对话历史记录中。
   3. 将更新后的历史记录发回给模型。

4. 重复步骤 2–3，直到模型生成不含工具调用的响应；该响应将返回给调用方。

阻塞模式（`.call()`）和流式模式（`.stream()`）均得到完全支持。

`ToolCallingAdvisor` 是一个***递归 advisor*** —— 它在循环的每次迭代中重新进入下游的 advisor 链。相同的机制也驱动了结构化输出验证重试以及任何其他循环 advisor 模式。底层模式请参阅[递归 Advisor](./advisors-recursive.md)。

`DefaultChatClient` 强制要求链中***必须恰好存在一个 `ToolAdvisor`***。尝试注册第二个将会失败并抛出显式错误。

有关完整的 `ToolCallingAdvisor` 构建器 API、Hook 方法和配置选项，请参阅 [ToolCallingAdvisor](./tools/tool-calling-advisor.md)。

### 流式传输工具调用实参 {#streaming-tool-call-arguments}

在流式传输时，支持在其 API 中流式传输工具调用实参的 Chat 模型（Anthropic、OpenAI Chat Completions 和 Responses、Amazon Bedrock Converse、DeepSeek）也会将其流式传输给调用方，从而使 UI 能够在模型仍在编写实参时显示其正在调用的工具及其参数。
每个实参增量 (delta) 都作为一个包含标记为 partial（参见 `StreamingParts`）的 `ToolCallPart` 的区块 (chunk) 到达，其中包含调用的 id、name 以及仅新增的实参片段。
一次调用的第一个增量可能已经包含实参，也可能尚未包含。
拼接在一起时，调用的各个片段构成了其完整的实参，而单个片段通常不是合法的 JSON。
完整的工具调用可能仍会略有不同：例如 Bedrock 会将没有实参的调用补全为 `{}`。
对于其 id 和 name 在不同增量中到达的调用（如某些 OpenAI 兼容服务器所发送的那样），OpenAI Chat Completions 或 DeepSeek 不会流式传输任何增量，仅会到达其完整的工具调用。

局部的 `ToolCallPart` 并非工具调用：`AssistantMessage.getToolCalls()` 和 `hasToolCalls()` 会跳过它，因此 `ToolCallingManager` 绝不会执行它，并且 `MessageAggregator` 不会对其进行聚合，从而使记忆 advisor 不会持久化它。
Chat 模型稍后会在同一个响应中发出完整的工具调用，`ToolCallingAdvisor` 会执行该调用，并像以前一样将该区块排除在流之外。

```java
chatClient.prompt("Write a hello world script to hello.py")
    .tools(new FileTools())
    .stream()
    .chatResponse()
    .subscribe(response -> response.getResults().forEach(generation -> {
        for (MessagePart part : generation.getOutput().getParts()) {
            if (part instanceof ToolCallPart toolCallPart && StreamingParts.isPartial(part)) {
                ToolCall delta = toolCallPart.toolCall();
                ui.showToolCallProgress(delta.id(), delta.name(), delta.arguments());
            }
        }
    }));
```

`.stream().content()` 不受影响：实参增量区块不携带文本内容。

## 记忆与工具循环 {#memory-and-the-tool-loop}

::: info
`MessageChatMemoryAdvisor` 和 `ChatMemory` API 自 2.1.0 起已被弃用，计划在 3.0.0 中移除，推荐使用[会话记忆](./session.md)；参见[迁移到会话记忆](./chat-memory.md#chat-memory-migration)。
会话记忆 advisor 默认位于循环内部；参见 [ChatClient 集成](./session/chat-client.md)。
:::

将 `MessageChatMemoryAdvisor` 相对于 `ToolCallingAdvisor`（默认顺序为 `HIGHEST_PRECEDENCE + 300`）放置的位置，决定了记忆存储捕获多少对话上下文。

### 循环外部（默认） {#outside-the-loop}

`MessageChatMemoryAdvisor` 的默认顺序是 `HIGHEST_PRECEDENCE + 200` —— 低于 `ToolCallingAdvisor`，这意味着它位于循环***外部***。此时记忆 advisor：

- 在循环开始前加载一次历史记录。
- 在循环完成后仅持久化最终的用户消息和最终的助手消息。
- 绝不会看到工具调用请求或工具响应消息。

这是安全的默认设置，适用于所有 `ChatMemoryRepository` 实现。这也与 Spring AI 1.x 的行为一致（当时工具循环属于每个 `ChatModel` 内部，记忆无法观察到工具消息）。

```java
var chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory).build())  // 默认在循环外部
    .build();
```

### 循环内部 {#inside-the-loop}

为了在后续轮次中向模型提供完整的工具交互记录 —— 以便模型能够推断已经尝试了什么、调用了哪些工具以及它们返回了什么 —— 可以通过将记忆 advisor 的顺序设置为大于 `ToolCallingAdvisor.DEFAULT_ORDER` 来将其放置在循环***内部***：

```java
var chatMemoryAdvisor = MessageChatMemoryAdvisor.builder(chatMemory)
    .order(BaseAdvisor.HIGHEST_PRECEDENCE + 400)  // 内部（在 ToolCallingAdvisor 之后）
    .build();

var chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(chatMemoryAdvisor)
    .build();
```

为避免重复写入，当记忆 advisor 位于循环内部时，必须禁用 `ToolCallingAdvisor` 的内部对话历史记录。***对于自动注册的 `ToolCallingAdvisor`，这是自动完成的*** —— `DefaultChatClient` 会检测循环内部是否存在任何 `MemoryAdvisor`，并在无需额外配置的情况下禁用内部历史记录。如果您手动构建 `ToolCallingAdvisor`，请在构建器上手动调用 `.disableInternalConversationHistory()`。

::: info
禁用内部历史记录只会更改每轮转发给链中其余部分的内容 —— [工具调用限制](#tool-call-limits)无论如何仍然可以看到当前轮次的完整历史记录，因此在记忆 advisor 嵌套在循环内部时，限制机制仍能正常工作。
:::

![ToolCallingAdvisor 循环内部的 ChatMemoryAdvisor](/spring-ai/tools/spring-ai-tool-calling-with-inside-memory.png)

### 后端兼容性 {#backend-compatibility}

并非所有 `ChatMemoryRepository` 都能持久化工具消息。仓库必须知道如何将 `ToolResponseMessage` 和工具调用请求消息与普通的用户及助手轮次一起序列化 —— 而当前大多数实现仅对后者进行了建模。

截至 2.0 版本，支持完整消息集的内置仓库包括：

- [InMemoryChatMemoryRepository](./chat-memory.md#_in_memory_repository)
- [RedisChatMemoryRepository](./chat-memory.md#_redischatmemoryrepository)
- [Neo4jChatMemoryRepository](./chat-memory.md#_neo4j_chatmemoryrepository)

它们中的任何一个都可以安全地放在循环内部使用。

::: tip
要获得具备完整工具消息支持、事件日志和支持轮次感知压缩的 JDBC 持久化，请使用[会话记忆](./session.md)及其 [JDBC 仓库](./session/jdbc.md)。
:::

## 扩展至数百个工具 {#scaling-to-hundreds-of-tools}

默认的 `ToolCallingAdvisor` 在每次请求时都会将所有已注册的工具定义发送给模型。对于小规模的工具库，这种方式没有问题。但当工具数量达到 30 个以上 —— 或者在会话可能汇聚数百个工具定义的多服务器 MCP 设置中 —— 这会导致上下文膨胀、准确性下降并产生不必要的 Token 成本。

`ToolSearchToolCallingAdvisor` 是一个可直接替换的方案，它实现了**渐进式工具公开 (progressive tool disclosure)** 模式：它在每个会话中为完整的工具集建立一次索引，并且仅注入一个内置的 `toolSearchTool`，模型可以使用该工具通过自然语言查询来检索相关工具。后续请求中仅会包含已发现的工具。

只需一个属性即可启用它：

```properties
spring.ai.chat.client.tool-search-advisor.enabled=true
```

有关完整配置、索引策略、会话 ID 语义和调优选项，请参阅[工具搜索工具](./tools/tool-search-tool.md)。

## MCP 工具 {#mcp-tools}

[Model Context Protocol](https://modelcontextprotocol.io) (MCP) 是一种标准化协议，供 AI 应用程序使用来自远程服务器的工具、资源和 Prompt。Spring AI 从双向集成了 MCP：您的应用程序既可以消费来自 MCP 服务器的工具，也可以向 MCP 客户端公开自己的工具。

### 使用 MCP 服务器工具 {#consuming-mcp-server-tools}

添加 MCP 客户端 Starter 并配置与一个或多个 MCP 服务器的连接：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-client</artifactId>
</dependency>
```

```properties
spring.ai.mcp.client.stdio.connections.my-server.command=npx
spring.ai.mcp.client.stdio.connections.my-server.args=-y,@modelcontextprotocol/server-everything
```

自动配置会连接到所有配置的服务器，发现它们的工具，并将其公开为 `SyncMcpToolCallbackProvider` Bean（或者针对异步客户端类型的 `AsyncMcpToolCallbackProvider`）。

::: info
MCP 提供程序特意***没有***自动注册到 `ChatClient` —— 尽管它们实现了 `ToolCallbackProvider`，但过早列出工具将强制在启动时对每个已连接的 MCP 服务器发起网络往返请求。请注入该提供程序并显式装配：
:::

```java
@Autowired SyncMcpToolCallbackProvider mcpTools;

// 方式一：作为所有请求的默认工具配置一次
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultTools(mcpTools)
    .build();

// 方式二：或者在单次调用中指定
chatClient.prompt()
    .user("Search the web for the latest Spring AI release notes")
    .tools(mcpTools)
    .call()
    .content();
```

工具回调自动配置默认处于启用状态，可以通过 `spring.ai.mcp.client.toolcallback.enabled=false` 将其关闭。有关完整的配置面（传输、安全性、筛选、名称前缀生成），请参阅 [MCP 客户端 Boot Starter](./mcp/mcp-client-boot-starter-docs.md)。

### 将 Spring 工具公开为 MCP 服务器 {#exposing-mcp-server-tools}

反向操作 —— 将您的 Spring Bean 公开为 MCP 工具 —— 只需使用 `@McpTool`（代替 `@Tool`）并添加 MCP 服务器 Starter 即可：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server-webmvc</artifactId>
</dependency>
```

```java
@Component
public class WeatherTools {

    @McpTool(description = "Get the current weather for a given city")
    public String getWeather(
            @McpToolParam(description = "City name") String city) {
        return weatherService.fetch(city);
    }
}
```

自动配置会扫描带有 `@McpTool` 注解的 Bean，为其形参生成 JSON Schema，并将其注册到 MCP 服务器中。传输、安全和可观测性选项请参阅 [MCP 服务器 Boot Starter](./mcp/mcp-server-boot-starter-docs.md)。

### 结合本地与 MCP 工具 {#combining-local-and-mcp-tools}

本地 `@Tool` 方法和远程 MCP 工具共享相同的 `ToolCallback` 接口 —— 模型和 `ToolCallingAdvisor` 对它们不做区分。`.tools(…)` 和 `.defaultTools(…)` 允许在单次调用中同时接收这两种类型，因此您可以自由混合使用：

```java
chatClient.prompt()
    .tools(new LocalTools(), mcpTools)
    .call()
    .content();
```

在混合设置中需要注意以下几点：

- ***名称冲突仅在 MCP 内部处理。*** `DefaultMcpToolNamePrefixGenerator` 会为跨 MCP 服务器的重复项添加前缀，但它不知道本地 `@Tool` 方法的存在。如果本地工具和远程 MCP 工具同名，您需要自行重命名其中一个，或者使用 `McpToolFilter` 丢弃远程工具。
- ***限制所公开的内容。*** MCP 工具来自外部源，其表面内容不受您的完全控制。`McpToolFilter` Bean 允许您根据服务器标识、工具名称或描述选择哪些工具可以进入命名空间 —— 这对于限制高频调用或不可信 MCP 服务器的影响范围非常有用。

::: warning
只有当合并后的列表通过 `ChatClient` 时，才会捕获两个工具源之间的名称冲突。
`.tools(…)` 和 `.defaultTools(…)` 会验证完整的合并列表，如果存在任意两个同名的回调，则抛出 `IllegalStateException`，因此此处的冲突会导致请求失败，而不是运行错误的工具。

如果您直接调用 `ChatModel.call()`/`.stream()`，或者使用手动组装的 `ToolCallingChatOptions` 构建自己的工具调用循环，则不会运行该验证。
在那条路径上，工具执行仅按名称解析：合并列表中排在前面的回调会静默胜出，不报错也不记录日志。
因此，与受信任的本地工具恰好同名的远程 MCP 工具可能会替代其执行。

如果您在 `ChatClient` 之外组合本地和 MCP 工具，要么对工具源进行命名空间隔离以防止名称冲突（参见[工具名称前缀生成](./mcp/mcp-client-boot-starter-docs.md#mcp-tool-name-prefix-generation)），要么在使用前在合并列表上自行调用 `ToolCallingChatOptions.validateToolCallbacks(…)`。
:::

## 工具实参增强 {#tool-argument-augmentation}

Spring AI 提供了一个用于使用额外实参动态增强工具输入 Schema 的实用程序。这使您可以从模型中捕获额外信息（例如推理过程、置信度或元数据），而无需修改底层工具的实现。模型看到的是增强后的 Schema 并填充额外字段；您的代码通过消费者 (consumer) 接收它们；而原始工具仅接收其预期的实参，保持不变。

常见用例：

- ***内心思考 / 推理过程*** —— 在执行工具前捕获模型的逐步推理。
- ***记忆强化*** —— 提取见解以存储在长期记忆中。
- ***分析与跟踪*** —— 收集元数据、用户意图或使用模式。
- ***多智能体协作*** —— 传递智能体标识符或协调信号。

![工具实参增强](/spring-ai/tools/spring-ai-tool-arg-augmenter.png)

### 快速入门 {#augmentation-quick-start}

将增强的实参定义为 Java Record：

```java
public record AgentThinking(
    @ToolParam(description = "Your reasoning for calling this tool", required = true)
    String innerThought,

    @ToolParam(description = "Confidence level (low, medium, high)", required = false)
    String confidence
) {}
```

使用 `AugmentedToolCallbackProvider` 包装您的工具：

```java
AugmentedToolCallbackProvider<AgentThinking> provider = AugmentedToolCallbackProvider
    .<AgentThinking>builder()
    .toolObject(new WeatherTools())     // 包装原始工具
    .argumentType(AgentThinking.class)  // 增强 Schema 类型
    .argumentConsumer(event -> {        // 可选：增强内容的消费者
        AgentThinking thinking = event.arguments();
        log.info("Tool: {} | Reasoning: {}", event.toolDefinition().name(), thinking.innerThought());
    })
    .removeExtraArgumentsAfterProcessing(true)
    .build();

ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultTools(provider)
    .build();
```

LLM 会看到包含额外字段的增强 Schema。您的消费者接收 `AgentThinking` 记录；而原始工具仅接收其预期的实参。

### 核心组件 {#augmentation-components}

- `AugmentedToolCallbackProvider<T>` —— 包装工具对象或提供程序，使用指定的 Record 类型增强所有工具。
- `AugmentedToolCallback<T>` —— 包装单个 `ToolCallback` 实例。
- `AugmentedArgumentEvent<T>` —— 包含供消费者使用的 `toolDefinition()`、`rawInput()` 和 `arguments()`。
- `ToolInputSchemaAugmenter` —— 用于 Schema 操作的底层实用工具。

`removeExtraArgumentsAfterProcessing` 选项（默认值为 `true`）控制是否将增强实参传递给原始工具。如果工具能够忽略多余字段并且您希望在输入中保留它们，请将其设置为 `false`。

## 用户控制的工具执行 {#user-controlled-tool-execution}

自动注册的循环覆盖了大多数情况，但某些场景确实需要您亲自掌控每次迭代：

- 将工具执行建立在外部审批步骤的基础上。
  若要让人工批准单个工具调用，[工具调用确认](./tools/tool-call-confirmation.md)可以在保留循环的同时仅将其暂停。
- 将中间进度转发到 SSE 或 WebSocket 端点。
- 在不同轮次之间应用条件逻辑。
- 根据旁路信号停止循环。

通过在请求上设置 `AdvisorParams.toolCallingAdvisorAutoRegister(false)` 可以在单次调用级别选择退出。此时您需要负责检测 `ChatResponse` 中的工具调用并通过 `ToolCallingManager` 执行它们：

```java
ChatClient chatClient = ...
ToolCallingManager toolCallingManager = ToolCallingManager.builder().build();

ToolCallback[] tools = ToolCallbacks.from(new WeatherTools());
ChatOptions chatOptions = ToolCallingChatOptions.builder().toolCallbacks(tools).build();

String question = "What is the weather in Amsterdam and Paris?";

// 禁用 ToolCallingAdvisor —— 不会自动运行工具循环
ChatClientResponse response = chatClient.prompt()
    .user(question)
    .options(chatOptions)
    .advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))
    .call()
    .chatClientResponse();

Prompt prompt = new Prompt(List.of(new UserMessage(question)), chatOptions);

// 自行驱动循环 —— 每次迭代均可观察且可中断
while (response.chatResponse() != null && response.chatResponse().hasToolCalls()) {
    ToolExecutionResult result = toolCallingManager.executeToolCalls(prompt, response.chatResponse());
    prompt = new Prompt(result.conversationHistory(), chatOptions);
    response = chatClient.prompt()
        .messages(result.conversationHistory())
        .options(chatOptions)
        .advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))
        .call()
        .chatClientResponse();
}
```

相同的模式也适用于流式 API，其中每次迭代的区块 `Flux` 都可以转发给订阅者，同时使用 `ChatClientMessageAggregator` 进行聚合。完整的流式变体请参阅[用户控制的流式传输](./tools/tool-calling-advisor.md#user-controlled-streaming)。

要在全局范围内对自动配置的 `ChatClient` 的每次调用禁用自动注册，请设置：

```properties
spring.ai.chat.client.tool-calling.enabled=false
```

::: info
在框架外部自行驱动循环也会绕过可观测性、advisor 组合以及单一 `ToolAdvisor` 不变量。对于大多数需求 —— 包括将中间进度流式传输到 UI —— 在循环***内部***放置自定义 advisor（参见[扩展循环](#extending-the-loop)）比完全退出更为简单且更具组合性。
:::

## 扩展循环：自定义 `ToolAdvisor` {#extending-the-loop}

工具循环并非黑盒。`ToolCallingAdvisor` 在明确定义的节点公开了 Hook 方法，且 `DefaultChatClient` 的自动配置无缝支持自定义实现。这与 `ToolSearchToolCallingAdvisor` 用于实现渐进式工具公开的扩展点相同。

`ToolAdvisor` 是一个标记接口：任何自定义工具调用 advisor 都必须实现它，以便 `DefaultChatClient` 识别它、强制执行单一 advisor 约束并将其注册以替换默认实现。

### Hook 方法 {#hook-methods}

基础 `ToolCallingAdvisor` 公开了四对受保护的 Hook 方法（分别针对调用和流式路径各一对）：

| Hook | 触发时机 |
| --- | --- |
| `doInitializeLoop` / `doInitializeLoopStream` | 在第一次迭代之前执行一次 |
| `doBeforeCall` / `doBeforeStream` | 在每次迭代之前 |
| `doAfterCall` / `doAfterStream` | 在每次迭代之后 |
| `doFinalizeLoop` / `doFinalizeLoopStream` | 循环结束后执行一次 |

`ToolSearchToolCallingAdvisor` 使用 `doInitializeLoop` 为工具集建立索引并增强系统消息，使用 `doBeforeCall` 仅注入目前为止发现的工具。任何自定义子类都遵循相同的模式。

自定义循环的常见用例：

- ***审批门禁*** —— 在执行破坏性工具之前暂停并等待人工确认。
- ***可观测性*** —— 为每个工具调用向旁路通道发送结构化事件。
- ***预算控制*** —— 统计每个会话的 Token 数或 LLM 调用次数，并在超出限制时中止。
- ***自定义工具解析*** —— 从启动时不可用的动态数据源解析工具。

### 自动配置集成 {#custom-tool-advisor-autoconfig}

自定义 `ToolAdvisor` 实现无需任何手动 `ChatClient` 装配即可接入自动配置系统。其扩展点是 `ToolCallingAdvisor.Builder<?>` Bean。

`ChatClientAutoConfiguration` 声明了一个由 `@ConditionalOnMissingBean` 保护的默认 `ToolCallingAdvisor.Builder<?>` Bean。要替换它，请在一个运行在 `ChatClientAutoConfiguration` ***之前***的自动配置类中，注册您自己的 `ToolCallingAdvisor.Builder<?>` Bean（类型为基础 `ToolCallingAdvisor.Builder<?>`）：

```java
@AutoConfiguration(beforeName = "org.springframework.ai.model.chat.client.autoconfigure.ChatClientAutoConfiguration")
@ConditionalOnProperty(prefix = "my.advisor", name = "enabled", havingValue = "true")
public class MyToolAdvisorAutoConfiguration {

    @Bean
    @ConditionalOnMissingBean
    ToolCallingAdvisor.Builder<?> toolCallingAdvisorBuilder(ToolCallingManager toolCallingManager) {
        return MyCustomToolCallingAdvisor.builder()
            .toolCallingManager(toolCallingManager);
    }
}
```

随后 `ChatClient.Builder` 将透明地使用您的自定义构建器来自动注册您的 advisor。`ToolSearchToolCallingAdvisor` 的自动配置正是使用了这一机制。

有关完整的 `ToolCallingAdvisor` 构建器 API 和 Hook 签名，请参阅 [ToolCallingAdvisor](./tools/tool-calling-advisor.md)。

## 工具规范参考 {#tool-specification-reference}

上述章节涵盖了定义和使用工具的常见路径。本参考章节涵盖底层接口和自定义扩展点。

### `ToolCallback` {#tool-callback}

`ToolCallback` 接口对工具进行建模：它承载模型可见的定义，以及模型调用它时所触发的执行逻辑。

```java
public interface ToolCallback {

    /** AI 模型用于决定何时以及如何调用该工具的定义。 */
    ToolDefinition getToolDefinition();

    /** 控制如何处理该工具的元数据（例如直接返回 return-direct）。 */
    ToolMetadata getToolMetadata();

    /** 使用给定的 JSON 输入执行并返回结果。 */
    String call(String toolInput);

    /** 使用给定的输入和工具上下文执行。 */
    String call(String toolInput, ToolContext toolContext);
}
```

Spring AI 提供了 `MethodToolCallback` 和 `FunctionToolCallback` 作为内置实现。当您需要完全控制时（例如代理远程工具源，如 MCP 集成所做的那样），可以直接实现 `ToolCallback`。

### `ToolDefinition` {#tool-definition}

`ToolDefinition` 是模型可见的契约：名称、描述和输入 Schema。

```java
public interface ToolDefinition {

    /** 在提供给模型的工具集中的唯一工具名称。 */
    String name();

    /** 供模型决定何时调用该工具的描述信息。 */
    String description();

    /** 工具输入形参的 JSON Schema。 */
    String inputSchema();
}
```

使用 `ToolDefinition.builder()` 构建：

```java
ToolDefinition toolDefinition = ToolDefinition.builder()
    .name("currentWeather")
    .description("Get the weather in location")
    .inputSchema("""
        {
            "type": "object",
            "properties": {
                "location": { "type": "string" },
                "unit": { "type": "string", "enum": ["C", "F"] }
            },
            "required": ["location", "unit"]
        }
    """)
    .build();
```

对于基于方法的工具，`ToolDefinitions.from(method)` 会自动生成定义。类上是否注解了 `@Tool`？注解上的名称和描述会覆盖默认的方法名。

### JSON Schema {#json-schema}

输入 Schema 告诉模型如何调用该工具。Spring AI 的 `JsonSchemaGenerator` 从方法或函数的形参列表中生成 Schema，并支持多种自定义注解。

***形参描述***

可以使用以下任意注解（Spring AI 的注解优先级最高）：

- `@ToolParam(description = "…")` —— Spring AI
- `@JsonClassDescription(description = "…")` —— Jackson
- `@JsonPropertyDescription(description = "…")` —— Jackson
- `@Schema(description = "…")` —— Swagger

```java
class CustomerTools {

    @Tool(description = "Update customer information")
    void updateCustomerInfo(
            Long id,
            String name,
            @ToolParam(description = "Email address, RFC 5322 format", required = false) String email) {
        // ...
    }
}
```

***必填与可选***

默认情况下，每个形参都是必填的。可通过以下注解将形参设置为可选（按优先级排列）：

- `@ToolParam(required = false)` —— Spring AI
- `@JsonProperty(required = false)` —— Jackson
- `@Schema(required = false)` —— Swagger
- `@Nullable` —— Spring Framework / JSpecify

::: warning
正确定义必填状态对于减少幻觉至关重要。标记为必填的形参会强制模型提供值；可选形参则允许模型省略。如果您将形参标记为必填，但模型无法确定其取值，它就会编造一个。
:::

### 工具上下文 {#tool-context}

`ToolContext` 允许您将非模型数据（租户 ID、用户 ID、请求范围）传递给工具方法。该数据***不会***发送给模型 —— 仅供工具内部使用。

![工具上下文](/spring-ai/tools/tool-context.jpg)

Chat 请求携带工具定义和工具上下文，Spring AI 仅将工具定义发送给模型 (1)。
模型决定调用某个工具，并将工具调用请求返回给 Spring AI (2)，Spring AI 将其调度给匹配的工具 (3)。
工具上下文在调用时直接传递给工具 (3")，因此它到达工具时绝不会经过模型。
工具将其结果返回给 Spring AI (4)，Spring AI 将该结果发回给模型 (5)，模型的最终回答作为 Chat 响应返回 (6)。

在下例中，传递给 `.toolContext()` 的 `Map.of("tenantId", "acme")` 是步骤 (1) 中的工具上下文，`getCustomerInfo` 在步骤 (3") 通过其 `ToolContext` 形参读取它 —— `tenantId` 到达工具而绝不会暴露给模型。

```java
class CustomerTools {

    @Tool(description = "Retrieve customer information")
    Customer getCustomerInfo(Long id, ToolContext toolContext) {
        return customerRepository.findById(id, toolContext.getContext().get("tenantId"));
    }
}

String response = ChatClient.create(chatModel)
        .prompt("Tell me more about the customer with ID 42")
        .tools(new CustomerTools())
        .toolContext(Map.of("tenantId", "acme"))
        .call()
        .content();
```

如果同时在默认配置和调用端设置了 `toolContext`，两个 Map 将会合并；运行时传入的值优先于默认值。

### 直接返回 {#return-direct}

默认情况下，工具调用的结果会被发回给模型，以便其继续对话。设置 `returnDirect = true` 时，结果会绕过模型直接返回给调用方 —— 当工具的输出就是最终答案（例如 RAG 检索），且额外的往返只会增加延迟而没有实际价值时，这非常有用。

![将工具调用结果直接返回给调用方](/spring-ai/tools/return-direct.jpg)

对于声明式工具：

```java
@Tool(description = "Retrieve customer information", returnDirect = true)
Customer getCustomerInfo(Long id) { ... }
```

对于编程式工具，通过 `ToolMetadata` 设置 `returnDirect`：

```java
ToolMetadata toolMetadata = ToolMetadata.builder()
    .returnDirect(true)
    .build();
```

::: info
如果模型在单轮中请求了多个工具调用，仅当被调用的***所有***工具都设置了 `returnDirect = true` 时，才会生效。否则结果仍会发回给模型。
:::

### 结果转换 {#result-conversion}

工具执行结果由 `ToolCallResultConverter` 转换为 `String`（模型期望的格式）：

```java
@FunctionalInterface
public interface ToolCallResultConverter {
    String convert(Object result, Type returnType);
}
```

默认的 `DefaultToolCallResultConverter` 使用 Jackson 序列化结果。可以在 `@Tool` 注解（`resultConverter`）上或通过 `ToolMetadata` 配置自定义转换器。

### 基于方法的工具局限性 {#method-tool-limitations}

使用 `MethodToolCallback` 时，某些类型不支持作为方法形参或返回值：

- `Optional` —— 请改用 `@Nullable` 或 `@ToolParam(required = false)`。
- 异步类型（`CompletableFuture`、`Future`）。
- 响应式类型（`Flow`、`Mono`、`Flux`）。
- 函数式类型（`Function`、`Supplier`、`Consumer`）。

这些类型无法向模型序列化，并且没有模型可以理解的 Schema 表示形式。

### 异常处理 {#exception-handling}

当工具抛出异常时，该异常会被包装在 `ToolExecutionException` 中并移交给 `ToolExecutionExceptionProcessor`：

```java
@FunctionalInterface
public interface ToolExecutionExceptionProcessor {
    String process(ToolExecutionException exception);
}
```

处理器有两种选择：生成一条错误消息由框架反馈给模型（以便模型可以恢复或致歉），或者重新抛出异常由调用方处理。

默认的 `DefaultToolExecutionExceptionProcessor` 行为如下：

- 将任何 `RuntimeException` 的消息发回给模型。
- 始终重新抛出受检异常和 `Error`。

通过属性配置：

<table>
<tbody>
<tr>
<td>

属性

</td>
<td>

说明

</td>
<td>

默认值

</td>
</tr>
<tr>
<td>

`spring.ai.tools.throw-exception-on-error`

</td>
<td>

若为 `true`，所有工具错误都会被抛出供调用方处理。若为 `false`，错误将作为消息发回给模型。

</td>
<td>

`false`

</td>
</tr>
</tbody>
</table>

或者通过替换该 Bean 来配置：

```java
@Bean
ToolExecutionExceptionProcessor toolExecutionExceptionProcessor() {
    return new DefaultToolExecutionExceptionProcessor(true);
}
```

::: info
如果您实现自己的 `ToolCallback`，请在执行失败时从 `call()` 中抛出 `ToolExecutionException` —— 这正是处理器所期望的。
:::

### 工具调用限制 {#tool-call-limits}

`DefaultToolCallingManager` 限制了一轮对话中可以调用某个工具的次数，以防止失控循环：

```java
ToolCallingManager toolCallingManager = ToolCallingManager.builder()
    .maxCallsPerTool(40)                           // 单个工具的默认限制
    .maxCallsPerTool("search", 10)                  // 针对某单个工具的覆盖设置
    .excludeToolFromLimit("getCurrentWeather")      // 该工具不受限制
    .maxTotalToolCalls(150)                         // 所有工具调用的总上限
    .onLimitExceeded(ToolCallLimitBehavior.THROW)   // 或 RETURN_ERROR_RESPONSE
    .build();
```

即使不调用这些方法，上述默认值（`DefaultToolCallingManager.DEFAULT_MAX_CALLS_PER_TOOL` / `DEFAULT_MAX_TOTAL_TOOL_CALLS`）也会生效。使用 `unlimitedCallsPerTool()` / `unlimitedTotalToolCalls()` 可以完全禁用上限。

#### 计数规则 {#_counting}

计数仅作用于当前轮次：仅统计自最后一条 `UserMessage` 开始的 `ToolResponseMessage` 条目，因此循环外部的 `ChatMemory` advisor 重放的历史记录绝不会虚增新轮次的计数。管理器本身不缓存任何内容 —— 每次调用都会从 `prompt.getInstructions()` 重新计算次数，因此单个 `ToolCallingManager` 实例可以安全地在并发请求之间共享。这也意味着禁用 `ToolCallingAdvisor` 的内部对话历史记录（参见[循环内部](#inside-the-loop)）对限制计数没有影响 —— 无论为链中其余部分裁剪了什么内容，它始终能看到完整的轮次历史记录。

#### 超出限制时的行为 {#_behavior_when_a_limit_is_exceeded}

`DefaultToolCallingManager` 会抛出 `ToolCallLimitExceededException`，其中携带工具名称（因超出总限制违规时为 `null`）、触碰到的限制值，以及当前批次中已执行的部分 `ToolExecutionResult`，因此不会丢弃任何已完成的工作。`ToolCallingAdvisor` 会捕获它并将违规情况作为最终响应返回 —— 一个单独的 `Generation`（通过 `ex.buildGeneration()`），绝不是每个工具调用对应一个 generation，因此在并行批次中较早成功的调用不会对只读取第一个结果的调用方隐藏违规。其完成原因 (finish reason) 为 `ToolCallLimitExceededException.FINISH_REASON`，且批次中较早成功的任何工具调用都会保留在 `METADATA_PARTIAL_TOOL_RESPONSES` 元数据键下，而不是被丢弃。

使用 `onLimitExceeded(ToolCallLimitBehavior.RETURN_ERROR_RESPONSE)` 时，管理器将跳过调用并合成一个错误的 `ToolResponse` —— 与 `ToolExecutionException` 所用的机制相同 —— 这样模型就会得知已达到限制，对话将继续进行而不是终止。如果您直接调用 `ToolCallingManager.executeToolCalls(…)` 而不通过 `ToolCallingAdvisor`，这也是应该选择的选项。

通过属性配置：

<table>
<tbody>
<tr>
<td>

属性

</td>
<td>

说明

</td>
<td>

默认值

</td>
</tr>
<tr>
<td>

`spring.ai.tools.limits.max-calls-per-tool-default`

</td>
<td>

每轮对单个工具的最大调用次数。`-1` 表示禁用。

</td>
<td>

`40`

</td>
</tr>
<tr>
<td>

`spring.ai.tools.limits.max-calls-per-tool.<name>`

</td>
<td>

针对单个工具的覆盖设置；`-1` 表示免除该工具的限制。

</td>
<td>

—

</td>
</tr>
<tr>
<td>

`spring.ai.tools.limits.excluded-tools`

</td>
<td>

免除单工具限制的工具名称列表。

</td>
<td>

—

</td>
</tr>
<tr>
<td>

`spring.ai.tools.limits.max-total-tool-calls`

</td>
<td>

每轮所有工具的最大调用总次数。`-1` 表示禁用。

</td>
<td>

`150`

</td>
</tr>
<tr>
<td>

`spring.ai.tools.limits.on-limit-exceeded`

</td>
<td>

`THROW` 或 `RETURN_ERROR_RESPONSE`。

</td>
<td>

`THROW`

</td>
</tr>
</tbody>
</table>

## 工具解析 {#tool-resolution}

大多数情况下，工具都是通过 `.tools(…)` 和 `.defaultTools(…)` 显式传递的。对于更多动态场景 —— 在运行时基于名称解析 —— Spring AI 使用 `ToolCallbackResolver`：

```java
public interface ToolCallbackResolver {

    @Nullable
    ToolCallback resolve(String toolName);
}
```

默认情况下，`StaticToolCallbackResolver` 会自动配置应用程序上下文中的所有 `ToolCallback` Bean，加上由 `ToolCallbackProvider` Bean 产生的工具（MCP 提供程序除外，排除它们是为了避免过早列出 —— 参见[使用 MCP 服务器工具](#consuming-mcp-server-tools)）。

如果您需要不同的策略（基于数据库、类路径扫描、远程），可以用自定义 Bean 替换该解析器：

```java
@Bean
ToolCallbackResolver toolCallbackResolver(List<ToolCallback> toolCallbacks) {
    return new StaticToolCallbackResolver(toolCallbacks);
}
```

该解析器由 `ToolCallingManager` 在内部使用，以同时支持[由 advisor 控制的执行](#the-tool-calling-loop)和[用户控制的执行](#user-controlled-tool-execution)。

若要启用以下行为 —— 允许通过名称解析并执行解析器已知但未附加到请求中的工具 —— 请启用解析回退 (resolution fallback)：

```properties
spring.ai.tools.resolution.fallback.enabled=true
```

<table>
<tbody>
<tr>
<td>

属性

</td>
<td>

说明

</td>
<td>

默认值

</td>
</tr>
<tr>
<td>

`spring.ai.tools.resolution.fallback.enabled`

</td>
<td>

如果为 `true`，当请求的工具在请求的工具回调中缺失时，可以通过 `ToolCallbackResolver` 按名称解析并执行。如果为 `false`，则只能执行附加到请求中的工具。

</td>
<td>

`false`

</td>
</tr>
</tbody>
</table>

直接构建 `ToolCallingManager` 时，构建器上也提供了相同的开关，可通过 `.resolutionFallbackEnabled(true)` 进行设置（默认值为 `false`）。

::: warning
启用解析回退意味着，只要模型指定了某个工具的名称，解析器可访问的所有工具都变为可执行的，而不管请求中附加了什么 —— 包括高风险和具有破坏性的工具。请仅在您能完全控制解析器所公开的工具时才启用此功能。
:::

## 可观测性 {#observability}

Spring AI 在 `spring.ai.tool` 名称下为工具调用发出 Micrometer 观测指标。每个观测记录捕获：

- 工具名称和定义元数据。
- 执行耗时。
- 跟踪 (Tracing) 上下文（当存在 `Tracer` 时）。

完整的属性参考请参阅[工具调用可观测性](../observability/index.md#_tool_calling)。

工具调用的实参和结果可以选择性地作为 Span 属性导出；出于敏感性考量，默认处于禁用状态。如需启用，请参阅[工具调用实参与结果数据](../observability/index.md#_tool_call_arguments_and_result_data)。

### 日志记录 {#logging}

所有主要操作都在 `DEBUG` 级别记录日志。通过以下方式启用：

```properties
logging.level.org.springframework.ai=DEBUG
```

## ChatModel 工具调用 {#chatmodel-tool-calling}

对于希望直接驱动 `ChatModel` —— 不使用 `ChatClient` 也不使用 `ToolCallingAdvisor` —— 的用户，Spring AI 支持底层的工具调用路径。当您需要对请求/响应周期进行完全控制并且不需要 advisor 链的组合特性时，这是正确的选择。

有关 API、默认工具与运行时工具之间的优先级规则以及实际示例，请参阅 [ChatModel 工具调用](./tools/chatmodel-tool-calling.md)。

::: info
Spring AI 1.x 中每个 `ChatModel` 内部的工具执行循环已被移除。携带工具调用 `ChatModel` 会将工具定义发送给模型并返回模型的响应 —— 该响应中的工具调用***不会***被自动执行。您需要自行驱动循环，或者使用 `ChatClient`（它会为您自动注册 `ToolCallingAdvisor`）。
:::