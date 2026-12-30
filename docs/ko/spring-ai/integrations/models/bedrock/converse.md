# Bedrock Converse API

[Amazon Bedrock Converse API](https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference.html)는 함수/도구 호출(function/tool calling), 멀티모달 입력, 스트리밍 응답 등의 향상된 기능을 갖춘 대화형 AI 모델을 위한 통합 인터페이스를 제공합니다.

Bedrock Converse API는 다음과 같은 주요 기능을 제공합니다:

- 도구/함수 호출(Tool/Function Calling): 대화 중 함수 정의 및 도구 사용 지원
- 멀티모달 입력(Multimodal Input): 대화에서 텍스트 및 이미지 입력을 모두 처리할 수 있는 기능
- 스트리밍 지원(Streaming Support): 모델 응답의 실시간 스트리밍
- 시스템 메시지(System Messages): 시스템 수준 지침 및 컨텍스트 설정 지원

::: tip
Bedrock Converse API는 AWS 고유의 인증 및 인프라 문제를 처리하면서 여러 모델 제공자에 걸쳐 통합된 인터페이스를 제공합니다.
현재 Converse API의 [지원 모델](https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference-supported-models-features.html)에는 다음이 포함됩니다:
`Amazon Titan`, `Amazon Nova`, `AI21 Labs`, `Anthropic Claude`, `Cohere Command`, `Meta Llama`, `Mistral AI`.
:::

::: info
Bedrock의 권장 사항에 따라 Spring AI는 모든 채팅 대화 구현을 Amazon Bedrock의 Converse API를 사용하도록 전환하고 있습니다.
기존 [InvokeModel API](./index.md)도 대화형 애플리케이션을 지원하지만, 모든 채팅 대화 모델에 대해 Converse API를 도입할 것을 강력히 권장합니다.

Converse API는 임베딩 작업을 지원하지 않으므로, 임베딩 작업은 현재 API에 그대로 유지되며 기존 `InvokeModel API`의 임베딩 모델 기능도 계속 유지됩니다.
:::

## 사전 요구 사항 {#_prerequisites}

