# OpenAI-Compatible Endpoints

vLLM, Ollama 등과 같은 OpenAI 호환 추론 서버는 OpenAI의 표준 API에 정의된 것 외에도 추가 매개변수를 지원하는 경우가 많습니다.
예를 들어, 이러한 서버는 공식 OpenAI API가 인식하지 못하는 `top_k`, `repetition_penalty` 또는 기타 샘플링 제어 매개변수를 수락할 수 있습니다.

`extraBody` 옵션을 사용하면 이러한 서버에 임의의 매개변수를 전달할 수 있습니다.
`extraBody`에 제공된 모든 키-값 쌍은 JSON 요청의 최상위 레벨에 포함되므로, Spring AI의 OpenAI 클라이언트를 사용하면서도 서버 고유의 기능을 활용할 수 있습니다.

::: warning
`extraBody` 매개변수는 공식 OpenAI API가 아닌 OpenAI 호환 서버와 함께 사용하도록 고안되었습니다.
공식 OpenAI API는 엄격한 유효성 검사를 적용하므로, 인식할 수 없는 필드가 발견되면 HTTP 400 에러(`"Unknown parameter: 'extra_body'"`)를 반환합니다.

공식 OpenAI API와 통신하는 경우, `extraBody` 매개변수를 ***절대로*** 채워서는 안 됩니다.

또한 직렬화 중에 `extraBody` Map이 의도적으로 JSON 요청의 최상위 레벨로 평탄화(flatten)된다는 점에 유의하세요.
따라서 `extraBody(Map.of("custom_flag", true))`를 설정하면 공식 SDK의 동작과 일치하게 JSON 페이로드의 루트에 `{"custom_flag": true}`가 생성됩니다.
:::

## Configuration with Properties {#_configuration_with_properties}

Spring Boot 프로퍼티를 사용하여 추가 매개변수를 구성할 수 있습니다.
`spring.ai.openai.chat.extra-body` 하위의 각 프로퍼티는 요청의 최상위 매개변수가 됩니다.

```properties
spring.ai.openai.base-url=http://localhost:8000/v1
spring.ai.openai.chat.model=meta-llama/Llama-3-8B-Instruct
spring.ai.openai.chat.temperature=0.7
spring.ai.openai.chat.extra-body.top_k=50
spring.ai.openai.chat.extra-body.repetition_penalty=1.1
```

이 구성은 다음과 같은 JSON 요청을 생성합니다.

```json
{
  "model": "meta-llama/Llama-3-8B-Instruct",
  "temperature": 0.7,
  "top_k": 50,
  "repetition_penalty": 1.1,
  "messages": [...]
}
```

## Runtime Configuration with Builder {#_runtime_configuration_with_builder}

옵션 빌더를 사용하여 런타임에 추가 매개변수를 지정할 수도 있습니다.

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Tell me a creative story",
        OpenAiChatOptions.builder()
            .model("meta-llama/Llama-3-8B-Instruct")
            .temperature(0.7)
            .extraBody(Map.of(
                "top_k", 50,
                "repetition_penalty", 1.1,
                "frequency_penalty", 0.5
            ))
            .build()
    ));
```

## Example: vLLM Server {#_example_vllm_server}

Llama 모델을 사용하여 vLLM을 실행할 때 vLLM 전용 샘플링 매개변수를 사용할 수 있습니다.

```properties
spring.ai.openai.base-url=http://localhost:8000/v1
spring.ai.openai.chat.model=meta-llama/Llama-3-70B-Instruct
spring.ai.openai.chat.extra-body.top_k=40
spring.ai.openai.chat.extra-body.top_p=0.95
spring.ai.openai.chat.extra-body.repetition_penalty=1.05
spring.ai.openai.chat.extra-body.min_p=0.05
```

지원되는 전체 샘플링 매개변수 목록은 [vLLM 문서](https://docs.vllm.ai/en/latest/)를 참조하세요.

## Example: Ollama Server {#_example_ollama_server}

OpenAI 호환 엔드포인트를 통해 Ollama를 사용할 때 Ollama 전용 매개변수를 전달할 수 있습니다.

```java
OpenAiChatOptions options = OpenAiChatOptions.builder()
    .model("llama3.2")
    .extraBody(Map.of(
        "num_predict", 100,
        "top_k", 40,
        "repeat_penalty", 1.1
    ))
    .build();

