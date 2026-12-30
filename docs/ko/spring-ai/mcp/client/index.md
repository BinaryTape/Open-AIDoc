# MCP Client Boot Starter

Spring AI MCP(Model Context Protocol) Client Boot Starter는 Spring Boot 애플리케이션에서 MCP 클라이언트 기능에 대한 자동 구성을 제공합니다.
다양한 전송(transport) 옵션과 함께 동기 및 비동기 클라이언트 구현을 모두 지원합니다.

MCP Client Boot Starter가 제공하는 기능은 다음과 같습니다:

- 여러 클라이언트 인스턴스 관리
- 클라이언트 자동 초기화 (활성화된 경우)
- 이름이 지정된 여러 전송 방식 지원 (STDIO, Streamable HTTP 및 지원 중단 예정인 SSE)
- Spring AI의 도구 실행 프레임워크와의 통합
- 도구의 선택적 포함/제외를 위한 도구 필터링 기능
- 이름 충돌을 방지하기 위한 사용자 지정 도구 이름 접두사 생성
- 애플리케이션 컨텍스트가 종료될 때 리소스를 자동으로 정리하는 적절한 수명 주기 관리
- 커스터마이저(customizer)를 통한 사용자 정의 클라이언트 생성

## Starters {#_starters}

### 표준 MCP 클라이언트 {#_standard_mcp_client}

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-client</artifactId>
</dependency>
```

표준 스타터는 `STDIO`, `Streamable-HTTP` 및 `SSE`(지원 중단 예정) 전송을 통해 하나 이상의 MCP 서버에 동시에 연결됩니다.
`STDIO`를 사용하면 클라이언트가 서버를 자식 프로세스로 시작하고 표준 입출력을 통해 메시지를 교환합니다.
`Streamable-HTTP` 연결은 Streamable-HTTP 및 상태 비저장(stateless) Streamable-HTTP 서버 모두에 연결됩니다.
Streamable-HTTP 및 SSE 전송은 JDK `HttpClient` 기반 전송 구현을 사용합니다.
MCP 서버에 연결할 때마다 새 MCP 클라이언트 인스턴스가 생성됩니다.
`SYNC` 또는 `ASYNC` MCP 클라이언트를 선택할 수 있습니다 (참고: 동기 및 비동기 클라이언트를 혼용할 수 없음).
프로덕션 배포의 경우 `spring-ai-starter-mcp-client-webflux` 스타터의 WebFlux 기반 Streamable-HTTP 전송을 권장합니다.

::: info
클라이언트 SSE 전송 및 해당 `spring.ai.mcp.client.sse` 속성은 Spring AI 2.0.0부터 더 이상 사용되지 않으며(deprecated) 추후 제거될 예정입니다.
대신 Streamable-HTTP 서버에 연결하세요. 자세한 내용은 [Streamable-HTTP Transport Properties](./transports.md#_streamable_http_transport_properties)를 참조하세요.
:::

### WebFlux 클라이언트 {#_webflux_client}

WebFlux 스타터는 표준 스타터와 유사한 기능을 제공하지만, WebFlux 기반의 Streamable-HTTP 및 SSE(지원 중단 예정) 전송 구현을 사용합니다.

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-client-webflux</artifactId>
</dependency>
```

## 구성 속성 {#_configuration_properties}

### 공통 속성 {#_common_properties}

공통 속성은 `spring.ai.mcp.client`를 접두사로 사용합니다:

| 속성 | 설명 | 기본값 |
| --- | --- | --- |
| `enabled` | MCP 클라이언트 활성화/비활성화 | `true` |
| `name` | MCP 클라이언트 인스턴스 이름 | `spring-ai-mcp-client` |
| `version` | MCP 클라이언트 인스턴스 버전 | `1.0.0` |
| `initialized` | 생성 시 클라이언트 초기화 여부 | `true` |
| `request-timeout` | MCP 클라이언트 요청의 타임아웃 시간 | `20s` |
| `type` | 클라이언트 유형 (SYNC 또는 ASYNC). 모든 클라이언트는 동기 또는 비동기여야 하며 혼용은 지원되지 않음 | `SYNC` |
| `root-change-notification` | 모든 클라이언트에 대한 루트 변경 알림 활성화/비활성화 | `true` |
| `toolcallback.enabled` | Spring AI 도구 실행 프레임워크와의 MCP 도구 콜백 통합 활성화/비활성화 | `true` |

