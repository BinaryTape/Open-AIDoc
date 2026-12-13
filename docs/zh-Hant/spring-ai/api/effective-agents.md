# 建置高效 Agent

在最近發表的一篇研究文章[《建置高效 Agent》](https://www.anthropic.com/research/building-effective-agents)中，Anthropic 分享了建置高效大型語言模型（LLM）Agent 的寶貴見解。這項研究特別引人注目之處，在於它強調簡潔性與可組合性，而非複雜的架構。讓我們來探索如何利用 [Spring AI](https://docs.spring.io/spring-ai/reference/index.html) 將這些原則轉化為具體的實作。

![Agent Systems](https://raw.githubusercontent.com/spring-io/spring-io-static/refs/heads/main/blog/tzolov/spring-ai-agentic-systems.jpg)

雖然模式描述與圖表均取自 Anthropic 的原始論文，但我們將重點關注如何使用 Spring AI 的模型可攜性與結構化輸出功能來實作這些模式。建議您先閱讀原始論文。

spring-ai-examples 存儲庫中的 [agentic-patterns](https://github.com/spring-projects/spring-ai-examples/tree/main/agentic-patterns) 目錄包含了以下範例的所有程式碼。

## Agent 系統 {#_agentic_systems}

該研究論文在架構上對兩種類型的 Agent 系統做出了重要區分：

1. **工作流程 (Workflows)**：透過預先定義的程式碼路徑來編排 LLM 與工具的系統（例如：規範式系統）
2. **Agent**：由 LLM 動態引導自身流程與工具使用的系統

核心洞察在於：儘管完全自主的 Agent 看似吸引人，但對於定義明確的任務，工作流程通常能提供更好的可預測性與一致性。這完全契合企業對可靠性與可維護性的嚴格要求。

讓我們來看看 Spring AI 如何透過五種基本模式來實作這些概念，每種模式各自適用於特定的使用案例：

### 1. [鏈式工作流程 (Chain Workflow)](https://github.com/spring-projects/spring-ai-examples/tree/main/agentic-patterns/chain-workflow) {#_1_chain_workflowhttpsgithub_comspring_projectsspring_ai_examplestreemainagentic_patternschain_workflow}

鏈式工作流程（Chain Workflow）模式展現了將複雜任務拆解為更簡單、更易於管理步驟的原則。

![Prompt Chaining Workflow](https://www.anthropic.com/_next/image?url=https%3A%2F%2Fwww-cdn.anthropic.com%2Fimages%2F4zrzovbb%2Fwebsite%2F7418719e3dab222dccb379b8879e1dc08ad34c78-2401x1000.png&w=3840&q=75)

**適用時機：**
- 具有明確循序步驟的任務
- 當您願意犧牲延遲來換取更高準確度時
- 當每個步驟都建立在先前步驟的輸出之上時

以下是來自 Spring AI 實作的一個實用範例：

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

LLM 可以同時處理多個任務，並透過程式設計方式聚合其輸出結果。

![Parallelization Workflow](https://www.anthropic.com/_next/image?url=https%3A%2F%2Fwww-cdn.anthropic.com%2Fimages%2F4zrzovbb%2Fwebsite%2F406bb032ca007fd1624f261af717d70e6ca86286-2401x1000.png&w=3840&q=75)

**適用時機：**
- 處理大量相似但彼此獨立的項目
- 需要多個獨立視角的任務
- 處理時間至關重要且任務可平行化時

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

路由（Routing）模式實作了智慧任務分發，能為不同類型的輸入提供專門的處理。

![Routing Workflow](https://www.anthropic.com/_next/image?url=https%3A%2F%2Fwww-cdn.anthropic.com%2Fimages%2F4zrzovbb%2Fwebsite%2F5c0c0e9fe4def0b584c04d37849941da55e5e71c-2401x1000.png&w=3840&q=75)

**適用時機：**
- 輸入具有明顯類別的複雜任務
- 當不同的輸入需要專門的處理時
- 當分類任務能夠被準確處理時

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

### 4. [編排者-工作者 (Orchestrator-Workers)](https://github.com/spring-projects/spring-ai-examples/tree/main/agentic-patterns/orchestrator-workers) {#_4_orchestrator_workershttpsgithub_comspring_projectsspring_ai_examplestreemainagentic_patternsorchestrator_workers}

![Orchestration Workflow](https://www.anthropic.com/_next/image?url=https%3A%2F%2Fwww-cdn.anthropic.com%2Fimages%2F4zrzovbb%2Fwebsite%2F8985fc683fae4780fb34eab1365ab78c7e51bc8e-2401x1000.png&w=3840&q=75)

**適用時機：**
- 無法預先預測子任務的複雜任務
- 需要不同方法或視角的任務
- 需要適應性問題解決的情境

```java
public class OrchestratorWorkersWorkflow {
    public WorkerResponse process(String taskDescription) {
        // 1. 編排者（Orchestrator）分析任務並確定子任務
        OrchestratorResponse orchestratorResponse = // ...

        // 2. 工作者（Workers）平行處理子任務
        List<String> workerResponses = // ...

        // 3. 將結果合併為最終回應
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

### 5. [評估者-優化者 (Evaluator-Optimizer)](https://github.com/spring-projects/spring-ai-examples/tree/main/agentic-patterns/evaluator-optimizer) {#_5_evaluator_optimizerhttpsgithub_comspring_projectsspring_ai_examplestreemainagentic_patternsevaluator_optimizer}

![Evaluator-Optimizer Workflow](https://www.anthropic.com/_next/image?url=https%3A%2F%2Fwww-cdn.anthropic.com%2Fimages%2F4zrzovbb%2Fwebsite%2F14f51e6406ccb29e695da48b17017e899a6119c7-2401x1000.png&w=3840&q=75)

**適用時機：**
- 存在明確的評估標準
- 迭代改進能帶來可衡量的價值
- 任務能從多輪審查中獲益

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

Spring AI 對這些模式的實作提供了多項優勢，與 Anthropic 的建議高度契合：

### [模型可攜性 (Model Portability)](https://docs.spring.io/spring-ai/reference/api/chat/comparison.html) {#_model_portabilityhttpsdocs_spring_iospring_aireferenceapichatcomparison_html}

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

### [結構化輸出 (Structured Output)](https://docs.spring.io/spring-ai/reference/api/structured-output.html) {#_structured_outputhttpsdocs_spring_iospring_aireferenceapistructured_output_html}

```java
EvaluationResponse response = chatClient.prompt(prompt)
    .call()
    .entity(EvaluationResponse.class);
```

### [一致的 API (Consistent API)](https://docs.spring.io/spring-ai/reference/api/chatclient.html) {#_consistent_apihttpsdocs_spring_iospring_aireferenceapichatclient_html}

- 橫跨不同 LLM 提供者的統一介面
- 內建錯誤處理與重試機制
- 彈性的提示詞（prompt）管理

## 最佳實務與建議 {#_best_practices_and_recommendations}

- **從簡單開始 (Start Simple)**
  - 在增加複雜度之前，先從基本工作流程著手
  - 使用滿足您需求的最簡單模式
  - 僅在需要時才增加複雜度
- **為可靠性設計 (Design for Reliability)**
  - 實作明確的錯誤處理
  - 盡可能使用型別安全（type-safe）的回應
  - 在每個步驟內建驗證機制
- **考量權衡取捨 (Consider Trade-offs)**
  - 平衡延遲與準確度
  - 評估何時使用平行處理
  - 在固定工作流程與動態 Agent 之間做出選擇

## 未來展望 {#_future_work}

這些指南將持續更新，探討如何結合這些基礎模式與進階功能，來建置更先進的 Agent：

**模式組合 (Pattern Composition)**
- 結合多種模式以建立更強大的工作流程
- 建置能發揮各模式優勢的混合系統
- 建立能適應不斷變化需求的彈性架構

**進階 Agent 記憶體管理 (Advanced Agent Memory Management)**
- 實作跨對話的持久性記憶體
- 有效管理上下文視窗（context windows）
- 制定長期知識保留策略

**工具與模型上下文協定 (MCP) 整合**
- 透過標準化介面運用外部工具
- 實作 MCP 以強化模型互動
- 建置可擴充的 Agent 架構

## 結論 {#_conclusion}

Anthropic 的研究見解與 Spring AI 的具體實作相結合，為建置高效的 LLM 系統提供了強大的架構。

透過遵循這些模式與原則，開發人員可以建立穩健、易於維護且高效的 AI 應用程式，在提供實質價值的同時避免不必要的複雜度。

關鍵在於記住：有時候最簡單的解決方案才是最有效的。從基本模式開始，透徹了解您的使用案例，並且只有在能夠顯著提升系統效能或能力時才增加複雜度。