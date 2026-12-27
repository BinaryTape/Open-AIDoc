# Advisors

すべての `ChatClient` の呼び出しは、アドバイザーチェーン（chain of advisors）によって実行されます。
アドバイザーとは、モデルへの呼び出しの前後で実行されるコンポーネントです。モデルに渡る前のリクエストを変更したり、コードに返される前のレスポンスを変更したり、モデルを複数回呼び出したり、モデルをまったく呼び出さずに応答を返したりできます。
アドバイザーの `ChatClient` に対する関係は、サーブレットコンテナに対するフィルターのようなものです。

`ChatClient` の機能の大部分はアドバイザーとして実装されています。
[セッションメモリ](../memory/session/chat-client.md)、[検索拡張生成（RAG）](../rag/index.md)、[ツール呼び出しループ](../tools/loop.md)、[スキーマ検証](../structured-output/validation.md)、[ガードレール](../resilience/guardrails.md)、そしてロギングなどです。
モデル自体の呼び出しさえも、チェーンの最後にあるアドバイザーによって行われます。
`ChatClient` の呼び出しが何を行っているかを理解するには、そのアドバイザーチェーンを確認してください。
`ChatClient` 上に構築されたエージェントにとって、このチェーンはエージェントのモデル以外の部分である[ハーネス（harness）](../agents/index.md#agent-harness)のバックボーンとなります。

## 4つのルールによる動作モデル {#advisor-model}

1. **呼び出しはソートされたスタックを1回通過する処理である。**
   `ChatClient` は呼び出しのアドバイザーをその順序（order）に従ってソートし、最初から最後（モデルを呼び出すアドバイザー）まで順に実行します。
   リクエストは `ChatClientRequest` としてチェーンを下っていき、レスポンスは `ChatClientResponse` としてチェーンを上がっていきます。
2. **各アドバイザーは、チェーンの残りの部分を囲むように実行される。**
   アドバイザーには、次のアドバイザーを呼び出す前に実行されるコードと、次のアドバイザーから制御が戻った後に実行されるコードがあります。
   どちらのコードも、[セッション](../memory/session/index.md)のように呼び出しのライフサイクルを超えて存続する状態を読み書きできます。
3. **アドバイザーがチェーンの残りの部分の動作を決定する。**
   リクエストをそのまま次に渡すか、チェーンの残りの部分を複数回実行するか、あるいはまったく実行せずに応答を返すかをアドバイザーが決定します。
4. **再帰的アドバイザーは、それ以降のアドバイザーの実行回数を掛け合わせる。**
   再帰的アドバイザーの前にあるアドバイザーは、呼び出しごとに1回実行されます。
   再帰的アドバイザーの後にあるアドバイザーは、その再帰のラウンドごとに1回実行されます。

以降のセクションで各ルールを詳しく説明します。

## アドバイザーチェーン {#_the_advisor_chain}

呼び出しごとに、`ChatClient` はチェーンを構築します。

1. ビルダーに `defaultAdvisors(…)` で登録されたアドバイザーと、呼び出し時に `advisors(…)` で追加されたアドバイザーを取得します。
2. チェーンにまだ存在しない場合、または自動登録が無効になっていない限り、`ToolCallingAdvisor` を追加します。
   呼び出しにツールが設定されていない場合でも、呼び出しの実行中に別のアドバイザーがツールを追加する可能性があるため、この処理が行われます。
3. 末尾に `ChatModelCallAdvisor` と `ChatModelStreamAdvisor` を追加します。
   これらは `.entity(…)` のフォーマット指示、または[ネイティブ構造化出力](../structured-output/native.md)のスキーマをプロンプトに追加し、チャットモデルを呼び出します。
4. アドバイザーをその順序（order）でソートします。

次のチェーンは、セッションメモリ、リトリーバル、スキーマ検証を使用しています。

![The advisor chain of a ChatClient call](/spring-ai/spring-ai-advisor-chain.svg)

チェーンは実行されながら消費されます。各アドバイザーはチェーンから次のアドバイザーを取り出します。
そのため、`ChatClient` は呼び出しごとに新しいチェーンを構築します。

各アドバイザーは次に何をすべきかを決定します。

- **リクエストを次に渡し、リクエストまたはレスポンスを変更する。** `QuestionAnswerAdvisor` はプロンプトにドキュメントを追加し、`SessionMemoryAdvisor` はモデル呼び出し前のリクエストの最後のメッセージと、その後の応答を保存します。
- **チェーンの残りの部分を複数回実行する。** `ToolCallingAdvisor` はツールのラウンドごと以降のすべてを再実行し、`StructuredOutputValidationAdvisor` は回答がスキーマと一致しない場合に再実行します。
  詳細は[再帰的アドバイザー（Recursive Advisors）](./recursive.md)を参照してください。
- **チェーンの残りの部分を呼び出さずに回答する。** `SafeGuardAdvisor` は入力にブロック対象の単語が含まれている場合に拒否レスポンスを返し、`SemanticCacheAdvisor` はキャッシュされた回答を返します。

## 順序（Order） {#_order}

アドバイザーの順序（`getOrder()` から取得）によって、チェーン内の位置が決まります。

- 最も小さい順序値を持つアドバイザーが、モデルに向かう処理（往路）で最初に実行され、戻りの処理（復路）で最後に実行されます。
  チェーンはスタックのように動作します。
- `Ordered.HIGHEST_PRECEDENCE` が最も小さい値であり、`Ordered.LOWEST_PRECEDENCE` が最も大きい値です。
- 同じ順序値を持つアドバイザーの実行順は不定です。

最も重要なのは再帰的アドバイザーとの相対的な位置関係であり、すべてのチェーンに含まれるのがツールループです。
`ToolCallingAdvisor` の前にあるアドバイザーは、呼び出しごとに1回実行されます。
その後にあるアドバイザーは、ツールのラウンドごとに再実行され、それぞれの中間リクエストとレスポンスを処理します。
たとえば、各ターンを1回だけ記録するように `SessionTurnAdvisor` はループの前に配置され、前のラウンドのツール呼び出しを含む会話履歴をすべてのラウンドで参照できるように `SessionMemoryAdvisor` はループの後に配置されます。

これは他の再帰的アドバイザーでも同様であり、ラウンド数は掛け合わされます。つまり、2つの再帰的アドバイザーの後にあるアドバイザーは、両方のすべてのラウンドで実行されます。

| アドバイザー | デフォルトの順序 | 位置 |
| --- | --- | --- |
| `SessionTurnAdvisor`, `MessageChatMemoryAdvisor`, `VectorStoreChatMemoryAdvisor`, `SemanticCacheAdvisor` | `HIGHEST_PRECEDENCE + 200` | ツールループの前 |
| `ToolCallingAdvisor`, `ToolSearchToolCallingAdvisor` | `HIGHEST_PRECEDENCE + 300` | ツールループ |
| `SessionMemoryAdvisor` | `HIGHEST_PRECEDENCE + 1000` | ツールループの内部 |
| `QuestionAnswerAdvisor`, `RetrievalAugmentationAdvisor`, `SafeGuardAdvisor`, `SimpleLoggerAdvisor` | `0` | ツールループの内部 |
| `StructuredOutputValidationAdvisor` | `LOWEST_PRECEDENCE - 2000` | モデルの近く（リトライ時にモデル呼び出しのみを繰り返すため） |
| `ChatModelCallAdvisor`, `ChatModelStreamAdvisor` | `LOWEST_PRECEDENCE` | 末尾: モデルの呼び出し |

組み込みアドバイザーでは、ビルダーを介して順序を変更できます。
`ChatClient` が `ToolCallingAdvisor` を自動登録し、チェーン内のその後に `SessionMemoryAdvisor` などの `MemoryAdvisor` が見つかった場合、アドバイザーの内部会話履歴をオフにして、ツールラウンドの履歴管理をそのメモリアドバイザーに委ねます。
`ToolCallingAdvisor` を自分で登録する場合は、ビルダーで `disableInternalConversationHistory()` を呼び出すことで同じ動作になります。

## アドバイザーの複数回実行 {#advisors-repeatable}

アドバイザーは、同一のユーザーリクエストに対して複数回実行されることがあります。

- **前にある再帰的アドバイザーのラウンドごとに1回。**
  デフォルトのチェーンでは、`ToolCallingAdvisor` の後にあるすべてのアドバイザーが、ツールのラウンドごとに再実行されます。
- **アプリケーションがリクエストを再送信したとき。**
  失敗後のリトライでは、最初のアドバイザーからチェーン全体が再実行されます。
  ツール呼び出しが確認を待機した後に[会話を再開する（resuming）](../tools/confirmation.md#resuming)呼び出しでも同様です。

したがって、アドバイザーは再現可能（repeatable）でなければなりません。つまり、再実行された場合でも、1回だけ実行された場合と同じ結果にならなければなりません。

- **リクエストまたはレスポンスの変更のみを行うアドバイザーは、受信したリクエストから変更内容を算出するようにすれば再現可能になります。**
  再帰的アドバイザーは、毎ラウンドのリクエストを自身で構築します。
  あるラウンドでアドバイザーが行った変更は次のラウンドのリクエストには含まれないため、アドバイザーはその変更を再度適用します。
- **呼び出しごとに1回だけ実行する必要がある処理は、再帰的アドバイザーの前に配置します。**
  `SessionTurnAdvisor` がツールループの前に実行されるのはこのためです。
- **2回実行されてはならない処理には、実行履歴の記録が必要です。**
  通知の送信やアカウントへの課金を行うアドバイザーは、呼び出しのライフサイクルを超えて存続するストアで、すでに処理済みかどうかを事前に確認します。
  アドバイザーがメモリ内に保持している情報は、アプリケーションがリクエストを再送信した時点では存在しません。

独自のアドバイザーでこのルールに従う方法については、[アドバイザーの作成](./custom.md#repeatable-advisors)を参照してください。

## アドバイザーの登録 {#_registering_advisors}

すべての呼び出しで必要なアドバイザーは、ビルダーに1度だけ登録します。
個別の呼び出しでのみ必要なアドバイザーは、その呼び出しに追加します。

```java
ChatClient chatClient = ChatClient.builder(chatModel)
	.defaultAdvisors(SessionAdvisors.builder(sessionService).build()) // セッションメモリアドバイザー
	.defaultAdvisors(QuestionAnswerAdvisor.builder(vectorStore).build()) // リトリーバル
	.build();

String answer = chatClient.prompt()
	.user(userText)
	.advisors(SessionAdvisors.session(sessionId)) // セッションアドバイザー用のパラメータ
	.advisors(new SimpleLoggerAdvisor()) // この呼び出しのみのアドバイザー
	.call()
	.content();
```

`advisors(…)` はチェーンのアドバイザーにパラメータを渡すこともできます。
`SessionAdvisors.session(sessionId)` は `advisors(a -> a.param(SessionMemoryAdvisor.SESSION_ID_CONTEXT_KEY, sessionId))` のショートカットであり、そのキーは `MemoryAdvisor.CONVERSATION_ID` と同じです。
各アドバイザーが読み取るパラメータについては、それぞれのアドバイザーのドキュメントを参照してください。

ロギングやツール呼び出しアドバイザーのオプションなど、その他の設定については [ChatClient におけるアドバイザーとメモリ](../chatclient/advisors.md)を参照してください。

## リクエスト、レスポンス、コンテキスト {#_the_request_the_response_and_the_context}

`ChatClientRequest` は `Prompt` とコンテキストマップを保持し、`ChatClientResponse` は `ChatResponse` と同じコンテキストを保持します。
`ChatClient` は、`advisors(…)` で渡されたパラメータから呼び出しごとのコンテキストを作成し、`.entity(…)` の出力フォーマットなどの独自のエントリを追加します。

アドバイザーはコンテキストを使用して、互いに、あるいは自身に対して情報を伝達します。たとえば、アドバイザーは往路でコンテキストにエントリを配置し、復路でそれを読み取ることができます。
リクエストおよびレスポンスの `mutate()` メソッドは、拡張されたプロンプトなどを含む変更されたコピーを作成します。

## ツール呼び出しアドバイザー {#_the_tool_calling_advisor}

`ToolCallingAdvisor` は、モデルを呼び出すアドバイザーを除いて、`ChatClient` が独自に追加する唯一のアドバイザーです。
チェーンに含めることができる `ToolAdvisor` を実装したアドバイザーは最大1つであるため、独自の `ToolCallingAdvisor` や `ToolSearchToolCallingAdvisor` などのサブクラスを追加すると、デフォルトのものが置き換えられます。

自動登録を無効にするには（たとえばツールループを独自に実行する場合など）：

- 自動構成された `ChatClient` のすべての呼び出しで無効にするには、`spring.ai.chat.client.tool-calling.enabled=false` を設定します。
- 1回の呼び出しのみで無効にするには、`.advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))` を追加します。

詳細は [ToolCallingAdvisor](../tools/tool-calling-advisor.md) および[ツール呼び出しループ](../tools/loop.md)を参照してください。

## 可観測性（Observability） {#_observability}

チェーン内の各アドバイザーは観測対象となります。`spring.ai.advisor` の observation は、後続のアドバイザーを含むそのアドバイザー内で費やされた時間を計測し、その名前と順序（order）を保持します。
トレース内では、ある呼び出しのアドバイザーチェーンはネストされたスパン（span）として表示されます。
詳細は[可観測性（Observability）](../observability/index.md#_chat_client_advisors)を参照してください。

## アドバイザー API {#_the_advisor_api}

アドバイザーのインターフェースは `org.springframework.ai.chat.client.advisor.api` パッケージに含まれています。

![The Advisor API](/spring-ai/spring-ai-advisor-api.svg)

- `CallAdvisor` は `call()` にアドバイスを適用し、`StreamAdvisor` は `stream()` にアドバイスを適用します。
  両方で機能させる必要があるアドバイザーは、両方を実装します。
- `BaseAdvisor` は、リクエストとレスポンスを変更するものの、チェーンの残りの呼び出しを制御する必要がないアドバイザー向けに、`before(…)` と `after(…)` の2つのメソッドから両方を実装します。
- `CallAdvisorChain` と `StreamAdvisorChain` は次のアドバイザーを呼び出します。
  これらの `copy(after)` メソッドは、特定のアドバイザーに続く後続アドバイザーのチェーンを作成します。これは再帰的アドバイザーが複数回呼び出す際に使用されます。
- `ToolAdvisor` と `MemoryAdvisor` はマーカーインターフェースです。
  `ChatClient` はこれらを使用して、チェーン内のツール呼び出しアドバイザーとメモリアドバイザーを検出します。

実装方法については、[アドバイザーの作成](./custom.md)を参照してください。

## このセクションの内容 {#_in_this_section}

- [組み込みアドバイザー（Built-in Advisors）](./built-in.md)
- [アドバイザーの作成（Writing an Advisor）](./custom.md)
- [再帰的アドバイザー（Recursive Advisors）](./recursive.md)