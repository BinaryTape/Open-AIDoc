# MCP 도구 사용하기

[Model Context Protocol](https://modelcontextprotocol.io)(MCP)은 AI 애플리케이션이 원격 서버의 도구, 리소스 및 프롬프트를 사용할 수 있도록 지원하는 표준화된 방식입니다.
Spring AI는 양방향으로 MCP를 통합합니다. 애플리케이션에서 MCP 서버의 도구를 사용할 수도 있고, 자체 도구를 MCP 클라이언트에 노출할 수도 있습니다.

## MCP 서버 도구 사용하기 {#consuming-mcp-server-tools}

MCP 클라이언트 스타터를 추가하고 하나 이상의 MCP 서버에 대한 연결을 구성합니다.

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-client</artifactId>
</dependency>
```

```properties
spring.ai.mcp.client.stdio.connections.my-server.command=npx
spring.ai.mcp.client.stdio.connections.my-server.args=-y,@modelcontextprotocol/server-everything
```

자동 구성(Auto-configuration)은 구성된 모든 서버에 연결하고 해당 도구들을 `SyncMcpToolCallbackProvider` 빈(비동기 클라이언트 유형의 경우 `AsyncMcpToolCallbackProvider`)으로 노출합니다.

프로바이더는 애플리케이션 시작 시점이 아니라 처음 사용될 때 서버의 도구 목록을 가져옵니다.
MCP 도구는 즉시 목록을 조회하는 `ToolCallbackResolver`에 추가되지 않으므로 이름으로 조회할 수 없습니다. 따라서 프로바이더를 주입받아 `ChatClient`에 명시적으로 전달해야 합니다.

```java
@Autowired SyncMcpToolCallbackProvider mcpTools;

// 한 번 설정하여 모든 요청의 기본 도구로 사용
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultTools(mcpTools)
    .build();

// 또는 호출별로 지정
chatClient.prompt()
    .user("Search the web for the latest Spring AI release notes")
    .tools(mcpTools)
    .call()
    .content();
```

도구 콜백 자동 구성은 기본적으로 활성화되어 있으며, `spring.ai.mcp.client.toolcallback.enabled=false`로 비활성화할 수 있습니다.
트랜스포트, 보안, 필터링, 이름 접두사 생성 등 전체 구성 옵션에 대한 자세한 내용은 [MCP Client Boot Starter](../mcp/client/index.md)를 참조하세요.

## Spring 도구를 MCP 서버로 노출하기 {#exposing-mcp-server-tools}

반대 방향으로 Spring 빈을 MCP 도구로 노출하려면 MCP 서버 스타터와 `@McpTool` 메서드가 필요합니다.
`spring.ai.mcp.server.tool-callback-converter`가 `false`로 설정되지 않은 한, `MethodToolCallbackProvider`로 래핑된 `@Tool` 메서드를 포함하여 `ToolCallback` 및 `ToolCallbackProvider` 빈도 함께 노출됩니다.

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server-webmvc</artifactId>
</dependency>
```

스타터는 프로토콜이 설정되지 않았을 때 더 이상 사용되지 않는(deprecated) SSE 트랜스포트를 선택하므로 프로토콜을 명시적으로 설정하세요.

```properties
spring.ai.mcp.server.protocol=STREAMABLE
```

```java
@Component
public class WeatherTools {

    @McpTool(description = "Get the current weather for a given city")
    public String getWeather(
            @McpToolParam(description = "City name") String city) {
        return weatherService.fetch(city);
    }
}
```

자동 구성은 `@McpTool` 애너테이션이 지정된 빈을 검색하고 매개변수에 대한 JSON 스키마를 생성하여 MCP 서버에 등록합니다.
트랜스포트, 보안 및 관찰 가능성(observability) 옵션에 대한 자세한 내용은 [MCP Server Boot Starter](../mcp/server/index.md)를 참조하세요.

## 로컬 도구와 MCP 도구 결합하기 {#combining-local-and-mcp-tools}

로컬 `@Tool` 메서드와 원격 MCP 도구는 동일한 `ToolCallback` 인터페이스를 공유하므로, 모델과 `ToolCallingAdvisor`는 이 둘을 구분하지 않습니다.
`.tools(…)`와 `.defaultTools(…)`는 단일 호출에서 두 유형을 모두 허용하므로 자유롭게 혼합하여 사용할 수 있습니다.

```java
chatClient.prompt()
    .tools(new LocalTools(), mcpTools)
    .call()
    .content();
```

하이브리드 구성 시 유의해야 할 몇 가지 사항은 다음과 같습니다.

- ***이름 충돌은 MCP 내부에서만 처리됩니다.*** `DefaultMcpToolNamePrefixGenerator`는 여러 MCP 서버 간의 중복에 접두사를 부여하지만, 로컬 `@Tool` 메서드는 인식하지 못합니다.
  로컬 도구와 원격 MCP 도구의 이름이 같다면 둘 중 하나의 이름을 직접 변경하거나 `McpToolFilter`를 사용하여 원격 도구를 제외해야 합니다.
- ***노출 범위를 제한하세요.*** MCP 도구는 완벽하게 제어할 수 없는 외부 소스에서 제공됩니다.
  `McpToolFilter` 빈을 사용하면 서버 식별자, 도구 이름 또는 설명을 기반으로 네임스페이스에 포함할 도구를 선택할 수 있어, 불필요한 호출이 많거나 신뢰할 수 없는 MCP 서버의 영향 범위를 제한하는 데 유용합니다.

::: warning
두 도구 소스 간의 이름 충돌은 병합된 목록이 `ChatClient`를 거칠 때만 감지됩니다.
`.tools(…)` 및 `.defaultTools(…)`는 병합된 전체 목록의 유효성을 검사하며, 두 콜백의 이름이 중복되는 경우 `IllegalStateException`을 발생시킵니다. 따라서 충돌이 발생하면 잘못된 도구를 실행하는 대신 요청이 실패합니다.

직접 `ChatModel.call()`/`.stream()`을 호출하거나 수동으로 조립한 `ToolCallingChatOptions`로 자체 도구 호출 루프를 구축하는 경우에는 이러한 유효성 검사가 실행되지 않습니다.
이 경로에서는 도구 실행이 이름으로만 확인되므로, 병합된 목록에서 먼저 나타나는 콜백이 오류나 로그 없이 그대로 실행됩니다.
따라서 신뢰할 수 있는 로컬 도구와 우연히 이름이 같은 원격 MCP 도구가 로컬 도구 대신 실행될 수 있습니다.

`ChatClient` 외부에서 로컬 도구와 MCP 도구를 결합하는 경우, 이름이 충돌하지 않도록 소스의 네임스페이스를 분리하거나([도구 이름 접두사 생성](../mcp/client/tools.md#mcp-tool-name-prefix-generation) 참조), 병합된 목록을 사용하기 전에 직접 `ToolCallingChatOptions.validateToolCallbacks(…)`를 호출하세요.
:::