ChatResponse response = chatModel.call(new Prompt("Generate text", options));
```

사용 가능한 매개변수는 [Ollama API 문서](https://github.com/ollama/ollama/blob/main/docs/api.md)를 참조하세요.

::: info
`extraBody` 매개변수는 모든 `Map<String, Object>`를 수락하므로 대상 서버가 지원하는 매개변수를 무엇이든 전달할 수 있습니다.
Spring AI는 이러한 매개변수의 유효성을 검사하지 않으며, 서버로 직접 전달합니다.
이 설계는 다양한 OpenAI 호환 구현체와 작업할 때 최대한의 유연성을 제공합니다.
:::

## Reasoning Content from Reasoning Models {#_reasoning_content_from_reasoning_models}

추론 모델(Reasoning Model)을 지원하는 일부 OpenAI 호환 서버(예: DeepSeek R1, 추론 파서를 갖춘 vLLM)는 API 응답의 `reasoning_content` 필드를 통해 모델의 내부 생각의 사슬(Chain of Thought)을 노출합니다.
이 필드에는 모델이 최종 답변에 도달하기 위해 사용한 단계별 추론 과정이 포함되어 있습니다.

Spring AI는 이 필드를 `AssistantMessage`의 `ReasoningPart`로 매핑하며, `getReasoning()`을 통해 접근할 수 있습니다.
동일한 텍스트가 `AssistantMessage` 메타데이터의 `reasoningContent` 키에도 기록됩니다.
해당 메타데이터 키는 deprecated되었으며 향후 릴리스에서 제거될 예정이므로, 새로운 코드에서는 파트(part)를 읽어야 합니다.

::: warning
***`reasoning_content` 가용성에 대한 중요한 차이점:***

- ***OpenAI 호환 서버*** (DeepSeek, vLLM): Chat Completions API 응답에 `reasoning_content` 노출 ✅
- ***공식 OpenAI 모델*** (GPT-5 및 GPT-6 모델): Chat Completions API 응답에 추론 텍스트를 노출하지 ***않음*** ❌

공식 OpenAI 추론 모델은 Chat Completions API를 사용할 때 생각의 사슬(Chain-of-thought) 콘텐츠를 숨깁니다.
사용량 통계에서 `reasoning_tokens` 개수만 노출할 뿐입니다.
공식 OpenAI 모델에서 추론 요약을 가져오려면 [`OpenAiResponsesChatModel`](../openai/responses.md)을 통해 OpenAI의 Responses API를 사용하세요.
해당 엔드포인트는 GPT-5.4 이상에서 도구 호출과 함께 추론을 지원하는 유일한 엔드포인트이기도 합니다.

***대체(Fallback) 동작:*** 서버에서 `reasoning_content`를 제공하지 않는 경우(예: 공식 OpenAI Chat Completions), `getReasoning()`은 비어 있으며 deprecated된 `reasoningContent` 메타데이터 필드는 빈 문자열이 됩니다.
:::

### Accessing Reasoning Content {#_accessing_reasoning_content}

호환되는 서버를 사용하는 경우 메시지 파트에서 추론 콘텐츠에 접근할 수 있습니다.

***ChatModel을 직접 사용하는 경우:***

```java
// DeepSeek R1 또는 추론 모델이 있는 vLLM을 사용하도록 구성
ChatResponse response = chatModel.call(
    new Prompt("Which number is larger: 9.11 or 9.8?")
);

// 어시스턴트 메시지 가져오기
AssistantMessage message = response.getResult().getOutput();

// 파트에서 추론 콘텐츠에 접근
for (ReasoningPart reasoning : message.getReasoning()) {
    System.out.println("Model's reasoning process:");
    System.out.println(reasoning.text());
}

// 최종 답변은 일반 텍스트에 포함되어 있음
System.out.println("\nFinal answer:");
System.out.println(message.getText());
```

***ChatClient를 사용하는 경우:***

```java
ChatClient chatClient = ChatClient.create(chatModel);

