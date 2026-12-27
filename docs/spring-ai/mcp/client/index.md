# MCP Client Boot Starter

Spring AI MCP（模型上下文协议，Model Context Protocol）Client Boot Starter 为 Spring Boot 应用程序中的 MCP 客户端功能提供自动配置。
它支持同步和异步两种客户端实现，并提供多种传输选项。

MCP Client Boot Starter 提供：

- 管理多个客户端实例
- 自动初始化客户端（如果启用）
- 支持多种具名传输（STDIO、Streamable HTTP 以及已弃用的 SSE）
- 与 Spring AI 的工具执行框架集成
- 用于选择性包含/排除工具的工具过滤功能
- 可自定义的工具名称前缀生成，以避免命名冲突
- 完善的生命周期管理，在应用程序上下文关闭时自动清理资源
- 通过 customizer 支持可自定义的客户端创建

## Starters {#_starters}

### 标准 MCP 客户端 {#_standard_mcp_client}

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-client</artifactId>
</dependency>
```

标准 starter 通过 `STDIO`、`Streamable-HTTP` 和 `SSE`（已弃用）传输方式同时连接到一个或多个 MCP 服务器。
对于 `STDIO`，客户端将服务器作为子进程启动，并通过标准输入和输出与其交换消息。
`Streamable-HTTP` 连接可访问 Streamable-HTTP 和无状态 Streamable-HTTP 服务器。
Streamable-HTTP 和 SSE 传输使用基于 JDK `HttpClient` 的传输实现。
每次与 MCP 服务器建立连接都会创建一个新的 MCP 客户端实例。
你可以选择 `SYNC` 或 `ASYNC` MCP 客户端（注意：不能混用同步和异步客户端）。
对于生产环境部署，我们建议使用 `spring-ai-starter-mcp-client-webflux` starter 中基于 WebFlux 的 Streamable-HTTP 传输。

::: info
自 Spring AI 2.0.0 起，客户端 SSE 传输及其 `spring.ai.mcp.client.sse` 属性已被弃用并将被移除。
请改用连接到 Streamable-HTTP 服务器，请参阅 [Streamable-HTTP 传输属性](./transports.md#_streamable_http_transport_properties)。
:::

### WebFlux 客户端 {#_webflux_client}

WebFlux starter 提供与标准 starter 类似的功能，但使用基于 WebFlux 的 Streamable-HTTP 和 SSE（已弃用）传输实现。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-client-webflux</artifactId>
</dependency>
```

## 配置属性 {#_configuration_properties}

### 通用属性 {#_common_properties}

通用属性以 `spring.ai.mcp.client` 为前缀：

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `enabled` | 启用/禁用 MCP 客户端 | `true` |
| `name` | MCP 客户端实例的名称 | `spring-ai-mcp-client` |
| `version` | MCP 客户端实例的版本 | `1.0.0` |
| `initialized` | 创建时是否初始化客户端 | `true` |
| `request-timeout` | MCP 客户端请求的超时持续时间 | `20s` |
| `type` | 客户端类型（SYNC 或 ASYNC）。所有客户端必须统一为同步或异步；不支持混用 | `SYNC` |
| `root-change-notification` | 为所有客户端启用/禁用根目录更改通知 | `true` |
| `toolcallback.enabled` | 启用/禁用 MCP 工具回调与 Spring AI 工具执行框架的集成 | `true` |

### MCP 注解属性 {#_mcp_annotations_properties}

MCP 客户端注解提供了一种声明式方式，使用 Java 注解实现 MCP 客户端处理程序。
客户端 mcp-annotations 属性以 `spring.ai.mcp.client.annotation-scanner` 为前缀：

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `enabled` | 启用/禁用 MCP 客户端注解的自动扫描 | `true` |

## 功能特性 {#_features}

### 同步/异步客户端类型 {#_syncasync_client_types}

该 starter 支持两种类型的客户端：

- 同步 - 默认客户端类型（`spring.ai.mcp.client.type=SYNC`），适用于具有阻塞操作的传统请求-响应模式

***注意：*** SYNC 客户端只会注册同步 MCP 注解方法。异步方法将被忽略。

- 异步 - 适用于具有非阻塞操作的响应式应用程序，使用 `spring.ai.mcp.client.type=ASYNC` 进行配置

***注意：*** ASYNC 客户端只会注册异步 MCP 注解方法。同步方法将被忽略。

