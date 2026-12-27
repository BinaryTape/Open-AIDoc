# MCP Server Boot Starter

[Model Context Protocol (MCP) 伺服器](https://modelcontextprotocol.io/docs/learn/server-concepts)是透過標準化通訊協定介面向 AI 應用程式公開特定功能的程式。
每部伺服器都針對特定領域提供聚焦的功能。

Spring AI MCP Server Boot Starter 為在 Spring Boot 應用程式中設定 [MCP 伺服器](https://modelcontextprotocol.io/docs/learn/server-concepts)提供自動配置 (auto-configuration)。
它們使 MCP 伺服器功能能夠與 Spring Boot 的自動配置系統無縫整合。

MCP Server Boot Starter 提供：

- 自動配置 MCP 伺服器組件，包括工具 (tools)、資源 (resources) 與提示詞 (prompts)
- 支援不同的 MCP 通訊協定版本，包括 STDIO、SSE、Streamable-HTTP、stateless 以及 2026-07-28 伺服器
- 同時支援同步與非同步操作模式
- 多種傳輸層選項
- 彈性的工具、資源與提示詞規格
- 變更通知功能
- 具備自動 Bean 掃描與註冊的[基於註解的伺服器開發](../annotations/server.md)

::: warning
基於 HTTP 的伺服器傳輸（SSE、Streamable-HTTP 和 Stateless）預設會公開一個未經驗證的 JSON-RPC 端點。
這些 starter 本身不套用任何驗證或授權，因此任何可連線至該端點的用戶端都可以列出並呼叫每個已註冊的工具、資源與提示詞。
您必須在 MCP 伺服器前放置安全邊界，即使它僅監聽 localhost 也是如此。
在本地瀏覽器中開啟的網頁可以透過跨來源請求與 DNS 重綁定 (DNS rebinding) 存取 localhost 伺服器。
詳情請參閱[保護 MCP 伺服器](#securing-the-mcp-server)。

這不適用於無法透過網路存取的 `STDIO` 傳輸：用戶端將伺服器作為子處理程序啟動，並透過標準輸入和輸出與其交換訊息。
:::

## MCP Server Boot Starter {#_mcp_server_boot_starters}

MCP 伺服器支援多種通訊協定與傳輸機制。
請使用專用的 starter 以及正確的 `spring.ai.mcp.server.protocol` 屬性來配置您的伺服器：

### STDIO {#_stdio}

| 伺服器類型 | 相依性 | 屬性 |
| --- | --- | --- |
| [標準輸入/輸出 (STDIO)](./stdio-sse.md) | `spring-ai-starter-mcp-server` | `spring.ai.mcp.server.stdio=true` |
| [MCP 2026-07-28 STDIO](./modern.md#_stdio_server) | `spring-ai-starter-mcp-server` | `spring.ai.mcp.server.stdio=true` 與 `spring.ai.mcp.server.protocol=MODERN` |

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

[SSE WebMVC](./stdio-sse.md#_sse_webmvc_server)（自 2.0.0 起已棄用，請改用 STREAMABLE）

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

[Streamable-HTTP WebMVC](./streamable-http.md#_streamable_http_webmvc_server)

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

[Stateless WebMVC](./stateless.md#_stateless_webmvc_server)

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

[MCP 2026-07-28 WebMVC](./modern.md#_webmvc_server)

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

[SSE WebFlux](./stdio-sse.md#_sse_webflux_server)（自 2.0.0 起已棄用，請改用 STREAMABLE）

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

[Streamable-HTTP WebFlux](./streamable-http.md#_streamable_http_webflux_server)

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

[Stateless WebFlux](./stateless.md#_stateless_webflux_server)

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

[MCP 2026-07-28 WebFlux](./modern.md#_webflux_server)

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

## 伺服器功能 {#_server_capabilities}

根據伺服器與傳輸類型，MCP 伺服器可支援多種功能，例如：

- ***Tools*** - 允許伺服器公開可由語言模型呼叫的工具
- ***Resources*** - 為伺服器提供向用戶端公開資源的標準化方式
- ***Prompts*** - 為伺服器提供向用戶端公開提示詞範本的標準化方式
- ***Utility/Completions*** - 為伺服器提供針對提示詞與資源 URI 引數自動補全建議的標準化方式
- ***Utility/Logging*** - 為伺服器提供向用戶端傳送結構化記錄訊息的標準化方式
- ***Utility/Progress*** - 透過通知訊息為長時間執行的操作提供選用的進度追蹤
- ***Utility/Ping*** - 供伺服器回報其狀態的選用健全狀況檢查機制

所有功能均預設啟用。
停用某項功能將阻止伺服器向用戶端註冊並公開相應的特性。

## 伺服器通訊協定 {#_server_protocols}

MCP 提供數種通訊協定類型，包括：

- [***STDIO***](./stdio-sse.md) - 用戶端將伺服器作為子處理程序啟動，並透過標準輸入與標準輸出與其通訊。
  若要啟用 `STDIO`，請設定 `spring.ai.mcp.server.stdio=true`。
- [***SSE***](./stdio-sse.md#_sse_webmvc_server)（自 2.0.0 起已棄用）- 用於即時更新的 Server-Sent Events 通訊協定。
  伺服器作為獨立處理程序運作，可處理多個用戶端連線。
  若要啟用，請設定 `spring.ai.mcp.server.protocol=SSE`。
- [***Streamable-HTTP***](./streamable-http.md) - [Streamable HTTP 傳輸](https://modelcontextprotocol.io/specification/2025-06-18/basic/transports#streamable-http)允許 MCP 伺服器作為獨立處理程序運作，使用 HTTP POST 與 GET 請求處理多個用戶端連線，並針對多個伺服器訊息提供選用的 Server-Sent Events (SSE) 串流。
  它取代了 SSE 傳輸。
  若要啟用 `STREAMABLE` 通訊協定，請設定 `spring.ai.mcp.server.protocol=STREAMABLE`。
- [***Stateless***](./stateless.md) - Stateless（無狀態）MCP 伺服器專為簡化部署而設計，不會在請求之間維護工作階段狀態。
  它們非常適合微服務架構與雲端原生部署。
  若要啟用 `STATELESS` 通訊協定，請設定 `spring.ai.mcp.server.protocol=STATELESS`。
- [***MCP 2026-07-28***](./modern.md) - 規格的 2026-07-28 修訂版沒有 `initialize` 握手協議且沒有工作階段，因此任何伺服器執行個體都可以回應任何請求。
  若要啟用，請設定 `spring.ai.mcp.server.protocol=MODERN`。
  它適用於 WebMVC、WebFlux 與 STDIO。

對於具備工作階段的 WebMVC 或 WebFlux 伺服器，建議使用 `STREAMABLE` 通訊協定：請明確設定 `spring.ai.mcp.server.protocol=STREAMABLE`。
如果沒有設定 `protocol` 屬性，WebMVC 或 WebFlux 伺服器將使用已棄用的 `SSE` 通訊協定。
請參閱 [Modern 還是 Legacy？](../index.md#modern-or-legacy)，以在 2026-07-28 伺服器與其他伺服器之間進行選擇。

## 保護 MCP 伺服器 {#securing-the-mcp-server}

MCP 伺服器傳輸在設計上刻意與驗證無關：自動配置會連接端點，但不會強制執行驗證或授權。
與任何其他 Spring Web 端點一樣，保護基於 HTTP 的 MCP 伺服器（SSE、Streamable-HTTP 或 Stateless）是您在其前方新增之專用安全層的責任——傳輸本身並不提供。
安全程式庫的範例包括 Spring Security 以及 [MCP Security](../security.md)（一個在 Spring AI 之外維護的社群專案）。

::: warning
在預設配置下，MCP 端點（預設為 `POST /mcp`）會接受所有請求，允許任何可透過網路存取的用戶端在無需憑據的情況下列舉並呼叫您已註冊的工具、資源與提示詞。
請將工具、資源或提示詞的註冊視為公開它的決定，即使該端點僅監聽 localhost，也請對其進行保護。
:::

傳輸預設也不會驗證連入請求的 `Origin` 標頭。
MCP 規格要求伺服器對其進行驗證，以防止 DNS 重綁定攻擊；在此類攻擊中，惡意網頁會利用瀏覽器向 localhost 或私人網路上的 MCP 伺服器傳送請求。
請使用驗證 `Origin` 的安全層或反向代理，例如 MCP Security（預設僅允許本機來源）。
或者，透過 builder 的 `securityValidator(…)` 方法定義您自己配置有 `DefaultServerTransportSecurityValidator` 的傳輸 Bean，這將取代自動配置的傳輸。

## 同步／非同步伺服器 API 選項 {#_syncasync_server_api_options}

MCP 伺服器 API 支援指令式（即同步）與反應式（例如非同步）程式設計模型。

- ***同步伺服器 (Synchronous Server)*** - 使用 `McpSyncServer` 實作的預設伺服器類型。
  專為應用程式中直截了當的請求-回應模式而設計。
  若要啟用此伺服器類型，請在配置中設定 `spring.ai.mcp.server.type=SYNC`。
  啟用後，它會自動處理同步工具規格的配置。

***注意：*** SYNC 伺服器僅會註冊帶有 MCP 註解的同步方法。
非同步方法將被忽略。

- ***非同步伺服器 (Asynchronous Server)*** - 非同步伺服器實作使用 `McpAsyncServer`，並針對非阻塞 (non-blocking) 操作進行最佳化。
  若要啟用此伺服器類型，請將應用程式配置為 `spring.ai.mcp.server.type=ASYNC`。
  此伺服器類型內建 Project Reactor 支援，可自動設定非同步工具規格。

***注意：*** ASYNC 伺服器僅會註冊帶有 MCP 註解的非同步方法。
同步方法將被忽略。

## MCP 伺服器註解 {#_mcp_server_annotations}

MCP Server Boot Starter 提供對基於註解之伺服器開發的完整支援，允許您使用宣告式 Java 註解建立 MCP 伺服器，而非手動配置。

### 主要註解 {#_key_annotations}

- ***[@McpTool](../annotations/server.md#_mcptool)*** - 將方法標記為 MCP 工具，並自動產生 JSON 架構
- ***[@McpResource](../annotations/server.md#_mcpresource)*** - 透過 URI 範本提供對資源的存取
- ***[@McpPrompt](../annotations/server.md#_mcpprompt)*** - 為 AI 互動產生提示詞訊息
- ***[@McpComplete](../annotations/server.md#_mcpcomplete)*** - 為提示詞提供自動補全功能

### 特殊參數 {#_special_parameters}

註解系統支援提供額外上下文的[特殊參數類型](../annotations/special-params.md)：

- ***`McpMeta`*** - 存取來自 MCP 請求的元資料
- ***`@McpProgressToken`*** - 接收長時間執行操作的進度權杖
- ***`McpSyncServerExchange`/`McpAsyncServerExchange`*** - 用於進階操作的完整伺服器上下文
- ***`McpTransportContext`*** - 用於無狀態操作的輕量級上下文
- ***`CallToolRequest`*** - 為彈性工具提供動態架構支援

### 簡單範例 {#_simple_example}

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

### 將資料新增至 McpTransportContext {#_adding_data_to_mcptransportcontext}

預設情況下，`McpTransportContext` 是空的 (`McpTransportContext.EMPTY`)。
這是有意為之的設計，旨在保持 MCP 伺服器與傳輸層無關。

如果您在工具中需要特定於傳輸的元資料（例如 HTTP 標頭、遠端主機等），請在傳輸提供者上配置 `TransportContextExtractor`，並搭配[傳輸自訂器](#_customizing_the_server_and_the_transport)。

對於 WebMVC：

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

對於 WebFlux (reactive)：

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

配置完成後，即可在您的工具中透過 `McpSyncRequestContext`（或 `McpAsyncRequestContext`）存取該上下文。

```java
@McpTool
public String accessProtectedResource(McpSyncRequestContext requestContext) {
    McpTransportContext context = requestContext.transportContext();
    String authorization = (String) context.get("authorization");

    return "Successfully accessed protected resource.";
}
```

### 自動配置 {#_auto_configuration}

藉由 Spring Boot 自動配置，帶有註解的 Bean 會被自動偵測並註冊：

```java
@SpringBootApplication
public class McpServerApplication {
    public static void main(String[] args) {
        SpringApplication.run(McpServerApplication.class, args);
    }
}
```

自動配置將會：

1. 掃描帶有 MCP 註解的 Bean
2. 建立適當的規格
3. 將它們註冊至 MCP 伺服器
4. 根據配置處理同步與非同步實作

### 配置屬性 {#_configuration_properties}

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

- [伺服器註解參考](../annotations/server.md) - 伺服器註解完整指南
- [特殊參數](../annotations/special-params.md) - 進階參數注入
- [範例](../annotations/examples.md) - 完整範例與使用案例

## 自訂伺服器與傳輸 {#_customizing_the_server_and_the_transport}

透過宣告一或多個自訂器 Bean，可以在建構自動配置的伺服器與 HTTP 傳輸 builder 之前對其進行自訂。
所有與 builder 相符的自訂器 Bean 都會套用，並依據 `@Order` 或 `Ordered` 排序。

伺服器與傳輸 builder 是透過 `McpServerCustomizer<B>` 進行自訂，其中 `B` 為 builder 類型。
型別引數必須完全相符，例如為 `SyncSpecification<?>` 而非 `StreamableSyncSpecification`，否則自訂器將不會套用：

| 組件 | 自訂器 |
| --- | --- |
| 同步伺服器 | `McpServerCustomizer<McpServer.SyncSpecification<?>>` |
| 非同步伺服器 | `McpServerCustomizer<McpServer.AsyncSpecification<?>>` |
| Stateless 同步伺服器 | `McpServerCustomizer<McpServer.StatelessSyncSpecification>` |
| Stateless 非同步伺服器 | `McpServerCustomizer<McpServer.StatelessAsyncSpecification>` |
| Modern 伺服器 | `McpServerCustomizer<io.modelcontextprotocol.modern.server.McpServer.Builder>` |
| Modern WebMVC 傳輸 | `McpServerCustomizer<WebMvcModernServerTransport.Builder>` |
| Modern WebFlux 傳輸 | `McpServerCustomizer<WebFluxMcpTransport.Builder>` |
| Streamable-HTTP WebMVC 傳輸 | `McpServerCustomizer<WebMvcStreamableServerTransportProvider.Builder>` |
| Streamable-HTTP WebFlux 傳輸 | `McpServerCustomizer<WebFluxStreamableServerTransportProvider.Builder>` |
| Stateless WebMVC 傳輸 | `McpServerCustomizer<WebMvcStatelessServerTransport.Builder>` |
| Stateless WebFlux 傳輸 | `McpServerCustomizer<WebFluxStatelessServerTransport.Builder>` |
| SSE WebMVC 傳輸 | `McpServerCustomizer<WebMvcSseServerTransportProvider.Builder>` |
| SSE WebFlux 傳輸 | `McpServerCustomizer<WebFluxSseServerTransportProvider.Builder>` |

與取代傳輸 Bean 不同，自訂器會保留自動配置從 `spring.ai.mcp.server` 屬性衍生出的值，例如端點與 keep-alive 間隔。
如需範例，請參閱[將資料新增至 McpTransportContext](#_adding_data_to_mcptransportcontext)。

## 範例應用程式 {#_example_applications}

- [天氣伺服器 (SSE WebFlux)](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/weather/starter-webflux-server) - 採用 WebFlux 傳輸的 Spring AI MCP Server Boot Starter
- [天氣伺服器 (STDIO)](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/weather/starter-stdio-server) - 採用 STDIO 傳輸的 Spring AI MCP Server Boot Starter
- [天氣伺服器手動配置](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/weather/manual-webflux-server) - 不使用自動配置，而是使用 Java SDK 手動配置伺服器的 Spring AI MCP Server Boot Starter

## 其他資源 {#_additional_resources_2}

- [MCP 伺服器註解](../annotations/server.md) - 使用註解進行宣告式伺服器開發
- [特殊參數](../annotations/special-params.md) - 進階參數注入與上下文存取
- [MCP 註解範例](../annotations/examples.md) - 完整範例與使用案例
- [Spring AI 文件](https://docs.spring.io/spring-ai/reference/)
- [Model Context Protocol 規格](https://modelcontextprotocol.io/specification)
- [Spring Boot 自動配置](https://docs.spring.io/spring-boot/docs/current/reference/html/features.html#features.developing-auto-configuration)