# Streamable-HTTP MCP 서버

[Streamable HTTP 트랜스포트(Streamable HTTP transport)](https://modelcontextprotocol.io/specification/2025-06-18/basic/transports#streamable-http)를 사용하면 MCP 서버가 HTTP POST 및 GET 요청을 사용하여 다중 클라이언트 연결을 처리할 수 있는 독립 프로세스로 작동할 수 있으며, 다중 서버 메시지에 대해 선택적으로 SSE(Server-Sent Events) 스트리밍을 지원합니다.
이는 기존의 SSE 트랜스포트를 대체합니다.

스펙 버전 [2025-03-26](https://modelcontextprotocol.io/specification/2025-03-26)에서 도입된 이 서버는 도구, 리소스 또는 프롬프트의 동적 변경 사항을 클라이언트에 알려야 하는 애플리케이션에 이상적입니다.

::: warning
`spring.ai.mcp.server.protocol=STREAMABLE`을 명시적으로 설정하세요.
이 프로퍼티가 설정되지 않은 경우, WebMVC 및 WebFlux 스타터는 사용이 중단(deprecated)된 SSE 트랜스포트를 선택합니다.
:::

::: tip
Streamable-HTTP 서버에 연결하려면 [Streamable-HTTP 클라이언트](../client/transports.md#_streamable_http_transport_properties)를 사용하세요.
:::

## Streamable-HTTP WebMVC 서버 {#_streamable_http_webmvc_server}

`spring-ai-starter-mcp-server-webmvc` 의존성을 사용합니다:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server-webmvc</artifactId>
</dependency>
```

그리고 `spring.ai.mcp.server.protocol` 프로퍼티를 `STREAMABLE`로 설정하세요.

- Spring MVC Streamable 트랜스포트를 통한 완전한 MCP 서버 기능 제공
- 도구(tools), 리소스(resources), 프롬프트(prompts), 완성(completion), 로깅(logging), 진행률(progression), 핑(ping), 루트 변경(root-changes) 기능 지원
- 영구 연결(Persistent connection) 관리

## Streamable-HTTP WebFlux 서버 {#_streamable_http_webflux_server}

`spring-ai-starter-mcp-server-webflux` 의존성을 사용합니다:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server-webflux</artifactId>
</dependency>
```

그리고 `spring.ai.mcp.server.protocol` 프로퍼티를 `STREAMABLE`로 설정하세요.

- WebFlux Streamable 트랜스포트를 사용하는 반응형(Reactive) MCP 서버
- 도구(tools), 리소스(resources), 프롬프트(prompts), 완성(completion), 로깅(logging), 진행률(progression), 핑(ping), 루트 변경(root-changes) 기능 지원
- 비차단(Non-blocking), 영구 연결(Persistent connection) 관리

## 구성 프로퍼티 {#_configuration_properties}

### 공통 프로퍼티 {#_common_properties}

모든 공통 프로퍼티는 `spring.ai.mcp.server`를 접두사로 가집니다:

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| `enabled` | 스트리밍 가능한 MCP 서버 활성화/비활성화 | `true` |
| `protocol` | MCP 서버 프로토콜 | 스트리밍 가능한 서버를 활성화하려면 반드시 `STREAMABLE`로 설정해야 함. 설정하지 않으면 사용이 중단된 SSE 트랜스포트가 선택됨 |
| `tool-callback-converter` | Spring AI ToolCallback을 MCP Tool 스펙으로 변환 활성화/비활성화 | `true` |
| `name` | 식별을 위한 서버 이름 | `mcp-server` |
| `version` | 서버 버전 | `1.0.0` |
| `instructions` | 클라이언트 상호작용을 위한 선택적 지침 | `null` |
| `type` | 서버 타입 (SYNC/ASYNC) | `SYNC` |
| `capabilities.resource` | 리소스 기능 활성화/비활성화 | `true` |
| `capabilities.tool` | 도구 기능 활성화/비활성화 | `true` |
| `capabilities.prompt` | 프롬프트 기능 활성화/비활성화 | `true` |
| `capabilities.completion` | 완성 기능 활성화/비활성화 | `true` |
| `resource-change-notification` | 리소스 변경 알림 활성화 | `true` |
| `prompt-change-notification` | 프롬프트 변경 알림 활성화 | `true` |
| `tool-change-notification` | 도구 변경 알림 활성화 | `true` |
| `expose-mcp-client-tools` | 다운스트림 MCP 도구(MCP 클라이언트가 제공)를 이 MCP 서버의 도구로 다시 노출할지 여부 | `false` |
| `tool-response-mime-type` | 도구 이름별 응답 MIME 타입 | `-` |
| `request-timeout` | 요청 타임아웃 지속 시간 | `20 seconds` |

### MCP 애너테이션 프로퍼티 {#_mcp_annotations_properties}

MCP 서버 애너테이션은 Java 애너테이션을 사용하여 MCP 서버 핸들러를 구현하는 선언적 방법을 제공합니다.

서버 mcp-annotations 프로퍼티는 `spring.ai.mcp.server.annotation-scanner`를 접두사로 가집니다:

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| `enabled` | MCP 서버 애너테이션 자동 스캔 활성화/비활성화 | `true` |

### Streamable-HTTP 프로퍼티 {#_streamable_http_properties}

모든 streamable-HTTP 프로퍼티는 `spring.ai.mcp.server.streamable-http`를 접두사로 가집니다:

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| `mcp-endpoint` | 커스텀 MCP 엔드포인트 경로 | `/mcp` |
| `keep-alive-interval` | 연결 keep-alive 주기 | `null` (비활성화) |
| `disallow-delete` | 삭제 작업 허용 안 함 | `false` |
| `max-sessions` | 동시 세션의 최대 수. 이 제한을 초과하는 초기화 요청은 HTTP 503으로 거부됨 | `10000` |
| `session-idle-timeout` | 세션이 축출되기까지의 유휴 시간. 유휴 세션 축출을 비활성화하려면 `0`으로 설정 | `30m` (`keep-alive-interval`이 `30m` 이상인 경우 해당 값의 2배) |

## 기능 및 역량(Features and Capabilities) {#_features_and_capabilities}

MCP 서버는 개별적으로 활성화하거나 비활성화할 수 있는 네 가지 주요 역량(capability) 유형을 지원합니다:

- ***도구(Tools)*** - `spring.ai.mcp.server.capabilities.tool=true|false`로 도구 기능을 활성화/비활성화
- ***리소스(Resources)*** - `spring.ai.mcp.server.capabilities.resource=true|false`로 리소스 기능을 활성화/비활성화
- ***프롬프트(Prompts)*** - `spring.ai.mcp.server.capabilities.prompt=true|false`로 프롬프트 기능을 활성화/비활성화
- ***완성(Completions)*** - `spring.ai.mcp.server.capabilities.completion=true|false`로 완성 기능을 활성화/비활성화

모든 역량은 기본적으로 활성화되어 있습니다.
역량을 비활성화하면 서버가 해당 기능을 클라이언트에 등록하고 노출하지 않습니다.

MCP Server Boot Starter를 사용하면 서버가 도구, 리소스 및 프롬프트를 클라이언트에 노출할 수 있습니다.
Spring 빈으로 등록된 커스텀 역량 핸들러를 서버 유형에 따라 동기/비동기 사양으로 자동 변환합니다:

### [도구(Tools)](https://modelcontextprotocol.io/specification/2025-03-26/server/tools) {#_toolshttpsmodelcontextprotocol_iospecification2025_03_26servertools}

서버가 언어 모델에서 호출할 수 있는 도구를 노출할 수 있도록 합니다.
MCP Server Boot Starter는 다음을 제공합니다:

- 변경 알림 지원
- [Spring AI 도구](../../tools/index.md)가 서버 타입에 따라 동기/비동기 사양으로 자동 변환됨
- Spring 빈을 통한 자동 도구 명세:

```java
@Bean
public ToolCallbackProvider myTools(...) {
    List<ToolCallback> tools = ...
    return ToolCallbackProvider.from(tools);
}
```

또는 하위 레벨 API 사용:

```java
@Bean
public List<McpServerFeatures.SyncToolSpecification> myTools(...) {
    List<McpServerFeatures.SyncToolSpecification> tools = ...
    return tools;
}
```

자동 구성(auto-configuration)은 다음으로부터 모든 도구 콜백을 자동으로 감지하고 등록합니다:

- 개별 `ToolCallback` 빈
- `ToolCallback` 빈 목록
- `ToolCallbackProvider` 빈

도구는 이름을 기준으로 중복이 제거되며, 각 도구 이름의 첫 번째 발생 항목이 사용됩니다.

::: tip
`tool-callback-converter`를 `false`로 설정하여 모든 도구 콜백의 자동 감지 및 등록을 비활성화할 수 있습니다.
:::

#### 도구 컨텍스트 지원 {#_tool_context_support}

[ToolContext](../../tools/reference.md#tool-context)가 지원되어 컨텍스트 정보를 도구 호출에 전달할 수 있습니다.
여기에는 `exchange` 키 아래에 `McpSyncServerExchange` 인스턴스가 포함되어 있으며, `McpToolUtils.getMcpExchange(toolContext)`를 통해 액세스할 수 있습니다.
`exchange.loggingNotification(…)` 및 `exchange.createMessage(…)`를 보여주는 [이 예제](https://github.com/spring-projects/spring-ai-examples/blob/3fab8483b8deddc241b1e16b8b049616604b7767/model-context-protocol/sampling/mcp-weather-webmvc-server/src/main/java/org/springframework/ai/mcp/sample/server/WeatherService.java#L59-L126)를 참조하세요.

### [리소스(Resources)](https://modelcontextprotocol.io/specification/2025-03-26/server/resources/) {#_resourceshttpsmodelcontextprotocol_iospecification2025_03_26serverresources}

서버가 클라이언트에 리소스를 노출할 수 있는 표준화된 방법을 제공합니다.

- 정적 및 동적 리소스 명세
- 선택적 변경 알림
- 리소스 템플릿 지원
- 동기/비동기 리소스 명세 간 자동 변환
- Spring 빈을 통한 자동 리소스 명세:

```java
@Bean
public List<McpServerFeatures.SyncResourceSpecification> myResources(...) {
    var systemInfoResource = McpSchema.Resource.builder(...).build();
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

### [프롬프트(Prompts)](https://modelcontextprotocol.io/specification/2025-03-26/server/prompts/) {#_promptshttpsmodelcontextprotocol_iospecification2025_03_26serverprompts}

서버가 클라이언트에 프롬프트 템플릿을 노출할 수 있는 표준화된 방법을 제공합니다.

- 변경 알림 지원
- 템플릿 버전 관리
- 동기/비동기 프롬프트 명세 간 자동 변환
- Spring 빈을 통한 자동 프롬프트 명세:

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

### [완성(Completions)](https://modelcontextprotocol.io/specification/2025-03-26/server/utilities/completion/) {#_completionshttpsmodelcontextprotocol_iospecification2025_03_26serverutilitiescompletion}

서버가 완성(completion) 기능을 클라이언트에 노출할 수 있는 표준화된 방법을 제공합니다.

- 동기 및 비동기 완성 명세 모두 지원
- Spring 빈을 통한 자동 등록:

```java
@Bean
public List<McpServerFeatures.SyncCompletionSpecification> myCompletions() {
    var completion = new McpServerFeatures.SyncCompletionSpecification(
        McpSchema.PromptReference.builder( "code-completion").title("Provides code completion suggestions").build(),
        (exchange, request) -> {
            // 완성 제안을 반환하는 구현
            return new McpSchema.CompleteResult(
                new McpSchema.CompleteResult.CompleteCompletion(List.of("python", "pytorch", "pyside"), 10, true));
        }
    );

    return List.of(completion);
}
```

### [로깅(Logging)](https://modelcontextprotocol.io/specification/2025-03-26/server/utilities/logging/) {#_logginghttpsmodelcontextprotocol_iospecification2025_03_26serverutilitieslogging}

서버가 클라이언트에 구조화된 로그 메시지를 전송할 수 있는 표준화된 방법을 제공합니다.
도구, 리소스, 프롬프트 또는 완성 호출 핸들러 내에서 제공된 `McpSyncServerExchange`/`McpAsyncServerExchange` `exchange` 객체를 사용하여 로깅 메시지를 전송합니다:

```java
(exchange, request) -> {
        exchange.loggingNotification(LoggingMessageNotification.builder(LoggingLevel.INFO, "This is a test log message")
            .logger("test-logger")
            .build());
}
```

MCP 클라이언트에서는 이러한 메시지를 처리하기 위해 [로깅 컨슈머(logging consumers)](../../api/mcp/mcp-client-boot-starter-docs.md#_customization_types)를 등록할 수 있습니다:

```java
mcpClientSpec.loggingConsumer((McpSchema.LoggingMessageNotification log) -> {
    // 로그 메시지 처리
});
```

### [진행률(Progress)](https://modelcontextprotocol.io/specification/2025-03-26/basic/utilities/progress) {#_progresshttpsmodelcontextprotocol_iospecification2025_03_26basicutilitiesprogress}

서버가 클라이언트에 진행 상황 업데이트를 전송할 수 있는 표준화된 방법을 제공합니다.
도구, 리소스, 프롬프트 또는 완성 호출 핸들러 내에서 제공된 `McpSyncServerExchange`/`McpAsyncServerExchange` `exchange` 객체를 사용하여 진행 알림을 전송합니다:

```java
(exchange, request) -> {
        exchange.progressNotification(ProgressNotification.builder("test-progress-token", 0.25)
            .total(1.0)
            .message("tool call in progress")
            .build());
}
```

MCP 클라이언트는 진행 알림을 수신하고 그에 따라 UI를 업데이트할 수 있습니다.
이를 위해 진행률 컨슈머(progress consumer)를 등록해야 합니다.

```java
mcpClientSpec.progressConsumer((McpSchema.ProgressNotification progress) -> {
    // 진행 알림 처리
});
```

### [루트 목록 변경(Root List Changes)](https://modelcontextprotocol.io/specification/2025-03-26/client/roots#root-list-changes) {#_root_list_changeshttpsmodelcontextprotocol_iospecification2025_03_26clientrootsroot_list_changes}

루트가 변경되면 `listChanged`를 지원하는 클라이언트가 루트 변경 알림을 전송합니다.

- 루트 변경 모니터링 지원
- 반응형 애플리케이션을 위한 비동기 컨슈머로 자동 변환
- Spring 빈을 통한 선택적 등록

```java
@Bean
public BiConsumer<McpSyncServerExchange, List<McpSchema.Root>> rootsChangeHandler() {
    return (exchange, roots) -> {
        logger.info("Registering root resources: {}", roots);
    };
}
```

### [핑(Ping)](https://modelcontextprotocol.io/specification/2025-03-26/basic/utilities/ping/) {#_pinghttpsmodelcontextprotocol_iospecification2025_03_26basicutilitiesping}

서버가 클라이언트의 활성 상태를 확인하기 위한 핑 메커니즘입니다.
도구, 리소스, 프롬프트 또는 완성 호출 핸들러 내에서 제공된 `McpSyncServerExchange`/`McpAsyncServerExchange` `exchange` 객체를 사용하여 핑 메시지를 전송합니다:

```java
(exchange, request) -> {
        exchange.ping();
}
```

### Keep Alive {#_keep_alive}

서버는 연결 상태를 확인하기 위해 연결된 클라이언트에 선택적으로 주기적인 핑을 보낼 수 있습니다.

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
현재 streamable-http 서버의 경우 keep-alive 메커니즘은 [서버로부터 메시지 수신 (SSE)](https://modelcontextprotocol.io/specification/2025-03-26/basic/transports#listening-for-messages-from-the-server) 연결에 대해서만 사용할 수 있습니다.
:::

### 세션 제한(Session Limits) {#_session_limits}

성공적인 모든 `initialize` 요청은 클라이언트가 `DELETE` 요청을 보내거나 세션이 축출될 때까지 유지되는 서버 측 세션을 생성합니다.
서버는 `max-sessions`로 동시 세션 수를 제한하며, `session-idle-timeout` 동안 요청을 받지 못한 세션을 축출합니다.
세션으로 확인되는 모든 `GET`, `POST` 또는 `DELETE` 요청은 활동으로 간주됩니다.
타임아웃보다 오래 세션을 유휴 상태로 유지한 클라이언트는 HTTP 404를 수신하며 새 세션을 초기화해야 합니다.

```yaml
spring:
  ai:
    mcp:
      server:
        streamable-http:
          max-sessions: 5000
          session-idle-timeout: 10m
```

`keep-alive-interval`이 설정된 경우 `session-idle-timeout`은 이보다 커야 하며, 그렇지 않으면 애플리케이션 시작에 실패합니다.
유휴 세션 축출이 비활성화된 경우 세션은 클라이언트가 `DELETE` 요청을 보낼 때만 해제되므로, 방치된 세션은 `max-sessions`에 도달할 때까지 영구적으로 슬롯을 차지합니다.

이 제한은 프로퍼티 적용 후에 실행되는 [트랜스포트 커스터마이저(transport customizer)](./index.md#_customizing_the_server_and_the_transport)를 통해서도 설정할 수 있습니다:

```java
@Bean
McpServerCustomizer<WebMvcStreamableServerTransportProvider.Builder> sessionLimits() {
    return builder -> builder
        .maxSessions(1_000)
        .sessionIdleTimeout(Duration.ofMinutes(30));
}
```

WebFlux의 경우 동일한 메서드를 가진 `WebFluxStreamableServerTransportProvider.Builder`를 커스터마이즈합니다.

::: info
`max-sessions` 및 `session-idle-timeout` 기본값은 Spring AI MCP 서버 스타터에 의해서만 적용됩니다.
자동 구성된 빈을 교체하는 등의 이유로 `WebMvcStreamableServerTransportProvider` 또는 `WebFluxStreamableServerTransportProvider`를 직접 빌드하는 경우 빌더 기본값이 적용되어 유휴 축출이 비활성화되고 `maxSessions`는 `100000`이 됩니다.
빌더를 사용할 때는 두 값을 명시적으로 설정하세요.
:::

::: warning
이러한 제한은 방치된 세션의 영향을 줄여주지만, 인증이나 속도 제한(rate limiting)을 대체할 수는 없습니다.
신뢰할 수 없는 클라이언트가 접근할 수 있는 MCP 엔드포인트는 Spring Security 또는 게이트웨이 등을 사용하여 보호해야 합니다.
:::

## 사용 예제 {#_usage_examples}

### Streamable HTTP 서버 구성 {#_streamable_http_server_configuration}

```yaml
# spring-ai-starter-mcp-server-webmvc 또는 spring-ai-starter-mcp-server-webflux 사용 시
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
        // 구현부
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

자동 구성은 도구 콜백을 MCP 도구로 자동 등록합니다.
ToolCallback을 생성하는 여러 빈을 가질 수 있으며, 자동 구성이 이를 병합합니다.