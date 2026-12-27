---
title: "ツール呼び出しループ"
---

# ツール呼び出しループ {#_title}

## ツール呼び出しループ {#the-tool-calling-loop}

`ChatClient` リクエストで `.call()` または `.stream()` を呼び出すと、リクエストは Advisor（アドバイザー）チェーンを通過します。
`DefaultChatClient` によって自動登録される `ToolCallingAdvisor` が、ツール実行のライフサイクルを管理します:

![Tool Calling Advisor Flow](/spring-ai/tools/spring-ai-tool-calling-advisor-flow.png)

1. Advisor は、登録されているすべてのツール定義を含めてリクエストをモデルに送信します。
2. モデルはツールを呼び出すかどうかを判断し、レスポンスを返します。
3. レスポンスにツール呼び出しが含まれている場合、Advisor は以下を行います:

   1. それらを `ToolCallingManager` に渡し、一致する `ToolCallback` を見つけて実行します。
   2. ツールの実行結果を会話履歴に追加します。
   3. 更新された履歴をモデルに送り返します。

4. ステップ 2〜3 は、モデルがツール呼び出しを含まないレスポンスを生成するまで繰り返され、そのレスポンスが呼び出し元に返されます。

ブロッキング（`.call()`）モードとストリーミング（`.stream()`）モードの両方が完全にサポートされています。

`ToolCallingAdvisor` は***再帰的 Advisor（Recursive Advisor）***です。ループの反復ごとにダウンストリームの Advisor チェーンに再進入します。
構造化出力の検証リトライや、その他のループする Advisor パターンも同じメカニズムで駆動します。
基盤となるパターンについては、[Recursive Advisors](../advisors/recursive.md) を参照してください。

`DefaultChatClient` は、チェーン内に***最大で1つの `ToolAdvisor` のみが存在すること***を強制します。
2つ目を登録しようとすると、明示的なエラーで失敗します。

`ToolCallingAdvisor` の完全なビルダー API、フックメソッド、設定オプションについては、[ToolCallingAdvisor](./tool-calling-advisor.md) を参照してください。

### ストリーミングツール呼び出し引数 {#streaming-tool-call-arguments}

ストリーミング時、API がツール呼び出し引数のストリーミングに対応しているチャットモデル（Anthropic、OpenAI Chat Completions および Responses、Amazon Bedrock Converse、DeepSeek）は、それらを呼び出し元にもストリーミングします。これにより、モデルが引数を書き込んでいる最中でも、UI 上でモデルがどのツールをどのような引数で呼び出しているかを表示できます。
各引数のデルタ（増分データ）は、部分的なものとしてマークされた（`StreamingParts` を参照）`ToolCallPart` を保持するチャンクとして届き、呼び出しの ID と名前、および新しい引数の断片のみを含みます。
呼び出しの最初のデルタには、すでに引数が含まれている場合もあれば、まだ含まれていない場合もあります。
呼び出しの各断片を結合したものが完全な引数となりますが、個々の断片は通常、有効な JSON ではありません。
完全なツール呼び出しは若干異なる場合があります。たとえば、Bedrock は引数のない呼び出しを `{}` に補完します。
一部の OpenAI 互換サーバーのように、ID と名前が別々のデルタで届く呼び出しの場合、OpenAI Chat Completions や DeepSeek からはデルタがストリーミングされず、完全なツール呼び出しのみが届きます。

部分的な `ToolCallPart` はツール呼び出しそのものではありません。`AssistantMessage.getToolCalls()` および `hasToolCalls()` はこれをスキップするため、`ToolCallingManager` が実行することはなく、`MessageAggregator` もこれを集約しないため、Memory Advisor が永続化することもありません。
チャットモデルは後から同じレスポンス内で完全なツール呼び出しを発行し、`ToolCallingAdvisor` がそれを実行して、従来どおりそのチャンクをストリームから除外します。

```java
chatClient.prompt("Write a hello world script to hello.py")
    .tools(new FileTools())
    .stream()
    .chatResponse()
    .subscribe(response -> response.getResults().forEach(generation -> {
        for (MessagePart part : generation.getOutput().getParts()) {
            if (part instanceof ToolCallPart toolCallPart && StreamingParts.isPartial(part)) {
                ToolCall delta = toolCallPart.toolCall();
                ui.showToolCallProgress(delta.id(), delta.name(), delta.arguments());
            }
        }
    }));
```

