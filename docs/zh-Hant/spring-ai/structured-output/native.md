# 提供者原生結構化輸出

預設情況下，[`.entity(…)`](./index.md) 會將 JSON 架構以文字指示的形式附加到提示詞中。
這是一種*回應端 (response-side)* 的做法：要求模型遵守規範，並在事後解析回應。

另一種互補的做法則是*請求端 (request-side)* 約束：在 API 層級告知模型的提供者，回應必須符合特定的架構。
大多數現代提供者都支援此功能（OpenAI 的 Structured Outputs、Anthropic 的結構化輸出擴充套件、Gemini 的 `responseSchema`、Mistral 的 `response_format`）。

Spring AI 透過 `EntityParamSpec` consumer 上的開關，提供了一種具可攜性的暴露方式：

```java
ActorsFilms films = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class, spec -> spec.useProviderStructuredOutput());
```

在傳輸層級（wire level）發生的變化：

- 使用者訊息不再帶有 JSON 格式指示（更乾淨，消耗更少 token）。
- 架構會作為 API 層級的欄位傳送給提供者。
- 提供者的執行階段會強制執行一致性——完全不會發出無效的回應。

這提供了：

- **更高的可靠性**：模型保證輸出符合架構。
- **更乾淨的提示詞**：無需附加格式指示。
- **更佳的效能**：模型可以在內部針對結構化輸出進行最佳化。

## Spring AI 如何偵測支援情況 {#_how_spring_ai_detects_support}

Spring AI 透過檢查模型的交談選項是否實作了 `StructuredOutputChatOptions` 介面來偵測原生支援。
若未實作，該旗標將會被靜默忽略，並且呼叫會回退到基於提示詞的預設方式。

## 支援的模型 {#_supported_models}

自 Spring AI 2.1 起，下列提供者支援原生結構化輸出。
無論裝配了哪一個，相同的 `.useProviderStructuredOutput()` 呼叫皆可正常運作：

