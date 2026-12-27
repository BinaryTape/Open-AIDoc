# Schema 验证与自我纠错

默认的 [`.entity(…)`](./index.md) 调用会*要求*模型生成匹配该架构 (schema) 的 JSON，但无法*强制*它这样做。
当模型返回了多余的字段、遗漏了必需的字段，或者将 JSON 包裹在散文式文本中时，解析器就会抛出异常。

处理格式错误输出的最简单方法就是检测错误并重试。
Spring AI 通过 `EntityParamSpec` 消费函数 (consumer) 上的一个开关即可自动完成此操作：

```java
ActorsFilms films = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class, spec -> spec.validateSchema());
```

## 自我纠错循环的工作原理 {#_how_the_self_correcting_loop_works}

`spec -> spec.validateSchema()` 消费函数会开启一个自我纠错重试循环：

1. 模型返回响应。
2. Spring AI 根据目标类型的 JSON Schema 验证该响应。
3. 如果验证通过，你将获得类型化的记录。
4. 如果验证失败，验证错误信息（例如，“missing required field ``actor`”，“expected `array``, got `string`”）会被附加到用户 prompt 中，并重新发起调用。
   默认情况下，调用最多重复 3 次，因此模型最多会被调用 4 次。

模型在每次重试时都会看到*具体的*错误信息，因此第二次尝试并不是盲目的重试：模型知道问题所在并能够进行修正。

![结构化输出自我纠错循环](/spring-ai/structured-output-self-correction.png)

这由 `StructuredOutputValidationAdvisor` 提供支持，它是一个在调用 `validateSchema()` 时自动注册的[递归 Advisor](../advisors/recursive.md)。
你无需进行任何装配；该开关即是全部配置。

::: info
当 `validateSchema()` 处于激活状态时，不支持流式传输 (Streaming)。
Advisor 需要完整的响应才能对其进行验证。
:::

## 自定义 Advisor {#_customizing_the_advisor}

`StructuredOutputValidationAdvisor` 在首次调用后默认进行 **3 次重复尝试**，并使用 Spring AI 的默认 `JsonMapper`。
要进行自定义（例如增加尝试次数、使用预先提供的架构，或使用不同的映射器），请构建你自己的实例并将其注册到 `ChatClient` 上。

显式注册的 Advisor 并不会替换 `validateSchema()` 添加的 Advisor：如果两者同时存在，两个验证器都会运行，且各自拥有独立的重复尝试次数。
请注册你自己的 Advisor **而不是**调用 `validateSchema()`，并在调用 `entity(…)` 时不使用该选项。

默认 Advisor 会验证通过 `ChatClient` 发起的所有调用，包括那些并未请求该类型的调用（如 `content()`）。
仅当 `ChatClient` 仅用于该特定类型时，才使用 `defaultAdvisors(…)` 注册它，如下例所示。
否则，请通过 `.advisors(validationAdvisor)` 将其添加到单次调用中。

```java
var validationAdvisor = StructuredOutputValidationAdvisor.builder()
    .outputType(ActorsFilms.class)
    .maxRepeatAttempts(5)
    .build();

ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(validationAdvisor)
    .build();
```

Advisor 可以通过 `outputType`（自动推导架构）或 `outputJsonSchema`（预先提供的架构字符串）进行配置；这两个选项互斥。

```java
var validationAdvisor = StructuredOutputValidationAdvisor.builder()
    .outputJsonSchema(myConverter.getJsonSchema())
    .build();
```

核心行为：

- 从预期的输出类型推导 JSON Schema，或者接受预先提供的架构字符串。
- 使用 JSON Schema `DRAFT_2020_12` 规范根据架构验证 LLM 响应。
- 验证失败时重试调用（默认：最多重复 3 次，即最多调用 4 次）。
- 在重试时使用验证错误信息对 prompt 进行扩充，以帮助模型自我纠错。
- 原样返回不属于模型输出的响应，既不进行验证也不重试：例如工具调用，以及 Guardrail Advisor 的拒绝响应。
  Guardrail 会使用 `GuardrailRefusal.FINISH_REASON` 结束原因来标记其拒绝。
  随后 `entity(…)` 会抛出包含该拒绝信息的 `GuardrailRefusalException`，而不是在转换时失败。
- 对于被安全过滤器或模型拒绝所中止的响应，不会进行重试，因为验证错误并非其无效的原因（参见[结束原因类别](../chatclient/responses.md#finish-reason-categories)）。
- 累加每次验证尝试中的 token 使用量，因此返回的 `ChatResponse` 报告的是所有重试的累计使用量，而非仅最后一次尝试（参见[多步流程中的累计使用量](../chatclient/response-metadata.md#_cumulative_usage_across_multi_step_flows)）。
- 可选支持自定义 `JsonMapper`。

有关该 Advisor 背后的递归 Advisor 机制的详细信息，请参阅 [`StructuredOutputValidationAdvisor`](../advisors/recursive.md#structured-output-validation-advisor)。

## 与提供商原生输出结合使用 {#_combining_with_provider_native_output}

`validateSchema()` 是一个*响应端*的安全网——它在事后捕获错误输出并重试。
[`useProviderStructuredOutput()`](./native.md) 则是互补的*请求端*约束。
两者可以自然地结合使用：

```java
ActorsFilms films = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class, spec -> spec
        .useProviderStructuredOutput()
        .validateSchema());
```

这对于提供商的原生强制约束仅部分生效的边缘情况特别有用——例如，Ollama 推理模型可能会输出纯文本推理跟踪过程而不是 JSON。
参见[已知限制](./native.md#_known_limitations)。