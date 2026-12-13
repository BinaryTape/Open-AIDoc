# Google GenAI Chat

[Google GenAI API](https://ai.google.dev/gemini-api/docs) 允许开发者通过 Gemini Developer API 或 Vertex AI，使用 Google 的 Gemini 模型构建生成式 AI 应用程序。
Google GenAI API 支持多模态提示词作为输入，并输出文本或代码。
多模态模型能够处理来自多种模态的信息，包括图像、视频和文本。例如，你可以向模型发送一张饼干盘子的照片，并让它为你提供制作这些饼干的配方。

Gemini 是由 Google DeepMind 开发的专为多模态用例设计的生成式 AI 模型家族。Gemini API 允许你访问[各种模型](https://ai.google.dev/gemini-api/docs/models)，如 Gemini Flash-Lite、Gemini Flash 或 Gemini Pro。

该实现提供了两种身份验证模式：

- ***Gemini Developer API***：使用 API 密钥进行快速原型设计与开发
- ***Vertex AI***：使用 Google Cloud 凭据进行具备企业级功能的生产部署

[Gemini API 参考](https://ai.google.dev/api)

## 先决条件 {#_prerequisites}

选择以下身份验证方法之一：

### 选项 1：Gemini Developer API（API 密钥） {#_option_1_gemini_developer_api_api_key}

- 从 [Google AI Studio](https://aistudio.google.com/app/apikey) 获取 API 密钥
- 将该 API 密钥设置为环境变量或配置在你的应用程序属性中

### 选项 2：Vertex AI (Google Cloud) {#_option_2_vertex_ai_google_cloud}

- 安装适用于你操作系统的 [gcloud](https://cloud.google.com/sdk/docs/install) CLI。
- 运行以下命令进行身份验证。
  将 `PROJECT_ID` 替换为你的 Google Cloud 项目 ID，将 `ACCOUNT` 替换为你的 Google Cloud 用户名。

```
gcloud config set project <PROJECT_ID> &&
gcloud auth application-default login <ACCOUNT>
```

## 自动配置 {#_auto_configuration}

::: info
Spring AI 的自动配置以及 starter 模块的构件名称发生了重大变化。
有关更多信息，请参阅[升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)。
:::

Spring AI 为 Google GenAI Chat Client 提供了 Spring Boot 自动配置。
要启用它，请将以下依赖项添加到项目的 Maven `pom.xml` 或 Gradle `build.gradle` 构建文件中：

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-google-genai</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-google-genai'
}
```

:::

::: tip
请参阅[依赖管理](../../getting-started.md#dependency-management)小节，将 Spring AI BOM 添加到你的构建文件中。
:::

### Chat 属性 {#_chat_properties}

::: info
现在通过前缀为 `spring.ai.model.chat` 的顶层属性来启用和禁用 chat 自动配置。

若要启用：`spring.ai.model.chat=google-genai`（默认已启用）

若要禁用：`spring.ai.model.chat=none`（或任何不匹配 `google-genai` 的值）

此项变更旨在支持多模型的配置。
:::

#### 连接属性 {#_connection_properties}

前缀 `spring.ai.google.genai` 用作连接到 Google GenAI 的属性前缀。

| 属性 | 说明 | 默认值 |
| --- | --- | --- |
| spring.ai.model.chat | 启用 Chat Model 客户端 | google-genai |
| spring.ai.google.genai.api-key | Gemini Developer API 的 API 密钥。提供后，客户端将使用 Gemini Developer API 而不是 Vertex AI。 | - |
| spring.ai.google.genai.project-id | Google Cloud Platform 项目 ID（Vertex AI 模式下必需） | - |
| spring.ai.google.genai.location | Google Cloud 区域（Vertex AI 模式下必需） | - |
| spring.ai.google.genai.credentials-uri | 指向 Google Cloud 凭据的 URI。提供后，将用于创建 `GoogleCredentials` 实例以进行身份验证。 | - |

#### Chat Model 属性 {#_chat_model_properties}

前缀 `spring.ai.google.genai.chat` 是用于配置 Google GenAI Chat 的 chat 模型实现的前缀。

| 属性 | 说明 | 默认值 |
| --- | --- | --- |
| spring.ai.google.genai.chat.model | 要使用的受支持 [Google GenAI Chat 模型](https://ai.google.dev/gemini-api/docs/models)，包括 `gemini-2.5-flash`、`gemini-2.5-flash-lite`、`gemini-2.5-pro`、`gemini-3.1-pro-preview`、`gemini-3.1-flash-lite` 以及 `gemini-3.5-flash`。 | gemini-2.5-flash |
| spring.ai.google.genai.chat.response-mime-type | 生成的候选文本的输出响应 MIME 类型。 | `text/plain`：（默认）文本输出，或 `application/json`：JSON 响应。 |
| spring.ai.google.genai.chat.google-search-retrieval | 使用 Google 搜索 Grounding 功能 | `true` 或 `false`，默认为 `false`。 |
| spring.ai.google.genai.chat.include-server-side-tool-invocations | 为 true 时，API 响应会在响应元数据中包含服务端工具调用和响应（例如 Google 搜索调用），从而可以观测服务端的工具使用情况。仅受 Gemini Developer API (MLDev) 支持，不支持 Vertex AI。请参阅[服务端工具调用](#server-side-tool-invocations)。 | `false` |
| spring.ai.google.genai.chat.temperature | 控制输出的随机性。取值范围为 [0.0, 1.0]（包含两端）。接近 1.0 的值会产生更多样化的响应，而接近 0.0 的值通常会产生较少意料之外的响应。 | - |
| spring.ai.google.genai.chat.top-k | 采样时考虑的最大 token 数量。生成模型结合使用 Top-k 和核采样（nucleus sampling）。Top-k 采样考虑最有可能的 topK 个 token 集合。 | - |
| spring.ai.google.genai.chat.top-p | 采样时考虑的最大累积 token 概率。生成模型结合使用 Top-k 和核采样。核采样考虑概率之和至少为 topP 的最小 token 集合。 | - |
| spring.ai.google.genai.chat.candidate-count | 返回的生成响应消息数量。此值必须在 [1, 8] 之间（包含两端）。默认为 1。 | 1 |
| spring.ai.google.genai.chat.max-output-tokens | 生成的最大 token 数。 | - |
| spring.ai.google.genai.chat.frequency-penalty | 用于减少重复的频率惩罚。 | - |
| spring.ai.google.genai.chat.presence-penalty | 用于减少重复的存在惩罚。 | - |
| spring.ai.google.genai.chat.thinking-budget | 思考过程的思考预算。请参阅[思考配置](#thinking-config)。 | - |
| spring.ai.google.genai.chat.thinking-level | 模型应生成的思考 token 级别。有效值：`LOW`、`HIGH`、`THINKING_LEVEL_UNSPECIFIED`。请参阅[思考配置](#thinking-config)。 | - |
| spring.ai.google.genai.chat.include-thoughts | 为函数调用启用思考签名。对于 Gemini 3 Pro 而言为***必需***项，以避免在工具调用循环期间出现验证错误。请参阅[思考签名](#thought-signatures)。 | false |
| spring.ai.google.genai.chat.tool-callbacks | 要向 ChatModel 注册的工具回调。 | - |
| spring.ai.google.genai.chat.safety-settings | 用于控制安全过滤器的安全设置列表，如 [Google GenAI 安全设置](https://ai.google.dev/gemini-api/docs/safety-settings)中所定义。每个安全设置均可包含方法、阈值和类别。 | - |
| spring.ai.google.genai.chat.cached-content-name | 用于此请求的缓存内容名称。与 `use-cached-content=true` 一同设置时，缓存内容将用作上下文。请参阅[缓存内容](#cached-content)。 | - |
| spring.ai.google.genai.chat.use-cached-content | 是否使用缓存内容（如果可用）。当为 true 且设置了 `cached-content-name` 时，系统将使用该缓存内容。 | false |
| spring.ai.google.genai.chat.auto-cache-threshold | 自动缓存超过此 token 阈值的提示词。设置后，大于该值的提示词将被自动缓存以供重用。设为 null 可禁用自动缓存。 | - |
| spring.ai.google.genai.chat.auto-cache-ttl | 自动缓存内容的生存时间（Duration），采用 ISO-8601 格式（例如 `PT1H` 表示 1 小时）。在启用自动缓存时使用。 | PT1H |
| spring.ai.google.genai.chat.enable-cached-content | 启用用于管理缓存内容的 `GoogleGenAiCachedContentService` bean。 | true |
| spring.ai.google.genai.chat.service-tier | 用于请求的服务层级。有效值：`STANDARD`、`PRIORITY`、`FLEX`。 | - |
| spring.ai.google.genai.chat.tool-choice.mode | 控制在提供工具时模型如何选择函数。有效值：`AUTO`（模型自行决定）、`ANY`（始终调用函数）、`VALIDATED`（函数调用或自然语言）、`NONE`（不进行函数调用）。请参阅[工具选择](#tool-choice)。 | - |
| spring.ai.google.genai.chat.tool-choice.allowed-function-names | 模型可以调用的函数名称列表（以逗号分隔）。仅在 `tool-choice.mode` 为 `ANY` 或 `VALIDATED` 时生效；对于其他模式将被忽略。 | - |

::: tip
所有前缀为 `spring.ai.google.genai.chat` 的属性都可以在运行时通过向 `Prompt` 调用添加特定于请求的[运行时选项](#chat-options)进行重写。
:::

## 运行时选项 {#chat-options}

[GoogleGenAiChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-google-genai/src/main/java/org/springframework/ai/google/genai/GoogleGenAiChatOptions.java) 提供了模型配置，例如 temperature、topK 等。

在启动时，可以使用 `GoogleGenAiChatModel(client, options)` 构造函数或 `spring.ai.google.genai.chat.*` 属性来配置默认选项。

在运行时，你可以通过向 `Prompt` 调用添加特定于请求的新选项来重写默认选项。
例如，为特定请求重写默认的 temperature：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the names of 5 famous pirates.",
        GoogleGenAiChatOptions.builder()
            .temperature(0.4)
        .build()
    ));
```

::: tip
除了特定于模型的 `GoogleGenAiChatOptions` 之外，你还可以使用通用的 [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) 实例，该实例可通过 [ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java) 创建。
:::

## 工具调用 {#_tool_calling}

`GoogleGenAiChatModel` 支持工具调用。模型可以请求执行工具，但本身不运行工具——由 Spring AI 负责处理执行。

对于大多数应用程序，请将 `ChatClient` 与自动注册的 `ToolCallingAdvisor` 结合使用——请参阅[工具调用](../tools.md)。如果需要由你自己控制循环的底层控制，请参阅 [ChatModel 工具调用](../tools/chatmodel-tool-calling.md)。

有关 Google 的内置工具（搜索、地图、URL 上下文）以及如何将它们与客户端函数调用结合使用，请参阅下方的[服务端工具调用](#server-side-tool-invocations)。

### 工具选择 {#tool-choice}

`GoogleGenAiChatOptions.ToolChoice` 配置在提供工具时模型如何选择函数。
它映射到 Google GenAI 的 [FunctionCallingConfig](https://ai.google.dev/api/generate-content#v1beta.FunctionCallingConfig)。

| 模式 | 行为 |
| --- | --- |
| `AUTO` | 模型自行决定是调用函数还是返回自然语言响应（默认行为）。 |
| `ANY` | 模型始终预测函数调用。设置 `allowedFunctionNames` 时，调用将仅限于这些函数。 |
| `VALIDATED` | 模型可以调用函数或返回自然语言响应。设置 `allowedFunctionNames` 时，调用将仅限于这些函数。 |
| `NONE` | 模型不调用任何函数，并返回自然语言响应。 |

::: info
`allowedFunctionNames` 仅在模式为 `ANY` 或 `VALIDATED` 时生效，对于 `AUTO` 和 `NONE` 将被静默忽略。
:::

#### 编程式配置 {#_programmatic_configuration}

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "What is the weather in Paris?",
        GoogleGenAiChatOptions.builder()
            .toolChoice(new GoogleGenAiChatOptions.ToolChoice(
                GoogleGenAiChatOptions.ToolChoice.Mode.ANY,
                List.of("get_weather")))
            .build()
    ));
```

要在不限制特定函数的情况下应用某种模式：

```java
GoogleGenAiChatOptions.builder()
    .toolChoice(new GoogleGenAiChatOptions.ToolChoice(
        GoogleGenAiChatOptions.ToolChoice.Mode.NONE, null))
    .build();
```

#### 基于属性的配置 {#_property_based_configuration}

```application.properties
# 强制模型始终调用函数
spring.ai.google.genai.chat.tool-choice.mode=ANY

# （可选）限制为特定函数（仅在模式为 ANY 或 VALIDATED 时生效）
spring.ai.google.genai.chat.tool-choice.allowed-function-names=get_weather,get_forecast
```

或使用 YAML：

```yaml
spring:
  ai:
    google:
      genai:
        chat:
          tool-choice:
            mode: ANY
            allowed-function-names:
              - get_weather
              - get_forecast
```

## 服务端工具调用 {#server-side-tool-invocations}

当通过 `googleSearchRetrieval(true)` 启用 Google 搜索或其他服务端工具时，模型将在服务端执行这些工具。默认情况下，这些调用对客户端是不可见的——你只能看到最终的文本响应。设置 `includeServerSideToolInvocations(true)` 会使 API 将服务端的工具调用和响应包含在响应内容中，从而让你能够观察到模型搜索了什么内容以及收到了哪些结果。

::: warning
此功能仅在 ***Gemini Developer API***（MLDev / API 密钥身份验证）中受支持。在 Vertex AI 上***不受支持***。
:::

### 配置 {#_configuration}

通过应用程序属性启用：

```application.properties
spring.ai.google.genai.chat.google-search-retrieval=true
spring.ai.google.genai.chat.include-server-side-tool-invocations=true
```

或在运行时以编程方式启用：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "What are the latest developments in quantum computing?",
        GoogleGenAiChatOptions.builder()
            .model("gemini-2.0-flash")
            .googleSearchRetrieval(true)
            .includeServerSideToolInvocations(true)
            .build()
    ));
```

### 访问服务端工具调用元数据 {#_accessing_server_side_tool_invocation_metadata}

启用后，可以在响应消息元数据的 `serverSideToolInvocations` 键下获取服务端工具调用：

```java
ChatResponse response = chatModel.call(prompt);

Map<String, Object> metadata = response.getResult().getOutput().getMetadata();

@SuppressWarnings("unchecked")
List<Map<String, Object>> invocations =
    (List<Map<String, Object>>) metadata.get("serverSideToolInvocations");

if (invocations != null) {
    for (Map<String, Object> invocation : invocations) {
        String type = (String) invocation.get("type");       // "toolCall" 或 "toolResponse"
        String id = (String) invocation.get("id");            // 唯一的调用 ID
        String toolType = (String) invocation.get("toolType"); // 例如 "GOOGLE_SEARCH_WEB"

        if ("toolCall".equals(type)) {
            Map<String, Object> args = (Map<String, Object>) invocation.get("args");
            // 检查模型搜索了什么
        } else if ("toolResponse".equals(type)) {
            Map<String, Object> responseData = (Map<String, Object>) invocation.get("response");
            // 检查模型收到了哪些搜索结果
        }
    }
}
```

列表中的每个条目包含：

| 字段 | 说明 |
| --- | --- |
| `type` | `"toolCall"`（模型的调用请求）或 `"toolResponse"`（服务端的结果） |
| `id` | 将 `toolCall` 链接到其对应 `toolResponse` 的唯一标识符 |
| `toolType` | 服务端工具的类型（例如 `GOOGLE_SEARCH_WEB`、`GOOGLE_SEARCH_IMAGE`、`URL_CONTEXT`、`GOOGLE_MAPS`） |
| `args` | （仅限 toolCall）传递给工具的实参 |
| `response` | （仅限 toolResponse）工具返回的结果 |

### 与客户端工具调用结合 {#_combined_with_client_side_tool_calling}

服务端工具调用可与客户端工具调用协同工作。你可以在同一个请求中同时启用 Google 搜索（服务端）和自定义工具（客户端）：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "What's the weather in San Francisco? Also search for the latest news about the city.",
        GoogleGenAiChatOptions.builder()
            .model("gemini-2.0-flash")
            .googleSearchRetrieval(true)
            .includeServerSideToolInvocations(true)
            .toolCallbacks(List.of(
                FunctionToolCallback.builder("get_current_weather", new WeatherService())
                    .description("Get the current weather in a given location")
                    .inputType(WeatherRequest.class)
                    .build()))
            .build()
    ));

// 响应包含：
// - 来自客户端函数调用的天气数据（在本地执行）
// - 在元数据中可见的 Google 搜索调用（在服务端执行）
```

::: info
服务端工具调用仅供观察——客户端并不执行它们。它们在元数据中独立于客户端函数调用呈现，以避免干扰工具执行循环。
:::

服务端工具调用和响应部分还会按顺序保留在消息各部分中，作为提供商为 `google`、种类为 `toolCall` 或 `toolResponse` 的 `UnknownPart`，并将 Gemini 部分保存为原始 JSON。
它们绝不是客户端工具调用，因此 `ToolCallingAdvisor` 不会尝试执行它们。
当 assistant 消息被发回给 Gemini 时（例如在工具调用循环的下一轮中），它们会与其思考签名一起逐字重放。

## 思考配置 {#thinking-config}

Gemini 模型支持“思考”功能，允许模型在生成响应之前执行更深层次的推理。这通过 `ThinkingConfig` 进行控制，其中包括三个相关选项：`thinkingBudget`、`thinkingLevel` 和 `includeThoughts`。

### 思考级别 {#_thinking_level}

`thinkingLevel` 选项控制模型生成的推理 token 的深度。这适用于支持思考的模型（例如 Gemini 3 Pro Preview）。

| 值 | 说明 |
| --- | --- |
| `THINKING_LEVEL_UNSPECIFIED` | 模型使用其默认行为。 |
| `MINIMAL` | 对于大多数查询，匹配“不思考”设置。将延迟降至最低。 |
| `LOW` | 低度思考。极少的推理 token。 |
| `MEDIUM` | 适合大多数任务的平衡思考。 |
| `HIGH` | 深度思考。用于需要深入分析和逐步推理的复杂问题。 |

#### 通过属性配置 {#_configuration_via_properties}

```application.properties
spring.ai.google.genai.chat.model=gemini-3.1-pro-preview
spring.ai.google.genai.chat.thinking-level=HIGH
```

#### 编程式配置 {#_programmatic_configuration_2}

```java
import org.springframework.ai.google.genai.common.GoogleGenAiThinkingLevel;

ChatResponse response = chatModel.call(
    new Prompt(
        "Explain the theory of relativity in simple terms.",
        GoogleGenAiChatOptions.builder()
            .model("gemini-3.1-pro-preview")
            .thinkingLevel(GoogleGenAiThinkingLevel.HIGH)
            .build()
    ));
```

### 思考预算 {#_thinking_budget}

`thinkingBudget` 选项为思考过程设置 token 预算：

- ***正值***：用于思考的最大 token 数（例如 `8192`）
- ***零（`0`）***：完全禁用思考
- ***未设置***：模型根据查询复杂度自动决定

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Solve this complex math problem step by step.",
        GoogleGenAiChatOptions.builder()
            .model("gemini-2.5-pro")
            .thinkingBudget(8192)
            .build()
    ));
```

### 选项兼容性 {#_option_compatibility}

::: warning
***`thinkingLevel` 和 `thinkingBudget` 是互斥的。*** 你不能在同一个请求中同时使用两者——否则将导致 API 错误。

- 针对 ***Gemini 3.x*** 模型使用 `thinkingLevel`。Gemini 3 Pro 仅支持 `LOW` 和 `HIGH`；Gemini 3 Flash 模型支持所有级别（`MINIMAL`、`LOW`、`MEDIUM`、`HIGH`）。
- 针对 ***Gemini 2.5*** 系列模型使用 `thinkingBudget`（token 数量）。
:::

你可以将 `includeThoughts` 与 `thinkingLevel` 或 `thinkingBudget` 结合使用（但不能同时使用后两者）：

```java
// 针对 Gemini 3.x（例如 Pro）：使用 thinkingLevel + includeThoughts
ChatResponse response = chatModel.call(
    new Prompt(
        "Analyze this complex scenario.",
        GoogleGenAiChatOptions.builder()
            .model("gemini-3.1-pro-preview")
            .thinkingLevel(GoogleGenAiThinkingLevel.HIGH)
            .includeThoughts(true)
            .build()
    ));

// 针对 Gemini 2.5：使用 thinkingBudget + includeThoughts
ChatResponse response = chatModel.call(
    new Prompt(
        "Analyze this complex scenario.",
        GoogleGenAiChatOptions.builder()
            .model("gemini-2.5-pro")
            .thinkingBudget(8192)
            .includeThoughts(true)
            .build()
    ));
```

### 模型支持 {#_model_support}

思考配置选项是特定于模型的：

| 模型 | 模型 ID | thinkingLevel | thinkingBudget | 说明 |
| --- | --- | --- | --- | --- |
| Gemini 3 Pro Preview | `gemini-3.1-pro-preview` | ✅ 仅支持 `LOW` 和 `HIGH` | ⚠️ 仅用于向后兼容 | 使用 `thinkingLevel`。无法禁用思考。需要 ***global*** 端点。 |
| Gemini 3.5 Flash | `gemini-3.5-flash` | ✅ 支持所有级别 | ❌ 不支持 | 配合任何级别（包括 `MINIMAL` 和 `MEDIUM`）使用 `thinkingLevel`。 |
| Gemini 3.1 Flash-Lite | `gemini-3.1-flash-lite` | ✅ 支持所有级别 | ❌ 不支持 | 配合任何级别（包括 `MINIMAL` 和 `MEDIUM`）使用 `thinkingLevel`。 |
| Gemini 2.5 Pro | `gemini-2.5-pro` | ❌ 不支持 | ✅ 受支持 | 使用 `thinkingBudget`。设为 0 可禁用，-1 为动态。 |
| Gemini 2.5 Flash | `gemini-2.5-flash` | ❌ 不支持 | ✅ 受支持 | 使用 `thinkingBudget`。设为 0 可禁用，-1 为动态。 |
| Gemini 2.5 Flash-Lite | `gemini-2.5-flash-lite` | ❌ 不支持 | ✅ 受支持 | 默认禁用思考。设置 `thinkingBudget` 可启用。 |
| Gemini 2.0 Flash | `gemini-2.0-flash-001` | ❌ 不支持 | ❌ 不支持 | 思考功能不可用。 |

::: warning
- 在不受支持的模型（例如 Gemini 2.5 或更早版本）上使用 `thinkingLevel` 会导致 API 错误。
- 在 Gemini 3 Pro 模型上使用 `MINIMAL` 或 `MEDIUM` 将导致 `IllegalArgumentException`。
- Gemini 3 Pro Preview 仅在 ***global*** 端点上可用。请设置 `spring.ai.google.genai.location=global` 或 `GOOGLE_CLOUD_LOCATION=global`。
- 请查阅 [Google GenAI 思考文档](https://ai.google.dev/gemini-api/docs/thinking)以了解最新的模型功能。
:::

::: info
启用思考功能会增加 token 使用量和 API 成本。请根据查询的复杂度合理使用。
:::

## 思考签名 {#thought-signatures}

Gemini 3 Pro 引入了思考签名，它是不透明的字节数组，用于在函数调用期间保留模型的推理上下文。启用 `includeThoughts` 后，模型会返回思考签名，在工具调用循环期间必须在***同一轮次***内将其传递回去。

### 何时需要思考签名 {#_when_thought_signatures_matter}

***重要提示***：思考签名验证仅适用于***当前轮次***——特别是在模型进行函数调用（包括并行和顺序）时的工具调用循环期间。API ***不会***验证对话历史中先前轮次的思考签名。

根据 [Google 文档](https://ai.google.dev/gemini-api/docs/thought-signatures)：

- 仅对当前轮次内的函数调用强制执行验证
- 不需要保留前一轮次的签名
- 在 Gemini 3 Pro 中，当前轮次的函数调用中如果缺少签名，将导致 HTTP 400 错误
- 对于并行函数调用，仅第一个 `functionCall` 部分携带签名

对于 Gemini 2.5 Pro 及更早的模型，思考签名是可选的，API 的限制较为宽松。

### 配置 {#_configuration_2}

使用配置属性启用思考签名：

```application.properties
spring.ai.google.genai.chat.model=gemini-3.1-pro-preview
spring.ai.google.genai.chat.include-thoughts=true
```

或在运行时以编程方式启用：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Your question here",
        GoogleGenAiChatOptions.builder()
            .model("gemini-3.1-pro-preview")
            .includeThoughts(true)
            .toolCallbacks(callbacks)
            .build()
    ));
```

### 通过 ChatClient 自动处理（推荐） {#_automatic_handling_via_chatclient_recommended}

当将 `ChatClient` 与 `ToolCallingAdvisor` 结合使用时（推荐的做法），Spring AI 会自动处理思考签名：

1. 从模型响应中***提取***思考签名
2. 发回函数响应时，将其***附加***到正确的 `functionCall` 部分
3. 在单轮次内的函数调用期间（包括并行和顺序）正确***传递***它们

```java
@Bean
ToolCallback weatherFunction() {
    return FunctionToolCallback.builder("weatherFunction", new WeatherService())
        .description("Get the weather in a location")
        .inputType(WeatherRequest.class)
        .build();
}

// 针对 Gemini 3 Pro 在函数调用中启用 includeThoughts
String response = ChatClient.create(this.chatModel)
        .prompt("What's the weather like in Boston?")
        .options(GoogleGenAiChatOptions.builder()
            .model("gemini-3.1-pro-preview")
            .includeThoughts(true)
            .build())
        .tools(weatherFunction)
        .call()
        .content();
```

### 带有思考签名的用户受控工具执行 {#_user_controlled_tool_execution_with_thought_signatures}

当使用手动工具执行循环时，必须通过在对话历史中保留原始 `AssistantMessage` 来维护思考签名。
每个思考签名都作为携带它的消息部分的 `OpaquePayload` 传输（请参阅[消息组成部分](#message-parts)），Spring AI 在转换消息时会在完全相同的 Gemini 部分上恢复它。

***带有思考签名的手动工具执行要求：***

1. 如果需要检查签名，请从各个组成部分中读取它们：

   ```java
   AssistantMessage assistantMessage = response.getResult().getOutput();
   for (MessagePart part : assistantMessage.getParts()) {
       OpaquePayload payload = part.payload();
       if (payload != null && GoogleGenAiChatModel.GOOGLE_PROVIDER.equals(payload.provider())) {
           // kind 为 GoogleGenAiChatModel.PAYLOAD_THOUGHT_SIGNATURE，
           // data 为经过 Base64 编码的签名
       }
   }
   ```

2. 发回函数响应时，请在消息历史中包含保留了完整组成部分的原始 `AssistantMessage`。
   Spring AI 将自动把思考签名附加到正确的部分。
3. 对于 Gemini 3 Pro，如果在当前轮次期间未能保留思考签名，将导致 API 返回 HTTP 400 错误。

::: info
对于保留消息元数据但不保留消息各部分的聊天记忆，消息元数据仍会将响应的所有签名作为字节数组的 `thoughtSignatures` 列表携带。
当 assistant 消息的任何部分都不携带 Google 有效载荷时，该列表的签名将按顺序附加到其函数调用中，早期版本编写的消息正是通过这种方式保持重放的。
:::

::: warning
仅当前轮次的函数调用需要思考签名。在开始新的对话轮次时（完成一轮函数调用后），不需要保留前一轮次的签名。
:::

::: info
启用 `includeThoughts` 会增加 token 使用量，因为思考过程会包含在响应中。这会影响 API 成本，但能提供更好的推理透明度。
:::

## 消息组成部分 {#message-parts}

一个候选响应是一个单独的 `Generation`，其 `AssistantMessage` 按顺序将 Gemini 部分作为[消息组成部分](../chatmodel.md#message-parts)保存：

| Gemini 部分 | 消息组成部分 |
| --- | --- |
| 思考文本（`thought: true`） | `ReasoningPart` |
| 文本 | `TextPart` |
| `functionCall` | `ToolCallPart`，以函数调用 id 作为 `ToolCall` id |
| `inlineData` | `MediaPart` |
| 其他任何内容：服务端 `toolCall` 和 `toolResponse`、`executableCode`、`codeExecutionResult`、`fileData` | 提供商为 `google` 的 `UnknownPart`，将 Gemini 部分保存为原始 JSON |

思考签名是携带它的组成部分的 `OpaquePayload`。
`getText()` 仅返回回答文本，而思考摘要可通过 `getReasoning()` 获取：

```java
AssistantMessage message = chatModel.call(prompt).getResult().getOutput();

String answer = message.getText();
List<String> thoughts = message.getReasoning().stream().map(ReasoningPart::text).toList();
```

当消息被发回给 Gemini 时，每个部分都会按接收时的样子进行重放：思考作为思考部分，每个签名位于其自身的部分上，未知部分原样保留。
跳过由其他提供商生成的推理和未知部分。

进行流式传输时，每个分块都携带响应 id，并且其各部分都标有合成的内容块索引，从而使 `MessageAggregator` 能够连接连续的文本或思考增量，并保留 Gemini 在某个部分的最后一个增量上发送的签名。

## 多模态 {#_multimodal}

多模态是指模型同时理解和处理来自各种（输入）来源的信息的能力，包括 `text`、`pdf`、`images`、`audio` 和其他数据格式。

### 图像、音频、视频 {#_image_audio_video}

Google 的 Gemini AI 模型通过理解和整合文本、代码、音频、图像和视频来支持此功能。
有关更多详细信息，请参阅博客文章 [Introducing Gemini](https://blog.google/technology/ai/google-gemini-ai/#introducing-gemini)。

Spring AI 的 `Message` 接口通过引入 Media 类型来支持多模态 AI 模型。
该类型包含关于消息中媒体附件的数据和信息，使用 Spring 的 `org.springframework.util.MimeType` 和 `java.lang.Object` 来表示原始媒体数据。

下面是从 [GoogleGenAiChatModelIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-google-genai/src/test/java/org/springframework/ai/google/genai/GoogleGenAiChatModelIT.java) 提取的简单代码示例，演示了如何将用户文本与图像结合使用。

```java
byte[] data = new ClassPathResource("/vertex-test.png").getContentAsByteArray();

var userMessage = UserMessage.builder()
			.text("Explain what do you see o this picture?")
			.media(List.of(new Media(MimeTypeUtils.IMAGE_PNG, data)))
			.build();

ChatResponse response = chatModel.call(new Prompt(List.of(this.userMessage)));
```

`UserMessage` 的各部分按其顺序发送给 Gemini，因此当消息从各部分构建时，文本和媒体可以交错，例如 `UserMessage.builder().part(TextPart.of("Look at ")).part(MediaPart.of(image)).part(TextPart.of("this.")).build()`。
使用 `text(…)` 和 `media(…)` 构建的消息会保持先文本后媒体的顺序。

### PDF {#_pdf}

Google GenAI 提供了对 PDF 输入类型的支持。
使用 `application/pdf` 媒体类型将 PDF 文件附加到消息中：

```java
var pdfData = new ClassPathResource("/spring-ai-reference-overview.pdf");

var userMessage = UserMessage.builder()
			.text("You are a very professional document summarization specialist. Please summarize the given document.")
			.media(List.of(new Media(new MimeType("application", "pdf"), pdfData)))
			.build();

var response = this.chatModel.call(new Prompt(List.of(userMessage)));
```

## 缓存内容 {#cached-content}

Google GenAI 的[上下文缓存（Context Caching）](https://ai.google.dev/gemini-api/docs/caching)允许你缓存大量内容（如长文档、代码库或媒体），并在多个请求中重用它。这显著降低了 API 成本，并提高了针对相同内容进行重复查询的响应延迟。

### 优势 {#_benefits}

- ***降低成本***：缓存 token 的计费费率远低于常规输入 token（通常便宜 75-90%）
- ***提升性能***：重用缓存内容可减少大上下文的处理时间
- ***一致性***：相同的缓存上下文可确保跨多个请求的响应具有一致性

### 缓存要求 {#_cache_requirements}

- 最小缓存大小：32,768 个 token（约 25,000 个单词）
- 最大缓存时长：默认 1 小时（可通过 TTL 进行配置）
- 缓存内容必须包含系统指令或对话历史之一

### 使用缓存内容服务 {#_using_cached_content_service}

Spring AI 提供了用于以编程方式进行缓存管理的 `GoogleGenAiCachedContentService`。使用 Spring Boot 自动配置时，会自动配置该服务。

#### 创建缓存内容 {#_creating_cached_content}

```java
@Autowired
private GoogleGenAiCachedContentService cachedContentService;

// 使用大文档创建缓存内容
String largeDocument = "... your large context here (>32k tokens) ...";

CachedContentRequest request = CachedContentRequest.builder()
    .model("gemini-2.5-flash")
    .contents(List.of(
        Content.builder()
            .role("user")
            .parts(List.of(Part.fromText(largeDocument)))
            .build()
    ))
    .displayName("My Large Document Cache")
    .ttl(Duration.ofHours(1))
    .build();

GoogleGenAiCachedContent cachedContent = cachedContentService.create(request);
String cacheName = cachedContent.getName(); // 保存此名称以供复用
```

#### 在 Chat 请求中使用缓存内容 {#_using_cached_content_in_chat_requests}

创建缓存内容后，在 chat 请求中引用它：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Summarize the key points from the document",
        GoogleGenAiChatOptions.builder()
            .useCachedContent(true)
            .cachedContentName(cacheName) // 使用缓存内容的名称
            .build()
    ));
```

或通过配置属性：

```application.properties
spring.ai.google.genai.chat.use-cached-content=true
spring.ai.google.genai.chat.cached-content-name=cachedContent/your-cache-name
```

#### 管理缓存内容 {#_managing_cached_content}

`GoogleGenAiCachedContentService` 提供了全面的缓存管理功能：

```java
// 检索缓存内容
GoogleGenAiCachedContent content = cachedContentService.get(cacheName);

// 更新缓存 TTL
CachedContentUpdateRequest updateRequest = CachedContentUpdateRequest.builder()
    .ttl(Duration.ofHours(2))
    .build();
GoogleGenAiCachedContent updated = cachedContentService.update(cacheName, updateRequest);

// 列出所有缓存内容
List<GoogleGenAiCachedContent> allCaches = cachedContentService.listAll();

// 删除缓存内容
boolean deleted = cachedContentService.delete(cacheName);

// 延长缓存 TTL
GoogleGenAiCachedContent extended = cachedContentService.extendTtl(cacheName, Duration.ofMinutes(30));

// 清理过期缓存
int removedCount = cachedContentService.cleanupExpired();
```

#### 异步操作 {#_asynchronous_operations}

所有操作都具有异步变体：

```java
CompletableFuture<GoogleGenAiCachedContent> futureCache =
    cachedContentService.createAsync(request);

CompletableFuture<GoogleGenAiCachedContent> futureGet =
    cachedContentService.getAsync(cacheName);

CompletableFuture<Boolean> futureDelete =
    cachedContentService.deleteAsync(cacheName);
```

### 自动缓存 {#_auto_caching}

当大型提示词超过指定的 token 阈值时，Spring AI 可以自动缓存它们：

```application.properties
# 自动缓存大于 100,000 个 token 的提示词
spring.ai.google.genai.chat.auto-cache-threshold=100000
# 将自动缓存 TTL 设置为 1 小时
spring.ai.google.genai.chat.auto-cache-ttl=PT1H
```

或以编程方式配置：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        largePrompt,
        GoogleGenAiChatOptions.builder()
            .autoCacheThreshold(100000)
            .autoCacheTtl(Duration.ofHours(1))
            .build()
    ));
