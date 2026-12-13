# 結構化輸出 (Structured Output)

大型語言模型是「文字輸入、文字輸出」的系統。
一旦下游程式碼需要根據欄位進行路由、持久化儲存值，或根據結果進行分支處理，該文字就必須轉換為具型別的記錄 (typed record)。
**結構化輸出**填補了這一缺口：引導模型產生符合特定架構 (schema) 的文字，然後應用程式將其剖析回具型別的物件，讓程式碼庫的其他部分能像處理任何其他領域型別一樣對待它。

Spring AI 透過 `.entity(…)` 直接在 [`ChatClient`](./chatclient.md) 流式 API 上公開結構化輸出功能。
你只需為期望傳回的形狀定義一個 Java 型別，Spring AI 就會處理其餘事項：根據你的型別產生 JSON 架構，指示模型遵循該架構，並將回應還原序列化為你的型別。

本頁介紹高階的 `ChatClient` 路徑。
關於可靠性開關與較低階的 API，請參閱：

- [架構驗證與自我修正](./structured-output/validation.md) — 偵測格式錯誤的輸出，並使用 `validateSchema()` 自動重試。
- [提供者原生結構化輸出](./structured-output/native.md) — 使用 `useProviderStructuredOutput()` 在提供者 API 層級強制執行架構。
- [輸出轉換器](./structured-output/converters.md) — 較低階的 `StructuredOutputConverter` API、內建轉換器，以及自訂／非 JSON 轉換器。

## 具型別的回應 {#_typed_response}

為你想要取回的形狀定義一個 Java record：

```java
record ActorsFilms(String actor, List<String> movies) {}
```

要求 `ChatClient` 填入內容。
不要使用傳回原始文字回覆的 `.content()` 來結束呼叫，而是改用 `.entity(…)` 結束並傳入你的目標型別：

```java
ActorsFilms films = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class);
```

結果會是一個具型別的 `ActorsFilms`，你可以將其傳遞給其餘程式碼：

```java
films.actor();     // "Tom Hanks"
films.movies();    // ["Forrest Gump", "Cast Away", ...]
```

在幕後，Spring AI 做了三件事：架構產生器將你的 `ActorsFilms` record 轉換為 JSON 架構，該架構被附加到提示詞的系統上下文 (system context) 中，接著模型的 JSON 回答被交給型別轉換器，將其剖析回你的 record。

![結構化輸出基本流程](/spring-ai/structured-output-basic.png)

這適用於 Spring AI 支援的每一個模型 — 完全沒有特定於提供者的限制。

::: info
`.entity(…)` 僅支援 `.call()`。
具型別的剖析需要完整的回應，因此不適用於串流路徑（`.stream()` 傳回文字區塊，而非具型別的物件）。
這適用於本頁上的所有變體 — `Class`、`ParameterizedTypeReference`、自訂轉換器，無論是否包含可靠性開關。
:::

預設的 `.entity(…)` 呼叫沒有任何保證。
模型只是被*要求*產生符合該架構的 JSON，而不是被*強制*。
大多數情況下它會遵循；但有時它會傳回額外的欄位、遺漏必填欄位，或將 JSON 包裹在散文中，導致剖析器擲出例外。
以下兩個開關解決了這個問題。

## 泛型型別：List、Map 及其他 {#_generic_types_lists_maps_and_beyond}

`.entity(Class)` 適用於具體類別。
對於泛型型別 — 如 `List<ActorsFilms>`、`Map<String, ActorsFilms>` — 請使用 `ParameterizedTypeReference`：

```java
List<ActorsFilms> films = chatClient.prompt()
    .user("Generate filmographies for three random actors.")
    .call()
    .entity(new ParameterizedTypeReference<List<ActorsFilms>>() {});
```

## 可靠性開關：`EntityParamSpec` {#_reliability_switches_entityparamspec}

所有的 `.entity(…)`（以及 `.responseEntity(…)`）多載都接受一個選用的 `Consumer<EntityParamSpec>`，用以啟用兩種獨立且可組合的行為。

### 避免因格式錯誤輸出而失敗：`validateSchema()` {#_dont_fail_on_malformed_output_validateschema}

`validateSchema()` 會開啟自我修正的重試迴圈：Spring AI 會根據實體的架構驗證回應，如果驗證失敗，具體的錯誤訊息將附加到提示詞中並重新發出呼叫 — 預設最多嘗試 3 次。

