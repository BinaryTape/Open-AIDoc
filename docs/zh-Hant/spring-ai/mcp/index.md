# Model Context Protocol (MCP)

[Model Context Protocol](https://modelcontextprotocol.io) (MCP) 是一種開放協定，AI 應用程式可透過它來使用其他程式提供的工具、資源和提示 (prompts)。
MCP 伺服器負責提供這些內容，而位於 AI 應用程式內部的 MCP 用戶端則負責呼叫它們。

Spring AI 同時支援這兩端。
您的應用程式可以像使用自己的工具一樣使用 MCP 伺服器的工具，也可以作為 MCP 伺服器提供自己的工具、資源和提示。

<a id="mcp-architecture"></a>

![Spring AI 應用程式中的 MCP 用戶端與伺服器](/spring-ai/mcp-architecture.svg)

您的應用程式即為 MCP *主機 (host)*。
它為連接的每個伺服器配備一個 MCP 用戶端，且其 `ChatClient` 會使用所有伺服器的工具。
每個伺服器都包裝了一個服務，並由該服務的提供者建置一次。
因此，M 個應用程式與 N 個服務僅需要 M + N 個整合，而不是 M × N 個：每個應用程式只需實作一次 MCP，每個服務也只需提供一次。

::: tip
剛接觸 MCP？
[建置與使用 MCP 伺服器](../tutorials/mcp.md)教學逐步引導您建置伺服器與用戶端。
:::

## Spring AI 增加了什麼 {#_what_spring_ai_adds}

Spring AI 建構於實作該協定的 [MCP Java SDK](https://java.sdk.modelcontextprotocol.io/latest/overview/) 之上。
在此基礎上，Spring AI 提供了：

- Spring Boot starters，可從設定屬性建立 MCP 用戶端，並從您的 Bean 建立 MCP 伺服器。
- 與 Spring AI 工具的橋接：MCP 伺服器的工具會轉換為 `ChatClient` 可使用的 `ToolCallback` 執行個體，而您的 `ToolCallback` Bean 則會成為 MCP 伺服器的工具。
- [MCP 註解](./annotations/index.md)，例如用於伺服器的 `@McpTool` 和 `@McpResource`，以及用於用戶端的 `@McpElicitation`。
- 適用於 MCP 伺服器的 Spring WebMVC 和 WebFlux 傳輸機制。

社群專案 [MCP Security](https://github.com/spring-ai-community/mcp-security) 為 Spring AI MCP 伺服器與用戶端新增了 OAuth 2.0 和 API 金鑰安全性支援，請參閱 [MCP 安全性](./security.md)。

## Modern 還是 Legacy？ {#modern-or-legacy}

MCP 有兩個世代，Spring AI 同時支援兩者：

- **Modern**：規格的 [2026-07-28 修訂版](https://modelcontextprotocol.io/specification/2026-07-28)。沒有交握 (handshake)，也沒有工作階段 (session)，每個請求都是獨立的。
- **Legacy**：2025-11-25 修訂版及更早版本。用戶端與伺服器透過 `initialize` 交握建立工作階段。

Legacy 並不代表已棄用：兩個世代均受到支援，且單一應用程式可以同時使用兩者。
這兩個世代之間無法相互通訊，因此請選擇對端所支援的版本。
Modern 用戶端無法呼叫 Legacy 伺服器，Legacy 用戶端也無法呼叫 Modern 伺服器。

|  | Legacy | Modern (2026-07-28) |
| --- | --- | --- |
| 生命週期 | 執行 `initialize` 交握，然後建立工作階段。 | 無。每個請求均帶有協定版本和用戶端功能。 |
| 來自使用者的輸入 | 伺服器向用戶端發送 elicitation、sampling 和 roots 請求。 | 伺服器回應其需要輸入，用戶端隨後帶著答案重新發送請求。Spring AI 用戶端支援 elicitation，但不支援 sampling。 |
| 擴展伺服器規模 | 工作階段存活於伺服器處理程序中，無狀態伺服器除外。 | 任何伺服器執行個體都可以回應任何請求。 |
| 每個連線的用戶端數 | 一個用戶端，由所有請求共用。 | 預設每個請求一個用戶端，可透過 `client-scope` 進行配置。 |
| 用戶端配置 | 每個連線，除非設定了 `protocol: MODERN`。 | 帶有 `protocol: MODERN` 的 Streamable HTTP 或 STDIO 連線。 |
| 伺服器配置 | 將 `spring.ai.mcp.server.protocol` 設定為 `STREAMABLE`（推薦）、`STATELESS` 或 `SSE`（已棄用），或是 `spring.ai.mcp.server.stdio=true`。若未設定此屬性，則會選取已棄用的 `SSE`。 | 針對 WebMVC、WebFlux 和 STDIO，設定 `spring.ai.mcp.server.protocol=MODERN`。 |
| 指南 | [用戶端傳輸機制](./client/transports.md)、[MCP 伺服器](./server/index.md) | [2026-07-28 連線](./client/modern.md)、[2026-07-28 伺服器](./server/modern.md) |

註解和 `ToolCallback` 橋接在兩個世代中的運作方式相同。
少數註解和參數僅適用於特定世代，請參閱[協定支援](./annotations/index.md#protocol-support)。

::: info
2026-07-28 修訂版需要 MCP Java SDK `2.2.0` 系列或更新版本，這也是 Spring AI 預設使用的版本。
:::

## Starters {#_spring_ai_mcp_integration}

### 用戶端 {#_client}

| Starter | 傳輸機制 |
| --- | --- |
| `spring-ai-starter-mcp-client` | STDIO，以及透過 JDK `HttpClient` 的 Streamable HTTP 和 SSE（已棄用）。 |
| `spring-ai-starter-mcp-client-webflux` | STDIO，以及透過 WebFlux `WebClient` 的 Streamable HTTP 和 SSE（已棄用）。 |

Modern 連線在兩個 starter 中均使用 JDK `HttpClient` 傳輸機制。
請參閱 [MCP 用戶端](./client/index.md)。

### 伺服器 {#_server}

| Starter | 傳輸機制 | 選取條件 |
| --- | --- | --- |
| `spring-ai-starter-mcp-server` | STDIO | `spring.ai.mcp.server.stdio=true`，對於 modern 伺服器則是 `spring.ai.mcp.server.protocol=MODERN`。 |
| `spring-ai-starter-mcp-server-webmvc` | Spring WebMVC 上的 HTTP | `spring.ai.mcp.server.protocol`：`STREAMABLE`（推薦）、`STATELESS`、`MODERN` 或 `SSE`（已棄用）。 |
| `spring-ai-starter-mcp-server-webflux` | Spring WebFlux 上的 HTTP | `spring.ai.mcp.server.protocol`：`STREAMABLE`（推薦）、`STATELESS`、`MODERN` 或 `SSE`（已棄用）。 |

請明確設定 `spring.ai.mcp.server.protocol`，例如設定為 `STREAMABLE`。
若未設定該屬性，WebMVC 和 WebFlux starter 將選取已棄用的 `SSE` 傳輸機制。
請參閱 [MCP 伺服器](./server/index.md)。

## MCP Java SDK {#_the_mcp_java_sdk}

Starter 會建立並配置 MCP Java SDK 的用戶端與伺服器。
若要進行設定屬性以外的自訂，或在沒有 Spring Boot 的情況下使用它們，請參閱 SDK 文件：

- [概觀 (Overview)](https://java.sdk.modelcontextprotocol.io/latest/overview/)：說明兩個世代的架構。
- [MCP 用戶端 (2026-07-28)](https://java.sdk.modelcontextprotocol.io/latest/client-modern/) 與 [MCP 伺服器 (2026-07-28)](https://java.sdk.modelcontextprotocol.io/latest/server-modern/)。
- 適用於舊版世代的 [MCP 用戶端](https://java.sdk.modelcontextprotocol.io/latest/client/)與 [MCP 伺服器](https://java.sdk.modelcontextprotocol.io/latest/server/)。

## 本節內容 {#_in_this_section}

- [MCP 用戶端](./client/index.md)：將您的應用程式連接到 MCP 伺服器。
- [MCP 伺服器](./server/index.md)：公開您的工具、資源和提示。
- [MCP 註解](./annotations/index.md)：在方法上宣告伺服器功能與用戶端處理常式。
- [MCP 安全性](./security.md)：保護伺服器並授權用戶端。
- [MCP 公用程式](./utilities.md)：在 MCP 工具與 Spring AI 工具之間進行轉換。
- [使用 MCP 工具](../tools/mcp.md)：將 MCP 伺服器的工具傳遞給 `ChatClient`。
- [Spring AI 2.0 中的 MCP 變更](../upgrading/mcp-2-0.md)：列出 2.0 中的變更內容。