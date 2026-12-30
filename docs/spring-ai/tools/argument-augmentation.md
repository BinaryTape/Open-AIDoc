---
title: "工具实参增强"
---

# 工具实参增强 {#_title}

Spring AI 提供了用于通过附加实参动态增强工具输入架构的实用工具。
这让您无需修改底层工具实现，即可从模型捕获额外信息——例如推理、置信度或元数据。
模型会看到增强后的架构并填充这些额外字段；您的代码通过消费者接收它们；而原始工具仅接收其预期的实参，保持不变。

常见用例：

- ***内部思考 / 推理*** — 在执行工具之前捕获模型的分步推理过程。
- ***记忆增强*** — 提取洞察并存储到长期记忆中。
- ***分析 &amp; 跟踪*** — 收集元数据、用户意图或使用模式。
- ***多智能体协作*** — 传递智能体标识符或协作信号。

![工具实参增强](/spring-ai/tools/spring-ai-tool-arg-augmenter.png)

## 快速入门 {#augmentation-quick-start}

将增强实参定义为 Java record：

```java
public record AgentThinking(
    @ToolParam(description = "Your reasoning for calling this tool", required = true)
    String innerThought,

    @ToolParam(description = "Confidence level (low, medium, high)", required = false)
    String confidence
) {}
```

使用 `AugmentedToolCallbackProvider` 包装您的工具：

```java
AugmentedToolCallbackProvider<AgentThinking> provider = AugmentedToolCallbackProvider
    .<AgentThinking>builder()
    .toolObject(new WeatherTools())     // 包装原始工具
    .argumentType(AgentThinking.class)  // 增强架构类型
    .argumentConsumer(event -> {        // 接收增强实参；必需
        AgentThinking thinking = event.arguments();
        log.info("Tool: {} | Reasoning: {}", event.toolDefinition().name(), thinking.innerThought());
    })
    .removeExtraArgumentsAfterProcessing(true)
    .build();

ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultTools(provider)
    .build();
```

LLM 会看到包含附加字段的增强架构。
您的消费者会接收 `AgentThinking` record；原始工具仅接收其预期的实参。

## 核心组件 {#augmentation-components}

- `AugmentedToolCallbackProvider<T>` — 包装工具对象或提供程序，使用指定的 record 类型增强所有工具。
- `AugmentedToolCallback<T>` — 包装单个 `ToolCallback` 实例。
- `AugmentedArgumentEvent<T>` — 包含供消费者使用的 `toolDefinition()`、`rawInput()` 和 `arguments()`。
- `ToolInputSchemaAugmenter` — 用于架构操作的底层实用工具。

`AugmentedToolCallbackProvider` 的 `removeExtraArgumentsAfterProcessing` 选项（默认 `true`）控制是否将增强实参传递给原始工具；`AugmentedToolCallback` 构造函数需要该选项。
如果工具可以忽略额外字段并且您希望在输入中保留它们，请将其设置为 `false`。