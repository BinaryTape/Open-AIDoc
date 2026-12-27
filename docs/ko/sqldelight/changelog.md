# 변경 로그 (Change Log)

## 미출시 {id="unreleased"}

### 추가됨 {id="added"}

- [SQLite 3.45 Dialect] SQLite 3.45 JSONB 함수 및 연산자 지원 추가. 내장 JSON 함수와 `json_each` / `json_tree`가 `sqlite-3-45-dialect`에 직접 포함되므로 `sqlite-json-module`이 더 이상 필요하지 않습니다. #4851 및 #5783 참조 (@LouisLou2의 #6404)
- wasmWasi 지원 추가. 이 타깃에는 드라이버가 포함되어 있지 않습니다.

### 변경됨 {id="changed"}

- 아직 변경 사항이 없습니다!

### 수정됨 {id="fixed"}

- [Runtime] SQLite가 자체적으로 트랜잭션을 롤백한 후 `cannot rollback - no transaction is active`가 발생하는 경우와 같이, 트랜잭션을 종료하거나 롤백 후 훅(post-rollback hook)에서도 실패할 때 트랜잭션 본문의 예외를 유지하도록 수정. 두 번째 예외는 suppressed 예외로 추가되며, 이제 Android 드라이버는 `endTransaction()`에서 예외를 던지더라도 현재 트랜잭션을 정상적으로 정리합니다 (@pyricau의 #6387)
- [Gradle Plugin] Configuration.visible 프로퍼티가 더 이상 아무런 영향을 주지 않습니다. 이 프로퍼티는 이제 지원 중단(deprecated)되었으며 Gradle 11에서 제거될 예정입니다 (@griffio의 #6394)
- [IntelliJ Plugin] join 검사에서 거짓 양성(false positive, 오탐)이 발생하던 문제 수정 (@griffio의 #6398)
- [JDBC Driver] 커밋/롤백 실패 시 커넥션이 누수되는 문제 수정 (@tKe의 #6401)
- [Runtime] `TransacterImpl` 또는 `SuspendingTransacterImpl`에서 중첩된 `noEnclosing = true` 호출이 예외를 던질 때 감싸고 있는 외부 트랜잭션을 활성 상태로 유지하고, 데이터베이스를 열거나 트랜잭션을 시작할 때 예외가 발생해도 `AndroidSqliteDriver`가 유효하지 않은 오래된(stale) 현재 트랜잭션을 남겨두지 않도록 수정 (@kigawas의 #6406)

## [2.4.1] - 2026-10-06 {id="241-2026-10-06"}
[2.4.1]: https://github.com/sqldelight/sqldelight/releases/tag/2.4.1

### 추가됨 {id="added_1"}

- [Documentation] Android SQLite 트랜잭션 관련 문서 추가 (@griffio의 #6381)

### 변경됨 {id="changed_1"}

- [Gradle Plugin] 가비지 컬렉션 후에 다시 파싱되지 않도록 코드 생성 작업 전체 기간 동안 파싱된 `.sq` 파일을 메모리에 유지. 이를 통해 대규모 프로젝트에서 코드 생성 속도를 높일 수 있습니다 (@C2H6O의 #6374)
- [IntelliJ Plugin] 크래시 발생 시 커스텀 Bugsnag 인스턴스 대신 JetBrains Marketplace로 보고되도록 변경 (@JakeWharton의 #6376)

### 수정됨 {id="fixed_1"}

- [IntelliJ Plugin] IntelliJ API 사용 방식을 변경하여 플러그인 배포 위반 사항 수정 (@griffio의 #6366, #6368)
- [Intellij Plugin] 처리되지 않은 오류를 트래핑하여 타이핑 시의 안정성 개선 (@griffio의 #6355)

## [2.4.0] - 2026-09-17 {id="240-2026-09-17"}
[2.4.0]: https://github.com/sqldelight/sqldelight/releases/tag/2.4.0

### 추가됨 {id="added_2"}
- [Native Driver] `inMemoryDriver`에 `extendedConfig` 파라미터 추가 (@GuilhE의 #5539)
- [PostgreSQL Dialect] 암시적으로 정의된 시스템 컬럼(System Columns) 쿼리 지원 추가 (@griffio의 #5834)
- [PostgreSQL Dialect] 기본 Array 리터럴 지원 추가 (@griffio의 #5997)
- [PostgreSQL Dialect] 기본 LTREE 지원 추가 (@yesitskev, @griffio의 #5880)
- [MySQL Dialect] INET 함수 지원 추가 (@mcxinyu의 #5072)
- [PostgreSQL Dialect] ALTER INDEX 지원 추가 (@griffio의 #6224)
- [SQLite Dialect] SQLite 3.44 집계 함수 DISTINCT, ORDER BY 및 FILTER 지원 추가 (@griffio의 #6236)
- [SQLite Dialect] SQLite 3.37 STRICT 테이블 지원 추가 (@griffio의 #6230)
- [Gradle Plugin] `codegenExcludedColumns`를 사용하여 생성된 모델에서 컬럼을 제외하는 기능 지원 추가 (@sokolikp의 #6243)
- [Compiler] 스키마에 `allTableNames` 함수 추가 (@edenman의 #6245)
- [PostgreSQL Dialect] ANY 연산자 지원 추가 (@griffio의 #6253)
- [SQLite Dialect] SQLite 3.39 RIGHT JOIN 및 FULL JOIN 지원 추가 (@griffio의 #6273)
- [PostgreSQL Dialect] 트리거 함수에서 `RAISE` 문 및 `FOUND` 변수 지원 추가 (@griffio의 #6297)

### 변경됨 {id="changed_2"}
- [PostgreSQL Dialect] arrayIntermediateType의 가시성을 public으로 변경 (@griffio의 #5835)
- [Gradle Plugin] 더 엄격한 MigrationFile 버전 관리 구현 (@madisp의 #5730)
- [Gradle Plugin] 최소 지원 Gradle 버전을 8.2.1로 상향 (@maxsav의 #6217)
- [Gradle Plugin] Gradle 격리된 프로젝트(isolated projects) 지원 (@maxsav의 #6217)
- [IntelliJ Plugin] 최소 요구 버전을 2023.3 / Android Studio Jellyfish로 변경

### 수정됨 {id="fixed_2"}
- [Gradle Plugin] JDK 24 이상에서 컴파일러 워커의 `sun.misc.Unsafe` 지원 중단 경고 억제 (#6321)
- [Compiler] 생성된 코드에서 Kotlin 추가 경고 억제 (@eyupcanakman의 #6208)
- [Compiler] 그룹화되지 않은 집계 결과 집합의 다른 컬럼이 항상 nullable이 되도록 수정
- [PostgreSQL Dialect] coalesce 및 ifnull의 null 허용 여부(nullability)를 올바르게 해결하도록 수정
- [PostgreSQL Dialect] PostgreSQL dialect의 IDE 연동 문제 수정
- [PostgreSQL Dialect] PostgreSQL dialect용 IDE 플러그인 개선 (@griffio의 #6209)
- [Intellij Plugin] IDE 플러그인이 모든 dialect에 대해 코드 완성을 수행할 수 있도록 개선 (@griffio의 #6210)
- [Gradle Plugin] 데이터베이스 검증 태스크 실행 시 발생하는 순환 종속성 오류 수정 (@griffio의 #6221)
- [Compiler] 다중 행 업데이트(multirow update)에 대한 낙관적 락(optimistic lock) 수정 (@griffio의 #6240)
- [Intellij Plugin] IDEA 2026.2에서 크래시를 유발하던 지원 중단 요소 수정 (@griffio의 #6247)
- [Gradle Plugin] AGP 8.9부터 8.11까지에서 생성된 소스가 Kotlin 컴파일에 인식되지 않던 문제 수정
- [PostgreSQL Dialect] TEXT를 기본값으로 사용하는 Primitive 바인드 인자를 사용할 때 lower 및 upper 함수 문제 수정 (@griffio의 #6262)
- [Compiler] 어댑터를 사용하는 데이터 클래스 바인딩 및 null 허용 여부를 변경하는 마이그레이션이 포함된 insert values 수정 (@griffio의 #6269)
- [Compiler] null 안전 연산자(IS 및 IS DISTINCT FROM)와 함께 nullable 바인드 인자 사용 (@griffio의 #6265)
- [Gradle Plugin] 프로젝트 종속성에 AGP의 variant resolution 사용 (@maxsav의 #6217)
- [Gradle Plugin] 빌드 간에 AGP variant 목록이 다를 때 발생하는 generateDatabaseInterface의 빌드 캐시 미스 수정
- [Gradle Plugin] 데이터베이스를 구성하지 않고 플러그인을 적용했을 때 IDE 동기화가 크래시되는 문제 수정 (#6088)
- [PostgreSQL Dialect] 중첩 함수 호출 사용 시 json 집계 함수 문제 수정 (@griffio의 #6281)
- [Paging3 Extension] 빈 데이터베이스에서 KeyedQueryPagingSource 크래시가 발생하는 문제 수정 (@woods-marshes의 #6284)
- [Compiler] `COALESCE`와 같은 감싸는 함수와 함께 mutator 문을 사용할 때 Java 타입 어댑터 문제 수정 (@griffio의 #6292)
- [Compiler] 모듈 이름이 대문자로 시작할 때 생성된 코드의 패키지 이름도 대문자로 시작하던 문제 수정 (@griffio의 #6316)
- [PostgreSQL Dialect] 날짜 데이터 타입의 대소문자를 구분하지 않도록 허용 (@griffio의 #6328)
- [PostgreSQL Dialect] `string_agg` 함수가 nullable이 되도록 수정 (@griffio의 #6340)
- [SQLite Dialect] `GROUP BY`를 사용하는 SQLite 3.44 집계 함수 수정 (@griffio의 #6343)
- [Gradle Plugin] 구성 시점(configuration time)에 데이터베이스 종속성을 확인(resolve)하지 않도록 수정 (@joshfriend의 #6353)

## [2.4.0-rc2] - 2026-09-14 {id="240-rc2-2026-09-14"}
[2.4.0-rc2]: https://github.com/sqldelight/sqldelight/releases/tag/2.4.0-rc2

### 수정됨 {id="fixed_3"}

- [PostgreSQL Dialect] `string_agg` 함수가 nullable이 되도록 수정 (@griffio의 #6340)
- [SQLite Dialect] `GROUP BY`를 사용하는 SQLite 3.44 집계 함수 수정 (@griffio의 #6343)
- [Gradle Plugin] 구성 시점(configuration time)에 데이터베이스 종속성을 확인하지 않도록 수정 (@joshfriend의 #6353)

## [2.4.0-rc1] - 2026-09-01 {id="240-rc1-2026-09-01"}
[2.4.0-rc1]: https://github.com/sqldelight/sqldelight/releases/tag/2.4.0-rc1

### 추가됨 {id="added_3"}
- [Native Driver] `inMemoryDriver`에 `extendedConfig` 파라미터 추가 (@GuilhE의 #5539)
- [PostgreSQL Dialect] 암시적으로 정의된 시스템 컬럼 쿼리 지원 추가 (@griffio의 #5834)
- [PostgreSQL Dialect] 기본 Array 리터럴 지원 추가 (@griffio의 #5997)
- [PostgreSQL Dialect] 기본 LTREE 지원 추가 (@yesitskev, @griffio의 #5880)
- [MySQL Dialect] INET 함수 지원 추가 (@mcxinyu의 #5072)
- [PostgreSQL Dialect] ALTER INDEX 지원 추가 (@griffio의 #6224)
- [SQLite Dialect] SQLite 3.44 집계 함수 DISTINCT, ORDER BY 및 FILTER 지원 추가 (@griffio의 #6236)
- [SQLite Dialect] SQLite 3.37 STRICT 테이블 지원 추가 (@griffio의 #6230)
- [Gradle Plugin] `codegenExcludedColumns`를 사용하여 생성된 모델에서 컬럼을 제외하는 기능 지원 추가 (@sokolikp의 #6243)
- [Compiler] 스키마에 `allTableNames` 함수 추가 (@edenman의 #6245)
- [PostgreSQL Dialect] ANY 연산자 지원 추가 (@griffio의 #6253)
- [SQLite Dialect] SQLite 3.39 RIGHT JOIN 및 FULL JOIN 지원 추가 (@griffio의 #6273)
- [PostgreSQL Dialect] 트리거 함수에서 `RAISE` 문 및 `FOUND` 변수 지원 추가 (@griffio의 #6297)

### 변경됨 {id="changed_3"}
- [PostgreSQL Dialect] arrayIntermediateType의 가시성을 public으로 변경 (@griffio의 #5835)
- [Gradle Plugin] 더 엄격한 MigrationFile 버전 관리 구현 (@madisp의 #5730)
- [Gradle Plugin] 최소 지원 Gradle 버전을 8.2.1로 상향 (@maxsav의 #6217)
- [Gradle Plugin] Gradle 격리된 프로젝트 지원 (@maxsav의 #6217)
- [IntelliJ Plugin] 최소 요구 버전을 2023.3 / Android Studio Jellyfish로 변경

### 수정됨 {id="fixed_4"}
- [Gradle Plugin] JDK 24 이상에서 컴파일러 워커의 `sun.misc.Unsafe` 지원 중단 경고 억제 (#6321)
- [Compiler] 생성된 코드에서 Kotlin 추가 경고 억제 (@eyupcanakman의 #6208)
- [Compiler] 그룹화되지 않은 집계 결과 집합의 다른 컬럼이 항상 nullable이 되도록 수정
- [PostgreSQL Dialect] coalesce 및 ifnull의 null 허용 여부를 올바르게 해결하도록 수정
- [PostgreSQL Dialect] PostgreSQL dialect의 IDE 연동 문제 수정
- [PostgreSQL Dialect] PostgreSQL dialect용 IDE 플러그인 개선 (@griffio의 #6209)
- [Intellij Plugin] IDE 플러그인이 모든 dialect에 대해 코드 완성을 수행할 수 있도록 개선 (@griffio의 #6210)
- [Gradle Plugin] 데이터베이스 검증 태스크 실행 시 발생하는 순환 종속성 오류 수정 (@griffio의 #6221)
- [Compiler] 다중 행 업데이트에 대한 낙관적 락 수정 (@griffio의 #6240)
- [Intellij Plugin] IDEA 2026.2에서 크래시를 유발하던 지원 중단 요소 수정 (@griffio의 #6247)
- [Gradle Plugin] AGP 8.9부터 8.11까지에서 생성된 소스가 Kotlin 컴파일에 인식되지 않던 문제 수정
- [PostgreSQL Dialect] TEXT를 기본값으로 사용하는 Primitive 바인드 인자를 사용할 때 lower 및 upper 함수 문제 수정 (@griffio의 #6262)
- [Compiler] 어댑터를 사용하는 데이터 클래스 바인딩 및 null 허용 여부를 변경하는 마이그레이션이 포함된 insert values 수정 (@griffio의 #6269)
- [Compiler] null 안전 연산자(IS 및 IS DISTINCT FROM)와 함께 nullable 바인드 인자 사용 (@griffio의 #6265)
- [Gradle Plugin] 프로젝트 종속성에 AGP의 variant resolution 사용 (@maxsav의 #6217)
- [Gradle Plugin] 빌드 간에 AGP variant 목록이 다를 때 발생하는 generateDatabaseInterface의 빌드 캐시 미스 수정
- [Gradle Plugin] 데이터베이스를 구성하지 않고 플러그인을 적용했을 때 IDE 동기화가 크래시되는 문제 수정 (#6088)
- [PostgreSQL Dialect] 중첩 함수 호출 사용 시 json 집계 함수 문제 수정 (@griffio의 #6281)
- [Paging3 Extension] 빈 데이터베이스에서 KeyedQueryPagingSource 크래시가 발생하는 문제 수정 (@woods-marshes의 #6284)
- [Compiler] `COALESCE`와 같은 감싸는 함수와 함께 mutator 문을 사용할 때 Java 타입 어댑터 문제 수정 (@griffio의 #6292)
- [Compiler] 모듈 이름이 대문자로 시작할 때 생성된 코드의 패키지 이름도 대문자로 시작하던 문제 수정 (@griffio의 #6316)
- [PostgreSQL Dialect] 날짜 데이터 타입의 대소문자를 구분하지 않도록 허용 (@griffio의 #6328)

## [2.3.2] - 2026-03-16 {id="232-2026-03-16"}
[2.3.2]: https://github.com/sqldelight/sqldelight/releases/tag/2.3.2

### 추가됨 {id="added_4"}
- [PostgreSQL Dialect] ALTER TABLE ALTER TYPE USING 표현식 지원 개선 (@griffio의 #6116)
- [PostgreSQL Dialect] DROP COLUMN IF EXISTS 지원 추가 (@griffio의 #6112)
- [Gradle Plugin] Select 와일드카드 확장을 비활성화하는 expandSelectStar 플래그 추가 (@griffio의 #5813)
- [MySQL Dialect] 윈도우 함수(Window Functions) 지원 추가 (@griffio의 #6086)
- [Gradle Plugin] 시작 스키마 버전이 1이 아니고 verifyMigrations가 true일 때 빌드가 실패하던 문제 수정 (@neilgmiller의 #6017)
- [Gradle Plugin] `SqlDelightWorkerTask`의 설정 유연성을 높이고, Windows 환경에서의 개발을 지원하도록 기본 구성을 업데이트 (@MSDarwish2000의 #5215)
- [SQLite Dialect] FTS5 가상 테이블에서 합성 컬럼(synthesized columns) 지원 추가 (@watbe의 #5986)
- [PostgreSQL Dialect] Postgres 행 수준 보안(row level security) 지원 추가 (@shellderp의 #6087)
- [PostgreSQL Dialect] FOR UPDATE를 확장하여 OF table, NO KEY UPDATE, NO WAIT 지원 (@shellderp의 #6104)
- [PostgreSQL Dialect] Postgis Point 타입 및 관련 함수 지원 (@vanniktech의 #5602)
- [Runtime] 트랜잭션의 `CoroutineContext`를 제어하는 메커니즘을 제공하는 `SuspendingTransacter.TransactionDispatcher` 추가 (@eygraber의 #5967)
- [Gradle Plugin] Android Gradle Plugin 9.0의 새로운 DSL과의 완벽한 호환성 지원 (#6140)
- [PostgreSQL Dialect] PostgreSQL CREATE TABLE 스토리지 파라미터 지원 (@griffio의 #6148)
- [PostgreSQL Dialect] PostgreSQL 고유 테이블 제약 조건(unique table constraint)의 nullable 결과 컬럼 문제 수정 (@griffio의 #6167)

### 변경됨 {id="changed_4"}
- [Compiler] 컴파일러 출력 타입을 java.lang.Void에서 kotlin.Nothing으로 변경 (@griffio의 #6099)
- [Compiler] 패키지 이름에 밑줄(_)을 허용하도록 변경. 이전에는 밑줄이 새니타이즈(정리)되어 예기치 않은 동작이 발생했음 (@BierDav의 #6027)
- [Paging Extension] AndroidX Paging으로 전환 (@jeffdgr8의 #5910)
- [Android Driver] Android minSdk를 23으로 상향 조정 (#6141)
- [Paging Extension] Paging 3.4.1로 업그레이드 및 X64 Apple 타깃 제거 (#6166)

### 수정됨 {id="fixed_5"}
- [IntelliJ Plugin] VFS 새로고침 이벤트 동안 EDT에서 파일 타입 감지가 블로킹되어 발생하던 IDE 프리징 수정
- [SQLite Dialect] Json 경로 연산자 사용 시 SQLite 3.38 컴파일 오류 수정 (@griffio의 #6070)
- [SQLite Dialect] 커스텀 컬럼 타입을 사용할 때 group_concat 함수에 String 타입을 사용하도록 수정 (@griffio의 #6082)
- [Gradle Plugin] 복잡한 스키마에서 멈추는 현상을 방지하도록 `VerifyMigrationTask`의 성능 개선 (@Lightwood13의 #6073)
- [Intellij Plugin] 플러그인 초기화 예외 수정 및 지원 중단된 메서드 업데이트 (@griffio의 #6040)
- [Gradle Plugin] Android Gradle Plugin의 내장 Kotlin과의 호환성 수정 (#6139)

## [2.3.1] - 2025-03-12 {id="231-2025-03-12"}
[2.3.1]: https://github.com/sqldelight/sqldelight/releases/tag/2.3.1

배포에 실패한 릴리스입니다. 2.3.2를 사용하세요!

## [2.3.0] - 2025-03-12 {id="230-2025-03-12"}
[2.3.0]: https://github.com/sqldelight/sqldelight/releases/tag/2.3.0

배포에 실패한 릴리스입니다. 2.3.2를 사용하세요!

## [2.2.1] - 2025-11-13 {id="221-2025-11-13"}
[2.2.1]: https://github.com/sqldelight/sqldelight/releases/tag/2.2.1

### 추가됨 {id="added_5"}
- [PostgreSQL Dialect] Postgres numeric/integer/biginteger 타입 매핑 수정 (@griffio의 #5994)
- [Compiler] CAST가 필요할 때 소스 파일 위치를 포함하도록 컴파일러 오류 메시지 개선 (@griffio의 #5979)
- [PostgreSQL Dialect] Postgres JSON 연산자 경로 추출 지원 추가 (@griffio의 #5971)
- [SQLite Dialect] 공통 테이블 표현식(CTE)을 사용하는 MATERIALIZED 쿼리 플래너 힌트에 대한 SQLite 3.35 지원 추가 (@griffio의 #5961)
- [PostgreSQL Dialect] 공통 테이블 표현식을 사용하는 MATERIALIZED 쿼리 플래너 힌트 지원 추가 (@griffio의 #5961)
- [PostgreSQL Dialect] Postgres JSON Aggregate FILTER 지원 추가 (@griffio의 #5957)
- [PostgreSQL Dialect] Postgres Enum 지원 추가 (@griffio의 #5935)
- [PostgreSQL Dialect] Postgres 트리거 제한적 지원 추가 (@griffio의 #5932)
- [PostgreSQL Dialect] SQL 표현식을 JSON으로 파싱할 수 있는지 확인하는 조건자(predicate) 추가 (@griffio의 #5843)
- [PostgreSQL Dialect] PostgreSQL Comment On 문에 대한 제한적 지원 추가 (@griffio의 #5808)
- [MySQL Dialect] 인덱스 가시성(index visibility) 옵션 지원 추가 (@orenkislev-faire의 #5785)
- [PostgreSql Dialect] TSQUERY 데이터 타입 지원 추가 (@griffio의 #5779)
- [Gradle Plugin] 모듈 추가 시 버전 카탈로그 지원 추가 (@DRSchlaubi의 #5755)

### 변경됨 {id="changed_5"}
- 개발 중인 스냅샷이 이제 https://central.sonatype.com/repository/maven-snapshots/ 의 Central Portal Snapshots 저장소에 게시됩니다.
- [Compiler] 생성자 참조를 사용하여 기본 생성 쿼리를 단순화 (@jonapoul의 #5814)

### 수정됨 {id="fixed_6"}
- [Compiler] 공통 테이블 표현식을 포함하는 View를 사용할 때 발생하는 스택 오버플로 수정 (@griffio의 #5928)
- [Gradle Plugin] SqlDelight 도구 창을 열어 "New Connection"을 추가할 때 크래시가 발생하는 문제 수정 (@griffio의 #5906)
- [IntelliJ Plugin] copy-to-sqlite 거터 액션에서 스레딩 관련 크래시 방지 (@griffio의 #5901)
- [IntelliJ Plugin] CREATE INDEX 및 CREATE VIEW 스키마 문을 사용할 때 PostgreSQL dialect 문제 수정 (@griffio의 #5772)
- [Compiler] 컬럼 참조 시 FTS 스택 오버플로 수정 (@griffio의 #5896)
- [Compiler] With Recursive 스택 오버플로 수정 (@griffio의 #5892)
- [Compiler] Insert|Update|Delete Returning 문에 대한 Notify 수정 (@griffio의 #5851)
- [Compiler] Long을 반환하는 트랜잭션 블록의 비동기 결과 타입 수정 (@griffio의 #5836)
- [Compiler] SQL 파라미터 바인딩 복잡도를 O(n²)에서 O(n)으로 최적화 (@chenf7의 #5898)
- [SQLite Dialect] SQLite 3.18의 누락된 함수 수정 (@griffio의 #5759)

## [2.2.0] - 2025-11-13 {id="220-2025-11-13"}
[2.2.0]: https://github.com/sqldelight/sqldelight/releases/tag/2.2.0

아티팩트가 일부만 배포되어 실패한 릴리스입니다. 2.2.1을 사용하세요!

## [2.1.0] - 2025-05-16 {id="210-2025-05-16"}
[2.1.0]: https://github.com/sqldelight/sqldelight/releases/tag/2.1.0

### 추가됨 {id="added_6"}
- [WASM Driver] 웹 워커 드라이버에 wasmJs 지원 추가 (@IlyaGulya의 #5534)
- [PostgreSQL Dialect] PostgreSQL UnNest Array를 행으로 변환하는 기능 지원 (@griffio의 #5673)
- [PostgreSQL Dialect] PostgreSQL TSRANGE/TSTZRANGE 지원 (@griffio의 #5297)
- [PostgreSQL Dialect] PostgreSQL Right Full Join (@griffio의 #5086)
- [PostgreSQL Dialect] PostgreSQL 시간 타입에서의 extract 지원 (@griffio의 #5273)
- [PostgreSQL Dialect] PostgreSQL array contains 연산자 (@griffio의 #4933)
- [PostgreSQL Dialect] PostgreSQL drop constraint 지원 (@griffio의 #5288)
- [PostgreSQL Dialect] PostgreSQL 타입 캐스팅 (@griffio의 #5089)
- [PostgreSQL Dialect] 서브쿼리에 대한 PostgreSQL lateral join 연산자 (@griffio의 #5122)
- [PostgreSQL Dialect] PostgreSQL ILIKE 연산자 (@griffio의 #5330)
- [PostgreSQL Dialect] PostgreSQL XML 타입 (@griffio의 #5331)
- [PostgreSQL Dialect] PostgreSQL AT TIME ZONE 지원 (@griffio의 #5243)
- [PostgreSQL Dialect] PostgreSQL order by nulls 지원 (@griffio의 #5199)
- [PostgreSQL Dialect] PostgreSQL 현재 날짜/시간 함수 지원 추가 (@drewd의 #5226)
- [PostgreSQL Dialect] PostgreSQL 정규식 연산자 (@griffio의 #5137)
- [PostgreSQL Dialect] BRIN, GiST 인덱스 추가 (@griffio의 #5059)
- [MySQL Dialect] MySQL dialect용 RENAME INDEX 지원 (@orenkislev-faire의 #5212)
- [JSON Extension] json table 함수에 별칭(alias) 추가 (@griffio의 #5372)

### 변경됨 {id="changed_6"}
- [Compiler] 생성된 쿼리 파일이 단순한 mutator에 대해 변경된 행 수를 반환하도록 변경 (@MariusVolkhart의 #4578)
- [Native Driver] DELETE, INSERT 및 UPDATE 문에 대한 readonly 플래그를 변경하도록 NativeSqlDatabase.kt 업데이트 (@griffio의 #5680)
- [PostgreSQL Dialect] PgInterval을 String으로 변경 (@griffio의 #5403)
- [PostgreSQL Dialect] PostgreSQL 확장을 구현하기 위한 SqlDelight 모듈 지원 (@griffio의 #5677)

### 수정됨 {id="fixed_7"}
- [Compiler] 결과가 있는 그룹 문 실행 시 쿼리에 알림(notify)을 보내도록 수정 (@vitorhugods의 #5006)
- [Compiler] SqlDelightModule 타입 리졸버 수정 (@griffio의 #5625)
- [Compiler] 이스케이프된 컬럼 객체 삽입 관련 문제 5501 수정 (@griffio의 #5503)
- [Compiler] 올바른 라인 및 문자 위치를 포함하여 경로 링크를 클릭할 수 있도록 컴파일러 오류 메시지 개선 (@vanniktech의 #5604)
- [Compiler] 키워드를 테이블 이름으로 사용할 수 있도록 허용 (이슈 5298 수정)
- [Compiler] 이름 지정된 실행(named executes) 수정 및 테스트 추가
- [Compiler] 초기화 문을 정렬할 때 외래 키 테이블 제약 조건 고려 (@TheMrMilchmann의 #5325)
- [Compiler] 탭이 포함되어 있을 때 오류 밑줄이 올바르게 정렬되도록 수정 (@drewd의 #5224)
- [JDBC Driver] 트랜잭션 종료 중 connectionManager의 메모리 누수 수정
- [JDBC Driver] 문서에 언급된 대로 트랜잭션 내에서 SQLite 마이그레이션 실행 (@morki의 #5218)
- [JDBC Driver] 트랜잭션 커밋 / 롤백 후 커넥션 누수 수정 (@morki의 #5205)
- [Gradle Plugin] `GenerateSchemaTask` 이전에 `DriverInitializer` 실행 (@nwagu의 #5562)
- [Runtime] 실제 드라이버가 비동기(Async)일 때 LogSqliteDriver에서 발생하는 크래시 수정 (@edenman의 #5723)
- [Runtime] StringBuilder 용량 수정 (@janbina의 #5192)
- [PostgreSQL Dialect] PostgreSQL create or replace view 지원 (@griffio의 #5407)
- [PostgreSQL Dialect] PostgreSQL to_json 지원 (@griffio의 #5606)
- [PostgreSQL Dialect] PostgreSQL numeric 리졸버 수정 (@griffio의 #5399)
- [PostgreSQL Dialect] SQLite 윈도우 함수 지원 (@griffio의 #2799)
- [PostgreSQL Dialect] PostgreSQL SELECT DISTINCT ON 지원 (@griffio의 #5345)
- [PostgreSQL Dialect] alter table add column if not exists 지원 (@griffio의 #5309)
- [PostgreSQL Dialect] PostgreSQL 비동기 바인드 파라미터 지원 (@griffio의 #5313)
- [PostgreSQL Dialect] PostgreSQL 부울 리터럴 지원 (@griffio의 #5262)
- [PostgreSQL Dialect] PostgreSQL 윈도우 함수 지원 (@griffio의 #5155)
- [PostgreSQL Dialect] PostgreSQL isNull isNotNull 타입 지원 (@griffio의 #5173)
- [PostgreSQL Dialect] PostgreSQL select distinct 지원 (@griffio의 #5172)
- [Paging Extension] 페이징 새로고침 시 초기 로드 문제 수정 (@evant의 #5615)
- [Paging Extension] macOS 네이티브 타깃 추가 (@vitorhugods의 #5324)
- [IntelliJ Plugin] K2 지원

## [2.0.2] - 2024-04-05 {id="202-2024-04-05"}
[2.0.2]: https://github.com/sqldelight/sqldelight/releases/tag/2.0.2

### 추가됨 {id="added_7"}
- [PostgreSQL Dialect] PostgreSQL STRING_AGG 함수 추가 (@anddani의 #4950)
- [PostgreSQL Dialect] pg dialect에 SET 문 추가 (@de-luca의 #4927)
- [PostgreSQL Dialect] PostgreSQL alter column sequence 파라미터 추가 (@griffio의 #4916)
- [PostgreSQL Dialect] insert 문에 대한 PostgreSQL alter column default 지원 추가 (@griffio의 #4912)
- [PostgreSQL Dialect] PostgreSQL alter sequence 및 drop sequence 추가 (@griffio의 #4920)
- [PostgreSQL Dialect] Postgres 정규식 함수 정의 추가 (@MariusVolkhart의 #5025)
- [PostgreSQL Dialect] GIN 문법 추가 (@griffio의 #5027)

### 변경됨 {id="changed_7"}
- [IDE Plugin] 최소 요구 버전을 2023.1 / Android Studio Iguana로 변경
- [Compiler] encapsulatingType에서 타입의 null 허용 여부를 재정의(override)할 수 있도록 허용 (@eygraber의 #4882)
- [Compiler] SELECT * 사용 시 컬럼 이름을 인라인 처리하도록 변경
- [Gradle Plugin] processIsolation으로 전환 (@nwagu의 #5068)
- [Android Runtime] Android minSDK를 21로 상향 (@hfhbd의 #5094)
- [Drivers] dialect 작성자를 위해 더 많은 JDBC/R2DBC statement 메서드 노출 (@hfhbd의 #5098)

### 수정됨 {id="fixed_8"}
- [PostgreSQL Dialect] PostgreSQL alter table alter column 수정 (@griffio의 #4868)
- [PostgreSQL Dialect] 테이블 모델의 누락된 import 문제 4448 수정 (@griffio의 #4885)
- [PostgreSQL Dialect] PostgreSQL 기본 제약 조건 함수 관련 4932 수정 (@griffio의 #4934)
- [PostgreSQL Dialect] 마이그레이션 중 alter table rename column에서 발생하던 PostgreSQL 클래스 캐스팅 오류 4879 수정 (@griffio의 #4880)
- [PostgreSQL Dialect] PostgreSQL create extension 문제 4474 수정 (@griffio의 #4541)
- [PostgreSQL Dialect] PostgreSQL add Primary Key not nullable 타입 관련 5018 수정 (@griffio의 #5020)
- [PostgreSQL Dialect] 집계 표현식 관련 4703 수정 (@griffio의 #5071)
- [PostgreSQL Dialect] PostgreSQL json 관련 5028 수정 (@griffio의 #5030)
- [PostgreSQL Dialect] PostgreSQL json 연산자 관련 5040 수정 (@griffio의 #5041)
- [PostgreSQL Dialect] 5040에 대한 json 연산자 바인딩 문제 수정 (@griffio의 #5100)
- [PostgreSQL Dialect] tsvector 관련 5082 수정 (@griffio의 #5104)
- [PostgreSQL Dialect] PostgreSQL UPDATE FROM 문에 대한 컬럼 인접성(adjacency) 관련 5032 수정 (@griffio의 #5035)
- [SQLite Dialect] SQLite alter table rename column 관련 4897 수정 (@griffio의 #4899)
- [IDE Plugin] 오류 핸들러 크래시 수정 (@aperfilyev의 #4988)
- [IDE Plugin] IDEA 2023.3에서 BugSnag 초기화 실패 문제 수정 (@aperfilyev)
- [IDE Plugin] 플러그인을 통해 IntelliJ에서 .sq 파일을 열 때 발생하는 PluginException 수정 (@aperfilyev)
- [IDE Plugin] 이미 플러그인 종속성으로 존재하므로 IntelliJ 플러그인에 kotlin 라이브러리를 번들하지 않도록 변경 (#5126)
- [IDE Plugin] stream 대신 확장 배열을 사용하도록 변경 (#5127)

## [2.0.1] - 2023-12-01 {id="201-2023-12-01"}
[2.0.1]: https://github.com/sqldelight/sqldelight/releases/tag/2.0.1

### 추가됨 {id="added_8"}
- [Compiler] SELECT 수행 시 다중 컬럼 표현식(multi-column-expr) 지원 추가 (@Adriel-M의 #4453)
- [PostgreSQL Dialect] PostgreSQL CREATE INDEX CONCURRENTLY 지원 추가 (@griffio의 #4531)
- [PostgreSQL Dialect] PostgreSQL CTE 보조 문이 서로를 참조할 수 있도록 허용 (@griffio의 #4493)
- [PostgreSQL Dialect] binary expr 및 sum에 대한 PostgreSQL 타입 지원 추가 (@Adriel-M의 #4539)
- [PostgreSQL Dialect] PostgreSQL SELECT DISTINCT ON 문법 지원 추가 (@griffio의 #4584)
- [PostgreSQL Dialect] SELECT 문에서 PostgreSQL JSON 함수 지원 추가 (@MariusVolkhart의 #4590)
- [PostgreSQL Dialect] generate_series PostgreSQL 함수 추가 (@griffio의 #4717)
- [PostgreSQL Dialect] 추가적인 Postgres String 함수 정의 추가 (@MariusVolkhart의 #4752)
- [PostgreSQL Dialect] min 및 max 집계 함수에 DATE PostgreSQL 타입 추가 (@anddani의 #4816)
- [PostgreSQL Dialect] SqlBinaryExpr에 PostgreSQL 시간 타입 추가 (@griffio의 #4657)
- [PostgreSQL Dialect] Postgres dialect에 TRUNCATE 추가 (@de-luca의 #4817)
- [SQLite 3.35 Dialect] 순서대로 평가되는 다중 ON CONFLICT 절 허용 (@griffio의 #4551)
- [JDBC Driver] 더욱 편리한 SQL 편집을 위해 Language 애너테이션 추가 (@MariusVolkhart의 #4602)
- [Native Driver] Native-driver: linuxArm64 지원 추가 (@hfhbd의 #4792)
- [Android Driver] AndroidSqliteDriver에 windowSizeBytes 파라미터 추가 (@BoD의 #4804)
- [Paging3 Extension] feat: OffsetQueryPagingSource에 initialOffset 추가 (@MohamadJaara의 #4802)

### 변경됨 {id="changed_8"}
- [Compiler] 적절한 경우 Kotlin 타입을 우선 사용하도록 변경 (@eygraber의 #4517)
- [Compiler] 값 타입 insert 수행 시 항상 컬럼 이름을 포함하도록 변경 (#4864)
- [PostgreSQL Dialect] PostgreSQL dialect의 실험적(experimental) 상태 제거 (@hfhbd의 #4443)
- [PostgreSQL Dialect] PostgreSQL 타입 관련 문서 업데이트 (@MariusVolkhart의 #4569)
- [R2DBC Driver] PostgreSQL에서 정수 데이터 타입을 처리할 때의 성능 최적화 (@MariusVolkhart의 #4588)

### 제거됨 {id="removed"}
- [SQLite Javascript Driver] sqljs-driver 제거 (@dellisd의 #4613, #4670)

### 수정됨 {id="fixed_9"}
- [Compiler] 파라미터가 없고 반환값이 있는 그룹화된 문의 컴파일 문제 수정 (@griffio의 #4699)
- [Compiler] SqlBinaryExpr를 사용한 인자 바인딩 수정 (@griffio의 #4604)
- [IDE Plugin] 설정된 경우 IDEA 프로젝트 JDK를 사용하도록 수정 (@griffio의 #4689)
- [IDE Plugin] IDEA 2023.2 이상에서 "Unknown element type: TYPE_NAME" 오류 수정 (#4727)
- [IDE Plugin] 2023.2와의 일부 호환성 문제 수정
- [Gradle Plugin] verifyMigrationTask Gradle 작업 문서 수정 (@joshfriend의 #4713)
- [Gradle Plugin] 사용자가 데이터베이스를 검증하기 전에 생성하도록 안내하는 Gradle 작업 출력 메시지 추가 (@jingwei99의 #4684)
- [PostgreSQL Dialect] PostgreSQL 컬럼의 이름을 여러 번 변경할 때 발생하던 문제 수정 (@griffio의 #4566)
- [PostgreSQL Dialect] PostgreSQL alter column nullability 관련 4714 수정 (@griffio의 #4831)
- [PostgreSQL Dialect] alter table alter column 관련 4837 수정 (@griffio의 #4846)
- [PostgreSQL Dialect] PostgreSQL sequence 관련 4501 수정 (@griffio의 #4528)
- [SQLite Dialect] 컬럼 표현식에서 JSON 바이너리 연산자를 사용할 수 있도록 허용 (@eygraber의 #4776)
- [SQLite Dialect] 해당 이름으로 여러 컬럼이 발견되는 문제에 대한 Update From의 거짓 양성(오탐) 수정 (@eygraber의 #4777)
- [Native Driver] 이름이 지정된 인메모리 데이터베이스 지원 (@05nelsonm의 #4662)
- [Native Driver] 쿼리 리스너 컬렉션에 대한 스레드 안전성 보장 (@kpgalligan의 #4567)
- [JDBC Driver] ConnectionManager의 커넥션 누수 수정 (@MariusVolkhart의 #4589)
- [JDBC Driver] ConnectionManager 타입을 선택할 때 JdbcSqliteDriver url 파싱 수정 (@05nelsonm의 #4656)

## [2.0.0] - 2023-07-26 {id="200-2023-07-26"}
[2.0.0]: https://github.com/sqldelight/sqldelight/releases/tag/2.0.0

### 추가됨 {id="added_9"}
- [MySQL Dialect] MySQL: IF 표현식에서 timestamp/bigint 지원 (@shellderp의 #4329)
- [MySQL Dialect] MySQL: now 지원 추가 (@hfhbd의 #4431)
- [Web Driver] NPM 패키지 배포 활성화 (#4364)
- [IDE Plugin] Gradle 툴링 연결 실패 시 사용자가 스택 트레이스를 볼 수 있도록 허용 (#4383)

### 변경됨 {id="changed_9"}
- [Sqlite Driver] JdbcSqliteDriver의 스키마 마이그레이션 사용 단순화 (@morki의 #3737)
- [R2DBC Driver] 실제 비동기 R2DBC 커서 구현 (@hfhbd의 #4387)

### 수정됨 {id="fixed_10"}
- [IDE Plugin] 필요할 때까지 데이터베이스 프로젝트 서비스를 인스턴스화하지 않도록 변경 (#4382)
- [IDE Plugin] find usages 중 프로세스 취소 처리 지원 (#4340)
- [IDE Plugin] 비동기 코드의 IDE 생성 기능 수정 (#4406)
- [IDE Plugin] 패키지 구조 어셈블리를 EDT 외부에서 1회만 계산되도록 이동 (#4417)
- [IDE Plugin] 2023.2에서 Kotlin 타입 확인에 올바른 스텁 인덱스 키 사용 (#4416)
- [IDE Plugin] 검색을 수행하기 전에 인덱스가 준비될 때까지 대기하도록 수정 (#4419)
- [IDE Plugin] 인덱스를 사용할 수 없는 경우 goto를 수행하지 않도록 수정 (#4420)
- [Compiler] 그룹화된 문의 결과 표현식 수정 (#4378)
- [Compiler] 가상 테이블을 인터페이스 타입으로 사용하지 않도록 수정 (@hfhbd의 #4427)

## [2.0.0-rc02] - 2023-06-27 {id="200-rc02-2023-06-27"}
[2.0.0-rc02]: https://github.com/sqldelight/sqldelight/releases/tag/2.0.0-rc02

### 추가됨 {id="added_10"}
- [MySQL Dialect] 소문자 날짜 타입 및 날짜 타입에 대한 min, max 지원 (@shellderp의 #4243)
- [MySQL Dialect] binary expr 및 sum에 대한 MySQL 타입 지원 (@shellderp의 #4254)
- [MySQL Dialect] 표시 너비(display width)가 없는 부호 없는 정수(unsigned ints) 지원 (@shellderp의 #4306)
- [MySQL Dialect] LOCK IN SHARED MODE 지원
- [PostgreSQL Dialect] min max에 boolean 및 Timestamp 추가 (@griffio의 #4245)
- [PostgreSQL Dialect] Postgres: 윈도우 함수 지원 추가 (@hfhbd의 #4283)
- [Runtime] 런타임에 linuxArm64, androidNative, watchosDeviceArm 타깃 추가 (@hfhbd의 #4258)
- [Paging Extension] 페이징 확장에 linux 및 mingw x64 타깃 추가 (@chippman의 #4280)

### 변경됨 {id="changed_10"}
- [Gradle Plugin] Android API 34에 대한 자동 dialect 지원 추가 (#4251)
- [Paging Extension] QueryPagingSource에서 SuspendingTransacter 지원 추가 (@daio의 #4292)
- [Runtime] addListener API 개선 (@hfhbd의 #4244)
- [Runtime] 마이그레이션 버전으로 Long 사용 (@hfhbd의 #4297)

### 수정됨 {id="fixed_11"}
- [Gradle Plugin] 생성된 소스에 대해 안정적인 출력 경로 사용 (@joshfriend의 #4269)
- [Gradle Plugin] Gradle 개선 (@3flex의 #4222)

## [2.0.0-rc01] - 2023-05-29 {id="200-rc01-2023-05-29"}
[2.0.0-rc01]: https://github.com/sqldelight/sqldelight/releases/tag/2.0.0-rc01

### 추가됨 {id="added_11"}
- [Paging] 페이징 확장에 js browser 타깃 추가 (@sproctor의 #3843)
- [Paging] androidx-paging3 확장에 iosSimulatorArm64 타깃 추가 (#4117)
- [PostgreSQL Dialect] gen_random_uuid() 지원 및 테스트 추가 (@davidwheeler123의 #3855)
- [PostgreSQL Dialect] PostgreSQL alter table add constraint 지원 (@griffio의 #4116)
- [PostgreSQL Dialect] alter table add constraint check 지원 (@griffio의 #4120)
- [PostgreSQL Dialect] PostgreSQL 문자열 길이(character length) 함수 추가 (@griffio의 #4121)
- [PostgreSQL Dialect] PostgreSQL 컬럼 기본값 interval 추가 (@griffio의 #4142)
- [PostgreSQL Dialect] PostgreSQL interval 컬럼 결과 지원 추가 (@griffio의 #4152)
- [PostgreSQL Dialect] PostgreSQL Alter Column 추가 (@griffio의 #4165)
- [PostgreSQL Dialect] PostgreSQL: date_part 추가 (@hfhbd의 #4198)
- [MySQL Dialect] SQL 문자열 길이 함수 추가 (@griffio의 #4134)
- [IDE Plugin] sqldelight 디렉터리 제안 추가 (@aperfilyev의 #3976)
- [IDE Plugin] 프로젝트 트리에서 중간 패키지 압축(compact) 표시 (@aperfilyev의 #3992)
- [IDE Plugin] join 절 코드 완성 추가 (@aperfilyev의 #4086)
- [IDE Plugin] 뷰 생성 인텐션 및 라이브 템플릿 추가 (@aperfilyev의 #4074)
- [IDE Plugin] DELETE 또는 UPDATE 내부에 WHERE 절이 누락된 경우 경고 (@aperfilyev의 #4058)
- [Gradle Plugin] 타입 안전한 프로젝트 접근자(typesafe project accessors) 활성화 (@hfhbd의 #4005)

### 변경됨 {id="changed_11"}
- [Gradle Plugin] ServiceLoader 메커니즘을 통해 VerifyMigrationTask에 DriverInitializer를 등록할 수 있도록 허용 (@C2H6O의 #3986)
- [Gradle Plugin] 명시적 컴파일러 환경(explicit compiler env) 생성 (@hfhbd의 #4079)
- [JS Driver] 웹 워커 드라이버를 별도 아티팩트로 분리
- [JS Driver] JsWorkerSqlCursor를 외부에 노출하지 않도록 변경 (@hfhbd의 #3874)
- [JS Driver] sqljs 드라이버 배포 비활성화 (#4108)
- [Runtime] 동기 드라이버는 동기 스키마 초기화 프로그램을 요구하도록 강제 (#4013)
- [Runtime] Cursor에 대한 비동기 지원 개선 (#4102)
- [Runtime] 지원 중단된 타깃 제거 (@hfhbd의 #4149)
- [Runtime] 구형 메모리 모델(old MM) 지원 제거 (@hfhbd의 #4148)

### 수정됨 {id="fixed_12"}
- [R2DBC Driver] R2DBC: 드라이버 종료 대기(Await closing) 처리 (@hfhbd의 #4139)
- [Compiler] database create(SqlDriver)에 마이그레이션의 PRAGMA 포함 (@MariusVolkhart의 #3845)
- [Compiler] RETURNING 절에 대한 코드 생성 수정 (@MariusVolkhart의 #3872)
- [Compiler] 가상 테이블에 대한 타입을 생성하지 않도록 수정 (#4015)
- [Gradle Plugin] Gradle 플러그인의 사소한 사용성 개선 (@zacsweers의 #3930)
- [IDE Plugin] 해결되지 않는 Kotlin 타입 수정 (@aperfilyev의 #3924)
- [IDE Plugin] 한정자(qualifier)와 함께 작동하도록 와일드카드 확장 인텐션 수정 (@aperfilyev의 #3979)
- [IDE Plugin] java home이 없는 경우 사용 가능한 JDK 사용 (@aperfilyev의 #3925)
- [IDE Plugin] 패키지 이름에 대한 find usages 수정 (#4010)
- [IDE Plugin] 유효하지 않은 요소에 대해 자동 import를 표시하지 않도록 수정 (#4008)
- [IDE Plugin] dialect가 누락된 경우 resolve를 수행하지 않도록 수정 (#4009)
- [IDE Plugin] 무효화된 상태(invalidated state)에서는 컴파일러의 IDE 실행을 무시하도록 수정 (#4016)
- [IDE Plugin] IntelliJ 2023.1 지원 추가 (@madisp의 #4037)
- [IDE Plugin] 컬럼 이름 변경 시 명명된 인자(named argument) 사용처 이름 변경 (@aperfilyev의 #4027)
- [IDE Plugin] 마이그레이션 추가 팝업 수정 (@aperfilyev의 #4105)
- [IDE Plugin] 마이그레이션 파일에서 SchemaNeedsMigrationInspection 비활성화 (@aperfilyev의 #4106)
- [IDE Plugin] 마이그레이션 생성 시 타입 이름 대신 SQL 컬럼 이름 사용 (@aperfilyev의 #4112)

## [2.0.0-alpha05] - 2023-01-20 {id="200-alpha05-2023-01-20"}
[2.0.0-alpha05]: https://github.com/sqldelight/sqldelight/releases/tag/2.0.0-alpha05

### 추가됨 {id="added_12"}
- [Paging] 멀티플랫폼 페이징 확장 (@jeffdgr8)
- [Runtime] Listener 인터페이스에 fun 변경자(modifier) 추가
- [SQLite Dialect] SQLite 3.33 지원 추가 (UPDATE FROM) (@eygraber)
- [PostgreSQL Dialect] PostgreSQL에서 UPDATE FROM 지원 (@eygraber)

### 변경됨 {id="changed_12"}
- [RDBC Driver] 커넥션 노출 (@hfhbd)
- [Runtime] 마이그레이션 콜백을 메인 `migrate` 함수로 이동
- [Gradle Plugin] 다운스트림 프로젝트로부터 Configuration 숨김 처리
- [Gradle Plugin] IntelliJ만 셰이딩(shade)하도록 변경 (@hfhbd)
- [Gradle Plugin] Kotlin 1.8.0-Beta 지원 및 멀티 버전 Kotlin 테스트 추가 (@hfhbd)

### 수정됨 {id="fixed_13"}
- [RDBC Driver] 대신 javaObjectType 사용 (@hfhbd)
- [RDBC Driver] bindStatement의 기본형 null 값 수정 (@hfhbd)
- [RDBC Driver] R2DBC 1.0 지원 (@hfhbd)
- [PostgreSQL Dialect] Postgres: 타입 파라미터가 없는 Array 수정 (@hfhbd)
- [IDE Plugin] IntelliJ를 221.6008.13으로 버전 상향 (@hfhbd)
- [Compiler] 순수 뷰(pure views)에서 재귀 원본 테이블 확인 (@hfhbd)
- [Compiler] 테이블 외래 키 절의 value class 사용 (@hfhbd)
- [Compiler] 괄호 없는 바인드 표현식을 지원하도록 SelectQueryGenerator 수정 (@bellatoris)
- [Compiler] 트랜잭션 사용 시 ${name}Indexes 변수가 중복 생성되던 문제 수정 (@sachera)

## [1.5.5] - 2023-01-20 {id="155-2023-01-20"}
[1.5.5]: https://github.com/sqldelight/sqldelight/releases/tag/1.5.5

이 릴리스는 Kotlin 1.8 및 IntelliJ 2021+와의 호환성 릴리스이며 JDK 17을 지원합니다.

## [1.5.4] - 2022-10-06 {id="154-2022-10-06"}
[1.5.4]: https://github.com/sqldelight/sqldelight/releases/tag/1.5.4

이 릴리스는 Kotlin 1.7.20 및 AGP 7.3.0과의 호환성 업데이트입니다.

## [2.0.0-alpha04] - 2022-10-03 {id="200-alpha04-2022-10-03"}
[2.0.0-alpha04]: https://github.com/sqldelight/sqldelight/releases/tag/2.0.0-alpha04

### 주요 변경 사항 (Breaking Changes) {id="breaking-changes"}

- Paging 3 확장 API가 count에 대해 int 타입만 허용하도록 변경되었습니다.
- 코루틴 확장에서 디스패처를 기본값으로 지정하는 대신 명시적으로 전달받도록 변경되었습니다.
- Dialect 및 Driver 클래스가 final로 변경되었으므로 위임(delegation)을 사용해야 합니다.

### 추가됨 {id="added_13"}
- [HSQL Dialect] Hsql: Insert에서 생성된 컬럼에 DEFAULT 사용 지원 (@hfhbd의 #3372)
- [PostgreSQL Dialect] PostgreSQL: INSERT에서 생성된 컬럼에 DEFAULT 사용 지원 (@hfhbd의 #3373)
- [PostgreSQL Dialect] PostgreSQL에 NOW() 추가 (@hfhbd의 #3403)
- [PostgreSQL Dialect] PostgreSQL에 NOT 연산자 추가 (@hfhbd의 #3504)
- [Paging] *QueryPagingSource에 CoroutineContext 전달 허용 (#3384)
- [Gradle Plugin] dialect에 대한 향상된 버전 카탈로그 지원 추가 (#3435)
- [Native Driver] NativeSqliteDriver의 DatabaseConfiguration 생성에 연결할 수 있는 콜백 추가 (@svenjacobs의 #3512)

### 변경됨 {id="changed_13"}
- [Paging] KeyedQueryPagingSource 기반의 QueryPagingSource 함수에 기본 디스패처 추가 (#3385)
- [Paging] OffsetQueryPagingSource가 Int에서만 작동하도록 변경 (#3386)
- [Async Runtime] await* 메서드를 상위 클래스인 ExecutableQuery로 이동 (@hfhbd의 #3524)
- [Coroutines Extensions] flow 확장의 기본 파라미터 제거 (#3489)

### 수정됨 {id="fixed_14"}
- [Gradle Plugin] Kotlin 1.7.20으로 업데이트 (@zacsweers의 #3542)
- [R2DBC Driver] 항상 값을 전송하지 않는 R2DBC 변경 사항 적용 (@hfhbd의 #3525)
- [HSQL Dialect] Hsql 사용 시 sqlite VerifyMigrationTask가 실패하던 문제 수정 (@hfhbd의 #3380)
- [Gradle Plugin] 지연 구성(lazy configuration) API를 사용하도록 작업 변환 (@3flex)
- [Gradle Plugin] Kotlin 1.7.20에서 NPE 방지 (@ZacSweers의 #3398)
- [Gradle Plugin] 마이그레이션 병합(squash migrations) 작업의 설명 수정 (#3449)
- [IDE Plugin] 최신 Kotlin 플러그인에서 발생하는 NoSuchFieldError 수정 (@madisp의 #3422)
- [IDE Plugin] IDEA: UnusedQueryInspection - ArrayIndexOutOfBoundsException 수정 (@vanniktech의 #3427)
- [IDE Plugin] 이전 Kotlin 플러그인 참조에 리플렉션 사용
- [Compiler] 확장 함수가 있는 커스텀 dialect가 import를 생성하지 않던 문제 수정 (@hfhbd의 #3338)
- [Compiler] CodeBlock.of("${CodeBlock.toString()}") 이스케이프 수정 (@hfhbd의 #3340)
- [Compiler] 마이그레이션에서 비동기 execute 문을 await하도록 수정 (#3352)
- [Compiler] AS 수정 (@hfhbd의 #3370)
- [Compiler] `getObject` 메서드가 실제 타입의 자동 완성을 지원하도록 수정 (@robxyy의 #3401)
- [Compiler] 비동기 그룹화된 returning 문에 대한 코드 생성 수정 (#3411)
- [Compiler] 가능한 경우 바인드 파라미터의 Kotlin 타입을 유추하고, 그렇지 않으면 개선된 오류 메시지와 함께 실패하도록 처리 (@hfhbd의 #3413)
- [Compiler] ABS("foo")를 허용하지 않도록 수정 (@hfhbd의 #3430)
- [Compiler] 다른 파라미터로부터 Kotlin 타입을 유추할 수 있도록 지원 (@hfhbd의 #3431)
- [Compiler] 데이터베이스 구현을 항상 생성하도록 수정 (@hfhbd의 #3540)
- [Compiler] javaDoc 제약을 완화하고 커스텀 매퍼 함수에도 추가 (@hfhbd의 #3554)
- [Compiler] 바인딩에서 DEFAULT 수정 (@hfhbd)
- [Paging] Paging 3 수정 (#3396)
- [Paging] Long을 사용하는 OffsetQueryPagingSource 생성 허용 (#3409)
- [Paging] Dispatchers.Main을 정적으로 교체하지 않도록 수정 (#3428)

## [2.0.0-alpha03] - 2022-06-17 {id="200-alpha03-2022-06-17"}
[2.0.0-alpha03]: https://github.com/sqldelight/sqldelight/releases/tag/2.0.0-alpha03

### 주요 변경 사항 (Breaking Changes) {id="breaking-changes_1"}

- Dialect는 이제 실제 Gradle 의존성과 같이 참조됩니다.
```groovy
sqldelight {
  MyDatabase {
    dialect("app.cash.sqldelight:postgres-dialect:2.0.0-alpha03")
  }
}
```
- `AfterVersionWithDriver` 타입이 제거되고, 이제 항상 드라이버를 포함하는 `AfterVersion`으로 대체되었습니다.
- `Schema` 타입은 더 이상 `SqlDriver`의 하위 타입이 아닙니다.
- `PreparedStatement` API가 이제 0부터 시작하는 인덱스(zero-based index)로 호출됩니다.

### 추가됨 {id="added_14"}
- [IDE Plugin] 실행 중인 데이터베이스에 대해 SQLite, MySQL, PostgreSQL 명령을 실행하는 지원 추가 (@aperfilyev의 #2718)
- [IDE Plugin] Android Studio DB inspector 지원 추가 (@aperfilyev의 #3107)
- [Runtime] 비동기 드라이버 지원 추가 (@dellisd의 #3168)
- [Native Driver] 새로운 Kotlin Native 메모리 모델 지원 (@kpgalligan의 #3177)
- [JS Driver] SqlJs 워커용 드라이버 추가 (@dellisd의 #3203)
- [Gradle Plugin] SQLDelight 작업에 대한 클래스패스 노출
- [Gradle Plugin] 마이그레이션 병합을 위한 Gradle 작업 추가
- [Gradle Plugin] 마이그레이션 확인 중 스키마 정의를 무시하는 플래그 추가
- [MySQL Dialect] MySQL에서 FOR SHARE 및 FOR UPDATE 지원 (#3098)
- [MySQL Dialect] MySQL 인덱스 힌트 지원 (#3099)
- [PostgreSQL Dialect] date_trunc 추가 (@hfhbd의 #3295)
- [JSON Extensions] JSON 테이블 함수 지원 (#3090)

### 변경됨 {id="changed_14"}
- [Runtime] 드라이버가 없는 AfterVersion 타입 제거 (#3091)
- [Runtime] Schema 타입을 최상위로 이동
- [Runtime] 서드파티 구현을 지원하도록 dialect 및 resolver 오픈 (@hfhbd의 #3232)
- [Compiler] 컴파일 실패 보고서에 컴파일에 사용된 dialect 포함 (#3086)
- [Compiler] 사용되지 않는 어댑터 건너뛰기 (@eygraber의 #3162)
- [Compiler] PrepareStatement에서 0부터 시작하는 인덱스 사용 (@hfhbd의 #3269)
- [Gradle Plugin] dialect를 문자열 대신 적절한 Gradle 의존성으로 지정하도록 변경 (#3085)
- [Gradle Plugin] Gradle Verify Task: 데이터베이스 파일이 누락된 경우 예외 발생 (@vanniktech의 #3126)

### 수정됨 {id="fixed_15"}
- [Gradle Plugin] Gradle 플러그인 사소한 정리 및 개선 (@3flex의 #3171)
- [Gradle Plugin] 생성된 디렉터리에 AGP 문자열을 사용하지 않도록 수정
- [Gradle Plugin] AGP 네임스페이스 속성 사용 (#3220)
- [Gradle Plugin] kotlin-stdlib를 Gradle 플러그인의 런타임 종속성으로 추가하지 않도록 수정 (@mbonnin의 #3245)
- [Gradle Plugin] 멀티플랫폼 구성 단순화 (@mbonnin의 #3246)
- [Gradle Plugin] JS 전용 프로젝트 지원 (@hfhbd의 #3310)
- [IDE Plugin] Gradle tooling API에 java home 사용 (#3078)
- [IDE Plugin] IDE 플러그인 내부의 올바른 classLoader에 JDBC 드라이버 로드 (#3080)
- [IDE Plugin] 이미 존재하는 PSI 변경 중 오류를 방지하기 위해 무효화 전에 파일 요소를 null로 표시 (#3082)
- [IDE Plugin] ALTER TABLE 문에서 새 테이블 이름의 사용처를 찾을 때 크래시가 발생하지 않도록 수정 (#3106)
- [IDE Plugin] 인스펙터를 최적화하고 예상되는 예외 타입에 대해 조용히 실패하도록 활성화 (#3121)
- [IDE Plugin] 생성된 디렉터리여야 하는 파일 삭제 (#3198)
- [IDE Plugin] null 안전하지 않은 연산자 호출 수정
- [Compiler] RETURNING 문이 포함된 update 및 delete가 쿼리를 실행하도록 보장 (#3084)
- [Compiler] 복합 select 문에서 인자 타입을 올바르게 유추하도록 수정 (#3096)
- [Compiler] 공통 테이블(CTE)은 데이터 클래스를 생성하지 않으므로 반환하지 않도록 수정 (#3097)
- [Compiler] 최상위 마이그레이션 파일을 더 빠르게 찾도록 개선 (#3108)
- [Compiler] 파이프 연산자에서 null 허용 여부를 올바르게 상속하도록 수정
- [Compiler] iif ANSI SQL 함수 지원
- [Compiler] 빈 쿼리 파일을 생성하지 않도록 수정 (@hfhbd의 #3300)
- [Compiler] 물음표만 있는 어댑터 수정 (@hfhbd의 #3314)
- [PostgreSQL Dialect] Postgres 기본 키 컬럼은 항상 non-null로 설정 (#3092)
- [PostgreSQL Dialect] 여러 테이블에서 동일한 이름을 가진 copy 수정 (@hfhbd의 #3297)
- [SQLite 3.35 Dialect] 변경된 테이블에서 인덱싱된 컬럼을 삭제할 때만 오류 표시 (@eygraber의 #3158)

## [2.0.0-alpha02] - 2022-04-13 {id="200-alpha02-2022-04-13"}
[2.0.0-alpha02]: https://github.com/sqldelight/sqldelight/releases/tag/2.0.0-alpha02

### 주요 변경 사항 (Breaking Changes) {id="breaking-changes_2"}

- `app.cash.sqldelight.runtime.rx`가 사용된 모든 곳을 `app.cash.sqldelight.rx2`로 변경해야 합니다.

### 추가됨 {id="added_15"}
- [Compiler] 그룹화된 문의 끝에서 returning 지원
- [Compiler] dialect 모듈을 통한 컴파일러 확장 지원 및 SQLite JSON 확장 추가 (#1379, #2087)
- [Compiler] 값을 반환하는 PRAGMA 문 지원 (#1106)
- [Compiler] 마킹된 컬럼에 대한 값 타입(value types) 생성 지원
- [Compiler] 낙관적 락(optimistic locks) 및 유효성 검사 지원 추가 (#1952)
- [Compiler] 다중 update 문 지원
- [PostgreSQL] Postgres returning 문 지원
- [PostgreSQL] Postgres 날짜 타입 지원
- [PostgreSQL] Postgres pg interval 지원
- [PostgreSQL] PG Boolean 지원 및 alter table에서의 insert 수정
- [PostgreSQL] Postgres의 선택적 제한(optional limits) 지원
- [PostgreSQL] PG BYTEA 타입 지원
- [PostgreSQL] Postgres serial 테스트 추가
- [PostgreSQL] Postgres의 for update 문법 지원
- [PostgreSQL] PostgreSQL array 타입 지원
- [PostgreSQL] PG에서 UUID 타입을 올바르게 저장/검색하도록 지원
- [PostgreSQL] PostgreSQL NUMERIC 타입 지원 (#1882)
- [PostgreSQL] 공통 테이블 표현식(CTE) 내부에서 쿼리 반환 지원 (#2471)
- [PostgreSQL] JSON 전용 연산자 지원
- [PostgreSQL] Postgres Copy 추가 (@hfhbd)
- [MySQL] MySQL Replace 지원
- [MySQL] NUMERIC/BigDecimal MySQL 타입 지원 (#2051)
- [MySQL] MySQL truncate 문 지원
- [MySQL] MySQL에서 JSON 전용 연산자 지원 (@eygraber)
- [MySQL] MySQL INTERVAL 지원 (@eygraber의 #2969)
- [HSQL] HSQL Window 기능 추가
- [SQLite] WHERE에서 nullable 파라미터에 대한 동등성 검사를 대체하지 않도록 수정 (@eygraber의 #1490)
- [SQLite] SQLite 3.35 returning 문 지원 (@eygraber의 #1490)
- [SQLite] GENERATED 절 지원
- [SQLite] SQLite 3.38 dialect 지원 추가 (@eygraber)

### 변경됨 {id="changed_15"}
- [Compiler] 생성된 코드 소폭 정리
- [Compiler] 그룹화된 문에서 테이블 파라미터 사용 금지 (#1822)
- [Compiler] 그룹화된 쿼리를 트랜잭션 내부에 배치 (#2785)
- [Runtime] 드라이버의 execute 메서드에서 업데이트된 행 수를 반환하도록 변경
- [Runtime] 커넥션에 접근하는 임계 영역(critical section)으로 SqlCursor를 제한 (@andersio의 #2123)
- [Gradle Plugin] 마이그레이션 시 스키마 정의 비교 (#841)
- [PostgreSQL] PG에서 큰따옴표 사용 금지
- [MySQL] MySQL에서 == 사용 시 오류 발생 (#2673)

### 수정됨 {id="fixed_16"}
- [Compiler] 서로 다른 테이블의 동일한 어댑터 타입으로 인해 2.0 alpha에서 컴파일 오류가 발생하던 문제 수정
- [Compiler] upsert 문 컴파일 문제 수정 (#2791)
- [Compiler] 일치하는 항목이 여러 개 있는 경우 select의 테이블을 사용하도록 쿼리 결과 수정 (#1874, #2313)
- [Compiler] INSTEAD OF 트리거가 있는 뷰의 업데이트 지원 (#1018)
- [Compiler] 함수 이름에서 from 및 for 지원
- [Compiler] 함수 표현식에서 SEPARATOR 키워드 허용
- [Compiler] ORDER BY에서 별칭이 지정된 테이블의 ROWID에 접근할 수 없던 문제 수정
- [Compiler] MySQL의 HAVING 절에서 별칭이 지정된 컬럼 이름을 인식하지 못하던 문제 수정
- [Compiler] 잘못된 'Multiple columns found' 오류 수정
- [Compiler] PRAGMA locking_mode = EXCLUSIVE; 설정이 불가능하던 문제 수정
- [PostgreSQL] PostgreSQL 컬럼 이름 변경 수정
- [MySQL] UNIX_TIMESTAMP, TO_SECONDS, JSON_ARRAYAGG MySQL 함수를 인식하지 못하던 문제 수정
- [SQLite] SQLite 윈도우 기능 수정
- [IDE Plugin] 빈 진행률 표시기(progress indicator)에서 goto 핸들러를 실행하도록 수정 (#2990)
- [IDE Plugin] 프로젝트가 구성되지 않은 경우 하이라이트 방문자가 실행되지 않도록 보장 (#2981, #2976)
- [IDE Plugin] 전이적으로 생성된 코드도 IDE에서 업데이트되도록 보장 (#1837)
- [IDE Plugin] dialect 업데이트 시 인덱스를 무효화하도록 수정

## [2.0.0-alpha01] - 2022-03-31 {id="200-alpha01-2022-03-31"}
[2.0.0-alpha01]: https://github.com/sqldelight/sqldelight/releases/tag/2.0.0-alpha01

2.0의 첫 번째 알파 릴리스이며 몇 가지 주요 변경 사항이 포함되어 있습니다. 향후 더 많은 ABI 호환성 변경이 있을 예정이므로 이 릴리스에 의존하는 라이브러리는 배포하지 마세요(일반 애플리케이션 개발에는 사용해도 괜찮습니다).

### 주요 변경 사항 (Breaking Changes) {id="breaking-changes_3"}

- 먼저 `com.squareup.sqldelight`가 사용된 모든 곳을 `app.cash.sqldelight`로 변경해야 합니다.
- 둘째로 `app.cash.sqldelight.android`를 `app.cash.sqldelight.driver.android`로 변경해야 합니다.
- 셋째로 `app.cash.sqldelight.sqlite.driver`를 `app.cash.sqldelight.driver.jdbc.sqlite`로 변경해야 합니다.
- 넷째로 `app.cash.sqldelight.drivers.native`를 `app.cash.sqldelight.driver.native`로 변경해야 합니다.
- IDE 플러그인은 [alpha 또는 eap 채널](https://plugins.jetbrains.com/plugin/8191-sqldelight/versions/alpha)에서 찾을 수 있는 2.X 버전으로 업데이트해야 합니다.
- Dialect는 이제 Gradle 내에서 지정할 수 있는 의존성입니다:

```gradle
sqldelight {
  MyDatabase {
    packageName = "com.example"
    dialect = "app.cash.sqldelight:mysql-dialect:2.0.0-alpha01"
  }
}
```

현재 지원되는 dialect는 `mysql-dialect`, `postgresql-dialect`, `hsql-dialect`, `sqlite-3-18-dialect`, `sqlite-3-24-dialect`, `sqlite-3-25-dialect`, `sqlite-3-30-dialect`, `sqlite-3-35-dialect`입니다.

- 기본형(Primitive) 타입은 이제 import해야 합니다(예: `INTEGER AS Boolean`의 경우 `import kotlin.Boolean` 필요). 이전에 지원되던 일부 타입은 이제 어댑터가 필요합니다. 기본형 어댑터는 대부분의 변환을 위해 `app.cash.sqldelight:primitive-adapters:2.0.0-alpha01`에서 제공됩니다(예: `Integer AS kotlin.Int`를 위한 `IntColumnAdapter`).

### 추가됨 {id="added_16"}
- [IDE Plugin] 기본 마이그레이션 제안 (@aperfilyev)
- [IDE Plugin] import 힌트 액션 추가 (@aperfilyev)
- [IDE Plugin] Kotlin 클래스 코드 완성 추가 (@aperfilyev)
- [Gradle Plugin] Gradle 타입 안전한 프로젝트 접근자를 위한 숏컷 추가 (@hfhbd)
- [Compiler] dialect에 따른 코드 생성 커스터마이징 (@MariusVolkhart)
- [JDBC Driver] JdbcDriver에 공통 타입 추가 (@MariusVolkhart)
- [SQLite] SQLite 3.35 지원 추가 (@eygraber)
- [SQLite] ALTER TABLE DROP COLUMN 지원 추가 (@eygraber)
- [SQLite] SQLite 3.30 dialect 지원 추가 (@eygraber)
- [SQLite] SQLite에서 NULLS FIRST/LAST 지원 (@eygraber)
- [HSQL] generated 절에 대한 HSQL 지원 추가 (@MariusVolkhart)
- [HSQL] HSQL에서 명명된 파라미터(named parameters) 지원 추가 (@MariusVolkhart)
- [HSQL] HSQL insert 쿼리 커스터마이징 지원 (@MariusVolkhart)

### 변경됨 {id="changed_16"}
- [Everything] 패키지 이름이 com.squareup.sqldelight에서 app.cash.sqldelight로 변경되었습니다.
- [Runtime] dialect를 격리된 자체 Gradle 모듈로 이동
- [Runtime] 드라이버가 구현하는 쿼리 알림 방식으로 전환
- [Runtime] 기본 컬럼 어댑터를 별도 모듈로 분리 (#2056, #2060)
- [Compiler] 각 모듈에서 중복 작업하지 않고 모듈이 쿼리 구현을 생성하도록 변경
- [Compiler] 생성된 데이터 클래스의 커스텀 toString 생성을 제거 (@PaulWoitaschek)
- [JS Driver] sqljs-driver에서 sql.js 의존성 제거 (@dellisd)
- [Paging] Android Paging 2 확장 제거
- [IDE Plugin] SQLDelight가 동기화되는 동안 에디터 배너 추가 (#2511)
- [IDE Plugin] 최소 지원 IntelliJ 버전을 2021.1로 상향

### 수정됨 {id="fixed_17"}
- [Runtime] 메모리 할당 및 포인터 체이싱(pointer chasing)을 줄이기 위해 리스너 목록 플랫화 (@andersio)
- [IDE Plugin] 오류 위치로 이동할 수 있도록 오류 메시지 수정 (@hfhbd)
- [IDE Plugin] 누락된 검사 설명 추가 (@aperfilyev의 #2768)
- [IDE Plugin] GotoDeclarationHandler의 예외 수정 (@aperfilyev의 #2531, #2688, #2804)
- [IDE Plugin] import 키워드 하이라이트 (@aperfilyev)
- [IDE Plugin] 해결되지 않는 Kotlin 타입 수정 (@aperfilyev의 #1678)
- [IDE Plugin] 해결되지 않은 패키지에 대한 하이라이트 수정 (@aperfilyev의 #2543)
- [IDE Plugin] 프로젝트 인덱스가 아직 초기화되지 않은 경우 불일치 컬럼을 검사하지 않도록 수정
- [IDE Plugin] Gradle 동기화가 발생할 때까지 파일 인덱스를 초기화하지 않도록 수정
- [IDE Plugin] Gradle 동기화가 시작되면 SQLDelight 가져오기를 취소하도록 수정
- [IDE Plugin] 실행 취소(undo) 작업이 수행되는 스레드 외부에서 데이터베이스를 재생성하도록 수정
- [IDE Plugin] 참조를 확인할 수 없는 경우 빈 Java 타입을 사용하도록 수정
- [IDE Plugin] 파일 파싱 중에는 메인 스레드에서 안전하게 벗어나고 쓸 때만 다시 진입하도록 수정
- [IDE Plugin] 구형 IntelliJ 버전과의 호환성 개선 (@3flex)
- [IDE Plugin] 더 빠른 어노테이션 API 사용
- [Gradle Plugin] 런타임 추가 시 JS/Android 플러그인을 명시적으로 지원 (@ZacSweers)
- [Gradle Plugin] 마이그레이션에서 스키마를 유도하지 않고 마이그레이션 출력 작업을 등록하도록 수정 (@kevincianfarini의 #2744)
- [Gradle Plugin] 마이그레이션 작업이 크래시될 경우 실패한 파일 출력
- [Gradle Plugin] 멱등한 출력을 보장하기 위해 코드 생성 시 파일 정렬 (@ZacSweers)
- [Compiler] 파일 순회 시 더 빠른 API를 사용하고 전체 PSI 그래프를 탐색하지 않도록 수정
- [Compiler] select 함수 파라미터에 키워드 맹글링(mangling) 추가 (@aperfilyev의 #2759)
- [Compiler] 마이그레이션 어댑터의 packageName 수정 (@hfhbd)
- [Compiler] 타입 대신 프로퍼티에 애너테이션 생성 (@aperfilyev의 #2798)
- [Compiler] Query 하위 타입으로 전달하기 전에 인자 정렬 (@aperfilyev의 #2379)

## [1.5.3] - 2021-11-23 {id="153-2021-11-23"}
[1.5.3]: https://github.com/sqldelight/sqldelight/releases/tag/1.5.3

### 추가됨 {id="added_17"}
- [JDBC Driver] 서드파티 드라이버 구현을 위해 JdbcDriver를 오픈 (@hfhbd의 #2672)
- [MySQL Dialect] 시간 증가를 위한 누락된 함수 추가 (@sdoward의 #2671)
- [Coroutines Extension] coroutines-extensions에 M1 타깃 추가 (@PhilipDukhov)

### 변경됨 {id="changed_17"}
- [Paging3 Extension] sqldelight-android-paging3을 AAR 대신 JAR로 배포 (@julioromano의 #2634)
- 소프트 키워드(soft keywords)이기도 한 프로퍼티 이름 뒤에는 밑줄(_)이 붙습니다. 예를 들어 `value`는 `value_`로 노출됩니다.

### 수정됨 {id="fixed_18"}
- [Compiler] 중복된 배열 파라미터에 대해 변수를 추출하지 않도록 수정 (@aperfilyev)
- [Gradle Plugin] kotlin.mpp.enableCompatibilityMetadataVariant 추가 (@martinbonnin의 #2628)
- [IDE Plugin] find usages 처리에 읽기 액션(read action)이 필요하던 문제 수정

## [1.5.2] - 2021-10-12 {id="152-2021-10-12"}
[1.5.2]: https://github.com/sqldelight/sqldelight/releases/tag/1.5.2

### 추가됨 {id="added_18"}
- [Gradle Plugin] HMPP 지원 (@martinbonnin의 #2548)
- [IDE Plugin] NULL 비교 검사 추가 (@aperfilyev)
- [IDE Plugin] 검사 억제기(inspection suppressor) 추가 (@aperfilyev의 #2519)
- [IDE Plugin] 명명된 파라미터와 위치 파라미터의 혼용 검사 추가 (@aperfilyev)
- [SQLite Driver] mingwX86 타깃 추가 (@enginegl의 #2558)
- [SQLite Driver] M1 타깃 추가
- [SQLite Driver] linuxX64 지원 추가 (@chippmann의 #2456)
- [MySQL Dialect] MySQL에 ROW_COUNT 함수 추가 (#2523)
- [PostgreSQL Dialect] PostgreSQL rename, drop column 추가 (@pabl0rg)
- [PostgreSQL Dialect] PostgreSQL 문법이 CITEXT를 인식하지 못하던 문제 처리
- [PostgreSQL Dialect] TIMESTAMP WITH TIME ZONE 및 TIMESTAMPTZ 포함
- [PostgreSQL Dialect] PostgreSQL GENERATED 컬럼을 위한 문법 추가
- [Runtime] AfterVersion에 파라미터로 SqlDriver 제공 (@ahmedre의 #2534, #2614)

### 변경됨 {id="changed_18"}
- [Gradle Plugin] 명시적으로 Gradle 7.0을 요구하도록 변경 (@martinbonnin의 #2572)
- [Gradle Plugin] VerifyMigrationTask가 Gradle의 최신 상태 검사(up-to-date checks)를 지원하도록 수정 (@3flex의 #2533)
- [IDE Plugin] nullable 타입과 non-nullable 타입을 조인할 때 "Join compares two columns of different types" 경고가 발생하지 않도록 수정 (@pchmielowski의 #2550)
- [IDE Plugin] 컬럼 타입에서 소문자 'as'에 대한 오류 설명 명확화 (@aperfilyev)

### 수정됨 {id="fixed_19"}
- [IDE Plugin] 프로젝트가 이미 폐기(disposed)된 경우 새로운 dialect로 다시 파싱하지 않도록 수정 (#2609)
- [IDE Plugin] 연결된 가상 파일이 null인 경우 모듈도 null로 처리 (#2607)
- [IDE Plugin] 사용되지 않는 쿼리 검사 중 크래시 방지 (#2610)
- [IDE Plugin] 쓰기 액션(write action) 내부에서 데이터베이스 동기화 쓰기를 실행하도록 수정 (#2605)
- [IDE Plugin] IDE가 SQLDelight 동기화를 예약할 수 있도록 위임
- [IDE Plugin] JavaTypeMixin의 NPE 수정 (@aperfilyev의 #2603)
- [IDE Plugin] MismatchJoinColumnInspection의 IndexOutOfBoundsException 수정 (@aperfilyev의 #2602)
- [IDE Plugin] UnusedColumnInspection 설명 추가 (@aperfilyev의 #2600)
- [IDE Plugin] PsiElement.generatedVirtualFiles를 읽기 액션으로 래핑 (@aperfilyev의 #2599)
- [IDE Plugin] 불필요한 nonnull 캐스트 제거 (#2596)
- [IDE Plugin] find usages에서 null을 올바르게 처리하도록 수정 (#2595)
- [IDE Plugin] Android용으로 생성된 파일에 대한 IDE 자동 완성 수정 (@martinbonnin의 #2573)
- [IDE Plugin] SqlDelightGotoDeclarationHandler의 NPE 수정 (@aperfilyev)
- [IDE Plugin] insert 문 내부의 인자에서 Kotlin 키워드 맹글링 (@aperfilyev의 #2433)
- [IDE Plugin] SqlDelightFoldingBuilder의 NPE 수정 (@aperfilyev의 #2382)
- [IDE Plugin] CopyPasteProcessor의 ClassCastException 처리 (@aperfilyev의 #2369)
- [IDE Plugin] update 라이브 템플릿 수정 (@IliasRedissi)
- [IDE Plugin] 인텐션 액션에 설명 추가 (@aperfilyev의 #2489)
- [IDE Plugin] 테이블을 찾을 수 없을 때 CreateTriggerMixin의 예외 수정 (@aperfilyev)
- [Compiler] 테이블 생성 문을 위상 정렬(topologically sort)하도록 수정
- [Compiler] 디렉터리에 대해 `forDatabaseFiles` 콜백 호출 중단 (#2532)
- [Gradle Plugin] generateDatabaseInterface 작업 종속성을 잠재적 소비자에게 전파 (@martinbonnin의 #2518)

## [1.5.1] - 2021-07-16 {id="151-2021-07-16"}
[1.5.1]: https://github.com/sqldelight/sqldelight/releases/tag/1.5.1

### 추가됨 {id="added_19"}
- [PostgreSQL Dialect] PostgreSQL JSONB 및 ON Conflict Do Nothing 지원 (@satook)
- [PostgreSQL Dialect] PostgreSQL ON CONFLICT (column, ...) DO UPDATE 지원 추가 (@satook)
- [MySQL Dialect] MySQL 생성된 컬럼 지원 (@JGulbronson)
- [Native Driver] watchosX64 지원 추가
- [IDE Plugin] 파라미터 타입 및 애너테이션 추가 (@aperfilyev)
- [IDE Plugin] 'select all' 쿼리 생성 액션 추가 (@aperfilyev)
- [IDE Plugin] 자동 완성에서 컬럼 타입 표시 (@aperfilyev)
- [IDE Plugin] 자동 완성에 아이콘 추가 (@aperfilyev)
- [IDE Plugin] 'select by primary key' 쿼리 생성 액션 추가 (@aperfilyev)
- [IDE Plugin] 'insert into' 쿼리 생성 액션 추가 (@aperfilyev)
- [IDE Plugin] 컬럼 이름, 문 식별자, 함수 이름에 대한 하이라이트 추가 (@aperfilyev)
- [IDE Plugin] 나머지 쿼리 생성 액션 추가 (@aperfilyev의 #489)
- [IDE Plugin] insert-stmt에서 파라미터 힌트 표시 (@aperfilyev)
- [IDE Plugin] 테이블 별칭 인텐션 액션 (@aperfilyev)
- [IDE Plugin] 컬럼 이름 한정(qualify) 인텐션 (@aperfilyev)
- [IDE Plugin] Kotlin 프로퍼티 선언으로 이동(Go to declaration) 지원 (@aperfilyev)

### 변경됨 {id="changed_19"}
- [Native Driver] 가능한 경우 프리징(freezing) 및 공유 가능한 데이터 구조를 방지하여 네이티브 트랜잭션 성능 개선 (@andersio)
- [Paging 3] Paging3 버전을 3.0.0 안정 버전으로 상향
- [JS Driver] sql.js를 1.5.0으로 업그레이드

### 수정됨 {id="fixed_20"}
- [JDBC SQLite Driver] ThreadLocal을 지우기 전에 커넥션에 대해 close() 호출 (@hannesstruss의 #2444)
- [RX extensions] 구독 / 폐기(disposal) 경쟁으로 인한 누수 수정 (@pyricau의 #2403)
- [Coroutines extension] 알림을 보내기 전에 쿼리 리스너를 먼저 등록하도록 보장
- [Compiler] 일관된 Kotlin 출력 파일을 얻기 위해 notifyQueries 정렬 (@thomascjy)
- [Compiler] select 쿼리 클래스 프로퍼티에 @JvmField 주석을 달지 않도록 수정 (@eygraber)
- [IDE Plugin] import 최적화 프로그램 수정 (@aperfilyev의 #2350)
- [IDE Plugin] 사용되지 않는 컬럼 검사 수정 (@aperfilyev)
- [IDE Plugin] import 검사 및 클래스 어노테이터에 중첩 클래스 지원 추가 (@aperfilyev)
- [IDE Plugin] CopyPasteProcessor의 NPE 수정 (@aperfilyev의 #2363)
- [IDE Plugin] InlayParameterHintsProvider의 크래시 수정 (@aperfilyev의 #2359)
- [IDE Plugin] create table 문에 텍스트를 복사하여 붙여넣을 때 빈 줄이 삽입되던 문제 수정 (@aperfilyev의 #2431)

## [1.5.0] - 2021-04-23 {id="150-2021-04-23"}
[1.5.0]: https://github.com/sqldelight/sqldelight/releases/tag/1.5.0

### 추가됨 (Added) {id="added_20"}
- [SQLite Javascript Driver] sqljs-driver 배포 활성화 (#1667, 기여자: @dellisd)
- [Paging3 Extension] Android Paging 3 라이브러리용 확장 추가 (#1786, 기여자: @kevincianfarini)
- [MySQL Dialect] MySQL의 ON DUPLICATE KEY UPDATE 충돌 해결 지원 추가 (기여자: @rharter)
- [SQLite Dialect] SQLite offsets()에 대한 컴파일러 지원 추가 (기여자: @qjroberts)
- [IDE Plugin] 알 수 없는 타입에 대한 import 퀵 픽스(quick fix) 추가 (#683, 기여자: @aperfilyev)
- [IDE Plugin] 미사용 import 검사(inspection) 추가 (#1161, 기여자: @aperfilyev)
- [IDE Plugin] 미사용 쿼리 검사 추가 (기여자: @aperfilyev)
- [IDE Plugin] 미사용 컬럼 검사 추가 (#569, 기여자: @aperfilyev)
- [IDE Plugin] 복사/붙여넣기 시 자동으로 import 가져오기 (#684, 기여자: @aperfilyev)
- [IDE Plugin] Gradle/IntelliJ 플러그인 버전 간 호환되지 않을 때 알림 풍선(balloon) 표시
- [IDE Plugin] Insert Into ... VALUES(?) 매개변수 힌트 추가 (#506, 기여자: @aperfilyev)
- [IDE Plugin] 인라인 매개변수 힌트 추가 (기여자: @aperfilyev)
- [Runtime] 콜백과 함께 마이그레이션을 실행할 수 있는 API를 런타임에 포함 (#1844)

### 변경됨 (Changed) {id="changed_20"}
- [Compiler] "IS NOT NULL" 쿼리 스마트 캐스트 지원 (#867)
- [Compiler] 런타임에 실패할 수 있는 키워드에 대한 보호 조치 추가 (#1471, #1629)
- [Gradle Plugin] Gradle 플러그인 크기를 60MB에서 13MB로 축소
- [Gradle Plugin] Android 배포판(variants)을 올바르게 지원하고, KMM 타깃별 SQL 지원 제거 (#1039)
- [Gradle Plugin] minsdk를 기반으로 최소 SQLite 버전 선택 (#1684)
- [Native Driver] Native 드라이버 연결 풀(connection pool) 및 성능 업데이트

### 수정됨 (Fixed) {id="fixed_21"}
- [Compiler] 람다 앞의 공백(NBSP) 문제 수정 (기여자: @oldergod)
- [Compiler] 생성된 bind* 및 cursor.get* 구문에서 호환되지 않는 타입 문제 수정
- [Compiler] SQL 절에서 변환된 타입(adapted type)이 유지되도록 수정 (#2067)
- [Compiler] NULL 키워드만 있는 컬럼을 nullable로 처리
- [Compiler] 타입 애너테이션이 포함된 매퍼 람다를 생성하지 않도록 수정 (#1957)
- [Compiler] 커스텀 쿼리가 충돌할 경우 파일 이름을 추가 패키지 접미사로 사용 (#1057, #1278)
- [Compiler] 외래 키 연쇄(cascade) 시 쿼리 리스너에 알림이 전달되도록 보장 (#1325, #1485)
- [Compiler] 동일한 두 타입을 UNION할 경우 테이블 타입을 반환하도록 수정 (#1342)
- [Compiler] ifnull 및 coalesce의 매개변수가 nullable일 수 있도록 보장 (#1263)
- [Compiler] 표현식에 대해 쿼리에서 지정된 null 허용 여부를 올바르게 사용
- [MySQL Dialect] MySQL if 구문 지원
- [PostgreSQL Dialect] PostgreSQL에서 NUMERIC 및 DECIMAL을 Double로 조회하도록 수정 (#2118)
- [SQLite Dialect] UPSERT 알림이 BEFORE/AFTER UPDATE 트리거를 고려하도록 수정 (#2198, 기여자: @andersio)
- [SQLite Driver] 인메모리가 아닌 경우 SqliteDriver에서 스레드별 다중 연결 사용 (#1832)
- [JDBC Driver] JDBC 드라이버가 autoCommit을 true로 간주하던 문제 수정 (#2041)
- [JDBC Driver] 예외 발생 시 연결이 닫히도록 보장 (#2306)
- [IDE Plugin] 경로 구분자 버그로 인해 Windows에서 GoToDeclaration/FindUsages가 동작하지 않던 문제 수정 (#2054, 기여자: @angusholder)
- [IDE Plugin] IDE가 비정상 종료되는 대신 Gradle 오류를 무시하도록 수정
- [IDE Plugin] sqldelight 파일이 sqldelight 모듈이 아닌 곳으로 이동된 경우 코드 생성을 시도하지 않음
- [IDE Plugin] IDE 내의 코드 생성 오류 무시
- [IDE Plugin] 음수 인덱스로 substring을 시도하지 않도록 보장 (#2068)
- [IDE Plugin] Gradle 액션을 실행하기 전에 프로젝트가 폐기(disposed)되지 않았는지 확인 (#2155)
- [IDE Plugin] Nullable 타입에 대한 산술 연산 결과도 nullable이 되도록 수정 (#1853)
- [IDE Plugin] 'expand * intention'이 추가 프로젝션과 함께 작동하도록 수정 (#2173, 기여자: @aperfilyev)
- [IDE Plugin] GoTo 도중 Kotlin 확인(resolution)이 실패할 경우 sqldelight 파일로 이동을 시도하지 않음
- [IDE Plugin] sqldelight 인덱싱 중 IntelliJ에서 예외가 발생해도 비정상 종료되지 않도록 수정
- [IDE Plugin] IDE에서 코드 생성 전 오류 감지 중에 발생하는 예외 처리
- [IDE Plugin] IDE 플러그인이 동적 플러그인(Dynamic Plugins)과 호환되도록 수정 (#1536)
- [Gradle Plugin] WorkerApi 사용 시 데이터베이스 생성 과정의 경쟁 상태(Race condition) 수정 (#2062, 기여자: @stephanenicolas)
- [Gradle Plugin] classLoaderIsolation으로 인해 커스텀 JDBC를 사용하지 못하던 문제 수정 (#2048, 기여자: @benasher44)
- [Gradle Plugin] 누락된 packageName 오류 메시지 개선 (기여자: @vanniktech)
- [Gradle Plugin] SQLDelight의 IntelliJ 의존성이 buildscript 클래스패스로 누출되던 문제 수정 (#1998)
- [Gradle Plugin] Gradle 빌드 캐싱 수정 (#2075)
- [Gradle Plugin] Gradle 플러그인에서 kotlin-native-utils에 의존하지 않도록 수정 (기여자: @ilmat192)
- [Gradle Plugin] 마이그레이션 파일만 있는 경우에도 데이터베이스를 작성하도록 수정 (#2094)
- [Gradle Plugin] 최종 컴파일 단위에서 다이아몬드 의존성이 한 번만 포함되도록 보장 (#1455)

이번 릴리스에서 SQLDelight 인프라 개선에 많은 기여를 해주신 @3flex 님께 감사의 말을 전합니다.

## [1.4.4] - 2020-10-08 {id="144-2020-10-08"}
[1.4.4]: https://github.com/sqldelight/sqldelight/releases/tag/1.4.4

### 추가됨 (Added) {id="added_21"}
- [PostgreSQL Dialect] WITH 절 내의 데이터 수정 구문 지원
- [PostgreSQL Dialect] substring 함수 지원
- [Gradle Plugin] SQLDelight 컴파일 중 마이그레이션을 검증하기 위한 verifyMigrations 플래그 추가 (#1872)

### 변경됨 (Changed) {id="changed_21"}
- [Compiler] 비 SQLite 방언(dialect)에서 SQLite 전용 함수를 알 수 없음(unknown)으로 표시
- [Gradle Plugin] sqldelight 플러그인이 적용되었으나 데이터베이스가 구성되지 않은 경우 경고 표시 (#1421)

### 수정됨 (Fixed) {id="fixed_22"}
- [Compiler] ORDER BY 절에서 컬럼 이름을 바인딩할 때 오류 보고 (#1187, 기여자: @eygraber)
- [Compiler] db 인터페이스를 생성할 때 레지스트리 경고가 나타나던 문제 수정 (#1792)
- [Compiler] case 문에 대한 잘못된 타입 추론 수정 (#1811)
- [Compiler] 버전이 없는 마이그레이션 파일에 대해 더 나은 오류 메시지 제공 (#2006)
- [Compiler] 일부 데이터베이스 타입 ColumnAdapter에 대해 마샬링에 필요한 데이터베이스 타입이 잘못되던 문제 수정 (#2012)
- [Compiler] CAST의 null 허용 여부 처리 수정 (#1261)
- [Compiler] 쿼리 래퍼에서 이름 숨김(name shadowed) 경고가 다수 발생하던 문제 수정 (#1946, 기여자: @eygraber)
- [Compiler] 생성된 코드가 완전한 한정자 이름(full qualifier names)을 사용하도록 수정 (#1939)
- [IDE Plugin] Gradle 동기화 시 sqldelight 코드 생성 트리거
- [IDE Plugin] .sq 파일 변경 시 플러그인이 데이터베이스 인터페이스를 재생성하지 않던 문제 수정 (#1945)
- [IDE Plugin] 파일을 새 패키지로 이동할 때 발생하던 문제 수정 (#444)
- [IDE Plugin] 커서를 이동할 위치가 없을 때 비정상 종료 대신 아무 작업도 하지 않도록 수정 (#1994)
- [IDE Plugin] Gradle 프로젝트 외부의 파일에 대해 빈 패키지 이름 사용 (#1973)
- [IDE Plugin] 유효하지 않은 타입에 대해 안전하게 실패(fail gracefully)하도록 처리 (#1943)
- [IDE Plugin] 알 수 없는 표현식을 만났을 때 더 나은 오류 메시지를 출력하도록 수정 (#1958)
- [Gradle Plugin] SQLDelight의 IntelliJ 의존성이 buildscript 클래스패스로 누출되던 문제 수정 (#1998)
- [Gradle Plugin] *.sq 파일에 메서드 문서를 추가할 때 "JavadocIntegrationKt not found" 컴파일 오류가 발생하던 문제 수정 (#1982)
- [Gradle Plugin] SQLDelight Gradle 플러그인이 구성 캐싱(Configuration Caching, CoCa)을 지원하지 않던 문제 수정 (#1947, 기여자: @stephanenicolas)
- [SQLite JDBC Driver] SQLException: auto-commit 모드 데이터베이스 오류 수정 (#1832)
- [Coroutines Extension] coroutines-extensions의 IR 백엔드 수정 (#1918, 기여자: @dellisd)

## [1.4.3] - 2020-09-04 {id="143-2020-09-04"}
[1.4.3]: https://github.com/sqldelight/sqldelight/releases/tag/1.4.3

### 추가됨 (Added) {id="added_22"}
- [MySQL Dialect] MySQL last_insert_id 함수 지원 추가 (기여자: @lawkai)
- [PostgreSQL Dialect] SERIAL 데이터 타입 지원 (기여자: @veyndan & @felipecsl)
- [PostgreSQL Dialect] PostgreSQL RETURNING 지원 (기여자: @veyndan)

### 수정됨 (Fixed) {id="fixed_23"}
- [MySQL Dialect] MySQL AUTO_INCREMENT를 기본값이 있는 것으로 처리 (#1823)
- [Compiler] Upsert 구문 컴파일러 오류 수정 (#1809, 기여자: @eygraber)
- [Compiler] 유효하지 않은 Kotlin 코드가 생성되던 문제 수정 (#1925, 기여자: @eygraber)
- [Compiler] 알 수 없는 함수에 대해 더 나은 오류 메시지 제공 (#1843)
- [Compiler] instr의 두 번째 매개변수 타입으로 String 노출
- [IDE Plugin] IDE 플러그인의 데몬 비대화 및 UI 스레드 멈춤 현상 수정 (#1916)
- [IDE Plugin] null 모듈 시나리오 처리 (#1902)
- [IDE Plugin] 구성되지 않은 sq 파일에서는 패키지 이름으로 빈 문자열을 반환 (#1920)
- [IDE Plugin] 그룹화된 구문(grouped statements) 수정 및 통합 테스트 추가 (#1820)
- [IDE Plugin] 내장된 ModuleUtil을 사용하여 요소의 모듈을 찾도록 수정 (#1854)
- [IDE Plugin] 조회(lookups)에 유효한 요소만 추가 (#1909)
- [IDE Plugin] 부모 요소가 null일 수 있는 문제 처리 (#1857)

## [1.4.2] - 2020-08-27 {id="142-2020-08-27"}
[1.4.2]: https://github.com/sqldelight/sqldelight/releases/tag/1.4.2

### 추가됨 (Added) {id="added_23"}
- [Runtime] 새로운 JS IR 백엔드 지원
- [Gradle Plugin] generateSqlDelightInterface Gradle 작업 추가 (기여자: @vanniktech)
- [Gradle Plugin] verifySqlDelightMigration Gradle 작업 추가 (기여자: @vanniktech)

### 수정됨 (Fixed) {id="fixed_24"}
- [IDE Plugin] IDE와 Gradle 간의 데이터 공유를 용이하게 하기 위해 Gradle Tooling API 사용
- [IDE Plugin] 스키마 파생 기본값을 false로 설정
- [IDE Plugin] commonMain 소스 세트를 올바르게 가져오도록 수정
- [MySQL Dialect] mySqlFunctionType()에 minute 추가 (기여자: @maaxgr)

## [1.4.1] - 2020-08-21 {id="141-2020-08-21"}
[1.4.1]: https://github.com/sqldelight/sqldelight/releases/tag/1.4.1

### 추가됨 (Added) {id="added_24"}
- [Runtime] Kotlin 1.4.0 지원 (#1859)

### 변경됨 (Changed) {id="changed_22"}
- [Gradle Plugin] AGP 의존성을 compileOnly로 변경 (#1362)

### 수정됨 (Fixed) {id="fixed_25"}
- [Compiler] 컬럼 정의 규칙 및 테이블 인터페이스 생성기에 선택적 javadoc 추가 (#1224, 기여자: @endanke)
- [SQLite Dialect] SQLite fts5 보조 함수인 highlight, snippet, bm25 지원 추가 (기여자: @drampelt)
- [MySQL Dialect] MySQL bit 데이터 타입 지원
- [MySQL Dialect] MySQL 바이너리 리터럴 지원
- [PostgreSQL Dialect] sql-psi에서 SERIAL 노출 (기여자: @veyndan)
- [PostgreSQL Dialect] BOOLEAN 데이터 타입 추가 (기여자: @veyndan)
- [PostgreSQL Dialect] NULL 컬럼 제약 조건 추가 (기여자: @veyndan)
- [HSQL Dialect] HSQL에 `AUTO_INCREMENT` 지원 추가 (기여자: @rharter)

## [1.4.0] - 2020-06-22 {id="140-2020-06-22"}
[1.4.0]: https://github.com/sqldelight/sqldelight/releases/tag/1.4.0

### 추가됨 (Added) {id="added_25"}
- [MySQL Dialect] MySQL 지원 (기여자: @JGulbronson & @veyndan)
- [PostgreSQL Dialect] 실험적 PostgreSQL 지원 (기여자: @veyndan)
- [HSQL Dialect] 실험적 H2 지원 (기여자: @MariusVolkhart)
- [SQLite Dialect] SQLite FTS5 지원 (기여자: @benasher44 & @jpalawaga)
- [SQLite Dialect] alter table rename column 지원 (#1505, 기여자: @angusholder)
- [IDE] 마이그레이션(.sqm) 파일에 대한 IDE 지원
- [IDE] 내장 SQL 라이브 템플릿을 모방한 SQLDelight 라이브 템플릿(Live Templates) 추가 (#1154, 기여자: @veyndan)
- [IDE] 새 SqlDelight 파일 생성 액션 추가 (#42, 기여자: @romtsn)
- [Runtime] 결과를 반환하는 트랜잭션을 위한 transactionWithReturn API 추가
- [Compiler] .sq 파일에서 여러 SQL 구문을 그룹화하는 구문 지원
- [Compiler] 마이그레이션 파일로부터 스키마 생성 지원
- [Gradle Plugin] 마이그레이션 파일을 올바른 SQL로 출력하는 작업 추가

### 변경됨 (Changed) {id="changed_23"}
- [Documentation] 문서 웹사이트 개편 (기여자: @saket)
- [Gradle Plugin] 지원되지 않는 방언에 대한 오류 메시지 개선 (기여자: @veyndan)
- [IDE] 방언에 따라 파일 아이콘을 동적으로 변경 (기여자: @veyndan)
- [JDBC Driver] javax.sql.DataSource로부터 생성 가능한 JdbcDriver 생성자 노출 (#1614)

### 수정됨 (Fixed) {id="fixed_26"}
- [Compiler] 테이블에서의 Javadoc 지원 및 단일 파일 내 다중 Javadoc 문제 수정 (#1224)
- [Compiler] 합성 컬럼(synthesized columns)에 대한 값 삽입 활성화 (#1351)
- [Compiler] 디렉터리 이름 정규화(sanitizing) 불일치 수정 (기여자: @ZacSweers)
- [Compiler] 합성 컬럼이 JOIN 전반에 걸쳐 null 허용 여부를 유지하도록 수정 (#1656)
- [Compiler] delete 구문이 delete 키워드에 고정되도록 수정 (#1643)
- [Compiler] 따옴표 처리(quoting) 수정 (#1525, 기여자: @angusholder)
- [Compiler] between 연산자가 표현식 내부를 올바르게 재귀 탐색하도록 수정 (#1279)
- [Compiler] 인덱스 생성 시 누락된 테이블/컬럼에 대해 더 나은 오류 메시지 제공 (#1372)
- [Compiler] JOIN 제약 조건에서 외부 쿼리의 프로젝션 사용 활성화 (#1346)
- [Native Driver] execute 시 transationPool을 사용하도록 변경 (기여자: @benasher44)
- [JDBC Driver] SQLite 대신 JDBC 트랜잭션 API 사용 (#1693)
- [IDE] virtualFile 참조가 항상 원본 파일을 가리키도록 수정 (#1782)
- [IDE] bugsnag으로 오류를 보고할 때 올바른 throwable을 사용하도록 수정 (#1262)
- [Paging Extension] DataSource 메모리 누수 수정 (#1628)
- [Gradle Plugin] 스키마 생성 시 출력 db 파일이 이미 존재하면 삭제하도록 수정 (#1645)
- [Gradle Plugin] 마이그레이션 단계에 공백(gap)이 있는 경우 마이그레이션 검증에 실패하도록 수정
- [Gradle Plugin] 명시적으로 설정된 파일 인덱스를 사용하도록 수정 (#1644)

## [1.3.0] - 2020-04-03 {id="130-2020-04-03"}
[1.3.0]: https://github.com/sqldelight/sqldelight/releases/tag/1.3.0

* 신규: [Gradle] 컴파일 대상 SQL 방언을 지정하는 dialect 속성 추가.
* 신규: [Compiler] #1009 MySQL 방언에 대한 실험적 지원.
* 신규: [Compiler] #1436 sqlite:3.24 방언 및 upsert 지원.
* 신규: [JDBC Driver] SQLite JVM 드라이버에서 JDBC 드라이버 분리.
* 수정: [Compiler] #1199 길이 제한 없이 람다 지원.
* 수정: [Compiler] #1610 avg()의 반환 타입을 nullable로 수정.
* 수정: [IntelliJ] #1594 Windows에서 Goto 및 Find Usages 동작을 중단시키던 경로 구분자 처리 문제 수정.

## [1.2.2] - 2020-01-22 {id="122-2020-01-22"}
[1.2.2]: https://github.com/sqldelight/sqldelight/releases/tag/1.2.2

* 신규: [Runtime] Windows (mingW), tvOS, watchOS 및 macOS 아키텍처 지원.
* 수정: [Compiler] sum()의 반환 타입을 nullable로 수정.
* 수정: [Paging] 경쟁 상태를 방지하기 위해 QueryDataSourceFactory에 Transacter를 전달하도록 수정.
* 수정: [IntelliJ Plugin] 파일의 패키지 이름을 찾을 때 의존성을 탐색하지 않도록 수정.
* 수정: [Gradle] #862 Gradle의 유효성 검사 로그를 디버그 수준으로 변경.
* 개선: [Gradle] GenerateSchemaTask가 Gradle worker를 사용하도록 전환.
* 참고: sqldelight-runtime 아티팩트의 이름이 runtime으로 변경되었습니다.

## [1.2.1] - 2019-12-11 {id="121-2019-12-11"}
[1.2.1]: https://github.com/sqldelight/sqldelight/releases/tag/1.2.1

* 수정: [Gradle] Kotlin Native 1.3.60 지원.
* 수정: [Gradle] #1287 동기화 시 발생하는 경고 수정.
* 수정: [Compiler] #1469 쿼리를 위한 SynetheticAccessor 생성 문제 수정.
* 수정: [JVM Driver] 메모리 누수 수정.
* 참고: coroutine extension 아티팩트를 사용하려면 buildscript에 kotlinx bintray maven 저장소를 추가해야 합니다.

## [1.2.0] - 2019-08-30 {id="120-2019-08-30"}
[1.2.0]: https://github.com/sqldelight/sqldelight/releases/tag/1.2.0

* 신규: [Runtime] 안정적인 Flow API 제공.
* 수정: [Gradle] Kotlin Native 1.3.50 지원.
* 수정: [Gradle] #1380 clean 빌드가 간헐적으로 실패하던 문제 수정.
* 수정: [Gradle] #1348 verify 작업 실행 시 "Could not retrieve functions"가 출력되던 문제 수정.
* 수정: [Compile] #1405 쿼리에 FTS 테이블이 조인되어 있을 때 프로젝트가 빌드되지 않던 문제 수정.
* 수정: [Gradle] #1266 여러 데이터베이스 모듈이 있을 때 간헐적으로 Gradle 빌드가 실패하던 문제 수정.

## [1.1.4] - 2019-07-11 {id="114-2019-07-11"}
[1.1.4]: https://github.com/sqldelight/sqldelight/releases/tag/1.1.4

* 신규: [Runtime] 실험적 Kotlin Flow API 제공.
* 수정: [Gradle] Kotlin/Native 1.3.40 호환성 지원.
* 수정: [Gradle] #1243 Gradle configure on demand와 함께 SQLDelight를 사용할 때의 문제 수정.
* 수정: [Gradle] #1385 증분 어노테이션 프로세싱(incremental annotation processing)과 함께 SQLDelight를 사용할 때의 문제 수정.
* 수정: [Gradle] Gradle 작업의 캐싱 허용.
* 수정: [Gradle] #1274 Kotlin DSL에서 sqldelight 확장을 사용할 수 있도록 지원.
* 수정: [Compiler] 각 쿼리마다 결정론적(deterministic) 방식으로 고유 ID 생성.
* 수정: [Compiler] 트랜잭션이 완료되었을 때만 수신 대기 중인 쿼리에 알림을 보내도록 수정.
* 수정: [JVM Driver] #1370 JdbcSqliteDriver 사용 시 DB URL을 반드시 제공하도록 강제.

## [1.1.3] - 2019-04-14 {id="113-2019-04-14"}
[1.1.3]: https://github.com/sqldelight/sqldelight/releases/tag/1.1.3

* Gradle Metadata 1.0 릴리스.

## [1.1.2] - 2019-04-14 {id="112-2019-04-14"}
[1.1.2]: https://github.com/sqldelight/sqldelight/releases/tag/1.1.2

* 신규: [Runtime] #1267 로깅 드라이버 데코레이터 추가.
* 수정: [Compiler] #1254 2^16자보다 긴 문자열 리터럴 분할.
* 수정: [Gradle] #1260 멀티플랫폼 프로젝트에서 생성된 소스가 iOS 소스로 인식되던 문제 수정.
* 수정: [IDE] #1290 CopyAsSqliteAction.kt:43의 kotlin.KotlinNullPointerException 수정.
* 수정: [Gradle] #1268 최신 버전에서 linkDebugFrameworkIos* 작업 실행이 실패하던 문제 수정.

## [1.1.1] - 2019-03-01 {id="111-2019-03-01"}
[1.1.1]: https://github.com/sqldelight/sqldelight/releases/tag/1.1.1

* 수정: [Gradle] Android 프로젝트의 모듈 의존성 컴파일 문제 수정.
* 수정: [Gradle] #1246 afterEvaluate에서 API 의존성을 설정하도록 수정.
* 수정: [Compiler] 배열 타입이 올바르게 출력되도록 수정.

## [1.1.0] - 2019-02-27 {id="110-2019-02-27"}
[1.1.0]: https://github.com/sqldelight/sqldelight/releases/tag/1.1.0

* 신규: [Gradle] #502 스키마 모듈 의존성 지정 허용.
* 개선: [Compiler] #1111 테이블 오류가 다른 오류보다 먼저 정렬되도록 개선.
* 수정: [Compiler] #1225 REAL 리터럴에 대해 올바른 타입을 반환하도록 수정.
* 수정: [Compiler] #1218 triggers를 통해 docid가 전파되도록 수정.

## [1.0.3] - 2019-01-30 {id="103-2019-01-30"}
[1.0.3]: https://github.com/sqldelight/sqldelight/releases/tag/1.0.3

* 개선: [Runtime] #1195 Native Driver/Runtime Arm32 지원.
* 개선: [Runtime] #1190 Query 타입에서 매퍼를 노출하도록 개선.

## [1.0.2] - 2019-01-26 {id="102-2019-01-26"}
[1.0.2]: https://github.com/sqldelight/sqldelight/releases/tag/1.0.2

* 수정: [Gradle Plugin] Kotlin 1.3.20으로 업데이트.
* 수정: [Runtime] 트랜잭션에서 더 이상 예외를 무시(swallow)하지 않음.

## [1.0.1] - 2019-01-21 {id="101-2019-01-21"}
[1.0.1]: https://github.com/sqldelight/sqldelight/releases/tag/1.0.1

* 개선: [Native Driver] DatabaseConfiguration에 디렉터리 이름을 전달할 수 있도록 허용.
* 개선: [Compiler] #1173 패키지가 없는 파일은 컴파일에 실패하도록 처리.
* 수정: [IDE] IDE 오류를 Square에 올바르게 보고하도록 수정.
* 수정: [IDE] #1162 동일한 패키지의 타입이 정상 작동함에도 오류로 표시되던 문제 수정.
* 수정: [IDE] #1166 테이블 이름 변경 시 NPE가 발생하던 문제 수정.
* 수정: [Compiler] #1167 UNION 및 SELECT가 포함된 복잡한 SQL 구문을 파싱할 때 예외를 발생시키던 문제 수정.

## [1.0.0] - 2019-01-08 {id="100-2019-01-08"}
[1.0.0]: https://github.com/sqldelight/sqldelight/releases/tag/1.0.0

* 신규: 생성된 코드를 전면 개편하여 이제 Kotlin으로 작성됨.
* 신규: RxJava2 확장 아티팩트 추가.
* 신규: Android Paging 확장 아티팩트 추가.
* 신규: Kotlin Multiplatform 지원.
* 신규: Android, iOS 및 JVM용 SQLite 드라이버 아티팩트 추가.
* 신규: 트랜잭션 API 추가.

## [0.7.0] - 2018-02-12 {id="070-2018-02-12"}
[0.7.0]: https://github.com/sqldelight/sqldelight/releases/tag/0.7.0

 * 신규: 지원(Support) SQLite 라이브러리만 사용하도록 생성된 코드가 업데이트되었습니다. 이제 모든 쿼리가 원시 문자열 대신 구문 객체를 생성합니다.
 * 신규: IDE에서 구문 접기(folding) 기능 지원.
 * 신규: Boolean 타입 자동 처리 지원.
 * 수정: 코드 생성에서 지원 중단된(deprecated) 마샬(marshal) 제거.
 * 수정: 'avg' SQL 함수의 타입 매핑을 REAL로 올바르게 수정.
 * 수정: 'julianday' SQL 함수를 올바르게 감지하도록 수정.

## [0.6.1] - 2017-03-22 {id="061-2017-03-22"}
[0.6.1]: https://github.com/sqldelight/sqldelight/releases/tag/0.6.1

 * 신규: 인수가 없는 Delete, Update, Insert 구문에 대해 컴파일된 구문이 생성됩니다.
 * 수정: 서브쿼리 내에서 사용된 뷰 내부의 Using 절에서 오류가 발생하지 않도록 수정.
 * 수정: 생성된 Mapper에서 중복 타입 제거.
 * 수정: 인수를 확인하는 표현식에서 서브쿼리를 사용할 수 있도록 수정.

## [0.6.0] - 2017-03-06 {id="060-2017-03-06"}
[0.6.0]: https://github.com/sqldelight/sqldelight/releases/tag/0.6.0

 * 신규: 이제 Select 쿼리가 문자열 상수 대신 `SqlDelightStatement` 팩토리로 노출됩니다.
 * 신규: 이제 쿼리 JavaDoc이 구문 및 매퍼 팩토리에 복사됩니다.
 * 신규: 뷰 이름에 대한 문자열 상수 출력.
 * 수정: 팩토리가 필요한 뷰에 대한 쿼리가 해당 팩토리를 인수로 올바르게 요구하도록 수정.
 * 수정: Insert에 전달된 인수의 수가 지정된 컬럼 수와 일치하는지 유효성 검사 수행.
 * 수정: where 절에 사용된 blob 리터럴을 올바르게 인코딩하도록 수정.
 * 이 릴리스를 사용하려면 Gradle 3.3 이상이 필요합니다.

## [0.5.1] - 2016-10-24 {id="051-2016-10-24"}
[0.5.1]: https://github.com/sqldelight/sqldelight/releases/tag/0.5.1

 * 신규: 컴파일된 구문이 추상 타입을 상속(extend)합니다.
 * 수정: 매개변수의 원시 타입(primitive types)이 nullable인 경우 박싱(boxed) 처리됩니다.
 * 수정: 바인드 인수에 필요한 모든 팩토리가 팩토리 메서드에 포함되도록 수정.
 * 수정: 이스케이프된 컬럼 이름이 올바르게 마샬링되도록 수정.

## [0.5.0] - 2016-10-19 {id="050-2016-10-19"}
[0.5.0]: https://github.com/sqldelight/sqldelight/releases/tag/0.5.0

 * 신규: Factory를 통해 타입 안전(typesafe)하게 SQLite 인수를 전달할 수 있습니다.
 * 신규: IntelliJ 플러그인이 .sq 파일 서식 지정(formatting)을 수행합니다.
 * 신규: SQLite 타임스탬프 리터럴 지원.
 * 수정: IntelliJ에서 매개변수화된 타입을 클릭하여 이동할 수 있도록 수정.
 * 수정: 이스케이프된 컬럼 이름을 Cursor에서 가져올 때 더 이상 RuntimeException이 발생하지 않도록 수정.
 * 수정: Gradle 플러그인이 예외를 출력하려다 비정상 종료되던 문제 수정.

## [0.4.4] - 2016-07-20 {id="044-2016-07-20"}
[0.4.4]: https://github.com/sqldelight/sqldelight/releases/tag/0.4.4

 * 신규: 컬럼 Java 타입으로 Short를 기본 지원.
 * 신규: 생성된 매퍼 및 팩토리 메서드에 Javadoc 포함.
 * 수정: group_concat 및 nullif 함수의 null 허용 여부를 올바르게 처리.
 * 수정: Android Studio 2.2-alpha와의 호환성 문제 수정.
 * 수정: WITH RECURSIVE 사용 시 플러그인이 비정상 종료되던 문제 수정.

## [0.4.3] - 2016-07-07 {id="043-2016-07-07"}
[0.4.3]: https://github.com/sqldelight/sqldelight/releases/tag/0.4.3

 * 신규: 컴파일 오류 발생 시 소스 파일로의 링크 제공.
 * 신규: 마우스 우클릭으로 SQLDelight 코드를 올바른 SQLite로 복사할 수 있는 기능 추가.
 * 신규: 명명된 구문(named statements)의 Javadoc이 생성된 문자열에 표시됩니다.
 * 수정: 생성된 뷰 모델에 null 허용 여부 애너테이션 포함.
 * 수정: UNION에서 생성된 코드가 가능한 모든 컬럼을 지원할 수 있도록 올바른 타입과 null 허용 여부를 갖도록 수정.
 * 수정: 생성된 코드에서 sum 및 round SQLite 함수가 올바른 타입을 갖도록 수정.
 * 수정: CAST, 내부 SELECT 관련 버그 수정.
 * 수정: CREATE TABLE 구문에서의 자동 완성 수정.
 * 수정: 패키지에서 SQLite 키워드를 사용할 수 있도록 수정.

## [0.4.2] - 2016-06-16 {id="042-2016-06-16"}
[0.4.2]: https://github.com/sqldelight/sqldelight/releases/tag/0.4.2

 * 신규: 팩토리에서 Marshal을 생성할 수 있습니다.
 * 수정: IntelliJ 플러그인이 올바른 제네릭 순서로 팩토리 메서드를 생성하도록 수정.
 * 수정: 함수 이름의 대소문자를 구분하지 않고 사용할 수 있도록 수정.

## [0.4.1] - 2016-06-14 {id="041-2016-06-14"}
[0.4.1]: https://github.com/sqldelight/sqldelight/releases/tag/0.4.1

 * 수정: IntelliJ 플러그인이 올바른 제네릭 순서로 클래스를 생성하도록 수정.
 * 수정: 컬럼 정의의 대소문자를 구분하지 않고 사용할 수 있도록 수정.

## [0.4.0] - 2016-06-14 {id="040-2016-06-14"}
[0.4.0]: https://github.com/sqldelight/sqldelight/releases/tag/0.4.0

 * 신규: 매퍼가 테이블별이 아닌 쿼리별로 생성됩니다.
 * 신규: .sq 파일에서 Java 타입을 import할 수 있습니다.
 * 신규: SQLite 함수에 대한 유효성 검사가 수행됩니다.
 * 수정: 중복 오류 메시지 제거.
 * 수정: 대문자 컬럼 이름 및 Java 키워드와 동일한 컬럼 이름에서 오류가 발생하지 않도록 수정.

## [0.3.2] - 2016-05-14 {id="032-2016-05-14"}
[0.3.2]: https://github.com/sqldelight/sqldelight/releases/tag/0.3.2

 * 신규: 뷰 및 별칭(aliases)에 대해 자동 완성 및 Find Usages가 작동합니다.
 * 수정: 컴파일 타임 검증에서 SELECT 내에 함수를 사용할 수 있도록 허용.
 * 수정: 기본값(default values)만 선언된 Insert 구문 지원.
 * 수정: SQLDelight를 사용하지 않는 프로젝트를 가져올 때 플러그인이 더 이상 비정상 종료되지 않도록 수정.

## [0.3.1] - 2016-04-27 {id="031-2016-04-27"}
[0.3.1]: https://github.com/sqldelight/sqldelight/releases/tag/0.3.1

  * 수정: 메서드 참조로 인한 Illegal Access 런타임 예외를 방지하기 위해 인터페이스 가시성을 public으로 되돌림.
  * 수정: 하위 표현식(subexpressions)이 올바르게 평가되도록 수정.

## [0.3.0] - 2016-04-26 {id="030-2016-04-26"}
[0.3.0]: https://github.com/sqldelight/sqldelight/releases/tag/0.3.0

  * 신규: 컬럼 정의 시 SQLite 타입을 사용하며, Java 타입을 지정하기 위한 추가 'AS' 제약 조건을 사용할 수 있습니다.
  * 신규: IDE에서 버그 보고서를 전송할 수 있습니다.
  * 수정: 자동 완성 기능이 올바르게 동작하도록 수정.
  * 수정: .sq 파일 편집 시 SQLDelight 모델 파일이 업데이트되도록 수정.
  * 제거됨: 연결된 데이터베이스(Attached databases)는 더 이상 지원되지 않습니다.

## [0.2.2] - 2016-03-07 {id="022-2016-03-07"}
[0.2.2]: https://github.com/sqldelight/sqldelight/releases/tag/0.2.2

 * 신규: insert, update, delete, index, trigger 구문에서 사용되는 컬럼에 대한 컴파일 타임 유효성 검사 추가.
 * 수정: 파일 이동/생성 시 IDE 플러그인이 비정상 종료되지 않도록 수정.

## [0.2.1] - 2016-03-07 {id="021-2016-03-07"}
[0.2.1]: https://github.com/sqldelight/sqldelight/releases/tag/0.2.1

 * 신규: Ctrl+`/` (OSX에서는 Cmd+`/`)를 사용하여 선택한 라인의 주석을 토글할 수 있습니다.
 * 신규: SQL 쿼리에서 사용되는 컬럼에 대한 컴파일 타임 유효성 검사 추가.
 * 수정: IDE와 Gradle 플러그인 모두에서 Windows 경로 지원.

## [0.2.0] - 2016-02-29 {id="020-2016-02-29"}
[0.2.0]: https://github.com/sqldelight/sqldelight/releases/tag/0.2.0

 * 신규: Marshal 클래스에 복사 생성자(copy constructor) 추가.
 * 신규: Kotlin 1.0 정식 버전으로 업데이트.
 * 수정: 'sqldelight' 폴더 구조 문제를 빌드가 실패하지 않는 방식으로 보고하도록 수정.
 * 수정: `table_name`이라는 이름의 컬럼 금지 (생성된 상수가 테이블 이름 상수와 충돌함).
 * 수정: `.sq` 파일의 열림 여부와 관계없이 IDE 플러그인이 모델 클래스를 즉시 생성하도록 보장.
 * 수정: IDE와 Gradle 플러그인 모두에서 Windows 경로 지원.

## [0.1.2] - 2016-02-13 {id="012-2016-02-13"}
[0.1.2]: https://github.com/sqldelight/sqldelight/releases/tag/0.1.2

 * 수정: 대부분의 프로젝트에서 Gradle 플러그인을 사용할 수 없게 만들던 코드 제거.
 * 수정: Antlr 런타임에 대한 컴파일러 의존성 누락 문제 수정.

## [0.1.1] - 2016-02-12 {id="011-2016-02-12"}
[0.1.1]: https://github.com/sqldelight/sqldelight/releases/tag/0.1.1

 * 수정: Gradle 플러그인이 자신과 동일한 버전의 런타임을 가리키도록 보장.

## [0.1.0] - 2016-02-12 {id="010-2016-02-12"}
[0.1.0]: https://github.com/sqldelight/sqldelight/releases/tag/0.1.0

최초 릴리스.