# カスタムノードの実装

このページでは、Koogフレームワークで独自のカスタムノードを実装する方法について詳しく説明します。
カスタムノードを使用すると、特定の操作を実行する再利用可能なコンポーネントを作成して、エージェントワークフローの機能を拡張できます。

グラフノードの概要、その使用法、および既存のデフォルトノードの詳細については、[Graph nodes](nodes-and-components.md) を参照してください。

## ノードアーキテクチャの概要 {id="node-architecture-overview"}

実装の詳細に入る前に、Koogフレームワークにおけるノードのアーキテクチャを理解することが重要です。ノードはエージェントワークフローの基本的な構成要素であり、各ノードはワークフローにおける特定の操作または変換を表します。ノード間はエッジを使用して接続し、ノード間の実行フローを定義します。

各ノードには、入力を受け取って出力を生成する `execute` メソッドがあり、その出力はワークフロー内の次のノードに渡されます。

## カスタムノードの実装 {id="implementing-a-custom-node"}

カスタムノードの実装は、入力データに対して基本的なロジックを実行して出力を返す単純なものから、パラメータを受け取って実行間で状態を保持するより複雑なノードの実装まで多岐にわたります。

### 基本的なノードの実装 {id="basic-node-implementation"}

グラフ内にカスタムノードを実装し、独自のカスタムロジックを定義する最もシンプルな方法は、次のパターンを使用することです。

=== "Kotlin"

    <!--- INCLUDE
    import ai.koog.agents.core.dsl.builder.strategy
    import ai.koog.agents.core.dsl.builder.node
    typealias Input = String
    typealias Output = Int
    val returnValue = 42
    val str = strategy<Input, Output>("my-strategy") {
    -->
    <!--- SUFFIX
    }
    -->
    ```kotlin
    val myNode by node<Input, Output>("node_name") { input ->
        // 処理
        returnValue
    }
    ```
    <!--- KNIT example-custom-nodes-01.kt -->

=== "Java"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.entity.AIAgentNode;
    class exampleCustomNodesJava01 {
        static class Input {}
        static class Output {}
        static Output returnValue = new Output();
        public static void main(String[] args) {
    -->
    <!--- SUFFIX
        }
    }
    -->
    ```java
    var myNode = AIAgentNode.builder("node_name")
        .withInput(Input.class)
        .withOutput(Output.class)
        .withAction((input, ctx) -> {
            // 処理
            return returnValue;
        })
        .build();
    ```
    <!--- KNIT exampleCustomNodesJava01.java -->

上記のコードは、事前に定義された `Input` 型と `Output` 型を持ち、オプションで名前の文字列パラメータ（`node_name`）を受け取るカスタムノード `myNode` を表しています。Kotlinでは `node` DSL関数を使用します。Javaでは `AIAgentNode.builder()` パターンを使用します。

実際の例として、文字列の入力を受け取り、その入力の長さを返すシンプルなノードを以下に示します。

=== "Kotlin"

    <!--- INCLUDE
    import ai.koog.agents.core.dsl.builder.strategy
    import ai.koog.agents.core.dsl.builder.node
    val str = strategy<String, Int>("my-strategy") {
    -->
    <!--- SUFFIX
    }
    -->
    ```kotlin
    val myNode by node<String, Int>("node_name") { input ->
        // 処理
        input.length
    }
    ```
    <!--- KNIT example-custom-nodes-02.kt -->

=== "Java"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.entity.AIAgentNode;
    class exampleCustomNodesJava02 {
        public static void main(String[] args) {
    -->
    <!--- SUFFIX
        }
    }
    -->
    ```java
    var myNode = AIAgentNode.builder("node_name")
        .withInput(String.class)
        .withOutput(Integer.class)
        .withAction((input, ctx) -> {
            // 処理
            return input.length();
        })
        .build();
    ```
    <!--- KNIT exampleCustomNodesJava02.java -->

カスタムノードを作成するもう1つの方法は、再利用可能な関数として抽出することです。Kotlinでは、`node` 関数を呼び出す `AIAgentSubgraphBuilderBase` の拡張関数を定義します。Javaでは、ノードビルダーの呼び出しをヘルパーメソッドに抽出します。

