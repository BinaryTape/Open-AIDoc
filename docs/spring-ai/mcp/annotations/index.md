# MCP 注解

Spring AI MCP Annotations 模块为 Java 中的 [Model Context Protocol (MCP)](https://modelcontextprotocol.io) 服务器与客户端提供基于注解的方法处理。
它通过使用 Java 注解的整洁、声明式方法，简化了 MCP 服务器方法与客户端处理程序的创建和注册。

MCP 注解使开发者能够使用声明式注解创建并注册 MCP 操作处理程序。
该方法通过减少模板代码并提高可维护性，简化了 MCP 服务器和客户端功能的实现。

此库构建在 [MCP Java SDK](https://github.com/modelcontextprotocol/java-sdk) 之上，为实现 MCP 服务器和客户端提供更高层级的、基于注解的编程模型。

## 架构 {#_architecture}

MCP 定义了客户端提供的功能、服务器提供的功能以及两者共同使用的功能。
下图展示了各项功能以及实现它们的 Spring AI 注解或 API。
选择某项功能即可转到其说明。

![Spring AI 中的 MCP 客户端与服务器功能](/spring-ai/mcp-capabilities.svg)

标有星号的功能仅适用于旧版连接；请参阅[协议支持](#protocol-support)。

MCP Annotations 模块包含以下内容：

### 服务器注解 {#_server_annotations}

对于 MCP 服务器，提供了以下注解：

- `@McpTool` - 实现 MCP 工具，支持自动生成 JSON 架构
- `@McpResource` - 通过 URI 模板提供对资源的访问
- `@McpPrompt` - 生成提示消息
- `@McpComplete` - 提供自动补全功能

### 客户端注解 {#_client_annotations}

对于 MCP 客户端，提供了以下注解：

- `@McpLogging` - 处理日志消息通知
- `@McpSampling` - 处理采样请求
- `@McpElicitation` - 处理用于收集额外信息的启发请求
- `@McpProgress` - 处理长时间运行操作期间的进度通知
- `@McpToolListChanged` - 处理工具列表变更通知
- `@McpResourceListChanged` - 处理资源列表变更通知
- `@McpPromptListChanged` - 处理提示列表变更通知

客户端注解既适用于旧版连接，也适用于采用 MCP 2026-07-28（“现代”）协议修订版本的连接，请参阅[现代连接](../client/modern.md)。

### 特殊形参和注解 {#_special_parameters_and_annotations}

- `McpSyncRequestContext` - 用于同步操作的特殊形参类型，提供了一个统一接口以访问 MCP 请求上下文，包括原始请求、服务器交换（server exchange）、传输上下文，以及用于日志记录、进度、采样、启发和根访问的便捷方法。
  该形参会自动注入，并且在生成 JSON 架构时被排除在外。
  ***在 Complete、Prompt、Resource 和 Tool 方法中受支持。***
  无状态服务器会跳过声明该形参的方法，并输出警告。
- `McpAsyncRequestContext` - 用于异步操作的特殊形参类型，提供与 `McpSyncRequestContext` 相同的统一接口，但具有反应式（基于 Mono）返回值类型。
  该形参会自动注入，并且在生成 JSON 架构时被排除在外。
  ***在 Complete、Prompt、Resource 和 Tool 方法中受支持。***
- `McpTransportContext` - 用于无状态操作的特殊形参类型，提供对传输级上下文的轻量级访问，无需完整的服务器交换功能。
  该形参会自动注入，并且在生成 JSON 架构时被排除在外。
- `@McpProgressToken` - 标记一个方法形参以从请求中接收进度令牌。
  该形参会自动注入，并且在生成的 JSON 架构中被排除在外。
  ***注意：*** 当使用 `McpSyncRequestContext` 或 `McpAsyncRequestContext` 时，可以通过 `ctx.request().progressToken()` 访问进度令牌，而无需使用此注解。
- `McpMeta` - 特殊形参类型，提供对来自 MCP 请求、通知和结果的元数据的访问。
  该形参会自动注入，并且在形参数量限制和 JSON 架构生成中被排除在外。
  ***注意：*** 当使用 `McpSyncRequestContext` 或 `McpAsyncRequestContext` 时，可以改为通过 `ctx.requestMeta()` 获取元数据。
- `MetaProvider` - 实现该接口以提供工具、提示和资源声明的 `_meta` 字段数据。
  通过 `@McpTool`、`@McpPrompt` 和 `@McpResource` 的 `metaProvider` 特性进行引用。

## 协议支持 {#protocol-support}

这些注解适用于两个协议代际：旧版修订版本（2025-11-25 及更早版本）和 2026-07-28 修订版本。
2026-07-28 修订版本没有会话，也没有从服务器到客户端的请求，因此有少数注解和形参仅适用于其中某一代协议。
有关差异，请参阅[现代还是旧版？](../index.md#modern-or-legacy)。

<table>
<thead>
<tr>
<th>

注解或形参

</th>
<th>

旧版

</th>
<th>

2026-07-28

</th>
<th>

说明

</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4">

服务器

</td>
</tr>
<tr>
<td>

`@McpTool`、`@McpResource`、`@McpPrompt`、`@McpComplete`

</td>
<td>

是

</td>
<td>

是

</td>
<td>

在 2026-07-28 服务器上，补全属于其对应的提示或资源模板。

</td>
</tr>
<tr>
<td>

`requiredCapabilities` 特性

</td>
<td>

否

</td>
<td>

是

</td>
<td>

在旧版服务器上会被忽略并输出警告。

</td>
</tr>
<tr>
<td>

`@McpResource` 的 `ttlMs` 与 `cacheScope` 特性

</td>
<td>

否

</td>
<td>

是

</td>
<td>

在旧版服务器上会被忽略并输出警告。

</td>
</tr>
<tr>
<td>

`McpSyncServerExchange`、`McpAsyncServerExchange`

</td>
<td>

是

</td>
<td>

否

</td>
<td>

没有可用于回调的会话。
旧版无状态服务器会跳过声明它们的方法，并输出警告。

</td>
</tr>
<tr>
<td>

`McpSyncRequestContext`、`McpAsyncRequestContext`

</td>
<td>

是

</td>
<td>

否

</td>
<td>

改为使用 `McpModernRequestContext`。
旧版无状态服务器会跳过声明它们的方法，并输出警告。

</td>
</tr>
<tr>
<td>

`McpModernRequestContext`、`McpSyncNotifier`、`McpAsyncNotifier`

</td>
<td>

否

</td>
<td>

是

</td>
<td>

请参阅[编程模型](../server/modern.md#_programming_model)。

</td>
</tr>
<tr>
<td colspan="4">

客户端

</td>
</tr>
<tr>
<td>

`@McpElicitation`、`@McpProgress`

</td>
<td>

是

</td>
<td>

是

</td>
<td>

请参阅[启发与进度处理程序](../client/modern.md#_elicitation_and_progress_handlers)。

</td>
</tr>
<tr>
<td>

`@McpToolListChanged`、`@McpResourceListChanged`、`@McpPromptListChanged`

</td>
<td>

是

</td>
<td>

是

</td>
<td>

2026-07-28 连接仅在设置 `listen=true` 时才会调用它们。

</td>
</tr>
<tr>
<td>

`@McpSampling`、`@McpLogging`

</td>
<td>

是

</td>
<td>

否

</td>
<td>

2026-07-28 修订版本既没有采样请求也没有日志记录请求；启动时会记录警告。

</td>
</tr>
</tbody>
</table>

## 快速入门 {#_getting_started}

### 依赖项 {#_dependencies}

将 MCP 注解依赖项添加到您的项目中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-mcp-annotations</artifactId>
</dependency>
```

当您使用任何 MCP Boot Starter 时，MCP 注解都会自动包含在内：

- `spring-ai-starter-mcp-client`
- `spring-ai-starter-mcp-client-webflux`
- `spring-ai-starter-mcp-server`
- `spring-ai-starter-mcp-server-webflux`
- `spring-ai-starter-mcp-server-webmvc`

### 配置 {#_configuration}

使用 MCP Boot Starter 时，默认启用注解扫描。
您可以使用以下属性配置扫描行为：

#### 客户端注解扫描器 {#_client_annotation_scanner}

```yaml
spring:
  ai:
    mcp:
      client:
        annotation-scanner:
          enabled: true  # Enable/disable annotation scanning
```

#### 服务器注解扫描器 {#_server_annotation_scanner}

```yaml
spring:
  ai:
    mcp:
      server:
        annotation-scanner:
          enabled: true  # Enable/disable annotation scanning
```

## 快速示例 {#_quick_example}

以下是使用 MCP 注解创建计算器工具的简单示例：

```java
@Component
public class CalculatorTools {

    @McpTool(name = "add", description = "Add two numbers together")
    public int add(
            @McpToolParam(description = "First number", required = true) int a,
            @McpToolParam(description = "Second number", required = true) int b) {
        return a + b;
    }

    @McpTool(name = "multiply", description = "Multiply two numbers")
    public double multiply(
            @McpToolParam(description = "First number", required = true) double x,
            @McpToolParam(description = "Second number", required = true) double y) {
        return x * y;
    }
}
```

以及一个用于日志记录的简单客户端处理程序：

```java
@Component
public class LoggingHandler {

    @McpLogging(clients = "my-server")
    public void handleLoggingMessage(LoggingMessageNotification notification) {
        System.out.println("Received log: " + notification.level() +
                          " - " + notification.data());
    }
}
```

借助 Spring Boot 自动配置，这些带有注解的 Bean 会被自动检测并注册到 MCP 服务器或客户端。

## 文档 {#_documentation}

- [客户端注解](./client.md) - 客户端注解详细指南
- [服务器注解](./server.md) - 服务器注解详细指南
- [特殊形参](./special-params.md) - 特殊形参类型指南
- [示例](./examples.md) - 完整示例与用例

## 其他资源 {#_additional_resources}

- [MCP 概览](../index.md)
- [MCP Client Boot Starter](../client/index.md)
- [MCP Server Boot Starter](../server/index.md)
- [模型上下文协议规范 (Model Context Protocol Specification)](https://modelcontextprotocol.io/specification/latest)