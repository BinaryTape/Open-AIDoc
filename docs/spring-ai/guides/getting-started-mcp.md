# Model Context Protocol (MCP) 入门

Model Context Protocol (MCP) 规范了 AI 应用程序与外部工具和资源交互的方式。

Spring 作为核心贡献者早期便加入了 MCP 生态系统，协助开发并维护了 [官方 MCP Java SDK](https://github.com/modelcontextprotocol/java-sdk)，该 SDK 为基于 Java 的 MCP 实现奠定了基础。
在此贡献的基础上，Spring AI 通过 Boot Starter 和注解提供了 MCP 支持，让构建 MCP 服务器和客户端变得轻松简单。

## 介绍视频 {#_introduction_video}

***[Model Context Protocol (MCP) 介绍 - YouTube](https://www.youtube.com/watch?v=FLpS7OfD5-s)***

从这里开始了解 Model Context Protocol 的入门概述，其中讲解了核心概念与架构。

## 完整教程与源代码 {#_complete_tutorial_and_source_code}

***📖 博客教程：*** [将你的 AI 连接到一切](https://spring.io/blog/2025/09/16/spring-ai-mcp-intro-blog)

***💻 完整源代码：*** [MCP 天气示例仓库](https://github.com/tzolov/spring-ai-mcp-blogpost)

该教程涵盖了使用 Spring AI 进行 MCP 开发的基本要点，包括高级功能以及部署模式。
以下所有代码示例均源自该教程。

## 快速入门 {#_quick_start}

最快的上手方式是使用 Spring AI 基于注解的方法。以下示例来自博客教程：

### 简单 MCP 服务器 {#_simple_mcp_server}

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

### 简单 MCP 客户端 {#_simple_mcp_client}

```java
@Bean
public CommandLineRunner demo(ChatClient chatClient, ToolCallbackProvider mcpTools) {
    return args -> {
        String response = chatClient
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

## 学习资源 {#_learning_resources}

### 实现视频 {#_implementation_video}

***[Spring AI Model Context Protocol (MCP) 集成 - YouTube](https://www.youtube.com/watch?v=hmEVUtulHTI)***

Spring AI MCP 集成的视频演练，涵盖了服务器和客户端的实现。

## 其他示例仓库 {#_additional_examples_repository}

除了教程中的示例外，[Spring AI Examples](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol) 仓库还包含大量 MCP 实现。

### 推荐起始点 {#_recommended_starting_points}

**基于注解的示例**

- [完整注解示例](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/mcp-annotations/) - 所有注解功能（客户端与服务器）
- [使用注解进行采样](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/sampling/annotations/) - 高级双向 AI（客户端与服务器）
- [MCP 天气教程](https://github.com/tzolov/spring-ai-mcp-blogpost) - 完整教程源代码（客户端与服务器）

### 按用例分类 {#_by_use_case}

***天气服务：***

- [WebFlux 天气服务器](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/weather/starter-webflux-server)
- [受 OAuth2 保护的天气服务器](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/weather/starter-webmvc-oauth2-server)

***数据集成：***

- [SQLite AI 聊天机器人](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/sqlite/chatbot)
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
- [MCP Java SDK 文档](https://modelcontextprotocol.io/sdk/java/mcp-overview)

## 参考文档 {#_reference_documentation}

- [MCP 概述与架构](../api/mcp/mcp-overview.md)
- [MCP 注解指南](../api/mcp/mcp-annotations-overview.md)
- [服务器 Boot Starter](../api/mcp/mcp-server-boot-starter-docs.md)
- [客户端 Boot Starter](../api/mcp/mcp-client-boot-starter-docs.md)