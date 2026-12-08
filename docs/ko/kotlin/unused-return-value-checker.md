[//]: # (title: 미사용 반환값 검사기)

미사용 반환값 검사기(unused return value checker)는 _무시된 결과(ignored results)_를 감지합니다.
여기서 무시된 결과란 `Unit`, `Nothing`, `Nothing?` 이외의 것을 생성하는 표현식에서 반환된 값 중 다음 어디에도 해당하지 않는 값을 의미합니다:

* 변수나 프로퍼티에 저장됨.
* 반환(return)되거나 throw됨.
* 다른 함수의 인자로 전달됨.
* 호출 또는 안전한 호출(safe call)에서 수신 객체(receiver)로 사용됨.
* `if`, `when`, `while` 등의 조건식에서 확인됨.
* 람다의 마지막 구문으로 사용됨.

검사기는 `++` 및 `--`와 같은 증감 연산이나, 오른쪽 항이 현재 함수를 종료하는 불리언 단축 평가(예: `condition || return`)에 대해서는 무시된 결과를 보고하지 않습니다.

미사용 반환값 검사기를 사용하면 함수 호출이 의미 있는 결과를 생성하지만 해당 결과가 조용히 버려지는 버그를 잡을 수 있습니다.
이를 통해 예기치 않은 동작을 방지하고 문제를 더 쉽게 추적할 수 있습니다.

다음은 문자열이 생성되었지만 사용되지 않아 검사기가 이를 무시된 결과로 보고하는 예시입니다:

```kotlin
fun formatGreeting(name: String): String {
    if (name.isBlank()) return "Hello, anonymous user!"
    if (!name.contains(' ')) {
        // 검사기에서 이 결과가 무시되었다는 경고를 보고합니다:
        // "Unused return value of 'plus'."
        "Hello, " + name.replaceFirstChar(Char::titlecase) + "!"
    }
    val [first, last] = name.split(' ')
    return "Hello, $first! Or should I call you Dr. $last?"
}
```

> 미사용 반환값 검사기에 대한 자세한 내용은 관련 [KEEP 제안서](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0412-unused-return-value-checker.md)를 참조하세요.
>
{style="note"}

## 미사용 반환값 검사기 구성하기 {id="configure-the-unused-return-value-checker"}

컴파일러가 무시된 결과를 보고하는 방식을 제어하기 위해 다음 모드 중 하나를 선택할 수 있습니다:

* `check`: 검사기를 활성화하고 [표시된 함수](#mark-functions-to-check-ignored-results)의 무시된 결과에 대해 경고를 보고합니다(기본값).
* `full`: 검사기를 활성화하고 프로젝트의 모든 함수를 [표시된 것](#mark-functions-to-check-ignored-results)으로 취급하여 무시된 결과에 대해 경고를 보고합니다.
* `disable`: 미사용 반환값 검사기를 비활성화합니다.

> 표시된 모든 함수는 그대로 전파되며, 여러분의 코드를 의존성으로 사용하는 프로젝트에서 검사기가 활성화되어 있다면 무시된 결과가 보고됩니다.
> 
{style="note"}

다른 모드를 사용하려면 빌드 설정 파일에서 구성하세요:

<tabs group="build-system">
<tab id="kotlin" title="Gradle">

`returnValueCheckerMode` Gradle DSL 프로퍼티는 검사기가 메인 소스 세트에 사용하는 모드를 제어합니다.

`returnValueCheckerModeForTests` 프로퍼티를 사용하여 비메인(non-main) 소스 세트에 대해 검사기를 별도로 구성할 수 있습니다.
예를 들어, 대규모 프로젝트에 검사기를 도입하는 동안 테스트에서는 비활성화할 수 있습니다:

```kotlin
// build.gradle.kts
import org.jetbrains.kotlin.gradle.ExperimentalKotlinGradlePluginApi
import org.jetbrains.kotlin.gradle.dsl.ReturnValueCheckerMode

@OptIn(ExperimentalKotlinGradlePluginApi::class)
kotlin {
    // 메인 소스 세트에 full 모드 사용
    returnValueCheckerMode = ReturnValueCheckerMode.Full
    
    // 비메인 소스 세트에 검사기 비활성화
    returnValueCheckerModeForTests = ReturnValueCheckerMode.Disabled
}
```

`returnValueCheckerModeForTests` 프로퍼티를 설정하지 않으면 `returnValueCheckerMode` 프로퍼티의 값을 사용합니다.

</tab>

<tab id="maven" title="Maven">

Maven 프로젝트의 경우 `pom.xml` 파일에 `-Xreturn-value-checker` 컴파일러 옵션을 추가합니다:

```xml
<!-- pom.xml -->
<plugin>
    <groupId>org.jetbrains.kotlin</groupId>
    ..
    <configuration>
        <args>
            <arg>-Xreturn-value-checker=full</arg>
        </args>
    </configuration>
</plugin>
```

</tab>
</tabs>

## 무시된 결과를 검사할 함수 표시하기 {id="mark-functions-to-check-ignored-results"}

기본 `check` 모드에서 검사기는 Kotlin 표준 라이브러리의 대부분의 함수를 포함하여 표시된 함수의 무시된 결과만 보고합니다.

> 검사기는 람다 호출에 대해서도 무시된 결과를 보고하는데, 이는 표준 라이브러리의 무시할 수 없는 `invoke()` 연산자를 사용하기 때문입니다.
>
{style="note"}

직접 작성한 코드를 표시하려면 [`@MustUseReturnValues`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin/-must-use-return-values/) 애너테이션을 사용하세요.
검사기가 적용되길 원하는 범위에 따라 파일 또는 클래스에 적용할 수 있습니다.

예를 들어 파일 전체를 표시할 수 있습니다:

```kotlin
// 검사기가 미사용 반환값을 보고하도록 이 파일의 모든 함수와 클래스를 표시합니다
@file:MustUseReturnValues

package my.project

fun someFunction(): String
```

또는 특정 클래스를 표시할 수 있습니다:

```kotlin
// 검사기가 미사용 반환값을 보고하도록 이 클래스의 모든 함수를 표시합니다
@MustUseReturnValues
class Greeter {
    fun greet(name: String): String = "Hello, $name"
}

fun someFunction(): Int = ...
```

> `full` 모드에서는 코드에 `@MustUseReturnValues` 애너테이션을 추가할 필요가 없습니다.
>
{style="note"}

## 무시된 결과에 대한 보고 억제하기 {id="suppress-reports-for-ignored-results"}

특정 함수에 [`@IgnorableReturnValue`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin/-ignorable-return-value/) 애너테이션을 달아 보고를 억제할 수 있습니다.
`MutableList.add`와 같이 결과를 무시하는 것이 흔하고 예상되는 함수에 애너테이션을 적용하세요:

```kotlin
@IgnorableReturnValue
fun <T> MutableList<T>.addAndIgnoreResult(element: T): Boolean {
    return add(element)
}
```

함수 자체에 애너테이션을 달지 않고도 경고를 억제할 수 있습니다.
이렇게 하려면 밑줄 구문(`_`)을 사용하는 특수한 이름 없는 변수에 결과를 할당하면 됩니다:

```kotlin
// 무시할 수 없는 함수
fun computeValue(): Int = 42

fun main() {

    // 경고 보고: 결과가 무시됨
    computeValue()

    // 특수한 미사용 변수를 사용하여 이 호출 위치에서만 경고를 억제함
    val _ = computeValue()
}
```

### 함수 오버라이드에서 무시된 결과 {id="ignored-results-in-function-overrides"}

함수를 오버라이드할 때, 오버라이드는 기본 선언의 애너테이션에 정의된 보고 규칙을 상속합니다.
이는 기본 선언이 Kotlin 표준 라이브러리 또는 다른 라이브러리 의존성의 일부인 경우에도 적용되므로, 검사기는 `Any.hashCode()`와 같은 함수의 오버라이드에 대해서도 무시된 결과를 보고합니다.

또한 `@IgnorableReturnValue`가 지정된 함수를 [반환값 사용이 필수인](#mark-functions-to-check-ignored-results) 다른 함수로 오버라이드할 수 없습니다.
그러나 `@MustUseReturnValues`가 지정된 클래스나 인터페이스 내에서 결과를 안전하게 무시할 수 있는 경우, 오버라이드에 `@IgnorableReturnValue`를 지정할 수 있습니다:

```kotlin
@MustUseReturnValues
interface Greeter {
    fun greet(name: String): String
}

object SilentGreeter : Greeter {
    @IgnorableReturnValue
    override fun greet(name: String): String = ""
}

fun check(g: Greeter) {
    // 경고 보고: 사용되지 않은 반환값
    g.greet("John")

    // 경고 없음
    SilentGreeter.greet("John")
}
```

## 고차 함수에서 미사용 결과 검사하기 {id="check-for-unused-results-in-higher-order-functions"}

`let` 영역 함수(scope function)와 같은 일부 고차 함수는 람다의 결과를 반환합니다.
고차 함수의 미사용 람다 결과를 검사하려면 함수의 계약(contract)에 [`returnsResultOf()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.contracts/-contract-builder/returns-result-of.html) 계약을 추가하세요.

> Kotlin 계약은 실험적(Experimental) 기능입니다. 이를 적용하려면 계약을 포함하는 함수를 선언할 때 `@OptIn(ExperimentalContracts::class)` 애너테이션을 추가하세요.
>
{style="warning"}

예시는 다음과 같습니다:

```kotlin
import kotlin.contracts.ExperimentalContracts
import kotlin.contracts.contract

@OptIn(ExperimentalContracts::class)
inline fun <T, R> T.customLet(block: (T) -> R): R {
    contract {
        returnsResultOf(block)
    }
    return block(this)
}
```

그런 다음 `.customLet()`과 같이 이 계약이 포함된 함수를 사용하여 람다 결과가 사용되는지 검사할 수 있습니다:

```kotlin
fun handleNullablePackageName(packageName: String?, builder: StringBuilder) {
    // append()의 반환값을 무시할 수 있으므로 검사기가 경고를 보고하지 않습니다
    packageName?.customLet { builder.append(it) }

    // 반환된 문자열이 사용되지 않으므로 검사기가 경고를 보고합니다
    packageName?.customLet { "kotlin.$it" }
}
```

> `returnsResultOf()` 계약은 Kotlin 컴파일러 버전 2.4.0 및 그 이전 버전에서는 읽을 수 없는 시험판 바이너리를 생성합니다.
>
{style="warning"}

## Java 애너테이션과의 상호 운용성 {id="interoperability-with-java-annotations"}

일부 Java 라이브러리는 서로 다른 애너테이션을 사용하여 유사한 메커니즘을 제공합니다.
미사용 반환값 검사기는 다음 애너테이션들을 `@MustUseReturnValues`를 사용하는 것과 동일하게 취급합니다:

* [`com.google.errorprone.annotations.CheckReturnValue`](https://errorprone.info/api/latest/com/google/errorprone/annotations/CheckReturnValue.html)
* [`edu.umd.cs.findbugs.annotations.CheckReturnValue`](https://findbugs.sourceforge.net/api/edu/umd/cs/findbugs/annotations/CheckReturnValue.html)
* [`org.jetbrains.annotations.CheckReturnValue`](https://javadoc.io/doc/org.jetbrains/annotations/latest/org/jetbrains/annotations/CheckReturnValue.html)
* [`org.springframework.lang.CheckReturnValue`](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/lang/CheckReturnValue.html)
* [`org.jooq.CheckReturnValue`](https://www.jooq.org/javadoc/latest/org.jooq/org/jooq/CheckReturnValue.html)

또한 [`com.google.errorprone.annotations.CanIgnoreReturnValue`](https://errorprone.info/api/latest/com/google/errorprone/annotations/CanIgnoreReturnValue.html)를 `@IgnorableReturnValue`를 사용하는 것과 동일하게 취급합니다.