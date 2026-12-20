# LLMセッションと手動の履歴管理

このページでは、読み取りセッションおよび書き込みセッションの操作方法、会話履歴の管理、大規模言語モデル（LLM）へのリクエスト送信など、LLMセッションに関する詳細情報を提供します。

## はじめに {id="introduction"}

LLMセッションは、言語モデル（LLM）とやり取りするための構造化された方法を提供する基本的な概念です。
会話履歴を管理し、LLMへのリクエストを処理し、ツールの実行やレスポンスの処理を行うための一貫したインターフェースを提供します。

## LLMセッションの理解 {id="understanding-llm-sessions"}

LLMセッションは、言語モデルと対話するためのコンテキストを表します。セッションには以下がカプセル化されています。

- 会話履歴（プロンプト）
- 利用可能なツール
- LLMへリクエストを行うためのメソッド
- 会話履歴を更新するためのメソッド
- ツールを実行するためのメソッド

セッションは `AIAgentLLMContext` クラスによって管理され、このクラスが読み取りセッションおよび書き込みセッションを作成するためのメソッドを提供します。

### セッションの種類 {id="session-types"}

Koogフレームワークは、2種類のセッションを提供します。

1. **書き込みセッション（Write Sessions）** (`AIAgentLLMWriteSession`): プロンプトやツールの変更、LLMリクエストの実行、ツールの実行が可能です。書き込みセッション内で行われた変更は、LLMコンテキストに永続化されます。

2. **読み取りセッション（Read Sessions）** (`AIAgentLLMReadSession`): プロンプトとツールへの読み取り専用アクセスを提供します。変更を加えずに現在の状態を確認する場合に便利です。

主な違いは、書き込みセッションは会話履歴を変更できますが、読み取りセッションは変更できない点です。

### セッションのライフサイクル {id="session-lifecycle"}

セッションには明確に定義されたライフサイクルがあります。

1. **作成（Creation）**: `llm.writeSession { ... }` や `llm.readSession { ... }` などを使用してセッションが作成されます。
2. **アクティブフェーズ（Active phase）**: ラムダブロックの実行中、セッションはアクティブになります。
3. **終了（Termination）**: ラムダブロックが完了すると、セッションは自動的に閉じられます。

セッションは `AutoCloseable` インターフェースを実装しているため、例外が発生した場合でも適切にクリーンアップされることが保証されます。

## LLMセッションの操作 {id="working-with-llm-sessions"}

### セッションの作成 {id="creating-sessions"}

セッションは `AIAgentLLMContext` クラスのメソッドを使用して作成します。
=== "Kotlin"

    <!--- INCLUDE
    import ai.koog.agents.core.dsl.builder.strategy
    import ai.koog.agents.core.dsl.builder.node

    val strategy = strategy<Unit, Unit>("strategy-name") {
        val node by node<Unit, Unit> {
    -->
    <!--- SUFFIX
       }
    }
    -->
    ```kotlin
    // 書き込みセッションの作成
    llm.writeSession {
        // ここにセッションのコードを記述
    }

    // 読み取りセッションの作成
    llm.readSession {
        // ここにセッションのコードを記述
    }
    ```
    <!--- KNIT example-sessions-01.kt -->

=== "Java"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.entity.AIAgentNode;
    class exampleSessionsJava01 {
        public static void main(String[] args) {
            var node = AIAgentNode.builder("node_name")
                .withInput(String.class)
                .withOutput(Void.class)
                .withAction((input, ctx) -> {
    -->
    <!--- SUFFIX
                    return null;
                })
                .build();
        }
    }
    -->
    ```java
    // 書き込みセッションの作成
    ctx.getLlm().writeSession(session -> {
        // ここにセッションのコードを記述
        return null;
    });

    // 読み取りセッションの作成
    ctx.getLlm().readSession(session -> {
        // ここにセッションのコードを記述
        return null;
    });
    ```
    <!--- KNIT exampleSessionsJava01.java -->

これらの関数は、セッションのコンテキスト内で実行されるラムダブロックを受け取ります。ブロックが完了すると、セッションは自動的に閉じられます。

### セッションのスコープとスレッドセーフ性 {id="session-scope-and-thread-safety"}

セッションは読み取り/書き込みロック（read-write lock）を使用してスレッドセーフ性を保証します。

