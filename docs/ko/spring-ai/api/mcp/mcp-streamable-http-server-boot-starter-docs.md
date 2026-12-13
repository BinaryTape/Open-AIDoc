# Streamable-HTTP MCP 서버

## Streamable-HTTP MCP 서버 {#_streamable_http_mcp_servers}

[Streamable HTTP 트랜스포트](https://modelcontextprotocol.io/specification/2025-06-18/basic/transports#streamable-http)를 사용하면 MCP 서버가 독립적인 프로세스로 동작하여 HTTP POST 및 GET 요청을 통해 여러 클라이언트 연결을 처리할 수 있으며, 다중 서버 메시지를 위한 선택적 Server-Sent Events (SSE) 스트리밍을 지원합니다. 이는 기존의 SSE 트랜스포트를 대체합니다.

사양 버전 [2025-03-26](https://modelcontextprotocol.io/specification/2025-03-26)에서 도입된 이 서버들은 툴, 리소스 또는 프롬프트의 동적 변경 사항을 클라이언트에 알려야 하는 애플리케이션에 이상적입니다.

::: tip
`spring.ai.mcp.server.protocol=STREAMABLE` 프로퍼티를 설정하세요.
:::

::: tip
Streamable-HTTP 서버에 연결하려면 [Streamable-HTTP 클라이언트](./mcp-client-boot-starter-docs.md#_streamable_http_transport_properties)를 사용하세요.
:::

### Streamable-HTTP WebMVC 서버 {#_streamable_http_webmvc_server}

`spring-ai-starter-mcp-server-webmvc` 의존성을 사용합니다:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server-webmvc</artifactId>
</dependency>
```

그리고 `spring.ai.mcp.server.protocol` 프로퍼티를 `STREAMABLE`로 설정합니다.

- Spring MVC Streamable 트랜스포트를 통한 완전한 MCP 서버 기능 제공
- 툴(tools), 리소스(resources), 프롬프트(prompts), 완성(completion), 로깅(logging), 진행률(progression), 핑(ping), 루트 변경(root-changes) 기능 지원
- 지속적인 연결(Persistent connection) 관리

### Streamable-HTTP WebFlux 서버 {#_streamable_http_webflux_server}

`spring-ai-starter-mcp-server-webflux` 의존성을 사용합니다:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server-webflux</artifactId>
</dependency>
```

그리고 `spring.ai.mcp.server.protocol` 프로퍼티를 `STREAMABLE`로 설정합니다.

- WebFlux Streamable 트랜스포트를 통한 리액티브 MCP 서버
- 툴(tools), 리소스(resources), 프롬프트(prompts), 완성(completion), 로깅(logging), 진행률(progression), 핑(ping), 루트 변경(root-changes) 기능 지원
- 넌블로킹(Non-blocking) 방식의 지속적인 연결 관리

## 구성 프로퍼티 {#_configuration_properties}

### 공통 프로퍼티 {#_common_properties}

모든 공통 프로퍼티에는 `spring.ai.mcp.server` 접두사가 붙습니다:

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| `enabled` | Streamable MCP 서버 활성화/비활성화 | `true` |
| `protocol` | MCP 서버 프로토콜 | Streamable 서버를 활성화하려면 반드시 `STREAMABLE`로 설정해야 함 |
| `tool-callback-converter` | Spring AI ToolCallback을 MCP Tool 사양으로 변환 활성화/비활성화 | `true` |
| `name` | 식별용 서버 이름 | `mcp-server` |
| `version` | 서버 버전 | `1.0.0` |
| `instructions` | 클라이언트 상호작용을 위한 선택적 지침 | `null` |
| `type` | 서버 타입 (SYNC/ASYNC) | `SYNC` |
| `capabilities.resource` | 리소스 기능 활성화/비활성화 | `true` |
| `capabilities.tool` | 툴 기능 활성화/비활성화 | `true` |
| `capabilities.prompt` | 프롬프트 기능 활성화/비활성화 | `true` |
| `capabilities.completion` | 완성 기능 활성화/비활성화 | `true` |
| `resource-change-notification` | 리소스 변경 알림 활성화 | `true` |
| `prompt-change-notification` | 프롬프트 변경 알림 활성화 | `true` |
| `tool-change-notification` | 툴 변경 알림 활성화 | `true` |
| `expose-mcp-client-tools` | 다운스트림 MCP 툴(MCP 클라이언트가 제공)을 이 MCP 서버의 툴로 재노출할지 여부 | `false` |
| `tool-response-mime-type` | 툴 이름별 응답 MIME 타입 | `-` |
| `request-timeout` | 요청 제한 시간(timeout) 기간 | `20 seconds` |

### MCP 애너테이션 프로퍼티 {#_mcp_annotations_properties}

MCP 서버 애너테이션은 Java 애너테이션을 사용하여 MCP 서버 핸들러를 구현하는 선언적 방식을 제공합니다.

서버 mcp-annotations 프로퍼티에는 `spring.ai.mcp.server.annotation-scanner` 접두사가 붙습니다:

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| `enabled` | MCP 서버 애너테이션 자동 스캔 활성화/비활성화 | `true` |

### Streamable-HTTP 프로퍼티 {#_streamable_http_properties}

모든 streamable-HTTP 프로퍼티에는 `spring.ai.mcp.server.streamable-http` 접두사가 붙습니다:

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| `mcp-endpoint` | 커스텀 MCP 엔드포인트 경로 | `/mcp` |
| `keep-alive-interval` | 연결 keep-alive 간격 | `null` (비활성화) |
| `disallow-delete` | DELETE 작업 비허용 여부 | `false` |

## 특징 및 기능 {#_features_and_capabilities}

MCP 서버는 개별적으로 활성화하거나 비활성화할 수 있는 네 가지 주요 기능(Capability) 타입을 지원합니다:

- ***Tools (툴)*** - `spring.ai.mcp.server.capabilities.tool=true|false`로 툴 기능 활성화/비활성화
- ***Resources (리소스)*** - `spring.ai.mcp.server.capabilities.resource=true|false`로 리소스 기능 활성화/비활성화
- ***Prompts (프롬프트)*** - `spring.ai.mcp.server.capabilities.prompt=true|false`로 프롬프트 기능 활성화/비활성화
- ***Completions (완성)*** - `spring.ai.mcp.server.capabilities.completion=true|false`로 완성 기능 활성화/비활성화

모든 기능은 기본적으로 활성화되어 있습니다. 기능을 비활성화하면 서버가 해당 기능을 등록하고 클라이언트에 노출하지 않습니다.

MCP Server Boot Starter를 사용하면 서버가 클라이언트에 툴, 리소스, 프롬프트를 노출할 수 있습니다.
Spring 빈으로 등록된 커스텀 기능 핸들러는 서버 타입에 따라 동기/비동기 사양으로 자동 변환됩니다:

### [Tools](https://modelcontextprotocol.io/specification/2025-03-26/server/tools) {#_toolshttpsmodelcontextprotocol_iospecification2025_03_26servertools}

서버가 언어 모델에서 호출할 수 있는 툴을 노출할 수 있도록 합니다. MCP Server Boot Starter는 다음을 제공합니다:

- 변경 알림 지원
- 서버 타입에 따라 [Spring AI Tools](../tools.md)를 동기/비동기 사양으로 자동 변환
- Spring 빈을 통한 자동 툴 사양 구성:

```java
@Bean
public ToolCallbackProvider myTools(...) {
    List<ToolCallback> tools = ...
    return ToolCallbackProvider.from(tools);
}
```

또는 저수준(low-level) API 사용:

```java
@Bean
public List<McpServerFeatures.SyncToolSpecification> myTools(...) {
    List<McpServerFeatures.SyncToolSpecification> tools = ...
    return tools;
}
```

자동 구성(auto-configuration)은 다음 항목의 모든 툴 콜백을 자동으로 감지하고 등록합니다:

- 개별 `ToolCallback` 빈
- `ToolCallback` 빈 목록
- `ToolCallbackProvider` 빈

툴은 이름을 기준으로 중복이 제거되며, 각 툴 이름의 첫 번째 항목이 사용됩니다.

::: tip
`tool-callback-converter`를 `false`로 설정하여 모든 툴 콜백의 자동 감지 및 등록을 비활성화할 수 있습니다.
:::

#### 툴 컨텍스트 지원 {#_tool_context_support}

[ToolContext](../tools.md#tool-context)가 지원되므로 툴 호출에 컨텍스트 정보를 전달할 수 있습니다. 여기에는 `exchange` 키 아래에 `McpSyncServerExchange` 인스턴스가 포함되어 있으며, `McpToolUtils.getMcpExchange(toolContext)`를 통해 접근할 수 있습니다. `exchange.loggingNotification(…)` 및 `exchange.createMessage(…)`를 보여주는 [예제](https://github.com/spring-projects/spring-ai-examples/blob/3fab8483b8deddc241b1e16b8b049616604b7767/model-context-protocol/sampling/mcp-weather-webmvc-server/src/main/java/org/springframework/ai/mcp/sample/server/WeatherService.java#L59-L126)를 참고하세요.

### [Resources](https://modelcontextprotocol.io/specification/2025-03-26/server/resources/) {#_resourceshttpsmodelcontextprotocol_iospecification2025_03_26serverresources}

서버가 클라이언트에 리소스를 노출할 수 있는 표준화된 방법을 제공합니다.

- 정적 및 동적 리소스 사양
- 선택적 변경 알림
- 리소스 템플릿 지원
- 동기/비동기 리소스 사양 간의 자동 변환
- Spring 빈을 통한 자동 리소스 사양 구성:

```java
@Bean
public List<McpServerFeatures.SyncResourceSpecification> myResources(...) {
    var systemInfoResource = McpSchema.Resource.builder(...);
    var resourceSpecification = new McpServerFeatures.SyncResourceSpecification(systemInfoResource, (exchange, request) -> {
        try {
            var systemInfo = Map.of(...);
            String jsonContent = new JsonMapper().writeValueAsString(systemInfo);
            return McpSchema.ReadResourceResult.builder(
                    List.of(McpSchema.TextResourceContents.builder(request.uri(), jsonContent).mimeType("application/json").build())).build();
        }
        catch (Exception e) {
            throw new RuntimeException("Failed to generate system info", e);
        }
    });

    return List.of(resourceSpecification);
}
```

### [Prompts](https://modelcontextprotocol.io/specification/2025-03-26/server/prompts/) {#_promptshttpsmodelcontextprotocol_iospecification2025_03_26serverprompts}

서버가 클라이언트에 프롬프트 템플릿을 노출할 수 있는 표준화된 방법을 제공합니다.

- 변경 알림 지원
- 템플릿 버전 관리
- 동기/비동기 프롬프트 사양 간의 자동 변환
- Spring 빈을 통한 자동 프롬프트 사양 구성:

```java
@Bean
public List<McpServerFeatures.SyncPromptSpecification> myPrompts() {
    var prompt = McpSchema.Prompt.builder("greeting").description("A friendly greeting prompt")
        .arguments(List.of(McpSchema.PromptArgument.builder("name").title("The name to greet").required(true).build())).build();

    var promptSpecification = new McpServerFeatures.SyncPromptSpecification(prompt, (exchange, getPromptRequest) -> {
        String nameArgument = (String) getPromptRequest.arguments().get("name");
        if (nameArgument == null) { nameArgument = "friend"; }
        var userMessage = PromptMessage.builder(Role.USER, TextContent.builder("Hello " + nameArgument + "! How can I assist you today?").build()).build();
        return GetPromptResult.builder(List.of(userMessage)).description("A personalized greeting message").build();
    });

    return List.of(promptSpecification);
}
```

### [Completions](https://modelcontextprotocol.io/specification/2025-03-26/server/utilities/completion/) {#_completionshttpsmodelcontextprotocol_iospecification2025_03_26serverutilitiescompletion}

서버가 클라이언트에 완성(completion) 기능을 노출할 수 있는 표준화된 방법을 제공합니다.

- 동기 및 비동기 완성 사양 모두 지원
- Spring 빈을 통한 자동 등록:

```java
@Bean
public List<McpServerFeatures.SyncCompletionSpecification> myCompletions() {
    var completion = new McpServerFeatures.SyncCompletionSpecification(
        McpSchema.PromptReference.builder( "code-completion").title("Provides code completion suggestions").build(),
        (exchange, request) -> {
            // 완성 제안을 반환하는 구현
            return new McpSchema.CompleteResult(List.of("python", "pytorch", "pyside"), 10, true);
        }
    );

    return List.of(completion);
}
```

### [Logging](https://modelcontextprotocol.io/specification/2025-03-26/server/utilities/logging/) {#_logginghttpsmodelcontextprotocol_iospecification2025_03_26serverutilitieslogging}

서버가 클라이언트에 구조화된 로그 메시지를 전송할 수 있는 표준화된 방법을 제공합니다.
툴, 리소스, 프롬프트 또는 완성 호출 핸들러 내부에서 제공되는 `McpSyncServerExchange`/`McpAsyncServerExchange` `exchange` 객체를 사용하여 로깅 메시지를 전송합니다:

```java
(exchange, request) -> {
        exchange.loggingNotification(LoggingMessageNotification.builder(LoggingLevel.INFO, "This is a test log message")
            .logger("test-logger")
            .build());
}
```

MCP 클라이언트에서는 이러한 메시지를 처리하기 위해 [로깅 컨슈머](./mcp-client-boot-starter-docs.md#_customization_types)를 등록할 수 있습니다:

```java
mcpClientSpec.loggingConsumer((McpSchema.LoggingMessageNotification log) -> {
    // 로그 메시지 처리
});
```

### [Progress](https://modelcontextprotocol.io/specification/2025-03-26/basic/utilities/progress) {#_progresshttpsmodelcontextprotocol_iospecification2025_03_26basicutilitiesprogress}

서버가 클라이언트에 진행률 업데이트를 전송할 수 있는 표준화된 방법을 제공합니다.
툴, 리소스, 프롬프트 또는 완성 호출 핸들러 내부에서 제공되는 `McpSyncServerExchange`/`McpAsyncServerExchange` `exchange` 객체를 사용하여 진행률 알림을 전송합니다:

```java
(exchange, request) -> {
        exchange.progressNotification(ProgressNotification.builder("test-progress-token", 0.25)
            .total(1.0)
            .message("tool call in progress")
            .build());
}
```

MCP 클라이언트는 진행률 알림을 수신하고 그에 따라 UI를 업데이트할 수 있습니다.
이를 위해 진행률 컨슈머를 등록해야 합니다.

```java
mcpClientSpec.progressConsumer((McpSchema.ProgressNotification progress) -> {
    // 진행률 알림 처리
});
```

### [Root List Changes](https://modelcontextprotocol.io/specification/2025-03-26/client/roots#root-list-changes) {#_root_list_changeshttpsmodelcontextprotocol_iospecification2025_03_26clientrootsroot_list_changes}

루트(roots)가 변경되면 `listChanged`를 지원하는 클라이언트가 루트 변경 알림을 보냅니다.

- 루트 변경 모니터링 지원
- 리액티브 애플리케이션을 위한 비동기 컨슈머로 자동 변환
- Spring 빈을 통한 선택적 등록

```java
@Bean
public BiConsumer<McpSyncServerExchange, List<McpSchema.Root>> rootsChangeHandler() {
    return (exchange, roots) -> {
        logger.info("Registering root resources: {}", roots);
    };
}
```

### [Ping](https://modelcontextprotocol.io/specification/2025-03-26/basic/utilities/ping/) {#_pinghttpsmodelcontextprotocol_iospecification2025_03_26basicutilitiesping}

서버가 클라이언트의 활성 상태 여부를 확인하기 위한 핑(Ping) 메커니즘입니다.
툴, 리소스, 프롬프트 또는 완성 호출 핸들러 내부에서 제공되는 `McpSyncServerExchange`/`McpAsyncServerExchange` `exchange` 객체를 사용하여 핑 메시지를 전송합니다:

```java
(exchange, request) -> {
        exchange.ping();
}
```

### Keep Alive {#_keep_alive}

서버는 선택적으로 연결된 클라이언트에 주기적으로 핑을 전송하여 연결 상태를 확인할 수 있습니다.

기본적으로 keep-alive는 비활성화되어 있습니다.
keep-alive를 활성화하려면 구성에서 `keep-alive-interval` 프로퍼티를 설정하세요:

```yaml
spring:
  ai:
    mcp:
      server:
        streamable-http:
          keep-alive-interval: 30s
```

::: info
현재 streamable-http 서버의 경우, keep-alive 메커니즘은 [서버로부터 메시지 수신 (SSE)](https://modelcontextprotocol.io/specification/2025-03-26/basic/transports#listening-for-messages-from-the-server) 연결에 대해서만 사용 가능합니다.
:::

## 사용 예제 {#_usage_examples}

### Streamable HTTP 서버 구성 {#_streamable_http_server_configuration}

```yaml
# spring-ai-starter-mcp-server-streamable-webmvc 사용 시
spring:
  ai:
    mcp:
      server:
        protocol: STREAMABLE
        name: streamable-mcp-server
        version: 1.0.0
        type: SYNC
        instructions: "This streamable server provides real-time notifications"
        resource-change-notification: true
        tool-change-notification: true
        prompt-change-notification: true
        streamable-http:
          mcp-endpoint: /api/mcp
          keep-alive-interval: 30s
```

### MCP 서버를 포함한 Spring Boot 애플리케이션 생성 {#_creating_a_spring_boot_application_with_mcp_server}

```java
@Service
public class WeatherService {

    @Tool(description = "Get weather information by city name")
    public String getWeather(String cityName) {
        // 구현
    }
}

@SpringBootApplication
public class McpServerApplication {

    private static final Logger logger = LoggerFactory.getLogger(McpServerApplication.class);

    public static void main(String[] args) {
        SpringApplication.run(McpServerApplication.class, args);
    }

	@Bean
	public ToolCallbackProvider weatherTools(WeatherService weatherService) {
		return MethodToolCallbackProvider.builder().toolObjects(weatherService).build();
	}
}
```

자동 구성은 툴 콜백을 MCP 툴로 자동 등록합니다.
ToolCallback을 생성하는 빈을 여러 개 둘 수 있으며, 자동 구성이 이를 병합합니다.