API 액세스 설정에 대한 내용은 [Amazon Bedrock 시작하기](https://docs.aws.amazon.com/bedrock/latest/userguide/getting-started.html)를 참조하세요.

- AWS 자격 증명 획득: 아직 AWS 계정이 없거나 AWS CLI를 구성하지 않은 경우, 이 비디오 가이드가 구성에 도움이 될 수 있습니다: [4분 안에 끝내는 AWS CLI &amp; SDK 설정!](https://youtu.be/gswVHTrRX8I?si=buaY7aeI0l3-bBVb).
  액세스 키와 시크릿 키를 얻을 수 있어야 합니다.
- 사용할 모델 활성화: [Amazon Bedrock](https://us-east-1.console.aws.amazon.com/bedrock/home)으로 이동하여 왼쪽의 [Model Access](https://us-east-1.console.aws.amazon.com/bedrock/home?region=us-east-1#/modelaccess) 메뉴에서 사용할 모델에 대한 액세스를 구성합니다.

## 자동 구성 {#_auto_configuration}

프로젝트의 Maven `pom.xml` 또는 Gradle `build.gradle` 빌드 파일에 `spring-ai-starter-model-bedrock-converse` 의존성을 추가합니다:

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-bedrock-converse</artifactId>
</dependency>
```

```gradle [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-bedrock-converse'
}
```

:::

::: tip
빌드 파일에 Spring AI BOM을 추가하는 방법은 [의존성 관리](../../../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.
:::

### 채팅 프로퍼티 {#_chat_properties}

`spring.ai.bedrock.aws` 접두사는 AWS Bedrock에 대한 연결을 구성하는 프로퍼티 접두사입니다.

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| spring.ai.bedrock.aws.region | 사용할 AWS 리전 | us-east-1 |
| spring.ai.bedrock.aws.timeout | 전체 API 호출에 대한 AWS 최대 대기 시간 | 5m |
| spring.ai.bedrock.aws.connection-timeout | 연결 설정 시 최대 대기 시간 | 5s |
| spring.ai.bedrock.aws.connection-acquisition-timeout | 풀에서 새 연결을 가져올 때 대기하는 최대 시간 | 30s |
| spring.ai.bedrock.aws.async-read-timeout | 비동기 응답을 읽는 데 소요되는 최대 시간 | 30s |
| spring.ai.bedrock.aws.socket-timeout | 응답 데이터를 대기하는 최대 시간 (동기 호출) | 90s |
| spring.ai.bedrock.aws.access-key | AWS 액세스 키 | - |
| spring.ai.bedrock.aws.secret-key | AWS 시크릿 키 | - |
| spring.ai.bedrock.aws.session-token | 임시 자격 증명을 위한 AWS 세션 토큰 | - |
| spring.ai.bedrock.aws.profile.name | AWS 프로필 이름. | - |
| spring.ai.bedrock.aws.profile.credentials-path | AWS 자격 증명 파일 경로. | - |
| spring.ai.bedrock.aws.profile.configuration-path | AWS 설정 파일 경로. | - |

::: info
채팅 자동 구성의 활성화 및 비활성화는 이제 `spring.ai.model.chat` 접두사를 가진 최상위 프로퍼티를 통해 구성됩니다.

활성화하려면: `spring.ai.model.chat=bedrock-converse` (기본적으로 활성화되어 있음)

비활성화하려면: `spring.ai.model.chat=none` (또는 bedrock-converse와 일치하지 않는 모든 값)

이 변경 사항은 여러 모델 구성을 허용하기 위해 도입되었습니다.
:::

`spring.ai.bedrock.converse.chat` 접두사는 Converse API용 채팅 모델 구현을 구성하는 프로퍼티 접두사입니다.

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| spring.ai.model.chat | Bedrock Converse 채팅 모델을 활성화합니다. | bedrock-converse |
| spring.ai.bedrock.converse.chat.model | 사용할 모델 ID입니다. [지원되는 모델 및 모델 기능](https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference-supported-models-features.html)을 참조할 수 있습니다. | 없음. AWS Bedrock 콘솔에서 [modelId](https://us-east-1.console.aws.amazon.com/bedrock/home?region=us-east-1#/models)를 선택하세요. |
| spring.ai.bedrock.converse.chat.temperature | 출력의 무작위성을 제어합니다. 값의 범위는 [0.0, 1.0]입니다. | - |
| spring.ai.bedrock.converse.chat.top-p | 샘플링 시 고려할 토큰의 최대 누적 확률입니다. | AWS Bedrock 기본값 |
| spring.ai.bedrock.converse.chat.top-k | Converse API에는 해당 필드가 없으므로 Bedrock으로 전송되지 않습니다. 이를 수용하는 모델의 경우 `request-parameters`로 설정하세요. | - |
| spring.ai.bedrock.converse.chat.max-tokens | 생성된 응답의 최대 토큰 수입니다. | - |
| spring.ai.bedrock.converse.chat.stop-sequences | 생성을 중단하는 시퀀스입니다. | - |
| spring.ai.bedrock.converse.chat.frequency-penalty | Converse API에는 해당 필드가 없으므로 Bedrock으로 전송되지 않습니다. | - |
| spring.ai.bedrock.converse.chat.presence-penalty | Converse API에는 해당 필드가 없으므로 Bedrock으로 전송되지 않습니다. | - |
| spring.ai.bedrock.converse.chat.request-parameters.* | 모델별 요청 필드로, Converse의 `additionalModelRequestFields`로 전송됩니다. 값은 중첩될 수 있습니다(예: `request-parameters.output_config.effort=low`). | - |
| spring.ai.bedrock.converse.chat.cache-options.strategy | 프롬프트 캐싱 전략으로, `BedrockCacheStrategy` 값입니다. [캐시 전략](#_cache_strategies)을 참조하세요. | NONE |
| spring.ai.bedrock.converse.chat.cache-options.ttl | 캐시 유효 시간(TTL)입니다: `FIVE_MINUTES` 또는 `ONE_HOUR`. | - |
| spring.ai.bedrock.converse.chat.cache-options.cache-tool-results | `CONVERSATION_HISTORY` 전략을 사용할 때 마지막 도구 결과 메시지 뒤에 캐시 포인트를 추가합니다. | false |
| spring.ai.bedrock.converse.chat.guardrail-id | 적용할 가드레일의 ID 또는 ARN입니다. [가드레일](#guardrails)을 참조하세요. | - |
| spring.ai.bedrock.converse.chat.guardrail-version | `1` 또는 `DRAFT`와 같은 가드레일 버전입니다. | - |
| spring.ai.bedrock.converse.chat.guardrail-trace | Bedrock이 가드레일 추적(trace)을 반환할지 여부입니다: `enabled`, `enabled_full` 또는 `disabled`. | disabled |
| spring.ai.bedrock.converse.chat.guardrail-stream-processing-mode | 가드레일이 스트리밍 응답을 동기식(`sync`)으로 검사할지 비동기식(`async`)으로 검사할지 여부입니다. | sync |

## 런타임 옵션 {#chat-options}

이식 가능한 `ChatOptions` 또는 `BedrockChatOptions` 빌더를 사용하여 temperature, maxToken, topP 등과 같은 모델 구성을 생성합니다.

시작 시 기본 옵션은 `BedrockProxyChatModel.builder().options(…)` 빌더 메서드 또는 `spring.ai.bedrock.converse.chat.*` 프로퍼티를 사용하여 구성할 수 있습니다.

런타임 시에는 `Prompt` 호출에 요청별 새 옵션을 추가하여 기본 옵션을 재정의할 수 있습니다:

```java
var options = BedrockChatOptions.builder()
        .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
        .temperature(0.6)
        .maxTokens(300)
        .toolCallbacks(List.of(FunctionToolCallback.builder("getCurrentWeather", new WeatherService())
            .description("Get the weather in location. Return temperature in 36°F or 36°C format. Use multi-turn if needed.")
            .inputType(WeatherService.Request.class)
            .build()));

String response = ChatClient.create(this.chatModel)
    .prompt("What is current weather in Amsterdam?")
    .options(options)
    .call()
    .content();
```

## 프롬프트 캐싱 {#_prompt_caching}

AWS Bedrock의 [프롬프트 캐싱 기능](https://docs.aws.amazon.com/bedrock/latest/userguide/prompt-caching.html)을 사용하면 자주 사용하는 프롬프트를 캐시하여 반복되는 상호작용에 대한 비용을 절감하고 응답 시간을 개선할 수 있습니다.
프롬프트를 캐시하면 이후의 동일한 요청에서 캐시된 콘텐츠를 재사용할 수 있으므로 처리되는 입력 토큰 수가 크게 줄어듭니다.

::: info
**지원되는 모델**

프롬프트 캐싱은 AWS Bedrock을 통해 사용할 수 있는 Claude 3.x, Claude 4.x 및 Amazon Nova 모델에서 지원됩니다.

**토큰 요구 사항**

캐시 효과를 보기 위한 최소 토큰 임계값은 모델마다 다릅니다:
- Claude Sonnet 4 및 대부분의 모델: 1024개 이상의 토큰
- 모델별 요구 사항은 다를 수 있으므로 AWS Bedrock 문서를 참조하세요.
:::

### 캐시 전략 {#_cache_strategies}

Spring AI는 `BedrockCacheStrategy` enum을 통해 전략적 캐시 배치를 제공합니다:

- `NONE`: 프롬프트 캐싱을 완전히 비활성화합니다 (기본값).
- `SYSTEM_ONLY`: 시스템 메시지 콘텐츠만 캐시합니다.
- `TOOLS_ONLY`: 도구 정의만 캐시합니다 (Claude 모델 전용).
- `SYSTEM_AND_TOOLS`: 시스템 메시지와 도구 정의를 모두 캐시합니다 (Claude 모델 전용).
- `CONVERSATION_HISTORY`: 대화 메모리 시나리오에서 전체 대화 기록을 캐시합니다.

이러한 전략적 접근 방식을 통해 AWS Bedrock의 4개 중단점(breakpoint) 제한 내에서 최적의 캐시 중단점 배치를 보장합니다.

::: info
**Amazon Nova 제한 사항**

Amazon Nova 모델(Nova Micro, Lite, Pro, Premier)은 `system` 및 `messages` 콘텐츠에 대한 캐싱만 지원합니다.
`tools`에 대한 캐싱은 지원하지 ***않습니다***.

Nova 모델에서 `TOOLS_ONLY` 또는 `SYSTEM_AND_TOOLS` 전략을 사용하려고 하면 AWS에서 `ValidationException`을 반환합니다.
Amazon Nova 모델에는 `SYSTEM_ONLY` 전략을 사용하세요.
:::

### 프롬프트 캐싱 활성화 {#_enabling_prompt_caching}

`BedrockChatOptions`에서 `cacheOptions`를 설정하고 `strategy`를 선택하여 프롬프트 캐싱을 활성화합니다.

#### 시스템 전용 캐싱 {#_system_only_caching}

가장 일반적인 사용 사례로, 여러 요청에 걸쳐 시스템 지침을 캐시합니다:

```java
// 시스템 메시지 콘텐츠 캐싱
ChatResponse response = chatModel.call(
    new Prompt(
        List.of(
            new SystemMessage("You are a helpful AI assistant with extensive knowledge..."),
            new UserMessage("What is machine learning?")
        ),
        BedrockChatOptions.builder()
            .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
            .cacheOptions(BedrockCacheOptions.builder()
                .strategy(BedrockCacheStrategy.SYSTEM_ONLY)
                .build())
            .maxTokens(500)
            .build()
    )
);
```

#### 도구 전용 캐싱 {#_tools_only_caching}

시스템 프롬프트는 동적으로 유지하면서 큰 도구 정의를 캐시합니다 (Claude 모델 전용):

```java
// 도구 정의만 캐싱
ChatResponse response = chatModel.call(
    new Prompt(
        "What's the weather in San Francisco?",
        BedrockChatOptions.builder()
            .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
            .cacheOptions(BedrockCacheOptions.builder()
                .strategy(BedrockCacheStrategy.TOOLS_ONLY)
                .build())
            .toolCallbacks(weatherToolCallbacks)  // 큰 도구 정의
            .maxTokens(500)
            .build()
    )
);
```

::: info
이 전략은 Claude 모델에서만 지원됩니다.
Amazon Nova 모델은 `ValidationException`을 반환합니다.
:::

#### 시스템 및 도구 캐싱 {#_system_and_tools_caching}

재사용을 극대화하기 위해 시스템 지침과 도구 정의를 모두 캐시합니다 (Claude 모델 전용):

```java
// 시스템 메시지 및 도구 정의 캐싱
ChatResponse response = chatModel.call(
    new Prompt(
        List.of(
            new SystemMessage("You are a weather analysis assistant..."),
            new UserMessage("What's the weather like in Tokyo?")
        ),
        BedrockChatOptions.builder()
            .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
            .cacheOptions(BedrockCacheOptions.builder()
                .strategy(BedrockCacheStrategy.SYSTEM_AND_TOOLS)
                .build())
            .toolCallbacks(weatherToolCallbacks)
            .maxTokens(500)
            .build()
    )
);
```

::: info
이 전략은 2개의 캐시 중단점(도구용 1개, 시스템용 1개)을 사용합니다.
Claude 모델에서만 지원됩니다.
:::

#### 대화 기록 캐싱 {#_conversation_history_caching}

멀티턴 챗봇 및 어시스턴트를 위해 계속 증가하는 대화 기록을 캐시합니다:

::: info
`MessageChatMemoryAdvisor`와 `ChatMemory` API는 2.1.0부터 지원 중단(deprecated)되었으며 3.0.0에서 제거될 예정입니다. 대신 [세션 메모리](../../../memory/session/index.md)를 사용하는 것이 좋습니다. [세션 메모리로 마이그레이션](../../../upgrading/session-memory.md)을 참조하세요.
:::

```java
// ChatClient 및 메모리를 사용한 대화 기록 캐싱
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultSystem("You are a personalized career counselor...")
    .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory).build())
    .build();

String response = chatClient.prompt()
    .user("What career advice would you give me?")
    .advisors(a -> a.param(MemoryAdvisor.CONVERSATION_ID, conversationId))
    .options(BedrockChatOptions.builder()
        .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
        .cacheOptions(BedrockCacheOptions.builder()
            .strategy(BedrockCacheStrategy.CONVERSATION_HISTORY)
            .build())
        .maxTokens(500))
    .call()
    .content();
```

#### 도구 결과 캐싱 {#_tool_result_caching}

멀티라운드 도구 호출은 매 라운드마다 어시스턴트의 `toolUse` 메시지와 사용자의 `toolResult` 메시지를 추가합니다.
대화 기록 캐싱만 사용하는 경우, 이렇게 추가된 도구 결과는 사용자 메시지 캐시 포인트 뒤에 남게 되며 다음 요청 시 다시 처리됩니다.

요청 내 최종 도구 결과 메시지 뒤에 또 다른 캐시 포인트를 추가하려면 `cacheToolResults`를 활성화하세요:

```java
BedrockCacheOptions cacheOptions = BedrockCacheOptions.builder()
    .strategy(BedrockCacheStrategy.CONVERSATION_HISTORY)
    .cacheToolResults(true)
    .build();
```

이 옵션은 기본값이 `false`이며 `CONVERSATION_HISTORY` 전략에서만 적용됩니다.
여러 도구 호출 라운드가 있는 경우 마지막 도구 결과 메시지만 추가 캐시 포인트를 받으므로 이전의 모든 도구 출력이 캐시된 접두사의 일부가 될 수 있습니다.
이 추가 포인트는 AWS Bedrock의 요청당 캐시 체크포인트 제한에 포함됩니다.

동일한 옵션을 Spring Boot 프로퍼티를 통해 구성할 수도 있습니다:

```yaml
spring:
  ai:
    bedrock:
      converse:
        chat:
          cache-options:
            strategy: CONVERSATION_HISTORY
            cache-tool-results: true
```

#### 멀티 블록 시스템 메시지 캐싱 {#_multi_block_system_message_caching}

어드바이저(예: RAG 컨텍스트 주입)를 사용할 때 시스템 프롬프트는 여러 개의 `SystemMessage` 인스턴스로 구성될 수 있습니다: 정적 접두사(기본 지침) 및 동적 접미사(요청마다 변경되는 어드바이저 주입 컨텍스트).

기본적으로 `SYSTEM_ONLY` 또는 `SYSTEM_AND_TOOLS` 캐싱이 활성화된 경우, 각 `SystemMessage`는 별도의 `SystemContentBlock`으로 방출되며 캐시 포인트는 **마지막 블록 뒤**에 배치됩니다.
해당 콘텐츠 중 어느 한 부분이라도 요청 간에 변경되면 전체 시스템 캐시가 무효화되어 훨씬 저렴한 캐시 읽기 대신 매 요청마다 1.25배의 캐시 쓰기 비용이 발생합니다.

`multiBlockSystemCaching` 옵션은 캐시 포인트를 **마지막에서 두 번째** 시스템 블록 뒤(즉, 정적 접두사와 동적 접미사 사이의 경계)에 배치하여 마지막 블록이 자유롭게 변경되더라도 정적 부분은 캐시된 상태로 유지되도록 함으로써 이 문제를 해결합니다.

```java
BedrockCacheOptions cacheOptions = BedrockCacheOptions.builder()
    .strategy(BedrockCacheStrategy.SYSTEM_ONLY)
    .multiBlockSystemCaching(true)
    .ttl(BedrockCacheTtl.ONE_HOUR)
    .build();

BedrockChatOptions chatOptions = BedrockChatOptions.builder()
    .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
    .cacheOptions(cacheOptions)
    .build();

// 정적 시스템 프롬프트 (캐시됨)
SystemMessage staticPrompt = new SystemMessage("You are an expert assistant...");
// 동적 RAG 컨텍스트 (어드바이저에 의해 주입되며 요청마다 변경됨)
SystemMessage dynamicContext = new SystemMessage("Relevant context: " + ragResults);

Prompt prompt = new Prompt(List.of(staticPrompt, dynamicContext, new UserMessage("...")), chatOptions);
```

이렇게 하면 `[text(static), cachePoint, text(dynamic)]` 형태의 Bedrock `system` 배열이 생성되므로 정적 접두사만 캐시 키에 참여하게 됩니다.

::: info
단일 `SystemMessage`만 존재하는 경우 캐시 포인트는 해당 단일 블록 뒤에 배치됩니다(기본 동작과 동일).
`multiBlockSystemCaching` 옵션은 두 개 이상의 시스템 메시지가 있는 경우에만 배치를 변경합니다.
:::

::: warning
메시지 순서가 중요합니다.
캐시 포인트는 항상 마지막에서 두 번째 시스템 블록 뒤에 배치되므로 메시지 목록에서 정적 콘텐츠가 동적 콘텐츠보다 먼저 와야 합니다.
기본 지침을 첫 번째 `SystemMessage`로 등록하고 어드바이저가 나중에 동적 컨텍스트를 추가하도록 하면 이 순서가 자연스럽게 충족됩니다.
:::

#### ChatClient Fluent API 사용 {#_using_chatclient_fluent_api}

```java
String response = ChatClient.create(chatModel)
    .prompt()
    .system("You are an expert document analyst...")
    .user("Analyze this large document: " + document)
    .options(BedrockChatOptions.builder()
        .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
        .cacheOptions(BedrockCacheOptions.builder()
            .strategy(BedrockCacheStrategy.SYSTEM_ONLY)
            .build()))
    .call()
    .content();
```

### 사용 예제 {#_usage_example}

다음은 비용 추적을 포함하여 프롬프트 캐싱을 시연하는 완전한 예제입니다:

```java
// 여러 번 재사용될 시스템 콘텐츠 생성
String largeSystemPrompt = "You are an expert software architect specializing in distributed systems...";
// (캐시 효율성을 위해 1024개 이상의 토큰인지 확인)

// 첫 번째 요청 - 캐시 생성
ChatResponse firstResponse = chatModel.call(
    new Prompt(
        List.of(
            new SystemMessage(largeSystemPrompt),
            new UserMessage("What is microservices architecture?")
        ),
        BedrockChatOptions.builder()
            .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
            .cacheOptions(BedrockCacheOptions.builder()
                .strategy(BedrockCacheStrategy.SYSTEM_ONLY)
                .build())
            .maxTokens(500)
            .build()
    )
);

// 메타데이터에서 캐시 관련 토큰 사용량에 액세스
Integer cacheWrite1 = (Integer) firstResponse.getMetadata()
    .getMetadata()
    .get("cacheWriteInputTokens");
Integer cacheRead1 = (Integer) firstResponse.getMetadata()
    .getMetadata()
    .get("cacheReadInputTokens");

System.out.println("Cache creation tokens: " + cacheWrite1);
System.out.println("Cache read tokens: " + cacheRead1);

// 동일한 시스템 프롬프트로 두 번째 요청 - 캐시에서 읽음
ChatResponse secondResponse = chatModel.call(
    new Prompt(
        List.of(
            new SystemMessage(largeSystemPrompt),  // 동일한 프롬프트 - 캐시 적중(hit)
            new UserMessage("What are the benefits of event sourcing?")
        ),
        BedrockChatOptions.builder()
            .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
            .cacheOptions(BedrockCacheOptions.builder()
                .strategy(BedrockCacheStrategy.SYSTEM_ONLY)
                .build())
            .maxTokens(500)
            .build()
    )
);

Integer cacheWrite2 = (Integer) secondResponse.getMetadata()
    .getMetadata()
    .get("cacheWriteInputTokens");
Integer cacheRead2 = (Integer) secondResponse.getMetadata()
    .getMetadata()
    .get("cacheReadInputTokens");

System.out.println("Cache creation tokens: " + cacheWrite2); // 0이어야 함
System.out.println("Cache read tokens: " + cacheRead2);      // > 0이어야 함
```

### 토큰 사용량 추적 {#_token_usage_tracking}

AWS Bedrock은 응답을 통해 캐시 관련 지표를 제공합니다.
캐시 지표는 두 가지 방법을 통해 액세스할 수 있습니다:

#### 네이티브 Usage 객체 (관찰 가능성에 권장) {#_native_usage_object_recommended_for_observability}

관찰 가능성(observability) 핸들러 및 지표 수집의 경우, 네이티브 `TokenUsage` 객체를 통해 캐시 지표에 액세스하세요:

```java
import software.amazon.awssdk.services.bedrockruntime.model.TokenUsage;

ChatResponse response = chatModel.call(/* ... */);

// 네이티브 TokenUsage 객체에서 캐시 지표 액세스
TokenUsage tokenUsage = (TokenUsage) response.getMetadata()
    .getUsage()
    .getNativeUsage();

if (tokenUsage != null) {
    Integer cacheWrite = tokenUsage.cacheWriteInputTokens();
    Integer cacheRead = tokenUsage.cacheReadInputTokens();
    System.out.println("Cache write: " + cacheWrite + ", Cache read: " + cacheRead);
}
```

#### 메타데이터 Map (하위 호환성) {#_metadata_map_backward_compatible}

하위 호환성을 위해 메타데이터 Map을 통해서도 캐시 지표를 사용할 수 있습니다:

```java
ChatResponse response = chatModel.call(/* ... */);

// 메타데이터 Map에서 캐시 지표 액세스
Integer cacheWrite = (Integer) response.getMetadata()
    .getMetadata()
    .get("cacheWriteInputTokens");
Integer cacheRead = (Integer) response.getMetadata()
    .getMetadata()
    .get("cacheReadInputTokens");
```

캐시 전용 지표는 다음과 같습니다:

- `cacheWriteInputTokens`: 캐시 항목을 생성할 때 사용된 토큰 수를 반환합니다.
- `cacheReadInputTokens`: 기존 캐시 항목에서 읽은 토큰 수를 반환합니다.

캐시된 프롬프트를 처음 보낼 때:
- `cacheWriteInputTokens`는 0보다 큽니다.
- `cacheReadInputTokens`는 0이 됩니다.

동일한 캐시 프롬프트를 다시 보낼 때(5분 TTL 이내):
- `cacheWriteInputTokens`는 0이 됩니다.
- `cacheReadInputTokens`는 0보다 큽니다.

### 실제 사용 사례 {#_real_world_use_cases}

#### 법률 문서 분석 {#_legal_document_analysis}

여러 질문에 걸쳐 문서 콘텐츠를 캐시하여 대규모 법률 계약서나 규정 준수 문서를 효율적으로 분석합니다:

```java
// 법률 계약서 로드 (PDF 또는 텍스트)
String legalContract = loadDocument("merger-agreement.pdf"); // 약 3000개 토큰

// 법률 전문 지식이 포함된 시스템 프롬프트
String legalSystemPrompt = "You are an expert legal analyst specializing in corporate law. " +
    "Analyze the following contract and provide precise answers about terms, obligations, and risks: " +
    legalContract;

// 첫 번째 분석 - 캐시 생성
ChatResponse riskAnalysis = chatModel.call(
    new Prompt(
        List.of(
            new SystemMessage(legalSystemPrompt),
            new UserMessage("What are the key termination clauses and associated penalties?")
        ),
        BedrockChatOptions.builder()
            .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
            .cacheOptions(BedrockCacheOptions.builder()
                .strategy(BedrockCacheStrategy.SYSTEM_ONLY)
                .build())
            .maxTokens(1000)
            .build()
    )
);

// 이후 질문은 캐시된 문서를 재사용 - 90% 비용 절감
ChatResponse obligationAnalysis = chatModel.call(
    new Prompt(
        List.of(
            new SystemMessage(legalSystemPrompt), // 동일한 콘텐츠 - 캐시 적중
            new UserMessage("List all financial obligations and payment schedules.")
        ),
        BedrockChatOptions.builder()
            .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
            .cacheOptions(BedrockCacheOptions.builder()
                .strategy(BedrockCacheStrategy.SYSTEM_ONLY)
                .build())
            .maxTokens(1000)
            .build()
    )
);
```

#### 배치 코드 리뷰 {#_batch_code_review}

리뷰 가이드라인을 캐시하면서 일관된 리뷰 기준을 사용하여 여러 코드 파일을 처리합니다:

```java
// 포괄적인 코드 리뷰 가이드라인 정의
String reviewGuidelines = """
    You are a senior software engineer conducting code reviews. Apply these criteria:
    - Security vulnerabilities and best practices
    - Performance optimizations and memory usage
    - Code maintainability and readability
    - Testing coverage and edge cases
    - Design patterns and architecture compliance
    """;

List<String> codeFiles = Arrays.asList(
    "UserService.java", "PaymentController.java", "SecurityConfig.java"
);

List<String> reviews = new ArrayList<>();

for (String filename : codeFiles) {
    String sourceCode = loadSourceFile(filename);

    ChatResponse review = chatModel.call(
        new Prompt(
            List.of(
                new SystemMessage(reviewGuidelines), // 모든 리뷰에서 캐시됨
                new UserMessage("Review this " + filename + " code:\n\n" + sourceCode)
            ),
            BedrockChatOptions.builder()
                .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
                .cacheOptions(BedrockCacheOptions.builder()
                    .strategy(BedrockCacheStrategy.SYSTEM_ONLY)
                    .build())
                .maxTokens(800)
                .build()
        )
    );

    reviews.add(review.getResult().getOutput().getText());
}

// 첫 번째 요청 후 가이드라인이 캐시되며, 이후 리뷰는 더 빠르고 저렴해짐
```

#### 기술 자료 기반 고객 지원 {#_customer_support_with_knowledge_base}

일관되고 정확한 응답을 제공하기 위해 제품 기술 자료(knowledge base)를 캐시하는 고객 지원 시스템을 구축합니다:

```java
// 포괄적인 제품 지식 로드
String knowledgeBase = """
    PRODUCT DOCUMENTATION:
    - API endpoints and authentication methods
    - Common troubleshooting procedures
    - Billing and subscription details
    - Integration guides and examples
    - Known issues and workarounds
    """ + loadProductDocs(); // 약 2500개 토큰

@Service
public class CustomerSupportService {

    public String handleCustomerQuery(String customerQuery, String customerId) {
        ChatResponse response = chatModel.call(
            new Prompt(
                List.of(
                    new SystemMessage("You are a helpful customer support agent. " +
                        "Use this knowledge base to provide accurate solutions: " + knowledgeBase),
                    new UserMessage("Customer " + customerId + " asks: " + customerQuery)
                ),
                BedrockChatOptions.builder()
                    .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
                    .cacheOptions(BedrockCacheOptions.builder()
                        .strategy(BedrockCacheStrategy.SYSTEM_ONLY)
                        .build())
                    .maxTokens(600)
                    .build()
            )
        );

        return response.getResult().getOutput().getText();
    }
}

// 모든 고객 문의에 걸쳐 기술 자료가 캐시됨
// 여러 지원 상담원이 동일한 캐시 콘텐츠의 이점을 누릴 수 있음
```

#### 멀티 테넌트 SaaS 애플리케이션 {#_multi_tenant_saas_application}

테넌트별로 시스템 프롬프트를 맞춤 구성하면서 서로 다른 테넌트 간에 공유되는 도구 정의를 캐시합니다:

```java
// 공유 도구 정의 (한 번 캐시되고 모든 테넌트에서 사용됨)
List<FunctionToolCallback> sharedTools = createLargeToolRegistry(); // 약 2000개 토큰

// 테넌트별 구성
@Service
public class MultiTenantAIService {

    public String processRequest(String tenantId, String userQuery) {
        // 테넌트별 시스템 프롬프트 로드 (테넌트마다 변경됨)
        String tenantPrompt = loadTenantSystemPrompt(tenantId);

        ChatResponse response = chatModel.call(
            new Prompt(
                List.of(
                    new SystemMessage(tenantPrompt), // 테넌트별 프롬프트, 캐시되지 않음
                    new UserMessage(userQuery)
                ),
                BedrockChatOptions.builder()
                    .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
                    .cacheOptions(BedrockCacheOptions.builder()
                        .strategy(BedrockCacheStrategy.TOOLS_ONLY)
                        .build())
                    .toolCallbacks(sharedTools) // 공유 도구 - 캐시됨
                    .maxTokens(500)
                    .build()
            )
        );

        return response.getResult().getOutput().getText();
    }
}

// 도구는 한 번 캐시되고 각 테넌트는 맞춤형 시스템 프롬프트를 받음
```

### 모범 사례 {#_best_practices}

1. ***적절한 전략 선택***:

   - 재사용 가능한 시스템 프롬프트 및 지침에는 `SYSTEM_ONLY`를 사용합니다 (모든 모델에서 동작).
   - 안정적인 대형 도구가 있지만 동적 시스템 프롬프트가 있는 경우 `TOOLS_ONLY`를 사용합니다 (Claude 전용).
   - 시스템과 도구가 모두 크고 안정적인 경우 `SYSTEM_AND_TOOLS`를 사용합니다 (Claude 전용).
   - 멀티턴 대화에는 ChatClient 메모리와 함께 `CONVERSATION_HISTORY`를 사용합니다.
   - 캐싱을 명시적으로 비활성화하려면 `NONE`을 사용합니다.

2. ***토큰 요구 사항 충족***: 최소 토큰 요구 사항(대부분의 모델에서 1024개 이상의 토큰)을 충족하는 콘텐츠 캐싱에 집중하세요.
3. ***동일한 콘텐츠 재사용***: 캐싱은 프롬프트 콘텐츠가 정확히 일치할 때 가장 효과적입니다.
   작은 변경이라도 새로운 캐시 항목이 필요하게 됩니다.
4. ***토큰 사용량 모니터링***: 메타데이터 지표를 사용하여 캐시 효과를 추적합니다:

   ```text
   Integer cacheWrite = (Integer) response.getMetadata().getMetadata().get("cacheWriteInputTokens");
   Integer cacheRead = (Integer) response.getMetadata().getMetadata().get("cacheReadInputTokens");
   if (cacheRead != null && cacheRead > 0) {
       System.out.println("Cache hit: " + cacheRead + " tokens saved");
   }
   ```

5. ***전략적 캐시 배치***: 구현체는 선택한 전략에 따라 최적의 위치에 캐시 중단점을 자동으로 배치하여 AWS Bedrock의 4개 중단점 제한을 준수하도록 합니다.
6. ***캐시 수명***: AWS Bedrock 캐시의 기본 TTL(Time To Live)은 5분이지만, 1시간 TTL 기간도 지원합니다.
   캐시에 접근할 때마다 타이머가 초기화됩니다.
   이는 `BedrockCacheOptions`의 `BedrockCacheTtl`을 사용하거나 `spring.ai.bedrock.converse.chat.cache-options.ttl` 프로퍼티를 통해 구성할 수 있습니다.
7. ***모델 호환성***: 모델별 제한 사항에 유의하세요:

   - ***Claude 모델***: 모든 캐싱 전략을 지원합니다.
   - ***Amazon Nova 모델***: `SYSTEM_ONLY` 및 `CONVERSATION_HISTORY`만 지원합니다 (도구 캐싱은 지원되지 않음).

8. ***도구 안정성***: `TOOLS_ONLY`, `SYSTEM_AND_TOOLS` 또는 `CONVERSATION_HISTORY` 전략을 사용할 때는 도구가 안정적으로 유지되도록 하세요.
   도구 정의를 변경하면 연쇄 무효화(cascade invalidation)로 인해 모든 다운스트림 캐시 중단점이 무효화됩니다.

### 캐시 무효화 및 연쇄 동작 {#_cache_invalidation_and_cascade_behavior}

AWS Bedrock은 연쇄 무효화 기능이 있는 계층적 캐시 모델을 따릅니다:

***캐시 계층***: `도구(Tools) → 시스템(System) → 메시지(Messages)`

각 수준에서의 변경은 해당 수준과 그 이후의 모든 수준을 무효화합니다:

| 변경 사항 | 도구 캐시 | 시스템 캐시 | 메시지 캐시 |
| --- | --- | --- | --- |
| Tools | ❌ 무효 | ❌ 무효 | ❌ 무효 |
| System | ✅ 유효 | ❌ 무효 | ❌ 무효 |
| Messages | ✅ 유효 | ✅ 유효 | ❌ 무효 |

***`SYSTEM_AND_TOOLS` 전략을 사용한 예시***:

```java
// 요청 1: 도구와 시스템 모두 캐시
ChatResponse r1 = chatModel.call(
    new Prompt(
        List.of(new SystemMessage("System prompt"), new UserMessage("Question")),
        BedrockChatOptions.builder()
            .cacheOptions(BedrockCacheOptions.builder()
                .strategy(BedrockCacheStrategy.SYSTEM_AND_TOOLS)
                .build())
            .toolCallbacks(tools)
            .build()
    )
);
// 결과: 두 캐시 모두 생성됨

// 요청 2: 시스템 프롬프트만 변경 (도구는 동일)
ChatResponse r2 = chatModel.call(
    new Prompt(
        List.of(new SystemMessage("DIFFERENT system prompt"), new UserMessage("Question")),
        BedrockChatOptions.builder()
            .cacheOptions(BedrockCacheOptions.builder()
                .strategy(BedrockCacheStrategy.SYSTEM_AND_TOOLS)
                .build())
            .toolCallbacks(tools) // 동일한 도구
            .build()
    )
);
// 결과: 도구 캐시 HIT (재사용됨), 시스템 캐시 MISS (다시 생성됨)

// 요청 3: 도구 변경 (시스템은 요청 2와 동일)
ChatResponse r3 = chatModel.call(
    new Prompt(
        List.of(new SystemMessage("DIFFERENT system prompt"), new UserMessage("Question")),
        BedrockChatOptions.builder()
            .cacheOptions(BedrockCacheOptions.builder()
                .strategy(BedrockCacheStrategy.SYSTEM_AND_TOOLS)
                .build())
            .toolCallbacks(newTools) // 다른 도구
            .build()
    )
);
// 결과: 두 캐시 모두 MISS (도구 변경으로 인해 다운스트림의 모든 것이 무효화됨)
```

### 구현 세부 정보 {#_implementation_details}

Spring AI의 프롬프트 캐싱 구현은 다음과 같은 주요 설계 원칙을 따릅니다:

1. ***전략적 캐시 배치***: 선택한 전략에 따라 최적의 위치에 캐시 중단점이 자동으로 배치되어 AWS Bedrock의 4개 중단점 제한을 준수하도록 합니다.
2. ***제공자 이식성***: 캐시 구성은 개별 메시지가 아닌 `BedrockChatOptions`를 통해 수행되므로 다른 AI 제공자로 전환할 때 호환성이 유지됩니다.
3. ***스레드 안전성***: 캐시 중단점 추적은 동시 요청을 올바르게 처리할 수 있도록 스레드 안전 메커니즘으로 구현됩니다.
4. ***UNION 타입 패턴***: AWS SDK는 캐시 포인트를 프로퍼티가 아닌 별도의 블록으로 추가하는 UNION 타입을 사용합니다.
   이는 직접적인 API 접근 방식과는 다르지만 타입 안전성과 API 규정 준수를 보장합니다.
5. ***증분 캐싱***: `CONVERSATION_HISTORY` 전략은 마지막 사용자 메시지에 캐시 중단점을 배치하여 각 대화 턴이 이전에 캐시된 접두사를 기반으로 구축되는 증분 캐싱을 지원합니다.

### 비용 고려 사항 {#_cost_considerations}

프롬프트 캐싱에 대한 AWS Bedrock 요금(대략적인 수치이며 모델에 따라 다름):

- ***캐시 쓰기***: 기본 입력 토큰보다 약 25% 더 비쌈
- ***캐시 읽기***: 약 90% 저렴함 (기본 입력 토큰 가격의 10%에 불과)
- ***손익분기점***: 단 1회의 캐시 읽기만으로도 비용이 절감됨

***비용 계산 예시***:

```java
// 시스템 프롬프트: 2000개 토큰
// 사용자 질문: 50개 토큰

// 캐싱을 사용하지 않는 경우 (5개 요청):
// 비용: 5 × (2000 + 50) = 기본 요율 기준 10,250개 토큰

// 캐싱을 사용하는 경우 (5개 요청):
// 요청 1: 2000개 토큰 × 1.25 (캐시 쓰기) + 50 = 2,550개 토큰
// 요청 2-5: 4 × (2000 × 0.10 (캐시 읽기) + 50) = 4 × 250 = 1,000개 토큰
// 총합: 2,550 + 1,000 = 3,550개 토큰 상당

// 절감액: (10,250 - 3,550) / 10,250 = 65% 비용 절감
```

## 가드레일 {#guardrails}

[Amazon Bedrock 가드레일](https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails.html)은 거부된 주제, 콘텐츠 필터, 민감한 정보 필터 등 가드레일의 정책에 따라 모델의 입력과 출력을 검사합니다.
가드레일을 적용하려면 `spring.ai.bedrock.converse.chat.guardrail-*` 프로퍼티 또는 `BedrockChatOptions`를 사용하여 가드레일의 ID(또는 ARN)와 버전을 모두 설정하세요:

```java
var options = BedrockChatOptions.builder()
        .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
        .guardrailId("gr-abc123")
        .guardrailVersion("1")
        .guardrailTrace(GuardrailTrace.ENABLED)
        .build();

ChatResponse response = chatModel.call(new Prompt("Which stocks should I buy?", options));
```

가드레일은 일반 호출뿐만 아니라 스트리밍 응답 모두에서 ID와 버전이 모두 설정된 경우에만 적용됩니다.
`guardrailStreamProcessingMode`는 스트리밍 응답에만 적용됩니다.
`Prompt`에서 전달된 옵션은 모델의 기본 옵션을 대체하므로, 프로퍼티로 구성된 가드레일은 프롬프트 옵션에서도 설정하지 않는 한 해당 호출에 적용되지 않습니다.

가드레일이 개입하면 생성 완료 이유(finish reason)는 `FILTERED` 완료 이유 범주에 속하는 `guardrail_intervened`가 되며, 텍스트는 가드레일에 구성된 차단 메시지가 됩니다.
그러면 `ChatClient.entity(…)`는 차단된 메시지 변환에 실패하는 대신 `ContentFilteredException`을 던집니다.

추적이 활성화되면 응답 메타데이터의 `bedrock.guardrailTrace` 키(`ConverseApiUtils.GUARDRAIL_TRACE_METADATA_KEY`) 아래에 가드레일의 추적 정보인 `GuardrailTraceAssessment`가 포함됩니다.
스트리밍 응답의 경우 추적 정보는 마지막 응답의 메타데이터에 들어 있습니다.

```java
GuardrailTraceAssessment trace = response.getMetadata().get(ConverseApiUtils.GUARDRAIL_TRACE_METADATA_KEY);
```

## 추론 {#_reasoning}

확장된 사고(extended thinking)가 활성화되면 응답은 단일 `Generation`이 되며, 해당 메시지는 Bedrock이 반환한 순서대로 Converse 콘텐츠 블록당 하나의 `MessagePart`를 가집니다. 일반적으로 `ReasoningPart`, 그 다음 `TextPart` 및 모든 `ToolCallPart`들이 포함됩니다.
따라서 `getResult()`는 추론, 텍스트 및 도구 호출을 함께 반환합니다.

```java
var options = BedrockChatOptions.builder()
    .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
    .maxTokens(4096)
    .requestParameters(Map.of("thinking", Map.of("type", "enabled", "budget_tokens", 1024)))
    .build();

ChatResponse response = chatModel.call(new Prompt("Which number is larger: 9.11 or 9.8?", options));
AssistantMessage message = response.getResult().getOutput();

for (ReasoningPart reasoning : message.getReasoning()) {
    if (reasoning.text() != null) {
        // 교정된(redacted) 추론에는 텍스트가 없고 재생(replay)할 불투명 페이로드만 있음
        System.out.println("Reasoning: " + reasoning.text());
    }
}
System.out.println("Answer: " + message.getText());
```

| 파트 | 페이로드 | 설명 |
| --- | --- | --- |
| ***`ReasoningPart`*** | `OpaquePayload("bedrock", "signature", …)` | `text()` 내의 서명된 추론입니다. 페이로드는 변경되지 않은 상태로 재생되어야 하는 서명입니다. |
| ***`ReasoningPart` (redacted)*** | `OpaquePayload("bedrock", "redacted_content", …)` | Bedrock이 숨긴 추론으로, `ConverseApiUtils.PAYLOAD_REDACTED_CONTENT` 페이로드 종류로 식별됩니다. `text()`는 `null`이며 페이로드 데이터는 Base64로 인코딩된 교정 콘텐츠입니다. |
| ***`ReasoningPart` (unsigned)*** | *(없음)* | OpenAI gpt-oss 모델 등에서 서명 없이 반환된 추론입니다. 서명 없이 Bedrock으로 재생됩니다. |
| ***`TextPart`*** | *(없음)* | 답변 텍스트로, `getText()`를 통해 결합된 형태로도 사용할 수 있습니다. |
| ***`ToolCallPart`*** | *(없음)* | 도구 호출로, `getToolCalls()`를 통해서도 사용할 수 있습니다. |

제공자 및 페이로드 종류는 `ConverseApiUtils`의 `BEDROCK_PROVIDER`, `PAYLOAD_SIGNATURE`, `PAYLOAD_REDACTED_CONTENT` 상수로 사용할 수 있습니다.
Bedrock이 반환한 모든 추론 파트는 `provider` 속성(`MessagePart.PROVIDER_ATTRIBUTE`)이 `bedrock`으로 설정되어 있으며, 이를 통해 페이로드가 없는 서명되지 않은 추론도 Bedrock 자체의 것으로 인식됩니다.
인용(citations)과 같은 다른 콘텐츠 블록 유형은 아직 파트에 매핑되지 않았습니다.

추론은 스트리밍 모드에서 완전히 지원됩니다.
모든 델타 청크는 자신이 속한 콘텐츠 블록 인덱스가 찍힌 하나의 파트를 전달합니다(`StreamingParts` 참조). 추론 델타는 부분 `ReasoningPart`로, 텍스트 델타는 부분 `TextPart`로 도착합니다.
서명은 해당 블록이 완료되면 빈 텍스트와 페이로드가 포함된 부분 `ReasoningPart`로 도착하고, 교정된 추론은 하나의 완전한 `ReasoningPart`로 도착합니다.
도구 사용은 해당 블록이 시작될 때 공지되며, 이후 각 입력 델타가 도구 호출이 아닌 부분 `ToolCallPart`로 전달됩니다([스트리밍 도구 호출 인자](../../../tools/loop.md#streaming-tool-call-arguments) 참조).
응답의 최종 청크는 블록이 완료되지 않은 모든 추론과 함께 완전한 도구 호출을 전달합니다.
`MessageAggregator`(`ChatClient` 및 어드바이저에서 사용됨)는 이러한 청크로부터 순서가 지정된 파트를 재구성하므로, 집계된 메시지는 비스트리밍 응답과 동일한 형태를 갖습니다.

## 도구 호출 {#_tool_calling}

`BedrockProxyChatModel`은 도구 호출을 지원합니다.
모델은 도구 실행을 요청할 수 있지만 도구를 직접 실행하지는 않습니다. 실행은 Spring AI가 처리합니다.

대부분의 애플리케이션의 경우 자동 등록된 `ToolCallingAdvisor`와 함께 `ChatClient`를 사용하세요. [도구 호출](../../../tools/index.md)을 참조하세요.
직접 루프를 구동하는 하위 수준의 제어가 필요한 경우(예: 도구 호출과 프롬프트 캐싱을 결합할 때)에는 [ChatModel 도구 호출](../../../tools/chatmodel.md)을 참조하세요.

### 도구 호출과 함께하는 추론 {#_reasoning_with_tool_calls}

확장된 사고가 활성화되고 모델이 도구를 호출하기로 결정하면, 해당 응답의 서명된 추론 파트가 자동으로 보존되어 도구 결과와 함께 후속 요청에서 재생됩니다.
Amazon Bedrock은 재생 시 이러한 추론 블록이 존재할 것을 요구하며, 이를 생략하면 API 오류가 발생합니다.
어시스턴트 메시지는 파트 순서대로 재생되므로 서명된 추론은 이를 유발한 도구 호출 앞에 유지됩니다.

특별한 설정은 필요하지 않습니다.
동기 및 스트리밍 모드 모두에서 자동 관리 도구 루프(`ChatClient`와 `ToolCallingAdvisor`)를 사용하든 `ToolCallingManager`를 통해 루프를 수동으로 구동하든 Spring AI가 재생을 투명하게 처리합니다.
Bedrock 추론 파트를 보유하고 있는 모든 `AssistantMessage`는 메시지 파트를 보존하는 채팅 메모리에서 복원된 메시지를 포함하여 올바르게 재생됩니다.
Bedrock은 확인할 수 없는 추론을 거부하므로 다른 제공자가 생성한 추론은 재생되지 않습니다.
서명되지 않은 추론은 해당 `provider` 속성이 Bedrock에서 생성되었음을 나타내는 경우에만 재생되므로 대화 기록이 파트 속성 없이 저장되거나 재구성되면 유실됩니다.

## 구조화된 출력 {#structured-output}

AWS Bedrock은 JSON Schema를 통한 네이티브 구조화된 출력을 지원하므로 모델이 사용자가 지정한 구조를 엄격히 준수하는 응답을 생성하도록 보장합니다.
이 기능은 Anthropic Claude 및 Amazon Nova를 포함한 [지원되는 모델](https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference-supported-models-features.html)에서 사용할 수 있습니다.

### 네이티브 구조화된 출력과 함께 ChatClient 사용 {#_using_chatclient_with_native_structured_output}

구조화된 출력을 사용하는 가장 간단한 방법은 `ChatClient` 상위 수준 API와 `ENABLE_NATIVE_STRUCTURED_OUTPUT` 어드바이저를 사용하는 것입니다:

```java
record ActorsFilms(String actor, List<String> movies) {}

ActorsFilms actorsFilms = ChatClient.create(chatModel).prompt()
    .options(ToolCallingChatOptions.builder()
        .model("us.anthropic.claude-haiku-4-5-20251001-v1:0"))
    .advisors(AdvisorParams.ENABLE_NATIVE_STRUCTURED_OUTPUT)
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class);
```

이 접근 방식은 다음을 자동으로 수행합니다:

- Java 클래스로부터 JSON 스키마를 생성합니다.
- AWS Bedrock `OutputConfig` API를 통해 `BedrockChatOptions`의 `outputSchema`를 설정합니다.
- JSON 응답을 지정된 타입으로 파싱합니다.

### outputSchema 직접 사용 {#_using_outputschema_directly}

더 많은 제어가 필요한 경우 `BedrockChatOptions`에 직접 JSON 스키마를 설정할 수 있습니다:

```java
String jsonSchema = """
        {
            "type": "object",
            "properties": {
                "actor": { "type": "string" },
                "movies": {
                    "type": "array",
                    "items": { "type": "string" }
                }
            },
            "required": ["actor", "movies"],
            "additionalProperties": false
        }
        """;

