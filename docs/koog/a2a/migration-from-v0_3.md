---
status: beta
---

# 从 A2A 0.3 迁移

--8<-- "versioning-snippets.md:beta"

Koog 支持 A2A 协议的两个版本。
当前 SDK 实现了协议版本 1.0。
之前的 SDK 实现了协议版本 0.3，现已被弃用，并作为冻结副本保存在单独的构件和软件包中。
其文档位于 [A2A 0.3 SDK](v0_3/index.md) 部分。

本页面涵盖三种情况：

* [暂时保留 0.3](#keep-03-for-now)：继续使用 0.3 SDK，仅更新构件和导入。
* [迁移到 1.0](#move-to-10)：针对当前 SDK 重写代码。
* [在过渡期间同时运行两个版本](#run-both-versions-during-a-transition)：从单个应用程序中提供或调用两个版本的 agent。

## 暂时保留 0.3 {id="keep-03-for-now"}

0.3 SDK 的代码与之前相同，但使用了新的构件 ID 和软件包。
其行为和网络传输格式（wire format）未发生变化。
它已被弃用，并且不会接收任何新功能。

### 构件 {id="artifacts"}

0.3 SDK 的每个 `a2a-*` 和 `agents-features-a2a-*` 构件都添加了 `v0_3` 中缀。
`a2a-*` 和 `agents-features-a2a-*` ID 现在属于当前 SDK，并与其他 Koog 模块保持相同的版本。

| 0.3 构件                                    | 当前 (1.0) 构件                       |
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

例如，若要保留 0.3 服务器，请按如下方式更改依赖项：

```kotlin
dependencies {
    // 之前：ai.koog:a2a-server 与 ai.koog:a2a-transport-server-jsonrpc-http
    implementation("ai.koog:a2a-v0_3-server:$koogVersion")
    implementation("ai.koog:a2a-v0_3-transport-server-jsonrpc-http:$koogVersion")
}
```

<!--- CLEAR -->

### 软件包 {id="packages"}

软件包路径中添加了 `v0_3` 分段。类和函数的名称保持不变。

| 0.3 软件包前缀                            | 替换                              |
|-------------------------------------------|-----------------------------------|
| `ai.koog.a2a.v0_3`                        | `ai.koog.a2a`                     |
| `ai.koog.agents.a2a.v0_3`                 | `ai.koog.agents.a2a`              |

例如，`ai.koog.a2a.server.A2AServer` 变更为 `ai.koog.a2a.v0_3.server.A2AServer`，`ai.koog.agents.a2a.server.feature.A2AAgentServer` 变更为 `ai.koog.agents.a2a.v0_3.server.feature.A2AAgentServer`。
更新导入后，代码即可像之前一样正常编译。

### 弃用警告 {id="deprecation-warnings"}

0.3 模块中的每个公共声明都被标记为 `@Deprecated`，级别为警告，并附带消息 "The Koog A2A 0.3 SDK is deprecated. Migrate to the A2A 1.0 SDK in ai.koog.a2a."。
该注解没有 `ReplaceWith`，因为 1.0 API 并非仅仅是对 0.3 API 的重命名。
有关差异，请参阅[迁移到 1.0](#move-to-10)。

如果您的构建将警告视为错误，请在迁移之前抑制弃用警告。
导入 0.3 类也会收到该警告，并且在函数上使用 `@Suppress("DEPRECATION")` 无法覆盖它：该注解仅覆盖其所在声明内部的用法。
可以使用 `@file:Suppress("DEPRECATION")` 对整个文件抑制该警告，这也涵盖了导入。请将其放置在 `package` 行之前：

```kotlin
@file:Suppress("DEPRECATION")

package com.example.agents

import ai.koog.a2a.v0_3.client.UrlAgentCardResolver

val resolver = UrlAgentCardResolver("http://localhost:8080")
```
<!--- KNIT example-agent-to-agent-migration-suppress-own-package-01.kt -->

您还可以使用编译器选项 `-Xwarning-level=DEPRECATION:disabled` 为整个模块关闭该警告，0.3 模块本身也使用了此选项。

### 消息元数据键与特性存储键 {id="message-metadata-key-and-feature-storage-keys"}

0.3 特性模块中更改了一些持久化名称，以便它们不会在同一个类路径（classpath）上与 1.0 模块发生冲突：

| 名称                                     | 0.3 值                             | 1.0 值                           |
|------------------------------------------|------------------------------------|----------------------------------|
| Koog 消息元数据中 `MessageA2AMetadata` 的键 (`MESSAGE_A2A_METADATA_KEY`) | `a2a_0_3_metadata` | `a2a_metadata` |
| `A2AAgentServer` 特性的存储键             | `agents-features-a2a-v0_3-server`  | `agents-features-a2a-server`     |
| `A2AAgentClient` 特性的存储键             | `agents-features-a2a-v0_3-client`  | `agents-features-a2a-client`     |

如果您持久化从 A2A 消息转换而来的 Koog 消息（例如数据库中的聊天记录），则元数据键非常关键：

* 0.3 特性仅读取和写入 `a2a_0_3_metadata`。
  在之前的键 `a2a_metadata` 下存储的消息对 0.3 特性而言没有 A2A 元数据：`getA2AMetadata()` 将返回 `null`，并且 `toA2AMessage()` 会为该消息赋予一个新的随机 `messageId`，且没有 `contextId`、`taskId`、`referenceTaskIds`、`extensions` 或 `metadata`。
  如需保留元数据，请在存储的消息中将旧键的值复制到新键。
* 1.0 特性仅读取和写入 `a2a_metadata`。
  1.0 的 `MessageA2AMetadata` 具有与 0.3 相同的字段，以及一个额外的可选字段 `parts`，因此在重定位之前由 0.3 SDK 写入 `a2a_metadata` 下的 JSON 可以直接解码而无需更改。
  `a2a_0_3_metadata` 下的 JSON 会被 1.0 特性忽略：将存储的消息迁移到 1.0 时，请重命名该键。

特性存储键是 agent 流水线的内部名称。
仅当您在同一个 agent 中安装两个版本的特性时它们才会起作用，由于键不同，这是允许的。

### 示例 {id="examples"}

0.3 示例位于 A2A 示例的 [`v0_3` 目录](https://github.com/JetBrains/koog/tree/develop/examples/simple-examples/src/main/kotlin/ai/koog/agents/example/a2a/v0_3)中。
它们的 Gradle 运行任务带有 `V0_3` 后缀：

* `runExampleSimpleJokeAgentServerV0_3` 和 `runExampleSimpleJokeAgentClientV0_3`
* `runExampleAdvancedJokeAgentServerV0_3` 和 `runExampleAdvancedJokeAgentClientV0_3`

## 迁移到 1.0 {id="move-to-10"}

1.0 SDK 与 0.3 SDK 在源码级别不兼容，因为 A2A 协议发生了破坏性变更，而 SDK 遵循该协议。
请做好准备审查所有涉及 A2A 类型的代码位置。
建议从[快速入门](getting-started.md)开始：它介绍了如何使用 1.0 API 构建服务器和客户端。

### 协议变更 {id="protocol-changes"}

下表列出了影响 SDK 用户代码的变更。有关完整协议，请阅读 [A2A 规范 1.0.1 版](https://a2a-protocol.org/v1.0.1/specification/)。

* **方法名称。** JSON-RPC 方法以操作命名。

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
    | (无)                                   | `ListTasks`                          |

* **协议版本标头。** 每个请求都必须携带 `A2A-Version` 标头。
  没有该标头的请求将被视为 0.3 版本请求。
  0.3 的标头 `X-A2A-Extensions` 现已变更为 `A2A-Extensions`。
* **无 `kind` 鉴别器。** 消息、任务、part 和事件不再包含 `kind` 字段。
  `SendMessage` 返回包含 `task` 或 `message` 成员的对象，并且每个流事件都是仅包含一个成员的对象：`task`、`message`、`statusUpdate` 或 `artifactUpdate`。
* **无 `final` 标志。** 状态更新不再指明它是否为最后一次。
  客户端通过读取任务的状态来判断：终态将结束任务，而中断状态（例如 `TASK_STATE_INPUT_REQUIRED`）将暂停任务。
* **枚举值。** 任务状态和角色变为 `TASK_STATE_*` 和 `ROLE_*`，例如 `TASK_STATE_COMPLETED` 和 `ROLE_USER`，并且每个枚举都包含一个 `UNSPECIFIED` 值。
* **默认阻塞。** `SendMessage` 会一直等待，直到任务达到终态或中断状态。
  配置中的 `blocking` 选项已被替换为含义相反的 `returnImmediately`。
  在没有 `blocking` 的情况下，0.3 服务器会返回该轮对话（turn）的第一个事件。
* **流。** 任务流的第一个事件是 `Task` 快照，而纯消息回复的流仅包含一条消息。
  `SubscribeToTask` 同样以快照开头，并且对于处于终态的任务会被拒绝。
* **Agent 卡片。** `supportedInterfaces` 替换了 `url`、`preferredTransport`、`additionalInterfaces` 和 `protocolVersion`：每个接口都拥有自己的 `url`、`protocolBinding`、`protocolVersion` 以及可选的 `tenant`。
  `security` 变更为 `securityRequirements`，`supportsAuthenticatedExtendedCard` 变更为 `capabilities.extendedAgentCard`，`stateTransitionHistory` 已被移除。
  API 密钥方案使用 `location` 代替了 `in`。
* **Part。** 文件 part 可以是 `raw`（字节）或 `url`，并且每个 part 都可以包含 `filename` 和 `mediaType`。
* **租户。** 请求包含可选的 `tenant`，客户端从卡片的 agent 接口中获取它。
* **推送通知。** 推送通知配置是一个包含 `url`、`token` 和 `authentication` 的扁平对象，webhook 接收与流相同的流响应对象。
* **错误。** 错误代码大部分相同。
  代码 `-32007` 现为“未配置扩展 agent 卡片”（extended agent card not configured），新增了代码 `-32008`（需要扩展支持，extension support required）和 `-32009`（不支持的版本，version not supported）。
  协议错误会在其详细信息中携带一个 `ErrorInfo` 条目。
  请参阅[错误](errors.md)。

### API 映射 {id="api-mapping"}

下表将 Koog 的 0.3 API 映射到 1.0 API。
0.3 API 的类名位于 `ai.koog.a2a.v0_3` 软件包中。

#### 客户端 {id="client"}

| 0.3                                                                          | 1.0                                                                                                           |
|------------------------------------------------------------------------------|---------------------------------------------------------------------------------------------------------------|
| `A2AClient(transport, agentCardResolver)`，然后调用 `connect()`               | `A2AClient(card, transport)`。先解析卡片，没有 `connect()`。                                                   |
| `cachedAgentCard()`、`getAgentCard()`                                        | `client.card` 是客户端绑定的卡片。使用 `AgentCardResolver` 解析新卡片。                                        |
| `HttpJSONRPCClientTransport(url = ...)`                                      | `HttpJsonRpcClientTransport(agentInterface)`，其中接口选自 `card.supportedInterfaces`。                        |
| `UrlAgentCardResolver(baseUrl, path, httpClient)`                            | `UrlAgentCardResolver(baseUrl, path, baseHttpClient)`，它实现了 `AutoCloseable`。                              |
| `Request(data = params)` 和 `Response<T>` 包装器                             | 无。直接传递请求对象，并获取结果对象。                                                                        |
| `MessageSendParams`、`MessageSendConfiguration`                              | `SendMessageRequest`、`SendMessageConfiguration`                                                              |
| `TaskQueryParams(id)`、`TaskIdParams(id)`                                    | `GetTaskRequest(id)`、`CancelTaskRequest(id)`、`SubscribeToTaskRequest(id)`                                   |
| `sendMessage` 返回 `Response<CommunicationEvent>` (`Message` 或 `Task`)      | `sendMessage` 返回 `ResponseEvent` (`Message` 或 `Task`)。                                                     |
| `sendMessageStreaming` 返回 `Flow<Response<Event>>`                          | `sendMessageStreaming` 返回 `Flow<Event>`。                                                                   |
| `resubscribeTask`                                                            | `subscribeToTask`                                                                                             |
| `getAuthenticatedExtendedAgentCard`，会替换缓存的卡片                        | `getExtendedAgentCard`，返回扩展卡片并保持 `card` 不变。                                                      |
| `setTaskPushNotificationConfig`、`listTaskPushNotificationConfig`            | `createTaskPushNotificationConfig`、`listTaskPushNotificationConfigs`                                         |
| (无)                                                                         | `listTasks`                                                                                                   |
| `A2AClient` 不可关闭                                                         | `A2AClient` 实现了 `AutoCloseable` 并拥有传输实例：调用 `close()` 将关闭它。                                   |
| `Role.User`、`Role.Agent`                                                    | `Role.ROLE_USER`、`Role.ROLE_AGENT`                                                                           |
| `TaskState.Working`、`Completed`、`InputRequired`、...                       | `TaskState.TASK_STATE_WORKING`、`TASK_STATE_COMPLETED`、`TASK_STATE_INPUT_REQUIRED`、...                      |
| `TaskStatusUpdateEvent.final`、`event.kind`                                  | `event.status.state.terminal`。没有 `kind`：通过类型匹配事件。                                                 |
| `FilePart(FileWithBytes)`、`FilePart(FileWithUri)`                           | `FileBytesPart`、`FileUrlPart`；每个 part 上都有 `filename` 和 `mediaType`。                                   |
| 配置中的 `blocking = true`                                                   | 默认行为。设置 `returnImmediately = true` 可恢复旧版的默认行为。                                               |

有关 1.0 客户端的详细信息，请参阅 [A2A 客户端](client/index.md)与[调用与流式传输](client/calls.md)。

以下示例发送了一条消息并读取流，展示了 0.3 客户端使用 `Request`、`response.data` 和 `event.final` 的对应实现方式：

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
    // URL 来自卡片：选取协议版本为 1.x 的第一个 JSON-RPC 接口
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

        // 0.3: Flow<Response<Event>>，使用 event.final 查找最后的更新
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

#### 服务器 {id="server"}

| 0.3                                                                                  | 1.0                                                                                                                           |
|--------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------------------------------|
| `AgentExecutor.execute(RequestContext<MessageSendParams>, SessionEventProcessor)`    | `AgentExecutor.execute(RequestContext<SendMessageRequest>, TurnEventProcessor)`                                               |
| `ai.koog.a2a.v0_3.server.session` 软件包                                             | `ai.koog.a2a.server.turn` 软件包                                                                                              |
| `AgentExecutor.cancel(RequestContext<TaskIdParams>, ...)`                            | `AgentExecutor.cancel(RequestContext<CancelTaskRequest>, ...)`                                                                |
| `SessionEventProcessor.sendMessage`、`sendTaskEvent`、`close`                        | `TurnEventProcessor.sendMessage`、`sendTaskEvent` 以及帮助程序 `sendTask`、`sendStatusUpdate`、`sendArtifact`、`agentMessage`。没有 `close`。 |
| 带有 `final = true` 的最后状态更新                                                   | 使用 `sendStatusUpdate` 发送终态或中断状态，然后从 `execute` 返回。轮次在 `execute` 返回时结束。                                |
| 带有 `taskId = context.taskId` 的回复消息                                            | 消息回复不是任务的一部分：`taskId = null`，例如 `agentMessage(parts, taskId = null)`。                                       |
| `context.messageStorage` (`ContextMessageStorage`)、`context.taskStorage`            | 已移除。`A2AServer` 没有 `messageStorage` 形参。请使用 `context.task` 和 `context.referencedTasks`，以及可选的 `MessageStorage` 帮助程序：请参阅[对话记忆](server/agent-executor.md#conversation-memory)。 |
| `A2AServer(agentExecutor, agentCard, ..., messageStorage, ...)`                      | `A2AServer(agentExecutor, agentCard, ...)` 并包含新形参 `pushDelivery`、`streamDelivery` 和 `loadReferencedTasks`。请参阅 [A2A 服务器](server/index.md#server-parameters)。 |
| `TaskStorage`、`PushNotificationConfigStorage` 的实现                                | 接口已变更。重写自定义存储：请参阅[存储与租户](server/storage.md)。                                                            |
| `AgentCard(protocolVersion, url, preferredTransport, additionalInterfaces, security, supportsAuthenticatedExtendedCard, ...)` | `AgentCard(supportedInterfaces = listOf(AgentInterface(url, protocolBinding, protocolVersion)), securityRequirements, ...)` 以及 `capabilities.extendedAgentCard`。请参阅 [Agent 卡片](server/index.md#agent-card)。 |
| `HttpJSONRPCServerTransport(server).start(engineFactory, port, path, wait, agentCard, agentCardPath)`、`stop()` | 独立服务器已移除。将路由挂载到您的 Ktor 应用程序中：`a2aJsonRpcTransportRoute` 和 `a2aAgentCardRoute`。请参阅 [HTTP 传输](server/transport.md)。 |
| `transport.transportRoutes(route, path)`                                             | `route.a2aJsonRpcTransportRoute(path, transport, heartbeatPeriod, customizeCallContext)`                                      |
| `A2AConsts.AGENT_CARD_WELL_KNOWN_PATH`                                               | `A2APaths.AGENT_CARD_WELL_KNOWN_PATH`                                                                                         |
| `JSONRPCServerTransport`                                                             | `JsonRpcServerTransport`，它会拒绝不受支持的 `A2A-Version` 值。                                                                |
| `JSONRPCJson`                                                                        | `A2AJson`，网络传输上 A2A 模型的 `Json` 配置。                                                                                 |
| `ai.koog.a2a.transport.jsonrpc.A2AMethod`                                            | `ai.koog.a2a.transport.A2AMethod`                                                                                             |
| 身份验证、扩展程序和关闭：没有专用 API                                               | 请参阅[安全性](server/security.md)、[HTTP 传输](server/transport.md#extensions)以及[关闭](server/shutdown.md)。                  |

有关 1.0 服务器的详细信息，请参阅 [A2A 服务器](server/index.md)与 [Agent 执行器](server/agent-executor.md)。

以下示例展示了以 1.0 方式结束其轮次的执行器，以及取代 `transport.start(...)` 的 Ktor 应用程序：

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
        install(SSE) // 流式传输所需

        routing {
            a2aJsonRpcTransportRoute("/a2a", transport)
            a2aAgentCardRoute(A2APaths.AGENT_CARD_WELL_KNOWN_PATH, agentCard)
        }
    }.start(wait = true)
}
```
<!--- KNIT example-agent-to-agent-migration-02.kt -->

#### Koog agent 特性 {id="koog-agent-features"}

这两个特性保留了其名称、`Config` 以及 `a2aAgentServer()`、`withA2AAgentServer`、`a2aAgentClient()`、`withA2AAgentClient` 和 `a2aClientOrThrow` 访问器。
特性节点已被移除。

| 0.3                                                                                | 1.0                                                                                                                       |
|------------------------------------------------------------------------------------|---------------------------------------------------------------------------------------------------------------------------|
| `A2AAgentServer(context: RequestContext<MessageSendParams>, eventProcessor: SessionEventProcessor)` | `A2AAgentServer(context: RequestContext<SendMessageRequest>, eventProcessor: TurnEventProcessor)`              |
| `nodeA2ARespondMessage`、`nodeA2ARespondTaskEvent`                                 | 已移除。在 `withA2AAgentServer` 内部编写调用 `eventProcessor.sendMessage`、`sendStatusUpdate` 或 `sendArtifact` 的节点。  |
| `nodeA2AMessageStorageSave`、`nodeA2AMessageStorageLoad`、`nodeA2AMessageStorageReplace` | 随 `context.messageStorage` 一同移除。在执行器中绑定 `ContextMessageStorage`，并在您的节点中使用它。                       |
| `nodeA2ATaskGet`、`nodeA2ATaskGetAll`、`A2ATaskGetParams`、`A2ATaskGetAllParams`   | 已移除。使用 `withA2AAgentServer` 读取 `context.task` 和 `context.referencedTasks`。                                       |
| `A2AAgentClient(a2aClients: Map<String, A2AClient>)`                               | 相同，使用 1.0 的 `A2AClient`。                                                                                           |
| 13 个 `nodeA2AClient*` 节点、`A2AClientRequest`、`A2AClientAgentInfo`              | 已移除。在 `withA2AAgentClient` 内部编写调用 `a2aClientOrThrow(agentId)` 的节点。                                         |
| `toKoogMessage`、`toA2AMessage`、`toKoogPart`、`toA2APart`                         | 名称相同。有关 1.0 part 映射，请参阅[转换消息](a2a-koog-integration.md#convert-messages)。                                |
| `a2a_0_3_metadata` 下的 `MessageA2AMetadata`                                      | `a2a_metadata` 下的 `MessageA2AMetadata`，带有新的可选 `parts`。请参阅[元数据键](#message-metadata-key-and-feature-storage-keys)。 |

这些特性本身在设计上非常轻量，因此编写一个节点仅需几行代码。
有关替换已移除节点的节点工厂，请参阅[编写您自己的节点](a2a-koog-integration.md#write-your-own-nodes)。

### 网络兼容性 {id="wire-compatibility"}

0.3 与 1.0 SDK 之间无法通信：

* 1.0 服务器会使用“不支持的版本”错误 (`-32009`) 来响应 0.3 客户端的请求。
  0.3 客户端不会发送 `A2A-Version` 标头，规范将其视为版本 `0.3`，并且服务器在查看方法名称之前就会检查版本，因此像 `message/send` 这样的 0.3 方法名也会收到此错误。带有服务器不接受的版本的请求同样会收到该错误。
* 0.3 客户端无法读取 1.0 服务器的卡片，因为 1.0 卡片没有 `url`。
* 1.0 客户端无法使用 0.3 服务器的卡片，因为 0.3 卡片没有 `supportedInterfaces`。
  此外，1.0 客户端会调用 `SendMessage`，而 0.3 服务器无法识别该方法。

将 `0.3` 添加到 `JsonRpcServerTransport` 的 `supportedVersions` 并不能改变这一点：它仅允许不带版本标头的请求通过版本检查。

若要实现零停机迁移，请如下文所述并行运行两个版本，并逐个迁移客户端。

## 在过渡期间同时运行两个版本 {id="run-both-versions-during-a-transition"}

这两个 SDK 可以位于同一个类路径上，因为它们使用不同的构件和软件包。
0.3 服务器和 1.0 服务器也可以在同一个 Ktor 应用程序中基于不同路径运行。
这一点已通过在同一个应用程序中运行这两个服务器，并使用各自版本的客户端进行调用（包括流式传输，无论应用程序是否配置 `ContentNegotiation` 插件）进行了验证。

请注意以下几点：

* **依赖项。** 添加两个版本的构件，例如 `a2a-server` 和 `a2a-v0_3-server`。
  从 `ai.koog.a2a.v0_3` 导入 0.3 类，并抑制[弃用警告](#deprecation-warnings)。
* **路径。** 将每个传输挂载在其自己的路径上，例如 1.0 为 `/a2a`，0.3 为 `/v0_3/agent`。
  每张卡片指向其自身传输的路径：0.3 卡片中为 `url`，1.0 卡片中为 `supportedInterfaces`。
* **Agent 卡片。** 众所周知的路径 `/.well-known/agent-card.json` 下只能提供一张卡片。
  请在该路径下提供 1.0 卡片，因为 1.0 客户端默认查找该路径；并在另一个路径下提供 0.3 卡片。
  然后，0.3 客户端必须将该路径传递给 `UrlAgentCardResolver(baseUrl, path)`。
  如果 0.3 客户端尝试从众所周知的路径获取 1.0 卡片，则会读取失败。
* **`SSE` 插件。** 两种传输都需要它。在应用程序中安装一次即可。
* **`ContentNegotiation` 插件。** 1.0 路由不会安装它，而 0.3 的 `transportRoutes` 会为其自己的路由安装它。
  如果您的应用程序自行安装了 `ContentNegotiation`，请在 `routing { }` 块中进行安装。
  在应用程序级别（与 0.3 路由并列）安装它会在启动时因 `DuplicatePluginException` 而失败。
* **0.3 卡片路由。** `transportRoutes` 不会提供卡片。请自行提供，例如使用 `get(...)`。

以下示例使用了已弃用的 0.3 API，因此文档构建在抑制弃用警告的情况下对其进行了编译。在您自己的代码中，请按照[弃用警告](#deprecation-warnings)中所述进行抑制。
该示例假定已按照 [A2A 服务器](server/index.md)和 [0.3 文档](v0_3/a2a-server.md)中所述创建了 `transport10`、`agentCard10`、`transport03` 和 `agentCard03`。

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
        // 1.0：端点以及位于已知路径下的卡片
        a2aJsonRpcTransportRoute("/a2a", transport10)
        a2aAgentCardRoute(A2APaths.AGENT_CARD_WELL_KNOWN_PATH, agentCard10)

        // 0.3：端点以及位于另一路径下的卡片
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

随后，0.3 客户端使用 `UrlAgentCardResolver(baseUrl = "http://localhost:8080", path = "/v0_3/agent-card.json")` 读取卡片，而 1.0 客户端使用 `UrlAgentCardResolver(baseUrl = "http://localhost:8080")` 读取卡片。

当最后一个 0.3 客户端迁移到 1.0 后，即可移除 0.3 的路由和构件。