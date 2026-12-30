# MCP 2026-07-28 ("Modern") 服务器

MCP 服务器 Boot starter 可以通过实现 [2026-07-28 MCP 规范修订版](https://modelcontextprotocol.io/specification/2026-07-28) 的服务器，公开您的工具 (tools)、资源 (resources)、提示词 (prompts) 和补全 (completions)。
该修订版对协议进行了重新设计：

- 它是**无状态的**。
  没有初始化握手，也没有会话。
  每个请求都在其 `_meta` 块中携带协议版本和客户端能力，客户端通过 `server/discover` 获知服务器提供的功能。
- 它**仅支持 POST**。
  请求会以 JSON 文档进行响应；当处理程序在返回结果前推送进度通知时，则以短期的 `text/event-stream` 进行响应。
- 服务端发起的输入（引导 elicitation、采样 sampling、根路径 roots）为**多往返请求** (MRTR)。
  处理程序响应 `InputRequiredResult`，客户端随后携带收集到的 `inputResponses` 和服务端封装的 `requestState` 重试同一调用。
- 列表变更和资源更新通知通过专用的 `subscriptions/listen` 流进行传递。
- Ping 以及调用中的引导或采样不复存在。
- 日志记录已被弃用且按请求生效：服务器只能在客户端请求接收日志的请求流上发送日志消息，请参阅[迁移说明](#_migration_notes)。

现代服务器通过 `spring.ai.mcp.server.protocol=MODERN` 选择，支持 WebMVC、WebFlux 和 STDIO。
您在其他协议中使用的带注解 Bean 和 `ToolCallback` 均可原样提供服务。

::: info
现代服务器需要 MCP Java SDK `2.2.0` 系列或更高版本。
两种 API 类型均受支持：`spring.ai.mcp.server.type=SYNC`（默认）提供阻塞式处理程序方法，`type=ASYNC` 提供响应式处理程序方法，请参阅[异步 API 类型](#_the_asynchronous_api_type)。
:::

## WebMVC 服务器 {#_webmvc_server}

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server-webmvc</artifactId>
</dependency>
```

```yaml
spring:
  ai:
    mcp:
      server:
        protocol: MODERN
        modern:
          mcp-endpoint: /mcp
```

## WebFlux 服务器 {#_webflux_server}

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server-webflux</artifactId>
</dependency>
```

```yaml
spring:
  ai:
    mcp:
      server:
        protocol: MODERN
```

## STDIO 服务器 {#_stdio_server}

```yaml
spring:
  ai:
    mcp:
      server:
        protocol: MODERN
        stdio: true
```

服务器在应用程序的标准输入保持打开状态时提供服务。
当输入结束时（即客户端关闭连接或退出），服务器将停止提供服务，并且除非有其他机制保持应用程序运行（例如 Web 服务器或 `spring.main.keep-alive=true`），否则应用程序将结束。

## 配置属性 {#_configuration_properties}

通用属性（`spring.ai.mcp.server.name`、`version`、`instructions`、`type`、`capabilities.**`、`tool-callback-converter`、`tool-response-mime-type`）和 MCP 注解扫描器属性照常适用于其他协议。
`spring.ai.mcp.server.type` 用于选择编程模型：`SYNC`（默认）注册 `McpSync**` 原语和内存中仓库，`ASYNC` 注册对应的 `McpAsync*`。

`spring.ai.mcp.server.tool-callback-converter=false` 会阻止将 `ToolCallback` Bean 公开为 MCP 工具。
它不会影响 `@McpTool`、`@McpResource`、`@McpPrompt` 或 `@McpComplete` 方法，这些方法受注解扫描器属性 `spring.ai.mcp.server.annotation-scanner.enabled` 控制。
`spring.ai.mcp.server.expose-mcp-client-tools=true` 会重新公开应用程序的 MCP 客户端工具；对于现代客户端连接，请先参阅[关于重新公开工具的警告](../client/modern.md#mcp-modern-re-exposed-tools)。
以下属性特定于现代服务器。
`mcp-endpoint`、`keep-alive-interval` 和 `max-request-size` 仅适用于 WebMVC 和 WebFlux 传输方式，不适用于 STDIO。

| 属性 | 说明 | 默认值 |
| --- | --- | --- |
| `spring.ai.mcp.server.modern.mcp-endpoint` | 服务器侦听的 HTTP 端点（仅支持 POST）。 | `/mcp` |
| `spring.ai.mcp.server.modern.supported-versions` | 在 `_meta` 中接受并通过 `server/discover` 宣告的协议版本。 | `2026-07-28` |
| `spring.ai.mcp.server.modern.discover-ttl` | 客户端可以缓存 `server/discover` 结果的时长。0 表示禁用缓存。 | `0` |
| `spring.ai.mcp.server.modern.discover-cache-scope` | 谁可以复用已缓存的 `server/discover` 结果：`PRIVATE` 或 `PUBLIC`。 | `PRIVATE` |
| `spring.ai.mcp.server.modern.list-ttl` | 客户端可以缓存 `tools/list`、`prompts/list`、`resources/list` 和 `resources/templates/list` 结果的时长。 | `0` |
| `spring.ai.mcp.server.modern.list-cache-scope` | 谁可以复用已缓存的列表结果。 | `PRIVATE` |
| `spring.ai.mcp.server.modern.page-size` | 内存中仓库提供的每页列表最大条目数。未设置则在单页中返回所有内容。 | 未设置 |
| `spring.ai.mcp.server.modern.keep-alive-interval` | 流式响应上 keep-alive 注释之间的间隔。0 表示禁用保活。 | `30s` |
| `spring.ai.mcp.server.modern.max-request-size` | 接受的最大请求体大小。 | `16MB` |
| `spring.ai.mcp.server.modern.request-state-secret` | 用于密封多往返 `requestState` 的密钥，至少 32 字节。在负载均衡器后面的每个实例上设置相同的值。如果未设置，则使用每个实例随机生成的密钥，且重试请求必须路由到同一实例。 | - |
| `spring.ai.mcp.server.modern.request-state-ttl` | 密封的 `requestState` 保持有效的时长。 | `10m`（SDK 默认值） |
| `spring.ai.mcp.server.modern.subscriptions` | 是否提供 `subscriptions/listen` 服务。 | `true` |
| `spring.ai.mcp.server.modern.resource-subscribe` | 服务器是否宣告逐资源订阅 (`resources.subscribe`)。 | `false` |

## 编程模型 {#_programming_model}

### 工具、资源、提示词和补全 {#_tools_resources_prompts_and_completions}

带有 `@McpTool`、`@McpResource`、`@McpPrompt` 和 `@McpComplete` 方法的 Bean，以及 `ToolCallback` 和 `ToolCallbackProvider` Bean，其公开方式与在无状态服务器上完全相同。
方法保留其返回值类型。
以旧版 `McpSchema` 类为类型的结果在输出时会转换为现代架构 (schema)，因此一组 Bean 可以同时为两代服务器提供服务。

这种转换是兼容性的底线，而非上限。
每个原语也可以直接接受现代类型，这些类型会直接透传：

| 原语 | 现代形参 | 现代返回值类型 |
| --- | --- | --- |
| `@McpTool` | `McpModernRequestContext`、`McpRequestContext`、`McpSyncNotifier`、`CallToolRequest` | `CallToolOutcome`（`CallToolResult` 或 `InputRequiredResult`） |
| `@McpResource` | `McpModernRequestContext`、`McpRequestContext`、`McpSyncNotifier`、`ReadResourceRequest` | `ReadResourceOutcome`（包含 `ttlMs` 和 `cacheScope` 的 `ReadResourceResult`，或 `InputRequiredResult`） |
| `@McpPrompt` | `McpModernRequestContext`、`McpRequestContext`、`McpSyncNotifier`、`GetPromptRequest` | `GetPromptOutcome`（`GetPromptResult` 或 `InputRequiredResult`） |
| `@McpComplete` | `McpModernRequestContext`、`McpRequestContext`、`CompleteRequest` | `CompleteResult` |

在 `type=ASYNC` 下，通知器为 `McpAsyncNotifier`，且每个返回值类型都可以包装在 `Mono` 中；请参阅[异步 API 类型](#_the_asynchronous_api_type)。

当某个功能没有旧版等价物时，请使用现代类型：任何原语上的多往返请求，以及资源读取上的针对每个响应的缓存提示。

对于缓存提示为静态的资源，可以在注解上进行设置。
`ttlMs`（默认值为 `0`，不可缓存）和 `cacheScope`（默认值为 `PRIVATE`）会应用于回调转换的每个旧版返回值。
返回现代 `ReadResourceResult` 的方法会保留其自身构建的提示。
在旧版服务器上，这些属性在启动时会被忽略并输出警告。

```java
@McpResource(uri = "catalog://products", ttlMs = 60_000, cacheScope = CacheScope.PUBLIC)
public String products() {
    return catalog.asJson();
}
```

```java
@McpResource(uri = "catalog://products", name = "products", description = "Product catalog")
public ReadResourceResult products(String uri) {
    return ReadResourceResult.builder(List.of(TextResourceContents.builder(uri, loadCatalog()).build()))
        .ttlMs(60_000)
        .cacheScope(CacheScope.PUBLIC)
        .build();
}
```

基于会话的服务器的双向形参（`McpSyncServerExchange`、`McpSyncRequestContext`）不可用，因为没有可用于回调的会话。
声明了这些形参的方法将被跳过并输出警告。

### 请求上下文 {#_request_context}

工具、资源、提示词或补全方法可以声明一个 `McpModernRequestContext` 形参。
它可以访问协议版本、客户端能力与信息、请求 `_meta`、进度令牌 (progress token)、传输上下文以及多往返字段。
其中的任何内容都不会阻塞，因此同一类型可同时用于同步和异步方法；`McpModernSyncRequestContext` 是它的别名，同步方法可以改用它来声明。
声明上下文不会改变响应的形状：方法仍以纯 JSON 结果进行响应。

### 进度与流式响应 {#_progress_and_streaming_responses}

在现代协议中，处理程序自行选择其响应的形状：单个结果，或以结果结束的通知流，服务器绝不会将一种转换为另一种。
带注解的方法通过其签名做出相同的选择：声明了 SDK `McpSyncNotifier` 形参的工具、资源或提示词方法会作为流式响应 (`text/event-stream`) 提供服务，且其推送的通知会在结果之前到达客户端。
没有该形参的方法则返回纯结果，无论它声明了其他什么。
补全方法始终为纯结果，不能声明通知器。

```java
@McpTool(name = "index", description = "Indexes the given paths")
public String index(McpSyncNotifier notifier, @McpToolParam(description = "paths") List<String> paths) {
    for (int i = 0; i < paths.size(); i++) {
        notifier.progress(i + 1, (double) paths.size(), paths.get(i));
        index(paths.get(i));
    }
    return "Indexed " + paths.size() + " paths";
}
```

::: info
形状由签名决定，而非由请求决定：声明了通知器的方法在每次调用时都通过 `text/event-stream` 响应，就像返回 `McpSyncResponse.streaming` 的 SDK 处理程序一样。
仅当请求在 `_meta` 中携带了 `progressToken` 时，才会传递进度通知；`McpModernRequestContext.progressToken()` 可以指示是否存在该令牌，如果没有，流将仅携带结果。
请仅在方法需要报告进度的地方声明通知器。
:::

### 多往返请求 {#_multi_round_trip_requests}

要向客户端请求输入，请从工具、资源或提示词方法中返回 `InputRequiredResult`。
客户端会携带答案重试该调用，上下文通过 `inputResponses()` 和 `inputResponse(key, type)` 公开这些答案；在客户端回答之前，后者在首次调用时返回 `null`。
您附加的 `requestState` 由服务器密封并在重试时进行验证，因此无法被篡改。

```java
@McpTool(name = "book", description = "Books a table")
public CallToolOutcome book(McpModernRequestContext ctx, @McpToolParam(description = "guests") int guests) {
    ElicitResult confirmation = ctx.inputResponse("confirm", ElicitResult.class);
    if (confirmation == null) {
        return InputRequiredResult.builder()
            .elicit("confirm", ElicitFormRequest.builder("Book a table for " + guests + "?",
                    Map.of("type", "object", "properties", Map.of("ok", Map.of("type", "boolean")))).build())
            .requestState("guests=" + guests)
            .build();
    }
    boolean booked = confirmation.action() == ElicitResult.Action.ACCEPT
            && Boolean.TRUE.equals(confirmation.content().get("ok"));
    return CallToolResult.builder().addContent(TextContent.builder(booked ? "Booked" : "Not booked").build()).build();
}
```

引导的回答是 `ElicitResult`，因此方法在执行操作前应检查其动作 (action)：用户也可能会拒绝或取消。

只需要原始字段的方法可以声明现代请求类型（`CallToolRequest`、`ReadResourceRequest` 或 `GetPromptRequest`）以代替上下文。

### 必需的客户端能力 {#_required_client_capabilities}

现代客户端在每个请求中宣告其能力，而服务器只能请求其请求中宣告了相应能力的输入。
在 `@McpTool`、`@McpResource` 或 `@McpPrompt` 上的 `requiredCapabilities` 中声明方法正常工作所必不可少的能力：

```java
@McpTool(name = "summarize", description = "Asks the client's model for a summary",
        requiredCapabilities = McpClientCapability.SAMPLING)
public CallToolOutcome summarize(McpModernRequestContext ctx) {
    ...
}
```

服务器在方法运行前检查该属性，并对缺少任何所需能力的请求响应 JSON-RPC 错误 `-32021 Missing required client capability`，并列出缺失的能力。
该方法不会运行，且声明了 `McpSyncNotifier` 的方法不会打开流。

方法非必需的输入无需添加条目；仅在 `ctx.clientCapabilities()` 宣告了该能力时请求它（例如 `supportsSampling()`），否则进行回退。

返回 `InputRequiredResult` 却请求未宣告能力的方法仍会被响应 `-32021`，但仅在方法运行之后发生。
对于某个方法首次发生这种情况时，会输出警告建议使用该属性。
声明了 `requiredCapabilities` 但返回类型无法承载 `InputRequiredResult` 的方法会在启动时报告警告。
该属性涵盖 roots、sampling 以及表单和 URL 引导；依赖 `experimental` 或扩展能力的方法应通过 SDK `ClientCapabilities` 以编程式方式注册。
旧版服务器会忽略该属性并输出警告，就像对待资源缓存提示一样。

### 异步 API 类型 {#_the_asynchronous_api_type}

`spring.ai.mcp.server.type=ASYNC` 将带注解的方法、仓库和 `ToolCallback` 适配器切换为其响应式对应项。
方法可以返回同步模型接受的任何返回值类型的 `Mono`、`CompletableFuture` 或 `CompletionStage`，或 `Publisher`（无论是现代还是旧版）。

MCP 请求只有一个结果，这为流设定了规则。
声明返回 `Flux` 的方法将在启动时被拒绝；请改用返回结果的 `Mono`，例如 `Mono<List<String>>` 或 `Mono<CompleteResult>`。
声明返回 `Publisher` 或 `Object` 的方法会根据其返回的值进行解析，因此二者背后的 `Mono` 是单个值，而发出多个元素的发布者会导致调用失败，而不是丢失元素。
工具会将失败作为错误结果报告，而资源、提示词或补全则响应 `-32603`。

方法通过声明 SDK `McpAsyncNotifier` 来推送进度，其方法返回 `Mono<Void>`；与 `McpSyncNotifier` 一样，仅凭该形参就可以使响应变为流。
请求上下文是相同的 `McpModernRequestContext`。

```java
@McpTool(name = "index", description = "Indexes the given paths")
public Mono<String> index(McpAsyncNotifier notifier, @McpToolParam(description = "paths") List<String> paths) {
    return Flux.range(0, paths.size())
        .concatMap(i -> notifier.progress(i + 1, (double) paths.size(), paths.get(i)).then(index(paths.get(i))))
        .then(Mono.just("Indexed " + paths.size() + " paths"));
}
```

在异步服务器上也接受普通的阻塞式返回值类型。
然后该方法通过 `McpModernAsyncUtils.fromBlocking` 运行：当请求以阻塞方式提供服务时（WebMVC 传输）在调用线程上运行，否则在 Reactor 的 `boundedElastic` 调度器上运行，因此 WebFlux 事件循环绝不会被阻塞。
`ToolCallback` Bean 以相同的方式包装。
另一方面，同步服务器会跳过具有异步返回值类型（`Mono`、`Flux` 或其他 `Publisher`，或 `CompletionStage`）的方法，并输出警告。
声明了另一种编程模型的通知器的方法也会被跳过并输出警告，并在直接构建其回调时被拒绝。

异步服务器从异步仓库提供相同的原语：`McpAsyncToolRepository`、`McpAsyncResourceRepository` 和 `McpAsyncPromptRepository`，默认由 `InMemoryAsyncToolRepository`、`InMemoryAsyncResourceRepository` 和 `InMemoryAsyncPromptRepository` 支持，并由下面描述的 `McpAsyncTool`、`AsyncResourceRegistration`、`AsyncResourceTemplateRegistration` 和 `McpAsyncPrompt` 列表 Bean 提供数据。
type 属性仅选择这些默认值：任何一种类型的仓库 Bean 都可以为任一类型提供服务，这允许 `type=SYNC` 应用程序从非阻塞仓库提供一个原语。
为同一原语同时配置同步和异步仓库 Bean 会导致应用程序在启动时失败。
仓库仅读取其自身风格的列表 Bean。
另一种类型的列表 Bean（例如在 `type=ASYNC` 下的 `List<McpSyncTool>`）在内存仓库提供该原语时会导致应用程序启动失败。
在应用程序定义的另一种风格的仓库旁边（例如在 `type=ASYNC` 下的带注解方法与 `McpSyncToolRepository` Bean 并存），服务器启动并记录警告，因为此类仓库可能是故意提供其自己的目录。

::: info
两种类型的传输方式相同。
在 `type=ASYNC` 下，WebFlux 传输端到端都是非阻塞的；WebMVC 传输在容器线程上订阅并等待结果，就像对待同步处理程序一样，因此那里的 `McpRequestContext.isBlocking()` 为 `true`。
:::

### 运行时变更与订阅 {#_runtime_changes_and_subscriptions}

每个原语均由 SDK 仓库 Bean 提供服务：`McpSyncToolRepository`、`McpSyncResourceRepository` 和 `McpSyncPromptRepository`。
仓库列出定义并连同其处理程序一起查找定义：`McpSyncTool`、`McpSyncPrompt` 和 `McpSyncResource` 是 SDK 的定义和处理程序配对，服务器验证请求并自行分派给处理程序。
除非您自己定义了该类型的 Bean，否则自动配置会为每个原语注册一个内存中仓库（`InMemorySyncToolRepository`、`InMemorySyncResourceRepository`、`InMemorySyncPromptRepository`）以及支持 `subscriptions/listen` 的 `McpChangeFeed`。
注入内存中仓库可在运行时添加或移除原语；匹配的列表变更通知将广播给侦听的客户端。
调用 `InMemorySyncResourceRepository.resourceUpdated(uri)` 可向订阅者通知资源变更。
在 `type=ASYNC` 下，内存中仓库为 `InMemoryAsyncToolRepository`、`InMemoryAsyncResourceRepository` 和 `InMemoryAsyncPromptRepository`，具有相同的 `add`、`remove` 和 `resourceUpdated(uri)` 方法。

#### 原语列表 Bean {#_the_primitive_list_beans}

带注解的方法和 `ToolCallback` Bean 不会直接送达服务器。
自动配置将它们发布为 SDK 原语类型的列表 Bean，内存中仓库由这些列表构建而成。
列表是扫描端与仓库端之间的契约：您自己定义的仓库可以基于相同的列表构建，就像[按调用方过滤](#_filtering_per_caller)中的包装器所做的那样，并且您自己定义的列表 Bean 会合并到内存中仓库中。

| Bean 类型 | 生成自 | 消费方 |
| --- | --- | --- |
| `List<McpSyncTool>` | `@McpTool` 方法（Bean `modernTools`），`ToolCallback` 和 `ToolCallbackProvider` Bean（Bean `modernSyncTools`） | `InMemorySyncToolRepository` |
| `List<SyncResourceRegistration>` | 具有纯 URI 的 `@McpResource` 方法（Bean `modernResources`） | `InMemorySyncResourceRepository` |
| `List<SyncResourceTemplateRegistration>` | 具有 URI 模板的 `@McpResource` 方法（Bean `modernResourceTemplates`） | `InMemorySyncResourceRepository` |
| `List<McpSyncPrompt>` | `@McpPrompt` 方法（Bean `modernPrompts`） | `InMemorySyncPromptRepository` |

`SyncResourceRegistration` 和 `SyncResourceTemplateRegistration` 将资源或模板定义与其 `McpSyncResource` 配对，后者本身不携带定义。
在 `type=ASYNC` 下，与异步对应项的契约相同：`List<McpAsyncTool>`（Bean `modernAsyncTools` 和 `modernAsyncToolCallbacks`）、`List<AsyncResourceRegistration>`（`modernAsyncResources`）、`List<AsyncResourceTemplateRegistration>`（`modernAsyncResourceTemplates`）和 `List<McpAsyncPrompt>`（`modernAsyncPrompts`），由 `InMemoryAsync*Repository` Bean 消费。
每种列表类型可以有多个 Bean，因此请将其作为 `ObjectProvider<List<McpSyncTool>>` 注入并扁平化，如下面的示例所示。

```java
@Autowired InMemorySyncToolRepository tools;

void addLater() {
    tools.add(McpSyncTool.of(
        Tool.builder("late", Map.of("type", "object")).description("Added at runtime").build(),
        (ctx, request) -> McpSyncResponse.result(
            CallToolResult.builder().addContent(TextContent.builder("late").build()).build())));
}
```

#### 补全 {#_completions}

补全没有自己的列表 Bean 和仓库。
补全处理程序随它所补全的提示词或资源模板一起传递，提示词和资源仓库据此提供 `completion/complete` 服务。
每个 `@McpComplete` 方法都附加到它所命名的 `@McpPrompt` 方法或 `@McpResource` 模板，如果不存在，则应用程序启动失败；静态资源没有变量，因此命名其 URI 也会失败。
被跳过的提示词或模板方法的补全（例如在 `type=SYNC` 下具有异步返回值类型的方法）也会被跳过并输出警告。
一个方法可以补全其提示词或模板的每个实参，并从 `CompleteRequest.argument().name()` 中读取实参。

在代码中定义的提示词或模板通过 `McpSyncPrompt` 或 `SyncResourceTemplateRegistration`（及其异步对应项）上的 `withCompletionHandler` 接收其处理程序：

```java
@Bean
List<SyncResourceTemplateRegistration> cityResources() {
    return List.of(SyncResourceTemplateRegistration
        .of(ResourceTemplate.builder("weather://{city}", "weather").build(), this::readWeather)
        .withCompletionHandler((ctx, request) -> CompleteResult.of(
            new CompleteResult.Completion(cities.startingWith(request.argument().value())))));
}
```

对于未知的提示词或模板，以及提示词或模板未宣告的实参，服务器响应 `-32602`；对于没有处理程序的提示词或模板，则不返回任何值。
`spring.ai.mcp.server.capabilities.completion=false` 会以 `completionSupported(false)` 构建内存中的提示词和资源仓库，届时服务器既不宣告 `completions`，也不响应 `completion/complete`。

::: info
对于像 Spring AI 2.1.0-RC2 那样注册补全的应用程序，请参阅[升级说明](../../upgrading/spring-ai-2-1.md#upgrading-modern-mcp-completions)。
:::

#### 按调用方过滤 {#_filtering_per_caller}

若要向每个调用方展示不同的子集而不放弃带注解的目录，请定义您自己的仓库 Bean，该 Bean 从自动配置所使用的相同列表 Bean 构建内存中仓库并对其进行包装。
由于存在 `McpSyncToolRepository` Bean，自动配置的内存中仓库会退让。
过滤 `list` 并在 `find` 中返回 `null` 的包装器可以完全隐藏某个原语：它不会被列出，对其进行的 call、read 或 get 将响应 `Unknown tool`、`Unknown resource` 或 `Unknown prompt` (`-32602`)，就像原语不存在一样。
包装器通过 `McpRequestContext` 接收的传输上下文为空，除非有 `McpTransportContextExtractor<ServerRequest>` Bean 填充它（请参阅[自定义服务器与传输](#_customizing_the_server_and_the_transport)）。
下面的示例通过 `McpTransportContexts.header(ctx, name)` 读取 `X-Role`，因此需要一个复制该请求头的提取器：

```java
@Bean
McpTransportContextExtractor<ServerRequest> roleHeaderExtractor() {
    return request -> McpTransportContexts.fromHeaders(List.of("X-Role"), request.headers().asHttpHeaders()::get);
}
```

请求头的可信度完全取决于设置它的组件：客户端可以发送它喜欢的任何 `X-Role`，因此像这样的过滤器应放在网关或安全过滤器后面，在验证调用方身份后覆盖该请求头。

```java
@Bean
McpSyncToolRepository toolRepository(ObjectProvider<List<McpSyncTool>> tools, McpChangeFeed changes) {
    McpSyncToolRepository inMemory = InMemorySyncToolRepository.builder()
        .tools(tools.stream().flatMap(List::stream).toList())
        .changeBroadcaster(changes)
        .build();
    return new McpSyncToolRepository() {

        @Override
        public ToolsPage list(McpRequestContext ctx, String cursor) {
            ToolsPage page = inMemory.list(ctx, cursor);
            List<Tool> allowed = page.tools().stream().filter(tool -> allowed(ctx, tool)).toList();
            return new ToolsPage(allowed, page.nextCursor(), page.ttlMs(), CacheScope.PRIVATE);
        }

        @Override
        public McpSyncTool find(McpRequestContext ctx, String name) {
            McpSyncTool tool = inMemory.find(ctx, name);
            return tool != null && allowed(ctx, tool.definition()) ? tool : null;
        }

        private boolean allowed(McpRequestContext ctx, Tool tool) {
            return "admin".equals(McpTransportContexts.header(ctx, "x-role")) || !tool.name().startsWith("admin_");
        }
    };
}
```

`ObjectProvider` 收集每个 `List<McpSyncTool>` Bean，因此包装器同样为带注解的工具和 `ToolCallback` 提供服务。
依赖于调用方的列表必须以 `cacheScope: private` 返回，如上所述，这样共享缓存就绝不会将一个调用方的视图提供给另一个调用方。
在仓库进行分页之后才过滤页面的包装器可能会返回过短的页面；请在分页之前过滤，或者保持 `spring.ai.mcp.server.modern.page-size` 未设置，以便在单页中提供所有内容。
`subscriptions/listen` 上的资源订阅由 SDK 匹配而无需咨询仓库，因此隐藏资源的更新通知仍会到达订阅了其 URI 的客户端。
若要按调用方缩小其范围，请在 `McpServerCustomizer<McpServer.Builder>` 中使用 `restrictSubscriptions(…)` 设置 `SubscriptionRestriction`。

::: warning
`supportsCompletion()` 以及资源仓库上的 `findTemplate` 是 SDK 接口的默认方法，因此提示词或资源包装器必须委托它们，否则会静默关闭补全。
相应地，包装器在 `find` 中隐藏的提示词，或在 `findTemplate` 中隐藏的模板，也会对补全隐藏。
:::

#### 自定义仓库 {#_custom_repositories}

若要使用您自己的存储（数据库、远程目录、工具网关）支持原语，请实现 SDK 仓库接口并将其定义为 Bean。
接口有两个方法：`list` 和 `find`；资源仓库增加了 `listTemplates` 和 `supportsSubscribe`，且 `find(ctx, uri)` 同样为列出的资源和模板匹配项提供服务。
提示词和资源仓库仅在 `supportsCompletion()` 返回 `true` 时提供 `completion/complete` 服务。
提示词的补全处理程序来自 `find` 返回的 `McpSyncPrompt`，而资源模板的补全处理程序来自 `findTemplate(ctx, uriTemplate)` 返回的 `McpSyncResourceTemplate`。
`supportsCompletion()` 和 `findTemplate` 是保持补全关闭的默认方法，因此补全其提示词的提示词仓库会重写 `supportsCompletion()`，而补全其模板的资源仓库会同时重写这两者。
该原语的内存中仓库会退让，并且不再为其收集原语列表，因此您的仓库成为单一真实来源。
其他原语的仓库不受影响。
保留为 `null` 的页面的列表 `ttlMs` 和 `cacheScope` 来自 `spring.ai.mcp.server.modern.list-ttl` 和 `list-cache-scope`。

```java
@Component
public class CatalogToolRepository implements McpSyncToolRepository {

    private final ToolCatalog catalog;

    public CatalogToolRepository(ToolCatalog catalog) {
        this.catalog = catalog;
    }

    @Override
    public ToolsPage list(McpRequestContext ctx, String cursor) {
        ToolCatalog.Page page = catalog.page(tenant(ctx), cursor, 100);
        return new ToolsPage(page.tools(), page.nextCursor(), null, CacheScope.PRIVATE);
    }

    @Override
    public McpSyncTool find(McpRequestContext ctx, String name) {
        ToolCatalog.Entry entry = catalog.find(tenant(ctx), name);   // 定义 + 处理程序，在调用时提供
        return entry != null ? McpSyncTool.of(entry.tool(), entry::call) : null;
    }

    private String tenant(McpRequestContext ctx) {
        return McpTransportContexts.header(ctx, "x-tenant");
    }
}
```

`McpSyncTool` 或 `McpSyncPrompt` 也可以通过 `of(definition, requiredCapabilities, handler)` 声明其不能缺少工作的客户端能力，这是 `requiredCapabilities` 属性的代码对应项；服务器会在处理程序运行之前对未宣告这些能力的客户端响应 `-32021`。
`McpSyncResource` 通过 `of(requiredCapabilities, handler)` 接收它们，而 `SyncResourceRegistration.of(resource, requiredCapabilities, handler)` 和 `SyncResourceTemplateRegistration.of(…)` 为注册的资源执行相同的操作。
实现异步 SDK 接口之一（`McpAsyncToolRepository`、`McpAsyncResourceRepository`、`McpAsyncPromptRepository`）的仓库以相同的方式提供服务，适用于任一 `type`；其 `list` 和 `find` 返回 `Mono`，空的 `find` 意味着“未找到”。

### 自定义服务器与传输 {#_customizing_the_server_and_the_transport}

- 在构建服务器之前，可以通过 `McpServerCustomizer<McpServer.Builder>` 自定义 `McpServer.Builder`。
  使用它来添加扩展功能或替换请求状态编解码器。
- 可以使用 `McpServerCustomizer<WebMvcModernServerTransport.Builder>` 和 `McpServerCustomizer<WebFluxMcpTransport.Builder>` 自定义传输构建器。
- 应用所有匹配的自定义程序 Bean，按 `@Order` 或 `Ordered` 排序。
- `RequestStateCodec` Bean 替换从属性配置的 HMAC 编解码器。
- HTTP 传输默认使用 SDK 的 `DefaultServerTransportSecurityValidator` 验证每个请求的标头，该验证器不允许任何来源 (origin)，因此它会对每个携带 `Origin` 标头的请求（例如来自浏览器页面的请求）响应 `403`。
  `ServerHttpHeaderValidator` Bean 可以替换它，例如使用配置了允许的来源和主机的 `DefaultServerTransportSecurityValidator` 构建，或使用 `ServerHttpHeaderValidator.NOOP` 关闭检查。
- 处理程序、仓库和 `ToolCallback` 看到的 `McpTransportContext` 默认是空的：除非应用程序显式放入，否则任何请求头、Cookie 或凭据都不会到达它们。
  `McpTransportContextExtractor<ServerRequest>` Bean 从传入请求中派生上下文；`McpTransportContexts.fromHeaders(names, request.headers().asHttpHeaders()::get)` 将指定标头复制到 `McpTransportContexts.HEADERS` 下，`McpTransportContexts.header(ctx, name)` 在该位置读取它们。
  在 WebMVC 上，提取器也是一次性解析调用方（例如从 `ServerRequest.principal()`）并存储主体 (principal) 而非原始标头的地方。
  在 WebFlux 上，提取器在事件循环上运行，并且 `ServerRequest.principal()` 返回 `Mono`，因此如果不阻塞就无法在其中解析主体。
  若要将密封的 `requestState` 也绑定到该主体，请定义使用 `HmacRequestStateCodec.builder().principalExtractor(…)` 构建的 `RequestStateCodec` Bean；自动配置的编解码器仅将状态绑定到方法和原语。
- 传输是普通的 `WebMvcModernServerTransport` 和 `WebFluxMcpTransport` Bean，当需要更多控制时，可以从 `McpRequestManager` 手动构建。

## 迁移说明 {#_migration_notes}

与基于会话的服务器相比：

- `ctx.elicit(…)`, `ctx.sample(…)`, `ctx.roots()` 和 `ctx.ping()` 没有直接等价物。
  引导、采样和根路径为多往返请求；`ping` 已被移除。
- 日志记录已被弃用且按请求生效：客户端通过请求 `_meta` 的 `io.modelcontextprotocol/logLevel` 键选择加入，`McpModernRequestContext.requestMeta()` 公开了该键。
  声明了通知器的方法随后可以使用 `notifier.notify(McpSchema.METHOD_NOTIFICATION_MESSAGE, new McpSchema.LoggingMessageParams(…))` 在该请求的流上发送日志消息。
- 进度需要流式响应，方法通过声明 `McpSyncNotifier`（在 `type=ASYNC` 下为 `McpAsyncNotifier`）来选择加入；`McpModernRequestContext` 仅携带请求数据。
- 支持 `type=ASYNC`：响应式方法返回 `Mono`，阻塞方法移出事件循环；请参阅[异步 API 类型](#_the_asynchronous_api_type)。
- 客户端发送的 `Mcp-Method`、`MCP-Protocol-Version` 以及对于 `tools/call`、`prompts/get` 和 `resources/read` 的 `Mcp-Name` 请求头必须与请求体保持一致。
  不一致的请求将被拒绝并返回 JSON-RPC 错误 `-32020`。
- `server/discover` 取代了 `initialize`；其缓存提示以及列表缓存提示由上述属性控制。