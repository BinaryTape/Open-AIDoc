# MCP 유틸리티

MCP 유틸리티는 Model Context Protocol을 Spring AI 애플리케이션과 연동하기 위한 기반 지원을 제공합니다.
이러한 유틸리티를 통해 Spring AI의 도구 시스템과 MCP 서버 간에 원활한 통신이 가능해지며, 동기 및 비동기 작업을 모두 지원합니다.
주로 프로그래밍 방식으로 MCP 클라이언트 및 서버를 구성하고 상호 작용하는 데 사용됩니다.
더 간소화된 설정을 원한다면 Boot 스타터 사용을 고려해 보세요.

## ToolCallback 유틸리티 {#_toolcallback_utility}

### Tool Callback 어댑터 {#_tool_callback_adapter}

동기 및 비동기 실행을 모두 지원하여 MCP 도구를 Spring AI의 도구 인터페이스에 맞게 변환(adapt)합니다.

::: code-group

```java [Sync]
McpSyncClient mcpClient = // MCP 클라이언트 획득
Tool mcpTool = // MCP 도구 정의 획득
ToolCallback callback = new SyncMcpToolCallback(mcpClient, mcpTool);

// Spring AI 인터페이스를 통해 도구 사용
ToolDefinition definition = callback.getToolDefinition();
String result = callback.call("{\"param\": \"value\"}");
```

```java [Async]
McpAsyncClient mcpClient = // MCP 클라이언트 획득
Tool mcpTool = // MCP 도구 정의 획득
ToolCallback callback = new AsyncMcpToolCallback(mcpClient, mcpTool);

// Spring AI 인터페이스를 통해 도구 사용
ToolDefinition definition = callback.getToolDefinition();
String result = callback.call("{\"param\": \"value\"}");
```

:::

### Tool Callback 제공자 {#_tool_callback_providers}

MCP 클라이언트로부터 MCP 도구를 검색하고 제공합니다.

**Sync**

```java
McpSyncClient mcpClient = // MCP 클라이언트 획득
ToolCallbackProvider provider = new SyncMcpToolCallbackProvider(mcpClient);

// 사용 가능한 모든 도구 가져오기
ToolCallback[] tools = provider.getToolCallbacks();
```

여러 클라이언트를 사용하는 경우:

```java
List<McpSyncClient> clients = // 클라이언트 목록 획득
List<ToolCallback> callbacks = SyncMcpToolCallbackProvider.syncToolCallbacks(clients);
```

클라이언트의 하위 집합을 동적으로 선택하는 경우:

```java
@Autowired
private List<McpSyncClient> mcpSyncClients;

public ToolCallbackProvider buildProvider(Set<String> allowedServerNames) {
    // server.name()으로 필터링
    List<McpSyncClient> selected = mcpSyncClients.stream()
        .filter(c -> allowedServerNames.contains(c.getServerInfo().name()))
        .toList();

    return new SyncMcpToolCallbackProvider(selected);
}

```

**Async**

```java
McpAsyncClient mcpClient = // MCP 클라이언트 획득
ToolCallbackProvider provider = new AsyncMcpToolCallbackProvider(mcpClient);

// 사용 가능한 모든 도구 가져오기
ToolCallback[] tools = provider.getToolCallbacks();
```

여러 클라이언트를 사용하는 경우:

```java
List<McpAsyncClient> clients = // 클라이언트 목록 획득
Flux<ToolCallback> callbacks = AsyncMcpToolCallbackProvider.asyncToolCallbacks(clients);
```

## McpToolUtils {#_mcptoolutils}

### ToolCallback을 ToolSpecification으로 변환 {#_toolcallbacks_to_toolspecifications}

Spring AI 도구 콜백을 MCP 도구 사양(Tool Specification)으로 변환:

**Sync**

```java
List<ToolCallback> toolCallbacks = // 도구 콜백 획득
List<SyncToolSpecifications> syncToolSpecs = McpToolUtils.toSyncToolSpecifications(toolCallbacks);
```

그런 다음 `McpServer.SyncSpecification`을 사용하여 도구 사양을 등록할 수 있습니다:

```java
McpServer.SyncSpecification syncSpec = ...
syncSpec.tools(syncToolSpecs);
```

**Async**

```java
List<ToolCallback> toolCallbacks = // 도구 콜백 획득
List<AsyncToolSpecification> asyncToolSpecifications = McpToolUtils.toAsyncToolSpecifications(toolCallbacks);
```

그런 다음 `McpServer.AsyncSpecification`을 사용하여 도구 사양을 등록할 수 있습니다:

```java
McpServer.AsyncSpecification asyncSpec = ...
asyncSpec.tools(asyncToolSpecifications);
```

### MCP Client에서 ToolCallback 가져오기 {#_mcp_clients_to_toolcallbacks}

MCP 클라이언트에서 도구 콜백 가져오기

::: code-group

```java [Sync]
List<McpSyncClient> syncClients = // 동기 클라이언트 획득
List<ToolCallback> syncCallbacks = McpToolUtils.getToolCallbacksFromSyncClients(syncClients);
```

```java [Async]
List<McpAsyncClient> asyncClients = // 비동기 클라이언트 획득
List<ToolCallback> asyncCallbacks = McpToolUtils.getToolCallbacksFromAsyncClients(asyncClients);
```

:::

## 네이티브 이미지 지원 {#_native_image_support}

`McpHints` 클래스는 MCP 스키마 클래스에 대한 GraalVM 네이티브 이미지 힌트를 제공합니다.
이 클래스는 네이티브 이미지를 빌드할 때 MCP 스키마 클래스에 필요한 모든 리플렉션 힌트를 자동으로 등록합니다.