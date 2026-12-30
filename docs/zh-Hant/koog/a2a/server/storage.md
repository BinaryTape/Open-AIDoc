---
status: beta
---

# 存儲與租戶

--8<-- "versioning-snippets.md:beta"

A2A 伺服器將其資料保存在可插拔的存儲中。`a2a-server` 模組提供了記憶體內實作，
用於開發與測試。若要用於正式環境，請在您的資料庫之上實作存儲介面。

| 存儲                                                                                                              | `A2AServer` 參數      | 預設值                  | 存儲內容                                                                            |
|-------------------------------------------------------------------------------------------------------------------|-----------------------|-------------------------|-------------------------------------------------------------------------------------|
| [`TaskStorage`](api:a2a-server::ai.koog.a2a.server.tasks.TaskStorage)                                             | `taskStorage`         | `InMemoryTaskStorage()` | 任務及其狀態、歷程記錄與產物。                                                      |
| [`PushNotificationConfigStorage`](api:a2a-server::ai.koog.a2a.server.notifications.PushNotificationConfigStorage) | `pushConfigStorage`   | `null`                  | 推播通知的 Webhook 配置。請參閱[推播通知](push-notifications.md)。                 |
| [`MessageStorage`](api:a2a-server::ai.koog.a2a.server.messages.MessageStorage)                                    | 無                    | 無                      | Agent 的對話記憶。伺服器不會使用它：請參閱[對話記憶](agent-executor.md#conversation-memory)。 |

當處理序停止時，記憶體內存儲中的所有內容都會遺失。
當伺服器關閉時，任務會保留其最後存儲的狀態：伺服器不會將它們轉移到終止狀態，
也不會在重新啟動後恢復其 Agent。
請參閱[關閉](shutdown.md)。

## 任務存儲 {id="task-storage"}

伺服器會將 Agent 傳送的每個事件寫入 `TaskStorage`，並為了用戶端的操作讀取任務。
其合約載於 [`TaskStorage`](api:a2a-server::ai.koog.a2a.server.tasks.TaskStorage) API 參考文件中。
要點如下：

* **單一任務的寫入會被序列化。**
  伺服器會在任務的鎖保護下，一次只對該任務呼叫一次 `update` 和 `appendHistory`。
  帶有該寫入呼叫上下文的讀取將會傳回該寫入的內容。
  其他任務的讀取與操作會與寫入並行執行，因此存儲必須支援並行使用安全。
* **緩慢的存儲會阻礙其任務。**
  `update` 無法被取消，且它會暫停事件的發布、訂閱以及該任務回合的結束。
* **存儲會套用讀取限制。**
  `get` 套用 `historyLength`，而 `list` 則套用 `historyLength` 和 `includeArtifacts`
  （請參閱[歷程記錄長度](streaming.md#history-length)）。
  `list` 傳回的任務會依其狀態的時間戳記排序（最新的排在最前），
  而 `statusTimestampAfter` 會根據該時間戳記進行篩選。
  伺服器本身若只需要任務的一部分（例如檢查任務是否存在），則會使用 `TaskProjection`：
  存儲可以覆寫該 `get` 以擷取較少的資料。
* **`update` 必須具有將事件套用至已存儲任務的效果。**
  針對不存在之任務的 `Task` 事件將會建立該任務。存儲可以裁剪或遮蔽其保存的內容，
  例如為了限制保留期，只要讀取操作仍能傳回任務 ID、上下文 ID、
  最後寫入時的狀態以及它所保存的訊息 ID 即可。
* **任務 ID 在所有作用域中皆具唯一性。**
  若存儲已在另一個擁有者或租戶下持有某個任務 ID，則該存儲應拒絕建立具有相同 ID 之任務的 `Task` 事件。
  伺服器會從 `A2AServer` 的 [`IdGenerator`](api:a2a-server::ai.koog.a2a.server.turn.IdGenerator)
  參數取得新任務的 ID。預設會產生隨機 UUID。自訂產生器所產生的 ID 必須在所有租戶與擁有者之間具備唯一性，
  且絕不能衍生自用戶端輸入。

### 存儲錯誤 {id="storage-errors"}

* 僅在事件未被套用時（例如針對不存在之任務的事件），才從 `update` 擲出 `TaskOperationException`。
  伺服器會將其作為無效的 Agent 回應回報給 Agent。
* 來自 `update` 的任何其他例外狀況均表示存儲無法確定事件是否已被套用。
  此時伺服器會結束該任務的串流，並回傳錯誤指示用戶端使用 GetTask 或 SubscribeToTask 重新同步，
  且不會傳送該事件的推播通知。
  若您的存儲能夠查明寫入是否已提交（例如透過回讀），
  則應當這麼做，並在寫入成功時正常傳回。
* 來自讀取的任何其他例外狀況都會傳遞至 Agent，除非 Agent 有處理該例外狀況，否則回合將因內部錯誤而失敗。
* 僅當呼叫者本身被取消時，才允許 `CancellationException` 逸出。
  若存儲有內部逾時（例如來自 `withTimeout`），請將其包裝在一般的例外狀況中。

關於伺服器如何向用戶端回報錯誤，請參閱[錯誤](../errors.md#how-the-server-reports-errors)。

## 劃定資料範圍 {id="scope-the-data"}

伺服器會將請求的 [`ServerCallContext`](api:a2a-core::ai.koog.a2a.transport.ServerCallContext) 傳遞給
接受該參數的每個存儲方法。Agent 傳送的事件會使用其所屬回合請求的上下文進行寫入。
自訂存儲可以透過從 `ServerCallContext.state` 讀取的擁有者，
以及透過 `ServerCallContext.tenant` 來劃定資料的作用域。
記憶體內存儲會忽略此上下文，因此每個呼叫者都能看到所有任務。

呼叫者無權查看的任務或推播通知配置必須回報為**找不到 (not found)**，而非禁止存取 (forbidden)：
A2A 規格不允許洩露資源的存在。
存儲會將此類資源回報為不存在（`null`、空清單或無操作），
而伺服器會將其轉換為「找不到任務」錯誤。
請參閱[安全性](security.md#hide-the-data-of-other-users)。

以下規則有助於維持範圍劃分的一致性：

* 任務對建立或更新它的上下文保持可見，至少持續到該回合結束或被取消為止。
* 感知擁有者的存儲僅在 `Task` 事件建立任務時記錄擁有者。後續的事件以及強制取消，
  可能會伴隨允許對該任務執行操作的其他呼叫者的上下文一起傳入。
* 對於推播通知配置，`getAll(taskId)` 不受作用域限制：伺服器使用它向所有呼叫者的配置傳送通知。

## 租戶 {id="tenants"}

租戶是一個選用的作用域，允許單一伺服器代管多組獨立的任務，
例如為您產品的每個客戶各代管一組。
呼叫的租戶為 `ServerCallContext.tenant`，其來源如下：

1. 傳輸層會從 JSON-RPC 請求的 `tenant` 欄位（若請求包含該欄位）進行設定。
   用戶端通常從 Agent 卡片中 `AgentInterface` 的 `tenant` 取得該租戶。
2. 接著路由的 `customizeCallContext` 會執行，並且可以取代該租戶。
   伺服器及其存儲會使用它所傳回之上線文的租戶。

存儲必須從 `ServerCallContext` 讀取租戶，絕不能直接從請求的 `tenant` 欄位讀取：
該欄位僅是傳輸層欄位，且某些存儲呼叫並不存在請求。

若租戶不得跨越安全邊界，切勿信任由用戶端選擇的租戶。
在那種情況下，請將其替換為伺服器決定的值，例如根據已驗證的使用者推導出的值，
或是由您的閘道所設定的標頭值：

<!--- INCLUDE
import ai.koog.a2a.transport.jsonrpc.JsonRpcServerTransport
import ai.koog.a2a.transport.server.jsonrpc.http.a2aJsonRpcTransportRoute
import io.ktor.server.routing.Route

-->
```kotlin
fun Route.tenantRoute(transport: JsonRpcServerTransport) {
    a2aJsonRpcTransportRoute("/a2a", transport) { ctx ->
        // 忽略請求中的租戶，並使用受信任閘道所設定之標頭中的租戶
        ctx.copy(tenant = request.headers["X-Organization"])
    }
}
```
<!--- KNIT example-agent-to-agent-storage-01.kt -->

如需更多關於呼叫上下文的資訊，請參閱[呼叫上下文](transport.md#call-context)。