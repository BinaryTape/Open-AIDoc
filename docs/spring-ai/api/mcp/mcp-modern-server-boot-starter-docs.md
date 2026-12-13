# MCP 2026-07-28（“Modern”）服务器

## MCP 2026-07-28（“Modern”）服务器 {#mcp-modern-server-boot-starter}

MCP 服务器 Boot starter 可以通过实现 [2026-07-28 MCP 规范修订版](https://modelcontextprotocol.io/specification/2026-07-28) 的服务器来公开您的工具（tools）、资源（resources）、提示词（prompts）和补全（completions）。
该修订版是对该协议的一次重新设计：

- 它是**无状态的**。
  没有 initialize 握手，也没有会话（session）。
  每个请求都在其 `_meta` 块中携带协议版本和客户端功能（capabilities），客户端通过 `server/discover` 了解服务器提供的内容。
- 它**仅支持 POST**。
  请求会以 JSON 文档进行响应；当处理程序在返回结果之前推送进度通知时，则以短期的 `text/event-stream` 进行响应。
- 服务器发起的输入（启发 elicitation、采样 sampling、根 roots）是一个**多轮往返请求**（MRTR）。
  处理程序响应一个 `InputRequiredResult`，客户端使用收集到的 `inputResponses` 和服务器密封的 `requestState` 重试同一调用。
- 列表变更（list-changed）和资源更新（resource-updated）通知通过专用的 `subscriptions/listen` 流进行传递。
  - Ping 以及调用中的启发（elicitation）或采样（sampling）已不复存在。
- 日志记录已被弃用，并且是基于单次请求的：服务器仅可在客户端明确请求的请求流上发送日志消息，请参阅[迁移说明](#_migration_notes)。

Modern 服务器通过 `spring.ai.mcp.server.protocol=MODERN` 进行选用，并适用于 WebMVC、WebFlux 和 STDIO。
您在其他协议中使用的相同注解 bean 和 `ToolCallback` 均可原样提供服务。

::: info
Modern 服务器需要 MCP Java SDK `2.2.0` 系列或更高版本。
支持两种 API 类型：`spring.ai.mcp.server.type=SYNC`（默认值）用于阻塞式处理程序方法，`type=ASYNC` 用于响应式处理程序方法，请参阅[异步 API 类型](#_the_asynchronous_api_type)。
:::

### WebMVC 服务器 {#_webmvc_server}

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

### WebFlux 服务器 {#_webflux_server}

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

### STDIO 服务器 {#_stdio_server}

```yaml
spring:
  ai:
    mcp:
      server:
        protocol: MODERN
        stdio: true
```

## 配置属性 {#_configuration_properties}

通用属性（`spring.ai.mcp.server.name`、`version`、`instructions`、`type`、`capabilities.**`、`tool-callback-converter`、`tool-response-mime-type`）以及 MCP 注解扫描器属性的适用方式与其他协议相同。
`spring.ai.mcp.server.type` 选择编程模型：`SYNC`（默认值）注册 `McpSync**` 原语和内存中仓库，`ASYNC` 注册对应的 `McpAsync*` 原语。

`spring.ai.mcp.server.tool-callback-converter=false` 可阻止将 `ToolCallback` bean 公开为 MCP 工具。
它不会影响由注解扫描器属性 `spring.ai.mcp.server.annotation-scanner.enabled` 控制的 `@McpTool`、`@McpResource`、`@McpPrompt` 或 `@McpComplete` 方法。
`spring.ai.mcp.server.expose-mcp-client-tools=true` 会重新公开应用程序的 MCP 客户端的工具；对于 modern 客户端连接，请先参阅[关于重新公开工具的警告](./mcp-client-boot-starter-docs.md#mcp-modern-re-exposed-tools)。
以下属性特定于 modern 服务器。
`mcp-endpoint`、`keep-alive-interval` 和 `max-request-size` 仅适用于 WebMVC 和 WebFlux 传输层，不适用于 STDIO。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `spring.ai.mcp.server.modern.mcp-endpoint` | 服务器侦听的 HTTP 端点（仅限 POST）。 | `/mcp` |
| `spring.ai.mcp.server.modern.supported-versions` | 在 `_meta` 中接受并通过 `server/discover` 宣告的协议版本。 | `2026-07-28` |
| `spring.ai.mcp.server.modern.discover-ttl` | 客户端可以缓存 `server/discover` 结果的时间。设置为零将禁用缓存。 | `0` |
| `spring.ai.mcp.server.modern.discover-cache-scope` | 谁可以重用缓存的 `server/discover` 结果：`PRIVATE` 或 `PUBLIC`。 | `PRIVATE` |
| `spring.ai.mcp.server.modern.list-ttl` | 客户端可以缓存 `tools/list`、`prompts/list`、`resources/list` 和 `resources/templates/list` 结果的时间。 | `0` |
| `spring.ai.mcp.server.modern.list-cache-scope` | 谁可以重用缓存的列表结果。 | `PRIVATE` |
| `spring.ai.mcp.server.modern.page-size` | 内存中仓库提供的每个列表页的最大条目数。未设置则在单页中返回所有内容。 | 未设置 |
| `spring.ai.mcp.server.modern.keep-alive-interval` | 流式响应上 keep-alive 注释之间的间隔。设置为零将禁用 keep-alive。 | `30s` |
| `spring.ai.mcp.server.modern.max-request-size` | 接受的最大请求正文大小。 | `16MB` |
| `spring.ai.mcp.server.modern.request-state-secret` | 用于密封多轮往返 `requestState` 的密钥，至少 32 字节。在负载均衡器背后的每个实例上设置相同的值。如果未设置，将使用每个实例独立的随机密钥，并且重试必须到达同一实例。 | - |
| `spring.ai.mcp.server.modern.request-state-ttl` | 密封的 `requestState` 保持有效的时间。 | `10m`（SDK 默认值） |
| `spring.ai.mcp.server.modern.subscriptions` | 是否提供 `subscriptions/listen` 服务。 | `true` |
| `spring.ai.mcp.server.modern.resource-subscribe` | 服务器是否宣告按资源订阅（`resources.subscribe`）。 | `false` |

## 编程模型 {#_programming_model}

### 工具、资源、Prompt 与补全 {#_tools_resources_prompts_and_completions}

包含 `@McpTool`、`@McpResource`、`@McpPrompt` 和 `@McpComplete` 方法的 Bean，以及 `ToolCallback` 和 `ToolCallbackProvider` bean，其公开方式与在无状态服务器上完全相同。
方法保留其返回值类型。
使用旧版 `McpSchema` 类声明类型的结果会在输出时转换为 modern 模式，因此一套 bean 可以同时为两代服务器提供服务。

这种转换是兼容性底线，而非上限。
每个原语也都直接接受 modern 类型，并且这些类型会原样透传：

| 原语 | Modern 形参 | Modern 返回值类型 |
| --- | --- | --- |
| `@McpTool` | `McpModernRequestContext`、`McpRequestContext`、`McpSyncNotifier`、`CallToolRequest` | `CallToolOutcome`（`CallToolResult` 或 `InputRequiredResult`） |
| `@McpResource` | `McpModernRequestContext`、`McpRequestContext`、`McpSyncNotifier`、`ReadResourceRequest` | `ReadResourceOutcome`（带有 `ttlMs` 和 `cacheScope` 的 `ReadResourceResult`，或 `InputRequiredResult`） |
| `@McpPrompt` | `McpModernRequestContext`、`McpRequestContext`、`McpSyncNotifier`、`GetPromptRequest` | `GetPromptOutcome`（`GetPromptResult` 或 `InputRequiredResult`） |
| `@McpComplete` | `McpModernRequestContext`、`McpRequestContext`、`CompleteRequest` | `CompleteResult` |

在 `type=ASYNC` 上，通知器为 `McpAsyncNotifier`，并且每个返回值类型都可以包装在 `Mono` 中；请参阅[异步 API 类型](#_the_asynchronous_api_type)。

只要某项功能没有旧版等效项，就请使用 modern 类型：任何原语上的多轮往返请求，以及资源读取时的单次响应缓存提示。

对于缓存提示是静态的资源，可以直接在注解上设置它们。
`ttlMs`（默认为 `0`，不可缓存）和 `cacheScope`（默认为 `PRIVATE`）将应用于回调转换的每个旧版返回值。
返回 modern `ReadResourceResult` 的方法会保留其自身构建的提示。
在旧版服务器上，这些属性将被忽略，并在启动时发出警告。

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

基于会话的服务器的双向形参（`McpSyncServerExchange`、`McpSyncRequestContext`）不可用，因为不存在可用于回呼的会话。
声明了这些形参的方法将被跳过并记录警告。

### 请求上下文 {#_request_context}

工具、资源、prompt 或补全方法可以声明一个 `McpModernRequestContext` 形参。
它可以访问协议版本、客户端功能与信息、请求的 `_meta`、进度令牌、传输层上下文以及多轮往返字段。
其中的任何内容都不会阻塞，因此相同类型可以同时服务于同步和异步方法；`McpModernSyncRequestContext` 是它的别名，同步方法也可以声明该别名。
声明上下文不会改变响应的形式：该方法仍会返回普通的 JSON 结果。

### 进度与流式响应 {#_progress_and_streaming_responses}

在 modern 协议上，处理程序自行选择其响应的形式：单一结果，或是以结果结尾的通知流；服务器绝不会将一种形式转换为另一种形式。
带有注解的方法通过其签名进行相同的选择：声明了 SDK `McpSyncNotifier` 形参的工具、资源或 prompt 方法将作为流式响应（`text/event-stream`）提供服务，它推送的通知会在结果之前到达客户端。
未声明该形参的方法则返回普通结果，无论它声明了其他什么内容。
补全方法始终是普通结果，不能声明通知器。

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
响应形式由方法签名决定，而非由请求决定：声明了通知器的方法在每次调用时都会通过 `text/event-stream` 进行响应，就像返回 `McpSyncResponse.streaming` 的 SDK 处理程序一样。
仅当请求在 `_meta` 中携带了 `progressToken` 时，才会传递进度通知；`McpModernRequestContext.progressToken()` 可以指明是否携带了该令牌，如果没有，流将仅携带结果。
仅在方法需要报告进度的地方声明通知器。
:::

### 多轮往返请求 {#_multi_round_trip_requests}

要向客户端请求输入，请从工具、资源或 prompt 方法中返回 `InputRequiredResult`。
客户端会携带答案重试该调用，上下文通过 `inputResponses()` 和 `inputResponse(key, type)` 公开这些答案；在客户端回答之前的首次调用中，后者返回 `null`。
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

对启发的回答是一个 `ElicitResult`，因此方法在采取操作之前应检查其 action：用户也可能会拒绝或取消。

仅需要原始字段的方法可以声明 modern 请求类型（`CallToolRequest`、`ReadResourceRequest` 或 `GetPromptRequest`）以代替上下文。

### 所需的客户端功能 {#_required_client_capabilities}

Modern 客户端会在每个请求中声明其功能，服务器只能请求该请求声明了功能的输入。
在 `@McpTool`、`@McpResource` 或 `@McpPrompt` 上的 `requiredCapabilities` 中声明方法正常工作所必需的功能：

```java
@McpTool(name = "summarize", description = "Asks the client's model for a summary",
        requiredCapabilities = McpClientCapability.SAMPLING)
public CallToolOutcome summarize(McpModernRequestContext ctx) {
    ...
}
```

服务器会在方法运行前检查该属性，并对缺少任何所需功能的请求响应 JSON-RPC 错误 `-32021 Missing required client capability`，并列出缺失的功能。
此时方法不会运行，声明了 `McpSyncNotifier` 的方法也不会打开流。

方法非必需的输入无需添加条目；仅在 `ctx.clientCapabilities()` 声明了相应功能（例如 `supportsSampling()`）时才请求它，否则采用回退逻辑。

返回请求了未声明功能的 `InputRequiredResult` 的方法仍会收到 `-32021` 响应，但这只会在其运行之后发生。
当某个方法首次发生这种情况时，会记录一条警告建议使用该属性。
声明了 `requiredCapabilities` 但返回的类型无法承载 `InputRequiredResult` 的方法，会在启动时记录警告。
该属性涵盖 roots、sampling 以及表单和 URL elicitation；依赖于 `experimental` 或扩展功能的方法应使用 SDK 的 `ClientCapabilities` 进行编程式注册。
旧版服务器会忽略该属性并输出警告，处理方式与资源缓存提示相同。

### 异步 API 类型 {#_the_asynchronous_api_type}

`spring.ai.mcp.server.type=ASYNC` 将被注解的方法、仓库和 `ToolCallback` 适配器切换为其对应的响应式版本。
方法可以返回 `Mono`、`CompletableFuture` 或 `CompletionStage`，或者同步模型接受的任何返回值类型（无论是 modern 还是旧版）的 `Publisher`。

MCP 请求只有一个结果，这为流设定了规则。
声明返回 `Flux` 的方法将在启动时被拒绝；请改为返回结果的 `Mono`，例如 `Mono<List<String>>` 或 `Mono<CompleteResult>`。
声明返回 `Publisher` 或 `Object` 的方法会根据其返回的值进行解析，因此它们底层的 `Mono` 是单一值，而发出超过一个元素的发布者将导致调用失败，而不是丢失元素。
工具会将该失败报告为错误结果，而资源、prompt 或补全则响应 `-32603`。

方法通过声明 SDK 的 `McpAsyncNotifier` 来推送进度，其方法返回 `Mono<Void>`；与 `McpSyncNotifier` 一样，仅凭该形参就可以使响应变为流。
请求上下文是同一个 `McpModernRequestContext`。

```java
@McpTool(name = "index", description = "Indexes the given paths")
public Mono<String> index(McpAsyncNotifier notifier, @McpToolParam(description = "paths") List<String> paths) {
    return Flux.range(0, paths.size())
        .concatMap(i -> notifier.progress(i + 1, (double) paths.size(), paths.get(i)).then(index(paths.get(i))))
        .then(Mono.just("Indexed " + paths.size() + " paths"));
}
```

在异步服务器上也接受普通的阻塞式返回值类型。
该方法随后会通过 `McpModernAsyncUtils.fromBlocking` 运行：当请求以阻塞方式服务时（WebMVC 传输层）在调用线程上运行，否则在 Reactor 的 `boundedElastic` 调度器上运行，因此 WebFlux 事件循环永远不会被阻塞。
`ToolCallback` bean 也以相同的方式包装。
另一方面，同步服务器会跳过具有异步返回值类型（`Mono`、`Flux` 或其他 `Publisher`，或 `CompletionStage`）的方法并记录警告。
声明了另一种编程模型的通知器的方法同样会被跳过并记录警告，并且在直接构建其回调时会被拒绝。

异步服务器从异步仓库提供相同的原语：`McpAsyncToolRepository`、`McpAsyncResourceRepository` 和 `McpAsyncPromptRepository`，默认由 `InMemoryAsyncToolRepository`、`InMemoryAsyncResourceRepository` 和 `InMemoryAsyncPromptRepository` 提供支持，并由下文所述的 `McpAsyncTool`、`AsyncResourceRegistration`、`AsyncResourceTemplateRegistration` 和 `McpAsyncPrompt` 列表 bean 填充。
type 属性仅用于选取这些默认值：任一风格的仓库 bean 都可以在任一 type 上提供服务，这允许 `type=SYNC` 应用程序从非阻塞仓库提供单个原语。
针对同一原语同时存在同步和异步仓库 bean 会导致应用程序在启动时失败。
仓库仅读取其自身风格的列表 bean。
当内存中仓库为该原语提供服务时，其他类型的列表 bean（例如在 `type=ASYNC` 上的 `List<McpSyncTool>`）会导致应用程序在启动时失败。
如果与应用程序定义的其他风格的仓库共存（例如在 `type=ASYNC` 上被注解的方法与 `McpSyncToolRepository` bean 共存），服务器会启动并记录警告，因为此类仓库可能是故意提供其自己的目录。

::: info
两种类型的传输层相同。
WebFlux 传输层在 `type=ASYNC` 上是端到端非阻塞的；WebMVC 传输层在容器线程上订阅并等待结果，就像它对同步处理程序所做的那样，因此那里的 `McpRequestContext.isBlocking()` 为 `true`。
:::

### 运行时变更与订阅 {#_runtime_changes_and_subscriptions}

每个原语均由 SDK 仓库 bean 提供服务：`McpSyncToolRepository`、`McpSyncResourceRepository` 和 `McpSyncPromptRepository`。
仓库列出定义并连同其处理程序一起查找定义：`McpSyncTool`、`McpSyncPrompt` 和 `McpSyncResource` 是 SDK 的定义和处理程序对，服务器会验证请求并自行分派给处理程序。
除非您自己定义了该类型的 bean，否则自动配置会为每个原语注册一个内存中仓库（`InMemorySyncToolRepository`、`InMemorySyncResourceRepository`、`InMemorySyncPromptRepository`）以及支持 `subscriptions/listen` 的 `McpChangeFeed`。
注入内存中仓库可以在运行时添加或移除原语；匹配的列表变更通知将广播给正在侦听的客户端。
调用 `InMemorySyncResourceRepository.resourceUpdated(uri)` 可以将资源变更通知给订阅者。
在 `type=ASYNC` 上，内存中仓库是 `InMemoryAsyncToolRepository`、`InMemoryAsyncResourceRepository` 和 `InMemoryAsyncPromptRepository`，具有相同的 `add`、`remove` 和 `resourceUpdated(uri)` 方法。

#### 原语列表 Bean {#_the_primitive_list_beans}

带有注解的方法和 `ToolCallback` bean 不会直接到达服务器。
自动配置将它们发布为 SDK 原语类型的列表 bean，并从这些列表构建内存中仓库。
这些列表是扫描端和仓库端之间的契约：您自己定义的仓库可以基于相同的列表构建（如[按调用方过滤](#_filtering_per_caller)中的包装器所示），并且您自己定义的列表 bean 会合并到内存中仓库中。

| Bean 类型 | 生成自 | 消费方 |
| --- | --- | --- |
| `List<McpSyncTool>` | `@McpTool` 方法（bean `modernTools`）、`ToolCallback` 和 `ToolCallbackProvider` bean（bean `modernSyncTools`） | `InMemorySyncToolRepository` |
| `List<SyncResourceRegistration>` | 带有普通 URI 的 `@McpResource` 方法（bean `modernResources`） | `InMemorySyncResourceRepository` |
| `List<SyncResourceTemplateRegistration>` | 带有 URI 模板的 `@McpResource` 方法（bean `modernResourceTemplates`） | `InMemorySyncResourceRepository` |
| `List<McpSyncPrompt>` | `@McpPrompt` 方法（bean `modernPrompts`） | `InMemorySyncPromptRepository` |

`SyncResourceRegistration` 和 `SyncResourceTemplateRegistration` 将资源或模板定义与其自身不携带定义的 `McpSyncResource` 进行配对。
在 `type=ASYNC` 上，异步版本的契约是相同的：`List<McpAsyncTool>`（bean `modernAsyncTools` 和 `modernAsyncToolCallbacks`）、`List<AsyncResourceRegistration>`（`modernAsyncResources`）、`List<AsyncResourceTemplateRegistration>`（`modernAsyncResourceTemplates`）以及 `List<McpAsyncPrompt>`（`modernAsyncPrompts`），由 `InMemoryAsync*Repository` bean 消费。
每种列表类型可以有多个 bean，因此可以将它们作为 `ObjectProvider<List<McpSyncTool>>` 注入并展平，如下面的示例所示。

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

补全没有自己的列表 bean 和仓库。
补全处理程序随其补全的 prompt 或资源模板一起传递，prompt 和资源仓库据此提供 `completion/complete` 服务。
每个 `@McpComplete` 方法都附加到其命名的 `@McpPrompt` 方法或 `@McpResource` 模板上，如果不存在对应的方法或模板，应用程序将无法启动；静态资源没有变量，因此命名其 URI 也会失败。
如果某个补全的 prompt 或模板方法被跳过（例如在 `type=SYNC` 上具有异步返回值类型的方法），则该补全也会被跳过并输出警告。
一个方法负责补全其 prompt 或模板的所有实参，并从 `CompleteRequest.argument().name()` 中读取该实参。

在代码中定义的 prompt 或模板通过 `McpSyncPrompt` 或 `SyncResourceTemplateRegistration`（及其异步版本）上的 `withCompletionHandler` 接收其处理程序：

```java
@Bean
List<SyncResourceTemplateRegistration> cityResources() {
    return List.of(SyncResourceTemplateRegistration
        .of(ResourceTemplate.builder("weather://{city}", "weather").build(), this::readWeather)
        .withCompletionHandler((ctx, request) -> CompleteResult.of(
            new CompleteResult.Completion(cities.startingWith(request.argument().value())))));
}
```

对于未知的 prompt 或模板，以及 prompt 或模板未声明的实参，服务器响应 `-32602`；对于没有处理程序的 prompt 或模板，则不返回任何值。
`spring.ai.mcp.server.capabilities.completion=false` 会在使用 `completionSupported(false)` 的情况下构建内存中 prompt 和资源仓库，此时服务器既不会宣告 `completions`，也不会对 `completion/complete` 作出响应。

::: info
对于像在 Spring AI 2.1.0-RC2 中那样注册补全的应用程序，请参阅[升级说明](../../upgrade-notes.md#upgrading-modern-mcp-completions)。
:::

#### 按调用方过滤 {#_filtering_per_caller}

要在不放弃带注解目录的情况下向每个调用方展示不同的子集，请定义您自己的仓库 bean，该 bean 从自动配置所使用的相同列表 bean 构建内存中仓库并对其进行包装。
由于存在 `McpSyncToolRepository` bean，自动配置的内存中仓库将退让。
过滤 `list` 并在 `find` 中返回 `null` 的包装器可以完全隐藏某个原语：它不会被列出，对其的 call、read 或 get 将响应 `Unknown tool`、`Unknown resource` 或 `Unknown prompt`（`-32602`），如同该原语不存在一样。
除非有 `McpTransportContextExtractor<ServerRequest>` bean 对其进行填充，否则包装器通过 `McpRequestContext` 接收的传输层上下文为空（请参阅[自定义服务器与传输层](#_customizing_the_server_and_the_transport)）。
以下示例通过 `McpTransportContexts.header(ctx, name)` 读取 `X-Role`，因此它需要一个复制该标头的提取器：

```java
@Bean
McpTransportContextExtractor<ServerRequest> roleHeaderExtractor() {
    return request -> McpTransportContexts.fromHeaders(List.of("X-Role"), request.headers().asHttpHeaders()::get);
}
```

标头的可信度取决于设置它的实体：客户端可以发送它喜欢的任意 `X-Role`，因此像这样的过滤器应置于网关或在对调用方进行身份验证后覆写该标头的安全过滤器之后。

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

`ObjectProvider` 收集每个 `List<McpSyncTool>` bean，因此包装器对带注解的工具和 `ToolCallback` 同样有效。
依赖于调用方的列表必须以 `cacheScope: private` 返回（如上所述），这样共享缓存就绝不会将一个调用方的视图提供给另一个调用方。
在仓库完成分页后再对页面进行过滤的包装器可能会返回不完整的短页面；应在分页前进行过滤，或者保持 `spring.ai.mcp.server.modern.page-size` 未设置，以便在单页中提供所有内容。
在 `subscriptions/listen` 上的资源订阅由 SDK 进行匹配而无需咨询仓库，因此隐藏资源的更新通知仍会到达订阅了其 URI 的客户端。
若要针对每个调用方缩小其范围，请在 `McpServerCustomizer<McpServer.Builder>` 中使用 `restrictSubscriptions(…)` 设置 `SubscriptionRestriction`。

::: warning
`supportsCompletion()` 以及资源仓库上的 `findTemplate` 是 SDK 接口的默认方法，因此 prompt 或资源包装器必须委托它们，否则会静默关闭补全功能。
作为回报，包装器从 `find` 中隐藏的 prompt 或从 `findTemplate` 中隐藏的模板，也会从补全中隐藏。
:::

#### 自定义仓库 {#_custom_repositories}

要使用您自己的存储（数据库、远程目录、工具网关）支持原语，请实现 SDK 仓库接口并将其定义为 bean。
这些接口有两个方法：`list` 和 `find`；资源仓库添加了 `listTemplates` 和 `supportsSubscribe`，并且 `find(ctx, uri)` 同样为列出的资源和模板匹配项提供服务。
仅当 `supportsCompletion()` 返回 `true` 时，prompt 和资源仓库才提供 `completion/complete` 服务。
prompt 的补全处理程序来自 `find` 返回的 `McpSyncPrompt`，而资源模板的补全处理程序来自 `findTemplate(ctx, uriTemplate)` 返回的 `McpSyncResourceTemplate`。
`supportsCompletion()` 和 `findTemplate` 是默认保持补全关闭的方法，因此为其 prompt 进行补全的 prompt 仓库应重写 `supportsCompletion()`，而为其模板进行补全的资源仓库应同时重写这两者。
该原语的内存中仓库将退让，并且不再为其收集原语列表，因此您的仓库将成为单一可信数据源。
其他原语的仓库不受影响。
页面中保留为 `null` 的列表 `ttlMs` 和 `cacheScope` 来自 `spring.ai.mcp.server.modern.list-ttl` 和 `list-cache-scope`。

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
        ToolCatalog.Entry entry = catalog.find(tenant(ctx), name);   // 定义 + 处理程序，调用时使用
        return entry != null ? McpSyncTool.of(entry.tool(), entry::call) : null;
    }

    private String tenant(McpRequestContext ctx) {
        return McpTransportContexts.header(ctx, "x-tenant");
    }
}
```

`McpSyncTool` 或 `McpSyncPrompt` 也可以通过 `of(definition, requiredCapabilities, handler)` 声明其不能缺少哪些客户端功能，这是 `requiredCapabilities` 属性的编程式对应物；服务器会在处理程序运行前对未声明这些功能的客户端响应 `-32021`。
`McpSyncResource` 通过 `of(requiredCapabilities, handler)` 接收它们，而 `SyncResourceRegistration.of(resource, requiredCapabilities, handler)` 和 `SyncResourceTemplateRegistration.of(…)` 对注册的资源执行相同的操作。
实现异步 SDK 接口之一（`McpAsyncToolRepository`、`McpAsyncResourceRepository`、`McpAsyncPromptRepository`）的仓库以相同方式在任一 `type` 下提供服务；它的 `list` 和 `find` 返回 `Mono`，空的 `find` 意味着“未找到”。

### 自定义服务器与传输层 {#_customizing_the_server_and_the_transport}

- 在构建服务器之前，可以使用 `McpServerCustomizer<McpServer.Builder>` 对 `McpServer.Builder` 进行自定义。
  使用它来添加扩展功能或替换请求状态编解码器。
- 可以使用 `McpServerCustomizer<WebMvcModernServerTransport.Builder>` 和 `McpServerCustomizer<WebFluxMcpTransport.Builder>` 自定义传输层构建器。
- 所有匹配的定制器 bean 都会被应用，并按 `@Order` 或 `Ordered` 进行排序。
- `RequestStateCodec` bean 可以替换从属性配置的 HMAC 编解码器。
- HTTP 传输层默认使用 SDK 的 `DefaultServerTransportSecurityValidator` 验证每个请求的标头，该验证器不允许任何来源，因此它会对每个携带 `Origin` 标头的请求（例如来自浏览器页面的请求）响应 `403`。
  `ServerHttpHeaderValidator` bean 可以替换它，例如使用配置了允许来源和主机的 `DefaultServerTransportSecurityValidator`，或使用 `ServerHttpHeaderValidator.NOOP` 关闭该检查。
- 处理程序、仓库和 `ToolCallback` 看到的 `McpTransportContext` 默认是空的：除非应用程序显式放入，否则不会有请求标头、Cookie 或凭据到达它们。
  `McpTransportContextExtractor<ServerRequest>` bean 用于从传入请求派生上下文；`McpTransportContexts.fromHeaders(names, request.headers().asHttpHeaders()::get)` 将指定名称的标头复制到 `McpTransportContexts.HEADERS` 下，由 `McpTransportContexts.header(ctx, name)` 读取。
  在 WebMVC 上，提取器也是解析一次调用方（例如从 `ServerRequest.principal()` 解析）并存储主体（Principal）而非原始标头的位置。
  在 WebFlux 上，提取器在事件循环上运行，而 `ServerRequest.principal()` 返回一个 `Mono`，因此在不阻塞的情况下无法在那里解析主体。
  若要将密封的 `requestState` 也绑定到该主体，请定义一个使用 `HmacRequestStateCodec.builder().principalExtractor(…)` 构建的 `RequestStateCodec` bean；自动配置的编解码器仅将状态绑定到方法和原语。
- 传输层是普通的 `WebMvcModernServerTransport` 和 `WebFluxMcpTransport` bean，在需要更多控制时可以从 `McpRequestManager` 手动构建。

## 迁移说明 {#_migration_notes}

与基于会话的服务器相比：

- `ctx.elicit(…)`、`ctx.sample(…)`、`ctx.roots()` 和 `ctx.ping()` 没有直接的等效项。
  启发（elicitation）、采样（sampling）和 roots 都是多轮往返请求；`ping` 已被移除。
- 日志记录已被弃用，并且是基于单次请求的：客户端通过请求 `_meta` 的 `io.modelcontextprotocol/logLevel` 键选择加入，`McpModernRequestContext.requestMeta()` 会公开该键。
  声明了通知器的方法随后可以使用 `notifier.notify(McpSchema.METHOD_NOTIFICATION_MESSAGE, new McpSchema.LoggingMessageParams(…))` 在该请求的流上发送日志消息。
- 进度报告需要流式响应，方法通过声明 `McpSyncNotifier`（在 `type=ASYNC` 上为 `McpAsyncNotifier`）选择加入流式响应；`McpModernRequestContext` 仅携带请求数据。
- 支持 `type=ASYNC`：响应式方法返回 `Mono`，阻塞式方法移出事件循环；请参阅[异步 API 类型](#_the_asynchronous_api_type)。
- 客户端必须发送与请求正文一致的 `Mcp-Method`、`MCP-Protocol-Version` 标头，并且对于 `tools/call`、`prompts/get` 和 `resources/read` 还必须发送一致的 `Mcp-Name` 标头。
  不一致的请求将被拒绝，并返回 JSON-RPC 错误 `-32020`。
- `server/discover` 取代了 `initialize`；它的缓存提示和列表缓存提示由上述属性控制。