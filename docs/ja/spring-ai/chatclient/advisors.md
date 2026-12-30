# ChatClient における Advisor と Memory

## Advisor {#_advisors}

`ChatClient` のすべての呼び出しは、Advisor のチェーンによって実行されます。
[Advisor](../advisors/index.md) では、Advisor チェーン、Advisor の順序、および共有されるコンテキストについて説明しています。
このページでは、`ChatClient` で Advisor を設定する方法について説明します。

ユーザーのテキストを使用して AI モデルを呼び出す際の一般的なパターンは、コンテキストデータを用いてプロンプトを追加または拡張することです。

このコンテキストデータにはさまざまなタイプがあります。
一般的なタイプは以下のとおりです。

- ***独自のデータ***: これは、AI モデルがトレーニングされていないデータです。
  モデルが類似したデータを見たことがある場合でも、追加されたコンテキストデータがレスポンスの生成において優先されます。
- ***会話履歴***: チャットモデルの API はステートレスです。
  AI モデルに自分の名前を伝えても、それ以降のやり取りでは記憶されません。
  レスポンスを生成する際に過去のやり取りが確実に考慮されるようにするには、リクエストごとに会話履歴を送信する必要があります。

### ChatClient での Advisor の設定 {#_advisor_configuration_in_chatclient}

ChatClient の Fluent API は、Advisor を設定するための `AdvisorSpec` インターフェースを提供します。
このインターフェースは、パラメータの追加、複数のパラメータの一括設定、およびチェーンへの1つ以上の Advisor の追加を行うメソッドを提供します。

```java
interface AdvisorSpec {
    AdvisorSpec param(String k, Object v);
    AdvisorSpec params(Map<String, Object> p);
    AdvisorSpec advisors(Advisor... advisors);
    AdvisorSpec advisors(List<Advisor> advisors);
}
```

