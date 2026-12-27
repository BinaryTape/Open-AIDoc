---
status: beta
---

# エラー

--8<-- "versioning-snippets.md:beta"

A2A サーバーとクライアントは、同じ例外セットを使用してプロトコルエラーをレポートします。
サーバーは例外をコード、メッセージ、および詳細情報（details）を含むエラーレスポンスに変換し、クライアントはそのレスポンスを同じ型の例外へと復元します。
このページでは、エラーコードの一覧と、サーバーおよびクライアントがエラーをどのように処理するかを説明します。

## エラーコード {id="error-codes"}

すべてのエラーは、sealed クラス
[`A2AException`](api:a2a-core::ai.koog.a2a.exceptions.A2AException) のサブクラスです。
コードは [`A2AErrorCodes`](api:a2a-core::ai.koog.a2a.exceptions.A2AErrorCodes) の定数です。

| コード   | 例外                                       | 発生条件                                                                                                                                             |
|----------|--------------------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------|
| `-32700` | `A2AParseException`                        | リクエストボディが有効な JSON ではありません。                                                                                                       |
| `-32600` | `A2AInvalidRequestException`               | JSON が有効な JSON-RPC リクエストではありません。例えば、リクエストに `id` がない、またはバッチリクエストである場合などです。                        |
| `-32601` | `A2AMethodNotFoundException`               | メソッドが存在しません。                                                                                                                             |
| `-32602` | `A2AInvalidParamsException`                | パラメータが無効です。例えば、パーツのないメッセージ、負の `historyLength`、範囲外の `pageSize`、空の Webhook URL などです。                         |
| `-32603` | `A2AInternalErrorException`                | 予期しないエラー、[低速クライアントストリーム](server/streaming.md#evict)、または[シャットダウン](server/shutdown.md)。                             |
| `-32001` | `A2ATaskNotFoundException`                 | タスクが存在しないか、呼び出し元から参照できません。                                                                                                 |
| `-32002` | `A2ATaskNotCancelableException`            | タスクがすでに終端状態（terminal state）にあるか、キャンセル以外の終端状態で終了しています。                                                          |
| `-32003` | `A2APushNotificationNotSupportedException` | [プッシュ通知](server/push-notifications.md#enable-push-notifications)が有効になっていません。                                                       |
| `-32004` | `A2AUnsupportedOperationException`         | 操作がサポートされていません。例えば、カードでストリーミングが宣言されていない、または続行対象のタスクがすでに終端状態である場合などです。          |
| `-32005` | `A2AContentTypeNotSupportedException`      | エージェントがメッセージのメディアタイプをサポートしていません。エージェントがスローします。[障害](server/agent-executor.md#failures)を参照してください。 |
| `-32006` | `A2AInvalidAgentResponseException`         | エージェントが無効なイベントを送信したか、新しいタスクに対してイベントをまったく送信しませんでした。                                                 |
| `-32007` | `A2AExtendedAgentCardNotConfiguredException` | カードで拡張カードが宣言されていますが、サーバーに存在しません。                                                                                     |
| `-32008` | `A2AExtensionSupportRequiredException`     | カードで必須（required）としてマークされている拡張機能をクライアントがアクティブ化しませんでした。[拡張機能](server/transport.md#extensions)を参照してください。 |
| `-32009` | `A2AVersionNotSupportedException`          | リクエストの `A2A-Version` がサポートされていないか、ヘッダーが欠落しています（メソッドが不明な場合も含みます）。[HTTP トランスポート](server/transport.md#json-rpc-transport)を参照してください。 |
| `-31401` | `A2AUnauthenticatedException`              | 認証情報が欠落しているか無効です。[セキュリティ](server/security.md#authentication-errors)を参照してください。                                      |
| `-31403` | `A2APermissionDeniedException`             | ユーザーにこの操作を呼び出す権限がありません。[セキュリティ](server/security.md#authentication-errors)を参照してください。                           |

A2A 仕様では最後の2つのコードは定義されていません。この SDK では a2a-go SDK のコードを使用しています。
クライアントが認識しないコードは `A2AUnknownException` となり、レスポンスの `errorCode` が保持されます。

## エラーの詳細情報 {id="error-details"}

エラーにはメッセージと、一緒に送信される構造化エントリである `details` のリストが含まれます。
A2A 固有のコードを持つすべてのエラーにおいて、最初のエントリはドメイン `a2a-protocol.org` と、大文字のエラー名（例: `TASK_NOT_FOUND`）を理由（reason）とする
[`ErrorInfo`](api:a2a-core::ai.koog.a2a.exceptions.ErrorInfo) です。
サーバーが送信する例外の `details` にすでにこのエントリが含まれている場合（例えば、メタデータが付与されている場合や、他のエージェントから例外を受信した場合など）、サーバーは別のエントリを追加するのではなく、それを先頭に移動します。

`A2AException.reason` は details を読み取りません。これは例外のエラーコードから導出されるため、`-32603` などの標準 JSON-RPC コードでは `null` になります。

サーバーは、内部エラー（`-32603`）に以下の理由を追加します。
これらはメタデータに `taskId` を持つ `details` 内の `ErrorInfo` エントリとしてのみ存在するため、これらに対して `A2AException.reason` は `null` になります。エントリの理由を文字列としてマッチングしてください。

| 理由                 | 発生条件                                                                                                                          |
|----------------------|-----------------------------------------------------------------------------------------------------------------------------------|
| `SLOW_CONSUMER`      | クライアントがストリームを十分な速度で読み取らなかったため、サーバーがストリームを終了しました。[低速クライアント](server/streaming.md#slow-clients)を参照してください。 |
| `STREAM_INTERRUPTED` | ストレージがタスクのイベントの書き込みに失敗したため、そのストリームが終了しました。クライアントは GetTask または SubscribeToTask で再同期する必要があります。 |
| `SERVER_SHUTDOWN`    | サーバーがシャットダウン中であるか、シャットダウンされました。[シャットダウン](server/shutdown.md)を参照してください。                                             |

クライアント側でこれらの理由をマッチングする例については、
[終了したストリームからの回復](client/calls.md#recover-from-an-ended-stream)を参照してください。

## サーバーによるエラーのレポート {id="how-the-server-reports-errors"}

サーバーのトランスポートは、すべての例外をエラーレスポンスに変換します。

* `A2AException` は、そのコード、メッセージ、および詳細情報（details）を保持します。
* その他の例外は、固定メッセージ「Internal error」を伴う内部エラー（`-32603`）になります。
  サーバーはその例外をログに記録し、内部の詳細が漏洩しないよう、そのメッセージをクライアントに送信することは決してありません。
* JSON-RPC トランスポートは、すべてのエラーを HTTP ステータス 200 の JSON-RPC エラーオブジェクトとして送信します。
  ただし、A2A が実行される前に Ktor 自体が HTTP 401 で応答する認証エラーは例外です。
* ストリーム開始前に発生したエラーは、ストリームではなく通常の JSON レスポンスとなります。
  ストリームの最初のイベント以降に発生したエラーは、ストリームの最後のイベントになります。

独自のコードから `A2AException` をスローすることができ、クライアントは同じコードでそれを受け取ります。

* リクエストを拒否するために、最初のイベントを送信する前にエージェントの `execute` からスローする。
  [障害](server/agent-executor.md#failures)を参照してください。最初のイベントの後では、いかなる例外もタスクを失敗させます。
* 操作を拒否するために `checkRequest` からスローする。[セキュリティ](server/security.md)を参照してください。
* Webhook 設定を拒否するために `validatePushNotificationConfig` からスローする。
  [設定の検証](server/push-notifications.md#validate-the-configs)を参照してください。
* ルートの `customizeCallContext` からスローする。[呼び出しコンテキスト](server/transport.md#call-context)を参照してください。

## クライアントでのエラー報告 {id="how-the-client-reports-errors"}

クライアント呼び出しは、次の2つの型のいずれかをスローします。

* サーバーから返されたプロトコルエラーに対する `A2AException`。
  クライアントはエラーコードから具体的なサブクラスを復元するため、例えば `A2ATaskNotFoundException` などをキャッチできます。詳細は `details` に含まれます。
  また、呼び出しにエージェントカードで宣言されていない機能が必要な場合、クライアントはリクエストを送信する前にこれをスローします（ストリーミングおよび拡張カードの場合は `A2AUnsupportedOperationException`、プッシュ通知設定の場合は `A2APushNotificationNotSupportedException`）。
* その他すべての失敗に対する [`A2AClientException`](api:a2a-core::ai.koog.a2a.exceptions.A2AClientException)：
  ネットワーク障害、タイムアウト、予期しない HTTP ステータス、または不正な形式のレスポンスなど。
  元の障害は `cause` に格納されます。

キャンセレーションがラップされることはありません。`CancellationException` はそのまま呼び出し元に届きます。
クライアントの操作については、[呼び出しとストリーミング](client/calls.md)を参照してください。

<!--- INCLUDE
import ai.koog.a2a.client.A2AClient
import ai.koog.a2a.exceptions.A2AClientException
import ai.koog.a2a.exceptions.A2AException
import ai.koog.a2a.exceptions.A2ATaskNotFoundException
import ai.koog.a2a.model.GetTaskRequest
import ai.koog.a2a.model.Task

-->
```kotlin
suspend fun findTask(client: A2AClient, taskId: String): Task? = try {
    client.getTask(GetTaskRequest(id = taskId))
} catch (e: A2ATaskNotFoundException) {
    // タスクが存在しない、またはこのクライアントから参照できない
    null
} catch (e: A2AException) {
    // サーバーから返されたその他のエラー
    println("The server rejected the request: ${e.errorCode} ${e.message}")
    throw e
} catch (e: A2AClientException) {
    // 呼び出し自体が失敗した
    println("The call failed: ${e.message}")
    throw e
}
```
<!--- KNIT example-agent-to-agent-errors-01.kt -->

ストリームは、タスクが終端状態になる前であってもエラーなしで終了することがあります。ネットワークによって切断されたストリームも、サーバーが終了させたかのように終了します。タスクの結果に依存する場合は、GetTask を使用して最新の状態を確認してください。
[レスポンスとストリーミング](server/streaming.md)および[終了したストリームからの回復](client/calls.md#recover-from-ended-stream)を参照してください。