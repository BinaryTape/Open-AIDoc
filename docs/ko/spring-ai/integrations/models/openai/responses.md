# OpenAI Responses API

Spring AI는 [OpenAI Chat](./chat.md)에 설명된 Chat Completions 모델과 더불어 두 번째 OpenAI `ChatModel`인 `OpenAiResponsesChatModel`을 통해 OpenAI의 Responses API(`/v1/responses`)를 지원합니다.

Responses API는 OpenAI의 새로운 기능들이 우선적으로 도입되는 엔드포인트입니다.
이 API를 선택해야 하는 두 가지 이유는 다음과 같습니다.

- ***도구 호출(tool calling)과 추론(reasoning)의 동시 사용.*** GPT-5.4부터 Chat Completions는 추론 노력(reasoning effort)이 `none`이 아닌 경우 도구 호출을 지원하지 않습니다.
  하지만 Responses API는 이를 지원합니다.
  현재 최신 플래그십 모델을 기반으로 에이전트를 구축하는 경우, 이는 단순한 기능 누락이 아니라 올바른 동작을 위한 필수 요구 사항입니다.
- ***추론 요약 및 서버 실행 도구.*** 웹 검색, 파일 검색, 코드 인터프리터, 원격 MCP 및 이미지 생성이 OpenAI의 자체 요청 내부에서 실행되며, 추론 요약이 숨겨지지 않고 반환됩니다.

