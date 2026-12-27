# JDBC Repository

`spring-ai-session-jdbc`는 세션을 관계형 데이터베이스에 저장합니다.
기본적으로 PostgreSQL, MySQL, MariaDB, Microsoft SQL Server, H2, HSQLDB를 지원합니다.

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
AI_SESSION_EVENT    데이터베이스에서 할당한 seq 순으로 정렬된 이벤트 로그 (FK → AI_SESSION, ON DELETE CASCADE)
```

로그는 추가 전용(append-only)입니다. 컴팩션(compaction)은 활성 뷰를 이벤트 ID별로 지정하는 `COMPACTION` 행을 추가하기만 하며, 행을 수정하거나 삭제하지 않습니다.

## 스키마 {#_schema}

스키마 스크립트는 클래스패스에 위치합니다.
지원되는 각 데이터베이스는 데이터베이스 메타데이터에서 감지되는 방언(dialect)과 해당 스크립트를 갖습니다.

| 데이터베이스 | Dialect | 스크립트 |
| --- | --- | --- |
| PostgreSQL | `PostgresJdbcSessionRepositoryDialect` | `org/springframework/ai/session/jdbc/schema-postgresql.sql` |
| MySQL, MariaDB | `MysqlJdbcSessionRepositoryDialect` | `org/springframework/ai/session/jdbc/schema-mysql.sql` |
| Microsoft SQL Server (2016 이상) | `SqlServerJdbcSessionRepositoryDialect` | `org/springframework/ai/session/jdbc/schema-sqlserver.sql` |
| H2 | `H2JdbcSessionRepositoryDialect` | `org/springframework/ai/session/jdbc/schema-h2.sql` |
| HSQLDB | `HsqldbJdbcSessionRepositoryDialect` | `org/springframework/ai/session/jdbc/schema-hsqldb.sql` |

지원되지 않는 기타 데이터베이스는 시작 시 `IllegalStateException`을 발생시키며 거부됩니다. 이러한 데이터베이스를 사용하려면 `JdbcSessionRepositoryDialect`를 구현하여 빌더에 전달해야 합니다.
자동 구성을 사용하는 경우 `JdbcSessionRepositoryBuilderCustomizer` 빈을 통해 전달할 수 있습니다. 자세한 내용은 [자동 구성](#session-jdbc-auto-configuration)을 참조하세요.

자동 구성을 사용하면 시작 시 `initialize-schema`가 스크립트를 적용합니다.
그렇지 않은 경우 Spring Boot의 SQL 초기화(`spring.sql.init.schema-locations=classpath:org/springframework/ai/session/jdbc/schema-postgresql.sql`)를 사용하거나 스크립트를 마이그레이션 도구에 복사하여 사용하세요.
이 스크립트들은 안전하게 재실행할 수 있습니다.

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

빌더는 다음과 같은 선택적 재정의를 지원합니다.

```java
JdbcSessionRepository.builder()
    .dataSource(dataSource)
    .dialect(new PostgresJdbcSessionRepositoryDialect())      // 명시적 방언 지정
    .transactionManager(transactionManager)                   // 사용자 지정 트랜잭션 관리자
    .jsonMapper(jsonMapper)                                   // 메타데이터 및 페이로드의 JSON 직렬화 설정
    .indexedAttributes(Set.of("tenant"))                      // principal name 외에 인덱싱할 속성
    .build();
