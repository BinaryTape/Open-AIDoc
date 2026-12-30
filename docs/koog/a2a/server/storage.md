---
status: beta
---

# 存储与租户

--8<-- "versioning-snippets.md:beta"

A2A 服务器将其数据保存在可插拔的存储中。`a2a-server` 模块提供了用于开发和测试的内存中实现。对于生产环境，请在您的数据库之上实现这些存储接口。

| 存储                                                                                                              | `A2AServer` 形参      | 默认值                  | 存储内容                                                                            |
|-------------------------------------------------------------------------------------------------------------------|-----------------------|-------------------------|-------------------------------------------------------------------------------------|
| [`TaskStorage`](api:a2a-server::ai.koog.a2a.server.tasks.TaskStorage)                                             | `taskStorage`         | `InMemoryTaskStorage()` | 包含其状态、历史记录和工件的任务。                                                  |
| [`PushNotificationConfigStorage`](api:a2a-server::ai.koog.a2a.server.notifications.PushNotificationConfigStorage) | `pushConfigStorage`   | `null`                  | 推送通知的 Webhook 配置。请参阅[推送通知](push-notifications.md)。                  |
| [`MessageStorage`](api:a2a-server::ai.koog.a2a.server.messages.MessageStorage)                                    | 无                    | 无                      | Agent 的对话记忆。服务器不会使用它：请参阅[对话记忆](agent-executor.md#conversation-memory)。 |

当进程停止时，内存中存储的所有内容都会丢失。
当服务器关闭时，任务会保留其最后存储的状态：服务器不会将它们移动到终止状态，并且在重启后也不会恢复其 Agent。
请参阅[关闭](shutdown.md)。

## 任务存储 {id="task-storage"}

服务器将 Agent 发送的每个事件写入 `TaskStorage`，并为客户端的操作读取任务。其约定位于 [`TaskStorage`](api:a2a-server::ai.koog.a2a.server.tasks.TaskStorage) API 参考中。主要要点如下：

* **单个任务的写入是串行化的。**
  服务器在任务的锁保护下，一次仅为一个任务调用一次 `update` 和 `appendHistory`。
  带有写入调用上下文的读取会返回该写入。
  针对其他任务的读取和操作与写入并发运行，因此存储必须支持并发安全。
* **缓慢的存储会阻塞其任务。**
  `update` 无法取消，并且它会阻塞事件的发布、订阅以及该任务轮次的结束。
* **存储负责应用读取限制。**
  `get` 应用 `historyLength`，而 `list` 应用 `historyLength` 和 `includeArtifacts`（请参阅[历史记录长度](streaming.md#history-length)）。
  `list` 返回按其状态时间戳排序的任务（最新的排在最前），而 `statusTimestampAfter` 按该时间戳进行过滤。
  服务器自身仅需要任务某一部分的读取（例如检查任务是否存在）会使用 `TaskProjection`：存储可以重写该 `get` 以获取更少的数据。
* **`update` 必须产生将事件应用于已存储任务的效果。**
  针对不存在的任务的 `Task` 事件将创建该任务。存储可以对其保留的内容进行裁减或脱敏（例如限制保留期限），只要读取操作仍能返回任务 ID、上下文 ID、最后写入的状态以及其保留的消息 ID 即可。
* **任务 ID 在所有作用域中都是唯一的。**
  如果存储已在另一个所有者或租户下拥有某个任务的 ID，则应拒绝创建该 ID 任务的 `Task` 事件。
  服务器从 `A2AServer` 的 [`IdGenerator`](api:a2a-server::ai.koog.a2a.server.turn.IdGenerator) 形参中获取新任务的 ID。默认情况下会生成随机 UUID。自定义生成器生成的 ID 必须在所有租户和所有者之间唯一，且绝不能派生自客户端输入。

### 存储错误 {id="storage-errors"}

* 仅当事件未被应用（例如针对不存在任务的事件）时，才从 `update` 抛出 `TaskOperationException`。
  服务器会将其作为无效的 Agent 响应报告给 Agent。
* `update` 抛出的任何其他异常均意味着存储无法确定事件是否已被应用。
  服务器随后会以错误结束该任务的流，告知客户端通过 GetTask 或 SubscribeToTask 进行重新同步，并且不会为该事件发送推送通知。
  如果您的存储能够查明写入是否已提交（例如通过读回验证），则应执行该操作，并在写入成功时正常返回。
* 读取操作抛出的任何其他异常都会传递给 Agent，除非 Agent 处理了该异常，否则会将该轮次标记为内部错误并失败。
* 仅在调用方本身被取消时才允许抛出 `CancellationException`。
  如果存储包含内部超时（例如来自 `withTimeout`），请将其包装在普通异常中。

有关服务器如何向客户端报告错误，请参阅[错误](../errors.md#how-the-server-reports-errors)。

## 限定数据作用域 {id="scope-the-data"}

服务器将请求的 [`ServerCallContext`](api:a2a-core::ai.koog.a2a.transport.ServerCallContext) 传递给每个接受该形参的存储方法。Agent 发送的事件会使用其轮次请求的上下文进行写入。
自定义存储可以通过从 `ServerCallContext.state` 中读取的所有者以及 `ServerCallContext.tenant` 来限定数据作用域。
内存中存储会忽略上下文，因此每个调用方都可以看到所有任务。

调用方无权查看的任务或推送通知配置必须报告为**未找到 (not found)**，而不是已禁止：A2A 规范不允许泄露资源的存在性。
存储会将此类资源报告为不存在（`null`、空列表或无操作），服务器会将其转换为任务未找到错误。
请参阅[安全](security.md#hide-the-data-of-other-users)。

以下规则有助于保持作用域限定的一致性：

* 任务对创建或更新它的上下文保持可见，至少持续到该轮次结束或取消为止。
* 能够识别所有者的存储仅在 `Task` 事件创建任务时记录所有者。后续事件以及强制取消可能带有被允许对该任务进行操作的另一调用方的上下文。
* 对于推送通知配置，`getAll(taskId)` 不受作用域限制：服务器使用它向所有调用方的配置发送通知。

## 租户 {id="tenants"}

租户是一个可选的作用域，它允许一台服务器托管隔离的任务集，例如针对产品的每个客户各设一个。
调用的租户为 `ServerCallContext.tenant`，它来自以下来源：

1. 如果 JSON-RPC 请求包含 `tenant` 字段，传输层将从该字段中设置租户。
   客户端通常从 Agent 卡片中 `AgentInterface` 的 `tenant` 获取该租户。
2. 随后运行路由的 `customizeCallContext`，它可以替换该租户。
   服务器及其存储将使用它所返回的上下文中的租户。

存储必须从 `ServerCallContext` 读取租户，绝不能从请求的 `tenant` 字段中读取：该字段仅为传输层字段，且某些存储调用根本没有请求。

如果绝不能跨越安全边界，切勿信任客户端选择的租户。
在这种情况下，请将其替换为服务器决定的值，例如根据已认证的用户确定的值，或者来自网关设置的请求头中的值：

<!--- INCLUDE
import ai.koog.a2a.transport.jsonrpc.JsonRpcServerTransport
import ai.koog.a2a.transport.server.jsonrpc.http.a2aJsonRpcTransportRoute
import io.ktor.server.routing.Route

-->
```kotlin
fun Route.tenantRoute(transport: JsonRpcServerTransport) {
    a2aJsonRpcTransportRoute("/a2a", transport) { ctx ->
        // 忽略请求中的租户，改用受信任网关设置的请求头中的租户
        ctx.copy(tenant = request.headers["X-Organization"])
    }
}
```
<!--- KNIT example-agent-to-agent-storage-01.kt -->

有关调用上下文的更多信息，请参阅[调用上下文](transport.md#call-context)。