=== "Kotlin"

    <!--- INCLUDE
    import ai.koog.agents.core.dsl.builder.AIAgentNodeDelegate
    import ai.koog.agents.core.dsl.builder.AIAgentSubgraphBuilderBase
    import ai.koog.agents.core.dsl.builder.strategy
    import ai.koog.agents.core.dsl.builder.node
    typealias Input = String
    typealias Output = String
    val strategy = strategy<String, String>("strategy_name") {
    -->
    <!--- SUFFIX
    }
    -->
    ```kotlin
    fun AIAgentSubgraphBuilderBase<*, *>.myCustomNode(
        name: String? = null
    ): AIAgentNodeDelegate<Input, Output> = node(name) { input ->
        // カスタムロジック
        input // 入力をそのまま出力として返す（パススルー）
    }

    val myCustomNode by myCustomNode("node_name")
    ```
    <!--- KNIT example-custom-nodes-03.kt -->

=== "Java"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.entity.AIAgentNode;
    class exampleCustomNodesJava03 {
        public static void main(String[] args) {
    -->
    <!--- SUFFIX
        }
    }
    -->
    ```java
    var myCustomNode = AIAgentNode.builder("node_name")
        .withInput(String.class)
        .withOutput(String.class)
        .withAction((input, ctx) -> {
            // カスタムロジック
            return input; // 入力をそのまま出力として返す（パススルー）
        })
        .build();
    ```
    <!--- KNIT exampleCustomNodesJava03.java -->

これにより、何らかのカスタムロジックを実行しつつ、入力を変更せずに出力としてそのまま返すパススルーノードが作成されます。

### 追加の引数を持つノード {id="nodes-with-additional-arguments"}

動作をカスタマイズするための引数を受け取るノードを作成できます。

=== "Kotlin"

    <!--- INCLUDE
    import ai.koog.agents.core.dsl.builder.AIAgentNodeDelegate
    import ai.koog.agents.core.dsl.builder.AIAgentSubgraphBuilderBase
    import ai.koog.agents.core.dsl.builder.strategy
    import ai.koog.agents.core.dsl.builder.node
    typealias Input = String
    typealias Output = String
    val strategy = strategy<String, String>("strategy_name") {
    -->
    <!--- SUFFIX
    }
    -->
    ```kotlin
        fun AIAgentSubgraphBuilderBase<*, *>.myNodeWithArguments(
        name: String? = null,
        arg1: String,
        arg2: Int
    ): AIAgentNodeDelegate<Input, Output> = node(name) { input ->
        // カスタムロジックで arg1 と arg2 を使用
        input // 入力をそのまま出力として返す
    }

    val myCustomNode by myNodeWithArguments("node_name", arg1 = "value1", arg2 = 42)
    ```
    <!--- KNIT example-custom-nodes-04.kt -->

=== "Java"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.entity.AIAgentNode;
    class exampleCustomNodesJava04 {
        public static void main(String[] args) {
    -->
    <!--- SUFFIX
        }
    }
    -->
    ```java
    String arg1 = "value1";
    int arg2 = 42;

    var myCustomNode = AIAgentNode.builder("node_name")
        .withInput(String.class)
        .withOutput(String.class)
        .withAction((input, ctx) -> {
            // カスタムロジックで arg1 と arg2 を使用
            return input; // 入力をそのまま出力として返す
        })
        .build();
    ```
    <!--- KNIT exampleCustomNodesJava04.java -->

### パラメータ化されたノード {id="parameterized-nodes"}

ジェネリックな入力および出力の型パラメータを持つノードを定義できます。Kotlinでは、`reified` 型パラメータを持つ `inline` 関数を使用します。Javaでは、ノードのビルド時に型を明示的に指定します。

=== "Kotlin"

    <!--- INCLUDE
    import ai.koog.agents.core.dsl.builder.AIAgentNodeDelegate
    import ai.koog.agents.core.dsl.builder.AIAgentSubgraphBuilderBase
    import ai.koog.agents.core.dsl.builder.strategy
    import ai.koog.agents.core.dsl.builder.node
    -->
    ```kotlin
    inline fun <reified T> AIAgentSubgraphBuilderBase<*, *>.myParameterizedNode(
        name: String? = null,
    ): AIAgentNodeDelegate<T, T> = node(name) { input ->
        // 追加のアクションを実行
        // 入力をそのまま出力として返す
        input
    }

    val strategy = strategy<String, String>("strategy_name") {
        val myCustomNode by myParameterizedNode<String>("node_name")
    }
    ```
    <!--- KNIT example-custom-nodes-05.kt -->

