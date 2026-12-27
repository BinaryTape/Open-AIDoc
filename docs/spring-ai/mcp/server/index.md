# MCP Server Boot Starter

[模型上下文协议 (MCP) 服务器](https://modelcontextprotocol.io/docs/learn/server-concepts)是通过标准化协议接口向 AI 应用程序公开特定功能的程序。
每个服务器都针对特定领域提供专注的功能。

Spring AI MCP Server Boot Starter 提供了在 Spring Boot 应用程序中设置 [MCP 服务器](https://modelcontextprotocol.io/docs/learn/server-concepts)的自动配置功能。
它们实现了 MCP 服务器功能与 Spring Boot 自动配置系统的无缝集成。

MCP Server Boot Starter 提供：

- 自动配置 MCP 服务器组件，包括工具 (tools)、资源 (resources) 和提示词 (prompts)
- 支持不同的 MCP 协议版本，包括 STDIO、SSE、Streamable-HTTP、stateless 以及 2026-07-28 服务器
- 同时支持同步和异步操作模式
- 多种传输层选项
- 灵活的工具、资源和提示词规范定义
- 变更通知功能
- 基于[注解的服务器开发](../annotations/server.md)，支持 Bean 的自动扫描与注册

::: warning
基于 HTTP 的服务器传输层（SSE、Streamable-HTTP 和 Stateless）默认会暴露一个未经身份验证的 JSON-RPC 端点。
Starter 本身不会应用任何身份验证或授权，因此任何能够访问该端点的客户端都可以列出并调用每一个已注册的工具、资源和提示词。
即使 MCP 服务器仅侦听 localhost，你也必须在其前面设置安全边界。
在本地浏览器中打开的网页可以通过跨域请求和 DNS 重新绑定访问 localhost 服务器。
详情请参阅[保护 MCP 服务器的安全](#securing-the-mcp-server)。

这不适用于 `STDIO` 传输层，因为该传输层无法通过网络访问：客户端将服务器作为子进程启动，并通过标准输入和标准输出与其交换消息。
:::

## MCP Server Boot Starters {#_mcp_server_boot_starters}

MCP 服务器支持多种协议和传输机制。
请使用专用的 starter 以及正确的 `spring.ai.mcp.server.protocol` 属性来配置你的服务器：

### STDIO {#_stdio}

| 服务器类型 | 依赖项 | 属性 |
| --- | --- | --- |
| [标准输入/输出 (STDIO)](./stdio-sse.md) | `spring-ai-starter-mcp-server` | `spring.ai.mcp.server.stdio=true` |
| [MCP 2026-07-28 STDIO](./modern.md#_stdio_server) | `spring-ai-starter-mcp-server` | `spring.ai.mcp.server.stdio=true` 且 `spring.ai.mcp.server.protocol=MODERN` |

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

[SSE WebMVC](./stdio-sse.md#_sse_webmvc_server)（自 2.0.0 起弃用，请改用 STREAMABLE）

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

[Streamable-HTTP WebMVC](./streamable-http.md#_streamable_http_webmvc_server)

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

[Stateless WebMVC](./stateless.md#_stateless_webmvc_server)

</td>
<td>

`spring-ai-starter-mcp-server-webmvc`

</td>
<td>

`spring.ai.mcp.server.protocol=STATELESS`

</td>
</tr>
<tr>
<td>

[MCP 2026-07-28 WebMVC](./modern.md#_webmvc_server)

</td>
<td>

`spring-ai-starter-mcp-server-webmvc`

</td>
<td>

`spring.ai.mcp.server.protocol=MODERN`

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

[SSE WebFlux](./stdio-sse.md#_sse_webflux_server)（自 2.0.0 起弃用，请改用 STREAMABLE）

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

[Streamable-HTTP WebFlux](./streamable-http.md#_streamable_http_webflux_server)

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

[Stateless WebFlux](./stateless.md#_stateless_webflux_server)

</td>
<td>

`spring-ai-starter-mcp-server-webflux`

</td>
<td>

`spring.ai.mcp.server.protocol=STATELESS`

</td>
</tr>
<tr>
<td>

[MCP 2026-07-28 WebFlux](./modern.md#_webflux_server)

</td>
<td>

`spring-ai-starter-mcp-server-webflux`

</td>
<td>

`spring.ai.mcp.server.protocol=MODERN`

</td>
</tr>
</tbody>
</table>

## 服务器功能 {#_server_capabilities}

根据服务器和传输层类型的不同，MCP 服务器可以支持各种功能，例如：

- ***Tools*** - 允许服务器公开可供语言模型调用的工具
- ***Resources*** - 为服务器向客户端公开资源提供标准化方式
- ***Prompts*** - 为服务器向客户端公开提示词模板提供标准化方式
- ***Utility/Completions*** - 为服务器向提示词和资源 URI 提供实参自动补全建议提供标准化方式
- ***Utility/Logging*** - 为服务器向客户端发送结构化日志消息提供标准化方式
- ***Utility/Progress*** - 可选功能，通过通知消息对长时间运行的操作进行进度跟踪
- ***Utility/Ping*** - 可选的健康检查机制，供服务器报告其状态

所有功能默认均已启用。
禁用某项功能将阻止服务器向客户端注册和公开相应的功能。

## 服务器协议 {#_server_protocols}

MCP 提供了多种协议类型，包括：

- [***STDIO***](./stdio-sse.md) - 客户端将服务器作为子进程启动，并通过标准输入和标准输出与其通信。
  要启用 `STDIO`，请设置 `spring.ai.mcp.server.stdio=true`。
- [***SSE***](./stdio-sse.md#_sse_webmvc_server)（自 2.0.0 起弃用）- 用于实时更新的服务器发送事件 (Server-sent events) 协议。
  服务器作为独立进程运行，可以处理多个客户端连接。
  要启用它，请设置 `spring.ai.mcp.server.protocol=SSE`。
- [***Streamable-HTTP***](./streamable-http.md) - [Streamable HTTP 传输层](https://modelcontextprotocol.io/specification/2025-06-18/basic/transports#streamable-http)允许 MCP 服务器作为独立进程运行，可以使用 HTTP POST 和 GET 请求处理多个客户端连接，并支持使用可选的服务器发送事件 (SSE) 流式传输多个服务器消息。
  它替代了 SSE 传输层。
  要启用 `STREAMABLE` 协议，请设置 `spring.ai.mcp.server.protocol=STREAMABLE`。
- [***Stateless***](./stateless.md) - 无状态 MCP 服务器专为简化部署而设计，在请求之间不维护会话状态。
  它们非常适合微服务架构和云原生部署。
  要启用 `STATELESS` 协议，请设置 `spring.ai.mcp.server.protocol=STATELESS`。
- [***MCP 2026-07-28***](./modern.md) - 规范的 2026-07-28 修订版没有 `initialize` 握手，也没有会话，因此任何服务器实例都可以响应任何请求。
  要启用它，请设置 `spring.ai.mcp.server.protocol=MODERN`。
  它适用于 WebMVC、WebFlux 和 STDIO。

对于带有会话的 WebMVC 或 WebFlux 服务器，推荐使用 `STREAMABLE` 协议：请显式设置 `spring.ai.mcp.server.protocol=STREAMABLE`。
如果不配置 `protocol` 属性，WebMVC 或 WebFlux 服务器将使用已弃用的 `SSE` 协议。
请参阅[现代版还是旧版？](../index.md#modern-or-legacy)以在 2026-07-28 服务器与其他服务器之间进行选择。

## 保护 MCP 服务器的安全 {#securing-the-mcp-server}

MCP 服务器传输层在设计上与身份验证无关：自动配置会装配端点，但不会强制执行身份验证或授权。
与任何其他 Spring Web 端点一样，保护基于 HTTP 的 MCP 服务器（SSE、Streamable-HTTP 或 Stateless）的安全，属于在其前面添加的专用安全层的职责 —— 传输层本身并不提供该功能。
安全库的示例包括 Spring Security 以及在 Spring AI 外部维护的社区项目 [MCP Security](../security.md)。

::: warning
在默认配置下，MCP 端点（默认为 `POST /mcp`）接受所有请求，允许任何可通过网络访问的客户端在没有凭据的情况下枚举并调用已注册的工具、资源和提示词。
请将工具、资源或提示词的注册视为公开它们的决定，即使端点仅侦听 localhost，也应对其进行保护。
:::

传输层默认也不会验证传入请求的 `Origin` 请求头。
MCP 规范要求服务器对其进行验证，以防止 DNS 重新绑定攻击，在这种攻击中，恶意网页会利用浏览器向 localhost 或私有网络上的 MCP 服务器发送请求。
请使用能够验证 `Origin` 的安全层或反向代理，例如 MCP Security（默认仅允许本地源）。
或者，定义你自己的传输层 Bean，并通过构建器的 `securityValidator(…)` 方法配置 `DefaultServerTransportSecurityValidator`，这将替换自动配置的传输层。

## 同步/异步服务器 API 选项 {#_syncasync_server_api_options}

MCP Server API 支持命令式（即同步）和响应式（例如异步）编程模型。

- ***同步服务器*** - 使用 `McpSyncServer` 实现的默认服务器类型。
  它专为应用程序中直观的请求-响应模式而设计。
  要启用此服务器类型，请在配置中设置 `spring.ai.mcp.server.type=SYNC`。
  激活后，它会自动处理同步工具规范的配置。

***注意：*** SYNC 服务器将仅注册同步 MCP 注解方法。
异步方法将被忽略。

- ***异步服务器*** - 异步服务器实现使用 `McpAsyncServer`，并针对非阻塞操作进行了优化。
  要启用此服务器类型，请在应用程序中配置 `spring.ai.mcp.server.type=ASYNC`。
  此服务器类型会自动设置异步工具规范，并内置 Project Reactor 支持。

***注意：*** ASYNC 服务器将仅注册异步 MCP 注解方法。
同步方法将被忽略。

## MCP 服务器注解 {#_mcp_server_annotations}

MCP Server Boot Starter 为基于注解的服务器开发提供了全面的支持，允许你使用声明式 Java 注解而不是手动配置来创建 MCP 服务器。

### 核心注解 {#_key_annotations}

- ***[@McpTool](../annotations/server.md#_mcptool)*** - 将方法标记为 MCP 工具，支持自动 JSON Schema 生成
- ***[@McpResource](../annotations/server.md#_mcpresource)*** - 通过 URI 模板提供对资源的访问
- ***[@McpPrompt](../annotations/server.md#_mcpprompt)*** - 为 AI 交互生成提示词消息
- ***[@McpComplete](../annotations/server.md#_mcpcomplete)*** - 为提示词提供自动补全功能

### 特殊形参 {#_special_parameters}

注解系统支持提供额外上下文的[特殊形参类型](../annotations/special-params.md)：

- ***`McpMeta`*** - 访问 MCP 请求中的元数据
- ***`@McpProgressToken`*** - 接收长时间运行操作的进度令牌
- ***`McpSyncServerExchange`/`McpAsyncServerExchange`*** - 用于高级操作的完整服务器上下文
- ***`McpTransportContext`*** - 用于无状态操作的轻量级上下文
- ***`CallToolRequest`*** - 为灵活的工具提供动态架构支持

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

默认情况下，`McpTransportContext` 为空 (`McpTransportContext.EMPTY`)。
这种设计旨在保持 MCP 服务器与传输层无关。

如果你在工具中需要特定于传输层的元数据（例如 HTTP 请求头、远程主机等），
请使用[传输层定制器](#_customizing_the_server_and_the_transport)在传输层提供程序上配置 `TransportContextExtractor`。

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
4. 根据配置处理同步和异步实现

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

- [服务器注解参考](../annotations/server.md) - 服务器注解的完整指南
- [特殊形参](../annotations/special-params.md) - 高级形参注入
- [示例](../annotations/examples.md) - 综合示例与用例

## 自定义服务器与传输层 {#_customizing_the_server_and_the_transport}

在构建自动配置的服务器和 HTTP 传输层构建器之前，可以通过声明一个或多个定制器 Bean 来对其进行自定义。
所有与构建器匹配的定制器 Bean 都会按 `@Order` 或 `Ordered` 的顺序应用。

服务器和传输层构建器通过 `McpServerCustomizer<B>` 进行自定义，其中 `B` 是构建器类型。
类型实参必须完全匹配，例如应为 `SyncSpecification<?>` 而不是 `StreamableSyncSpecification`，否则定制器将不会生效：

| 组件 | 定制器 |
| --- | --- |
| 同步服务器 | `McpServerCustomizer<McpServer.SyncSpecification<?>>` |
| 异步服务器 | `McpServerCustomizer<McpServer.AsyncSpecification<?>>` |
| 无状态同步服务器 | `McpServerCustomizer<McpServer.StatelessSyncSpecification>` |
| 无状态异步服务器 | `McpServerCustomizer<McpServer.StatelessAsyncSpecification>` |
| Modern 服务器 | `McpServerCustomizer<io.modelcontextprotocol.modern.server.McpServer.Builder>` |
| Modern WebMVC 传输层 | `McpServerCustomizer<WebMvcModernServerTransport.Builder>` |
| Modern WebFlux 传输层 | `McpServerCustomizer<WebFluxMcpTransport.Builder>` |
| Streamable-HTTP WebMVC 传输层 | `McpServerCustomizer<WebMvcStreamableServerTransportProvider.Builder>` |
| Streamable-HTTP WebFlux 传输层 | `McpServerCustomizer<WebFluxStreamableServerTransportProvider.Builder>` |
| Stateless WebMVC 传输层 | `McpServerCustomizer<WebMvcStatelessServerTransport.Builder>` |
| Stateless WebFlux 传输层 | `McpServerCustomizer<WebFluxStatelessServerTransport.Builder>` |
| SSE WebMVC 传输层 | `McpServerCustomizer<WebMvcSseServerTransportProvider.Builder>` |
| SSE WebFlux 传输层 | `McpServerCustomizer<WebFluxSseServerTransportProvider.Builder>` |

与替换传输层 Bean 不同，定制器会保留自动配置从 `spring.ai.mcp.server` 属性派生的值，例如端点和保活 (keep-alive) 间隔。
有关示例，请参阅[向 McpTransportContext 添加数据](#_adding_data_to_mcptransportcontext)。

## 示例应用程序 {#_example_applications}

- [天气服务器 (SSE WebFlux)](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/weather/starter-webflux-server) - 采用 WebFlux 传输层的 Spring AI MCP Server Boot Starter
- [天气服务器 (STDIO)](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/weather/starter-stdio-server) - 采用 STDIO 传输层的 Spring AI MCP Server Boot Starter
- [天气服务器手动配置](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/weather/manual-webflux-server) - 不使用自动配置，而是使用 Java SDK 手动配置服务器的 Spring AI MCP Server Boot Starter

## 其他资源 {#_additional_resources_2}

- [MCP 服务器注解](../annotations/server.md) - 使用注解进行声明式服务器开发
- [特殊形参](../annotations/special-params.md) - 高级形参注入和上下文访问
- [MCP 注解示例](../annotations/examples.md) - 综合示例与用例
- [Spring AI 文档](https://docs.spring.io/spring-ai/reference/)
- [模型上下文协议规范](https://modelcontextprotocol.io/specification)
- [Spring Boot 自动配置](https://docs.spring.io/spring-boot/docs/current/reference/html/features.html#features.developing-auto-configuration)