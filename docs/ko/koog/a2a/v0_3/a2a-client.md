---
status: deprecated
---

# A2A 0.3 클라이언트

--8<-- "a2a-snippets.md:v0_3-deprecated"

--8<-- "versioning-snippets.md:beta"

A2A 클라이언트를 사용하면 네트워크를 통해 A2A 표준을 준수하는 에이전트와 통신할 수 있습니다.
[A2A 프로토콜 사양](https://a2a-protocol.org/latest/specification/)의 완전한 구현을 제공하여 에이전트 검색(discovery), 메시지 교환, 태스크 관리 및 실시간 스트리밍 응답을 처리합니다.

## 의존성 {id="dependencies"}

프로젝트에서 A2A 클라이언트를 사용하려면 `build.gradle.kts`에 다음 의존성을 추가하세요.

```kotlin
dependencies {
    // 핵심 A2A 클라이언트 라이브러리
    implementation("ai.koog:a2a-v0_3-client:$koogVersion")

    // HTTP JSON-RPC 트랜스포트 (가장 일반적임)
    implementation("ai.koog:a2a-v0_3-transport-client-jsonrpc-http:$koogVersion")

    // Ktor 클라이언트 엔진 (필요에 맞는 엔진 선택)
    implementation("io.ktor:ktor-client-cio:$ktorVersion")
}
```

<!--- CLEAR -->

## 개요 {id="overview"}

A2A 클라이언트는 애플리케이션과 A2A 호환 에이전트 사이의 가교 역할을 합니다.
프로토콜 준수를 유지하고 강력한 세션 관리를 제공하면서 전체 통신 라이프사이클을 조율합니다.

## 핵심 컴포넌트 {id="core-components"}

### A2AClient {id="a2aclient"}

완전한 A2A 프로토콜을 구현하는 메인 클라이언트 클래스입니다. 다음과 같은 역할을 하는 중앙 코디네이터 역할을 수행합니다.

- 플러그형 리졸버(resolver)를 통해 연결 및 에이전트 검색을 **관리**
- 자동 프로토콜 준수를 통해 메시지 교환 및 태스크 작업을 **조율**
- 에이전트가 지원하는 경우 스트리밍 응답 및 실시간 통신을 **처리**
- 견고한 애플리케이션을 위한 종합적인 오류 처리 및 폴백(fallback) 메커니즘을 **제공**

`A2AClient`는 두 가지 필수 파라미터를 받습니다.

* 네트워크 통신 계층을 처리하는 `ClientTransport`
* 에이전트 검색 및 메타데이터 조회를 처리하는 `AgentCardResolver`

`A2AClient` 인터페이스는 A2A 에이전트와 상호작용하기 위한 몇 가지 주요 메서드를 제공합니다.

* `connect` 메서드 - 에이전트에 연결하여 에이전트가 수행할 수 있는 기능을 검색하고 AgentCard를 캐시합니다.
* `sendMessage` 메서드 - 단순한 요청-응답 패턴을 위해 에이전트에 메시지를 보내고 단일 응답을 받습니다.
* `sendMessageStreaming` 메서드 - 실시간 응답을 위한 스트리밍 지원과 함께 메시지를 전송하며, 부분 메시지 및 태스크 업데이트를 포함하는 이벤트 Flow를 반환합니다.
* `getTask` 메서드 - 특정 태스크의 상태와 세부 정보를 조회합니다.
* `cancelTask` 메서드 - 에이전트가 취소를 지원하는 경우 실행 중인 태스크를 취소합니다.
* `cachedAgentCard` 메서드 - 네트워크 요청 없이 캐시된 에이전트 카드를 가져오며, `connect`가 아직 호출되지 않은 경우 null을 반환합니다.

### ClientTransport {id="clienttransport"}

`ClientTransport` 인터페이스는 하위 수준의 네트워크 통신을 처리하며, A2A 클라이언트는 프로토콜 로직을 관리합니다.
트랜스포트 고유의 세부 사항을 추상화하여 다양한 프로토콜을 원활하게 사용할 수 있도록 합니다.

#### HTTP JSON-RPC 트랜스포트 {id="http-json-rpc-transport"}

A2A 에이전트에서 가장 흔히 사용되는 트랜스포트입니다.

<!--- INCLUDE
import ai.koog.a2a.v0_3.transport.client.jsonrpc.http.HttpJSONRPCClientTransport
import io.ktor.client.HttpClient
import io.ktor.client.engine.cio.CIO
import io.ktor.client.plugins.HttpTimeout
import io.ktor.client.plugins.contentnegotiation.ContentNegotiation
import io.ktor.serialization.kotlinx.json.json

-->
```kotlin
val transport = HttpJSONRPCClientTransport(
    url = "https://agent.example.com/a2a",        // 에이전트 엔드포인트 URL
    baseHttpClient = HttpClient(CIO) {            // 선택 사항: 커스텀 HTTP 클라이언트
        install(ContentNegotiation) {
            json()
        }
        install(HttpTimeout) {
            requestTimeoutMillis = 30000
        }
    }
)
```
<!--- KNIT example-agent-to-agent-legacy-client-01.kt -->

### AgentCardResolver {id="agentcardresolver"}

`AgentCardResolver` 인터페이스는 에이전트 메타데이터와 기능을 검색합니다.
다양한 소스로부터 에이전트를 검색할 수 있게 하며, 최적의 성능을 위한 캐싱 전략을 지원합니다.

#### URL 에이전트 카드 리졸버 {id="url-agent-card-resolver"}

A2A 규약을 따르는 HTTP 엔드포인트에서 에이전트 카드를 가져옵니다.

<!--- INCLUDE
import ai.koog.a2a.v0_3.client.UrlAgentCardResolver
import io.ktor.client.HttpClient
import io.ktor.client.engine.cio.CIO

-->
```kotlin
val agentCardResolver = UrlAgentCardResolver(
    baseUrl = "https://agent.example.com",           // 에이전트 서비스의 베이스 URL
    path = "/.well-known/agent-card.json",           // 표준 에이전트 카드 위치
    baseHttpClient = HttpClient(CIO),                // 선택 사항: 커스텀 HTTP 클라이언트
)
```
<!--- KNIT example-agent-to-agent-legacy-client-02.kt -->

## 빠른 시작 {id="quickstart"}

### 1. 클라이언트 생성 {id="1-create-the-client"}

트랜스포트와 에이전트 카드 리졸버를 정의하고 클라이언트를 생성합니다.

<!--- INCLUDE
import ai.koog.a2a.v0_3.client.A2AClient
import ai.koog.a2a.v0_3.client.UrlAgentCardResolver
import ai.koog.a2a.v0_3.transport.client.jsonrpc.http.HttpJSONRPCClientTransport

-->
```kotlin
// HTTP JSON-RPC 트랜스포트
val transport = HttpJSONRPCClientTransport(
    url = "https://agent.example.com/a2a"
)

// 에이전트 카드 리졸버
val agentCardResolver = UrlAgentCardResolver(
    baseUrl = "https://agent.example.com",
    path = "/.well-known/agent-card.json"
)

// 클라이언트 생성
val client = A2AClient(transport, agentCardResolver)
```
<!--- KNIT example-agent-to-agent-legacy-client-03.kt -->

### 2. 연결 및 검색 {id="2-connect-and-discover"}

에이전트에 연결하고 에이전트 카드를 가져옵니다.
에이전트 카드를 보유하면 해당 에이전트의 기능을 조회하고 기타 작업을 수행할 수 있습니다(예: 스트리밍 지원 여부 확인).

<!--- INCLUDE
import ai.koog.a2a.v0_3.client.A2AClient

suspend fun connect(client: A2AClient) {
-->
<!--- SUFFIX
}
-->
```kotlin
// 에이전트에 연결하고 기능 조회
client.connect()
val agentCard = client.cachedAgentCard()

println("Connected to: ${agentCard.name}")
println("Supports streaming: ${agentCard.capabilities.streaming}")
```
<!--- KNIT example-agent-to-agent-legacy-client-04.kt -->

### 3. 메시지 전송 {id="3-send-messages"}

에이전트에 메시지를 보내고 단일 응답을 받습니다.
응답은 에이전트가 직접 응답한 경우 메시지이거나, 에이전트가 태스크를 수행 중인 경우 태스크 이벤트일 수 있습니다.

<!--- INCLUDE
import ai.koog.a2a.v0_3.client.A2AClient
import ai.koog.a2a.v0_3.model.Message
import ai.koog.a2a.v0_3.model.MessageSendParams
import ai.koog.a2a.v0_3.model.Role
import ai.koog.a2a.v0_3.model.Task
import ai.koog.a2a.v0_3.model.TaskState
import ai.koog.a2a.v0_3.model.TextPart
import ai.koog.a2a.v0_3.transport.Request
import java.util.UUID

suspend fun sendMessage(client: A2AClient) {
-->
<!--- SUFFIX
}
-->
```kotlin
val message = Message(
    messageId = UUID.randomUUID().toString(),
    role = Role.User,
    parts = listOf(TextPart("Hello, agent!")),
    contextId = "conversation-1"
)

val request = Request(data = MessageSendParams(message))
val response = client.sendMessage(request)

// 응답 처리
when (val event = response.data) {
    is Message -> {
        val text = event.parts
            .filterIsInstance<TextPart>()
            .joinToString { it.text }
        print(text) // 부분 응답 스트리밍
    }
    is Task -> {
        if (event.status.state == TaskState.Completed) {
            println("\nTask completed")
        }
    }
}
```
<!--- KNIT example-agent-to-agent-legacy-client-05.kt -->

### 4. 스트리밍 방식으로 메시지 전송 {id="4-send-messages-streaming"}

A2A 클라이언트는 실시간 통신을 위한 스트리밍 응답을 지원합니다.
단일 응답을 받는 대신 메시지 및 태스크 업데이트가 포함된 이벤트 `Flow`를 반환합니다.

<!--- INCLUDE
import ai.koog.a2a.v0_3.client.A2AClient
import ai.koog.a2a.v0_3.model.Message
import ai.koog.a2a.v0_3.model.MessageSendParams
import ai.koog.a2a.v0_3.model.TaskStatusUpdateEvent
import ai.koog.a2a.v0_3.model.TextPart
import ai.koog.a2a.v0_3.transport.Request

suspend fun sendMessageStreaming(client: A2AClient, request: Request<MessageSendParams>) {
-->
<!--- SUFFIX
}
-->
```kotlin
// 에이전트의 스트리밍 지원 여부 확인
if (client.cachedAgentCard().capabilities.streaming == true) {
    client.sendMessageStreaming(request).collect { response ->
        when (val event = response.data) {
            is Message -> {
                val text = event.parts
                    .filterIsInstance<TextPart>()
                    .joinToString { it.text }
                print(text) // 부분 응답 스트리밍
            }
            is TaskStatusUpdateEvent -> {
                if (event.final) {
                    println("\nTask completed")
                }
            }
            else -> {}
        }
    }
} else {
    // 비스트리밍 방식으로 폴백
    val response = client.sendMessage(request)
    // 단일 응답 처리
}
```
<!--- KNIT example-agent-to-agent-legacy-client-06.kt -->

### 5. 태스크 관리 {id="5-manage-tasks"}

A2A 클라이언트는 서버 태스크의 상태를 조회하고 취소할 수 있는 메서드를 제공합니다.

<!--- INCLUDE
import ai.koog.a2a.v0_3.client.A2AClient
import ai.koog.a2a.v0_3.model.TaskIdParams
import ai.koog.a2a.v0_3.model.TaskQueryParams
import ai.koog.a2a.v0_3.model.TaskState
import ai.koog.a2a.v0_3.transport.Request

suspend fun manageTasks(client: A2AClient) {
-->
<!--- SUFFIX
}
-->
```kotlin
// 태스크 상태 조회
val taskRequest = Request(data = TaskQueryParams(id = "task-123"))
val taskResponse = client.getTask(taskRequest)
val task = taskResponse.data

println("Task state: ${task.status.state}")

// 실행 중인 태스크 취소
if (task.status.state == TaskState.Working) {
    val cancelRequest = Request(data = TaskIdParams(id = "task-123"))
    val cancelledTask = client.cancelTask(cancelRequest).data
    println("Task cancelled: ${cancelledTask.status.state}")
}
```
<!--- KNIT example-agent-to-agent-legacy-client-07.kt -->