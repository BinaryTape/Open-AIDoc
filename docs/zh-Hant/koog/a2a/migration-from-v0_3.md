---
status: beta
---

# 從 A2A 0.3 遷移

--8<-- "versioning-snippets.md:beta"

Koog 支援兩種版本的 A2A 協定。
目前的 SDK 實作了協定版本 1.0。
實作協定版本 0.3 的舊版 SDK 已被棄用，並作為凍結副本保留在獨立的構件與套件中。
其文件位於 [A2A 0.3 SDK](v0_3/index.md) 章節。

本頁涵蓋三種情況：

* [暫時保留 0.3](#keep-03-for-now)：您仍停留在 0.3 SDK，僅更新構件與匯入路徑。
* [遷移至 1.0](#move-to-10)：您針對目前的 SDK 重寫程式碼。
* [在過渡期間同時執行兩個版本](#run-both-versions-during-a-transition)：您從單一應用程式中提供服務或呼叫這兩個版本的代理程式 (agent)。

## 暫時保留 0.3 {id="keep-03-for-now"}

0.3 SDK 是與先前相同的程式碼，只是使用了新的構件識別碼 (artifact ID) 和套件。
其行為與通訊傳輸格式 (wire format) 並未改變。
它已被棄用，且不會再獲得任何新功能。

### 構件 {id="artifacts"}

0.3 SDK 的每個 `a2a-*` 和 `agents-features-a2a-*` 構件都加上了 `v0_3` 中綴。
原有的 `a2a-*` 和 `agents-features-a2a-*` 識別碼現在屬於目前的 SDK，並與其他 Koog 模組保持相同的版本。

| 0.3 構件                                    | 目前 (1.0) 構件                       |
|---------------------------------------------|---------------------------------------|
| `a2a-v0_3-core`                             | `a2a-core`                            |
| `a2a-v0_3-client`                           | `a2a-client`                          |
| `a2a-v0_3-server`                           | `a2a-server`                          |
| `a2a-v0_3-transport-core-jsonrpc`           | `a2a-transport-core-jsonrpc`          |
| `a2a-v0_3-transport-client-jsonrpc-http`    | `a2a-transport-client-jsonrpc-http`   |
| `a2a-v0_3-transport-server-jsonrpc-http`    | `a2a-transport-server-jsonrpc-http`   |
| `agents-features-a2a-v0_3-core`             | `agents-features-a2a-core`            |
| `agents-features-a2a-v0_3-client`           | `agents-features-a2a-client`          |
| `agents-features-a2a-v0_3-server`           | `agents-features-a2a-server`          |

例如，若要保留 0.3 伺服器，請按如下方式變更相依性：

```kotlin
dependencies {
    // 之前：ai.koog:a2a-server 與 ai.koog:a2a-transport-server-jsonrpc-http
    implementation("ai.koog:a2a-v0_3-server:$koogVersion")
    implementation("ai.koog:a2a-v0_3-transport-server-jsonrpc-http:$koogVersion")
}
```

<!--- CLEAR -->

### 套件 {id="packages"}

套件路徑中新增了 `v0_3` 區段。類別與函式均保留原名。

| 0.3 套件前綴                              | 取代                               |
|-------------------------------------------|-----------------------------------|
| `ai.koog.a2a.v0_3`                        | `ai.koog.a2a`                     |
| `ai.koog.agents.a2a.v0_3`                 | `ai.koog.agents.a2a`              |

例如，`ai.koog.a2a.server.A2AServer` 變更為 `ai.koog.a2a.v0_3.server.A2AServer`，
而 `ai.koog.agents.a2a.server.feature.A2AAgentServer` 變更為
`ai.koog.agents.a2a.v0_3.server.feature.A2AAgentServer`。
更新匯入 (import) 後，程式碼即可像以前一樣進行編譯。

### 棄用警告 {id="deprecation-warnings"}

0.3 模組中的每個公開宣告都標記有 `@Deprecated`，嚴重層級為警告，並附有訊息：
"The Koog A2A 0.3 SDK is deprecated. Migrate to the A2A 1.0 SDK in ai.koog.a2a."
此註解沒有提供 `ReplaceWith`，因為 1.0 API 並不是 0.3 API 的單純重新命名。
相關差異請參閱[遷移至 1.0](#move-to-10)。

如果您的組建將警告視為錯誤，請在遷移之前抑制 (suppress) 這些棄用警告。
匯入 0.3 類別的 `import` 也會收到警告，而在函式上加上 `@Suppress("DEPRECATION")` 並無法涵蓋該警告：
該註解僅涵蓋其所在宣告內部的使用情況。
您可以使用 `@file:Suppress("DEPRECATION")` 針對整個檔案抑制警告，這同時也會涵蓋匯入部分。
請將它置於 `package` 宣告行之前：

```kotlin
@file:Suppress("DEPRECATION")

package com.example.agents

import ai.koog.a2a.v0_3.client.UrlAgentCardResolver

val resolver = UrlAgentCardResolver("http://localhost:8080")
```
<!--- KNIT example-agent-to-agent-migration-suppress-own-package-01.kt -->

您也可以使用編譯器選項 `-Xwarning-level=DEPRECATION:disabled` 針對整個模組關閉警告，0.3 模組本身即採用此方式。

### 訊息中繼資料金鑰與特性儲存金鑰 {id="message-metadata-key-and-feature-storage-keys"}

0.3 特性 (feature) 模組中某些持久化的名稱已進行變更，以確保它們不會在同一個類別路徑 (classpath) 上與 1.0 模組發生衝突：

| 名稱                                     | 0.3 值                             | 1.0 值                           |
|------------------------------------------|------------------------------------|----------------------------------|
| Koog 訊息中繼資料中 `MessageA2AMetadata` 的金鑰 (`MESSAGE_A2A_METADATA_KEY`) | `a2a_0_3_metadata` | `a2a_metadata` |
| `A2AAgentServer` 特性的儲存金鑰             | `agents-features-a2a-v0_3-server` | `agents-features-a2a-server`     |
| `A2AAgentClient` 特性的儲存金鑰             | `agents-features-a2a-v0_3-client` | `agents-features-a2a-client`     |

如果您持久化由 A2A 訊息轉換而來的 Koog 訊息（例如資料庫中的聊天歷程記錄），中繼資料金鑰就非常關鍵：

* 0.3 特性僅讀取與寫入 `a2a_0_3_metadata`。
  先前儲存在舊金鑰 `a2a_metadata` 下的訊息對 0.3 特性而言將不具任何 A2A 中繼資料：
  `getA2AMetadata()` 會傳回 `null`，而 `toA2AMessage()` 會為該訊息賦予一個新的隨機 `messageId`，
  且不帶有 `contextId`、`taskId`、`referenceTaskIds`、`extensions` 或 `metadata`。
  若要保留中繼資料，請將儲存訊息中的舊金鑰值複製到新金鑰中。
* 1.0 特性僅讀取與寫入 `a2a_metadata`。
  1.0 的 `MessageA2AMetadata` 擁有與 0.3 相同的欄位，並新增了一個選用欄位 `parts`，
  因此在重定位之前由 0.3 SDK 寫入 `a2a_metadata` 下的 JSON 可以直接解碼而無需變更。
  1.0 特性會忽略 `a2a_0_3_metadata` 下的 JSON：當您將儲存的訊息遷移至 1.0 時，請重新命名該金鑰。

特性儲存金鑰是代理程式管線的內部名稱。
只有當您在同一個代理程式中安裝兩種版本的特性時，它們才具有影響；因為金鑰不同，所以允許這樣做。

### 範例 {id="examples"}

0.3 範例位於 A2A 範例的
[`v0_3` 目錄](https://github.com/JetBrains/koog/tree/develop/examples/simple-examples/src/main/kotlin/ai/koog/agents/example/a2a/v0_3)中。
它們的 Gradle 執行任務帶有 `V0_3` 後綴：

* `runExampleSimpleJokeAgentServerV0_3` 與 `runExampleSimpleJokeAgentClientV0_3`
* `runExampleAdvancedJokeAgentServerV0_3` 與 `runExampleAdvancedJokeAgentClientV0_3`

## 遷移至 1.0 {id="move-to-10"}

1.0 SDK 與 0.3 SDK 在原始碼層級並不相容，因為 A2A 協定發生了破壞性變更，
而 SDK 遵循該協定進行調整。
請準備檢視涉及 A2A 型別的每一處程式碼。
建議從[快速入門](getting-started.md)開始：它使用 1.0 API 建置了伺服器與用戶端。

### 協定變更 {id="protocol-changes"}

以下清單涵蓋了會影響 SDK 使用者程式碼的變更。
如需完整的協定規格，請參閱 [A2A 規格 1.0.1 版](https://a2a-protocol.org/v1.0.1/specification/)。

* **方法名稱。** JSON-RPC 方法均依操作命名。

    | 0.3                                    | 1.0                                  |
    |----------------------------------------|--------------------------------------|
    | `message/send`                         | `SendMessage`                        |
    | `message/stream`                       | `SendStreamingMessage`               |
    | `tasks/get`                            | `GetTask`                            |
    | `tasks/cancel`                         | `CancelTask`                         |
    | `tasks/resubscribe`                    | `SubscribeToTask`                    |
    | `tasks/pushNotificationConfig/set`     | `CreateTaskPushNotificationConfig`   |
    | `tasks/pushNotificationConfig/get`     | `GetTaskPushNotificationConfig`      |
    | `tasks/pushNotificationConfig/list`    | `ListTaskPushNotificationConfigs`    |
    | `tasks/pushNotificationConfig/delete`  | `DeleteTaskPushNotificationConfig`   |
    | `agent/getAuthenticatedExtendedCard`   | `GetExtendedAgentCard`               |
    | (無)                                   | `ListTasks`                          |

* **協定版本標頭。** 每個請求都必須攜帶 `A2A-Version` 標頭。
  未攜帶該標頭的請求將被視為 0.3 版請求。
  0.3 版的標頭 `X-A2A-Extensions` 現已改為 `A2A-Extensions`。
* **無 `kind` 鑑別器。** 訊息、任務、部分 (parts) 及事件中不再包含 `kind` 欄位。
  `SendMessage` 會傳回一個包含 `task` 或 `message` 成員的物件，且每個串流事件都是
  一個包含單一成員的物件：`task`、`message`、`statusUpdate` 或 `artifactUpdate`。
* **無 `final` 旗標。** 狀態更新不再標明自身是否為最後一個更新。
  用戶端透過讀取任務的狀態進行判斷：終結狀態 (terminal state) 表示任務結束，而中斷狀態 (例如
  `TASK_STATE_INPUT_REQUIRED`) 則表示任務暫停。
* **列舉值。** 任務狀態與角色均為 `TASK_STATE_*` 與 `ROLE_*`，例如 `TASK_STATE_COMPLETED`
  與 `ROLE_USER`，且每個列舉都有一個 `UNSPECIFIED` 值。
* **預設為阻塞模式。** `SendMessage` 會等待直到任務達到終結狀態或中斷狀態。
  組態中的 `blocking` 選項已替換為 `returnImmediately`，其含義剛好相反。
  在未啟用 `blocking` 的情況下，0.3 伺服器會傳回該輪對話的第一個事件。
* **串流。** 任務串流的第一個事件為 `Task` 快照，而僅有訊息的回覆串流
  則包含一條訊息。
  `SubscribeToTask` 同樣以快照開始，若任務處於終結狀態則會被拒絕。
* **代理程式卡片 (Agent Card)。** `supportedInterfaces` 取代了 `url`、`preferredTransport`、`additionalInterfaces` 以及
  `protocolVersion`：每個介面都擁有自己的 `url`、`protocolBinding`、`protocolVersion` 以及選用的 `tenant`。
  `security` 改為 `securityRequirements`，`supportsAuthenticatedExtendedCard` 改為
  `capabilities.extendedAgentCard`，且 `stateTransitionHistory` 已被移除。
  API 金鑰配置以 `location` 取代了 `in`。
* **組件 (Parts)。** 檔案組件可以是 `raw`（位元組）或 `url`，且每個組件都可以包含 `filename` 與 `mediaType`。
* **租用戶 (Tenants)。** 請求可包含選用的 `tenant`，用戶端從卡片的代理程式介面中取得該值。
* **推送通知。** 推送通知組態是一個扁平物件，包含 `url`、`token` 與 `authentication`，
  且 Webhook 會接收與串流相同的串流回應物件。
* **錯誤。** 錯誤代碼大致相同。
  代碼 `-32007` 現在表示「未設定擴充代理程式卡片 (extended agent card not configured)」，新增了代碼 `-32008`
  （需要擴充套件支援）與 `-32009`（協定版本不支援）。
  協定錯誤會在詳細資料中包含一筆 `ErrorInfo` 項目。
  請參閱[錯誤](errors.md)。

### API 對照 {id="api-mapping"}

下表將 Koog 的 0.3 API 對照至 1.0 API。
0.3 API 的類別名稱位於 `ai.koog.a2a.v0_3` 套件中。

#### 用戶端 {id="client"}

| 0.3                                                                          | 1.0                                                                                                           |
|------------------------------------------------------------------------------|---------------------------------------------------------------------------------------------------------------|
| `A2AClient(transport, agentCardResolver)`，然後呼叫 `connect()`              | `A2AClient(card, transport)`。請先解析卡片，不再有 `connect()` 方法。                                         |
| `cachedAgentCard()`, `getAgentCard()`                                        | `client.card` 為用戶端所繫結的卡片。使用 `AgentCardResolver` 解析新卡片。                                      |
| `HttpJSONRPCClientTransport(url = ...)`                                      | `HttpJsonRpcClientTransport(agentInterface)`，介面從 `card.supportedInterfaces` 中選取。                      |
| `UrlAgentCardResolver(baseUrl, path, httpClient)`                            | `UrlAgentCardResolver(baseUrl, path, baseHttpClient)`，其實作了 `AutoCloseable`。                              |
| `Request(data = params)` 與 `Response<T>` 包裝函式                            | 無。直接傳遞請求物件，並取得結果物件。                                                                        |
| `MessageSendParams`, `MessageSendConfiguration`                              | `SendMessageRequest`, `SendMessageConfiguration`                                                              |
| `TaskQueryParams(id)`, `TaskIdParams(id)`                                    | `GetTaskRequest(id)`, `CancelTaskRequest(id)`, `SubscribeToTaskRequest(id)`                                   |
| `sendMessage` 傳回 `Response<CommunicationEvent>` (`Message` 或 `Task`)       | `sendMessage` 傳回 `ResponseEvent` (`Message` 或 `Task`)。                                                     |
| `sendMessageStreaming` 傳回 `Flow<Response<Event>>`                          | `sendMessageStreaming` 傳回 `Flow<Event>`。                                                                    |
| `resubscribeTask`                                                            | `subscribeToTask`                                                                                             |
| `getAuthenticatedExtendedAgentCard`，這會取代快取的卡片                      | `getExtendedAgentCard`，傳回擴充卡片並保持 `card` 不變。                                                      |
| `setTaskPushNotificationConfig`, `listTaskPushNotificationConfig`            | `createTaskPushNotificationConfig`, `listTaskPushNotificationConfigs`                                         |
| (無)                                                                         | `listTasks`                                                                                                   |
| `A2AClient` 不可關閉                                                         | `A2AClient` 實作了 `AutoCloseable` 並擁有該傳輸：呼叫 `close()` 會將其關閉。                                  |
| `Role.User`, `Role.Agent`                                                    | `Role.ROLE_USER`, `Role.ROLE_AGENT`                                                                           |
| `TaskState.Working`, `Completed`, `InputRequired`, ...                       | `TaskState.TASK_STATE_WORKING`, `TASK_STATE_COMPLETED`, `TASK_STATE_INPUT_REQUIRED`, ...                      |
| `TaskStatusUpdateEvent.final`, `event.kind`                                  | `event.status.state.terminal`。不再有 `kind`：依事件型別進行模式配對。                                        |
| `FilePart(FileWithBytes)`, `FilePart(FileWithUri)`                           | `FileBytesPart`, `FileUrlPart`；每個組件上皆包含 `filename` 與 `mediaType`。                                  |
| 組態中設定 `blocking = true`                                                 | 預設值。若要使用舊版的預設行為，請設定 `returnImmediately = true`。                                           |

如需 1.0 用戶端的詳細資料，請參閱 [A2A 用戶端](client/index.md)與[呼叫與串流](client/calls.md)。

以下範例示範傳送訊息並讀取串流，對應 0.3 用戶端使用
`Request`、`response.data` 與 `event.final` 的做法：

<!--- INCLUDE
import ai.koog.a2a.client.A2AClient
import ai.koog.a2a.client.UrlAgentCardResolver
import ai.koog.a2a.model.Message
import ai.koog.a2a.model.Role
import ai.koog.a2a.model.SendMessageRequest
import ai.koog.a2a.model.Task
import ai.koog.a2a.model.TaskStatusUpdateEvent
import ai.koog.a2a.model.TextPart
import ai.koog.a2a.model.TransportProtocol
import ai.koog.a2a.transport.client.jsonrpc.http.HttpJsonRpcClientTransport
import ai.koog.a2a.validation.hasMajorVersion
import kotlin.uuid.ExperimentalUuidApi
import kotlin.uuid.Uuid

-->
```kotlin
@OptIn(ExperimentalUuidApi::class)
suspend fun askAgent(baseUrl: String, text: String) {
    // 0.3: val client = A2AClient(HttpJSONRPCClientTransport(url), UrlAgentCardResolver(baseUrl)); client.connect()
    val card = UrlAgentCardResolver(baseUrl).use { it.resolve() }
    // URL 來自卡片：選取協定版本為 1.x 的第一個 JSON-RPC 介面
    val agentInterface = card.supportedInterfaces.first {
        it.protocolBinding == TransportProtocol.JSONRPC && hasMajorVersion(it.protocolVersion, major = 1)
    }
    val transport = HttpJsonRpcClientTransport(agentInterface)

    A2AClient(card, transport).use { client ->
        // 0.3: Request(data = MessageSendParams(Message(role = Role.User, ...)))
        val request = SendMessageRequest(
            message = Message(
                messageId = Uuid.random().toString(),
                role = Role.ROLE_USER,
                parts = listOf(TextPart(text)),
            )
        )

        // 0.3: response.data
        when (val response = client.sendMessage(request)) {
            is Message -> println("Message: ${response.parts}")
            is Task -> println("Task ${response.status.state}")
        }

        // 0.3: Flow<Response<Event>>, 使用 event.final 尋找最後一個更新
        client.sendMessageStreaming(request).collect { event ->
            when (event) {
                is Message -> println("Message: ${event.parts}")
                is TaskStatusUpdateEvent -> if (event.status.state.terminal) println("The task is finished")
                else -> Unit
            }
        }
    }
}
```
<!--- KNIT example-agent-to-agent-migration-01.kt -->

#### 伺服器 {id="server"}

| 0.3                                                                                  | 1.0                                                                                                                           |
|--------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------------------------------|
| `AgentExecutor.execute(RequestContext<MessageSendParams>, SessionEventProcessor)`    | `AgentExecutor.execute(RequestContext<SendMessageRequest>, TurnEventProcessor)`                                               |
| `ai.koog.a2a.v0_3.server.session` 套件                                               | `ai.koog.a2a.server.turn` 套件                                                                                                |
| `AgentExecutor.cancel(RequestContext<TaskIdParams>, ...)`                            | `AgentExecutor.cancel(RequestContext<CancelTaskRequest>, ...)`                                                                |
| `SessionEventProcessor.sendMessage`, `sendTaskEvent`, `close`                        | `TurnEventProcessor.sendMessage`, `sendTaskEvent`，以及輔助函式 `sendTask`, `sendStatusUpdate`, `sendArtifact`, `agentMessage`。不再有 `close`。 |
| 最後一個狀態更新帶有 `final = true`                                                  | 使用 `sendStatusUpdate` 傳送終結狀態或中斷狀態，並自 `execute` 傳回。當 `execute` 傳回時，該輪對話即告結束。                   |
| 帶有 `taskId = context.taskId` 的回覆訊息                                            | 訊息回覆不屬於任務的一部分：`taskId = null`，例如 `agentMessage(parts, taskId = null)`。                                       |
| `context.messageStorage` (`ContextMessageStorage`), `context.taskStorage`            | 已移除。`A2AServer` 不再具有 `messageStorage` 參數。請使用 `context.task` 與 `context.referencedTasks`，以及選用的 `MessageStorage` 幫助程式：請參閱[對話記憶體](server/agent-executor.md#conversation-memory)。 |
| `A2AServer(agentExecutor, agentCard, ..., messageStorage, ...)`                      | `A2AServer(agentExecutor, agentCard, ...)`，包含新參數 `pushDelivery`、`streamDelivery` 與 `loadReferencedTasks`。請參閱 [A2A 伺服器](server/index.md#server-parameters)。 |
| `TaskStorage`, `PushNotificationConfigStorage` 實作                                   | 介面已變更。重寫自訂儲存：請參閱[儲存與租用戶](server/storage.md)。                                                          |
| `AgentCard(protocolVersion, url, preferredTransport, additionalInterfaces, security, supportsAuthenticatedExtendedCard, ...)` | `AgentCard(supportedInterfaces = listOf(AgentInterface(url, protocolBinding, protocolVersion)), securityRequirements, ...)` 與 `capabilities.extendedAgentCard`。請參閱[代理程式卡片](server/index.md#agent-card)。 |
| `HttpJSONRPCServerTransport(server).start(engineFactory, port, path, wait, agentCard, agentCardPath)`, `stop()` | 獨立伺服器已被移除。請將路由掛載至您的 Ktor 應用程式：`a2aJsonRpcTransportRoute` 與 `a2aAgentCardRoute`。請參閱 [HTTP 傳輸](server/transport.md)。 |
| `transport.transportRoutes(route, path)`                                             | `route.a2aJsonRpcTransportRoute(path, transport, heartbeatPeriod, customizeCallContext)`                                      |
| `A2AConsts.AGENT_CARD_WELL_KNOWN_PATH`                                               | `A2APaths.AGENT_CARD_WELL_KNOWN_PATH`                                                                                         |
| `JSONRPCServerTransport`                                                             | `JsonRpcServerTransport`，會拒絕不支援的 `A2A-Version` 值。                                                                   |
| `JSONRPCJson`                                                                        | `A2AJson`，線上通訊傳輸 A2A 模型的 `Json` 組態。                                                                              |
| `ai.koog.a2a.transport.jsonrpc.A2AMethod`                                            | `ai.koog.a2a.transport.A2AMethod`                                                                                             |
| 驗證、擴充套件與關閉：無專屬 API                                                     | 請參閱[安全性](server/security.md)、[HTTP 傳輸](server/transport.md#extensions)與[關閉](server/shutdown.md)。                  |

如需 1.0 伺服器的詳細資訊，請參閱 [A2A 伺服器](server/index.md)與[代理程式執行器 (Agent executor)](server/agent-executor.md)。

以下範例示範一個以 1.0 方式結束輪次的執行器，以及取代 `transport.start(...)` 的 Ktor 應用程式：

<!--- INCLUDE
import ai.koog.a2a.consts.A2APaths
import ai.koog.a2a.model.AgentCard
import ai.koog.a2a.model.SendMessageRequest
import ai.koog.a2a.model.TaskState
import ai.koog.a2a.model.TextPart
import ai.koog.a2a.server.A2AServer
import ai.koog.a2a.server.agent.AgentExecutor
import ai.koog.a2a.server.turn.RequestContext
import ai.koog.a2a.server.turn.TurnEventProcessor
import ai.koog.a2a.server.turn.agentMessage
import ai.koog.a2a.server.turn.sendStatusUpdate
import ai.koog.a2a.server.turn.sendTask
import ai.koog.a2a.transport.jsonrpc.JsonRpcServerTransport
import ai.koog.a2a.transport.server.jsonrpc.http.a2aAgentCardRoute
import ai.koog.a2a.transport.server.jsonrpc.http.a2aJsonRpcTransportRoute
import io.ktor.server.application.install
import io.ktor.server.cio.CIO
import io.ktor.server.engine.embeddedServer
import io.ktor.server.routing.routing
import io.ktor.server.sse.SSE

-->
```kotlin
class MigratedAgentExecutor : AgentExecutor {
    override suspend fun execute(
        context: RequestContext<SendMessageRequest>,
        eventProcessor: TurnEventProcessor
    ) {
        // 0.3: sendTaskEvent(TaskStatusUpdateEvent(..., state = Working, final = false))
        eventProcessor.sendTask(TaskState.TASK_STATE_WORKING)

        // 0.3: sendTaskEvent(TaskStatusUpdateEvent(..., state = Completed, final = true))
        eventProcessor.sendStatusUpdate(
            TaskState.TASK_STATE_COMPLETED,
            eventProcessor.agentMessage(listOf(TextPart("Done"))),
        )
    }
}

// 0.3: HttpJSONRPCServerTransport(server).start(CIO, port = 9999, path = "/a2a", wait = true, agentCard = agentCard)
fun startServer(agentCard: AgentCard) {
    val transport = JsonRpcServerTransport(A2AServer(MigratedAgentExecutor(), agentCard))

    embeddedServer(CIO, port = 9999) {
        install(SSE) // 串流所需

        routing {
            a2aJsonRpcTransportRoute("/a2a", transport)
            a2aAgentCardRoute(A2APaths.AGENT_CARD_WELL_KNOWN_PATH, agentCard)
        }
    }.start(wait = true)
}
```
<!--- KNIT example-agent-to-agent-migration-02.kt -->

#### Koog 代理程式特性 {id="koog-agent-features"}

這兩個特性保留了它們的名稱、`Config` 以及 `a2aAgentServer()`、`withA2AAgentServer`、`a2aAgentClient()`、`withA2AAgentClient` 和 `a2aClientOrThrow` 存取子。
特性節點 (feature nodes) 已被移除。

| 0.3                                                                                | 1.0                                                                                                                       |
|------------------------------------------------------------------------------------|---------------------------------------------------------------------------------------------------------------------------|
| `A2AAgentServer(context: RequestContext<MessageSendParams>, eventProcessor: SessionEventProcessor)` | `A2AAgentServer(context: RequestContext<SendMessageRequest>, eventProcessor: TurnEventProcessor)`              |
| `nodeA2ARespondMessage`, `nodeA2ARespondTaskEvent`                                 | 已移除。請撰寫一個在 `withA2AAgentServer` 內呼叫 `eventProcessor.sendMessage`、`sendStatusUpdate` 或 `sendArtifact` 的節點。 |
| `nodeA2AMessageStorageSave`, `nodeA2AMessageStorageLoad`, `nodeA2AMessageStorageReplace` | 已與 `context.messageStorage` 一同移除。請在執行器中繫結 `ContextMessageStorage`，並在您的節點中使用它。              |
| `nodeA2ATaskGet`, `nodeA2ATaskGetAll`, `A2ATaskGetParams`, `A2ATaskGetAllParams`   | 已移除。請使用 `withA2AAgentServer` 讀取 `context.task` 與 `context.referencedTasks`。                                     |
| `A2AAgentClient(a2aClients: Map<String, A2AClient>)`                               | 相同，搭配 1.0 的 `A2AClient`。                                                                                            |
| 13 個 `nodeA2AClient*` 節點、`A2AClientRequest`、`A2AClientAgentInfo`              | 已移除。請撰寫一個在 `withA2AAgentClient` 內呼叫 `a2aClientOrThrow(agentId)` 的節點。                                    |
| `toKoogMessage`, `toA2AMessage`, `toKoogPart`, `toA2APart`                         | 名稱相同。1.0 組件對照請參閱[轉換訊息](a2a-koog-integration.md#convert-messages)。                                        |
| `a2a_0_3_metadata` 下的 `MessageA2AMetadata`                                       | `a2a_metadata` 下的 `MessageA2AMetadata`，包含新的選用欄位 `parts`。請參閱[中繼資料金鑰](#message-metadata-key-and-feature-storage-keys)。 |

這些特性本身的設計非常精簡，因此一個節點只需幾行程式碼。
如需取代已移除節點的節點工廠，請參閱[撰寫您自己的節點](a2a-koog-integration.md#write-your-own-nodes)。

### 連線相容性 (Wire compatibility) {id="wire-compatibility"}

0.3 與 1.0 SDK 無法互相通訊：

* 1.0 伺服器會以「協定版本不支援」錯誤 (`-32009`) 回應 0.3 用戶端的請求。
  0.3 用戶端不會傳送 `A2A-Version` 標頭，規格將此視為版本 `0.3`，
  且伺服器在檢視方法名稱之前就會先檢查版本，因此像 `message/send` 這樣的 0.3 方法名稱
  也會收到此錯誤。帶有伺服器不接受之版本的請求同樣會收到此錯誤。
* 0.3 用戶端無法讀取 1.0 伺服器的卡片，因為 1.0 卡片沒有 `url`。
* 1.0 用戶端無法使用 0.3 伺服器的卡片，因為 0.3 卡片沒有 `supportedInterfaces`。
  1.0 用戶端還會呼叫 `SendMessage`，而這是 0.3 伺服器無法辨識的方法。

在 `JsonRpcServerTransport` 的 `supportedVersions` 中新增 `0.3` 並不能改變這一點：這僅僅是讓不帶版本標頭的請求
通過版本檢查而已。

若要實現零停機遷移，請依照下文所述並排執行這兩個版本，並逐一遷移用戶端。

## 在過渡期間同時執行兩個版本 {id="run-both-versions-during-a-transition"}

這兩個 SDK 可以存在於同一個類別路徑 (classpath) 上，因為它們使用不同的構件與套件。
0.3 伺服器與 1.0 伺服器也可以在同一個 Ktor 應用程式中以不同的路徑同時執行。
這一點已透過在單一應用程式中執行這兩個伺服器，並使用各自版本的用戶端呼叫它們（包括串流傳輸，以及應用程式中包含和不包含 `ContentNegotiation` 外掛程式）完成了驗證。

請注意以下幾點：

* **相依性。** 新增這兩個版本的構件，例如 `a2a-server` 與 `a2a-v0_3-server`。
  從 `ai.koog.a2a.v0_3` 匯入 0.3 類別，並抑制[棄用警告](#deprecation-warnings)。
* **路徑。** 將每個傳輸掛載到各自的路徑上，例如 1.0 使用 `/a2a`，0.3 使用 `/v0_3/agent`。
  每張卡片各自指向其專屬傳輸的路徑：0.3 卡片中使用 `url`，1.0 卡片中使用 `supportedInterfaces`。
* **代理程式卡片。** 在已知路徑 (well-known path) `/.well-known/agent-card.json` 上只能提供一張卡片。
  請在該處提供 1.0 卡片，因為 1.0 用戶端預設會尋找該路徑，並在另一個路徑上提供 0.3 卡片。
  0.3 用戶端隨後必須將該路徑傳遞給 `UrlAgentCardResolver(baseUrl, path)`。
  若 0.3 用戶端擷取已知路徑上的 1.0 卡片，讀取將會失敗。
* **`SSE` 外掛程式。** 兩種傳輸都需要它。請在應用程式中安裝一次即可。
* **`ContentNegotiation` 外掛程式。** 1.0 路由不會安裝它，而 0.3 的 `transportRoutes` 則會為其自己的路由進行安裝。
  如果您的應用程式本身需要安裝 `ContentNegotiation`，請將其安裝在 `routing { }` 區塊內。
  若將其安裝在應用程式層級（與 0.3 路由並列），啟動時將會因 `DuplicatePluginException` 而失敗。
* **0.3 卡片路由。** `transportRoutes` 不會提供卡片服務。請自行提供，例如使用 `get(...)`。

以下範例使用了已棄用的 0.3 API，因此文件組建在編譯它時抑制了棄用警告。在您自己的程式碼中，請按照[棄用警告](#deprecation-warnings)所述進行抑制。
此範例假設 `transport10`、`agentCard10`、`transport03` 和 `agentCard03` 已依照 [A2A 伺服器](server/index.md)與 [0.3 文件](v0_3/a2a-server.md)中所述完成建立。

<!--- INCLUDE
import ai.koog.a2a.consts.A2APaths
import ai.koog.a2a.model.AgentCard as AgentCard10
import ai.koog.a2a.transport.jsonrpc.JsonRpcServerTransport
import ai.koog.a2a.transport.server.jsonrpc.http.a2aAgentCardRoute
import ai.koog.a2a.transport.server.jsonrpc.http.a2aJsonRpcTransportRoute
import ai.koog.a2a.v0_3.model.AgentCard
import ai.koog.a2a.v0_3.transport.jsonrpc.model.JSONRPCJson
import ai.koog.a2a.v0_3.transport.server.jsonrpc.http.HttpJSONRPCServerTransport
import io.ktor.http.ContentType
import io.ktor.server.application.install
import io.ktor.server.cio.CIO
import io.ktor.server.engine.embeddedServer
import io.ktor.server.response.respondText
import io.ktor.server.routing.get
import io.ktor.server.routing.route
import io.ktor.server.routing.routing
import io.ktor.server.sse.SSE

val transport10: JsonRpcServerTransport get() = TODO()
val agentCard10: AgentCard10 get() = TODO()
val transport03: HttpJSONRPCServerTransport get() = TODO()
val agentCard03: AgentCard get() = TODO()

fun main() {
-->
<!--- SUFFIX
}
-->
```kotlin
embeddedServer(CIO, port = 8080) {
    install(SSE)

    routing {
        // 1.0：端點與位於已知路徑的卡片
        a2aJsonRpcTransportRoute("/a2a", transport10)
        a2aAgentCardRoute(A2APaths.AGENT_CARD_WELL_KNOWN_PATH, agentCard10)

        // 0.3：位於其他路徑的端點與卡片
        route("/v0_3") {
            transport03.transportRoutes(this, "/agent") // HttpJSONRPCServerTransport
            get("/agent-card.json") {
                call.respondText(
                    JSONRPCJson.encodeToString(AgentCard.serializer(), agentCard03),
                    ContentType.Application.Json,
                )
            }
        }
    }
}.start(wait = true)
```
<!--- KNIT example-agent-to-agent-legacy-migration-01.kt -->

接著，0.3 用戶端可以使用 `UrlAgentCardResolver(baseUrl = "http://localhost:8080", path = "/v0_3/agent-card.json")` 讀取卡片，
而 1.0 用戶端則使用 `UrlAgentCardResolver(baseUrl = "http://localhost:8080")` 讀取卡片。

當最後一個 0.3 用戶端完成遷移至 1.0 後，即可移除 0.3 路由與構件。