`.stream().content()` には影響しません。引数のデルタチャンクにはテキストが含まれないためです。

## メモリとツールループ {#memory-and-the-tool-loop}

::: info
`MessageChatMemoryAdvisor` および `ChatMemory` API は 2.1.0 以降非推奨となっており、3.0.0 で削除される予定です。[Session Memory](../memory/session/index.md) への移行が推奨されます。[Migrating to Session Memory](../upgrading/session-memory.md) を参照してください。
Session Memory Advisor はデフォルトでループの内側に配置されます。[ChatClient Integration](../memory/session/chat-client.md) を参照してください。
:::

`ToolCallingAdvisor`（デフォルト順序: `HIGHEST_PRECEDENCE + 300`）に対して `MessageChatMemoryAdvisor` をどこに配置するかによって、メモリストアがキャプチャする会話コンテキストの範囲が決まります。

### ループの外側（デフォルト） {#outside-the-loop}

`MessageChatMemoryAdvisor` のデフォルト順序は `HIGHEST_PRECEDENCE + 200` です。これは `ToolCallingAdvisor` よりも低いため、ループの***外側***に配置されます。
この Memory Advisor は以下のように動作します:

- ループが開始する前に、履歴を1度だけロードします。
- ループ完了後に、最後のユーザーメッセージと最後のアシスタントメッセージのみを永続化します。
- ツール呼び出しリクエストやツールレスポンスメッセージは一切参照しません。

これは安全なデフォルトであり、すべての `ChatMemoryRepository` 実装で動作します。
また、ツールループが各 `ChatModel` の内部にあり、メモリがツールメッセージを監視できなかった Spring AI 1.x の動作とも一致します。

```java
var chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory).build())  // デフォルトではループの外側
    .build();
```

### ループの内側 {#inside-the-loop}

以降のターンでモデルに完全なツールトランスクリプト（会話ログ）を提供し、何がすでに試行されたか、どのツールが呼び出され、何が返されたかを推論できるようにするには、`ToolCallingAdvisor.DEFAULT_ORDER` よりも大きい順序を指定して、Memory Advisor をループの***内側***に配置します:

```java
var chatMemoryAdvisor = MessageChatMemoryAdvisor.builder(chatMemory)
    .order(BaseAdvisor.HIGHEST_PRECEDENCE + 400)  // ToolCallingAdvisor の内側（後ろ）
    .build();

var chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(chatMemoryAdvisor)
    .build();
```

重複書き込みを防ぐため、Memory Advisor がループの内側に配置されている場合、`ToolCallingAdvisor` の内部会話履歴は無効にする必要があります。
***自動登録される `ToolCallingAdvisor` を使用する場合、これは自動的に行われます***。`DefaultChatClient` はループ内の任意の `MemoryAdvisor` を検出し、追加の設定なしで内部履歴を無効化します。
`ToolCallingAdvisor` を手動で構築する場合は、ビルダーで `.disableInternalConversationHistory()` を明示的に呼び出してください。

