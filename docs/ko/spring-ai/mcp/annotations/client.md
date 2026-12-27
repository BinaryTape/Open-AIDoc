# MCP 클라이언트 애너테이션

MCP 클라이언트 애너테이션(MCP Client Annotations)은 자바 애너테이션을 사용하여 MCP 클라이언트 핸들러를 선언적인 방식으로 구현할 수 있게 해줍니다.
이러한 애너테이션을 통해 서버 알림과 클라이언트 측 작업 처리를 간소화할 수 있습니다.

::: warning
핸들러를 특정 MCP 클라이언트 연결과 연결하려면 ***모든 MCP 클라이언트 애너테이션에 반드시 `clients` 파라미터가 포함되어야 합니다***.
`clients` 값은 애플리케이션 프로퍼티(application properties)에 구성된 연결 이름과 일치해야 합니다.
:::

::: info
동일한 메서드로 MCP 2026-07-28("modern") 프로토콜 리비전을 사용하는 연결도 처리할 수 있으므로, 하나의 메서드로 레거시 서버와 최신(modern) 서버를 모두 지원할 수 있습니다.
최신 연결에서 `@McpElicitation` 및 `@McpProgress` 메서드는 각 도구 호출마다 설정되며, 해당 호출의 `ToolContext`를 추가 파라미터로 받을 수 있습니다.
`listen=true`로 설정된 최신 연결에 대해서는 `@McpToolListChanged`, `@McpPromptListChanged`, `@McpResourceListChanged` 메서드가 호출됩니다.
최신 클라이언트는 샘플링과 로깅을 모두 지원하지 않으므로, 최신 연결에서는 `@McpSampling` 및 `@McpLogging` 메서드가 호출되지 않습니다.
자세한 내용은 [최신 연결(Modern Connections)](../client/modern.md)을 참조하세요.
:::

## 클라이언트 애너테이션 {#_client_annotations}

### @McpLogging {#_mcplogging}

`@McpLogging` 애너테이션은 MCP 서버로부터 수신되는 로깅 메시지 알림을 처리합니다.

#### 기본 사용법 {#_basic_usage}

```java
@Component
public class LoggingHandler {

    @McpLogging(clients = "my-mcp-server")
    public void handleLoggingMessage(LoggingMessageNotification notification) {
        System.out.println("Received log: " + notification.level() +
                          " - " + notification.data());
    }
}
```

#### 개별 파라미터 사용 {#_with_individual_parameters}

```java
@McpLogging(clients = "my-mcp-server")
public void handleLoggingWithParams(LoggingLevel level, String logger, String data) {
    System.out.println(String.format("[%s] %s: %s", level, logger, data));
}
```

### @McpSampling {#_mcpsampling}

`@McpSampling` 애너테이션은 LLM 완성을 위해 MCP 서버에서 보내는 샘플링 요청을 처리합니다.

#### 동기 구현 {#_synchronous_implementation}

```java
@Component
public class SamplingHandler {

    @McpSampling(clients = "llm-server")
    public CreateMessageResult handleSamplingRequest(CreateMessageRequest request) {
        // 요청을 처리하고 응답을 생성합니다
        String response = generateLLMResponse(request);

        return CreateMessageResult.builder(Role.ASSISTANT, response, "gpt-5.4-mini")
            .build();
    }
}
```

#### 비동기 구현 {#_asynchronous_implementation}

```java
@Component
public class AsyncSamplingHandler {

    @McpSampling(clients = "llm-server")
    public Mono<CreateMessageResult> handleAsyncSampling(CreateMessageRequest request) {
        return Mono.fromCallable(() -> {
            String response = generateLLMResponse(request);

            return CreateMessageResult.builder(Role.ASSISTANT, response, "gpt-5.4-mini")
                .build();
        }).subscribeOn(Schedulers.boundedElastic());
    }
}
```

### @McpElicitation {#_mcpelicitation}

`@McpElicitation` 애너테이션은 사용자로부터 추가 정보를 수집하기 위한 엘리시테이션(elicitation) 요청을 처리합니다.

