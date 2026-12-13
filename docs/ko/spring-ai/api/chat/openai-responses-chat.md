# OpenAI Responses API

Spring AI는 [OpenAI Chat](./openai-chat.md)에 설명된 Chat Completions 외에 두 번째 OpenAI `ChatModel`인 `OpenAiResponsesChatModel`을 통해 OpenAI의 Responses API(`/v1/responses`)를 지원합니다.

Responses API는 OpenAI의 새로운 기능들이 적용되는 엔드포인트입니다.
이 API를 선택해야 하는 두 가지 이유는 다음과 같습니다:

- ***추론(Reasoning)과 도구 호출(Tool calling)의 결합.*** GPT-5.4부터 Chat Completions는 reasoning effort가 `none`이 아닌 경우 도구 호출을 지원하지 않습니다. 반면 Responses는 지원합니다. 최신 플래그십 모델을 기반으로 에이전트를 구축하는 경우, 이는 단순한 기능 부재가 아니라 정확성(correctness)의 문제입니다.
- ***추론 요약(Reasoning summaries) 및 서버 실행 도구(Server-executed tools).*** 웹 검색, 파일 검색, 코드 인터프리터, 원격 MCP 및 이미지 생성이 OpenAI의 자체 요청 내부에서 실행되며, 추론 요약은 숨겨지지 않고 반환됩니다.

