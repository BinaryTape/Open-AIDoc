# MCP 服务器注解

MCP 服务器注解提供了一种使用 Java 注解实现 MCP 服务器功能的声明式方式。
这些注解简化了工具、资源、提示词以及补全处理程序的创建。

## 服务器注解 {#_server_annotations}

### @McpTool {#_mcptool}

`@McpTool` 注解将一个方法标记为 MCP 工具实现，并具备自动生成 JSON 模式（JSON schema）的功能。

#### 基本用法 {#_basic_usage}

```java
@Component
public class CalculatorTools {

    @McpTool(name = "add", description = "Add two numbers together")
    public int add(
            @McpToolParam(description = "First number", required = true) int a,
            @McpToolParam(description = "Second number", required = true) int b) {
        return a + b;
    }
}
```

#### 注解属性 {#_annotation_attributes}

`@McpTool` 注解支持以下属性：

| 属性 | 默认值 | 描述 |
| --- | --- | --- |
| `name` | 方法名 | 工具标识符。如果未提供，默认使用方法名。 |
| `description` | 方法名 | 工具的可读描述。 |
| `title` | `""` | 适用于 UI 和最终用户上下文——针对人类可读性进行了优化。如果未提供，则使用 `name` 进行显示。（优先级：`annotations.title` &gt; `title` &gt; `name`） |
| `generateOutputSchema` | `false` | 若为 `true`，则为非基本返回值类型自动生成 JSON 输出模式。 |
| `annotations` | `@McpAnnotations` | 客户端的附加提示（参见下方的工具注解）。 |
| `metaProvider` | `DefaultMetaProvider.class` | 实现 `MetaProvider` 的类，为工具声明中的 `_meta` 字段提供数据。 |
| `icons` | `{}` | 在工具定义中发布的可选 `@McpIcon` 条目（`src`、`mimeType`、`sizes`、`theme`）。 |
| `requiredCapabilities` | `{}` | 工具运行所必需的 `McpClientCapability` 值（`ELICITATION_FORM`、`ELICITATION_URL`、`SAMPLING`、`ROOTS`）。现代版服务器会在方法运行前拒绝未声明这些能力的请求并返回 `-32021`；旧版服务器会忽略该属性并输出警告。 |

#### 工具注解（提示） {#_tool_annotations_hints}

```java
@McpTool(name = "calculate-area",
         description = "Calculate the area of a rectangle",
         title = "Rectangle Area Calculator",
         generateOutputSchema = true,
         annotations = @McpTool.McpAnnotations(
             title = "Rectangle Area Calculator",
             readOnlyHint = true,
             destructiveHint = false,
             idempotentHint = true
         ))
public AreaResult calculateRectangleArea(
        @McpToolParam(description = "Width", required = true) double width,
        @McpToolParam(description = "Height", required = true) double height) {

    return new AreaResult(width * height, "square units");
}
```

嵌套的 `McpAnnotations` 注解提供客户端提示：

| 提示 | 默认值 | 描述 |
| --- | --- | --- |
| `title` | `""` | 工具的人类可读标题。 |
| `readOnlyHint` | `false` | 若为 `true`，表示该工具不会修改其环境。 |
| `destructiveHint` | `true` | 若为 `true`，表示该工具可能会执行破坏性更新（仅在 `readOnlyHint == false` 时有意义）。 |
| `idempotentHint` | `false` | 若为 `true`，表示使用相同的实参调用不会产生额外的副作用（仅在 `readOnlyHint == false` 时有意义）。 |
| `openWorldHint` | `true` | 若为 `true`，表示该工具可能与外部实体交互（例如网络搜索）。若为 `false`，则表示域是封闭的。 |

#### 携带请求上下文 {#_with_request_context}

工具可以访问请求上下文以执行高级操作：

```java
@McpTool(name = "process-data", description = "Process data with request context")
public String processData(
        McpSyncRequestContext context,
        @McpToolParam(description = "Data to process", required = true) String data) {

    // 发送日志通知
    context.info("Processing data: " + data);

    // 发送进度通知（使用便捷方法）
    context.progress(p -> p.progress(0.5).total(1.0).message("Processing..."));

    // Ping 客户端
    context.ping();

    return "Processed: " + data.toUpperCase();
}
```

