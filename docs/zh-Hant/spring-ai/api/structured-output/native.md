# 提供者原生結構化輸出

預設情況下，[`.entity(…)`](./structured-output.md) 會將 JSON 架構以文字指示的形式附加到提示詞中。
這是一種*回應端*的方法：要求模型遵循規範，並在隨後剖析回應。

另一種互補的方法是*請求端*條件約束：在 API 層級告知模型的提供者，回應必須符合特定的架構。
大多數現代提供者都支援此功能（OpenAI 的 Structured Outputs、Anthropic 的結構化輸出擴充套件、Gemini 的 `responseSchema`、Mistral 的 `response_format`）。

Spring AI 透過 `EntityParamSpec` 取用者（consumer）上的開關，以具備可移植性的方式公開此功能：

```java
ActorsFilms films = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class, spec -> spec.useProviderStructuredOutput());
```

傳輸層級的改變如下：

- 系統提示不再攜帶 JSON 格式指示（更乾淨，消耗更少的 token）。
- 架構會作為 API 層級的欄位傳送給提供者。
- 提供者的執行階段會強制執行相符性——完全不會發出無效的回應。

這帶來了以下好處：

- **更高可靠性**：模型保證輸出符合架構。
- **更乾淨的提示詞**：無需附加格式指示。
- **更佳效能**：模型可以在內部針對結構化輸出進行最佳化。

## Spring AI 如何偵測支援 {#_how_spring_ai_detects_support}

Spring AI 透過檢查模型的聊天選項是否實作了 `StructuredOutputChatOptions` 介面來偵測原生支援。
如果未實作，該旗標將被靜默忽略，並且呼叫會備援至基於提示詞的預設方式。

## 支援的模型 {#_supported_models}

截至 Spring AI 2.0 為止，下列提供者支援原生結構化輸出。
無論連接的是哪一個，相同的 `.useProviderStructuredOutput()` 呼叫都能正常運作：