#### 기본 사용법 {#_basic_usage_2}

```java
@Component
public class ElicitationHandler {

    @McpElicitation(clients = "interactive-server")
    public ElicitResult handleElicitationRequest(ElicitRequest request) {
        if (!(request instanceof ElicitFormRequest formRequest)) {
            return new ElicitResult(ElicitResult.Action.DECLINE, null);
        }
        // 사용자에게 폼을 표시하고 입력을 수집합니다
        Map<String, Object> userData = presentFormToUser(formRequest.requestedSchema());

        if (userData != null) {
            return new ElicitResult(ElicitResult.Action.ACCEPT, userData);
        } else {
            return new ElicitResult(ElicitResult.Action.DECLINE, null);
        }
    }
}
```

#### 사용자 상호작용 포함 {#_with_user_interaction}

```java
@McpElicitation(clients = "interactive-server")
public ElicitResult handleInteractiveElicitation(ElicitRequest request) {
    if (!(request instanceof ElicitFormRequest formRequest)) {
        return new ElicitResult(ElicitResult.Action.DECLINE, null);
    }
    Map<String, Object> schema = formRequest.requestedSchema();
    Map<String, Object> userData = new HashMap<>();

    // 어떤 정보가 요청되고 있는지 확인합니다
    if (schema != null && schema.containsKey("properties")) {
        @SuppressWarnings("unchecked")
        Map<String, Object> properties = (Map<String, Object>) schema.get("properties");

        // 스키마에 따라 사용자 입력을 수집합니다
        if (properties.containsKey("name")) {
            userData.put("name", promptUser("Enter your name:"));
        }
        if (properties.containsKey("email")) {
            userData.put("email", promptUser("Enter your email:"));
        }
        if (properties.containsKey("preferences")) {
            userData.put("preferences", gatherPreferences());
        }
    }

    return new ElicitResult(ElicitResult.Action.ACCEPT, userData);
}
```

#### 비동기 엘리시테이션 {#_async_elicitation}

```java
@McpElicitation(clients = "interactive-server")
public Mono<ElicitResult> handleAsyncElicitation(ElicitRequest request) {
    return Mono.fromCallable(() -> {
        // 비동기 사용자 상호작용
        Map<String, Object> userData = asyncGatherUserInput(request);
        return new ElicitResult(ElicitResult.Action.ACCEPT, userData);
    }).timeout(Duration.ofSeconds(30))
      .onErrorReturn(new ElicitResult(ElicitResult.Action.CANCEL, null));
}
```

### @McpProgress {#_mcpprogress}

`@McpProgress` 애너테이션은 장시간 실행되는 작업의 진행 상황(progress) 알림을 처리합니다.

#### 기본 사용법 {#_basic_usage_3}

```java
@Component
public class ProgressHandler {

    @McpProgress(clients = "my-mcp-server")
    public void handleProgressNotification(ProgressNotification notification) {
        double percentage = notification.progress() * 100;
        System.out.println(String.format("Progress: %.2f%% - %s",
            percentage, notification.message()));
    }
}
```

#### 개별 파라미터 사용 {#_with_individual_parameters_2}

핸들러는 `double` 타입의 진행률, `String` 타입의 진행 토큰, 그리고 서버에서 전체 단계를 전송하지 않을 경우 `null`이 되는 `String` 타입의 전체 단계 수(total)라는 세 가지 파라미터를 대신 받을 수도 있습니다.
메시지를 읽거나 서버가 숫자 형식의 진행 토큰을 보내는 경우에는 `ProgressNotification` 파라미터를 사용하세요.

```java
@McpProgress(clients = "my-mcp-server")
public void handleProgressWithDetails(double progress, String progressToken, String total) {
    if (total != null) {
        System.out.println(String.format("[%s] %.0f/%s", progressToken, progress, total));
    } else {
        System.out.println(String.format("[%s] %.2f%%", progressToken, progress * 100));
    }

    // UI 진행 표시줄 업데이트
    updateProgressBar(progressToken, progress);
}
```