=== "Java"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.entity.AIAgentNode;
    class exampleCustomNodesJava05 {
        public static void main(String[] args) {
    -->
    <!--- SUFFIX
        }
    }
    -->
    ```java
    // Javaでは、ノードのビルド時に型を明示的に指定します
    var myCustomNode = AIAgentNode.builder("node_name")
        .withInput(String.class)
        .withOutput(String.class)
        .withAction((input, ctx) -> {
            // 追加のアクションを実行
            // 入力をそのまま出力として返す
            return input;
        })
        .build();
    ```
    <!--- KNIT exampleCustomNodesJava05.java -->

### 状態を持つノード {id="stateful-nodes"}

ノードが実行間で状態を保持する必要がある場合は、クロージャ変数を使用できます。Kotlinでは外側の関数内で変数を宣言します。Javaではラムダのキャプチャが実質的にfinal（effectively final）である必要があるため、`AtomicInteger` などのスレッドセーフなラッパーを使用します。

=== "Kotlin"

    <!--- INCLUDE
    import ai.koog.agents.core.dsl.builder.AIAgentNodeDelegate
    import ai.koog.agents.core.dsl.builder.AIAgentSubgraphBuilderBase
    import ai.koog.agents.core.dsl.builder.node
    typealias Input = String
    typealias Output = String
    -->
    ```kotlin
    fun AIAgentSubgraphBuilderBase<*, *>.myStatefulNode(
        name: String? = null
    ): AIAgentNodeDelegate<Input, Output> {
        var counter = 0

        return node(name) { input ->
            counter++
            println("Node executed $counter times")
            input
        }
    }
    ```
    <!--- KNIT example-custom-nodes-06.kt -->

=== "Java"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.entity.AIAgentNode;
    import java.util.concurrent.atomic.AtomicInteger;
    class exampleCustomNodesJava06 {
        public static void main(String[] args) {
    -->
    <!--- SUFFIX
        }
    }
    -->
    ```java
    // Javaでは、ラムダのキャプチャが実質的にfinalである必要があるため、AtomicInteger（または同様のもの）を使用します
    AtomicInteger counter = new AtomicInteger(0);

    var myStatefulNode = AIAgentNode.builder("node_name")
        .withInput(String.class)
        .withOutput(String.class)
        .withAction((input, ctx) -> {
            int count = counter.incrementAndGet();
            System.out.println("Node executed " + count + " times");
            return input;
        })
        .build();
    ```
    <!--- KNIT exampleCustomNodesJava06.java -->

## ノードの入力および出力タイプ {id="node-input-and-output-types"}

ノードは異なる入力および出力タイプを持つことができます。KotlinとJavaの両方で、これらはジェネリックな型パラメータとして指定されます。

=== "Kotlin"

    <!--- INCLUDE
    import ai.koog.agents.core.dsl.builder.strategy
    import ai.koog.agents.core.dsl.builder.node
    val strategy = strategy<String, String>("strategy_name") {
    -->
    <!--- SUFFIX
    }
    -->
    ```kotlin
    val stringToIntNode by node<String, Int>("node_name") { input: String ->
        // 処理
        input.toInt() // 文字列を整数に変換
    }
    ```
    <!--- KNIT example-custom-nodes-07.kt -->

=== "Java"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.entity.AIAgentNode;
    class exampleCustomNodesJava07 {
        public static void main(String[] args) {
    -->
    <!--- SUFFIX
        }
    }
    -->
    ```java
    var stringToIntNode = AIAgentNode.builder("node_name")
        .withInput(String.class)
        .withOutput(Integer.class)
        .withAction((input, ctx) -> {
            // 処理
            return Integer.parseInt(input); // 文字列を整数に変換
        })
        .build();
    ```
    <!--- KNIT exampleCustomNodesJava07.java -->

!!! note
    入力および出力タイプによって、ワークフロー内の他のノードとどのように接続できるかが決まります。接続元のノードの出力タイプが接続先ノードの入力タイプと互換性がある場合にのみ、ノードを接続できます。

## ベストプラクティス {id="best-practices"}

カスタムノードを実装する際は、以下のベストプラクティスに従ってください。

