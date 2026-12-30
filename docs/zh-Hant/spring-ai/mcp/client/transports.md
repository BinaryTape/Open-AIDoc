# MCP 用戶端傳輸

## 傳輸支援 {#_transport_support}

自動配置支援多種傳輸類型：

- 標準 I/O (Stdio)（由 `spring-ai-starter-mcp-client` 與 `spring-ai-starter-mcp-client-webflux` 啟用）
- (HttpClient) Streamable-HTTP 與 SSE（由 `spring-ai-starter-mcp-client` 啟用）
- (WebFlux) Streamable-HTTP 與 SSE（由 `spring-ai-starter-mcp-client-webflux` 啟用）

使用 STDIO 時，用戶端會將伺服器作為子處理程序啟動，並透過標準輸入與輸出與其交換訊息。
SSE 傳輸已棄用，請參閱 [SSE 傳輸屬性](#_sse_transport_properties)。

## Stdio 傳輸屬性 {#_stdio_transport_properties}

標準 I/O 傳輸的屬性以前綴 `spring.ai.mcp.client.stdio` 開頭：

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `servers-configuration` | 包含 JSON 格式之 MCP 伺服器配置的資源 | - |
| `connections` | 具名 stdio 連線配置的 Map | - |
| `connections.[name].command` | 用於執行 MCP 伺服器的指令 | - |
| `connections.[name].args` | 指令引數清單 | - |
| `connections.[name].env` | 伺服器處理程序之環境變數的 Map | - |
| `connections.[name].protocol` | 連線所使用的通訊協定：`LEGACY` 或 `MODERN`。如需新式通訊協定以及新式連線的 `client-scope` 和 `listen` 屬性，請參閱 [STDIO 連線](./modern.md#mcp-modern-stdio-connections)。 | `LEGACY` |

配置範例：

```yaml
spring:
  ai:
    mcp:
      client:
        stdio:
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

或者，你也可以使用 [Claude Desktop 格式](https://modelcontextprotocol.io/quickstart/user)，透過外部 JSON 檔案配置 stdio 連線：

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

## Windows STDIO 配置 {#_windows_stdio_configuration}

::: warning
在 Windows 上，像 `npx`、`npm` 和 `node` 這類的指令是實作為***批次檔*** (`.cmd`)，而非原生可執行檔。
Java 的 `ProcessBuilder` 無法直接執行批次檔，需要 `cmd.exe /c` 包裝函式。
:::

### 為什麼 Windows 需要特殊處理 {#_why_windows_needs_special_handling}

當 Java 的 `ProcessBuilder`（由 `StdioClientTransport` 內部使用）嘗試在 Windows 上產生處理程序時，它只能執行：

- 原生可執行檔 (`.exe` 檔案)
- `cmd.exe` 可用的系統指令

Windows 批次檔（如 `npx.cmd`、`npm.cmd`，甚至是來自 Microsoft Store 的 `python.cmd`）都需要 `cmd.exe` shell 來執行它們。

### 解決方案：cmd.exe 包裝函式 {#_solution_cmd_exe_wrapper}

使用 `cmd.exe /c` 包裝批次檔指令：

***Windows 配置：***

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

***Linux/macOS 配置：***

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

### 跨平台程式化配置 {#_cross_platform_programmatic_configuration}

對於需要跨平台運作且不希望使用個別獨立配置檔案的應用程式，可以在 Spring Boot 應用程式中使用作業系統偵測：

```java
@Bean(destroyMethod = "close")
@ConditionalOnMissingBean(McpSyncClient.class)
public McpSyncClient mcpClient() {
    ServerParameters stdioParams;

    if (isWindows()) {
        // Windows: 使用 cmd.exe /c npx 方式
        var winArgs = new ArrayList<>(Arrays.asList(
            "/c", "npx", "-y", "@modelcontextprotocol/server-filesystem", "target"));
        stdioParams = ServerParameters.builder("cmd.exe")
                .args(winArgs)
                .build();
    } else {
        // Linux/Mac: 直接使用 npx 方式
        stdioParams = ServerParameters.builder("npx")
                .args("-y", "@modelcontextprotocol/server-filesystem", "target")
                .build();
    }

    McpSyncClient client = McpClient.sync(new StdioClientTransport(stdioParams, McpJsonDefaults.getMapper()))
            .requestTimeout(Duration.ofSeconds(10))
            .build();
    client.initialize();
    return client;
}

private static boolean isWindows() {
    return System.getProperty("os.name").toLowerCase().contains("win");
}
```

::: info
當使用 `@Bean` 進行程式化配置時，請加上 `@ConditionalOnMissingBean(McpSyncClient.class)` 以避免與來自 JSON 檔案的自動配置發生衝突。
:::

### 路徑注意事項 {#_path_considerations}

***相對路徑***（建議使用以維持可移植性）：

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

### 需要 cmd.exe 的常見 Windows 批次檔 {#_common_windows_batch_files_requiring_cmd_exe}

- `npx.cmd`, `npm.cmd` - Node 封裝管理員
- `python.cmd` - Python（Microsoft Store 安裝版本）
- `pip.cmd` - Python 封裝管理員
- `mvn.cmd` - Maven 包裝函式
- `gradle.cmd` - Gradle 包裝函式
- 自訂 `.cmd` 或 `.bat` 指令碼

### 參考實作 {#_reference_implementation}

請參閱 [Spring AI Examples - Filesystem](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/filesystem)，以取得自動偵測作業系統並妥善配置用戶端的完整跨平台 MCP 用戶端實作。

## Streamable-HTTP 傳輸屬性 {#_streamable_http_transport_properties}

用於連線至 Streamable-HTTP 與 Stateless Streamable-HTTP MCP 伺服器。
連線也可以採用 2026-07-28 通訊協定修訂版本，請參閱 [MCP 2026-07-28 ("Modern") 連線](./modern.md)。

Streamable-HTTP 傳輸的屬性以前綴 `spring.ai.mcp.client.streamable-http` 開頭：

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `connections` | 具名 Streamable-HTTP 連線配置的 Map | - |
| `connections.[name].url` | 與 MCP 伺服器進行 Streamable-HTTP 通訊的基礎 URL 端點 | - |
| `connections.[name].endpoint` | 用於連線的 streamable-http 端點（作為 URL 後綴） | `/mcp` |

配置範例：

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

## SSE 傳輸屬性 {#_sse_transport_properties}

::: warning
用戶端 SSE 傳輸及其 `spring.ai.mcp.client.sse` 屬性自 Spring AI 2.0.0 起已棄用，並將被移除。
請改用 [Streamable-HTTP](#_streamable_http_transport_properties) 連線。
:::

伺服器傳送事件 (Server-Sent Events, SSE) 傳輸的屬性以前綴 `spring.ai.mcp.client.sse` 開頭：

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `connections` | 具名 SSE 連線配置的 Map | - |
| `connections.[name].url` | 與 MCP 伺服器進行 SSE 通訊的基礎 URL 端點 | - |
| `connections.[name].sse-endpoint` | 用於連線的 sse 端點（作為 URL 後綴） | `/sse` |

配置範例：

```yaml
spring:
  ai:
    mcp:
      client:
        sse:
          connections:
            # 使用預設 /sse 端點的簡易配置
            server1:
              url: http://localhost:8080
            # 自訂 SSE 端點
            server2:
              url: http://otherserver:8081
              sse-endpoint: /custom-sse
            # 包含路徑與權杖的複雜 URL（例如 MCP Hub）
            mcp-hub:
              url: http://localhost:3000
              sse-endpoint: /mcp-hub/sse/cf9ec4527e3c4a2cbb149a85ea45ab01
            # 帶有查詢參數的 SSE 端點
            api-server:
              url: https://api.example.com
              sse-endpoint: /v1/mcp/events?token=abc123&format=json
```

### URL 拆分指引 {#_url_splitting_guidelines}

當你有完整的 SSE URL 時，請將其拆分為基礎 URL 與端點路徑：

| 完整 URL | 配置 |
| --- | --- |
| `\http://localhost:3000/mcp-hub/sse/token123` | `url: [localhost:3000`](http://localhost:3000`)<br> `sse-endpoint: /mcp-hub/sse/token123` |
| `\https://api.service.com/v2/events?key=secret` | `url: [api.service.com`](https://api.service.com`)<br> `sse-endpoint: /v2/events?key=secret` |
| `\http://localhost:8080/sse` | `url: [localhost:8080`](http://localhost:8080`)<br> `sse-endpoint: /sse`（或省略以使用預設值） |

### SSE 連線疑難排解 {#_troubleshooting_sse_connections}

**404 Not Found 錯誤：**

- 驗證 URL 拆分：確保基礎 `url` 僅包含配置配置（scheme）、主機與連接埠
- 檢查 `sse-endpoint` 是否以 `/` 開頭，並包含完整路徑及查詢參數
- 直接在瀏覽器或使用 curl 測試完整的 URL，確認其是否可存取