# Advisors API

Spring AI Advisors API は、Spring アプリケーションにおける AI 主導のインタラクションのインターセプト、変更、拡張を行うための、柔軟で強力な方法を提供します。
Advisors API を活用することで、開発者はより高度で再利用可能かつメンテナンス性の高い AI コンポーネントを作成できます。

主な利点としては、頻出する生成 AI（Generative AI）パターンのカプセル化、大規模言語モデル（LLM）との間で送受信されるデータの変換、さまざまなモデルやユースケースにわたるポータビリティの提供などが挙げられます。

次の例に示すように、[ChatClient API](./chatclient.md#_advisor_configuration_in_chatclient) を使用して既存の Advisor を設定できます。

```java

SessionService sessionService = ... // セッションメモリの初期化
VectorStore vectorStore = ... // ベクターストアの初期化

var chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(SessionAdvisors.builder(sessionService).build()) // セッションメモリアドバイザー
    .defaultAdvisors(QuestionAnswerAdvisor.builder(vectorStore).build()) // RAG アドバイザー
    .build();

var conversationId = "678";

String response = this.chatClient.prompt()
    // 実行時にアドバイザーパラメータを設定
    .advisors(advisor -> advisor.param(MemoryAdvisor.CONVERSATION_ID, conversationId))
    .user(userText)
    .call()
	.content();
```

ビルダーの `defaultAdvisors()` メソッドを使用して、ビルド時に Advisor を登録することをお勧めします。

Advisor はオブザーバビリティ（可観測性）スタックにも関与するため、それらの実行に関連するメトリクスやトレースを確認できます。

- [Question Answer Advisor について学ぶ](./retrieval-augmented-generation.md#_questionansweradvisor)
- [Chat Memory Advisor について学ぶ](./chat-memory.md#_memory_in_chat_client)

## コアコンポーネント {#_core_components}

この API は、非ストリーミングシナリオ用の `CallAdvisor` および `CallAdvisorChain` と、ストリーミングシナリオ用の `StreamAdvisor` および `StreamAdvisorChain` で構成されています。
また、封印されていない（unsealed）Prompt リクエストを表す `ChatClientRequest` と、チャット補完（Chat Completion）レスポンスを表す `ChatClientResponse` も含まれます。両者とも、Advisor チェーン全体で状態を共有するための `advise-context` を保持します。

![Advisors API Classes](/spring-ai/advisors-api-classes.jpg)

`adviseCall()` と `adviseStream()` は主要な Advisor メソッドであり、通常、封印されていない Prompt データの検査、Prompt データのカスタマイズおよび拡張、Advisor チェーン内の次のエンティティの呼び出し、オプションでのリクエストのブロック、チャット補完レスポンスの検査、処理エラーを示す例外のスローなどのアクションを実行します。

さらに、`getOrder()` メソッドはチェーン内での Advisor の順序を決定し、`getName()` は一意の Advisor 名を提供します。

Spring AI フレームワークによって作成される Advisor チェーン（Advisor Chain）は、`getOrder()` の値によって順序付けられた複数の Advisor の連続呼び出しを可能にします。
値が小さいものから先に実行されます。
自動的に追加される最後の Advisor が、リクエストを LLM に送信します。

次のフロー図は、Advisor チェーンと Chat Model 間のインタラクションを示しています。

![Advisors API Flow](/spring-ai/advisors-flow.jpg)

1. Spring AI フレームワークは、ユーザーの `Prompt` と空の Advisor `context` オブジェクトから `ChatClientRequest` を作成します。
2. チェーン内の各 Advisor がリクエストを処理し、場合によってはそれを変更します。または、次のエンティティを呼び出すコールを行わないことで、リクエストをブロックすることもできます。後者の場合、Advisor がレスポンスを生成する責任を負います。
3. フレームワークによって提供される最後の Advisor が、`Chat Model` にリクエストを送信します。
4. 次に、Chat Model のレスポンスが Advisor チェーンを通じて返され、`ChatClientResponse` に変換されます。これには共有 Advisor `context` インスタンスが含まれます。
5. 各 Advisor はレスポンスを処理または変更できます。
6. `ChatCompletion` を抽出することによって、最終的な `ChatClientResponse` がクライアントに返されます。

### Advisor の順序 {#_advisor_order}

チェーン内での Advisor の実行順序は、`getOrder()` メソッドによって決定されます。理解しておくべき重要なポイントは以下のとおりです。

- 順序（order）の値が小さい Advisor ほど先に実行されます。
- Advisor チェーンはスタックのように動作します。

  - チェーン内の最初の Advisor は、リクエストを最初に処理します。
  - レスポンスを最後に処理するのもこの Advisor です。

- 実行順序を制御するには：

  - チェーン内で Advisor を最初に実行（リクエスト処理は最初、レスポンス処理は最後）させるには、順序を `Ordered.HIGHEST_PRECEDENCE` に近い値に設定します。
  - チェーン内で Advisor を最後に実行（リクエスト処理は最後、レスポンス処理は最初）させるには、順序を `Ordered.LOWEST_PRECEDENCE` に近い値に設定します。

- 値が大きいほど、優先度が低いと解釈されます。
- 複数の Advisor が同じ順序値を持つ場合、それらの実行順序は保証されません。

::: info
順序と実行順序の見かけ上の矛盾は、Advisor チェーンのスタックのような性質によるものです。

- 最も高い優先度（最も小さい順序値）を持つ Advisor が、スタックの最上位に追加されます。
- スタックが展開（unwind）されるときに、最初にリクエストを処理します。
- スタックが巻き戻される（rewind）ときに、最後にレスポンスを処理します。
:::

参考として、Spring の `Ordered` インターフェースのセマンティクスを以下に示します。

```java
public interface Ordered {

    /**
     * 最も高い優先度値の定数。
     * @see java.lang.Integer#MIN_VALUE
     */
    int HIGHEST_PRECEDENCE = Integer.MIN_VALUE;

    /**
     * 最も低い優先度値の定数。
     * @see java.lang.Integer#MAX_VALUE
     */
    int LOWEST_PRECEDENCE = Integer.MAX_VALUE;

    /**
     * このオブジェクトの順序値を取得します。
     * <p>値が大きいほど優先度が低いと解釈されます。結果として、
     * 最も小さい値を持つオブジェクトが最も高い優先度を持ちます（Servlet の
     * {@code load-on-startup} の値とやや類似しています）。
     * <p>同じ順序値を持つ場合、影響を受けるオブジェクトのソート位置は
     * 任意になります。
     * @return 順序値
     * @see #HIGHEST_PRECEDENCE
     * @see #LOWEST_PRECEDENCE
     */
    int getOrder();
}
```

::: tip
入力側と出力側の両方でチェーンの先頭になる必要があるユースケースの場合：

1. 側ごとに別々の Advisor を使用します。
2. それぞれに異なる順序値を設定します。
3. それらの間で状態を共有するために Advisor コンテキストを使用します。
:::

## API の概要 {#_api_overview}

主要な Advisor インターフェースは、`org.springframework.ai.chat.client.advisor.api` パッケージに配置されています。独自の Advisor を作成する際に出会う主要なインターフェースは以下のとおりです。

```java
public interface Advisor extends Ordered {

	String getName();

}
```

同期型およびリアクティブ型 Advisor のための 2 つのサブインターフェースは以下のようになります。

```java
public interface CallAdvisor extends Advisor {

	ChatClientResponse adviseCall(
		ChatClientRequest chatClientRequest, CallAdvisorChain callAdvisorChain);

}

```

および

```java
public interface StreamAdvisor extends Advisor {

	Flux<ChatClientResponse> adviseStream(
		ChatClientRequest chatClientRequest, StreamAdvisorChain streamAdvisorChain);

}
```

Advice のチェーンを継続するには、Advice 実装内で `CallAdvisorChain` および `StreamAdvisorChain` を使用します。

インターフェースは以下のとおりです。

```java
public interface CallAdvisorChain extends AdvisorChain {

	/**
	 * 指定されたリクエストを使用して、{@link CallAdvisorChain} 内の次の {@link CallAdvisor} を呼び出します。
	 */
	ChatClientResponse nextCall(ChatClientRequest chatClientRequest);

	/**
	 * このチェーンの作成時に含まれていたすべての {@link CallAdvisor} インスタンスのリストを返します。
	 */
	List<CallAdvisor> getCallAdvisors();

}
```

および

```java
public interface StreamAdvisorChain extends AdvisorChain {

	/**
	 * 指定されたリクエストを使用して、{@link StreamAdvisorChain} 内の次の {@link StreamAdvisor} を呼び出します。
	 */
	Flux<ChatClientResponse> nextStream(ChatClientRequest chatClientRequest);

	/**
	 * このチェーンの作成時に含まれていたすべての {@link StreamAdvisor} インスタンスのリストを返します。
	 */
	List<StreamAdvisor> getStreamAdvisors();

}
```

## Advisor の実装 {#_implementing_an_advisor}

Advisor を作成するには、`CallAdvisor` または `StreamAdvisor`（あるいはその両方）を実装します。実装すべき主要なメソッドは、非ストリーミング Advisor の場合は `nextCall()`、ストリーミング Advisor の場合は `nextStream()` です。

### 例 {#_examples}

オブザーブ（監視）および拡張のユースケース向けに Advisor を実装する方法を説明するために、いくつかの実践的な例を示します。

#### Logging Advisor {#_logging_advisor}

チェーン内の次の Advisor への呼び出しの前で `ChatClientRequest` を、後で `ChatClientResponse` をログに記録するシンプルなロギング Advisor を実装できます。
Advisor はリクエストとレスポンスを監視するだけであり、変更は行わないことに注意してください。
この実装は、非ストリーミングとストリーミングの両方のシナリオをサポートします。

```java
public class SimpleLoggerAdvisor implements CallAdvisor, StreamAdvisor {

	private static final Logger logger = LoggerFactory.getLogger(SimpleLoggerAdvisor.class);

	@Override
	public String getName() { // (1)
		return this.getClass().getSimpleName();
	}

	@Override
	public int getOrder() { // (2)
		return 0;
	}

	@Override
	public ChatClientResponse adviseCall(ChatClientRequest chatClientRequest, CallAdvisorChain callAdvisorChain) {
		logRequest(chatClientRequest);

		ChatClientResponse chatClientResponse = callAdvisorChain.nextCall(chatClientRequest);

		logResponse(chatClientResponse);

		return chatClientResponse;
	}

	@Override
	public Flux<ChatClientResponse> adviseStream(ChatClientRequest chatClientRequest,
			StreamAdvisorChain streamAdvisorChain) {
		logRequest(chatClientRequest);

		Flux<ChatClientResponse> chatClientResponses = streamAdvisorChain.nextStream(chatClientRequest);

		return new ChatClientMessageAggregator().aggregateChatClientResponse(chatClientResponses, this::logResponse); // (3)
	}

	private void logRequest(ChatClientRequest request) {
		logger.debug("request: {}", request);
	}

	private void logResponse(ChatClientResponse chatClientResponse) {
		logger.debug("response: {}", chatClientResponse);
	}

}
```

1. Advisor の一意の名前を提供します。
2. 順序の値を設定することで実行順序を制御できます。値が小さいほど先に実行されます。
3. `MessageAggregator` は、Flux レスポンスを単一の ChatClientResponse に集約するユーティリティクラスです。
   これは、ストリーム内の個々のアイテムではなく、レスポンス全体を監視するロギングやその他の処理に役立ちます。
   `MessageAggregator` 内では読み取り専用の操作であるため、レスポンスを変更することはできない点に注意してください。

#### Re-Reading (Re2) Advisor {#_re_reading_re2_advisor}

「[Re-Reading Improves Reasoning in Large Language Models](https://arxiv.org/pdf/2309.06275)」という論文では、大規模言語モデルの推論能力を向上させる Re-Reading（Re2）と呼ばれる手法が紹介されています。
Re2 手法では、入力プロンプトを次のように拡張する必要があります。

```text
{Input_Query}
Read the question again: {Input_Query}
```

ユーザーの入力クエリに Re2 手法を適用する Advisor の実装は、次のように記述できます。

```java

public class ReReadingAdvisor implements BaseAdvisor {

	private static final String DEFAULT_RE2_ADVISE_TEMPLATE = """
			{re2_input_query}
			Read the question again: {re2_input_query}
			""";

	private final String re2AdviseTemplate;

	private int order = 0;

	public ReReadingAdvisor() {
		this(DEFAULT_RE2_ADVISE_TEMPLATE);
	}

	public ReReadingAdvisor(String re2AdviseTemplate) {
		this.re2AdviseTemplate = re2AdviseTemplate;
	}

	@Override
	public ChatClientRequest before(ChatClientRequest chatClientRequest, AdvisorChain advisorChain) { // (1)
		String augmentedUserText = PromptTemplate.builder()
			.template(this.re2AdviseTemplate)
			.variables(Map.of("re2_input_query", chatClientRequest.prompt().getUserMessage().getText()))
			.build()
			.render();

		return chatClientRequest.mutate()
			.prompt(chatClientRequest.prompt().augmentUserMessage(augmentedUserText))
			.build();
	}

	@Override
	public ChatClientResponse after(ChatClientResponse chatClientResponse, AdvisorChain advisorChain) {
		return chatClientResponse;
	}

	@Override
	public int getOrder() { // (2)
		return this.order;
	}

	public ReReadingAdvisor withOrder(int order) {
		this.order = order;
		return this;
	}

}
```

1. `before` メソッドは、Re-Reading 手法を適用してユーザーの入力クエリを拡張します。
2. 順序の値を設定することで実行順序を制御できます。値が小さいほど先に実行されます。

#### Spring AI 組み込みの Advisor {#_spring_ai_built_in_advisors}

Spring AI フレームワークには、AI インタラクションを強化するための組み込み Advisor がいくつか用意されています。利用可能な Advisor の概要は以下のとおりです。

##### Chat Memory Advisors {#_chat_memory_advisors}

これらの Advisor は、チャットメモリストア内の会話履歴を管理します。

- `SessionMemoryAdvisor` および `SessionTurnAdvisor`（`SessionAdvisors` によりまとめて構築）

  会話をイベントの追記専用ログである[セッション](./session.md)内に保持し、そのビューから各プロンプトを構築します。[ChatClient との統合](./session/chat-client.md)を参照してください。

- `MessageChatMemoryAdvisor`（セッションアドバイザーへの移行に伴い、2.1.0 で非推奨となり、3.0.0 で削除予定）

  メモリを取得し、プロンプトにメッセージのコレクションとして追加します。このアプローチにより、会話履歴の構造が維持されます。すべての AI モデルがこのアプローチをサポートしているわけではないことに注意してください。

- `VectorStoreChatMemoryAdvisor`

  VectorStore からメモリを取得し、プロンプトのシステムテキストに追加します。この Advisor は、大規模なデータセットから関連情報を効率的に検索・取得するのに役立ちます。

##### Question Answering Advisor {#_question_answering_advisor}

- `QuestionAnswerAdvisor`

  この Advisor はベクターストアを使用して質問応答機能を提供し、Naive RAG（Retrieval-Augmented Generation）パターンを実装します。

- `RetrievalAugmentationAdvisor`

  `org.springframework.ai.rag` パッケージで定義された構成要素を使用し、Modular RAG アーキテクチャに従って一般的な検索拡張生成（RAG）フローを実装する Advisor。

##### Reasoning Advisor {#_reasoning_advisor}

- `ReReadingAdvisor`

  入力フェーズでの理解を深めるために、RE2 と呼ばれる LLM 推論用の再読（re-reading）戦略を実装します。
  論文「[Re-Reading Improves Reasoning in LLMs](https://arxiv.org/pdf/2309.06275)」に基づいています。

##### Tool Calling Advisor {#_tool_calling_advisor}

- `ToolCallingAdvisor`

  Advisor チェーンの一部としてツール呼び出しループを処理します。この Advisor は常に `ChatClient` によって自動登録されるため（明示的に無効化されている場合を除く）、静的ツールが設定されていない場合でも、別の Advisor によって実行時に注入されたツールがサポートされます。モデルから要求されたツール呼び出しを実行してその結果をモデルに送り返し、それ以上のツール呼び出しが不要になるまでこれを繰り返します。2 つ目の `ToolCallingAdvisor` が自動登録されるのを防ぐマーカーインターフェースである `ToolAdvisor` を実装しています。

  詳細なドキュメントについては、[Recursive Advisors - ToolCallingAdvisor](./advisors-recursive.md#_toolcallingadvisor) および [ChatClient - Tool Calling](./chatclient.md#_tool_calling) を参照してください。

##### Content Safety Advisor {#_content_safety_advisor}

- `SafeGuardAdvisor`

  有害または不適切なコンテンツをモデルが生成するのを防ぐように設計されたシンプルな Advisor。

  リクエストをブロックした場合、モデルの回答の代わりにその失敗レスポンスが返答となります。
  その返答には `GuardrailRefusal.FINISH_REASON` 終了理由がマークされ、`GuardrailRefusal.isRefusal(chatResponse)` によって回答と区別されます。
  独自に作成するガードレール Advisor では、`StructuredOutputValidationAdvisor` などの Advisor が干渉しないように、`GuardrailRefusal.generation(text)` を使用して拒絶（refusal）を構築する必要があります。
  `SemanticCacheAdvisor` は拒絶をキャッシュしません。
  メモリ Advisor は、他の通常の返答と同様にそれを保存します。

  拒絶は、`entity(…)` の呼び出し元が要求した構造化出力ではありません。
  そのため、`ChatClient.entity(…)` は `GuardrailRefusalException` をスローし、これには拒絶を含むレスポンスが保持されます。
  拒絶は `FILTERED` [終了理由カテゴリ](./chatclient.md#finish-reason-categories) で終了し、この例外は `ContentFilteredException` であるため、1 つの `catch` でガードレールの拒絶とプロバイダーのセーフティストップの両方をカバーできます。
  `responseEntity(…)` は、`null` エンティティを含むレスポンスを返します。

  ```java
  try {
      Order order = chatClient.prompt().user(message).call().entity(Order.class);
  }
  catch (GuardrailRefusalException ex) {
      reply(ex.getRefusal()); // 回答の代わりにガードレールが返した内容
  }
  ```

### ストリーミング vs 非ストリーミング {#_streaming_vs_non_streaming}

![Advisors Streaming vs Non-Streaming Flow](/spring-ai/advisors-non-stream-vs-stream.jpg)

- 非ストリーミング Advisor は、完全なリクエストおよびレスポンスを処理します。
- ストリーミング Advisor は、リアクティブプログラミングの概念（レスポンス用の Flux など）を使用して、リクエストおよびレスポンスを連続的なストリームとして処理します。

```java
@Override
public Flux<ChatClientResponse> adviseStream(ChatClientRequest chatClientRequest, StreamAdvisorChain chain) {

    return  Mono.just(chatClientRequest)
            .publishOn(Schedulers.boundedElastic())
            .map(request -> {
                // ブロッキングスレッドおよびノンブロッキングスレッドによって実行可能
                // 次のセクションの前の Advisor 処理
            })
            .flatMapMany(request -> chain.nextStream(request))
            .map(response -> {
                // 次のセクションの後の Advisor 処理
            });
}
```

### ベストプラクティス {#_best_practices}

1. モジュール性を高めるために、Advisor は特定のタスクに集中させてください。
2. 必要に応じて、Advisor 間で状態を共有するために `adviseContext` を使用してください。
3. 柔軟性を最大限に高めるために、Advisor のストリーミングバージョンと非ストリーミングバージョンの両方を実装してください。
4. 適切なデータフローを確保するために、チェーン内での Advisor の順序を慎重に検討してください。

## 破壊的 API 変更 {#_breaking_api_changes}

### Advisor インターフェース {#_advisor_interfaces}

- 1.0 M2 では、別個の `RequestAdvisor` および `ResponseAdvisor` インターフェースが存在していました。

  - `RequestAdvisor` は、`ChatModel.call` および `ChatModel.stream` メソッドの前に呼び出されていました。
  - `ResponseAdvisor` は、これらのメソッドの後に呼び出されていました。

- 1.0 M3 では、これらのインターフェースは以下に置き換えられました。

  - `CallAroundAdvisor`
  - `StreamAroundAdvisor`

- 以前は `ResponseAdvisor` の一部であった `StreamResponseMode` は削除されました。
- 1.0.0 では、これらのインターフェースが以下のように置き換えられました。

  - `CallAroundAdvisor` → `CallAdvisor`、`StreamAroundAdvisor` → `StreamAdvisor`、`CallAroundAdvisorChain` → `CallAdvisorChain`、`StreamAroundAdvisorChain` → `StreamAdvisorChain`。
  - `AdvisedRequest` → `ChatClientRequest`、`AdivsedResponse` → `ChatClientResponse`。

### コンテキストマップの処理 {#_context_map_handling}

- 1.0 M2 において：

  - コンテキストマップは独立したメソッド引数でした。
  - マップは可変（mutable）であり、チェーンに沿って渡されていました。

- 1.0 M3 において：

  - コンテキストマップは `AdvisedRequest` および `AdvisedResponse` レコードの一部になりました。
  - マップは不変（immutable）です。
  - コンテキストを更新するには `updateContext` メソッドを使用します。これにより、更新されたコンテンツを含む新しい変更不能なマップが作成されます。