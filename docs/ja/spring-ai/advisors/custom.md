---
title: "Advisor の作成"
---

# Advisor の作成 {#_title}

独自に作成した Advisor は、組み込みの Advisor と同様に、登録されたすべての `ChatClient` 呼び出しに参加します。
このページでは、独自の Advisor を作成する方法を説明します。
Advisor チェーン、順序（order）、コンテキストについて解説している [Advisors](./index.md) を先にお読みください。

## インターフェースの選択 {#_choosing_an_interface}

| インターフェース | 使用するケース |
| --- | --- |
| `BaseAdvisor` | モデル呼び出しの前にリクエストを変更または検査し、呼び出しの後にレスポンスを変更または検査する場合。`before(…)` と `after(…)` を実装すると、`BaseAdvisor` がそれらに基づいて `call()` と `stream()` の両方を実装します。 |
| `CallAdvisor` および `StreamAdvisor` | チェーンの残りの呼び出しを制御する必要がある場合。例えば、チェーンを呼び出さずに回答する、複数回呼び出す、ストリーミングレスポンスのストリームを変換する場合などです。`call()` と `stream()` の両方をサポートするには、両方のインターフェースを実装します。 |

すべての Advisor は、ログや監視（observations）に表示される `getName()` による名前と、`getOrder()` による順序を持ちます。

## 順序（Order）の選択 {#_choosing_an_order}