```

::: info
自动缓存对于单次使用的大型上下文非常有用。对于相同上下文的多次重用，手动创建并引用缓存内容更为高效。
:::

### 监控缓存使用情况 {#_monitoring_cache_usage}

缓存内容包含可通过该服务访问的使用情况元数据：

```java
GoogleGenAiCachedContent content = cachedContentService.get(cacheName);

// 检查缓存是否已过期
boolean expired = content.isExpired();

// 获取剩余 TTL
Duration remaining = content.getRemainingTtl();

// 获取使用情况元数据
CachedContentUsageMetadata metadata = content.getUsageMetadata();
if (metadata != null) {
    System.out.println("Total tokens: " + metadata.totalTokenCount().orElse(0));
}
```

### 最佳做法 {#_best_practices}

1. ***缓存生命周期***：根据你的用例设置适当的 TTL。对于频繁更改的内容设置较短的 TTL，对于静态内容设置较长的 TTL。
2. ***缓存命名***：使用具有描述性的显示名称以便轻松识别缓存内容。
3. ***清理***：定期清理过期的缓存以保持条理。
4. ***Token 阈值***：仅缓存超过最小阈值（32,768 个 token）的内容。
5. ***成本优化***：跨多个请求重用缓存内容以最大程度地节省成本。

### 配置示例 {#_configuration_example}

完整配置示例：

```application.properties
# 启用缓存内容服务（默认启用）
spring.ai.google.genai.chat.enable-cached-content=true

