---
title: "工具规范参考"
---

# 工具规范参考 {#_title}

## 工具规范参考 {#tool-specification-reference}

[定义工具](./defining.md)介绍了定义和使用工具的常见方法。
本参考文档介绍了底层接口与自定义扩展点。

### `ToolCallback` {#tool-callback}

`ToolCallback` 接口对工具进行建模：它承载了模型可见的定义，以及模型调用工具时所执行的逻辑。

```java
public interface ToolCallback {

    /** AI 模型用于决定何时以及如何调用该工具的定义。 */
    ToolDefinition getToolDefinition();

    /** 控制如何处理该工具的元数据（例如 return-direct）。 */
    ToolMetadata getToolMetadata();

    /** 使用给定的 JSON 输入执行并返回结果。 */
    String call(String toolInput);

    /** 使用给定的输入和工具上下文执行。 */
    String call(String toolInput, ToolContext toolContext);
}
```

Spring AI 提供了 `MethodToolCallback` 和 `FunctionToolCallback` 作为内置实现。
当你需要完全控制时，可以直接实现 `ToolCallback`——例如，代理远程工具源（如 MCP 集成所做的那样）。

### `ToolDefinition` {#tool-definition}

`ToolDefinition` 是模型可见的契约：包含名称、描述和输入架构（input schema）。

```java
public interface ToolDefinition {

    /** 提供给模型的工具集中的唯一工具名称。 */
    String name();

    /** 模型用于决定何时调用该工具的描述。 */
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

对于基于方法的工具，`ToolDefinitions.from(method)` 会自动生成定义。
方法上 `@Tool` 注解中的名称和描述会覆盖默认值（默认值为方法名）。

### JSON Schema {#json-schema}

输入架构会告知模型如何调用该工具。
Spring AI 的 `JsonSchemaGenerator` 会根据方法或函数的形参列表生成架构，并支持多种自定义注解。

***形参描述***

可以使用以下任意注解（Spring AI 的注解优先级最高）：

- `@ToolParam(description = "…")` — Spring AI
- `@JsonPropertyDescription("…")` — Jackson
- `@Schema(description = "…")` — Swagger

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

***必选与可选***

默认情况下，每个形参都是必选的。
可以通过以下方式将形参设为可选（按优先级排序）：

- `@ToolParam(required = false)` — Spring AI
- `@JsonProperty(required = false)` — Jackson；请注意，未指定 `required` 的 `@JsonProperty` 也会使形参变为可选，因为 Jackson 的默认值为 `false`
- `@Schema(requiredMode = Schema.RequiredMode.NOT_REQUIRED)` — Swagger；默认模式 `AUTO` 视作必选
- `@Nullable` — Spring Framework / JSpecify

::: warning
正确定义必选状态对于减少幻觉至关重要。
标记为必选的形参会强制模型提供一个值；标记为可选的形参则允许模型省略。
如果你将形参标记为必选，但模型无法确定其取值，它就会凭空捏造一个值。
:::

### 工具上下文 {#tool-context}

`ToolContext` 允许你将非模型数据（租户 ID、用户 ID、请求作用域）传递给工具方法。
这些数据***不会***发送给模型——仅供工具内部使用。

![工具上下文](/spring-ai/tools/tool-context.jpg)

聊天请求携带工具定义以及工具上下文，Spring AI 仅将工具定义发送给模型 (1)。
模型决定调用某个工具，并将工具调用请求返回给 Spring AI (2)，Spring AI 将其分发给匹配的工具 (3)。
工具上下文在调用时直接传递给工具 (3")，因此它可以在完全不经过模型的情况下到达工具。
工具将其结果返回给 Spring AI (4)，Spring AI 将该结果发送回模型 (5)，模型的最终回答作为聊天响应返回 (6)。

在下面的示例中，传递给 `.toolContext()` 的 `Map.of("tenantId", "acme")` 是步骤 (1) 中的工具上下文，而 `getCustomerInfo` 在步骤 (3") 通过其 `ToolContext` 形参读取它——`tenantId` 在完全不暴露给模型的情况下到达了工具。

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

如果同时在默认设置和调用站点处设置了 `toolContext`，这两个 Map 将会被合并；运行时值优先于默认值。

### 直接返回 {#return-direct}

默认情况下，工具调用的结果会发送回模型，以便模型继续对话。
通过设置 `returnDirect = true`，结果将绕过模型并直接返回给调用方——当工具的输出就是最终答案（例如 RAG 检索），且额外的往返调用只会增加延迟而毫无价值时，这种方式非常有用。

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
如果模型在单轮中请求了多个工具调用，只有当***所有***被调用的工具都设置了 `returnDirect = true` 时，`returnDirect` 才会生效。
否则，所有结果都将发送回模型。
:::

### 结果转换 {#result-conversion}

工具结果由 `ToolCallResultConverter` 转换为 `String`（模型所期望的格式）：

```java
@FunctionalInterface
public interface ToolCallResultConverter {
    String convert(Object result, Type returnType);
}
```

默认的 `DefaultToolCallResultConverter` 使用 Jackson 来序列化结果。
可以在 `@Tool` 注解上配置自定义转换器（`resultConverter`），或者在 `MethodToolCallback` 和 `FunctionToolCallback` 构建器上使用 `toolCallResultConverter(…)` 进行配置。
对于 `void` 方法，默认转换器返回 `"Done"`；对于 `RenderedImage`，返回包含 Base64 编码 PNG 的 JSON 对象。

### 方法工具的局限性 {#method-tool-limitations}

`MethodToolCallbackProvider` 会忽略返回函数式类型（`Function`、`Supplier`、`Consumer`）的 `@Tool` 方法，并记录一条警告日志。

Spring AI 不会自动解包 `Optional`、异步类型（`CompletableFuture`、`Future`）或响应式类型（`Flow`、`Mono`、`Flux`），因此应避免将它们用作形参和返回值类型：
改用 `@Nullable` 或 `@ToolParam(required = false)` 代替 `Optional`，并且直接返回具体值而不是 future 或 publisher。

### 异常处理 {#exception-handling}

当工具抛出异常时，该异常会被包装在 `ToolExecutionException` 中并交给 `ToolExecutionExceptionProcessor` 处理：

```java
@FunctionalInterface
public interface ToolExecutionExceptionProcessor {
    String process(ToolExecutionException exception);
}
```

处理器有两种选择：生成一条错误消息供框架反馈给模型（以便模型可以恢复或道歉），或者重新抛出异常让调用方处理。

默认的 `DefaultToolExecutionExceptionProcessor`：

- 将任何 `RuntimeException` 的消息发送回模型。
- 始终重新抛出受检异常和 `Error`。

通过属性进行配置：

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

如果为 `true`，所有工具错误都会被抛出以供调用方处理。如果为 `false`，错误将作为消息发送回模型。

</td>
<td>

`false`

</td>
</tr>
</tbody>
</table>

或者通过替换 Bean：

```java
@Bean
ToolExecutionExceptionProcessor toolExecutionExceptionProcessor() {
    return new DefaultToolExecutionExceptionProcessor(true);
}
```

::: info
如果你实现自己的 `ToolCallback`，请在执行失败时从 `call()` 中抛出 `ToolExecutionException`——这正是处理器所期望的。
:::

### 工具调用限制 {#tool-call-limits}

`DefaultToolCallingManager` 限制了在单轮对话中调用某个工具的次数，以防止失控循环：

```java
ToolCallingManager toolCallingManager = ToolCallingManager.builder()
    .maxCallsPerTool(40)                           // 每个工具的默认限制
    .maxCallsPerTool("search", 10)                  // 针对单个工具的覆盖设置
    .excludeToolFromLimit("getCurrentWeather")      // 没有单个工具限制；但仍计入总数
    .maxTotalToolCalls(150)                         // 所有工具调用的总上限
    .onLimitExceeded(ToolCallLimitBehavior.THROW)   // 或 RETURN_ERROR_RESPONSE
    .build();