- 複数の読み取りセッションを同時にアクティブにできます。
- 同時にアクティブにできる書き込みセッションは1つだけです。
- 書き込みセッションは、他のすべてのセッション（読み取りと書き込みの両方）をブロックします。

これにより、並行した変更によって会話履歴が破損するのを防ぎます。

### セッションプロパティへのアクセス {id="accessing-session-properties"}

セッション内では、プロンプトとツールにアクセスできます。

=== "Kotlin"

    <!--- INCLUDE
    import ai.koog.agents.core.dsl.builder.strategy
    import ai.koog.agents.core.dsl.builder.node

    val strategy = strategy<Unit, Unit>("strategy-name") {
        val node by node<Unit, Unit> {
    -->
    <!--- SUFFIX
       }
    }
    -->
    ```kotlin
    llm.readSession {
        val messageCount = prompt.messages.size
        val availableTools = tools.map { it.name }
    }
    ```
    <!--- KNIT example-sessions-02.kt -->

=== "Java"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.entity.AIAgentNode;
    class exampleSessionsJava02 {
        public static void main(String[] args) {
            var node = AIAgentNode.builder("node_name")
                .withInput(String.class)
                .withOutput(Void.class)
                .withAction((input, ctx) -> {
    -->
    <!--- SUFFIX
                    return null;
                })
                .build();
        }
    }
    -->
    ```java
    ctx.getLlm().readSession(session -> {
        int messageCount = session.getPrompt().getMessages().size();
        var availableTools = session.getTools().stream().map(tool -> tool.getName()).toList();
        return null;
    });
    ```
    <!--- KNIT exampleSessionsJava02.java -->

書き込みセッションでは、これらのプロパティを変更することも可能です。

=== "Kotlin"

    <!--- INCLUDE
    import ai.koog.agents.core.dsl.builder.strategy
    import ai.koog.agents.core.dsl.builder.node
    import ai.koog.agents.core.tools.ToolDescriptor

    val newTools = listOf<ToolDescriptor>()

    val strategy = strategy<Unit, Unit>("strategy-name") {
        val node by node<Unit, Unit> {
    -->
    <!--- SUFFIX
       }
    }
    -->
    ```kotlin
    llm.writeSession {
        // プロンプトを変更
        appendPrompt {
            user("New user message")
        }

        // ツールを変更
        tools = newTools
    }
    ```
    <!--- KNIT example-sessions-03.kt -->

=== "Java"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.entity.AIAgentNode;
    import ai.koog.agents.core.tools.ToolDescriptor;
    import java.util.Collections;
    class exampleSessionsJava03 {
        public static void main(String[] args) {
            var newTools = Collections.<ToolDescriptor>emptyList();

            var node = AIAgentNode.builder("node_name")
                .withInput(String.class)
                .withOutput(Void.class)
                .withAction((input, ctx) -> {
    -->
    <!--- SUFFIX
                    return null;
                })
                .build();
        }
    }
    -->
    ```java
    ctx.getLlm().writeSession(session -> {
        // プロンプトを変更
        session.appendPrompt(promptBuilder -> {
            promptBuilder.user("New user message");
            return null;
        });

        // ツールを変更
        session.setTools(newTools);
        return null;
    });
    ```
    <!--- KNIT exampleSessionsJava03.java -->

詳細については、[AIAgentLLMReadSession](api:agents-core::ai.koog.agents.core.agent.session.AIAgentLLMReadSession) および [AIAgentLLMWriteSession](api:agents-core::ai.koog.agents.core.agent.session.AIAgentLLMWriteSession) の詳細なAPIリファレンスを参照してください。

## LLMリクエストの実行 {id="making-llm-requests"}

### 基本的なリクエストメソッド {id="basic-request-methods"}

LLMリクエストを実行するための最も一般的なメソッドは以下のとおりです。

1. `requestLLM()`: 現在のプロンプトとツールを使用してLLMにリクエストを送信し、レスポンスを返します。

2. `requestLLMWithoutTools()`: 現在のプロンプトを使用し、ツールを一切使わずにLLMにリクエストを送信し、単一のレスポンスを返します。

3. `requestLLMForceOneTool()`: 現在のプロンプトとツールを使用してLLMにリクエストを送信し、1つのツールの使用を強制します。

4. `requestLLMOnlyCallingTools()`: ツールの呼び出しのみによって処理されるべきリクエストをLLMに送信します。

