# Model Context Protocol (MCP)

[Model Context Protocol](https://modelcontextprotocol.io) (MCP) 是一项开放协议，AI 应用程序可通过该协议使用其他程序提供的工具、资源以及提示词。
MCP 服务器提供这些内容，而 AI 应用程序内部的 MCP 客户端负责调用它们。

Spring AI 对两侧均提供支持。
您的应用程序可以像使用自身工具一样使用 MCP 服务器的工具，并且它也可以作为 MCP 服务器对外提供自己的工具、资源和提示词。

<a id="mcp-architecture"></a>

![Spring AI 应用程序中的 MCP 客户端与服务器](/spring-ai/mcp-architecture.svg)

您的应用程序即为 MCP *宿主 (host)*。
它为所连接的每个服务器配备一个 MCP 客户端，其 `ChatClient` 可以使用所有这些服务器的工具。
每个服务器包装一个服务，并由该服务的提供方构建一次。
因此，M 个应用程序和 N 个服务只需要 M + N 次集成，而不是 M × N 次：每个应用程序只需对接一次 MCP，每个服务也只需提供一次 MCP。

::: tip
初次接触 MCP？
[构建并使用 MCP 服务器](../tutorials/mcp.md)教程将逐步指导您构建服务器和客户端。
:::

## Spring AI 带来的补充功能 {#_what_spring_ai_adds}

Spring AI 构建于实现了该协议的 [MCP Java SDK](https://java.sdk.modelcontextprotocol.io/latest/overview/) 之上。
在此基础之上，Spring AI 提供了：

- Spring Boot starter：可通过配置属性创建 MCP 客户端，以及从您的 bean 创建 MCP 服务器。
- 通往 Spring AI 工具的桥梁：MCP 服务器的工具会转变为 `ChatClient` 可以使用的 `ToolCallback` 实例，而您的 `ToolCallback` bean 则会成为 MCP 服务器的工具。
- [MCP 注解](./annotations/index.md)：例如用于服务器的 `@McpTool` 与 `@McpResource`，以及用于客户端的 `@McpElicitation`。
- 适用于 MCP 服务器的 Spring WebMVC 和 WebFlux 传输方式。

社区项目 [MCP Security](https://github.com/spring-ai-community/mcp-security) 为 Spring AI MCP 服务器和客户端添加了 OAuth 2.0 与 API 密钥安全支持，请参阅 [MCP 安全性](./security.md)。

## Modern 还是 Legacy？ {#modern-or-legacy}

MCP 包含两个世代，Spring AI 对二者均提供支持：

- **Modern**：规范的 [2026-07-28 修订版](https://modelcontextprotocol.io/specification/2026-07-28)。无需握手，也无会话，每个请求都是独立的。
- **Legacy**：2025-11-25 修订版及更早版本。客户端和服务器通过 `initialize` 握手建立会话。

Legacy 并不意味着弃用：两个世代均受支持，同一个应用程序可以同时使用两者。
这两个世代之间无法互相通信，因此请选择与对端相匹配的版本。
Modern 客户端无法调用 Legacy 服务器，Legacy 客户端也无法调用 Modern 服务器。

|  | Legacy | Modern (2026-07-28) |
| --- | --- | --- |
| 生命周期 | 先进行 `initialize` 握手，随后建立会话。 | 无。每个请求均携带协议版本和客户端能力。 |
| 用户输入 | 服务器向客户端发送引出 (elicitation)、采样 (sampling) 和根目录 (roots) 请求。 | 服务器响应需要输入，客户端随后带上输入结果重新发送请求。Spring AI 客户端支持 elicitation，但不支持 sampling。 |
| 服务器扩缩容 | 除无状态服务器外，会话均保存在服务器进程中。 | 任何服务器实例均可响应任何请求。 |
| 每个连接的客户端数 | 单个客户端，由所有请求共享。 | 默认每个请求一个客户端，可通过 `client-scope` 进行配置。 |
| 客户端配置 | 所有连接，除非设置了 `protocol: MODERN`。 | 配置了 `protocol: MODERN` 的 Streamable HTTP 或 STDIO 连接。 |
| 服务器配置 | 将 `spring.ai.mcp.server.protocol` 设置为 `STREAMABLE`（推荐）、`STATELESS` 或 `SSE`（已弃用），或者设置 `spring.ai.mcp.server.stdio=true`。若未指定该属性，则默认选用已弃用的 `SSE`。 | 设置 `spring.ai.mcp.server.protocol=MODERN`，适用于 WebMVC、WebFlux 和 STDIO。 |
| 指南 | [客户端传输方式](./client/transports.md)、[MCP 服务器](./server/index.md) | [2026-07-28 连接](./client/modern.md)、[2026-07-28 服务器](./server/modern.md) |

注解和 `ToolCallback` 桥接在两个世代中的工作方式相同。
少数注解和形参仅适用于单个世代，请参阅[协议支持](./annotations/index.md#protocol-support)。

::: info
2026-07-28 修订版需要 MCP Java SDK `2.2.0` 或更高版本，这也是 Spring AI 默认使用的版本。
:::

## Starter {#_spring_ai_mcp_integration}

### 客户端 {#_client}

| Starter | 传输方式 |
| --- | --- |
| `spring-ai-starter-mcp-client` | STDIO，以及通过 JDK `HttpClient` 实现的 Streamable HTTP 和 SSE（已弃用）。 |
| `spring-ai-starter-mcp-client-webflux` | STDIO，以及通过 WebFlux `WebClient` 实现的 Streamable HTTP 和 SSE（已弃用）。 |

两种 starter 下的 Modern 连接均使用 JDK `HttpClient` 传输方式。
请参阅 [MCP 客户端](./client/index.md)。

### 服务器 {#_server}

| Starter | 传输方式 | 选用条件 |
| --- | --- | --- |
| `spring-ai-starter-mcp-server` | STDIO | `spring.ai.mcp.server.stdio=true`，若为 Modern 服务器还需设置 `spring.ai.mcp.server.protocol=MODERN`。 |
| `spring-ai-starter-mcp-server-webmvc` | 基于 Spring WebMVC 的 HTTP | `spring.ai.mcp.server.protocol`：`STREAMABLE`（推荐）、`STATELESS`、`MODERN` 或 `SSE`（已弃用）。 |
| `spring-ai-starter-mcp-server-webflux` | 基于 Spring WebFlux 的 HTTP | `spring.ai.mcp.server.protocol`：`STREAMABLE`（推荐）、`STATELESS`、`MODERN` 或 `SSE`（已弃用）。 |

请显式设置 `spring.ai.mcp.server.protocol`，例如设置为 `STREAMABLE`。
若未设置该属性，WebMVC 和 WebFlux starter 将选用已弃用的 `SSE` 传输方式。
请参阅 [MCP 服务器](./server/index.md)。

## MCP Java SDK {#_the_mcp_java_sdk}

各 starter 负责创建并配置 MCP Java SDK 的客户端和服务器。
如果希望进行超出配置属性范围的自定义，或在脱离 Spring Boot 的情况下使用它们，请参阅 SDK 文档：

- [概览](https://java.sdk.modelcontextprotocol.io/latest/overview/)：介绍了两个世代的架构。
- [MCP 客户端 (2026-07-28)](https://java.sdk.modelcontextprotocol.io/latest/client-modern/) 与 [MCP 服务器 (2026-07-28)](https://java.sdk.modelcontextprotocol.io/latest/server-modern/)。
- 用于 Legacy 世代的 [MCP 客户端](https://java.sdk.modelcontextprotocol.io/latest/client/) 与 [MCP 服务器](https://java.sdk.modelcontextprotocol.io/latest/server/)。

## 本节内容 {#_in_this_section}

- [MCP 客户端](./client/index.md)：将您的应用程序连接至 MCP 服务器。
- [MCP 服务器](./server/index.md)：公开您的工具、资源和提示词。
- [MCP 注解](./annotations/index.md)：在方法上声明服务器功能与客户端处理程序。
- [MCP 安全性](./security.md)：保护服务器并对客户端进行授权。
- [MCP 实用工具](./utilities.md)：在 MCP 工具与 Spring AI 工具之间相互转换。
- [使用 MCP 工具](../tools/mcp.md)：将 MCP 服务器的工具传递给 `ChatClient`。
- [Spring AI 2.0 中的 MCP 变更](../upgrading/mcp-2-0.md)：列出 2.0 版本中的变更内容。