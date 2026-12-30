# Model Context Protocol (MCP)

[Model Context Protocol](https://modelcontextprotocol.io) (MCP)은 AI 애플리케이션이 다른 프로그램이 제공하는 도구, 리소스 및 프롬프트를 사용할 수 있도록 지원하는 개방형 프로토콜입니다.
MCP 서버는 이러한 기능들을 제공하고, AI 애플리케이션 내부의 MCP 클라이언트는 이를 호출합니다.

Spring AI는 양쪽 모두를 지원합니다.
애플리케이션은 마치 자체 도구인 것처럼 MCP 서버의 도구를 사용할 수 있으며, 자체 도구, 리소스 및 프롬프트를 MCP 서버로서 외부에 제공할 수도 있습니다.

<a id="mcp-architecture"></a>

![Spring AI 애플리케이션의 MCP 클라이언트와 서버](/spring-ai/mcp-architecture.svg)

애플리케이션이 바로 MCP *호스트(host)* 역할을 합니다.
연결되는 각 서버마다 하나의 MCP 클라이언트를 가지며, 애플리케이션의 `ChatClient`는 이 모든 클라이언트의 도구를 사용합니다.
각 서버는 특정 서비스를 래핑하며 해당 서비스 제공자에 의해 한 번만 구축됩니다.
따라서 M개의 애플리케이션과 N개의 서비스가 있을 때 M × N 대신 M + N개의 연동만 필요합니다. 각 애플리케이션은 MCP를 한 번만 구현하면 되고, 각 서비스도 MCP를 한 번만 제공하면 되기 때문입니다.

::: tip
MCP를 처음 접하시나요?
[MCP 서버 구축 및 사용](../tutorials/mcp.md) 튜토리얼을 통해 서버와 클라이언트를 단계별로 구축해 볼 수 있습니다.
:::

## Spring AI가 제공하는 기능 {#_what_spring_ai_adds}

Spring AI는 프로토콜을 구현한 [MCP Java SDK](https://java.sdk.modelcontextprotocol.io/latest/overview/)를 기반으로 구축되었습니다.
Spring AI는 그 위에 다음과 같은 기능들을 제공합니다:

- 구성 프로퍼티(configuration properties)로부터 MCP 클라이언트를 생성하고, 빈(Bean)으로부터 MCP 서버를 생성하는 Spring Boot 스타터.
- Spring AI 도구와의 브리지 역할: MCP 서버의 도구는 `ChatClient`가 사용할 수 있는 `ToolCallback` 인스턴스가 되며, 여러분의 `ToolCallback` 빈은 MCP 서버의 도구가 됩니다.
- 서버용 `@McpTool`, `@McpResource`, 클라이언트용 `@McpElicitation`과 같은 [MCP 애너테이션](./annotations/index.md).
- MCP 서버를 위한 Spring WebMVC 및 WebFlux 트랜스포트(Transport).

커뮤니티 프로젝트인 [MCP Security](https://github.com/spring-ai-community/mcp-security)를 통해 Spring AI MCP 서버 및 클라이언트에 OAuth 2.0 및 API 키 보안을 추가할 수 있습니다. 자세한 내용은 [MCP 보안](./security.md)을 참조하세요.

## Modern 또는 Legacy? {#modern-or-legacy}

MCP에는 두 세대가 있으며, Spring AI는 둘 다 지원합니다:

- **Modern**: 스펙의 [2026-07-28 개정판](https://modelcontextprotocol.io/specification/2026-07-28)입니다.
  핸드셰이크와 세션이 없으며, 모든 요청이 독립적으로 동작합니다.
- **Legacy**: 2025-11-25 개정판 및 이전 버전입니다.
  클라이언트와 서버가 `initialize` 핸드셰이크를 통해 세션을 설정합니다.

Legacy가 deprecated(사용 중단 예정)를 의미하는 것은 아닙니다. 두 세대 모두 지원되며, 하나의 애플리케이션에서 두 세대를 동시에 사용할 수도 있습니다.
다만 두 세대 간에는 직접 통신할 수 없으므로, 상대 측이 사용하는 세대를 선택해야 합니다.
Modern 클라이언트는 Legacy 서버를 호출할 수 없고, Legacy 클라이언트는 Modern 서버를 호출할 수 없습니다.

|  | Legacy | Modern (2026-07-28) |
| --- | --- | --- |
| 생명주기(Lifecycle) | `initialize` 핸드셰이크 후 세션 유지. | 없음. 모든 요청에 프로토콜 버전과 클라이언트 기능(capabilities) 정보가 포함됨. |
| 사용자 입력 | 서버가 클라이언트에 elicitation, sampling, roots 요청을 보냄. | 서버가 입력이 필요하다고 응답하면, 클라이언트가 응답을 포함하여 요청을 다시 보냄. Spring AI 클라이언트는 elicitation을 지원하지만 sampling은 지원하지 않음. |
| 서버 스케일링 | stateless 서버를 제외하고 세션이 서버 프로세스에 상주함. | 모든 서버 인스턴스가 어떤 요청이든 처리할 수 있음. |
| 연결당 클라이언트 수 | 하나의 클라이언트가 모든 요청에서 공유됨. | 기본적으로 요청당 하나의 클라이언트가 사용되며, `client-scope`로 구성 가능. |
| 클라이언트 설정 | `protocol: MODERN`을 설정하지 않는 한 모든 연결에 적용. | `protocol: MODERN`이 설정된 Streamable HTTP 또는 STDIO 연결. |
| 서버 설정 | `spring.ai.mcp.server.protocol`을 `STREAMABLE`(권장), `STATELESS` 또는 `SSE`(deprecated)로 설정하거나 `spring.ai.mcp.server.stdio=true`로 설정. 프로퍼티가 없으면 deprecated된 `SSE`가 선택됨. | WebMVC, WebFlux, STDIO에 대해 `spring.ai.mcp.server.protocol=MODERN` 설정. |
| 가이드 | [클라이언트 트랜스포트](./client/transports.md), [MCP 서버](./server/index.md) | [2026-07-28 연결](./client/modern.md), [2026-07-28 서버](./server/modern.md) |

애너테이션 및 `ToolCallback` 브리지는 두 세대 모두에서 동일하게 작동합니다.
일부 애너테이션과 파라미터는 특정 세대에만 적용되므로, 자세한 내용은 [프로토콜 지원](./annotations/index.md#protocol-support)을 참조하세요.

::: info
2026-07-28 개정판을 사용하려면 MCP Java SDK `2.2.0` 계열 이상이 필요하며, 이는 Spring AI가 기본적으로 사용하는 버전입니다.
:::

## 스타터 {#_spring_ai_mcp_integration}

### 클라이언트 {#_client}

| 스타터 | 지원 트랜스포트 |
| --- | --- |
| `spring-ai-starter-mcp-client` | STDIO, 그리고 JDK `HttpClient`를 통한 Streamable HTTP 및 SSE(deprecated). |
| `spring-ai-starter-mcp-client-webflux` | STDIO, 그리고 WebFlux `WebClient`를 통한 Streamable HTTP 및 SSE(deprecated). |

Modern 연결은 두 스타터 모두 JDK `HttpClient` 트랜스포트를 사용합니다.
자세한 내용은 [MCP 클라이언트](./client/index.md)를 참조하세요.

### 서버 {#_server}

| 스타터 | 트랜스포트 | 선택 방법 |
| --- | --- | --- |
| `spring-ai-starter-mcp-server` | STDIO | `spring.ai.mcp.server.stdio=true`, 모던 서버의 경우 추가로 `spring.ai.mcp.server.protocol=MODERN`. |
| `spring-ai-starter-mcp-server-webmvc` | Spring WebMVC 기반 HTTP | `spring.ai.mcp.server.protocol`: `STREAMABLE`(권장), `STATELESS`, `MODERN` 또는 `SSE`(deprecated). |
| `spring-ai-starter-mcp-server-webflux` | Spring WebFlux 기반 HTTP | `spring.ai.mcp.server.protocol`: `STREAMABLE`(권장), `STATELESS`, `MODERN` 또는 `SSE`(deprecated). |

`spring.ai.mcp.server.protocol`을 명시적으로 설정하세요(예: `STREAMABLE`).
해당 프로퍼티를 설정하지 않으면 WebMVC 및 WebFlux 스타터는 deprecated된 `SSE` 트랜스포트를 선택합니다.
자세한 내용은 [MCP 서버](./server/index.md)를 참조하세요.

## MCP Java SDK {#_the_mcp_java_sdk}

스타터는 MCP Java SDK의 클라이언트와 서버를 생성하고 구성합니다.
구성 프로퍼티 이상의 커스터마이징을 수행하거나 Spring Boot 없이 사용하려면 SDK 문서를 참조하세요:

- [개요(Overview)](https://java.sdk.modelcontextprotocol.io/latest/overview/): 두 세대의 아키텍처를 설명합니다.
- [MCP 클라이언트 (2026-07-28)](https://java.sdk.modelcontextprotocol.io/latest/client-modern/) 및 [MCP 서버 (2026-07-28)](https://java.sdk.modelcontextprotocol.io/latest/server-modern/).
- 레거시 세대를 위한 [MCP 클라이언트](https://java.sdk.modelcontextprotocol.io/latest/client/) 및 [MCP 서버](https://java.sdk.modelcontextprotocol.io/latest/server/).

## 이 섹션의 내용 {#_in_this_section}

- [MCP 클라이언트](./client/index.md): 애플리케이션을 MCP 서버에 연결합니다.
- [MCP 서버](./server/index.md): 도구, 리소스 및 프롬프트를 외부에 노출합니다.
- [MCP 애너테이션](./annotations/index.md): 메서드에 서버 기능 및 클라이언트 핸들러를 선언합니다.
- [MCP 보안](./security.md): 서버를 보호하고 클라이언트를 인증/인가합니다.
- [MCP 유틸리티](./utilities.md): MCP 도구와 Spring AI 도구 간의 변환을 수행합니다.
- [MCP 도구 사용하기](../tools/mcp.md): MCP 서버의 도구를 `ChatClient`에 전달합니다.
- [Spring AI 2.0의 MCP 변경 사항](../upgrading/mcp-2-0.md): 2.0 버전에서의 변경 사항을 안내합니다.