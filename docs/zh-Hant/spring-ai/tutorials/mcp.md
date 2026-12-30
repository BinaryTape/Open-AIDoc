# 組建與使用 MCP 伺服器

模型上下文協定（Model Context Protocol，MCP）規範了 AI 應用程式與外部工具和資源互動的標準方式。

Spring 很早就作為重要貢獻者加入了 MCP 生態系統，協助開發與維護作為 Java MCP 實作基礎的[官方 MCP Java SDK](https://github.com/modelcontextprotocol/java-sdk)。
在此貢獻的基礎上，Spring AI 透過 Boot Starter 與註解提供 MCP 支援，讓組建 MCP 伺服器與用戶端變得輕而易舉。

## 介紹影片 {#_introduction_video}

***[Model Context Protocol (MCP) 介紹 - YouTube](https://www.youtube.com/watch?v=FLpS7OfD5-s)***

從這裡開始瀏覽 Model Context Protocol 的入門概覽，了解核心概念與架構。

## 完整教學與原始碼 {#_complete_tutorial_and_source_code}

***📖 部落格教學：***[Connect Your AI to Everything](https://spring.io/blog/2025/09/16/spring-ai-mcp-intro-blog)

***💻 完整原始碼：***[MCP 天氣範例存儲庫](https://github.com/tzolov/spring-ai-mcp-blogpost)

該教學涵蓋了使用 Spring AI 進行 MCP 開發的要點，包含進階功能與部署模式。
以下所有程式碼範例均取自此教學。

## 快速入門 {#_quick_start}

最快的入門方式是使用 Spring AI 基於註解的方法。
以下範例來自部落格教學：

### 簡易 MCP 伺服器 {#_simple_mcp_server}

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

新增相依性並進行配置：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server-webmvc</artifactId>
</dependency>
```

```properties
spring.ai.mcp.server.protocol=STREAMABLE
```

### 簡易 MCP 用戶端 {#_simple_mcp_client}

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

新增相依性並進行配置：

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

用戶端連接到連接埠 8080 上的伺服器。
若用戶端應用程式也執行 Web 伺服器，請為其指定另一個連接埠，例如使用 `server.port=8081`。

## 學習資源 {#_learning_resources}

### 實作影片 {#_implementation_video}

***[Spring AI Model Context Protocol (MCP) 整合 - YouTube](https://www.youtube.com/watch?v=hmEVUtulHTI)***

Spring AI 的 MCP 整合影片逐步解說，涵蓋伺服器與用戶端的實作。

## 其他範例存儲庫 {#_additional_examples_repository}

除了教學範例之外，[Spring AI Examples](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol) 存儲庫還包含許多 MCP 實作。

### 建議的入門起點 {#_recommended_starting_points}

**基於註解的範例**

- [完整註解範例](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/mcp-annotations/) - 所有註解功能 (Client &amp; Server)
- [使用註解進行取樣](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/sampling-annotations) - 進階雙向 AI (Client &amp; Server)
- [MCP 天氣教學](https://github.com/tzolov/spring-ai-mcp-blogpost) - 完整教學原始碼 (Client &amp; Server)

### 依使用案例 {#_by_use_case}

***天氣服務：***

- [WebFlux 天氣伺服器](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/weather/starter-webflux-server)
- [WebMVC 天氣伺服器](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/weather/starter-webmvc-server)

***資料整合：***

- [檔案系統存取伺服器](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/filesystem)

***Web 整合：***

- [Brave 搜尋聊天機器人](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/web-search/brave-chatbot)

***用戶端範例：***

- [基本 MCP 用戶端](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/client-starter/starter-default-client)
- [註解用戶端](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/mcp-annotations/mcp-annotations-client)

## 社群資源 {#_community_resources}

- [Awesome Spring AI](https://github.com/spring-ai-community/awesome-spring-ai) - 社群範例與資源
- [官方 MCP 規範](https://modelcontextprotocol.org/)
- [官方 MCP Java SDK](https://github.com/modelcontextprotocol/java-sdk) - 由 Spring 團隊開發的 Java SDK
- [MCP Java SDK 文件](https://java.sdk.modelcontextprotocol.io/latest/overview/)

## 參考文件 {#_reference_documentation}

- [MCP 概覽與架構](../mcp/index.md)
- [MCP 註解指南](../mcp/annotations/index.md)
- [伺服器 Boot Starter](../mcp/server/index.md)
- [用戶端 Boot Starter](../mcp/client/index.md)