# チャットレスポンスのメタデータ

OpenAIのChatGPTなどのAIを利用するとリソースが消費され、APIを介して行われたAIへのリクエストや使用状況に基づいて、AIプロバイダーからメトリクスが返されます。
消費量は通常、特定のリクエスト数や一定期間（月単位など）で使用されたトークン数の形式をとり、AIプロバイダーはこれを使用して消費量を測定し、制限をリセットします。
レート制限（Rate limit）は、AIプロバイダーに登録した際のプランによって直接決定されます。
たとえば、OpenAIの[レート制限](https://platform.openai.com/docs/guides/rate-limits?context=tier-free)や[プラン](https://openai.com/pricing#language-models)の詳細は、各リンクから確認できます。

AI（モデル）の消費量や一般的な利用状況に関する洞察を得られるように、Spring AIはAIプロバイダーがAPIで返すメタデータをイントロスペクト（取得）するためのAPIを提供しています。

Spring AIは、これらのメトリクスを調査するための主要な3つの型を定義しています：`ChatResponseMetadata`、`RateLimit`、`Usage`。
これらの型はすべて、AIリクエストによって開始され返された`ChatResponse`からプログラムでアクセスできます。

## `ChatResponseMetadata` {#ChatResponseMetadata}

`ChatResponseMetadata`のインスタンスは、AIプロバイダーのAPI経由でAIリクエストが行われ、AIレスポンスが返されると、Spring AIによって自動的に作成されます。
次のようにして、`ChatResponse`からAIプロバイダーのメタデータにアクセスできます。

**`ChatResponse`から`ChatResponseMetadata`にアクセスする**

```java
ChatResponse response = chatModel.call(prompt);

ChatResponseMetadata metadata = response.getMetadata();

String id = metadata.getId();
String model = metadata.getModel();
RateLimit rateLimit = metadata.getRateLimit();
Usage usage = metadata.getUsage();
PromptMetadata promptMetadata = metadata.getPromptMetadata();
```

これにより、AIを使用する独自のSpringアプリケーションのレート制限を行ったり、トークン使用量に影響する`Prompt`サイズを自動的、インテリジェント、かつリアルタイムに制限したりすることが考えられます。
少なくとも、これらのメトリクスを収集して、消費量を監視およびレポートすることができます。

## Rate Limit {#RateLimit}

`RateLimit`インターフェースは、AIリクエストを行う際のAPI使用状況に関してAIプロバイダーから返される実際の情報へのアクセスを提供します。

**`RateLimit`インターフェース**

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

`requestsLimit`と`requestsRemaining`により、登録時に選択したAIプロバイダーのプランに基づいて、合計で実行可能なAIリクエスト数と、所定の期間内に残っているリクエスト数を知ることができます。
`requestsReset`は、その期間が満了し、選択したプランに基づいて制限がリセットされるまでの時間（`Duration`）を返します。
`tokensLimit`、`tokensRemaining`、`tokensReset`のメソッドも同様ですが、リクエスト数ではなくトークンの制限、残量、リセットに焦点を当てています。

**`ChatResponseMetadata`から`RateLimit`にアクセスする**

```java
RateLimit rateLimit = metadata.getRateLimit();

Long tokensRemaining = rateLimit.getTokensRemaining();

// RateLimitメタデータを使用して何らかの処理を行う
```

[OpenAI](https://platform.openai.com/docs/guides/rate-limits/rate-limits-in-headers)などのAIプロバイダーは、REST APIレスポンスのHTTPヘッダーでレート制限情報を返します。
モデルの実装がこれらのヘッダーをマッピングしている場合、それらは`RateLimit`を通じて公開されます。

サポート状況はモデルの実装によって異なります。
レート制限情報が利用できない場合、`getRateLimit()`はアクセサーが`null`ではなくゼロを返す`EmptyRateLimit`を返します。
レート制限が存在しないことと実際のゼロ値とを区別するには、`instanceof EmptyRateLimit`を使用してください。

## Usage {#Usage}

`Usage`（使用量）データは、`ChatResponseMetadata`オブジェクトから取得できます。
`Usage`インターフェースは次のように定義されています。

**`Usage`インターフェース**

```java
interface Usage {

	Integer getPromptTokens();

	Integer getCompletionTokens();

	default Integer getTotalTokens() { ... }

	Object getNativeUsage();

}
```

メソッド名は自明であり、AIが`Prompt`を処理してレスポンスを生成するために必要としたトークン数を示します。
`totalTokens`は`promptTokens`と`completionTokens`の合計です。
Spring AIはデフォルトでこれを計算しますが、OpenAIなどのプロバイダーからのAIレスポンスでもこの情報が返されます。

### ChatModelでの使用 {#_using_with_chatmodel}

OpenAIのChatModelを使用して使用量を追跡する方法を示す完全な例を以下に示します。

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
		// チャットプロンプトを作成
		Prompt prompt = new Prompt("What is the weather like today?");

		// チャットレスポンスを取得
		ChatResponse response = this.chatModel.call(prompt);

		// 使用量情報にアクセス
		Usage usage = response.getMetadata().getUsage();

		// 標準的な使用量メトリクスを取得
		System.out.println("Prompt Tokens: " + usage.getPromptTokens());
		System.out.println("Completion Tokens: " + usage.getCompletionTokens());
		System.out.println("Total Tokens: " + usage.getTotalTokens());

		// 詳細なトークン情報を含むOpenAIネイティブの使用量データにアクセス
		if (usage.getNativeUsage() instanceof com.openai.models.completions.CompletionUsage nativeUsage) {

			// プロンプトトークンの詳細情報
			nativeUsage.promptTokensDetails().ifPresent(details -> {
				System.out.println("Prompt Tokens Details:");
				details.audioTokens().ifPresent(tokens -> System.out.println("- Audio Tokens: " + tokens));
				details.cachedTokens().ifPresent(tokens -> System.out.println("- Cached Tokens: " + tokens));
			});

			// 補完（Completion）トークンの詳細情報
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

### ChatClientでの使用 {#_using_with_chatclient}

`ChatClient`を使用している場合は、`ChatResponse`オブジェクトを使用して使用量情報にアクセスできます。

```java
ChatResponse response = chatClient.prompt("What is the weather like today?")
		.call()
		.chatResponse();

Usage usage = response.getMetadata().getUsage();
```

## プロンプトキャッシュの使用量メトリクス {#_prompt_cache_usage_metrics}

プロンプトキャッシュをサポートするプロバイダーの場合、`Usage`インターフェースはプロバイダー固有のキャストを必要とせずにキャッシュメトリクスへの統合アクセスを提供します。

```java
Usage usage = response.getMetadata().getUsage();

// 統合キャッシュメトリクス — すべてのプロバイダーで動作
Long cacheReadTokens = usage.getCacheReadInputTokens();
Long cacheWriteTokens = usage.getCacheWriteInputTokens();

if (cacheReadTokens != null && cacheReadTokens > 0) {
	System.out.println("Cache hit: " + cacheReadTokens + " tokens read from cache");
}
if (cacheWriteTokens != null && cacheWriteTokens > 0) {
	System.out.println("Cache write: " + cacheWriteTokens + " tokens written to cache");
}
```

これらのメソッドは、プロンプトキャッシュをサポートしていないプロバイダーでは`null`を返します。

以下の表は、プロバイダー別のプロンプトキャッシュメトリクスの対応状況を示しています。

| プロバイダー | キャッシュ読み取りトークン | キャッシュ書き込みトークン |
| --- | --- | --- |
| Anthropic | Yes | Yes (`cacheCreationInputTokens`) |
| AWS Bedrock | Yes | Yes |
| OpenAI | Yes (`cachedTokens`) | No |
| Google Gemini | Yes (`cachedContentTokenCount`) | No |
| DeepSeek | No | No |
| Mistral | No | No |
| Ollama | No | No |
| Qxotic jinfer | Yes | No |

::: info
プロバイダー固有の詳細なキャッシュメトリクス（Geminiにおけるモダリティごとのキャッシュの内訳など）を取得するには、`getNativeUsage()`を使用してプロバイダーのネイティブな使用量オブジェクトにアクセスしてください。
:::

## マルチステップフロー全体の累積使用量 {#_cumulative_usage_across_multi_step_flows}

ツール呼び出し（tool-calling）ループのようなマルチステップフローを通じてレスポンスが生成される場合、`getUsage()`は最後の呼び出しだけでなく、そのやり取りにおけるすべてのモデル呼び出しの**累積**トークン使用量を報告します。
たとえば、1回のツール呼び出しをトリガーする`ChatClient`の会話では、少なくとも2回のモデル呼び出しが実行され、返される`getUsage()`は両方の合計を反映します。

```java
ChatResponse response = chatClient.prompt("What is the weather in Paris?")
		.tools(new WeatherTools())
		.call()
		.chatResponse();

// ツール呼び出しループ内のすべてのモデル呼び出しにおける累積値
Usage usage = response.getMetadata().getUsage();
int totalTokens = usage.getTotalTokens();
```

累積合計は`org.springframework.ai.support.UsageCalculator`を介して計算され、標準のトークン数と統合キャッシュメトリクス（`getCacheReadInputTokens()` / `getCacheWriteInputTokens()`）を合算します。

::: warning
プロバイダー固有のネイティブ使用量オブジェクトは、複数のレスポンス間でマージできません。
そのため、（ツール呼び出しループの後など）複数のモデル呼び出しにわたって使用量が集計されると、`getNativeUsage()`は`null`を返します。これは単一呼び出しのレスポンスに対してのみ保持されます。
プロバイダーのネイティブ使用量オブジェクトが必要な場合は、マルチステップの`ChatClient`のやり取りからではなく、個別の`ChatModel`呼び出しから読み取ってください。
:::