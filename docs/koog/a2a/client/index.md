---
status: beta
---

# A2A 客户端

--8<-- "versioning-snippets.md:beta"

A2A 客户端向 A2A 服务器发送请求。
本页介绍如何将客户端连接到智能体 (agent)：如何查找 agent card、选择接口、创建传输 (transport)，以及配置租户、请求头与超时。
要发送消息并管理任务，请参阅[调用与流式传输](calls.md)。
有关最小可用客户端的信息，请参阅[快速入门](../getting-started.md#call-the-agent-from-a-client)。

## 依赖项 {id="dependencies"}

`koog-agents` 中**不**包含 A2A 依赖项。请将以下内容添加到你的 `build.gradle.kts` 中：

```kotlin
dependencies {
    // A2A 客户端与 agent card 解析器
    implementation("ai.koog:a2a-client:$koogVersion")

    // HTTP JSON-RPC 传输
    implementation("ai.koog:a2a-transport-client-jsonrpc-http:$koogVersion")

    // Ktor 客户端引擎（选择符合你需求的引擎）
    implementation("io.ktor:ktor-client-cio:$ktorVersion")
}
```

<!--- CLEAR -->

## 客户端的构建方式 {id="how-the-client-is-built"}

[`A2AClient`](api:a2a-client::ai.koog.a2a.client.A2AClient) 绑定到一个 agent card 和一个传输：

* **agent card** 用于描述智能体。当你调用智能体不支持的操作时，客户端会通过读取其能力来实现尽早失败，而无需在发送请求之后才发现。请参阅[功能检查](calls.md#capability-checks)。
* **传输 (transport)** 用于发送请求。它知道智能体的 URL、租户及其协议版本，这些信息取自卡片中的 `AgentInterface`。

要创建客户端：

1. 使用 `AgentCardResolver` 解析 agent card。
2. 从卡片中选择你要使用的接口。
3. 为该接口创建传输。
4. 根据卡片和传输创建 `A2AClient`。

客户端在创建后不可变。
若要使用其他卡片（例如经过身份验证的用户的扩展卡片），请创建另一个客户端。

## 解析 agent card {id="resolve-the-agent-card"}

[`AgentCardResolver`](api:a2a-client::ai.koog.a2a.client.AgentCardResolver) 用于获取 agent card。
SDK 提供了两种解析器：

* `UrlAgentCardResolver` 通过 HTTP 从 `baseUrl` + `path` 下载卡片。
  默认路径为 `/.well-known/agent-card.json`。
  它接受采用 snake_case 字段名称的卡片，并会拒绝同时包含两种拼写方式的同名字段的卡片。
  任何失败（如网络错误、非 2xx 状态码或格式错误的卡片）都会以 `A2AClientException` 形式抛出。
* `ExplicitAgentCardResolver` 返回你传入的卡片。当你已经拥有卡片时（例如来自配置文件），可以使用它。

你也可以自行实现 `AgentCardResolver`，以其他方式获取卡片。

`UrlAgentCardResolver` 实现了 `AutoCloseable`。
它会创建自己的 HTTP 客户端，并在 `close()` 中将其关闭。
如果你将自己的客户端作为 `baseHttpClient` 传入，解析器会基于它派生出自己的客户端并保留其插件，且绝不会关闭你的客户端。

<!--- INCLUDE
import ai.koog.a2a.client.ExplicitAgentCardResolver
import ai.koog.a2a.client.UrlAgentCardResolver
import ai.koog.a2a.model.AgentCard

-->
```kotlin
suspend fun resolveCards(knownCard: AgentCard) {
    // 从 https://agent.example.com/.well-known/agent-card.json 获取卡片
    val wellKnownCard = UrlAgentCardResolver(baseUrl = "https://agent.example.com").use { it.resolve() }

    // 从另一个路径获取卡片
    val customPathCard = UrlAgentCardResolver(
        baseUrl = "https://agent.example.com",
        path = "/cards/recipes.json",
    ).use { it.resolve() }

    // 使用已有的卡片
    val explicitCard = ExplicitAgentCardResolver(knownCard).resolve()

    println(listOf(wellKnownCard, customPathCard, explicitCard).map { it.name })
}
```
<!--- KNIT example-agent-to-agent-client-01.kt -->

## 选择接口 {id="select-an-interface"}

卡片在 `supportedInterfaces` 中列出了访问智能体的方式。
每个 [`AgentInterface`](api:a2a-core::ai.koog.a2a.model.AgentInterface) 都包含一个 URL、协议绑定、协议版本，以及可选的租户。

客户端会从该列表中选择一个接口。
正如 A2A 规范（[第 8.3.2 节](https://a2a-protocol.org/v1.0.1/specification/#832-client-protocol-selection)）所述，卡片按智能体的偏好顺序列出接口，因此你能够使用的第一个接口就是最佳接口。

如果某个接口的绑定拥有可用的传输且其协议版本为 1.x，则该接口可用。
两项均需检查：卡片也可能会列出 `0.3` 接口，服务器会以错误码 `-32009` 拒绝对此类接口的每次调用。
`JSONRPC` 是 SDK 目前唯一为其提供了传输实现的绑定方式。

将所选接口传递给传输，以便 URL 和租户保持关联。

## 创建传输与客户端 {id="create-the-transport-and-the-client"}

[`HttpJsonRpcClientTransport`](api:a2a-transport-client-jsonrpc-http::ai.koog.a2a.transport.client.jsonrpc.http.HttpJsonRpcClientTransport) 通过 HTTP 向接口的 URL 发送 JSON-RPC 请求。
一元操作是普通的 HTTP POST 请求，而流式操作则将响应作为 Server-Sent Events 读取。
如果该接口不是协议版本为 1.x 的 JSON-RPC 接口，传输将抛出 `IllegalArgumentException`。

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

客户端拥有传输的所有权，因此关闭客户端也会关闭传输。
`A2AClient` 实现了 `AutoCloseable`：完成后请使用 `use { }` 或调用 `close()`。

传输及其底层的 HTTP 客户端遵循以下规则：

* 在没有 `baseHttpClient` 的情况下，传输会使用默认引擎创建自己的 Ktor HTTP 客户端，并在关闭时将其连同引擎一起关闭。
  在 JVM 上，类路径 (classpath) 中必须包含 Ktor 客户端引擎。
* 在提供 `baseHttpClient` 的情况下，传输会基于它派生出自己的客户端，并保留其引擎、代理、身份验证、默认请求、日志记录和超时设置。
  关闭传输绝不会关闭你的客户端或其引擎：请在 A2A 客户端关闭后自行关闭它。
* 传输始终禁用 SSE 重新连接，在遇到非 2xx 响应时失败，并使用自身的 JSON 配置序列化请求和响应，忽略你客户端的 `ContentNegotiation`。
* 如果你的客户端配置了 `HttpRequestRetry`，它也会应用于传输，并可能重发非幂等的 `SendMessage`。在配置重试时请务必牢记这一点。

## 租户与协议版本 {id="tenant-and-protocol-version"}

按照 A2A 规范对客户端的要求，传输会将 `AgentInterface` 中的两项内容应用于每个请求：

* **租户 (Tenant)。** 如果请求没有 `tenant` 或为空白，传输会将其设置为接口的 `tenant`。如果在请求上明确设置了租户，则以请求上的设置为准。
* **协议版本 (Protocol version)。** 传输会发送带有接口 `protocolVersion` 的 `A2A-Version` 请求头。服务器会拒绝不带受支持版本的请求，请参阅 [HTTP 传输](../server/transport.md#json-rpc-transport)。如果[调用上下文](#call-context)中已包含 `A2A-Version` 请求头，传输将保留该请求头。请求头名称不区分大小写。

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
    // 通常你会从 card.supportedInterfaces 中选取该接口
    val agentInterface = AgentInterface(
        url = "https://agent.example.com/a2a",
        protocolBinding = TransportProtocol.JSONRPC,
        protocolVersion = "1.0",
        tenant = "kitchen",
    )

    A2AClient(card, HttpJsonRpcClientTransport(agentInterface)).use { client ->
        // 发送时附带租户 "kitchen" 和请求头 "A2A-Version: 1.0"
        client.sendMessage(SendMessageRequest(message))

        // 以请求中的租户为准：发送时附带租户 "bakery"
        client.sendMessage(SendMessageRequest(message, tenant = "bakery"))
    }
}
```
<!--- KNIT example-agent-to-agent-client-03.kt -->

租户的具体含义由服务器决定，请参阅[租户](../server/storage.md#tenants)。

## 调用上下文 {id="call-context"}

客户端的每个操作都接受一个可选的 [`ClientCallContext`](api:a2a-core::ai.koog.a2a.transport.ClientCallContext) 作为其最后一个实参。
它由两部分组成：

* `headers` 是传输添加到请求中的 HTTP 请求头，例如 `Authorization`。
* `state` 是自定义类型化值的映射，以 `StateKey` 为键。
  传输不会发送它。客户端或传输子类中的代码可以读取它，例如根据发起调用的用户选择对应的凭据。
  可通过 `getFromState` 或 `getFromStateOrNull` 读取。

若要在一处为每次调用添加请求头，可以在 `A2AClient` 的子类中重写 `prepareContext`。
每个操作在到达传输之前，都会将其上下文传入该方法。
传输会在之后添加租户和 `A2A-Version` 请求头，因此你无需在此处设置它们。

### 扩展 {id="extensions"}

客户端不管理 `A2A-Extensions` 请求头。
要激活扩展，请在每次调用时或在 `prepareContext` 中，将包含扩展 URI 的请求头添加到上下文中。
如果 agent card 将某个扩展标记为必需，服务器将以 `-32008` 错误拒绝未激活该扩展的调用，请参阅[扩展](../server/transport.md#extensions)。

以下客户端从调用状态中读取用户，并为每次调用添加用户请求头和扩展：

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

## 超时 {id="timeouts"}

传输本身不设置任何超时：此时适用引擎以及你的 `baseHttpClient` 的超时设置。

* 流可能会长时间处于空闲状态，例如在任务等待输入时，或在智能体发送其第一个事件之前。
  某些引擎默认会中断此类流：OkHttp 在读取 10 秒后中断，Apache5 在套接字处于非活动状态 10 秒后中断。
* 阻塞式 `sendMessage` 的耗时可能与智能体处理任务的时间相同。
  请使用 `returnImmediately` 或较长的请求超时，请参阅[调用与流式传输](calls.md#send-a-message)。

在 HTTP 客户端上安装 `HttpTimeout`，为流设置无限套接字超时，并为一元调用设置请求超时。
Ktor 不会对 SSE 请求应用请求超时，因此它仅限制一元调用，由你自行控制长时间 `SendMessage` 的超时。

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
        // 关闭 A2A 客户端不会关闭 httpClient：此代码块会负责关闭
        A2AClient(card, HttpJsonRpcClientTransport(agentInterface, httpClient)).use { client ->
            println(client.card.name)
        }
    }
}
```
<!--- KNIT example-agent-to-agent-client-05.kt -->

## 后续步骤 {id="whats-next"}

* 在[调用与流式传输](calls.md)中了解如何发送消息、流式传输结果以及管理任务。
* 在[错误](../errors.md#how-the-client-reports-errors)中查看客户端如何获取错误。
* 在 [A2A 与 Koog 集成](../a2a-koog-integration.md#call-a2a-agents-from-a-koog-agent)中了解如何从 Koog 智能体调用 A2A 智能体。
* 如需完整的客户端示例，请参阅 [A2A 示例](https://github.com/JetBrains/koog/tree/develop/examples/simple-examples/src/main/kotlin/ai/koog/agents/example/a2a)。