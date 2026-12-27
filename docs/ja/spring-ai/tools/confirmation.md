# ツール呼び出しの確認（Tool Call Confirmation）

一部のツールは、モデルが要求したという理由だけで実行されるべきではありません。
航空券の予約、ファイルの削除、メールの送信などは、人間が事前に承認したいと考える可能性のあるアクションです。
Spring AI では、このようなツールに確認が必要であるというマークを付けることができます。
モデルがそのようなツールの1つを呼び出すと、ツール呼び出しループは*一時停止（pause）*します。その返答（reply）に含まれるツール呼び出しは実行されず、判断待ちの呼び出しとともに返答がアプリケーションに返されます。
アプリケーションはそれらを人間に提示し、人間の判断に従って返答内の呼び出しを実行し、その結果を用いて会話を継続します。

ループは待機中に何も状態を保持しません。
一時停止は通常の一連のレスポンスであり、再開は通常のリクエストです。
これにより、フレームワーク側で機能がステートレスに保たれ、アプリケーションが会話を保持している限り、再起動をまたいでも処理を継続できます。

::: info
ツール呼び出しの確認機能は Spring AI 2.1.0 以降で利用可能です。
:::

## 仕組み {#how-it-works}

確認チェックは、ツール呼び出しを実行するコンポーネントである `ToolCallingManager` 内で行われます。
`ToolCallingAdvisor` ループ、カスタムループ、[ユーザー制御の実行（user-controlled execution）](./loop.md#user-controlled-tool-execution) を含む、マネージャーのすべての呼び出し元がこの機能を利用できます。

1. モデルが1つ以上のツール呼び出しを含む返答を返します。
2. その返答内の呼び出しが実行される前に、マネージャーは `ToolCallConfirmationPolicy` に対して、どの呼び出しに確認が必要かを問い合わせます。
3. いずれかの呼び出しで確認が必要な場合、マネージャーは `ToolCallConfirmationRequiredException` をスローし、その返答の呼び出しは一切実行されません。
4. `ToolCallingAdvisor` がこの例外をキャッチして呼び出し元に返答を返し、レスポンスメタデータ内に判断待ちの呼び出しのキーを一覧表示します。
   キーは通常、呼び出しの ID です。
5. アプリケーションは、返答内のツール呼び出しごとに1つの `ToolCallDecision`（許可するか、メッセージ付きで拒否するか）を収集します。
6. アプリケーションは、それらの判断結果とともに `ToolCallingManager.executeToolCalls(prompt, reply, decisions)` を介して返答の呼び出しを実行します。
   許可された呼び出しが実行され、拒否された呼び出しは実行される代わりに決定メッセージをモデルに返します。
7. アプリケーションはツールの実行結果を次のリクエストとしてモデルに送信し、会話が継続します。

## 確認が必要なツールへのマーク付け {#marking-tools}

デフォルトのポリシーでは、ツールのメタデータに指定がある場合に確認が必要になります。
`@Tool` メソッドの場合は、`requiresConfirmation` を設定します：

```java
class BookingTools {

    @Tool(description = "Book a flight", requiresConfirmation = true)
    String bookFlight(String flightNumber) {
        return bookingService.book(flightNumber);
    }

    @Tool(description = "Get the status of a flight")
    String flightStatus(String flightNumber) {
        return bookingService.status(flightNumber);
    }

}
```

プログラムによって定義されたツールの場合は、`ToolMetadata` で設定します：

```java
ToolCallback bookFlight = FunctionToolCallback.builder("bookFlight", bookingService::book)
    .description("Book a flight")
    .inputType(BookingRequest.class)
    .toolMetadata(ToolMetadata.builder().requiresConfirmation(true).build())
    .build();
```

`flightStatus` の呼び出しは通常どおり実行されます。
`flightStatus` と `bookFlight` の両方を要求する返答は全体として一時停止し、いずれかが実行される前に人間がその返答について判断できるようになります。

## 確認ポリシー {#confirmation-policy}

`ToolCallConfirmationPolicy` は、どの呼び出しに確認が必要かを決定します。
このポリシーは、ツール呼び出し（名前と引数を含む）と、その呼び出しで実行されるツールのメタデータを参照できます。

| ポリシー | 確認が必要な呼び出し |
| --- | --- |
| `ToolCallConfirmationPolicy.fromToolMetadata()` | `requiresConfirmation` とマークされたツールの呼び出し。これがデフォルトです。 |
| `ToolCallConfirmationPolicy.forTools("bookFlight", "cancelBooking")` | メタデータの指定にかかわらず、指定された名前のツールの呼び出し。MCP ツールなど、自身が所有していないツールに便利です。 |
| `ToolCallConfirmationPolicy.none()` | なし。 |
| `policy.or(other)` | いずれかのポリシーで指定された呼び出し。 |

ポリシーは関数型インターフェース（functional interface）であるため、引数を確認することもできます：

```java
ToolCallConfirmationPolicy expensiveTransfers = (toolCall, toolMetadata) ->
        toolCall.name().equals("transferMoney") && amountOf(toolCall.arguments()) > 1_000;
```

`ToolCallingManager` にポリシーを設定し、そのマネージャーをツール呼び出しアドバイザーに渡します：

```java
ToolCallingManager toolCallingManager = ToolCallingManager.builder()
    .toolCallConfirmationPolicy(ToolCallConfirmationPolicy.fromToolMetadata()
        .or(ToolCallConfirmationPolicy.forTools("deleteFile")))
    .build();

ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(ToolCallingAdvisor.builder().toolCallingManager(toolCallingManager).build())
    .defaultTools(new BookingTools())
    .build();
```

処理を再開する際にも、同じマネージャーを使用して判断を実行します。

### Spring Boot {#spring-boot}

自動構成される `ToolCallingManager` は、デフォルトで `requiresConfirmation` フラグを尊重します。
`ChatClient` およびツール検索ツール（Tool Search Tool）の自動構成はそのマネージャーを使用するため、アプリケーションもそれをインジェクションすることで、再開時に同じマネージャーを使用できます。

アノテーションを付与できないツール（MCP ツールなど）など、追加のツールはプロパティで指定します：

```properties
spring.ai.tools.confirmation.tools=deleteFile,transferMoney
```

どのツールとも一致しない名前は効果がないため、プレフィックスを含め、モデルから見える名前を使用してください。

呼び出し自体を検査するルールの場合は、`ToolCallConfirmationPolicy` の Bean を宣言します：

```java
@Bean
ToolCallConfirmationPolicy largeTransfers() {
    return (toolCall, toolMetadata) -> toolCall.name().equals("transferMoney")
            && amountOf(toolCall.arguments()) > 1_000;
}
```

自動構成は、フラグ、プロパティ、およびすべてのポリシー Bean を `or` で結合します。いずれかが指定した場合に呼び出しの確認が必要になります。
したがって、プロパティや Bean は確認が必要な呼び出しを追加することしかできず、削除することはできません。
`requiresConfirmation` フラグの考慮を停止する唯一の方法は、明示的に無効化することです。これにより、起動時に警告がログに出力されます：

```properties
spring.ai.tools.confirmation.enabled=false
```

これは、テストやバッチジョブなど、誰も確認を行えない場合にのみ使用してください。
リストされたツールやポリシー Bean は引き続き適用されます。

<table>
<tbody>
<tr>
<td>

プロパティ

</td>
<td>

説明

</td>
<td>

デフォルト値

</td>
</tr>
<tr>
<td>

`spring.ai.tools.confirmation.enabled`

</td>
<td>

`requiresConfirmation` とマークされたツールの呼び出しに人間の確認が必要かどうか。

</td>
<td>

`true`

</td>
</tr>
<tr>
<td>

`spring.ai.tools.confirmation.tools`

</td>
<td>

メタデータの指定にかかわらず、呼び出しに確認が必要なツールの名前。

</td>
<td>

—

</td>
</tr>
</tbody>
</table>

ポリシーを完全に制御するには、独自の `ToolCallingManager` Bean を宣言します。これにより、自動構成されたものが置き換えられます。

## 一時停止された返答の認識 {#pausing}

一時停止された返答は、アシスタントメッセージ内にツール呼び出しを保持する通常の `ChatResponse` です。
`ToolCallDecisions.awaitingDecision(response)` は、判断待ちの呼び出しのキーを返し、それ以外のレスポンスには空のリストを返します。
キーは通常、呼び出しの ID です。[ツール呼び出しのキー](#tool-call-keys) を参照してください。

```java
ChatResponse reply = chatClient.prompt()
    .user("Book flight VX205 for tomorrow")
    .call()
    .chatResponse();

List<String> awaiting = ToolCallDecisions.awaitingDecision(reply);
if (!awaiting.isEmpty()) {
    List<AssistantMessage.ToolCall> toolCalls = reply.getResult().getOutput().getToolCalls();
    // 呼び出しの名前と引数を人間に表示する
}
```

::: warning
返答は `chatResponse()` または `chatClientResponse()` で読み取ってください。
`content()` は一時停止された返答のテキストを返しますが、これは多くの場合空であり、ループが一時停止した兆候は得られません。
ストリーミングされた `content()` は単に終了します。
:::

キーは確認が必要な呼び出しの名前を指定します。
ただし、判断は返答の*すべての*呼び出しをカバーする必要があります。[判断](#decisions) を参照してください。

ストリーミングの場合、返答のテキストは通常どおりストリーミングされ、最後のチャンクにツール呼び出しと待機中のキーが含まれます。
集約されたレスポンスにはキーが含まれないため、最後のチャンクを確認してください：

```java
List<ChatResponse> chunks = chatClient.prompt()
    .user("Book flight VX205 for tomorrow")
    .stream()
    .chatResponse()
    .collectList()
    .block();

ChatResponse last = chunks.get(chunks.size() - 1);
List<String> awaiting = ToolCallDecisions.awaitingDecision(last);
```

最後のチャンクには返答の finish reason（完了理由）が保持されるため、ループ外のアドバイザーは通常どおりターンの終了を認識できます。

### ツール呼び出しのキー {#tool-call-keys}

判断（decisions）では、返答の各呼び出しをキーで指定します。
呼び出しのキーはその ID です。
一部のモデルプロバイダーは ID なしでツール呼び出しを返す場合があり、返答内で2つの呼び出しに同じ ID が割り当てられることもあります。
このような呼び出しは、返答内の位置によって名前が付けられます（最初の呼び出しは `#0`、2番目は `#1` など）。

`ToolCallDecisions.toolCallKeys(message)` は、`message.getToolCalls()` の順序で返答内の呼び出しのキーを返します。これにより、各呼び出しをそのキーと並べて表示できます：

```java
AssistantMessage message = reply.getResult().getOutput();
List<String> keys = ToolCallDecisions.toolCallKeys(message);
for (int i = 0; i < keys.size(); i++) {
    AssistantMessage.ToolCall toolCall = message.getToolCalls().get(i);
    // keys.get(i) に対応する toolCall.name() と toolCall.arguments() を表示する
}
```

返答自体は変更されません。一時停止された返答とツールの結果には、モデルが指定したとおりの ID が保持されます。
位置キーは返答のツール呼び出しの順序に依存するため、保存されたとおりの返答（呼び出しが元の順序のまま）で再開してください。

## 判断（Decisions） {#decisions}

`ToolCallDecisions` は、一時停止された返答の各ツール呼び出しに対して1つの `ToolCallDecision` を保持します：

```java
ToolCallDecisions decisions = ToolCallDecisions.of(
        ToolCallDecision.allow("call_1"),
        ToolCallDecision.deny("call_2"),
        ToolCallDecision.deny("call_3", "The user wants an aisle seat, ask again."));
```

- `allow(key)` は呼び出しの実行を許可します。
- `deny(key)` は、呼び出しの結果として `ToolCallDecision.DEFAULT_DENY_MESSAGE` をモデルに返答します。
- `deny(key, message)` は指定したメッセージをモデルに返答し、ユーザーに質問し直すなどの対応をモデルに促します。

マネージャーは何も実行する前に3つのルールを強制し、いずれかに違反した場合は `IllegalArgumentException` をスローします：

- **返答のすべての呼び出しに判断が必要であること**（ポリシーによってフラグが立てられなかった呼び出しを含む）。
  再開時にポリシーは再参照されないため、その間にツールやポリシーが変更されたとしても、呼び出しが見逃されることはありません。
- **判断は返答の呼び出しを指定している必要があること。**
- **許可された呼び出しは、プロンプトが保持しているツールでのみ実行されること。**
  再開処理において、名前によるツールの解決にフォールバックすることはありません。

## 会話の再開 {#resuming}

モデルが応答したプロンプト（ツールを保持）、一時停止された返答、および判断結果をマネージャーに渡して実行します。
結果の会話履歴は、その返答と、モデルが要求した順序で呼び出しごとの結果を保持する `ToolResponseMessage` で終わります。

どのように継続するかは、誰が会話を保持しているかによって異なります。

### アプリケーションが会話を保持している場合 {#resuming-application-conversation}

会話をプロンプトとして渡し、履歴全体を送信します：

```java
ToolCallingChatOptions options = ToolCallingChatOptions.builder()
    .toolCallbacks(ToolCallbacks.from(new BookingTools()))
    .build();

// モデルが一時停止された返答で応答した会話
Prompt prompt = new Prompt(conversation, options);

ToolExecutionResult result = toolCallingManager.executeToolCalls(prompt, reply, decisions);

String answer = chatClient.prompt()
    .messages(result.conversationHistory())
    .call()
    .content();
```

プロンプトは一時停止された返答自体で終了する場合があり、その場合、履歴にはそれが1回保持されます。

### チャットメモリアドバイザーが会話を保持している場合 {#resuming-chat-memory}

::: info
`MessageChatMemoryAdvisor` および `ChatMemory` API は 2.1.0 以降非推奨となり、[セッションメモリ](../memory/session/index.md) への移行のため 3.0.0 で削除される予定です。[セッションメモリへの移行](../upgrading/session-memory.md) を参照してください。
:::

メモリにはすでにユーザーメッセージと一時停止された返答が保持されています。
履歴の最後のメッセージであるツールの結果のみを送信します：

```java
ToolExecutionResult result = toolCallingManager.executeToolCalls(
        new Prompt(List.of(), options), reply, decisions);

List<Message> history = result.conversationHistory();

String answer = chatClient.prompt()
    .messages(history.get(history.size() - 1))
    .advisors(a -> a.param(MemoryAdvisor.CONVERSATION_ID, conversationId))
    .call()
    .content();
```

これは、メモリアドバイザーが[ループの外側](./loop.md#outside-the-loop)（デフォルト）にある場合でも、[ループの内側](./loop.md#inside-the-loop)にある場合でも機能します。
どちらの場合も、メモリにはモデルプロバイダーが期待する順序である「ユーザーメッセージ、ツール呼び出しを含む返答、ツールの結果、最終的な回答」が格納されます。

### 複数ラウンドで構成されるターン {#multi-round-turns}

ターンは一時停止する前にツールを実行できます。
たとえば、モデルが制約のないツールでフライトを検索し、その後、確認が必要なツールで予約を要求する場合などです。
一時停止されたレスポンスには一時停止した返答のみが含まれ、ターンの以前のラウンドは含まれません。以前のラウンドのツール呼び出しとツールの結果はループ内に留まります。

これらのラウンドがどこに格納されるかは、メモリアドバイザーの配置によって異なります：

- **ループの外側**（デフォルト）の場合、メモリはそれらを参照しません。
  再開されたリクエストは以前の結果なしでモデルに到達するため、一時停止された呼び出しの根拠となった情報がモデルに欠落する可能性があります。
  会話自体を保持するアプリケーションも、一時停止された返答のみを受け取るため、同様のギャップが生じます。
- **ループの内側**の場合、メモリは各ラウンドが発生した時点で保存します。
  再開されたリクエストには、以前のツール呼び出しと結果を含むターン全体が含まれます。

アプリケーションのターンで確認対象のツールの前に別のツールが実行される可能性がある場合は、メモリアドバイザーをループの内側に配置してください：

```java
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory)
        .order(ToolCallingAdvisor.DEFAULT_ORDER + 100)
        .build())
    .defaultTools(new BookingTools())
    .build();
```

自動登録された `ToolCallingAdvisor` は、システムメッセージと各ラウンドの最新のメッセージのみを転送し、履歴の管理はメモリに任せます。
`ToolCallingAdvisor` を自身で登録する場合は、そのビルダーで `disableInternalConversationHistory()` を呼び出します。
[チャットメモリアドバイザーが会話を保持している場合](#resuming-chat-memory) に示されているように再開します。
ループの内側では、メモリがツール呼び出しとツールの結果を保存するため、使用している `ChatMemoryRepository` がそれらをサポートしていることを確認してください。
[ツール呼び出し: ループの内側](./loop.md#inside-the-loop) を参照してください。

### Return Direct {#return-direct}

返答のすべての呼び出しが許可され、かつ呼び出されたすべてのツールで `returnDirect = true` が設定されている場合、`result.returnDirect()` は `true` になります。
この場合、ツールの結果がそのまま回答となり、モデルに結果を見せる必要はありません。
呼び出し元向けにそれらを generation に変換するには、`ToolExecutionResult.buildGenerations(result)` を使用します。
拒否された呼び出しがある場合、結果は常にモデルに送り返されます。

### ツール呼び出しの制限 {#limits}

[ツール呼び出しの制限](./reference.md#tool-call-limits) は許可された呼び出しに適用されます。
再開時、マネージャーはプロンプト内で見つかった現在のターンの呼び出しをカウントするため、ターンの以前のラウンドが含まれていないプロンプトではカウントされる呼び出し数が少なくなります。
デフォルトの `onLimitExceeded(THROW)` で制限を超えた場合、それを返答に変換するループが存在しないため、マネージャーはアプリケーションに対して `ToolCallLimitExceededException` をスローします。
`RETURN_ERROR_RESPONSE` を指定した場合、制限違反は代わりにツールの結果となります。

## セキュリティに関する考慮事項 {#security}

マネージャーは、渡された返答のツール呼び出しをその引数とともに実行します。
**一時停止された返答は、エンドユーザーが変更できないストレージ**（独自の会話ストア、チャットメモリ、セッションログなど）**から読み取ってください**。
クライアントリクエストから取得することは絶対に避けてください。
返答を編集できるクライアントは、任意の引数で任意のツールを実行し、その呼び出しを自身で承認できてしまいます。

フレームワークは以下を行いません：

- **承認者の認証。**
  判断を行う人物が呼び出しを承認できる権限を持っているかどうかの確認は、アプリケーションの責務です。
- **リプレイの防止。**
  同じ判断を2回実行すると、ツールが2回実行されます。
  再開処理を冪等にするか、一時停止が解決されたことを記録してください。
- **拒否メッセージのサニタイズ。**
  拒否メッセージはツールの結果としてモデルに送信されます。
  判断を提供する人物からのモデル入力として扱ってください。

## 放棄された一時停止 {#abandoned-pauses}

ユーザーが判断を行わなかった場合、チャットメモリにはツール呼び出しが存在するものの、ツールの結果が存在しない返答が保持されます。
ほとんどのモデルプロバイダーは、次のリクエストでこのような会話を拒絶します。
保留中の一時停止がある会話に対して新しい入力を受け付ける前に、たとえば「ユーザーが次の操作に移りました（The user moved on.）」といったメッセージですべての呼び出しを拒否するなどして、一時停止を解決してください。

[セッションメモリ](../memory/session/chat-client.md#session-chat-client-integrity) を使用している場合、`SessionTurnAdvisor` は次のターンが開始する際に保留中の一時停止の呼び出しに対して、中立的な「No result was recorded for this tool call.」というメッセージで応答するため、一時停止を明示的に解決しなくても会話の有効性が維持されます。
ユーザーが拒否したことをモデルに認識させたい場合は、自身で呼び出しを拒否してください。
新しい入力が受け付けられた後は、その一時停止を再開しないでください。

::: tip コミュニティ: Spring AI Session Extensions
[セッションメモリ](../memory/session/index.md) を使用する場合、コミュニティによって保守されているプロジェクトである [Spring AI Session Extensions](https://spring-ai-community.github.io/spring-ai-session-extensions/latest-snapshot/) の [ターンアドバイザー（turn advisors）](https://spring-ai-community.github.io/spring-ai-session-extensions/latest-snapshot/turn/chat-client/) が一時停止を保持し、再開を処理します。
これらは保留中の呼び出しをセッションのログに記録するため、再起動後も含め、任意のインスタンスがそれらを人間に提示できます。
人間の判断のみを含む呼び出しは、許可されたツールを実行し、ターンを継続します。
代わりに新しい入力が届いた場合、それを受け付ける前に保留中の呼び出しを拒否します。
:::

## ツール検索ツール（Tool Search Tool） {#tool-search}

ツール呼び出しの確認機能は、[ツール検索ツール](./tool-search.md) と連動します。
検索によって開示されたツールにはそのメタデータが含まれているため、`requiresConfirmation` とマークされた開示ツールは、他のツールと同様にループを一時停止します。
`ChatClient` に設定したのと同じ、すべてのツールセットを含むプロンプトを使用して再開してください。

[複数ラウンドで構成されるターン](#multi-round-turns) と同様に、ループは一時停止された返答のみを返し、それより前の検索ラウンドは返しません。
メモリアドバイザーが[ループの内側](./loop.md#inside-the-loop)にある場合、メモリはそれらのラウンドを保持し、再開後に開示されたツールが再度提供されます。
そうでない場合、モデルには検索ツールのみが再び表示され、別のツールが必要な場合は新しく検索を行います。

## カスタムツール呼び出しマネージャー {#custom-tool-calling-managers}

`ToolCallingManager.executeToolCalls(Prompt, ChatResponse, ToolCallDecisions)` は、`UnsupportedOperationException` をスローするデフォルトメソッドです。
`DefaultToolCallingManager` に委譲するカスタムマネージャーは、`GoogleGenAiToolCallingManager` が行っているように、このメソッドも委譲する必要があります。

## ユーザーへの質問 {#_asking_the_user_a_question}

確認（confirmation）は、モデルがすでに決定したツール呼び出しの承認を人間に求めるものです。
モデルの処理中に選択肢から選ばせるなど、モデルからユーザーに質問できるようにするには、そのためのツールを提供します。

::: tip コミュニティ: Spring AI Agent Utils
[Spring AI Agent Utils](../agents/agent-utils.md) は `AskUserQuestionTool` を提供しており、アプリケーションが実装するハンドラーを通じて、ユーザーに多肢選択式の質問を行うことができます。
:::

## 関連情報 {#see-also}

- [ツール呼び出し: ユーザー制御のツール実行](./loop.md#user-controlled-tool-execution) — ループ全体を自身で駆動する
- [ToolCallingAdvisor](./tool-calling-advisor.md) — 一時停止するループ
- [ツール呼び出し: メモリとツールループ](./loop.md#memory-and-the-tool-loop) — メモリアドバイザーの配置
- [ツール検索ツール（Tool Search Tool）](./tool-search.md) — プログレッシブなツールの開示