# 工作流模式示例

::: info
这些示例使用 `ChatClient`。
基于孵化中的 [`Agent<I, O>`](./foundations.md) API 并使用 `GraphAgent` 构建的版本即将推出。
:::

在最近的一篇研究论文 [Building Effective Agents](https://www.anthropic.com/research/building-effective-agents) 中，Anthropic 分享了关于构建高效大语言模型（LLM）Agent 的宝贵见解。
这项研究尤为引人瞩目的是，相较于复杂的框架，它更强调简洁性与可组合性。
接下来，让我们探讨如何使用 [Spring AI](../index.md) 将这些原则转化为实际实现。

![Agent 系统](https://raw.githubusercontent.com/spring-io/spring-io-static/refs/heads/main/blog/tzolov/spring-ai-agentic-systems.jpg)

虽然模式说明和架构图来源于 Anthropic 的原始论文，但我们将重点关注如何利用 Spring AI 的模型可移植性与结构化输出功能来实现这些模式。
建议您先阅读原始论文。

spring-ai-examples 仓库中的 [agentic-patterns](https://github.com/spring-projects/spring-ai-examples/tree/main/agentic-patterns) 目录包含了后续所有示例的完整代码。

::: info
这些是展示如何应用这些模式的示例，而非可直接添加到应用程序中的库。
如需在 Spring AI 应用程序中直接使用现成的 Agent 积木块，请参阅 [Spring AI Agent Utils](./agent-utils.md)（社区版）。
:::

## Agent 系统 {#_agentic_systems}

该研究论文在架构上对两类 Agent 系统做出了重要区分：

1. **工作流 (Workflows)**：通过预定义的代码路径编排 LLM 和工具的系统（例如：规范性系统）
2. **Agent**：由 LLM 动态引导自身流程和工具使用的系统

核心见解在于，尽管完全自治的 Agent 看起来很有吸引力，但对于定义明确的任务，工作流通常能提供更好的可预测性与一致性。
这与企业级场景的需求完美契合，因为在企业环境中可靠性和可维护性至关重要。

接下来，让我们来看看 Spring AI 如何通过五种基本模式来实现这些概念，每种模式分别适用于特定的用例：

### 1. [链式工作流](https://github.com/spring-projects/spring-ai-examples/tree/main/agentic-patterns/chain-workflow) {#_1_chain_workflowhttpsgithub_comspring_projectsspring_ai_examplestreemainagentic_patternschain_workflow}

链式工作流模式体现了将复杂任务分解为更简单、更易于管理的步骤的原则。

![Prompt 链式工作流](https://www.anthropic.com/_next/image?url=https%3A%2F%2Fwww-cdn.anthropic.com%2Fimages%2F4zrzovbb%2Fwebsite%2F7418719e3dab222dccb379b8879e1dc08ad34c78-2401x1000.png&w=3840&q=75)

**适用场景：**
- 具有明确顺序步骤的任务
- 希望以一定的延迟换取更高准确性的场景
- 每个步骤都基于前一步骤的输出构建的场景

以下是来自 Spring AI 实现的实际示例：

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

- 每个步骤都有明确单一的职责
- 上一步的输出作为下一步的输入
- 调用链易于扩展和维护

### 2. [并行化工作流](https://github.com/spring-projects/spring-ai-examples/tree/main/agentic-patterns/parallelization-workflow) {#_2_parallelization_workflowhttpsgithub_comspring_projectsspring_ai_examplestreemainagentic_patternsparallelization_workflow}

LLM 可以同时并发处理多个任务，并通过编程方式对它们的输出进行聚合。

![并行化工作流](https://www.anthropic.com/_next/image?url=https%3A%2F%2Fwww-cdn.anthropic.com%2Fimages%2F4zrzovbb%2Fwebsite%2F406bb032ca007fd1624f261af717d70e6ca86286-2401x1000.png&w=3840&q=75)

**适用场景：**
- 处理大量相似但相互独立的条目
- 需要多个独立视角的任务
- 处理时间至关重要且任务可并行化的场景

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

### 3. [路由工作流](https://github.com/spring-projects/spring-ai-examples/tree/main/agentic-patterns/routing-workflow) {#_3_routing_workflowhttpsgithub_comspring_projectsspring_ai_examplestreemainagentic_patternsrouting_workflow}

路由模式实现了智能任务分发，能够针对不同类型的输入进行专门的处理。

![路由工作流](https://www.anthropic.com/_next/image?url=https%3A%2F%2Fwww-cdn.anthropic.com%2Fimages%2F4zrzovbb%2Fwebsite%2F5c0c0e9fe4def0b584c04d37849941da55e5e71c-2401x1000.png&w=3840&q=75)

**适用场景：**
- 输入类别明确的复杂任务
- 不同的输入需要专门化处理的场景
- 分类可以被准确执行的场景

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

### 4. [编排器-执行者模式](https://github.com/spring-projects/spring-ai-examples/tree/main/agentic-patterns/orchestrator-workers) {#_4_orchestrator_workershttpsgithub_comspring_projectsspring_ai_examplestreemainagentic_patternsorchestrator_workers}

![编排工作流](https://www.anthropic.com/_next/image?url=https%3A%2F%2Fwww-cdn.anthropic.com%2Fimages%2F4zrzovbb%2Fwebsite%2F8985fc683fae4780fb34eab1365ab78c7e51bc8e-2401x1000.png&w=3840&q=75)

**适用场景：**
- 无法提前预知子任务的复杂任务
- 需要采用不同方法或视角的任务
- 需要自适应问题解决的场景

```java
public class OrchestratorWorkersWorkflow {
    public WorkerResponse process(String taskDescription) {
        // 1. 编排器分析任务并确定子任务
        OrchestratorResponse orchestratorResponse = // ...

        // 2. Worker 并行处理子任务
        List<String> workerResponses = // ...

        // 3. 将结果汇总为最终响应
        return new WorkerResponse(/*...*/);
    }
}
```

使用示例：

```java
ChatClient chatClient = // ... initialize chat client
OrchestratorWorkersWorkflow workflow = new OrchestratorWorkersWorkflow(chatClient);

WorkerResponse response = workflow.process(
    "Generate both technical and user-friendly documentation for a REST API endpoint"
);

System.out.println("Analysis: " + response.analysis());
System.out.println("Worker Outputs: " + response.workerResponses());
```

### 5. [评估器-优化器模式](https://github.com/spring-projects/spring-ai-examples/tree/main/agentic-patterns/evaluator-optimizer) {#_5_evaluator_optimizerhttpsgithub_comspring_projectsspring_ai_examplestreemainagentic_patternsevaluator_optimizer}

![评估器-优化器工作流](https://www.anthropic.com/_next/image?url=https%3A%2F%2Fwww-cdn.anthropic.com%2Fimages%2F4zrzovbb%2Fwebsite%2F14f51e6406ccb29e695da48b17017e899a6119c7-2401x1000.png&w=3840&q=75)

**适用场景：**
- 存在明确的评估标准
- 迭代细化能够带来可衡量的价值
- 任务能够从多轮评审（critique）中获益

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
ChatClient chatClient = // ... initialize chat client
EvaluatorOptimizerWorkflow workflow = new EvaluatorOptimizerWorkflow(chatClient);

RefinedResponse response = workflow.loop(
    "Create a Java class implementing a thread-safe counter"
);

System.out.println("Final Solution: " + response.solution());
System.out.println("Evolution: " + response.chainOfThought());
```

## Spring AI 的实现优势 {#_spring_ais_implementation_advantages}

Spring AI 对这些模式的实现提供了多项优势，与 Anthropic 的建议不谋而合：

### [模型可移植性](../integrations/models/comparison.md) {#_model_portability_integrationsmodelscomparison_md}

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

### [结构化输出](../structured-output/index.md) {#_structured_output_structured_outputindex_md}

```java
EvaluationResponse response = chatClient.prompt(prompt)
    .call()
    .entity(EvaluationResponse.class);
```

### [一致的 API](../chatclient/index.md) {#_consistent_api_chatclientindex_md}

- 跨不同 LLM 提供商的统一接口
- 在模型集成中对失败的模型调用进行重试（参见 [重试](../resilience/retry.md)）
- 灵活的 Prompt 管理

## 最佳实践与建议 {#_best_practices_and_recommendations}

- **从简入手**
- 在增加复杂性之前，先从基本工作流开始
- 使用能够满足需求的最简单模式
- 仅在需要时才增加复杂度
- **注重可靠性设计**
- 实现清晰的错误处理
- 尽可能使用类型安全的响应
- 在每个步骤中内置校验机制
- **权衡取舍**
- 平衡延迟与准确率
- 评估何时使用并行处理
- 在固定工作流与动态 Agent 之间做出抉择

## 深入探索 {#_future_work}

这些模式可与其他 Spring AI 功能相结合，以构建能力更强大的 Agent：

- [Spring AI Agent Utils](./agent-utils.md)（社区版）提供了可添加到 `ChatClient` 中的现成 Agent 积木块：工具、Agent 技能（Skills）、长期记忆、子 Agent 以及循环控制。
- [会话记忆](../memory/session/index.md) 能够在跨请求中保留对话记录（包含工具调用），并在数据增长时进行压缩。
- [工具调用](../tools/index.md) 与 [MCP](../mcp/index.md) 为 Agent 提供可执行的操作，这些操作定义为 Java 方法或由 MCP 服务器提供。
- [工具调用确认](../tools/confirmation.md) 会在工具调用运行前请求人工确认审批。
- [递归 Advisor](../advisors/recursive.md) 允许您将自己的循环（例如评估器-优化器循环）编写为 Advisor。
- [Agent](./index.md) 列出了构建 Agent 的基本组成部分以及基于它们构建的社区库。

## 总结 {#_conclusion}

Anthropic 的研究见解与 Spring AI 的实践实现相结合，为构建高效的基于 LLM 的系统提供了强大的框架。

遵循这些模式和原则，开发者可以创建健壮、可维护且高效的 AI 应用程序，在避免不必要复杂度的同时交付真正的业务价值。

关键在于要记住：有时最简单的解决方案才是最有效的。
从基本模式入手，透彻理解您的用例，并且只有在能够明显提升系统性能或能力时，才引入复杂性。