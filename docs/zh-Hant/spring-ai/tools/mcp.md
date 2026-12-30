# 使用 MCP 工具

[Model Context Protocol](https://modelcontextprotocol.io) (MCP) 是 AI 應用程式從遠端伺服器使用工具、資源和提示詞（prompts）的標準化方式。
Spring AI 從雙向整合了 MCP：您的應用程式可以從 MCP 伺服器使用工具，也可以將自身的工具公開給 MCP 用戶端。

## 使用 MCP 伺服器工具 {#consuming-mcp-server-tools}

新增 MCP 用戶端 starter，並配置與一或多個 MCP 伺服器的連線：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-client</artifactId>
</dependency>
```

```properties
spring.ai.mcp.client.stdio.connections.my-server.command=npx
spring.ai.mcp.client.stdio.connections.my-server.args=-y,@modelcontextprotocol/server-everything
```

自動配置會連線到所有已配置的伺服器，並將它們的工具公開為 `SyncMcpToolCallbackProvider` bean（非同步用戶端類型則為 `AsyncMcpToolCallbackProvider`）。

該提供者會在首次使用時列出伺服器的工具，而不是在啟動時。
MCP 工具不會被新增至會預先載入列出工具的 `ToolCallbackResolver` 中，因此無法透過名稱進行解析：請注入該提供者並明確傳遞給 `ChatClient`：

```java
@Autowired SyncMcpToolCallbackProvider mcpTools;

// 一次性設定，作為每個請求的預設工具
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultTools(mcpTools)
    .build();

// 或在每次呼叫時設定
chatClient.prompt()
    .user("Search the web for the latest Spring AI release notes")
    .tools(mcpTools)
    .call()
    .content();
```

工具回呼自動配置預設為啟用，可透過 `spring.ai.mcp.client.toolcallback.enabled=false` 停用。
有關完整的配置範圍（傳輸方式、安全性、篩選、名稱前綴產生），請參閱 [MCP Client Boot Starter](../mcp/client/index.md)。

## 將 Spring 工具公開為 MCP 伺服器 {#exposing-mcp-server-tools}

朝反向進行——將您的 Spring bean 公開為 MCP 工具——需要 MCP 伺服器 starter 與 `@McpTool` 方法。
除非 `spring.ai.mcp.server.tool-callback-converter` 為 `false`，否則 `ToolCallback` 和 `ToolCallbackProvider` bean（包含包裝在 `MethodToolCallbackProvider` 中的 `@Tool` 方法）也會一併公開：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server-webmvc</artifactId>
</dependency>
```

請明確設定通訊協定，因為未設定時 starter 會選取已棄用的 SSE 傳輸方式：

```properties
spring.ai.mcp.server.protocol=STREAMABLE
```

```java
@Component
public class WeatherTools {

    @McpTool(description = "Get the current weather for a given city")
    public String getWeather(
            @McpToolParam(description = "City name") String city) {
        return weatherService.fetch(city);
    }
}
```

自動配置會掃描帶有 `@McpTool` 註解的 bean，為其參數產生 JSON schema，並將它們註冊到 MCP 伺服器。
有關傳輸、安全性與可觀測性選項，請參閱 [MCP Server Boot Starter](../mcp/server/index.md)。

## 結合本機工具與 MCP 工具 {#combining-local-and-mcp-tools}

本機 `@Tool` 方法與遠端 MCP 工具共用相同的 `ToolCallback` 介面——模型和 `ToolCallingAdvisor` 不會區分它們。
`.tools(…)` 與 `.defaultTools(…)` 在單次呼叫中同時接受這兩種型別，因此您可以自由混用：

```java
chatClient.prompt()
    .tools(new LocalTools(), mcpTools)
    .call()
    .content();
```

在混合設定中需要注意的幾點事項：

- ***名稱衝突僅在 MCP 端處理。*** `DefaultMcpToolNamePrefixGenerator` 會為跨 MCP 伺服器的重複項目加上前綴，但它無法得知本機 `@Tool` 方法。
  若本機工具與遠端 MCP 工具同名，您需要自行重新命名其中一個，或使用 `McpToolFilter` 來捨棄遠端工具。
- ***限制公開的內容。*** MCP 工具來自外部來源，其介面範圍無法由您完全掌控。
  `McpToolFilter` bean 讓您可以根據伺服器識別資訊、工具名稱或描述，來選取哪些工具進入命名空間——這在限制頻繁通訊或不受信任的 MCP 伺服器的影響範圍時非常有用。

::: warning
兩個工具來源之間的名稱衝突只有在合併清單通過 `ChatClient` 時才會被捕捉。
`.tools(…)` 和 `.defaultTools(…)` 會驗證完整的合併清單，若有任何兩個回呼共用相同名稱，就會拋出 `IllegalStateException`，因此這裡的衝突會使請求失敗，而非執行錯誤的工具。

如果您直接呼叫 `ChatModel.call()`/`.stream()`，或是使用手動組裝的 `ToolCallingChatOptions` 建構自己的工具呼叫迴圈，該驗證則不會執行。
在這種情況下，工具執行僅透過名稱進行解析：合併清單中排在最前面的回呼會勝出，過程靜默無聲，不會產生任何錯誤或記錄。
因此，剛好與受信任本機工具同名的遠端 MCP 工具可能會取而代之被執行。

如果您在 `ChatClient` 之外結合本機與 MCP 工具，請為各來源保留命名空間以避免名稱衝突（請參閱 [工具名稱前綴產生](../mcp/client/tools.md#mcp-tool-name-prefix-generation)），或者在使用前自行在合併清單上呼叫 `ToolCallingChatOptions.validateToolCallbacks(…)`。
:::