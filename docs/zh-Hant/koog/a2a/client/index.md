---
status: beta
---

# A2A 用戶端

--8<-- "versioning-snippets.md:beta"

A2A 用戶端會傳送請求至 A2A 伺服器。
本頁面說明如何將用戶端連接至 agent：如何尋找 agent card、選擇介面、建立 transport，以及設定租戶 (tenant)、標頭 (header) 與逾時 (timeout)。
若要傳送訊息並管理任務，請參閱[呼叫與串流](calls.md)。
如需最小可行用戶端範例，請參閱[快速入門](../getting-started.md#call-the-agent-from-a-client)。

## 相依性 {id="dependencies"}

A2A 相依性**未**包含在 `koog-agents` 中。請將以下內容新增至您的 `build.gradle.kts`：

```kotlin
dependencies {
    // A2A client and agent card resolvers
    implementation("ai.koog:a2a-client:$koogVersion")

    // HTTP JSON-RPC transport
    implementation("ai.koog:a2a-transport-client-jsonrpc-http:$koogVersion")

    // Ktor client engine (choose one that fits your needs)
    implementation("io.ktor:ktor-client-cio:$ktorVersion")
}
```

<!--- CLEAR -->

## 用戶端的建構方式 {id="how-the-client-is-built"}

一個 [`A2AClient`](api:a2a-client::ai.koog.a2a.client.A2AClient) 會繫結至一個 agent card 與一個 transport：

* **agent card** 描述了該 agent。當您呼叫 agent 不支援的操作時，用戶端會在傳送請求之前讀取其功能，以便提早失敗。請參閱[功能檢查](calls.md#capability-checks)。
* **transport** 負責傳送請求。它知道 agent 的 URL、租戶以及協定版本，這些資訊取自 card 中的 `AgentInterface`。

若要建立用戶端：

1. 使用 `AgentCardResolver` 解析 agent card。
2. 從 card 中選擇您要使用的介面。
3. 為該介面建立 transport。
4. 根據 card 和 transport 建立 `A2AClient`。

用戶端建立後即不可變更。
若要使用其他 card（例如已驗證使用者的擴充 card），請建立另一個用戶端。

## 解析 agent card {id="resolve-the-agent-card"}

[`AgentCardResolver`](api:a2a-client::ai.koog.a2a.client.AgentCardResolver) 用於擷取 agent card。
SDK 提供兩種解析器：

* `UrlAgentCardResolver` 透過 HTTP 從 `baseUrl` + `path` 下載 card。
  預設路徑為 `/.well-known/agent-card.json`。
  它接受採用 snake_case 欄位名稱的 card，並拒絕同時包含兩種拼寫方式的同一個欄位的 card。
  任何失敗（例如網路錯誤、非 2xx 狀態或格式錯誤的 card）都會以 `A2AClientException` 拋出。
* `ExplicitAgentCardResolver` 傳回您提供的 card。當您已經擁有該 card 時（例如來自設定檔）可以使用它。

您也可以自行實作 `AgentCardResolver` 以透過其他方式獲取 card。

`UrlAgentCardResolver` 實作了 `AutoCloseable`。
它會建立自己的 HTTP 用戶端，並在 `close()` 中將其關閉。
如果您將自己的用戶端作為 `baseHttpClient` 傳入，解析器會從中衍生出自己的用戶端，
保留其外掛程式，且絕不會關閉您的用戶端。

<!--- INCLUDE
import ai.koog.a2a.client.ExplicitAgentCardResolver
import ai.koog.a2a.client.UrlAgentCardResolver
import ai.koog.a2a.model.AgentCard

-->
```kotlin
suspend fun resolveCards(knownCard: AgentCard) {
    // 從 https://agent.example.com/.well-known/agent-card.json 擷取 card
    val wellKnownCard = UrlAgentCardResolver(baseUrl = "https://agent.example.com").use { it.resolve() }

    // 從其他路徑擷取 card
    val customPathCard = UrlAgentCardResolver(
        baseUrl = "https://agent.example.com",
        path = "/cards/recipes.json",
    ).use { it.resolve() }

    // 使用您已有的 card
    val explicitCard = ExplicitAgentCardResolver(knownCard).resolve()

    println(listOf(wellKnownCard, customPathCard, explicitCard).map { it.name })
}
```
<!--- KNIT example-agent-to-agent-client-01.kt -->

## 選擇介面 {id="select-an-interface"}

card 在 `supportedInterfaces` 中列出了存取該 agent 的方式。
每個 [`AgentInterface`](api:a2a-core::ai.koog.a2a.model.AgentInterface) 都有 URL、協定繫結、協定版本，以及可選的租戶。

用戶端會從此清單中選擇一個介面。
如 A2A 規格（[第 8.3.2 節](https://a2a-protocol.org/v1.0.1/specification/#832-client-protocol-selection)）所述，
card 會依照 agent 的偏好順序列出介面，因此您第一個可以使用的介面就是最佳介面。

如果介面的繫結具有 transport 且其協定版本為 1.x，則該介面為可用。
兩者皆需檢查：card 也可能列出 `0.3` 介面，伺服器會拒絕所有對該類介面的呼叫並傳回 `-32009` 錯誤。
`JSONRPC` 是 SDK 唯一具備 transport 的繫結。

將所選介面傳遞給 transport，以使 URL 與租戶保持在一起。

## 建立 transport 與用戶端 {id="create-the-transport-and-the-client"}

[`HttpJsonRpcClientTransport`](api:a2a-transport-client-jsonrpc-http::ai.koog.a2a.transport.client.jsonrpc.http.HttpJsonRpcClientTransport)
透過 HTTP 向該介面的 URL 傳送 JSON-RPC 請求。
一元操作為純 HTTP POST 請求，而串流操作則以 Server-Sent Events 讀取回應。
如果介面不是協定版本 1.x 的 JSON-RPC 介面，transport 將拋出 `IllegalArgumentException`。

<!--- INCLUDE
import ai.koog.a2a.client.A2AClient
import ai.koog.a2a.client.UrlAgentCardResolver
import ai.koog.a2a.model.TransportProtocol
import ai.koog.a2a.transport.client.jsonrpc.http.HttpJsonRpcClientTransport
import ai.koog.a2a.validation.hasMajorVersion

-->
```kotlin
suspend fun connect(baseUrl: String): A2AClient {
    val card = UrlAgentCardResolver(baseUrl).use { it.resolve() }
    val agentInterface = card.supportedInterfaces.firstOrNull {
        it.protocolBinding == TransportProtocol.JSONRPC && hasMajorVersion(it.protocolVersion, major = 1)
    } ?: error("The agent has no JSON-RPC interface of protocol version 1.x")

    return A2AClient(card, HttpJsonRpcClientTransport(agentInterface))
}
```
<!--- KNIT example-agent-to-agent-client-02.kt -->

用戶端會取得 transport 的所有權，因此關閉用戶端也會關閉 transport。
`A2AClient` 實作了 `AutoCloseable`：請在完成時使用 `use { }` 或呼叫 `close()`。

transport 及其底層的 HTTP 用戶端遵循以下規則：

* 若未提供 `baseHttpClient`，transport 會使用預設引擎建立自己的 Ktor HTTP 用戶端，
  並在關閉時一併關閉該引擎。
  在 JVM 上，classpath 中必須包含 Ktor 用戶端引擎。
* 若提供了 `baseHttpClient`，transport 會從中衍生出自己的用戶端，並保留其引擎、Proxy、身分驗證、預設請求、記錄與逾時設定。
  關閉 transport 絕不會關閉您的用戶端或其引擎：請在 A2A 用戶端關閉後自行關閉。
* transport 一律會停用 SSE 重新連線、在非 2xx 回應時判定失敗，並使用其自有的 JSON 配置序列化請求與回應，忽略您用戶端的 `ContentNegotiation`。
* 如果您的用戶端設定了 `HttpRequestRetry`，它也會套用至 transport，並可能重新傳送不具等冪性的 `SendMessage`。設定重試時請注意這一點。

## 租戶與協定版本 {id="tenant-and-protocol-version"}

依照 A2A 規格對用戶端的要求，transport 會將 `AgentInterface` 中的兩項內容套用至每個請求：

* **租戶 (Tenant)。**如果請求中未指定 `tenant` 或其為空白，transport 會將其設定為該介面的 `tenant`。如果在請求中設定了租戶，則以請求中的設定為準。
* **協定版本 (Protocol version)。**transport 會傳送帶有介面 `protocolVersion` 的 `A2A-Version` 標頭。伺服器會拒絕未包含受支援版本的請求，請參閱 [HTTP 傳輸](../server/transport.md#json-rpc-transport)。如果[呼叫上下文](#call-context)中已包含 `A2A-Version` 標頭，transport 則會保留該標頭。標頭名稱不區分大小寫。

<!--- INCLUDE
import ai.koog.a2a.client.A2AClient
import ai.koog.a2a.model.AgentCard
import ai.koog.a2a.model.AgentInterface
import ai.koog.a2a.model.Message
import ai.koog.a2a.model.SendMessageRequest
import ai.koog.a2a.model.TransportProtocol
import ai.koog.a2a.transport.client.jsonrpc.http.HttpJsonRpcClientTransport

-->
```kotlin
suspend fun sendWithTenant(card: AgentCard, message: Message) {
    // 通常您會從 card.supportedInterfaces 中挑選此介面
    val agentInterface = AgentInterface(
        url = "https://agent.example.com/a2a",
        protocolBinding = TransportProtocol.JSONRPC,
        protocolVersion = "1.0",
        tenant = "kitchen",
    )

    A2AClient(card, HttpJsonRpcClientTransport(agentInterface)).use { client ->
        // 以租戶 "kitchen" 和標頭 "A2A-Version: 1.0" 傳送
        client.sendMessage(SendMessageRequest(message))

        // 以請求的租戶為準：以租戶 "bakery" 傳送
        client.sendMessage(SendMessageRequest(message, tenant = "bakery"))
    }
}
```
<!--- KNIT example-agent-to-agent-client-03.kt -->

伺服器會決定租戶的具體意涵，請參閱[租戶](../server/storage.md#tenants)。

## 呼叫上下文 {id="call-context"}

用戶端的每個操作都可以接受可選的
[`ClientCallContext`](api:a2a-core::ai.koog.a2a.transport.ClientCallContext) 作為其最後一個引數。
它包含兩個部分：

* `headers` 是 transport 新增至請求的 HTTP 標頭，例如 `Authorization`。
* `state` 是一個以 `StateKey` 為鍵的自訂型別化值 Map。
  transport 不會傳送它。您在用戶端或 transport 子類別中的程式碼可以讀取它，
  例如用來選擇發起呼叫的使用者憑據。
  可透過 `getFromState` 或 `getFromStateOrNull` 讀取。

若要在單一位置為每個呼叫新增標頭，可以在 `A2AClient` 的子類別中覆寫 `prepareContext`。
每個操作在傳遞給 transport 之前都會先經過它。
transport 隨後會新增租戶與 `A2A-Version` 標頭，因此您無需在該處進行設定。

### 擴充功能 {id="extensions"}

用戶端不會管理 `A2A-Extensions` 標頭。
若要啟用擴充功能，請在每次呼叫時或在 `prepareContext` 中，將包含擴充功能 URI 的標頭新增至上下文。
如果 agent card 將某個擴充功能標記為必需，伺服器將拒絕未啟用該擴充功能的呼叫並傳回 `-32008` 錯誤，請參閱[擴充功能](../server/transport.md#extensions)。

以下用戶端會從呼叫狀態中讀取使用者資訊，並在每個呼叫中新增使用者標頭與擴充功能：

<!--- INCLUDE
import ai.koog.a2a.client.A2AClient
import ai.koog.a2a.consts.A2AHeaders
import ai.koog.a2a.model.AgentCard
import ai.koog.a2a.model.SendMessageRequest
import ai.koog.a2a.transport.ClientCallContext
import ai.koog.a2a.transport.ClientTransport
import ai.koog.a2a.transport.StateKey
import io.ktor.http.HttpHeaders

-->
```kotlin
data class User(val id: String)

object StateKeys {
    val USER = StateKey<User>("user")
}

class UserA2AClient(card: AgentCard, transport: ClientTransport) : A2AClient(card, transport) {
    override fun prepareContext(ctx: ClientCallContext): ClientCallContext {
        val user = ctx.getFromStateOrNull(StateKeys.USER) ?: return ctx

        return ctx.copy(
            headers = ctx.headers + mapOf(
                "X-User-Id" to listOf(user.id),
                A2AHeaders.A2A_EXTENSIONS to listOf("https://example.com/extensions/units/v1"),
            )
        )
    }
}

suspend fun callAsUser(client: UserA2AClient, request: SendMessageRequest, token: String) {
    val ctx = ClientCallContext(
        headers = mapOf(HttpHeaders.Authorization to listOf("Bearer $token")),
        state = mapOf(StateKeys.USER to User("42")),
    )

    client.sendMessage(request, ctx)
}
```
<!--- KNIT example-agent-to-agent-client-04.kt -->

## 逾時設定 {id="timeouts"}

transport 本身不會設定逾時：它會套用引擎以及您的 `baseHttpClient` 的逾時設定。

* 串流可能會長時間處於閒置狀態，例如當任務等待輸入時，
  或在 agent 傳送其第一個事件之前。
  部分引擎預設會中斷此類串流：OkHttp 會在讀取 10 秒後中斷，
  而 Apache5 則會在通訊端無活動 10 秒後中斷。
* 阻塞式的 `sendMessage` 所花費的時間可能與 agent 處理任務的時間一樣長。
  請使用 `returnImmediately` 或較長的請求逾時，請參閱[呼叫與串流](calls.md#send-a-message)。

請在您的 HTTP 用戶端上安裝 `HttpTimeout`，為串流設定無限通訊端逾時，
並為一元呼叫設定請求逾時。
Ktor 不會將請求逾時套用至 SSE 請求，因此它僅限制一元呼叫，您可以自行控制耗時較長的 `SendMessage` 的逾時。

<!--- INCLUDE
import ai.koog.a2a.client.A2AClient
import ai.koog.a2a.model.AgentCard
import ai.koog.a2a.model.AgentInterface
import ai.koog.a2a.transport.client.jsonrpc.http.HttpJsonRpcClientTransport
import io.ktor.client.HttpClient
import io.ktor.client.engine.cio.CIO
import io.ktor.client.plugins.HttpTimeout
import io.ktor.client.plugins.HttpTimeoutConfig

-->
```kotlin
suspend fun callWithTimeouts(card: AgentCard, agentInterface: AgentInterface) {
    HttpClient(CIO) {
        install(HttpTimeout) {
            socketTimeoutMillis = HttpTimeoutConfig.INFINITE_TIMEOUT_MS
            requestTimeoutMillis = 60_000
        }
    }.use { httpClient ->
        // 關閉 A2A 用戶端並不會關閉 httpClient：本區塊會進行關閉
        A2AClient(card, HttpJsonRpcClientTransport(agentInterface, httpClient)).use { client ->
            println(client.card.name)
        }
    }
}
```
<!--- KNIT example-agent-to-agent-client-05.kt -->

## 後續步驟 {id="whats-next"}

* 在[呼叫與串流](calls.md)中傳送訊息、串流結果並管理任務。
* 在[錯誤處理](../errors.md#how-the-client-reports-errors)中查看用戶端如何接收錯誤。
* 在 [A2A 與 Koog 整合](../a2a-koog-integration.md#call-a2a-agents-from-a-koog-agent)中了解如何從 Koog agent 呼叫 A2A agent。
* 如需完整的用戶端範例，請參閱
  [A2A 範例](https://github.com/JetBrains/koog/tree/develop/examples/simple-examples/src/main/kotlin/ai/koog/agents/example/a2a)。