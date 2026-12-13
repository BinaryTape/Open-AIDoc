# 工具呼叫 (Tool Calling)

*工具呼叫 (Tool calling)* — 即 AI 模型叫用應用程式定義的函式並根據其結果採取行動的能力 — 是代理式 (agentic) AI 系統不可或缺的建構基石。只能生成文字的模型只是一個聊天機器人；而能夠探索資訊、採取行動並持續循環直到達成目標的模型才是一個代理 (Agent)。

![代理循環](/spring-ai/tools/spring-ai-agent-loop.png)

工具廣泛用於兩個主要目的：

- ***資訊檢索 (Information retrieval)*** — 使用來自資料庫、Web 服務、檔案系統或搜尋引擎的資料來擴充模型的知識庫。例如：擷取當前天氣、查詢客戶記錄、查詢最新新聞。
- ***採取行動 (Taking action)*** — 在您的系統中執行操作。例如：傳送電子郵件、預訂航班、更新記錄、觸發工作流程。

儘管我們將「工具呼叫」視為一種模型功能，但工具呼叫的邏輯實際上是由應用程式所掌控。模型可以請求工具呼叫並提供輸入引數；應用程式則負責執行工具並傳回結果。模型永遠不會直接存取工具背後的 API — 這是一個關鍵的安全考量。

## 架構概觀 {#_architecture_overview}

Spring AI 2.0 將工具呼叫循環轉變為 `ChatClient` 顧問鏈 (advisor chain) 中一等、可組合的組件。流程一覽：

