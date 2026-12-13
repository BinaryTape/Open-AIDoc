# OpenAI Chat

Spring AI 支持来自 OpenAI 的各种 AI 语言模型。OpenAI 是 ChatGPT 背后的公司，凭借其创造的行业领先的文本生成模型和嵌入（embeddings），在激发人们对 AI 驱动的文本生成兴趣方面起到了至关重要的作用。

::: info
从 `2.0.0-M5` 版本开始，Spring AI 在底层对所有 OpenAI 模型均使用官方的 `openai-java` SDK。该过渡预计是无缝的，对于 OpenAI API 属性和构建器（builder）的现有用户而言不存在破坏性变更（breaking changes）。如果您发现任何问题，请在 [Spring AI GitHub Issues](https://github.com/spring-projects/spring-ai/issues) 上向我们报告。
:::

## 前提条件 {#_prerequisites}

您需要创建一个 OpenAI API 密钥以访问 ChatGPT 模型。

在 [OpenAI 注册页面](https://platform.openai.com/signup) 创建帐户，并在 [API Keys 页面](https://platform.openai.com/account/api-keys) 生成令牌。

Spring AI 项目定义了一个名为 `spring.ai.openai.api-key` 的配置属性，您应该将其设置为从 openai.com 获取的 `API Key` 的值。

您可以在 `application.properties` 文件中设置此配置属性：

```properties
spring.ai.openai.api-key=<your-openai-api-key>
```

为了在处理 API 密钥等敏感信息时增强安全性，您可以使用 Spring 表达式语言 (SpEL) 来引用自定义环境变量：

```yaml
# 在 application.yml 中
spring:
  ai:
    openai:
      api-key: ${OPENAI_API_KEY}
```

```bash
# 在您的环境或 .env 文件中
export OPENAI_API_KEY=<your-openai-api-key>
```

您还可以在应用程序代码中以编程方式设置此配置：

```java
// 从安全源或环境变量获取 API 密钥
String apiKey = System.getenv("OPENAI_API_KEY");
```

### 连接详情 {#_connection_details}

基础 URL 和 API 密钥通过类型为 `OpenAiConnectionDetails` 的 Spring Boot `ConnectionDetails` bean 解析。
默认情况下，该 bean 由 `spring.ai.openai.base-url` 和 `spring.ai.openai.api-key` 属性提供支持。
若要针对在容器中运行的 OpenAI 兼容模型服务器（例如通过 Testcontainers 或 Docker Compose）进行开发或测试，请声明您自己的指向该容器的 `OpenAiConnectionDetails` bean。它将取代这两个属性，而诸如 `spring.ai.openai.chat.base-url` 和 `spring.ai.openai.chat.api-key` 等模型级别的覆盖设置仍然具有优先权。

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

空的 API 密钥会禁用身份验证，这也是大多数本地 OpenAI 兼容服务器所期望的。

### 添加仓库和 BOM {#_add_repositories_and_bom}

Spring AI 工件已发布在 Maven Central 和 Spring Snapshot 仓库中。
请参阅[构件仓库](../../getting-started.md#artifact-repositories)部分，将这些仓库添加到您的构建系统中。

为了帮助进行依赖项管理，Spring AI 提供了一个 BOM（物料清单），以确保在整个项目中使用一致的 Spring AI 版本。请参阅[依赖项管理](../../getting-started.md#dependency-management)部分，将 Spring AI BOM 添加到您的构建系统中。

## 自动配置 {#_auto_configuration}

::: info
Spring AI 自动配置、Starter 模块的工件名称发生了重大变化。
有关更多信息，请参阅[升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

Spring AI 为 OpenAI Chat Client 提供了 Spring Boot 自动配置。
若要启用它，请将以下依赖项添加到项目的 Maven `pom.xml` 或 Gradle `build.gradle` 构建文件中：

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
请参阅[依赖项管理](../../getting-started.md#dependency-management)部分，将 Spring AI BOM 添加到您的构建文件中。
:::

### 聊天属性 {#_chat_properties}

#### 重试属性 {#_retry_properties}

前缀 `spring.ai.retry` 用作允许您为 OpenAI 聊天模型配置重试机制的属性前缀。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.retry.max-attempts | 最大重试次数。 | 10 |
| spring.ai.retry.backoff.initial-interval | 指数退避策略的初始休眠持续时间。 | 2 秒 |
| spring.ai.retry.backoff.multiplier | 退避间隔乘数。 | 5 |
| spring.ai.retry.backoff.max-interval | 最大退避持续时间。 | 3 分钟 |
| spring.ai.retry.on-client-errors | 如果为 false，则抛出 NonTransientAiException，并且不对 `4xx` 客户端错误码尝试重试 | false |
| spring.ai.retry.exclude-on-http-codes | 不应触发重试的 HTTP 状态代码列表（例如抛出 NonTransientAiException）。 | 空 |
| spring.ai.retry.on-http-codes | 应该触发重试的 HTTP 状态代码列表（例如抛出 TransientAiException）。 | 空 |

#### 连接属性 {#_connection_properties}

前缀 `spring.ai.openai` 用作允许您连接到 OpenAI 的属性前缀。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.openai.base-url | 要连接的 URL | [api.openai.com](https://api.openai.com) |
| spring.ai.openai.api-key | API 密钥 | - |
| spring.ai.openai.organization-id | （可选）您可以指定用于 API 请求的组织。 | - |
| spring.ai.openai.project-id | （可选）您可以指定用于 API 请求的项目。 | - |
| spring.ai.openai.timeout | OpenAI 客户端的请求超时时间。 | 60 秒 |
| spring.ai.openai.max-retries | OpenAI 客户端的最大重试次数。 | 3 |
| spring.ai.openai.proxy | OpenAI 客户端的代理设置。 | - |
| spring.ai.openai.custom-headers | 要添加到 OpenAI 客户端请求中的自定义 HTTP 标头。 | 空 |
| spring.ai.openai.connection-pool-metrics-enabled | 是否为底层的 OkHttp 客户端启用连接池指标。 | false |

::: tip
对于属于多个组织的用户（或通过其旧版用户 API 密钥访问其项目的用户），您可以选择性地指定用于 API 请求的组织和项目。
来自这些 API 请求的用量将计入指定组织和项目的用量中。
:::

#### User-Agent 标头 {#_user_agent_header}

Spring AI 会自动在向 OpenAI 发送的所有请求中附带 `User-Agent: spring-ai` 标头。
这有助于 OpenAI 识别源自 Spring AI 的请求，以用于分析和支持目的。
该标头是自动发送的，Spring AI 用户无需进行任何配置。

如果您是构建 OpenAI 兼容服务的 API 提供商，则可以通过从服务器的传入请求中读取 `User-Agent` HTTP 标头来跟踪 Spring AI 的使用情况。

#### 配置属性 {#_configuration_properties}

::: info
聊天自动配置的启用和禁用现在通过前缀为 `spring.ai.model.chat` 的顶级属性进行配置。

若要启用：spring.ai.model.chat=openai（默认启用）

若要禁用：spring.ai.model.chat=none（或任何不匹配 openai 的值）

进行此项更改是为了支持多模型的配置。
:::

前缀 `spring.ai.openai.chat` 是允许您为 OpenAI 配置聊天模型实现的属性前缀。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.openai.chat.enabled（已移除且不再有效） | 启用 OpenAI 聊天模型。 | true |
| spring.ai.model.chat | 启用 OpenAI 聊天模型。 | openai |
| spring.ai.openai.chat.base-url | 对 `spring.ai.openai.base-url` 属性的可选覆盖，用于提供特定于聊天的 URL。 | - |
| spring.ai.openai.chat.api-key | 对 `spring.ai.openai.api-key` 的可选覆盖，用于提供特定于聊天的 API 密钥。 | - |
| spring.ai.openai.chat.organization-id | （可选）您可以指定用于 API 请求的组织。 | - |
| spring.ai.openai.chat.project-id | （可选）您可以指定用于 API 请求的项目。 | - |
| spring.ai.openai.chat.model | 要使用的 OpenAI 聊天模型的名称。您可以在诸如 `gpt-5-mini`、`gpt-4o`、`gpt-4o-mini`、`gpt-4-turbo` 等模型之间进行选择。有关更多信息，请参阅[模型](https://platform.openai.com/docs/models)页面。 | `gpt-5-mini` |
| spring.ai.openai.chat.temperature | 要使用的采样温度，用于控制生成补全时表现出的创造力。较高的值将使输出更具随机性，而较低的值将使结果更加专注和确定。不建议在同一个补全请求中同时修改 `temperature` 和 `top_p`，因为这两个设置之间的相互作用难以预测。 | 0.8 |
| spring.ai.openai.chat.frequency-penalty | 介于 -2.0 和 2.0 之间的数值。正值会根据新 token 在迄今为止文本中出现的频率对其进行惩罚，从而降低模型逐字重复同一行内容的可能性。 | 0.0f |
| spring.ai.openai.chat.logit-bias | 修改指定 token 在补全中出现的可能性。 | - |
| spring.ai.openai.chat.max-tokens | 聊天补全中生成的最大 token 数量。输入 token 和生成 token 的总长度受模型上下文长度的限制。**用于非推理模型**（例如 gpt-4o、gpt-3.5-turbo）。**不能与推理模型一起使用**（例如 o1、o3、o4-mini 系列）。**与 maxCompletionTokens 互斥**——同时设置两者将导致 API 错误。 | - |
| spring.ai.openai.chat.max-completion-tokens | 为补全生成的 token 数量上限，包括可见的输出 token 和推理 token。**推理模型必需**（例如 o1、o3、o4-mini 系列）。**不能与非推理模型一起使用**（例如 gpt-4o、gpt-3.5-turbo）。**与 maxTokens 互斥**——同时设置两者将导致 API 错误。 | - |
| spring.ai.openai.chat.n | 为每个输入消息生成多少个聊天补全选项。请注意，您将根据所有选项中生成的 token 数量被计费。将 `n` 保持为 1 可以最大限度地降低成本。 | 1 |
| spring.ai.openai.chat.store | 是否存储此聊天补全请求的输出以便在我们的模型中使用 | false |
| spring.ai.openai.chat.metadata | 开发者定义的标签和值，用于在聊天补全仪表板中筛选补全结果 | 空 map |
| spring.ai.openai.chat.output-modalities | 您希望模型为此请求生成的输出类型。大多数模型都能够生成文本（这是默认设置）。`gpt-audio` 模型也可用于生成音频。若要请求该模型同时生成文本和音频响应，可以使用：`text`、`audio`。不支持流式传输。 | - |
| spring.ai.openai.chat.output-audio | 音频生成的音频参数。当通过 `output-modalities`: `audio` 请求音频输出时为必填项。需要 `gpt-audio` 模型，并且不支持流式补全。 | - |
| spring.ai.openai.chat.presence-penalty | 介于 -2.0 和 2.0 之间的数值。正值会根据新 token 是否已在迄今为止的文本中出现对其进行惩罚，从而增加模型讨论新主题的可能性。 | - |
| spring.ai.openai.chat.response-format.type | 兼容 `GPT-4o`、`GPT-4o mini`、`GPT-4 Turbo` 以及所有比 `gpt-3.5-turbo-1106` 更新的 `GPT-3.5 Turbo` 模型。`JSON_OBJECT` 类型启用 JSON 模式，保证模型生成的消息是有效的 JSON。`JSON_SCHEMA` 类型启用[结构化输出](https://platform.openai.com/docs/guides/structured-outputs)，保证模型符合您提供的 JSON schema。JSON_SCHEMA 类型还需要同时设置 `responseFormat.schema` 属性。 | - |
| spring.ai.openai.chat.response-format.name | 响应格式 schema 名称。仅适用于 `responseFormat.type=JSON_SCHEMA` | custom_schema |
| spring.ai.openai.chat.response-format.schema | 响应格式 JSON schema。仅适用于 `responseFormat.type=JSON_SCHEMA` | - |
| spring.ai.openai.chat.response-format.strict | 响应格式 JSON schema 遵守严格程度。仅适用于 `responseFormat.type=JSON_SCHEMA` | - |
| spring.ai.openai.chat.seed | 此功能处于 Beta 阶段。如果指定，我们的系统将尽最大努力进行确定性采样，使得具有相同种子和参数的重复请求应返回相同的结果。 | - |
| spring.ai.openai.chat.stop | 最多 4 个序列，API 将在遇到这些序列时停止生成后续 token。 | - |
| spring.ai.openai.chat.top-p | 温度采样的替代方案，称为核采样（nucleus sampling），其中模型会考虑具有 `top_p` 概率质量的 token 的结果。因此 0.1 意味着仅考虑构成前 10% 概率质量的 token。我们通常建议修改此项或 `temperature`，但不要同时修改两者。 | - |
| spring.ai.openai.chat.tools | 模型可以调用的工具列表。目前，仅支持将函数作为工具。使用此属性可提供模型可能为其生成 JSON 输入的函数列表。 | - |
| spring.ai.openai.chat.tool-choice | 控制模型调用哪个（如果有）函数。`none` 表示模型不会调用函数，而是生成一条消息。`auto` 表示模型可以在生成消息或调用函数之间进行选择。通过 `{"type: "function", "function": {"name": "my_function"}}` 指定特定函数会强制模型调用该函数。当不存在函数时，`none` 是默认值。如果存在函数，`auto` 是默认值。 | - |
| spring.ai.openai.chat.user | 代表您的最终用户的唯一标识符，有助于 OpenAI 监控和检测滥用行为。 | - |
| spring.ai.openai.chat.stream-usage | （仅限流式传输）设置为添加一个包含整个请求的 token 使用统计信息的额外区块（chunk）。此区块的 `choices` 字段是一个空数组，所有其他区块也将包含一个使用情况字段，但值为 null。 | false |
| spring.ai.openai.chat.parallel-tool-calls | 是否在工具使用期间启用[并行函数调用](https://platform.openai.com/docs/guides/function-calling/parallel-function-calling)。 | true |
| spring.ai.openai.chat.reasoning-effort | 控制支持该功能的模型的推理投入程度（reasoning effort）。该值将转发给 OpenAI Chat Completions API；请仅使用所选模型支持的值。对于在启用推理时不支持函数工具的模型，请将其设置为 `none` 或使用兼容的 API/模型组合。 | - |
| spring.ai.openai.chat.prompt-cache-key | OpenAI 用于优化相似请求的缓存命中率的缓存键。可改善延迟并降低成本。出于缓存目的取代了已弃用的 `user` 字段。[了解详情](https://platform.openai.com/docs/guides/prompt-caching)。 | - |
| spring.ai.openai.chat.safety-identifier | 一个稳定的标识符，用于帮助 OpenAI 检测违反使用政策的用户。应为哈希值（例如，哈希后的用户名或电子邮件）。出于安全跟踪目的取代了已弃用的 `user` 字段。[了解详情](https://platform.openai.com/docs/guides/safety-best-practices#safety-identifiers)。 | - |
| spring.ai.openai.chat.http-headers | 要添加到聊天补全请求中的可选 HTTP 标头。若要覆盖 `api-key`，您需要使用 `Authorization` 标头键，并且必须在键值前加上 `Bearer` 前缀。 | - |
| spring.ai.openai.chat.tool-callbacks | 要向 ChatModel 注册的工具回调。 | - |
| spring.ai.openai.chat.service-tier | 指定用于为请求提供服务的[处理类型](https://platform.openai.com/docs/api-reference/responses/create#responses_create-service_tier)。 | - |
| spring.ai.openai.chat.extra-body | 包含在请求中的额外参数。接受展平到 JSON 请求顶层的任何键值对。旨在与支持标准 OpenAI API 之外的参数的 OpenAI 兼容服务器（vLLM、Ollama 等）一起使用。官方 OpenAI API 会以 400 错误拒绝未知参数。有关详细信息，请参阅[在 OpenAI 兼容服务器上使用额外参数](#openai-compatible-servers)。 | - |
| spring.ai.openai.chat.replay-reasoning-content | 上一条助手消息的推理内容是否作为下一个请求的 `reasoning_content` 属性发送回去。诸如 DeepSeek 思考模式之类的 OpenAI 兼容推理端点需要该属性，如果缺少该属性则会拒绝请求，而 Groq 等其他端点则会拒绝该属性本身。对于后者，请设置为 `false`。默认在存在时进行重放。 | - |

::: info
当使用公开了 OpenAI 兼容 API 的本地 Docker Model Runner 时，如果服务器需要，您可能需要在基础 URL 后面附加 `/v1`。
例如：使用 `spring.ai.openai.chat.base-url=http://localhost:12434/engines/v1` 代替 `http://localhost:12434/engines`。
:::

::: info
当使用 GPT-5 模型（例如 `gpt-5`、`gpt-5-mini` 和 `gpt-5-nano`）时，不支持 `temperature` 参数。
这些模型针对推理进行了优化，不使用温度。
指定温度值将导致错误。
相比之下，诸如 `gpt-5-chat` 之类的对话模型确实支持 `temperature` 参数。
:::

::: info
您可以为 `ChatModel` 和 `EmbeddingModel` 实现覆盖通用的 `spring.ai.openai.base-url` 和 `spring.ai.openai.api-key`。
如果设置了 `spring.ai.openai.chat.base-url` 和 `spring.ai.openai.chat.api-key` 属性，它们将优先于通用属性。
如果您想为不同的模型和不同的模型端点使用不同的 OpenAI 帐户，这将非常有用。
:::

::: tip
所有以 `spring.ai.openai.chat` 为前缀的属性都可以在运行时通过向 `Prompt` 调用添加特定于请求的[运行时选项](#chat-options)来覆盖。
:::

### Token 限制参数：特定于模型的用法 {#_token_limit_parameters_model_specific_usage}

OpenAI 提供了两个用于控制 token 生成限制的互斥参数：

| 参数 | 使用场景 | 兼容模型 |
| --- | --- | --- |
| `maxTokens` | 非推理模型 | gpt-4o, gpt-4o-mini, gpt-4-turbo, gpt-3.5-turbo |
| `maxCompletionTokens` | 推理模型 | o1, o1-mini, o1-preview, o3, o4-mini 系列 |

::: warning
这些参数是***互斥的***。同时设置两者将导致来自 OpenAI 的 API 错误。
:::

#### 用法示例 {#_usage_examples}

***针对非推理模型（gpt-4o, gpt-3.5-turbo）：***

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Explain quantum computing in simple terms.",
        OpenAiChatOptions.builder()
            .model("gpt-4o")
            .maxTokens(150)  // 对于非推理模型使用 maxTokens
        .build()
    ));
```

***针对推理模型（o1, o3 系列）：***

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Solve this complex math problem step by step: ...",
        OpenAiChatOptions.builder()
            .model("o1-preview")
            .maxCompletionTokens(1000)  // 对于推理模型使用 maxCompletionTokens
        .build()
    ));
```

***构建器模式校验：***
OpenAI ChatOptions 构建器采用“后设置先生效（last-set-wins）”策略自动强制互斥：

```java
// 这将自动清除 maxTokens 并使用 maxCompletionTokens
OpenAiChatOptions options = OpenAiChatOptions.builder()
    .maxTokens(100)           // 先设置
    .maxCompletionTokens(200) // 这会清除 maxTokens 并记录一条警告
    .build();

// 结果：maxTokens = null, maxCompletionTokens = 200
```

## 运行时选项 {#chat-options}

[OpenAiChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatOptions.java) 类提供了模型配置，例如要使用的模型、温度、频率惩罚等。

在启动时，可以使用 `OpenAiChatModel(api, options)` 构造函数或 `spring.ai.openai.chat.*` 属性配置默认选项。

在运行时，您可以通过向 `Prompt` 调用添加特定于请求的新选项来覆盖默认选项。
例如，为特定请求覆盖默认模型和温度：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the names of 5 famous pirates.",
        OpenAiChatOptions.builder()
            .model("gpt-4o")
            .temperature(0.4)
        .build()
    ));
```

::: tip
除了特定于模型的 [OpenAiChatOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatOptions.java) 之外，您还可以使用通过 [ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java) 创建的可移植 [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) 实例。
:::

## 速率限制元数据 {#_rate_limit_metadata}

OpenAI 在[速率限制响应标头](https://developers.openai.com/api/docs/guides/rate-limits/#rate-limits-in-headers)中报告您当前的请求和 token 预算。
Spring AI 通过标准的 `ChatResponseMetadata#getRateLimit()` 访问器公开它们，该访问器返回从这些标头填充的 `OpenAiRateLimit`。

```java
ChatResponse response = chatModel.call(prompt);

RateLimit rateLimit = response.getMetadata().getRateLimit();
rateLimit.getRequestsLimit();      // 总请求上限
rateLimit.getRequestsRemaining();  // 当前窗口剩余请求数
rateLimit.getRequestsReset();      // 距离请求窗口重置的时间

rateLimit.getTokensLimit();        // 总 token 上限
rateLimit.getTokensRemaining();    // 当前窗口剩余 token 数
rateLimit.getTokensReset();        // 距离 token 窗口重置的时间
```

如果响应中未携带速率限制标头，则 `getRateLimit()` 将返回一个 `EmptyRateLimit` 实例。

::: info
速率限制元数据仅在 `call(Prompt)` 上填充。
在 `stream(Prompt)` 上读取它需要 SDK 的阻塞式流式响应，这将在整个流期间占用一个工作线程，因此 `stream(Prompt)` 报告的是 `EmptyRateLimit`。
:::

## 工具调用 {#_tool_calling}

`OpenAiChatModel` 支持工具调用。模型可以请求执行工具，但本身不运行工具——由 Spring AI 处理执行。

对于大多数应用程序，请使用带有自动注册的 `ToolCallingAdvisor` 的 `ChatClient`——请参阅[工具调用](../tools.md)。对于由您自己驱动循环的低级控制，请参阅 [ChatModel 工具调用](../tools/chatmodel-tool-calling.md)。

## 多模态 {#_multimodal}

多模态是指模型同时理解和处理来自各种来源（包括文本、图像、音频和其他数据格式）信息的能力。
OpenAI 支持文本、视觉和音频输入模态。

### 视觉 {#_vision}

提供视觉多模态支持的 OpenAI 模型包括 `gpt-4`、`gpt-4o` 和 `gpt-4o-mini`。
有关更多信息，请参阅[视觉](https://platform.openai.com/docs/guides/vision)指南。

OpenAI [User Message API](https://platform.openai.com/docs/api-reference/chat/create#chat-create-messages) 可以将 base64 编码的图像或图像 URL 列表与消息结合在一起。
Spring AI 的 [Message](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/messages/Message.java) 接口通过引入 [Media](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-commons/src/main/java/org/springframework/ai/content/Media.java) 类型来支持多模态 AI 模型。
该类型包含有关消息中媒体附件的数据和详细信息，利用 Spring 的 `org.springframework.util.MimeType` 和 `org.springframework.core.io.Resource` 来获取原始媒体数据。

下面是摘自 [OpenAiChatModelIT.java](https://github.com/spring-projects/spring-ai/blob/c9a3e66f90187ce7eae7eb78c462ec622685de6c/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/OpenAiChatModelIT.java#L293) 的代码示例，展示了使用 `gpt-4o` 模型将用户文本与图像进行融合。

```java
var imageResource = new ClassPathResource("/multimodal.test.png");

var userMessage = new UserMessage("Explain what do you see on this picture?",
        new Media(MimeTypeUtils.IMAGE_PNG, this.imageResource));

ChatResponse response = chatModel.call(new Prompt(this.userMessage,
        OpenAiChatOptions.builder().model("gpt-4o").build()));
```

用户消息的内容部分会按照其[消息部分](../chatmodel.md#message-parts)的顺序发送，因此文本和图像可以交错。
使用 `UserMessage.builder().part(TextPart.of("Look at ")).part(MediaPart.of(image)).part(TextPart.of("this."))` 构建的消息在到达模型时将呈现为文本、图像、文本。
使用构造函数或 `text(…)` 和 `media(…)` 设置方法构建的消息将保持先文本后媒体的顺序。

::: tip
自 2024 年 6 月 17 日起，GPT_4_VISION_PREVIEW 将仅继续向该模型的现有用户开放。如果您不是现有用户，请使用 GPT_4_O 或 GPT_4_TURBO 模型。更多详细信息请见[此处](https://platform.openai.com/docs/deprecations/2024-06-06-gpt-4-32k-and-vision-preview-models)。
:::

或者使用 `gpt-4o` 模型的等效图像 URL 形式：

```java
var userMessage = new UserMessage("Explain what do you see on this picture?",
        new Media(MimeTypeUtils.IMAGE_PNG,
                URI.create("https://docs.spring.io/spring-ai/reference/_images/multimodal.test.png")));

ChatResponse response = chatModel.call(new Prompt(this.userMessage,
        OpenAiChatOptions.builder().model("gpt-4o").build()));
```

::: tip
您也可以传递多张图像。
:::

该示例显示模型接收 `multimodal.test.png` 图像作为输入：

![Multimodal Test Image](/spring-ai/multimodal.test.png)

连同文本消息“Explain what do you see on this picture?”，并生成如下响应：

```text
This is an image of a fruit bowl with a simple design. The bowl is made of metal with curved wire edges that
create an open structure, allowing the fruit to be visible from all angles. Inside the bowl, there are two
yellow bananas resting on top of what appears to be a red apple. The bananas are slightly overripe, as
indicated by the brown spots on their peels. The bowl has a metal ring at the top, likely to serve as a handle
for carrying. The bowl is placed on a flat surface with a neutral-colored background that provides a clear
view of the fruit inside.
```

### 音频 {#_audio}

提供输入音频多模态支持的 OpenAI 模型包括 `gpt-audio`。
有关更多信息，请参阅[音频](https://platform.openai.com/docs/guides/audio)指南。

OpenAI [User Message API](https://platform.openai.com/docs/api-reference/chat/create#chat-create-messages) 可以将 base64 编码的音频文件列表与消息结合在一起。
Spring AI 的 [Message](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/messages/Message.java) 接口通过引入 [Media](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-commons/src/main/java/org/springframework/ai/content/Media.java) 类型来支持多模态 AI 模型。
该类型包含有关消息中媒体附件的数据和详细信息，利用 Spring 的 `org.springframework.util.MimeType` 和 `org.springframework.core.io.Resource` 来获取原始媒体数据。
目前，OpenAI 仅支持以下媒体类型：`audio/mp3` 和 `audio/wav`。

下面是摘自 [OpenAiChatModelIT.java](https://github.com/spring-projects/spring-ai/blob/c9a3e66f90187ce7eae7eb78c462ec622685de6c/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/OpenAiChatModelIT.java#L442) 的代码示例，展示了使用 `gpt-audio` 模型将用户文本与音频文件进行融合。

```java
var audioResource = new ClassPathResource("speech1.mp3");

var userMessage = new UserMessage("What is this recording about?",
        List.of(new Media(MimeTypeUtils.parseMimeType("audio/mp3"), audioResource)));

ChatResponse response = chatModel.call(new Prompt(List.of(userMessage),
        OpenAiChatOptions.builder().model("gpt-audio").build()));
```

::: tip
您也可以传递多个音频文件。
:::

### 输出音频 {#_output_audio}

提供输入音频多模态支持的 OpenAI 模型包括 `gpt-audio`。
有关更多信息，请参阅[音频](https://platform.openai.com/docs/guides/audio)指南。

OpenAI [Assistant Message API](https://platform.openai.com/docs/api-reference/chat/create#chat-create-messages) 可以包含带有消息的 base64 编码音频文件列表。
Spring AI 的 [Message](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/messages/Message.java) 接口通过引入 [Media](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-commons/src/main/java/org/springframework/ai/content/Media.java) 类型来支持多模态 AI 模型。
该类型包含有关消息中媒体附件的数据和详细信息，利用 Spring 的 `org.springframework.util.MimeType` 和 `org.springframework.core.io.Resource` 来获取原始媒体数据。
目前，OpenAI 仅支持以下音频类型：`audio/mp3` 和 `audio/wav`。

下面是一个代码示例，展示了使用 `gpt-audio` 模型响应用户文本以及音频字节数组：

```java
var userMessage = new UserMessage("Tell me joke about Spring Framework");

ChatResponse response = chatModel.call(new Prompt(List.of(userMessage),
        OpenAiChatOptions.builder()
            .outputModalities(List.of("text", "audio"))
            .outputAudio(new AudioParameters(Voice.ALLOY, AudioResponseFormat.WAV))
            .build()));

String text = response.getResult().getOutput().getText(); // 音频转录

byte[] waveAudio = response.getResult().getOutput().getMedia().get(0).getDataAsByteArray(); // 音频数据
```

您必须在 `OpenAiChatOptions` 中指定 `audio` 模态才能生成音频输出。
`AudioParameters` 类为音频输出提供声音（voice）和音频格式。

## 消息部分 {#message-parts}

响应中的每个选项（choice）都是一个 `Generation`，其 `AssistantMessage` 将该选项保存为有序的[消息部分](../chatmodel.md#message-parts)：

| Chat Completions 字段 | 消息部分 |
| --- | --- |
| `reasoning_content` 或 `reasoning`（仅限 OpenAI 兼容服务器） | 包含推理文本且无有效负载（payload）的 `ReasoningPart` |
| `content` | `TextPart` |
| `function` 工具调用 | `ToolCallPart`；工具调用的额外字段（如果有）为其 `OpaquePayload`（请参阅 [OpenAI 兼容提供商的工具调用附加属性](#tool-call-additional-properties)） |
| `audio` | `MediaPart` |

这些部分遵循以下顺序：推理、文本、工具调用、音频。
没有内容的选项没有 `TextPart`，但 `getText()` 仍然像往常一样返回一个空字符串。

当助手消息被发送回时，其各个部分会被折叠成单条 Chat Completions 消息，因为该 API 无法交错这些部分：

- 文本部分合并为 `content`；
- 推理部分合并为 `reasoning_content`，除非其他提供商对其中某些部分进行了签名（例如 Anthropic 思考过程），在这种情况下不会发送任何推理，或者关闭了重放（请参阅[在多轮对话中重放推理内容](#replay-reasoning-content)）；
- `ToolCallPart` 变为 `tool_calls`，并恢复其额外字段；
- 媒体和任何其他部分均不会被发送。

::: info
没有有效负载的推理部分可重放到任何提供商，因此当历史记录重放到 `OpenAiChatModel` 时，另一个聊天模型在没有签名的情况下生成的推理将作为 `reasoning_content` 发送。
例如，在兼容 Responses 的服务器后面的开放权重模型（如 `gpt-oss`）返回的 `OpenAiResponsesChatModel` 轮次的推理文本，其推理项不携带加密内容。
如果您定位的目标服务器拒绝该字段，请将 `replayReasoningContent` 设置为 `false`（请参阅[在多轮对话中重放推理内容](#replay-reasoning-content)）。
:::

流式传输时，每个区块的推理增量和文本增量都是带有合成索引的部分片段，以便 `MessageAggregator` 重新构建一个 `ReasoningPart` 和一个 `TextPart`。
在工具调用进行流式传输时，其每个实参增量都会立即作为局部的 `ToolCallPart` 到达，这仅用于显示，并非完整的工具调用（请参阅[流式传输工具调用实参](../tools.md#streaming-tool-call-arguments)）。
一旦模型完成其工具调用，另一个区块将把它们作为完整的 `ToolCallPart` 携带，其索引与它们的增量相同，并且 `getToolCalls()` 仅返回这些完整的对象。

## 结构化输出 {#_structured_outputs}

OpenAI 提供了自定义的[结构化输出](https://platform.openai.com/docs/guides/structured-outputs) API，以确保您的模型生成的响应严格符合您提供的 `JSON Schema`。
除了 Spring AI 现有的与模型无关的[结构化输出](../structured-output.md)之外，这些 API 还提供了更强的控制力和精度。

::: info
目前，OpenAI 支持 [JSON Schema 语言的子集](https://platform.openai.com/docs/guides/structured-outputs/supported-schemas)格式。
:::

### 配置 {#_configuration}

Spring AI 允许您通过编程方式使用 `OpenAiChatOptions` 构建器或通过应用程序属性来配置所需的响应格式。

#### 使用聊天选项构建器 {#_using_the_chat_options_builder}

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
            .model(ChatModel.GPT_4_O_MINI)
            .responseFormat(new ResponseFormat(ResponseFormat.Type.JSON_SCHEMA, this.jsonSchema))
            .build());

ChatResponse response = this.openAiChatModel.call(this.prompt);
```

::: info
请遵循 OpenAI [JSON Schema 语言的子集](https://platform.openai.com/docs/guides/structured-outputs/supported-schemas)格式。
:::

#### 与 BeanOutputConverter 实用程序集成 {#_integrating_with_beanoutputconverter_utilities}

您可以利用现有的 [BeanOutputConverter](../structured-output/converters.md#_bean_output_converter) 实用程序从领域对象自动生成 JSON Schema，并随后将结构化响应转换为特定于领域的实例：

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

var jsonSchema = this.outputConverter.getJsonSchema();

Prompt prompt = new Prompt("how can I solve 8x + 7 = -23",
        OpenAiChatOptions.builder()
            .model(ChatModel.GPT_4_O_MINI)
            .responseFormat(new ResponseFormat(ResponseFormat.Type.JSON_SCHEMA, this.jsonSchema))
            .build());

ChatResponse response = this.openAiChatModel.call(this.prompt);
String content = this.response.getResult().getOutput().getText();

MathReasoning mathReasoning = this.outputConverter.convert(this.content);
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
		.model(ChatModel.GPT_4_O_MINI)
		.responseFormat(ResponseFormat(ResponseFormat.Type.JSON_SCHEMA, jsonSchema))
		.build())

val response = openAiChatModel.call(prompt)
val content = response.getResult().getOutput().getText()

val mathReasoning = outputConverter.convert(content)
```

:::

::: info
尽管这对于 JSON Schema 是可选的，但 OpenAI [强制要求](https://platform.openai.com/docs/guides/structured-outputs/all-fields-must-be-required#all-fields-must-be-required)指定必填字段，以使结构化响应正常工作。Kotlin 反射用于根据类型的为 null 性和形参的默认值推断哪些属性是必填的，因此在大多数用例中不需要 `@get:JsonProperty(required = true)`。`@get:JsonProperty(value = "custom_name")` 可用于自定义属性名称。请确保使用这种 `@get:` 语法在相关的 getter 上生成注解，请参阅[相关文档](https://kotlinlang.org/docs/annotations.html#annotation-use-site-targets)。
:::

#### 通过应用程序属性进行配置 {#_configuring_via_application_properties}

或者，在使用 OpenAI 自动配置时，您可以通过以下应用程序属性配置所需的响应格式：

```application.properties
spring.ai.openai.api-key=YOUR_API_KEY
spring.ai.openai.chat.model=gpt-4o-mini

spring.ai.openai.chat.response-format.type=JSON_SCHEMA
spring.ai.openai.chat.response-format.name=MySchemaName
spring.ai.openai.chat.response-format.schema={"type":"object","properties":{"steps":{"type":"array","items":{"type":"object","properties":{"explanation":{"type":"string"},"output":{"type":"string"}},"required":["explanation","output"],"additionalProperties":false}},"final_answer":{"type":"string"}},"required":["steps","final_answer"],"additionalProperties":false}
spring.ai.openai.chat.response-format.strict=true
```

## 示例控制器 {#_sample_controller}

[创建](https://start.spring.io/)一个新的 Spring Boot 项目并将 `spring-ai-starter-model-openai` 添加到您的 pom（或 gradle）依赖项中。

在 `src/main/resources` 目录下添加一个 `application.properties` 文件以启用并配置 OpenAI 聊天模型：

```application.properties
spring.ai.openai.api-key=YOUR_API_KEY
spring.ai.openai.chat.model=gpt-4o
spring.ai.openai.chat.temperature=0.7
```

::: tip
将 `api-key` 替换为您的 OpenAI 凭据。
:::

这将创建一个 `OpenAiChatModel` 实现，您可以将其注入到您的类中。
以下是使用聊天模型进行文本生成的简单 `@RestController` 类的示例。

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

[OpenAiChatModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatModel.java) 实现了 `ChatModel` 和 `StreamingChatModel`，并使用[低级 API](#low-level-api) 连接到 OpenAI 服务。

将 `spring-ai-openai` 依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-openai</artifactId>
</dependency>
```

或添加到您的 Gradle `build.gradle` 构建文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-openai'
}
```

::: tip
请参阅[依赖项管理](../../getting-started.md#dependency-management)部分，将 Spring AI BOM 添加到您的构建文件中。
:::

接下来，创建一个 `OpenAiChatModel` 并将其用于文本生成：

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder()
        .apiKey(System.getenv("OPENAI_API_KEY"))
        .model("gpt-4o-mini")
        .temperature(0.4)
        .maxTokens(200)
        .build())
    .build();

ChatResponse response = this.chatModel.call(
    new Prompt("Generate the names of 5 famous pirates."));

// 或者使用流式响应
Flux<ChatResponse> response = this.chatModel.stream(
    new Prompt("Generate the names of 5 famous pirates."));
```

`OpenAiChatOptions` 提供聊天请求的配置信息。
`OpenAiChatOptions.Builder` 是用于聊天配置的流畅选项构建器。

## API 密钥管理 {#_api_key_management}

Spring AI 通过 `ApiKey` 接口及其实现提供灵活的 API 密钥管理。默认实现 `SimpleApiKey` 适用于大多数使用场景，但您也可以针对更复杂的场景创建自定义实现。

### 默认配置 {#_default_configuration}

默认情况下，Spring Boot 自动配置将使用 `spring.ai.openai.api-key` 属性创建一个 API 密钥 bean：

```properties
spring.ai.openai.api-key=your-api-key-here
```

### 自定义 API 密钥配置 {#_custom_api_key_configuration}

您可以使用构建器模式创建带有您自己的 `ApiKey` 实现的 `OpenAiChatModel` 自定义实例：

```java
ApiKey customApiKey = new ApiKey() {
    @Override
    public String getValue() {
        // 获取 API 密钥的自定义逻辑
        return "your-api-key-here";
    }
};

// 使用自定义 API 密钥创建聊天模型
OpenAiChatModel chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder()
        .apiKey(customApiKey.getValue())
        .build())
    .build();
// 使用自定义聊天模型构建 ChatClient
ChatClient openAiChatClient = ChatClient.builder(chatModel).build();
```

这在您需要执行以下操作时很有用：

- 从安全的密钥库中检索 API 密钥
- 动态轮换 API 密钥
- 实现自定义的 API 密钥选择逻辑

## 可观测性 {#_observability}

对于每次 OpenAI 调用，Spring AI 会在两个层级发出 Micrometer 观测数据：

- ***聊天模型层。*** 一个 `gen_ai.client.operation` 观测项包装了对 `OpenAiChatModel.call(…)` 或 `.stream(…)` 的每次调用，携带请求参数、响应元数据和 token 使用情况。有关完整的标签和指标集，请参阅[可观测性参考](../../observability/index.md)。
- ***HTTP 层。*** 一个 `okhttp.requests` 观测项包装了对 OpenAI API 的每次 HTTP 尝试，携带 HTTP 方法、URI、状态代码和异常标签。每个请求还会在连线上向任何下游服务（AI 网关、兼容 OpenAI 的推理服务器、代理）传播 `traceparent`。

在带有 `spring-boot-starter-actuator` 和跟踪桥接器（`micrometer-tracing-bridge-otel` 或 `micrometer-tracing-bridge-brave`）的 Spring Boot 应用程序中，这两个层都会自动连线——无需额外显式启用。
对于非 Boot 应用程序，请将 `ObservationRegistry` 传递给 `OpenAiChatModel.builder()`：

```java
OpenAiChatModel chatModel = OpenAiChatModel.builder()
    .options(...)
    .observationRegistry(observationRegistry)
    .build();
```

### 连接池指标（可选启用） {#_connection_pool_metrics_opt_in}

Spring AI 还可以将 OkHttp 连接池仪表量（带 `state=active|idle` 和 `client.kind=sync|async` 的 `okhttp.pool.connection.count`）绑定到应用程序的 `MeterRegistry`。
这些属于辅助遥测数据——对容量调优很有用，但跟踪或单次请求延迟并不需要——因此它们默认处于禁用状态。

若要在 Spring Boot 应用程序中启用它们：

```properties
spring.ai.openai.chat.connection-pool-metrics-enabled=true
```

对于非 Boot 应用程序，直接将 `MeterRegistry` 传递给构建器；只要提供了注册表，仪表量就会绑定：

```java
OpenAiChatModel chatModel = OpenAiChatModel.builder()
    .options(...)
    .observationRegistry(observationRegistry)
    .meterRegistry(meterRegistry)
    .build();
```

### HTTP 调度器执行程序（高级） {#_http_dispatcher_executor_advanced}

默认情况下，Spring AI 管理 OkHttp 调度器的执行程序——这是一个由平台线程组成的无界池，复现了 SDK 的原生行为。
对于具有高 HTTP 并发的工作负载，或者为了利用 Java 21+ 虚拟线程的优势，您可以提供自己的 `ExecutorService`：

```java
OpenAiChatModel chatModel = OpenAiChatModel.builder()
    .options(...)
    .dispatcherExecutor(Executors.newVirtualThreadPerTaskExecutor())
    .build();
```

同一个执行程序同时支持同步和异步（流式）客户端。
当您提供自己的执行程序时，您需要负责管理其生命周期——Spring AI 永远不会对其调用 `shutdown()`。
如果省略，内部执行程序会自动创建和清理。

::: warning
***流式 HTTP 观测项不会以聊天模型观测项作为父级***

对于同步调用，`okhttp.requests` span 会正确嵌套在 `gen_ai.client.operation` span 下——完整的跟踪树如期形成。

对于流式调用，`okhttp.requests` span 会被触发并记录在注册表中，计时器会记录在 `MeterRegistry` 中，并且 `traceparent` 仍会在出站请求上传播——但该 span ***不会***嵌套在聊天模型 span 下。
这是因为 OpenAI SDK 的异步流式实现会在调用 Spring AI 的 HTTP 客户端之前跳转到 `ForkJoinPool.commonPool()`，从而在此边界处丢失调用线程的观测上下文。
Spring AI 无法在其 HTTP 客户端包装器内恢复该上下文。

如果您需要在跟踪 UI 中将流式 HTTP span 与其父聊天模型 span 相关联，请按带有主机 `api.openai.com` 的 span 名称 `okhttp.requests` 进行筛选，并通过跟踪 ID 或时间戳范围连接到对应的 `gen_ai.client.operation` span。
用于流式传输的内置父链接正在上游 OpenAI Java SDK 中推进解决。
:::

## 自定义 HTTP 客户端 {#_customizing_the_http_client}

Spring AI 在底层使用官方的 `openai-java` SDK，并通过由 `SpringAiOpenAiHttpClient.Builder` 构建的自定义 OkHttp 客户端来配置其 HTTP 传输。
在创建底层的 `OkHttpClient` 之前，您可以通过公开一个或多个 `OpenAiHttpClientBuilderCustomizer` bean 来拦截该构建器。
每个自定义程序都会接收每个 OpenAI 模型（聊天、嵌入、图像、音频、审查）所使用的相同构建器，因此自定义设置会统一应用。

```java
@FunctionalInterface
public interface OpenAiHttpClientBuilderCustomizer {
    void customize(SpringAiOpenAiHttpClient.Builder builder);
}
```

典型用例包括：

- 注册 OkHttp `Interceptor` 实例（身份验证、传播标头、自定义日志记录）；
- 替换调度程序 `ExecutorService`（例如，通过虚拟线程路由异步 I/O）；
- 配置构建器公开的代理、SSL、主机名验证或连接池大小。

当存在多个自定义程序时，它们会按照 `@Order` / `Ordered` 顺序在 Spring AI 自身的默认设置之后应用，因此用户代码优先。

通过 `OpenAi*Model.Builder` 手动组装模型时，也可以使用相同的钩子：

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder().model("gpt-4o").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```

## 在 OpenAI 兼容服务器上使用额外参数 {#openai-compatible-servers}

诸如 vLLM、Ollama 等 OpenAI 兼容的推理服务器通常支持 OpenAI 标准 API 中定义之外的附加参数。
例如，这些服务器可能接受官方 OpenAI API 无法识别的诸如 `top_k`、`repetition_penalty` 或其他采样控制等参数。

`extraBody` 选项允许您向这些服务器传递任意参数。
在 `extraBody` 中提供的任何键值对都将包含在 JSON 请求的顶层，使您在使用 Spring AI 的 OpenAI 客户端的同时，能够利用服务器特定的功能。

::: warning
`extraBody` 参数适用于 OpenAI 兼容服务器，而非官方 OpenAI API。
官方 OpenAI API 采用严格的验证机制，如果遇到无法识别的字段，将返回 HTTP 400 错误（`"Unknown parameter: 'extra_body'"`）。

如果您正在与官方 OpenAI API 通信，则***绝不***应该填充 `extraBody` 参数。

另请注意，`extraBody` Map 在序列化期间会被有意展平到 JSON 请求的顶层。因此设置 `extraBody(Map.of("custom_flag", true))` 会在 JSON 有效负载的根部产生 `{"custom_flag": true}`，这与官方 SDK 的行为一致。
:::

### 通过属性配置 {#_configuration_with_properties}

您可以使用 Spring Boot 属性配置额外参数。
`spring.ai.openai.chat.extra-body` 下的每个属性都会成为请求中的顶层参数：

```properties
spring.ai.openai.base-url=http://localhost:8000
spring.ai.openai.chat.model=meta-llama/Llama-3-8B-Instruct
spring.ai.openai.chat.temperature=0.7
spring.ai.openai.chat.extra-body.top_k=50
spring.ai.openai.chat.extra-body.repetition_penalty=1.1
```

此配置将生成类似如下的 JSON 请求：

```json
{
  "model": "meta-llama/Llama-3-8B-Instruct",
  "temperature": 0.7,
  "top_k": 50,
  "repetition_penalty": 1.1,
  "messages": [...]
}
```

### 使用构建器进行运行时配置 {#_runtime_configuration_with_builder}

您还可以在运行时使用选项构建器指定额外参数：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Tell me a creative story",
        OpenAiChatOptions.builder()
            .model("meta-llama/Llama-3-8B-Instruct")
            .temperature(0.7)
            .extraBody(Map.of(
                "top_k", 50,
                "repetition_penalty", 1.1,
                "frequency_penalty", 0.5
            ))
            .build()
    ));
```

### 示例：vLLM 服务器 {#_example_vllm_server}

在使用 Llama 模型运行 vLLM 时，您可能希望使用特定于 vLLM 的采样参数：

```properties
spring.ai.openai.base-url=http://localhost:8000
spring.ai.openai.chat.model=meta-llama/Llama-3-70B-Instruct
spring.ai.openai.chat.extra-body.top_k=40
spring.ai.openai.chat.extra-body.top_p=0.95
spring.ai.openai.chat.extra-body.repetition_penalty=1.05
spring.ai.openai.chat.extra-body.min_p=0.05
```

有关支持的采样参数的完整列表，请参阅 [vLLM 文档](https://docs.vllm.ai/en/latest/)。

### 示例：Ollama 服务器 {#_example_ollama_server}

通过 OpenAI 兼容端点使用 Ollama 时，您可以传递特定于 Ollama 的参数：

```java
OpenAiChatOptions options = OpenAiChatOptions.builder()
    .model("llama3.2")
    .extraBody(Map.of(
        "num_predict", 100,
        "top_k", 40,
        "repeat_penalty", 1.1
    ))
    .build();

ChatResponse response = chatModel.call(new Prompt("Generate text", options));
```

请查阅 [Ollama API 文档](https://github.com/ollama/ollama/blob/main/docs/api.md)获取可用参数。

::: info
`extraBody` 参数接受任何 `Map<String, Object>`，允许您传递目标服务器支持的任何参数。
Spring AI 不会验证这些参数——它们直接传递给服务器。
该设计为处理各种不同的 OpenAI 兼容实现提供了最大的灵活性。
:::

### 来自推理模型的推理内容 {#_reasoning_content_from_reasoning_models}

某些支持推理模型的 OpenAI 兼容服务器（例如 DeepSeek R1、带有推理解析器的 vLLM）会在其 API 响应中通过 `reasoning_content` 字段公开模型的内部思维链。
该字段包含模型用于得出其最终答案的逐步推理过程。

Spring AI 将此字段映射到 `AssistantMessage` 的 `ReasoningPart`，可通过 `getReasoning()` 访问。
相同的文本也会写入 `AssistantMessage` 元数据的 `reasoningContent` 键中。
该元数据键已被弃用，并将在将来的版本中删除；新代码应该读取 parts。

::: warning
***关于 `reasoning_content` 可用性的重要区别：***

- ***OpenAI 兼容服务器***（DeepSeek, vLLM）：在 Chat Completions API 响应中公开 `reasoning_content` ✅
- ***官方 OpenAI 模型***（GPT-5, o1, o3）：在 Chat Completions API 响应中***不***公开推理文本 ❌

官方 OpenAI 推理模型在使用 Chat Completions API 时隐藏了思维链内容。
它们仅在用量统计中公开 `reasoning_tokens` 计数。
若要从官方 OpenAI 模型获取推理摘要，请通过 [`OpenAiResponsesChatModel`](./openai-responses-chat.md) 使用 OpenAI 的 Responses API。
该端点也是在 GPT-5.4 及更高版本上唯一支持推理与工具调用结合使用的端点。

***回退行为：***当服务器未提供 `reasoning_content` 时（例如官方 OpenAI Chat Completions），`getReasoning()` 为空，且已弃用的 `reasoningContent` 元数据字段为空字符串。
:::

#### 访问推理内容 {#_accessing_reasoning_content}

使用兼容的服务器时，您可以从消息部分访问推理内容。

***直接使用 ChatModel：***

```java
// 配置为使用 DeepSeek R1 或带有推理模型的 vLLM
ChatResponse response = chatModel.call(
    new Prompt("Which number is larger: 9.11 or 9.8?")
);

// 获取助手消息
AssistantMessage message = response.getResult().getOutput();

// 从 parts 中访问推理内容
for (ReasoningPart reasoning : message.getReasoning()) {
    System.out.println("Model's reasoning process:");
    System.out.println(reasoning.text());
}

// 最终答案位于普通文本中
System.out.println("\nFinal answer:");
System.out.println(message.getText());
```

***使用 ChatClient：***

```java
ChatClient chatClient = ChatClient.create(chatModel);

String result = chatClient.prompt()
    .user("Which number is larger: 9.11 or 9.8?")
    .call()
    .chatResponse()
    .getResult()
    .getOutput()
    .getText();

// 要使用 ChatClient 访问推理内容，请获取完整响应
ChatResponse response = chatClient.prompt()
    .user("Which number is larger: 9.11 or 9.8?")
    .call()
    .chatResponse();

AssistantMessage message = response.getResult().getOutput();
List<ReasoningPart> reasoning = message.getReasoning();
```

当助手消息作为后续请求的历史记录的一部分时，其推理部分将作为 `reasoning_content` 发送回去，DeepSeek 在思考模式下的助手工具调用消息中需要该内容。

#### 流式传输推理内容 {#_streaming_reasoning_content}

在流式传输时，每个区块都会将其推理增量作为部分 `ReasoningPart` 携带，并将其文本增量作为部分 `TextPart` 携带，因此您可以在它们到达时进行累加：

```java
Flux<ChatResponse> responseFlux = chatModel.stream(
    new Prompt("Solve this logic puzzle...")
);

StringBuilder reasoning = new StringBuilder();
StringBuilder answer = new StringBuilder();

responseFlux.subscribe(chunk -> {
    AssistantMessage message = chunk.getResult().getOutput();

    // 累加推理增量
    for (ReasoningPart part : message.getReasoning()) {
        reasoning.append(part.text());
    }

    // 累加最终答案
    answer.append(message.getText());
});
```

由 `ChatClient` 或 `MessageAggregator` 生成的聚合响应包含完整的 `ReasoningPart`，后跟完整的 `TextPart`。

::: info
流式区块中已弃用的 `reasoningContent` 元数据键保存的是迄今为止累积的推理内容，而不是增量，因此不得对其进行累加。
它保留一个版本，以便让后生效的元数据聚合仍然产生完整的文本。
:::

#### 示例：DeepSeek R1 {#_example_deepseek_r1}

DeepSeek R1 是一个公开其内部推理过程的推理模型：

```properties
spring.ai.openai.api-key=${DEEPSEEK_API_KEY}
spring.ai.openai.base-url=https://api.deepseek.com
spring.ai.openai.chat.model=deepseek-reasoner
```

当您向 DeepSeek R1 发出请求时，响应将包含推理内容（模型的思考过程）和最终答案。

有关推理模型的更多详细信息，请参阅 [DeepSeek API 文档](https://api-docs.deepseek.com/guides/reasoning_model)。

#### 示例：带有推理解析器的 vLLM {#_example_vllm_with_reasoning_parser}

vLLM 在配置了推理解析器后支持推理模型：

```bash
vllm serve deepseek-ai/DeepSeek-R1-Distill-Qwen-1.5B \
    --enable-reasoning \
    --reasoning-parser deepseek_r1
```

```properties
spring.ai.openai.base-url=http://localhost:8000
spring.ai.openai.chat.model=deepseek-ai/DeepSeek-R1-Distill-Qwen-1.5B
```

有关支持的推理模型和解析器，请参阅 [vLLM 推理输出文档](https://docs.vllm.ai/en/latest/features/reasoning_outputs.html)。

::: info
`reasoning_content` 的可用性完全取决于您使用的推理服务器。
并非所有 OpenAI 兼容的服务器都会公开推理内容，即使使用的是具备推理功能的模型也是如此。
请务必参考您的服务器的 API 文档以了解响应中提供了哪些字段。
:::

#### 在多轮对话中重放推理内容 {#replay-reasoning-content}

当后续请求中包含带有推理内容的助手消息时，Spring AI 会将该推理作为下一个请求的 `reasoning_content` 属性进行重放（有关重放哪些推理部分，请参阅[消息部分](#message-parts)）。
某些 OpenAI 兼容的推理端点（例如 DeepSeek 的思考模式）需要该属性，如果缺少该属性则会返回 HTTP 400。
而其他端点（例如 Groq）则完全拒绝该属性。

您可以使用 `spring.ai.openai.chat.replay-reasoning-content`（或 `OpenAiChatOptions.replayReasoningContent`）控制此行为。
未设置时（默认），只要存在该内容就会进行重放。
设置为 `false` 可抑制重放：

```properties
# 禁用推理内容重放（例如针对 Groq）
spring.ai.openai.chat.replay-reasoning-content=false
```

或者通过选项针对单个请求进行设置：

```java
OpenAiChatOptions options = OpenAiChatOptions.builder()
    .replayReasoningContent(false)
    .build();

ChatResponse response = chatModel.call(new Prompt(messages, options));
```

### OpenAI 兼容提供商的工具调用附加属性 {#tool-call-additional-properties}

某些 OpenAI 兼容的提供商会在其响应中的工具调用对象上附加额外字段。
一个常见的例子是 Google Gemini 的 OpenAI 兼容端点，该端点返回多轮工具调用所需的 `thought_signature` 字段：

```json
{
  "tool_calls": [
    {
      "id": "call_1",
      "type": "function",
      "function": { "name": "get_weather", "arguments": "{\"location\":\"Seoul\"}" },
      "extra_content": { "google": { "thought_signature": "..." } }
    }
  ]
}
```

如果后续请求中不存在这些提供商特定的字段，某些模型会拒绝工具调用历史记录。

Spring AI 会自动捕获提供商响应中工具调用对象上存在的任何额外字段，并在后续请求中包含助手消息时逐字重放它们。
无需进行任何配置——该行为对于阻塞和流式流程都是透明的。

这些额外字段作为 JSON 对象字符串存储在相应 `ToolCallPart` 的 `OpaquePayload` 中，其提供商为 `OpenAiChatModel.CHAT_COMPLETIONS_PROVIDER`，类型为 `OpenAiChatModel.PAYLOAD_TOOL_CALL_ADDITIONAL_PROPERTIES`，因此它们与消息部分一起保留：

```java
AssistantMessage message = response.getResult().getOutput();
for (MessagePart part : message.getParts()) {
    if (part instanceof ToolCallPart toolCallPart && toolCallPart.payload() != null
            && OpenAiChatModel.CHAT_COMPLETIONS_PROVIDER.equals(toolCallPart.payload().provider())) {
        String extraFields = toolCallPart.payload().data(); // {"extra_content":{"google":{...}}}
    }
}
```

在一个版本内，它们还会被写入 `openai.tool_calls.additional_properties` 消息元数据键中（从工具调用 ID 到相同 JSON 字符串的映射）。
该键已被弃用：在重放时会优先使用 part 有效负载，并且仅在工具调用部分缺少该有效负载时（例如从早期版本写入的聊天记忆中恢复的部分）才读取元数据映射。

::: info
这仅适用于工具调用对象本身的额外字段。
嵌套的 `function` 对象内部的额外字段不会被保留。
:::