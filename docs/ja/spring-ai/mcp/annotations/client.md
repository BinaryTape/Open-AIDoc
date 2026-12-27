# MCPクライアントアノテーション

MCPクライアントアノテーションは、Javaアノテーションを使用してMCPクライアントハンドラーを宣言的に実装する方法を提供します。
これらのアノテーションにより、サーバー通知やクライアント側の操作の処理が簡素化されます。

::: warning
ハンドラーを特定のMCPクライアント接続に関連付けるには、***すべてのMCPクライアントアノテーションに`clients`パラメータを含める必要があります（MUST）***。
`clients`は、アプリケーションプロパティで設定された接続名と一致しなければなりません。
:::

::: info
同じメソッドでMCP 2026-07-28（「modern」）プロトコルリビジョンに対応する接続も処理できるため、1つのメソッドでレガシーサーバーとモダンサーバーの両方に対応できます。
モダン接続では、`@McpElicitation`および`@McpProgress`メソッドはツール呼び出しごとに設定され、その呼び出しの`ToolContext`を追加パラメータとして受け取ることができます。
`listen=true`が設定されたモダン接続では、`@McpToolListChanged`、`@McpPromptListChanged`、`@McpResourceListChanged`メソッドが呼び出されます。
モダンクライアントはサンプリングもロギングもサポートしていないため、モダン接続では`@McpSampling`および`@McpLogging`メソッドは呼び出されません。
詳細については[Modern Connections](../client/modern.md)を参照してください。
:::

## クライアントアノテーション {#_client_annotations}

### @McpLogging {#_mcplogging}

`@McpLogging`アノテーションは、MCPサーバーからのログメッセージ通知を処理します。

#### 基本的な使用法 {#_basic_usage}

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

#### 個別のパラメータを使用する場合 {#_with_individual_parameters}

```java
@McpLogging(clients = "my-mcp-server")
public void handleLoggingWithParams(LoggingLevel level, String logger, String data) {
    System.out.println(String.format("[%s] %s: %s", level, logger, data));
}
```

### @McpSampling {#_mcpsampling}

`@McpSampling`アノテーションは、LLM補完に関するMCPサーバーからのサンプリングリクエストを処理します。

#### 同期実装 {#_synchronous_implementation}

```java
@Component
public class SamplingHandler {

    @McpSampling(clients = "llm-server")
    public CreateMessageResult handleSamplingRequest(CreateMessageRequest request) {
        // リクエストを処理してレスポンスを生成
        String response = generateLLMResponse(request);

        return CreateMessageResult.builder(Role.ASSISTANT, response, "gpt-5.4-mini")
            .build();
    }
}
```

#### 非同期実装 {#_asynchronous_implementation}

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

`@McpElicitation`アノテーションは、ユーザーから追加情報を収集するためのエディシテーション（elicitation）リクエストを処理します。

#### 基本的な使用法 {#_basic_usage_2}

