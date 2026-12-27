# MCP 툴 콜백

MCP 클라이언트는 연결된 모든 서버의 툴(tool)을 Spring AI `ToolCallback` 인스턴스로 변환합니다.
이 페이지에서는 어떤 툴을 노출할지 선택하는 방법, 툴 이름을 지정하는 방법, 그리고 각 호출 시 서버가 전달받는 정보가 무엇인지 설명합니다.
툴을 `ChatClient`에 전달하는 방법은 [MCP 툴 사용하기](../../tools/mcp.md)를 참조하세요.

## 툴 필터링 {#_tool_filtering}

MCP Client Boot Starter는 `McpToolFilter` 인터페이스를 통한 탐색된 툴의 필터링을 지원합니다.
이를 통해 MCP 연결 정보나 툴의 속성과 같은 커스텀 기준에 따라 툴을 선택적으로 포함하거나 제외할 수 있습니다.

툴 필터링을 구현하려면 `McpToolFilter` 인터페이스를 구현하는 빈(bean)을 생성하세요:

```java
@Component
public class CustomMcpToolFilter implements McpToolFilter {

    @Override
    public boolean test(McpConnectionInfo connectionInfo, McpSchema.Tool tool) {
        // 연결 정보 및 툴 속성을 기반으로 한 필터 로직
        // 툴을 포함하려면 true, 제외하려면 false 반환

        // 예: 특정 클라이언트의 툴 제외
        if (connectionInfo.clientInfo().name().equals("restricted-client")) {
            return false;
        }

        // 예: 특정 이름으로 시작하는 툴만 포함
        if (tool.name().startsWith("allowed_")) {
            return true;
        }

        // 예: 툴 설명이나 기타 속성을 기반으로 필터링
        if (tool.description() != null &&
            tool.description().contains("experimental")) {
            return false;
        }

        return true; // 기본적으로 다른 모든 툴은 포함
    }
}
```

`McpConnectionInfo` 레코드는 다음 항목에 대한 접근을 제공합니다:

- `clientCapabilities` - MCP 클라이언트의 기능(capabilities)
- `clientInfo` - MCP 클라이언트에 대한 정보 (이름 및 버전)
- `initializeResult` - MCP 서버로부터 받은 초기화 결과

이 필터는 자동으로 감지되어 동기 및 비동기 MCP 툴 콜백 제공자(provider) 모두에 적용됩니다.
커스텀 필터가 제공되지 않으면 기본적으로 탐색된 모든 툴이 포함됩니다.

참고: 애플리케이션 컨텍스트에는 단 하나의 `McpToolFilter` 빈만 정의해야 합니다.
여러 필터가 필요한 경우 단일 복합 필터(composite filter) 구현체로 결합하여 사용하세요.

## 툴 이름 접두사 생성 {#mcp-tool-name-prefix-generation}

MCP Client Boot Starter는 `McpToolNamePrefixGenerator` 인터페이스를 통해 맞춤형 툴 이름 접두사(prefix) 생성을 지원합니다.
이 기능은 툴 이름에 고유한 접두사를 추가하여 여러 MCP 서버의 툴을 통합할 때 발생하는 이름 충돌을 방지하는 데 도움을 줍니다.

기본적으로 커스텀 `McpToolNamePrefixGenerator` 빈이 제공되지 않으면, 스타터는 모든 MCP 클라이언트 연결에서 고유한 툴 이름을 보장하는 `DefaultMcpToolNamePrefixGenerator`를 사용합니다.
기본 생성기는 다음과 같이 동작합니다:

- 고유성을 보장하기 위해 기존의 모든 연결과 툴 이름을 추적합니다.
- 하이픈을 밑줄로 대체하고 ASCII 문자, 숫자, 밑줄, CJK(한중일) 문자가 아닌 다른 모든 문자를 제거하여 툴 이름의 형식을 지정합니다 (예: `my-tool`은 `my_tool`이 됨).
- 서로 다른 연결 간에 중복된 툴 이름이 감지되면 카운터 접두사를 추가합니다 (예: `alt_1_toolName`, `alt_2_toolName`).
- 스레드 안전(thread-safe)하며 멱등성을 유지합니다. 동일한 (클라이언트, 서버, 툴) 조합은 항상 동일한 고유 이름을 얻습니다.

