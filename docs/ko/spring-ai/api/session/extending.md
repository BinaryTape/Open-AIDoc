# 확장 지점

세션은 하나의 로그이자 그에 관한 몇 가지 규칙입니다.
이 페이지에서는 Spring AI를 변경하지 않고도 이러한 규칙을 기반으로 구축할 수 있는 기능들을 다룹니다. 자체 이벤트 타입(event type), 로그에서 파생된 상태(state), 세션 어드바이저를 감싸는 어드바이저, 데코레이트된 서비스 및 자체 저장소(store) 등이 포함됩니다.

## 자체 이벤트 타입 {#session-extending-event-types}

이벤트 타입은 이름입니다.
`EventType.of(name)`으로 생성할 수 있으며, 모든 저장소가 이를 보관합니다.

```java
static final EventType AUDIT = EventType.of("ACME.AUDIT");

sessionService.appendEvent(SessionEvent.builder()
    .sessionId(sessionId)
    .type(AUDIT)
    .payload("action", "exported")
    .build());

// 해당 타입의 모든 이벤트, 오래된 순으로 정렬
List<SessionEvent> audits = sessionService.getEvents(sessionId,
    EventFilter.builder().eventTypes(Set.of(AUDIT)).build());
```

- 이름은 대문자, 숫자, `_`, `.`로 구성되며, 문자로 시작하고 최대 64자까지 가능합니다.
- 위 예제의 `ACME.`처럼 고유한 접두사로 시작하세요.
  Spring AI는 향후 릴리스에서 이벤트 타입을 추가할 수 있으므로, 접두사를 사용하면 자체 이벤트 타입과 충돌하지 않고 구분할 수 있습니다.
- 데이터는 JSON으로 저장되는 맵(map) 형태인 payload에 들어갑니다.
- 자체 타입의 이벤트는 대화의 일부가 아닙니다.
  세션 어드바이저 및 압축(compaction) 읽기 작업에 사용되는 `EventFilter.active()`는 메시지 이벤트만 선택하므로, 이러한 이벤트는 모델로 전송되지 않으며 압축 과정에서도 읽히거나 포함되지 않습니다.
- 위와 같이 전체 로그에서 이벤트를 읽으세요.
  활성 뷰(active view)는 이러한 이벤트를 조회하기에 적절한 곳이 아닙니다. `activeView(true)`가 설정된 필터는 가장 최근 압축 이후에 추가된 이벤트만 반환합니다.
- 모든 이벤트와 마찬가지로, 세션이 존재하는 동안에는 결코 변경되거나 삭제되지 않습니다.

## 최신 이벤트로서의 상태 {#session-extending-state}

로그는 추가 전용(append-only)이므로, 변경되는 상태는 업데이트되는 필드가 아닙니다.
특정 타입의 가장 최신 이벤트(세션을 보유한 주체, 대기 중인 대상, 사용량 등)가 곧 상태가 됩니다.
상태를 읽으려면 타입별로 한 번 읽어오면 됩니다.

```java
List<SessionEvent> newest = sessionService.getEvents(sessionId,
    EventFilter.builder().eventTypes(Set.of(CLAIM)).lastN(1).build());
```