ChatResponse response = chatModel.call(
    new Prompt("Generate the filmography for a random actor.",
        BedrockChatOptions.builder()
            .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
            .outputSchema(jsonSchema)
            .build()));

String content = response.getResult().getOutput().getText();
```

::: info
AWS Bedrock 구조화된 출력은 `OutputConfig`를 구성할 때 내부적으로 고정된 스키마 이름 `response_schema`를 사용합니다.
스키마 JSON은 AWS SDK의 `JsonSchemaDefinition`에 직접 전달됩니다.
:::

자세한 내용은 [구조화된 출력](../../../structured-output/index.md) 문서를 참조하세요.

## 멀티모달 {#_multimodal}

멀티모달리티(Multimodality)는 텍스트, 이미지, 비디오, pdf, doc, html, md 등 다양한 소스의 정보를 동시에 이해하고 처리할 수 있는 모델의 능력을 의미합니다.

Bedrock Converse API는 텍스트 및 이미지 입력을 포함한 멀티모달 입력을 지원하며, 결합된 입력을 기반으로 텍스트 응답을 생성할 수 있습니다.

Anthropic Claude 또는 Amazon Nova 모델과 같이 멀티모달 입력을 지원하는 모델이 필요합니다.

### 이미지 {#_images}

Amazon Nova, Anthropic Claude, Llama 3.2와 같이 비전 멀티모달을 지원하는 [모델](https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference-supported-models-features.html)의 경우, Bedrock Converse API를 사용하면 페이로드에 여러 이미지를 포함할 수 있습니다.
이러한 모델은 전달된 이미지를 분석하여 질문에 답하고, 이미지를 분류하며, 제공된 지침에 따라 이미지를 요약할 수 있습니다.

현재 Bedrock Converse는 `image/jpeg`, `image/png`, `image/gif`, `image/webp` mime 타입의 `base64` 인코딩된 이미지를 지원합니다.

Spring AI의 `Message` 인터페이스는 `Media` 타입을 도입하여 멀티모달 AI 모델을 지원합니다.
Spring의 `org.springframework.util.MimeType`과 원시 미디어 데이터용 `java.lang.Object`를 사용하여 메시지의 미디어 첨부 파일에 대한 데이터와 정보를 포함합니다.

`UserMessage`의 각 파트는 해당 순서대로 전송되며 각각 하나의 콘텐츠 블록이 됩니다.
`text(…)` 및 `media(…)`로 빌드된 메시지는 미디어 앞에 텍스트를 전송합니다.
텍스트 앞이나 사이에 미디어를 배치하려면(Amazon Nova는 지침 앞에 미디어를 배치할 것을 권장함) 파트로부터 메시지를 빌드하세요:

```java
var userMessage = UserMessage.builder()
    .part(MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG, imageResource)))
    .part(TextPart.of("Explain what do you see on this picture?"))
    .build();
