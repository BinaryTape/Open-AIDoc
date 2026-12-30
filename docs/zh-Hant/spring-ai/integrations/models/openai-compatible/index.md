# 與 OpenAI 相容的端點

與 OpenAI 相容的推論伺服器（如 vLLM、Ollama 等）通常支援超出 OpenAI 標準 API 所定義的額外參數。
例如，這些伺服器可能會接受 `top_k`、`repetition_penalty` 或官方 OpenAI API 無法辨識的其他取樣控制參數。

`extraBody` 選項可讓您將任意參數傳遞給這些伺服器。
在 `extraBody` 中提供的任何鍵值對都會包含在 JSON 請求的最頂層，使您能夠在利用 Spring AI 的 OpenAI 用戶端的同時，使用特定於伺服器的功能。

::: warning
`extraBody` 參數旨在與相容 OpenAI 的伺服器搭配使用，而非官方的 OpenAI API。
官方的 OpenAI API 會套用嚴格的驗證，若遇到無法辨識的欄位，將會傳回 HTTP 400 錯誤（`"Unknown parameter: 'extra_body'"`）。

如果您正在與官方 OpenAI API 通訊，您***絕不***應該填入 `extraBody` 參數。

另請注意，`extraBody` Map 在序列化過程中會特意扁平化到 JSON 請求的最頂層。
因此，設定 `extraBody(Map.of("custom_flag", true))` 會在 JSON 負載的根層級產生 `{"custom_flag": true}`，符合官方 SDK 的行為。
:::

## 透過屬性進行設定 {#_configuration_with_properties}

您可以使用 Spring Boot 屬性來設定額外參數。
`spring.ai.openai.chat.extra-body` 下的每個屬性都會成為請求中的最頂層參數：

```properties
spring.ai.openai.base-url=http://localhost:8000/v1
spring.ai.openai.chat.model=meta-llama/Llama-3-8B-Instruct
spring.ai.openai.chat.temperature=0.7
spring.ai.openai.chat.extra-body.top_k=50
spring.ai.openai.chat.extra-body.repetition_penalty=1.1
```

此設定將產生如下的 JSON 請求：

```json
{
  "model": "meta-llama/Llama-3-8B-Instruct",
  "temperature": 0.7,
  "top_k": 50,
  "repetition_penalty": 1.1,
  "messages": [...]
}
```

## 透過 Builder 進行執行階段設定 {#_runtime_configuration_with_builder}

您也可以在執行階段使用選項 Builder 來指定額外參數：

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

## 範例：vLLM 伺服器 {#_example_vllm_server}

當使用 Llama 模型執行 vLLM 時，您可能會想要使用特定於 vLLM 的取樣參數：

```properties
spring.ai.openai.base-url=http://localhost:8000/v1
spring.ai.openai.chat.model=meta-llama/Llama-3-70B-Instruct
spring.ai.openai.chat.extra-body.top_k=40
spring.ai.openai.chat.extra-body.top_p=0.95
spring.ai.openai.chat.extra-body.repetition_penalty=1.05
spring.ai.openai.chat.extra-body.min_p=0.05
```