# 使用指定的缓存内容
spring.ai.google.genai.chat.use-cached-content=true
spring.ai.google.genai.chat.cached-content-name=cachedContent/my-cache-123

# 自动缓存配置
spring.ai.google.genai.chat.auto-cache-threshold=50000
spring.ai.google.genai.chat.auto-cache-ttl=PT30M
```

## 示例控制器 {#_sample_controller}

[创建](https://start.spring.io/)一个新的 Spring Boot 项目，并将 `spring-ai-starter-model-google-genai` 添加到你的 pom（或 gradle）依赖项中。

在 `src/main/resources` 目录下添加一个 `application.properties` 文件，以启用并配置 Google GenAI chat 模型：

### 使用 Gemini Developer API（API 密钥） {#_using_gemini_developer_api_api_key}

```application.properties
spring.ai.google.genai.api-key=YOUR_API_KEY
spring.ai.google.genai.chat.model=gemini-2.5-flash
spring.ai.google.genai.chat.temperature=0.5
```

### 使用 Vertex AI {#_using_vertex_ai}

```application.properties
spring.ai.google.genai.project-id=PROJECT_ID
spring.ai.google.genai.location=LOCATION
spring.ai.google.genai.chat.model=gemini-2.5-flash
spring.ai.google.genai.chat.temperature=0.5
```

::: tip
将 `project-id` 替换为你的 Google Cloud 项目 ID，`location` 为 Google Cloud 区域，如 `us-central1`、`europe-west1` 等……
:::

::: info
每个模型都有自己受支持的区域集，你可以在模型页面中找到受支持区域的列表。
:::

这将创建一个 `GoogleGenAiChatModel` 实现，你可以将其注入到你的类中。
以下是使用 chat 模型生成文本的简单 `@Controller` 类示例。

```java
@RestController
public class ChatController {