例:

=== "Kotlin"

    <!--- INCLUDE
    import ai.koog.agents.core.dsl.builder.strategy
    import ai.koog.agents.core.dsl.builder.node

    val strategy = strategy<Unit, Unit>("strategy-name") {
        val node by node<Unit, Unit> {
    -->
    <!--- SUFFIX
       }
    }
    -->
    ```kotlin
    llm.writeSession {
        // ツールを有効にしてリクエストを実行
        val response = requestLLM()

        // ツールなしでリクエストを実行
        val responseWithoutTools = requestLLMWithoutTools()
    }
    ```
    <!--- KNIT example-sessions-04.kt -->

=== "Java"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.entity.AIAgentNode;
    import ai.koog.prompt.message.Message;
    class exampleSessionsJava04 {
        public static void main(String[] args) {
            var node = AIAgentNode.builder("node_name")
                .withInput(String.class)
                .withOutput(Void.class)
                .withAction((input, ctx) -> {
    -->
    <!--- SUFFIX
                    return null;
                })
                .build();
        }
    }
    -->
    ```java
    ctx.getLlm().writeSession(session -> {
        // ツールを有効にしてリクエストを実行
        var response = session.requestLLM();

        // ツールなしでリクエストを実行
        var responseWithoutTools = session.requestLLMWithoutTools();

        return null;
    });
    ```
    <!--- KNIT exampleSessionsJava04.java -->

### リクエストの動作の仕組み {id="how-requests-work"}

LLMリクエストは、リクエストメソッドのいずれかを明示的に呼び出したときに実行されます。理解しておくべき重要なポイントは以下のとおりです。

1. **明示的な呼び出し**: リクエストは、`requestLLM()` や `requestLLMWithoutTools()` などのメソッドを呼び出したときにのみ発生します。
2. **即時実行**: リクエストメソッドを呼び出すと即座にリクエストが送信され、レスポンスを受信するまでメソッドはブロックされます。
3. **履歴の自動更新**: 書き込みセッションでは、レスポンスが会話履歴に自動的に追加されます。

### ツールを使用したリクエストメソッド {id="request-methods-with-tools"}

ツールを有効にしてリクエストを送信すると、LLMはテキストレスポンスの代わりにツール呼び出し（tool call）を返す場合があります。リクエストメソッドはこれを透過的に処理します。

=== "Kotlin"

    <!--- INCLUDE
    import ai.koog.agents.core.dsl.builder.strategy
    import ai.koog.agents.core.dsl.builder.node
    import ai.koog.prompt.message.MessagePart

    val strategy = strategy<Unit, Unit>("strategy-name") {
        val node by node<Unit, Unit> {
    -->
    <!--- SUFFIX
       }
    }
    -->
    ```kotlin
    llm.writeSession {
        val response = requestLLM()

        // レスポンスにはツール呼び出しやテキストが含まれる場合があります
        val toolCalls = response.parts.filterIsInstance<MessagePart.Tool.Call>()
        if (toolCalls.isNotEmpty()) {
            // ツール呼び出しを処理
        } else {
            // テキストレスポンスを処理
        }
    }
    ```
    <!--- KNIT example-sessions-05.kt -->

=== "Java"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.entity.AIAgentNode;
    import ai.koog.prompt.message.Message;
    import ai.koog.prompt.message.MessagePart;
    class exampleSessionsJava05 {
        public static void main(String[] args) {
            var node = AIAgentNode.builder("node_name")
                .withInput(String.class)
                .withOutput(Void.class)
                .withAction((input, ctx) -> {
    -->
    <!--- SUFFIX
                    return null;
                })
                .build();
        }
    }
    -->
    ```java
    ctx.getLlm().writeSession(session -> {
        var response = session.requestLLM();

        // レスポンスのパートにはツール呼び出しまたはテキストコンテンツが含まれる場合があります
        boolean hasToolCall = response.getParts().stream()
            .anyMatch(p -> p instanceof MessagePart.Tool.Call);
        if (hasToolCall) {
            // ツール呼び出しを処理
        } else {
            // テキストレスポンスを処理
        }
        return null;
    });
    ```
    <!--- KNIT exampleSessionsJava05.java -->

実際には、エージェントグラフがこのルーティングを自動的に処理するため、通常はレスポンスの種類を手動でチェックする必要はありません。

