# JDBC 저장소 (JDBC Repository)

`spring-ai-session-jdbc`는 세션을 관계형 데이터베이스에 저장합니다.
PostgreSQL, MySQL, MariaDB, Microsoft SQL Server 및 H2를 기본적으로 지원합니다.

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-session-jdbc</artifactId>
</dependency>
```

## 테이블 {#_tables}

```text
AI_SESSION          세션 메타데이터: id, created_at, expires_at, metadata JSON, event_version
AI_SESSION_INDEX    인덱싱된 메타데이터 속성: session_id, attr_name, attr_value (FK → AI_SESSION)
AI_SESSION_EVENT    이벤트 로그, 데이터베이스가 할당한 seq로 정렬 (FK → AI_SESSION, ON DELETE CASCADE)
```

이 로그는 추가 전용(append-only)입니다. 컴팩션(compaction)은 활성 뷰(active view)를 이벤트 ID로 지정하는 `COMPACTION` 행을 추가하기만 하며, 기존 행을 업데이트하거나 삭제하지 않습니다.

## 스키마 {#_schema}

스키마 스크립트는 클래스패스(classpath)에 있습니다.
지원되는 각 데이터베이스는 데이터베이스 메타데이터에서 감지되는 방언(dialect)과 스크립트를 가집니다.

| 데이터베이스 | 방언 (Dialect) | 스크립트 |
| --- | --- | --- |
| PostgreSQL | `PostgresJdbcSessionRepositoryDialect` | `org/springframework/ai/session/jdbc/schema-postgresql.sql` |
| MySQL, MariaDB | `MysqlJdbcSessionRepositoryDialect` | `org/springframework/ai/session/jdbc/schema-mysql.sql` |
| Microsoft SQL Server (2016 이상) | `SqlServerJdbcSessionRepositoryDialect` | `org/springframework/ai/session/jdbc/schema-sqlserver.sql` |
| H2 | `H2JdbcSessionRepositoryDialect` | `org/springframework/ai/session/jdbc/schema-h2.sql` |

지원되지 않는 기타 데이터베이스는 시작 시 `IllegalStateException`을 발생시키며 거부됩니다. 다른 데이터베이스를 사용하려면 `JdbcSessionRepositoryDialect`를 구현하여 빌더에 전달하세요.

자동 구성(auto-configuration)을 사용하면 시작 시 `initialize-schema`가 스크립트를 적용합니다.
그렇지 않은 경우 Spring Boot의 SQL 초기화(`spring.sql.init.schema-locations=classpath:org/springframework/ai/session/jdbc/schema-postgresql.sql`)를 사용하거나, 마이그레이션 도구에 스크립트를 복사하여 사용하세요.
이 스크립트들은 재실행해도 안전합니다.

## 수동 빈 설정 {#_manual_bean_setup}

```java
@Bean
SessionRepository sessionRepository(DataSource dataSource) {
    return JdbcSessionRepository.builder()
        .dataSource(dataSource)                               // 방언이 자동으로 감지됨
        .build();
}

@Bean
SessionService sessionService(SessionRepository sessionRepository) {
    return DefaultSessionService.builder().sessionRepository(sessionRepository).build();
}
```

빌더는 다음과 같은 선택적 재정의(override)를 지원합니다.

```java
JdbcSessionRepository.builder()
    .dataSource(dataSource)
    .dialect(new PostgresJdbcSessionRepositoryDialect())      // 명시적 방언 지정
    .transactionManager(transactionManager)                   // 사용자 지정 트랜잭션 매니저
    .jsonMapper(jsonMapper)                                   // 메타데이터 및 페이로드의 JSON 직렬화기
    .indexedAttributes(Set.of("tenant"))                      // 프린시펄(principal) 이름 외 추가 인덱싱 속성
    .build();
