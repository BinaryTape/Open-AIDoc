---
status: beta
---

# プッシュ通知

--8<-- "versioning-snippets.md:beta"

ストリームを開いたままにしたくないクライアントは、**Webhook** を登録できます。
クライアントが初期レスポンスを受信した後、サーバーはタスクが変更されるたびにその Webhook を呼び出します。
このページでは、プッシュ通知を有効にする方法、サーバーが Webhook 設定を管理する方法、
および配信が失敗した場合の動作について説明します。
結果を取得するその他の方法については、[Responses and streaming](streaming.md) を参照してください。

## プッシュ通知を有効にする {id="enable-push-notifications"}

プッシュ通知は、以下のすべてが満たされている場合にのみ機能します。満たされていない場合、すべてのプッシュ通知操作、
およびインライン設定を含む SendMessage リクエストは、「push notification not supported（プッシュ通知はサポートされていません）」エラー（`-32003`）で失敗します。

* エージェントカードで `capabilities.pushNotifications = true` が宣言されている。
* `A2AServer` が、設定を保存する [`PushNotificationConfigStorage`](api:a2a-server::ai.koog.a2a.server.notifications.PushNotificationConfigStorage) である `pushConfigStorage` を持っている。
* `A2AServer` が、Webhook を呼び出す [`PushNotificationSender`](api:a2a-server::ai.koog.a2a.server.notifications.PushNotificationSender) である `pushSender` を持っている。

<!--- INCLUDE
import ai.koog.a2a.model.AgentCapabilities
import ai.koog.a2a.model.AgentCard
import ai.koog.a2a.model.AgentInterface
import ai.koog.a2a.model.SendMessageRequest
import ai.koog.a2a.model.TransportProtocol
import ai.koog.a2a.server.A2AServer
import ai.koog.a2a.server.agent.AgentExecutor
import ai.koog.a2a.server.notifications.InMemoryPushNotificationConfigStorage
import ai.koog.a2a.server.notifications.PushDeliveryConfig
import ai.koog.a2a.server.notifications.SimplePushNotificationSender
import ai.koog.a2a.server.turn.RequestContext
import ai.koog.a2a.server.turn.TurnEventProcessor
import kotlin.time.Duration.Companion.seconds

val agentExecutor = object : AgentExecutor {
    override suspend fun execute(context: RequestContext<SendMessageRequest>, eventProcessor: TurnEventProcessor) {}
}

-->
```kotlin
// カードでケーパビリティを宣言する必要があります
val agentCard = AgentCard(
    name = "Report Agent",
    description = "An agent that writes reports",
    version = "1.0.0",
    supportedInterfaces = listOf(AgentInterface("http://localhost:8080/a2a", TransportProtocol.JSONRPC, "1.0")),
    capabilities = AgentCapabilities(streaming = true, pushNotifications = true),
    defaultInputModes = listOf("text/plain"),
    defaultOutputModes = listOf("text/plain"),
    skills = emptyList(),
)

// 送信者は HTTP クライアントを保持します。サーバーのシャットダウン後に閉じてください
val pushSender = SimplePushNotificationSender(timeout = 10.seconds)

val a2aServer = A2AServer(
    agentExecutor = agentExecutor,
    agentCard = agentCard,
    pushConfigStorage = InMemoryPushNotificationConfigStorage(),
    pushSender = pushSender,
    pushDelivery = PushDeliveryConfig.Resync(capacity = 32),
)
```
<!--- KNIT example-agent-to-agent-push-notifications-01.kt -->

`InMemoryPushNotificationConfigStorage` は開発およびテスト用です。
本番環境では、データベースを使用して `PushNotificationConfigStorage` を実装してください。
[Storage and tenants](storage.md) を参照してください。

## 設定を管理する {id="manage-the-configs"}

プッシュ通知設定には、Webhook の `url` と、オプションとして送信者が Webhook を呼び出す際に使用する `id`、`token`、
および `authentication` の詳細（スキームと認証情報）が保持されます。
クライアントは、CreateTaskPushNotificationConfig、GetTaskPushNotificationConfig、
ListTaskPushNotificationConfigs、および DeleteTaskPushNotificationConfig の各操作を使用して、タスクの設定を管理します。