### 構造化リクエストとストリーミングリクエスト {id="structured-and-streaming-requests"}

より高度なユースケース向けに、構造化リクエストおよびストリーミングリクエスト用のメソッドが用意されています。

1. `requestLLMStructured()`: 特定の構造化された形式でレスポンスを提供するようLLMにリクエストします。

2. `requestLLMStructuredOneShot()`: `requestLLMStructured()` と同様ですが、リトライや修正を行いません。

3. `requestLLMStreaming()`: LLMに対してストリーミングリクエストを行い、レスポンスチャンクの Flow を返します。ストリーミングの詳細については、[Streaming API](streaming-api.md) ページを参照してください。

例:

=== "Kotlin"

    <!--- INCLUDE
    import ai.koog.agents.core.dsl.builder.strategy
    import ai.koog.agents.core.dsl.builder.node
    import ai.koog.agents.example.exampleParallelNodeExecution07.JokeRating

    val strategy = strategy<Unit, Unit>("strategy-name") {
        val node by node<Unit, Unit> {
    -->
    <!--- SUFFIX
       }
    }
    -->
    ```kotlin
    llm.writeSession {
        // 構造化リクエストを実行
        val structuredResponse = requestLLMStructured<JokeRating>()

        // ストリーミングリクエストを実行
        val responseStream = requestLLMStreaming()
        responseStream.collect { chunk ->
            // 各チャンクが到着するたびに処理
        }
    }
    ```
    <!--- KNIT example-sessions-06.kt -->

=== "Java"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.entity.AIAgentNode;
    class exampleSessionsJava06 {
        public static void main(String[] args) {
            var node = AIAgentNode.builder("node_name")
                .withInput(String.class)
                .withOutput(Void.class)
                .withAction((input, ctx) -> {
    -->
    <!--- SUFFIX
                    return null;
                })
                .build();
        }
    }
    -->
    ```java
    ctx.getLlm().writeSession(session -> {
        // ツールなしのリクエストを実行
        var responseWithoutTools = session.requestLLMWithoutTools();

        // ストリーミングリクエストを実行
        var responseStream = session.requestLLMStreaming();
        // Flow.Publisher<StreamFrame> からチャンクを処理
        return null;
    });
    ```
    <!--- KNIT exampleSessionsJava06.java -->

## 会話履歴の管理 {id="managing-conversation-history"}

### プロンプトの更新 {id="updating-the-prompt"}

書き込みセッションでは、`appendPrompt` メソッドを使用してプロンプト（会話履歴）にメッセージを追加できます。

=== "Kotlin"

    <!--- INCLUDE
    import ai.koog.agents.core.dsl.builder.strategy
    import ai.koog.agents.core.dsl.builder.node
    import ai.koog.prompt.message.MessagePart

    val myToolResult = MessagePart.Tool.Result(
        id = "",
        tool = "",
        output = "",
    )

    val strategy = strategy<Unit, Unit>("strategy-name") {
        val node by node<Unit, Unit> {
    -->
    <!--- SUFFIX
       }
    }
    -->
    ```kotlin
    llm.writeSession {
        appendPrompt {
            // システムメッセージを追加
            system("You are a helpful assistant.")

            // ユーザーメッセージを追加
            user("Hello, can you help me with a coding question?")

            // アシスタントメッセージを追加
            assistant("Of course! What's your question?")

            // ツールの結果を追加
            toolResult(myToolResult)
        }
    }
    ```
    <!--- KNIT example-sessions-07.kt -->

=== "Java"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.entity.AIAgentNode;
    class exampleSessionsJava07 {
        public static void main(String[] args) {
            var node = AIAgentNode.builder("node_name")
                .withInput(String.class)
                .withOutput(Void.class)
                .withAction((input, ctx) -> {
    -->
    <!--- SUFFIX
                    return null;
                })
                .build();
        }
    }
    -->
    ```java
    ctx.getLlm().writeSession(session -> {
        session.appendPrompt(promptBuilder -> {
            // システムメッセージを追加
            promptBuilder.system("You are a helpful assistant.");

            // ユーザーメッセージを追加
            promptBuilder.user("Hello, can you help me with a coding question?");

            // アシスタントメッセージを追加
            promptBuilder.assistant("Of course! What's your question?");

            // ツール実行後のフォローアップコンテキストを追加
            promptBuilder.assistant("Tool execution completed successfully.");
            return null;
        });
        return null;
    });
    ```
    <!--- KNIT exampleSessionsJava07.java -->

