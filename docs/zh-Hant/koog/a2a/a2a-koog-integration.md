---
status: beta
---

# A2A 與 Koog 整合

--8<-- "versioning-snippets.md:beta"

Koog 在兩個方向上整合了 A2A 通訊協定與 Koog agent：

* **透過 A2A 提供 Koog agent 服務。** 在 A2A [agent 執行器](server/agent-executor.md)內執行 Koog agent，以便任何 A2A 用戶端都能與其通訊。
* **從 Koog agent 呼叫 A2A agent。** 為 Koog agent 提供一組 [A2A 用戶端](client/index.md)，以便其節點可以向遠端 A2A agent 發送訊息。

此整合包含兩個 agent 特性與一組訊息轉換器。它不會新增任何節點：你需要依照[編寫你自己的節點](#write-your-own-nodes)中的說明，自行編寫工作流程所需的節點。
本頁面假設你已了解如何設定 [A2A 伺服器](server/index.md)與 [A2A 用戶端](client/index.md)。
如果還不了解，請從[快速入門指南](getting-started.md)開始。

| 模組 | 用途 |
|------------------------------|---------------------------------------------------------------------------------------------------|
| `agents-features-a2a-server` | `A2AAgentServer` 特性：讓 agent 的節點能夠存取該 agent 執行所在的 A2A turn。 |
| `agents-features-a2a-client` | `A2AAgentClient` 特性：讓 agent 的節點能夠存取一組 `A2AClient`。 |
| `agents-features-a2a-core` | A2A 訊息與 Koog 訊息之間的轉換器。已包含在上述兩個特性模組中。 |

## 相依性 {id="dependencies"}

A2A 相依性**並未**包含在 `koog-agents` 中。請根據你的使用案例將相應模組新增至你的 `build.gradle.kts`。

若要透過 A2A 提供 Koog agent 服務：

```kotlin
dependencies {
    // Koog A2A 伺服器整合特性，包含 A2A 伺服器與轉換器
    implementation("ai.koog:agents-features-a2a-server:$koogVersion")

    // HTTP JSON-RPC 傳輸
    implementation("ai.koog:a2a-transport-server-jsonrpc-http:$koogVersion")

    // Ktor 伺服器引擎（選擇符合你需求的引擎）以及用於串流的 Server-Sent Events
    implementation("io.ktor:ktor-server-cio:$ktorVersion")
    implementation("io.ktor:ktor-server-sse:$ktorVersion")
}
```

<!--- CLEAR -->

若要從 Koog agent 呼叫 A2A agent：

```kotlin
dependencies {
    // Koog A2A 用戶端整合特性，包含 A2A 用戶端與轉換器
    implementation("ai.koog:agents-features-a2a-client:$koogVersion")

    // HTTP JSON-RPC 傳輸
    implementation("ai.koog:a2a-transport-client-jsonrpc-http:$koogVersion")

    // Ktor 用戶端引擎（選擇符合你需求的引擎）
    implementation("io.ktor:ktor-client-cio:$ktorVersion")
}
```

<!--- CLEAR -->

## 透過 A2A 提供 Koog agent 服務 {id="serve-a-koog-agent-over-a2a"}

[`A2AAgentServer`](api:agents-features-a2a-server::ai.koog.agents.a2a.server.feature.A2AAgentServer) 特性持有 agent 執行所在的 A2A turn 的兩個物件：

* `context`：包含請求、context 與 task ID，以及儲存的 task（如果訊息延續了該 task）的 [`RequestContext`](api:a2a-server::ai.koog.a2a.server.turn.RequestContext)。
* `eventProcessor`：agent 發送事件至其的 [`TurnEventProcessor`](api:a2a-server::ai.koog.a2a.server.turn.TurnEventProcessor)。

agent 的任何節點都可以透過 `withA2AAgentServer { context / eventProcessor }` 讀取它們。關於 context 與 processor 提供的功能，請參閱 [Agent 執行器](server/agent-executor.md)。

### 在執行器中安裝特性 {id="install-the-feature-in-an-executor"}

一個 turn 即為一次 `AgentExecutor.execute` 呼叫，因此特性必須在執行器內安裝：為每個 turn 建立 agent，並使用該 turn 的 `context` 與 `eventProcessor` 安裝 `A2AAgentServer`，然後執行該 agent 直至完成。
請勿在不同 turn 之間共用同一個 agent，因為該特性是繫結到單一 turn 的。

以下範例使用具有圖形策略（graph strategy）的 agent，該策略將在下一節中定義。

<!--- INCLUDE
import ai.koog.a2a.model.SendMessageRequest
import ai.koog.a2a.model.TextPart
import ai.koog.a2a.server.agent.AgentExecutor
import ai.koog.a2a.server.turn.RequestContext
import ai.koog.a2a.server.turn.TurnEventProcessor
import ai.koog.agents.a2a.server.feature.A2AAgentServer
import ai.koog.agents.core.agent.AIAgent
import ai.koog.agents.core.dsl.builder.strategy
import ai.koog.prompt.executor.clients.openai.OpenAIModels
import ai.koog.prompt.executor.llms.all.simpleOpenAIExecutor

val a2aStrategy = strategy<String, String>("a2a-agent") {
    nodeStart then nodeFinish
}

-->
```kotlin
class KoogAgentExecutor : AgentExecutor {
    private val promptExecutor = simpleOpenAIExecutor(System.getenv("OPENAI_API_KEY"))

    override suspend fun execute(
        context: RequestContext<SendMessageRequest>,
        eventProcessor: TurnEventProcessor
    ) {
        // 為每個 turn 建立 agent，以便取得該 turn 的 context 與 event processor
        val agent = AIAgent(
            promptExecutor = promptExecutor,
            llmModel = OpenAIModels.Chat.GPT4o,
            strategy = a2aStrategy,
        ) {
            install(A2AAgentServer) {
                this.context = context
                this.eventProcessor = eventProcessor
            }
        }

        // 當 execute 返回時 turn 即結束，因此請執行 agent 直至完成
        agent.run(context.params.message.parts.filterIsInstance<TextPart>().joinToString("\n") { it.text })
    }
}
```
<!--- KNIT example-agent-to-agent-koog-integration-01.kt -->

### 從節點發送事件 {id="send-events-from-nodes"}

agent 透過從其節點發送事件來向用戶端回報進度。事件的規則與任何[執行器](server/agent-executor.md#send-events)相同：

* 在 agent 完成前，發送一個終止任務狀態（例如 `TASK_STATE_COMPLETED`），或中斷狀態（例如 `TASK_STATE_INPUT_REQUIRED`）。
* `Message` 回覆會關閉 turn，且僅允許在未延續任務的 turn 中使用。

發送事件的一種便利方式是**節點工廠 (node factory)**：這是一個傳回節點的函式，方便你在多個策略中重複使用。下方的工廠會在 agent 開始運作時建立任務，並在取得 agent 的回覆時完成任務。

<!--- INCLUDE
import ai.koog.a2a.model.TaskState
import ai.koog.a2a.model.TextPart
import ai.koog.a2a.server.turn.agentMessage
import ai.koog.a2a.server.turn.sendStatusUpdate
import ai.koog.a2a.server.turn.sendTask
import ai.koog.agents.a2a.server.feature.withA2AAgentServer
import ai.koog.agents.core.dsl.builder.AIAgentNodeDelegate
import ai.koog.agents.core.dsl.builder.node

-->
```kotlin
fun nodeStartA2ATask(name: String? = null): AIAgentNodeDelegate<String, String> =
    node(name) { input ->
        withA2AAgentServer {
            eventProcessor.sendTask(TaskState.TASK_STATE_WORKING)
        }
        input
    }

fun nodeCompleteA2ATask(name: String? = null): AIAgentNodeDelegate<String, String> =
    node(name) { answer ->
        withA2AAgentServer {
            eventProcessor.sendStatusUpdate(
                TaskState.TASK_STATE_COMPLETED,
                eventProcessor.agentMessage(listOf(TextPart(answer))),
            )
        }
        answer
    }
```
<!--- KNIT example-agent-to-agent-koog-integration-02.kt -->

在策略中搭配執行具體工作的節點使用這些工廠：

<!--- INCLUDE
import ai.koog.agents.core.dsl.builder.AIAgentNodeDelegate
import ai.koog.agents.core.dsl.builder.node
import ai.koog.agents.core.dsl.builder.strategy

fun nodeStartA2ATask(name: String? = null): AIAgentNodeDelegate<String, String> = node(name) { it }

fun nodeCompleteA2ATask(name: String? = null): AIAgentNodeDelegate<String, String> = node(name) { it }

-->
```kotlin
val a2aStrategy = strategy<String, String>("a2a-agent") {
    val startTask by nodeStartA2ATask()

    val askLLM by node<String, String> { question ->
        llm.writeSession {
            appendPrompt { user(question) }
            requestLLMWithoutTools().textContent()
        }
    }

    val completeTask by nodeCompleteA2ATask()

    nodeStart then startTask then askLLM then completeTask then nodeFinish
}
```
<!--- KNIT example-agent-to-agent-koog-integration-03.kt -->

### 提供執行器服務 {id="serve-the-executor"}

將執行器傳遞給 `A2AServer` 並透過 HTTP 提供服務，完全如同[快速入門指南](getting-started.md#serve-the-agent-over-http)所述。有關伺服器的選項，請參閱 [A2A 伺服器](server/index.md)。

<!--- INCLUDE
import ai.koog.a2a.consts.A2APaths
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
import ai.koog.a2a.transport.jsonrpc.JsonRpcServerTransport
import ai.koog.a2a.transport.server.jsonrpc.http.a2aAgentCardRoute
import ai.koog.a2a.transport.server.jsonrpc.http.a2aJsonRpcTransportRoute
import io.ktor.server.application.install
import io.ktor.server.cio.CIO
import io.ktor.server.engine.embeddedServer
import io.ktor.server.routing.routing
import io.ktor.server.sse.SSE

class KoogAgentExecutor : AgentExecutor {
    override suspend fun execute(context: RequestContext<SendMessageRequest>, eventProcessor: TurnEventProcessor) {}
}

private val agentCard = AgentCard(
    name = "Koog Agent",
    description = "A Koog agent served over A2A",
    version = "1.0.0",
    supportedInterfaces = listOf(
        AgentInterface(
            url = "http://localhost:9999/a2a",
            protocolBinding = TransportProtocol.JSONRPC,
            protocolVersion = "1.0",
        )
    ),
    capabilities = AgentCapabilities(streaming = true),
    defaultInputModes = listOf("text/plain"),
    defaultOutputModes = listOf("text/plain"),
    skills = listOf(
        AgentSkill(
            id = "answer",
            name = "Answer",
            description = "Answers questions",
            tags = listOf("answer"),
        )
    ),
)

-->
```kotlin
fun main() {
    val a2aServer = A2AServer(
        agentExecutor = KoogAgentExecutor(),
        agentCard = agentCard,
    )
    val transport = JsonRpcServerTransport(a2aServer)

    embeddedServer(CIO, port = 9999) {
        install(SSE) // 串流所需

        routing {
            a2aJsonRpcTransportRoute("/a2a", transport)
            a2aAgentCardRoute(A2APaths.AGENT_CARD_WELL_KNOWN_PATH, agentCard)
        }
    }.start(wait = true)
}
```
<!--- KNIT example-agent-to-agent-koog-integration-04.kt -->

### 保留對話 {id="keep-the-conversation"}

A2A 伺服器不會保留 agent 的對話記錄，該特性本身也不會。如果你的 agent 需要跨訊息的記憶能力，請在執行器中將 [`ContextMessageStorage`](api:a2a-server::ai.koog.a2a.server.messages.ContextMessageStorage) 繫結至該 turn 的 context，並傳遞給你的節點，正如 `simplejoke` 與 `advancedjoke` [範例](#examples)中所做的那樣。
下方的轉換器會將儲存的 A2A 訊息轉換為用於提示詞（prompt）的 Koog 訊息。關於儲存庫本身，請參閱[對話記憶](server/agent-executor.md#conversation-memory)。

<!--- CLEAR -->

## 從 Koog agent 呼叫 A2A agent {id="call-a2a-agents-from-a-koog-agent"}

[`A2AAgentClient`](api:agents-features-a2a-client::ai.koog.agents.a2a.client.feature.A2AAgentClient) 特性持有一個 [`A2AClient`](api:a2a-client::ai.koog.a2a.client.A2AClient) 的映射表（map），以你自訂的 agent ID 作為鍵。
agent 的任何節點都可以透過 `withA2AAgentClient { a2aClientOrThrow(agentId) }` 取得用戶端；如果未註冊該 ID 的用戶端，則會擲出 `NoSuchElementException`。

你需要自行建立並設定用戶端（如 [A2A 用戶端](client/index.md)所述），且必須自行關閉它們：該特性不會負責關閉它們。請依照[呼叫與串流](client/calls.md)中的說明使用用戶端。

以下範例編寫了一個節點工廠，將問題發送給遠端 agent 並傳回其回覆文字，同時展示了使用該工廠的策略，以及安裝了該用戶端的 agent。遠端 agent 可能會以 `Message` 或 `Task` 回應，因此節點會同時處理這兩種情況。

<!--- INCLUDE
import ai.koog.a2a.client.A2AClient
import ai.koog.a2a.client.UrlAgentCardResolver
import ai.koog.a2a.model.Message
import ai.koog.a2a.model.Role
import ai.koog.a2a.model.SendMessageRequest
import ai.koog.a2a.model.Task
import ai.koog.a2a.model.TextPart
import ai.koog.a2a.model.TransportProtocol
import ai.koog.a2a.transport.client.jsonrpc.http.HttpJsonRpcClientTransport
import ai.koog.a2a.validation.hasMajorVersion
import ai.koog.agents.a2a.client.feature.A2AAgentClient
import ai.koog.agents.a2a.client.feature.a2aClientOrThrow
import ai.koog.agents.a2a.client.feature.withA2AAgentClient
import ai.koog.agents.core.agent.AIAgent
import ai.koog.agents.core.dsl.builder.AIAgentNodeDelegate
import ai.koog.agents.core.dsl.builder.node
import ai.koog.agents.core.dsl.builder.strategy
import ai.koog.prompt.executor.clients.openai.OpenAIModels
import ai.koog.prompt.executor.llms.all.simpleOpenAIExecutor
import kotlin.uuid.ExperimentalUuidApi
import kotlin.uuid.Uuid

-->
```kotlin
@OptIn(ExperimentalUuidApi::class)
fun nodeAskA2AAgent(agentId: String, name: String? = null): AIAgentNodeDelegate<String, String> =
    node(name) { question ->
        withA2AAgentClient {
            val request = SendMessageRequest(
                message = Message(
                    messageId = Uuid.random().toString(),
                    role = Role.ROLE_USER,
                    parts = listOf(TextPart(question)),
                )
            )

            val parts = when (val response = a2aClientOrThrow(agentId).sendMessage(request)) {
                is Message -> response.parts
                is Task -> response.status.message?.parts.orEmpty()
            }

            parts.filterIsInstance<TextPart>().joinToString("\n") { it.text }
        }
    }

val askRemoteStrategy = strategy<String, String>("ask-remote-agent") {
    val askJokeAgent by nodeAskA2AAgent("jokes")

    val retell by node<String, String> { joke ->
        llm.writeSession {
            appendPrompt { user("Retell this joke in one sentence: $joke") }
            requestLLMWithoutTools().textContent()
        }
    }

    nodeStart then askJokeAgent then retell then nodeFinish
}

suspend fun main() {
    val agentCard = UrlAgentCardResolver(baseUrl = "http://localhost:9999").use { it.resolve() }
    val agentInterface = agentCard.supportedInterfaces.first {
        it.protocolBinding == TransportProtocol.JSONRPC && hasMajorVersion(it.protocolVersion, major = 1)
    }
    val transport = HttpJsonRpcClientTransport(agentInterface)

    A2AClient(card = agentCard, transport = transport).use { jokeClient ->
        val agent = AIAgent(
            promptExecutor = simpleOpenAIExecutor(System.getenv("OPENAI_API_KEY")),
            llmModel = OpenAIModels.Chat.GPT4o,
            strategy = askRemoteStrategy,
        ) {
            install(A2AAgentClient) {
                a2aClients = mapOf("jokes" to jokeClient)
            }
        }

        println(agent.run("Tell me a joke about Kotlin"))
    }
}
```
<!--- KNIT example-agent-to-agent-koog-integration-05.kt -->

## 編寫你自己的節點 {id="write-your-own-nodes"}

這些特性提供了對 A2A turn 及 A2A 用戶端的存取權限，但 Koog agent 如何使用它們取決於你的工作流程。
這就是為什麼此整合沒有提供現成的節點：請針對你的 agent 量身打造節點與節點工廠函式，並將 agent 的 A2A 特有邏輯放入其中。
如果你曾使用過 0.3 整合中的 `nodeA2A*` 節點，請參閱[從 0.3 遷移](migration-from-v0_3.md#koog-agent-features)。
節點就是一般的 Koog 節點，因此[自訂節點](../custom-nodes.md)中的所有內容均適用。

提供 A2A 服務的 agent 節點通常會執行以下操作之一：

* 讀取請求：`withA2AAgentServer { context.params.message }`，或透過 `withA2AAgentServer { context.task }` 讀取已儲存的任務。
* 將先前的訊息載入提示詞中，並使用 [`toKoogMessage`](#convert-messages) 進行轉換。
* 發送事件：建立任務、變更其狀態、發送產物（artifact），或以訊息回覆。
* 要求用戶端提供更多輸入，並結束該 turn。

下方的工廠展示了後三者：載入任務的歷程記錄、將結果作為產物發送，以及向用戶端提出問題。

<!--- INCLUDE
import ai.koog.a2a.model.TaskState
import ai.koog.a2a.model.TextPart
import ai.koog.a2a.server.turn.agentMessage
import ai.koog.a2a.server.turn.sendArtifact
import ai.koog.a2a.server.turn.sendStatusUpdate
import ai.koog.agents.a2a.core.toKoogMessage
import ai.koog.agents.a2a.server.feature.withA2AAgentServer
import ai.koog.agents.core.dsl.builder.AIAgentNodeDelegate
import ai.koog.agents.core.dsl.builder.node

-->
```kotlin
// 若訊息接續某個任務，則將該任務的歷程記錄放入提示詞中
fun nodeLoadA2ATaskHistory(name: String? = null): AIAgentNodeDelegate<String, String> =
    node(name) { input ->
        val task = withA2AAgentServer { context.task }

        if (task != null) {
            val history = (task.history.orEmpty() + listOfNotNull(task.status.message)).map { it.toKoogMessage() }

            llm.writeSession {
                appendPrompt { messages(history) }
            }
        }

        input
    }

// 將結果作為任務的產物發送，並向下傳遞
fun nodeSendA2AArtifact(artifactId: String, name: String? = null): AIAgentNodeDelegate<String, String> =
    node(name) { result ->
        withA2AAgentServer {
            eventProcessor.sendArtifact(parts = listOf(TextPart(result)), artifactId = artifactId)
        }
        result
    }

// 向用戶端提出問題；agent 必須在此節點後結束，因為該 turn 會在中斷狀態下結束
fun nodeAskA2AUser(name: String? = null): AIAgentNodeDelegate<String, Unit> =
    node(name) { question ->
        withA2AAgentServer {
            eventProcessor.sendStatusUpdate(
                TaskState.TASK_STATE_INPUT_REQUIRED,
                eventProcessor.agentMessage(listOf(TextPart(question))),
            )
        }
    }
```
<!--- KNIT example-agent-to-agent-koog-integration-06.kt -->

`advancedjoke` [範例](#examples)將這些節點結合為完整的圖形策略：它會對請求進行分類、建立任務、使用 `TASK_STATE_INPUT_REQUIRED` 要求釐清問題，並將笑話作為產物傳遞。

<!--- CLEAR -->

## 轉換訊息 {id="convert-messages"}

`agents-features-a2a-core` 模組負責在 A2A 訊息與 Koog 訊息之間進行轉換。當你需要將 A2A 訊息饋入 LLM 提示詞，或將 LLM 回應轉換為 A2A 訊息時，就會用到它。

| 函式 | 功能說明 |
|-------------------------------------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------|
| [`A2AMessage.toKoogMessage()`](api:agents-features-a2a-core::ai.koog.agents.a2a.core.toKoogMessage) | 將 A2A 訊息轉換為 Koog 的 `Message.User` 或 `Message.Assistant`。 |
| [`Message.toA2AMessage()`](api:agents-features-a2a-core::ai.koog.agents.a2a.core.toA2AMessage) | 將 Koog 的 `Message.User` 或 `Message.Assistant` 轉換為 A2A 訊息。 |
| [`Part.toKoogPart()`](api:agents-features-a2a-core::ai.koog.agents.a2a.core.toKoogPart) | 將單個 A2A 部分（part）轉換為 Koog 內容部分。 |
| [`MessagePart.ContentPart.toA2APart()`](api:agents-features-a2a-core::ai.koog.agents.a2a.core.toA2APart) | 將單個 Koog 內容部分轉換為 A2A 部分。 |

`A2AMessage` 是 `ai.koog.a2a.model.Message` 的型別別名，用於避免與 Koog 的 `Message` 發生衝突。

### 角色 {id="roles"}

| A2A 角色 | Koog 訊息 |
|-------------------|---------------------|
| `ROLE_USER` | `Message.User` |
| `ROLE_AGENT` | `Message.Assistant` |
| `ROLE_UNSPECIFIED` | 不進行轉換：`toKoogMessage` 會擲出 `IllegalArgumentException` |

若傳入 `Message.User` 和 `Message.Assistant` 以外的任何 Koog 訊息，`toA2AMessage` 都會擲出 `IllegalArgumentException`。它只會轉換訊息的內容部分（文字與附件）。

### 部分 (Parts) {id="parts"}

各部分會依序進行一對一轉換。

| A2A 部分 | Koog 部分 |
|---------------------------|---------------------------------------------------------------------------------------------------|
| `TextPart` | `MessagePart.Text` |
| 帶有 `filename` 的 `TextPart` | 帶有純文字內容的 `MessagePart.Attachment`。MIME 類型為 `mediaType` 或 `text/plain`。 |
| `DataPart` | 帶有美化格式（pretty-printed）JSON 資料的 `MessagePart.Text`。Koog 沒有結構化資料部分。 |
| `FileBytesPart` | 帶有二進位內容的 `MessagePart.Attachment` |
| `FileUrlPart` | 帶有 URL 內容的 `MessagePart.Attachment` |

對於檔案，MIME 類型為 `mediaType`；若無則為 `application/octet-stream`。附件的型別取決於 MIME 類型：

| MIME 類型 | 附件來源 |
|-----------------|--------------------------|
| `image/*` | `AttachmentSource.Image` |
| `video/*` | `AttachmentSource.Video` |
| `audio/*` | `AttachmentSource.Audio` |
| 其他任何類型 | `AttachmentSource.File` |

具有純文字內容的附件一律為 `AttachmentSource.File`。附件的 `format` 是 `filename` 的副檔名（若有），否則為 MIME 子類型：例如 `image/png` 對應為 `png`。

反向轉換會將 `MessagePart.Text` 對應到 `TextPart`，具有純文字內容的附件對應到包含該附件之 `filename` 與 `mediaType` 的 `TextPart`，二進位內容對應到 `FileBytesPart`，而 URL 內容則對應到 `FileUrlPart`。

### A2A 元資料 {id="a2a-metadata"}

Koog 訊息無法容納 A2A 訊息所包含的所有內容。轉換器會將其餘內容保留在 [`MessageA2AMetadata`](api:agents-features-a2a-core::ai.koog.agents.a2a.core.MessageA2AMetadata) 物件中，`toKoogMessage` 會將其儲存在 Koog 訊息的元資料中，鍵值為 `MESSAGE_A2A_METADATA_KEY`（`a2a_metadata`）：

| 屬性 | 內容 |
|--------------------|---------------------------------------------------------------------------------|
| `messageId` | A2A 訊息的 ID。 |
| `contextId`、`taskId` | 訊息的 context 與 task。 |
| `referenceTaskIds` | 訊息所參照的任務 ID。 |
| `metadata` | 訊息的元資料。 |
| `extensions` | 訊息擴充功能的 URI。 |
| `parts` | Koog 部分無法容納的詳細資訊，請見下文。 |

`parts` 是一個與 Koog 訊息的內容部分對齊的清單：`parts[i]` 屬於第 i 個部分。每個項目都是一個 `PartA2AMetadata`，包含 Koog 部分無法容納的 `filename`、`mediaType` 與 `metadata`；若無需儲存任何內容則為 `null`。對於轉換為附件的部分，只會儲存 `metadata`，因為附件本身已經擁有檔案名稱與 MIME 類型。

`toA2AMessage` 會讀回元資料並予以還原，因此訊息在雙向轉換（round trip）後仍能保持完整。當 Koog 部分與儲存的項目皆有值時，以 Koog 部分為準。如果內容部分的數量與 `parts` 的大小不一致（例如因為你編輯了訊息），儲存的 `parts` 將被忽略，但訊息層級的屬性仍然有效。`DataPart` 的 JSON 結構不會被還原：它會轉換回帶有 JSON 文字的 `TextPart`。

使用 `metaInfo.getA2AMetadata()` 讀取 Koog 訊息的元資料。你可以將 `MessageA2AMetadata` 傳入 `toA2AMessage(a2aMetadata)` 來覆蓋儲存的元資料，例如設定回覆的 ID（如下方範例所示）。在沒有任何元資料的情況下，`toA2AMessage` 會產生一個隨機的 `messageId`。

<!--- INCLUDE
import ai.koog.a2a.model.FileUrlPart
import ai.koog.a2a.model.Role
import ai.koog.a2a.model.SendMessageRequest
import ai.koog.a2a.model.TextPart
import ai.koog.a2a.server.turn.RequestContext
import ai.koog.a2a.server.turn.TurnEventProcessor
import ai.koog.agents.a2a.core.A2AMessage
import ai.koog.agents.a2a.core.MessageA2AMetadata
import ai.koog.agents.a2a.core.getA2AMetadata
import ai.koog.agents.a2a.core.toA2AMessage
import ai.koog.agents.a2a.core.toKoogMessage
import ai.koog.prompt.message.Message
import kotlin.uuid.ExperimentalUuidApi
import kotlin.uuid.Uuid

-->
```kotlin
fun convertIncomingMessage() {
    val a2aMessage = A2AMessage(
        messageId = "message-1",
        role = Role.ROLE_USER,
        contextId = "context-1",
        parts = listOf(
            TextPart("What is on this picture?"),
            FileUrlPart(url = "https://example.com/cat.png", filename = "cat.png", mediaType = "image/png"),
        ),
    )

    // 包含文字部分與圖片附件的 Message.User
    val koogMessage = a2aMessage.toKoogMessage()
    println(koogMessage)

    // MessageA2AMetadata(messageId = "message-1", contextId = "context-1", ...)
    println(koogMessage.metaInfo.getA2AMetadata())

    // 原始 A2A 訊息
    println(koogMessage.toA2AMessage())
}

@OptIn(ExperimentalUuidApi::class)
suspend fun replyWithLLMResponse(
    response: Message.Assistant,
    context: RequestContext<SendMessageRequest>,
    eventProcessor: TurnEventProcessor
) {
    val reply = response.toA2AMessage(
        a2aMetadata = MessageA2AMetadata(
            messageId = Uuid.random().toString(),
            contextId = context.contextId,
        )
    )

    eventProcessor.sendMessage(reply)
}
```
<!--- KNIT example-agent-to-agent-koog-integration-07.kt -->

## 範例 {id="examples"}

[A2A 範例](https://github.com/JetBrains/koog/tree/develop/examples/simple-examples/src/main/kotlin/ai/koog/agents/example/a2a)在 A2A 的兩端皆執行結合 LLM 的 Koog agent。它們使用了 OpenAI、Anthropic 與 Google 模型，因此在執行前請先設定 `OPENAI_API_KEY`、`ANTHROPIC_API_KEY` 和 `GOOGLE_API_KEY` 環境變數。請在一個終端機中啟動伺服器，並在另一個終端機中啟動用戶端。

| 範例 | 示範內容 | 執行方式 |
|-------------------------------------------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------------------------------|-------------------------------------------------------------------|
| [`simplejoke`](https://github.com/JetBrains/koog/tree/develop/examples/simple-examples/src/main/kotlin/ai/koog/agents/example/a2a/simplejoke) | 一個對話風格的笑話 agent，它以訊息進行回覆，並將每個 context 的對話保存在訊息儲存庫中。它直接呼叫 LLM 並使用轉換器，不使用特性功能。 | `./gradlew runExampleSimpleJokeAgentServer`（連接埠 9998），然後執行 `./gradlew runExampleSimpleJokeAgentClient` |
| [`advancedjoke`](https://github.com/JetBrains/koog/tree/develop/examples/simple-examples/src/main/kotlin/ai/koog/agents/example/a2a/advancedjoke) | 一個基於任務的笑話 agent，具備圖形策略並使用 `A2AAgentServer` 特性。它會要求釐清問題、將笑話作為產物傳遞，並將事件串流發送給用戶端。 | `./gradlew runExampleAdvancedJokeAgentServer`（連接埠 9999），然後執行 `./gradlew runExampleAdvancedJokeAgentClient` |

已棄用的 A2A 0.3 SDK 範例請參閱 [A2A 0.3 SDK 文件](v0_3/index.md)。