- **OpenAI**：支援 JSON Schema 的 GPT-4o 及更新的模型。
- **Anthropic**：Claude 3.5 Sonnet 及更新的模型。
- **Google GenAI**：Gemini 1.5 Pro 及更新的模型。
- **Mistral AI**：支援 JSON Schema 的 Mistral Small 及更新的模型。
- **Ollama**：支援 JSON Schema 的模型（視具體模型而定；請參閱[已知限制](#_known_limitations)）。
- **Qxotic jinfer**：所有聊天模型。架構會被編譯為文法，並在權杖取樣期間強制執行（請參閱 [jinfer 結構化輸出](../chat/jinfer-chat.md#structured-output)）。

## 為什麼預設關閉 {#_why_its_off_by_default}

相容性考量。
較舊或不支援的模型會拒絕該請求，而基於提示詞的預設方式則可在所有環境中運作。

::: warning
原生結構化輸出**預設並未啟用**，因為各模型與提供者之間的支援程度差異甚大。
僅在需要其所提供的更強大 API 層級架構強制約束時才啟用它，並請務必使用您特定的模型版本進行測試。
:::

## 已知限制 {#_known_limitations}

即使是在宣傳具備此功能的提供者上，原生結構化輸出的支援往往也只是*部分*支援——所接受的 JSON Schema 範疇各有不同。
`$ref`、深度巢狀陣列、`allOf`/`anyOf`/`oneOf`、正規表示式模式以及遞迴型別都是常見的限制。
這可能導致的結構偏移，正是 [`validateSchema()`](./validation.md) 擅長捕捉的問題。

### Ollama：模型專屬的不穩定性 {#_ollama_model_specific_instability}

並非所有 Ollama 模型都能可靠地遵守結構化輸出架構約束。
特別是具有內建推論或「思考」模式的模型（例如 `qwen3:8b`、`qwen3.5:9b` 以及其他較新的 Qwen 變體），可能會將其內部推論追蹤（reasoning trace）以純文字形式傳回，而非結構化 JSON，從而導致 `BeanOutputConverter` 中發生反序列化錯誤，例如：

```text
StreamReadException: Unrecognized token 'The': was expecting (JSON String, Number, Array, Object or token 'null', 'true' or 'false')
```

若在 Ollama 中遇到此情況，請嘗試使用其他模型（例如 `llama3.1:latest`）或備援至預設的基於提示詞之方式。
您也可以將 `useProviderStructuredOutput()` 與 `validateSchema()` 結合使用，讓格式錯誤的回應自動重試：

```java
ActorsFilms films = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class, spec -> spec
        .useProviderStructuredOutput()
        .validateSchema());
```

### OpenAI：不支援頂層陣列 {#_openai_no_top_level_array_support}

OpenAI Structured Outputs API 不接受將頂層 JSON 陣列作為回應架構（請參閱 [OpenAI 社群討論](https://community.openai.com/t/support-top-level-array-in-json-schema/896048)）。
在啟用原生結構化輸出的情況下請求 `List<T>` 將會導致 API 錯誤。

```java
// 在 OpenAI 原生結構化輸出下無法運作：
List<ActorsFilms> films = chatClient.prompt()
    .user("Generate filmographies for Tom Hanks and Bill Murray.")
    .call()
    .entity(new ParameterizedTypeReference<List<ActorsFilms>>() {},
            spec -> spec.useProviderStructuredOutput()); // 在 OpenAI 下會失敗
```

請改用以下替代方案之一：

```java
// 選項 1：將清單封裝在容器 record 中
record FilmographyList(List<ActorsFilms> films) {}

FilmographyList result = chatClient.prompt()
    .user("Generate filmographies for Tom Hanks and Bill Murray.")
    .call()
    .entity(FilmographyList.class, spec -> spec.useProviderStructuredOutput());
List<ActorsFilms> films = result.films();

// 選項 2：使用預設的基於提示詞之方式（不需要原生輸出）
List<ActorsFilms> films = chatClient.prompt()
    .user("Generate filmographies for Tom Hanks and Bill Murray.")
    .call()
    .entity(new ParameterizedTypeReference<List<ActorsFilms>>() {});
```

預設的基於提示詞流程沒有這種限制——在不使用 `useProviderStructuredOutput()` 的情況下，頂層陣列可以正常運作。

## 全域啟用 {#_enabling_globally}

`useProviderStructuredOutput()` 是一個針對單次呼叫的開關。
若要為 `ChatClient` 上的每次呼叫都啟用原生結構化輸出，請設定 `AdvisorParams.ENABLE_NATIVE_STRUCTURED_OUTPUT` 建議器參數（advisor parameter）——可以作為 builder 上的預設值，或是針對每個請求進行設定：

```java
// 針對個別請求
ActorsFilms films = chatClient.prompt()
    .advisors(AdvisorParams.ENABLE_NATIVE_STRUCTURED_OUTPUT)
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class);

// 在 builder 上進行全域設定
@Bean
ChatClient chatClient(ChatClient.Builder builder) {
    return builder
        .defaultAdvisors(AdvisorParams.ENABLE_NATIVE_STRUCTURED_OUTPUT)
        .build();
}
```

## 提供者內建 JSON 模式 {#_provider_built_in_json_mode}

除了 `useProviderStructuredOutput()` 之外，某些 AI 模型還提供了專門的設定選項，可直接產生結構化（通常是 JSON）輸出：

- [OpenAI Structured Outputs](../chat/openai-chat.md#_structured_outputs) 可確保模型產生的回應嚴格符合您提供的 JSON Schema。可在 `JSON_OBJECT`（有效 JSON）或附帶提供架構的 `JSON_SCHEMA` 之間進行選擇（`spring.ai.openai.chat.response-format` 選項）。
- [Ollama](../chat/ollama-chat.md) 提供了 `spring.ai.ollama.chat.format` 選項來指定回應格式。目前唯一接受的值為 `json`。
- [Qxotic jinfer](../chat/jinfer-chat.md#structured-output) 提供了 `JinferChatOptions.grammar(…)` 選項，將回覆約束為任意 [GBNF 文法](https://github.com/ggml-org/llama.cpp/blob/master/grammars/README.md)。
- [Mistral AI](../chat/mistralai-chat.md) 提供了 `spring.ai.mistralai.chat.response-format` 選項。將其設定為 `{ "type": "json_object" }` 可啟用 JSON 模式；將其設定為 `{ "type": "json_schema" }` 並附帶提供架構，則可啟用符合您架構的原生結構化輸出。