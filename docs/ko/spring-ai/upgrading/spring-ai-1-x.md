# 1.0 및 1.1로 업그레이드하기

## 1.1.0-RC1로 업그레이드하기 {#upgrading-to-1-1-0-RC1}

### 주요 변경 사항(Breaking Changes) {#_breaking_changes}

#### 음성 합성(Text-to-Speech, TTS) API 마이그레이션 {#_text_to_speech_tts_api_migration}

OpenAI Text-to-Speech 구현체가 제공자 전용(provider-specific) 클래스에서 공통 인터페이스로 마이그레이션되었습니다.
이를 통해 여러 TTS 제공자(OpenAI, ElevenLabs 및 향후 추가될 제공자) 전반에서 동작하는 이식성 높은 코드를 작성할 수 있습니다.

##### 제거된 클래스 {#_removed_classes}

`org.springframework.ai.openai.audio.speech` 패키지에서 다음과 같이 지원 중단(deprecated)되었던 클래스들이 제거되었습니다.

- `SpeechModel` → `TextToSpeechModel` 사용 (`org.springframework.ai.audio.tts` 패키지)
- `StreamingSpeechModel` → `StreamingTextToSpeechModel` 사용 (`org.springframework.ai.audio.tts` 패키지)
- `SpeechPrompt` → `TextToSpeechPrompt` 사용 (`org.springframework.ai.audio.tts` 패키지)
- `SpeechResponse` → `TextToSpeechResponse` 사용 (`org.springframework.ai.audio.tts` 패키지)
- `SpeechMessage` → `TextToSpeechMessage` 사용 (`org.springframework.ai.audio.tts` 패키지)
- `Speech` (`org.springframework.ai.openai.audio.speech` 소속) → `Speech` 사용 (`org.springframework.ai.audio.tts` 패키지)

또한, 다른 TTS 제공자와의 일관성을 위해 모든 OpenAI TTS 컴포넌트 전반에서 `speed` 파라미터의 타입이 `Float`에서 `Double`로 변경되었습니다.

##### 마이그레이션 단계 {#_migration_steps}

1. ***import 업데이트***: `org.springframework.ai.openai.audio.speech.**`의 모든 import 문을 `org.springframework.ai.audio.tts.**`로 변경합니다.
2. ***타입 참조 업데이트***: 이전 클래스 이름이 사용된 모든 위치를 새 클래스 이름으로 변경합니다.

   ```text
   Find:    SpeechModel
   Replace: TextToSpeechModel

   Find:    StreamingSpeechModel
   Replace: StreamingTextToSpeechModel

   Find:    SpeechPrompt
   Replace: TextToSpeechPrompt

   Find:    SpeechResponse
   Replace: TextToSpeechResponse

   Find:    SpeechMessage
   Replace: TextToSpeechMessage
   ```

3. ***속도(Speed) 파라미터 업데이트***: `Float`에서 `Double`로 변경합니다.

   ```text
   Find:    .speed(1.0f)
   Replace: .speed(1.0)

   Find:    Float speed
   Replace: Double speed
   ```

4. ***의존성 주입(Dependency Injection) 업데이트***: `SpeechModel`을 주입받고 있다면 `TextToSpeechModel`로 업데이트합니다.

   ```java
   // 변경 전
   public MyService(SpeechModel speechModel) { ... }

   // 변경 후
   public MyService(TextToSpeechModel textToSpeechModel) { ... }
   ```

##### 장점 {#_benefits}

- ***이식성(Portability)***: 한 번 코드를 작성하면 OpenAI, ElevenLabs 또는 다른 TTS 제공자 간을 쉽게 전환할 수 있습니다.
- ***일관성(Consistency)***: ChatModel 및 기타 Spring AI 추상화와 동일한 패턴을 따릅니다.
- ***타입 안정성(Type Safety)***: 적절한 인터페이스 구현을 통해 타입 계층 구조가 개선되었습니다.
- ***미래 호환성(Future-Proof)***: 새로운 TTS 제공자가 추가되어도 기존 코드에서 바로 동작합니다.

##### 추가 리소스 {#_additional_resources}

자세한 코드 예제가 포함된 포괄적인 마이그레이션 가이드는 다음을 참조하세요.