順序によって Advisor が実行される位置が決まります。[Order](./index.md#_order) を参照してください。

- `ToolCallingAdvisor.DEFAULT_ORDER`（`HIGHEST_PRECEDENCE + 300`）より小さい順序を指定すると、Advisor はツールループの前に配置されます。呼び出しごとに1回だけ実行され、最初のリクエストと最終的なレスポンスのみを参照します。
- それより大きい順序を指定すると、ツールループの内部に配置されます。ツールの各ラウンドごとに実行され、各中間リクエストとレスポンスを参照します。
- `LOWEST_PRECEDENCE` に近い順序を指定すると、モデル呼び出しの直前に配置されます。

これはチェーン内の他の再帰的 Advisor（recursive advisor）にも同様に当てはまります。その後に配置された Advisor は、そのラウンドごとに実行されます。

ユーザーが作成した Advisor を他の Advisor と組み合わせる可能性があるため、コンストラクターまたはビルダーを通じてユーザーが順序を変更できるようにしてください。

## リクエストの変更: Re-Reading Advisor {#_changing_the_request_a_re_reading_advisor}

[Re-Reading](https://arxiv.org/pdf/2309.06275) テクニックは、質問を繰り返すことでモデルの推論能力を向上させます。

```text
{Input_Query}
Read the question again: {Input_Query}
```

`BaseAdvisor` では `before(…)` でこれを適用します。

```java
public class ReReadingAdvisor implements BaseAdvisor {

	private static final String TEMPLATE = """
			{query}
			Read the question again: {query}
			""";

	private final int order;

	public ReReadingAdvisor(int order) {
		this.order = order;
	}

	@Override
	public ChatClientRequest before(ChatClientRequest request, AdvisorChain chain) {
		String augmentedText = PromptTemplate.builder()
			.template(TEMPLATE)
			.variables(Map.of("query", request.prompt().getUserMessage().getText()))
			.build()
			.render();
		return request.mutate()
			.prompt(request.prompt().augmentUserMessage(augmentedText))
			.build();
	}

	@Override
	public ChatClientResponse after(ChatClientResponse response, AdvisorChain chain) {
		return response;
	}

	@Override
	public int getOrder() {
		return this.order;
	}
}
```

`BaseAdvisor` はシンプルなクラス名を返す `getName()` を提供します。

## コンテキストを通じた状態の共有 {#_sharing_state_through_the_context}

コンテキストはリクエストとともにチェーンを下流へと進み、レスポンスとともに上流へと戻るため、Advisor は `before(…)` でリクエストのコンテキストにエントリを格納し、`after(…)` でレスポンスからそれを読み取ることができます。
以下の Advisor は、チェーンの残りの処理にかかる時間を計測します。

```java
public class TimingAdvisor implements BaseAdvisor {

	private static final Logger logger = LoggerFactory.getLogger(TimingAdvisor.class);

	private static final String START = TimingAdvisor.class.getName() + ".start";

	@Override
	public ChatClientRequest before(ChatClientRequest request, AdvisorChain chain) {
		return request.mutate().context(START, System.nanoTime()).build();
	}

	@Override
	public ChatClientResponse after(ChatClientResponse response, AdvisorChain chain) {
		long start = (Long) response.context().get(START);
		logger.info("Model call took {} ms", (System.nanoTime() - start) / 1_000_000);
		return response;
	}

	@Override
	public int getOrder() {
		return Ordered.LOWEST_PRECEDENCE - 1000;
	}
}
```

クラス名で始まる名前など、他の Advisor が誤って使用しないキーを使用してください。
ユーザーが `.advisors(a -> a.param(key, value))` で渡すパラメーターも同様に、`request.context()` から読み取ります。

呼び出しの状態は Advisor のフィールドではなく、コンテキスト内に保持してください。
Advisor の1つのインスタンスは、それが登録されている `ChatClient` のすべての呼び出し（同時に実行される呼び出しも含む）を処理します。

ループ内の Advisor が追加したエントリは、チェーンを下って戻るそのラウンドの残りの処理の間のみ存在します。
再帰的 Advisor は各ラウンドのリクエストを自身で構築するため、次のラウンドでそのエントリに依存しないでください。

## Advisor を再現可能（Repeatable）にする {#repeatable-advisors}

Advisor は、同一のユーザーリクエストに対して複数回実行されることがあります。直前の再帰的 Advisor の各ラウンドごとに実行され、アプリケーションがリクエストを再送信した際にも再び実行されます。
[Advisors Run More Than Once](./index.md#advisors-repeatable) で説明されているように、1回だけ実行された場合と同じ結果を返す必要があります。

| Advisor の処理内容 | 再現性を維持する方法 |
| --- | --- |
| リクエストまたはレスポンスの変更 | 受け取ったリクエストから変更内容を計算します。最後のメッセージがユーザーメッセージである、またはリクエストにユーザーメッセージが含まれていると想定しないでください。ツールループ内では、以降のラウンドのリクエストはツール結果で終了し、ラウンドの履歴を保持するメモリ Advisor より前では、それ以外の内容がほとんど含まれていない場合があります。 |
| タイマーの開始や呼び出しのカウントなど、呼び出しごとに1回だけ実行する必要がある処理 | 再帰的 Advisor より前、つまり `ToolCallingAdvisor.DEFAULT_ORDER` より小さい順序を Advisor に設定します。 |
| 通知の送信やストアへの書き込みなど、2回実行してはならない処理 | [session](../memory/session/index.md) 内のイベントなど、呼び出しよりも長く存続するストアに処理が完了したことを記録し、処理を実行する前にその記録を確認します。コンテキストだけでは不十分です。ラウンド間で引き継がれず、アプリケーションがリクエストを再送信すると失われるためです。 |

## 双方向の監視: Logging Advisor {#_observing_both_directions_a_logging_advisor}

Advisor がストリーミング呼び出しの完全なレスポンスを必要とする場合、`ChatClientMessageAggregator` を使用してストリームを集約できます。これにより、集約されたレスポンスでコールバックが呼び出され、チャンクは変更されずにそのまま渡されます。

```java
public class LoggingAdvisor implements CallAdvisor, StreamAdvisor {

	private static final Logger logger = LoggerFactory.getLogger(LoggingAdvisor.class);

	@Override
	public ChatClientResponse adviseCall(ChatClientRequest request, CallAdvisorChain chain) {
		logger.debug("request: {}", request);
		ChatClientResponse response = chain.nextCall(request);
		logger.debug("response: {}", response);
		return response;
	}

	@Override
	public Flux<ChatClientResponse> adviseStream(ChatClientRequest request, StreamAdvisorChain chain) {
		logger.debug("request: {}", request);
		return new ChatClientMessageAggregator().aggregateChatClientResponse(chain.nextStream(request),
				response -> logger.debug("response: {}", response));
	}

	@Override
	public String getName() {
		return "LoggingAdvisor";
	}

	@Override
	public int getOrder() {
		return 0;
	}
}
```

Spring AI には、このような設定可能な Advisor である `SimpleLoggerAdvisor` が含まれています。[Logging](../chatclient/advisors.md#_logging) を参照してください。

## モデルを使わずに応答する {#_answering_without_the_model}

`CallAdvisor` は、リクエストをブロックするなどの目的で、チェーンの残りを呼び出さずにレスポンスを返すことができます。
ガードレールでは、`ChatClient` や他の Advisor が拒否として認識できるように、`GuardrailRefusal.generation(text)` を使用して回答を構築する必要があります。[Guardrails](../resilience/guardrails.md) を参照してください。

```java
@Override
public ChatClientResponse adviseCall(ChatClientRequest request, CallAdvisorChain chain) {
	if (isBlocked(request.prompt().getUserMessage().getText())) {
		ChatResponse refusal = ChatResponse.builder()
			.generations(List.of(GuardrailRefusal.generation("I can't help with that request.")))
			.build();
		return ChatClientResponse.builder().chatResponse(refusal).context(request.context()).build();
	}
	return chain.nextCall(request);
}
```

このような Advisor には小さい順序値を割り当てて、他の Advisor やモデルの前に実行されるようにします。

## チェーンの残りを再呼び出しする {#_calling_the_rest_of_the_chain_again}

Advisor は、リトライやループ処理などのために、チェーンの残りを複数回呼び出すことができます。
その際、`chain.copy(this)` で作成された、自身の後ろから開始するチェーンのコピーを呼び出す必要があります。
[Recursive Advisors](./recursive.md) を参照してください。

## ストリーミング {#_streaming}

次の図に示すように、`BaseAdvisor` はストリーミング処理を自動的に処理します。

![BaseAdvisor が before() と after() を実行する仕組み](/spring-ai/spring-ai-advisor-call-stream.svg)

- `before(…)` は `getScheduler()`（デフォルトでは `Schedulers.boundedElastic()`）が返すスケジューラー上で実行されるため、ブロックする可能性があります。
- `after(…)` は、終了理由（finish reason）を含むチャンク（通常は最後のチャンク）に対してのみ実行されます。
  他のすべてのチャンクは変更されずにそのまま通過します。

独自に `StreamAdvisor` を実装する場合は、チャンクを配信するスレッドをブロックしないでください。
ブロッキング処理は別のスケジューラーに移動します。

```java
@Override
public Flux<ChatClientResponse> adviseStream(ChatClientRequest request, StreamAdvisorChain chain) {
	return Mono.just(request)
		.publishOn(Schedulers.boundedElastic())
		.map(this::augment) // データベースのクエリなど、ブロックする可能性があります
		.flatMapMany(chain::nextStream)
		.map(this::inspect); // 各チャンクに対して実行されます
}
```

## ベストプラクティス {#_best_practices}

- 各 Advisor には1つのタスクのみを持たせ、チェーン内で Advisor を組み合わせます。
- ツールループやメモリとの相対関係を考慮して順序を慎重に選択し、ユーザーが変更できるようにします。
- `call()` と `stream()` の両方をサポートするか、Advisor がどちらをサポートしているかをドキュメントに明記します。
- 他の Advisor と衝突しないキーを使用してコンテキストで状態を共有し、呼び出しの状態を Advisor のフィールドに保持しないようにします。
- Advisor を再現可能（Repeatable）にします。ループの各ラウンドで実行される可能性があり、アプリケーションがリクエストを再送信した際にも再度実行される可能性があるためです。
- Advisor がリクエストをブロックする場合は、`GuardrailRefusal` で構築した拒否レスポンスを返します。