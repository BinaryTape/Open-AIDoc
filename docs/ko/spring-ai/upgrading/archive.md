# 1.0 이전 업그레이드 참고 사항

이 참고 사항은 1.0.0 이전의 마일스톤 릴리스를 다루며, 참고 목적으로만 유지됩니다.

## 1.0.0-M8로 업그레이드 {#upgrading-to-1-0-0-m8}

OpenRewrite 레시피를 사용하여 1.0.0-M8로의 업그레이드 프로세스를 자동화할 수 있습니다.
이 레시피는 이 버전에 필요한 많은 코드 변경 사항을 적용하는 데 도움이 됩니다.
레시피 및 사용 방법은 [Arconia Spring AI Migrations](https://github.com/arconia-io/arconia-migrations/blob/main/docs/spring-ai.md)에서 확인할 수 있습니다.

### 주요 변경 사항(Breaking Changes) {#_breaking_changes}

Spring AI 1.0 M7에서 1.0 M8로 업그레이드할 때, 이전에 도구 콜백(tool callback)을 등록한 사용자는 도구 호출 기능이 조용히 실패(silently fail)하는 호환성 파괴 변경 사항을 겪게 됩니다.
이는 특히 더 이상 사용되지 않는(deprecated) `tools()` 메서드를 사용한 코드에 영향을 미칩니다.

#### 예제 {#_example}

다음은 M7에서는 작동했지만 M8에서는 더 이상 예상대로 작동하지 않는 코드의 예입니다:

```java
// M7에서는 작동했지만 M8에서는 조용히 실패합니다.
ChatClient chatClient = new OpenAiChatClient(api)
    .tools(List.of(
        new Tool("get_current_weather", "Get the current weather in a given location",
            new ToolSpecification.ToolParameter("location", "The city and state, e.g. San Francisco, CA", true))
    ))
    .toolCallbacks(List.of(
        new ToolCallback("get_current_weather", (toolName, params) -> {
            // Weather retrieval logic
            return Map.of("temperature", 72, "unit", "fahrenheit", "description", "Sunny");
        })
    ));
```

#### 해결 방법 {#_solution}

해결 방법은 더 이상 사용되지 않는 `tools()` 메서드 대신 `toolSpecifications()` 메서드를 사용하는 것입니다:

```java
// M8에서 정상 작동합니다.
ChatClient chatClient = new OpenAiChatClient(api)
    .toolSpecifications(List.of(
        new Tool("get_current_weather", "Get the current weather in a given location",
            new ToolSpecification.ToolParameter("location", "The city and state, e.g. San Francisco, CA", true))
    ))
    .toolCallbacks(List.of(
        new ToolCallback("get_current_weather", (toolName, params) -> {
            // Weather retrieval logic
            return Map.of("temperature", 72, "unit", "fahrenheit", "description", "Sunny");
        })
    ));
```

### 제거된 구현체 및 API {#_removed_implementations_and_apis}

#### 메모리 관리 {#_memory_management}

- CassandraChatMemory 구현체 제거 ([11e3c8f](https://github.com/spring-projects/spring-ai/commit/11e3c8f9a6636d77f203968b83625d3e5694c408))
- 채팅 메모리 어드바이저(advisor) 계층 구조 단순화 및 지원 중단된 API 제거 ([848a3fd](https://github.com/spring-projects/spring-ai/commit/848a3fd31fadd07c9ba77f6dc30425389d095e9a))
- JdbcChatMemory에서 지원 중단된 요소 제거 ([356a68f](https://github.com/spring-projects/spring-ai/commit/356a68f15eea07a040bd27c66442472fc55e6475))
- 명확성을 위한 채팅 메모리 리포지토리 아티팩트 리팩터링 ([2d517ee](https://github.com/spring-projects/spring-ai/commit/2d517eec5cd7ce5f88149b876ed57a06ad353e11))
- 명확성을 위한 채팅 메모리 리포지토리 자동 구성(autoconfigurations) 및 Spring Boot 스타터 리팩터링 ([f6dba1b](https://github.com/spring-projects/spring-ai/commit/f6dba1bf083d847cdc07888ba62746683e3d61bb))

#### 클라이언트 API {#_client_apis}

- ChatClient 및 Advisors에서 지원 중단된 요소 제거 ([4fe74d8](https://github.com/spring-projects/spring-ai/commit/4fe74d886e26d52abf6f2f5545264d422a0be4b2))
- chatclient 도구 호출의 호환성 파괴 변경 사항 ([5b7849d](https://github.com/spring-projects/spring-ai/commit/5b7849de088b3c93c7ec894fcaddc85a611a8572))
- OllamaApi 및 AnthropicApi에서 지원 중단된 요소 제거 ([46be898](https://github.com/spring-projects/spring-ai/commit/46be8987d6bc385bf74b9296aa4308c7a8658d2f))

#### 메시지 및 템플릿 API {#_message_and_template_apis}

- 지원 중단된 UserMessage 생성자 제거 ([06edee4](https://github.com/spring-projects/spring-ai/commit/06edee406978d172a1f87f4c7b255282f9d55e4c))
- 지원 중단된 PromptTemplate 생성자 제거 ([722c77e](https://github.com/spring-projects/spring-ai/commit/722c77e812f3f3ea40cf2258056fcf1578b15c62))
- Media에서 지원 중단된 메서드 제거 ([228ef10](https://github.com/spring-projects/spring-ai/commit/228ef10bfbfe279d7d09f2a7ba166db873372118))
- StTemplateRenderer 리팩터링: supportStFunctions를 validateStFunctions로 변경 ([0e15197](https://github.com/spring-projects/spring-ai/commit/0e15197298c0848b78a746f3d740191e6a6aee7a))
- 이동 후 남아있던 TemplateRender 인터페이스 제거 ([52675d8](https://github.com/spring-projects/spring-ai/commit/52675d854ccecbc702cec24c4f070520eca64938))

#### 모델 구현체 {#_model_implementations}

- Watson 텍스트 생성 모델 제거 ([9e71b16](https://github.com/spring-projects/spring-ai/commit/9e71b163e315199fe7b46495d87a0828a807b88f))
- Qianfan 코드 제거 ([bfcaad7](https://github.com/spring-projects/spring-ai/commit/bfcaad7b5495c5927a62b44169e8713e044c2497))
- HanaDB 벡터 스토어 자동 구성 제거 ([f3b4624](https://github.com/spring-projects/spring-ai/commit/f3b46244942c5072c2e2fa89e62cde71c61bbf25))
- OpenAiApi에서 deepseek 옵션 제거 ([59b36d1](https://github.com/spring-projects/spring-ai/commit/59b36d14dab72d76f2f3d49ce9385a69faaabbba))

#### 패키지 구조 변경 사항 {#_package_structure_changes}

- spring-ai-model 내 패키지 간 순환 의존성 제거 ([ebfa5b9](https://github.com/spring-projects/spring-ai/commit/ebfa5b9b2cc2ab0d20e25dc6128c4b1c9c327f89))
- MessageAggregator를 spring-ai-model 모듈로 이동 ([54e5c07](https://github.com/spring-projects/spring-ai/commit/54e5c07428909ceec248e3bbd71e2df4b0812e49))

#### 의존성 {#_dependencies}

- spring-ai-openai에서 사용되지 않는 json-path 의존성 제거 ([9de13d1](https://github.com/spring-projects/spring-ai/commit/9de13d1b2fdb67219dc7afbf319ade789784f2b9))

### 동작 방식 변경 사항 {#_behavior_changes}

#### 관찰 가능성(Observability) {#_observability}

- 콘텐츠 관찰 시 추적(tracing) 대신 로깅을 사용하도록 리팩터링 ([ca843e8](https://github.com/spring-projects/spring-ai/commit/ca843e85887aa1da6300c77550c379c103500897))

  - 콘텐츠 관찰 필터를 로깅 핸들러로 대체
  - 용도를 더 잘 반영하도록 구성 프로퍼티 이름 변경:

    - `include-prompt` → `log-prompt`
    - `include-completion` → `log-completion`
    - `include-query-response` → `log-query-response`

  - 추적 인식 로깅을 위한 `TracingAwareLoggingObservationHandler` 추가
  - `micrometer-tracing-bridge-otel`을 `micrometer-tracing`으로 대체
  - 이벤트 기반 추적을 제거하고 직접 로깅 방식으로 변경
  - OTel SDK에 대한 직접 의존성 제거
  - 관찰 프로퍼티(`ChatClientBuilderProperties`, `ChatObservationProperties`, `ImageObservationProperties`)의 `includePrompt`를 `logPrompt`로 이름 변경

#### Azure OpenAI {#_azure_openai}

- 깔끔한 자동 구성과 함께 Azure OpenAI용 Entra ID ID 관리 추가 ([3dc86d3](https://github.com/spring-projects/spring-ai/commit/3dc86d33ce90ebd68ec3997a0eb4704ab7774e99))

### 일반 정리 작업 {#_general_cleanup}

- 1.0.0-M8에서 지원 중단된 모든 요소 제거 ([76bee8c](https://github.com/spring-projects/spring-ai/commit/76bee8ceb2854839f93a6c52876f50bb24219355))
- 일반적인 지원 중단 요소 정리 ([b6ce7f3](https://github.com/spring-projects/spring-ai/commit/b6ce7f3e4a7aafe6b9031043f63813dde6e73605))

## 1.0.0-M7로 업그레이드 {#upgrading-to-1-0-0-m7}

### 변경 사항 개요 {#_overview_of_changes}

Spring AI 1.0.0-M7은 RC1 및 GA 릴리스 이전의 마지막 마일스톤 릴리스입니다.
이 버전에서는 최종 릴리스까지 유지될 아티팩트 ID, 패키지 이름 및 모듈 구조에 대한 몇 가지 중요한 변경 사항을 도입합니다.

### 아티팩트 ID, 패키지 및 모듈 변경 사항 {#_artifact_id_package_and_module_changes}

1.0.0-M7에는 1.0.0-SNAPSHOT과 동일한 구조적 변경 사항이 포함되어 있습니다.

자세한 내용은 다음을 참조하세요:
- [공통 아티팩트 ID 변경 사항](./archive.md#common-artifact-id-changes)
- [공통 패키지 변경 사항](./archive.md#common-package-changes)
- [공통 모듈 구조](./archive.md#common-module-structure)

### MCP Java SDK 0.9.0으로 업그레이드 {#_mcp_java_sdk_upgrade_to_0_9_0}

Spring AI 1.0.0-M7은 이제 이전 버전과 비교해 상당한 변경 사항이 포함된 MCP Java SDK 버전 0.9.0을 사용합니다.
애플리케이션에서 MCP를 사용 중이라면 이러한 변경 사항에 맞게 코드를 업데이트해야 합니다.

주요 변경 사항은 다음과 같습니다:

#### 인터페이스 이름 변경 {#_interface_renaming}

- `ClientMcpTransport` → `McpClientTransport`
- `ServerMcpTransport` → `McpServerTransport`
- `DefaultMcpSession` → `McpClientSession` 또는 `McpServerSession`
- 모든 `*Registration` 클래스 → `*Specification` 클래스

#### 서버 생성 변경 사항 {#_server_creation_changes}

- `ServerMcpTransport` 대신 `McpServerTransportProvider` 사용

```java
// 변경 전
ServerMcpTransport transport = new WebFluxSseServerTransport(objectMapper, "/mcp/message");
var server = McpServer.sync(transport)
    .serverInfo("my-server", "1.0.0")
    .build();

// 변경 후
McpServerTransportProvider transportProvider = new WebFluxSseServerTransportProvider(objectMapper, "/mcp/message");
var server = McpServer.sync(transportProvider)
    .serverInfo("my-server", "1.0.0")
    .build();
```

#### 핸들러 시그니처 변경 사항 {#_handler_signature_changes}

이제 모든 핸들러의 첫 번째 인수로 `exchange` 파라미터를 받습니다:

```java
// 변경 전
.tool(calculatorTool, args -> new CallToolResult("Result: " + calculate(args)))

// 변경 후
.tool(calculatorTool, (exchange, args) -> new CallToolResult("Result: " + calculate(args)))
```

#### Exchange를 통한 클라이언트 상호 작용 {#_client_interaction_via_exchange}

이전에 서버에서 직접 사용할 수 있었던 메서드들은 이제 exchange 객체를 통해 접근합니다:

```java
// 변경 전
ClientCapabilities capabilities = server.getClientCapabilities();
CreateMessageResult result = server.createMessage(new CreateMessageRequest(...));

// 변경 후
ClientCapabilities capabilities = exchange.getClientCapabilities();
CreateMessageResult result = exchange.createMessage(new CreateMessageRequest(...));
```

#### Roots 변경 핸들러 {#_roots_change_handlers}

```java
// 변경 전
.rootsChangeConsumers(List.of(
    roots -> System.out.println("Roots changed: " + roots)
))

// 변경 후
.rootsChangeHandlers(List.of(
    (exchange, roots) -> System.out.println("Roots changed: " + roots)
))
```

### 모델 자동 구성 활성화/비활성화 {#_enablingdisabling_model_auto_configuration}

모델 자동 구성을 활성화/비활성화하던 이전 구성 프로퍼티가 제거되었습니다:

- `spring.ai.<provider>.chat.enabled`
- `spring.ai.<provider>.embedding.enabled`
- `spring.ai.<provider>.image.enabled`
- `spring.ai.<provider>.moderation.enabled`

기본적으로 클래스패스에 모델 제공자(예: OpenAI, Ollama)가 발견되면 관련 모델 유형(chat, embedding 등)에 대한 해당 자동 구성이 활성화됩니다.
동일한 모델 유형에 대해 여러 제공자가 존재하는 경우(예: `spring-ai-openai-spring-boot-starter`와 `spring-ai-ollama-spring-boot-starter`가 둘 다 있는 경우), 다음 프로퍼티를 사용하여 **어떤** 제공자의 자동 구성을 활성화할지 선택할 수 있으며, 해당 특정 모델 유형에 대해 다른 제공자는 비활성화됩니다.

제공자가 하나만 있더라도 특정 모델 유형의 자동 구성을 완전히 비활성화하려면 클래스패스의 어떤 제공자와도 일치하지 않는 값(예: `none` 또는 `disabled`)으로 해당 프로퍼티를 설정하세요.

알려진 제공자 값 목록은 [`SpringAIModels`](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/model/SpringAIModels.java) 열거형을 참조할 수 있습니다.

- `spring.ai.model.audio.speech=<model-provider|none>`
- `spring.ai.model.audio.transcription=<model-provider|none>`
- `spring.ai.model.chat=<model-provider|none>`
- `spring.ai.model.embedding=<model-provider|none>`
- `spring.ai.model.embedding.multimodal=<model-provider|none>`
- `spring.ai.model.embedding.text=<model-provider|none>`
- `spring.ai.model.image=<model-provider|none>`
- `spring.ai.model.moderation=<model-provider|none>`

### AI를 사용한 업그레이드 자동화 {#_automating_upgrading_using_ai}

제공된 프롬프트와 함께 Claude Code CLI 도구를 사용하여 1.0.0-M7로의 업그레이드 프로세스를 자동화할 수 있습니다:

1. [Claude Code CLI 도구](https://docs.anthropic.com/en/docs/agents-and-tools/claude-code/overview) 다운로드
2. [update-to-m7.txt](https://github.com/spring-projects/spring-ai/blob/main/src/prompts/update-to-m7.txt) 파일에서 프롬프트 복사
3. Claude Code CLI에 프롬프트 붙여넣기
4. AI가 프로젝트를 분석하고 필요한 변경 사항을 적용합니다.

::: info
자동 업그레이드 프롬프트는 현재 아티팩트 ID 변경, 패키지 재배치 및 모듈 구조 변경을 처리하지만, MCP 0.9.0 업그레이드를 위한 자동 변경 사항은 아직 포함되어 있지 않습니다.
MCP를 사용하는 경우 [MCP Java SDK 업그레이드](./archive.md#_mcp_java_sdk_upgrade_to_0_9_0) 섹션의 안내에 따라 수동으로 코드를 업데이트해야 합니다.
:::

## 버전 간 공통 변경 사항 {#common-sections}

### 아티팩트 ID 변경 사항 {#common-artifact-id-changes}

Spring AI 스타터 아티팩트의 명명 규칙 패턴이 변경되었습니다.
다음 패턴에 따라 의존성을 업데이트해야 합니다:

- 모델 스타터: `spring-ai-{model}-spring-boot-starter` → `spring-ai-starter-model-{model}`
- 벡터 스토어 스타터: `spring-ai-{store}-store-spring-boot-starter` → `spring-ai-starter-vector-store-{store}`
- MCP 스타터: `spring-ai-mcp-{type}-spring-boot-starter` → `spring-ai-starter-mcp-{type}`

#### 예제 {#_examples}

::: code-group

```xml [Maven]
<!-- 변경 전 -->
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-openai-spring-boot-starter</artifactId>
</dependency>

<!-- 변경 후 -->
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

```groovy [Gradle]
// 변경 전
implementation 'org.springframework.ai:spring-ai-openai-spring-boot-starter'
implementation 'org.springframework.ai:spring-ai-redis-store-spring-boot-starter'

// 변경 후
implementation 'org.springframework.ai:spring-ai-starter-model-openai'
implementation 'org.springframework.ai:spring-ai-starter-vector-store-redis'
```

:::

#### Spring AI 자동 구성 아티팩트 변경 사항 {#_changes_to_spring_ai_autoconfiguration_artifacts}

Spring AI 자동 구성이 단일 모놀리식 아티팩트에서 모델, 벡터 스토어 및 기타 컴포넌트별 개별 자동 구성 아티팩트로 변경되었습니다.
이 변경은 Google Protocol Buffers, Google RPC 등과 같은 의존 라이브러리의 버전 충돌 영향을 최소화하기 위해 이루어졌습니다.
자동 구성을 컴포넌트별 아티팩트로 분리함으로써 불필요한 의존성을 가져오는 것을 방지하고 애플리케이션의 버전 충돌 위험을 줄일 수 있습니다.

기존의 모놀리식 아티팩트는 더 이상 제공되지 않습니다:

```xml
<!-- 더 이상 제공되지 않음 -->
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-spring-boot-autoconfigure</artifactId>
    <version>${project.version}</version>
</dependency>
```

대신 이제 각 컴포넌트에는 다음 패턴에 따른 고유한 자동 구성 아티팩트가 제공됩니다:

- 모델 자동 구성: `spring-ai-autoconfigure-model-{model}`
- 벡터 스토어 자동 구성: `spring-ai-autoconfigure-vector-store-{store}`
- MCP 자동 구성: `spring-ai-autoconfigure-mcp-{type}`

#### 새로운 자동 구성 아티팩트 예시 {#_examples_of_new_autoconfiguration_artifacts}

::: code-group

```xml [Models]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-model-openai</artifactId>
</dependency>

<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-model-anthropic</artifactId>
</dependency>
```

```xml [Vector Stores]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-vector-store-redis</artifactId>
</dependency>

<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-vector-store-pgvector</artifactId>
</dependency>

<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-vector-store-chroma</artifactId>
</dependency>
```

```xml [MCP]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-mcp-client</artifactId>
</dependency>

<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-mcp-server</artifactId>
</dependency>
```

:::

::: info
대부분의 경우 이러한 자동 구성 의존성을 명시적으로 추가할 필요가 없습니다.
해당 스타터 의존성을 사용할 때 전이적(transitively)으로 포함됩니다.
:::

### 패키지 이름 변경 사항 {#common-package-changes}

IDE의 도움을 받아 새로운 패키지 위치로 리팩터링할 수 있습니다.

- `KeywordMetadataEnricher` 및 `SummaryMetadataEnricher`가 `org.springframework.ai.transformer`에서 `org.springframework.ai.chat.transformer`로 이동되었습니다.
- `Content`, `MediaContent`, `Media`가 `org.springframework.ai.model`에서 `org.springframework.ai.content`로 이동되었습니다.

### 모듈 구조 {#common-module-structure}

프로젝트의 모듈 및 아티팩트 구조에 중대한 변화가 있었습니다.
이전에는 `spring-ai-core`에 모든 핵심 인터페이스가 포함되어 있었으나, 애플리케이션의 불필요한 의존성을 줄이기 위해 특화된 도메인 모듈로 분할되었습니다.

![Spring AI Dependencies](/spring-ai/spring-ai-dependencies.png)

#### spring-ai-commons {#_spring_ai_commons}

다른 Spring AI 모듈에 대한 의존성이 없는 기본 모듈입니다.
다음 항목을 포함합니다:
- 핵심 도메인 모델(`Document`, `TextSplitter`)
- JSON 유틸리티 및 리소스 처리
- 구조화된 로깅 및 관찰 가능성(observability) 지원

#### spring-ai-model {#_spring_ai_model}

AI 기능 추상화를 제공합니다:
- `ChatModel`, `EmbeddingModel`, `ImageModel`과 같은 인터페이스
- 메시지 유형 및 프롬프트 템플릿
- 함수 호출 프레임워크(`ToolDefinition`, `ToolCallback`)
- 콘텐츠 필터링 및 관찰 지원

#### spring-ai-vector-store {#_spring_ai_vector_store}

통합 벡터 데이터베이스 추상화:
- 유사도 검색을 위한 `VectorStore` 인터페이스
- SQL과 유사한 표현식을 사용한 고급 필터링
- 인메모리 사용을 위한 `SimpleVectorStore`
- 임베딩 배치 처리 지원

#### spring-ai-client-chat {#_spring_ai_client_chat}

고수준 대화형 AI API:
- `ChatClient` 인터페이스
- `ChatMemory`를 통한 대화 지속성(persistence)
- `OutputConverter`를 사용한 응답 변환
- 어드바이저(Advisor) 기반 인터셉션
- 동기 및 리액티브 스트리밍 지원

#### spring-ai-vector-store-advisor {#_spring_ai_vector_store_advisor}

RAG를 위해 채팅과 벡터 스토어를 연결:
- `QuestionAnswerAdvisor`: 프롬프트에 컨텍스트 삽입
- `VectorStoreChatMemoryAdvisor`: 대화 기록 저장/조회

#### spring-ai-model-chat-memory-cassandra {#_spring_ai_model_chat_memory_cassandra}

`ChatMemory`를 위한 Apache Cassandra 지속성:
- `CassandraChatMemory` 구현체
- Cassandra의 QueryBuilder를 사용한 타입 안전 CQL 지원
==== spring-ai-model-chat-memory-neo4j

채팅 대화를 위한 Neo4j 그래프 데이터베이스 지속성.

#### spring-ai-rag {#_spring_ai_rag}

RAG(Retrieval Augmented Generation)를 위한 종합 프레임워크:
- RAG 파이프라인을 위한 모듈식 아키텍처
- 주요 진입점으로서의 `RetrievalAugmentationAdvisor`
- 조합 가능한 컴포넌트를 갖춘 함수형 프로그래밍 원칙

### 의존성 구조 {#_dependency_structure}

의존성 계층 구조는 다음과 같이 요약할 수 있습니다:

- `spring-ai-commons` (기반)
- `spring-ai-model` (commons에 의존)
- `spring-ai-vector-store` 및 `spring-ai-client-chat` (둘 다 model에 의존)
- `spring-ai-vector-store-advisor` 및 `spring-ai-rag` (client-chat과 vector-store 둘 다에 의존)
- `spring-ai-model-chat-memory-*` 모듈 (client-chat에 의존)

### ToolContext 변경 사항 {#common-toolcontext-changes}

`ToolContext` 클래스가 명시적 및 암시적 도구 해결(tool resolution)을 모두 지원하도록 개선되었습니다.
도구는 이제 다음과 같이 처리될 수 있습니다:

1. ***명시적으로 포함됨(Explicitly Included)***: 프롬프트에서 명시적으로 요청되고 모델 호출에 포함되는 도구.
2. ***암시적으로 사용 가능함(Implicitly Available)***: 런타임 동적 해결에 사용할 수 있지만 명시적으로 요청되지 않는 한 모델 호출에 포함되지 않는 도구.

1.0.0-M7부터는 프롬프트에서 명시적으로 요청되거나 호출 시 명시적으로 포함된 경우에만 도구가 모델 호출에 포함됩니다.

또한 `ToolContext` 클래스는 이제 final로 지정되어 더 이상 상속할 수 없습니다.
애초에 서브클래싱하도록 설계되지 않았습니다.
`ToolContext`를 인스턴스화할 때 필요한 모든 컨텍스트 데이터를 `Map<String, Object>` 형태로 추가할 수 있습니다.
자세한 내용은 [문서](https://docs.spring.io/spring-ai/reference/api/tools.html#_tool_context)를 확인하세요.

## 1.0.0-M6로 업그레이드 {#upgrading-to-1-0-0-m6}

### Usage 인터페이스 및 DefaultUsage 구현체 변경 사항 {#_changes_to_usage_interface_and_defaultusage_implementation}

`Usage` 인터페이스 및 기본 구현체인 `DefaultUsage`에 다음과 같은 변경 사항이 적용되었습니다:

1. 메서드 이름 변경:

   - `getGenerationTokens()`가 `getCompletionTokens()`로 변경되었습니다.

2. 타입 변경:

   - `DefaultUsage`의 모든 토큰 수 필드가 `Long`에서 `Integer`로 변경되었습니다:

     - `promptTokens`
     - `completionTokens` (기존 `generationTokens`)
     - `totalTokens`

#### 필요한 조치 {#_required_actions}

- `getGenerationTokens()`에 대한 모든 호출을 `getCompletionTokens()`로 대체합니다.
- `DefaultUsage` 생성자 호출을 업데이트합니다:

```text
// 이전 (M5)
new DefaultUsage(Long promptTokens, Long generationTokens, Long totalTokens)

// 이후 (M6)
new DefaultUsage(Integer promptTokens, Integer completionTokens, Integer totalTokens)
```

::: info
Usage 처리에 대한 자세한 내용은 [여기](../chatclient/response-metadata.md)를 참조하세요.
:::

#### JSON 직렬화/역직렬화(Ser/Deser) 변경 사항 {#_json_serdeser_changes}

M6에서는 `generationTokens` 필드의 JSON 역직렬화에 대한 하위 호환성을 유지하지만, 이 필드는 M7에서 제거됩니다.
이전 필드 이름을 사용하여 저장된 모든 JSON 문서는 `completionTokens`를 사용하도록 업데이트해야 합니다.

새로운 JSON 형식의 예:

```json
{
  "promptTokens": 100,
  "completionTokens": 50,
  "totalTokens": 150
}
```

### 도구 호출을 위한 FunctionCallingOptions 사용 방식 변경 {#_changes_to_usage_of_functioncallingoptions_for_tool_calling}

각 `ChatModel` 인스턴스는 생성 시점에 모델 호출에 사용되는 기본 도구를 구성하는 데 사용할 수 있는 선택적 `ChatOptions` 또는 `FunctionCallingOptions` 인스턴스를 받습니다.

1.0.0-M6 이전:

- 기본 `FunctionCallingOptions` 인스턴스의 `functions()` 메서드를 통해 전달된 모든 도구는 해당 `ChatModel` 인스턴스에서 모델로 전달되는 각 호출에 포함되었으며, 런타임 옵션에 의해 덮어써질 수 있었습니다.
- 기본 `FunctionCallingOptions` 인스턴스의 `functionCallbacks()` 메서드를 통해 전달된 모든 도구는 런타임 동적 해결에만 사용할 수 있었으며([도구 해결](../tools/reference.md#tool-resolution) 참조), 명시적으로 요청되지 않는 한 모델 호출에 포함되지 않았습니다.

1.0.0-M6부터:

- 기본 `FunctionCallingOptions` 인스턴스의 `functions()` 메서드 또는 `functionCallbacks()`를 통해 전달된 모든 도구는 이제 동일한 방식으로 처리됩니다. 즉, 해당 `ChatModel` 인스턴스에서 모델로 전달되는 각 호출에 포함되며, 런타임 옵션에 의해 덮어써질 수 있습니다.
  이를 통해 도구가 모델 호출에 포함되는 방식의 일관성을 확보하고, `functionCallbacks()`와 다른 모든 옵션 간의 동작 차이로 인한 혼란을 방지합니다.

도구를 런타임 동적 해결에만 사용할 수 있도록 하고 명시적으로 요청된 경우에만 모델에 대한 채팅 요청에 포함하려는 경우, [도구 해결](../tools/reference.md#tool-resolution)에 설명된 전략 중 하나를 사용할 수 있습니다.

::: info
1.0.0-M6에서는 도구 호출 처리를 위한 새로운 API가 도입되었습니다.
위에서 설명한 시나리오를 제외한 모든 시나리오에서 이전 API에 대한 하위 호환성이 유지됩니다.
이전 API는 여전히 사용할 수 있지만 지원 중단(deprecated)되었으며 1.0.0-M7에서 제거될 예정입니다.
:::

### 지원 중단된 Amazon Bedrock 채팅 모델 제거 {#_removal_of_deprecated_amazon_bedrock_chat_models}

1.0.0-M6부터 Spring AI는 Spring AI의 모든 채팅 대화 구현에 대해 Amazon Bedrock의 Converse API를 사용하는 방식으로 전환했습니다.
Cohere 및 Titan의 임베딩 모델을 제외한 모든 Amazon Bedrock 채팅 모델이 제거되었습니다.

::: info
채팅 모델 사용에 대해서는 [Bedrock Converse](../integrations/models/bedrock/converse.md) 문서를 참조하세요.
:::

### 의존성 관리를 위한 Spring Boot 3.4.2 사용 변경 사항 {#_changes_to_use_spring_boot_3_4_2_for_dependency_management}

Spring AI가 의존성 관리를 위해 Spring Boot 3.4.2를 사용하도록 업데이트되었습니다.
Spring Boot 3.4.2에서 관리되는 의존성은 [여기](https://github.com/spring-projects/spring-boot/blob/v3.4.2/spring-boot-project/spring-boot-dependencies/build.gradle)에서 참조할 수 있습니다.

#### 필요한 조치 {#_required_actions_2}

- Spring Boot 3.4.2로 업그레이드하는 경우 REST 클라이언트 구성에 필요한 변경 사항은 [이 문서](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.4-Release-Notes#upgrading-from-spring-boot-33)를 반드시 참조하세요.
  특히 클래스패스에 HTTP 클라이언트 라이브러리가 없는 경우, 이전에 `SimpleClientHttpRequestFactory`가 사용되었던 곳에 `JdkClientHttpRequestFactory`가 사용될 가능성이 높습니다.
  `SimpleClientHttpRequestFactory`를 사용하도록 전환하려면 `spring.http.client.factory=simple`을 설정해야 합니다.
- 다른 버전의 Spring Boot(예: Spring Boot 3.3.x)를 사용 중이고 특정 버전의 의존성이 필요한 경우 빌드 구성에서 이를 재정의할 수 있습니다.

### 벡터 스토어 API 변경 사항 {#_vector_store_api_changes}

1.0.0-M6 버전에서는 `VectorStore` 인터페이스의 `delete` 메서드가 `Optional<Boolean>`을 반환하는 대신 void 작업으로 수정되었습니다.
이전에 코드에서 삭제 작업의 반환 값을 확인했다면 이 확인 로직을 제거해야 합니다.
이제 삭제가 실패하면 작업에서 예외를 던지므로 보다 직접적인 오류 처리를 제공합니다.

#### 1.0.0-M6 이전: {#_before_1_0_0_m6}

```java
Optional<Boolean> result = vectorStore.delete(ids);
if (result.isPresent() && result.get()) {
    // 성공적인 삭제 처리
}
```

#### 1.0.0-M6 및 이후: {#_in_1_0_0_m6_and_later}

```java
vectorStore.delete(ids);
// 예외가 발생하지 않으면 삭제 성공
```

## 1.0.0.M5로 업그레이드 {#_upgrading_to_1_0_0_m5}

- 일관성을 위해 Vector Builder가 리팩터링되었습니다.
- 현재 VectorStore 구현체의 생성자가 지원 중단되었으므로 빌더 패턴을 사용하세요.
- 아티팩트 간의 충돌을 방지하기 위해 VectorStore 구현 패키지가 고유한 패키지 이름으로 이동되었습니다.
  예를 들어 `org.springframework.ai.vectorstore`에서 `org.springframework.ai.pgvector.vectorstore`로 변경되었습니다.

## 1.0.0.RC3로 업그레이드 {#_upgrading_to_1_0_0_rc3}

- 이식 가능한 채팅 옵션(`frequencyPenalty`, `presencePenalty`, `temperature`, `topP`)의 타입이 `Float`에서 `Double`로 변경되었습니다.

## 1.0.0.M2로 업그레이드 {#_upgrading_to_1_0_0_m2}

- 다른 벡터 스토어의 명명 규칙과 일치하도록 Chroma Vector Store의 구성 접두사가 `spring.ai.vectorstore.chroma.store`에서 `spring.ai.vectorstore.chroma`로 변경되었습니다.
- 스키마 초기화가 가능한 벡터 스토어에서 `initialize-schema` 프로퍼티의 기본값이 `false`로 설정됩니다.
  즉, 애플리케이션 시작 시 스키마가 생성되도록 하려면 이제 지원되는 벡터 스토어에서 스키마 초기화를 명시적으로 선택(opt-in)해야 합니다.
  모든 벡터 스토어가 이 프로퍼티를 지원하는 것은 아닙니다.
  자세한 내용은 해당 벡터 스토어 문서를 참조하세요.
  현재 `initialize-schema` 프로퍼티를 지원하지 않는 벡터 스토어는 다음과 같습니다.

  1. Pinecone
  2. Weaviate

- Bedrock Jurassic 2에서 채팅 옵션 `countPenalty`, `frequencyPenalty`, `presencePenalty`의 이름이 각각 `countPenaltyOptions`, `frequencyPenaltyOptions`, `presencePenaltyOptions`로 변경되었습니다.
  또한 채팅 옵션 `stopSequences`의 타입이 `String[]`에서 `List<String>`으로 변경되었습니다.
- Azure OpenAI에서 채팅 옵션 `frequencyPenalty` 및 `presencePenalty`의 타입이 다른 모든 구현체와 일관되게 `Double`에서 `Float`로 변경되었습니다.

## 1.0.0.M1로 업그레이드 {#_upgrading_to_1_0_0_m1}

1.0.0 M1 릴리스를 준비하면서 몇 가지 호환성 파괴 변경 사항(breaking changes)을 적용했습니다.
불편을 드려 죄송하며, 더 나은 구조를 위한 조치임을 양해 부탁드립니다!

### ChatClient 변경 사항 {#_chatclient_changes}

기존의 '이전' `ChatClient` 기능을 `ChatModel`로 옮기는 주요 변경이 있었습니다.
'새로운' `ChatClient`는 이제 `ChatModel` 인스턴스를 받습니다.
이는 `RestClient`, `WebClient`, `JdbcClient` 등 Spring 생태계의 다른 클라이언트 클래스와 유사한 스타일로 프롬프트를 생성하고 실행할 수 있는 플루언트(Fluent) API를 지원하기 위해 수행되었습니다.
플루언트 API에 대한 자세한 정보는 [JavaDoc](https://docs.spring.io/spring-ai/docs/current/api/)을 참조하세요. 공식 참조 문서는 곧 제공될 예정입니다.

'이전' `ModelClient`의 이름을 `Model`로 변경하고 구현 클래스의 이름을 변경했습니다(예: `ImageClient`가 `ImageModel`로 변경됨).
`Model` 구현체는 Spring AI API와 기본 AI 모델 API 간을 변환하는 이식성 레이어(portability layer)를 나타냅니다.

모든 입/출력 데이터 유형 조합에 대한 AI Model Client 생성을 지원하는 인터페이스 및 기본 클래스를 포함하는 새로운 패키지 `model`이 추가되었습니다.
현재는 chat 및 image 모델 패키지가 이를 구현하고 있습니다.
곧 embedding 패키지도 이 새로운 모델로 업데이트할 예정입니다.

새로운 "포터블 옵션(portable options)" 디자인 패턴이 도입되었습니다.
다양한 채팅 기반 AI 모델 간에 `ModelCall`에서 가능한 한 많은 이식성을 제공하고자 했습니다.
일반적인 공통 생성 옵션 세트가 존재하며, 특정 모델 제공자에 고유한 옵션도 존재합니다.
일종의 "덕 타이핑(duck typing)" 방식이 사용됩니다.
model 패키지의 `ModelOptions`는 이 클래스의 구현체가 모델을 위한 옵션을 제공할 것임을 나타내는 마커 인터페이스입니다.
모든 text→image `ImageModel` 구현체 전반에서 이식 가능한 옵션을 정의하는 서브인터페이스인 `ImageOptions`를 참조하세요.
그런 다음 `StabilityAiImageOptions` 및 `OpenAiImageOptions`는 각 모델 제공자에게 특화된 옵션을 제공합니다.
모든 옵션 클래스는 플루언트 API 빌더를 통해 생성되며, 모두 이식 가능한 `ImageModel` API로 전달될 수 있습니다.
이러한 옵션 데이터 유형은 `ImageModel` 구현체의 자동 구성/구성 프로퍼티에서 사용됩니다.

### 아티팩트 이름 변경 사항 {#_artifact_name_changes}

POM 아티팩트 이름이 변경되었습니다:
- spring-ai-qdrant → spring-ai-qdrant-store
- spring-ai-cassandra → spring-ai-cassandra-store
- spring-ai-pinecone → spring-ai-pinecone-store
- spring-ai-redis → spring-ai-redis-store
- spring-ai-qdrant → spring-ai-qdrant-store
- spring-ai-gemfire → spring-ai-gemfire-store
- spring-ai-azure-vector-store-spring-boot-starter → spring-ai-azure-store-spring-boot-starter
- spring-ai-redis-spring-boot-starter → spring-ai-starter-vector-store-redis

## 0.8.1로 업그레이드 {#_upgrading_to_0_8_1}

기존의 `spring-ai-vertex-ai`는 `spring-ai-vertex-ai-palm2`로 변경되었고, `spring-ai-vertex-ai-spring-boot-starter`는 `spring-ai-vertex-ai-palm2-spring-boot-starter`로 변경되었습니다.

따라서 의존성을 다음과 같이 변경해야 합니다:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-vertex-ai</artifactId>
</dependency>
```

위 내용을 다음으로 변경:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-vertex-ai-palm2</artifactId>
</dependency>
```

그리고 Palm2 모델을 위한 관련 Boot 스타터가 다음에서:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-vertex-ai-spring-boot-starter</artifactId>
</dependency>
```

다음으로 변경되었습니다:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-vertex-ai-palm2-spring-boot-starter</artifactId>
</dependency>
```

- 이름이 변경된 클래스 (2024.03.01)

  - VertexAiApi → VertexAiPalm2Api
  - VertexAiClientChat → VertexAiPalm2ChatClient
  - VertexAiEmbeddingClient → VertexAiPalm2EmbeddingClient
  - VertexAiChatOptions → VertexAiPalm2ChatOptions

## 0.8.0으로 업그레이드 {#_upgrading_to_0_8_0}

### 2024년 1월 24일 업데이트 {#_january_24_2024_update}

- `prompt`, `messages`, `metadata` 패키지를 `org.springframework.ai.chat`의 하위 패키지로 이동
- 새로운 기능으로 **텍스트 투 이미지(text to image)** 클라이언트가 추가되었습니다.
  클래스는 `OpenAiImageModel` 및 `StabilityAiImageModel`입니다.
  사용법은 통합 테스트를 참조하세요. 문서는 곧 제공될 예정입니다.
- 모든 입/출력 데이터 유형 조합에 대한 AI Model Client 생성을 지원하는 인터페이스 및 기본 클래스를 포함하는 새로운 패키지 `model`이 추가되었습니다.
  현재는 chat 및 image 모델 패키지가 이를 구현하고 있습니다.
  곧 embedding 패키지도 이 새로운 모델로 업데이트할 예정입니다.
- 새로운 "포터블 옵션" 디자인 패턴이 도입되었습니다.
  다양한 채팅 기반 AI 모델 간에 `ModelCall`에서 가능한 한 많은 이식성을 제공하고자 했습니다.
  일반적인 공통 생성 옵션 세트가 존재하며, 특정 모델 제공자에 고유한 옵션도 존재합니다.
  일종의 "덕 타이핑" 방식이 사용됩니다.
  model 패키지의 `ModelOptions`는 이 클래스의 구현체가 모델을 위한 옵션을 제공할 것임을 나타내는 마커 인터페이스입니다.
  모든 text→image `ImageModel` 구현체 전반에서 이식 가능한 옵션을 정의하는 서브인터페이스인 `ImageOptions`를 참조하세요.
  그런 다음 `StabilityAiImageOptions` 및 `OpenAiImageOptions`는 각 모델 제공자에게 특화된 옵션을 제공합니다.
  모든 옵션 클래스는 플루언트 API 빌더를 통해 생성되며, 모두 이식 가능한 `ImageModel` API로 전달될 수 있습니다.
  이러한 옵션 데이터 유형은 `ImageModel` 구현체의 자동 구성/구성 프로퍼티에서 사용됩니다.

### 2024년 1월 13일 업데이트 {#_january_13_2024_update}

다음 OpenAi 자동 구성 chat 프로퍼티가 변경되었습니다.

- `spring.ai.openai.model`에서 `spring.ai.openai.chat.model`로 변경되었습니다.
- `spring.ai.openai.temperature`에서 `spring.ai.openai.chat.temperature`로 변경되었습니다.

OpenAi 프로퍼티에 대한 업데이트된 문서는 [docs.spring.io/spring-ai/reference/api/chat/openai-chat.html](https://docs.spring.io/spring-ai/reference/api/chat/openai-chat.html)에서 확인하세요.

### 2023년 12월 27일 업데이트 {#_december_27_2023_update}

SimplePersistentVectorStore 및 InMemoryVectorStore를 SimpleVectorStore로 병합
* InMemoryVectorStore를 SimpleVectorStore로 대체

### 2023년 12월 20일 업데이트 {#_december_20_2023_update}

Ollama 클라이언트 및 관련 클래스와 패키지 이름 리팩터링

- org.springframework.ai.ollama.client.OllamaClient를 org.springframework.ai.ollama.OllamaModelCall로 대체합니다.
- OllamaChatClient 메서드 시그니처가 변경되었습니다.
- org.springframework.ai.autoconfigure.ollama.OllamaProperties의 이름을 org.springframework.ai.model.ollama.autoconfigure.OllamaChatProperties로 변경하고 접미사를 `spring.ai.ollama.chat`으로 변경했습니다.
  일부 프로퍼티도 변경되었습니다.

### 2023년 12월 19일 업데이트 {#_december_19_2023_update}

AiClient 및 관련 클래스와 패키지 이름 변경

- AiClient를 ChatClient로 이름 변경
- AiResponse를 ChatResponse로 이름 변경
- AiStreamClient를 StreamingChatClient로 이름 변경
- 패키지 org.sf.ai.client를 org.sf.ai.chat으로 변경

아티팩트 ID 변경

- `transformers-embedding`을 `spring-ai-transformers`로 변경

Maven 모듈을 최상위 디렉터리와 `embedding-clients` 하위 디렉터리에서 모두 단일 `models` 디렉터리 아래로 이동했습니다.

### 2023년 12월 1일 {#_december_1_2023}

프로젝트의 그룹 ID(Group ID)를 변경합니다:

- **기존**: `org.springframework.experimental.ai`
- **변경**: `org.springframework.ai`

아티팩트는 아래와 같이 계속 스냅샷 리포지토리에 호스팅됩니다.

main 브랜치는 `0.8.0-SNAPSHOT` 버전으로 이동합니다.
1~2주 동안 불안정할 수 있습니다.
최신 변경 사항에 따른 불안정성을 피하고 싶다면 0.7.1-SNAPSHOT을 사용하세요.

이전과 마찬가지로 `0.7.1-SNAPSHOT` 아티팩트에 접근할 수 있으며, [0.7.1-SNAPSHOT 문서](https://markpollack.github.io/spring-ai-0.7.1/)도 계속 이용할 수 있습니다.

### 0.7.1-SNAPSHOT 의존성 {#_0_7_1_snapshot_dependencies}

- Azure OpenAI

  ```xml
  <dependency>
      <groupId>org.springframework.experimental.ai</groupId>
      <artifactId>spring-ai-azure-openai-spring-boot-starter</artifactId>
      <version>0.7.1-SNAPSHOT</version>
  </dependency>
  ```

- OpenAI

  ```xml
  <dependency>
      <groupId>org.springframework.experimental.ai</groupId>
      <artifactId>spring-ai-openai-spring-boot-starter</artifactId>
      <version>0.7.1-SNAPSHOT</version>
  </dependency>
  ```

## 호환성 파괴 API 변경 사항(Breaking API Changes) {#_breaking_api_changes}

### 어드바이저(Advisor) 인터페이스 {#_advisor_interfaces}

- 1.0 M2에는 `RequestAdvisor`와 `ResponseAdvisor` 인터페이스가 별도로 분리되어 있었습니다.

  - `RequestAdvisor`는 `ChatModel.call` 및 `ChatModel.stream` 메서드 이전에 호출되었습니다.
  - `ResponseAdvisor`는 해당 메서드 이후에 호출되었습니다.

- 1.0 M3에서는 이러한 인터페이스가 다음과 같이 대체되었습니다:

  - `CallAroundAdvisor`
  - `StreamAroundAdvisor`

- 이전에 `ResponseAdvisor`의 일부였던 `StreamResponseMode`가 제거되었습니다.
- 1.0.0에서는 다음 인터페이스들이 대체되었습니다:

  - `CallAroundAdvisor` → `CallAdvisor`, `StreamAroundAdvisor` → `StreamAdvisor`, `CallAroundAdvisorChain` → `CallAdvisorChain`, `StreamAroundAdvisorChain` → `StreamAdvisorChain`.
  - `AdvisedRequest` → `ChatClientRequest`, `AdivsedResponse` → `ChatClientResponse`.

### 컨텍스트 맵(Context Map) 처리 {#_context_map_handling}

- 1.0 M2:

  - 컨텍스트 맵은 별도의 메서드 인수였습니다.
  - 맵은 변경 가능(mutable)했으며 체인을 따라 전달되었습니다.

- 1.0 M3:

  - 이제 컨텍스트 맵은 `AdvisedRequest` 및 `AdvisedResponse` 레코드의 일부가 되었습니다.
  - 맵은 불변(immutable)입니다.
  - 컨텍스트를 업데이트하려면 업데이트된 내용으로 수정 불가능한 새 맵을 생성하는 `updateContext` 메서드를 사용하세요.