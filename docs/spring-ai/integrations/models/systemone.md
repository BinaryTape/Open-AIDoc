# System One 决策模型

Spring AI 通过 [决策模型](../../models/decision.md) API 支持 System One 协议。
决策模型从一组已知的可能结果中挑选出一个结果（例如“是”或“否”、少数几个类别中的一个，或者量表上的一个级别），并告知每个结果的可能性。

System One 是 [TypeSafe](https://www.typesafe.ai) 决策模型的 `POST /v1/systemone` 协议。
[Laya](https://github.com/NandhaKishorM/laya)、[llmman](https://llmmanorg.github.io/) 和 [Ollama](https://ollama.com) 也提供该协议的服务，因此一种实现可适用于全部四种服务。
`SystemOneDecisionModel` 基于 `SystemOneClient` 构建，后者是 `spring-ai-systemone` 模块中提供的该协议的客户端。

## 先决条件 {#_prerequisites}

1. 一个 System One 服务器，例如：

   - TypeSafe：在 [typesafe.ai](https://www.typesafe.ai) 上创建帐户和 API 密钥；
   - Ollama 0.35 或更高版本，并配备如 `d1-omni:600m` 的决策模型。
     我们推荐 Ollama 0.40.4 或更高版本；
   - Laya，配备 `laya-serve`；
   - llmman 0.1.497 或更高版本，配备 `llmman serve`。

2. `spring-ai-starter-model-systemone` 依赖项（如[自动配置](#auto-configuration)中所述），或用于[手动配置](#manual-configuration)的 `spring-ai-systemone` 依赖项。

## 自动配置 {#auto-configuration}

Spring AI 为 System One 决策模型提供了 Spring Boot 自动配置。
要启用它，请将以下依赖项添加到 Maven 的 `pom.xml` 或 Gradle 的 `build.gradle` 构建文件中：

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-systemone</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-systemone'
}
```

:::

::: tip
请参阅[依赖管理](../../get-started/project-setup.md#dependency-management)部分，将 Spring AI BOM 添加到您的构建文件中。
:::

自动配置会创建一个 `SystemOneClient` 以及基于其构建的 `SystemOneDecisionModel`。
两者都是普通的 bean：注入该客户端以调用 `listModels()`，并定义任一类型的自定义 bean 来替换自动配置的 bean。

如果您的应用程序不使用该决策模型，可以通过 `spring.ai.model.decision=none` 关闭其自动配置，如[决策属性](#decision-properties)中所述。

### 连接属性 {#_connection_properties}

前缀 `spring.ai.systemone` 是用于配置与 System One 服务器连接的属性前缀。

<table>
<tbody>
<tr>
<td>

属性

</td>
<td>

描述

</td>
<td>

默认值

</td>
</tr>
<tr>
<td>

spring.ai.systemone.api-key

</td>
<td>

API 密钥。
自动配置的客户端必需此项，缺少时将不会创建客户端。
当您定义自己的 `SystemOneClient` bean，或基于其独立客户端定义 `SystemOneDecisionModel` bean 时，则不需要此项。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.systemone.base-url

</td>
<td>

API 根路径。
将其指向 Laya、llmman 或该协议的其他服务器。

</td>
<td>

`https://api.typesafe.ai`

</td>
</tr>
<tr>
<td>

spring.ai.systemone.timeout

</td>
<td>

每次尝试的读取超时时间。
如果未设置，则应用应用程序的 `spring.http.clients.read-timeout`；当客户端自行构建传输层时，默认应用 `10s`。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.systemone.retry.max-retries

</td>
<td>

初始尝试之后的重试次数。
`0` 表示禁用重试。

</td>
<td>

`2`

</td>
</tr>
<tr>
<td>

spring.ai.systemone.retry.initial-backoff

</td>
<td>

首次等待时间，后续每次重试均翻倍。

</td>
<td>

`500ms`

</td>
</tr>
<tr>
<td>

spring.ai.systemone.retry.max-backoff

</td>
<td>

单次等待时间的上限。

</td>
<td>

`5s`

</td>
</tr>
<tr>
<td>

spring.ai.systemone.retry.timeout

</td>
<td>

自首次尝试起超过此时间后，将不再启动后续尝试。

</td>
<td>

`30s`

</td>
</tr>
</tbody>
</table>

当应用程序中存在 `RestClient.Builder` 时，客户端会通过该 builder 发送请求，因此您的 `RestClientCustomizer` bean 和 `spring.http.clients` 设置（如连接超时、重定向和 SSL bundle）均会生效。
当您设置 `spring.ai.systemone.timeout` 时，客户端的请求工厂会根据该读取超时时间，利用应用程序的 `ClientHttpRequestFactoryBuilder` 和 `spring.http.clients` 设置重新构建。
这会替换掉由 `RestClientCustomizer` 安装的请求工厂，因此在这种情况下，请保持该属性未设置，并在您自己的工厂上配置超时时间。
重试涵盖连接失败、请求超时、速率限制和服务器错误，并在遇到速率限制时按照服务器要求的时间进行等待。
其他模型的 `spring.ai.retry` 属性不适用于此客户端。

### 决策属性 {#decision-properties}

::: info
`spring.ai.model.decision` 属性用于启用和禁用决策自动配置。

若要启用，请设置 `spring.ai.model.decision=systemone`（此为默认值）。

若要禁用，请设置 `spring.ai.model.decision=none`，或除 `systemone` 以外的任何值。
:::

前缀 `spring.ai.systemone.decision` 是用于配置 System One 决策模型的属性前缀。

<table>
<tbody>
<tr>
<td>

属性

</td>
<td>

描述

</td>
<td>

默认值

</td>
</tr>
<tr>
<td>

spring.ai.model.decision

</td>
<td>

启用 System One 决策模型。

</td>
<td>

`systemone`

</td>
</tr>
<tr>
<td>

spring.ai.systemone.decision.model

</td>
<td>

模型名称或别名。
如果未设置，则应用 `SystemOneClient` 的默认模型：自动配置的客户端为 `jev-latest`，或者为您定义的客户端 bean 的 `defaultModel(…)`。
Ollama、Laya 和 llmman 没有 `jev-latest`，因此指向其中之一时请设置此项。

</td>
<td>

-

</td>
</tr>
<tr>
<td>

spring.ai.systemone.decision.provider

</td>
<td>

在观测指标中记录的提供程序名称，例如 `laya` 或 `llmman`。

</td>
<td>

`systemone`

</td>
</tr>
</tbody>
</table>

::: info
当类路径中同时存在 Ollama 或 OpenAI starter 时，默认情况下它们各自都会自动配置自己的决策模型。
请使用 `spring.ai.model.decision` 进行选择，或者为注入点添加限定符。
:::

::: tip
您可以通过 `DecisionPrompt` 的[运行时选项](#decision-options)为单次调用更改模型。
:::

## 手动配置 {#manual-configuration}

在不使用 starter 的情况下，您可以自行配置 `SystemOneDecisionModel`。
请将 `spring-ai-systemone` 依赖项添加到 Maven 的 `pom.xml` 或 Gradle 的 `build.gradle` 构建文件中：

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-systemone</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-systemone'
}
```

:::

::: tip
请参阅[依赖管理](../../get-started/project-setup.md#dependency-management)部分，将 Spring AI BOM 添加到您的构建文件中。
:::

`SystemOneClient` 保存了连接设置：基础 URL、API 密钥、默认模型、其构建的传输层的超时时间以及重试策略。
模型接受该客户端，并可选择性地接受默认选项和用于观测的提供程序名称。

```java
SystemOneClient client = SystemOneClient.builder()
    .apiKey(System.getenv("SYSTEMONE_API_KEY"))
    .defaultModel("jev-latest")
    .timeout(Duration.ofSeconds(10))
    .build();

SystemOneDecisionModel decisionModel = SystemOneDecisionModel.builder(client).build();

DecisionResponse response = decisionModel.call("Where is my order? I ordered it two weeks ago.",
        Map.of("topic", ChoiceQuestion.of("What is the message about?",
                "delivery", "product", "account", "other")));
```

API 密钥为必填项。
基础 URL 默认为 `https://api.typesafe.ai`，默认模型为 `jev-latest`。

| 构建器方法 | 描述 | 默认值 |
| --- | --- | --- |
| `options(SystemOneDecisionOptions)` | 默认选项。当未设置模型时，使用客户端的默认模型。 | 客户端的默认模型 |
| `provider(String)` | 用于观测的提供程序名称，例如当客户端指向 Ollama、Laya 或 llmman 时的 `ollama`、`laya` 或 `llmman`。 | `systemone` |
| `observationRegistry(ObservationRegistry)` | 观测调用的注册表。 | `ObservationRegistry.NOOP` |
| `observationConvention(DecisionModelObservationConvention)` | 观测遵循的约定。 | 默认约定 |

## 后端 {#backends}

所有后端均使用相同的协议。
它们的区别在于客户端指向的位置，以及响应中省略的内容。

| 后端 | 客户端 | 模型 | 差异 |
| --- | --- | --- | --- |
| TypeSafe Jev | `baseUrl` 为 `https://api.typesafe.ai`（默认值），以及您的 API 密钥 | `jev-latest`（默认值），或其他 `SystemOneModel` 别名 | 参考实现。它会报告一个请求 ID，该 ID 会成为响应 ID。 |
| Ollama 0.35+ | `baseUrl` 为 `http://localhost:11434`，以及任何非空 API 密钥（如 `ollama`） | 您拉取的模型，例如 `d1-omni:600m`。Ollama 没有 `jev-latest`，因此请设置 `defaultModel(…)`。 | 无请求 ID。拒绝没有文本的“是/否”问题。字段顺序改变时回答可能会有所不同。它在首次调用时加载模型，因此请为该次调用设置较长的超时时间。 |
| Laya 0.3.7+ | 您 `laya-serve` 的 `baseUrl`（例如 `http://localhost:8002`），以及设置的 `LAYA_API_KEY`（若有） | Laya 的检查点名称，例如 `english`。Laya 会自动路由其他名称。 | 无请求 ID。输出 token 始终为 `0`。一次处理一个请求。 |
| llmman 0.1.497+ | `baseUrl` 为 `http://127.0.0.1:17434`（`llmman serve` 的默认值），以及设置的 `LLMMAN_API_KEYS` 之一（若有），否则为任何非空 API 密钥（如 `llmman`） | 本地 GGUF 模型，例如 `gemma4`。llmman 没有 `jev-latest`，因此请设置 `defaultModel(…)`. | 无请求 ID。输出 token 始终为 `0`。 |

::: tip
对于 Ollama，[`OllamaDecisionModel`](./ollama/decision.md) 使用相同的协议，并添加了 Spring Boot 自动配置和模型拉取功能。
:::

后端使用不同的模型，因此它们的回答也会有所不同。
当您从一个后端迁移到另一个后端时，请重新检查您的阈值。

设置提供程序名称以便在观测中区分后端：

```java
SystemOneClient ollama = SystemOneClient.builder()
    .baseUrl("http://localhost:11434")
    .apiKey("ollama")
    .defaultModel("d1-omni:600m")
    .timeout(Duration.ofSeconds(60))
    .retryTemplate(SystemOneRetryUtils.noRetryTemplate())
    .build();

SystemOneDecisionModel decisionModel = SystemOneDecisionModel.builder(ollama)
    .provider("ollama")
    .build();
```

## 运行时选项 {#decision-options}

`SystemOneDecisionOptions` 保存模型名称，这是该协议针对每次请求所接受的唯一设置。
您可以通过在 prompt 上设置选项来为单次调用更改该配置：

```java
DecisionResponse response = decisionModel.call(DecisionPrompt.builder()
    .text("My new headphones arrived yesterday, but the left side doesn't work. Can I get my money back?")
    .question("defect", YesNoQuestion.builder()
        .text("Does the customer report a defect?")
        .whenYes("Part of the item does not work as it should")
        .whenNo("The item works, and the message is about something else")
        .build())
    .question("topic", ChoiceQuestion.builder()
        .text("What is the message about?")
        .option("delivery", "Where an order is, or when it will arrive")
        .option("product", "A problem with an item the customer received")
        .option("account", "Login, address or payment details")
        .option("other", "None of the above")
        .build())
    .question("satisfaction", ScoreQuestion.of("How satisfied is the customer?", "unhappy", "neutral", "happy"))
    .options(SystemOneDecisionOptions.builder()
        .model("jev-preview")
        .build())
    .build());

boolean defect = response.getYesNo("defect").isYes();
String topic = response.getChoice("topic").getValue();
int satisfaction = response.getScore("satisfaction").getNearestLevel();
```

通用的 `DecisionOptions` 也同样适用。
超时时间、重试策略和请求头属于 `SystemOneClient` 的设置，它们适用于每次调用。

## 支持的功能 {#_supported_features}

| 功能 | 是否支持 | 说明 |
| --- | --- | --- |
| 文本输入 | 是 |  |
| 带图片的文本 | 否 | System One 仅对文本进行决策，因此输入中包含图片会导致调用失败。 |
| 字段输入 | 是 | 使用 `LinkedHashMap` 以保持字段顺序。 |
| 对话输入 | 是 | 工具调用和工具结果会被发送，推理过程不会被发送。 |
| 概率值 | 是 | 适用于所有三种类型的问题。 |
| 置信度 | 是 | 适用于选择题和评分题的答案。置信度为 `0` 可能意味着服务器未报告该值。 |
| 拒绝响应 | 否 |  |
| 响应 ID | 取决于后端 | 仅 TypeSafe Jev 会报告此项。参见[后端](#backends)。 |

## 请求映射 {#request-mapping}

每个问题都会成为请求中 `questions` 的一个条目，其键为问题的名称。

| Spring AI 问题 | System One 问题 | 说明 |
| --- | --- | --- |
| `YesNoQuestion` | `noul` | 设置时，`whenYes` 和 `whenNo` 将作为 `true` 和 `false` 条件发送。 |
| `ChoiceQuestion` | `choice` | 每个选项都会成为一个条件，包含选项名称及其描述或 `null`。 |
| `ScoreQuestion` | `score` | 每个级别都会成为一个条件，从最低到最高：其标签，或者在包含描述时为一个 `{"label", "description"}` 对象。 |

输入将转换为请求的 `state`：

- 对于 `DecisionInput.text(…)`，或仅由文本部分组成的输入：文本本身（作为字符串）；
- 对于 `DecisionInput.fields(…)`：一个 JSON 对象，各字段按 Map 的顺序排列。包含内容部分的字段会转换为其文本；
- 对于 `DecisionInput.conversation(…)`：一个 `{"messages": […]}` 对象，每个包含可发送内容的消息都对应一个条目。每个条目包含消息的 `role`、作为 `content` 的文本、作为 `tool_calls` 的工具调用，以及作为 `tool_results` 的工具结果。当工具调用的实参为 JSON 时，将作为嵌套对象发送。

System One 仅对文本进行决策。
输入中任何位置出现 `MediaPart` 都会导致调用失败。
在对话中，消息的推理部分和未知部分不会被发送。
若消息在过滤后没有剩余可发送内容（例如仅包含推理部分的消息），则会被略过。

## 响应映射 {#response-mapping}

`noul` 答案会转换为 `YesNoAnswer`。
`choice` 答案会转换为 `ChoiceAnswer`，包含每个选项的概率以及置信度。
`score` 答案会转换为 `ScoreAnswer`，包含每个级别的概率以及置信度。

Spring AI 会根据提示词检查答案。
如果答案对应的问题未在提示词中提出，或者答案类型不匹配，调用将会失败。
客户端无法识别的答案类型也会导致调用失败。

当服务器未发送置信度时，客户端报告的置信度为 `0`，因此置信度为 `0` 可能代表不存在置信度数据。

应答的模型以及 token 使用情况均来自响应体。
当服务器在 `x-typesafe-request-id` 头中发送请求 ID 时，Spring AI 会将其记录为响应的 ID。
您可以从 `response.getMetadata().getId()` 以及 `gen_ai.response.id` 观测键中获取它。
Ollama、Laya 和 llmman 不发送请求 ID，因此该 ID 为 `null`，观测中也不包含该键。

错误会以 `SystemOneException` 层次结构的异常形式抛出，例如 `SystemOneBadRequestException` 或 `SystemOneRateLimitException`，详见[底层 SystemOneClient](#low-level-api)。
这些异常在客户端 `RetryTemplate` 执行重试后抛出。默认情况下，重试模板会对连接失败、请求超时、速率限制和服务器错误重试两次，并在遇到速率限制时按照服务器要求的时间进行等待。
有关默认策略，以及自定义策略应使用的谓词和包装器，请参阅 `SystemOneRetryUtils`。

## 底层 SystemOneClient {#low-level-api}

`SystemOneClient` 是决策模型所基于的 `/v1/systemone` 协议客户端。
使用 starter 时它是一个普通的 bean，且推荐通过 `SystemOneDecisionModel` 来使用它。
若要列出服务器的模型，或直接发送原生的协议请求，可以直接使用该客户端。

### 构建器 {#_builder}

| 构建器方法 | 描述 | 默认值 |
| --- | --- | --- |
| `apiKey(String)` | API 密钥，作为 Bearer Token 发送。必需，除非由 `systemOneApi` 提供传输层。 | - |
| `apiKey(Supplier<String>)` | 在每次请求时进行查询，以便轮换后的密钥无需重建客户端即可生效。 | - |
| `baseUrl(String)` | API 根路径。 | `https://api.typesafe.ai` |
| `defaultModel(String)` | 应用于未指明模型名称的请求的模型。 | `jev-latest` |
| `timeout(Duration)` | 客户端构建的传输层的读取超时时间。当您自行提供传输层时不生效。 | `10s` |
| `retryTemplate(RetryTemplate)` | 瞬态失败的重试方式。有关默认策略及自定义策略的构建组件，请参阅 `SystemOneRetryUtils`。 | `SystemOneRetryUtils.defaultRetryTemplate()` |
| `headers(HttpHeaders)` | 每次请求时发送的请求头。调用两次会发送两组请求头。`Authorization`、`Content-Type` 和 `Accept` 会在您的请求头之后由客户端设置。 | 无 |
| `restClientBuilder(RestClient.Builder)` | 用于派生 HTTP 客户端的构建器。它会被克隆而不是修改，因此您可以保持对拦截器和可观测性的控制。 | 客户端自行构建 |
| `systemOneApi(SystemOneApi)` | 完整组装的传输层，用于替代所有其他传输层设置。 | - |

该客户端是不可变的，并且可以安全地在线程之间共享。

### 发送请求 {#_sending_a_request}

`systemOne` 方法接受以文本、Map、列表或 `JsonContent` 形式表示的状态，问题则作为 Map 传入。
通过 `SystemOneRequest.builder()` 构建的请求还可以为单次调用指定模型：

```java
SystemOneResponse response = client.systemOne(SystemOneRequest.builder()
    .state(JsonContent.object("message", "Help! My payouts have been failing for 3 days."))
    .model("jev-preview")
    .question("is_urgent", Noul.of("Does this convey urgency?"))
    .question("department", Choice.builder()
        .instructions("Which team should handle this?")
        .option("billing", "Payments, invoicing, refunds")
        .option("technical", "Bugs, outages, integrations")
        .build())
    .build());
```

服务器按发送顺序读取状态、问题和条件，不同的顺序可能会改变答案。
`Map.of(…)` 没有顺序保证，因此请使用 `JsonContent.object(…)`、构建器的 `question(…)` 调用或 `LinkedHashMap` 来构建具有多个键的内容。

### 读取答案 {#_reading_the_answers}

```java
double urgency = response.noulValue("is_urgent");
String department = response.choiceValue("department");

ChoiceAnswer choice = response.choice("department");
choice.confidence();
choice.probabilityOf("billing");
choice.optionsAbove(0.1); // 高于阈值的选项，按可能性降序排列

response.usage().inputTokens();
response.requestId(); // 报告问题时请引用此项
```

请求其他类型的答案会抛出 `SystemOneAnswerTypeException`，而请求响应中未包含的名称则会抛出 `SystemOneMissingAnswerException`。
两者的异常信息都会说明您请求的名称以及响应中包含的内容。

### 列出模型 {#_listing_the_models}

```java
for (ModelMetadata model : client.listModels()) {
    System.out.printf("%s: %s (%s)%n", model.name(), model.description(), model.releaseDate());
}
```

托管服务的别名位于 `SystemOneModel` 中。
响应会报告别名所解析到的具体模型，因此对 `jev-latest` 的请求返回时会带有固定的版本号。

### 错误 {#_errors}

客户端的所有失败都会表现为 `SystemOneException`，并在重试结束后抛出。

| 异常 | 触发时机 |
| --- | --- |
| `SystemOneApiException` | HTTP 错误响应。包含 `status()`、原始 `body()`、`requestId()` 和解析后的 `errorDetail()`。 |
| `SystemOneBadRequestException`、`SystemOneAuthenticationException`、`SystemOnePermissionDeniedException`、`SystemOneNotFoundException`、`SystemOneUnprocessableEntityException` | 400、401、403、404 或 422 响应。 |
| `SystemOneRateLimitException` | 429 响应。`retryAfter()` 包含服务器要求的等待时间，默认重试策略会遵循该时间。 |
| `SystemOneInternalServerException` | 5xx 响应。`SystemOneOverloadedException` 为托管服务的非标准 529 状态码。 |
| `SystemOneApiConnectionException` | 完全没有收到 HTTP 响应。尝试超时时抛出 `SystemOneApiTimeoutException`。 |
| `SystemOneApiResponseValidationException` | 成功的响应，但缺失了客户端所需的内容，例如响应体为空或没有答案。 |
| `SystemOneAnswerTypeException`、`SystemOneMissingAnswerException` | 当您在客户端读取其他类型的答案，或响应中未携带的答案时引发。 |

## 可观测性 {#_observability}

Spring AI 将这些调用作为 `decision` 操作进行观测，并将配置的提供程序名称记录在 `gen_ai.system` 键中。
请参阅[决策模型可观测性](../../observability/index.md#_decision_model)。

## 示例代码 {#_example_code}

`SystemOneDecisionModelIT` 测试针对 `SYSTEMONE_BASE_URL`、`SYSTEMONE_API_KEY` 和 `SYSTEMONE_MODEL` 环境变量所指向的服务器运行。
它演示了三种类型的问题，以及字段输入和对话输入的使用方式。