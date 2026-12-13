# MCP 用戶端註解

MCP 用戶端註解提供了一種宣告式的方式，使用 Java 註解來實作 MCP 用戶端處理常式。
這些註解簡化了伺服器通知的處理以及用戶端操作。

::: warning
***所有 MCP 用戶端註解都必須包含 `clients` 參數***，以便將處理常式與特定的 MCP 用戶端連線建立關聯。`clients` 必須與應用程式屬性中配置的連線名稱相符。
:::

::: info
相同的方法也適用於採用 MCP 2026-07-28（「現代」）通訊協定修訂版的連線，因此單一方法可以同時回應舊版與現代伺服器。
在現代連線上，每個工具呼叫都會設定 `@McpElicitation` 和 `@McpProgress` 方法，並可將該呼叫的 `ToolContext` 作為額外參數傳入。
設定了 `listen=true` 的現代連線會呼叫 `@McpToolListChanged`、`@McpPromptListChanged` 和 `@McpResourceListChanged` 方法。
現代連線不會呼叫 `@McpSampling` 和 `@McpLogging` 方法，因為現代用戶端既不支援取樣 (sampling)，也不支援記錄 (logging)。
詳細資訊請參閱[現代連線](./mcp-client-boot-starter-docs.md#mcp-modern-connections)。
:::

## 用戶端註解 {#_client_annotations}

### @McpLogging {#_mcplogging}

`@McpLogging` 註解用於處理來自 MCP 伺服器的記錄訊息通知。

#### 基本用法 {#_basic_usage}

```java
@Component
public class LoggingHandler {

    @McpLogging(clients = "my-mcp-server")
    public void handleLoggingMessage(LoggingMessageNotification notification) {
        System.out.println("Received log: " + notification.level() +
                          " - " + notification.data());
    }
}
```

#### 使用個別參數 {#_with_individual_parameters}

```java
@McpLogging(clients = "my-mcp-server")
public void handleLoggingWithParams(LoggingLevel level, String logger, String data) {
    System.out.println(String.format("[%s] %s: %s", level, logger, data));
}
```

### @McpSampling {#_mcpsampling}

`@McpSampling` 註解用於處理來自 MCP 伺服器針對 LLM 補全的取樣請求。

#### 同步實作 {#_synchronous_implementation}

```java
@Component
public class SamplingHandler {

    @McpSampling(clients = "llm-server")
    public CreateMessageResult handleSamplingRequest(CreateMessageRequest request) {
        // 處理請求並產生回應
        String response = generateLLMResponse(request);

        return CreateMessageResult.builder(Role.ASSISTANT, response, "gpt-4")
            .build();
    }
}
```

#### 非同步實作 {#_asynchronous_implementation}

```java
@Component
public class AsyncSamplingHandler {

    @McpSampling(clients = "llm-server")
    public Mono<CreateMessageResult> handleAsyncSampling(CreateMessageRequest request) {
        return Mono.fromCallable(() -> {
            String response = generateLLMResponse(request);

            return CreateMessageResult.builder(Role.ASSISTANT, response, "gpt-4")
                .build();
        }).subscribeOn(Schedulers.boundedElastic());
    }
}
```

### @McpElicitation {#_mcpelicitation}

`@McpElicitation` 註解用於處理徵詢 (elicitation) 請求，以向使用者收集額外資訊。

#### 基本用法 {#_basic_usage_2}

```java
@Component
public class ElicitationHandler {

    @McpElicitation(clients = "interactive-server")
    public ElicitResult handleElicitationRequest(ElicitRequest request) {
        // 向使用者呈現請求並收集輸入
        Map<String, Object> userData = presentFormToUser(request.requestedSchema());

        if (userData != null) {
            return new ElicitResult(ElicitResult.Action.ACCEPT, userData);
        } else {
            return new ElicitResult(ElicitResult.Action.DECLINE, null);
        }
    }
}
```

#### 包含使用者互動 {#_with_user_interaction}

```java
@McpElicitation(clients = "interactive-server")
public ElicitResult handleInteractiveElicitation(ElicitRequest request) {
    Map<String, Object> schema = request.requestedSchema();
    Map<String, Object> userData = new HashMap<>();

    // 檢查請求了哪些資訊
    if (schema != null && schema.containsKey("properties")) {
        @SuppressWarnings("unchecked")
        Map<String, Object> properties = (Map<String, Object>) schema.get("properties");

        // 根據結構收集使用者輸入
        if (properties.containsKey("name")) {
            userData.put("name", promptUser("Enter your name:"));
        }
        if (properties.containsKey("email")) {
            userData.put("email", promptUser("Enter your email:"));
        }
        if (properties.containsKey("preferences")) {
            userData.put("preferences", gatherPreferences());
        }
    }

    return new ElicitResult(ElicitResult.Action.ACCEPT, userData);
}
```

#### 非同步徵詢 {#_async_elicitation}

```java
@McpElicitation(clients = "interactive-server")
public Mono<ElicitResult> handleAsyncElicitation(ElicitRequest request) {
    return Mono.fromCallable(() -> {
        // 非同步使用者互動
        Map<String, Object> userData = asyncGatherUserInput(request);
        return new ElicitResult(ElicitResult.Action.ACCEPT, userData);
    }).timeout(Duration.ofSeconds(30))
      .onErrorReturn(new ElicitResult(ElicitResult.Action.CANCEL, null));
}
```

### @McpProgress {#_mcpprogress}

`@McpProgress` 註解用於處理長時間執行操作的進度通知。

#### 基本用法 {#_basic_usage_3}

```java
@Component
public class ProgressHandler {

    @McpProgress(clients = "my-mcp-server")
    public void handleProgressNotification(ProgressNotification notification) {
        double percentage = notification.progress() * 100;
        System.out.println(String.format("Progress: %.2f%% - %s",
            percentage, notification.message()));
    }
}
```

#### 使用個別參數 {#_with_individual_parameters_2}

```java
@McpProgress(clients = "my-mcp-server")
public void handleProgressWithDetails(
        String progressToken,
        double progress,
        Double total,
        String message) {

    if (total != null) {
        System.out.println(String.format("[%s] %.0f/%.0f - %s",
            progressToken, progress, total, message));
    } else {
        System.out.println(String.format("[%s] %.2f%% - %s",
            progressToken, progress * 100, message));
    }

    // 更新 UI 進度列
    updateProgressBar(progressToken, progress);
}
```

#### 特定用戶端進度 {#_client_specific_progress}

```java
@McpProgress(clients = "long-running-server")
public void handleLongRunningProgress(ProgressNotification notification) {
    // 追蹤特定伺服器的進度
    progressTracker.update("long-running-server", notification);

    // 如有需要傳送通知
    if (notification.progress() >= 1.0) {
        notifyCompletion(notification.progressToken());
    }
}
```

### @McpToolListChanged {#_mcptoollistchanged}

`@McpToolListChanged` 註解用於處理伺服器工具清單變更時的通知。

#### 基本用法 {#_basic_usage_4}

```java
@Component
public class ToolListChangedHandler {

    @McpToolListChanged(clients = "tool-server")
    public void handleToolListChanged(List<McpSchema.Tool> updatedTools) {
        System.out.println("Tool list updated: " + updatedTools.size() + " tools available");

        // 更新本機工具註冊表
        toolRegistry.updateTools(updatedTools);

        // 記錄新工具
        for (McpSchema.Tool tool : updatedTools) {
            System.out.println("  - " + tool.name() + ": " + tool.description());
        }
    }
}
```

#### 非同步處理 {#_async_handling}

```java
@McpToolListChanged(clients = "tool-server")
public Mono<Void> handleAsyncToolListChanged(List<McpSchema.Tool> updatedTools) {
    return Mono.fromRunnable(() -> {
        // 非同步處理工具清單更新
        processToolListUpdate(updatedTools);

        // 通知相關組件
        eventBus.publish(new ToolListUpdatedEvent(updatedTools));
    }).then();
}
```

#### 特定用戶端工具更新 {#_client_specific_tool_updates}

```java
@McpToolListChanged(clients = "dynamic-server")
public void handleDynamicServerToolUpdate(List<McpSchema.Tool> updatedTools) {
    // 處理經常變更工具之特定伺服器的工具
    dynamicToolManager.updateServerTools("dynamic-server", updatedTools);

    // 重新評估工具可用性
    reevaluateToolCapabilities();
}
```

### @McpResourceListChanged {#_mcpresourcelistchanged}

`@McpResourceListChanged` 註解用於處理伺服器資源清單變更時的通知。

#### 基本用法 {#_basic_usage_5}

```java
@Component
public class ResourceListChangedHandler {

    @McpResourceListChanged(clients = "resource-server")
    public void handleResourceListChanged(List<McpSchema.Resource> updatedResources) {
        System.out.println("Resources updated: " + updatedResources.size());

        // 更新資源快取
        resourceCache.clear();
        for (McpSchema.Resource resource : updatedResources) {
            resourceCache.register(resource);
        }
    }
}
```

#### 包含資源分析 {#_with_resource_analysis}

```java
@McpResourceListChanged(clients = "resource-server")
public void analyzeResourceChanges(List<McpSchema.Resource> updatedResources) {
    // 分析變更內容
    Set<String> newUris = updatedResources.stream()
        .map(McpSchema.Resource::uri)
        .collect(Collectors.toSet());

    Set<String> removedUris = previousUris.stream()
        .filter(uri -> !newUris.contains(uri))
        .collect(Collectors.toSet());

    if (!removedUris.isEmpty()) {
        handleRemovedResources(removedUris);
    }

    // 更新追蹤
    previousUris = newUris;
}
```

### @McpPromptListChanged {#_mcppromptlistchanged}

`@McpPromptListChanged` 註解用於處理伺服器提示詞清單變更時的通知。

#### 基本用法 {#_basic_usage_6}

```java
@Component
public class PromptListChangedHandler {

    @McpPromptListChanged(clients = "prompt-server")
    public void handlePromptListChanged(List<McpSchema.Prompt> updatedPrompts) {
        System.out.println("Prompts updated: " + updatedPrompts.size());

        // 更新提示詞目錄
        promptCatalog.updatePrompts(updatedPrompts);

        // 如有需要重新整理 UI
        if (uiController != null) {
            uiController.refreshPromptList(updatedPrompts);
        }
    }
}
```

#### 非同步處理 {#_async_processing}

```java
@McpPromptListChanged(clients = "prompt-server")
public Mono<Void> handleAsyncPromptUpdate(List<McpSchema.Prompt> updatedPrompts) {
    return Flux.fromIterable(updatedPrompts)
        .flatMap(prompt -> validatePrompt(prompt))
        .collectList()
        .doOnNext(validPrompts -> {
            promptRepository.saveAll(validPrompts);
        })
        .then();
}
```

## Spring Boot 整合 {#_spring_boot_integration}

透過 Spring Boot 自動配置，用戶端處理常式會自動被偵測並註冊：

```java
@SpringBootApplication
public class McpClientApplication {
    public static void main(String[] args) {
        SpringApplication.run(McpClientApplication.class, args);
    }
}

@Component
public class MyClientHandlers {

    @McpLogging(clients = "my-server")
    public void handleLogs(LoggingMessageNotification notification) {
        // 處理記錄
    }

    @McpSampling(clients = "my-server")
    public CreateMessageResult handleSampling(CreateMessageRequest request) {
        // 處理取樣
    }

    @McpProgress(clients = "my-server")
    public void handleProgress(ProgressNotification notification) {
        // 處理進度
    }
}
```

自動配置將會：

1. 掃描帶有 MCP 用戶端註解的 Bean
2. 建立適當的規格 (specifications)
3. 向 MCP 用戶端註冊它們
4. 同時支援同步與非同步實作
5. 透過特定用戶端處理常式處理多個用戶端

## 配置屬性 {#_configuration_properties}

配置用戶端註解掃描器以及用戶端連線：

```yaml
spring:
  ai:
    mcp:
      client:
        type: SYNC  # 或 ASYNC
        annotation-scanner:
          enabled: true
        # 配置用戶端連線 - 連線名稱會成為 clients 的值
        sse:
          connections:
            my-server:  # 這會成為 clients
              url: http://localhost:8080
            tool-server:  # 另一個 clients
              url: http://localhost:8081
        stdio:
          connections:
            local-server:  # 這會成為 clients
              command: /path/to/mcp-server
              args:
                - --mode=production
```

::: warning
註解中的 `clients` 參數必須與配置中定義的連線名稱相符。在上述範例中，有效的 `clients` 值為：`"my-server"`、`"tool-server"` 以及 `"local-server"`。
:::

## 搭配 MCP 用戶端使用 {#_usage_with_mcp_client}

帶有註解的處理常式會自動與 MCP 用戶端整合：

```java
@Autowired
private List<McpSyncClient> mcpClients;

// 用戶端將根據 clients 自動使用帶有註解的處理常式
// 無需手動註冊 - 處理常式會依名稱與用戶端進行比對
```

對於每個 MCP 用戶端連線，具有相符 `clients` 的處理常式將會自動註冊，並在相應事件發生時被叫用。

## 其他資源 {#_additional_resources}

- [MCP 註解概觀](./mcp-annotations-overview.md)
- [伺服器註解](./mcp-annotations-server.md)
- [特殊參數](./mcp-annotations-special-params.md)
- [MCP Client Boot Starter](./mcp-client-boot-starter-docs.md)