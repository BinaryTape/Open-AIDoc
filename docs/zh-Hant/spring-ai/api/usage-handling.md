# Chat 回應元資料 (Chat Response Metadata)

使用諸如 OpenAI 的 ChatGPT 等 AI 會消耗資源，並根據透過 API 向 AI 發出的使用情況與請求，產生由 AI 提供者傳回的指標。
消耗通常表現為在特定時間範圍（例如每月）內發出的請求數或使用的 token 數，AI 提供者會利用這些數據來衡量消耗並重設限制。
你的速率限制直接由你在註冊 AI 提供者時選擇的計畫決定。
例如，你可以透過以下連結查看有關 OpenAI [速率限制](https://platform.openai.com/docs/guides/rate-limits?context=tier-free) 和 [方案計畫](https://openai.com/pricing#language-models) 的詳細資訊。

為了協助深入了解你的 AI（模型）消耗和一般使用情況，Spring AI 提供了一個 API，用於反省 (introspect) AI 提供者在其 API 中傳回的元資料。

Spring AI 定義了 3 種主要型別來檢查這些指標：`ChatResponseMetadata`、`RateLimit` 和 `Usage`。
所有這些型別都可以透過由 AI 請求發起並傳回的 `ChatResponse` 以程式化方式存取。

## `ChatResponseMetadata` {#ChatResponseMetadata}

當透過 AI 提供者的 API 發出 AI 請求並傳回 AI 回應時，Spring AI 會自動建立一個 `ChatResponseMetadata` 執行個體。
你可以使用以下方式從 `ChatResponse` 存取 AI 提供者元資料：

**從 `ChatResponse` 存取 `ChatResponseMetadata`**

```java
ChatResponse response = chatModel.call(prompt);

ChatResponseMetadata metadata = response.getMetadata();

String id = metadata.getId();
String model = metadata.getModel();
RateLimit rateLimit = metadata.getRateLimit();
Usage usage = metadata.getUsage();
PromptMetadata promptMetadata = metadata.getPromptMetadata();
```

你可以設想，你可以透過自動化、高效智能且即時的方式，對使用 AI 的 Spring 應用程式進行速率限制，或者限制會影響 token 使用量的 `Prompt` 大小。
至少，你可以單純收集這些指標，以監控並回報你的消耗情況。

## Rate Limit {#RateLimit}

`RateLimit` 介面提供了在發出 AI 請求時，由 AI 提供者傳回有關 API 使用情況的實際資訊存取。

**`RateLimit` 介面**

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

`requestsLimit` 與 `requestsRemaining` 讓你知道在給定的時間範圍內，根據你在註冊時選擇的 AI 提供者計畫，總共可以發出多少次 AI 請求，以及你的剩餘額度。
`requestsReset` 會傳回一段 `Duration` 時間，表示在時間範圍到期且限制根據所選計畫重設之前的剩餘時間。
`tokensLimit`、`tokensRemaining` 和 `tokensReset` 方法類似，只是它們著重於 token 的限制、餘額和重設。

**從 `ChatResponseMetadata` 存取 `RateLimit`**

```java
RateLimit rateLimit = metadata.getRateLimit();

Long tokensRemaining = rateLimit.getTokensRemaining();

// 使用 RateLimit 元資料進行處理
```

諸如 [OpenAI](https://platform.openai.com/docs/guides/rate-limits/rate-limits-in-headers) 等 AI 提供者會在 REST API 回應的 HTTP 標頭中傳回速率限制資訊。
當模型實作有對應這些標頭時，它們就會透過 `RateLimit` 公開。

支援情況因模型實作而異。
當速率限制資訊不可用時，`getRateLimit()` 會傳回 `EmptyRateLimit`，其存取子會傳回零而非 `null`。
請使用 `instanceof EmptyRateLimit` 來區分不存在的速率限制與實際為零的值。

## Usage {#Usage}

`Usage` 資料可從 `ChatResponseMetadata` 物件取得。
`Usage` 介面定義如下：

**`Usage` 介面**

```java
interface Usage {

	Integer getPromptTokens();

	Integer getCompletionTokens();

	default Integer getTotalTokens() { ... }

	Object getNativeUsage();

}
```

方法名稱不言自明：它們會告訴你 AI 處理 `Prompt` 及產生回應所需的 token 數。
`totalTokens` 是 `promptTokens` 與 `completionTokens` 的總和。
Spring AI 預設會計算此值，但 OpenAI 等提供者的 AI 回應中也會傳回該資訊。

### 與 ChatModel 搭配使用 {#_using_with_chatmodel}

以下是一個完整範例，展示如何使用 OpenAI 的 ChatModel 追蹤使用量：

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
		// 建立對話 prompt
		Prompt prompt = new Prompt("What is the weather like today?");

		// 取得對話回應
		ChatResponse response = this.chatModel.call(prompt);

		// 存取使用量資訊
		Usage usage = response.getMetadata().getUsage();

		// 取得標準使用量指標
		System.out.println("Prompt Tokens: " + usage.getPromptTokens());
		System.out.println("Completion Tokens: " + usage.getCompletionTokens());
		System.out.println("Total Tokens: " + usage.getTotalTokens());

		// 存取包含詳細 token 資訊的原生 OpenAI 使用量資料
		if (usage.getNativeUsage() instanceof com.openai.models.completions.CompletionUsage nativeUsage) {

			// 詳細的 prompt token 資訊
			nativeUsage.promptTokensDetails().ifPresent(details -> {
				System.out.println("Prompt Tokens Details:");
				details.audioTokens().ifPresent(tokens -> System.out.println("- Audio Tokens: " + tokens));
				details.cachedTokens().ifPresent(tokens -> System.out.println("- Cached Tokens: " + tokens));
			});

			// 詳細的 completion token 資訊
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

### 與 ChatClient 搭配使用 {#_using_with_chatclient}

如果你使用的是 `ChatClient`，可以使用 `ChatResponse` 物件存取使用量資訊：

```java
ChatResponse response = chatClient.prompt("What is the weather like today?")
		.call()
		.chatResponse();

Usage usage = response.getMetadata().getUsage();
```

## Prompt 快取使用量指標 {#_prompt_cache_usage_metrics}

對於支援 Prompt 快取的提供者，`Usage` 介面提供了對快取指標的統一存取，無需針對特定提供者進行型別轉換：

```java
Usage usage = response.getMetadata().getUsage();

// 統一的快取指標 — 適用於所有提供者
Long cacheReadTokens = usage.getCacheReadInputTokens();
Long cacheWriteTokens = usage.getCacheWriteInputTokens();

if (cacheReadTokens != null && cacheReadTokens > 0) {
	System.out.println("Cache hit: " + cacheReadTokens + " tokens read from cache");
}
if (cacheWriteTokens != null && cacheWriteTokens > 0) {
	System.out.println("Cache write: " + cacheWriteTokens + " tokens written to cache");
}
```

對於不支援 Prompt 快取的提供者，這些方法會傳回 `null`。

下表列出了各提供者對 Prompt 快取指標的支援情況：

| 提供者 | 快取讀取 Token (Cache Read Tokens) | 快取寫入 Token (Cache Write Tokens) |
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
若要取得特定提供者的詳細快取指標（例如 Gemini 中針對每種模態的快取細分），請使用 `getNativeUsage()` 存取提供者的原生使用量物件。
:::

## 多步驟流程中的累計使用量 {#_cumulative_usage_across_multi_step_flows}

當透過多步驟流程（例如工具呼叫迴圈）產生回應時，`getUsage()` 會回報該次互動中每次模型呼叫的**累計** token 使用量，而不僅僅是最後一次呼叫。
例如，觸發一次工具呼叫的 `ChatClient` 對話至少會執行兩次模型呼叫，而傳回的 `getUsage()` 則反映了這兩次呼叫的總和。

```java
ChatResponse response = chatClient.prompt("What is the weather in Paris?")
		.tools(new WeatherTools())
		.call()
		.chatResponse();

// 工具呼叫迴圈中所有模型呼叫的累計值
Usage usage = response.getMetadata().getUsage();
int totalTokens = usage.getTotalTokens();
```

累計總數是透過 `org.springframework.ai.support.UsageCalculator` 計算的，它會加總標準 token 數量和統一快取指標（`getCacheReadInputTokens()` / `getCacheWriteInputTokens()`）。

::: warning
特定提供者的原生使用量物件無法跨回應合併。
因此，一旦使用量在多個模型呼叫中進行了彙總（例如在工具呼叫迴圈之後），`getNativeUsage()` 就會傳回 `null`；它僅針對單次呼叫的回應予以保留。
如果你需要提供者的原生使用量物件，請從單一 `ChatModel` 呼叫中讀取，而不是從多步驟 `ChatClient` 互動中讀取。
:::