# 聊天响应元数据 (Chat Response Metadata)

使用 AI（例如 OpenAI 的 ChatGPT）会消耗资源，并由 AI 提供商根据通过 API 发送给 AI 的使用情况和请求生成返回的指标。
消耗通常体现为在给定时间周期（例如每月）内发出的请求数或使用的 token 数量，AI 提供商使用这些数据来衡量用量并重置限制。
你的速率限制直接由你在 AI 提供商处注册时选择的方案决定。
例如，你可以通过以下链接查看关于 OpenAI [速率限制](https://platform.openai.com/docs/guides/rate-limits?context=tier-free)和[方案](https://openai.com/pricing#language-models)的详细信息。

为了帮助你深入了解 AI（模型）的消耗量和总体使用情况，Spring AI 提供了一个 API 来内省 AI 提供商在其 API 中返回的元数据。

Spring AI 定义了 3 个主要类型来检查这些指标：`ChatResponseMetadata`、`RateLimit` 以及 `Usage`。
所有这些类型都可以通过 AI 请求发起并返回的 `ChatResponse` 以编程方式进行访问。

## `ChatResponseMetadata` {#ChatResponseMetadata}

当通过 AI 提供商的 API 发起 AI 请求并返回 AI 响应时，Spring AI 会自动创建 `ChatResponseMetadata` 的实例。
你可以通过以下方式从 `ChatResponse` 中访问 AI 提供商的元数据：

**从 `ChatResponse` 访问 `ChatResponseMetadata`**

```java
ChatResponse response = chatModel.call(prompt);

ChatResponseMetadata metadata = response.getMetadata();

String id = metadata.getId();
String model = metadata.getModel();
RateLimit rateLimit = metadata.getRateLimit();
Usage usage = metadata.getUsage();
PromptMetadata promptMetadata = metadata.getPromptMetadata();
```

你可以设想，自己可以以自动化、智能化且实时的方式，对使用 AI 的自有 Spring 应用程序实施速率限制，或者限制影响 token 使用量的 `Prompt` 大小。
至少，你也可以简单地收集这些指标，以监控并生成关于资源消耗的报告。

## Rate Limit {#RateLimit}

`RateLimit` 接口提供了对发起 AI 请求时 AI 提供商返回的关于 API 使用情况的实际信息的访问。

**`RateLimit` 接口**

```java
interface RateLimit {

	Long getRequestsLimit();

	Long getRequestsRemaining();

	Duration getRequestsReset();

	Long getTokensLimit();

	Long getTokensRemaining();

	Duration getTokensReset();

}
```

根据你在注册时选择的 AI 提供商方案，`requestsLimit` 和 `requestsRemaining` 可以让你获知在给定时间周期内总共可以发起多少次 AI 请求，以及当前的剩余额度。
`requestsReset` 返回一个 `Duration` 时间段，表示距离时间周期结束以及限制根据你所选方案重置之前的剩余时间。
`tokensLimit`、`tokensRemaining` 和 `tokensReset` 方法与此类似，但关注的是 token 的限制、余额以及重置。

**从 `ChatResponseMetadata` 访问 `RateLimit`**

```java
RateLimit rateLimit = metadata.getRateLimit();

Long tokensRemaining = rateLimit.getTokensRemaining();

// 利用 RateLimit 元数据执行某些操作
```

诸如 [OpenAI](https://platform.openai.com/docs/guides/rate-limits/rate-limits-in-headers) 等 AI 提供商会在其 REST API 响应的 HTTP 请求头中返回速率限制信息。
当模型实现映射了这些请求头时，它们就会通过 `RateLimit` 公开。

支持情况因模型实现而异。
当速率限制信息不可用时，`getRateLimit()` 会返回一个 `EmptyRateLimit`，其访问器方法返回 0 而不是 `null`。
使用 `instanceof EmptyRateLimit` 可以将速率限制缺失与实际的 0 值区分开来。

## Usage {#Usage}

`Usage` 数据可以从 `ChatResponseMetadata` 对象中获取。
`Usage` 接口定义如下：

**`Usage` 接口**

```java
interface Usage {

	Integer getPromptTokens();

	Integer getCompletionTokens();

	default Integer getTotalTokens() { ... }

	Object getNativeUsage();

}
```

方法名称不言自明：它们向你指明了 AI 处理 `Prompt` 以及生成响应所需的 token 数量。
`totalTokens` 是 `promptTokens` 和 `completionTokens` 的总和。
Spring AI 默认会计算该值，但像 OpenAI 这样的提供商也会在 AI 响应中返回该信息。

### 与 ChatModel 配合使用 {#_using_with_chatmodel}

以下是一个完整示例，展示了如何跟踪 OpenAI ChatModel 的使用情况：

```java
@SpringBootConfiguration
public class Configuration {

	@Bean
	public OpenAiChatModel openAiChatModel() {
		return OpenAiChatModel.builder()
			.options(OpenAiChatOptions.builder()
				.apiKey(System.getenv("OPENAI_API_KEY"))
				.build())
			.build();
	}

}

@Service
public class ChatService {

	private final OpenAiChatModel chatModel;

	public ChatService(OpenAiChatModel chatModel) {
		this.chatModel = chatModel;
	}

	public void demonstrateUsage() {
		// 创建聊天提示词
		Prompt prompt = new Prompt("What is the weather like today?");

		// 获取聊天响应
		ChatResponse response = this.chatModel.call(prompt);

		// 访问使用情况信息
		Usage usage = response.getMetadata().getUsage();

		// 获取标准用量指标
		System.out.println("Prompt Tokens: " + usage.getPromptTokens());
		System.out.println("Completion Tokens: " + usage.getCompletionTokens());
		System.out.println("Total Tokens: " + usage.getTotalTokens());

		// 访问包含详细 token 信息的原生 OpenAI 使用情况数据
		if (usage.getNativeUsage() instanceof com.openai.models.completions.CompletionUsage nativeUsage) {

			// 详细的提示词 token 信息
			nativeUsage.promptTokensDetails().ifPresent(details -> {
				System.out.println("Prompt Tokens Details:");
				details.audioTokens().ifPresent(tokens -> System.out.println("- Audio Tokens: " + tokens));
				details.cachedTokens().ifPresent(tokens -> System.out.println("- Cached Tokens: " + tokens));
			});

			// 详细的补全 token 信息
			nativeUsage.completionTokensDetails().ifPresent(details -> {
				System.out.println("Completion Tokens Details:");
				details.reasoningTokens().ifPresent(tokens -> System.out.println("- Reasoning Tokens: " + tokens));
				details.acceptedPredictionTokens().ifPresent(tokens -> System.out.println("- Accepted Prediction Tokens: " + tokens));
				details.audioTokens().ifPresent(tokens -> System.out.println("- Audio Tokens: " + tokens));
				details.rejectedPredictionTokens().ifPresent(tokens -> System.out.println("- Rejected Prediction Tokens: " + tokens));
			});
		}
	}
}
```

### 与 ChatClient 配合使用 {#_using_with_chatclient}

如果你正在使用 `ChatClient`，可以通过 `ChatResponse` 对象访问使用情况信息：

```java
ChatResponse response = chatClient.prompt("What is the weather like today?")
		.call()
		.chatResponse();

Usage usage = response.getMetadata().getUsage();
```

## 提示词缓存用量指标 {#_prompt_cache_usage_metrics}

对于支持提示词缓存（Prompt Caching）的提供商，`Usage` 接口提供了对缓存指标的统一访问，而无需进行特定于提供商的类型转换：

```java
Usage usage = response.getMetadata().getUsage();

// 统一的缓存指标 — 适用于所有提供商
Long cacheReadTokens = usage.getCacheReadInputTokens();
Long cacheWriteTokens = usage.getCacheWriteInputTokens();

if (cacheReadTokens != null && cacheReadTokens > 0) {
	System.out.println("Cache hit: " + cacheReadTokens + " tokens read from cache");
}
if (cacheWriteTokens != null && cacheWriteTokens > 0) {
	System.out.println("Cache write: " + cacheWriteTokens + " tokens written to cache");
}
```

对于不支持提示词缓存的提供商，这些方法将返回 `null`。

下表显示了各提供商对提示词缓存指标的支持情况：

| 提供商 | 缓存读取 Token (Cache Read Tokens) | 缓存写入 Token (Cache Write Tokens) |
| --- | --- | --- |
| Anthropic | 是 | 是 (`cacheCreationInputTokens`) |
| AWS Bedrock | 是 | 是 |
| OpenAI | 是 (`cachedTokens`) | 否 |
| Google Gemini | 是 (`cachedContentTokenCount`) | 否 |
| DeepSeek | 否 | 否 |
| Mistral | 否 | 否 |
| Ollama | 否 | 否 |
| Qxotic jinfer | 是 | 否 |

::: info
如需获取特定于提供商的详细缓存指标（例如 Gemini 中按模态划分的缓存明细），请使用 `getNativeUsage()` 访问提供商的原生使用情况对象。
:::

## 多步流程中的累计用量 {#_cumulative_usage_across_multi_step_flows}

当响应是通过多步流程（例如工具调用循环）生成时，`getUsage()` 会报告该交互中每次模型调用的**累计** token 用量，而不仅仅是最后一次调用。
例如，触发一次工具调用的 `ChatClient` 对话至少会执行两次模型调用，返回的 `getUsage()` 反映的是两者的总和。

```java
ChatResponse response = chatClient.prompt("What is the weather in Paris?")
		.tools(new WeatherTools())
		.call()
		.chatResponse();

// 工具调用循环中所有模型调用的累计用量
Usage usage = response.getMetadata().getUsage();
int totalTokens = usage.getTotalTokens();
```

累计总额通过 `org.springframework.ai.support.UsageCalculator` 计算得出，它会对标准 token 计数以及统一的缓存指标（`getCacheReadInputTokens()` / `getCacheWriteInputTokens()`）求和。

::: warning
特定于提供商的原生使用情况对象无法跨多个响应进行合并。
因此，一旦用量跨越多次模型调用进行了聚合（例如在工具调用循环之后），`getNativeUsage()` 将返回 `null`；它仅针对单次调用的响应予以保留。
如果你需要提供商的原生使用情况对象，请从单次 `ChatModel` 调用中读取，而不是从多步 `ChatClient` 交互中读取。
:::