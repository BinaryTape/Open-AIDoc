# 结构化输出

大型语言模型是文本输入、文本输出的系统。
一旦下游代码需要根据某个字段进行路由、持久化某个值或根据结果进行分支处理，该文本就必须转换为类型化记录。
**结构化输出**弥合了这一差距：引导模型生成符合架构 (schema) 的文本，然后应用程序将其解析回类型化对象，代码库的其余部分便可以像处理任何其他领域类型一样处理它。

Spring AI 通过 `.entity(…)` 直接在 [`ChatClient`](../chatclient/index.md) 流畅 API 上公开了结构化输出功能。
你只需为所需返回的数据形态定义一个 Java 类型，Spring AI 会处理其余部分：根据你的类型生成 JSON 架构，指示模型遵循该架构，并将响应反序列化为你的类型。

本页介绍了高级别的 `ChatClient` 路径。
有关可靠性开关和更低级别的 API，请参阅：

- [架构验证与自我纠错](./validation.md) — 检测格式错误的输出并使用 `validateSchema()` 自动重试。
- [提供商原生结构化输出](./native.md) — 使用 `useProviderStructuredOutput()` 在提供商 API 级别强制执行架构。
- [输出转换器](./converters.md) — 底层的 `StructuredOutputConverter` API、内置转换器以及自定义/非 JSON 转换器。

## 类型化响应 {#_typed_response}

为你期望返回的数据形态定义一个 Java 记录 (record)：

```java
record ActorsFilms(String actor, List<String> movies) {}
```

要求 `ChatClient` 对其进行填充。
结束调用时，不再使用 `.content()` — 它返回原始文本回复 — 而是使用 `.entity(…)` 并传入你的目标类型：

```java
ActorsFilms films = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class);
```

结果是一个类型化的 `ActorsFilms`，你可以将其传递给代码的其他部分：

```java
films.actor();     // "Tom Hanks"
films.movies();    // ["Forrest Gump", "Cast Away", ...]
```

在后台，Spring AI 执行了三件事：
架构生成器将你的 `ActorsFilms` 记录转换为了 JSON 架构。
带有该架构的格式说明被追加到了提示词的用户消息中。
模型的 JSON 回答被传递给类型转换器，该转换器将其解析回你的记录。

![Structured Output Basic Flow](/spring-ai/structured-output-basic.png)

这适用于 Spring AI 支持的每个模型 — 它不包含任何特定于提供商的内容。

::: info
`.entity(…)` 仅适用于 `.call()`。
类型化解析需要完整的响应，因此无法在流式传输路径中使用（`.stream()` 返回文本块，而不是类型化对象）。
这适用于本页上的所有变体 — `Class`、`ParameterizedTypeReference`、自定义转换器，无论是否带有可靠性开关。
:::

默认的 `.entity(…)` 调用没有任何保证。
模型只是被*要求*生成与架构匹配的 JSON，而不是被*强制*执行。
大多数情况下它会遵守；但有时它会返回多余的字段、遗漏必需的字段，或者用散文包裹 JSON，从而导致解析器抛出异常。
下面的两个开关解决了这个问题。

## 泛型类型：List、Map 及其他 {#_generic_types_lists_maps_and_beyond}

`.entity(Class)` 适用于具体类。
对于泛型类型 — 如 `List<ActorsFilms>`、`Map<String, ActorsFilms>` — 请使用 `ParameterizedTypeReference`：

```java
List<ActorsFilms> films = chatClient.prompt()
    .user("Generate filmographies for three random actors.")
    .call()
    .entity(new ParameterizedTypeReference<List<ActorsFilms>>() {});
```

## 可靠性开关：`EntityParamSpec` {#_reliability_switches_entityparamspec}

所有 `.entity(…)`（以及 `.responseEntity(…)`）重载均接受一个可选的 `Consumer<EntityParamSpec>`，用于启用两个独立且可组合的行为。

### 不因格式错误的输出而失败：`validateSchema()` {#_dont_fail_on_malformed_output_validateschema}

`validateSchema()` 会开启一个具备自我纠错能力的重试循环。
Spring AI 会根据实体的架构验证响应。
如果验证失败，具体错误信息会被追加到提示词中并重新发起调用。
默认情况下，该调用最多重复 3 次，因此模型最多会被调用 4 次。

