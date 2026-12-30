# 再帰的 Advisor

再帰的 Advisor（Recursive advisor）は、単一の `ChatClient` 呼び出し内で Advisor チェーンの残りの部分を複数回呼び出します。
これは、モデルに対するあらゆるループ処理の基本パターンです。

- モデルが要求しなくなるまでツールを実行する
- 構造化出力を検証し、無効な場合は再度要求する
- 回答を評価し、より良い回答を再度要求する
- 変更されたリクエストで再試行する

![再帰的 Advisor](/spring-ai/spring-ai-advisor-recursive.svg)

## 仕組み {#_how_it_works}

`CallAdvisorChain.copy(CallAdvisor after)` は、現在のチェーン内で `after` の後続にある Advisor で構成された新しいチェーンを返します。
再帰的 Advisor は、ラウンドごとに `copy(this)` で作成されたそのようなコピーを1回呼び出します。

- 再帰的 Advisor より前にある Advisor は、呼び出しごとに1回実行されます。
- その後ろにある Advisor とモデルはラウンドごとに実行され、各ラウンドを監視および変更できます。
- 再帰的 Advisor はネスト可能です。2つの再帰的 Advisor の後にある Advisor は、両方の全ラウンドで実行されます。
- 各ラウンドは、再帰的 Advisor がコピーに渡すリクエストから開始されます。
  それ以前のラウンドで後続の Advisor がリクエストに加えた変更は、そこには含まれません。
- 各ラウンドは、チェーンの他の呼び出しと同様に監視されます。