```

Converse API는 빈 텍스트 블록을 거부하므로 공백 텍스트 파트는 전송되지 않습니다.

다음은 사용자 텍스트와 이미지의 조합을 보여주는 간단한 코드 예제입니다.

::: code-group

```java [MediaPart]
var userMessage = UserMessage.builder()
    .part(TextPart.of("Explain what do you see on this picture?"))
    .part(MediaPart.of(new Media(Media.Format.IMAGE_PNG, new ClassPathResource("/test.png"))))
    .build();

String response = ChatClient.create(chatModel)
    .prompt()
    .messages(userMessage)
    .call()
    .content();

logger.info(response);
```

```java [media(…)]
String response = ChatClient.create(chatModel)
    .prompt()
    .user(u -> u.text("Explain what do you see on this picture?")
        .media(Media.Format.IMAGE_PNG, new ClassPathResource("/test.png")))
    .call()
    .content();

logger.info(response);
```

:::

이 코드는 `test.png` 이미지를 입력으로 사용합니다:

![Multimodal Test Image](/spring-ai/multimodal.test.png)

"Explain what do you see on this picture?"라는 텍스트 메시지와 함께 전달되어 다음과 같은 응답을 생성합니다:

```text
The image shows a close-up view of a wire fruit basket containing several pieces of fruit.
...
```

### 비디오 {#_video}

[Amazon Nova 모델](https://docs.aws.amazon.com/nova/latest/userguide/modalities-video.html)을 사용하면 페이로드에 단일 비디오를 포함할 수 있으며, 비디오는 base64 형식 또는 Amazon S3 URI를 통해 제공될 수 있습니다.

현재 Bedrock Nova는 `video/x-matroska`, `video/quicktime`, `video/mp4`, `video/webm`, `video/x-flv`, `video/mpeg`, `video/x-ms-wmv`, `video/3gpp` mime 타입의 비디오를 지원합니다.

Spring AI의 `Message` 인터페이스는 `Media` 타입을 도입하여 멀티모달 AI 모델을 지원합니다.
Spring의 `org.springframework.util.MimeType`과 원시 미디어 데이터용 `java.lang.Object`를 사용하여 메시지의 미디어 첨부 파일에 대한 데이터와 정보를 포함합니다.

다음은 사용자 텍스트와 비디오의 조합을 보여주는 간단한 코드 예제입니다.

::: code-group

```java [MediaPart]
var userMessage = UserMessage.builder()
    .part(TextPart.of("Explain what do you see in this video?"))
    .part(MediaPart.of(new Media(Media.Format.VIDEO_MP4, new ClassPathResource("/test.video.mp4"))))
    .build();

