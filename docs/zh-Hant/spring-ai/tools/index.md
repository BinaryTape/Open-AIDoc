# 工具呼叫 (Tool Calling)

*工具呼叫 (Tool calling)* — 讓 AI 模型具備呼叫應用程式所定義之函式並根據其結果採取行動的能力 — 是建構代理型 AI (Agentic AI) 系統不可或缺的基石。
只能產生文字的模型只是聊天機器人；而能主動探索資訊、採取行動並不斷循環直至達成目標的模型，才是真正的代理 (Agent)。

![代理迴圈 (The agent loop)](/spring-ai/tools/spring-ai-agent-loop.png)

工具主要用於兩大面向：

- ***資訊檢索 (Information retrieval)*** — 利用來自資料庫、Web 服務、檔案系統或搜尋引擎的資料來擴充模型的知識庫。
  範例：擷取當前天氣、查詢客戶記錄、尋找最新新聞。
- ***採取行動 (Taking action)*** — 在您的系統中執行操作。
  範例：傳送電子郵件、預訂航班、更新記錄、觸發工作流程。

雖然我們通常將「工具呼叫」視為一種模型功能，但工具呼叫的邏輯實際上是由應用程式掌控的。
模型可以請求呼叫工具並提供輸入引數；應用程式則負責執行該工具並傳回結果。
模型永遠不會直接存取工具背後的 API — 這是一個至關重要的安全性考量。

## 架構概觀 {#_architecture_overview}

Spring AI 2.0 將工具呼叫迴圈設為 `ChatClient` Advisor 鏈中一等公民且可組合的元件。
流程概覽：

1. 您定義工具（[定義工具](./defining.md#defining-tools)）並將其傳遞給 `ChatClient`。
2. `ChatClient` 自動註冊驅動該迴圈的 `ToolCallingAdvisor`（[工具呼叫迴圈](./loop.md#the-tool-calling-loop)）。
3. 模型決定要呼叫哪些工具；`ToolCallingManager` 負責執行它們；迴圈持續進行，直到模型產生不包含工具呼叫的回應為止。
4. 鏈中的其他 Advisor — 記憶體、可觀測性、重試、自訂邏輯 — 透過單一控制項與迴圈組合：***Advisor 排序 (advisor ordering)***（[記憶體與工具迴圈](./loop.md#memory-and-the-tool-loop)）。

::: info
此架構取代了 Spring AI 1.x 針對每個 `ChatModel` 的個別工具執行迴圈。
對於底層使用案例，仍支援直接呼叫 `ChatModel` — 請參閱 [ChatModel 工具呼叫](./chatmodel.md)。
:::

::: tip
請查看 [Chat Model 比較](../integrations/models/comparison.md)，以了解哪些模型支援工具呼叫。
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

模型會決定先呼叫 `getCurrentDateTime()`，接著使用計算出的時間呼叫 `setAlarm(…)`。
Spring AI 會自動處理完整的來回流程。

## 擴展至數百個工具 {#scaling-to-hundreds-of-tools}

預設的 `ToolCallingAdvisor` 會在每次請求時將所有已註冊的工具定義傳送給模型。
當工具數量較少時這沒有問題。
但當工具達到 30 個以上時 — 或者在多伺服器 MCP 架構中，單一工作階段可能彙整數百個工具定義 — 就會導致上下文膨脹、準確度下降以及產生不必要的 Token 成本。

`ToolSearchToolCallingAdvisor` 是一個可直接替換的方案，實作了**漸進式工具揭露 (progressive tool disclosure)** 模式：它在每個工作階段對完整工具集建立一次索引，並且僅注入一個內建的 `toolSearchTool`，供模型透過自然語言查詢來檢索相關工具。
只有被探索到的工具才會包含在後續的請求中。

只需設定單一屬性即可啟用：

```properties
spring.ai.chat.client.tool-search-advisor.enabled=true
```

有關完整配置、索引策略、工作階段 ID 語意與調整選項，請參閱[工具搜尋工具](./tool-search.md)。

## ChatModel 工具呼叫 {#chatmodel-tool-calling}

對於希望直接驅動 `ChatModel`（不透過 `ChatClient` 且不使用 `ToolCallingAdvisor`）的使用者，Spring AI 提供了一條底層工具呼叫途徑。
當您需要完全控制請求/回應週期，且不需要 Advisor 鏈的組合功能時，這會是理想的選擇。

有關 API、預設工具與執行時期工具之間的優先順序規則以及實作範例，請參閱 [ChatModel 工具呼叫](./chatmodel.md)。

::: info
Spring AI 1.x 針對每個 `ChatModel` 的內部工具執行迴圈已被移除。
搭配工具呼叫 `ChatModel` 會將工具定義傳送給模型並傳回模型的回應 — 該回應中的工具呼叫***不會***自動執行。
您必須自行驅動迴圈，或者使用 `ChatClient`（它會自動為您註冊 `ToolCallingAdvisor`）。
:::

## 現成工具 {#_ready_made_tools}

::: tip 社群：Spring AI Agent Utils
[Spring AI Agent Utils](../agents/agent-utils.md) 為代理提供了現成工具：檔案系統、grep、glob、shell、Web 擷取與 Web 搜尋工具、任務清單以及 Agent Skills。
:::

## 本節內容 {#_in_this_section}

- [定義工具](./defining.md)
- [工具呼叫迴圈](./loop.md)
- [ToolCallingAdvisor](./tool-calling-advisor.md)
- [工具呼叫確認](./confirmation.md)
- [工具搜尋](./tool-search.md)
- [工具引數增強](./argument-augmentation.md)
- [使用 MCP 工具](./mcp.md)
- [透過 ChatModel 進行工具呼叫](./chatmodel.md)
- [工具規格參考](./reference.md)