::: warning
`OpenAiResponsesChatModel`은 ***무상태(stateless)***입니다.
모든 호출은 전체 `Prompt`를 전송하며, OpenAI에 대화 내용을 기억하도록 요청하지 않습니다.
여기서 "Responses API"는 "OpenAI가 스레드를 대신 저장해 준다"는 의미가 아닙니다. 자세한 내용은 [무상태성(Statelessness)](#statelessness)을 참고하세요.
:::

::: warning
아직 메시지 파트(message part)를 영속화하는 대화 메모리 저장소(chat memory repository)가 없으므로, `InMemoryChatMemoryRepository`만이 (추론을 포함한) 전체 대화를 보존합니다.
메모리 구현체는 2.1.0-M2에서 지원될 예정입니다.

연속성이 끊어지더라도 대화는 계속 작동하며 답변도 여전히 정확합니다. 단지 모델이 매 턴마다 처음부터 다시 추론할 뿐입니다.
단일 도구 루프(tool loop) 내에서는 대화 메모리가 루프 외부에 위치하므로 연속성이 항상 보존됩니다.
:::

## 사전 요구 사항 {#_prerequisites}

[OpenAI Chat](./openai-chat.md)과 동일합니다. `spring.ai.openai.api-key`를 통한 API 키 설정과 클래스패스에 `spring-ai-starter-model-openai` 스타터가 필요합니다.

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

## 엔드포인트 선택 {#_selecting_the_endpoint}

OpenAI는 Spring AI의 기본 챗 프로바이더이며, `ChatClient` 자동 구성(auto-configuration)은 정확히 하나의 `ChatModel` 빈을 필요로 하므로 두 OpenAI 엔드포인트는 둘 다 구성되는 것이 아니라 상호 배타적입니다.
어떤 엔드포인트를 사용할지는 하나의 프로퍼티로 지정합니다:

```properties
# chat-completions (기본값) | responses
spring.ai.openai.chat.api=responses
```

`responses`로 설정하면 자동 구성이 단일 `OpenAiResponsesChatModel` 빈을 생성하고 `OpenAiChatModel` 빈은 생성하지 않습니다.
연결 설정은 그대로 `spring.ai.openai` 아래에 유지됩니다.

저렴한 분류 작업에는 Chat Completions를, 에이전트에는 Responses를 사용하는 등 두 가지 모두를 꼭 사용해야 한다면, 프로퍼티를 기본값으로 두고 두 번째 모델을 직접 선언하세요:

```java
@Bean
OpenAiResponsesChatModel agentChatModel() {
	return OpenAiResponsesChatModel.builder()
		.options(OpenAiResponsesChatOptions.builder()
			.model("gpt-5-mini")
			.reasoningEffort("medium")
			.build())
		.build();
}
```

두 번째 `ChatModel` 빈이 있으면 `ChatClient` 자동 구성이 모호해지므로, 하나에 `@Primary`를 붙이거나 `ChatClient` 인스턴스를 명시적으로 빌드해야 합니다.

## 챗 프로퍼티 {#_chat_properties}

모델 설정에는 `spring.ai.openai.responses` 접두사를 사용합니다.

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| spring.ai.openai.responses.model | 사용할 모델. | gpt-5-mini |
| spring.ai.openai.responses.max-output-tokens | 생성 토큰의 상한선(추론 토큰 포함). | - |
| spring.ai.openai.responses.temperature | 샘플링 온도(temperature). | - |
| spring.ai.openai.responses.top-p | 핵 샘플링(Nucleus sampling). | - |
| spring.ai.openai.responses.reasoning-effort | `none`, `minimal`, `low`, `medium` 또는 `high`. | - |
| spring.ai.openai.responses.reasoning-summary | `auto`, `concise` 또는 `detailed`. | - |
| spring.ai.openai.responses.verbosity | `low`, `medium` 또는 `high`. | - |
| spring.ai.openai.responses.strict | 도구 스키마를 strict 모드로 보낼지 여부. | false |
| spring.ai.openai.responses.parallel-tool-calls | 모델이 한 번에 여러 도구를 요청할 수 있는지 여부. | - |
| spring.ai.openai.responses.max-tool-calls | 한 응답 내 도구 호출 수의 상한선. | - |
| spring.ai.openai.responses.tool-choice | `auto`, `none`, `required` 또는 함수나 호스팅 도구 타입을 지정하는 JSON 객체. | - |
| spring.ai.openai.responses.include | 추가 응답 필드 (예: `web_search_call.results`). | - |
| spring.ai.openai.responses.truncation | 컨텍스트 초과 시 항목을 버리는 `auto`, 실패 처리하는 `disabled`. | - |
| spring.ai.openai.responses.service-tier | 처리 티어(Processing tier). | - |
| spring.ai.openai.responses.prompt-cache-key | 프롬프트 캐싱용 캐시 키. | - |
| spring.ai.openai.responses.safety-identifier | 식별 불가능한 안정적인 최종 사용자 ID. | - |
| spring.ai.openai.responses.metadata | 응답에 첨부할 임의의 키/값 쌍. | - |
| spring.ai.openai.responses.extra-body | 추가 요청 본문 프로퍼티. | - |
| spring.ai.openai.responses.hosted-tools.web-search.enabled | 서버 측 웹 검색 활성화. | false |
| spring.ai.openai.responses.hosted-tools.web-search.search-context-size | `low`, `medium` 또는 `high`. | - |
| spring.ai.openai.responses.hosted-tools.web-search.allowed-domains | 결과를 지정한 도메인으로 제한. | - |
| spring.ai.openai.responses.hosted-tools.file-search.vector-store-ids | 검색할 벡터 스토어. 하나라도 설정하면 도구가 활성화됩니다. | - |
| spring.ai.openai.responses.hosted-tools.file-search.max-num-results | 최대 결과 수. | - |
| spring.ai.openai.responses.hosted-tools.code-interpreter.enabled | 서버 측 Python 실행 활성화. | false |
| spring.ai.openai.responses.hosted-tools.image-generation.enabled | 서버 측 이미지 생성 활성화. | false |

연결 프로퍼티(`api-key`, `base-url`, `timeout`, `max-retries`, `proxy`, `custom-headers`, Microsoft Foundry 및 GitHub Models 플래그)는 `spring.ai.openai` 아래에서 다른 OpenAI 모델들과 공유되며, `spring.ai.openai.responses` 아래에서 모델별로 재정의(override)할 수 있습니다.

이 모든 설정은 `OpenAiResponsesChatOptions`를 통해 요청별로 설정할 수도 있습니다:

```java
ChatResponse response = chatModel.call(new Prompt("Plan a two-day trip to Rome.",
		OpenAiResponsesChatOptions.builder()
			.model("gpt-5-mini")
			.reasoningEffort("medium")
			.reasoningSummary("auto")
			.maxOutputTokens(1024)
			.build()));
```

## 무상태성 {#statelessness}

Spring AI는 현재 Responses API의 무상태(stateless) 모드만 구현하고 있습니다.

따라서 모든 요청에 `store: false`가 전송되며, 이는 설정으로 변경할 수 없습니다.
이는 단순한 선호도가 아닌 정확성을 위한 것이며, 두 가지 이유가 있습니다:

- OpenAI가 보관할 내용이 없습니다. 대화는 `Prompt`에 존재하며, `previous_response_id`와 서버 측 대화 모두 지원되지 않으므로, 저장된 응답은 아무도 읽지 않는 복사본에 불과합니다.
- 추론 재생(reasoning replay)이 정상적으로 작동하게 만드는 요소입니다. `store: true`일 경우 OpenAI는 `previous_response_id`가 참조할 수 있도록 추론을 서버 측에 보관하고 다시 전달할 추론 내용을 반환하지 않기 때문에, `include: ["reasoning.encrypted_content"]`가 아무것도 반환하지 않아 연속성이 알아차리지 못하게 손실됩니다.

따라서 응답은 Spring AI를 대신하여 OpenAI에 보관되지 않습니다. 단, 요청 자체에 대해서는 조직의 데이터 보존(data-retention) 정책이 계속 적용됩니다.

## 어시스턴트 턴의 무손실 재생 {#lossless-replay}

추론 모델은 사고 과정(chain of thought)을 사용자가 읽을 수 없는 ***불투명한 암호화된 블롭(opaque encrypted blob)*** 형태로 반환합니다.
도구 호출이나 후속 턴 전반에 걸쳐 모델의 사고 흐름을 유지하려면, 다음 요청 시 해당 블롭을 정확히 그대로 다시 전달해야 합니다.
이를 누락해도 오류가 발생하지는 않지만, 답변 품질이 저하되고 토큰이 더 많이 소모되며 작업이 반복됩니다.

따라서 전체 어시스턴트 턴은 단일 메시지가 아니라 타입이 지정된 항목들의 트랜스크립트(transcript)입니다. 즉, 추론 항목, 그로 인해 생성된 함수 호출, 텍스트 메시지 순으로 구성됩니다.
이 트랜스크립트는 어시스턴트 메시지의 순서가 지정된 `List<MessagePart>`이며 각 항목당 하나의 파트를 가집니다. 따라서 교차 배치된 순서가 유지되고 암호화된 블롭이 원래 속한 추론과 함께 전달됩니다:

| 출력 항목(Output item) | 메시지 파트(Message part) |
| --- | --- |
| `reasoning` | `payload()`가 `OpaquePayload("openai.responses", "encrypted_content", <blob>)`인 `ReasoningPart` |
| `message` | `TextPart` |
| `function_call` | `ToolCall.id()`가 `call_id`인 `ToolCallPart` |
| 결과가 포함된 `image_generation_call` | `MediaPart`, `getMedia()`를 통해서도 확인 가능 |
| SDK에서 아직 모델링하지 않은 항목 타입을 포함한 그 외 모든 것 | 항목을 그대로 담고 있는 `UnknownPart` |

다음 요청 시 각 파트는 파트 순서대로 원래 항목으로 다시 변환됩니다.
항목 ID, 항목 상태, 어시스턴트 메시지 `phase`는 파트의 `attributes()`에 함께 포함되어 전달되는데, 이들이 없으면 항목을 다시 구성할 수 없기 때문입니다.

두 가지는 의도적으로 재생되지 않습니다. 이전 어시스턴트 턴의 인용 `annotations`는 생성 메타데이터에서 계속 읽을 수 있지만 모델에는 쓸모가 없으며, 생성된 미디어의 경우 API에 대응하는 입력 항목이 없습니다.

추론 파트는 페이로드가 이 프로바이더에서 온 경우에만 재생되며, 이는 `ReasoningPart.replayableTo("openai.responses")`로 확인할 수 있습니다.
Responses API는 자체 암호화된 콘텐츠가 없는 추론을 거부하므로, Anthropic이나 Bedrock에서 생성된 추론 파트나 전달 과정에서 페이로드가 유실된 파트는 전송 후 거부당하는 대신 `DEBUG` 로그와 함께 건너뜁니다.
턴은 계속 진행되며, 모델은 단순히 처음부터 다시 추론합니다.

## 도구 호출 {#_tool_calling}

애플리케이션 측 도구는 `ToolCallingAdvisor`를 통해 `OpenAiChatModel`과 완전히 동일하게 작동합니다.
모델 자체는 자체 도구 루프를 실행하지 않습니다.

```java
String answer = ChatClient.create(chatModel)
	.prompt()
	.advisors(ToolCallingAdvisor.builder().build())
	.tools(new WeatherTools())
	.user("What is the weather in Paris?")
	.call()
	.content();
```

이 엔드포인트에는 두 가지 고유한 동작이 있습니다:

- `strict`를 설정하지 않는 한 ***도구 스키마는 non-strict로 전송됩니다***. 플래그를 생략하면 Responses API가 strict 모드를 시도하지만, Spring AI가 생성한 스키마가 이를 만족하지 못하는 경우가 많으므로, 이를 명시적으로 전송하여 두 OpenAI 모델 간에 도구가 동일하게 동작하도록 유지합니다.
- ***서버 실행 도구는 절대로 도구 호출로 표시되지 않습니다.*** 대신 생성 메타데이터의 `openai.responses.hosted_tool_calls` 키 아래에 보고되므로, `ToolCallingAdvisor`가 `web_search`라는 이름의 로컬 콜백을 찾는 일이 발생하지 않습니다.

## 서버 실행 도구 {#_server_executed_tools}

이는 OpenAI 요청 내부에서 실행되므로 애플리케이션에서 별도로 실행할 작업이 없습니다.

```java
var options = OpenAiResponsesChatOptions.builder()
	.model("gpt-5-mini")
	.hostedTools(
			new HostedTool.WebSearch("high", List.of("spring.io")),
			HostedTool.FileSearch.of("vs_abc123"),
			HostedTool.CodeInterpreter.of(),
			HostedTool.Mcp.of("my-server", "https://mcp.example.com"),
			HostedTool.ImageGeneration.of())
	.build();
```

`HostedTool.Raw`는 Spring AI가 타입으로 구현하기 전에 OpenAI가 출시한 도구를 사용할 수 있는 탈출구(escape hatch)입니다:

```java
new HostedTool.Raw(Map.of("type", "local_shell"))
```

웹 및 파일 검색의 인용(citation)은 생성 메타데이터의 `annotations` 키 아래에 위치합니다.
생성된 이미지는 해당 항목이 보고하는 `output_format`으로 라벨이 지정되어 어시스턴트 메시지의 `Media`로 전달됩니다.

MCP 승인 왕복(approval round-trip)은 구현되지 않았으므로, `HostedTool.Mcp`는 생성 시 `requireApproval = "always"` 설정을 거부합니다. `mcp_approval_request`가 발생하면 도구가 실행되지 않고 턴이 종료되기 때문입니다. `never`를 사용하세요.

## 추론 {#_reasoning}

```java
var options = OpenAiResponsesChatOptions.builder()
	.model("gpt-5-mini")
	.reasoningEffort("medium")
	.reasoningSummary("auto")
	.build();

ChatResponse response = chatModel.call(new Prompt("...", options));
String summary = response.getResult().getMetadata().get(OpenAiResponsesMetadata.REASONING_CONTENT);
```

OpenAI는 원시 추론 텍스트를 절대 반환하지 않으며, 오직 요약과 암호화된 블롭만 반환합니다.
추론 토큰 수는 네이티브 사용량 객체인 `response.getMetadata().getUsage().getNativeUsage()`를 통해 확인할 수 있습니다.

Spring AI는 요청에 항상 `include: ["reasoning.encrypted_content"]`를 추가합니다.
이는 이 모델에 적용된 단 두 개의 프레임워크 수준 기본값 중 하나이며, 정확성을 위해 존재합니다. 블롭이 반환되지 않으면 추론 턴을 재생하는 것이 단순히 품질이 저하되는 수준이 아니라 아예 불가능해지기 때문입니다.
다른 하나는 앞에서 설명한 non-strict 도구 스키마입니다.

## 구조화된 출력 {#_structured_output}

`ChatClient.entity()`는 동일하게 작동합니다.
내부적으로 `response_format`은 `text.format`으로 변환됩니다.

```java
ActorFilms films = ChatClient.create(chatModel)
	.prompt("Generate the filmography for a random actor.")
	.call()
	.entity(ActorFilms.class);
```

## 멀티모달 입력 {#_multimodal_input}

이미지(URL 또는 바이트 방식) 및 PDF가 지원됩니다.

```java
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

오디오 입력 및 출력은 이 엔드포인트에서 지원되지 않으며 명확한 메시지와 함께 거부됩니다. 오디오 작업에는 `OpenAiChatModel`을 사용하세요.

## 턴 트랜스크립트에 대한 타입화된 접근 {#_typed_access_to_the_turn_transcript}

평탄화된(flattened) 메시지 대신 트랜스크립트가 필요한 경우, 파트를 읽으면 됩니다:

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

`getReasoning()`, `getToolCalls()`, `getMedia()`, `getText()`는 동일한 리스트에 대한 뷰(view)이므로 기존의 친숙한 접근자 메서드를 계속 사용할 수 있습니다.
OpenAI 전용 `AssistantMessage` 하위 클래스는 존재하지 않습니다. 파트들은 특정 프로바이더에 종속되지 않으며(provider-neutral), 이 덕분에 스트리밍 집계 후나 대화 메모리 왕복 후에도 재생 기능이 계속 작동할 수 있습니다.

## 메타데이터 레퍼런스 {#metadata-reference}

어시스턴트 메시지는 메타데이터를 포함하지 않습니다.
턴이 파트 외에 보고하는 모든 내용은 메시지가 아닌 단일 응답을 설명하므로 생성 및 응답 메타데이터에 위치합니다. 메시지 메타데이터는 일부 대화 메모리 저장소에서는 영속화되지만 다른 곳에서는 버려지기 때문에 중요한 정보를 담기에는 부적절합니다.
이는 메시지에 `id`, `role`, `finishReason`, `refusal`, `annotations`, `reasoningContent`를 발행하는 `OpenAiChatModel`과 다른 점입니다.
아래 키들은 적용 가능한 경우 해당 이름을 유지하므로, 빈을 교체하더라도 값을 읽는 위치만 변경하면 됩니다.

생성 메타데이터에서는 `response.getResult().getMetadata()`로 읽습니다:

| 키 | 의미 |
| --- | --- |
| `getFinishReason()` | 키가 아닌 타입화된 접근자를 통해 제공되는 `STOP`, `TOOL_CALLS`, `LENGTH` 또는 `CONTENT_FILTER` |
| `openai.responses.status` | `completed`, `incomplete`, `failed`, … |
| `openai.responses.incomplete_reason` | `max_output_tokens` 또는 `content_filter` |
| `openai.responses.hosted_tool_calls` | `{type, id, status}` 엔트리 형태의 서버 실행 도구 호출 |
| `refusal` | 모델의 거부(refusal) 텍스트 또는 빈 문자열 |
| `annotations` | 생성된 텍스트에 첨부된 인용 |
| `reasoningContent` | 추론 항목당 한 줄씩 표시되는 추론 요약 |

`reasoningContent`는 평탄화된 뷰(flattened view)이며, `OpenAiChatModel` 및 DeepSeek이 사용하는 키 아래에 발행됩니다.
신뢰할 수 있는 원본 형태는 `ReasoningPart`로, 각 추론 항목을 개별적으로 유지하고 해당 항목이 정당화한 도구 호출 사이의 위치를 지키며, 재생에 필요한 암호화된 콘텐츠를 포함합니다.

`openai.responses.hosted_tool_calls`는 단일 요청 내의 활동을 요약한 것이므로 다음 턴에서 재생할 것이 없습니다. 각 항목의 신뢰할 수 있는 원본 사본은 항목을 그대로 담고 있는 매핑된 `UnknownPart`입니다.

`annotations` 키는 `OpenAiChatModel`과 이름만 일치합니다.
이 모델은 `List<Map<String, Object>>`를 발행하는 반면, `OpenAiChatModel`은 OpenAI SDK 자체의 annotation 객체를 발행합니다.
엔트리를 캐스팅하는 코드가 있다면 빈을 교체할 때 수정이 필요합니다.

응답 메타데이터에서는 `response.getMetadata()`로 읽습니다:

| 키 | 의미 |
| --- | --- |
| `getId()` | 타입화된 접근자를 통해 제공되는 응답의 `resp_…` ID |
| `openai.responses.created_at` | 에포크(epoch) 이후 초 단위 응답 생성 시간 |
| `openai.responses.status` | `completed`, `incomplete`, `failed`, … |
| `openai.responses.incomplete_reason` | `max_output_tokens` 또는 `content_filter` |

스트리밍 집계(streaming aggregation) 시 `response.getMetadata()`는 고정된 필드 집합으로부터 재구성되므로, `openai.responses.*` 키는 각 스트리밍 청크에는 존재하지만 집계된 응답에는 존재하지 않는다는 점에 유의하세요.
`getId()`, `getModel()`, `getUsage()`는 집계 후에도 유지됩니다.

종료 이유(Finish reasons):
`STOP`, `TOOL_CALLS`, `LENGTH`(`max_output_tokens`로 인해 불완전함), `CONTENT_FILTER`.
`failed` 응답은 빈 답변을 반환하는 대신 `OpenAiResponsesException`을 발생시킵니다.

## 제약 사항 {#_limitations}

| 항목 | 동작 |
| --- | --- |
| `n`, stop sequences, frequency 및 presence penalties, `seed`, `logit_bias`, `topK` | Responses에 해당하는 기능 없음. 옵션당 한 번 경고가 발생하며 무시됨. |
| Audio in 및 out | 엔드포인트에서 지원하지 않음. 명확한 메시지와 함께 거부됨. |
| 서버 측 대화 상태 (Server-side conversation state) | 구현되지 않음. [무상태성(Statelessness)](#statelessness) 참고. |
| `store` | 저장된 응답은 재생할 추론을 반환하지 않으므로 항상 `false`로 전송되며 설정 불가능. [무상태성(Statelessness)](#statelessness) 참고. |
| 백그라운드 실행, 컨텍스트 압축, MCP 승인, WebSocket 모드 | 구현되지 않음. |
| 저장소 기반 대화 메모리와의 추론 연속성 | 아직 메시지 파트를 영속화하는 저장소가 없으므로 유실됨. `InMemoryChatMemoryRepository` 및 도구 루프 내에서는 보존됨. [무손실 재생(Lossless replay)](#lossless-replay) 참고. |
| OpenAI 호환 백엔드 (vLLM, Ollama, LiteLLM, 게이트웨이) | `/v1/chat/completions`는 자주 구현하지만 `/v1/responses`는 구현하지 않는 경우가 많음. 이러한 이유로 Chat Completions가 기본값으로 유지됨. |
| GitHub Models | GitHub Models는 Responses API를 지원하지 않음 |

## Chat Completions에서 마이그레이션 {#_migrating_from_chat_completions}

1. `spring.ai.openai.chat.api=responses`로 설정합니다.
2. 옵션 프로퍼티를 `spring.ai.openai.chat.**`에서 `spring.ai.openai.responses.**`로 이동합니다. 대부분의 이름은 그대로 유지됩니다. `max-tokens`는 `max-output-tokens`가 되며, `response-format`/`verbosity`는 사용자 관점에서 동일합니다.
3. `n`, stop-sequence, penalty, `seed`, `logit_bias` 설정은 여기서 무시되므로 제거합니다.
4. 어시스턴트 메시지의 메타데이터에서 `id`, `role`, `finishReason`, `refusal`, `annotations`, `reasoningContent`를 읽는 코드가 있다면 모두 `response.getResult().getMetadata()`로 이동합니다. 이 모델은 메시지에 아무것도 발행하지 않습니다. 자세한 내용은 [메타데이터 레퍼런스(Metadata reference)](#metadata-reference)를 참고하세요.
5. 턴 전반에 걸친 추론 연속성에 의존하는 경우 [무손실 재생(Lossless replay)](#lossless-replay)의 표를 대조하여 대화 메모리 저장소를 확인하세요. 현재는 `InMemoryChatMemoryRepository`만 연속성을 보존합니다.
6. `store` 설정을 제거합니다. 이 엔드포인트는 항상 `store=false`를 전송합니다. Chat Completions의 출력을 OpenAI가 보관하는 방식에 의존했다면 여기서는 더 이상 동작하지 않습니다.
7. 요청 시점의 `OpenAiChatOptions`를 `OpenAiResponsesChatOptions`로 교체합니다. `OpenAiChatOptions` 빌더는 다른 프로바이더의 옵션과 마찬가지로 이 모델에 병합됩니다. 즉, `model`, `temperature`, `top-p`, `max-tokens` 및 도구는 이전되지만 `reasoningEffort`, `responseFormat`, `toolChoice`와 같은 OpenAI 전용 설정은 이전되지 않습니다.
8. `ChatClient` 코드, 어드바이저(advisors), `.tools()`, `.entity()`는 변경할 필요가 없습니다.