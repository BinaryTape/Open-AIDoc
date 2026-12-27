---
title: "定義工具"
---

# 定義工具 {#_title}

## 定義工具 {#defining-tools}

Spring AI 提供了三種定義工具的方式，從最高階到最明確：

| 風格 | 適用情境 | 章節 |
| --- | --- | --- |
| 宣告式 `@Tool` | 你擁有該方法且希望樣板設定最少 | [Declarative](#declarative-tool) |
| `MethodToolCallback` | 你需要對基於方法的工具有程式化控制能力 | [Programmatic: Method](#method-tool-callback) |
| `FunctionToolCallback` | 你想要公開 `Function` / `Supplier` / `Consumer` 的 Lambda 或方法參照 | [Programmatic: Function](#function-tool-callback) |

這三種方式都會產生流經同一迴圈的 `ToolCallback` 執行個體。
你可以自由混合搭配使用不同的風格。

### 宣告式：`@Tool` {#declarative-tool}

使用 `@Tool` 標註任何方法 —— public、package-private、private；static 或實例方法：

```java
class WeatherTools {

    @Tool(description = "Get the current weather for a given city")
    public String getWeather(String city) {
        return weatherService.fetch(city);
    }
}
```

`@Tool` 註解支援：

- `name` — 工具名稱。
  預設為方法名稱。
  在提供給模型的工具集中必須是唯一的。
- `description` — 工具的功能以及何時使用它。
  強烈建議填寫；如果沒有提供，描述將會是方法名稱，這通常無法讓模型清楚知道何時該呼叫此工具。
- `returnDirect` — 將結果直接傳回給呼叫者，而不是反饋給模型。
  請參閱 [Return Direct](./reference.md#return-direct)。
- `requiresConfirmation` — 在執行工具呼叫之前暫停工具呼叫迴圈，以便人員允許或拒絕該呼叫。
  請參閱 [Tool Call Confirmation](./confirmation.md)。
- `resultConverter` — 要使用的 `ToolCallResultConverter`。
  請參閱 [Result Conversion](./reference.md#result-conversion)。

::: info
對於 AOT 編譯（GraalVM 原生映像），包含 `@Tool` 方法的類別必須是 Spring bean（例如 `@Component`）。
否則，請使用 `@RegisterReflection(memberCategories = MemberCategory.INVOKE_DECLARED_METHODS)` 進行標註。
:::

加入 `@ToolParam` 來描述個別參數：

```java
class WeatherTools {

    @Tool(description = "Get the weather for a city at a specific time")
    public String getWeather(
            @ToolParam(description = "City name") String city,
            @ToolParam(description = "Time in ISO-8601 format", required = false) String at) {
        return weatherService.fetch(city, at);
    }
}
```

預設情況下，所有參數都是必填的。
`@ToolParam(required = false)` 或 `@Nullable` 可將參數設定為選用。
如需完整的架構自訂選項，請參閱 [JSON Schema](./reference.md#json-schema)。

### 程式化：`MethodToolCallback` {#method-tool-callback}

對於動態工具註冊 —— 當你無法控制原始碼類別，或者想要在執行階段建構工具定義時 —— 請使用 `MethodToolCallback`：

```java
Method method = ReflectionUtils.findMethod(WeatherTools.class, "getWeather", String.class);

MethodToolCallback callback = MethodToolCallback.builder()
    .toolDefinition(ToolDefinitions.builder(method)
        .description("Get the current weather for a given city")
        .build())
    .toolMethod(method)
    .toolObject(new WeatherTools())
    .build();
```

對於實例方法，`toolObject` 是必需的；對於 static 方法則是選用的。
如需完整的 builder API，請參閱 [Tool Specification Reference](./reference.md#tool-specification-reference)。

### 程式化：`FunctionToolCallback` {#function-tool-callback}

對於基於 `Function`、`Supplier`、`Consumer` 或 `BiFunction` 的工具 —— 包括 Lambda 與方法參照 —— 請使用 `FunctionToolCallback`：

```java
FunctionToolCallback callback = FunctionToolCallback.builder("currentWeather", weatherService::getWeather)
    .description("Get the weather in location")
    .inputType(WeatherRequest.class)
    .build();
```

工廠方法接受名稱與函式參照。
Builder 則負責設定描述以及輸入型別（用於產生 JSON schema）。

### `ToolCallback` Bean {#tool-callback-beans}

將工具定義為一次 `ToolCallback` bean，並在需要的地方進行注入，然後透過 `.tools(…)` 傳遞。
Spring AI 也會向 `ToolCallbackResolver` 註冊 `ToolCallback` bean，當啟用[解析備援](./reference.md#tool-resolution)時，它會依名稱解析工具：

```java
@Configuration(proxyBeanMethods = false)
class WeatherToolsConfig {

    @Bean
    ToolCallback currentWeather(WeatherService weatherService) {
        return FunctionToolCallback.builder("currentWeather", weatherService::getWeather)
            .description("Get the weather in location")
            .inputType(WeatherRequest.class)
            .build();
    }
}
```

注入該 bean 並傳遞給 `ChatClient`：

```java
@Autowired ToolCallback currentWeather;

ChatClient.create(chatModel)
    .prompt("What's the weather in Copenhagen?")
    .tools(currentWeather)
    .call()
    .content();
```

::: info
Spring AI 2.0 移除了 `SpringBeanToolCallbackResolver` 模式，在該模式中，單純的 `Function` bean 是透過 `toolNames(&#8230;&#8203;)` 依名稱解析。
工具現在必須註冊為明確的 `ToolCallback` bean。
請參閱 [Upgrading Tool Calling from 1.x to 2.0](../upgrading/spring-ai-2-0.md#tool-calling-1x-to-2x)。
:::

## 將工具傳遞給 ChatClient {#passing-tools}

`ChatClient` 提供了兩種提供工具的方法：

```java
// 每次呼叫 — 工具僅適用於此單一請求
chatClient.prompt(...)
    .tools(new WeatherTools(), currentWeather)
    .call();

// 作為預設值 — 工具適用於以此用戶端建構的每個請求
ChatClient client = ChatClient.builder(chatModel)
    .defaultTools(new WeatherTools(), currentWeather)
    .build();
```

兩種方法都支援***異質（heterogeneous）***型別：它們接受帶有 `@Tool` 註解的 POJO 執行個體、`ToolCallback` 執行個體、`ToolCallbackProvider` 執行個體，以及包含這些任何一項的陣列或集合。
你可以在單次呼叫中自由混合使用不同風格。

每次呼叫的 `.tools(…)` 會***附加（appends）***到用戶端的預設工具中 —— 它不會取代它們。
發送給模型的最終工具清單是 `.defaultTools(…)` 與呼叫點所新增之任何 `.tools(…)` 的聯集。

::: warning
預設工具在從同一個 `ChatClient.Builder` 建構的每個請求之間共享。
它們適用於應該隨時可用的工具，但如果使用不當也可能帶來危險 —— 具風險層級和破壞性的工具通常應該在每次呼叫時單獨新增，而非作為預設值。
:::

::: info
在底層 `ChatModel` 上透過 `ToolCallingChatOptions.toolCallbacks(&#8230;&#8203;)` 註冊的工具***會***被請求層級的工具清單覆寫。
有關優先順序規則，請參閱 [ChatModel Tool Calling](./chatmodel.md)。
:::