#### 클라이언트별 진행 상황 처리 {#_client_specific_progress}

```java
@McpProgress(clients = "long-running-server")
public void handleLongRunningProgress(ProgressNotification notification) {
    // 특정 서버의 진행 상황 추적
    progressTracker.update("long-running-server", notification);

    // 필요한 경우 알림 전송
    if (notification.progress() >= 1.0) {
        notifyCompletion(notification.progressToken());
    }
}
```

### @McpToolListChanged {#_mcptoollistchanged}

`@McpToolListChanged` 애너테이션은 서버의 도구 목록이 변경되었을 때의 알림을 처리합니다.

#### 기본 사용법 {#_basic_usage_4}

```java
@Component
public class ToolListChangedHandler {

    @McpToolListChanged(clients = "tool-server")
    public void handleToolListChanged(List<McpSchema.Tool> updatedTools) {
        System.out.println("Tool list updated: " + updatedTools.size() + " tools available");

        // 로컬 도구 레지스트리 업데이트
        toolRegistry.updateTools(updatedTools);

        // 새 도구 로그 출력
        for (McpSchema.Tool tool : updatedTools) {
            System.out.println("  - " + tool.name() + ": " + tool.description());
        }
    }
}
```

#### 비동기 처리 {#_async_handling}

```java
@McpToolListChanged(clients = "tool-server")
public Mono<Void> handleAsyncToolListChanged(List<McpSchema.Tool> updatedTools) {
    return Mono.fromRunnable(() -> {
        // 도구 목록 업데이트를 비동기로 처리
        processToolListUpdate(updatedTools);

        // 관심 컴포넌트에 알림 전달
        eventBus.publish(new ToolListUpdatedEvent(updatedTools));
    }).then();
}
```

#### 클라이언트별 도구 업데이트 {#_client_specific_tool_updates}

```java
@McpToolListChanged(clients = "dynamic-server")
public void handleDynamicServerToolUpdate(List<McpSchema.Tool> updatedTools) {
    // 도구가 자주 변경되는 특정 서버의 도구 처리
    dynamicToolManager.updateServerTools("dynamic-server", updatedTools);

    // 도구 사용 가능 여부 재평가
    reevaluateToolCapabilities();
}
```

### @McpResourceListChanged {#_mcpresourcelistchanged}

`@McpResourceListChanged` 애너테이션은 서버의 리소스 목록이 변경되었을 때의 알림을 처리합니다.

#### 기본 사용법 {#_basic_usage_5}

```java
@Component
public class ResourceListChangedHandler {

    @McpResourceListChanged(clients = "resource-server")
    public void handleResourceListChanged(List<McpSchema.Resource> updatedResources) {
        System.out.println("Resources updated: " + updatedResources.size());

        // 리소스 캐시 업데이트
        resourceCache.clear();
        for (McpSchema.Resource resource : updatedResources) {
            resourceCache.register(resource);
        }
    }
}
```

#### 리소스 분석 포함 {#_with_resource_analysis}

```java
@McpResourceListChanged(clients = "resource-server")
public void analyzeResourceChanges(List<McpSchema.Resource> updatedResources) {
    // 변경 사항 분석
    Set<String> newUris = updatedResources.stream()
        .map(McpSchema.Resource::uri)
        .collect(Collectors.toSet());

    Set<String> removedUris = previousUris.stream()
        .filter(uri -> !newUris.contains(uri))
        .collect(Collectors.toSet());

    if (!removedUris.isEmpty()) {
        handleRemovedResources(removedUris);
    }

    // 추적 정보 업데이트
    previousUris = newUris;
}
```

### @McpPromptListChanged {#_mcppromptlistchanged}

`@McpPromptListChanged` 애너테이션은 서버의 프롬프트 목록이 변경되었을 때의 알림을 처리합니다.

#### 기본 사용법 {#_basic_usage_6}