### MCP 어노테이션 속성 {#_mcp_annotations_properties}

MCP Client Annotations는 Java 어노테이션을 사용하여 MCP 클라이언트 핸들러를 선언적인 방식으로 구현할 수 있게 해줍니다.
클라이언트 mcp-annotations 속성은 `spring.ai.mcp.client.annotation-scanner`를 접두사로 사용합니다:

| 속성 | 설명 | 기본값 |
| --- | --- | --- |
| `enabled` | MCP 클라이언트 어노테이션 자동 검색 활성화/비활성화 | `true` |

## 기능 {#_features}

### 동기/비동기 클라이언트 유형 {#_syncasync_client_types}

스타터는 두 가지 유형의 클라이언트를 지원합니다:

- 동기(Synchronous) - 기본 클라이언트 유형(`spring.ai.mcp.client.type=SYNC`)으로, 블로킹 연산이 포함된 기존의 요청-응답 패턴에 적합합니다.

***참고:*** SYNC 클라이언트는 동기 MCP 어노테이션이 지정된 메서드만 등록합니다.
비동기 메서드는 무시됩니다.

- 비동기(Asynchronous) - 넌블로킹 연산이 포함된 리액티브 애플리케이션에 적합하며, `spring.ai.mcp.client.type=ASYNC`로 구성합니다.

***참고:*** ASYNC 클라이언트는 비동기 MCP 어노테이션이 지정된 메서드만 등록합니다.
동기 메서드는 무시됩니다.

