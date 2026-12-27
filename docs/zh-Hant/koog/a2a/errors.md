---
status: beta
---

# 錯誤

--8<-- "versioning-snippets.md:beta"

A2A 伺服器與用戶端使用同一組例外回報通訊協定錯誤。
伺服器會將例外轉換為包含代碼、訊息和詳細資訊的錯誤回應，
而用戶端會將該回應重新轉換回相同類型的例外。
本頁面列出了錯誤代碼，並說明伺服器與用戶端如何處理錯誤。

## 錯誤代碼 {id="error-codes"}

所有錯誤都是 sealed class
[`A2AException`](api:a2a-core::ai.koog.a2a.exceptions.A2AException) 的子類別。
這些代碼是 [`A2AErrorCodes`](api:a2a-core::ai.koog.a2a.exceptions.A2AErrorCodes) 的常數。

| 代碼     | 例外                                       | 發生時機                                                                                                                                             |
|----------|--------------------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------|
| `-32700` | `A2AParseException`                        | 請求主體不是有效的 JSON。                                                                                                                            |
| `-32600` | `A2AInvalidRequestException`               | 該 JSON 不是有效的 JSON-RPC 請求。例如，請求沒有 `id`，或是批次請求。                                                                                 |
| `-32601` | `A2AMethodNotFoundException`               | 方法不存在。                                                                                                                                         |
| `-32602` | `A2AInvalidParamsException`                | 參數無效。例如，訊息沒有包含任何部分（parts）、`historyLength` 為負數、`pageSize` 超出範圍，或 Webhook URL 為空白。                                   |
| `-32603` | `A2AInternalErrorException`                | 未預期的錯誤、[緩慢的用戶端串流](server/streaming.md#evict)或[關閉](server/shutdown.md)。                                                            |
| `-32001` | `A2ATaskNotFoundException`                 | 任務不存在，或對呼叫者不可見。                                                                                                                       |
| `-32002` | `A2ATaskNotCancelableException`            | 任務已處於終止狀態，或是以取消以外的終止狀態結束。                                                                                                   |
| `-32003` | `A2APushNotificationNotSupportedException` | 未啟用[推播通知](server/push-notifications.md#enable-push-notifications)。                                                                           |
| `-32004` | `A2AUnsupportedOperationException`         | 不支援該操作。例如，卡片中未宣告串流，或是要繼續執行的任務已處於終止狀態。                                                                           |
| `-32005` | `A2AContentTypeNotSupportedException`      | Agent 不支援訊息的媒體類型。由 Agent 擲出此例外，請參閱[失敗](server/agent-executor.md#failures)。                                                    |
| `-32006` | `A2AInvalidAgentResponseException`         | Agent 傳送了無效事件，或完全未針對新任務傳送任何事件。                                                                                               |
| `-32007` | `A2AExtendedAgentCardNotConfiguredException` | 卡片宣告了擴充卡片，但伺服器未設定任何擴充卡片。                                                                                                     |
| `-32008` | `A2AExtensionSupportRequiredException`     | 用戶端未啟用卡片標示為必要的擴充套件。請參閱[擴充套件](server/transport.md#extensions)。                                                             |
| `-32009` | `A2AVersionNotSupportedException`          | 請求的 `A2A-Version` 不受支援，或是缺少標頭，即使方法未知亦同。請參閱 [HTTP 傳輸](server/transport.md#json-rpc-transport)。                          |
| `-31401` | `A2AUnauthenticatedException`              | 憑據遺失或無效。請參閱[安全性](server/security.md#authentication-errors)。                                                                           |
| `-31403` | `A2APermissionDeniedException`             | 使用者無權呼叫該操作。請參閱[安全性](server/security.md#authentication-errors)。                                                                      |

A2A 規範未定義最後兩個代碼。SDK 使用 a2a-go SDK 的代碼。
用戶端無法辨識的代碼會轉換為 `A2AUnknownException`，並保留回應的 `errorCode`。

## 錯誤詳細資訊 {id="error-details"}

錯誤包含一則訊息和一個 `details` 清單，後者是隨錯誤一同傳送的結構化項目。
對於每個具有 A2A 專用代碼的錯誤，第一個項目都是一個網域為 `a2a-protocol.org` 的
[`ErrorInfo`](api:a2a-core::ai.koog.a2a.exceptions.ErrorInfo)，其 reason
為全大寫的錯誤名稱，例如 `TASK_NOT_FOUND`。
如果伺服器傳送的例外之 `details` 中已包含此項目（例如包含元資料，
或是因為該例外是從另一個 Agent 接收而來），伺服器會將其移至最前端，而不是額外新增一個。

`A2AException.reason` 不會讀取詳細資訊。它是從例外的錯誤代碼衍生而來，
因此對於標準的 JSON-RPC 代碼（例如 `-32603`），其值為 `null`。

伺服器會為內部錯誤（`-32603`）加入以下 reason。
它們僅作為 `details` 中的 `ErrorInfo` 項目存在，並在其元資料中包含 `taskId`，
因此它們的 `A2AException.reason` 為 `null`。請將該項目的 reason 作為字串進行比對：

| 原因                 | 發生時機                                                                                                                          |
|----------------------|-----------------------------------------------------------------------------------------------------------------------------------|
| `SLOW_CONSUMER`      | 用戶端讀取串流的速度不夠快，伺服器已將其終止。請參閱[慢速用戶端](server/streaming.md#slow-clients)。                              |
| `STREAM_INTERRUPTED` | 存儲寫入任務的事件時失敗，導致其串流終止。用戶端應使用 GetTask 或 SubscribeToTask 重新同步。                                       |
| `SERVER_SHUTDOWN`    | 伺服器正在關閉或已關閉。請參閱[關閉](server/shutdown.md)。                                                                        |

有關在用戶端比對這些 reason 的範例，請參閱
[從已結束的串流復原](client/calls.md#recover-from-an-ended-stream)。

## 伺服器如何回報錯誤 {id="how-the-server-reports-errors"}

伺服器傳輸層會將每個例外轉換為錯誤回應：

* `A2AException` 會保留其代碼、訊息和詳細資訊。
* 任何其他例外都會轉為內部錯誤（`-32603`），並帶有固定訊息「Internal error」。
  伺服器會記錄該例外，且絕不將其訊息傳送給用戶端，以避免洩漏任何內部細節。
* JSON-RPC 傳輸層會將每個錯誤作為 JSON-RPC 錯誤物件傳送，HTTP 狀態碼為 200。
  唯一的例外是 Ktor 在 A2A 執行之前自行回應 HTTP 401 的身分驗證錯誤。
* 在串流開始前發生的錯誤是常規的 JSON 回應，而非串流。
  在串流的第一個事件之後發生的錯誤，則會作為該串流的最後一個事件。

你可以從自己的程式碼中擲出 `A2AException`，用戶端接收時會具有相同的代碼：

* 在 Agent 的 `execute` 中（在其傳送第一個事件之前）擲出，以拒絕請求。
  請參閱[失敗](server/agent-executor.md#failures)。在第一個事件之後，任何例外都會導致任務失敗。
* 從 `checkRequest` 擲出以拒絕操作，請參閱[安全性](server/security.md)。
* 從 `validatePushNotificationConfig` 擲出以拒絕 Webhook 配置，請參閱
  [驗證配置](server/push-notifications.md#validate-the-configs)。
* 從路由的 `customizeCallContext` 擲出，請參閱[呼叫上下文](server/transport.md#call-context)。

## 用戶端如何回報錯誤 {id="how-the-client-reports-errors"}

用戶端呼叫會擲出以下兩種類型之一：

* `A2AException`：表示伺服器傳回的通訊協定錯誤。
  用戶端會從錯誤代碼還原具體的子類別，因此你可以擷取例如
  `A2ATaskNotFoundException`。詳細資訊可在 `details` 中取得。
  在傳送任何請求之前，當呼叫需要 Agent 卡片未宣告的功能時，用戶端也會擲出此例外：
  針對串流和擴充卡片擲出 `A2AUnsupportedOperationException`，以及針對推播通知配置擲出
  `A2APushNotificationNotSupportedException`。
* [`A2AClientException`](api:a2a-core::ai.koog.a2a.exceptions.A2AClientException)：表示所有其他失敗：
  網路失敗、逾時、非預期的 HTTP 狀態或格式錯誤的回應。
  原始失敗即為其 `cause`。

取消（Cancellation）絕對不會被包裝：`CancellationException` 會原封不動地傳遞給呼叫者。
有關用戶端的操作，請參閱[呼叫與串流](client/calls.md)。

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
    // 該任務不存在，或對此用戶端不可見
    null
} catch (e: A2AException) {
    // 伺服器傳回的任何其他錯誤
    println("The server rejected the request: ${e.errorCode} ${e.message}")
    throw e
} catch (e: A2AClientException) {
    // 呼叫本身失敗
    println("The call failed: ${e.message}")
    throw e
}
```
<!--- KNIT example-agent-to-agent-errors-01.kt -->

串流可以在任務到達終止狀態前正常結束，且不會產生錯誤。被網路切斷的串流，其結束方式也與伺服器主動結束相同。如果你依賴任務的執行結果，請使用 GetTask 檢查其最新狀態。
請參閱[回應與串流](server/streaming.md)以及
[從已結束的串流復原](client/calls.md#recover-from-an-ended-stream)。