::: warning
チェーンは、Advisor を登録した順序ではなく、それぞれの `getOrder()` の値によってソートされた順序で Advisor を実行します。
順序によって Advisor がどこで実行されるかがどのように決定されるか、および組み込み Advisor のデフォルトの順序については、[Order](../advisors/index.md#_order) を参照してください。
:::

以下の例では、[セッションメモリ](../memory/session/index.md)と検索を組み合わせています。

```java
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(SessionAdvisors.builder(sessionService).build())
    .build();

String answer = chatClient.prompt()
    .advisors(QuestionAnswerAdvisor.builder(vectorStore).build())
    .advisors(SessionAdvisors.session(sessionId))
    .user(userText)
    .call()
    .content();
```

`SessionAdvisors` は `SessionTurnAdvisor`（順序: `HIGHEST_PRECEDENCE + 200`）と `SessionMemoryAdvisor`（順序: `HIGHEST_PRECEDENCE + 1000`）を構築し、`QuestionAnswerAdvisor` の順序は `0` です。
`SessionTurnAdvisor` が最初に実行され、ツール呼び出しループの外側でターンを1回記録します。
次に `SessionMemoryAdvisor` がプロンプトに会話履歴を追加します。
その後、`QuestionAnswerAdvisor` が実行され、ベクターストアからユーザーの質問を検索して、見つかったドキュメントを追加します。
Advisor を別の順序で登録しても、同じチェーンが構築されます。

::: info
すべての呼び出しには、ここでは `SessionAdvisors.session(sessionId)` を介してセッション ID を含める必要があります。
デフォルトのセッションはありません。
:::

[Question Answer Advisor について詳しく知る](../rag/index.md#_questionansweradvisor)

### 検索拡張生成（Retrieval Augmented Generation） {#_retrieval_augmented_generation}

[検索拡張生成（Retrieval Augmented Generation）](../rag/index.md) ガイドを参照してください。

### ロギング {#_logging}

`SimpleLoggerAdvisor` は、`ChatClient` の `request` および `response` データをログに記録する Advisor です。
これは、AI とのやり取りのデバッグや監視に役立ちます。

::: tip
Spring AI は、LLM およびベクターストアのやり取りに対するオブザーバビリティをサポートしています。
詳細については、[オブザーバビリティ](../observability/index.md) ガイドを参照してください。
:::

ロギングを有効にするには、ChatClient の作成時に Advisor チェーンに `SimpleLoggerAdvisor` を追加します。
デフォルトの順序は `0` であり、ツール呼び出しループの内部に配置されるため、モデルへのすべてのリクエストとレスポンスが記録されます。
チェーン内の別の場所でログを記録するには、異なる順序を指定します。

```java
ChatResponse response = ChatClient.create(chatModel).prompt()
        .advisors(new SimpleLoggerAdvisor())
        .user("Tell me a joke?")
        .call()
        .chatResponse();
```

ログを確認するには、Advisor パッケージのログレベルを `DEBUG` に設定します。

```text
logging.level.org.springframework.ai.chat.client.advisor=DEBUG
```

これを `application.properties` または `application.yaml` ファイルに追加します。

次のコンストラクタを使用すると、`ChatClientRequest` および `ChatResponse` からどのデータをログに記録するかをカスタマイズできます。

```java
SimpleLoggerAdvisor(
    Function<ChatClientRequest, String> requestToString,
    Function<ChatResponse, String> responseToString,
    int order
)
```

使用例:

```java
SimpleLoggerAdvisor customLogger = new SimpleLoggerAdvisor(
    request -> "Custom request: " + request.prompt().getUserMessage(),
    response -> "Custom response: " + response.getResult(),
    0
);
```

これにより、特定のニーズに合わせてログに記録する情報を調整できます。

::: tip
本番環境では機密情報のロギングに注意してください。
:::

### ツール呼び出し（Tool Calling） {#_tool_calling}

`ChatClient` は、自動登録が明示的に無効化されていない限り（下記参照）、Advisor チェーンに `ToolCallingAdvisor` を常に自動登録します。
これにより、呼び出し時に静的なツールが設定されていない場合でも、別の Advisor によって実行時に動的に挿入されたツールが正しく処理されます。

```java
String response = ChatClient.builder(chatModel)
    .build()
    .prompt("What day is tomorrow?")
    .tools(new DateTimeTools())   // ToolCallingAdvisor は自動登録されます
    .call()
    .content();
```

`ToolCallingAdvisor` は、デフォルトで `Ordered.HIGHEST_PRECEDENCE + 300` に登録されます。

#### 自動登録の無効化 {#_disabling_auto_registration}

##### グローバル（すべての呼び出し） {#_globally_all_calls}

自動構成された `ChatClient` から行われるすべての呼び出しに対して自動登録を無効にするには、`spring.ai.chat.client.tool-calling.enabled=false` を設定します。

```properties
spring.ai.chat.client.tool-calling.enabled=false
```

このプロパティが設定されている場合でも、ツールは定義として AI モデルに送信されますが、レスポンス内のツール呼び出しは自動的には実行されません。
ループを自身で制御するには、[ユーザー制御によるツール実行](../tools/loop.md#user-controlled-tool-execution) を使用してください。

##### 呼び出し単位 {#_per_call}

`AdvisorParams.toolCallingAdvisorAutoRegister(false)` を使用して、単一の呼び出しに対して自動登録を無効にできます。

```java
chatClient.prompt("What day is tomorrow?")
    .tools(new DateTimeTools())
    .advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))
    .call()
    .content();
```

または、独自の `ToolCallingAdvisor`（または `ToolAdvisor` を実装した他の Advisor）を提供することもできます。その場合、チェーンにすでに `ToolAdvisor` が含まれているため、自動登録は自動的に抑制されます。

カスタム Advisor は `.advisors()` 経由で渡すことができます。

```java
chatClient.prompt("What day is tomorrow?")
    .tools(new DateTimeTools())
    .advisors(customAdvisor)    // 自動登録は抑制されます
    .call()
    .content();
```

#### デフォルトの ToolCallingAdvisor のカスタマイズ {#_customizing_the_default_toolcallingadvisor}

`spring.ai.chat.client.tool-calling.*` プロパティは、自動構成される `ToolCallingAdvisor` を制御します。

| プロパティ | デフォルト | 説明 |
| --- | --- | --- |
| `spring.ai.chat.client.tool-calling.enabled` | `true` | すべての呼び出しに対して `ToolCallingAdvisor` の自動登録を無効にする場合は `false` に設定します。ツールは引き続きモデルに送信されますが、ツール呼び出しは自動的に実行されません。 |
| `spring.ai.chat.client.tool-calling.advisor-order` | `Ordered.HIGHEST_PRECEDENCE + 300` | Advisor チェーン内での自動登録される `ToolCallingAdvisor` の位置。 |

##### Spring Boot: Advisor の順序プロパティ {#_spring_boot_advisor_order_property}

自動登録される Advisor を調整する最も簡単な方法は、`spring.ai.chat.client.tool-calling.advisor-order` プロパティを使用することです。
これは、`ToolCallingAdvisor` が Advisor チェーンのどこに挿入されるかを制御します。

```properties
spring.ai.chat.client.tool-calling.advisor-order=0
```

この値は、ツール呼び出しループの*内側*で実行する必要がある（つまり、イテレーションごとに繰り返される）Advisor の順序よりも低く、ループの*外側*で実行する必要がある（つまり、ユーザーリクエストごとに1回だけ実行される）Advisor よりも高く設定する必要があります。
デフォルトは `ToolCallingAdvisor.DEFAULT_ORDER` です。

##### Spring Boot: ユーザー制御によるツール実行 {#_spring_boot_user_controlled_tool_execution}

中間チャンクを UI に転送するなど、ツール呼び出しループの各イテレーションを監視するには、呼び出しごとに自動登録される Advisor を無効にし、`AdvisorParams.toolCallingAdvisorAutoRegister(false)` を使用して自身でループを制御します。
完全な例については、[ユーザー制御によるツール実行 — ChatClient を使用](../tools/loop.md#user-controlled-tool-execution) を参照してください。

##### Spring Boot: カスタム `ToolCallingAdvisor.Builder` Bean {#_spring_boot_custom_toolcallingadvisor_builder_bean}

カスタム `ToolCallingManager` を提供するなど、より高度なカスタマイズを行うには、`ToolCallingAdvisor.Builder<?>` Bean を宣言します。
自動構成された Bean には Spring Boot の `@ConditionalOnMissingBean` が付与されているため、自身で定義した Bean が優先されます。

```java
@Bean
ToolCallingAdvisor.Builder<?> toolCallingAdvisorBuilder(ToolCallingManager myToolCallingManager) {
    return ToolCallingAdvisor.builder()
        .toolCallingManager(myToolCallingManager)
        .advisorOrder(Ordered.LOWEST_PRECEDENCE);
}
```

その後、`ChatClient.Builder` Bean はこのカスタムビルダーを使用して自動的にワイヤリングされます。

##### Spring Boot を使用しない場合 {#_without_spring_boot}

Spring Boot の自動構成を使用しない場合は、事前設定された `ToolCallingAdvisor.Builder` を `ChatClient.builder()` に直接渡します。

```java
ToolCallingManager customManager = ToolCallingManager.builder()
    // カスタムリゾルバ、例外プロセッサなど
    .build();

ChatClient chatClient = ChatClient
    .builder(chatModel, observationRegistry, null, null,
            ToolCallingAdvisor.builder().toolCallingManager(customManager))
    .build();

// ツールを登録するすべてのプロンプトで、自動登録された Advisor 内の customManager が使用されます
chatClient.prompt("What day is tomorrow?")
    .tools(new DateTimeTools())
    .call()
    .content();
```

#### ToolAdvisor マーカーインターフェース {#_tooladvisor_marker_interface}

`ToolAdvisor` は、Advisor チェーンがすでにツール実行を処理していることを `ChatClient` に通知するマーカーインターフェースです。
カスタム Advisor でこのインターフェースを実装すると、2つ目の `ToolCallingAdvisor` が自動登録されるのを防ぐことができます。

詳細については、[ループの拡張: カスタム ToolAdvisor](../tools/loop.md#extending-the-loop) を参照してください。

## チャットメモリ（Chat Memory） {#_chat_memory}

::: info
`MessageChatMemoryAdvisor` および `ChatMemory` API は 2.1.0 以降非推奨となり、3.0.0 で削除される予定です。[セッションメモリ](../memory/session/index.md) を使用してください。[セッションメモリへの移行](../upgrading/session-memory.md) を参照してください。
:::

インターフェース `ChatMemory` は、チャットの会話メモリ用のストレージを表します。
会話へのメッセージの追加、会話からのメッセージの取得、および会話履歴のクリアを行うメソッドを提供します。

現在、組み込みの実装として `MessageWindowChatMemory` が1つ提供されています。

`MessageWindowChatMemory` は、指定された最大サイズ（デフォルト: 20メッセージ）までのメッセージウィンドウを維持するチャットメモリ実装です。
メッセージ数がこの制限を超えると古いメッセージは破棄されますが、システムメッセージは保持されます。
新しいシステムメッセージが追加された場合、以前のすべてのシステムメッセージがメモリから削除されます。
これにより、メモリ使用量を一定の範囲内に抑えつつ、最新のコンテキストを会話で常に利用できるようにします。

`MessageWindowChatMemory` は、チャットの会話メモリ用のストレージ実装を提供する `ChatMemoryRepository` 抽象化によって支えられています。
`InMemoryChatMemoryRepository`、`JdbcChatMemoryRepository`、`CassandraChatMemoryRepository`、`Neo4jChatMemoryRepository`、`MongoChatMemoryRepository`、`RedisChatMemoryRepository` など、いくつかの実装が利用可能です。

::: warning
`MemoryAdvisor.CONVERSATION_ID` パラメータは、すべてのメモリ Advisor で**必須**です。
`.advisors(a -> a.param(MemoryAdvisor.CONVERSATION_ID, conversationId))` を介して呼び出しごとに提供する必要があります。
省略した場合は `IllegalArgumentException` がスローされます。
デフォルトの会話 ID はありません。
:::

詳細と使用例については、[チャットメモリ](../memory/chat-memory.md) のドキュメントを参照してください。

### MemoryAdvisor マーカーインターフェース {#_memoryadvisor_marker_interface}

`MemoryAdvisor` は、`BaseChatMemoryAdvisor` によって拡張されるマーカーインターフェースです。
`DefaultChatClient` は、自動登録ロジックでダウンストリームのメモリ Advisor を検出するためにこのマーカーを使用します。

`BaseChatMemoryAdvisor` を継承していないものの、この検出メカニズムに参加させたいカスタムメモリ Advisor は、`MemoryAdvisor` を実装する必要があります。