::: info
内部履歴を無効にしても、各ラウンドでチェーンの残りの部分に転送される内容が変わるだけです。[ツール呼び出し制限](./reference.md#tool-call-limits)は、内部履歴の設定にかかわらず現在のターンの完全な履歴を参照するため、Memory Advisor がループの内側にネストされていても制限は正しく機能し続けます。
:::

![ChatMemoryAdvisor inside the ToolCallingAdvisor loop](/spring-ai/tools/spring-ai-tool-calling-with-inside-memory.png)

### バックエンドの互換性 {#backend-compatibility}

すべての `ChatMemoryRepository` がツールメッセージを永続化できるわけではありません。
リポジトリは、通常のユーザーターンやアシスタントターンとともに、`ToolResponseMessage` やツール呼び出しリクエストメッセージをシリアライズする方法を認識している必要がありますが、現在のほとんどの実装は後者（ユーザーおよびアシスタントのターン）のみをモデル化しています。

バージョン 2.0 時点で、すべてのメッセージセットをサポートしている組み込みリポジトリは以下のとおりです:

- [InMemoryChatMemoryRepository](../integrations/stores/chat-memory-repositories.md#_in_memory_repository)
- [RedisChatMemoryRepository](../integrations/stores/chat-memory-repositories.md#_redischatmemoryrepository)
- [Neo4jChatMemoryRepository](../integrations/stores/chat-memory-repositories.md#_neo4j_chatmemoryrepository)

これらはいずれもループの内側に配置しても安全です。

::: tip
完全なツールメッセージのサポート、イベントログ、およびターン対応のコンパクション（圧縮）を備えた JDBC ベースの永続化には、[Session Memory](../memory/session/index.md) とその [JDBC リポジトリ](../integrations/stores/session-jdbc.md) を使用してください。
:::

## ユーザー制御によるツール実行 {#user-controlled-tool-execution}

自動登録されるループはほとんどのケースに対応しますが、シナリオによっては各反復を自身で制御する必要があります:

- 外部の承認ステップによってツールの実行を制御（ゲート）する場合。
  人間が個々のツール呼び出しを承認する用途では、[ツール呼び出しの確認（Tool Call Confirmation）](./confirmation.md) を使用することで、ループを維持したまま一時停止するだけに留めることができます。
- 処理途中の進捗を SSE や WebSocket のエンドポイントに転送する場合。
- ターン間に条件分岐ロジックを適用する場合。
- サイドチャネルのシグナルに基づいてループを停止する場合。

リクエストで `AdvisorParams.toolCallingAdvisorAutoRegister(false)` を設定することで、呼び出しごとに自動登録をオプトアウトできます。
呼び出し元は、`ChatResponse` 内のツール呼び出しを検出し、`ToolCallingManager` を介してそれらを実行する責任を担うことになります:

```java
ChatClient chatClient = ...
ToolCallingManager toolCallingManager = ToolCallingManager.builder().build();

ToolCallback[] tools = ToolCallbacks.from(new WeatherTools());
ToolCallingChatOptions chatOptions = ToolCallingChatOptions.builder().toolCallbacks(tools).build();

String question = "What is the weather in Amsterdam and Paris?";

// ToolCallingAdvisor が無効化されているため、ツールループは自動実行されない
ChatClientResponse response = chatClient.prompt()
    .user(question)
    .tools(tools)
    .advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))
    .call()
    .chatClientResponse();

Prompt prompt = new Prompt(List.of(new UserMessage(question)), chatOptions);

// ループを自身で制御 — 各反復を監視および中断可能
while (response.chatResponse() != null && response.chatResponse().hasToolCalls()) {
    ToolExecutionResult result = toolCallingManager.executeToolCalls(prompt, response.chatResponse());
    prompt = new Prompt(result.conversationHistory(), chatOptions);
    response = chatClient.prompt()
        .messages(result.conversationHistory())
        .tools(tools)
        .advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))
        .call()
        .chatClientResponse();
}
```

同様のパターンはストリーミング API にも適用可能で、各反復のチャンク `Flux` を `ChatClientMessageAggregator` で集約しながらサブスクライバーに転送できます。
ストリーミング版の完全なコードについては、[User-Controlled Streaming](./tool-calling-advisor.md#user-controlled-streaming) を参照してください。

自動構成された `ChatClient` からのすべての呼び出しに対して、自動登録をグローバルに無効化するには、以下を設定します:

```properties
spring.ai.chat.client.tool-calling.enabled=false
```

::: info
フレームワークの外部で自前でループを駆動すると、各ラウンドのオブザーバビリティ（監視）や、ループ内で実行されるはずだった Advisor もバイパスされます。
UI への途中経過のストリーミングを含め、ほとんどの要件では、完全にオプトアウトするよりも、カスタム Advisor をループの***内側***に配置する（[ループの拡張](#extending-the-loop) を参照）方がシンプルで組み合わせやすい構成になります。
:::

## ループの拡張: カスタム `ToolAdvisor` {#extending-the-loop}

ツールループはブラックボックスではありません。
`ToolCallingAdvisor` は明確に定義されたポイントでフックメソッドを公開しており、`DefaultChatClient` の自動構成はカスタム実装を透過的に受け入れます。
これは、プログレッシブツールディスクロージャー（段階的ツールの開示）を実装するために `ToolSearchToolCallingAdvisor` が使用しているのと同じ拡張ポイントです。

`ToolAdvisor` はマーカーインターフェースです。カスタムのツール呼び出し Advisor はこれを実装する必要があり、それによって `DefaultChatClient` がそれを認識し、Advisor が1つのみである制約を適用し、デフォルトの代わりに登録します。

### フックメソッド {#hook-methods}

基本となる `ToolCallingAdvisor` は、5組の protected フックメソッド（call 用と stream 用の各パスに1つずつ）を公開しています:

| フック | 実行タイミング |
| --- | --- |
| `doInitializeLoop` / `doInitializeLoopStream` | 最初の反復の前に1度だけ |
| `doBeforeCall` / `doBeforeStream` | 各反復の前 |
| `doAfterCall` / `doAfterStream` | 各反復の後 |
| `doFinalizeLoop` / `doFinalizeLoopStream` | ループ終了後に1度だけ |
| `doGetNextInstructionsForToolCall` / `doGetNextInstructionsForToolCallStream` | ツール実行後、次の反復のメッセージを構築するため |

`ToolSearchToolCallingAdvisor` は、`doInitializeLoop` を使用してツールセットをインデックス化し、システムメッセージを拡張し、`doBeforeCall` を使用してこれまでに発見されたツールのみを注入します。
任意のカスタムサブクラスもこれと同じパターンに従います。

カスタムループの一般的なユースケース:

- ***承認ゲート*** — 破壊的なツールを実行する前に一時停止し、人間の確認を待つ。
- ***オブザーバビリティ（可観測性）*** — 各ツール呼び出しの構造化イベントをサイドチャネルに出力する。
- ***予算の適用*** — セッションごとのトークン数や LLM 呼び出し回数をカウントし、制限を超えた場合は中止する。
- ***カスタムツール解決*** — 起動時には利用できない動的なソースからツールを解決する。

### 自動構成との統合 {#custom-tool-advisor-autoconfig}

カスタム `ToolAdvisor` 実装は、手動での `ChatClient` 配線を必要とせずに自動構成システムに組み込むことができます。
拡張ポイントとなるのは `ToolCallingAdvisor.Builder<?>` Bean です。

`ChatClientAutoConfiguration` は、`@ConditionalOnMissingBean` で保護されたデフォルトの `ToolCallingAdvisor.Builder<?>` Bean を宣言しています。
これを置き換えるには、`ChatClientAutoConfiguration` の***前***に実行される自動構成で、基本の `ToolCallingAdvisor.Builder<?>` 型として型付けされた独自の `ToolCallingAdvisor.Builder<?>` Bean を登録します:

```java
@AutoConfiguration(beforeName = "org.springframework.ai.model.chat.client.autoconfigure.ChatClientAutoConfiguration")
@ConditionalOnProperty(prefix = "my.advisor", name = "enabled", havingValue = "true")
public class MyToolAdvisorAutoConfiguration {

    @Bean
    @ConditionalOnMissingBean
    ToolCallingAdvisor.Builder<?> toolCallingAdvisorBuilder(ToolCallingManager toolCallingManager) {
        return MyCustomToolCallingAdvisor.builder()
            .toolCallingManager(toolCallingManager);
    }
}
```

その後、`ChatClient.Builder` はカスタムビルダーを使用して、Advisor を透過的に自動登録します。
`ToolSearchToolCallingAdvisor` の自動構成でもまったく同じメカニズムが使用されています。
ビルダーは、[サブクラスの例](./tool-calling-advisor.md#subclass-example) のように、`newCopy()` と `copy()` をオーバーライドする必要があります。
`ChatClient` はリクエストごとにビルダーの `copy()` を呼び出すため、オーバーライドしない場合、サブクラスではなく通常の `ToolCallingAdvisor` が自動登録されてしまいます。

`ToolCallingAdvisor` の完全なビルダー API とフックのシグネチャについては、[ToolCallingAdvisor](./tool-calling-advisor.md) を参照してください。

## ループの停止と監視 {#_stopping_and_observing_the_loop}

ループはモデルが最終的な回答を生成するまで実行されます。
停止ボタンが押されたり、予算が使い果たされたりした際などに早期終了させるには、ループ内の Advisor がモデルへの各リクエストの前にシグナルをチェックします。

::: tip コミュニティ: Spring AI Agent Utils
[Spring AI Agent Utils](../agents/agent-utils.md#_stopping_and_observing_the_loop) は、この処理を行う `InterruptAdvisor` と、すべてのツール呼び出しを監視する `ToolCallListener` を提供しています。
:::