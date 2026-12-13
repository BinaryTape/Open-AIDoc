# MCP 애너테이션 (MCP Annotations)

Spring AI MCP Annotations 모듈은 Java 환경에서 [Model Context Protocol (MCP)](https://github.com/modelcontextprotocol/spec) 서버 및 클라이언트를 위한 애너테이션 기반 메서드 처리 방식을 제공합니다.
Java 애너테이션을 사용하는 깔끔하고 선언적인 접근 방식을 통해 MCP 서버 메서드와 클라이언트 핸들러의 생성 및 등록을 간소화합니다.

```text
MCP Annotations을 사용하면 개발자가 선언적 애너테이션을 사용하여 MCP 작업 핸들러를 생성하고 등록할 수 있습니다.
이러한 접근 방식은 보일러플레이트 코드를 줄이고 유지보수성을 향상시켜 MCP 서버 및 클라이언트 기능 구현을 간소화합니다.
```

이 라이브러리는 [MCP Java SDK](https://github.com/modelcontextprotocol/java-sdk)를 기반으로 구축되어, MCP 서버 및 클라이언트 구현을 위한 고수준의 애너테이션 기반 프로그래밍 모델을 제공합니다.

## 아키텍처 {#_architecture}

MCP Annotations 모듈은 다음과 같이 구성되어 있습니다.

### 서버 애너테이션 {#_server_annotations}

MCP 서버의 경우 다음과 같은 애너테이션이 제공됩니다.

- `@McpTool` - 자동 JSON 스키마 생성을 지원하는 MCP 도구를 구현합니다.
- `@McpResource` - URI 템플릿을 통해 리소스에 대한 접근을 제공합니다.
- `@McpPrompt` - 프롬프트 메시지를 생성합니다.
- `@McpComplete` - 자동 완성 기능을 제공합니다.

### 클라이언트 애너테이션 {#_client_annotations}

MCP 클라이언트의 경우 다음과 같은 애너테이션이 제공됩니다.

- `@McpLogging` - 로깅 메시지 알림을 처리합니다.
- `@McpSampling` - 샘플링 요청을 처리합니다.
- `@McpElicitation` - 추가 정보를 수집하기 위한 유도(elicitation) 요청을 처리합니다.
- `@McpProgress` - 장시간 실행되는 작업 중의 진행 상황 알림을 처리합니다.
- `@McpToolListChanged` - 도구 목록 변경 알림을 처리합니다.
- `@McpResourceListChanged` - 리소스 목록 변경 알림을 처리합니다.
- `@McpPromptListChanged` - 프롬프트 목록 변경 알림을 처리합니다.

클라이언트 애너테이션은 레거시 연결뿐만 아니라 MCP 2026-07-28("최신") 프로토콜 버전을 사용하는 연결도 지원합니다. 자세한 내용은 [최신 연결(Modern Connections)](./mcp-client-boot-starter-docs.md#mcp-modern-connections)을 참조하세요.

### 특수 파라미터 및 애너테이션 {#_special_parameters_and_annotations}

- `McpSyncRequestContext` - 동기 작업을 위한 특수 파라미터 타입으로, 원본 요청, 서버 익스체인지(상태 저장 작업용), 트랜스포트 컨텍스트(무상태 작업용)를 비롯해 로깅, 진행률, 샘플링, 유도(elicitation), 루트 접근을 위한 편리한 메서드를 포함하는 MCP 요청 컨텍스트에 접근하기 위한 통합 인터페이스를 제공합니다. 이 파라미터는 자동으로 주입되며 JSON 스키마 생성에서 제외됩니다. ***Complete, Prompt, Resource 및 Tool 메서드에서 지원됩니다.***
- `McpAsyncRequestContext` - 비동기 작업을 위한 특수 파라미터 타입으로, `McpSyncRequestContext`와 동일한 통합 인터페이스를 제공하지만 리액티브(Mono 기반) 반환 타입을 가집니다. 이 파라미터는 자동으로 주입되며 JSON 스키마 생성에서 제외됩니다. ***Complete, Prompt, Resource 및 Tool 메서드에서 지원됩니다.***
- `McpTransportContext` - 전체 서버 익스체인지 기능 없이도 전송 계층 컨텍스트에 가볍게 접근할 수 있도록 해주는 무상태(stateless) 작업을 위한 특수 파라미터 타입입니다. 이 파라미터는 자동으로 주입되며 JSON 스키마 생성에서 제외됩니다.
- `@McpProgressToken` - 메서드 파라미터가 요청으로부터 진행률 토큰을 수신하도록 지정합니다. 이 파라미터는 자동으로 주입되며 생성된 JSON 스키마에서 제외됩니다. ***참고:*** `McpSyncRequestContext` 또는 `McpAsyncRequestContext`를 사용할 때는 이 애너테이션을 사용하는 대신 `ctx.request().progressToken()`을 통해 진행률 토큰에 접근할 수 있습니다.
- `McpMeta` - MCP 요청, 알림, 결과에서 메타데이터에 접근할 수 있도록 해주는 특수 파라미터 타입입니다. 이 파라미터는 자동으로 주입되며 파라미터 수 제한 및 JSON 스키마 생성에서 제외됩니다. ***참고:*** `McpSyncRequestContext` 또는 `McpAsyncRequestContext`를 사용하는 경우 메타데이터는 `ctx.requestMeta()`를 통해 가져올 수 있습니다.
- `MetaProvider` - 도구, 프롬프트, 리소스 선언에 대한 `_meta` 필드 데이터를 제공하기 위해 구현하는 인터페이스입니다. `@McpTool`, `@McpPrompt`, `@McpResource`의 `metaProvider` 속성을 통해 참조됩니다.

## 시작하기 {#_getting_started}

### 의존성 {#_dependencies}

프로젝트에 MCP 애너테이션 의존성을 추가합니다.

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-mcp-annotations</artifactId>
</dependency>
```

다음 MCP Boot Starter 중 하나를 사용하는 경우 MCP 애너테이션이 자동으로 포함됩니다.

- `spring-ai-starter-mcp-client`
- `spring-ai-starter-mcp-client-webflux`
- `spring-ai-starter-mcp-server`
- `spring-ai-starter-mcp-server-webflux`
- `spring-ai-starter-mcp-server-webmvc`

### 구성 {#_configuration}

MCP Boot Starter를 사용할 때 애너테이션 스캐닝은 기본적으로 활성화되어 있습니다. 다음 프로퍼티를 사용하여 스캐닝 동작을 구성할 수 있습니다.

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

다음은 MCP 애너테이션을 사용하여 계산기 도구를 만드는 간단한 예제입니다.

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

그리고 로깅을 위한 간단한 클라이언트 핸들러 예제입니다.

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

Spring Boot 자동 구성을 사용하면 이러한 애너테이션이 적용된 빈이 자동으로 감지되어 MCP 서버 또는 클라이언트에 등록됩니다.

## 관련 문서 {#_documentation}

- [클라이언트 애너테이션](./mcp-annotations-client.md) - 클라이언트 측 애너테이션에 대한 상세 가이드
- [서버 애너테이션](./mcp-annotations-server.md) - 서버 측 애너테이션에 대한 상세 가이드
- [특수 파라미터](./mcp-annotations-special-params.md) - 특수 파라미터 타입에 대한 가이드
- [예제](./mcp-annotations-examples.md) - 종합적인 예제 및 사용 사례

## 추가 리소스 {#_additional_resources}

- [MCP 개요](./mcp-overview.md)
- [MCP Client Boot Starter](./mcp-client-boot-starter-docs.md)
- [MCP Server Boot Starter](./mcp-server-boot-starter-docs.md)
- [Model Context Protocol 명세](https://modelcontextprotocol.github.io/specification/)