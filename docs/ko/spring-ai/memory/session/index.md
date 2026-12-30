# 세션 API

세션 API(Session API)는 대화에서 발생하는 모든 내용을 추가 전용(append-only) 이벤트 로그로 보관합니다.
이 API의 첫 번째 용도는 세션 메모리입니다. 모델이 확인하는 프롬프트는 해당 로그의 뷰(view)를 기반으로 구성됩니다.
이 로그는 단순히 대화의 메시지에만 국한되지 않습니다. [확장 포인트](./extending.md)에서 설명하듯 애플리케이션이나 라이브러리가 에이전트 하네스(agent harness)의 상태 등 고유한 이벤트를 로그에 직접 기록할 수도 있습니다.
[Chat Memory](../chat-memory.md)가 대화 ID별로 단순한 메시지 플랫 목록(flat list)을 저장하는 반면, 세션은 긴 대화 과정에서 에이전트에게 필요한 다음과 같은 기능들을 추가로 제공합니다.

- **구조화된 이벤트(Structured events).**
  모든 메시지는 ID, 타임스탬프, 소속 세션 및 메타데이터를 포함하는 `SessionEvent`입니다. 다른 이벤트 유형들도 동일한 로그에 발생한 내용을 기록합니다.
- **턴 인식 압축(Turn-aware compaction).**
  트리거(Trigger)가 히스토리가 너무 커진 시점을 감지하고, 전략(Strategy)이 뷰에서 제외할 내용을 결정합니다. 이는 항상 턴(turn) 경계를 기준으로 수행되므로, 모델에 결과가 누락된 도구 호출이나 질문이 없는 답변이 전달되지 않습니다.
  압축이 수행되더라도 기존 로그는 절대 변경되지 않으며, 이후의 뷰를 정의하는 경계(boundary)를 추가할 뿐입니다.
- **리포지토리 SPI(A repository SPI).**
  `SessionRepository`는 테스트를 위한 인메모리(in-memory) 구현체와 프로덕션 환경을 위한 JDBC 구현체를 제공합니다. 직접 구현한 커스텀 저장소도 동일한 계약 테스트(contract tests)를 통과할 수 있습니다.

세션은 '상태'이며, 세션 위에서 실행되는 대상은 상태를 갖지 않습니다.
세션 어드바이저(advisors)가 설정된 `ChatClient`는 이러한 런타임(하네스) 중 하나입니다. 이 런타임은 뷰를 읽고, 모델을 호출하며, 발생한 이벤트를 추가하지만 자체적인 상태는 유지하지 않습니다. 따라서 특정 턴은 어떤 인스턴스에서든 실행될 수 있으며, 다음 턴은 또 다른 인스턴스에서 실행될 수 있습니다.
사용자가 직접 구성한 루프와 같은 또 다른 하네스도 동일한 `SessionService`를 통해 같은 세션 위에서 동작합니다.

## 모듈 {#session-modules}

| 모듈 | 아티팩트 | 내용 |
| --- | --- | --- |
| Session | `spring-ai-session` | 코어 모듈: `Session`, `SessionEvent`, `SessionService`, `InMemorySessionRepository`를 포함한 `SessionRepository`, `EventFilter` 및 압축(`ChatModelSummarizer` 포함). `ChatClient`에 대한 의존성이 없습니다. |
| Session Advisor | `spring-ai-session-advisor` | `ChatClient` 연동: `SessionMemoryAdvisor`, `SessionTurnAdvisor` 및 `SessionAdvisors`. |
| JDBC Session | `spring-ai-session-jdbc` | PostgreSQL, MySQL, MariaDB, Microsoft SQL Server, H2, HSQLDB를 지원하는 `JdbcSessionRepository`와 스키마 스크립트. |
| Auto-configuration | `spring-ai-autoconfigure-model-session`, `spring-ai-autoconfigure-model-session-jdbc` | `SessionService` 및 `JdbcSessionRepository` 빈과 관련 프로퍼티. |
| Starter | `spring-ai-starter-model-session-jdbc` | 위의 모든 구성 요소와 Spring Boot의 JDBC 스타터가 포함되어 있습니다. |

