# MCP Client Boot Starter

Spring AI MCP (Model Context Protocol) Client Boot Starter 為 Spring Boot 應用程式中的 MCP 用戶端功能提供自動設定。
它支援具有各種傳輸選項的同步與非同步用戶端實作。

MCP Client Boot Starter 提供：

- 多個用戶端執行個體管理
- 自動用戶端初始化（若已啟用）
- 支援多種具名傳輸（STDIO、Http/SSE 以及 Streamable HTTP）
- 與 Spring AI 的工具執行架構整合
- 用於選擇性納入／排除工具的工具篩選功能
- 可自訂工具名稱前綴產生，以避免命名衝突
- 完善的生命週期管理，在應用程式上下文關閉時自動清理資源
- 透過自訂器自訂用戶端建立

## Starters {#_starters}

### 標準 MCP 用戶端 {#_standard_mcp_client}

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-client</artifactId>
</dependency>
```

標準 starter 可透過 `STDIO`（行程內）、`SSE`、`Streamable-HTTP` 以及 `Stateless Streamable-HTTP` 傳輸同時連線至一個或多個 MCP 伺服器。
SSE 與 Streamable-Http 傳輸使用基於 JDK HttpClient 的傳輸實作。
每次連線至 MCP 伺服器都會建立一個新的 MCP 用戶端執行個體。
您可以選擇 `SYNC` 或 `ASYNC` MCP 用戶端（注意：無法混合使用同步與非同步用戶端）。
針對正式環境部署，我們建議使用 `spring-ai-starter-mcp-client-webflux` 所提供的基於 WebFlux 的 SSE 與 StreamableHttp 連線。

### WebFlux 用戶端 {#_webflux_client}

WebFlux starter 提供與標準 starter 類似的功能，但使用基於 WebFlux 的 Streamable-Http、Stateless Streamable-Http 以及 SSE 傳輸實作。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-client-webflux</artifactId>
</dependency>
```

## 設定屬性 {#_configuration_properties}

### 通用屬性 {#_common_properties}

通用屬性的前綴為 `spring.ai.mcp.client`：

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `enabled` | 啟用／停用 MCP 用戶端 | `true` |
| `name` | MCP 用戶端執行個體的名稱 | `spring-ai-mcp-client` |
| `version` | MCP 用戶端執行個體的版本 | `1.0.0` |
| `initialized` | 是否在建立時初始化用戶端 | `true` |
| `request-timeout` | MCP 用戶端請求的逾時時間 | `20s` |
| `type` | 用戶端類型（SYNC 或 ASYNC）。所有用戶端必須全為同步或全為非同步；不支援混合使用 | `SYNC` |
| `root-change-notification` | 為所有用戶端啟用／停用根目錄變更通知 | `true` |
| `toolcallback.enabled` | 啟用／停用 MCP 工具回呼與 Spring AI 工具執行架構的整合 | `true` |

### MCP 註解屬性 {#_mcp_annotations_properties}

MCP Client Annotations 提供了一種宣告式方式，使用 Java 註解實作 MCP 用戶端處理常式。
用戶端的 mcp-annotations 屬性前綴為 `spring.ai.mcp.client.annotation-scanner`：

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `enabled` | 啟用／停用 MCP 用戶端註解自動掃描 | `true` |

### Stdio 傳輸屬性 {#_stdio_transport_properties}

標準 I/O 傳輸的屬性前綴為 `spring.ai.mcp.client.stdio`：

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `servers-configuration` | 包含 JSON 格式 MCP 伺服器設定的資源 | - |
| `connections` | 具名 stdio 連線設定的 Map | - |
| `connections.[name].command` | MCP 伺服器要執行的指令 | - |
| `connections.[name].args` | 指令引數清單 | - |
| `connections.[name].env` | 伺服器處理程序的環境變數 Map | - |

設定範例：

```yaml
spring:
  ai:
    mcp:
      client:
        stdio:
          root-change-notification: true
          connections:
            server1:
              command: /path/to/server
              args:
                - --port=8080
                - --mode=production
              env:
                API_KEY: your-api-key
                DEBUG: "true"
```

