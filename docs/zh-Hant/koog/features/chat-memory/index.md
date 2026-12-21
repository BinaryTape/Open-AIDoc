# 對話記憶 (Chat memory)

`ChatMemory` 功能使 AI Agent 能夠儲存對話歷程記錄，並在多次執行之間擷取該記錄。
安裝後，Agent 會在每次執行開始時自動載入先前的訊息，並在執行完成時儲存更新後的對話，從而實現自然的多輪對話。

主要功能：

- 依每個 session ID 自動載入與儲存對話歷程記錄
- 透過 `ChatHistoryProvider` 提供可插拔的儲存後端
- 內建前置處理器以限制歷程記錄大小並篩選訊息
- 支援自訂前置處理器以進行任意訊息轉換

## 新增相依性 {id="add-dependencies"}

對話記憶是一個選用的[功能](../index.md)，在 Koog 中預設未提供。
若要為您的 Koog Agent 實作對話記憶，請新增 [`ai.koog:agents-features-memory`](https://mvnrepository.com/artifact/ai.koog/agents-features-memory) 的相依性：

=== "Gradle (Kotlin)"

    ```kotlin title="build.gradle.kts"
    dependencies {
        implementation("ai.koog:agents-features-memory:$koogVersion")
    }
    ```

=== "Gradle (Groovy)"

    ```groovy title="build.gradle"
    dependencies {
        implementation 'ai.koog:agents-features-memory:$koogVersion'
    }
    ```

=== "Maven"

    ```xml title="pom.xml"
    <dependency>
        <groupId>ai.koog</groupId>
        <artifactId>agents-features-memory-jvm</artifactId>
        <version>$koogVersion</version>
    </dependency>
    ```

!!! note
    `ChatMemory` 功能自 Koog 版本 **0.7.0** 起提供。

## 啟用對話記憶 {id="enable-chat-memory"}

在建立 Agent 時，使用 `install()` 方法安裝 `ChatMemory`：

=== "Kotlin"
    
    ```kotlin
    val agent = AIAgent(
        promptExecutor = simpleOpenAIExecutor(System.getenv("OPENAI_API_KEY")),
        llmModel = OpenAIModels.Chat.GPT4oMini
    ) {
        install(ChatMemory)
    }
    ```
    
=== "Java"
    
    ```java
    AIAgent<String, String> agent = AIAgent.builder()
        .promptExecutor(executor)
        .llmModel(OpenAIModels.Chat.GPT4oMini)
        .install(ChatMemory.Feature)
        .build();
    ```

預設情況下，它使用記憶體內的[對話歷程記錄提供者](#history-providers)，且不包含[前置處理器](#preprocessors)。
設定 `ChatMemory` 功能以使用自訂對話歷程記錄提供者與前置處理器，例如：

=== "Kotlin"

    ```kotlin
    val agent = AIAgent(
        promptExecutor = simpleOpenAIExecutor(System.getenv("OPENAI_API_KEY")),
        llmModel = OpenAIModels.Chat.GPT4oMini
    ) {
        install(ChatMemory) {
            chatHistoryProvider = MyDatabaseChatHistoryProvider()
            windowSize(20)
            filterMessages { it is Message.User || it is Message.Assistant }
        }
    }
    ```

=== "Java"

    ```java
    AIAgent<String, String> agent = AIAgent.builder()
        .promptExecutor(executor)
        .llmModel(OpenAIModels.Chat.GPT4oMini)
        .install(ChatMemory.Feature, config -> config
                .chatHistoryProvider(new MyDatabaseChatHistoryProvider())
                .windowSize(20)
                .filterMessages(msg -> msg instanceof Message.User || msg instanceof Message.Assistant))
        .build();
    ```

## Session ID {id="session-ids"}

將 session ID 作為第二個引數傳遞給 `agent.run()`。
`ChatMemory` 會使用此 ID 來儲存與載入對話：

```kotlin
// 第一次執行 - Agent 在結束時儲存對話歷程記錄
agent.run("What is the capital of France?", "session-1")

// 第二次執行 — Agent 載入先前的對話
agent.run("And what about Germany?", "session-1")
```

不同的 session ID 會產生完全隔離的歷程記錄。

## 歷程記錄提供者 {id="history-providers"}

預設的 `InMemoryChatHistoryProvider` 是執行緒安全的，但不具持久性（重新啟動時歷程記錄會遺失）。
在正式環境中，請實作您自己的 `ChatHistoryProvider` 來持久化儲存訊息。

```kotlin
class MyDatabaseChatHistoryProvider(private val db: Database) : ChatHistoryProvider {
    override suspend fun store(conversationId: String, messages: List<Message>) {
        db.saveMessages(conversationId, messages)
    }

    override suspend fun load(conversationId: String): List<Message> {
        return db.loadMessages(conversationId) ?: emptyList()
    }
}
```

## 前置處理器 {id="preprocessors"}

前置處理器會在載入時（在 Agent 讀取之前）與儲存時（儲存之前）轉換訊息清單。
它們會依照您將其新增至 `ChatMemory` 功能設定中的順序依序執行。

### 內建前置處理器 {id="built-in-preprocessors"}

| 設定方法 | 前置處理器類別 | 行為 |
|--------------------------|------------------------------|---------------------------------------|
| `windowSize(n)`          | `WindowSizePreProcessor`     | 僅保留最後 `n` 則訊息 |
| `filterMessages { ... }` | `FilterMessagesPreProcessor` | 保留符合條件式 (predicate) 的訊息 |

### 前置處理器的順序 {id="order-of-preprocessors"}

前置處理器會依序執行，每個處理器的輸出會作為下一個處理器的輸入。
這意味著順序非常重要。

```kotlin
// 效果：保留最後 10 則訊息，然後從這 10 則中篩選出較短的訊息
windowSize(10)
filterMessages { it.content.length <= 100 }

// 效果：先篩選出較短的訊息，然後在剩餘的訊息中保留最後 10 則
filterMessages { it.content.length <= 100 }
windowSize(10)
```

### 自訂前置處理器 {id="custom-preprocessors"}

若要建立自訂前置處理器，請實作 `ChatMemoryPreProcessor` 介面：

```kotlin
class RedactEmailsPreProcessor : ChatMemoryPreProcessor {
    override fun preprocess(messages: List<Message>): List<Message> {
        return messages.map { message ->
            // 替換訊息內容中的電子郵件地址
            Message.User(message.content.replace(Regex("[\\w.]+@[\\w.]+"), "[REDACTED]"))
        }
    }
}
```

然後將其新增至設定中：

```kotlin
install(ChatMemory) {
    addPreProcessor(RedactEmailsPreProcessor())
    windowSize(50)
}
```

## 對話記憶與 Agent 持久化之比較 {id="chat-memory-vs-agent-persistence"}

`ChatMemory` 將每次 `agent.run()` 呼叫視為一個不可分割（原子性）、獨立完整的迴圈。
Agent 在執行前載入對話歷程記錄，並在執行成功後進行儲存。
如果 Agent 在執行期間當機，它將不會儲存當前的對話訊息，
這意味著對話歷程記錄會保持在執行前的狀態。

[持久化](../agent-persistence.md) 則會在執行期間將 Agent 的內部執行狀態
（圖節點、訊息歷程記錄、輸入與輸出）擷取為檢查點。
如果 Agent 當機，它可以從最後一個檢查點繼續執行。

|                    | ChatMemory                                       | Persistence                                                        |
|--------------------|--------------------------------------------------|--------------------------------------------------------------------|
| **儲存內容**  | 對話訊息 | 執行狀態 |
| **儲存時機**  | 在 `agent.run()` 完成後 | 在每個圖節點之後，或在執行期間手動定義的時間點 |
| **當機時的行為** | 進行中的執行會遺失；先前的歷程記錄保持完好 | 可從最後一個檢查點恢復執行 |
| **典型用途**    | 多輪對話的連續性 | 具備當機復原能力的長時間執行 Agent |

如果您的 Agent 執行長時間運行的任務，且執行中途中斷代價高昂，請考慮
同時安裝這兩項功能：

```kotlin
val agent = AIAgent(
    promptExecutor = executor,
    llmModel = OpenAIModels.Chat.GPT4oMini,
    systemPrompt = "You are a helpful assistant.",
) {
    install(ChatMemory) {
        chatHistoryProvider = MyDatabaseProvider()
        windowSize(50)
    }
    install(Persistence) {
        storage = MyPersistenceStorageProvider()
        enableAutomaticPersistence = true
    }
}
```

## 最佳實務 {id="best-practices"}

- **務必設定視窗大小 (window size)**，以防止對話無限增長。
- **謹慎安排前置處理器的順序**，因為「先篩選後取視窗」與「先取視窗後篩選」會產生不同的結果。
- **使用有意義的 session ID** 以進行歷程記錄隔離：使用者 ID、對話討論串 ID 或 UUID 都是理想的選擇。
- **在正式環境中實作持久化提供者**，因為預設的 `InMemoryChatHistoryProvider` 會在重新啟動時遺失歷程記錄。

## 後續步驟 {id="next-steps"}

- 了解如何[建置具備記憶功能的簡易 CLI 對話迴圈](chat-agent-with-memory.md)
- 查看[具備記憶功能的對話端點](chat-backend-with-memory.md)範例