1. **ノードの責務を絞る**: 各ノードは明確に定義された単一の操作を実行するようにします。
2. **分かりやすい名前を使用する**: ノード名はその目的を明確に示すものにします。
3. **パラメータをドキュメント化する**: すべてのパラメータに対して明確なドキュメントを提供します。
4. **エラーを適切に処理する**: ワークフローの障害を防ぐため、適切なエラーハンドリングを実装します。
5. **ノードを再利用可能にする**: さまざまなワークフロー間で再利用できるようにノードを設計します。
6. **型パラメータを使用する**: 必要に応じてジェネリックな型パラメータを使用して、ノードの柔軟性を高めます。
7. **デフォルト値を提供する**: 可能な場合は、パラメータに適切なデフォルト値を指定します。

## 一般的なパターン {id="common-patterns"}

以下のセクションでは、カスタムノードを実装するための一般的なパターンをいくつか紹介します。

### パススルーノード {id="pass-through-nodes"}

操作を実行しますが、入力をそのまま出力として返すノードです。

=== "Kotlin"

    <!--- INCLUDE
    import ai.koog.agents.core.dsl.builder.strategy
    import ai.koog.agents.core.dsl.builder.node
    val strategy = strategy<String, String>("strategy_name") {
    -->
    <!--- SUFFIX
    }
    -->
    ```kotlin
    val loggingNode by node<String, String>("node_name") { input ->
        println("Processing input: $input")
        input // 入力をそのまま出力として返す
    }
    ```
    <!--- KNIT example-custom-nodes-08.kt -->

=== "Java"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.entity.AIAgentNode;
    class exampleCustomNodesJava08 {
        public static void main(String[] args) {
    -->
    <!--- SUFFIX
        }
    }
    -->
    ```java
    var loggingNode = AIAgentNode.builder("node_name")
        .withInput(String.class)
        .withOutput(String.class)
        .withAction((input, ctx) -> {
            System.out.println("Processing input: " + input);
            return input; // 入力をそのまま出力として返す
        })
        .build();
    ```
    <!--- KNIT exampleCustomNodesJava08.java -->

### 変換ノード {id="transformation-nodes"}

入力データを変換し、変更された出力を生成するノードです。

=== "Kotlin"

    <!--- INCLUDE
    import ai.koog.agents.core.dsl.builder.strategy
    import ai.koog.agents.core.dsl.builder.node
    val strategy = strategy<String, String>("strategy_name") {
    -->
    <!--- SUFFIX
    }
    -->
    ```kotlin
    val upperCaseNode by node<String, String>("node_name") { input ->
        println("Processing input: $input")
        input.uppercase() // 入力を大文字に変換
    }
    ```
    <!--- KNIT example-custom-nodes-09.kt -->

=== "Java"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.entity.AIAgentNode;
    class exampleCustomNodesJava09 {
        public static void main(String[] args) {
    -->
    <!--- SUFFIX
        }
    }
    -->
    ```java
    var upperCaseNode = AIAgentNode.builder("node_name")
        .withInput(String.class)
        .withOutput(String.class)
        .withAction((input, ctx) -> {
            System.out.println("Processing input: " + input);
            return input.toUpperCase(); // 入力を大文字に変換
        })
        .build();
    ```
    <!--- KNIT exampleCustomNodesJava09.java -->

### LLM連携ノード {id="llm-interaction-nodes"}

LLMとやり取りするノードです。Kotlinでは、LLMセッションをきめ細かく制御できます。Javaでは、通常、プロンプトの構築を自動的に処理する `AIAgentNode.llmRequest()` などの定義済みファクトリメソッドを使用します。

=== "Kotlin"

    <!--- INCLUDE
    import ai.koog.agents.core.dsl.builder.strategy
    import ai.koog.agents.core.dsl.builder.node
    import ai.koog.prompt.message.MessagePart
    val strategy = strategy<String, String>("strategy_name") {
    -->
    <!--- SUFFIX
    }
    -->
    ```kotlin
    val summarizeTextNode by node<String, String>("node_name") { input ->
        llm.writeSession {
            appendPrompt {
                user("Please summarize the following text: $input")
            }

            val response = requestLLMWithoutTools()
            response.parts.filterIsInstance<MessagePart.Text>().joinToString("\n") { it.text }
        }
    }
    ```
    <!--- KNIT example-custom-nodes-10.kt -->