상태를 쓸 때는 동시에 같은 상태를 읽는 또 다른 작성자(writer)로부터 안전해야 합니다.
버전을 지정하는 `appendEvents`가 이 역할을 합니다. [낙관적 동시성(Optimistic concurrency)](./concepts.md#optimistic-concurrency)에서 설명하듯, 버전을 읽은 이후 로그가 변경되지 않은 경우에만 이벤트를 추가합니다.

```java
for (int attempt = 0; attempt < 3; attempt++) {
    long version = sessionService.getEventVersion(sessionId); // (1)
    Optional<SessionEvent> current = newestClaim(sessionId); // (2)
    if (current.isPresent() && !isFree(current.get())) {
        throw new IllegalStateException("The session is taken");
    }
    SessionEvent claim = SessionEvent.builder().sessionId(sessionId).type(CLAIM).payload("owner", me).build();
    if (sessionService.appendEvents(sessionId, List.of(claim), version)) { // (3)
        return;
    }
}
throw new IllegalStateException("The session kept changing"); // (4)
```

1. 먼저 버전을 가져옵니다.
2. 그다음 결정의 기준이 되는 값을 확인합니다.
3. `false`는 그 사이에 다른 작성자가 추가했음을 의미합니다. 다시 읽고 다시 결정합니다.
4. 시도 횟수를 제한합니다. 로그가 계속 변경된다고 해서 호출자를 무한정 대기시켜서는 안 됩니다.

세 가지 규칙을 통해 이를 안전하게 유지할 수 있습니다.

- **버전이 확인되는 `appendEvents`로만 상태 이벤트를 작성하세요.**
  동일한 버전으로 추가를 시도하는 여러 작성자 중 정확히 하나만 추가됩니다.
  모든 저장소가 이를 보장하며, 리포지토리 계약 테스트(contract tests)에서 이를 검증합니다.
  일반 `appendEvent`는 검사가 없어 항상 반영되므로, 한 작성자가 상태 이벤트에 이를 사용하면 모든 작성자의 규칙이 깨집니다.
- **감싸고 있는 외부 트랜잭션 밖에서 실행하세요.**
  자동 구성된 `JdbcSessionRepository`는 트랜잭션 매니저가 동일한 `DataSource`에 있을 때 애플리케이션의 트랜잭션 매니저 내에서 실행되므로, 호출자의 트랜잭션에 내부에서 수행된 세션 호출이 포함됩니다.
  MySQL 및 MariaDB의 기본값인 REPEATABLE READ 이상의 격리 수준을 가진 트랜잭션 내부에서는, 버전을 읽을 때 그 사이에 다른 작성자가 커밋한 내용을 볼 수 없습니다.
  그러면 모든 시도가 동일한 이전 버전을 읽어 실패하게 되며, 일부 데이터베이스에서는 쓰기에서 밀린 작업이 `false`를 반환하는 대신 예외를 던집니다.
- 다른 상태 이벤트뿐만 아니라 메모리 어드바이저가 저장하는 메시지나 압축 등 **어떠한 추가 작업이든 버전을 변경할 수 있음을 예상해야 합니다.**
  루프가 첫 번째 `false`에서 포기하지 않고 상태를 다시 읽는 이유가 바로 여기에 있습니다.

## 세션 어드바이저 주변의 어드바이저 {#session-extending-advisors}

자체 어드바이저는 다른 어드바이저의 순서(order)에 따라 위치가 결정됩니다.
순서 값이 낮을수록 더 바깥쪽에서 실행됩니다.

| 어드바이저 | 순서 | 실행 시점 |
| --- | --- | --- |
| `SessionTurnAdvisor.DEFAULT_ORDER` | `HIGHEST_PRECEDENCE + 200` | 툴 호출 루프(tool-calling loop) 주변에서 `ChatClient` 호출당 한 번 실행됩니다. |
| `ToolCallingAdvisor.DEFAULT_ORDER` | `HIGHEST_PRECEDENCE + 300` | 루프 자체입니다. |
| `SessionMemoryAdvisor.DEFAULT_ORDER` | `HIGHEST_PRECEDENCE + 1000` | 루프의 라운드당 한 번 실행됩니다. |

따라서 `SessionTurnAdvisor.DEFAULT_ORDER`보다 낮은 순서를 가진 어드바이저는 세션 어드바이저를 포함한 전체 턴(turn)을 확인하며, 루프보다 높은 순서를 가진 어드바이저는 매 라운드마다 실행됩니다.
위 표는 기본값을 나타냅니다.
다른 순서로 등록된 툴 호출 루프는 해당 기준선을 함께 이동시키며, 루프가 없는 `ChatClient`에는 라운드가 없습니다.

`SessionContexts`는 세션 어드바이저가 읽는 것과 동일하게 어드바이저 컨텍스트에서 값을 읽어오므로, 사용자의 어드바이저가 세션 어드바이저와 똑같은 방식으로 세션 이름을 지정하고 생성할 수 있습니다.

```java
public ChatClientResponse adviseCall(ChatClientRequest request, CallAdvisorChain chain) {
    String sessionId = SessionContexts.sessionId(request.context()); // (1)
    sessionService.findOrCreate(SessionContexts.createRequest(sessionId, request.context())); // (2)
    // ... 턴 이전 작업
    ChatClientResponse response = chain.nextCall(request);
    // ... 턴 이후 작업
    return response;
}
```

1. 호출의 세션 ID입니다. 호출에 세션 ID가 없으면 `IllegalStateException`이 발생합니다.
2. `SessionTurnAdvisor` 이전에 실행되는 어드바이저는 동일한 메타데이터로 세션을 직접 생성합니다.

이는 블로킹(blocking) 방식 경로입니다.
`adviseStream`에서는 턴 이후의 작업이 반환되는 Flux 내(예: `doOnComplete`)에 위치해야 합니다. `chain.nextStream(request)` 뒤에 배치된 코드는 턴 이전인 Flux가 조립(assembly)될 때 실행되기 때문입니다.

컨텍스트 키는 `SessionMemoryAdvisor`의 상수입니다. [컨텍스트 키](./chat-client.md#session-chat-client-keys)에 나열된 바와 같이 세션 ID, 세션 메타데이터, 그리고 메모리 어드바이저가 요청 및 응답에 대해 저장한 이벤트 ID가 포함됩니다.

## 서비스 데코레이팅 {#session-extending-service}

`SessionService`는 인터페이스이며, 세션 어드바이저는 이를 전달받습니다.
데코레이터(decorator)는 모든 읽기 및 쓰기 작업에 권한 부여(authorization)와 같은 횡단 관심사(cross-cutting concern)를 추가합니다.
Spring Boot에서는 `SessionServiceDecorator` 빈을 선언합니다.

```java
@Bean
SessionServiceDecorator authorizingSessionService() {
    return sessionService -> new AuthorizingSessionService(sessionService);
}
```

- **데코레이터는 자동 구성된 서비스에만 적용됩니다.**
  Spring AI는 컨텍스트에 JDBC 스타터가 제공하는 `SessionRepository` 빈이 정확히 하나만 존재할 때 이를 생성합니다.
  직접 정의한 `SessionService` 빈은 이를 대체하며, `InMemorySessionRepository`를 기반으로 직접 구축한 서비스도 마찬가지입니다. 두 경우 모두 데코레이터가 적용되지 않으므로, 이러한 서비스는 직접 래핑해야 합니다.
- **마지막 데코레이터가 가장 바깥쪽에 위치합니다.**
  데코레이터는 빈 순서(bean order)에 따라 적용됩니다. 첫 번째 데코레이터가 서비스 자체를 감싸고, 그다음 데코레이터가 그 결과를 감쌉니다.
  따라서 호출은 마지막 데코레이터를 가장 먼저 거치게 됩니다.
  다른 데코레이터보다 먼저 검사해야 하는 데코레이터에는 가장 낮은 우선순위(lowest precedence)를 부여하세요.

## 자체 저장소 {#session-extending-repository}

[리포지토리 구현](./jdbc.md#session-jdbc-custom)에서는 `SessionRepository`의 규약(contract)을 설명합니다.
`spring-ai-test`의 `AbstractSessionRepositoryContractTests`가 이를 검증하므로, 이를 상속받아 자체 리포지토리를 반환하도록 구현하세요.
테스트 항목에는 저장소가 준수해야 하는 이 페이지의 규칙들이 포함되어 있습니다. 최대 길이의 이름을 포함한 자체 이벤트 타입이 저장소를 정상적으로 거치는지, 타입별 읽기 시 해당 타입의 이벤트를 반환하는지, 동일한 버전으로 추가를 시도하는 여러 작성자 중 정확히 하나만 추가되는지 등을 검증합니다.