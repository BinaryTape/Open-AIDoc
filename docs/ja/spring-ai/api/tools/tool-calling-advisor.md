# ToolCallingAdvisor

`ToolCallingAdvisor` は、Spring AI 2.0 においてツール実行ライフサイクルを担う再帰的アドバイザー（Recursive Advisor）です。`DefaultChatClient` によって自動登録され、モデルがツール呼び出しを含まないレスポンスを生成するまで、リクエスト/レスポンスループを駆動します。

このページは、ビルダーAPI、設定オプション、フックメソッド、および拡張パターンのリファレンスです。ループの概念的な概要については、[ツール呼び出しループ](./tools.md#the-tool-calling-loop)を参照してください。より広範な再帰的アドバイザーのパターンについては、[再帰的アドバイザー](../advisors-recursive.md)を参照してください。

## 概要 {#overview}

`ToolCallingAdvisor` は、`CallAdvisor` と `StreamAdvisor` の両方に加えて、マーカーインターフェースである `ToolAdvisor` を実装しています。このマーカーインターフェースは、チェーン内にツールアドバイザーが厳密に1つだけ存在することを保証するために `DefaultChatClient` が使用します — [単一ToolAdvisor不変条件](#single-tooladvisor-invariant)を参照してください。

デフォルトの `ToolCallingAdvisor.DEFAULT_ORDER` は `Ordered.HIGHEST_PRECEDENCE + 300` です。これはデフォルトの `MessageChatMemoryAdvisor` の順序（`HIGHEST_PRECEDENCE + 200`）よりも大きいため、デフォルトではメモリアドバイザーがツールループの***外側***に配置されます。[メモリとツールループ](./tools.md#memory-and-the-tool-loop)を参照してください。

::: info
`MessageChatMemoryAdvisor` および `ChatMemory` API は 2.1.0 以降非推奨となり、3.0.0 で削除される予定です。[セッションメモリ](../session.md)が推奨されます。[セッションメモリへの移行](../chat-memory.md#chat-memory-migration)を参照してください。
:::

## ビルダー {#builder}

`ToolCallingAdvisor.builder()` を使用して `ToolCallingAdvisor` を構築します。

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
ほとんどのアプリケーションでは、`ToolCallingAdvisor` を直接構築することはありません。`DefaultChatClient` が適切なデフォルト値で自動登録するためです。デフォルト以外の設定が必要な場合や、カスタムサブクラスに置き換える場合にのみ、手動で構築してください。
:::

### ビルダーオプション {#builder-options}

| オプション | 説明 | デフォルト値 |
| --- | --- | --- |
| `toolCallingManager(ToolCallingManager)` | ツール呼び出しの実行に使用される `ToolCallingManager` インスタンス。 | 自動構築されるインスタンス |
| `toolExecutionEligibilityChecker(ToolExecutionEligibilityChecker)` | モデルのレスポンスが別のツール呼び出しのイテレーションをトリガーすべきかどうかを判定する述語。デフォルトでは `chatResponse.hasToolCalls()` をチェックします。プロバイダー固有の停止理由ロジック（例: ツール呼び出しの存在に加えて finish-reason フィールドをチェックするなど）を適用するためにオーバーライドします。 | `chatResponse -> chatResponse != null && chatResponse.hasToolCalls()` |
| `advisorOrder(int)` | チェーン内でアドバイザーが適用される順序。`BaseAdvisor.HIGHEST_PRECEDENCE` と `BaseAdvisor.LOWEST_PRECEDENCE` の間である必要があります。他のどのアドバイザーがループの内側と外側のどちらで実行されるかを決定します。 | `HIGHEST_PRECEDENCE + 300` |
| `conversationHistoryEnabled(boolean)` | アドバイザーがイテレーション間で会話履歴を内部的に保持するかどうか。`true`（デフォルト）の場合、ループ内の各 LLM 呼び出しは、アドバイザー自身によって管理される過去のツール呼び出しとレスポンスの完全な履歴を受け取ります。`false` の場合、アドバイザーは最新のメッセージのみを転送します。これは、ループ内の `MemoryAdvisor` が履歴管理を引き継ぐ場合に有用です。 | `true` |
| `disableInternalConversationHistory()` | `conversationHistoryEnabled(false)` のショートカット。 | — |

### `ToolExecutionEligibilityChecker` {#checker}

`ToolExecutionEligibilityChecker` は関数型インターフェースです。

```java
@FunctionalInterface
public interface ToolExecutionEligibilityChecker {
    boolean isToolCallResponse(@Nullable ChatResponse chatResponse);
}
```

デフォルトのチェッカーは、レスポンスにツール呼び出しが含まれている場合に常に次のイテレーションを実行します。プロバイダー固有の動作を実装する場合は、これをオーバーライドします。

```java
ToolExecutionEligibilityChecker strictChecker = response ->
    response != null
        && response.hasToolCalls()
        && "tool_calls".equals(response.getMetadata().getFinishReason());

var advisor = ToolCallingAdvisor.builder()
    .toolExecutionEligibilityChecker(strictChecker)
    .build();
```

### 会話履歴の動作 {#conversation-history}

デフォルトでは、`ToolCallingAdvisor` はループ内で完全な会話履歴（ユーザーメッセージ、モデルレスポンス、ツール呼び出しリクエスト、ツールレスポンス）を保持します。後続の各イテレーションでは、完全な履歴がモデルに送信されます。

外部のメモリアドバイザーは最終的なユーザー/アシスタントのやり取りしか認識せず、イテレーションごとの履歴は `ToolCallingAdvisor` の内部的な関心事であるため、メモリがループの***外側***にある場合、これは適切な動作です。

以下の場合には `disableInternalConversationHistory()` を設定してください。

- ループの***内側***に `MemoryAdvisor` を配置する場合（イテレーションごとの履歴はそれ自体で管理されます）。
- ループを自身で駆動し、最新のメッセージのみを転送したい場合。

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
自動登録された `ToolCallingAdvisor` を使用する場合、`DefaultChatClient` はループ内に配置された `MemoryAdvisor` を検出し、内部履歴を自動的に無効化します。そのため、`disableInternalConversationHistory()` を自分で呼び出す必要はありません。手動での呼び出しが必要になるのは、`ToolCallingAdvisor` を直接構築する場合のみです。[メモリ: ループの内側](./tools.md#inside-the-loop)を参照してください。
:::

## フックメソッド {#hooks}

`ToolCallingAdvisor` は、ループ内の明確に定義されたポイントで protected のフックメソッドを公開しています。サブクラスはこれらのフックをオーバーライドして、ループ自体を再実装することなく動作をカスタマイズできます。

呼び出し（ブロッキング）パス用とストリーム（リアクティブ）パス用の2つの並行したファミリーが存在します。カスタムサブクラスでは、両方のモードを処理するために対応するペアをオーバーライドする必要があります。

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
| `doInitializeLoop` | 最初のイテレーションの前に一度だけ実行されます。セッションスコープの状態（インデックス、キャッシュ、拡張プロンプト）を設定するために使用します。 |
| `doBeforeCall` | 各イテレーションの前に実行されます。ツールの注入や削除、オプションの変更、イテレーションごとのコンテキストの追加に使用します。返されたリクエストがモデルに送信されます。 |
| `doAfterCall` | 各イテレーションのモデルレスポンスの後に実行されます。イテレーションごとの観測結果を記録したり、ループを継続するかどうかを決定する前にレスポンスを変換したりするために使用します。 |
| `doFinalizeLoop` | ループ終了後に一度だけ実行されます。集計メトリクスの出力、セッション状態のクリーンアップ、または最終的な変換の付与に使用します。 |
| `doGetNextInstructionsForToolCall` | 次のイテレーションでモデルに送信するメッセージを決定します。デフォルトの動作は `conversationHistoryEnabled` に依存します。`true` の場合は完全な会話履歴を返し、`false` の場合はシステムメッセージと最新のツールレスポンスのみを返します。これはチェーンの残りの部分に何が転送されるかにのみ影響します。[ツール呼び出しの上限](./tools.md#tool-call-limits)は、この設定に関係なく、現在のターンの完全な履歴に対して常に評価されます。 |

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

ストリームバリアントは、呼び出しバリアントと同じセマンティクスに従います。`doAfterStream` はイテレーションのチャンク間で集約されたレスポンスに対して動作し、`doFinalizeLoopStream` は出力 `Flux` 全体を変換できます。

### サブクラスの例 {#subclass-example}

`ToolSearchToolCallingAdvisor` は、`ToolCallingAdvisor` サブクラスの具体的な例です。これは `doInitializeLoop` と `doInitializeLoopStream` をオーバーライドしてセッション開始時にツールセットをインデックス化し、システムメッセージを拡張します。また、`doBeforeCall` と `doBeforeStream` をオーバーライドして、各イテレーションでその時点までに検出されたツールのみを注入します。ループの残りの処理はベースクラスから継承されます。

```java
public class MyAuditingToolCallingAdvisor extends ToolCallingAdvisor {

    private final AuditService audit;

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
            // protected のゲッターを使用して ToolCallingAdvisor.Builder から継承されたフィールドを使用
            return new MyAuditingToolCallingAdvisor(
                getToolCallingManager(),
                getToolExecutionEligibilityChecker(),
                getAdvisorOrder(),
                isConversationHistoryEnabled(),
                audit);
        }
    }
}
```

自己参照ジェネリクスパターン（`Builder<T extends Builder<T>>`）により、サブクラスビルダーはサブクラスの型を失うことなく継承されたセッターをチェーンできます。呼び出しごとの調整のために `DefaultChatClient` で使用されるコピーセマンティクスをサポートする必要がある場合は、`newCopy()` と `copy()` をオーバーライドしてください。

## 単一 `ToolAdvisor` 不変条件 {#single-tooladvisor-invariant}

`ToolAdvisor` はマーカーインターフェースです。`DefaultChatClient` はこれを使用して、特定のアドバイザーチェーン内にツールアドバイザーが厳密に1つだけ存在することを保証します。この不変条件により、2つのツール呼び出しアドバイザーが重複することによる潜在的な二重実行バグが防止されます。

実際には以下のようになります。

- 自動登録された `ToolCallingAdvisor` がその1つとしてカウントされます。
- `ToolAdvisor` を実装した2つ目のアドバイザー（例: カスタムサブクラス）を登録した場合、`DefaultChatClient` はデフォルトの登録をスキップし、ユーザーのアドバイザーを使用します — これにより不変条件が維持されます。
- `ToolAdvisor` を実装した2つのカスタムアドバイザーを同時に登録した場合、チェーンの構築は明確なエラーを出してフェイルファストします。

Spring Boot アプリケーションでデフォルトを置き換えるには、自動設定（auto-configuration）を介してサブクラスを登録します — [カスタム ToolAdvisor: 自動設定の統合](./tools.md#custom-tool-advisor-autoconfig)を参照してください。

## ユーザー制御ストリーミング {#user-controlled-streaming}

[ユーザー制御のツール実行](./tools.md#user-controlled-tool-execution)ではブロッキングバリアントについて説明しています。このセクションではストリーミングについて説明します。

`.stream()` を使用してループを手動で駆動する場合、各イテレーションはチャンクの `Flux` を生成します。生のストリームを下流のサブスクライバー（例: SSE エンドポイント）に転送しながら、`ChatClientMessageAggregator` を使用してツール呼び出し検出のためにチャンクを集約します。

```java
ChatClient chatClient = ...
ToolCallingManager toolCallingManager = ToolCallingManager.builder().build();

ToolCallback[] tools = ToolCallbacks.from(new WeatherTools());
ChatOptions chatOptions = ToolCallingChatOptions.builder().toolCallbacks(tools).build();

String question = "What is the weather in Amsterdam and Paris?";
Prompt prompt = new Prompt(List.of(new UserMessage(question)), chatOptions);

AtomicReference<ChatClientResponse> ref = new AtomicReference<>();

new ChatClientMessageAggregator().aggregateChatClientResponse(
    chatClient.prompt()
        .messages(prompt.getInstructions())
        .options(chatOptions)
        .advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))
        .stream()
        .chatClientResponse()
        .doOnNext(chunk -> forwardToSse(chunk)),  // サイドチャネル送信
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
            .options(chatOptions)
            .advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))
            .stream()
            .chatClientResponse()
            .doOnNext(chunk -> forwardToSse(chunk)),
        nextRef::set
    ).blockLast();

    response = nextRef.get();
}
```

このパターンは冗長です。ほとんどの場合、[ループの内側にカスタムアドバイザーを配置する](#observing-the-tool-calling-loop)方法をお勧めします。フレームワークのループを維持したまま、チャンクストリームのみをインターセプトできます。

## ツール呼び出しループの監視 {#observing-the-tool-calling-loop}

ほとんどの監視ユースケース（UI への進行状況のストリーミング、監査ログへのツール呼び出しイベントの転送、イテレーションごとのメトリクスの記録など）では、自動登録を無効にしたり、自分でループを駆動したりする必要はありません。カスタムアドバイザーに `ToolCallingAdvisor.DEFAULT_ORDER` より大きい順序（order）を設定して、ループの***内側***に配置します。

```java
public class ToolCallObservingAdvisor implements CallAdvisor, StreamAdvisor {

    private final Consumer<ChatClientResponse> observer;

    @Override
    public int getOrder() {
        return Ordered.HIGHEST_PRECEDENCE + 400;  // ToolCallingAdvisor（order 300）の内側
    }

    @Override
    public ChatClientResponse adviseCall(ChatClientRequest request, CallAdvisorChain chain) {
        // 各イテレーションのリクエストには、以前のイテレーションからの ToolResponseMessage が含まれます
        request.prompt().getInstructions().forEach(msg -> log.debug("Message: {}", msg));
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

自動登録された `ToolCallingAdvisor` と一緒に監視アドバイザーを登録します。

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

`ToolCallObservingAdvisor` はすべてのイテレーションで実行されます。`ToolCallingAdvisor` が返されるストリームからツール呼び出しチャンクをフィルタリングして除外するため、メインの呼び出し元はそれらを受信しません。
ストリーミングの呼び出し元は、ツール呼び出し自体ではないツール呼び出し引数の差分（delta）を引き続き受け取ります（[ツール呼び出し引数のストリーミング](./tools.md#streaming-tool-call-arguments)を参照）。

## 直接返却（Return Direct） {#return-direct}

ツールの `ToolMetadata` で `returnDirect = true` が設定されている場合、`ToolCallingAdvisor` は次のように動作します。

1. 通常どおりツール呼び出しを実行します。
2. `ToolExecutionResult` 内の `returnDirect` フラグを検出します。
3. ループを抜けます。
4. ツールの出力を生成コンテンツとする `ChatResponse` として、ツールの実行結果を呼び出し元に直接返します。

モデルがツールの結果を見ることはなく、ラウンドトリップはスキップされます。これは、ツールの出力が最終的な回答である場合（例: RAG の取得結果など）や、ツールによってエージェントの推論ループを終了させたい場合に有用です。

::: info
モデルが単一のイテレーションで複数のツール呼び出しを要求した場合、呼び出された***すべて***のツールの `returnDirect` が `true` の場合にのみ `returnDirect` が尊重されます。そうでない場合、結果はモデルに送り返され、ループが続行されます。ツール定義でのフラグの宣言については、[Return Direct](./tools.md#return-direct)を参照してください。
:::

## 確認のための停止（Pausing for Confirmation） {#pausing-for-confirmation}

`ToolCallingManager` が `ToolCallConfirmationRequiredException` をスローしてツールの呼び出しに人の確認が必要であることを通知した場合、`ToolCallingAdvisor` は応答のいかなる呼び出しも実行せずにループを停止します。
レスポンスメタデータの `ToolCallDecisions.AWAITING_DECISION_METADATA_KEY` に判断待ちの呼び出しのキーを含めて、呼び出し元に応答を返します。
ストリーミングの場合、最後のチャンクがツール呼び出しとキーを伝達し、応答の finish reason を維持します。

アドバイザーはループが一時停止している間、状態を保持しません。
アプリケーションは `ToolCallingManager` を通じて判断を実行し、次のリクエストとしてツールの結果を送信することで、新しいループを開始します。
どの呼び出しが確認を必要とするかはアドバイザーではなく、マネージャー側で設定されます。
[ツール呼び出しの確認](./tool-call-confirmation.md)を参照してください。

## 自動登録のオプトアウト {#opting-out}

自動設定された `ChatClient` からのすべての呼び出しに対して `ToolCallingAdvisor` の自動登録をグローバルに無効にするには、次のようにします。

```properties
spring.ai.chat.client.tool-calling.enabled=false
```

単一の呼び出しでのみ無効にするには、次のようにします。

```java
chatClient.prompt("What day is tomorrow?")
    .tools(new DateTimeTools())
    .advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))
    .call()
    .content();
```

自動登録をオフにすると、`.tools(…)` 経由で渡されたツールはモデルに送信されますが、レスポンス内のツール呼び出しは自動的には実行***されません***。この場合、[ユーザー制御モード](./tools.md#user-controlled-tool-execution)になります。

## 関連情報 {#see-also}

- [ツール呼び出し: ツール呼び出しループ](./tools.md#the-tool-calling-loop) — 概念的な概要
- [ツール呼び出し: メモリとツールループ](./tools.md#memory-and-the-tool-loop) — 内側/外側の順序付け
- [ツール呼び出し: ループの拡張](./tools.md#extending-the-loop) — カスタムサブクラス向けの自動設定拡張ポイント
- [ツール検索ツール](./tool-search-tool.md) — 段階的ツール開示を実装した具体的なサブクラスである `ToolSearchToolCallingAdvisor`
- [ツール呼び出しの確認](./tool-call-confirmation.md) — 人がツール呼び出しを許可または拒否するまでループを一時停止
- [再帰的アドバイザー](../advisors-recursive.md) — 基盤となる再帰的アドバイザーパターン
- [アドバイザー](../advisors.md) — より広範なアドバイザーシステム