---
status: beta
---

# A2A 서버

--8<-- "versioning-snippets.md:beta"

A2A 서버는 A2A 프로토콜을 통해 에이전트를 외부에 노출합니다.
A2A 클라이언트로부터 요청을 수신하고, 에이전트 로직을 실행하며, 에이전트가 작업 중인 태스크를 추적하고,
결과를 스트리밍으로 반환합니다.
이 서버는 [A2A 프로토콜 사양](https://a2a-protocol.org/v1.0.1/specification/) 버전 1.0을 구현합니다.

최소한의 서버를 먼저 사용해 보려면 [시작하기](../getting-started.md)를 참조하세요.

## 의존성 {id="dependencies"}

A2A 의존성은 `koog-agents`에 포함되어 있지 **않습니다**. A2A 서버를 사용하려면 `build.gradle.kts`에
다음 의존성을 추가하세요:

```kotlin
dependencies {
    // A2A 서버 및 인메모리 스토리지
    implementation("ai.koog:a2a-server:$koogVersion")

    // HTTP JSON-RPC 트랜스포트 및 Ktor 라우트
    // (다른 서버 프레임워크를 사용하려면 a2a-transport-core-jsonrpc를 대신 의존성으로 추가)
    implementation("ai.koog:a2a-transport-server-jsonrpc-http:$koogVersion")

    // Ktor 서버 엔진(필요에 맞는 엔진 선택) 및 스트리밍을 위한 Server-Sent Events
    implementation("io.ktor:ktor-server-cio:$ktorVersion")
    implementation("io.ktor:ktor-server-sse:$ktorVersion")
}
```

<!--- CLEAR -->

## 서버 동작 방식 {id="how-the-server-works"}

서버는 트랜스포트를 에이전트 로직과 연결합니다.

```mermaid
flowchart LR
    Client["A2A 클라이언트"] --> Transport["서버 트랜스포트"]
    Transport --> Server["A2AServer"]
    Server -->|"메시지당 1턴"| Executor["AgentExecutor"]
    Executor -->|"이벤트"| Processor["TurnEventProcessor"]
    Processor --> Storage[("TaskStorage")]
    Processor --> Streams["태스크 스트림"]
    Processor --> Push["푸시 알림"]
```

<!--- CLEAR -->

* **서버 트랜스포트(Server transport)**는 클라이언트로부터 요청을 받아 서버로 전달하고,
  응답을 다시 클라이언트에 전송합니다. Koog는 Ktor 라우트나 다른 프레임워크를 통해 HTTP로 서비스할 수 있는
  JSON-RPC 트랜스포트를 제공합니다. [HTTP 트랜스포트](transport.md)를 참조하세요.
* [`A2AServer`](api:a2a-server::ai.koog.a2a.server.A2AServer)는 모든 요청을 검증하고
  A2A 작업(메시지 전송, 태스크 조회/목록 조회/취소, 태스크 구독, 푸시 알림 설정 관리)을 구현합니다.
* 태스크를 시작하거나 계속 진행하는 메시지는 **턴(turn)**을 시작합니다.
  서버는 사용자의 [`AgentExecutor`](api:a2a-server::ai.koog.a2a.server.agent.AgentExecutor)를 한 번 호출합니다.
  서버는 태스크의 턴들을 한 번에 하나씩 순차적으로 실행합니다.
  [에이전트 실행기](agent-executor.md)를 참조하세요.
* 실행기(executor)는 [`TurnEventProcessor`](api:a2a-server::ai.koog.a2a.server.turn.TurnEventProcessor)를 통해 이벤트를 보냅니다.
  프로세서는 이벤트를 확인하고, 태스크 스토리지에 저장하며, 해당 태스크를 구독 중인 모든 클라이언트에 전달합니다.

## 전체 서버 설정 예제 {id="complete-server-setup"}

다음 예제는 A2A 서버를 처음부터 구성하여 실행합니다. 실행기(executor)는 태스크를 생성하고, 1초 동안 작업한 뒤,
태스크를 완료합니다.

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
    // 1. 에이전트 로직을 포함하는 에이전트 실행기(agent executor) 생성
    val agentExecutor = object : AgentExecutor {
        override suspend fun execute(
            context: RequestContext<SendMessageRequest>,
            eventProcessor: TurnEventProcessor
        ) {
            // 태스크 생성; 서버가 사용자 메시지를 해당 히스토리에 추가합니다
            eventProcessor.sendTask(TaskState.TASK_STATE_WORKING)

            // 작업 시뮬레이션
            delay(1000)

            // 응답과 함께 태스크 완료
            eventProcessor.sendStatusUpdate(
                TaskState.TASK_STATE_COMPLETED,
                eventProcessor.agentMessage(listOf(TextPart("Task completed successfully!"))),
            )
        }
    }

    // 2. 에이전트 카드로 에이전트 기술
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

    // 3. A2A 서버(또는 이를 확장한 버전) 생성
    val a2aServer = A2AServer(agentExecutor, agentCard)

    // 4. 서버를 기반으로 JSON-RPC 트랜스포트 생성
    val transport = JsonRpcServerTransport(a2aServer)

    // 5. Ktor로 트랜스포트 및 에이전트 카드 서빙
    embeddedServer(CIO, port = 8080) {
        install(SSE) // 스트리밍 지원에 필요

        routing {
            a2aJsonRpcTransportRoute("/a2a", transport)
            a2aAgentCardRoute(A2APaths.AGENT_CARD_WELL_KNOWN_PATH, agentCard)
        }
    }.start(wait = true)
}
```
<!--- KNIT example-agent-to-agent-server-01.kt -->

기존 Ktor 애플리케이션에서 에이전트를 서빙하려면 해당 애플리케이션의 `routing` 블록에 동일한 라우트를 마운트하면 됩니다.

Ktor가 필수는 아닙니다. `JsonRpcServerTransport`는 특정 HTTP 프레임워크에 종속되지 않으므로
Spring과 같은 다른 프레임워크를 사용하여 에이전트를 서빙할 수도 있습니다.
자세한 내용은 [다른 서버 프레임워크 사용하기](transport.md#use-another-server-framework)를 참조하세요.

!!! note

    `A2AServer`는 요청에 대한 인증(authentication)이나 인가(authorization)를 수행하지 않습니다. 신뢰할 수 없는 클라이언트에 에이전트를 노출하기 전에 [보안](security.md)에 설명된 대로 인증 및 인가를 추가하세요.

## 서버 파라미터 {id="server-parameters"}

`A2AServer`는 필수 파라미터인 `agentExecutor` 및 `agentCard` 외에도 다음과 같은 선택적 파라미터를 제공합니다.

| 파라미터 | 기본값 | 용도 |
|-----------------------|-----------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `agentCardExtended` | `null` | 확장 에이전트 카드를 요청하는 클라이언트를 위한 카드입니다. [확장 에이전트 카드](#extended-agent-card)를 참조하세요. |
| `taskStorage` | `InMemoryTaskStorage()` | 서버가 태스크, 히스토리, 아티팩트를 저장하는 위치입니다. 인메모리 스토리지는 개발 및 테스트용입니다. [스토리지와 테넌트](storage.md)를 참조하세요. |
| `pushConfigStorage` | `null` | 푸시 알림 설정의 저장소입니다. 이 값과 `pushSender`가 모두 설정되어 있고 카드에 `pushNotifications`가 선언되어 있어야 푸시 알림이 작동합니다. [푸시 알림](push-notifications.md)을 참조하세요. |
| `pushSender` | `null` | 푸시 알림을 전송하는 컴포넌트입니다(예: `SimplePushNotificationSender`). [푸시 알림](push-notifications.md#send-notifications)을 참조하세요. |
| `pushDelivery` | `PushDeliveryConfig.Resync()` | 지연되는 웹훅에 대해 푸시 알림을 대기열에 쌓는 방식입니다. [지연 웹훅 처리](push-notifications.md#slow-webhooks)를 참조하세요. |
| `streamDelivery` | `StreamDeliveryConfig.Evict()` | 스트림의 클라이언트가 이벤트를 충분히 빠르게 읽지 못할 때 서버가 취하는 동작입니다. [느린 클라이언트 처리](streaming.md#slow-clients)를 참조하세요. |
| `idGenerator` | `UuidIdGenerator` | 서버가 생성하는 태스크, 컨텍스트, 푸시 알림 설정, 메시지의 ID를 생성합니다. 기본값은 무작위 UUID를 생성합니다. [태스크 스토리지](storage.md#task-storage)를 참조하세요. |
| `coroutineScope` | `CoroutineScope(SupervisorJob())` | 턴, 에이전트 잡(job), 이벤트 처리의 스코프입니다. 에이전트에 장애가 발생해도 스코프가 취소되지 않습니다. |
| `loadReferencedTasks` | `false` | 턴이 시작되기 전에 메시지의 `referenceTaskIds`에 나열된 태스크를 서버가 읽어서 `RequestContext.referencedTasks`로 전달할지 여부입니다. |

각 파라미터의 전체 명세는 [`A2AServer`](api:a2a-server::ai.koog.a2a.server.A2AServer) API 레퍼런스를 참조하세요.

## 에이전트 카드 {id="agent-card"}

에이전트 카드는 클라이언트에게 에이전트를 설명하는 JSON 문서입니다.
클라이언트는 보통 널리 알려진 경로(well-known path)인 `/.well-known/agent-card.json`에서 이를 가져오며,
이는 `a2aAgentCardRoute` 라우트를 통해 서빙할 수 있습니다. [에이전트 카드 라우트](transport.md#agent-card-route)를 참조하세요.

[`AgentCard`](api:a2a-core::ai.koog.a2a.model.AgentCard)는 다음과 같은 주요 필드를 가집니다:

| 필드 | 용도 |
|------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------|
| `name`, `description`, `version` | 에이전트의 식별 정보입니다. 버전 형식은 자유롭게 지정할 수 있습니다. |
| `supportedInterfaces` | 에이전트에 접근할 수 있는 위치와 방법입니다. 각 항목에는 `url`, `protocolBinding`, `protocolVersion`, 그리고 선택적인 `tenant`가 포함됩니다. 첫 번째 항목이 기본으로 선호됩니다. |
| `capabilities` | 에이전트의 선택적 기능입니다: `streaming`, `pushNotifications`, `extendedAgentCard`, `extensions`. |
| `securitySchemes`, `securityRequirements` | 클라이언트 인증 방식입니다. 아래 예제를 참조하세요. |
| `defaultInputModes`, `defaultOutputModes` | 에이전트가 기본적으로 수락하고 생성하는 MIME 타입입니다. |
| `skills` | 에이전트가 수행할 수 있는 작업 목록입니다. 각 스킬에는 `id`, `name`, `description`, `tags`가 포함됩니다. |
| `provider`, `iconUrl`, `documentationUrl` | 제공자 및 에이전트에 대한 선택적 정보입니다. |

다음 카드는 테넌트로 범위가 지정된 프로토콜 버전 1.0용 JSON-RPC 인터페이스, 스트리밍 지원, 필수 확장 기능, Bearer 토큰 인증을 선언합니다.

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
    // 식별 정보
    name = "Recipe Assistant",
    description = "An agent that gives cooking advice and generates recipes",
    version = "2.1.0",

    // 에이전트 접근 경로
    supportedInterfaces = listOf(
        AgentInterface(
            url = "https://api.example.com/a2a",
            protocolBinding = TransportProtocol.JSONRPC,
            protocolVersion = "1.0",
            tenant = "kitchen", // 선택 사항: 클라이언트가 모든 요청의 `tenant` 필드에 포함하여 전송
        )
    ),

    // 선택적 기능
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

    // 콘텐츠 타입
    defaultInputModes = listOf("text/plain", "image/jpeg"),
    defaultOutputModes = listOf("text/plain", "application/json"),

    // 인증: 스킴의 키는 requirements에서 참조하는 이름입니다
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

    // 스킬
    skills = listOf(
        AgentSkill(
            id = "recipe-generation",
            name = "Recipe generation",
            description = "Generates recipes from ingredients and dietary restrictions",
            tags = listOf("cooking", "recipes"),
            examples = listOf("Create a vegan pasta recipe with mushrooms"),
        )
    ),

    // 브랜딩
    iconUrl = "https://example.com/agent-icon.png",
    documentationUrl = "https://docs.example.com/recipe-agent",
    provider = AgentProvider(organization = "CookingAI Inc.", url = "https://cookingai.com"),
)
```
<!--- KNIT example-agent-to-agent-server-02.kt -->

