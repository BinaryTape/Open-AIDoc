---
status: beta
---

# A2A 服务器

--8<-- "versioning-snippets.md:beta"

A2A 服务器通过 A2A 协议公开您的智能体。
它接收来自 A2A 客户端的请求，运行您的智能体逻辑，跟踪智能体正在处理的任务，
并将结果以流式方式返回。
它实现了 [A2A 协议规范](https://a2a-protocol.org/v1.0.1/specification/) 1.0 版。

如需先尝试最小化服务器，请参阅[快速入门指南](../getting-started.md)。

## 依赖项 {id="dependencies"}

A2A 依赖项**未**包含在 `koog-agents` 中。要使用 A2A 服务器，请将以下依赖项添加到您的 `build.gradle.kts` 中：

```kotlin
dependencies {
    // A2A 服务器及其内存存储
    implementation("ai.koog:a2a-server:$koogVersion")

    // HTTP JSON-RPC 传输与 Ktor 路由
    // (要使用其他服务器框架，请改为依赖 a2a-transport-core-jsonrpc)
    implementation("ai.koog:a2a-transport-server-jsonrpc-http:$koogVersion")

    // Ktor 服务器引擎（选择适合您需求的引擎）以及用于流式传输的 Server-Sent Events
    implementation("io.ktor:ktor-server-cio:$ktorVersion")
    implementation("io.ktor:ktor-server-sse:$ktorVersion")
}
```

<!--- CLEAR -->

## 服务器工作原理 {id="how-the-server-works"}

服务器将传输层与您的智能体逻辑连接起来：

```mermaid
flowchart LR
    Client["A2A 客户端"] --> Transport["服务器传输"]
    Transport --> Server["A2AServer"]
    Server -->|"每条消息对应一个轮次"| Executor["AgentExecutor"]
    Executor -->|"事件"| Processor["TurnEventProcessor"]
    Processor --> Storage[("TaskStorage")]
    Processor --> Streams["任务流"]
    Processor --> Push["推送通知"]
```

<!--- CLEAR -->

* **服务器传输**接收来自客户端的请求，将其传递给服务器，
  并将响应发送回去。Koog 提供了 JSON-RPC 传输，您可以通过 Ktor 路由或其他框架在 HTTP 上提供服务。请参阅 [HTTP 传输](transport.md)。
* [`A2AServer`](api:a2a-server::ai.koog.a2a.server.A2AServer) 验证每个请求并实现
  A2A 操作：发送消息、读取、列出和取消任务、订阅任务以及管理推送通知配置。
* 启动或继续任务的消息会启动一个**轮次 (turn)**：
  服务器调用一次您的 [`AgentExecutor`](api:a2a-server::ai.koog.a2a.server.agent.AgentExecutor)。
  服务器会逐个运行任务的轮次。
  请参阅 [Agent 执行器](agent-executor.md)。
* 执行器通过 [`TurnEventProcessor`](api:a2a-server::ai.koog.a2a.server.turn.TurnEventProcessor) 发送事件。
  处理器检查这些事件，将其保存在任务存储中，
  并将其分发给关注该任务的每个客户端。

## 完整的服务器配置 {id="complete-server-setup"}

以下示例从头开始运行一个 A2A 服务器。执行器创建一个任务，执行一秒钟的工作，
然后完成该任务。

<!--- INCLUDE
import ai.koog.a2a.consts.A2APaths
import ai.koog.a2a.model.AgentCapabilities
import ai.koog.a2a.model.AgentCard
import ai.koog.a2a.model.AgentInterface
import ai.koog.a2a.model.AgentSkill
import ai.koog.a2a.model.SendMessageRequest
import ai.koog.a2a.model.TaskState
import ai.koog.a2a.model.TextPart
import ai.koog.a2a.model.TransportProtocol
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
import kotlinx.coroutines.delay

-->
```kotlin
fun main() {
    // 1. 使用智能体逻辑创建 Agent 执行器
    val agentExecutor = object : AgentExecutor {
        override suspend fun execute(
            context: RequestContext<SendMessageRequest>,
            eventProcessor: TurnEventProcessor
        ) {
            // 创建任务；服务器将用户消息添加到其历史记录中
            eventProcessor.sendTask(TaskState.TASK_STATE_WORKING)

            // 模拟一些工作
            delay(1000)

            // 通过回复完成任务
            eventProcessor.sendStatusUpdate(
                TaskState.TASK_STATE_COMPLETED,
                eventProcessor.agentMessage(listOf(TextPart("Task completed successfully!"))),
            )
        }
    }

    // 2. 使用 Agent 卡片描述智能体
    val agentCard = AgentCard(
        name = "Worker Agent",
        description = "An agent that completes a task after some work",
        version = "1.0.0",
        supportedInterfaces = listOf(
            AgentInterface(
                url = "http://localhost:8080/a2a",
                protocolBinding = TransportProtocol.JSONRPC,
                protocolVersion = "1.0",
            )
        ),
        capabilities = AgentCapabilities(streaming = true),
        defaultInputModes = listOf("text/plain"),
        defaultOutputModes = listOf("text/plain"),
        skills = listOf(
            AgentSkill(
                id = "work",
                name = "Work",
                description = "Completes a task",
                tags = listOf("work"),
            )
        ),
    )

    // 3. 创建 A2A 服务器（或其扩展版本）
    val a2aServer = A2AServer(agentExecutor, agentCard)

    // 4. 在服务器上创建 JSON-RPC 传输
    val transport = JsonRpcServerTransport(a2aServer)

    // 5. 使用 Ktor 提供传输和 Agent 卡片服务
    embeddedServer(CIO, port = 8080) {
        install(SSE) // 流式传输支持所必需

        routing {
            a2aJsonRpcTransportRoute("/a2a", transport)
            a2aAgentCardRoute(A2APaths.AGENT_CARD_WELL_KNOWN_PATH, agentCard)
        }
    }.start(wait = true)
}
```
<!--- KNIT example-agent-to-agent-server-01.kt -->

要在现有 Ktor 应用程序中提供智能体服务，请将相同的路由挂载到其 `routing` 代码块中。

Ktor 并非必需。`JsonRpcServerTransport` 不依赖于任何 HTTP 框架，
因此您可以使用其他框架（例如 Spring）来提供智能体服务，
请参阅[使用其他服务器框架](transport.md#use-another-server-framework)。

!!! note

    `A2AServer` 不会对请求进行身份验证或授权。在将智能体公开给不受信任的客户端之前，
    请按照[安全性](security.md)中所述添加身份验证和授权。

## 服务器参数 {id="server-parameters"}

除必需的 `agentExecutor` 和 `agentCard` 外，`A2AServer` 还包含以下可选形参：

| 形参 | 默认值 | 用途 |
|-----------------------|-----------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `agentCardExtended` | `null` | 适用于索取该卡片的客户端的扩展 Agent 卡片。请参阅[扩展 Agent 卡片](#extended-agent-card)。 |
| `taskStorage` | `InMemoryTaskStorage()` | 服务器存储任务、其历史记录和构件的位置。内存存储适用于开发和测试。请参阅[存储与租户](storage.md)。 |
| `pushConfigStorage` | `null` | 推送通知配置的存储。仅当它与 `pushSender` 均已设置且卡片声明了 `pushNotifications` 时，推送通知才会生效。请参阅[推送通知](push-notifications.md)。 |
| `pushSender` | `null` | 发送推送通知，例如 `SimplePushNotificationSender`。请参阅[推送通知](push-notifications.md#send-notifications)。 |
| `pushDelivery` | `PushDeliveryConfig.Resync()` | 当 Webhook 处理落后时，推送通知排队的方式。请参阅[慢速 Webhook](push-notifications.md#slow-webhooks)。 |
| `streamDelivery` | `StreamDeliveryConfig.Evict()` | 当流的客户端读取事件不够快时服务器的处理方式。请参阅[慢速客户端](streaming.md#slow-clients)。 |
| `idGenerator` | `UuidIdGenerator` | 生成服务器创建的任务、上下文、推送通知配置和消息的 ID。默认生成随机 UUID。请参阅[任务存储](storage.md#task-storage)。 |
| `coroutineScope` | `CoroutineScope(SupervisorJob())` | 轮次、智能体作业和事件处理的作用域。失败的智能体不会取消它。 |
| `loadReferencedTasks` | `false` | 服务器是否在轮次开始前读取消息中 `referenceTaskIds` 所列出的任务，并将其作为 `RequestContext.referencedTasks` 传递。 |

有关每个形参的完整契约，请参阅 [`A2AServer`](api:a2a-server::ai.koog.a2a.server.A2AServer) API 参考。

## Agent 卡片 {id="agent-card"}

Agent 卡片是一个向客户端描述您的智能体的 JSON 文档。
客户端通常从已知路径 `/.well-known/agent-card.json` 获取它，
您可以通过 `a2aAgentCardRoute` 路由提供该服务。请参阅 [Agent 卡片路由](transport.md#agent-card-route)。

[`AgentCard`](api:a2a-core::ai.koog.a2a.model.AgentCard) 包含以下主要字段：

| 字段 | 用途 |
|------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------|
| `name`、`description`、`version` | 智能体的标识。版本格式由您决定。 |
| `supportedInterfaces` | 在何处以及如何访问智能体。每个条目都有 `url`、`protocolBinding`、`protocolVersion` 以及可选的 `tenant`。首选第一个条目。 |
| `capabilities` | 智能体的可选功能：`streaming`、`pushNotifications`、`extendedAgentCard` 和 `extensions`。 |
| `securitySchemes`、`securityRequirements` | 客户端的身份验证方式。请参见下方的示例。 |
| `defaultInputModes`、`defaultOutputModes` | 智能体默认接受和生成的 MIME 类型。 |
| `skills` | 智能体可以执行的操作。每个技能都有 `id`、`name`、`description` 和 `tags`。 |
| `provider`、`iconUrl`、`documentationUrl` | 关于提供商和智能体的可选信息。 |

以下卡片声明了针对协议版本 1.0 的 JSON-RPC 接口（限定了租户范围）、流式传输支持、必需的扩展以及 Bearer 令牌身份验证：

<!--- INCLUDE
import ai.koog.a2a.model.AgentCapabilities
import ai.koog.a2a.model.AgentCard
import ai.koog.a2a.model.AgentExtension
import ai.koog.a2a.model.AgentInterface
import ai.koog.a2a.model.AgentProvider
import ai.koog.a2a.model.AgentSkill
import ai.koog.a2a.model.HTTPAuthSecurityScheme
import ai.koog.a2a.model.SecurityRequirement
import ai.koog.a2a.model.StringList
import ai.koog.a2a.model.TransportProtocol

-->
```kotlin
val agentCard = AgentCard(
    // 标识
    name = "Recipe Assistant",
    description = "An agent that gives cooking advice and generates recipes",
    version = "2.1.0",

    // 如何访问智能体
    supportedInterfaces = listOf(
        AgentInterface(
            url = "https://api.example.com/a2a",
            protocolBinding = TransportProtocol.JSONRPC,
            protocolVersion = "1.0",
            tenant = "kitchen", // 可选：客户端在每个请求的 `tenant` 字段中发送它
        )
    ),

    // 可选功能
    capabilities = AgentCapabilities(
        streaming = true,
        pushNotifications = false,
        extendedAgentCard = false,
        extensions = listOf(
            AgentExtension(
                uri = "https://example.com/extensions/units/v1",
                description = "Converts the units of the recipes",
                required = true,
            )
        ),
    ),

    // 内容类型
    defaultInputModes = listOf("text/plain", "image/jpeg"),
    defaultOutputModes = listOf("text/plain", "application/json"),

    // 身份验证：方案的键是需求所引用的名称
    securitySchemes = mapOf(
        "bearer" to HTTPAuthSecurityScheme(
            scheme = "Bearer",
            bearerFormat = "JWT",
            description = "JWT token authentication",
        )
    ),
    securityRequirements = listOf(
        SecurityRequirement(schemes = mapOf("bearer" to StringList(listOf("read", "write"))))
    ),

    // 技能
    skills = listOf(
        AgentSkill(
            id = "recipe-generation",
            name = "Recipe generation",
            description = "Generates recipes from ingredients and dietary restrictions",
            tags = listOf("cooking", "recipes"),
            examples = listOf("Create a vegan pasta recipe with mushrooms"),
        )
    ),

    // 品牌信息
    iconUrl = "https://example.com/agent-icon.png",
    documentationUrl = "https://docs.example.com/recipe-agent",
    provider = AgentProvider(organization = "CookingAI Inc.", url = "https://cookingai.com"),
)
```
<!--- KNIT example-agent-to-agent-server-02.kt -->

传递给 `A2AServer` 的卡片不仅用于描述，因为服务器会强制执行其声明的内容：

* 如果 `capabilities.streaming` 不为 `true`，服务器将拒绝 SendStreamingMessage 和 SubscribeToTask 请求，并返回不受支持的操作错误。请参阅[响应与流式传输](streaming.md)。
* 推送通知仅在 `capabilities.pushNotifications` 为 `true` 且服务器同时配置了推送通知配置存储和发送器时才有效。
* 扩展卡片请求仅在 `capabilities.extendedAgentCard` 为 `true` 时有效。
* 服务器会拒绝未激活卡片标记为 `required` 的全部扩展的请求。
  请参阅[扩展](transport.md#extensions)。

请确保向客户端提供的卡片与传递给 `A2AServer` 的卡片一致。
`securitySchemes` 和 `securityRequirements` 字段仅向客户端说明身份验证方式，
服务器本身不会强制执行它们。请参阅[安全性](security.md)。

### 扩展 Agent 卡片 {id="extended-agent-card"}

智能体可以向经过身份验证的客户端提供更详细的卡片，例如提供不对公众开放的附加技能。
要启用此功能，请在卡片中将 `capabilities.extendedAgentCard` 设置为 `true`，并将扩展卡片作为 `agentCardExtended` 传递给服务器。
客户端随后即可通过 GetExtendedAgentCard 操作获取它。

<!--- INCLUDE
import ai.koog.a2a.model.AgentCapabilities
import ai.koog.a2a.model.AgentCard
import ai.koog.a2a.model.AgentInterface
import ai.koog.a2a.model.AgentSkill
import ai.koog.a2a.model.SendMessageRequest
import ai.koog.a2a.model.TransportProtocol
import ai.koog.a2a.server.A2AServer
import ai.koog.a2a.server.agent.AgentExecutor
import ai.koog.a2a.server.turn.RequestContext
import ai.koog.a2a.server.turn.TurnEventProcessor

val agentExecutor = object : AgentExecutor {
    override suspend fun execute(context: RequestContext<SendMessageRequest>, eventProcessor: TurnEventProcessor) {}
}

val agentCard = AgentCard(
    name = "Recipe Assistant",
    description = "An agent that gives cooking advice and generates recipes",
    version = "2.1.0",
    supportedInterfaces = listOf(AgentInterface("http://localhost:8080/a2a", TransportProtocol.JSONRPC, "1.0")),
    capabilities = AgentCapabilities(streaming = true),
    defaultInputModes = listOf("text/plain"),
    defaultOutputModes = listOf("text/plain"),
    skills = listOf(AgentSkill("recipes", "Recipes", "Generates recipes", listOf("cooking"))),
)

-->
```kotlin
// 客户端发现的卡片会声明存在扩展卡片
val publicCard = agentCard.copy(
    capabilities = agentCard.capabilities.copy(extendedAgentCard = true)
)

val extendedCard = publicCard.copy(
    skills = publicCard.skills + AgentSkill(
        id = "meal-planning",
        name = "Meal planning",
        description = "Plans the meals of a week for subscribed users",
        tags = listOf("cooking", "planning"),
    )
)

val a2aServer = A2AServer(
    agentExecutor = agentExecutor,
    agentCard = publicCard,
    agentCardExtended = extendedCard,
)
```
<!--- KNIT example-agent-to-agent-server-03.kt -->

服务器在以下情况下会使 GetExtendedAgentCard 失败：

* 卡片未声明 `extendedAgentCard`：请求作为不受支持的操作失败。
* 卡片声明了该项，但未设置 `agentCardExtended`：请求失败，并出现“extended agent card not configured”错误。

默认情况下，服务器会将扩展卡片返回给所有可以调用该服务器的客户端。
要将其限制为仅允许经过身份验证的客户端，请在 `checkRequest` 中对 `GetExtendedAgentCard` 进行授权，
请参阅[安全性](security.md#authorize-the-operations)。
与其他操作不同，GetExtendedAgentCard 不需要卡片标记为必需的扩展，
以便客户端可以从扩展卡片中获知需要激活哪些扩展。

## 扩展 A2AServer {id="extending-a2aserver"}

`A2AServer` 是一个 `open` 类，您可以在两个层面上对其进行自定义：

* [钩子 (Hook)](#hooks)是 `protected open` 成员，用于多个操作共享的行为。
* [协议方法](#protocol-methods)：`A2AServer` 实现的每个操作也都是 `open` 的，
  因此您可以自定义单个操作。

### 钩子 (Hook) {id="hooks"}

用于停止服务器的钩子和两个公共 `open` 方法包括：

| 成员 | 用途 |
|-------------------------------------------------------------------------------|---------------------------------------------------------------------------------------------------------------------------------------------|
| `checkRequest(method, ctx)` | 在每个操作之前运行。用于对请求进行授权，请参阅[安全性](security.md)。默认实现会检查必需的扩展，因此请调用 `super` 以保留检查。 |
| `failureMessage(taskId, contextId, error)` | 构建服务器标记为失败的任务的状态消息。请参阅[失败](agent-executor.md#failures)。 |
| `validatePushNotificationConfig(config, ctx)` | 拒绝不需要的推送通知配置，例如不在允许列表中的 Webhook URL。请参阅[验证配置](push-notifications.md#validate-the-configs)。 |
| `shutdown(gracePeriod)` 和 `cancel(cause)` | 停止服务器。重写时必须调用 `super`，因为只有 `super` 会停止轮次并停止接收请求。请参阅[关机/停机](shutdown.md)。 |

<!--- INCLUDE
import ai.koog.a2a.model.AgentCard
import ai.koog.a2a.server.A2AServer
import ai.koog.a2a.server.agent.AgentExecutor
import ai.koog.a2a.transport.A2AMethod
import ai.koog.a2a.transport.ServerCallContext
import kotlin.time.Duration

-->
```kotlin
class MyA2AServer(
    agentExecutor: AgentExecutor,
    agentCard: AgentCard,
) : A2AServer(agentExecutor, agentCard) {
    override suspend fun checkRequest(method: A2AMethod, ctx: ServerCallContext) {
        super.checkRequest(method, ctx) // 保留必需的扩展检查

        // 针对每个操作的自定义检查，例如授权
    }

    override suspend fun shutdown(gracePeriod: Duration) {
        super.shutdown(gracePeriod) // 必需：停止轮次并停止接收请求

        // 释放您自己的资源
    }
}
```
<!--- KNIT example-agent-to-agent-server-04.kt -->

### 协议方法 {id="protocol-methods"}

`A2AServer` 实现了 `RequestHandler` 接口的所有方法，传输层会针对每个请求调用这些方法，
并且每个方法都是 `open` 的：

| 方法 | 操作 |
|--------------------------------------------------------------------------------|---------------------------------------------|
| `onSendMessage(request, ctx)` 和 `onSendMessageStreaming(request, ctx)` | SendMessage 与 SendStreamingMessage |
| `onGetTask(request, ctx)`、`onListTasks(request, ctx)` | GetTask 与 ListTasks |
| `onCancelTask(request, ctx)` | CancelTask |
| `onSubscribeToTask(request, ctx)` | SubscribeToTask |
| `onCreateTaskPushNotificationConfig`、`onGetTaskPushNotificationConfig`、`onListTaskPushNotificationConfigs`、`onDeleteTaskPushNotificationConfig` | 推送通知配置操作 |
| `onGetExtendedAgentCard(request, ctx)` | GetExtendedAgentCard |

重写某个方法即可仅自定义该操作，例如仅对某些操作要求用户身份验证，
或仅针对某些操作向调用上下文添加数据。

#### 钩子与方法对比 {id="hook-or-method"}

* 对于适用于每个操作的规则，请使用 `checkRequest`。
  它仅接收操作 (`A2AMethod`) 和调用上下文，不接收请求对象本身，
  因此可以根据方法和上下文状态做出判断。
* 当仅有部分操作需要自定义、
  需要请求对象本身，或者希望在服务器使用调用上下文之前更改特定操作的调用上下文时，
  请重写对应的方法。

#### 重写时必须遵守的规则 {id="what-an-override-must-keep"}

[`A2AServer`](api:a2a-server::ai.koog.a2a.server.A2AServer) API 参考的“Extending”部分总结了以下规则：

* **调用 `super`。**
  `super` 中的服务器代码会检查服务器是否未关闭、调用 `checkRequest`、验证请求、
  管理任务的轮次，并通过存储利用调用上下文读写调用的数据。
  如果重写未调用 `super`，则上述行为均不会执行：您的重写将完全替换该操作，
  包括 `checkRequest` 中的授权逻辑。
* **将修改后的调用上下文传递给 `super`。**
  `ServerCallContext` 是不可变的，因此请使用 `copy(state = ctx.state + (key to value))` 派生新上下文，
  其中 `key` 是 `StateKey`，请参阅[调用上下文](transport.md#call-context)。
  传递给 `super` 的上下文将对 `checkRequest`、存储以及智能体 (`RequestContext.callContext`) 可见。
  除非刻意为之，否则请勿修改 `tenant`：服务器及其存储会根据其限定数据的作用域。
* **位于 `super` 之前的代码优先执行。**
  它会在关机检查和 `checkRequest` 之前运行。
* **使用 A2A 异常拒绝请求。**
  传输层会将 `A2AException` 转换为其错误代码进行响应。
  缺少用户时使用 `A2AUnauthenticatedException`，用户无权调用该操作时使用 `A2APermissionDeniedException`，
  请参阅[安全性](security.md#authentication-errors)和[错误](../errors.md)。
* **流式方法返回冷 `Flow`。**
  `onSendMessageStreaming` 和 `onSubscribeToTask` 不是 `suspend` 函数，在传输层收集该 Flow 之前不会运行任何内容。
  从调用抛出的错误，或者在第一个事件之前导致 Flow 失败的错误，都会转换为普通错误响应而不是流。
  若要在流开始前执行挂起代码，请自行构建 Flow：
  `flow { /* 您的挂起代码 */; emitAll(super.onSubscribeToTask(request, ctx)) }`。
* **`onSendMessage` 不会调用 `onSendMessageStreaming`。**
  这两种方法仅共享服务器的内部代码，因此若要自定义两种发送消息的方式，请同时重写两者。

以下示例仅对 `onCancelTask` 要求经过身份验证的用户，并向两种 SendMessage 方法的调用上下文中添加一个值，
以便智能体可以读取该值。
用户来源于路由放入上下文中的状态，请参阅[安全性](security.md#pass-the-user-to-the-server)。

<!--- INCLUDE
import ai.koog.a2a.exceptions.A2AUnauthenticatedException
import ai.koog.a2a.model.AgentCard
import ai.koog.a2a.model.CancelTaskRequest
import ai.koog.a2a.model.Event
import ai.koog.a2a.model.ResponseEvent
import ai.koog.a2a.model.SendMessageRequest
import ai.koog.a2a.model.Task
import ai.koog.a2a.model.TextPart
import ai.koog.a2a.server.A2AServer
import ai.koog.a2a.server.agent.AgentExecutor
import ai.koog.a2a.server.turn.RequestContext
import ai.koog.a2a.server.turn.TurnEventProcessor
import ai.koog.a2a.server.turn.agentMessage
import ai.koog.a2a.transport.ServerCallContext
import ai.koog.a2a.transport.StateKey
import kotlinx.coroutines.flow.Flow

data class AuthenticatedUser(val id: String)

val UserKey = StateKey<AuthenticatedUser>("authenticated_user")

fun planOf(user: AuthenticatedUser?): String = if (user == null) "free" else "pro"

-->
```kotlin
// 呼叫者的方案，服务器将其添加到供智能体使用的调用上下文中
val PlanKey = StateKey<String>("plan")

class PlanA2AServer(
    agentExecutor: AgentExecutor,
    agentCard: AgentCard,
) : A2AServer(agentExecutor, agentCard) {
    // 只有取消任务才需要用户身份验证，其他操作保持开放
    override suspend fun onCancelTask(request: CancelTaskRequest, ctx: ServerCallContext): Task {
        if (ctx.getFromStateOrNull(UserKey) == null) {
            throw A2AUnauthenticatedException("Authentication required to cancel a task")
        }
        return super.onCancelTask(request, ctx) // 保留验证、轮次管理以及存储作用域
    }

    // 两种发送消息的方式都会在其调用上下文中获取方案
    override suspend fun onSendMessage(request: SendMessageRequest, ctx: ServerCallContext): ResponseEvent =
        super.onSendMessage(request, ctx.withPlan())

    override fun onSendMessageStreaming(request: SendMessageRequest, ctx: ServerCallContext): Flow<Event> =
        super.onSendMessageStreaming(request, ctx.withPlan())

    private fun ServerCallContext.withPlan(): ServerCallContext =
        copy(state = state + (PlanKey to planOf(getFromStateOrNull(UserKey))))
}

class PlanAwareAgentExecutor : AgentExecutor {
    override suspend fun execute(
        context: RequestContext<SendMessageRequest>,
        eventProcessor: TurnEventProcessor
    ) {
        // 读取服务器添加的值
        val plan = context.callContext.getFromState(PlanKey)

        eventProcessor.sendMessage(
            eventProcessor.agentMessage(listOf(TextPart("Your plan: $plan")), taskId = null)
        )
    }
}
```
<!--- KNIT example-agent-to-agent-server-05.kt -->

## 下一步 {id="whats-next"}

* 在 [HTTP 传输](transport.md)中将服务器挂载到 Ktor 并配置路由。
* 在 [Agent 执行器](agent-executor.md)中实现智能体的逻辑。
* 参阅[安全性](security.md)保护服务器，并通过[关机/停机](shutdown.md)优雅地停止服务器。
* 在 [A2A 与 Koog 集成](../a2a-koog-integration.md)中通过 A2A 提供 Koog 智能体服务。
* 在[错误](../errors.md)中查看客户端收到的错误代码。
* 使用 [A2A 客户端](../client/index.md)调用您的服务器。