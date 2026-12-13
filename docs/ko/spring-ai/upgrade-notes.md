---
title: "업그레이드 노트"
---

# 업그레이드 노트 {#_title}

## 2.1.0으로 업그레이드 {#upgrading-to-2-1-0}

### 결정 모델 (Decision Models) {#_decision_models}

#### 신규: `DecisionModel` API {#_new_decisionmodel_api}

`org.springframework.ai.decision` 패키지의 새로운 `DecisionModel` API는 예/아니오, 여러 카테고리 중 하나, 또는 척도 수준과 같은 알려진 결과 집합 중에서 선택하고 각 결과의 확률을 보고합니다.
이 API는 다른 모델 API와 동일한 형태를 따릅니다. 즉, `DecisionPrompt`가 입력되고 `DecisionResponse`가 출력되며, `DecisionOptions`를 통해 호출을 조정합니다.
세 가지 구현체를 사용할 수 있습니다.

- `OpenAiDecisionModel`: OpenAI Decisions API를 기반으로 하며, `spring.ai.openai.decision` 아래의 OpenAI 스타터에 의해 자동 구성(auto-configured)됩니다.
  [OpenAI Decision Models](./api/decision/openai-decision.md)를 참고하세요.
- `OllamaDecisionModel`: `spring-ai-systemone`의 `SystemOneClient`를 통해 Ollama `/v1/systemone` 엔드포인트를 기반으로 하며, `spring.ai.ollama.decision` 아래의 Ollama 스타터에 의해 자동 구성됩니다. 기본 모델은 `d1-omni:600m`이며, 시작 시 결정 모델을 다운로드하기 위해 `spring.ai.ollama.init.decision`을 사용합니다.
  [Ollama Decision Models](./api/decision/ollama-decision.md)를 참고하세요.
- `SystemOneDecisionModel`: `/v1/systemone` 엔드포인트를 위해 설계되었으며, `spring-ai-systemone` 모듈의 프로토콜 `SystemOneClient`를 사용합니다. TypeSafe, Laya, llmman, Ollama 및 기타 호환 가능한 추론 서비스와 함께 사용할 수 있으며, `spring.ai.systemone` 아래의 `spring-ai-starter-model-systemone` 스타터에 의해 자동 구성됩니다.
  [System One Decision Models](./api/decision/systemone-decision.md)를 참고하세요.

결정 모델은 `decision` 작업 이름으로 관찰(observed)되며, 새로운 `spring-ai-autoconfigure-model-decision-observation` 모듈을 통해 토큰 사용량 메트릭이 추가됩니다.
[Decision Models](./api/decision.md)를 참고하세요.

### 메시지 파트 (Message Parts) {#_message_parts}

#### 신규: `AssistantMessage` 및 `UserMessage`의 순서가 지정된 `MessagePart` 콘텐츠 {#_new_ordered_messagepart_content_on_assistantmessage_and_usermessage}

