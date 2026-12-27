# Anthropic 提示词缓存 (Prompt Caching)

Anthropic 的 [Prompt Caching（提示词缓存）](https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching) 通过跨 API 调用缓存重复的上下文，从而降低成本和延迟。
Anthropic SDK 模块支持提示词缓存，并提供了可配置的策略、TTL 以及针对每种消息类型的独立设置。

## 缓存策略 {#_caching_strategies}

可通过 `AnthropicCacheStrategy` 使用五种缓存策略：

| 策略 | 说明 |
| --- | --- |
| `NONE` | 不进行缓存（默认值）。不添加任何缓存控制标头。 |
| `SYSTEM_ONLY` | 缓存系统消息内容和引用文档 (citation documents)。最多使用 2 个缓存断点。 |
| `TOOLS_ONLY` | 仅缓存工具定义。使用 1 个缓存断点。 |
| `SYSTEM_AND_TOOLS` | 缓存系统消息、工具定义和引用文档。最多使用 3 个缓存断点。 |
| `CONVERSATION_HISTORY` | 缓存系统消息、工具定义、引用文档和对话消息。最多使用 4 个缓存断点。 |

::: info
Anthropic 每次请求最多允许 4 个缓存断点。
该实现会跟踪断点使用情况，并在达到限制后停止添加缓存控制。
:::

## 基本用法 {#_basic_usage}

```java
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .maxTokens(1024)
    .cacheOptions(AnthropicCacheOptions.builder()
        .strategy(AnthropicCacheStrategy.SYSTEM_ONLY)
        .build())
    .build();

ChatResponse response = chatModel.call(
    new Prompt(List.of(
        new SystemMessage("You are an expert assistant with deep domain knowledge..."),
        new UserMessage("What is the capital of France?")),
        options));
```

## 缓存配置选项 {#_cache_configuration_options}

`AnthropicCacheOptions` 提供了对缓存行为的细粒度控制：

```java
var cacheOptions = AnthropicCacheOptions.builder()
    .strategy(AnthropicCacheStrategy.SYSTEM_AND_TOOLS)
    .messageTypeTtl(MessageType.SYSTEM, AnthropicCacheTtl.ONE_HOUR)     // 1 小时 TTL
    .messageTypeMinContentLength(MessageType.SYSTEM, 100)                   // 最少 100 个字符
    .multiBlockSystemCaching(true)                                          // 逐块缓存
    .build();
```

| 选项 | 说明 | 默认值 |
| --- | --- | --- |
| `strategy` | 要使用的缓存策略。 | `NONE` |
| `messageTypeTtl` | 每种消息类型的 TTL。可用值：`FIVE_MINUTES`、`ONE_HOUR`。 | 所有类型均为 `FIVE_MINUTES` |
| `messageTypeMinContentLength` | 缓存某种消息类型所需的最小内容长度。 | `1` |
| `contentLengthFunction` | 用于计算内容长度的自定义函数（例如计算 Token 数量）。 | `String::length` |
| `multiBlockSystemCaching` | 当为 `true` 时，每条系统消息都会成为独立的待缓存块；缓存控制将应用于倒数第二个块（静态前缀模式）。当为 `false` 时，所有系统消息将合并为一个块。 | `false` |
| `cacheToolResults` | 当为 `true` 时，会在请求的最后一条工具结果消息上放置一个缓存断点，以便在多次工具调用轮次之间缓存工具输出。在 `CONVERSATION_HISTORY` 策略下生效。 | `false` |

## 缓存工具结果 {#_caching_tool_results}

当一次对话轮次触发工具调用时，每个回合都会追加一条助手的 `tool_use` 消息和一条用户的 `tool_result` 消息，并且不断增长的历史记录会在每个回合都被发回给 Anthropic。
默认情况下，`CONVERSATION_HISTORY` 的断点位于最后一条用户消息上，因此追加在其后的工具结果将落在所有断点之外，并在每个轮次中均被计为未缓存的输入。
当工具输出较大时，这样会造成很大的浪费。

启用 `cacheToolResults` 可以在请求的最后一个工具结果块上放置一个断点。
在下一轮中，Anthropic 将从缓存中读取上一轮的工具结果，而无需重新处理它们：

