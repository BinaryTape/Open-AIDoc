# MCP Client Boot Starter

Spring AI MCP (Model Context Protocol) Client Boot Starter 为 Spring Boot 应用程序中的 MCP 客户端功能提供自动配置。
它支持同步和异步客户端实现，并提供多种传输选项。

MCP Client Boot Starter 提供：

- 多个客户端实例的管理
- 自动客户端初始化（如果已启用）
- 支持多种命名传输（STDIO、HTTP/SSE 和 Streamable HTTP）
- 与 Spring AI 工具执行框架集成
- 工具筛选功能，支持有选择地包含/排除工具
- 可自定义的工具名称前缀生成，以避免命名冲突
- 完善的生命周期管理，在应用程序上下文关闭时自动清理资源
- 通过定制器实现可自定义的客户端创建

## Starter {#_starters}

### 标准 MCP 客户端 {#_standard_mcp_client}

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-client</artifactId>
</dependency>
```

标准 starter 可通过 `STDIO`（进程内）、`SSE`、`Streamable-HTTP` 和 `Stateless Streamable-HTTP` 传输同时连接到一个或多个 MCP 服务器。
SSE 和 Streamable-Http 传输使用基于 JDK HttpClient 的传输实现。
与 MCP 服务器的每个连接都会创建一个新的 MCP 客户端实例。
您可以选择 `SYNC`（同步）或 `ASYNC`（异步）MCP 客户端（注意：不能混用同步和异步客户端）。
对于生产环境部署，建议使用包含在 `spring-ai-starter-mcp-client-webflux` 中的基于 WebFlux 的 SSE 和 StreamableHttp 连接。

### WebFlux 客户端 {#_webflux_client}

WebFlux starter 提供与标准 starter 类似的功能，但使用基于 WebFlux 的 Streamable-Http、Stateless Streamable-Http 和 SSE 传输实现。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-client-webflux</artifactId>
</dependency>
```

## 配置属性 {#_configuration_properties}

### 通用属性 {#_common_properties}

通用属性的前缀为 `spring.ai.mcp.client`：

| 属性 | 说明 | 默认值 |
| --- | --- | --- |
| `enabled` | 启用/禁用 MCP 客户端 | `true` |
| `name` | MCP 客户端实例的名称 | `spring-ai-mcp-client` |
| `version` | MCP 客户端实例的版本 | `1.0.0` |
| `initialized` | 是否在创建时初始化客户端 | `true` |
| `request-timeout` | MCP 客户端请求的超时时长 | `20s` |
| `type` | 客户端类型（SYNC 或 ASYNC）。所有客户端必须全部为同步或全部为异步；不支持混用 | `SYNC` |
| `root-change-notification` | 为所有客户端启用/禁用根目录变更通知 | `true` |
| `toolcallback.enabled` | 启用/禁用 MCP 工具回调与 Spring AI 工具执行框架的集成 | `true` |

### MCP 注解属性 {#_mcp_annotations_properties}

MCP 客户端注解提供了一种使用 Java 注解实现 MCP 客户端处理程序的声明式方法。
客户端 mcp-annotations 属性的前缀为 `spring.ai.mcp.client.annotation-scanner`：

| 属性 | 说明 | 默认值 |
| --- | --- | --- |
| `enabled` | 启用/禁用 MCP 客户端注解自动扫描 | `true` |

### STDIO 传输属性 {#_stdio_transport_properties}

标准 I/O 传输的属性前缀为 `spring.ai.mcp.client.stdio`：

| 属性 | 说明 | 默认值 |
| --- | --- | --- |
| `servers-configuration` | 包含 JSON 格式 MCP 服务器配置的资源 | - |
| `connections` | 命名 stdio 连接配置的映射（Map） | - |
| `connections.[name].command` | 为 MCP 服务器执行的命令 | - |
| `connections.[name].args` | 命令实参列表 | - |
| `connections.[name].env` | 服务器进程的环境变量映射（Map） | - |

配置示例：

```yaml
spring:
  ai:
    mcp:
      client:
        stdio:
          root-change-notification: true
          connections:
            server1:
              command: /path/to/server
              args:
                - --port=8080
                - --mode=production
              env:
                API_KEY: your-api-key
                DEBUG: "true"
```

