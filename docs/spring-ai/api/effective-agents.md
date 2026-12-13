# 构建高效 Agent (Building Effective Agents)

在最近发表的一篇研究文章[《构建高效 Agent》(Building Effective Agents)](https://www.anthropic.com/research/building-effective-agents) 中，Anthropic 分享了关于构建高效大型语言模型 (LLM) Agent 的宝贵见解。这项研究尤为引人注目之处在于，它强调简单性和可组合性，而非依赖复杂的框架。接下来，让我们一起探讨如何使用 [Spring AI](https://docs.spring.io/spring-ai/reference/index.html) 将这些原则转化为实际实现。

![Agent Systems](https://raw.githubusercontent.com/spring-io/spring-io-static/refs/heads/main/blog/tzolov/spring-ai-agentic-systems.jpg)

虽然模式描述和架构图源自 Anthropic 的原始文章，但我们将重点关注如何利用 Spring AI 的模型可移植性与结构化输出功能来实现这些模式。建议先阅读原文。

spring-ai-examples 仓库中的 [agentic-patterns](https://github.com/spring-projects/spring-ai-examples/tree/main/agentic-patterns) 目录包含了下文所有示例的完整代码。

## Agent 系统 (Agentic Systems) {#_agentic_systems}

该研究文章在架构层面明确区分了两类 Agent 系统：

1. **工作流 (Workflows)**：通过预定义代码路径编排 LLM 与工具的系统（例如规范性系统）
2. **Agent**：LLM 动态自主指引其自身流程和工具使用的系统

核心洞察在于：虽然完全自主的 Agent 看上去极具吸引力，但在处理定义明确的任务时，工作流往往能提供更高的可预测性与一致性。这与企业级场景中对可靠性和可维护性的严苛要求完美契合。

下面让我们来看看 Spring AI 如何通过五种基础模式实现这些概念，每种模式均服务于特定的用例：

### 1. [Chain Workflow (链式工作流)](https://github.com/spring-projects/spring-ai-examples/tree/main/agentic-patterns/chain-workflow) {#_1_chain_workflowhttpsgithub_comspring_projectsspring_ai_examplestreemainagentic_patternschain_workflow}

链式工作流模式是“将复杂任务拆解为更简单、更易于管理的步骤”这一原则的典范体现。

![Prompt Chaining Workflow](https://www.anthropic.com/_next/image?url=https%3A%2F%2Fwww-cdn.anthropic.com%2Fimages%2F4zrzovbb%2Fwebsite%2F7418719e3dab222dccb379b8879e1dc08ad34c78-2401x1000.png&w=3840&q=75)

**适用场景：**
- 具有明确先后顺序的任务
- 愿意以延迟换取更高准确性的场景
- 每一步都建立在上一步输出基础上的场景

以下是来自 Spring AI 实现的实用示例：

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

该实现展示了几个关键原则：

- 每个步骤职责单一专注
- 上一步骤的输出成为下一步骤的输入
- 调用链易于扩展和维护

### 2. [Parallelization Workflow (并行化工作流)](https://github.com/spring-projects/spring-ai-examples/tree/main/agentic-patterns/parallelization-workflow) {#_2_parallelization_workflowhttpsgithub_comspring_projectsspring_ai_examplestreemainagentic_patternsparallelization_workflow}

多个 LLM 可以同时处理任务，并通过程序化方式汇总它们的输出。

![Parallelization Workflow](https://www.anthropic.com/_next/image?url=https%3A%2F%2Fwww-cdn.anthropic.com%2Fimages%2F4zrzovbb%2Fwebsite%2F406bb032ca007fd1624f261af717d70e6ca86286-2401x1000.png&w=3840&q=75)

**适用场景：**
- 处理大量相似但彼此独立的项目
- 需要多个独立视角的任务
- 处理时间至关重要且任务可并行的场景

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

### 3. [Routing Workflow (路由工作流)](https://github.com/spring-projects/spring-ai-examples/tree/main/agentic-patterns/routing-workflow) {#_3_routing_workflowhttpsgithub_comspring_projectsspring_ai_examplestreemainagentic_patternsrouting_workflow}

路由模式实现了智能任务分发，能够针对不同类型的输入进行专项处理。

![Routing Workflow](https://www.anthropic.com/_next/image?url=https%3A%2F%2Fwww-cdn.anthropic.com%2Fimages%2F4zrzovbb%2Fwebsite%2F5c0c0e9fe4def0b584c04d37849941da55e5e71c-2401x1000.png&w=3840&q=75)

**适用场景：**
- 包含明显不同输入类别的复杂任务
- 不同输入需要专项处理的场景
- 分类能够被准确处理的场景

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

### 4. [Orchestrator-Workers (编排者-工作者)](https://github.com/spring-projects/spring-ai-examples/tree/main/agentic-patterns/orchestrator-workers) {#_4_orchestrator_workershttpsgithub_comspring_projectsspring_ai_examplestreemainagentic_patternsorchestrator_workers}

![Orchestration Workflow](https://www.anthropic.com/_next/image?url=https%3A%2F%2Fwww-cdn.anthropic.com%2Fimages%2F4zrzovbb%2Fwebsite%2F8985fc683fae4780fb34eab1365ab78c7e51bc8e-2401x1000.png&w=3840&q=75)

**适用场景：**
- 无法预先确定子任务的复杂任务
- 需要不同方案或视角的任务
- 需要自适应问题求解的场景

```java
public class OrchestratorWorkersWorkflow {
    public WorkerResponse process(String taskDescription) {
        // 1. 编排者分析任务并确定子任务
        OrchestratorResponse orchestratorResponse = // ...

        // 2. 工作者并行处理子任务
        List<String> workerResponses = // ...

        // 3. 将结果汇总为最终响应
        return new WorkerResponse(/*...*/);
    }
}
```

使用示例：

```java
ChatClient chatClient = // ... 初始化 chat client
OrchestratorWorkersWorkflow workflow = new OrchestratorWorkersWorkflow(chatClient);

WorkerResponse response = workflow.process(
    "Generate both technical and user-friendly documentation for a REST API endpoint"
);

System.out.println("Analysis: " + response.analysis());
System.out.println("Worker Outputs: " + response.workerResponses());
```

### 5. [Evaluator-Optimizer (评估者-优化者)](https://github.com/spring-projects/spring-ai-examples/tree/main/agentic-patterns/evaluator-optimizer) {#_5_evaluator_optimizerhttpsgithub_comspring_projectsspring_ai_examplestreemainagentic_patternsevaluator_optimizer}

![Evaluator-Optimizer Workflow](https://www.anthropic.com/_next/image?url=https%3A%2F%2Fwww-cdn.anthropic.com%2Fimages%2F4zrzovbb%2Fwebsite%2F14f51e6406ccb29e695da48b17017e899a6119c7-2401x1000.png&w=3840&q=75)

**适用场景：**
- 存在明确的评估标准
- 迭代优化能带来可衡量的价值
- 任务能从多轮评审改进中受益

```java
public class EvaluatorOptimizerWorkflow {
    public RefinedResponse loop(String task) {
        Generation generation = generate(task, context);
        EvaluationResponse evaluation = evaluate(generation.response(), task);
        return new RefinedResponse(finalSolution, chainOfThought);
    }
}
```

使用示例：

```java
ChatClient chatClient = // ... 初始化 chat client
EvaluatorOptimizerWorkflow workflow = new EvaluatorOptimizerWorkflow(chatClient);

RefinedResponse response = workflow.loop(
    "Create a Java class implementing a thread-safe counter"
);

System.out.println("Final Solution: " + response.solution());
System.out.println("Evolution: " + response.chainOfThought());
```

## Spring AI 的实现优势 {#_spring_ais_implementation_advantages}

Spring AI 对这些模式的实现提供了多项优势，与 Anthropic 的建议高度契合：

### [模型可移植性](https://docs.spring.io/spring-ai/reference/api/chat/comparison.html) {#_model_portabilityhttpsdocs_spring_iospring_aireferenceapichatcomparison_html}

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

### [结构化输出](https://docs.spring.io/spring-ai/reference/api/structured-output.html) {#_structured_outputhttpsdocs_spring_iospring_aireferenceapistructured_output_html}

```java
EvaluationResponse response = chatClient.prompt(prompt)
    .call()
    .entity(EvaluationResponse.class);
```

### [一致的 API](https://docs.spring.io/spring-ai/reference/api/chatclient.html) {#_consistent_apihttpsdocs_spring_iospring_aireferenceapichatclient_html}

- 跨不同 LLM 提供商的统一接口
- 内置错误处理与重试机制
- 灵活的提示词（Prompt）管理

## 最佳做法与建议 {#_best_practices_and_recommendations}

- **从简单开始**
- 在引入复杂性之前，先从基础工作流入手
- 使用能满足需求的最简单模式
- 仅在必要时才增加复杂设计
- **注重可靠性设计**
- 实现清晰的错误处理
- 尽可能使用类型安全（Type-safe）的响应
- 在每个步骤内置验证机制
- **权衡利弊**
- 平衡延迟与准确性
- 评估何时使用并行处理
- 在固定工作流与动态 Agent 之间作出明智权衡

## 未来工作 {#_future_work}

这些指南将持续更新，进一步探讨如何将这些基础模式与高阶特性相结合，以构建更高级的 Agent：

**模式组合**
- 组合多种模式以构建更强大的工作流
- 构建充分利用各模式优势的混合系统
- 打造能够适应不断变化的需求的灵活架构

**高级 Agent 记忆管理**
- 实现跨对话的持久化记忆
- 高效管理上下文窗口（Context Windows）
- 制定长期知识保留策略

**工具与模型上下文协议 (MCP) 集成**
- 通过标准化接口利用外部工具
- 实现 MCP 以增强模型交互
- 构建可扩展的 Agent 架构

## 结语 {#_conclusion}

Anthropic 的研究洞察与 Spring AI 的实践落地的结合，为构建基于 LLM 的高效系统提供了强有力的框架支持。

遵循这些模式和原则，开发者可以打造出健壮、可维护且高效的 AI 应用程序，在避免不必要复杂度的同时创造切实的业务价值。

关键在于牢记：有时最简单的方案往往是最有效的。从基础模式起步，深入理解业务用例，仅在能够切实提升系统性能或能力时，再引入额外的复杂度。