# MCP 用戶端註解

MCP 用戶端註解（MCP Client Annotations）提供了一種使用 Java 註解來實作 MCP 用戶端處理常式的宣告式方法。
這些註解簡化了伺服器通知與用戶端操作的處理。

::: warning
***所有 MCP 用戶端註解都必須包含 `clients` 參數***，以將處理常式與特定的 MCP 用戶端連線建立關聯。
`clients` 必須符合應用程式屬性（application properties）中設定的連線名稱。
:::

::: info
相同的方法也能為採用 MCP 2026-07-28（「modern」）通訊協定修訂版的連線提供服務，因此單一方法即可回應舊版與 modern 伺服器。
在 modern 連線上，會為每個工具呼叫設定 `@McpElicitation` 與 `@McpProgress` 方法，並可將該呼叫的 `ToolContext` 作為額外參數。
對於設定了 `listen=true` 的 modern 連線，將會呼叫 `@McpToolListChanged`、`@McpPromptListChanged` 與 `@McpResourceListChanged` 方法。
由於 modern 用戶端既不支援採樣（sampling）也不支援記錄（logging），因此在 modern 連線上不會呼叫 `@McpSampling` 與 `@McpLogging` 方法。
詳情請參閱 [Modern 連線](../client/modern.md)。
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

`@McpSampling` 註解用於處理來自 MCP 伺服器、針對 LLM 補全的採樣請求。

#### 同步實作 {#_synchronous_implementation}

```java
@Component
public class SamplingHandler {

    @McpSampling(clients = "llm-server")
    public CreateMessageResult handleSamplingRequest(CreateMessageRequest request) {
        // Process the request and generate a response
        String response = generateLLMResponse(request);

        return CreateMessageResult.builder(Role.ASSISTANT, response, "gpt-5.4-mini")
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

            return CreateMessageResult.builder(Role.ASSISTANT, response, "gpt-5.4-mini")
                .build();
        }).subscribeOn(Schedulers.boundedElastic());
    }
}
```

### @McpElicitation {#_mcpelicitation}

`@McpElicitation` 註解用於處理從使用者收集額外資訊的引出（elicitation）請求。

#### 基本用法 {#_basic_usage_2}

