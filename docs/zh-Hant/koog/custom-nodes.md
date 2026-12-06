# 自訂節點實作

本頁提供如何在 Koog 架構中實作您自己的自訂節點的詳細指示。自訂節點讓您可以透過建立執行特定操作的可重複使用元件，來擴充 Agent 工作流程的功能性。

若要了解更多關於什麼是圖節點、其使用方式以及現有預設節點的資訊，請參閱 [Graph nodes](nodes-and-components.md)。

## 節點架構概觀 {id="node-architecture-overview"}

在深入探討實作細節之前，了解 Koog 架構中的節點架構非常重要。節點是 Agent 工作流程的基本建構組件，其中每個節點代表工作流程中的特定操作或轉換。您可以使用邊（edge）來連接節點，邊定義了節點之間的執行流程。

每個節點都有一個 `execute` 方法，該方法接受輸入並產生輸出，然後傳遞給工作流程中的下一個節點。

## 實作自訂節點 {id="implementing-a-custom-node"}

自訂節點的實作涵蓋了多種場景，從對輸入資料執行基本邏輯並傳回輸出的簡單實作，到接受參數並在多次執行之間維持狀態的更複雜節點實作。

### 基本節點實作 {id="basic-node-implementation"}

在圖中實作自訂節點並定義您自己的自訂邏輯，最簡單的方法是使用以下模式：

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
        // 處理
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
            // 處理
            return returnValue;
        })
        .build();
    ```
    <!--- KNIT exampleCustomNodesJava01.java -->

上述程式碼呈現了一個具有預定義 `Input` 與 `Output` 型別的自訂節點 `myNode`，並帶有選用的名稱字串參數（`node_name`）。在 Kotlin 中，您使用 `node` DSL 函式；在 Java 中，您使用 `AIAgentNode.builder()` 模式。

在實際範例中，以下是一個接受字串輸入並傳回輸入長度的簡單節點：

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
        // 處理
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
            // 處理
            return input.length();
        })
        .build();
    ```
    <!--- KNIT exampleCustomNodesJava02.java -->

建立自訂節點的另一種方法是將其擷取為可重複使用的函式。在 Kotlin 中，您可以在 `AIAgentSubgraphBuilderBase` 上定義一個呼叫 `node` 函式的擴充函式。在 Java 中，則是將節點 builder 呼叫擷取到輔助方法中。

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
        // 自訂邏輯
        input // 將輸入作為輸出傳回（直通）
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
            // 自訂邏輯
            return input; // 將輸入作為輸出傳回（直通）
        })
        .build();
    ```
    <!--- KNIT exampleCustomNodesJava03.java -->

這會建立一個直通（pass-through）節點，執行一些自訂邏輯，但將輸入不經修改地直接作為輸出傳回。

### 帶有額外引數的節點 {id="nodes-with-additional-arguments"}

您可以建立接受引數以自訂其行為的節點：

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
        // 在自訂邏輯中使用 arg1 和 arg2
        input // 將輸入作為輸出傳回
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
            // 在自訂邏輯中使用 arg1 和 arg2
            return input; // 將輸入作為輸出傳回
        })
        .build();
    ```
    <!--- KNIT exampleCustomNodesJava04.java -->

### 參數化節點 {id="parameterized-nodes"}

您可以定義具有泛型輸入與輸出型別參數的節點。在 Kotlin 中，您可以使用帶有 `reified` 型別參數的 `inline` 函式。在 Java 中，您在建構節點時明確指定型別。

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
        // 執行某些額外操作
        // 將輸入作為輸出傳回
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
    // 在 Java 中，建構節點時明確指定型別
    var myCustomNode = AIAgentNode.builder("node_name")
        .withInput(String.class)
        .withOutput(String.class)
        .withAction((input, ctx) -> {
            // 執行某些額外操作
            // 將輸入作為輸出傳回
            return input;
        })
        .build();
    ```
    <!--- KNIT exampleCustomNodesJava05.java -->

### 具狀態的節點 {id="stateful-nodes"}

如果您的節點需要在多次執行之間維持狀態，可以使用閉包變數。在 Kotlin 中，您可以在封閉函式中宣告變數。在 Java 中，由於 Lambda 捕獲必須實質上是 final（effectively final），因此您需要使用如 `AtomicInteger` 等具備執行緒安全的包裝類別。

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
    // 在 Java 中，使用 AtomicInteger（或類似機制），因為 Lambda 捕獲必須實質上是 final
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

## 節點輸入與輸出型別 {id="node-input-and-output-types"}

節點可以具有不同的輸入與輸出型別。在 Kotlin 和 Java 中，這些都是指定為泛型型別參數：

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
        // 處理
        input.toInt() // 將字串轉換為整數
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
            // 處理
            return Integer.parseInt(input); // 將字串轉換為整數
        })
        .build();
    ```
    <!--- KNIT exampleCustomNodesJava07.java -->

