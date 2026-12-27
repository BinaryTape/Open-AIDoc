# MCP Client Boot Starter

Spring AI MCP（模型上下文協定，Model Context Protocol）Client Boot Starter 為 Spring Boot 應用程式中的 MCP 用戶端功能提供自動配置。
它支援同步與非同步的用戶端實作，並具備多種傳輸選項。

MCP Client Boot Starter 提供：

- 多個用戶端執行個體管理
- 自動用戶端初始化（若已啟用）
- 支援多個具名傳輸（STDIO、Streamable HTTP 以及已棄用的 SSE）
- 與 Spring AI 的工具執行架構整合
- 用於選擇性包含／排除工具的工具篩選功能
- 可自訂的工具名稱前綴產生，以避免命名衝突
- 完善的生命週期管理，在應用程式上下文關閉時自動清理資源
- 透過自訂器（customizers）自訂用戶端建立程序

## Starter {#_starters}

### 標準 MCP 用戶端 {#_standard_mcp_client}

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-client</artifactId>
</dependency>
```

標準 Starter 可透過 `STDIO`、`Streamable-HTTP` 和 `SSE`（已棄用）傳輸機制同時連線至一或多個 MCP 伺服器。
使用 `STDIO` 時，用戶端會將伺服器作為子行程啟動，並透過標準輸入和輸出與其交換訊息。
`Streamable-HTTP` 連線可連至 Streamable-HTTP 和無狀態的 Streamable-HTTP 伺服器。
Streamable-HTTP 和 SSE 傳輸使用基於 JDK `HttpClient` 的傳輸實作。
每次連線至 MCP 伺服器都會建立一個新的 MCP 用戶端執行個體。
您可以選擇 `SYNC` 或 `ASYNC` MCP 用戶端（注意：無法混合使用同步與非同步用戶端）。
針對正式環境部署，我們建議使用 `spring-ai-starter-mcp-client-webflux` Starter 中基於 WebFlux 的 Streamable-HTTP 傳輸。

::: info
用戶端 SSE 傳輸及其 `spring.ai.mcp.client.sse` 屬性自 Spring AI 2.0.0 起已棄用並將在未來移除。
請改為連線至 Streamable-HTTP 伺服器，請參閱 [Streamable-HTTP 傳輸屬性](./transports.md#_streamable_http_transport_properties)。
:::

### WebFlux 用戶端 {#_webflux_client}

WebFlux Starter 提供與標準 Starter 類似的功能，但使用基於 WebFlux 的 Streamable-HTTP 和 SSE（已棄用）傳輸實作。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-client-webflux</artifactId>
</dependency>
```

## 配置屬性 {#_configuration_properties}

### 通用屬性 {#_common_properties}

通用屬性以前綴 `spring.ai.mcp.client` 開頭：

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `enabled` | 啟用／停用 MCP 用戶端 | `true` |
| `name` | MCP 用戶端執行個體名稱 | `spring-ai-mcp-client` |
| `version` | MCP 用戶端執行個體版本 | `1.0.0` |
| `initialized` | 是否在建立時初始化用戶端 | `true` |
| `request-timeout` | MCP 用戶端請求的逾時持續時間 | `20s` |
| `type` | 用戶端類型（SYNC 或 ASYNC）。所有用戶端必須全為同步或全為非同步；不支援混合使用 | `SYNC` |
| `root-change-notification` | 為所有用戶端啟用／停用根目錄變更通知 | `true` |
| `toolcallback.enabled` | 啟用／停用 MCP 工具回呼與 Spring AI 工具執行架構的整合 | `true` |

### MCP 註解屬性 {#_mcp_annotations_properties}

MCP 用戶端註解提供宣告式的方式，使用 Java 註解來實作 MCP 用戶端處理常式。
用戶端 mcp-annotations 屬性以前綴 `spring.ai.mcp.client.annotation-scanner` 開頭：

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `enabled` | 啟用／停用 MCP 用戶端註解自動掃描 | `true` |

## 功能特性 {#_features}

### 同步／非同步用戶端類型 {#_syncasync_client_types}

此 Starter 支援兩種類型的用戶端：

- 同步（Synchronous）- 預設用戶端類型（`spring.ai.mcp.client.type=SYNC`），適用於具有阻塞操作的傳統請求-回應模式