String result = chatClient.prompt()
    .user("Which number is larger: 9.11 or 9.8?")
    .call()
    .chatResponse()
    .getResult()
    .getOutput()
    .getText();

// ChatClient로 추론 콘텐츠에 접근하려면 전체 응답을 조회
ChatResponse response = chatClient.prompt()
    .user("Which number is larger: 9.11 or 9.8?")
    .call()
    .chatResponse();

AssistantMessage message = response.getResult().getOutput();
List<ReasoningPart> reasoning = message.getReasoning();
```

어시스턴트 메시지가 이후 요청의 히스토리에 포함될 때, 그 추론 파트는 `reasoning_content`로 다시 전송됩니다. 이는 DeepSeek가 씽킹 모드(Thinking Mode)의 어시스턴트 도구 호출 메시지에 필수로 요구하는 사항입니다.

### Streaming Reasoning Content {#_streaming_reasoning_content}

스트리밍 시 각 청크(chunk)는 추론 델타를 부분적인 `ReasoningPart`로, 텍스트 델타를 부분적인 `TextPart`로 전달하므로 도착하는 대로 덧붙일 수 있습니다.

```java
Flux<ChatResponse> responseFlux = chatModel.stream(
    new Prompt("Solve this logic puzzle...")
);

StringBuilder reasoning = new StringBuilder();
StringBuilder answer = new StringBuilder();

responseFlux.subscribe(chunk -> {
    AssistantMessage message = chunk.getResult().getOutput();

    // 추론 델타 누적
    for (ReasoningPart part : message.getReasoning()) {
        reasoning.append(part.text());
    }

    // 최종 답변 누적
    answer.append(message.getText());
});
```

`ChatClient` 또는 `MessageAggregator`에 의해 생성된 집계 응답에는 완전한 `ReasoningPart` 뒤에 완전한 `TextPart`가 포함됩니다.

::: info
스트리밍된 청크의 deprecated된 `reasoningContent` 메타데이터 키는 델타가 아니라 지금까지 누적된 추론을 보유하므로 이를 이어 붙여서는 안 됩니다.
마지막 값 우선(last-wins) 메타데이터 집계를 통해 여전히 전체 텍스트를 얻을 수 있도록 한 릴리스 동안 유지됩니다.
:::

### Example: DeepSeek R1 {#_example_deepseek_r1}

DeepSeek R1은 내부 추론 과정을 노출하는 추론 모델입니다.

```properties
spring.ai.openai.api-key=${DEEPSEEK_API_KEY}
spring.ai.openai.base-url=https://api.deepseek.com
spring.ai.openai.chat.model=deepseek-reasoner
```

DeepSeek R1에 요청을 보내면 응답에는 추론 콘텐츠(모델의 사고 과정)와 최종 답변이 모두 포함됩니다.

추론 모델에 대한 자세한 내용은 [DeepSeek API 문서](https://api-docs.deepseek.com/guides/reasoning_model)를 참조하세요.

### Example: vLLM with Reasoning Parser {#_example_vllm_with_reasoning_parser}

vLLM은 추론 파서(Reasoning Parser)를 구성하면 추론 모델을 지원합니다.

```bash
vllm serve deepseek-ai/DeepSeek-R1-Distill-Qwen-1.5B \
    --enable-reasoning \
    --reasoning-parser deepseek_r1