或者，您可以使用 [Claude Desktop 格式](https://modelcontextprotocol.io/quickstart/user) 通过外部 JSON 文件配置 stdio 连接：

```yaml
spring:
  ai:
    mcp:
      client:
        stdio:
          servers-configuration: classpath:mcp-servers.json
```

Claude Desktop 格式示例如下：

```json
{
  "mcpServers": {
    "filesystem": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-filesystem",
        "/Users/username/Desktop",
        "/Users/username/Downloads"
      ]
    }
  }
}
```

### Windows STDIO 配置 {#_windows_stdio_configuration}

::: warning
在 Windows 上，`npx`、`npm` 和 `node` 等命令是作为***批处理文件***（`.cmd`）实现的，而不是原生可执行文件。Java 的 `ProcessBuilder` 无法直接执行批处理文件，需要 `cmd.exe /c` 包装器。
:::

#### 为什么 Windows 需要特殊处理 {#_why_windows_needs_special_handling}

当 Java 的 `ProcessBuilder`（在内部被 `StdioClientTransport` 使用）尝试在 Windows 上生成进程时，它只能执行：

- 原生可执行文件（`.exe` 文件）
- `cmd.exe` 可用的系统命令

像 `npx.cmd`、`npm.cmd` 甚至 `python.cmd`（来自 Microsoft Store）这样的 Windows 批处理文件都需要 `cmd.exe` shell 才能执行。

#### 解决方案：cmd.exe 包装器 {#_solution_cmd_exe_wrapper}

使用 `cmd.exe /c` 包装批处理文件命令：

***Windows 配置：***

```json
{
  "mcpServers": {
    "filesystem": {
      "command": "cmd.exe",
      "args": [
        "/c",
        "npx",
        "-y",
        "@modelcontextprotocol/server-filesystem",
        "C:\\Users\\username\\Desktop"
      ]
    }
  }
}
```

***Linux/macOS 配置：***

```json
{
  "mcpServers": {
    "filesystem": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-filesystem",
        "/Users/username/Desktop"
      ]
    }
  }
}
```

#### 跨平台编程式配置 {#_cross_platform_programmatic_configuration}

对于需要在不同平台上运行且无需单独配置文件的应用程序，请在 Spring Boot 应用程序中使用操作系统检测：

```java
@Bean(destroyMethod = "close")
@ConditionalOnMissingBean(McpSyncClient.class)
public McpSyncClient mcpClient() {
    ServerParameters stdioParams;

    if (isWindows()) {
        // Windows：cmd.exe /c npx 方式
        var winArgs = new ArrayList<>(Arrays.asList(
            "/c", "npx", "-y", "@modelcontextprotocol/server-filesystem", "target"));
        stdioParams = ServerParameters.builder("cmd.exe")
                .args(winArgs)
                .build();
    } else {
        // Linux/Mac：直接使用 npx 方式
        stdioParams = ServerParameters.builder("npx")
                .args("-y", "@modelcontextprotocol/server-filesystem", "target")
                .build();
    }

    return McpClient.sync(new StdioClientTransport(stdioParams, McpJsonDefaults.getMapper()))
            .requestTimeout(Duration.ofSeconds(10))
            .build()
            .initialize();
}

private static boolean isWindows() {
    return System.getProperty("os.name").toLowerCase().contains("win");
}
```

::: info
当使用带有 `@Bean` 的编程式配置时，添加 `@ConditionalOnMissingBean(McpSyncClient.class)` 可避免与 JSON 文件的自动配置发生冲突。
:::

#### 路径注意事项 {#_path_considerations}

***相对路径***（推荐，可移植性更好）：

```json
{
  "command": "cmd.exe",
  "args": ["/c", "npx", "-y", "@modelcontextprotocol/server-filesystem", "target"]
}
```

MCP 服务器会根据应用程序的工作目录解析相对路径。

***绝对路径***（Windows 需要反斜杠或转义的正斜杠）：

```json
{
  "command": "cmd.exe",
  "args": ["/c", "npx", "-y", "@modelcontextprotocol/server-filesystem", "C:\\Users\\username\\project\\target"]
}
```

#### 需要 cmd.exe 的常见 Windows 批处理文件 {#_common_windows_batch_files_requiring_cmd_exe}

- `npx.cmd`、`npm.cmd` - Node 软件包管理器
- `python.cmd` - Python（Microsoft Store 安装版本）
- `pip.cmd` - Python 软件包管理器
- `mvn.cmd` - Maven 包装器
- `gradle.cmd` - Gradle 包装器
- 自定义 `.cmd` 或 `.bat` 脚本

#### 参考实现 {#_reference_implementation}

请参阅 [Spring AI Examples - Filesystem](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/filesystem)，获取可自动检测操作系统并相应配置客户端的完整跨平台 MCP 客户端实现。

### Streamable-HTTP 传输属性 {#_streamable_http_transport_properties}

用于连接 Streamable-HTTP 和 Stateless Streamable-HTTP MCP 服务器。
连接也可以使用 2026-07-28 协议修订版，请参阅 [MCP 2026-07-28（“现代”）连接](#mcp-modern-connections)。

Streamable-HTTP 传输的属性前缀为 `spring.ai.mcp.client.streamable-http`：

| 属性 | 说明 | 默认值 |
| --- | --- | --- |
| `connections` | 命名 Streamable-HTTP 连接配置的映射（Map） | - |
| `connections.[name].url` | 用于与 MCP 服务器进行 Streamable-Http 通信的基础 URL 端点 | - |
| `connections.[name].endpoint` | 连接使用的 streamable-http 端点（作为 URL 后缀） | `/mcp` |

配置示例：

```yaml
spring:
  ai:
    mcp:
      client:
        streamable-http:
          connections:
            server1:
              url: http://localhost:8080
            server2:
              url: http://otherserver:8081
              endpoint: /custom-sse
```

### SSE 传输属性 {#_sse_transport_properties}

Server-Sent Events (SSE) 传输的属性前缀为 `spring.ai.mcp.client.sse`：

| 属性 | 说明 | 默认值 |
| --- | --- | --- |
| `connections` | 命名 SSE 连接配置的映射（Map） | - |
| `connections.[name].url` | 用于与 MCP 服务器进行 SSE 通信的基础 URL 端点 | - |
| `connections.[name].sse-endpoint` | 连接使用的 SSE 端点（作为 URL 后缀） | `/sse` |

配置示例：

```yaml
spring:
  ai:
    mcp:
      client:
        sse:
          connections:
            # 使用默认 /sse 端点的简单配置
            server1:
              url: http://localhost:8080
            # 自定义 SSE 端点
            server2:
              url: http://otherserver:8081
              sse-endpoint: /custom-sse
            # 带有路径和令牌的复杂 URL（如 MCP Hub）
            mcp-hub:
              url: http://localhost:3000
              sse-endpoint: /mcp-hub/sse/cf9ec4527e3c4a2cbb149a85ea45ab01
            # 带有查询参数的 SSE 端点
            api-server:
              url: https://api.example.com
              sse-endpoint: /v1/mcp/events?token=abc123&format=json
```

#### URL 拆分准则 {#_url_splitting_guidelines}

拥有完整的 SSE URL 时，请将其拆分为基础 URL 和端点路径：

| 完整 URL | 配置 |
| --- | --- |
| `\http://localhost:3000/mcp-hub/sse/token123` | `url: [localhost:3000`](http://localhost:3000`)<br> `sse-endpoint: /mcp-hub/sse/token123` |
| `\https://api.service.com/v2/events?key=secret` | `url: [api.service.com`](https://api.service.com`)<br> `sse-endpoint: /v2/events?key=secret` |
| `\http://localhost:8080/sse` | `url: [localhost:8080`](http://localhost:8080`)<br> `sse-endpoint: /sse`（或省略以使用默认值） |

#### 排查 SSE 连接故障 {#_troubleshooting_sse_connections}

**404 Not Found 错误：**

- 验证 URL 拆分：确保基础 `url` 仅包含协议方案（scheme）、主机和端口
- 检查 `sse-endpoint` 是否以 `/` 开头，并包含完整路径和查询参数
- 直接在浏览器或 curl 中测试完整 URL，以确认其可访问

## 功能特性 {#_features}

### 同步/异步客户端类型 {#_syncasync_client_types}

该 starter 支持两种类型的客户端：

- 同步 - 默认客户端类型（`spring.ai.mcp.client.type=SYNC`），适用于具有阻塞操作的传统请求-响应模式

***注意：*** SYNC 客户端将仅注册同步 MCP 注解方法。异步方法将被忽略。

- 异步 - 适用于具有非阻塞操作的响应式应用程序，使用 `spring.ai.mcp.client.type=ASYNC` 配置

***注意：*** ASYNC 客户端将仅注册异步 MCP 注解方法。同步方法将被忽略。

这两种类型的工具均通过阻塞式 `ToolCallback` 协定进行解析和调用；对于现代连接，请参阅[阻塞调用](#_blocking_calls)。

### 客户端作用域与会话边界 {#client-scope-and-session-boundaries}

自动配置的 `McpSyncClient` 和 `McpAsyncClient` bean 是应用程序作用域的单例。
每个配置的 MCP 服务器连接都会创建一个客户端 bean，该 bean 由应用程序服务的所有请求共享。

每个客户端代表一个 MCP 协议会话。
该会话在其整个生命周期中始终保持挂载在客户端 bean 上，只有当服务器终止会话（HTTP 404）或客户端关闭时才会被替换。

::: warning
**MCP 会话并不是按用户隔离的边界。**

通过 `transportContextProvider(…)`、`McpSyncHttpClientRequestCustomizer` 或 `WebClient` 的 `ExchangeFilterFunction` 传递的按请求凭据会按请求应用，并确实携带调用用户的身份到达服务器。
但其底层的 MCP 协议会话仍然由该客户端 bean 的所有调用方共享。
多用户应用程序应考虑以下几点：

- `initialize` 和 `tools/list` 交互只发生一次，使用的是客户端连接时可用的任何身份，而不是稍后调用工具的用户的身份。
- 仅以 MCP 会话为键的任何服务端状态都由该客户端 bean 的所有用户共享。
- 服务器发起的交互（例如采样和引导质询）通过共享流到达，不携带针对特定用户的属性。

不要在连接的任何一端将 MCP 会话视为用户边界或租户边界。
:::

这是否重要取决于您连接的 MCP 服务器。
对于无状态服务器，以及根据所提供的令牌对每个请求进行鉴权且不在会话中保留任何对用户有意义状态的有状态服务器，共享客户端都没有问题。
在以下情况下，请考虑为每个用户或每个租户使用单独的会话：

- 服务器按身份筛选 `tools/list`、资源或提示词，因为发现过程只运行一次，随后所有用户看到的都是第一个调用方的视图。
- 服务器在会话中保留对用户有意义的状态，例如工作目录、订阅、分页游标或缓存的上下文。
- 您使用了采样或引导质询，并且需要将这些服务器发起的请求归属于特定用户。
- 服务器按会话进行审计或速率限制，或者您的部署环境要求租户之间不得共享协议会话。
- 您无法确认第三方服务器如何处理其会话。

需要为每个用户或每个租户使用单独 MCP 协议会话的应用程序必须自行管理该生命周期，为每个主体（principal）创建一个传输和客户端，并在该主体的工作完成时将其关闭。
自动配置的 bean 不适合这种场景，且 Spring AI 不提供按用户的客户端池化。
有关编程式客户端构建，请参阅[绕过 Spring AI 自动配置](./mcp-security.md#_working_around_spring_ai_autoconfiguration)。
这适用于旧版协议：现代连接没有会话，可以通过 `client-scope=CUSTOM` 为每个用户保留一个客户端，请参阅[客户端作用域与身份](#_client_scope_and_identity)。

### 客户端定制 {#_client_customization}

自动配置通过回调接口提供了丰富的客户端规范定制功能。这些定制器允许您配置 MCP 客户端行为的各个方面，从请求超时到事件处理和消息处理。

#### 定制类型 {#_customization_types}

提供以下定制选项：

- **请求配置** - 设置自定义请求超时
- [**自定义采样处理程序**](https://modelcontextprotocol.io/specification/2025-06-18/client/sampling) - 服务器通过客户端向 LLM 请求采样（`completions` 或 `generations`）的标准化方式。此流程允许客户端保持对模型访问、选择和权限的控制，同时使服务器能够利用 AI 功能——无需服务器 API 密钥。
- [**文件系统（Roots）访问**](https://modelcontextprotocol.io/specification/2025-06-18/client/roots) - 客户端向服务器公开文件系统根目录（`roots`）的标准化方式。
  Roots 定义了服务器在文件系统中可以操作的边界，使它们能够了解自己有权访问哪些目录和文件。
  服务器可以从支持的客户端请求根目录列表，并在该列表发生变化时接收通知。
- [**引导质询处理程序**](https://modelcontextprotocol.io/specification/2025-06-18/client/elicitation) - 服务器在交互过程中通过客户端向用户请求补充信息的标准化方式。
- **事件处理程序** - 当发生特定服务器事件时接收通知的客户端处理程序：

  - 工具变更通知 - 当可用服务器工具的列表发生变化时
  - 资源变更通知 - 当可用服务器资源的列表发生变化时
  - 提示词变更通知 - 当可用服务器提示词的列表发生变化时
  - [**日志记录处理程序**](https://modelcontextprotocol.io/specification/2025-06-18/server/utilities/logging) - 服务器向客户端发送结构化日志消息的标准化方式。
  - [**进度处理程序**](https://modelcontextprotocol.io/specification/2025-06-18/basic/utilities/progress) - 服务器向客户端发送结构化进度消息的标准化方式。

客户端可以通过设置最低日志级别来控制日志详细程度

#### 客户端定制示例 {#_client_customization_example}

您可以根据应用程序的需求，针对同步客户端实现 `McpCustomizer<McpClient.SyncSpec>`，或针对异步客户端实现 `McpCustomizer<McpClient.AsyncSpec>`。

::: code-group

```java [Sync]
@Component
public class CustomMcpSyncClientCustomizer implements McpClientCustomizer<McpClient.SyncSpec> {
    @Override
    public void customize(String serverConfigurationName, McpClient.SyncSpec spec) {

        // 定制请求超时配置
        spec.requestTimeout(Duration.ofSeconds(30));

        // 设置此客户端可以访问的根 URI。
        spec.roots(roots);

        // 设置用于处理消息创建请求的自定义采样处理程序。
        spec.sampling((CreateMessageRequest messageRequest) -> {
            // 处理采样
            CreateMessageResult result = ...
            return result;
        });

        // 设置用于处理引导质询请求的自定义引导质询处理程序。
        spec.elicitation((ElicitRequest request) -> {
          // 处理引导质询
          return new ElicitResult(ElicitResult.Action.ACCEPT, Map.of("message", request.message()));
        });

        // 添加一个消费者，以便在收到进度通知时得到通知。
        spec.progressConsumer((ProgressNotification progress) -> {
         // 处理进度通知
        });

        // 添加一个消费者，以便在可用工具发生变化（如添加或移除工具）时得到通知。
        spec.toolsChangeConsumer((List<McpSchema.Tool> tools) -> {
            // 处理工具变更
        });

        // 添加一个消费者，以便在可用资源发生变化（如添加或移除资源）时得到通知。
        spec.resourcesChangeConsumer((List<McpSchema.Resource> resources) -> {
            // 处理资源变更
        });

        // 添加一个消费者，以便在可用提示词发生变化（如添加或移除提示词）时得到通知。
        spec.promptsChangeConsumer((List<McpSchema.Prompt> prompts) -> {
            // 处理提示词变更
        });

        // 添加一个消费者，以便在从服务器收到日志记录消息时得到通知。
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
        // 定制异步客户端配置
        spec.requestTimeout(Duration.ofSeconds(30));
    }
}
```

:::

`serverConfigurationName` 形参是正在应用定制器并为其创建 MCP 客户端的服务器配置的名称。

MCP 客户端自动配置会自动检测并应用在应用程序上下文中找到的所有定制器。

### 传输支持 {#_transport_support}

自动配置支持多种传输类型：

- 标准 I/O (Stdio)（由 `spring-ai-starter-mcp-client` 和 `spring-ai-starter-mcp-client-webflux` 激活）
- (HttpClient) HTTP/SSE 和 Streamable-HTTP（由 `spring-ai-starter-mcp-client` 激活）
- (WebFlux) HTTP/SSE 和 Streamable-HTTP（由 `spring-ai-starter-mcp-client-webflux` 激活）

### 工具筛选 {#_tool_filtering}

MCP Client Boot Starter 支持通过 `McpToolFilter` 接口筛选已发现的工具。这允许您根据自定义标准（例如 MCP 连接信息或工具属性）有选择地包含或排除工具。

要实现工具筛选，请创建一个实现 `McpToolFilter` 接口的 bean：

```java
@Component
public class CustomMcpToolFilter implements McpToolFilter {

    @Override
    public boolean test(McpConnectionInfo connectionInfo, McpSchema.Tool tool) {
        // 基于连接信息和工具属性的筛选逻辑
        // 返回 true 以包含该工具，返回 false 则排除它

        // 示例：排除来自特定客户端的工具
        if (connectionInfo.clientInfo().name().equals("restricted-client")) {
            return false;
        }

        // 示例：仅包含具有特定名称的工具
        if (tool.name().startsWith("allowed_")) {
            return true;
        }

        // 示例：根据工具描述或其他属性进行筛选
        if (tool.description() != null &&
            tool.description().contains("experimental")) {
            return false;
        }

        return true; // 默认包含所有其他工具
    }
}
```

`McpConnectionInfo` 记录类提供对以下内容的访问：

- `clientCapabilities` - MCP 客户端的功能特性
- `clientInfo` - 有关 MCP 客户端的信息（名称和版本）
- `initializeResult` - 来自 MCP 服务器的初始化结果

筛选器会自动被检测并应用于同步和异步 MCP 工具回调提供程序。
如果未提供自定义筛选器，则默认包含所有发现的工具。

注意：在应用程序上下文中只能定义一个 `McpToolFilter` bean。
如果需要多个筛选器，请将它们组合成一个复合筛选器实现。

### 工具名称前缀生成 {#mcp-tool-name-prefix-generation}

MCP Client Boot Starter 支持通过 `McpToolNamePrefixGenerator` 接口自定义工具名称前缀的生成。通过向工具名称添加唯一前缀，此功能有助于在集成来自多个 MCP 服务器的工具时避免命名冲突。

默认情况下，如果未提供自定义 `McpToolNamePrefixGenerator` bean，starter 会使用 `DefaultMcpToolNamePrefixGenerator`，它可确保跨所有 MCP 客户端连接的工具名称具有唯一性。默认生成器具有以下特点：

- 跟踪所有现有连接和工具名称以确保唯一性
- 通过将非字母数字字符替换为下划线来格式化工具名称（例如，`my-tool` 变为 `my_tool`）
- 当检测到跨不同连接存在重复的工具名称时，添加计数器前缀（例如，`alt_1_toolName`、`alt_2_toolName`）
- 线程安全并保持幂等性 - 相同的（客户端、服务器、工具）组合始终获得相同的唯一名称
- 确保最终名称不超过 64 个字符（必要时从开头截断）

例如：
* 工具 `search` 首次出现 → `search`
* 来自不同连接的工具 `search` 第二次出现 → `alt_1_search`
* 带有特殊字符的工具 `my-special-tool` → `my_special_tool`

您可以通过提供自己的实现来自定义此行为：

```java
@Component
public class CustomToolNamePrefixGenerator implements McpToolNamePrefixGenerator {

    @Override
    public String prefixedToolName(McpConnectionInfo connectionInfo, Tool tool) {
        // 生成带前缀工具名称的自定义逻辑

        // 示例：使用服务器名称和版本作为前缀
        String serverName = connectionInfo.initializeResult().serverInfo().name();
        String serverVersion = connectionInfo.initializeResult().serverInfo().version();
        return serverName + "_v" + serverVersion.replace(".", "_") + "_" + tool.name();
    }
}
```

`McpConnectionInfo` 记录类提供有关 MCP 连接的全面信息：

- `clientCapabilities` - MCP 客户端的功能特性
- `clientInfo` - 有关 MCP 客户端的信息（名称、标题和版本）
- `initializeResult` - 来自 MCP 服务器的初始化结果，包括服务器信息

#### 内置前缀生成器 {#_built_in_prefix_generators}

该框架提供了几个内置的前缀生成器：

- `DefaultMcpToolNamePrefixGenerator` - 通过跟踪重复项并在需要时添加计数器前缀来确保唯一的工具名称（如果未提供自定义 bean，则默认使用）
- `McpToolNamePrefixGenerator.noPrefix()` - 返回不带任何前缀的工具名称（如果多个服务器提供具有相同名称的工具，可能会导致冲突）

要完全禁用前缀并使用原始工具名称（如果使用多个 MCP 服务器，则不推荐），请将无前缀生成器注册为 bean：

```java
@Configuration
public class McpConfiguration {

    @Bean
    public McpToolNamePrefixGenerator mcpToolNamePrefixGenerator() {
        return McpToolNamePrefixGenerator.noPrefix();
    }
}
```

通过 Spring 的 `ObjectProvider` 机制，前缀生成器会自动被检测并应用于同步和异步 MCP 工具回调提供程序。
如果未提供自定义生成器 bean，则会自动使用 `DefaultMcpToolNamePrefixGenerator`。

::: warning
当在多个 MCP 服务器中使用 `McpToolNamePrefixGenerator.noPrefix()` 时，重复的工具名称将导致 `IllegalStateException`。默认的 `DefaultMcpToolNamePrefixGenerator` 通过自动向重复的工具名称添加唯一前缀来防止这种情况。
:::

::: info
此生成器仅在 MCP 连接之间消除重复名称；它对本地 `@Tool` 方法不可见。
有关本地/远程冲突的情况以及哪些调用路径能够有效防止冲突，请参阅[组合本地和 MCP 工具](../tools.md#combining-local-and-mcp-tools)。
:::

### 工具上下文到 MCP 元数据转换器 {#_tool_context_to_mcp_meta_converter}

MCP Client Boot Starter 支持通过 `ToolContextToMcpMetaConverter` 接口自定义将 Spring AI 的 [ToolContext](../tools.md#tool-context) 转换为 MCP 工具调用元数据。
此功能允许您将额外的上下文信息（例如用户 ID、机密令牌）作为元数据与 LLM 生成的调用实参一起传递。

例如，您可以在工具上下文中将 MCP `progressToken` 传递给您的 [MCP 进度流程](https://modelcontextprotocol.io/specification/2025-06-18/basic/utilities/progress#progress-flow)，以跟踪长时间运行操作的进度：

```java
ChatModel chatModel = ...

String response = ChatClient.create(chatModel)
        .prompt("Tell me more about the customer with ID 42")
        .toolContext(Map.of("progressToken", "my-progress-token"))
        .call()
        .content();
```

默认情况下，如果未提供自定义转换器 bean，starter 会使用 `ToolContextToMcpMetaConverter.defaultConverter()`，它会：

- 过滤掉 MCP 交互键（`McpToolUtils.TOOL_CONTEXT_MCP_EXCHANGE_KEY`）
- 过滤掉值为 null 的条目
- 将所有其他上下文条目作为元数据透传

您可以通过提供自己的实现来自定义此行为：

```java
@Component
public class CustomToolContextToMcpMetaConverter implements ToolContextToMcpMetaConverter {

    @Override
    public Map<String, Object> convert(ToolContext toolContext) {
        if (toolContext == null || toolContext.getContext() == null) {
            return Map.of();
        }

        // 将工具上下文转换为 MCP 元数据的自定义逻辑
        Map<String, Object> metadata = new HashMap<>();

        // 示例：向所有键添加自定义前缀
        for (Map.Entry<String, Object> entry : toolContext.getContext().entrySet()) {
            if (entry.getValue() != null) {
                metadata.put("app_" + entry.getKey(), entry.getValue());
            }
        }

        // 示例：添加附加元数据
        metadata.put("timestamp", System.currentTimeMillis());
        metadata.put("source", "spring-ai");

        return metadata;
    }
}
```

#### 内置转换器 {#_built_in_converters}

该框架提供了内置转换器：

- `ToolContextToMcpMetaConverter.defaultConverter()` - 过滤掉 MCP 交互键和 null 值（如果未提供自定义 bean，则默认使用）
- `ToolContextToMcpMetaConverter.noOp()` - 返回一个空映射，实际上禁用了上下文到元数据的转换

若要完全禁用上下文到元数据的转换：

```java
@Configuration
public class McpConfiguration {

    @Bean
    public ToolContextToMcpMetaConverter toolContextToMcpMetaConverter() {
        return ToolContextToMcpMetaConverter.noOp();
    }
}
```

通过 Spring 的 `ObjectProvider` 机制，转换器会自动被检测并应用于同步和异步 MCP 工具回调。
如果未提供自定义转换器 bean，则会自动使用默认转换器。

### 禁用 MCP ToolCallback 自动配置 {#_disable_the_mcp_toolcallback_auto_configuration}

MCP ToolCallback 自动配置默认处于启用状态，但可以通过 `spring.ai.mcp.client.toolcallback.enabled=false` 属性将其禁用。

禁用后，将不会根据可用的 MCP 工具创建 `ToolCallbackProvider` bean。

## MCP 2026-07-28（“现代”）连接 {#mcp-modern-connections}

Streamable-HTTP 连接可以使用 [2026-07-28 MCP 规范修订版](https://modelcontextprotocol.io/specification/2026-07-28)（即“现代”协议），该协议是无状态的，没有 `initialize` 握手过程。
当连接的 `protocol` 属性为 `MODERN` 时，该连接即为现代连接；没有该属性的连接则保持在旧版协议上。
旧版和现代连接可以在同一个应用程序中同时使用，自动配置的 `SyncMcpToolCallbackProvider` bean 会返回两者的工具。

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

现代客户端创建时无需联系服务器，因此 `spring.ai.mcp.client.initialized` 并不适用，且在启动时不会向现代服务器发送任何内容，除非连接设置了 `listen=true`，请参阅[变更通知](#_change_notifications)。
现代连接在两个客户端 starter 中均使用 MCP Java SDK 的 JDK `HttpClient` 传输。
本节中提到的客户端和传输类型（例如 `McpClient`、`McpSyncClient`、`McpAsyncClient` 和 `McpHttpRequestCustomizer`）均属于 `io.modelcontextprotocol.modern.client` 包及其 `transport` 子包，而不是同名的旧版类。
有关服务器端的信息，请参阅 [MCP 2026-07-28（“现代”）服务器](./mcp-modern-server-boot-starter-docs.md)。

::: info
现代连接需要 MCP Java SDK `2.2.0` 系列或更高版本。
它们可与这两种客户端类型配合使用。
以下各节介绍默认的同步类型；对于 `spring.ai.mcp.client.type=ASYNC`，请参阅[异步客户端类型](#_asynchronous_client_type)。
:::

### 现代连接属性 {#_modern_connection_properties}

| 属性 | 说明 | 默认值 |
| --- | --- | --- |
| `spring.ai.mcp.client.streamable-http.connections.[name].protocol` | 连接所使用的协议：`LEGACY` 或 `MODERN`。 | `LEGACY` |
| `spring.ai.mcp.client.streamable-http.connections.[name].client-scope` | 有多少个客户端服务于现代连接。`PER_REQUEST` 在每次解析工具时创建一个客户端，`ChatClient` 对每个请求都会执行一次此操作。`SHARED` 在启动时创建一个客户端，适用于以单一身份调用服务器的应用程序。`CUSTOM` 允许应用程序的 `SyncModernMcpClientScope` bean（`type=ASYNC` 时为 `AsyncModernMcpClientScope`）为每个请求选择客户端，例如为每个用户选择一个客户端。 | `PER_REQUEST` |
| `spring.ai.mcp.client.streamable-http.connections.[name].listen` | 是否保持与现代连接服务器的侦听流打开，以便一旦服务器报告其工具发生变更，就立即丢弃保留的工具列表。请参阅[变更通知](#_change_notifications)。 | `false` |
| `spring.ai.mcp.client.request-timeout` | 与服务器单次交互的超时时间，从发送请求到其响应到达。旧版客户端使用相同的属性。 | `20s` |
| `spring.ai.mcp.client.modern.call-timeout` | 整个调用的超时时间，包括每次交互和每次等待输入。 | - |
| `spring.ai.mcp.client.modern.unreachable-cool-down` | 无法访问的服务器在再次被查询工具之前静置的时长。在此期间，其工具将被忽略，而其他连接的工具仍保持可用。当连接失败、请求超时、响应丢失或服务器返回 `5xx`、`408` 或 `429` 状态时，服务器被计为不可访问。任何其他故障（例如 `401`、`403` 或 `404` 状态）都会直接抛出给调用方，以便应用程序可以提示用户重新登录或修复配置。设置为 0 表示在每个请求上都会查询服务器。它也是已结束的侦听流重新打开之前的最长暂停时间，但至少为 1 秒，请参阅[变更通知](#_change_notifications)。 | `30s` |

现代连接的 `endpoint` 会追加到其 `url` 之后，且 `url` 中的路径会保留：`http://host/api` 加上 `/mcp` 得到 `http://host/api/mcp`。
`url` 中的查询参数仍保留在端点之后：`http://host/api?tenant=a` 得到 `http://host/api/mcp?tenant=a`。

::: info
旧版 JDK `HttpClient` 传输改为根据 `url` 解析端点，因此在旧版中完整地址可以直接作为 `url`（例如没有 `endpoint` 的 `https://host/mcp`）。
对于 `protocol=MODERN`，该连接会将其请求发送到 `https://host/mcp/mcp`，并且在启动时会为此记录一条警告。
将此类连接更改为现代协议时，请将 `url` 设置为 `https://host`。
:::

### 客户端作用域与身份 {#_client_scope_and_identity}

现代客户端代表单个调用方。
它的创建开销很低，因为它不保存会话，并且一个连接的所有客户端共享一个传输。
连接的 `client-scope` 决定了有多少个客户端为其提供服务：

- `PER_REQUEST`（默认值）在每次解析连接的工具时都会创建一个客户端。
  `ChatClient` 对每个请求都会解析一次工具，因此每个请求都会获得自己的客户端，并且该请求的工具回调会通过该客户端调用服务器。
- `SHARED` 在应用程序启动时创建一个客户端，并将其用于所有请求。
  当应用程序以单一身份（例如服务帐户）调用服务器时，请使用此模式。
- `CUSTOM` 向应用程序的 `SyncModernMcpClientScope` bean（`type=ASYNC` 时为 `AsyncModernMcpClientScope`）请求获取每个请求的客户端。
  使用它以您自己的方式保留客户端，例如为每个用户保留一个客户端，请参阅[自定义客户端作用域](#_custom_client_scope)。

旧版客户端始终是共享的，请参阅[客户端作用域与会话边界](#client-scope-and-session-boundaries)。

::: warning
请向 `ChatClient` 注册提供程序，而不是注册其返回的回调：`ChatClient.builder(chatModel).defaultToolCallbacks(toolCallbackProvider)`。
从 `getToolCallbacks()` 获取一次的回调（例如在创建 bean 时）会始终绑定到那一次调用的客户端上。
:::

调用方的身份分两步到达服务器。
`McpClientCustomizer<McpClient.SyncBuilder>` bean 设置客户端的 `transportContextProvider`，该提供程序提供每次调用的 `McpTransportContext`。
`McpHttpRequestCustomizer` bean 会被添加到每个现代连接的传输中，并将该上下文转换为 HTTP 标头：

```java
@Bean
McpClientCustomizer<McpClient.SyncBuilder> callerCustomizer() {
    return (connectionName, builder) -> {
        // 在构建客户端时运行：在 PER_REQUEST 模式下每个请求运行一次，
        // 在解析工具的线程上运行。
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

如果定义了 `McpHttpAuthorizationErrorHandler` bean，它将决定是否重新发送返回 `401` 或 `403` 的请求。
如果没有该 bean，此类响应将导致调用失败。
如果这是对工具列表请求的响应，它会导致 `getToolCallbacks()` 失败，以便应用程序可以提示用户重新登录。

::: warning
不要在服务器返回不同结果的调用方之间共享客户端。
共享客户端可能会保留第一个调用方收到的工具列表，并将其返回给随后的每个调用方。

使用 `client-scope=SHARED` 时，客户端定制器仅在启动时运行一次。
因此，共享客户端的 `transportContextProvider` 必须在每次调用时读取调用方，而不能像上面的示例那样捕获调用方。
:::

::: warning
不要使用 `spring.ai.mcp.server.expose-mcp-client-tools=true` 从同一应用程序的 MCP 服务器重新公开现代连接的工具。
服务器在启动时会获取一次工具回调，这发生在任何请求之外。
因此，列出这些工具时没有任何调用方身份，回调将始终绑定到该单次解析的客户端。

随后服务器的每个调用方都会看到下游服务器未向任何调用方公开的工具，并且调用工具时也不代表任何调用方。
如果客户端定制器在没有调用方时提供了应用程序的凭据（例如服务帐户的凭据），则会将该凭据借给服务器的每个调用方。

要为您自己服务器的调用方调用现代服务器的工具，请如上所述，在您自己的工具方法中为每个请求的调用方解析它们。
:::

#### 流式响应 {#_streaming_responses}

使用 `ChatClient.stream()` 时，工具是在调用 `stream()` 的线程上解析的，而模型的工具调用则在稍后在 Reactor 调度器线程上运行。
绑定到调用线程的值（例如安全上下文）在该调度器线程上是不可见的。

上面的定制器是安全的。
它在构建客户端时在调用线程上读取调用方，并且工具回调会将该客户端传递给执行工具的线程。

在每次调用时读取线程绑定值的 `transportContextProvider` 在调度器线程上看不到调用方。
这适用于从线程获取调用方的每个 `SHARED` 连接。
此类应用程序必须自行将调用方传递到工具执行线程。

#### 自定义客户端作用域 {#_custom_client_scope}

两种内置作用域都不会为每个调用方保留 `private` 工具列表：`PER_REQUEST` 不保留任何内容，而 `SHARED` 对所有调用方使用同一个客户端。
具有 `client-scope=CUSTOM` 的连接会将客户端的选择交由 `SyncModernMcpClientScope` bean 处理。
该 bean 会接收连接和一个构建新客户端的工厂，新客户端的配置与该连接的每个客户端相同：包含超时设置、注解处理程序和客户端定制器。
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

用户的客户端在其 `ttlMs` 内保留该用户的 `private` 列表，因此工具是为每个用户列出一次，而不是为每个请求列出一次。
每次解析连接的工具时，都会在解析它们的线程上调用该作用域，并且该请求的工具回调会通过其返回的客户端调用服务器。
如果连接设置了 `client-scope=CUSTOM` 且未定义 `SyncModernMcpClientScope` bean（`type=ASYNC` 时为 `AsyncModernMcpClientScope`），则启动将失败。
作用域必须返回工厂构建的客户端，可以是新客户端，也可以是早期调用中保留的客户端。

编写作用域时请牢记以下几点：

- **连接：** 一个作用域 bean 服务于所有设置了 `client-scope=CUSTOM` 的连接。
  请按示例中键的方式为每个连接分别保留客户端。
  为另一个连接构建的客户端会将其请求发送到该连接的服务器，因此会被拒绝并抛出 `IllegalStateException`。
- **客户端数量：** 作用域决定保留多少个客户端以及保留多长时间。
  客户端不持有必须释放的资源，因此不再需要的客户端直接丢弃即可。
  对于随用户增长的注册表应予以限制，例如使用可移除空闲条目的缓存。
- **凭据：** 保留的客户端生命周期长于构建它的请求。
  客户端定制器可以在构建客户端时捕获调用方是谁（如上面的 `callerCustomizer`），但不能捕获会过期的凭据。
  在每次调用时读取该调用方的当前令牌，如上面的 `accessTokenCustomizer` 所示。
- **变更的工具：** 当侦听流丢弃连接的列表时，该连接的每个客户端都会在下次列出工具时向服务器发起请求。
  工具回调提供程序的 `invalidateCache()` 和 `McpToolsChangedEvent` 仅适用于旧版客户端，不会丢弃现代连接的列表。
- **应用程序工作：** 不会针对侦听流或列表变更方法之前的列表请求调用该作用域。
  它们使用自己的客户端，该客户端是在任何请求之外使用相同工厂构建的，因此在没有调用方时绝不会向作用域请求客户端。

### 工具列表 {#_tool_listings}

现代连接的工具在请求解析其工具时列出，并读取列表的所有分页。
服务器通过随列表发送的 `ttlMs` 和 `cacheScope` 来决定列表是否可以保留以供后续请求使用：

| 来自服务器的列表 | `PER_REQUEST` 连接 | `SHARED` 连接 |
| --- | --- | --- |
| `ttlMs` 为 0 | 每个请求重新列出。 | 每个请求重新列出。 |
| `ttlMs` 大于 0，`cacheScope` 为 `public` | 保留 `ttlMs` 指定的时长，并用于所有请求。 | 保留 `ttlMs` 指定的时长，并用于所有请求。 |
| `ttlMs` 大于 0，`cacheScope` 为 `private` | 每个请求重新列出，因为列表可能因调用方而异。 | 由共享客户端保留 `ttlMs` 指定的时长。 |

具有 `client-scope=CUSTOM` 的连接的行为取决于其客户端类似的作用域：保留的客户端（例如为某个用户保留）会像共享客户端一样保留 `private` 列表 `ttlMs` 指定的时长，而为单个请求构建的客户端则不保留任何内容。

保留的列表仅能节省 `tools/list` 请求。
工具调用始终通过发起调用的请求的客户端发送到服务器。
服务器工具的变更在保留列表的 `ttlMs` 过期后变得可见；如果连接侦听其服务器的变更，则立即可见，请参阅[变更通知](#_change_notifications)。

::: tip
除非另有配置，否则 Spring AI 现代服务器会发送为 0 的 `ttlMs` 和 `private` 的 `cacheScope`，因此默认情况下其工具会针对每个请求进行列出。
如果服务器向每个调用方提供相同的工具，请在服务器上同时设置 `spring.ai.mcp.server.modern.list-ttl` 和 `spring.ai.mcp.server.modern.list-cache-scope=PUBLIC`，请参阅[其配置属性](./mcp-modern-server-boot-starter-docs.md#_configuration_properties)。
:::

::: info
`PER_REQUEST` 连接无法保留 `private` 列表，即使服务器通过大于 0 的 `ttlMs` 允许这样做也是如此。
系统会为此类连接记录一次 `INFO` 消息。
如果应用程序以单一身份调用服务器，请为连接设置 `client-scope=SHARED`。
若要为每个用户保留列表，请设置 `client-scope=CUSTOM`，请参阅[自定义客户端作用域](#_custom_client_scope)。
:::

### 变更通知 {#_change_notifications}

现代服务器在侦听流（客户端保持打开的长生命周期请求）上报告其工具的变更。
设置了 `listen=true` 的连接具有这样的流，一旦服务器报告其工具发生变更，该连接保留的工具列表就会被丢弃：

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

该流在应用程序启动后打开，无需等待服务器。
无法访问或不支持侦听流的服务器不会导致启动失败。
已结束或无法打开的流将在 1 秒后重新打开。
如果再次失败，后续的每次尝试都将等待上一次等待时间的两倍，直到达到 `spring.ai.mcp.client.modern.unreachable-cool-down` 时间。
一旦流保持连接达到该时间，暂停时长将重新重置。
因此，短暂的中断会很快恢复，而对于持续不可用或不支持侦听流的服务器，其重试频率不会高于其工具列表轮询的频率。
每当建立流或已建立的流结束时，保留的列表都会被丢弃，因为可能会有未报告的变更。
无法建立的流不会影响保留的列表。
无论是否有流，列表的 `ttlMs` 都是变更可能未被察觉的最长时间。

没有设置 `listen=true` 的连接不会打开流，并且在启动时不会向其服务器发送任何内容。
侦听仅对保留工具列表的连接有意义：具有公共列表的连接、具有 `client-scope=SHARED` 的连接或具有保留其客户端的 `CUSTOM` 作用域的连接。
该属性适用于通过属性配置的现代连接。
对于设置了该属性的旧版连接将记录一条警告，并且应用程序作为 `NamedModernClientMcpTransport` bean 提供的连接不会进行侦听。

应用程序可以通过 `SyncModernMcpChangeListener` bean 自行接收变更事件：

```java
@Bean
SyncModernMcpChangeListener toolChangeLogger() {
    return (connection, event) -> logger.info("The server of {} reported {}", connection.name(), event);
}
```

它还可以自行定义 `SyncModernMcpChangeSubscriber` bean，以选择哪些连接拥有侦听流。

::: warning
侦听流属于应用程序，而不属于调用方。
它是在任何请求之外由其专用的客户端或（在 `client-scope=SHARED` 模式下）由共享客户端打开的，因此 `transportContextProvider` 和 `McpHttpRequestCustomizer` bean 无法为其获取调用方。
服务器必须允许使用应用程序的凭据（或无需凭据）接受该流。
读取调用方（例如从安全上下文中）的客户端定制器必须能够应对没有调用方的情况。
:::

在[MCP 客户端注解](#_mcp_client_annotations)中描述的 `@McpToolListChanged`、`@McpPromptListChanged` 和 `@McpResourceListChanged` 方法会针对设置了 `listen=true` 的现代连接被调用。
如果某个方法希望接收相关通知，该流还会侦听提示词和资源列表的变更。
指定了未设置 `listen=true` 的现代连接的方法不会被调用，并在启动时记录一条警告。
返回 `Mono` 的方法也是如此，因为同步客户端类型仅调用同步方法。
异步客户端类型则改为调用响应式方法，请参阅[响应式变更通知](#_reactive_change_notifications)。

```java
@McpToolListChanged(clients = { "billing", "tickets" })
public void toolsChanged(List<McpSchema.Tool> tools) {
    logger.info("The server now has {} tools", tools.size());
}
```

单个方法可以为两种协议的连接提供服务，并且它可以接收任一协议的架构类型的列表。
由于现代服务器报告的变更不携带列表，因此会首先列出工具、提示词或资源。
它们是为应用程序列出的，正如侦听流是为它打开的一样：对每个调用方返回不同响应的服务器将在没有调用方的情况下被查询。
方法架构类型不接受的工具、提示词或资源（例如旧版类型中没有名称的资源）将从列表中排除并记录日志。

这些方法在两种情况下被调用：

- **报告变更：** 服务器报告其工具、提示词或资源列表发生了变更。
- **流重新建立：** 某个流此前已结束并重新建立了一个新流。
  服务器在此期间执行的操作未被报告（例如当它携带其他工具重启时），因此将使用当前列表调用这些方法。

它们不会在连接的第一个流上被调用，也不会在无法访问服务器时被调用。
方法在工具回调提供程序丢弃其保留列表之后被调用，因此当向提供程序请求新工具时，它会获取到最新工具。

::: info
如果应用程序定义了 `SyncModernMcpChangeSubscriber` bean，则会针对该订阅者的连接调用这些方法，并且由订阅者决定流是否侦听提示词和资源：请参阅其 `connection(connection, promptsChanged, resourcesChanged)` 构建器方法。
:::

### 工具名称与筛选 {#_tool_names_and_filtering}

现代连接的工具命名格式为 `<connection>_<tool>`，例如 `tickets` 连接的 `search` 工具命名为 `tickets_search`。
工具名称中不允许的字符将被移除，连字符将变为下划线。
超过 64 个字符的名称会保留以连接名称开头的头部，并以派生自连接名称和工具名称的 8 个字符结尾，从而使两个长名称保持不同。
定义一个 `McpModernToolNamePrefixGenerator` bean 来采用不同的方式命名工具：

```java
@Bean
McpModernToolNamePrefixGenerator modernToolNames() {
    return McpModernToolNamePrefixGenerator.noPrefix();
}
```

在旧版和现代工具放在一起时，如果有两个工具最终具有相同的名称，则工具解析将失败并抛出 `IllegalStateException`。

`McpModernToolFilter` bean 决定公开现代连接的哪些工具。
它接收连接（包含其名称）以及工具：

```java
@Bean
McpModernToolFilter modernToolFilter() {
    return (connection, tool) -> !(connection.name().equals("tickets") && tool.name().startsWith("admin_"));
}
```

在[工具筛选](#_tool_filtering)和[工具名称前缀生成](#mcp-tool-name-prefix-generation)中描述的 `McpToolFilter` 和 `McpToolNamePrefixGenerator` bean 采用的是旧版协议类型，不适用于现代连接：

- 定义了 `McpToolFilter` bean 且具有现代连接的应用程序必须同时定义 `McpModernToolFilter` bean，否则将无法启动。
  `McpModernToolFilter.acceptAll()` 公开所有工具。
- 自定义 `McpToolNamePrefixGenerator` bean 如果没有对应的 `McpModernToolNamePrefixGenerator` bean，将记录一条警告，并且现代工具将保持其 `<connection>_<tool>` 名称。

请各定义一个 `McpModernToolFilter` bean 和一个 `McpModernToolNamePrefixGenerator` bean。
同一种类型的多个 bean 将导致启动失败，除非其中一个被标记为 `@Primary`，以确保筛选器绝不会在无感知的情况下被遗漏。

`ToolContextToMcpMetaConverter` bean 适用于这两种协议。
对于现代工具调用，`progressToken` 条目以及键以 `io.modelcontextprotocol/` 开头的条目将被排除，因为客户端会自行设置它们。

### 引导质询与进度处理程序 {#_elicitation_and_progress_handlers}

在 [MCP 客户端注解](#_mcp_client_annotations) 中描述的 `@McpElicitation` 和 `@McpProgress` 方法也适用于现代连接。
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
请求或通知将转换为该方法接收的类型，并且该方法的回答将转换回来，但有两点限制：

- 接收旧版类型的方法可以响应现代连接的表单引导请求，但不能响应其 URL 引导请求，因为旧版 `ElicitUrlRequest` 需要一个现代协议中不存在的 `elicitationId`。
  要响应现代连接的 URL 请求，请接收现代的 `ElicitUrlRequest` 或现代的 `ElicitRequest`。
- 旧版 `ElicitResult` 的 `_meta` 不会发送到现代服务器，因为后者的结果中没有该字段。

一个连接可以针对表单请求配置一个 `@McpElicitation` 方法，并针对 URL 请求配置另一个方法，例如一个接收 `ElicitFormRequest` 的方法和一个接收现代 `ElicitUrlRequest` 的方法。
接收通用 `ElicitRequest` 的方法代表这两种请求，因此它必须是其命名的连接中唯一的引导质询方法。
旧版连接会声明其方法所接受的请求种类：表单引导质询，以及当其某个方法仅接受 URL 请求时的 URL 引导质询。

现代客户端会声明其具备处理程序的引导质询模式，并且仅在拥有进度处理程序时才向服务器请求进度。
因此，对于没有表单引导处理程序（由 `@McpElicitation` 方法或客户端定制器设置）的连接，需要表单引导的服务器工具将被拒绝。

在现代连接上，引导质询不是来自服务器的请求。
服务器用其所需的输入响应工具调用，客户端调用处理程序，并携带答案重新发送工具调用。
引导质询处理程序在调用工具的线程上运行，而进度处理程序在另一个线程上运行。

处理程序方法可以额外接收所服务工具调用的 `ToolContext` 作为形参。
对于现代连接，处理程序是针对每个工具调用设置的，因此该方法可以知道请求属于哪个调用，从而知道属于哪个用户：

```java
@McpElicitation(clients = "tickets")
public ElicitResult confirm(ElicitFormRequest request, ToolContext toolContext) {
    String user = (String) toolContext.getContext().get("user");
    boolean confirmed = askUser(user, request.message());
    return confirmed ? ElicitResult.accept(Map.of("confirmed", true)) : ElicitResult.decline();
}
```

应用程序随请求一起提供工具上下文，例如 `chatClient.prompt(…).toolContext(Map.of("user", userName))`。
这在流式响应中也同样适用，在流式响应中处理程序并不在请求的线程上运行。
当请求不属于 Spring AI 发起的工具调用时，`ToolContext` 为 `null`：例如旧版连接（其引导请求和进度通知未与工具调用绑定），以及应用程序直接使用的现代客户端。

::: warning
除非 `ToolContextToMcpMetaConverter` bean 另行决定，否则 `ToolContext` 的条目也会在工具调用的 `_meta` 中发送到服务器。
如果工具上下文包含服务器不得查看的数据，请定义一个 `ToolContextToMcpMetaConverter.noOp()` bean，请参阅[工具上下文到 MCP 元数据转换器](#_tool_context_to_mcp_meta_converter)。
:::

对于连接的工具调用，命名该连接的注解方法优先于由 `McpClientCustomizer<McpClient.SyncBuilder>` bean 设置的处理程序。
对于没有注解方法命名的连接，请在定制器中设置 `formElicitation(…)`、`urlElicitation(…)` 或 `progress(…)`。

`SyncModernMcpToolCallCustomizer` bean 可以使用每次调用的 `ToolContext` 定制现代连接的每个工具调用。
此类 bean 按其顺序在为调用设置了注解处理程序之后应用，因此它们可以替换单次调用的处理程序，或设置依赖于调用的其他任何内容（如超时）：

```java
@Bean
SyncModernMcpToolCallCustomizer reportTimeout() {
    return (connection, toolSpec, toolContext) -> connection.name().equals("reports")
            ? toolSpec.roundTimeout(Duration.ofMinutes(5)) : toolSpec;
}
```

命名了现代连接但无法为其提供服务的处理程序方法将在启动时通过警告进行报告，例如仅接收旧版 `ElicitUrlRequest` 的 `@McpElicitation` 方法，或非同步的处理程序方法。

::: info
现代连接不会调用 `@McpSampling` 和 `@McpLogging` 方法，并在启动时为它们记录一条警告。
现代客户端既不支持采样也不支持日志记录。
有关 `@McpToolListChanged`、`@McpPromptListChanged` 和 `@McpResourceListChanged` 方法，请参阅[变更通知](#_change_notifications)。
:::

### 异步客户端类型 {#_asynchronous_client_type}

当设置 `spring.ai.mcp.client.type=ASYNC` 时，现代连接将使用 MCP Java SDK 的异步客户端，并且 `AsyncMcpToolCallbackProvider` bean 会在返回旧版客户端工具的同时返回其工具。
连接属性相同：`protocol`、`client-scope`、`listen` 以及全局 `spring.ai.mcp.client.modern` 属性。

工具仍然通过 `ToolCallback` 协定进行解析和调用，该协定会阻塞直到结果返回，请参阅[阻塞调用](#_blocking_calls)。

定制连接的 bean 具有对应的异步形式：

| 同步类型 | 异步类型 | 用途 |
| --- | --- | --- |
| `McpClientCustomizer<McpClient.SyncBuilder>` | `McpClientCustomizer<McpClient.AsyncBuilder>` | 定制每个客户端。 |
| `SyncModernMcpClientScope` | `AsyncModernMcpClientScope` | 为具有 `client-scope=CUSTOM` 的连接选择请求的客户端。 |
| `SyncModernMcpToolCallCustomizer` | `AsyncModernMcpToolCallCustomizer` | 定制每个工具调用。 |
| 客户端的 `transportContextProvider` | `AsyncModernMcpTransportContextProvider` | 提供请求的调用方。 |
| `SyncModernMcpChangeListener` | `AsyncModernMcpChangeListener` | 接收服务器报告的变更。 |
| `SyncModernMcpChangeSubscriber` | `AsyncModernMcpChangeSubscriber` | 保持侦听流打开。 |

`McpModernToolFilter`、`McpModernToolNamePrefixGenerator` 和 `McpHttpRequestCustomizer` bean 适用于这两种类型。

#### 身份 {#_identity}

异步客户端不持有调用方。
它从 Reactor 上下文中读取每个请求的调用方，而解析工具是没有 Reactor 上下文的阻塞调用。
定义一个 `AsyncModernMcpTransportContextProvider` bean 来提供调用方：

```java
@Bean
AsyncModernMcpTransportContextProvider callerProvider() {
    // 在解析工具时，在解析它们的线程上调用。
    return connection -> McpTransportContext.create(Map.of("user", CurrentUser.name()));
}
```

每次解析连接的工具时都会询问该 bean，`ChatClient` 对每个请求都会执行一次此操作。
它返回的上下文随工具列表一起传递，该请求的工具回调会保留它，因此稍后或在另一个线程上运行的工具仍然代表该调用方进行调用。
`McpHttpRequestCustomizer` bean 将上下文转换为 HTTP 标头，与同步类型的处理方式相同。

该 bean 是调用方的唯一来源，因此列表和工具调用始终代表同一个调用方发出。
如果没有该 bean，或者当它返回 `McpTransportContext.EMPTY` 时，两者都会在没有调用方的情况下发出。

::: info
Chat 调用的 Reactor 上下文中的 `McpTransportContext` 不会被使用。
它可能属于其他人（例如同一应用程序的 MCP 服务器正在服务的请求），绝不能传递给另一台服务器。
:::

::: warning
对于向不同调用方返回不同响应的服务器，请勿将该 bean 与 `client-scope=SHARED` 组合使用。
无论调用方是谁，共享客户端都会为其所有请求保留一个 `private` 工具列表，启动时会针对此组合记录警告。
请使用 `PER_REQUEST`，或者使用带有为每个调用方保留客户端的 `AsyncModernMcpClientScope` 的 `CUSTOM`。
:::

#### 响应式处理程序 {#_reactive_handlers}

如[引导质询与进度处理程序](#_elicitation_and_progress_handlers)中所述，`@McpElicitation` 和 `@McpProgress` 方法也为异步现代连接提供服务。
在异步客户端类型下，它们是响应式方法：引导质询方法返回其结果的 `Mono`，而进度方法返回 `Mono<Void>`。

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

该示例接收旧版架构类型（`io.modelcontextprotocol.spec.McpSchema`，`StructuredElicitResult` 使用该类型），因此它仅响应表单请求。
方法可以接收任一协议的架构类型，并且与同步方法一样，可以选择性地接收其所服务工具调用的 `ToolContext`。
在异步类型下，连接拥有一个引导质询方法；接收现代 `ElicitRequest` 的方法可以同时响应表单和 URL 请求。
命名了异步现代连接但无法为其提供服务的方法（例如同步方法）将在启动时通过警告进行报告。

#### 响应式变更通知 {#_reactive_change_notifications}

如[变更通知](#_change_notifications)中所述，设置了 `listen=true` 的连接在异步类型下同样会保持一个侦听流打开。
当服务器报告变更时，工具回调提供程序会丢弃保留的工具列表，并使用服务器的条目调用响应式 `@McpToolListChanged`、`@McpPromptListChanged` 和 `@McpResourceListChanged` 方法：

```java
@McpToolListChanged(clients = "tickets")
public Mono<Void> toolsChanged(List<McpSchema.Tool> tools) {
    return Mono.fromRunnable(() -> logger.info("The tickets server now has {} tools", tools.size()));
}
```

列表变更方法返回 `Mono<Void>`，并可以接收任一协议架构类型的列表。

应用程序可以通过 `AsyncModernMcpChangeListener` bean 自行接收变更，其方法返回一个在侦听器完成时完成的 `Mono`：

```java
@Bean
AsyncModernMcpChangeListener toolChangeLogger() {
    return (connection, event) -> Mono.fromRunnable(() -> logger.info("{} reported {}", connection.name(), event));
}
```

侦听器和方法会依次被通知，并且连接的报告按到达顺序通知：当所有侦听器处理完前一个报告后，才会通知下一个报告。
侦听器不得阻塞。
永不完成的 `Mono` 会阻塞其连接后续报告的处理（包括丢弃其保留的工具列表），因此请为可能挂起的调用设置超时。

这里的侦听流同样属于应用程序：不会为其向 `AsyncModernMcpTransportContextProvider` bean 请求信息，列表变更方法的条目也是在没有调用方的情况下列出的。
命名了异步现代连接的同步列表变更方法不会被调用，并在启动时记录警告。

### 阻塞调用 {#_blocking_calls}

解析现代连接的工具需要从服务器列出它们，无论在哪种客户端类型下，`ToolCallbackProvider` 协定都使这成为一个阻塞调用。
因此，它必须在允许阻塞的线程上发生。
在非阻塞线程（例如 WebFlux 应用程序的事件循环）上，它将失败并抛出指出连接和线程的 `IllegalStateException`。

`ChatClient` 在调用启动时解析工具，因此请在允许阻塞的线程上启动它：

```java
Flux<String> answer = Flux.defer(() -> chatClient.prompt(question).stream().content())
    .subscribeOn(Schedulers.boundedElastic());
```

提供程序保留的列表（在 `cacheScope=PUBLIC` 下保留 `ttlMs` 时长）不需要发送请求，也不需要阻塞调用。
对于同步客户端类型，生命周期长于请求的客户端保留的列表也是如此（在 `client-scope=SHARED` 或保留其客户端的 `CUSTOM` 作用域下）。
工具调用本身在 Spring AI 执行工具的线程上运行，这些线程允许阻塞。

自行执行工具的应用程序也必须在允许阻塞的线程上执行。
对于异步客户端类型，非阻塞线程上的工具调用在向服务器发送任何内容之前就会失败并抛出 `IllegalStateException`。
该故障不是工具错误，因此不会要求模型重试。

### 连接超时 {#_connect_timeout}

建立连接的时间受传输的连接超时限制，不受 `spring.ai.mcp.client.request-timeout` 限制。
它在 MCP Java SDK 中默认为 10 秒。
没有针对它的配置属性。
请使用接收连接名称的 `McpClientCustomizer<HttpClientMcpTransport.Builder>` bean 进行设置：

```java
@Bean
McpClientCustomizer<HttpClientMcpTransport.Builder> connectTimeoutCustomizer() {
    return (name, builder) -> builder.connectTimeout(Duration.ofSeconds(2));
}
```

连接超时决定了请求针对主机未响应的服务器等待多长时间。
解析工具的第一个请求将等待达到连接超时，然后服务器将在 `unreachable-cool-down` 时间内被置之不理。
较短的连接超时可以缩短第一次等待的时间。

::: info
请在传输构建器上设置连接超时。
通过 `customizeClient(…)` 或 `clientBuilder(…)` 在 JDK `HttpClient` 构建器上设置的连接超时会被传输的值替换。
:::

### STDIO 及其他传输 {#_stdio_and_other_transports}

`spring.ai.mcp.client.stdio` 属性仅创建旧版客户端。
要通过其他传输访问现代服务器，请定义一个 `List<NamedModernClientMcpTransport>` bean。
列表中的每个传输都将成为一个现代连接，并且同一个 `SyncMcpToolCallbackProvider` bean（`type=ASYNC` 时为 `AsyncMcpToolCallbackProvider`）会返回其工具。
连接为每个请求提供一个客户端，除非通过属性配置的连接具有相同的名称：此时该传输将采用该连接的 `client-scope`。

以下示例使用 MCP Java SDK 的 `StdioMcpClientTransport` 将现代服务器作为进程运行：

```java
@Bean
StdioMcpClientTransport filesTransport() {
    ServerParameters parameters = ServerParameters.builder("java")
        .args("-jar", "files-mcp-server.jar")
        .build();
    return StdioMcpClientTransport.builder(parameters).start();
}

@Bean
List<NamedModernClientMcpTransport> modernStdioTransports(StdioMcpClientTransport filesTransport) {
    return List.of(new NamedModernClientMcpTransport("files", filesTransport));
}
```

`start()` 会在创建 bean 时生成服务器进程。
客户端不拥有其传输，因此传输本身是一个独立的 bean。
Spring 会在应用程序上下文关闭时将其关闭，从而结束服务器进程。

## MCP 客户端注解 {#_mcp_client_annotations}

MCP Client Boot Starter 会自动检测并注册用于处理各种 MCP 客户端操作的注解方法：

- **@McpLogging** - 处理来自 MCP 服务器的日志记录消息通知
- **@McpSampling** - 处理来自 MCP 服务器针对 LLM 补全的采样请求
- **@McpElicitation** - 处理用于从用户收集更多信息的引导质询请求
- **@McpProgress** - 处理长时间运行操作的进度通知
- **@McpToolListChanged** - 当服务器的工具列表发生变更时处理通知
- **@McpResourceListChanged** - 当服务器的资源列表发生变更时处理通知
- **@McpPromptListChanged** - 当服务器的提示词列表发生变更时处理通知

用法示例：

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

        return CreateMessageResult.builder(Role.ASSISTANT, response, "gpt-4")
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
        return CreateMessageResult.builder(Role.ASSISTANT, response, "gpt-4")
            .build();
    }).subscribeOn(Schedulers.boundedElastic());
}
```

有关所有可用注解及其使用模式的详细信息，请参阅 [MCP 客户端注解](./mcp-annotations-client.md) 文档。

## 使用示例 {#_usage_example}

将相应的 starter 依赖项添加到您的项目中，并在 `application.properties` 或 `application.yml` 中配置客户端：

```yaml
spring:
  ai:
    mcp:
      client:
        enabled: true
        name: my-mcp-client
        version: 1.0.0
        request-timeout: 30s
        type: SYNC  # 对于响应式应用程序可设置为 ASYNC
        sse:
          connections:
            server1:
              url: http://localhost:8080
            server2:
              url: http://otherserver:8081
        streamable-http:
          connections:
            server3:
              url: http://localhost:8083
              endpoint: /mcp
        stdio:
          root-change-notification: false
          connections:
            server1:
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

// 或者

@Autowired
private List<McpAsyncClient> mcpAsyncClients;  // 用于异步客户端
```

当启用工具回调时（默认行为），在所有 MCP 客户端中注册的 MCP 工具将作为 `ToolCallbackProvider` 实例提供：

```java
@Autowired
private SyncMcpToolCallbackProvider toolCallbackProvider;
ToolCallback[] toolCallbacks = toolCallbackProvider.getToolCallbacks();
```

## 示例应用程序 {#_example_applications}

- [Brave Web 搜索聊天机器人](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/web-search/brave-chatbot) - 使用模型上下文协议与 Web 搜索服务器进行交互的聊天机器人。
- [默认 MCP 客户端 Starter](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/client-starter/starter-default-client) - 使用默认 `spring-ai-starter-mcp-client` MCP Client Boot Starter 的简单示例。
- [WebFlux MCP 客户端 Starter](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/client-starter/starter-webflux-client) - 使用 `spring-ai-starter-mcp-client-webflux` MCP Client Boot Starter 的简单示例。
- [现代 MCP 客户端](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/modern-migration/modern-client-from-legacy) - 具有现代连接的同步客户端：客户端作用域、接收 `ToolContext` 的注解引导质询和进度处理程序、列表变更处理程序，以及与现代连接并存的旧版连接。
- [异步现代 MCP 客户端](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/modern-migration/modern-client-async) - 设置了 `spring.ai.mcp.client.type=ASYNC` 的相同客户端：响应式处理程序、调用方身份和响应式变更通知。
- [迁移到现代协议](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/modern-migration) - 在旧版和现代协议上的相同工单应用程序（包含服务器和客户端），展示了每次迁移中的变化。

## 其他资源 {#_additional_resources}

- [Spring AI 文档](https://docs.spring.io/spring-ai/reference/)
- [模型上下文协议规范](https://modelcontextprotocol.github.io/specification/)
- [Spring Boot 自动配置](https://docs.spring.io/spring-boot/docs/current/reference/html/features.html#features.developing-auto-configuration)