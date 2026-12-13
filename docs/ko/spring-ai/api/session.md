# 세션 메모리

세션 메모리는 대화를 추가 전용(append-only) 이벤트 로그로 유지하며, 해당 로그의 뷰(view)로부터 모델이 보게 될 프롬프트를 구성합니다.
[Chat Memory](./chat-memory.md)가 대화 ID별로 단순 플랫 메시지 목록을 저장하는 것과 달리, 세션은 긴 대화 과정에서 에이전트에게 필요한 요소들을 추가합니다:

- **구조화된 이벤트.**
  모든 메시지는 ID, 타임스탬프, 세션 및 메타데이터를 갖는 `SessionEvent`이며, 다른 이벤트 유형들도 동일한 로그에 발생한 내용을 기록합니다.
- **턴 인식 압축.**
  트리거는 히스토리가 언제 너무 커졌는지를 결정하고, 전략은 항상 턴 경계(turn boundary)를 기준으로 뷰에서 제외할 대상을 결정합니다. 따라서 모델은 결과 없는 도구 호출이나 질문 없는 답변을 절대 보지 않게 됩니다.
  압축은 로그를 절대 변경하지 않으며, 그 이후의 뷰를 정의하는 경계를 추가(append)할 뿐입니다.
- **저장소 SPI.**
  `SessionRepository`는 테스트를 위한 인메모리 구현체와 프로덕션 환경을 위한 JDBC 구현체를 제공합니다. 사용자가 직접 구현한 저장소도 동일한 계약(contract) 테스트를 통과할 수 있습니다.

세션은 상태(state)이며, 그 위에서 실행되는 것은 상태가 아닙니다.
세션 어드바이저가 포함된 `ChatClient`는 이러한 런타임이자 하네스(harness) 중 하나입니다. 이 런타임은 뷰를 읽고, 모델을 호출하고, 발생한 내용을 추가하며, 자체적인 상태는 전혀 유지하지 않습니다. 따라서 특정 턴은 어떤 인스턴스에서든 실행될 수 있고, 다음 턴은 또 다른 인스턴스에서 실행될 수 있습니다.
직접 구현한 루프와 같은 또 다른 하네스도 동일한 `SessionService`를 통해 동일한 세션에서 실행됩니다.
후속 기능들은 이러한 분리를 기반으로 구축됩니다. 세션은 자체 상태, 실행 중인 턴, 결정을 기다리는 턴을 전달하며, 모든 하네스는 동일한 방식으로 이를 읽고 설정합니다.

## 모듈 {#session-modules}

| 모듈 | 아티팩트 | 내용 |
| --- | --- | --- |
| Session | `spring-ai-session` | 핵심 모듈: `Session`, `SessionEvent`, `SessionService`, `InMemorySessionRepository`를 포함한 `SessionRepository`, `EventFilter` 및 압축, `ChatModelSummarizer` 포함. `ChatClient`에 대한 의존성 없음. |
| Session Advisor | `spring-ai-session-advisor` | `ChatClient` 통합: `SessionMemoryAdvisor`, `SessionTurnAdvisor`, `SessionAdvisors`. |
| JDBC Session | `spring-ai-session-jdbc` | 스키마 스크립트를 포함한 PostgreSQL, MySQL, MariaDB, Microsoft SQL Server, H2용 `JdbcSessionRepository`. |
| Auto-configuration | `spring-ai-autoconfigure-model-session`, `spring-ai-autoconfigure-model-session-jdbc` | `SessionService` 및 `JdbcSessionRepository` 빈과 관련 프로퍼티. |
| Starter | `spring-ai-starter-model-session-jdbc` | Spring Boot의 JDBC 스타터와 함께 위의 모든 항목 포함. |

## 빠른 시작 {#_quick_start}

스타터를 추가합니다:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-session-jdbc</artifactId>
</dependency>
```

클래스패스에 `DataSource`가 있으면 Spring Boot는 `JdbcSessionRepository`와 `SessionService` 빈을 생성하고, 데이터베이스 메타데이터에서 SQL 방언(dialect)을 감지하며, 임베디드 데이터베이스의 스키마를 초기화합니다.
개발 환경에서 PostgreSQL이나 MySQL을 사용하는 경우, `spring.ai.session.repository.jdbc.initialize-schema=always`로 스키마를 초기화하세요.

어드바이저를 `ChatClient`에 연결하고 매 호출마다 세션 ID를 전달합니다:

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

아직 존재하지 않는 세션은 처음 사용할 때 생성됩니다.
세션 ID는 매 호출마다 필수입니다. 공유된 기본 세션을 사용하면 서로 다른 사용자의 히스토리가 조용히 병합될 수 있으므로 대체(fallback) 메커니즘을 제공하지 않습니다.

Spring Boot를 사용하지 않거나 테스트 환경인 경우, 인메모리 저장소를 기반으로 서비스를 구축합니다:

```java
SessionService sessionService = DefaultSessionService.builder()
    .sessionRepository(InMemorySessionRepository.builder().build())
    .build();
```

::: info
`InMemorySessionRepository`는 테스트 및 데모용입니다. 재시작 시 세션이 손실되며 인스턴스 간에 공유되지 않습니다.
:::

## 다음 단계 {#_where_to_go_next}

- [핵심 개념](./session/concepts.md): 세션, 이벤트, 턴, 활성 뷰 및 `SessionService` API.
- [이벤트 필터링](./session/event-filter.md): 읽기 작업이 반환하는 내용과 윈도우가 턴의 온전성을 유지하는 이유.
- [압축](./session/compaction.md): 트리거, 윈도우 전략, 요약 및 압축 패스(pass)가 기록되는 방식.
- [회상(Recall)](./session/recall.md): 로그에 대한 키워드 검색 및 이를 모델에 제공하는 `conversation_search` 도구.
- [시스템 메시지](./session/system-messages.md): 시스템 프롬프트가 구성(configuration)인 이유와 저장 옵트인(opt-in).
- [ChatClient 통합](./session/chat-client.md): 어드바이저, 컨텍스트 키 및 저장되는 내용.
- [JDBC 저장소](./session/jdbc.md): 테이블, 방언, 자동 구성 프로퍼티 및 커스텀 저장소 작성 방법.
- [확장 지점](./session/extending.md): 사용자 정의 이벤트 유형, 로그에서 파생된 상태, 세션 어드바이저를 감싸는 어드바이저 및 데코레이트된 서비스.