* 設定は既存のタスクに紐づきます。存在しないタスク、または呼び出し元から参照できないタスクに対する操作は、タスクが見つからないエラーで失敗します。
* `url` を空白にすることはできません。
* クライアントが `id` を送信しなかった場合、サーバーはそのサーバーの `IdGenerator` を使用して ID を生成します。
  タスクに既存の `id` を持つ設定を保存すると、その設定が上書きされます。
* サーバーは、設定のテナントを呼び出しのテナントに設定します。

クライアントは、SendMessage または SendStreamingMessage リクエストの `configuration` 内で設定を登録することもできます。
これは、タスクが存在する前に設定を登録する唯一の方法です。

* サーバーは、エージェントが開始する前に設定を保存します。
  設定に `id` がない場合はタスクの ID が使用されるため、同じ設定を再度送信すると上書きされます。
* ターンが開始しない場合、設定は保存されません。また、ターンがタスクを作成しない場合、サーバーは設定を削除します。

### 設定を検証する {id="validate-the-configs"}

サーバーは Webhook の送信先をチェックしません。URL はクライアントによって選択されるため、悪意のあるクライアントによってサーバーが内部アドレスを呼び出させられる（SSRF）可能性があります。
許可リストにない Webhook URL など、望ましくない設定を拒否するには、`A2AServer` の `validatePushNotificationConfig` をオーバーライドします。
これは、サーバーがタスク ID と設定の ID を設定した後に、操作とインライン設定の両方に対して実行されます。
設定を拒否するには、`A2AInvalidParamsException` などの `A2AException` をスローします。リクエストはそのエラーで失敗します。

<!--- INCLUDE
import ai.koog.a2a.exceptions.A2AInvalidParamsException
import ai.koog.a2a.model.AgentCard
import ai.koog.a2a.model.TaskPushNotificationConfig
import ai.koog.a2a.server.A2AServer
import ai.koog.a2a.server.agent.AgentExecutor
import ai.koog.a2a.server.notifications.PushNotificationConfigStorage
import ai.koog.a2a.server.notifications.PushNotificationSender
import ai.koog.a2a.transport.ServerCallContext
import io.ktor.http.Url
import io.ktor.http.URLProtocol

-->
```kotlin
class AllowListA2AServer(
    agentExecutor: AgentExecutor,
    agentCard: AgentCard,
    pushConfigStorage: PushNotificationConfigStorage,
    pushSender: PushNotificationSender,
    private val allowedHosts: Set<String>,
) : A2AServer(
    agentExecutor = agentExecutor,
    agentCard = agentCard,
    pushConfigStorage = pushConfigStorage,
    pushSender = pushSender,
) {
    override suspend fun validatePushNotificationConfig(config: TaskPushNotificationConfig, ctx: ServerCallContext) {
        val url = runCatching { Url(config.url) }.getOrNull()

        if (url == null || url.protocol != URLProtocol.HTTPS || url.host !in allowedHosts) {
            throw A2AInvalidParamsException("The webhook URL is not allowed")
        }
    }
}
```
<!--- KNIT example-agent-to-agent-push-notifications-02.kt -->

## 配信 {id="delivery"}

サーバーは、保存したすべてのタスクイベントを、そのタスクのすべての設定に対してプッシュします。
これには、エージェントのステータスや成果物の更新、サーバー自身が行う更新（失敗やキャンセルの状態など）が含まれます。
`Message` の返答、タスクが既に存在するために無視された `Task` イベント、またはサーバーが履歴に追加したユーザーメッセージはプッシュされません。

配信には以下の特性があります。

* **プッシュ通知はバックグラウンドで送信されます。** エージェントやタスクのストリームが Webhook を待機することはありません。
* **設定ごとに独自のキューを持ちます。** 応答の遅い Webhook があっても、そのタスクの他の Webhook が遅延することはありません。
  設定は、タスクのイベントが保存された順序で受信します。
* **サーバーは、イベントを保存した時ではなく、キュー内のイベントの順番が来たときにタスクの設定を読み取ります。**
  ターンの途中で作成された設定が、その作成前に保存されたイベントを受信する可能性があり、また最後のイベントの後に削除された設定が、そのイベントを受信することもあります。
* **ストレージへの書き込みが正常に行われなかった場合、そのイベントの通知は送信されません。**

### 応答の遅い Webhook {id="slow-webhooks"}

`A2AServer` の `pushDelivery` パラメーターは、Webhook のキューが増大したときの動作を決定します。

