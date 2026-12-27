---
title: "工具規格參考"
---

# 工具規格參考 {#_title}

## 工具規格參考 {#tool-specification-reference}

[定義工具](./defining.md)介紹了定義和使用工具的常見方式。
本參考文件將深入探討底層介面以及自訂擴充點。

### `ToolCallback` {#tool-callback}

`ToolCallback` 介面用於為工具建立模型：它承載了模型所看到的定義，以及在模型呼叫該工具時所執行的執行邏輯。

```java
public interface ToolCallback {

    /** Definition used by the AI model to decide when and how to call the tool. */
    ToolDefinition getToolDefinition();

    /** Metadata controlling how the tool is handled (e.g. return-direct). */
    ToolMetadata getToolMetadata();

    /** Execute with the given JSON input and return the result. */
    String call(String toolInput);

    /** Execute with the given input and tool context. */
    String call(String toolInput, ToolContext toolContext);
}
```

Spring AI 提供了 `MethodToolCallback` 與 `FunctionToolCallback` 作為內建實作。
當你需要完全掌控時（例如代理遠端工具來源，如 MCP 整合所做的那樣），可以直接實作 `ToolCallback`。

### `ToolDefinition` {#tool-definition}

`ToolDefinition` 是模型所看到的約定合約：名稱、描述以及輸入結構綱要（input schema）。

```java
public interface ToolDefinition {

    /** Unique tool name within the tool set provided to the model. */
    String name();

    /** Description used by the model to decide when to call the tool. */
    String description();

    /** JSON schema of the tool's input parameters. */
    String inputSchema();
}
```

可透過 `ToolDefinition.builder()` 進行建構：

```java
ToolDefinition toolDefinition = ToolDefinition.builder()
    .name("currentWeather")
    .description("Get the weather in location")
    .inputSchema("""
        {
            "type": "object",
            "properties": {
                "location": { "type": "string" },
                "unit": { "type": "string", "enum": ["C", "F"] }
            },
            "required": ["location", "unit"]
        }
    """)
    .build();
```

對於基於方法的工具，`ToolDefinitions.from(method)` 會自動產生定義。
方法上的 `@Tool` 註解中的名稱和描述會覆寫預設值（預設值為方法名稱）。

### JSON Schema {#json-schema}

輸入結構綱要（input schema）會告訴模型如何呼叫該工具。
Spring AI 的 `JsonSchemaGenerator` 會根據方法或函式的參數清單產生結構綱要，並支援數種自訂註解。

***參數描述***

可以使用以下任一項（Spring AI 的註解具有最高優先級）：

- `@ToolParam(description = "…")` — Spring AI
- `@JsonPropertyDescription("…")` — Jackson
- `@Schema(description = "…")` — Swagger

```java
class CustomerTools {

    @Tool(description = "Update customer information")
    void updateCustomerInfo(
            Long id,
            String name,
            @ToolParam(description = "Email address, RFC 5322 format", required = false) String email) {
        // ...
    }
}
```

***必填與選填（Required vs optional）***

預設情況下，每個參數都是必填的。
可透過以下方式將參數設定為選填（依優先順序排列）：

- `@ToolParam(required = false)` — Spring AI
- `@JsonProperty(required = false)` — Jackson；請注意，未指定 `required` 的 `@JsonProperty` 也會使參數變成選填，因為 Jackson 的預設值為 `false`
- `@Schema(requiredMode = Schema.RequiredMode.NOT_REQUIRED)` — Swagger；其預設模式 `AUTO` 會被視為必填
- `@Nullable` — Spring Framework / JSpecify

::: warning
定義正確的必填狀態對於減少模型幻覺至關重要。
標記為必填的參數會強制模型提供一個值；選填參數則允許模型省略。
如果你將參數標記為必填，但模型卻沒有途徑取得其數值時，模型將會自行捏造。
:::

### 工具上下文（Tool Context） {#tool-context}

