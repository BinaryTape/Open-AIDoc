# 변경 로그 (Change Log)

## 미출시 (Unreleased) {id="unreleased"}

### 추가 {id="added"}

- [SQLite 3.45 다이얼렉트] SQLite 3.45 JSONB 함수 및 연산자 지원 추가. 내장 JSON 함수와 `json_each` / `json_tree`가 `sqlite-3-45-dialect`에 직접 포함되므로 더 이상 `sqlite-json-module`이 필요하지 않습니다. 자세한 내용은 #4851 및 #5783을 참고하세요 (#6404 by @LouisLou2).

### 변경 {id="changed"}

- 아직 변경 사항이 없습니다!

### 수정 {id="fixed"}

- [런타임] SQLite가 자체적으로 트랜잭션을 롤백한 후 `cannot rollback - no transaction is active`가 발생하는 경우처럼, 트랜잭션 종료 시점이나 롤백 후 훅(post-rollback hook)에서도 실패가 일어날 때 트랜잭션 본문의 예외가 유지되도록 수정. 두 번째 예외는 억제된(suppressed) 예외로 추가되며, 이제 Android 드라이버는 `endTransaction()`에서 예외가 발생하더라도 현재 트랜잭션을 정리합니다 (#6387 by @pyricau).
- [Gradle 플러그인] `Configuration.visible` 프로퍼티가 더 이상 영향을 미치지 않도록 수정. 해당 프로퍼티는 지원 중단(deprecated)되었으며 Gradle 11에서 제거될 예정입니다 (#6394 by @griffio).
- [IntelliJ 플러그인] 조인(join) 검사(inspection)에서 거짓 양성(false positive)이 발생하던 문제 수정 (#6398 by @griffio)
- [JDBC 드라이버] 커밋/롤백 실패 시 연결(connection)이 누수되는 문제 수정 (#6401 by @tKe)
- [런타임] `TransacterImpl` 또는 `SuspendingTransacterImpl`에서 중첩된 `noEnclosing = true` 호출이 예외를 던질 때 감싸고 있는 외부 트랜잭션을 활성 상태로 유지하고, 데이터베이스를 열거나 트랜잭션을 시작할 때 예외가 발생해도 `AndroidSqliteDriver`에 오래된(stale) 현재 트랜잭션이 남아있지 않도록 수정 (#6406 by @kigawas)

## [2.4.1] - 2026-10-06 {id="241-2026-10-06"}
[2.4.1]: https://github.com/sqldelight/sqldelight/releases/tag/2.4.1

### 추가 {id="added_1"}

- [문서] Android SQLite 트랜잭션 관련 추가 문서 (#6381 by @griffio)

### 변경 {id="changed_1"}

- [Gradle 플러그인] 코드 생성 작업 전체 기간 동안 파싱된 `.sq` 파일을 메모리에 유지하여 가비지 컬렉션 후에 다시 파싱되지 않도록 변경. 대규모 프로젝트에서 코드 생성 속도를 향상시킬 수 있습니다 (#6374 by @C2H6O).
- [IntelliJ 플러그인] 이제 커스텀 Bugsnag 인스턴스 대신 JetBrains Marketplace로 크래시를 보고합니다 (#6376 by @JakeWharton).

### 수정 {id="fixed_1"}

- [IntelliJ 플러그인] IntelliJ API 사용 방식을 변경하여 플러그인 배포 위반 사항 수정 (#6366 #6368 by @griffio)
- [IntelliJ 플러그인] 처리되지 않은 오류를 트랩(trap)하여 타이핑 시의 안정성 개선 (#6355 by @griffio)

## [2.4.0] - 2026-09-17 {id="240-2026-09-17"}
[2.4.0]: https://github.com/sqldelight/sqldelight/releases/tag/2.4.0

### 추가 {id="added_2"}
- [네이티브 드라이버] `inMemoryDriver`에 `extendedConfig` 파라미터 추가 (#5539 by @GuilhE)
- [PostgreSQL 다이얼렉트] 암시적으로 정의된 시스템 컬럼(System Columns)에 대한 쿼리 지원 추가 (#5834 by @griffio)
- [PostgreSQL 다이얼렉트] 기본적인 배열 리터럴(Array literal) 지원 추가 (#5997 by @griffio)
- [PostgreSQL 다이얼렉트] 기본적인 LTREE 지원 추가 (#5880 by @yesitskev @griffio)
- [MySQL 다이얼렉트] INET 함수 지원 추가 (#5072 by @mcxinyu)
- [PostgreSQL 다이얼렉트] ALTER INDEX 지원 추가 (#6224 by @griffio)
- [SQLite 다이얼렉트] SQLite 3.44 집계 함수 DISTINCT, ORDER BY 및 FILTER 지원 추가 (#6236 by @griffio)
- [SQLite 다이얼렉트] SQLite 3.37 STRICT 테이블 지원 추가 (#6230 by @griffio)
- [Gradle 플러그인] `codegenExcludedColumns`를 사용하여 생성되는 모델에서 컬럼을 제외하는 기능 지원 추가 (#6243 by @sokolikp)
- [컴파일러] 스키마에 `allTableNames` 함수 추가 (#6245 by @edenman)
- [PostgreSQL 다이얼렉트] ANY 연산자 지원 추가 (#6253 by @griffio)
- [SQLite 다이얼렉트] SQLite 3.39 RIGHT JOIN 및 FULL JOIN 지원 추가 (#6273 by @griffio)
- [PostgreSQL 다이얼렉트] 트리거 함수 내 `RAISE` 문 및 `FOUND` 변수 지원 추가 (#6297 by @griffio)

### 변경 {id="changed_2"}
- [PostgreSQL 다이얼렉트] `arrayIntermediateType`의 가시성을 public으로 변경 (#5835 by @griffio)
- [Gradle 플러그인] 더욱 엄격한 MigrationFile 버전 관리 구현 (#5730 by @madisp)
- [Gradle 플러그인] 최소 지원 Gradle 버전을 8.2.1로 상향 (#6217 by @maxsav)
- [Gradle 플러그인] Gradle 격리된 프로젝트(isolated projects) 지원 (#6217 by @maxsav)
- [IntelliJ 플러그인] 최소 버전을 2023.3 / Android Studio Jellyfish로 상향

### 수정 {id="fixed_2"}
- [Gradle 플러그인] JDK 24+ 환경에서 컴파일러 워커의 `sun.misc.Unsafe` 지원 중단 경고 억제 (#6321)
- [컴파일러] 생성된 코드에서 Kotlin 추가 경고 억제 (#6208 by @eyupcanakman)
- [컴파일러] 그룹화되지 않은 집계 결과 집합의 다른 컬럼들을 항상 널 허용(nullable)으로 처리
- [PostgreSQL 다이얼렉트] coalesce 및 ifnull의 널 허용 여부(nullability)를 올바르게 판별
- [PostgreSQL 다이얼렉트] PostgreSQL 다이얼렉트의 IDE 연동 수정
- [PostgreSQL 다이얼렉트] PostgreSQL 다이얼렉트용 IDE 플러그인 개선 (#6209 by @griffio)
- [IntelliJ 플러그인] IDE 플러그인이 모든 다이얼렉트에 대해 코드 자동 완성을 수행할 수 있도록 수정 (#6210 by @griffio)
- [Gradle 플러그인] 데이터베이스 검증(verify database) 작업 실행 시의 순환 참조 의존성 오류 수정 (#6221 by @griffio)
- [컴파일러] 다중 행 업데이트(multirow update)에 대한 낙관적 락(optimistic lock) 수정 (#6240 by @griffio)
- [IntelliJ 플러그인] IDEA 2026.2에서 크래시를 유발하던 지원 중단 요소 수정 (#6247 by @griffio)
- [Gradle 플러그인] AGP 8.9 ~ 8.11에서 생성된 소스가 Kotlin 컴파일에 인식되지 않던 문제 수정
- [PostgreSQL 다이얼렉트] Primitive 바인드 인자를 사용하는 lower 및 upper 함수의 기본값을 TEXT로 처리하도록 수정 (#6262 by @griffio)
- [컴파일러] 어댑터를 사용하는 데이터 클래스 바인딩 및 널 허용 여부를 변경하는 마이그레이션이 포함된 INSERT 값 수정 (#6269 by @griffio)
- [컴파일러] 널 안전 연산자(IS 및 IS DISTINCT FROM)에 널 허용 바인드 인자 사용 (#6265 by @griffio)
- [Gradle 플러그인] 프로젝트 의존성에 AGP의 배포 변형(variant) 해결 방식 사용 (#6217 by @maxsav)
- [Gradle 플러그인] 빌드 간에 AGP 배포 변형 목록이 다를 때 `generateDatabaseInterface`의 빌드 캐시 미스 수정
- [Gradle 플러그인] 데이터베이스를 구성하지 않고 플러그인을 적용했을 때 IDE 동기화가 중단되던 현상 수정 (#6088)
- [PostgreSQL 다이얼렉트] 중첩된 함수 호출을 사용할 때 json 집계 함수 관련 오류 수정 (#6281 by @griffio)
- [Paging3 확장] 빈 데이터베이스에서 KeyedQueryPagingSource가 비정상 종료되던 문제 수정 (#6284 by @woods-marshes)
- [컴파일러] `COALESCE`와 같은 캡슐화 함수와 함께 mutator 문을 사용할 때 발생하던 Java 타입 어댑터 문제 수정 (#6292 by @griffio)
- [컴파일러] 모듈 이름이 대문자로 시작하는 경우 생성된 코드의 패키지 이름도 대문자로 처리되던 문제 수정 (#6316 by @griffio)
- [PostgreSQL 다이얼렉트] 날짜 데이터 타입의 대소문자를 구분하지 않도록 허용 (#6328 by @griffio)
- [PostgreSQL 다이얼렉트] `string_agg` 함수가 널을 허용하도록 수정 (#6340 by @griffio)
- [SQLite 다이얼렉트] `GROUP BY`를 사용하는 SQLite 3.44 집계 함수 수정 (#6343 by @griffio)
- [Gradle 플러그인] 구성(configuration) 시점에 데이터베이스 의존성을 해결하지 않도록 수정 (#6353 by @joshfriend)

## [2.4.0-rc2] - 2026-09-14 {id="240-rc2-2026-09-14"}
[2.4.0-rc2]: https://github.com/sqldelight/sqldelight/releases/tag/2.4.0-rc2

### 수정 {id="fixed_3"}

- [PostgreSQL 다이얼렉트] `string_agg` 함수가 널을 허용하도록 수정 (#6340 by @griffio)
- [SQLite 다이얼렉트] `GROUP BY`를 사용하는 SQLite 3.44 집계 함수 수정 (#6343 by @griffio)
- [Gradle 플러그인] 구성(configuration) 시점에 데이터베이스 의존성을 해결하지 않도록 수정 (#6353 by @joshfriend)

## [2.4.0-rc1] - 2026-09-01 {id="240-rc1-2026-09-01"}
[2.4.0-rc1]: https://github.com/sqldelight/sqldelight/releases/tag/2.4.0-rc1

### 추가 {id="added_3"}
- [네이티브 드라이버] `inMemoryDriver`에 `extendedConfig` 파라미터 추가 (#5539 by @GuilhE)
- [PostgreSQL 다이얼렉트] 암시적으로 정의된 시스템 컬럼(System Columns)에 대한 쿼리 지원 추가 (#5834 by @griffio)
- [PostgreSQL 다이얼렉트] 기본적인 배열 리터럴 지원 추가 (#5997 by @griffio)
- [PostgreSQL 다이얼렉트] 기본적인 LTREE 지원 추가 (#5880 by @yesitskev @griffio)
- [MySQL 다이얼렉트] INET 함수 지원 추가 (#5072 by @mcxinyu)
- [PostgreSQL 다이얼렉트] ALTER INDEX 지원 추가 (#6224 by @griffio)
- [SQLite 다이얼렉트] SQLite 3.44 집계 함수 DISTINCT, ORDER BY 및 FILTER 지원 추가 (#6236 by @griffio)
- [SQLite 다이얼렉트] SQLite 3.37 STRICT 테이블 지원 추가 (#6230 by @griffio)
- [Gradle 플러그인] `codegenExcludedColumns`를 사용하여 생성되는 모델에서 컬럼을 제외하는 기능 지원 추가 (#6243 by @sokolikp)
- [컴파일러] 스키마에 `allTableNames` 함수 추가 (#6245 by @edenman)
- [PostgreSQL 다이얼렉트] ANY 연산자 지원 추가 (#6253 by @griffio)
- [SQLite 다이얼렉트] SQLite 3.39 RIGHT JOIN 및 FULL JOIN 지원 추가 (#6273 by @griffio)
- [PostgreSQL 다이얼렉트] 트리거 함수 내 `RAISE` 문 및 `FOUND` 변수 지원 추가 (#6297 by @griffio)

### 변경 {id="changed_3"}
- [PostgreSQL 다이얼렉트] `arrayIntermediateType`의 가시성을 public으로 변경 (#5835 by @griffio)
- [Gradle 플러그인] 더욱 엄격한 MigrationFile 버전 관리 구현 (#5730 by @madisp)
- [Gradle 플러그인] 최소 지원 Gradle 버전을 8.2.1로 상향 (#6217 by @maxsav)
- [Gradle 플러그인] Gradle 격리된 프로젝트(isolated projects) 지원 (#6217 by @maxsav)
- [IntelliJ 플러그인] 최소 버전을 2023.3 / Android Studio Jellyfish로 상향

### 수정 {id="fixed_4"}
- [Gradle 플러그인] JDK 24+ 환경에서 컴파일러 워커의 `sun.misc.Unsafe` 지원 중단 경고 억제 (#6321)
- [컴파일러] 생성된 코드에서 Kotlin 추가 경고 억제 (#6208 by @eyupcanakman)
- [컴파일러] 그룹화되지 않은 집계 결과 집합의 다른 컬럼들을 항상 널 허용으로 처리
- [PostgreSQL 다이얼렉트] coalesce 및 ifnull의 널 허용 여부를 올바르게 판별
- [PostgreSQL 다이얼렉트] PostgreSQL 다이얼렉트의 IDE 연동 수정
- [PostgreSQL 다이얼렉트] PostgreSQL 다이얼렉트용 IDE 플러그인 개선 (#6209 by @griffio)
- [IntelliJ 플러그인] IDE 플러그인이 모든 다이얼렉트에 대해 코드 자동 완성을 수행할 수 있도록 수정 (#6210 by @griffio)
- [Gradle 플러그인] 데이터베이스 검증 작업 실행 시의 순환 참조 의존성 오류 수정 (#6221 by @griffio)
- [컴파일러] 다중 행 업데이트에 대한 낙관적 락 수정 (#6240 by @griffio)
- [IntelliJ 플러그인] IDEA 2026.2에서 크래시를 유발하던 지원 중단 요소 수정 (#6247 by @griffio)
- [Gradle 플러그인] AGP 8.9 ~ 8.11에서 생성된 소스가 Kotlin 컴파일에 인식되지 않던 문제 수정
- [PostgreSQL 다이얼렉트] Primitive 바인드 인자를 사용하는 lower 및 upper 함수의 기본값을 TEXT로 처리하도록 수정 (#6262 by @griffio)
- [컴파일러] 어댑터를 사용하는 데이터 클래스 바인딩 및 널 허용 여부를 변경하는 마이그레이션이 포함된 INSERT 값 수정 (#6269 by @griffio)
- [컴파일러] 널 안전 연산자(IS 및 IS DISTINCT FROM)에 널 허용 바인드 인자 사용 (#6265 by @griffio)
- [Gradle 플러그인] 프로젝트 의존성에 AGP의 배포 변형 해결 방식 사용 (#6217 by @maxsav)
- [Gradle 플러그인] 빌드 간에 AGP 배포 변형 목록이 다를 때 `generateDatabaseInterface`의 빌드 캐시 미스 수정
- [Gradle 플러그인] 데이터베이스를 구성하지 않고 플러그인을 적용했을 때 IDE 동기화가 중단되던 현상 수정 (#6088)
- [PostgreSQL 다이얼렉트] 중첩된 함수 호출을 사용할 때 json 집계 함수 관련 오류 수정 (#6281 by @griffio)
- [Paging3 확장] 빈 데이터베이스에서 KeyedQueryPagingSource가 비정상 종료되던 문제 수정 (#6284 by @woods-marshes)
- [컴파일러] `COALESCE`와 같은 캡슐화 함수와 함께 mutator 문을 사용할 때 발생하던 Java 타입 어댑터 문제 수정 (#6292 by @griffio)
- [컴파일러] 모듈 이름이 대문자로 시작하는 경우 생성된 코드의 패키지 이름도 대문자로 처리되던 문제 수정 (#6316 by @griffio)
- [PostgreSQL 다이얼렉트] 날짜 데이터 타입의 대소문자를 구분하지 않도록 허용 (#6328 by @griffio)

## [2.3.2] - 2026-03-16 {id="232-2026-03-16"}
[2.3.2]: https://github.com/sqldelight/sqldelight/releases/tag/2.3.2

### 추가 {id="added_4"}
- [PostgreSQL 다이얼렉트] ALTER TABLE ALTER TYPE USING 표현식 지원 개선 (#6116 by @griffio)
- [PostgreSQL 다이얼렉트] DROP COLUMN IF EXISTS 지원 추가 (#6112 by @griffio)
- [Gradle 플러그인] Select 와일드카드 확장을 끌 수 있는 `expandSelectStar` 플래그 추가 (#5813 by @griffio)
- [MySQL 다이얼렉트] 윈도우 함수(Window Functions) 지원 추가 (#6086 by @griffio)
- [Gradle 플러그인] 시작 스키마 버전이 1이 아니고 `verifyMigrations`가 true일 때 빌드가 실패하던 현상 수정 (#6017 by @neilgmiller)
- [Gradle 플러그인] `SqlDelightWorkerTask`의 설정 가능성을 높이고, Windows 환경 개발을 지원하도록 기본 구성 업데이트 (#5215 by @MSDarwish2000)
- [SQLite 다이얼렉트] FTS5 가상 테이블에서 합성 컬럼(synthesized columns) 지원 추가 (#5986 by @watbe)
- [PostgreSQL 다이얼렉트] Postgres 행 수준 보안(row level security) 지원 추가 (#6087 by @shellderp)
- [PostgreSQL 다이얼렉트] OF 테이블, NO KEY UPDATE, NO WAIT를 지원하도록 FOR UPDATE 확장 (#6104 by @shellderp)
- [PostgreSQL 다이얼렉트] Postgis Point 타입 및 관련 함수 지원 (#5602 by @vanniktech)
- [런타임] 트랜잭션의 `CoroutineContext`를 제어할 수 있는 메커니즘을 제공하는 `SuspendingTransacter.TransactionDispatcher` 추가 (#5967 by @eygraber)
- [Gradle 플러그인] Android Gradle Plugin 9.0의 신규 DSL과 완벽 호환 (#6140)
- [PostgreSQL 다이얼렉트] PostgreSQL CREATE TABLE 스토리지 파라미터 지원 (#6148 by @griffio)
- [PostgreSQL 다이얼렉트] PostgreSQL 고유 테이블 제약 조건(unique table constraint)의 널 허용 결과 컬럼 수정 (#6167 by @griffio)

### 변경 {id="changed_4"}
- [컴파일러] 컴파일러 출력 타입을 `java.lang.Void`에서 `kotlin.Nothing`으로 변경 (#6099 by @griffio)
- [컴파일러] 패키지 이름에 밑줄(underscore) 허용. 이전에는 밑줄이 제거되어 예상치 못한 동작이 발생했습니다 (#6027 by @BierDav).
- [Paging 확장] AndroidX Paging으로 전환 (#5910 by @jeffdgr8)
- [Android 드라이버] Android minSdk를 23으로 상향 (#6141)
- [Paging 확장] Paging 3.4.1로 업그레이드하고 X64 Apple 타깃 제거 (#6166)

### 수정 {id="fixed_5"}
- [IntelliJ 플러그인] VFS 새로고침 이벤트 도중 EDT에서 파일 타입 감지를 블로킹하여 IDE가 멈추던 현상 수정
- [SQLite 다이얼렉트] Json 경로 연산자 사용 시 Sqlite 3.38 컴파일 오류 발생 문제 수정 (#6070 by @griffio)
- [SQLite 다이얼렉트] 커스텀 컬럼 타입을 사용할 때 group_concat 함수에 String 타입 사용 (#6082 by @griffio)
- [Gradle 플러그인] `VerifyMigrationTask`의 성능을 개선하여 복잡한 스키마에서 멈추던 현상 방지 (#6073 by @Lightwood13)
- [IntelliJ 플러그인] 플러그인 초기화 예외 수정 및 지원 중단된 메서드 업데이트 (#6040 by @griffio)
- [Gradle 플러그인] Android Gradle Plugin 내장 Kotlin과의 호환성 수정 (#6139)

## [2.3.1] - 2025-03-12 {id="231-2025-03-12"}
[2.3.1]: https://github.com/sqldelight/sqldelight/releases/tag/2.3.1

릴리스에 실패했습니다. 2.3.2 버전을 사용하세요!

## [2.3.0] - 2025-03-12 {id="230-2025-03-12"}
[2.3.0]: https://github.com/sqldelight/sqldelight/releases/tag/2.3.0

릴리스에 실패했습니다. 2.3.2 버전을 사용하세요!

## [2.2.1] - 2025-11-13 {id="221-2025-11-13"}
[2.2.1]: https://github.com/sqldelight/sqldelight/releases/tag/2.2.1

### 추가 {id="added_5"}
- [PostgreSQL 다이얼렉트] Postgres numeric/integer/biginteger 타입 매핑 수정 (#5994 by @griffio)
- [컴파일러] CAST가 필요할 때의 컴파일러 오류 메시지에 소스 파일 위치가 포함되도록 개선 (#5979 by @griffio)
- [PostgreSQL 다이얼렉트] Postgres JSON 연산자 경로 추출 지원 추가 (#5971 by @griffio)
- [SQLite 다이얼렉트] 공통 테이블 표현식(CTE)을 사용하는 MATERIALIZED 쿼리 플래너 힌트에 대한 SQLite 3.35 지원 추가 (#5961 by @griffio)
- [PostgreSQL 다이얼렉트] 공통 테이블 표현식을 사용하는 MATERIALIZED 쿼리 플래너 힌트 지원 추가 (#5961 by @griffio)
- [PostgreSQL 다이얼렉트] Postgres JSON 집계 FILTER 지원 추가 (#5957 by @griffio)
- [PostgreSQL 다이얼렉트] Postgres Enum 지원 추가 (#5935 by @griffio)
- [PostgreSQL 다이얼렉트] Postgres 트리거 제한적 지원 추가 (#5932 by @griffio)
- [PostgreSQL 다이얼렉트] SQL 표현식을 JSON으로 파싱할 수 있는지 확인하는 조건자(predicate) 추가 (#5843 by @griffio)
- [PostgreSQL 다이얼렉트] PostgreSQL Comment On 문 제한적 지원 추가 (#5808 by @griffio)
- [MySQL 다이얼렉트] 인덱스 가시성(visibility) 옵션 지원 추가 (#5785 by @orenkislev-faire)
- [PostgreSQL 다이얼렉트] TSQUERY 데이터 타입 지원 추가 (#5779 by @griffio)
- [Gradle 플러그인] 모듈 추가 시 버전 카탈로그 지원 추가 (#5755 by @DRSchlaubi)

### 변경 {id="changed_5"}
- 이제 개발 중인 스냅샷이 https://central.sonatype.com/repository/maven-snapshots/ 의 Central Portal Snapshots 저장소에 게시됩니다.
- [컴파일러] 생성자 참조를 사용하여 기본 생성 쿼리 단순화 (#5814 by @jonapoul)

### 수정 {id="fixed_6"}
- [컴파일러] 공통 테이블 표현식을 포함하는 뷰(View) 사용 시 발생하던 스택 오버플로 수정 (#5928 by @griffio)
- [Gradle 플러그인] SqlDelight 도구 창을 열어 "New Connection"을 추가할 때 발생하던 크래시 수정 (#5906 by @griffio)
- [IntelliJ 플러그인] copy-to-sqlite 거터 액션(gutter action)에서 발생하던 스레딩 관련 크래시 방지 (#5901 by @griffio)
- [IntelliJ 플러그인] CREATE INDEX 및 CREATE VIEW 스키마 문을 사용할 때 PostgreSQL 다이얼렉트 관련 문제 수정 (#5772 by @griffio)
- [컴파일러] 컬럼 참조 시 FTS 스택 오버플로 수정 (#5896 by @griffio)
- [컴파일러] With Recursive 스택 오버플로 수정 (#5892 by @griffio)
- [컴파일러] Insert|Update|Delete Returning 문에 대한 알림(Notify) 수정 (#5851 by @griffio)
- [컴파일러] Long을 반환하는 트랜잭션 블록의 비동기 결과 타입 수정 (#5836 by @griffio)
- [컴파일러] SQL 파라미터 바인딩 복잡도를 O(n²)에서 O(n)으로 최적화 (#5898 by @chenf7)
- [SQLite 다이얼렉트] SQLite 3.18 누락된 함수 수정 (#5759 by @griffio)

## [2.2.0] - 2025-11-13 {id="220-2025-11-13"}
[2.2.0]: https://github.com/sqldelight/sqldelight/releases/tag/2.2.0

아티팩트가 일부만 배포되어 릴리스에 실패했습니다. 2.2.1 버전을 사용하세요!

## [2.1.0] - 2025-05-16 {id="210-2025-05-16"}
[2.1.0]: https://github.com/sqldelight/sqldelight/releases/tag/2.1.0

### 추가 {id="added_6"}
- [WASM 드라이버] 웹 워커 드라이버에 wasmJs 지원 추가 (#5534 by @IlyaGulya)
- [PostgreSQL 다이얼렉트] PostgreSQL 배열을 행으로 언네스트(UnNest Array to rows) 지원 (#5673 by @griffio)
- [PostgreSQL 다이얼렉트] PostgreSQL TSRANGE/TSTZRANGE 지원 (#5297 by @griffio)
- [PostgreSQL 다이얼렉트] PostgreSQL Right Full Join 지원 (#5086 by @griffio)
- [PostgreSQL 다이얼렉트] PostgreSQL 시간/날짜 타입 대상 extract 지원 (#5273 by @griffio)
- [PostgreSQL 다이얼렉트] PostgreSQL 배열 포함 연산자 지원 (#4933 by @griffio)
- [PostgreSQL 다이얼렉트] PostgreSQL 제약 조건 삭제(drop constraint) 지원 (#5288 by @griffio)
- [PostgreSQL 다이얼렉트] PostgreSQL 타입 캐스팅 지원 (#5089 by @griffio)
- [PostgreSQL 다이얼렉트] 서브쿼리에 대한 PostgreSQL lateral join 연산자 지원 (#5122 by @griffio)
- [PostgreSQL 다이얼렉트] PostgreSQL ILIKE 연산자 지원 (#5330 by @griffio)
- [PostgreSQL 다이얼렉트] PostgreSQL XML 타입 지원 (#5331 by @griffio)
- [PostgreSQL 다이얼렉트] PostgreSQL AT TIME ZONE 지원 (#5243 by @griffio)
- [PostgreSQL 다이얼렉트] PostgreSQL order by nulls 지원 (#5199 by @griffio)
- [PostgreSQL 다이얼렉트] PostgreSQL 현재 날짜/시간 함수 지원 추가 (#5226 by @drewd)
- [PostgreSQL 다이얼렉트] PostgreSQL 정규식 연산자 지원 (#5137 by @griffio)
- [PostgreSQL 다이얼렉트] BRIN, GIST 인덱스 추가 (#5059 by @griffio)
- [MySQL 다이얼렉트] MySQL 다이얼렉트의 RENAME INDEX 지원 (#5212 by @orenkislev-faire)
- [JSON 확장] json 테이블 함수에 별칭(alias) 추가 (#5372 by @griffio)

### 변경 {id="changed_6"}
- [컴파일러] 단순 mutator에 대해 생성된 쿼리 파일이 영향받은 행 수를 반환하도록 변경 (#4578 by @MariusVolkhart)
- [네이티브 드라이버] DELETE, INSERT, UPDATE 문에 대해 readonly 플래그를 변경하도록 NativeSqlDatabase.kt 업데이트 (#5680 by @griffio)
- [PostgreSQL 다이얼렉트] PgInterval을 String으로 변경 (#5403 by @griffio)
- [PostgreSQL 다이얼렉트] SqlDelight 모듈이 PostgreSQL 확장을 구현할 수 있도록 지원 (#5677 by @griffio)

### 수정 {id="fixed_7"}
- [컴파일러] 결과가 있는 그룹 문 실행 시 쿼리 알림(notify)이 트리거되도록 수정 (#5006 by @vitorhugods)
- [컴파일러] SqlDelightModule 타입 리졸버 수정 (#5625 by @griffio)
- [컴파일러] 이스케이프된 컬럼 객체 삽입 관련 5501 문제 수정 (#5503 by @griffio)
- [컴파일러] 올바른 라인 및 문자 위치를 가진 클릭 가능한 경로 링크가 표시되도록 컴파일러 오류 메시지 개선 (#5604 by @vanniktech)
- [컴파일러] 5298 문제 수정: 키워드를 테이블 이름으로 사용할 수 있도록 허용
- [컴파일러] 명명된 실행(named executes) 수정 및 테스트 추가
- [컴파일러] 초기화 문을 정렬할 때 외래 키(foreign key) 테이블 제약 조건을 고려하도록 수정 (#5325 by @TheMrMilchmann)
- [컴파일러] 탭 문자가 포함되어 있을 때 오류 밑줄이 올바르게 정렬되도록 수정 (#5224 by @drewd)
- [JDBC 드라이버] 트랜잭션 종료 시 connectionManager의 메모리 누수 수정
- [JDBC 드라이버] 문서에 언급된 대로 트랜잭션 내에서 SQLite 마이그레이션 실행 (#5218 by @morki)
- [JDBC 드라이버] 트랜잭션 커밋 / 롤백 후 연결 누수 현상 수정 (#5205 by @morki)
- [Gradle 플러그인] `GenerateSchemaTask` 전에 `DriverInitializer` 실행 (#5562 by @nwagu)
- [런타임] 실제 드라이버가 비동기(Async)일 때 LogSqliteDriver에서 발생하던 크래시 수정 (#5723 by @edenman)
- [런타임] StringBuilder 용량(capacity) 수정 (#5192 by @janbina)
- [PostgreSQL 다이얼렉트] PostgreSQL create or replace view 지원 (#5407 by @griffio)
- [PostgreSQL 다이얼렉트] PostgreSQL to_json 지원 (#5606 by @griffio)
- [PostgreSQL 다이얼렉트] PostgreSQL 숫자(numeric) 리졸버 수정 (#5399 by @griffio)
- [PostgreSQL 다이얼렉트] SQLite 윈도우 함수 지원 (#2799 by @griffio)
- [PostgreSQL 다이얼렉트] PostgreSQL SELECT DISTINCT ON 지원 (#5345 by @griffio)
- [PostgreSQL 다이얼렉트] alter table add column if not exists 지원 (#5309 by @griffio)
- [PostgreSQL 다이얼렉트] PostgreSQL 비동기 바인드 파라미터 지원 (#5313 by @griffio)
- [PostgreSQL 다이얼렉트] PostgreSQL 불리언 리터럴 지원 (#5262 by @griffio)
- [PostgreSQL 다이얼렉트] PostgreSQL 윈도우 함수 지원 (#5155 by @griffio)
- [PostgreSQL 다이얼렉트] PostgreSQL isNull, isNotNull 타입 지원 (#5173 by @griffio)
- [PostgreSQL 다이얼렉트] PostgreSQL select distinct 지원 (#5172 by @griffio)
- [Paging 확장] 페이징 새로고침 시 초기 로드 오류 수정 (#5615 by @evant)
- [Paging 확장] macOS 네이티브 타깃 추가 (#5324 by @vitorhugods)
- [IntelliJ 플러그인] K2 지원

## [2.0.2] - 2024-04-05 {id="202-2024-04-05"}
[2.0.2]: https://github.com/sqldelight/sqldelight/releases/tag/2.0.2

### 추가 {id="added_7"}
- [PostgreSQL 다이얼렉트] PostgreSQL STRING_AGG 함수 추가 (#4950 by @anddani)
- [PostgreSQL 다이얼렉트] pg 다이얼렉트에 SET 문 추가 (#4927 by @de-luca)
- [PostgreSQL 다이얼렉트] PostgreSQL alter column sequence 파라미터 추가 (#4916 by @griffio)
- [PostgreSQL 다이얼렉트] insert 문에 대한 postgresql alter column default 지원 추가 (#4912 by @griffio)
- [PostgreSQL 다이얼렉트] PostgreSQL alter sequence 및 drop sequence 추가 (#4920 by @griffio)
- [PostgreSQL 다이얼렉트] Postgres 정규식 함수 정의 추가 (#5025 by @MariusVolkhart)
- [PostgreSQL 다이얼렉트] GIN 문법 추가 (#5027 by @griffio)

### 변경 {id="changed_7"}
- [IDE 플러그인] 최소 버전을 2023.1 / Android Studio Iguana로 상향
- [컴파일러] `encapsulatingType`에서 타입의 널 허용 여부를 재정의할 수 있도록 허용 (#4882 by @eygraber)
- [컴파일러] SELECT *에 대해 컬럼 이름을 인라인 처리
- [Gradle 플러그인] processIsolation으로 전환 (#5068 by @nwagu)
- [Android 런타임] Android minSDK를 21로 상향 (#5094 by @hfhbd)
- [드라이버] 다이얼렉트 개발자를 위해 더 많은 JDBC/R2DBC 문 메서드 노출 (#5098 by @hfhbd)

### 수정 {id="fixed_8"}
- [PostgreSQL 다이얼렉트] postgresql alter table alter column 수정 (#4868 by @griffio)
- [PostgreSQL 다이얼렉트] 테이블 모델에 대한 누락된 임포트 문제(4448) 수정 (#4885 by @griffio)
- [PostgreSQL 다이얼렉트] postgresql 기본 제약 조건 함수 관련 4932 문제 수정 (#4934 by @griffio)
- [PostgreSQL 다이얼렉트] 마이그레이션 중 alter table rename column 시 발생하는 클래스 캐스팅 오류(4879) 수정 (#4880 by @griffio)
- [PostgreSQL 다이얼렉트] PostgreSQL create extension 관련 4474 문제 수정 (#4541 by @griffio)
- [PostgreSQL 다이얼렉트] PostgreSQL add Primary Key 널 불허(not nullable) 타입 관련 5018 문제 수정 (#5020 by @griffio)
- [PostgreSQL 다이얼렉트] 집계 표현식 관련 4703 문제 수정 (#5071 by @griffio)
- [PostgreSQL 다이얼렉트] PostgreSQL json 관련 5028 문제 수정 (#5030 by @griffio)
- [PostgreSQL 다이얼렉트] PostgreSQL json 연산자 관련 5040 문제 수정 (#5041 by @griffio)
- [PostgreSQL 다이얼렉트] 5040의 json 연산자 바인딩 문제 수정 (#5100 by @griffio)
- [PostgreSQL 다이얼렉트] tsvector 관련 5082 문제 수정 (#5104 by @griffio)
- [PostgreSQL 다이얼렉트] PostgreSQL UPDATE FROM 문의 컬럼 인접성 관련 5032 문제 수정 (#5035 by @griffio)
- [SQLite 다이얼렉트] sqlite alter table rename column 관련 4897 문제 수정 (#4899 by @griffio)
- [IDE 플러그인] 오류 핸들러 크래시 수정 (#4988 by @aperfilyev)
- [IDE 플러그인] IDEA 2023.3에서 BugSnag 초기화에 실패하던 문제 수정 (by @aperfilyev)
- [IDE 플러그인] 플러그인을 통해 IntelliJ에서 .sq 파일을 열 때 발생하던 PluginException 수정 (by @aperfilyev)
- [IDE 플러그인] Kotlin 라이브러리가 이미 플러그인 의존성으로 포함되어 있으므로 intellij 플러그인 내에 중복 번들링하지 않도록 수정 (#5126)
- [IDE 플러그인] stream 대신 extensions 배열 사용 (#5127)

## [2.0.1] - 2023-12-01 {id="201-2023-12-01"}
[2.0.1]: https://github.com/sqldelight/sqldelight/releases/tag/2.0.1

### 추가 {id="added_8"}
- [컴파일러] SELECT 수행 시 다중 컬럼 표현식(multi-column-expr) 지원 추가 (#4453 by @Adriel-M)
- [PostgreSQL 다이얼렉트] PostgreSQL CREATE INDEX CONCURRENTLY 지원 추가 (#4531 by @griffio)
- [PostgreSQL 다이얼렉트] PostgreSQL CTE 보조 문(auxiliary statements)이 서로를 참조할 수 있도록 허용 (#4493 by @griffio)
- [PostgreSQL 다이얼렉트] binary expr 및 sum에 대한 PostgreSQL 타입 지원 추가 (#4539 by @Adriel-M)
- [PostgreSQL 다이얼렉트] PostgreSQL SELECT DISTINCT ON 문법 지원 추가 (#4584 by @griffio)
- [PostgreSQL 다이얼렉트] SELECT 문 내 PostgreSQL JSON 함수 지원 추가 (#4590 by @MariusVolkhart)
- [PostgreSQL 다이얼렉트] generate_series PostgreSQL 함수 추가 (#4717 by @griffio)
- [PostgreSQL 다이얼렉트] Postgres 문자열 함수 정의 추가 (#4752 by @MariusVolkhart)
- [PostgreSQL 다이얼렉트] min 및 max 집계 함수에 DATE PostgreSQL 타입 추가 (#4816 by @anddani)
- [PostgreSQL 다이얼렉트] SqlBinaryExpr에 PostgreSQL 시간/날짜 타입 추가 (#4657 by @griffio)
- [PostgreSQL 다이얼렉트] postgres 다이얼렉트에 TRUNCATE 추가 (#4817 by @de-luca)
- [SQLite 3.35 다이얼렉트] 순서대로 평가되는 다중 ON CONFLICT 절 허용 (#4551 by @griffio)
- [JDBC 드라이버] 더 쾌적한 SQL 편집을 위해 Language 어노테이션 추가 (#4602 by @MariusVolkhart)
- [네이티브 드라이버] linuxArm64 지원 추가 (#4792 by @hfhbd)
- [Android 드라이버] AndroidSqliteDriver에 `windowSizeBytes` 파라미터 추가 (#4804 by @BoD)
- [Paging3 확장] OffsetQueryPagingSource에 `initialOffset` 추가 (#4802 by @MohamadJaara)

### 변경 {id="changed_8"}
- [컴파일러] 적절한 위치에서 Kotlin 타입을 우선 사용하도록 변경 (#4517 by @eygraber)
- [컴파일러] 값 타입 삽입 시 항상 컬럼 이름을 포함하도록 변경 (#4864)
- [PostgreSQL 다이얼렉트] PostgreSQL 다이얼렉트에서 실험적(experimental) 상태 제거 (#4443 by @hfhbd)
- [PostgreSQL 다이얼렉트] PostgreSQL 타입 관련 문서 업데이트 (#4569 by @MariusVolkhart)
- [R2DBC 드라이버] PostgreSQL의 정수형 데이터 타입 처리 성능 최적화 (#4588 by @MariusVolkhart)

### 제거 {id="removed"}
- [SQLite JavaScript 드라이버] sqljs-driver 제거 (#4613, #4670 by @dellisd)

### 수정 {id="fixed_9"}
- [컴파일러] 반환값이 있고 파라미터가 없는 그룹화된 문의 컴파일 오류 수정 (#4699 by @griffio)
- [컴파일러] SqlBinaryExpr와의 인자 바인딩 수정 (#4604 by @griffio)
- [IDE 플러그인] 설정된 경우 IDEA 프로젝트 JDK 사용 (#4689 by @griffio)
- [IDE 플러그인] IDEA 2023.2 이상에서 발생하던 "Unknown element type: TYPE_NAME" 오류 수정 (#4727)
- [IDE 플러그인] 2023.2 버전과의 일부 호환성 문제 수정
- [Gradle 플러그인] verifyMigrationTask Gradle 작업 문서 수정 (#4713 by @joshfriend)
- [Gradle 플러그인] 데이터베이스를 검증하기 전에 먼저 데이터베이스를 생성하도록 안내하는 Gradle 작업 출력 메시지 추가 (#4684 by @jingwei99)
- [PostgreSQL 다이얼렉트] PostgreSQL 컬럼의 이름을 여러 번 변경할 때 발생하던 문제 수정 (#4566 by @griffio)
- [PostgreSQL 다이얼렉트] postgresql alter column 널 허용 여부 관련 4714 문제 수정 (#4831 by @griffio)
- [PostgreSQL 다이얼렉트] alter table alter column 관련 4837 문제 수정 (#4846 by @griffio)
- [PostgreSQL 다이얼렉트] PostgreSQL 시퀀스 관련 4501 문제 수정 (#4528 by @griffio)
- [SQLite 다이얼렉트] 컬럼 표현식에서 JSON 이항 연산자를 사용할 수 있도록 허용 (#4776 by @eygraber)
- [SQLite 다이얼렉트] 동일한 이름의 여러 컬럼이 발견되었을 때 Update From에서 거짓 양성이 발생하던 문제 수정 (#4777 by @eygraber)
- [네이티브 드라이버] 이름을 지정한 인메모리(in-memory) 데이터베이스 지원 (#4662 by @05nelsonm)
- [네이티브 드라이버] 쿼리 리스너 컬렉션에 대한 스레드 안전성 보장 (#4567 by @kpgalligan)
- [JDBC 드라이버] ConnectionManager의 연결 누수 수정 (#4589 by @MariusVolkhart)
- [JDBC 드라이버] ConnectionManager 타입을 선택할 때 JdbcSqliteDriver URL 파싱 수정 (#4656 by @05nelsonm)

## [2.0.0] - 2023-07-26 {id="200-2023-07-26"}
[2.0.0]: https://github.com/sqldelight/sqldelight/releases/tag/2.0.0

### 추가 {id="added_9"}
- [MySQL 다이얼렉트] IF 표현식에서 timestamp/bigint 지원 (#4329 by @shellderp)
- [MySQL 다이얼렉트] now 지원 추가 (#4431 by @hfhbd)
- [웹 드라이버] NPM 패키지 배포 활성화 (#4364)
- [IDE 플러그인] Gradle tooling 연결 실패 시 사용자가 스택 트레이스를 볼 수 있도록 지원 (#4383)

### 변경 {id="changed_9"}
- [SQLite 드라이버] JdbcSqliteDriver의 스키마 마이그레이션 사용 단순화 (#3737 by @morki)
- [R2DBC 드라이버] 진정한 비동기 R2DBC 커서 지원 (#4387 by @hfhbd)

### 수정 {id="fixed_10"}
- [IDE 플러그인] 필요할 때까지 데이터베이스 프로젝트 서비스를 인스턴스화하지 않도록 수정 (#4382)
- [IDE 플러그인] 사용처 찾기(find usages) 도중 프로세스 취소 처리 (#4340)
- [IDE 플러그인] IDE의 비동기 코드 생성 수정 (#4406)
- [IDE 플러그인] 패키지 구조 조립 작업을 일회성 계산 및 EDT 외부에서 수행되도록 이동 (#4417)
- [IDE 플러그인] 2023.2에서 Kotlin 타입 해결을 위해 올바른 스텁 인덱스 키 사용 (#4416)
- [IDE 플러그인] 검색을 수행하기 전에 인덱스가 준비될 때까지 대기 (#4419)
- [IDE 플러그인] 인덱스를 사용할 수 없는 경우 이동(goto) 동작을 수행하지 않음 (#4420)
- [컴파일러] 그룹화된 문의 결과 표현식 수정 (#4378)
- [컴파일러] 가상 테이블을 인터페이스 타입으로 사용하지 않도록 수정 (#4427 by @hfhbd)

## [2.0.0-rc02] - 2023-06-27 {id="200-rc02-2023-06-27"}
[2.0.0-rc02]: https://github.com/sqldelight/sqldelight/releases/tag/2.0.0-rc02

### 추가 {id="added_10"}
- [MySQL 다이얼렉트] 소문자 날짜 타입 및 날짜 타입에 대한 min, max 지원 (#4243 by @shellderp)
- [MySQL 다이얼렉트] binary expr 및 sum에 대한 mysql 타입 지원 (#4254 by @shellderp)
- [MySQL 다이얼렉트] 표시 너비(display width)가 없는 부호 없는 정수(unsigned ints) 지원 (#4306 by @shellderp)
- [MySQL 다이얼렉트] LOCK IN SHARED MODE 지원
- [PostgreSQL 다이얼렉트] min max에 boolean 및 Timestamp 추가 (#4245 by @griffio)
- [PostgreSQL 다이얼렉트] 윈도우 함수 지원 추가 (#4283 by @hfhbd)
- [런타임] 런타임에 linuxArm64, androidNative, watchosDeviceArm 타깃 추가 (#4258 by @hfhbd)
- [Paging 확장] 페이징 확장에 linux 및 mingw x64 타깃 추가 (#4280 by @chippman)

### 변경 {id="changed_10"}
- [Gradle 플러그인] Android API 34에 대한 자동 다이얼렉트 지원 추가 (#4251)
- [Paging 확장] QueryPagingSource에서 SuspendingTransacter 지원 추가 (#4292 by @daio)
- [런타임] addListener API 개선 (#4244 by @hfhbd)
- [런타임] 마이그레이션 버전으로 Long 사용 (#4297 by @hfhbd)

### 수정 {id="fixed_11"}
- [Gradle 플러그인] 생성된 소스에 대해 안정적인 출력 경로 사용 (#4269 by @joshfriend)
- [Gradle 플러그인] Gradle 동작 미세 조정 (#4222 by @3flex)

## [2.0.0-rc01] - 2023-05-29 {id="200-rc01-2023-05-29"}
[2.0.0-rc01]: https://github.com/sqldelight/sqldelight/releases/tag/2.0.0-rc01

### 추가 {id="added_11"}
- [Paging] 페이징 확장에 js browser 타깃 추가 (#3843 by @sproctor)
- [Paging] androidx-paging3 확장에 iosSimulatorArm64 타깃 추가 (#4117)
- [PostgreSQL 다이얼렉트] `gen_random_uuid()` 지원 및 테스트 추가 (#3855 by @davidwheeler123)
- [PostgreSQL 다이얼렉트] Alter table add constraint 지원 (#4116 by @griffio)
- [PostgreSQL 다이얼렉트] Alter table add constraint check 지원 (#4120 by @griffio)
- [PostgreSQL 다이얼렉트] 문자열 길이 함수 지원 추가 (#4121 by @griffio)
- [PostgreSQL 다이얼렉트] 컬럼 기본값 interval 지원 추가 (#4142 by @griffio)
- [PostgreSQL 다이얼렉트] interval 컬럼 결과 지원 추가 (#4152 by @griffio)
- [PostgreSQL 다이얼렉트] Alter Column 지원 추가 (#4165 by @griffio)
- [PostgreSQL 다이얼렉트] `date_part` 추가 (#4198 by @hfhbd)
- [MySQL 다이얼렉트] SQL 문자열 길이 함수 추가 (#4134 by @griffio)
- [IDE 플러그인] sqldelight 디렉터리 제안 추가 (#3976 by @aperfilyev)
- [IDE 플러그인] 프로젝트 트리에서 중간 패키지 압축 표시 (#3992 by @aperfilyev)
- [IDE 플러그인] join 절 완성 기능 추가 (#4086 by @aperfilyev)
- [IDE 플러그인] 뷰 생성 인텐션(intention) 및 라이브 템플릿 추가 (#4074 by @aperfilyev)
- [IDE 플러그인] DELETE 또는 UPDATE 내 WHERE 절 누락에 대한 경고 표시 (#4058 by @aperfilyev)
- [Gradle 플러그인] 타입 안전한 프로젝트 접근자(typesafe project accessors) 활성화 (#4005 by @hfhbd)

### 변경 {id="changed_11"}
- [Gradle 플러그인] ServiceLoader 메커니즘을 통해 VerifyMigrationTask용 DriverInitializer를 등록할 수 있도록 허용 (#3986 by @C2H6O)
- [Gradle 플러그인] 명시적인 컴파일러 환경(compiler env) 생성 (#4079 by @hfhbd)
- [JS 드라이버] 웹 워커 드라이버를 별도의 아티팩트로 분리
- [JS 드라이버] `JsWorkerSqlCursor`를 외부에 노출하지 않도록 변경 (#3874 by @hfhbd)
- [JS 드라이버] sqljs 드라이버 게시 비활성화 (#4108)
- [런타임] 동기식 드라이버에는 동기식 스키마 초기화 프로그램이 필요하도록 강제 (#4013)
- [런타임] 커서에 대한 비동기 지원 개선 (#4102)
- [런타임] 지원 중단된 타깃 제거 (#4149 by @hfhbd)
- [런타임] 기존 구형 메모리 모델(old MM) 지원 제거 (#4148 by @hfhbd)

### 수정 {id="fixed_12"}
- [R2DBC 드라이버] 드라이버 종료 대기(Await closing the driver) (#4139 by @hfhbd)
- [컴파일러] database `create(SqlDriver)`에 마이그레이션의 PRAGMA 포함 (#3845 by @MariusVolkhart)
- [컴파일러] RETURNING 절에 대한 코드 생성 수정 (#3872 by @MariusVolkhart)
- [컴파일러] 가상 테이블에 대한 타입을 생성하지 않도록 수정 (#4015)
- [Gradle 플러그인] 사소한 사용 편의성 개선 (#3930 by @zacsweers)
- [IDE 플러그인] 해결되지 않는 Kotlin 타입 문제 수정 (#3924 by @aperfilyev)
- [IDE 플러그인] 와일드카드 확장 인텐션이 한정자(qualifier)와 함께 동작하도록 수정 (#3979 by @aperfilyev)
- [IDE 플러그인] JAVA_HOME이 누락된 경우 사용 가능한 JDK 사용 (#3925 by @aperfilyev)
- [IDE 플러그인] 패키지 이름에 대한 사용처 찾기 수정 (#4010)
- [IDE 플러그인] 유효하지 않은 요소에 대해 자동 임포트를 표시하지 않도록 수정 (#4008)
- [IDE 플러그인] 다이얼렉트가 누락된 경우 해석을 수행하지 않음 (#4009)
- [IDE 플러그인] 무효화된 상태에서는 IDE의 컴파일러 실행을 무시 (#4016)
- [IDE 플러그인] IntelliJ 2023.1 지원 추가 (#4037 by @madisp)
- [IDE 플러그인] 컬럼 이름 변경 시 명명된 인자 사용처도 함께 이름 변경 (#4027 by @aperfilyev)
- [IDE 플러그인] 마이그레이션 추가 팝업 수정 (#4105 by @aperfilyev)
- [IDE 플러그인] 마이그레이션 파일에서 SchemaNeedsMigrationInspection 비활성화 (#4106 by @aperfilyev)
- [IDE 플러그인] 마이그레이션 생성 시 타입 이름 대신 SQL 컬럼 이름 사용 (#4112 by @aperfilyev)

## [2.0.0-alpha05] - 2023-01-20 {id="200-alpha05-2023-01-20"}
[2.0.0-alpha05]: https://github.com/sqldelight/sqldelight/releases/tag/2.0.0-alpha05

### 추가 {id="added_12"}
- [Paging] 멀티플랫폼 페이징 확장 추가 (by @jeffdgr8)
- [런타임] Listener 인터페이스에 `fun` 제어자 추가
- [SQLite 다이얼렉트] SQLite 3.33 지원(UPDATE FROM) 추가 (by @eygraber)
- [PostgreSQL 다이얼렉트] UPDATE FROM 지원 (by @eygraber)

### 변경 {id="changed_12"}
- [RDBC 드라이버] 커넥션 노출 (by @hfhbd)
- [런타임] 마이그레이션 콜백을 메인 `migrate` 함수로 이동
- [Gradle 플러그인] 다운스트림 프로젝트로부터 Configuration 숨김 처리
- [Gradle 플러그인] IntelliJ 라이브러리만 셰이딩(shade) 처리 (by @hfhbd)
- [Gradle 플러그인] Kotlin 1.8.0-Beta 지원 및 멀티 버전 Kotlin 테스트 추가 (by @hfhbd)

### 수정 {id="fixed_13"}
- [RDBC 드라이버] 대신 `javaObjectType` 사용 (by @hfhbd)
- [RDBC 드라이버] `bindStatement` 내 기본형(primitive) 널 값 수정 (by @hfhbd)
- [RDBC 드라이버] R2DBC 1.0 지원 (by @hfhbd)
- [PostgreSQL 다이얼렉트] 타입 파라미터가 없는 Array 관련 오류 수정 (by @hfhbd)
- [IDE 플러그인] IntelliJ 버전을 221.6008.13으로 상향 (by @hfhbd)
- [컴파일러] 순수 뷰(pure view)로부터 재귀 원본 테이블 해결 (by @hfhbd)
- [컴파일러] 테이블 외래 키 절의 값 클래스(value class) 사용 (by @hfhbd)
- [컴파일러] 괄호 없는 바인드 표현식을 지원하도록 SelectQueryGenerator 수정 (by @bellatoris)
- [컴파일러] 트랜잭션 사용 시 `${name}Indexes` 변수가 중복 생성되던 현상 수정 (by @sachera)

## [1.5.5] - 2023-01-20 {id="155-2023-01-20"}
[1.5.5]: https://github.com/sqldelight/sqldelight/releases/tag/1.5.5

Kotlin 1.8 및 IntelliJ 2021+ 호환성 릴리스이며, JDK 17을 지원합니다.

## [1.5.4] - 2022-10-06 {id="154-2022-10-06"}
[1.5.4]: https://github.com/sqldelight/sqldelight/releases/tag/1.5.4

Kotlin 1.7.20 및 AGP 7.3.0 호환성 업데이트입니다.

## [2.0.0-alpha04] - 2022-10-03 {id="200-alpha04-2022-10-03"}
[2.0.0-alpha04]: https://github.com/sqldelight/sqldelight/releases/tag/2.0.0-alpha04

### 주요 변경 사항 (Breaking Changes) {id="breaking-changes"}

- Paging 3 확장 API가 개수(count)에 정수(int) 타입만 허용하도록 변경되었습니다.
- coroutines 확장에서 디스패처가 기본값 대신 필수로 전달되도록 변경되었습니다.
- Dialect 및 Driver 클래스가 final로 변경되었으므로 위임(delegation)을 사용해야 합니다.

### 추가 {id="added_13"}
- [HSQL 다이얼렉트] Insert 시 생성된 컬럼에 DEFAULT 사용 지원 (#3372 by @hfhbd)
- [PostgreSQL 다이얼렉트] INSERT 시 생성된 컬럼에 DEFAULT 사용 지원 (#3373 by @hfhbd)
- [PostgreSQL 다이얼렉트] NOW() 지원 추가 (#3403 by @hfhbd)
- [PostgreSQL 다이얼렉트] NOT 연산자 추가 (#3504 by @hfhbd)
- [Paging] `*QueryPagingSource`에 CoroutineContext를 전달할 수 있도록 허용 (#3384)
- [Gradle 플러그인] 다이얼렉트에 대한 향상된 버전 카탈로그 지원 추가 (#3435)
- [네이티브 드라이버] NativeSqliteDriver의 DatabaseConfiguration 생성에 후킹할 수 있는 콜백 추가 (#3512 by @svenjacobs)

### 변경 {id="changed_13"}
- [Paging] KeyedQueryPagingSource 기반의 QueryPagingSource 함수에 기본 디스패처 추가 (#3385)
- [Paging] OffsetQueryPagingSource가 Int와만 작동하도록 변경 (#3386)
- [비동기 런타임] `await*`를 상위 클래스인 ExecutableQuery로 이동 (#3524 by @hfhbd)
- [코루틴 확장] Flow 확장의 기본 파라미터 제거 (#3489)

### 수정 {id="fixed_14"}
- [Gradle 플러그인] Kotlin 1.7.20으로 업데이트 (#3542 by @zacsweers)
- [R2DBC 드라이버] 항상 값을 보내지는 않는 R2DBC의 변경 사항 반영 (#3525 by @hfhbd)
- [HSQL 다이얼렉트] Hsql 사용 시 sqlite VerifyMigrationTask가 실패하던 문제 수정 (#3380 by @hfhbd)
- [Gradle 플러그인] 태스크가 지연(lazy) 구성 API를 사용하도록 전환 (by @3flex)
- [Gradle 플러그인] Kotlin 1.7.20의 NPE 방지 (#3398 by @ZacSweers)
- [Gradle 플러그인] 마이그레이션 압축(squash migrations) 작업 설명 수정 (#3449)
- [IDE 플러그인] 최신 Kotlin 플러그인에서 발생하던 NoSuchFieldError 수정 (#3422 by @madisp)
- [IDE 플러그인] UnusedQueryInspection의 ArrayIndexOutOfBoundsException 오류 수정 (#3427 by @vanniktech)
- [IDE 플러그인] 이전 Kotlin 플러그인 참조에 리플렉션 사용
- [컴파일러] 확장 함수가 포함된 커스텀 다이얼렉트가 임포트를 생성하지 않도록 수정 (#3338 by @hfhbd)
- [컴파일러] `CodeBlock.of("${CodeBlock.toString()}")` 이스케이프 수정 (#3340 by @hfhbd)
- [컴파일러] 마이그레이션에서 비동기 실행 문 대기(await) (#3352)
- [컴파일러] AS 수정 (#3370 by @hfhbd)
- [컴파일러] `getObject` 메서드가 실제 타입을 자동으로 채우도록 지원 (#3401 by @robxyy)
- [컴파일러] 비동기 그룹화된 returning 문의 코드 생성 수정 (#3411)
- [컴파일러] 바인드 파라미터의 Kotlin 타입을 가능하면 추론하고, 불가능하면 더 명확한 오류 메시지와 함께 실패하도록 개선 (#3413 by @hfhbd)
- [컴파일러] ABS("foo")를 허용하지 않도록 수정 (#3430 by @hfhbd)
- [컴파일러] 다른 파라미터로부터 Kotlin 타입 추론 지원 (#3431 by @hfhbd)
- [컴파일러] 항상 데이터베이스 구현을 생성하도록 수정 (#3540 by @hfhbd)
- [컴파일러] javaDoc 제약을 완화하고 커스텀 매퍼 함수에도 추가 (#3554 by @hfhbd)
- [컴파일러] 바인딩에서 DEFAULT 수정 (by @hfhbd)
- [Paging] Paging 3 수정 (#3396)
- [Paging] Long을 사용한 OffsetQueryPagingSource 생성 허용 (#3409)
- [Paging] Dispatchers.Main을 정적으로 교체하지 않도록 수정 (#3428)

## [2.0.0-alpha03] - 2022-06-17 {id="200-alpha03-2022-06-17"}
[2.0.0-alpha03]: https://github.com/sqldelight/sqldelight/releases/tag/2.0.0-alpha03

### 주요 변경 사항 (Breaking Changes) {id="breaking-changes_1"}

- 다이얼렉트가 실제 Gradle 의존성처럼 참조됩니다.
```groovy
sqldelight {
  MyDatabase {
    dialect("app.cash.sqldelight:postgres-dialect:2.0.0-alpha03")
  }
}
```
- 드라이버가 항상 제공되는 `AfterVersion`을 사용하도록 `AfterVersionWithDriver` 타입이 제거되었습니다.
- `Schema` 타입이 더 이상 `SqlDriver`의 하위 타입이 아닙니다.
- `PreparedStatement` API가 이제 0부터 시작하는(zero-based) 인덱스로 호출됩니다.

### 추가 {id="added_14"}
- [IDE 플러그인] 실행 중인 데이터베이스에 대해 SQLite, MySQL, PostgreSQL 명령을 실행하는 기능 지원 (#2718 by @aperfilyev)
- [IDE 플러그인] Android Studio DB inspector 지원 추가 (#3107 by @aperfilyev)
- [런타임] 비동기 드라이버 지원 추가 (#3168 by @dellisd)
- [네이티브 드라이버] 새로운 Kotlin/Native 메모리 모델 지원 (#3177 by @kpgalligan)
- [JS 드라이버] SqlJs 워커용 드라이버 추가 (#3203 by @dellisd)
- [Gradle 플러그인] SQLDelight 작업에 대한 클래스패스 노출
- [Gradle 플러그인] 마이그레이션 압축(squashing)용 Gradle 작업 추가
- [Gradle 플러그인] 마이그레이션 검사 중 스키마 정의를 무시할 수 있는 플래그 추가
- [MySQL 다이얼렉트] FOR SHARE 및 FOR UPDATE 지원 (#3098)
- [MySQL 다이얼렉트] MySQL 인덱스 힌트 지원 (#3099)
- [PostgreSQL 다이얼렉트] `date_trunc` 추가 (#3295 by @hfhbd)
- [JSON 확장] JSON 테이블 함수 지원 (#3090)

### 변경 {id="changed_14"}
- [런타임] 드라이버가 없는 `AfterVersion` 타입 제거 (#3091)
- [런타임] Schema 타입을 최상위로 이동
- [런타임] 서드파티 구현을 지원하기 위해 다이얼렉트 및 리졸버 개방(open) (#3232 by @hfhbd)
- [컴파일러] 실패 보고서에 컴파일에 사용된 다이얼렉트 정보 포함 (#3086)
- [컴파일러] 사용되지 않는 어댑터 건너뛰기 (#3162 by @eygraber)
- [컴파일러] PrepareStatement에서 0부터 시작하는 인덱스 사용 (#3269 by @hfhbd)
- [Gradle 플러그인] 다이얼렉트를 문자열 대신 정식 Gradle 의존성으로 지정하도록 변경 (#3085)
- [Gradle 플러그인] 데이터베이스 파일이 누락되었을 때 예외를 던지도록 수정 (#3126 by @vanniktech)

### 수정 {id="fixed_15"}
- [Gradle 플러그인] Gradle 플러그인 정리 및 미세 조정 (#3171 by @3flex)
- [Gradle 플러그인] 생성 디렉터리에 AGP 문자열을 사용하지 않도록 수정
- [Gradle 플러그인] AGP namespace 속성 사용 (#3220)
- [Gradle 플러그인] Gradle 플러그인의 런타임 의존성에 kotlin-stdlib을 추가하지 않도록 수정 (#3245 by @mbonnin)
- [Gradle 플러그인] 멀티플랫폼 구성 단순화 (#3246 by @mbonnin)
- [Gradle 플러그인] JS 전용 프로젝트 지원 (#3310 by @hfhbd)
- [IDE 플러그인] Gradle tooling API에 java home 사용 (#3078)
- [IDE 플러그인] IDE 플러그인 내 올바른 classLoader에 JDBC 드라이버 로드 (#3080)
- [IDE 플러그인] 이미 존재하는 PSI 변경 중 오류를 방지하기 위해 무효화 전 파일 요소를 null로 표시 (#3082)
- [IDE 플러그인] ALTER TABLE 문에서 새 테이블 이름의 사용처를 찾을 때 비정상 종료되던 문제 수정 (#3106)
- [IDE 플러그인] 검사기(inspectors)를 최적화하고 예상되는 예외 타입에 대해 조용히 실패하도록 처리 (#3121)
- [IDE 플러그인] 생성 디렉터리여야 하는 파일 삭제 (#3198)
- [IDE 플러그인] 안전하지 않은 연산자 호출 수정
- [컴파일러] RETURNING 문이 있는 업데이트 및 삭제가 쿼리를 실행하도록 보장 (#3084)
- [컴파일러] 복합 SELECT(compound selects)에서 인자 타입을 올바르게 추론 (#3096)
- [컴파일러] 공통 테이블은 데이터 클래스를 생성하지 않으므로 반환하지 않도록 수정 (#3097)
- [컴파일러] 최상위 마이그레이션 파일을 더 빠르게 검색 (#3108)
- [컴파일러] 파이프 연산자에서 널 허용 여부를 올바르게 상속
- [컴파일러] ANSI SQL `iif` 함수 지원
- [컴파일러] 빈 쿼리 파일은 생성하지 않도록 수정 (#3300 by @hfhbd)
- [컴파일러] 물음표만 있는 어댑터 수정 (#3314 by @hfhbd)
- [PostgreSQL 다이얼렉트] 기본 키 컬럼은 항상 non-null로 처리 (#3092)
- [PostgreSQL 다이얼렉트] 여러 테이블에서 동일한 이름을 복사할 때의 문제 수정 (#3297 by @hfhbd)
- [SQLite 3.35 다이얼렉트] 변경된 테이블에서 인덱싱된 컬럼을 삭제할 때만 오류를 표시하도록 수정 (#3158 by @eygraber)

## [2.0.0-alpha02] - 2022-04-13 {id="200-alpha02-2022-04-13"}
[2.0.0-alpha02]: https://github.com/sqldelight/sqldelight/releases/tag/2.0.0-alpha02

### 주요 변경 사항 (Breaking Changes) {id="breaking-changes_2"}

- `app.cash.sqldelight.runtime.rx`를 모두 `app.cash.sqldelight.rx2`로 변경해야 합니다.

### 추가 {id="added_15"}
- [컴파일러] 그룹화된 문의 끝에서 반환 지원
- [컴파일러] 다이얼렉트 모듈을 통한 컴파일러 확장 지원 및 SQLite JSON 확장 추가 (#1379, #2087)
- [컴파일러] 값을 반환하는 PRAGMA 문 지원 (#1106)
- [컴파일러] 표시된 컬럼에 대한 값 타입 생성 지원
- [컴파일러] 낙관적 락(optimistic locks) 및 유효성 검사 지원 추가 (#1952)
- [컴파일러] 다중 업데이트(multi-update) 문 지원
- [PostgreSQL] postgres returning 문 지원
- [PostgreSQL] postgres 날짜 타입 지원
- [PostgreSQL] pg interval 지원
- [PostgreSQL] PG Boolean 지원 및 alter table에 대한 insert 수정
- [PostgreSQL] Postgres에서 선택적 limit 지원
- [PostgreSQL] PG BYTEA 타입 지원
- [PostgreSQL] postgres serial 테스트 추가
- [PostgreSQL] update postgres 문법 지원
- [PostgreSQL] PostgreSQL 배열 타입 지원
- [PostgreSQL] PG에서 UUID 타입을 올바르게 저장/검색
- [PostgreSQL] PostgreSQL NUMERIC 타입 지원 (#1882)
- [PostgreSQL] 공통 테이블 표현식 내부에서 쿼리 반환 지원 (#2471)
- [PostgreSQL] json 전용 연산자 지원
- [PostgreSQL] Postgres Copy 추가 (by @hfhbd)
- [MySQL] MySQL Replace 지원
- [MySQL] NUMERIC/BigDecimal MySQL 타입 지원 (#2051)
- [MySQL] MySQL truncate 문 지원
- [MySQL] Mysql에서 json 전용 연산자 지원 (by @eygraber)
- [MySQL] MySQL INTERVAL 지원 (#2969 by @eygraber)
- [HSQL] HSQL 윈도우 기능 추가
- [SQLite] WHERE 절에서 널 허용 파라미터에 대한 동등성 검사를 대체하지 않도록 수정 (#1490 by @eygraber)
- [SQLite] SQLite 3.35 returning 문 지원 (#1490 by @eygraber)
- [SQLite] GENERATED 절 지원
- [SQLite] SQLite 3.38 다이얼렉트 지원 추가 (by @eygraber)

### 변경 {id="changed_15"}
- [컴파일러] 생성된 코드 정리
- [컴파일러] 그룹화된 문에서 테이블 파라미터 사용 금지 (#1822)
- [컴파일러] 그룹화된 쿼리를 트랜잭션 내에 배치 (#2785)
- [런타임] 드라이버의 execute 메서드에서 업데이트된 행 수를 반환
- [런타임] SqlCursor를 연결에 접근하는 임계 영역으로 제한 (#2123 by @andersio)
- [Gradle 플러그인] 마이그레이션 시 스키마 정의 비교 (#841)
- [PostgreSQL] PG에서 큰따옴표 사용 금지
- [MySQL] MySQL에서 `==` 사용 시 오류 발생 (#2673)

### 수정 {id="fixed_16"}
- [컴파일러] 2.0 alpha에서 서로 다른 테이블의 동일한 어댑터 타입으로 인해 컴파일 오류가 발생하던 문제 수정
- [컴파일러] upsert 문 컴파일 문제 수정 (#2791)
- [컴파일러] 일치하는 항목이 여러 개 있는 경우 select의 테이블을 사용하도록 쿼리 결과 수정 (#1874, #2313)
- [컴파일러] INSTEAD OF 트리거가 있는 뷰의 업데이트 지원 (#1018)
- [컴파일러] 함수 이름에서 from 및 for 지원
- [컴파일러] 함수 표현식에서 SEPARATOR 키워드 허용
- [컴파일러] ORDER BY에서 별칭이 지정된 테이블의 ROWID에 접근할 수 없던 문제 수정
- [컴파일러] MySQL의 HAVING 절에서 별칭이 지정된 컬럼 이름을 인식하지 못하던 문제 수정
- [컴파일러] 잘못 발생하던 'Multiple columns found' 오류 수정
- [컴파일러] `PRAGMA locking_mode = EXCLUSIVE;`를 설정할 수 없던 문제 수정
- [PostgreSQL] Postgresql rename column 수정
- [MySQL] UNIX_TIMESTAMP, TO_SECONDS, JSON_ARRAYAGG MySQL 함수를 인식하지 못하던 문제 수정
- [SQLite] SQLite 윈도우 기능 수정
- [IDE 플러그인] 빈 진행 표시기(progress indicator)에서 goto 핸들러 실행 (#2990)
- [IDE 플러그인] 프로젝트가 구성되지 않은 경우 하이라이트 방문자가 실행되지 않도록 보장 (#2981, #2976)
- [IDE 플러그인] 전이적으로 생성된 코드도 IDE에서 업데이트되도록 보장 (#1837)
- [IDE 플러그인] 다이얼렉트 업데이트 시 인덱스 무효화

## [2.0.0-alpha01] - 2022-03-31 {id="200-alpha01-2022-03-31"}
[2.0.0-alpha01]: https://github.com/sqldelight/sqldelight/releases/tag/2.0.0-alpha01

2.0의 첫 번째 알파 릴리스이며 몇 가지 브레이킹 체인지가 포함되어 있습니다. 향후 더 많은 ABI 호환성 변경이 있을 예정이므로 이 릴리스에 의존하는 라이브러리는 배포하지 마세요(애플리케이션은 사용해도 무방합니다).

### 주요 변경 사항 (Breaking Changes) {id="breaking-changes_3"}

- 먼저 모든 `com.squareup.sqldelight`를 `app.cash.sqldelight`로 변경해야 합니다.
- 둘째, 모든 `app.cash.sqldelight.android`를 `app.cash.sqldelight.driver.android`로 변경해야 합니다.
- 셋째, 모든 `app.cash.sqldelight.sqlite.driver`를 `app.cash.sqldelight.driver.jdbc.sqlite`로 변경해야 합니다.
- 넷째, 모든 `app.cash.sqldelight.drivers.native`를 `app.cash.sqldelight.driver.native`로 변경해야 합니다.
- IDE 플러그인은 [alpha 또는 eap 채널](https://plugins.jetbrains.com/plugin/8191-sqldelight/versions/alpha)에서 찾을 수 있는 2.X 버전으로 업데이트해야 합니다.
- 다이얼렉트는 이제 Gradle 내에서 지정할 수 있는 의존성이 되었습니다:

```gradle
sqldelight {
  MyDatabase {
    packageName = "com.example"
    dialect = "app.cash.sqldelight:mysql-dialect:2.0.0-alpha01"
  }
}
```

현재 지원되는 다이얼렉트는 `mysql-dialect`, `postgresql-dialect`, `hsql-dialect`, `sqlite-3-18-dialect`, `sqlite-3-24-dialect`, `sqlite-3-25-dialect`, `sqlite-3-30-dialect`, `sqlite-3-35-dialect`입니다.

- 기본형(Primitive) 타입을 이제 임포트해야 하며(예: `INTEGER AS Boolean`의 경우 `import kotlin.Boolean` 필요), 이전에 지원되던 일부 타입은 이제 어댑터가 필요합니다. 기본형 어댑터는 대부분의 변환을 위해 `app.cash.sqldelight:primitive-adapters:2.0.0-alpha01`에서 제공됩니다(예: `Integer AS kotlin.Int`를 위한 `IntColumnAdapter`).

### 추가 {id="added_16"}
- [IDE 플러그인] 기본적인 마이그레이션 제안 기능 (by @aperfilyev)
- [IDE 플러그인] 임포트 힌트 액션 추가 (by @aperfilyev)
- [IDE 플러그인] Kotlin 클래스 자동 완성 추가 (by @aperfilyev)
- [Gradle 플러그인] Gradle의 타입 안전 프로젝트 접근자를 위한 단축 기능 추가 (by @hfhbd)
- [컴파일러] 다이얼렉트에 기반한 코드 생성 커스터마이징 (by @MariusVolkhart)
- [JDBC 드라이버] JdbcDriver에 공통 타입 추가 (by @MariusVolkhart)
- [SQLite] sqlite 3.35 지원 추가 (by @eygraber)
- [SQLite] ALTER TABLE DROP COLUMN 지원 추가 (by @eygraber)
- [SQLite] Sqlite 3.30 다이얼렉트 지원 추가 (by @eygraber)
- [SQLite] sqlite에서 NULLS FIRST/LAST 지원 (by @eygraber)
- [HSQL] generated 절에 대한 HSQL 지원 추가 (by @MariusVolkhart)
- [HSQL] HSQL에서 명명된 파라미터(named parameters) 지원 추가 (by @MariusVolkhart)
- [HSQL] HSQL insert 쿼리 커스터마이징 (by @MariusVolkhart)

### 변경 {id="changed_16"}
- [전체] 패키지 이름이 `com.squareup.sqldelight`에서 `app.cash.sqldelight`로 변경되었습니다.
- [런타임] 다이얼렉트를 독립된 Gradle 모듈로 분리
- [런타임] 드라이버에서 구현하는 쿼리 알림 방식으로 전환
- [런타임] 기본 컬럼 어댑터를 별도 모듈로 추출 (#2056, #2060)
- [컴파일러] 각 모듈에서 재작업하는 대신 모듈이 쿼리 구현을 생성하도록 변경
- [컴파일러] 생성된 데이터 클래스에서 커스텀 toString 생성 제거 (by @PaulWoitaschek)
- [JS 드라이버] sqljs-driver에서 sql.js 의존성 제거 (by @dellisd)
- [Paging] android paging 2 확장 제거
- [IDE 플러그인] SQLDelight 동기화 중 에디터 배너 표시 (#2511)
- [IDE 플러그인] 최소 지원 IntelliJ 버전은 2021.1입니다.

### 수정 {id="fixed_17"}
- [런타임] 할당 및 포인터 체이싱을 줄이기 위해 리스너 목록 평탄화 (by @andersio)
- [IDE 플러그인] 오류 위치로 이동할 수 있도록 오류 메시지 수정 (by @hfhbd)
- [IDE 플러그인] 누락된 검사 설명 추가 (#2768 by @aperfilyev)
- [IDE 플러그인] GotoDeclarationHandler의 예외 수정 (#2531, #2688, #2804 by @aperfilyev)
- [IDE 플러그인] import 키워드 하이라이트 (by @aperfilyev)
- [IDE 플러그인] 해결되지 않는 Kotlin 타입 수정 (#1678 by @aperfilyev)
- [IDE 플러그인] 해결되지 않는 패키지에 대한 하이라이트 수정 (#2543 by @aperfilyev)
- [IDE 플러그인] 프로젝트 인덱스가 아직 초기화되지 않은 경우 일치하지 않는 컬럼 검사를 시도하지 않음
- [IDE 플러그인] Gradle 동기화가 발생할 때까지 파일 인덱스를 초기화하지 않음
- [IDE 플러그인] Gradle 동기화가 시작되면 SQLDelight 임포트 취소
- [IDE 플러그인] 실행 취소 동작이 수행되는 스레드 외부에서 데이터베이스 재생성
- [IDE 플러그인] 참조를 해결할 수 없는 경우 빈 Java 타입 사용
- [IDE 플러그인] 파일 파싱 중에는 메인 스레드에서 정상적으로 벗어나고 쓰기 작업 시에만 다시 메인 스레드로 진입
- [IDE 플러그인] 이전 IntelliJ 버전과의 호환성 개선 (by @3flex)
- [IDE 플러그인] 더 빠른 어노테이션 API 사용
- [Gradle 플러그인] 런타임 추가 시 js/android 플러그인을 명시적으로 지원 (by @ZacSweers)
- [Gradle 플러그인] 마이그레이션에서 스키마를 유도하지 않고 마이그레이션 출력 작업 등록 (#2744 by @kevincianfarini)
- [Gradle 플러그인] 마이그레이션 작업이 중단된 경우 실행 중 오류가 발생한 파일 출력
- [Gradle 플러그인] 멱등성 있는(idempotent) 출력을 보장하기 위해 코드 생성 시 파일 정렬 (by @ZacSweers)
- [컴파일러] 전체 PSI 그래프를 탐색하지 않고 파일을 순회할 수 있는 더 빠른 API 사용
- [컴파일러] select 함수 파라미터에 키워드 맹글링(mangling) 추가 (#2759 by @aperfilyev)
- [컴파일러] 마이그레이션 어댑터의 packageName 수정 (by @hfhbd)
- [컴파일러] 타입 대신 프로퍼티에 어노테이션 생성 (#2798 by @aperfilyev)
- [컴파일러] Query 하위 타입으로 전달하기 전에 인자 정렬 (#2379 by @aperfilyev)

## [1.5.3] - 2021-11-23 {id="153-2021-11-23"}
[1.5.3]: https://github.com/sqldelight/sqldelight/releases/tag/1.5.3

### 추가 {id="added_17"}
- [JDBC 드라이버] 서드파티 드라이버 구현을 위해 JdbcDriver 개방(open) (#2672 by @hfhbd)
- [MySQL 다이얼렉트] 시간 증분에 대한 누락된 함수 추가 (#2671 by @sdoward)
- [코루틴 확장] coroutines-extensions에 M1 타깃 추가 (by @PhilipDukhov)

### 변경 {id="changed_17"}
- [Paging3 확장] sqldelight-android-paging3을 AAR 대신 JAR로 배포 (#2634 by @julioromano)
- 소프트 키워드(soft keywords)이기도 한 프로퍼티 이름 뒤에는 밑줄이 붙습니다. 예를 들어 `value`는 `value_`로 노출됩니다.

### 수정 {id="fixed_18"}
- [컴파일러] 중복된 배열 파라미터에 대해 변수를 추출하지 않도록 수정 (by @aperfilyev)
- [Gradle 플러그인] `kotlin.mpp.enableCompatibilityMetadataVariant` 추가 (#2628 by @martinbonnin)
- [IDE 플러그인] 사용처 찾기 처리에 read action이 필요하도록 수정

## [1.5.2] - 2021-10-12 {id="152-2021-10-12"}
[1.5.2]: https://github.com/sqldelight/sqldelight/releases/tag/1.5.2

### 추가 {id="added_18"}
- [Gradle 플러그인] HMPP 지원 (#2548 by @martinbonnin)
- [IDE 플러그인] NULL 비교 검사 추가 (by @aperfilyev)
- [IDE 플러그인] 검사 억제기(inspection suppressor) 추가 (#2519 by @aperfilyev)
- [IDE 플러그인] 명명된 파라미터와 위치 기반 파라미터의 혼용 검사 추가 (by @aperfilyev)
- [SQLite 드라이버] mingwX86 타깃 추가 (#2558 by @enginegl)
- [SQLite 드라이버] M1 타깃 추가
- [SQLite 드라이버] linuxX64 지원 추가 (#2456 by @chippmann)
- [MySQL 다이얼렉트] ROW_COUNT 함수 추가 (#2523)
- [PostgreSQL 다이얼렉트] postgres 컬럼 이름 변경 및 삭제 지원 (by @pabl0rg)
- [PostgreSQL 다이얼렉트] PostgreSQL 문법이 CITEXT를 인식하지 못하던 문제 대응
- [PostgreSQL 다이얼렉트] TIMESTAMP WITH TIME ZONE 및 TIMESTAMPTZ 포함
- [PostgreSQL 다이얼렉트] PostgreSQL GENERATED 컬럼에 대한 문법 추가
- [런타임] AfterVersion에 파라미터로 SqlDriver 제공 (#2534, 2614 by @ahmedre)

### 변경 {id="changed_18"}
- [Gradle 플러그인] 명시적으로 Gradle 7.0 요구 (#2572 by @martinbonnin)
- [Gradle 플러그인] VerifyMigrationTask가 Gradle의 최신 상태(up-to-date) 검사를 지원하도록 변경 (#2533 by @3flex)
- [IDE 플러그인] 널 허용 타입과 널 불허 타입을 조인할 때 "Join compares two columns of different types" 경고가 발생하지 않도록 수정 (#2550 by @pchmielowski)
- [IDE 플러그인] 컬럼 타입의 소문자 'as'에 대한 오류 설명 명확화 (by @aperfilyev)

### 수정 {id="fixed_19"}
- [IDE 플러그인] 프로젝트가 이미 폐기(disposed)된 경우 새로운 다이얼렉트로 다시 파싱하지 않도록 수정 (#2609)
- [IDE 플러그인] 연결된 가상 파일이 null이면 모듈도 null로 처리 (#2607)
- [IDE 플러그인] 미사용 쿼리 검사 중 크래시 방지 (#2610)
- [IDE 플러그인] 데이터베이스 동기화 쓰기 작업을 write action 내부에서 실행 (#2605)
- [IDE 플러그인] IDE가 SQLDelight 동기화를 예약할 수 있도록 위임
- [IDE 플러그인] JavaTypeMixin의 NPE 수정 (#2603 by @aperfilyev)
- [IDE 플러그인] MismatchJoinColumnInspection의 IndexOutOfBoundsException 수정 (#2602 by @aperfilyev)
- [IDE 플러그인] UnusedColumnInspection에 대한 설명 추가 (#2600 by @aperfilyev)
- [IDE 플러그인] `PsiElement.generatedVirtualFiles`를 read action으로 감싸도록 수정 (#2599 by @aperfilyev)
- [IDE 플러그인] 불필요한 nonnull 캐스팅 제거 (#2596)
- [IDE 플러그인] 사용처 찾기 시 널을 적절히 처리 (#2595)
- [IDE 플러그인] Android용 생성 파일에 대한 IDE 자동 완성 수정 (#2573 by @martinbonnin)
- [IDE 플러그인] SqlDelightGotoDeclarationHandler의 NPE 수정 (by @aperfilyev)
- [IDE 플러그인] insert 문 내부 인자에서 Kotlin 키워드 맹글링 처리 (by @aperfilyev)
- [IDE 플러그인] SqlDelightFoldingBuilder의 NPE 수정 (#2382 by @aperfilyev)
- [IDE 플러그인] CopyPasteProcessor에서 ClassCastException 캐치 (#2369 by @aperfilyev)
- [IDE 플러그인] 업데이트 라이브 템플릿 수정 (by @IliasRedissi)
- [IDE 플러그인] 인텐션 액션에 설명 추가 (#2489 by @aperfilyev)
- [IDE 플러그인] 테이블을 찾을 수 없는 경우 CreateTriggerMixin에서 발생하던 예외 수정 (by @aperfilyev)
- [컴파일러] 테이블 생성 문을 위상 정렬(topologically sort)
- [컴파일러] 디렉터리에 대해 `forDatabaseFiles` 콜백 호출 중단 (#2532)
- [Gradle 플러그인] 잠재적 소비자에게 generateDatabaseInterface 작업 의존성 전파 (#2518 by @martinbonnin)

## [1.5.1] - 2021-07-16 {id="151-2021-07-16"}
[1.5.1]: https://github.com/sqldelight/sqldelight/releases/tag/1.5.1

### 추가 {id="added_19"}
- [PostgreSQL 다이얼렉트] PostgreSQL JSONB 및 ON Conflict Do Nothing 지원 (by @satook)
- [PostgreSQL 다이얼렉트] PostgreSQL ON CONFLICT (column, ...) DO UPDATE 지원 추가 (by @satook)
- [MySQL 다이얼렉트] MySQL 생성된 컬럼 지원 (by @JGulbronson)
- [네이티브 드라이버] watchosX64 지원 추가
- [IDE 플러그인] 파라미터 타입 및 어노테이션 추가 (by @aperfilyev)
- [IDE 플러그인] '전체 선택(select all)' 쿼리 생성 액션 추가 (by @aperfilyev)
- [IDE 플러그인] 자동 완성 시 컬럼 타입 표시 (by @aperfilyev)
- [IDE 플러그인] 자동 완성에 아이콘 추가 (by @aperfilyev)
- [IDE 플러그인] '기본 키로 조회(select by primary key)' 쿼리 생성 액션 추가 (by @aperfilyev)
- [IDE 플러그인] '삽입(insert into)' 쿼리 생성 액션 추가 (by @aperfilyev)
- [IDE 플러그인] 컬럼 이름, 문 식별자, 함수 이름에 대한 하이라이트 추가 (by @aperfilyev)
- [IDE 플러그인] 나머지 쿼리 생성 액션 추가 (#489 by @aperfilyev)
- [IDE 플러그인] insert-stmt에서 파라미터 힌트 표시 (by @aperfilyev)
- [IDE 플러그인] 테이블 별칭 인텐션 액션 추가 (by @aperfilyev)
- [IDE 플러그인] 컬럼 이름 한정(qualify) 인텐션 추가 (by @aperfilyev)
- [IDE 플러그인] Kotlin 프로퍼티 선언으로 이동(Go to declaration) 지원 (by @aperfilyev)

### 변경 {id="changed_19"}
- [네이티브 드라이버] 가능한 경우 프리징(freezing) 및 공유 가능한 데이터 구조를 방지하여 네이티브 트랜잭션 성능 개선 (by @andersio)
- [Paging 3] Paging3 버전을 3.0.0 정식(stable) 버전으로 상향
- [JS 드라이버] sql.js를 1.5.0으로 업그레이드

### 수정 {id="fixed_20"}
- [JDBC SQLite 드라이버] ThreadLocal을 지우기 전에 커넥션의 `close()`를 호출하도록 수정 (#2444 by @hannesstruss)
- [RX 확장] 구독/폐기(disposal) 간의 경쟁 조건 누수 수정 (#2403 by @pyricau)
- [코루틴 확장] 알림(notifying) 전에 쿼리 리스너를 먼저 등록하도록 보장
- [컴파일러] 일관된 Kotlin 출력 파일을 얻기 위해 notifyQueries 정렬 (by @thomascjy)
- [컴파일러] select 쿼리 클래스 프로퍼티에 `@JvmField`를 추가하지 않도록 수정 (by @eygraber)
- [IDE 플러그인] 임포트 최적화(import optimizer) 수정 (#2350 by @aperfilyev)
- [IDE 플러그인] 미사용 컬럼 검사 수정 (by @aperfilyev)
- [IDE 플러그인] 임포트 검사 및 클래스 어노테이터에 중첩 클래스 지원 추가 (by @aperfilyev)
- [IDE 플러그인] CopyPasteProcessor의 NPE 수정 (#2363 by @aperfilyev)
- [IDE 플러그인] InlayParameterHintsProvider의 크래시 수정 (#2359 by @aperfilyev)
- [IDE 플러그인] create table 문에 텍스트 복사/붙여넣기 시 빈 줄이 삽입되던 현상 수정 (#2431 by @aperfilyev)

## [1.5.0] - 2021-04-23 {id="150-2021-04-23"}
[1.5.0]: https://github.com/sqldelight/sqldelight/releases/tag/1.5.0

### 추가 {id="added_20"}
- [SQLite Javascript Driver] sqljs-driver 배포 활성화 (#1667, 기여: @dellisd)
- [Paging3 Extension] Android Paging 3 라이브러리 확장 추가 (#1786, 기여: @kevincianfarini)
- [MySQL Dialect] MySQL의 ON DUPLICATE KEY UPDATE 충돌 해결 지원 추가 (기여: @rharter)
- [SQLite Dialect] SQLite offsets()에 대한 컴파일러 지원 추가 (기여: @qjroberts)
- [IDE Plugin] 알 수 없는 타입에 대한 import 퀵 픽스(quick fix) 추가 (#683, 기여: @aperfilyev)
- [IDE Plugin] 사용되지 않는 import 검사(inspection) 추가 (#1161, 기여: @aperfilyev)
- [IDE Plugin] 사용되지 않는 쿼리 검사 추가 (기여: @aperfilyev)
- [IDE Plugin] 사용되지 않는 컬럼 검사 추가 (#569, 기여: @aperfilyev)
- [IDE Plugin] 복사/붙여넣기 시 자동으로 import 가져오기 (#684, 기여: @aperfilyev)
- [IDE Plugin] Gradle/IntelliJ 플러그인 버전 간 비호환성이 있을 때 풍선 도움말(balloon) 표시
- [IDE Plugin] Insert Into ... VALUES(?) 매개변수 힌트 추가 (#506, 기여: @aperfilyev)
- [IDE Plugin] 인라인 매개변수 힌트 추가 (기여: @aperfilyev)
- [Runtime] 콜백과 함께 마이그레이션을 실행할 수 있는 API를 런타임에 포함 (#1844)

### 변경 {id="changed_20"}
- [Compiler] "IS NOT NULL" 쿼리에 대한 스마트 캐스트 지원 (#867)
- [Compiler] 런타임에 실패를 유발할 수 있는 키워드에 대한 방어 로직 추가 (#1471, #1629)
- [Gradle Plugin] Gradle 플러그인 크기를 60MB에서 13MB로 축소
- [Gradle Plugin] Android 배포판(variants)을 적절히 지원하고, KMM 타깃별 SQL 지원 제거 (#1039)
- [Gradle Plugin] minsdk를 기반으로 최소 SQLite 버전 선택 (#1684)
- [Native Driver] Native 드라이버 연결 풀(connection pool) 및 성능 업데이트

### 수정 {id="fixed_21"}
- [Compiler] 람다 앞의 공백(NBSP) 처리 수정 (기여: @oldergod)
- [Compiler] 생성된 bind* 및 cursor.get* 문에서 호환되지 않는 타입 오류 수정
- [Compiler] SQL 절이 어댑트된 타입(adapted type)을 유지하도록 수정 (#2067)
- [Compiler] NULL 키워드만 있는 컬럼을 널 허용(nullable)으로 처리
- [Compiler] 타입 애너테이션이 포함된 매퍼 람다를 생성하지 않도록 수정 (#1957)
- [Compiler] 커스텀 쿼리가 충돌할 경우 파일 이름을 추가 패키지 접미사로 사용하도록 수정 (#1057, #1278)
- [Compiler] 외래 키 연쇄(cascades) 시 쿼리 리스너에 알림이 전달되도록 보장 (#1325, #1485)
- [Compiler] 동일한 두 타입을 UNION할 경우 테이블 타입을 반환하도록 수정 (#1342)
- [Compiler] ifnull 및 coalesce의 매개변수가 널 허용이 될 수 있도록 보장 (#1263)
- [Compiler] 표현식에 대해 쿼리에서 지정된 널 가능성을 올바르게 적용
- [MySQL Dialect] MySQL if 문 지원
- [PostgreSQL Dialect] PostgreSQL에서 NUMERIC 및 DECIMAL을 Double로 가져오도록 수정 (#2118)
- [SQLite Dialect] UPSERT 알림이 BEFORE/AFTER UPDATE 트리거를 고려하도록 수정 (#2198, 기여: @andersio)
- [SQLite Driver] 인메모리가 아닌 경우 SqliteDriver의 스레드에 다중 연결을 사용하도록 수정 (#1832)
- [JDBC Driver] JDBC 드라이버가 autoCommit을 true로 가정하던 문제 수정 (#2041)
- [JDBC Driver] 예외 발생 시 연결을 닫도록 보장 (#2306)
- [IDE Plugin] 경로 구분자 버그로 인해 Windows에서 GoToDeclaration/FindUsages가 작동하지 않던 문제 수정 (#2054, 기여: @angusholder)
- [IDE Plugin] IDE가 비정상 종료(crash)되는 대신 Gradle 오류를 무시하도록 처리
- [IDE Plugin] sqldelight 파일이 SQLDelight가 아닌 모듈로 이동된 경우 코드 생성을 시도하지 않음
- [IDE Plugin] IDE 내의 코드 생성 오류 무시 처리
- [IDE Plugin] 음수 인덱스로 substring을 시도하지 않도록 보장 (#2068)
- [IDE Plugin] Gradle 액션을 실행하기 전에 프로젝트가 폐기(disposed)되지 않았는지 확인하도록 보장 (#2155)
- [IDE Plugin] 널 허용 타입에 대한 산술 연산 결과도 널 허용이 되도록 수정 (#1853)
- [IDE Plugin] 'expand * intention'이 추가 프로젝션과 함께 작동하도록 수정 (#2173, 기여: @aperfilyev)
- [IDE Plugin] GoTo 도중 Kotlin 심볼 확인(resolution)에 실패할 경우 sqldelight 파일로 이동을 시도하지 않음
- [IDE Plugin] SQLDelight 인덱싱 중 IntelliJ에서 예외가 발생해도 비정상 종료되지 않도록 수정
- [IDE Plugin] IDE에서 코드 생성 전 오류 감지 중에 발생하는 예외 처리
- [IDE Plugin] IDE 플러그인이 Dynamic Plugins와 호환되도록 수정 (#1536)
- [Gradle Plugin] WorkerApi를 사용하여 데이터베이스를 생성할 때 발생하는 경쟁 상태(race condition) 수정 (#2062, 기여: @stephanenicolas)
- [Gradle Plugin] classLoaderIsolation으로 인해 커스텀 JDBC 사용이 불가능했던 문제 수정 (#2048, 기여: @benasher44)
- [Gradle Plugin] 누락된 packageName에 대한 오류 메시지 개선 (기여: @vanniktech)
- [Gradle Plugin] SQLDelight가 buildscript 클래스패스로 IntelliJ 의존성을 누출(bleed)하던 문제 수정 (#1998)
- [Gradle Plugin] Gradle 빌드 캐싱 수정 (#2075)
- [Gradle Plugin] Gradle 플러그인에서 kotlin-native-utils에 의존하지 않도록 수정 (기여: @ilmat192)
- [Gradle Plugin] 마이그레이션 파일만 있는 경우에도 데이터베이스를 작성하도록 수정 (#2094)
- [Gradle Plugin] 다이아몬드 의존성이 최종 컴파일 단위에 한 번만 포함되도록 보장 (#1455)

또한 이번 릴리즈에서 SQLDelight 인프라 개선을 위해 많은 작업을 수행해 주신 @3flex 님께 감사를 전합니다.

## [1.4.4] - 2020-10-08 {id="144-2020-10-08"}
[1.4.4]: https://github.com/sqldelight/sqldelight/releases/tag/1.4.4

### 추가 {id="added_21"}
- [PostgreSQL Dialect] WITH 절에서 데이터 수정 구문 지원
- [PostgreSQL Dialect] substring 함수 지원
- [Gradle Plugin] SQLDelight 컴파일 중 마이그레이션을 검증하기 위한 verifyMigrations 플래그 추가 (#1872)

### 변경 {id="changed_21"}
- [Compiler] SQLite가 아닌 방언에서 SQLite 전용 함수를 알 수 없는 함수로 표시
- [Gradle Plugin] sqldelight 플러그인이 적용되었으나 데이터베이스가 구성되지 않은 경우 경고 표시 (#1421)

### 수정 {id="fixed_22"}
- [Compiler] ORDER BY 절에 컬럼 이름을 바인딩할 때 오류 보고 (#1187, 기여: @eygraber)
- [Compiler] DB 인터페이스를 생성할 때 레지스트리 경고가 나타나던 문제 수정 (#1792)
- [Compiler] case 문에 대한 잘못된 타입 추론 수정 (#1811)
- [Compiler] 버전이 없는 마이그레이션 파일에 대해 더 명확한 오류 제공 (#2006)
- [Compiler] 일부 데이터베이스 타입 ColumnAdapter에 대해 마샬링에 필요한 데이터베이스 타입이 잘못되던 문제 수정 (#2012)
- [Compiler] CAST의 널 가능성 수정 (#1261)
- [Compiler] 쿼리 래퍼에서 이름 가림(name shadowed) 경고가 다수 발생하던 문제 수정 (#1946, 기여: @eygraber)
- [Compiler] 생성된 코드가 완전한 수식자 이름(full qualifier names)을 사용하도록 수정 (#1939)
- [IDE Plugin] Gradle 동기화 시 SQLDelight 코드 생성이 트리거되도록 수정
- [IDE Plugin] .sq 파일 변경 시 플러그인이 데이터베이스 인터페이스를 재생성하지 않던 문제 수정 (#1945)
- [IDE Plugin] 파일을 새 패키지로 이동할 때 발생하던 문제 수정 (#444)
- [IDE Plugin] 커서를 이동할 위치가 없는 경우 충돌하는 대신 아무 작업도 수행하지 않음 (#1994)
- [IDE Plugin] Gradle 프로젝트 외부의 파일에는 빈 패키지 이름을 사용하도록 수정 (#1973)
- [IDE Plugin] 유효하지 않은 타입에 대해 정상적으로 실패(fail gracefully)하도록 처리 (#1943)
- [IDE Plugin] 알 수 없는 표현식을 만났을 때 더 나은 오류 메시지 출력 (#1958)
- [Gradle Plugin] SQLDelight가 buildscript 클래스패스로 IntelliJ 의존성을 누출하던 문제 수정 (#1998)
- [Gradle Plugin] *.sq 파일에 메서드 문서를 추가할 때 "JavadocIntegrationKt not found" 컴파일 오류가 발생하던 문제 수정 (#1982)
- [Gradle Plugin] SqlDelight Gradle 플러그인이 Configuration Caching (CoCa)을 지원하지 않던 문제 수정 (#1947, 기여: @stephanenicolas)
- [SQLite JDBC Driver] SQLException: 데이터베이스가 자동 커밋 모드임 (#1832)
- [Coroutines Extension] coroutines-extensions에 대한 IR 백엔드 수정 (#1918, 기여: @dellisd)

## [1.4.3] - 2020-09-04 {id="143-2020-09-04"}
[1.4.3]: https://github.com/sqldelight/sqldelight/releases/tag/1.4.3

### 추가 {id="added_22"}
- [MySQL Dialect] MySQL last_insert_id 함수 지원 추가 (기여: @lawkai)
- [PostgreSQL Dialect] SERIAL 데이터 타입 지원 (기여: @veyndan & @felipecsl)
- [PostgreSQL Dialect] PostgreSQL RETURNING 지원 (기여: @veyndan)

### 수정 {id="fixed_23"}
- [MySQL Dialect] MySQL AUTO_INCREMENT가 기본값을 가진 것으로 처리 (#1823)
- [Compiler] Upsert 문 컴파일러 오류 수정 (#1809, 기여: @eygraber)
- [Compiler] 유효하지 않은 Kotlin 코드가 생성되던 문제 수정 (#1925, 기여: @eygraber)
- [Compiler] 알 수 없는 함수에 대해 더 명확한 오류 메시지 제공 (#1843)
- [Compiler] instr의 두 번째 매개변수 타입으로 String 노출
- [IDE Plugin] IDE 플러그인의 데몬 비대화 및 UI 스레드 정지 현상 수정 (#1916)
- [IDE Plugin] 모듈이 null인 시나리오 처리 (#1902)
- [IDE Plugin] 구성되지 않은 sq 파일의 경우 패키지 이름으로 빈 문자열 반환 (#1920)
- [IDE Plugin] 그룹화된 구문 수정 및 이에 대한 통합 테스트 추가 (#1820)
- [IDE Plugin] 요소에 대한 모듈을 찾기 위해 내장된 ModuleUtil 사용 (#1854)
- [IDE Plugin] 조회(lookups)에 유효한 요소만 추가 (#1909)
- [IDE Plugin] Parent가 null일 수 있는 상황 처리 (#1857)

## [1.4.2] - 2020-08-27 {id="142-2020-08-27"}
[1.4.2]: https://github.com/sqldelight/sqldelight/releases/tag/1.4.2

### 추가 {id="added_23"}
- [Runtime] 새로운 JS IR 백엔드 지원
- [Gradle Plugin] generateSqlDelightInterface Gradle 태스크 추가 (기여: @vanniktech)
- [Gradle Plugin] verifySqlDelightMigration Gradle 태스크 추가 (기여: @vanniktech)

### 수정 {id="fixed_24"}
- [IDE Plugin] IDE와 Gradle 간의 데이터 공유를 촉진하기 위해 Gradle 툴링 API 사용
- [IDE Plugin] 스키마 파생 기본값을 false로 설정
- [IDE Plugin] commonMain 소스 세트를 올바르게 가져오도록 수정
- [MySQL Dialect] mySqlFunctionType()에 minute 추가 (기여: @maaxgr)

## [1.4.1] - 2020-08-21 {id="141-2020-08-21"}
[1.4.1]: https://github.com/sqldelight/sqldelight/releases/tag/1.4.1

### 추가 {id="added_24"}
- [Runtime] Kotlin 1.4.0 지원 (#1859)

### 변경 {id="changed_22"}
- [Gradle Plugin] AGP 의존성을 compileOnly로 변경 (#1362)

### 수정 {id="fixed_25"}
- [Compiler] 컬럼 정의 규칙 및 테이블 인터페이스 생성기에 선택적 Javadoc 추가 (#1224, 기여: @endanke)
- [SQLite Dialect] SQLite fts5 보조 함수인 highlight, snippet, bm25 지원 추가 (기여: @drampelt)
- [MySQL Dialect] MySQL bit 데이터 타입 지원
- [MySQL Dialect] MySQL 이진 리터럴(binary literals) 지원
- [PostgreSQL Dialect] sql-psi에서 SERIAL 노출 (기여: @veyndan)
- [PostgreSQL Dialect] BOOLEAN 데이터 타입 추가 (기여: @veyndan)
- [PostgreSQL Dialect] NULL 컬럼 제약 조건 추가 (기여: @veyndan)
- [HSQL Dialect] HSQL에 `AUTO_INCREMENT` 지원 추가 (기여: @rharter)

## [1.4.0] - 2020-06-22 {id="140-2020-06-22"}
[1.4.0]: https://github.com/sqldelight/sqldelight/releases/tag/1.4.0

### 추가 {id="added_25"}
- [MySQL Dialect] MySQL 지원 (기여: @JGulbronson & @veyndan)
- [PostgreSQL Dialect] 실험적 PostgreSQL 지원 (기여: @veyndan)
- [HSQL Dialect] 실험적 H2 지원 (기여: @MariusVolkhart)
- [SQLite Dialect] SQLite FTS5 지원 (기여: @benasher44 & @jpalawaga)
- [SQLite Dialect] ALTER TABLE RENAME COLUMN 지원 (#1505, 기여: @angusholder)
- [IDE] 마이그레이션(.sqm) 파일에 대한 IDE 지원
- [IDE] 내장 SQL Live Templates를 모방한 SQLDelight Live Templates 추가 (#1154, 기여: @veyndan)
- [IDE] 새로운 SqlDelight 파일 생성 액션 추가 (#42, 기여: @romtsn)
- [Runtime] 결과를 반환하는 트랜잭션을 위한 transactionWithReturn API
- [Compiler] .sq 파일 내에서 여러 SQL 문을 함께 그룹화하는 구문 추가
- [Compiler] 마이그레이션 파일로부터 스키마 생성 지원
- [Gradle Plugin] 마이그레이션 파일을 유효한 SQL로 출력하는 태스크 추가

### 변경 {id="changed_23"}
- [Documentation] 문서 웹사이트 개편 (기여: @saket)
- [Gradle Plugin] 지원되지 않는 방언에 대한 오류 메시지 개선 (기여: @veyndan)
- [IDE] 방언에 따라 파일 아이콘을 동적으로 변경 (기여: @veyndan)
- [JDBC Driver] javax.sql.DataSource로부터 JdbcDriver 생성자 노출 (#1614)

### 수정 {id="fixed_26"}
- [Compiler] 테이블에 대한 Javadoc 지원 및 한 파일 내의 다중 Javadoc 처리 수정 (#1224)
- [Compiler] 합성 컬럼(synthesized columns)에 값 삽입 허용 (#1351)
- [Compiler] 디렉터리 이름 정제(sanitizing)의 불일치 수정 (기여: @ZacSweers)
- [Compiler] 합성 컬럼이 조인 간에 널 가능성을 유지하도록 수정 (#1656)
- [Compiler] delete 문을 delete 키워드에 고정 (#1643)
- [Compiler] 따옴표 처리 수정 (#1525, 기여: @angusholder)
- [Compiler] between 연산자가 표현식 내로 올바르게 재귀하도록 수정 (#1279)
- [Compiler] 인덱스 생성 시 누락된 테이블/컬럼에 대해 더 나은 오류 제공 (#1372)
- [Compiler] 조인 제약 조건에서 외부 쿼리의 프로젝션 사용 허용 (#1346)
- [Native Driver] execute가 transationPool을 사용하도록 변경 (기여: @benasher44)
- [JDBC Driver] SQLite 대신 JDBC 트랜잭션 API를 사용하도록 변경 (#1693)
- [IDE] virtualFile 참조가 항상 원본 파일을 가리키도록 수정 (#1782)
- [IDE] Bugsnag에 오류를 보고할 때 올바른 throwable을 사용하도록 수정 (#1262)
- [Paging Extension] DataSource 메모리 누수 수정 (#1628)
- [Gradle Plugin] 스키마 생성 시 출력 db 파일이 이미 존재하는 경우 삭제 (#1645)
- [Gradle Plugin] 마이그레이션 버전에 공백(누락)이 있는 경우 유효성 검사 실패 처리
- [Gradle Plugin] 설정된 파일 인덱스를 명시적으로 사용하도록 수정 (#1644)

## [1.3.0] - 2020-04-03 {id="130-2020-04-03"}
[1.3.0]: https://github.com/sqldelight/sqldelight/releases/tag/1.3.0

* 신규: [Gradle] 컴파일 대상 SQL 방언을 지정하는 dialect 속성 추가.
* 신규: [Compiler] #1009 MySQL 방언에 대한 실험적 지원.
* 신규: [Compiler] #1436 sqlite:3.24 방언 및 upsert 지원.
* 신규: [JDBC Driver] SQLite JVM 드라이버에서 JDBC 드라이버를 별도로 분리.
* 수정: [Compiler] #1199 길이 제한 없는 람다 지원.
* 수정: [Compiler] #1610 avg()의 반환 타입이 널 허용이 되도록 수정.
* 수정: [IntelliJ] #1594 Windows에서 Goto 및 Find Usages를 망가뜨리던 경로 구분자 처리 수정.

## [1.2.2] - 2020-01-22 {id="122-2020-01-22"}
[1.2.2]: https://github.com/sqldelight/sqldelight/releases/tag/1.2.2

* 신규: [Runtime] Windows (mingW), tvOS, watchOS, macOS 아키텍처 지원.
* 수정: [Compiler] sum()의 반환 타입이 널 허용이어야 함.
* 수정: [Paging] 경쟁 상태를 방지하기 위해 QueryDataSourceFactory에 Transacter 전달.
* 수정: [IntelliJ Plugin] 파일의 패키지 이름을 찾을 때 의존성을 검색하지 않음.
* 수정: [Gradle] #862 Gradle의 검증기 로그를 디버그 레벨로 변경.
* 개선: [Gradle] GenerateSchemaTask가 Gradle worker를 사용하도록 변환.
* 참고: sqldelight-runtime 아티팩트의 이름이 runtime으로 변경되었습니다.

## [1.2.1] - 2019-12-11 {id="121-2019-12-11"}
[1.2.1]: https://github.com/sqldelight/sqldelight/releases/tag/1.2.1

* 수정: [Gradle] Kotlin Native 1.3.60 지원.
* 수정: [Gradle] #1287 동기화 시 경고 수정.
* 수정: [Compiler] #1469 쿼리에 대한 SyntheticAccessor 생성 문제 수정.
* 수정: [JVM Driver] 메모리 누수 수정.
* 참고: 코루틴 확장 아티팩트를 사용하려면 buildscript에 kotlinx bintray maven 저장소를 추가해야 합니다.

## [1.2.0] - 2019-08-30 {id="120-2019-08-30"}
[1.2.0]: https://github.com/sqldelight/sqldelight/releases/tag/1.2.0

* 신규: [Runtime] 안정화된 Flow API.
* 수정: [Gradle] Kotlin Native 1.3.50 지원.
* 수정: [Gradle] #1380 클린 빌드가 간헐적으로 실패하던 문제 수정.
* 수정: [Gradle] #1348 검증 태스크 실행 시 "Could not retrieve functions"가 출력되던 문제 수정.
* 수정: [Compile] #1405 FTS 테이블이 조인된 쿼리가 포함된 경우 프로젝트를 빌드할 수 없던 문제 수정.
* 수정: [Gradle] #1266 여러 데이터베이스 모듈이 있을 때 간헐적으로 Gradle 빌드가 실패하던 문제 수정.

## [1.1.4] - 2019-07-11 {id="114-2019-07-11"}
[1.1.4]: https://github.com/sqldelight/sqldelight/releases/tag/1.1.4

* 신규: [Runtime] 실험적 Kotlin Flow API.
* 수정: [Gradle] Kotlin/Native 1.3.40 호환성.
* 수정: [Gradle] #1243 Gradle 요청 시 구성(configure on demand) 설정과 함께 SQLDelight를 사용할 때의 문제 수정.
* 수정: [Gradle] #1385 증분 어노테이션 처리와 함께 SQLDelight를 사용할 때의 문제 수정.
* 수정: [Gradle] Gradle 태스크 캐싱 허용.
* 수정: [Gradle] #1274 Kotlin DSL에서 sqldelight 확장을 사용할 수 있도록 지원.
* 수정: [Compiler] 각 쿼리에 대해 고유 ID가 결정론적으로 생성되도록 수정.
* 수정: [Compiler] 트랜잭션이 완료되었을 때만 수신 중인 쿼리에 알림을 보내도록 수정.
* 수정: [JVM Driver] #1370 JdbcSqliteDriver 사용 시 DB URL을 반드시 제공하도록 강제.

## [1.1.3] - 2019-04-14 {id="113-2019-04-14"}
[1.1.3]: https://github.com/sqldelight/sqldelight/releases/tag/1.1.3

* Gradle Metadata 1.0 릴리즈.

## [1.1.2] - 2019-04-14 {id="112-2019-04-14"}
[1.1.2]: https://github.com/sqldelight/sqldelight/releases/tag/1.1.2

* 신규: [Runtime] #1267 로깅 드라이버 데코레이터.
* 수정: [Compiler] #1254 2^16자보다 긴 문자열 리터럴 분할.
* 수정: [Gradle] #1260 멀티플랫폼 프로젝트에서 생성된 소스가 iOS 소스로 인식되던 문제 수정.
* 수정: [IDE] #1290 CopyAsSqliteAction.kt:43의 kotlin.KotlinNullPointerException 수정.
* 수정: [Gradle] #1268 최신 버전에서 linkDebugFrameworkIos* 태스크 실행이 실패하던 문제 수정.

## [1.1.1] - 2019-03-01 {id="111-2019-03-01"}
[1.1.1]: https://github.com/sqldelight/sqldelight/releases/tag/1.1.1

* 수정: [Gradle] Android 프로젝트의 모듈 의존성 컴파일 수정.
* 수정: [Gradle] #1246 afterEvaluate에서 API 의존성 설정.
* 수정: [Compiler] 배열 타입이 올바르게 출력되도록 수정.

## [1.1.0] - 2019-02-27 {id="110-2019-02-27"}
[1.1.0]: https://github.com/sqldelight/sqldelight/releases/tag/1.1.0

* 신규: [Gradle] #502 스키마 모듈 의존성 지정 허용.
* 개선: [Compiler] #1111 테이블 오류를 다른 오류보다 먼저 정렬.
* 수정: [Compiler] #1225 REAL 리터럴에 대해 올바른 타입 반환.
* 수정: [Compiler] #1218 docid가 트리거를 통해 전파되도록 수정.

## [1.0.3] - 2019-01-30 {id="103-2019-01-30"}
[1.0.3]: https://github.com/sqldelight/sqldelight/releases/tag/1.0.3

* 개선: [Runtime] #1195 Native 드라이버/런타임 Arm32 지원.
* 개선: [Runtime] #1190 Query 타입에서 매퍼 노출.

## [1.0.2] - 2019-01-26 {id="102-2019-01-26"}
[1.0.2]: https://github.com/sqldelight/sqldelight/releases/tag/1.0.2

* 수정: [Gradle Plugin] Kotlin 1.3.20으로 업데이트.
* 수정: [Runtime] 트랜잭션이 더 이상 예외를 삼키지(swallow) 않음.

## [1.0.1] - 2019-01-21 {id="101-2019-01-21"}
[1.0.1]: https://github.com/sqldelight/sqldelight/releases/tag/1.0.1

* 개선: [Native Driver] DatabaseConfiguration에 디렉터리 이름 전달 허용.
* 개선: [Compiler] #1173 패키지가 없는 파일의 컴파일 실패 처리.
* 수정: [IDE] IDE 오류를 Square에 올바르게 보고하도록 수정.
* 수정: [IDE] #1162 동일한 패키지의 타입이 오류로 표시되지만 실제로는 정상 작동하던 문제 수정.
* 수정: [IDE] #1166 테이블 이름 변경 시 NPE가 발생하던 문제 수정.
* 수정: [Compiler] #1167 UNION과 SELECT가 포함된 복잡한 SQL 구문을 파싱할 때 예외를 던지던 문제 수정.

## [1.0.0] - 2019-01-08 {id="100-2019-01-08"}
[1.0.0]: https://github.com/sqldelight/sqldelight/releases/tag/1.0.0

* 신규: 생성 코드를 Kotlin으로 전면 개편.
* 신규: RxJava2 확장 아티팩트.
* 신규: Android Paging 확장 아티팩트.
* 신규: Kotlin Multiplatform 지원.
* 신규: Android, iOS 및 JVM SQLite 드라이버 아티팩트.
* 신규: 트랜잭션 API.

## [0.7.0] - 2018-02-12 {id="070-2018-02-12"}
[0.7.0]: https://github.com/sqldelight/sqldelight/releases/tag/0.7.0

 * 신규: Support SQLite 라이브러리만 사용하도록 생성 코드 업데이트. 이제 모든 쿼리는 원시 문자열 대신 구문(statement) 객체를 생성합니다.
 * 신규: IDE 내 구문 접기(Statement folding) 기능 추가.
 * 신규: Boolean 타입을 자동으로 처리.
 * 수정: 코드 생성에서 지원 중단된(deprecated) 마샬러 제거.
 * 수정: 'avg' SQL 함수 타입 매핑을 REAL로 올바르게 수정.
 * 수정: 'julianday' SQL 함수를 올바르게 감지하도록 수정.

## [0.6.1] - 2017-03-22 {id="061-2017-03-22"}
[0.6.1]: https://github.com/sqldelight/sqldelight/releases/tag/0.6.1

 * 신규: 인자가 없는 Delete, Update, Insert 구문에 대해 컴파일된 statement를 생성.
 * 수정: 서브쿼리에 사용된 뷰 내의 USING 절에서 오류가 발생하지 않음.
 * 수정: 생성된 Mapper에서 중복 타입 제거.
 * 수정: 인자를 확인하는 표현식에서 서브쿼리를 사용할 수 있도록 수정.

## [0.6.0] - 2017-03-06 {id="060-2017-03-06"}
[0.6.0]: https://github.com/sqldelight/sqldelight/releases/tag/0.6.0

 * 신규: Select 쿼리가 이제 문자열 상수 대신 `SqlDelightStatement` 팩토리로 노출됨.
 * 신규: 쿼리 JavaDoc이 구문 및 매퍼 팩토리에 복사됨.
 * 신규: 뷰 이름에 대한 문자열 상수 출력.
 * 수정: 팩토리가 필요한 뷰에 대한 쿼리에서 해당 팩토리를 인자로 올바르게 요구하도록 수정.
 * 수정: insert 구문의 인자 수가 지정된 컬럼 수와 일치하는지 검증.
 * 수정: WHERE 절에 사용된 blob 리터럴을 올바르게 인코딩.
 * 이번 릴리즈에서는 Gradle 3.3 이상이 필요합니다.

## [0.5.1] - 2016-10-24 {id="051-2016-10-24"}
[0.5.1]: https://github.com/sqldelight/sqldelight/releases/tag/0.5.1

 * 신규: 컴파일된 구문이 추상 타입을 상속함.
 * 수정: 매개변수의 원시 타입이 널 허용인 경우 박싱(boxed) 처리됨.
 * 수정: 바인딩 인자에 필요한 모든 팩토리가 팩토리 메서드에 포함되도록 수정.
 * 수정: 이스케이프된 컬럼 이름이 올바르게 마샬링됨.

## [0.5.0] - 2016-10-19 {id="050-2016-10-19"}
[0.5.0]: https://github.com/sqldelight/sqldelight/releases/tag/0.5.0

 * 신규: Factory를 통해 타입 안전하게 SQLite 인자를 전달할 수 있음.
 * 신규: IntelliJ 플러그인이 .sq 파일에 대한 코드 서식 지정을 수행함.
 * 신규: SQLite 타임스탬프 리터럴 지원.
 * 수정: IntelliJ에서 매개변수화된 타입을 클릭하여 이동할 수 있도록 수정.
 * 수정: Cursor에서 가져올 때 이스케이프된 컬럼 이름이 더 이상 RuntimeException을 던지지 않음.
 * 수정: Gradle 플러그인이 예외를 출력하려다 비정상 종료되던 문제 수정.

## [0.4.4] - 2016-07-20 {id="044-2016-07-20"}
[0.4.4]: https://github.com/sqldelight/sqldelight/releases/tag/0.4.4

 * 신규: 컬럼의 Java 타입으로 Short 기본 지원.
 * 신규: 생성된 매퍼 및 팩토리 메서드에 Javadoc 추가.
 * 수정: group_concat 및 nullif 함수에 올바른 널 가능성 부여.
 * 수정: Android Studio 2.2-alpha와의 호환성 문제 해결.
 * 수정: WITH RECURSIVE 구문 사용 시 플러그인이 더 이상 비정상 종료되지 않음.

## [0.4.3] - 2016-07-07 {id="043-2016-07-07"}
[0.4.3]: https://github.com/sqldelight/sqldelight/releases/tag/0.4.3

 * 신규: 컴파일 오류 시 소스 파일로의 링크 제공.
 * 신규: 마우스 우클릭으로 SQLDelight 코드를 유효한 SQLite 코드로 복사하는 기능 추가.
 * 신규: 명명된 구문의 Javadoc이 생성된 문자열에 표시됨.
 * 수정: 생성된 뷰 모델에 널 가능성 애너테이션 포함.
 * 수정: UNION에서 생성된 코드가 가능한 모든 컬럼을 지원할 수 있도록 적절한 타입과 널 가능성을 갖춤.
 * 수정: SQLite 함수 sum 및 round가 생성된 코드에서 올바른 타입을 가짐.
 * 수정: CAST 및 서브 쿼리(inner selects) 버그 수정.
 * 수정: CREATE TABLE 문 자동 완성 수정.
 * 수정: 패키지명에 SQLite 키워드를 사용할 수 있도록 수정.

## [0.4.2] - 2016-06-16 {id="042-2016-06-16"}
[0.4.2]: https://github.com/sqldelight/sqldelight/releases/tag/0.4.2

 * 신규: Factory에서 Marshal을 생성할 수 있음.
 * 수정: IntelliJ 플러그인이 올바른 제네릭 순서로 팩토리 메서드를 생성하도록 수정.
 * 수정: 함수 이름에 대소문자 구분을 자유롭게 사용할 수 있도록 수정.

## [0.4.1] - 2016-06-14 {id="041-2016-06-14"}
[0.4.1]: https://github.com/sqldelight/sqldelight/releases/tag/0.4.1

 * 수정: IntelliJ 플러그인이 올바른 제네릭 순서로 클래스를 생성하도록 수정.
 * 수정: 컬럼 정의에 대소문자 구분을 자유롭게 사용할 수 있도록 수정.

## [0.4.0] - 2016-06-14 {id="040-2016-06-14"}
[0.4.0]: https://github.com/sqldelight/sqldelight/releases/tag/0.4.0

 * 신규: 매퍼가 테이블별이 아닌 쿼리별로 생성됨.
 * 신규: .sq 파일에서 Java 타입을 import할 수 있음.
 * 신규: SQLite 함수 유효성 검증.
 * 수정: 중복 오류 제거.
 * 수정: 대문자 컬럼 이름 및 Java 키워드 컬럼 이름에서 오류가 발생하지 않도록 수정.

## [0.3.2] - 2016-05-14 {id="032-2016-05-14"}
[0.3.2]: https://github.com/sqldelight/sqldelight/releases/tag/0.3.2

 * 신규: 뷰 및 별칭(alias)에 대해 자동 완성과 사용처 찾기(Find Usages)가 작동함.
 * 수정: 컴파일 타임 검증 시 SELECT 절 내에서 함수를 사용할 수 있도록 허용.
 * 수정: 기본값만 선언하는 INSERT 문 지원.
 * 수정: SQLDelight를 사용하지 않는 프로젝트를 가져올 때 플러그인이 더 이상 비정상 종료되지 않음.

## [0.3.1] - 2016-04-27 {id="031-2016-04-27"}
[0.3.1]: https://github.com/sqldelight/sqldelight/releases/tag/0.3.1

  * 수정: 메서드 참조로 인한 Illegal Access 런타임 예외를 방지하기 위해 인터페이스 가시성을 다시 public으로 변경.
  * 수정: 하위 표현식이 올바르게 평가되도록 수정.

## [0.3.0] - 2016-04-26 {id="030-2016-04-26"}
[0.3.0]: https://github.com/sqldelight/sqldelight/releases/tag/0.3.0

  * 신규: 컬럼 정의가 SQLite 타입을 사용하며, Java 타입을 지정하기 위한 추가적인 'AS' 제약 조건을 가질 수 있음.
  * 신규: IDE에서 버그 보고서를 전송할 수 있음.
  * 수정: 자동 완성이 올바르게 작동하도록 수정.
  * 수정: .sq 파일 수정 시 SQLDelight 모델 파일이 업데이트됨.
  * 제거: 연결된 데이터베이스(Attached databases) 지원 중단.

## [0.2.2] - 2016-03-07 {id="022-2016-03-07"}
[0.2.2]: https://github.com/sqldelight/sqldelight/releases/tag/0.2.2

 * 신규: Insert, Update, Delete, Index, Trigger 구문에서 사용되는 컬럼의 컴파일 타임 유효성 검증.
 * 수정: 파일 이동/생성 시 IDE 플러그인이 비정상 종료되지 않도록 수정.

## [0.2.1] - 2016-03-07 {id="021-2016-03-07"}
[0.2.1]: https://github.com/sqldelight/sqldelight/releases/tag/0.2.1

 * 신규: Ctrl+`/` (OSX에서는 Cmd+`/`) 단축키로 선택한 줄의 주석을 토글할 수 있음.
 * 신규: SQL 쿼리에서 사용되는 컬럼의 컴파일 타임 유효성 검증.
 * 수정: IDE 및 Gradle 플러그인 모두에서 Windows 경로 지원.

## [0.2.0] - 2016-02-29 {id="020-2016-02-29"}
[0.2.0]: https://github.com/sqldelight/sqldelight/releases/tag/0.2.0

 * 신규: Marshal 클래스에 복사 생성자 추가.
 * 신규: Kotlin 1.0 정식 버전으로 업데이트.
 * 수정: 'sqldelight' 폴더 구조 문제를 빌드 실패를 유발하지 않는 방식으로 보고.
 * 수정: 컬럼 이름을 `table_name`으로 지정하지 못하도록 금지 (생성된 상수가 테이블 이름 상수와 충돌함).
 * 수정: `.sq` 파일의 열림 여부와 관계없이 IDE 플러그인이 모델 클래스를 즉시 생성하도록 보장.
 * 수정: IDE 및 Gradle 플러그인 모두에서 Windows 경로 지원.

## [0.1.2] - 2016-02-13 {id="012-2016-02-13"}
[0.1.2]: https://github.com/sqldelight/sqldelight/releases/tag/0.1.2

 * 수정: 대부분의 프로젝트에서 Gradle 플러그인을 사용할 수 없게 만들던 코드 제거.
 * 수정: Antlr 런타임에 대해 누락된 컴파일러 의존성 추가.

## [0.1.1] - 2016-02-12 {id="011-2016-02-12"}
[0.1.1]: https://github.com/sqldelight/sqldelight/releases/tag/0.1.1

 * 수정: Gradle 플러그인이 자체 버전과 동일한 런타임 버전을 참조하도록 보장.

## [0.1.0] - 2016-02-12 {id="010-2016-02-12"}
[0.1.0]: https://github.com/sqldelight/sqldelight/releases/tag/0.1.0

최초 릴리즈.