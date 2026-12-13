# MCP Server Boot Starter

[模型上下文協定 (MCP) 伺服器](https://modelcontextprotocol.io/docs/learn/server-concepts)是透過標準化協定介面向 AI 應用程式公開特定功能特性的程式。
每個伺服器都為特定領域提供專注的功能性。

Spring AI MCP Server Boot Starters 為在 Spring Boot 應用程式中設定 [MCP 伺服器](https://modelcontextprotocol.io/docs/learn/server-concepts)提供自動設定。
它們使 MCP 伺服器功能能夠與 Spring Boot 的自動設定系統無縫整合。

MCP Server Boot Starters 提供：

- 自動設定 MCP 伺服器組建，包括工具、資源與提示詞 (Prompts)
- 支援不同的 MCP 協定版本，包括 STDIO、SSE、Streamable-HTTP 以及無狀態伺服器
- 同時支援同步與非同步操作模式
- 多種傳輸層選項
- 靈活的工具、資源與提示詞規格
- 變更通知功能
- 具備自動 Bean 掃描與註冊的[基於註解的伺服器開發](./mcp-annotations-server.md)

::: warning
基於 HTTP 的伺服器傳輸（SSE、Streamable-HTTP 和 Stateless）預設會公開一個未經驗證的 JSON-RPC 端點。
這些 starter 本身不套用任何身分驗證或授權，因此任何能夠存取該端點的用戶端都可以列出並調用所有已註冊的工具、資源與提示詞。
即使伺服器僅監聽 localhost，你也必須在 MCP 伺服器前端設置安全邊界。
在本地瀏覽器中開啟的網頁可透過跨來源請求和 DNS 重新綁定 (DNS rebinding) 存取 localhost 伺服器。
詳情請參閱[保護 MCP 伺服器安全](#securing-the-mcp-server)。

這不適用於 `STDIO` 傳輸，因為它在處理程序內（in-process）執行，無法透過網路存取。
:::

## MCP Server Boot Starters {#_mcp_server_boot_starters}

MCP 伺服器支援多種協定與傳輸機制。
請使用專用的 starter 與正確的 `spring.ai.mcp.server.protocol` 屬性來配置你的伺服器：

### STDIO {#_stdio}

| 伺服器類型 | 相依性 | 屬性 |
| --- | --- | --- |
| [標準輸入／輸出 (STDIO)](./mcp-stdio-sse-server-boot-starter-docs.md) | `spring-ai-starter-mcp-server` | `spring.ai.mcp.server.stdio=true` |

### WebMVC {#_webmvc}

<table>
<tbody>
<tr>
<td>

伺服器類型

</td>
<td>

相依性

</td>
<td>

屬性

</td>
</tr>
<tr>
<td>

[SSE WebMVC](./mcp-stdio-sse-server-boot-starter-docs.md#*sse_webmvc_server) _（自 2.0.0 起已棄用，請改用 STREAMABLE）_

</td>
<td>

`spring-ai-starter-mcp-server-webmvc`

</td>
<td>

`spring.ai.mcp.server.protocol=SSE`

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

[Stateless WebMVC](./mcp-stateless-server-boot-starter-docs.md#_stateless_webmvc_server)

</td>
<td>

`spring-ai-starter-mcp-server-webmvc`

</td>
<td>

`spring.ai.mcp.server.protocol=STATELESS`

</td>
</tr>
</tbody>
</table>

### WebFlux (Reactive) {#_webflux_reactive}

<table>
<tbody>
<tr>
<td>

伺服器類型

</td>
<td>

相依性

</td>
<td>

屬性

</td>
</tr>
<tr>
<td>

[SSE WebFlux](./mcp-stdio-sse-server-boot-starter-docs.md#*sse_webflux_server) _（自 2.0.0 起已棄用，請改用 STREAMABLE）_

</td>
<td>

`spring-ai-starter-mcp-server-webflux`

</td>
<td>

`spring.ai.mcp.server.protocol=SSE`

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

[Stateless WebFlux](./mcp-stateless-server-boot-starter-docs.md#_stateless_webflux_server)

</td>
<td>

`spring-ai-starter-mcp-server-webflux`

</td>
<td>

`spring.ai.mcp.server.protocol=STATELESS`

</td>
</tr>
</tbody>
</table>

## 伺服器功能 {#_server_capabilities}

根據伺服器和傳輸類型，MCP 伺服器可以支援各種功能，例如：

- ***Tools*** - 允許伺服器公開可由語言模型呼叫的工具
- ***Resources*** - 為伺服器向用戶端公開資源提供標準化方式
- ***Prompts*** - 為伺服器向用戶端公開提示詞範本提供標準化方式
- ***Utility/Completions*** - 為伺服器針對提示詞與資源 URI 提供引數自動補全建議提供標準化方式
- ***Utility/Logging*** - 為伺服器向用戶端傳送結構化記錄訊息提供標準化方式
- ***Utility/Progress*** - 透過通知訊息為長時間執行的操作提供選用的進度追蹤
- ***Utility/Ping*** - 供伺服器回報其狀態的選用健全狀況檢查機制

所有功能預設均為啟用狀態。停用某項功能將阻止伺服器向用戶端註冊並公開對應的特性。

## 伺服器協定 {#_server_protocols}

MCP 提供數種協定類型，包括：

- [***STDIO***](./mcp-stdio-sse-server-boot-starter-docs.md) - 處理程序內（例如：伺服器在主應用程式內部執行）協定。通訊是透過標準輸入和標準輸出進行。若要啟用 `STDIO`，請設定 `spring.ai.mcp.server.stdio=true`。
- [***SSE***](./mcp-stdio-sse-server-boot-starter-docs.md#_sse_webmvc_server) - 用於即時更新的 Server-Sent Events 協定。伺服器作為獨立處理程序運作，可以處理多個用戶端連線。
- [***Streamable-HTTP***](./mcp-streamable-http-server-boot-starter-docs.md) - [Streamable HTTP 傳輸](https://modelcontextprotocol.io/specification/2025-06-18/basic/transports#streamable-http)允許 MCP 伺服器作為獨立處理程序運作，使用 HTTP POST 與 GET 請求處理多個用戶端連線，並針對多個伺服器訊息提供選用的 Server-Sent Events (SSE) 串流。它取代了 SSE 傳輸。若要啟用 `STREAMABLE` 協定，請設定 `spring.ai.mcp.server.protocol=STREAMABLE`。
- [***Stateless***](./mcp-stateless-server-boot-starter-docs.md) - 無狀態 MCP 伺服器專為簡化部署而設計，請求之間不保留工作階段狀態。它們非常適合微服務架構和雲端原生部署。若要啟用 `STATELESS` 協定，請設定 `spring.ai.mcp.server.protocol=STATELESS`。

## 保護 MCP 伺服器安全 {#securing-the-mcp-server}

MCP 伺服器傳輸刻意設計為與身分驗證無關：自動設定會連接端點，但不會強制執行身分驗證或授權。
就像任何其他 Spring Web 端點一樣，保護基於 HTTP 的 MCP 伺服器（SSE、Streamable-HTTP 或 Stateless）是你在其前端加入專用安全層的責任——這不是由傳輸層提供的。
安全程式庫的範例包括 Spring Security 和 [MCP Security](https://github.com/spring-ai-community/mcp-security)

::: warning
在預設設定下，MCP 端點（預設為 `POST /mcp`）接受所有請求，允許任何可透過網路存取的用戶端在沒有憑據的情況下列舉並呼叫你註冊的工具、資源與提示詞。
請將註冊工具、資源或提示詞視為決定公開它們的行為，即使端點僅監聽 localhost，也請確保其安全。
:::

傳輸層預設也不會驗證傳入請求的 `Origin` 標頭。
MCP 規範要求伺服器驗證該標頭，以防止 DNS 重新綁定攻擊（惡意網頁利用瀏覽器向 localhost 或私人網路上的 MCP 伺服器發送請求）。
請使用能夠驗證 `Origin` 的安全層或反向代理，例如預設只允許本機來源的 MCP Security。
或者，透過 Builder 的 `securityValidator(…)` 方法定義自訂的傳輸 Bean，該 Bean 配置了 `DefaultServerTransportSecurityValidator`，以替換自動設定的傳輸。

## 同步／非同步伺服器 API 選項 {#_syncasync_server_api_options}

MCP 伺服器 API 支援指令式（即同步）與反應式（例如非同步）程式設計模型。

- ***同步伺服器*** - 使用 `McpSyncServer` 實作的預設伺服器類型。
  它專為應用程式中直截了當的請求-回應模式而設計。
  若要啟用此伺服器類型，請在設定中設定 `spring.ai.mcp.server.type=SYNC`。
  啟用後，它會自動處理同步工具規格的設定。

***注意：*** SYNC 伺服器只會註冊同步的 MCP 註解方法。非同步方法將會被忽略。

- ***非同步伺服器*** - 非同步伺服器實作使用 `McpAsyncServer`，並針對非阻塞操作進行了最佳化。
  若要啟用此伺服器類型，請在應用程式中設定 `spring.ai.mcp.server.type=ASYNC`。
  此伺服器類型會自動設定非同步工具規格，並內建支援 Project Reactor。

***注意：*** ASYNC 伺服器只會註冊非同步的 MCP 註解方法。同步方法將會被忽略。

## MCP 伺服器註解 {#_mcp_server_annotations}

MCP Server Boot Starters 為基於註解的伺服器開發提供全面支援，讓你能使用宣告式 Java 註解而不是手動設定來建立 MCP 伺服器。

### 核心註解 {#_key_annotations}

- ***[@McpTool](./mcp-annotations-server.md#_mcptool)*** - 將方法標記為 MCP 工具，並具備自動 JSON 綱要 (schema) 產生功能
- ***[@McpResource](./mcp-annotations-server.md#_mcpresource)*** - 透過 URI 範本提供對資源的存取
- ***[@McpPrompt](./mcp-annotations-server.md#_mcpprompt)*** - 為 AI 互動產生提示詞訊息
- ***[@McpComplete](./mcp-annotations-server.md#_mcpcomplete)*** - 為提示詞提供自動補全功能

### 特殊參數 {#_special_parameters}

註解系統支援提供額外上下文的[特殊參數類型](./mcp-annotations-special-params.md)：

- ***`McpMeta`*** - 存取來自 MCP 請求的元資料
- ***`@McpProgressToken`*** - 接收長時間執行操作的進度權杖
- ***`McpSyncServerExchange`/`McpAsyncServerExchange`*** - 用於進階操作的完整伺服器上下文
- ***`McpTransportContext`*** - 用於無狀態操作的輕量級上下文
- ***`CallToolRequest`*** - 彈性工具的動態綱要支援

### 簡易範例 {#_simple_example}

```java
@Component
public class CalculatorTools {

    @McpTool(name = "add", description = "Add two numbers together")
    public int add(
            @McpToolParam(description = "First number", required = true) int a,
            @McpToolParam(description = "Second number", required = true) int b) {
        return a + b;
    }

    @McpResource(uri = "config://{key}", name = "Configuration")
    public String getConfig(String key) {
        return configData.get(key);
    }
}
```

### 將資料加入 McpTransportContext {#_adding_data_to_mcptransportcontext}

預設情況下，`McpTransportContext` 是空的 (`McpTransportContext.EMPTY`)。
這是特意設計的，以保持 MCP 伺服器與傳輸層無關。

如果你在工具中需要特定於傳輸層的元資料（例如：HTTP 標頭、遠端主機等），
請在傳輸提供者上使用[傳輸自訂工具](#_customizing_the_server_and_the_transport)配置 `TransportContextExtractor`。

針對 WebMVC：

```java
@Bean
public McpServerCustomizer<WebMvcStreamableServerTransportProvider.Builder> transportCustomizer() {
    return builder -> builder.contextExtractor(serverRequest -> {
        String authorization = serverRequest.headers().firstHeader("Authorization");
        if (authorization == null) {
            return McpTransportContext.EMPTY;
        }
        return McpTransportContext.create(Map.of("authorization", authorization));
    });
}
```

針對 WebFlux（反應式）：

```java
@Bean
public McpServerCustomizer<WebFluxStreamableServerTransportProvider.Builder> transportCustomizer() {
    return builder -> builder.contextExtractor(serverRequest -> {
        String authorization = serverRequest.headers().firstHeader("Authorization");
        if (authorization == null) {
            return McpTransportContext.EMPTY;
        }
        return McpTransportContext.create(Map.of("authorization", authorization));
    });
}
```

配置完成後，即可在工具中透過 `McpSyncRequestContext`（或 `McpAsyncRequestContext`）存取該上下文。

```java
@McpTool
public String accessProtectedResource(McpSyncRequestContext requestContext) {
    McpTransportContext context = requestContext.transportContext();
    String authorization = (String) context.get("authorization");

    return "Successfully accessed protected resource.";
}
```

### 自動設定 {#_auto_configuration}

透過 Spring Boot 自動設定，將自動偵測並註冊加上註解的 Bean：

```java
@SpringBootApplication
public class McpServerApplication {
    public static void main(String[] args) {
        SpringApplication.run(McpServerApplication.class, args);
    }
}
```

自動設定將會：

1. 掃描帶有 MCP 註解的 Bean
2. 建立適當的規格
3. 將它們註冊至 MCP 伺服器
4. 根據設定處理同步和非同步實作

### 組態屬性 {#_configuration_properties}

配置伺服器註解掃描器：

```yaml
spring:
  ai:
    mcp:
      server:
        type: SYNC  # or ASYNC
        annotation-scanner:
          enabled: true
```

### 其他資源 {#_additional_resources}

- [伺服器註解參考](./mcp-annotations-server.md) - 伺服器註解完整指南
- [特殊參數](./mcp-annotations-special-params.md) - 進階參數注入
- [範例](./mcp-annotations-examples.md) - 完整範例與使用案例

## 自訂伺服器與傳輸 {#_customizing_the_server_and_the_transport}

自動設定的伺服器與 HTTP 傳輸 Builder 在建置之前，可以透過宣告一個或多個自訂工具 (customizer) Bean 進行自訂。
所有與 Builder 相符的自訂工具 Bean 都會被套用，並依據 `@Order` 或 `Ordered` 進行排序。

伺服器與傳輸 Builder 是透過 `McpServerCustomizer<B>` 進行自訂，其中 `B` 為 Builder 型別。
型別引數必須完全相符，例如為 `SyncSpecification<?>` 而不是 `StreamableSyncSpecification`，否則將不會套用該自訂工具：

| 組件 | 自訂工具 |
| --- | --- |
| 同步伺服器 | `McpServerCustomizer<McpServer.SyncSpecification<?>>` |
| 非同步伺服器 | `McpServerCustomizer<McpServer.AsyncSpecification<?>>` |
| 無狀態同步伺服器 | `McpServerCustomizer<McpServer.StatelessSyncSpecification>` |
| 無狀態非同步伺服器 | `McpServerCustomizer<McpServer.StatelessAsyncSpecification>` |
| Modern 伺服器 | `McpServerCustomizer<io.modelcontextprotocol.modern.server.McpServer.Builder>` |
| Modern WebMVC 傳輸 | `McpServerCustomizer<WebMvcModernServerTransport.Builder>` |
| Modern WebFlux 傳輸 | `McpServerCustomizer<WebFluxMcpTransport.Builder>` |
| Streamable-HTTP WebMVC 傳輸 | `McpServerCustomizer<WebMvcStreamableServerTransportProvider.Builder>` |
| Streamable-HTTP WebFlux 傳輸 | `McpServerCustomizer<WebFluxStreamableServerTransportProvider.Builder>` |
| 無狀態 WebMVC 傳輸 | `McpServerCustomizer<WebMvcStatelessServerTransport.Builder>` |
| 無狀態 WebFlux 傳輸 | `McpServerCustomizer<WebFluxStatelessServerTransport.Builder>` |
| SSE WebMVC 傳輸 | `McpServerCustomizer<WebMvcSseServerTransportProvider.Builder>` |
| SSE WebFlux 傳輸 | `McpServerCustomizer<WebFluxSseServerTransportProvider.Builder>` |

與直接替換傳輸 Bean 不同，自訂工具會保留自動設定從 `spring.ai.mcp.server` 屬性衍生出的值，例如端點與 keep-alive 間隔。
範例請參閱[將資料加入 McpTransportContext](#_adding_data_to_mcptransportcontext)。

## 範例應用程式 {#_example_applications}

- [天氣伺服器 (SSE WebFlux)](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/weather/starter-webflux-server) - 採用 WebFlux 傳輸的 Spring AI MCP Server Boot Starter
- [天氣伺服器 (STDIO)](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/weather/starter-stdio-server) - 採用 STDIO 傳輸的 Spring AI MCP Server Boot Starter
- [天氣伺服器手動設定](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/weather/manual-webflux-server) - 不使用自動設定，而是使用 Java SDK 手動配置伺服器的 Spring AI MCP Server Boot Starter
- Streamable-HTTP WebFlux/WebMVC 範例 - 待辦 (TODO)
- 無狀態 WebFlux/WebMVC 範例 - 待辦 (TODO)

## 其他資源 {#_additional_resources_2}

- [MCP 伺服器註解](./mcp-annotations-server.md) - 使用註解進行宣告式伺服器開發
- [特殊參數](./mcp-annotations-special-params.md) - 進階參數注入與上下文存取
- [MCP 註解範例](./mcp-annotations-examples.md) - 完整範例與使用案例
- [Spring AI 文件](https://docs.spring.io/spring-ai/reference/)
- [模型上下文協定規範](https://modelcontextprotocol.io/specification)
- [Spring Boot 自動設定](https://docs.spring.io/spring-boot/docs/current/reference/html/features.html#features.developing-auto-configuration)