# ToolCallingAdvisor

`ToolCallingAdvisor` は、Spring AI 2.0 においてツールの実行ライフサイクルを担う再帰的なアドバイザー（Recursive Advisor）です。
`DefaultChatClient` によって自動登録され、モデルがツール呼び出しを含まない応答を生成するまでリクエスト/レスポンスのループを駆動します。

このページは、ビルダー API、設定オプション、フックメソッド、および拡張パターンのリファレンスです。
ループに関する概念の概要については、[ツール呼び出しループ](./loop.md#the-tool-calling-loop)を参照してください。
より広範な再帰的アドバイザーのパターンについては、[再帰的アドバイザー](../advisors/recursive.md)を参照してください。

## 概要 {#overview}

`ToolCallingAdvisor` は `CallAdvisor` と `StreamAdvisor` の両方に加え、マーカーインターフェースである `ToolAdvisor` を実装しています。
このマーカーインターフェースは、`DefaultChatClient` がチェーン内にツールアドバイザーが最大1つしか存在しないことを強制するために使用されます。詳細は [単一 ToolAdvisor の不変条件](#single-tooladvisor-invariant) を参照してください。

デフォルトの `ToolCallingAdvisor.DEFAULT_ORDER` は `Ordered.HIGHEST_PRECEDENCE + 300` です。
これは `MessageChatMemoryAdvisor` のデフォルトの順序（`HIGHEST_PRECEDENCE + 200`）よりも大きく（優先度が低く）、デフォルトではメモリアドバイザーがツールループの***外側***に配置されることを意味します。
[メモリとツールループ](./loop.md#memory-and-the-tool-loop)を参照してください。

::: info
`MessageChatMemoryAdvisor` および `ChatMemory` API は 2.1.0 以降非推奨となり、3.0.0 で削除される予定です。[セッションメモリ](../memory/session/index.md)への移行が推奨されます。[セッションメモリへの移行](../upgrading/session-memory.md)を参照してください。
:::

## ビルダー {#builder}

`ToolCallingAdvisor` は `ToolCallingAdvisor.builder()` を介して構築します。

```java
var toolCallingAdvisor = ToolCallingAdvisor.builder()
    .toolCallingManager(toolCallingManager)
    .advisorOrder(BaseAdvisor.HIGHEST_PRECEDENCE + 300)
    .build();

var chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(toolCallingAdvisor)
    .build();
```

::: info
ほとんどのアプリケーションでは、`ToolCallingAdvisor` を直接構築することはありません。`DefaultChatClient` が適切なデフォルト値で自動登録するためです。
デフォルト以外の設定が必要な場合や、カスタムサブクラスに置き換える場合にのみ手動で構築してください。
:::

### ビルダーオプション {#builder-options}

| オプション | 説明 | デフォルト |
| --- | --- | --- |
| `toolCallingManager(ToolCallingManager)` | ツール呼び出しの実行に使用される `ToolCallingManager` インスタンス。 | 自動構築されたインスタンス |
| `toolExecutionEligibilityChecker(ToolExecutionEligibilityChecker)` | モデルの応答が次のツール呼び出しイテレーションをトリガーすべきかどうかを判定する述語（Predicate）。デフォルトでは `chatResponse.hasToolCalls()` をチェックします。プロバイダー固有の停止理由ロジック（ツール呼び出しの有無に加えて finish-reason フィールドをチェックするなど）を適用するためにオーバーライドします。 | `chatResponse -> chatResponse != null && chatResponse.hasToolCalls()` |
| `advisorOrder(int)` | チェーン内でアドバイザーが適用される順序。`BaseAdvisor.HIGHEST_PRECEDENCE` より大きく、`BaseAdvisor.LOWEST_PRECEDENCE` より小さくなければなりません。他のアドバイザーがループの内側で実行されるか外側で実行されるかを決定します。 | `HIGHEST_PRECEDENCE + 300` |
| `conversationHistoryEnabled(boolean)` | アドバイザーがイテレーションをまたいで内部で会話履歴を維持するかどうか。`true`（デフォルト）の場合、ループ内の各 LLM 呼び出しは、アドバイザー自身によって管理される過去のツール呼び出しと応答の完全な履歴を受け取ります。`false` の場合、アドバイザーは最新のメッセージのみを転送します。これはループ内の `MemoryAdvisor` が履歴管理を引き継ぐ場合に有用です。 | `true` |
| `disableInternalConversationHistory()` | `conversationHistoryEnabled(false)` のショートカット。 | — |

### `ToolExecutionEligibilityChecker` {#checker}

`ToolExecutionEligibilityChecker` は `Function<ChatResponse, Boolean>` であるため、ラムダでその `apply` メソッドを実装できます。

```java
public interface ToolExecutionEligibilityChecker extends Function<ChatResponse, Boolean> {

    default boolean isToolCallResponse(@Nullable ChatResponse chatResponse) {
        return chatResponse != null && apply(chatResponse);
    }
}
```

`isToolCallResponse` は `null` の応答に対して `false` を返すため、関数が `null` を受け取ることはありません。

デフォルトのチェッカーは、応答にツール呼び出しが含まれている場合は常に次のイテレーションを開始します。
プロバイダー固有の動作を適用するには、これをオーバーライドします。

```java
ToolExecutionEligibilityChecker strictChecker = response ->
    response.hasToolCalls()
        && response.getResult().getMetadata().getFinishReasonCategory() == FinishReasonCategory.TOOL_CALL;

var advisor = ToolCallingAdvisor.builder()
    .toolExecutionEligibilityChecker(strictChecker)
    .build();
```

### 会話履歴の動作 {#conversation-history}

デフォルトでは、`ToolCallingAdvisor` はループ内で完全な会話履歴（ユーザーメッセージ、モデル応答、ツール呼び出しリクエスト、ツール応答）を保持します。
後続の各イテレーションでは、モデルに完全な履歴が送信されます。

外側のメモリアドバイザーは最終的なユーザーとアシスタントのやり取りしか認識せず、イテレーションごとの履歴は `ToolCallingAdvisor` のプライベートな関心事であるため、メモリがループの***外側***にある場合はこれが適切な動作となります。

以下の場合に `disableInternalConversationHistory()` を設定します。

- `MemoryAdvisor` をループの***内側***に配置する場合（イテレーションごとの履歴を自身で管理するため）。
- ループを自身で制御し、最新のメッセージのみを転送したい場合。

```java
var toolCallingAdvisor = ToolCallingAdvisor.builder()
    .disableInternalConversationHistory()  // ループ内のメモリアドバイザーが履歴を処理
    .advisorOrder(BaseAdvisor.HIGHEST_PRECEDENCE + 300)
    .build();

var chatMemoryAdvisor = MessageChatMemoryAdvisor.builder(chatMemory)
    .order(BaseAdvisor.HIGHEST_PRECEDENCE + 400)  // ループの内側
    .build();

var chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(chatMemoryAdvisor, toolCallingAdvisor)
    .build();
```

::: tip
自動登録される `ToolCallingAdvisor` を使用する場合、`DefaultChatClient` はループ内に配置された `MemoryAdvisor` を検出し、内部履歴を自動的に無効化します。そのため、自身で `disableInternalConversationHistory()` を呼び出す必要はありません。
手動での呼び出しが必要になるのは、`ToolCallingAdvisor` を直接構築する場合のみです。
[メモリ: ループの内側](./loop.md#inside-the-loop)を参照してください。
:::

## フックメソッド {#hooks}

`ToolCallingAdvisor` は、ループ内の明確に定義されたポイントで protected フックメソッドを公開しています。
サブクラスはこれらのフックをオーバーライドすることで、ループ自体を再実装することなく動作をカスタマイズできます。

呼び出し（ブロッキング）パス用とストリーム（リアクティブ）パス用の2つの並行した系統が存在します。
カスタムサブクラスでは、両方のモードを処理するために対応するペアをオーバーライドする必要があります。

### 呼び出しパスのフック {#call-hooks}

```java
protected ChatClientRequest doInitializeLoop(
        ChatClientRequest chatClientRequest, CallAdvisorChain callAdvisorChain);

protected ChatClientRequest doBeforeCall(
        ChatClientRequest chatClientRequest, CallAdvisorChain callAdvisorChain);

protected ChatClientResponse doAfterCall(
        ChatClientResponse chatClientResponse, CallAdvisorChain callAdvisorChain);

protected ChatClientResponse doFinalizeLoop(
        ChatClientResponse chatClientResponse, CallAdvisorChain callAdvisorChain);

protected List<Message> doGetNextInstructionsForToolCall(
        ChatClientRequest chatClientRequest,
        ChatClientResponse chatClientResponse,
        ToolExecutionResult toolExecutionResult);
```

| フック | タイミングと用途 |
| --- | --- |
| `doInitializeLoop` | 最初のイテレーションの前に一度だけ実行されます。セッションスコープの状態（インデックス、キャッシュ、拡張プロンプト）のセットアップに使用します。 |
| `doBeforeCall` | 各イテレーションの前に実行されます。ツールの挿入または削除、オプションの変更、イテレーションごとのコンテキスト追加に使用します。返されたリクエストがモデルに送信されます。 |
| `doAfterCall` | 各イテレーションのモデル応答の後に実行されます。イテレーションごとの観測の記録や、ループを継続するかどうかを判定する前の応答の変換に使用します。 |
| `doFinalizeLoop` | ループ終了後に一度だけ実行されます。集約されたメトリクスの出力、セッション状態のクリーンアップ、最終的な変換の付与に使用します。 |
| `doGetNextInstructionsForToolCall` | 次のイテレーションでモデルに送信するメッセージを決定します。デフォルトの動作は `conversationHistoryEnabled` に依存します。`true` の場合は完全な会話履歴を返し、`false` の場合はシステムメッセージと最新のツール応答のみを返します。これはチェーンの残りの部分に転送される内容にのみ影響します。[ツール呼び出し制限](./reference.md#tool-call-limits)は、この設定に関係なく、現在のターンの完全な履歴に対して常に評価されます。 |

### ストリームパスのフック {#stream-hooks}

```java
protected ChatClientRequest doInitializeLoopStream(
        ChatClientRequest chatClientRequest, StreamAdvisorChain streamAdvisorChain);

protected ChatClientRequest doBeforeStream(
        ChatClientRequest chatClientRequest, StreamAdvisorChain streamAdvisorChain);

protected ChatClientResponse doAfterStream(
        ChatClientResponse chatClientResponse, StreamAdvisorChain streamAdvisorChain);

protected Flux<ChatClientResponse> doFinalizeLoopStream(
        Flux<ChatClientResponse> chatClientResponseFlux, StreamAdvisorChain streamAdvisorChain);

protected List<Message> doGetNextInstructionsForToolCallStream(
        ChatClientRequest chatClientRequest,
        ChatClientResponse chatClientResponse,
        ToolExecutionResult toolExecutionResult);
```

ストリームのバリアントは、呼び出しバリアントと同じセマンティクスに従います。
`doAfterStream` は、イテレーションのチャンク間で集約された応答に対して動作します。
`doFinalizeLoopStream` は、ストリーミングされたチャンクに続く発行内容（使用量の補正や一時停止された応答など）のみを受け取ります（チャンクはすでに渡されているため）。ツールが直接結果を返した場合やツール呼び出し制限を超えた場合には呼び出されません。

### サブクラスの例 {#subclass-example}

`ToolSearchToolCallingAdvisor` は、`ToolCallingAdvisor` の具象サブクラスの一例です。
これは `doInitializeLoop` と `doInitializeLoopStream` をオーバーライドしてセッション開始時にツールセットにインデックスを付け、システムメッセージを拡張します。また、`doBeforeCall` と `doBeforeStream` をオーバーライドして、各イテレーションでそれまでに発見されたツールのみを注入します。
ループの残りの部分はベースクラスから継承されます。

```java
public class MyAuditingToolCallingAdvisor extends ToolCallingAdvisor {

    private final AuditService audit;

    protected MyAuditingToolCallingAdvisor(ToolCallingManager toolCallingManager,
            ToolExecutionEligibilityChecker toolExecutionEligibilityChecker, int advisorOrder,
            boolean conversationHistoryEnabled, AuditService audit) {
        super(toolCallingManager, toolExecutionEligibilityChecker, advisorOrder, conversationHistoryEnabled);
        this.audit = audit;
    }

    @Override
    protected ChatClientResponse doAfterCall(
            ChatClientResponse response, CallAdvisorChain chain) {
        var toolCalls = response.chatResponse().getResult().getOutput().getToolCalls();
        for (var call : toolCalls) {
            audit.recordIntent(call.name(), call.arguments());
        }
        return response;
    }

    public static Builder<?> builder() {
        return new Builder<>();
    }

    public static class Builder<T extends Builder<T>> extends ToolCallingAdvisor.Builder<T> {

        private AuditService audit;

        public T audit(AuditService audit) {
            this.audit = audit;
            return self();
        }

        @Override
        public MyAuditingToolCallingAdvisor build() {
            // protected のゲッター経由で ToolCallingAdvisor.Builder から継承されたフィールドを使用します。
            return new MyAuditingToolCallingAdvisor(
                getToolCallingManager(),
                getToolExecutionEligibilityChecker(),
                getAdvisorOrder(),
                isConversationHistoryEnabled(),
                audit);
        }

        @Override
        protected ToolCallingAdvisor.Builder<?> newCopy() {
            return new Builder<>();
        }

        @Override
        public ToolCallingAdvisor.Builder<?> copy() {
            Builder<?> copy = (Builder<?>) super.copy();
            copy.audit = this.audit;
            return copy;
        }
    }
}
```

自己参照ジェネリクスパターン（`Builder<T extends Builder<T>>`）により、サブクラスのビルダーはサブクラスの型を失うことなく継承されたセッターをチェーンできます。
このビルダーは `newCopy()` と `copy()` をオーバーライドしているため、そのコピーも同じ `audit` 値を持つ `MyAuditingToolCallingAdvisor.Builder` のままになります。
これは、ビルダーを自動登録用に登録する際に必要となります。[自動設定の統合](./loop.md#custom-tool-advisor-autoconfig)を参照してください。
`ChatClient` はリクエストごとにビルダーの `copy()` を呼び出します。これらのオーバーライドがない場合、コピーはプレーンな `ToolCallingAdvisor.Builder` になり、自動登録されるアドバイザーもプレーンな `ToolCallingAdvisor` になってしまいます。

## 単一 `ToolAdvisor` の不変条件 {#single-tooladvisor-invariant}

`ToolAdvisor` はマーカーインターフェースです。
`DefaultChatClient` はこれを使用して、特定のアドバイザーチェーン内にツールアドバイザーが最大1つしか存在しないことを強制します。
この不変条件（Invariant）により、2つのツール呼び出しアドバイザーをスタックすることによる検出困難な二重実行バグを防ぎます。

具体的には以下のようになります。

- 自動登録された `ToolCallingAdvisor` がその1つとしてカウントされます。
- `ToolAdvisor` を実装したアドバイザー（カスタムサブクラスなど）を登録した場合、`DefaultChatClient` はデフォルトの登録をスキップし、指定されたものを使用します。これにより不変条件が維持されます。
- `ToolAdvisor` を実装したカスタムアドバイザーを2つ同時に登録した場合、チェーンの構築は明確なエラーを出して即座に失敗（Fail-fast）します。

Spring Boot アプリケーションでデフォルトのものを置き換えるには、自動設定経由でサブクラスを登録してください。[カスタム ToolAdvisor: 自動設定の統合](./loop.md#custom-tool-advisor-autoconfig)を参照してください。

## ユーザー制御のストリーミング {#user-controlled-streaming}

[ユーザー制御のツール実行](./loop.md#user-controlled-tool-execution)ではブロッキングバリアントを扱っていますが、このセクションではストリーミングについて説明します。

`.stream()` を使用してループを手動で駆動する場合、各イテレーションでチャンクの `Flux` が生成されます。
生のストリームを下流のサブスクライバー（SSE エンドポイントなど）に転送しながら、ツール呼び出し検出のために `ChatClientMessageAggregator` を使用してチャンクを集約します。

```java
ChatClient chatClient = ...
ToolCallingManager toolCallingManager = ToolCallingManager.builder().build();

ToolCallback[] tools = ToolCallbacks.from(new WeatherTools());
ToolCallingChatOptions chatOptions = ToolCallingChatOptions.builder().toolCallbacks(tools).build();

String question = "What is the weather in Amsterdam and Paris?";
Prompt prompt = new Prompt(List.of(new UserMessage(question)), chatOptions);

AtomicReference<ChatClientResponse> ref = new AtomicReference<>();

new ChatClientMessageAggregator().aggregateChatClientResponse(
    chatClient.prompt()
        .messages(prompt.getInstructions())
        .tools(tools)
        .advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))
        .stream()
        .chatClientResponse()
        .doOnNext(chunk -> forwardToSse(chunk)),  // サイドチャネルへの出力
    ref::set
).blockLast();

ChatClientResponse response = ref.get();

while (response.chatResponse() != null && response.chatResponse().hasToolCalls()) {
    ToolExecutionResult result = toolCallingManager.executeToolCalls(prompt, response.chatResponse());
    prompt = new Prompt(result.conversationHistory(), chatOptions);

    AtomicReference<ChatClientResponse> nextRef = new AtomicReference<>();
    new ChatClientMessageAggregator().aggregateChatClientResponse(
        chatClient.prompt()
            .messages(result.conversationHistory())
            .tools(tools)
            .advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))
            .stream()
            .chatClientResponse()
            .doOnNext(chunk -> forwardToSse(chunk)),
        nextRef::set
    ).blockLast();

    response = nextRef.get();
}
```

このパターンは記述量が多くなります。
ほとんどの場合は、[ループ内にカスタムアドバイザーを配置する](#observing-the-tool-calling-loop)方法を推奨します。フレームワークのループを維持したまま、チャンクストリームのみをインターセプトできます。

## ツール呼び出しループの監視 {#observing-the-tool-calling-loop}

中間進行状況の UI へのストリーミング、ツール呼び出しイベントの監査ログへの転送、イテレーションごとのメトリクス記録など、ほとんどの監視ユースケースでは、自動登録を無効にしたり自身でループを制御したりする必要はありません。
`ToolCallingAdvisor.DEFAULT_ORDER` よりも大きい順序を指定して、カスタムアドバイザーをループの***内側***に配置します。

```java
public class ToolCallObservingAdvisor implements CallAdvisor, StreamAdvisor {

    private static final Logger logger = LoggerFactory.getLogger(ToolCallObservingAdvisor.class);

    private final Consumer<ChatClientResponse> observer;

    public ToolCallObservingAdvisor(Consumer<ChatClientResponse> observer) {
        this.observer = observer;
    }

    @Override
    public String getName() {
        return "ToolCallObservingAdvisor";
    }

    @Override
    public int getOrder() {
        return Ordered.HIGHEST_PRECEDENCE + 400;  // ToolCallingAdvisor (HIGHEST_PRECEDENCE + 300) の内側
    }

    @Override
    public ChatClientResponse adviseCall(ChatClientRequest request, CallAdvisorChain chain) {
        // 各イテレーションのリクエストには、前のイテレーションからの ToolResponseMessages が含まれます
        request.prompt().getInstructions().forEach(msg -> logger.debug("Message: {}", msg));
        ChatClientResponse response = chain.nextCall(request);
        observer.accept(response);
        return response;
    }

    @Override
    public Flux<ChatClientResponse> adviseStream(ChatClientRequest request, StreamAdvisorChain chain) {
        // ツール呼び出しリクエストのチャンクを含むすべてのチャンクを監視
        return chain.nextStream(request).doOnNext(observer);
    }
}
```

自動登録される `ToolCallingAdvisor` と並んで監視アドバイザーを登録します。

```java
var chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(new ToolCallObservingAdvisor(chunk -> forwardToSse(chunk)))
    .build();

String response = chatClient.prompt()
    .user("What is the weather in Amsterdam and Paris?")
    .tools(new WeatherTools())
    .call()
    .content();
```

`ToolCallObservingAdvisor` はイテレーションごとに実行されます。[確認（Confirmation）](./confirmation.md)のために一時停止された応答を除き、`ToolCallingAdvisor` は返されるストリームからツール呼び出しチャンクをフィルタリングして除外するため、メインの呼び出し元はそれらを受信しません。
ストリーミングの呼び出し元は、ツール呼び出しそのものではないツール呼び出し引数の差分（デルタ）を引き続き受信します（[ツール呼び出し引数のストリーミング](./loop.md#streaming-tool-call-arguments)を参照）。

## 直接返却（Return Direct） {#return-direct}

ツールの `ToolMetadata` で `returnDirect = true` が設定されている場合、`ToolCallingAdvisor` は以下のように動作します。

1. 通常どおりツール呼び出しを実行します。
2. `ToolExecutionResult` 内の `returnDirect` フラグを検出します。
3. ループを抜けます。
4. ツールの出力を生成コンテンツとする `ChatResponse` として、ツールの実行結果を呼び出し元に直接返します。

モデルがツールの結果を見ることはなく、ラウンドトリップはスキップされます。
これは、ツールの出力が最終的な回答である場合（例: RAG の検索結果）や、ツールがエージェントの推論ループを終了させるべき場合に有用です。

::: info
モデルが1回のイテレーションで複数のツール呼び出しを要求した場合、呼び出された***すべて***のツールで `returnDirect = true` が設定されている場合にのみ `returnDirect` が適用されます。
それ以外の場合は結果がモデルに送り返され、ループが継続します。
ツール定義でフラグを宣言する方法については、[直接返却（Return Direct）](./reference.md#return-direct)を参照してください。
:::

## 確認のための一時停止 {#pausing-for-confirmation}

`ToolCallingManager` が `ToolCallConfirmationRequiredException` をスローしてツールの呼び出しに人間の確認が必要であることを通知した場合、`ToolCallingAdvisor` は応答に含まれる呼び出しを一切実行せずにループを停止します。
アドバイザーは、応答メタデータの `ToolCallDecisions.AWAITING_DECISION_METADATA_KEY` 配下に判断待ちの呼び出しのキーを含めて、呼び出し元に応答を返します。
ストリーミングの場合、最後のチャンクがツール呼び出しとキーを伝達し、応答の finish reason を維持します。

ループが一時停止している間、アドバイザーは状態を保持しません。
アプリケーションは `ToolCallingManager` を通じて決定を実行し、次のリクエストとしてツールの結果を送信します。これにより新しいループが開始されます。
どの呼び出しに確認が必要かは、アドバイザーではなくマネージャー側で設定されます。
[ツール呼び出しの確認](./confirmation.md)を参照してください。

## 自動登録のオプトアウト {#opting-out}

グローバルに（自動設定された `ChatClient` からのすべての呼び出しに対して）`ToolCallingAdvisor` の自動登録を無効にするには、以下のように設定します。

```properties
spring.ai.chat.client.tool-calling.enabled=false
```

単一の呼び出しに対してのみ無効にするには、以下のようにします。

```java
chatClient.prompt("What day is tomorrow?")
    .tools(new DateTimeTools())
    .advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))
    .call()
    .content();
```

自動登録をオフにした場合、`.tools(…)` 経由で渡されたツールはモデルに送信されますが、応答内のツール呼び出しは自動的には実行***されません***。
この場合、[ユーザー制御モード](./loop.md#user-controlled-tool-execution)になります。

## 関連情報 {#see-also}

- [ツール呼び出し: ツール呼び出しループ](./loop.md#the-tool-calling-loop) — 概念の概要
- [ツール呼び出し: メモリとツールループ](./loop.md#memory-and-the-tool-loop) — 内側/外側の順序付け
- [ツール呼び出し: ループの拡張](./loop.md#extending-the-loop) — カスタムサブクラス向けの自動設定拡張ポイント
- [ツール検索ツール](./tool-search.md) — ツールの段階的開示を実装する具象サブクラス `ToolSearchToolCallingAdvisor`
- [ツール呼び出しの確認](./confirmation.md) — 人間がツール呼び出しを許可または拒否するまでループを一時停止
- [再帰的アドバイザー](../advisors/recursive.md) — 基礎となる再帰的アドバイザーパターン
- [アドバイザー](../advisors/index.md) — より広範なアドバイザーシステム