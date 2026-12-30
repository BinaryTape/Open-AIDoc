---
status: beta
---

# HTTP 传输

--8<-- "versioning-snippets.md:beta"

[`A2AServer`](api:a2a-server::ai.koog.a2a.server.A2AServer) 对 HTTP 一无所知。
传输将其连接到网络。
Koog 提供了基于 HTTP 的 JSON-RPC 传输，它由两部分组成：

* [`JsonRpcServerTransport`](api:a2a-transport-core-jsonrpc::ai.koog.a2a.transport.jsonrpc.JsonRpcServerTransport)
  解析 JSON-RPC 请求，将其传递给服务器，并将结果与错误转换为 JSON-RPC 响应。
  它不依赖于任何 HTTP 框架，因此你可以将其与任何服务器框架一起使用，
  请参阅[使用其他服务器框架](#use-another-server-framework)。
* 来自 `a2a-transport-server-jsonrpc-http` 模块的 Ktor 路由 `a2aJsonRpcTransportRoute` 和 `a2aAgentCardRoute`
  将传输和智能体卡片挂载到 Ktor 应用程序中。

有关依赖项，请参阅 [A2A 服务器](index.md#dependencies)。

## JSON-RPC 传输 {id="json-rpc-transport"}

通过服务器创建传输：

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

传输在将每个请求传递给服务器之前都会对其进行检查：

* **请求信封。** 请求必须是一个包含 `"jsonrpc": "2.0"`、字符串类型的 `method` 以及字符串或整数类型的 `id` 的 JSON 对象。非有效 JSON 的请求体将收到解析错误 (`-32700`)，
  任何其他格式错误的请求将收到无效请求错误 (`-32600`)。
  不支持没有 `id` 的请求和批处理，因为每个 A2A 操作都会返回结果。
* **协议版本。** 客户端在 `A2A-Version` 头中声明其使用的 A2A 版本。
  仅读取请求头：JSON-RPC 绑定要求将服务参数作为 HTTP 头发送
  （[第 9.2 节](https://a2a-protocol.org/v1.0.1/specification/#92-service-parameter-transmission)），
  因此 `A2A-Version` 查询参数会被忽略。
  传输仅接受 `supportedVersions` 中的版本，默认情况下为 `1.0`。
  版本通过其主版本号和次版本号进行比较。
  根据规范要求，没有该请求头的请求将被视为 `0.3` 版本请求，
  因此会收到 `-32009`“版本不受支持”错误。请参阅[错误](../errors.md)。
  该检查在解析方法名称之前运行，因此带有 0.3 方法名称（例如 `message/send`）的 0.3 请求
  也会收到 `-32009` 错误，而不是“未找到方法”。如前一项所述，格式错误的请求
  无论其版本为何，都会收到 `-32700` 或 `-32600`。
  请参阅[从 0.3 迁移](../migration-from-v0_3.md#wire-compatibility)。

有关详细信息，请参阅 [`JsonRpcServerTransport`](api:a2a-transport-core-jsonrpc::ai.koog.a2a.transport.jsonrpc.JsonRpcServerTransport)
API 参考。

!!! note

    将 `0.3` 添加到 `supportedVersions` 可以让没有该请求头的请求通过版本检查，
    但并不能让 SDK 理解 0.3 协议。

## 使用其他服务器框架 {id="use-another-server-framework"}

`JsonRpcServerTransport` 位于 `a2a-transport-core-jsonrpc` 模块中，该模块不依赖于任何 HTTP 框架。
要使用 Ktor 以外的框架（例如 Spring、Quarkus 或 Micronaut）提供智能体服务，
请依赖该模块并编写一个将每个请求传递给传输的端点：

```kotlin
dependencies {
    implementation("ai.koog:a2a-server:$koogVersion")
    implementation("ai.koog:a2a-transport-core-jsonrpc:$koogVersion")
    // 你的服务器框架
}
```

<!--- CLEAR -->

传输的 `handleRequest` 函数是入口点。
它已经完成了[传输所做的](#json-rpc-transport)所有工作：解析和验证请求、
检查协议版本、解析方法、调用服务器并将错误转换为 JSON-RPC 错误响应。
你的端点只需处理 HTTP 部分：

* **请求。** 读取 `POST` 请求的原始请求体并将其作为 `requestRaw` 传递。
  在 `ServerCallContext` 中传递请求头，名称不区分大小写，请参阅
  `withCaseInsensitiveNames`。
  上下文会自动读取 `A2A-Version` 和 `A2A-Extensions` 头，因此请按原样传递所有标头。
  若要将自己的数据添加到上下文中（例如经过身份验证的用户），请传递 `customizeCallContext`，
  请参阅[调用上下文](#call-context)。
* **单次响应。** `respond` 接收 JSON-RPC 响应，响应可能是结果或错误。
  将其作为 `application/json` 发送。Ktor 路由始终使用 `200` 状态码，因为
  JSON-RPC 错误是响应体的一部分。
* **流。** `respondStreaming` 会获取用于 SendStreamingMessage 和 SubscribeToTask 的 JSON-RPC 响应的 `Flow`。
  将每个响应作为一个内容类型为 `text/event-stream` 的 Server-Sent Event 发送。
  在 lambda 内部或在并发运行的协程中收集该流，因为 `handleRequest` 仅在流结束后才会返回。
  当客户端断开连接时，取消收集，任务将在没有流的情况下继续执行。

以下示例是一个 Spring WebFlux 控制器。
它自己写入响应，以便在 JSON 响应和流之间进行选择：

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

                // 每个响应对应一个刷新输出的 SSE 事件；调用在流结束或客户端离开时返回
                val events = jsonRpcResponses.map { Mono.just(bytes("data: ${A2AJson.encodeToString(it)}\n\n")) }
                response.writeAndFlushWith(events.asFlux()).awaitSingleOrNull()
            },
        )
    }
}
```
<!--- KNIT example-agent-to-agent-transport-02.kt -->

将 `JsonRpcServerTransport` 作为 Bean 提供，就像控制器的任何其他依赖项一样。
`suspend` 处理程序需要在类路径中包含 `kotlinx-coroutines-reactor` 和 `kotlin-reflect`，
带有 Kotlin 的 Spring Boot WebFlux 应用程序通常已包含这些内容。

Ktor 路由完成的工作比上面的示例更多。如有需要，你可以自行实现以下内容：

* **智能体卡片。** 传输本身不提供智能体卡片服务。
  在 `GET` 路径上（最好在 `/.well-known/agent-card.json`）将卡片作为 JSON 提供，以便客户端可以发现该智能体。
  `a2aAgentCardRoute` 会添加 `ETag`、`Cache-Control` 和 `Last-Modified` 头，并针对条件请求返回 `304 Not Modified`，
  请参阅[智能体卡片路由](#agent-card-route)。
* **SSE 请求头。** 对于流，Ktor 路由还会设置 `Cache-Control: no-store`、`Connection: keep-alive`
  和 `X-Accel-Buffering: no`，从而阻止 nginx 等反向代理对事件进行缓冲。
* **心跳。** Ktor 路由可以在每个 `heartbeatPeriod` 写入一个 SSE 注释行（`: heartbeat`），
  以便释放客户端已离开的流，请参阅 [SSE 心跳](#sse-heartbeat)。
  如果没有它，只有在任务结束或写入失败时，流才会被释放。

## 在 Ktor 中挂载传输 {id="mount-the-transport-in-ktor"}

`a2aJsonRpcTransportRoute` 将传输挂载到 Ktor 应用程序的某个路径上。
该路由在该单一路径上处理所有 A2A 操作：
常规操作获得 JSON 响应，而流式操作
（SendStreamingMessage 和 SubscribeToTask）获得 Server-Sent Events 流，
其中每个事件都是一个 JSON-RPC 响应，请参阅[响应与流式传输](streaming.md)。
在流开始之前发生的错误仍然作为常规 JSON 响应返回。

该路由具有以下要求和形参：

* 必须在应用程序中安装 `SSE` 插件。否则，挂载路由将失败。
* 该路由不会安装 `ContentNegotiation`，因此你可以将其挂载到已安装该插件的应用程序中。
* `heartbeatPeriod` 在流上启用心跳，请参阅 [SSE 心跳](#sse-heartbeat)。
* `customizeCallContext` 丰富每次调用的上下文，请参阅[调用上下文](#call-context)。

该路由不提供智能体卡片服务，请为其使用 [`a2aAgentCardRoute`](#agent-card-route)。

### 挂载多个智能体 {id="mount-several-agents"}

要从一个应用程序提供多个智能体服务，请为每个智能体创建服务器和传输，
并将它们挂载到不同的路径下：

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
    val firstTransport = JsonRpcServerTransport(A2AServer(SilentAgentExecutor(), firstAgentCard)) // 第一个智能体
    val secondTransport = JsonRpcServerTransport(A2AServer(SilentAgentExecutor(), secondAgentCard)) // 第二个智能体

    embeddedServer(CIO, port = 8080) {
        install(SSE)

        // 其他配置...

        routing {
            // 其他路由...

            // 智能体的传输路由
            route("/a2a") {
                a2aJsonRpcTransportRoute("/agent-1", firstTransport)
                a2aJsonRpcTransportRoute("/agent-2", secondTransport)
            }

            // 智能体的智能体卡片路由
            route("/agent-cards") {
                a2aAgentCardRoute("/agent-1", firstAgentCard)
                a2aAgentCardRoute("/agent-2", secondAgentCard)
            }
        }
    }.start(wait = true)
}
```
<!--- KNIT example-agent-to-agent-transport-03.kt -->

每个服务器都有自己的存储，因此智能体之间不会共享任务。

## 智能体卡片路由 {id="agent-card-route"}

`a2aAgentCardRoute` 在带有 HTTP 缓存标头的路径上提供智能体卡片。
建议在已知路径 `A2APaths.AGENT_CARD_WELL_KNOWN_PATH`（`/.well-known/agent-card.json`）提供该卡片，
以便客户端可以从其基本 URL 发现该智能体。

路由在创建时对卡片进行一次序列化，因此缓存验证器始终与响应体匹配。
这也意味着路由无法感知卡片后续的更改。
每个响应都会携带以下标头：

* `ETag`：从响应体派生的弱验证标记。
* `Cache-Control: max-age=...`：客户端可以复用卡片的时长。默认情况下为一小时。
  该路由不会添加 `public`，因为路由可能位于身份验证之后。
* `Last-Modified`：卡片最后更改的时间。默认情况下为创建路由的时间。

包含匹配的 `If-None-Match` 标头的请求，或者在没有该标头的情况下包含不早于 `Last-Modified` 的 `If-Modified-Since` 标头的请求，
将收到不带主体的 `304 Not Modified` 响应。

以下示例将缓存生存时间设置为 10 分钟，并固定 `Last-Modified`，
以便在重启后和跨服务器副本时保持相同：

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

将 `cacheMaxAge` 传入 `null` 可省略 `Cache-Control`，将 `lastModified` 传入 `null` 可省略 `Last-Modified`。
传入负数的 `cacheMaxAge` 会抛出 `IllegalArgumentException`。

## 调用上下文 {id="call-context"}

每个请求都会使用 [`ServerCallContext`](api:a2a-core::ai.koog.a2a.transport.ServerCallContext) 进行处理。
服务器将其传递给其存储，你的智能体可以从 `RequestContext.callContext` 中读取它。
它包含以下内容：

* `headers`：请求的 HTTP 标头。使用不区分大小写的名称查找它们。
* `state`：包含你自定义的类型化值的映射。默认情况下为空。
  键是 `StateKey<T>` 对象，`getFromState` 和 `getFromStateOrNull` 按键读取值。
  如果存储的值的类型与其键的类型不匹配，它们将抛出 `IllegalStateException`。
* `requestedVersion`：来自 `A2A-Version` 头的 A2A 版本。
* `requestedExtensions`：客户端激活的扩展，请参阅[扩展](#extensions)。
* `tenant`：调用的租户，来自请求的 `tenant` 字段。请参阅[租户](storage.md#tenants)。

传输从请求构建上下文，然后调用路由的 `customizeCallContext`。
使用它可以将来自 HTTP 调用的数据放入 `state` 中，例如经过身份验证的用户。
该函数是挂起函数，针对通过了版本和方法检查的每个请求运行，
并以 Ktor 的 `ApplicationCall` 作为其接收者。
它返回的上下文将按原样传递给服务器。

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
// 调用上下文中经过身份验证的用户的键
val UserKey = StateKey<String>("user")

fun Application.a2aModule(transport: JsonRpcServerTransport) {
    install(SSE)
    install(Authentication) { // 需要 io.ktor:ktor-server-auth
        basic("auth-basic") {
            validate { credentials ->
                // 针对你的用户存储检查凭据
                if (isValidUser(credentials.name, credentials.password)) UserIdPrincipal(credentials.name) else null
            }
        }
    }

    routing {
        authenticate("auth-basic") {
            a2aJsonRpcTransportRoute("/a2a", transport) { ctx ->
                // 将经过身份验证的用户传递给服务器和智能体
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
        // 在智能体中读取用户
        val user = context.callContext.getFromStateOrNull(UserKey) ?: "stranger"

        eventProcessor.sendMessage(
            eventProcessor.agentMessage(listOf(TextPart("Hello, $user!")), taskId = null)
        )
    }
}
```
<!--- KNIT example-agent-to-agent-transport-05.kt -->

关于 `customizeCallContext` 的一些细节：

* 它在传输检查完版本、解析完方法并从请求中设置完 `tenant` 之后运行，
  因此对于被这些检查拒绝的请求不会调用它。
  它可以更改 `tenant`，服务器及其存储将使用返回的上下文中的租户。
* 它旨在丰富上下文，但也可以通过抛出异常来拒绝请求。
  `A2AException` 会被作为包含该异常的代码和详细信息的 JSON-RPC 错误返回，
  任何其他异常均作为内部错误返回，并且不会调用服务器。
  流式请求随后会收到纯 JSON 错误，而不是流。
* 建议如上所示在路由上使用 Ktor 身份验证来拒绝未经身份验证的请求，
  并在 `checkRequest` 中对操作进行授权。
  仅当无法构建上下文时，才从 `customizeCallContext` 中抛出异常。
  有关授权的完整示例，请参阅[安全性](security.md)。

## 扩展 {id="extensions"}

客户端通过 `A2A-Extensions` 头激活要使用的扩展，
该标头包含以逗号分隔的扩展 URI 列表。
传输将它们放入 `ServerCallContext.requestedExtensions` 中。

* 如果卡片将某个扩展声明为 `required`，服务器将拒绝未激活该扩展的客户端执行除 GetExtendedAgentCard 之外的所有操作，
  并返回 `-32008`“需要扩展支持”错误，请参阅[错误](../errors.md)。
  你可以通过重写 `checkRequest` 来更改此检查，请参阅[扩展 A2AServer](index.md#extending-a2aserver)。
* 可选扩展由你的智能体自行决定处理。
  智能体读取 `requestedExtensions` 以找出客户端激活了哪些扩展：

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

只有在向流式客户端写入失败时，服务器才会注意到客户端已离开。
处于空闲状态的流（例如订阅了等待输入的任务）
否则将一直保持，直到任务结束或服务器停止。

为了释放此类流，请向 `a2aJsonRpcTransportRoute` 传递 `heartbeatPeriod`。
随后服务器会在每个周期写入一个 SSE 注释行（`: heartbeat`），以便在连接关闭后
释放流。周期越短，清理越快。
默认情况下，`heartbeatPeriod` 为 `null`，不发送心跳。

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

心跳还可以为依赖读取或非活动超时的客户端保持空闲流的活跃状态。
如果没有心跳，保持静默的流可能会在客户端超时。

断开连接检测属于尽力而为（best-effort），并取决于底层引擎：它需要一次失败的写入，并且需要几个周期。
在 Netty 上使用 Ktor 3.3.3 时，可能无法检测到带有未读数据关闭连接（TCP 重置）的客户端，
因此其流将随任务结束或在服务器停止时结束。