```

## 설계 노트 {#_design_notes}

**이벤트 직렬화.**
이벤트는 네 개의 컬럼에 저장됩니다: `event_type`, `message_type` (메시지를 포함하는 이벤트의 `MessageType`, 그렇지 않으면 `NULL`), `message_content` (해당 메시지의 일반 텍스트, 저장소에서 검색할 수 있도록 별도 컬럼으로 분리), `payload` (JSON, `NULL` 불가).
세션 및 이벤트의 `metadata` 컬럼 또한 JSON이며 `NULL`이 될 수 없습니다. nullable로 설정되어 있던 이전 스크립트로 생성된 테이블에는 제약 조건을 추가해야 합니다.
메시지가 포함된 이벤트의 경우, 페이로드는 메시지의 순서가 지정된 Spring AI의 `MessagePart`들과 그 메타데이터를 파트 자체의 다형성 JSON으로 직렬화하여 담고 있으므로, 미디어, 툴 호출, 툴 결과 및 제공자 서명 추론(provider-signed reasoning)이 왕복(round trip) 변환 후에도 모두 보존됩니다.
다른 모든 이벤트 유형의 경우 `SessionEvent.getPayload()`를 담습니다.
`SessionEventCodec`이 이러한 형태를 정의하므로, 자체 저장소를 구현할 때도 동일한 방식을 유지할 수 있습니다.

**멱등 추가 (Idempotent append).**
`appendEvent`는 삽입하기 전에 세션 행 락(row lock) 하에서 이벤트 ID를 조회합니다.
동일한 세션에 이미 저장된 ID는 재시도된 추가로 간주되어 no-op(아무 작업도 하지 않음) 처리되며, 다른 세션에서 사용 중인 ID는 거부됩니다.
고유 제약 조건 위반(unique-constraint violation)에 의존하지 않고 먼저 확인함으로써, 재실행(replay) 시 호출자의 외부 트랜잭션이 롤백 전용(rollback-only)으로 표시되거나 PostgreSQL 및 `XACT_ABORT ON`이 설정된 SQL Server에서 트랜잭션이 중단되는 것을 방지합니다.
`saveIfAbsent` 역시 동일한 이유로 이 두 데이터베이스에서 제약 조건 위반을 방지합니다: PostgreSQL의 `INSERT … ON CONFLICT DO NOTHING`과 SQL Server의 삽입 전용 `MERGE`는 업데이트 카운트를 통해 기존 ID의 존재 여부를 보고합니다.

**낙관적 동시성 제어 (Optimistic concurrency).**
새로운 이벤트가 추가될 때마다, 그리고 `appendEvents`가 성공할 때마다 `AI_SESSION`의 `event_version` 컬럼이 증가합니다.
`appendEvents`는 삽입 전에 `UPDATE … WHERE event_version = ?`로 버전을 확보하므로, 동시에 실행된 두 컴팩션이 둘 다 경계(boundary)를 설정할 수는 없습니다.
`appendEvent` 또한 동일한 행 락 하에서 먼저 버전을 증가시키므로, 컴팩션이 추가 중인 이벤트를 놓치지 않습니다. 이벤트의 `seq`는 컴팩션이 커밋된 후에만 할당되며, 컴팩션 이후 추가된 것으로 뷰에 들어오게 됩니다.

![컴팩션과 동시 추가](/spring-ai/session/session-jdbc-append-sequence.svg)

**활성 뷰 (The active view).**
뷰 플래그를 사용한 읽기는 세션의 가장 최신 `COMPACTION` 행을 선택하고, 단일 쿼리로 해당 행이 지정한 행들과 그 경계 이후의 모든 행을 `seq` 순으로 조회한 다음, `EventFilter.apply`를 통해 이들을 뷰 순서로 정렬하고 필터링 및 윈도우(window)를 적용합니다.

**윈도우 (Windows).**
`lastN` 윈도우는 `ORDER BY seq DESC LIMIT ?` 방식을 사용하며, SQL Server에서는 `OFFSET 0 ROWS FETCH NEXT ? ROWS ONLY`를 사용합니다.
윈도우가 턴(turn) 중간에 걸치는 경우, `(session_id, seq)` 인덱스를 활용하여 가장 가까운 이전 사용자 메시지와 윈도우 사이의 행들을 가져오는 제한된 추가 쿼리를 한 번 더 실행하므로 윈도우가 턴을 온전하게 유지합니다.
모든 뷰를 읽기 전에 조회하는 세션의 최신 경계는 `(session_id, event_type, seq)` 인덱스를 통해 처리됩니다.

**키는 대소문자를 구분합니다 (Keys are case-sensitive).**
MySQL 및 MariaDB에서 ID와 인덱스 컬럼은 `utf8mb4_bin` 정렬(collation)을 사용하고, SQL Server에서는 `Latin1_General_100_BIN2` 정렬을 사용하므로, 다른 데이터베이스와 마찬가지로 `findByMetadata` 및 ID 조회가 대소문자를 구분합니다.
이 세 데이터베이스는 키를 비교할 때 후행 공백(trailing space)을 무시하므로, 세션 ID나 이벤트 ID가 후행 공백의 유무로만 구분되어서는 안 됩니다. 즉, `abc`와 공백이 뒤따르는 `abc `는 이들 데이터베이스에서는 동일한 ID이지만 PostgreSQL과 H2에서는 서로 다른 ID입니다.
`findByMetadata`는 쿼리가 반환한 세션에 대해 전체 값을 다시 비교하므로 이에 영향을 받지 않습니다.

**인덱싱된 속성 (Indexed attributes).**
저장소는 저장할 때마다 `SessionAttributes.PRINCIPAL_NAME`을 항상 포함하여, 인덱싱되도록 구성된 키를 가진 메타데이터 항목들을 `AI_SESSION_INDEX`에 값의 앞 512자를 기준으로 속성당 한 행씩 복사합니다. 그 후 쿼리가 반환한 세션에 대해 전체 값을 비교하므로, 해당 행은 일치 여부를 판단하는 것이 아니라 접두사 인덱스(prefix index) 역할을 합니다.
`findByMetadata(name, value)`는 해당 테이블에 대한 단일 쿼리 실행 후 반환된 결과에 대해 완전 일치(exact match)를 확인합니다.

**`synthetic` 컬럼**은 메타데이터 JSON 내부에만 들어있는 것이 아니라 별도로 저장되므로, `excludeSynthetic`은 인프로세스(in-process) 스캔 대신 SQL 술어(predicate)로 처리됩니다.

**검색 (Search).**
`searchEvents`는 세션의 메시지 행에 대한 단일 쿼리입니다. 키워드당 하나의 `LOWER(COALESCE(message_content, '')) LIKE LOWER(?) ESCAPE '!'` 술어가 생성되고, `OR` 또는 `AND`로 결합되며, `seq` 순으로 정렬됩니다.
데이터베이스가 양변을 모두 소문자로 변환하므로 일관된 규칙으로 키워드와 텍스트의 대소문자를 접습니다(fold).
키워드는 앞뒤로 `%`에 둘러싸이며, `!`, `%`, `_`는 이스케이프되고, SQL Server에서는 `[`도 이스케이프되어 텍스트 그대로 매칭됩니다.
페이지는 첫 번째 일치 항목부터 읽힙니다. 쿼리는 해당 페이지 및 그 이전 페이지들로 제한되며, 저장소는 해당 페이지만 유지합니다.
텍스트 인덱스는 없습니다. 검색은 단일 세션의 행들을 스캔하며, 이는 `(session_id, seq)` 인덱스로 범위가 제한됩니다.
방언(dialect)은 `getKeywordPredicate()` 및 `toKeywordParameter(keyword)`를 사용하여 술어와 바인딩 값을 변경할 수 있습니다.

## 자동 구성 (Auto-configuration) {#_auto_configuration}

스타터인 `spring-ai-starter-model-session-jdbc`는 Spring Boot의 JDBC 스타터와 함께 두 가지 자동 구성을 제공합니다.
단일 `DataSource` 빈이 존재할 때 `JdbcSessionRepositoryAutoConfiguration`은 `JdbcSessionRepository`를 생성하고, `SessionServiceAutoConfiguration`은 구현 방식에 관계없이 단일 `SessionRepository` 빈 위에 `DefaultSessionService`를 생성합니다.
두 설정 모두 `@ConditionalOnMissingBean`을 사용하므로, 둘 중 어느 타입이든 사용자가 직접 빈을 선언하면 자동 구성은 물러납니다.
저장소는 애플리케이션의 단일 `PlatformTransactionManager`가 JDBC나 JPA 등 동일한 `DataSource`를 대상으로 하거나 JTA 매니저인 경우, 해당 트랜잭션 매니저 내에서 쓰기 작업을 실행합니다. 메시지 브로커나 문서 저장소용 매니저와 같은 다른 매니저의 경우, 자체 `DataSourceTransactionManager`를 사용합니다.
`SessionServiceDecorator` 빈은 모든 `SessionService` 빈을 후처리(post-processing)하지 않고도 권한 부여와 같은 횡단 관심사(cross-cutting concern)를 위해 자동 구성된 서비스를 래핑합니다.

| 속성 | 기본값 | 설명 |
| --- | --- | --- |
| `spring.ai.session.time-to-live` | `60d` | 세션 자체의 TTL 없이 서비스가 생성하는 세션의 유효 기간(TTL); `2h`, `30d` 등 모든 `Duration` 형식. |
| `spring.ai.session.allow-system-messages` | `false` | `SystemMessage`를 세션에 저장할 수 있는지 여부; [시스템 메시지](./system-messages.md) 참조. |
| `spring.ai.session.repository.jdbc.initialize-schema` | `embedded` | 스키마 스크립트 실행 시점: `embedded` (H2와 같은 임베디드 데이터베이스), `always` 또는 `never`. |
| `spring.ai.session.repository.jdbc.schema` | `classpath:org/springframework/ai/session/jdbc/schema-@@platform@@.sql` | 스키마 스크립트 경로; `@@platform@@`은 감지된 데이터베이스로 치환됨. |
| `spring.ai.session.repository.jdbc.platform` | 감지됨 | `@@platform@@`을 치환하는 데 사용되는 플랫폼 감지 설정을 재정의. |
| `spring.ai.session.repository.jdbc.continue-on-error` | `true` | 스키마 스크립트 실행 실패 시 시작 프로세스를 계속 진행할지 여부. |
| `spring.ai.session.repository.jdbc.indexed-attributes` | 비어 있음 | `findByMetadata`가 조회할 수 있도록 프린시펄 이름 외에 인덱싱할 메타데이터 키 목록. |

## 저장소 구현하기 {#session-jdbc-custom}

저장소(store)는 단 하나의 규칙 아래에서 `SessionRepository`를 구현합니다: 선택(selection)은 백엔드가 담당하고, 해석(interpretation)은 코어가 담당합니다.
필터링과 윈도잉(windowing)은 로그가 커질수록 비용이 증가하므로 백엔드의 몫입니다. 반면 컴팩션의 의미는 코어에서 결정되어 일반 쓰기 작업 형태로 백엔드에 전달됩니다.

- **읽기는 필터를 푸시다운(push down)합니다.**
  `findEvents(sessionId, filter)`는 쿼리 내에서 타입, 합성 플래그(synthetic flag), 윈도우를 평가합니다.
  `EventFilter.apply(events)`는 리스트로 유지되는 로그를 위한 참조 구현체(reference implementation)이며, 저장소가 자체적으로 표현할 수 없는 처리에 사용하세요.
  뷰 읽기는 최신 경계가 지정한 행들과 그 경계 이후의 행들을 조회한 뒤, `EventFilter.apply`가 이들을 투영(project), 필터링 및 윈도우 처리하도록 합니다.
  `lastN` 윈도우는 [필터 페이지](./event-filter.md#session-event-filter-turns)에 설명된 대로 턴을 온전히 유지합니다.
- **검색 또한 푸시다운할 수 있습니다.**
  `searchEvents(sessionId, query)`는 로그를 읽고 `EventQuery.apply(events)`를 실행하는 기본 구현을 가집니다.
  저장소가 쿼리에서 텍스트 매칭을 지원할 수 있는 경우 이를 재정의(override)하되, 참조 동작과 일치하도록 하세요: 전체 로그, 메시지 이벤트만 대상, 합성 이벤트 제외, 오래된 순서대로 정렬.
- **이벤트는 단일한 영속화 형태를 가집니다.**
  `SessionEventCodec`은 이벤트를 타입, 메시지 타입, 텍스트 및 JSON 페이로드로 인코딩하고, 이를 다시 디코딩합니다.
- **컴팩션은 추가(append) 작업입니다.**
  `appendEvents(sessionId, events, expectedVersion)`는 한 번의 버전 확인 쓰기(version-checked write)로 경계 및 요약 이벤트를 추가하며, 버전이 만료된 경우(stale version) `false`를 반환합니다.
  기존 이벤트는 이동하거나 변경되거나 사라지지 않습니다. `CompactionBoundary.project(log)`가 참조 투영(reference projection)입니다.
- **`findByMetadata`는 범위가 지정된 단일 조회입니다**: 모든 저장소는 `SessionAttributes.PRINCIPAL_NAME`을 인덱싱합니다.

`spring-ai-test`는 인메모리, H2, PostgreSQL, MySQL, MariaDB, SQL Server 저장소가 실행하는 테스트 스위트인 `AbstractSessionRepositoryContractTests`를 제공합니다.
이를 상속받아 사용자의 저장소를 반환하도록 구현하세요:

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-test</artifactId>
    <scope>test</scope>
</dependency>
```

```java
class MySessionRepositoryContractTests extends AbstractSessionRepositoryContractTests {

    @Override
    protected SessionRepository createRepository() {
        return new MySessionRepository(/* 비어 있거나 새로 초기화된 저장소 */);
    }

}
```

이 테스트는 멱등 추가, 버전 규칙, 동시 생성 상황에서의 `saveIfAbsent`, 만료 정리, 모든 필터 조건과 윈도우, 그리고 만료된 버전에서의 원자적 추가, 거부된 ID, 체인으로 연결된 경계 전반에 걸쳐 경계가 정의하는 뷰 등 모든 컴팩션 규칙을 다룹니다.