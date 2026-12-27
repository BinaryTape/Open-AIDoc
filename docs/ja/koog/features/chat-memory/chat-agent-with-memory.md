# メモリ機能を持つチャットエージェントの構築

このガイドでは、[ChatMemory](index.md) 機能を使用して、複数のエージェントインタラクションにわたって以前のメッセージを記憶する対話型のコマンドラインチャットアプリケーションを作成する方法を説明します。

この CLI アプリケーションは、次のループを実行します。

- コンソールから入力を読み取る
- 入力が `/bye` または空でない場合、ユーザー入力と指定されたセッション ID を使用してエージェントを実行する
- エージェントはまず、そのセッション ID の以前の会話履歴を読み込み、ユーザー入力に加えてそれらのメッセージをプロンプトに追加する
- エージェントが LLM とのやり取りを実行する
- 実行の最後に、応答を返す前に、エージェントは指定されたセッション ID のもとに完全な会話履歴を保存し、サイズを最新の 20 件のメッセージに制限する
- アプリケーションがエージェントからの応答を出力する

以下はその図解です。

```mermaid
graph TB
    subgraph agent [チャットメモリを持つエージェント]
        load[チャット履歴を読み込む]
        save[チャット履歴を保存]
        llm([LLMとのやり取り])
        
        load --> llm --> save
    end
    
    start((開始))
    read[入力を読み取る]
    print[応答を出力]
    exit((終了))
    
    start --> read
    read --"/bye"--> exit
    read --"空文字"--> read
    read --"ユーザー入力"--> agent
    agent --"エージェントの応答"--> print --> read
```

## コード {id="code"}

??? note "前提条件"

    --8<-- "quickstart-snippets.md:prerequisites"

    メインの [Koog agents パッケージ](https://central.sonatype.com/artifact/ai.koog/koog-agents/) と [チャットメモリ機能パッケージ](https://mvnrepository.com/artifact/ai.koog/agents-features-memory) を依存関係として追加します。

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

    このページの例では、`OPENAI_API_KEY` 環境変数が設定されていることを前提としています。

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
                    windowSize(20) // 最新の20件のメッセージのみを保持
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
                            config.windowSize(20); // 最新の20件のメッセージのみを保持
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

## 実装の詳細 {id="implementation-details"}

`agent.run()` の2番目の引数は、進行中の会話を識別して区別するために使用される[セッション ID](index.md#session-ids) です。
この例では、一度に1つの会話しか行われないため、定数になっています。
実際のアプリケーションでは、例えば同一ユーザーに関連する会話ごとに個別のユニーク ID を持たせることができます。

このエージェントは、会話履歴をメモリ内に保存するデフォルトの[履歴プロバイダー (history provider)](index.md#history-providers) を使用します。
これは、アプリケーションが終了すると履歴が失われることを意味します。
実際のアプリケーションでは、カスタムの履歴プロバイダーを実装して、データベースやファイルに履歴を永続化する必要があります。

`windowSize(20)` [プリプロセッサ](index.md#preprocessors) は、コンテキストサイズを制限することを保証します。
エージェントは最新の最大 20 件のメッセージのみを保存します。
これがないと、プロンプトのサイズがコンテキストの制限を超えてしまう可能性があります。

## セッションの例 {id="example-session"}

```
You: My name is Alice.
Assistant: Nice to meet you, Alice! How can I help you today?

You: What's my favorite color? It's blue.
Assistant: Got it — your favorite color is blue!

You: What's my name?
Assistant: Your name is Alice!
```

個々のインタラクションはエージェントの独立した実行であるにもかかわらず、`ChatMemory` 機能が3番目のメッセージを処理する前に以前のやり取りを読み込んだため、エージェントは「Your name is Alice!」と正しく答えています。