예시:
* `search` 툴의 첫 번째 발생 → `search`
* 다른 연결에서 `search` 툴의 두 번째 발생 → `alt_1_search`
* 특수 문자가 포함된 툴 `my-special-tool` → `my_special_tool`

자체 구현체를 제공하여 이 동작을 커스터마이징할 수 있습니다:

```java
@Component
public class CustomToolNamePrefixGenerator implements McpToolNamePrefixGenerator {

    @Override
    public String prefixedToolName(McpConnectionInfo connectionInfo, Tool tool) {
        // 접두사가 붙은 툴 이름을 생성하기 위한 커스텀 로직

        // 예: 서버 이름과 버전을 접두사로 사용
        String serverName = connectionInfo.initializeResult().serverInfo().name();
        String serverVersion = connectionInfo.initializeResult().serverInfo().version();
        return serverName + "_v" + serverVersion.replace(".", "_") + "_" + tool.name();
    }
}
```

`McpConnectionInfo` 레코드는 MCP 연결에 대한 포괄적인 정보를 제공합니다:

- `clientCapabilities` - MCP 클라이언트의 기능
- `clientInfo` - MCP 클라이언트에 대한 정보 (이름, 타이틀, 버전)
- `initializeResult` - 서버 정보를 포함한 MCP 서버의 초기화 결과

### 내장 접두사 생성기 {#_built_in_prefix_generators}

프레임워크는 여러 내장 접두사 생성기를 제공합니다:

- `DefaultMcpToolNamePrefixGenerator` - 중복을 추적하고 필요할 때 카운터 접두사를 추가하여 고유한 툴 이름을 보장합니다 (커스텀 빈이 제공되지 않을 경우 기본값으로 사용됨).
- `McpToolNamePrefixGenerator.noPrefix()` - 접두사 없이 툴 이름을 반환합니다 (여러 서버가 동일한 이름의 툴을 제공할 경우 충돌이 발생할 수 있음).

접두사 추가를 완전히 비활성화하고 원본 툴 이름을 사용하려면 (여러 MCP 서버를 사용하는 경우에는 권장하지 않음), 접두사 없음(no-prefix) 생성기를 빈으로 등록하세요:

```java
@Configuration
public class McpConfiguration {

    @Bean
    public McpToolNamePrefixGenerator mcpToolNamePrefixGenerator() {
        return McpToolNamePrefixGenerator.noPrefix();
    }
}
```

접두사 생성기는 Spring의 `ObjectProvider` 메커니즘을 통해 자동으로 감지되어 동기 및 비동기 MCP 툴 콜백 제공자 모두에 적용됩니다.
커스텀 생성기 빈이 제공되지 않으면 `DefaultMcpToolNamePrefixGenerator`가 자동으로 사용됩니다.

::: warning
여러 MCP 서버를 사용할 때 `McpToolNamePrefixGenerator.noPrefix()`를 사용하면 중복된 툴 이름으로 인해 `IllegalStateException`이 발생합니다.
기본값인 `DefaultMcpToolNamePrefixGenerator`는 중복된 툴 이름에 고유한 접두사를 자동으로 추가하여 이를 방지합니다.
:::

