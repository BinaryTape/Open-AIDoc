# Model Context Protocol (MCP)

::: tip
***初识 MCP？*** 请从我们的 [MCP 快速入门](../../guides/getting-started-mcp.md)指南开始，获取快速介绍和上手示例。
:::

[Model Context Protocol](https://modelcontextprotocol.org/docs/concepts/architecture)（MCP，模型上下文协议）是一种标准化协议，使 AI 模型能够以结构化的方式与外部工具和资源进行交互。
可以将其视为 AI 模型与现实世界之间的桥梁——允许它们通过一致的接口访问数据库、API、文件系统以及其他外部服务。
它支持多种传输机制，以在不同环境中提供灵活性。

[MCP Java SDK](https://modelcontextprotocol.io/sdk/java/mcp-overview) 提供了模型上下文协议的 Java 实现，支持通过同步和异步通信模式与 AI 模型及工具进行标准化交互。

Spring AI 通过专用的 Boot Starter 和 MCP Java 注解全面拥抱 MCP，使得构建能够无缝连接到外部系统的复杂 AI 驱动型应用程序比以往更加简单。
这意味着 Spring 开发者可以参与到 MCP 生态系统的两端——既能构建使用 MCP 服务器的 AI 应用程序，也能创建将基于 Spring 的服务公开给更广泛 AI 社区的 MCP 服务器。
使用 [Spring Initializer](https://start.spring.io) 即可快速引导创建支持 MCP 的 AI 应用程序。

## MCP Java SDK 架构 {#_mcp_java_sdk_architecture}

::: tip
本节提供 [MCP Java SDK 架构](https://modelcontextprotocol.io/sdk/java/mcp-overview)的概述。
有关 Spring AI MCP 集成的内容，请参阅 [Spring AI MCP Boot Starter](#_spring_ai_mcp_integration) 文档。
:::

Java MCP 实现采用三层架构，以分离关注点，确保可维护性与灵活性：

![MCP Stack Architecture](/spring-ai/mcp/mcp-stack.svg)

*MCP 栈架构*

### 客户端/服务器层 (顶层) {#_clientserver_layer_top}

顶层处理主要的应用程序逻辑和协议操作：

- **McpClient** - 管理客户端操作和服务器连接
- **McpServer** - 处理服务端协议操作和客户端请求
- 两个组件均利用下方的会话层进行通信管理

### 会话层 (中间层) {#_session_layer_middle}

中间层管理通信模式并维护连接状态：

- **McpSession** - 核心会话管理接口
- **McpClientSession** - 客户端专用的会话实现
- **McpServerSession** - 服务端专用的会话实现

### 传输层 (底层) {#_transport_layer_bottom}

底层处理实际的消息传输和序列化：

- **McpTransport** - 管理 JSON-RPC 消息序列化和反序列化
- 支持多种传输实现（STDIO、HTTP/SSE、Streamable-HTTP 等）
- 为所有更高层级的通信提供基础

<table>
<thead>
<tr>
<th>

[MCP Client](https://modelcontextprotocol.io/sdk/java/mcp-client)

</th>
<th>

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

MCP Client 是模型上下文协议 (MCP) 架构中的关键组件，负责与 MCP 服务器建立和管理连接。它实现了协议的客户端部分，负责处理：

- 协议版本协商，以确保与服务器的兼容性
- 功能协商，以确定可用特性
- 消息传输与 JSON-RPC 通信
- 工具发现与执行
- 资源访问与管理
- 提示词系统交互
- 可选特性：

  - Roots 管理
  - 采样支持

- 同步和异步操作
- 传输选项：

  - 用于基于进程通信的 Stdio 传输
  - 基于 Java HttpClient 的 SSE 客户端传输
  - 用于响应式 HTTP 流式传输的 WebFlux SSE 客户端传输

</td>
<td>

![Java MCP Client Architecture](/spring-ai/mcp/java-mcp-client-architecture.jpg)

</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th>

[MCP Server](https://modelcontextprotocol.io/sdk/java/mcp-server)

</th>
<th>

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

MCP Server 是模型上下文协议 (MCP) 架构中的基础组件，向客户端提供工具、资源和功能。它实现了协议的服务端部分，负责处理：

- 服务端协议操作实现

  - 工具公开与发现
  - 基于 URI 访问的资源管理
  - 提示词模板提供与处理
  - 与客户端的功能协商
  - 结构化日志记录与通知

- 并发客户端连接管理
- 同步与异步 API 支持
- 传输实现：

  - Stdio、Streamable-HTTP、Stateless Streamable-HTTP、SSE

</td>
<td>

![Java MCP Server Architecture](/spring-ai/mcp/java-mcp-server-architecture.jpg)

</td>
</tr>
</tbody>
</table>

有关使用底层 MCP Client/Server API 的详细实现指南，请参阅 [MCP Java SDK 文档](https://modelcontextprotocol.io/sdk/java/mcp-overview)。
若要使用 Spring Boot 进行简化配置，请使用下文介绍的 MCP Boot Starter。

## Spring AI MCP 集成 {#_spring_ai_mcp_integration}

Spring AI 通过以下 Spring Boot Starter 提供 MCP 集成：

### [客户端 Starter](mcp-client-boot-starter-docs.html) {#_client_startersmcp_client_boot_starter_docs_html}

- `spring-ai-starter-mcp-client` - 核心 Starter，提供 `STDIO`、基于 Servlet 的 `Streamable-HTTP`、`Stateless Streamable-HTTP` 以及 `SSE` 支持
- `spring-ai-starter-mcp-client-webflux` - 基于 WebFlux 的 `Streamable-HTTP`、`Stateless Streamable-HTTP` 以及 `SSE` 传输实现

两个 Starter 的 Streamable-HTTP 连接也均可支持 MCP 2026-07-28（“现代”）协议修订版本，请参阅[现代连接](./mcp-client-boot-starter-docs.md#mcp-modern-connections)。

### [服务端 Starter](mcp-server-boot-starter-docs.html) {#_server_startersmcp_server_boot_starter_docs_html}

#### STDIO {#_stdio}

| 服务器类型 | 依赖项 | 属性 |
| --- | --- | --- |
| [标准输入/输出 (STDIO)](./mcp-stdio-sse-server-boot-starter-docs.md) | `spring-ai-starter-mcp-server` | `spring.ai.mcp.server.stdio=true` |
| [现代 STDIO](./mcp-modern-server-boot-starter-docs.md#_stdio_server) | `spring-ai-starter-mcp-server` | `spring.ai.mcp.server.stdio=true` 且 `spring.ai.mcp.server.protocol=MODERN` |

#### WebMVC {#_webmvc}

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

[SSE WebMVC](./mcp-stdio-sse-server-boot-starter-docs.md#_sse_webmvc_server)

</td>
<td>

`spring-ai-starter-mcp-server-webmvc`

</td>
<td>

`spring.ai.mcp.server.protocol=SSE` 或留空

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

[Stateless Streamable-HTTP WebMVC](./mcp-stateless-server-boot-starter-docs.md#_stateless_webmvc_server)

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

[现代 WebMVC](./mcp-modern-server-boot-starter-docs.md#_webmvc_server)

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

#### WebFlux (响应式) {#_webflux_reactive}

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

[SSE WebFlux](./mcp-stdio-sse-server-boot-starter-docs.md#_sse_webflux_server)

</td>
<td>

`spring-ai-starter-mcp-server-webflux`

</td>
<td>

`spring.ai.mcp.server.protocol=SSE` 或留空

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

[Stateless Streamable-HTTP WebFlux](./mcp-stateless-server-boot-starter-docs.md#_stateless_webflux_server)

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

[现代 WebFlux](./mcp-modern-server-boot-starter-docs.md#_webflux_server)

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

## [Spring AI MCP 注解](./mcp-annotations-overview.md) {#_spring_ai_mcp_annotations_mcp_annotations_overview_md}

除了编程式 MCP 客户端与服务器配置之外，Spring AI 还通过 [MCP 注解](./mcp-annotations-overview.md)模块为 MCP 服务器和客户端提供基于注解的方法处理。
该方法使用基于 Java 注解的简洁声明式编程模型，简化了 MCP 操作的创建与注册。

MCP 注解模块使开发者能够：

- 使用简单的注解创建 MCP 工具、资源和提示词
- 以声明方式处理客户端通知和请求
- 减少模板代码并提升可维护性
- 为工具形参自动生成 JSON Schema
- 访问特殊形参和上下文信息

主要特性包括：

- [服务端注解](./mcp-annotations-server.md)：`@McpTool`、`@McpResource`、`@McpPrompt`、`@McpComplete`
- [客户端注解](./mcp-annotations-client.md)：`@McpLogging`、`@McpSampling`、`@McpElicitation`、`@McpProgress`
- [特殊形参](./mcp-annotations-special-params.md)：`McpSyncServerExchange`、`McpAsyncServerExchange`、`McpTransportContext`、`McpMeta`
- **自动发现**：具有可配置包包含/排除功能的注解扫描
- **Spring Boot 集成**：与 MCP Boot Starter 无缝集成

## 升级到 Spring AI 2.0 {#_upgrading_to_spring_ai_2_0}

从 ***Spring AI 2.0*** 开始，Spring 专用的 MCP 传输实现（`mcp-spring-webflux` 和 `mcp-spring-webmvc`）不再由 MCP Java SDK 提供。它们已被移至 Spring AI 项目本身中。这是一项破坏性变更，对于直接引用这些传输构件或类的应用程序，需要更新依赖项和导入语句。

### Maven 依赖项 Group ID 变更 {#_maven_dependency_group_id_change}

`mcp-spring-webflux` 和 `mcp-spring-webmvc` 构件已从 `io.modelcontextprotocol.sdk` 组迁移至 `org.springframework.ai`。

**变更前 (MCP Java SDK &lt; 1.0.x 且 Spring AI &lt; 2.0.x)**

```xml
<dependency>
    <groupId>io.modelcontextprotocol.sdk</groupId>
    <artifactId>mcp-spring-webflux</artifactId>
</dependency>

<dependency>
    <groupId>io.modelcontextprotocol.sdk</groupId>
    <artifactId>mcp-spring-webmvc</artifactId>
</dependency>
```

**变更后 (MCP Java SDK &gt;= 1.0.x 且 Spring AI &gt;= 2.0.x)**

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>mcp-spring-webflux</artifactId>
</dependency>

<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>mcp-spring-webmvc</artifactId>
</dependency>
```

::: info
当使用 `spring-ai-bom` 或 Spring AI Starter 依赖项（`spring-ai-starter-mcp-server-webflux`、`spring-ai-starter-mcp-server-webmvc`、`spring-ai-starter-mcp-client-webflux`）时，***无需指定显式版本***——BOM 会自动进行管理。
:::

### Java 包重定位 {#_java_package_relocation}

所有传输类均已重定位至 `org.springframework.ai` 包。

**服务端传输类**

| 类 | 旧包 (MCP SDK) | 新包 (Spring AI) |
| --- | --- | --- |
| `WebFluxSseServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webflux.transport` |
| `WebFluxStreamableServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webflux.transport` |
| `WebFluxStatelessServerTransport` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webflux.transport` |
| `WebMvcSseServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webmvc.transport` |
| `WebMvcStreamableServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webmvc.transport` |
| `WebMvcStatelessServerTransport` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webmvc.transport` |

**客户端传输类**

| 类 | 旧包 (MCP SDK) | 新包 (Spring AI) |
| --- | --- | --- |
| `WebFluxSseClientTransport` | `io.modelcontextprotocol.client.transport` | `org.springframework.ai.mcp.client.webflux.transport` |
| `WebClientStreamableHttpTransport` | `io.modelcontextprotocol.client.transport` | `org.springframework.ai.mcp.client.webflux.transport` |

**导入语句更新示例**

```java
// 变更前
import io.modelcontextprotocol.server.transport.WebFluxSseServerTransportProvider;
import io.modelcontextprotocol.server.transport.WebMvcSseServerTransportProvider;
import io.modelcontextprotocol.client.transport.WebFluxSseClientTransport;
import io.modelcontextprotocol.client.transport.WebClientStreamableHttpTransport;

// 变更后
import org.springframework.ai.mcp.server.webflux.transport.WebFluxSseServerTransportProvider;
import org.springframework.ai.mcp.server.webmvc.transport.WebMvcSseServerTransportProvider;
import org.springframework.ai.mcp.client.webflux.transport.WebFluxSseClientTransport;
import org.springframework.ai.mcp.client.webflux.transport.WebClientStreamableHttpTransport;
```

### MCP SDK 版本要求 {#_mcp_sdk_version_requirement}

Spring AI 2.0 需要 ***MCP Java SDK 1.0.0***（RC1 或更高版本）。SDK 版本已从 `0.18.x` 升级到 `1.0.x` 发布线。请相应地更新您的 BOM 或显式版本。

### Spring Boot 自动配置用户 {#_spring_boot_auto_configuration_users}

如果您***完全依赖***通过 Spring AI Starter 提供的 ***Spring Boot 自动配置***，则***无需***更改任何 Java 代码。自动配置内部已更新为引用新包。您只需按照上文说明更新 `pom.xml`/`build.gradle` 依赖项坐标即可。

## 其他资源 {#_additional_resources}

- [MCP 注解文档](./mcp-annotations-overview.md)
- [MCP 客户端 Boot Starter 文档](mcp-client-boot-starter-docs.html)
- [MCP 服务端 Boot Starter 文档](mcp-server-boot-starter-docs.html)
- [MCP 实用工具文档](mcp-helpers.html)
- [Model Context Protocol 规范](https://modelcontextprotocol.github.io/specification/)