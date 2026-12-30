# MCP 客户端传输

## 传输支持 {#_transport_support}

自动配置支持多种传输类型：

- 标准 I/O (Stdio)（由 `spring-ai-starter-mcp-client` 和 `spring-ai-starter-mcp-client-webflux` 激活）
- (HttpClient) Streamable-HTTP 和 SSE（由 `spring-ai-starter-mcp-client` 激活）
- (WebFlux) Streamable-HTTP 和 SSE（由 `spring-ai-starter-mcp-client-webflux` 激活）

使用 STDIO 时，客户端将服务器作为子进程启动，并通过标准输入和输出与其交换消息。
SSE 传输已被弃用，请参阅 [SSE 传输属性](#_sse_transport_properties)。

## Stdio 传输属性 {#_stdio_transport_properties}

标准 I/O 传输的属性以前缀 `spring.ai.mcp.client.stdio` 开头：

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `servers-configuration` | 包含 JSON 格式的 MCP 服务器配置的资源 | - |
| `connections` | 命名 stdio 连接配置的映射 | - |
| `connections.[name].command` | 为 MCP 服务器执行的命令 | - |
| `connections.[name].args` | 命令参数列表 | - |
| `connections.[name].env` | 服务器进程的环境变量映射 | - |
| `connections.[name].protocol` | 连接所采用的协议：`LEGACY` 或 `MODERN`。有关现代协议以及现代连接的 `client-scope` 与 `listen` 属性，请参阅 [STDIO 连接](./modern.md#mcp-modern-stdio-connections)。 | `LEGACY` |

配置示例：

```yaml
spring:
  ai:
    mcp:
      client:
        stdio:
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

或者，你也可以使用 [Claude Desktop 格式](https://modelcontextprotocol.io/quickstart/user) 通过外部 JSON 文件配置 stdio 连接：

```yaml
spring:
  ai:
    mcp:
      client:
        stdio:
          servers-configuration: classpath:mcp-servers.json
```

Claude Desktop 格式如下所示：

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

## Windows STDIO 配置 {#_windows_stdio_configuration}

::: warning
在 Windows 上，诸如 `npx`、`npm` 和 `node` 等命令是以***批处理文件***（`.cmd`）的形式实现的，而非原生可执行文件。
Java 的 `ProcessBuilder` 无法直接执行批处理文件，需要 `cmd.exe /c` 包装器。
:::

### 为什么 Windows 需要特殊处理 {#_why_windows_needs_special_handling}

当 Java 的 `ProcessBuilder`（在 `StdioClientTransport` 内部使用）尝试在 Windows 上生成进程时，它只能执行：

- 原生可执行文件（`.exe` 文件）
- 可供 `cmd.exe` 使用的系统命令

像 `npx.cmd`、`npm.cmd`，甚至 `python.cmd`（来自 Microsoft Store）这样的 Windows 批处理文件都需要 `cmd.exe` shell 来执行它们。

### 解决方案：cmd.exe 包装器 {#_solution_cmd_exe_wrapper}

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

### 跨平台编程式配置 {#_cross_platform_programmatic_configuration}

对于需要在跨平台运行且不使用单独配置文件的应用程序，请在 Spring Boot 应用程序中使用操作系统检测：

```java
@Bean(destroyMethod = "close")
@ConditionalOnMissingBean(McpSyncClient.class)
public McpSyncClient mcpClient() {
    ServerParameters stdioParams;

    if (isWindows()) {
        // Windows: cmd.exe /c npx approach
        var winArgs = new ArrayList<>(Arrays.asList(
            "/c", "npx", "-y", "@modelcontextprotocol/server-filesystem", "target"));
        stdioParams = ServerParameters.builder("cmd.exe")
                .args(winArgs)
                .build();
    } else {
        // Linux/Mac: direct npx approach
        stdioParams = ServerParameters.builder("npx")
                .args("-y", "@modelcontextprotocol/server-filesystem", "target")
                .build();
    }

    McpSyncClient client = McpClient.sync(new StdioClientTransport(stdioParams, McpJsonDefaults.getMapper()))
            .requestTimeout(Duration.ofSeconds(10))
            .build();
    client.initialize();
    return client;
}

private static boolean isWindows() {
    return System.getProperty("os.name").toLowerCase().contains("win");
}
```

::: info
当使用带有 `@Bean` 的编程式配置时，请添加 `@ConditionalOnMissingBean(McpSyncClient.class)` 以避免与来自 JSON 文件的自动配置发生冲突。
:::

### 路径注意事项 {#_path_considerations}

***相对路径***（推荐，利于可移植性）：

```json
{
  "command": "cmd.exe",
  "args": ["/c", "npx", "-y", "@modelcontextprotocol/server-filesystem", "target"]
}
```

MCP 服务器根据应用程序的工作目录解析相对路径。

***绝对路径***（Windows 需要反斜杠或转义的正斜杠）：

```json
{
  "command": "cmd.exe",
  "args": ["/c", "npx", "-y", "@modelcontextprotocol/server-filesystem", "C:\\Users\\username\\project\\target"]
}
```

### 需要 cmd.exe 的常见 Windows 批处理文件 {#_common_windows_batch_files_requiring_cmd_exe}

- `npx.cmd`、`npm.cmd` - Node 软件包管理器
- `python.cmd` - Python（Microsoft Store 安装版）
- `pip.cmd` - Python 软件包管理器
- `mvn.cmd` - Maven 包装器
- `gradle.cmd` - Gradle 包装器
- 自定义 `.cmd` 或 `.bat` 脚本

### 参考实现 {#_reference_implementation}

请参阅 [Spring AI Examples - Filesystem](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/filesystem)，查看能够自动检测操作系统并正确配置客户端的完整跨平台 MCP 客户端实现。

## Streamable-HTTP 传输属性 {#_streamable_http_transport_properties}

用于连接到 Streamable-HTTP 和无状态 Streamable-HTTP MCP 服务器。
连接也可以使用 2026-07-28 协议修订版本，请参阅 [MCP 2026-07-28（“Modern”）连接](./modern.md)。

Streamable-HTTP 传输的属性以前缀 `spring.ai.mcp.client.streamable-http` 开头：

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `connections` | 命名 Streamable-HTTP 连接配置的映射 | - |
| `connections.[name].url` | 与 MCP 服务器进行 Streamable-Http 通信的基础 URL 端点 | - |
| `connections.[name].endpoint` | 用于该连接的 streamable-http 端点（作为 URL 后缀） | `/mcp` |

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

## SSE 传输属性 {#_sse_transport_properties}

::: warning
客户端 SSE 传输及其 `spring.ai.mcp.client.sse` 属性自 Spring AI 2.0.0 起已弃用，并将在未来版本中移除。
请改用 [Streamable-HTTP](#_streamable_http_transport_properties) 连接。
:::

Server-Sent Events (SSE) 传输的属性以前缀 `spring.ai.mcp.client.sse` 开头：

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `connections` | 命名 SSE 连接配置的映射 | - |
| `connections.[name].url` | 与 MCP 服务器进行 SSE 通信的基础 URL 端点 | - |
| `connections.[name].sse-endpoint` | 用于该连接的 sse 端点（作为 URL 后缀） | `/sse` |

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
            # 包含路径和令牌的复杂 URL（如 MCP Hub）
            mcp-hub:
              url: http://localhost:3000
              sse-endpoint: /mcp-hub/sse/cf9ec4527e3c4a2cbb149a85ea45ab01
            # 带查询参数的 SSE 端点
            api-server:
              url: https://api.example.com
              sse-endpoint: /v1/mcp/events?token=abc123&format=json
```

### URL 拆分准则 {#_url_splitting_guidelines}

当你拥有完整的 SSE URL 时，请将其拆分为基础 URL 和端点路径：

| 完整 URL | 配置 |
| --- | --- |
| `\http://localhost:3000/mcp-hub/sse/token123` | `url: [localhost:3000`](http://localhost:3000`)<br> `sse-endpoint: /mcp-hub/sse/token123` |
| `\https://api.service.com/v2/events?key=secret` | `url: [api.service.com`](https://api.service.com`)<br> `sse-endpoint: /v2/events?key=secret` |
| `\http://localhost:8080/sse` | `url: [localhost:8080`](http://localhost:8080`)<br> `sse-endpoint: /sse`（或者省略使用默认值） |

### SSE 连接故障排除 {#_troubleshooting_sse_connections}

**404 Not Found 错误：**

- 验证 URL 拆分：确保基础 `url` 仅包含协议方案（scheme）、主机和端口
- 检查 `sse-endpoint` 是否以 `/` 开头，并包含完整路径和查询参数
- 直接在浏览器或 curl 中测试完整 URL，以确认其可访问性