## 빠른 시작 {#_quick_start}

스타터를 추가합니다:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-session-jdbc</artifactId>
</dependency>
```

애플리케이션에 단일 `DataSource` 빈이 있거나 `@Primary`로 지정된 빈이 있는 경우, Spring Boot는 `JdbcSessionRepository` 및 `SessionService` 빈을 생성하고, 데이터베이스 메타데이터에서 SQL 방언(dialect)을 감지하며, 임베디드 데이터베이스의 스키마를 초기화합니다.
마찬가지로 `SessionService` 빈도 단일 또는 기본(primary) `SessionRepository` 빈을 필요로 합니다.
JDBC 스타터가 없으면 `SessionRepository` 빈을 직접 선언하지 않는 한 `SessionService` 빈이 생성되지 않습니다.
개발 환경에서 PostgreSQL이나 MySQL을 사용하는 경우 `spring.ai.session.repository.jdbc.initialize-schema=always` 설정을 통해 스키마를 초기화할 수 있습니다.

`ChatClient`에 어드바이저를 연결하고 매 호출마다 세션 ID를 전달합니다:

```java
@Bean
ChatClient chatClient(ChatModel chatModel, SessionService sessionService) {
    return ChatClient.builder(chatModel)
        .defaultAdvisors(SessionAdvisors.builder(sessionService)
            .compaction(new TurnCountTrigger(20), WindowCompactionStrategy.builder().lastTurns(10).build())
            .build())
        .build();
}

String answer = chatClient.prompt()
    .user("Hello!")
    .advisors(SessionAdvisors.session("session-abc"))
    .call()
    .content();
```

아직 존재하지 않는 세션은 최초 사용 시점에 생성됩니다.
모든 호출에는 세션 ID가 반드시 필요합니다. 기본 세션을 공유할 경우 서로 다른 사용자의 히스토리가 의도치 않게 병합될 수 있으므로 폴백(fallback) 기능은 제공되지 않습니다.

Spring Boot를 사용하지 않거나 테스트 환경인 경우, 인메모리 리포지토리를 기반으로 서비스를 빌드합니다:

```java
SessionService sessionService = DefaultSessionService.builder()
    .sessionRepository(InMemorySessionRepository.builder().build())
    .build();
```

::: info
`InMemorySessionRepository`는 테스트 및 데모용입니다. 애플리케이션 재시작 시 세션이 유실되며, 여러 인스턴스 간에 공유되지 않습니다.
:::

## 다음 단계 {#_where_to_go_next}

- [개념](./concepts.md): 세션, 이벤트, 턴, 활성 뷰(active view) 및 `SessionService` API.
- [이벤트 필터링](./event-filter.md): 읽기 작업의 반환 내용과 윈도우가 턴의 온전성을 유지하는 이유.
- [압축](./compaction.md): 트리거, 윈도우 전략, 요약 및 압축 패스(pass) 기록 방식.
- [회상(Recall)](./recall.md): 로그 기반 키워드 검색 및 이를 모델에 제공하는 `conversation_search` 도구.
- [시스템 메시지](./system-messages.md): 시스템 프롬프트가 구성(configuration)으로 취급되는 이유와 이를 저장하기 위한 옵트인(opt-in) 방식.
- [ChatClient 연동](./chat-client.md): 어드바이저, 컨텍스트 키, 저장되는 데이터.
- [JDBC 리포지토리](../../integrations/stores/session-jdbc.md): 테이블, 데이터베이스 방언, 자동 구성 프로퍼티 및 커스텀 리포지토리 작성 방법.
- [확장 포인트](./extending.md): 커스텀 이벤트 유형, 로그에서 파생된 상태, 세션 어드바이저를 감싸는 래퍼 어드바이저, 데코레이트된 서비스.