```java
@Component
public class ElicitationHandler {

    @McpElicitation(clients = "interactive-server")
    public ElicitResult handleElicitationRequest(ElicitRequest request) {
        if (!(request instanceof ElicitFormRequest formRequest)) {
            return new ElicitResult(ElicitResult.Action.DECLINE, null);
        }
        // Present the form to the user and gather input
        Map<String, Object> userData = presentFormToUser(formRequest.requestedSchema());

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
    if (!(request instanceof ElicitFormRequest formRequest)) {
        return new ElicitResult(ElicitResult.Action.DECLINE, null);
    }
    Map<String, Object> schema = formRequest.requestedSchema();
    Map<String, Object> userData = new HashMap<>();

    // Check what information is being requested
    if (schema != null && schema.containsKey("properties")) {
        @SuppressWarnings("unchecked")
        Map<String, Object> properties = (Map<String, Object>) schema.get("properties");

        // Gather user input based on schema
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

#### 非同步引出 {#_async_elicitation}

```java
@McpElicitation(clients = "interactive-server")
public Mono<ElicitResult> handleAsyncElicitation(ElicitRequest request) {
    return Mono.fromCallable(() -> {
        // Async user interaction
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

處理常式也可以改為接收三個參數：以 `double` 表示的進度、以 `String` 表示的進度權杖（progress token），以及以 `String` 表示的總數（當伺服器未傳送總數時為 `null`）。
使用 `ProgressNotification` 參數可讀取訊息，或在伺服器傳送數值進度權杖時使用。

```java
@McpProgress(clients = "my-mcp-server")
public void handleProgressWithDetails(double progress, String progressToken, String total) {
    if (total != null) {
        System.out.println(String.format("[%s] %.0f/%s", progressToken, progress, total));
    } else {
        System.out.println(String.format("[%s] %.2f%%", progressToken, progress * 100));
    }

    // Update UI progress bar
    updateProgressBar(progressToken, progress);
}
```

#### 特定用戶端進度 {#_client_specific_progress}

```java
@McpProgress(clients = "long-running-server")
public void handleLongRunningProgress(ProgressNotification notification) {
    // Track progress for specific server
    progressTracker.update("long-running-server", notification);

    // Send notifications if needed
    if (notification.progress() >= 1.0) {
        notifyCompletion(notification.progressToken());
    }
}
```

### @McpToolListChanged {#_mcptoollistchanged}

`@McpToolListChanged` 註解用於處理當伺服器的工具清單變更時的通知。

#### 基本用法 {#_basic_usage_4}

```java
@Component
public class ToolListChangedHandler {

    @McpToolListChanged(clients = "tool-server")
    public void handleToolListChanged(List<McpSchema.Tool> updatedTools) {
        System.out.println("Tool list updated: " + updatedTools.size() + " tools available");

        // Update local tool registry
        toolRegistry.updateTools(updatedTools);

        // Log new tools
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
        // Process tool list update asynchronously
        processToolListUpdate(updatedTools);

        // Notify interested components
        eventBus.publish(new ToolListUpdatedEvent(updatedTools));
    }).then();
}
```

#### 特定用戶端工具更新 {#_client_specific_tool_updates}

```java
@McpToolListChanged(clients = "dynamic-server")
public void handleDynamicServerToolUpdate(List<McpSchema.Tool> updatedTools) {
    // Handle tools from a specific server that frequently changes its tools
    dynamicToolManager.updateServerTools("dynamic-server", updatedTools);

    // Re-evaluate tool availability
    reevaluateToolCapabilities();
}
```

### @McpResourceListChanged {#_mcpresourcelistchanged}

`@McpResourceListChanged` 註解用於處理當伺服器的資源清單變更時的通知。

#### 基本用法 {#_basic_usage_5}

```java
@Component
public class ResourceListChangedHandler {

    @McpResourceListChanged(clients = "resource-server")
    public void handleResourceListChanged(List<McpSchema.Resource> updatedResources) {
        System.out.println("Resources updated: " + updatedResources.size());

        // Update resource cache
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
    // Analyze what changed
    Set<String> newUris = updatedResources.stream()
        .map(McpSchema.Resource::uri)
        .collect(Collectors.toSet());

    Set<String> removedUris = previousUris.stream()
        .filter(uri -> !newUris.contains(uri))
        .collect(Collectors.toSet());

    if (!removedUris.isEmpty()) {
        handleRemovedResources(removedUris);
    }

    // Update tracking
    previousUris = newUris;
}
```

### @McpPromptListChanged {#_mcppromptlistchanged}

`@McpPromptListChanged` 註解用於處理當伺服器的提示詞清單變更時的通知。

#### 基本用法 {#_basic_usage_6}

```java
@Component
public class PromptListChangedHandler {

    @McpPromptListChanged(clients = "prompt-server")
    public void handlePromptListChanged(List<McpSchema.Prompt> updatedPrompts) {
        System.out.println("Prompts updated: " + updatedPrompts.size());

        // Update prompt catalog
        promptCatalog.updatePrompts(updatedPrompts);

        // Refresh UI if needed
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

透過 Spring Boot 自動組態，用戶端處理常式會被自動偵測並註冊：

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
        // Handle logs
    }

    @McpSampling(clients = "my-server")
    public CreateMessageResult handleSampling(CreateMessageRequest request) {
        // Handle sampling
    }

    @McpProgress(clients = "my-server")
    public void handleProgress(ProgressNotification notification) {
        // Handle progress
    }
}
```

自動組態將會：

1. 掃描帶有 MCP 用戶端註解的 Bean
2. 建立適當的規格
3. 向 MCP 用戶端進行註冊
4. 同時支援同步與非同步實作
5. 透過特定用戶端的處理常式來處理多個用戶端

## 組態屬性 {#_configuration_properties}

設定用戶端註解掃描器與用戶端連線：

```yaml
spring:
  ai:
    mcp:
      client:
        type: SYNC  # or ASYNC
        annotation-scanner:
          enabled: true
        # Configure client connections - the connection names become clients values
        streamable-http:
          connections:
            my-server:  # This becomes the clients
              url: http://localhost:8080
            tool-server:  # Another clients
              url: http://localhost:8081
        stdio:
          connections:
            local-server:  # This becomes the clients
              command: /path/to/mcp-server
              args:
                - --mode=production
```

::: warning
註解中的 `clients` 參數必須符合組態中定義的連線名稱。
在上述範例中，有效的 `clients` 值為：`"my-server"`、`"tool-server"` 以及 `"local-server"`。
:::

## 搭配 MCP 用戶端使用 {#_usage_with_mcp_client}

帶有註解的處理常式會自動整合至 MCP 用戶端中：

```java
@Autowired
private List<McpSyncClient> mcpClients;

// The clients will automatically use your annotated handlers based on clients
// No manual registration needed - handlers are matched to clients by name
```

針對每個 MCP 用戶端連線，具有相符 `clients` 的處理常式將會自動註冊，並在相應事件發生時被叫用。

## 其他資源 {#_additional_resources}

- [MCP 註解概觀](./index.md)
- [伺服器註解](./server.md)
- [特殊參數](./special-params.md)
- [MCP Client Boot Starter](../client/index.md)