`ToolContext` 允許你將非模型資料（租戶 ID、使用者 ID、請求作用域）傳遞給工具方法。
這些資料**不會**傳送給模型——純粹供工具內部使用。

![Tool Context](/spring-ai/tools/tool-context.jpg)

對話請求帶有工具定義以及工具上下文，而 Spring AI 僅將工具定義傳送給模型 (1)。
模型決定呼叫某個工具，並將工具呼叫請求傳回給 Spring AI (2)，Spring AI 再將其指派給相應的工具 (3)。
工具上下文在呼叫時會直接傳遞給該工具 (3")，因此它完全不需要經過模型就能到達工具端。
工具將其執行結果傳回給 Spring AI (4)，Spring AI 再將該結果回傳給模型 (5)，最後模型的最終回覆將作為對話回應傳回 (6)。

在下方的範例中，傳遞給 `.toolContext()` 的 `Map.of("tenantId", "acme")` 即是步驟 (1) 中的工具上下文，而 `getCustomerInfo` 在步驟 (3") 透過其 `ToolContext` 參數讀取該資料——`tenantId` 在未暴露給模型的情況下送達了工具。

```java
class CustomerTools {

    @Tool(description = "Retrieve customer information")
    Customer getCustomerInfo(Long id, ToolContext toolContext) {
        return customerRepository.findById(id, toolContext.getContext().get("tenantId"));
    }
}

String response = ChatClient.create(chatModel)
        .prompt("Tell me more about the customer with ID 42")
        .tools(new CustomerTools())
        .toolContext(Map.of("tenantId", "acme"))
        .call()
        .content();
```

如果 `toolContext` 同時在預設配置與呼叫端點皆有設定，這兩個 Map 將會進行合併；執行時設定的值優先於預設值。

### 直接回傳（Return Direct） {#return-direct}

預設情況下，工具呼叫的結果會送回給模型，以便模型繼續進行對話。
當設定 `returnDirect = true` 時，結果會繞過模型直接回傳給呼叫方——當工具的輸出即為最終答案（例如 RAG 檢索），且額外的往返通訊只會增加延遲而無實質價值時，這項設定非常實用。

![Returning tool call results directly to the caller](/spring-ai/tools/return-direct.jpg)

針對宣告式工具：

```java
@Tool(description = "Retrieve customer information", returnDirect = true)
Customer getCustomerInfo(Long id) { ... }
```

針對程式化工具，請透過 `ToolMetadata` 設定 `returnDirect`：

```java
ToolMetadata toolMetadata = ToolMetadata.builder()
    .returnDirect(true)
    .build();
```

::: info
如果模型在單一輪次中請求了多個工具呼叫，僅當被呼叫的**所有**工具皆設定為 `returnDirect = true` 時，`returnDirect` 才會生效。
否則，所有結果仍會送回給模型。
:::

### 結果轉換（Result Conversion） {#result-conversion}

工具的執行結果會由 `ToolCallResultConverter` 轉換為 `String`（模型所預期的格式）：

```java
@FunctionalInterface
public interface ToolCallResultConverter {
    String convert(Object result, Type returnType);
}
```

預設的 `DefaultToolCallResultConverter` 使用 Jackson 來序列化結果。
可以在 `@Tool` 註解中配置自訂轉換器（`resultConverter`），或是在 `MethodToolCallback` 與 `FunctionToolCallback` 的 builder 上使用 `toolCallResultConverter(…)`。
預設轉換器對 `void` 方法會傳回 `"Done"`，對 `RenderedImage` 則會傳回包含 Base64 編碼 PNG 的 JSON 物件。

### 方法工具的限制 {#method-tool-limitations}

`MethodToolCallbackProvider` 會忽略回傳函式型別（`Function`、`Supplier`、`Consumer`）的 `@Tool` 方法，並記錄一則警告。

Spring AI 不會對 `Optional`、非同步型別（`CompletableFuture`、`Future`）或反應式型別（`Flow`、`Mono`、`Flux`）進行解包（unwrap），因此請避免將它們作為參數和傳回型別：
請改用 `@Nullable` 或 `@ToolParam(required = false)` 來替代 `Optional`，並直接傳回值本身，而非 future 或 publisher。

### 例外處理 {#exception-handling}

當工具擲出例外時，該例外會被包裝進 `ToolExecutionException` 並傳遞給 `ToolExecutionExceptionProcessor`：

```java
@FunctionalInterface
public interface ToolExecutionExceptionProcessor {
    String process(ToolExecutionException exception);
}
```

處理器有兩種選擇：產生一則錯誤訊息反饋給模型（讓模型能夠復原或致歉），或者重新擲出例外讓呼叫方進行處理。

預設的 `DefaultToolExecutionExceptionProcessor`：

- 會將任何 `RuntimeException` 的訊息傳回給模型。
- 始終重新擲出受檢例外（checked exception）與 `Error`。

可透過屬性進行配置：

<table>
<tbody>
<tr>
<td>

屬性

</td>
<td>

說明

</td>
<td>

預設值

</td>
</tr>
<tr>
<td>

`spring.ai.tools.throw-exception-on-error`

</td>
<td>

若為 `true`，所有工具錯誤都會被擲出以供呼叫方處理。若為 `false`，錯誤將作為訊息傳回給模型。

</td>
<td>

`false`

</td>
</tr>
</tbody>
</table>

或者透過替換 Bean 來進行自訂：

```java
@Bean
ToolExecutionExceptionProcessor toolExecutionExceptionProcessor() {
    return new DefaultToolExecutionExceptionProcessor(true);
}
```

::: info
如果你實作了自己的 `ToolCallback`，請在執行失敗時從 `call()` 擲出 `ToolExecutionException`——這正是處理器所預期的例外型別。
:::

### 工具呼叫上限 {#tool-call-limits}

`DefaultToolCallingManager` 限制了在單一輪次中呼叫工具的次數，以防止失控的無窮迴圈：

```java
ToolCallingManager toolCallingManager = ToolCallingManager.builder()
    .maxCallsPerTool(40)                           // 每個工具的預設值
    .maxCallsPerTool("search", 10)                  // 覆寫單一工具的上限
    .excludeToolFromLimit("getCurrentWeather")      // 無單一工具上限；但仍計入總數
    .maxTotalToolCalls(150)                         // 所有工具合併的總上限
    .onLimitExceeded(ToolCallLimitBehavior.THROW)   // 或 RETURN_ERROR_RESPONSE
    .build();
```

即使未呼叫這些方法，這些預設值（`DefaultToolCallingManager.DEFAULT_MAX_CALLS_PER_TOOL` / `DEFAULT_MAX_TOTAL_TOOL_CALLS`）也會生效。
使用 `unlimitedCallsPerTool()` / `unlimitedTotalToolCalls()` 可以完全停用上限限制。

#### 計數機制 {#_counting}

計數僅限定在當前輪次（turn）的作用域中：僅統計從最後一個 `UserMessage` 起算的 `ToolResponseMessage` 項目，因此由迴圈外的 `ChatMemory` advisor 所重播的歷程記錄永遠不會虛增新輪次的計數。
管理器本身不快取任何內容——每次呼叫都會從 `prompt.getInstructions()` 重新計算計數，因此單一 `ToolCallingManager` 執行個體在跨並行請求共用時仍能保持安全。
這也意味著停用 `ToolCallingAdvisor` 的內部對話歷程記錄（請參閱[迴圈內部](./loop.md#inside-the-loop)）對限制計數沒有影響——無論鏈的其餘部分修剪了什麼，它始終能看到該輪次的完整歷程記錄。

#### 超出上限時的行為 {#_behavior_when_a_limit_is_exceeded}

`DefaultToolCallingManager` 會擲出 `ToolCallLimitExceededException`，其中攜帶了工具名稱（若是超出總數上限則為 `null`）、達到的上限值，以及當前批次中已執行的部分 `ToolExecutionResult`，因此不會捨棄任何已完成的工作。
`ToolCallingAdvisor` 會捕捉此例外，並將違規情況作為最終回應傳回——透過 `ex.buildGeneration()` 產生單一 `Generation`，絕不會為每個工具呼叫產生一個 generation，如此一來，在平行批次中較早成功的呼叫就不會對僅讀取第一個結果的呼叫方隱瞞違規情況。
其結束原因（finish reason）為 `ToolCallLimitExceededException.FINISH_REASON`，而在該批次中先前成功執行的任何工具呼叫都會保存在 `METADATA_PARTIAL_TOOL_RESPONSES` 元資料金鑰下，而不是被捨棄。

若設定為 `onLimitExceeded(ToolCallLimitBehavior.RETURN_ERROR_RESPONSE)`，管理器會改為略過呼叫並合成一個錯誤 `ToolResponse`——此機制與用於 `ToolExecutionException` 的機制相同——因此模型會得知已達到上限，對話得以繼續而非直接終止。
如果你是直接呼叫 `ToolCallingManager.executeToolCalls(…)` 而非透過 `ToolCallingAdvisor`，這也是適用的選項。

可透過以下屬性進行配置：

<table>
<tbody>
<tr>
<td>

屬性

</td>
<td>

說明

</td>
<td>

預設值

</td>
</tr>
<tr>
<td>

`spring.ai.tools.limits.max-calls-per-tool-default`

</td>
<td>

每輪次對單一工具呼叫的次數上限。`-1` 表示停用。

</td>
<td>

`40`

</td>
</tr>
<tr>
<td>

`spring.ai.tools.limits.max-calls-per-tool.<name>`

</td>
<td>

覆寫特定工具的上限；`-1` 表示豁免該工具。

</td>
<td>

—

</td>
</tr>
<tr>
<td>

`spring.ai.tools.limits.excluded-tools`

</td>
<td>

不受單一工具上限限制的工具名稱清單。

</td>
<td>

—

</td>
</tr>
<tr>
<td>

`spring.ai.tools.limits.max-total-tool-calls`

</td>
<td>

每輪次跨所有工具呼叫的總次數上限。`-1` 表示停用。

</td>
<td>

`150`

</td>
</tr>
<tr>
<td>

`spring.ai.tools.limits.on-limit-exceeded`

</td>
<td>

`THROW` 或 `RETURN_ERROR_RESPONSE`。

</td>
<td>

`THROW`

</td>
</tr>
</tbody>
</table>

## 工具解析（Tool Resolution） {#tool-resolution}

大多數情況下，工具都是透過 `.tools(…)` 和 `.defaultTools(…)` 明確傳入的。
對於更動態的情境——在執行時依名稱解析——Spring AI 使用了 `ToolCallbackResolver`：

```java
public interface ToolCallbackResolver {

    @Nullable
    ToolCallback resolve(String toolName);
}
```

預設情況下，包裝在 `StaticToolCallbackResolver` 外層的 `DelegatingToolCallbackResolver` 會使用應用程式上下文中的所有 `ToolCallback` Bean，加上由 `ToolCallbackProvider` Bean 產生的工具（MCP 提供者除外，排除它是為了避免積極列舉——請參閱[取用 MCP 伺服器工具](./mcp.md#consuming-mcp-server-tools)）來進行自動配置。

如果你需要不同的策略（基於資料庫、類別路徑掃描、遠端），可以將該解析器替換為自訂 Bean：

```java
@Bean
ToolCallbackResolver toolCallbackResolver(List<ToolCallback> toolCallbacks) {
    return new StaticToolCallbackResolver(toolCallbacks);
}
```

`ToolCallingManager` 會執行附加至請求上的工具。
只有在模型呼叫了未附加至請求上的工具時，且僅在啟用了解析備援（resolution fallback）的情況下，它才會向解析器請求該工具。

若要啟用此行為——即解析器已知但未附加至請求的工具，可依名稱進行解析並執行——請啟用解析備援：

```properties
spring.ai.tools.resolution.fallback.enabled=true
```

<table>
<tbody>
<tr>
<td>

屬性

</td>
<td>

說明

</td>
<td>

預設值

</td>
</tr>
<tr>
<td>

`spring.ai.tools.resolution.fallback.enabled`

</td>
<td>

若為 `true`，未出現在請求工具回呼中的被請求工具，可透過 `ToolCallbackResolver` 依名稱解析並執行。若為 `false`，則只有附加至請求的工具才能被執行。

</td>
<td>

`false`

</td>
</tr>
</tbody>
</table>

直接建構 `ToolCallingManager` 時，builder 上也可透過 `.resolutionFallbackEnabled(true)`（預設為 `false`）使用相同的開關。

::: warning
啟用解析備援後，只要模型提及工具名稱，解析器能存取到的所有工具就都會變成可執行的，無論請求中原本附加了哪些工具——這包括高風險與具破壞性的工具。
請僅在能完全掌控解析器所公開的工具時才啟用此選項。
:::

## 可觀測性（Observability） {#observability}

Spring AI 會在 `spring.ai.tool` 名稱下發布工具呼叫的 Micrometer 觀測指標（observations）。
每個觀測指標包含：

- 工具名稱與定義元資料。
- 執行耗時。
- 追蹤上下文（當 `Tracer` 可用時）。

完整的屬性參考請參閱[工具呼叫可觀測性](../observability/index.md#_tool_calling)。

工具呼叫的引數和結果可選擇匯出為 span 屬性；出於敏感性考量，此功能預設處於停用狀態。
若要啟用，請參閱[工具呼叫引數與結果資料](../observability/index.md#_tool_call_arguments_and_result_data)。

### 記錄（Logging） {#logging}

所有主要操作皆以 `DEBUG` 層級記錄。
可透過以下方式啟用：

```properties
logging.level.org.springframework.ai=DEBUG
```

## 必備須知行為 {#behavior-to-know}

- **未知工具。** 當模型呼叫了未附加至請求的工具，且解析備援未找到該工具時，`ToolCallingManager` 會擲出 `IllegalStateException`（"No ToolCallback found for tool name"），而不是向模型回報錯誤。
- **缺少工具上下文。** 當請求中沒有工具上下文或上下文為空時，宣告了 `ToolContext` 參數的 `@Tool` 方法會擲出 `IllegalArgumentException` 失敗。
  該參數不會出現在模型所看到的結構綱要中。
- **重複的工具名稱。** 單一請求中包含兩個同名工具時，若是透過 `ChatClient` 傳遞工具，將會擲出 `IllegalStateException` 失敗。
  若是透過 `ChatModel` 配合自訂的 `ToolCallingChatOptions`，則同名的第一個工具會勝出，且不會引發錯誤，詳見 [MCP 工具](./mcp.md)。
- **在兩處皆設定了工具。** 透過 `.tools(…)` 傳入 `ChatClient` 的工具會覆寫透過 `.options(…)` 設定的工具回呼。
- **自訂例外處理器。** 自動配置的 `ToolExecutionExceptionProcessor` 會重新擲出 Spring Security 的 `ClientAuthorizationException`，以便 OAuth2 流程對其做出反應；如果你需要這項機制，自訂的處理器也必須採取相同的處置。

相關屬性：

| 屬性 | 說明 | 預設值 |
| --- | --- | --- |
| `spring.ai.chat.client.tool-calling.advisor-order` | 自動註冊之 `ToolCallingAdvisor` 的順序。 | `HIGHEST_PRECEDENCE + 300` |
| `spring.ai.tools.observations.include-content` | 工具觀測指標是否包含工具引數與結果。 | `false` |