1. 您定義工具（[定義工具](#defining-tools)）並將其傳遞給 `ChatClient`。
2. `ChatClient` 自動註冊驅動該循環的 `ToolCallingAdvisor`（[工具呼叫循環](#the-tool-calling-loop)）。
3. 模型決定要呼叫哪些工具；`ToolCallingManager` 執行它們；此循環會持續進行，直到模型產生不包含工具呼叫的回應為止。
4. 鏈中的其他顧問 — 記憶體、可觀測性、重試、自訂邏輯 — 透過單一設定與循環組合：***顧問順序 (advisor ordering)***（[記憶體與工具循環](#memory-and-the-tool-loop)）。

::: info
此架構取代了 Spring AI 1.x 中每個 `ChatModel` 獨立的工具執行循環。對於底層使用案例，仍支援直接呼叫 `ChatModel` — 請參閱 [ChatModel 工具呼叫](./tools/chatmodel-tool-calling.md)。
:::

::: tip
請查看 [Chat Model 比較](./chat/comparison.md)以了解哪些模型支援工具呼叫。
:::

## 快速入門 {#quick-start}

透過使用 `@Tool` 註解方法來定義工具：

```java
import org.springframework.ai.tool.annotation.Tool;
import org.springframework.context.i18n.LocaleContextHolder;

class DateTimeTools {

    @Tool(description = "Get the current date and time in the user's timezone")
    String getCurrentDateTime() {
        return LocalDateTime.now().atZone(LocaleContextHolder.getTimeZone().toZoneId()).toString();
    }

    @Tool(description = "Set a user alarm for the given time, provided in ISO-8601 format")
    void setAlarm(String time) {
        LocalDateTime alarmTime = LocalDateTime.parse(time, DateTimeFormatter.ISO_DATE_TIME);
        System.out.println("Alarm set for " + alarmTime);
    }
}
```

透過 `.tools()` 將工具傳遞給 `ChatClient`，並提出需要使用這些工具的問題：

```java
ChatModel chatModel = ...

String response = ChatClient.create(chatModel)
        .prompt("Can you set an alarm 10 minutes from now?")
        .tools(new DateTimeTools())
        .call()
        .content();
```

模型決定呼叫 `getCurrentDateTime()`，接著使用計算出的時間呼叫 `setAlarm(…)`。Spring AI 會自動處理完整的往返流程。

## 定義工具 {#defining-tools}

Spring AI 提供三種定義工具的方法，從最高階到最明確：

| 風格 | 適用時機 | 章節 |
| --- | --- | --- |
| 宣告式 `@Tool` | 您擁有該方法並希望盡可能減少樣板程式碼 | [宣告式](#declarative-tool) |
| `MethodToolCallback` | 您需要對基於方法的工具進行程式化控制 | [程式化：Method](#method-tool-callback) |
| `FunctionToolCallback` | 您想要公開 `Function` / `Supplier` / `Consumer` Lambda 或方法參照 | [程式化：Function](#function-tool-callback) |

這三種方式都會產生流經同一循環的 `ToolCallback` 執行個體。您可以自由混用不同風格。

### 宣告式：`@Tool` {#declarative-tool}

使用 `@Tool` 註解任何方法 — 無論是 public、package-private、private；static 或執行個體方法：

```java
class WeatherTools {

    @Tool(description = "Get the current weather for a given city")
    public String getWeather(String city) {
        return weatherService.fetch(city);
    }
}
```

`@Tool` 註解支援：

- `name` — 工具名稱。預設為方法名稱。在提供給模型的工具集中必須是唯一的。
- `description` — 工具的功能以及何時使用它。強烈建議提供；若沒有它，模型將沒有指引來判斷何時呼叫該工具。
- `returnDirect` — 將結果直接傳回給呼叫者，而不是反饋給模型。請參閱[直接傳回](#return-direct)。
- `requiresConfirmation` — 在工具呼叫執行前暫停工具呼叫循環，以便由人員允許或拒絕。請參閱[工具呼叫確認](./tools/tool-call-confirmation.md)。
- `resultConverter` — 要使用的 `ToolCallResultConverter`。請參閱[結果轉換](#result-conversion)。

::: info
對於 AOT 編譯 (GraalVM 原生映像)，包含 `@Tool` 方法的類別必須是 Spring Bean（例如 `@Component`）。否則，請使用 `@RegisterReflection(memberCategories = MemberCategory.INVOKE_DECLARED_METHODS)` 對其進行註解。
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

預設情況下所有參數皆為必填。使用 `@ToolParam(required = false)` 或 `@Nullable` 可將參數設為選填。有關完整的結構描述自訂選項，請參閱 [JSON 結構描述](#json-schema)。

### 程式化：`MethodToolCallback` {#method-tool-callback}

對於動態工具註冊 — 當您無法控制原始碼類別，或者想要在執行期建置工具定義時 — 請使用 `MethodToolCallback`：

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

執行個體方法必須提供 `toolObject`，static 方法則為選填。有關完整的 builder API，請參閱[工具規格參考](#tool-specification-reference)。

### 程式化：`FunctionToolCallback` {#function-tool-callback}

對於由 `Function`、`Supplier`、`Consumer` 或 `BiFunction` 支援的工具（包含 Lambda 和方法參照），請使用 `FunctionToolCallback`：

```java
FunctionToolCallback callback = FunctionToolCallback.builder("currentWeather", weatherService::getWeather)
    .description("Get the weather in location")
    .inputType(WeatherRequest.class)
    .build();
```

工廠方法接受名稱與函式參照。Builder 則用來設定描述與輸入型別（用於 JSON 結構描述產生）。

### `ToolCallback` Bean {#tool-callback-beans}

Spring AI 會自動探索應用程式上下文中的 `ToolCallback` Bean，並透過 `ToolCallbackResolver` 公開以供依名稱查詢。將工具定義一次為 `@Bean`，即可在需要處進行注入：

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

注入並將 Bean 傳遞給 `ChatClient`：

```java
@Autowired ToolCallback currentWeather;

ChatClient.create(chatModel)
    .prompt("What's the weather in Copenhagen?")
    .tools(currentWeather)
    .call()
    .content();
```

::: info
Spring AI 2.0 移除了過去純 `Function` Bean 透過 `toolNames(&#8230;&#8203;)` 依名稱解析的 `SpringBeanToolCallbackResolver` 模式。現在工具必須明確註冊為 `ToolCallback` Bean。請參閱[從 1.x 升級工具呼叫至 2.0](../upgrade-notes.md#tool-calling-1x-to-2x)。
:::

## 將工具傳遞給 ChatClient {#passing-tools}

`ChatClient` 公開了兩個提供工具的方法：

```java
// 每次呼叫 — 工具僅適用於此單一請求
chatClient.prompt(...)
    .tools(new WeatherTools(), currentWeather)
    .call();

// 作為預設值 — 從此客戶端建置的每個請求皆可使用這些工具
ChatClient client = ChatClient.builder(chatModel)
    .defaultTools(new WeatherTools(), currentWeather)
    .build();
```

這兩種方法皆具備***異質性 (heterogeneous)***：它們接受帶有 `@Tool` 註解的 POJO 執行個體、`ToolCallback` 執行個體、`ToolCallbackProvider` 執行個體，以及上述任何項目的陣列或集合。您可以在單次呼叫中混用不同風格。

每次呼叫的 `.tools(…)` 會***附加***到客戶端的預設工具中 — 它不會取代預設值。最終發送給模型的工具清單是 `.defaultTools(…)` 與呼叫點新增的任何 `.tools(…)` 的聯集。

::: warning
預設工具在從同一個 `ChatClient.Builder` 建置的每個請求之間共享。它們適用於應始終可用的工具，但如果粗心使用也可能造成危險 — 具風險等級或破壞性的工具通常應按個別呼叫添加，而不是作為預設工具。
:::

::: info
透過底層 `ChatModel` 上的 `ToolCallingChatOptions.toolCallbacks(&#8230;&#8203;)` 註冊的工具***會***被請求層級的工具清單覆寫。優先級規則請參閱 [ChatModel 工具呼叫](./tools/chatmodel-tool-calling.md)。
:::

## 工具呼叫循環 {#the-tool-calling-loop}

當您在 `ChatClient` 請求上呼叫 `.call()` 或 `.stream()` 時，該請求會流經顧問鏈。由 `DefaultChatClient` 自動註冊的 `ToolCallingAdvisor` 負責掌控工具執行的生命週期：

![Tool Calling Advisor 流程](/spring-ai/tools/spring-ai-tool-calling-advisor-flow.png)

1. 顧問將請求發送給模型，其中包含所有已註冊的工具定義。
2. 模型決定是否呼叫任何工具並傳回回應。
3. 如果回應包含工具呼叫，顧問會：

   1. 將其移交給 `ToolCallingManager`，後者會尋找相符的 `ToolCallback` 並加以執行。
   2. 將工具結果附加到對話歷程記錄中。
   3. 將更新後的歷程記錄發送回模型。

4. 重複步驟 2–3，直到模型產生不包含工具呼叫的回應；該回應將傳回給呼叫者。

完全支援阻塞模式 (`.call()`) 與串流模式 (`.stream()`)。

`ToolCallingAdvisor` 是一個***遞迴顧問 (recursive advisor)*** — 它會在每次循環反覆運算中重新進入下游顧問鏈。相同的機制也驅動了結構化輸出驗證重試及任何其他循環顧問模式。有關底層模式，請參閱[遞迴顧問](./advisors-recursive.md)。

`DefaultChatClient` 強制要求鏈中***恰好只能存在一個 `ToolAdvisor`***。嘗試註冊第二個將會失敗並擲出明確錯誤。

有關完整的 `ToolCallingAdvisor` builder API、掛鉤方法與組態選項，請參閱 [ToolCallingAdvisor](./tools/tool-calling-advisor.md)。

### 串流工具呼叫引數 {#streaming-tool-call-arguments}

在進行串流時，API 支援串流工具呼叫引數的聊天模型（Anthropic、OpenAI Chat Completions 與 Responses、Amazon Bedrock Converse、DeepSeek）也會將這些引數串流傳遞給呼叫者，以便 UI 可以在模型仍在產生引數的同時，顯示模型正在呼叫哪個工具及其引數。
每個引數增量 (delta) 都會作為包含標記為 partial 的 `ToolCallPart`（請參閱 `StreamingParts`）區塊到達，其中包含該呼叫的 id 與名稱，且僅帶有新的引數片段。
呼叫的第一個增量可能已經帶有引數，也可能尚未包含引數。
將一個呼叫的所有片段合併在一起即為其完整引數，而單一片段通常不是有效的 JSON。
完整的工具呼叫仍可能略有不同：例如 Bedrock 會將沒有引數的呼叫補全為 `{}`。
若呼叫的 id 與名稱是在分開的增量中送達（某些與 OpenAI 相容的伺服器會如此發送），則 OpenAI Chat Completions 或 DeepSeek 不會串流任何增量，僅有其完整的工具呼叫會送達。

部分 (partial) 的 `ToolCallPart` 並非完整的工具呼叫：`AssistantMessage.getToolCalls()` 與 `hasToolCalls()` 會跳過它，因此 `ToolCallingManager` 絕不會執行它，且 `MessageAggregator` 也不會聚合它，記憶體顧問更不會將其保存。
聊天模型稍後會在同一個回應中發出完整的工具呼叫，而 `ToolCallingAdvisor` 會照常執行它，並如以往一樣將該區塊排除在串流之外。

```java
chatClient.prompt("Write a hello world script to hello.py")
    .tools(new FileTools())
    .stream()
    .chatResponse()
    .subscribe(response -> response.getResults().forEach(generation -> {
        for (MessagePart part : generation.getOutput().getParts()) {
            if (part instanceof ToolCallPart toolCallPart && StreamingParts.isPartial(part)) {
                ToolCall delta = toolCallPart.toolCall();
                ui.showToolCallProgress(delta.id(), delta.name(), delta.arguments());
            }
        }
    }));
```

`.stream().content()` 不受影響：引數增量區塊不攜帶任何文字。

## 記憶體與工具循環 {#memory-and-the-tool-loop}

::: info
自 2.1.0 起已棄用 `MessageChatMemoryAdvisor` 與 `ChatMemory` API，並將於 3.0.0 中移除，改用[工作階段記憶體 (session memory)](./session.md)；請參閱[遷移至工作階段記憶體](./chat-memory.md#chat-memory-migration)。
工作階段記憶體顧問預設位於循環內部；請參閱 [ChatClient 整合](./session/chat-client.md)。
:::

您將 `MessageChatMemoryAdvisor` 相對於 `ToolCallingAdvisor`（預設順序為 `HIGHEST_PRECEDENCE + 300`）放置的位置，決定了記憶體儲存區捕獲多少對話上下文。

### 循環外部（預設） {#outside-the-loop}

`MessageChatMemoryAdvisor` 的預設順序為 `HIGHEST_PRECEDENCE + 200` — 低於 `ToolCallingAdvisor`，這使其位於循環***外部***。記憶體顧問會：

- 在循環開始前載入歷程記錄一次。
- 循環完成後僅保留最後的使用者訊息與最後的助手訊息。
- 絕不會看到工具呼叫請求或工具回應訊息。

這是安全的預設設定，適用於每個 `ChatMemoryRepository` 實作。這也符合 Spring AI 1.x 的行為，在 1.x 中工具循環存在於各個 `ChatModel` 內部，記憶體無法觀察到工具訊息。

```java
var chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory).build())  // 預設位於循環外部
    .build();
```

### 循環內部 {#inside-the-loop}

為了在後續回合中為模型提供完整的工具逐字稿 — 讓其能夠推論已經嘗試過什麼、呼叫了哪些工具以及它們傳回了什麼 — 可以透過給予大於 `ToolCallingAdvisor.DEFAULT_ORDER` 的順序，將記憶體顧問放置在循環***內部***：

```java
var chatMemoryAdvisor = MessageChatMemoryAdvisor.builder(chatMemory)
    .order(BaseAdvisor.HIGHEST_PRECEDENCE + 400)  // 位於 ToolCallingAdvisor 內部（之後）
    .build();

var chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(chatMemoryAdvisor)
    .build();
```

為了避免重複寫入，當記憶體顧問位於循環內部時，必須停用 `ToolCallingAdvisor` 的內部對話歷程記錄。***使用自動註冊的 `ToolCallingAdvisor` 時，這是自動處理的*** — `DefaultChatClient` 會偵測循環內的任何 `MemoryAdvisor`，並在無需額外設定的情況下停用內部歷程記錄。如果您手動建構 `ToolCallingAdvisor`，請自行在 builder 上呼叫 `.disableInternalConversationHistory()`。

::: info
停用內部歷程記錄只會改變每輪轉發給鏈其餘部分的內容 — 無論如何，[工具呼叫限制](#tool-call-limits)仍會看到當前回合的完整歷程記錄，因此即使記憶體顧問巢狀於循環內部，限制功能也能繼續正常運作。
:::

![ChatMemoryAdvisor 位於 ToolCallingAdvisor 循環內部](/spring-ai/tools/spring-ai-tool-calling-with-inside-memory.png)

### 後端相容性 {#backend-compatibility}

並非每個 `ChatMemoryRepository` 都能保存工具訊息。儲存庫必須知道如何將 `ToolResponseMessage` 與工具呼叫請求訊息與普通的使用者和助手回合一同序列化 — 而目前多數實作僅對後者建模。

自 2.0 起，支援完整訊息集的內建儲存庫包括：

- [InMemoryChatMemoryRepository](./chat-memory.md#_in_memory_repository)
- [RedisChatMemoryRepository](./chat-memory.md#_redischatmemoryrepository)
- [Neo4jChatMemoryRepository](./chat-memory.md#_neo4j_chatmemoryrepository)

上述任何一個放在循環內部都是安全的。

::: tip
若需要支援完整工具訊息、事件記錄 (event log) 與輪次感知壓縮的 JDBC 持久化支援，請使用[工作階段記憶體](./session.md)及其 [JDBC 儲存庫](./session/jdbc.md)。
:::

## 擴充至數百個工具 {#scaling-to-hundreds-of-tools}

預設的 `ToolCallingAdvisor` 會在每次請求時將所有已註冊的工具定義發送給模型。在工具庫規模較小時這沒問題。但在 30 個以上工具的情況下 — 或者在單一工作階段可能彙總數百個工具定義的多伺服器 MCP 設定中 — 這會導致上下文膨脹、準確度下降以及不必要的權杖 (token) 成本。

`ToolSearchToolCallingAdvisor` 是一個隨插即用的替代方案，它實作了**漸進式工具揭露 (progressive tool disclosure)** 模式：每個工作階段對完整工具集建立一次索引，且僅注入一個內建的 `toolSearchTool`，模型使用該工具透過自然語言查詢來檢索相關工具。只有探索到的工具才會包含在後續請求中。

只需啟用單一屬性：

```properties
spring.ai.chat.client.tool-search-advisor.enabled=true
```

有關完整設定、索引策略、工作階段 ID 語意與調校選項，請參閱[工具搜尋工具](./tools/tool-search-tool.md)。

## MCP 工具 {#mcp-tools}

[Model Context Protocol](https://modelcontextprotocol.io) (MCP) 是一種標準化規範，讓 AI 應用程式能取用遠端伺服器的工具、資源與提示 (prompts)。Spring AI 雙向整合了 MCP：您的應用程式可以取用來自 MCP 伺服器的工具，也可以將自己的工具公開給 MCP 用戶端。

### 取用 MCP 伺服器工具 {#consuming-mcp-server-tools}

新增 MCP 用戶端 starter 並設定與一或多個 MCP 伺服器的連線：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-client</artifactId>
</dependency>
```

```properties
spring.ai.mcp.client.stdio.connections.my-server.command=npx
spring.ai.mcp.client.stdio.connections.my-server.args=-y,@modelcontextprotocol/server-everything
```

自動設定會連線到所有已設定的伺服器，探索其工具，並將它們公開為 `SyncMcpToolCallbackProvider` Bean（若為非同步用戶端類型則為 `AsyncMcpToolCallbackProvider`）。

::: info
MCP 提供者特意***未***與 `ChatClient` 自動註冊 — 它們實作了 `ToolCallbackProvider`，但預先列出工具會強制在啟動時向每個連線的 MCP 伺服器發出網路往返。請明確注入提供者並進行連接：
:::

```java
@Autowired SyncMcpToolCallbackProvider mcpTools;

// 一次設定，作為每個請求的預設工具
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultTools(mcpTools)
    .build();

// 或按每次呼叫提供
chatClient.prompt()
    .user("Search the web for the latest Spring AI release notes")
    .tools(mcpTools)
    .call()
    .content();
```

工具回呼自動設定預設已啟用，並可透過 `spring.ai.mcp.client.toolcallback.enabled=false` 關閉。有關傳輸、安全性、篩選、名稱前綴產生等完整設定介面，請參閱 [MCP Client Boot Starter](./mcp/mcp-client-boot-starter-docs.md)。

### 將 Spring 工具公開為 MCP 伺服器 {#exposing-mcp-server-tools}

相反的方向 — 將您的 Spring Bean 公開為 MCP 工具 — 只需要使用 `@McpTool`（取代 `@Tool`）並新增 MCP 伺服器 starter：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server-webmvc</artifactId>
</dependency>
```

```java
@Component
public class WeatherTools {

    @McpTool(description = "Get the current weather for a given city")
    public String getWeather(
            @McpToolParam(description = "City name") String city) {
        return weatherService.fetch(city);
    }
}
```

自動設定會掃描帶有 `@McpTool` 註解的 Bean，為其參數產生 JSON 結構描述，並將其註冊到 MCP 伺服器。傳輸、安全性與可觀測性選項請參閱 [MCP Server Boot Starter](./mcp/mcp-server-boot-starter-docs.md)。

### 結合本機工具與 MCP 工具 {#combining-local-and-mcp-tools}

本機 `@Tool` 方法與遠端 MCP 工具共享相同的 `ToolCallback` 介面 — 模型與 `ToolCallingAdvisor` 並不區分它們。`.tools(…)` 與 `.defaultTools(…)` 在單次呼叫中接受這兩種型別，因此您可以自由混用：

```java
chatClient.prompt()
    .tools(new LocalTools(), mcpTools)
    .call()
    .content();
```

在混合設定中需要注意的幾點事項：

- ***名稱衝突僅在 MCP 端處理。*** `DefaultMcpToolNamePrefixGenerator` 會為跨 MCP 伺服器的重複名稱加上前綴，但它不知道本機 `@Tool` 方法。如果本機工具與遠端 MCP 工具名稱相同，您需要自行重新命名其中一個，或使用 `McpToolFilter` 捨棄遠端工具。
- ***限制公開的內容。*** MCP 工具來自外部來源，其介面您無法完全控制。`McpToolFilter` Bean 允許您根據伺服器識別資訊、工具名稱或描述來選擇哪些工具進入命名空間 — 這對於限制頻繁通訊或不受信任的 MCP 伺服器的影響範圍非常有用。

::: warning
只有當合併後的清單通過 `ChatClient` 時，兩個工具來源之間的名稱衝突才會被捕獲。
`.tools(…)` 與 `.defaultTools(…)` 會驗證完整的合併清單，若有任何兩個回呼共用相同名稱，則會擲出 `IllegalStateException`，因此這裡的衝突會導致請求失敗，而不是執行錯誤的工具。

如果您直接呼叫 `ChatModel.call()`/`.stream()`，或者使用手動組裝的 `ToolCallingChatOptions` 建置您自己的工具呼叫循環，則該驗證不會執行。
在該路徑上，工具執行僅依名稱解析：合併清單中排在前面的回呼將無訊息勝出，不會產生任何錯誤或日誌。
因此，剛好與受信任本機工具同名的遠端 MCP 工具可能會被執行。

如果您在 `ChatClient` 外部結合本機工具與 MCP 工具，請為來源保留命名空間以避免名稱衝突（請參閱[工具名稱前綴產生](./mcp/mcp-client-boot-starter-docs.md#mcp-tool-name-prefix-generation)），或者在使用前自行在合併清單上呼叫 `ToolCallingChatOptions.validateToolCallbacks(…)`。
:::

## 工具引數擴充 {#tool-argument-augmentation}

Spring AI 提供了動態擴充工具輸入結構描述以加入額外引數的公用程式。這讓您可以從模型擷取額外資訊 — 例如推理過程、信心度或元資料 — 而無需修改底層工具實作。模型會看到擴充後的結構描述並填寫額外欄位；您的程式碼透過消費者接收它們；原始工具則只接收其預期的引數，保持不變。

常見使用案例：

- ***內在思維 / 推理 (Inner thinking / reasoning)*** — 在執行工具前捕獲模型的逐步推理。
- ***記憶體增強 (Memory enhancement)*** — 擷取洞察以儲存在長期記憶體中。
- ***分析與追蹤 (Analytics &amp; tracking)*** — 收集元資料、使用者意圖或使用模式。
- ***多代理協調 (Multi-agent coordination)*** — 傳遞代理識別碼或協調整合訊號。

![工具引數擴充](/spring-ai/tools/spring-ai-tool-arg-augmenter.png)

### 快速入門 {#augmentation-quick-start}

將擴充引數定義為 Java Record：

```java
public record AgentThinking(
    @ToolParam(description = "Your reasoning for calling this tool", required = true)
    String innerThought,

    @ToolParam(description = "Confidence level (low, medium, high)", required = false)
    String confidence
) {}
```

使用 `AugmentedToolCallbackProvider` 包裝您的工具：

```java
AugmentedToolCallbackProvider<AgentThinking> provider = AugmentedToolCallbackProvider
    .<AgentThinking>builder()
    .toolObject(new WeatherTools())     // 包裝原始工具
    .argumentType(AgentThinking.class)  // 擴充結構描述型別
    .argumentConsumer(event -> {        // 擴充內容的選用消費者
        AgentThinking thinking = event.arguments();
        log.info("Tool: {} | Reasoning: {}", event.toolDefinition().name(), thinking.innerThought());
    })
    .removeExtraArgumentsAfterProcessing(true)
    .build();

ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultTools(provider)
    .build();
```

LLM 會看到帶有額外欄位的擴充結構描述。您的消費者會接收到 `AgentThinking` Record；原始工具則只接收其預期的引數。

### 核心組件 {#augmentation-components}

- `AugmentedToolCallbackProvider<T>` — 包裝工具物件或提供者，使用指定的 Record 型別擴充所有工具。
- `AugmentedToolCallback<T>` — 包裝個別 `ToolCallback` 執行個體。
- `AugmentedArgumentEvent<T>` — 包含供消費者使用的 `toolDefinition()`、`rawInput()` 與 `arguments()`。
- `ToolInputSchemaAugmenter` — 用於結構描述操作的底層公用程式。

`removeExtraArgumentsAfterProcessing` 選項（預設為 `true`）控制是否將擴充引數傳遞給原始工具。如果工具可以忽略額外欄位且您希望在輸入中保留它們，請將其設為 `false`。

## 使用者控制的工具執行 {#user-controlled-tool-execution}

自動註冊的循環涵蓋了大多數情況，但某些情境確實需要您親自掌控每次反覆運算：

- 依外部核准步驟閘控工具執行。
  對於由人員核准個別工具呼叫的情況，[工具呼叫確認](./tools/tool-call-confirmation.md)會保留循環且僅將其暫停。
- 將中繼進度轉發至 SSE 或 WebSocket 端點。
- 在各回合之間套用條件邏輯。
- 根據邊界訊號停止循環。

在請求上設定 `AdvisorParams.toolCallingAdvisorAutoRegister(false)` 即可針對個別呼叫退出自動循環。您將負責偵測 `ChatResponse` 中的工具呼叫，並透過 `ToolCallingManager` 執行它們：

```java
ChatClient chatClient = ...
ToolCallingManager toolCallingManager = ToolCallingManager.builder().build();

ToolCallback[] tools = ToolCallbacks.from(new WeatherTools());
ChatOptions chatOptions = ToolCallingChatOptions.builder().toolCallbacks(tools).build();

String question = "What is the weather in Amsterdam and Paris?";

// ToolCallingAdvisor 已停用 — 不會自動執行工具循環
ChatClientResponse response = chatClient.prompt()
    .user(question)
    .options(chatOptions)
    .advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))
    .call()
    .chatClientResponse();

Prompt prompt = new Prompt(List.of(new UserMessage(question)), chatOptions);

// 自行驅動循環 — 每次反覆運算皆可觀察且可中斷
while (response.chatResponse() != null && response.chatResponse().hasToolCalls()) {
    ToolExecutionResult result = toolCallingManager.executeToolCalls(prompt, response.chatResponse());
    prompt = new Prompt(result.conversationHistory(), chatOptions);
    response = chatClient.prompt()
        .messages(result.conversationHistory())
        .options(chatOptions)
        .advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))
        .call()
        .chatClientResponse();
}
```

相同的模式也適用於串流 API，其中每次反覆運算的區塊 `Flux` 可以轉發給訂閱者，同時使用 `ChatClientMessageAggregator` 進行聚合。完整的串流變體請參閱[使用者控制的串流](./tools/tool-calling-advisor.md#user-controlled-streaming)。

若要對自動設定的 `ChatClient` 的所有呼叫全域停用自動註冊，請設定：

```properties
spring.ai.chat.client.tool-calling.enabled=false
```

::: info
在框架外部自行驅動循環也會略過可觀測性、顧問組合以及單一 `ToolAdvisor` 的不變性約束。對於大多數需求（包括將中繼進度串流傳輸至 UI）而言，將自訂顧問放置在循環***內部***（請參閱[擴充循環](#extending-the-loop)）比完全退出更簡單且更具組合性。
:::

## 擴充循環：自訂 `ToolAdvisor` {#extending-the-loop}

工具循環並非黑箱。`ToolCallingAdvisor` 在明確定義的點公開了掛鉤方法，且 `DefaultChatClient` 的自動設定可無縫接受自訂實作。這與 `ToolSearchToolCallingAdvisor` 用來實作漸進式工具揭露的擴充點相同。

`ToolAdvisor` 是一個標記介面 (marker interface)：任何自訂工具呼叫顧問都必須實作它，以便 `DefaultChatClient` 識別它、強制執行單一顧問約束，並註冊它以取代預設顧問。

### 掛鉤方法 {#hook-methods}

基底 `ToolCallingAdvisor` 公開了四對受保護的掛鉤方法（call 與 stream 路徑各一對）：

| 掛鉤 | 觸發時機 |
| --- | --- |
| `doInitializeLoop` / `doInitializeLoopStream` | 第一次反覆運算前執行一次 |
| `doBeforeCall` / `doBeforeStream` | 每次反覆運算前 |
| `doAfterCall` / `doAfterStream` | 每次反覆運算後 |
| `doFinalizeLoop` / `doFinalizeLoopStream` | 循環結束後執行一次 |

`ToolSearchToolCallingAdvisor` 使用 `doInitializeLoop` 為工具集建立索引並擴充系統訊息，並使用 `doBeforeCall` 僅注入迄今為止探索到的工具。任何自訂子類別皆遵循相同的模式。

自訂循環的常見使用案例：

- ***核准閘 (Approval gate)*** — 在執行破壞性工具前暫停並等待人工確認。
- ***可觀測性 (Observability)*** — 將每個工具呼叫的結構化事件發送到旁路通道。
- ***預算強制執行 (Budget enforcement)*** — 計算每個工作階段的權杖或 LLM 呼叫次數，並在超出限制時中止。
- ***自訂工具解析 (Custom tool resolution)*** — 從啟動時無法使用的動態來源解析工具。

### 自動設定整合 {#custom-tool-advisor-autoconfig}

自訂 `ToolAdvisor` 實作可插入自動設定系統，無需任何手動 `ChatClient` 連接。擴充點是 `ToolCallingAdvisor.Builder<?>` Bean。

`ChatClientAutoConfiguration` 宣告了一個由 `@ConditionalOnMissingBean` 保護的預設 `ToolCallingAdvisor.Builder<?>` Bean。若要取代它，請在於 `ChatClientAutoConfiguration` ***之前***執行的自動設定中，註冊您自己的 `ToolCallingAdvisor.Builder<?>` Bean（型別為基底 `ToolCallingAdvisor.Builder<?>`）：

```java
@AutoConfiguration(beforeName = "org.springframework.ai.model.chat.client.autoconfigure.ChatClientAutoConfiguration")
@ConditionalOnProperty(prefix = "my.advisor", name = "enabled", havingValue = "true")
public class MyToolAdvisorAutoConfiguration {

    @Bean
    @ConditionalOnMissingBean
    ToolCallingAdvisor.Builder<?> toolCallingAdvisorBuilder(ToolCallingManager toolCallingManager) {
        return MyCustomToolCallingAdvisor.builder()
            .toolCallingManager(toolCallingManager);
    }
}
```

接著 `ChatClient.Builder` 會以透明方式使用您的自訂 builder 來自動註冊您的顧問。`ToolSearchToolCallingAdvisor` 的自動設定正是使用這種機制。

有關完整的 `ToolCallingAdvisor` builder API 與掛鉤簽章，請參閱 [ToolCallingAdvisor](./tools/tool-calling-advisor.md)。

## 工具規格參考 {#tool-specification-reference}

上述章節涵蓋了定義與使用工具的常見路徑。此參考章節涵蓋底層介面與自訂點。

### `ToolCallback` {#tool-callback}

`ToolCallback` 介面將工具模型化：它攜帶模型看到的定義，以及在模型呼叫時叫用的執行邏輯。

```java
public interface ToolCallback {

    /** AI 模型用於決定何時以及如何呼叫該工具的定義。 */
    ToolDefinition getToolDefinition();

    /** 控制如何處理工具的元資料（例如 direct-return）。 */
    ToolMetadata getToolMetadata();

    /** 使用給定的 JSON 輸入執行並傳回結果。 */
    String call(String toolInput);

    /** 使用給定的輸入與工具上下文執行。 */
    String call(String toolInput, ToolContext toolContext);
}
```

Spring AI 提供 `MethodToolCallback` 與 `FunctionToolCallback` 作為內建實作。當您需要完全控制時，請直接實作 `ToolCallback` — 例如代理遠端工具來源（如 MCP 整合所做的那樣）。

### `ToolDefinition` {#tool-definition}

`ToolDefinition` 是模型看到的約定：名稱、描述與輸入結構描述。

```java
public interface ToolDefinition {

    /** 在提供給模型的工具集中唯一的工具名稱。 */
    String name();

    /** 模型用於決定何時呼叫該工具的描述。 */
    String description();

    /** 工具輸入參數的 JSON 結構描述。 */
    String inputSchema();
}
```

使用 `ToolDefinition.builder()` 進行建置：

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

對於基於方法的工具，`ToolDefinitions.from(method)` 會自動產生定義。類別帶有 `@Tool` 註解？註解的名稱與描述將覆寫預設的方法名稱。

### JSON 結構描述 {#json-schema}

輸入結構描述會告訴模型如何呼叫該工具。Spring AI 的 `JsonSchemaGenerator` 會根據方法或函式的參數清單產生結構描述，並支援多種自訂註解。

***參數描述***

使用以下任一註解（Spring AI 的註解具有最高優先級）：

- `@ToolParam(description = "…")` — Spring AI
- `@JsonClassDescription(description = "…")` — Jackson
- `@JsonPropertyDescription(description = "…")` — Jackson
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

***必填 vs 選填***

預設情況下每個參數都是必填的。可透過以下方式將參數設為選填（依優先順序排列）：

- `@ToolParam(required = false)` — Spring AI
- `@JsonProperty(required = false)` — Jackson
- `@Schema(required = false)` — Swagger
- `@Nullable` — Spring Framework / JSpecify

::: warning
定義正確的必填狀態對於減少模型幻覺至關重要。標記為必填的參數會強制模型提供值；選填參數則允許模型省略。如果您將某個參數標記為必填，但模型無從得知其值，它將會憑空捏造一個值。
:::

### 工具上下文 (Tool Context) {#tool-context}

`ToolContext` 允許您將非模型的資料（租戶 ID、使用者 ID、請求範圍）傳遞給工具方法。這些資料***不會***發送給模型 — 純粹供工具內部使用。

![工具上下文](/spring-ai/tools/tool-context.jpg)

聊天請求包含工具定義加上工具上下文，Spring AI 僅將工具定義發送給模型 (1)。
模型決定呼叫工具並將工具呼叫請求傳回給 Spring AI (2)，後者將其指派給相符的工具 (3)。
工具上下文在叫用時直接交給工具 (3")，因此它完全不會經過模型就到達工具。
工具將其結果傳回給 Spring AI (4)，後者將該結果發送回模型 (5)，模型的最終回答作為聊天回應傳回 (6)。

在以下範例中，傳遞給 `.toolContext()` 的 `Map.of("tenantId", "acme")` 是步驟 (1) 中的工具上下文，`getCustomerInfo` 在步驟 (3") 透過其 `ToolContext` 參數讀取它 — `tenantId` 到達工具而從未暴露給模型。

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

如果 `toolContext` 同時設定為預設值以及在呼叫點設定，這兩個 Map 將會合併；執行期的值優先於預設值。

### 直接傳回 (Return Direct) {#return-direct}

預設情況下，工具呼叫的結果會送回給模型，以便模型可以繼續對話。透過設定 `returnDirect = true`，結果會略過模型直接傳回給呼叫者 — 這在工具的輸出即為最終答案（例如 RAG 檢索）且額外的往返只會增加延遲而毫無價值時特別有用。

![將工具呼叫結果直接傳回給呼叫者](/spring-ai/tools/return-direct.jpg)

對於宣告式工具：

```java
@Tool(description = "Retrieve customer information", returnDirect = true)
Customer getCustomerInfo(Long id) { ... }
```

對於程式化工具，透過 `ToolMetadata` 設定 `returnDirect`：

```java
ToolMetadata toolMetadata = ToolMetadata.builder()
    .returnDirect(true)
    .build();
```

::: info
如果模型在單一輪次中請求多個工具呼叫，只有當***所有***被呼叫的工具都具備 `returnDirect = true` 時，才會採用 `returnDirect`。否則，結果都會被發送回模型。
:::

### 結果轉換 {#result-conversion}

工具結果會由 `ToolCallResultConverter` 轉換為 `String`（模型期望的格式）：

```java
@FunctionalInterface
public interface ToolCallResultConverter {
    String convert(Object result, Type returnType);
}
```

預設的 `DefaultToolCallResultConverter` 使用 Jackson 來序列化結果。可在 `@Tool` 註解 (`resultConverter`) 上或透過 `ToolMetadata` 設定自訂轉換器。

### 方法工具限制 {#method-tool-limitations}

使用 `MethodToolCallback` 時，不支援某些型別作為方法參數或傳回值：

- `Optional` — 請改用 `@Nullable` 或 `@ToolParam(required = false)`。
- 非同步型別 (`CompletableFuture`, `Future`)。
- 反應式 (Reactive) 型別 (`Flow`, `Mono`, `Flux`)。
- 函式型別 (`Function`, `Supplier`, `Consumer`)。

這些型別無法序列化給模型，且沒有模型可以解讀的結構描述表示形式。

### 例外狀況處理 {#exception-handling}

當工具擲出例外狀況時，該例外狀況會包裝在 `ToolExecutionException` 中並移交給 `ToolExecutionExceptionProcessor`：

```java
@FunctionalInterface
public interface ToolExecutionExceptionProcessor {
    String process(ToolExecutionException exception);
}
```

處理器有兩種選擇：產生一則錯誤訊息由框架反饋給模型（讓模型可以恢復或致歉），或者重新擲出例外狀況交由呼叫者處理。

預設的 `DefaultToolExecutionExceptionProcessor`：

- 將任何 `RuntimeException` 的訊息發送回模型。
- 一律重新擲出受檢例外 (checked exceptions) 與 `Error`。

透過屬性進行設定：

<table>
<tbody>
<tr>
<td>

屬性

</td>
<td>

描述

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

若為 `true`，則會擲出所有工具錯誤供呼叫者處理。若為 `false`，錯誤會作為訊息發送回模型。

</td>
<td>

`false`

</td>
</tr>
</tbody>
</table>

或透過取代 Bean：

```java
@Bean
ToolExecutionExceptionProcessor toolExecutionExceptionProcessor() {
    return new DefaultToolExecutionExceptionProcessor(true);
}
```

::: info
如果您實作自己的 `ToolCallback`，請在執行失敗時從 `call()` 擲出 `ToolExecutionException` — 這正是處理器所期望的。
:::

### 工具呼叫限制 {#tool-call-limits}

`DefaultToolCallingManager` 限制了單個回合內呼叫工具的次數，以防範失控循環：

```java
ToolCallingManager toolCallingManager = ToolCallingManager.builder()
    .maxCallsPerTool(40)                           // 每個工具的預設值
    .maxCallsPerTool("search", 10)                  // 針對單一工具覆寫
    .excludeToolFromLimit("getCurrentWeather")      // 此工具無限制
    .maxTotalToolCalls(150)                         // 所有工具合併的上限
    .onLimitExceeded(ToolCallLimitBehavior.THROW)   // 或 RETURN_ERROR_RESPONSE
    .build();
```

即使未呼叫這些方法，上述預設值 (`DefaultToolCallingManager.DEFAULT_MAX_CALLS_PER_TOOL` / `DEFAULT_MAX_TOTAL_TOOL_CALLS`) 也會生效。使用 `unlimitedCallsPerTool()` / `unlimitedTotalToolCalls()` 可以完全停用上限。

#### 計數 {#_counting}

計數範圍僅限於當前回合：僅統計從最後一個 `UserMessage` 開始的 `ToolResponseMessage` 項目，因此由循環外部的 `ChatMemory` 顧問重播的歷程記錄絕不會擴大新回合的計數。管理器本身不會快取任何內容 — 每次呼叫時都會從 `prompt.getInstructions()` 重新計算計數，因此單一 `ToolCallingManager` 執行個體可以安全地在並行請求之間共享。這也意味著停用 `ToolCallingAdvisor` 的內部對話歷程記錄（請參閱[循環內部](#inside-the-loop)）對限制計數沒有影響 — 無論鏈的其餘部分修剪了什麼，它始終會看到完整的輪次歷程記錄。

#### 超出限制時的行為 {#_behavior_when_a_limit_is_exceeded}

`DefaultToolCallingManager` 會擲出 `ToolCallLimitExceededException`，其中攜帶工具名稱（若違反總數限制則為 `null`）、達到的限制以及當前批次中已執行的部分 `ToolExecutionResult`，因此不會捨棄任何已完成的工作。`ToolCallingAdvisor` 會捕獲該例外狀況並將違規情況作為最終回應傳回 - 單一 `Generation`（透過 `ex.buildGeneration()`），絕不會每個工具呼叫產生一個代，因此平行批次中較早成功的呼叫不會對僅讀取第一個結果的呼叫者隱瞞違規情況。其結束原因為 `ToolCallLimitExceededException.FINISH_REASON`，且批次中較早執行的任何成功工具呼叫都會保留在 `METADATA_PARTIAL_TOOL_RESPONSES` 元資料金鑰下，而不是被捨棄。

若使用 `onLimitExceeded(ToolCallLimitBehavior.RETURN_ERROR_RESPONSE)`，管理器會改為略過該呼叫並合成一個錯誤 `ToolResponse` — 與用於 `ToolExecutionException` 的機制相同 — 如此模型會被告知已達到限制，對話將繼續而非終止。如果您直接呼叫 `ToolCallingManager.executeToolCalls(…)` 而不是透過 `ToolCallingAdvisor`，這也是應該採用的選項。

透過屬性進行設定：

<table>
<tbody>
<tr>
<td>

屬性

</td>
<td>

描述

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

每回合單一工具的最大呼叫次數。`-1` 表示停用。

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

個別工具的覆寫；`-1` 表示豁免該工具。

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

不受單一工具限制約束的工具名稱。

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

每回合所有工具的最大呼叫總數。`-1` 表示停用。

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

## 工具解析 {#tool-resolution}

大多數情況下，工具是透過 `.tools(…)` 與 `.defaultTools(…)` 明確傳遞的。對於更具動態性的場景 — 在執行期依名稱解析 — Spring AI 使用 `ToolCallbackResolver`：

```java
public interface ToolCallbackResolver {

    @Nullable
    ToolCallback resolve(String toolName);
}
```

預設情況下，`StaticToolCallbackResolver` 會使用應用程式上下文中的所有 `ToolCallback` Bean，加上由 `ToolCallbackProvider` Bean 產生的工具進行自動設定（MCP 提供者除外，排除以避免預先列出 — 請參閱[取用 MCP 伺服器工具](#consuming-mcp-server-tools)）。

如果您需要不同的策略（基於資料庫、類別路徑掃描、遠端），請使用自訂 Bean 取代解析器：

```java
@Bean
ToolCallbackResolver toolCallbackResolver(List<ToolCallback> toolCallbacks) {
    return new StaticToolCallbackResolver(toolCallbacks);
}
```

解析器在內部由 `ToolCallingManager` 使用，以支援[顧問控制的執行](#the-tool-calling-loop)與[使用者控制的執行](#user-controlled-tool-execution)。

若要啟用此行為 — 即解析器已知但未附加至請求的工具可以依名稱解析並執行 — 請啟用解析備援 (resolution fallback)：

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

描述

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

若為 `true`，請求中缺失但被要求的工具可透過 `ToolCallbackResolver` 依名稱解析並執行。若為 `false`，則僅能執行附加到請求的工具。

</td>
<td>

`false`

</td>
</tr>
</tbody>
</table>

當直接建構 `ToolCallingManager` 時，在 builder 上透過 `.resolutionFallbackEnabled(true)` 也可使用相同的開關（預設為 `false`）。

::: warning
啟用解析備援會使解析器可存取的每個工具在模型命名時都能被執行，無論請求附加了什麼內容 — 包括具風險等級與破壞性的工具。僅在您完全掌控解析器所公開的工具時才啟用它。
:::

## 可觀測性 (Observability) {#observability}

Spring AI 會在 `spring.ai.tool` 名稱下針對工具呼叫發出 Micrometer 觀測資料。每個觀測都會捕獲：

- 工具名稱與定義元資料。
- 執行持續時間。
- 追蹤上下文 (Tracing context)（當有可用的 `Tracer` 時）。

完整屬性參考請參閱[工具呼叫可觀測性](../observability/index.md#_tool_calling)。

工具呼叫引數與結果可選擇匯出為 span 屬性；出於敏感性考量，此功能預設已停用。若要啟用它，請參閱[工具呼叫引數與結果資料](../observability/index.md#_tool_call_arguments_and_result_data)。

### 記錄 (Logging) {#logging}

所有主要操作都在 `DEBUG` 層級記錄。使用以下設定啟用：

```properties
logging.level.org.springframework.ai=DEBUG
```

## ChatModel 工具呼叫 {#chatmodel-tool-calling}

對於希望直接驅動 `ChatModel` — 不透過 `ChatClient` 且不透過 `ToolCallingAdvisor` — 的使用者，Spring AI 支援底層工具呼叫路徑。當您需要完全控制請求/回應週期且不需要顧問鏈的組合功能時，這是不二之選。

有關 API、預設工具與執行期工具之間的優先級規則以及操作範例，請參閱 [ChatModel 工具呼叫](./tools/chatmodel-tool-calling.md)。

::: info
Spring AI 1.x 中各 `ChatModel` 內部的工具執行循環已被移除。在帶有工具的情況下呼叫 `ChatModel` 會將工具定義發送給模型並傳回模型的回應 — 該回應中的工具呼叫***不會***自動執行。您必須自行驅動循環，或者使用 `ChatClient`（它會為您自動註冊 `ToolCallingAdvisor`）。
:::