# 回應與串流

## ChatClient 回應 {#_chatclient_responses}

`ChatClient` API 提供了多種使用 Fluent API 格式化 AI 模型回應的方式。

### 傳回 ChatResponse {#_returning_a_chatresponse}

來自 AI 模型的回應是由 `[ChatResponse](../models/chat.md#ChatResponse)` 型別所定義的豐富結構。
它包含有關回應如何產生的元資料，並且還可以包含多個回應（稱為 [Generation](../models/chat.md#Generation)），每個回應都具有自己的元資料。
元資料包含用於建立回應的 token 數量（每個 token 大約為 3/4 個單字）。
此資訊非常重要，因為代管的 AI 模型是根據每次請求所使用的 token 數量計費。

如下所示，透過在 `call()` 方法之後呼叫 `chatResponse()`，即可傳回包含元資料的 `ChatResponse` 物件。

```java
ChatResponse chatResponse = chatClient.prompt()
    .user("Tell me a joke")
    .call()
    .chatResponse();
```

#### 結束原因類別 {#finish-reason-categories}

每個 `Generation` 都會使用其提供者所採用的名稱回報模型停止的原因：`stop`、`end_turn`、`STOP`、`content_filter`、`refusal`、`SAFETY` 等等。
`getFinishReason()` 會傳回該原始名稱。
`getFinishReasonCategory()` 則將其對應到對所有提供者皆通用的 `FinishReasonCategory`：

| 類別 | 含義 |
| --- | --- |
| `COMPLETED` | 模型已完成其回答。 |
| `TRUNCATED` | 長度或 token 限制截斷了回答。 |
| `TOOL_CALL` | 模型要求呼叫工具。 |
| `FILTERED` | 安全篩選器停止了回答，或模型拒絕回答。 |
| `OTHER` | 提供者之間未具備共通含義的原因，或是 Spring AI 無法辨識的原因。 |
| `UNSPECIFIED` | 提供者未提供原因。 |

可以在讀取原始結束原因的同時讀取該類別：

```java
ChatResponse chatResponse = chatClient.prompt()
    .user("Tell me a joke")
    .call()
    .chatResponse();

ChatGenerationMetadata metadata = chatResponse.getResult().getMetadata();
if (metadata.getFinishReasonCategory() == FinishReasonCategory.FILTERED) {
    // 安全篩選器停止了回答，或模型拒絕回答。
    String reason = metadata.getFinishReason();
}
```

`ChatResponse.hasFinishReasonCategory(…)` 可指出該回應的任一 generation 是否以特定類別結束。

每個聊天模型都會分類自己的結束原因，因為它了解其提供者的名稱含義，並能看到完整的提供者回應。
這也涵蓋了單憑結束原因無法辨識的停止情況：

- OpenAI 會在專屬欄位中回報模型的拒絕，並附帶一般的 `stop`。
  此 generation 為 `FILTERED`，而拒絕內容則位於訊息的 `refusal` 元資料中。
- Gemini 和 Ollama 在模型請求工具時會回報一般的 stop。
  此 generation 為 `TOOL_CALL`。

自訂的 `ChatModel` 可以透過 `ChatGenerationMetadata.builder().finishReasonCategory(…)` 設定類別。
對於未帶有類別的 generation，會根據其常見名稱（例如 `stop`、`length` 和 `content_filter`）從原始結束原因推導出來。

在串流中，每個 chunk 會依據該 chunk 所包含的內容進行分類。
因此，若提供者將停止原因分散在多個 chunk 中（例如 OpenAI 的拒絕，或是 Gemini 的工具呼叫後緊接著包含結束原因的 chunk），該原因將不會成為最後一個 chunk 的類別，也不會成為彙總回應的類別。

### 傳回實體 {#_returning_an_entity}

你通常會希望傳回從傳回的 `String` 對應而來的實體類別。
`entity()` 方法提供了這項功能。

例如，給定以下 Java record：

```java
record ActorFilms(String actor, List<String> movies) {}
```

你可以使用 `entity()` 方法輕鬆將 AI 模型的輸出對應至此 record，如下所示：

```java
ActorFilms actorFilms = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorFilms.class);
```

還有一個方法簽章為 `entity(ParameterizedTypeReference<T> type)` 的多載 `entity` 方法，可讓你指定例如泛型 List 等型別：

```java
List<ActorFilms> actorFilms = chatClient.prompt()
    .user("Generate the filmography of 5 movies for Tom Hanks and Bill Murray.")
    .call()
    .entity(new ParameterizedTypeReference<List<ActorFilms>>() {});
```

#### 可靠性切換開關：EntityParamSpec {#_reliability_switches_entityparamspec}

所有 `entity()` 多載皆接受可選的 `Consumer<EntityParamSpec>`，可用於啟用兩種獨立且可組合的行為：

- `validateSchema()` — 根據實體架構驗證 JSON 回應，並在失敗時使用錯誤回饋自動重試。
- `useProviderStructuredOutput()` — 將架構作為 API 層級的條件約束傳送給提供者，而非作為提示詞文字。

```java
ActorFilms actorFilms = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorFilms.class, spec -> spec
        .useProviderStructuredOutput()
        .validateSchema());
```

有關這些切換開關、支援的提供者、限制以及底層轉換器 API 的完整詳細資訊，請參閱[結構化輸出](../structured-output/index.md)參考文件。

#### 當安全篩選器停止回應時 {#_when_a_safety_filter_stops_the_response}

被安全篩選器停止的回應，或是模型拒絕回答的回應，通常是空白的、被截斷的，或是以純文字表示的拒絕。
這並不是所請求的實體，且剖析它會失敗並產生無法說明原因的錯誤。
當 `entity()` 轉換的 generation 以 `FILTERED` [類別](#finish-reason-categories)結束，且其文字為空或無法轉換時，`entity()` 會擲出 `ContentFilteredException`：

```java
try {
    ActorFilms actorFilms = chatClient.prompt()
        .user("Generate the filmography for a random actor.")
        .call()
        .entity(ActorFilms.class);
}
catch (ContentFilteredException ex) {
    String reason = ex.getFinishReason(); // 依提供者命名，例如 "content_filter"
    String text = ex.getText();           // 提供者傳回的內容，可能為空
}
```

剖析錯誤（若有的話）為該例外的根本原因 (cause)。
若被篩選的回應仍然可以順利轉換，則會作為實體傳回。

Guardrail advisor 的拒絕也會以相同的方式回報，並使用 `GuardrailRefusalException`（這是一種 `ContentFilteredException`，請參閱 [Advisors](../advisors/index.md)）。

`responseEntity()` 不會針對被篩選的回應擲出例外。
它會傳回帶有 `null` 實體的回應，並且可以從回應中讀取結束原因。
`content()`、`chatResponse()` 和串流則會按提供者原本的形式傳回回應。

### 串流回應 {#_streaming_responses}

`stream()` 方法可讓你取得非同步回應，如下所示：

```java

Flux<String> output = chatClient.prompt()
    .user("Tell me a joke")
    .stream()
    .content();
```

你也可以使用 `Flux<ChatResponse> chatResponse()` 方法以串流方式傳輸 `ChatResponse`。

`stream()` 方法沒有 `entity()` 方法。
若要從串流中取得實體，請彙總回應並使用[結構化輸出轉換器](../structured-output/converters.md)進行轉換，如下所示。
這也示範了在 Fluent API 中參數的使用方式，稍後將在文件的後續小節中詳細討論。

```java
var converter = new BeanOutputConverter<>(new ParameterizedTypeReference<List<ActorFilms>>() {});

Flux<String> flux = chatClient.prompt()
    .user(u -> u.text("""
                        Generate the filmography for a random actor.
                        {format}
                      """)
            .param("format", converter.getFormat()))
    .stream()
    .content();

String content = flux.collectList().block().stream().collect(Collectors.joining());

List<ActorFilms> actorFilms = converter.convert(content);
```

## call() 傳回值 {#_call_return_values}

在 `ChatClient` 上指定 `call()` 方法後，回應型別有幾種不同的選項。

- `String content()`：傳回回應的 String 內容
- `ChatResponse chatResponse()`：傳回包含多個 generation 以及回應元資料（例如用於建立回應的 token 數量）的 `ChatResponse` 物件。
- `ChatClientResponse chatClientResponse()`：傳回一個包含 `ChatResponse` 物件與 ChatClient 執行內容的 `ChatClientResponse` 物件，讓你能存取在執行 advisor 期間所使用的額外資料（例如在 RAG 流程中所擷取的相關文件）。
- `entity()` 用於傳回 Java 型別

  - `entity(ParameterizedTypeReference<T> type)`：用於傳回實體型別的 `Collection`。
  - `entity(Class<T> type)`：用於傳回特定實體型別。
  - `entity(StructuredOutputConverter<T> structuredOutputConverter)`：用於指定 `StructuredOutputConverter` 的執行個體，以將 `String` 轉換為實體型別。
  - `entity(ParameterizedTypeReference<T> type, Consumer<EntityParamSpec> spec)`：同上，並帶有可選的 [EntityParamSpec](./responses.md#_reliability_switches_entityparamspec) 配置。
  - `entity(Class<T> type, Consumer<EntityParamSpec> spec)`：同上，並帶有可選的 [EntityParamSpec](./responses.md#_reliability_switches_entityparamspec) 配置。
  - `entity(StructuredOutputConverter<T> converter, Consumer<EntityParamSpec> spec)`：同上，並帶有可選的 [EntityParamSpec](./responses.md#_reliability_switches_entityparamspec) 配置。

- `responseEntity()` 用於同時傳回 `ChatResponse` 與 Java 型別。
  當你需要單次呼叫即可同時存取完整的 AI 模型回應（包含元資料與 generation）以及結構化輸出實體時，這非常實用。

  - `responseEntity(Class<T> type)`：用於傳回包含完整 `ChatResponse` 物件以及特定實體型別的 `ResponseEntity`。
  - `responseEntity(Class<T> type, Consumer<EntityParamSpec> spec)`：同上，並帶有可選的 [EntityParamSpec](./responses.md#_reliability_switches_entityparamspec) 配置。
  - `responseEntity(ParameterizedTypeReference<T> type)`：用於傳回包含完整 `ChatResponse` 物件以及實體型別 `Collection` 的 `ResponseEntity`。
  - `responseEntity(ParameterizedTypeReference<T> type, Consumer<EntityParamSpec> spec)`：同上，並帶有可選的 [EntityParamSpec](./responses.md#_reliability_switches_entityparamspec) 配置。
  - `responseEntity(StructuredOutputConverter<T> structuredOutputConverter)`：用於傳回包含完整 `ChatResponse` 物件以及使用指定 `StructuredOutputConverter` 轉換之實體的 `ResponseEntity`。
  - `responseEntity(StructuredOutputConverter<T> converter, Consumer<EntityParamSpec> spec)`：同上，並帶有可選的 [EntityParamSpec](./responses.md#_reliability_switches_entityparamspec) 配置。

你也可以呼叫 `stream()` 方法來代替 `call()`。

::: info
呼叫 `call()` 方法實際上並不會觸發 AI 模型的執行。
相反地，它只是指示 Spring AI 應使用同步呼叫還是串流呼叫。
實際的 AI 模型調用會在呼叫如 `content()`、`chatResponse()` 和 `responseEntity()` 等方法時發生。
:::

## stream() 傳回值 {#_stream_return_values}

在 `ChatClient` 上指定 `stream()` 方法後，回應型別有幾種選項：

- `Flux<String> content()`：傳回 AI 模型所產生的字串 `Flux`。
- `Flux<ChatResponse> chatResponse()`：傳回 `ChatResponse` 物件的 `Flux`，其中包含有關回應的額外元資料。
- `Flux<ChatClientResponse> chatClientResponse()`：傳回包含 `ChatResponse` 物件與 ChatClient 執行內容的 `Flux<ChatClientResponse>` 物件，讓你能存取在執行 advisor 期間所使用的額外資料（例如在 RAG 流程中所擷取的相關文件）。