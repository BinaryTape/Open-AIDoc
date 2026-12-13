# ツール呼び出しの確認 (Tool Call Confirmation)

一部のツールは、モデルが呼び出しを要求したという理由だけで実行されるべきではありません。
航空券の予約、ファイルの削除、メールの送信などは、人間が事前に承認したいと考えるアクションです。
Spring AI では、このようなツールに確認が必要であるというマークを付けることができます。
モデルがそのようなツールを呼び出すと、ツール呼び出しループは*一時停止*します。その返答に含まれるツール呼び出しは実行されず、決定待ちの呼び出しとともに返答がアプリケーションへ戻されます。
アプリケーションはそれらを人間に提示し、人間の決定に従って返答の呼び出しを実行し、その結果を用いて会話を続行します。

待機中、ループ側では何も保持されません。
一時停止は通常のレスポンスであり、再開は通常のリクエストです。
これにより、アプリケーションが会話を保持している限り、この機能はフレームワーク側でステートレスに保たれ、アプリケーションの再起動をまたいでも存続できます。

::: info
ツール呼び出しの確認は、Spring AI 2.1.0 以降で利用可能です。
:::

## 動作の仕組み {#how-it-works}

確認チェックは、ツール呼び出しを実行するコンポーネントである `ToolCallingManager` 内で行われます。
`ToolCallingAdvisor` ループ、カスタムループ、[ユーザー制御による実行](./tools.md#user-controlled-tool-execution)など、マネージャーのすべての呼び出し元がこの恩恵を受けます。

1. モデルは、1つ以上のツール呼び出しを含む返答を返します。
2. 返答に含まれる呼び出しが実行される前に、マネージャーはその `ToolCallConfirmationPolicy` にどの呼び出しが確認を必要とするかを問い合わせます。
3. いずれかの呼び出しが確認を必要とする場合、マネージャーは `ToolCallConfirmationRequiredException` をスローし、その返答の呼び出しは一切実行されません。
4. `ToolCallingAdvisor` は例外をキャッチし、レスポンスのメタデータに決定待ちの呼び出しのキーをリストして、呼び出し元に返答を返します。キーは通常、呼び出しの ID です。
5. アプリケーションは、返答のツール呼び出しごとに1つの `ToolCallDecision`（許可するか、メッセージ付きで拒否するか）を収集します。
6. アプリケーションは、`ToolCallingManager.executeToolCalls(prompt, reply, decisions)` を介して、これらの決定に基づいて返答の呼び出しを実行します。
   許可された呼び出しは実行され、拒否された呼び出しは実行される代わりに決定のメッセージとともにモデルに応答します。
7. アプリケーションは次のリクエストとしてツールの結果をモデルに送信し、会話が続行されます。

## 確認が必要なツールのマーク {#marking-tools}

デフォルトのポリシーでは、ツールのメタデータで指定されている場合に確認が必要となります。
`@Tool` メソッドの場合は、`requiresConfirmation` を設定します。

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

プログラムによるツールの場合は、`ToolMetadata` で設定します。

```java
ToolCallback bookFlight = FunctionToolCallback.builder("bookFlight", bookingService::book)
    .description("Book a flight")
    .inputType(BookingRequest.class)
    .toolMetadata(ToolMetadata.builder().requiresConfirmation(true).build())
    .build();
```

`flightStatus` の呼び出しは通常どおり実行されます。
`flightStatus` と `bookFlight` の両方を要求する返答は全体として一時停止するため、いずれかが実行される前に人間が返答に対して決定を下すことができます。

## 確認ポリシー {#confirmation-policy}

`ToolCallConfirmationPolicy` は、どの呼び出しが確認を必要とするかを決定します。
ポリシーには、名前や引数を含むツール呼び出しと、その呼び出しを実行するツールのメタデータが渡されます。

| ポリシー | 確認が必要な呼び出し |
| --- | --- |
| `ToolCallConfirmationPolicy.fromToolMetadata()` | `requiresConfirmation` とマークされたツールの呼び出し。これがデフォルトです。 |
| `ToolCallConfirmationPolicy.forTools("bookFlight", "cancelBooking")` | 指定された名前のツールの呼び出し（メタデータの設定内容に関わらず）。MCP ツールなど、自身で所有していないツールに便利です。 |
| `ToolCallConfirmationPolicy.none()` | なし。 |
| `policy.or(other)` | いずれかのポリシーで指定された呼び出し。 |

ポリシーは関数型インターフェースであるため、引数を検査することもできます。

```java
ToolCallConfirmationPolicy expensiveTransfers = (toolCall, toolMetadata) ->
        toolCall.name().equals("transferMoney") && amountOf(toolCall.arguments()) > 1_000;
```

`ToolCallingManager` でポリシーを設定し、そのマネージャーをツール呼び出しアドバイザーに渡します。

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

再開時に決定を実行する際も、同じマネージャーを使用してください。

### Spring Boot {#spring-boot}

自動構成される `ToolCallingManager` は、デフォルトで `requiresConfirmation` フラグを尊重します。
`ChatClient` および Tool Search Tool の自動構成はこのマネージャーを使用するため、再開時にアプリケーションにインジェクションして使用することも可能です。

プロパティを使用して、MCP ツールなどのアノテーションを付与できないツールを追加指定できます。

```properties
spring.ai.tools.confirmation.tools=deleteFile,transferMoney
```

ツールに一致しない名前は効果がないため、プレフィックスを含め、モデルから見える名前を使用してください。

呼び出し自体を検査するルールについては、`ToolCallConfirmationPolicy` の Bean を宣言します。

```java
@Bean
ToolCallConfirmationPolicy largeTransfers() {
    return (toolCall, toolMetadata) -> toolCall.name().equals("transferMoney")
            && amountOf(toolCall.arguments()) > 1_000;
}
```

自動構成は、フラグ、プロパティ、および各ポリシー Bean を `or` で結合します。いずれかが確認を必要と判断した場合、その呼び出しは確認が必要になります。
したがって、プロパティや Bean で確認が必要な呼び出しを追加することはできますが、削除することはできません。
`requiresConfirmation` フラグの考慮を停止する唯一の方法は、フラグを明示的に無効化することですが、起動時に警告がログ出力されます。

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

メタデータの設定に関わらず、呼び出しに確認が必要なツールの名前。

</td>
<td>

—

</td>
</tr>
</tbody>
</table>

ポリシーを完全に制御するには、独自の `ToolCallingManager` Bean を宣言して、自動構成されたものを置き換えます。

## 一時停止された返答の認識 {#pausing}

一時停止された返答は、アシスタントメッセージ内にツール呼び出しを保持する通常の `ChatResponse` です。
`ToolCallDecisions.awaitingDecision(response)` は決定待ちの呼び出しのキーを返し、それ以外のレスポンスには空のリストを返します。
キーは通常、呼び出しの ID です。[ツール呼び出しキー](#tool-call-keys)を参照してください。

```java
ChatResponse reply = chatClient.prompt()
    .user("Book flight VX205 for tomorrow")
    .call()
    .chatResponse();

List<String> awaiting = ToolCallDecisions.awaitingDecision(reply);
if (!awaiting.isEmpty()) {
    List<AssistantMessage.ToolCall> toolCalls = reply.getResult().getOutput().getToolCalls();
    // 名前と引数を含む呼び出しを人間に表示する
}
```

::: warning
返答は `chatResponse()` または `chatClientResponse()` で読み取ってください。
`content()` は一時停止された返答のテキストを返しますが、これは多くの場合空であり、ループが一時停止した兆候は示されません。
ストリーミングされた `content()` は単に終了します。
:::

キーは確認が必要な呼び出しを指定します。
決定は、返答に含まれる*すべての*呼び出しをカバーする必要があります。[決定](#decisions)を参照してください。

ストリーミング時、返答のテキストは通常どおりストリーミングされ、最後のチャンクがツール呼び出しと待機中のキーを保持します。
集約されたレスポンスにはキーが含まれないため、最後のチャンクを確認してください。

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

最後のチャンクには返答の finish reason が保持されるため、ループ外のアドバイザーは通常どおりターンの終了を認識できます。

### ツール呼び出しキー {#tool-call-keys}

決定では、キーによって返答の呼び出しを指定します。
呼び出しのキーはその ID です。
一部のモデルプロバイダーは ID なしでツール呼び出しを返す場合があり、1つの返答が2つの呼び出しに同じ ID を付与することもあります。
そのような呼び出しは、返答内での位置によって指定されます（最初の呼び出しは `#0`、2番目は `#1` など）。

`ToolCallDecisions.toolCallKeys(message)` は、`message.getToolCalls()` の順序で返答の呼び出しのキーを返すため、各呼び出しをそのキーの横に表示できます。

```java
AssistantMessage message = reply.getResult().getOutput();
List<String> keys = ToolCallDecisions.toolCallKeys(message);
for (int i = 0; i < keys.size(); i++) {
    AssistantMessage.ToolCall toolCall = message.getToolCalls().get(i);
    // keys.get(i) に対応する toolCall.name() と toolCall.arguments() を表示する
}
```

返答自体は決して変更されません。一時停止された返答とツール結果には、モデルから提供されたとおりの ID が保持されます。
位置ベースのキーは返答のツール呼び出しの順序に依存するため、保存されたとおりの返答（元の順序の呼び出しを含む）を使用して再開してください。

## 決定 {#decisions}

`ToolCallDecisions` は、一時停止された返答のツール呼び出しごとに1つの `ToolCallDecision` を保持します。

```java
ToolCallDecisions decisions = ToolCallDecisions.of(
        ToolCallDecision.allow("call_1"),
        ToolCallDecision.deny("call_2"),
        ToolCallDecision.deny("call_3", "The user wants an aisle seat, ask again."));
```

- `allow(key)` は呼び出しの実行を許可します。
- `deny(key)` は、呼び出しの結果として `ToolCallDecision.DEFAULT_DENY_MESSAGE` をモデルに応答します。
- `deny(key, message)` は、モデルが（例えばユーザーに質問するなどして）対応できるように、独自のメッセージでモデルに応答します。

マネージャーは、何も実行する前に3つのルールを強制し、いずれかが破られた場合に `IllegalArgumentException` をスローします。

- **返答のすべての呼び出しに決定が必要であること**（ポリシーによってフラグが設定されなかった呼び出しも含む）。
  再開時にポリシーが再度参照されることはないため、その間にツールやポリシーが変更されたとしても、呼び出しが見過ごされることはありません。
- **決定は返答の呼び出しを指定していること。**
- **許可された呼び出しは、プロンプトが保持しているツールでのみ実行されること。**
  再開時に名前によるツールの解決にフォールバックすることはありません。

## 会話の再開 {#resuming}

モデルが応答したプロンプト（ツールを保持）、および一時停止された返答とともに、マネージャーを介して決定を実行します。
結果の会話履歴は、返答と、モデルが要求した順序で呼び出しごとに1つの結果を保持する `ToolResponseMessage` で終わります。

どのように継続するかは、誰が会話を保持しているかによって異なります。

### アプリケーションが会話を保持する場合 {#resuming-application-conversation}

会話をプロンプトとして渡し、履歴全体を送信します。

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

プロンプトは一時停止された返答自体で終わる場合があり、その場合、履歴にはそれが1回保持されます。

### チャットメモリアドバイザーが会話を保持する場合 {#resuming-chat-memory}

::: info
`MessageChatMemoryAdvisor` および `ChatMemory` API は 2.1.0 以降非推奨となり、3.0.0 で削除される予定です。[セッションメモリ](../session.md)が推奨されます。[セッションメモリへの移行](../chat-memory.md#chat-memory-migration)を参照してください。
:::

メモリにはすでにユーザーメッセージと一時停止された返答が保持されています。
履歴の最後のメッセージであるツールの結果のみを送信します。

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

これは、メモリアドバイザーが[ループの外側](./tools.md#outside-the-loop)（デフォルト）にある場合と、[ループの内側](./tools.md#inside-the-loop)にある場合の両方で機能します。
どちらの場合も、メモリにはユーザーメッセージ、ツール呼び出しを含む返答、ツールの結果、最終的な回答が格納され、これはモデルプロバイダーが期待する順序となります。

### 複数ラウンドを含むターン {#multi-round-turns}

ターンは、一時停止する前にツールを実行する場合があります。
例えば、モデルが制限のないツールでフライトを検索した後、確認が必要なツールで予約を要求するような場合です。
一時停止されたレスポンスには、一時停止した返答のみが含まれ、そのターンの以前のラウンドは含まれません。それらのツール呼び出しとツール結果はループの内側に留まります。

これらのラウンドがどこに格納されるかは、メモリアドバイザーの配置場所によって異なります。

- **ループの外側**（デフォルト）の場合、メモリはそれらを参照しません。
  再開されたリクエストは以前の結果なしでモデルに到達するため、一時停止された呼び出しの根拠となった情報がモデルに欠落する可能性があります。
  会話自体を保持するアプリケーションも、一時停止された返答のみを受け取るため、同様のギャップが生じます。
- **ループの内側**の場合、メモリは発生したすべてのラウンドをその都度保存します。
  再開されたリクエストには、以前のツール呼び出しと結果を含むターン全体が含まれます。

アプリケーションのターンで確認が必要なツールの前にツールを実行する可能性がある場合は、メモリアドバイザーをループの内側に配置してください。

```java
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory)
        .order(ToolCallingAdvisor.DEFAULT_ORDER + 100)
        .build())
    .defaultTools(new BookingTools())
    .build();
```

これにより、自動登録された `ToolCallingAdvisor` は各ラウンドの最新のメッセージのみを転送し、履歴の管理はメモリに委ねられます。
`ToolCallingAdvisor` を手動で登録する場合は、ビルダーで `disableInternalConversationHistory()` を呼び出してください。
[チャットメモリアドバイザーが会話を保持する場合](#resuming-chat-memory)に示すように再開します。
ループの内側では、メモリはツール呼び出しとツールの結果を保存するため、`ChatMemoryRepository` がそれらをサポートしていることを確認してください。
[Tool Calling: Inside the Loop](./tools.md#inside-the-loop) を参照してください。

### 直接返却 (Return Direct) {#return-direct}

返答のすべての呼び出しが許可され、呼び出されたすべてのツールの `returnDirect = true` である場合、`result.returnDirect()` は `true` になります。
この場合、ツールの結果が回答そのものとなり、モデルがそれらを見る必要はありません。
呼び出し元への世代（Generations）に変換するには、`ToolExecutionResult.buildGenerations(result)` を使用します。
拒否された呼び出しは、常に結果をモデルへ送り返します。

### ツール呼び出しの制限 {#limits}

[ツール呼び出し制限](./tools.md#tool-call-limits)は、許可された呼び出しに適用されます。
再開時、マネージャーはプロンプト内で見つかった現在のターンの呼び出しをカウントするため、ターンの以前のラウンドが含まれていないプロンプトではカウントされる呼び出し数が少なくなります。
制限を超えた場合、それを返答に変換するループが存在しないため、マネージャーはアプリケーションに対して `ToolCallLimitExceededException` をスローします。

## セキュリティに関する考慮事項 {#security}

マネージャーは、渡された返答のツール呼び出しをその引数とともに実行します。
**一時停止された返答は、エンドユーザーが変更できないストレージ（独自の会話ストア、チャットメモリ、セッションログなど）から読み取ってください**。
クライアントのリクエストから直接取得してはいけません。
返答を編集できるクライアントは、任意の引数で任意のツールを実行し、その呼び出しを自身で承認できてしまいます。

フレームワークは以下を行いません。

- **承認者の認証。**
  決定を下す人物が呼び出しを承認できる権限を持っているかを確認するのは、アプリケーション側の役割です。
- **リプレイの防止。**
  同じ決定を2回実行すると、ツールが2回実行されます。
  再開処理をべき等にするか、一時停止が解決されたことを記録してください。
- **拒否メッセージのサニタイズ。**
  拒否メッセージはツールの結果としてモデルに送信されます。
  決定を提供する人物からのモデル入力として扱ってください。

## 放棄された一時停止 {#abandoned-pauses}

人間が決定を下さなかった場合、チャットメモリにはツール呼び出しを含み、ツールの結果を含まない返答が保持されたままになります。
ほとんどのモデルプロバイダーは、次のリクエストでそのような会話を拒絶します。
保留中の一時停止がある会話に対して新しい入力を受け付ける前に、例えば「The user moved on.」のようなメッセージですべての呼び出しを拒否するなどして、一時停止を解決してください。

[セッションメモリ](../session/chat-client.md#session-chat-client-integrity)を使用している場合、`SessionTurnAdvisor` は次のターンが開始された際に、保留中の一時停止の呼び出しに対して中立的な「No result was recorded for this tool call.」というメッセージで応答するため、一時停止を解決しなくても会話の整合性は保たれます。
人間が拒否したことをモデルに学習させたい場合は、自身で呼び出しを拒否してください。
新しい入力が受け付けられた後は、その一時停止を再開しないでください。

## Tool Search Tool {#tool-search}

ツール呼び出しの確認は、[Tool Search Tool](./tool-search-tool.md) と連携して機能します。
検索によって公開されたツールはそのメタデータを保持しているため、`requiresConfirmation` とマークされて公開されたツールは、他のツールと同様にループを一時停止します。
`ChatClient` で構成したのと同じ、完全なツールセットを保持するプロンプトを使用して再開してください。

[複数ラウンドを含むターン](#multi-round-turns)と同様に、ループは以前の検索ラウンドではなく、一時停止された返答のみを返します。
メモリアドバイザーが[ループの内側](./tools.md#inside-the-loop)にある場合、メモリはそれらのラウンドを保持し、再開後も公開されたツールが再び提示されます。
それ以外の場合、モデルには検索ツールのみが再度提示され、別のツールが必要な場合は新しく検索を行います。

## カスタム Tool Calling Manager {#custom-tool-calling-managers}

`ToolCallingManager.executeToolCalls(Prompt, ChatResponse, ToolCallDecisions)` は、`UnsupportedOperationException` をスローするデフォルトメソッドです。
`GoogleGenAiToolCallingManager` のように、`DefaultToolCallingManager` に委譲するカスタムマネージャーは、このメソッドも委譲する必要があります。

## 関連情報 {#see-also}

- [ツール呼び出し: ユーザー制御によるツールの実行](./tools.md#user-controlled-tool-execution) — ループ全体を自身で制御する
- [ToolCallingAdvisor](./tool-calling-advisor.md) — 一時停止するループ
- [ツール呼び出し: メモリとツールループ](./tools.md#memory-and-the-tool-loop) — メモリアドバイザーの配置
- [Tool Search Tool](./tool-search-tool.md) — 段階的なツールの公開