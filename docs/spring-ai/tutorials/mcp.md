# 构建与使用 MCP 服务器

模型上下文协议（Model Context Protocol，简称 MCP）对 AI 应用程序与外部工具及资源之间的交互进行了标准化。

Spring 作为核心贡献者很早就加入了 MCP 生态系统，协助开发和维护了[官方 MCP Java SDK](https://github.com/modelcontextprotocol/java-sdk)，该 SDK 为基于 Java 的 MCP 实现提供了基础。
在此贡献的基础上，Spring AI 通过 Boot Starter 和注解提供了 MCP 支持，让构建 MCP 服务器和客户端都变得简单轻松。

## 介绍视频 {#_introduction_video}

***[Model Context Protocol (MCP) 简介 - YouTube](https://www.youtube.com/watch?v=FLpS7OfD5-s)***

由此开始了解 Model Context Protocol 的入门概览，其中解释了核心概念与架构。

## 完整教程与源代码 {#_complete_tutorial_and_source_code}

***📖 博客教程：***[Connect Your AI to Everything](https://spring.io/blog/2025/09/16/spring-ai-mcp-intro-blog)

***💻 完整源代码：***[MCP 天气示例仓库](https://github.com/tzolov/spring-ai-mcp-blogpost)

该教程涵盖了使用 Spring AI 进行 MCP 开发的基础要点，包括高级功能以及部署模式。
以下所有代码示例均摘自此教程。

## 快速入门 {#_quick_start}

最快的上手方式是采用 Spring AI 基于注解的方法。
以下示例均来自该博客教程：

### 简易 MCP 服务器 {#_simple_mcp_server}

```java
@Service
public class WeatherService {

    @McpTool(description = "Get current temperature for a location")
    public String getTemperature(
            @McpToolParam(description = "City name", required = true) String city) {
        return String.format("Current temperature in %s: 22°C", city);
    }
}
```

添加依赖项并进行配置：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server-webmvc</artifactId>
</dependency>
```

```properties
spring.ai.mcp.server.protocol=STREAMABLE
```

### 简易 MCP 客户端 {#_simple_mcp_client}

```java
@Bean
public CommandLineRunner demo(ChatClient.Builder chatClientBuilder, ToolCallbackProvider mcpTools) {
    return args -> {
        String response = chatClientBuilder.build()
            .prompt("What's the weather like in Paris?")
            .tools(mcpTools)
            .call()
            .content();
        System.out.println(response);
    };
}
```

添加依赖项并进行配置：

```xml
<dependency>
  <groupId>org.springframework.ai</groupId>
  <artifactId>spring-ai-starter-mcp-client</artifactId>
</dependency>
```

```yaml
spring:
  ai:
    mcp:
      client:
        streamable-http:
          connections:
            weather-server:
              url: http://localhost:8080
```

客户端会连接到位于 8080 端口上的服务器。
如果客户端应用程序也运行了 Web 服务器，请为其分配另一个端口，例如设置 `server.port=8081`。

## 学习资源 {#_learning_resources}

### 实现视频 {#_implementation_video}

***[Spring AI Model Context Protocol (MCP) 集成 - YouTube](https://www.youtube.com/watch?v=hmEVUtulHTI)***

一段介绍 Spring AI 的 MCP 集成的实操视频演示，涵盖了服务器端和客户端两者的实现。

## 其他示例仓库 {#_additional_examples_repository}

除教程示例外，[Spring AI Examples](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol) 仓库还包含大量的 MCP 实现。

### 推荐入门示例 {#_recommended_starting_points}

**基于注解的示例**

- [完整注解示例](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/mcp-annotations/) - 所有注解功能（客户端与服务器）
- [使用注解进行采样](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/sampling-annotations) - 高级双向 AI（客户端与服务器）
- [MCP 天气教程](https://github.com/tzolov/spring-ai-mcp-blogpost) - 完整教程源代码（客户端与服务器）

### 按用例划分 {#_by_use_case}

***天气服务：***

- [WebFlux 天气服务器](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/weather/starter-webflux-server)
- [WebMVC 天气服务器](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/weather/starter-webmvc-server)

***数据集成：***

- [文件系统访问服务器](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/filesystem)

***Web 集成：***

- [Brave Search 聊天机器人](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/web-search/brave-chatbot)

***客户端示例：***

- [基础 MCP 客户端](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/client-starter/starter-default-client)
- [注解客户端](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/mcp-annotations/mcp-annotations-client)

## 社区资源 {#_community_resources}

- [Awesome Spring AI](https://github.com/spring-ai-community/awesome-spring-ai) - 社区示例与资源
- [官方 MCP 规范](https://modelcontextprotocol.org/)
- [官方 MCP Java SDK](https://github.com/modelcontextprotocol/java-sdk) - 由 Spring 团队开发的 Java SDK
- [MCP Java SDK 文档](https://java.sdk.modelcontextprotocol.io/latest/overview/)

## 参考文档 {#_reference_documentation}

- [MCP 概览与架构](../mcp/index.md)
- [MCP 注解指南](../mcp/annotations/index.md)
- [服务器 Boot Starter](../mcp/server/index.md)
- [客户端 Boot Starter](../mcp/client/index.md)