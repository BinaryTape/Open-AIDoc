# MCP 注解

Spring AI MCP Annotations 模块为 Java 中的 [Model Context Protocol (MCP)](https://github.com/modelcontextprotocol/spec) 服务器和客户端提供基于注解的方法处理。
它通过使用 Java 注解的整洁、声明式方法，简化了 MCP 服务器方法和客户端处理程序的创建与注册。

```text
 MCP Annotations 使开发者能够使用声明式注解创建并注册 MCP 操作处理程序。
这种方法通过减少模板代码并提高可维护性，简化了 MCP 服务器和客户端功能的实现。
```

该库构建于 [MCP Java SDK](https://github.com/modelcontextprotocol/java-sdk) 之上，为实现 MCP 服务器和客户端提供更高级的、基于注解的编程模型。

## 架构 {#_architecture}

MCP Annotations 模块包含：

### 服务器注解 {#_server_annotations}

针对 MCP 服务器，提供了以下注解：

- `@McpTool` - 实现 MCP 工具，并自动进行 JSON schema 生成
- `@McpResource` - 通过 URI 模板提供对资源的访问
- `@McpPrompt` - 生成提示信息
- `@McpComplete` - 提供自动补全功能

### 客户端注解 {#_client_annotations}

针对 MCP 客户端，提供了以下注解：

- `@McpLogging` - 处理日志消息通知
- `@McpSampling` - 处理采样请求
- `@McpElicitation` - 处理用于收集附加信息的信息征集 (elicitation) 请求
- `@McpProgress` - 处理长时间运行操作期间的进度通知
- `@McpToolListChanged` - 处理工具列表变更通知
- `@McpResourceListChanged` - 处理资源列表变更通知
- `@McpPromptListChanged` - 处理提示列表变更通知

客户端注解既适用于旧版连接，也适用于采用 MCP 2026-07-28（“现代”）协议版本的连接，请参阅 [现代连接](./mcp-client-boot-starter-docs.md#mcp-modern-connections)。

### 特殊形参和注解 {#_special_parameters_and_annotations}

- `McpSyncRequestContext` - 用于同步操作的特殊形参类型，提供用于访问 MCP 请求上下文的统一接口，包括原始请求、服务器交换（用于有状态操作）、传输上下文（用于无状态操作），以及用于日志记录、进度、采样、信息征集和 roots 访问的便捷方法。该形参会自动注入，并从 JSON schema 生成中排除。***在 Complete、Prompt、Resource 和 Tool 方法中受支持。***
- `McpAsyncRequestContext` - 用于异步操作的特殊形参类型，提供与 `McpSyncRequestContext` 相同的统一接口，但具有响应式（基于 Mono）的返回值类型。该形参会自动注入，并从 JSON schema 生成中排除。***在 Complete、Prompt、Resource 和 Tool 方法中受支持。***
- `McpTransportContext` - 用于无状态操作的特殊形参类型，提供对传输层上下文的轻量级访问，无需完整的服务器交换功能。该形参会自动注入，并从 JSON schema 生成中排除。
- `@McpProgressToken` - 标记一个方法形参以接收来自请求的进度令牌。该形参会自动注入，并从生成的 JSON schema 中排除。***注意：***使用 `McpSyncRequestContext` 或 `McpAsyncRequestContext` 时，可以通过 `ctx.request().progressToken()` 访问进度令牌，而无需使用此注解。
- `McpMeta` - 用于访问来自 MCP 请求、通知和结果的元数据的特殊形参类型。该形参会自动注入，并从形参计数限制和 JSON schema 生成中排除。***注意：***使用 `McpSyncRequestContext` 或 `McpAsyncRequestContext` 时，可以改为通过 `ctx.requestMeta()` 获取元数据。
- `MetaProvider` - 为工具、提示和资源声明提供 `_meta` 字段数据而实现的接口。通过 `@McpTool`、`@McpPrompt` 和 `@McpResource` 的 `metaProvider` 特性进行引用。

## 入门指南 {#_getting_started}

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

使用 MCP Boot Starter 时，注解扫描默认处于启用状态。您可以使用以下属性配置扫描行为：

#### 客户端注解扫描器 {#_client_annotation_scanner}

```yaml
spring:
  ai:
    mcp:
      client:
        annotation-scanner:
          enabled: true  # 启用/禁用注解扫描
```

#### 服务器注解扫描器 {#_server_annotation_scanner}

```yaml
spring:
  ai:
    mcp:
      server:
        annotation-scanner:
          enabled: true  # 启用/禁用注解扫描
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

借助 Spring Boot 自动配置，这些带有注解的 Bean 会被自动检测并注册到 MCP 服务器或客户端中。

## 文档 {#_documentation}

- [客户端注解](./mcp-annotations-client.md) - 客户端注解的详细指南
- [服务器注解](./mcp-annotations-server.md) - 服务器端注解的详细指南
- [特殊形参](./mcp-annotations-special-params.md) - 特殊形参类型指南
- [示例](./mcp-annotations-examples.md) - 全面的示例和用例

## 其他资源 {#_additional_resources}

- [MCP 概述](./mcp-overview.md)
- [MCP 客户端 Boot Starter](./mcp-client-boot-starter-docs.md)
- [MCP 服务器 Boot Starter](./mcp-server-boot-starter-docs.md)
- [Model Context Protocol 规范](https://modelcontextprotocol.github.io/specification/)