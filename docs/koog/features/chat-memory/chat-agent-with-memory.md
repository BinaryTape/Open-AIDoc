# 构建具有记忆功能的聊天 Agent

本指南演示了如何使用 [ChatMemory](index.md) 功能创建一个对话式命令行聊天应用程序，该程序可在多次 Agent 交互中记住先前的消息。

该 CLI 应用程序执行以下循环：

- 从控制台读取输入
- 如果输入不是 `/bye` 且非空，它将使用用户输入和指定的会话 ID 运行 Agent
- Agent 首先加载该会话 ID 之前的对话历史记录，并将这些消息连同用户输入一起添加到提示中
- Agent 执行 LLM 交互
- 在运行结束、返回响应之前，Agent 将完整的对话历史记录存储在指定的会话 ID 下，并将大小限制为最近的 20 条消息
- 随后应用程序输出 Agent 的响应

流程图如下：

```mermaid
graph TB
    subgraph agent [带有聊天记忆的 Agent]
        load[加载聊天历史记录]
        save[保存聊天历史记录]
        llm([LLM 交互])
        
        load --> llm --> save
    end
    
    start((开始))
    read[读取输入]
    print[打印响应]
    exit((退出))
    
    start --> read
    read --"/bye"--> exit
    read --"empty"--> read
    read --"用户输入"--> agent
    agent --"Agent 响应"--> print --> read
```

## 代码 {id="code"}

??? note "先决条件"

    --8<-- "quickstart-snippets.md:prerequisites"

    将主要的 [Koog agents 软件包](https://central.sonatype.com/artifact/ai.koog/koog-agents/)和 [chat memory 功能软件包](https://mvnrepository.com/artifact/ai.koog/agents-features-memory)添加为依赖项：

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

    本页上的示例假设您已设置 `OPENAI_API_KEY` 环境变量。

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
                    windowSize(20) // 仅保留最近 20 条消息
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
                            config.windowSize(20); // 仅保留最近 20 条消息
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

## 实现细节 {id="implementation-details"}

`agent.run()` 的第二个实参是用于标识和区分进行中对话的[会话 ID](index.md#session-ids)。
在我们的示例中，它是一个常量，因为一次只进行一个对话。
在实际应用程序中，例如，您可以为与同一用户相关的对话使用单独的唯一 ID。

Agent 使用默认的[历史记录提供程序](index.md#history-providers)，它将对话历史记录存储在内存中。
这意味着应用程序退出时历史记录将会丢失。
在实际应用程序中，您应该实现自定义历史记录提供程序，以便将历史记录持久化存储在数据库或文件中。

`windowSize(20)` [预处理程序](index.md#preprocessors)确保了有限的上下文大小：Agent 最多只存储最近的 20 条消息。如果不进行此限制，提示大小可能会超出上下文限制。

## 示例会话 {id="example-session"}

```
You: My name is Alice.
Assistant: Nice to meet you, Alice! How can I help you today?

You: What's my favorite color? It's blue.
Assistant: Got it — your favorite color is blue!

You: What's my name?
Assistant: Your name is Alice!
```

尽管每次交互都是一次单独的 Agent 运行，但 Agent 依然正确回答了 "Your name is Alice!"，因为 `ChatMemory` 功能在处理第三条消息之前加载了先前的交流记录。