```

## 설계 노트 {#_design_notes}

**이벤트 직렬화.**
이벤트는 네 개의 컬럼에 저장됩니다. `event_type`, `message_type`(메시지를 포함하는 이벤트의 `MessageType`, 그 외에는 `NULL`), `message_content`(저장소에서 검색할 수 있도록 별도 컬럼으로 저장되는 해당 메시지의 일반 텍스트), `payload`(JSON, 절대 `NULL`이 아님).
세션 및 이벤트의 `metadata` 컬럼 역시 JSON이며 절대 `NULL`이 될 수 없습니다. null을 허용했던 이전 스크립트로 생성된 테이블에는 제약 조건을 추가해야 합니다.
메시지가 포함된 이벤트의 경우, 페이로드는 파트 자체의 다형성 JSON으로 직렬화된 메시지의 순서화된 Spring AI `MessagePart`들과 그 메타데이터를 담고 있으므로 미디어, 도구 호출, 도구 결과, 공급자 서명 추론(provider-signed reasoning)이 왕복(round trip) 과정에서도 모두 유지됩니다.
다른 모든 이벤트 유형의 경우 `SessionEvent.getPayload()`를 담습니다.
`SessionEventCodec`이 이러한 형식을 정의하므로, 자체 저장소를 구현할 때도 동일한 형식을 유지할 수 있습니다.

**멱등성 있는 추가(Idempotent append).**
`appendEvent`는 삽입하기 전에 세션 행 잠금(row lock) 하에서 이벤트 ID를 조회합니다.
동일한 세션에 이미 저장된 ID는 재시도된 추가로 간주되어 no-op(아무 작업도 하지 않음) 처리되며, 다른 세션에서 사용 중인 ID는 거부됩니다.
고유 제약 조건(unique-constraint) 위반에 의존하지 않고 먼저 확인함으로써, 재실행 시 호출자의 주변 트랜잭션이 롤백 전용으로 표시되거나 PostgreSQL 및 `XACT_ABORT ON`이 설정된 SQL Server에서 트랜잭션이 중단되는 것을 방지합니다.
`saveIfAbsent` 또한 같은 이유로 이 두 데이터베이스에서 제약 조건 위반을 방지합니다. PostgreSQL의 `INSERT … ON CONFLICT DO NOTHING`과 SQL Server의 insert-only `MERGE`는 업데이트 카운트를 통해 기존 ID의 존재 여부를 알립니다.

**낙관적 동시성(Optimistic concurrency).**
`AI_SESSION`의 `event_version` 컬럼은 새 이벤트가 추가되거나 `appendEvents`가 성공할 때마다 증가합니다.
`appendEvents`는 삽입 전에 `UPDATE … WHERE event_version = ?`로 버전을 선점하므로, 두 개의 동시 컴팩션이 둘 다 경계(boundary)를 설정할 수 없습니다.
`appendEvent` 역시 동일한 행 잠금 하에서 버전을 먼저 증가시키므로, 컴팩션 진행 중에 추가되는 이벤트를 놓치지 않습니다. 이벤트의 `seq`는 컴팩션이 커밋된 후에만 할당되며, 해당 이벤트는 컴팩션 이후 추가된 것으로 뷰에 포함됩니다.

![컴팩션과 동시 추가](/spring-ai/session/session-jdbc-append-sequence.svg)

**활성 뷰(The active view).**
뷰 플래그를 사용한 읽기는 세션의 가장 최신 `COMPACTION` 행을 선택하고, 해당 행이 지정한 행들과 경계 이후의 모든 행을 `seq` 순으로 정렬하여 한 번의 쿼리로 가져온 다음, `EventFilter.apply`를 통해 뷰 순서로 배치하고 필터링 및 윈도우 처리를 수행합니다.

**윈도우(Windows).**
`lastN` 윈도우는 `ORDER BY seq DESC LIMIT ?`를 사용하며, SQL Server에서는 `OFFSET 0 ROWS FETCH NEXT ? ROWS ONLY`를 사용합니다.
윈도우가 턴(turn)의 중간에 걸치는 경우, `(session_id, seq)` 인덱스를 활용하는 제한된 추가 쿼리 하나를 통해 가장 가까운 이전 사용자 메시지와 윈도우 사이의 행들을 가져오므로 윈도우 내에서 턴이 온전하게 유지됩니다.
모든 뷰를 읽기 전에 조회되는 세션의 가장 최신 경계는 `(session_id, event_type, seq)` 인덱스를 통해 제공됩니다.

**키의 대소문자 구분.**
MySQL 및 MariaDB에서는 ID와 인덱스 컬럼에 `utf8mb4_bin` 데이터 정렬(collation)을 사용하고, SQL Server에서는 `Latin1_General_100_BIN2` 데이터 정렬을 사용하므로 다른 데이터베이스와 마찬가지로 `findByMetadata` 및 ID 조회가 대소문자를 구분합니다.
이 세 데이터베이스와 HSQLDB는 키를 비교할 때 후행 공백(trailing spaces)을 무시하므로, 세션 ID나 이벤트 ID가 후행 공백만으로 달라져서는 안 됩니다. 예를 들어 `abc`와 뒤에 공백이 붙은 `abc `는 이들 데이터베이스에서는 동일한 ID로 취급되지만, PostgreSQL과 H2에서는 서로 다른 ID로 취급됩니다.
`findByMetadata`는 쿼리가 반환한 세션에 대해 전체 값을 다시 비교하므로 이 문제의 영향을 받지 않습니다.

**인덱싱된 속성(Indexed attributes).**
저장할 때마다 리포지토리는 인덱싱되도록 구성된 키(항상 `SessionAttributes.PRINCIPAL_NAME` 포함)를 가진 메타데이터 항목을 값의 처음 512자 기준으로 속성당 한 행씩 `AI_SESSION_INDEX`에 복사합니다. 그런 다음 쿼리가 반환한 세션에 대해 전체 값을 비교하므로, 해당 행은 접두사 인덱스 역할을 할 뿐 최종 일치 여부는 전체 값으로 확인합니다.
`findByMetadata(name, value)`는 해당 테이블에 대한 단일 쿼리와 그 반환 결과에 대한 정확한 일치 검사로 수행됩니다.

**`synthetic` 컬럼**은 메타데이터 JSON뿐만 아니라 독립된 컬럼으로 저장되므로, `excludeSynthetic`을 메모리 내 스캔이 아닌 SQL 조건절(predicate)로 처리할 수 있습니다.

**검색.**
`searchEvents`는 세션의 메시지 행들에 대한 단일 쿼리로 수행됩니다. 키워드당 하나의 `LOWER(COALESCE(message_content, '')) LIKE LOWER(?) ESCAPE '!'` 조건절이 `OR` 또는 `AND`로 결합되며, `seq` 순으로 정렬됩니다.
데이터베이스가 양변을 모두 소문자로 변환하므로 일관된 규칙 세트로 키워드와 텍스트를 대소문자 구분 없이 처리합니다.
키워드는 두 개의 `%` 사이에 바인딩되며, 텍스트 그대로 일치하도록 `!`, `%`, `_` 문자가 이스케이프되고 SQL Server의 경우 `[`도 이스케이프됩니다.
페이지는 첫 번째 일치 항목부터 읽힙니다. 쿼리는 해당 페이지와 그 이전 페이지들로 제한되며, 리포지토리가 해당 페이지를 유지합니다.
별도의 텍스트 인덱스는 없으며, 검색은 `(session_id, seq)` 인덱스로 범위가 제한된 단일 세션의 행들을 스캔합니다.
방언(dialect)은 `getKeywordPredicate()` 및 `toKeywordParameter(keyword)`를 사용하여 조건절과 바인딩 값을 변경할 수 있습니다.

## 자동 구성 {#session-jdbc-auto-configuration}

스타터인 `spring-ai-starter-model-session-jdbc`는 Spring Boot의 JDBC 스타터와 함께 두 가지 자동 구성을 제공합니다.
`JdbcSessionRepositoryAutoConfiguration`은 단일 `DataSource` 빈이 존재할 때 `JdbcSessionRepository`를 생성하고, `SessionServiceAutoConfiguration`은 구현체에 관계없이 단일 `SessionRepository` 빈을 기반으로 `DefaultSessionService`를 생성합니다.
둘 다 `@ConditionalOnMissingBean`을 사용하므로, 둘 중 어느 유형이든 자체 빈을 선언하면 자동 구성이 적용되지 않습니다.
리포지토리는 해당 매니저가 동일한 `DataSource`(JDBC, JPA, Hibernate)에 있거나 JTA 매니저인 경우 애플리케이션의 단일 `PlatformTransactionManager`에서 쓰기 작업을 실행합니다. 메시지 브로커나 문서 저장소용 매니저 등 다른 매니저인 경우에는 자체 `DataSourceTransactionManager`를 사용합니다.
마찬가지로 `JdbcTemplate`이 동일한 `DataSource`에 있는 경우 `spring.jdbc.template.*` 설정이 적용된 애플리케이션의 단일 `JdbcTemplate`으로 구문을 실행하고, 그렇지 않은 경우 자체 `JdbcTemplate`으로 실행합니다.
`SessionServiceDecorator` 빈은 모든 `SessionService` 빈을 후처리하지 않고도 인가(authorization)와 같은 횡단 관심사를 위해 자동 구성된 서비스를 래핑합니다.

`JdbcSessionRepositoryBuilderCustomizer` 빈을 사용하면 빈을 교체하지 않고도 자동 구성된 리포지토리의 빌더를 수정할 수 있습니다.

```java
@Bean
JdbcSessionRepositoryBuilderCustomizer sessionJsonMapper() {
    JsonMapper sessionMapper = JsonMapper.builder().addModule(new MyMetadataModule()).build();
    return builder -> builder.jsonMapper(sessionMapper);
}
```

매퍼 설정은 메타데이터와 페이로드의 저장 형식이 되므로 안정적으로 유지해야 합니다.
다른 이유로 `spring.jackson.*` 설정이 변경될 수 있는 애플리케이션의 `JsonMapper` 빈 대신 리포지토리 전용 매퍼를 지정하세요.

커스터마이저는 자동 구성이 데이터 소스, 인덱싱된 속성, `JdbcTemplate`, 트랜잭션 매니저를 설정한 후 리포지토리가 빌드되기 직전에 등록된 순서대로 적용됩니다.
커스터마이저는 JSON 매퍼와 방언을 설정할 수 있으며, `JdbcTemplate`, 트랜잭션 매니저, 인덱싱된 속성을 교체할 수 있습니다.
커스터마이저가 설정한 인덱싱 속성은 `spring.ai.session.repository.jdbc.indexed-attributes`의 속성에 추가되는 것이 아니라 대체합니다.
커스터마이저는 리포지토리를 자동 구성된 `DataSource`에 유지해야 합니다. 다른 데이터 소스를 설정해서는 안 되며, 커스터마이저가 설정하는 `JdbcTemplate`은 해당 데이터 소스(직접 또는 `TransactionAwareDataSourceProxy`를 통해)에 연결되어 있어야 하고, 설정하는 트랜잭션 매니저도 이를 관리(해당 데이터 소스의 JDBC, JPA, Hibernate 매니저 또는 JTA 매니저)해야 합니다.
자동 구성은 커스터마이저 적용 후 빌더를 확인하고, 그렇지 않은 경우 시작에 실패합니다.
다른 `DataSource`를 사용하는 리포지토리의 경우 직접 `SessionRepository` 빈을 선언하세요.

커스터마이저는 지원되는 방언이 없는 데이터베이스의 방언을 지정할 수도 있으며, 이를 지정하지 않으면 자동 구성 시 시작 단계에서 거부됩니다.
이러한 데이터베이스에는 전용 스키마 스크립트도 필요합니다. `spring.ai.session.repository.jdbc.schema` 및 `spring.ai.session.repository.jdbc.initialize-schema=always`로 설정하거나 마이그레이션 도구로 테이블을 생성하세요.

| 프로퍼티 | 기본값 | 설명 |
| --- | --- | --- |
| `spring.ai.session.time-to-live` | `60d` | 자체 TTL 없이 서비스가 생성한 세션의 유효 기간(TTL). `2h`나 `30d` 같은 임의의 `Duration`. |
| `spring.ai.session.allow-system-messages` | `false` | `SystemMessage`를 세션에 저장할 수 있는지 여부. [시스템 메시지](../../memory/session/system-messages.md)를 참조하세요. |
| `spring.ai.session.repository.jdbc.initialize-schema` | `embedded` | 스키마 스크립트 실행 시점: `embedded`(H2와 같은 임베디드 데이터베이스), `always`, `never`. |
| `spring.ai.session.repository.jdbc.schema` | `classpath:org/springframework/ai/session/jdbc/schema-@@platform@@.sql` | 스키마 스크립트. `@@platform@@`은 감지된 데이터베이스로 치환됩니다. |
| `spring.ai.session.repository.jdbc.platform` | detected | `@@platform@@` 치환에 사용되는 플랫폼 감지 결과를 재정의합니다. |
| `spring.ai.session.repository.jdbc.continue-on-error` | `true` | 스키마 스크립트 실행이 실패해도 시작을 계속할지 여부. |
| `spring.ai.session.repository.jdbc.indexed-attributes` | empty | `findByMetadata`가 응답할 수 있도록 principal name 외에 인덱싱할 메타데이터 키 목록. |

## 리포지토리 구현 {#session-jdbc-custom}

저장소는 한 가지 원칙에 따라 `SessionRepository`를 구현합니다. 백엔드가 선택(selection)을 담당하고, 코어(core)가 해석(interpretation)을 담당합니다.
필터링과 윈도우 처리는 로그가 커질수록 비용이 증가하므로 백엔드의 역할입니다. 컴팩션이 무엇을 의미하는지는 코어에서 결정되어 일반적인 쓰기 작업 형태로 백엔드에 전달됩니다.

- **읽기 작업은 필터를 아래로 밀어 넣습니다(push-down).**
  `findEvents(sessionId, filter)`는 쿼리 내에서 유형, synthetic 플래그, 윈도우를 평가합니다.
  `EventFilter.apply(events)`는 리스트로 유지되는 로그를 위한 참조 구현체입니다. 저장소가 직접 표현할 수 없는 부분에 이를 사용하세요.
  뷰 읽기는 가장 최신 경계가 지정한 행들과 해당 경계 이후의 행들을 가져온 다음, `EventFilter.apply`가 이를 투영(project), 필터링 및 윈도우 처리하도록 합니다.
  `lastN` 윈도우는 [필터 페이지](../../memory/session/event-filter.md#session-event-filter-turns)에서 설명하는 대로 턴을 온전히 유지합니다.
- **검색 또한 아래로 밀어 넣을 수 있습니다.**
  `searchEvents(sessionId, query)`는 로그를 읽고 `EventQuery.apply(events)`를 실행하는 기본 구현을 제공합니다.
  저장소가 쿼리에서 텍스트를 일치시킬 수 있는 경우 이를 재정의하되, 참조 구현(전체 로그 대상, 메시지 이벤트만, synthetic 이벤트 제외, 오래된 순 정렬)과 일치하도록 하세요.
- **이벤트는 단일 영속화 형태를 가집니다.**
  `SessionEventCodec`은 이벤트를 해당 유형, 메시지 유형, 텍스트, JSON 페이로드로 인코딩하고 다시 디코딩합니다.
- **컴팩션은 추가(append) 작업입니다.**
  `appendEvents(sessionId, events, expectedVersion)`는 버전 확인이 포함된 단일 쓰기 작업으로 경계 및 요약 이벤트를 추가하며, 버전이 오래된 경우 `false`를 반환합니다.
  기존 이벤트는 절대 이동하거나 변경되거나 사라지지 않습니다. `CompactionBoundary.project(log)`가 참조 투영 구현체입니다.
- **`findByMetadata`는 범위가 지정된 유일한 조회입니다.** 모든 저장소는 `SessionAttributes.PRINCIPAL_NAME`을 인덱싱합니다.

`spring-ai-test`는 인메모리, H2, HSQLDB, PostgreSQL, MySQL, MariaDB, SQL Server 리포지토리가 실행하는 테스트 스위트인 `AbstractSessionRepositoryContractTests`를 제공합니다.
이를 상속하여 구현한 리포지토리를 반환하도록 작성하세요.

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
        return new MySessionRepository(/* 새로 생성되었거나 비어 있는 저장소 */);
    }

}
```

이 테스트 스위트는 멱등성 있는 추가, 버전 규칙, 동시 생성 환경에서의 `saveIfAbsent`, 만료 정리, 모든 필터 기준과 윈도우, 그리고 이전 버전에서의 원자적 추가, 거부된 ID, 연결된 경계 전반에서 경계가 정의하는 뷰 등 모든 컴팩션 규칙을 다룹니다.