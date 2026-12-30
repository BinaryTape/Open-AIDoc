# MCP Server Boot Starter

[Model Context Protocol(MCP) 서버](https://modelcontextprotocol.io/docs/learn/server-concepts)는 표준화된 프로토콜 인터페이스를 통해 AI 애플리케이션에 특정 기능을 노출하는 프로그램입니다.
각 서버는 특정 도메인에 특화된 기능을 제공합니다.

Spring AI MCP Server Boot Starter는 Spring Boot 애플리케이션에서 [MCP 서버](https://modelcontextprotocol.io/docs/learn/server-concepts)를 설정하기 위한 자동 구성을 제공합니다.
이를 통해 MCP 서버 기능을 Spring Boot의 자동 구성 시스템과 매끄럽게 통합할 수 있습니다.

MCP Server Boot Starter는 다음을 제공합니다:

- 도구(tools), 리소스(resources), 프롬프트(prompts)를 포함한 MCP 서버 컴포넌트의 자동 구성
- STDIO, SSE, Streamable-HTTP, Stateless 및 2026-07-28 서버를 포함한 다양한 MCP 프로토콜 버전 지원
- 동기 및 비동기 동작 모드 모두 지원
- 다양한 트랜스포트 계층(transport layer) 옵션
- 유연한 도구, 리소스 및 프롬프트 명세(specification)
- 변경 알림(Change notification) 기능
- 자동 빈 스캐닝 및 등록을 지원하는 [어노테이션 기반 서버 개발](../annotations/server.md)

::: warning
HTTP 기반 서버 트랜스포트(SSE, Streamable-HTTP, Stateless)는 기본적으로 인증되지 않은 JSON-RPC 엔드포인트를 노출합니다.
스타터 자체적으로는 어떠한 인증이나 인가도 적용하지 않으므로, 해당 엔드포인트에 접근할 수 있는 모든 클라이언트가 등록된 모든 도구, 리소스, 프롬프트를 조회하고 호출할 수 있습니다.
localhost에서만 수신 대기하는 서버일지라도 반드시 MCP 서버 앞단에 보안 경계를 구축해야 합니다.
로컬 브라우저에서 열린 웹 페이지는 교차 출처 요청(cross-origin requests) 및 DNS 리바인딩(DNS rebinding)을 통해 localhost 서버에 접근할 수 있습니다.
자세한 내용은 [MCP 서버 보안 설정](#securing-the-mcp-server)을 참조하세요.

이는 네트워크로 접근할 수 없는 `STDIO` 트랜스포트에는 적용되지 않습니다. 클라이언트가 서버를 자식 프로세스로 시작하고 표준 입출력을 통해 메시지를 교환하기 때문입니다.
:::

## MCP Server Boot Starter 목록 {#_mcp_server_boot_starters}

MCP 서버는 다양한 프로토콜과 트랜스포트 메커니즘을 지원합니다.
전용 스타터와 올바른 `spring.ai.mcp.server.protocol` 프로퍼티를 사용하여 서버를 구성하세요:

### STDIO {#_stdio}

| 서버 유형 | 의존성 | 프로퍼티 |
| --- | --- | --- |
| [표준 입출력 (STDIO)](./stdio-sse.md) | `spring-ai-starter-mcp-server` | `spring.ai.mcp.server.stdio=true` |
| [MCP 2026-07-28 STDIO](./modern.md#_stdio_server) | `spring-ai-starter-mcp-server` | `spring.ai.mcp.server.stdio=true` 및 `spring.ai.mcp.server.protocol=MODERN` |

### WebMVC {#_webmvc}

<table>
<tbody>
<tr>
<td>

서버 유형

</td>
<td>

의존성

</td>
<td>

프로퍼티

</td>
</tr>
<tr>
<td>

[SSE WebMVC](./stdio-sse.md#_sse_webmvc_server) (2.0.0부터 지원 중단됨, 대신 STREAMABLE 사용)

</td>
<td>

`spring-ai-starter-mcp-server-webmvc`

</td>
<td>

`spring.ai.mcp.server.protocol=SSE`

</td>
</tr>
<tr>
<td>

[Streamable-HTTP WebMVC](./streamable-http.md#_streamable_http_webmvc_server)

</td>
<td>

`spring-ai-starter-mcp-server-webmvc`

</td>
<td>

`spring.ai.mcp.server.protocol=STREAMABLE`

</td>
</tr>
<tr>
<td>

[Stateless WebMVC](./stateless.md#_stateless_webmvc_server)

</td>
<td>

`spring-ai-starter-mcp-server-webmvc`

</td>
<td>

`spring.ai.mcp.server.protocol=STATELESS`

</td>
</tr>
<tr>
<td>

[MCP 2026-07-28 WebMVC](./modern.md#_webmvc_server)

</td>
<td>

`spring-ai-starter-mcp-server-webmvc`

</td>
<td>

`spring.ai.mcp.server.protocol=MODERN`

</td>
</tr>
</tbody>
</table>

### WebFlux (Reactive) {#_webflux_reactive}

<table>
<tbody>
<tr>
<td>

서버 유형

</td>
<td>

의존성

</td>
<td>

프로퍼티

</td>
</tr>
<tr>
<td>

[SSE WebFlux](./stdio-sse.md#_sse_webflux_server) (2.0.0부터 지원 중단됨, 대신 STREAMABLE 사용)

</td>
<td>

`spring-ai-starter-mcp-server-webflux`

</td>
<td>

`spring.ai.mcp.server.protocol=SSE`

</td>
</tr>
<tr>
<td>

[Streamable-HTTP WebFlux](./streamable-http.md#_streamable_http_webflux_server)

</td>
<td>

`spring-ai-starter-mcp-server-webflux`

</td>
<td>

`spring.ai.mcp.server.protocol=STREAMABLE`

</td>
</tr>
<tr>
<td>

[Stateless WebFlux](./stateless.md#_stateless_webflux_server)

</td>
<td>

`spring-ai-starter-mcp-server-webflux`

</td>
<td>

`spring.ai.mcp.server.protocol=STATELESS`

</td>
</tr>
<tr>
<td>

[MCP 2026-07-28 WebFlux](./modern.md#_webflux_server)

</td>
<td>

`spring-ai-starter-mcp-server-webflux`

</td>
<td>

`spring.ai.mcp.server.protocol=MODERN`

</td>
</tr>
</tbody>
</table>

## 서버 기능(Capabilities) {#_server_capabilities}

서버 및 트랜스포트 유형에 따라 MCP 서버는 다음과 같은 다양한 기능을 지원할 수 있습니다:

- ***도구(Tools)*** - 언어 모델이 호출할 수 있는 도구를 서버에서 노출할 수 있도록 지원
- ***리소스(Resources)*** - 서버가 클라이언트에 리소스를 노출할 수 있는 표준화된 방법 제공
- ***프롬프트(Prompts)*** - 서버가 클라이언트에 프롬프트 템플릿을 노출할 수 있는 표준화된 방법 제공
- ***유틸리티/자동완성(Utility/Completions)*** - 프롬프트 및 리소스 URI에 대한 인자 자동완성 추천을 제공하는 표준화된 방법 제공
- ***유틸리티/로깅(Utility/Logging)*** - 클라이언트에 정형화된 로그 메시지를 전송하는 표준화된 방법 제공
- ***유틸리티/진행률(Utility/Progress)*** - 알림 메시지를 통해 오래 실행되는 작업의 진행률을 추적하는 선택적 기능 제공
- ***유틸리티/핑(Utility/Ping)*** - 서버가 자신의 상태를 보고할 수 있는 선택적 헬스 체크 메커니즘 제공

모든 기능은 기본적으로 활성화되어 있습니다.
기능을 비활성화하면 서버가 해당하는 기능을 클라이언트에 등록하고 노출하지 않습니다.

## 서버 프로토콜 {#_server_protocols}

MCP는 다음을 포함한 여러 프로토콜 유형을 제공합니다:

- [***STDIO***](./stdio-sse.md) - 클라이언트가 서버를 자식 프로세스로 시작하고 표준 입력과 표준 출력을 통해 통신합니다.
  `STDIO`를 활성화하려면 `spring.ai.mcp.server.stdio=true`로 설정하세요.
- [***SSE***](./stdio-sse.md#_sse_webmvc_server) (2.0.0부터 지원 중단됨) - 실시간 업데이트를 위한 Server-Sent Events 프로토콜입니다.
  서버는 여러 클라이언트 연결을 처리할 수 있는 독립 프로세스로 동작합니다.
  활성화하려면 `spring.ai.mcp.server.protocol=SSE`로 설정하세요.
- [***Streamable-HTTP***](./streamable-http.md) - [Streamable HTTP 트랜스포트](https://modelcontextprotocol.io/specification/2025-06-18/basic/transports#streamable-http)를 사용하면 MCP 서버가 HTTP POST 및 GET 요청을 사용하여 여러 클라이언트 연결을 처리할 수 있는 독립 프로세스로 동작하며, 여러 서버 메시지에 대해 선택적으로 Server-Sent Events(SSE) 스트리밍을 지원합니다.
  이 프로토콜은 SSE 트랜스포트를 대체합니다.
  `STREAMABLE` 프로토콜을 활성화하려면 `spring.ai.mcp.server.protocol=STREAMABLE`로 설정하세요.
- [***Stateless***](./stateless.md) - Stateless MCP 서버는 요청 간에 세션 상태를 유지하지 않는 간소화된 배포를 위해 설계되었습니다.
  마이크로서비스 아키텍처 및 클라우드 네이티브 배포에 이상적입니다.
  `STATELESS` 프로토콜을 활성화하려면 `spring.ai.mcp.server.protocol=STATELESS`로 설정하세요.
- [***MCP 2026-07-28***](./modern.md) - 스펙의 2026-07-28 개정판에는 `initialize` 핸드셰이크와 세션이 없으므로 모든 서버 인스턴스가 어떤 요청에도 응답할 수 있습니다.
  활성화하려면 `spring.ai.mcp.server.protocol=MODERN`으로 설정하세요.
  WebMVC, WebFlux, STDIO에서 사용할 수 있습니다.

세션을 사용하는 WebMVC 또는 WebFlux 서버에는 `STREAMABLE` 프로토콜을 권장합니다. `spring.ai.mcp.server.protocol=STREAMABLE`을 명시적으로 설정하세요.
`protocol` 프로퍼티가 없으면 WebMVC 또는 WebFlux 서버는 지원 중단된 `SSE` 프로토콜을 사용합니다.
2026-07-28 서버와 다른 서버 중 선택하는 방법은 [Modern 또는 Legacy?](../index.md#modern-or-legacy)를 참조하세요.

## MCP 서버 보안 설정 {#securing-the-mcp-server}

MCP 서버 트랜스포트는 의도적으로 인증에 구애받지 않도록(authentication-agnostic) 설계되었습니다. 자동 구성은 엔드포인트를 연결하지만 인증이나 인가를 강제하지는 않습니다.
다른 Spring 웹 엔드포인트와 마찬가지로 HTTP 기반 MCP 서버(SSE, Streamable-HTTP, Stateless)의 보안 설정은 앞단에 추가하는 전용 보안 계층의 역할이며, 트랜스포트에서 제공하지 않습니다.
보안 라이브러리의 예로는 Spring Security와 Spring AI 외부에서 관리되는 커뮤니티 프로젝트인 [MCP Security](../security.md)가 있습니다.

::: warning
기본 구성에서 MCP 엔드포인트(기본값: `POST /mcp`)는 모든 요청을 허용하므로, 네트워크로 접근 가능한 모든 클라이언트가 자격 증명 없이 등록된 도구, 리소스 및 프롬프트를 열거하고 호출할 수 있습니다.
도구, 리소스 또는 프롬프트의 등록은 이를 외부에 노출하기로 결정한 것으로 간주해야 하며, localhost에서만 수신 대기하더라도 엔드포인트를 보호해야 합니다.
:::

또한 트랜스포트는 기본적으로 수신 요청의 `Origin` 헤더를 검증하지 않습니다.
MCP 스펙에서는 악성 웹 페이지가 브라우저를 사용하여 localhost나 프라이빗 네트워크에 있는 MCP 서버로 요청을 보내는 DNS 리바인딩 공격을 방지하기 위해 서버가 `Origin`을 검증하도록 요구합니다.
기본적으로 로컬 출처만 허용하는 MCP Security와 같이 `Origin`을 검증하는 보안 계층이나 리버스 프록시를 사용하세요.
또는 빌더의 `securityValidator(…)` 메서드를 통해 `DefaultServerTransportSecurityValidator`로 구성된 자체 트랜스포트 빈을 정의하여 자동 구성된 트랜스포트를 대체할 수 있습니다.

## 동기/비동기 서버 API 옵션 {#_syncasync_server_api_options}

MCP Server API는 명령형(즉, 동기식) 및 반응형(예: 비동기식) 프로그래밍 모델을 모두 지원합니다.

- ***동기 서버(Synchronous Server)*** - `McpSyncServer`를 사용하여 구현된 기본 서버 유형입니다.
  애플리케이션의 직관적인 요청-응답 패턴을 위해 설계되었습니다.
  이 서버 유형을 활성화하려면 구성에서 `spring.ai.mcp.server.type=SYNC`로 설정하세요.
  활성화되면 동기식 도구 명세 구성을 자동으로 처리합니다.

***참고:*** SYNC 서버는 동기식 MCP 어노테이션이 지정된 메서드만 등록합니다.
비동기 메서드는 무시됩니다.

- ***비동기 서버(Asynchronous Server)*** - 비동기 서버 구현은 `McpAsyncServer`를 사용하며 넌블로킹(non-blocking) 작업에 최적화되어 있습니다.
  이 서버 유형을 활성화하려면 애플리케이션을 `spring.ai.mcp.server.type=ASYNC`로 구성하세요.
  이 서버 유형은 내장된 Project Reactor 지원을 통해 비동기 도구 명세를 자동으로 설정합니다.

***참고:*** ASYNC 서버는 비동기식 MCP 어노테이션이 지정된 메서드만 등록합니다.
동기 메서드는 무시됩니다.

## MCP 서버 어노테이션 {#_mcp_server_annotations}

MCP Server Boot Starter는 어노테이션 기반 서버 개발을 완벽히 지원하므로, 수동 구성 대신 선언적인 Java 어노테이션을 사용하여 MCP 서버를 생성할 수 있습니다.

### 핵심 어노테이션 {#_key_annotations}

- ***[@McpTool](../annotations/server.md#_mcptool)*** - 자동 JSON 스키마 생성을 통해 메서드를 MCP 도구로 표시
- ***[@McpResource](../annotations/server.md#_mcpresource)*** - URI 템플릿을 통해 리소스에 대한 접근 제공
- ***[@McpPrompt](../annotations/server.md#_mcpprompt)*** - AI 상호작용을 위한 프롬프트 메시지 생성
- ***[@McpComplete](../annotations/server.md#_mcpcomplete)*** - 프롬프트에 대한 자동완성 기능 제공

### 특수 파라미터 {#_special_parameters}

어노테이션 시스템은 추가 컨텍스트를 제공하는 [특수 파라미터 유형](../annotations/special-params.md)을 지원합니다:

- ***`McpMeta`*** - MCP 요청의 메타데이터에 접근
- ***`@McpProgressToken`*** - 오래 실행되는 작업을 위한 진행률 토큰 수신
- ***`McpSyncServerExchange`/`McpAsyncServerExchange`*** - 고급 작업을 위한 전체 서버 컨텍스트
- ***`McpTransportContext`*** - Stateless 작업을 위한 가벼운 컨텍스트
- ***`CallToolRequest`*** - 유연한 도구를 위한 동적 스키마 지원

### 간단한 예제 {#_simple_example}

```java
@Component
public class CalculatorTools {

    @McpTool(name = "add", description = "Add two numbers together")
    public int add(
            @McpToolParam(description = "First number", required = true) int a,
            @McpToolParam(description = "Second number", required = true) int b) {
        return a + b;
    }

    @McpResource(uri = "config://{key}", name = "Configuration")
    public String getConfig(String key) {
        return configData.get(key);
    }
}
```

### McpTransportContext에 데이터 추가하기 {#_adding_data_to_mcptransportcontext}

기본적으로 `McpTransportContext`는 비어 있습니다(`McpTransportContext.EMPTY`).
이는 MCP 서버가 트랜스포트에 구애받지 않도록 설계되었기 때문입니다.

도구 내에서 트랜스포트 관련 메타데이터(예: HTTP 헤더, 원격 호스트 등)가 필요한 경우, [트랜스포트 커스터마이저](#_customizing_the_server_and_the_transport)를 사용하여 트랜스포트 프로바이더에 `TransportContextExtractor`를 구성하세요.

WebMVC의 경우:

```java
@Bean
public McpServerCustomizer<WebMvcStreamableServerTransportProvider.Builder> transportCustomizer() {
    return builder -> builder.contextExtractor(serverRequest -> {
        String authorization = serverRequest.headers().firstHeader("Authorization");
        if (authorization == null) {
            return McpTransportContext.EMPTY;
        }
        return McpTransportContext.create(Map.of("authorization", authorization));
    });
}
```

WebFlux(reactive)의 경우:

```java
@Bean
public McpServerCustomizer<WebFluxStreamableServerTransportProvider.Builder> transportCustomizer() {
    return builder -> builder.contextExtractor(serverRequest -> {
        String authorization = serverRequest.headers().firstHeader("Authorization");
        if (authorization == null) {
            return McpTransportContext.EMPTY;
        }
        return McpTransportContext.create(Map.of("authorization", authorization));
    });
}
```

구성이 완료되면 도구 내에서 `McpSyncRequestContext`(또는 `McpAsyncRequestContext`)를 통해 컨텍스트에 접근할 수 있습니다.

```java
@McpTool
public String accessProtectedResource(McpSyncRequestContext requestContext) {
    McpTransportContext context = requestContext.transportContext();
    String authorization = (String) context.get("authorization");

    return "Successfully accessed protected resource.";
}
```

### 자동 구성 {#_auto_configuration}

Spring Boot 자동 구성을 사용하면 어노테이션이 지정된 빈이 자동으로 감지되고 등록됩니다:

```java
@SpringBootApplication
public class McpServerApplication {
    public static void main(String[] args) {
        SpringApplication.run(McpServerApplication.class, args);
    }
}
```

자동 구성은 다음 작업을 수행합니다:

1. MCP 어노테이션이 있는 빈 스캔
2. 적절한 명세(specification) 생성
3. MCP 서버에 등록
4. 구성을 기반으로 동기 및 비동기 구현 처리

### 구성 프로퍼티 {#_configuration_properties}

서버 어노테이션 스캐너를 구성합니다:

```yaml
spring:
  ai:
    mcp:
      server:
        type: SYNC  # or ASYNC
        annotation-scanner:
          enabled: true
```

### 추가 자료 {#_additional_resources}

- [서버 어노테이션 레퍼런스](../annotations/server.md) - 서버 어노테이션 완전 가이드
- [특수 파라미터](../annotations/special-params.md) - 고급 파라미터 주입
- [예제](../annotations/examples.md) - 종합적인 예제 및 사용 사례

## 서버 및 트랜스포트 커스터마이징 {#_customizing_the_server_and_the_transport}

하나 이상의 커스터마이저 빈을 선언하면 자동 구성된 서버 및 HTTP 트랜스포트 빌더가 빌드되기 전에 이를 커스터마이징할 수 있습니다.
빌더와 일치하는 모든 커스터마이저 빈이 적용되며, `@Order` 또는 `Ordered`에 따라 순서가 지정됩니다.

서버 및 트랜스포트 빌더는 `McpServerCustomizer<B>`를 사용하여 커스터마이징하며, 여기서 `B`는 빌더 유형입니다.
타입 인자는 정확히 일치해야 합니다. 예를 들어 `StreamableSyncSpecification`이 아닌 `SyncSpecification<?>`이어야 하며, 그렇지 않으면 커스터마이저가 적용되지 않습니다:

| 컴포넌트 | 커스터마이저 |
| --- | --- |
| Sync 서버 | `McpServerCustomizer<McpServer.SyncSpecification<?>>` |
| Async 서버 | `McpServerCustomizer<McpServer.AsyncSpecification<?>>` |
| Stateless sync 서버 | `McpServerCustomizer<McpServer.StatelessSyncSpecification>` |
| Stateless async 서버 | `McpServerCustomizer<McpServer.StatelessAsyncSpecification>` |
| Modern 서버 | `McpServerCustomizer<io.modelcontextprotocol.modern.server.McpServer.Builder>` |
| Modern WebMVC 트랜스포트 | `McpServerCustomizer<WebMvcModernServerTransport.Builder>` |
| Modern WebFlux 트랜스포트 | `McpServerCustomizer<WebFluxMcpTransport.Builder>` |
| Streamable-HTTP WebMVC 트랜스포트 | `McpServerCustomizer<WebMvcStreamableServerTransportProvider.Builder>` |
| Streamable-HTTP WebFlux 트랜스포트 | `McpServerCustomizer<WebFluxStreamableServerTransportProvider.Builder>` |
| Stateless WebMVC 트랜스포트 | `McpServerCustomizer<WebMvcStatelessServerTransport.Builder>` |
| Stateless WebFlux 트랜스포트 | `McpServerCustomizer<WebFluxStatelessServerTransport.Builder>` |
| SSE WebMVC 트랜스포트 | `McpServerCustomizer<WebMvcSseServerTransportProvider.Builder>` |
| SSE WebFlux 트랜스포트 | `McpServerCustomizer<WebFluxSseServerTransportProvider.Builder>` |

트랜스포트 빈을 아예 교체하는 것과 달리, 커스터마이저는 엔드포인트나 keep-alive 간격과 같이 자동 구성이 `spring.ai.mcp.server` 프로퍼티로부터 파생한 값들을 그대로 유지합니다.
예제는 [McpTransportContext에 데이터 추가하기](#_adding_data_to_mcptransportcontext)를 참조하세요.

## 예제 애플리케이션 {#_example_applications}

- [Weather Server (SSE WebFlux)](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/weather/starter-webflux-server) - WebFlux 트랜스포트를 사용하는 Spring AI MCP Server Boot Starter
- [Weather Server (STDIO)](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/weather/starter-stdio-server) - STDIO 트랜스포트를 사용하는 Spring AI MCP Server Boot Starter
- [Weather Server Manual Configuration](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/weather/manual-webflux-server) - 자동 구성을 사용하지 않고 Java SDK를 사용하여 수동으로 서버를 구성하는 Spring AI MCP Server Boot Starter

## 추가 자료 {#_additional_resources_2}

- [MCP 서버 어노테이션](../annotations/server.md) - 어노테이션을 활용한 선언적 서버 개발
- [특수 파라미터](../annotations/special-params.md) - 고급 파라미터 주입 및 컨텍스트 접근
- [MCP 어노테이션 예제](../annotations/examples.md) - 종합적인 예제 및 사용 사례
- [Spring AI 문서](https://docs.spring.io/spring-ai/reference/)
- [Model Context Protocol 명세](https://modelcontextprotocol.io/specification)
- [Spring Boot 자동 구성](https://docs.spring.io/spring-boot/docs/current/reference/html/features.html#features.developing-auto-configuration)