```java
ActorsFilms films = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class, spec -> spec.validateSchema());
```

有關重試迴圈的運作方式以及如何自訂它，請參閱[架構驗證與自我修正](./structured-output/validation.md)。

### 更強的上游保證：`useProviderStructuredOutput()` {#_stronger_upstream_guarantees_useproviderstructuredoutput}

`useProviderStructuredOutput()` 會將架構作為 API 層級的約束發送給提供者，因此由提供者的執行階段強制確保符合性，而非依賴提示詞指令。

```java
ActorsFilms films = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class, spec -> spec.useProviderStructuredOutput());
```

這需要底層模型支援原生結構化輸出。
有關支援的提供者和限制，請參閱[提供者原生結構化輸出](./structured-output/native.md)。

### 結合兩者 {#_combining_both}

這兩個開關解決不同的問題，並且可以自然地組合使用：

```java
ActorsFilms films = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class, spec -> spec
        .useProviderStructuredOutput()
        .validateSchema());
```

`useProviderStructuredOutput()` 透過在 API 層級約束模型，最大程度地減少格式錯誤輸出的機會。
`validateSchema()` 則可捕捉殘留的情況 — 提供者的邊緣情況、推理模型的異常行為 — 並自動修正它們。
當下游程式碼無法容忍形狀偏差時，建議同時使用這兩者。

## 獲取完整回應 {#_getting_the_full_response}

`.entity(…)` 僅傳回剖析後的物件。
如果你還需要底層的 `ChatResponse` — 用於 Token 使用量、可觀測性元資料或實體以外的任何資訊 — 請使用 `.responseEntity(…)`：

```java
ResponseEntity<ChatResponse, ActorsFilms> result = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .responseEntity(ActorsFilms.class);

ActorsFilms films = result.entity();
ChatResponse raw = result.response();
long totalTokens = raw.getMetadata().getUsage().getTotalTokens();
```

它擁有與 `.entity(…)` 相同的多載組合 — `Class`、`ParameterizedTypeReference`、自訂 `StructuredOutputConverter`，以及 `EntityParamSpec` 的 consumer 均適用。

## 自訂與非 JSON 輸出 {#_custom_and_non_json_output}

當內建的 JSON 剖析無法滿足需求時 — 例如模型將 JSON 包裹在 Markdown 圍欄代碼塊中，或者你需要 YAML、CSV 等非 JSON 格式 — 請將你自己的 `StructuredOutputConverter<T>` 傳入 `.entity(…)`。
請參閱[輸出轉換器](./structured-output/converters.md)。

## 速查表 {#_cheat_sheet}

| 你的需求 | 使用方式 |
| --- | --- |
| 預設 — 適用於所有提供者 | `.entity(Type.class)` |
| 泛型型別，如 `List<T>`、`Map<K,V>` | `.entity(new ParameterizedTypeReference<…>() {})` |
| 避免因格式錯誤輸出而失敗 | `.entity(Type.class, spec -> spec.validateSchema())` |
| 來自提供者的更強上游保證 | `.entity(Type.class, spec -> spec.useProviderStructuredOutput())` |
| 兩者兼備 — 請求約束 + 回應重試 | `.entity(Type.class, spec -> spec.useProviderStructuredOutput().validateSchema())` |
| 在取得實體的同時獲取 Token 使用量／元資料 | `.responseEntity(…)`（相同多載） |
| 模型將 JSON 包裹在 Markdown 圍欄中，或非 JSON 格式 | 實作 [`StructuredOutputConverter<T>`](./structured-output/converters.md) 並將其傳遞給 `.entity(…)` |
| 串流回應 | 不支援 — `.entity(…)` 僅支援 `.call()`；`.stream()` 傳回文字區塊，而非具型別的物件 |

::: tip
結構化輸出是將模型輸出轉換為結構化型別的「盡力而為 (best effort)」嘗試。
無法保證模型一定會傳回請求的結構。
當正確性至關重要時，請使用 `validateSchema()` 和／或 `useProviderStructuredOutput()`。
:::

::: info
`StructuredOutputConverter` 不適用於 LLM [工具呼叫 (Tool Calling)](./tools.md)，因為該功能本身預設就提供結構化輸出。
:::