- [OpenAI TTS 마이그레이션 가이드](./text-to-speech.md)
- [제공자에 독립적인 TTS 코드 작성하기](../models/audio/speech.md#_writing_provider_agnostic_code)

## 1.0.0-SNAPSHOT으로 업그레이드하기 {#upgrading-to-1-0-0-snapshot}

### 개요 {#_overview}

1.0.0-SNAPSHOT 버전에는 아티팩트 ID, 패키지 이름 및 모듈 구조에 상당한 변경 사항이 포함되어 있습니다.
이 섹션에서는 SNAPSHOT 버전 사용에 특화된 안내를 제공합니다.

### 스냅샷 저장소 추가 {#_add_snapshot_repositories}

1.0.0-SNAPSHOT 버전을 사용하려면 빌드 파일에 스냅샷 저장소를 추가해야 합니다.
자세한 방법은 시작하기(Getting Started) 가이드의 [스냅샷 - 스냅샷 저장소 추가](../get-started/project-setup.md#_snapshots_add_snapshot_repositories) 섹션을 참조하세요.

### 의존성 관리 업데이트 {#_update_dependency_management}

빌드 구성에서 Spring AI BOM 버전을 `1.0.0-SNAPSHOT`으로 업데이트합니다.
의존성 관리 구성에 대한 자세한 안내는 시작하기 가이드의 [의존성 관리](../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.

### 아티팩트 ID, 패키지 및 모듈 변경 사항 {#_artifact_id_package_and_module_changes}

1.0.0-SNAPSHOT에는 아티팩트 ID, 패키지 이름 및 모듈 구조에 대한 변경 사항이 포함되어 있습니다.

자세한 내용은 다음을 참조하세요.
- [공통 아티팩트 ID 변경 사항](./archive.md#common-artifact-id-changes)
- [공통 패키지 변경 사항](./archive.md#common-package-changes)
- [공통 모듈 구조](./archive.md#common-module-structure)

## 1.0.0-RC1로 업그레이드하기 {#upgrading-to-1-0-0-RC1}

OpenRewrite 레시피를 사용하여 1.0.0-RC1 업그레이드 프로세스를 자동화할 수 있습니다.
이 레시피는 해당 버전에 필요한 수많은 코드 변경 사항을 적용하는 데 도움이 됩니다.
레시피 및 사용 지침은 [Arconia Spring AI Migrations](https://github.com/arconia-io/arconia-migrations/blob/main/docs/spring-ai.md)에서 확인할 수 있습니다.

### 주요 변경 사항(Breaking Changes) {#_breaking_changes_2}

#### Chat Client 및 Advisor {#_chat_client_and_advisors}

최종 사용자 코드에 영향을 미치는 주요 변경 사항은 다음과 같습니다.

- `VectorStoreChatMemoryAdvisor`:

  - 상수 `CHAT_MEMORY_RETRIEVE_SIZE_KEY`의 이름이 `TOP_K`로 변경되었습니다.
  - 상수 `DEFAULT_CHAT_MEMORY_RESPONSE_SIZE`(값: 100)의 이름이 `DEFAULT_TOP_K`로 변경되었으며 기본값이 20으로 바뀌었습니다.

- 상수 `CHAT_MEMORY_CONVERSATION_ID_KEY`의 이름이 `CONVERSATION_ID`로 변경되었고, `AbstractChatMemoryAdvisor`에서 `ChatMemory` 인터페이스로 이동되었습니다.
  import 문을 `org.springframework.ai.chat.memory.ChatMemory.CONVERSATION_ID`를 사용하도록 업데이트하세요.

##### Advisor의 독립형 템플릿 (Self-contained Templates) {#_self_contained_templates_in_advisors}

프롬프트 증강(prompt augmentation)을 수행하는 기본 내장 advisor들이 독립형 템플릿을 사용하도록 업데이트되었습니다.
이는 각 advisor가 다른 advisor의 템플릿 처리 및 프롬프트 결정에 영향을 주거나 받지 않고 자체적으로 템플릿 작업을 수행할 수 있도록 하기 위함입니다.

**다음 advisor에 커스텀 템플릿을 제공하고 있었다면, 예상되는 모든 플레이스홀더가 포함되어 있는지 확인하고 업데이트해야 합니다.**

- `QuestionAnswerAdvisor`는 다음과 같은 플레이스홀더가 포함된 템플릿을 필요로 합니다([자세한 내용](../rag/index.md#_questionansweradvisor) 참조).

  - 사용자 질문을 받기 위한 `query` 플레이스홀더
  - 검색된 컨텍스트를 받기 위한 `question_answer_context` 플레이스홀더

- `VectorStoreChatMemoryAdvisor`는 다음과 같은 플레이스홀더가 포함된 템플릿을 필요로 합니다([자세한 내용](../memory/chat-memory.md#_vectorstorechatmemoryadvisor) 참조).

  - 원본 시스템 메시지를 받기 위한 `instructions` 플레이스홀더
  - 검색된 대화 메모리를 받기 위한 `long_term_memory` 플레이스홀더

#### 관측 가능성(Observability) {#_observability}

- 콘텐츠 관측(content observation)이 트레이싱(tracing) 대신 로깅을 사용하도록 리팩터링되었습니다([ca843e8](https://github.com/spring-projects/spring-ai/commit/ca843e85887aa1da6300c77550c379c103500897)).

  - 콘텐츠 관측 필터를 로깅 핸들러로 대체
  - 용도를 더 명확히 반영하도록 구성 프로퍼티 이름 변경:

    - `include-prompt` → `log-prompt`
    - `include-completion` → `log-completion`
    - `include-query-response` → `log-query-response`

  - 트레이스 인식(trace-aware) 로깅을 위한 `TracingAwareLoggingObservationHandler` 추가
  - `micrometer-tracing-bridge-otel`을 `micrometer-tracing`으로 대체
  - 이벤트 기반 트레이싱을 제거하고 직접 로깅하는 방식으로 전환
  - OTel SDK에 대한 직접적인 의존성 제거
  - 관측 프로퍼티(`ChatClientBuilderProperties`, `ChatObservationProperties`, `ImageObservationProperties`)에서 `includePrompt`를 `logPrompt`로 이름 변경

#### Chat Memory Repository 모듈 및 자동 구성 이름 변경 {#_chat_memory_repository_module_and_autoconfiguration_renaming}

코드베이스 전반에 걸쳐 repository 접미사를 추가하여 채팅 메모리 컴포넌트의 명명 규칙을 표준화했습니다.
이 변경 사항은 Cassandra, JDBC, Neo4j 구현체에 적용되며, 명확성을 위해 아티팩트 ID, Java 패키지 이름 및 클래스 이름에 영향을 줍니다.

#### 아티팩트 ID {#_artifact_ids}

메모리 관련 모든 아티팩트가 일관된 패턴을 따릅니다.

- `spring-ai-model-chat-memory-**` → `spring-ai-model-chat-memory-repository-**`
- `spring-ai-autoconfigure-model-chat-memory-**` → `spring-ai-autoconfigure-model-chat-memory-repository-**`
- `spring-ai-starter-model-chat-memory-**` → `spring-ai-starter-model-chat-memory-repository-**`

#### Java 패키지 {#_java_packages}

- 패키지 경로에 `.repository.` 세그먼트가 포함됩니다.
- 예: `org.springframework.ai.chat.memory.jdbc` → `org.springframework.ai.chat.memory.repository.jdbc`

#### 구성 클래스 {#_configuration_classes}

- 주요 자동 구성(autoconfiguration) 클래스가 이제 `Repository` 접미사를 사용합니다.
- 예: `JdbcChatMemoryAutoConfiguration` → `JdbcChatMemoryRepositoryAutoConfiguration`

#### 프로퍼티 {#_properties}

- 구성 프로퍼티 이름이 `spring.ai.chat.memory.<storage>…`에서 `spring.ai.chat.memory.repository.<storage>…`로 변경되었습니다.

***필수 마이그레이션 작업:***
- 새로운 아티팩트 ID를 사용하도록 Maven/Gradle 의존성을 업데이트합니다.
- 이전 패키지 또는 클래스 이름을 사용하던 import 문, 클래스 참조 또는 구성을 업데이트합니다.

#### Message Aggregator 리팩터링 {#_message_aggregator_refactoring}

##### 변경 사항 {#_changes}

- `MessageAggregator` 클래스가 `spring-ai-client-chat` 모듈의 `org.springframework.ai.chat.model` 패키지에서 `spring-ai-model` 모듈(동일한 패키지 이름)로 이동되었습니다.
- `aggregateChatClientResponse` 메서드가 `MessageAggregator`에서 제거되고, `org.springframework.ai.chat.client` 패키지의 새로운 클래스 `ChatClientMessageAggregator`로 이동되었습니다.

##### 마이그레이션 가이드 {#_migration_guide}

`MessageAggregator`의 `aggregateChatClientResponse` 메서드를 직접 사용하고 있었다면 새 `ChatClientMessageAggregator` 클래스를 대신 사용해야 합니다.

```java
// 변경 전
new MessageAggregator().aggregateChatClientResponse(chatClientResponses, aggregationHandler);

// 변경 후
new ChatClientMessageAggregator().aggregateChatClientResponse(chatClientResponses, aggregationHandler);
```

적절한 import 문을 추가하는 것을 잊지 마세요.

```java
import org.springframework.ai.chat.client.ChatClientMessageAggregator;
```

#### Watson {#_watson}

Watson AI 모델은 새로운 채팅 생성 모델이 제공됨에 따라 구식으로 간주되는 이전 텍스트 생성 기반이었기 때문에 제거되었습니다.
향후 Spring AI 버전에서 Watson이 다시 지원되기를 기대합니다.

#### MoonShot 및 QianFan {#_moonshot_and_qianfan}

Moonshot과 Qianfan은 중국 외부에서 접근할 수 없기 때문에 제거되었습니다.
해당 모델들은 Spring AI Community 리포지토리로 이동되었습니다.

#### 제거된 벡터 저장소(Vector Store) {#_removed_vector_store}

- HanaDB 벡터 저장소 자동 구성을 제거했습니다([f3b4624](https://github.com/spring-projects/spring-ai/commit/f3b46244942c5072c2e2fa89e62cde71c61bbf25)).

#### 메모리 관리 {#_memory_management}

- CassandraChatMemory 구현체를 제거했습니다([11e3c8f](https://github.com/spring-projects/spring-ai/commit/11e3c8f9a6636d77f203968b83625d3e5694c408)).
- 채팅 메모리 advisor 계층 구조를 단순화하고 지원 중단된 API를 제거했습니다([848a3fd](https://github.com/spring-projects/spring-ai/commit/848a3fd31fadd07c9ba77f6dc30425389d095e9a)).
- JdbcChatMemory에서 지원 중단된 항목들을 제거했습니다([356a68f](https://github.com/spring-projects/spring-ai/commit/356a68f15eea07a040bd27c66442472fc55e6475)).
- 명확성을 위해 채팅 메모리 리포지토리 아티팩트를 리팩터링했습니다([2d517ee](https://github.com/spring-projects/spring-ai/commit/2d517eec5cd7ce5f88149b876ed57a06ad353e11)).
- 명확성을 위해 채팅 메모리 리포지토리 자동 구성 및 Spring Boot 스타터를 리팩터링했습니다([f6dba1b](https://github.com/spring-projects/spring-ai/commit/f6dba1bf083d847cdc07888ba62746683e3d61bb)).

#### 메시지 및 템플릿 API {#_message_and_template_apis}

- 지원 중단된 UserMessage 생성자를 제거했습니다([06edee4](https://github.com/spring-projects/spring-ai/commit/06edee406978d172a1f87f4c7b255282f9d55e4c)).
- 지원 중단된 PromptTemplate 생성자를 제거했습니다([722c77e](https://github.com/spring-projects/spring-ai/commit/722c77e812f3f3ea40cf2258056fcf1578b15c62)).
- Media에서 지원 중단된 메서드를 제거했습니다([228ef10](https://github.com/spring-projects/spring-ai/commit/228ef10bfbfe279d7d09f2a7ba166db873372118)).
- StTemplateRenderer 리팩터링: supportStFunctions의 이름을 validateStFunctions로 변경했습니다([0e15197](https://github.com/spring-projects/spring-ai/commit/0e15197298c0848b78a746f3d740191e6a6aee7a)).
- 위치 이동 후 남아 있던 TemplateRender 인터페이스를 제거했습니다([52675d8](https://github.com/spring-projects/spring-ai/commit/52675d854ccecbc702cec24c4f070520eca64938)).

#### 추가 Client API 변경 사항 {#_additional_client_api_changes}

- ChatClient 및 Advisor에서 지원 중단된 항목들을 제거했습니다([4fe74d8](https://github.com/spring-projects/spring-ai/commit/4fe74d886e26d52abf6f2f5545264d422a0be4b2)).
- OllamaApi 및 AnthropicApi에서 지원 중단된 항목들을 제거했습니다([46be898](https://github.com/spring-projects/spring-ai/commit/46be8987d6bc385bf74b9296aa4308c7a8658d2f)).

#### 패키지 구조 변경 사항 {#_package_structure_changes}

- spring-ai-model 내 패키지 간 순환 참조(inter-package dependency cycles)를 제거했습니다([ebfa5b9](https://github.com/spring-projects/spring-ai/commit/ebfa5b9b2cc2ab0d20e25dc6128c4b1c9c327f89)).
- MessageAggregator를 spring-ai-model 모듈로 이동했습니다([54e5c07](https://github.com/spring-projects/spring-ai/commit/54e5c07428909ceec248e3bbd71e2df4b0812e49)).

#### 의존성 {#_dependencies}

- spring-ai-openai에서 사용되지 않는 json-path 의존성을 제거했습니다([9de13d1](https://github.com/spring-projects/spring-ai/commit/9de13d1b2fdb67219dc7afbf319ade789784f2b9)).

### 동작 변경 사항 {#_behavior_changes}

#### Azure OpenAI {#_azure_openai}

- 깔끔한 자동 구성을 지원하는 Azure OpenAI용 Entra ID ID 관리 기능을 추가했습니다([3dc86d3](https://github.com/spring-projects/spring-ai/commit/3dc86d33ce90ebd68ec3997a0eb4704ab7774e99)).

### 일반 정리 작업 {#_general_cleanup}

- 지원 중단(deprecated)된 모든 코드를 정리했습니다([76bee8c](https://github.com/spring-projects/spring-ai/commit/76bee8ceb2854839f93a6c52876f50bb24219355) 및 [b6ce7f3](https://github.com/spring-projects/spring-ai/commit/b6ce7f3e4a7aafe6b9031043f63813dde6e73605)).