```

即使不显式调用这些方法，上述默认值（`DefaultToolCallingManager.DEFAULT_MAX_CALLS_PER_TOOL` / `DEFAULT_MAX_TOTAL_TOOL_CALLS`）也会生效。
使用 `unlimitedCallsPerTool()` / `unlimitedTotalToolCalls()` 可以完全禁用上限限制。

#### 计数机制 {#_counting}

计数的作用域仅限于当前轮次：仅统计从最后一个 `UserMessage` 开始的 `ToolResponseMessage` 条目，因此循环外部的 `ChatMemory` advisor 重放的历史记录绝不会虚增新轮次的计数。
管理器本身不缓存任何内容——每次调用时都会从 `prompt.getInstructions()` 重新计算次数，因此单个 `ToolCallingManager` 实例在并发请求之间可以安全共享。
这也意味着禁用 `ToolCallingAdvisor` 的内部对话历史（参见[循环内部机制](./loop.md#inside-the-loop)）对限制计数没有影响——无论调用链其余部分裁剪了什么，它始终能看到完整的当前轮次历史。

#### 超出限制时的行为 {#_behavior_when_a_limit_is_exceeded}

`DefaultToolCallingManager` 会抛出 `ToolCallLimitExceededException`，其中携带工具名称（超出总限制时为 `null`）、触发的限制阈值，以及当前批次中已经执行的部分 `ToolExecutionResult`，因此不会丢弃任何已完成的工作。
`ToolCallingAdvisor` 会捕获该异常并将超限作为最终响应返回——生成单个 `Generation`（通过 `ex.buildGeneration()`），绝不会每个工具调用各生成一个 generation，因此并行批次中较早成功的调用不会对仅读取首个结果的调用方掩盖超限事实。
其完成原因（finish reason）为 `ToolCallLimitExceededException.FINISH_REASON`，批次中较早成功执行的任何工具调用都会保存在 `METADATA_PARTIAL_TOOL_RESPONSES` 元数据键下，而不是被丢弃。

若配置了 `onLimitExceeded(ToolCallLimitBehavior.RETURN_ERROR_RESPONSE)`，管理器将跳过调用并合成一个错误 `ToolResponse`——与 `ToolExecutionException` 所用的机制相同——这样模型就会获知已达到限制，对话将继续进行而不是终止。
如果你直接调用 `ToolCallingManager.executeToolCalls(…)` 而不是通过 `ToolCallingAdvisor`，这也是应该选择的方案。

通过属性进行配置：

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

每轮对单个工具的最大调用次数。`-1` 表示禁用限制。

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

免除单个工具限制的工具名称列表。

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

每轮所有工具调用的总上限。`-1` 表示禁用限制。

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

大多数情况下，工具是通过 `.tools(…)` 和 `.defaultTools(…)` 显式传递的。
对于更具动态性的场景——运行时基于名称的解析——Spring AI 使用 `ToolCallbackResolver`：

```java
public interface ToolCallbackResolver {

