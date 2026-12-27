---
status: beta
---

# 错误

--8<-- "versioning-snippets.md:beta"

A2A 服务器与客户端使用同一组异常来报告协议错误。
服务器将异常转换为携带 code、message 以及 details 的错误响应，
客户端再将该响应还原为相同类型的异常。
本页面列出了错误代码，并介绍了服务器和客户端如何处理错误。

## 错误代码 {id="error-codes"}

所有错误都是密封类
[`A2AException`](api:a2a-core::ai.koog.a2a.exceptions.A2AException) 的子类。
这些代码是 [`A2AErrorCodes`](api:a2a-core::ai.koog.a2a.exceptions.A2AErrorCodes) 的常量。

| 代码     | 异常                                       | 触发场景                                                                                                                                             |
|----------|--------------------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------|
| `-32700` | `A2AParseException`                        | 请求体不是有效的 JSON。                                                                                                                              |
| `-32600` | `A2AInvalidRequestException`               | 该 JSON 不是有效的 JSON-RPC 请求。例如，请求没有 `id`，或者是一个批量（batch）请求。                                                                  |
| `-32601` | `A2AMethodNotFoundException`               | 方法不存在。                                                                                                                                         |
| `-32602` | `A2AInvalidParamsException`                | 参数无效。例如，消息没有部件（parts）、`historyLength` 为负数、`pageSize` 超出范围或 Webhook URL 为空。                                             |
| `-32603` | `A2AInternalErrorException`                | 意外错误、[慢速客户端流](server/streaming.md#evict)或[服务器关闭](server/shutdown.md)。                                                             |
| `-32001` | `A2ATaskNotFoundException`                 | 任务不存在，或对调用方不可见。                                                                                                                       |
| `-32002` | `A2ATaskNotCancelableException`            | 任务已处于终态，或以非已取消（canceled）的终态结束。                                                                                                 |
| `-32003` | `A2APushNotificationNotSupportedException` | 未启用[推送通知](server/push-notifications.md#enable-push-notifications)。                                                                           |
| `-32004` | `A2AUnsupportedOperationException`         | 操作不受支持。例如，卡片中未声明流式传输，或者要继续的任务已处于终态。                                                                               |
| `-32005` | `A2AContentTypeNotSupportedException`      | Agent 不支持消息的媒体类型。由 Agent 抛出，请参阅[失败](server/agent-executor.md#failures)。                                                          |
| `-32006` | `A2AInvalidAgentResponseException`         | Agent 发送了无效事件，或者对于新任务完全未发送任何事件。                                                                                             |
| `-32007` | `A2AExtendedAgentCardNotConfiguredException` | 卡片声明了扩展卡片，但服务器未配置。                                                                                                                 |
| `-32008` | `A2AExtensionSupportRequiredException`     | 客户端未激活卡片标记为必需的扩展程序。请参阅[扩展程序](server/transport.md#extensions)。                                                             |
| `-32009` | `A2AVersionNotSupportedException`          | 请求的 `A2A-Version` 不受支持，或缺少该标头（即使方法未知）。请参阅 [HTTP 传输](server/transport.md#json-rpc-transport)。                           |
| `-31401` | `A2AUnauthenticatedException`              | 凭据缺失或无效。请参阅[安全](server/security.md#authentication-errors)。                                                                             |
| `-31403` | `A2APermissionDeniedException`             | 用户无权调用该操作。请参阅[安全](server/security.md#authentication-errors)。                                                                         |

A2A 规范未定义最后两个代码。本 SDK 采用了 a2a-go SDK 的代码。
客户端无法识别的代码将转换为 `A2AUnknownException`，并保留响应中的 `errorCode`。

## 错误详细信息 {id="error-details"}

错误包含一条 message 和一个 `details` 列表，后者是随错误一起发送的结构化条目。
对于每一个带有 A2A 特定代码的错误，其第一个条目都是一个 domain 为 `a2a-protocol.org` 的
[`ErrorInfo`](api:a2a-core::ai.koog.a2a.exceptions.ErrorInfo)，且其 reason 为大写的错误名称，例如 `TASK_NOT_FOUND`。
如果服务器发送的异常的 `details` 中已包含该条目（例如带有元数据，或是因为该异常是从另一个 Agent 接收的），
服务器会将其移至最前面，而不是另外添加一个。

`A2AException.reason` 不会读取 details。它派生自异常的错误代码，
因此对于标准 JSON-RPC 代码（如 `-32603`），其值为 `null`。

服务器会向内部错误（`-32603`）添加以下 reason。
它们仅作为 `details` 中的 `ErrorInfo` 条目存在，其元数据中包含 `taskId`，
因此对于它们，`A2AException.reason` 为 `null`。可按字符串匹配条目的 reason：

| 原因                 | 触发场景                                                                                                                          |
|----------------------|-----------------------------------------------------------------------------------------------------------------------------------|
| `SLOW_CONSUMER`      | 客户端读取流的速度不够快，服务器已将其终止。请参阅[慢速客户端](server/streaming.md#slow-clients)。                                |
| `STREAM_INTERRUPTED` | 存储写入任务事件失败，因此其流已终止。客户端应使用 GetTask 或 SubscribeToTask 重新同步。                                          |
| `SERVER_SHUTDOWN`    | 服务器正在关闭或已关闭。请参阅[关闭](server/shutdown.md)。                                                                        |

有关在客户端匹配这些 reason 的示例，请参阅
[从已结束的流中恢复](client/calls.md#recover-from-an-ended-stream)。

## 服务器如何报告错误 {id="how-the-server-reports-errors"}

服务器传输层会将每个异常转换为错误响应：

* `A2AException` 保留其 code、message 和 details。
* 任何其他异常都会变成固定消息为 "Internal error" 的内部错误（`-32603`）。
  服务器会记录该异常的日志，且绝不会将其消息发送给客户端，以防止泄露内部细节。
* JSON-RPC 传输层将每个错误作为 JSON-RPC 错误对象发送，HTTP 状态码为 200。
  例外情况是认证错误，Ktor 会在 A2A 运行前自行返回 HTTP 401。
* 在流开始之前发生的错误是常规的 JSON 响应，而不是流。
  流的第一个事件之后发生的错误则是该流的最后一个事件。

你可以从自己的代码中抛出 `A2AException`，客户端将接收到具有相同代码的异常：

* 在 Agent 发送第一个事件之前，从其 `execute` 中抛出，以拒绝请求。
  请参阅[失败](server/agent-executor.md#failures)。在第一个事件之后，任何异常都会使任务失败。
* 从 `checkRequest` 抛出，以拒绝某项操作，请参阅[安全](server/security.md)。
* 从 `validatePushNotificationConfig` 抛出，以拒绝 Webhook 配置，请参阅
  [验证配置](server/push-notifications.md#validate-the-configs)。
* 从路由的 `customizeCallContext` 中抛出，请参阅[调用上下文](server/transport.md#call-context)。

## 客户端如何报告错误 {id="how-the-client-reports-errors"}

客户端调用会抛出以下两种类型之一：

* `A2AException`：用于表示服务器返回的协议错误。
  客户端会根据错误代码还原具体子类，因此你可以捕获例如
  `A2ATaskNotFoundException`。详细信息位于 `details` 中。
  在发送任何请求之前，当调用需要 Agent 卡片未声明的功能时，客户端也会抛出该异常：
  流式传输和扩展卡片抛出 `A2AUnsupportedOperationException`，
  推送通知配置抛出 `A2APushNotificationNotSupportedException`。
* [`A2AClientException`](api:a2a-core::ai.koog.a2a.exceptions.A2AClientException)：用于所有其他失败情况：
  网络失败、超时、意外的 HTTP 状态或格式错误的响应。
  原始失败作为其 `cause`。

取消操作绝不会被包装：`CancellationException` 会原封不动地传递给调用方。
有关客户端操作的更多信息，请参阅[调用与流式传输](client/calls.md)。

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
    // 该任务不存在，或对当前客户端不可见
    null
} catch (e: A2AException) {
    // 服务器返回的任何其他错误
    println("The server rejected the request: ${e.errorCode} ${e.message}")
    throw e
} catch (e: A2AClientException) {
    // 调用本身失败
    println("The call failed: ${e.message}")
    throw e
}
```
<!--- KNIT example-agent-to-agent-errors-01.kt -->

在任务到达终态之前，流可能会在没有错误的情况下结束。被网络中断的流也会表现得如同服务器主动结束了一样。如果你依赖任务的结果，请使用 GetTask 检查其最终状态。
请参阅[响应与流式传输](server/streaming.md)以及
[从已结束的流中恢复](client/calls.md#recover-from-an-ended-stream)。