두 유형의 도구 모두 블로킹 방식의 `ToolCallback` 계약을 통해 해석되고 호출됩니다. 최신 연결 방식에 대한 내용은 [Blocking Calls](./modern.md#_blocking_calls)를 참조하세요.

### 클라이언트 스코프 및 세션 경계 {#client-scope-and-session-boundaries}

이 섹션은 레거시 연결에 적용됩니다.
최신 연결에는 세션이 없으며, `client-scope` 속성에 따라 이를 처리할 클라이언트 수가 결정됩니다. 자세한 내용은 [Client Scope and Identity](./modern.md#_client_scope_and_identity)를 참조하세요.

자동 구성된 `McpSyncClient` 및 `McpAsyncClient` 빈은 애플리케이션 스코프의 싱글톤(singleton)입니다.
구성된 MCP 서버 연결당 하나의 클라이언트 빈이 생성되며, 해당 빈은 애플리케이션이 처리하는 모든 요청에서 공유됩니다.

각 클라이언트는 단일 MCP 프로토콜 세션을 나타냅니다.
세션은 전체 수명 주기 동안 클라이언트 빈에 연결된 상태로 유지되며, 서버가 세션을 종료하거나(HTTP 404) 클라이언트가 닫힐 때만 교체됩니다.

::: warning
**MCP 세션은 사용자별 경계가 아닙니다.**

`transportContextProvider(…)`, `McpSyncHttpClientRequestCustomizer` 또는 `WebClient` `ExchangeFilterFunction`을 통해 전파되는 요청별 자격 증명은 요청 단위로 적용되며 호출 사용자의 ID와 함께 서버에 도달합니다.
그러나 그 아래에 있는 MCP 프로토콜 세션은 해당 클라이언트 빈의 모든 호출자가 여전히 공유합니다.
다중 사용자 애플리케이션에서는 다음 사항을 고려해야 합니다:

- `initialize` 및 `tools/list` 교환은 클라이언트가 연결될 때 사용할 수 있는 ID로 한 번만 발생하며, 나중에 도구를 호출하는 사용자의 ID로 발생하지 않습니다.
- MCP 세션만을 키로 사용하는 서버 측 상태는 클라이언트 빈의 모든 사용자가 공유합니다.
- 샘플링(sampling) 및 유도(elicitation)와 같은 서버 시작 상호작용은 공유 스트림으로 전달되며 사용자별 귀속 정보가 포함되지 않습니다.

연결의 어느 쪽에서든 MCP 세션을 사용자 또는 테넌트 경계로 취급하지 마세요.
:::

이 사항이 문제가 되는지 여부는 연결하는 MCP 서버에 따라 다릅니다.
상태 비저장 서버이거나, 제공된 토큰을 기반으로 모든 요청을 인가하며 세션에 사용자별 의미 있는 상태를 유지하지 않는 상태 저장 서버인 경우에는 공유 클라이언트를 사용해도 괜찮습니다.
다음과 같은 경우에는 사용자별 또는 테넌트별로 별도의 세션을 고려해야 합니다:

- 검색(discovery)이 한 번만 실행되어 모든 사용자가 첫 번째 호출자의 뷰를 보게 되므로, 서버가 ID에 따라 `tools/list`, 리소스 또는 프롬프트를 필터링하는 경우
- 작업 디렉터리, 구독, 페이지네이션 커서 또는 캐시된 컨텍스트와 같이 서버가 세션에 사용자별 의미 있는 상태를 유지하는 경우
- 샘플링이나 유도를 사용하고 서버에서 시작된 이러한 요청이 특정 사용자에게 귀속되어야 하는 경우
- 서버가 세션별로 감사(audit) 또는 처리율 제한(rate-limit)을 적용하거나, 배포 환경에서 테넌트가 프로토콜 세션을 공유하지 않도록 요구하는 경우
- 서드파티 서버가 세션을 어떻게 처리하는지 확인할 수 없는 경우

사용자별 또는 테넌트별로 별도의 MCP 프로토콜 세션이 필요한 애플리케이션은 주체(principal)당 하나의 전송 및 클라이언트를 생성하고 해당 주체의 작업이 완료되면 이를 닫는 방식으로 해당 수명 주기를 직접 관리해야 합니다.
자동 구성된 빈은 이러한 용도에 적합하지 않으며, Spring AI는 사용자별 클라이언트 풀링을 제공하지 않습니다.
프로그래밍 방식의 클라이언트 생성에 대해서는 [Working Around Spring AI Autoconfiguration](../security.md#_working_around_spring_ai_autoconfiguration)을 참조하세요.
이는 레거시 프로토콜에 적용되는 내용이며, 최신 연결에는 세션이 없으므로 `client-scope=CUSTOM`을 사용하여 각 사용자별 클라이언트를 유지할 수 있습니다. 자세한 내용은 [Client Scope and Identity](./modern.md#_client_scope_and_identity)를 참조하세요.

### 클라이언트 커스터마이징 {#_client_customization}

자동 구성은 콜백 인터페이스를 통해 광범위한 클라이언트 사양(spec) 커스터마이징 기능을 제공합니다.
이러한 커스터마이저를 사용하면 요청 타임아웃부터 이벤트 처리 및 메시지 처리에 이르기까지 MCP 클라이언트 동작의 다양한 측면을 구성할 수 있습니다.

#### 커스터마이징 유형 {#_customization_types}

다음과 같은 커스터마이징 옵션을 사용할 수 있습니다:

- **요청 구성** - 사용자 지정 요청 타임아웃 설정
- [**사용자 지정 샘플링 핸들러**](https://modelcontextprotocol.io/specification/2025-06-18/client/sampling) - 서버가 클라이언트를 통해 LLM에 LLM 샘플링(`completions` 또는 `generations`)을 요청하기 위한 표준화된 방식입니다.
  이 흐름을 통해 클라이언트는 모델 접근, 선택 및 권한에 대한 제어를 유지하면서도 서버가 AI 기능을 활용할 수 있도록 지원하며, 서버 API 키가 필요하지 않습니다.
- [**파일 시스템 (루트) 접근**](https://modelcontextprotocol.io/specification/2025-06-18/client/roots) - 클라이언트가 서버에 파일 시스템 `roots`를 노출하기 위한 표준화된 방식입니다.
  루트는 서버가 파일 시스템 내에서 작동할 수 있는 경계를 정의하여 서버가 어떤 디렉터리와 파일에 접근할 수 있는지 이해할 수 있도록 합니다.
  서버는 이를 지원하는 클라이언트에 루트 목록을 요청할 수 있으며, 해당 목록이 변경될 때 알림을 받을 수 있습니다.
- [**유도(Elicitation) 핸들러**](https://modelcontextprotocol.io/specification/2025-06-18/client/elicitation) - 서버가 상호작용 중에 클라이언트를 통해 사용자에게 추가 정보를 요청하기 위한 표준화된 방식입니다.
- **이벤트 핸들러** - 특정 서버 이벤트가 발생했을 때 알림을 받기 위한 클라이언트 핸들러입니다:

  - 도구 변경 알림 - 사용 가능한 서버 도구 목록이 변경될 때
  - 리소스 변경 알림 - 사용 가능한 서버 리소스 목록이 변경될 때
  - 프롬프트 변경 알림 - 사용 가능한 서버 프롬프트 목록이 변경될 때
  - [**로깅 핸들러**](https://modelcontextprotocol.io/specification/2025-06-18/server/utilities/logging) - 서버가 구조화된 로그 메시지를 클라이언트로 전송하기 위한 표준화된 방식입니다.
  - [**진행률 핸들러**](https://modelcontextprotocol.io/specification/2025-06-18/basic/utilities/progress) - 서버가 구조화된 진행률 메시지를 클라이언트로 전송하기 위한 표준화된 방식입니다.

클라이언트는 최소 로그 수준을 설정하여 로깅 상세도를 제어할 수 있습니다.

#### 클라이언트 커스터마이징 예제 {#_client_customization_example}

애플리케이션의 필요에 따라 동기 클라이언트의 경우 `McpClientCustomizer<McpClient.SyncSpec>`, 비동기 클라이언트의 경우 `McpClientCustomizer<McpClient.AsyncSpec>`을 구현할 수 있습니다.

::: code-group

```java [Sync]
@Component
public class CustomMcpSyncClientCustomizer implements McpClientCustomizer<McpClient.SyncSpec> {
    @Override
    public void customize(String serverConfigurationName, McpClient.SyncSpec spec) {

        // 요청 타임아웃 구성 커스터마이징
        spec.requestTimeout(Duration.ofSeconds(30));

        // 이 클라이언트가 접근할 수 있는 루트 URI 설정
        spec.roots(roots);

        // 메시지 생성 요청을 처리하기 위한 커스텀 샘플링 핸들러 설정
        spec.sampling((CreateMessageRequest messageRequest) -> {
            // 샘플링 처리
            CreateMessageResult result = ...
            return result;
        });

        // 유도 요청을 처리하기 위한 커스텀 유도(elicitation) 핸들러 설정
        spec.elicitation((ElicitFormRequest request) -> {
          // 유도 처리
          return new ElicitResult(ElicitResult.Action.ACCEPT, Map.of("message", request.message()));
        });

        // 진행률 알림 수신 시 알림을 받을 컨슈머 추가
        spec.progressConsumer((ProgressNotification progress) -> {
         // 진행률 알림 처리
        });

        // 도구 추가/제거 등 사용 가능한 도구가 변경될 때 알림을 받을 컨슈머 추가
        spec.toolsChangeConsumer((List<McpSchema.Tool> tools) -> {
            // 도구 변경 처리
        });

        // 리소스 추가/제거 등 사용 가능한 리소스가 변경될 때 알림을 받을 컨슈머 추가
        spec.resourcesChangeConsumer((List<McpSchema.Resource> resources) -> {
            // 리소스 변경 처리
        });

        // 프롬프트 추가/제거 등 사용 가능한 프롬프트가 변경될 때 알림을 받을 컨슈머 추가
        spec.promptsChangeConsumer((List<McpSchema.Prompt> prompts) -> {
            // 프롬프트 변경 처리
        });

        // 서버로부터 로깅 메시지를 수신했을 때 알림을 받을 컨슈머 추가
        spec.loggingConsumer((McpSchema.LoggingMessageNotification log) -> {
            // 로그 메시지 처리
        });
    }
}
```

```java [Async]
@Component
public class CustomMcpAsyncClientCustomizer implements McpClientCustomizer<McpClient.AsyncSpec> {
    @Override
    public void customize(String serverConfigurationName, McpClient.AsyncSpec spec) {
        // 비동기 클라이언트 구성 커스터마이징
        spec.requestTimeout(Duration.ofSeconds(30));
    }
}
```

:::

`serverConfigurationName` 파라미터는 커스터마이저가 적용되고 MCP 클라이언트가 생성되는 대상 서버 구성의 이름입니다.

MCP 클라이언트 자동 구성은 애플리케이션 컨텍스트에 있는 모든 커스터마이저를 자동으로 감지하고 적용합니다.

## MCP 클라이언트 어노테이션 {#_mcp_client_annotations}

MCP Client Boot Starter는 다양한 MCP 클라이언트 작업을 처리하기 위해 어노테이션이 지정된 메서드를 자동으로 감지하고 등록합니다:

- **@McpLogging** - MCP 서버로부터의 로깅 메시지 알림 처리
- **@McpSampling** - LLM 생성을 위한 MCP 서버로부터의 샘플링 요청 처리
- **@McpElicitation** - 사용자로부터 추가 정보를 수집하기 위한 유도(elicitation) 요청 처리
- **@McpProgress** - 장기 실행 작업에 대한 진행률 알림 처리
- **@McpToolListChanged** - 서버의 도구 목록이 변경되었을 때의 알림 처리
- **@McpResourceListChanged** - 서버의 리소스 목록이 변경되었을 때의 알림 처리
- **@McpPromptListChanged** - 서버의 프롬프트 목록이 변경되었을 때의 알림 처리

사용 예제:

```java
@Component
public class McpClientHandlers {

    @McpLogging(clients = "server1")
    public void handleLoggingMessage(LoggingMessageNotification notification) {
        System.out.println("Received log: " + notification.level() +
                          " - " + notification.data());
    }

    @McpSampling(clients = "server1")
    public CreateMessageResult handleSamplingRequest(CreateMessageRequest request) {
        // 요청을 처리하고 응답 생성
        String response = generateLLMResponse(request);

        return CreateMessageResult.builder(Role.ASSISTANT, response, "gpt-5.4-mini")
            .build();
    }

    @McpProgress(clients = "server1")
    public void handleProgressNotification(ProgressNotification notification) {
        double percentage = notification.progress() * 100;
        System.out.println(String.format("Progress: %.2f%% - %s",
            percentage, notification.message()));
    }

    @McpToolListChanged(clients = "server1")
    public void handleToolListChanged(List<McpSchema.Tool> updatedTools) {
        System.out.println("Tool list updated: " + updatedTools.size() + " tools available");
        // 로컬 도구 레지스트리 업데이트
        toolRegistry.updateTools(updatedTools);
    }
}
```

어노테이션은 동기 및 비동기 구현을 모두 지원하며, `clients` 파라미터를 사용하여 특정 클라이언트에 맞게 구성할 수 있습니다:

```java
@McpLogging(clients = "server1")
public void handleServer1Logs(LoggingMessageNotification notification) {
    // 특정 서버의 로그 처리
    logToFile("server1.log", notification);
}

@McpSampling(clients = "server1")
public Mono<CreateMessageResult> handleAsyncSampling(CreateMessageRequest request) {
    return Mono.fromCallable(() -> {
        String response = generateLLMResponse(request);
        return CreateMessageResult.builder(Role.ASSISTANT, response, "gpt-5.4-mini")
            .build();
    }).subscribeOn(Schedulers.boundedElastic());
}
```

사용 가능한 모든 어노테이션 및 사용 패턴에 대한 자세한 내용은 [MCP Client Annotations](../annotations/client.md) 문서를 참조하세요.

## 사용 예제 {#_usage_example}

프로젝트에 적절한 스타터 의존성을 추가하고 `application.properties` 또는 `application.yml`에서 클라이언트를 구성합니다:

```yaml
spring:
  ai:
    mcp:
      client:
        enabled: true
        name: my-mcp-client
        version: 1.0.0
        request-timeout: 30s
        type: SYNC  # 또는 리액티브 애플리케이션의 경우 ASYNC
        root-change-notification: false
        streamable-http:
          connections:
            server1:
              url: http://localhost:8080
            server2:
              url: http://otherserver:8081
              endpoint: /mcp
        stdio:
          connections:
            server3:
              command: /path/to/server
              args:
                - --port=8080
                - --mode=production
              env:
                API_KEY: your-api-key
                DEBUG: "true"
```

MCP 클라이언트 빈이 자동으로 구성되어 주입할 수 있는 상태가 됩니다:

```java
@Autowired
private List<McpSyncClient> mcpSyncClients;  // 동기 클라이언트용

// 또는

@Autowired
private List<McpAsyncClient> mcpAsyncClients;  // 비동기 클라이언트용
```

도구 콜백이 활성화되어 있으면(기본 동작), 모든 MCP 클라이언트에 등록된 MCP 도구가 `ToolCallbackProvider` 인스턴스로 제공됩니다:

```java
@Autowired
private SyncMcpToolCallbackProvider toolCallbackProvider;
ToolCallback[] toolCallbacks = toolCallbackProvider.getToolCallbacks();
```

## 예제 애플리케이션 {#_example_applications}

- [Brave Web Search Chatbot](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/web-search/brave-chatbot) - Model Context Protocol을 사용하여 웹 검색 서버와 상호작용하는 챗봇입니다.
- [Default MCP Client Starter](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/client-starter/starter-default-client) - 기본 `spring-ai-starter-mcp-client` MCP Client Boot Starter를 사용하는 간단한 예제입니다.
- [WebFlux MCP Client Starter](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/client-starter/starter-webflux-client) - `spring-ai-starter-mcp-client-webflux` MCP Client Boot Starter를 사용하는 간단한 예제입니다.
- [Modern MCP Client](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/modern-migration/modern-client-from-legacy) - 최신 연결을 사용하는 동기 클라이언트 예제로, 클라이언트 스코프, `ToolContext`를 사용하는 어노테이션 기반 유도 및 진행률 핸들러, 목록 변경 핸들러, 최신 연결과 레거시 연결을 함께 사용하는 방법을 보여줍니다.
- [Asynchronous Modern MCP Client](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/modern-migration/modern-client-async) - `spring.ai.mcp.client.type=ASYNC`를 사용하는 동일한 클라이언트 예제로, 리액티브 핸들러, 호출자 ID 및 리액티브 변경 알림을 다룹니다.
- [Migrating to the Modern Protocol](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/modern-migration) - 동일한 티켓 애플리케이션을 레거시 및 최신 프로토콜에서 각각 서버 및 클라이언트로 구현하고 각 마이그레이션 단계의 변경 사항을 다룹니다.

## 추가 리소스 {#_additional_resources}

- [Spring AI Documentation](https://docs.spring.io/spring-ai/reference/)
- [Model Context Protocol Specification](https://modelcontextprotocol.io/specification/latest)
- [Spring Boot Auto-configuration](https://docs.spring.io/spring-boot/docs/current/reference/html/features.html#features.developing-auto-configuration)

## 이 섹션의 내용 {#_in_this_section}

- [Client Transports](./transports.md)
- [MCP 2026-07-28 Connections](./modern.md)
- [MCP Tool Callbacks](./tools.md)