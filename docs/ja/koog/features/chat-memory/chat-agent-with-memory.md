# メモリを備えたチャットエージェントの構築

このガイドでは、[ChatMemory](index.md) 機能を使用して、複数のエージェント対話にわたって以前のメッセージを記憶する対話型のコマンドラインチャットアプリケーションを作成する方法を解説します。

このCLIアプリケーションは、以下のループを実行します。

- コンソールからの入力を読み取る
- 入力が `/bye` または空でない場合、ユーザー入力と指定されたセッションIDを使用してエージェントを実行する
- エージェントはまず、そのセッションIDの以前の会話履歴を読み込み、ユーザー入力に加えてそれらのメッセージをプロンプトに追加する
- エージェントがLLMとのインタラクションを実行する
- 実行の最後に、レスポンスを返す前に、エージェントは指定されたセッションID配下に会話履歴全体を保存し、サイズを最新の20件のメッセージに制限する
- アプリケーションがエージェントからのレスポンスを出力する

以下はその図解です。

```mermaid
graph TB
    subgraph agent [メモリを備えたエージェント]
        load[チャット履歴の読み込み]
        save[チャット履歴の保存]
        llm([LLMインタラクション])
        
        load --> llm --> save
    end
    
    start((開始))
    read[入力を読み取る]
    print[レスポンスを出力]
    exit((終了))
    
    start --> read
    read --"/bye"--> exit
    read --"空文字"--> read
    read --"ユーザー入力"--> agent
    agent --"エージェントのレスポンス"--> print --> read
```

## コード {id="code"}

??? note "前提条件"

    --8<-- "quickstart-snippets.md:prerequisites"

    メインの [Koog agents パッケージ](https://central.sonatype.com/artifact/ai.koog/koog-agents/) および [チャットメモリ機能パッケージ](https://mvnrepository.com/artifact/ai.koog/agents-features-memory) を依存関係として追加します。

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

    このページのサンプルコードは、環境変数 `OPENAI_API_KEY` が設定されていることを前提としています。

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
                    windowSize(20) // 直近の20件のメッセージのみを保持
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
                            config.windowSize(20); // 直近の20件のメッセージのみを保持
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

`agent.run()` の第2引数は、進行中の会話を識別・区別するために使用される[セッションID](index.md#session-ids)です。
このサンプルでは、一度に1つの会話しか行われないため定数となっています。
実際のアプリケーションでは、例えば同一ユーザーに関連する会話ごとに固有のIDを個別に割り当てることができます。

エージェントは、会話履歴をメモリ内に保持するデフォルトの[履歴プロバイダー](index.md#history-providers)を使用します。
これは、アプリケーションが終了すると履歴が失われることを意味します。
実際のアプリケーションでは、カスタムの履歴プロバイダーを実装して、データベースやファイルに履歴を永続化する必要があります。

`windowSize(20)` [プリプロセッサ](index.md#preprocessors)はコンテキストサイズを制限し、エージェントが直近の最大20件のメッセージのみを保存するようにします。
これがないと、プロンプトのサイズがコンテキスト制限を超えて増大する可能性があります。

## セッションの例 {id="example-session"}

```
You: My name is Alice.
Assistant: Nice to meet you, Alice! How can I help you today?

You: What's my favorite color? It's blue.
Assistant: Got it — your favorite color is blue!

You: What's my name?
Assistant: Your name is Alice!
```

各対話はエージェントの独立した実行であるにもかかわらず、エージェントは正しく「Your name is Alice!」と答えています。これは、`ChatMemory` 機能が3つ目のメッセージを処理する前に以前のやり取りを読み込んでいるためです。