String response = ChatClient.create(chatModel)
    .prompt()
    .messages(userMessage)
    .call()
    .content();

logger.info(response);
```

```java [media(…)]
String response = ChatClient.create(chatModel)
    .prompt()
    .user(u -> u.text("Explain what do you see in this video?")
        .media(Media.Format.VIDEO_MP4, new ClassPathResource("/test.video.mp4")))
    .call()
    .content();

logger.info(response);
```

:::

이 코드는 `test.video.mp4` 이미지를 입력으로 사용합니다:

![Multimodal Test Video](/spring-ai/test.video.jpeg)

"Explain what do you see in this video?"라는 텍스트 메시지와 함께 전달되어 다음과 같은 응답을 생성합니다:

```text
The video shows a group of baby chickens, also known as chicks, huddled together on a surface
...
```

### 문서 {#_documents}

일부 모델의 경우 Bedrock을 사용하면 바이트 단위로 제공될 수 있는 Converse API 문서 지원을 통해 페이로드에 문서를 포함할 수 있습니다.
문서 지원에는 아래에 설명된 두 가지 변형이 있습니다:

- ***텍스트 문서 유형*** (txt, csv, html, md 등): 텍스트 이해에 중점을 둡니다.
  이러한 사용 사례에는 문서의 텍스트 요소를 기반으로 답변하는 것이 포함됩니다.
- ***미디어 문서 유형*** (pdf, docx, xlsx): 질문에 답하기 위해 시각 기반 이해에 중점을 둡니다.
  이러한 사용 사례에는 차트, 그래프 등을 기반으로 질문에 답하는 것이 포함됩니다.

현재 Anthropic [PDF 지원(베타)](https://docs.anthropic.com/en/docs/build-with-claude/pdf-support) 및 Amazon Bedrock Nova 모델이 문서 멀티모달리티를 지원합니다.

다음은 사용자 텍스트와 미디어 문서의 조합을 보여주는 간단한 코드 예제입니다.

::: code-group

```java [MediaPart]
var userMessage = UserMessage.builder()
    .part(TextPart.of("You are a very professional document summarization specialist. Please summarize the given document."))
    .part(MediaPart.of(new Media(Media.Format.DOC_PDF, new ClassPathResource("/spring-ai-reference-overview.pdf"))))
    .build();