また、`prompt` プロパティに新しい `Prompt` オブジェクトを割り当てることで、プロンプトを完全に書き換えることもできます。

=== "Kotlin"

    <!--- INCLUDE
    import ai.koog.agents.core.dsl.builder.strategy
    import ai.koog.agents.core.dsl.builder.node
    import ai.koog.prompt.message.Message

    val filteredMessages = emptyList<Message>()

    val strategy = strategy<Unit, Unit>("strategy-name") {
        val node by node<Unit, Unit> {
    -->
    <!--- SUFFIX
       }
    }
    -->
    ```kotlin
    llm.writeSession {
        // 古いプロンプトに基づいて新しいプロンプトを作成
        prompt = prompt.copy(messages = filteredMessages)
    }
    ```
    <!--- KNIT example-sessions-08.kt -->

=== "Java"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.entity.AIAgentNode;
    import ai.koog.prompt.Prompt;
    class exampleSessionsJava08 {
        public static void main(String[] args) {
            var node = AIAgentNode.builder("node_name")
                .withInput(String.class)
                .withOutput(Void.class)
                .withAction((input, ctx) -> {
    -->
    <!--- SUFFIX
                    return null;
                })
                .build();
        }
    }
    -->
    ```java
    ctx.getLlm().writeSession(session -> {
        var oldPrompt = session.getPrompt();
        // プロンプトを再構築して置き換え（Javaでの手動書き換えアプローチ）
        session.setPrompt(
            Prompt.builder(oldPrompt.getId())
                .user("Retained summary of previous conversation")
                .build()
        );
        return null;
    });
    ```
    <!--- KNIT exampleSessionsJava08.java -->

### レスポンス時の自動的な履歴更新 {id="automatic-history-update-on-response"}

書き込みセッションでLLMリクエストを実行すると、レスポンスは会話履歴に自動的に追加されます。

=== "Kotlin"

    <!--- INCLUDE
    import ai.koog.agents.core.dsl.builder.strategy
    import ai.koog.agents.core.dsl.builder.node

    val strategy = strategy<Unit, Unit>("strategy-name") {
        val node by node<Unit, Unit> {
    -->
    <!--- SUFFIX
       }
    }
    -->
    ```kotlin
    llm.writeSession {
        // ユーザーメッセージを追加
        appendPrompt {
            user("What's the capital of France?")
        }

        // リクエストを実行 - レスポンスは自動的に履歴に追加されます
        val response = requestLLM()

        // これでプロンプトにはユーザーメッセージとモデルのレスポンスの両方が含まれます
    }
    ```
    <!--- KNIT example-sessions-09.kt -->

=== "Java"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.entity.AIAgentNode;
    class exampleSessionsJava09 {
        public static void main(String[] args) {
            var node = AIAgentNode.builder("node_name")
                .withInput(String.class)
                .withOutput(Void.class)
                .withAction((input, ctx) -> {
    -->
    <!--- SUFFIX
                    return null;
                })
                .build();
        }
    }
    -->
    ```java
    ctx.getLlm().writeSession(session -> {
        // ユーザーメッセージを追加
        session.appendPrompt(promptBuilder -> {
            promptBuilder.user("What's the capital of France?");
            return null;
        });

        // リクエストを実行 - レスポンスは自動的に履歴に追加されます
        var response = session.requestLLM();

        // これでプロンプトにはユーザーメッセージとモデルのレスポンスの両方が含まれます
        return null;
    });
    ```
    <!--- KNIT exampleSessionsJava09.java -->

この自動履歴更新は書き込みセッションの主要な機能であり、会話が自然に流れるようにします。

### 履歴の圧縮 {id="history-compression"}

長時間にわたる会話では、履歴が肥大化して大量のトークンを消費する可能性があります。プラットフォームは履歴を圧縮するためのメソッドを提供しています。