```java
@Component
public class ElicitationHandler {

    @McpElicitation(clients = "interactive-server")
    public ElicitResult handleElicitationRequest(ElicitRequest request) {
        if (!(request instanceof ElicitFormRequest formRequest)) {
            return new ElicitResult(ElicitResult.Action.DECLINE, null);
        }
        // フォームをユーザーに提示して入力を収集
        Map<String, Object> userData = presentFormToUser(formRequest.requestedSchema());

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
    if (!(request instanceof ElicitFormRequest formRequest)) {
        return new ElicitResult(ElicitResult.Action.DECLINE, null);
    }
    Map<String, Object> schema = formRequest.requestedSchema();
    Map<String, Object> userData = new HashMap<>();

    // 要求されている情報を確認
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

#### 非同期エディシテーション {#_async_elicitation}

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

`@McpProgress`アノテーションは、長時間実行される操作の進捗通知を処理します。

#### 基本的な使用法 {#_basic_usage_3}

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

#### 個別のパラメータを使用する場合 {#_with_individual_parameters_2}

ハンドラーは代わりに、`double`型の進捗値、`String`型の進捗トークン、および`String`型の合計値（サーバーが合計値を送信しない場合は`null`）の3つのパラメータを受け取ることもできます。
メッセージを読み取る場合や、サーバーが数値の進捗トークンを送信する場合は、`ProgressNotification`パラメータを使用してください。

```java
@McpProgress(clients = "my-mcp-server")
public void handleProgressWithDetails(double progress, String progressToken, String total) {
    if (total != null) {
        System.out.println(String.format("[%s] %.0f/%s", progressToken, progress, total));
    } else {
        System.out.println(String.format("[%s] %.2f%%", progressToken, progress * 100));
    }

    // UIプログレスバーを更新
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

`@McpToolListChanged`アノテーションは、サーバーのツール一覧が変更されたときの通知を処理します。

#### 基本的な使用法 {#_basic_usage_4}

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
        // ツール一覧の更新を非同期に処理
        processToolListUpdate(updatedTools);

        // 対象のコンポーネントに通知
        eventBus.publish(new ToolListUpdatedEvent(updatedTools));
    }).then();
}
```

#### クライアント固有のツール更新 {#_client_specific_tool_updates}

```java
@McpToolListChanged(clients = "dynamic-server")
public void handleDynamicServerToolUpdate(List<McpSchema.Tool> updatedTools) {
    // ツールを頻繁に変更する特定のサーバーからのツールを処理
    dynamicToolManager.updateServerTools("dynamic-server", updatedTools);

    // ツールの利用可能性を再評価
    reevaluateToolCapabilities();
}
```

### @McpResourceListChanged {#_mcpresourcelistchanged}

`@McpResourceListChanged`アノテーションは、サーバーのリソース一覧が変更されたときの通知を処理します。

#### 基本的な使用法 {#_basic_usage_5}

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

`@McpPromptListChanged`アノテーションは、サーバーのプロンプト一覧が変更されたときの通知を処理します。

#### 基本的な使用法 {#_basic_usage_6}

```java
@Component
public class PromptListChangedHandler {

    @McpPromptListChanged(clients = "prompt-server")
    public void handlePromptListChanged(List<McpSchema.Prompt> updatedPrompts) {
        System.out.println("Prompts updated: " + updatedPrompts.size());

        // プロンプトカタログを更新
        promptCatalog.updatePrompts(updatedPrompts);

        // 必要に応じてUIを更新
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

## Spring Bootとの統合 {#_spring_boot_integration}

Spring Bootの自動設定（auto-configuration）により、クライアントハンドラーは自動的に検出および登録されます。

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

自動設定により以下が行われます。

1. MCPクライアントアノテーションが付与されたBeanのスキャン
2. 適切な仕様（specifications）の作成
3. それらのMCPクライアントへの登録
4. 同期と非同期の両方の実装のサポート
5. クライアント固有のハンドラーによる複数クライアントの処理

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
        # クライアント接続の設定 - 接続名がclientsの値になります
        streamable-http:
          connections:
            my-server:  # これがclientsになります
              url: http://localhost:8080
            tool-server:  # 別のclients
              url: http://localhost:8081
        stdio:
          connections:
            local-server:  # これがclientsになります
              command: /path/to/mcp-server
              args:
                - --mode=production
```

::: warning
アノテーション内の`clients`パラメータは、設定で定義された接続名と一致している必要があります。
上記の例では、有効な`clients`値は`"my-server"`、`"tool-server"`、`"local-server"`です。
:::

## MCPクライアントでの使用方法 {#_usage_with_mcp_client}

アノテーションが付与されたハンドラーは、MCPクライアントと自動的に統合されます。

```java
@Autowired
private List<McpSyncClient> mcpClients;

// クライアントはclientsパラメータに基づいて、アノテーション付きハンドラーを自動的に使用します
// 手動での登録は不要です - ハンドラーは名前によってクライアントと照合されます
```

各MCPクライアント接続に対して、一致する`clients`を持つハンドラーが自動的に登録され、対応するイベントが発生したときに呼び出されます。

## 追加リソース {#_additional_resources}

- [MCPアノテーションの概要](./index.md)
- [サーバーアノテーション](./server.md)
- [特別なパラメータ](./special-params.md)
- [MCP Client Boot Starter](../client/index.md)