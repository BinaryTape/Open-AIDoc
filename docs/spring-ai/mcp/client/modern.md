# MCP 2026-07-28（“Modern”）连接

Streamable-HTTP 或 STDIO 连接可以使用 [2026-07-28 MCP 规范修订版](https://modelcontextprotocol.io/specification/2026-07-28)（即“现代 (modern)”协议），该协议是无状态的，且没有 `initialize` 握手。
当连接的 `protocol` 属性为 `MODERN` 时，该连接即为现代连接；没有该属性的连接则继续使用旧版协议。
旧版和现代连接可以在同一应用程序中使用，且自动配置的 `SyncMcpToolCallbackProvider` bean 会返回这两者的工具。

```yaml
spring:
  ai:
    mcp:
      client:
        streamable-http:
          connections:
            billing:
              url: http://localhost:8081
            tickets:
              url: http://localhost:8080
              protocol: MODERN
```

现代客户端在创建时不会与服务器通信，因此 `spring.ai.mcp.client.initialized` 不适用，并且在启动时不会向现代服务器发送任何内容，除非连接设置了 `listen=true`，参见[变更通知](#_change_notifications)。
对于这两种客户端 starter，现代 Streamable-HTTP 连接均使用 MCP Java SDK 的 JDK `HttpClient` 传输层。
现代 STDIO 连接在应用程序启动时启动其服务器进程，参见 [STDIO 连接](#mcp-modern-stdio-connections)。
本节中提到的客户端和传输类型（例如 `McpClient`、`McpSyncClient`、`McpAsyncClient` 和 `McpHttpRequestCustomizer`）均属于 `io.modelcontextprotocol.modern.client` 包及其 `transport` 子包，而非同名的旧版类。
关于服务器端，请参见 [MCP 2026-07-28（“Modern”）服务器](../server/modern.md)。

::: info
现代连接需要 MCP Java SDK `2.2.0` 系列或更高版本。
它们可与这两种客户端类型配合使用。
接下来的各节将介绍默认的同步类型；有关 `spring.ai.mcp.client.type=ASYNC`，请参见[异步客户端类型](#_asynchronous_client_type)。
:::

## 现代连接属性 {#_modern_connection_properties}

以下 `protocol`、`client-scope` 和 `listen` 属性对于 STDIO 连接同样适用，位于 `spring.ai.mcp.client.stdio.connections.[name]` 下。

| 属性 | 说明 | 默认值 |
| --- | --- | --- |
| `spring.ai.mcp.client.streamable-http.connections.[name].protocol` | 连接所使用的协议：`LEGACY` 或 `MODERN`。 | `LEGACY` |
| `spring.ai.mcp.client.streamable-http.connections.[name].client-scope` | 为现代连接提供服务的客户端数量。`PER_REQUEST` 会在每次解析工具时创建一个客户端，`ChatClient` 对每个请求都会执行一次此操作。`SHARED` 在启动时创建一个客户端，适用于以单一身份调用服务器的应用程序。`CUSTOM` 允许应用程序的 `SyncModernMcpClientScope` bean（当 `type=ASYNC` 时为 `AsyncModernMcpClientScope`）为每个请求选择客户端，例如为每个用户选择一个客户端。 | `PER_REQUEST` |
| `spring.ai.mcp.client.streamable-http.connections.[name].listen` | 是否保持与现代连接服务器的监听流处于打开状态，以便在服务器报告其工具发生更改时立即丢弃保留的工具列表。参见[变更通知](#_change_notifications)。 | `false` |
| `spring.ai.mcp.client.request-timeout` | 与服务器单次交互的超时时间，从发送请求到接收到响应。旧版客户端使用相同的属性。 | `20s` |
| `spring.ai.mcp.client.modern.call-timeout` | 整个调用的超时时间，包括每次交互以及每次等待输入的时间。 | - |
| `spring.ai.mcp.client.modern.unreachable-cool-down` | 无法访问某个服务器后，在再次向其请求工具之前让其保持空闲的时间。在此期间，该服务器的工具会被排除，而其他连接的工具仍保持可用。当连接失败、请求超时、响应丢失或服务器返回 `5xx`、`408` 或 `429` 状态码时，服务器被计为不可访问。任何其他故障（例如 `401`、`403` 或 `404` 状态码）都会抛出给调用方，以便应用程序可以提示用户重新登录或修复配置。设置为 0 表示在每个请求时都向服务器发起请求。这也是已结束的监听流在重新打开前的最长暂停时间，但至少为 1 秒，参见[变更通知](#_change_notifications)。 | `30s` |

现代连接的 `endpoint` 会追加到其 `url` 之后，且 `url` 中的路径会被保留：`http://host/api` 和 `/mcp` 会得到 `http://host/api/mcp`。
`url` 的查询参数会保持在端点之后：`http://host/api?tenant=a` 会得到 `http://host/api/mcp?tenant=a`。

::: info
旧版 JDK `HttpClient` 传输层则会将端点解析为相对于 `url` 的路径，因此在那里整个地址可以直接作为 `url`，例如没有 `endpoint` 的 `https://host/mcp`。
对于 `protocol=MODERN`，该连接会将其请求发送至 `https://host/mcp/mcp`，并且在启动时会为此记录一条警告。
将此类连接更改为现代协议时，请将 `url` 设置为 `https://host`。
:::

## 客户端作用域与身份 {#_client_scope_and_identity}

现代客户端代表一个调用方。
它的创建成本很低，因为它不维护会话，并且一个连接的所有客户端共享同一个传输层。
连接的 `client-scope` 决定了为其提供服务的客户端数量：

- `PER_REQUEST`（默认值）在每次解析连接的工具时创建一个客户端。
  `ChatClient` 对每个请求解析一次工具，因此每个请求都会获得自己的客户端，该请求的工具回调会通过该客户端调用服务器。
- `SHARED` 在应用程序启动时创建一个客户端，并将其用于所有请求。
  当应用程序以单一身份（例如服务账户）调用服务器时使用它。
- `CUSTOM` 向应用程序的 `SyncModernMcpClientScope` bean（当 `type=ASYNC` 时为 `AsyncModernMcpClientScope`）请求针对每个请求的客户端。
  可用于以自定义方式保留客户端，例如为每个用户保留一个客户端，参见[自定义客户端作用域](#_custom_client_scope)。

旧版客户端始终是共享的，参见[客户端作用域和会话边界](./index.md#client-scope-and-session-boundaries)。

::: warning
请向 `ChatClient` 注册 provider，而不是注册其返回的回调：`ChatClient.builder(chatModel).defaultToolCallbacks(toolCallbackProvider)`。
从 `getToolCallbacks()` 获取一次的回调（例如在创建 bean 时），将始终绑定到该单次调用的客户端。
:::

调用方的身份分两步到达服务器。
`McpClientCustomizer<McpClient.SyncBuilder>` bean 设置客户端的 `transportContextProvider`，它提供每次调用的 `McpTransportContext`。
`McpHttpRequestCustomizer` bean 会被添加到每个现代 Streamable-HTTP 连接的传输层中，并将该上下文转换为 HTTP 标头：

```java
@Bean
McpClientCustomizer<McpClient.SyncBuilder> callerCustomizer() {
    return (connectionName, builder) -> {
        // 在构建客户端时运行：对于 PER_REQUEST，每个请求运行一次，
        // 在解析工具的线程上执行。
        McpTransportContext caller = McpTransportContext.create(Map.of("user", CurrentUser.name()));
        builder.transportContextProvider(() -> caller);
    };
}

@Bean
McpHttpRequestCustomizer accessTokenCustomizer(TokenService tokens) {
    return McpHttpRequestCustomizer.fromSync((request, headers, context) ->
            headers.set("Authorization", "Bearer " + tokens.accessToken((String) context.get("user"))));
}
```

`CurrentUser` 和 `TokenService` 代表应用程序识别其调用方并获取令牌的方式，例如 Spring Security 上下文。

如果定义了 `McpHttpAuthorizationErrorHandler` bean，它将决定收到 `401` 或 `403` 响应的请求是否重新发送。
如果没有定义，此类响应会导致调用失败。
当它是对工具列表请求的响应时，会导致 `getToolCallbacks()` 失败，以便应用程序可以提示用户重新登录。

::: warning
不要在对不同调用方返回不同响应的服务器的调用方之间共享客户端。
共享客户端可能会保留第一个调用方收到的工具列表，并将其返回给随后的每个调用方。

当 `client-scope=SHARED` 时，客户端定制器仅在启动时运行一次。
因此，共享客户端的 `transportContextProvider` 必须在每次调用时读取调用方，而不能像上面的示例那样将其捕获。
:::

<a id="mcp-modern-re-exposed-tools"></a>

::: warning
不要在同一应用程序的 MCP 服务器中通过 `spring.ai.mcp.server.expose-mcp-client-tools=true` 重新公开现代连接的工具。
服务器仅在其启动时（在任何请求之外）获取一次工具回调。
因此，这些工具是在没有调用方的情况下列出的，且回调会始终绑定到该单次解析的客户端。

随后，服务器的每个调用方都会看到下游服务器在没有调用方时显示的工具，并且这些工具是在没有调用方的情况下被调用的。
如果在没有调用方时提供应用程序凭据（例如服务账户的凭据）的客户端定制器，会将该凭据借给服务器的每个调用方。

要为自己服务器的调用方调用现代服务器的工具，请在您自己的工具方法中针对每个请求的调用方解析它们，如前文所述。
:::

### 流式响应 {#_streaming_responses}

使用 `ChatClient.stream()` 时，工具会在调用 `stream()` 的线程上进行解析，而模型的工具调用稍后会在 Reactor 调度器线程上运行。
绑定到调用线程的值（例如安全上下文）在该线程上不可见。

上述定制器是安全的。
它在构建客户端时（在调用线程上）读取调用方，并且工具回调会将该客户端传递给执行工具的线程。

每次调用时从线程读取绑定值的 `transportContextProvider` 在调度器线程上无法看到调用方。
这适用于从线程获取调用方的每个 `SHARED` 连接。
此类应用程序必须自行将调用方传递到工具执行线程。

### 自定义客户端作用域 {#_custom_client_scope}

两种内置作用域都不会为每个调用方保留 `private` 工具列表：`PER_REQUEST` 不保留任何内容，而 `SHARED` 对所有调用方使用一个客户端。
设置 `client-scope=CUSTOM` 的连接会将客户端的选择交由 `SyncModernMcpClientScope` bean 处理。
该 bean 接收连接以及构建新客户端的工厂，新客户端的配置与该连接的每个客户端相同：包含超时设置、注解处理程序和客户端定制器。
以下作用域为每个用户保留一个客户端：

```java
@Bean
SyncModernMcpClientScope perUserClientScope() {
    Map<String, McpSyncClient> clients = new ConcurrentHashMap<>();
    return (connection, clientFactory) -> clients.computeIfAbsent(
            connection.name() + "/" + CurrentUser.name(), key -> clientFactory.get());
}
```

```yaml
spring:
  ai:
    mcp:
      client:
        streamable-http:
          connections:
            tickets:
              url: http://localhost:8080
              protocol: MODERN
              client-scope: CUSTOM
```

用户的客户端会为其保留该用户的 `private` 列表 `ttlMs` 时间，因此工具是为每个用户列出一次，而不是为每个请求列出一次。
每次解析连接的工具时，都会在解析它们的线程上调用该作用域，并且该请求的工具回调会通过其返回的客户端调用服务器。
如果连接设置了 `client-scope=CUSTOM` 且未定义 `SyncModernMcpClientScope` bean（当 `type=ASYNC` 时为 `AsyncModernMcpClientScope`），则启动失败。
该作用域必须返回工厂构建的客户端，可以是新客户端，也可以是先前调用中保留的客户端。

在编写作用域时，请注意以下事项：

- **连接 (Connections)：** 一个作用域 bean 为所有带有 `client-scope=CUSTOM` 的连接提供服务。请按连接保留客户端，如示例中的键所示。为另一个连接构建的客户端会将其请求发送到该连接的服务器，因此会被拒绝并抛出 `IllegalStateException`。
- **客户端数量 (Number of clients)：** 作用域决定保留多少客户端以及保留多长时间。客户端不持有必须释放的资源，因此不再需要的客户端直接丢弃即可。对随用户数量增长的注册表进行限制，例如使用可移除空闲条目的缓存。
- **凭据 (Credentials)：** 保留的客户端生命周期长于为其构建的请求。客户端定制器可以在构建客户端时捕获调用方是谁（如上面的 `callerCustomizer` 所示），但不能捕获会过期的凭据。请在每次调用时读取该调用方的当前令牌，如上面的 `accessTokenCustomizer` 所示。
- **工具变更 (Changed tools)：** 当监听流丢弃某个连接的列表时，该连接的每个客户端在下一次列出工具时都会向服务器发起查询。工具回调提供者的 `invalidateCache()` 和 `McpToolsChangedEvent` 仅适用于旧版客户端，不会丢弃现代连接的列表。
- **应用程序工作 (Work of the application)：** 对于监听流或在列表变更方法之前执行的列出操作，不会调用该作用域。它们使用自己的客户端（在任何请求之外使用相同的工厂构建），因此在没有调用方时绝不会向作用域索取客户端。

## 工具列表 {#_tool_listings}

在请求解析其工具时，会列出现代连接的工具，并读取该列表的所有分页。
服务器通过随列表发送的 `ttlMs` 和 `cacheScope` 来决定列表是否可以保留供后续请求使用：

| 来自服务器的列表 | `PER_REQUEST` 连接 | `SHARED` 连接 |
| --- | --- | --- |
| `ttlMs` 为 0 | 每个请求重新列出。 | 每个请求重新列出。 |
| `ttlMs` 大于 0，`cacheScope` 为 `public` | 保留 `ttlMs` 时间并用于所有请求。 | 保留 `ttlMs` 时间并用于所有请求。 |
| `ttlMs` 大于 0，`cacheScope` 为 `private` | 每个请求重新列出，因为列表可能因调用方而异。 | 由共享客户端保留 `ttlMs` 时间。 |

带有 `client-scope=CUSTOM` 的连接的行为取决于其客户端类似哪种作用域：保留的客户端（例如针对某个用户）会像共享客户端一样保留 `private` 列表 `ttlMs` 时间，而为单次请求构建的客户端则不保留任何内容。

保留列表仅节省了 `tools/list` 请求。
工具调用始终通过发起请求的客户端发送到服务器。
当保留列表的 `ttlMs` 过期时，服务器工具的变更将变得可见；或者如果连接监听了其服务器的变更，则立即可见，参见[变更通知](#_change_notifications)。

::: tip
除非另有配置，否则 Spring AI 现代服务器会发送值为 0 的 `ttlMs` 和 `private` 的 `cacheScope`，因此默认情况下其工具会针对每个请求重新列出。
如果服务器向每个调用方提供相同的工具，请在服务器上同时设置 `spring.ai.mcp.server.modern.list-ttl` 和 `spring.ai.mcp.server.modern.list-cache-scope=PUBLIC`，参见[其配置属性](../server/modern.md#_configuration_properties)。
:::

::: info
即使服务器通过大于 0 的 `ttlMs` 允许保留，`PER_REQUEST` 连接也无法保留 `private` 列表。
对于此类连接，将记录一次 `INFO` 消息。
如果应用程序以单一身份调用服务器，请为该连接设置 `client-scope=SHARED`。
要为每个用户保留列表，请设置 `client-scope=CUSTOM`，参见[自定义客户端作用域](#_custom_client_scope)。
:::

## 变更通知 {#_change_notifications}

现代服务器在监听流（客户端保持打开的长期请求）上报告其工具的更改。
设置 `listen=true` 的连接具有此类流，并且一旦服务器报告其工具发生更改，该连接保留的工具列表就会被丢弃：

```yaml
spring:
  ai:
    mcp:
      client:
        streamable-http:
          connections:
            tickets:
              url: http://localhost:8080
              protocol: MODERN
              listen: true
```

流在应用程序启动后打开，无需等待服务器。
无法访问的服务器或不支持监听流的服务器不会导致启动失败。
已结束或无法打开的流将在 1 秒后重新打开。
如果再次失败，后续每次尝试的等待时间都是前一次的两倍，最长可达 `spring.ai.mcp.client.modern.unreachable-cool-down` 设置的时间。
一旦流保持正常运行达到该时间，暂停等待时间将重新开始计算。
因此，短暂的中断会很快恢复，而对于持续不可用或不支持监听流的服务器，请求频率不会高于其工具列表的请求频率。
每当建立流或已建立的流结束时，保留的列表都会被丢弃，因为在此期间可能存在未报告的变更。
无法建立的流不会影响保留的列表。
无论是否有流，列表的 `ttlMs` 仍然是变更可能未被察觉的最长时间。

未设置 `listen=true` 的连接不会打开流，并且在启动时不会向其服务器发送任何内容。
仅对于保留了工具列表的连接，监听才有意义：具有公共列表的连接、带有 `client-scope=SHARED` 的连接，或保留其客户端的 `CUSTOM` 作用域连接。
该属性适用于通过属性配置的现代连接。
对于设置了该属性的旧版连接，会记录一条警告，并且应用程序作为 `NamedModernClientMcpTransport` bean 提供的连接不会进行监听。

应用程序可以通过 `SyncModernMcpChangeListener` bean 自行接收有关变更的通知：

```java
@Bean
SyncModernMcpChangeListener toolChangeLogger() {
    return (connection, event) -> logger.info("The server of {} reported {}", connection.name(), event);
}
```

它还可以自行定义 `SyncModernMcpChangeSubscriber` bean，以选择具有监听流的连接。

::: warning
监听流属于应用程序，而不属于调用方。
它在任何请求之外由其自身的客户端打开，或者在 `client-scope=SHARED` 时由共享客户端打开，因此 `transportContextProvider` 和 `McpHttpRequestCustomizer` bean 无法为其检测到调用方。
服务器必须允许使用应用程序的凭据或者在无需凭据的情况下接受该流。
读取调用方的客户端定制器（例如从安全上下文读取）必须处理不存在调用方的情况。
:::

[MCP 客户端注解](./index.md#_mcp_client_annotations)中描述的 `@McpToolListChanged`、`@McpPromptListChanged` 和 `@McpResourceListChanged` 方法会针对设置了 `listen=true` 的现代连接进行调用。
如果有方法需要接收提示词和资源列表的变更，流随后也会监听这些变更。
指定了未设置 `listen=true` 的现代连接的方法不会被调用，并在启动时记录一条警告。
返回 `Mono` 的方法同样如此，因为同步客户端类型仅调用同步方法。
异步客户端类型则调用响应式方法，参见[响应式变更通知](#_reactive_change_notifications)。

```java
@McpToolListChanged(clients = { "billing", "tickets" })
public void toolsChanged(List<McpSchema.Tool> tools) {
    logger.info("The server now has {} tools", tools.size());
}
```

一个方法可以为这两种协议的连接提供服务，并且它可以接收任一协议的架构类型的列表。
现代服务器报告的变更不携带列表，因此会首先列出工具、提示词或资源。
它们是为应用程序列出的，因为监听流是为它打开的：对每个调用方返回不同响应的服务器将在没有调用方的情况下被查询。
方法的架构类型不接受的工具、提示词或资源（例如旧版类型中没有名称的资源）将从列表中排除并被记录。

在以下两种情况下会调用这些方法：

- **报告的变更 (Reported change)：** 服务器报告其工具、提示词或资源列表发生更改。
- **重新建立流 (Stream established again)：** 之前的流已结束，并建立了新的流。
  服务器在此期间所做的操作未被报告（例如当它使用其他工具重新启动时），因此会使用当前列表调用这些方法。

对于连接的第一个流，以及在无法访问服务器期间，不会调用它们。
方法在工具回调提供者丢弃其保留列表后被调用，因此当方法向提供者请求新工具时，它会获取到新工具。

::: info
通过应用程序的 `SyncModernMcpChangeSubscriber` bean，可以针对该订阅者的连接调用这些方法，并且订阅者决定流是否监听提示词和资源：参见其 `connection(connection, promptsChanged, resourcesChanged)` 构建器方法。
:::

## 工具名称与过滤 {#_tool_names_and_filtering}

现代连接的工具命名为 `<connection>_<tool>`，例如 `tickets` 连接的 `search` 工具命名为 `tickets_search`。
工具名称中不允许的字符将被移除，连字符将变为下划线。
超过 64 个字符的名称会保留开头部分（包含连接名称），并以派生自连接名称和工具名称的 8 个字符结尾，以确保两个长名称仍然不同。
定义一个 `McpModernToolNamePrefixGenerator` bean 来以不同方式命名工具：

```java
@Bean
McpModernToolNamePrefixGenerator modernToolNames() {
    return McpModernToolNamePrefixGenerator.noPrefix();
}
```

如果在旧版和现代工具中最终存在两个同名的工具，则工具解析将失败并抛出 `IllegalStateException`。

`McpModernToolFilter` bean 决定公开现代连接的哪些工具。
它接收带有名称的连接以及工具对象：

```java
@Bean
McpModernToolFilter modernToolFilter() {
    return (connection, tool) -> !(connection.name().equals("tickets") && tool.name().startsWith("admin_"));
}
```

[工具过滤](./tools.md#_tool_filtering)和[工具名称前缀生成](./tools.md#mcp-tool-name-prefix-generation)中描述的 `McpToolFilter` 和 `McpToolNamePrefixGenerator` bean 采用旧版协议的类型，不适用于现代连接：

- 定义了 `McpToolFilter` bean 且具有现代连接的应用程序必须同时定义 `McpModernToolFilter` bean，否则将无法启动。
  `McpModernToolFilter.acceptAll()` 公开所有工具。
- 自定义了 `McpToolNamePrefixGenerator` bean 但没有 `McpModernToolNamePrefixGenerator` bean 会记录一条警告，并且现代工具将保持其 `<connection>_<tool>` 名称。

请仅定义单个 `McpModernToolFilter` bean 和单个 `McpModernToolNamePrefixGenerator` bean。
除非其中一个被标记为 `@Primary`，否则同类型的多个 bean 会导致启动失败，以确保过滤器不会在未被察觉的情况下被丢弃。

`ToolContextToMcpMetaConverter` bean 适用于这两种协议。
对于现代工具调用，`progressToken` 条目以及键以 `io.modelcontextprotocol/` 开头的条目会被排除，因为客户端会自行设置它们。

## 诱导与进度处理程序 {#_elicitation_and_progress_handlers}

[MCP 客户端注解](./index.md#_mcp_client_annotations)中描述的 `@McpElicitation` 和 `@McpProgress` 方法也为现代连接提供服务。
方法为其 `clients` 属性命名的连接提供服务，无论它们使用哪种协议，因此一个方法可以同时响应旧版和现代服务器：

```java
@McpElicitation(clients = { "billing", "tickets" })
public ElicitResult confirm(ElicitRequest request) {
    boolean confirmed = askUser(request.message());
    return new ElicitResult(confirmed ? Action.ACCEPT : Action.DECLINE, Map.of("confirmed", confirmed));
}

@McpProgress(clients = { "billing", "tickets" })
public void progress(ProgressNotification notification) {
    logger.info("{} of {}: {}", notification.progress(), notification.total(), notification.message());
}
```

处理程序方法可以接收旧版协议的架构类型（`io.modelcontextprotocol.spec.McpSchema`，如上所示），也可以接收现代修订版的架构类型（`io.modelcontextprotocol.modern.McpSchema`）。
请求或通知会转换为该方法所接收的类型，并且方法的应答会转换回原有类型，但存在两处限制：

- 接收旧版类型的方法可以应答现代连接的表单诱导（form elicitation）请求，但不能应答其 URL 诱导请求，因为旧版的 `ElicitUrlRequest` 需要现代协议中不存在的 `elicitationId`。
  要应答现代连接的 URL 请求，请接收现代的 `ElicitUrlRequest` 或现代的 `ElicitRequest`。
- 旧版 `ElicitResult` 的 `_meta` 不会发送给现代服务器，后者的结果中不包含该字段。

一个连接可以包含一个用于表单请求的 `@McpElicitation` 方法和一个用于 URL 请求的方法，例如一个接收 `ElicitFormRequest` 的方法和一个接收现代 `ElicitUrlRequest` 的方法。
接收通用 `ElicitRequest` 的方法代表这两种请求，因此它必须是其命名的连接中唯一的诱导方法。
旧版连接声明其方法接收的请求类型：表单诱导，以及在其某个方法仅接收 URL 请求时的 URL 诱导。

现代客户端声明其具备处理程序的诱导模式，并且仅在其具有进度处理程序时才向服务器请求进度。
因此，对于未通过 `@McpElicitation` 方法或客户端定制器设置表单诱导处理程序的连接，需要表单诱导的服务器工具会被拒绝。

在现代连接上，诱导不是来自服务器的请求。
服务器在应答工具调用时返回其所需的输入，客户端调用处理程序，并带着应答重新发送该工具调用。
诱导处理程序在调用工具的线程上运行，而进度处理程序在另一个线程上运行。

处理程序方法可以将它所服务的工具调用的 `ToolContext` 作为附加形参接收。
对于现代连接，处理程序是针对每次工具调用设置的，因此方法知道该请求属于哪次调用，从而知道属于哪个用户：

```java
@McpElicitation(clients = "tickets")
public ElicitResult confirm(ElicitFormRequest request, ToolContext toolContext) {
    String user = (String) toolContext.getContext().get("user");
    boolean confirmed = askUser(user, request.message());
    return confirmed ? ElicitResult.accept(Map.of("confirmed", true)) : ElicitResult.decline();
}
```

应用程序随请求提供工具上下文，例如 `chatClient.prompt(…).toolContext(Map.of("user", userName))`。
这同样适用于流式响应，在这种情况下处理程序不会在请求线程上运行。
当请求不属于 Spring AI 发起的工具调用时，`ToolContext` 为 `null`：例如旧版连接（其诱导请求和进度通知未绑定到工具调用），以及应用程序直接使用的现代客户端。

::: warning
除非 `ToolContextToMcpMetaConverter` bean 另有决定，否则 `ToolContext` 的条目也会在工具调用的 `_meta` 中发送给服务器。
如果工具上下文包含服务器不得查看的数据，请定义 `ToolContextToMcpMetaConverter.noOp()` bean，参见[工具上下文到 MCP 元数据转换器](./tools.md#_tool_context_to_mcp_meta_converter)。
:::

对于连接的工具调用，命名该连接的注解方法优先于通过 `McpClientCustomizer<McpClient.SyncBuilder>` bean 设置的处理程序。
对于未被任何注解方法命名的连接，可以在定制器中设置 `formElicitation(…)`、`urlElicitation(…)` 或 `progress(…)`。

`SyncModernMcpToolCallCustomizer` bean 使用该调用的 `ToolContext` 定制现代连接的每次工具调用。
此类 bean 按其顺序应用，在为调用设置注解处理程序之后执行，因此它们可以替换某次调用的处理程序，或设置依赖于调用的其他任何内容（例如超时）：

```java
@Bean
SyncModernMcpToolCallCustomizer reportTimeout() {
    return (connection, toolSpec, toolContext) -> connection.name().equals("reports")
            ? toolSpec.roundTimeout(Duration.ofMinutes(5)) : toolSpec;
}
```

命名了现代连接但无法为其提供服务的处理程序方法会在启动时通过警告报告，例如仅接收旧版 `ElicitUrlRequest` 的 `@McpElicitation` 方法，或非同步的处理程序方法。

::: info
现代连接不会调用 `@McpSampling` 和 `@McpLogging` 方法，并在启动时为它们记录警告。
现代客户端既不支持采样也不支持日志记录。
有关 `@McpToolListChanged`、`@McpPromptListChanged` 和 `@McpResourceListChanged` 方法，请参见[变更通知](#_change_notifications)。
:::

## 异步客户端类型 {#_asynchronous_client_type}

当使用 `spring.ai.mcp.client.type=ASYNC` 时，现代连接使用 MCP Java SDK 的异步客户端，并且 `AsyncMcpToolCallbackProvider` bean 会在返回旧版客户端工具的同时返回它们的工具。
连接属性相同：`protocol`、`client-scope`、`listen` 以及全局的 `spring.ai.mcp.client.modern` 属性。

工具仍然通过 `ToolCallback` 契约进行解析和调用，该契约会阻塞直到结果返回，参见[阻塞调用](#_blocking_calls)。

定制连接的 bean 具有对应的异步版本：

| 同步类型 | 异步类型 | 用途 |
| --- | --- | --- |
| `McpClientCustomizer<McpClient.SyncBuilder>` | `McpClientCustomizer<McpClient.AsyncBuilder>` | 定制每个客户端。 |
| `SyncModernMcpClientScope` | `AsyncModernMcpClientScope` | 为带有 `client-scope=CUSTOM` 的连接选择请求的客户端。 |
| `SyncModernMcpToolCallCustomizer` | `AsyncModernMcpToolCallCustomizer` | 定制每次工具调用。 |
| 客户端的 `transportContextProvider` | `AsyncModernMcpTransportContextProvider` | 提供请求的调用方。 |
| `SyncModernMcpChangeListener` | `AsyncModernMcpChangeListener` | 接收服务器报告的变更。 |
| `SyncModernMcpChangeSubscriber` | `AsyncModernMcpChangeSubscriber` | 保持监听流处于打开状态。 |

`McpModernToolFilter`、`McpModernToolNamePrefixGenerator` 和 `McpHttpRequestCustomizer` bean 适用于这两种类型。

### 身份 {#_identity}

异步客户端不持有调用方。
它从 Reactor 上下文中读取每个请求的调用方，而解析工具是一个不带 Reactor 上下文的阻塞调用。
定义一个 `AsyncModernMcpTransportContextProvider` bean 来提供调用方：

```java
@Bean
AsyncModernMcpTransportContextProvider callerProvider() {
    // 在解析工具时，在解析它们的线程上调用。
    return connection -> McpTransportContext.create(Map.of("user", CurrentUser.name()));
}
```

每次解析连接的工具时都会询问该 bean，`ChatClient` 对每个请求都会执行一次该操作。
它返回的上下文随工具列表一起传递，该请求的工具回调会保留该上下文，因此稍后运行或在另一个线程上运行的工具仍会针对该调用方被调用。
`McpHttpRequestCustomizer` bean 将该上下文转换为 HTTP 标头，与同步类型相同。

该 bean 是调用方的唯一来源，因此列表请求和工具调用始终代表同一个调用方发出。
如果没有该 bean，或者当它返回 `McpTransportContext.EMPTY` 时，两者都会在没有调用方的情况下发出。

::: info
Chat 调用 Reactor 上下文中的 `McpTransportContext` 不会被使用。
它可能属于其他人（例如同一应用程序的 MCP 服务器正在服务的请求），绝不能传递到另一个服务器。
:::

::: warning
对于针对不同调用方返回不同响应的服务器，请勿将该 bean 与 `client-scope=SHARED` 结合使用。
共享客户端会为其所有请求保留一个 `private` 工具列表（无论调用方是谁），启动时会针对这种组合记录一条警告。
请使用 `PER_REQUEST`，或者结合使用 `CUSTOM` 与为每个调用方保留客户端的 `AsyncModernMcpClientScope`。
:::

### 响应式处理程序 {#_reactive_handlers}

`@McpElicitation` 和 `@McpProgress` 方法也为异步现代连接提供服务，如[诱导与进度处理程序](#_elicitation_and_progress_handlers)中所述。
在异步客户端类型下，它们是响应式方法：诱导方法返回其结果的 `Mono`，而进度方法返回 `Mono<Void>`。

```java
@McpElicitation(clients = "tickets")
public Mono<StructuredElicitResult<Confirmation>> confirm(McpSchema.ElicitRequest request, ToolContext toolContext) {
    return askTheUser(toolContext, request.message())
        .map(confirmed -> new StructuredElicitResult<>(ElicitResult.Action.ACCEPT, new Confirmation(confirmed), null));
}

@McpProgress(clients = "tickets")
public Mono<Void> progress(ProgressParams progress) {
    return Mono.fromRunnable(() -> logger.info("{} {}", progress.progress(), progress.message()));
}
```

该示例接收旧版架构类型（`io.modelcontextprotocol.spec.McpSchema`），`StructuredElicitResult` 使用该类型，因此它仅应答表单请求。
方法可以接收任一协议的架构类型，并且可以选择接收其所服务的工具调用的 `ToolContext`，如同步方法一样。
连接在异步类型下具有一个诱导方法；接收现代 `ElicitRequest` 的方法可以应答表单和 URL 请求。
命名了异步现代连接但无法为其提供服务的方法（例如同步方法）会在启动时通过警告报告。

### 响应式变更通知 {#_reactive_change_notifications}

设置 `listen=true` 的连接在异步类型下也会保持监听流处于打开状态，如[变更通知](#_change_notifications)中所述。
当服务器报告变更时，工具回调提供者会丢弃保留的工具列表，并且响应式 `@McpToolListChanged`、`@McpPromptListChanged` 和 `@McpResourceListChanged` 方法会被调用并传入服务器的项：

```java
@McpToolListChanged(clients = "tickets")
public Mono<Void> toolsChanged(List<McpSchema.Tool> tools) {
    return Mono.fromRunnable(() -> logger.info("The tickets server now has {} tools", tools.size()));
}
```

列表变更方法返回 `Mono<Void>`，并且可以接收任一协议架构类型的列表。

应用程序可以通过 `AsyncModernMcpChangeListener` bean 自行接收有关变更的通知，其方法返回一个在侦听器完成时结束的 `Mono`：

```java
@Bean
AsyncModernMcpChangeListener toolChangeLogger() {
    return (connection, event) -> Mono.fromRunnable(() -> logger.info("{} reported {}", connection.name(), event));
}
```

侦听器和方法会依次被通知，并且连接的报告会按到达的顺序被通知：当前一个报告在所有侦听器中处理完毕后，才会通知下一个报告。
侦听器绝不能阻塞。
永不结束的 `Mono` 会阻塞其连接后续报告的处理（包括丢弃其保留的工具列表），因此请为可能挂起的调用设置超时时间。

此处的监听流同样属于应用程序：不会向 `AsyncModernMcpTransportContextProvider` bean 请求它，并且列表变更方法的项是在没有调用方的情况下列出的。
命名了异步现代连接的同步列表变更方法不会被调用，并在启动时记录一条警告。

## 阻塞调用 {#_blocking_calls}

解析现代连接的工具会从服务器列出它们，并且无论哪种客户端类型，`ToolCallbackProvider` 契约都使其成为阻塞调用。
因此，它必须在允许阻塞的线程上发生。
在非阻塞线程上（例如 WebFlux 应用程序的事件循环），它会失败并抛出标明连接和线程名称的 `IllegalStateException`。

`ChatClient` 在调用开始时解析工具，因此请在允许阻塞的线程上启动它：

```java
Flux<String> answer = Flux.defer(() -> chatClient.prompt(question).stream().content())
    .subscribeOn(Schedulers.boundedElastic());
```

提供者保留的列表（在带有 `cacheScope=PUBLIC` 的 `ttlMs` 时间内）无需请求，也无需阻塞调用。
对于同步客户端类型，生命周期长于请求的客户端所保留的列表同样如此（带有 `client-scope=SHARED` 或保留其客户端的 `CUSTOM` 作用域）。
工具调用本身在 Spring AI 执行工具的线程上运行，这些线程允许阻塞。

自行执行工具的应用程序也必须在允许阻塞的线程上执行。
在异步客户端类型下，非阻塞线程上的工具调用会在向服务器发送任何内容之前失败并抛出 `IllegalStateException`。
该失败不是工具错误，因此不会要求模型重试。

## 连接超时 {#_connect_timeout}

建立连接的时间受传输层的连接超时限制，不受 `spring.ai.mcp.client.request-timeout` 限制。
在 MCP Java SDK 中，该值默认为 10 秒。
没有针对它的配置属性。
使用接收连接名称的 `McpClientCustomizer<HttpClientMcpTransport.Builder>` bean 来设置它：

```java
@Bean
McpClientCustomizer<HttpClientMcpTransport.Builder> connectTimeoutCustomizer() {
    return (name, builder) -> builder.connectTimeout(Duration.ofSeconds(2));
}
```

连接超时决定了请求在服务器主机无响应时的等待时长。
解析工具的第一个请求会等待达到连接超时时间，然后服务器在 `unreachable-cool-down` 时间内保持空闲。
较短的连接超时会缩短第一次等待的时间。

::: info
请在传输层构建器上设置连接超时。
通过 `customizeClient(…)` 或 `clientBuilder(…)` 在 JDK `HttpClient` 构建器上设置的连接超时会被传输层的值覆盖。
:::

## STDIO 连接 {#mcp-modern-stdio-connections}

与 Streamable-HTTP 连接一样，STDIO 连接在设置 `protocol=MODERN` 时即使用现代协议：

```yaml
spring:
  ai:
    mcp:
      client:
        stdio:
          connections:
            files:
              command: java
              args:
                - -jar
                - files-mcp-server.jar
              protocol: MODERN
              client-scope: SHARED
              listen: true
```

::: info
现代 STDIO 连接自 Spring AI `2.1.1` 起可用。
没有 `protocol` 属性的 STDIO 连接继续使用旧版协议。
:::

`command`、`args` 和 `env` 属性与所有 STDIO 连接相同，参见 [Stdio 传输属性](./transports.md#_stdio_transport_properties)，其中的 Windows 相关建议同样适用。
`servers-configuration` 文件中的连接也可以是现代连接：其条目接受 `protocol`、`clientScope` 和 `listen` 键。
在文件中，这些值需使用大写书写，如 `"protocol": "MODERN"`。
现代 STDIO 连接不能与现代 Streamable-HTTP 连接同名：这会导致启动失败，因为名称用于选择连接的设置并作为其工具的前缀。

现代 STDIO 连接在以下方面与 Streamable-HTTP 连接不同：

- **启动 (Startup)：** 服务器进程在应用程序启动时启动，并在应用程序上下文关闭时终止。
  无法启动的服务器进程会导致启动失败。
- **客户端作用域 (Client scope)：** 默认值为 `PER_REQUEST`，与所有现代连接相同，因此工具会针对每个 Chat 请求列出一次。
  本地服务器进程通常在应用程序的单一身份下运行，因此 `client-scope=SHARED` 较为适合：一个客户端保留工具列表，而 `listen=true` 会在服务器报告更改时将其丢弃。
- **身份 (Identity)：** 不存在 HTTP 请求，因此 `McpHttpRequestCustomizer` bean 和 `McpHttpAuthorizationErrorHandler` bean 不适用。
  请在连接的 `env` 中传递服务器所需的凭据。
- **服务器进程终止 (A server process that ends)：** 不会重新启动。
  下一次向服务器查询的工具列表会将它的工具排除（视为无法访问的服务器），而其他连接的工具仍保持可用。
  保留的工具列表（参见[工具列表](#_tool_listings)）将继续提供这些工具，直到其 `ttlMs` 过期或被丢弃，并且对其中某一个工具的调用将会失败。
  设置了 `listen=true` 时，保留的列表会在进程终止时立即丢弃，因为监听流会随之终止。

`McpClientCustomizer<StdioMcpClientTransport.Builder>` bean 可以在连接的服务器进程启动之前定制该连接的传输层。
以下示例将服务器进程写入标准错误的内容（SDK 默认在 `INFO` 级别记录日志）重定向到应用程序的记录器：

```java
@Bean
McpClientCustomizer<StdioMcpClientTransport.Builder> serverErrorOutput() {
    return (connectionName, builder) -> builder
        .stderrConsumer(line -> logger.debug("[{}] {}", connectionName, line))
        .shutdownTimeout(Duration.ofSeconds(2));
}
```

## 其他传输方式 {#_other_transports}

要通过自定义的传输层访问现代服务器，请定义一个 `List<NamedModernClientMcpTransport>` bean。
列表中的每个传输层都会成为一个现代连接，并且同一个 `SyncMcpToolCallbackProvider` bean（当 `type=ASYNC` 时为 `AsyncMcpToolCallbackProvider`）会返回其工具。
除非通过属性配置的连接具有相同的名称，否则该连接会为每个请求提供一个客户端：此时该传输层将采用该连接的 `client-scope`。

以下示例使用 MCP Java SDK 的 `StdioMcpClientTransport` 通过一对流连接到现代服务器：

```java
@Bean
StdioMcpClientTransport pipedTransport(InputStream fromServer, OutputStream toServer) {
    return StdioMcpClientTransport.builder(fromServer, toServer).start();
}

@Bean
List<NamedModernClientMcpTransport> pipedTransports(StdioMcpClientTransport pipedTransport) {
    return List.of(new NamedModernClientMcpTransport("piped", pipedTransport));
}
```

客户端不拥有其传输层，因此传输层是一个独立的 bean。
Spring 会在应用程序上下文关闭时将其关闭。