::: info
이 생성기는 MCP 연결 간의 이름 중복만 제거하며, 로컬 `@Tool` 메서드는 감지하지 못합니다.
로컬/원격 충돌 사례 및 이를 실제로 방지하는 호출 경로에 대해서는 [로컬 툴과 MCP 툴 결합하기](../../tools/mcp.md#combining-local-and-mcp-tools)를 참조하세요.
:::

## Tool Context를 MCP Meta로 변환 {#_tool_context_to_mcp_meta_converter}

MCP Client Boot Starter는 `ToolContextToMcpMetaConverter` 인터페이스를 통해 Spring AI의 [ToolContext](../../tools/reference.md#tool-context)를 MCP 툴 호출 메타데이터로 커스텀 변환하는 것을 지원합니다.
이 기능을 사용하면 LLM이 생성한 호출 인자(arguments)와 함께 추가 컨텍스트 정보(예: 사용자 ID, 시크릿 토큰)를 메타데이터로 전달할 수 있습니다.

예를 들어, 툴 컨텍스트에서 MCP `progressToken`을 [MCP Progress Flow](https://modelcontextprotocol.io/specification/2025-06-18/basic/utilities/progress#progress-flow)에 전달하여 장기 실행 작업의 진행 상황을 추적할 수 있습니다:

```java
ChatModel chatModel = ...

String response = ChatClient.create(chatModel)
        .prompt("Tell me more about the customer with ID 42")
        .toolContext(Map.of("progressToken", "my-progress-token"))
        .call()
        .content();
```

기본적으로 커스텀 변환기 빈이 제공되지 않으면 스타터는 다음을 수행하는 `ToolContextToMcpMetaConverter.defaultConverter()`를 사용합니다:

- MCP 교환 키(`McpToolUtils.TOOL_CONTEXT_MCP_EXCHANGE_KEY`) 필터링
- null 값을 가진 엔트리 필터링
- 다른 모든 컨텍스트 엔트리를 메타데이터로 그대로 전달

자체 구현체를 제공하여 이 동작을 커스터마이징할 수 있습니다:

```java
@Component
public class CustomToolContextToMcpMetaConverter implements ToolContextToMcpMetaConverter {

    @Override
    public Map<String, Object> convert(ToolContext toolContext) {
        if (toolContext == null || toolContext.getContext() == null) {
            return Map.of();
        }

        // 툴 컨텍스트를 MCP 메타데이터로 변환하는 커스텀 로직
        Map<String, Object> metadata = new HashMap<>();

        // 예: 모든 키에 커스텀 접두사 추가
        for (Map.Entry<String, Object> entry : toolContext.getContext().entrySet()) {
            if (entry.getValue() != null) {
                metadata.put("app_" + entry.getKey(), entry.getValue());
            }
        }

        // 예: 추가 메타데이터 추가
        metadata.put("timestamp", System.currentTimeMillis());
        metadata.put("source", "spring-ai");

        return metadata;
    }
}
```

### 내장 변환기 {#_built_in_converters}

프레임워크는 내장 변환기를 제공합니다:

- `ToolContextToMcpMetaConverter.defaultConverter()` - MCP 교환 키와 null 값을 필터링합니다 (커스텀 빈이 제공되지 않을 경우 기본값으로 사용됨).
- `ToolContextToMcpMetaConverter.noOp()` - 빈 맵을 반환하여 컨텍스트-메타데이터 변환을 실질적으로 비활성화합니다.

컨텍스트-메타데이터 변환을 완전히 비활성화하려면 다음과 같이 설정합니다:

```java
@Configuration
public class McpConfiguration {

    @Bean
    public ToolContextToMcpMetaConverter toolContextToMcpMetaConverter() {
        return ToolContextToMcpMetaConverter.noOp();
    }
}
```

이 변환기는 Spring의 `ObjectProvider` 메커니즘을 통해 자동으로 감지되어 동기 및 비동기 MCP 툴 콜백 모두에 적용됩니다.
커스텀 변환기 빈이 제공되지 않으면 기본 변환기가 자동으로 사용됩니다.

## MCP ToolCallback 자동 구성 비활성화 {#_disable_the_mcp_toolcallback_auto_configuration}

MCP ToolCallback 자동 구성은 기본적으로 활성화되어 있지만, `spring.ai.mcp.client.toolcallback.enabled=false` 프로퍼티를 사용하여 비활성화할 수 있습니다.

비활성화하면 사용 가능한 MCP 툴로부터 어떠한 `ToolCallbackProvider` 빈도 생성되지 않습니다.