再帰的 Advisor の後続の Advisor はリピータブル（繰り返し実行可能）である必要があります。[Advisors Run More Than Once](./index.md#advisors-repeatable) を参照してください。

ラウンドごとに新しいコピーを作成してください。
チェーンは実行されると消費されます。各 Advisor はチェーンから次の Advisor を取り出すため、一度実行されたチェーンは再実行できません。

ストリーミングの場合、`StreamAdvisorChain.copy(StreamAdvisor after)` が同様の動作を行います。

順序によってどの Advisor が繰り返されるかが決まるため、慎重に選択してください。[Order](./index.md#_order) を参照してください。
例えば、`ToolCallingAdvisor` は `HIGHEST_PRECEDENCE + 300` で実行されるため、その後に配置されたメモリはすべてのツールラウンドを参照できます。

## 再帰的 Advisor の作成 {#_writing_a_recursive_advisor}

以下の Advisor は、モデルが空の回答を返した場合に、指定された最大回数までモデルに再問い合わせを行います。

```java
public class RetryOnEmptyAnswerAdvisor implements CallAdvisor {

	private final int maxRetries;

	public RetryOnEmptyAnswerAdvisor(int maxRetries) {
		this.maxRetries = maxRetries;
	}

	@Override
	public ChatClientResponse adviseCall(ChatClientRequest request, CallAdvisorChain chain) {
		UsageAccumulator usage = new UsageAccumulator();
		ChatClientResponse response = chain.copy(this).nextCall(request);
		usage.addRoundResponse(response.chatResponse());

		for (int retry = 0; retry < this.maxRetries && isEmpty(response); retry++) {
			response = chain.copy(this).nextCall(request);
			usage.addRoundResponse(response.chatResponse());
		}
		return usage.applyAccumulatedUsage(response);
	}

	private boolean isEmpty(ChatClientResponse response) {
		ChatResponse chatResponse = response.chatResponse();
		return chatResponse == null || chatResponse.getResult() == null
				|| !StringUtils.hasText(chatResponse.getResult().getOutput().getText());
	}

	@Override
	public String getName() {
		return "RetryOnEmptyAnswerAdvisor";
	}

	@Override
	public int getOrder() {
		return Ordered.LOWEST_PRECEDENCE - 1000;
	}
}
```

### トークン使用量の累積 {#_accumulating_token_usage}

再帰的 Advisor はモデルを複数回呼び出しますが、返されるレスポンスは最後のラウンドのものです。
すべてのラウンドの使用量をレポートするには、この例のように `UsageAccumulator` を使用して収集します。

- `adviseCall(…)` の呼び出しごとに1つの `UsageAccumulator` を作成します。
  ストリーミングの場合は、各サブスクリプションが独自のインスタンスを持つように `Flux.defer(…)` 内で作成します。
- 各ラウンドのレスポンスを `addRoundResponse(…)` で追加します。
- `applyAccumulatedUsage(…)` を使用して、合計使用量が適用された最後のレスポンスを返します。

`UsageAccumulator` は、`org.springframework.ai.support` パッケージの `UsageCalculator`（`accumulateResponseUsage` および `withUsage`）を使用します。
[Cumulative Usage Across Multi-Step Flows](../chatclient/response-metadata.md#_cumulative_usage_across_multi_step_flows) を参照してください。

## 組み込みの再帰的 Advisor {#_built_in_recursive_advisors}

### `ToolCallingAdvisor` {#toolcallingadvisor}

`ToolCallingAdvisor` はツール呼び出しループを実行します。
`ChatClient` は、無効化されている場合やチェーンにすでに `ToolAdvisor` が含まれている場合を除き、呼び出しごとにこれを登録します。

- チェーンの残りの部分を呼び出し、モデルが要求したツールを実行し、その結果を用いて再度チェーンの残りの部分を呼び出す処理を、`ToolExecutionEligibilityChecker` がこれ以上のツール呼び出しを見つけなくなるまで繰り返します。
- ツールが結果を直接返すように設定されている場合、ループを終了し、モデルに送信することなくツールの結果を返します。
- `call()` と `stream()` の両方をサポートしています。
- 全ラウンドのトークン使用量を累積します。
- `ToolAdvisor` マーカーインターフェースを実装しているため、登録したサブクラスによってデフォルトのものが置き換えられます。

独自に設定する場合は、独自のインスタンスを登録します。

```java
var toolCallingAdvisor = ToolCallingAdvisor.builder()
	.toolCallingManager(toolCallingManager)
	.build();

var chatClient = ChatClient.builder(chatModel)
	.defaultAdvisors(toolCallingAdvisor)
	.build();
```

オプションや拡張ポイントについては [ToolCallingAdvisor](../tools/tool-calling-advisor.md)、概念については [The Tool Calling Loop](../tools/loop.md)、サブクラスについては [Tool Search](../tools/tool-search.md) を参照してください。

### `StructuredOutputValidationAdvisor` {#structured-output-validation-advisor}

`StructuredOutputValidationAdvisor` は、JSON スキーマに対して回答を検証し、一致しない場合は再度問い合わせます。

- `outputType(…)` を使用して型からスキーマを導出するか、`outputJsonSchema(…)` を使用してスキーマを受け取ります。
  この2つのオプションは排他的です。
- 回答が一致しない場合、検証エラーをユーザーメッセージに追加し、チェーンの残りの部分を再度呼び出します。
- `maxRepeatAttempts(…)` は、初回の呼び出し後に再試行する回数を設定します（デフォルトは 3）。そのため、モデルは最大4回呼び出されます。
- モデルがツールを要求したラウンドは検証せず、ツール呼び出し Advisor に返します。
- 回答が [ガードレールによる拒否](../resilience/guardrails.md#_refusals)（guardrail refusal）である場合、またはプロバイダーのセーフティフィルターによって回答が停止された場合は、再問い合わせを行わずに停止します。
- すべての試行のトークン使用量を累積します。
- `call()` のみをサポートしています。`stream()` を使用すると、`UnsupportedOperationException` で失敗します。

デフォルトの順序である `LOWEST_PRECEDENCE - 2000` は、モデル呼び出しの直前に配置されるため、再試行時はモデル呼び出しのみが繰り返されます。

```java
var validationAdvisor = StructuredOutputValidationAdvisor.builder()
	.outputType(ActorFilms.class)
	.maxRepeatAttempts(3)
	.build();

var chatClient = ChatClient.builder(chatModel)
	.defaultAdvisors(validationAdvisor)
	.build();
```

ほとんどのアプリケーションではこれを直接登録せず、単一の `entity(…)` 呼び出しに対して有効化します。

```java
ActorFilms actorFilms = chatClient.prompt()
	.user("Generate the filmography for a random actor.")
	.call()
	.entity(ActorFilms.class, spec -> spec.validateSchema());
```

[Schema Validation and Self-Correction](../structured-output/validation.md) を参照してください。