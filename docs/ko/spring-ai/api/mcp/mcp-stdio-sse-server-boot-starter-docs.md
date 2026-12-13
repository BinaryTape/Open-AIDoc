# STDIO 및 SSE MCP 서버

## STDIO 및 SSE MCP 서버 {#_stdio_and_sse_mcp_servers}

STDIO 및 SSE MCP 서버는 여러 트랜스포트(전송) 메커니즘을 지원하며, 각각 전용 스타터(starter)를 제공합니다.

::: tip
STDIO 및 SSE 서버에 연결하려면 [STDIO 클라이언트](./mcp-client-boot-starter-docs.md#_stdio_transport_properties) 또는 [SSE 클라이언트](./mcp-client-boot-starter-docs.md#_sse_transport_properties)를 사용하세요.
:::

### STDIO MCP 서버 {#_stdio_mcp_server}

`STDIO` 서버 트랜스포트를 통한 전체 MCP 서버 기능을 지원합니다.

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server</artifactId>
</dependency>
```

- 명령줄(CLI) 및 데스크톱 도구에 적합
- 추가 웹 의존성 불필요
- 기본 서버 컴포넌트 구성 제공
- 도구(tool), 리소스(resource), 프롬프트(prompt) 사양 처리
- 서버 기능(capabilities) 및 변경 알림 관리
- 동기(sync) 및 비동기(async) 서버 구현 모두 지원

### SSE WebMVC 서버 {#_sse_webmvc_server}

Spring MVC 기반의 `SSE`(Server-Sent Events) 서버 트랜스포트와 선택적 `STDIO` 트랜스포트를 통한 전체 MCP 서버 기능을 지원합니다.

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server-webmvc</artifactId>
</dependency>
```

- Spring MVC를 사용하는 HTTP 기반 트랜스포트 (`WebMvcSseServerTransportProvider`)
- 자동으로 구성되는 SSE 엔드포인트
- 선택적 `STDIO` 트랜스포트 (`spring.ai.mcp.server.stdio=true` 설정으로 활성화)
- `spring-boot-starter-web` 및 `org.springframework.ai:mcp-spring-webmvc` 의존성 포함

### SSE WebFlux 서버 {#_sse_webflux_server}

Spring WebFlux 기반의 `SSE`(Server-Sent Events) 서버 트랜스포트와 선택적 `STDIO` 트랜스포트를 통한 전체 MCP 서버 기능을 지원합니다.

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server-webflux</artifactId>
</dependency>
```

이 스타터는 `McpWebFluxServerAutoConfiguration` 및 `McpServerAutoConfiguration` 자동 구성을 활성화하여 다음을 제공합니다:

- Spring WebFlux를 사용하는 리액티브 트랜스포트 (`WebFluxSseServerTransportProvider`)
- 자동으로 구성되는 리액티브 SSE 엔드포인트
- 선택적 `STDIO` 트랜스포트 (`spring.ai.mcp.server.stdio=true` 설정으로 활성화)
- `spring-boot-starter-webflux` 및 `org.springframework.ai:mcp-spring-webflux` 의존성 포함

::: info
Spring Boot의 기본 동작 특성상 클래스패스에 `org.springframework.web.servlet.DispatcherServlet`과 `org.springframework.web.reactive.DispatcherHandler`가 모두 존재할 경우, Spring Boot는 `DispatcherServlet`을 우선시합니다. 따라서 프로젝트에서 `spring-boot-starter-web`을 사용하는 경우에는 `spring-ai-starter-mcp-server-webflux` 대신 `spring-ai-starter-mcp-server-webmvc`를 사용하는 것을 권장합니다.
:::

## 구성 속성 {#_configuration_properties}

### 공통 속성 {#_common_properties}

모든 공통 속성의 접두사는 `spring.ai.mcp.server`입니다:

| 속성 | 설명 | 기본값 |
| --- | --- | --- |
| `enabled` | MCP 서버 활성화/비활성화 | `true` |
| `tool-callback-converter` | Spring AI ToolCallback을 MCP Tool 사양으로 변환하는 기능의 활성화/비활성화 | `true` |
| `stdio` | STDIO 트랜스포트 활성화/비활성화 | `false` |
| `name` | 식별을 위한 서버 이름 | `mcp-server` |
| `version` | 서버 버전 | `1.0.0` |
| `instructions` | 클라이언트가 이 서버와 상호 작용하는 방법에 대한 안내를 제공하는 선택적 지침 | `null` |
| `type` | 서버 타입 (SYNC/ASYNC) | `SYNC` |
| `capabilities.resource` | 리소스 기능 활성화/비활성화 | `true` |
| `capabilities.tool` | 도구 기능 활성화/비활성화 | `true` |
| `capabilities.prompt` | 프롬프트 기능 활성화/비활성화 | `true` |
| `capabilities.completion` | 완성(completion) 기능 활성화/비활성화 | `true` |
| `resource-change-notification` | 리소스 변경 알림 활성화 | `true` |
| `prompt-change-notification` | 프롬프트 변경 알림 활성화 | `true` |
| `tool-change-notification` | 도구 변경 알림 활성화 | `true` |
| `expose-mcp-client-tools` | (MCP 클라이언트가 제공하는) 다운스트림 MCP 도구를 이 MCP 서버의 도구로 다시 노출할지 여부 | `false` |
| `tool-response-mime-type` | 도구 이름별 선택적 응답 MIME 타입. 예를 들어 `spring.ai.mcp.server.tool-response-mime-type.generateImage=image/png`는 `image/png` MIME 타입을 `generateImage()` 도구 이름과 연결합니다. | `-` |
| `request-timeout` | 요청이 타임아웃되기 전에 서버 응답을 대기하는 시간. 도구 호출, 리소스 액세스, 프롬프트 작업을 포함하여 클라이언트를 통해 이루어지는 모든 요청에 적용됩니다. | `20 seconds` |

### MCP 애너테이션 속성 {#_mcp_annotations_properties}

MCP 서버 애너테이션은 Java 애너테이션을 사용하여 선언적인 방식으로 MCP 서버 핸들러를 구현할 수 있도록 지원합니다.

서버의 mcp-annotations 속성 접두사는 `spring.ai.mcp.server.annotation-scanner`입니다:

| 속성 | 설명 | 기본값 |
| --- | --- | --- |
| `enabled` | MCP 서버 애너테이션 자동 스캔 활성화/비활성화 | `true` |

### SSE 속성 {#_sse_properties}

모든 SSE 속성의 접두사는 `spring.ai.mcp.server`입니다:

| 속성 | 설명 | 기본값 |
| --- | --- | --- |
| `sse-message-endpoint` | 웹 트랜스포트에서 클라이언트가 메시지를 보낼 때 사용할 커스텀 SSE 메시지 엔드포인트 경로 | `/mcp/message` |
| `sse-endpoint` | 웹 트랜스포트용 커스텀 SSE 엔드포인트 경로 | `/sse` |
| `base-url` | 선택적 URL 접두사. 예를 들어 `base-url=/api/v1`인 경우 클라이언트는 `/api/v1` + `sse-endpoint`로 SSE 엔드포인트에 액세스해야 하며, 메시지 엔드포인트는 `/api/v1` + `sse-message-endpoint`가 됩니다. | `-` |
| `keep-alive-interval` | 연결 유지(keep-alive) 주기 | `null` (비활성화) |

::: info
하위 호환성을 이유로 SSE 속성에는 별도의 접미사(예: `.sse`)가 붙지 않습니다.
:::

## 기능 및 지원 기능(Capabilities) {#_features_and_capabilities}

MCP Server Boot Starter를 사용하면 서버가 클라이언트에 도구, 리소스 및 프롬프트를 노출할 수 있습니다.
Spring 빈으로 등록된 커스텀 기능 핸들러를 서버 타입에 따라 동기/비동기 사양으로 자동 변환합니다:

### [도구 (Tools)](https://spec.modelcontextprotocol.io/specification/2024-11-05/server/tools/) {#_toolshttpsspec_modelcontextprotocol_iospecification2024_11_05servertools}

서버가 언어 모델에서 호출할 수 있는 도구를 노출할 수 있도록 합니다. MCP Server Boot Starter는 다음을 제공합니다:

- 변경 알림 지원
- 서버 타입에 따라 [Spring AI 도구](../tools.md)를 동기/비동기 사양으로 자동 변환
- Spring 빈을 통한 자동 도구 사양 구성:

```java
@Bean
public ToolCallbackProvider myTools(...) {
    List<ToolCallback> tools = ...
    return ToolCallbackProvider.from(tools);
}
```

또는 하위 수준(low-level) API 사용:

```java
@Bean
public List<McpServerFeatures.SyncToolSpecification> myTools(...) {
    List<McpServerFeatures.SyncToolSpecification> tools = ...
    return tools;
}
```

자동 구성은 다음에서 모든 도구 콜백을 자동으로 감지하고 등록합니다:

- 개별 `ToolCallback` 빈
- `ToolCallback` 빈 목록
- `ToolCallbackProvider` 빈

도구는 이름을 기준으로 중복이 제거되며, 각 도구 이름 중 가장 먼저 나타난 항목이 사용됩니다.

::: tip
`tool-callback-converter`를 `false`로 설정하여 모든 도구 콜백의 자동 감지 및 등록을 비활성화할 수 있습니다.
:::

#### 도구 컨텍스트 지원 {#_tool_context_support}

[ToolContext](../tools.md#tool-context)가 지원되므로 도구 호출 시 컨텍스트 정보를 전달할 수 있습니다. `exchange` 키 아래에 `McpSyncServerExchange` 인스턴스가 포함되어 있으며, `McpToolUtils.getMcpExchange(toolContext)`를 통해 접근할 수 있습니다. `exchange.loggingNotification(…)` 및 `exchange.createMessage(…)`를 사용하는 방법을 보여주는 [예제](https://github.com/spring-projects/spring-ai-examples/blob/3fab8483b8deddc241b1e16b8b049616604b7767/model-context-protocol/sampling/mcp-weather-webmvc-server/src/main/java/org/springframework/ai/mcp/sample/server/WeatherService.java#L59-L126)를 참고하세요.

### [리소스 (Resources)](https://spec.modelcontextprotocol.io/specification/2024-11-05/server/resources/) {#_resourceshttpsspec_modelcontextprotocol_iospecification2024_11_05serverresources}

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
                    List.of(McpSchema.TextResourceContents.builder(request.uri(), jsonContent).mimeType("application/json").build()));
        }
        catch (Exception e) {
            throw new RuntimeException("Failed to generate system info", e);
        }
    });

    return List.of(resourceSpecification);
}
```

### [프롬프트 (Prompts)](https://spec.modelcontextprotocol.io/specification/2024-11-05/server/prompts/) {#_promptshttpsspec_modelcontextprotocol_iospecification2024_11_05serverprompts}

서버가 클라이언트에 프롬프트 템플릿을 노출할 수 있는 표준화된 방법을 제공합니다.

- 변경 알림 지원
- 템플릿 버전 관리
- 동기/비동기 프롬프트 사양 간의 자동 변환
- Spring 빈을 통한 자동 프롬프트 사양 구성:

```java
@Bean
public List<McpServerFeatures.SyncPromptSpecification> myPrompts() {
    var prompt = McpSchema.Prompt.builder("greeting").description("A friendly greeting prompt")
        .arguments(List.of(McpSchema.PromptArgument.builder("name").description("The name to greet").required(true).build())).build();

    var promptSpecification = new McpServerFeatures.SyncPromptSpecification(prompt, (exchange, getPromptRequest) -> {
        String nameArgument = (String) getPromptRequest.arguments().get("name");
        if (nameArgument == null) { nameArgument = "friend"; }
        var userMessage = PromptMessage.builder(Role.USER, TextContent.builder("Hello " + nameArgument + "! How can I assist you today?").build()).build();
        return GetPromptResult.builder(List.of(userMessage)).description("A personalized greeting message").build();
    });

    return List.of(promptSpecification);
}
```

### [완성 (Completions)](https://spec.modelcontextprotocol.io/specification/2024-11-05/server/completions/) {#_completionshttpsspec_modelcontextprotocol_iospecification2024_11_05servercompletions}

서버가 클라이언트에 자동 완성 기능을 노출할 수 있는 표준화된 방법을 제공합니다.

- 동기 및 비동기 완성 사양 모두 지원
- Spring 빈을 통한 자동 등록:

```java
@Bean
public List<McpServerFeatures.SyncCompletionSpecification> myCompletions() {
    var completion = new McpServerFeatures.SyncCompletionSpecification(
        McpSchema.PromptReference.builder("code-completion").title("Provides code completion suggestions").build(),
        (exchange, request) -> {
            // 완성 추천 항목을 반환하는 구현부
            return new McpSchema.CompleteResult(List.of("python", "pytorch", "pyside"), 10, true);
        }
    );

    return List.of(completion);
}
```

### [로깅 (Logging)](https://modelcontextprotocol.io/specification/2025-03-26/server/utilities/logging/) {#_logginghttpsmodelcontextprotocol_iospecification2025_03_26serverutilitieslogging}

서버가 클라이언트에 구조화된 로그 메시지를 전송할 수 있는 표준화된 방법을 제공합니다.
도구, 리소스, 프롬프트 또는 완성 호출 핸들러 내에서 제공되는 `McpSyncServerExchange`/`McpAsyncServerExchange`의 `exchange` 객체를 사용하여 로깅 메시지를 전송합니다:

```java
(exchange, request) -> {
        exchange.loggingNotification(LoggingMessageNotification.builder(LoggingLevel.INFO, "This is a test log message")
            .logger("test-logger")
            .build());
}
```

MCP 클라이언트에서는 이러한 메시지를 처리하기 위해 [로깅 컨슈머(logging consumers)](./mcp-client-boot-starter-docs.md#_customization_types)를 등록할 수 있습니다:

```java
mcpClientSpec.loggingConsumer((McpSchema.LoggingMessageNotification log) -> {
    // 로그 메시지 처리
});
```

### [진행률 (Progress)](https://modelcontextprotocol.io/specification/2025-03-26/basic/utilities/progress) {#_progresshttpsmodelcontextprotocol_iospecification2025_03_26basicutilitiesprogress}

서버가 클라이언트에 진행 상황 업데이트를 전송할 수 있는 표준화된 방법을 제공합니다.
도구, 리소스, 프롬프트 또는 완성 호출 핸들러 내에서 제공되는 `McpSyncServerExchange`/`McpAsyncServerExchange`의 `exchange` 객체를 사용하여 진행률 알림을 전송합니다:

```java
(exchange, request) -> {
        exchange.progressNotification(ProgressNotification.builder("test-progress-token", 0.25)
            .total(1.0)
            .message("tool call in progress")
            .build());
}
```

MCP 클라이언트는 진행률 알림을 수신하여 그에 맞게 UI를 업데이트할 수 있습니다.
이를 위해 진행률 컨슈머(progress consumer)를 등록해야 합니다.

```java
mcpClientSpec.progressConsumer((McpSchema.ProgressNotification progress) -> {
    // 진행률 알림 처리
});
```

### [루트 목록 변경 (Root List Changes)](https://spec.modelcontextprotocol.io/specification/2024-11-05/client/roots/#root-list-changes) {#_root_list_changeshttpsspec_modelcontextprotocol_iospecification2024_11_05clientrootsroot_list_changes}

루트(roots)가 변경되면 `listChanged`를 지원하는 클라이언트가 루트 변경 알림을 보냅니다.

- 루트 변경 모니터링 지원
- 리액티브 애플리케이션을 위한 비동기 컨슈머로의 자동 변환
- Spring 빈을 통한 선택적 등록

```java
@Bean
public BiConsumer<McpSyncServerExchange, List<McpSchema.Root>> rootsChangeHandler() {
    return (exchange, roots) -> {
        logger.info("Registering root resources: {}", roots);
    };
}
```

### [핑 (Ping)](https://modelcontextprotocol.io/specification/2025-03-26/basic/utilities/ping/) {#_pinghttpsmodelcontextprotocol_iospecification2025_03_26basicutilitiesping}

서버가 클라이언트의 생존 여부를 확인할 수 있는 핑(Ping) 메커니즘입니다.
도구, 리소스, 프롬프트 또는 완성 호출 핸들러 내에서 제공되는 `McpSyncServerExchange`/`McpAsyncServerExchange`의 `exchange` 객체를 사용하여 핑 메시지를 전송합니다:

```java
(exchange, request) -> {
        exchange.ping();
}
```

### 연결 유지 (Keep Alive) {#_keep_alive}

서버는 연결 상태를 확인하기 위해 연결된 클라이언트에 주기적으로 핑을 보낼 수 있습니다(선택 사항).

기본적으로 keep-alive는 비활성화되어 있습니다.
keep-alive를 활성화하려면 구성에서 `keep-alive-interval` 속성을 설정하세요:

```yaml
spring:
  ai:
    mcp:
      server:
        keep-alive-interval: 30s
```

## 사용 예제 {#_usage_examples}

### 표준 STDIO 서버 구성 {#_standard_stdio_server_configuration}

```yaml
# spring-ai-starter-mcp-server 사용
spring:
  ai:
    mcp:
      server:
        name: stdio-mcp-server
        version: 1.0.0
        type: SYNC
```

### WebMVC 서버 구성 {#_webmvc_server_configuration}

```yaml
# spring-ai-starter-mcp-server-webmvc 사용
spring:
  ai:
    mcp:
      server:
        name: webmvc-mcp-server
        version: 1.0.0
        type: SYNC
        instructions: "This server provides weather information tools and resources"
        capabilities:
          tool: true
          resource: true
          prompt: true
          completion: true
        # sse 속성
        sse-message-endpoint: /mcp/messages
        keep-alive-interval: 30s
```

### WebFlux 서버 구성 {#_webflux_server_configuration}

```yaml
# spring-ai-starter-mcp-server-webflux 사용
spring:
  ai:
    mcp:
      server:
        name: webflux-mcp-server
        version: 1.0.0
        type: ASYNC  # 리액티브 애플리케이션에 권장
        instructions: "This reactive server provides weather information tools and resources"
        capabilities:
          tool: true
          resource: true
          prompt: true
          completion: true
        # sse 속성
        sse-message-endpoint: /mcp/messages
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

자동 구성은 도구 콜백들을 MCP 도구로 자동 등록합니다.
`ToolCallback`을 생성하는 여러 빈을 등록할 수 있으며, 자동 구성이 이를 하나로 병합합니다.

## 예제 애플리케이션 {#_example_applications}

- [Weather Server (WebFlux)](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/weather/starter-webflux-server) - WebFlux 트랜스포트를 사용하는 Spring AI MCP Server Boot Starter
- [Weather Server (STDIO)](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/weather/starter-stdio-server) - STDIO 트랜스포트를 사용하는 Spring AI MCP Server Boot Starter
- [Weather Server Manual Configuration](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/weather/manual-webflux-server) - 자동 구성을 사용하지 않고 Java SDK를 사용하여 서버를 수동으로 구성하는 Spring AI MCP Server Boot Starter