!!! note
    輸入與輸出型別決定了該節點如何與工作流程中的其他節點相連接。只有當來源節點的輸出型別與目標節點的輸入型別相容時，節點才能進行連接。

## 最佳實務 {id="best-practices"}

實作自訂節點時，請遵循以下最佳實務：

1. **保持節點專注**：每個節點應執行單一且明確定義的操作。
2. **使用描述性名稱**：節點名稱應清楚表明其用途。
3. **編寫參數文件**：為所有參數提供清楚的文件說明。
4. **妥善處理錯誤**：實作適當的錯誤處理以避免工作流程失敗。
5. **使節點具備可重複使用性**：將節點設計為可在不同工作流程之間重複使用。
6. **使用型別參數**：在適當的時候使用泛型型別參數，使節點更具彈性。
7. **提供預設值**：在可行的情況下，為參數提供合理的預設值。

## 常見模式 {id="common-patterns"}

以下各節提供實作自訂節點的一些常見模式。

### 直通節點 {id="pass-through-nodes"}

執行某項操作但將輸入直接作為輸出傳回的節點。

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
        input // 將輸入作為輸出傳回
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
            return input; // 將輸入作為輸出傳回
        })
        .build();
    ```
    <!--- KNIT exampleCustomNodesJava08.java -->

### 轉換節點 {id="transformation-nodes"}

轉換輸入資料並產生修改後輸出的節點。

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
        input.uppercase() // 將輸入轉換為大寫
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
            return input.toUpperCase(); // 將輸入轉換為大寫
        })
        .build();
    ```
    <!--- KNIT exampleCustomNodesJava09.java -->

### LLM 互動節點 {id="llm-interaction-nodes"}

與 LLM 互動的節點。在 Kotlin 中，您可以對 LLM 工作階段進行精細控制。在 Java 中，您通常會使用預先建構的工廠方法（例如 `AIAgentNode.llmRequest()`），該方法會自動處理提示詞（prompt）的建構。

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
    // 在 Java 中，LLM 互動是使用預先建構的工廠節點來處理的。
    // AIAgentNode.llmRequest() 會建立一個節點，將輸入字串作為使用者訊息傳送給 LLM 並傳回回應。
    // 當該節點在圖中執行時，提示詞文字會作為節點的輸入提供。
    var summarizeTextNode = AIAgentNode.llmRequest("node_name");

    // 若要從 LLM 回應中擷取文字內容，請鏈接一個獨立的節點：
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
    上方的 Kotlin 範例展示了對 LLM 工作階段的精細控制（自訂提示詞建構、明確呼叫 `requestLLMWithoutTools`）。Java API 則提供了較高階的工廠方法（例如 `AIAgentNode.llmRequest()`），該方法會自動處理提示詞的建構，其中輸入字串會成為使用者訊息。若要進行進階提示詞自訂，請組合多個節點或使用自訂子圖。

### 工具執行節點 {id="tool-run-node"}

執行工具的自訂節點。在 Kotlin 中，您可以手動建構工具呼叫並執行它們。在 Java 中，您通常會使用將工具編排委派給 LLM 的子圖。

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
            args = Json.encodeToString(ToolArgs(arg1 = input, arg2 = 42)) // 將輸入作為工具引數使用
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
    // 在 Java 中，無法透過 Java builder API 進行直接工具執行（如 Kotlin 範例所示）。
    // 取而代之的是使用子圖，將工具呼叫委派給 LLM，由 LLM 決定何時以及如何叫用工具：
    var toolSubgraph = AIAgentSubgraph.builder("tool-subgraph")
        .withInput(String.class)
        .withOutput(String.class)
        .withTask(input -> "Use my_tool with input: " + input)
        .build();
    ```
    <!--- KNIT exampleCustomNodesJava11.java -->

!!! note
    Kotlin 範例展示了透過手動建構 `MessagePart.Tool.Call` 並呼叫 `environment.executeTool()` 來進行低階工具執行。Java API 則鼓勵使用帶有 `withTask()` 的子圖這種較高階的做法，由 LLM 自動編排工具呼叫。若要限制可用的工具，請在 `.withInput()` 之前鏈接 `.limitedTools(List.of(myTool))`。