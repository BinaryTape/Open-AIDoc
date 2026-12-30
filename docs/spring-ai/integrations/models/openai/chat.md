# OpenAI Chat

Spring AI 支持来自 ChatGPT 背后公司 OpenAI 的各种 AI 语言模型。凭借其开创的行业领先的文本生成模型和嵌入（embedding），OpenAI 在激发人们对 AI 驱动的文本生成的兴趣方面发挥了至关重要的作用。

::: info
Spring AI 为所有 OpenAI 模型使用官方的 `openai-java` SDK。
如果您正在从使用 Spring AI OpenAI 客户端的版本进行升级，请参阅 [OpenAI Java SDK 过渡](../../../upgrading/spring-ai-2-0.md#_openai_java_sdk_transition)。
如有任何问题，请在 [Spring AI GitHub Issues](https://github.com/spring-projects/spring-ai/issues) 中报告。
:::

## 前提条件 {#_prerequisites}

您需要创建 OpenAI 的 API 才能访问 ChatGPT 模型。

在 [OpenAI 注册页面](https://platform.openai.com/signup)创建帐户，并在 [API Keys 页面](https://platform.openai.com/account/api-keys)生成令牌。

Spring AI 项目定义了一个名为 `spring.ai.openai.api-key` 的配置属性，您应该将其设置为从 openai.com 获取的 `API Key` 的值。

您可以在 `application.properties` 文件中设置此配置属性：

```properties
spring.ai.openai.api-key=<your-openai-api-key>
```

为了在处理 API 密钥等敏感信息时增强安全性，您可以使用 Spring 表达式语言 (SpEL) 来引用自定义环境变量：

```yaml
# In application.yml
spring:
  ai:
    openai:
      api-key: ${OPENAI_API_KEY}
```

```bash
# In your environment or .env file
export OPENAI_API_KEY=<your-openai-api-key>
```

您还可以在应用程序代码中以编程式方式设置此配置：

```java
// 从安全来源或环境变量检索 API 密钥
String apiKey = System.getenv("OPENAI_API_KEY");
```

### 连接详情 {#_connection_details}

基础 URL 和 API 密钥通过类型为 `OpenAiConnectionDetails` 的 Spring Boot `ConnectionDetails` bean 进行解析。
默认情况下，该 bean 由 `spring.ai.openai.base-url` 和 `spring.ai.openai.api-key` 属性提供支持。
要在容器中运行的 OpenAI 兼容模型服务器（例如通过 Testcontainers 或 Docker Compose）上进行开发或测试，请声明指向该容器的自定义 `OpenAiConnectionDetails` bean。
它会取代这两个属性，而模型级别的覆盖（例如 `spring.ai.openai.chat.base-url` 和 `spring.ai.openai.chat.api-key`）仍然优先。

```java
@TestConfiguration(proxyBeanMethods = false)
class OpenAiContainerConfiguration {

    @Bean
    OpenAiConnectionDetails openAiConnectionDetails(GenericContainer<?> modelServer) {
        return new OpenAiConnectionDetails() {

            @Override
            public String getBaseUrl() {
                return "http://" + modelServer.getHost() + ":" + modelServer.getFirstMappedPort() + "/v1";
            }

            @Override
            public String getApiKey() {
                return "";
            }

        };
    }

}
```

空 API 密钥会禁用身份验证，这正是大多数本地 OpenAI 兼容服务器所期望的。

### 添加仓库和 BOM {#_add_repositories_and_bom}

Spring AI 构件发布在 Maven Central 和 Spring Snapshot 仓库中。
请参阅[构件仓库](../../../get-started/project-setup.md#artifact-repositories)部分，将这些仓库添加到您的构建系统中。

为了帮助进行依赖项管理，Spring AI 提供了一个 BOM（物料清单），以确保在整个项目中使用一致的 Spring AI 版本。
请参阅[依赖项管理](../../../get-started/project-setup.md#dependency-management)部分，将 Spring AI BOM 添加到您的构建系统中。

## 自动配置 {#_auto_configuration}

Spring AI 为 OpenAI Chat Client 提供 Spring Boot 自动配置。
要启用它，请将以下依赖项添加到项目的 Maven `pom.xml` 或 Gradle `build.gradle` 构建文件中：

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-openai'
}
```

:::

::: tip
请参阅[依赖项管理](../../../get-started/project-setup.md#dependency-management)部分，将 Spring AI BOM 添加到您的构建文件中。
:::

### Chat 属性 {#_chat_properties}

#### 重试属性 {#_retry_properties}

OpenAI 模块不使用 `spring.ai.retry` 属性。
OpenAI Java SDK 会自行重试失败的请求：为所有 OpenAI 模型设置 `spring.ai.openai.max-retries`（默认值为 `3`），或者仅为该模型设置 `spring.ai.openai.chat.max-retries`。
关于使用 Spring AI 重试的提供商，请参阅[重试](../../../resilience/retry.md)。

#### 连接属性 {#_connection_properties}

前缀 `spring.ai.openai` 用作允许您连接到 OpenAI 的属性前缀。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.openai.base-url | 要连接的 URL | [api.openai.com](https://api.openai.com) |
| spring.ai.openai.api-key | API 密钥 | - |
| spring.ai.openai.organization-id | （可选）您可以指定用于 API 请求的组织。 | - |
| spring.ai.openai.timeout | OpenAI 客户端的请求超时时间。 | 60 sec. |
| spring.ai.openai.max-retries | OpenAI 客户端的最大重试次数。 | 3 |
| spring.ai.openai.proxy | OpenAI 客户端的代理设置。 | - |
| spring.ai.openai.custom-headers | 要添加到 OpenAI 客户端请求的自定义 HTTP 请求头。 | empty |
| spring.ai.openai.connection-pool-metrics-enabled | 是否为底层 OkHttp 客户端启用连接池指标。 | false |

::: tip
对于属于多个组织（或通过其旧版用户 API 密钥访问其项目）的用户，您可以选择指定哪个组织和项目用于 API 请求。
来自这些 API 请求的使用量将计入指定组织和项目的使用量。
:::

#### User-Agent 请求头 {#_user_agent_header}

Spring AI 会自动在发送给 OpenAI 的所有请求中添加 `User-Agent: spring-ai` 请求头。
这有助于 OpenAI 识别来自 Spring AI 的请求，以用于分析和支持目的。
该请求头会自动发送，无需 Spring AI 用户进行任何配置。

如果您是构建兼容 OpenAI 服务的 API 提供商，则可以通过从服务器上的传入请求中读取 `User-Agent` HTTP 请求头来跟踪 Spring AI 的使用情况。

#### 配置属性 {#_configuration_properties}

::: info
Chat 自动配置的启用和禁用现在通过带有前缀 `spring.ai.model.chat` 的顶级属性进行配置。

启用：spring.ai.model.chat=openai（默认启用）

禁用：spring.ai.model.chat=none（或任何不匹配 openai 的值）

进行此更改旨在允许配置多个模型。
:::

前缀 `spring.ai.openai.chat` 是用于配置 OpenAI 的 chat 模型实现的属性前缀。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.model.chat | 启用 OpenAI chat 模型。 | openai |
| spring.ai.openai.chat.api | `ChatModel` bean 使用的 OpenAI 端点：`chat-completions` 创建一个 `OpenAiChatModel`，`responses` 创建一个 `OpenAiResponsesChatModel`（参见 [Responses API](./responses.md)）。 | `chat-completions` |
| spring.ai.openai.chat.base-url | 可选覆盖 `spring.ai.openai.base-url` 属性，以提供特定于 chat 的 URL。 | - |
| spring.ai.openai.chat.api-key | 可选覆盖 `spring.ai.openai.api-key`，以提供特定于 chat 的 API 密钥。 | - |
| spring.ai.openai.chat.organization-id | （可选）您可以指定用于 API 请求的组织。 | - |
| spring.ai.openai.chat.model | 要使用的 OpenAI chat 模型的名称。您可以在以下模型之间进行选择：`gpt-5.4-mini`、`gpt-5.4`、`gpt-6-luna` 等。有关详细信息，请参阅[模型](https://platform.openai.com/docs/models)页面。 | `gpt-5.4-mini` |
| spring.ai.openai.chat.temperature | 用于控制生成补全内容显式创造力的采样温度。较高的值将使输出更加随机，而较低的值将使结果更加集中和确定。不建议在同一个补全请求中同时修改 `temperature` 和 `top_p`，因为这两个设置之间的相互作用难以预测。 | - |
| spring.ai.openai.chat.frequency-penalty | 介于 -2.0 和 2.0 之间的数字。正值会根据新 token 在迄今为止的文本中的现有频率对其进行惩罚，从而降低模型逐字重复同一行的可能性。 | - |
| spring.ai.openai.chat.logit-bias | 修改指定 token 出现在补全中的可能性。 | - |
| spring.ai.openai.chat.logprobs | 是否返回输出 token 的对数概率。 | - |
| spring.ai.openai.chat.top-logprobs | 在每个 token 位置返回的最有可能的 token 数量（介于 0 到 20 之间），每个 token 都带有其对数概率。需要 `logprobs=true`。 | - |
| spring.ai.openai.chat.max-tokens | 在 chat 补全中生成的最大 token 数量。输入 token 和生成 token 的总长度受模型的上下文长度限制。OpenAI 已弃用该属性，推荐使用 `max-completion-tokens`。**不能与推理模型一起使用**。**与 maxCompletionTokens 互斥**——同时设置两者将导致 API 错误。 | - |
| spring.ai.openai.chat.max-completion-tokens | 可为补全生成的 token 数量的上限，包括可见的输出 token 和推理 token。**推理模型必需**，包括当前的 GPT-5 和 GPT-6 模型。**与 maxTokens 互斥**——同时设置两者将导致 API 错误。 | - |
| spring.ai.openai.chat.n | 为每个输入消息生成多少个 chat 补全选择。请注意，您将根据所有选择中生成的 token 数量付费。将 `n` 保持为 1 可以最大限度地降低成本。 | - |
| spring.ai.openai.chat.store | 是否存储此 chat 补全请求的输出以便在模型中使用 | - |
| spring.ai.openai.chat.metadata | 开发者定义的标签和值，用于在 chat 补全仪表板中筛选补全结果 | empty map |
| spring.ai.openai.chat.output-modalities | 您希望模型针对此请求生成的输出类型。大多数模型都能够生成文本，这是默认设置。`gpt-audio-1.5` 模型还可以用于生成音频。若要请求此模型同时生成文本和音频响应，可以使用：`text`、`audio`。流式传输不支持。 | - |
| spring.ai.openai.chat.output-audio | 音频生成的音频参数。当通过 `output-modalities` 请求音频输出时为必需：`audio`。需要 `gpt-audio-1.5` 模型，流式补全不支持。 | - |
| spring.ai.openai.chat.presence-penalty | 介于 -2.0 和 2.0 之间的数字。正值会根据新 token 是否出现在迄今为止的文本中对其进行惩罚，从而增加模型谈论新主题的可能性。 | - |
| spring.ai.openai.chat.response-format.type | `JSON_OBJECT` 类型启用 JSON 模式，保证模型生成的消息是有效的 JSON。`JSON_SCHEMA` 类型启用[结构化输出](https://platform.openai.com/docs/guides/structured-outputs)，保证模型将与您提供的 JSON 模式匹配。`JSON_SCHEMA` 类型还需要设置 `response-format.json-schema` 属性。 | - |
| spring.ai.openai.chat.response-format.json-schema | 响应格式 JSON 模式 (JSON schema)。仅适用于 `response-format.type=JSON_SCHEMA` | - |
| spring.ai.openai.chat.response-format.strict | 响应格式 JSON 模式遵循的严格程度。仅适用于 `response-format.type=JSON_SCHEMA` | `true` |
| spring.ai.openai.chat.seed | 此功能处于 Beta 阶段。如果指定，系统将尽最大努力进行确定性采样，以便具有相同种子和参数的重复请求应返回相同的结果。 | - |
| spring.ai.openai.chat.stop | API 将停止生成后续 token 的序列（最多 4 个）。 | - |
| spring.ai.openai.chat.stream-options.include-usage | 流式响应是否报告 token 使用情况。未设置 `stream-options` 属性时，流式请求包含使用情况；一旦设置了该属性，未设置的标志视为 `false`。 | - |
| spring.ai.openai.chat.stream-options.include-obfuscation | 流式响应是否携带 OpenAI 添加的用于规范化有效负载大小的混淆字段。 | - |
| spring.ai.openai.chat.top-p | 使用温度采样的替代方法，称为核采样（nucleus sampling），其中模型考虑具有 `top_p` 概率质量的 token 的结果。因此 0.1 意味着仅考虑占前 10% 概率质量的 token。通常建议更改此参数或 `temperature`，但不要两者都更改。 | - |
| spring.ai.openai.chat.tool-choice | 控制模型调用哪个函数（如果有）。`none` 表示模型不会调用函数，而是生成一条消息。`auto` 表示模型可以在生成消息或调用函数之间进行选择。通过 `{"type: "function", "function": {"name": "my_function"}}` 指定特定函数将强制模型调用该函数。在没有函数时，`none` 是默认值。如果存在函数，则 `auto` 为默认值。 | - |
| spring.ai.openai.chat.user | 代表最终用户的唯一标识符，这可以帮助 OpenAI 监控和检测滥用行为。 | - |
| spring.ai.openai.chat.parallel-tool-calls | 是否在工具使用期间启用[并行函数调用](https://developers.openai.com/api/docs/guides/function-calling#parallel-function-calling)。 | - |
| spring.ai.openai.chat.reasoning-effort | 控制支持该功能的模型的推理工作量 (reasoning effort)。该值将转发给 OpenAI Chat Completions API；请仅使用所选模型支持的值。对于启用推理后不支持函数工具的模型，请将其设置为 `none` 或使用兼容的 API/模型组合。 | - |
| spring.ai.openai.chat.verbosity | 针对支持该功能的模型（例如 GPT-5）限制响应的详细程度：`low`、`medium` 或 `high`。 | - |
| spring.ai.openai.chat.prompt-cache-key | OpenAI 用于优化类似请求的缓存命中率的缓存键。改善延迟并降低成本。出于缓存目的替代了已弃用的 `user` 字段。[了解详情](https://platform.openai.com/docs/guides/prompt-caching)。 | - |
| spring.ai.openai.chat.custom-headers | 要添加到 chat 补全请求的可选 HTTP 请求头。要覆盖 `api-key`，您需要使用 `Authorization` 请求头键，并且必须在键值前加上 `Bearer` 前缀。 | - |
| spring.ai.openai.chat.service-tier | 指定用于为请求提供服务的[处理类型](https://platform.openai.com/docs/api-reference/responses/create#responses_create-service_tier)。 | - |
| spring.ai.openai.chat.extra-body | 包含在请求中的附加参数。接受展平到 JSON 请求顶层的任何键值对。旨在与支持标准 OpenAI API 之外参数的 OpenAI 兼容服务器（vLLM、Ollama 等）配合使用。官方 OpenAI API 会以 400 错误拒绝未知参数。有关详细信息，请参阅[在 OpenAI 兼容服务器中使用额外参数](../openai-compatible/index.md)。 | - |
| spring.ai.openai.chat.replay-reasoning-content | 是否将先前助手消息的推理内容作为下一个请求的 `reasoning_content` 属性回传。OpenAI 兼容的推理端点（例如 DeepSeek 的 thinking 模式）需要该属性并在缺少该属性时拒绝请求，而其他端点（例如 Groq）则拒绝该属性本身。对于后者，请设置为 `false`。默认在存在时始终重放。 | - |

::: info
当使用公开兼容 OpenAI API 的本地 Docker Model Runner 时，如果服务器需要，您可能需要在 base URL 后面追加 `/v1`。
例如：`spring.ai.openai.chat.base-url=http://localhost:12434/engines/v1` 而不是 `http://localhost:12434/engines`。
:::

::: info
GPT-5.2 和 GPT-5.4 模型（包括默认的 `gpt-5.4-mini`）仅在推理工作量为 `none`（这也是它们的默认设置）时接受 `temperature`、`top-p` 和 `logprobs`。
在任何其他推理工作量下，设置它们的请求都将失败。
GPT-6.2 模型不支持它们，`gpt-5`、`gpt-5-mini` 和 `gpt-5-nano` 也不支持。
对于其他模型，请参阅 [OpenAI 模型](https://developers.openai.com/api/docs/models)列表中对应模型的页面。
:::

::: info
您可以为 `ChatModel` 和 `EmbeddingModel` 实现覆盖通用的 `spring.ai.openai.base-url` 和 `spring.ai.openai.api-key`。
如果设置了 `spring.ai.openai.chat.base-url` 和 `spring.ai.openai.chat.api-key` 属性，它们将优先于通用属性。
如果您想为不同的模型和不同的模型端点使用不同的 OpenAI 帐户，这将非常有用。
:::

::: tip
所有以 `spring.ai.openai.chat` 为前缀的属性都可以在运行时通过向 `Prompt` 调用添加特定于请求的[运行时选项](#chat-options)来进行覆盖。
:::

### Token 限制参数：特定模型用法 {#_token_limit_parameters_model_specific_usage}

OpenAI 提供了两个用于控制 token 生成限制的互斥参数：

| 参数 | 用例 | 兼容模型 |
| --- | --- | --- |
| `maxTokens` | 被 OpenAI 弃用；不适用于推理模型 | 较旧的模型，以及不接受 `max_completion_tokens` 的 OpenAI 兼容服务器 |
| `maxCompletionTokens` | 推理模型 | 当前模型，例如 gpt-5.4-mini、gpt-5.4 和 gpt-6-luna |

::: warning
这些参数***相互排斥***。
同时设置两者将导致来自 OpenAI 的 API 错误。
:::

#### 使用示例 {#_usage_examples}

***针对当前模型（即推理模型）：***

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Solve this complex math problem step by step: ...",
        OpenAiChatOptions.builder()
            .model("gpt-5.4-mini")
            .maxCompletionTokens(1000)  // 对推理模型使用 maxCompletionTokens
        .build()
    ));
```

仅在模型或 OpenAI 兼容服务器不接受 `max_completion_tokens` 时才使用 `maxTokens`。

***构建器模式验证：***
`OpenAiChatOptions` 构建器从不同时保留两者：无论两者中哪个先设置，`maxCompletionTokens` 始终优先：

```java
// maxCompletionTokens 会清除 maxTokens 并记录一条警告
OpenAiChatOptions options = OpenAiChatOptions.builder()
    .maxTokens(100)
    .maxCompletionTokens(200)
    .build();

// 一旦设置了 maxCompletionTokens，maxTokens 将被忽略并发出警告
OpenAiChatOptions sameOptions = OpenAiChatOptions.builder()
    .maxCompletionTokens(200)
    .maxTokens(100)
    .build();

// 两者最终均为：maxTokens = null, maxCompletionTokens = 200
```

## 运行时选项 {#chat-options}

[OpenAiChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatOptions.java) 类提供了模型配置，例如要使用的模型、温度、频率惩罚等。

在启动时，可以使用 `OpenAiChatModel.builder().options(…)` 或 `spring.ai.openai.chat.*` 属性来配置默认选项。

在运行时，您可以通过向 `Prompt` 调用添加新的、特定于请求的选项来覆盖默认选项。
例如，要针对特定请求覆盖默认模型和温度：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the names of 5 famous pirates.",
        OpenAiChatOptions.builder()
            .model("gpt-5.4-mini")
        .build()
    ));
```

::: tip
除了特定于模型的 [OpenAiChatOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatOptions.java) 之外，您还可以使用通过 [ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java) 创建的可移植 [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) 实例。
:::

## 速率限制元数据 {#_rate_limit_metadata}

OpenAI 在[速率限制响应头](https://developers.openai.com/api/docs/guides/rate-limits/#rate-limits-in-headers)中报告您当前的请求和 token 配额。
Spring AI 通过标准的 `ChatResponseMetadata#getRateLimit()` 访问器公开它们，该访问器返回从这些头信息填充的 `OpenAiRateLimit`。

```java
ChatResponse response = chatModel.call(prompt);

RateLimit rateLimit = response.getMetadata().getRateLimit();
rateLimit.getRequestsLimit();      // 请求总上限
rateLimit.getRequestsRemaining();  // 当前窗口剩余请求数
rateLimit.getRequestsReset();      // 距离请求窗口重置的时间

rateLimit.getTokensLimit();        // token 总上限
rateLimit.getTokensRemaining();    // 当前窗口剩余 token 数
rateLimit.getTokensReset();        // 距离 token 窗口重置的时间
```

如果响应不包含速率限制请求头，`getRateLimit()` 将返回一个 `EmptyRateLimit` 实例。

::: info
速率限制元数据仅在 `call(Prompt)` 时填充。
在 `stream(Prompt)` 上读取它将需要 SDK 的阻塞式流式响应，这将在整个流期间占用一个工作线程，因此 `stream(Prompt)` 会报告 `EmptyRateLimit`。
:::

## 工具调用 {#_tool_calling}

`OpenAiChatModel` 支持工具调用。
模型可以请求执行工具，但本身不运行工具——由 Spring AI 处理执行。

对于大多数应用程序，请将 `ChatClient` 与自动注册的 `ToolCallingAdvisor` 一起使用——请参阅[工具调用](../../../tools/index.md)。
对于由您自己驱动循环的低层级控制，请参阅 [ChatModel 工具调用](../../../tools/chatmodel.md)。

## 多模态 {#_multimodal}

多模态是指模型同时理解和处理来自各种来源（包括文本、图像、音频和其他数据格式）的信息的能力。
OpenAI 支持文本、视觉和音频输入模态。

### 视觉 {#_vision}

当前的 OpenAI chat 模型（例如 `gpt-5.4-mini`）接受图像输入。
有关详细信息，请参阅[视觉](https://platform.openai.com/docs/guides/vision)指南。

OpenAI [User Message API](https://platform.openai.com/docs/api-reference/chat/create#chat-create-messages) 可以在消息中包含 Base64 编码的图像列表或图像 URL。
Spring AI 的 [Message](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/messages/Message.java) 接口通过引入 [Media](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-commons/src/main/java/org/springframework/ai/content/Media.java) 类型来支持多模态 AI 模型。
该类型包含有关消息中媒体附件的数据和详细信息，利用 Spring 的 `org.springframework.util.MimeType` 和 `org.springframework.core.io.Resource` 来获取原始媒体数据。

以下是从 [OpenAiChatModelIT.java](https://github.com/spring-projects/spring-ai/blob/c9a3e66f90187ce7eae7eb78c462ec622685de6c/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/OpenAiChatModelIT.java#L293) 摘录的代码示例，说明了如何使用 `gpt-4o` 模型将用户文本与图像进行融合。

::: code-group

```java [MediaPart]
var imageResource = new ClassPathResource("/multimodal.test.png");

var userMessage = UserMessage.builder()
    .part(TextPart.of("Explain what do you see on this picture?"))
    .part(MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG, imageResource)))
    .build();

ChatResponse response = chatModel.call(new Prompt(userMessage,
        OpenAiChatOptions.builder().model("gpt-5.4-mini").build()));
```

```java [media(…)]
var imageResource = new ClassPathResource("/multimodal.test.png");

var userMessage = UserMessage.builder()
    .text("Explain what do you see on this picture?")
    .media(new Media(MimeTypeUtils.IMAGE_PNG, imageResource))
    .build();

ChatResponse response = chatModel.call(new Prompt(userMessage,
        OpenAiChatOptions.builder().model("gpt-5.4-mini").build()));
```

:::

用户消息的内容部分按照其[消息组成部分](../../../models/chat.md#message-parts)的顺序发送，因此文本和图像可以交替穿插。
使用 `UserMessage.builder().part(TextPart.of("Look at ")).part(MediaPart.of(image)).part(TextPart.of("this."))` 构建的消息到达模型时为文本、图像、文本。
使用构造函数或 `text(…)` 和 `media(…)` setter 构建的消息保持先文本后媒体的顺序。

或者使用等效的图像 URL：

::: code-group

```java [MediaPart]
var userMessage = UserMessage.builder()
    .part(TextPart.of("Explain what do you see on this picture?"))
    .part(MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG,
            URI.create("https://docs.spring.io/spring-ai/reference/_images/multimodal.test.png"))))
    .build();

ChatResponse response = chatModel.call(new Prompt(userMessage,
        OpenAiChatOptions.builder().model("gpt-5.4-mini").build()));
```

```java [media(…)]
var userMessage = UserMessage.builder()
    .text("Explain what do you see on this picture?")
    .media(new Media(MimeTypeUtils.IMAGE_PNG,
            URI.create("https://docs.spring.io/spring-ai/reference/_images/multimodal.test.png")))
    .build();

ChatResponse response = chatModel.call(new Prompt(userMessage,
        OpenAiChatOptions.builder().model("gpt-5.4-mini").build()));
```

:::

::: tip
您也可以传递多张图像。
:::

该示例展示了一个模型将 `multimodal.test.png` 图像作为输入：

![Multimodal Test Image](/spring-ai/multimodal.test.png)

连同文本消息 "Explain what do you see on this picture?" 一起传入，并生成类似如下的响应：

```text
This is an image of a fruit bowl with a simple design. The bowl is made of metal with curved wire edges that
create an open structure, allowing the fruit to be visible from all angles. Inside the bowl, there are two
yellow bananas resting on top of what appears to be a red apple. The bananas are slightly overripe, as
indicated by the brown spots on their peels. The bowl has a metal ring at the top, likely to serve as a handle
for carrying. The bowl is placed on a flat surface with a neutral-colored background that provides a clear
view of the fruit inside.
```

### 音频 {#_audio}

提供输入音频多模态支持的 OpenAI 模型包括 `gpt-audio-1.5`。
有关详细信息，请参阅[音频](https://platform.openai.com/docs/guides/audio)指南。

OpenAI [User Message API](https://platform.openai.com/docs/api-reference/chat/create#chat-create-messages) 可以在消息中包含 Base64 编码的音频文件列表。
Spring AI 的 [Message](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/messages/Message.java) 接口通过引入 [Media](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-commons/src/main/java/org/springframework/ai/content/Media.java) 类型来支持多模态 AI 模型。
该类型包含有关消息中媒体附件的数据和详细信息，利用 Spring 的 `org.springframework.util.MimeType` 和 `org.springframework.core.io.Resource` 来获取原始媒体数据。
目前，OpenAI 仅支持以下媒体类型：`audio/mp3` 和 `audio/wav`。

以下是从 [OpenAiChatModelIT.java](https://github.com/spring-projects/spring-ai/blob/c9a3e66f90187ce7eae7eb78c462ec622685de6c/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/OpenAiChatModelIT.java#L442) 摘录的代码示例，说明了如何使用 `gpt-audio-1.5` 模型将用户文本与音频文件融合。

::: code-group

```java [MediaPart]
var audioResource = new ClassPathResource("speech1.mp3");

var userMessage = UserMessage.builder()
    .part(TextPart.of("What is this recording about?"))
    .part(MediaPart.of(new Media(MimeTypeUtils.parseMimeType("audio/mp3"), audioResource)))
    .build();

ChatResponse response = chatModel.call(new Prompt(List.of(userMessage),
        OpenAiChatOptions.builder().model("gpt-audio-1.5").build()));
```

```java [media(…)]
var audioResource = new ClassPathResource("speech1.mp3");

var userMessage = UserMessage.builder()
    .text("What is this recording about?")
    .media(new Media(MimeTypeUtils.parseMimeType("audio/mp3"), audioResource))
    .build();

ChatResponse response = chatModel.call(new Prompt(List.of(userMessage),
        OpenAiChatOptions.builder().model("gpt-audio-1.5").build()));
```

:::

::: tip
您也可以传递多个音频文件。
:::

### 输出音频 {#_output_audio}

提供输入音频多模态支持的 OpenAI 模型包括 `gpt-audio-1.5`。
有关详细信息，请参阅[音频](https://platform.openai.com/docs/guides/audio)指南。

OpenAI [Assistant Message API](https://platform.openai.com/docs/api-reference/chat/create#chat-create-messages) 可以在消息中包含 Base64 编码的音频文件列表。
Spring AI 的 [Message](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/messages/Message.java) 接口通过引入 [Media](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-commons/src/main/java/org/springframework/ai/content/Media.java) 类型来支持多模态 AI 模型。
该类型包含有关消息中媒体附件的数据和详细信息，利用 Spring 的 `org.springframework.util.MimeType` 和 `org.springframework.core.io.Resource` 来获取原始媒体数据。
目前，OpenAI 仅支持以下音频类型：`audio/mp3` 和 `audio/wav`。

以下是一个代码示例，说明了使用 `gpt-audio-1.5` 模型响应用户文本以及音频字节数组：

```java
var userMessage = new UserMessage("Tell me joke about Spring Framework");

ChatResponse response = chatModel.call(new Prompt(List.of(userMessage),
        OpenAiChatOptions.builder()
            .model("gpt-audio-1.5")
            .outputModalities(List.of("text", "audio"))
            .outputAudio(new AudioParameters(Voice.ALLOY, AudioResponseFormat.WAV))
            .build()));

String text = response.getResult().getOutput().getText(); // 音频转录文本

byte[] waveAudio = response.getResult().getOutput().getMedia().get(0).getDataAsByteArray(); // 音频数据
```

您必须在 `OpenAiChatOptions` 中指定 `audio` 模态才能生成音频输出。
`AudioParameters` 类为音频输出提供声音与音频格式。

## 消息组成部分 {#message-parts}

响应的每个选择（choice）都是一个 `Generation`，其 `AssistantMessage` 将该选择保存为有序的[消息组成部分](../../../models/chat.md#message-parts)：

| Chat Completions 字段 | 消息部分 |
| --- | --- |
| `reasoning_content` 或 `reasoning`（仅限兼容 OpenAI 的服务器） | 带有推理文本且没有有效负载的 `ReasoningPart` |
| `content` | `TextPart` |
| `function` 工具调用 | `ToolCallPart`；工具调用的额外字段（如果有）为其 `OpaquePayload`（参见[兼容 OpenAI 的提供商的工具调用附加属性](../openai-compatible/index.md#tool-call-additional-properties)） |
| `audio` | `MediaPart` |

这些部分遵循以下顺序：推理、文本、工具调用、音频。
没有内容的选择没有 `TextPart`，但正如一直以来的表现那样，`getText()` 仍会返回一个空字符串。

当回传助手消息时，其各个部分会合并为一个单一的 Chat Completions 消息，因为 API 无法将它们交错排列：

- 文本部分合并为 `content`；
- 推理部分合并为 `reasoning_content`，除非其他提供商对其中某些部分进行了签名（例如 Anthropic thinking），在这种情况下不会发送任何推理，或者除非关闭了重放（参见[在多轮对话中重放推理内容](../openai-compatible/index.md#replay-reasoning-content)）；
- `ToolCallPart` 成为 `tool_calls`，并恢复其额外字段；
- 媒体和任何其他部分均不发送。

::: info
没有有效负载的推理部分可重放到任何提供商，因此当向 `OpenAiChatModel` 重放历史记录时，另一 chat 模型生成的未带签名的推理将作为 `reasoning_content` 发送。
例如 `OpenAiResponsesChatModel` 轮次的推理文本，其推理项不携带加密内容，就像 Responses 兼容服务器后面的开源权重模型（如 `gpt-oss`）所返回的那样。
如果您目标服务器拒绝该字段，请将 `replayReasoningContent` 设置为 `false`（参见[在多轮对话中重放推理内容](../openai-compatible/index.md#replay-reasoning-content)）。
:::

流式传输时，每个 chunk 的推理和文本增量（delta）都是带有合成索引的部分片段，以便 `MessageAggregator` 重新构建一个 `ReasoningPart` 和一个 `TextPart`。
在工具调用流式传输期间，它的每个实参增量都会立即作为局部的 `ToolCallPart` 到达，这仅用于显示，并不是一个工具调用（参见[流式传输工具调用实参](../../../tools/loop.md#streaming-tool-call-arguments)）。
一旦模型完成其工具调用，还会有一个 chunk 将它们作为完整的 `ToolCallPart` 携带，其索引与其增量相同，并且只有这些才会被 `getToolCalls()` 返回。

## 结构化输出 {#_structured_outputs}

OpenAI 提供自定义的[结构化输出](https://platform.openai.com/docs/guides/structured-outputs) API，以确保您的模型生成的响应严格符合您提供的 `JSON Schema`。
除了现有的 Spring AI 模型无关的[结构化输出](../../../structured-output/index.md)之外，这些 API 还提供了更强的控制力和精度。

::: info
目前，OpenAI 支持 [JSON Schema 语言格式的子集](https://developers.openai.com/api/docs/guides/structured-outputs#supported-schemas)。
:::

### 配置 {#_configuration}

Spring AI 允许您通过编程式使用 `OpenAiChatOptions` 构建器，或者通过应用程序属性来配置响应格式。

#### 使用 Chat Options 构建器 {#_using_the_chat_options_builder}

您可以使用 `OpenAiChatOptions` 构建器以编程方式设置响应格式，如下所示：

```java
String jsonSchema = """
        {
            "type": "object",
            "properties": {
                "steps": {
                    "type": "array",
                    "items": {
                        "type": "object",
                        "properties": {
                            "explanation": { "type": "string" },
                            "output": { "type": "string" }
                        },
                        "required": ["explanation", "output"],
                        "additionalProperties": false
                    }
                },
                "final_answer": { "type": "string" }
            },
            "required": ["steps", "final_answer"],
            "additionalProperties": false
        }
        """;

Prompt prompt = new Prompt("how can I solve 8x + 7 = -23",
        OpenAiChatOptions.builder()
            .model("gpt-5.4-mini")
            .responseFormat(ResponseFormat.builder()
                .type(ResponseFormat.Type.JSON_SCHEMA)
                .jsonSchema(jsonSchema)
                .build())
            .build());

ChatResponse response = openAiChatModel.call(prompt);
```

::: info
请遵循 OpenAI 的 [JSON Schema 语言子集](https://developers.openai.com/api/docs/guides/structured-outputs#supported-schemas)格式。
:::

#### 与 BeanOutputConverter 实用工具集成 {#_integrating_with_beanoutputconverter_utilities}

您可以利用现有的 [BeanOutputConverter](../../../structured-output/converters.md#_bean_output_converter) 实用工具从您的领域对象自动生成 JSON Schema，并在随后将结构化响应转换为特定于领域的实例：

::: code-group

```java [Java]
record MathReasoning(
    @JsonProperty(required = true, value = "steps") Steps steps,
    @JsonProperty(required = true, value = "final_answer") String finalAnswer) {

    record Steps(
        @JsonProperty(required = true, value = "items") Items[] items) {

        record Items(
            @JsonProperty(required = true, value = "explanation") String explanation,
            @JsonProperty(required = true, value = "output") String output) {
        }
    }
}

var outputConverter = new BeanOutputConverter<>(MathReasoning.class);

var jsonSchema = outputConverter.getJsonSchema();

Prompt prompt = new Prompt("how can I solve 8x + 7 = -23",
        OpenAiChatOptions.builder()
            .model("gpt-5.4-mini")
            .responseFormat(ResponseFormat.builder()
                .type(ResponseFormat.Type.JSON_SCHEMA)
                .jsonSchema(jsonSchema)
                .build())
            .build());

ChatResponse response = openAiChatModel.call(prompt);
String content = response.getResult().getOutput().getText();

MathReasoning mathReasoning = outputConverter.convert(content);
```

```kotlin [Kotlin]
data class MathReasoning(
	val steps: Steps,
	@get:JsonProperty(value = "final_answer") val finalAnswer: String) {

	data class Steps(val items: Array<Items>) {

		data class Items(
			val explanation: String,
			val output: String)
	}
}

val outputConverter = BeanOutputConverter(MathReasoning::class.java)

val jsonSchema = outputConverter.jsonSchema;

val prompt = Prompt("how can I solve 8x + 7 = -23",
	OpenAiChatOptions.builder()
		.model("gpt-5.4-mini")
		.responseFormat(ResponseFormat.builder()
			.type(ResponseFormat.Type.JSON_SCHEMA)
			.jsonSchema(jsonSchema)
			.build())
		.build())

val response = openAiChatModel.call(prompt)
val content = response.getResult().getOutput().getText()

val mathReasoning = outputConverter.convert(content)
```

:::

::: info
虽然这对于 JSON Schema 是可选的，但 OpenAI [要求必须有必需字段](https://developers.openai.com/api/docs/guides/structured-outputs#all-fields-must-be-required)以使结构化响应正常工作。
Kotlin 反射用于根据类型的为 null 性和形参的默认值推断哪些属性是必需的，因此在大多数用例中不需要 `@get:JsonProperty(required = true)`。
`@get:JsonProperty(value = "custom_name")` 对于自定义属性名称很有用。
请确保使用此 `@get:` 语法在相关的 getter 上生成注解，请参阅[相关文档](https://kotlinlang.org/docs/annotations.html#annotation-use-site-targets)。
:::

#### 通过应用程序属性配置 {#_configuring_via_application_properties}

或者，在使用 OpenAI 自动配置时，您可以通过以下应用程序属性配置所需的响应格式：

```application.properties
spring.ai.openai.api-key=YOUR_API_KEY
spring.ai.openai.chat.model=gpt-5.4-mini

spring.ai.openai.chat.response-format.type=JSON_SCHEMA
spring.ai.openai.chat.response-format.json-schema={"type":"object","properties":{"steps":{"type":"array","items":{"type":"object","properties":{"explanation":{"type":"string"},"output":{"type":"string"}},"required":["explanation","output"],"additionalProperties":false}},"final_answer":{"type":"string"}},"required":["steps","final_answer"],"additionalProperties":false}
spring.ai.openai.chat.response-format.strict=true
```

## 示例控制器 {#_sample_controller}

[创建](https://start.spring.io/)一个新的 Spring Boot 项目，并将 `spring-ai-starter-model-openai` 添加到您的 pom（或 gradle）依赖项中。

在 `src/main/resources` 目录下添加一个 `application.properties` 文件，以启用和配置 OpenAI chat 模型：

```application.properties
spring.ai.openai.api-key=YOUR_API_KEY
spring.ai.openai.chat.model=gpt-5.4-mini
```

::: tip
将 `api-key` 替换为您自己的 OpenAI 凭据。
:::

这将创建一个 `OpenAiChatModel` 实现，您可以将其注入到您的类中。
以下是使用 chat 模型进行文本生成的简单 `@RestController` 类示例。

```java
@RestController
public class ChatController {

    private final OpenAiChatModel chatModel;

    @Autowired
    public ChatController(OpenAiChatModel chatModel) {
        this.chatModel = chatModel;
    }

    @GetMapping("/ai/generate")
    public Map<String,String> generate(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        return Map.of("generation", this.chatModel.call(message));
    }

    @GetMapping("/ai/generateStream")
	public Flux<ChatResponse> generateStream(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        Prompt prompt = new Prompt(new UserMessage(message));
        return this.chatModel.stream(prompt);
    }
}
```

## 手动配置 {#_manual_configuration}

[OpenAiChatModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatModel.java) 实现了 `ChatModel` 和 `StreamingChatModel`，并使用官方 OpenAI Java SDK 连接到 OpenAI 服务。

将 `spring-ai-openai` 依赖项添加到您项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-openai</artifactId>
</dependency>
```

或者添加到您的 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-openai'
}
```

::: tip
请参阅[依赖项管理](../../../get-started/project-setup.md#dependency-management)部分，将 Spring AI BOM 添加到您的构建文件中。
:::

接下来，创建一个 `OpenAiChatModel` 并将其用于文本生成：

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder()
        .apiKey(System.getenv("OPENAI_API_KEY"))
        .model("gpt-5.4-mini")
        .maxCompletionTokens(200)
        .build())
    .build();

ChatResponse response = this.chatModel.call(
    new Prompt("Generate the names of 5 famous pirates."));

// 或者使用流式响应
Flux<ChatResponse> response = this.chatModel.stream(
    new Prompt("Generate the names of 5 famous pirates."));
```

`OpenAiChatOptions` 提供 chat 请求的配置信息。
`OpenAiChatOptions.Builder` 是用于 chat 配置的流畅 options 构建器。

## API 密钥管理 {#_api_key_management}

Spring AI 通过 `ApiKey` 接口及其实现提供灵活的 API 密钥管理。
默认实现 `SimpleApiKey` 适用于大多数用例，但您也可以针对更复杂的场景创建自定义实现。

### 默认配置 {#_default_configuration}

默认情况下，Spring Boot 自动配置将使用 `spring.ai.openai.api-key` 属性创建一个 API 密钥 bean：

```properties
spring.ai.openai.api-key=your-api-key-here
```

### 自定义 API 密钥配置 {#_custom_api_key_configuration}

您可以使用构建器模式创建带有自定义 `ApiKey` 实现的 `OpenAiChatModel` 实例：

```java
ApiKey customApiKey = new ApiKey() {
    @Override
    public String getValue() {
        // 检索 API 密钥的自定义逻辑
        return "your-api-key-here";
    }
};

// 使用自定义 API 密钥创建 chat 模型
OpenAiChatModel chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder()
        .apiKey(customApiKey.getValue())
        .build())
    .build();
// 使用自定义 chat 模型构建 ChatClient
ChatClient openAiChatClient = ChatClient.builder(chatModel).build();
```

这在您需要执行以下操作时非常有用：

- 从安全密钥库中检索 API 密钥
- 动态轮换 API 密钥
- 实现自定义 API 密钥选择逻辑

## 可观测性 {#_observability}

Spring AI 会针对每次 OpenAI 调用在两个层级发出 Micrometer 观测值（observation）：

- ***Chat 模型层。*** 一个 `gen_ai.client.operation` 观测包装了对 `OpenAiChatModel.call(…)` 或 `.stream(…)` 的每次调用，携带请求参数、响应元数据和 token 使用情况。
  有关标记 (tag) 和指标的完整集合，请参阅[可观测性参考](../../../observability/index.md)。
- ***HTTP 层。*** 一个 `okhttp.requests` 观测包装了对 OpenAI API 的每次 HTTP 尝试，携带 HTTP 方法、URI、状态码和异常标记。
  每个请求还在网络传输中将 `traceparent` 传播到任何下游服务（AI 网关、兼容 OpenAI 的推理服务器、代理）。

在带有 `spring-boot-starter-actuator` 和跟踪桥接器（`micrometer-tracing-bridge-otel` 或 `micrometer-tracing-bridge-brave`）的 Spring Boot 应用程序中，这两个层级都会自动装配——无需显式启用。
对于非 Boot 应用程序，请将 `ObservationRegistry` 传递给 `OpenAiChatModel.builder()`：

```java
OpenAiChatModel chatModel = OpenAiChatModel.builder()
    .options(...)
    .observationRegistry(observationRegistry)
    .build();
```

### 连接池指标（可选） {#_connection_pool_metrics_opt_in}

Spring AI 还可以将 OkHttp 连接池度量仪表（`okhttp.pool.connection.count`，带有 `state=active|idle` 和 `client.kind=sync|async`）绑定到应用程序的 `MeterRegistry`。
这些属于辅助遥测数据——对容量调优很有用，但并非跟踪或单请求延迟所必需——因此默认处于禁用状态。

要在 Spring Boot 应用程序中启用它们：

```properties
spring.ai.openai.chat.connection-pool-metrics-enabled=true
```

对于非 Boot 应用程序，请直接将 `MeterRegistry` 传递给构建器；只要提供了 registry，度量仪表就会绑定：

```java
OpenAiChatModel chatModel = OpenAiChatModel.builder()
    .options(...)
    .observationRegistry(observationRegistry)
    .meterRegistry(meterRegistry)
    .build();
```

### HTTP 分发器执行器（高级） {#_http_dispatcher_executor_advanced}

默认情况下，Spring AI 管理 OkHttp 分发器的执行器——一个平台线程的无界池，复现了 SDK 的默认行为。
对于具有高 HTTP 并发的工作负载，或者为了利用 Java 21+ 虚拟线程，您可以提供自己的 `ExecutorService`：

```java
OpenAiChatModel chatModel = OpenAiChatModel.builder()
    .options(...)
    .httpClientBuilderCustomizer(httpClient -> httpClient
        .dispatcherExecutorService(Executors.newVirtualThreadPerTaskExecutor()))
    .build();
```

同一个执行器同时支持同步和异步（流式）客户端。
当您提供自己的执行器时，您将对其生命周期负责——Spring AI 绝不会在其上调用 `shutdown()`。
如果省略，内部执行器将自动创建和清理。

::: warning
***流式 HTTP 观测未挂在 chat 模型观测之下***

对于同步调用，`okhttp.requests` span 正确嵌套在 `gen_ai.client.operation` span 下——完整的跟踪树按预期形成。

对于流式调用，`okhttp.requests` span 会触发并记录在注册表中，计时器会记录在 `MeterRegistry` 中，并且 `traceparent` 仍会在出站请求中传播——但该 span ***未***嵌套在 chat 模型 span 之下。
这是因为 OpenAI SDK 的异步流式实现会在调用 Spring AI 的 HTTP 客户端之前跳转到 `ForkJoinPool.commonPool()`，从而在该边界丢弃调用线程的观测上下文。
Spring AI 无法在其 HTTP 客户端包装器内恢复该上下文。

如果您需要在跟踪 UI 中将流式 HTTP span 与其父级 chat 模型 span 进行关联，请按主机为 `api.openai.com` 的 span 名称 `okhttp.requests` 进行筛选，并按 trace ID 或时间戳范围连接到对应的 `gen_ai.client.operation` span。
OpenAI Java SDK 正在上游推进对流式传输的内置父级关联支持。
:::

## 自定义 HTTP 客户端 {#_customizing_the_http_client}

Spring AI 在底层使用官方 `openai-java` SDK，并使用由 `SpringAiOpenAiHttpClient.Builder` 构建的自定义 OkHttp 客户端来配置其 HTTP 传输。
您可以通过公开一个或多个 `OpenAiHttpClientBuilderCustomizer` bean，在创建底层 `OkHttpClient` 之前拦截该构建器。
每个定制器都会接收每个 OpenAI 模型（chat、embedding、image、audio、moderation）所使用的相同构建器，因此自定义设置会统一应用。

```java
@FunctionalInterface
public interface OpenAiHttpClientBuilderCustomizer {
    void customize(SpringAiOpenAiHttpClient.Builder builder);
}
```

常见用例包括：

- 注册 OkHttp `Interceptor` 实例（身份验证、传播请求头、自定义日志记录）；
- 替换分发器 `ExecutorService`（例如，通过虚拟线程路由异步 I/O）；
- 配置代理、SSL、主机名验证或构建器公开的连接池大小。

当存在多个定制器时，它们会按照 `@Order` / `Ordered` 顺序在 Spring AI 自己的默认值之后应用，因此用户代码优先。

通过 `OpenAi*Model.Builder` 手动装配模型时也可以使用相同的钩子：

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder().model("gpt-4o").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```