    @Nullable
    ToolCallback resolve(String toolName);
}
```

默认情况下，系统会自动配置一个包装了 `StaticToolCallbackResolver` 的 `DelegatingToolCallbackResolver`，其中包含应用程序上下文中的所有 `ToolCallback` Bean，以及由 `ToolCallbackProvider` Bean 生成的工具（MCP 提供程序除外，它们被排除在外以避免急加载列表——参见[使用 MCP 服务器工具](./mcp.md#consuming-mcp-server-tools)）。

如果需要其他策略（基于数据库、类路径扫描、远程），可以用自定义 Bean 替换该解析器：

```java
@Bean
ToolCallbackResolver toolCallbackResolver(List<ToolCallback> toolCallbacks) {
    return new StaticToolCallbackResolver(toolCallbacks);
}
```

`ToolCallingManager` 会执行附加到请求上的工具。
仅当解析回退（resolution fallback）功能启用，且模型调用了某个未附加到请求上的工具时，它才会向解析器请求该工具。

若要启用此行为——即解析器已知但未附加到请求的工具可以通过名称进行解析并执行——请启用解析回退：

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

如果为 `true`，请求的工具回调中不存在但被请求调用的工具，可以通过 `ToolCallbackResolver` 按名称解析并执行。如果为 `false`，则仅能执行附加到请求上的工具。

</td>
<td>

`false`

</td>
</tr>
</tbody>
</table>

直接构建 `ToolCallingManager` 时，构建器上提供了相同的开关，即 `.resolutionFallbackEnabled(true)`（默认为 `false`）。

::: warning
启用解析回退意味着，只要模型指定了工具名称，解析器可访问的所有工具都能够被执行，而无论请求实际附加了哪些工具——包括高风险级别和破坏性工具。
仅当你能完全控制解析器暴露哪些工具时，才应启用该功能。
:::

## 可观测性 {#observability}

Spring AI 在 `spring.ai.tool` 名称下为工具调用发布 Micrometer 观测数据。
每个观测项包含：

- 工具名称与定义元数据。
- 执行耗时。
- 跟踪上下文（当 `Tracer` 可用时）。

有关完整的属性参考，请参阅[工具调用可观测性](../observability/index.md#_tool_calling)。

工具调用的实参和结果可以选择性地导出为 span 属性；出于敏感性考虑，该功能默认处于禁用状态。
有关如何启用的信息，请参阅[工具调用实参和结果数据](../observability/index.md#_tool_call_arguments_and_result_data)。

### 日志记录 {#logging}

所有主要操作均在 `DEBUG` 级别记录日志。
通过以下配置启用：

```properties
logging.level.org.springframework.ai=DEBUG
```

## 注意事项 {#behavior-to-know}

- **未知工具。** 当模型调用未附加到请求的工具，且解析回退未能找到该工具时，`ToolCallingManager` 会抛出 `IllegalStateException`（"No ToolCallback found for tool name"），而不是向模型报告错误。
- **缺失工具上下文。** 当请求没有工具上下文或上下文为空时，声明了 `ToolContext` 形参的 `@Tool` 方法会失败并抛出 `IllegalArgumentException`。
  该形参不会出现在模型可见的架构中。
- **重复工具名称。** 当通过 `ChatClient` 传递工具时，同一个请求中存在同名工具会导致失败并抛出 `IllegalStateException`。
  通过带有自定义 `ToolCallingChatOptions` 的 `ChatModel` 时，第一个使用该名称的工具将生效且不报错，参见 [MCP 工具](./mcp.md)。
- **两处设置工具。** 通过 `.tools(…)` 传递给 `ChatClient` 的工具会替换通过 `.options(…)` 设置的工具回调。
- **自定义异常处理器。** 自动配置的 `ToolExecutionExceptionProcessor` 会重新抛出 Spring Security 的 `ClientAuthorizationException`，以便 OAuth2 流程可以对其做出响应；如果需要该特性，你自定义的处理器也必须保持相同行为。

相关属性：

| 属性 | 说明 | 默认值 |
| --- | --- | --- |
| `spring.ai.chat.client.tool-calling.advisor-order` | 自动注册的 `ToolCallingAdvisor` 的执行顺序。 | `HIGHEST_PRECEDENCE + 300` |
| `spring.ai.tools.observations.include-content` | 工具观测数据是否包含工具实参和结果。 | `false` |