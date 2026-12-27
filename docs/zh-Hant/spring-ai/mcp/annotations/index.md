# MCP 註解

Spring AI MCP 註解模組為 Java 中的 [Model Context Protocol (MCP)](https://modelcontextprotocol.io) 伺服器和用戶端提供基於註解的方法處理。
它透過使用 Java 註解的簡潔、宣告式方法，簡化了 MCP 伺服器方法與用戶端處理常式的建立與註冊。

MCP 註解使開發人員能夠使用宣告式註解來建立和註冊 MCP 操作處理常式。
這種方法透過減少樣板程式碼並提高可維護性，簡化了 MCP 伺服器與用戶端功能的實作。

此程式庫建置於 [MCP Java SDK](https://github.com/modelcontextprotocol/java-sdk) 之上，為實作 MCP 伺服器與用戶端提供了更高等級、基於註解的程式設計模型。

## 架構 {#_architecture}

MCP 定義了用戶端提供的功能、伺服器提供的功能，以及兩者皆使用的功能。
下圖展示了各項功能以及實作該功能的 Spring AI 註解或 API。
選取特定功能即可跳轉到其說明。

![Spring AI 中的 MCP 用戶端與伺服器功能](/spring-ai/mcp-capabilities.svg)

標有星號的功能僅適用於舊版連線；請參閱[通訊協定支援](#protocol-support)。

MCP 註解模組包含：

### 伺服器註解 {#_server_annotations}

針對 MCP 伺服器，提供了以下註解：

- `@McpTool` - 實作具備自動 JSON schema 產生功能的 MCP 工具
- `@McpResource` - 透過 URI 範本提供對資源的存取
- `@McpPrompt` - 產生提示訊息
- `@McpComplete` - 提供自動補全功能

### 用戶端註解 {#_client_annotations}

針對 MCP 用戶端，提供了以下註解：

- `@McpLogging` - 處理記錄訊息通知
- `@McpSampling` - 處理取樣請求
- `@McpElicitation` - 處理用於收集額外資訊的引出請求
- `@McpProgress` - 處理長時間執行作業期間的進度通知
- `@McpToolListChanged` - 處理工具清單變更通知
- `@McpResourceListChanged` - 處理資源清單變更通知
- `@McpPromptListChanged` - 處理提示清單變更通知

用戶端註解既支援舊版連線，也支援使用 MCP 2026-07-28（「新版」）通訊協定修訂版的連線，請參閱[新版連線](../client/modern.md)。

### 特殊參數與註解 {#_special_parameters_and_annotations}

- `McpSyncRequestContext` - 用於同步操作的特殊參數型別，提供存取 MCP 請求上下文的統一介面，包括原始請求、伺服器交換（server exchange）、傳輸上下文，以及用於記錄、進度、取樣、引出和 roots 存取的便捷方法。
  此參數會自動注入，並且在產生 JSON schema 時會被排除。
  ***在 Complete、Prompt、Resource 和 Tool 方法中受支援。***
  無狀態伺服器會跳過宣告此參數的方法，並發出警告。
- `McpAsyncRequestContext` - 用於非同步操作的特殊參數型別，提供與 `McpSyncRequestContext` 相同的統一介面，但具有反應式（基於 Mono）的傳回型別。
  此參數會自動注入，並且在產生 JSON schema 時會被排除。
  ***在 Complete、Prompt、Resource 和 Tool 方法中受支援。***
- `McpTransportContext` - 用於無狀態操作的特殊參數型別，提供對傳輸層級上下文的輕量存取，無需完整的伺服器交換功能。
  此參數會自動注入，並且在產生 JSON schema 時會被排除。
- `@McpProgressToken` - 標記方法參數以從請求中接收進度權杖（progress token）。
  此參數會自動注入，並且會從產生的 JSON schema 中排除。
  ***注意：***使用 `McpSyncRequestContext` 或 `McpAsyncRequestContext` 時，可以透過 `ctx.request().progressToken()` 存取進度權杖，而無需使用此註解。
- `McpMeta` - 特殊參數型別，提供對來自 MCP 請求、通知和結果之元資料（metadata）的存取。
  此參數會自動注入，並且會排除在參數數量限制和 JSON schema 產生之外。
  ***注意：***使用 `McpSyncRequestContext` 或 `McpAsyncRequestContext` 時，可以改為透過 `ctx.requestMeta()` 取得元資料。
- `MetaProvider` - 透過實作此介面來為 tool、prompt 和 resource 宣告提供 `_meta` 欄位資料。
  透過 `@McpTool`、`@McpPrompt` 和 `@McpResource` 的 `metaProvider` 屬性進行參照。

## 通訊協定支援 {#protocol-support}

這些註解支援通訊協定的兩個世代：舊版修訂版（2025-11-25 及更早版本）以及 2026-07-28 修訂版。
2026-07-28 修訂版沒有工作階段，也沒有從伺服器到用戶端的請求，因此有少數註解和參數僅適用於其中一個世代。
請參閱[新版還是舊版？](../index.md#modern-or-legacy)以了解其差異。

<table>
<thead>
<tr>
<th>

註解或參數

</th>
<th>

舊版

</th>
<th>

2026-07-28

</th>
<th>

備註

</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4">

伺服器

</td>
</tr>
<tr>
<td>

`@McpTool`, `@McpResource`, `@McpPrompt`, `@McpComplete`

</td>
<td>

是

</td>
<td>

是

</td>
<td>

在 2026-07-28 伺服器上，補全屬於其 prompt 或 resource 範本。

</td>
</tr>
<tr>
<td>

`requiredCapabilities` 屬性

</td>
<td>

否

</td>
<td>

是

</td>
<td>

在舊版伺服器上會被忽略並發出警告。

</td>
</tr>
<tr>
<td>

`@McpResource` 的 `ttlMs` 與 `cacheScope` 屬性

</td>
<td>

否

</td>
<td>

是

</td>
<td>

在舊版伺服器上會被忽略並發出警告。

</td>
</tr>
<tr>
<td>

`McpSyncServerExchange`, `McpAsyncServerExchange`

</td>
<td>

是

</td>
<td>

否

</td>
<td>

沒有可用於回呼的工作階段。
舊版無狀態伺服器會跳過宣告它們的方法，並發出警告。

</td>
</tr>
<tr>
<td>

`McpSyncRequestContext`, `McpAsyncRequestContext`

</td>
<td>

是

</td>
<td>

否

</td>
<td>

請改用 `McpModernRequestContext`。
舊版無狀態伺服器會跳過宣告它們的方法，並發出警告。

</td>
</tr>
<tr>
<td>

`McpModernRequestContext`, `McpSyncNotifier`, `McpAsyncNotifier`

</td>
<td>

否

</td>
<td>

是

</td>
<td>

請參閱[程式設計模型](../server/modern.md#_programming_model)。

</td>
</tr>
<tr>
<td colspan="4">

用戶端

</td>
</tr>
<tr>
<td>

`@McpElicitation`, `@McpProgress`

</td>
<td>

是

</td>
<td>

是

</td>
<td>

請參閱[引出與進度處理常式](../client/modern.md#_elicitation_and_progress_handlers)。

</td>
</tr>
<tr>
<td>

`@McpToolListChanged`, `@McpResourceListChanged`, `@McpPromptListChanged`

</td>
<td>

是

</td>
<td>

是

</td>
<td>

2026-07-28 連線僅在設定 `listen=true` 時才會呼叫它們。

</td>
</tr>
<tr>
<td>

`@McpSampling`, `@McpLogging`

</td>
<td>

是

</td>
<td>

否

</td>
<td>

2026-07-28 修訂版既沒有取樣請求也沒有記錄請求；啟動時會記錄警告。

</td>
</tr>
</tbody>
</table>

## 開始使用 {#_getting_started}

### 相依性 {#_dependencies}

將 MCP 註解相依性新增至您的專案中：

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

### 設定 {#_configuration}

使用 MCP Boot Starter 時，註解掃描預設為啟用。
您可以使用以下屬性來設定掃描行為：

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

藉由 Spring Boot 自動設定，這些帶有註解的 Bean 會被自動偵測並註冊到 MCP 伺服器或用戶端中。

## 文件 {#_documentation}

- [用戶端註解](./client.md) - 用戶端註解詳細指南
- [伺服器註解](./server.md) - 伺服器端註解詳細指南
- [特殊參數](./special-params.md) - 特殊參數型別指南
- [範例](./examples.md) - 完整範例與使用案例

## 其他資源 {#_additional_resources}

- [MCP 概觀](../index.md)
- [MCP Client Boot Starter](../client/index.md)
- [MCP Server Boot Starter](../server/index.md)
- [Model Context Protocol 規格規範](https://modelcontextprotocol.io/specification/latest)