::: warning
`OpenAiResponsesChatModel`은 ***무상태(stateless)***입니다.
매 호출마다 전체 `Prompt`를 전송하며, OpenAI에 대화 기록을 기억하도록 요청하지 않습니다.
여기서 "Responses API"는 "OpenAI가 사용자를 위해 스레드를 저장해 준다"는 의미가 아닙니다. 자세한 내용은 [무상태성(Statelessness)](#statelessness)을 참조하세요.
:::

::: warning
챗 메모리 저장소 중에서는 오직 `InMemoryChatMemoryRepository`만이 추론을 포함한 전체 대화를 보존합니다.
[세션 메모리](../../../memory/session/index.md)는 모든 메시지의 파트(part)를 저장하므로, [JDBC 저장소](../../stores/session-jdbc.md)와 같은 세션 메모리 저장소도 추론을 함께 보존합니다.

연속성이 끊어지더라도 대화는 계속 작동하며 답변도 여전히 정확합니다. 다만 모델이 매 턴마다 처음부터 추론을 다시 수행하게 됩니다.
단일 도구 루프(tool loop) 내에서는 챗 메모리가 루프 외부에 위치하므로 연속성이 항상 보존됩니다.
:::

## 필수 조건 {#_prerequisites}

[OpenAI Chat](./chat.md)과 동일합니다. `spring.ai.openai.api-key`를 통한 API 키 설정과 클래스패스 상의 `spring-ai-starter-model-openai` 스타터가 필요합니다.

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

## 엔드포인트 선택 {#_selecting_the_endpoint}

OpenAI는 Spring AI의 기본 챗 프로바이더이며, `ChatClient` 자동 구성에는 정확히 하나의 `ChatModel` 빈이 필요하므로 두 개의 OpenAI 엔드포인트는 둘 다 동시에 구성되지 않고 상호 배타적으로 동작합니다.
하나의 프로퍼티를 통해 어떤 엔드포인트를 사용할지 선택할 수 있습니다.

```properties
# chat-completions (기본값) | responses
spring.ai.openai.chat.api=responses
```

`responses`로 설정하면 자동 구성은 단일 `OpenAiResponsesChatModel` 빈을 생성하고 `OpenAiChatModel` 빈은 생성하지 않습니다.
연결 설정은 `spring.ai.openai` 아래에 그대로 유지됩니다.

비용 효율적인 분류 작업에는 Chat Completions를 사용하고 에이전트에는 Responses를 사용하는 등 두 가지를 모두 사용하려는 경우, 프로퍼티를 기본값으로 두고 두 번째 모델을 직접 선언하세요.

```java
@Bean
OpenAiResponsesChatModel agentChatModel() {
	return OpenAiResponsesChatModel.builder()
		.options(OpenAiResponsesChatOptions.builder()
			.model("gpt-5.4-mini")
			.reasoningEffort("medium")
			.build())
		.build();
}
```

두 번째 `ChatModel` 빈을 추가하면 `ChatClient` 자동 구성이 모호해지므로, 하나를 `@Primary`로 지정하거나 `ChatClient` 인스턴스를 명시적으로 생성해야 합니다.

## 챗 프로퍼티 {#_chat_properties}

`spring.ai.openai.responses` 접두사로 모델을 구성합니다.

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| spring.ai.openai.responses.model | 사용할 모델. | `gpt-5.4-mini` |
| spring.ai.openai.responses.max-output-tokens | 생성 토큰의 상한값(추론 토큰 포함). | - |
| spring.ai.openai.responses.temperature | 샘플링 온도. | - |
| spring.ai.openai.responses.top-p | 상위 k개 샘플링(Nucleus sampling). | - |
| spring.ai.openai.responses.reasoning-effort | `none`, `minimal`, `low`, `medium` 또는 `high`. | - |
| spring.ai.openai.responses.reasoning-summary | `auto`, `concise` 또는 `detailed`. | - |
| spring.ai.openai.responses.verbosity | `low`, `medium` 또는 `high`. | - |
| spring.ai.openai.responses.strict | 도구 스키마를 엄격(strict) 모드로 전송할지 여부. | false |
| spring.ai.openai.responses.parallel-tool-calls | 모델이 여러 도구를 동시에 요청할 수 있는지 여부. | - |
| spring.ai.openai.responses.max-tool-calls | 단일 응답 내 도구 호출 수의 상한값. | - |
| spring.ai.openai.responses.tool-choice | `auto`, `none`, `required`, 또는 함수나 호스팅된 도구 유형을 지정하는 JSON 객체. | - |
| spring.ai.openai.responses.include | 추가 응답 필드 (예: `web_search_call.results`). | - |
| spring.ai.openai.responses.truncation | 컨텍스트 오버플로 시 항목을 삭제하려면 `auto`, 실패 처리하려면 `disabled`. | - |
| spring.ai.openai.responses.service-tier | 서비스 티어. | - |
| spring.ai.openai.responses.prompt-cache-key | 프롬프트 캐싱을 위한 캐시 키. | - |
| spring.ai.openai.responses.safety-identifier | 고정된 비식별 최종 사용자 ID. | - |
| spring.ai.openai.responses.metadata | 응답에 첨부되는 임의의 키/값 쌍. | - |
| spring.ai.openai.responses.extra-body | 추가 요청 본문 프로퍼티. | - |
| spring.ai.openai.responses.hosted-tools.web-search.enabled | 서버 측 웹 검색 활성화. | false |
| spring.ai.openai.responses.hosted-tools.web-search.search-context-size | `low`, `medium` 또는 `high`. | - |
| spring.ai.openai.responses.hosted-tools.web-search.allowed-domains | 결과를 특정 도메인으로 제한. | - |
| spring.ai.openai.responses.hosted-tools.file-search.vector-store-ids | 검색할 벡터 저장소. 하나를 설정하면 도구가 활성화됩니다. | - |
| spring.ai.openai.responses.hosted-tools.file-search.max-num-results | 최대 결과 수. | - |
| spring.ai.openai.responses.hosted-tools.code-interpreter.enabled | 서버 측 Python 실행 활성화. | false |
| spring.ai.openai.responses.hosted-tools.image-generation.enabled | 서버 측 이미지 생성 활성화. | false |

::: info
기본 모델인 `gpt-5.4-mini`는 기본값인 추론 노력 `none`일 때만 `temperature` 및 `top-p`를 허용합니다.
:::

연결 프로퍼티(`api-key`, `base-url`, `timeout`, `max-retries`, `proxy`, `custom-headers`, Microsoft Foundry 및 GitHub Models 플래그)는 `spring.ai.openai` 아래의 다른 OpenAI 모델과 공유되며, `spring.ai.openai.responses` 아래에서 모델별로 재정의할 수 있습니다.

이 모든 설정은 `OpenAiResponsesChatOptions`를 통해 요청별로 설정할 수도 있습니다.

```java
ChatResponse response = chatModel.call(new Prompt("Plan a two-day trip to Rome.",
		OpenAiResponsesChatOptions.builder()
			.model("gpt-5.4-mini")
			.reasoningEffort("medium")
			.reasoningSummary("auto")
			.maxOutputTokens(1024)
			.build()));
```

## 무상태성 {#statelessness}

Spring AI는 현재 Responses API의 무상태(stateless) 모드만을 구현합니다.

따라서 모든 요청에 `store: false`가 전송되며, 이는 구성할 수 없습니다. 취향의 문제가 아닌 정확성을 위한 두 가지 이유 때문입니다.

- OpenAI가 보관할 대상이 없습니다.
  대화는 `Prompt` 안에 존재하며, `previous_response_id`나 서버 측 대화는 지원되지 않으므로 저장된 응답은 아무도 읽지 않는 복사본에 불과합니다.
- 이것이 추론 리플레이(reasoning replay)를 작동시키는 핵심 메커니즘입니다.
  `store: true`일 경우 OpenAI는 `previous_response_id`가 참조할 수 있도록 추론을 서버 측에 보관하고 다시 전달할 추론을 반환하지 않으므로, `include: ["reasoning.encrypted_content"]`가 아무것도 반환하지 않아 연속성이 조용히 유실됩니다.

따라서 OpenAI는 Spring AI를 대신하여 응답을 보관하지 않습니다. 단, 요청 자체에는 조직의 데이터 보존 정책이 그대로 적용됩니다.

## 어시스턴트 턴의 무손실 리플레이 {#lossless-replay}

추론 모델은 생각의 연쇄(chain of thought)를 사용자가 읽을 수 없는 ***불투명한 암호화된 블롭(opaque encrypted blob)*** 형태로 반환합니다.
도구 호출이나 후속 턴 전반에 걸쳐 모델의 사고 흐름을 유지하려면 다음 요청 시 해당 블롭을 정확히 그대로 다시 전달해야 합니다.
이를 누락해도 에러는 발생하지 않지만, 답변 품질이 저하되고 더 많은 토큰이 소모되며 작업이 중복됩니다.

따라서 어시스턴트의 전체 턴은 단순한 하나의 메시지가 아니라, 추론 항목, 그로 인해 생성된 함수 호출, 텍스트 메시지로 이어지는 타입이 지정된 항목들의 트랜스크립트(transcript)입니다.
이 트랜스크립트는 어시스턴트 메시지의 순서가 지정된 `List<MessagePart>`(각 항목당 하나의 파트)이므로, 순서가 그대로 유지되고 암호화된 블롭이 해당 추론과 함께 전달됩니다.

| 출력 항목 | 메시지 파트 |
| --- | --- |
| `reasoning` | `payload()`가 `OpaquePayload("openai.responses", "encrypted_content", <blob>)`인 `ReasoningPart` |
| `message` | `TextPart` |
| `function_call` | `ToolCall.id()`가 `call_id`인 `ToolCallPart` |
| 결과가 포함된 `image_generation_call` | `MediaPart` (`getMedia()`를 통해서도 접근 가능) |
| 그 외 모든 항목 (SDK가 아직 모델링하지 않은 항목 유형 포함) | 해당 항목을 그대로 보관하는 `UnknownPart` |

다음 요청 시 각 파트는 파트 순서대로 원래 항목으로 다시 복원됩니다.
항목 ID, 항목 상태, 어시스턴트 메시지 `phase`는 항목을 재구성하는 데 필수적이므로 파트의 `attributes()`에 포함되어 함께 전달됩니다.

다음 두 가지는 의도적으로 리플레이되지 않습니다. 이전 어시스턴트 턴의 인용 `annotations`(생성 메타데이터에서는 읽을 수 있지만 모델에는 무용함)와 생성된 미디어(API에 입력 항목이 없음)입니다.

추론 파트는 해당 페이로드가 이 프로바이더로부터 생성된 경우에만 리플레이되며, 이는 `ReasoningPart.replayableTo("openai.responses")`로 확인할 수 있습니다.
Responses API는 자체 암호화된 콘텐츠가 없는 추론을 거부하므로, Anthropic이나 Bedrock에서 생성된 추론 파트 또는 전달 과정에서 페이로드가 유실된 파트는 요청을 보내 거부당하는 대신 `DEBUG` 로그를 남기고 건너뜁니다.
턴은 정상적으로 진행되며, 모델은 단순히 처음부터 추론을 수행합니다.

## 도구 호출 {#_tool_calling}

애플리케이션 측 도구는 `ToolCallingAdvisor`를 통해 `OpenAiChatModel`과 정확히 동일한 방식으로 작동합니다.
모델 자체는 자체적인 도구 루프를 실행하지 않습니다.

```java
String answer = ChatClient.create(chatModel)
	.prompt()
	.advisors(ToolCallingAdvisor.builder().build())
	.tools(new WeatherTools())
	.user("What is the weather in Paris?")
	.call()
	.content();
```

이 엔드포인트에 고유한 두 가지 동작은 다음과 같습니다.

- `strict`를 설정하지 않는 한 ***도구 스키마는 비엄격(non-strict) 모드로 전송됩니다***.
  Responses API는 플래그가 생략되면 엄격 모드를 시도하지만, Spring AI가 생성한 스키마가 이를 충족하지 못하는 경우가 많으므로 명시적으로 비엄격 모드를 전송하여 두 OpenAI 모델 간에 도구가 동일하게 동작하도록 유지합니다.
- ***서버 실행 도구는 도구 호출(tool calls)로 표시되지 않습니다.***
  대신 생성 메타데이터의 `openai.responses.hosted_tool_calls` 키 아래에 보고되므로, `ToolCallingAdvisor`가 `web_search`라는 로컬 콜백을 찾는 일이 발생하지 않습니다.

## 서버 실행 도구 {#_server_executed_tools}

이 도구들은 OpenAI 요청 내부에서 실행되므로 애플리케이션에서 실행할 작업이 없습니다.

```java
var options = OpenAiResponsesChatOptions.builder()
	.model("gpt-5.4-mini")
	.hostedTools(
			new HostedTool.WebSearch("high", List.of("spring.io")),
			HostedTool.FileSearch.of("vs_abc123"),
			HostedTool.CodeInterpreter.of(),
			HostedTool.Mcp.of("my-server", "https://mcp.example.com"),
			HostedTool.ImageGeneration.of())
	.build();
```

`HostedTool.Raw`는 OpenAI가 출시했으나 Spring AI에 아직 타입으로 정의되지 않은 도구를 사용하기 위한 임시 방편(escape hatch)입니다.

```java
new HostedTool.Raw(Map.of("type", "local_shell"))
```

웹 및 파일 검색의 인용 정보는 생성 메타데이터의 `annotations` 키 아래에 저장됩니다.
생성된 이미지는 어시스턴트 메시지의 `Media`로 전달되며, 항목이 보고한 `output_format`으로 라벨이 지정됩니다.

MCP 승인 왕복(round-trip) 기능은 구현되지 않았으므로, `HostedTool.Mcp`는 생성 시 `requireApproval = "always"` 설정을 거부합니다. `mcp_approval_request`가 발생하면 도구가 실행되지 않은 채 턴이 종료되기 때문입니다.
`never`를 사용하세요.

## 추론 {#_reasoning}

```java
var options = OpenAiResponsesChatOptions.builder()
	.model("gpt-5.4-mini")
	.reasoningEffort("medium")
	.reasoningSummary("auto")
	.build();

ChatResponse response = chatModel.call(new Prompt("...", options));
String summary = response.getResult().getMetadata().get(OpenAiResponsesMetadata.REASONING_CONTENT);
```

OpenAI는 원시 추론 텍스트를 절대 반환하지 않으며, 요약과 암호화된 블롭만 반환합니다.
추론 토큰 수는 네이티브 사용량 객체인 `response.getMetadata().getUsage().getNativeUsage()`를 통해 확인할 수 있습니다.

Spring AI는 항상 요청에 `include: ["reasoning.encrypted_content"]`를 추가합니다.
이는 이 모델의 단 두 가지 프레임워크 수준 기본값 중 하나이며, 올바른 동작을 위해 필수적입니다. 블롭이 반환되지 않으면 추론 턴 리플레이가 품질 저하 수준을 넘어 아예 불가능해지기 때문입니다.
다른 하나는 위에서 설명한 비엄격 도구 스키마입니다.

## 구조화된 출력 {#_structured_output}

`ChatClient.entity()`는 변경 없이 동작합니다.
내부적으로 `response_format`은 `text.format`으로 변환됩니다.

```java
ActorFilms films = ChatClient.create(chatModel)
	.prompt("Generate the filmography for a random actor.")
	.call()
	.entity(ActorFilms.class);
```

## 멀티모달 입력 {#_multimodal_input}

이미지(URL 또는 바이트 배열) 및 PDF가 지원됩니다.

::: code-group

```java [MediaPart]
var media = Media.builder()
    .mimeType(MimeTypeUtils.IMAGE_PNG)
    .data(new ClassPathResource("/chart.png"))
    .build();

var userMessage = UserMessage.builder()
    .part(TextPart.of("Explain this chart."))
    .part(MediaPart.of(media))
    .build();

String description = ChatClient.create(chatModel)
    .prompt()
    .messages(userMessage)
    .call()
    .content();
```

```java [media(…)]
var media = Media.builder()
    .mimeType(MimeTypeUtils.IMAGE_PNG)
    .data(new ClassPathResource("/chart.png"))
    .build();

String description = ChatClient.create(chatModel)
    .prompt()
    .user(user -> user.text("Explain this chart.").media(media))
    .call()
    .content();
```

:::

오디오 입력 및 출력은 이 엔드포인트에서 지원되지 않으며 명확한 메시지와 함께 거부됩니다. 오디오를 처리하려면 `OpenAiChatModel`을 사용하세요.

## 턴 트랜스크립트에 대한 타입 안전한 접근 {#_typed_access_to_the_turn_transcript}

단일화된 메시지 대신 트랜스크립트가 필요한 경우 파트(part)를 읽을 수 있습니다.

```java
ChatResponse response = chatModel.call(new Prompt("..."));
AssistantMessage message = response.getResult().getOutput();

for (MessagePart part : message.getParts()) {
	if (part instanceof ReasoningPart reasoning) {
		System.out.println("thought: " + reasoning.summary());
	}
	else if (part instanceof ToolCallPart toolCall) {
		System.out.println("calls: " + toolCall.toolCall().name());
	}
	else if (part instanceof UnknownPart hostedTool) {
		System.out.println("ran server-side: " + hostedTool.kind());
	}
}
```

`getReasoning()`, `getToolCalls()`, `getMedia()`, `getText()`는 동일한 리스트에 대한 뷰이므로 기존에 익숙한 접근자 메서드를 계속 사용할 수 있습니다.
OpenAI 전용 `AssistantMessage` 서브클래스는 존재하지 않습니다. 파트들은 프로바이더 중립적이므로 스트리밍 애그리게이션이나 챗 메모리 왕복 후에도 리플레이가 계속 정상 작동할 수 있습니다.

## 메타데이터 레퍼런스 {#metadata-reference}

어시스턴트 메시지는 메타데이터를 포함하지 않습니다.
한 턴이 파트 외에 보고하는 모든 정보는 메시지가 아닌 단일 응답을 설명하므로 생성 및 응답 메타데이터에 존재합니다. 메시지 메타데이터는 일부 챗 메모리 저장소에 의해서만 영속화되고 다른 저장소에서는 누락되므로 중요한 데이터를 보관하기에 적합하지 않습니다.
이는 메시지에 `id`, `role`, `finishReason`, `refusal`, `annotations`, `reasoningContent`를 발행하는 `OpenAiChatModel`과의 차이점입니다.
아래 키들은 적용 가능한 경우 해당 이름을 유지하므로, 빈을 교체하더라도 이를 읽어오는 위치만 변경하면 됩니다.

생성 메타데이터에서 `response.getResult().getMetadata()`로 읽을 수 있는 항목:

| 키 | 의미 |
| --- | --- |
| `getFinishReason()` | 키 대신 타입 안전한 접근자를 통한 `STOP`, `TOOL_CALLS`, `LENGTH`, 또는 `CONTENT_FILTER` |
| `openai.responses.status` | `completed`, `incomplete`, `failed` 등 |
| `openai.responses.incomplete_reason` | `max_output_tokens` 또는 `content_filter` |
| `openai.responses.hosted_tool_calls` | `{type, id, status}` 항목 형태의 서버 실행 도구 호출 |
| `refusal` | 모델의 거부 텍스트 또는 빈 문자열 |
| `annotations` | 생성된 텍스트에 첨부된 인용 |
| `reasoningContent` | 추론 요약: 추론 항목 간에는 줄바꿈, 단일 항목의 요약 항목 간에는 빈 줄로 구분 |

`reasoningContent`는 `OpenAiChatModel` 및 DeepSeek에서 사용하는 키 아래에 발행되는 단일화된 뷰(flattened view)입니다.
신뢰할 수 있는 원본 형태는 `ReasoningPart` 목록으로, 각 추론 항목을 개별적으로 유지하고 해당 항목이 정당화한 도구 호출 사이에 위치시키며 리플레이에 필요한 암호화된 콘텐츠를 포함합니다.

`openai.responses.hosted_tool_calls`는 단일 요청 내부의 활동을 요약하므로 다음 턴에서 리플레이할 대상이 없습니다. 각 항목의 신뢰할 수 있는 복사본은 해당 항목이 매핑된 `UnknownPart`이며, 항목을 원본 그대로 보관합니다.

`annotations` 키는 이름만 `OpenAiChatModel`과 일치합니다.
이 모델은 `List<Map<String, Object>>`를 발행하지만, `OpenAiChatModel`은 OpenAI SDK 자체의 어노테이션 객체를 발행합니다.
따라서 빈을 교체할 때 항목을 캐스팅하는 코드를 조정해야 합니다.

응답 메타데이터에서 `response.getMetadata()`로 읽을 수 있는 항목:

| 키 | 의미 |
| --- | --- |
| `getId()` | 타입 안전한 접근자를 통한 응답의 `resp_…` ID |
| `openai.responses.created_at` | 에포크(epoch) 이후 초 단위 응답 생성 시간 |
| `openai.responses.status` | `completed`, `incomplete`, `failed` 등 |
| `openai.responses.incomplete_reason` | `max_output_tokens` 또는 `content_filter` |

스트리밍 애그리게이션 중에는 `response.getMetadata()`가 고정된 필드 세트로부터 재구성되므로, `openai.responses.*` 키는 스트리밍되는 각 청크에는 존재하지만 애그리게이션된 최종 응답에는 존재하지 않습니다.
`getId()`, `getModel()`, `getUsage()`는 애그리게이션 후에도 유지됩니다.

종료 이유(Finish reasons):
`STOP`, `TOOL_CALLS`, `LENGTH`(`max_output_tokens`로 인해 불완전함), `CONTENT_FILTER`.
`failed` 응답은 빈 답변을 반환하는 대신 `OpenAiResponsesException`을 발생시킵니다.

## 제약 사항 {#_limitations}

| 영역 | 동작 |
| --- | --- |
| `n`, 정지 시퀀스(stop sequences), 빈도 및 존재 페널티, `seed`, `logit_bias`, `topK` | Responses에 상응하는 옵션이 없습니다. 옵션당 한 번의 경고가 발생하고 무시됩니다. |
| 오디오 입력 및 출력 | 엔드포인트에서 지원되지 않습니다. 명확한 메시지와 함께 거부됩니다. |
| 서버 측 대화 상태 | 구현되지 않았습니다. [무상태성](#statelessness)을 참조하세요. |
| `store` | 저장된 응답은 리플레이할 추론을 반환하지 않으므로 항상 `false`로 전송되며 구성할 수 없습니다. [무상태성](#statelessness)을 참조하세요. |
| 백그라운드 실행, 컨텍스트 압축, MCP 승인, WebSocket 모드 | 구현되지 않았습니다. |
| 턴 간 추론 연속성 | `InMemoryChatMemoryRepository`를 제외한 다른 챗 메모리 저장소는 메시지 파트를 영속화하지 않으므로 유실됩니다. `InMemoryChatMemoryRepository`, [세션 메모리](../../../memory/session/index.md) 저장소, 도구 루프 내에서는 보존됩니다. [무손실 리플레이](#lossless-replay)를 참조하세요. |
| OpenAI 호환 백엔드(vLLM, Ollama, LiteLLM, 게이트웨이) | `/v1/chat/completions`는 자주 구현하지만 `/v1/responses`는 구현하지 않는 경우가 많습니다. 이러한 이유로 Chat Completions가 기본값으로 유지됩니다. |
| GitHub Models | GitHub Models는 Responses API를 지원하지 않습니다. |

## Chat Completions에서 마이그레이션 {#_migrating_from_chat_completions}

1. `spring.ai.openai.chat.api=responses`를 설정합니다.
2. 옵션 프로퍼티를 `spring.ai.openai.chat.**`에서 `spring.ai.openai.responses.**`로 이동합니다.
   대부분의 이름이 그대로 유지되지만, `max-tokens`는 `max-output-tokens`가 되며, `response-format`과 `verbosity`는 사용자 관점에서 변경되지 않습니다.
3. `n`, 정지 시퀀스, 페널티, `seed`, `logit_bias` 설정은 무시되므로 제거합니다.
4. 어시스턴트 메시지 메타데이터에서 `id`, `role`, `finishReason`, `refusal`, `annotations`, `reasoningContent`를 읽어오던 코드를 `response.getResult().getMetadata()`로 이동합니다.
   이 모델은 메시지에 아무것도 발행하지 않습니다. [메타데이터 레퍼런스](#metadata-reference)를 참조하세요.
5. 턴 간 추론 연속성이 필요한 경우 `InMemoryChatMemoryRepository` 또는 [세션 메모리](../../../memory/session/index.md)를 사용하세요.
   다른 챗 메모리 저장소는 메시지 파트를 영속화하지 않으므로 연속성이 유실됩니다.
6. `store` 설정을 제거합니다.
   이 엔드포인트는 항상 `store=false`를 전송합니다. OpenAI가 Chat Completions 출력을 보관하는 것에 의존했던 경우 더 이상 적용되지 않습니다.
7. 요청 시점의 `OpenAiChatOptions`를 `OpenAiResponsesChatOptions`로 교체합니다.
   `OpenAiChatOptions` 빌더는 다른 프로바이더의 옵션과 마찬가지로 이 모델에 병합됩니다. `model`, `temperature`, `top-p`, `max-tokens` 및 도구는 이전되지만 `reasoningEffort`, `responseFormat`, `toolChoice`와 같은 OpenAI 고유 설정은 이전되지 않습니다.
8. `ChatClient` 코드, 어드바이저, `.tools()`, `.entity()`는 변경할 필요가 없습니다.