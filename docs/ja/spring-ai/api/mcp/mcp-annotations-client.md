# MCPクライアントアノテーション

MCPクライアントアノテーションは、Javaアノテーションを使用してMCPクライアントハンドラーを宣言的に実装する方法を提供します。
これらのアノテーションにより、サーバー通知やクライアント側の操作の処理がシンプルになります。

::: warning
ハンドラーを特定のMCPクライアント接続に関連付けるために、***すべてのMCPクライアントアノテーションには必ず `clients` パラメーターを含める必要があります（MUST）***。`clients` は、アプリケーションプロパティで設定された接続名と一致している必要があります。
:::

::: info
同じメソッドでMCP 2026-07-28（「モダン」）プロトコルリビジョンに対応する接続も処理できるため、1つのメソッドでレガシーサーバーとモダンサーバーの両方に応答できます。
モダン接続では、`@McpElicitation` および `@McpProgress` メソッドは各ツール呼び出しごとに設定され、その呼び出しの `ToolContext` を追加のパラメーターとして受け取ることができます。
`listen=true` を設定したモダン接続では、`@McpToolListChanged`、`@McpPromptListChanged`、および `@McpResourceListChanged` メソッドが呼び出されます。
モダンクライアントはサンプリングもロギングもサポートしていないため、モダン接続では `@McpSampling` および `@McpLogging` メソッドは呼び出されません。
詳細については、[Modern Connections](./mcp-client-boot-starter-docs.md#mcp-modern-connections) を参照してください。
:::

## クライアントアノテーション {#_client_annotations}

### @McpLogging {#_mcplogging}

`@McpLogging` アノテーションは、MCPサーバーからのログメッセージ通知を処理します。

#### 基本的な使用方法 {#_basic_usage}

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

#### 個別のパラメーターを使用する場合 {#_with_individual_parameters}

```java
@McpLogging(clients = "my-mcp-server")
public void handleLoggingWithParams(LoggingLevel level, String logger, String data) {
    System.out.println(String.format("[%s] %s: %s", level, logger, data));
}
```

### @McpSampling {#_mcpsampling}

`@McpSampling` アノテーションは、LLM補完に関するMCPサーバーからのサンプリングリクエストを処理します。

#### 同期的な実装 {#_synchronous_implementation}

```java
@Component
public class SamplingHandler {

    @McpSampling(clients = "llm-server")
    public CreateMessageResult handleSamplingRequest(CreateMessageRequest request) {
        // リクエストを処理してレスポンスを生成
        String response = generateLLMResponse(request);

        return CreateMessageResult.builder(Role.ASSISTANT, response, "gpt-4")
            .build();
    }
}
```

#### 非同期的な実装 {#_asynchronous_implementation}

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

`@McpElicitation` アノテーションは、ユーザーから追加情報を収集するための elicitation リクエストを処理します。

#### 基本的な使用方法 {#_basic_usage_2}

```java
@Component
public class ElicitationHandler {

    @McpElicitation(clients = "interactive-server")
    public ElicitResult handleElicitationRequest(ElicitRequest request) {
        // ユーザーにリクエストを提示して入力を収集
        Map<String, Object> userData = presentFormToUser(request.requestedSchema());

        if (userData != null) {
            return new ElicitResult(ElicitResult.Action.ACCEPT, userData);
        } else {
            return new ElicitResult(ElicitResult.Action.DECLINE, null);
        }
    }
}
```

#### ユーザーインタラクションを伴う場合 {#_with_user_interaction}

```java
@McpElicitation(clients = "interactive-server")
public ElicitResult handleInteractiveElicitation(ElicitRequest request) {
    Map<String, Object> schema = request.requestedSchema();
    Map<String, Object> userData = new HashMap<>();

    // どのような情報が要求されているかを確認
    if (schema != null && schema.containsKey("properties")) {
        @SuppressWarnings("unchecked")
        Map<String, Object> properties = (Map<String, Object>) schema.get("properties");

        // スキーマに基づいてユーザー入力を収集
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

#### 非同期の Elicitation {#_async_elicitation}

```java
@McpElicitation(clients = "interactive-server")
public Mono<ElicitResult> handleAsyncElicitation(ElicitRequest request) {
    return Mono.fromCallable(() -> {
        // 非同期のユーザーインタラクション
        Map<String, Object> userData = asyncGatherUserInput(request);
        return new ElicitResult(ElicitResult.Action.ACCEPT, userData);
    }).timeout(Duration.ofSeconds(30))
      .onErrorReturn(new ElicitResult(ElicitResult.Action.CANCEL, null));
}
```

### @McpProgress {#_mcpprogress}

`@McpProgress` アノテーションは、長時間実行される操作の進捗通知を処理します。

#### 基本的な使用方法 {#_basic_usage_3}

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

#### 個別のパラメーターを使用する場合 {#_with_individual_parameters_2}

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

    // UIのプログレスバーを更新
    updateProgressBar(progressToken, progress);
}
```

#### クライアント固有の進捗処理 {#_client_specific_progress}

```java
@McpProgress(clients = "long-running-server")
public void handleLongRunningProgress(ProgressNotification notification) {
    // 特定のサーバーの進捗を追跡
    progressTracker.update("long-running-server", notification);

    // 必要に応じて通知を送信
    if (notification.progress() >= 1.0) {
        notifyCompletion(notification.progressToken());
    }
}
```

### @McpToolListChanged {#_mcptoollistchanged}

`@McpToolListChanged` アノテーションは、サーバーのツールリストが変更されたときの通知を処理します。

#### 基本的な使用方法 {#_basic_usage_4}

```java
@Component
public class ToolListChangedHandler {

    @McpToolListChanged(clients = "tool-server")
    public void handleToolListChanged(List<McpSchema.Tool> updatedTools) {
        System.out.println("Tool list updated: " + updatedTools.size() + " tools available");

        // ローカルのツールレジストリを更新
        toolRegistry.updateTools(updatedTools);

        // 新しいツールをログ出力
        for (McpSchema.Tool tool : updatedTools) {
            System.out.println("  - " + tool.name() + ": " + tool.description());
        }
    }
}
```

#### 非同期処理 {#_async_handling}

```java
@McpToolListChanged(clients = "tool-server")
public Mono<Void> handleAsyncToolListChanged(List<McpSchema.Tool> updatedTools) {
    return Mono.fromRunnable(() -> {
        // ツールリストの更新を非同期で処理
        processToolListUpdate(updatedTools);

        // 関係するコンポーネントに通知
        eventBus.publish(new ToolListUpdatedEvent(updatedTools));
    }).then();
}
```

#### クライアント固有のツール更新 {#_client_specific_tool_updates}

```java
@McpToolListChanged(clients = "dynamic-server")
public void handleDynamicServerToolUpdate(List<McpSchema.Tool> updatedTools) {
    // ツールが頻繁に変更される特定のサーバーからのツールを処理
    dynamicToolManager.updateServerTools("dynamic-server", updatedTools);

    // ツールの可用性を再評価
    reevaluateToolCapabilities();
}
```

### @McpResourceListChanged {#_mcpresourcelistchanged}

`@McpResourceListChanged` アノテーションは、サーバーのリソースリストが変更されたときの通知を処理します。

#### 基本的な使用方法 {#_basic_usage_5}

```java
@Component
public class ResourceListChangedHandler {

    @McpResourceListChanged(clients = "resource-server")
    public void handleResourceListChanged(List<McpSchema.Resource> updatedResources) {
        System.out.println("Resources updated: " + updatedResources.size());

        // リソースキャッシュを更新
        resourceCache.clear();
        for (McpSchema.Resource resource : updatedResources) {
            resourceCache.register(resource);
        }
    }
}
```

#### リソース分析を伴う場合 {#_with_resource_analysis}

```java
@McpResourceListChanged(clients = "resource-server")
public void analyzeResourceChanges(List<McpSchema.Resource> updatedResources) {
    // 変更内容を分析
    Set<String> newUris = updatedResources.stream()
        .map(McpSchema.Resource::uri)
        .collect(Collectors.toSet());

    Set<String> removedUris = previousUris.stream()
        .filter(uri -> !newUris.contains(uri))
        .collect(Collectors.toSet());

    if (!removedUris.isEmpty()) {
        handleRemovedResources(removedUris);
    }

    // 追跡状態を更新
    previousUris = newUris;
}
```

### @McpPromptListChanged {#_mcppromptlistchanged}

`@McpPromptListChanged` アノテーションは、サーバーのプロンプトリストが変更されたときの通知を処理します。

#### 基本的な使用方法 {#_basic_usage_6}

```java
@Component
public class PromptListChangedHandler {

    @McpPromptListChanged(clients = "prompt-server")
    public void handlePromptListChanged(List<McpSchema.Prompt> updatedPrompts) {
        System.out.println("Prompts updated: " + updatedPrompts.size());

        // プロンプトカタログを更新
        promptCatalog.updatePrompts(updatedPrompts);

        // 必要に応じてUIをリフレッシュ
        if (uiController != null) {
            uiController.refreshPromptList(updatedPrompts);
        }
    }
}
```

#### 非同期処理 {#_async_processing}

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

## Spring Boot との統合 {#_spring_boot_integration}

Spring Bootの自動設定（Auto-configuration）を使用すると、クライアントハンドラーが自動的に検出および登録されます。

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
        // ログを処理
    }

    @McpSampling(clients = "my-server")
    public CreateMessageResult handleSampling(CreateMessageRequest request) {
        // サンプリングを処理
    }

    @McpProgress(clients = "my-server")
    public void handleProgress(ProgressNotification notification) {
        // 進捗を処理
    }
}
```

自動設定は以下を実行します。

1. MCPクライアントアノテーションが付与されたBeanをスキャンする
2. 適切な仕様を作成する
3. それらをMCPクライアントに登録する
4. 同期と非同期の両方の実装をサポートする
5. クライアント固有のハンドラーにより複数のクライアントを処理する

## 設定プロパティ {#_configuration_properties}

クライアントアノテーションスキャナーとクライアント接続を設定します。

```yaml
spring:
  ai:
    mcp:
      client:
        type: SYNC  # または ASYNC
        annotation-scanner:
          enabled: true
        # クライアント接続を設定 - 接続名が clients の値になります
        sse:
          connections:
            my-server:  # これが clients になります
              url: http://localhost:8080
            tool-server:  # 別の clients
              url: http://localhost:8081
        stdio:
          connections:
            local-server:  # これが clients になります
              command: /path/to/mcp-server
              args:
                - --mode=production
```

::: warning
アノテーション内の `clients` パラメーターは、設定で定義された接続名と一致している必要があります。上記の例では、有効な `clients` の値は `"my-server"`、`"tool-server"`、および `"local-server"` です。
:::

## MCP クライアントでの使用方法 {#_usage_with_mcp_client}

アノテーションが付けられたハンドラーは、MCPクライアントに自動的に統合されます。

```java
@Autowired
private List<McpSyncClient> mcpClients;

// クライアントは clients に基づいてアノテーション付きハンドラーを自動的に使用します
// 手動登録は不要です - ハンドラーは名前によってクライアントにマッチングされます
```

各MCPクライアント接続に対して、一致する `clients` を持つハンドラーが自動的に登録され、対応するイベントが発生したときに呼び出されます。

## その他のリソース {#_additional_resources}

- [MCP Annotations Overview](./mcp-annotations-overview.md)
- [Server Annotations](./mcp-annotations-server.md)
- [Special Parameters](./mcp-annotations-special-params.md)
- [MCP Client Boot Starter](./mcp-client-boot-starter-docs.md)