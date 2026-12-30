# MCP 客户端注解

MCP 客户端注解提供了一种使用 Java 注解实现 MCP 客户端处理程序的声明式方式。
这些注解简化了对服务器通知和客户端操作的处理。

::: warning
***所有 MCP 客户端注解都必须包含 `clients` 形参***，以将处理程序与特定的 MCP 客户端连接相关联。
`clients` 必须与在应用程序属性中配置的连接名称相匹配。
:::

::: info
相同的方法也适用于采用 MCP 2026-07-28（“现代”）协议修订版的连接，因此一个方法可以同时响应旧版和现代服务器。
在现代连接上，针对每次工具调用都会设置 `@McpElicitation` 和 `@McpProgress` 方法，并且可以将该调用的 `ToolContext` 作为附加形参传入。
对于设置了 `listen=true` 的现代连接，会调用 `@McpToolListChanged`、`@McpPromptListChanged` 和 `@McpResourceListChanged` 方法。
现代连接不会调用 `@McpSampling` 和 `@McpLogging` 方法，因为现代客户端既不支持采样也不支持日志记录。
详情请参阅[现代连接](../client/modern.md)。
:::

## 客户端注解 {#_client_annotations}

### @McpLogging {#_mcplogging}

`@McpLogging` 注解用于处理来自 MCP 服务器的日志消息通知。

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

#### 带有独立形参 {#_with_individual_parameters}

```java
@McpLogging(clients = "my-mcp-server")
public void handleLoggingWithParams(LoggingLevel level, String logger, String data) {
    System.out.println(String.format("[%s] %s: %s", level, logger, data));
}
```

### @McpSampling {#_mcpsampling}

`@McpSampling` 注解用于处理来自 MCP 服务器的用于 LLM 补全的采样请求。

#### 同步实现 {#_synchronous_implementation}

```java
@Component
public class SamplingHandler {

    @McpSampling(clients = "llm-server")
    public CreateMessageResult handleSamplingRequest(CreateMessageRequest request) {
        // 处理请求并生成响应
        String response = generateLLMResponse(request);

        return CreateMessageResult.builder(Role.ASSISTANT, response, "gpt-5.4-mini")
            .build();
    }
}
```

#### 异步实现 {#_asynchronous_implementation}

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

`@McpElicitation` 注解用于处理从用户处收集附加信息的引导请求。

#### 基本用法 {#_basic_usage_2}

```java
@Component
public class ElicitationHandler {

    @McpElicitation(clients = "interactive-server")
    public ElicitResult handleElicitationRequest(ElicitRequest request) {
        if (!(request instanceof ElicitFormRequest formRequest)) {
            return new ElicitResult(ElicitResult.Action.DECLINE, null);
        }
        // 向用户展示表单并收集输入
        Map<String, Object> userData = presentFormToUser(formRequest.requestedSchema());

        if (userData != null) {
            return new ElicitResult(ElicitResult.Action.ACCEPT, userData);
        } else {
            return new ElicitResult(ElicitResult.Action.DECLINE, null);
        }
    }
}
```

#### 带有用户交互 {#_with_user_interaction}

```java
@McpElicitation(clients = "interactive-server")
public ElicitResult handleInteractiveElicitation(ElicitRequest request) {
    if (!(request instanceof ElicitFormRequest formRequest)) {
        return new ElicitResult(ElicitResult.Action.DECLINE, null);
    }
    Map<String, Object> schema = formRequest.requestedSchema();
    Map<String, Object> userData = new HashMap<>();

    // 检查正在请求的信息
    if (schema != null && schema.containsKey("properties")) {
        @SuppressWarnings("unchecked")
        Map<String, Object> properties = (Map<String, Object>) schema.get("properties");

        // 根据模式（schema）收集用户输入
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

#### 异步引导 {#_async_elicitation}

```java
@McpElicitation(clients = "interactive-server")
public Mono<ElicitResult> handleAsyncElicitation(ElicitRequest request) {
    return Mono.fromCallable(() -> {
        // 异步用户交互
        Map<String, Object> userData = asyncGatherUserInput(request);
        return new ElicitResult(ElicitResult.Action.ACCEPT, userData);
    }).timeout(Duration.ofSeconds(30))
      .onErrorReturn(new ElicitResult(ElicitResult.Action.CANCEL, null));
}
```

### @McpProgress {#_mcpprogress}

`@McpProgress` 注解用于处理长时间运行操作的进度通知。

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

#### 带有独立形参 {#_with_individual_parameters_2}

处理程序也可以改为接收三个形参：`double` 类型的进度、`String` 类型的进度令牌以及 `String` 类型的总量（当服务器未发送总量时为 `null`）。
若要读取消息，或者当服务器发送数字进度令牌时，请使用 `ProgressNotification` 形参。

```java
@McpProgress(clients = "my-mcp-server")
public void handleProgressWithDetails(double progress, String progressToken, String total) {
    if (total != null) {
        System.out.println(String.format("[%s] %.0f/%s", progressToken, progress, total));
    } else {
        System.out.println(String.format("[%s] %.2f%%", progressToken, progress * 100));
    }

    // 更新 UI 进度条
    updateProgressBar(progressToken, progress);
}
```

#### 特定客户端的进度 {#_client_specific_progress}

```java
@McpProgress(clients = "long-running-server")
public void handleLongRunningProgress(ProgressNotification notification) {
    // 跟踪特定服务器的进度
    progressTracker.update("long-running-server", notification);

    // 根据需要发送通知
    if (notification.progress() >= 1.0) {
        notifyCompletion(notification.progressToken());
    }
}
```

### @McpToolListChanged {#_mcptoollistchanged}

`@McpToolListChanged` 注解用于处理服务器工具列表发生变更时的通知。

#### 基本用法 {#_basic_usage_4}

```java
@Component
public class ToolListChangedHandler {

