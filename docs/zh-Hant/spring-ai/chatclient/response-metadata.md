# Chat Response 元資料

使用 AI（例如 OpenAI 的 ChatGPT）會消耗資源，並根據透過 API 向 AI 發出的請求與使用情況，產生由 AI 提供者傳回的指標。
消耗通常以特定時間範圍內（例如每月）發出的請求數或使用的 Token 數來呈現，AI 提供者利用這些指標來衡量消耗情況並重設上限。
您的速率限制（rate limits）會直接取決於您向 AI 提供者註冊時選擇的方案。
例如，您可以點擊連結查看 OpenAI 的[速率限制](https://platform.openai.com/docs/guides/rate-limits?context=tier-free)與[方案](https://openai.com/pricing#language-models)詳細資訊。

為了協助您深入洞察 AI（模型）的消耗情況與一般使用狀況，Spring AI 提供了一個 API，用於反省（introspect）AI 提供者在其 API 中傳回的元資料。

Spring AI 定義了 3 個主要型別來檢查這些指標：`ChatResponseMetadata`、`RateLimit` 以及 `Usage`。
所有這些型別都可以透過 AI 請求發起後所傳回的 `ChatResponse` 以程式化方式存取。

## `ChatResponseMetadata` {#ChatResponseMetadata}

當透過 AI 提供者的 API 發出 AI 請求並傳回 AI 回應時，Spring AI 會自動建立一個 `ChatResponseMetadata` 執行個體。
您可以透過 `ChatResponse` 存取 AI 提供者的元資料：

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

您可以想像，您可以透過自動化、智慧化且即時的方式，對自己使用 AI 的 Spring 應用程式進行速率限制，或是限制會影響 Token 用量的 `Prompt` 大小。
至少，您可以單純收集這些指標來監控並回報您的用量。

## 速率限制 (Rate Limit) {#RateLimit}

`RateLimit` 介面提供了存取發出 AI 請求時 AI 提供者所傳回的 API 實際使用量資訊。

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

`requestsLimit` 與 `requestsRemaining` 能讓您了解根據註冊時選擇的 AI 提供者方案，在給定時間範圍內總共可以發出多少次 AI 請求，以及剩餘的額度。
`requestsReset` 傳回一個 `Duration`，表示在時間範圍到期並根據您所選方案重設限制之前所剩餘的時間。
`tokensLimit`、`tokensRemaining` 與 `tokensReset` 方法與其類似，但關注的是 Token 的限制、餘額與重設。

**從 `ChatResponseMetadata` 存取 `RateLimit`**

```java
RateLimit rateLimit = metadata.getRateLimit();

Long tokensRemaining = rateLimit.getTokensRemaining();

// 對 RateLimit 元資料進行處理
```

像是 [OpenAI](https://developers.openai.com/api/docs/guides/rate-limits#rate-limits-in-headers) 等 AI 提供者會在 REST API 回應的 HTTP 標頭中傳回速率限制資訊。
若模型實作對這些標頭進行了對應，它們就會透過 `RateLimit` 公開出來。

支援程度因模型實作而異。
當無法取得速率限制資訊時，`getRateLimit()` 會傳回一個 `EmptyRateLimit`，其存取子會傳回零而非 `null`。
請使用 `instanceof EmptyRateLimit` 來區分不存在的速率限制與實際為零的值。

## 用量 (Usage) {#Usage}

`Usage` 資料可以從 `ChatResponseMetadata` 物件中取得。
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

這些方法名稱相當直觀：它們指出了 AI 處理 `Prompt` 與產生回應所需的 Token 數。
`totalTokens` 是 `promptTokens` 與 `completionTokens` 的總和。
Spring AI 預設會計算此值，但 OpenAI 等提供者也會在 AI 回應中直接傳回此資訊。

### 與 ChatModel 搭配使用 {#_using_with_chatmodel}

以下是一個完整範例，展示如何使用 OpenAI 的 ChatModel 來追蹤用量：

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
		// 建立聊天提示詞
		Prompt prompt = new Prompt("What is the weather like today?");

		// 取得聊天回應
		ChatResponse response = this.chatModel.call(prompt);

		// 存取用量資訊
		Usage usage = response.getMetadata().getUsage();

		// 取得標準用量指標
		System.out.println("Prompt Tokens: " + usage.getPromptTokens());
		System.out.println("Completion Tokens: " + usage.getCompletionTokens());
		System.out.println("Total Tokens: " + usage.getTotalTokens());

		// 存取包含詳細 token 資訊的原生 OpenAI 用量資料
		if (usage.getNativeUsage() instanceof com.openai.models.completions.CompletionUsage nativeUsage) {

			// 詳細 prompt token 資訊
			nativeUsage.promptTokensDetails().ifPresent(details -> {
				System.out.println("Prompt Tokens Details:");
				details.audioTokens().ifPresent(tokens -> System.out.println("- Audio Tokens: " + tokens));
				details.cachedTokens().ifPresent(tokens -> System.out.println("- Cached Tokens: " + tokens));
			});

			// 詳細 completion token 資訊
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

若您使用 `ChatClient`，可以透過 `ChatResponse` 物件存取用量資訊：

```java
ChatResponse response = chatClient.prompt("What is the weather like today?")
		.call()
		.chatResponse();

Usage usage = response.getMetadata().getUsage();
```

## Prompt 快取用量指標 {#_prompt_cache_usage_metrics}

對於支援 Prompt 快取（Prompt Caching）的提供者，`Usage` 介面提供了對快取指標的統一存取，無需針對特定提供者進行型別轉換：

```java
Usage usage = response.getMetadata().getUsage();

// 統一快取指標 — 適用於所有提供者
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

下表顯示了各提供者對 Prompt 快取指標的支援情況：

| 提供者 | 快取讀取 Token (Cache Read Tokens) | 快取寫入 Token (Cache Write Tokens) |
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
如需詳細的提供者特定快取指標（例如 Gemini 中依模態區分的快取細分），請使用 `getNativeUsage()` 存取提供者的原生用量物件。
:::

## 多步驟流程中的累積用量 {#_cumulative_usage_across_multi_step_flows}

當回應是透過多步驟流程（例如工具呼叫循環，tool-calling loop）產生時，`getUsage()` 會回報該次互動中每次模型呼叫的**累積** Token 用量，而不僅僅是最後一次呼叫的用量。
例如，觸發一次工具呼叫的 `ChatClient` 對話至少會執行兩次模型呼叫，而傳回的 `getUsage()` 會反映這兩次呼叫的總和。

```java
ChatResponse response = chatClient.prompt("What is the weather in Paris?")
		.tools(new WeatherTools())
		.call()
		.chatResponse();

// 工具呼叫循環中所有模型呼叫的累積值
Usage usage = response.getMetadata().getUsage();
int totalTokens = usage.getTotalTokens();
```

累積總額是透過 `org.springframework.ai.support.UsageCalculator` 計算的，它會加總標準 Token 計數與統一快取指標（`getCacheReadInputTokens()` / `getCacheWriteInputTokens()`）。

::: warning
特定提供者的原生用量物件無法在多個回應之間進行合併。
因此，一旦用量在多於一次的模型呼叫中進行了彙總（例如在工具呼叫循環之後），`getNativeUsage()` 就會傳回 `null`；它僅在單次呼叫的回應中保留。
若您需要提供者的原生用量物件，請從單獨的 `ChatModel` 呼叫中讀取，而不是從多步驟的 `ChatClient` 互動中讀取。
:::