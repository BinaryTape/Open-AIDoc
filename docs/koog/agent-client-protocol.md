---
status: beta
---

# Agent Client Protocol

--8<-- "versioning-snippets.md:beta"

Agent Client Protocol (ACP) 是一种开源、标准化的协议，允许客户端应用程序通过一致的双向接口与 AI agent 进行通信。
通过在您的 Koog agent 中实现 ACP，
可以确保其能够轻松集成到任何符合 ACP 规范的环境中（例如 IDE）。

要了解更多信息，请参阅 [Agent Client Protocol] 文档。

## 与 Koog 集成 {id="integration-with-koog"}

Koog 框架通过 [ACP Kotlin SDK] 以及额外的 API 扩展与 ACP 集成。
此集成提供：

* Koog agent 与符合 ACP 规范的客户端应用程序之间的标准化通信
* 针对工具调用、agent 思考和补全的自动执行更新
* Koog 多模态消息格式与 ACP 内容块之间的无缝消息转换
* Koog agent 状态到 ACP 会话事件的生命周期映射

!!! note

    由于 [ACP Kotlin SDK] 仅适用于 JVM，
    因此 ACP 集成目前仅在 JVM 平台上可用。

### 添加依赖项 {id="add-dependencies"}

ACP 支持是一项可选[功能](features/index.md)，默认在 Koog 中不可用。
要为您的 Koog agent 实现 ACP，
请添加对 [ai.koog:agents-features-acp](https://mvnrepository.com/artifact/ai.koog/agents-features-acp) 的依赖项，
该库本身依赖于 [com.agentclientprotocol:acp](https://mvnrepository.com/artifact/com.agentclientprotocol/acp)。

例如，在 `build.gradle.kts` 中：

```kotlin
dependencies {
    implementation("ai.koog:agents-features-acp:$koogVersion")
}
```

### 为 Koog agent 启用 ACP {id="enable-acp-for-a-koog-agent"}

要将 Koog agent 的内部[事件系统](agent-events.md)与 ACP 协议桥接起来，
请安装 `ai.koog.agents.features.acp.AcpAgent` 功能。
安装后，它会侦听生命周期事件（例如工具调用或 LLM 响应），
并将它们发送给 ACP 客户端。

<!--- CLEAR -->
<!--- INCLUDE
import ai.koog.agents.core.agent.AIAgent
import ai.koog.agents.features.acp.AcpAgent
import ai.koog.prompt.executor.clients.openai.OpenAIModels
import ai.koog.prompt.executor.llms.all.simpleOpenAIExecutor

-->
```kotlin
val agent = AIAgent(
    promptExecutor = simpleOpenAIExecutor(System.getenv("OPENAI_API_KEY")),
    llmModel = OpenAIModels.Chat.GPT4o
) {
    install(AcpAgent) {
        this.sessionId = sessionId
        this.protocol = protocol
        this.eventsProducer = eventsProducer
        this.setDefaultNotifications = true
    }
}
```
<!--- KNIT example-agent-client-protocol-01.kt -->

关键配置选项：

*   **`sessionId`**：标识当前对话会话的唯一字符串。
*   **`protocol`**：用于底层通信的 [`com.agentclientprotocol.protocol.Protocol`](https://github.com/agentclientprotocol/kotlin-sdk/blob/master/acp/src/commonMain/kotlin/com/agentclientprotocol/protocol/Protocol.kt) 实例。
*   **`eventsProducer`**：用于发送 ACP 事件的 `kotlinx.coroutines.channels.ProducerScope<Event>`。
    要了解更多信息，请参阅[事件流式传输](#event-streaming)。
*   **`setDefaultNotifications`**：是否为 agent 生命周期事件注册默认通知处理程序。
    要了解更多信息，请参阅[处理 agent 通知](#handling-agent-notifications)。

该 agent 必须在 ACP 会话的作用域内运行，如下一节所述。

### 实现支持 ACP 的 agent {id="implement-an-acp-enabled-agent"}

要将您的 Koog agent 连接到 ACP 客户端，
请实现来自 [ACP Kotlin SDK](https://github.com/agentclientprotocol/kotlin-sdk) 的两个核心接口：

- [`AgentSupport`](https://github.com/agentclientprotocol/kotlin-sdk/blob/master/acp/src/commonMain/kotlin/com/agentclientprotocol/agent/AgentSupport.kt)：
  管理 agent 的身份、功能以及会话生命周期（创建或加载会话）。
- [`AgentSession`](https://github.com/agentclientprotocol/kotlin-sdk/blob/master/acp/src/commonMain/kotlin/com/agentclientprotocol/agent/AgentSession.kt)：
  管理单个对话会话，处理 `prompt` 执行并管理取消操作。

您应当在 `AgentSession` 的 `prompt()` 方法中初始化并运行支持 ACP 的 Koog agent。
示例如下：

=== "AgentSession"

    <!--- INCLUDE
    import ai.koog.agents.core.agent.AIAgent
    import ai.koog.agents.core.agent.config.AIAgentConfig
    import ai.koog.agents.features.acp.AcpAgent
    import ai.koog.agents.features.acp.toKoogMessage
    import ai.koog.prompt.Prompt
    import ai.koog.prompt.dsl.prompt
    import ai.koog.prompt.executor.clients.openai.OpenAIModels
    import ai.koog.prompt.executor.model.PromptExecutor
    import com.agentclientprotocol.agent.AgentSession
    import com.agentclientprotocol.common.Event
    import com.agentclientprotocol.model.ContentBlock
    import com.agentclientprotocol.model.SessionId
    import com.agentclientprotocol.protocol.Protocol
    import kotlinx.coroutines.Deferred
    import kotlinx.coroutines.async
    import kotlinx.coroutines.flow.Flow
    import kotlinx.coroutines.flow.channelFlow
    import kotlinx.coroutines.sync.Mutex
    import kotlinx.coroutines.sync.withLock
    import ai.koog.utils.time.KoogClock
    import kotlinx.serialization.json.JsonElement
    -->
    ```kotlin
    class MyAgentSession(
        override val sessionId: SessionId,
        private val promptExecutor: PromptExecutor,
        private val protocol: Protocol,
        private val clock: KoogClock
    ) : AgentSession {
    
        private var agentJob: Deferred<Unit>? = null
        private val agentMutex = Mutex()
    
        override suspend fun prompt(
            content: List<ContentBlock>,
            _meta: JsonElement?
        ): Flow<Event> = channelFlow {
            val agentConfig = AIAgentConfig(
                prompt = prompt("acp") {
                    system("You are a helpful assistant.")
                }.appendPrompt(content),
                model = OpenAIModels.Chat.GPT4o,
                maxAgentIterations = 1000
            )
    
            // Ensure only one agent session runs at a time
            agentMutex.withLock {
                val agent = AIAgent(
                    promptExecutor = promptExecutor,
                    agentConfig = agentConfig
                ) {
                    install(AcpAgent) {
                        this.sessionId = this@MyAgentSession.sessionId.value
                        this.protocol = this@MyAgentSession.protocol
                        this.eventsProducer = this@channelFlow
                        this.setDefaultNotifications = true
                    }
                }

                agentJob = async { agent.run("Hello. How can you help me?") }
                agentJob?.await()
            }
        }
    
        private fun Prompt.appendPrompt(content: List<ContentBlock>): Prompt {
            return withMessages { messages ->
                messages + listOf(content.toKoogMessage(clock))
            }
        }
    
        override suspend fun cancel() {
            agentJob?.cancel()
        }
    }
    ```
    <!--- KNIT example-agent-client-protocol-02.kt -->

=== "AgentSupport"

    <!--- INCLUDE
    import ai.koog.prompt.executor.model.PromptExecutor
    import com.agentclientprotocol.agent.AgentInfo
    import com.agentclientprotocol.agent.AgentSession
    import com.agentclientprotocol.agent.AgentSupport
    import com.agentclientprotocol.client.ClientInfo
    import com.agentclientprotocol.common.Event
    import com.agentclientprotocol.common.SessionCreationParameters
    import com.agentclientprotocol.model.AgentCapabilities
    import com.agentclientprotocol.model.ContentBlock
    import com.agentclientprotocol.model.LATEST_PROTOCOL_VERSION
    import com.agentclientprotocol.model.PromptCapabilities
    import com.agentclientprotocol.model.SessionId
    import com.agentclientprotocol.protocol.Protocol
    import kotlinx.coroutines.flow.Flow
    import kotlinx.serialization.json.JsonElement
    import ai.koog.utils.time.KoogClock
    import kotlin.uuid.ExperimentalUuidApi
    import kotlin.uuid.Uuid
    class MyAgentSession(
        override val sessionId: SessionId,
        private val promptExecutor: PromptExecutor,
        private val protocol: Protocol,
        private val clock: KoogClock
    ): AgentSession {
        override suspend fun prompt(
            content: List<ContentBlock>,
            _meta: JsonElement?
        ): Flow<Event> {
            TODO("Not yet implemented")
        }
    }
    -->
    ```kotlin
    class MyAgentSupport(
        private val promptExecutor: PromptExecutor,
        private val clock: KoogClock,
        private val protocol: Protocol,
    ) : AgentSupport {
    
        override suspend fun initialize(clientInfo: ClientInfo): AgentInfo {
            return AgentInfo(
                protocolVersion = LATEST_PROTOCOL_VERSION,
                capabilities = AgentCapabilities(
                    loadSession = false, // Set to true if you implement session persistence
                    promptCapabilities = PromptCapabilities(
                        audio = false,
                        image = false,
                        embeddedContext = true
                    )
                )
            )
        }
    
        @OptIn(ExperimentalUuidApi::class)
        override suspend fun createSession(sessionParameters: SessionCreationParameters): AgentSession {
            val sessionId = SessionId(Uuid.random().toString())
            return MyAgentSession(sessionId, promptExecutor, protocol, clock)
        }
    
        override suspend fun loadSession(sessionId: SessionId, sessionParameters: SessionCreationParameters): AgentSession {
            throw UnsupportedOperationException("Session loading not implemented")
        }
    }
    ```
    <!--- KNIT example-agent-client-protocol-03.kt -->

## 事件流式传输 {id="event-streaming"}

示例中的 `AgentSession` 定义了一个返回事件 `channelFlow` 的 `prompt()` 函数。
然后，您以 `this@channelFlow` 作为 `eventsProducer` 安装 `AcpAgent` 功能。
这允许从不同的协程发送事件。

## 执行同步 {id="execution-synchronization"}

示例中的 `AgentSession` 使用互斥锁（mutex）来同步对 agent 实例的访问，
因为在上一轮执行完成之前，ACP 不应触发新的 agent 执行。
为此，创建和运行 agent 的操作发生在所定义互斥锁的 `withLock` 作用域内。

您还可以在 `channelFlow` 作用域内将 agent 作为延迟作业 `agentJob` 异步运行，
以确保 agent 不会被过早取消。

## 处理 ACP 客户端输入 {id="handling-acp-client-input"}

ACP 客户端以 [`ContentBlock`](https://agentclientprotocol.com/protocol/schema#contentblock) 对象列表的形式发送用户输入。
要在 Koog 中处理这些输入，请使用 `List<ContentBlock>.toKoogMessage()` 扩展函数
将 ACP 内容块转换为 [`Message.User`](api:prompt-model::ai.koog.prompt.message.Message.User)，
并将其追加到您的 [agent prompt](prompts/index.md) 中。

示例中的 `AgentSession` 定义了一个私有函数，用于在 ACP 会话中扩展初始 agent prompt：

<!--- INCLUDE
import ai.koog.agents.features.acp.toKoogMessage
import ai.koog.prompt.Prompt
import com.agentclientprotocol.model.ContentBlock
import ai.koog.utils.time.KoogClock

val clock: KoogClock = KoogClock.System
-->
```kotlin
private fun Prompt.appendPrompt(content: List<ContentBlock>): Prompt {
    return withMessages { messages ->
        messages + listOf(content.toKoogMessage(clock))
    }
}
```
<!--- KNIT example-agent-client-protocol-04.kt -->

!!! note

    需要一个 `KoogClock` 实例为消息添加时间戳。

要了解更多信息，请参阅[转换消息](#converting-messages)。

## 转换消息 {id="converting-messages"}

`agents-features-acp` 模块提供了扩展函数，
用于在 Koog 的内部消息类型与 [ACP 内容块](https://agentclientprotocol.com/protocol/content)之间进行无缝转换。

在接收来自 ACP 客户端的输入时，请使用以下函数：

- `List<ContentBlock>.toKoogMessage()` 将 ACP 内容块列表转换为 [`Message.User`](api:prompt-model::ai.koog.prompt.message.Message.User)
- `ContentBlock.toKoogContentPart()` 将单个 ACP 内容块转换为 [`ContentPart`](api:prompt-model::ai.koog.prompt.message.ContentPart)

使用以下函数从 Koog 消息构造 ACP 事件或内容块：

- `Message.Response.toAcpEvents()` 将 [`Message.Response`](api:prompt-model::ai.koog.prompt.message.Message.Response) 转换为 ACP 会话更新事件列表
- `ContentPart.toAcpContentBlock()` 将 [`ContentPart`](api:prompt-model::ai.koog.prompt.message.ContentPart) 转换为单个 ACP 内容块

## 处理 agent 通知 {id="handling-agent-notifications"}

默认情况下，`setDefaultNotifications` 设置为 `true`，
并且启用 ACP 的 agent 会自动处理以下通知：

- **Agent 完成**

    在 agent 成功完成时发送带有 `StopReason.END_TURN` 的 `PromptResponseEvent`

- **Agent 执行失败**

    发送带有相应停止原因的 `PromptResponseEvent`：

    - 当 agent 超过最大迭代次数时，发送 `StopReason.MAX_TURN_REQUESTS`
    - 对于其他执行失败，发送 `StopReason.REFUSAL`
  
- **LLM 响应**

    将 LLM 响应转换并作为 ACP 事件发送（文本、工具调用、推理）

- **工具调用生命周期**

    报告工具调用状态变更：

    - 工具调用开始时为 `ToolCallStatus.IN_PROGRESS`
    - 工具调用成功时为 `ToolCallStatus.COMPLETED`
    - 工具调用失败时为 `ToolCallStatus.FAILED`

如果您想要自定义通知处理，
请设置 `setDefaultNotifications = false` 并根据规范处理 agent 事件。

## 发送自定义事件 {id="sending-custom-events"}

除自动通知外，
您还可以在 agent 执行期间随时使用 `withAcpAgent` 块中的 `sendEvent` 向 ACP 客户端发送自定义事件。
这对于进度更新、自定义状态消息或计划更新非常有用。

您可以在 `AIAgentContext` 内部执行此操作，例如在节点中：

<!--- INCLUDE
import ai.koog.agents.core.dsl.builder.strategy
import ai.koog.agents.core.dsl.builder.node
import ai.koog.agents.features.acp.withAcpAgent
import com.agentclientprotocol.common.Event
import com.agentclientprotocol.model.Plan
import com.agentclientprotocol.model.SessionUpdate
import com.agentclientprotocol.protocol.sendRequest
-->
```kotlin
val plan: Plan = TODO()

val strategy = strategy<Unit, Unit>("my-strategy") {
    val node by node<Unit, Unit> {
        withAcpAgent {
            sendEvent(
                Event.SessionUpdateEvent(
                    SessionUpdate.PlanUpdate(plan.entries)
                )
            )
        }
    }
}
```
<!--- KNIT example-agent-client-protocol-05.kt -->

您还可以访问底层的 `protocol` 向客户端发送自定义请求，例如身份验证请求：

<!--- INCLUDE
import ai.koog.agents.core.dsl.builder.strategy
import ai.koog.agents.core.dsl.builder.node
import ai.koog.agents.features.acp.withAcpAgent
import com.agentclientprotocol.model.AcpMethod
import com.agentclientprotocol.model.AuthMethodId
import com.agentclientprotocol.model.AuthenticateRequest
import com.agentclientprotocol.protocol.sendRequest
-->
```kotlin
val strategy = strategy<Unit, Unit>("my-strategy") {
    val node by node<Unit, Unit> {
        withAcpAgent {
            protocol.sendRequest(
                AcpMethod.AgentMethods.Authenticate,
                AuthenticateRequest(methodId = AuthMethodId("Google"))
            )
        }
    }
}
```
<!--- KNIT example-agent-client-protocol-06.kt -->

## 示例 {id="examples"}

您可以在 Koog 仓库的 [/examples](https://github.com/JetBrains/koog/tree/develop/examples/) 下找到 Koog agent 的运行示例。

### 运行基于控制台的 ACP 客户端 {id="running-a-console-based-acp-client"}

此示例运行一个基于控制台的 ACP 客户端，该客户端与一个简单的 Koog agent 进行交互。

1. 打开 [/examples/simple-examples](https://github.com/JetBrains/koog/blob/develop/examples/simple-examples/)。
2. 有关为 LLM 提供商配置 API 密钥的信息，请参阅 [README](https://github.com/JetBrains/koog/blob/develop/examples/simple-examples/README.md)。
3. 运行 `runExampleAcpApp` Gradle 任务。
4. 当 ACP 客户端在控制台中启动时，为 agent 输入请求，例如：
    ```text
    List files in the current directory and create a new file named 'acp-test.txt' with the content 'Hello from ACP!'.
    ```
5. 观察控制台中的事件跟踪，其中显示了 Koog 事件如何转换为 ACP 事件并发送到客户端。

### 将支持 ACP 的 Koog agent 连接到 JetBrains IDE {id="connecting-an-acp-enabled-koog-agent-to-a-jetbrains-ide"}

本示例演示了如何创建支持 ACP 的 agent 并连接到 IntelliJ IDEA。

1. 打开 [/examples/acp-agent](https://github.com/JetBrains/koog/tree/develop/examples/acp-agent)。
2. 运行 `installDist` Gradle 任务。
3. 这应该会创建 agent 可执行文件：`build/install/acp-agent/bin/acp-agent`
   （Windows 下为 `acp-agent.bat`）。
4. 打开 IntelliJ IDEA（或其他 JetBrains IDE）。
5. 转到 **AI Chat** > **Options** > **Add Custom Agent**。
6. 在打开的 `acp.json` 文件中，粘贴以下内容：

    ```json
    {
        "agent_servers": {
            "Koog Agent": {
                "command": "/absolute/path/to/acp-agent/build/install/acp-agent/bin/acp-agent",
                "args": [],
                "env": {
                    "OPENAI_API_KEY": "paste-your-api-key-here"
                }
            }
        }
    }
    ```

    配置形参：

    - `agent_servers`：包含一个或多个 agent 配置的对象
    - `Koog Agent`：显示在 IDE 的 agent 选择器中的显示名称
    - `command`：agent 可执行文件的绝对路径
    - `args`：命令行实参（对于此 agent 为空）
    - `env`：传递给 agent 进程的环境变量（本例中为 OpenAI API 密钥）

7. 该 agent 应可在 **AI Chat** 工具窗口中使用。

要了解有关向 IDE 添加自定义 agent 的更多信息，
请参阅 [AI Assistant 文档](https://www.jetbrains.com/help/ai-assistant/acp.html#add-custom-agent)
以及[此博客文章](https://blog.jetbrains.com/ai/2026/02/koog-x-acp-connect-an-agent-to-your-ide-and-more/)。

[Agent Client Protocol]: https://agentclientprotocol.com
[ACP Kotlin SDK]: https://github.com/agentclientprotocol/kotlin-sdk