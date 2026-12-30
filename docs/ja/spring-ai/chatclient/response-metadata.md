# チャットレスポンスメタデータ

OpenAIのChatGPTなどのAIを使用するとリソースが消費され、APIを介して行われたAIへのリクエストや使用状況に基づいて、AIプロバイダーからメトリクスが返されます。
消費量は通常、特定のリクエスト数や月単位などの所定の期間内に使用されたトークン数という形で表され、AIプロバイダーはこの消費量を測定して制限をリセットします。
レート制限は、AIプロバイダーへのサインアップ時に選択したプランによって直接決まります。
例えば、リンク先のOpenAIの[レート制限](https://platform.openai.com/docs/guides/rate-limits?context=tier-free)および[プラン](https://openai.com/pricing#language-models)で詳細を確認できます。

AI（モデル）の消費量や一般的な使用状況の把握に役立てるため、Spring AIはAIプロバイダーのAPIから返されるメタデータをイントロスペクト（内省）するためのAPIを提供しています。

Spring AIは、これらのメトリクスを調査するための主要な3つの型を定義しています：`ChatResponseMetadata`、`RateLimit`、`Usage` です。
これらの型はすべて、AIリクエストによって開始され返される `ChatResponse` からプログラムでアクセスできます。

## `ChatResponseMetadata` {#ChatResponseMetadata}

`ChatResponseMetadata` のインスタンスは、AIプロバイダーのAPIを通じてAIリクエストが行われ、AIレスポンスが返されると、Spring AIによって自動的に作成されます。
`ChatResponse` からAIプロバイダーのメタデータにアクセスするには、次のようにします。

**`ChatResponse` から `ChatResponseMetadata` へのアクセス**

```java
ChatResponse response = chatModel.call(prompt);

ChatResponseMetadata metadata = response.getMetadata();

String id = metadata.getId();
String model = metadata.getModel();
RateLimit rateLimit = metadata.getRateLimit();
Usage usage = metadata.getUsage();
PromptMetadata promptMetadata = metadata.getPromptMetadata();
```

AIを使用する独自のSpringアプリケーションのレート制限を行ったり、トークン使用量に影響を与える `Prompt` のサイズを自動的かつインテリジェントにリアルタイムで制限したりすることが想像できるでしょう。
最低限の使い方としても、これらのメトリクスを収集して消費量を監視・レポートすることができます。

## Rate Limit {#RateLimit}

`RateLimit` インターフェースは、AIリクエストを行う際のAPI使用状況に関してAIプロバイダーから返される実際の情報へのアクセスを提供します。

**`RateLimit` インターフェース**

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

`requestsLimit` と `requestsRemaining` は、サインアップ時に選択したAIプロバイダーのプランに基づいて、所定の期間内に実行可能な合計AIリクエスト数と残りの残量を表します。
`requestsReset` は、期間が満了し、選択したプランに基づいて制限がリセットされるまでの時間（`Duration`）を返します。
`tokensLimit`、`tokensRemaining`、`tokensReset` のメソッドも同様ですが、リクエスト数ではなくトークンの制限、残量、リセットに焦点を当てています。

**`ChatResponseMetadata` から `RateLimit` へのアクセス**

```java
RateLimit rateLimit = metadata.getRateLimit();

Long tokensRemaining = rateLimit.getTokensRemaining();

// RateLimit メタデータを使用して処理を行う
```

[OpenAI](https://developers.openai.com/api/docs/guides/rate-limits#rate-limits-in-headers) などのAIプロバイダーは、REST APIレスポンスのHTTPヘッダーにレート制限情報を返します。
モデル実装がそれらのヘッダーをマッピングしている場合、それらは `RateLimit` を通じて公開されます。

サポート状況はモデル実装によって異なります。
レート制限情報が利用できない場合、`getRateLimit()` はアクセサーが `null` ではなくゼロを返す `EmptyRateLimit` を返します。
レート制限が存在しない状態と実際のゼロ値とを区別するには、`instanceof EmptyRateLimit` を使用してください。

## Usage {#Usage}

`Usage` データは、`ChatResponseMetadata` オブジェクトから取得できます。
`Usage` インターフェースは次のように定義されています：

**`Usage` インターフェース**

```java
interface Usage {

	Integer getPromptTokens();

	Integer getCompletionTokens();

	default Integer getTotalTokens() { ... }

	Object getNativeUsage();

}
```

メソッド名は自明です。これらは、AIが `Prompt` を処理してレスポンスを生成するために必要としたトークン数を示します。
`totalTokens` は `promptTokens` と `completionTokens` の合計です。
Spring AIはこれをデフォルトで計算しますが、OpenAIなどのプロバイダーからのAIレスポンスにもこの情報が含まれて返されます。

### ChatModel での使用 {#_using_with_chatmodel}

以下は、OpenAIのChatModelを使用して使用量を追跡する方法を示す完全な例です：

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

		// 標準の使用量メトリクスを取得
		System.out.println("Prompt Tokens: " + usage.getPromptTokens());
		System.out.println("Completion Tokens: " + usage.getCompletionTokens());
		System.out.println("Total Tokens: " + usage.getTotalTokens());

		// 詳細なトークン情報を含むOpenAIのネイティブ使用量データにアクセス
		if (usage.getNativeUsage() instanceof com.openai.models.completions.CompletionUsage nativeUsage) {

			// プロンプトトークンの詳細情報
			nativeUsage.promptTokensDetails().ifPresent(details -> {
				System.out.println("Prompt Tokens Details:");
				details.audioTokens().ifPresent(tokens -> System.out.println("- Audio Tokens: " + tokens));
				details.cachedTokens().ifPresent(tokens -> System.out.println("- Cached Tokens: " + tokens));
			});

			// コンプリーショントークンの詳細情報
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

### ChatClient での使用 {#_using_with_chatclient}

`ChatClient` を使用している場合は、`ChatResponse` オブジェクトを使用して使用量情報にアクセスできます：

```java
ChatResponse response = chatClient.prompt("What is the weather like today?")
		.call()
		.chatResponse();

Usage usage = response.getMetadata().getUsage();
```

## プロンプトキャッシュの使用量メトリクス {#_prompt_cache_usage_metrics}

プロンプトキャッシングをサポートしているプロバイダーの場合、`Usage` インターフェースはプロバイダー固有のキャストを必要とせずにキャッシュメトリクスへの統合アクセスを提供します：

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

これらのメソッドは、プロンプトキャッシングをサポートしていないプロバイダーに対しては `null` を返します。

以下の表は、プロバイダーごとのプロンプトキャッシュメトリクスの対応状況を示しています：

| プロバイダー | キャッシュ読み取りトークン | キャッシュ書き込みトークン |
| --- | --- | --- |
| Anthropic | Yes | Yes (`cacheCreationInputTokens`) |
| AWS Bedrock | Yes | Yes |
| OpenAI | Yes (`cachedTokens`) | No |
| Google Gemini | Yes (`cachedContentTokenCount`) | No |
| DeepSeek | No | No |
| Mistral | No | No |
| Ollama | No | No |
| Quixotic AI Jinfer | Yes | No |

::: info
プロバイダー固有の詳細なキャッシュメトリクス（Geminiにおけるモダリティごとのキャッシュ内訳など）を取得するには、`getNativeUsage()` を使用してプロバイダーのネイティブな使用量オブジェクトにアクセスしてください。
:::

## マルチステップフロー全体での累積使用量 {#_cumulative_usage_across_multi_step_flows}

ツール呼び出しループなどのマルチステップフローを介してレスポンスが生成される場合、`getUsage()` は最後の呼び出しだけでなく、そのやり取りにおけるすべてのモデル呼び出し全体の**累積**トークン使用量をレポートします。
たとえば、1回のツール呼び出しをトリガーする `ChatClient` の会話では少なくとも2回のモデル呼び出しが実行され、返される `getUsage()` には両方の合計が反映されます。

```java
ChatResponse response = chatClient.prompt("What is the weather in Paris?")
		.tools(new WeatherTools())
		.call()
		.chatResponse();

// ツール呼び出しループ内のすべてのモデル呼び出しの累積
Usage usage = response.getMetadata().getUsage();
int totalTokens = usage.getTotalTokens();
```

累積合計は、標準のトークン数と統合キャッシュメトリクス（`getCacheReadInputTokens()` / `getCacheWriteInputTokens()`）を合算する `org.springframework.ai.support.UsageCalculator` を介して計算されます。

::: warning
プロバイダー固有のネイティブな使用量オブジェクトは、レスポンス間でマージできません。
そのため、複数のモデル呼び出しにわたって使用量が集計された場合（例えばツール呼び出しループの後など）、`getNativeUsage()` は `null` を返します。これは単一呼び出しのレスポンスに対してのみ保持されます。
プロバイダー固有のネイティブな使用量オブジェクトが必要な場合は、マルチステップの `ChatClient` によるやり取りではなく、個々の `ChatModel` 呼び出しから読み取ってください。
:::