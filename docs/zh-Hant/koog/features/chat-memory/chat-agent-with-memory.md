# 建置具備記憶功能的聊天 Agent

本指南示範如何使用 [ChatMemory](index.md) 功能建立一個對話式命令列聊天應用程式，該程式能在多次 agent 互動中記住先前的訊息。

此 CLI 應用程式會執行以下迴圈：

- 從主控台讀取輸入
- 若輸入不是 `/bye` 且非空白，則會使用使用者輸入及指定的 session ID 來執行 agent
- Agent 首先會載入該 session ID 的先前對話歷程記錄，並將這些訊息與使用者輸入一同新增至 prompt 中
- Agent 執行 LLM 互動
- 在執行結束、回傳回應之前，agent 會將完整的對話歷程記錄儲存在指定的 session ID 下，並將大小限制在最新的 20 則訊息
- 應用程式接著會印出 agent 的回應

以下為示意圖：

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
    print[輸出回應]
    exit((結束))
    
    start --> read
    read --"/bye"--> exit
    read --"empty"--> read
    read --"使用者輸入"--> agent
    agent --"Agent 回應"--> print --> read
```

## 程式碼 {id="code"}

??? note "前置需求"

    --8<-- "quickstart-snippets.md:prerequisites"

    將主要的 [Koog agents 套件](https://central.sonatype.com/artifact/ai.koog/koog-agents/)
    與 [chat memory 功能套件](https://mvnrepository.com/artifact/ai.koog/agents-features-memory)
    新增為相依性：

    === "Gradle (Kotlin)"
    
        ```kotlin title="build.gradle.kts"
        dependencies {
            implementation("ai.koog:koog-agents:1.4.0")
            implementation("ai.koog:agents-features-memory:1.4.0")
        }
        ```
    
    === "Gradle (Groovy)"
    
        ```groovy title="build.gradle"
        dependencies {
            implementation 'ai.koog:koog-agents:1.2.0'
            implementation 'ai.koog:agents-features-memory:1.2.0'
        }
        ```
    
    === "Maven"
    
        ```xml title="pom.xml"
        <dependency>
            <groupId>ai.koog</groupId>
            <artifactId>koog-agents-jvm</artifactId>
            <version>1.4.0</version>
        </dependency>
        <dependency>
            <groupId>ai.koog</groupId>
            <artifactId>agents-features-memory-jvm</artifactId>
            <version>1.2.0</version>
        </dependency>
        ```

    --8<-- "quickstart-snippets.md:api-key"

    本頁中的範例均假設你已設定 `OPENAI_API_KEY` 環境變數。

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
                    windowSize(20) // 僅保留最後 20 則訊息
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
                            config.windowSize(20); // 僅保留最後 20 則訊息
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

## 實作詳細資訊 {id="implementation-details"}

`agent.run()` 的第二個引數是 [session ID](index.md#session-ids)，
用於識別並區分進行中的對話。
在我們的範例中，它是一個常數，因為一次只有一場對話。
在實際應用程式中，例如你可以為同一使用者的不同對話設定各自獨立的唯一 ID。

Agent 使用預設的[歷程記錄提供者](index.md#history-providers)，
它會將對話歷程記錄儲存在記憶體中。
這意味著當應用程式結束時，歷程記錄將會遺失。
在實際應用程式中，你應該實作自訂的歷程記錄提供者，
將歷程記錄持久化儲存在資料庫或檔案中。

`windowSize(20)` [前置處理器](index.md#preprocessors)可確保限制上下文大小：
agent 最多僅儲存 20 則最新的訊息。
若不進行此設定，prompt 大小可能會超出上下文限制。

## 範例工作階段 {id="example-session"}

```
You: My name is Alice.
Assistant: Nice to meet you, Alice! How can I help you today?

You: What's my favorite color? It's blue.
Assistant: Got it — your favorite color is blue!

You: What's my name?
Assistant: Your name is Alice!
```

即使每次互動都是一次獨立的 agent 執行，agent 仍能正確回答「Your name is Alice!」，
因為 `ChatMemory` 功能在處理第三則訊息之前載入了先前的對話交流內容。