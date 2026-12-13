# Model Context Protocol (MCP)

::: tip
***剛接觸 MCP？***請從我們的 [MCP 快速入門](../../guides/getting-started-mcp.md)指南開始，獲取快速簡介與實作範例。
:::

[Model Context Protocol](https://modelcontextprotocol.org/docs/concepts/architecture)（MCP）是一種標準化協定，能讓 AI 模型以結構化的方式與外部工具和資源進行互動。
可以將它視為 AI 模型與現實世界之間的橋樑——允許它們透過一致的介面存取資料庫、API、檔案系統以及其他外部服務。
它支援多種傳輸機制，以提供跨不同環境的彈性。

[MCP Java SDK](https://modelcontextprotocol.io/sdk/java/mcp-overview) 提供了 Model Context Protocol 的 Java 實作，透過同步與非同步通訊模式實現與 AI 模型及工具的標準化互動。

Spring AI 透過專門的 Boot Starters 與 MCP Java 註解全面支援 MCP，使建置可無縫連接外部系統的複雜 AI 應用程式變得前所未有的簡單。
這意味著 Spring 開發人員可以參與 MCP 生態系統的兩端——建置使用 MCP 伺服器的 AI 應用程式，以及建立向廣大 AI 社群公開基於 Spring 之服務的 MCP 伺服器。
你可以使用 [Spring Initializer](https://start.spring.io) 啟動具有 MCP 支援的 AI 應用程式。

## MCP Java SDK 架構 {#_mcp_java_sdk_architecture}

::: tip
本節提供 [MCP Java SDK 架構](https://modelcontextprotocol.io/sdk/java/mcp-overview)的概觀。
關於 Spring AI MCP 整合，請參閱 [Spring AI MCP Boot Starters](#_spring_ai_mcp_integration) 文件。
:::

Java MCP 實作採用三層式架構，分離關注點以實現可維護性與彈性：

![MCP Stack Architecture](/spring-ai/mcp/mcp-stack.svg)

*MCP 堆疊架構*

### 用戶端／伺服器層（頂層） {#_clientserver_layer_top}

頂層負責處理主要應用程式邏輯與通訊協定操作：

- **McpClient** - 管理用戶端操作與伺服器連線
- **McpServer** - 處理伺服器端協定操作與用戶端請求
- 這兩個組件都利用下方的 Session 層來管理通訊

### Session 層（中間層） {#_session_layer_middle}

中間層管理通訊模式並維護連線狀態：

- **McpSession** - 核心工作階段管理介面
- **McpClientSession** - 用戶端專屬的工作階段實作
- **McpServerSession** - 伺服器端專屬的工作階段實作

### 傳輸層（底層） {#_transport_layer_bottom}

底層負責處理實際的訊息傳輸與序列化：

- **McpTransport** - 管理 JSON-RPC 訊息的序列化與反序列化
- 支援多種傳輸實作（STDIO、HTTP/SSE、Streamable-HTTP 等）
- 為所有高階通訊提供基礎

<table>
<thead>
<tr>
<th>

[MCP 用戶端](https://modelcontextprotocol.io/sdk/java/mcp-client)

</th>
<th>

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

MCP 用戶端是 Model Context Protocol（MCP）架構中的核心組件，負責建立並管理與 MCP 伺服器的連線。它實作了協定的用戶端，負責處理：

- 協定版本交涉，確保與伺服器的相容性
- 功能交涉，以確定可用的功能
- 訊息傳輸與 JSON-RPC 通訊
- 工具探索與執行
- 資源存取與管理
- Prompt 系統互動
- 選用功能：

  - 根目錄管理
  - 取樣支援

- 同步與非同步操作
- 傳輸選項：

  - 基於 Stdio 的傳輸，用於處理程序間通訊
  - 基於 Java HttpClient 的 SSE 用戶端傳輸
  - 用於響應式 HTTP 串流的 WebFlux SSE 用戶端傳輸

</td>
<td>

![Java MCP Client Architecture](/spring-ai/mcp/java-mcp-client-architecture.jpg)

</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th>

[MCP 伺服器](https://modelcontextprotocol.io/sdk/java/mcp-server)

</th>
<th>

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

MCP 伺服器是 Model Context Protocol（MCP）架構中的基礎組件，為用戶端提供工具、資源與功能。它實作了協定的伺服器端，負責：

- 伺服器端協定操作實作

  - 工具公開與探索
  - 具備基於 URI 存取的資源管理
  - Prompt 範本提供與處理
  - 與用戶端的功能交涉
  - 結構化記錄與通知

- 並行用戶端連線管理
- 同步與非同步 API 支援
- 傳輸實作：

  - Stdio、Streamable-HTTP、Stateless Streamable-HTTP、SSE

</td>
<td>

![Java MCP Server Architecture](/spring-ai/mcp/java-mcp-server-architecture.jpg)

</td>
</tr>
</tbody>
</table>

有關使用低階 MCP Client/Server API 的詳細實作指引，請參閱 [MCP Java SDK 文件](https://modelcontextprotocol.io/sdk/java/mcp-overview)。
若要透過 Spring Boot 進行簡化設定，請使用下方說明的 MCP Boot Starters。

## Spring AI MCP 整合 {#_spring_ai_mcp_integration}

Spring AI 透過以下 Spring Boot Starters 提供 MCP 整合：

### [Client Starters](mcp-client-boot-starter-docs.html) {#_client_startersmcp_client_boot_starter_docs_html}

- `spring-ai-starter-mcp-client` - 核心 Starter，提供 `STDIO`、基於 Servlet 的 `Streamable-HTTP`、`Stateless Streamable-HTTP` 和 `SSE` 支援
- `spring-ai-starter-mcp-client-webflux` - 基於 WebFlux 的 `Streamable-HTTP`、`Stateless Streamable-HTTP` 與 `SSE` 傳輸實作

任一 Starter 的 Streamable-HTTP 連線亦可支援 MCP 2026-07-28（"modern"）協定修訂版本，請參閱[現代化連線](./mcp-client-boot-starter-docs.md#mcp-modern-connections)。

### [Server Starters](mcp-server-boot-starter-docs.html) {#_server_startersmcp_server_boot_starter_docs_html}

#### STDIO {#_stdio}

| 伺服器類型 | 相依性 | 屬性 |
| --- | --- | --- |
| [標準輸入/輸出 (STDIO)](./mcp-stdio-sse-server-boot-starter-docs.md) | `spring-ai-starter-mcp-server` | `spring.ai.mcp.server.stdio=true` |
| [Modern STDIO](./mcp-modern-server-boot-starter-docs.md#_stdio_server) | `spring-ai-starter-mcp-server` | `spring.ai.mcp.server.stdio=true` 與 `spring.ai.mcp.server.protocol=MODERN` |

#### WebMVC {#_webmvc}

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

[SSE WebMVC](./mcp-stdio-sse-server-boot-starter-docs.md#_sse_webmvc_server)

</td>
<td>

`spring-ai-starter-mcp-server-webmvc`

</td>
<td>

`spring.ai.mcp.server.protocol=SSE` 或留空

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

[Stateless Streamable-HTTP WebMVC](./mcp-stateless-server-boot-starter-docs.md#_stateless_webmvc_server)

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

[Modern WebMVC](./mcp-modern-server-boot-starter-docs.md#_webmvc_server)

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

#### WebFlux（響應式） {#_webflux_reactive}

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

[SSE WebFlux](./mcp-stdio-sse-server-boot-starter-docs.md#_sse_webflux_server)

</td>
<td>

`spring-ai-starter-mcp-server-webflux`

</td>
<td>

`spring.ai.mcp.server.protocol=SSE` 或留空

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

[Stateless Streamable-HTTP WebFlux](./mcp-stateless-server-boot-starter-docs.md#_stateless_webflux_server)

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

[Modern WebFlux](./mcp-modern-server-boot-starter-docs.md#_webflux_server)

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

## [Spring AI MCP 註解](./mcp-annotations-overview.md) {#_spring_ai_mcp_annotations_mcp_annotations_overview_md}

除了透過程式化方式配置 MCP 用戶端與伺服器外，Spring AI 還透過 [MCP Annotations](./mcp-annotations-overview.md) 模組，為 MCP 伺服器與用戶端提供基於註解的方法處理機制。
這種方法使用簡潔、宣告式的 Java 註解程式設計模型，簡化了 MCP 操作的建立與註冊。

MCP Annotations 模組使開發人員能夠：

- 使用簡單的註解建立 MCP 工具、資源與提示
- 以宣告式方式處理用戶端通知與請求
- 減少樣板程式碼並提高可維護性
- 自動為工具參數產生 JSON 結構描述（JSON schemas）
- 存取特殊參數與上下文資訊

主要功能包含：

- [伺服器註解](./mcp-annotations-server.md)：`@McpTool`、`@McpResource`、`@McpPrompt`、`@McpComplete`
- [用戶端註解](./mcp-annotations-client.md)：`@McpLogging`、`@McpSampling`、`@McpElicitation`、`@McpProgress`
- [特殊參數](./mcp-annotations-special-params.md)：`McpSyncServerExchange`、`McpAsyncServerExchange`、`McpTransportContext`、`McpMeta`
- **自動探索**：具備可設定套件包含/排除的註解掃描
- **Spring Boot 整合**：與 MCP Boot Starters 無縫整合

## 升級至 Spring AI 2.0 {#_upgrading_to_spring_ai_2_0}

從 ***Spring AI 2.0*** 開始，MCP Java SDK 不再提供 Spring 專用的 MCP 傳輸實作（`mcp-spring-webflux` 與 `mcp-spring-webmvc`）。它們已被移至 Spring AI 專案本身。這是一項重大變更（breaking change），直接引用這些傳輸產物或類別的應用程式需要更新相依性與匯入路徑。

### Maven 相依性 Group ID 變更 {#_maven_dependency_group_id_change}

`mcp-spring-webflux` 和 `mcp-spring-webmvc` 構件已從 `io.modelcontextprotocol.sdk` 群組移至 `org.springframework.ai`。

**之前（MCP Java SDK &lt; 1.0.x 且 Spring AI &lt; 2.0.x）**

```xml
<dependency>
    <groupId>io.modelcontextprotocol.sdk</groupId>
    <artifactId>mcp-spring-webflux</artifactId>
</dependency>

<dependency>
    <groupId>io.modelcontextprotocol.sdk</groupId>
    <artifactId>mcp-spring-webmvc</artifactId>
</dependency>
```

**之後（MCP Java SDK &gt;= 1.0.x 且 Spring AI &gt;= 2.0.x）**

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>mcp-spring-webflux</artifactId>
</dependency>

<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>mcp-spring-webmvc</artifactId>
</dependency>
```

::: info
當使用 `spring-ai-bom` 或 Spring AI starter 相依性（`spring-ai-starter-mcp-server-webflux`、`spring-ai-starter-mcp-server-webmvc`、`spring-ai-starter-mcp-client-webflux`）時，***不需要指定明確版本*** — BOM 會自動管理它。
:::

### Java 套件位置重排 {#_java_package_relocation}

所有傳輸類別均已重新安置到 `org.springframework.ai` 套件中。

**伺服器傳輸類別**

| 類別 | 舊套件 (MCP SDK) | 新套件 (Spring AI) |
| --- | --- | --- |
| `WebFluxSseServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webflux.transport` |
| `WebFluxStreamableServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webflux.transport` |
| `WebFluxStatelessServerTransport` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webflux.transport` |
| `WebMvcSseServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webmvc.transport` |
| `WebMvcStreamableServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webmvc.transport` |
| `WebMvcStatelessServerTransport` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webmvc.transport` |

**用戶端傳輸類別**

| 類別 | 舊套件 (MCP SDK) | 新套件 (Spring AI) |
| --- | --- | --- |
| `WebFluxSseClientTransport` | `io.modelcontextprotocol.client.transport` | `org.springframework.ai.mcp.client.webflux.transport` |
| `WebClientStreamableHttpTransport` | `io.modelcontextprotocol.client.transport` | `org.springframework.ai.mcp.client.webflux.transport` |

**匯入更新範例**

```java
// 之前
import io.modelcontextprotocol.server.transport.WebFluxSseServerTransportProvider;
import io.modelcontextprotocol.server.transport.WebMvcSseServerTransportProvider;
import io.modelcontextprotocol.client.transport.WebFluxSseClientTransport;
import io.modelcontextprotocol.client.transport.WebClientStreamableHttpTransport;

// 之後
import org.springframework.ai.mcp.server.webflux.transport.WebFluxSseServerTransportProvider;
import org.springframework.ai.mcp.server.webmvc.transport.WebMvcSseServerTransportProvider;
import org.springframework.ai.mcp.client.webflux.transport.WebFluxSseClientTransport;
import org.springframework.ai.mcp.client.webflux.transport.WebClientStreamableHttpTransport;
```

### MCP SDK 版本需求 {#_mcp_sdk_version_requirement}

Spring AI 2.0 需要 ***MCP Java SDK 1.0.0***（RC1 或更高版本）。SDK 版本已從 `0.18.x` 提升至 `1.0.x` 發行系列。請相應更新你的 BOM 或明確指定的版本。

### Spring Boot 自動設定使用者 {#_spring_boot_auto_configuration_users}

如果你***完全依賴 Spring Boot 自動設定***（透過 Spring AI starters），則***無需***更改任何 Java 程式碼。自動設定在內部已經更新為引用新套件。只需按照上述說明更新 `pom.xml`/`build.gradle` 的相依性座標即可。

## 其他資源 {#_additional_resources}

- [MCP 註解文件](./mcp-annotations-overview.md)
- [MCP Client Boot Starters 文件](mcp-client-boot-starter-docs.html)
- [MCP Server Boot Starters 文件](mcp-server-boot-starter-docs.html)
- [MCP 工具程式文件](mcp-helpers.html)
- [Model Context Protocol 規格](https://modelcontextprotocol.github.io/specification/)