这两种类型的工具均通过阻塞的 `ToolCallback` 契约进行解析和调用；对于新版连接，请参阅[阻塞调用](./modern.md#_blocking_calls)。

### 客户端作用域与会话边界 {#client-scope-and-session-boundaries}

本节适用于旧版连接。
新版连接没有会话，其 `client-scope` 属性决定由多少个客户端为其提供服务，请参阅[客户端作用域与标识](./modern.md#_client_scope_and_identity)。

自动配置的 `McpSyncClient` 和 `McpAsyncClient` bean 是应用程序作用域的单例。
每个配置的 MCP 服务器连接都会创建一个客户端 bean，并且该 bean 由应用程序服务的所有请求共享。

每个客户端代表一个 MCP 协议会话。
该会话在其整个生命周期中都与该客户端 bean 保持绑定，仅在服务器终止会话（HTTP 404）或客户端关闭时才会被替换。

::: warning
**MCP 会话并不是按用户隔离的边界。**

通过 `transportContextProvider(…)`、`McpSyncHttpClientRequestCustomizer` 或 `WebClient` 的 `ExchangeFilterFunction` 传递的针对每个请求的凭据，会按请求应用，并确实会携带着调用用户的身份到达服务器。
但它们底层的 MCP 协议会话仍由该客户端 bean 的所有调用者共享。
多用户应用程序应考虑以下几点：

- `initialize` 和 `tools/list` 交互只会发生一次，使用的是客户端连接时可用的任意身份，而不是稍后调用工具的用户的身份。
- 仅以 MCP 会话为键的任何服务端状态都会由该客户端 bean 的所有用户共享。
- 服务端发起的交互（例如采样 sampling 和引导式输入 elicitation）通过共享流到达，且不携带任何按用户的归属信息。

请勿在连接的任何一侧将 MCP 会话视为用户或租户边界。
:::

这是否重要取决于你所连接的 MCP 服务器。
如果连接的是无状态服务器，或者是有状态但根据提供的令牌对每个请求进行授权且不在会话中保留任何对用户有意义的状态的服务器，那么使用共享客户端是没有问题的。
在以下情况下，请考虑按用户或按租户使用独立会话：

- 服务器根据身份过滤 `tools/list`、资源或提示词，因为服务发现只运行一次，随后所有用户都只能看到第一个调用者的视图。
- 服务器在会话中保留了对用户有意义的状态，例如工作目录、订阅、分页游标或缓存的上下文。
- 你使用了采样或引导式输入，并且需要将这些服务端发起的请求归属于特定用户。
- 服务器按会话进行审计或速率限制，或者你的部署要求租户之间不能共享协议会话。
- 你无法验证第三方服务器如何处理其会话。

需要按用户或按租户使用独立 MCP 协议会话的应用程序必须自行管理该生命周期，为每个主体（principal）创建一个传输和客户端，并在该主体的工作完成时将其关闭。
自动配置的 bean 不适合这种场景，且 Spring AI 不提供按用户的客户端池化。
有关编程式客户端构建，请参阅[绕过 Spring AI 自动配置](../security.md#_working_around_spring_ai_autoconfiguration)。
这适用于旧版协议：新版连接没有会话，并可以通过 `client-scope=CUSTOM` 为每个用户保留一个客户端，请参阅[客户端作用域与标识](./modern.md#_client_scope_and_identity)。

### 客户端自定义 {#_client_customization}

自动配置通过回调接口提供了丰富的客户端规范（client spec）自定义功能。
这些 customizer 允许你配置 MCP 客户端行为的各个方面，从请求超时到事件处理和消息处理。

#### 自定义类型 {#_customization_types}

提供以下自定义选项：

- **请求配置** - 设置自定义请求超时时间
- [**自定义采样处理程序**](https://modelcontextprotocol.io/specification/2025-06-18/client/sampling) - 服务器通过客户端向大语言模型请求 LLM 采样（`completions` 或 `generations`）的标准方式。该流程允许客户端保持对模型访问、选择和权限的控制，同时使服务器能够利用 AI 功能——无需服务器 API 密钥。
- [**文件系统（Roots）访问**](https://modelcontextprotocol.io/specification/2025-06-18/client/roots) - 客户端向服务器公开文件系统根目录（`roots`）的标准方式。Roots 定义了服务器在文件系统内可以操作的边界，使其能够了解自己有权访问哪些目录和文件。服务器可以向支持该特性的客户端请求根目录列表，并在该列表发生变化时接收通知。
- [**引导式输入处理程序**](https://modelcontextprotocol.io/specification/2025-06-18/client/elicitation) - 服务器在交互过程中通过客户端向用户请求额外信息的标准方式。
- **事件处理程序** - 当发生特定服务器事件时收到通知的客户端处理程序：

  - 工具更改通知 - 当可用服务器工具列表发生变化时。
  - 资源更改通知 - 当可用服务器资源列表发生变化时。
  - 提示词更改通知 - 当可用服务器提示词列表发生变化时。
  - [**日志处理程序**](https://modelcontextprotocol.io/specification/2025-06-18/server/utilities/logging) - 服务器向客户端发送结构化日志消息的标准方式。
  - [**进度处理程序**](https://modelcontextprotocol.io/specification/2025-06-18/basic/utilities/progress) - 服务器向客户端发送结构化进度消息的标准方式。

客户端可以通过设置最低日志级别来控制日志详细程度

#### 客户端自定义示例 {#_client_customization_example}

你可以根据应用程序的需求，为同步客户端实现 `McpClientCustomizer<McpClient.SyncSpec>`，或为异步客户端实现 `McpClientCustomizer<McpClient.AsyncSpec>`。

::: code-group

```java [Sync]
@Component
public class CustomMcpSyncClientCustomizer implements McpClientCustomizer<McpClient.SyncSpec> {
    @Override
    public void customize(String serverConfigurationName, McpClient.SyncSpec spec) {

        // 自定义请求超时配置
        spec.requestTimeout(Duration.ofSeconds(30));

        // 设置此客户端可以访问的根 URI。
        spec.roots(roots);

        // 设置用于处理消息创建请求的自定义采样处理程序。
        spec.sampling((CreateMessageRequest messageRequest) -> {
            // 处理采样
            CreateMessageResult result = ...
            return result;
        });

        // 设置用于处理引导式输入请求的自定义处理程序。
        spec.elicitation((ElicitFormRequest request) -> {
          // 处理引导式输入
          return new ElicitResult(ElicitResult.Action.ACCEPT, Map.of("message", request.message()));
        });

        // 添加一个消费者，以便在收到进度通知时获得通知。
        spec.progressConsumer((ProgressNotification progress) -> {
         // 处理进度通知
        });

        // 添加一个消费者，以便在可用工具发生变化（例如添加或移除工具）时获得通知。
        spec.toolsChangeConsumer((List<McpSchema.Tool> tools) -> {
            // 处理工具变化
        });

        // 添加一个消费者，以便在可用资源发生变化（例如添加或移除资源）时获得通知。
        spec.resourcesChangeConsumer((List<McpSchema.Resource> resources) -> {
            // 处理资源变化
        });

        // 添加一个消费者，以便在可用提示词发生变化（例如添加或移除提示词）时获得通知。
        spec.promptsChangeConsumer((List<McpSchema.Prompt> prompts) -> {
            // 处理提示词变化
        });

        // 添加一个消费者，以便在从服务器接收到日志消息时获得通知。
        spec.loggingConsumer((McpSchema.LoggingMessageNotification log) -> {
            // 处理日志消息
        });
    }
}
```

```java [Async]
@Component
public class CustomMcpAsyncClientCustomizer implements McpClientCustomizer<McpClient.AsyncSpec> {
    @Override
    public void customize(String serverConfigurationName, McpClient.AsyncSpec spec) {
        // 自定义异步客户端配置
        spec.requestTimeout(Duration.ofSeconds(30));
    }
}
```

:::

`serverConfigurationName` 形参是应用该 customizer 并为其创建 MCP 客户端的服务器配置名称。

MCP 客户端自动配置会自动检测并应用在应用程序上下文中找到的任何 customizer。

## MCP 客户端注解 {#_mcp_client_annotations}

MCP Client Boot Starter 会自动检测并注册用于处理各种 MCP 客户端操作的注解方法：

- **@McpLogging** - 处理来自 MCP 服务器的日志消息通知
- **@McpSampling** - 处理来自 MCP 服务器针对 LLM 补全的采样请求
- **@McpElicitation** - 处理用于从用户收集额外信息的引导式输入请求
- **@McpProgress** - 处理长时间运行操作的进度通知
- **@McpToolListChanged** - 处理服务器工具列表发生变化时的通知
- **@McpResourceListChanged** - 处理服务器资源列表发生变化时的通知
- **@McpPromptListChanged** - 处理服务器提示词列表发生变化时的通知

使用示例：

```java
@Component
public class McpClientHandlers {

    @McpLogging(clients = "server1")
    public void handleLoggingMessage(LoggingMessageNotification notification) {
        System.out.println("Received log: " + notification.level() +
                          " - " + notification.data());
    }

    @McpSampling(clients = "server1")
    public CreateMessageResult handleSamplingRequest(CreateMessageRequest request) {
        // 处理请求并生成响应
        String response = generateLLMResponse(request);

        return CreateMessageResult.builder(Role.ASSISTANT, response, "gpt-5.4-mini")
            .build();
    }

    @McpProgress(clients = "server1")
    public void handleProgressNotification(ProgressNotification notification) {
        double percentage = notification.progress() * 100;
        System.out.println(String.format("Progress: %.2f%% - %s",
            percentage, notification.message()));
    }

    @McpToolListChanged(clients = "server1")
    public void handleToolListChanged(List<McpSchema.Tool> updatedTools) {
        System.out.println("Tool list updated: " + updatedTools.size() + " tools available");
        // 更新本地工具注册表
        toolRegistry.updateTools(updatedTools);
    }
}
```

这些注解同时支持同步和异步实现，并可以使用 `clients` 形参针对特定客户端进行配置：

```java
@McpLogging(clients = "server1")
public void handleServer1Logs(LoggingMessageNotification notification) {
    // 处理来自特定服务器的日志
    logToFile("server1.log", notification);
}

@McpSampling(clients = "server1")
public Mono<CreateMessageResult> handleAsyncSampling(CreateMessageRequest request) {
    return Mono.fromCallable(() -> {
        String response = generateLLMResponse(request);
        return CreateMessageResult.builder(Role.ASSISTANT, response, "gpt-5.4-mini")
            .build();
    }).subscribeOn(Schedulers.boundedElastic());
}
```

有关所有可用注解及其使用模式的详细信息，请参阅 [MCP 客户端注解](../annotations/client.md)文档。

## 使用示例 {#_usage_example}

将相应的 starter 依赖项添加到项目中，并在 `application.properties` 或 `application.yml` 中配置客户端：

```yaml
spring:
  ai:
    mcp:
      client:
        enabled: true
        name: my-mcp-client
        version: 1.0.0
        request-timeout: 30s
        type: SYNC  # 对于响应式应用程序可设为 ASYNC
        root-change-notification: false
        streamable-http:
          connections:
            server1:
              url: http://localhost:8080
            server2:
              url: http://otherserver:8081
              endpoint: /mcp
        stdio:
          connections:
            server3:
              command: /path/to/server
              args:
                - --port=8080
                - --mode=production
              env:
                API_KEY: your-api-key
                DEBUG: "true"
```

MCP 客户端 bean 将自动配置并可供注入：

```java
@Autowired
private List<McpSyncClient> mcpSyncClients;  // 用于同步客户端

// 或

@Autowired
private List<McpAsyncClient> mcpAsyncClients;  // 用于异步客户端
```

当启用工具回调时（默认行为），向所有 MCP 客户端注册的 MCP 工具将作为 `ToolCallbackProvider` 实例提供：

```java
@Autowired
private SyncMcpToolCallbackProvider toolCallbackProvider;
ToolCallback[] toolCallbacks = toolCallbackProvider.getToolCallbacks();
```

## 示例应用程序 {#_example_applications}

- [Brave Web Search Chatbot](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/web-search/brave-chatbot) - 使用 Model Context Protocol 与网络搜索服务器进行交互的聊天机器人。
- [Default MCP Client Starter](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/client-starter/starter-default-client) - 使用默认 `spring-ai-starter-mcp-client` MCP Client Boot Starter 的简单示例。
- [WebFlux MCP Client Starter](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/client-starter/starter-webflux-client) - 使用 `spring-ai-starter-mcp-client-webflux` MCP Client Boot Starter 的简单示例。
- [Modern MCP Client](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/modern-migration/modern-client-from-legacy) - 具有新版连接的同步客户端：客户端作用域、接收 `ToolContext` 的带注解引导式输入与进度处理程序、列表更改处理程序，以及与新版连接并存的旧版连接。
- [Asynchronous Modern MCP Client](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/modern-migration/modern-client-async) - 使用 `spring.ai.mcp.client.type=ASYNC` 的同一客户端：响应式处理程序、调用方身份以及响应式更改通知。
- [Migrating to the Modern Protocol](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/modern-migration) - 旧版和新版协议下的同一个工单应用程序，分别作为服务端和客户端，展示每次迁移中的变化。

## 附加资源 {#_additional_resources}

- [Spring AI 文档](https://docs.spring.io/spring-ai/reference/)
- [Model Context Protocol 规范](https://modelcontextprotocol.io/specification/latest)
- [Spring Boot 自动配置](https://docs.spring.io/spring-boot/docs/current/reference/html/features.html#features.developing-auto-configuration)

## 本节内容 {#_in_this_section}

- [客户端传输](./transports.md)
- [MCP 2026-07-28 连接](./modern.md)
- [MCP 工具回调](./tools.md)