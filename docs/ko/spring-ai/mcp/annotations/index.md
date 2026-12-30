# MCP 애너테이션 (MCP Annotations)

Spring AI MCP Annotations 모듈은 Java 기반의 [Model Context Protocol (MCP)](https://modelcontextprotocol.io) 서버 및 클라이언트를 위한 애너테이션 기반 메서드 핸들링을 제공합니다.
Java 애너테이션을 사용하는 깔끔하고 선언적인 방식을 통해 MCP 서버 메서드와 클라이언트 핸들러의 생성 및 등록을 간소화합니다.

MCP 애너테이션을 사용하면 개발자가 선언적 애너테이션으로 MCP 작업 핸들러를 구현하고 등록할 수 있습니다.
이러한 방식은 보일러플레이트 코드를 줄이고 유지보수성을 향상시켜 MCP 서버 및 클라이언트 기능 구현을 단순화합니다.

이 라이브러리는 [MCP Java SDK](https://github.com/modelcontextprotocol/java-sdk)를 기반으로 구축되어, MCP 서버 및 클라이언트 구현을 위한 고수준의 애너테이션 기반 프로그래밍 모델을 제공합니다.

## 아키텍처 {#_architecture}

MCP는 클라이언트가 제공하는 기능, 서버가 제공하는 기능, 그리고 양쪽 모두가 사용하는 기능을 정의합니다.
다음 다이어그램은 각 기능과 이를 구현하는 Spring AI 애너테이션 또는 API를 보여줍니다.
기능을 선택하면 해당 설명으로 이동합니다.

![Spring AI의 MCP 클라이언트 및 서버 기능](/spring-ai/mcp-capabilities.svg)

별표(*)로 표시된 기능은 레거시(legacy) 연결에서만 사용할 수 있습니다. 자세한 내용은 [프로토콜 지원](#protocol-support)을 참조하세요.

MCP Annotations 모듈은 다음과 같이 구성됩니다.

### 서버 애너테이션 {#_server_annotations}

MCP 서버를 위해 다음 애너테이션이 제공됩니다.

- `@McpTool` - 자동 JSON 스키마 생성을 지원하는 MCP 툴(Tool)을 구현합니다.
- `@McpResource` - URI 템플릿을 통해 리소스에 대한 접근을 제공합니다.
- `@McpPrompt` - 프롬프트 메시지를 생성합니다.
- `@McpComplete` - 자동 완성(auto-completion) 기능을 제공합니다.

### 클라이언트 애너테이션 {#_client_annotations}

MCP 클라이언트를 위해 다음 애너테이션이 제공됩니다.

- `@McpLogging` - 로깅 메시지 알림을 처리합니다.
- `@McpSampling` - 샘플링(sampling) 요청을 처리합니다.
- `@McpElicitation` - 추가 정보를 수집하기 위한 엘리시테이션(elicitation) 요청을 처리합니다.
- `@McpProgress` - 장기 실행 작업 중의 진행 상황 알림을 처리합니다.
- `@McpToolListChanged` - 툴 목록 변경 알림을 처리합니다.
- `@McpResourceListChanged` - 리소스 목록 변경 알림을 처리합니다.
- `@McpPromptListChanged` - 프롬프트 목록 변경 알림을 처리합니다.

클라이언트 애너테이션은 레거시 연결뿐만 아니라 MCP 2026-07-28("모던") 프로토콜 버전을 사용하는 연결도 지원합니다. 자세한 내용은 [모던 연결](../client/modern.md)을 참조하세요.

### 특수 파라미터 및 애너테이션 {#_special_parameters_and_annotations}

- `McpSyncRequestContext` - 동기식 작업을 위한 특수 파라미터 타입으로, 원본 요청, 서버 익스체인지(exchange), 트랜스포트 컨텍스트, 그리고 로깅, 진행 상황, 샘플링, 엘리시테이션 및 루트(roots) 접근을 위한 편리한 메서드를 포함하여 MCP 요청 컨텍스트에 접근하기 위한 통합 인터페이스를 제공합니다.
  이 파라미터는 자동으로 주입되며 JSON 스키마 생성에서 제외됩니다.
  ***Complete, Prompt, Resource, Tool 메서드에서 지원됩니다.***
  무상태(stateless) 서버는 이 파라미터를 선언한 메서드를 경고와 함께 건너뜁니다.
- `McpAsyncRequestContext` - 비동기식 작업을 위한 특수 파라미터 타입으로, `McpSyncRequestContext`와 동일한 통합 인터페이스를 제공하지만 리액티브(Mono 기반) 반환 타입을 사용합니다.
  이 파라미터는 자동으로 주입되며 JSON 스키마 생성에서 제외됩니다.
  ***Complete, Prompt, Resource, Tool 메서드에서 지원됩니다.***
- `McpTransportContext` - 무상태 작업을 위한 특수 파라미터 타입으로, 전체 서버 익스체인지 기능 없이도 트랜스포트 레벨 컨텍스트에 대한 경량 접근을 제공합니다.
  이 파라미터는 자동으로 주입되며 JSON 스키마 생성에서 제외됩니다.
- `@McpProgressToken` - 요청에서 전달된 진행 상황 토큰(progress token)을 받도록 메서드 파라미터를 지정합니다.
  이 파라미터는 자동으로 주입되며 생성된 JSON 스키마에서 제외됩니다.
  ***참고:*** `McpSyncRequestContext` 또는 `McpAsyncRequestContext`를 사용하는 경우 이 애너테이션을 사용하는 대신 `ctx.request().progressToken()`을 통해 진행 상황 토큰에 접근할 수 있습니다.
- `McpMeta` - MCP 요청, 알림, 결과에서 메타데이터에 접근할 수 있도록 해주는 특수 파라미터 타입입니다.
  이 파라미터는 자동으로 주입되며 파라미터 개수 제한 및 JSON 스키마 생성에서 제외됩니다.
  ***참고:*** `McpSyncRequestContext` 또는 `McpAsyncRequestContext`를 사용하는 경우 `ctx.requestMeta()`를 통해 메타데이터를 가져올 수 있습니다.
- `MetaProvider` - 툴, 프롬프트, 리소스 선언을 위한 `_meta` 필드 데이터를 제공하기 위해 구현하는 인터페이스입니다.
  `@McpTool`, `@McpPrompt`, `@McpResource`의 `metaProvider` 속성을 통해 참조됩니다.

## 프로토콜 지원 {#protocol-support}

애너테이션은 레거시 버전(2025-11-25 및 이전)과 2026-07-28 버전이라는 프로토콜의 두 세대를 모두 지원합니다.
2026-07-28 버전에는 세션이 없고 서버에서 클라이언트로의 요청도 없으므로, 일부 애너테이션과 파라미터는 한 세대에만 적용됩니다.
차이점에 대한 자세한 내용은 [모던 또는 레거시?](../index.md#modern-or-legacy)를 참조하세요.

<table>
<thead>
<tr>
<th>

애너테이션 또는 파라미터

</th>
<th>

레거시

</th>
<th>

2026-07-28

</th>
<th>

참고

</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="4">

서버

</td>
</tr>
<tr>
<td>

`@McpTool`, `@McpResource`, `@McpPrompt`, `@McpComplete`

</td>
<td>

예

</td>
<td>

예

</td>
<td>

2026-07-28 서버에서 자동 완성(completion)은 해당 프롬프트 또는 리소스 템플릿에 속합니다.

</td>
</tr>
<tr>
<td>

`requiredCapabilities` 속성

</td>
<td>

아니오

</td>
<td>

예

</td>
<td>

레거시 서버에서는 경고와 함께 무시됩니다.

</td>
</tr>
<tr>
<td>

`@McpResource`의 `ttlMs` 및 `cacheScope` 속성

</td>
<td>

아니오

</td>
<td>

예

</td>
<td>

레거시 서버에서는 경고와 함께 무시됩니다.

</td>
</tr>
<tr>
<td>

`McpSyncServerExchange`, `McpAsyncServerExchange`

</td>
<td>

예

</td>
<td>

아니오

</td>
<td>

콜백할 세션이 존재하지 않습니다.
레거시 무상태 서버는 이를 선언한 메서드를 경고와 함께 건너뜁니다.

</td>
</tr>
<tr>
<td>

`McpSyncRequestContext`, `McpAsyncRequestContext`

</td>
<td>

예

</td>
<td>

아니오

</td>
<td>

대신 `McpModernRequestContext`를 사용하세요.
레거시 무상태 서버는 이를 선언한 메서드를 경고와 함께 건너뜁니다.

</td>
</tr>
<tr>
<td>

`McpModernRequestContext`, `McpSyncNotifier`, `McpAsyncNotifier`

</td>
<td>

아니오

</td>
<td>

예

</td>
<td>

[프로그래밍 모델](../server/modern.md#_programming_model)을 참조하세요.

</td>
</tr>
<tr>
<td colspan="4">

클라이언트

</td>
</tr>
<tr>
<td>

`@McpElicitation`, `@McpProgress`

</td>
<td>

예

</td>
<td>

예

</td>
<td>

[엘리시테이션 및 프로그레스 핸들러](../client/modern.md#_elicitation_and_progress_handlers)를 참조하세요.

</td>
</tr>
<tr>
<td>

`@McpToolListChanged`, `@McpResourceListChanged`, `@McpPromptListChanged`

</td>
<td>

예

</td>
<td>

예

</td>
<td>

2026-07-28 연결은 `listen=true`로 설정된 경우에만 이를 호출합니다.

</td>
</tr>
<tr>
<td>

`@McpSampling`, `@McpLogging`

</td>
<td>

예

</td>
<td>

아니오

</td>
<td>

2026-07-28 버전에는 샘플링이나 로깅 요청이 없습니다. 시작 시 경고가 기록됩니다.

</td>
</tr>
</tbody>
</table>

## 시작하기 {#_getting_started}

### 의존성 {#_dependencies}

프로젝트에 MCP 애너테이션 의존성을 추가합니다:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-mcp-annotations</artifactId>
</dependency>
```

MCP Boot Starter 중 하나를 사용하는 경우 MCP 애너테이션이 자동으로 포함됩니다:

- `spring-ai-starter-mcp-client`
- `spring-ai-starter-mcp-client-webflux`
- `spring-ai-starter-mcp-server`
- `spring-ai-starter-mcp-server-webflux`
- `spring-ai-starter-mcp-server-webmvc`

### 환경설정 {#_configuration}

MCP Boot Starter를 사용할 때 애너테이션 스캐닝은 기본적으로 활성화되어 있습니다.
다음 속성을 사용하여 스캐닝 동작을 설정할 수 있습니다:

#### 클라이언트 애너테이션 스캐너 {#_client_annotation_scanner}

```yaml
spring:
  ai:
    mcp:
      client:
        annotation-scanner:
          enabled: true  # 애너테이션 스캐닝 활성화/비활성화
```

#### 서버 애너테이션 스캐너 {#_server_annotation_scanner}

```yaml
spring:
  ai:
    mcp:
      server:
        annotation-scanner:
          enabled: true  # 애너테이션 스캐닝 활성화/비활성화
```

## 빠른 예제 {#_quick_example}

다음은 MCP 애너테이션을 사용하여 계산기 툴을 생성하는 간단한 예제입니다:

```java
@Component
public class CalculatorTools {

    @McpTool(name = "add", description = "Add two numbers together")
    public int add(
            @McpToolParam(description = "First number", required = true) int a,
            @McpToolParam(description = "Second number", required = true) int b) {
        return a + b;
    }

    @McpTool(name = "multiply", description = "Multiply two numbers")
    public double multiply(
            @McpToolParam(description = "First number", required = true) double x,
            @McpToolParam(description = "Second number", required = true) double y) {
        return x * y;
    }
}
```

그리고 로깅을 처리하는 간단한 클라이언트 핸들러 예제입니다:

```java
@Component
public class LoggingHandler {

    @McpLogging(clients = "my-server")
    public void handleLoggingMessage(LoggingMessageNotification notification) {
        System.out.println("Received log: " + notification.level() +
                          " - " + notification.data());
    }
}
```

Spring Boot 자동 구성을 사용하면 이러한 애너테이션이 달린 빈(bean)이 자동으로 감지되어 MCP 서버 또는 클라이언트에 등록됩니다.

## 설명서 {#_documentation}

- [클라이언트 애너테이션](./client.md) - 클라이언트 측 애너테이션에 대한 상세 가이드
- [서버 애너테이션](./server.md) - 서버 측 애너테이션에 대한 상세 가이드
- [특수 파라미터](./special-params.md) - 특수 파라미터 타입에 대한 가이드
- [예제](./examples.md) - 종합적인 예제 및 활용 사례

## 추가 리소스 {#_additional_resources}

- [MCP 개요](../index.md)
- [MCP 클라이언트 Boot Starter](../client/index.md)
- [MCP 서버 Boot Starter](../server/index.md)
- [Model Context Protocol 명세](https://modelcontextprotocol.io/specification/latest)