=== "Kotlin"

    <!--- INCLUDE
    import ai.koog.agents.core.dsl.builder.strategy
    import ai.koog.agents.core.dsl.builder.node
    import ai.koog.agents.core.dsl.extension.HistoryCompressionStrategy

    val strategy = strategy<Unit, Unit>("strategy-name") {
        val node by node<Unit, Unit> {
    -->
    <!--- SUFFIX
       }
    }
    -->
    ```kotlin
    llm.writeSession {
        // TLDRアプローチを使用して履歴を圧縮
        replaceHistoryWithTLDR(HistoryCompressionStrategy.WholeHistory, preserveMemory = true)
    }
    ```
    <!--- KNIT example-sessions-10.kt -->

=== "Java"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.entity.AIAgentNode;
    class exampleSessionsJava10 {
        public static void main(String[] args) {
    -->
    <!--- SUFFIX
        }
    }
    -->
    ```java
    // 履歴圧縮には専用のJavaノードを使用します。
    var compressHistory = AIAgentNode.llmCompressHistory("compressHistory");
    ```
    <!--- KNIT exampleSessionsJava10.java -->

また、ストラテジーグラフ内の `nodeLLMCompressHistory` ノードを使用して、特定のポイントで履歴を圧縮することもできます。

履歴の圧縮および圧縮戦略の詳細については、[履歴の圧縮](history-compression.md) を参照してください。

## セッション内でのツールの実行 {id="running-tools-in-sessions"}

### ツールの呼び出し {id="calling-tools"}

書き込みセッションには、ツールを呼び出すためのいくつかのメソッドが用意されています。

1. `callTool(tool, args)`: 参照によってツールを呼び出します。

2. `callTool(toolName, args)`: 名前によってツールを呼び出します。

3. `callTool(toolClass, args)`: クラスによってツールを呼び出します。

4. `callToolRaw(toolName, args)`: 名前によってツールを呼び出し、生の文字列結果を返します。

例:

=== "Kotlin"

    <!--- INCLUDE
    import ai.koog.agents.core.dsl.builder.strategy
    import ai.koog.agents.core.dsl.builder.node
    import ai.koog.agents.ext.tool.AskUser
    import ai.koog.agents.core.agent.session.callTool
    import ai.koog.agents.core.agent.session.callToolRaw

    val myTool = AskUser
    val myArgs = AskUser.Args("this is a string")

    typealias MyTool = AskUser

    val strategy = strategy<Unit, Unit>("strategy-name") {
        val node by node<Unit, Unit> {
    -->
    <!--- SUFFIX
       }
    }
    -->
    ```kotlin
    llm.writeSession {
        // 参照によってツールを呼び出し
        val result = callTool(myTool, myArgs)

        // 名前によってツールを呼び出し
        val result2 = callTool("myToolName", myArgs)

        // クラスによってツールを呼び出し
        val result3 = callTool(MyTool::class, myArgs)

        // ツールを呼び出して生の結果を取得
        val rawResult = callToolRaw("myToolName", myArgs)
    }
    ```
    <!--- KNIT example-sessions-11.kt -->

=== "Java"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.entity.AIAgentNode;
    class exampleSessionsJava11 {
        public static void main(String[] args) {
    -->
    <!--- SUFFIX
        }
    }
    -->
    ```java
    // Javaではグラフストラテジー内で専用のツール実行ノードを使用します。
    var executeTool = AIAgentNode.executeTools("executeTool");
    var sendToolResult = AIAgentNode.llmSendToolResults("sendToolResult");
    ```
    <!--- KNIT exampleSessionsJava11.java -->

### ツールの並列実行 {id="parallel-tool-runs"}

複数のツールを並列に実行するために、書き込みセッションは `Flow` の拡張関数を提供しています。

=== "Kotlin"

    <!--- INCLUDE
    import ai.koog.agents.core.dsl.builder.strategy
    import ai.koog.agents.core.dsl.builder.node
    import ai.koog.agents.ext.tool.AskUser
    import kotlinx.coroutines.flow.flow

    typealias MyTool = AskUser

    val data = ""
    fun parseDataToArgs(data: String) = flow { emit(AskUser.Args(data)) }

    val strategy = strategy<Unit, Unit>("strategy-name") {
        val node by node<Unit, Unit> {
    -->
    <!--- SUFFIX
       }
    }
    -->
    ```kotlin
    llm.writeSession {
        // ツールを並列実行
        parseDataToArgs(data).toParallelToolCalls(MyTool::class).collect { result ->
            // 各結果を処理
        }

        // ツールを並列実行して生の結果を取得
        parseDataToArgs(data).toParallelToolCallsRaw(MyTool::class).collect { rawResult ->
            // 各生結果を処理
        }
    }
    ```
    <!--- KNIT example-sessions-12.kt -->