或者，您也可以使用 [Claude Desktop 格式](https://modelcontextprotocol.io/quickstart/user) 透過外部 JSON 檔案來設定 stdio 連線：

```yaml
spring:
  ai:
    mcp:
      client:
        stdio:
          servers-configuration: classpath:mcp-servers.json
```

Claude Desktop 格式如下所示：

```json
{
  "mcpServers": {
    "filesystem": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-filesystem",
        "/Users/username/Desktop",
        "/Users/username/Downloads"
      ]
    }
  }
}
```

### Windows STDIO 設定 {#_windows_stdio_configuration}

::: warning
在 Windows 上，`npx`、`npm` 和 `node` 等指令是實作為***批次檔*** (`.cmd`)，而非原生可執行檔。Java 的 `ProcessBuilder` 無法直接執行批次檔，需要使用 `cmd.exe /c` 包裝函式。
:::

#### 為什麼 Windows 需要特殊處理 {#_why_windows_needs_special_handling}

當 Java 的 `ProcessBuilder`（在 `StdioClientTransport` 內部使用）嘗試在 Windows 上產生處理程序時，它只能執行：

- 原生可執行檔 (`.exe` 檔案)
- `cmd.exe` 可用的系統指令

Windows 批次檔（如 `npx.cmd`、`npm.cmd`，甚至來自 Microsoft Store 的 `python.cmd`）都需要 `cmd.exe` shell 才能執行它們。

#### 解決方案：cmd.exe 包裝函式 {#_solution_cmd_exe_wrapper}

使用 `cmd.exe /c` 包裝批次檔指令：

***Windows 設定：***

```json
{
  "mcpServers": {
    "filesystem": {
      "command": "cmd.exe",
      "args": [
        "/c",
        "npx",
        "-y",
        "@modelcontextprotocol/server-filesystem",
        "C:\\Users\\username\\Desktop"
      ]
    }
  }
}
```

***Linux/macOS 設定：***

```json
{
  "mcpServers": {
    "filesystem": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-filesystem",
        "/Users/username/Desktop"
      ]
    }
  }
}
```

#### 跨平台程式化設定 {#_cross_platform_programmatic_configuration}

對於需要在各平台之間運作而無需個別設定檔的應用程式，可以在 Spring Boot 應用程式中使用作業系統偵測：

```java
@Bean(destroyMethod = "close")
@ConditionalOnMissingBean(McpSyncClient.class)
public McpSyncClient mcpClient() {
    ServerParameters stdioParams;

    if (isWindows()) {
        // Windows: cmd.exe /c npx 方式
        var winArgs = new ArrayList<>(Arrays.asList(
            "/c", "npx", "-y", "@modelcontextprotocol/server-filesystem", "target"));
        stdioParams = ServerParameters.builder("cmd.exe")
                .args(winArgs)
                .build();
    } else {
        // Linux/Mac: 直接 npx 方式
        stdioParams = ServerParameters.builder("npx")
                .args("-y", "@modelcontextprotocol/server-filesystem", "target")
                .build();
    }

    return McpClient.sync(new StdioClientTransport(stdioParams, McpJsonDefaults.getMapper()))
            .requestTimeout(Duration.ofSeconds(10))
            .build()
            .initialize();
}

private static boolean isWindows() {
    return System.getProperty("os.name").toLowerCase().contains("win");
}
```

::: info
當使用 `@Bean` 進行程式化設定時，請加上 `@ConditionalOnMissingBean(McpSyncClient.class)`，以避免與來自 JSON 檔案的自動設定發生衝突。
:::

#### 路徑注意事項 {#_path_considerations}

***相對路徑***（為便攜性推薦）：

```json
{
  "command": "cmd.exe",
  "args": ["/c", "npx", "-y", "@modelcontextprotocol/server-filesystem", "target"]
}
```

MCP 伺服器會根據應用程式的工作目錄解析相對路徑。

***絕對路徑***（Windows 需要反斜線或逸出正斜線）：

```json
{
  "command": "cmd.exe",
  "args": ["/c", "npx", "-y", "@modelcontextprotocol/server-filesystem", "C:\\Users\\username\\project\\target"]
}
```

#### 需要 cmd.exe 的常見 Windows 批次檔 {#_common_windows_batch_files_requiring_cmd_exe}

- `npx.cmd`、`npm.cmd` - Node 套件管理員
- `python.cmd` - Python（Microsoft Store 安裝版本）
- `pip.cmd` - Python 套件管理員
- `mvn.cmd` - Maven wrapper
- `gradle.cmd` - Gradle wrapper
- 自訂 `.cmd` 或 `.bat` 指令碼

#### 參考實作 {#_reference_implementation}

請參閱 [Spring AI Examples - Filesystem](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/filesystem) 以取得完整的跨平台 MCP 用戶端實作，該實作會自動偵測作業系統並適當設定用戶端。

### Streamable-HTTP 傳輸屬性 {#_streamable_http_transport_properties}

用於連線至 Streamable-HTTP 與 Stateless Streamable-HTTP MCP 伺服器。
連線也可以支援 2026-07-28 協定修訂版，請參閱 [MCP 2026-07-28（「現代」）連線](#mcp-modern-connections)。

Streamable-HTTP 傳輸的屬性前綴為 `spring.ai.mcp.client.streamable-http`：

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `connections` | 具名 Streamable-HTTP 連線設定的 Map | - |
| `connections.[name].url` | 與 MCP 伺服器進行 Streamable-Http 通訊的基礎 URL 端點 | - |
| `connections.[name].endpoint` | 連線使用的 streamable-http 端點（作為 URL 後綴） | `/mcp` |

設定範例：

```yaml
spring:
  ai:
    mcp:
      client:
        streamable-http:
          connections:
            server1:
              url: http://localhost:8080
            server2:
              url: http://otherserver:8081
              endpoint: /custom-sse
```

### SSE 傳輸屬性 {#_sse_transport_properties}

伺服器發送事件 (SSE) 傳輸的屬性前綴為 `spring.ai.mcp.client.sse`：

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `connections` | 具名 SSE 連線設定的 Map | - |
| `connections.[name].url` | 與 MCP 伺服器進行 SSE 通訊的基礎 URL 端點 | - |
| `connections.[name].sse-endpoint` | 連線使用的 SSE 端點（作為 URL 後綴） | `/sse` |

設定範例：

```yaml
spring:
  ai:
    mcp:
      client:
        sse:
          connections:
            # 使用預設 /sse 端點的簡易設定
            server1:
              url: http://localhost:8080
            # 自訂 SSE 端點
            server2:
              url: http://otherserver:8081
              sse-endpoint: /custom-sse
            # 帶有路徑和權杖的複雜 URL（例如 MCP Hub）
            mcp-hub:
              url: http://localhost:3000
              sse-endpoint: /mcp-hub/sse/cf9ec4527e3c4a2cbb149a85ea45ab01
            # 帶有查詢參數的 SSE 端點
            api-server:
              url: https://api.example.com
              sse-endpoint: /v1/mcp/events?token=abc123&format=json
```

#### URL 拆分指引 {#_url_splitting_guidelines}

當您擁有完整的 SSE URL 時，請將其拆分為基礎 URL 和端點路徑：

| 完整 URL | 設定 |
| --- | --- |
| `\http://localhost:3000/mcp-hub/sse/token123` | `url: [localhost:3000`](http://localhost:3000`)<br> `sse-endpoint: /mcp-hub/sse/token123` |
| `\https://api.service.com/v2/events?key=secret` | `url: [api.service.com`](https://api.service.com`)<br> `sse-endpoint: /v2/events?key=secret` |
| `\http://localhost:8080/sse` | `url: [localhost:8080`](http://localhost:8080`)<br> `sse-endpoint: /sse`（若使用預設值可省略） |

#### 排除 SSE 連線問題 {#_troubleshooting_sse_connections}

**404 Not Found 錯誤：**

- 驗證 URL 拆分：確保基礎 `url` 僅包含配置 (scheme)、主機和連接埠
- 檢查 `sse-endpoint` 是否以 `/` 開頭，並包含完整路徑與查詢參數
- 直接在瀏覽器或使用 curl 測試完整 URL，確認其可存取

## 功能特性 {#_features}

### 同步／非同步用戶端類型 {#_syncasync_client_types}

此 starter 支援兩種類型的用戶端：

- 同步 - 預設用戶端類型 (`spring.ai.mcp.client.type=SYNC`)，適用於帶有阻塞操作的傳統請求-回應模式

***注意：*** SYNC 用戶端僅會註冊同步的 MCP 註解方法。非同步方法將被忽略。

- 非同步 - 適用於帶有非阻塞操作的反應式應用程式，使用 `spring.ai.mcp.client.type=ASYNC` 設定

***注意：*** ASYNC 用戶端僅會註冊非同步的 MCP 註解方法。同步方法將被忽略。

兩種類型的工具都是透過阻塞的 `ToolCallback` 協定解析並呼叫的；關於現代連線，請參閱[阻塞呼叫](#_blocking_calls)。

### 用戶端作用域與工作階段邊界 {#client-scope-and-session-boundaries}

自動設定的 `McpSyncClient` 與 `McpAsyncClient` bean 是應用程式作用域的單例 (singleton)。
每個已設定的 MCP 伺服器連線都會建立一個用戶端 bean，且該 bean 由應用程式服務的每個請求共享。

每個用戶端代表單個 MCP 協定工作階段。
工作階段在其整個生命週期中都保持附加到用戶端 bean 上，僅在伺服器終止它（HTTP 404）或用戶端關閉時才會被取代。

::: warning
**MCP 工作階段不是針對單一使用者的邊界。**

透過 `transportContextProvider(…)`、`McpSyncHttpClientRequestCustomizer` 或 `WebClient` 的 `ExchangeFilterFunction` 傳遞的個別請求憑證是按請求套用的，並確實以呼叫端使用者的身分到達伺服器。
但其底層的 MCP 協定工作階段仍由該用戶端 bean 的每個呼叫端共享。
多使用者應用程式應考慮以下幾點：

- `initialize` 與 `tools/list` 的交換僅發生一次，使用的是用戶端連線時可用的身分，而不是稍後叫用工具的使用者身分。
- 僅以 MCP 工作階段為索引鍵的任何伺服器端狀態都會由用戶端 bean 的所有使用者共享。
- 伺服器發起的互動（例如取樣和引導 (elicitation)）會在共享資料流上抵達，不帶有使用者歸屬資訊。

請勿在連線的任一端將 MCP 工作階段視為使用者或租戶邊界。
:::

這是否有影響取決於您連線的 MCP 伺服器。
面對無狀態伺服器，以及根據提供的權杖授權每個請求且不在工作階段上保留任何使用者關鍵狀態的有狀態伺服器時，使用共享用戶端是沒問題的。
在以下情況下，請考慮為每個使用者或每個租戶建立獨立的工作階段：

- 伺服器根據身分篩選 `tools/list`、資源或提示詞，因為探索只執行一次，隨後所有使用者都會看到第一個呼叫端的檢視。
- 伺服器在工作階段上保留了對使用者有意義的狀態，例如工作目錄、訂閱、分頁游標或快取的上下文。
- 您使用取樣 (sampling) 或引導 (elicitation)，並且需要將這些伺服器發起的請求歸屬於特定使用者。
- 伺服器按工作階段進行稽核或速率限制，或者您的部署要求租戶不得共享協定工作階段。
- 您無法確認第三方伺服器如何處理其工作階段。
- 
需要為每個使用者或每個租戶提供獨立 MCP 協定工作階段的應用程式，必須自行管理該生命週期，為每個主體建立一個傳輸和用戶端，並在該主體的工作完成時將其關閉。
自動設定的 bean 不適合這種情況，且 Spring AI 不提供針對單一使用者的用戶端集區。
關於程式化用戶端建構，請參閱[繞過 Spring AI 自動設定](./mcp-security.md#_working_around_spring_ai_autoconfiguration)。
這適用於傳統協定：現代連線沒有工作階段，可以透過 `client-scope=CUSTOM` 為每個使用者保留一個用戶端，請參閱[用戶端作用域與身分](#_client_scope_and_identity)。

### 用戶端自訂 {#_client_customization}

自動設定透過回呼介面提供了豐富的用戶端規格自訂功能。這些自訂器允許您設定 MCP 用戶端行為的各個層面，從請求逾時到事件處理和訊息處理。

#### 自訂類型 {#_customization_types}

可使用以下自訂選項：

- **請求設定** - 設定自訂請求逾時
- [**自訂取樣處理常式**](https://modelcontextprotocol.io/specification/2025-06-18/client/sampling) - 伺服器透過用戶端向 LLM 請求取樣（`completions` 或 `generations`）的標準化方式。此流程允許用戶端維持對模型存取、選擇和權限的控制，同時使伺服機能夠利用 AI 功能——無需伺服器 API 金鑰。
- [**檔案系統（Roots）存取**](https://modelcontextprotocol.io/specification/2025-06-18/client/roots) - 用戶端向伺服器公開檔案系統 `roots` 的標準化方式。
  Roots 定義了伺服器在檔案系統內可以操作的邊界，使它們能夠了解自己有權存取哪些目錄和檔案。
  伺服器可以向支援的用戶端請求根目錄清單，並在該清單變更時接收通知。
- [**引導處理常式 (Elicitation Handlers)**](https://modelcontextprotocol.io/specification/2025-06-18/client/elicitation) - 伺服器在互動過程中透過用戶端向使用者請求額外資訊的標準化方式。
- **事件處理常式** - 當發生特定伺服器事件時接收通知的用戶端處理常式：

  - 工具變更通知 - 當可用伺服器工具清單變更時
  - 資源變更通知 - 當可用伺服器資源清單變更時
  - 提示詞變更通知 - 當可用伺服器提示詞清單變更時
  - [**記錄處理常式**](https://modelcontextprotocol.io/specification/2025-06-18/server/utilities/logging) - 伺服器向用戶端發送結構化記錄訊息的標準化方式。
  - [**進度處理常式**](https://modelcontextprotocol.io/specification/2025-06-18/basic/utilities/progress) - 伺服器向用戶端發送結構化進度訊息的標準化方式。

用戶端可以透過設定最低記錄層級來控制記錄詳細程度

#### 用戶端自訂範例 {#_client_customization_example}

您可以根據應用程式的需求，針對同步用戶端實作 `McpCustomizer<McpClient.SyncSpec>`，或針對非同步用戶端實作 `McpCustomizer<McpClient.AsyncSpec>`。

::: code-group

```java [Sync]
@Component
public class CustomMcpSyncClientCustomizer implements McpClientCustomizer<McpClient.SyncSpec> {
    @Override
    public void customize(String serverConfigurationName, McpClient.SyncSpec spec) {

        // 自訂請求逾時設定
        spec.requestTimeout(Duration.ofSeconds(30));

        // 設定此用戶端可以存取的根目錄 URI
        spec.roots(roots);

        // 設定用於處理訊息建立請求的自訂取樣處理常式
        spec.sampling((CreateMessageRequest messageRequest) -> {
            // 處理取樣
            CreateMessageResult result = ...
            return result;
        });

        // 設定用於處理引導請求的自訂引導處理常式
        spec.elicitation((ElicitRequest request) -> {
          // 處理引導
          return new ElicitResult(ElicitResult.Action.ACCEPT, Map.of("message", request.message()));
        });

        // 新增一個取用者，以便在收到進度通知時獲得通知
        spec.progressConsumer((ProgressNotification progress) -> {
         // 處理進度通知
        });

        // 新增一個取用者，以便在可用工具變更時（例如新增或移除工具）獲得通知
        spec.toolsChangeConsumer((List<McpSchema.Tool> tools) -> {
            // 處理工具變更
        });

        // 新增一個取用者，以便在可用資源變更時（例如新增或移除資源）獲得通知
        spec.resourcesChangeConsumer((List<McpSchema.Resource> resources) -> {
            // 處理資源變更
        });

        // 新增一個取用者，以便在可用提示詞變更時（例如新增或移除提示詞）獲得通知
        spec.promptsChangeConsumer((List<McpSchema.Prompt> prompts) -> {
            // 處理提示詞變更
        });

        // 新增一個取用者，以便在從伺服器接收到記錄訊息時獲得通知
        spec.loggingConsumer((McpSchema.LoggingMessageNotification log) -> {
            // 處理記錄訊息
        });
    }
}
```

```java [Async]
@Component
public class CustomMcpAsyncClientCustomizer implements McpClientCustomizer<McpClient.AsyncSpec> {
    @Override
    public void customize(String serverConfigurationName, McpClient.AsyncSpec spec) {
        // 自訂非同步用戶端設定
        spec.requestTimeout(Duration.ofSeconds(30));
    }
}
```

:::

`serverConfigurationName` 參數是正在套用自訂器並為其建立 MCP 用戶端的伺服器設定名稱。

MCP 用戶端自動設定會自動偵測並套用在應用程式上下文中找到的任何自訂器。

### 傳輸支援 {#_transport_support}

自動設定支援多種傳輸類型：

- 標準 I/O (Stdio)（由 `spring-ai-starter-mcp-client` 和 `spring-ai-starter-mcp-client-webflux` 啟動）
- (HttpClient) HTTP/SSE 和 Streamable-HTTP（由 `spring-ai-starter-mcp-client` 啟動）
- (WebFlux) HTTP/SSE 和 Streamable-HTTP（由 `spring-ai-starter-mcp-client-webflux` 啟動）

### 工具篩選 {#_tool_filtering}

MCP Client Boot Starter 支援透過 `McpToolFilter` 介面篩選探索到的工具。這允許您根據自訂標準（例如 MCP 連線資訊或工具屬性）選擇性地納入或排除工具。

若要實作工具篩選，請建立一個實作 `McpToolFilter` 介面的 bean：

```java
@Component
public class CustomMcpToolFilter implements McpToolFilter {

    @Override
    public boolean test(McpConnectionInfo connectionInfo, McpSchema.Tool tool) {
        // 根據連線資訊與工具屬性的篩選邏輯
        // 回傳 true 表示納入該工具，false 表示排除

        // 範例：排除來自特定用戶端的工具
        if (connectionInfo.clientInfo().name().equals("restricted-client")) {
            return false;
        }

        // 範例：僅納入具有特定名稱的工具
        if (tool.name().startsWith("allowed_")) {
            return true;
        }

        // 範例：根據工具說明或其他屬性進行篩選
        if (tool.description() != null &&
            tool.description().contains("experimental")) {
            return false;
        }

        return true; // 預設納入所有其他工具
    }
}
```

`McpConnectionInfo` 記錄提供對以下項目的存取：

- `clientCapabilities` - MCP 用戶端的功能特性
- `clientInfo` - 關於 MCP 用戶端的資訊（名稱和版本）
- `initializeResult` - 來自 MCP 伺服器的初始化結果

該篩選器會被自動偵測並套用至同步和非同步的 MCP 工具回呼提供者。
若未提供自訂篩選器，預設會納入所有探索到的工具。

注意：應用程式上下文中應僅定義一個 `McpToolFilter` bean。
若需要多個篩選器，請將它們合併為單個複合篩選器實作。

### 工具名稱前綴產生 {#mcp-tool-name-prefix-generation}

MCP Client Boot Starter 支援透過 `McpToolNamePrefixGenerator` 介面進行可自訂的工具名稱前綴產生。此功能透過為工具名稱新增唯一前綴，有助於在整合來自多個 MCP 伺服器的工具時避免命名衝突。

預設情況下，若未提供自訂 `McpToolNamePrefixGenerator` bean，starter 將使用 `DefaultMcpToolNamePrefixGenerator`，以確保所有 MCP 用戶端連線中的工具名稱唯一。預設產生器：

- 追蹤所有現有連線和工具名稱以確保唯一性
- 透過將非英數字元替換為底線來格式化工具名稱（例如，`my-tool` 變成 `my_tool`）
- 當在不同連線之間偵測到重複的工具名稱時，新增計數器前綴（例如，`alt_1_toolName`、`alt_2_toolName`）
- 具備執行緒安全並保持冪等性 - (client, server, tool) 的相同組合始終獲得相同的唯一名稱
- 確保最終名稱不超過 64 個字元（必要時從開頭截斷）

例如：
* 第一次出現工具 `search` → `search`
* 來自不同連線的第二次出現工具 `search` → `alt_1_search`
* 帶有特殊字元的工具 `my-special-tool` → `my_special_tool`

您可以透過提供自己的實作來自訂此行為：

```java
@Component
public class CustomToolNamePrefixGenerator implements McpToolNamePrefixGenerator {

    @Override
    public String prefixedToolName(McpConnectionInfo connectionInfo, Tool tool) {
        // 產生前綴工具名稱的自訂邏輯

        // 範例：使用伺服器名稱與版本作為前綴
        String serverName = connectionInfo.initializeResult().serverInfo().name();
        String serverVersion = connectionInfo.initializeResult().serverInfo().version();
        return serverName + "_v" + serverVersion.replace(".", "_") + "_" + tool.name();
    }
}
```

`McpConnectionInfo` 記錄提供有關 MCP 連線的完整資訊：

- `clientCapabilities` - MCP 用戶端的功能特性
- `clientInfo` - 關於 MCP 用戶端的資訊（名稱、標題和版本）
- `initializeResult` - 來自 MCP 伺服器的初始化結果，包含伺服器資訊

#### 內建前綴產生器 {#_built_in_prefix_generators}

此架構提供了數個內建前綴產生器：

- `DefaultMcpToolNamePrefixGenerator` - 透過追蹤重複項目並在需要時新增計數器前綴來確保工具名稱唯一（若未提供自訂 bean，則預設使用）
- `McpToolNamePrefixGenerator.noPrefix()` - 回傳不帶任何前綴的工具名稱（若多個伺服器提供相同名稱的工具，可能會導致衝突）

若要完全停用前綴功能並使用原始工具名稱（如果使用多個 MCP 伺服器則不建議），請將無前綴產生器註冊為 bean：

```java
@Configuration
public class McpConfiguration {

    @Bean
    public McpToolNamePrefixGenerator mcpToolNamePrefixGenerator() {
        return McpToolNamePrefixGenerator.noPrefix();
    }
}
```

前綴產生器會透過 Spring 的 `ObjectProvider` 機制自動被偵測並套用至同步和非同步 MCP 工具回呼提供者。
若未提供自訂產生器 bean，將自動使用 `DefaultMcpToolNamePrefixGenerator`。

::: warning
當在多個 MCP 伺服器上使用 `McpToolNamePrefixGenerator.noPrefix()` 時，重複的工具名稱將導致 `IllegalStateException`。預設的 `DefaultMcpToolNamePrefixGenerator` 透過自動為重複的工具名稱新增唯一前綴來防止這種情況。
:::

::: info
此產生器僅跨 MCP 連線對名稱進行去除重複處理；它無法感知本地的 `@Tool` 方法。
有關本地／遠端衝突的情況以及哪些呼叫路徑能實際防範該衝突，請參閱[結合本地與 MCP 工具](../tools.md#combining-local-and-mcp-tools)。
:::

### 工具上下文至 MCP Meta 轉換器 {#_tool_context_to_mcp_meta_converter}

MCP Client Boot Starter 支援透過 `ToolContextToMcpMetaConverter` 介面將 Spring AI 的 [ToolContext](../tools.md#tool-context) 可自訂地轉換為 MCP 工具呼叫元資料。
此功能允許您將額外的上下文資訊（例如使用者識別碼、機密權杖）作為元資料與 LLM 產生的呼叫引數一起傳遞。

例如，您可以在工具上下文中將 MCP `progressToken` 傳遞至您的 [MCP 進度流程](https://modelcontextprotocol.io/specification/2025-06-18/basic/utilities/progress#progress-flow)，以追蹤長時間執行操作的進度：

```java
ChatModel chatModel = ...

String response = ChatClient.create(chatModel)
        .prompt("Tell me more about the customer with ID 42")
        .toolContext(Map.of("progressToken", "my-progress-token"))
        .call()
        .content();
```

預設情況下，若未提供自訂轉換器 bean，starter 會使用 `ToolContextToMcpMetaConverter.defaultConverter()`，它會：

- 篩選掉 MCP 交換索引鍵 (`McpToolUtils.TOOL_CONTEXT_MCP_EXCHANGE_KEY`)
- 篩選掉具有 null 值的項目
- 將所有其他上下文項目作為元資料直接傳遞

您可以透過提供自己的實作來自訂此行為：

```java
@Component
public class CustomToolContextToMcpMetaConverter implements ToolContextToMcpMetaConverter {

    @Override
    public Map<String, Object> convert(ToolContext toolContext) {
        if (toolContext == null || toolContext.getContext() == null) {
            return Map.of();
        }

        // 將工具上下文轉換為 MCP 元資料的自訂邏輯
        Map<String, Object> metadata = new HashMap<>();

        // 範例：為所有索引鍵新增自訂前綴
        for (Map.Entry<String, Object> entry : toolContext.getContext().entrySet()) {
            if (entry.getValue() != null) {
                metadata.put("app_" + entry.getKey(), entry.getValue());
            }
        }

        // 範例：新增額外的元資料
        metadata.put("timestamp", System.currentTimeMillis());
        metadata.put("source", "spring-ai");

        return metadata;
    }
}
```

#### 內建轉換器 {#_built_in_converters}

該架構提供內建轉換器：

- `ToolContextToMcpMetaConverter.defaultConverter()` - 篩選掉 MCP 交換索引鍵和 null 值（若未提供自訂 bean，預設使用）
- `ToolContextToMcpMetaConverter.noOp()` - 回傳一個空的 Map，實質上停用上下文至元資料的轉換

若要完全停用上下文至元資料的轉換：

```java
@Configuration
public class McpConfiguration {

    @Bean
    public ToolContextToMcpMetaConverter toolContextToMcpMetaConverter() {
        return ToolContextToMcpMetaConverter.noOp();
    }
}
```

轉換器會透過 Spring 的 `ObjectProvider` 機制自動被偵測並套用至同步和非同步 MCP 工具回呼。
若未提供自訂轉換器 bean，將自動使用預設轉換器。

### 停用 MCP ToolCallback 自動設定 {#_disable_the_mcp_toolcallback_auto_configuration}

MCP ToolCallback 自動設定預設為啟用，但可以使用 `spring.ai.mcp.client.toolcallback.enabled=false` 屬性停用。

停用時，不會根據可用的 MCP 工具建立 `ToolCallbackProvider` bean。

## MCP 2026-07-28（「現代」）連線 {#mcp-modern-connections}

Streamable-HTTP 連線可以支援 [2026-07-28 MCP 規格修訂版](https://modelcontextprotocol.io/specification/2026-07-28)（「現代」協定），該協定是無狀態的且沒有 `initialize` 交握。
當連線的 `protocol` 屬性為 `MODERN` 時，該連線即為現代連線；未設定該屬性的連線將保持使用舊版協定。
舊版和現代連線可以在同一個應用程式中同時使用，且自動設定的 `SyncMcpToolCallbackProvider` bean 會回傳兩者的工具。

```yaml
spring:
  ai:
    mcp:
      client:
        streamable-http:
          connections:
            billing:
              url: http://localhost:8081
            tickets:
              url: http://localhost:8080
              protocol: MODERN
```

建立現代用戶端時無需聯絡伺服器，因此 `spring.ai.mcp.client.initialized` 不適用，且在啟動時不會向現代伺服器發送任何內容，除非連線設定了 `listen=true`，請參閱[變更通知](#_change_notifications)。
現代連線在兩個用戶端 starter 中均使用 MCP Java SDK 的 JDK `HttpClient` 傳輸。
本節中提到的用戶端和傳輸型別（例如 `McpClient`、`McpSyncClient`、`McpAsyncClient` 和 `McpHttpRequestCustomizer`）屬於 `io.modelcontextprotocol.modern.client` 套件及其 `transport` 子套件，而非同名的舊版類別。
關於伺服器端，請參閱 [MCP 2026-07-28（「現代」）伺服器](./mcp-modern-server-boot-starter-docs.md)。

::: info
現代連線需要 MCP Java SDK `2.2.0` 系列或更新版本。
它們適用於兩種類型的用戶端。
以下各節介紹預設的同步類型；有關 `spring.ai.mcp.client.type=ASYNC`，請參閱[非同步用戶端類型](#_asynchronous_client_type)。
:::

### 現代連線屬性 {#_modern_connection_properties}

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `spring.ai.mcp.client.streamable-http.connections.[name].protocol` | 連線使用的協定：`LEGACY` 或 `MODERN`。 | `LEGACY` |
| `spring.ai.mcp.client.streamable-http.connections.[name].client-scope` | 為現代連線提供服務的用戶端數量。`PER_REQUEST` 會在每次解析工具時建立一個用戶端，`ChatClient` 針對每個請求會執行一次。`SHARED` 在啟動時建立一個用戶端，適用於在單一身分下呼叫伺服器的應用程式。`CUSTOM` 允許應用程式的 `SyncModernMcpClientScope` bean（在 `type=ASYNC` 時為 `AsyncModernMcpClientScope`）選擇每個請求的用戶端，例如為每個使用者提供一個用戶端。 | `PER_REQUEST` |
| `spring.ai.mcp.client.streamable-http.connections.[name].listen` | 是否對現代連線的伺服器保持開啟監聽資料流，以便在伺服器報告其工具變更時立即捨棄保留的工具清單。請參閱[變更通知](#_change_notifications)。 | `false` |
| `spring.ai.mcp.client.request-timeout` | 與伺服器進行一次交換的逾時時間（從發送請求到收到回應）。舊版用戶端使用相同的屬性。 | `20s` |
| `spring.ai.mcp.client.modern.call-timeout` | 整個呼叫的逾時時間，包括每次交換和每次等待輸入的時間。 | - |
| `spring.ai.mcp.client.modern.unreachable-cool-down` | 無法連線的伺服器在再次被請求其工具之前被擱置的時間。在此期間，其工具會被排除，其他連線的工具仍保持可用。當連線失敗、請求逾時、回應遺失或伺服器回覆 `5xx`、`408` 或 `429` 狀態時，伺服器將被視為無法連線。任何其他失敗（例如 `401`、`403` 或 `404` 狀態）都會擲回給呼叫端，以便應用程式可以要求使用者重新登入或修復設定。設為 0 表示在每個請求上都會詢問伺服器。這也是中斷的監聽資料流重新開啟前的最長暫停時間，但至少為 1 秒，請參閱[變更通知](#_change_notifications)。 | `30s` |

現代連線的 `endpoint` 會附加到其 `url` 後面，並且 `url` 中的路徑會被保留：`http://host/api` 與 `/mcp` 會產生 `http://host/api/mcp`。
`url` 的查詢參數會保留在端點後面：`http://host/api?tenant=a` 會產生 `http://host/api/mcp?tenant=a`。

::: info
舊版 JDK `HttpClient` 傳輸則是將端點直接解析相對於 `url`，因此在那裡完整位址可以作為 `url`，例如沒有 `endpoint` 的 `https://host/mcp`。
若使用 `protocol=MODERN`，該連線會將其請求發送至 `https://host/mcp/mcp`，並在啟動時為其記錄一則警告。
當您將此類連線更改為現代協定時，請將 `url` 設定為 `https://host`。
:::

### 用戶端作用域與身分 {#_client_scope_and_identity}

現代用戶端代表一個呼叫端。
它的建立成本很低，因為它不包含工作階段，且一個連線的所有用戶端共享一個傳輸。
連線的 `client-scope` 決定有多少個用戶端為其提供服務：

- `PER_REQUEST`（預設值）在每次解析連線的工具時建立一個用戶端。
  `ChatClient` 針對每個請求解析一次工具，因此每個請求都有自己的用戶端，且該請求的工具回呼會透過它呼叫伺服器。
- `SHARED` 在應用程式啟動時建立一個用戶端，並將其用於所有請求。
  當應用程式在單一身分（例如服務帳戶）下呼叫伺服器時使用它。
- `CUSTOM` 會向應用程式的 `SyncModernMcpClientScope` bean（在 `type=ASYNC` 時為 `AsyncModernMcpClientScope`）索取每個請求的用戶端。
  使用它可以自訂維護用戶端的方式，例如為每個使用者提供一個用戶端，請參閱[自訂用戶端作用域](#_custom_client_scope)。

舊版用戶端始終是共享的，請參閱[用戶端作用域與工作階段邊界](#client-scope-and-session-boundaries)。

::: warning
請將提供者註冊到 `ChatClient`，而不是註冊它所回傳的回呼：`ChatClient.builder(chatModel).defaultToolCallbacks(toolCallbackProvider)`。
若僅從 `getToolCallbacks()` 取得一次回呼（例如在建立 bean 時），該回呼將始終繫結到該次呼叫的用戶端上。
:::

呼叫端的身分透過兩個步驟到達伺服器。
`McpClientCustomizer<McpClient.SyncBuilder>` bean 設定用戶端的 `transportContextProvider`，它提供每次呼叫的 `McpTransportContext`。
`McpHttpRequestCustomizer` bean 會新增到每個現代連線的傳輸中，並將該上下文轉換為 HTTP 標頭：

```java
@Bean
McpClientCustomizer<McpClient.SyncBuilder> callerCustomizer() {
    return (connectionName, builder) -> {
        // 在建置用戶端時執行：在 PER_REQUEST 下每個請求執行一次，
        // 且執行在解析工具的執行緒上。
        McpTransportContext caller = McpTransportContext.create(Map.of("user", CurrentUser.name()));
        builder.transportContextProvider(() -> caller);
    };
}

@Bean
McpHttpRequestCustomizer accessTokenCustomizer(TokenService tokens) {
    return McpHttpRequestCustomizer.fromSync((request, headers, context) ->
            headers.set("Authorization", "Bearer " + tokens.accessToken((String) context.get("user"))));
}
```

`CurrentUser` 和 `TokenService` 代表應用程式辨識其呼叫端並取得權杖的方式，例如 Spring Security 上下文。

若有定義 `McpHttpAuthorizationErrorHandler` bean，它會決定是否重新發送回覆為 `401` 或 `403` 的請求。
若未定義，此類回覆將導致呼叫失敗。
當它是工具清單請求的回覆時，它會使 `getToolCallbacks()` 失敗，以便應用程式可以要求使用者重新登入。

::: warning
請勿在伺服器回覆不同的呼叫端之間共享用戶端。
共享用戶端可能會保留第一個呼叫端接收到的工具清單，並將其回傳給後續的每個呼叫端。

若設定 `client-scope=SHARED`，用戶端自訂器僅在啟動時執行一次。
因此，共享用戶端的 `transportContextProvider` 必須在每次呼叫時讀取呼叫端，而不能像上述範例那樣擷取它。
:::

::: warning
請勿使用 `spring.ai.mcp.server.expose-mcp-client-tools=true` 從同一個應用程式的 MCP 伺服器重新公開現代連線的工具。
伺服器在啟動時、在任何請求之外僅取得工具回呼一次。
因此，列出工具時沒有任何呼叫端身分，且回呼會始終繫結到該次解析的用戶端。

伺服器的每個呼叫端隨後都會看到下游伺服器對無呼叫端時所顯示的工具，且工具將不代表任何呼叫端被呼叫。
若用戶端自訂器在沒有呼叫端時提供應用程式的憑證（例如服務帳戶的憑證），則會將該憑證借給伺服器的每個呼叫端。

若要為自己伺服器的呼叫端呼叫現代伺服器的工具，請如上所述，在您自己的工具方法中為每個請求的呼叫端解析它們。
:::

#### 串流回應 {#_streaming_responses}

使用 `ChatClient.stream()` 時，工具會在呼叫 `stream()` 的執行緒上解析，而模型的工具呼叫會在稍後於 Reactor 排程器執行緒上執行。
繫結到呼叫執行緒的值（例如安全上下文）在該執行緒上是不可見的。

上述的自訂器是安全的。
它在呼叫執行緒上建置用戶端時讀取呼叫端，工具回呼會將該用戶端攜帶到執行工具的執行緒。

在每次呼叫時讀取執行緒繫結值的 `transportContextProvider` 將無法在排程器執行緒上看到呼叫端。
這適用於從執行緒取得呼叫端的每個 `SHARED` 連線。
此類應用程式必須自行將呼叫端傳遞至工具執行執行緒。

#### 自訂用戶端作用域 {#_custom_client_scope}

兩種內建作用域都不會為每個呼叫端保留 `private` 工具清單：`PER_REQUEST` 不保留任何內容，而 `SHARED` 對所有呼叫端使用同一個用戶端。
帶有 `client-scope=CUSTOM` 的連線會將用戶端的選擇委託給 `SyncModernMcpClientScope` bean。
該 bean 會取得該連線以及用於建置新用戶端的處理站，其設定與該連線的每個用戶端相同：包含逾時、註解處理常式和用戶端自訂器。
以下作用域為每個使用者保留一個用戶端：

```java
@Bean
SyncModernMcpClientScope perUserClientScope() {
    Map<String, McpSyncClient> clients = new ConcurrentHashMap<>();
    return (connection, clientFactory) -> clients.computeIfAbsent(
            connection.name() + "/" + CurrentUser.name(), key -> clientFactory.get());
}
```

```yaml
spring:
  ai:
    mcp:
      client:
        streamable-http:
          connections:
            tickets:
              url: http://localhost:8080
              protocol: MODERN
              client-scope: CUSTOM
```

使用者的用戶端會在對應的 `ttlMs` 時間內保留該使用者的 `private` 清單，因此工具是針對每個使用者列出一次，而不是針對每個請求列出一次。
每次解析連線的工具時，都會在解析工具的執行緒上呼叫該作用域，且該請求的工具回呼會透過它回傳的用戶端呼叫伺服器。
若連線設定了 `client-scope=CUSTOM` 且未定義 `SyncModernMcpClientScope` bean（在 `type=ASYNC` 時為 `AsyncModernMcpClientScope`），啟動將會失敗。
該作用域必須回傳處理站建置的用戶端，無論是新用戶端還是從先前呼叫中保留的用戶端。

在撰寫作用域時，請記住以下幾點：

- **連線：** 一個作用域 bean 為所有具有 `client-scope=CUSTOM` 的連線提供服務。
  請為每個連線保留用戶端，如範例中的索引鍵所示。
  為另一個連線建置的用戶端會將其請求發送到該連線的伺服器，因此會被拒絕並擲回 `IllegalStateException`。
- **用戶端數量：** 作用域決定保留多少個用戶端以及保留多久。
  用戶端不持有必須釋放的資源，因此不再需要的用戶端只需直接丟棄即可。
  請限制隨使用者增長的使用者登錄表大小，例如使用可移除閒置項目的快取。
- **憑證：** 保留的用戶端的生命週期長於為其建置的請求。
  用戶端自訂器可以在建置用戶端時擷取呼叫端是誰（如上面的 `callerCustomizer` 所做），但不能擷取會過期的憑證。
  請在每次呼叫時讀取該呼叫端的目前權杖，如上面的 `accessTokenCustomizer` 所做。
- **已變更的工具：** 當監聽資料流捨棄連線的清單時，該連線的每個用戶端在下次列出工具時都會詢問伺服器。
  工具回呼提供者的 `invalidateCache()` 和 `McpToolsChangedEvent` 僅適用於舊版用戶端，不會捨棄現代連線的清單。
- **應用程式內部工作：** 監聽資料流或清單變更方法之前的列出作業不會呼叫作用域。
  它們使用自己的用戶端，在任何請求之外使用相同的處理站建置，因此在沒有呼叫端時絕不會向作用域索取用戶端。

### 工具清單 {#_tool_listings}

當請求解析其工具時，會列出現代連線的工具，並讀取該清單的所有分頁。
伺服器透過隨清單發送的 `ttlMs` 和 `cacheScope` 決定是否可以保留清單以供後續請求使用：

| 來自伺服器的清單 | `PER_REQUEST` 連線 | `SHARED` 連線 |
| --- | --- | --- |
| `ttlMs` 為 0 | 針對每個請求重新列出。 | 針對每個請求重新列出。 |
| `ttlMs` 大於 0，`cacheScope` 為 `public` | 保留 `ttlMs` 時間並用於所有請求。 | 保留 `ttlMs` 時間並用於所有請求。 |
| `ttlMs` 大於 0，`cacheScope` 為 `private` | 針對每個請求重新列出，因為清單可能因呼叫端而異。 | 由共享用戶端保留 `ttlMs` 時間。 |

帶有 `client-scope=CUSTOM` 的連線行為取決於其用戶端類似的作用域：保留的用戶端（例如為某個使用者保留）會像共享用戶端一樣將 `private` 清單保留 `ttlMs` 時間，而為單個請求建置的用戶端則不保留任何內容。

保留的清單僅能省去 `tools/list` 請求。
工具呼叫一律會透過發出該呼叫的請求所屬的用戶端發送到伺服器。
伺服器工具的變更將在保留清單的 `ttlMs` 時間過後變得可見，或者如果連線監聽其伺服器的變更，則會立即生效，請參閱[變更通知](#_change_notifications)。

::: tip
除非另有設定，否則 Spring AI 現代伺服器會發送為 0 的 `ttlMs` 以及 `private` 的 `cacheScope`，因此預設情況下會針對每個請求列出其工具。
如果伺服器為所有呼叫端提供相同的工具，請在伺服器上同時設定 `spring.ai.mcp.server.modern.list-ttl` 和 `spring.ai.mcp.server.modern.list-cache-scope=PUBLIC`，請參閱[其設定屬性](./mcp-modern-server-boot-starter-docs.md#_configuration_properties)。
:::

::: info
`PER_REQUEST` 連線無法保留 `private` 清單，即使伺服器允許大於 0 的 `ttlMs`。
系統會為此類連線記錄一次 `INFO` 訊息。
如果應用程式在單一身分下呼叫伺服器，請為連線設定 `client-scope=SHARED`。
若要為每個使用者保留清單，請設定 `client-scope=CUSTOM`，請參閱[自訂用戶端作用域](#_custom_client_scope)。
:::

### 變更通知 {#_change_notifications}

現代伺服器會在監聽資料流（用戶端保持開啟的長連線請求）上報告其工具的變更。
設定了 `listen=true` 的連線擁有此類資料流，且一旦伺服器回報其工具發生變更，該連線保留的工具清單將立即被捨棄：

```yaml
spring:
  ai:
    mcp:
      client:
        streamable-http:
          connections:
            tickets:
              url: http://localhost:8080
              protocol: MODERN
              listen: true
```

資料流會在應用程式啟動完成後開啟，無需等待伺服器。
無法連線的伺服器，或不支援監聽資料流的伺服器，不會導致啟動失敗。
結束或無法開啟的資料流會在 1 秒後重新開啟。
若再次失敗，後續的每次重試等待時間都是前一次的兩倍，最多達到 `spring.ai.mcp.client.modern.unreachable-cool-down` 設定的時間。
一旦資料流維持連線達到該時間，重試暫停時間將重新計時。
因此，短暫的中斷會很快恢復，而持續無法連線或不支援監聽資料流的伺服器，被查詢的頻率不會超過其工具清單查詢頻率。
每當資料流建立或已建立的資料流結束時，保留的清單都會被捨棄，因為變更可能未被回報。
無法建立的資料流不會影響保留的清單。
無論是否有資料流，清單的 `ttlMs` 始終是變更未被察覺的最長時間。

未設定 `listen=true` 的連線不會開啟資料流，且在啟動時不會向其伺服器發送任何內容。
監聽僅對保留了工具清單的連線有益：具有 public 清單的連線、具有 `client-scope=SHARED` 的連線，或保留其用戶端的 `CUSTOM` 作用域連線。
該屬性適用於透過屬性設定的現代連線。
為設定該屬性的舊版連線會記錄一則警告，且應用程式以 `NamedModernClientMcpTransport` bean 形式提供的連線不會進行監聽。

應用程式可以使用 `SyncModernMcpChangeListener` bean 自行接收變更通知：

```java
@Bean
SyncModernMcpChangeListener toolChangeLogger() {
    return (connection, event) -> logger.info("The server of {} reported {}", connection.name(), event);
}
```

它也可以自行定義 `SyncModernMcpChangeSubscriber` bean，以選擇具有監聽資料流的連線。

::: warning
監聽資料流屬於應用程式，而不屬於呼叫端。
它是在任何請求之外由其專屬的用戶端開啟，或者在 `client-scope=SHARED` 下由共享用戶端開啟，因此 `transportContextProvider` 和 `McpHttpRequestCustomizer` bean 在其中看不到任何呼叫端。
伺服器必須接受具有應用程式憑證或不帶憑證的資料流。
讀取呼叫端（例如從安全上下文）的用戶端自訂器必須能處理沒有呼叫端的情況。
:::

在 [MCP 用戶端註解](#_mcp_client_annotations) 中描述的 `@McpToolListChanged`、`@McpPromptListChanged` 和 `@McpResourceListChanged` 方法會在現代連線設定了 `listen=true` 時被呼叫。
如果某個方法需要接收提示詞或資源清單的變更通知，該資料流也會同時監聽它們的變更。
指定了未設定 `listen=true` 的現代連線的方法將不會被呼叫，並在啟動時記錄警告。
回傳 `Mono` 的方法也是如此，因為同步用戶端類型僅呼叫同步方法。
非同步用戶端類型則會呼叫反應式方法，請參閱[反應式變更通知](#_reactive_change_notifications)。

```java
@McpToolListChanged(clients = { "billing", "tickets" })
public void toolsChanged(List<McpSchema.Tool> tools) {
    logger.info("The server now has {} tools", tools.size());
}
```

一個方法可以同時為兩種協定的連線服務，且它可以接受任一協定架構類型的清單。
現代伺服器回報的變更不包含清單，因此會先列出工具、提示詞或資源。
它們是針對應用程式列出的，如同為其開啟的監聽資料流一樣：對不同呼叫端有不同回覆的伺服器將在沒有呼叫端的情況下被查詢。
方法的架構類型不接受的工具、提示詞或資源（例如舊版類型不接受沒有名稱的資源）將從清單中排除並記錄。

這些方法會在兩種情況下被呼叫：

- **回報變更：** 伺服器回報其工具、提示詞或資源清單已變更。
- **重新建立資料流：** 資料流曾中斷並重新建立了新的資料流。
  伺服器在此期間的行為未被回報（例如伺服器帶著其他工具重新啟動），因此會使用目前的清單呼叫這些方法。

對於連線的第一個資料流，以及伺服器無法連線期間，這些方法不會被呼叫。
方法會在工具回呼提供者捨棄其保留清單後被呼叫，因此當它向提供者索取新工具時會獲得最新的工具。

::: info
若應用程式定義了 `SyncModernMcpChangeSubscriber` bean，則會針對該訂閱者的連線呼叫這些方法，且訂閱者會決定資料流是否監聽提示詞和資源：請參閱其 `connection(connection, promptsChanged, resourcesChanged)` 建構器方法。
:::

### 工具名稱與篩選 {#_tool_names_and_filtering}

現代連線的工具命名規則為 `<connection>_<tool>`，例如 `tickets` 連線的 `search` 工具為 `tickets_search`。
工具名稱中不允許的字元將被移除，連字符號將變為底線。
長度超過 64 個字元的名稱會保留開頭部分（包含連線名稱），並以衍生自連線名稱和工具名稱的八個字元結尾，以確保兩個長名稱保持相異。
定義 `McpModernToolNamePrefixGenerator` bean 即可自訂工具名稱：

```java
@Bean
McpModernToolNamePrefixGenerator modernToolNames() {
    return McpModernToolNamePrefixGenerator.noPrefix();
}
```

在舊版和現代工具之中，若最終產生了同名的兩個工具，工具解析將會失敗並擲回 `IllegalStateException`。

`McpModernToolFilter` bean 決定公開現代連線的哪些工具。
它會接收該連線（包含其名稱）與工具：

```java
@Bean
McpModernToolFilter modernToolFilter() {
    return (connection, tool) -> !(connection.name().equals("tickets") && tool.name().startsWith("admin_"));
}
```

在[工具篩選](#_tool_filtering)與[工具名稱前綴產生](#mcp-tool-name-prefix-generation)中描述的 `McpToolFilter` 與 `McpToolNamePrefixGenerator` bean 接受舊版協定的類型，不適用於現代連線：

- 定義了 `McpToolFilter` bean 且擁有現代連線的應用程式，必須同時定義 `McpModernToolFilter` bean，否則將無法啟動。
  `McpModernToolFilter.acceptAll()` 會公開所有工具。
- 自訂 `McpToolNamePrefixGenerator` bean 若未搭配 `McpModernToolNamePrefixGenerator` bean，會記錄一則警告，且現代工具將保留其 `<connection>_<tool>` 名稱。

請定義單個 `McpModernToolFilter` bean 和單個 `McpModernToolNamePrefixGenerator` bean。
同類型中若定義了多個 bean，除非其中一個標記為 `@Primary`，否則啟動將會失敗，這樣可以確保篩選器絕不會在不知情的情況下被捨棄。

`ToolContextToMcpMetaConverter` bean 適用於兩種協定。
對於現代工具呼叫，`progressToken` 項目以及索引鍵以 `io.modelcontextprotocol/` 開頭的項目會被排除，因為用戶端會自行設定它們。

### 引導與進度處理常式 {#_elicitation_and_progress_handlers}

在 [MCP 用戶端註解](#_mcp_client_annotations) 中描述的 `@McpElicitation` 和 `@McpProgress` 方法也適用於現代連線。
方法為其 `clients` 屬性所指定的連線提供服務，無論它們使用哪種協定，因此單個方法可以同時回應舊版和現代伺服器：

```java
@McpElicitation(clients = { "billing", "tickets" })
public ElicitResult confirm(ElicitRequest request) {
    boolean confirmed = askUser(request.message());
    return new ElicitResult(confirmed ? Action.ACCEPT : Action.DECLINE, Map.of("confirmed", confirmed));
}

@McpProgress(clients = { "billing", "tickets" })
public void progress(ProgressNotification notification) {
    logger.info("{} of {}: {}", notification.progress(), notification.total(), notification.message());
}
```

處理常式方法可以接受舊版協定的架構類型 (`io.modelcontextprotocol.spec.McpSchema`)（如上所示），也可以接受現代修訂版的架構類型 (`io.modelcontextprotocol.modern.McpSchema`)。
請求或通知會轉換為該方法所接受的類型，且該方法的回答會被轉換回原類型，但有兩個限制：

- 接受舊版類型的方法可以回應現代連線的表單引導 (form elicitation) 請求，但無法回應其 URL 引導請求，因為舊版的 `ElicitUrlRequest` 需要一個現代協定所沒有的 `elicitationId`。
  若要回應現代連線的 URL 請求，請接受現代的 `ElicitUrlRequest` 或現代的 `ElicitRequest`。
- 舊版 `ElicitResult` 的 `_meta` 不會發送給現代伺服器，因為現代伺服器的結果中沒有該項。

一個連線可以擁有一個處理表單請求的 `@McpElicitation` 方法和一個處理 URL 請求的方法，例如一個接受 `ElicitFormRequest` 的方法和一個接受現代 `ElicitUrlRequest` 的方法。
接受一般通用 `ElicitRequest` 的方法代表兩種請求，因此它必須是其指定連線的唯一引導方法。
舊版連線會宣告其方法所接受的請求類型：表單引導，以及當其方法之一僅接受 URL 請求時的 URL 引導。

現代用戶端會宣告它擁有處理常式的引導模式，且僅在擁有進度處理常式時才會向伺服器請求進度。
因此，若連線沒有表單引導處理常式（由 `@McpElicitation` 方法或用戶端自訂器設定），需要表單引導的伺服器工具將被拒絕。

在現代連線上，引導並不是來自伺服器的請求。
伺服器會以其所需的輸入回應工具呼叫，用戶端呼叫處理常式，並使用該答案再次發送工具呼叫。
引導處理常式執行在呼叫工具的執行緒上，而進度處理常式執行在另一個執行緒上。

處理常式方法可以接受它所服務的工具呼叫的 `ToolContext` 作為額外參數。
對於現代連線，處理常式是針對每個工具呼叫設定的，因此該方法知道該請求屬於哪個呼叫，進而知道屬於哪個使用者：

```java
@McpElicitation(clients = "tickets")
public ElicitResult confirm(ElicitFormRequest request, ToolContext toolContext) {
    String user = (String) toolContext.getContext().get("user");
    boolean confirmed = askUser(user, request.message());
    return confirmed ? ElicitResult.accept(Map.of("confirmed", true)) : ElicitResult.decline();
}
```

應用程式隨請求提供工具上下文，例如 `chatClient.prompt(…).toolContext(Map.of("user", userName))`。
這也適用於串流回應，在該情況下處理常式不會執行在請求的執行緒上。
當請求不屬於 Spring AI 發起的工具呼叫時，`ToolContext` 為 `null`：例如舊版連線（其引導請求和進度通知不與工具呼叫繫結），以及應用程式直接使用的現代用戶端。

::: warning
除非 `ToolContextToMcpMetaConverter` bean 另有決定，否則 `ToolContext` 的項目也會發送到伺服器工具呼叫的 `_meta` 中。
如果工具上下文包含伺服器不得查看的資料，請定義 `ToolContextToMcpMetaConverter.noOp()` bean，請參閱[工具上下文至 MCP Meta 轉換器](#_tool_context_to_mcp_meta_converter)。
:::

對於連線的工具呼叫，指定該連線的註解方法優先於由 `McpClientCustomizer<McpClient.SyncBuilder>` bean 設定的處理常式。
在自訂器中為沒有註解方法指定的連線設定 `formElicitation(…)`、`urlElicitation(…)` 或 `progress(…)`。

`SyncModernMcpToolCallCustomizer` bean 使用該呼叫的 `ToolContext` 自訂現代連線的每個工具呼叫。
此類 bean 會在為呼叫設定註解處理常式之後按其順序套用，因此它們可以為單次呼叫取代處理常式，或設定依賴於呼叫的任何其他內容（例如逾時時間）：

```java
@Bean
SyncModernMcpToolCallCustomizer reportTimeout() {
    return (connection, toolSpec, toolContext) -> connection.name().equals("reports")
            ? toolSpec.roundTimeout(Duration.ofMinutes(5)) : toolSpec;
}
```

指定了現代連線但無法為其提供服務的處理常式方法會在啟動時透過警告回報，例如僅接受舊版 `ElicitUrlRequest` 的 `@McpElicitation` 方法，或非同步的處理常式方法。

::: info
`@McpSampling` 和 `@McpLogging` 方法不會針對現代連線呼叫，並會在啟動時為其記錄警告。
現代用戶端既不支援取樣也不支援記錄。
關於 `@McpToolListChanged`、`@McpPromptListChanged` 和 `@McpResourceListChanged` 方法，請參閱[變更通知](#_change_notifications)。
:::

### 非同步用戶端類型 {#_asynchronous_client_type}

使用 `spring.ai.mcp.client.type=ASYNC` 時，現代連線會使用 MCP Java SDK 的非同步用戶端，且 `AsyncMcpToolCallbackProvider` bean 會在舊版用戶端工具旁同時回傳它們的工具。
連線屬性相同：`protocol`、`client-scope`、`listen` 以及全域 `spring.ai.mcp.client.modern` 屬性。

工具仍透過 `ToolCallback` 協定解析並呼叫，該協定會阻塞直到結果出現，請參閱[阻塞呼叫](#_blocking_calls)。

用於自訂連線的 bean 具有非同步對應項：

| 同步類型 | 非同步類型 | 用途 |
| --- | --- | --- |
| `McpClientCustomizer<McpClient.SyncBuilder>` | `McpClientCustomizer<McpClient.AsyncBuilder>` | 自訂每個用戶端。 |
| `SyncModernMcpClientScope` | `AsyncModernMcpClientScope` | 為具有 `client-scope=CUSTOM` 的連線選擇請求的用戶端。 |
| `SyncModernMcpToolCallCustomizer` | `AsyncModernMcpToolCallCustomizer` | 自訂每個工具呼叫。 |
| 用戶端的 `transportContextProvider` | `AsyncModernMcpTransportContextProvider` | 提供請求的呼叫端。 |
| `SyncModernMcpChangeListener` | `AsyncModernMcpChangeListener` | 接收伺服器回報的變更。 |
| `SyncModernMcpChangeSubscriber` | `AsyncModernMcpChangeSubscriber` | 保持監聽資料流開啟。 |

`McpModernToolFilter`、`McpModernToolNamePrefixGenerator` 和 `McpHttpRequestCustomizer` bean 適用於這兩種類型。

#### 身分 {#_identity}

非同步用戶端不持有呼叫端。
它從 Reactor 上下文中讀取每個請求的呼叫端，而解析工具是不帶上下文的阻塞呼叫。
定義 `AsyncModernMcpTransportContextProvider` bean 來提供呼叫端：

```java
@Bean
AsyncModernMcpTransportContextProvider callerProvider() {
    // 在解析工具時，在解析工具的執行緒上呼叫。
    return connection -> McpTransportContext.create(Map.of("user", CurrentUser.name()));
}
```

每次解析連線的工具時都會查詢該 bean，`ChatClient` 針對每個請求執行一次。
它回傳的上下文會隨工具清單一起傳遞，且該請求的工具回呼會保留該上下文，因此稍後或在另一個執行緒上執行的工具仍代表該呼叫端呼叫。
`McpHttpRequestCustomizer` bean 將上下文轉換為 HTTP 標頭，就像它們對同步類型所做的那樣。

該 bean 是呼叫端的唯一來源，因此清單和工具呼叫始終針對同一個呼叫端發出。
若沒有該 bean，或當它回傳 `McpTransportContext.EMPTY` 時，兩者都會在沒有呼叫端的情況下發出。

::: info
聊天呼叫的 Reactor 上下文中的 `McpTransportContext` 不會被使用。
它可能屬於其他人（例如同一個應用程式的 MCP 伺服器正在服務的請求），且絕不能傳播到另一個伺服器。
:::

::: warning
對於回覆不同呼叫端的伺服器，請勿將該 bean 與 `client-scope=SHARED` 結合使用。
共享用戶端會為其所有請求保留一個 `private` 工具清單，無論呼叫端是誰，啟動時會針對此組合記錄一則警告。
請使用 `PER_REQUEST`，或搭配為每個呼叫端保留用戶端的 `AsyncModernMcpClientScope` 使用 `CUSTOM`。
:::

#### 反應式處理常式 {#_reactive_handlers}

`@McpElicitation` 和 `@McpProgress` 方法也為非同步現代連線提供服務，如[引導與進度處理常式](#_elicitation_and_progress_handlers)中所述。
在非同步用戶端類型下，它們是反應式方法：引導方法回傳其結果的 `Mono`，而進度方法回傳 `Mono<Void>`。

```java
@McpElicitation(clients = "tickets")
public Mono<StructuredElicitResult<Confirmation>> confirm(McpSchema.ElicitRequest request, ToolContext toolContext) {
    return askTheUser(toolContext, request.message())
        .map(confirmed -> new StructuredElicitResult<>(ElicitResult.Action.ACCEPT, new Confirmation(confirmed), null));
}

@McpProgress(clients = "tickets")
public Mono<Void> progress(ProgressParams progress) {
    return Mono.fromRunnable(() -> logger.info("{} {}", progress.progress(), progress.message()));
}
```

此範例接受 `StructuredElicitResult` 所使用的舊版架構類型 (`io.modelcontextprotocol.spec.McpSchema`)，因此它僅回應表單請求。
方法可以接受任一協定的架構類型，並可選擇接受它所服務的工具呼叫的 `ToolContext`，如同同步方法一樣。
連線在非同步類型下擁有一個引導方法；接受現代 `ElicitRequest` 的方法可以回應表單和 URL 請求。
指定了非同步現代連線但無法為其提供服務的方法（例如同步方法）會在啟動時透過警告回報。

#### 反應式變更通知 {#_reactive_change_notifications}

設定了 `listen=true` 的連線在非同步類型下也會保持開啟監聽資料流，如[變更通知](#_change_notifications)中所述。
當伺服器回報變更時，工具回呼提供者會捨棄保留的工具清單，並使用伺服器的項目呼叫反應式 `@McpToolListChanged`、`@McpPromptListChanged` 和 `@McpResourceListChanged` 方法：

```java
@McpToolListChanged(clients = "tickets")
public Mono<Void> toolsChanged(List<McpSchema.Tool> tools) {
    return Mono.fromRunnable(() -> logger.info("The tickets server now has {} tools", tools.size()));
}
```

清單變更方法回傳 `Mono<Void>`，且可以接受任一協定架構類型的清單。

應用程式可以使用 `AsyncModernMcpChangeListener` bean 自行接收變更通知，其方法回傳一個在監聽器完成時結束的 `Mono`：

```java
@Bean
AsyncModernMcpChangeListener toolChangeLogger() {
    return (connection, event) -> Mono.fromRunnable(() -> logger.info("{} reported {}", connection.name(), event));
}
```

監聽器和方法會依序被告知，且連線的回報會按照抵達的順序告知：當所有監聽器完成前一個回報時，才會告知下一個回報。
監聽器絕不能阻塞。
永遠不完成的 `Mono` 會阻礙其連線的後續回報（包含捨棄其保留的工具清單），因此請為可能掛起的呼叫設定逾時時間。

此處的監聽資料流也屬於應用程式：不會為其查詢 `AsyncModernMcpTransportContextProvider` bean，且清單變更方法的項目是在沒有呼叫端的情況下被列出的。
指定了非同步現代連線的同步清單變更方法將不會被呼叫，並在啟動時記錄警告。

### 阻塞呼叫 {#_blocking_calls}

解析現代連線的工具會從伺服器列出它們，且在兩種類型的用戶端下，`ToolCallbackProvider` 協定都使其成為阻塞呼叫。
因此它必須發生在允許阻塞的執行緒上。
在非阻塞執行緒上（例如 WebFlux 應用程式的事件迴圈），它會失敗並擲回指出連線和執行緒名稱的 `IllegalStateException`。

`ChatClient` 在呼叫開始時解析工具，因此請在允許阻塞的執行緒上啟動它：

```java
Flux<String> answer = Flux.defer(() -> chatClient.prompt(question).stream().content())
    .subscribeOn(Schedulers.boundedElastic());
```

提供者針對 `ttlMs`（配合 `cacheScope=PUBLIC`）保留的清單不需要發出請求，也不需要阻塞呼叫。
在同步用戶端類型下，具有 `client-scope=SHARED` 或保留其用戶端的 `CUSTOM` 作用域（用戶端生命週期長於請求）所保留的清單也是如此。
工具呼叫本身執行在 Spring AI 執行工具的執行緒上，該執行緒允許阻塞。

自行執行工具的應用程式也必須在允許阻塞的執行緒上執行。
在非同步用戶端類型下，非阻塞執行緒上的工具呼叫在向伺服器發送任何內容之前就會失敗並擲回 `IllegalStateException`。
此失敗不是工具錯誤，因此不會要求模型重試。

### 連線逾時 {#_connect_timeout}

建立連線的時間受限於傳輸的連線逾時，而非受限於 `spring.ai.mcp.client.request-timeout`。
在 MCP Java SDK 中預設為 10 秒。
沒有針對它的設定屬性。
請使用 `McpClientCustomizer<HttpClientMcpTransport.Builder>` bean 進行設定，該 bean 會接收連線的名稱：

```java
@Bean
McpClientCustomizer<HttpClientMcpTransport.Builder> connectTimeoutCustomizer() {
    return (name, builder) -> builder.connectTimeout(Duration.ofSeconds(2));
}
```

連線逾時決定了請求等待主機無回應的伺服器的時間。
解析工具的第一個請求會等待連線逾時，然後伺服器將在 `unreachable-cool-down` 時間內被擱置。
較短的連線逾時可以縮短該次首次等待時間。

::: info
請在傳輸建構器上設定連線逾時。
透過 `customizeClient(…)` 或 `clientBuilder(…)` 在 JDK `HttpClient` 建構器上設定的連線逾時會被傳輸的值覆蓋。
:::

### STDIO 與其他傳輸 {#_stdio_and_other_transports}

`spring.ai.mcp.client.stdio` 屬性僅建立舊版用戶端。
若要透過其他傳輸連線至現代伺服器，請定義 `List<NamedModernClientMcpTransport>` bean。
清單中的每個傳輸都會成為現代連線，且同一個 `SyncMcpToolCallbackProvider` bean（在 `type=ASYNC` 時為 `AsyncMcpToolCallbackProvider`）會回傳其工具。
該連線針對每個請求都有一個用戶端，除非透過屬性設定的連線具有相同的名稱：此時傳輸會採用該連線的 `client-scope`。

以下範例使用 MCP Java SDK 的 `StdioMcpClientTransport` 將現代伺服器作為處理程序執行：

```java
@Bean
StdioMcpClientTransport filesTransport() {
    ServerParameters parameters = ServerParameters.builder("java")
        .args("-jar", "files-mcp-server.jar")
        .build();
    return StdioMcpClientTransport.builder(parameters).start();
}

@Bean
List<NamedModernClientMcpTransport> modernStdioTransports(StdioMcpClientTransport filesTransport) {
    return List.of(new NamedModernClientMcpTransport("files", filesTransport));
}
```

建立 bean 時，`start()` 會產生伺服器處理程序。
用戶端不擁有其傳輸，因此該傳輸本身是一個獨立的 bean。
Spring 會在應用程式上下文關閉時關閉它，進而結束伺服器處理程序。

## MCP 用戶端註解 {#_mcp_client_annotations}

MCP Client Boot Starter 會自動偵測並註冊用於處理各種 MCP 用戶端操作的註解方法：

- **@McpLogging** - 處理來自 MCP 伺服器的記錄訊息通知
- **@McpSampling** - 處理來自 MCP 伺服器針對 LLM 生成內容的取樣請求
- **@McpElicitation** - 處理引導請求以向使用者收集額外資訊
- **@McpProgress** - 處理長時間執行操作的進度通知
- **@McpToolListChanged** - 處理伺服器工具清單變更時的通知
- **@McpResourceListChanged** - 處理伺服器資源清單變更時的通知
- **@McpPromptListChanged** - 處理伺服器提示詞清單變更時的通知

使用範例：

```java
@Component
public class McpClientHandlers {

    @McpLogging(clients = "server1")
    public void handleLoggingMessage(LoggingMessageNotification notification) {
        System.out.println("Received log: " + notification.level() +
                          " - " + notification.data());
    }

    @McpSampling(clients = "server1")
    public CreateMessageResult handleSamplingRequest(CreateMessageRequest request) {
        // 處理請求並產生回應
        String response = generateLLMResponse(request);

        return CreateMessageResult.builder(Role.ASSISTANT, response, "gpt-4")
            .build();
    }

    @McpProgress(clients = "server1")
    public void handleProgressNotification(ProgressNotification notification) {
        double percentage = notification.progress() * 100;
        System.out.println(String.format("Progress: %.2f%% - %s",
            percentage, notification.message()));
    }

    @McpToolListChanged(clients = "server1")
    public void handleToolListChanged(List<McpSchema.Tool> updatedTools) {
        System.out.println("Tool list updated: " + updatedTools.size() + " tools available");
        // 更新本地工具登錄表
        toolRegistry.updateTools(updatedTools);
    }
}
```

這些註解支援同步和非同步實作，並且可以使用 `clients` 參數針對特定用戶端進行設定：

```java
@McpLogging(clients = "server1")
public void handleServer1Logs(LoggingMessageNotification notification) {
    // 處理來自特定伺服器的記錄
    logToFile("server1.log", notification);
}

@McpSampling(clients = "server1")
public Mono<CreateMessageResult> handleAsyncSampling(CreateMessageRequest request) {
    return Mono.fromCallable(() -> {
        String response = generateLLMResponse(request);
        return CreateMessageResult.builder(Role.ASSISTANT, response, "gpt-4")
            .build();
    }).subscribeOn(Schedulers.boundedElastic());
}
```

有關所有可用註解及其使用模式的詳細資訊，請參閱 [MCP Client Annotations](./mcp-annotations-client.md) 文件。

## 使用範例 {#_usage_example}

將相應的 starter 相依性新增至您的專案中，並在 `application.properties` 或 `application.yml` 中設定用戶端：

```yaml
spring:
  ai:
    mcp:
      client:
        enabled: true
        name: my-mcp-client
        version: 1.0.0
        request-timeout: 30s
        type: SYNC  # 或針對反應式應用程式設為 ASYNC
        sse:
          connections:
            server1:
              url: http://localhost:8080
            server2:
              url: http://otherserver:8081
        streamable-http:
          connections:
            server3:
              url: http://localhost:8083
              endpoint: /mcp
        stdio:
          root-change-notification: false
          connections:
            server1:
              command: /path/to/server
              args:
                - --port=8080
                - --mode=production
              env:
                API_KEY: your-api-key
                DEBUG: "true"
```

MCP 用戶端 bean 將被自動設定並可用於插入：

```java
@Autowired
private List<McpSyncClient> mcpSyncClients;  // 適用於同步用戶端

// 或

@Autowired
private List<McpAsyncClient> mcpAsyncClients;  // 適用於非同步用戶端
```

當工具回呼已啟用時（預設行為），向所有 MCP 用戶端註冊的 MCP 工具將作為 `ToolCallbackProvider` 執行個體提供：

```java
@Autowired
private SyncMcpToolCallbackProvider toolCallbackProvider;
ToolCallback[] toolCallbacks = toolCallbackProvider.getToolCallbacks();
```

## 範例應用程式 {#_example_applications}

- [Brave Web Search Chatbot](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/web-search/brave-chatbot) - 使用 Model Context Protocol 與網路搜尋伺服器進行互動的聊天機器人。
- [Default MCP Client Starter](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/client-starter/starter-default-client) - 使用預設 `spring-ai-starter-mcp-client` MCP Client Boot Starter 的簡易範例。
- [WebFlux MCP Client Starter](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/client-starter/starter-webflux-client) - 使用 `spring-ai-starter-mcp-client-webflux` MCP Client Boot Starter 的簡易範例。
- [Modern MCP Client](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/modern-migration/modern-client-from-legacy) - 具有現代連線的同步用戶端：包含用戶端作用域、接受 `ToolContext` 的註解引導與進度處理常式、清單變更處理常式，以及與現代連線並存的舊版連線。
- [Asynchronous Modern MCP Client](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/modern-migration/modern-client-async) - 帶有 `spring.ai.mcp.client.type=ASYNC` 的同款用戶端：包含反應式處理常式、呼叫端身分與反應式變更通知。
- [Migrating to the Modern Protocol](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/modern-migration) - 同樣的票券應用程式在舊版與現代協定上作為伺服器和用戶端的實作，介紹每次遷移中的變更內容。

## 其他資源 {#_additional_resources}

- [Spring AI 文件](https://docs.spring.io/spring-ai/reference/)
- [Model Context Protocol 規格](https://modelcontextprotocol.github.io/specification/)
- [Spring Boot 自動設定](https://docs.spring.io/spring-boot/docs/current/reference/html/features.html#features.developing-auto-configuration)