***注意：*** SYNC 用戶端僅會註冊同步的 MCP 註解方法。非同步方法將會被忽略。

- 非同步（Asynchronous）- 適用於具有非阻塞操作的反應式應用程式，使用 `spring.ai.mcp.client.type=ASYNC` 進行配置

***注意：*** ASYNC 用戶端僅會註冊非同步的 MCP 註解方法。同步方法將會被忽略。

這兩種類型的工具皆透過阻塞式 `ToolCallback` 契約進行解析與呼叫；針對現代連線，請參閱[阻塞呼叫](./modern.md#_blocking_calls)。

### 用戶端作用域與工作階段邊界 {#client-scope-and-session-boundaries}

本節適用於傳統連線。現代連線沒有工作階段，其 `client-scope` 屬性決定有多少用戶端為其提供服務，請參閱[用戶端作用域與身分識別](./modern.md#_client_scope_and_identity)。

自動配置的 `McpSyncClient` 和 `McpAsyncClient` Bean 是應用程式作用域的單例（singleton）。每個配置的 MCP 伺服器連線都會建立一個用戶端 Bean，且該 Bean 會被應用程式處理的每個請求共享。

每個用戶端代表單一 MCP 協定工作階段。該工作階段在其整個生命週期中一直與該用戶端 Bean 保持關聯，只有在伺服器終止它（HTTP 404）或用戶端關閉時才會被替換。

::: warning
**MCP 工作階段並非依使用者劃分的邊界。**

透過 `transportContextProvider(…)`、`McpSyncHttpClientRequestCustomizer` 或 `WebClient` 的 `ExchangeFilterFunction` 傳遞的每個請求憑證都是依請求套用的，並且確實會以呼叫使用者的身分抵達伺服器。但底層的 MCP 協定工作階段仍然由該用戶端 Bean 的所有呼叫者共享。多使用者應用程式應考量以下幾點：

- `initialize` 與 `tools/list` 交換只會發生一次，其身分取決於用戶端連線時可用的身分，而不是稍後叫用工具的使用者身分。
- 僅以 MCP 工作階段為鍵值的任何伺服器端狀態，都會被該用戶端 Bean 的所有使用者共享。
- 伺服器發起的互動（例如取樣和引導）會到達共享串流，且不帶有特定使用者的歸屬資訊。

請勿在連線的任一方將 MCP 工作階段視為使用者或租戶邊界。
:::

這是否有影響取決於您連線的 MCP 伺服器。面對無狀態伺服器，或是會根據提供的權杖授權每個請求且不在工作階段上保留任何使用者意義狀態的有狀態伺服器時，使用共享用戶端是沒問題的。但在以下情況下，請考慮為每個使用者或每個租戶建立獨立的工作階段：

- 伺服器會依身分篩選 `tools/list`、資源或提示詞，因為探索流程僅執行一次，隨後所有使用者都會看到第一個呼叫者的檢視畫面。
- 伺服器在工作階段上保留了具備使用者意義的狀態，例如工作目錄、訂閱、分頁游標或快取的上下文。
- 您使用了取樣（sampling）或引導（elicitation），且需要將這些伺服器發起的請求歸屬至特定使用者。
- 伺服器依工作階段進行稽核或速率限制，或者您的部署環境要求租戶不得共享協定工作階段。
- 您無法驗證第三方伺服器如何處理其工作階段。

需要為每個使用者或每個租戶提供獨立 MCP 協定工作階段的應用程式，必須自行管理該生命週期：為每個主體（principal）建立一個傳輸與用戶端，並在該主體的工作完成時予以關閉。自動配置的 Bean 不適用於此場景，且 Spring AI 不提供依使用者劃分的用戶端連線池。有關以程式化方式建構用戶端的資訊，請參閱[繞過 Spring AI 自動配置](../security.md#_working_around_spring_ai_autoconfiguration)。這適用於傳統協定：現代連線沒有工作階段，可透過 `client-scope=CUSTOM` 為每個使用者保留一個用戶端，請參閱[用戶端作用域與身分識別](./modern.md#_client_scope_and_identity)。

### 用戶端自訂 {#_client_customization}

自動配置透過回呼介面提供了廣泛的用戶端規格自訂功能。這些自訂器允許您配置 MCP 用戶端行為的各個層面，從請求逾時到事件處理和訊息處理。

#### 自訂類型 {#_customization_types}

提供以下自訂選項：

- **請求配置** - 設定自訂請求逾時
- [**自訂取樣處理常式**](https://modelcontextprotocol.io/specification/2025-06-18/client/sampling) - 伺服器透過用戶端向 LLM 請求 LLM 取樣（`completions` 或 `generations`）的標準化方式。此流程允許用戶端保持對模型存取、選擇和權限的控制，同時使伺服器能夠利用 AI 功能——無需伺服器 API 金鑰。
- [**檔案系統（Roots）存取**](https://modelcontextprotocol.io/specification/2025-06-18/client/roots) - 用戶端向伺服器公開檔案系統根目錄（`roots`）的標準化方式。根目錄定義了伺服器在檔案系統內可操作的範圍邊界，讓伺服器了解其有權存取哪些目錄與檔案。伺服器可以向支援此功能的用戶端請求根目錄清單，並在該清單變更時接收通知。
- [**引導處理常式**](https://modelcontextprotocol.io/specification/2025-06-18/client/elicitation) - 伺服器在互動過程中透過用戶端向使用者請求額外資訊的標準化方式。
- **事件處理常式** - 用戶端在特定伺服器事件發生時接收通知的處理常式：

  - 工具變更通知 - 當可用伺服器工具清單變更時
  - 資源變更通知 - 當可用伺服器資源清單變更時
  - 提示詞變更通知 - 當可用伺服器提示詞清單變更時
  - [**記錄處理常式**](https://modelcontextprotocol.io/specification/2025-06-18/server/utilities/logging) - 伺服器向用戶端傳送結構化記錄訊息的標準化方式。
  - [**進度處理常式**](https://modelcontextprotocol.io/specification/2025-06-18/basic/utilities/progress) - 伺服器向用戶端傳送結構化進度訊息的標準化方式。

用戶端可以透過設定最低記錄層級來控制記錄詳細程度。

#### 用戶端自訂範例 {#_client_customization_example}

您可以根據應用程式需求，針對同步用戶端實作 `McpClientCustomizer<McpClient.SyncSpec>`，或針對非同步用戶端實作 `McpClientCustomizer<McpClient.AsyncSpec>`。

::: code-group

```java [Sync]
@Component
public class CustomMcpSyncClientCustomizer implements McpClientCustomizer<McpClient.SyncSpec> {
    @Override
    public void customize(String serverConfigurationName, McpClient.SyncSpec spec) {

        // 自訂請求逾時配置
        spec.requestTimeout(Duration.ofSeconds(30));

        // 設定此用戶端可存取的根目錄 URI。
        spec.roots(roots);

        // 設定自訂取樣處理常式以處理訊息建立請求。
        spec.sampling((CreateMessageRequest messageRequest) -> {
            // 處理取樣
            CreateMessageResult result = ...
            return result;
        });

        // 設定自訂引導處理常式以處理引導請求。
        spec.elicitation((ElicitFormRequest request) -> {
          // 處理引導
          return new ElicitResult(ElicitResult.Action.ACCEPT, Map.of("message", request.message()));
        });

        // 新增在收到進度通知時獲得通知的取用者。
        spec.progressConsumer((ProgressNotification progress) -> {
         // 處理進度通知
        });

        // 新增在可用工具變更（例如新增或移除工具）時獲得通知的取用者。
        spec.toolsChangeConsumer((List<McpSchema.Tool> tools) -> {
            // 處理工具變更
        });

        // 新增在可用資源變更（例如新增或移除資源）時獲得通知的取用者。
        spec.resourcesChangeConsumer((List<McpSchema.Resource> resources) -> {
            // 處理資源變更
        });

        // 新增在可用提示詞變更（例如新增或移除提示詞）時獲得通知的取用者。
        spec.promptsChangeConsumer((List<McpSchema.Prompt> prompts) -> {
            // 處理提示詞變更
        });

        // 新增在從伺服器收到記錄訊息時獲得通知的取用者。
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
        // 自訂非同步用戶端配置
        spec.requestTimeout(Duration.ofSeconds(30));
    }
}
```

:::

`serverConfigurationName` 參數是目前正在套用自訂器且為其建立 MCP 用戶端的伺服器配置名稱。

MCP 用戶端自動配置會自動偵測並套用在應用程式上下文中找到的任何自訂器。

## MCP 用戶端註解 {#_mcp_client_annotations}

MCP Client Boot Starter 會自動偵測並註冊用於處理各種 MCP 用戶端操作的已加註解方法：

- **@McpLogging** - 處理來自 MCP 伺服器的記錄訊息通知
- **@McpSampling** - 處理來自 MCP 伺服器的 LLM 補全取樣請求
- **@McpElicitation** - 處理從使用者收集額外資訊的引導請求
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

        return CreateMessageResult.builder(Role.ASSISTANT, response, "gpt-5.4-mini")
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
        // 更新本機工具登錄表
        toolRegistry.updateTools(updatedTools);
    }
}
```

這些註解同時支援同步與非同步實作，且可以使用 `clients` 參數針對特定用戶端進行配置：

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
        return CreateMessageResult.builder(Role.ASSISTANT, response, "gpt-5.4-mini")
            .build();
    }).subscribeOn(Schedulers.boundedElastic());
}
```

如需所有可用註解及其使用模式的詳細資訊，請參閱 [MCP 用戶端註解](../annotations/client.md)文件。

## 使用範例 {#_usage_example}

將適當的 Starter 相依性新增至您的專案中，並在 `application.properties` 或 `application.yml` 中配置用戶端：

```yaml
spring:
  ai:
    mcp:
      client:
        enabled: true
        name: my-mcp-client
        version: 1.0.0
        request-timeout: 30s
        type: SYNC  # 若為反應式應用程式則設為 ASYNC
        root-change-notification: false
        streamable-http:
          connections:
            server1:
              url: http://localhost:8080
            server2:
              url: http://otherserver:8081
              endpoint: /mcp
        stdio:
          connections:
            server3:
              command: /path/to/server
              args:
                - --port=8080
                - --mode=production
              env:
                API_KEY: your-api-key
                DEBUG: "true"
```

MCP 用戶端 Bean 將會自動配置並可供插入（injection）：

```java
@Autowired
private List<McpSyncClient> mcpSyncClients;  // 適用於同步用戶端

// 或

@Autowired
private List<McpAsyncClient> mcpAsyncClients;  // 適用於非同步用戶端
```

當工具回呼啟用時（預設行為），向所有 MCP 用戶端註冊的 MCP 工具將作為 `ToolCallbackProvider` 執行個體提供：

```java
@Autowired
private SyncMcpToolCallbackProvider toolCallbackProvider;
ToolCallback[] toolCallbacks = toolCallbackProvider.getToolCallbacks();
```

## 範例應用程式 {#_example_applications}

- [Brave Web Search 聊天機器人](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/web-search/brave-chatbot) - 使用模型上下文協定與網路搜尋伺服器互動的聊天機器人。
- [預設 MCP 用戶端 Starter](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/client-starter/starter-default-client) - 使用預設 `spring-ai-starter-mcp-client` MCP Client Boot Starter 的簡易範例。
- [WebFlux MCP 用戶端 Starter](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/client-starter/starter-webflux-client) - 使用 `spring-ai-starter-mcp-client-webflux` MCP Client Boot Starter 的簡易範例。
- [現代 MCP 用戶端](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/modern-migration/modern-client-from-legacy) - 具備現代連線的同步用戶端：包含用戶端作用域、接收 `ToolContext` 的註解式引導與進度處理常式、清單變更處理常式，以及與現代連線並存的傳統連線。
- [非同步現代 MCP 用戶端](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/modern-migration/modern-client-async) - 具有 `spring.ai.mcp.client.type=ASYNC` 的相同用戶端：具備反應式處理常式、呼叫者身分識別與反應式變更通知。
- [遷移至現代協定](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/modern-migration) - 在傳統與現代協定上作為伺服器與用戶端的相同工單（ticket）應用程式，並說明每次遷移中的變更。

## 其他資源 {#_additional_resources}

- [Spring AI 文件](https://docs.spring.io/spring-ai/reference/)
- [模型上下文協定規格](https://modelcontextprotocol.io/specification/latest)
- [Spring Boot 自動配置](https://docs.spring.io/spring-boot/docs/current/reference/html/features.html#features.developing-auto-configuration)

## 本節內容 {#_in_this_section}

- [用戶端傳輸機制](./transports.md)
- [MCP 2026-07-28 連線](./modern.md)
- [MCP 工具回呼](./tools.md)