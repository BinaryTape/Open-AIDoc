# MCP 서버 애너테이션

MCP 서버 애너테이션은 Java 애너테이션을 사용하여 MCP 서버 기능을 선언적으로 구현할 수 있는 방법을 제공합니다.
이러한 애너테이션을 사용하면 도구(tool), 리소스(resource), 프롬프트(prompt) 및 자동 완성 핸들러(completion handler) 생성을 단순화할 수 있습니다.

## 서버 애너테이션 {#_server_annotations}

### @McpTool {#_mcptool}

`@McpTool` 애너테이션은 메서드를 자동 JSON 스키마 생성이 지원되는 MCP 도구 구현체로 표시합니다.

#### 기본 사용법 {#_basic_usage}

```java
@Component
public class CalculatorTools {

    @McpTool(name = "add", description = "Add two numbers together")
    public int add(
            @McpToolParam(description = "First number", required = true) int a,
            @McpToolParam(description = "Second number", required = true) int b) {
        return a + b;
    }
}
```

#### 애너테이션 속성 {#_annotation_attributes}

`@McpTool` 애너테이션은 다음 속성을 지원합니다:

| 속성 | 기본값 | 설명 |
| --- | --- | --- |
| `name` | 메서드 이름 | 도구 식별자입니다. 제공되지 않으면 기본값으로 메서드 이름을 사용합니다. |
| `description` | 메서드 이름 | 사람이 읽을 수 있는 도구 설명입니다. |
| `title` | `""` | UI 및 최종 사용자 컨텍스트를 위한 것으로, 사람이 읽기 쉽도록 최적화되었습니다. 제공되지 않으면 표시에 `name`이 사용됩니다. (우선순위: `annotations.title` &gt; `title` &gt; `name`) |
| `generateOutputSchema` | `false` | `true`인 경우, 기본 타입(non-primitive)이 아닌 반환 타입에 대해 JSON 출력 스키마를 자동으로 생성합니다. |
| `annotations` | `@McpAnnotations` | 클라이언트를 위한 추가 힌트입니다(아래 도구 애너테이션 참조). |
| `metaProvider` | `DefaultMetaProvider.class` | 도구 선언의 `_meta` 필드에 대한 데이터를 제공하는 `MetaProvider` 구현 클래스입니다. |
| `icons` | `{}` | 도구 정의에 게시되는 선택적 `@McpIcon` 항목(`src`, `mimeType`, `sizes`, `theme`)입니다. |
| `requiredCapabilities` | `{}` | 도구가 작동하는 데 반드시 필요한 `McpClientCapability` 값(`ELICITATION_FORM`, `ELICITATION_URL`, `SAMPLING`, `ROOTS`)입니다. 최신 서버는 메서드가 실행되기 전에 이를 선언하지 않은 요청을 `-32021` 코드로 거부하며, 레거시 서버는 경고와 함께 이 속성을 무시합니다. |

#### 도구 애너테이션 (힌트) {#_tool_annotations_hints}

```java
@McpTool(name = "calculate-area",
         description = "Calculate the area of a rectangle",
         title = "Rectangle Area Calculator",
         generateOutputSchema = true,
         annotations = @McpTool.McpAnnotations(
             title = "Rectangle Area Calculator",
             readOnlyHint = true,
             destructiveHint = false,
             idempotentHint = true
         ))
public AreaResult calculateRectangleArea(
        @McpToolParam(description = "Width", required = true) double width,
        @McpToolParam(description = "Height", required = true) double height) {

    return new AreaResult(width * height, "square units");
}
```

`McpAnnotations` 중첩 애너테이션은 클라이언트 힌트를 제공합니다:

| 힌트 | 기본값 | 설명 |
| --- | --- | --- |
| `title` | `""` | 사람이 읽을 수 있는 도구 제목입니다. |
| `readOnlyHint` | `false` | `true`인 경우, 도구가 환경을 수정하지 않습니다. |
| `destructiveHint` | `true` | `true`인 경우, 도구가 파괴적인 업데이트를 수행할 수 있습니다(`readOnlyHint == false`일 때만 유효함). |
| `idempotentHint` | `false` | `true`인 경우, 동일한 인수로 호출해도 부가적인 효과가 발생하지 않습니다(`readOnlyHint == false`일 때만 유효함). |
| `openWorldHint` | `true` | `true`인 경우, 도구가 외부 엔티티(예: 웹 검색)와 상호작용할 수 있습니다. `false`인 경우 도메인이 닫혀 있습니다. |

