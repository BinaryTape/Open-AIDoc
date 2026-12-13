# 使用 Tool Search Tool 進行動態工具探索

隨著 AI 代理（Agent）連線到更多服務——Slack、GitHub、Jira、MCP 伺服器——工具庫的規模迅速增長。典型的多伺服器架構很容易就包含 50 個以上的工具，在任何對話開始之前就消耗大量的 Token。更糟的是，當模型面對 30 個以上名稱相似的工具時，工具選取的準確度會大幅下降。

[由 Anthropic 開創](https://www.anthropic.com/engineering/advanced-tool-use)的 ***Tool Search Tool*** 模式解決了這個問題：模型不再預先載入所有工具定義，而是隨需探索工具。它一開始只會收到一個搜尋工具，在需要特定功能時進行查詢，並將相關的工具定義展開到上下文（Context）中。

Spring AI 的實作在 OpenAI、Anthropic 和 Gemini 模型上實現了 ***34-64% 的 Token 縮減***，同時保持對數百個工具的完整存取能力。

## 簡介 {#_introduction}

Tool Search Tool 擴充了 Spring AI 的 [Recursive Advisors](../api/advisors-recursive.md)，以實作動態工具探索，並適用於 Spring AI 支援的***任何 LLM 提供者***。

***核心優勢：***

- ***節省 Token*** - 僅將探索到的工具定義傳送給 LLM
- ***提高準確度*** - 模型能更可靠地從較小且相關的集合中選取工具
- ***可擴充性*** - 管理數百個工具而不導致上下文膨脹
- ***可攜性*** - 適用於 OpenAI、Anthropic、Gemini、Ollama 等

## 部落格文章 {#_blog_post}

📖 ***完整教學：*** [智慧工具選取：透過 Spring AI 的動態工具探索實現 34-64% 的 Token 節省](https://spring.io/blog/2025/12/11/spring-ai-tool-search-tools-tzolov)

該部落格文章涵蓋了完整的實作細節、效能基準測試以及進階使用案例。

## 快速入門 {#_quick_start}

### 相依性 {#_dependencies}

使用 Spring Boot starter 進行最簡單的設定（包含 Lucene 與自動配置）：

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-tool-search-advisor</artifactId>
</dependency>
```

```gradle [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-tool-search-advisor'
}
```

:::

使用 starter 後，只需在 `application.properties` 中啟用 advisor 即可——無需編寫 Java 設定程式碼：

```properties
spring.ai.chat.client.tool-search-advisor.enabled=true
```

如需完整的設定屬性和 ToolIndex 選項清單，請參閱 [Tool Search Tool 自動配置](../api/tools.md#tool-search-tool)。

或者，也可以只新增程式庫以進行手動 `@Bean` 設定：

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-tool-search-advisor</artifactId>
</dependency>
```

```gradle [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-tool-search-advisor'
}
```

:::

### 基本用法 {#_basic_usage}

```java
@SpringBootApplication
public class Application {

    @Bean
    CommandLineRunner demo(ChatClient.Builder builder, ToolIndex toolIndex) {
        return args -> {
            var advisor = ToolSearchToolCallingAdvisor.builder()
                .toolIndex(toolIndex)
                .build();

            ChatClient chatClient = builder
                .defaultTools(new MyTools())  // 註冊了數百個工具，但最初「不會」傳送給 LLM
                .defaultAdvisors(advisor)     // 啟用 Tool Search Tool
                .build();

            var answer = chatClient.prompt("""
                Help me plan what to wear today in Amsterdam.
                Please suggest clothing shops that are open right now.
                """).call().content();

            System.out.println(answer);
        };
    }

    static class MyTools {
        @Tool(description = "Get the weather for a given location at a given time")
        public String weather(String location,
            @ToolParam(description = "YYYY-MM-DDTHH:mm") String atTime) {
            // 實作
        }

        @Tool(description = "Get clothing shop names for a given location at a given time")
        public List<String> clothing(String location,
                @ToolParam(description = "YYYY-MM-DDTHH:mm") String openAtTime) {
            // 實作
        }

        @Tool(description = "Current date and time for a given location")
        public String currentTime(String location) {
            // 實作
        }

        // ... 可能還有數百個工具
    }
}
```

## 運作原理 {#_how_it_works}

`ToolSearchToolCallingAdvisor` 擴充了 Spring AI 的 `ToolCallingAdvisor` 來實作動態工具探索：

![Tool Search Tool 流程](https://raw.githubusercontent.com/spring-io/spring-io-static/refs/heads/main/blog/tzolov/20251208/spring-ai-tool-search-tool-calling-flow.png)

1. ***建立索引***：對話開始時，所有已註冊的工具都會在 `ToolIndex` 中建立索引（但「不會」傳送給 LLM）
2. ***初始請求***：僅將 ***Tool Search Tool*** 的定義傳送給 LLM
3. ***探索呼叫***：當 LLM 需要特定功能時，會使用查詢呼叫搜尋工具
4. ***搜尋與展開***：`ToolIndex` 尋找相符的工具，並將它們的定義新增至下一個請求中
5. ***工具叫用***：LLM 現在同時能看到搜尋工具與已探索到的工具定義
6. ***工具執行***：執行探索到的工具並傳回結果
7. ***回應***：LLM 產生最終答案

## 搜尋策略 {#_search_strategies}

`ToolIndex` 介面支援多種搜尋實作：

| 策略 | 實作 | 最適用於 |
| --- | --- | --- |
| ***語意（Semantic）*** | `VectorToolIndex` | 自然語言查詢、模糊匹配 |
| ***關鍵字（Keyword）*** | `LuceneToolIndex` | 精確詞彙比對、已知工具名稱 |
| ***正規表示式（Regex）*** | `RegexToolIndex` | 工具名稱模式（`get_*_data`） |

如需所有可用的實作與設定選項，請參閱 [Tool Search Tool](../api/tools.md#tool-search-tool)。

## 效能 {#_performance}

包含 28 個工具的初步效能基準測試顯示了顯著的 Token 節省：

| 模型 | 使用 Tool Search | 未使用 | 節省幅度 |
| --- | --- | --- | --- |
| Gemini | 2,165 tokens | 5,375 tokens | ***60%*** |
| OpenAI | 4,706 tokens | 7,175 tokens | ***34%*** |
| Anthropic | 6,273 tokens | 17,342 tokens | ***64%*** |

## 使用時機 {#_when_to_use}

| Tool Search Tool 方式 | 傳統方式 |
| --- | --- |
| 系統中有 20 個以上的工具 | 工具庫規模較小（&lt;20 個工具） |
| 工具定義消耗 &gt;5K tokens | 每個工作階段中所有工具都會被頻繁使用 |
| 建置具有多個伺服器的 MCP 驅動系統 | 工具定義非常精簡 |
| 遇到工具選取準確度問題 |  |

## 相關文件 {#_related_documentation}

- [Tool Calling](../api/tools.md)
- [Recursive Advisors](../api/advisors-recursive.md)
- [ChatClient](../api/chatclient.md)

## 參考資料 {#_references}

- [Anthropic Advanced Tool Use](https://www.anthropic.com/engineering/advanced-tool-use) - 原始模式說明
- [Spring AI Recursive Advisors Blog](https://spring.io/blog/2025/11/04/spring-ai-recursive-advisors) - 工具搜尋實作的基礎