* デフォルトは `PushDeliveryConfig.Resync(capacity = 64)` です。設定のキューが `capacity` 件のイベントを保持している状態で新しいイベントが到着すると、サーバーはキュー内のイベントと新しいイベントを破棄し、代わりに現在のタスクを送信します。
  Webhook は中間のイベントを見逃す可能性がありますが、最終状態を含むタスクの最新状態を常に取得できます。
  タスクに続くイベントは、すでに保持している状態を繰り返す場合があります。
  サーバーがタスクを読み取れない場合、代わりの送信は行われません。
* `PushDeliveryConfig.Unbounded` はイベントを決して破棄しないため、応答の遅い Webhook の未処理キューに伴ってサーバーのメモリ使用量が増加します。

### 失敗 {id="failures"}

通知の配信に失敗した場合、送信者は例外をスローします。サーバーはそれをログに記録し、リトライは行わずに、その設定の次のイベントへと進みます。
リトライが必要な場合や失敗を記録したい場合は、送信者を別の `PushNotificationSender` でラップしてください。
グレースフルシャットダウンでは保留中の通知を待機します。[Shutdown](shutdown.md) を参照してください。

## 通知の送信 {id="send-notifications"}

[`SimplePushNotificationSender`](api:a2a-server::ai.koog.a2a.server.notifications.SimplePushNotificationSender)
は、設定の URL に対して HTTP `POST` で各通知を送信します。

* ボディは `StreamResponse` としてのイベント（例: `{"task": {...}}`）です。
  Content-Type は `application/json` です。仕様で推奨されている `application/a2a+json` とは異なりますが、これは受信側が一般に前者の形式しか受け入れないためです。
* 設定に認証情報を含む `authentication` がある場合、送信者は `Authorization: <scheme> <credentials>` ヘッダーを設定します。
* 設定に `token` がある場合、送信者はそれを `X-A2A-Notification-Token` ヘッダーで送信します。
  これは Python A2A SDK の慣例であり、仕様の一部ではありません。
* リクエストは `timeout`（デフォルトは 15 秒）によって制限されます。
  HTTP ステータスが 300 以上の場合、タイムアウトが発生した場合、または接続エラーが発生した場合は、例外が発生して失敗します。

送信者は URL の検証を行いません。[設定を検証する](#validate-the-configs) を参照してください。

送信者はデフォルトで HTTP クライアントを作成・保持し、`close()` でそれを閉じます。
独自の `baseHttpClient` を渡した場合、送信者はそこから派生したクライアントを作成し、渡されたクライアントを閉じることはありません。
派生したクライアントは、デフォルトヘッダーや認証など、元のクライアントのすべてのプラグインやデフォルト設定を保持し、リモートクライアントによって指定された URL への Webhook リクエストにそれらを適用します。
そのため、自身の認証情報を含むクライアントではなく、専用のクライアントを渡すようにしてください。

### 独自の送信者を実装する {id="write-your-own-sender"}

リクエストを変更したり、リトライを追加したりするには、`PushNotificationSender` を実装します。
`send` では以下のルールに従ってください。

* 通知が配信されなかった場合は例外をスローします。
* `send` にかかる時間を制限してください。同じ設定の後続の通知がそれを待機することになり、グレースフルシャットダウンも同様に待機するためです。
* `CancellationException` を伝播させてください。サーバーは停止時に実行中の `send` をキャンセルします。

以下の送信者は、失敗した配信をリトライします。

<!--- INCLUDE
import ai.koog.a2a.model.Event
import ai.koog.a2a.model.TaskPushNotificationConfig
import ai.koog.a2a.server.notifications.PushNotificationSender
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.delay
import kotlin.time.Duration.Companion.seconds

-->
```kotlin
class RetryingPushNotificationSender(
    private val delegate: PushNotificationSender,
    private val attempts: Int = 3,
) : PushNotificationSender {
    override suspend fun send(config: TaskPushNotificationConfig, event: Event) {
        repeat(attempts - 1) {
            try {
                return delegate.send(config, event)
            } catch (e: CancellationException) {
                throw e
            } catch (e: Exception) {
                delay(1.seconds)
            }
        }

        // 最後の試行では失敗をサーバーにスローし、サーバーがそれをログに記録します
        delegate.send(config, event)
    }
}
```
<!--- KNIT example-agent-to-agent-push-notifications-03.kt -->