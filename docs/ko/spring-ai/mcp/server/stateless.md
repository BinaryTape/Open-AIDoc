# Stateless Streamable-HTTP MCP 서버

Stateless Streamable-HTTP MCP 서버는 요청 간에 세션 상태를 유지하지 않는 간소화된 배포 환경을 위해 설계되었습니다.
이러한 서버는 마이크로서비스 아키텍처 및 클라우드 네이티브 배포 환경에 이상적입니다.

::: tip
`spring.ai.mcp.server.protocol=STATELESS` 프로퍼티를 설정하세요.
:::

::: tip
stateless 서버에 연결하려면 [Streamable-HTTP 클라이언트](../client/transports.md#_streamable_http_transport_properties)를 사용하세요.
:::

::: info
stateless 서버는 MCP 클라이언트로의 메시지 요청(예: elicitation, sampling, ping)을 지원하지 않습니다.
:::

## Stateless WebMVC 서버 {#_stateless_webmvc_server}

`spring-ai-starter-mcp-server-webmvc` 의존성을 사용합니다:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server-webmvc</artifactId>
</dependency>
```

그리고 `spring.ai.mcp.server.protocol` 프로퍼티를 `STATELESS`로 설정합니다.

```text
spring.ai.mcp.server.protocol=STATELESS
```

- Spring MVC 전송(transport)을 통한 stateless 동작
- 세션 상태 관리 없음
- 단순화된 배포 모델
- 클라우드 네이티브 환경에 최적화

## Stateless WebFlux 서버 {#_stateless_webflux_server}

`spring-ai-starter-mcp-server-webflux` 의존성을 사용합니다:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server-webflux</artifactId>
</dependency>
```

그리고 `spring.ai.mcp.server.protocol` 프로퍼티를 `STATELESS`로 설정합니다.

- WebFlux 전송(transport)을 통한 리액티브 stateless 동작
- 세션 상태 관리 없음
- 논블로킹(Non-blocking) 요청 처리
- 높은 처리량(high-throughput) 시나리오에 최적화

## 구성 프로퍼티 {#_configuration_properties}

### 공통 프로퍼티 {#_common_properties}

모든 공통 프로퍼티에는 `spring.ai.mcp.server` 접두사가 붙습니다:

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| `enabled` | stateless MCP 서버 활성화/비활성화 | `true` |
| `protocol` | MCP 서버 프로토콜 | stateless 서버를 활성화하려면 반드시 `STATELESS`로 설정해야 함 |
| `tool-callback-converter` | Spring AI ToolCallback을 MCP Tool 사양으로 변환할지 여부 활성화/비활성화 | `true` |
| `name` | 식별을 위한 서버 이름 | `mcp-server` |
| `version` | 서버 버전 | `1.0.0` |
| `instructions` | 클라이언트 상호작용을 위한 선택적 지침 | `null` |
| `type` | 서버 타입 (SYNC/ASYNC) | `SYNC` |
| `capabilities.resource` | 리소스 기능 활성화/비활성화 | `true` |
| `capabilities.tool` | 툴 기능 활성화/비활성화 | `true` |
| `capabilities.prompt` | 프롬프트 기능 활성화/비활성화 | `true` |
| `capabilities.completion` | 완성(completion) 기능 활성화/비활성화 | `true` |
| `expose-mcp-client-tools` | 다운스트림 MCP 툴(MCP 클라이언트가 제공)을 이 MCP 서버의 툴로 재노출할지 여부 | `false` |
| `tool-response-mime-type` | 툴 이름별 응답 MIME 타입 | `-` |
| `request-timeout` | 요청 타임아웃 시간 | `20 seconds` |

### MCP 어노테이션 프로퍼티 {#_mcp_annotations_properties}

MCP Server 어노테이션은 Java 어노테이션을 사용하여 MCP 서버 핸들러를 선언적인 방식으로 구현할 수 있게 해줍니다.

서버 mcp-annotations 프로퍼티에는 `spring.ai.mcp.server.annotation-scanner` 접두사가 붙습니다:

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| `enabled` | MCP 서버 어노테이션 자동 스캔 활성화/비활성화 | `true` |

### Stateless 연결 프로퍼티 {#_stateless_connection_properties}

stateless 전송은 `spring.ai.mcp.server.streamable-http` 접두사가 붙은 Streamable-HTTP 프로퍼티에서 엔드포인트를 읽어옵니다:

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| `mcp-endpoint` | 커스텀 MCP 엔드포인트 경로 | `/mcp` |

다른 Streamable-HTTP 프로퍼티인 `keep-alive-interval`과 `disallow-delete`는 stateless 전송에는 적용되지 않습니다.

## 기능 및 역량(Capabilities) {#_features_and_capabilities}

MCP Server Boot Starter를 사용하면 서버가 클라이언트에 툴, 리소스, 프롬프트를 노출할 수 있습니다.
Spring 빈으로 등록된 커스텀 기능 핸들러를 서버 타입에 따라 동기/비동기 사양으로 자동 변환합니다.

::: info
stateless 서버는 list-changed 알림을 전송하지 않습니다.
툴, 리소스 또는 프롬프트에 대해 `listChanged`를 알리지 않으며, `*-change-notification` 프로퍼티도 적용되지 않습니다.
:::

### [Tools](https://modelcontextprotocol.io/specification/2025-03-26/server/tools) {#_toolshttpsmodelcontextprotocol_iospecification2025_03_26servertools}

서버가 언어 모델에 의해 호출될 수 있는 툴을 노출할 수 있게 합니다.
MCP Server Boot Starter는 다음을 제공합니다:

- [Spring AI Tools](../../tools/index.md)가 서버 타입에 따라 동기/비동기 사양으로 자동 변환됩니다.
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
public List<McpStatelessServerFeatures.SyncToolSpecification> myTools(...) {
    List<McpStatelessServerFeatures.SyncToolSpecification> tools = ...
    return tools;
}
```

자동 구성(auto-configuration)은 다음으로부터 모든 툴 콜백을 자동으로 감지하고 등록합니다:

- 개별 `ToolCallback` 빈
- `ToolCallback` 빈 목록(`List`)
- `ToolCallbackProvider` 빈

툴은 이름을 기준으로 중복이 제거되며, 각 툴 이름의 첫 번째 항목이 사용됩니다.

::: tip
`tool-callback-converter`를 `false`로 설정하여 모든 툴 콜백의 자동 감지 및 등록을 비활성화할 수 있습니다.
:::

::: info
Tool Context 지원은 stateless 서버에 적용되지 않습니다.
:::

### [Resources](https://modelcontextprotocol.io/specification/2025-03-26/server/resources/) {#_resourceshttpsmodelcontextprotocol_iospecification2025_03_26serverresources}

서버가 클라이언트에 리소스를 노출할 수 있는 표준화된 방법을 제공합니다.

- 정적 및 동적 리소스 사양
- 리소스 템플릿 지원
- 동기/비동기 리소스 사양 간의 자동 변환
- Spring 빈을 통한 자동 리소스 사양 구성:

```java
@Bean
public List<McpStatelessServerFeatures.SyncResourceSpecification> myResources(...) {
    var systemInfoResource = McpSchema.Resource.builder(...).build();
    var resourceSpecification = new McpStatelessServerFeatures.SyncResourceSpecification(systemInfoResource, (context, request) -> {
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

- 템플릿 버전 관리
- 동기/비동기 프롬프트 사양 간의 자동 변환
- Spring 빈을 통한 자동 프롬프트 사양 구성:

```java
@Bean
public List<McpStatelessServerFeatures.SyncPromptSpecification> myPrompts() {
    var prompt = McpSchema.Prompt.builder("greeting").description("A friendly greeting prompt")
        .arguments(List.of(McpSchema.PromptArgument.builder("name").description("The name to greet").required(true).build())).build();

    var promptSpecification = new McpStatelessServerFeatures.SyncPromptSpecification(prompt, (context, getPromptRequest) -> {
        String nameArgument = (String) getPromptRequest.arguments().get("name");
        if (nameArgument == null) { nameArgument = "friend"; }
        var userMessage = PromptMessage.builder(Role.USER, TextContent.builder("Hello " + nameArgument + "! How can I assist you today?").build()).build();
        return GetPromptResult.builder(List.of(userMessage)).description("A personalized greeting message").build();
    });

    return List.of(promptSpecification);
}
```

### [Completion](https://modelcontextprotocol.io/specification/2025-03-26/server/utilities/completion/) {#_completionhttpsmodelcontextprotocol_iospecification2025_03_26serverutilitiescompletion}

서버가 클라이언트에 완성(completion) 기능을 노출할 수 있는 표준화된 방법을 제공합니다.

- 동기 및 비동기 완성 사양 모두 지원
- Spring 빈을 통한 자동 등록:

```java
@Bean
public List<McpStatelessServerFeatures.SyncCompletionSpecification> myCompletions() {
    var completion = new McpStatelessServerFeatures.SyncCompletionSpecification(
        McpSchema.PromptReference.builder("code-completion").title("Provides code completion suggestions").build(),
        (exchange, request) -> {
            // 완성 제안을 반환하는 구현부
            return new McpSchema.CompleteResult(
                new McpSchema.CompleteResult.CompleteCompletion(List.of("python", "pytorch", "pyside"), 10, true));
        }
    );

    return List.of(completion);
}
```

## 사용 예제 {#_usage_examples}

### Stateless 서버 설정 {#_stateless_server_configuration}

```yaml
spring:
  ai:
    mcp:
      server:
        protocol: STATELESS
        name: stateless-mcp-server
        version: 1.0.0
        type: ASYNC
        instructions: "This stateless server is optimized for cloud deployments"
        streamable-http:
          mcp-endpoint: /api/mcp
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

자동 구성(auto-configuration)은 툴 콜백을 MCP 툴로 자동 등록합니다.
`ToolCallback`을 생성하는 빈이 여러 개 있을 수 있으며, 자동 구성이 이를 자동으로 병합합니다.