#### 요청 컨텍스트 사용 {#_with_request_context}

도구에서 고급 작업을 위해 요청 컨텍스트에 접근할 수 있습니다:

```java
@McpTool(name = "process-data", description = "Process data with request context")
public String processData(
        McpSyncRequestContext context,
        @McpToolParam(description = "Data to process", required = true) String data) {

    // 로깅 알림 전송
    context.info("Processing data: " + data);

    // 진행률 알림 전송 (편의 메서드 사용)
    context.progress(p -> p.progress(0.5).total(1.0).message("Processing..."));

    // 클라이언트에 핑 전송
    context.ping();

    return "Processed: " + data.toUpperCase();
}
```

#### 동적 스키마 지원 {#_dynamic_schema_support}

도구에서 런타임 스키마 처리를 위해 `CallToolRequest`를 허용할 수 있습니다:

```java
@McpTool(name = "flexible-tool", description = "Process dynamic schema")
public CallToolResult processDynamic(CallToolRequest request) {
    Map<String, Object> args = request.arguments();

    // 런타임 스키마를 기반으로 처리
    String result = "Processed " + args.size() + " arguments dynamically";

    return CallToolResult.builder()
        .addTextContent(result)
        .build();
}
```

#### 진행률 추적 {#_progress_tracking}

도구에서 오래 실행되는 작업을 추적하기 위해 진행률 토큰(progress token)을 받을 수 있습니다:

```java
@McpTool(name = "long-task", description = "Long-running task with progress")
public String performLongTask(
        McpSyncRequestContext context,
        @McpToolParam(description = "Task name", required = true) String taskName) {

    // 컨텍스트에서 진행률 토큰 접근
    String progressToken = context.request().progressToken();

    if (progressToken != null) {
        context.progress(p -> p.progress(0.0).total(1.0).message("Starting task"));

        // 작업 수행...

        context.progress(p -> p.progress(1.0).total(1.0).message("Task completed"));
    }

    return "Task " + taskName + " completed";
}
```

#### 예외 처리 {#_exception_handling}