    private final GoogleGenAiChatModel chatModel;

    @Autowired
    public ChatController(GoogleGenAiChatModel chatModel) {
        this.chatModel = chatModel;
    }

    @GetMapping("/ai/generate")
    public Map generate(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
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

[GoogleGenAiChatModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-google-genai/src/main/java/org/springframework/ai/google/genai/GoogleGenAiChatModel.java) 实现了 `ChatModel`，并使用 `com.google.genai.Client` 连接到 Google GenAI 服务。

将 `spring-ai-google-genai` 依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-google-genai</artifactId>
</dependency>
```

或添加到 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-google-genai'
}
```

::: tip
请参阅[依赖管理](../../getting-started.md#dependency-management)小节，将 Spring AI BOM 添加到你的构建文件中。
:::

接下来，创建 `GoogleGenAiChatModel` 并将其用于文本生成：

### 使用 API 密钥 {#_using_api_key}

```java
Client genAiClient = Client.builder()
    .apiKey(System.getenv("GOOGLE_API_KEY"))
    .build();

var chatModel = new GoogleGenAiChatModel(genAiClient,
    GoogleGenAiChatOptions.builder()
        .model(ChatModel.GEMINI_2_0_FLASH)
        .temperature(0.4)
    .build());

ChatResponse response = this.chatModel.call(
    new Prompt("Generate the names of 5 famous pirates."));
```

### 使用 Vertex AI {#_using_vertex_ai_2}

```java
Client genAiClient = Client.builder()
    .project(System.getenv("GOOGLE_CLOUD_PROJECT"))
    .location(System.getenv("GOOGLE_CLOUD_LOCATION"))
    .vertexAI(true)
    .build();

var chatModel = new GoogleGenAiChatModel(genAiClient,
    GoogleGenAiChatOptions.builder()
        .model(ChatModel.GEMINI_2_0_FLASH)
        .temperature(0.4)
    .build());

ChatResponse response = this.chatModel.call(
    new Prompt("Generate the names of 5 famous pirates."));
```

`GoogleGenAiChatOptions` 提供针对 chat 请求的配置信息。
`GoogleGenAiChatOptions.Builder` 是流畅的选项构建器。

## 从 Vertex AI Gemini 迁移 {#_migration_from_vertex_ai_gemini}

如果你之前使用的是已被移除的 Vertex AI Gemini 实现（`spring-ai-vertex-ai-gemini`），请迁移至 Google GenAI：

主要区别：

1. ***SDK***：Google GenAI 使用新的 `com.google.genai.Client` 代替 `com.google.cloud.vertexai.VertexAI`
2. ***身份验证***：同时支持 API 密钥和 Google Cloud 凭据（Vertex AI 模式）
3. ***包名***：类位于 `org.springframework.ai.google.genai`，而不是 `org.springframework.ai.vertexai.gemini`
4. ***属性前缀***：使用 `spring.ai.google.genai`，而不是 `spring.ai.vertex.ai.gemini`

Google GenAI 既支持使用 API 密钥进行快速原型设计，也支持通过 Google Cloud 凭据使用 Vertex AI 进行生产部署。

## 底层 Java 客户端 {#low-level-api}

Google GenAI 实现构建在新的 Google GenAI Java SDK 之上，该 SDK 提供了用于访问 Gemini 模型的现代化流线型 API。