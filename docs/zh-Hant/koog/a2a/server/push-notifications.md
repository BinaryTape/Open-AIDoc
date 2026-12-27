---
status: beta
---

# 推播通知

--8<-- "versioning-snippets.md:beta"

不想保持串流開啟的用戶端可以註冊 **webhook**。
在用戶端取得初始回應後，伺服器會在任務每次變更時呼叫該 webhook。
本頁面說明如何啟用推播通知、伺服器如何管理 webhook 配置，以及傳遞失敗時會發生什麼情況。
若要了解取得結果的其他方式，請參閱 [Responses and streaming](streaming.md)。

## 啟用推播通知 {id="enable-push-notifications"}

推播通知僅在以下所有條件皆成立時有效。否則，每個推播通知操作以及帶有內嵌配置的 SendMessage 請求都會失敗，並傳回「push notification not supported」錯誤（`-32003`）。

* Agent 卡片宣告了 `capabilities.pushNotifications = true`。
* `A2AServer` 擁有一個 `pushConfigStorage`，即用於儲存配置的 [`PushNotificationConfigStorage`](api:a2a-server::ai.koog.a2a.server.notifications.PushNotificationConfigStorage)。
* `A2AServer` 擁有一個 `pushSender`，即用於呼叫 webhook 的 [`PushNotificationSender`](api:a2a-server::ai.koog.a2a.server.notifications.PushNotificationSender)。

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
// 卡片必須宣告此功能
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

// sender 擁有一個 HTTP 用戶端：請在伺服器關閉後將其關閉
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

`InMemoryPushNotificationConfigStorage` 適用於開發與測試。
在生產環境中，請使用你的資料庫實作 `PushNotificationConfigStorage`。
請參閱 [Storage and tenants](storage.md)。

## 管理配置 {id="manage-the-configs"}

推播通知配置包含 webhook 的 `url`，以及選填的 `id`、`token` 和傳送者在呼叫 webhook 時使用的 `authentication` 詳細資訊（配置方案與憑據）。
用戶端可透過 CreateTaskPushNotificationConfig、GetTaskPushNotificationConfig、ListTaskPushNotificationConfigs 以及 DeleteTaskPushNotificationConfig 操作來管理任務的配置。

* 配置隸屬於已存在的任務。對於不存在或對呼叫者不可見的任務，這些操作將會失敗並回傳任務未找到錯誤。
* `url` 不得為空白。
* 若用戶端未傳送 `id`，伺服器會使用伺服器的 `IdGenerator` 產生一個。儲存帶有該任務既有 `id` 的配置將會取代該配置。
* 伺服器會將配置的租戶設定為呼叫的租戶。

用戶端也可以在 SendMessage 或 SendStreamingMessage 請求的 `configuration` 中註冊配置，這是在任務存在前進行註冊的唯一方式：

* 伺服器會在 agent 啟動前儲存該配置。若配置沒有 `id`，則會使用任務的 ID，因此再次傳送相同的配置將會取代它。
* 若回合（turn）未開始，則不會儲存該配置；若回合未建立任何任務，伺服器會將其刪除。

### 驗證配置 {id="validate-the-configs"}

伺服器不會檢查 webhook 的位置。由於 URL 是由用戶端指定的，惡意用戶端可能會讓伺服器呼叫內部地址（SSRF）。
覆寫 `A2AServer` 的 `validatePushNotificationConfig` 以拒絕不需要的配置，例如未在允許清單中的 webhook URL。
在伺服器設定了任務 ID 和配置 ID 之後，無論是操作還是內嵌配置都會執行此驗證。
擲出 `A2AException`（例如 `A2AInvalidParamsException`）來拒絕該配置：請求隨後將失敗並回傳該錯誤。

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

## 傳遞 {id="delivery"}

伺服器會將其儲存的每個任務事件推播給該任務的每個配置：
agent 的狀態與構件更新，以及伺服器自身產生的更新（例如失敗或取消狀態）。
伺服器不會推播 `Message` 回覆、因任務已存在而被忽略的 `Task` 事件，或由伺服器新增至歷程記錄中的使用者訊息。