String response = ChatClient.create(chatModel)
    .prompt()
    .messages(userMessage)
    .call()
    .content();

logger.info(response);
```

```java [media(…)]
String response = ChatClient.create(chatModel)
    .prompt()
    .user(u -> u.text(
            "You are a very professional document summarization specialist. Please summarize the given document.")
        .media(Media.Format.DOC_PDF, new ClassPathResource("/spring-ai-reference-overview.pdf")))
    .call()
    .content();

logger.info(response);
```

:::

이 코드는 `spring-ai-reference-overview.pdf` 문서를 입력으로 사용합니다:

![Multimodal Test PNG](/spring-ai/test.pdf.png)

"You are a very professional document summarization specialist. Please summarize the given document."라는 텍스트 메시지와 함께 전달되어 다음과 같은 응답을 생성합니다:

```text
**Introduction:**
- Spring AI is designed to simplify the development of applications with artificial intelligence (AI) capabilities, aiming to avoid unnecessary complexity.
...
```

### 보안 고려 사항 {#_security_considerations}

`Media` 콘텐츠가 `http`/`https` 리소스를 가리키는 `String` 또는 `java.net.URL`로 제공되는 경우, `BedrockProxyChatModel`은 바이트를 Amazon Bedrock으로 전달하기 전에 서버 측에서 가져옵니다.
신뢰할 수 없는 호출자가 제공한 URL(예: 채팅 사용자가 붙여넣은 URL)을 가져오는 것은 전형적인 SSRF(Server-Side Request Forgery) 위험을 초래합니다. 보호 조치가 없으면 애플리케이션 서버가 노출되어서는 안 되는 내부 서비스에 접근하도록 악용될 수 있습니다.

기본적으로 `BedrockProxyChatModel`은 루프백, 링크 로컬, 사설 대역뿐만 아니라 IPv6 고유 로컬 주소(ULA) 및 IPv4 통신사 등급 NAT(CGNAT) 공간과 같은 덜 일반적인 대역을 포함하여 전역적으로 도달할 수 없는 주소로의 요청을 차단하는 `MediaFetcher`를 통해 데이터를 가져옵니다.

::: warning
이 차단 목록은 심층 방어 조치일 뿐이며, 검증된 호스트로만 가져오기를 제한하는 조치를 대체할 수 없습니다.
차단 목록은 이미 알고 있는 주소 대역만 거부할 수 있으므로 현재 또는 미래의 모든 비공개 주소 대역이 포함된다고 보장할 수 없습니다.
애플리케이션이 신뢰할 수 없는 사용자로부터 미디어 URL을 허용하는 경우, 차단 목록에만 의존하지 말고 명시적인 호스트 허용 목록을 사용하여 `MediaFetcher`를 구성하세요.
:::

```java
MediaFetcher mediaFetcher = new MediaFetcher(Set.of("*.trusted-cdn.com", "images.example.com"));

