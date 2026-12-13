# MCP Server Boot Starter

[模型上下文协议 (Model Context Protocol, MCP) 服务器](https://modelcontextprotocol.io/docs/learn/server-concepts)是通过标准化协议接口向 AI 应用程序公开特定功能的程序。
每个服务器都针对特定领域提供专注的功能支持。

Spring AI MCP Server Boot Starter 为在 Spring Boot 应用程序中设置 [MCP 服务器](https://modelcontextprotocol.io/docs/learn/server-concepts)提供了自动配置。
它们能够将 MCP 服务器功能与 Spring Boot 的自动配置系统无缝集成。

MCP Server Boot Starter 提供：

- MCP 服务器组件的自动配置，包括工具（tools）、资源（resources）和提示词（prompts）
- 支持不同的 MCP 协议版本，包括 STDIO、SSE、Streamable-HTTP 以及无状态服务器
- 同时支持同步和异步操作模式
- 多种传输层选项
- 灵活的工具、资源与提示词规范定义
- 变更通知功能
- [基于注解的服务器开发](./mcp-annotations-server.md)，支持自动 Bean 扫描和注册

::: warning
基于 HTTP 的服务器传输（SSE、Streamable-HTTP 和 Stateless）默认会暴露一个未经身份验证的 JSON-RPC 端点。
这些 starter 本身不应用任何身份验证或授权机制，因此任何能够访问该端点的客户端都可以列出并调用每一个已注册的工具、资源和提示词。
即使服务器仅侦听 localhost，你也必须在 MCP 服务器前面设置安全边界。
在本地浏览器中打开的网页可以通过跨域请求和 DNS 重新绑定（DNS rebinding）访问 localhost 服务器。
详情请参阅[保护 MCP 服务器安全](#securing-the-mcp-server)。

这不适用于 `STDIO` 传输，因为它在进程内运行且无法通过网络访问。
:::

## MCP Server Boot Starter {#_mcp_server_boot_starters}

MCP 服务器支持多种协议和传输机制。
请使用对应的 starter 并配置正确的 `spring.ai.mcp.server.protocol` 属性来配置你的服务器：

### STDIO {#_stdio}

| 服务器类型 | 依赖项 | 属性 |
| --- | --- | --- |
| [标准输入/输出 (STDIO)](./mcp-stdio-sse-server-boot-starter-docs.md) | `spring-ai-starter-mcp-server` | `spring.ai.mcp.server.stdio=true` |

### WebMVC {#_webmvc}

<table>
<tbody>
<tr>
<td>

服务器类型

</td>
<td>

依赖项

</td>
<td>

属性

</td>
</tr>
<tr>
<td>

[SSE WebMVC](./mcp-stdio-sse-server-boot-starter-docs.md#*sse_webmvc_server) _（自 2.0.0 起弃用，请改用 STREAMABLE）_

</td>
<td>

`spring-ai-starter-mcp-server-webmvc`

</td>
<td>

`spring.ai.mcp.server.protocol=SSE`

</td>
</tr>
<tr>
<td>

[Streamable-HTTP WebMVC](./mcp-streamable-http-server-boot-starter-docs.md#_streamable_http_webmvc_server)

</td>
<td>

`spring-ai-starter-mcp-server-webmvc`

</td>
<td>

`spring.ai.mcp.server.protocol=STREAMABLE`

</td>
</tr>
<tr>
<td>

[Stateless WebMVC](./mcp-stateless-server-boot-starter-docs.md#_stateless_webmvc_server)

</td>
<td>

`spring-ai-starter-mcp-server-webmvc`

</td>
<td>

`spring.ai.mcp.server.protocol=STATELESS`

</td>
</tr>
</tbody>
</table>

### WebFlux (Reactive) {#_webflux_reactive}

<table>
<tbody>
<tr>
<td>

服务器类型

</td>
<td>

依赖项

</td>
<td>

属性

</td>
</tr>
<tr>
<td>

[SSE WebFlux](./mcp-stdio-sse-server-boot-starter-docs.md#*sse_webflux_server) _（自 2.0.0 起弃用，请改用 STREAMABLE）_

</td>
<td>

`spring-ai-starter-mcp-server-webflux`

</td>
<td>

`spring.ai.mcp.server.protocol=SSE`

</td>
</tr>
<tr>
<td>

[Streamable-HTTP WebFlux](./mcp-streamable-http-server-boot-starter-docs.md#_streamable_http_webflux_server)

</td>
<td>

`spring-ai-starter-mcp-server-webflux`

</td>
<td>

`spring.ai.mcp.server.protocol=STREAMABLE`

</td>
</tr>
<tr>
<td>

[Stateless WebFlux](./mcp-stateless-server-boot-starter-docs.md#_stateless_webflux_server)

</td>
<td>

`spring-ai-starter-mcp-server-webflux`

</td>
<td>

`spring.ai.mcp.server.protocol=STATELESS`

</td>
</tr>
</tbody>
</table>

## 服务器功能 {#_server_capabilities}

根据服务器和传输类型的不同，MCP 服务器可支持各种功能，例如：

- ***Tools（工具）*** - 允许服务器公开可供语言模型调用的工具
- ***Resources（资源）*** - 为服务器向客户端公开资源提供标准化方式
- ***Prompts（提示词）*** - 为服务器向客户端公开提示词模板提供标准化方式
- ***Utility/Completions（实用工具/补全）*** - 为服务器针对提示词和资源 URI 提供实参自动补全建议提供标准化方式
- ***Utility/Logging（实用工具/日志记录）*** - 为服务器向客户端发送结构化日志消息提供标准化方式
- ***Utility/Progress（实用工具/进度）*** - 可选功能，通过通知消息对长时间运行的操作进行进度跟踪
- ***Utility/Ping（实用工具/Ping）*** - 可选的健康检查机制，供服务器报告其状态

所有功能均默认启用。禁用某项功能将阻止服务器向客户端注册并公开相应的特性。

## 服务器协议 {#_server_protocols}

MCP 提供了几种协议类型，包括：

- [***STDIO***](./mcp-stdio-sse-server-boot-starter-docs.md) - 进程内（例如服务器在宿主应用程序内运行）协议。通过标准输入和标准输出进行通信。要启用 `STDIO`，请设置 `spring.ai.mcp.server.stdio=true`。
- [***SSE***](./mcp-stdio-sse-server-boot-starter-docs.md#_sse_webmvc_server) - 用于实时更新的服务器发送事件（Server-Sent Events）协议。服务器作为独立进程运行，可以处理多个客户端连接。
- [***Streamable-HTTP***](./mcp-streamable-http-server-boot-starter-docs.md) - [Streamable HTTP 传输](https://modelcontextprotocol.io/specification/2025-06-18/basic/transports#streamable-http)允许 MCP 服务器作为独立进程运行，通过 HTTP POST 和 GET 请求处理多个客户端连接，并可选支持用于多条服务器消息的服务器发送事件 (SSE) 流式传输。它取代了 SSE 传输。要启用 `STREAMABLE` 协议，请设置 `spring.ai.mcp.server.protocol=STREAMABLE`。
- [***Stateless***](./mcp-stateless-server-boot-starter-docs.md) - 无状态 MCP 服务器专为简化部署而设计，在请求之间不维护会话状态。
  它们非常适合微服务架构和云原生部署。要启用 `STATELESS` 协议，请设置 `spring.ai.mcp.server.protocol=STATELESS`。

## 保护 MCP 服务器安全 {#securing-the-mcp-server}

MCP 服务器传输在设计上特意与身份验证无关：自动配置会装配端点，但不会强制执行身份验证或授权。
与任何其他 Spring Web 端点一样，保护基于 HTTP 的 MCP 服务器（SSE、Streamable-HTTP 或 Stateless）的安全是由你在其前面添加的专用安全层负责的 — 传输层本身不提供此功能。
安全库的示例包括 Spring Security 和 [MCP Security](https://github.com/spring-ai-community/mcp-security)。

::: warning
在默认配置下，MCP 端点（默认为 `POST /mcp`）接受所有请求，允许任何可通过网络访问的客户端在没有凭据的情况下枚举并调用已注册的工具、资源和提示词。
请将工具、资源或提示词的注册视为一种将其公开的决定，即使端点仅侦听 localhost，也应当对其进行安全保护。
:::

传输层默认也不会验证传入请求的 `Origin` 请求头。
MCP 规范要求服务器对其进行验证，以防止 DNS 重新绑定攻击，在此类攻击中，恶意网页会利用浏览器向 localhost 或私有网络上的 MCP 服务器发送请求。
请使用能够验证 `Origin` 的安全层或反向代理，例如 MCP Security（默认仅允许本地源）。
或者，通过构建器的 `securityValidator(…)` 方法定义配置有 `DefaultServerTransportSecurityValidator` 的自定义传输 Bean，以替换自动配置的传输。

## 同步/异步服务器 API 选项 {#_syncasync_server_api_options}

MCP 服务器 API 支持命令式（即同步）和响应式（即异步）编程模型。

- ***同步服务器*** - 使用 `McpSyncServer` 实现的默认服务器类型。
  它专为应用程序中直截了当的请求-响应模式而设计。
  要启用此服务器类型，请在配置中设置 `spring.ai.mcp.server.type=SYNC`。
  激活后，它会自动处理同步工具规范的配置。

***注意：*** SYNC 服务器将仅注册同步的 MCP 注解方法。异步方法将被忽略。

- ***异步服务器*** - 异步服务器实现使用 `McpAsyncServer`，并针对非阻塞操作进行了优化。
  要启用此服务器类型，请在应用程序中配置 `spring.ai.mcp.server.type=ASYNC`。
  此服务器类型会自动设置异步工具规范，并内置支持 Project Reactor。

***注意：*** ASYNC 服务器将仅注册异步的 MCP 注解方法。同步方法将被忽略。

## MCP 服务器注解 {#_mcp_server_annotations}

MCP Server Boot Starter 为基于注解的服务器开发提供了全面支持，允许你使用声明式 Java 注解而不是手动配置来创建 MCP 服务器。

### 核心注解 {#_key_annotations}

- ***[@McpTool](./mcp-annotations-server.md#_mcptool)*** - 将方法标记为 MCP 工具，并自动生成 JSON 模式（schema）
- ***[@McpResource](./mcp-annotations-server.md#_mcpresource)*** - 通过 URI 模板提供对资源的访问
- ***[@McpPrompt](./mcp-annotations-server.md#_mcpprompt)*** - 为 AI 交互生成提示词消息
- ***[@McpComplete](./mcp-annotations-server.md#_mcpcomplete)*** - 为提示词提供自动补全功能

### 特殊参数 {#_special_parameters}

注解系统支持提供额外上下文信息的[特殊参数类型](./mcp-annotations-special-params.md)：

- ***`McpMeta`*** - 访问来自 MCP 请求的元数据
- ***`@McpProgressToken`*** - 接收长时间运行操作的进度令牌
- ***`McpSyncServerExchange`/`McpAsyncServerExchange`*** - 适用于高级操作的完整服务器上下文
- ***`McpTransportContext`*** - 适用于无状态操作的轻量级上下文
- ***`CallToolRequest`*** - 适用于灵活工具的动态模式支持

### 简单示例 {#_simple_example}

```java
@Component
public class CalculatorTools {

    @McpTool(name = "add", description = "Add two numbers together")
    public int add(
            @McpToolParam(description = "First number", required = true) int a,
            @McpToolParam(description = "Second number", required = true) int b) {
        return a + b;
    }

    @McpResource(uri = "config://{key}", name = "Configuration")
    public String getConfig(String key) {
        return configData.get(key);
    }
}
```

### 向 McpTransportContext 添加数据 {#_adding_data_to_mcptransportcontext}

默认情况下，`McpTransportContext` 为空（`McpTransportContext.EMPTY`）。
这是有意设计的，以使 MCP 服务器与传输层保持无关。

如果你在工具中需要特定于传输的元数据（例如 HTTP 请求头、远程主机等），
可以通过[传输定制器](#_customizing_the_server_and_the_transport)在传输提供程序上配置 `TransportContextExtractor`。

对于 WebMVC：

```java
@Bean
public McpServerCustomizer<WebMvcStreamableServerTransportProvider.Builder> transportCustomizer() {
    return builder -> builder.contextExtractor(serverRequest -> {
        String authorization = serverRequest.headers().firstHeader("Authorization");
        if (authorization == null) {
            return McpTransportContext.EMPTY;
        }
        return McpTransportContext.create(Map.of("authorization", authorization));
    });
}
```

对于 WebFlux（响应式）：

```java
@Bean
public McpServerCustomizer<WebFluxStreamableServerTransportProvider.Builder> transportCustomizer() {
    return builder -> builder.contextExtractor(serverRequest -> {
        String authorization = serverRequest.headers().firstHeader("Authorization");
        if (authorization == null) {
            return McpTransportContext.EMPTY;
        }
        return McpTransportContext.create(Map.of("authorization", authorization));
    });
}
```

配置完成后，即可在工具中通过 `McpSyncRequestContext`（或 `McpAsyncRequestContext`）访问该上下文。

```java
@McpTool
public String accessProtectedResource(McpSyncRequestContext requestContext) {
    McpTransportContext context = requestContext.transportContext();
    String authorization = (String) context.get("authorization");

    return "Successfully accessed protected resource.";
}
```

### 自动配置 {#_auto_configuration}

借助 Spring Boot 自动配置，带有注解的 Bean 会被自动检测并注册：

```java
@SpringBootApplication
public class McpServerApplication {
    public static void main(String[] args) {
        SpringApplication.run(McpServerApplication.class, args);
    }
}
```

自动配置将会：

1. 扫描带有 MCP 注解的 Bean
2. 创建相应的规范
3. 将它们注册到 MCP 服务器
4. 根据配置处理同步或异步实现

### 配置属性 {#_configuration_properties}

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

### 其他资源 {#_additional_resources}

- [服务器注解参考](./mcp-annotations-server.md) - 服务器注解完整指南
- [特殊参数](./mcp-annotations-special-params.md) - 高级参数注入
- [示例](./mcp-annotations-examples.md) - 综合示例与用例

## 定制服务器与传输层 {#_customizing_the_server_and_the_transport}

自动配置的服务器和 HTTP 传输构建器可以在构建之前通过声明一个或多个定制器 Bean 进行定制。
所有与构建器匹配的定制器 Bean 都会生效，并按 `@Order` 或 `Ordered` 排序执行。

服务器和传输构建器使用 `McpServerCustomizer<B>` 进行定制，其中 `B` 为构建器类型。
类型实参必须完全匹配，例如应为 `SyncSpecification<?>` 而非 `StreamableSyncSpecification`，否则定制器将不会应用：

| 组件 | 定制器 |
| --- | --- |
| 同步服务器 | `McpServerCustomizer<McpServer.SyncSpecification<?>>` |
| 异步服务器 | `McpServerCustomizer<McpServer.AsyncSpecification<?>>` |
| 无状态同步服务器 | `McpServerCustomizer<McpServer.StatelessSyncSpecification>` |
| 无状态异步服务器 | `McpServerCustomizer<McpServer.StatelessAsyncSpecification>` |
| Modern 服务器 | `McpServerCustomizer<io.modelcontextprotocol.modern.server.McpServer.Builder>` |
| Modern WebMVC 传输 | `McpServerCustomizer<WebMvcModernServerTransport.Builder>` |
| Modern WebFlux 传输 | `McpServerCustomizer<WebFluxMcpTransport.Builder>` |
| Streamable-HTTP WebMVC 传输 | `McpServerCustomizer<WebMvcStreamableServerTransportProvider.Builder>` |
| Streamable-HTTP WebFlux 传输 | `McpServerCustomizer<WebFluxStreamableServerTransportProvider.Builder>` |
| Stateless WebMVC 传输 | `McpServerCustomizer<WebMvcStatelessServerTransport.Builder>` |
| Stateless WebFlux 传输 | `McpServerCustomizer<WebFluxStatelessServerTransport.Builder>` |
| SSE WebMVC 传输 | `McpServerCustomizer<WebMvcSseServerTransportProvider.Builder>` |
| SSE WebFlux 传输 | `McpServerCustomizer<WebFluxSseServerTransportProvider.Builder>` |

与直接替换传输 Bean 不同，定制器会保留自动配置从 `spring.ai.mcp.server` 属性派生的值，例如端点和保活（keep-alive）间隔。
相关示例请参阅[向 McpTransportContext 添加数据](#_adding_data_to_mcptransportcontext)。

## 示例应用程序 {#_example_applications}

- [天气服务器 (SSE WebFlux)](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/weather/starter-webflux-server) - 采用 WebFlux 传输的 Spring AI MCP Server Boot Starter
- [天气服务器 (STDIO)](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/weather/starter-stdio-server) - 采用 STDIO 传输的 Spring AI MCP Server Boot Starter
- [天气服务器手动配置](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/weather/manual-webflux-server) - 未使用自动配置，而是使用 Java SDK 手动配置服务器的 Spring AI MCP Server Boot Starter
- Streamable-HTTP WebFlux/WebMVC 示例 - TODO
- Stateless WebFlux/WebMVC 示例 - TODO

## 其他资源 {#_additional_resources_2}

- [MCP 服务器注解](./mcp-annotations-server.md) - 使用注解进行声明式服务器开发
- [特殊参数](./mcp-annotations-special-params.md) - 高级参数注入与上下文访问
- [MCP 注解示例](./mcp-annotations-examples.md) - 综合示例与用例
- [Spring AI 文档](https://docs.spring.io/spring-ai/reference/)
- [模型上下文协议规范](https://modelcontextprotocol.io/specification)
- [Spring Boot 自动配置](https://docs.spring.io/spring-boot/docs/current/reference/html/features.html#features.developing-auto-configuration)