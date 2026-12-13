# Model Context Protocol (MCP)

::: tip
***MCP가 처음이신가요?*** 빠른 소개와 실습 예제가 포함된 [Getting Started with MCP](../../guides/getting-started-mcp.md) 가이드부터 시작해 보세요.
:::

[Model Context Protocol](https://modelcontextprotocol.org/docs/concepts/architecture)(MCP)은 AI 모델이 외부 도구 및 리소스와 정형화된 방식으로 상호작용할 수 있도록 해주는 표준화된 프로토콜입니다.
AI 모델과 현실 세계 사이를 잇는 다리 역할을 한다고 볼 수 있으며, 일관된 인터페이스를 통해 데이터베이스, API, 파일 시스템 및 기타 외부 서비스에 접근할 수 있도록 해줍니다.
다양한 환경에서 유연하게 사용할 수 있도록 여러 트랜스포트(transport) 메커니즘을 지원합니다.

[MCP Java SDK](https://modelcontextprotocol.io/sdk/java/mcp-overview)는 Model Context Protocol의 Java 구현체를 제공하여, 동기 및 비동기 통신 패턴을 통해 AI 모델 및 도구와의 표준화된 상호작용을 가능하게 합니다.

Spring AI는 전용 Boot Starter 및 MCP Java 어노테이션을 통해 포괄적인 MCP 지원을 제공하므로, 외부 시스템과 원활하게 연결되는 정교한 AI 기반 애플리케이션을 손쉽게 구축할 수 있습니다.
즉, Spring 개발자는 MCP 서버를 사용하는 AI 애플리케이션을 구축하는 것부터 Spring 기반 서비스를 더 넓은 AI 커뮤니티에 노출하는 MCP 서버를 생성하는 것까지 MCP 생태계의 양쪽 영역 모두에 참여할 수 있습니다.
[Spring Initializer](https://start.spring.io)를 사용하여 MCP가 지원되는 AI 애플리케이션을 빠르게 시작해 보세요.

## MCP Java SDK 아키텍처 {#_mcp_java_sdk_architecture}

::: tip
이 섹션에서는 [MCP Java SDK 아키텍처](https://modelcontextprotocol.io/sdk/java/mcp-overview)에 대한 개요를 제공합니다.
Spring AI MCP 연동에 대한 내용은 [Spring AI MCP Boot Starters](#_spring_ai_mcp_integration) 문서를 참조하세요.
:::

Java MCP 구현체는 유지보수성과 유연성을 위해 관심사를 분리하는 3계층 아키텍처를 따릅니다:

![MCP Stack Architecture](/spring-ai/mcp/mcp-stack.svg)

*MCP 스택 아키텍처*

### 클라이언트/서버 계층 (상위) {#_clientserver_layer_top}

최상위 계층은 주요 애플리케이션 로직과 프로토콜 작업을 처리합니다:

- **McpClient** - 클라이언트 측 작업 및 서버 연결 관리
- **McpServer** - 서버 측 프로토콜 작업 및 클라이언트 요청 처리
- 두 컴포넌트 모두 통신 관리를 위해 하위의 세션 계층을 활용

### 세션 계층 (중간) {#_session_layer_middle}

중간 계층은 통신 패턴을 관리하고 연결 상태를 유지합니다:

- **McpSession** - 핵심 세션 관리 인터페이스
- **McpClientSession** - 클라이언트 전용 세션 구현체
- **McpServerSession** - 서버 전용 세션 구현체

### 트랜스포트 계층 (하위) {#_transport_layer_bottom}

최하위 계층은 실제 메시지 전송 및 직렬화를 처리합니다:

- **McpTransport** - JSON-RPC 메시지 직렬화 및 역직렬화 관리
- 여러 트랜스포트 구현체(STDIO, HTTP/SSE, Streamable-HTTP 등) 지원
- 모든 상위 수준 통신의 기반 제공

<table>
<thead>
<tr>
<th>

[MCP Client](https://modelcontextprotocol.io/sdk/java/mcp-client)

</th>
<th>

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

MCP 클라이언트는 Model Context Protocol(MCP) 아키텍처의 핵심 컴포넌트로, MCP 서버와의 연결을 수립하고 관리하는 역할을 담당합니다. 프로토콜의 클라이언트 측을 구현하며 다음과 같은 작업을 처리합니다:

- 서버와의 호환성을 보장하기 위한 프로토콜 버전 협상
- 사용 가능한 기능을 결정하기 위한 기능(capability) 협상
- 메시지 전송 및 JSON-RPC 통신
- 도구(Tool) 탐색 및 실행
- 리소스 접근 및 관리
- 프롬프트 시스템과의 상호작용
- 선택적 기능:

  - Roots 관리
  - Sampling 지원

- 동기 및 비동기 작업
- 트랜스포트 옵션:

  - 프로세스 기반 통신을 위한 Stdio 기반 트랜스포트
  - Java HttpClient 기반 SSE 클라이언트 트랜스포트
  - 리액티브 HTTP 스트리밍을 위한 WebFlux SSE 클라이언트 트랜스포트

</td>
<td>

![Java MCP Client Architecture](/spring-ai/mcp/java-mcp-client-architecture.jpg)

</td>
</tr>
</tbody>
</table>

<table>
<thead>
<tr>
<th>

[MCP Server](https://modelcontextprotocol.io/sdk/java/mcp-server)

</th>
<th>

</th>
</tr>
</thead>
<tbody>
<tr>
<td>

MCP 서버는 Model Context Protocol(MCP) 아키텍처의 기반 컴포넌트로, 클라이언트에 도구, 리소스 및 기능을 제공합니다. 프로토콜의 서버 측을 구현하며 다음과 같은 역할을 담당합니다:

- 서버 측 프로토콜 작업 구현

  - 도구 노출 및 탐색
  - URI 기반 접근을 통한 리소스 관리
  - 프롬프트 템플릿 제공 및 처리
  - 클라이언트와의 기능(capability) 협상
  - 구조화된 로깅 및 알림

- 동시 클라이언트 연결 관리
- 동기 및 비동기 API 지원
- 트랜스포트 구현체:

  - Stdio, Streamable-HTTP, Stateless Streamable-HTTP, SSE

</td>
<td>

![Java MCP Server Architecture](/spring-ai/mcp/java-mcp-server-architecture.jpg)

</td>
</tr>
</tbody>
</table>

저수준 MCP Client/Server API를 사용하는 구체적인 구현 지침은 [MCP Java SDK 문서](https://modelcontextprotocol.io/sdk/java/mcp-overview)를 참조하세요.
Spring Boot를 사용하여 보다 간소하게 설정하려면 아래에 설명된 MCP Boot Starter를 사용하세요.

## Spring AI MCP 연동 {#_spring_ai_mcp_integration}

Spring AI는 다음 Spring Boot starter를 통해 MCP 연동을 제공합니다:

### [클라이언트 Starter](mcp-client-boot-starter-docs.html) {#_client_startersmcp_client_boot_starter_docs_html}

- `spring-ai-starter-mcp-client` - `STDIO`, 서블릿 기반 `Streamable-HTTP`, `Stateless Streamable-HTTP` 및 `SSE` 지원을 제공하는 핵심 starter
- `spring-ai-starter-mcp-client-webflux` - WebFlux 기반 `Streamable-HTTP`, `Stateless Streamable-HTTP` 및 `SSE` 트랜스포트 구현체

두 starter의 Streamable-HTTP 연결 모두 MCP 2026-07-28("modern") 프로토콜 리비전을 지원할 수 있습니다. 자세한 내용은 [Modern Connections](./mcp-client-boot-starter-docs.md#mcp-modern-connections)를 참조하세요.

### [서버 Starter](mcp-server-boot-starter-docs.html) {#_server_startersmcp_server_boot_starter_docs_html}

#### STDIO {#_stdio}

| 서버 유형 | 의존성 | 프로퍼티 |
| --- | --- | --- |
| [Standard Input/Output (STDIO)](./mcp-stdio-sse-server-boot-starter-docs.md) | `spring-ai-starter-mcp-server` | `spring.ai.mcp.server.stdio=true` |
| [Modern STDIO](./mcp-modern-server-boot-starter-docs.md#_stdio_server) | `spring-ai-starter-mcp-server` | `spring.ai.mcp.server.stdio=true` 및 `spring.ai.mcp.server.protocol=MODERN` |

#### WebMVC {#_webmvc}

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

[SSE WebMVC](./mcp-stdio-sse-server-boot-starter-docs.md#_sse_webmvc_server)

</td>
<td>

`spring-ai-starter-mcp-server-webmvc`

</td>
<td>

`spring.ai.mcp.server.protocol=SSE` 또는 비워둠

</td>
</tr>
<tr>
<td>

[Streamable-HTTP WebMVC](./mcp-streamable-http-server-boot-starter-docs.md#_streamable_http_webmvc_server)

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

[Stateless Streamable-HTTP WebMVC](./mcp-stateless-server-boot-starter-docs.md#_stateless_webmvc_server)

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

[Modern WebMVC](./mcp-modern-server-boot-starter-docs.md#_webmvc_server)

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

#### WebFlux (Reactive) {#_webflux_reactive}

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

[SSE WebFlux](./mcp-stdio-sse-server-boot-starter-docs.md#_sse_webflux_server)

</td>
<td>

`spring-ai-starter-mcp-server-webflux`

</td>
<td>

`spring.ai.mcp.server.protocol=SSE` 또는 비워둠

</td>
</tr>
<tr>
<td>

[Streamable-HTTP WebFlux](./mcp-streamable-http-server-boot-starter-docs.md#_streamable_http_webflux_server)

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

[Stateless Streamable-HTTP WebFlux](./mcp-stateless-server-boot-starter-docs.md#_stateless_webflux_server)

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

[Modern WebFlux](./mcp-modern-server-boot-starter-docs.md#_webflux_server)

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

## [Spring AI MCP 어노테이션](./mcp-annotations-overview.md) {#_spring_ai_mcp_annotations_mcp_annotations_overview_md}

프로그래밍 방식의 MCP 클라이언트 및 서버 구성 외에도, Spring AI는 [MCP 어노테이션](./mcp-annotations-overview.md) 모듈을 통해 MCP 서버와 클라이언트를 위한 어노테이션 기반 메서드 핸들링을 제공합니다.
이 방식은 Java 어노테이션을 활용한 깔끔하고 선언적인 프로그래밍 모델을 사용하여 MCP 작업의 생성과 등록을 간소화합니다.

MCP 어노테이션 모듈을 통해 개발자는 다음과 같은 작업을 수행할 수 있습니다:

- 간단한 어노테이션을 사용하여 MCP 도구, 리소스 및 프롬프트 생성
- 클라이언트 측 알림 및 요청을 선언적으로 처리
- 보일러플레이트 코드를 줄이고 유지보수성 향상
- 도구 파라미터에 대한 JSON 스키마 자동 생성
- 특수 파라미터 및 컨텍스트 정보 접근

주요 기능은 다음과 같습니다:

- [서버 어노테이션](./mcp-annotations-server.md): `@McpTool`, `@McpResource`, `@McpPrompt`, `@McpComplete`
- [클라이언트 어노테이션](./mcp-annotations-client.md): `@McpLogging`, `@McpSampling`, `@McpElicitation`, `@McpProgress`
- [특수 파라미터](./mcp-annotations-special-params.md): `McpSyncServerExchange`, `McpAsyncServerExchange`, `McpTransportContext`, `McpMeta`
- **자동 탐색(Automatic Discovery)**: 패키지 포함/제외 설정이 가능한 어노테이션 스캐닝
- **Spring Boot 통합**: MCP Boot Starter와의 매끄러운 통합

## Spring AI 2.0으로 업그레이드하기 {#_upgrading_to_spring_ai_2_0}

***Spring AI 2.0***부터는 Spring 전용 MCP 트랜스포트 구현체(`mcp-spring-webflux` 및 `mcp-spring-webmvc`)가 더 이상 MCP Java SDK에 포함되어 배포되지 않습니다. 해당 구현체들은 Spring AI 프로젝트 자체로 이전되었습니다. 이는 이러한 트랜스포트 아티팩트나 클래스를 직접 참조하는 애플리케이션의 경우 의존성 및 import 업데이트가 필요한 주요 변경 사항(breaking change)입니다.

### Maven 의존성 Group ID 변경 {#_maven_dependency_group_id_change}

`mcp-spring-webflux` 및 `mcp-spring-webmvc` 아티팩트가 `io.modelcontextprotocol.sdk` 그룹에서 `org.springframework.ai`로 이동되었습니다.

**이전 (MCP Java SDK &lt; 1.0.x 및 Spring AI &lt; 2.0.x)**

```xml
<dependency>
    <groupId>io.modelcontextprotocol.sdk</groupId>
    <artifactId>mcp-spring-webflux</artifactId>
</dependency>

<dependency>
    <groupId>io.modelcontextprotocol.sdk</groupId>
    <artifactId>mcp-spring-webmvc</artifactId>
</dependency>
```

**이후 (MCP Java SDK &gt;= 1.0.x 및 Spring AI &gt;= 2.0.x)**

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>mcp-spring-webflux</artifactId>
</dependency>

<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>mcp-spring-webmvc</artifactId>
</dependency>
```

::: info
`spring-ai-bom` 또는 Spring AI starter 의존성(`spring-ai-starter-mcp-server-webflux`, `spring-ai-starter-mcp-server-webmvc`, `spring-ai-starter-mcp-client-webflux`)을 사용하는 경우 BOM에서 자동으로 관리하므로 ***버전을 명시할 필요가 없습니다***.
:::

### Java 패키지 재배치 {#_java_package_relocation}

모든 트랜스포트 클래스가 `org.springframework.ai` 패키지로 재배치되었습니다.

**서버 트랜스포트 클래스**

| 클래스 | 이전 패키지 (MCP SDK) | 새 패키지 (Spring AI) |
| --- | --- | --- |
| `WebFluxSseServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webflux.transport` |
| `WebFluxStreamableServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webflux.transport` |
| `WebFluxStatelessServerTransport` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webflux.transport` |
| `WebMvcSseServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webmvc.transport` |
| `WebMvcStreamableServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webmvc.transport` |
| `WebMvcStatelessServerTransport` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webmvc.transport` |

**클라이언트 트랜스포트 클래스**

| 클래스 | 이전 패키지 (MCP SDK) | 새 패키지 (Spring AI) |
| --- | --- | --- |
| `WebFluxSseClientTransport` | `io.modelcontextprotocol.client.transport` | `org.springframework.ai.mcp.client.webflux.transport` |
| `WebClientStreamableHttpTransport` | `io.modelcontextprotocol.client.transport` | `org.springframework.ai.mcp.client.webflux.transport` |

**import 업데이트 예시**

```java
// 이전
import io.modelcontextprotocol.server.transport.WebFluxSseServerTransportProvider;
import io.modelcontextprotocol.server.transport.WebMvcSseServerTransportProvider;
import io.modelcontextprotocol.client.transport.WebFluxSseClientTransport;
import io.modelcontextprotocol.client.transport.WebClientStreamableHttpTransport;

// 이후
import org.springframework.ai.mcp.server.webflux.transport.WebFluxSseServerTransportProvider;
import org.springframework.ai.mcp.server.webmvc.transport.WebMvcSseServerTransportProvider;
import org.springframework.ai.mcp.client.webflux.transport.WebFluxSseClientTransport;
import org.springframework.ai.mcp.client.webflux.transport.WebClientStreamableHttpTransport;
```

### MCP SDK 버전 요구사항 {#_mcp_sdk_version_requirement}

Spring AI 2.0은 ***MCP Java SDK 1.0.0***(RC1 이상)을 필요로 합니다. SDK 버전이 `0.18.x`에서 `1.0.x` 릴리스 라인으로 상향되었습니다. 이에 맞춰 BOM 또는 명시적 버전을 업데이트하세요.

### Spring Boot 자동 구성(Auto-configuration) 사용자 {#_spring_boot_auto_configuration_users}

Spring AI starter를 통한 ***Spring Boot 자동 구성에만 전적으로 의존***하는 경우, Java 코드를 변경할 필요가 ***없습니다***. 자동 구성은 이미 내부적으로 새 패키지를 참조하도록 업데이트되었습니다. 위에 설명된 대로 `pom.xml`/`build.gradle`의 의존성 좌표만 업데이트하면 됩니다.

## 추가 자료 {#_additional_resources}

- [MCP 어노테이션 문서](./mcp-annotations-overview.md)
- [MCP Client Boot Starter 문서](mcp-client-boot-starter-docs.html)
- [MCP Server Boot Starter 문서](mcp-server-boot-starter-docs.html)
- [MCP 유틸리티 문서](mcp-helpers.html)
- [Model Context Protocol 사양](https://modelcontextprotocol.github.io/specification/)