請參閱 [vLLM 文件](https://docs.vllm.ai/en/latest/)以取得受支援取樣參數的完整清單。

## 範例：Ollama 伺服器 {#_example_ollama_server}

透過與 OpenAI 相容的端點使用 Ollama 時，您可以傳遞特定於 Ollama 的參數：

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

請參閱 [Ollama API 文件](https://github.com/ollama/ollama/blob/main/docs/api.md)以了解可用的參數。

::: info
`extraBody` 參數接受任何 `Map<String, Object>`，讓您能夠傳遞目標伺服器支援的任何參數。
Spring AI 不會驗證這些參數——它們會直接傳遞給伺服器。
此設計為處理各種與 OpenAI 相容的實作提供了最大的靈活性。
:::

## 來自推理模型的推理內容 {#_reasoning_content_from_reasoning_models}

某些支援推理模型的 OpenAI 相容伺服器（例如 DeepSeek R1、帶有推理剖析器的 vLLM）會在 API 回應中透過 `reasoning_content` 欄位公開模型的內部思維鏈（Chain of Thought）。
此欄位包含模型用來得出最終答案的逐步推理過程。

Spring AI 會將此欄位對應至 `AssistantMessage` 的 `ReasoningPart`，可透過 `getReasoning()` 存取。
相同的文字也會寫入 `AssistantMessage` 中繼資料的 `reasoningContent` 鍵中。
該中繼資料鍵已被棄用，並將在未來的版本中移除；新程式碼應讀取 message parts。

::: warning
***關於 `reasoning_content` 可用性的重要區別：***

- ***與 OpenAI 相容的伺服器***（DeepSeek、vLLM）：在 Chat Completions API 回應中公開 `reasoning_content` ✅
- ***官方 OpenAI 模型***（GPT-5 與 GPT-6 模型）：***不會***在 Chat Completions API 回應中公開推理文字 ❌

官方 OpenAI 推理模型在使用 Chat Completions API 時會隱藏思維鏈內容。
它們僅在用量統計資料中公開 `reasoning_tokens` 計數。
若要從官方 OpenAI 模型取得推理摘要，請透過 [`OpenAiResponsesChatModel`](../openai/responses.md) 使用 OpenAI 的 Responses API。
該端點也是唯一在 GPT-5.4 及更新版本上同時支援推理與工具呼叫的端點。

***備援行為：*** 當伺服器未提供 `reasoning_content` 時（例如官方 OpenAI Chat Completions），`getReasoning()` 為空，且已棄用的 `reasoningContent` 中繼資料欄位為空字串。
:::

### 存取推理內容 {#_accessing_reasoning_content}

使用相容的伺服器時，您可以從 message parts 存取推理內容。

***直接使用 ChatModel：***

```java
// 設定為使用 DeepSeek R1 或帶有推理模型的 vLLM
ChatResponse response = chatModel.call(
    new Prompt("Which number is larger: 9.11 or 9.8?")
);

// 取得助理訊息
AssistantMessage message = response.getResult().getOutput();

// 從 parts 中存取推理內容
for (ReasoningPart reasoning : message.getReasoning()) {
    System.out.println("Model's reasoning process:");
    System.out.println(reasoning.text());
}

// 最終答案位於一般文字中
System.out.println("\nFinal answer:");
System.out.println(message.getText());
```

***使用 ChatClient：***

```java
ChatClient chatClient = ChatClient.create(chatModel);

String result = chatClient.prompt()
    .user("Which number is larger: 9.11 or 9.8?")
    .call()
    .chatResponse()
    .getResult()
    .getOutput()
    .getText();

// 若要透過 ChatClient 存取推理內容，請擷取完整回應
ChatResponse response = chatClient.prompt()
    .user("Which number is larger: 9.11 or 9.8?")
    .call()
    .chatResponse();

AssistantMessage message = response.getResult().getOutput();
List<ReasoningPart> reasoning = message.getReasoning();
```

當助理訊息作為後續請求歷程記錄的一部分時，其推理部分將以 `reasoning_content` 的形式回傳，這是 DeepSeek 在思考模式下的助理工具呼叫訊息所必需的。

### 串流推理內容 {#_streaming_reasoning_content}

進行串流時，每個區塊（chunk）都會攜帶其作為部分 `ReasoningPart` 的推理增量（delta）以及作為部分 `TextPart` 的文字增量，因此您可以在它們到達時進行附加：

```java
Flux<ChatResponse> responseFlux = chatModel.stream(
    new Prompt("Solve this logic puzzle...")
);

StringBuilder reasoning = new StringBuilder();
StringBuilder answer = new StringBuilder();

responseFlux.subscribe(chunk -> {
    AssistantMessage message = chunk.getResult().getOutput();

    // 累積推理增量
    for (ReasoningPart part : message.getReasoning()) {
        reasoning.append(part.text());
    }

    // 累積最終答案
    answer.append(message.getText());
});
```

由 `ChatClient` 或 `MessageAggregator` 產生的聚合回應包含完整的 `ReasoningPart`，後接完整的 `TextPart`。

::: info
串流區塊中已棄用的 `reasoningContent` 中繼資料鍵保存的是迄今為止累積的推理內容，而不是增量，因此不得將其附加。
保留它一個版本是為了讓「最後勝出」（last-wins）的中繼資料聚合仍然能產生完整文字。
:::

### 範例：DeepSeek R1 {#_example_deepseek_r1}

DeepSeek R1 是一種會公開其內部推理過程的推理模型：

```properties
spring.ai.openai.api-key=${DEEPSEEK_API_KEY}
spring.ai.openai.base-url=https://api.deepseek.com
spring.ai.openai.chat.model=deepseek-reasoner
```

當您向 DeepSeek R1 發出請求時，回應將同時包含推理內容（模型的思考過程）與最終答案。

如需有關推理模型的更多詳細資訊，請參閱 [DeepSeek API 文件](https://api-docs.deepseek.com/guides/reasoning_model)。

### 範例：帶有推理剖析器的 vLLM {#_example_vllm_with_reasoning_parser}

當配置了推理剖析器時，vLLM 支援推理模型：

```bash
vllm serve deepseek-ai/DeepSeek-R1-Distill-Qwen-1.5B \
    --enable-reasoning \
    --reasoning-parser deepseek_r1
```

```properties
spring.ai.openai.base-url=http://localhost:8000/v1
spring.ai.openai.chat.model=deepseek-ai/DeepSeek-R1-Distill-Qwen-1.5B
```

請參閱 [vLLM 推理輸出文件](https://docs.vllm.ai/en/latest/features/reasoning_outputs.html)以了解支援的推理模型和剖析器。

::: info
`reasoning_content` 的可用性完全取決於您使用的推論伺服器。
並非所有與 OpenAI 相容的伺服器都會公開推理內容，即使在使用具備推理能力之模型時也是如此。
請務必參閱伺服器的 API 文件，以了解回應中提供哪些欄位。
:::

### 在多輪對話中重放推理內容 {#replay-reasoning-content}

當帶有推理的助理訊息包含在後續請求中時，Spring AI 會將該推理作為下一個請求的 `reasoning_content` 屬性重放（關於重放哪些推理部分，請參閱 [Message Parts](../openai/chat.md#message-parts)）。
某些與 OpenAI 相容的推理端點（例如 DeepSeek 的思考模式）需要此屬性，如果缺少該屬性則會傳回 HTTP 400。
其他端點（例如 Groq）則完全拒絕該屬性。

您可以透過 `spring.ai.openai.chat.replay-reasoning-content`（或 `OpenAiChatOptions.replayReasoningContent`）控制此行為。
當未設定時（預設值），只要存在該內容就會進行重放。
設為 `false` 可停用重放：

```properties
# 停用推理內容重放（例如適用於 Groq）
spring.ai.openai.chat.replay-reasoning-content=false
```

或透過選項依個別請求設定：

```java
OpenAiChatOptions options = OpenAiChatOptions.builder()
    .replayReasoningContent(false)
    .build();

ChatResponse response = chatModel.call(new Prompt(messages, options));
```

## 與 OpenAI 相容提供商的工具呼叫額外屬性 {#tool-call-additional-properties}

某些與 OpenAI 相容的提供商會在回應中的工具呼叫物件附加額外欄位。
常見的例子是 Google Gemini 與 OpenAI 相容的端點，該端點會傳回多輪工具呼叫所需的 `thought_signature` 欄位：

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

如果在後續請求中沒有這些提供商特有的欄位，某些模型將拒絕工具呼叫歷程記錄。

Spring AI 會自動擷取提供商回應中工具呼叫物件上存在的任何額外欄位，並在助理訊息包含於後續請求時逐字重放它們。
不需要任何設定——此行為在阻塞和串流流程中都是透明的。

額外欄位會以 JSON 物件字串的形式儲存在相應 `ToolCallPart` 的 `OpaquePayload` 中，其 provider 為 `OpenAiChatModel.CHAT_COMPLETIONS_PROVIDER`，kind 為 `OpenAiChatModel.PAYLOAD_TOOL_CALL_ADDITIONAL_PROPERTIES`，因此它們能與 message parts 一同保存：

```java
AssistantMessage message = response.getResult().getOutput();
for (MessagePart part : message.getParts()) {
    if (part instanceof ToolCallPart toolCallPart && toolCallPart.payload() != null
            && OpenAiChatModel.CHAT_COMPLETIONS_PROVIDER.equals(toolCallPart.payload().provider())) {
        String extraFields = toolCallPart.payload().data(); // {"extra_content":{"google":{...}}}
    }
}
```

在一個過渡版本中，它們也會被寫入 `openai.tool_calls.additional_properties` 訊息中繼資料鍵中，這是一個從工具呼叫 ID 對應至相同 JSON 字串的 Map。
該鍵已被棄用：在重放時會優先使用 part payload，只有在工具呼叫 part 沒有該 payload 時（例如從舊版本寫入的對話記憶中還原的 part），才會讀取該中繼資料 Map。

::: info
這僅適用於工具呼叫物件本身的額外欄位。
巢狀 `function` 物件內部的額外欄位將不會被保留。
:::