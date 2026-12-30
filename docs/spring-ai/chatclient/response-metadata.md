# 聊天响应元数据

使用诸如 OpenAI 的 ChatGPT 等 AI 会消耗资源，并由 AI 提供商根据通过 API 对 AI 发起的请求和使用情况生成返回指标。
消耗通常表现为在给定时间范围（例如按月）内发起的请求数或使用的 token 数量，AI 提供商使用这些数据来衡量此类消耗并重置限额。
您的速率限制直接取决于您在 AI 提供商处注册时所选的方案。
例如，您可以通过以下链接查看有关 OpenAI [速率限制](https://platform.openai.com/docs/guides/rate-limits?context=tier-free)和[方案](https://openai.com/pricing#language-models)的详细信息。

为了帮助深入洞察您的 AI（模型）消耗和总体使用情况，Spring AI 提供了相应 API 来内省 AI 提供商在其 API 中返回的元数据。

Spring AI 定义了 3 种主要类型来检查这些指标：`ChatResponseMetadata`、`RateLimit` 和 `Usage`。
所有这些类型均可通过 AI 请求发起并返回的 `ChatResponse` 以编程方式进行访问。

## `ChatResponseMetadata` {#ChatResponseMetadata}

当通过 AI 提供商的 API 发起 AI 请求并返回 AI 响应时，Spring AI 会自动创建一个 `ChatResponseMetadata` 实例。
您可以使用以下方式从 `ChatResponse` 中获取 AI 提供商的元数据：

**从 `ChatResponse` 获取 `ChatResponseMetadata`**

```java
ChatResponse response = chatModel.call(prompt);

ChatResponseMetadata metadata = response.getMetadata();

String id = metadata.getId();
String model = metadata.getModel();
RateLimit rateLimit = metadata.getRateLimit();
Usage usage = metadata.getUsage();
PromptMetadata promptMetadata = metadata.getPromptMetadata();
```

您可以设想以自动化、智能化且实时的方式，对使用 AI 的自身 Spring 应用程序进行速率限制，或者限制会影响 token 使用量的 `Prompt` 大小。
最起码，您只需收集这些指标即可监控并报告您的资源消耗。

## Rate Limit {#RateLimit}

`RateLimit` 接口提供了访问 AI 提供商在发起 AI 请求时返回的有关 API 使用情况的实际信息。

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

`requestsLimit` 和 `requestsRemaining` 让您获知根据注册时所选的 AI 提供商方案，在给定时间范围内总共可以发起的 AI 请求数量以及您的剩余额度。
`requestsReset` 返回在时间范围到期且您的限额根据所选方案重置之前的持续时间（`Duration`）。
`tokensLimit`、`tokensRemaining` 和 `tokensReset` 的方法与之类似，但关注的重点是 token 的限制、余额以及重置。

**从 `ChatResponseMetadata` 获取 `RateLimit`**

```java
RateLimit rateLimit = metadata.getRateLimit();

Long tokensRemaining = rateLimit.getTokensRemaining();

// 使用 RateLimit 元数据执行相应操作
```

诸如 [OpenAI](https://developers.openai.com/api/docs/guides/rate-limits#rate-limits-in-headers) 等 AI 提供商会在其 REST API 响应的 HTTP 标头中返回速率限制信息。
当模型实现映射了这些标头时，它们就会通过 `RateLimit` 公开。

支持情况因模型实现而异。
当速率限制信息不可用时，`getRateLimit()` 会返回一个 `EmptyRateLimit`，其访问器方法返回零而不是 `null`。
使用 `instanceof EmptyRateLimit` 可以将缺失的速率限制与实际的零值区分开来。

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

方法名称不言自明：它们会告诉您 AI 处理 `Prompt` 以及生成响应所需的 token 数量。
`totalTokens` 是 `promptTokens` 和 `completionTokens` 的总和。
Spring AI 默认会计算该值，但像 OpenAI 这样的提供商也会在 AI 响应中返回此信息。

### 与 ChatModel 配合使用 {#_using_with_chatmodel}

以下是一个完整示例，展示了如何通过 OpenAI 的 ChatModel 跟踪使用量：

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
		// 创建聊天 prompt
		Prompt prompt = new Prompt("What is the weather like today?");

		// 获取聊天响应
		ChatResponse response = this.chatModel.call(prompt);

		// 访问使用量信息
		Usage usage = response.getMetadata().getUsage();

		// 获取标准使用量指标
		System.out.println("Prompt Tokens: " + usage.getPromptTokens());
		System.out.println("Completion Tokens: " + usage.getCompletionTokens());
		System.out.println("Total Tokens: " + usage.getTotalTokens());

		// 访问包含详细 token 信息的原生 OpenAI 使用量数据
		if (usage.getNativeUsage() instanceof com.openai.models.completions.CompletionUsage nativeUsage) {

			// 详细的 prompt token 信息
			nativeUsage.promptTokensDetails().ifPresent(details -> {
				System.out.println("Prompt Tokens Details:");
				details.audioTokens().ifPresent(tokens -> System.out.println("- Audio Tokens: " + tokens));
				details.cachedTokens().ifPresent(tokens -> System.out.println("- Cached Tokens: " + tokens));
			});

			// 详细的 completion token 信息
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

如果您使用的是 `ChatClient`，则可以通过 `ChatResponse` 对象访问使用量信息：

```java
ChatResponse response = chatClient.prompt("What is the weather like today?")
		.call()
		.chatResponse();

Usage usage = response.getMetadata().getUsage();
```

## Prompt 缓存使用量指标 {#_prompt_cache_usage_metrics}

对于支持 Prompt 缓存的提供商，`Usage` 接口提供了对缓存指标的统一访问方式，无需针对特定提供商进行类型转换：

```java
Usage usage = response.getMetadata().getUsage();

// 统一的缓存指标 —— 适用于所有提供商
Long cacheReadTokens = usage.getCacheReadInputTokens();
Long cacheWriteTokens = usage.getCacheWriteInputTokens();

if (cacheReadTokens != null && cacheReadTokens > 0) {
	System.out.println("Cache hit: " + cacheReadTokens + " tokens read from cache");
}
if (cacheWriteTokens != null && cacheWriteTokens > 0) {
	System.out.println("Cache write: " + cacheWriteTokens + " tokens written to cache");
}
```

对于不支持 Prompt 缓存的提供商，这些方法将返回 `null`。

下表显示了各提供商对 Prompt 缓存指标的支持情况：

| 提供商 | Cache Read Tokens | Cache Write Tokens |
| --- | --- | --- |
| Anthropic | 是 | 是 (`cacheCreationInputTokens`) |
| AWS Bedrock | 是 | 是 |
| OpenAI | 是 (`cachedTokens`) | 否 |
| Google Gemini | 是 (`cachedContentTokenCount`) | 否 |
| DeepSeek | 否 | 否 |
| Mistral | 否 | 否 |
| Ollama | 否 | 否 |
| Quixotic AI Jinfer | 是 | 否 |

::: info
如需详细的特定提供商缓存指标（例如 Gemini 中按模态划分的缓存明细），请使用 `getNativeUsage()` 访问提供商的原生使用量对象。
:::

## 多步流中的累计使用量 {#_cumulative_usage_across_multi_step_flows}

当响应是通过多步流（例如工具调用循环）生成时，`getUsage()` 会报告该交互中每次模型调用的**累计** token 使用量，而不仅仅是最后一次调用。
例如，触发一次工具调用的 `ChatClient` 对话至少会执行两次模型调用，返回的 `getUsage()` 则反映了两者的总和。

```java
ChatResponse response = chatClient.prompt("What is the weather in Paris?")
		.tools(new WeatherTools())
		.call()
		.chatResponse();

// 工具调用循环中所有模型调用的累计值
Usage usage = response.getMetadata().getUsage();
int totalTokens = usage.getTotalTokens();
```

累计总数通过 `org.springframework.ai.support.UsageCalculator` 计算，该类汇总了标准 token 计数和统一缓存指标（`getCacheReadInputTokens()` / `getCacheWriteInputTokens()`）。

::: warning
特定提供商的原生使用量对象无法跨响应进行合并。
因此，一旦使用量跨多次模型调用进行汇总（例如在工具调用循环之后），`getNativeUsage()` 就会返回 `null`；它仅针对单次调用的响应予以保留。
如果您需要提供商的原生使用量对象，请从单个 `ChatModel` 调用中读取，而不是从多步 `ChatClient` 交互中读取。
:::