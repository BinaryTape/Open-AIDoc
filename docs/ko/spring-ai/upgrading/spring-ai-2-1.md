# 2.1로 업그레이드

## 2.1.1로 업그레이드 {#upgrading-to-2-1-1}

### Google GenAI Java SDK 2.x {#_google_genai_java_sdk_2_x}

Google GenAI 모듈이 이제 1.x에서 업그레이드되어 [Google GenAI Java SDK](https://github.com/googleapis/java-genai)의 2.x 버전을 사용합니다.
이 모듈들은 SDK 버전 2.7.0 이상을 필요로 합니다.

#### 영향 {#_impact}

- SDK는 이제 API 키로 인증하는 Gemini Developer API 클라이언트의 요청을 `v1beta` 대신 API의 `v1` 버전으로 보냅니다.
  `v1` 버전은 안정(stable) 버전이지만 제공하는 기능이 더 적습니다.
  작성 시점 기준으로 함수 호출(function calling)과 JSON 출력을 거부하며, 컨텍스트 캐싱(context caching), 프리뷰 모델 및 `-latest` 모델 별칭은 `v1beta`에서만 제공됩니다.
- Spring AI가 Gemini Developer API용으로 빌드하는 클라이언트는 계속해서 `v1beta`를 사용합니다: 자동 구성된 채팅 클라이언트, 임베딩, 이미지, TTS(text-to-speech) 및 텍스트 변환(transcription) 연결 상세 정보의 클라이언트가 이에 해당합니다.
  이들에게는 변경 사항이 없으며, 자체 버전을 유지하는 Vertex AI에도 변경 사항이 없습니다.
  SDK의 `GOOGLE_GENAI_API_VERSION` 환경 변수가 설정된 경우, 이러한 클라이언트는 해당 변수가 지정한 버전을 대신 사용합니다.
  SDK는 Vertex AI 클라이언트를 포함한 모든 클라이언트에 해당 변수를 적용하며, 지정된 버전을 그대로 사용합니다.
  Gemini Developer API에는 `v1beta`를, Vertex AI에는 `v1beta1`을 선택하는 `beta` 값을 사용하는 것을 권장합니다.
- 사용자가 직접 빌드한 `Client`는 `v1` 기본값을 갖습니다.
  아래의 변경 사항을 적용하지 않으면 툴을 사용하는 채팅 호출은 `Function calling is not enabled for api version v1` 오류와 함께 실패하고, 프리뷰 모델 호출은 `404` 오류와 함께 실패합니다.

#### 마이그레이션 {#_migration}

Gemini Developer API용으로 직접 빌드하는 클라이언트에 API 버전을 설정하세요:

```java
// 변경 전
Client genAiClient = Client.builder()
    .apiKey(System.getenv("GOOGLE_API_KEY"))
    .build();

// 변경 후
Client genAiClient = Client.builder()
    .apiKey(System.getenv("GOOGLE_API_KEY"))
    .httpOptions(HttpOptions.builder().apiVersion("v1beta").build())
    .build();
```

SDK의 `GOOGLE_GENAI_API_VERSION=beta` 환경 변수도 이러한 클라이언트에 대해 동일한 효과를 냅니다.

### Markdown Document Reader {#_markdown_document_reader}

#### 변경 사항: `String` 생성자가 단일 리소스를 읽음 {#_changed_the_string_constructors_read_a_single_resource}

`MarkdownDocumentReader`의 `String` 생성자는 이제 다른 문서 리더들과 마찬가지로 `PathMatchingResourcePatternResolver` 대신 `DefaultResourceLoader`를 사용하여 위치(location)를 확인합니다.

##### 영향 {#_impact_2}

- `classpath:docs/guide.md`와 같이 패턴이 없는 위치는 이전과 동일하게 읽힙니다.
- `classpath:docs/**.md`와 같은 위치 패턴이나 `classpath**:`로 시작하는 위치는 `IllegalArgumentException`과 함께 거부됩니다.

##### 마이그레이션 {#_migration_2}

패턴과 일치하는 모든 리소스를 읽으려면 `ResourcePatternResolver`로 리소스를 조회한 후 `List<Resource>`를 받는 생성자에 전달하세요:

```java
// 변경 전
MarkdownDocumentReader reader = new MarkdownDocumentReader("classpath:docs/*.md", config);

// 변경 후
Resource[] resources = new PathMatchingResourcePatternResolver().getResources("classpath:docs/*.md");
MarkdownDocumentReader reader = new MarkdownDocumentReader(List.of(resources), config);
```

### Redis Vector Store `searchByText` 필터 값 이스케이프 {#_redis_vector_store_searchbytext_filter_values_escaped}

`RedisVectorStore.searchByText`에 전달된 필터 표현식이 `field == 'value'` 형태일 때, 해당 값이 RediSearch TAG 절에 배치되기 전에 이스케이프 처리되어 항상 리터럴로 매칭됩니다.

#### 영향 {#_impact_3}

이전에는 `-`, `.`, `@` 또는 `:`와 같은 문자가 포함된 값을 수동으로 이스케이프하지 않으면 RediSearch 구문 오류가 발생했습니다.
이제 수동으로 이스케이프된 값은 한 번 더 이스케이프되어 더 이상 어떤 문서와도 일치하지 않습니다.
예를 들어 `tenant == 'tenant\-a'`는 이제 `tenant-a` 대신 리터럴 태그 값인 `tenant\-a`와 일치하게 됩니다.

`|` 또는 `*`와 같이 값 내에 사용된 RediSearch 쿼리 구문도 더 이상 해석되지 않습니다.

#### 마이그레이션 {#_migration_3}

`field == 'value'` 필터 표현식의 값에서 수동 이스케이프 처리를 제거하세요:

```java
// 변경 전
vectorStore.searchByText("query", "content", 10, "tenant == 'tenant\\-a'");

// 변경 후
vectorStore.searchByText("query", "content", 10, "tenant == 'tenant-a'");
```

RediSearch 쿼리 구문을 사용하려면 `==` 축약 표기 대신 `@tenant:{tenant\-a | tenant\-b}`와 같이 원시(raw) 쿼리 절을 직접 전달하세요.
원시 쿼리 절은 쿼리에 있는 그대로 추가되므로 신뢰할 수 없는 입력이 포함되어서는 안 됩니다.

## 2.1.0으로 업그레이드 {#upgrading-to-2-1-0}

### Spring Boot 4.2 {#_spring_boot_4_2}

Spring AI 2.1은 Spring Boot 4.2를 기반으로 빌드되었으며, Spring AI 2.0은 Spring Boot 4.1을 기반으로 빌드되었습니다.
Spring AI 2.1과 함께 애플리케이션을 Spring Boot 4.2로 업그레이드하세요.

### 2.1의 새로운 기능 {#_new_in_2_1}

다음 기능들은 새롭게 추가되었으며 별도의 마이그레이션이 필요하지 않습니다:

- `VectorStore.upsert(…)`는 직접 계산한 임베딩과 함께 문서를 작성하며, 동일한 ID를 가진 문서를 대체합니다.
  [사용자 제공 임베딩 작성](../rag/vector-store/index.md#writing-precomputed-embeddings)을 참고하세요.
- `VectorStoreRetriever.similaritySearch(float[], SearchRequest)`는 저장소의 임베딩 모델 없이 직접 계산한 쿼리 임베딩으로 검색합니다.
  [사용자 제공 쿼리 임베딩으로 검색](../rag/vector-store/index.md#searching-with-precomputed-embeddings)을 참고하세요.
- 세션 메모리(Session memory)는 툴 호출을 포함한 대화를 이벤트 로그 형태로 보관하고, 대화가 커지면 이를 압축합니다.
  사용 중단(deprecated)된 `ChatMemory` API를 대체합니다. [Chat Memory](#_chat_memory) 및 [Session Memory](../memory/session/index.md)를 참고하세요.
- 툴 호출 확인(Tool call confirmation)은 사용자가 툴 호출이 실행되기 전에 이를 승인할 수 있도록 툴 호출 루프를 일시 중지합니다.
  [툴 호출 확인](../tools/confirmation.md)을 참고하세요.
- `OpenAiResponsesChatModel`은 `OpenAiChatModel`의 Chat Completions API와 더불어 OpenAI Responses API를 지원합니다.
  [OpenAI Responses API](../integrations/models/openai/responses.md)를 참고하세요.
- `DecisionModel`은 새로운 모델 API이며, 다음 섹션에서 설명합니다.

### Decision Models {#_decision_models}

#### 신규: `DecisionModel` API {#_new_decisionmodel_api}

`org.springframework.ai.decision`에 위치한 새로운 `DecisionModel` API는 예/아니오, 여러 카테고리 중 하나 또는 척도의 특정 레벨과 같이 정해진 결과 집합 중에서 선택하고, 각 결과의 확률을 보고합니다.
이는 다른 모델 API의 형태를 따릅니다: `DecisionPrompt`가 입력되고, `DecisionResponse`가 출력되며, `DecisionOptions`를 통해 호출을 조정합니다.
세 가지 구현체를 사용할 수 있습니다:

- `OpenAiDecisionModel`: OpenAI Decisions API를 기반으로 하며, `spring.ai.openai.decision` 아래에서 OpenAI 스타터에 의해 자동 구성됩니다.
  [OpenAI Decision Models](../integrations/models/openai/decision.md)를 참고하세요.
- `OllamaDecisionModel`: `spring-ai-systemone`의 `SystemOneClient`를 통해 Ollama `/v1/systemone` 엔드포인트를 기반으로 동작하며, 기본 모델인 `d1-omni:600m`과 시작 시 결정 모델을 가져오는 `spring.ai.ollama.init.decision` 설정을 포함하여 `spring.ai.ollama.decision` 아래에서 Ollama 스타터에 의해 자동 구성됩니다.
  [Ollama Decision Models](../integrations/models/ollama/decision.md)를 참고하세요.
- `SystemOneDecisionModel`: `/v1/systemone` 엔드포인트용으로 설계되었으며, `spring-ai-systemone` 모듈의 프로토콜 `SystemOneClient`를 포함하여 TypeSafe, Laya, llmman, Ollama 및 기타 호환 가능한 추론 서비스와 함께 사용할 수 있고, `spring.ai.systemone` 아래에서 `spring-ai-starter-model-systemone` 스타터에 의해 자동 구성됩니다.
  [System One Decision Models](../integrations/models/systemone.md)를 참고하세요.

결정 모델은 `decision` 작업 이름으로 관찰(observation)되며, 새로운 `spring-ai-autoconfigure-model-decision-observation` 모듈이 토큰 사용량 메트릭을 추가합니다.
[Decision Models](../models/decision.md)를 참고하세요.

### Message Parts {#_message_parts}

#### 신규: `AssistantMessage` 및 `UserMessage`의 정렬된 `MessagePart` 콘텐츠 {#_new_ordered_messagepart_content_on_assistantmessage_and_usermessage}

`AssistantMessage` 및 `UserMessage`는 이제 `getParts()`를 통해 액세스할 수 있는 `MessagePart` 엔트리(`TextPart`, `ReasoningPart`, `ToolCallPart`, `ToolResultPart`, `MediaPart`, `UnknownPart`)의 정렬된 목록으로 콘텐츠를 보유합니다.
`getText()`, `getMedia()`, `getToolCalls()` 및 새로 추가된 `getReasoning()`은 파트(part)들에 대한 뷰(view)입니다.
[Message Parts](../models/chat.md#message-parts)를 참고하세요.

##### 영향 {#_impact_4}

생성자와 기존 빌더 메서드는 계속 작동하며 텍스트, 툴 호출, 미디어 순서로 파트를 생성하므로 코드를 변경할 필요가 없습니다.

- `getMedia()` 및 `getToolCalls()`는 수정할 수 없는(unmodifiable) 리스트를 반환합니다. 반환된 리스트를 직접 수정하는 대신 빌더를 통해 미디어와 툴 호출을 추가하세요.
- 두 메시지 유형의 `equals()` 및 `hashCode()`는 파트를 비교하므로 이제 미디어도 동등성 비교에 참여합니다. `Media`는 id, MIME 타입 및 데이터를 기반으로 값 동등성을 갖게 되었습니다(name은 임의의 값으로 기본 설정되므로 제외됨).
- 파트는 있지만 텍스트 파트가 없는 메시지는 빈 텍스트를 갖습니다. `getText()`는 파트가 전혀 없는 메시지에 대해서만 `null`을 반환합니다.
- `mutate()`에 의해 반환된 빌더와 같이 이미 파트를 보유하고 있는 빌더에서 기존 레거시 세터는 파트를 추가하는 대신 해당 타입의 파트를 인플레이스(in place)로 대체합니다: `content(…)`는 텍스트 파트를, `toolCalls(…)`는 툴 호출 파트를, `media(…)`는 미디어 파트를 대체하며, `ToolResponseMessage`의 `responses(…)`는 툴 결과 파트를 대체합니다.
  기존 텍스트 파트를 유지하고 파트 끝에 새 텍스트 파트를 추가하려면 대신 `part(TextPart.of(…))`를 사용하세요.

##### 지원 중단(Deprecated) {#_deprecated}

다음 항목들은 한 번의 릴리스 동안 여전히 작성되거나 허용되지만 이후 제거될 예정입니다.

- AbstractMessage의 모든 서브클래스에 대한 protected `textContent` 필드는 유지되지만, `getText()`를 통해 접근해야 합니다.
- `AssistantMessage` 및 `UserMessage`의 protected `media` 필드는 이를 읽는 서브클래스를 위해 유지됩니다.
- `ToolResponseMessage`의 protected `responses` 필드는 이를 읽는 서브클래스를 위해 유지됩니다.

#### 신규: 파트(Part) 스트리밍 규약 {#_new_streaming_contract_for_parts}

스트리밍된 청크는 인덱싱된 부분 파트(`StreamingParts`)와 응답 ID를 전달하며, `MessageAggregator`는 이들로부터 완전한 파트를 재구성합니다.
`getText()`만 읽는 원시 `ChatModel.stream()` 구독자는 이전과 완전히 동일하게 텍스트 델타를 보게 됩니다.
추론(Reasoning) 델타는 이제 `ReasoningPart`에 텍스트를 담아 전달합니다.

##### 영향 {#_impact_5}

스트리밍된 청크는 절대 `null` 텍스트를 갖지 않으므로 `map(AssistantMessage::getText).collect(Collectors.joining())` 코드는 계속 작동합니다.
API가 툴 호출 인수를 스트리밍하는 챗 모델(Anthropic, OpenAI Chat Completions 및 Responses, Bedrock Converse, DeepSeek)은 이전과 마찬가지로 전체 호출이 한 번 도착하기 전에 각 인수 델타를 부분 `ToolCallPart`를 담은 청크로 방출합니다.
부분 `ToolCallPart`는 툴 호출이 아닙니다: `getToolCalls()` 및 `hasToolCalls()`는 이를 건너뛰므로 아무것도 실행되지 않으며, `MessageAggregator`도 이를 건너뛰므로 채팅 메모리에 절대 저장되지 않습니다.
`ChatClient`는 UI가 진행 중인 호출을 표시할 수 있도록 이러한 청크를 통과시킵니다. 텍스트를 포함하지 않으므로 `.stream().content()`에는 영향을 주지 않습니다.
[툴 호출 인수 스트리밍](../tools/loop.md#streaming-tool-call-arguments)을 참고하세요.

2.1.0-M1 및 2.1.0-RC1에서 `MessageAggregator`는 부분 `ToolCallPart`의 인수를 해당 호출에 추가했습니다.
이제는 이를 건너뛰므로, 툴 호출을 오직 부분 `ToolCallPart`로만 스트리밍하는 커스텀 챗 모델은 해당 툴 호출이 없는 메시지로 집계됩니다.
이러한 챗 모델은 내장 챗 모델과 마찬가지로 델타와 동일한 인덱스에 완전한 `ToolCallPart`도 방출해야 합니다.

### Anthropic {#_anthropic}

#### 변경 사항: Anthropic Java SDK 3.x {#_changed_anthropic_java_sdk_3_x}

Anthropic 모듈이 이제 Java SDK `3.8.0` 및 API 버전 `2026-10-21`을 사용합니다.
명시적인 기본값을 포함하여 모델 기본값 및 요청 옵션에서 `temperature`, `topP`, `topK`를 제거하세요.
레거시 `.options` 별칭을 포함하여 `spring.ai.anthropic.chat.temperature`, `spring.ai.anthropic.chat.top-p`, `spring.ai.anthropic.chat.top-k`를 제거하세요.
유지된 Java 메서드와 Boot 프로퍼티는 `2.1.0`부터 지원 중단(deprecated)되었으며, 레거시 별칭은 `2.0.0`부터 계속 지원 중단 상태입니다.
모델 기본값 및 요청 옵션의 샘플링 값은 무시되며 `WARN` 메시지가 기록됩니다.

API 키는 이제 `X-Api-Key` 대신 `Authorization: Bearer`를 사용합니다.
이전 헤더에 의존하는 프록시, 인터셉터 및 헤더 허용 목록(allowlist)을 업데이트하세요.
자세한 내용은 [Anthropic Java SDK 3.x 마이그레이션](./anthropic-sdk.md#anthropic-sdk-3)을 참고하세요.

#### 변경 사항: 사고(Thinking) 과정이 단일 Generation의 `ReasoningPart`로 반환됨 {#_changed_thinking_is_returned_as_reasoningparts_of_a_single_generation}

`AnthropicChatModel`은 응답의 모든 콘텐츠 블록을 블록 순서대로 하나의 `MessagePart`에 매핑합니다: 사고(thinking) 및 수정/삭제된 사고(redacted thinking)는 서명이나 수정된 블록 데이터를 페이로드로 갖는 `ReasoningPart`가 되며, Spring AI가 아직 모델링하지 않은 블록(서버 툴 사용, 서버 툴 결과, 컨테이너 업로드)은 누락되지 않고 `UnknownPart`가 됩니다.
어시스턴트 메시지는 파트 순서대로 Anthropic에 재생(replay)되므로, 서명된 사고 블록은 그것이 타당성을 입증한 툴 호출 앞에 유지되고 서버 툴 블록은 도착했을 때의 JSON 형태로 다시 전달됩니다. 다른 공급자가 생성한 추론 및 `UnknownPart`는 재생되지 않습니다.
[응답 구조](../integrations/models/anthropic/chat.md#_response_structure)를 참고하세요.

##### 영향 {#_impact_6}

- 비스트리밍 응답은 단일 `Generation`을 갖습니다. 별도의 사고 및 수정된 사고 세대는 사라졌습니다.
  추론 내용은 `getResult().getOutput().getReasoning()`에서 읽으세요.
- 패키지 프라이빗인 `AnthropicChatModel.AnthropicAssistantMessage`는 `anthropicThinkingContents` 메타데이터 엔트리와 함께 제거되었습니다.
  이전 버전에서 작성된 채팅 메모리에서 복원된 메시지는 재생 시 사고 블록을 잃게 됩니다.
- `signature` 및 `data` 메타데이터 키는 더 이상 비스트리밍 응답에 설정되지 않습니다.
- 수정된 사고 `ReasoningPart`는 텍스트를 갖지 않으며, 페이로드 종류는 `AnthropicChatModel.PAYLOAD_REDACTED_THINKING`입니다.

##### 지원 중단(Deprecated) {#_deprecated_2}

스트리밍된 청크는 한 번의 릴리스 동안 여전히 `thinking` (`AnthropicChatModel.THINKING_METADATA_KEY`), `thinkingText` (`AnthropicChatModel.THINKING_TEXT_METADATA_KEY`), `signature`, `data` 메타데이터 키를 전달합니다. 대신 청크의 파트를 읽으세요.

### Google GenAI {#_google_genai}

#### 변경 사항: 후보(Candidate)당 하나의 `Generation`, 정렬된 메시지 파트 포함 {#_changed_one_generation_per_candidate_with_ordered_message_parts}

`GoogleGenAiChatModel`은 이제 응답 후보당 하나의 `Generation`을 반환하며, 해당 메시지는 Gemini 파트들을 순서대로 담고 있습니다: 사고는 `ReasoningPart`, 텍스트는 `TextPart`, 함수 호출은 `ToolCallPart`, 인라인 데이터는 `MediaPart`, 서버 측 툴 호출 및 응답, 실행 가능한 코드, 코드 실행 결과 및 파일 데이터는 `UnknownPart`로 포함됩니다.
각 사고 서명은 이를 전달한 파트의 `OpaquePayload`이며, 동일한 파트에서 재생됩니다.
[Message Parts](../integrations/models/google-genai/chat.md#message-parts)를 참고하세요.

##### 영향 {#_impact_7}

- `includeThoughts`가 활성화된 경우에도 사고는 더 이상 `isThought` 메타데이터 키로 플래그가 지정된 별도의 생성이 아니며, 함수 호출 후보가 사고, 툴 호출, 답변 생성으로 분할되지 않습니다.
  `getResult()`는 전체 후보이므로 `ChatClient…content()`는 첫 번째 사고 대신 답변을 반환합니다.
  `AssistantMessage.getReasoning()`을 사용하여 사고를 읽으세요.
- 동일한 후보 내에서 함수 호출보다 앞에 나오는 텍스트는 메시지 텍스트의 일부가 됩니다.
- 서버 측 툴 파트, 실행 가능한 코드 및 코드 실행 결과는 메시지가 재생될 때 누락되지 않고 Gemini로 다시 전송됩니다.
- 스트리밍된 청크는 위의 스트리밍 규약에 설명된 대로 응답 ID와 인덱싱된 부분 파트를 전달합니다.

##### 마이그레이션 {#_migration_4}

`getResults()`를 반복 순회하고 `isThought` 메타데이터 키로 필터링하는 코드를 대체하세요:

```java
// 변경 전
List<String> thoughts = response.getResults().stream()
    .filter(g -> Boolean.TRUE.equals(g.getOutput().getMetadata().get("isThought")))
    .map(g -> g.getOutput().getText())
    .toList();

// 변경 후
List<String> thoughts = response.getResult().getOutput().getReasoning().stream()
    .map(ReasoningPart::text)
    .toList();
```

##### 제거됨 {#_removed}

- 2.0.x 라인에 추가되었던 `GoogleGenAiChatModel.THOUGHT_METADATA_KEY` 및 이 키가 지정한 `isThought` 메타데이터 키가 제거되었습니다.
  2.0.x에서 작성된 채팅 메모리에서 복원된 메시지와 같이 여전히 이 키를 가지고 있는 어시스턴트 메시지는 더 이상 Gemini에 사고로 재생되지 않습니다: 해당 텍스트는 일반 텍스트로 전송되며 Gemini는 이를 수용합니다.

##### 지원 중단(Deprecated) {#_deprecated_3}

- `thoughtSignatures` 메시지 메타데이터 리스트는 여전히 작성되며, 파트에 서명이 없는 메시지의 서명을 재생하는 데 사용되지만, 파트 페이로드가 신뢰할 수 있는 단일 원천(source of truth)입니다.

### OpenAI Chat Completions {#_openai_chat_completions}

#### 변경 사항: `OpenAiChatModel`이 메시지 파트로부터 메시지를 구성함 {#_changed_openaichatmodel_builds_its_messages_from_message_parts}

`OpenAiChatModel`은 Chat Completions 응답의 각 선택지(choice)를 정렬된 메시지 파트에 매핑합니다: OpenAI 호환 서버의 `reasoning_content`(또는 `reasoning`) 필드는 `ReasoningPart`가 되고, 콘텐츠는 `TextPart`, 각 함수 툴 호출은 `ToolCallPart`, 오디오 출력은 `MediaPart`가 됩니다.
서버가 툴 호출에 대해 반환하는 추가 필드(예: `extra_content`의 Gemini 사고 서명)는 해당 `ToolCallPart`의 `OpaquePayload`가 됩니다(공급자 `OpenAiChatModel.CHAT_COMPLETIONS_PROVIDER`, 종류 `OpenAiChatModel.PAYLOAD_TOOL_CALL_ADDITIONAL_PROPERTIES`).
어시스턴트 메시지는 파트로부터 재생되며, 사용자 메시지 파트는 순서대로 전송되므로 텍스트와 미디어가 교차 배치될 수 있습니다.
[Message Parts](../integrations/models/openai/chat.md#message-parts)를 참고하세요.

##### 영향 {#_impact_8}

- 툴 호출만 있는 선택지는 더 이상 빈 `TextPart`를 보유하지 않습니다. `getText()`는 여전히 빈 문자열을 반환합니다.
- 페이로드가 없는 추론 파트는 다른 챗 모델이 생성한 것을 포함하여 `reasoning_content`로 재생됩니다. 예를 들어 암호화된 콘텐츠가 없는 추론 항목에 대해 `OpenAiResponsesChatModel`이 반환하는 추론 텍스트(Responses 호환 서버 뒤의 `gpt-oss` 등)가 이에 해당합니다.
  다른 공급자가 서명한 추론은 재생되지 않으며, 그러한 추론을 포함하고 있는 메시지의 어떤 추론도 재생되지 않습니다.
  `reasoning_content`를 거부하는 서버의 경우 `replayReasoningContent`를 `false`로 설정하세요.
- 스트리밍된 청크는 위의 스트리밍 규약에 설명된 대로 인덱싱된 부분 추론 및 텍스트 파트를 전달합니다.
- 서버가 한 턴의 툴 호출 델타와 함께 또는 그 이후에 스트리밍하는 텍스트는 더 이상 첫 번째 조각에서 잘리지 않습니다.

##### 지원 중단(Deprecated) {#_deprecated_4}

다음 메시지 메타데이터 키는 한 번의 릴리스 동안 여전히 작성되며 파트에 값이 없을 때 재생 시 읽힙니다. 대신 파트를 읽으세요.

- `reasoningContent`: `AssistantMessage.getReasoning()`을 사용하세요.
  스트리밍된 청크에서는 델타가 아니라 지금까지 누적된 추론을 담고 있습니다.
- `openai.tool_calls.additional_properties`: `ToolCallPart`의 페이로드를 사용하세요.

#### 변경 사항: API가 정의하지 않은 Finish Reason 유지 {#_changed_a_finish_reason_that_the_api_does_not_define_is_kept}

OpenAI 호환 공급자는 `eos`와 같이 OpenAI API가 정의하지 않은 finish reason을 보낼 수 있습니다.
이전에는 `OpenAiChatModel`이 이에 대해 `null`을 보고했습니다.
`ChatGenerationMetadata.getFinishReason()`은 이제 전송된 값을 그대로 반환합니다.
API가 정의하는 finish reason은 이전과 마찬가지로 `STOP`과 같은 이름으로 보고됩니다.

### DeepSeek {#_deepseek}

#### 변경 사항: `DeepSeekChatModel`이 메시지 파트로부터 메시지를 구성함 {#_changed_deepseekchatmodel_builds_its_messages_from_message_parts}

`DeepSeekChatModel`은 각 선택지를 정렬된 메시지 파트에 매핑합니다: `reasoning_content`는 `ReasoningPart`가 되고, 콘텐츠는 `TextPart`, 각 툴 호출은 `ToolCallPart`가 됩니다.
어시스턴트 메시지는 파트로부터 재생되며, 채팅 접두사 완성(prefix completion) 플래그는 새로운 `DeepSeekChatModel.PREFIX_METADATA_KEY` (`deepseek.prefix`) 메타데이터 엔트리로 처리되므로 일반 `AssistantMessage`가 두 가지를 모두 전달할 수 있습니다.
[Message Parts](../integrations/models/deepseek.md#message-parts)를 참고하세요.

##### 영향 {#_impact_9}

- 툴 호출만 있는 선택지는 더 이상 빈 `TextPart`를 보유하지 않습니다. `getText()`는 빈 문자열을 반환합니다.
- 콘텐츠가 전혀 없는 선택지는 `null` 대신 빈 텍스트를 갖습니다.
- 스트리밍 응답이 이제 추론을 유지합니다: 집계된 메시지가 `ReasoningPart`를 보유하며, 이는 DeepSeek 문서에서 툴이 포함된 요청의 모든 어시스턴트 메시지에 대해 사고 모드(thinking mode)일 때 요구하는 `reasoning_content`로 재생됩니다.
- 스트리밍된 메시지를 포함하여 이전 어시스턴트 메시지의 추론은 툴이 없는 요청에서도 `reasoning_content`로 전송되며, 이 경우 API는 이를 무시합니다.
- DeepSeek가 일반적으로 툴 호출 전에 스트리밍하는, 툴 호출과 동일한 스트리밍 청크로 전송된 추론이 더 이상 마지막 조각에서 잘리지 않습니다.
- 접두사(prefix) 플래그는 프롬프트의 마지막 메시지에서만 적용됩니다.

##### 지원 중단(Deprecated) {#_deprecated_5}

`DeepSeekAssistantMessage`는 향후 제거를 위해 지원 중단되었습니다.
`DeepSeekChatModel`은 여전히 이를 반환하므로 기존 타입 캐스팅은 계속 작동하며, 해당 접근자는 일반 `AssistantMessage` 상태에 대한 뷰입니다:

- `getReasoningContent()`는 `ReasoningPart`들의 텍스트를 결합하고 빌더의 `reasoningContent(…)`는 이를 대체합니다. 대신 `AssistantMessage.getReasoning()`을 사용하세요.
  `setReasoningContent(…)`는 불변 파트를 변경할 수 없습니다: 이는 `getReasoningContent()`가 반환하는 값과 재생되는 값을 재정의하며, `copy()` 또는 `mutate()`는 이 재정의된 값을 새 메시지의 추론 파트로 변환합니다.
- `getPrefix()`, `setPrefix(…)` 및 빌더의 `prefix(…)`는 `DeepSeekChatModel.PREFIX_METADATA_KEY` 메타데이터 엔트리를 읽고 씁니다. 대신 해당 엔트리를 직접 설정하세요.

##### 제거됨 {#_removed_2}

2.0.0부터 지원 중단되었던 `DeepSeekAssistantMessage.prefixAssistantMessage(…)` 팩토리 메서드가 제거되었습니다.

##### 마이그레이션 {#_migration_5}

```java
// 변경 전
String reasoning = ((DeepSeekAssistantMessage) response.getResult().getOutput()).getReasoningContent();
Message prefix = DeepSeekAssistantMessage.builder().content("```python\n").prefix(true).build();

// 변경 후
List<ReasoningPart> reasoning = response.getResult().getOutput().getReasoning();
Message prefix = AssistantMessage.builder()
	.content("```python\n")
	.properties(Map.of(DeepSeekChatModel.PREFIX_METADATA_KEY, true))
	.build();
```

예를 들어 `AssistantMessage.builder().part(ReasoningPart.of(…))`를 사용하여 접두사 메시지의 추론 콘텐츠를 `ReasoningPart`로 추가하세요.

#### 변경 사항: `DeepSeekChatModel`이 `DeepSeekApi.chatCompletionStreamRaw`를 통해 스트리밍함 {#_changed_deepseekchatmodel_streams_through_deepseekapi_chatcompletionstreamraw}

`DeepSeekChatModel`은 툴 호출 인수 델타를 스트리밍할 수 있도록 서버가 보낸 청크를 그대로 반환하는 새로운 `DeepSeekApi.chatCompletionStreamRaw`를 통해 스트리밍합니다.
`DeepSeekApi.chatCompletionStream`은 툴 호출의 청크를 계속 병합하며, `DeepSeekChatModel`에서는 더 이상 사용되지 않습니다.

##### 영향 {#_impact_10}

`chatCompletionStream`을 재정의하는 `DeepSeekApi` 서브클래스는 더 이상 `DeepSeekChatModel`에 의해 호출되지 않습니다.
`chatCompletionStream`만 스텁(stub) 처리하는 테스트 모의 객체(mock)는 `chatCompletionStreamRaw`에서 `null`을 반환하므로 스트리밍이 `NullPointerException`과 함께 실패합니다.

##### 마이그레이션 {#_migration_6}

`chatCompletionStream` 대신 `chatCompletionStreamRaw`를 재정의하거나 스텁 처리하세요.

### OpenAI Service Connections {#_openai_service_connections}

#### 신규: `OpenAiConnectionDetails` {#_new_openaiconnectiondetails}

OpenAI 자동 구성은 이제 Spring Boot의 `ConnectionDetails` 빈인 `OpenAiConnectionDetails`를 통해 베이스 URL과 API 키를 확인합니다.
기본적으로 이 빈은 `spring.ai.openai.base-url` 및 `spring.ai.openai.api-key` 프로퍼티를 기반으로 동작하므로 기존 구성은 그대로 작동합니다.
자체 `OpenAiConnectionDetails` 빈을 선언하면 이 두 프로퍼티보다 우선하며, `spring.ai.openai.chat.base-url` 및 `spring.ai.openai.chat.api-key`와 같은 모델 레벨 재정의는 여전히 최우선 순위를 갖습니다.
이는 예를 들어 Testcontainers나 Docker Compose를 통해 컨테이너에서 실행 중인 OpenAI 호환 서버를 OpenAI 모델이 바라보도록 지정하는 진입점 역할을 합니다.
[Connection Details](../integrations/models/openai/chat.md#_connection_details)를 참고하세요.

### Bedrock Converse {#_bedrock_converse}

#### 변경 사항: 응답이 정렬된 `MessagePart`들의 단일 Generation임 {#_changed_a_response_is_a_single_generation_of_ordered_messageparts}

`BedrockProxyChatModel`은 응답의 모든 콘텐츠 블록을 블록 순서대로 하나의 `MessagePart`에 매핑합니다: 텍스트는 `TextPart`, 툴 사용은 `ToolCallPart`, 서명되거나 수정된 추론은 서명이나 Base64 인코딩된 수정 콘텐츠를 페이로드로 갖는 `ReasoningPart`가 됩니다.
어시스턴트 메시지는 파트 순서대로 Bedrock에 재생되며, `UserMessage`의 파트들도 순서대로 전송되므로 텍스트와 미디어가 교차 배치될 수 있습니다.
스트리밍 응답은 이전에 누락되었던 추론을 이제 포함하므로, 확장된 사고(extended thinking)를 사용하는 스트리밍 툴 루프에서도 해당 추론이 재생됩니다.
[추론](../integrations/models/bedrock/converse.md#_reasoning)을 참고하세요.

##### 영향 {#_impact_11}

- 비스트리밍 응답은 단일 `Generation`을 갖습니다.
  여러 텍스트 블록이 있거나 텍스트와 툴 사용이 함께 있는 응답의 경우 텍스트 블록당 하나의 세대와 툴 호출용 세대 하나를 생성했으나, 이제는 결합된 텍스트를 `getResult().getOutput().getText()`에서 읽고 툴 호출을 `getResult().getOutput().getToolCalls()`에서 읽을 수 있습니다.
- 패키지 프라이빗인 `BedrockAssistantMessage` 및 `BedrockReasoningContent`가 제거되었습니다.
  추론 내용은 `getResult().getOutput().getReasoning()`에서 읽으세요.
- 서명 없이 반환된 추론(예: OpenAI gpt-oss 모델에서 반환된 추론)은 해당 `ReasoningPart`에 `provider` 속성(`MessagePart.PROVIDER_ATTRIBUTE`)이 `bedrock`으로 설정되어 있을 때만 재생되므로, 파트 속성 없이 대화 기록이 저장되거나 재구성되면 손실됩니다. 다른 공급자가 생성한 서명되지 않은 추론은 재생되지 않습니다.
- 스트리밍된 텍스트 델타는 이제 인덱싱된 부분 `TextPart`에 텍스트를 전달합니다. 각 청크의 `getText()`는 이전과 동일한 델타를 반환합니다.
- 스트림은 이제 추론 델타, 추론 서명 및 수정된 추론을 위한 추가 청크를 방출합니다.
  이 청크들은 빈 `getText()`를 가지며 툴 호출을 전달하지 않으므로, 청크 수를 계산하거나 모든 청크를 답변 텍스트로 취급하는 코드는 이를 감지하게 됩니다.

#### `BedrockChatOptions.requestParameters`가 `Map<String, Object>`로 확장됨 {#_bedrockchatoptions_requestparameters_widened_to_map}

`BedrockChatOptions.requestParameters`(및 이와 매핑되는 Spring Boot 프로퍼티인 `BedrockConverseProxyChatProperties.requestParameters`)의 타입이 `Map<String, String>`에서 `Map<String, Object>`로 확장되었습니다.
이를 통해 값으로 중첩된 맵과 리스트를 사용할 수 있으며, 이는 Bedrock Converse의 `additionalModelRequestFields`를 통해 전달되는 Anthropic의 `output_config`와 같은 구조화된 공급자별 필드에 필요합니다.

##### 영향 {#_impact_12}

이는 이 API에 할당되거나 이로부터 읽어오는 명시적 타입의 `Map<String, String>` 변수를 보유한 호출자에게 소스 코드 수준의 호환성 손상(breaking change)입니다.
인라인 맵 리터럴 및 이미 `Map<String, Object>`(또는 `var`)를 사용하는 호출자는 영향을 받지 않습니다.

##### 마이그레이션 {#_migration_7}

명시적으로 선언된 모든 `Map<String, String>` 변수를 `Map<String, Object>`로 변경하세요:

```java
// 변경 전
Map<String, String> params = Map.of("anthropic_version", "bedrock-2023-05-31");
BedrockChatOptions options = BedrockChatOptions.builder()
    .requestParameters(params)
    .build();

// 변경 후
Map<String, Object> params = Map.of("anthropic_version", "bedrock-2023-05-31");
BedrockChatOptions options = BedrockChatOptions.builder()
    .requestParameters(params)
    .build();
```

이제 중첩된 값이 지원됩니다:

```java
BedrockChatOptions options = BedrockChatOptions.builder()
    .requestParameters(Map.of("output_config", Map.of("effort", "low")))
    .build();
```

```yaml
spring:
  ai:
    bedrock:
      converse:
        chat:
          request-parameters:
            output_config:
              effort: low
            anthropic_version: bedrock-2023-05-31
```

::: info
맵 키는 문자 그대로 바인딩됩니다. 정확한 공급자 필드 이름을 사용하세요(예: `output-config`가 아니라 `output_config`).
:::

### Mistral AI {#_mistral_ai}

#### 변경 사항: `MistralAiChatModel`이 메시지 파트로부터 메시지를 구성함 {#_changed_mistralaichatmodel_builds_its_messages_from_message_parts}

`MistralAiChatModel`은 응답의 모든 콘텐츠 청크를 청크 순서대로 하나의 `MessagePart`에 매핑합니다: 사고는 `ReasoningPart`, 텍스트는 `TextPart`, 인용 참조 또는 이미지 청크는 `UnknownPart`가 되며, 툴 호출은 `ToolCallPart`로 그 뒤를 잇습니다.
Mistral 추론이나 기타 Mistral 청크를 포함하는 어시스턴트 메시지는 파트 순서대로 콘텐츠 청크로 재생되므로, Mistral에서 권장하는 대로 추론 모델이 자신의 이전 사고 내용을 다시 전달받을 수 있습니다.
미디어를 포함하는 `UserMessage`의 파트들은 순서대로 전송되므로 텍스트와 이미지가 교차 배치될 수 있습니다.
[Reasoning Content](../integrations/models/mistral-ai/chat.md#_reasoning_content)를 참고하세요.

##### 영향 {#_impact_13}

- `getText()`는 응답의 텍스트 청크들을 구분자 없이 결합합니다. 이전에는 플랫폼 줄 바꿈 구분자로 결합하여 인용 부호 주변에서 텍스트가 분리되었습니다.
- 스트리밍된 청크는 이제 `ChatResponseMetadata`에 응답 ID와 모델을 항상 전달합니다. 사용량 정보가 없는 청크는 빈 사용량을 보고합니다.
- 추론은 해당 `ReasoningPart`에 `provider` 속성(`MessagePart.PROVIDER_ATTRIBUTE`)이 `mistral_ai`로 설정되어 있을 때만 재생되므로, 파트 속성 없이 대화 기록이 저장되거나 재구성되면 손실됩니다.
- 이전 버전에 의해 빌드된 메시지와 같이 추론 파트가 없는 어시스턴트 메시지는 `thinking_content` 메타데이터 키 아래의 사고 내용이 사고 청크로 재생됩니다. 이전 버전에서는 사고 내용을 다시 보내지 않았습니다.
- 미디어가 포함된 `UserMessage`는 텍스트가 없을 때 더 이상 빈 텍스트 청크를 보내지 않습니다.
- `MistralAiApi.ChatCompletionMessage.ThinkChunk`에 `signature` 컴포넌트가 추가되었습니다. 레코드 패턴으로 이를 분해(deconstruct)하는 코드는 이 컴포넌트를 추가해야 합니다.

##### 지원 중단(Deprecated) {#_deprecated_6}

- `MistralAiChatModel.THINKING_CONTENT_METADATA`: 추론 내용은 `getResult().getOutput().getReasoning()`에서 읽으세요.
  메타데이터 엔트리는 여전히 작성되지만, 재생 시에는 추론 파트가 없는 어시스턴트 메시지에서만 읽힙니다.

### Ollama {#_ollama}

#### 변경 사항: `OllamaChatModel`이 메시지 파트로부터 메시지를 구성함 {#_changed_ollamachatmodel_builds_its_messages_from_message_parts}

`OllamaChatModel`은 응답 메시지를 정렬된 메시지 파트에 매핑합니다: 사고는 `ReasoningPart`, 콘텐츠는 `TextPart`, 각 툴 호출은 `ToolCallPart` 순서로 매핑됩니다.
추론 파트가 포함된 어시스턴트 메시지는 사고 내용과 함께 Ollama로 다시 전송되므로, 추론 모델이 툴 호출 루프의 라운드 전반 등에서 이전 추론 내용을 확인할 수 있습니다.
이전 버전에서는 사고 내용을 다시 보내지 않았습니다.
[사고 모드(추론)](../integrations/models/ollama/chat.md#_thinking_mode_reasoning)을 참고하세요.

##### 영향 {#_impact_14}

- `getResult().getOutput().getReasoning()`을 통해 사고 내용을 읽으세요.
- 비어 있는 사고나 콘텐츠는 파트를 생성하지 않으므로, 툴 호출이 포함된 응답의 경우 툴 호출 앞에 빈 텍스트 파트가 생성되지 않습니다.
  스트림의 마지막 청크와 같이 파트가 전혀 없는 메시지는 여전히 빈 텍스트를 갖습니다.
- 스트림에서 사고 및 콘텐츠 델타는 스트림 인덱스를 갖는 부분 파트이며, `MessageAggregator`는 이들을 완전한 파트로 결합합니다.
  Ollama가 통째로 스트리밍하는 툴 호출은 완전한 파트입니다.
- Ollama는 단일 사고 필드를 가지므로 여러 추론 파트는 줄 바꿈으로 결합되어 다시 전송됩니다.
  다른 공급자가 서명하거나 암호화한 추론과 같이 페이로드를 가진 추론 파트는 Ollama로 전송되지 않습니다.

##### 지원 중단(Deprecated) {#_deprecated_7}

- 메시지 메타데이터 및 generation 메타데이터의 `thinking` 엔트리: `getResult().getOutput().getReasoning()`에서 추론 내용을 읽으세요.
  해당 엔트리는 여전히 작성되지만, 재생 시에는 이전 버전에서 저장된 메시지와 같이 추론 파트가 없는 어시스턴트 메시지에서만 읽힙니다.

### Vector Stores {#_vector_stores}

#### 변경 사항: 벡터 크기는 임베딩 모델이 아니라 저장소에서 가져옴 {#_changed_the_vector_size_comes_from_the_store_not_from_the_embedding_model}

`upsert` 및 쿼리 임베딩 검색을 지원하는 벡터 저장소는 각 벡터를 전송하기 전에 인덱스의 차원 수(width)와 비교하여 확인합니다.
저장소는 설정된 `dimensions`에서 해당 차원 수를 가져오거나, 기존 인덱스, 테이블 또는 컬렉션에서 가져옵니다.
자체적으로 인덱스를 생성할 때만 임베딩 모델에 크기를 묻습니다.
`QdrantVectorStore` 및 `RedisVectorStore`에 `dimensions` 빌더 옵션과 `spring.ai.vectorstore.qdrant.dimensions`, `spring.ai.vectorstore.redis.dimensions` 프로퍼티가 추가되었습니다.
[사용자 제공 임베딩 작성](../rag/vector-store/index.md#writing-precomputed-embeddings)을 참고하세요.

##### 영향 {#_impact_15}

- 기존 인덱스에 `upsert`로 작성하거나 `dimensions`를 설정한 애플리케이션은 차원 수를 확인하기 위해 임베딩 모델을 호출하지 않습니다.
- `PgVectorStore`는 시작 시 임베딩 모델에 묻기 전에 기존 테이블을 찾으며, 일반 `vector`로 선언된 컬럼은 확인하지 않습니다.
- `ElasticsearchVectorStore`는 인덱스 매핑을 읽을 수 없을 때 설정된 `dimensions`를 사용합니다.
- 차원 수를 읽을 수 없는 경우 알 수 없는 상태로 유지되고 다음 호출 시 다시 읽으며, 데이터베이스는 크기가 잘못된 벡터를 거부합니다.
  `RedisVectorStore`는 대신 쓰기를 거부합니다. Redis는 크기가 잘못된 벡터를 오류 없이 저장하지만 이후 절대 찾지 못하기 때문입니다.
- 관찰(Observation)에서는 차원 수를 알 수 없는 경우 dimension 태그를 생략합니다.

#### 변경 사항: 빈 `upsert`는 아무 작업도 수행하지 않음 {#_changed_an_empty_upsert_does_nothing}

`upsert`는 2.1에서 새롭게 추가되었습니다.
2.1.0-M1에서는 빈 리스트를 사용한 `upsert`가 저장소에 도달했습니다.
내장 저장소들과 같이 `AbstractObservationVectorStore`를 확장하는 저장소는 이제 데이터베이스 호출 및 관찰 없이 빈 리스트에 대해 즉시 반환합니다.
이는 `upsert`를 지원하지 않는 저장소에도 동일하게 적용됩니다: 빈 리스트가 아닌 경우에만 `UnsupportedOperationException`을 발생시킵니다.

### ETL Pipeline {#_etl_pipeline}

#### 신규: `TokenTextSplitter`의 선택적(Opt-In) 청크 중복(Chunk Overlap) {#_new_opt_in_chunk_overlap_in_tokentextsplitter}

`TokenTextSplitter.builder().withChunkOverlap(int)`를 사용하면 각 청크가 이전 청크의 마지막 토큰으로 시작되도록 하여, 청크 경계 근처의 텍스트가 최소 한 청크 내에서 온전하게 나타나도록 할 수 있습니다.
[청크 중복(Chunk Overlap)](../rag/etl/transformers.md#_chunk_overlap)을 참고하세요.

##### 영향 {#_impact_16}

- 중복 크기는 기본적으로 `0`이므로, 중복 설정이 없는 분할기는 이전과 동일한 청크를 생성합니다.
- 중복 크기는 0 이상이어야 하며 청크 크기보다 작아야 합니다.
- `doSplit(String, int)`를 재정의하는 서브클래스는 전체 알고리즘을 대체하므로, 새로운 `doSplit(String, int, int)`를 호출하지 않는 한 중복 설정이 적용되지 않습니다.

### PgVector Store {#_pgvector_store}

#### `PgVectorStore`에서 `distance`는 예약된 메타데이터 키임 {#_distance_is_a_reserved_metadata_key_in_pgvectorstore}

`PgVectorStore`는 반환되는 각 문서의 메타데이터에 `distance` 키(`DocumentMetadata.DISTANCE`를 통해)로 계산된 유사도 거리를 기록합니다.
이전에는 저장된 문서의 자체 메타데이터에 이미 `distance` 키가 포함되어 있는 경우, 계산된 값으로 조용히 덮어씌워졌습니다.
이 문제가 해결되었습니다: 이제 저장된 값이 보존되며 충돌이 감지되면 경고가 기록됩니다.

##### 영향 {#_impact_17}

문서에 도메인별 데이터(예: 지리적 거리)를 위해 `distance`라는 필드를 저장하고 있다면, 유사도 검색 후에도 해당 값이 유지됩니다.
영향을 받는 각 문서에 대해 `WARN` 레벨의 로그 엔트리가 출력됩니다:

```text
Skipping computed similarity distance for document <id> because its metadata already contains a 'distance' key
```

메타데이터 키의 작성 여부와 관계없이 계산된 유사도 점수는 `Document.getScore()`를 통해 계속 확인할 수 있습니다.

##### 마이그레이션 {#_migration_8}

`document.getMetadata().get("distance")`에서 계산된 유사도 거리를 읽는 것에 의존하고 있다면, 대신 항상 채워지며 `1.0 - distance`를 반환하는 `document.getScore()`로 전환하세요(값이 높을수록 더 유사함을 의미).
문서에서 도메인별 데이터를 위해 `distance`를 사용하는 경우, 충돌 및 경고를 방지하기 위해 해당 필드의 이름을 바꾸는 것을 고려하세요.

### Chat Client {#_chat_client}

#### 신규: Finish Reason 카테고리 {#_new_finish_reason_categories}

`ChatGenerationMetadata.getFinishReasonCategory()`는 공급자의 finish reason을 `FinishReasonCategory`(`COMPLETED`, `TRUNCATED`, `TOOL_CALL`, `FILTERED`, `OTHER`, `UNSPECIFIED`)로 매핑하며, `ChatResponse.hasFinishReasonCategory(…)`는 응답의 모든 generation을 확인합니다.
`getFinishReason()`은 여전히 공급자가 사용하는 이름을 반환합니다.
Spring AI의 챗 모델은 자체 finish reason을 분류합니다.
커스텀 `ChatModel`은 `ChatGenerationMetadata.builder().finishReasonCategory(…)`를 통해 동일한 작업을 수행할 수 있습니다.
이 설정이 없으면 원시 finish reason으로부터 카테고리가 파생됩니다.
[Finish Reason Categories](../chatclient/responses.md#finish-reason-categories)를 참고하세요.

#### 변경 사항: `entity(…)`가 변환할 수 없는 필터링된 응답에 대해 `ContentFilteredException`을 던짐 {#_changed_entity_throws_a_contentfilteredexception_for_a_filtered_response_it_cannot_convert}

`entity(…)`가 변환하려는 generation이 `FILTERED` 카테고리(예: `content_filter`, `refusal`, `guardrail_intervened` 또는 `SAFETY`)로 종료되었고 해당 텍스트가 비어 있거나 변환할 수 없는 경우, `entity(…)`는 `ContentFilteredException`을 던집니다.
동일한 상황에서 `responseEntity(…)`는 `null` 엔티티를 포함한 응답을 반환합니다.

##### 영향 {#_impact_18}

- 정상적으로 변환되는 필터링된 응답은 이전과 동일하게 반환됩니다.
- 이전에는 `entity(…)`가 변환기의 파싱 오류와 함께 실패하거나, 응답에 텍스트가 없을 때 `null`을 반환했습니다.
  필터링된 응답에 대해 파싱 오류를 잡거나 `null`을 처리하던 코드는 이제 `ContentFilteredException`을 받게 됩니다.
  파싱 오류는 해당 예외의 원인(cause)이 됩니다.
- 이전에는 `responseEntity(…)`가 파싱 오류와 함께 실패했습니다.
  이제는 `null` 엔티티를 반환합니다.
- `content()`, `chatResponse()` 및 스트리밍은 변경되지 않습니다.

##### 마이그레이션 {#_migration_9}

필터링된 응답을 처리해야 하는 위치에서 `ContentFilteredException`을 잡으세요.
이 예외는 finish reason, 공급자가 반환한 텍스트 및 응답을 담고 있습니다.

#### 변경 사항: `StructuredOutputValidationAdvisor`가 필터링된 응답을 반복하지 않음 {#_changed_structuredoutputvalidationadvisor_does_not_repeat_a_filtered_response}

응답이 유효성 검사에 실패하고 `FILTERED` 카테고리로 종료된 경우, advisor는 모델에 다시 요청하지 않고 응답을 그대로 반환합니다.
이전에는 유효성 검사 오류와 함께 요청을 최대 `maxRepeatAttempts` 횟수까지 반복했으며, 각 시도는 동일한 방식으로 중단되었습니다.

### Chat Memory {#_chat_memory}

#### 지원 중단(Deprecated): 세션 메모리로 대체되는 `ChatMemory` {#_deprecated_chatmemory_in_favor_of_session_memory}

`ChatMemory` API(`ChatMemory`, `MessageWindowChatMemory`, `ChatMemoryRepository`, `InMemoryChatMemoryRepository`), `MessageChatMemoryAdvisor`, JDBC, Cassandra, Neo4j, MongoDB 및 Redis 채팅 메모리 저장소와 해당 자동 구성은 3.0.0에서 제거될 예정으로 지원 중단(deprecated)되었습니다.
[세션 메모리(Session memory)](../memory/session/index.md)가 이를 대체하며, [세션 메모리로 마이그레이션](./session-memory.md)에서 둘 간의 매핑을 안내합니다.
Cassandra, Neo4j, MongoDB, Redis용 세션 저장소와 HSQLDB, Oracle, SQL Server, SQLite용 세션 방언은 지원 중단된 모듈이 제거되는 3.0.0 이전에 제공될 예정입니다.

##### 영향 {#_impact_19}

런타임에는 아무것도 변경되지 않습니다: 지원 중단된 타입들은 3.0.0까지 계속 작동합니다.

- 대화 키는 `ChatMemory.CONVERSATION_ID`와 동일한 값을 갖는 `MemoryAdvisor.CONVERSATION_ID`로 이동하므로, 요청이 채팅 메모리와 세션 advisor 모두에 도달합니다.
- `getConversationId(context)`는 `BaseChatMemoryAdvisor`에서 `MemoryAdvisor`로 상위 이동했습니다. `BaseChatMemoryAdvisor`가 이를 상속하므로 해당 구현체를 변경할 필요는 없습니다.
- `VectorStoreChatMemoryAdvisor`는 지원 중단되지 않았습니다.

### Advisors {#_advisors}

#### 변경 사항: 가드레일 거부(Refusal) 표시 {#_changed_guardrail_refusals_are_marked}

`SafeGuardAdvisor`의 실패 응답이 이제 `GuardrailRefusal.FINISH_REASON` finish reason(`guardrailRefusal`)과 함께 가드레일 거부로 표시됩니다.
`GuardrailRefusal.isRefusal(chatResponse)`는 이러한 응답을 모델의 답변과 구분하며, `GuardrailRefusal.generation(text)`는 자체 가드레일 advisor에서 거부 응답을 빌드합니다.
[Advisors](../advisors/index.md)를 참고하세요.

##### 영향 {#_impact_20}

실패 응답의 텍스트와 `content()`, `chatResponse()`, `stream()`의 결과는 이전과 동일합니다.

- 이전에 출력 변환기에 실패 응답을 전달했던 것과 달리, `ChatClient.entity(…)`는 거부 내용을 담은 `GuardrailRefusalException`을 던집니다.
  이는 `ContentFilteredException`의 일종입니다.
  기본 JSON 변환기를 사용할 경우 해당 변환이 실패했으므로 예외 유형이 변경됩니다.
  `ListOutputConverter`와 같이 일반 텍스트를 수용하는 변환기의 경우 이전에는 호출 시 변환된 실패 응답을 반환했으나 이제 예외를 던집니다.
- `ChatClient.responseEntity(…)`는 변환 대신 `null` 엔티티를 포함한 응답을 반환합니다.
- `StructuredOutputValidationAdvisor`는 거부 응답을 유효성 검사하거나 모델에 다시 묻지 않고 그대로 반환합니다.
- `SemanticCacheAdvisor`는 거부 응답을 캐시하지 않습니다.
- 이전에는 실패 응답에 finish reason이 없었습니다.
  스트림에서 `BaseAdvisor` 기반의 advisor는 finish reason이 있는 응답에 대해 `after` 단계를 실행하므로, 체인에서 `SafeGuardAdvisor`보다 앞에 있는 advisor는 일반 호출 시와 마찬가지로 이제 거부 응답에 대해서도 해당 단계를 실행합니다.

##### 마이그레이션 {#_migration_10}

체인에 `SafeGuardAdvisor`가 있는 경우 `entity(…)` 주변에서 `GuardrailRefusalException`을 잡고, `getRefusal()`을 통해 거부 내용을 읽으세요.
예외 없이 거부 내용을 가져오려면 `responseEntity(…)`를 사용하세요.

### Modern MCP Server {#_modern_mcp_server}

#### 변경 사항: 완성(Completions)이 프롬프트 또는 템플릿에 속함 {#upgrading-modern-mcp-completions}

Spring AI 2.1.0-RC2에서 모던 MCP 서버(`spring.ai.mcp.server.protocol=MODERN`)는 별도의 `List<SyncCompletionRegistration>` 빈과 `McpSyncCompletionRepository`를 통해 완성을 제공했습니다.
둘 다 제거되었습니다: 완성은 이제 해당 프롬프트 또는 리소스 템플릿에 속합니다.
[완성(Completions)](../mcp/server/modern.md#_completions)을 참고하세요.

##### 마이그레이션 {#_migration_11}

- 프로그래밍 방식의 완성을 해당 프롬프트 또는 템플릿의 `withCompletionHandler`로 이동하세요.
- `SyncResourceTemplateRegistration`은 이제 SDK의 `McpSyncResourceTemplate`을 보유합니다.
  `of(…)` 팩토리는 변경되지 않았으나 접근자는 `template()`이며, 이 접근자의 `definition()`은 이전에 `resourceTemplate()`이 반환하던 `ResourceTemplate`이고 기본 생성자는 SDK 템플릿을 인수로 받습니다.