=== "Java"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.entity.AIAgentNode;
    import ai.koog.prompt.message.Message;
    import ai.koog.prompt.message.MessagePart;
    import java.util.stream.Collectors;
    class exampleCustomNodesJava10 {
        public static void main(String[] args) {
    -->
    <!--- SUFFIX
        }
    }
    -->
    ```java
    // Javaでは、LLMとのやり取りは定義済みのファクトリノードを使用して処理されます。
    // AIAgentNode.llmRequest() は、入力文字列をユーザーメッセージとしてLLMに送信し、
    // レスポンスを返すノードを作成します。プロンプトのテキストは、ノードがグラフ内で
    // 実行されるときに入力として渡されます。
    var summarizeTextNode = AIAgentNode.llmRequest("node_name");

    // LLMレスポンスからテキストコンテンツを抽出するには、別のノードを連結します。
    var extractContent = AIAgentNode.builder("extract-content")
        .withInput(Message.Assistant.class)
        .withOutput(String.class)
        .withAction((response, ctx) -> response.getParts().stream()
            .filter(p -> p instanceof MessagePart.Text)
            .map(p -> ((MessagePart.Text) p).getText())
            .collect(Collectors.joining()))
        .build();
    ```
    <!--- KNIT exampleCustomNodesJava10.java -->

!!! note
    上記のKotlinの例は、LLMセッションのきめ細かな制御（カスタムプロンプトの構築、明示的な `requestLLMWithoutTools` の呼び出し）を示しています。Java APIは、入力文字列がユーザーメッセージになるなど、プロンプトの構築を自動的に処理する `AIAgentNode.llmRequest()` のような高レベルのファクトリメソッドを提供します。プロンプトの高度なカスタマイズを行うには、複数のノードを組み合わせるか、カスタムサブグラフを使用します。

### ツール実行ノード {id="tool-run-node"}

ツールを実行するカスタムノードです。Kotlinでは、ツール呼び出しを手動で構築して実行できます。Javaでは、通常、ツールのオーケストレーションをLLMに委任するサブグラフを使用します。

=== "Kotlin"

    <!--- INCLUDE
    import ai.koog.agents.core.dsl.builder.strategy
    import ai.koog.agents.core.dsl.builder.node
    import ai.koog.prompt.message.MessagePart
    import kotlinx.serialization.Serializable
    import kotlinx.serialization.json.Json
    import java.util.*
    val toolName = "my-custom-tool"
    @Serializable
    data class ToolArgs(val arg1: String, val arg2: Int)
    val strategy = strategy<String, String>("strategy_name") {
    -->
    <!--- SUFFIX
    }
    -->
    ```kotlin
    val nodeExecuteCustomTool by node<String, String>("node_name") { input ->
        val toolCall = MessagePart.Tool.Call(
            id = UUID.randomUUID().toString(),
            tool = toolName,
            args = Json.encodeToString(ToolArgs(arg1 = input, arg2 = 42)) // 入力をツールの引数として使用
        )

        val result = environment.executeTool(toolCall)
        result.output
    }
    ```
    <!--- KNIT example-custom-nodes-11.kt -->

=== "Java"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.entity.AIAgentSubgraph;
    class exampleCustomNodesJava11 {
        public static void main(String[] args) {
    -->
    <!--- SUFFIX
        }
    }
    -->
    ```java
    // Javaでは、（Kotlinの例に示されているような）直接的なツールの実行は
    // JavaビルダーAPIを介して利用できません。代わりに、ツール呼び出しをLLMに委任する
    // サブグラフを使用します。LLMがツールをいつどのように呼び出すかを判断します。
    var toolSubgraph = AIAgentSubgraph.builder("tool-subgraph")
        .withInput(String.class)
        .withOutput(String.class)
        .withTask(input -> "Use my_tool with input: " + input)
        .build();
    ```
    <!--- KNIT exampleCustomNodesJava11.java -->

!!! note
    Kotlinの例では、`MessagePart.Tool.Call` を手動で構築し、`environment.executeTool()` を呼び出す低レベルのツール実行を示しています。Java APIでは、`withTask()` を備えたサブグラフを使用して、LLMがツールの呼び出しを自動的にオーケストレーションする高レベルのアプローチが推奨されます。利用可能なツールを制限するには、`.withInput()` の前に `.limitedTools(List.of(myTool))` を連結します。