`AssistantMessage` 및 `UserMessage`는 이제 콘텐츠를 `MessagePart` 항목(`TextPart`, `ReasoningPart`, `ToolCallPart`, `ToolResultPart`, `MediaPart`, `UnknownPart`)의 순서가 지정된 리스트로 유지하며, `getParts()`를 통해 접근할 수 있습니다.
`getText()`, `getMedia()`, `getToolCalls()` 및 새로운 `getReasoning()`은 파트에 대한 뷰(view) 역할을 합니다.
[Message Parts](./api/chatmodel.md#message-parts)를 참고하세요.

##### 영향 {#_impact}

생성자 및 기존 빌더 메서드는 계속 동작하며 텍스트, 툴 호출, 미디어 순서로 파트를 생성하므로 코드 변경이 필요하지 않습니다.

- `getMedia()` 및 `getToolCalls()`는 수정할 수 없는(unmodifiable) 리스트를 반환합니다. 반환된 리스트를 직접 수정하는 대신 빌더를 통해 미디어 및 툴 호출을 추가하세요.
- 두 메시지 유형의 `equals()` 및 `hashCode()`는 파트를 비교하므로, 이제 미디어도 동등성 비교에 참여합니다. `Media`는 id, MIME 타입, 데이터에 대한 값 동등성을 획득했습니다(이름은 기본값이 임의의 값이기 때문에 제외됩니다).
- 파트가 있지만 텍스트 파트가 없는 메시지는 빈 텍스트를 갖습니다. `getText()`는 파트가 전혀 없는 메시지에 대해서만 `null`을 반환합니다.
- `mutate()`에 의해 반환된 빌더와 같이 파트를 보유하고 있는 빌더에서 기존 레거시 세터는 파트를 추가하는 대신 해당 타입의 파트를 제자리에서 교체합니다. `content(…)`는 텍스트 파트를, `toolCalls(…)`는 툴 호출 파트를, `media(…)`는 미디어 파트를 교체하며, `ToolResponseMessage`에서는 `responses(…)`가 툴 결과 파트를 교체합니다.
  기존 텍스트 파트를 유지하고 파트 끝에 새 텍스트 파트를 추가하려면 대신 `part(TextPart.of(…))`를 사용하세요.

##### 지원 중단 (Deprecated) {#_deprecated}

다음 항목은 향후 한 번의 릴리스 동안 계속 지원되거나 허용된 후 제거될 예정입니다.

- `AbstractMessage`의 모든 서브클래스에 대한 protected `textContent` 필드는 유지되지만, `getText()`를 통해 접근해야 합니다.
- `AssistantMessage` 및 `UserMessage`의 protected `media` 필드는 이를 읽는 서브클래스를 위해 유지됩니다.
- `ToolResponseMessage`의 protected `responses` 필드는 이를 읽는 서브클래스를 위해 유지됩니다.

#### 신규: 파트 스트리밍 규약 (Streaming Contract for Parts) {#_new_streaming_contract_for_parts}

스트리밍된 청크는 인덱스가 부여된 부분 파트(`StreamingParts`)와 응답 id를 전달하며, `MessageAggregator`는 이들로부터 완전한 파트를 다시 구성합니다.
`getText()`만 읽는 기존 `ChatModel.stream()` 구독자는 이전과 완전히 동일하게 텍스트 델타(deltas)를 볼 수 있습니다.
추론 델타는 이제 `ReasoningPart`에 텍스트를 담아 전달합니다.

##### 영향 {#_impact_2}

스트리밍된 청크는 절대 `null` 텍스트를 갖지 않으므로 `map(AssistantMessage::getText).collect(Collectors.joining())`은 계속 정상 동작합니다.
API가 툴 호출 인수를 스트리밍하는 챗 모델(Anthropic, OpenAI Chat Completions 및 Responses, Bedrock Converse, DeepSeek)은 완전한 호출이 이전처럼 한 번 도착하기 전에, 부분 `ToolCallPart`를 담은 청크로 각 인수 델타를 방출합니다.
부분 `ToolCallPart`는 툴 호출이 아닙니다. `getToolCalls()` 및 `hasToolCalls()`는 이를 건너뛰므로 아무것도 실행되지 않으며, `MessageAggregator`도 이를 건너뛰므로 챗 메모리에 유지되지 않습니다.
`ChatClient`는 UI가 진행 중인 호출을 표시할 수 있도록 이러한 청크를 통과시킵니다. 텍스트를 전달하지 않으므로 `.stream().content()`에는 영향을 미치지 않습니다.
[Streaming Tool Call Arguments](./api/tools.md#streaming-tool-call-arguments)를 참고하세요.

2.1.0-M1 및 2.1.0-RC1에서 `MessageAggregator`는 부분 `ToolCallPart`의 인수를 호출에 추가했습니다.
이제는 이를 건너뛰므로, 툴 호출을 부분 `ToolCallPart`로만 스트리밍하는 커스텀 챗 모델은 해당 툴 호출이 없는 메시지로 집계됩니다.
이러한 커스텀 챗 모델은 기본 제공 챗 모델과 마찬가지로 델타와 동일한 인덱스에서 완전한 `ToolCallPart`도 방출해야 합니다.

### Anthropic {#_anthropic}

#### 변경: Anthropic Java SDK 3.x {#_changed_anthropic_java_sdk_3_x}

Anthropic 모듈은 이제 Java SDK `3.4.0` 및 API 버전 `2026-10-21`을 사용합니다.
명시적인 기본값을 포함하여 모델 기본값 및 요청 옵션에서 `temperature`, `topP`, `topK`를 제거하세요.
레거시 `.options` 별칭을 포함하여 `spring.ai.anthropic.chat.temperature`, `spring.ai.anthropic.chat.top-p`, `spring.ai.anthropic.chat.top-k`를 제거하세요.
유지된 Java 메서드와 Boot 프로퍼티는 `2.1.0`부터 지원 중단(deprecated)되었으며, 레거시 별칭은 `2.0.0`부터 계속 지원 중단 상태입니다.
모델 기본값 및 요청 옵션의 샘플링 값은 무시되며 `WARN` 로그 메시지가 기록됩니다.

API 키는 이제 `X-Api-Key` 대신 `Authorization: Bearer`를 사용합니다.
이전 헤더에 의존하는 프록시, 인터셉터 및 헤더 허용 목록을 업데이트하세요.
자세한 내용은 [Anthropic Java SDK 3.x 마이그레이션](./api/chat/anthropic-migration.md#anthropic-sdk-3)을 참고하세요.

#### 변경: 사고(Thinking) 과정이 단일 Generation의 `ReasoningPart`로 반환됨 {#_changed_thinking_is_returned_as_reasoningparts_of_a_single_generation}

`AnthropicChatModel`은 응답의 모든 콘텐츠 블록을 블록 순서대로 하나의 `MessagePart`에 매핑합니다. 사고(thinking) 및 수정된 사고(redacted thinking)는 페이로드에 서명 또는 수정된 블록 데이터를 담고 있는 `ReasoningPart`가 되며, Spring AI가 아직 모델링하지 않은 블록(서버 툴 사용, 서버 툴 결과, 컨테이너 업로드)은 누락되지 않고 `UnknownPart`가 됩니다.
어시스턴트 메시지는 파트 순서대로 Anthropic에 다시 전달(replay)되므로, 서명된 사고 블록은 그것이 타당성을 부여한 툴 호출 앞에 유지되고 서버 툴 블록은 도착했을 때의 JSON 형태로 다시 전달됩니다. 다른 제공자가 생성한 추론 및 `UnknownPart`는 다시 전달되지 않습니다.
[Response Structure](./api/chat/anthropic-chat.md#_response_structure)를 참고하세요.

##### 영향 {#_impact_3}

- 비스트리밍 응답에는 단일 `Generation`이 포함됩니다. 별도의 사고 및 수정된 사고 세대는 제거되었습니다.
  `getResult().getOutput().getReasoning()`에서 추론을 읽으세요.
- 패키지 프라이빗 `AnthropicChatModel.AnthropicAssistantMessage`는 `anthropicThinkingContents` 메타데이터 항목과 함께 제거되었습니다.
  이전 버전에서 작성된 챗 메모리로부터 복원된 메시지는 재생 시 사고 블록이 유실됩니다.
- 비스트리밍 응답에는 `signature` 및 `data` 메타데이터 키가 더 이상 설정되지 않습니다.
- 수정된 사고 `ReasoningPart`는 텍스트가 없습니다. 페이로드 종류는 `AnthropicChatModel.PAYLOAD_REDACTED_THINKING`입니다.

##### 지원 중단 (Deprecated) {#_deprecated_2}

스트리밍된 청크는 한 번의 릴리스 동안 `thinking` (`AnthropicChatModel.THINKING_METADATA_KEY`), `thinkingText` (`AnthropicChatModel.THINKING_TEXT_METADATA_KEY`), `signature`, `data` 메타데이터 키를 계속 전달합니다. 대신 청크의 파트를 읽으세요.

### Google GenAI {#_google_genai}

#### 변경: 후보(Candidate)당 하나의 `Generation`과 순서가 지정된 메시지 파트 {#_changed_one_generation_per_candidate_with_ordered_message_parts}

`GoogleGenAiChatModel`은 이제 응답 후보당 하나의 `Generation`을 반환하며, 해당 메시지는 Gemini 파트를 순서대로 유지합니다. 생각(thoughts)은 `ReasoningPart`, 텍스트는 `TextPart`, 함수 호출은 `ToolCallPart`, 인라인 데이터는 `MediaPart`, 그리고 서버 측 툴 호출 및 응답, 실행 가능한 코드, 코드 실행 결과, 파일 데이터는 `UnknownPart`로 유지됩니다.
각 생각의 서명은 이를 전달한 파트의 `OpaquePayload`이며 동일한 파트에서 다시 전달됩니다.
[Message Parts](./api/chat/google-genai-chat.md#message-parts)를 참고하세요.

##### 영향 {#_impact_4}

- `includeThoughts`가 활성화되어 있어도 생각은 더 이상 `isThought` 메타데이터 키로 표시된 별도의 생성이 아니며, 함수 호출 후보도 더 이상 생각, 툴 호출, 답변 생성으로 분할되지 않습니다.
  `getResult()`는 전체 후보이므로 `ChatClient…content()`는 첫 번째 생각 대신 답변을 반환합니다.
  `AssistantMessage.getReasoning()`으로 생각을 읽으세요.
- 동일한 후보 내에서 함수 호출보다 앞에 있는 텍스트는 메시지 텍스트의 일부가 됩니다.
- 서버 측 툴 파트, 실행 가능한 코드, 코드 실행 결과는 메시지가 재생될 때 누락되지 않고 Gemini로 다시 전송됩니다.
- 스트리밍된 청크는 위의 스트리밍 규약에 설명된 대로 응답 id와 인덱스가 부여된 부분 파트를 전달합니다.

##### 마이그레이션 {#_migration}

`getResults()`를 반복하고 `isThought` 메타데이터 키를 필터링하는 코드를 교체하세요.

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

- 2.0.x 라인에 추가되었던 `GoogleGenAiChatModel.THOUGHT_METADATA_KEY` 및 해당 키가 지정한 `isThought` 메타데이터 키가 제거되었습니다.
  2.0.x에서 작성된 챗 메모리로부터 복원된 메시지와 같이 해당 키를 여전히 전달하고 있는 어시스턴트 메시지는 더 이상 Gemini에 생각으로 다시 전달되지 않습니다. 해당 텍스트는 일반 텍스트로 전송되며 Gemini는 이를 수락합니다.

##### 지원 중단 (Deprecated) {#_deprecated_3}

- `thoughtSignatures` 메시지 메타데이터 리스트는 계속 작성되며 파트에 서명이 없는 메시지의 서명을 재생하는 데 사용되지만, 파트 페이로드가 신뢰할 수 있는 단일 원천(source of truth)입니다.

### OpenAI Chat Completions {#_openai_chat_completions}

#### 변경: `OpenAiChatModel`이 메시지 파트로부터 메시지를 구성함 {#_changed_openaichatmodel_builds_its_messages_from_message_parts}

`OpenAiChatModel`은 Chat Completions 응답의 각 선택지(choice)를 순서가 지정된 메시지 파트에 매핑합니다. OpenAI 호환 서버의 `reasoning_content`(또는 `reasoning`) 필드는 `ReasoningPart`가 되고, 콘텐츠는 `TextPart`, 각 함수 툴 호출은 `ToolCallPart`, 오디오 출력은 `MediaPart`가 됩니다.
서버가 툴 호출에서 반환하는 추가 필드(예: `extra_content`의 Gemini 생각 서명)는 해당 `ToolCallPart`의 `OpaquePayload`가 됩니다(제공자 `OpenAiChatModel.CHAT_COMPLETIONS_PROVIDER`, 종류 `OpenAiChatModel.PAYLOAD_TOOL_CALL_ADDITIONAL_PROPERTIES`).
어시스턴트 메시지는 파트로부터 다시 전달되며, 사용자 메시지 파트는 순서대로 전송되므로 텍스트와 미디어가 번갈아 배치될 수 있습니다.
[Message Parts](./api/chat/openai-chat.md#message-parts)를 참고하세요.

##### 영향 {#_impact_5}

- 툴 호출 전용 선택지는 더 이상 빈 `TextPart`를 포함하지 않으며, `getText()`는 여전히 빈 문자열을 반환합니다.
- 페이로드가 없는 추론 파트는 다른 챗 모델이 생성한 것을 포함하여 `reasoning_content`로 다시 전달됩니다. 예를 들어 암호화된 콘텐츠가 없는 추론 항목에 대해 `OpenAiResponsesChatModel`이 반환하는 추론 텍스트(예: Responses 호환 서버 뒤의 `gpt-oss`)가 이에 해당합니다.
  다른 제공자가 서명한 추론은 다시 전달되지 않으며, 그러한 서명을 포함하고 있는 메시지의 어떤 추론도 다시 전달되지 않습니다.
  `reasoning_content`를 거부하는 서버의 경우 `replayReasoningContent`를 `false`로 설정하세요.
- 스트리밍된 청크는 위의 스트리밍 규약에 설명된 대로 인덱스가 부여된 부분 추론 및 텍스트 파트를 전달합니다.
- 서버가 턴(turn)의 툴 호출 델타와 함께 또는 그 이후에 스트리밍하는 텍스트는 더 이상 첫 번째 조각으로 잘리지 않습니다.

##### 지원 중단 (Deprecated) {#_deprecated_4}

다음 메시지 메타데이터 키는 향후 한 번의 릴리스 동안 계속 작성되며 파트에 값이 없을 때 재생 시 읽힙니다. 대신 파트를 직접 읽으세요.

- `reasoningContent`: `AssistantMessage.getReasoning()`을 사용하세요.
  스트리밍된 청크에서는 델타가 아니라 지금까지 누적된 추론을 포함합니다.
- `openai.tool_calls.additional_properties`: `ToolCallPart`의 페이로드를 사용하세요.

#### 변경: API가 정의하지 않은 Finish Reason 유지 {#_changed_a_finish_reason_that_the_api_does_not_define_is_kept}

OpenAI 호환 제공자는 `eos`와 같이 OpenAI API가 정의하지 않은 finish reason을 보낼 수 있습니다.
이전에는 `OpenAiChatModel`이 이에 대해 `null`을 보고했습니다.
`ChatGenerationMetadata.getFinishReason()`은 이제 전송된 값 그대로를 반환합니다.
API가 정의하는 finish reason은 이전과 마찬가지로 `STOP`과 같은 이름으로 보고됩니다.

### DeepSeek {#_deepseek}

#### 변경: `DeepSeekChatModel`이 메시지 파트로부터 메시지를 구성함 {#_changed_deepseekchatmodel_builds_its_messages_from_message_parts}

`DeepSeekChatModel`은 각 선택지를 순서가 지정된 메시지 파트에 매핑합니다. `reasoning_content`는 `ReasoningPart`, 콘텐츠는 `TextPart`, 각 툴 호출은 `ToolCallPart`가 됩니다.
어시스턴트 메시지는 파트로부터 다시 전달되며, 챗 접두사 완성(chat prefix completion) 플래그는 새로운 `DeepSeekChatModel.PREFIX_METADATA_KEY` (`deepseek.prefix`) 메타데이터 항목이므로 일반 `AssistantMessage`가 둘 다 전달할 수 있습니다.
[Message Parts](./api/chat/deepseek-chat.md#message-parts)를 참고하세요.

##### 영향 {#_impact_6}

- 툴 호출 전용 선택지는 더 이상 빈 `TextPart`를 포함하지 않으며, `getText()`는 빈 문자열을 반환합니다.
- 콘텐츠가 전혀 없는 선택지는 `null` 대신 빈 텍스트를 갖습니다.
- 스트리밍된 응답은 이제 추론을 유지합니다. 집계된 메시지는 `ReasoningPart`를 유지하며, DeepSeek 문서에서 툴이 포함된 요청의 모든 어시스턴트 메시지에 대해 생각 모드에서 요구하는 대로 `reasoning_content`로 다시 전달됩니다.
- 스트리밍된 메시지를 포함한 이전 어시스턴트 메시지의 추론은 툴이 없는 요청에서도 `reasoning_content`로 전송되며, 이 경우 API는 이를 무시합니다.
- DeepSeek가 일반적으로 툴 호출 전에 스트리밍하는 툴 호출과 동일한 스트리밍 청크로 전송된 추론은 더 이상 마지막 조각으로 잘리지 않습니다.
- 접두사(prefix) 플래그는 프롬프트의 마지막 메시지에서만 적용됩니다.

##### 지원 중단 (Deprecated) {#_deprecated_5}

`DeepSeekAssistantMessage`는 제거될 예정으로 지원 중단되었습니다.
`DeepSeekChatModel`은 여전히 이를 반환하므로 기존 형변환은 계속 작동하며 접근자는 일반 `AssistantMessage` 상태에 대한 뷰 역할을 합니다.

- `getReasoningContent()`는 `ReasoningPart`들의 텍스트를 결합하고, 빌더의 `reasoningContent(…)`는 이를 교체합니다. 대신 `AssistantMessage.getReasoning()`을 사용하세요.
  `setReasoningContent(…)`는 불변 파트를 변경할 수 없습니다. 이는 `getReasoningContent()`가 반환하는 값과 재생되는 값을 재정의하며, `copy()` 또는 `mutate()`는 이 재정의를 새 메시지의 추론 파트로 변환합니다.
- `getPrefix()`, `setPrefix(…)` 및 빌더의 `prefix(…)`는 `DeepSeekChatModel.PREFIX_METADATA_KEY` 메타데이터 항목을 읽고 씁니다. 대신 해당 항목을 설정하세요.

##### 제거됨 {#_removed_2}

2.0.0부터 지원 중단되었던 `DeepSeekAssistantMessage.prefixAssistantMessage(…)` 팩토리 메서드가 제거되었습니다.

##### 마이그레이션 {#_migration_2}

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

접두사 메시지의 추론 콘텐츠를 `ReasoningPart`로 추가하세요(예: `AssistantMessage.builder().part(ReasoningPart.of(…))`).

#### 변경: `DeepSeekChatModel`이 `DeepSeekApi.chatCompletionStreamRaw`를 통해 스트리밍됨 {#_changed_deepseekchatmodel_streams_through_deepseekapi_chatcompletionstreamraw}

`DeepSeekChatModel`은 새로운 `DeepSeekApi.chatCompletionStreamRaw`를 통해 스트리밍하며, 이 메서드는 툴 호출 인수 델타를 스트리밍할 수 있도록 서버가 보낸 청크를 그대로 반환합니다.
`DeepSeekApi.chatCompletionStream`은 여전히 툴 호출 청크를 병합하지만, `DeepSeekChatModel`에서는 더 이상 사용되지 않습니다.

##### 영향 {#_impact_7}

`chatCompletionStream`을 오버라이드하는 `DeepSeekApi` 서브클래스는 더 이상 `DeepSeekChatModel`에 의해 호출되지 않습니다.
`chatCompletionStream`만 스텁(stub) 처리한 테스트 모의 객체(mock)는 `chatCompletionStreamRaw`에서 `null`을 반환하므로 스트리밍 시 `NullPointerException`이 발생합니다.

##### 마이그레이션 {#_migration_3}

`chatCompletionStream` 대신 `chatCompletionStreamRaw`를 오버라이드하거나 스텁 처리하세요.

### OpenAI Service Connections {#_openai_service_connections}

#### 신규: `OpenAiConnectionDetails` {#_new_openaiconnectiondetails}

OpenAI 자동 구성은 이제 Spring Boot `ConnectionDetails` 빈인 `OpenAiConnectionDetails`를 통해 베이스 URL과 API 키를 확인합니다.
기본적으로 이 빈은 `spring.ai.openai.base-url` 및 `spring.ai.openai.api-key` 프로퍼티를 기반으로 작동하므로 기존 구성은 계속 유지됩니다.
자체 `OpenAiConnectionDetails` 빈을 선언하면 이 두 프로퍼티보다 우선하며, `spring.ai.openai.chat.base-url` 및 `spring.ai.openai.chat.api-key`와 같은 모델 수준의 재정의가 여전히 최우선으로 적용됩니다.
이는 예를 들어 Testcontainers나 Docker Compose를 통해 컨테이너에서 실행 중인 OpenAI 호환 서버를 OpenAI 모델이 바라보도록 설정하는 확장 지점입니다.
[Connection Details](./api/chat/openai-chat.md#_connection_details)를 참고하세요.

### Bedrock Converse {#_bedrock_converse}

#### 변경: 응답이 순서가 지정된 `MessagePart`의 단일 Generation임 {#_changed_a_response_is_a_single_generation_of_ordered_messageparts}

`BedrockProxyChatModel`은 응답의 모든 콘텐츠 블록을 블록 순서대로 하나의 `MessagePart`에 매핑합니다. 텍스트는 `TextPart`, 툴 사용은 `ToolCallPart`, 서명되거나 수정된 추론은 서명 또는 Base64 인코딩된 수정 콘텐츠를 페이로드로 전달하는 `ReasoningPart`가 됩니다.
어시스턴트 메시지는 파트 순서대로 Bedrock에 다시 전달되며, `UserMessage`의 파트는 순서대로 전송되므로 텍스트와 미디어가 번갈아 배치될 수 있습니다.
스트리밍된 응답은 이전에 누락되었던 추론을 이제 포함하므로, 확장 추론(extended thinking)을 사용하는 스트리밍 툴 루프에서도 해당 추론이 다시 전달됩니다.
[Reasoning](./api/chat/bedrock-converse.md#_reasoning)을 참고하세요.

##### 영향 {#_impact_8}

- 비스트리밍 응답에는 단일 `Generation`이 포함됩니다.
  이전에는 여러 텍스트 블록이 있거나 텍스트와 툴 사용이 함께 있는 응답의 경우 텍스트 블록당 하나의 생성과 툴 호출용 생성이 각각 생성되었습니다. 이제는 결합된 텍스트를 `getResult().getOutput().getText()`에서 읽고, 툴 호출은 `getResult().getOutput().getToolCalls()`에서 읽습니다.
- 패키지 프라이빗 `BedrockAssistantMessage` 및 `BedrockReasoningContent`가 제거되었습니다.
  `getResult().getOutput().getReasoning()`에서 추론을 읽으세요.
- OpenAI gpt-oss 모델 등에서 서명 없이 반환된 추론은 `ReasoningPart`에 `provider` 속성(`MessagePart.PROVIDER_ATTRIBUTE`)이 `bedrock`으로 설정된 경우에만 다시 전달됩니다. 따라서 파트 속성 없이 대화 기록을 저장하거나 재구성하면 유실됩니다. 다른 제공자가 생성한 서명되지 않은 추론은 다시 전달되지 않습니다.
- 스트리밍된 텍스트 델타는 이제 인덱스가 부여된 부분 `TextPart`에 텍스트를 담아 전달합니다. 각 청크의 `getText()`는 이전과 동일한 델타를 반환합니다.
- 스트림은 이제 추론 델타, 추론 서명 및 수정된 추론을 위한 추가 청크를 방출합니다.
  이러한 청크는 빈 `getText()`를 가지며 툴 호출을 전달하지 않으므로 청크 수를 세거나 모든 청크를 답변 텍스트로 처리하는 코드에 영향을 미칠 수 있습니다.

#### `BedrockChatOptions.requestParameters`의 타입이 `Map<String, Object>`로 확장됨 {#_bedrockchatoptions_requestparameters_widened_to_map}

`BedrockChatOptions.requestParameters`(및 이에 대응하는 Spring Boot 프로퍼티인 `BedrockConverseProxyChatProperties.requestParameters`)의 타입이 `Map<String, String>`에서 `Map<String, Object>`로 확장되었습니다.
이를 통해 Bedrock Converse의 `additionalModelRequestFields`를 통해 전달되는 Anthropic의 `output_config`와 같은 구조화된 제공자 고유 필드에 대해 중첩 맵과 리스트를 값으로 사용할 수 있습니다.

##### 영향 {#_impact_9}

이 API에 할당되거나 이 API로부터 읽어오는 명시적 타입 변수 `Map<String, String>`을 사용하는 호출자에게는 소스 수준의 호환성 손상(breaking change)입니다.
인라인 맵 리터럴 및 이미 `Map<String, Object>`(또는 `var`)를 사용하는 호출자는 영향을 받지 않습니다.

##### 마이그레이션 {#_migration_4}

명시적 타입의 `Map<String, String>` 변수를 `Map<String, Object>`로 변경하세요.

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

이제 중첩된 값이 지원됩니다.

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
맵 키는 문자 그대로 바인딩됩니다. 정확한 제공자 필드 이름(예: `output-config`가 아닌 `output_config`)을 사용하세요.
:::

### Mistral AI {#_mistral_ai}

#### 변경: `MistralAiChatModel`이 메시지 파트로부터 메시지를 구성함 {#_changed_mistralaichatmodel_builds_its_messages_from_message_parts}

`MistralAiChatModel`은 응답의 모든 콘텐츠 청크를 청크 순서대로 하나의 `MessagePart`에 매핑합니다. 생각은 `ReasoningPart`, 텍스트는 `TextPart`, 인용 참조 또는 이미지 청크는 `UnknownPart`가 되며, 툴 호출은 `ToolCallPart`로 그 뒤를 잇습니다.
Mistral 추론 또는 기타 Mistral 청크를 전달하는 어시스턴트 메시지는 파트 순서대로 콘텐츠 청크로 다시 전달되므로 Mistral의 권장 사항대로 추론 모델이 생각을 다시 전달받습니다.
미디어가 포함된 `UserMessage`의 파트는 순서대로 전송되므로 텍스트와 이미지가 번갈아 배치될 수 있습니다.
[Reasoning Content](./api/chat/mistralai-chat.md#_reasoning_content)를 참고하세요.

##### 영향 {#_impact_10}

- `getText()`는 구분 기호 없이 응답의 텍스트 청크를 결합합니다. 이전에는 플랫폼 줄 바꿈 문자로 결합하여 인용 주변의 텍스트가 분리되었습니다.
- 스트리밍된 청크는 이제 `ChatResponseMetadata`에 항상 응답 id와 모델을 전달합니다. 사용량이 없는 청크는 빈 사용량을 보고합니다.
- 추론은 `ReasoningPart`에 `provider` 속성(`MessagePart.PROVIDER_ATTRIBUTE`)이 `mistral_ai`로 설정된 경우에만 다시 전달되므로 파트 속성 없이 대화 기록을 저장하거나 재구성하면 유실됩니다.
- 이전 버전에 의해 빌드된 메시지와 같이 추론 파트가 없는 어시스턴트 메시지는 `thinking_content` 메타데이터 키 아래의 생각이 생각 청크로 다시 전달됩니다. 이전 버전에서는 생각을 다시 전송하지 않았습니다.
- 미디어가 포함된 `UserMessage`는 텍스트가 없을 때 더 이상 빈 텍스트 청크를 전송하지 않습니다.
- `MistralAiApi.ChatCompletionMessage.ThinkChunk`에 `signature` 컴포넌트가 추가되었습니다. 레코드 패턴으로 이를 분해하는 코드는 해당 컴포넌트를 추가해야 합니다.

##### 지원 중단 (Deprecated) {#_deprecated_6}

- `MistralAiChatModel.THINKING_CONTENT_METADATA`: `getResult().getOutput().getReasoning()`에서 추론을 읽으세요.
  이 메타데이터 항목은 계속 작성되지만, 재생 시 추론 파트가 없는 어시스턴트 메시지에서만 읽힙니다.

### PgVector Store {#_pgvector_store}

#### `PgVectorStore`에서 `distance`가 예약된 메타데이터 키임 {#_distance_is_a_reserved_metadata_key_in_pgvectorstore}

`PgVectorStore`는 계산된 유사도 거리(distance)를 반환되는 각 문서의 메타데이터에 `distance` 키(`DocumentMetadata.DISTANCE`를 통해)로 기록합니다.
이전에는 저장된 문서의 자체 메타데이터에 이미 `distance` 키가 포함되어 있는 경우 계산된 값으로 조용히 덮어썼습니다.
이 문제가 수정되었습니다. 저장된 값이 보존되며 충돌이 감지되면 경고가 기록됩니다.

##### 영향 {#_impact_11}

문서에 도메인별 데이터(예: 지리적 거리)를 위해 `distance`라는 필드를 저장하는 경우 해당 값은 이제 유사도 검색 후에도 유지됩니다.
영향을 받는 각 문서에 대해 `WARN` 수준의 로그 항목이 출력됩니다.

```text
Skipping computed similarity distance for document <id> because its metadata already contains a 'distance' key
```

메타데이터 키의 작성 여부와 관계없이 계산된 유사도 점수는 여전히 `Document.getScore()`를 통해 확인할 수 있습니다.

##### 마이그레이션 {#_migration_5}

`document.getMetadata().get("distance")`에서 계산된 유사도 거리를 읽는 것에 의존하고 있다면 항상 채워져 있으며 `1.0 - distance`를 반환하는 `document.getScore()`로 전환하세요(점수가 높을수록 더 유사함을 의미).
문서에서 도메인별 데이터에 `distance`를 사용하는 경우 충돌 및 경고를 방지하기 위해 해당 필드의 이름을 바꾸는 것을 고려하세요.

### Chat Client {#_chat_client}

#### 신규: Finish Reason 카테고리 {#_new_finish_reason_categories}

`ChatGenerationMetadata.getFinishReasonCategory()`는 제공자의 finish reason을 `FinishReasonCategory`(`COMPLETED`, `TRUNCATED`, `TOOL_CALL`, `FILTERED`, `OTHER`, `UNSPECIFIED`)에 매핑하며, `ChatResponse.hasFinishReasonCategory(…)`는 응답의 모든 생성을 검사합니다.
`getFinishReason()`은 여전히 제공자가 사용하는 이름을 반환합니다.
Spring AI의 챗 모델은 자체 finish reason을 분류합니다.
커스텀 `ChatModel`도 `ChatGenerationMetadata.builder().finishReasonCategory(…)`를 사용하여 동일하게 작업할 수 있습니다.
이 설정이 없으면 원시 finish reason에서 카테고리가 파생됩니다.
[Finish Reason Categories](./api/chatclient.md#finish-reason-categories)를 참고하세요.

#### 변경: `entity(…)`가 변환할 수 없는 필터링된 응답에 대해 `ContentFilteredException`을 발생시킴 {#_changed_entity_throws_a_contentfilteredexception_for_a_filtered_response_it_cannot_convert}

`entity(…)`가 변환하려는 생성이 `content_filter`, `refusal`, `guardrail_intervened` 또는 `SAFETY` 등으로 인해 `FILTERED` 카테고리로 종료되었고 해당 텍스트가 비어 있거나 변환할 수 없는 경우, `entity(…)`는 `ContentFilteredException`을 발생시킵니다.
동일한 상황에서 `responseEntity(…)`는 `null` 엔티티를 포함하는 응답을 반환합니다.

##### 영향 {#_impact_12}

- 정상적으로 변환되는 필터링된 응답은 이전과 동일하게 반환됩니다.
- 이전에는 `entity(…)`가 변환기의 파싱 오류로 실패하거나 응답에 텍스트가 없는 경우 `null`을 반환했습니다.
  필터링된 응답에 대해 파싱 오류를 잡거나 `null`을 처리하던 코드는 이제 `ContentFilteredException`을 받게 됩니다.
  파싱 오류는 해당 예외의 원인(cause)이 됩니다.
- 이전에는 `responseEntity(…)`가 파싱 오류로 실패했습니다.
  이제는 `null` 엔티티를 반환합니다.
- `content()`, `chatResponse()` 및 스트리밍은 변경되지 않았습니다.

##### 마이그레이션 {#_migration_6}

필터링된 응답을 처리해야 하는 위치에서 `ContentFilteredException`을 캐치하세요.
이 예외에는 finish reason, 제공자가 반환한 텍스트 및 응답이 포함되어 있습니다.

#### 변경: `StructuredOutputValidationAdvisor`가 필터링된 응답을 재시도하지 않음 {#_changed_structuredoutputvalidationadvisor_does_not_repeat_a_filtered_response}

응답이 유효성 검사에 실패하고 `FILTERED` 카테고리로 종료된 경우 어드바이저는 모델에 다시 요청하지 않고 그대로 반환합니다.
이전에는 유효성 검사 오류와 함께 최대 `maxRepeatAttempts` 횟수까지 요청을 반복했으며 매 시도마다 동일하게 중단되었습니다.

### Chat Memory {#_chat_memory}

#### 지원 중단: `ChatMemory` 대신 세션 메모리(Session Memory) 사용 권장 {#_deprecated_chatmemory_in_favor_of_session_memory}

`ChatMemory` API(`ChatMemory`, `MessageWindowChatMemory`, `ChatMemoryRepository`, `InMemoryChatMemoryRepository`), `MessageChatMemoryAdvisor`, JDBC, Cassandra, Neo4j, MongoDB 및 Redis 챗 메모리 저장소와 해당 자동 구성은 3.0.0에서 제거될 예정으로 지원 중단되었습니다.
[Session memory](./api/session.md)가 이를 대체하며, [Migrating to Session Memory](./api/chat-memory.md#chat-memory-migration)에서 둘 간의 매핑을 안내합니다.
Cassandra, Neo4j, MongoDB, Redis용 세션 스토어와 HSQLDB, Oracle, SQL Server, SQLite용 세션 방언은 지원 중단된 모듈이 제거되는 3.0.0 이전에 제공될 예정입니다.

##### 영향 {#_impact_13}

런타임에는 아무것도 변경되지 않습니다. 지원 중단된 타입은 3.0.0까지 계속 작동합니다.

- 대화 키는 `ChatMemory.CONVERSATION_ID`와 동일한 값을 갖는 `MemoryAdvisor.CONVERSATION_ID`로 이동하므로 요청이 챗 메모리와 세션 어드바이저 모두에 도달합니다.
- `getConversationId(context)`는 `BaseChatMemoryAdvisor`에서 `MemoryAdvisor`로 상향 이동했습니다. `BaseChatMemoryAdvisor`가 이를 상속하므로 해당 구현체는 변경할 필요가 없습니다.
- `VectorStoreChatMemoryAdvisor`는 지원 중단되지 않았습니다.

### 어드바이저 (Advisors) {#_advisors}

#### 변경: 가드레일 거부(Guardrail Refusal) 표시 {#_changed_guardrail_refusals_are_marked}

`SafeGuardAdvisor`의 실패 응답은 이제 `GuardrailRefusal.FINISH_REASON` finish reason(`guardrailRefusal`)과 함께 가드레일 거부로 표시됩니다.
`GuardrailRefusal.isRefusal(chatResponse)`는 이러한 응답을 모델의 답변과 구분하며, `GuardrailRefusal.generation(text)`는 자체 가드레일 어드바이저에서 이를 생성합니다.
[Advisors](./api/advisors.md)를 참고하세요.

##### 영향 {#_impact_14}

실패 응답의 텍스트와 `content()`, `chatResponse()`, `stream()`의 결과는 이전과 동일합니다.

- 이전에 실패 응답을 출력 변환기에 전달했던 위치에서 `ChatClient.entity(…)`는 이제 거부 내용을 담은 `GuardrailRefusalException`을 발생시킵니다.
  이 예외는 `ContentFilteredException`의 일종입니다.
  기본 JSON 변환기를 사용할 경우 해당 변환이 실패했으므로 예외 타입이 변경됩니다.
  `ListOutputConverter`와 같이 일반 텍스트를 허용하는 변환기의 경우 이전에는 변환된 실패 응답을 반환했으나 이제 예외를 발생시킵니다.
- `ChatClient.responseEntity(…)`는 변환 대신 `null` 엔티티를 포함하는 응답을 반환합니다.
- `StructuredOutputValidationAdvisor`는 거부 응답을 검증하거나 모델에 다시 묻지 않고 있는 그대로 반환합니다.
- `SemanticCacheAdvisor`는 거부 응답을 캐시하지 않습니다.
- 이전에는 실패 응답에 finish reason이 없었습니다.
  스트림에서 `BaseAdvisor`를 기반으로 구축된 어드바이저는 finish reason이 있는 응답에서 `after` 단계를 실행하므로 체인에서 `SafeGuardAdvisor`보다 앞선 어드바이저는 일반 호출에서 이미 그랬듯이 이제 거부 응답에 대해 이를 실행합니다.

##### 마이그레이션 {#_migration_7}

체인에 `SafeGuardAdvisor`가 있는 `entity(…)` 주변에서 `GuardrailRefusalException`을 캐치하고 `getRefusal()`로 거부 내용을 읽으세요.
예외 없이 거부 응답을 가져오려면 `responseEntity(…)`를 사용하세요.

### 모던 MCP 서버 (Modern MCP Server) {#_modern_mcp_server}

#### 변경: 완성(Completions)이 프롬프트 또는 템플릿에 속함 {#upgrading-modern-mcp-completions}

Spring AI 2.1.0-RC2에서 모던 MCP 서버(`spring.ai.mcp.server.protocol=MODERN`)는 별도의 `List<SyncCompletionRegistration>` 빈과 `McpSyncCompletionRepository`에서 완성을 제공했습니다.
두 가지 모두 제거되었습니다. 완성은 이제 해당 프롬프트나 리소스 템플릿에 속합니다.
[Completions](./api/mcp/mcp-modern-server-boot-starter-docs.md#_completions)를 참고하세요.

##### 마이그레이션 {#_migration_8}

- 프로그래밍 방식의 완성을 해당 프롬프트 또는 템플릿의 `withCompletionHandler`로 이동하세요.
- `SyncResourceTemplateRegistration`은 이제 SDK의 `McpSyncResourceTemplate`을 유지합니다.
  `of(…)` 팩토리는 변경되지 않았지만 접근자는 `template()`이며, 이 접근자의 `definition()`은 이전에 `resourceTemplate()`이 반환했던 `ResourceTemplate`입니다. 정식(canonical) 생성자는 SDK 템플릿을 받습니다.

## 2.0.3으로 업그레이드 {#upgrading-to-2-0-3}

### 캐싱을 사용하는 프롬프트 토큰 사용량 {#_prompt_token_usage_with_caching}

Anthropic 및 Bedrock Converse는 이제 동기식 및 스트리밍 응답 모두에 대해 `Usage.getPromptTokens()` 및 `gen_ai.usage.input_tokens` 관찰 속성에 캐시 읽기 및 캐시 쓰기 토큰을 포함합니다.
이전에는 이 값에 캐시되지 않은 입력 토큰만 계산되었습니다.
Anthropic의 `Usage.getTotalTokens()`에도 캐시된 입력 토큰이 포함됩니다. Bedrock의 제공자 보고 총합에는 이미 포함되어 있습니다.
별도의 캐시 읽기 및 캐시 쓰기 사용량 필드는 계속 사용할 수 있습니다.
애플리케이션이 이전 동작을 보정하기 위해 프롬프트 토큰 수에 캐시 토큰을 수동으로 추가하고 있었다면 중복 계산을 방지하기 위해 해당 조정을 제거하세요.

### TikaDocumentReader 텍스트 추출 제한 {#_tikadocumentreader_text_extraction_limit}

`TikaDocumentReader`는 이제 문서에서 최대 `TikaDocumentReader.DEFAULT_MAX_CHARACTERS` (10,000,000) 글자까지만 추출합니다.
이전에는 전체 문서가 메모리로 추출되었기 때문에 읽기에 사용되는 메모리는 문서 크기에 의해서만 제한되었습니다.

#### 영향 {#_impact_15}

텍스트가 10,000,000자를 초과하는 문서를 읽으면 이제 `Document`를 반환하는 대신 `IllegalStateException`이 발생합니다.
이는 대략 수천 페이지의 텍스트에 해당하므로 일반적인 문서는 영향을 받지 않습니다.

`ContentHandler`를 사용하는 생성자는 핸들러가 자체적인 쓰기 제한을 계속 제어하므로 영향을 받지 않습니다.

#### 마이그레이션 {#_migration_9}

더 큰 문서를 읽으려면 명시적 제한을 전달하거나 `-1`을 전달하여 이전 동작으로 복원하세요.
추출된 텍스트는 메모리에 유지되므로 제한을 비활성화하는 것은 신뢰할 수 있는 소스의 문서에 대해서만 안전합니다.

```java
// 변경 전
new TikaDocumentReader(resource, ExtractedTextFormatter.defaults());

// 변경 후, 최대 50,000,000자까지 문서 읽기
new TikaDocumentReader(resource, 50_000_000, ExtractedTextFormatter.defaults());

// 변경 후, 아무런 제한 없이 읽기
new TikaDocumentReader(resource, -1, ExtractedTextFormatter.defaults());
```

### Typesense Vector Store 필터 값 이스케이프 강화 {#_typesense_vector_store_filter_value_escaping_hardened}

`TypesenseFilterExpressionConverter`는 더 이상 필터 값을 JSON으로 직렬화하지 않습니다.
`filter_by` 문법은 JSON이 아닙니다. 백틱만이 문자열 리터럴을 구분하며 큰따옴표는 구분자가 아니라 값의 일부로 일치됩니다.
값은 이제 백틱 리터럴로 방출되며 백틱을 포함하는 값은 거부되고 `java.util.Date` 값은 epoch 밀리초로 방출됩니다.

#### 영향 {#_impact_16}

- 문자열 값 필터에 대해 생성된 `filter_by` 문자열의 형식이 변경되어 큰따옴표 대신 백틱으로 값을 구분합니다.

```
# 변경 전
metadata.country: "BG"

# 변경 후
metadata.country: `BG`
```

Typesense는 백틱, 큰따옴표, 괄호, 대괄호, 쉼표, `&&` 또는 `||`를 포함하지 않는 값에 대해 두 형식을 동일하게 평가하므로 대부분의 애플리케이션은 전송 형식 외에 동작 변경을 느끼지 못할 것입니다.
이 변경 전에는 이러한 문자가 포함된 값이 잘못 일치되었습니다.
* 리터럴 백틱 문자를 포함하는 필터 값은 이제 변환 시 `IllegalArgumentException`과 함께 거부됩니다.
Typesense의 `filter_by` 파서는 포함된 백틱에 대한 이스케이프 메커니즘이 없으므로 이러한 값은 안전하게 표현될 수 없었으며 이미 이 변경 전에도 신뢰할 수 없었습니다.
* `Number`, `Boolean`, `Date`가 아닌 값은 `String#valueOf`로 변환되어 백틱 리터럴로 방출됩니다.
이전에는 이러한 값이 JSON으로 직렬화되어 큰따옴표로 묶였습니다.
예를 들어 enum 필터 값은 이제 `metadata.day: "MONDAY"` 대신 `` `metadata.day: `MONDAY `` `` `를 생성합니다.
* `java.util.Date` 필터 값은 이제 Typesense 클라이언트가 저장할 때 사용하는 표현과 일치하도록 epoch 밀리초로 방출됩니다.

```
# 변경 전
metadata.activationDate: "1970-01-01T00:00:02.000Z"

# 변경 후
metadata.activationDate: 2000
```

저장된 값은 숫자인 반면 필터는 따옴표로 묶인 문자열과 비교했기 때문에 이 변경 전에는 날짜 필터가 어떤 문서와도 일치할 수 없었습니다.

#### 마이그레이션 {#_migration_10}

애플리케이션이 다음을 수행하지 않는 한 코드 변경이 필요하지 않습니다.

- 테스트 등에서 `TypesenseFilterExpressionConverter#convertExpression()`에 의해 생성된 정확한 문자열을 단언(assert)하는 경우 백틱으로 구분된 형식으로 기대치를 업데이트하세요.
- Typesense 기반 벡터 스토어의 `SearchRequest.filterExpression()`에 백틱 문자가 포함된 메타데이터 값을 전달하는 경우 이러한 값은 더 이상 허용되지 않으므로 백틱을 제거하거나 교체하세요.
- `Date` 대신 숫자로 epoch 밀리초를 전달하는 등 이전에 손상되었던 날짜 필터링을 우회하여 사용하고 있었던 경우 이러한 필터는 계속 작동하며 이제 `Date` 값을 직접 전달할 수도 있습니다.

## 2.0.2로 업그레이드 {#upgrading-to-2-0-2}

### 텍스트 음성 변환(TTS) 및 전사(Transcription) 모델 관찰성 {#_observations_for_text_to_speech_and_transcription_models}

OpenAI 텍스트 음성 변환 및 전사 모델, ElevenLabs 텍스트 음성 변환 모델, Stability AI 이미지 모델은 이제 `ObservationRegistry`를 사용할 수 있을 때 관찰 정보를 보고합니다(`gen_ai.client.operation`, `gen_ai.operation.name`은 각각 `text_to_speech`, `transcription` 또는 `image`로 설정됨).
레지스트리가 있는 애플리케이션에서는 이러한 호출에 대한 새로운 메트릭 시리즈와 스팬(spans)을 볼 수 있습니다.
콘텐츠 로깅 핸들러는 기본적으로 비활성화되어 있습니다. [Observability](./observability/index.md)를 참고하세요.

### Neo4j Chat Memory Repository {#_neo4j_chat_memory_repository}

#### 오래된 인덱스가 올바른 프로퍼티 인덱스로 교체됨 {#_stale_indexes_replaced_with_correct_property_indexes}

`Neo4jChatMemoryRepositoryConfig`에서 생성한 인덱스가 잘못된 노드 프로퍼티를 참조하고 있었기 때문에 항상 비어 있었으며, 이로 인해 모든 대화 조회가 전체 레이블 스캔으로 대체되었습니다.

##### 영향 {#_impact_17}

기존 배포 환경에는 어떤 노드도 가지고 있지 않은 프로퍼티를 인덱싱하는 두 개의 오래된 인덱스가 있습니다.

- `Session.conversationId`의 `session_conversation_id_index` (저장소는 `Session.id`를 쿼리함)
- `Message.index`의 `message_index_index` (저장소는 `Message.idx`로 정렬함)

시작 시 올바른 프로퍼티를 가진 두 개의 새로운 인덱스가 생성됩니다.

- `Session.id`의 `session_id_index`
- `Message.idx`의 `message_idx_index`

##### 마이그레이션 {#_migration_11}

오래된 인덱스는 무해하지만 공간을 낭비합니다.
업그레이드 후 수동으로 제거하세요.

```cypher
DROP INDEX session_conversation_id_index IF EXISTS;
DROP INDEX message_index_index IF EXISTS;
```

### `SemanticCacheAdvisor`의 필수 Scope Resolver {#_mandatory_scope_resolver_for_semanticcacheadvisor}

`SemanticCacheAdvisor`는 이제 테넌트 또는 사용자 식별자와 같은 각 요청의 스코프를 반환하는 `SemanticCacheScopeResolver`를 요구합니다.
캐시된 응답은 동일한 스코프로 확인되는 요청 간에만 공유되므로 한 사용자를 위해 생성된 응답이 유사한 질문을 하는 다른 사용자에게 반환되지 않습니다.
[Cache Scope](./api/vectordbs/redis.md#semantic-cache-scope)를 참고하세요.

#### 영향 {#_impact_18}

- `SemanticCacheAdvisor` 생성자는 두 번째 인수로 `SemanticCacheScopeResolver`를 받으며, `scopeResolver`가 설정되지 않은 경우 `SemanticCacheAdvisor.Builder.build()`가 실패합니다.
- 리졸버가 `null` 또는 빈 문자열을 반환하면 요청은 캐시를 우회합니다. 캐시에서 읽거나 캐시에 쓰지 않습니다.
- 자동 구성은 애플리케이션이 `SemanticCacheScopeResolver` 빈을 정의할 때만 `SemanticCacheAdvisor` 빈을 등록합니다.
- 스코프가 시스템 프롬프트를 격리 경계로 대체합니다. 리졸버가 스코프에 시스템 프롬프트를 포함하지 않는 한 다른 시스템 프롬프트를 가진 요청도 동일한 스코프 내에서 캐시된 응답을 공유합니다.
- 커스텀 `SemanticCache` 구현체는 컨텍스트 해시 메서드를 구현해야 합니다. [`SemanticCache` 인터페이스 변경 사항](#semantic-cache-interface-changes)을 참고하세요.
- `SemanticCacheAdvisor`는 `SemanticCacheAdvisor.Builder.ttl(Duration)` 또는 자동 구성된 어드바이저의 경우 `spring.ai.vectorstore.redis.semantic-cache.ttl` 프로퍼티를 통해 캐시된 응답에 대한 선택적 TTL(Time-To-Live)을 허용합니다.
  이 설정이 없으면 캐시된 응답은 이전과 마찬가지로 만료되지 않습니다.
- 각 캐시 항목과 함께 저장되는 컨텍스트 해시는 이제 스코프의 해시이므로 이전 버전에서 캐시된 항목은 더 이상 반환되지 않습니다. `SemanticCache.clear()`로 제거하거나 TTL과 함께 저장된 경우 만료되도록 두세요.

#### 마이그레이션 {#_migration_12}

인증된 주체(principal)로부터 애플리케이션이 설정한 어드바이저 파라미터와 같이 신뢰할 수 있는 소스에서 스코프를 파생하는 스코프 리졸버를 제공하세요.

```java
SemanticCacheAdvisor cacheAdvisor = SemanticCacheAdvisor.builder()
    .cache(semanticCache)
    .scopeResolver(request -> (String) request.context().get("tenantId"))
    .build();

chatClient.prompt()
    .user(question)
    .advisors(a -> a.param("tenantId", tenantId))
    .call();
```

자동 구성에 의존하는 경우 리졸버를 빈으로 선언하세요.

```java
@Bean
SemanticCacheScopeResolver semanticCacheScopeResolver() {
    return request -> (String) request.context().get("tenantId");
}
```

모든 사용자가 공유하고 시스템 프롬프트로 격리되던 이전 동작을 유지하려면 `request -> "shared|" + request.prompt().getSystemMessage().getText()`와 같이 고정 스코프에 시스템 프롬프트를 포함하세요.

### `SemanticCache` 인터페이스 변경 사항 {#semantic-cache-interface-changes}

`SemanticCacheAdvisor`는 스코프의 해시를 컨텍스트 해시로 `SemanticCache`에 전달하여 캐시된 응답을 격리합니다.
`SemanticCache`의 컨텍스트 해시 메서드는 컨텍스트 해시를 무시하는 기본(default) 메서드였으므로 이를 오버라이드하지 않은 커스텀 구현체는 모든 스코프에서 캐시된 응답을 공유했습니다.

#### 영향 {#_impact_19}

- `set(String query, ChatResponse response, @Nullable String contextHash)` 및 `get(String query, @Nullable String contextHash)`가 이제 추상(abstract) 메서드가 되었습니다.
- 새로운 추상 메서드 `set(String query, ChatResponse response, @Nullable String contextHash, Duration ttl)`은 지정된 TTL 이후 만료되는 캐시된 응답을 저장합니다.
  TTL이 구성되었을 때 `SemanticCacheAdvisor`에 의해 사용됩니다.
- 커스텀 `SemanticCache` 구현체는 이러한 메서드를 구현할 때까지 컴파일되지 않습니다.
  `DefaultSemanticCache`는 이를 구현하고 있으며, TTL 변형은 기본 벡터 스토어가 `RedisVectorStore`여야 하며 그렇지 않으면 `UnsupportedOperationException`을 발생시킵니다.

#### 마이그레이션 {#_migration_13}

커스텀 `SemanticCache` 구현체에서 세 가지 메서드를 구현하세요.
각 항목과 함께 컨텍스트 해시를 저장하고 동일한 컨텍스트 해시로 저장된 항목만 반환하세요.

```java
@Override
public void set(String query, ChatResponse response, @Nullable String contextHash) {
    // 컨텍스트 해시와 함께 항목 저장
}

@Override
public void set(String query, ChatResponse response, @Nullable String contextHash, Duration ttl) {
    // TTL 후 만료되도록 컨텍스트 해시와 함께 항목 저장
}

@Override
public Optional<ChatResponse> get(String query, @Nullable String contextHash) {
    // 동일한 컨텍스트 해시로 저장된 항목만 일치
}
```

컨텍스트 해시를 무시한 채 `set(String, ChatResponse)` 또는 `get(String)`에 위임하지 마세요. 스코프 간에 캐시된 응답이 공유됩니다.

## 2.0.1로 업그레이드 {#upgrading-to-2-0-1}

### Redis Chat Memory Repository 자동 구성 모듈 이름 변경 {#_redis_chat_memory_repository_auto_configuration_module_renaming}

Redis 챗 메모리 자동 구성 모듈의 이름이 `spring-ai-autoconfigure-model-chat-memory-repository-redis`로 변경되었습니다.

#### 영향 {#_impact_20}

Redis 챗 메모리 자동 구성 모듈의 아티팩트 ID와 구성 프로퍼티가 변경되었습니다.

- **아티팩트:** `spring-ai-autoconfigure-model-chat-memory-redis` → `spring-ai-autoconfigure-model-chat-memory-repository-redis`
- **구성 프로퍼티:** `spring.ai.chat.memory.redis.**` → `spring.ai.chat.memory.repository.redis.**`

#### 마이그레이션 {#_migration_14}

- 새 아티팩트 ID를 사용하도록 Maven/Gradle 의존성을 업데이트하세요.

```xml
<!-- 변경 전 -->
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-model-chat-memory-redis</artifactId>
</dependency>

<!-- 변경 후 -->
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-model-chat-memory-repository-redis</artifactId>
</dependency>
```

- 새 접두사를 사용하도록 구성 프로퍼티를 업데이트하세요.

```properties
# 변경 전
spring.ai.chat.memory.redis.*=xxx

# 변경 후
spring.ai.chat.memory.repository.redis.*=xxx
```

#### 부드러운 전환 {#_smooth_transition}

새 모듈은 지원 중단된 모듈로부터 원활한 전환을 제공합니다.

- 지원 중단된 `spring-ai-autoconfigure-model-chat-memory-redis` 모듈은 여전히 존재하며 전이적 의존성을 통해 새 모듈에 의존하므로 기존 의존성은 변경 없이 계속 작동합니다.
- 지원 중단된 `RedisChatMemoryProperties` (`spring.ai.chat.memory.redis`)는 모든 프로퍼티를 현재의 `RedisChatMemoryRepositoryProperties` (`spring.ai.chat.memory.repository.redis`)에 위임하므로(이 페이지 아래의 `.options` 지원 중단에 사용된 것과 동일한 위임 메커니즘) 기존 프로퍼티 구성은 계속 작동합니다.

::: info
지원 중단된 모듈과 레거시 구성 접두사는 향후 릴리스에서 제거될 예정입니다.
:::

### Mistral AI 검열(Moderation) 카테고리 재구성 {#_mistral_ai_moderation_categories_restructured}

Mistral AI 검열 모델이 `mistral-moderation-2411`(2026년 6월 30일 서비스 종료)에서 `mistral-moderation-2603`으로 마이그레이션되었습니다.
이 마이그레이션의 일환으로 단일 `dangerousAndCriminalContent` 카테고리가 `dangerous`와 `criminal`의 두 가지 개별 카테고리로 분할되었습니다.
새로운 `jailbreaking` 카테고리도 추가되었습니다.

#### 영향 {#_impact_21}

`Categories` 및 `CategoryScores`의 다음 메서드는 지원 중단되었으며 향후 릴리스에서 제거될 예정입니다.

- `Categories.isDangerousAndCriminalContent()`
- `Categories.Builder.dangerousAndCriminalContent(boolean)`
- `CategoryScores.getDangerousAndCriminalContent()`
- `CategoryScores.Builder.dangerousAndCriminalContent(double)`

#### 마이그레이션 {#_migration_15}

지원 중단된 `dangerousAndCriminalContent` 메서드 사용을 새로운 `criminal` 및 `dangerous` 메서드로 교체하세요.

```java
// 변경 전
boolean flagged = categories.isDangerousAndCriminalContent();
double score = categoryScores.getDangerousAndCriminalContent();

Categories categories = Categories.builder()
    .dangerousAndCriminalContent(true)
    .build();

// 변경 후
boolean flagged = categories.isCriminal() || categories.isDangerous();
double score = categoryScores.getCriminal() + categoryScores.getDangerous();

Categories categories = Categories.builder()
    .criminal(true)
    .dangerous(true)
    .build();
```

이전에는 해당 항목이 없었던 새로운 `jailbreaking` 카테고리도 확인할 수 있습니다.

```java
boolean jailbreakAttempt = categories.isJailbreaking();
double jailbreakScore = categoryScores.getJailbreaking();
```

### Mistral AI Chat Model 열거형(Enum) 업데이트 {#_mistral_ai_chat_model_enumeration_updated}

`MistralAiApi.ChatModel`이 Mistral AI의 [현재 모델 라인업](https://docs.mistral.ai/models/overview#legacy-models)을 추적하도록 업데이트되었습니다. 여러 상수가 Mistral AI에서 지원 종료한 모델을 가리키고 있었습니다.

#### 영향 {#_impact_22}

- `ChatModel.MAGISTRAL_MEDIUM`, `ChatModel.MAGISTRAL_SMALL`, `ChatModel.DEVSTRAL`, `ChatModel.OPEN_MISTRAL_NEMO`가 제거되었습니다. 이들이 가리키던 모델(`magistral-medium-latest`, `magistral-small-latest`, `devstral-latest`, `open-mistral-nemo`)은 모두 지원 종료 날짜가 지났으므로 이러한 상수를 참조하는 코드는 더 이상 컴파일되지 않습니다.
- `ChatModel.MISTRAL_SMALL`은 이제 `mistral-small-2603`을 대상으로 합니다(이전에는 `mistral-small-latest`).
- `ChatModel.MISTRAL_MEDIUM`은 이제 `mistral-medium-3-5`를 대상으로 합니다(이전에는 `mistral-medium-latest`).
- `ChatModel.MISTRAL_LARGE`도 이제 `mistral-medium-3-5`를 대상으로 합니다. Mistral Large는 서비스가 종료되었으며 Mistral AI는 대체재로 Mistral Medium 3.5를 권장합니다. `MISTRAL_LARGE`는 하위 호환성을 위한 별칭으로만 유지됩니다.

#### 마이그레이션 {#_migration_16}

제거된 상수에 대한 참조를 지원되는 모델로 교체하세요.

```java
// 변경 전
String model = MistralAiApi.ChatModel.MAGISTRAL_MEDIUM.getValue();

// 변경 후
String model = MistralAiApi.ChatModel.MISTRAL_MEDIUM.getValue();
```

Magistral의 추론("thinking") 출력에 의존하고 있었다면 `MistralAiApi.ChatCompletionRequest.ReasoningEffort`를 `MISTRAL_SMALL` 또는 `MISTRAL_MEDIUM`과 함께 사용하세요.

### MCP 툴 예외 처리 {#_mcp_tool_exception_handling}

#### 변경: 이제 `@McpTool` 예외 처리가 `@Tool`과 동일하게 동작함 {#_changed_mcptool_exception_handling_now_mirrors_tool}

`@McpTool` 애너테이션이 지정된 서버 메서드의 예외 처리 규약이 `@Tool`과 일치하도록 조정되었습니다.
이전에는 `@McpTool` 메서드에서 발생하는 모든 예외(선언된 체크 예외, `Error` 하위 유형, 프로토콜 수준의 `McpError` 포함)가 포착되어 모델에 전달되는 오류 `CallToolResult`로 조용히 변환되었습니다.
2.0.1부터 예외 디스패치는 `@Tool`에서 사용하는 것과 동일한 타입 기반 규칙을 따릅니다.

| 예외 타입 | 동작 |
| --- | --- |
| `RuntimeException` (`McpError` 제외) | 오류 `CallToolResult`로 변환되어 모델에 전달됨 |
| 선언된 체크 예외 (Checked exception) | `UndeclaredThrowableException`으로 상위 전파됨 — 하드 장애 발생, 모델에 도달하지 않음 |
| `Error` 하위 유형 | 변경 없이 상위 전파됨 — 하드 장애 발생 |
| `McpError` | 변경 없이 상위 전파됨 — 하드 장애 발생 (프로토콜 수준 시그널, 예: URL 유도) |

##### 영향 {#_impact_23}

문제를 알리고 예외가 모델에 오류 메시지로 전달되기를 기대하면서 의도적으로 체크 예외 또는 `Error`를 발생시켰던 `@McpTool` 메서드는 이제 예외를 상위로 전파합니다.

##### 마이그레이션 {#_migration_17}

`@McpTool` 메서드가 체크 예외 또는 `Error`를 발생시키고 모델이 오류 메시지를 보기를 원하는 경우 던지기 전에 메서드 본문에서 `RuntimeException`(또는 하위 클래스)으로 변환하세요.

```java
// 변경 전 — 체크 예외가 오류 결과로 조용히 변환됨
@McpTool(description = "Look up an order")
public String lookupOrder(String orderId) throws NotFoundException {
    throw new NotFoundException("Order not found: " + orderId);
}

// 변경 후 — 모델에 오류를 전달하기 위해 RuntimeException으로 감싸거나,
//         체크 예외 선언을 제거하고 전파되도록 둠
@McpTool(description = "Look up an order")
public String lookupOrder(String orderId) {
    throw new RuntimeException("Order not found: " + orderId); // 모델에 오류 결과로 도달함
}
```

체크 예외가 하드 장애가 되기를 원하는 경우 아무것도 변경할 필요가 없습니다. 기본적으로 이미 `UndeclaredThrowableException`으로 상위 전파됩니다.

#### 지원 중단: `toolCallExceptionClass` 생성자 파라미터 {#_deprecated_toolcallexceptionclass_constructor_parameter}

다음 클래스의 `toolCallExceptionClass` 파라미터는 지원 중단되었으며 2.1.0에서 제거될 예정입니다.
런타임에는 무시됩니다. 예외 디스패치는 이제 클래스 기반이 아니라 타입 기반입니다.

- `SyncMcpToolMethodCallback(ReturnMode, Method, Object, Class<? extends Throwable>)`
- `AsyncMcpToolMethodCallback(ReturnMode, Method, Object, Class<? extends Throwable>)`
- `SyncStatelessMcpToolMethodCallback(ReturnMode, Method, Object, Class<? extends Throwable>)`
- `AsyncStatelessMcpToolMethodCallback(ReturnMode, Method, Object, Class<? extends Throwable>)`
- `AbstractMcpToolProvider.doGetToolCallException()`

##### 마이그레이션 {#_migration_18}

3개 인수를 받는 생성자를 사용하세요.
`toolCallExceptionClass` 인수는 허용되지만 더 이상 아무런 영향을 미치지 않습니다.

```java
// 변경 전
new SyncMcpToolMethodCallback(ReturnMode.TEXT, method, provider, Exception.class);

// 변경 후
new SyncMcpToolMethodCallback(ReturnMode.TEXT, method, provider);
```

### 툴 호출 (Tool Calling) {#_tool_calling}

#### 신규: 툴 호출 제한 {#_new_tool_call_limits}

`DefaultToolCallingManager`는 이제 턴당 툴 호출 수를 제한합니다(툴당 `DefaultToolCallingManager.DEFAULT_MAX_CALLS_PER_TOOL` (40), 전체 `DEFAULT_MAX_TOTAL_TOOL_CALLS` (150)). 이전에는 아무런 제한이 없었습니다.

이러한 기본값은 넉넉하므로 대부분의 애플리케이션은 눈치채지 못할 것입니다. 정당한 워크로드가 이를 초과하는 경우 `ToolCallingManager.builder().maxCallsPerTool(…)` / `.unlimitedCallsPerTool()`(또는 `spring.ai.tools.limits.*` 프로퍼티)를 통해 제한을 늘리거나 비활성화하세요. [Tool Call Limits](./api/tools.md#tool-call-limits)를 참고하세요.

#### 변경: 이제 `ToolCallingAdvisor` 사용량이 루프 전체에 걸쳐 누적됨 {#_changed_toolcallingadvisor_usage_now_accumulated_across_the_loop}

`ToolCallingAdvisor`는 이제 최종 `ChatClientResponse`에서 마지막 호출의 `Usage`만 노출하는 대신 툴 호출 루프의 모든 내부 모델 호출에 걸친 토큰 사용량을 구성합니다. 툴 호출 교환 후 정확한 `Usage`/토큰 수를 단언하는 코드나 테스트에서는 더 높고 누적된 값을 관찰하게 됩니다. API 변경은 필요하지 않습니다.

### OpenAI {#_openai}

#### 변경: 툴 호출 Strict 모드의 기본값이 이제 `false`임 {#_changed_tool_calling_strict_mode_now_defaults_to_false}

`OpenAiChatModel`은 더 이상 툴 스키마의 기본값을 `strict(true)`로 설정하지 않습니다. `JsonSchemaGenerator`는 OpenAI의 strict 모드에서 요구하는 null 허용 타입 패턴을 사용하는 대신 선택적 파라미터를 `required`에서 생략하므로, 이전 기본값에서는 선택적 파라미터가 있는 모든 툴이 OpenAI에서 400 오류와 함께 거부되었습니다.

##### 영향 {#_impact_24}

암시적 `strict(true)` 기본값에 의존하던 툴은 이제 명시적으로 요청하지 않는 한 비-strict로 전송됩니다. 이는 OpenAI 자체의 스키마 준수 검사에만 영향을 미치며 툴 실행 및 결과는 변경되지 않습니다.

##### 마이그레이션 {#_migration_19}

`OpenAiChatOptions#strict(true)`를 통해 다시 활성화하세요. 활성화되면 스키마가 OpenAI의 strict 모드 규약을 계속 충족할 수 있도록 선택적 파라미터가 null 허용 타입으로 자동 확장되고 `required`에 역채워집니다.

```java
OpenAiChatOptions options = OpenAiChatOptions.builder()
    .strict(true)
    .build();
```

#### 변경: `OpenAiAudioSpeechModel` 스트리밍이 이제 실제 오디오 청크를 방출함 {#_changed_openaiaudiospeechmodel_streaming_now_emits_real_audio_chunks}

`OpenAiAudioSpeechModel.stream(TextToSpeechPrompt)`는 이전에는 전체 응답을 버퍼링하여 단일 `Flux` 요소로 방출했습니다. 이제 OpenAI에 `stream_format=audio`를 요청하고 도착하는 대로 청크를 방출합니다.

##### 영향 {#_impact_25}

완전한 오디오가 들어있다고 가정하고 `Flux`의 첫 번째 요소만 소비하던 코드(예: `blockFirst()`를 통해)는 이제 첫 번째 청크만 받게 됩니다.

##### 마이그레이션 {#_migration_20}

첫 번째 요소만 가져오는 대신 방출된 모든 청크를 연결하세요. 전체 예제는 [Bridging a Streaming Response](./api/audio/speech.md#streaming-consume-inputstream)를 참고하세요.

### 이제 TranscriptionModel이 StreamingTranscriptionModel을 확장함 {#_transcriptionmodel_now_extends_streamingtranscriptionmodel}

`TranscriptionModel`이 이제 `StreamingTranscriptionModel`을 확장하므로 스트리밍 전사가 모든 전사 모델의 일급 기능이 됩니다.

`StreamingTranscriptionModel`은 `Flux.error(new UnsupportedOperationException(…))`를 반환하는 기본 `stream(AudioTranscriptionPrompt)` 구현을 제공하므로 기존 커스텀 `TranscriptionModel` 구현체는 변경 없이 계속 컴파일됩니다.

#### 영향 {#_impact_26}

이를 오버라이드하지 않은 커스텀 구현체에서 `stream()`을 호출하면 `UnsupportedOperationException`을 방출하는 `Flux`가 반환됩니다.

#### 마이그레이션 {#_migration_21}

커스텀 `TranscriptionModel`이 스트리밍 전사를 지원해야 하는 경우 `stream(AudioTranscriptionPrompt)` 메서드를 오버라이드하세요.
네이티브 스트리밍 구현을 제공하거나 동기 `call()` 결과를 단일 요소 `Flux`로 래핑할 수 있습니다.

```java
public class CustomTranscriptionModel implements TranscriptionModel {

    @Override
    public AudioTranscriptionResponse call(AudioTranscriptionPrompt prompt) {
        // ...
    }

    @Override
    public Flux<AudioTranscriptionResponse> stream(AudioTranscriptionPrompt prompt) {
        // 동기 호출 결과를 단일 요소 Flux로 래핑
        return Flux.just(call(prompt));
    }
}
```

스트리밍이 필요하지 않은 경우 아무 작업도 필요하지 않습니다. 기본 구현이 자동으로 상속됩니다.

### 미디어 빌더: 타입이 지정된 `data()` 오버로드가 `data(Object)`를 대체함 {#_media_builder_typed_data_overloads_replace_dataobject}

`Media.Builder.data(Object)`가 타입이 지정된 오버로드(`data(byte[])`, `data(String)`, `data(URI)`, `data(URL)`, `data(Resource)`)로 대체되었습니다.

#### 영향 {#_impact_27}

정적 타입이 `Object`인 인수로 `.data(…)`를 호출하는 코드는 더 이상 컴파일되지 않습니다. 일치하는 오버로드가 없습니다.

#### 마이그레이션 {#_migration_22}

`.data(…)`를 호출하기 전에 구체적인 타입으로 좁히세요.

```java
// 변경 전
Object data = getMediaData();
Media.builder().mimeType(mimeType).data(data).build();

// 변경 후
Object data = getMediaData();
if (data instanceof byte[] bytes) {
    Media.builder().mimeType(mimeType).data(bytes).build();
}
else if (data instanceof String s) {
    Media.builder().mimeType(mimeType).data(s).build();
}
```

### 툴 확인 폴백(Fallback)이 기본적으로 비활성화됨 {#_tool_resolution_fallback_disabled_by_default}

빈으로 등록되었지만 요청에 첨부되지 않은 툴을 확인하고 실행하던 폴백 메커니즘이 기본적으로 비활성화되었습니다.
이전에는 모델이 요청에 첨부되지 않은 툴에 대한 툴 호출을 반환했을 때 `DefaultToolCallingManager`가 애플리케이션 전체 `ToolCallbackResolver`(애플리케이션 컨텍스트의 모든 `ToolCallback` 빈에 의해 지원됨)로 폴백하여 확인된 툴을 실행했습니다.
2.0.1부터는 `.tools(…)`, `.defaultTools(…)` 또는 `ToolCallingChatOptions.toolCallbacks(…)`를 통해 요청에 첨부된 툴만이 해당 요청에 대해 실행될 수 있는 유일한 툴입니다.

이전 동작으로 복원하려면 확인 폴백을 다시 활성화하세요.

```properties
spring.ai.tools.resolution.fallback.enabled=true
```

`ToolCallingManager`를 직접 구성할 때는 빌더 스위치를 대신 사용하세요.

```java
ToolCallingManager toolCallingManager = ToolCallingManager.builder()
    .toolCallbackResolver(toolCallbackResolver)
    .resolutionFallbackEnabled(true) // 기본값은 false
    .build();
```

자세한 내용은 [Tool Resolution](./api/tools.md#tool-resolution)을 참고하세요.

## 2.0.0으로 업그레이드 {#upgrading-to-2-0-0}

이 섹션에서는 Spring AI 1.1.x에서 2.0.0으로 업그레이드할 때 발생하는 모든 호환성 손상 변경 사항(breaking changes)과 마이그레이션 단계를 다룹니다.

### 어드바이저 (Advisors) {#_advisors_2}

#### `spring-ai-advisors-vector-store`가 `spring-ai-vector-store-advisor`로 이름 변경됨 {#_spring_ai_advisors_vector_store_renamed_to_spring_ai_vector_store_advisor}

다른 Spring AI 모듈의 명명 규칙과 더 잘 맞추기 위해 `spring-ai-advisors-vector-store` 모듈의 이름이 `spring-ai-vector-store-advisor`로 변경되었습니다.

#### 신규: `ToolSearchToolCallingAdvisor` 자동 구성 및 스타터 {#_new_toolsearchtoolcallingadvisor_auto_configuration_and_starter}

Spring Boot 자동 구성(`spring-ai-autoconfigure-tool-search-advisor`) 및 일치하는 스타터(`spring-ai-starter-tool-search-advisor`)를 이제 사용할 수 있습니다.
활성화되면 `ToolSearchToolCallingAdvisor`가 자동 구성된 `ChatClient`에서 기본 `ToolCallingAdvisor`를 대체하여 호출당 LLM으로 전송되는 툴 정의를 가장 관련성이 높은 것들로만 제한합니다(키워드 또는 시맨틱 검색을 통해).

스타터를 추가하고 프로퍼티를 설정하여 활성화하세요.

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-tool-search-advisor</artifactId>
</dependency>
```

```properties
spring.ai.chat.client.tool-search-advisor.enabled=true

# 인덱스 타입 선택: regex (기본값), lucene, 또는 vector
spring.ai.chat.client.tool-search-advisor.tool-index-type=regex
```

`regex` 인덱스는 추가 의존성이 필요하지 않습니다.
`lucene` 인덱스는 클래스패스에 `org.apache.lucene:lucene-core`가 필요합니다.
`vector` 인덱스는 `VectorStore` 빈이 필요합니다(클래스패스에 `spring-ai-vector-store` 필요).

#### 변경: `Advisor.DEFAULT_CHAT_MEMORY_PRECEDENCE_ORDER` 기본값 {#_changed_advisor_default_chat_memory_precedence_order_default_value}

`Advisor.DEFAULT_CHAT_MEMORY_PRECEDENCE_ORDER`가 `Ordered.HIGHEST_PRECEDENCE + 1000`에서 `Ordered.HIGHEST_PRECEDENCE + 200`으로 변경되어 기본 순서에서 메모리 어드바이저가 `ToolCallingAdvisor`(`HIGHEST_PRECEDENCE + 300`)의 *외부*에 배치됩니다.

`ToolCallingAdvisor`는 이제 기본적으로 툴 호출 반복 전반에 걸쳐 대화 기록을 내부적으로 관리합니다. 메모리 어드바이저는 최종 사용자/어시스턴트 교환만 저장하며 툴 호출 메시지를 `ChatMemoryRepository`에 절대 쓰지 않습니다. 대부분의 저장소 구현체가 해당 메시지 유형을 지원하지 않기 때문에 이것이 올바른 기본값입니다.

루프 *내부*에 메모리가 필요한 경우(예: `InMemoryChatMemoryRepository` 사용 시) 어드바이저 순서를 `ToolCallingAdvisor.DEFAULT_ORDER`보다 높게 명시적으로 설정하고 `.disableInternalConversationHistory()`를 호출하세요.

```java
var toolCallingAdvisor = ToolCallingAdvisor.builder()
    .disableInternalConversationHistory()
    .build();
var chatMemoryAdvisor = MessageChatMemoryAdvisor.builder(chatMemory)
    .advisorOrder(Ordered.HIGHEST_PRECEDENCE + 400)
    .build();
```

::: tip
2.1.0부터 [session memory](./api/session.md)가 `ChatMemory`를 대체합니다. 이는 툴 호출 메시지를 유지하고 기본적으로 툴 루프 내부에서 실행되며 대화의 턴 인식 뷰에서 각 프롬프트를 구성합니다. [Migrating to Session Memory](./api/chat-memory.md#chat-memory-migration)를 참고하세요.
:::

### 툴 호출 (Tool Calling) {#tool-calling-1x-to-2x}

#### 제거됨: `ToolCallingChatOptions`에서 `internalToolExecutionEnabled` {#_removed_internaltoolexecutionenabled_from_toolcallingchatoptions}

`ToolCallingChatOptions` 및 모든 제공자별 `ChatOptions` 클래스(예: `OpenAiChatOptions`, `AnthropicChatOptions`)에서 `internalToolExecutionEnabled` 옵션이 제거되었습니다. 해당하는 Spring Boot 구성 프로퍼티 `spring.ai.<provider>.chat.internal-tool-execution-enabled`도 제거되었습니다.

##### 영향 {#_impact_28}

사용자 제어 툴 실행을 사용하기 위해 `.internalToolExecutionEnabled(false)`를 설정하는 코드는 더 이상 컴파일되지 않습니다.
`.internalToolExecutionEnabled(true)`를 설정(내부 루프를 명시적으로 활성화)하는 코드는 더 이상 컴파일되지 않으며, 암시하던 동작이 더 이상 존재하지 않습니다. 모든 `ChatModel` 구현체에서 모델별 내부 툴 실행이 제거되었습니다.

##### 마이그레이션 {#_migration_23}

`.internalToolExecutionEnabled(…)`에 대한 모든 호출을 제거하세요. 권장되는 방식은 다음과 같습니다.

- ***`ChatClient`를 통한 `ToolCallingAdvisor`*** (권장) — 툴이 있을 때 자동 등록되며 플래그가 필요하지 않습니다.
- ***`ChatModel`을 직접 통한 사용자 제어 루프*** — `ToolCallingAdvisor` 없이 `ChatModel`을 호출하기만 하면 됩니다. 툴 호출이 자동으로 실행되지 않습니다. 직접 `chatResponse.hasToolCalls()`를 확인하고 `ToolCallingManager`로 루프를 구동하세요.

```java
// 변경 전
ChatOptions options = ToolCallingChatOptions.builder()
    .toolCallbacks(ToolCallbacks.from(new MyTools()))
    .internalToolExecutionEnabled(false)   // <-- 이 줄 제거
    .build();

// 변경 후
ChatOptions options = ToolCallingChatOptions.builder()
    .toolCallbacks(ToolCallbacks.from(new MyTools()))
    .build();
```

#### 제거됨: `ToolExecutionEligibilityPredicate` 및 `DefaultToolExecutionEligibilityPredicate` {#_removed_toolexecutioneligibilitypredicate_and_defaulttoolexecutioneligibilitypredicate}

`ToolExecutionEligibilityPredicate`(2.0.0부터 지원 중단됨) 및 기본 구현체인 `DefaultToolExecutionEligibilityPredicate`가 제거되었습니다. 이 인터페이스들은 옵션 기반 정책 검사(`internalToolExecutionEnabled`)와 응답 검사(`hasToolCalls()`)를 결합했습니다. 옵션 기반 플래그가 사라졌으므로 `ChatModel` 수준에서의 대체재는 없습니다.

##### 마이그레이션 {#_migration_24}

툴 실행이 실행되는 시점을 커스터마이즈하기 위해 `ToolExecutionEligibilityPredicate`를 구현했다면 `ToolExecutionEligibilityChecker`(아래 참조)로 마이그레이션하여 `ToolCallingAdvisor`에 제공하세요.

#### 신규: `ToolCallingAdvisor`의 `ToolExecutionEligibilityChecker` {#_new_toolexecutioneligibilitychecker_in_toolcallingadvisor}

툴 호출 루프가 반복되는 시점을 커스터마이즈하기 위해 이제 `ToolCallingAdvisor.Builder`에 `ToolExecutionEligibilityChecker` (`Function<ChatResponse, Boolean>`)를 설정할 수 있습니다. 기본값은 `chatResponse -> chatResponse != null && chatResponse.hasToolCalls()`입니다.

이는 제공자 고유의 중단 이유(stop-reason) 로직을 위한 확장 지점입니다(예: 툴 호출 존재 여부 외에 finish reason 확인).

```java
ToolCallingAdvisor advisor = ToolCallingAdvisor.builder()
    .toolExecutionEligibilityChecker(response ->
        response != null && response.hasToolCalls()
            && !"stop".equals(response.getResult().getMetadata().getFinishReason()))
    .build();
```

Spring Boot 사용자는 `ToolExecutionEligibilityChecker` 빈을 제공할 수 있습니다. 이 빈은 자동 구성된 `ToolCallingAdvisor.Builder`에 의해 자동으로 선택됩니다.

```java
@Bean
ToolExecutionEligibilityChecker myChecker() {
    return response -> response != null && response.hasToolCalls();
}
```

#### 신규: `spring.ai.chat.client.tool-calling.enabled` 프로퍼티 {#_new_spring_ai_chat_client_tool_calling_enabled_property}

새로운 `spring.ai.chat.client.tool-calling.enabled` 프로퍼티(기본값 `true`)는 자동 구성된 `ChatClient`에 의해 `ToolCallingAdvisor`가 자동 등록되는지 여부를 제어합니다.
모든 호출에 대해 자동 툴 실행을 비활성화하려면 `false`로 설정하세요. 툴은 여전히 AI 모델에 정의로 전송되지만 툴 호출 응답은 자동으로 실행되지 않습니다.

```properties
spring.ai.chat.client.tool-calling.enabled=false
```

이는 모든 개별 호출에서 `AdvisorParams.toolCallingAdvisorAutoRegister(false)`를 사용하는 것에 대한 전역적인 대안입니다.

#### 제거됨: 어드바이저 빌더 및 자동 구성에서 `streamToolCallResponses` {#_removed_streamtoolcallresponses_from_advisor_builders_and_auto_configuration}

`ToolCallingAdvisor.Builder`, `ToolCallAdvisor.Builder`, `ToolSearchToolCallingAdvisor.Builder` 및 이에 대응하는 Spring Boot 자동 구성 프로퍼티에서 `streamToolCallResponses` 옵션이 제거되었습니다.

- `spring.ai.chat.client.tool-calling.stream-tool-call-responses`
- `spring.ai.chat.client.tool-search-advisor.stream-tool-call-responses`

##### 이유 {#_why}

`streamToolCallResponses=true`일 때 중간 툴 호출 요청 청크는 다운스트림으로 스트리밍되었지만 쌍을 이루는 `ToolResponseMessage`(LLM으로 다시 전송됨)는 스트리밍되지 않았습니다.
이러한 청크를 기록하는 모든 다운스트림 메모리 어드바이저는 해당 툴 응답 없이 툴 호출 요청만 수신하게 되어 대화 기록이 손상되었습니다.
이 설계상의 결함은 `ChatClientResponse`에 대한 호환성 손상 변경을 도입하지 않고는 해결할 수 없으므로 해당 옵션이 완전히 제거되었습니다.

##### 영향 {#_impact_29}

- 어드바이저 빌더에서 `.streamToolCallResponses(true)` 또는 `.streamToolCallResponses(false)`를 호출하는 모든 코드는 컴파일에 실패합니다.
- 제거된 프로퍼티에 대한 모든 `application.properties` 또는 `application.yml` 항목은 조용히 무시됩니다.

##### 마이그레이션 {#_migration_25}

빌더 체인에서 `.streamToolCallResponses(…)`에 대한 모든 호출을 제거하세요.

```java
// 변경 전
var advisor = ToolCallingAdvisor.builder()
    .streamToolCallResponses(true)   // <-- 이 줄 제거
    .build();

// 변경 후
var advisor = ToolCallingAdvisor.builder().build();
```

`streamToolCallResponses=true`가 해결하고자 했던 사용 사례인 툴 호출 루프의 각 반복에 대한 가시성을 확보하려면 자동 등록된 어드바이저를 선택 해제하고 `AdvisorParams.toolCallingAdvisorAutoRegister(false)`를 사용하여 루프를 수동으로 구동하세요.

```java
ToolCallingManager toolCallingManager = ToolCallingManager.builder().build();
ToolCallback[] tools = ToolCallbacks.from(new WeatherTools());
ChatOptions chatOptions = ToolCallingChatOptions.builder()
    .toolCallbacks(tools)
    .build();

String question = "What is the weather in Amsterdam and Paris?";
Prompt prompt = new Prompt(List.of(new UserMessage(question)), chatOptions);

ChatClientResponse response = chatClient.prompt()
    .user(question)
    .options(chatOptions)
    .advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))
    .call()
    .chatClientResponse();

while (response.chatResponse() != null && response.chatResponse().hasToolCalls()) {
    // 실행하기 전에 여기에서 툴 호출 청크를 검사하거나 전달
    ToolExecutionResult result = toolCallingManager.executeToolCalls(prompt, response.chatResponse());
    prompt = new Prompt(result.conversationHistory(), chatOptions);
    response = chatClient.prompt()
        .messages(result.conversationHistory())
        .options(chatOptions)
        .advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))
        .call()
        .chatClientResponse();
}
// 여기에서 최종 답변을 전달하거나 처리
```

스트리밍 경로를 포함한 완전한 예제는 [User-Controlled Tool Execution — With ChatClient](./api/tools.md#user-controlled-tool-execution)를 참고하세요.

#### 제거됨: `ChatModel`의 내부 툴 실행 루프 {#_removed_internal_tool_execution_loop_in_chatmodel}

Spring AI 1.x에서는 모든 `ChatModel` 구현체에 자체 내부 툴 실행 루프가 포함되어 있었습니다. 툴을 포함하여 `chatModel.call(prompt)`를 호출하면 응답의 모든 툴 호출을 실행하고 모델이 툴 호출이 아닌 응답을 생성할 때까지 루프를 돌며 자동으로 모델을 다시 호출했습니다.

2.0에서는 모든 `ChatModel` 구현체(OpenAI, Anthropic, Ollama, DeepSeek, Bedrock, MiniMax, Mistral, Google GenAI)에서 이 내부 루프가 제거되었습니다. `ChatModel.call(prompt)` 및 `ChatModel.stream(prompt)`는 이제 모델의 원시 응답을 반환하며 툴 호출이 자동으로 실행되지 않습니다.

##### 영향 {#_impact_30}

툴을 사용하여 `ChatModel`을 직접 호출하고 자동 실행에 의존하던 코드는 이제 실행되지 않은 채 모델의 툴 호출 요청을 응답으로 받게 됩니다.

##### 마이그레이션 {#_migration_26}

대부분의 애플리케이션의 경우 `ChatClient`로 전환하세요. 자동 등록된 `ToolCallingAdvisor`가 루프를 대신 실행해 줍니다.

```java
ChatClient.create(chatModel)
    .prompt(question)
    .tools(new MyTools())
    .call()
    .content();
```

커스텀 오케스트레이터, 인프라 코드 등 `ChatModel`이 직접 필요한 경우에는 `ToolCallingManager`를 사용하여 루프를 수동으로 구동하세요. [ChatModel Tool Calling: Driving the Loop Manually](./api/tools/chatmodel-tool-calling.md#driving-the-loop-manually)를 참고하세요.

#### 제거됨: `SpringBeanToolCallbackResolver` 및 `toolNames()` {#_removed_springbeantoolcallbackresolver_and_toolnames}

단순 `Function`/`Supplier`/`Consumer` 빈에서 이름으로 툴을 확인하던 `SpringBeanToolCallbackResolver` 및 `toolNames()` API가 제거되었습니다. 툴은 이제 명시적인 `ToolCallback` 인스턴스 또는 `@Tool` 애너테이션이 지정된 객체로 등록되어야 합니다.

##### 영향 {#_impact_31}

`Function` 빈을 선언하고 `toolNames(…)`를 통해 이름으로 참조하던 코드는 더 이상 컴파일되거나 확인되지 않습니다.

##### 마이그레이션 {#_migration_27}

`ToolCallback` 빈을 직접 선언하세요(함수형 스타일 툴의 경우 `FunctionToolCallback.builder()` 사용).

```java
// 변경 전 (1.x) — 이름으로 확인되는 단순 Function 빈
@Bean
@Description("Get the weather in location")
Function<WeatherRequest, WeatherResponse> currentWeather() {
    return weatherService::getWeather;
}
chatClient.prompt().toolNames("currentWeather"); // 더 이상 존재하지 않음

// 변경 후 (2.0) — 명시적 ToolCallback 빈
@Bean
ToolCallback currentWeather() {
    return FunctionToolCallback.builder("currentWeather", weatherService::getWeather)
        .description("Get the weather in location")
        .inputType(WeatherRequest.class)
        .build();
}

@Autowired ToolCallback currentWeather;

chatClient.prompt()
    .user("What's the weather in Copenhagen?")
    .tools(currentWeather)
    .call()
    .content();
```

메서드 기반 툴도 `@Tool`을 사용하여 선언할 수 있습니다.

```java
class WeatherTools {
    @Tool(description = "Get the weather in location")
    WeatherResponse currentWeather(WeatherRequest request) {
        return weatherService.getWeather(request);
    }
}

chatClient.prompt().tools(new WeatherTools()).call().content();
```

#### 이름 변경: `ToolCallAdvisor` → `ToolCallingAdvisor` {#_renamed_toolcalladvisor_toolcallingadvisor}

재귀적 툴 호출 어드바이저 클래스의 이름이 명확성을 위해 변경되었습니다. `ToolCallAdvisor`를 직접 참조한 경우(예: 커스텀 인스턴스를 등록하거나 확장한 경우) 참조를 `ToolCallingAdvisor`로 업데이트하세요.

```java
// 변경 전 (1.x)
var advisor = ToolCallAdvisor.builder()...;

// 변경 후 (2.0)
var advisor = ToolCallingAdvisor.builder()...;
```

#### 이름 변경: `FunctionCallback` API → `ToolCallback` API {#_renamed_functioncallback_api_toolcallback_api}

Spring AI 1.0에서는 이전 `FunctionCallback` API의 대체재로 `ToolCallback`을 도입했습니다. 2.0에서는 지원 중단되었던 `FunctionCallback` 타입과 메서드를 완전히 제거합니다. 이제 모든 곳에서 "함수(function)" 대신 "툴(tool)"이라는 일관된 용어를 사용합니다.

여전히 레거시 `FunctionCallback` API를 사용하던 버전에서 업그레이드하는 경우:

| 이전 (레거시) | 이후 (2.0) |
| --- | --- |
| `FunctionCallback` | `ToolCallback` |
| `FunctionCallback.builder().function(name, fn)` | `FunctionToolCallback.builder(name, fn)` |
| `FunctionCallback.builder().method(…)` | `ToolDefinition`을 사용하는 `MethodToolCallback.builder()` |
| `FunctionCallingOptions` | `ToolCallingChatOptions` |
| `FunctionCallingOptions.builder().functionCallbacks(…)` | `ToolCallingChatOptions.builder().toolCallbacks(…)` |
| `ChatClient.Builder#defaultFunctions(…)` | `ChatClient.Builder#defaultTools(…)` |
| `ChatClient.prompt().functions(…)` | `ChatClient.prompt().tools(…)` |

예시:

```java
// 변경 전 — 함수 스타일 콜백
FunctionCallback.builder()
    .function("getCurrentWeather", new MockWeatherService())
    .description("Get the weather in location")
    .inputType(MockWeatherService.Request.class)
    .build();

// 변경 후 — FunctionToolCallback을 통한 명시적 ToolCallback
FunctionToolCallback.builder("getCurrentWeather", new MockWeatherService())
    .description("Get the weather in location")
    .inputType(MockWeatherService.Request.class)
    .build();
```

```java
// 변경 전 — 빌더의 defaultFunctions
ChatClient.builder(chatModel)
    .defaultFunctions(
        FunctionCallback.builder()
            .function("WeatherInfo", new MockWeatherService())
            .description("Get the current weather")
            .inputType(MockWeatherService.Request.class)
            .build())
    .build();

// 변경 후 — 빌더의 defaultTools
ChatClient.builder(chatModel)
    .defaultTools(
        FunctionToolCallback.builder("WeatherInfo", new MockWeatherService())
            .description("Get the current weather")
            .inputType(MockWeatherService.Request.class)
            .build())
    .build();
```

```java
// 변경 전 — 호출별 functions()
chatClient.prompt()
    .user("...")
    .functions(callback)
    .call();

// 변경 후 — 호출별 tools()
chatClient.prompt()
    .user("...")
    .tools(callback)
    .call();
```

새로운 코드에서는 선언적 `@Tool` 애너테이션을 사용하는 것이 좋습니다. [Defining Tools](./api/tools.md#defining-tools)를 참고하세요.

### JDBC Chat Memory `sequence_id` 컬럼 {#_jdbc_chat_memory_sequence_id_column}

`JdbcChatMemoryRepository` 스키마에 대화 내 메시지 순서를 결정하는 `sequence_id BIGINT` 컬럼이 추가되었습니다. 이전에는 정렬이 `timestamp` 컬럼에 의존했으나 `TIMESTAMP` 정밀도는 데이터베이스마다 다릅니다(MySQL 및 MariaDB의 기본 정밀도는 1초이므로 같은 초 내에 저장된 메시지가 비결정적인 순서로 반환됨). 전용 정수 시퀀스는 지원되는 모든 데이터베이스에서 동일하게 정렬됩니다.

`timestamp` 컬럼은 유지됩니다. 이제 메시지 생성 시간을 저장하며 애플리케이션이 메시지 생성 시간을 표시할 수 있도록 `JdbcChatMemoryRepository.CONVERSATION_TS` 키(`java.time.Instant`) 아래의 메시지 메타데이터에 노출됩니다. 타임스탬프는 저장 시 보존됩니다. 대화를 다시 저장해도 기존 메시지의 원래 생성 시간이 유지됩니다.

#### 영향 {#_impact_32}

- `SPRING_AI_CHAT_MEMORY` 테이블에 `sequence_id` 컬럼(`BIGINT`, Oracle의 경우 `NUMBER(19)`, SQLite의 경우 `INTEGER`)과 `SPRING_AI_CHAT_MEMORY_CONVERSATION_ID_SEQUENCE_ID_IDX` 인덱스가 추가됩니다. `timestamp` 컬럼과 인덱스는 변경되지 않습니다.
- 메시지가 이제 `sequence_id`로 정렬되므로 Spring AI 1.x에서 생성된 기존 테이블이 작동하려면 새 컬럼이 필요합니다.
- 저장소에서 읽은 메시지는 이제 메타데이터에 생성 타임스탬프를 전달합니다. 메타데이터가 다르기 때문에 검색된 메시지는 코드에서 생성된 다른 동일한 메시지와 더 이상 동일하지 않습니다(`Message.equals`). 값으로 메시지를 비교하거나 세트 또는 맵에서 메시지 동등성에 의존하는 코드는 이를 고려해야 합니다.

#### 마이그레이션 {#_migration_28}

이 변경은 추가적(additive)인 변경입니다. 새 컬럼을 추가하고 기존 대화별 순서에서 역채워 넣으세요. 데이터는 손실되지 않으며 `timestamp` 컬럼은 유지됩니다. PostgreSQL의 경우:

```sql
ALTER TABLE SPRING_AI_CHAT_MEMORY ADD COLUMN sequence_id BIGINT;

WITH ordered AS (
    SELECT ctid, ROW_NUMBER() OVER (PARTITION BY conversation_id ORDER BY "timestamp") - 1 AS seq
    FROM SPRING_AI_CHAT_MEMORY
)
UPDATE SPRING_AI_CHAT_MEMORY t
SET sequence_id = o.seq
FROM ordered o
WHERE t.ctid = o.ctid;

ALTER TABLE SPRING_AI_CHAT_MEMORY ALTER COLUMN sequence_id SET NOT NULL;

CREATE INDEX SPRING_AI_CHAT_MEMORY_CONVERSATION_ID_SEQUENCE_ID_IDX
ON SPRING_AI_CHAT_MEMORY(conversation_id, sequence_id);
```

사용 중인 데이터베이스에 맞게 식별자 따옴표 및 행 식별 표현식(위의 `ctid`)을 조정하세요. `ROW_NUMBER() OVER (PARTITION BY conversation_id ORDER BY <timestamp>)` 패턴은 지원되는 모든 엔진에서 기존 대화별 순서를 재현합니다. 또는 챗 메모리는 영구적인 기록이 아니라 최근 대화 컨텍스트를 보유하므로 업데이트된 `schema-<platform>.sql` 스크립트를 사용하여 테이블을 삭제하고 다시 생성할 수도 있습니다.

### 옵션 불변성 및 기본값 {#_options_immutability_and_default_values}

#### 옵션에 대한 엄격한 불변성 {#_strict_immutability_for_options}

옵션 클래스(`ChatOptions`, `EmbeddingOptions` 등)는 이제 엄격하게 불변(immutable)입니다.
옵션 내의 컬렉션(`toolCallbacks`, `stopSequences`, `customHeaders` 등)은 이제 수정할 수 없는(unmodifiable) 컬렉션으로 저장됩니다.
또한 값이 없음을 더 잘 표현하기 위해 빈 컬렉션 대신 null 허용 컬렉션이 사용됩니다.

##### 영향 {#_impact_33}

- 옵션이 이제 엄격하게 불변이므로 `ChatOptions#copy()` 및 `*Options#fromOptions(*Options)` 메서드가 제거되었습니다.
- 옵션 게터(getter)가 반환한 컬렉션을 수정하면 `UnsupportedOperationException`이 발생합니다.

##### 마이그레이션 {#_migration_29}

수정된 옵션 인스턴스 복사본을 생성하려면 `copy()` 또는 `fromOptions()` 대신 `mutate()` 메서드를 사용하세요.

```java
// 변경 전
OllamaChatOptions options = originalOptions.copy();
options.setFoo("...");

// 변경 후
OllamaChatOptions options = originalOptions.mutate()
        .foo("...")
        .build();
```

#### 옵션 생성자로 이동된 기본값 {#_default_values_moved_to_options_constructors}

옵션의 기본값(기본 모델 이름, temperature 등)이 `Model` 구현체 및 `*Properties` 구성 클래스에서 옵션 생성자 자체로 이동되었습니다.
`*Properties` 클래스의 기본 구성 프로퍼티는 더 이상 필요하지 않으며 옵션 수준의 기본값과 일치해야 하므로 제거되었습니다.

##### 영향 {#_impact_34}

- `ChatModel#getDefaultOptions()`는 `ChatModel#getOptions()`로 대체되어 지원 중단되었습니다.
- 기본값은 더 이상 `*Properties` 클래스에 중복 정의되지 않습니다.

##### 마이그레이션 {#_migration_30}

모델의 기본 옵션을 검색할 때 `getDefaultOptions()` 대신 `getOptions()`를 사용하세요.

```java
// 변경 전
ChatOptions options = chatModel.getDefaultOptions();

// 변경 후
ChatOptions options = chatModel.getOptions();
```

#### 구성 프로퍼티 평탄화 (Flattening) {#_configuration_properties_flattening}

위에서 설명한 챗 구성 변경 사항을 기반으로 다른 모든 모델(Embedding, Image, Audio, Moderation, OCR 등)의 구성 프로퍼티에서 `.options` 접두사를 더 이상 사용하지 않습니다.
예를 들어 이전의 `spring.ai.openai.embedding.options.model`은 이제 `spring.ai.openai.embedding.model`입니다.
원활한 마이그레이션 경험을 보장하기 위해 `.options` 변형에 대한 지원 중단된 구성 프로퍼티가 제공됩니다.

##### 영향 {#_impact_35}

- `*Properties` 클래스의 `getOptions()` 메서드는 지원 중단되었습니다.
- `*Properties` 내의 중첩된 `Options` 클래스는 지원 중단되었습니다.
- `toOptions()` 메서드가 중첩된 `Options` 클래스에서 루트 `*Properties` 클래스로 이동되었습니다.

##### 마이그레이션 {#_migration_31}

프로퍼티 키에서 `.options` 세그먼트를 제거하도록 `application.properties` 또는 `application.yml`을 업데이트하세요.

```properties
# 변경 전
spring.ai.openai.embedding.options.model=text-embedding-3-small

# 변경 후
spring.ai.openai.embedding.model=text-embedding-3-small
```

Java 코드에서는 루트 프로퍼티 클래스를 직접 사용하여 옵션에 접근하거나 `toOptions()`를 호출하세요.

```java
// 변경 전
String model = properties.getOptions().getModel();
OpenAiEmbeddingOptions options = properties.getOptions().toOptions();

// 변경 후
String model = properties.getModel();
OpenAiEmbeddingOptions options = properties.toOptions();
```

#### 옵션 빌더에서 `N()`이 `n()`으로 이름 변경됨 {#_renamed_n_to_n_in_options_builders}

다양한 `*Options` 및 구성 프로퍼티 클래스의 `N()` 빌더 메서드가 Java 명명 규칙에 맞게 `n()`으로 변경되었습니다.

##### 영향 {#_impact_36}

- 이러한 빌더에서 `.N(value)`를 호출하는 모든 Java 코드는 컴파일에 실패합니다.

##### 마이그레이션 {#_migration_32}

대신 `.n(value)`를 호출하도록 코드를 업데이트하세요.

```java
// 변경 전
OpenAiChatOptions.builder().N(1).build();

// 변경 후
OpenAiChatOptions.builder().n(1).build();
```

### Ollama {#_ollama}

#### 이름 변경: `spring.ai.ollama.chat.think-option` → `spring.ai.ollama.chat.think` {#_renamed_spring_ai_ollama_chat_think_option_to_spring_ai_ollama_chat_think}

`spring.ai.ollama.chat.think-option` 구성 프로퍼티의 이름이 `spring.ai.ollama.chat.think`로 변경되었습니다.

그에 맞게 `application.properties` 또는 `application.yml`을 업데이트하세요.

```properties
# 변경 전
spring.ai.ollama.chat.think-option=true

# 변경 후
spring.ai.ollama.chat.think=true
```

### Minimax 전용 지원이 Anthropic 지원으로 대체됨 {#_minimax_dedicated_support_superseded_by_anthropic_support}

[Minimax 자체의 권장 사항](https://platform.minimax.io/docs/api-reference/text-anthropic-api)에 따라 Minimax 전용 지원이 제거되고 Anthropic 지원을 사용하도록 변경되었습니다.
대신 Spring AI Anthropic 지원을 사용하고 베이스 URL을 `https://api.minimax.io/anthropic`으로 설정한 뒤 MiniMax 모델로 구성하세요.
임베딩은 더 이상 지원되지 않습니다.

### JSON 유틸리티 리팩터링 {#_json_utilities_refactoring}

#### 신규: `JsonHelper` 및 업데이트된 `JacksonUtils` {#_new_jsonhelper_and_updated_jacksonutils}

JSON 직렬화 및 역직렬화를 수행하는 표준적인 방법으로 `spring-ai-commons`에 새로운 `JsonHelper` 클래스가 도입되었습니다.
인스턴스화가 가능하고 커스텀 `JsonMapper`를 허용하므로 사용 사례별로 JSON 동작을 간단하게 커스터마이즈할 수 있습니다.
`JacksonUtils`에는 공유되고 사전 구성된 `JsonMapper` 인스턴스를 반환하는 새로운 `getDefaultJsonMapper()` 정적 메서드가 추가되었습니다.

`JsonHelper`는 이전에 `JsonParser`, `ModelOptionsUtils`, `McpJsonParser`에 분산되어 있던 JSON 작업을 중앙 집중화합니다.
기본 생성자는 `JacksonUtils.getDefaultJsonMapper()`의 공유 매퍼를 사용합니다.
다른 직렬화 설정이 필요한 경우 커스텀 `JsonMapper`를 주입하세요.

```java
// 기본 — JacksonUtils의 공유 JsonMapper 사용
JsonHelper jsonHelper = new JsonHelper();

// 커스텀 — 자체 JsonMapper 제공
JsonMapper myMapper = JsonMapper.builder()
    .addModule(new JavaTimeModule())
    .build();
JsonHelper customHelper = new JsonHelper(myMapper);
```

#### 지원 중단: `JsonParser` {#_deprecated_jsonparser}

`JsonParser`(`org.springframework.ai.util.json` 패키지)는 제거될 예정으로 지원 중단되었습니다. 모든 메서드는 이제 `JsonHelper`에 위임합니다.

##### 영향 {#_impact_37}

`JsonParser` 메서드를 호출하는 코드는 컴파일 타임에 지원 중단 경고를 보게 됩니다.

##### 마이그레이션 {#_migration_33}

| 이전 | 이후 |
| --- | --- |
| `JsonParser.getJsonMapper()` | `JacksonUtils.getDefaultJsonMapper()` |
| `JsonParser.fromJson(json, MyType.class)` | `jsonHelper.fromJson(json, MyType.class)` |
| `JsonParser.fromJson(json, type)` | `jsonHelper.fromJson(json, type)` |
| `JsonParser.toJson(object)` | `jsonHelper.toJson(object)` |
| `JsonParser.toTypedObject(value, type)` | `jsonHelper.convertToTypedObject(value, type)` |

#### 제거됨: `ModelOptionsUtils`의 JSON 메서드 {#_removed_json_methods_from_modeloptionsutils}

모델 옵션이 더 이상 Jackson에 직접 의존하지 않으므로 `ModelOptionsUtils`의 다음 멤버가 제거되었습니다.

| 제거된 멤버 | 대체재 |
| --- | --- |
| `ModelOptionsUtils.JSON_MAPPER` | `JacksonUtils.getDefaultJsonMapper()` |
| `ModelOptionsUtils.jsonToMap(String)` | `jsonHelper.fromJsonToMap(json)` |
| `ModelOptionsUtils.jsonToObject(String, Class<T>)` | `jsonHelper.fromJson(json, type)` |
| `ModelOptionsUtils.toJsonString(Object)` | `jsonHelper.toJson(object)` |
| `ModelOptionsUtils.toJsonStringPrettyPrinter(Object)` | `JacksonUtils.getDefaultJsonMapper().writerWithDefaultPrettyPrinter().writeValueAsString(object)` |
| `ModelOptionsUtils.getJsonSchema(Type, boolean)` | `JsonSchemaUtils.getJsonSchema(type, toUpperCase)` |
| `ModelOptionsUtils.getJsonSchema(Type)` | `JsonSchemaUtils.getJsonSchema(type)` |
| `ModelOptionsUtils.toUpperCaseTypeValues(ObjectNode)` | `JsonSchemaUtils.toUpperCaseTypeValues(node)` |

##### 영향 {#_impact_38}

제거된 필드 또는 메서드를 참조하는 코드는 컴파일에 실패합니다.

##### 마이그레이션 {#_migration_34}

```java
// 변경 전
import org.springframework.ai.model.ModelOptionsUtils;

Map<String, Object> map = ModelOptionsUtils.jsonToMap(jsonString);
String json = ModelOptionsUtils.toJsonString(myObject);
JsonMapper mapper = ModelOptionsUtils.JSON_MAPPER;

// 변경 후
import org.springframework.ai.util.JsonHelper;
import org.springframework.ai.util.JacksonUtils;

private static final JsonHelper jsonHelper = new JsonHelper();

Map<String, Object> map = jsonHelper.fromJsonToMap(jsonString);
String json = jsonHelper.toJson(myObject);
JsonMapper mapper = JacksonUtils.getDefaultJsonMapper();
```

#### 제거됨: `McpJsonParser` {#_removed_mcpjsonparser}

`McpJsonParser`(`org.springframework.ai.mcp.annotation.method.tool.utils` 패키지)가 삭제되었습니다.
해당 기능은 이제 `JsonHelper`에 의해 처리됩니다.

##### 마이그레이션 {#_migration_35}

| 이전 | 이후 |
| --- | --- |
| `McpJsonParser.toMap(object)` | `jsonHelper.convertToMap(object)` |
| `McpJsonParser.fromMap(map, MyType.class)` | `jsonHelper.convertFromMap(map, MyType.class)` |
| `McpJsonParser.fromMap(map, typeReference)` | `jsonHelper.convertFromMap(map, parameterizedTypeReference)` |

### MCP 유도(Elicitation) API: `TypeReference`가 `ParameterizedTypeReference`로 교체됨 {#_mcp_elicitation_api_typereference_replaced_by_parameterizedtypereference}

`McpAsyncRequestContext` 및 `McpSyncRequestContext`에서 이전에 `tools.jackson.core.type.TypeReference<T>`를 허용했던 `elicit(…)` 오버로드가 이제 `org.springframework.core.ParameterizedTypeReference<T>`를 허용합니다.

#### 영향 {#_impact_39}

Jackson `TypeReference`로 이러한 메서드를 호출하는 모든 코드는 컴파일에 실패합니다.

영향을 받는 메서드 시그니처:

- `McpAsyncRequestContext.elicit(TypeReference<T>)`
- `McpAsyncRequestContext.elicit(Consumer<ElicitationSpec>, TypeReference<T>)`
- `McpSyncRequestContext.elicit(TypeReference<T>)`
- `McpSyncRequestContext.elicit(Consumer<ElicitationSpec>, TypeReference<T>)`

#### 마이그레이션 {#_migration_36}

Jackson `TypeReference` 익명 클래스를 Spring `ParameterizedTypeReference` 익명 클래스로 교체하세요.

```java
// 변경 전
import tools.jackson.core.type.TypeReference;

Mono<StructuredElicitResult<Map<String, Object>>> result =
    context.elicit(e -> e.message("Please fill in the form"),
        new TypeReference<Map<String, Object>>() {});

// 변경 후
import org.springframework.core.ParameterizedTypeReference;

Mono<StructuredElicitResult<Map<String, Object>>> result =
    context.elicit(e -> e.message("Please fill in the form"),
        new ParameterizedTypeReference<Map<String, Object>>() {});
```

동일한 변경이 `McpSyncRequestContext`에도 적용됩니다.

```java
// 변경 전
StructuredElicitResult<Person> result =
    context.elicit(e -> e.message("Provide your details"),
        new TypeReference<Person>() {});

// 변경 후
StructuredElicitResult<Person> result =
    context.elicit(e -> e.message("Provide your details"),
        new ParameterizedTypeReference<Person>() {});
```

### Google GenAI Embedding: `GoogleGenAiEmbeddingConnectionDetails` 패키지 변경 {#_google_genai_embedding_googlegenaiembeddingconnectiondetails_package_change}

`GoogleGenAiEmbeddingConnectionDetails`가 `org.springframework.ai.google.genai`에서
`org.springframework.ai.google.genai.embedding`으로 이동되었습니다.

#### 영향 {#_impact_40}

`GoogleGenAiEmbeddingConnectionDetails`를 직접 임포트하는 모든 코드는 컴파일에 실패합니다.

#### 마이그레이션 {#_migration_37}

import 문을 업데이트하세요.

```java
// 변경 전
import org.springframework.ai.google.genai.GoogleGenAiEmbeddingConnectionDetails;

// 변경 후
import org.springframework.ai.google.genai.embedding.GoogleGenAiEmbeddingConnectionDetails;
```

### ChatClient 툴 호출 {#_chatclient_tool_calling}

#### 자동 `ToolCallingAdvisor` 등록 {#_automatic_toolcallingadvisor_registration}

`ChatClient`는 이제 어드바이저 체인에 `ToolCallingAdvisor`를 항상 자동으로 등록하므로(명시적으로 비활성화하지 않는 한), 툴이 정적으로 구성되었든 런타임에 다른 어드바이저에 의해 주입되었든 관계없이 모델이 요청한 툴 호출이 자동으로 처리됩니다.

##### 영향 {#_impact_41}

이미 `ToolCallingAdvisor`를 명시적으로 추가하고 있는 기존 코드는 체인에 어드바이저가 두 번(명시적 추가에서 한 번, 자동 등록에서 한 번) 존재하게 됩니다.

##### 마이그레이션 {#_migration_38}

체인에서 명시적인 `ToolCallingAdvisor`를 제거하고 자동 등록이 처리하도록 두세요. 커스텀 구성이 필요한 경우 `ChatClient` 구성 시 사전 구성된 `ToolCallingAdvisor.Builder`를 제공하거나([Customizing the Default ToolCallingAdvisor](./api/chatclient.md#_customizing_the_default_toolcallingadvisor) 섹션 참조), 자동 등록을 비활성화하고 어드바이저를 수동으로 등록하세요.

```java
// 변경 전 — 수동 등록
chatClient.prompt("What's the weather?")
    .tools(weatherTool)
    .advisors(ToolCallingAdvisor.builder().build())
    .call().content();

// 변경 후 — 자동 등록이 처리함, 명시적 어드바이저 필요 없음
chatClient.prompt("What's the weather?")
    .tools(weatherTool)
    .call().content();

// 또는 완전한 제어를 유지하기 위해 자동 등록을 명시적으로 비활성화
chatClient.prompt("What's the weather?")
    .tools(weatherTool)
    .advisors(
        AdvisorParams.toolCallingAdvisorAutoRegister(false),
        ToolCallingAdvisor.builder().build()
    )
    .call().content();
```

#### 신규: `ToolAdvisor` 마커 인터페이스 {#_new_tooladvisor_marker_interface}

`ToolAdvisor` 마커 인터페이스가 추가되었습니다. `ToolCallingAdvisor`가 이를 구현합니다. `DefaultChatClient`는 이 마커를 확인하여 `ToolCallingAdvisor`를 자동 등록할지 여부를 결정합니다. 체인의 어드바이저 중 이미 `ToolAdvisor`를 구현한 것이 있으면 자동 등록을 건너뜁니다.

툴 호출 수명 주기를 소유하는 커스텀 어드바이저는 중복 `ToolCallingAdvisor`가 자동으로 추가되지 않도록 `ToolAdvisor`를 구현해야 합니다.

#### 신규: `MemoryAdvisor` 마커 인터페이스 {#_new_memoryadvisor_marker_interface}

`MemoryAdvisor` 마커 인터페이스가 추가되었습니다. `BaseChatMemoryAdvisor`가 이제 이를 확장합니다. `DefaultChatClient`는 이 마커를 사용하여 다운스트림 메모리 어드바이저를 감지하고 메모리 어드바이저가 있을 때 `ToolCallingAdvisor`의 내부 대화 기록을 비활성화합니다.

`BaseChatMemoryAdvisor`를 확장하지 않지만 툴 호출 자동 등록 로직과 통합되어야 하는 커스텀 메모리 어드바이저는 `MemoryAdvisor`를 구현해야 합니다.

#### 신규: 커스텀 `ToolCallingAdvisor` 구성을 위한 `ChatClient.builder()` 오버로드 {#_new_chatclient_builder_overload_for_custom_toolcallingadvisor_configuration}

새로운 5개 인수를 받는 `ChatClient.builder()` 정적 메서드와 일치하는 `DefaultChatClientBuilder` 생성자는 자동 등록 중에 사용되는 어드바이저를 구성하기 위해 `ToolCallingAdvisor.Builder<?>`를 허용합니다.

```java
ChatClient chatClient = ChatClient
    .builder(chatModel, observationRegistry, null, null,
            ToolCallingAdvisor.builder().toolCallingManager(myToolCallingManager))
    .build();
```

Spring Boot 사용자는 대신 다음 중 하나를 사용하는 것이 좋습니다.

- 체인에서 어드바이저의 위치를 제어하기 위해 `spring.ai.chat.client.tool-calling.advisor-order`를 설정합니다.
- 자동 구성된 빌더를 완전히 대체하기 위해 `ToolCallingAdvisor.Builder<?>` 빈을 선언합니다(`@ConditionalOnMissingBean`을 통해 억제됨).

#### 제거됨: `ChatClient`의 `ToolSpec` Consumer API {#_removed_toolspec_consumer_api_on_chatclient}

`tools(Consumer<ToolSpec>)` / `defaultTools(Consumer<ToolSpec>)` API 및 `ChatClient.ToolSpec` 인터페이스가 제거되었습니다. `tools(Object…)` / `defaultTools(Object…)` 메서드는 이제 `ToolCallback`, `ToolCallbackProvider`, `@Tool` 애너테이션이 지정된 POJO 인스턴스, 그리고 이러한 타입들의 컬렉션이나 배열을 직접 허용합니다. 컨텍스트는 전용 `toolContext()` / `defaultToolContext()` 메서드를 통해 별도로 설정됩니다.

##### 마이그레이션 {#_migration_39}

```java
// 변경 전
chatClient.prompt()
    .tools(t -> t.callbacks(myCallback).context("tenantId", "acme"))
    .call().content();

// 변경 후
chatClient.prompt()
    .tools(myCallback)
    .toolContext(Map.of("tenantId", "acme"))
    .call().content();
```

`ChatClientRequestSpec`의 개별 `toolCallbacks()` 메서드와 `ChatClient.Builder`의 `defaultToolCallbacks()`는 `tools(Object…)` / `defaultTools(Object…)`를 선호하여 지원 중단되었습니다.

#### 변경: `MethodToolCallbackProvider`가 `IllegalStateException` 대신 `IllegalArgumentException`을 발생시킴 {#_changed_methodtoolcallbackprovider_throws_illegalargumentexception_instead_of_illegalstateexception}

`MethodToolCallbackProvider`는 이제 다음 두 가지 경우에 (`IllegalStateException` 대신) `IllegalArgumentException`을 발생시킵니다.

- 툴 객체에 `@Tool` 애너테이션이 지정된 메서드가 없는 경우.
- 여러 툴 객체가 중복된 이름을 가진 콜백을 생성하는 경우.

##### 영향 {#_impact_42}

`MethodToolCallbackProvider`로부터(직접 또는 `ToolCallbacks.from()`을 통해) `IllegalStateException`을 잡는 코드는 업데이트되어야 합니다.

```java
// 변경 전
try {
    ToolCallbacks.from(myObject);
}
catch (IllegalStateException e) { ... }

// 변경 후
try {
    ToolCallbacks.from(myObject);
}
catch (IllegalArgumentException e) { ... }
```

#### 제거됨: Spring Bean 툴 확인 (`SpringBeanToolCallbackResolver`) {#_removed_spring_bean_tool_resolution_springbeantoolcallbackresolver}

`SpringBeanToolCallbackResolver` 및 단순 `Function` / `Supplier` / `Consumer` 빈을 선언하고 `toolNames()`를 통해 이름으로 참조하는 패턴이 제거되었습니다. `toolNames()` 메서드는 모든 챗 옵션 클래스 및 `ChatClient`에서 제거되었습니다.

##### 마이그레이션 {#_migration_40}

원시 함수형 빈 대신 `ToolCallback` 빈을 직접 선언하세요.

```java
// 변경 전 — 런타임에 이름으로 확인되는 단순 Function 빈
@Bean
@Description("Get the weather in location")
Function<WeatherRequest, WeatherResponse> currentWeather() {
    return weatherService::getWeather;
}

// 변경 후 — 명시적 ToolCallback 빈
@Bean
ToolCallback currentWeather() {
    return FunctionToolCallback.builder("currentWeather", weatherService::getWeather)
        .description("Get the weather in location")
        .inputType(WeatherRequest.class)
        .build();
}
```

그런 다음 `tools()`를 사용하여 빈을 직접 등록하세요.

```java
chatClient.prompt("What's the weather like in Copenhagen?")
    .tools(currentWeather)
    .call().content();
```

또는 선언적 접근 방식을 위해 `@Tool` 애너테이션이 지정된 메서드를 사용하세요([Tools API](./api/tools.md) 참고).

### Cloud Bindings {#_cloud_bindings}

[github.com/spring-cloud/spring-cloud-bindings](https://github.com/spring-cloud/spring-cloud-bindings) 통합을 제공하던 `spring-ai-spring-cloud-bindings` 모듈이 제거되었습니다.

### BeanOutputConverter JSON Schema 생성 {#_beanoutputconverter_json_schema_generation}

`BeanOutputConverter`는 이제 JSON Schema 생성을 `JsonSchemaGenerator`에 위임하여 구조화된 출력 변환을 툴 호출에 사용되는 JSON Schema 동작과 일치시킵니다.

#### 영향 {#_impact_43}

- 기본 생성자에서 선택적인 Kotlin 프로퍼티(null 허용 또는 기본값으로 선언됨)는 더 이상 JSON Schema `required` 배열에 포함되지 않습니다.
- `required`가 지정되지 않은 `@JsonProperty` 선언을 포함하여 `@JsonProperty(required = false)`로 애너테이션된 프로퍼티는 더 이상 필수로 처리되지 않습니다.
- 생성된 스키마는 이제 기본 타입에 대해 OpenAPI 스타일의 `format` 힌트(예: `int`의 경우 `int32`, `long`의 경우 `int64`, `LocalDateTime`의 경우 `date-time`)를 포함하여 툴 호출에 사용되는 형식 규칙과 일치합니다.
- `BeanOutputConverter.postProcessSchema(JsonNode)` 확장 지점이 제거되었습니다. 이 메서드를 오버라이드하는 커스텀 서브클래스는 컴파일에 실패합니다.

#### 마이그레이션 {#_migration_41}

JSON Schema 생성을 커스터마이즈하려면 대신 `BeanOutputConverter.generateSchema()`를 오버라이드하세요. 서브클래스는 `super.generateSchema()`에 위임하여 기본 스키마를 사후 처리할 수 있습니다.

```java
// 변경 전
class CustomConverter extends BeanOutputConverter<MyType> {

    CustomConverter() {
        super(MyType.class);
    }

    @Override
    protected void postProcessSchema(JsonNode schema) {
        // schema 변형
    }
}

// 변경 후
class CustomConverter extends BeanOutputConverter<MyType> {

    CustomConverter() {
        super(MyType.class);
    }

    @Override
    protected String generateSchema() {
        String schema = super.generateSchema();
        // schema 사후 처리
        return schema;
    }
}
```

### Azure Cosmos DB 지원 {#_azure_cosmos_db_support}

Azure Cosmos DB 벡터 스토어(`spring-ai-azure-cosmos-db-store`) 및 챗 메모리 저장소(`spring-ai-model-chat-memory-repository-cosmos-db`) 모듈과 해당 자동 구성 및 스타터가 Spring AI 프로젝트에서 제거되었습니다.

Azure Cosmos DB 지원은 이제 Azure Cosmos DB 팀에서 유지 관리하는 외부 모듈로 제공됩니다.
문서 및 의존성 좌표는 [azurecosmosdb.github.io/spring-ai/docs/index.html](https://azurecosmosdb.github.io/spring-ai/docs/index.html)을 참고하세요.

### MCP SDK 주요 변경 사항: 필수 필드 {#_mcp_sdk_breaking_changes_required_fields}

MCP SDK는 컴팩트 레코드 생성자의 `Assert.notNull()`을 통해 이전에 선택 사항이었던 필드를 생성 시 필수로 강제합니다.

#### 주요 변경: `CreateMessageResult` — `model`이 이제 필수임 {#_breaking_createmessageresult_model_now_required}

```java
// 변경 전
CreateMessageResult.builder()
    .content(TextContent.builder(response).build())
    .build();

// 변경 후
CreateMessageResult.builder(Role.ASSISTANT, response, modelHint)
    .build();
```

#### 주요 변경: `CreateMessageRequest` — `maxTokens`가 이제 필수임 {#_breaking_createmessagerequest_maxtokens_now_required}

```java
// 변경 전
CreateMessageRequest.builder()
    .messages(messages)
    .build();

// 변경 후
CreateMessageRequest.builder(messages, 500)
    .build();
```

#### 지원 중단된 빌더 API {#_deprecated_builder_apis}

다음 no-arg 생성자 및 `builder()` 메서드는 필수 인수를 사전에 요구하는 팩토리 메서드를 선호하여 지원 중단되었습니다.

| 지원 중단됨 | 대체재 |
| --- | --- |
| `new TextContent(text)` | `TextContent.builder(text).build()` |
| `new ReadResourceResult(contents)` | `ReadResourceResult.builder(contents).build()` |
| `new GetPromptResult(description, messages)` | `GetPromptResult.builder(messages).description(description).build()` |
| `new ProgressNotification(token, progress, total, message)` | `ProgressNotification.builder(token, progress).total(total).message(message).build()` |
| `LoggingMessageNotification.builder()` | `LoggingMessageNotification.builder(level, data)` |
| `ElicitRequest.builder()` | `ElicitRequest.builder(message, requestedSchema)` |
| `CallToolRequest.builder()` | `CallToolRequest.builder(name)` |

### 관찰성 (Observability) {#_observability}

#### 툴 호출 {#_tool_calling_2}

툴 호출 작업에 대해 생성되는 관찰 정보가 다음과 같이 변경되었습니다.

- 스팬 이름이 `tool_call <tool-name>` 대신 `execute_tool <tool-name>`이 됩니다.
- 메트릭/스팬 속성 `gen_ai.operation.name`의 값이 `framework` 대신 `execute_tool`이 됩니다.
- 툴 타입(예: `function`)을 캡처하기 위해 새로운 `spring.ai.tool.type` 메트릭/스팬 속성이 도입되었습니다.
- 챗 모델이 식별한 툴 호출 ID를 캡처하기 위해 새로운 `spring.ai.tool.call.id` 스팬 속성이 도입되었습니다.

### 제거된 모듈 {#_removed_modules}

#### `spring-ai-hanadb-store` 모듈 제거 {#_spring_ai_hanadb_store_module_removal}

`spring-ai-hanadb-store` 모듈이 Spring AI에서 ***제거***되었습니다.

### Chat Memory 어드바이저: Conversation ID가 이제 필수임 {#_chat_memory_advisors_conversation_id_is_now_required}

내장 메모리 어드바이저(`MessageChatMemoryAdvisor` 및 `VectorStoreChatMemoryAdvisor`)에서 대화 ID(conversation ID)가 더 이상 선택 사항이 아닙니다.
이 어드바이저를 통한 모든 호출은 어드바이저 컨텍스트를 통해 `ChatMemory.CONVERSATION_ID`를 제공해야 합니다.
값이 없거나 `null`인 경우 어드바이저는 즉시 `IllegalArgumentException`을 발생시킵니다.

#### 제거됨: `ChatMemory.DEFAULT_CONVERSATION_ID` {#_removed_chatmemory_default_conversation_id}

상수 `ChatMemory.DEFAULT_CONVERSATION_ID`(값 `"default"`)가 `ChatMemory` 인터페이스에서 제거되었습니다.

##### 영향 {#_impact_44}

이 상수를 참조하는 코드는 컴파일에 실패합니다.

##### 마이그레이션 {#_migration_42}

`ChatMemory.DEFAULT_CONVERSATION_ID`에 대한 모든 참조를 명시적 대화 ID 문자열 또는 세션/사용자 컨텍스트에서 파생된 값으로 교체하세요.

```java
// 변경 전
String conversationId = ChatMemory.DEFAULT_CONVERSATION_ID;

// 변경 후
String conversationId = "my-conversation-id";
```

#### 제거됨: 메모리 어드바이저의 `.conversationId()` 빌더 메서드 {#_removed_conversationid_builder_method_on_memory_advisors}

`.conversationId(String)` 빌더 메서드가 `MessageChatMemoryAdvisor.Builder` 및 `VectorStoreChatMemoryAdvisor.Builder`에서 제거되었습니다.
생성 시 기본 대화 ID를 설정하는 것은 더 이상 지원되지 않습니다.

##### 영향 {#_impact_45}

이러한 빌더에서 `.conversationId()`를 호출하는 코드는 컴파일에 실패합니다.

##### 마이그레이션 {#_migration_43}

`.conversationId()` 빌더 호출을 제거하고 항상 호출 시 `ChatMemory.CONVERSATION_ID`를 사용하는 어드바이저 컨텍스트를 통해 대화 ID를 제공하세요.

```java
// 변경 전
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory)
        .conversationId("my-session")
        .build())
    .build();

chatClient.prompt()
    .user("Hello!")
    .call()
    .content();

// 변경 후
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory).build())
    .build();

chatClient.prompt()
    .user("Hello!")
    .advisors(a -> a.param(ChatMemory.CONVERSATION_ID, "my-session"))
    .call()
    .content();
```

#### 변경: `BaseChatMemoryAdvisor.getConversationId()` 시그니처 {#_changed_basechatmemoryadvisor_getconversationid_signature}

기본 메서드 `BaseChatMemoryAdvisor.getConversationId(Map, String)`가 `getConversationId(Map)`으로 대체되었습니다.

##### 영향 {#_impact_46}

두 개의 인수를 받는 형식을 오버라이드하거나 호출하는 커스텀 어드바이저 구현체는 컴파일에 실패합니다.

##### 마이그레이션 {#_migration_44}

오버라이드 및 호출 지점을 단일 인수 형식으로 업데이트하세요. 메서드를 호출하기 전에 컨텍스트에 항상 `ChatMemory.CONVERSATION_ID`가 포함되어 있는지 확인하세요.

```java
// 변경 전
String conversationId = getConversationId(context, this.defaultConversationId);

// 변경 후
String conversationId = getConversationId(context); // CONVERSATION_ID가 없으면 예외 발생
```

### 제거됨: `PromptChatMemoryAdvisor` {#_removed_promptchatmemoryadvisor}

`PromptChatMemoryAdvisor`가 제거되었습니다. 대체재로 `MessageChatMemoryAdvisor`를 사용하세요.

#### 영향 {#_impact_47}

`PromptChatMemoryAdvisor`를 임포트하거나 참조하는 코드는 컴파일에 실패합니다.

#### 마이그레이션 {#_migration_45}

`PromptChatMemoryAdvisor`를 `MessageChatMemoryAdvisor`로 교체하세요. 빌더 API는 동일합니다.
`MessageChatMemoryAdvisor`는 시스템 프롬프트에 일반 텍스트로 메모리를 주입하는 대신 프롬프트의 챗 메시지로 대화 기록을 직접 포함합니다.

```java
// 변경 전
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(PromptChatMemoryAdvisor.builder(chatMemory).build())
    .build();

// 변경 후
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory).build())
    .build();
```

### ChatClient 옵션에 이제 빌더가 필요함 {#_chatclient_options_now_require_a_builder}

`ChatClient`를 사용할 때 `.options()` / `.defaultOptions()` 메서드는 이제 완전히 빌드된 `ChatOptions` 인스턴스가 아니라 `ChatOptions.Builder`(또는 제공자별 빌더 하위 유형)를 허용합니다.
이 변경 사항은 메서드의 제네릭 타입 제약 조건 `<B extends ChatOptions.Builder<?>>`에 의해 컴파일 타임에 강제됩니다.

옵션 빌더는 첫 번째 어드바이저가 호출되기 전에 모델의 기본 옵션과 병합되므로 명시적으로 설정한 필드만 기본값을 재정의합니다.

```java
// 변경 전 — 빌드된 ChatOptions 인스턴스 전달 (ChatClient에서 더 이상 컴파일되지 않음)
ChatOptions opts = AnthropicChatOptions.builder()
    .maxTokens(100)
    .temperature(0.7)
    .build();
String response = chatClient.prompt("Tell me a joke")
    .options(opts)
    .call().content();

// 변경 후 — 빌더를 직접 전달
String response = chatClient.prompt("Tell me a joke")
    .options(AnthropicChatOptions.builder()
        .maxTokens(100)
        .temperature(0.7))
    .call().content();
```

::: info
이 제한은 `ChatClient`에만 적용됩니다. `ChatModel.call(Prompt)`를 직접 호출할 때 프롬프트는 모델이 예상하는 구체적인 타입(예: `AnthropicChatModel`의 경우 `AnthropicChatOptions`)의 완전히 빌드된 `ChatOptions` 인스턴스를 전달해야 합니다. `ChatModel`은 옵션을 병합하지 ***않습니다***. `Prompt.getOptions()`가 null이 아니면 있는 그대로 사용되며, `null`인 경우 모델 자체의 기본 옵션이 대신 사용됩니다. `ChatModel` 수준에서는 부분 병합이 발생하지 않습니다.
:::

#### 공개 API에서 `buildRequestPrompt` 제거 {#_buildrequestprompt_removed_from_public_api}

`buildRequestPrompt` 메서드는 더 이상 공개 API의 일부가 아닙니다.
이전에는 실수로 노출되었으며 private 또는 package-private 가시성으로 복원되었습니다.

### OpenAI Java SDK 전환 {#_openai_java_sdk_transition}

Spring AI는 이제 `spring-ai-openai` 모듈의 모든 OpenAI 모델(Chat, Embeddings, Image, Audio Speech, Audio Transcription, Moderation)에 대해 내부적으로 공식 `openai-java` SDK를 사용합니다.

전환은 매끄럽게 이루어지며 `spring-ai-openai` 모듈의 기존 사용자에게 ***주요 호환성 손상 변경은 없을 것으로 예상됩니다***.
모든 프로퍼티(`spring.ai.openai.*` 접두사 포함), 빌더 및 옵션은 그대로 유지됩니다. 기존의 `extraBody` 구성 파라미터는 `openai-java` SDK의 기본 `additionalBodyProperties`에 투명하게 매핑됩니다.

#### `spring-ai-azure-openai` 모듈 제거 {#_spring_ai_azure_openai_module_removal}

`spring-ai-azure-openai` 모듈(및 관련 Spring Boot 스타터 `spring-ai-starter-model-azure-openai` 및 자동 구성 `spring-ai-autoconfigure-model-azure-openai`)이 Spring AI에서 ***제거***되었습니다.

기존 사용자는 `spring-ai-openai` 모듈(및 관련 스타터와 자동 구성)을 대신 사용하고, 그에 맞게 클래스 이름(예: `Azure` 접두사 제거)과 구성 프로퍼티를 조정해야 합니다.

#### `spring-ai-openai-sdk` 모듈 제거 {#_spring_ai_openai_sdk_module_removal}

`spring-ai-openai-sdk` 모듈(및 관련 Spring Boot 스타터 `spring-ai-starter-model-openai-sdk` 및 자동 구성 `spring-ai-autoconfigure-model-openai-sdk`)이 Spring AI에서 ***제거***되었습니다.

기존 사용자는 `spring-ai-openai` 모듈(및 관련 스타터와 자동 구성)을 대신 사용하고, 그에 맞게 클래스 이름(예: `Sdk` 접미사 제거)과 구성 프로퍼티를 조정해야 합니다.

#### `spring-ai-oci-genai` 모듈 제거 {#_spring_ai_oci_genai_module_removal}

관련 모듈은 이제 [github.com/oracle/spring-cloud-oracle/tree/main/spring-ai-oracle](https://github.com/oracle/spring-cloud-oracle/tree/main/spring-ai-oracle)에서 찾을 수 있습니다.

### MCP Java SDK가 2.0.0으로 업그레이드됨 {#_mcp_java_sdk_upgraded_to_2_0_0}

Spring AI 2.0.0은 MCP Java SDK를 `1.1.x`에서 `2.0.0`으로 업그레이드합니다. 이번 릴리스에는 MCP 타입과 직접 상호작용하는 애플리케이션에 영향을 미칠 수 있는 여러 SDK 수준의 호환성 손상 변경이 도입되었습니다.

#### 서버 측 툴 입력 유효성 검사가 기본적으로 활성화됨 {#_server_side_tool_input_validation_enabled_by_default}

MCP 서버는 이제 툴 핸들러를 호출하기 전에 들어오는 툴 인수를 툴의 JSON 스키마에 대해 검증합니다.
유효성 검사에 실패하면 `isError=true` 및 설명 오류 메시지가 포함된 `CallToolResult`가 생성됩니다.

##### 영향 {#_impact_48}

이전에 느슨한 타입의 인수나 누락된 툴 인수를 허용했던 기존 MCP 서버는 이제 규격을 따르지 않는 인수를 보내는 클라이언트에 유효성 검사 오류를 반환할 수 있습니다.

##### 마이그레이션 {#_migration_46}

툴 정의가 정확한 JSON 스키마를 전달하고 모든 클라이언트가 규격을 따르는 인수를 전송하도록 확인하세요.
유효성 검사를 비활성화하고 2.0 이전의 동작으로 복원하려면 서버 빌더에서 `validateToolInputs(false)`를 설정하세요.

```java
McpServer.sync(transportProvider)
    .validateToolInputs(false)
    .tool(myTool, handler)
    .build();
```

::: info
`@McpTool` 애너테이션을 사용할 때 Spring AI는 메서드 파라미터로부터 JSON 스키마를 자동으로 생성합니다. 이러한 스키마는 내장 유효성 검사기와 호환되므로 별도의 작업이 필요하지 않습니다.
:::

#### `Tool.inputSchema`가 `JsonSchema`에서 `Map<String, Object>`로 변경됨 {#_tool_inputschema_changed_from_jsonschema_to_map}

`McpSchema.Tool.inputSchema()`(및 `outputSchema()`)는 이제 이전의 `JsonSchema` 레코드 대신 `Map<String, Object>`를 반환합니다.
이를 통해 임의의 JSON Schema 방언 키워드(`$ref`, `unevaluatedProperties`, 벤더 확장)가 잘리지 않고 왕복할 수 있습니다.

##### 영향 {#_impact_49}

`tool.inputSchema()`를 `JsonSchema` 객체로 사용하는 코드는 컴파일에 실패합니다.

##### 마이그레이션 {#_migration_47}

`Map<String, Object>`로 전환하세요.

```java
// 변경 전
McpSchema.JsonSchema schema = tool.inputSchema();

// 변경 후
Map<String, Object> schema = tool.inputSchema();
```

`McpSchema.Tool.Builder`를 통해 툴을 구성할 때 하위 호환성을 위해 지원 중단된 `inputSchema(JsonSchema)` 헬퍼를 여전히 사용할 수 있지만 `inputSchema(Map)` 또는 `inputSchema(McpJsonMapper, String)`을 선호하세요.

::: info
`@McpTool` 애너테이션 또는 Spring AI의 `SyncMcpToolProvider` / `AsyncMcpToolProvider`를 사용하는 애플리케이션은 영향을 받지 않습니다. Spring AI가 내부적으로 스키마 생성을 처리합니다.
:::

#### HTTP Client 트랜스포트에서 `Builder.customizeRequest()` 제거됨 {#_builder_customizerequest_removed_from_http_client_transports}

지원 중단된 `Builder.customizeRequest()` 메서드가 `HttpClientSseClientTransport.Builder` 및 `HttpClientStreamableHttpTransport.Builder`에서 제거되었습니다.

##### 영향 {#_impact_50}

이러한 빌더 타입에서 `.customizeRequest()`를 직접 호출하는 모든 코드는 컴파일에 실패합니다.

##### 마이그레이션 {#_migration_48}

`customizeRequest()`를 `httpRequestCustomizer()`(동기) 또는 `asyncHttpRequestCustomizer()`(비동기)로 교체하세요.

```java
// 변경 전
HttpClientSseClientTransport.builder(baseUrl)
    .customizeRequest(req -> req.header("Authorization", "Bearer token"))
    .build();

// 변경 후
HttpClientSseClientTransport.builder(baseUrl)
    .httpRequestCustomizer(req -> req.header("Authorization", "Bearer token"))
    .build();
```

::: info
이미 `McpClientCustomizer<B>` API로 마이그레이션한 경우 추가 작업이 필요하지 않습니다.
:::

#### 봉인된(Sealed) MCP Schema 인터페이스 해제 {#_sealed_mcp_schema_interfaces_removed}

다음 인터페이스는 더 이상 `sealed`가 아닙니다.
`McpSchema.JSONRPCMessage`, `McpSchema.Request`, `McpSchema.Result`, `McpSchema.Notification`,
`McpSchema.ResourceContents`, `McpSchema.CompleteReference`, `McpSchema.Content`.

##### 영향 {#_impact_51}

완전성을 위해 봉인된 계층 구조에 의존했던 이러한 타입에 대한 망라적(exhaustive) `switch` 표현식은 `default` 분기 없이는 더 이상 컴파일되지 않습니다.

##### 마이그레이션 {#_migration_49}

이러한 타입에 대한 모든 망라적 `switch`에 `default` 분기를 추가하세요.

```java
// 변경 전 (McpSchema.Content가 봉인되었을 때는 default가 필요하지 않았음)
String text = switch (content) {
    case McpSchema.TextContent tc   -> tc.text();
    case McpSchema.ImageContent ic  -> "[image]";
    case McpSchema.EmbeddedResource er -> "[resource]";
};

// 변경 후
String text = switch (content) {
    case McpSchema.TextContent tc   -> tc.text();
    case McpSchema.ImageContent ic  -> "[image]";
    case McpSchema.EmbeddedResource er -> "[resource]";
    default -> throw new IllegalArgumentException("Unknown content type: " + content);
};
```

::: info
이 변경 사항은 애너테이션이나 Spring AI의 상위 수준 추상화를 통해 MCP와 상호 작용하는 대부분의 Spring AI 사용자에게 영향을 미치지 않을 가능성이 높습니다.
:::

### `Usage`의 통합 캐시 사용량 메트릭 {#_unified_cache_usage_metrics_on_usage}

`org.springframework.ai.chat.metadata.Usage` 인터페이스에 두 개의 기본 메서드인 `getCacheReadInputTokens()` 및 `getCacheWriteInputTokens()`가 추가되었습니다. 둘 다 제공자가 값을 보고하지 않을 때 `null`을 반환합니다.

Anthropic, Bedrock Converse, OpenAI, Google GenAI가 이를 채웁니다. Anthropic과 Bedrock은 양방향 모두, OpenAI와 Google은 캐시 읽기에 대해서만 채웁니다.

이러한 숫자를 얻기 위해 네이티브 타입으로 캐스팅하거나 제공자별 메타데이터 키를 읽던 코드는 인터페이스 메서드로 전환할 수 있습니다. 예제는 [Prompt Cache Usage Metrics](./api/usage-handling.md#_prompt_cache_usage_metrics)를 참고하세요.

### Anthropic 모듈 {#_anthropic_module}

`spring-ai-anthropic`은 이제 자체 제작된 `RestClient` / `WebClient` 구현체 대신 `com.anthropic:anthropic-java`를 기반으로 구축됩니다.

대부분의 애플리케이션에서 이 변경은 투명합니다. Maven 아티팩트, `spring.ai.anthropic.*` 구성, `AnthropicChatModel` / `AnthropicChatOptions` / `ChatClient` API는 유지되며 `ChatClient` 또는 `ChatModel.call(Prompt)`를 통과하는 코드는 업데이트가 필요하지 않습니다.

`org.springframework.ai.anthropic.api`에서 임포트했거나, `AnthropicApi` 인수로 `AnthropicChatModel`을 생성했거나, 이전의 `maxTokens` 기본값에 의존했던 코드는 주의가 필요합니다.

#### 영향 {#_impact_52}

- `org.springframework.ai.anthropic.api.AnthropicApi` 및 모든 중첩 레코드 타입(`ChatCompletionRequest`, `ContentBlock`, `Tool`, `ToolChoice*`, 스트리밍 이벤트 레코드)이 사라졌습니다. 이를 참조하는 코드는 컴파일되지 않습니다.
- 공개 `AnthropicChatModel(AnthropicApi, AnthropicChatOptions, …)` 생성자가 사라졌습니다. `AnthropicChatModel.builder()`를 사용하세요.
- `AnthropicChatOptions#maxTokens`의 기본값이 `500` 대신 `4096`이 됩니다. 이전 상한선에 도달했던 응답은 이제 더 길게 실행되며 그에 따라 토큰 사용량이 증가합니다.
- `AnthropicCacheOptions`, `AnthropicCacheStrategy`, `AnthropicCacheTtl`, `CacheBreakpointTracker`, `CacheEligibilityResolver`가 `api`(및 `api.utils`)에서 루트 `org.springframework.ai.anthropic` 패키지로 이동했습니다.
- `AnthropicCacheType`, `StreamHelper`, `metadata.AnthropicRateLimit`가 제거되었습니다. 동등한 SDK 타입(`CacheControlEphemeral`, `AsyncStreamResponse<RawMessageStreamEvent>`, `RateLimitException`)이 직접 사용됩니다.
- `CitationDocument`의 이름이 `AnthropicCitationDocument`로 변경되었습니다.
- `com.anthropic:anthropic-java`가 `com.squareup.okhttp3:okhttp`를 전이적으로 클래스패스로 가져옵니다.

#### 마이그레이션 {#_migration_50}

이동된 캐시 및 인용 클래스에 대한 임포트를 업데이트하세요.

| 이전 | 이후 |
| --- | --- |
| `org.springframework.ai.anthropic.api.AnthropicCacheOptions` | `org.springframework.ai.anthropic.AnthropicCacheOptions` |
| `org.springframework.ai.anthropic.api.AnthropicCacheStrategy` | `org.springframework.ai.anthropic.AnthropicCacheStrategy` |
| `org.springframework.ai.anthropic.api.AnthropicCacheTtl` | `org.springframework.ai.anthropic.AnthropicCacheTtl` |
| `org.springframework.ai.anthropic.api.utils.CacheBreakpointTracker` | `org.springframework.ai.anthropic.CacheBreakpointTracker` |
| `org.springframework.ai.anthropic.api.utils.CacheEligibilityResolver` | `org.springframework.ai.anthropic.CacheEligibilityResolver` |
| `org.springframework.ai.anthropic.api.CitationDocument` | `org.springframework.ai.anthropic.AnthropicCitationDocument` |

`AnthropicCacheStrategy`(`NONE`, `TOOLS_ONLY`, `SYSTEM_ONLY`, `SYSTEM_AND_TOOLS`, `CONVERSATION_HISTORY`) 및 `AnthropicCacheTtl`(`FIVE_MINUTES`, `ONE_HOUR`)은 동일한 enum 값을 유지합니다.

직접적인 생성자 사용을 빌더로 교체하세요.

```java
// 변경 전
AnthropicApi anthropicApi = new AnthropicApi(apiKey);
AnthropicChatModel chatModel = new AnthropicChatModel(anthropicApi, options);

// 변경 후
AnthropicChatModel chatModel = AnthropicChatModel.builder()
    .apiKey(apiKey)
    .defaultOptions(options)
    .build();
```

비용을 제한하기 위해 `500` 토큰 기본값에 의존하고 있었다면 명시적으로 설정하세요.

```java
AnthropicChatOptions.builder()
    .maxTokens(500)
    // ...
    .build();
```

나머지 내용(직접 SDK 접근, 스트리밍 동작, 프롬프트 캐싱, 인용, 제거된 타입)은 [Migrating the Anthropic Module to the Official Java SDK](./api/chat/anthropic-migration.md)에서 다룹니다.

#### 신규 Chat Options {#_new_chat_options}

`spring-ai-anthropic`에는 4가지 새로운 챗 옵션도 추가되었습니다. 각각에 대한 전체 레퍼런스는 [Anthropic Chat](./api/chat/anthropic-chat.md)에 있으며 주요 내용은 다음과 같습니다.

| 옵션 | 추가된 기능 |
| --- | --- |
| Thinking display | `thinkingEnabled` / `thinkingAdaptive` 빌더의 `Display.SUMMARIZED` 및 `Display.OMITTED`를 통해 Claude가 전체 추론을 노출하지 않고도 생각 예산을 사용할 수 있습니다. |
| Service tier | Anthropic의 우선 용량 티어를 위한 `AnthropicServiceTier.AUTO` / `STANDARD_ONLY`. 프로퍼티 `spring.ai.anthropic.chat.service-tier`. |
| Built-in web search | `AnthropicWebSearchTool`을 통해 Claude가 요청 중에 웹을 검색할 수 있습니다. `spring.ai.anthropic.chat.web-search-tool.*` 아래의 프로퍼티. |
| Inference geo | 데이터 상주 라우팅을 위한 `inferenceGeo("us")` 또는 `inferenceGeo("eu")`. 프로퍼티 `spring.ai.anthropic.chat.inference-geo`. |

::: info
`1.1.x`(또는 `1.0.x`)에서 업그레이드하는 경우 전체 `RestClient` → SDK 전환 가이드는 [Migrating the Anthropic Module to the Official Java SDK](./api/chat/anthropic-migration.md)를 참고하세요.
:::

### MCP 애너테이션이 Spring AI 내부로 마이그레이션됨 {#_mcp_annotations_migrated_into_spring_ai}

`mcp-annotations` 모듈의 의존성이었던 `org.springaicommunity:mcp-annotations` 외부 라이브러리가 제거되었습니다.
해당 클래스들은 이제 새로운 패키지 구조 아래 Spring AI 자체의 일부가 되었습니다.

#### 영향 {#_impact_53}

- 모든 MCP 애너테이션 및 제공자 클래스가 새로운 정규화된 이름(FQN)을 갖습니다.
- `org.springaicommunity:mcp-annotations` 아티팩트는 더 이상 Spring AI에 의해 전이적으로 제공되지 않습니다.
- `org.springaicommunity.mcp.*`에서 임포트하는 모든 코드는 컴파일에 실패합니다.

#### 패키지 이름 변경 {#_package_rename}

| 이전 패키지 | 새 패키지 |
| --- | --- |
| `org.springaicommunity.mcp.annotation.*` | `org.springframework.ai.mcp.annotation.*` |
| `org.springaicommunity.mcp.method.*` | `org.springframework.ai.mcp.annotation.method.*` |
| `org.springaicommunity.mcp.provider.*` | `org.springframework.ai.mcp.annotation.provider.*` |

#### 마이그레이션 {#_migration_51}

애플리케이션 코드의 모든 임포트를 업데이트하세요.

```java
// 변경 전
import org.springaicommunity.mcp.annotation.McpTool;
import org.springaicommunity.mcp.annotation.McpPrompt;
import org.springaicommunity.mcp.annotation.McpResource;
import org.springaicommunity.mcp.annotation.McpSampling;
import org.springaicommunity.mcp.provider.tool.SyncMcpToolProvider;
import org.springaicommunity.mcp.provider.prompt.AsyncMcpPromptProvider;

// 변경 후
import org.springframework.ai.mcp.annotation.McpTool;
import org.springframework.ai.mcp.annotation.McpPrompt;
import org.springframework.ai.mcp.annotation.McpResource;
import org.springframework.ai.mcp.annotation.McpSampling;
import org.springframework.ai.mcp.annotation.provider.tool.SyncMcpToolProvider;
import org.springframework.ai.mcp.annotation.provider.prompt.AsyncMcpPromptProvider;
```

`org.springaicommunity:mcp-annotations`를 직접적인 Maven 또는 Gradle 의존성으로 선언한 경우 제거하세요. 해당 클래스는 이제 Spring AI의 `spring-ai-mcp-annotations` 모듈에서 제공됩니다.

#### OpenRewrite를 사용한 자동 마이그레이션 {#_automated_migration_with_openrewrite}

제공된 OpenRewrite 레시피를 사용하여 모든 임포트 및 의존성 변경을 자동화할 수 있습니다.

명령줄에서 [`migrate-to-2-0-0-M3.yaml`](https://github.com/spring-projects/spring-ai/blob/main/src/rewrite/migrate-to-2-0-0-M3.yaml) 레시피를 적용하세요.

```shell
mvn org.openrewrite.maven:rewrite-maven-plugin:6.32.0:run \
  -Drewrite.configLocation=https://raw.githubusercontent.com/spring-projects/spring-ai/refs/heads/main/src/rewrite/migrate-to-2-0-0-M3.yaml \
  -Drewrite.activeRecipes=org.springframework.ai.migration.M3MigrateMcpAnnotations \
  -Dmaven.compiler.failOnError=false
```

이 레시피는 두 가지 변경 사항을 자동으로 수행합니다.

1. `org.springaicommunity:mcp-annotations` Maven 의존성을 ***제거***합니다.
2. 모든 `.java` 파일의 `import` 문을 새로운 `org.springframework.ai.mcp.annotation.*` 패키지를 가리키도록 ***다시 작성***합니다.

모든 M3 마이그레이션을 한 번에 실행하려면 포괄 레시피(umbrella recipe)를 사용하세요([run-all-m3-migrations](#run-all-m3-migrations) 참조).

### MCP Spring Transport 모듈이 Spring AI로 이동됨 {#_mcp_spring_transport_modules_moved_to_spring_ai}

`mcp-spring-webflux` 및 `mcp-spring-webmvc` 트랜스포트 모듈은 더 이상 MCP Java SDK에서 제공되지 않습니다. Spring AI 2.0부터는 Spring AI 프로젝트 자체의 일부가 되었습니다.

#### 영향 {#_impact_54}

- 두 아티팩트의 Maven 그룹 ID가 변경되었습니다.
- 모든 Spring 전용 트랜스포트 클래스의 Java 패키지 이름이 변경되었습니다.
- MCP Java SDK 버전 요구 사항이 `0.18.x`에서 `1.0.x`로 상향되었습니다.

#### Maven 의존성 그룹 ID 변경 {#_maven_dependency_group_id_change}

**변경 전**

```xml
<dependency>
    <groupId>io.modelcontextprotocol.sdk</groupId>
    <artifactId>mcp-spring-webflux</artifactId>
</dependency>

<dependency>
    <groupId>io.modelcontextprotocol.sdk</groupId>
    <artifactId>mcp-spring-webmvc</artifactId>
</dependency>
```

**변경 후**

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>mcp-spring-webflux</artifactId>
</dependency>

<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>mcp-spring-webmvc</artifactId>
</dependency>
```

::: info
`spring-ai-bom` 또는 Spring AI MCP 스타터(`spring-ai-starter-mcp-server-webflux`, `spring-ai-starter-mcp-server-webmvc`, `spring-ai-starter-mcp-client-webflux`)를 사용할 때는 BOM이 자동으로 관리하므로 ***명시적인 버전이 필요하지 않습니다***.
:::

#### Java 패키지 재배치 {#_java_package_relocation}

모든 Spring 전용 트랜스포트 클래스가 `org.springframework.ai` 패키지로 이동했습니다.

**서버 트랜스포트**

| 클래스 | 이전 패키지 | 새 패키지 |
| --- | --- | --- |
| `WebFluxSseServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webflux.transport` |
| `WebFluxStreamableServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webflux.transport` |
| `WebFluxStatelessServerTransport` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webflux.transport` |
| `WebMvcSseServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webmvc.transport` |
| `WebMvcStreamableServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webmvc.transport` |
| `WebMvcStatelessServerTransport` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webmvc.transport` |

**클라이언트 트랜스포트**

| 클래스 | 이전 패키지 | 새 패키지 |
| --- | --- | --- |
| `WebFluxSseClientTransport` | `io.modelcontextprotocol.client.transport` | `org.springframework.ai.mcp.client.webflux.transport` |
| `WebClientStreamableHttpTransport` | `io.modelcontextprotocol.client.transport` | `org.springframework.ai.mcp.client.webflux.transport` |

#### 마이그레이션 {#_migration_52}

Java 임포트를 업데이트하세요.

```java
// 변경 전
import io.modelcontextprotocol.server.transport.WebFluxSseServerTransportProvider;
import io.modelcontextprotocol.server.transport.WebMvcSseServerTransportProvider;
import io.modelcontextprotocol.client.transport.WebFluxSseClientTransport;
import io.modelcontextprotocol.client.transport.WebClientStreamableHttpTransport;

// 변경 후
import org.springframework.ai.mcp.server.webflux.transport.WebFluxSseServerTransportProvider;
import org.springframework.ai.mcp.server.webmvc.transport.WebMvcSseServerTransportProvider;
import org.springframework.ai.mcp.client.webflux.transport.WebFluxSseClientTransport;
import org.springframework.ai.mcp.client.webflux.transport.WebClientStreamableHttpTransport;
```

::: info
Spring AI 스타터를 통한 Spring Boot 자동 구성에만 전적으로 의존하는 경우 ***Java 코드 변경이 필요하지 않습니다***. 위에서 설명한 대로 `pom.xml`/`build.gradle` 의존성 좌표만 업데이트하세요.
:::

전체 MCP 트랜스포트 마이그레이션 레퍼런스는 [Upgrading to Spring AI 2.0](./api/mcp/mcp-overview.md#_upgrading_to_spring_ai_2_0)을 참고하세요.

#### OpenRewrite를 사용한 자동 마이그레이션 {#_automated_migration_with_openrewrite_2}

제공된 OpenRewrite 레시피를 사용하여 모든 Maven 의존성 및 Java 임포트 변경을 자동화할 수 있습니다.

```shell
mvn org.openrewrite.maven:rewrite-maven-plugin:6.32.0:run \
  -Drewrite.configLocation=https://raw.githubusercontent.com/spring-projects/spring-ai/refs/heads/main/src/rewrite/migrate-to-2-0-0-M3.yaml \
  -Drewrite.activeRecipes=org.springframework.ai.migration.M3MigrateMcpSpringTransports \
  -Dmaven.compiler.failOnError=false
```

::: warning
프로젝트에서 명시적인 `<version>` **없이**(BOM을 통해 버전 관리됨) `io.modelcontextprotocol.sdk:mcp-spring-webflux` 또는 `mcp-spring-webmvc`를 선언하는 경우 Maven이 `pom.xml` 파싱을 거부하므로 레시피가 실행되지 않습니다.
먼저 해당 파일들을 사전 패치한 다음 OpenRewrite를 실행하세요.
:::

```shell
# 1단계 – Maven이 모듈을 로드할 수 있도록 groupId를 직접 패치
find . -name "pom.xml" -print0 \
  | xargs -0 perl -i -0pe \
    's{<groupId>io\.modelcontextprotocol\.sdk</groupId>(\s+)<artifactId>mcp-spring-webflux</artifactId>}{<groupId>org.springframework.ai</groupId>$1<artifactId>mcp-spring-webflux</artifactId>}g;
     s{<groupId>io\.modelcontextprotocol\.sdk</groupId>(\s+)<artifactId>mcp-spring-webmvc</artifactId>}{<groupId>org.springframework.ai</groupId>$1<artifactId>mcp-spring-webmvc</artifactId>}g'

# 2단계 – OpenRewrite를 실행하여 Java 임포트 및 나머지 POM 변경 사항 마이그레이션
mvn org.openrewrite.maven:rewrite-maven-plugin:6.32.0:run \
  -Drewrite.configLocation=https://raw.githubusercontent.com/spring-projects/spring-ai/refs/heads/main/src/rewrite/migrate-to-2-0-0-M3.yaml \
  -Drewrite.activeRecipes=org.springframework.ai.migration.M3MigrateMcpSpringTransports \
  -Dmaven.compiler.failOnError=false
```

모든 M3 마이그레이션을 한 번에 실행하려면 포괄 레시피를 사용하세요([run-all-m3-migrations](#run-all-m3-migrations) 참조).

### MCP Client Customizer API 통합 {#_mcp_client_customizer_api_consolidated}

`McpAsyncClientCustomizer` 및 `McpSyncClientCustomizer`가 제거되고 단일 제네릭 인터페이스 `McpClientCustomizer<B>`로 대체되었습니다.

#### 영향 {#_impact_55}

- `McpAsyncClientCustomizer`가 더 이상 존재하지 않습니다. 이를 구현하는 모든 빈에 컴파일 오류가 발생합니다.
- `McpSyncClientCustomizer`가 더 이상 존재하지 않습니다. 이를 구현하는 모든 빈에 컴파일 오류가 발생합니다.
- `McpSyncClientConfigurer` 및 `McpAsyncClientConfigurer` 생성자는 이제 이전의 타입별 리스트 대신 `List<McpClientCustomizer<…>>`를 허용합니다.
- HttpClient 기반 트랜스포트 자동 구성(`SseHttpClientTransportAutoConfiguration`, `StreamableHttpHttpClientTransportAutoConfiguration`)에서 SDK 수준의 `McpSyncHttpClientRequestCustomizer` 및 `McpAsyncHttpClientRequestCustomizer` 빈이 ***더 이상 적용되지 않습니다***. 트랜스포트 수준의 커스터마이징은 이제 각각 `McpClientCustomizer<HttpClientSseClientTransport.Builder>` 및 `McpClientCustomizer<HttpClientStreamableHttpTransport.Builder>`를 통해 이루어집니다.

#### 마이그레이션 {#_migration_53}

커스터마이저 빈을 필요한 spec 또는 builder 타입으로 매개변수화된 새로운 제네릭 인터페이스로 교체하세요.

```java
// 변경 전
@Bean
public McpSyncClientCustomizer mySyncCustomizer() {
    return (name, spec) -> spec.requestTimeout(Duration.ofSeconds(30));
}

@Bean
public McpAsyncClientCustomizer myAsyncCustomizer() {
    return (name, spec) -> spec.requestTimeout(Duration.ofSeconds(30));
}

// 변경 후
@Bean
public McpClientCustomizer<McpClient.SyncSpec> mySyncCustomizer() {
    return (name, spec) -> spec.requestTimeout(Duration.ofSeconds(30));
}

@Bean
public McpClientCustomizer<McpClient.AsyncSpec> myAsyncCustomizer() {
    return (name, spec) -> spec.requestTimeout(Duration.ofSeconds(30));
}
```

HttpClient 트랜스포트 커스터마이징의 경우(이전에는 `McpSyncHttpClientRequestCustomizer` / `McpAsyncHttpClientRequestCustomizer`를 통해 수행됨):

```java
// 변경 전
@Bean
public McpSyncHttpClientRequestCustomizer myRequestCustomizer() {
    return requestBuilder -> requestBuilder.header("Authorization", "Bearer token");
}

// 변경 후
@Bean
public McpClientCustomizer<HttpClientSseClientTransport.Builder> mySseTransportCustomizer() {
    return (name, builder) -> builder.httpRequestCustomizer(
        req -> req.header("Authorization", "Bearer token")
    );
}
```

#### OpenRewrite를 사용한 자동 마이그레이션 {#_automated_migration_with_openrewrite_3}

제공된 OpenRewrite 레시피를 사용하여 임포트 및 타입 변경을 자동화할 수 있습니다.

```shell
mvn org.openrewrite.maven:rewrite-maven-plugin:6.32.0:run \
  -Drewrite.configLocation=https://raw.githubusercontent.com/spring-projects/spring-ai/refs/heads/main/src/rewrite/migrate-to-2-0-0-M3.yaml \
  -Drewrite.activeRecipes=org.springframework.ai.migration.M3MigrateMcpClientCustomizer \
  -Dmaven.compiler.failOnError=false
```

이 레시피는 다음 변경 사항을 자동으로 수행합니다.

1. `McpAsyncClientCustomizer` 및 `McpSyncClientCustomizer` 임포트를 `McpClientCustomizer`로 ***대체***하고 필요한 `import io.modelcontextprotocol.client.McpClient;`를 추가합니다.
2. `implements McpAsyncClientCustomizer`를 `implements McpClientCustomizer<McpClient.AsyncSpec>`로 ***다시 작성***합니다.
3. `implements McpSyncClientCustomizer`를 `implements McpClientCustomizer<McpClient.SyncSpec>`로 ***다시 작성***합니다.
4. 나머지 모든 사용법(반환 타입, 변수 선언, 파라미터 타입)을 ***다시 작성***합니다.

::: info
`McpSyncHttpClientRequestCustomizer` 및 `McpAsyncHttpClientRequestCustomizer` 빈은 더 이상 트랜스포트 자동 구성에 의해 적용되지 않습니다. `McpClientCustomizer<TransportBuilder>`로의 마이그레이션에는 수동 단계가 필요합니다. 대상 빌더 타입은 구성 중인 트랜스포트(SSE 대 Streamable HTTP)에 따라 다릅니다.
:::

모든 M3 마이그레이션을 한 번에 실행하려면 포괄 레시피를 사용하세요([run-all-m3-migrations](#run-all-m3-migrations) 참조).

### MCP WebMvc Transport 헤더가 소문자로 정규화됨 {#_mcp_webmvc_transport_headers_normalized_to_lowercase}

`WebMvcSseServerTransportProvider`, `WebMvcStatelessServerTransport`, `WebMvcStreamableServerTransportProvider`에서 `securityValidator.validateHeaders(headers)`에 전달되는 `Map<String, List<String>>`의 모든 헤더 이름이 이제 ***소문자***로 정규화됩니다.

이전에는 원래의 HTTP 대소문자(예: `"Authorization"`, `"Content-Type"`)로 헤더 이름이 전달되었습니다. 이제는 항상 소문자(예: `"authorization"`, `"content-type"`)입니다.

#### 영향 {#_impact_56}

대소문자가 혼합된 이름으로 헤더를 조회하는 커스텀 `ServerTransportSecurityValidator` 구현체는 헤더를 찾지 못합니다.

#### 마이그레이션 {#_migration_54}

`ServerTransportSecurityValidator`의 모든 헤더 이름 조회가 소문자 키를 사용하도록 업데이트하세요.

```java
// 변경 전
public void validateHeaders(Map<String, List<String>> headers) {
    List<String> authHeader = headers.get("Authorization");
    // ...
}

// 변경 후
public void validateHeaders(Map<String, List<String>> headers) {
    List<String> authHeader = headers.get("authorization");
    // ...
}
```

### ToolContext에서 대화 기록 제거됨 {#_conversation_history_removed_from_toolcontext}

대화 기록이 더 이상 `ToolContext`에 자동으로 추가되지 않습니다. `TOOL_CALL_HISTORY` 상수와 `getToolCallHistory()` 메서드가 `ToolContext` 클래스에서 제거되었습니다.

#### 영향 {#_impact_57}

- `ToolContext.TOOL_CALL_HISTORY` 상수가 더 이상 존재하지 않음
- `ToolContext.getToolCallHistory()` 메서드가 더 이상 존재하지 않음
- `ToolContext`에 대화 기록이 더 이상 자동으로 채워지지 않음

#### 이 변경의 이유 {#_why_this_change}

1. ***메모리 효율성***: 긴 대화에서 제한 없는 메모리 증가 방지
2. ***관심사의 분리***: 툴은 대화 상태를 관리하지 않고 전달받은 파라미터에 대해서만 동작해야 함
3. ***아키텍처 일관성***: 대화 컨텍스트는 툴 실행이 아닌 어드바이저 수준에 속함

#### 마이그레이션 {#_migration_55}

애플리케이션에 대화 기록 관리가 필요한 경우 `ToolCallingAdvisor`를 사용하세요.

**ToolCallingAdvisor로 대화 기록 관리하기**

```java
ChatClient chatClient = ChatClient.builder()
    .defaultAdvisors(
        ToolCallingAdvisor.builder()
            .conversationHistoryEnabled(true)  // 전체 기록 (기본값)
            .build()
    )
    .build();
```

***ToolCallingAdvisor의 작동 방식:***

`ToolCallingAdvisor`는 어드바이저 수준에서 대화 기록을 관리합니다.

- ***conversationHistoryEnabled=true*** (기본값): 전체 대화 기록이 유지되어 툴 호출 반복 사이에 LLM으로 전송되므로, LLM이 전체 컨텍스트를 파악하여 결과를 종합할 수 있습니다.
- ***conversationHistoryEnabled=false***: 가장 최근의 툴 응답만 LLM으로 전송됩니다(ChatMemory 어드바이저가 기록을 별도로 관리할 때 유용함).

***핵심 요점:*** 대화 기록은 **툴** 자체가 아니라 컨텍스트를 이해하고 응답을 공식화하기 위해 **LLM**에서 사용됩니다. 툴은 입력 파라미터와 명시적으로 제공한 커스텀 컨텍스트만 받습니다.

***툴의 커스텀 컨텍스트:***

`ToolContext`는 커스텀 애플리케이션 특정 데이터를 툴에 전달하는 용도로 계속 사용할 수 있습니다.

**툴에 커스텀 컨텍스트 전달하기**

```java
ChatResponse response = chatClient.prompt()
    .user("What's the weather in SF?")
    .toolContext(Map.of("userId", "user123", "apiKey", "secret"))
    .call()
    .chatResponse();
```

***예시 흐름:***

1. 사용자 질문: "SF와 LA의 날씨는 어때?"
2. LLM이 툴 호출 요청: `getWeather(SF)` 및 `getWeather(LA)`
3. 툴이 파라미터만으로 실행됨 (대화 기록 없음)
4. ToolCallingAdvisor가 툴 결과와 대화 기록을 수집함
5. LLM이 어드바이저로부터 대화 컨텍스트를 수신하고 종합함: "SF의 날씨는 72°F이고 LA는 85°F입니다."

LLM은 ToolContext가 아니라 어드바이저 체인을 통해 전체 대화를 보게 됩니다.

#### 모델 내부 메서드의 접근 수준이 private으로 변경됨 {#_the_access_level_of_model_internal_methods_changed_to_private}

- 모델 클래스의 모든 `internalCall` 및 `internalStream` 메서드가 `private`으로 변경되었습니다.

##### 영향 {#_impact_58}

- `xxxModel.internalCall` 또는 `xxxModel.internalStream` 메서드를 직접 호출하면 컴파일에 실패합니다.

##### 마이그레이션 {#_migration_56}

- `xxxModel.internalCall`에 대한 모든 호출을 `xxxModel.call`로 교체하세요.
- `xxxModel.internalStream`에 대한 모든 호출을 `xxxModel.stream`으로 교체하세요.

  ```java
  // 변경 전
  ChatResponse response = model.internalCall(prompt, previousChatResponse);
  Flux<ChatResponse> responseFlux = model.internalStream(prompt, previousChatResponse);

  // 변경 후
  ChatResponse response = model.call(prompt);
  Flux<ChatResponse> responseFlux = model.stream(prompt);
  ```

### OpenSearch 의존성 업그레이드 {#_opensearch_dependencies_upgraded}

OpenSearch 벡터 스토어 의존성이 최신 버전으로 업그레이드되었습니다.

- ***OpenSearch Java Client***: `2.23.0` → `3.6.0`
- ***OpenSearch Testcontainers***: `2.0.1` → `4.1.0`

#### 배경 {#_background}

이 업그레이드는 HttpClient5(`org.apache.httpcomponents.client5:httpclient5`) 버전 5.6을 사용하는 Spring Boot 4.1.x와의 호환성을 위해 필요했습니다. 이 버전의 HttpClient에는 gzip 콘텐츠 포맷터 호환성 손상 변경이 있어 OpenSearch Java Client 업그레이드가 필요했습니다. 자세한 내용은 [OpenSearch Java PR #1851](https://github.com/opensearch-project/opensearch-java/pull/1851)을 참고하세요.

#### 영향 {#_impact_59}

OpenSearch Java Client 3.x에는 네이티브 OpenSearch 클라이언트와 직접 상호작용하는 커스텀 코드에 영향을 미치는 호환성 손상 API 변경 사항이 도입되었습니다.

#### 마이그레이션 {#_migration_57}

Spring AI의 `VectorStore` 인터페이스를 통해 OpenSearch 벡터 스토어를 사용하는 경우 아무런 조치도 필요하지 않습니다. 업그레이드는 투명하게 적용됩니다.

***Testcontainers 클래스 이름 변경***: `OpensearchContainer` → `OpenSearchContainer` (올바른 카멜표기법 적용)

Spring AI의 내부 구현은 이러한 변경 사항을 자동으로 처리하도록 업데이트되었습니다.

### AbstractFilterExpressionConverter: doSingleValue가 이제 추상 메서드임 {#_abstractfilterexpressionconverter_dosinglevalue_is_now_abstract}

`AbstractFilterExpressionConverter`(벡터 스토어 필터 표현식 변환기에서 사용)에서 `doSingleValue(Object value, StringBuilder context)` 메서드가 구체적 메서드에서 추상 메서드로 변경되었습니다. `AbstractFilterExpressionConverter`를 확장하는 커스텀 벡터 스토어 구현체는 이제 이 메서드를 명시적으로 구현해야 합니다.

#### 영향 {#_impact_60}

- `AbstractFilterExpressionConverter`를 확장하고 `doSingleValue()`를 오버라이드하지 않은 커스텀 `FilterExpressionConverter`는 컴파일에 실패합니다.
- 구현체는 단일 필터 값(String, Number, Boolean, Date 등)을 대상 형식으로 변환하여 제공된 `StringBuilder` 컨텍스트에 추가해야 합니다.

#### 마이그레이션 {#_migration_58}

커스텀 변환기에서 `doSingleValue(Object value, StringBuilder context)`를 구현하세요. 제공된 정적 헬퍼 메서드를 사용할 수 있습니다.

- ***JSON 기반 필터*** (예: PostgreSQL JSONPath, Neo4j Cypher, Weaviate): 올바른 따옴표 및 이스케이프 처리를 통해 값을 직렬화하려면 `emitJsonValue(Object value, StringBuilder context)`를 사용하세요.
- ***Lucene 기반 필터*** (예: Elasticsearch, OpenSearch, GemFire): 문자열 값에는 `emitLuceneString(String value, StringBuilder context)`를 사용하고, 저장소의 쿼리 문법에 따라 다른 타입(숫자, 부울, 날짜)을 처리하세요.
- ***기타 형식***: 자체 로직을 구현하고 결과를 `context`에 추가하세요.

::: info
프레임워크는 `doSingleValue`를 호출하기 전에 값(예: `Date`로 변환된 ISO 날짜 문자열)을 정규화하므로 구현체는 이미 정규화된 값을 수신합니다. 표준 흐름 외부에서 표현식을 빌드할 때 동일한 정규화가 필요한 경우 정적 헬퍼 `normalizeDateString(Object)`를 사용할 수 있습니다.
:::

### MongoDB Chat Memory 메시지 정렬 수정 {#_mongodb_chat_memory_message_ordering_fixed}

`MongoChatMemoryRepository`가 다른 모든 챗 메모리 저장소 구현체와 일치하도록 보낸 순서대로(오래된 것부터 최신 순으로) 메시지를 반환하도록 수정되었습니다. 이전에는 역순(최신 것부터 오래된 순)으로 메시지를 잘못 반환하여 LLM의 대화 흐름이 깨졌습니다.

#### 영향 {#_impact_61}

애플리케이션에서 `MongoChatMemoryRepository`를 사용하고 잘못된 정렬을 우회하기 위해 처리(예: 조회 후 메시지 반전)하고 있었다면 해당 우회 처리를 제거해야 합니다.

##### 마이그레이션 {#_migration_59}

MongoDB 챗 메모리에서 조회한 후 메시지 순서를 반전시키는 코드를 제거하세요.

```java
// 변경 전 (버그 우회 코드 포함):
List<Message> messages = chatMemoryRepository.findByConversationId(conversationId);
Collections.reverse(messages); // 이 우회 코드 제거

// 변경 후 (올바른 정렬):
List<Message> messages = chatMemoryRepository.findByConversationId(conversationId);
// 메시지가 이제 시간순으로 올바르게 정렬됨
```

모든 챗 메모리 저장소는 이제 LLM 대화 기록에 필요한 형식인 전송된 순서대로(오래된 것부터 최신 순) 메시지를 일관되게 반환합니다.

### 개발 시 서비스 (Development-time Services) {#_development_time_services}

- MongoDB Atlas에 대한 Docker Compose 및 Testcontainers 지원은 이제 Spring Boot MongoDB 모듈에서 기본적으로 제공됩니다. 마이그레이션은 투명하게 적용되며 코드 변경이 필요하지 않습니다. 의존성과 관련하여 `org.springframework.ai:spring-ai-spring-boot-testcontainers`를 더 이상 가져올 필요가 없습니다. `org.springframework.boot:spring-boot-testcontainers`에 대한 의존성만으로 충분합니다.

### 기본 Temperature 구성 제거됨 {#_default_temperature_configuration_removed}

Spring AI는 더 이상 챗 모델 자동 구성 프로퍼티에 기본 temperature 값을 제공하지 않습니다. 이전에는 Spring AI가 대부분의 챗 모델에 대해 기본 temperature를 `0.7`로 설정했습니다. 각 AI 제공자의 네이티브 기본 temperature가 사용될 수 있도록 이 기본값이 제거되었습니다.

#### 영향 {#_impact_62}

애플리케이션에서 temperature 값을 명시적으로 구성하지 않고 Spring AI의 기본값인 `0.7`에 의존하고 있었다면 업그레이드 후 동작이 달라질 수 있습니다. 실제 기본값은 이제 각 AI 제공자의 API에 의해 결정되며 다를 수 있습니다.

- 일부 제공자는 기본값이 `1.0`임
- 일부 제공자는 기본값이 `0.7`임
- 일부 제공자는 모델별 기본값을 가짐

#### 마이그레이션 {#_migration_60}

이전 동작을 유지하려면 구성에서 temperature를 명시적으로 설정하세요.

```properties
# OpenAI 예시
spring.ai.openai.chat.temperature=0.7

# Spring AI 2.1.0 이전의 Anthropic 전용; 2.1.0으로 업그레이드할 때 이 프로퍼티를 제거하세요.
spring.ai.anthropic.chat.temperature=0.7

# Azure OpenAI 예시
spring.ai.azure.openai.chat.temperature=0.7
```

또는 요청을 작성할 때 프로그래밍 방식으로 설정할 수 있습니다.

```java
ChatResponse response = chatModel.call(
    new Prompt("Your prompt here",
        OpenAiChatOptions.builder()
            .temperature(0.7)
            .build()));
```

## 1.1.0-RC1으로 업그레이드 {#upgrading-to-1-1-0-RC1}

### 주요 변경 사항 (Breaking Changes) {#_breaking_changes}

#### 텍스트 음성 변환 (TTS) API 마이그레이션 {#_text_to_speech_tts_api_migration}

OpenAI Text-to-Speech 구현이 제공자별 클래스에서 공유 인터페이스로 마이그레이션되었습니다. 이를 통해 여러 TTS 제공자(OpenAI, ElevenLabs 및 향후 제공자) 간에 작동하는 이식 가능한 코드를 작성할 수 있습니다.

##### 제거된 클래스 {#_removed_classes}

`org.springframework.ai.openai.audio.speech` 패키지에서 다음의 지원 중단된 클래스가 제거되었습니다.

- `SpeechModel` → `TextToSpeechModel` 사용 (`org.springframework.ai.audio.tts` 패키지)
- `StreamingSpeechModel` → `StreamingTextToSpeechModel` 사용 (`org.springframework.ai.audio.tts` 패키지)
- `SpeechPrompt` → `TextToSpeechPrompt` 사용 (`org.springframework.ai.audio.tts` 패키지)
- `SpeechResponse` → `TextToSpeechResponse` 사용 (`org.springframework.ai.audio.tts` 패키지)
- `SpeechMessage` → `TextToSpeechMessage` 사용 (`org.springframework.ai.audio.tts` 패키지)
- `Speech` (`org.springframework.ai.openai.audio.speech` 패키지) → `Speech` 사용 (`org.springframework.ai.audio.tts` 패키지)

또한 다른 TTS 제공자와의 일관성을 위해 모든 OpenAI TTS 구성 요소에서 `speed` 파라미터 타입이 `Float`에서 `Double`로 변경되었습니다.

##### 마이그레이션 단계 {#_migration_steps}

1. ***임포트 업데이트***: `org.springframework.ai.openai.audio.speech.**`의 모든 임포트를 `org.springframework.ai.audio.tts.**`로 교체하세요.
2. ***타입 참조 업데이트***: 이전 클래스 이름의 모든 항목을 새 이름으로 교체하세요.

   ```text
   찾기:    SpeechModel
   바꾸기: TextToSpeechModel

   찾기:    StreamingSpeechModel
   바꾸기: StreamingTextToSpeechModel

   찾기:    SpeechPrompt
   바꾸기: TextToSpeechPrompt

   찾기:    SpeechResponse
   바꾸기: TextToSpeechResponse

   찾기:    SpeechMessage
   바꾸기: TextToSpeechMessage
   ```

3. ***Speed 파라미터 업데이트***: `Float`에서 `Double`로 변경하세요.

   ```text
   찾기:    .speed(1.0f)
   바꾸기: .speed(1.0)

   찾기:    Float speed
   바꾸기: Double speed
   ```

4. ***의존성 주입 업데이트***: `SpeechModel`을 주입하는 경우 `TextToSpeechModel`로 업데이트하세요.

   ```java
   // 변경 전
   public MyService(SpeechModel speechModel) { ... }

   // 변경 후
   public MyService(TextToSpeechModel textToSpeechModel) { ... }
   ```

##### 장점 {#_benefits}

- ***이식성***: 한 번 작성된 코드로 OpenAI, ElevenLabs 또는 기타 TTS 제공자 간을 쉽게 전환할 수 있습니다.
- ***일관성***: ChatModel 및 기타 Spring AI 추상화와 동일한 패턴을 공유합니다.
- ***타입 안정성***: 적절한 인터페이스 구현을 통해 타입 계층 구조가 개선되었습니다.
- ***미래 지향성***: 새로운 TTS 제공자가 기존 코드와 자동으로 호환됩니다.

##### 추가 리소스 {#_additional_resources}

자세한 코드 예제가 포함된 포괄적인 마이그레이션 가이드는 다음을 참고하세요.

- [OpenAI TTS 마이그레이션 가이드](./api/audio/speech/openai-speech.md#_migration_guide)
- [제공자 독립적인 TTS 코드 작성](./api/audio/speech.md#_writing_provider_agnostic_code)

## 1.0.0-SNAPSHOT으로 업그레이드 {#upgrading-to-1-0-0-snapshot}

### 개요 {#_overview}

1.0.0-SNAPSHOT 버전에는 아티팩트 ID, 패키지 이름 및 모듈 구조에 상당한 변경 사항이 포함되어 있습니다. 이 섹션에서는 SNAPSHOT 버전을 사용할 때의 지침을 제공합니다.

### Snapshot 저장소 추가 {#_add_snapshot_repositories}

1.0.0-SNAPSHOT 버전을 사용하려면 빌드 파일에 snapshot 저장소를 추가해야 합니다.
자세한 지침은 Getting Started 가이드의 [Snapshots - Add Snapshot Repositories](./getting-started.md#_snapshots_add_snapshot_repositories) 섹션을 참고하세요.

### 의존성 관리 업데이트 {#_update_dependency_management}

빌드 구성에서 Spring AI BOM 버전을 `1.0.0-SNAPSHOT`으로 업데이트하세요.
의존성 관리 구성에 대한 자세한 지침은 Getting Started 가이드의 [Dependency Management](./getting-started.md#dependency-management) 섹션을 참고하세요.

### 아티팩트 ID, 패키지 및 모듈 변경 사항 {#_artifact_id_package_and_module_changes}

1.0.0-SNAPSHOT에는 아티팩트 ID, 패키지 이름 및 모듈 구조의 변경 사항이 포함되어 있습니다.

자세한 내용은 다음을 참고하세요.
- [공통 아티팩트 ID 변경 사항](./upgrade-notes.md#common-artifact-id-changes)
- [공통 패키지 변경 사항](./upgrade-notes.md#common-package-changes)
- [공통 모듈 구조](./upgrade-notes.md#common-module-structure)

## 1.0.0-RC1으로 업그레이드 {#upgrading-to-1-0-0-RC1}

OpenRewrite 레시피를 사용하여 1.0.0-RC1으로의 업그레이드 프로세스를 자동화할 수 있습니다.
이 레시피는 이 버전에 필요한 많은 코드 변경 사항을 적용하는 데 도움이 됩니다.
레시피 및 사용 지침은 [Arconia Spring AI Migrations](https://github.com/arconia-io/arconia-migrations/blob/main/docs/spring-ai.md)에서 확인할 수 있습니다.

### 주요 변경 사항 (Breaking Changes) {#_breaking_changes_2}

#### Chat Client 및 Advisors {#_chat_client_and_advisors}

최종 사용자 코드에 영향을 미치는 주요 변경 사항은 다음과 같습니다.

- `VectorStoreChatMemoryAdvisor`에서:

  - 상수 `CHAT_MEMORY_RETRIEVE_SIZE_KEY`의 이름이 `TOP_K`로 변경되었습니다.
  - 상수 `DEFAULT_CHAT_MEMORY_RESPONSE_SIZE`(값: 100)의 이름이 `DEFAULT_TOP_K`로 변경되었으며 새 기본값은 20입니다.

- 상수 `CHAT_MEMORY_CONVERSATION_ID_KEY`의 이름이 `CONVERSATION_ID`로 변경되었으며 `AbstractChatMemoryAdvisor`에서 `ChatMemory` 인터페이스로 이동했습니다. `org.springframework.ai.chat.memory.ChatMemory.CONVERSATION_ID`를 사용하도록 임포트를 업데이트하세요.

##### 어드바이저의 자체 포함(Self-contained) 템플릿 {#_self_contained_templates_in_advisors}

프롬프트 보강을 수행하는 기본 제공 어드바이저가 자체 포함 템플릿을 사용하도록 업데이트되었습니다. 목표는 각 어드바이저가 다른 어드바이저의 템플릿 작성 및 프롬프트 결정에 영향을 미치거나 영향을 받지 않고 템플릿 작업을 수행할 수 있도록 하는 것입니다.

**다음 어드바이저에 커스텀 템플릿을 제공하고 있었다면 예상되는 모든 플레이스홀더가 포함되도록 템플릿을 업데이트해야 합니다.**

- `QuestionAnswerAdvisor`는 다음 플레이스홀더가 포함된 템플릿을 요구합니다([자세한 내용](./api/retrieval-augmented-generation.md#_questionansweradvisor) 참조):

  - 사용자 질문을 받기 위한 `query` 플레이스홀더.
  - 검색된 컨텍스트를 받기 위한 `question_answer_context` 플레이스홀더.

- `VectorStoreChatMemoryAdvisor`는 다음 플레이스홀더가 포함된 템플릿을 요구합니다([자세한 내용](./api/chat-memory.md#_vectorstorechatmemoryadvisor) 참조):

  - 원본 시스템 메시지를 받기 위한 `instructions` 플레이스홀더.
  - 검색된 대화 메모리를 받기 위한 `long_term_memory` 플레이스홀더.

#### 관찰성 (Observability) {#_observability_2}

- 트레이싱 대신 로깅을 사용하도록 콘텐츠 관찰 리팩터링 ([ca843e8](https://github.com/spring-projects/spring-ai/commit/ca843e85887aa1da6300c77550c379c103500897))

  - 콘텐츠 관찰 필터를 로깅 핸들러로 대체
  - 목적을 더 잘 반영하도록 구성 프로퍼티 이름 변경:

    - `include-prompt` → `log-prompt`
    - `include-completion` → `log-completion`
    - `include-query-response` → `log-query-response`

  - 트레이스 인식 로깅을 위한 `TracingAwareLoggingObservationHandler` 추가
  - `micrometer-tracing-bridge-otel`을 `micrometer-tracing`으로 교체
  - 직접 로깅을 선호하여 이벤트 기반 트레이싱 제거
  - OTel SDK에 대한 직접적인 의존성 제거
  - 관찰 프로퍼티에서 `includePrompt`를 `logPrompt`로 이름 변경(`ChatClientBuilderProperties`, `ChatObservationProperties`, `ImageObservationProperties` 내)

#### Chat Memory Repository 모듈 및 자동 구성 이름 변경 {#_chat_memory_repository_module_and_autoconfiguration_renaming}

코드베이스 전반에 repository 접미사를 추가하여 챗 메모리 컴포넌트의 명명 패턴을 표준화했습니다. 이 변경은 명확성을 위해 아티팩트 ID, Java 패키지 이름 및 클래스 이름에 걸쳐 Cassandra, JDBC, Neo4j 구현체에 영향을 미칩니다.

#### 아티팩트 ID {#_artifact_ids}

모든 메모리 관련 아티팩트는 이제 일관된 패턴을 따릅니다.

- `spring-ai-model-chat-memory-**` → `spring-ai-model-chat-memory-repository-**`
- `spring-ai-autoconfigure-model-chat-memory-**` → `spring-ai-autoconfigure-model-chat-memory-repository-**`
- `spring-ai-starter-model-chat-memory-**` → `spring-ai-starter-model-chat-memory-repository-**`

#### Java 패키지 {#_java_packages}

- 패키지 경로에 이제 `.repository.` 세그먼트가 포함됩니다.
- 예: `org.springframework.ai.chat.memory.jdbc` → `org.springframework.ai.chat.memory.repository.jdbc`

#### 구성 클래스 {#_configuration_classes}

- 기본 자동 구성 클래스는 이제 `Repository` 접미사를 사용합니다.
- 예: `JdbcChatMemoryAutoConfiguration` → `JdbcChatMemoryRepositoryAutoConfiguration`

#### 프로퍼티 {#_properties}

- 구성 프로퍼티 이름이 `spring.ai.chat.memory.<storage>…`에서 `spring.ai.chat.memory.repository.<storage>…`로 변경되었습니다.

***필수 마이그레이션:***
- 새 아티팩트 ID를 사용하도록 Maven/Gradle 의존성을 업데이트하세요.
- 이전 패키지 또는 클래스 이름을 사용하던 모든 임포트, 클래스 참조 또는 구성을 업데이트하세요.

#### Message Aggregator 리팩터링 {#_message_aggregator_refactoring}

##### 변경 사항 {#_changes}

- `MessageAggregator` 클래스가 `spring-ai-client-chat` 모듈의 `org.springframework.ai.chat.model` 패키지에서 `spring-ai-model` 모듈로 이동했습니다(동일한 패키지 이름 유지).
- `MessageAggregator`에서 `aggregateChatClientResponse` 메서드가 제거되고 `org.springframework.ai.chat.client` 패키지의 새로운 `ChatClientMessageAggregator` 클래스로 이동했습니다.

##### 마이그레이션 가이드 {#_migration_guide}

`MessageAggregator`의 `aggregateChatClientResponse` 메서드를 직접 사용하고 있었다면 대신 새로운 `ChatClientMessageAggregator` 클래스를 사용해야 합니다.

```java
// 변경 전
new MessageAggregator().aggregateChatClientResponse(chatClientResponses, aggregationHandler);

// 변경 후
new ChatClientMessageAggregator().aggregateChatClientResponse(chatClientResponses, aggregationHandler);
```

해당 import 문을 추가하는 것을 잊지 마세요.

```java
import org.springframework.ai.chat.client.ChatClientMessageAggregator;
```

#### Watson {#_watson}

Watson AI 모델은 새로운 챗 생성 모델을 사용할 수 있게 됨에 따라 구식으로 간주되는 이전 텍스트 생성 기반이었기 때문에 제거되었습니다.
향후 Spring AI 버전에서 Watson이 다시 도입되기를 기대합니다.

#### MoonShot 및 QianFan {#_moonshot_and_qianfan}

Moonshot과 Qianfan은 중국 외부에서 접근할 수 없기 때문에 제거되었습니다. 이들은 Spring AI Community 저장소로 이동되었습니다.

#### 제거된 Vector Store {#_removed_vector_store}

- HanaDB 벡터 스토어 자동 구성 제거 ([f3b4624](https://github.com/spring-projects/spring-ai/commit/f3b46244942c5072c2e2fa89e62cde71c61bbf25))

#### 메모리 관리 {#_memory_management}

- CassandraChatMemory 구현 제거 ([11e3c8f](https://github.com/spring-projects/spring-ai/commit/11e3c8f9a6636d77f203968b83625d3e5694c408))
- 챗 메모리 어드바이저 계층 단순화 및 지원 중단된 API 제거 ([848a3fd](https://github.com/spring-projects/spring-ai/commit/848a3fd31fadd07c9ba77f6dc30425389d095e9a))
- JdbcChatMemory에서 지원 중단된 코드 제거 ([356a68f](https://github.com/spring-projects/spring-ai/commit/356a68f15eea07a040bd27c66442472fc55e6475))
- 명확성을 위해 챗 메모리 저장소 아티팩트 리팩터링 ([2d517ee](https://github.com/spring-projects/spring-ai/commit/2d517eec5cd7ce5f88149b876ed57a06ad353e11))
- 명확성을 위해 챗 메모리 저장소 자동 구성 및 Spring Boot 스타터 리팩터링 ([f6dba1b](https://github.com/spring-projects/spring-ai/commit/f6dba1bf083d847cdc07888ba62746683e3d61bb))

#### Message 및 Template API {#_message_and_template_apis}

- 지원 중단된 UserMessage 생성자 제거 ([06edee4](https://github.com/spring-projects/spring-ai/commit/06edee406978d172a1f87f4c7b255282f9d55e4c))
- 지원 중단된 PromptTemplate 생성자 제거 ([722c77e](https://github.com/spring-projects/spring-ai/commit/722c77e812f3f3ea40cf2258056fcf1578b15c62))
- Media에서 지원 중단된 메서드 제거 ([228ef10](https://github.com/spring-projects/spring-ai/commit/228ef10bfbfe279d7d09f2a7ba166db873372118))
- StTemplateRenderer 리팩터링: supportStFunctions를 validateStFunctions로 이름 변경 ([0e15197](https://github.com/spring-projects/spring-ai/commit/0e15197298c0848b78a746f3d740191e6a6aee7a))
- 이동 후 남아있던 TemplateRender 인터페이스 제거 ([52675d8](https://github.com/spring-projects/spring-ai/commit/52675d854ccecbc702cec24c4f070520eca64938))

#### 추가 클라이언트 API 변경 사항 {#_additional_client_api_changes}

- ChatClient 및 Advisors에서 지원 중단된 코드 제거 ([4fe74d8](https://github.com/spring-projects/spring-ai/commit/4fe74d886e26d52abf6f2f5545264d422a0be4b2))
- OllamaApi 및 AnthropicApi에서 지원 중단된 코드 제거 ([46be898](https://github.com/spring-projects/spring-ai/commit/46be8987d6bc385bf74b9296aa4308c7a8658d2f))

#### 패키지 구조 변경 사항 {#_package_structure_changes}

- spring-ai-model 내 패키지 간 순환 의존성 제거 ([ebfa5b9](https://github.com/spring-projects/spring-ai/commit/ebfa5b9b2cc2ab0d20e25dc6128c4b1c9c327f89))
- MessageAggregator를 spring-ai-model 모듈로 이동 ([54e5c07](https://github.com/spring-projects/spring-ai/commit/54e5c07428909ceec248e3bbd71e2df4b0812e49))

#### 의존성 {#_dependencies}

- spring-ai-openai에서 사용되지 않는 json-path 의존성 제거 ([9de13d1](https://github.com/spring-projects/spring-ai/commit/9de13d1b2fdb67219dc7afbf319ade789784f2b9))

### 동작 변경 사항 {#_behavior_changes}

#### Azure OpenAI {#_azure_openai}

- 깔끔한 자동 구성을 통해 Azure OpenAI용 Entra ID ID 관리 추가 ([3dc86d3](https://github.com/spring-projects/spring-ai/commit/3dc86d33ce90ebd68ec3997a0eb4704ab7774e99))

### 일반 정리 작업 {#_general_cleanup}

- 모든 지원 중단된 코드 제거 ([76bee8c](https://github.com/spring-projects/spring-ai/commit/76bee8ceb2854839f93a6c52876f50bb24219355)) 및 ([b6ce7f3](https://github.com/spring-projects/spring-ai/commit/b6ce7f3e4a7aafe6b9031043f63813dde6e73605))

## 1.0.0-M8로 업그레이드 {#upgrading-to-1-0-0-m8}

OpenRewrite 레시피를 사용하여 1.0.0-M8로의 업그레이드 프로세스를 자동화할 수 있습니다.
이 레시피는 이 버전에 필요한 많은 코드 변경 사항을 적용하는 데 도움이 됩니다.
레시피 및 사용 지침은 [Arconia Spring AI Migrations](https://github.com/arconia-io/arconia-migrations/blob/main/docs/spring-ai.md)에서 확인할 수 있습니다.

### 주요 변경 사항 (Breaking Changes) {#_breaking_changes_3}

Spring AI 1.0 M7에서 1.0 M8로 업그레이드할 때 이전에 툴 콜백을 등록했던 사용자는 툴 호출 기능이 조용히 실패하는 호환성 손상 변경을 겪고 있습니다. 이는 구체적으로 지원 중단된 `tools()` 메서드를 사용한 코드에 영향을 미칩니다.

#### 예시 {#_example}

다음은 M7에서는 작동했지만 M8에서는 더 이상 예상대로 작동하지 않는 코드 예시입니다.

```java
// M7에서는 작동했지만 M8에서는 조용히 실패함
ChatClient chatClient = new OpenAiChatClient(api)
    .tools(List.of(
        new Tool("get_current_weather", "Get the current weather in a given location",
            new ToolSpecification.ToolParameter("location", "The city and state, e.g. San Francisco, CA", true))
    ))
    .toolCallbacks(List.of(
        new ToolCallback("get_current_weather", (toolName, params) -> {
            // 날씨 검색 로직
            return Map.of("temperature", 72, "unit", "fahrenheit", "description", "Sunny");
        })
    ));
```

#### 해결 방법 {#_solution}

해결 방법은 지원 중단된 `tools()` 메서드 대신 `toolSpecifications()` 메서드를 사용하는 것입니다.

```java
// M8에서 정상 작동함
ChatClient chatClient = new OpenAiChatClient(api)
    .toolSpecifications(List.of(
        new Tool("get_current_weather", "Get the current weather in a given location",
            new ToolSpecification.ToolParameter("location", "The city and state, e.g. San Francisco, CA", true))
    ))
    .toolCallbacks(List.of(
        new ToolCallback("get_current_weather", (toolName, params) -> {
            // 날씨 검색 로직
            return Map.of("temperature", 72, "unit", "fahrenheit", "description", "Sunny");
        })
    ));
```

### 제거된 구현체 및 API {#_removed_implementations_and_apis}

#### 메모리 관리 {#_memory_management_2}

- CassandraChatMemory 구현 제거 ([11e3c8f](https://github.com/spring-projects/spring-ai/commit/11e3c8f9a6636d77f203968b83625d3e5694c408))
- 챗 메모리 어드바이저 계층 단순화 및 지원 중단된 API 제거 ([848a3fd](https://github.com/spring-projects/spring-ai/commit/848a3fd31fadd07c9ba77f6dc30425389d095e9a))
- JdbcChatMemory에서 지원 중단된 코드 제거 ([356a68f](https://github.com/spring-projects/spring-ai/commit/356a68f15eea07a040bd27c66442472fc55e6475))
- 명확성을 위해 챗 메모리 저장소 아티팩트 리팩터링 ([2d517ee](https://github.com/spring-projects/spring-ai/commit/2d517eec5cd7ce5f88149b876ed57a06ad353e11))
- 명확성을 위해 챗 메모리 저장소 자동 구성 및 Spring Boot 스타터 리팩터링 ([f6dba1b](https://github.com/spring-projects/spring-ai/commit/f6dba1bf083d847cdc07888ba62746683e3d61bb))

#### 클라이언트 API {#_client_apis}

- ChatClient 및 Advisors에서 지원 중단된 코드 제거 ([4fe74d8](https://github.com/spring-projects/spring-ai/commit/4fe74d886e26d52abf6f2f5545264d422a0be4b2))
- chatclient 툴 호출에 대한 호환성 손상 변경 ([5b7849d](https://github.com/spring-projects/spring-ai/commit/5b7849de088b3c93c7ec894fcaddc85a611a8572))
- OllamaApi 및 AnthropicApi에서 지원 중단된 코드 제거 ([46be898](https://github.com/spring-projects/spring-ai/commit/46be8987d6bc385bf74b9296aa4308c7a8658d2f))

#### Message 및 Template API {#_message_and_template_apis_2}

- 지원 중단된 UserMessage 생성자 제거 ([06edee4](https://github.com/spring-projects/spring-ai/commit/06edee406978d172a1f87f4c7b255282f9d55e4c))
- 지원 중단된 PromptTemplate 생성자 제거 ([722c77e](https://github.com/spring-projects/spring-ai/commit/722c77e812f3f3ea40cf2258056fcf1578b15c62))
- Media에서 지원 중단된 메서드 제거 ([228ef10](https://github.com/spring-projects/spring-ai/commit/228ef10bfbfe279d7d09f2a7ba166db873372118))
- StTemplateRenderer 리팩터링: supportStFunctions를 validateStFunctions로 이름 변경 ([0e15197](https://github.com/spring-projects/spring-ai/commit/0e15197298c0848b78a746f3d740191e6a6aee7a))
- 이동 후 남아있던 TemplateRender 인터페이스 제거 ([52675d8](https://github.com/spring-projects/spring-ai/commit/52675d854ccecbc702cec24c4f070520eca64938))

#### 모델 구현체 {#_model_implementations}

- Watson 텍스트 생성 모델 제거 ([9e71b16](https://github.com/spring-projects/spring-ai/commit/9e71b163e315199fe7b46495d87a0828a807b88f))
- Qianfan 코드 제거 ([bfcaad7](https://github.com/spring-projects/spring-ai/commit/bfcaad7b5495c5927a62b44169e8713e044c2497))
- HanaDB 벡터 스토어 자동 구성 제거 ([f3b4624](https://github.com/spring-projects/spring-ai/commit/f3b46244942c5072c2e2fa89e62cde71c61bbf25))
- OpenAiApi에서 deepseek 옵션 제거 ([59b36d1](https://github.com/spring-projects/spring-ai/commit/59b36d14dab72d76f2f3d49ce9385a69faaabbba))

#### 패키지 구조 변경 사항 {#_package_structure_changes_2}

- spring-ai-model 내 패키지 간 순환 의존성 제거 ([ebfa5b9](https://github.com/spring-projects/spring-ai/commit/ebfa5b9b2cc2ab0d20e25dc6128c4b1c9c327f89))
- MessageAggregator를 spring-ai-model 모듈로 이동 ([54e5c07](https://github.com/spring-projects/spring-ai/commit/54e5c07428909ceec248e3bbd71e2df4b0812e49))

#### 의존성 {#_dependencies_2}

- spring-ai-openai에서 사용되지 않는 json-path 의존성 제거 ([9de13d1](https://github.com/spring-projects/spring-ai/commit/9de13d1b2fdb67219dc7afbf319ade789784f2b9))

### 동작 변경 사항 {#_behavior_changes_2}

#### 관찰성 (Observability) {#_observability_3}

- 트레이싱 대신 로깅을 사용하도록 콘텐츠 관찰 리팩터링 ([ca843e8](https://github.com/spring-projects/spring-ai/commit/ca843e85887aa1da6300c77550c379c103500897))

  - 콘텐츠 관찰 필터를 로깅 핸들러로 대체
  - 목적을 더 잘 반영하도록 구성 프로퍼티 이름 변경:

    - `include-prompt` → `log-prompt`
    - `include-completion` → `log-completion`
    - `include-query-response` → `log-query-response`

  - 트레이스 인식 로깅을 위한 `TracingAwareLoggingObservationHandler` 추가
  - `micrometer-tracing-bridge-otel`을 `micrometer-tracing`으로 교체
  - 직접 로깅을 선호하여 이벤트 기반 트레이싱 제거
  - OTel SDK에 대한 직접적인 의존성 제거
  - 관찰 프로퍼티에서 `includePrompt`를 `logPrompt`로 이름 변경(`ChatClientBuilderProperties`, `ChatObservationProperties`, `ImageObservationProperties` 내)

#### Azure OpenAI {#_azure_openai_2}

- 깔끔한 자동 구성을 통해 Azure OpenAI용 Entra ID ID 관리 추가 ([3dc86d3](https://github.com/spring-projects/spring-ai/commit/3dc86d33ce90ebd68ec3997a0eb4704ab7774e99))

### 일반 정리 작업 {#_general_cleanup_2}

- 1.0.0-M8의 모든 지원 중단된 코드 제거 ([76bee8c](https://github.com/spring-projects/spring-ai/commit/76bee8ceb2854839f93a6c52876f50bb24219355))
- 일반적인 지원 중단 코드 정리 ([b6ce7f3](https://github.com/spring-projects/spring-ai/commit/b6ce7f3e4a7aafe6b9031043f63813dde6e73605))

## 1.0.0-M7로 업그레이드 {#upgrading-to-1-0-0-m7}

### 변경 사항 개요 {#_overview_of_changes}

Spring AI 1.0.0-M7은 RC1 및 GA 릴리스 전 마지막 마일스톤 릴리스입니다. 최종 릴리스에서도 유지될 아티팩트 ID, 패키지 이름 및 모듈 구조에 대한 몇 가지 중요한 변경 사항이 도입되었습니다.

### 아티팩트 ID, 패키지 및 모듈 변경 사항 {#_artifact_id_package_and_module_changes_2}

1.0.0-M7에는 1.0.0-SNAPSHOT과 동일한 구조적 변경 사항이 포함되어 있습니다.

자세한 내용은 다음을 참고하세요.
- [공통 아티팩트 ID 변경 사항](./upgrade-notes.md#common-artifact-id-changes)
- [공통 패키지 변경 사항](./upgrade-notes.md#common-package-changes)
- [공통 모듈 구조](./upgrade-notes.md#common-module-structure)

### MCP Java SDK 0.9.0으로 업그레이드 {#_mcp_java_sdk_upgrade_to_0_9_0}

Spring AI 1.0.0-M7은 이제 이전 버전과 비교해 상당한 변경 사항이 포함된 MCP Java SDK 버전 0.9.0을 사용합니다. 애플리케이션에서 MCP를 사용하고 있다면 이러한 변경 사항에 맞게 코드를 업데이트해야 합니다.

주요 변경 사항:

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

모든 핸들러는 이제 첫 번째 인수로 `exchange` 파라미터를 받습니다.

```java
// 변경 전
.tool(calculatorTool, args -> new CallToolResult("Result: " + calculate(args)))

// 변경 후
.tool(calculatorTool, (exchange, args) -> new CallToolResult("Result: " + calculate(args)))
```

#### Exchange를 통한 클라이언트 상호작용 {#_client_interaction_via_exchange}

이전에 서버에서 사용할 수 있었던 메서드는 이제 exchange 객체를 통해 접근합니다.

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

MCP 코드 마이그레이션에 대한 전체 가이드는 [MCP Migration Guide](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-docs/src/main/antora/modules/ROOT/pages/mcp-migration.adoc)를 참고하세요.

### 모델 자동 구성 활성화/비활성화 {#_enablingdisabling_model_auto_configuration}

모델 자동 구성을 활성화/비활성화하기 위한 이전 구성 프로퍼티가 제거되었습니다.

- `spring.ai.<provider>.chat.enabled`
- `spring.ai.<provider>.embedding.enabled`
- `spring.ai.<provider>.image.enabled`
- `spring.ai.<provider>.moderation.enabled`

기본적으로 모델 제공자(예: OpenAI, Ollama)가 클래스패스에 있으면 관련 모델 타입(chat, embedding 등)에 대한 해당 자동 구성이 활성화됩니다. 동일한 모델 타입에 대해 여러 제공자가 있는 경우(예: `spring-ai-openai-spring-boot-starter`와 `spring-ai-ollama-spring-boot-starter`가 모두 있음) 다음 프로퍼티를 사용하여 **어떤** 제공자의 자동 구성이 활성화되어야 하는지 선택하여 해당 특정 모델 타입에 대해 다른 제공자를 효과적으로 비활성화할 수 있습니다.

단 하나의 제공자만 클래스패스에 있는 경우라도 특정 모델 타입에 대한 자동 구성을 완전히 비활성화하려면 해당 프로퍼티를 클래스패스의 어떤 제공자와도 일치하지 않는 값(예: `none` 또는 `disabled`)으로 설정하세요.

알려진 제공자 값 목록은 [`SpringAIModels`](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/model/SpringAIModels.java) 열거형을 참조할 수 있습니다.

- `spring.ai.model.audio.speech=<model-provider|none>`
- `spring.ai.model.audio.transcription=<model-provider|none>`
- `spring.ai.model.chat=<model-provider|none>`
- `spring.ai.model.embedding=<model-provider|none>`
- `spring.ai.model.embedding.multimodal=<model-provider|none>`
- `spring.ai.model.embedding.text=<model-provider|none>`
- `spring.ai.model.image=<model-provider|none>`
- `spring.ai.model.moderation=<model-provider|none>`

### AI를 이용한 자동 업그레이드 {#_automating_upgrading_using_ai}

제공된 프롬프트와 함께 Claude Code CLI 도구를 사용하여 1.0.0-M7로의 업그레이드 프로세스를 자동화할 수 있습니다.

1. [Claude Code CLI 도구](https://docs.anthropic.com/en/docs/agents-and-tools/claude-code/overview) 다운로드
2. [update-to-m7.txt](https://github.com/spring-projects/spring-ai/blob/main/src/prompts/update-to-m7.txt) 파일에서 프롬프트 복사
3. 프롬프트를 Claude Code CLI에 붙여넣기
4. AI가 프로젝트를 분석하고 필요한 변경 사항을 적용합니다.

::: info
자동 업그레이드 프롬프트는 현재 아티팩트 ID 변경, 패키지 재배치 및 모듈 구조 변경을 처리하지만 MCP 0.9.0으로의 업그레이드를 위한 자동 변경은 아직 포함하지 않습니다. MCP를 사용하고 있다면 [MCP Java SDK Upgrade](./upgrade-notes.md#_mcp_java_sdk_upgrade_to_0_9_0) 섹션의 지침에 따라 코드를 수동으로 업데이트해야 합니다.
:::

## 버전 간 공통 변경 사항 {#common-sections}

### 아티팩트 ID 변경 사항 {#common-artifact-id-changes}

Spring AI 스타터 아티팩트의 명명 패턴이 변경되었습니다.
다음 패턴에 따라 의존성을 업데이트해야 합니다.

- 모델 스타터: `spring-ai-{model}-spring-boot-starter` → `spring-ai-starter-model-{model}`
- 벡터 스토어 스타터: `spring-ai-{store}-store-spring-boot-starter` → `spring-ai-starter-vector-store-{store}`
- MCP 스타터: `spring-ai-mcp-{type}-spring-boot-starter` → `spring-ai-starter-mcp-{type}`

#### 예시 {#_examples}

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

Spring AI 자동 구성이 단일 모놀리식 아티팩트에서 모델, 벡터 스토어 및 기타 구성 요소별 개별 자동 구성 아티팩트로 변경되었습니다.
이 변경은 Google Protocol Buffers, Google RPC 등과 같은 종속 라이브러리의 서로 다른 버전 간 충돌 영향을 최소화하기 위해 이루어졌습니다.
자동 구성을 구성 요소별 아티팩트로 분리함으로써 불필요한 의존성을 가져오는 것을 방지하고 애플리케이션의 버전 충돌 위험을 줄일 수 있습니다.

기존 모놀리식 아티팩트는 더 이상 사용할 수 없습니다.

```xml
<!-- 더 이상 사용할 수 없음 -->
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-spring-boot-autoconfigure</artifactId>
    <version>${project.version}</version>
</dependency>
```

대신 각 구성 요소는 이제 다음 패턴에 따라 자체 자동 구성 아티팩트를 갖습니다.

- 모델 자동 구성: `spring-ai-autoconfigure-model-{model}`
- 벡터 스토어 자동 구성: `spring-ai-autoconfigure-vector-store-{store}`
- MCP 자동 구성: `spring-ai-autoconfigure-mcp-{type}`

#### 새 자동 구성 아티팩트 예시 {#_examples_of_new_autoconfiguration_artifacts}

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
해당 스타터 의존성을 사용할 때 전이적으로 포함됩니다.
:::

### 패키지 이름 변경 사항 {#common-package-changes}

IDE의 도움을 받아 새 패키지 위치로 리팩터링할 수 있습니다.

- `KeywordMetadataEnricher` 및 `SummaryMetadataEnricher`가 `org.springframework.ai.transformer`에서 `org.springframework.ai.chat.transformer`로 이동했습니다.
- `Content`, `MediaContent`, `Media`가 `org.springframework.ai.model`에서 `org.springframework.ai.content`로 이동했습니다.

### 모듈 구조 {#common-module-structure}

프로젝트의 모듈 및 아티팩트 구조에 중대한 변화가 있었습니다. 이전에는 `spring-ai-core`에 모든 핵심 인터페이스가 포함되어 있었지만 애플리케이션의 불필요한 의존성을 줄이기 위해 전문화된 도메인 모듈로 분할되었습니다.

![Spring AI Dependencies](/spring-ai/spring-ai-dependencies.png)

#### spring-ai-commons {#_spring_ai_commons}

다른 Spring AI 모듈에 의존하지 않는 기본 모듈입니다. 다음을 포함합니다.
- 핵심 도메인 모델 (`Document`, `TextSplitter`)
- JSON 유틸리티 및 리소스 처리
- 구조화된 로깅 및 관찰성 지원

#### spring-ai-model {#_spring_ai_model}

AI 기능 추상화를 제공합니다.
- `ChatModel`, `EmbeddingModel`, `ImageModel`과 같은 인터페이스
- 메시지 타입 및 프롬프트 템플릿
- 함수 호출 프레임워크 (`ToolDefinition`, `ToolCallback`)
- 콘텐츠 필터링 및 관찰 지원

#### spring-ai-vector-store {#_spring_ai_vector_store}

통합 벡터 데이터베이스 추상화:
- 유사도 검색을 위한 `VectorStore` 인터페이스
- SQL 유사 표현식을 사용한 고급 필터링
- 인메모리 사용을 위한 `SimpleVectorStore`
- 임베딩 배치(batching) 지원

#### spring-ai-client-chat {#_spring_ai_client_chat}

상위 수준의 대화형 AI API:
- `ChatClient` 인터페이스
- `ChatMemory`를 통한 대화 지속성
- `OutputConverter`를 사용한 응답 변환
- 어드바이저 기반 가로채기(interception)
- 동기 및 리액티브 스트리밍 지원

#### spring-ai-vector-store-advisor {#_spring_ai_vector_store_advisor}

RAG를 위해 챗과 벡터 스토어를 연결:
- `QuestionAnswerAdvisor`: 프롬프트에 컨텍스트 주입
- `VectorStoreChatMemoryAdvisor`: 대화 기록 저장/검색

#### spring-ai-model-chat-memory-cassandra {#_spring_ai_model_chat_memory_cassandra}

`ChatMemory`를 위한 Apache Cassandra 지속성:
- `CassandraChatMemory` 구현체
- Cassandra의 QueryBuilder를 사용한 타입 안전한 CQL
==== spring-ai-model-chat-memory-neo4j

챗 대화를 위한 Neo4j 그래프 데이터베이스 지속성.

#### spring-ai-rag {#_spring_ai_rag}

RAG(검색 증강 생성)를 위한 포괄적인 프레임워크:
- RAG 파이프라인을 위한 모듈식 아키텍처
- 주요 진입점으로서의 `RetrievalAugmentationAdvisor`
- 조합 가능한 컴포넌트를 갖춘 함수형 프로그래밍 원칙

### 의존성 구조 {#_dependency_structure}

의존성 계층 구조는 다음과 같이 요약할 수 있습니다.

- `spring-ai-commons` (기반)
- `spring-ai-model` (`commons`에 의존)
- `spring-ai-vector-store` 및 `spring-ai-client-chat` (둘 다 `model`에 의존)
- `spring-ai-vector-store-advisor` 및 `spring-ai-rag` (`client-chat`과 `vector-store` 둘 다에 의존)
- `spring-ai-model-chat-memory-*` 모듈 (`client-chat`에 의존)

### ToolContext 변경 사항 {#common-toolcontext-changes}

`ToolContext` 클래스가 명시적 및 암시적 툴 확인을 모두 지원하도록 개선되었습니다. 툴은 이제 다음 두 가지가 될 수 있습니다.

1. ***명시적으로 포함됨 (Explicitly Included)***: 프롬프트에서 명시적으로 요청되고 모델 호출에 포함되는 툴.
2. ***암시적으로 사용 가능함 (Implicitly Available)***: 런타임 동적 확인을 위해 사용 가능하도록 제공되지만 명시적으로 요청되지 않는 한 모델 호출에 절대 포함되지 않는 툴.

1.0.0-M7부터 툴은 프롬프트에서 명시적으로 요청되거나 호출 시 명시적으로 포함된 경우에만 모델 호출에 포함됩니다.

또한 `ToolContext` 클래스는 이제 final로 표시되어 더 이상 확장할 수 없습니다. 애초에 서브클래싱되어서는 안 되는 클래스였습니다. `ToolContext`를 인스턴스화할 때 필요한 모든 컨텍스트 데이터를 `Map<String, Object>` 형태로 추가할 수 있습니다. 자세한 내용은 [문서](https://docs.spring.io/spring-ai/reference/api/tools.html#_tool_context)를 확인하세요.

## 1.0.0-M6으로 업그레이드 {#upgrading-to-1-0-0-m6}

### Usage 인터페이스 및 DefaultUsage 구현체 변경 사항 {#_changes_to_usage_interface_and_defaultusage_implementation}

`Usage` 인터페이스와 기본 구현체인 `DefaultUsage`가 다음과 같이 변경되었습니다.

1. 메서드 이름 변경:

   - `getGenerationTokens()`가 `getCompletionTokens()`로 변경됨

2. 타입 변경:

   - `DefaultUsage`의 모든 토큰 수 필드가 `Long`에서 `Integer`로 변경됨:

     - `promptTokens`
     - `completionTokens` (이전의 `generationTokens`)
     - `totalTokens`

#### 필수 조치 사항 {#_required_actions}

- `getGenerationTokens()`에 대한 모든 호출을 `getCompletionTokens()`로 교체
- `DefaultUsage` 생성자 호출 업데이트:

```text
// 이전 (M5)
new DefaultUsage(Long promptTokens, Long generationTokens, Long totalTokens)

// 이후 (M6)
new DefaultUsage(Integer promptTokens, Integer completionTokens, Integer totalTokens)
```

::: info
Usage 처리에 대한 자세한 내용은 [여기](./api/usage-handling.md)를 참고하세요.
:::

#### JSON 직렬화/역직렬화 변경 사항 {#_json_serdeser_changes}

M6에서는 `generationTokens` 필드의 JSON 역직렬화에 대한 하위 호환성을 유지하지만 이 필드는 M7에서 제거됩니다. 이전 필드 이름을 사용하는 영구 저장된 JSON 문서는 모두 `completionTokens`를 사용하도록 업데이트해야 합니다.

새 JSON 형식 예시:

```json
{
  "promptTokens": 100,
  "completionTokens": 50,
  "totalTokens": 150
}
```

### 툴 호출을 위한 FunctionCallingOptions 사용 변경 사항 {#_changes_to_usage_of_functioncallingoptions_for_tool_calling}

각 `ChatModel` 인스턴스는 생성 시 모델 호출에 사용되는 기본 툴을 구성하는 데 사용할 수 있는 선택적 `ChatOptions` 또는 `FunctionCallingOptions` 인스턴스를 받습니다.

1.0.0-M6 이전:

- 기본 `FunctionCallingOptions` 인스턴스의 `functions()` 메서드를 통해 전달된 모든 툴은 해당 `ChatModel` 인스턴스의 각 모델 호출에 포함되었으며 런타임 옵션에 의해 덮어써질 수 있었습니다.
- 기본 `FunctionCallingOptions` 인스턴스의 `functionCallbacks()` 메서드를 통해 전달된 모든 툴은 런타임 동적 확인([Tool Resolution](./api/tools.md#tool-resolution) 참조)을 위해서만 제공되었으며 명시적으로 요청되지 않는 한 모델 호출에 절대 포함되지 않았습니다.

1.0.0-M6부터:

- 기본 `FunctionCallingOptions` 인스턴스의 `functions()` 메서드 또는 `functionCallbacks()`를 통해 전달된 모든 툴은 이제 동일한 방식으로 처리됩니다. 즉, 해당 `ChatModel` 인스턴스의 각 모델 호출에 포함되며 런타임 옵션에 의해 덮어써질 수 있습니다. 이를 통해 모델 호출에 툴이 포함되는 방식의 일관성을 확보하고 `functionCallbacks()`와 다른 모든 옵션 간의 동작 차이로 인한 혼란을 방지합니다.

툴을 런타임 동적 확인에 사용할 수 있도록 하고 명시적으로 요청된 경우에만 모델에 대한 챗 요청에 포함되도록 하려면 [Tool Resolution](./api/tools.md#tool-resolution)에 설명된 전략 중 하나를 사용할 수 있습니다.

::: info
1.0.0-M6에는 툴 호출 처리를 위한 새로운 API가 도입되었습니다. 위에서 설명한 시나리오를 제외한 모든 시나리오에서 이전 API에 대한 하위 호환성이 유지됩니다. 이전 API는 여전히 사용할 수 있지만 지원 중단되었으며 1.0.0-M7에서 제거될 예정입니다.
:::

### 지원 중단된 Amazon Bedrock 챗 모델 제거 {#_removal_of_deprecated_amazon_bedrock_chat_models}

1.0.0-M6부터 Spring AI는 모든 Chat 대화 구현체에 대해 Amazon Bedrock의 Converse API를 사용하도록 전환했습니다.
Cohere 및 Titan용 Embedding 모델을 제외한 모든 Amazon Bedrock Chat 모델이 제거되었습니다.

::: info
챗 모델 사용에 대해서는 [Bedrock Converse](./api/chat/bedrock-converse.md) 문서를 참고하세요.
:::

### 의존성 관리를 위해 Spring Boot 3.4.2를 사용하도록 변경 {#_changes_to_use_spring_boot_3_4_2_for_dependency_management}

Spring AI가 의존성 관리를 위해 Spring Boot 3.4.2를 사용하도록 업데이트되었습니다. Spring Boot 3.4.2에서 관리하는 의존성은 [여기](https://github.com/spring-projects/spring-boot/blob/v3.4.2/spring-boot-project/spring-boot-dependencies/build.gradle)를 참고하세요.

#### 필수 조치 사항 {#_required_actions_2}

- Spring Boot 3.4.2로 업그레이드하는 경우 REST Client를 구성하는 데 필요한 변경 사항에 대해 [이 문서](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.4-Release-Notes#upgrading-from-spring-boot-33)를 반드시 확인하세요. 특히 클래스패스에 HTTP 클라이언트 라이브러리가 없는 경우 이전에 `SimpleClientHttpRequestFactory`가 사용되었던 곳에서 `JdkClientHttpRequestFactory`가 사용될 가능성이 높습니다. `SimpleClientHttpRequestFactory`를 사용하도록 전환하려면 `spring.http.client.factory=simple`을 설정해야 합니다.
- 다른 버전의 Spring Boot(예: Spring Boot 3.3.x)를 사용 중이고 특정 버전의 의존성이 필요한 경우 빌드 구성에서 이를 재정의할 수 있습니다.

### Vector Store API 변경 사항 {#_vector_store_api_changes}

1.0.0-M6 버전에서는 `VectorStore` 인터페이스의 `delete` 메서드가 `Optional<Boolean>`을 반환하는 대신 void 작업으로 수정되었습니다.
이전에 삭제 작업의 반환 값을 확인하던 코드가 있다면 이 확인을 제거해야 합니다.
이제 삭제에 실패하면 예외가 발생하여 보다 직접적인 오류 처리를 제공합니다.

#### 1.0.0-M6 이전: {#_before_1_0_0_m6}

```java
Optional<Boolean> result = vectorStore.delete(ids);
if (result.isPresent() && result.get()) {
    // 성공적인 삭제 처리
}
```

#### 1.0.0-M6 이후: {#_in_1_0_0_m6_and_later}

```java
vectorStore.delete(ids);
// 예외가 발생하지 않으면 삭제 성공
```

## 1.0.0.M5로 업그레이드 {#_upgrading_to_1_0_0_m5}

- 일관성을 위해 Vector Builder가 리팩터링되었습니다.
- 현재 VectorStore 구현체 생성자가 지원 중단되었으므로 빌더 패턴을 사용하세요.
- 아티팩트 간 충돌을 방지하기 위해 VectorStore 구현체 패키지가 고유한 패키지 이름으로 이동되었습니다(예: `org.springframework.ai.vectorstore`에서 `org.springframework.ai.pgvector.vectorstore`로 이동).

## 1.0.0.RC3으로 업그레이드 {#_upgrading_to_1_0_0_rc3}

- 이식 가능한 챗 옵션(`frequencyPenalty`, `presencePenalty`, `temperature`, `topP`)의 타입이 `Float`에서 `Double`로 변경되었습니다.

## 1.0.0.M2로 업그레이드 {#_upgrading_to_1_0_0_m2}

- 다른 벡터 스토어의 명명 규칙과 맞추기 위해 Chroma Vector Store의 구성 접두사가 `spring.ai.vectorstore.chroma.store`에서 `spring.ai.vectorstore.chroma`로 변경되었습니다.
- 스키마를 초기화할 수 있는 벡터 스토어에서 `initialize-schema` 프로퍼티의 기본값이 이제 `false`로 설정됩니다.
  즉, 애플리케이션 시작 시 스키마가 생성되기를 기대하는 경우 이제 지원되는 벡터 스토어에서 스키마 초기화를 명시적으로 활성화해야 합니다.
  모든 벡터 스토어가 이 프로퍼티를 지원하는 것은 아닙니다.
  자세한 내용은 해당 벡터 스토어 문서를 참고하세요.
  현재 `initialize-schema` 프로퍼티를 지원하지 않는 벡터 스토어는 다음과 같습니다.

  1. Pinecone
  2. Weaviate

- Bedrock Jurassic 2에서 챗 옵션 `countPenalty`, `frequencyPenalty`, `presencePenalty`의 이름이 `countPenaltyOptions`, `frequencyPenaltyOptions`, `presencePenaltyOptions`로 변경되었습니다.
  또한 챗 옵션 `stopSequences`의 타입이 `String[]`에서 `List<String>`으로 변경되었습니다.
- Azure OpenAI에서 챗 옵션 `frequencyPenalty` 및 `presencePenalty`의 타입이 다른 모든 구현체와 일관되게 `Double`에서 `Float`로 변경되었습니다.

## 1.0.0.M1으로 업그레이드 {#_upgrading_to_1_0_0_m1}

1.0.0 M1 릴리스를 준비하면서 몇 가지 주요 호환성 손상 변경 사항이 있었습니다. 더 나은 방향을 위한 변경이오니 양해 부탁드립니다!

### ChatClient 변경 사항 {#_chatclient_changes}

'이전' `ChatClient`를 가져와 기능을 `ChatModel`로 이동시키는 주요 변경이 있었습니다. '새로운' `ChatClient`는 이제 `ChatModel`의 인스턴스를 받습니다. 이는 `RestClient`, `WebClient`, `JdbcClient`와 같은 Spring 생태계의 다른 클라이언트 클래스와 유사한 스타일로 프롬프트를 생성하고 실행하기 위한 fluent API를 지원하기 위해 수행되었습니다. Fluent API에 대한 자세한 내용은 [JavaDoc](https://docs.spring.io/spring-ai/docs/current/api/)을 참조하세요. 적절한 레퍼런스 문서가 곧 제공될 예정입니다.

'이전' `ModelClient`의 이름을 `Model`로 변경하고 구현 클래스의 이름을 변경했습니다(예: `ImageClient`가 `ImageModel`로 변경됨). `Model` 구현체는 Spring AI API와 기본 AI 모델 API 간을 변환하는 이식성 레이어를 나타냅니다.

모든 입/출력 데이터 타입 조합에 대한 AI Model Client 생성을 지원하는 인터페이스 및 기본 클래스를 포함하는 새로운 패키지 `model`이 추가되었습니다. 현재 chat 및 image 모델 패키지가 이를 구현하고 있습니다. 곧 embedding 패키지도 이 새로운 모델로 업데이트할 예정입니다.

새로운 "이식 가능한 옵션(portable options)" 디자인 패턴이 도입되었습니다. 다양한 챗 기반 AI 모델 전반에 걸쳐 `ModelCall`에서 가능한 한 많은 이식성을 제공하고자 했습니다. 공통된 생성 옵션 세트가 있으며 모델 제공자별로 고유한 옵션도 있습니다. 일종의 "덕 타이핑(duck typing)" 접근 방식이 사용됩니다. model 패키지의 `ModelOptions`는 이 클래스의 구현체가 모델에 대한 옵션을 제공함을 나타내는 마커 인터페이스입니다. 모든 텍스트→이미지 `ImageModel` 구현체 전반에서 이식 가능한 옵션을 정의하는 서브인터페이스인 `ImageOptions`를 참고하세요. 그런 다음 `StabilityAiImageOptions` 및 `OpenAiImageOptions`는 각 모델 제공자에 특화된 옵션을 제공합니다. 모든 옵션 클래스는 fluent API 빌더를 통해 생성되며 이식 가능한 `ImageModel` API로 전달될 수 있습니다. 이러한 옵션 데이터 타입은 `ImageModel` 구현체를 위한 자동 구성/구성 프로퍼티에서 사용됩니다.

### 아티팩트 이름 변경 사항 {#_artifact_name_changes}

이름이 변경된 POM 아티팩트 이름:
- spring-ai-qdrant → spring-ai-qdrant-store
- spring-ai-cassandra → spring-ai-cassandra-store
- spring-ai-pinecone → spring-ai-pinecone-store
- spring-ai-redis → spring-ai-redis-store
- spring-ai-gemfire → spring-ai-gemfire-store
- spring-ai-azure-vector-store-spring-boot-starter → spring-ai-azure-store-spring-boot-starter
- spring-ai-redis-spring-boot-starter → spring-ai-starter-vector-store-redis

## 0.8.1로 업그레이드 {#_upgrading_to_0_8_1}

이전 `spring-ai-vertex-ai`의 이름이 `spring-ai-vertex-ai-palm2`로 변경되었고, `spring-ai-vertex-ai-spring-boot-starter`의 이름이 `spring-ai-vertex-ai-palm2-spring-boot-starter`로 변경되었습니다.

따라서 의존성을 다음과 같이 변경해야 합니다.

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-vertex-ai</artifactId>
</dependency>
```

위 내용을 아래로 변경:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-vertex-ai-palm2</artifactId>
</dependency>
```

그리고 Palm2 모델용 관련 Boot 스타터가 다음에서:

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

- 이름 변경된 클래스 (2024.03.01)

  - VertexAiApi → VertexAiPalm2Api
  - VertexAiClientChat → VertexAiPalm2ChatClient
  - VertexAiEmbeddingClient → VertexAiPalm2EmbeddingClient
  - VertexAiChatOptions → VertexAiPalm2ChatOptions

## 0.8.0으로 업그레이드 {#_upgrading_to_0_8_0}

### 2024년 1월 24일 업데이트 {#_january_24_2024_update}

- `prompt`, `messages`, `metadata` 패키지를 `org.springframework.ai.chat`의 서브패키지로 이동
- 새로운 기능으로 **텍스트-이미지(text to image)** 클라이언트 추가. 클래스는 `OpenAiImageModel` 및 `StabilityAiImageModel`임. 사용법은 통합 테스트를 참고하세요. 문서는 곧 제공됩니다.
- 모든 입/출력 데이터 타입 조합에 대한 AI Model Client 생성을 지원하는 인터페이스 및 기본 클래스를 포함하는 새로운 패키지 `model` 추가. 현재 chat 및 image 모델 패키지가 이를 구현하고 있습니다. 곧 embedding 패키지도 이 새로운 모델로 업데이트할 예정입니다.
- 새로운 "이식 가능한 옵션" 디자인 패턴. 다양한 챗 기반 AI 모델 전반에 걸쳐 `ModelCall`에서 가능한 한 많은 이식성을 제공하고자 했습니다. 공통된 생성 옵션 세트가 있으며 모델 제공자별로 고유한 옵션도 있습니다. 일종의 "덕 타이핑" 접근 방식이 사용됩니다. model 패키지의 `ModelOptions`는 이 클래스의 구현체가 모델에 대한 옵션을 제공함을 나타내는 마커 인터페이스입니다. 모든 텍스트→이미지 `ImageModel` 구현체 전반에서 이식 가능한 옵션을 정의하는 서브인터페이스인 `ImageOptions`를 참고하세요. 그런 다음 `StabilityAiImageOptions` 및 `OpenAiImageOptions`는 각 모델 제공자에 특화된 옵션을 제공합니다. 모든 옵션 클래스는 fluent API 빌더를 통해 생성되며 이식 가능한 `ImageModel` API로 전달될 수 있습니다. 이러한 옵션 데이터 타입은 `ImageModel` 구현체를 위한 자동 구성/구성 프로퍼티에서 사용됩니다.

### 2024년 1월 13일 업데이트 {#_january_13_2024_update}

다음 OpenAi 자동 구성 챗 프로퍼티가 변경되었습니다.

- `spring.ai.openai.model`에서 `spring.ai.openai.chat.model`로 변경.
- `spring.ai.openai.temperature`에서 `spring.ai.openai.chat.temperature`로 변경.

OpenAi 프로퍼티에 대한 업데이트된 문서를 확인하세요: [docs.spring.io/spring-ai/reference/api/chat/openai-chat.html](https://docs.spring.io/spring-ai/reference/api/chat/openai-chat.html)

### 2023년 12월 27일 업데이트 {#_december_27_2023_update}

SimplePersistentVectorStore 및 InMemoryVectorStore를 SimpleVectorStore로 병합
* InMemoryVectorStore를 SimpleVectorStore로 교체

### 2023년 12월 20일 업데이트 {#_december_20_2023_update}

Ollama 클라이언트 및 관련 클래스와 패키지 이름 리팩터링

- org.springframework.ai.ollama.client.OllamaClient를 org.springframework.ai.ollama.OllamaModelCall로 교체.
- OllamaChatClient 메서드 시그니처가 변경되었습니다.
- org.springframework.ai.autoconfigure.ollama.OllamaProperties의 이름을 org.springframework.ai.model.ollama.autoconfigure.OllamaChatProperties로 변경하고 접미사를 `spring.ai.ollama.chat`으로 변경. 일부 프로퍼티도 변경되었습니다.

### 2023년 12월 19일 업데이트 {#_december_19_2023_update}

AiClient 및 관련 클래스와 패키지 이름 변경

- AiClient를 ChatClient로 이름 변경
- AiResponse를 ChatResponse로 이름 변경
- AiStreamClient를 StreamingChatClient로 이름 변경
- org.sf.ai.client 패키지를 org.sf.ai.chat으로 이름 변경

아티팩트 ID 이름 변경

- `transformers-embedding`을 `spring-ai-transformers`로 변경

최상위 디렉터리 및 `embedding-clients` 서브디렉터리에 있던 Maven 모듈을 모두 단일 `models` 디렉터리 아래로 이동했습니다.

### 2023년 12월 1일 {#_december_1_2023}

프로젝트의 Group ID를 전환합니다.

- **이전**: `org.springframework.experimental.ai`
- **이후**: `org.springframework.ai`

아티팩트는 아래 표시된 대로 스냅샷 저장소에 계속 호스팅됩니다.

main 브랜치는 `0.8.0-SNAPSHOT` 버전으로 이동합니다.
1~2주 동안 불안정할 수 있습니다.
최신 개발 버전을 원하지 않는 경우 0.7.1-SNAPSHOT을 사용하세요.

이전과 마찬가지로 `0.7.1-SNAPSHOT` 아티팩트에 접근할 수 있으며 [0.7.1-SNAPSHOT Documentation](https://markpollack.github.io/spring-ai-0.7.1/)에 접근할 수 있습니다.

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