BedrockProxyChatModel chatModel = BedrockProxyChatModel.builder()
    .bedrockRuntimeClient(runtimeClient)
    .bedrockRuntimeAsyncClient(asyncClient)
    .mediaFetcher(mediaFetcher)
    .build();
```

허용 목록에 있는 호스트(정확히 일치하거나 `*.suffix` 와일드카드)만 가져오며, 다른 모든 호스트는 차단 목록이 허용하는 대상인지 여부와 상관없이 네트워크 요청이 이루어지기 전에 거부됩니다.

## 샘플 컨트롤러 {#_sample_controller}

새 Spring Boot 프로젝트를 생성하고 의존성에 `spring-ai-starter-model-bedrock-converse`를 추가합니다.

`src/main/resources` 아래에 `application.properties` 파일을 추가합니다:

```properties
spring.ai.bedrock.aws.region=eu-central-1
spring.ai.bedrock.aws.timeout=10m
spring.ai.bedrock.aws.access-key=${AWS_ACCESS_KEY_ID}
spring.ai.bedrock.aws.secret-key=${AWS_SECRET_ACCESS_KEY}
# 임시 자격 증명에만 session token이 필요함
spring.ai.bedrock.aws.session-token=${AWS_SESSION_TOKEN}

spring.ai.bedrock.converse.chat.temperature=0.8
spring.ai.bedrock.converse.chat.top-k=15
```

다음은 채팅 모델을 사용하는 예제 컨트롤러입니다:

```java
@RestController
public class ChatController {

    private final ChatClient chatClient;

    @Autowired
    public ChatController(ChatClient.Builder builder) {
        this.chatClient = builder.build();
    }

    @GetMapping("/ai/generate")
    public Map generate(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        return Map.of("generation", this.chatClient.prompt(message).call().content());
    }

    @GetMapping("/ai/generateStream")
    public Flux<String> generateStream(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        return this.chatClient.prompt(message).stream().content();
    }
}
```