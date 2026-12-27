# 工作流程模式範例

::: info
這些範例使用 `ChatClient`。
基於孵化中的 [`Agent<I, O>`](./foundations.md) API、使用 `GraphAgent` 建構的版本即將推出。
:::

在近期發表的研究論文 [Building Effective Agents](https://www.anthropic.com/research/building-effective-agents) 中，Anthropic 分享了關於建構有效大型語言模型 (LLM) Agent 的寶貴見解。
這項研究特別引人注目之處在於，它強調簡潔性與可組合性，而非複雜的架構。
讓我們探討如何使用 [Spring AI](../index.md) 將這些原則轉化為實際的實作。

![Agent Systems](https://raw.githubusercontent.com/spring-io/spring-io-static/refs/heads/main/blog/tzolov/spring-ai-agentic-systems.jpg)

雖然模式說明與架構圖皆取材自 Anthropic 的原始論文，但我們將重點關注如何利用 Spring AI 的模型可攜性與結構化輸出功能來實作這些模式。
建議您先閱讀原始論文。

spring-ai-examples 存儲庫中的 [agentic-patterns](https://github.com/spring-projects/spring-ai-examples/tree/main/agentic-patterns) 目錄包含了後續範例的所有程式碼。

::: info
這些是展示如何套用模式的範例，而非要新增至應用程式的程式庫。
若想取得立即可在 Spring AI 應用程式中使用的現成 Agent 組件，請參閱 [Spring AI Agent Utils](./agent-utils.md)（社群）。
:::

## Agent 系統 {#_agentic_systems}

該研究論文在兩種 Agent 系統類型之間做出了重要的架構性區分：

1. **工作流程 (Workflows)**：LLM 與工具透過預定義的程式碼路徑進行編排的系統（例如：規範型系統）
2. **Agent**：LLM 動態引導自身流程與工具使用的系統

核心見解在於，儘管完全自主的 Agent 看似誘人，但對於定義明確的任務而言，工作流程通常能提供更好的可預測性與一致性。
這完全符合企業對可靠性與可維護性的關鍵需求。

讓我們探討 Spring AI 如何透過五種基本模式來實作這些概念，每種模式皆適用於特定的使用案例：

### 1. [鏈式工作流程 (Chain Workflow)](https://github.com/spring-projects/spring-ai-examples/tree/main/agentic-patterns/chain-workflow) {#_1_chain_workflowhttpsgithub_comspring_projectsspring_ai_examplestreemainagentic_patternschain_workflow}

鏈式工作流程模式體現了將複雜任務拆解為更簡單、更易於管理步驟的原則。

![Prompt Chaining Workflow](https://www.anthropic.com/_next/image?url=https%3A%2F%2Fwww-cdn.anthropic.com%2Fimages%2F4zrzovbb%2Fwebsite%2F7418719e3dab222dccb379b8879e1dc08ad34c78-2401x1000.png&w=3840&q=75)

**何時使用：**
- 具有明確循序步驟的任務
- 當你願意以延遲換取更高的準確性時
- 當每個步驟都建立在前一步驟的輸出之上時

以下是來自 Spring AI 實作的實際範例：

```java
public class ChainWorkflow {
    private final ChatClient chatClient;
    private final String[] systemPrompts;

    public String chain(String userInput) {
        String response = userInput;
        for (String prompt : systemPrompts) {
            String input = String.format("{%s}\n {%s}", prompt, response);
            response = chatClient.prompt(input).call().content();
        }
        return response;
    }
}
```

此實作展示了幾個關鍵原則：

- 每個步驟都有專注的職責
- 一個步驟的輸出會成為下一個步驟的輸入
- 此鏈條易於擴充且便於維護

### 2. [平行化工作流程 (Parallelization Workflow)](https://github.com/spring-projects/spring-ai-examples/tree/main/agentic-patterns/parallelization-workflow) {#_2_parallelization_workflowhttpsgithub_comspring_projectsspring_ai_examplestreemainagentic_patternsparallelization_workflow}

LLM 可以同時處理多個任務，並透過程式設計方式聚合其輸出。

![Parallelization Workflow](https://www.anthropic.com/_next/image?url=https%3A%2F%2Fwww-cdn.anthropic.com%2Fimages%2F4zrzovbb%2Fwebsite%2F406bb032ca007fd1624f261af717d70e6ca86286-2401x1000.png&w=3840&q=75)

**何時使用：**
- 處理大量相似但彼此獨立的項目
- 需要多個獨立觀點的任務
- 當處理時間至關重要且任務可平行化時

```java
List<String> parallelResponse = new ParallelizationWorkflow(chatClient)
    .parallel(
        "Analyze how market changes will impact this stakeholder group.",
        List.of(
            "Customers: ...",
            "Employees: ...",
            "Investors: ...",
            "Suppliers: ..."
        ),
        4
    );
```

### 3. [路由工作流程 (Routing Workflow)](https://github.com/spring-projects/spring-ai-examples/tree/main/agentic-patterns/routing-workflow) {#_3_routing_workflowhttpsgithub_comspring_projectsspring_ai_examplestreemainagentic_patternsrouting_workflow}

路由模式實作了智慧任務分發，能針對不同類型的輸入進行專門處理。

![Routing Workflow](https://www.anthropic.com/_next/image?url=https%3A%2F%2Fwww-cdn.anthropic.com%2Fimages%2F4zrzovbb%2Fwebsite%2F5c0c0e9fe4def0b584c04d37849941da55e5e71c-2401x1000.png&w=3840&q=75)

**何時使用：**
- 具有不同輸入類別的複雜任務
- 當不同輸入需要專門處理時
- 當分類可以被準確處理時

```java
@Autowired
private ChatClient chatClient;

RoutingWorkflow workflow = new RoutingWorkflow(chatClient);

Map<String, String> routes = Map.of(
    "billing", "You are a billing specialist. Help resolve billing issues...",
    "technical", "You are a technical support engineer. Help solve technical problems...",
    "general", "You are a customer service representative. Help with general inquiries..."
);

String input = "My account was charged twice last week";
String response = workflow.route(input, routes);
```

### 4. [協調者-工作者模式 (Orchestrator-Workers)](https://github.com/spring-projects/spring-ai-examples/tree/main/agentic-patterns/orchestrator-workers) {#_4_orchestrator_workershttpsgithub_comspring_projectsspring_ai_examplestreemainagentic_patternsorchestrator_workers}

![Orchestration Workflow](https://www.anthropic.com/_next/image?url=https%3A%2F%2Fwww-cdn.anthropic.com%2Fimages%2F4zrzovbb%2Fwebsite%2F8985fc683fae4780fb34eab1365ab78c7e51bc8e-2401x1000.png&w=3840&q=75)

**何時使用：**
- 無法事先預測子任務的複雜任務
- 需要不同方法或觀點的任務
- 需要自適應問題解決的情況

```java
public class OrchestratorWorkersWorkflow {
    public WorkerResponse process(String taskDescription) {
        // 1. 協調者分析任務並決定子任務
        OrchestratorResponse orchestratorResponse = // ...

        // 2. 工作者平行處理子任務
        List<String> workerResponses = // ...

        // 3. 結果合併為最終回應
        return new WorkerResponse(/*...*/);
    }
}
```

使用範例：

```java
ChatClient chatClient = // ... 初始化 chat client
OrchestratorWorkersWorkflow workflow = new OrchestratorWorkersWorkflow(chatClient);

WorkerResponse response = workflow.process(
    "Generate both technical and user-friendly documentation for a REST API endpoint"
);

System.out.println("Analysis: " + response.analysis());
System.out.println("Worker Outputs: " + response.workerResponses());
```

### 5. [評估者-優化者模式 (Evaluator-Optimizer)](https://github.com/spring-projects/spring-ai-examples/tree/main/agentic-patterns/evaluator-optimizer) {#_5_evaluator_optimizerhttpsgithub_comspring_projectsspring_ai_examplestreemainagentic_patternsevaluator_optimizer}

![Evaluator-Optimizer Workflow](https://www.anthropic.com/_next/image?url=https%3A%2F%2Fwww-cdn.anthropic.com%2Fimages%2F4zrzovbb%2Fwebsite%2F14f51e6406ccb29e695da48b17017e899a6119c7-2401x1000.png&w=3840&q=75)

**何時使用：**
- 存在明確的評估標準
- 迭代改進可提供可衡量的價值
- 任務能從多輪評估與反饋中獲益

```java
public class EvaluatorOptimizerWorkflow {
    public RefinedResponse loop(String task) {
        Generation generation = generate(task, context);
        EvaluationResponse evaluation = evaluate(generation.response(), task);
        return new RefinedResponse(finalSolution, chainOfThought);
    }
}
```

使用範例：

```java
ChatClient chatClient = // ... 初始化 chat client
EvaluatorOptimizerWorkflow workflow = new EvaluatorOptimizerWorkflow(chatClient);

RefinedResponse response = workflow.loop(
    "Create a Java class implementing a thread-safe counter"
);

System.out.println("Final Solution: " + response.solution());
System.out.println("Evolution: " + response.chainOfThought());
```

## Spring AI 的實作優勢 {#_spring_ais_implementation_advantages}

Spring AI 對這些模式的實作提供了多項符合 Anthropic 建議的優勢：

### [模型可攜性](../integrations/models/comparison.md) {#_model_portability_integrationsmodelscomparison_md}

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

### [結構化輸出](../structured-output/index.md) {#_structured_output_structured_outputindex_md}

```java
EvaluationResponse response = chatClient.prompt(prompt)
    .call()
    .entity(EvaluationResponse.class);
```

### [一致的 API](../chatclient/index.md) {#_consistent_api_chatclientindex_md}

- 跨不同 LLM 提供者的統一介面
- 在模型整合中對失敗的模型呼叫進行重試（請參閱 [Retry](../resilience/retry.md)）
- 靈活的提示詞管理

## 最佳實務與建議 {#_best_practices_and_recommendations}

- **從簡單開始**
- 在增加複雜度之前，先從基本的工作流程著手
- 使用符合你需求的最簡單模式
- 僅在需要時才增加複雜度
- **以可靠性為導向設計**
- 實作明確的錯誤處理
- 盡可能使用型別安全的回應
- 在每個步驟內建驗證機制
- **權衡取捨**
- 權衡延遲與準確度
- 評估何時使用平行處理
- 在固定工作流程與動態 Agent 之間做出選擇

## 進一步探索 {#_future_work}

這些模式可與其他 Spring AI 功能結合，以建構能力更強大的 Agent：

- [Spring AI Agent Utils](./agent-utils.md)（社群）提供了現成的 Agent 組件：工具、Agent Skills、長期記憶、子 Agent 以及迴圈控制，你可以將它們新增至 `ChatClient`。
- [工作階段記憶體](../memory/session/index.md) 保留跨請求的對話（包含工具呼叫），並在對話增長時進行壓縮。
- [工具呼叫](../tools/index.md) 與 [MCP](../mcp/index.md) 為 Agent 提供了可採取的動作，這些動作可定義為 Java 方法或由 MCP 伺服器提供。
- [工具呼叫確認](../tools/confirmation.md) 會在工具呼叫執行前要求人員批准。
- [遞迴 Advisor](../advisors/recursive.md) 讓你能將自訂迴圈（例如評估者-優化者迴圈）撰寫為 Advisor。
- [Agents](./index.md) 列出了 Agent 的建構基礎，以及基於它們建立的社群程式庫。

## 結論 {#_conclusion}

結合 Anthropic 的研究見解與 Spring AI 的實際實作，為建構高效的基於 LLM 系統提供了強大的架構。

透過遵循這些模式與原則，開發人員可以打造穩健、易於維護且高效的 AI 應用程式，在避免不必要複雜度的同時交付真正的價值。

關鍵在於記住：有時候最簡單的解決方案才是最有效的。
從基礎模式開始，徹底理解你的使用案例，並且僅在能明顯提升系統效能或能力時才增加複雜度。