```java
ActorsFilms films = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class, spec -> spec.validateSchema());
```

有关重试循环的工作原理以及如何自定义它，请参阅[架构验证与自我纠错](./validation.md)。

### 更强大的上游保证：`useProviderStructuredOutput()` {#_stronger_upstream_guarantees_useproviderstructuredoutput}

`useProviderStructuredOutput()` 会将架构作为 API 级别的约束发送给提供商，因此提供商的运行时会强制保证一致性，而不是仅仅依赖提示词指令。

```java
ActorsFilms films = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class, spec -> spec.useProviderStructuredOutput());
```

这需要底层模型支持原生结构化输出。
有关受支持的提供商和限制，请参阅[提供商原生结构化输出](./native.md)。

### 两者结合使用 {#_combining_both}

这两个开关解决了不同的问题，并且可以自然地组合在一起：

```java
ActorsFilms films = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class, spec -> spec
        .useProviderStructuredOutput()
        .validateSchema());
```

`useProviderStructuredOutput()` 通过在 API 级别约束模型，最大程度地减少格式错误输出的概率。
`validateSchema()` 则捕获遗留的异常情况 — 提供商边缘情况、推理模型的特殊表现 — 并自动纠正它们。
当你的下游代码无法容忍结构偏差时，可以同时使用这两者。

## 获取完整响应 {#_getting_the_full_response}

`.entity(…)` 仅返回解析后的对象。
如果你还需要底层的 `ChatResponse` — 用于获取 Token 使用量、可观测性元数据或实体之外的任何内容 — 请使用 `.responseEntity(…)`：

```java
ResponseEntity<ChatResponse, ActorsFilms> result = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .responseEntity(ActorsFilms.class);

ActorsFilms films = result.entity();
ChatResponse raw = result.response();
long totalTokens = raw.getMetadata().getUsage().getTotalTokens();
```

它具有与 `.entity(…)` 相同的重载集 — `Class`、`ParameterizedTypeReference`、自定义 `StructuredOutputConverter` 以及 `EntityParamSpec` 消费者均可适用。

## 自定义与非 JSON 输出 {#_custom_and_non_json_output}

当内置的 JSON 解析无法满足需求时 — 例如模型将 JSON 包裹在 Markdown 代码块围栏中，或者你需要 YAML、CSV 等非 JSON 格式 — 可以将自定义的 `StructuredOutputConverter<T>` 传递给 `.entity(…)`。
请参阅[输出转换器](./converters.md)。

## 速查表 {#_cheat_sheet}

| 需求 | 使用方式 |
| --- | --- |
| 默认 — 适用于所有提供商 | `.entity(Type.class)` |
| 类似 `List<T>`、`Map<K,V>` 的泛型类型 | `.entity(new ParameterizedTypeReference<…>() {})` |
| 不因格式错误的输出而失败 | `.entity(Type.class, spec -> spec.validateSchema())` |
| 来自提供商的更强上游保证 | `.entity(Type.class, spec -> spec.useProviderStructuredOutput())` |
| 两者兼备 — 请求约束 + 响应重试 | `.entity(Type.class, spec -> spec.useProviderStructuredOutput().validateSchema())` |
| 在获取实体的同时获取 Token 使用量 / 元数据 | `.responseEntity(…)`（相同的重载） |
| 模型将 JSON 包裹在 Markdown 围栏中，或非 JSON 格式 | 实现 [`StructuredOutputConverter<T>`](./converters.md) 并传递给 `.entity(…)` |
| 流式响应 | 不支持 — `.entity(…)` 仅适用于 `.call()`；`.stream()` 返回文本块，而不是类型化对象 |

::: tip
结构化输出是尽最大努力将模型输出转换为结构化类型。
并不保证模型一定会返回所要求的结构。
当准确性至关重要时，请使用 `validateSchema()` 和/或 `useProviderStructuredOutput()`。
:::

::: info
`StructuredOutputConverter` 不用于大型语言模型[工具调用](../tools/index.md)，因为该功能默认本身就提供结构化输出。
:::