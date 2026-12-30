---
status: beta
---

# 推送通知

--8<-- "versioning-snippets.md:beta"

不想保持流开启的客户端可以注册一个 **webhook**。
在客户端获得初始响应后，每当任务发生更改，服务器都会调用该 webhook。
本页介绍了如何启用推送通知、服务器如何管理 webhook 配置，以及当传递失败时会发生什么。
关于获取结果的其他方式，请参阅 [响应与流式传输](streaming.md)。

## 启用推送通知 {id="enable-push-notifications"}

只有满足以下所有条件时，推送通知才能正常工作。否则，每个推送通知操作以及带有内联配置的 SendMessage 请求都将失败，并返回“不支持推送通知”错误（`-32003`）。

* Agent card 声明了 `capabilities.pushNotifications = true`。
* `A2AServer` 拥有一个 `pushConfigStorage`，即用于存储配置的 [`PushNotificationConfigStorage`](api:a2a-server::ai.koog.a2a.server.notifications.PushNotificationConfigStorage)。
* `A2AServer` 拥有一个 `pushSender`，即用于调用 webhook 的 [`PushNotificationSender`](api:a2a-server::ai.koog.a2a.server.notifications.PushNotificationSender)。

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
// 名片必须声明该功能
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

// sender 拥有一个 HTTP 客户端：在服务器关闭后将其关闭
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

`InMemoryPushNotificationConfigStorage` 适用于开发和测试。
在生产环境中，请结合您的数据库实现 `PushNotificationConfigStorage`。
请参阅 [存储与租户](storage.md)。

## 管理配置 {id="manage-the-configs"}

推送通知配置包含 webhook 的 `url`，以及可选的 `id`、`token` 和身份验证（`authentication`）详情（方案和凭据），供发送器在调用 webhook 时使用。
客户端通过 CreateTaskPushNotificationConfig、GetTaskPushNotificationConfig、ListTaskPushNotificationConfigs 和 DeleteTaskPushNotificationConfig 操作来管理任务的配置。

* 配置属于现有任务。对于不存在或对调用方不可见任务，这些操作将失败并返回任务未找到错误。
* `url` 不能为空。
* 如果客户端未发送 `id`，服务器将使用自身的 `IdGenerator` 生成一个。保存包含任务已有 `id` 的配置将替换该配置。
* 服务器将配置的租户设置为本次调用的租户。

客户端还可以在 SendMessage 或 SendStreamingMessage 请求的 `configuration` 中注册配置，这是在任务存在之前注册配置的唯一方式：

* 服务器在智能体启动前保存配置。如果配置没有 `id`，则使用任务的 ID，因此再次发送相同的配置会将其替换。
* 如果回合（turn）未启动，则不会保存配置；如果回合未创建任务，服务器将删除该配置。

### 验证配置 {id="validate-the-configs"}

服务器不会检查 webhook 所在的位置。URL 是由客户端指定的，因此恶意客户端可能导致服务器调用内部地址（SSRF）。
重写 `A2AServer` 的 `validatePushNotificationConfig` 以拒绝不需要的配置，例如不在允许列表中的 webhook URL。
在服务器设置了任务 ID 和配置 ID 之后，该方法会对操作和内联配置均执行验证。
抛出 `A2AException`（如 `A2AInvalidParamsException`）来拒绝配置：请求随后将失败并返回该错误。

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

## 传递 {id="delivery"}

服务器会将其存储的每个任务事件推送到该任务的所有配置：包括智能体的状态与工件更新，以及服务器自身做出的更新（如失败或已取消状态）。
它不会推送 `Message` 回复、因任务已存在而被忽略的 `Task` 事件，也不会推送服务器添加到历史记录中的用户消息。

传递具有以下特性：

* **推送通知在后台发送。** 智能体和任务的流绝不会等待 webhook。
* **每个配置都有自己的队列。** 响应缓慢的 webhook 不会延迟该任务的其他 webhook。配置按事件存储的先后顺序接收其任务的事件。
* **当队列中轮到某个事件时，服务器才会读取任务的配置，** 而不是在存储该事件时读取。在回合进行期间创建的配置可能会收到在其之前存储的事件，而在最后一个事件之后被删除的配置可能仍会收到该事件。
* **如果存储未能可靠地写入某个事件，则不会针对该事件发送通知。**

### 慢速 Webhook {id="slow-webhooks"}

`A2AServer` 的 `pushDelivery` 参数决定了当 webhook 队列增长时应如何处理：

* `PushDeliveryConfig.Resync(capacity = 64)` 是默认设置。当某个配置的队列已容纳 `capacity` 个事件且新事件到达时，服务器将丢弃已排队的事件和新事件，转而发送当前任务。Webhook 可能会错过中间事件，但始终能获取任务的最新状态（包括终止状态）。跟在任务之后的事件可能会重复其已包含的状态。如果服务器无法读取任务，则不会发送任何内容替代。
* `PushDeliveryConfig.Unbounded` 永不丢弃事件，因此服务器内存会随着慢速 webhook 的积压而增长。

### 失败处理 {id="failures"}

如果发送器传递通知失败，它会抛出异常。服务器会记录该异常且不会重试：它会继续处理该配置的下一个事件。
如果您需要重试或记录失败，可以将发送器包装在另一个 `PushNotificationSender` 中。
正常关闭会等待挂起的通知处理完毕，请参阅 [关闭](shutdown.md)。

## 发送通知 {id="send-notifications"}

[`SimplePushNotificationSender`](api:a2a-server::ai.koog.a2a.server.notifications.SimplePushNotificationSender) 会通过对配置的 URL 发起 HTTP `POST` 请求来发送每条通知：

* 请求体是表示为 `StreamResponse` 的事件，例如 `{"task": {...}}`。内容类型为 `application/json`，这与规范推荐的 `application/a2a+json` 有所不同，因为接收方通常只接受前者。
* 如果配置包含带有凭据的 `authentication`，发送器会设置请求头 `Authorization: <scheme> <credentials>`。
* 如果配置包含 `token`，发送器会在 `X-A2A-Notification-Token` 请求头中发送它。这是 Python A2A SDK 的约定，并非规范的一部分。
* 请求受 `timeout` 限制，默认值为 15 秒。当 HTTP 状态码为 300 或更高、发生超时或连接错误时，请求将失败并抛出异常。

发送器不会验证 URL。请参阅[验证配置](#validate-the-configs)。

发送器默认创建并拥有一个 HTTP 客户端，并在 `close()` 中将其关闭。
如果您传入自己的 `baseHttpClient`，发送器将从中派生出自己的客户端，并且绝不会关闭您的客户端。
派生的客户端保留了原客户端的所有插件和默认设置（例如默认标头和身份验证），并将它们应用于由远程客户端选择 URL 的 webhook 请求。
因此，请传入专用客户端，而不是带有您凭据的客户端。

### 编写自定义发送器 {id="write-your-own-sender"}

实现 `PushNotificationSender` 可以更改请求或添加重试机制。
在 `send` 中请遵循以下规则：

* 通知未能传递时抛出异常。
* 限制 `send` 执行的时间，因为同一配置的后续通知会等待它完成，正常关闭也是如此。
* 允许传播 `CancellationException`：服务器在停止时会取消正在运行的 `send`。

以下发送器会在传递失败时重试：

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

        // 最后一次尝试会将失败抛给服务器，由服务器记录日志
        delegate.send(config, event)
    }
}
```
<!--- KNIT example-agent-to-agent-push-notifications-03.kt -->