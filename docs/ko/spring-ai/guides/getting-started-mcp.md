# Model Context Protocol(MCP) 시작하기

Model Context Protocol(MCP)은 AI 애플리케이션이 외부 도구 및 리소스와 상호작용하는 방식을 표준화합니다.

Spring은 주요 기여자로서 MCP 생태계에 일찍 합류하여, Java 기반 MCP 구현체의 기반이 되는 [공식 MCP Java SDK](https://github.com/modelcontextprotocol/java-sdk)의 개발과 유지보수를 지원했습니다.
이러한 기여를 바탕으로, Spring AI는 Boot Starter와 애너테이션을 통해 MCP 지원을 제공하므로 MCP 서버와 클라이언트를 모두 쉽게 구축할 수 있습니다.

## 소개 영상 {#_introduction_video}

***[Introduction to Model Context Protocol (MCP) - YouTube](https://www.youtube.com/watch?v=FLpS7OfD5-s)***

핵심 개념과 아키텍처를 설명하는 Model Context Protocol 입문 개요를 확인하려면 여기서 시작하세요.

## 전체 튜토리얼 및 소스 코드 {#_complete_tutorial_and_source_code}

***📖 블로그 튜토리얼:*** [Connect Your AI to Everything](https://spring.io/blog/2025/09/16/spring-ai-mcp-intro-blog)

***💻 전체 소스 코드:*** [MCP Weather Example Repository](https://github.com/tzolov/spring-ai-mcp-blogpost)

이 튜토리얼에서는 고급 기능과 배포 패턴을 포함하여 Spring AI를 활용한 MCP 개발의 필수 요소를 다룹니다.
아래의 모든 코드 예제는 이 튜토리얼에서 발췌한 것입니다.

## 빠른 시작 {#_quick_start}

가장 빠르게 시작하는 방법은 Spring AI의 애너테이션 기반 방식을 사용하는 것입니다. 다음 예제는 블로그 튜토리얼에서 가져온 내용입니다.

### 간단한 MCP 서버 {#_simple_mcp_server}

```java
@Service
public class WeatherService {

    @McpTool(description = "Get current temperature for a location")
    public String getTemperature(
            @McpToolParam(description = "City name", required = true) String city) {
        return String.format("Current temperature in %s: 22°C", city);
    }
}
```

의존성을 추가하고 설정합니다:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server-webmvc</artifactId>
</dependency>
```

```properties
spring.ai.mcp.server.protocol=STREAMABLE
```

### 간단한 MCP 클라이언트 {#_simple_mcp_client}

```java
@Bean
public CommandLineRunner demo(ChatClient chatClient, ToolCallbackProvider mcpTools) {
    return args -> {
        String response = chatClient
            .prompt("What's the weather like in Paris?")
            .tools(mcpTools)
            .call()
            .content();
        System.out.println(response);
    };
}
```

의존성을 추가하고 설정합니다:

```xml
<dependency>
  <groupId>org.springframework.ai</groupId>
  <artifactId>spring-ai-starter-mcp-client</artifactId>
</dependency>
```

```yaml
spring:
  ai:
    mcp:
      client:
        streamable-http:
          connections:
            weather-server:
              url: http://localhost:8080
```

## 학습 리소스 {#_learning_resources}

### 구현 영상 {#_implementation_video}

***[Spring AI Model Context Protocol (MCP) Integration - YouTube](https://www.youtube.com/watch?v=hmEVUtulHTI)***

서버 및 클라이언트 구현을 모두 다루는 Spring AI의 MCP 연동 둘러보기 영상입니다.

## 추가 예제 저장소 {#_additional_examples_repository}

튜토리얼 예제 외에도 [Spring AI Examples](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol) 저장소에는 수많은 MCP 구현체가 포함되어 있습니다.

### 추천 시작 지점 {#_recommended_starting_points}

**애너테이션 기반 예제**

- [전체 애너테이션 예제](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/mcp-annotations/) - 모든 애너테이션 기능 (Client &amp; Server)
- [애너테이션을 활용한 샘플링](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/sampling/annotations/) - 고급 양방향 AI (Client &amp; Server)
- [MCP 날씨 튜토리얼](https://github.com/tzolov/spring-ai-mcp-blogpost) - 전체 튜토리얼 소스 코드 (Client &amp; Server)

### 사용 사례별 {#_by_use_case}

***날씨 서비스:***

- [WebFlux 날씨 서버](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/weather/starter-webflux-server)
- [OAuth2 보안 날씨 서버](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/weather/starter-webmvc-oauth2-server)

***데이터 연동:***

- [SQLite AI 챗봇](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/sqlite/chatbot)
- [파일시스템 접근 서버](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/filesystem)

***웹 연동:***

- [Brave Search 챗봇](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/web-search/brave-chatbot)

***클라이언트 예제:***

- [기본 MCP 클라이언트](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/client-starter/starter-default-client)
- [애너테이션 클라이언트](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/mcp-annotations/mcp-annotations-client)

## 커뮤니티 리소스 {#_community_resources}

- [Awesome Spring AI](https://github.com/spring-ai-community/awesome-spring-ai) - 커뮤니티 예제 및 리소스
- [공식 MCP 사양](https://modelcontextprotocol.org/)
- [공식 MCP Java SDK](https://github.com/modelcontextprotocol/java-sdk) - Spring 팀에서 개발한 Java SDK
- [MCP Java SDK 문서](https://modelcontextprotocol.io/sdk/java/mcp-overview)

## 참고 문서 {#_reference_documentation}

- [MCP 개요 및 아키텍처](../api/mcp/mcp-overview.md)
- [MCP 애너테이션 가이드](../api/mcp/mcp-annotations-overview.md)
- [서버 Boot Starter](../api/mcp/mcp-server-boot-starter-docs.md)
- [클라이언트 Boot Starter](../api/mcp/mcp-client-boot-starter-docs.md)