`@McpTool` 메서드에서 던져진 예외는 일반 [Spring AI `@Tool` 메서드](../tools.md#exception-handling)와 동일한 계약을 따릅니다.

- `RuntimeException`은 오류 `CallToolResult`로 변환되어 모델에 전달되며, 모델은 이에 대해 추론하거나 재시도할 수 있습니다.
- 선언된 체크 예외(checked exception) 또는 `Error`는 상위로 전파되어 도구 호출을 실패시키므로 모델에 전달되지 않습니다.

즉, 실패 내용이 모델에 전달되지 않도록 하려면 도구 메서드 시그니처에 체크 예외를 선언하고 이를 던지면 됩니다.

```java
@McpTool(name = "read-file", description = "Read a file from disk")
public String readFile(@McpToolParam(description = "Path", required = true) String path) throws IOException {
    // IOException은 오류 결과로 모델에 다시 전송되는 대신
    // 상위로 전파되어 도구 호출을 실패시킵니다.
    return Files.readString(Path.of(path));
}
```

반면 `RuntimeException`은 모델이 복구할 수 있도록 오류 결과로 보고됩니다.

```java
@McpTool(name = "divide", description = "Divide two numbers")
public double divide(int a, int b) {
    if (b == 0) {
        // 오류 결과로 모델에 전달됩니다.
        throw new IllegalArgumentException("Cannot divide by zero");
    }
    return (double) a / b;
}
```

::: info
프로토콜 수준의 `McpError` 예외(예: URL 유도(elicitation) 및 기타 MCP 프로토콜 흐름에 사용되는 예외)는 오류 `CallToolResult`로 변환되지 않고 항상 MCP 프로토콜 계층으로 전파됩니다.
이는 `McpError`가 직접 발생하든 리액티브 반환 타입(`Mono` 또는 `Flux`)을 통해 방출되든 동일하게 적용됩니다.
:::

### @McpResource {#_mcpresource}

`@McpResource` 애너테이션은 URI 템플릿을 통해 리소스에 대한 접근을 제공합니다.

#### 애너테이션 속성 {#_annotation_attributes_2}

| 속성 | 기본값 | 설명 |
| --- | --- | --- |
| `uri` | `""` | 리소스의 URI(또는 URI 템플릿)입니다. 템플릿 변수에는 `{varName}`을 사용합니다. |
| `name` | `""` | 프로그래밍 방식의 식별자입니다. `title`이 없을 때 표시 이름으로도 사용됩니다. |
| `title` | `""` | 표시 목적의 사람이 읽을 수 있는 선택적 이름입니다. |
| `description` | `""` | 리소스가 나타내는 것에 대한 설명입니다. |
| `mimeType` | `"text/plain"` | 리소스 콘텐츠의 MIME 타입입니다. |
| `metaProvider` | `DefaultMetaProvider.class` | `_meta` 필드에 대한 데이터를 제공하는 `MetaProvider` 구현 클래스입니다. |
| `annotations` | `@McpAnnotations(…)` | 대상 독자(audience), 우선순위 및 최종 수정 메타데이터에 대한 클라이언트 애너테이션입니다. |
| `ttlMs` | `0` | 클라이언트가 읽기 결과를 캐시할 수 있는 시간(밀리초)입니다. 최신(`protocol=MODERN`) 서버에서만 전송되며, 그렇지 않은 경우 경고와 함께 무시됩니다. |
| `cacheScope` | `CacheScope.PRIVATE` | 캐시된 읽기 결과를 인가 컨텍스트 간에 공유할 수 있는지(`PUBLIC`) 여부(`PRIVATE`)를 지정합니다. 최신 서버에서만 전송됩니다. |
| `icons` | `{}` | 리소스 정의에 게시되는 선택적 `@McpIcon` 항목입니다. |
| `size` | `-1` | 알려진 경우 리소스 콘텐츠의 크기(바이트 단위)입니다. `-1`은 설정되지 않은 상태를 유지합니다. |
| `requiredCapabilities` | `{}` | 리소스가 작동하는 데 반드시 필요한 `McpClientCapability` 값(`ELICITATION_FORM`, `ELICITATION_URL`, `SAMPLING`, `ROOTS`)입니다. 최신 서버는 메서드가 실행되기 전에 이를 선언하지 않은 요청을 `-32021` 코드로 거부하며, 레거시 서버는 경고와 함께 이 속성을 무시합니다. |

리소스를 위한 중첩된 `McpAnnotations`는 다음을 지원합니다:

| 속성 | 기본값 | 설명 |
| --- | --- | --- |
| `audience` | `{Role.USER}` | 의도된 소비자를 설명합니다(`Role.USER`, `Role.ASSISTANT` 또는 둘 다). |
| `priority` | `0.5` | `0.0`(가장 낮음)부터 `1.0`(가장 높음)까지의 중요도입니다. `1.0` 값은 사실상 필수임을 나타냅니다. |
| `lastModified` | `""` | 리소스가 마지막으로 수정된 ISO 8601 날짜-시간입니다. |

#### 기본 사용법 {#_basic_usage_2}

```java
@Component
public class ResourceProvider {

    @McpResource(
        uri = "config://{key}",
        name = "Configuration",
        title = "App Configuration",
        description = "Provides configuration data")
    public String getConfig(String key) {
        return configData.get(key);
    }
}
```

#### ReadResourceResult 사용 {#_with_readresourceresult}

```java
@McpResource(
    uri = "user-profile://{username}",
    name = "User Profile",
    description = "Provides user profile information")
public ReadResourceResult getUserProfile(String username) {
    String profileData = loadUserProfile(username);

    return ReadResourceResult.builder(List.of(
        TextResourceContents.builder(
            "user-profile://" + username,
            profileData).mimeType("application/json").build()
    )).build();
}
```

#### 요청 컨텍스트 사용 {#_with_request_context_2}

```java
@McpResource(
    uri = "data://{id}",
    name = "Data Resource",
    description = "Resource with request context")
public ReadResourceResult getData(
        McpSyncRequestContext context,
        String id) {

    // 편의 메서드를 사용하여 로깅 알림 전송
    context.info("Accessing resource: " + id);

    // 클라이언트에 핑 전송
    context.ping();

    String data = fetchData(id);

    return ReadResourceResult.builder(List.of(
        TextResourceContents.builder("data://" + id, data).mimeType("text/plain").build()
    )).build();
}
```

### @McpPrompt {#_mcpprompt}

`@McpPrompt` 애너테이션은 AI 상호작용을 위한 프롬프트 메시지를 생성합니다.

#### 애너테이션 속성 {#_annotation_attributes_3}

| 속성 | 기본값 | 설명 |
| --- | --- | --- |
| `name` | `""` | 프롬프트의 고유 식별자입니다. |
| `title` | `""` | 표시 목적의 사람이 읽을 수 있는 선택적 이름입니다. |
| `description` | `""` | 사람이 읽을 수 있는 선택적 설명입니다. |
| `metaProvider` | `DefaultMetaProvider.class` | `_meta` 필드에 대한 데이터를 제공하는 `MetaProvider` 구현 클래스입니다. |
| `icons` | `{}` | 프롬프트 정의에 게시되는 선택적 `@McpIcon` 항목입니다. |
| `requiredCapabilities` | `{}` | 프롬프트가 작동하는 데 반드시 필요한 `McpClientCapability` 값(`ELICITATION_FORM`, `ELICITATION_URL`, `SAMPLING`, `ROOTS`)입니다. 최신 서버는 메서드가 실행되기 전에 이를 선언하지 않은 요청을 `-32021` 코드로 거부하며, 레거시 서버는 경고와 함께 이 속성을 무시합니다. |

`@McpArg`는 `name`, `description`, `required`를 허용하며, 2.1.0부터 인수의 표시 이름인 `title`을 추가로 허용합니다.
`@McpToolParam`은 `description`, `required`를 허용하며, 2.1.0부터 `header`를 추가로 허용합니다. `header`가 `true`일 경우 매개변수의 스키마에 `x-mcp-header: <name>`이 포함되어 스트리밍 가능(Streamable) HTTP 클라이언트가 이를 `Mcp-Param-<name>` 헤더로 전송하고, 최신 트랜스포트가 이를 SDK로 전달합니다. 해당 헤더를 생략하거나 헤더가 인수와 일치하지 않는 호출은 `-32020` 코드로 거부되므로, 해당 도구에 대해 헤더가 필수가 됩니다(스키마 타입이 `string`, `integer`, `boolean`인 매개변수에 해당하며 enum을 포함합니다. 다른 타입은 시작 시 거부됩니다).
이 키워드는 2026-07-28 개정판에 정의되어 있지만 스키마 생성기가 공유되므로 레거시 서버와 무상태(stateless) 서버도 이를 게시합니다.
이전 개정판의 클라이언트는 알 수 없는 키워드를 무시하며, 타입 제한은 모든 서버 종류에서 시작 시 적용됩니다.

#### 기본 사용법 {#_basic_usage_3}

```java
@Component
public class PromptProvider {

    @McpPrompt(
        name = "greeting",
        description = "Generate a greeting message")
    public GetPromptResult greeting(
            @McpArg(name = "name", description = "User's name", required = true)
            String name) {

        String message = "Hello, " + name + "! How can I help you today?";

        return GetPromptResult.builder(List.of(new PromptMessage(Role.ASSISTANT, TextContent.builder(message).build())))
            .description("Greeting")
            .build();
    }
}
```

#### 선택적 인수 사용 {#_with_optional_arguments}

```java
@McpPrompt(
    name = "personalized-message",
    description = "Generate a personalized message")
public GetPromptResult personalizedMessage(
        @McpArg(name = "name", required = true) String name,
        @McpArg(name = "age", required = false) Integer age,
        @McpArg(name = "interests", required = false) String interests) {

    StringBuilder message = new StringBuilder();
    message.append("Hello, ").append(name).append("!\n\n");

    if (age != null) {
        message.append("At ").append(age).append(" years old, ");
        // 연령별 콘텐츠 추가
    }

    if (interests != null && !interests.isEmpty()) {
        message.append("Your interest in ").append(interests);
        // 관심사별 콘텐츠 추가
    }

    return GetPromptResult.builder(List.of(new PromptMessage(Role.ASSISTANT, TextContent.builder(message.toString()).build())))
        .description("Personalized Message")
        .build();
}
```

### @McpComplete {#_mcpcomplete}

`@McpComplete` 애너테이션은 프롬프트 및 리소스 URI 템플릿에 대한 자동 완성 기능을 제공합니다.

`prompt` 또는 `uri` 속성 중 하나만 사용해야 하며, 둘을 동시에 사용할 수 없습니다:

- `prompt` — 지정된 프롬프트의 인수를 완성합니다.
- `uri` — 지정된 리소스 URI의 URI 템플릿 표현식을 완성합니다.

::: info
최신 서버(`spring.ai.mcp.server.protocol=MODERN`)에서 자동 완성은 해당 프롬프트 또는 템플릿에 속합니다.
지정된 프롬프트는 `@McpPrompt` 메서드여야 하고 URI는 `@McpResource` URI 템플릿이어야 하며, 그렇지 않으면 애플리케이션 시작에 실패합니다. 또한 서버는 프롬프트나 템플릿이 선언한 인수만 완성합니다.
지원되지 않는 반환 타입 등의 이유로 프롬프트 또는 템플릿 메서드를 건너뛰는 경우, 해당 완성 기능도 경고와 함께 건너뜁니다.
자세한 내용은 [Completions](./mcp-modern-server-boot-starter-docs.md#_completions)를 참조하세요.
:::

#### 프롬프트 인수 자동 완성 {#_prompt_argument_completion}

```java
@Component
public class CompletionProvider {

    @McpComplete(prompt = "city-search")
    public List<String> completeCityName(String prefix) {
        return cities.stream()
            .filter(city -> city.toLowerCase().startsWith(prefix.toLowerCase()))
            .limit(10)
            .toList();
    }
}
```

#### 리소스 URI 자동 완성 {#_resource_uri_completion}

```java
@McpComplete(uri = "config://{key}")
public List<String> completeConfigKey(String prefix) {
    return configKeys.stream()
        .filter(key -> key.startsWith(prefix))
        .limit(10)
        .toList();
}
```

#### CompleteRequest.CompleteArgument 사용 {#_with_completerequest_completeargument}

```java
@McpComplete(prompt = "travel-planner")
public List<String> completeTravelDestination(CompleteRequest.CompleteArgument argument) {
    String prefix = argument.value().toLowerCase();
    String argumentName = argument.name();

    // 인수 이름에 따른 다양한 자동 완성
    if ("city".equals(argumentName)) {
        return completeCities(prefix);
    } else if ("country".equals(argumentName)) {
        return completeCountries(prefix);
    }

    return List.of();
}
```

#### CompleteResult 사용 {#_with_completeresult}

```java
@McpComplete(prompt = "code-completion")
public CompleteResult completeCode(String prefix) {
    List<String> completions = generateCodeCompletions(prefix);

    return new CompleteResult(
        new CompleteResult.CompleteCompletion(
            completions,
            completions.size(),  // total
            hasMoreCompletions   // hasMore 플래그
        )
    );
}
```

## 상태 비저장(Stateless) vs 상태 저장(Stateful) 구현 {#_stateless_vs_stateful_implementations}

### 통합 요청 컨텍스트 (권장) {#_unified_request_context_recommended}

상태 저장 및 상태 비저장 작업 모두에서 작동하는 통합 인터페이스로 `McpSyncRequestContext` 또는 `McpAsyncRequestContext`를 사용하세요:

```java
public record UserInfo(String name, String email, int age) {}

@McpTool(name = "unified-tool", description = "Tool with unified request context")
public String unifiedTool(
        McpSyncRequestContext context,
        @McpToolParam(description = "Input", required = true) String input) {

    // 요청 및 메타데이터 접근
    String progressToken = context.request().progressToken();

    // 편의 메서드를 사용한 로깅
    context.info("Processing: " + input);

    // 진행률 알림 (클라이언트가 진행률 업데이트를 받으려면
    // 요청과 함께 progress token을 설정해야 함)
    context.progress(50); // 단순 백분율

    // 클라이언트 핑
    context.ping();

    // 사용 전 기능(capabilities) 확인
    if (context.elicitEnabled()) {
        // 사용자 입력 요청 (상태 저장 모드에서만 가능)
        StructuredElicitResult<UserInfo> elicitResult = context.elicit(UserInfo.class);
        if (elicitResult.action() == ElicitResult.Action.ACCEPT) {
            // 유도된(elicited) 데이터 사용
        }
    }

    if (context.sampleEnabled()) {
        // LLM 샘플링 요청 (상태 저장 모드에서만 가능)
        CreateMessageResult samplingResult = context.sample("Generate response");
        // 샘플링 결과 사용
    }

    // 루트 디렉터리 접근 (상태 저장 모드에서만 가능)
    if (context.rootsEnabled()) {
        ListRootsResult roots = context.roots();
        roots.roots().forEach(root -> context.info("Root: " + root.uri()));
    }

    return "Processed with unified context";
}
```

### 단순 작업 (컨텍스트 없음) {#_simple_operations_no_context}

단순한 작업의 경우 컨텍스트 매개변수를 완전히 생략할 수 있습니다:

```java
@McpTool(name = "simple-add", description = "Simple addition")
public int simpleAdd(
        @McpToolParam(description = "First number", required = true) int a,
        @McpToolParam(description = "Second number", required = true) int b) {
    return a + b;
}
```

### 경량 상태 비저장 (McpTransportContext 사용) {#_lightweight_stateless_with_mcptransportcontext}

최소한의 트랜스포트 컨텍스트만 필요한 상태 비저장 작업의 경우:

```java
@McpTool(name = "stateless-tool", description = "Stateless with transport context")
public String statelessTool(
        McpTransportContext context,
        @McpToolParam(description = "Input", required = true) String input) {
    // 트랜스포트 수준의 컨텍스트에만 접근
    // 양방향 작업(roots, elicitation, sampling) 불가
    return "Processed: " + input;
}
```

::: warning
***상태 비저장 서버는 양방향 작업을 지원하지 않습니다:***
:::

따라서 상태 비저장 모드에서 `McpSyncRequestContext` 또는 `McpAsyncRequestContext`를 사용하는 메서드는 무시됩니다.

## 서버 유형별 메서드 필터링 {#_method_filtering_by_server_type}

MCP 애너테이션 프레임워크는 서버 유형과 메서드 특성에 따라 애너테이션이 지정된 메서드를 자동으로 필터링합니다. 이를 통해 각 서버 구성에 적합한 메서드만 등록되도록 보장합니다.
디버깅을 돕기 위해 필터링된 각 메서드에 대해 경고가 기록됩니다.

### 동기 vs 비동기 필터링 {#_synchronous_vs_asynchronous_filtering}

#### 동기 서버 {#_synchronous_servers}

동기 서버(`spring.ai.mcp.server.type=SYNC`로 구성됨)는 다음과 같은 동기 프로바이더를 사용합니다:

- 비리액티브 반환 타입을 가진 메서드를 ***수락***합니다:

  - 기본 타입(`int`, `double`, `boolean`)
  - 객체 타입(`String`, `Integer`, 커스텀 POJO)
  - MCP 타입(`CallToolResult`, `ReadResourceResult`, `GetPromptResult`, `CompleteResult`)
  - 컬렉션(`List<String>`, `Map<String, Object>`)

- 리액티브 반환 타입을 가진 메서드를 ***필터링(제외)***합니다:

  - `Mono<T>`
  - `Flux<T>`
  - `Publisher<T>`

```java
@Component
public class SyncTools {

    @McpTool(name = "sync-tool", description = "Synchronous tool")
    public String syncTool(String input) {
        // 이 메서드는 동기 서버에 등록됩니다.
        return "Processed: " + input;
    }

    @McpTool(name = "async-tool", description = "Async tool")
    public Mono<String> asyncTool(String input) {
        // 이 메서드는 동기 서버에서 필터링(제외)됩니다.
        // 경고 로그가 기록됩니다.
        return Mono.just("Processed: " + input);
    }
}
```

::: info
최신 서버(`spring.ai.mcp.server.protocol=MODERN`)에서 동기 프로바이더는 대기할 수 없는 `CompletableFuture` 또는 `CompletionStage`를 반환하는 메서드도 필터링합니다.
:::

#### 비동기 서버 {#_asynchronous_servers}

비동기 서버(`spring.ai.mcp.server.type=ASYNC`로 구성됨)는 다음과 같은 비동기 프로바이더를 사용합니다:

- 리액티브 반환 타입을 가진 메서드를 ***수락***합니다:

  - `Mono<T>` (단일 결과용)
  - `Flux<T>` (스트리밍 결과용)
  - `Publisher<T>` (일반 리액티브 타입)

- 비리액티브 반환 타입을 가진 메서드를 ***필터링(제외)***합니다:

  - 기본 타입
  - 객체 타입
  - 컬렉션
  - MCP 결과 타입

```java
@Component
public class AsyncTools {

    @McpTool(name = "async-tool", description = "Async tool")
    public Mono<String> asyncTool(String input) {
        // 이 메서드는 비동기 서버에 등록됩니다.
        return Mono.just("Processed: " + input);
    }

    @McpTool(name = "sync-tool", description = "Sync tool")
    public String syncTool(String input) {
        // 이 메서드는 비동기 서버에서 필터링(제외)됩니다.
        // 경고 로그가 기록됩니다.
        return "Processed: " + input;
    }
}
```

::: info
`type=ASYNC`로 설정된 최신 서버(`spring.ai.mcp.server.protocol=MODERN`)는 예외입니다. 이 서버는 비리액티브 메서드도 서비스하며, 스트리밍 매개변수는 SDK의 `McpAsyncNotifier`입니다.
MCP 요청은 하나의 결과만 가지므로 `Flux`를 반환하도록 선언된 메서드는 시작 시 애플리케이션을 실패시킵니다. 대신 `Mono<List<String>>`과 같이 결과의 `Mono`를 반환하세요.
비리액티브 메서드는 Reactor의 `boundedElastic` 스케줄러에서 실행되거나, WebMVC 트랜스포트와 같이 트랜스포트가 요청을 블로킹 방식으로 처리할 때 호출 스레드에서 실행됩니다.
다른 프로그래밍 모델의 알림기(notifier)를 선언하는 메서드는 경고와 함께 건너뜁니다.
자세한 내용은 [MCP 2026-07-28 ("Modern") Servers](./mcp-modern-server-boot-starter-docs.md#mcp-modern-server-boot-starter)를 참조하세요.
:::

### 상태 저장 vs 상태 비저장 필터링 {#_stateful_vs_stateless_filtering}

#### 상태 저장 서버 {#_stateful_servers}

상태 저장 서버는 양방향 통신을 지원하며 다음이 포함된 메서드를 수락합니다:

- ***양방향 컨텍스트 매개변수***:

  - `McpSyncRequestContext` (동기 작업용)
  - `McpAsyncRequestContext` (비동기 작업용)
  - `McpSyncServerExchange` (레거시, 동기 작업용)
  - `McpAsyncServerExchange` (레거시, 비동기 작업용)

- 양방향 작업 지원:

  - `roots()` - 루트 디렉터리 접근
  - `elicit()` - 사용자 입력 요청
  - `sample()` - LLM 샘플링 요청

```java
@Component
public class StatefulTools {

    @McpTool(name = "interactive-tool", description = "Tool with bidirectional operations")
    public String interactiveTool(
            McpSyncRequestContext context,
            @McpToolParam(description = "Input", required = true) String input) {

        // 이 메서드는 상태 저장 서버에 등록됩니다.
        // elicitation, sampling, roots를 사용할 수 있습니다.
        if (context.sampleEnabled()) {
            var samplingResult = context.sample("Generate response");
            // 샘플링 결과 처리...
        }

        return "Processed with context";
    }
}
```

#### 상태 비저장 서버 {#_stateless_servers}

상태 비저장 서버는 단순한 요청-응답 패턴에 최적화되어 있으며 다음과 같이 작동합니다:

- 양방향 컨텍스트 매개변수가 있는 메서드를 ***필터링(제외)***합니다:

  - `McpSyncRequestContext`를 사용하는 메서드는 건너뜁니다.
  - `McpAsyncRequestContext`를 사용하는 메서드는 건너뜁니다.
  - `McpSyncServerExchange`를 사용하는 메서드는 건너뜁니다.
  - `McpAsyncServerExchange`를 사용하는 메서드는 건너뜁니다.
  - 필터링된 각 메서드에 대해 경고가 기록됩니다.

- 다음을 가진 메서드를 ***수락***합니다:

  - `McpTransportContext` (경량 상태 비저장 컨텍스트)
  - 컨텍스트 매개변수가 전혀 없음
  - 일반 `@McpToolParam` 매개변수만 있음

- 양방향 작업을 지원하지 ***않습니다***:

  - `roots()` - 사용할 수 없음
  - `elicit()` - 사용할 수 없음
  - `sample()` - 사용할 수 없음

```java
@Component
public class StatelessTools {

    @McpTool(name = "simple-tool", description = "Simple stateless tool")
    public String simpleTool(@McpToolParam(description = "Input") String input) {
        // 이 메서드는 상태 비저장 서버에 등록됩니다.
        return "Processed: " + input;
    }

    @McpTool(name = "context-tool", description = "Tool with transport context")
    public String contextTool(
            McpTransportContext context,
            @McpToolParam(description = "Input") String input) {
        // 이 메서드는 상태 비저장 서버에 등록됩니다.
        return "Processed: " + input;
    }

    @McpTool(name = "bidirectional-tool", description = "Tool with bidirectional context")
    public String bidirectionalTool(
            McpSyncRequestContext context,
            @McpToolParam(description = "Input") String input) {
        // 이 메서드는 상태 비저장 서버에서 필터링(제외)됩니다.
        // 경고 로그가 기록됩니다.
        return "Processed with sampling";
    }
}
```

### 필터링 요약 {#_filtering_summary}

| 서버 유형 | 수락되는 메서드 | 필터링되는 메서드 |
| --- | --- | --- |
| ***동기 상태 저장 (Sync Stateful)*** | 비리액티브 반환 + 양방향 컨텍스트 | 리액티브 반환 (Mono/Flux) |
| ***비동기 상태 저장 (Async Stateful)*** | 리액티브 반환 (Mono/Flux) + 양방향 컨텍스트 | 비리액티브 반환 |
| ***동기 상태 비저장 (Sync Stateless)*** | 비리액티브 반환 + 양방향 컨텍스트 없음 | 리액티브 반환 또는 양방향 컨텍스트 매개변수 |
| ***비동기 상태 비저장 (Async Stateless)*** | 리액티브 반환 (Mono/Flux) + 양방향 컨텍스트 없음 | 비리액티브 반환 또는 양방향 컨텍스트 매개변수 |

::: tip
***메서드 필터링 모범 사례:***
:::

1. 서버 유형에 맞춰 ***메서드를 일관되게 유지***하세요. 동기 서버에는 동기 메서드를, 비동기 서버에는 비동기 메서드를 사용합니다.
2. 명확성을 위해 상태 저장 구현과 상태 비저장 구현을 서로 다른 클래스로 ***분리***하세요.
3. 필터링된 메서드 경고가 있는지 시작 시 ***로그를 확인***하세요.
4. ***적절한 컨텍스트를 사용***하세요. 상태 저장에는 `McpSyncRequestContext`/`McpAsyncRequestContext`를, 상태 비저장에는 `McpTransportContext`를 사용합니다.
5. 상태 저장과 상태 비저장 배포를 모두 지원하는 경우 ***두 모드를 모두 테스트***하세요.

## 비동기 지원 {#_async_support}

모든 서버 애너테이션은 Reactor를 사용한 비동기 구현을 지원합니다:

```java
@Component
public class AsyncTools {

    @McpTool(name = "async-fetch", description = "Fetch data asynchronously")
    public Mono<String> asyncFetch(
            @McpToolParam(description = "URL", required = true) String url) {

        return Mono.fromCallable(() -> {
            // 비동기 작업 시뮬레이션
            return fetchFromUrl(url);
        }).subscribeOn(Schedulers.boundedElastic());
    }

    @McpResource(uri = "async-data://{id}", name = "Async Data")
    public Mono<ReadResourceResult> asyncResource(String id) {
        return Mono.fromCallable(() -> {
            String data = loadData(id);
            return ReadResourceResult.builder(List.of(
                TextResourceContents.builder("async-data://" + id, data).mimeType("text/plain").build()
            )).build();
        }).delayElements(Duration.ofMillis(100));
    }
}
```

## Spring Boot 연동 {#_spring_boot_integration}

Spring Boot 자동 구성을 사용하면 애너테이션이 지정된 빈이 자동으로 감지되고 등록됩니다:

```java
@SpringBootApplication
public class McpServerApplication {
    public static void main(String[] args) {
        SpringApplication.run(McpServerApplication.class, args);
    }
}

@Component
public class MyMcpTools {
    // @McpTool 애너테이션이 지정된 메서드들
}

@Component
public class MyMcpResources {
    // @McpResource 애너테이션이 지정된 메서드들
}
```

자동 구성은 다음 작업을 수행합니다:

1. MCP 애너테이션이 있는 빈 스캔
2. 적절한 스펙(specification) 생성
3. MCP 서버에 등록
4. 구성에 따라 동기 및 비동기 구현 모두 처리

## 구성 프로퍼티 {#_configuration_properties}

서버 애너테이션 스캐너를 구성합니다:

```yaml
spring:
  ai:
    mcp:
      server:
        type: SYNC  # 또는 ASYNC
        annotation-scanner:
          enabled: true
```

## 추가 리소스 {#_additional_resources}

- [MCP 애너테이션 개요](./mcp-annotations-overview.md)
- [클라이언트 애너테이션](./mcp-annotations-client.md)
- [특수 매개변수](./mcp-annotations-special-params.md)
- [MCP Server Boot Starter](./mcp-server-boot-starter-docs.md)