傳遞具有以下特性：

* **推播通知在背景發送。** agent 和任務的串流永遠不會等待 webhook。
* **每個配置都有自己的佇列。** 回應緩慢的 webhook 不會延遲該任務的其他 webhook。配置會依照儲存的順序接收其任務的事件。
* **伺服器是在佇列中輪到某個事件時讀取任務的配置，**而不是在儲存該事件時讀取。在回合期間建立的配置可能會收到在其之前儲存的事件，而在最後一個事件之後刪除的配置仍可能收到該事件。
* **若存儲未能可靠地寫入事件，則不會發送該事件的通知。**

### 緩慢的 Webhook {id="slow-webhooks"}

`A2AServer` 的 `pushDelivery` 參數決定了當 webhook 佇列增長時該如何處理：

* `PushDeliveryConfig.Resync(capacity = 64)` 為預設值。當配置的佇列容納了 `capacity` 個事件且又有新事件到達時，伺服器會捨棄佇列中的事件和新事件，改為傳送當前任務。webhook 可能會遺失中間事件，但始終能取得任務的最新狀態（包括終態）。任務之後的事件可能會重複其已包含的狀態。若伺服器無法讀取任務，則不會傳送任何內容替代。
* `PushDeliveryConfig.Unbounded` 永遠不會捨棄事件，因此伺服器的記憶體會隨著緩慢 webhook 的積壓而增加。

### 失敗處理 {id="failures"}

如果傳送通知失敗，sender 會擲出例外。伺服器會記錄該例外，且不會重試：它會繼續處理該配置的下一個事件。
如果你需要重試機制，或希望記錄失敗情況，請將 sender 包裝在另一個 `PushNotificationSender` 中。
正常關閉會等待擱置中的通知，請參閱 [Shutdown](shutdown.md)。

## 傳送通知 {id="send-notifications"}

[`SimplePushNotificationSender`](api:a2a-server::ai.koog.a2a.server.notifications.SimplePushNotificationSender)
會透過向配置的 URL 發送 HTTP `POST` 來傳送每個通知：

* 主體為表示為 `StreamResponse` 的事件，例如 `{"task": {...}}`。內容類型為 `application/json`，這與規格建議的 `application/a2a+json` 有所不同，因為接收端通常僅接受前者。
* 若配置包含帶有憑據的 `authentication`，sender 會設定標頭 `Authorization: <scheme> <credentials>`。
* 若配置包含 `token`，sender 會在 `X-A2A-Notification-Token` 標頭中傳送它。這是 Python A2A SDK 的慣例，並非規格的一部分。
* 請求受限於 `timeout`，預設為 15 秒。若遇到 HTTP 狀態碼 300 或以上、逾時或連線錯誤，請求將因例外而失敗。

sender 不會驗證 URL。請參閱[驗證配置](#validate-the-configs)。

sender 預設會建立並持有 HTTP 用戶端，並在 `close()` 中將其關閉。
若你傳入自己的 `baseHttpClient`，sender 會從中衍生其用戶端，且永遠不會關閉你的用戶端。
衍生的用戶端會保留你用戶端的所有外掛程式與預設設定（例如預設標頭與驗證），並將它們套用至由遠端用戶端選擇 URL 的 webhook 請求。
因此，請傳入專用的用戶端，而不是攜帶你憑據的用戶端。

### 編寫你自己的傳送器 {id="write-your-own-sender"}

實作 `PushNotificationSender` 以修改請求或加入重試邏輯。
在 `send` 中請遵循以下規則：

* 當通知未能成功傳遞時擲出例外。
* 限制 `send` 所花費的時間，因為同一配置後續的通知以及平緩關閉都會等待它。
* 讓 `CancellationException` 向上傳播：伺服器在停止時會取消正在執行的 `send`。

以下 sender 會重試失敗的傳遞：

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

        // 最後一次嘗試會將失敗擲出給伺服器，由伺服器進行記錄
        delegate.send(config, event)
    }
}
```
<!--- KNIT example-agent-to-agent-push-notifications-03.kt -->