```java
var cacheOptions = AnthropicCacheOptions.builder()
    .strategy(AnthropicCacheStrategy.CONVERSATION_HISTORY)
    .cacheToolResults(true)
    .build();
```

断点会在每一轮移动到最新的工具结果上，从而使之前轮次的工具输出从缓存中读取，同时写入最新一轮的工具输出。
这会额外消耗一个缓存断点（Anthropic 每次请求最多允许四个），在 `CONVERSATION_HISTORY` 下仍会为工具、系统以及最后一条用户消息的断点留出空间。
如果同时存在引用文档，五个断点将竞争四个位置，此时工具定义的断点会被舍弃。
这不会影响缓存，因为在请求中工具定义位于系统提示词之前，并由系统断点所覆盖。
TTL 和最小内容长度可通过 `messageTypeTtl(MessageType.TOOL, …)` 与 `messageTypeMinContentLength(MessageType.TOOL, …)` 进行配置。

## 多块系统缓存 {#_multi_block_system_caching}

当同时包含静态系统提示词和动态指令时，可以使用多块系统缓存来仅缓存静态部分：

```java
var cacheOptions = AnthropicCacheOptions.builder()
    .strategy(AnthropicCacheStrategy.SYSTEM_ONLY)
    .multiBlockSystemCaching(true)
    .build();

ChatResponse response = chatModel.call(
    new Prompt(List.of(
        new SystemMessage("You are an expert knowledge base assistant..."),  // 静态（已缓存）
        new SystemMessage("Today's date is 2025-02-23. User timezone: PST"), // 动态
        new UserMessage("What are the latest updates?")),
        AnthropicChatOptions.builder()
            .model("claude-sonnet-4-6")
            .cacheOptions(cacheOptions)
            .build()));
```

## Spring Boot 配置 {#_spring_boot_configuration}

通过 `application.properties` 或 `application.yml` 配置提示词缓存：

```properties
spring.ai.anthropic.chat.cache-options.strategy=SYSTEM_AND_TOOLS
spring.ai.anthropic.chat.cache-options.multi-block-system-caching=true
```

## 获取缓存 Token 用量 {#_accessing_cache_token_usage}

缓存 Token 指标可通过原生 SDK 的 `Usage` 对象获取：

```java
ChatResponse response = chatModel.call(prompt);

com.anthropic.models.messages.Usage sdkUsage =
    (com.anthropic.models.messages.Usage) response.getMetadata().getUsage().getNativeUsage();
long cacheCreation = sdkUsage.cacheCreationInputTokens().orElse(0L);
long cacheRead = sdkUsage.cacheReadInputTokens().orElse(0L);

System.out.println("Cache creation tokens: " + cacheCreation);
System.out.println("Cache read tokens: " + cacheRead);
```

在首次请求时，`cacheCreationInputTokens` 将为非零值（写入缓存的 Token 数）。
在具有相同缓存前缀的后续请求中，`cacheReadInputTokens` 将为非零值（以更低成本从缓存中读取的 Token 数）。

## 对话历史缓存 {#_conversation_history_caching}

`CONVERSATION_HISTORY` 策略会缓存整个对话上下文，包括系统消息、工具定义以及最后一条用户消息。
这在多轮对话中非常有用，否则不断增长的上下文在每次请求时都需要重新处理：

```java
var cacheOptions = AnthropicCacheOptions.builder()
    .strategy(AnthropicCacheStrategy.CONVERSATION_HISTORY)
    .build();

var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .cacheOptions(cacheOptions)
    .build();

// 第一轮
ChatResponse response1 = chatModel.call(
    new Prompt(List.of(
        new SystemMessage("You are a helpful assistant."),
        new UserMessage("What is machine learning?")),
        options));

// 第二轮 - 上文已被缓存
ChatResponse response2 = chatModel.call(
    new Prompt(List.of(
        new SystemMessage("You are a helpful assistant."),
        new UserMessage("What is machine learning?"),
        new AssistantMessage(response1.getResult().getOutput().getText()),
        new UserMessage("Can you give me an example?")),
        options));
```