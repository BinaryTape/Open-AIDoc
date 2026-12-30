---
status: beta
---

# HTTP 傳輸

--8<-- "versioning-snippets.md:beta"

[`A2AServer`](api:a2a-server::ai.koog.a2a.server.A2AServer) 本身對 HTTP 一無所知。
需要透過傳輸層將其連接至網路。
Koog 提供了基於 HTTP 的 JSON-RPC 傳輸，它由兩個部分組成：

* [`JsonRpcServerTransport`](api:a2a-transport-core-jsonrpc::ai.koog.a2a.transport.jsonrpc.JsonRpcServerTransport)
  負責剖析 JSON-RPC 請求、將其傳遞給伺服器，並將結果與錯誤轉換為 JSON-RPC 回應。
  它不依賴任何 HTTP 架構，因此您可以將其與任何伺服器架構搭配使用，
  請參閱[使用其他伺服器架構](#use-another-server-framework)。
* 來自 `a2a-transport-server-jsonrpc-http` 模組的 Ktor 路由 `a2aJsonRpcTransportRoute` 與 `a2aAgentCardRoute`
  可將傳輸層與 Agent Card 掛載至 Ktor 應用程式中。

有關相依性設定，請參閱 [A2A 伺服器](index.md#dependencies)。

## JSON-RPC 傳輸 {id="json-rpc-transport"}

從伺服器建立傳輸層：

<!--- INCLUDE
import ai.koog.a2a.model.AgentCapabilities
import ai.koog.a2a.model.AgentCard
import ai.koog.a2a.model.AgentInterface
import ai.koog.a2a.model.SendMessageRequest
import ai.koog.a2a.model.TransportProtocol
import ai.koog.a2a.server.A2AServer
import ai.koog.a2a.server.agent.AgentExecutor
import ai.koog.a2a.server.turn.RequestContext
import ai.koog.a2a.server.turn.TurnEventProcessor
import ai.koog.a2a.transport.jsonrpc.JsonRpcServerTransport

val a2aServer = A2AServer(
    agentExecutor = object : AgentExecutor {
        override suspend fun execute(context: RequestContext<SendMessageRequest>, eventProcessor: TurnEventProcessor) {}
    },
    agentCard = AgentCard(
        name = "Echo Agent",
        description = "An agent that repeats what you say",
        version = "1.0.0",
        supportedInterfaces = listOf(AgentInterface("http://localhost:8080/a2a", TransportProtocol.JSONRPC, "1.0")),
        capabilities = AgentCapabilities(streaming = true),
        defaultInputModes = listOf("text/plain"),
        defaultOutputModes = listOf("text/plain"),
        skills = emptyList(),
    ),
)

-->
```kotlin
val transport = JsonRpcServerTransport(a2aServer)
```
<!--- KNIT example-agent-to-agent-transport-01.kt -->

傳輸層在將每個請求傳遞給伺服器之前都會進行檢查：

* **請求封裝 (Request envelope)。** 請求必須是一個包含 `"jsonrpc": "2.0"`、字串型別的 `method`，
  以及字串或整數型別 `id` 的 JSON 物件。若內文不是合法的 JSON，會收到剖析錯誤 (`-32700`)；
  任何其他格式錯誤的請求都會收到無效請求錯誤 (`-32600`)。
  不支援缺少 `id` 的請求以及批次 (batch) 請求，因為每個 A2A 操作都必須傳回結果。
* **通訊協定版本。** 用戶端會在 `A2A-Version` 標頭中聲明其使用的 A2A 版本。
  系統只會讀取該標頭：JSON-RPC 繫結要求服務參數必須作為 HTTP 標頭傳送
  （[第 9.2 節](https://a2a-protocol.org/v1.0.1/specification/#92-service-parameter-transmission)），
  因此 `A2A-Version` 查詢參數會被忽略。
  傳輸層僅接受 `supportedVersions` 中列出的版本，預設為 `1.0`。
  版本的比較是依據其主要版本號 (major) 與次要版本號 (minor)。
  缺少該標頭的請求會依規範要求視為 `0.3` 版請求，
  因此會收到 `-32009`「不支援版本」錯誤。請參閱[錯誤處理](../errors.md)。
  此檢查會在解析方法名稱之前執行，因此帶有 0.3 方法名稱（例如 `message/send`）的 0.3 請求
  也會收到 `-32009` 錯誤，而不是「找不到方法」。如前一項所述，格式錯誤的請求
  無論其版本為何都會收到 `-32700` 或 `-32600`。
  請參閱[從 0.3 版遷移](../migration-from-v0_3.md#wire-compatibility)。

詳細資訊請參閱 [`JsonRpcServerTransport`](api:a2a-transport-core-jsonrpc::ai.koog.a2a.transport.jsonrpc.JsonRpcServerTransport)
API 參考。

!!! note

    將 `0.3` 新增至 `supportedVersions` 可以讓缺少該標頭的請求通過版本檢查，
    但這並不會讓 SDK 具備理解 0.3 通訊協定的能力。

## 使用其他伺服器架構 {id="use-another-server-framework"}

`JsonRpcServerTransport` 位於 `a2a-transport-core-jsonrpc` 模組中，該模組不依賴任何 HTTP 架構。
若要使用 Ktor 以外的架構（例如 Spring、Quarkus 或 Micronaut）來提供代理服務，
只需引入該模組的相依性，並撰寫一個將每個請求傳遞至傳輸層的端點：

```kotlin
dependencies {
    implementation("ai.koog:a2a-server:$koogVersion")
    implementation("ai.koog:a2a-transport-core-jsonrpc:$koogVersion")
    // 您的伺服器架構
}
```

<!--- CLEAR -->

傳輸層的 `handleRequest` 函式是進入點。
它已經完成了[傳輸層所負責](#json-rpc-transport)的所有工作：剖析並驗證請求、
檢查通訊協定版本、解析方法、呼叫伺服器，並將錯誤轉換為 JSON-RPC 錯誤回應。
您的端點只需要處理 HTTP 部分：

* **請求。** 讀取 `POST` 請求的原始內文，並將其作為 `requestRaw` 傳入。
  以不區分大小寫的名稱將請求標頭封裝在 `ServerCallContext` 中傳入，請參閱
  `withCaseInsensitiveNames`。
  上下文會自行讀取 `A2A-Version` 與 `A2A-Extensions` 標頭，因此請原樣傳遞所有標頭。
  若要在上下文中加入您自己的資料（例如通過驗證的使用者），請傳入 `customizeCallContext`，
  請參閱[呼叫上下文](#call-context)。
* **單次回應。** `respond` 會取得 JSON-RPC 回應，可能是結果或錯誤。
  將其以 `application/json` 格式傳送。Ktor 路由一律使用 `200` 狀態碼，因為
  JSON-RPC 錯誤屬於回應內文的一部分。
* **串流。** `respondStreaming` 會為 SendStreamingMessage 和 SubscribeToTask 取得 JSON-RPC 回應的 `Flow`。
  將每個回應作為單一 Server-Sent Event 傳送，內容類型為 `text/event-stream`。
  在 Lambda 內部或在並行執行的協同程式中收集 (collect) 此 Flow，因為 `handleRequest` 只有在串流結束後才會返回。
  當用戶端中斷連線時，取消收集作業，任務會在沒有串流的情況下繼續進行。

以下範例是一個 Spring WebFlux 控制器。
它自行寫入回應，以便在 JSON 回應與串流之間進行選擇：

<!--- INCLUDE
import ai.koog.a2a.serialization.A2AJson
import ai.koog.a2a.transport.ServerCallContext
import ai.koog.a2a.transport.jsonrpc.JsonRpcServerTransport
import ai.koog.a2a.transport.withCaseInsensitiveNames
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.reactor.asFlux
import kotlinx.coroutines.reactor.awaitSingleOrNull
import org.springframework.http.MediaType
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RestController
import org.springframework.web.server.ServerWebExchange
import reactor.core.publisher.Mono

-->
```kotlin
@RestController
class A2AController(private val transport: JsonRpcServerTransport) {

    @PostMapping("/a2a")
    suspend fun handle(@RequestBody body: String, exchange: ServerWebExchange) {
        val response = exchange.response
        fun bytes(text: String) = response.bufferFactory().wrap(text.encodeToByteArray())

        transport.handleRequest(
            requestRaw = body,
            ctx = ServerCallContext(headers = exchange.request.headers.withCaseInsensitiveNames()),
            respond = { jsonRpcResponse ->
                response.headers.contentType = MediaType.APPLICATION_JSON
                response.writeWith(Mono.just(bytes(A2AJson.encodeToString(jsonRpcResponse)))).awaitSingleOrNull()
            },
            respondStreaming = { jsonRpcResponses ->
                response.headers.contentType = MediaType.TEXT_EVENT_STREAM
                response.headers.cacheControl = "no-store"
                response.headers.add("X-Accel-Buffering", "no")

                // 每個回應對應一個已排清 (flushed) 的 SSE 事件；當串流結束或用戶端離開時呼叫返回
                val events = jsonRpcResponses.map { Mono.just(bytes("data: ${A2AJson.encodeToString(it)}\n\n")) }
                response.writeAndFlushWith(events.asFlux()).awaitSingleOrNull()
            },
        )
    }
}
```
<!--- KNIT example-agent-to-agent-transport-02.kt -->

將 `JsonRpcServerTransport` 作為 Bean 提供，就如同控制器的任何其他相依項一樣。
`suspend` 處理常式需要類別路徑中包含 `kotlinx-coroutines-reactor` 和 `kotlin-reflect`，
使用 Kotlin 的 Spring Boot WebFlux 應用程式通常已具備這些相依項。

Ktor 路由所做的工作比上述範例更多。如有需要，請複寫以下功能：

* **Agent Card。** 傳輸層不提供 Agent Card 服務。
  在 `GET` 路徑（理想情況下為 `/.well-known/agent-card.json`）上將該卡片以 JSON 形式提供，以便用戶端能夠找到該代理。
  `a2aAgentCardRoute` 會新增 `ETag`、`Cache-Control` 和 `Last-Modified` 標頭，並針對條件式請求回應 `304 Not Modified`，
  請參閱 [Agent Card 路由](#agent-card-route)。
* **SSE 標頭。** 對於串流，Ktor 路由還會設定 `Cache-Control: no-store`、`Connection: keep-alive`
  以及 `X-Accel-Buffering: no`，以防止反向代理（如 nginx）緩衝事件。
* **心跳 (Heartbeat)。** Ktor 路由可以每隔 `heartbeatPeriod` 寫入一行 SSE 註解 (`: heartbeat`)，
  以便釋放用戶端已離線的串流，請參閱 [SSE 心跳](#sse-heartbeat)。
  若沒有此機制，只有在任務結束或寫入失敗時才會釋放串流。

## 在 Ktor 中掛載傳輸層 {id="mount-the-transport-in-ktor"}

`a2aJsonRpcTransportRoute` 可將傳輸層掛載到 Ktor 應用程式的指定路徑。
該路由會在該單一路徑下處理所有 A2A 操作：
一般操作會收到 JSON 回應，而串流操作
（SendStreamingMessage 和 SubscribeToTask）則會收到 Server-Sent Events 串流，
其中每個事件都是一個 JSON-RPC 回應，請參閱[回應與串流](streaming.md)。
在串流開始前發生的錯誤仍會以一般 JSON 回應傳回。

該路由具有以下需求與參數：

* 應用程式中必須安裝 `SSE` 外掛程式。否則掛載路由將會失敗。
* 該路由不會安裝 `ContentNegotiation`，因此您可以將其掛載到已安裝該外掛程式的應用程式中。
* `heartbeatPeriod` 可在串流上啟用心跳機制，請參閱 [SSE 心跳](#sse-heartbeat)。
* `customizeCallContext` 可擴充每次呼叫的上下文，請參閱[呼叫上下文](#call-context)。

該路由不負責提供 Agent Card 服務，請使用 [`a2aAgentCardRoute`](#agent-card-route) 來處理。

### 掛載多個代理 {id="mount-several-agents"}

若要從單一應用程式提供多個代理服務，請為每個代理建立伺服器與傳輸層，
並將它們掛載到不同的路徑下：

<!--- INCLUDE
import ai.koog.a2a.model.AgentCapabilities
import ai.koog.a2a.model.AgentCard
import ai.koog.a2a.model.AgentInterface
import ai.koog.a2a.model.SendMessageRequest
import ai.koog.a2a.model.TransportProtocol
import ai.koog.a2a.server.A2AServer
import ai.koog.a2a.server.agent.AgentExecutor
import ai.koog.a2a.server.turn.RequestContext
import ai.koog.a2a.server.turn.TurnEventProcessor
import ai.koog.a2a.transport.jsonrpc.JsonRpcServerTransport
import ai.koog.a2a.transport.server.jsonrpc.http.a2aAgentCardRoute
import ai.koog.a2a.transport.server.jsonrpc.http.a2aJsonRpcTransportRoute
import io.ktor.server.application.install
import io.ktor.server.cio.CIO
import io.ktor.server.engine.embeddedServer
import io.ktor.server.routing.route
import io.ktor.server.routing.routing
import io.ktor.server.sse.SSE

class SilentAgentExecutor : AgentExecutor {
    override suspend fun execute(context: RequestContext<SendMessageRequest>, eventProcessor: TurnEventProcessor) {}
}

fun cardAt(path: String) = AgentCard(
    name = "Agent at $path",
    description = "An agent served at $path",
    version = "1.0.0",
    supportedInterfaces = listOf(AgentInterface("http://localhost:8080/a2a$path", TransportProtocol.JSONRPC, "1.0")),
    capabilities = AgentCapabilities(streaming = true),
    defaultInputModes = listOf("text/plain"),
    defaultOutputModes = listOf("text/plain"),
    skills = emptyList(),
)

val firstAgentCard = cardAt("/agent-1")
val secondAgentCard = cardAt("/agent-2")

-->
```kotlin
fun main() {
    val firstTransport = JsonRpcServerTransport(A2AServer(SilentAgentExecutor(), firstAgentCard)) // 第一個代理
    val secondTransport = JsonRpcServerTransport(A2AServer(SilentAgentExecutor(), secondAgentCard)) // 第二個代理

    embeddedServer(CIO, port = 8080) {
        install(SSE)

        // 其他配置...

        routing {
            // 其他路由...

            // 各代理的傳輸路由
            route("/a2a") {
                a2aJsonRpcTransportRoute("/agent-1", firstTransport)
                a2aJsonRpcTransportRoute("/agent-2", secondTransport)
            }

            // 各代理的 Agent Card 路由
            route("/agent-cards") {
                a2aAgentCardRoute("/agent-1", firstAgentCard)
                a2aAgentCardRoute("/agent-2", secondAgentCard)
            }
        }
    }.start(wait = true)
}
```
<!--- KNIT example-agent-to-agent-transport-03.kt -->

每個伺服器都有自己的存儲空間，因此代理之間不會共用任務。

## Agent Card 路由 {id="agent-card-route"}

`a2aAgentCardRoute` 可以在指定路徑上提供帶有 HTTP 快取標頭的 Agent Card 服務。
建議在知名路徑 `A2APaths.AGENT_CARD_WELL_KNOWN_PATH` (`/.well-known/agent-card.json`) 上提供該卡片，
以便用戶端能夠從其基底 URL 探索該代理。

該路由會在建立時對卡片進行一次序列化，因此快取驗證器一律與內文相符。
這也意味著該路由無法偵測後續對卡片的變更。
每個回應都會攜帶以下標頭：

* `ETag`：衍生自內文的弱 ETag (weak tag)。
* `Cache-Control: max-age=...`：用戶端可重複使用該卡片的時間。預設為一小時。
  該路由不會加入 `public`，因為路由可能處於身分驗證保護之後。
* `Last-Modified`：卡片最後變更的時間。預設為路由建立時的時間。

若請求帶有相符的 `If-None-Match` 標頭，或者在沒有該標頭的情況下，帶有不早於 `Last-Modified` 的 `If-Modified-Since` 標頭，
則會收到不帶內文的 `304 Not Modified` 回應。

以下範例將快取存活時間設定為十分鐘，並固定 `Last-Modified`，
使其在伺服器重新啟動後以及跨副本之間保持一致：

<!--- INCLUDE
import ai.koog.a2a.consts.A2APaths
import ai.koog.a2a.model.AgentCapabilities
import ai.koog.a2a.model.AgentCard
import ai.koog.a2a.model.AgentInterface
import ai.koog.a2a.model.TransportProtocol
import ai.koog.a2a.transport.server.jsonrpc.http.a2aAgentCardRoute
import io.ktor.server.application.Application
import io.ktor.server.routing.routing
import kotlin.time.Duration.Companion.minutes
import kotlin.time.Instant

val agentCard = AgentCard(
    name = "Echo Agent",
    description = "An agent that repeats what you say",
    version = "1.0.0",
    supportedInterfaces = listOf(AgentInterface("http://localhost:8080/a2a", TransportProtocol.JSONRPC, "1.0")),
    capabilities = AgentCapabilities(streaming = true),
    defaultInputModes = listOf("text/plain"),
    defaultOutputModes = listOf("text/plain"),
    skills = emptyList(),
)

-->
```kotlin
fun Application.agentCardModule() {
    routing {
        a2aAgentCardRoute(
            path = A2APaths.AGENT_CARD_WELL_KNOWN_PATH,
            agentCard = agentCard,
            cacheMaxAge = 10.minutes,
            lastModified = Instant.parse("2026-01-15T00:00:00Z"),
        )
    }
}
```
<!--- KNIT example-agent-to-agent-transport-04.kt -->

將 `cacheMaxAge` 傳入 `null` 可省略 `Cache-Control`，將 `lastModified` 傳入 `null` 可省略 `Last-Modified`。
負數的 `cacheMaxAge` 會擲出 `IllegalArgumentException`。

## 呼叫上下文 {id="call-context"}

每個請求都使用 [`ServerCallContext`](api:a2a-core::ai.koog.a2a.transport.ServerCallContext) 進行處理。
伺服器會將其傳遞給其存儲系統，而您的代理可從 `RequestContext.callContext` 讀取它。
它包含以下內容：

* `headers`：請求的 HTTP 標頭。可使用不區分大小寫的名稱進行查詢。
* `state`：自訂型別值的對應表 (Map)。預設為空。
  鍵為 `StateKey<T>` 物件，並由 `getFromState` 和 `getFromStateOrNull` 透過鍵讀取其值。
  若儲存值的型別與其鍵的型別不符，則會擲出 `IllegalStateException`。
* `requestedVersion`：來自 `A2A-Version` 標頭的 A2A 版本。
* `requestedExtensions`：用戶端啟用的擴充功能，請參閱[擴充功能](#extensions)。
* `tenant`：呼叫所屬的租戶，來自請求的 `tenant` 欄位。請參閱[租戶](storage.md#tenants)。

傳輸層會根據請求建構上下文，然後呼叫路由的 `customizeCallContext`。
可利用此函式將來自 HTTP 呼叫的資料放入 `state` 中，例如通過驗證的使用者。
該函式為掛起函式 (suspending function)，會針對每個通過版本與方法檢查的請求執行，
並以 Ktor 的 `ApplicationCall` 作為其接收者 (receiver)。
它所傳回的上下文將原樣傳遞給伺服器。

<!--- INCLUDE
import ai.koog.a2a.model.SendMessageRequest
import ai.koog.a2a.model.TextPart
import ai.koog.a2a.server.agent.AgentExecutor
import ai.koog.a2a.server.turn.RequestContext
import ai.koog.a2a.server.turn.TurnEventProcessor
import ai.koog.a2a.server.turn.agentMessage
import ai.koog.a2a.transport.StateKey
import ai.koog.a2a.transport.jsonrpc.JsonRpcServerTransport
import ai.koog.a2a.transport.server.jsonrpc.http.a2aJsonRpcTransportRoute
import io.ktor.server.application.Application
import io.ktor.server.application.install
import io.ktor.server.auth.Authentication
import io.ktor.server.auth.UserIdPrincipal
import io.ktor.server.auth.authenticate
import io.ktor.server.auth.basic
import io.ktor.server.auth.principal
import io.ktor.server.routing.routing
import io.ktor.server.sse.SSE

fun isValidUser(name: String, password: String): Boolean = name.isNotEmpty() && password.isNotEmpty()

-->
```kotlin
// 呼叫上下文中用於存放已驗證使用者的鍵
val UserKey = StateKey<String>("user")

fun Application.a2aModule(transport: JsonRpcServerTransport) {
    install(SSE)
    install(Authentication) { // 需要 io.ktor:ktor-server-auth
        basic("auth-basic") {
            validate { credentials ->
                // 對您的使用者存儲庫驗證憑據
                if (isValidUser(credentials.name, credentials.password)) UserIdPrincipal(credentials.name) else null
            }
        }
    }

    routing {
        authenticate("auth-basic") {
            a2aJsonRpcTransportRoute("/a2a", transport) { ctx ->
                // 將已驗證的使用者傳遞給伺服器與代理
                ctx.copy(state = ctx.state + (UserKey to principal<UserIdPrincipal>()!!.name))
            }
        }
    }
}

class GreetingAgentExecutor : AgentExecutor {
    override suspend fun execute(
        context: RequestContext<SendMessageRequest>,
        eventProcessor: TurnEventProcessor
    ) {
        // 在代理中讀取使用者
        val user = context.callContext.getFromStateOrNull(UserKey) ?: "stranger"

        eventProcessor.sendMessage(
            eventProcessor.agentMessage(listOf(TextPart("Hello, $user!")), taskId = null)
        )
    }
}
```
<!--- KNIT example-agent-to-agent-transport-05.kt -->

`customizeCallContext` 的一些細節：

* 它在傳輸層檢查版本、解析方法並從請求中設定 `tenant` 之後執行，
  因此對於被這些檢查拒絕的請求不會呼叫它。
  它可以修改 `tenant`，伺服器及其存儲將使用傳回上下文中的租戶。
* 其目的在於豐富上下文資訊，但它也可以透過擲出例外來拒絕請求。
  `A2AException` 會轉換為包含該例外錯誤碼與詳細資訊的 JSON-RPC 錯誤回應，
  任何其他例外則轉換為內部錯誤，且不會呼叫伺服器。
  此時串流請求將收到純 JSON 錯誤，而非串流。
* 請使用路由上的 Ktor 身分驗證來拒絕未通過驗證的請求（如上所示），
  並在 `checkRequest` 中授權各項操作。
  僅在無法建構上下文時才從 `customizeCallContext` 擲出例外。
  有關授權的完整範例，請參閱[安全性](security.md)。

## 擴充功能 {id="extensions"}

用戶端可透過 `A2A-Extensions` 標頭啟用其希望使用的擴充功能，
該標頭包含以逗號分隔的擴充功能 URI 清單。
傳輸層會將它們放入 `ServerCallContext.requestedExtensions` 中。

* 若卡片將某項擴充功能宣告為 `required`（必要），伺服器將拒絕未啟用該擴充功能的用戶端所發出的所有操作（GetExtendedAgentCard 除外），
  並回傳 `-32008`「需要擴充功能支援」錯誤，請參閱[錯誤處理](../errors.md)。
  您可以透過覆寫 `checkRequest` 來變更此檢查邏輯，請參閱[擴充 A2AServer](index.md#extending-a2aserver)。
* 選用擴充功能則由您的代理自行決定。
  代理可讀取 `requestedExtensions` 以確認用戶端啟用了哪些擴充功能：

<!--- INCLUDE
import ai.koog.a2a.model.SendMessageRequest
import ai.koog.a2a.server.agent.AgentExecutor
import ai.koog.a2a.server.turn.RequestContext
import ai.koog.a2a.server.turn.TurnEventProcessor

-->
```kotlin
const val UNITS_EXTENSION = "https://example.com/extensions/units/v1"

class RecipeAgentExecutor : AgentExecutor {
    override suspend fun execute(
        context: RequestContext<SendMessageRequest>,
        eventProcessor: TurnEventProcessor
    ) {
        val convertUnits = UNITS_EXTENSION in context.callContext.requestedExtensions
        // ...
        println("Convert units: $convertUnits")
    }
}
```
<!--- KNIT example-agent-to-agent-transport-06.kt -->

## SSE 心跳 {id="sse-heartbeat"}

伺服器通常只有在向串流用戶端寫入失敗時，才會察覺用戶端已經離線。
處於閒置狀態的串流（例如訂閱等待輸入的任務）
否則將一直維持連線，直到任務結束或伺服器停止。

若要釋放此類串流，請將 `heartbeatPeriod` 傳遞給 `a2aJsonRpcTransportRoute`。
伺服器將每隔一段時間寫入一行 SSE 註解 (`: heartbeat`)，以便在連線關閉後
釋放串流。較短的週期可實現更快的清理。
預設情況下，`heartbeatPeriod` 為 `null`，且不傳送心跳。

<!--- INCLUDE
import ai.koog.a2a.transport.jsonrpc.JsonRpcServerTransport
import ai.koog.a2a.transport.server.jsonrpc.http.a2aJsonRpcTransportRoute
import io.ktor.server.routing.Route
import kotlin.time.Duration.Companion.seconds

-->
```kotlin
fun Route.heartbeatRoute(transport: JsonRpcServerTransport) {
    a2aJsonRpcTransportRoute("/a2a", transport, heartbeatPeriod = 5.seconds)
}
```
<!--- KNIT example-agent-to-agent-transport-07.kt -->

心跳還能為依賴讀取逾時或無活動逾時的用戶端保持閒置串流的連線。
如果沒有心跳，保持靜默的串流可能會在用戶端發生逾時。

中斷偵測屬於盡力而為 (best-effort) 機制，且取決於引擎：它需要一次失敗的寫入，並需要耗費數個週期。
在 Netty 上搭配 Ktor 3.3.3 時，若用戶端在帶有未讀取資料的情況下關閉連線（TCP 重設），可能無法被偵測到，
此時該串流將隨任務結束或伺服器停止而終止。