# MCP 註解

Spring AI MCP Annotations 模組為 Java 中的 [Model Context Protocol (MCP)](https://github.com/modelcontextprotocol/spec) 伺服器與用戶端提供基於註解的方法處理功能。
它透過使用 Java 註解的簡潔、宣告式方法，簡化了 MCP 伺服器方法與用戶端處理常式的建立與註冊。

```text
 MCP 註解使開發人員能夠使用宣告式註解建立並註冊 MCP 操作處理常式。
這種方法透過減少樣板程式碼並提高可維護性，簡化了 MCP 伺服器與用戶端功能的實作。
```

此程式庫建置於 [MCP Java SDK](https://github.com/modelcontextprotocol/java-sdk) 之上，為實作 MCP 伺服器與用戶端提供了更高階、基於註解的程式設計模型。

## 架構 {#_architecture}

MCP Annotations 模組包含：

### 伺服器註解 {#_server_annotations}

針對 MCP 伺服器，提供了以下註解：

- `@McpTool` - 實作 MCP 工具，並具備自動產生 JSON 架構功能
- `@McpResource` - 透過 URI 範本提供對資源的存取
- `@McpPrompt` - 產生提示訊息
- `@McpComplete` - 提供自動補全功能

### 用戶端註解 {#_client_annotations}

針對 MCP 用戶端，提供了以下註解：

- `@McpLogging` - 處理記錄訊息通知
- `@McpSampling` - 處理取樣 (sampling) 請求
- `@McpElicitation` - 處理用於收集額外資訊的誘詢 (elicitation) 請求
- `@McpProgress` - 處理長時間執行操作期間的進度通知
- `@McpToolListChanged` - 處理工具清單變更通知
- `@McpResourceListChanged` - 處理資源清單變更通知
- `@McpPromptListChanged` - 處理提示清單變更通知

用戶端註解適用於舊版連線，以及採用 MCP 2026-07-28（「新版」）通訊協定修訂版的連線，請參閱 [Modern Connections](./mcp-client-boot-starter-docs.md#mcp-modern-connections)。

### 特殊參數與註解 {#_special_parameters_and_annotations}

- `McpSyncRequestContext` - 同步操作的特殊參數型別，提供存取 MCP 請求上下文的統一介面，包括原始請求、伺服器交換（用於具狀態操作）、傳輸上下文（用於無狀態操作），以及用於記錄、進度、取樣、誘詢和根目錄存取的便捷方法。此參數會自動注入，並在 JSON 架構產生時排除。***在 Complete、Prompt、Resource 和 Tool 方法中受支援。***
- `McpAsyncRequestContext` - 非同步操作的特殊參數型別，提供與 `McpSyncRequestContext` 相同的統一介面，但具有反應式（基於 Mono）的回傳型別。此參數會自動注入，並在 JSON 架構產生時排除。***在 Complete、Prompt、Resource 和 Tool 方法中受支援。***
- `McpTransportContext` - 無狀態操作的特殊參數型別，提供對傳輸層級上下文的輕量存取，而無需完整的伺服器交換功能。此參數會自動注入，並在 JSON 架構產生時排除
- `@McpProgressToken` - 標記方法參數以接收來自請求的進度權杖。此參數會自動注入，並從產生的 JSON 架構中排除。***注意：***使用 `McpSyncRequestContext` 或 `McpAsyncRequestContext` 時，可以透過 `ctx.request().progressToken()` 存取進度權杖，而無需使用此註解。
- `McpMeta` - 特殊參數型別，提供對來自 MCP 請求、通知和結果之元資料的存取。此參數會自動注入，並從參數數量限制和 JSON 架構產生中排除。***注意：***使用 `McpSyncRequestContext` 或 `McpAsyncRequestContext` 時，可以改為透過 `ctx.requestMeta()` 取得元資料。
- `MetaProvider` - 為工具、提示和資源宣告提供 `_meta` 欄位資料所實作的介面。透過 `@McpTool`、`@McpPrompt` 和 `@McpResource` 的 `metaProvider` 屬性進行參照。

## 開始使用 {#_getting_started}

### 相依性 {#_dependencies}

將 MCP 註解相依性新增至您的專案：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-mcp-annotations</artifactId>
</dependency>
```

當您使用任何 MCP Boot Starter 時，系統會自動包含 MCP 註解：

- `spring-ai-starter-mcp-client`
- `spring-ai-starter-mcp-client-webflux`
- `spring-ai-starter-mcp-server`
- `spring-ai-starter-mcp-server-webflux`
- `spring-ai-starter-mcp-server-webmvc`

### 配置 {#_configuration}

使用 MCP Boot Starter 時，註解掃描預設為啟用。您可以使用以下屬性設定掃描行為：

#### 用戶端註解掃描器 {#_client_annotation_scanner}

```yaml
spring:
  ai:
    mcp:
      client:
        annotation-scanner:
          enabled: true  # 啟用/停用註解掃描
```

#### 伺服器註解掃描器 {#_server_annotation_scanner}

```yaml
spring:
  ai:
    mcp:
      server:
        annotation-scanner:
          enabled: true  # 啟用/停用註解掃描
```

## 快速範例 {#_quick_example}

以下是使用 MCP 註解建立計算機工具的簡單範例：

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

以及用於記錄的簡單用戶端處理常式：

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

透過 Spring Boot 自動配置，這些帶有註解的 Bean 會被自動偵測並註冊到 MCP 伺服器或用戶端。

## 文件 {#_documentation}

- [Client Annotations](./mcp-annotations-client.md) - 用戶端註解的詳細指南
- [Server Annotations](./mcp-annotations-server.md) - 伺服器端註解的詳細指南
- [Special Parameters](./mcp-annotations-special-params.md) - 特殊參數型別指南
- [Examples](./mcp-annotations-examples.md) - 完整範例與使用案例

## 其他資源 {#_additional_resources}

- [MCP Overview](./mcp-overview.md)
- [MCP Client Boot Starter](./mcp-client-boot-starter-docs.md)
- [MCP Server Boot Starter](./mcp-server-boot-starter-docs.md)
- [Model Context Protocol Specification](https://modelcontextprotocol.github.io/specification/)