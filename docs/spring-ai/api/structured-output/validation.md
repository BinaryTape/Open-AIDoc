# 架构验证与自我修复

默认的 [`.entity(…)`](./structured-output.md) 调用会*要求*模型生成与架构匹配的 JSON，但无法*强制*它这样做。
当模型返回多余的字段、遗漏必填字段或将 JSON 包裹在自然语言文本中时，解析器会抛出异常。

处理格式错误输出的最简单方法是检测并重试。
Spring AI 通过 `EntityParamSpec` consumer 上的单个开关自动完成此操作：

```java
ActorsFilms films = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class, spec -> spec.validateSchema());
```

## 自我修复循环的工作原理 {#_how_the_self_correcting_loop_works}

`spec -> spec.validateSchema()` consumer 会开启一个自我修复重试循环：

1. 模型做出响应。
2. Spring AI 根据目标类型的 JSON 架构验证响应。
3. 如果验证通过，您将获取返回的类型化记录。
4. 如果失败，验证错误（例如 "missing required field ``actor`"、"expected `array``, got `string`"）将被追加到用户提示词中，并重新发起调用 —— 默认最多尝试 3 次。

模型在每次重试时都会看到*具体的*错误，因此第二次尝试并不是盲目重试：模型知道哪里出了问题并能够进行纠正。

![Structured Output Self-Correction Loop](/spring-ai/structured-output-self-correction.png)

这由 `StructuredOutputValidationAdvisor` 提供支持，它是一个在调用 `validateSchema()` 时自动注册的[递归 Advisor](../advisors-recursive.md)。
您无需编写任何装配代码；开启该开关即完成全部配置。

::: info
当 `validateSchema()` 处于活动状态时，不支持流式传输。
Advisor 需要完整的响应才能对其进行验证。
:::

## 自定义 Advisor {#_customizing_the_advisor}

`StructuredOutputValidationAdvisor` 默认**重试 3 次**，并使用 Spring AI 的默认 `JsonMapper`。
如需自定义 —— 例如增加尝试次数、预先提供架构或使用不同的映射器 —— 请构建您自己的实例并将其注册到 `ChatClient` 上。
显式注册的 Advisor 会替换自动注册的 Advisor：

```java
var validationAdvisor = StructuredOutputValidationAdvisor.builder()
    .outputType(ActorsFilms.class)
    .maxRepeatAttempts(5)
    .build();

ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(validationAdvisor)
    .build();
```

该 Advisor 可以通过 `outputType`（自动派生架构）或 `outputJsonSchema`（预先提供的架构字符串）进行配置；这两个选项互斥。

```java
var validationAdvisor = StructuredOutputValidationAdvisor.builder()
    .outputJsonSchema(myConverter.getJsonSchema())
    .build();
```

关键行为：

- 从预期的输出类型派生 JSON 架构，或接受预先提供的架构字符串。
- 使用 JSON Schema `DRAFT_2020_12` 根据架构验证 LLM 响应。
- 验证失败时重试调用（默认：最多 3 次尝试）。
- 在重试尝试中将验证错误消息追加到提示词中，以帮助模型进行自我修复。
- 对于并非模型直接输出的响应，按原样返回，不进行验证也不进行再次尝试：例如工具调用，以及护栏 Advisor 的拒绝响应。
  护栏会使用 `GuardrailRefusal.FINISH_REASON` 结束原因标记其拒绝。
  随后 `entity(…)` 会抛出包含该拒绝信息的 `GuardrailRefusalException`，而不是转换失败。
- 不会重试因安全过滤器或模型拒绝而停止的响应，因为验证错误并不是其无效的原因（请参阅[结束原因类别](../chatclient.md#finish-reason-categories)）。
- 在每次验证尝试中累加 token 使用量，因此返回的 `ChatResponse` 报告的是所有重试的累计使用量，而不仅仅是最后一次尝试的使用量（请参阅[跨多步流程的累计使用量](../usage-handling.md#_cumulative_usage_across_multi_step_flows)）。
- 可选支持自定义 `JsonMapper`。

有关该 Advisor 背后的递归 Advisor 机制的详细信息，请参阅 [`StructuredOutputValidationAdvisor`](../advisors-recursive.md#structured-output-validation-advisor)。

## 与提供商原生输出结合使用 {#_combining_with_provider_native_output}

`validateSchema()` 是一个*响应端*安全网 —— 它在事后捕获不良输出并进行重试。
[`useProviderStructuredOutput()`](./native.md) 则是互补的*请求端*约束。
两者可以自然地结合在一起：

```java
ActorsFilms films = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class, spec -> spec
        .useProviderStructuredOutput()
        .validateSchema());
```

这对于提供商原生强制执行仅为部分生效的边缘情况特别有用 —— 例如可能输出纯文本推理跟踪而非 JSON 的 Ollama 推理模型。
请参阅[已知限制](./native.md#_known_limitations)。