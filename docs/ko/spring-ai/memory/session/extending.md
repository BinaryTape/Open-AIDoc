# 확장 지점

세션은 로그와 이에 대한 몇 가지 규칙으로 이루어져 있습니다.
이 페이지에서는 Spring AI를 변경하지 않고도 이러한 규칙을 기반으로 구축할 수 있는 항목들을 설명합니다. 사용자 정의 이벤트 유형, 로그에서 파생된 상태, 세션 어드바이저를 둘러싼 어드바이저, 데코레이트된 서비스, 사용자 정의 저장소 등이 여기에 해당합니다.

::: tip 커뮤니티: Spring AI Session Extensions
[Spring AI Session Extensions](https://spring-ai-community.github.io/spring-ai-session-extensions/latest-snapshot/)는 커뮤니티에서 유지 관리하는 프로젝트로, 오직 이러한 확장 지점만을 기반으로 구축되었습니다.
이 프로젝트의 [turn status](https://spring-ai-community.github.io/spring-ai-session-extensions/latest-snapshot/turn/turn-status/)는 자체 이벤트 유형, 최신 이벤트 형태의 상태 및 버전 확인 추가(version-checked appends)를 사용하며, [turn advisors](https://spring-ai-community.github.io/spring-ai-session-extensions/latest-snapshot/turn/chat-client/)는 세션 어드바이저를 둘러싸서 실행됩니다.
:::

## 사용자 정의 이벤트 유형 {#session-extending-event-types}

이벤트 유형은 이름입니다.
`EventType.of(name)`을 통해 이벤트 유형을 얻을 수 있으며, 모든 저장소는 이를 보관합니다.

```java
static final EventType AUDIT = EventType.of("ACME.AUDIT");

sessionService.appendEvent(SessionEvent.builder()
    .sessionId(sessionId)
    .type(AUDIT)
    .payload("action", "exported")
    .build());

// 해당 유형의 모든 이벤트 (오래된 순)
List<SessionEvent> audits = sessionService.getEvents(sessionId,
    EventFilter.builder().eventTypes(Set.of(AUDIT)).build());
```

- 이름은 대문자, 숫자, `_`, `.`으로 구성되며 문자로 시작하고 최대 64자까지 가능합니다.
- 위의 `ACME.`처럼 고유한 접두사(prefix)로 시작하세요.
  Spring AI는 향후 릴리스에서 이벤트 유형을 추가할 수 있으므로, 접두사를 사용하면 이들과 분리하여 구분할 수 있습니다.
- 데이터는 JSON으로 저장되는 맵(Map)인 페이로드(payload)에 들어갑니다.
- 사용자 정의 유형의 이벤트는 대화(conversation)의 일부가 아닙니다.
  세션 어드바이저 및 압축(compaction) 시 읽기를 수행하는 `EventFilter.active()`는 메시지 이벤트만 선택하므로, 이러한 이벤트는 모델로 전송되지 않으며 압축 과정에서 읽거나 처리하지도 않습니다.
- 위 예시처럼 전체 로그에서 이벤트를 읽으세요.
  활성 뷰(active view)는 이들을 찾을 위치가 아닙니다. `activeView(true)`가 설정된 필터는 가장 최근 압축 이후에 추가된 이벤트만 반환합니다.
- 다른 모든 이벤트와 마찬가지로 세션이 존재하는 동안에는 결코 변경되거나 제거되지 않습니다.

## 최신 이벤트로서의 상태 {#session-extending-state}

로그는 추가 전용(append-only)이므로, 변경되는 상태는 업데이트되는 필드가 아닙니다.
이는 특정 유형의 가장 최신 이벤트입니다. 즉, 누가 세션을 보유하고 있는지, 세션이 무엇을 기다리고 있는지, 리소스를 얼마나 사용했는지 등입니다.
이를 읽는 작업은 유형별로 한 번 읽는 것으로 수행됩니다.

```java
List<SessionEvent> newest = sessionService.getEvents(sessionId,
    EventFilter.builder().eventTypes(Set.of(CLAIM)).lastN(1).build());
```

상태를 작성할 때는 동시에 동일한 상태를 읽는 다른 작성자(writer)로부터 안전해야 합니다.
버전을 지정하는 `appendEvents`가 이 역할을 수행합니다. [낙관적 동시성(Optimistic concurrency)](./concepts.md#optimistic-concurrency)에서 설명하듯, 버전을 읽은 이후 로그가 변경되지 않은 경우에만 이벤트를 추가합니다.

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

1. 먼저 버전을 확인합니다.
2. 그 다음 결정의 기준이 되는 내용을 확인합니다.
3. `false`는 그사이에 다른 작성자가 이벤트를 추가했음을 의미합니다. 다시 읽고 다시 결정해야 합니다.
4. 시도 횟수를 제한합니다. 로그가 계속 변경된다고 해서 호출자를 무한정 대기시켜서는 안 됩니다.

이 작업을 안전하게 만들기 위한 세 가지 규칙이 있습니다:

- **버전이 확인되는 `appendEvents`로만 상태 이벤트를 작성하세요.**
  동일한 버전으로 추가를 시도하는 여러 작성자 중 정확히 하나만 추가됩니다.
  모든 저장소는 이를 보장하며, 저장소 계약 테스트(repository contract tests)에서 이를 확인합니다.
  일반 `appendEvent`는 확인 과정이 없으며 항상 반영되므로, 한 작성자가 상태 이벤트에 이를 사용하면 모든 작성자에 대한 규칙이 깨집니다.
- **감싸고 있는 트랜잭션 외부에서 실행하세요.**
  자동 구성된 `JdbcSessionRepository`는 애플리케이션의 트랜잭션 관리자가 동일한 `DataSource`에 있을 때 해당 트랜잭션 관리자 내에서 실행되므로, 호출자의 트랜잭션에 그 내부에서 수행된 세션 호출이 포함됩니다.
  MySQL 및 MariaDB의 기본값인 REPEATABLE READ 이상의 격리 수준을 갖는 트랜잭션 내부에서는 버전을 읽을 때 그사이에 다른 작성자가 커밋한 내용을 볼 수 없습니다.
  따라서 모든 시도가 동일한 이전 버전을 읽게 되어 실패하며, 일부 데이터베이스에서는 실패한 쓰기 작업이 `false`를 반환하는 대신 예외를 발생시킵니다.
- **다른 상태 이벤트뿐만 아니라 어떤 추가 작업이든 버전을 변경할 수 있음을 예상해야 합니다.**
  메모리 어드바이저가 저장하는 메시지나 압축 작업 등이 이에 해당합니다.
  이 때문에 루프에서 상태를 다시 읽고, 첫 번째 `false`에서 포기하지 않는 것입니다.

## 세션 어드바이저를 둘러싼 어드바이저 {#session-extending-advisors}

사용자 정의 어드바이저는 다른 어드바이저들의 순서(order)에 따라 위치가 결정됩니다.
순서 값이 낮을수록 더 바깥쪽에서 실행됩니다.

| 어드바이저 | 순서 | 실행 시점 |
| --- | --- | --- |
| `SessionTurnAdvisor.DEFAULT_ORDER` | `HIGHEST_PRECEDENCE + 200` | `ChatClient` 호출당 한 번, 도구 호출(tool-calling) 루프 주위에서 실행됩니다. |
| `ToolCallingAdvisor.DEFAULT_ORDER` | `HIGHEST_PRECEDENCE + 300` | 루프 자체. |
| `SessionMemoryAdvisor.DEFAULT_ORDER` | `HIGHEST_PRECEDENCE + 1000` | 루프의 라운드당 한 번. |

따라서 `SessionTurnAdvisor.DEFAULT_ORDER`보다 낮은 순서를 가진 어드바이저는 세션 어드바이저를 포함한 전체 턴(turn)을 보게 되며, 루프보다 높은 순서를 가진 어드바이저는 각 라운드마다 실행됩니다.
위 표는 기본값을 나타냅니다.
다른 순서로 등록한 도구 호출 루프는 해당 기준선을 함께 이동시키며, 루프가 없는 `ChatClient`에는 라운드가 없습니다.

`SessionContexts`는 세션 어드바이저가 읽는 내용을 어드바이저 컨텍스트에서 읽어오므로, 여러분의 어드바이저도 세션 어드바이저와 동일한 방식으로 세션 이름을 지정하고 생성할 수 있습니다:

```java
public ChatClientResponse adviseCall(ChatClientRequest request, CallAdvisorChain chain) {
    String sessionId = SessionContexts.sessionId(request.context()); // (1)
    sessionService.findOrCreate(SessionContexts.createRequest(sessionId, request.context())); // (2)
    // ... 턴 이전
    ChatClientResponse response = chain.nextCall(request);
    // ... 턴 이후
    return response;
}
```

1. 호출의 세션 ID입니다. 호출에 세션 ID가 없는 경우 `IllegalStateException`이 발생합니다.
2. `SessionTurnAdvisor`보다 먼저 실행되는 어드바이저는 동일한 메타데이터로 세션을 직접 생성합니다.

이는 블로킹 경로(blocking path)입니다.
`adviseStream`에서는 턴 이후의 작업이 반환된 Flux 내부(예: `doOnComplete`)에 속해야 합니다. `chain.nextStream(request)` 뒤에 배치된 코드는 턴 이전인 Flux가 조립(assemble)될 때 실행되기 때문입니다.

컨텍스트 키는 `SessionMemoryAdvisor`의 상수입니다. [컨텍스트 키](./chat-client.md#session-chat-client-keys)에 나열된 세션 ID, 세션 메타데이터, 그리고 메모리 어드바이저가 요청 및 응답에 대해 저장한 이벤트 ID가 이에 해당합니다.

## 서비스 데코레이트하기 {#session-extending-service}

`SessionService`는 인터페이스이며, 세션 어드바이저는 이 인터페이스를 전달받습니다.
데코레이터는 권한 부여(authorization)와 같은 횡단 관심사(cross-cutting concern)를 모든 읽기 및 쓰기 작업에 추가합니다.
Spring Boot에서는 다음과 같이 `SessionServiceDecorator` 빈을 선언합니다:

```java
@Bean
SessionServiceDecorator authorizingSessionService() {
    return sessionService -> new AuthorizingSessionService(sessionService);
}
```

- **데코레이터는 자동 구성된 서비스에만 적용됩니다.**
  Spring AI는 컨텍스트에 정확히 하나의 `SessionRepository` 빈(JDBC 스타터가 제공)이 있을 때 이를 생성합니다.
  사용자 정의 `SessionService` 빈은 이를 대체하며, `InMemorySessionRepository`를 기반으로 직접 빌드한 서비스도 마찬가지입니다. 둘 다 데코레이터가 적용되지 않으므로 이러한 서비스는 직접 감싸야 합니다.
- **마지막 데코레이터가 가장 바깥쪽이 됩니다.**
  데코레이터는 빈 순서대로 적용됩니다. 첫 번째 데코레이터는 서비스 자체를 감싸고, 다음 데코레이터들은 그 결과를 순차적으로 감쌉니다.
  따라서 호출은 마지막 데코레이터를 가장 먼저 거치게 됩니다.
  다른 데코레이터보다 먼저 확인을 수행해야 하는 데코레이터에는 가장 낮은 우선순위(lowest precedence)를 부여하세요.

## 사용자 정의 저장소 {#session-extending-repository}

[저장소 구현하기](../../integrations/stores/session-jdbc.md#session-jdbc-custom)에서는 `SessionRepository`의 규약(contract)을 설명합니다.
`spring-ai-test`의 `AbstractSessionRepositoryContractTests`는 이를 검증합니다. 이를 상속(subclass)하여 여러분의 저장소를 반환하도록 구현하세요.
이 테스트에는 저장소가 준수해야 하는 이 페이지의 규칙들이 포함되어 있습니다. 최대 길이의 이름을 포함하여 사용자 정의 이벤트 유형이 저장소를 통과하는지, 유형별 읽기가 해당 유형의 이벤트를 반환하는지, 동일한 버전으로 추가를 시도하는 여러 작성자 중 정확히 하나만 추가되는지 등이 검증됩니다.