```

```properties
spring.ai.openai.base-url=http://localhost:8000/v1
spring.ai.openai.chat.model=deepseek-ai/DeepSeek-R1-Distill-Qwen-1.5B
```

지원되는 추론 모델 및 파서에 대한 내용은 [vLLM 추론 출력 문서](https://docs.vllm.ai/en/latest/features/reasoning_outputs.html)를 참조하세요.

::: info
`reasoning_content`의 사용 가능 여부는 전적으로 사용 중인 추론 서버에 따라 달라집니다.
추론 기능이 있는 모델을 사용하는 경우에도 모든 OpenAI 호환 서버가 추론 콘텐츠를 노출하는 것은 아닙니다.
응답에서 어떤 필드를 사용할 수 있는지 파악하려면 항상 서버의 API 문서를 참조하세요.
:::

### Replaying Reasoning Content in Multi-Turn Conversations {#replay-reasoning-content}

추론을 포함하는 어시스턴트 메시지가 후속 요청에 포함될 때, Spring AI는 해당 추론을 다음 요청의 `reasoning_content` 속성으로 재생(replay)합니다(어떤 추론 파트가 재생되는지는 [Message Parts](../openai/chat.md#message-parts)를 참조하세요).
DeepSeek의 씽킹 모드와 같은 일부 OpenAI 호환 추론 엔드포인트는 이 속성을 필수로 요구하며, 누락될 경우 HTTP 400을 반환합니다.
반면 Groq과 같은 다른 엔드포인트는 이 속성을 완전히 거부합니다.

`spring.ai.openai.chat.replay-reasoning-content`(또는 `OpenAiChatOptions.replayReasoningContent`)를 사용하여 이 동작을 제어할 수 있습니다.
설정하지 않은 경우(기본값) 콘텐츠가 존재할 때마다 재생됩니다.
재생을 억제하려면 `false`로 설정하세요.

```properties
# 추론 콘텐츠 재생 비활성화 (예: Groq용)
spring.ai.openai.chat.replay-reasoning-content=false
```

또는 옵션을 통해 요청별로 설정할 수도 있습니다.

```java
OpenAiChatOptions options = OpenAiChatOptions.builder()
    .replayReasoningContent(false)
    .build();

ChatResponse response = chatModel.call(new Prompt(messages, options));
```

## Tool Call Additional Properties for OpenAI-Compatible Providers {#tool-call-additional-properties}

일부 OpenAI 호환 제공자는 응답의 도구 호출(Tool-call) 객체에 추가 필드를 첨부합니다.
대표적인 예로 멀티턴 도구 호출에 필수적인 `thought_signature` 필드를 반환하는 Google Gemini의 OpenAI 호환 엔드포인트가 있습니다.

```json
{
  "tool_calls": [
    {
      "id": "call_1",
      "type": "function",
      "function": { "name": "get_weather", "arguments": "{\"location\":\"Seoul\"}" },
      "extra_content": { "google": { "thought_signature": "..." } }
    }
  ]
}
```

후속 요청에 이러한 제공자 고유의 필드가 없으면 일부 모델은 도구 호출 히스토리를 거부합니다.

Spring AI는 제공자 응답의 도구 호출 객체에 존재하는 모든 추가 필드를 자동으로 캡처하고, 어시스턴트 메시지가 후속 요청에 포함될 때 이를 그대로 다시 전송(replay)합니다.
블로킹 및 스트리밍 플로우 모두에서 투명하게 동작하므로 별도의 구성이 필요하지 않습니다.

추가 필드는 공급자가 `OpenAiChatModel.CHAT_COMPLETIONS_PROVIDER`이고 종류가 `OpenAiChatModel.PAYLOAD_TOOL_CALL_ADDITIONAL_PROPERTIES`인 해당 `ToolCallPart`의 `OpaquePayload`에 JSON 객체 문자열로 저장되므로, 메시지 파트와 함께 유지됩니다.

```java
AssistantMessage message = response.getResult().getOutput();
for (MessagePart part : message.getParts()) {
    if (part instanceof ToolCallPart toolCallPart && toolCallPart.payload() != null
            && OpenAiChatModel.CHAT_COMPLETIONS_PROVIDER.equals(toolCallPart.payload().provider())) {
        String extraFields = toolCallPart.payload().data(); // {"extra_content":{"google":{...}}}
    }
}
```

한 릴리스 동안 이 값들은 도구 호출 ID에서 동일한 JSON 문자열로의 맵인 `openai.tool_calls.additional_properties` 메시지 메타데이터 키에도 기록됩니다.
이 키는 deprecated되었습니다. 재생 시 파트 페이로드가 먼저 사용되며, 메타데이터 맵은 이전 버전에서 작성된 챗 메모리에서 복원된 경우와 같이 해당 페이로드가 없는 도구 호출 파트에 대해서만 읽힙니다.

::: info
이는 도구 호출 객체 자체의 추가 필드에만 적용됩니다.
중첩된 `function` 객체 내부의 추가 필드는 보존되지 않습니다.
:::