#### 动态模式支持 {#_dynamic_schema_support}

工具可以接收 `CallToolRequest` 以进行运行时模式处理：

```java
@McpTool(name = "flexible-tool", description = "Process dynamic schema")
public CallToolResult processDynamic(CallToolRequest request) {
    Map<String, Object> args = request.arguments();

    // 根据运行时模式进行处理
    String result = "Processed " + args.size() + " arguments dynamically";

    return CallToolResult.builder()
        .addTextContent(result)
        .build();
}
```

#### 进度跟踪 {#_progress_tracking}

工具可以接收进度令牌以跟踪长时间运行的操作：

```java
@McpTool(name = "long-task", description = "Long-running task with progress")
public String performLongTask(
        McpSyncRequestContext context,
        @McpToolParam(description = "Task name", required = true) String taskName) {

    // 从上下文中获取进度令牌
    String progressToken = context.request().progressToken();

    if (progressToken != null) {
        context.progress(p -> p.progress(0.0).total(1.0).message("Starting task"));

        // 执行工作...

        context.progress(p -> p.progress(1.0).total(1.0).message("Task completed"));
    }

    return "Task " + taskName + " completed";
}
```

#### 异常处理 {#_exception_handling}

由 `@McpTool` 方法抛出的异常遵循与常规 [Spring AI `@Tool` 方法](../tools.md#exception-handling) 相同的契约。

- `RuntimeException` 会被转换为错误的 `CallToolResult` 并传达给模型，模型可以对此进行推理或重试。
- 声明的受检异常或 `Error` 会向上冒泡并导致工具调用失败，因此不会传达给模型。

换句话说，如果您不希望错误传递给模型，请在工具方法签名中声明受检异常并将其抛出。

```java
@McpTool(name = "read-file", description = "Read a file from disk")
public String readFile(@McpToolParam(description = "Path", required = true) String path) throws IOException {
    // IOException 会向上冒泡并导致工具调用失败，
    // 而不会作为错误结果发送回模型。
    return Files.readString(Path.of(path));
}
```

相比之下，`RuntimeException` 会作为错误结果报告给模型，以便其进行恢复。

```java
@McpTool(name = "divide", description = "Divide two numbers")
public double divide(int a, int b) {
    if (b == 0) {
        // 作为错误结果传达给模型。
        throw new IllegalArgumentException("Cannot divide by zero");
    }
    return (double) a / b;
}
```

::: info
协议级别的 `McpError` 异常（例如用于 URL 引出以及其他 MCP 协议流程的异常）始终会传播到 MCP 协议层，而不是转换为错误的 `CallToolResult`。
无论 `McpError` 是直接抛出还是通过响应式返回值类型（`Mono` 或 `Flux`）发出，这都适用。
:::

### @McpResource {#_mcpresource}

`@McpResource` 注解提供了通过 URI 模板访问资源的功能。

#### 注解属性 {#_annotation_attributes_2}

| 属性 | 默认值 | 描述 |
| --- | --- | --- |
| `uri` | `""` | 资源的 URI（或 URI 模板）。对模板变量使用 `{varName}`。 |
| `name` | `""` | 程序化标识符。在缺少 `title` 时也用作显示名称。 |
| `title` | `""` | 用于显示目的的可选人类可读名称。 |
| `description` | `""` | 资源代表内容的描述。 |
| `mimeType` | `"text/plain"` | 资源内容的 MIME 类型。 |
| `metaProvider` | `DefaultMetaProvider.class` | 实现 `MetaProvider` 的类，为 `_meta` 字段提供数据。 |
| `annotations` | `@McpAnnotations(…)` | 用于受众、优先级和最后修改元数据的客户端注解。 |
| `ttlMs` | `0` | 客户端可以缓存读取结果的时长（毫秒）。仅由现代版（`protocol=MODERN`）服务器传输；否则会被忽略并输出警告。 |
| `cacheScope` | `CacheScope.PRIVATE` | 缓存的读取结果是否可以跨授权上下文共享（`PUBLIC`）或不能共享（`PRIVATE`）。仅由现代版服务器传输。 |
| `icons` | `{}` | 在资源定义中发布的可选 `@McpIcon` 条目。 |
| `size` | `-1` | 资源内容的大小（字节，若已知）；`-1` 表示未设置。 |
| `requiredCapabilities` | `{}` | 资源运行所必需的 `McpClientCapability` 值（`ELICITATION_FORM`、`ELICITATION_URL`、`SAMPLING`、`ROOTS`）。现代版服务器会在方法运行前拒绝未声明这些能力的请求并返回 `-32021`；旧版服务器会忽略该属性并输出警告。 |

资源嵌套的 `McpAnnotations` 支持以下属性：

| 属性 | 默认值 | 描述 |
| --- | --- | --- |
| `audience` | `{Role.USER}` | 描述目标消费者（`Role.USER`、`Role.ASSISTANT` 或两者兼有）。 |
| `priority` | `0.5` | 重要程度，范围从 `0.0`（最低）到 `1.0`（最高）。值为 `1.0` 表示实际上是必需的。 |
| `lastModified` | `""` | 资源最后修改的 ISO 8601 日期时间。 |

#### 基本用法 {#_basic_usage_2}

```java
@Component
public class ResourceProvider {

    @McpResource(
        uri = "config://{key}",
        name = "Configuration",
        title = "App Configuration",
        description = "Provides configuration data")
    public String getConfig(String key) {
        return configData.get(key);
    }
}
```

#### 结合 ReadResourceResult {#_with_readresourceresult}

```java
@McpResource(
    uri = "user-profile://{username}",
    name = "User Profile",
    description = "Provides user profile information")
public ReadResourceResult getUserProfile(String username) {
    String profileData = loadUserProfile(username);

    return ReadResourceResult.builder(List.of(
        TextResourceContents.builder(
            "user-profile://" + username,
            profileData).mimeType("application/json").build()
    )).build();
}
```

#### 携带请求上下文 {#_with_request_context_2}

```java
@McpResource(
    uri = "data://{id}",
    name = "Data Resource",
    description = "Resource with request context")
public ReadResourceResult getData(
        McpSyncRequestContext context,
        String id) {

    // 使用便捷方法发送日志通知
    context.info("Accessing resource: " + id);

    // Ping 客户端
    context.ping();

    String data = fetchData(id);

    return ReadResourceResult.builder(List.of(
        TextResourceContents.builder("data://" + id, data).mimeType("text/plain").build()
    )).build();
}
```

### @McpPrompt {#_mcpprompt}

`@McpPrompt` 注解为 AI 交互生成提示词消息。

#### 注解属性 {#_annotation_attributes_3}

| 属性 | 默认值 | 描述 |
| --- | --- | --- |
| `name` | `""` | 提示词的唯一标识符。 |
| `title` | `""` | 用于显示目的的可选人类可读名称。 |
| `description` | `""` | 可选的人类可读描述。 |
| `metaProvider` | `DefaultMetaProvider.class` | 实现 `MetaProvider` 的类，为 `_meta` 字段提供数据。 |
| `icons` | `{}` | 在提示词定义中发布的可选 `@McpIcon` 条目。 |
| `requiredCapabilities` | `{}` | 提示词运行所必需的 `McpClientCapability` 值（`ELICITATION_FORM`、`ELICITATION_URL`、`SAMPLING`、`ROOTS`）。现代版服务器会在方法运行前拒绝未声明这些能力的请求并返回 `-32021`；旧版服务器会忽略该属性并输出警告。 |

`@McpArg` 接受 `name`、`description`、`required` 以及自 2.1.0 起引入的 `title`（实参的显示名称）。
`@McpToolParam` 接受 `description`、`required` 以及自 2.1.0 起引入的 `header`：当为 `true` 时，该形参的模式包含 `x-mcp-header: <name>`，因此 Streamable HTTP 客户端也会将其作为 `Mcp-Param-<name>` 请求头发送，现代版传输层会将其传递给 SDK：如果调用省略了该请求头或请求头与实参不一致，则会被拒绝并返回 `-32020`，因此该请求头对于该工具是强制性的（适用于模式类型为 `string`、`integer` 或 `boolean` 的形参，包括枚举；其他类型在启动时会被拒绝）。
该关键字由 2026-07-28 修订版定义，但由于模式生成器是共享的，因此旧版和无状态服务器也会发布它。
较早修订版的客户端会忽略未知关键字，而类型限制在所有类型的服务器启动时均生效。

#### 基本用法 {#_basic_usage_3}

```java
@Component
public class PromptProvider {

    @McpPrompt(
        name = "greeting",
        description = "Generate a greeting message")
    public GetPromptResult greeting(
            @McpArg(name = "name", description = "User's name", required = true)
            String name) {

        String message = "Hello, " + name + "! How can I help you today?";

        return GetPromptResult.builder(List.of(new PromptMessage(Role.ASSISTANT, TextContent.builder(message).build())))
            .description("Greeting")
            .build();
    }
}
```

#### 带有可选实参 {#_with_optional_arguments}

```java
@McpPrompt(
    name = "personalized-message",
    description = "Generate a personalized message")
public GetPromptResult personalizedMessage(
        @McpArg(name = "name", required = true) String name,
        @McpArg(name = "age", required = false) Integer age,
        @McpArg(name = "interests", required = false) String interests) {

    StringBuilder message = new StringBuilder();
    message.append("Hello, ").append(name).append("!\n\n");

    if (age != null) {
        message.append("At ").append(age).append(" years old, ");
        // 添加特定年龄的内容
    }

    if (interests != null && !interests.isEmpty()) {
        message.append("Your interest in ").append(interests);
        // 添加特定兴趣的内容
    }

    return GetPromptResult.builder(List.of(new PromptMessage(Role.ASSISTANT, TextContent.builder(message.toString()).build())))
        .description("Personalized Message")
        .build();
}
```

### @McpComplete {#_mcpcomplete}

`@McpComplete` 注解为提示词和资源 URI 模板提供自动补全功能。

请使用 `prompt` 或 `uri` 属性之一——切勿同时使用两者：

- `prompt` — 补全指定提示词的实参
- `uri` — 补全指定资源 URI 的 URI 模板表达式

::: info
在现代版服务器（`spring.ai.mcp.server.protocol=MODERN`）上，补全属于其提示词或模板。
指定的提示词必须是 `@McpPrompt` 方法，URI 必须是 `@McpResource` URI 模板，否则应用程序将无法启动，且服务器仅补全提示词或模板所声明的实参。
若补全对应的提示词或模板方法被跳过（例如由于不受支持的返回值类型），则该补全也会被跳过并输出警告。
请参阅[补全](./mcp-modern-server-boot-starter-docs.md#_completions)。
:::

#### 提示词实参补全 {#_prompt_argument_completion}

```java
@Component
public class CompletionProvider {

    @McpComplete(prompt = "city-search")
    public List<String> completeCityName(String prefix) {
        return cities.stream()
            .filter(city -> city.toLowerCase().startsWith(prefix.toLowerCase()))
            .limit(10)
            .toList();
    }
}
```

#### 资源 URI 补全 {#_resource_uri_completion}

```java
@McpComplete(uri = "config://{key}")
public List<String> completeConfigKey(String prefix) {
    return configKeys.stream()
        .filter(key -> key.startsWith(prefix))
        .limit(10)
        .toList();
}
```

#### 结合 CompleteRequest.CompleteArgument {#_with_completerequest_completeargument}

```java
@McpComplete(prompt = "travel-planner")
public List<String> completeTravelDestination(CompleteRequest.CompleteArgument argument) {
    String prefix = argument.value().toLowerCase();
    String argumentName = argument.name();

    // 根据实参名称提供不同的补全
    if ("city".equals(argumentName)) {
        return completeCities(prefix);
    } else if ("country".equals(argumentName)) {
        return completeCountries(prefix);
    }

    return List.of();
}
```

#### 结合 CompleteResult {#_with_completeresult}

```java
@McpComplete(prompt = "code-completion")
public CompleteResult completeCode(String prefix) {
    List<String> completions = generateCodeCompletions(prefix);

    return new CompleteResult(
        new CompleteResult.CompleteCompletion(
            completions,
            completions.size(),  // total
            hasMoreCompletions   // hasMore flag
        )
    );
}
```

## 无状态与有状态实现 {#_stateless_vs_stateful_implementations}

### 统一请求上下文（推荐） {#_unified_request_context_recommended}

使用 `McpSyncRequestContext` 或 `McpAsyncRequestContext` 获得同时适用于有状态和无状态操作的统一接口：

```java
public record UserInfo(String name, String email, int age) {}

@McpTool(name = "unified-tool", description = "Tool with unified request context")
public String unifiedTool(
        McpSyncRequestContext context,
        @McpToolParam(description = "Input", required = true) String input) {

    // 访问请求和元数据
    String progressToken = context.request().progressToken();

    // 使用便捷方法记录日志
    context.info("Processing: " + input);

    // 进度通知（注意：客户端应在其请求中设置进度令牌以接收进度更新）
    context.progress(50); // 简单的百分比

    // Ping 客户端
    context.ping();

    // 在使用前检查功能能力
    if (context.elicitEnabled()) {
        // 请求用户输入（仅在有状态模式下有效）
        StructuredElicitResult<UserInfo> elicitResult = context.elicit(UserInfo.class);
        if (elicitResult.action() == ElicitResult.Action.ACCEPT) {
            // 使用引出的数据
        }
    }

    if (context.sampleEnabled()) {
        // 请求 LLM 采样（仅在有状态模式下有效）
        CreateMessageResult samplingResult = context.sample("Generate response");
        // 使用采样结果
    }

    // 访问根目录（仅在有状态模式下有效）
    if (context.rootsEnabled()) {
        ListRootsResult roots = context.roots();
        roots.roots().forEach(root -> context.info("Root: " + root.uri()));
    }

    return "Processed with unified context";
}
```

### 简单操作（无上下文） {#_simple_operations_no_context}

对于简单操作，您可以完全省略上下文形参：

```java
@McpTool(name = "simple-add", description = "Simple addition")
public int simpleAdd(
        @McpToolParam(description = "First number", required = true) int a,
        @McpToolParam(description = "Second number", required = true) int b) {
    return a + b;
}
```

### 轻量级无状态（使用 McpTransportContext） {#_lightweight_stateless_with_mcptransportcontext}

对于需要最少传输上下文的无状态操作：

```java
@McpTool(name = "stateless-tool", description = "Stateless with transport context")
public String statelessTool(
        McpTransportContext context,
        @McpToolParam(description = "Input", required = true) String input) {
    // 仅访问传输层上下文
    // 无双向操作（roots、elicitation、sampling）
    return "Processed: " + input;
}
```

::: warning
***无状态服务器不支持双向操作：***
:::

因此在无状态模式下使用 `McpSyncRequestContext` 或 `McpAsyncRequestContext` 的方法将被忽略。

## 按服务器类型过滤方法 {#_method_filtering_by_server_type}

MCP 注解框架会根据服务器类型和方法特征自动过滤被注解的方法。这确保了仅为每个服务器配置注册适当的方法。
系统会为每个被过滤的方法记录一条警告日志，以便于排查问题。

### 同步与异步过滤 {#_synchronous_vs_asynchronous_filtering}

#### 同步服务器 {#_synchronous_servers}

同步服务器（配置为 `spring.ai.mcp.server.type=SYNC`）使用同步提供程序：

- ***接受*** 具有非响应式返回值类型的方法：

  - 基本类型（`int`、`double`、`boolean`）
  - 对象类型（`String`、`Integer`、自定义 POJO）
  - MCP 类型（`CallToolResult`、`ReadResourceResult`、`GetPromptResult`、`CompleteResult`）
  - 集合（`List<String>`、`Map<String, Object>`）

- ***过滤掉*** 具有响应式返回值类型的方法：

  - `Mono<T>`
  - `Flux<T>`
  - `Publisher<T>`

```java
@Component
public class SyncTools {

    @McpTool(name = "sync-tool", description = "Synchronous tool")
    public String syncTool(String input) {
        // 此方法将被注册到同步服务器上
        return "Processed: " + input;
    }

    @McpTool(name = "async-tool", description = "Async tool")
    public Mono<String> asyncTool(String input) {
        // 此方法将在同步服务器上被过滤掉
        // 将记录一条警告日志
        return Mono.just("Processed: " + input);
    }
}
```

::: info
在现代版服务器（`spring.ai.mcp.server.protocol=MODERN`）上，同步提供程序还会过滤掉返回 `CompletableFuture` 或 `CompletionStage` 的方法，因为它们无法等待这些类型。
:::

#### 异步服务器 {#_asynchronous_servers}

异步服务器（配置为 `spring.ai.mcp.server.type=ASYNC`）使用异步提供程序：

- ***接受*** 具有响应式返回值类型的方法：

  - `Mono<T>`（用于单一结果）
  - `Flux<T>`（用于流式结果）
  - `Publisher<T>`（通用响应式类型）

- ***过滤掉*** 具有非响应式返回值类型的方法：

  - 基本类型
  - 对象类型
  - 集合
  - MCP 结果类型

```java
@Component
public class AsyncTools {

    @McpTool(name = "async-tool", description = "Async tool")
    public Mono<String> asyncTool(String input) {
        // 此方法将被注册到异步服务器上
        return Mono.just("Processed: " + input);
    }

    @McpTool(name = "sync-tool", description = "Sync tool")
    public String syncTool(String input) {
        // 此方法将在异步服务器上被过滤掉
        // 将记录一条警告日志
        return "Processed: " + input;
    }
}
```

::: info
配置了 `type=ASYNC` 的现代版服务器（`spring.ai.mcp.server.protocol=MODERN`）是一个例外：它也为非响应式方法提供服务，并且其流式形参为 SDK 的 `McpAsyncNotifier`。
声明返回 `Flux` 的方法会在启动时导致应用程序失败，因为一个 MCP 请求只有一个结果；请改用返回该结果的 `Mono`，例如 `Mono<List<String>>`。
非响应式方法运行在 Reactor 的 `boundedElastic` 调度器上，或者当传输层以阻塞方式处理请求时（如 WebMVC 传输层）运行在调用线程上。
声明了另一种编程模型的通知器的方法会被跳过并输出警告。
请参阅 [MCP 2026-07-28（“现代版”）服务器](./mcp-modern-server-boot-starter-docs.md#mcp-modern-server-boot-starter)。
:::

### 有状态与无状态过滤 {#_stateful_vs_stateless_filtering}

#### 有状态服务器 {#_stateful_servers}

有状态服务器支持双向通信，并接受带有以下特征的方法：

- ***双向上下文形参***：

  - `McpSyncRequestContext`（用于同步操作）
  - `McpAsyncRequestContext`（用于异步操作）
  - `McpSyncServerExchange`（旧版，用于同步操作）
  - `McpAsyncServerExchange`（旧版，用于异步操作）

- 支持双向操作：

  - `roots()` - 访问根目录
  - `elicit()` - 请求用户输入
  - `sample()` - 请求 LLM 采样

```java
@Component
public class StatefulTools {

    @McpTool(name = "interactive-tool", description = "Tool with bidirectional operations")
    public String interactiveTool(
            McpSyncRequestContext context,
            @McpToolParam(description = "Input", required = true) String input) {

        // 此方法将被注册到有状态服务器上
        // 可以使用 elicitation、sampling、roots
        if (context.sampleEnabled()) {
            var samplingResult = context.sample("Generate response");
            // 处理采样结果...
        }

        return "Processed with context";
    }
}
```

#### 无状态服务器 {#_stateless_servers}

无状态服务器针对简单的请求-响应模式进行了优化，并且：

- ***过滤掉*** 带有双向上下文形参的方法：

  - 带有 `McpSyncRequestContext` 的方法会被跳过
  - 带有 `McpAsyncRequestContext` 的方法会被跳过
  - 带有 `McpSyncServerExchange` 的方法会被跳过
  - 带有 `McpAsyncServerExchange` 的方法会被跳过
  - 会为每个被过滤的方法记录一条警告日志

- ***接受*** 带有以下特征的方法：

  - `McpTransportContext`（轻量级无状态上下文）
  - 完全不包含上下文形参
  - 仅包含常规 `@McpToolParam` 形参

- ***不*** 支持双向操作：

  - `roots()` - 不可用
  - `elicit()` - 不可用
  - `sample()` - 不可用

```java
@Component
public class StatelessTools {

    @McpTool(name = "simple-tool", description = "Simple stateless tool")
    public String simpleTool(@McpToolParam(description = "Input") String input) {
        // 此方法将被注册到无状态服务器上
        return "Processed: " + input;
    }

    @McpTool(name = "context-tool", description = "Tool with transport context")
    public String contextTool(
            McpTransportContext context,
            @McpToolParam(description = "Input") String input) {
        // 此方法将被注册到无状态服务器上
        return "Processed: " + input;
    }

    @McpTool(name = "bidirectional-tool", description = "Tool with bidirectional context")
    public String bidirectionalTool(
            McpSyncRequestContext context,
            @McpToolParam(description = "Input") String input) {
        // 此方法将在无状态服务器上被过滤掉
        // 将记录一条警告日志
        return "Processed with sampling";
    }
}
```

### 过滤总结 {#_filtering_summary}

| 服务器类型 | 接受的方法 | 过滤掉的方法 |
| --- | --- | --- |
| ***同步有状态*** | 非响应式返回值 + 双向上下文 | 响应式返回值 (Mono/Flux) |
| ***异步有状态*** | 响应式返回值 (Mono/Flux) + 双向上下文 | 非响应式返回值 |
| ***同步无状态*** | 非响应式返回值 + 无双向上下文 | 响应式返回值 或 双向上下文形参 |
| ***异步无状态*** | 响应式返回值 (Mono/Flux) + 无双向上下文 | 非响应式返回值 或 双向上下文形参 |

::: tip
***方法过滤的最佳做法：***
:::

1. ***保持方法与服务器类型一致*** - 对同步服务器使用同步方法，对异步服务器使用异步方法
2. ***分离有状态和无状态实现*** 到不同的类中，以保证结构清晰
3. 在启动期间***检查日志***以查看被过滤方法的警告
4. ***使用正确的上下文*** - 有状态使用 `McpSyncRequestContext`/`McpAsyncRequestContext`，无状态使用 `McpTransportContext`
5. 如果同时支持有状态和无状态部署，请***测试这两种模式***

## 异步支持 {#_async_support}

所有服务器注解都支持使用 Reactor 进行异步实现：

```java
@Component
public class AsyncTools {

    @McpTool(name = "async-fetch", description = "Fetch data asynchronously")
    public Mono<String> asyncFetch(
            @McpToolParam(description = "URL", required = true) String url) {

        return Mono.fromCallable(() -> {
            // 模拟异步操作
            return fetchFromUrl(url);
        }).subscribeOn(Schedulers.boundedElastic());
    }

    @McpResource(uri = "async-data://{id}", name = "Async Data")
    public Mono<ReadResourceResult> asyncResource(String id) {
        return Mono.fromCallable(() -> {
            String data = loadData(id);
            return ReadResourceResult.builder(List.of(
                TextResourceContents.builder("async-data://" + id, data).mimeType("text/plain").build()
            )).build();
        }).delayElements(Duration.ofMillis(100));
    }
}
```

## Spring Boot 集成 {#_spring_boot_integration}

借助 Spring Boot 自动配置，带有注解的 Bean 会被自动检测并注册：

```java
@SpringBootApplication
public class McpServerApplication {
    public static void main(String[] args) {
        SpringApplication.run(McpServerApplication.class, args);
    }
}

@Component
public class MyMcpTools {
    // 带有 @McpTool 注解的方法
}

@Component
public class MyMcpResources {
    // 带有 @McpResource 注解的方法
}
```

自动配置将会：

1. 扫描带有 MCP 注解的 Bean
2. 创建相应的规范
3. 将它们注册到 MCP 服务器
4. 根据配置处理同步与异步实现

## 配置属性 {#_configuration_properties}

配置服务器注解扫描器：

```yaml
spring:
  ai:
    mcp:
      server:
        type: SYNC  # 或 ASYNC
        annotation-scanner:
          enabled: true
```

## 其他资源 {#_additional_resources}

- [MCP 注解概述](./mcp-annotations-overview.md)
- [客户端注解](./mcp-annotations-client.md)
- [特殊形参](./mcp-annotations-special-params.md)
- [MCP Server Boot Starter](./mcp-server-boot-starter-docs.md)