=== "Java"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.entity.AIAgentNode;
    class exampleSessionsJava12 {
        public static void main(String[] args) {
    -->
    <!--- SUFFIX
        }
    }
    -->
    ```java
    // 複数ツール実行に対するJavaの同等機能: executeToolsノードを使用します。
    var executeMultipleTools = AIAgentNode.executeTools("executeMultipleTools");
    ```
    <!--- KNIT exampleSessionsJava12.java -->

これは、大量のデータを効率的に処理する場合に便利です。

## ベストプラクティス {id="best-practices"}

LLMセッションを扱う際は、以下のベストプラクティスに従ってください。

1. **適切なセッションタイプを使用する**: 会話履歴を変更する必要がある場合は書き込みセッションを使用し、読み取るだけでよい場合は読み取りセッションを使用します。

2. **セッションを短く保つ**: セッションは特定のタスクに集中させ、リソースを解放するためにできるだけ早く閉じるようにします。

3. **例外を処理する**: リソースリークを防ぐため、セッション内で例外を適切に処理するようにしてください。

4. **履歴サイズを管理する**: 長時間の会話では、履歴圧縮を使用してトークン消費量を削減します。

5. **高レベルな抽象化を優先する**: 可能な場合は、セッションを直接操作する代わりに `nodeLLMRequest` などのノードベースのAPIを使用します。

6. **スレッドセーフ性を意識する**: 書き込みセッションは他のセッションをブロックすることを念頭に置き、書き込み操作はできる限り短く保ちます。

7. **複雑なデータには構造化リクエストを使用する**: LLMに構造化データを返させたい場合は、自由形式のテキストをパースする代わりに `requestLLMStructured` を使用します。

8. **長いレスポンスにはストリーミングを使用する**: 長いレスポンスの場合は、`requestLLMStreaming` を使用してレスポンスが到着するたびに順次処理します。

## トラブルシューティング {id="troubleshooting"}

### セッションがすでに閉じられている（Session already closed） {id="session-already-closed"}

`Cannot use session after it was closed` などのエラーが表示される場合、ラムダブロックが完了した後にセッションを使用しようとしています。すべてのセッション操作がセッションブロック内で実行されていることを確認してください。

### 履歴が大きすぎる（History too large） {id="history-too-large"}

履歴が肥大化しすぎて大量のトークンを消費する場合は、履歴圧縮手法を使用してください。

=== "Kotlin"

    <!--- INCLUDE
    import ai.koog.agents.core.dsl.builder.strategy
    import ai.koog.agents.core.dsl.builder.node
    import ai.koog.agents.core.dsl.extension.HistoryCompressionStrategy

    val strategy = strategy<Unit, Unit>("strategy-name") {
        val node by node<Unit, Unit> {
    -->
    <!--- SUFFIX
       }
    }
    -->
    ```kotlin
    llm.writeSession {
        replaceHistoryWithTLDR(HistoryCompressionStrategy.FromLastNMessages(10), preserveMemory = true)
    }
    ```
    <!--- KNIT example-sessions-13.kt -->

=== "Java"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.entity.AIAgentNode;
    class exampleSessionsJava13 {
        public static void main(String[] args) {
    -->
    <!--- SUFFIX
        }
    }
    -->
    ```java
    // Javaの圧縮ノードを使用して最近の履歴を圧縮します。
    var compressHistory = AIAgentNode.llmCompressHistory("compressHistory");
    ```
    <!--- KNIT exampleSessionsJava13.java -->

詳細については、[履歴の圧縮](history-compression.md) を参照してください。

### ツールが見つからない（Tool not found） {id="tool-not-found"}

ツールが見つからないというエラーが表示される場合は、以下を確認してください。

- ツールがツールレジストリに正しく登録されているか。
- 正しいツール名またはクラスを使用しているか。

## APIドキュメント {id="api-documentation"}

詳細については、完全な [AIAgentLLMSession](api:agents-core::ai.koog.agents.core.agent.session.AIAgentLLMSession) および [AIAgentLLMContext](api:agents-core::ai.koog.agents.core.agent.context.AIAgentLLMContext) のリファレンスを参照してください。