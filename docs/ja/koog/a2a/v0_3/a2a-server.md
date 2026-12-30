---
status: deprecated
---

# A2A 0.3 サーバー

--8<-- "a2a-snippets.md:v0_3-deprecated"

--8<-- "versioning-snippets.md:beta"

A2A サーバーを使用すると、標準化された A2A（Agent-to-Agent）プロトコルを介して AI エージェントを公開できます。[A2A プロトコル仕様](https://a2a-protocol.org/latest/specification/)の完全な実装を提供し、クライアントリクエストの処理、エージェントロジックの実行、複雑なタスクライフサイクルの管理、およびリアルタイムストリーミングレスポンスのサポートを行います。

## 依存関係 {id="dependencies"}

プロジェクトで A2A サーバーを使用するには、`build.gradle.kts` に以下の依存関係を追加します。

```kotlin
dependencies {
    // Core A2A server library
    implementation("ai.koog:a2a-v0_3-server:$koogVersion")

    // HTTP JSON-RPC transport (most common)
    implementation("ai.koog:a2a-v0_3-transport-server-jsonrpc-http:$koogVersion")

    // Ktor server engine (choose one that fits your needs)
    implementation("io.ktor:ktor-server-netty:$ktorVersion")
}
```

<!--- CLEAR -->

## 概要 {id="overview"}

A2A サーバーは、A2A プロトコルトランスポート層とカスタムエージェントロジックの間のブリッジとして機能します。
プロトコルへの準拠を維持し、堅牢なセッション管理を提供しながら、リクエストのライフサイクル全体をオーケストレーションします。

## コアコンポーネント {id="core-components"}

### A2AServer {id="a2aserver"}

完全な A2A プロトコルを実装するメインのサーバークラスです。以下を行う中央コーディネーターとして機能します。

- プロトコル仕様に対する受信リクエストの**検証**
- 同時実行セッションとタスクライフサイクルの**管理**
- トランスポート層、ストレージ層、ビジネスロジック層の間の通信の**オーケストレーション**
- メッセージ送信、タスク照会、キャンセル、プッシュ通知といったすべてのプロトコル操作の**処理**

`A2AServer` は 2 つの必須パラメーターを受け取ります。

* `AgentExecutor`: エージェントのビジネスロジック実装を定義
* `AgentCard`: エージェントの機能とメタデータを定義

また、ストレージやトランスポートの動作をカスタマイズするために使用できる、多数のオプションパラメーターも受け取ります。

### AgentExecutor {id="agentexecutor"}

`AgentExecutor` インターフェースは、エージェントのコアビジネスロジックを実装する場所です。
A2A プロトコルと特定の AI エージェント機能の間のブリッジとして機能します。
エージェントの実行を開始するには、エージェントのロジックを定義する `execute` メソッドを実装する必要があります。
エージェントをキャンセルするには、`cancel` メソッドを実装する必要があります。

<!--- INCLUDE
import ai.koog.a2a.v0_3.model.MessageSendParams
import ai.koog.a2a.v0_3.model.TaskIdParams
import ai.koog.a2a.v0_3.server.agent.AgentExecutor
import ai.koog.a2a.v0_3.server.session.RequestContext
import ai.koog.a2a.v0_3.server.session.SessionEventProcessor
import kotlinx.coroutines.Deferred

-->
```kotlin
class MyAgentExecutor : AgentExecutor {
    override suspend fun execute(
        context: RequestContext<MessageSendParams>,
        eventProcessor: SessionEventProcessor
    ) {
        // Agent logic here
    }

    override suspend fun cancel(
        context: RequestContext<TaskIdParams>,
        eventProcessor: SessionEventProcessor,
        agentJob: Deferred<Unit>?
    ) {
        // Cancel agent here, optional
    }
}
```
<!--- KNIT example-agent-to-agent-legacy-server-01.kt -->

`RequestContext` は、現在のセッションの `contextId` や `taskId`、送信された `message`、リクエストの `params` を含む、現在のリクエストに関する豊富な情報を提供します。

`SessionEventProcessor` はクライアントと通信します。

- **`sendMessage(message)`**: 即時レスポンスを送信（チャット形式のインタラクション）
- **`sendTaskEvent(event)`**: タスク関連の更新を送信（長時間実行されるオペレーション）

<!--- INCLUDE
import ai.koog.a2a.v0_3.model.Message
import ai.koog.a2a.v0_3.model.MessageSendParams
import ai.koog.a2a.v0_3.model.Role
import ai.koog.a2a.v0_3.model.TaskState
import ai.koog.a2a.v0_3.model.TaskStatus
import ai.koog.a2a.v0_3.model.TaskStatusUpdateEvent
import ai.koog.a2a.v0_3.model.TextPart
import ai.koog.a2a.v0_3.server.session.RequestContext
import ai.koog.a2a.v0_3.server.session.SessionEventProcessor
import kotlin.time.Clock

fun generateId(): String = "message-id"

// A stand-in for the progress message, which the snippet leaves out
fun Message(): Message = Message(messageId = generateId(), role = Role.Agent, parts = emptyList())

suspend fun sendEvents(context: RequestContext<MessageSendParams>, eventProcessor: SessionEventProcessor) {
-->
<!--- SUFFIX
}
-->
```kotlin
// For immediate responses (like chatbots)
eventProcessor.sendMessage(
    Message(
        messageId = generateId(),
        role = Role.Agent,
        parts = listOf(TextPart("Here's your answer!")),
        contextId = context.contextId
    )
)

// For task-based operations
eventProcessor.sendTaskEvent(
    TaskStatusUpdateEvent(
        contextId = context.contextId,
        taskId = context.taskId,
        status = TaskStatus(
            state = TaskState.Working,
            message = Message(/* progress update */),
            timestamp = Clock.System.now()
        ),
        final = false  // More updates to come
    )
)
```
<!--- KNIT example-agent-to-agent-legacy-server-02.kt -->

### AgentCard {id="agentcard"}

`AgentCard` は、エージェントの自己記述的なマニフェストとして機能します。エージェントができること、エージェントと通信する方法、および必要なセキュリティ要件をクライアントに伝えます。

<!--- INCLUDE
import ai.koog.a2a.v0_3.model.APIKeySecurityScheme
import ai.koog.a2a.v0_3.model.AgentCapabilities
import ai.koog.a2a.v0_3.model.AgentCard
import ai.koog.a2a.v0_3.model.AgentInterface
import ai.koog.a2a.v0_3.model.AgentProvider
import ai.koog.a2a.v0_3.model.AgentSkill
import ai.koog.a2a.v0_3.model.HTTPAuthSecurityScheme
import ai.koog.a2a.v0_3.model.In
import ai.koog.a2a.v0_3.model.TransportProtocol

-->
```kotlin
val agentCard = AgentCard(
    // Basic Identity
    name = "Advanced Recipe Assistant",
    description = "AI agent specialized in cooking advice, recipe generation, and meal planning",
    version = "2.1.0",
    protocolVersion = "0.3.0",

    // Communication Settings
    url = "https://api.example.com/a2a",
    preferredTransport = TransportProtocol.JSONRPC,

    // Optional: Multiple transport support
    additionalInterfaces = listOf(
        AgentInterface("https://api.example.com/a2a", TransportProtocol.JSONRPC),
    ),

    // Capabilities Declaration
    capabilities = AgentCapabilities(
        streaming = true,              // Support real-time responses
        pushNotifications = true,      // Send async notifications
        stateTransitionHistory = true  // Maintain task history
    ),

    // Content Type Support
    defaultInputModes = listOf("text/plain", "text/markdown", "image/jpeg"),
    defaultOutputModes = listOf("text/plain", "text/markdown", "application/json"),

    // Define available security schemes
    securitySchemes = mapOf(
        "bearer" to HTTPAuthSecurityScheme(
            scheme = "Bearer",
            bearerFormat = "JWT",
            description = "JWT token authentication"
        ),
        "api-key" to APIKeySecurityScheme(
            `in` = In.Header,
            name = "X-API-Key",
            description = "API key for service authentication"
        )
    ),

    // Specify security requirements (logical OR of requirements)
    security = listOf(
        mapOf("bearer" to listOf("read", "write")),  // Option 1: JWT with read/write scopes
        mapOf("api-key" to emptyList())              // Option 2: API key
    ),

    // Enable extended card for authenticated users
    supportsAuthenticatedExtendedCard = true,
    
    // Skills/Capabilities
    skills = listOf(
        AgentSkill(
            id = "recipe-generation",
            name = "Recipe Generation",
            description = "Generate custom recipes based on ingredients, dietary restrictions, and preferences",
            tags = listOf("cooking", "recipes", "nutrition"),
            examples = listOf(
                "Create a vegan pasta recipe with mushrooms",
                "I have chicken, rice, and vegetables. What can I make?"
            )
        ),
        AgentSkill(
            id = "meal-planning",
            name = "Meal Planning",
            description = "Plan weekly meals and generate shopping lists",
            tags = listOf("meal-planning", "nutrition", "shopping")
        )
    ),

    // Optional: Branding
    iconUrl = "https://example.com/agent-icon.png",
    documentationUrl = "https://docs.example.com/recipe-agent",
    provider = AgentProvider(
        organization = "CookingAI Inc.",
        url = "https://cookingai.com"
    )
)
```
<!--- KNIT example-agent-to-agent-legacy-server-03.kt -->

### トランスポート層 {id="transport-layer"}

A2A 自体は、クライアントと通信するための複数のトランスポートプロトコルをサポートしています。
現在、Koog は HTTP 経由の JSON-RPC サーバートランスポートの実装を提供しています。

#### HTTP JSON-RPC トランスポート {id="http-json-rpc-transport"}

<!--- INCLUDE
import ai.koog.a2a.v0_3.server.A2AServer
import ai.koog.a2a.v0_3.transport.server.jsonrpc.http.HttpJSONRPCServerTransport
import io.ktor.server.cio.CIO

suspend fun startTransport(server: A2AServer) {
-->
<!--- SUFFIX
}
-->
```kotlin
val transport = HttpJSONRPCServerTransport(server)
transport.start(
    engineFactory = CIO,           // Ktor engine (CIO, Netty, Jetty)
    port = 8080,                   // Server port
    path = "/a2a",                 // API endpoint path
    wait = true                    // Block until server stops
)
```
<!--- KNIT example-agent-to-agent-legacy-server-04.kt -->

### ストレージ {id="storage"}

A2A サーバーは、異なる種類のデータを分離するプラグ可能なストレージアーキテクチャを採用しています。
すべてのストレージ実装はオプションであり、開発用としてデフォルトでインメモリのバリアントが使用されます。

- **TaskStorage**: タスクライフサイクル管理 - タスクの状態、履歴、およびアーティファクトを保存および管理します
- **MessageStorage**: 会話履歴 - 会話コンテキスト内のメッセージ履歴を管理します
- **PushNotificationConfigStorage**: Webhook 管理 - 非同期通知用の Webhook 構成を管理します

## クイックスタート {id="quickstart"}

### 1. AgentCard の作成 {id="1-create-agentcard"}
エージェントの機能とメタデータを定義します。
<!--- INCLUDE
import ai.koog.a2a.v0_3.model.AgentCapabilities
import ai.koog.a2a.v0_3.model.AgentCard
import ai.koog.a2a.v0_3.model.AgentSkill
import ai.koog.a2a.v0_3.model.TransportProtocol

-->
```kotlin
val agentCard = AgentCard(
    name = "IO Assistant",
    description = "AI agent specialized in input modification",
    version = "2.1.0",
    protocolVersion = "0.3.0",

    // Communication Settings
    url = "https://api.example.com/a2a",
    preferredTransport = TransportProtocol.JSONRPC,

    // Capabilities Declaration
    capabilities =
        AgentCapabilities(
            streaming = true,              // Support real-time responses
            pushNotifications = true,      // Send async notifications
            stateTransitionHistory = true  // Maintain task history
        ),

    // Content Type Support
    defaultInputModes = listOf("text/plain", "text/markdown", "image/jpeg"),
    defaultOutputModes = listOf("text/plain", "text/markdown", "application/json"),

    // Skills/Capabilities
    skills = listOf(
        AgentSkill(
            id = "echo",
            name = "echo",
            description = "Echoes back user messages",
            tags = listOf("io"),
        )
    )
)
```
<!--- KNIT example-agent-to-agent-legacy-server-05.kt -->

### 2. AgentExecutor の作成 {id="2-create-an-agentexecutor"}
エグゼキューター内でエージェントロジックを実装し、受信リクエストを処理してレスポンスを送信します。

<!--- INCLUDE
import ai.koog.a2a.v0_3.model.Message
import ai.koog.a2a.v0_3.model.MessageSendParams
import ai.koog.a2a.v0_3.model.Role
import ai.koog.a2a.v0_3.model.TextPart
import ai.koog.a2a.v0_3.server.agent.AgentExecutor
import ai.koog.a2a.v0_3.server.session.RequestContext
import ai.koog.a2a.v0_3.server.session.SessionEventProcessor
import java.util.UUID

-->
```kotlin
class EchoAgentExecutor : AgentExecutor {
    override suspend fun execute(
        context: RequestContext<MessageSendParams>,
        eventProcessor: SessionEventProcessor
    ) {
        val userMessage = context.params.message
        val userText = userMessage.parts
            .filterIsInstance<TextPart>()
            .joinToString(" ") { it.text }

        // Echo the user's message back
        val response = Message(
            messageId = UUID.randomUUID().toString(),
            role = Role.Agent,
            parts = listOf(TextPart("You said: $userText")),
            contextId = context.contextId,
            taskId = context.taskId
        )

        eventProcessor.sendMessage(response)
    }
}
```
<!--- KNIT example-agent-to-agent-legacy-server-06.kt -->

### 2. サーバーの作成 {id="2-create-the-server"}
エージェントエグゼキューターとエージェントカードをサーバーに渡します。

<!--- INCLUDE
import ai.koog.a2a.v0_3.model.AgentCard
import ai.koog.a2a.v0_3.model.MessageSendParams
import ai.koog.a2a.v0_3.server.A2AServer
import ai.koog.a2a.v0_3.server.agent.AgentExecutor
import ai.koog.a2a.v0_3.server.session.RequestContext
import ai.koog.a2a.v0_3.server.session.SessionEventProcessor

val agentCard: AgentCard get() = TODO()

class EchoAgentExecutor : AgentExecutor {
    override suspend fun execute(
        context: RequestContext<MessageSendParams>,
        eventProcessor: SessionEventProcessor
    ) {
    }
}

-->
```kotlin
val server = A2AServer(
    agentExecutor = EchoAgentExecutor(),
    agentCard = agentCard
)
```
<!--- KNIT example-agent-to-agent-legacy-server-07.kt -->

### 3. トランスポート層の追加 {id="3-add-transport-layer"}
トランスポート層を作成し、サーバーを起動します。
<!--- INCLUDE
import ai.koog.a2a.v0_3.server.A2AServer
import ai.koog.a2a.v0_3.transport.server.jsonrpc.http.HttpJSONRPCServerTransport
import io.ktor.server.cio.CIO

suspend fun startServer(server: A2AServer) {
-->
<!--- SUFFIX
}
-->
```kotlin
// HTTP JSON-RPC transport
val transport = HttpJSONRPCServerTransport(server)
transport.start(
    engineFactory = CIO,
    port = 8080,
    path = "/agent",
    wait = true
)
```
<!--- KNIT example-agent-to-agent-legacy-server-08.kt -->

## エージェント実装パターン {id="agent-implementation-patterns"}

### 単純な応答エージェント {id="simple-response-agent"}
エージェントが単一のメッセージにのみ応答する必要がある場合は、単純なエージェントとして実装できます。
エージェントの実行ロジックが複雑でなく、時間がかからない場合にも使用できます。

<!--- INCLUDE
import ai.koog.a2a.v0_3.model.Message
import ai.koog.a2a.v0_3.model.MessageSendParams
import ai.koog.a2a.v0_3.model.Role
import ai.koog.a2a.v0_3.model.TextPart
import ai.koog.a2a.v0_3.server.agent.AgentExecutor
import ai.koog.a2a.v0_3.server.session.RequestContext
import ai.koog.a2a.v0_3.server.session.SessionEventProcessor
import java.util.UUID

-->
```kotlin
class SimpleAgentExecutor : AgentExecutor {
    override suspend fun execute(
        context: RequestContext<MessageSendParams>,
        eventProcessor: SessionEventProcessor
    ) {
        val response = Message(
            messageId = UUID.randomUUID().toString(),
            role = Role.Agent,
            parts = listOf(TextPart("Hello from agent!")),
            contextId = context.contextId,
            taskId = context.taskId
        )

        eventProcessor.sendMessage(response)
    }
}
```
<!--- KNIT example-agent-to-agent-legacy-server-09.kt -->

### タスクベースのエージェント {id="task-based-agent"}
エージェントの実行ロジックが複雑で複数のステップが必要な場合は、タスクベースのエージェントとして実装できます。
また、エージェントの実行ロジックに時間がかかり、中断（サスペンド）を伴う処理がある場合にも使用できます。
<!--- INCLUDE
import ai.koog.a2a.v0_3.model.MessageSendParams
import ai.koog.a2a.v0_3.model.TaskState
import ai.koog.a2a.v0_3.model.TaskStatus
import ai.koog.a2a.v0_3.model.TaskStatusUpdateEvent
import ai.koog.a2a.v0_3.server.agent.AgentExecutor
import ai.koog.a2a.v0_3.server.session.RequestContext
import ai.koog.a2a.v0_3.server.session.SessionEventProcessor
import kotlin.time.Clock

-->
```kotlin
class TaskAgentExecutor : AgentExecutor {
    override suspend fun execute(
        context: RequestContext<MessageSendParams>,
        eventProcessor: SessionEventProcessor
    ) {
        // Send working status
        eventProcessor.sendTaskEvent(
            TaskStatusUpdateEvent(
                contextId = context.contextId,
                taskId = context.taskId,
                status = TaskStatus(
                    state = TaskState.Working,
                    timestamp = Clock.System.now()
                ),
                final = false
            )
        )

        // Do work...

        // Send completion
        eventProcessor.sendTaskEvent(
            TaskStatusUpdateEvent(
                contextId = context.contextId,
                taskId = context.taskId,
                status = TaskStatus(
                    state = TaskState.Completed,
                    timestamp = Clock.System.now()
                ),
                final = true
            )
        )
    }
}
```
<!--- KNIT example-agent-to-agent-legacy-server-10.kt -->