- **OpenAI**：具有 JSON Schema 支援的 GPT-4o 及更新模型，涵蓋 Chat Completions API 以及 [Responses API](../integrations/models/openai/responses.md)。
- **Anthropic**：Claude 3.5 Sonnet 及更新模型。
- **Amazon Bedrock Converse**：透過 Converse API 支援結構化輸出的模型（請參閱 [Bedrock Converse 結構化輸出](../integrations/models/bedrock/converse.md#structured-output)）。
- **Google GenAI**：Gemini 1.5 Pro 及更新模型。
- **Mistral AI**：具有 JSON Schema 支援的 Mistral Small 及更新模型。
- **Ollama**：具有 JSON Schema 支援的模型（視特定模型而定；請參閱[已知限制](#_known_limitations)）。
- **Quixotic AI Jinfer**：所有交談模型。
  該架構會編譯為文法，並在權杖取樣（token sampling）期間強制執行（請參閱 [jinfer 結構化輸出](../integrations/models/jinfer/chat.md#structured-output)）。

## 為何預設關閉 {#_why_its_off_by_default}

相容性考量。
較舊或不支援的模型會拒絕該請求，而基於提示詞的預設方式則在任何地方都能運作。

::: warning
原生結構化輸出**未預設啟用**，因為不同模型與提供者之間的支援程度差異甚大。
僅在需要其所提供的更強大 API 層級架構強制約束時才啟用它，並且務必針對您所使用的特定模型版本進行測試。
:::

## 已知限制 {#_known_limitations}

即使在宣稱具備該功能的提供者上，原生結構化輸出的支援通常也只是*部分支援*——其所接受的 JSON Schema 涵蓋範圍各不相同。
`$ref`、深層巢狀陣列、`allOf`/`anyOf`/`oneOf`、正規表示式模式以及遞迴型別都是常見的限制。
這種可能導致的形狀偏差（shape drift），正是 [`validateSchema()`](./validation.md) 所擅長捕捉的。

### Ollama：特定模型的不穩定性 {#_ollama_model_specific_instability}

並非所有 Ollama 模型都能可靠地遵守結構化輸出架構約束。
特別是具有內建推論或「思考（thinking）」模式的模型（例如 `qwen3:8b`、`qwen3.5:9b` 以及其他較新的 Qwen 變體），可能會將其內部推論追蹤（reasoning trace）以純文字形式傳回，而不是結構化 JSON，從而導致 `BeanOutputConverter` 出現如下的反序列化錯誤：

```text
StreamReadException: Unrecognized token 'The': was expecting (JSON String, Number, Array, Object or token 'null', 'true' or 'false')
```

若在 Ollama 中遇到此問題，請嘗試使用其他模型（例如 `llama3.1:latest`），或回退到預設的基於提示詞的方式。
您也可以將 `useProviderStructuredOutput()` 與 `validateSchema()` 結合使用，以自動重試格式錯誤的回應：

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
// 無法在 OpenAI 原生結構化輸出中運作：
List<ActorsFilms> films = chatClient.prompt()
    .user("Generate filmographies for Tom Hanks and Bill Murray.")
    .call()
    .entity(new ParameterizedTypeReference<List<ActorsFilms>>() {},
            spec -> spec.useProviderStructuredOutput()); // 在 OpenAI 中會失敗
```

請改用以下替代方案之一：

```java
// 選項 1：將清單包裝在容器 record 中
record FilmographyList(List<ActorsFilms> films) {}

FilmographyList result = chatClient.prompt()
    .user("Generate filmographies for Tom Hanks and Bill Murray.")
    .call()
    .entity(FilmographyList.class, spec -> spec.useProviderStructuredOutput());
List<ActorsFilms> films = result.films();

// 選項 2：使用預設的基於提示詞方式（無需原生輸出）
List<ActorsFilms> films = chatClient.prompt()
    .user("Generate filmographies for Tom Hanks and Bill Murray.")
    .call()
    .entity(new ParameterizedTypeReference<List<ActorsFilms>>() {});
```

預設的基於提示詞流程沒有此類限制——在不使用 `useProviderStructuredOutput()` 的情況下，頂層陣列可以正常運作。

## 全域啟用 {#_enabling_globally}

`useProviderStructuredOutput()` 是一個針對單次呼叫的開關。
若要在 `ChatClient` 上的每次呼叫都啟用原生結構化輸出，可以設定 `AdvisorParams.ENABLE_NATIVE_STRUCTURED_OUTPUT` Advisor 參數——可作為 builder 上的預設值，或按個別請求設定：

```java
// 個別請求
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

## 提供者內建的 JSON 模式 {#_provider_built_in_json_mode}

獨立於 `useProviderStructuredOutput()` 之外，某些 AI 模型公開了專用的設定選項，以直接產生結構化（通常是 JSON）輸出：

- [OpenAI Structured Outputs](../integrations/models/openai/chat.md#_structured_outputs) 可以確保模型產生的回應嚴格符合您提供的 JSON Schema。
  可以在 `JSON_OBJECT`（有效 JSON）或附帶提供架構的 `JSON_SCHEMA`（`spring.ai.openai.chat.response-format` 選項）之間進行選擇。
- [Ollama](../integrations/models/ollama/chat.md) 提供了 `spring.ai.ollama.chat.format` 選項來指定回應格式：`json` 代表任意 JSON 結構，或指定回應必須遵循的 JSON 架構。
- [Quixotic AI Jinfer](../integrations/models/jinfer/chat.md#structured-output) 提供了 `JinferChatOptions.grammar(…)` 選項，將回覆限制在任意的 [GBNF 文法](https://github.com/ggml-org/llama.cpp/blob/master/grammars/README.md)。
- [Mistral AI](../integrations/models/mistral-ai/chat.md) 提供了 `spring.ai.mistralai.chat.response-format` 選項。
  將其設定為 `{ "type": "json_object" }` 可啟用 JSON 模式；設定為 `{ "type": "json_schema" }` 並附帶提供架構，則可啟用符合您架構的原生結構化輸出。