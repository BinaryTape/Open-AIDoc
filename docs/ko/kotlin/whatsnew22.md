[//]: # (title: Kotlin 2.2.0의 새로운 기능)

<web-summary>새로운 언어 기능, Kotlin Multiplatform, JVM, Native, JS, Wasm 업데이트, Gradle 및 Maven용 빌드 도구 지원을 다루는 Kotlin 2.2.0 릴리스 노트를 확인해 보세요.</web-summary>

_[출시일: 2025년 6월 23일](releases.md#release-history)_

Kotlin 2.2.0이 출시되었습니다! 주요 하이라이트는 다음과 같습니다.

* **언어**: [컨텍스트 파라미터(Context parameters)](#preview-of-context-parameters)를 포함한 새로운 언어 기능이 프리뷰로 제공됩니다. 가드 조건(Guard conditions), 비지역(Non-local) break 및 continue, 다중 달러 보간법(Multi-dollar interpolation) 등 [이전에 실험적이었던 여러 기능이 이제 Stable로 전환](#stable-features-guard-conditions-non-local-break-and-continue-and-multi-dollar-interpolation)되었습니다.
* **Kotlin 컴파일러**: [컴파일러 경고의 통합 관리](#kotlin-compiler-unified-management-of-compiler-warnings).
* **Kotlin/JVM**: [인터페이스 함수의 기본 메서드(Default method) 생성 방식 변경](#changes-to-default-method-generation-for-interface-functions).
* **Kotlin/Native**: [LLVM 19 지원 및 메모리 소비 추적 및 조정을 위한 새로운 기능](#kotlin-native).
* **Kotlin/Wasm**: [분리된 Wasm 타깃](#build-infrastructure-for-wasm-target-separated-from-javascript-target) 및 [프로젝트별 Binaryen 구성](#per-project-binaryen-configuration) 지원.
* **Kotlin/JS**: [`@JsPlainObject` 인터페이스에 대해 생성되는 `copy()` 메서드 수정](#fix-for-copy-in-jsplainobject-interfaces).
* **Gradle**: [Kotlin Gradle 플러그인에 바이너리 호환성 검증(Binary compatibility validation) 포함](#binary-compatibility-validation-included-in-kotlin-gradle-plugin).
* **표준 라이브러리**: [안정화된(Stable) Base64 및 HexFormat API](#stable-base64-encoding-and-decoding).
* **문서**: [Kotlin 문서의 중요한 개선 사항](#documentation-updates).

Kotlin 언어 발전(Language Evolution) 팀이 새로운 기능에 대해 논의하고 질문에 답하는 영상도 시청하실 수 있습니다:

<video src="https://www.youtube.com/watch?v=jne3923lWtw" title="What's new in Kotlin 2.2.0"/>

> Kotlin 릴리스 주기에 대한 자세한 내용은 [Kotlin 릴리스 프로세스](releases.md)를 참고하세요.
>
{style="tip"}

## IDE 지원 {id="ide-support"}

Kotlin 2.2.0을 지원하는 Kotlin 플러그인은 최신 버전의 IntelliJ IDEA 및 Android Studio에 번들로 포함되어 있습니다.
IDE에서 Kotlin 플러그인을 별도로 업데이트할 필요가 없습니다.
빌드 스크립트에서 [Kotlin 버전을 2.2.0으로 변경](configure-build-for-eap.md#adjust-the-kotlin-version)하기만 하면 됩니다.

자세한 내용은 [새 릴리스로 업데이트](releases.md#update-to-a-new-kotlin-version)를 참고하세요.

## 언어 {id="language"}

이번 릴리스에서는 가드 조건(Guard conditions), 비지역 `break` 및 `continue`, 다중 달러 보간법이 [Stable](components-stability.md#stability-levels-explained)로 [승격](#stable-features-guard-conditions-non-local-break-and-continue-and-multi-dollar-interpolation)되었습니다.
또한, [컨텍스트 파라미터(Context parameters)](#preview-of-context-parameters) 및 [컨텍스트 감지 확인(Context-sensitive resolution)](#preview-of-context-sensitive-resolution)과 같은 몇 가지 기능이 프리뷰로 도입되었습니다.

### 컨텍스트 파라미터(Context parameters) 프리뷰 {id="preview-of-context-parameters"}
<primary-label ref="experimental-general"/> 

컨텍스트 파라미터를 사용하면 함수와 프로퍼티가 주변 컨텍스트에서 암시적으로 사용할 수 있는 종속성(의존성)을 선언할 수 있습니다.

컨텍스트 파라미터를 사용하면 일련의 함수 호출 전반에 걸쳐 공유되고 거의 변경되지 않는 서비스나 종속성 같은 값을 수동으로 전달할 필요가 없습니다.

컨텍스트 파라미터는 이전의 실험적 기능이었던 컨텍스트 수신 객체(Context receivers)를 대체합니다. 컨텍스트 수신 객체에서 컨텍스트 파라미터로 마이그레이션하려면 [블로그 게시물](https://blog.jetbrains.com/kotlin/2025/04/update-on-context-parameters/)에 설명된 대로 IntelliJ IDEA의 마이그레이션 지원 기능을 사용할 수 있습니다.

가장 큰 차이점은 컨텍스트 파라미터가 함수 본문에서 수신 객체(Receiver)로 도입되지 않는다는 점입니다. 따라서 컨텍스트가 암시적으로 사용 가능했던 컨텍스트 수신 객체와 달리, 멤버에 접근하려면 컨텍스트 파라미터의 이름을 명시적으로 사용해야 합니다.

Kotlin의 컨텍스트 파라미터는 간소화된 의존성 주입(DI), 향상된 DSL 설계 및 스코프 기반 작업을 통해 종속성 관리를 크게 개선합니다. 자세한 내용은 해당 기능의 [KEEP](https://github.com/Kotlin/KEEP/blob/context-parameters/proposals/context-parameters.md)을 참고하세요.

#### 컨텍스트 파라미터 선언 방법 {id="how-to-declare-context-parameters"}

`context` 키워드 뒤에 `name: Type` 형식의 파라미터 목록을 지정하여 프로퍼티와 함수에 대한 컨텍스트 파라미터를 선언할 수 있습니다. 다음은 `UserService` 인터페이스에 대한 종속성을 사용하는 예제입니다:

```kotlin
// UserService는 컨텍스트에서 필요한 종속성을 정의합니다
interface UserService {
    fun log(message: String)
    fun findUserById(id: Int): String
}

// 컨텍스트 파라미터가 있는 함수 선언
context(users: UserService)
fun outputMessage(message: String) {
    // 컨텍스트의 log 사용
    users.log("Log: $message")
}

// 컨텍스트 파라미터가 있는 프로퍼티 선언
context(users: UserService)
val firstUser: String
    // 컨텍스트의 findUserById 사용    
    get() = users.findUserById(1)
```

컨텍스트 파라미터 이름으로 `_`를 사용할 수 있습니다. 이 경우 해당 파라미터의 값은 심볼 해석(Resolution)에는 사용되지만 블록 내부에서 이름으로 접근할 수는 없습니다:

```kotlin
// 컨텍스트 파라미터 이름으로 "_" 사용
context(_: UserService)
fun logWelcome() {
    // UserService에서 적절한 log 함수를 찾음
    outputMessage("Welcome!")
}
```

#### 컨텍스트 파라미터 활성화 방법 {id="how-to-enable-context-parameters"}

프로젝트에서 컨텍스트 파라미터를 활성화하려면 명령줄에서 다음 컴파일러 옵션을 사용하세요:

```Bash
-Xcontext-parameters
```

또는 Gradle 빌드 파일의 `compilerOptions {}` 블록에 추가하세요:

```kotlin
// build.gradle.kts
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xcontext-parameters")
    }
}
```

> `-Xcontext-receivers`와 `-Xcontext-parameters` 컴파일러 옵션을 동시에 지정하면 오류가 발생합니다.
>
{style="warning"}

#### 피드백 보내기 {id="leave-your-feedback"}

이 기능은 향후 Kotlin 릴리스에서 안정화되고 개선될 예정입니다.
이슈 트래커인 [YouTrack](https://youtrack.jetbrains.com/issue/KT-10468/Context-Parameters-expanding-extension-receivers-to-work-with-scopes)을 통해 여러분의 피드백을 공유해 주세요.

### 컨텍스트 감지 확인(Context-sensitive resolution) 프리뷰 {id="preview-of-context-sensitive-resolution"}
<primary-label ref="experimental-general"/> 

Kotlin 2.2.0에서는 컨텍스트 감지 확인(Context-sensitive resolution)의 프리뷰 구현을 도입합니다.

이 기능에 대한 개요는 다음 영상에서 확인할 수 있습니다:

<video src="https://www.youtube.com/v/aF8RYQrJI8Q" title="Context-sensitive resolution in Kotlin 2.2.0"/>

이전에는 컨텍스트에서 타입을 유추할 수 있는 경우에도 enum 엔트리나 sealed 클래스 멤버의 전체 이름을 작성해야 했습니다.
예를 들면 다음과 같습니다:

```kotlin
enum class Problem {
    CONNECTION, AUTHENTICATION, DATABASE, UNKNOWN
}

fun message(problem: Problem): String = when (problem) {
    Problem.CONNECTION -> "connection"
    Problem.AUTHENTICATION -> "authentication"
    Problem.DATABASE -> "database"
    Problem.UNKNOWN -> "unknown"
}
```

이제 컨텍스트 감지 확인을 사용하면 예상되는 타입을 알 수 있는 컨텍스트에서 타입 이름을 생략할 수 있습니다:

```kotlin
enum class Problem {
    CONNECTION, AUTHENTICATION, DATABASE, UNKNOWN
}

// 알려진 problem 타입에 따라 enum 엔트리를 해석함
fun message(problem: Problem): String = when (problem) {
    CONNECTION -> "connection"
    AUTHENTICATION -> "authentication"
    DATABASE -> "database"
    UNKNOWN -> "unknown"
}
```

컴파일러는 이러한 문맥적 타입 정보를 사용하여 올바른 멤버를 확인합니다. 이 정보에는 다음 항목들이 포함됩니다:

* `when` 표현식의 대상(Subject)
* 명시적 반환 타입
* 선언된 변수 타입
* 타입 검사(`is`) 및 캐스트(`as`)
* sealed 클래스 계층 구조의 알려진 타입
* 파라미터의 선언된 타입

> 컨텍스트 감지 확인은 함수, 파라미터가 있는 프로퍼티, 수신 객체가 있는 확장 프로퍼티에는 적용되지 않습니다.
>
{style="note"}

프로젝트에서 컨텍스트 감지 확인을 사용해 보려면 명령줄에서 다음 컴파일러 옵션을 사용하세요:

```bash
-Xcontext-sensitive-resolution
```

또는 Gradle 빌드 파일의 `compilerOptions {}` 블록에 추가하세요:

```kotlin
// build.gradle.kts
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xcontext-sensitive-resolution")
    }
}
```

향후 Kotlin 릴리스에서 이 기능을 안정화하고 개선할 계획이며, 이슈 트래커인 [YouTrack](https://youtrack.jetbrains.com/issue/KT-16768/Context-sensitive-resolution)을 통한 피드백을 환영합니다.

### 어노테이션 사용 지점 대상(Use-site targets) 기능 프리뷰 {id="preview-of-features-for-annotation-use-site-targets"}
<primary-label ref="experimental-general"/>

Kotlin 2.2.0에서는 어노테이션 사용 지점 대상(Use-site targets) 작업을 더욱 편리하게 해주는 두 가지 기능을 선보입니다.

#### 프로퍼티를 위한 `@all` 메타 타깃 {id="all-meta-target-for-properties"}
<primary-label ref="experimental-general"/>

Kotlin을 사용하면 선언의 특정 부분([사용 지점 대상(Use-site targets)](annotations.md#annotation-use-site-targets))에 어노테이션을 지정할 수 있습니다.
그러나 각 대상을 개별적으로 어노테이션하는 것은 복잡하고 오류가 발생하기 쉬웠습니다:

```kotlin
data class User(
    val username: String,

    @param:Email      // 생성자 파라미터
    @field:Email      // 백킹 필드(Backing field)
    @get:Email        // 게터 메서드
    @property:Email   // Kotlin 프로퍼티 참조
    val email: String,
) {
    @field:Email
    @get:Email
    @property:Email
    val secondaryEmail: String? = null
}
```

이를 단순화하기 위해 Kotlin은 프로퍼티를 위한 새로운 `@all` 메타 타깃을 도입했습니다.
이 기능은 컴파일러에게 프로퍼티의 모든 관련 부분에 어노테이션을 적용하도록 지시합니다. `@all`을 사용하면 다음 대상에 어노테이션 적용을 시도합니다:

* **`param`**: 주 생성자에 선언된 경우 생성자 파라미터.

* **`property`**: Kotlin 프로퍼티 자체.

* **`field`**: 백킹 필드(존재하는 경우).

* **`get`**: 게터 메서드.

* **`setparam`**: 프로퍼티가 `var`로 정의된 경우 세터 메서드의 파라미터.

* **`RECORD_COMPONENT`**: 클래스가 `@JvmRecord`인 경우 어노테이션이 [Java 레코드 컴포넌트](#improved-support-for-annotating-jvm-records)에 적용됩니다. 이 동작은 레코드 컴포넌트의 어노테이션을 처리하는 Java의 방식과 유사합니다.

컴파일러는 해당 프로퍼티에 적용 가능한 대상에만 어노테이션을 적용합니다.

아래 예제에서 `@Email` 어노테이션은 각 프로퍼티의 모든 관련 대상에 적용됩니다:

```kotlin
data class User(
    val username: String,

    // @Email을 param, property, field,
    // get 및 setparam(var인 경우)에 적용
    @all:Email val email: String,
) {
    // @Email을 property, field 및 get에 적용
    // (생성자에 없으므로 param은 없음)
    @all:Email val secondaryEmail: String? = null
}
```

주 생성자 내부 및 외부의 모든 프로퍼티에 `@all` 메타 타깃을 사용할 수 있습니다. 그러나 `@all` 메타 타깃을 [여러 어노테이션](https://kotlinlang.org/spec/syntax-and-grammar.html#grammar-rule-annotation)과 함께 사용할 수는 없습니다.

이 새로운 기능은 문법을 단순화하고, 일관성을 보장하며, Java 레코드와의 상호 운용성을 향상시킵니다.

프로젝트에서 `@all` 메타 타깃을 활성화하려면 명령줄에서 다음 컴파일러 옵션을 사용하세요:

```Bash
-Xannotation-target-all
```

또는 Gradle 빌드 파일의 `compilerOptions {}` 블록에 추가하세요:

```kotlin
// build.gradle.kts
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xannotation-target-all")
    }
}
```

이 기능은 프리뷰 단계입니다. 문제가 발생하면 이슈 트래커인 [YouTrack](https://kotl.in/issue)에 보고해 주세요.
`@all` 메타 타깃에 대한 자세한 내용은 이 [KEEP](https://github.com/Kotlin/KEEP/blob/master/proposals/annotation-target-in-properties.md) 제안서를 참고하세요.

#### 사용 지점 어노테이션 대상을 위한 새로운 기본 적용 규칙 {id="new-defaulting-rules-for-use-site-annotation-targets"}
<primary-label ref="experimental-general"/>

Kotlin 2.2.0에서는 파라미터, 필드 및 프로퍼티로 어노테이션을 전파하기 위한 새로운 기본 규칙이 도입되었습니다.
이전에는 어노테이션이 기본적으로 `param`, `property`, `field` 중 하나에만 적용되었지만, 이제 기본값이 어노테이션에 기대되는 동작에 더 잘 부합하도록 변경되었습니다.

적용 가능한 대상이 여러 개 있는 경우 다음과 같이 하나 이상이 선택됩니다:

* 생성자 파라미터 대상(`param`)이 적용 가능한 경우 해당 대상이 사용됩니다.
* 프로퍼티 대상(`property`)이 적용 가능한 경우 해당 대상이 사용됩니다.
* `property`는 적용되지 않지만 필드 대상(`field`)이 적용 가능한 경우 `field`가 사용됩니다.

대상이 여러 개이지만 `param`, `property`, `field` 중 어느 것도 적용할 수 없는 경우 어노테이션 사용 시 오류가 발생합니다.

이 기능을 활성화하려면 Gradle 빌드 파일의 `compilerOptions {}` 블록에 추가하세요:

```kotlin
// build.gradle.kts
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xannotation-default-target=param-property")
    }
}
```

또는 컴파일러의 명령줄 인수를 사용하세요:

```Bash
-Xannotation-default-target=param-property
```

기존 동작을 사용하려는 경우 다음과 같이 할 수 있습니다:

* 특정 사례의 경우 `@Annotation` 대신 `@param:Annotation`과 같이 필요한 대상을 명시적으로 정의합니다.
* 프로젝트 전체의 경우 Gradle 빌드 파일에 다음 플래그를 사용합니다:

    ```kotlin
    // build.gradle.kts
    kotlin {
        compilerOptions {
            freeCompilerArgs.add("-Xannotation-default-target=first-only")
        }
    }
    ```

이 기능은 프리뷰 단계입니다. 문제가 발생하면 이슈 트래커인 [YouTrack](https://kotl.in/issue)에 보고해 주세요.
어노테이션 사용 지점 대상에 대한 새로운 기본 적용 규칙에 대한 자세한 내용은 이 [KEEP](https://github.com/Kotlin/KEEP/blob/master/proposals/annotation-target-in-properties.md) 제안서를 참고하세요.

### 중첩된 타입 별칭(Nested type aliases) 지원 {id="support-for-nested-type-aliases"}
<primary-label ref="beta"/>

Kotlin 2.2.0에는 다른 선언 내부에 타입 별칭을 정의하는 기능에 대한 지원이 추가되었습니다.

이 기능에 대한 개요는 다음 영상에서 확인할 수 있습니다:

<video src="https://www.youtube.com/v/1W6d45IOwWk" title="Nested type aliases in Kotlin 2.2.0"/>

이전에는 Kotlin 파일의 최상위 레벨에서만 [타입 별칭(Type aliases)](type-aliases.md)을 선언할 수 있었습니다. 즉, 내부용이거나 도메인 전용인 타입 별칭조차도 사용되는 클래스 외부에 위치해야 했습니다.

2.2.0부터는 외부 클래스의 타입 파라미터를 캡처하지 않는 한 다른 선언 내부에 타입 별칭을 정의할 수 있습니다:

```kotlin
class Dijkstra {
    typealias VisitedNodes = Set<Node>

    private fun step(visited: VisitedNodes, ...) = ...
}
```

중첩된 타입 별칭에는 타입 파라미터를 언급할 수 없는 등 몇 가지 추가 제약 조건이 있습니다. 전체 규칙 목록은 [문서](type-aliases.md#nested-type-aliases)를 확인하세요.

중첩된 타입 별칭은 캡슐화를 개선하고, 패키지 수준의 복잡함을 줄이며, 내부 구현을 단순화하여 더 깔끔하고 유지보수하기 쉬운 코드를 작성할 수 있게 해줍니다.

#### 중첩된 타입 별칭 활성화 방법 {id="how-to-enable-nested-type-aliases"}

프로젝트에서 중첩된 타입 별칭을 활성화하려면 명령줄에서 다음 컴파일러 옵션을 사용하세요:

```bash
-Xnested-type-aliases
```

또는 Gradle 빌드 파일의 `compilerOptions {}` 블록에 추가하세요:

```kotlin
// build.gradle.kts
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xnested-type-aliases")
    }
}
```

#### 피드백 공유하기 {id="share-your-feedback"}

중첩된 타입 별칭은 현재 [Beta](components-stability.md#stability-levels-explained) 상태입니다.
문제가 발생하면 이슈 트래커인 [YouTrack](https://kotl.in/issue)에 보고해 주세요. 이 기능에 대한 자세한 내용은 이 [KEEP](https://github.com/Kotlin/KEEP/blob/master/proposals/nested-typealias.md) 제안서를 참고하세요.

### Stable 기능: 가드 조건(Guard conditions), 비지역 `break` 및 `continue`, 다중 달러 보간법 {id="stable-features-guard-conditions-non-local-break-and-continue-and-multi-dollar-interpolation"}

Kotlin 2.1.0에서는 몇 가지 새로운 언어 기능이 프리뷰로 도입되었습니다.
이번 릴리스에서 다음 언어 기능들이 [Stable](components-stability.md#stability-levels-explained)로 전환되었음을 기쁘게 알려드립니다:

* [대상이 있는 `when`에서의 가드 조건(Guard conditions)](control-flow.md#guard-conditions-in-when-expressions)
* [비지역 `break` 및 `continue`](inline-functions.md#break-and-continue)
* [다중 달러 보간법: 문자열 리터럴에서의 `$` 처리 개선](strings.md#multi-dollar-string-interpolation)

[Kotlin 언어 설계 기능 및 제안서 전체 목록 보기](kotlin-language-features-and-proposals.md).

## Kotlin 컴파일러: 컴파일러 경고의 통합 관리 {id="kotlin-compiler-unified-management-of-compiler-warnings"}
<primary-label ref="experimental-general"/>

Kotlin 2.2.0에서는 새로운 컴파일러 옵션인 `-Xwarning-level`을 도입합니다. 이 옵션은 Kotlin 프로젝트에서 컴파일러 경고를 관리하는 통합된 방법을 제공하도록 설계되었습니다.

이전에는 `-nowarn`으로 모든 경고를 비활성화하거나, `-Werror`로 모든 경고를 컴파일 오류로 전환하거나, `-Wextra`로 추가 컴파일러 검사를 활성화하는 등 모듈 전체에 적용되는 일반적인 규칙만 사용할 수 있었습니다. 특정 경고에 대해 이를 조정할 수 있는 유일한 옵션은 `-Xsuppress-warning`뿐이었습니다.

새로운 솔루션을 사용하면 일관된 방식으로 일반 규칙을 재정의하고 특정 진단(Diagnostics)을 제외할 수 있습니다.

### 적용 방법 {id="how-to-apply"}

새 컴파일러 옵션의 문법은 다음과 같습니다:

```bash
-Xwarning-level=DIAGNOSTIC_NAME:(error|warning|disabled)
```

* `error`: 지정된 경고를 오류 수준으로 격상합니다.
* `warning`: 경고를 표시하며 기본적으로 활성화되어 있습니다.
* `disabled`: 모듈 전체에서 지정된 경고를 완전히 억제(Suppress)합니다.

새 컴파일러 옵션으로는 _경고(Warnings)_의 심각도(Severity) 수준만 구성할 수 있다는 점을 유의하세요.

### 사용 사례 {id="use-cases"}

새로운 솔루션을 사용하면 일반 규칙과 구체적인 규칙을 결합하여 프로젝트의 경고 보고 동작을 더욱 세밀하게 조정할 수 있습니다. 사용 사례를 선택하세요:

#### 경고 억제 {id="suppress-warnings"}

| 명령                                               | 설명                                                   |
|---------------------------------------------------|--------------------------------------------------------|
| [`-nowarn`](compiler-reference.md#nowarn)         | 컴파일 중 모든 경고를 억제합니다.                        |
| `-Xwarning-level=DIAGNOSTIC_NAME:disabled`        | 지정된 경고만 억제합니다.                               |
| `-nowarn -Xwarning-level=DIAGNOSTIC_NAME:warning` | 지정된 경고를 제외한 모든 경고를 억제합니다.             |

#### 경고를 오류로 격상 {id="raise-warnings-to-errors"}

| 명령                                               | 설명                                                         |
|---------------------------------------------------|--------------------------------------------------------------|
| [`-Werror`](compiler-reference.md#werror)         | 모든 경고를 컴파일 오류로 격상합니다.                          |
| `-Xwarning-level=DIAGNOSTIC_NAME:error`           | 지정된 경고만 오류로 격상합니다.                               |
| `-Werror -Xwarning-level=DIAGNOSTIC_NAME:warning` | 지정된 경고를 제외한 모든 경고를 오류로 격상합니다.             |

#### 추가 컴파일러 경고 활성화 {id="enable-additional-compiler-warnings"}

| 명령                                               | 설명                                                                 |
|---------------------------------------------------|----------------------------------------------------------------------|
| [`-Wextra`](compiler-reference.md#wextra)          | 참일 경우 경고를 내보내는 모든 추가 선언, 표현식 및 타입 컴파일러 검사를 활성화합니다. |
| `-Xwarning-level=DIAGNOSTIC_NAME:warning`          | 지정된 추가 컴파일러 검사만 활성화합니다.                              |
| `-Wextra -Xwarning-level=DIAGNOSTIC_NAME:disabled` | 지정된 검사를 제외한 모든 추가 검사를 활성화합니다.                    |

#### 경고 목록 {id="warning-lists"}

일반 규칙에서 제외하려는 경고가 많은 경우 [`@argfile`](compiler-reference.md#argfile)을 통해 별도의 파일에 나열할 수 있습니다.

### 피드백 보내기 {id="leave-feedback"}

새 컴파일러 옵션은 아직 [Experimental](components-stability.md#stability-levels-explained) 상태입니다. 문제가 발생하면 이슈 트래커인 [YouTrack](https://kotl.in/issue)에 보고해 주세요.

## Kotlin/JVM {id="kotlin-jvm"}

Kotlin 2.2.0은 JVM과 관련된 다양한 업데이트를 제공합니다. 이제 컴파일러가 Java 24 바이트코드를 지원하며 인터페이스 함수의 기본 메서드(Default method) 생성 방식에 변경 사항이 도입되었습니다. 또한 Kotlin 메타데이터의 어노테이션 작업이 단순화되었고, 인라인 값 클래스(Inline value classes)의 Java 상호 운용성이 향상되었으며, JVM 레코드에 대한 어노테이션 처리가 개선되었습니다.

### 인터페이스 함수의 기본 메서드 생성 방식 변경 {id="changes-to-default-method-generation-for-interface-functions"}

Kotlin 2.2.0부터 인터페이스에 선언된 함수는 별도로 구성하지 않는 한 JVM 기본 메서드(Default methods)로 컴파일됩니다.
이 변경 사항은 구현이 포함된 Kotlin의 인터페이스 함수가 바이트코드로 컴파일되는 방식에 영향을 줍니다.

이 동작은 더 이상 사용되지 않는(Deprecated) `-Xjvm-default` 옵션을 대체하는 새로운 안정(Stable) 컴파일러 옵션 `-jvm-default`에 의해 제어됩니다.

다음 값을 사용하여 `-jvm-default` 옵션의 동작을 제어할 수 있습니다:

* `enable` (기본값): 인터페이스에 기본 구현을 생성하고 서브클래스 및 `DefaultImpls` 클래스에 브리지 함수를 포함합니다. 이전 Kotlin 버전과의 바이너리 호환성을 유지하려면 이 모드를 사용하세요.
* `no-compatibility`: 인터페이스에 기본 구현만 생성합니다. 이 모드는 호환성 브리지와 `DefaultImpls` 클래스를 건너뛰므로 새 코드에 적합합니다.
* `disable`: 인터페이스의 기본 구현 생성을 비활성화합니다. 브리지 함수와 `DefaultImpls` 클래스만 생성되며, 이는 Kotlin 2.2.0 이전의 동작과 동일합니다.

`-jvm-default` 컴파일러 옵션을 구성하려면 Gradle Kotlin DSL에서 `jvmDefault` 프로퍼티를 설정하세요:

```kotlin
// build.gradle.kts
kotlin {
    compilerOptions {
        jvmDefault = JvmDefaultMode.NO_COMPATIBILITY
    }
}
```

### Kotlin 메타데이터에서 어노테이션 읽기 및 쓰기 지원 {id="support-for-reading-and-writing-annotations-in-kotlin-metadata"}
<primary-label ref="experimental-general"/>

이전에는 리플렉션이나 바이트코드 분석을 사용하여 컴파일된 JVM 클래스 파일에서 어노테이션을 읽고, 시그니처를 기반으로 메타데이터 엔트리와 수동으로 일치시켜야 했습니다.
이 프로세스는 특히 오버로드된 함수의 경우 오류가 발생하기 쉬웠습니다.

이제 Kotlin 2.2.0에서는 [](metadata-jvm.md)에서 Kotlin 메타데이터에 저장된 어노테이션을 읽을 수 있는 지원을 도입합니다.

컴파일된 파일의 메타데이터에서 어노테이션을 사용할 수 있도록 하려면 다음 컴파일러 옵션을 추가하세요:

```kotlin
-Xannotations-in-metadata
```

또는 Gradle 빌드 파일의 `compilerOptions {}` 블록에 추가하세요:

```kotlin
// build.gradle.kts
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xannotations-in-metadata")
    }
}
```

이 옵션을 활성화하면 Kotlin 컴파일러가 JVM 바이트코드와 함께 메타데이터에 어노테이션을 기록하여 `kotlin-metadata-jvm` 라이브러리에서 접근할 수 있도록 합니다.

라이브러리는 어노테이션에 접근할 수 있는 다음 API를 제공합니다:

* `KmClass.annotations`
* `KmFunction.annotations`
* `KmProperty.annotations`
* `KmConstructor.annotations`
* `KmPropertyAccessorAttributes.annotations`
* `KmValueParameter.annotations`
* `KmFunction.extensionReceiverAnnotations`
* `KmProperty.extensionReceiverAnnotations`
* `KmProperty.backingFieldAnnotations`
* `KmProperty.delegateFieldAnnotations`
* `KmEnumEntry.annotations`

이러한 API는 [Experimental](components-stability.md#stability-levels-explained) 상태입니다.
사용하려면 `@OptIn(ExperimentalAnnotationsInMetadata::class)` 어노테이션을 적용해야 합니다.

Kotlin 메타데이터에서 어노테이션을 읽는 예제는 다음과 같습니다:

```kotlin
@file:OptIn(ExperimentalAnnotationsInMetadata::class)

import kotlin.metadata.ExperimentalAnnotationsInMetadata
import kotlin.metadata.jvm.KotlinClassMetadata

annotation class Label(val value: String)

@Label("Message class")
class Message

fun main() {
    val metadata = Message::class.java.getAnnotation(Metadata::class.java)
    val kmClass = (KotlinClassMetadata.readStrict(metadata) as KotlinClassMetadata.Class).kmClass
    println(kmClass.annotations)
    // [@Label(value = StringValue("Message class"))]
}
```

> 프로젝트에서 `kotlin-metadata-jvm` 라이브러리를 사용하는 경우 어노테이션을 지원하도록 코드를 테스트하고 업데이트하는 것이 좋습니다.
> 그렇지 않으면 향후 Kotlin 버전에서 메타데이터의 어노테이션이 [기본적으로 활성화](https://youtrack.jetbrains.com/issue/KT-75736)될 때 프로젝트에서 유효하지 않거나 불완전한 메타데이터가 생성될 수 있습니다.
>
> 문제가 발생하는 경우 [이슈 트래커](https://youtrack.jetbrains.com/issue/KT-31857)에 보고해 주세요.
>
{style="warning"}

### 인라인 값 클래스의 Java 상호 운용성 향상 {id="improved-java-interop-with-inline-value-classes"}
<primary-label ref="experimental-general"/>

Kotlin 2.2.0에서는 새로운 실험적 어노테이션인 [`@JvmExposeBoxed`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.jvm/-jvm-expose-boxed/)가 도입되었습니다. 이 어노테이션을 사용하면 Java에서 [인라인 값 클래스(Inline value classes)](inline-classes.md)를 더 쉽게 사용할 수 있습니다.

이 기능에 대한 개요는 다음 영상에서 확인할 수 있습니다:

<video src="https://www.youtube.com/v/KSvq7jHr1lo" title="Exposed inline value classes for Java in Kotlin 2.2.0"/>

기본적으로 Kotlin은 인라인 값 클래스를 성능상 더 우수하지만 Java에서는 사용하기 어렵거나 불가능한 경우가 많은 **언박싱된 표현(Unboxed representations)**을 사용하도록 컴파일합니다. 예를 들면 다음과 같습니다:

```kotlin
@JvmInline value class PositiveInt(val number: Int) {
    init { require(number >= 0) }
}
```

이 경우 클래스가 언박싱되어 있기 때문에 Java에서 호출할 수 있는 생성자가 존재하지 않습니다. 또한 Java에서 `init` 블록을 트리거하여 `number`가 양수인지 확인할 수 있는 방법도 없습니다.

클래스에 `@JvmExposeBoxed`를 지정하면 Kotlin은 Java에서 직접 호출할 수 있는 공개(public) 생성자를 생성하여 `init` 블록도 실행되도록 보장합니다.

`@JvmExposeBoxed` 어노테이션을 클래스, 생성자 또는 함수 레벨에 적용하여 Java에 노출되는 대상을 세밀하게 제어할 수 있습니다.

예를 들어 다음 코드에서 확장 함수 `.timesTwoBoxed()`는 Java에서 접근할 수 **없습니다**:

```kotlin
@JvmInline
value class MyInt(val value: Int)

fun MyInt.timesTwoBoxed(): MyInt = MyInt(this.value * 2)
```

Java 코드에서 `MyInt` 클래스의 인스턴스를 생성하고 `.timesTwoBoxed()` 함수를 호출할 수 있도록 하려면 클래스와 함수 모두에 `@JvmExposeBoxed` 어노테이션을 추가하세요:

```kotlin
@JvmExposeBoxed
@JvmInline
value class MyInt(val value: Int)

@JvmExposeBoxed
fun MyInt.timesTwoBoxed(): MyInt = MyInt(this.value * 2)
```

이러한 어노테이션이 있으면 Kotlin 컴파일러는 `MyInt` 클래스에 대해 Java에서 접근 가능한 생성자를 생성합니다. 또한 값 클래스의 박싱된 형태를 사용하는 확장 함수의 오버로드도 생성합니다. 결과적으로 다음 Java 코드가 성공적으로 실행됩니다:

```java
MyInt input = new MyInt(5);
MyInt output = ExampleKt.timesTwoBoxed(input);
```

노출하려는 인라인 값 클래스의 모든 부분에 어노테이션을 일일이 지정하지 않으려는 경우 모듈 전체에 어노테이션을 효과적으로 적용할 수 있습니다. 이 동작을 모듈에 적용하려면 `-Xjvm-expose-boxed` 옵션으로 모듈을 컴파일하세요. 이 옵션으로 컴파일하면 모듈의 모든 선언에 `@JvmExposeBoxed` 어노테이션이 적용된 것과 동일한 효과를 냅니다.

이 새로운 어노테이션은 Kotlin이 내부적으로 값 클래스를 컴파일하거나 사용하는 방식을 변경하지 않으며, 기존에 컴파일된 모든 코드는 유효하게 유지됩니다. Java 상호 운용성을 향상시키는 새로운 기능이 추가될 뿐입니다. 값 클래스를 사용하는 Kotlin 코드의 성능에는 영향이 없습니다.

`@JvmExposeBoxed` 어노테이션은 멤버 함수의 박싱된 버전을 노출하고 박싱된 반환 타입을 받고자 하는 라이브러리 작성자에게 유용합니다. 인라인 값 클래스(효율적이지만 Kotlin 전용)와 데이터 클래스(Java 호환되지만 항상 박싱됨) 사이에서 고민할 필요가 없어집니다.

`@JvmExposedBoxed` 어노테이션의 작동 방식과 해결하는 문제에 대한 자세한 설명은 이 [KEEP](https://github.com/Kotlin/KEEP/blob/jvm-expose-boxed/proposals/jvm-expose-boxed.md) 제안서를 참고하세요.

### JVM 레코드 어노테이션 지원 개선 {id="improved-support-for-annotating-jvm-records"}

Kotlin은 Kotlin 1.5.0부터 [JVM 레코드](jvm-records.md)를 지원해 왔습니다. 이제 Kotlin 2.2.0에서는 특히 Java의 [`RECORD_COMPONENT`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/annotation/ElementType.html#RECORD_COMPONENT) 타깃과 관련하여 레코드 컴포넌트의 어노테이션을 처리하는 방식이 개선되었습니다.

첫째, `RECORD_COMPONENT`를 어노테이션 타깃으로 사용하려면 Kotlin(`@Target`)과 Java용 어노테이션을 수동으로 추가해야 했습니다. 이는 Kotlin의 `@Target` 어노테이션이 `RECORD_COMPONENT`를 지원하지 않기 때문입니다. 예를 들면 다음과 같습니다:

```kotlin
@Target(AnnotationTarget.CLASS, AnnotationTarget.PROPERTY)
@java.lang.annotation.Target(ElementType.CLASS, ElementType.RECORD_COMPONENT)
annotation class exampleClass
```

두 목록을 수동으로 유지 관리하는 것은 오류가 발생하기 쉬우므로, Kotlin 2.2.0에서는 Kotlin과 Java 타깃이 일치하지 않을 경우 컴파일러 경고를 도입합니다. 예를 들어 Java 타깃 목록에서 `ElementType.CLASS`를 생략하면 컴파일러에서 다음 경고를 출력합니다:

```
Incompatible annotation targets: Java target 'CLASS' missing, corresponding to Kotlin targets 'CLASS'.
```

둘째, 레코드에서 어노테이션을 전파할 때 Kotlin의 동작은 Java와 다릅니다. Java에서는 레코드 컴포넌트의 어노테이션이 백킹 필드, 게터 및 생성자 파라미터에 자동으로 적용됩니다. Kotlin은 기본적으로 이렇게 동작하지 않지만, 이제 [`@all:` 사용 지점 대상](#all-meta-target-for-properties)을 사용하여 동일한 동작을 구현할 수 있습니다.

예를 들면 다음과 같습니다:

```kotlin
@JvmRecord
data class Person(val name: String, @all:Positive val age: Int)
```

`@JvmRecord`를 `@all:`과 함께 사용하면 Kotlin은 이제 다음을 수행합니다:

* 어노테이션을 프로퍼티, 백킹 필드, 생성자 파라미터 및 게터로 전파합니다.
* 어노테이션이 Java의 `RECORD_COMPONENT`를 지원하는 경우 레코드 컴포넌트에도 어노테이션을 적용합니다.

## Kotlin/Native {id="kotlin-native"}

Kotlin 2.2.0부터 Kotlin/Native는 LLVM 19를 사용합니다. 이번 릴리스에는 메모리 소비를 추적하고 조정하도록 설계된 몇 가지 실험적 기능도 포함되어 있습니다.

### 객체별 메모리 할당(Per-object memory allocation) {id="per-object-memory-allocation"}
<primary-label ref="experimental-opt-in"/>

Kotlin/Native의 [메모리 할당자(Memory allocator)](https://github.com/JetBrains/kotlin/blob/master/kotlin-native/runtime/src/alloc/custom/README.md)는 이제 객체 단위로 메모리를 예약할 수 있습니다. 경우에 따라 엄격한 메모리 제한을 충족하거나 애플리케이션 시작 시 메모리 소비를 줄이는 데 도움이 될 수 있습니다.

새 기능은 기본 할당자 대신 시스템 메모리 할당자를 활성화했던 `-Xallocator=std` 컴파일러 옵션을 대체하도록 설계되었습니다. 이제 메모리 할당자를 전환하지 않고도 버퍼링(할당 페이징)을 비활성화할 수 있습니다.

이 기능은 현재 [Experimental](components-stability.md#stability-levels-explained) 상태입니다.
활성화하려면 `gradle.properties` 파일에 다음 옵션을 설정하세요:

```none
kotlin.native.binary.pagedAllocator=false
```

문제가 발생하면 이슈 트래커인 [YouTrack](https://kotl.in/issue)에 보고해 주세요.

### 런타임 시 Latin-1 인코딩 문자열 지원 {id="support-for-latin-1-encoded-strings-at-runtime"}
<primary-label ref="experimental-opt-in"/>

Kotlin은 이제 [JVM](https://openjdk.org/jeps/254)과 유사하게 Latin-1로 인코딩된 문자열을 지원합니다. 이를 통해 애플리케이션의 바이너리 크기를 줄이고 메모리 소비를 최적화할 수 있습니다.

기본적으로 Kotlin의 문자열은 각 문자가 2바이트로 표현되는 UTF-16 인코딩을 사용하여 저장됩니다. 경우에 따라 소스 코드에 비해 바이너리에서 문자열이 두 배의 공간을 차지하게 되며, 단순한 ASCII 파일에서 데이터를 읽을 때 디스크에 파일을 저장하는 것보다 두 배의 메모리를 소비할 수 있습니다.

반면, [Latin-1 (ISO 8859-1)](https://en.wikipedia.org/wiki/ISO/IEC_8859-1) 인코딩은 처음 256개의 유니코드 문자를 단 1바이트로 표현합니다. Latin-1 지원이 활성화되면 모든 문자가 해당 범위 내에 속하는 한 문자열이 Latin-1 인코딩으로 저장됩니다. 그렇지 않은 경우 기본 UTF-16 인코딩이 사용됩니다.

#### Latin-1 지원 활성화 방법 {id="how-to-enable-latin-1-support"}

이 기능은 현재 [Experimental](components-stability.md#stability-levels-explained) 상태입니다.
활성화하려면 `gradle.properties` 파일에 다음 옵션을 설정하세요:

```none
kotlin.native.binary.latin1Strings=true
```
#### 알려진 문제 {id="known-issues"}

이 기능이 실험적 상태인 동안에는 cinterop 확장 함수인 [`String.pin`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlinx.cinterop/pin.html), [`String.usePinned`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlinx.cinterop/use-pinned.html), [`String.refTo`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlinx.cinterop/ref-to.html)의 효율성이 떨어집니다. 이 함수들을 호출할 때마다 UTF-16으로의 자동 문자열 변환이 트리거될 수 있습니다.

Kotlin 팀은 이 기능을 구현해 준 Google의 동료들, 특히 [Sonya Valchuk](https://github.com/pyos) 님께 깊은 감사를 표합니다.

Kotlin의 메모리 소비에 대한 자세한 내용은 [문서](native-memory-manager.md#memory-consumption)를 참고하세요.

### Apple 플랫폼에서의 메모리 소비 추적 개선 {id="improved-tracking-of-memory-consumption-on-apple-platforms"}

Kotlin 2.2.0부터 Kotlin 코드에 의해 할당된 메모리에 태그가 지정됩니다. 이는 Apple 플랫폼에서 메모리 문제를 디버깅하는 데 도움이 될 수 있습니다.

애플리케이션의 높은 메모리 사용량을 조사할 때 이제 Kotlin 코드에서 예약한 메모리 양을 식별할 수 있습니다. Kotlin의 점유분은 식별자로 태그가 지정되며 Xcode Instruments의 VM Tracker와 같은 도구를 통해 추적할 수 있습니다.

이 기능은 기본적으로 활성화되어 있지만, 다음 조건이 _모두_ 충족될 때 Kotlin/Native 기본 메모리 할당자에서만 사용할 수 있습니다:

* **태깅 활성화됨**. 메모리에 유효한 식별자가 태그되어야 합니다. Apple은 240에서 255 사이의 숫자를 권장하며 기본값은 246입니다.

  `kotlin.native.binary.mmapTag=0` Gradle 프로퍼티를 설정하면 태깅이 비활성화됩니다.

* **mmap을 통한 할당**. 할당자는 `mmap` 시스템 호출을 사용하여 파일을 메모리에 매핑해야 합니다.

  `kotlin.native.binary.disableMmap=true` Gradle 프로퍼티를 설정하면 기본 할당자가 `mmap` 대신 `malloc`을 사용합니다.

* **페이징 활성화됨**. 할당 페이징(버퍼링)이 활성화되어 있어야 합니다.

  [`kotlin.native.binary.pagedAllocator=false`](#per-object-memory-allocation) Gradle 프로퍼티를 설정하면 메모리가 객체 단위로 대신 예약됩니다.

Kotlin의 메모리 소비에 대한 자세한 내용은 [문서](native-memory-manager.md#memory-consumption)를 참고하세요.

### LLVM 버전 16에서 19로 업데이트 {id="llvm-update-from-16-to-19"}

Kotlin 2.2.0에서는 LLVM 버전을 16에서 19로 업데이트했습니다.
새 버전에는 성능 향상, 버그 수정 및 보안 업데이트가 포함되어 있습니다.

이 업데이트는 코드에 영향을 주지 않아야 하지만, 문제가 발생하는 경우 [이슈 트래커](http://kotl.in/issue)에 보고해 주세요.

### Windows 7 타깃 지원 중단(Deprecated) {id="windows-7-target-deprecated"}

Kotlin 2.2.0부터 최소 지원 Windows 버전이 Windows 7에서 Windows 10으로 상향 조정되었습니다. Microsoft가 2025년 1월에 Windows 7에 대한 지원을 종료함에 따라 이 레거시 타깃을 지원 중단하기로 결정했습니다.

자세한 내용은 [](native-target-support.md)를 참고하세요.

## Kotlin/Wasm {id="kotlin-wasm"}

이번 릴리스에서는 [Wasm 타깃의 빌드 인프라가 JavaScript 타깃에서 분리](#build-infrastructure-for-wasm-target-separated-from-javascript-target)되었습니다. 또한 이제 [프로젝트 또는 모듈별로 Binaryen 도구를 구성](#per-project-binaryen-configuration)할 수 있습니다.

### Wasm 타깃 빌드 인프라의 JavaScript 타깃 분리 {id="build-infrastructure-for-wasm-target-separated-from-javascript-target"}

이전에는 `wasmJs` 타깃이 `js` 타깃과 동일한 인프라를 공유했습니다. 결과적으로 두 타깃 모두 동일한 디렉터리(`build/js`)에 호스팅되었으며 동일한 NPM 태스크와 구성을 사용했습니다.

이제 `wasmJs` 타깃은 `js` 타깃과 분리된 자체 인프라를 갖습니다. 이를 통해 Wasm 태스크와 타입을 JavaScript의 태스크 및 타입과 구별하여 독립적으로 구성할 수 있습니다.

또한 Wasm 관련 프로젝트 파일과 NPM 종속성이 이제 별도의 `build/wasm` 디렉터리에 저장됩니다.

Wasm을 위한 새로운 NPM 관련 태스크가 도입되었으며 기존 JavaScript 태스크는 이제 JavaScript 전용으로 사용됩니다:

| **Wasm 태스크**        | **JavaScript 태스크** |
|------------------------|----------------------|
| `kotlinWasmNpmInstall` | `kotlinNpmInstall`   |
| `wasmRootPackageJson`  | `rootPackageJson`    |

마찬가지로 새로운 Wasm 전용 선언이 추가되었습니다:

| **Wasm 선언**            | **JavaScript 선언**        |
|---------------------------|-----------------------------|
| `WasmNodeJsRootPlugin`    | `NodeJsRootPlugin`          |
| `WasmNodeJsPlugin`        | `NodeJsPlugin`              |
| `WasmYarnPlugin`          | `YarnPlugin`                |
| `WasmNodeJsRootExtension` | `NodeJsRootExtension`       |
| `WasmNodeJsEnvSpec`       | `NodeJsEnvSpec`             |
| `WasmYarnRootEnvSpec`     | `YarnRootEnvSpec`           |

이제 JavaScript 타깃과 독립적으로 Wasm 타깃을 작업할 수 있어 구성 프로세스가 단순화됩니다.

이 변경 사항은 기본적으로 활성화되어 있으며 추가 설정이 필요하지 않습니다.

### 프로젝트별 Binaryen 구성 {id="per-project-binaryen-configuration"}

Kotlin/Wasm에서 [프로덕션 빌드를 최적화](whatsnew20.md#optimized-production-builds-by-default-using-binaryen)하는 데 사용되는 Binaryen 도구는 이전에는 루트 프로젝트에서 한 번만 구성되었습니다.

이제 프로젝트 또는 모듈별로 Binaryen 도구를 구성할 수 있습니다. 이 변경 사항은 Gradle의 모범 사례와 일치하며 [프로젝트 격리(Project isolation)](https://docs.gradle.org/current/userguide/isolated_projects.html)와 같은 기능을 더 잘 지원하여 복잡한 빌드에서 빌드 성능과 안정성을 향상시킵니다.

또한 필요한 경우 여러 모듈에 대해 서로 다른 버전의 Binaryen을 구성할 수 있습니다.

이 기능은 기본적으로 활성화되어 있습니다. 그러나 사용자 지정 Binaryen 구성이 있는 경우 이제 루트 프로젝트뿐만 아니라 프로젝트별로 적용해야 합니다.

## Kotlin/JS {id="kotlin-js"}

이번 릴리스에서는 [`@JsPlainObject` 인터페이스의 `copy()` 함수](#fix-for-copy-in-jsplainobject-interfaces), [`@JsModule` 어노테이션이 있는 파일의 타입 별칭](#support-for-type-aliases-in-files-with-jsmodule-annotation) 및 기타 Kotlin/JS 기능이 개선되었습니다.

### `@JsPlainObject` 인터페이스의 `copy()` 수정 {id="fix-for-copy-in-jsplainobject-interfaces"}

Kotlin/JS에는 `@JsPlainObject`로 어노테이션된 인터페이스에 `copy()` 함수를 도입한 `js-plain-objects`라는 실험적 플러그인이 있습니다. `copy()` 함수를 사용하여 객체를 조작할 수 있습니다.

그러나 `copy()`의 초기 구현은 상속과 호환되지 않았으며, 이로 인해 `@JsPlainObject` 인터페이스가 다른 인터페이스를 확장할 때 문제가 발생했습니다.

일반 객체(Plain objects)에 대한 제약을 피하기 위해 `copy()` 함수가 객체 자체에서 동반 객체(Companion object)로 이동되었습니다:

```kotlin
@JsPlainObject
external interface User {
    val name: String
    val age: Int
}

fun main() {
    val user = User(name = "SomeUser", age = 21)
    // 이 구문은 더 이상 유효하지 않습니다
    val copy = user.copy(age = 35)      
    // 올바른 구문은 다음과 같습니다
    val copy = User.copy(user, age = 35)
}
```

이 변경 사항은 상속 계층 구조의 충돌을 해결하고 모호성을 제거합니다.
Kotlin 2.2.0부터 기본적으로 활성화됩니다.

### `@JsModule` 어노테이션이 있는 파일에서 타입 별칭 지원 {id="support-for-type-aliases-in-files-with-jsmodule-annotation"}

이전에는 JavaScript 모듈에서 선언을 가져오기 위해 `@JsModule`로 어노테이션된 파일이 external 선언으로만 제한되었습니다. 즉, 이러한 파일에서는 `typealias`를 선언할 수 없었습니다.

Kotlin 2.2.0부터는 `@JsModule`로 표시된 파일 내부에서 타입 별칭을 선언할 수 있습니다:

```kotlin
@file:JsModule("somepackage")
package somepackage
typealias SomeClass = Any
```

이 변경을 통해 Kotlin/JS 상호 운용성 제한 사항의 한 측면이 완화되었으며, 향후 릴리스에서 추가적인 개선이 계획되어 있습니다.

`@JsModule`이 있는 파일의 타입 별칭 지원은 기본적으로 활성화되어 있습니다.

### 멀티플랫폼 `expect` 선언에서 `@JsExport` 지원 {id="support-for-jsexport-in-multiplatform-expect-declarations"}

Kotlin Multiplatform 프로젝트에서 [`expect/actual` 메커니즘](https://kotlinlang.org/docs/multiplatform/multiplatform-expect-actual.html)을 사용할 때 공통 코드의 `expect` 선언에 `@JsExport` 어노테이션을 사용할 수 없었습니다.

이번 릴리스부터 `expect` 선언에 `@JsExport`를 직접 적용할 수 있습니다:

```kotlin
// commonMain

// 이전에는 오류가 발생했으나 이제 정상 작동함 
@JsExport
expect class WindowManager {
    fun close()
}

@JsExport
fun acceptWindowManager(manager: WindowManager) {
    ...
}

// jsMain

@JsExport
actual class WindowManager {
    fun close() {
        window.close()
    }
}
```

JavaScript 소스 세트의 해당 `actual` 구현에도 `@JsExport`를 적용해야 하며, 내보내기 가능한 타입(Exportable types)만 사용해야 합니다.

이 수정 덕분에 `commonMain`에 정의된 공유 코드를 JavaScript로 올바르게 내보낼 수 있게 되었습니다. 이제 수동 해결 방법을 사용하지 않고도 멀티플랫폼 코드를 JavaScript 사용자에게 노출할 수 있습니다.

이 변경 사항은 기본적으로 활성화되어 있습니다.

### `Promise<Unit>` 타입과 함께 `@JsExport` 사용 가능 {id="ability-to-use-jsexport-with-the-promise-unit-type"}

이전에는 `@JsExport` 어노테이션을 사용하여 `Promise<Unit>` 타입을 반환하는 함수를 내보내려고 할 때 Kotlin 컴파일러에서 오류가 발생했습니다.

`Promise<Int>`와 같은 반환 타입은 올바르게 작동했지만, TypeScript의 `Promise<void>`에 올바르게 매핑됨에도 불구하고 `Promise<Unit>`을 사용하면 "내보낼 수 없는 타입(non-exportable type)" 경고가 발생했습니다.

이 제한이 제거되었습니다. 이제 다음 코드가 오류 없이 컴파일됩니다:

```kotlin
// 이전에도 정상 작동함
@JsExport
fun fooInt(): Promise<Int> = GlobalScope.promise {
    delay(100)
    return@promise 42
}

// 이전에는 오류가 발생했으나 이제 정상 작동함
@JsExport
fun fooUnit(): Promise<Unit> = GlobalScope.promise {
    delay(100)
}
```

이 변경을 통해 Kotlin/JS 상호 운용 모델의 불필요한 제한이 제거되었습니다. 이 수정 사항은 기본적으로 활성화되어 있습니다.

## Gradle {id="gradle"}

Kotlin 2.2.0은 Gradle 7.6.3부터 8.14까지 완벽하게 호환됩니다. 최신 Gradle 릴리스 버전까지 사용할 수도 있습니다. 그러나 이 경우 지원 중단(Deprecation) 경고가 발생할 수 있으며 일부 새로운 Gradle 기능이 작동하지 않을 수 있습니다.

이번 릴리스에서 Kotlin Gradle 플러그인은 진단 기능에 대한 몇 가지 개선 사항을 제공합니다.
또한 [바이너리 호환성 검증(Binary compatibility validation)](#binary-compatibility-validation-included-in-kotlin-gradle-plugin)의 실험적 통합을 도입하여 라이브러리 작업을 더 쉽게 만들어 줍니다.

### Kotlin Gradle 플러그인에 바이너리 호환성 검증 포함 {id="binary-compatibility-validation-included-in-kotlin-gradle-plugin"}
<primary-label ref="experimental-general"/>

라이브러리 버전 간의 바이너리 호환성 검사를 더 쉽게 만들기 위해, [바이너리 호환성 검증 도구(Binary compatibility validator)](https://github.com/Kotlin/binary-compatibility-validator)의 기능을 Kotlin Gradle 플러그인(KGP)으로 이전하는 실험을 진행하고 있습니다. 토이 프로젝트에서 사용해 볼 수 있지만, 아직 프로덕션 환경에서 사용하는 것은 권장하지 않습니다.

기존의 [바이너리 호환성 검증 도구](https://github.com/Kotlin/binary-compatibility-validator)는 이 실험 기간 동안 계속 유지 관리됩니다.

Kotlin 라이브러리는 JVM 클래스 파일 또는 `klib`이라는 두 가지 바이너리 형식 중 하나를 사용할 수 있습니다. 이 두 형식은 서로 호환되지 않으므로 KGP는 각각을 개별적으로 처리합니다.

바이너리 호환성 검증 기능 세트를 활성화하려면 `build.gradle.kts` 파일의 `kotlin{}` 블록에 다음을 추가하세요:

```kotlin
// build.gradle.kts
kotlin {
    @OptIn(org.jetbrains.kotlin.gradle.dsl.abi.ExperimentalAbiValidation::class)
    abiValidation {
        // 이전 Gradle 버전과의 호환성을 위해 set() 함수를 사용합니다
        enabled.set(true)
    }
}
```

프로젝트에 바이너리 호환성을 검사하려는 모듈이 여러 개 있는 경우 각 모듈에서 기능을 별도로 구성하세요. 각 모듈은 고유한 사용자 지정 구성을 가질 수 있습니다.

활성화한 후 바이너리 호환성 문제를 확인하려면 `checkLegacyAbi` Gradle 태스크를 실행하세요. IntelliJ IDEA 또는 프로젝트 디렉터리의 명령줄에서 태스크를 실행할 수 있습니다:

```kotlin
./gradlew checkLegacyAbi
```

이 태스크는 현재 코드에서 ABI(Application Binary Interface) 덤프를 UTF-8 텍스트 파일로 생성합니다.
그런 다음 태스크는 새 덤프를 이전 릴리스의 덤프와 비교합니다. 태스크에서 차이점이 발견되면 오류로 보고합니다. 오류를 검토한 후 변경 사항을 적용하기로 결정했다면 `updateLegacyAbi` Gradle 태스크를 실행하여 참조 ABI 덤프를 업데이트할 수 있습니다.

#### 클래스 필터링 {id="filter-classes"}

이 기능을 사용하면 ABI 덤프에서 클래스를 필터링할 수 있습니다. 이름이나 이름의 일부, 또는 클래스에 지정된 어노테이션(또는 어노테이션 이름의 일부)을 기준으로 클래스를 명시적으로 포함하거나 제외할 수 있습니다.

예를 들어 다음 샘플은 `com.company` 패키지의 모든 클래스를 제외합니다:

```kotlin
// build.gradle.kts
kotlin {
    @OptIn(org.jetbrains.kotlin.gradle.dsl.abi.ExperimentalAbiValidation::class)
    abiValidation {
        filters.excluded.byNames.add("com.company.**")
    }
}
```

바이너리 호환성 검증 도구 구성에 대해 자세히 알아보려면 [KGP API 참조](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.dsl.abi/)를 살펴보세요.

#### 멀티플랫폼 제한 사항 {id="multiplatform-limitations"}

멀티플랫폼 프로젝트에서 호스트가 모든 타깃에 대한 크로스 컴파일을 지원하지 않는 경우, KGP는 다른 타깃의 ABI 덤프를 검사하여 지원되지 않는 타깃의 ABI 변경 사항을 유추하려고 시도합니다. 이 접근 방식은 나중에 모든 타깃을 컴파일할 수 **있는** 호스트로 전환할 때 잘못된 검증 실패가 발생하는 것을 방지하는 데 도움이 됩니다.

KGP가 지원되지 않는 타깃의 ABI 변경 사항을 유추하지 않도록 이 기본 동작을 변경하려면 `build.gradle.kts` 파일에 다음을 추가하세요:

```kotlin
// build.gradle.kts
kotlin {
    @OptIn(org.jetbrains.kotlin.gradle.dsl.abi.ExperimentalAbiValidation::class)
    abiValidation {
        klib {
            keepUnsupportedTargets = false
        }
    }
}
```

그러나 프로젝트에 지원되지 않는 타깃이 있는 경우 태스크가 ABI 덤프를 생성할 수 없으므로 `checkLegacyAbi` 태스크 실행이 실패합니다. 다른 타깃에서 유추된 ABI 변경 사항으로 인해 호환되지 않는 변경 사항을 놓치는 것보다 검사가 실패하는 것이 더 중요한 경우 이러한 동작이 바람직할 수 있습니다.

### Kotlin Gradle 플러그인의 콘솔 서식 있는 텍스트 출력(Rich output) 지원 {id="support-for-rich-output-in-console-for-kotlin-gradle-plugin"}

Kotlin 2.2.0에서는 Gradle 빌드 프로세스 중 콘솔에서 색상 및 기타 서식 있는 텍스트 출력을 지원하여 보고된 진단을 더 쉽게 읽고 이해할 수 있도록 했습니다.

서식 있는 텍스트 출력은 Linux 및 macOS의 지원되는 터미널 에뮬레이터에서 사용할 수 있으며, Windows에 대한 지원도 추가하기 위해 노력하고 있습니다.

![Gradle 콘솔](gradle-console-rich-output.png){width=600}

이 기능은 기본적으로 활성화되어 있지만 재정의하려는 경우 `gradle.properties` 파일에 다음 Gradle 프로퍼티를 추가하세요:

```
org.gradle.console=plain
```

이 프로퍼티와 해당 옵션에 대한 자세한 내용은 [로그 형식 사용자 지정](https://docs.gradle.org/current/userguide/command_line_interface.html#sec:command_line_customizing_log_format)에 대한 Gradle 문서를 참고하세요.

### KGP 진단에 Problems API 통합 {id="integration-of-problems-api-within-kgp-diagnostics"}

이전에는 Kotlin Gradle 플러그인(KGP)이 경고 및 오류와 같은 진단을 콘솔이나 로그에 일반 텍스트 출력으로만 보고할 수 있었습니다.

2.2.0부터 KGP는 추가 보고 메커니즘을 도입합니다. 이제 빌드 프로세스 중에 풍부하고 구조화된 문제 정보를 보고하는 표준화된 방법인 [Gradle의 Problems API](https://docs.gradle.org/current/kotlin-dsl/gradle/org.gradle.api.problems/index.html)를 사용합니다.

이제 KGP 진단을 더 쉽게 읽을 수 있으며 Gradle CLI 및 IntelliJ IDEA와 같은 다양한 인터페이스에서 더욱 일관되게 표시됩니다.

이 통합은 Gradle 8.6 이상부터 기본적으로 활성화됩니다.
API가 계속 발전하고 있으므로 최신 개선 사항을 활용하려면 최신 Gradle 버전을 사용하는 것이 좋습니다.

### `--warning-mode`와의 KGP 호환성 {id="kgp-compatibility-with-warning-mode"}

기존에 Kotlin Gradle 플러그인(KGP) 진단은 고정된 심각도 수준을 사용하여 문제를 보고했기 때문에 Gradle의 [`--warning-mode` 명령줄 옵션](https://docs.gradle.org/current/userguide/command_line_interface.html#sec:command_line_warnings)이 KGP의 오류 표시에 영향을 주지 않았습니다.

이제 KGP 진단이 `--warning-mode` 옵션과 호환되어 유연성이 향상되었습니다. 예를 들어 모든 경고를 오류로 변환하거나 경고를 완전히 비활성화할 수 있습니다.

이번 변경을 통해 KGP 진단은 선택한 경고 모드에 따라 출력을 조정합니다:

* `--warning-mode=fail`을 설정하면 `Severity.Warning` 진단이 이제 `Severity.Error`로 격상됩니다.
* `--warning-mode=none`을 설정하면 `Severity.Warning` 진단이 로깅되지 않습니다.

이 동작은 2.2.0부터 기본적으로 활성화됩니다.

`--warning-mode` 옵션을 무시하려면 `gradle.properties` 파일에 다음 Gradle 프로퍼티를 설정하세요:

```
kotlin.internal.diagnostics.ignoreWarningMode=true
```

## 새로운 실험적 빌드 도구 API (Build Tools API) {id="new-experimental-build-tools-api"}
<primary-label ref="experimental-general"/>

Gradle, Maven, Amper 등 다양한 빌드 시스템에서 Kotlin을 사용할 수 있습니다. 그러나 증분 컴파일, Kotlin 컴파일러 플러그인과의 호환성, 데몬 및 Kotlin Multiplatform과 같은 전체 기능 세트를 지원하도록 각 빌드 시스템에 Kotlin을 통합하려면 상당한 노력이 필요합니다.

이 프로세스를 단순화하기 위해 Kotlin 2.2.0에서는 새로운 실험적 빌드 도구 API(Build Tools API, BTA)를 도입합니다. BTA는 빌드 시스템과 Kotlin 컴파일러 생태계 사이에서 추상화 계층 역할을 하는 범용 API입니다. 이 접근 방식을 사용하면 각 빌드 시스템은 단일 BTA 진입점만 지원하면 됩니다.

현재 BTA는 Kotlin/JVM만 지원합니다. JetBrains의 Kotlin 팀은 이미 Kotlin Gradle 플러그인(KGP) 및 `kotlin-maven-plugin`에서 이를 사용하고 있습니다. 이러한 플러그인을 통해 BTA를 사용해 볼 수 있지만, API 자체는 아직 자체 빌드 도구 통합에 일반적으로 사용할 수 있는 준비가 되지 않았습니다. BTA 제안서에 대해 궁금하거나 피드백을 공유하고 싶다면 이 [KEEP](https://github.com/Kotlin/KEEP/issues/421) 제안서를 참고하세요.

다음에서 BTA를 사용해 보려면:

* KGP의 경우 `gradle.properties` 파일에 다음 프로퍼티를 추가하세요:

```kotlin
kotlin.compiler.runViaBuildToolsApi=true
```   

* Maven의 경우 아무것도 할 필요가 없습니다. 기본적으로 활성화되어 있습니다.

BTA는 현재 Maven 플러그인에 직접적인 이점을 제공하지는 않지만, [Kotlin 데몬 지원](https://youtrack.jetbrains.com/issue/KT-77587/Maven-Introduce-Kotlin-daemon-support-and-make-it-enabled-by-default) 및 [증분 컴파일의 안정화](https://youtrack.jetbrains.com/issue/KT-77086/Stabilize-incremental-compilation-in-Maven)와 같은 새로운 기능을 더 빠르게 제공할 수 있는 탄탄한 기반을 마련합니다.

KGP의 경우 BTA를 사용하면 이미 다음과 같은 이점이 있습니다:

* [개선된 "in process" 컴파일러 실행 전략](#improved-in-process-compiler-execution-strategy)
* [Kotlin에서 다양한 컴파일러 버전을 구성할 수 있는 유연성 향상](#flexibility-to-configure-different-compiler-versions-from-kotlin)

### 개선된 "in process" 컴파일러 실행 전략 {id="improved-in-process-compiler-execution-strategy"}

KGP는 세 가지 [Kotlin 컴파일러 실행 전략](compiler-execution-strategy.md)을 지원합니다. Gradle 데몬 프로세스 내에서 컴파일러를 실행하는 "in process" 전략은 이전에는 증분 컴파일을 지원하지 않았습니다.

이제 BTA를 사용하여 "in-process" 전략에서도 증분 컴파일을 **지원**합니다. 이를 사용하려면 `gradle.properties` 파일에 다음 프로퍼티를 추가하세요:

```kotlin
kotlin.compiler.execution.strategy=in-process
```

### Kotlin에서 다양한 컴파일러 버전을 구성할 수 있는 유연성 {id="flexibility-to-configure-different-compiler-versions-from-kotlin"}

때로는 빌드 스크립트의 지원 중단 요소를 해결하는 동안 새로운 언어 기능을 사용해 보기 위해 KGP는 이전 버전으로 유지하면서 코드에서는 더 최신 Kotlin 컴파일러 버전을 사용하고 싶을 수 있습니다. 또는 KGP 버전은 업데이트하면서 이전 Kotlin 컴파일러 버전을 유지하고 싶을 수도 있습니다.

BTA를 통해 이것이 가능해졌습니다. `build.gradle.kts` 파일에서 구성하는 방법은 다음과 같습니다:

```kotlin
// build.gradle.kts
import org.jetbrains.kotlin.buildtools.api.ExperimentalBuildToolsApi
import org.jetbrains.kotlin.gradle.ExperimentalKotlinGradlePluginApi

plugins { 
    kotlin("jvm") version "2.2.0"
}

group = "org.jetbrains.example"
version = "1.0-SNAPSHOT"

repositories { 
    mavenCentral()
}

kotlin { 
    jvmToolchain(8)
    @OptIn(ExperimentalBuildToolsApi::class, ExperimentalKotlinGradlePluginApi::class) 
    compilerVersion.set("2.1.21") // 2.2.0과 다른 버전
}

```

BTA는 이전 세 개의 주(Major) 버전과 이후 한 개의 주 버전에 대해 KGP 및 Kotlin 컴파일러 버전 구성을 지원합니다. 따라서 KGP 2.2.0에서는 Kotlin 컴파일러 버전 2.1.x, 2.0.x 및 1.9.25가 지원됩니다. KGP 2.2.0은 향후 Kotlin 컴파일러 버전인 2.2.x 및 2.3.x와도 호환됩니다.

그러나 컴파일러 플러그인과 함께 서로 다른 컴파일러 버전을 사용하면 Kotlin 컴파일러 예외가 발생할 수 있습니다. Kotlin 팀은 향후 릴리스에서 이러한 종류의 문제를 해결할 계획입니다.

이러한 플러그인으로 BTA를 사용해 보고 [KGP](https://youtrack.jetbrains.com/issue/KT-56574) 및 [Maven 플러그인](https://youtrack.jetbrains.com/issue/KT-73012) 전용 YouTrack 티켓에 피드백을 보내주세요.

## 표준 라이브러리 {id="standard-library"}

Kotlin 2.2.0에서는 [`Base64` API](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.io.encoding/-base64/) 및 [`HexFormat` API](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.text/-hex-format/)가 [Stable](components-stability.md#stability-levels-explained)로 전환되었습니다.

### 안정화된(Stable) Base64 인코딩 및 디코딩 {id="stable-base64-encoding-and-decoding"}

Kotlin 1.8.20에서는 [Base64 인코딩 및 디코딩에 대한 실험적 지원](whatsnew1820.md#support-for-base64-encoding)이 도입되었습니다.
Kotlin 2.2.0에서는 [Base64 API](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.io.encoding/-base64/)가 [Stable](components-stability.md#stability-levels-explained)로 승격되었으며, 이번 릴리스에 새로 추가된 `Base64.Pem`을 포함하여 네 가지 인코딩 체계를 지원합니다:

* [`Base64.Default`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.io.encoding/-base64/-default/)는 표준 [Base64 인코딩 체계](https://www.rfc-editor.org/rfc/rfc4648#section-4)를 사용합니다.

  > `Base64.Default`는 `Base64` 클래스의 동반 객체(Companion object)입니다.
  > 따라서 `Base64.Default.encode()` 및 `Base64.Default.decode()` 대신 `Base64.encode()` 및 `Base64.decode()`로 함수를 호출할 수 있습니다.
  >
  {style="tip"}

* [`Base64.UrlSafe`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.io.encoding/-base64/-default/-url-safe.html)는 ["URL 및 파일 이름 안전(URL and Filename safe)"](https://www.rfc-editor.org/rfc/rfc4648#section-5) 인코딩 체계를 사용합니다.
* [`Base64.Mime`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.io.encoding/-base64/-default/-mime.html)은 [MIME](https://www.rfc-editor.org/rfc/rfc2045#section-6.8) 인코딩 체계를 사용하여 인코딩 중 76자마다 줄 구분 기호를 삽입하고 디코딩 중 잘못된 문자를 건너뜁니다.
* `Base64.Pem`은 `Base64.Mime`처럼 데이터를 인코딩하지만 줄 길이를 64자로 제한합니다.

Base64 API를 사용하여 바이너리 데이터를 Base64 문자열로 인코딩하고 다시 바이트로 디코딩할 수 있습니다.

예제는 다음과 같습니다:

```kotlin
val foBytes = "fo".map { it.code.toByte() }.toByteArray()
Base64.Default.encode(foBytes) // "Zm8="
// 또는 다음과 같이 작성할 수 있습니다:
// Base64.encode(foBytes)

val foobarBytes = "foobar".map { it.code.toByte() }.toByteArray()
Base64.UrlSafe.encode(foobarBytes) // "Zm9vYmFy"

Base64.Default.decode("Zm8=") // foBytes
// 또는 다음과 같이 작성할 수 있습니다:
// Base64.decode("Zm8=")

Base64.UrlSafe.decode("Zm9vYmFy") // foobarBytes
```

JVM에서는 `.encodingWith()` 및 `.decodingWith()` 확장 함수를 사용하여 입출력 스트림으로 Base64를 인코딩 및 디코딩할 수 있습니다:

```kotlin
import kotlin.io.encoding.*
import java.io.ByteArrayOutputStream

fun main() {
    val output = ByteArrayOutputStream()
    val base64Output = output.encodingWith(Base64.Default)

    base64Output.use { stream ->
        stream.write("Hello World!!".encodeToByteArray()) 
    }

    println(output.toString())
    // SGVsbG8gV29ybGQhIQ==
}
```

### `HexFormat` API를 사용한 안정화된(Stable) 16진수 파싱 및 포맷팅 {id="stable-hexadecimal-parsing-and-formatting-with-the-hexformat-api"}

[Kotlin 1.9.0](whatsnew19.md#new-hexformat-class-to-format-and-parse-hexadecimals)에 도입된 [`HexFormat` API](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.text/-hex-format/)가 이제 [Stable](components-stability.md#stability-levels-explained)로 전환되었습니다.
이를 사용하여 숫자 값과 16진수 문자열 간의 변환을 수행할 수 있습니다.

예를 들면 다음과 같습니다:

```kotlin
fun main() {
    //sampleStart
    println(93.toHexString())
    //sampleEnd
}
```
{kotlin-runnable="true"}

자세한 내용은 [16진수 포맷 및 파싱을 위한 새로운 HexFormat 클래스](whatsnew19.md#new-hexformat-class-to-format-and-parse-hexadecimals)를 참고하세요.

## Compose 컴파일러 {id="compose-compiler"}

이번 릴리스에서 Compose 컴파일러는 Composable 함수 참조 지원을 도입하고 여러 기능 플래그의 기본값을 변경합니다.

### `@Composable` 함수 참조 지원 {id="support-for-composable-function-references"}

Compose 컴파일러는 Kotlin 2.2.0 릴리스부터 Composable 함수 참조의 선언 및 사용을 지원합니다:

```kotlin
val content: @Composable (String) -> Unit = ::Text

@Composable fun App() {
    content("My App")
}
```

Composable 함수 참조는 런타임에 Composable 람다 객체와 약간 다르게 동작합니다. 특히 Composable 람다는 `ComposableLambda` 클래스를 확장하여 건너뛰기(Skipping)를 더욱 세밀하게 제어할 수 있습니다. 반면 함수 참조는 `KCallable` 인터페이스를 구현해야 하므로 동일한 최적화를 적용할 수 없습니다.

### `PausableComposition` 기능 플래그 기본 활성화 {id="pausablecomposition-feature-flag-enabled-by-default"}

Kotlin 2.2.0부터 `PausableComposition` 기능 플래그가 기본적으로 활성화됩니다. 이 플래그는 재시작 가능한 함수(Restartable functions)에 대한 Compose 컴파일러 출력을 조정하여, 런타임에서 건너뛰기 동작을 강제 적용함으로써 각 함수를 건너뛰어 컴포지션을 효과적으로 일시 중지할 수 있도록 합니다. 이를 통해 무거운 컴포지션을 여러 프레임으로 분할할 수 있으며, 향후 릴리스에서 프리페칭(Prefetching)에 활용될 예정입니다.

이 기능 플래그를 비활성화하려면 Gradle 구성에 다음을 추가하세요:

```kotlin
// build.gradle.kts
composeCompiler {
    featureFlag = setOf(ComposeFeatureFlag.PausableComposition.disabled())
}
```

### `OptimizeNonSkippingGroups` 기능 플래그 기본 활성화 {id="optimizenonskippinggroups-feature-flag-enabled-by-default"}

Kotlin 2.2.0부터 `OptimizeNonSkippingGroups` 기능 플래그가 기본적으로 활성화됩니다. 이 최적화는 건너뛰지 않는(Non-skipping) Composable 함수에 대해 생성된 그룹 호출을 제거하여 런타임 성능을 향상시킵니다.
런타임에 눈에 띄는 동작 변경이 발생해서는 안 됩니다.

문제가 발생하는 경우 기능 플래그를 비활성화하여 이 변경으로 인해 문제가 발생하는지 확인할 수 있습니다.
문제는 [Jetpack Compose 이슈 트래커](https://issuetracker.google.com/issues/new?component=610764&template=1424126)에 보고해 주세요.

`OptimizeNonSkippingGroups` 플래그를 비활성화하려면 Gradle 구성에 다음을 추가하세요:

```kotlin
composeCompiler {
    featureFlag = setOf(ComposeFeatureFlag.OptimizeNonSkippingGroups.disabled())
}
```

### 지원 중단된(Deprecated) 기능 플래그 {id="deprecated-feature-flags"}

`StrongSkipping` 및 `IntrinsicRemember` 기능 플래그는 이제 지원 중단되었으며 향후 릴리스에서 제거될 예정입니다.
이러한 기능 플래그를 비활성화해야 하는 문제가 발생하는 경우 [Jetpack Compose 이슈 트래커](https://issuetracker.google.com/issues/new?component=610764&template=1424126)에 보고해 주세요.

## 호환성을 깨뜨리는 변경 사항(Breaking changes) 및 지원 중단(Deprecations) {id="breaking-changes-and-deprecations"}

이 섹션에서는 주목할 만한 중요한 변경 사항과 지원 중단 사항을 다룹니다. 이번 릴리스의 모든 변경 사항 및 지원 중단 사항에 대한 전체 개요는 [호환성 가이드](compatibility-guide-22.md)를 참고하세요.

* Kotlin 2.2.0부터 컴파일러는 [더 이상 `-language-version=1.6` 또는 `-language-version=1.7`을 지원하지 않습니다](compatibility-guide-22.md#drop-support-in-language-version-for-1-6-and-1-7).
  1.8 이전의 언어 기능 세트는 지원되지 않지만 언어 자체는 Kotlin 1.0과 완전한 하위 호환성을 유지합니다.
* Ant 빌드 시스템에 대한 지원이 중단되었습니다. Ant에 대한 Kotlin 지원은 오랫동안 활발히 개발되지 않았으며, 상대적으로 적은 사용자 수로 인해 추가 유지 관리 계획이 없습니다. 2.3.0에서 Ant 지원을 제거할 계획입니다.
* Kotlin 2.2.0에서는 [Gradle의 `kotlinOptions{}` 블록에 대한 지원 중단 수준을 error로 격상](compatibility-guide-22.md#deprecate-kotlinoptions-dsl)합니다. 대신 `compilerOptions{}` 블록을 사용하세요. 빌드 스크립트 업데이트에 대한 지침은 [`kotlinOptions{}`에서 `compilerOptions{}`로 마이그레이션](gradle-compiler-options.md#migrate-from-kotlinoptions-to-compileroptions)을 참고하세요.
* Kotlin 스크립팅은 여전히 Kotlin 생태계의 중요한 부분이지만, 더 나은 경험을 제공하기 위해 맞춤형 스크립팅뿐만 아니라 `gradle.kts` 및 `main.kts` 스크립트와 같은 특정 사용 사례에 집중하고 있습니다. 자세한 내용은 업데이트된 [블로그 게시물](https://blog.jetbrains.com/kotlin/2024/11/state-of-kotlin-scripting-2024/)을 확인하세요. 이에 따라 Kotlin 2.2.0에서는 다음에 대한 지원을 중단합니다:
  * REPL
  * JSR-223: 이 [JSR](https://jcp.org/en/jsr/detail?id=223)은 **Withdrawn(철회됨)** 상태이므로 JSR-223 구현은 언어 버전 1.9에서는 계속 작동하지만 향후 K2 컴파일러를 사용하도록 마이그레이션되지는 않습니다.
  * `KotlinScriptMojo` Maven 플러그인: 이 플러그인은 충분한 관심을 받지 못했습니다. 계속 사용하면 컴파일러 경고가 표시됩니다.
* 
* Kotlin 2.2.0에서 [`KotlinCompileTool`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.tasks/-kotlin-compile-tool/#)의 [`setSource()`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.tasks/-kotlin-compile-tool/set-source.html#) 함수는 이제 [기존 소스에 추가하는 대신 구성된 소스를 대체](compatibility-guide-22.md#correct-setsource-function-in-kotlincompiletool-to-replace-sources)합니다. 기존 소스를 대체하지 않고 소스를 추가하려면 [`source()`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.tasks/-kotlin-compile-tool/source.html#) 함수를 사용하세요.
* `BaseKapt`의 [`annotationProcessorOptionProviders`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.tasks/-base-kapt/annotation-processor-option-providers.html#) 타입이 [`MutableList<Any>`에서 `MutableList<CommandLineArgumentProvider>`로 변경](compatibility-guide-22.md#deprecate-basekapt-annotationprocessoroptionproviders-property)되었습니다. 현재 코드에서 목록을 단일 요소로 추가하는 경우 `add()` 함수 대신 `addAll()` 함수를 사용하세요.
* 기존 Kotlin/JS 백엔드에서 사용되던 데드 코드 제거(Dead Code Elimination, DCE) 도구가 지원 중단됨에 따라 DCE와 관련된 나머지 DSL이 Kotlin Gradle 플러그인에서 제거되었습니다:
  * `org.jetbrains.kotlin.gradle.dsl.KotlinJsDce` 인터페이스
  * `org.jetbrains.kotlin.gradle.targets.js.dsl.KotlinJsBrowserDsl.dceTask(body: Action<KotlinJsDce>)` 함수
  * `org.jetbrains.kotlin.gradle.dsl.KotlinJsDceCompilerToolOptions` 인터페이스
  * `org.jetbrains.kotlin.gradle.dsl.KotlinJsDceOptions` 인터페이스

  현재 [JS IR 컴파일러](js-ir-compiler.md)는 기본적으로 DCE를 지원하며, [`@JsExport`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.js/-js-export/) 어노테이션을 사용하여 DCE 중에 유지할 Kotlin 함수와 클래스를 지정할 수 있습니다.

* 지원 중단된 `kotlin-android-extensions` 플러그인이 [Kotlin 2.2.0에서 제거](compatibility-guide-22.md#deprecate-kotlin-android-extensions-plugin)되었습니다. `Parcelable` 구현 생성기에는 `kotlin-parcelize` 플러그인을 사용하고 합성 뷰(Synthetic views) 대신 Android Jetpack의 [뷰 바인딩(View binding)](https://developer.android.com/topic/libraries/view-binding)을 사용하세요.
* 실험적 `kotlinArtifacts` API가 [Kotlin 2.2.0에서 지원 중단](compatibility-guide-22.md#deprecate-kotlinartifacts-api)되었습니다. [최종 네이티브 바이너리를 빌드](https://kotlinlang.org/docs/multiplatform/multiplatform-build-native-binaries.html)하려면 Kotlin Gradle 플러그인에서 제공하는 최신 DSL을 사용하세요. 마이그레이션에 충분하지 않은 경우 [이 YouTrack 이슈](https://youtrack.jetbrains.com/issue/KT-74953)에 의견을 남겨주세요.
* Kotlin 1.9.0에서 지원 중단된 `KotlinCompilation.source`가 이제 [Kotlin Gradle 플러그인에서 제거](compatibility-guide-22.md#deprecate-kotlincompilation-source-api)되었습니다.
* 실험적 공통화(Commonization) 모드용 파라미터가 [Kotlin 2.2.0에서 지원 중단](compatibility-guide-22.md#deprecate-commonization-parameters)되었습니다. 유효하지 않은 컴파일 아티팩트를 삭제하려면 공통화 캐시를 지우세요.
* 지원 중단된 `konanVersion` 프로퍼티가 이제 [`CInteropProcess` 태스크에서 제거](compatibility-guide-22.md#deprecate-konanversion-in-cinteropprocess)되었습니다. 대신 `CInteropProcess.kotlinNativeVersion`을 사용하세요.
* 지원 중단된 `destinationDir` 프로퍼티를 사용하면 이제 [오류가 발생](compatibility-guide-22.md#deprecate-destinationdir-in-cinteropprocess)합니다. 대신 `CInteropProcess.destinationDirectory.set()`을 사용하세요.

## 문서 업데이트 {id="documentation-updates"}

이번 릴리스에서는 Kotlin Multiplatform 문서를 [KMP 포털](https://kotlinlang.org/docs/multiplatform/get-started.html)로 이전하는 등 주목할 만한 문서 변경 사항이 있습니다.

또한 새로운 페이지와 튜토리얼을 제작하고 기존 문서를 전면 개편했습니다.

### 신규 및 개편된 튜토리얼 {id="new-and-revamped-tutorials"}

* [Kotlin 중급 투어](kotlin-tour-welcome.md) – Kotlin에 대한 이해를 한 단계 끌어올리세요. 확장 함수, 인터페이스, 클래스 등을 언제 사용해야 하는지 알아봅니다.
* [Spring AI를 사용하는 Kotlin 앱 구축](spring-ai-guide.md) – OpenAI와 벡터 데이터베이스를 사용하여 질문에 답하는 Kotlin 앱을 만드는 방법을 알아봅니다.
* [](jvm-create-project-with-spring-boot.md) – IntelliJ IDEA의 **New Project** 마법사를 사용하여 Gradle로 Spring Boot 프로젝트를 생성하는 방법을 알아봅니다.
* [Kotlin 및 C 매핑 튜토리얼 시리즈](mapping-primitive-data-types-from-c.md) – Kotlin과 C 간에 다양한 타입과 구조가 어떻게 매핑되는지 알아봅니다.
* [C interop 및 libcurl을 사용한 앱 생성](native-app-with-c-and-libcurl.md) – libcurl C 라이브러리를 사용하여 네이티브로 실행할 수 있는 간단한 HTTP 클라이언트를 만듭니다.
* [Kotlin Multiplatform 라이브러리 만들기](https://kotlinlang.org/docs/multiplatform/create-kotlin-multiplatform-library.html) – IntelliJ IDEA를 사용하여 멀티플랫폼 라이브러리를 생성하고 게시하는 방법을 알아봅니다.
* [Ktor 및 Kotlin Multiplatform으로 풀스택 애플리케이션 구축](https://ktor.io/docs/full-stack-development-with-kotlin-multiplatform.html) – 이 튜토리얼은 이제 Fleet 대신 IntelliJ IDEA를 사용하며 Material 3와 최신 버전의 Ktor 및 Kotlin을 활용합니다.
* [Compose Multiplatform 앱에서 로컬 리소스 환경 관리](https://kotlinlang.org/docs/multiplatform/compose-resource-environment.html) – 인앱 테마 및 언어와 같은 애플리케이션의 리소스 환경을 관리하는 방법을 알아봅니다.

### 신규 및 개편된 페이지 {id="new-and-revamped-pages"}

* [AI를 위한 Kotlin 개요](kotlin-ai-apps-development-overview.md) – AI 기반 애플리케이션을 구축하기 위한 Kotlin의 기능을 살펴봅니다.
* [Dokka 마이그레이션 가이드](https://kotlinlang.org/docs/dokka-migration.html) – Dokka Gradle 플러그인 v2로 마이그레이션하는 방법을 알아봅니다.
* [](metadata-jvm.md) – JVM용으로 컴파일된 Kotlin 클래스의 메타데이터를 읽고, 수정하고, 생성하는 방법에 대한 지침을 살펴봅니다.
* [CocoaPods 통합](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-overview.html) – 튜토리얼과 샘플 프로젝트를 통해 환경을 설정하고, Pod 종속성을 추가하거나, Kotlin 프로젝트를 CocoaPod 종속성으로 사용하는 방법을 알아봅니다.
* iOS Stable 릴리스를 지원하기 위한 Compose Multiplatform의 새로운 페이지:
    * 특히 [내비게이션(Navigation)](https://kotlinlang.org/docs/multiplatform/compose-navigation.html) 및 [딥 링크(Deep linking)](https://kotlinlang.org/docs/multiplatform/compose-navigation-deep-links.html).
    * [Compose에서 레이아웃 구현](https://kotlinlang.org/docs/multiplatform/compose-layout.html).
    * [문자열 현지화](https://kotlinlang.org/docs/multiplatform/compose-localize-strings.html) 및 RTL 언어 지원과 같은 기타 i18n 페이지.
* [Compose Hot Reload](https://kotlinlang.org/docs/multiplatform/compose-hot-reload.html) – 데스크톱 타깃에서 Compose Hot Reload를 사용하는 방법과 기존 프로젝트에 추가하는 방법을 알아봅니다.
* [Exposed 마이그레이션](https://www.jetbrains.com/help/exposed/migrations.html) – 데이터베이스 스키마 변경 사항을 관리하기 위해 Exposed가 제공하는 도구에 대해 알아봅니다.

## Kotlin 2.2.0으로 업데이트하는 방법 {id="how-to-update-to-kotlin-2-2-0"}

Kotlin 플러그인은 IntelliJ IDEA 및 Android Studio에 번들 플러그인으로 배포됩니다.

새로운 Kotlin 버전으로 업데이트하려면 빌드 스크립트에서 [Kotlin 버전을 2.2.0으로 변경](releases.md#update-to-a-new-kotlin-version)하세요.