`A2AServer`에 전달하는 카드는 단순한 설명서에 그치지 않으며, 서버가 실제로 선언된 내용을 강제합니다:

* `capabilities.streaming`이 `true`가 아니면, 서버는 SendStreamingMessage 및 SubscribeToTask 요청을 지원되지 않는 작업(unsupported operation) 오류로 거부합니다. [응답 및 스트리밍](streaming.md)을 참조하세요.
* 푸시 알림은 `capabilities.pushNotifications`가 `true`이고 서버에 푸시 알림 설정 스토리지와 전송자(sender)가 모두 구성되어 있을 때만 작동합니다.
* 확장 카드 요청은 `capabilities.extendedAgentCard`가 `true`일 때만 작동합니다.
* 서버는 카드에서 `required`로 표시된 모든 확장 기능을 활성화하지 않은 요청을 거부합니다. [확장 기능](transport.md#extensions)을 참조하세요.

클라이언트에 제공하는 카드와 `A2AServer`에 전달하는 카드가 동일한지 확인하세요.
`securitySchemes` 및 `securityRequirements` 필드는 클라이언트에게 인증 방식을 설명할 뿐이며, 서버가 이를 직접 강제하지는 않습니다. [보안](security.md)을 참조하세요.

### 확장 에이전트 카드 {id="extended-agent-card"}

에이전트는 대중에 공개되지 않는 추가 스킬 등이 포함된 더 상세한 카드를 인증된 클라이언트에게 제공할 수 있습니다.
이를 활성화하려면 카드에서 `capabilities.extendedAgentCard`를 `true`로 설정하고, 확장 카드를 `agentCardExtended` 파라미터로 서버에 전달하세요.
그러면 클라이언트는 GetExtendedAgentCard 작업을 통해 이 카드를 가져올 수 있습니다.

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
// 클라이언트가 탐색하는 카드에 확장 카드가 존재함을 명시합니다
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

서버는 다음과 같은 경우에 GetExtendedAgentCard 호출을 실패 처리합니다:

* 카드에 `extendedAgentCard`가 선언되어 있지 않은 경우: 지원되지 않는 작업(unsupported operation)으로 요청이 실패합니다.
* 카드에는 선언되어 있으나 `agentCardExtended`가 설정되지 않은 경우: "extended agent card not configured" 오류와 함께 요청이 실패합니다.

기본적으로 서버는 서버를 호출할 수 있는 모든 사용자에게 확장 카드를 반환합니다.
인증된 클라이언트로만 이를 제한하려면 `checkRequest`에서 `GetExtendedAgentCard`에 대한 인가를 처리하세요.
자세한 내용은 [보안](security.md#authorize-the-operations)을 참조하세요.
다른 작업들과 달리 GetExtendedAgentCard는 카드가 필수로 지정한 확장 기능을 요구하지 않으므로, 클라이언트는 확장 카드를 통해 어떤 확장을 활성화해야 하는지 확인할 수 있습니다.

## A2AServer 확장하기 {id="extending-a2aserver"}

`A2AServer`는 `open` 클래스이며 다음 두 가지 수준에서 커스터마이즈할 수 있습니다:

* [훅(Hooks)](#hooks): 여러 작업에서 공유되는 동작을 정의하는 `protected open` 멤버입니다.
* [프로토콜 메서드(Protocol methods)](#protocol-methods): `A2AServer`가 구현하는 모든 작업 역시 `open`이므로 개별 작업을 커스터마이즈할 수 있습니다.

### 훅 (Hooks) {id="hooks"}

훅 및 서버를 중지하는 두 개의 공개(public) `open` 메서드는 다음과 같습니다:

| 멤버 | 용도 |
|-------------------------------------------------------------------------------|---------------------------------------------------------------------------------------------------------------------------------------------|
| `checkRequest(method, ctx)` | 모든 작업 실행 전에 호출됩니다. 요청 인가에 사용하며, [보안](security.md)을 참조하세요. 기본 구현에서 필수 확장 기능을 검사하므로 해당 검사를 유지하려면 `super`를 호출하세요. |
| `failureMessage(taskId, contextId, error)` | 서버가 실패로 처리한 태스크의 상태 메시지를 구성합니다. [실패 처리](agent-executor.md#failures)를 참조하세요. |
| `validatePushNotificationConfig(config, ctx)` | 허용 목록에 없는 웹훅 URL 등 원치 않는 푸시 알림 설정을 거부합니다. [설정 검증](push-notifications.md#validate-the-configs)을 참조하세요. |
| `shutdown(gracePeriod)` 및 `cancel(cause)` | 서버를 중지합니다. `super`만이 진행 중인 턴과 요청 수락을 중지하므로, 오버라이드할 때 반드시 `super`를 호출해야 합니다. [종료](shutdown.md)를 참조하세요. |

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
        super.checkRequest(method, ctx) // 필수 확장 기능 검사 유지

        // 인가 등 모든 작업에 적용할 사용자 정의 검사
    }

    override suspend fun shutdown(gracePeriod: Duration) {
        super.shutdown(gracePeriod) // 필수: 턴 처리 및 요청 수락 중지

        // 자체 리소스 해제
    }
}
```
<!--- KNIT example-agent-to-agent-server-04.kt -->

### 프로토콜 메서드 {id="protocol-methods"}

`A2AServer`는 트랜스포트가 모든 요청에 대해 호출하는 `RequestHandler` 인터페이스의 모든 메서드를 구현하며, 이 메서드들은 모두 `open`입니다:

| 메서드 | 작업 |
|--------------------------------------------------------------------------------|---------------------------------------------|
| `onSendMessage(request, ctx)` 및 `onSendMessageStreaming(request, ctx)` | SendMessage 및 SendStreamingMessage |
| `onGetTask(request, ctx)`, `onListTasks(request, ctx)` | GetTask 및 ListTasks |
| `onCancelTask(request, ctx)` | CancelTask |
| `onSubscribeToTask(request, ctx)` | SubscribeToTask |
| `onCreateTaskPushNotificationConfig`, `onGetTaskPushNotificationConfig`, `onListTaskPushNotificationConfigs`, `onDeleteTaskPushNotificationConfig` | 푸시 알림 설정 관련 작업 |
| `onGetExtendedAgentCard(request, ctx)` | GetExtendedAgentCard |

일부 작업에 대해서만 사용자 인증을 요구하거나, 특정 작업에 대해서만 호출 컨텍스트에 데이터를 추가하는 등 특정 작업만을 커스터마이즈하려는 경우 해당 메서드를 오버라이드하세요.

#### 훅과 메서드의 선택 기준 {id="hook-or-method"}

* 모든 작업에 적용되는 규칙에는 `checkRequest`를 사용하세요.
  이 훅은 요청 본문(request)이 아닌 작업(`A2AMethod`)과 호출 컨텍스트만을 전달받으므로, 메서드 및 컨텍스트 상태를 바탕으로 결정을 내릴 수 있습니다.
* 일부 작업에만 커스터마이즈가 필요한 경우, 요청 본문 자체가 필요한 경우, 또는 서버가 사용하기 전에 해당 작업의 호출 컨텍스트를 변경해야 하는 경우에는 메서드를 오버라이드하세요.

#### 오버라이드 시 지켜야 할 사항 {id="what-an-override-must-keep"}

[`A2AServer`](api:a2a-server::ai.koog.a2a.server.A2AServer) API 레퍼런스의 "Extending" 섹션에 이러한 규칙들이 요약되어 있습니다.

* **`super`를 호출하세요.**
  `super`의 서버 코드는 서버 종료 여부를 확인하고, `checkRequest`를 호출하며, 요청을 검증하고, 태스크의 턴을 관리하며, 호출 컨텍스트를 사용하여 스토리지를 통해 호출 데이터를 읽고 씁니다. 오버라이드 시 `super`를 호출하지 않으면 이러한 과정이 전혀 수행되지 않으며, `checkRequest`의 인가를 포함하여 작업 전체가 새로 정의된 코드로 완전히 대체됩니다.
* **변경된 호출 컨텍스트를 `super`에 전달하세요.**
  `ServerCallContext`는 불변(immutable)이므로 `copy(state = ctx.state + (key to value))`를 사용하여 새 인스턴스를 파생하세요(`key`는 `StateKey`, [호출 컨텍스트](transport.md#call-context) 참조). `super`에 전달하는 컨텍스트가 바로 `checkRequest`, 스토리지, 에이전트(`RequestContext.callContext`)에서 참조하는 컨텍스트가 됩니다. 의도한 경우가 아니라면 `tenant`를 변경하지 마세요. 서버와 스토리지는 이를 기준으로 데이터 범위를 지정합니다.
* **`super` 이전의 코드가 먼저 실행됩니다.**
  이 코드는 서버 종료 검사 및 `checkRequest`보다 먼저 실행됩니다.
* **A2A 예외로 거부하세요.**
  트랜스포트는 `A2AException`에 대해 해당 오류 코드로 응답합니다. 사용자가 누락된 경우 `A2AUnauthenticatedException`을, 작업을 호출할 권한이 없는 사용자인 경우 `A2APermissionDeniedException`을 사용하세요. [보안](security.md#authentication-errors) 및 [오류](../errors.md)를 참조하세요.
* **스트리밍 메서드는 콜드(Cold) `Flow`를 반환합니다.**
  `onSendMessageStreaming` 및 `onSubscribeToTask`는 `suspend` 함수가 아니며, 트랜스포트가 flow를 수집(collect)할 때까지 아무것도 실행되지 않습니다. 호출 자체에서 던진 예외나 첫 번째 이벤트가 발생하기 전에 flow를 실패시키는 오류는 스트림 대신 일반 오류 응답으로 변환됩니다. 스트림이 시작되기 전에 suspend 로직을 실행하려면 flow를 직접 생성하세요: `flow { /* 사용자 정의 suspend 코드 */; emitAll(super.onSubscribeToTask(request, ctx)) }`.
* **`onSendMessage`는 `onSendMessageStreaming`을 호출하지 않습니다.**
  두 메서드는 서버 내부 코드만 공유하므로, 메시지를 전송하는 두 가지 방식을 모두 커스터마이즈하려면 두 메서드를 모두 오버라이드해야 합니다.

다음 예제는 `onCancelTask`에 대해서만 인증된 사용자를 요구하고, 두 가지 SendMessage 메서드의 호출 컨텍스트에 값을 추가하여 에이전트가 이를 읽을 수 있도록 합니다.
사용자 정보는 라우트가 컨텍스트에 삽입한 상태에서 가져옵니다. [보안](security.md#pass-the-user-to-the-server)을 참조하세요.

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
// 호출자의 요금제 정보로, 에이전트가 읽을 수 있도록 서버가 호출 컨텍스트에 추가합니다
val PlanKey = StateKey<String>("plan")

class PlanA2AServer(
    agentExecutor: AgentExecutor,
    agentCard: AgentCard,
) : A2AServer(agentExecutor, agentCard) {
    // 태스크 취소에만 사용자 인증이 필요하며, 다른 작업은 열려 있습니다
    override suspend fun onCancelTask(request: CancelTaskRequest, ctx: ServerCallContext): Task {
        if (ctx.getFromStateOrNull(UserKey) == null) {
            throw A2AUnauthenticatedException("Authentication required to cancel a task")
        }
        return super.onCancelTask(request, ctx) // 검증, 턴 관리, 스토리지 스코프 지정 유지
    }

    // 두 가지 메시지 전송 방식 모두 호출 컨텍스트에 요금제 정보를 포함시킵니다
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
        // 서버가 추가한 값 읽기
        val plan = context.callContext.getFromState(PlanKey)

        eventProcessor.sendMessage(
            eventProcessor.agentMessage(listOf(TextPart("Your plan: $plan")), taskId = null)
        )
    }
}
```
<!--- KNIT example-agent-to-agent-server-05.kt -->

## 다음 단계 {id="whats-next"}

* [HTTP 트랜스포트](transport.md)에서 서버를 Ktor에 마운트하고 라우트를 구성해 보세요.
* [에이전트 실행기](agent-executor.md)에서 에이전트 로직을 구현해 보세요.
* [보안](security.md)을 통해 서버를 보호하고, [종료](shutdown.md)를 통해 서버를 안전하게 중지(graceful shutdown)해 보세요.
* [A2A 및 Koog 연동](../a2a-koog-integration.md)에서 Koog 에이전트를 A2A로 서비스해 보세요.
* [오류](../errors.md)에서 클라이언트가 수신하는 오류 코드를 확인해 보세요.
* [A2A 클라이언트](../client/index.md)를 사용하여 서버를 호출해 보세요.