```java
@Component
public class PromptListChangedHandler {

    @McpPromptListChanged(clients = "prompt-server")
    public void handlePromptListChanged(List<McpSchema.Prompt> updatedPrompts) {
        System.out.println("Prompts updated: " + updatedPrompts.size());

        // 프롬프트 카탈로그 업데이트
        promptCatalog.updatePrompts(updatedPrompts);

        // 필요한 경우 UI 새로고침
        if (uiController != null) {
            uiController.refreshPromptList(updatedPrompts);
        }
    }
}
```

#### 비동기 처리 {#_async_processing}

```java
@McpPromptListChanged(clients = "prompt-server")
public Mono<Void> handleAsyncPromptUpdate(List<McpSchema.Prompt> updatedPrompts) {
    return Flux.fromIterable(updatedPrompts)
        .flatMap(prompt -> validatePrompt(prompt))
        .collectList()
        .doOnNext(validPrompts -> {
            promptRepository.saveAll(validPrompts);
        })
        .then();
}
```

## Spring Boot 통합 {#_spring_boot_integration}

Spring Boot 자동 구성(auto-configuration)을 사용하면 클라이언트 핸들러가 자동으로 감지되고 등록됩니다.

```java
@SpringBootApplication
public class McpClientApplication {
    public static void main(String[] args) {
        SpringApplication.run(McpClientApplication.class, args);
    }
}

@Component
public class MyClientHandlers {

    @McpLogging(clients = "my-server")
    public void handleLogs(LoggingMessageNotification notification) {
        // 로그 처리
    }

    @McpSampling(clients = "my-server")
    public CreateMessageResult handleSampling(CreateMessageRequest request) {
        // 샘플링 처리
    }

    @McpProgress(clients = "my-server")
    public void handleProgress(ProgressNotification notification) {
        // 진행 상황 처리
    }
}
```

자동 구성을 통해 다음 작업이 수행됩니다:

1. MCP 클라이언트 애너테이션이 적용된 빈(bean) 검색
2. 적절한 스펙(specification) 생성
3. MCP 클라이언트에 등록
4. 동기 및 비동기 구현 모두 지원
5. 클라이언트별 핸들러를 사용한 다중 클라이언트 처리

## 구성 프로퍼티 {#_configuration_properties}

클라이언트 애너테이션 스캐너 및 클라이언트 연결을 구성합니다:

```yaml
spring:
  ai:
    mcp:
      client:
        type: SYNC  # 또는 ASYNC
        annotation-scanner:
          enabled: true
        # 클라이언트 연결 구성 - 연결 이름이 clients 값이 됩니다
        streamable-http:
          connections:
            my-server:  # clients 값이 됨
              url: http://localhost:8080
            tool-server:  # 또 다른 clients
              url: http://localhost:8081
        stdio:
          connections:
            local-server:  # clients 값이 됨
              command: /path/to/mcp-server
              args:
                - --mode=production
```

::: warning
애너테이션의 `clients` 파라미터는 구성에 정의된 연결 이름과 반드시 일치해야 합니다.
위의 예시에서 유효한 `clients` 값은 `"my-server"`, `"tool-server"`, `"local-server"`입니다.
:::

## MCP 클라이언트와 함께 사용 {#_usage_with_mcp_client}

애너테이션이 적용된 핸들러는 MCP 클라이언트와 자동으로 통합됩니다:

```java
@Autowired
private List<McpSyncClient> mcpClients;

// 클라이언트는 clients 값을 기반으로 애너테이션이 지정된 핸들러를 자동으로 사용합니다
// 수동 등록이 필요하지 않으며, 핸들러는 이름으로 클라이언트와 매칭됩니다
```

각 MCP 클라이언트 연결에 대해, 일치하는 `clients` 값을 가진 핸들러가 자동으로 등록되며 해당 이벤트가 발생할 때 호출됩니다.

## 추가 리소스 {#_additional_resources}

- [MCP 애너테이션 개요](./index.md)
- [서버 애너테이션](./server.md)
- [특수 파라미터](./special-params.md)
- [MCP 클라이언트 Boot Starter](../client/index.md)