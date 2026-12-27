# 建置具備記憶功能的聊天 Agent

本指南示範如何使用 [ChatMemory](index.md) 功能建立一個對話式命令列聊天應用程式，該程式可在多次 Agent 互動中記住先前的訊息。

該 CLI 應用程式會執行以下迴圈：

- 從主控台讀取輸入
- 若輸入不是 `/bye` 且非空白，則會以使用者輸入以及指定的工作階段 ID (session ID) 執行 Agent
- Agent 會先載入該工作階段 ID 先前的對話歷程記錄，並將這些訊息連同使用者輸入一起新增到提示中
- Agent 執行 LLM 互動
- 在執行的最後，於傳回回應之前，Agent 會將完整的對話歷程記錄儲存於指定的工作階段 ID 下，並將大小限制為最新的 20 則訊息
- 接著應用程式會印出來自 Agent 的回應

以下是流程圖示：

```mermaid
graph TB
    subgraph agent [具備聊天記憶的 Agent]
        load[載入對話歷程記錄]
        save[儲存對話歷程記錄]
        llm([LLM 互動])
        
        load --> llm --> save
    end
    
    start((開始))
    read[讀取輸入]
    print[印出回應]
    exit((結束))
    
    start --> read
    read --"/bye"--> exit
    read --"空白"--> read
    read --"使用者輸入"--> agent
    agent --"Agent 回應"--> print --> read
```

## 程式碼 {id="code"}

??? note "先決條件"

    --8<-- "quickstart-snippets.md:prerequisites"

    將主要的 [Koog agents 套件](https://central.sonatype.com/artifact/ai.koog/koog-agents/) 與 [chat memory 功能套件](https://mvnrepository.com/artifact/ai.koog/agents-features-memory) 新增為相依性：

    === "Gradle (Kotlin)"
    
        ```kotlin title="build.gradle.kts"
        dependencies {
            implementation("ai.koog:koog-agents:1.5.0")
            implementation("ai.koog:agents-features-memory:1.5.0")
        }
        ```
    
    === "Gradle (Groovy)"
    
        ```groovy title="build.gradle"
        dependencies {
            implementation 'ai.koog:koog-agents:1.5.0'
            implementation 'ai.koog:agents-features-memory:1.5.0'
        }
        ```
    
    === "Maven"
    
        ```xml title="pom.xml"
        <dependency>
            <groupId>ai.koog</groupId>
            <artifactId>koog-agents-jvm</artifactId>
            <version>1.5.0</version>
        </dependency>
        <dependency>
            <groupId>ai.koog</groupId>
            <artifactId>agents-features-memory-jvm</artifactId>
            <version>1.5.0</version>
        </dependency>
        ```

    --8<-- "quickstart-snippets.md:api-key"

    本頁面中的範例假設你已設定 `OPENAI_API_KEY` 環境變數。

=== "Kotlin"

    <!--- INCLUDE
    import ai.koog.agents.chatMemory.feature.ChatMemory
    import ai.koog.agents.chatMemory.feature.InMemoryChatHistoryProvider
    import ai.koog.agents.core.agent.AIAgent
    import ai.koog.prompt.executor.clients.openai.OpenAIModels
    import ai.koog.prompt.executor.llms.all.simpleOpenAIExecutor
    -->
    ```kotlin
    suspend fun main() {
        val sessionId = "my-conversation"

        simpleOpenAIExecutor(System.getenv("OPENAI_API_KEY")).use { executor ->
            val agent = AIAgent(
                promptExecutor = executor,
                llmModel = OpenAIModels.Chat.GPT5_2,
                systemPrompt = "You are a helpful assistant."
            ) {
                install(ChatMemory) {
                    windowSize(20) // 僅保留最新的 20 則訊息
                }
            }

            while (true) {
                print("You: ")
                val input = readln().trim()
                if (input == "/bye") break
                if (input.isEmpty()) continue

                val reply = agent.run(input, sessionId)
                println("Assistant: $reply\n")
            }
        }
    }
    ```

=== "Java"

    ```java
    public class ExampleChatAgentOpenAI {
        public static void main(String[] args) {
            String sessionId = "my-conversation";
    
            try (var executor = simpleOpenAIExecutor(System.getenv("OPENAI_API_KEY"))) {
                AIAgent<String, String> agent = AIAgent.builder()
                        .promptExecutor(executor)
                        .llmModel(OpenAIModels.Chat.GPT5_2)
                        .systemPrompt("You are a helpful assistant.")
                        .install(ChatMemory.Feature, config -> {
                            config.windowSize(20); // 僅保留最新的 20 則訊息
                        })
                        .build();
    
                Scanner scanner = new Scanner(System.in);
                while (true) {
                    System.out.print("You: ");
                    String input = scanner.nextLine().trim();
                    if (input.equals("/bye")) break;
                    if (input.isEmpty()) continue;
    
                    String reply = agent.run(input, sessionId);
                    System.out.println("Assistant: " + reply + "\n");
                }
            } catch (Exception e) {
                e.printStackTrace();
            }
        }
    }
    ```

## 實作細節 {id="implementation-details"}

傳給 `agent.run()` 的第二個引數是 [工作階段 ID](index.md#session-ids)，用於識別並區分進行中的對話。
在我們的範例中，它是固定值，因為一次只有一個對話。
在實際應用程式中，例如你可以為與同一個使用者相關的對話設定獨立且唯一的 ID。

Agent 使用預設的[歷程記錄提供者 (history provider)](index.md#history-providers)，它會將對話歷程記錄儲存在記憶體中。
這意味著當應用程式結束時，歷程記錄將會遺失。
在實際應用程式中，你應該實作自訂的歷程記錄提供者，將歷程記錄持久化儲存在資料庫或檔案中。

`windowSize(20)` [前置處理器](index.md#preprocessors) 能確保有限的上下文大小：Agent 最多只儲存最新的 20 則訊息。
如果沒有此設定，提示的大小可能會超出上下文限制。

## 範例工作階段 {id="example-session"}

```
You: My name is Alice.
Assistant: Nice to meet you, Alice! How can I help you today?

You: What's my favorite color? It's blue.
Assistant: Got it — your favorite color is blue!

You: What's my name?
Assistant: Your name is Alice!
```

儘管每次互動都是一次獨立的 Agent 執行，Agent 仍能正確回答 "Your name is Alice!"，因為 `ChatMemory` 功能在處理第三則訊息之前就已載入先前的交流記錄。