# 指南：動態工具探索

當 Agent 連接到更多服務（例如 Slack、GitHub、Jira 或數個 MCP 伺服器）時，其工具程式庫就會隨之擴大。
每次請求都會將所有工具定義傳送給模型，這不僅會消耗 token，且模型在許多相似工具之間進行選擇時的可靠性也會降低。

由 [Anthropic 所描述](https://www.anthropic.com/engineering/advanced-tool-use)的工具搜尋模式解決了這個問題：模型一開始只會收到一個搜尋工具，藉此搜尋它所需的功能，接著僅接收它所找到的工具定義。
Spring AI 透過 `ToolSearchToolCallingAdvisor` 實作了此模式，它適用於所有支援工具呼叫的聊天模型。

本指南將逐步說明設定流程。
[工具搜尋](./tool-search.md)為所有選項的參考文件。

## 運作原理 {#_how_it_works}

`ToolSearchToolCallingAdvisor` 繼承了 [`ToolCallingAdvisor`](./tool-calling-advisor.md)，因此它也會執行工具呼叫迴圈：

![Tool search flow](/spring-ai/tools/spring-ai-tool-search-tool-calling-flow.png)

1. **索引。** 請求中的工具會在 `ToolIndex` 中建立索引，每個工作階段僅執行一次。只有當工具集合發生變更時，才會重新建立索引。
2. **首次請求。** 模型僅會接收到搜尋工具的定義。
3. **搜尋。** 當模型需要某項功能時，它會呼叫搜尋工具，並傳入其所需內容的描述。
4. **擴展。** `ToolIndex` 會傳回相符的工具，advisor 則會將這些工具的定義新增至下一次請求的工具清單中。
5. **工具呼叫。** 模型呼叫它找到的工具，此迴圈將持續進行，直到模型產生回答為止。

## 使用 Spring Boot 設定 {#_setup_with_spring_boot}

新增 starter：

```xml
<dependency>
	<groupId>org.springframework.ai</groupId>
	<artifactId>spring-ai-starter-tool-search-advisor</artifactId>
</dependency>
```

啟用 advisor：

```properties
spring.ai.chat.client.tool-search-advisor.enabled=true
```

接著，自動設定的 `ChatClient.Builder` 將會使用 `ToolSearchToolCallingAdvisor` 來取代預設的工具呼叫 advisor，且預設使用正規表示式索引。
如往常一樣註冊你的工具：

```java
@Bean
ChatClient chatClient(ChatClient.Builder builder) {
	return builder
		.defaultTools(new MyTools()) // 已建立索引，但不會預先傳送給模型
		.build();
}
```

## 不使用 Spring Boot 進行設定 {#_setup_without_spring_boot}

新增 `spring-ai-tool-search-advisor`，選擇一個 `ToolIndex`，並自行註冊 advisor：

```java
var advisor = ToolSearchToolCallingAdvisor.builder()
	.toolIndex(new LuceneToolIndex())
	.build();

ChatClient chatClient = ChatClient.builder(chatModel)
	.defaultTools(new MyTools())
	.defaultAdvisors(advisor) // 取代預設的 ToolCallingAdvisor
	.build();
```

`LuceneToolIndex` 需要類別路徑（classpath）中包含 `lucene-core`，而 `VectorToolIndex` 需要 `spring-ai-vector-store`：該模組已將它們宣告為可選相依項。
`RegexToolIndex` 則不需要額外的相依項。

## 呼叫模型 {#_calling_the_model}

Advisor 會為每個工作階段維護一個索引，因此每次呼叫都需要工作階段 ID。
它從與記憶體 advisor 相同的參數中讀取該 ID：

```java
String answer = chatClient.prompt()
	.user("""
		Help me plan what to wear today in Amsterdam.
		Please suggest clothing shops that are open right now.
		""")
	.advisors(a -> a.param(MemoryAdvisor.CONVERSATION_ID, "session-42"))
	.call()
	.content();
```

當你使用[工作階段記憶體](../memory/session/chat-client.md)時，`SessionAdvisors.session(sessionId)` 也會設定相同的參數。
若呼叫時未提供工作階段 ID，將會擲出 `IllegalArgumentException` 錯誤。

本範例中使用的工具：

```java
class MyTools {

	@Tool(description = "Get the weather for a given location at a given time")
	String weather(String location, @ToolParam(description = "YYYY-MM-DDTHH:mm") String atTime) {
		return weatherService.forecast(location, atTime);
	}

	@Tool(description = "Get the names of clothing shops in a location that are open at a given time")
	List<String> clothingShops(String location, @ToolParam(description = "YYYY-MM-DDTHH:mm") String openAt) {
		return shopDirectory.openShops(location, openAt);
	}

	@Tool(description = "Get the current date and time in a location")
	String currentTime(String location) {
		return clock.now(location);
	}
}
```

## 選擇索引 {#_choosing_an_index}

| 索引 | 實作 | 尋找工具的依據 |
| --- | --- | --- |
| 正規表示式（starter 預設） | `RegexToolIndex` | 透過搜尋查詢的詞彙，比對工具名稱與描述。無須額外相依項。 |
| 關鍵字 | `LuceneToolIndex` | 針對工具名稱與描述進行全文檢索。 |
| 語意 | `VectorToolIndex` | 使用 `VectorStore` 計算查詢與工具描述的相似度。 |
| 決策 | `DecisionToolIndex` | 使用[決策模型](../models/decision.md)判定哪些工具適用於該查詢。 |

有關各索引的詳細資訊，請參閱[工具搜尋](./tool-search.md)。

## 何時使用工具搜尋 {#_when_to_use_tool_search}

當工具定義相對於請求的其餘部分較為龐大時（例如有數十個工具或數個 MCP 伺服器），或是當模型容易在許多相似工具中選錯工具時，工具搜尋便能發揮極大的效益。
如果只有少數在每個工作階段都會用到的精簡工具，額外的搜尋回合所帶來的開銷反而會高於節省的成本。

這篇[發布部落格文章](https://spring.io/blog/2025/12/11/spring-ai-tool-search-tools-tzolov)報告了針對 28 個工具的效能基準測試結果，其中工具搜尋在 OpenAI 上將每次請求的 token 減少了 34%，在 Gemini 上減少了 60%，在 Anthropic 上減少了 64%。
實際效果將取決於你所使用的工具與模型。

## 相關文件 {#_related_documentation}

- [工具搜尋](./tool-search.md)
- [遞迴 Advisor](../advisors/recursive.md)
- [Spring AI Recursive Advisors](https://spring.io/blog/2025/11/04/spring-ai-recursive-advisors)（部落格文章）