    @McpToolListChanged(clients = "tool-server")
    public void handleToolListChanged(List<McpSchema.Tool> updatedTools) {
        System.out.println("Tool list updated: " + updatedTools.size() + " tools available");

        // 更新本地工具注册表
        toolRegistry.updateTools(updatedTools);

        // 记录新工具日志
        for (McpSchema.Tool tool : updatedTools) {
            System.out.println("  - " + tool.name() + ": " + tool.description());
        }
    }
}
```

#### 异步处理 {#_async_handling}

```java
@McpToolListChanged(clients = "tool-server")
public Mono<Void> handleAsyncToolListChanged(List<McpSchema.Tool> updatedTools) {
    return Mono.fromRunnable(() -> {
        // 异步处理工具列表更新
        processToolListUpdate(updatedTools);

        // 通知相关组件
        eventBus.publish(new ToolListUpdatedEvent(updatedTools));
    }).then();
}
```

#### 特定客户端的工具更新 {#_client_specific_tool_updates}

```java
@McpToolListChanged(clients = "dynamic-server")
public void handleDynamicServerToolUpdate(List<McpSchema.Tool> updatedTools) {
    // 处理经常变更工具的特定服务器的工具
    dynamicToolManager.updateServerTools("dynamic-server", updatedTools);

    // 重新评估工具可用性
    reevaluateToolCapabilities();
}
```

### @McpResourceListChanged {#_mcpresourcelistchanged}

`@McpResourceListChanged` 注解用于处理服务器资源列表发生变更时的通知。

#### 基本用法 {#_basic_usage_5}

```java
@Component
public class ResourceListChangedHandler {

    @McpResourceListChanged(clients = "resource-server")
    public void handleResourceListChanged(List<McpSchema.Resource> updatedResources) {
        System.out.println("Resources updated: " + updatedResources.size());

        // 更新资源缓存
        resourceCache.clear();
        for (McpSchema.Resource resource : updatedResources) {
            resourceCache.register(resource);
        }
    }
}
```

#### 带有资源分析 {#_with_resource_analysis}

```java
@McpResourceListChanged(clients = "resource-server")
public void analyzeResourceChanges(List<McpSchema.Resource> updatedResources) {
    // 分析变更内容
    Set<String> newUris = updatedResources.stream()
        .map(McpSchema.Resource::uri)
        .collect(Collectors.toSet());

    Set<String> removedUris = previousUris.stream()
        .filter(uri -> !newUris.contains(uri))
        .collect(Collectors.toSet());

    if (!removedUris.isEmpty()) {
        handleRemovedResources(removedUris);
    }

    // 更新跟踪
    previousUris = newUris;
}
```

### @McpPromptListChanged {#_mcppromptlistchanged}

`@McpPromptListChanged` 注解用于处理服务器提示词列表发生变更时的通知。

#### 基本用法 {#_basic_usage_6}

```java
@Component
public class PromptListChangedHandler {

    @McpPromptListChanged(clients = "prompt-server")
    public void handlePromptListChanged(List<McpSchema.Prompt> updatedPrompts) {
        System.out.println("Prompts updated: " + updatedPrompts.size());

        // 更新提示词目录
        promptCatalog.updatePrompts(updatedPrompts);

        // 根据需要刷新 UI
        if (uiController != null) {
            uiController.refreshPromptList(updatedPrompts);
        }
    }
}
```

#### 异步处理 {#_async_processing}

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

## Spring Boot 集成 {#_spring_boot_integration}

借助 Spring Boot 自动配置，客户端处理程序会被自动检测并注册：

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
        // 处理日志
    }

    @McpSampling(clients = "my-server")
    public CreateMessageResult handleSampling(CreateMessageRequest request) {
        // 处理采样
    }

    @McpProgress(clients = "my-server")
    public void handleProgress(ProgressNotification notification) {
        // 处理进度
    }
}
```

自动配置将：

1. 扫描带有 MCP 客户端注解的 Bean
2. 创建相应的规范
3. 将它们注册到 MCP 客户端
4. 同时支持同步与异步实现
5. 通过特定于客户端的处理程序来处理多个客户端

## 配置属性 {#_configuration_properties}

配置客户端注解扫描器和客户端连接：

```yaml
spring:
  ai:
    mcp:
      client:
        type: SYNC  # 或 ASYNC
        annotation-scanner:
          enabled: true
        # 配置客户端连接 - 连接名称将作为 clients 的值
        streamable-http:
          connections:
            my-server:  # 这将成为 clients 的值
              url: http://localhost:8080
            tool-server:  # 另一个 clients 的值
              url: http://localhost:8081
        stdio:
          connections:
            local-server:  # 这将成为 clients 的值
              command: /path/to/mcp-server
              args:
                - --mode=production
```

::: warning
注解中的 `clients` 形参必须与配置中定义的连接名称相匹配。
在上面的示例中，有效的 `clients` 值为：`"my-server"`、`"tool-server"` 和 `"local-server"`。
:::

## 与 MCP 客户端配合使用 {#_usage_with_mcp_client}

带注解的处理程序会自动集成到 MCP 客户端：

```java
@Autowired
private List<McpSyncClient> mcpClients;

// 客户端将根据 clients 的值自动使用带注解的处理程序
// 无需手动注册 - 处理程序会按名称与客户端进行匹配
```

对于每个 MCP 客户端连接，具有匹配 `clients` 的处理程序都会自动注册，并在发生相应事件时被调用。

## 其他资源 {#_additional_resources}

- [MCP 注解概述](./index.md)
- [服务器注解](./server.md)
- [特殊形参](./special-params.md)
- [MCP Client Boot Starter](../client/index.md)