[//]: # (title: Kotlin 2.0.0의 새로운 기능)

<web-summary>새로운 언어 기능, Kotlin Multiplatform, JVM, Native, JS, Wasm 업데이트와 Gradle 및 Maven 빌드 도구 지원을 다루는 Kotlin 2.0.0 릴리스 노트를 확인해 보세요.</web-summary>

_[출시일: 2024년 5월 21일](releases.md#release-history)_

Kotlin 2.0.0이 출시되었으며, [새로운 Kotlin K2 컴파일러](#kotlin-k2-compiler)가 안정화(Stable)되었습니다! 그 밖의 주요 하이라이트는 다음과 같습니다.

* [새로운 Compose 컴파일러 Gradle 플러그인](#new-compose-compiler-gradle-plugin)
* [invokedynamic을 사용한 람다 함수 생성](#generation-of-lambda-functions-using-invokedynamic)
* [kotlinx-metadata-jvm 라이브러리 안정화(Stable)](#the-kotlinx-metadata-jvm-library-is-stable)
* [Apple 플랫폼에서 signpost를 사용한 Kotlin/Native GC 성능 모니터링](#monitoring-gc-performance-with-signposts-on-apple-platforms)
* [Objective-C 메서드와의 Kotlin/Native 충돌 해결](#resolving-conflicts-with-objective-c-methods)
* [Kotlin/Wasm의 named export 지원](#support-for-named-export)
* [Kotlin/Wasm의 @JsExport 함수에서 부호 없는 기본형(unsigned primitive types) 지원](#support-for-unsigned-primitive-types-in-functions-with-jsexport)
* [Binaryen을 사용하여 프로덕션 빌드 기본 최적화](#optimized-production-builds-by-default-using-binaryen)
* [멀티플랫폼 프로젝트의 컴파일러 옵션을 위한 새로운 Gradle DSL](#new-gradle-dsl-for-compiler-options-in-multiplatform-projects)
* [enum 클래스 values 제네릭 함수의 안정적인 대체제 제공](#stable-replacement-of-the-enum-class-values-generic-function)
* [AutoCloseable 인터페이스 안정화(Stable)](#stable-autocloseable-interface)

Kotlin 2.0은 JetBrains 팀에게 있어 매우 중대한 이정표입니다. 이번 릴리스는 KotlinConf 2024의 핵심 주제였습니다. 흥미진진한 업데이트를 발표하고 Kotlin 언어의 최근 작업들을 소개한 오프닝 키노트를 확인해 보세요.

<video src="https://www.youtube.com/v/Ar73Axsz2YA" title="KotlinConf'24 - Keynote"/>

> Kotlin 릴리스 주기에 대한 자세한 정보는 [Kotlin 릴리스 프로세스](releases.md)를 참조하세요.
>
{style="tip"}

## IDE 지원 {id="ide-support"}

Kotlin 2.0.0을 지원하는 Kotlin 플러그인은 최신 IntelliJ IDEA 및 Android Studio에 번들로 포함되어 있습니다.
IDE에서 Kotlin 플러그인을 별도로 업데이트할 필요가 없습니다.
빌드 스크립트에서 [Kotlin 버전을 Kotlin 2.0.0으로 변경](releases.md#update-to-a-new-kotlin-version)하기만 하면 됩니다.

* IntelliJ IDEA의 Kotlin K2 컴파일러 지원에 대한 자세한 내용은 [IDE 지원](#support-in-ides)을 참조하세요.
* IntelliJ IDEA의 Kotlin 지원에 대한 자세한 내용은 [Kotlin 릴리스](releases.md#ide-support)를 참조하세요.

## Kotlin K2 컴파일러 {id="kotlin-k2-compiler"}

K2 컴파일러에 이르기까지 오랜 여정이 있었지만, 마침내 JetBrains 팀은 K2의 안정화를 발표하게 되었습니다.
Kotlin 2.0.0에서는 새로운 Kotlin K2 컴파일러가 기본으로 사용되며, 모든 타깃 플랫폼(JVM, Native, Wasm, JS)에 대해 [안정화(Stable)](components-stability.md)되었습니다. 새로운 컴파일러는 대대적인 성능 향상을 가져오고, 새로운 언어 기능 개발 속도를 높이며, Kotlin이 지원하는 모든 플랫폼을 통일하고, 멀티플랫폼 프로젝트를 위한 더 나은 아키텍처를 제공합니다.

JetBrains 팀은 엄선된 사용자 프로젝트와 내부 프로젝트에서 1,000만 줄의 코드를 성공적으로 컴파일하여 새 컴파일러의 품질을 보장했습니다. 18,000명의 개발자가 안정화 과정에 참여하여 총 80,000개의 프로젝트에서 새로운 K2 컴파일러를 테스트하고 발견된 문제를 보고했습니다.

새 컴파일러로의 마이그레이션 과정을 최대한 원활하게 진행할 수 있도록 [K2 컴파일러 마이그레이션 가이드](k2-compiler-migration-guide.md)를 준비했습니다. 이 가이드에서는 컴파일러의 다양한 이점을 설명하고, 발생할 수 있는 변경 사항을 강조하며, 필요한 경우 이전 버전으로 롤백하는 방법을 안내합니다.

[블로그 게시물](https://blog.jetbrains.com/kotlin/2024/04/k2-compiler-performance-benchmarks-and-how-to-measure-them-on-your-projects/)에서는 다양한 프로젝트에서 K2 컴파일러의 성능을 살펴보았습니다. K2 컴파일러의 실제 성능 데이터와 자체 프로젝트에서 성능 벤치마크를 수집하는 방법에 대한 지침을 확인해 보세요.

Kotlin의 수석 언어 디자이너인 Michail Zarečenskij가 Kotlin의 기능 발전과 K2 컴파일러에 대해 논의한 KotlinConf 2024 세션도 시청하실 수 있습니다.

<video src="https://www.youtube.com/v/tAGJ5zJXJ7w" title="Kotlin Language Features in 2.0 and Beyond"/>

### 현재 K2 컴파일러의 제한 사항 {id="current-k2-compiler-limitations"}

Gradle 프로젝트에서 K2를 활성화할 때, 8.3 미만 버전의 Gradle을 사용하는 프로젝트에서는 다음과 같은 경우에 영향을 미칠 수 있는 몇 가지 제한 사항이 있습니다.

* `buildSrc`의 소스 코드 컴파일
* 포함된 빌드(included builds)의 Gradle 플러그인 컴파일
* 8.3 미만의 Gradle 버전을 사용하는 프로젝트에서 다른 Gradle 플러그인을 사용하는 경우 해당 플러그인 컴파일
* Gradle 플러그인 의존성 빌드

위에서 언급한 문제가 발생하는 경우 다음과 같은 조치를 취할 수 있습니다.

* `buildSrc`, Gradle 플러그인 및 해당 의존성의 언어 버전을 설정합니다.

  ```kotlin
  kotlin {
      compilerOptions {
          languageVersion.set(org.jetbrains.kotlin.gradle.dsl.KotlinVersion.KOTLIN_1_9)
          apiVersion.set(org.jetbrains.kotlin.gradle.dsl.KotlinVersion.KOTLIN_1_9)
      }
  }
  ```

  > 특정 태스크에 대해 언어 및 API 버전을 구성하면, 이 값이 `compilerOptions` 확장에 의해 설정된 값을 덮어씁니다. 이 경우 언어 및 API 버전은 1.9보다 높아서는 안 됩니다.
  >
  {style="note"}

* 프로젝트의 Gradle 버전을 8.3 이상으로 업데이트합니다.

### 스마트 캐스트 개선 사항 {id="smart-cast-improvements"}

Kotlin 컴파일러는 특정 상황에서 객체를 자동으로 해당 타입으로 캐스팅할 수 있어 명시적으로 직접 캐스팅해야 하는 번거로움을 덜어줍니다. 이를 [스마트 캐스트(smart casting)](typecasts.md#smart-casts)라고 합니다.
이제 Kotlin K2 컴파일러는 이전보다 더 많은 시나리오에서 스마트 캐스트를 수행합니다.

Kotlin 2.0.0에서는 다음과 같은 영역에서 스마트 캐스트 관련 개선이 이루어졌습니다.

* [지역 변수 및 이후 스코프](#local-variables-and-further-scopes)
* [논리적 `or` 연산자를 사용한 타입 검사](#type-checks-with-logical-or-operator)
* [인라인 함수](#inline-functions)
* [함수 타입을 가진 프로퍼티](#properties-with-function-types)
* [예외 처리](#exception-handling)
* [증감 연산자](#increment-and-decrement-operators)

#### 지역 변수 및 이후 스코프 {id="local-variables-and-further-scopes"}

이전에는 `if` 조건 내에서 변수가 `null`이 아닌 것으로 평가되면 해당 변수가 스마트 캐스트되었습니다. 이후 이 변수에 대한 정보는 `if` 블록 스코프 내에서 계속 공유되었습니다.

그러나 변수를 `if` 조건 **외부**에서 선언한 경우에는 `if` 조건 내에서 해당 변수에 대한 정보를 사용할 수 없어 스마트 캐스트될 수 없었습니다. 이러한 동작은 `when` 표현식과 `while` 루프에서도 동일하게 나타났습니다.

Kotlin 2.0.0부터는 `if`, `when` 또는 `while` 조건에서 변수를 사용하기 전에 선언하면, 컴파일러가 수집한 해당 변수에 대한 정보가 스마트 캐스트를 위해 해당 블록에서도 접근 가능해집니다.

이는 불리언 조건을 변수로 추출하고자 할 때 유용할 수 있습니다. 변수에 의미 있는 이름을 부여하여 코드 가독성을 개선하고 나중에 코드에서 변수를 재사용할 수 있게 됩니다. 예시:

```kotlin
class Cat {
    fun purr() {
        println("Purr purr")
    }
}

fun petAnimal(animal: Any) {
    val isCat = animal is Cat
    if (isCat) {
        // Kotlin 2.0.0에서는 컴파일러가 isCat에 대한 정보에 접근할 수 있으므로,
        // animal이 Cat 타입으로 스마트 캐스트되었음을 알 수 있습니다.
        // 따라서 purr() 함수를 호출할 수 있습니다.
        // Kotlin 1.9.20에서는 컴파일러가 스마트 캐스트를 인지하지 못하므로,
        // purr() 함수를 호출하면 에러가 발생합니다.
        animal.purr()
    }
}

fun main() {
    val kitty = Cat()
    petAnimal(kitty)
    // Purr purr
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.0" id="kotlin-smart-casts-k2-local-variables" validate="false"}

#### 논리적 or 연산자를 사용한 타입 검사 {id="type-checks-with-logical-or-operator"}

Kotlin 2.0.0에서는 객체에 대한 타입 검사를 `or` 연산자(`||`)와 결합하는 경우, 가장 가까운 공통 상위 타입(common supertype)으로 스마트 캐스트됩니다. 이번 변경 이전에는 항상 `Any` 타입으로 스마트 캐스트되었습니다.

이 경우 프로퍼티에 접근하거나 함수를 호출하기 전에 이후에 수동으로 객체 타입을 다시 확인해야 했습니다. 예시:

```kotlin
interface Status {
    fun signal() {}
}

interface Ok : Status
interface Postponed : Status
interface Declined : Status

fun signalCheck(signalStatus: Any) {
    if (signalStatus is Postponed || signalStatus is Declined) {
        // signalStatus가 공통 상위 타입인 Status로 스마트 캐스트됩니다.
        signalStatus.signal()
        // Kotlin 2.0.0 이전에는 signalStatus가 Any 타입으로 
        // 스마트 캐스트되어 signal() 함수를 호출하면 
        // Unresolved reference 에러가 발생했습니다. signal() 함수는 
        // 다음과 같이 또 다른 타입 검사를 거친 후에만 성공적으로 호출될 수 있었습니다.

        // check(signalStatus is Status)
        // signalStatus.signal()
    }
}
```

> 공통 상위 타입은 유니언 타입(union type)의 **근사치**입니다. Kotlin에서는 [유니언 타입](https://en.wikipedia.org/wiki/Union_type)을 지원하지 않습니다.
>
{style="note"}

#### 인라인 함수 {id="inline-functions"}

Kotlin 2.0.0에서 K2 컴파일러는 인라인 함수를 다르게 처리하여, 다른 컴파일러 분석과 결합해 스마트 캐스트가 안전한지 여부를 판단할 수 있도록 합니다.

구체적으로, 이제 인라인 함수는 암시적인 [`callsInPlace`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.contracts/-contract-builder/calls-in-place.html) 계약(contract)을 가진 것으로 처리됩니다. 이는 인라인 함수에 전달된 모든 람다 함수가 그 자리에서(in place) 호출됨을 의미합니다. 람다 함수가 그 자리에서 호출되므로, 컴파일러는 람다 함수가 함수 본문 내에 포함된 변수에 대한 참조를 누출할 수 없음을 알 수 있습니다.

컴파일러는 이 정보와 다른 컴파일러 분석 결과를 함께 사용하여 캡처된 변수를 스마트 캐스트해도 안전한지 여부를 결정합니다. 예시:

```kotlin
interface Processor {
    fun process()
}

inline fun inlineAction(f: () -> Unit) = f()

fun nextProcessor(): Processor? = null

fun runProcessor(): Processor? {
    var processor: Processor? = null
    inlineAction {
        // Kotlin 2.0.0에서는 컴파일러가 processor가 지역 변수이고 
        // inlineAction()이 인라인 함수라는 것을 알고 있으므로, 
        // processor에 대한 참조가 누출될 수 없음을 인식합니다. 
        // 따라서 processor를 스마트 캐스트해도 안전합니다.

        // processor가 null이 아니면 processor가 스마트 캐스트됩니다.
        if (processor != null) {
            // 컴파일러는 processor가 null이 아님을 알고 있으므로 
            // 안전한 호출(safe call)이 필요하지 않습니다.
            processor.process()

            // Kotlin 1.9.20에서는 안전한 호출을 수행해야 합니다.
            // processor?.process()
        }

        processor = nextProcessor()
    }

    return processor
}
```

#### 함수 타입을 가진 프로퍼티 {id="properties-with-function-types"}

이전 버전의 Kotlin에는 함수 타입을 가진 클래스 프로퍼티가 스마트 캐스트되지 않는 버그가 있었습니다. Kotlin 2.0.0과 K2 컴파일러에서 이 동작이 수정되었습니다. 예시:

```kotlin
class Holder(val provider: (() -> Unit)?) {
    fun process() {
        // Kotlin 2.0.0에서는 provider가 null이 아니면 
        // provider가 스마트 캐스트됩니다.
        if (provider != null) {
            // 컴파일러는 provider가 null이 아님을 알고 있습니다.
            provider()

            // 1.9.20에서는 컴파일러가 provider가 null이 아니라는 사실을 
            // 알지 못하므로 에러가 발생합니다.
            // Reference has a nullable type '(() -> Unit)?', use explicit '?.invoke()' to make a function-like call instead
        }
    }
}
```

이 변경 사항은 `invoke` 연산자를 오버로드한 경우에도 적용됩니다. 예시:

```kotlin
interface Provider {
    operator fun invoke()
}

interface Processor : () -> String

class Holder(val provider: Provider?, val processor: Processor?) {
    fun process() {
        if (provider != null) {
            provider()
            // 1.9.20에서는 컴파일러가 다음과 같은 에러를 발생시킵니다.
            // Reference has a nullable type 'Provider?' use explicit '?.invoke()' to make a function-like call instead
        }
    }
}
```

#### 예외 처리 {id="exception-handling"}

Kotlin 2.0.0에서는 스마트 캐스트 정보가 `catch` 및 `finally` 블록으로 전달될 수 있도록 예외 처리가 개선되었습니다. 컴파일러가 객체가 널 가능(nullable) 타입인지 여부를 추적하므로 코드가 더욱 안전해집니다. 예시:

```kotlin
//sampleStart
fun testString() {
    var stringInput: String? = null
    // stringInput이 String 타입으로 스마트 캐스트됩니다.
    stringInput = ""
    try {
        // 컴파일러는 stringInput이 null이 아님을 알고 있습니다.
        println(stringInput.length)
        // 0

        // 컴파일러는 stringInput에 대한 이전 스마트 캐스트 정보를 취소합니다. 
        // 이제 stringInput은 String? 타입을 가집니다.
        stringInput = null

        // 예외 발생
        if (2 > 1) throw Exception()
        stringInput = ""
    } catch (exception: Exception) {
        // Kotlin 2.0.0에서는 컴파일러가 stringInput이 
        // null일 수 있음을 알고 있으므로 stringInput은 널 가능 상태를 유지합니다.
        println(stringInput?.length)
        // null

        // Kotlin 1.9.20에서는 컴파일러가 안전한 호출이 
        // 필요하지 않다고 판단하지만, 이는 잘못된 동작입니다.
    }
}

//sampleEnd
fun main() {
    testString()
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.0" id="kotlin-smart-casts-k2-exception-handling"}

#### 증감 연산자 {id="increment-and-decrement-operators"}

Kotlin 2.0.0 이전에는 증감 연산자를 사용한 후 객체의 타입이 변경될 수 있다는 점을 컴파일러가 이해하지 못했습니다. 컴파일러가 객체 타입을 정확하게 추적할 수 없었기 때문에 코드에서 참조 해결(unresolved reference) 에러가 발생할 수 있었습니다. Kotlin 2.0.0에서는 이 문제가 해결되었습니다.

```kotlin
interface Rho {
    operator fun inc(): Sigma = TODO()
}

interface Sigma : Rho {
    fun sigma() = Unit
}

interface Tau {
    fun tau() = Unit
}

fun main(input: Rho) {
    var unknownObject: Rho = input

    // unknownObject가 Tau 인터페이스를 상속하는지 확인합니다.
    // unknownObject가 Rho와 Tau 인터페이스를 모두 상속할 수도 있습니다.
    if (unknownObject is Tau) {

        // Rho 인터페이스의 오버로드된 inc() 연산자를 사용합니다.
        // Kotlin 2.0.0에서는 unknownObject의 타입이 
        // Sigma로 스마트 캐스트됩니다.
        ++unknownObject

        // Kotlin 2.0.0에서는 컴파일러가 unknownObject가 Sigma 타입을 가짐을 알고 있으므로, 
        // sigma() 함수를 성공적으로 호출할 수 있습니다.
        unknownObject.sigma()

        // Kotlin 1.9.20에서는 inc()가 호출될 때 컴파일러가 스마트 캐스트를 수행하지 않으므로 
        // 컴파일러는 여전히 unknownObject가 Tau 타입을 가지고 있다고 생각합니다. 
        // 따라서 sigma() 함수를 호출하면 컴파일 타임 에러가 발생합니다.
        
        // Kotlin 2.0.0에서는 컴파일러가 unknownObject가 Sigma 타입을 가짐을 알고 있으므로, 
        // tau() 함수를 호출하면 컴파일 타임 에러가 발생합니다.
        unknownObject.tau()
        // Unresolved reference 'tau'

        // Kotlin 1.9.20에서는 컴파일러가 unknownObject가 Tau 타입이라고 잘못 판단하므로, 
        // tau() 함수를 호출할 수 있지만 ClassCastException이 발생합니다.
    }
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.0" id="kotlin-smart-casts-k2-increment-decrement-operators" validate="false"}

### Kotlin Multiplatform 개선 사항 {id="kotlin-multiplatform-improvements"}

Kotlin 2.0.0에서는 K2 컴파일러에서 Kotlin Multiplatform과 관련된 다음과 같은 개선이 이루어졌습니다.

* [컴파일 중 공통 소스와 플랫폼 소스의 분리](#separation-of-common-and-platform-sources-during-compilation)
* [expected 선언과 actual 선언의 가시성 수준 차이 허용](#different-visibility-levels-of-expected-and-actual-declarations)

#### 컴파일 중 공통 소스와 플랫폼 소스의 분리 {id="separation-of-common-and-platform-sources-during-compilation"}

이전에는 Kotlin 컴파일러의 설계상 컴파일 타임에 공통(common) 소스 세트와 플랫폼(platform) 소스 세트를 분리된 상태로 유지하지 못했습니다. 결과적으로 공통 코드가 플랫폼 코드에 접근할 수 있어 플랫폼 간 동작 차이가 발생했습니다. 또한, 공통 코드의 일부 컴파일러 설정 및 의존성이 플랫폼 코드로 누출되기도 했습니다.

Kotlin 2.0.0에서는 새로운 Kotlin K2 컴파일러 구현 시 공통 소스 세트와 플랫폼 소스 세트 간의 엄격한 분리를 보장하도록 컴파일 체계를 재설계했습니다. 이 변경 사항은 [expected 및 actual 함수](https://kotlinlang.org/docs/multiplatform/multiplatform-expect-actual.html#expected-and-actual-functions)를 사용할 때 가장 두드러집니다. 이전에는 공통 코드에서의 함수 호출이 플랫폼 코드의 함수로 확인(resolve)되는 경우가 있었습니다. 예시:

<table>
   <tr>
       <td>공통 코드</td>
       <td>플랫폼 코드</td>
   </tr>
   <tr>
<td>

```kotlin
fun foo(x: Any) = println("common foo")

fun exampleFunction() {
    foo(42)
}
```

</td>
<td>

```kotlin
// JVM
fun foo(x: Int) = println("platform foo")

// JavaScript
// JavaScript 플랫폼에는 foo() 함수 오버로드가 없습니다.
```

</td>
</tr>
</table>

이 예제에서 공통 코드는 실행되는 플랫폼에 따라 다르게 동작합니다.

* JVM 플랫폼에서는 공통 코드에서 `foo()` 함수를 호출하면 플랫폼 코드의 `foo()` 함수가 `platform foo`로 호출됩니다.
* JavaScript 플랫폼에서는 플랫폼 코드에 해당 함수가 없으므로 공통 코드에서 `foo()` 함수를 호출하면 공통 코드의 `foo()` 함수가 `common foo`로 호출됩니다.

Kotlin 2.0.0에서는 공통 코드가 플랫폼 코드에 접근할 수 없으므로, 두 플랫폼 모두 `foo()` 함수를 공통 코드의 `foo()` 함수인 `common foo`로 올바르게 확인합니다.

플랫폼 전반의 일관된 동작 개선 외에도, IntelliJ IDEA 또는 Android Studio와 컴파일러 간의 동작 충돌이 발생하던 사례를 해결하기 위해 많은 노력을 기울였습니다. 예를 들어, [expected 및 actual 클래스](https://kotlinlang.org/docs/multiplatform/multiplatform-expect-actual.html#expected-and-actual-classes)를 사용할 때 다음과 같은 현상이 발생했습니다.

<table>
   <tr>
       <td>공통 코드</td>
       <td>플랫폼 코드</td>
   </tr>
   <tr>
<td>

```kotlin
expect class Identity {
    fun confirmIdentity(): String
}

fun common() {
    // 2.0.0 이전에는 
    // IDE 전용 에러가 발생했습니다.
    Identity().confirmIdentity()
    // RESOLUTION_TO_CLASSIFIER : Expected class
    // Identity has no default constructor.
}
```

</td>
<td>

```kotlin
actual class Identity {
    actual fun confirmIdentity() = "expect class fun: jvm"
}
```

</td>
</tr>
</table>

이 예제에서 expected 클래스 `Identity`에는 기본 생성자가 없으므로 공통 코드에서 성공적으로 호출할 수 없습니다. 이전에는 에러가 IDE에서만 보고되었고 코드는 JVM에서 여전히 성공적으로 컴파일되었습니다. 그러나 이제 컴파일러가 올바르게 에러를 보고합니다.

```none
Expected class 'expect class Identity : Any' does not have default constructor
```

##### 확인(resolution) 동작이 변경되지 않는 경우 {id="when-resolution-behavior-doesn-t-change"}

새로운 컴파일 체계로의 마이그레이션이 아직 진행 중이므로, 동일한 소스 세트 내에 있지 않은 함수를 호출할 때는 여전히 이전과 동일한 방식으로 확인됩니다. 이러한 차이는 주로 공통 코드에서 멀티플랫폼 라이브러리의 오버로드를 사용할 때 눈에 띕니다.

시그니처가 다른 두 개의 `whichFun()` 함수를 가진 라이브러리가 있다고 가정해 보겠습니다.

```kotlin
// 예제 라이브러리

// MODULE: common
fun whichFun(x: Any) = println("common function")

// MODULE: JVM
fun whichFun(x: Int) = println("platform function")
```

공통 코드에서 `whichFun()` 함수를 호출하면 라이브러리에서 가장 관련성 높은 인자 타입을 가진 함수가 확인됩니다.

```kotlin
// JVM 타깃에 대해 예제 라이브러리를 사용하는 프로젝트

// MODULE: common
fun main() {
    whichFun(2)
    // platform function
}
```

반대로 동일한 소스 세트 내에서 `whichFun()`에 대한 오버로드를 선언한 경우, 코드가 플랫폼 전용 버전에 접근할 수 없으므로 공통 코드의 함수가 확인됩니다.

```kotlin
// 예제 라이브러리를 사용하지 않는 경우

// MODULE: common
fun whichFun(x: Any) = println("common function")

fun main() {
    whichFun(2)
    // common function
}

// MODULE: JVM
fun whichFun(x: Int) = println("platform function")
```

멀티플랫폼 라이브러리와 유사하게, `commonTest` 모듈은 별도의 소스 세트에 있으므로 여전히 플랫폼 전용 코드에 접근할 수 있습니다. 따라서 `commonTest` 모듈의 함수 호출 확인은 이전 컴파일 체계와 동일하게 동작합니다.

앞으로는 이러한 남아 있는 사례들도 새로운 컴파일 체계와 더욱 일관되도록 맞출 예정입니다.

#### expected 선언과 actual 선언의 가시성 수준 차이 허용 {id="different-visibility-levels-of-expected-and-actual-declarations"}

Kotlin 2.0.0 이전에는 Kotlin Multiplatform 프로젝트에서 [expected 및 actual 선언](https://kotlinlang.org/docs/multiplatform/multiplatform-expect-actual.html)을 사용할 때 동일한 [가시성 수준(visibility level)](visibility-modifiers.md)을 가져야 했습니다.
이제 Kotlin 2.0.0에서는 actual 선언이 expected 선언보다 _더 허용적인_ 경우에 **한하여** 서로 다른 가시성 수준을 지원합니다. 예시:

```kotlin
expect internal class Attribute // 가시성이 internal임
actual class Attribute          // 기본 가시성이 public이므로 
                                // 더 허용적임
```

마찬가지로 actual 선언에서 [타입 별칭(type alias)](type-aliases.md)을 사용하는 경우, **기저 타입(underlying type)**의 가시성이 expected 선언과 같거나 더 허용적이어야 합니다. 예시:

```kotlin
expect internal class Attribute                 // 가시성이 internal임
internal actual typealias Attribute = Expanded

class Expanded                                  // 기본 가시성이 public이므로 
                                                // 더 허용적임
```

### 컴파일러 플러그인 지원 {id="compiler-plugins-support"}

현재 Kotlin K2 컴파일러는 다음의 Kotlin 컴파일러 플러그인을 지원합니다.

* [`all-open`](all-open-plugin.md)
* [AtomicFU](https://github.com/Kotlin/kotlinx-atomicfu)
* [`jvm-abi-gen`](https://github.com/JetBrains/kotlin/tree/master/plugins/jvm-abi-gen)
* [`js-plain-objects`](https://github.com/JetBrains/kotlin/tree/master/plugins/js-plain-objects)
* [kapt](whatsnew1920.md#preview-kapt-compiler-plugin-with-k2)
* [Lombok](lombok.md)
* [`no-arg`](no-arg-plugin.md)
* [Parcelize](https://plugins.gradle.org/plugin/org.jetbrains.kotlin.plugin.parcelize)
* [SAM with receiver](sam-with-receiver-plugin.md)
* [serialization](serialization.md)
* [Power-assert](power-assert.md)

또한, Kotlin K2 컴파일러는 다음을 지원합니다.

* [Kotlin 저장소로 이전된](https://android-developers.googleblog.com/2024/04/jetpack-compose-compiler-moving-to-kotlin-repository.html) [Jetpack Compose](https://developer.android.com/jetpack/compose) 컴파일러 플러그인 2.0.0.
* [KSP2](https://android-developers.googleblog.com/2023/12/ksp2-preview-kotlin-k2-standalone.html) 이후의 [Kotlin Symbol Processing (KSP) 플러그인](ksp-overview.md).

> 추가 컴파일러 플러그인을 사용하는 경우 해당 플러그인의 문서를 확인하여 K2와 호환되는지 확인하세요.
>
{style="tip"}

### 실험적 Kotlin Power-assert 컴파일러 플러그인 {id="experimental-kotlin-power-assert-compiler-plugin"}

> Kotlin Power-assert 플러그인은 [실험적(Experimental)](components-stability.md#stability-levels-explained)입니다.
> 언제든지 변경될 수 있습니다.
>
{style="warning"}

Kotlin 2.0.0에는 실험적인 Power-assert 컴파일러 플러그인이 도입되었습니다. 이 플러그인은 실패 메시지에 컨텍스트 정보를 포함하여 디버깅을 더 쉽고 효율적으로 만들어 줌으로써 테스트 작성 경험을 향상합니다.

개발자들은 효과적인 테스트를 작성하기 위해 복잡한 assertion 라이브러리를 사용해야 하는 경우가 많습니다. Power-assert 플러그인은 assertion 표현식의 중간 값을 포함하는 실패 메시지를 자동으로 생성하여 이 프로세스를 단순화합니다. 이를 통해 개발자는 테스트가 실패한 이유를 빠르게 파악할 수 있습니다.

테스트에서 assertion이 실패하면 개선된 오류 메시지에 assertion 내의 모든 변수와 하위 표현식의 값이 표시되어 조건의 어떤 부분이 실패를 유발했는지 명확하게 보여줍니다. 이는 여러 조건이 검사되는 복잡한 assertion에 특히 유용합니다.

프로젝트에서 플러그인을 활성화하려면 `build.gradle(.kts)` 파일에 구성하세요.

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
plugins {
    kotlin("multiplatform") version "2.0.0"
    kotlin("plugin.power-assert") version "2.0.0"
}

powerAssert {
    functions = listOf("kotlin.assert", "kotlin.test.assertTrue")
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
plugins {
    id 'org.jetbrains.kotlin.multiplatform' version '2.0.0'
    id 'org.jetbrains.kotlin.plugin.power-assert' version '2.0.0'
}

powerAssert {
    functions = ["kotlin.assert", "kotlin.test.assertTrue"]
}
```

</tab>
</tabs>

자세한 내용은 [Kotlin Power-assert 플러그인 문서](power-assert.md)를 참조하세요.

### Kotlin K2 컴파일러 활성화 방법 {id="how-to-enable-the-kotlin-k2-compiler"}

Kotlin 2.0.0부터는 Kotlin K2 컴파일러가 기본으로 활성화됩니다. 추가적인 조치가 필요하지 않습니다.

### Kotlin Playground에서 Kotlin K2 컴파일러 사용해 보기 {id="try-the-kotlin-k2-compiler-in-kotlin-playground"}

Kotlin Playground는 2.0.0 릴리스를 지원합니다. [직접 사용해 보세요!](https://pl.kotl.in/czuoQprce)

### IDE 지원 {id="support-in-ides"}

기본적으로 IntelliJ IDEA와 Android Studio는 코드 분석, 코드 자동 완성, 하이라이팅 및 기타 IDE 관련 기능에 여전히 이전 컴파일러를 사용합니다. IDE에서 완전한 Kotlin 2.0 경험을 누리려면 K2 모드를 활성화하세요.

IDE에서 **Settings** | **Languages & Frameworks** | **Kotlin**으로 이동하여 **Enable K2 mode** 옵션을 선택합니다.
그러면 IDE가 K2 모드를 사용하여 코드를 분석합니다.

![Enable K2 mode](k2-mode.png){width=200}

K2 모드를 활성화한 후에는 컴파일러 동작 변경으로 인해 IDE 분석 결과의 차이를 느낄 수 있습니다. 새로운 K2 컴파일러가 이전 컴파일러와 어떻게 다른지 [마이그레이션 가이드](k2-compiler-migration-guide.md)에서 알아보세요.

* K2 모드에 대한 자세한 내용은 [JetBrains 블로그](https://blog.jetbrains.com/idea/2024/11/k2-mode-becomes-stable/)에서 확인하세요.
* K2 모드에 대한 피드백을 적극적으로 수집하고 있으니 [공개 Slack 채널](https://kotlinlang.slack.com/archives/C0B8H786P)에서 여러분의 의견을 공유해 주세요.

### 새로운 K2 컴파일러에 대한 피드백 남기기 {id="leave-your-feedback-on-the-new-k2-compiler"}

여러분의 소중한 피드백을 기다립니다!

* 새로운 K2 컴파일러에서 발생하는 문제는 [이슈 트래커](https://kotl.in/issue)에 제보해 주세요.
* JetBrains가 K2 사용에 대한 익명 데이터를 수집할 수 있도록 ['사용 통계 전송(Send usage statistics)' 옵션을 활성화](https://www.jetbrains.com/help/idea/settings-usage-statistics.html)해 주세요.

## Kotlin/JVM {id="kotlin-jvm"}

2.0.0 버전부터 컴파일러는 Java 22 바이트코드를 포함하는 클래스를 생성할 수 있습니다.
또한 이번 버전에서는 다음과 같은 변경 사항이 제공됩니다.

* [invokedynamic을 사용한 람다 함수 생성](#generation-of-lambda-functions-using-invokedynamic)
* [kotlinx-metadata-jvm 라이브러리 안정화(Stable)](#the-kotlinx-metadata-jvm-library-is-stable)

### invokedynamic을 사용한 람다 함수 생성 {id="generation-of-lambda-functions-using-invokedynamic"}

Kotlin 2.0.0에서는 `invokedynamic`을 사용하여 람다 함수를 생성하는 새로운 기본 방식이 도입되었습니다. 이 변경 사항을 통해 기존의 익명 클래스 생성 방식에 비해 애플리케이션의 바이너리 크기가 줄어듭니다.

첫 번째 버전 이후 Kotlin은 람다를 익명 클래스로 생성해 왔습니다. 하지만 [Kotlin 1.5.0](whatsnew15.md#lambdas-via-invokedynamic)부터 `-Xlambdas=indy` 컴파일러 옵션을 사용하여 `invokedynamic` 생성 방식을 선택할 수 있게 되었습니다. Kotlin 2.0.0에서는 `invokedynamic`이 람다 생성의 기본 방식이 되었습니다. 이 방식은 더 가벼운 바이너리를 생성하고 Kotlin을 JVM 최적화에 맞추어 애플리케이션이 JVM 성능의 지속적인 개선과 향후 개선 사항의 혜택을 누릴 수 있도록 합니다.

현재 일반적인 람다 컴파일과 비교할 때 세 가지 제한 사항이 있습니다.

* `invokedynamic`으로 컴파일된 람다는 직렬화할 수 없습니다.
* 실험적인 [`reflect()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.reflect.jvm/reflect.html) API는 `invokedynamic`으로 생성된 람다를 지원하지 않습니다.
* 이러한 람다에서 `.toString()`을 호출하면 가독성이 떨어지는 문자열 표현이 생성됩니다.

```kotlin
fun main() {
    println({})

    // Kotlin 1.9.24 및 리플렉션 사용 시 반환값:
    // () -> kotlin.Unit
    
    // Kotlin 2.0.0에서 반환값:
    // FileKt$$Lambda$13/0x00007f88a0004608@506e1b77
}
```

기존의 람다 함수 생성 동작을 유지하려면 다음 중 하나를 수행할 수 있습니다.

* 특정 람다에 `@JvmSerializableLambda` 애너테이션을 추가합니다.
* 컴파일러 옵션 `-Xlambdas=class`를 사용하여 모듈의 모든 람다를 기존 방식으로 생성합니다.

### kotlinx-metadata-jvm 라이브러리 안정화(Stable) {id="the-kotlinx-metadata-jvm-library-is-stable"}

Kotlin 2.0.0에서 `kotlinx-metadata-jvm` 라이브러리가 [안정화(Stable)](components-stability.md#stability-levels-explained)되었습니다. 라이브러리가 `kotlin` 패키지 및 좌표로 변경되었으므로 이제 ("x"가 없는) `kotlin-metadata-jvm`으로 찾아볼 수 있습니다.

이전에는 `kotlinx-metadata-jvm` 라이브러리가 자체적인 배포 체계와 버전을 가지고 있었습니다. 이제는 Kotlin 표준 라이브러리와 동일한 하위 호환성 보장을 제공하며 Kotlin 릴리스 주기의 일부로 `kotlin-metadata-jvm` 업데이트를 빌드하고 게시합니다.

`kotlin-metadata-jvm` 라이브러리는 Kotlin/JVM 컴파일러가 생성한 바이너리 파일의 메타데이터를 읽고 수정할 수 있는 API를 제공합니다.

<!-- `kotlinx-metadata-jvm` 라이브러리에 대한 자세한 내용은 [문서](kotlin-metadata-jvm.md)를 참조하세요. -->

## Kotlin/Native {id="kotlin-native"}

이번 버전에서는 다음과 같은 변경 사항이 제공됩니다.

* [signpost를 사용한 GC 성능 모니터링](#monitoring-gc-performance-with-signposts-on-apple-platforms)
* [Objective-C 메서드와의 충돌 해결](#resolving-conflicts-with-objective-c-methods)
* [Kotlin/Native 컴파일러 인자의 로그 레벨 변경](#changed-log-level-for-compiler-arguments)
* [Kotlin/Native에 표준 라이브러리 및 플랫폼 의존성 명시적 추가](#explicitly-added-standard-library-and-platform-dependencies-to-kotlin-native)
* [Gradle 구성 캐시의 태스크 에러](#tasks-error-in-gradle-configuration-cache)

### Apple 플랫폼에서 signpost를 사용한 GC 성능 모니터링 {id="monitoring-gc-performance-with-signposts-on-apple-platforms"}

이전에는 로그를 확인하는 방법으로만 Kotlin/Native의 가비지 컬렉터(GC) 성능을 모니터링할 수 있었습니다. 그러나 이러한 로그는 iOS 앱의 성능 문제를 조사하는 데 널리 사용되는 도구 모음인 Xcode Instruments와 통합되지 않았습니다.

Kotlin 2.0.0부터 GC는 Instruments에서 사용할 수 있는 signpost로 일시 중단(pause)을 보고합니다. Signpost를 사용하면 앱 내에서 커스텀 로깅이 가능하므로, 이제 iOS 앱 성능을 디버깅할 때 GC 일시 중단이 애플리케이션 프리징과 일치하는지 확인할 수 있습니다.

GC 성능 분석에 대한 자세한 내용은 [문서](native-memory-manager.md#monitor-gc-performance)를 참조하세요.

### Objective-C 메서드와의 충돌 해결 {id="resolving-conflicts-with-objective-c-methods"}

Objective-C 메서드는 이름은 다르지만 매개변수의 개수와 타입이 같을 수 있습니다. 예를 들어 [`locationManager:didEnterRegion:`](https://developer.apple.com/documentation/corelocation/cllocationmanagerdelegate/1423560-locationmanager?language=objc)과 [`locationManager:didExitRegion:`](https://developer.apple.com/documentation/corelocation/cllocationmanagerdelegate/1423630-locationmanager?language=objc)이 있습니다. Kotlin에서는 이러한 메서드가 동일한 시그니처를 가지므로 이를 사용하려고 하면 충돌하는 오버로드 에러가 발생합니다.

이전에는 이러한 컴파일 에러를 방지하기 위해 충돌하는 오버로드를 수동으로 억제(suppress)해야 했습니다. Kotlin과 Objective-C 간의 상호 운용성을 개선하기 위해 Kotlin 2.0.0에서는 새로운 `@ObjCSignatureOverride` 애너테이션을 도입했습니다.

이 애너테이션은 인자 타입은 같지만 인자 이름이 다른 여러 함수가 Objective-C 클래스에서 상속되는 경우 충돌하는 오버로드를 무시하도록 Kotlin 컴파일러에 지시합니다.

또한 이 애너테이션을 적용하는 것이 일반적인 에러 억제보다 안전합니다. 이 애너테이션은 지원되고 테스트된 Objective-C 메서드 오버라이딩의 경우에만 사용할 수 있는 반면, 일반적인 억제는 중요한 오류를 숨겨 소리 없이 손상된 코드로 이어질 수 있기 때문입니다.

### Kotlin/Native 컴파일러 인자의 로그 레벨 변경 {id="changed-log-level-for-compiler-arguments"}

이번 릴리스에서는 `compile`, `link`, `cinterop`과 같은 Kotlin/Native Gradle 태스크의 컴파일러 인자 로그 레벨이 `info`에서 `debug`로 변경되었습니다.

`debug`를 기본값으로 사용함으로써 다른 Gradle 컴파일 태스크와 로그 레벨이 일치하게 되었으며, 모든 컴파일러 인자를 포함한 상세한 디버깅 정보를 제공합니다.

### Kotlin/Native에 표준 라이브러리 및 플랫폼 의존성 명시적 추가 {id="explicitly-added-standard-library-and-platform-dependencies-to-kotlin-native"}

이전에는 Kotlin/Native 컴파일러가 표준 라이브러리 및 플랫폼 의존성을 암시적으로 확인하여 여러 Kotlin 타깃 간에 Kotlin Gradle 플러그인이 작동하는 방식에 불일치가 발생했습니다.

이제 각 Kotlin/Native Gradle 컴파일은 `compileDependencyFiles` [컴파일 매개변수](https://kotlinlang.org/docs/multiplatform/multiplatform-dsl-reference.html#compilation-parameters)를 통해 컴파일 타임 라이브러리 경로에 표준 라이브러리 및 플랫폼 의존성을 명시적으로 포함합니다.

### Gradle 구성 캐시의 태스크 에러 {id="tasks-error-in-gradle-configuration-cache"}

Kotlin 2.0.0부터 `invocation of Task.project at execution time is unsupported`라는 메시지와 함께 구성 캐시(configuration cache) 에러가 발생할 수 있습니다.

이 에러는 `NativeDistributionCommonizerTask` 및 `KotlinNativeCompile`과 같은 태스크에서 나타납니다.

그러나 이는 오탐(false-positive) 에러입니다. 근본적인 원인은 `publish*` 태스크와 같이 Gradle 구성 캐시와 호환되지 않는 태스크가 존재하기 때문입니다.

오류 메시지가 다른 근본 원인을 가리키고 있기 때문에 이러한 불일치가 즉시 명확히 드러나지 않을 수 있습니다.

정확한 원인이 에러 보고서에 명시적으로 나타나지 않으므로, [Gradle 팀에서 이미 보고서를 수정하기 위한 이슈를 해결 중](https://github.com/gradle/gradle/issues/21290)입니다.

## Kotlin/Wasm {id="kotlin-wasm"}

Kotlin 2.0.0은 성능과 JavaScript와의 상호 운용성을 향상합니다.

* [Binaryen을 사용하여 프로덕션 빌드 기본 최적화](#optimized-production-builds-by-default-using-binaryen)
* [named export 지원](#support-for-named-export)
* [`@JsExport` 함수에서 부호 없는 기본형 지원](#support-for-unsigned-primitive-types-in-functions-with-jsexport)
* [Kotlin/Wasm의 TypeScript 선언 파일 생성](#generation-of-typescript-declaration-files-in-kotlin-wasm)
* [JavaScript 예외 포착(catch) 지원](#support-for-catching-javascript-exceptions)
* [새로운 예외 처리 제안을 옵션으로 지원](#new-exception-handling-proposal-is-now-supported-as-an-option)
* [`withWasm()` 함수를 JS 및 WASI 변형으로 분리](#the-withwasm-function-is-split-into-js-and-wasi-variants)

### Binaryen을 사용하여 프로덕션 빌드 기본 최적화 {id="optimized-production-builds-by-default-using-binaryen"}

이전의 수동 설정 접근 방식과 달리, 이제 Kotlin/Wasm 툴체인은 모든 프로젝트의 프로덕션 컴파일 중에 [Binaryen](https://github.com/WebAssembly/binaryen) 도구를 적용합니다. 측정 결과에 따르면 프로젝트의 런타임 성능이 향상되고 바이너리 크기가 줄어들 것으로 기대됩니다.

> 이 변경 사항은 프로덕션 컴파일에만 영향을 미칩니다. 개발 컴파일 프로세스는 동일하게 유지됩니다.
>
{style="note"}

### named export 지원 {id="support-for-named-export"}

이전에는 Kotlin/Wasm에서 내보낸 모든 선언을 default export를 사용하여 JavaScript로 가져왔습니다.

```javascript
// JavaScript:
import Module from "./index.mjs"

Module.add()
```

이제 `@JsExport`로 표시된 각 Kotlin 선언을 이름으로 가져올 수 있습니다.

```kotlin
// Kotlin:
@JsExport
fun add(a: Int, b: Int) = a + b
```

```javascript
// JavaScript:
import { add } from "./index.mjs"
```

Named export를 사용하면 Kotlin 모듈과 JavaScript 모듈 간에 코드를 공유하기가 더 쉬워집니다. 가독성이 향상되고 모듈 간의 의존성을 관리하는 데 도움이 됩니다.

### @JsExport 함수에서 부호 없는 기본형 지원 {id="support-for-unsigned-primitive-types-in-functions-with-jsexport"}

Kotlin 2.0.0부터 JavaScript 코드에서 Kotlin/Wasm 함수를 사용할 수 있도록 해주는 `@JsExport` 애너테이션이 붙은 함수 및 외부 선언(external declarations) 내에서 [부호 없는 기본형(unsigned primitive types)](unsigned-integer-types.md)을 사용할 수 있습니다.

이를 통해 내보낸 선언과 외부 선언 내부에서 [부호 없는 기본형](unsigned-integer-types.md)을 직접 사용하지 못했던 이전의 제한 사항을 완화할 수 있습니다. 이제 부호 없는 기본형을 반환 타입이나 매개변수 타입으로 갖는 함수를 내보낼 수 있으며, 부호 없는 기본형을 반환하거나 소비하는 외부 선언을 사용할 수 있습니다.

Kotlin/Wasm과 JavaScript의 상호 운용성에 대한 자세한 내용은 [문서](wasm-js-interop.md#use-javascript-code-in-kotlin)를 참조하세요.

### Kotlin/Wasm의 TypeScript 선언 파일 생성 {id="generation-of-typescript-declaration-files-in-kotlin-wasm"}

> Kotlin/Wasm에서 TypeScript 선언 파일을 생성하는 기능은 [실험적(Experimental)](components-stability.md#stability-levels-explained)입니다.
> 언제든지 삭제되거나 변경될 수 있습니다.
>
{style="warning"}

Kotlin 2.0.0에서는 이제 Kotlin/Wasm 컴파일러가 Kotlin 코드의 모든 `@JsExport` 선언으로부터 TypeScript 정의를 생성할 수 있습니다. 이러한 정의는 IDE와 JavaScript 도구에서 코드 자동 완성을 제공하고, 타입 검사를 돕고, JavaScript에 Kotlin 코드를 더 쉽게 포함할 수 있도록 하는 데 사용될 수 있습니다.

Kotlin/Wasm 컴파일러는 `@JsExport`로 표시된 모든 [최상위 함수](wasm-js-interop.md#functions-with-the-jsexport-annotation)를 수집하여 `.d.ts` 파일에 TypeScript 정의를 자동으로 생성합니다.

TypeScript 정의를 생성하려면 `build.gradle(.kts)` 파일의 `wasmJs {}` 블록에 `generateTypeScriptDefinitions()` 함수를 추가하세요.

```kotlin
kotlin {
    wasmJs {
        binaries.executable()
        browser {
        }
        generateTypeScriptDefinitions()
    }
}
```

### JavaScript 예외 포착(catch) 지원 {id="support-for-catching-javascript-exceptions"}

이전에는 Kotlin/Wasm 코드가 JavaScript 예외를 포착할 수 없어 프로그램의 JavaScript 쪽에서 발생하는 에러를 처리하기 어려웠습니다.

Kotlin 2.0.0에서는 Kotlin/Wasm 내에서 JavaScript 예외를 포착할 수 있도록 지원합니다. 이 구현을 통해 `Throwable` 또는 `JsException`과 같은 특정 타입을 가진 `try-catch` 블록을 사용하여 이러한 에러를 적절하게 처리할 수 있습니다.

또한 예외 발생 여부와 관계없이 코드를 실행할 수 있도록 도와주는 `finally` 블록도 올바르게 작동합니다. JavaScript 예외 포착 지원을 도입하고 있지만, 호출 스택(call stack)과 같은 추가 정보는 JavaScript 예외 발생 시 아직 제공되지 않습니다. 그러나 [현재 이러한 구현을 작업 중](https://youtrack.jetbrains.com/issue/KT-68185/WasmJs-Attach-js-exception-object-to-JsException)입니다.

### 새로운 예외 처리 제안을 옵션으로 지원 {id="new-exception-handling-proposal-is-now-supported-as-an-option"}

이번 릴리스에서는 Kotlin/Wasm 내에서 WebAssembly의 새로운 버전 [예외 처리 제안(exception handling proposal)](https://github.com/WebAssembly/exception-handling/blob/main/proposals/exception-handling/Exceptions.md)에 대한 지원을 도입합니다.

이번 업데이트는 새로운 제안이 Kotlin 요구 사항과 일치하도록 보장하여, 최신 버전의 제안만을 지원하는 가상 머신에서도 Kotlin/Wasm을 사용할 수 있게 해줍니다.

기본적으로 비활성화되어 있는 `-Xwasm-use-new-exception-proposal` 컴파일러 옵션을 사용하여 새로운 예외 처리 제안을 활성화할 수 있습니다.

### withWasm() 함수를 JS 및 WASI 변형으로 분리 {id="the-withwasm-function-is-split-into-js-and-wasi-variants"}

계층 구조 템플릿(hierarchy templates)에 Wasm 타깃을 제공하던 `withWasm()` 함수는 더 전문화된 `withWasmJs()` 및 `withWasmWasi()` 함수를 위해 지원 중단(deprecated)되었습니다.

이제 트리 정의 내에서 서로 다른 그룹 간에 WASI 타깃과 JS 타깃을 분리할 수 있습니다.

## Kotlin/JS {id="kotlin-js"}

다른 변경 사항 외에도, 이번 버전에서는 최신 JS 컴파일 방식을 Kotlin에 도입하여 ES2015 표준의 더 많은 기능을 지원합니다.

* [새로운 컴파일 타깃](#new-compilation-target)
* [ES2015 제너레이터로서의 suspend 함수](#suspend-functions-as-es2015-generators)
* [main 함수에 인자 전달](#passing-arguments-to-the-main-function)
* [Kotlin/JS 프로젝트의 파일별 컴파일(Per-file compilation)](#per-file-compilation-for-kotlin-js-projects)
* [컬렉션 상호 운용성 향상](#improved-collection-interoperability)
* [createInstance() 지원](#support-for-createinstance)
* [타입 안전한 순수 JavaScript 객체 지원](#support-for-type-safe-plain-javascript-objects)
* [npm 패키지 관리자 지원](#support-for-npm-package-manager)
* [컴파일 태스크 변경 사항](#changes-to-compilation-tasks)
* [레거시 Kotlin/JS JAR 아티팩트 지원 중단](#discontinuing-legacy-kotlin-js-jar-artifacts)

### 새로운 컴파일 타깃 {id="new-compilation-target"}

Kotlin 2.0.0에서는 Kotlin/JS에 새로운 컴파일 타깃인 `es2015`를 추가합니다. 이는 Kotlin에서 지원하는 모든 ES2015 기능을 한 번에 활성화할 수 있는 새로운 방법입니다.

`build.gradle(.kts)` 파일에서 다음과 같이 설정할 수 있습니다.

```kotlin
kotlin {
    js {
        compilerOptions {
            target.set("es2015")
        }
    }
}
```

새 타깃은 [ES 클래스 및 모듈](whatsnew19.md#experimental-support-for-es2015-classes-and-modules)과 새로 지원되는 [ES 제너레이터](#suspend-functions-as-es2015-generators)를 자동으로 활성화합니다.

### ES2015 제너레이터로서의 suspend 함수 {id="suspend-functions-as-es2015-generators"}

이번 릴리스에서는 [suspend 함수](composing-suspending-functions.md)를 컴파일하기 위한 ES2015 제너레이터 지원이 [실험적(Experimental)](components-stability.md#stability-levels-explained)으로 도입되었습니다.

상태 머신 대신 제너레이터를 사용하면 프로젝트의 최종 번들 크기가 개선될 수 있습니다. 예를 들어 JetBrains 팀은 ES2015 제너레이터를 사용하여 Space 프로젝트의 번들 크기를 20% 줄일 수 있었습니다.

[공식 문서에서 ES2015 (ECMAScript 2015, ES6)에 대해 자세히 알아보세요](https://262.ecma-international.org/6.0/).

### main 함수에 인자 전달 {id="passing-arguments-to-the-main-function"}

Kotlin 2.0.0부터 `main()` 함수의 `args` 소스를 지정할 수 있습니다. 이 기능을 통해 커맨드 라인을 사용하고 인자를 전달하기가 더 쉬워집니다.

이를 위해 문자열 배열을 반환하는 새로운 `passAsArgumentToMainFunction()` 함수와 함께 `js {}` 블록을 정의하세요.

```kotlin
kotlin {
    js {
        binary.executable()
        passAsArgumentToMainFunction("Deno.args")
    }
}
```

이 함수는 런타임에 실행됩니다. JavaScript 표현식을 받아서 `main()` 함수 호출 대신 `args: Array<String>` 인자로 사용합니다.

또한 Node.js 런타임을 사용하는 경우 특수 별칭(alias)을 활용할 수 있습니다. 이를 사용하면 매번 수동으로 추가하는 대신 `process.argv`를 `args` 매개변수에 한 번에 전달할 수 있습니다.

```kotlin
kotlin {
    js {
        binary.executable()
        nodejs {
            passProcessArgvToMainFunction()
        }
    }
}
```

### Kotlin/JS 프로젝트의 파일별 컴파일(Per-file compilation) {id="per-file-compilation-for-kotlin-js-projects"}

Kotlin 2.0.0에서는 Kotlin/JS 프로젝트 출력에 대한 새로운 세분성(granularity) 옵션을 도입합니다. 이제 각 Kotlin 파일마다 하나의 JavaScript 파일을 생성하는 파일별 컴파일을 설정할 수 있습니다. 이를 통해 최종 번들의 크기를 대폭 최적화하고 프로그램 로딩 시간을 단축할 수 있습니다.

이전에는 출력 옵션이 두 가지뿐이었습니다. Kotlin/JS 컴파일러는 전체 프로젝트에 대해 단일 `.js` 파일을 생성할 수 있었습니다. 그러나 이 파일은 너무 커서 사용하기 불편할 수 있었습니다. 프로젝트의 함수를 사용하고자 할 때마다 전체 JavaScript 파일을 의존성으로 포함해야 했습니다. 또는 각 프로젝트 모듈에 대해 별도의 `.js` 파일 컴파일을 구성할 수도 있었습니다. 이는 여전히 기본 옵션입니다.

모듈 파일 역시 너무 클 수 있으므로, Kotlin 2.0.0에서는 각 Kotlin 파일당 하나(파일에 내보낸 선언이 포함된 경우 두 개)의 JavaScript 파일을 생성하는 더욱 세분화된 출력을 추가했습니다. 파일별 컴파일 모드를 활성화하려면 다음을 수행하세요.

1. ECMAScript 모듈을 지원하기 위해 빌드 파일에 [`useEsModules()`](whatsnew19.md#experimental-support-for-es2015-classes-and-modules) 함수를 추가합니다.

   ```kotlin
   // build.gradle.kts
   kotlin {
       js(IR) {
           useEsModules() // ES2015 모듈 활성화
           browser()
       }
   }
   ```

   이를 위해 새로운 `es2015` [컴파일 타깃](#new-compilation-target)을 사용할 수도 있습니다.

2. `-Xir-per-file` 컴파일러 옵션을 적용하거나 `gradle.properties` 파일을 다음과 같이 업데이트합니다.

   ```none
   # gradle.properties
   kotlin.js.ir.output.granularity=per-file // 기본값은 `per-module`
   ```

### 컬렉션 상호 운용성 향상 {id="improved-collection-interoperability"}

Kotlin 2.0.0부터 시그니처 내에 Kotlin 컬렉션 타입을 포함하는 선언을 JavaScript(및 TypeScript)로 내보낼 수 있습니다. 이는 `Set`, `Map`, `List` 컬렉션 타입 및 해당 가변(mutable) 형태에 적용됩니다.

JavaScript에서 Kotlin 컬렉션을 사용하려면 먼저 필요한 선언에 [`@JsExport`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.js/-js-export/) 애너테이션을 표시하세요.

```kotlin
// Kotlin
@JsExport
data class User(
    val name: String,
    val friends: List<User> = emptyList()
)

@JsExport
val me = User(
    name = "Me",
    friends = listOf(User(name = "Kodee"))
)
```

그런 다음 일반 JavaScript 배열처럼 JavaScript에서 이를 사용할 수 있습니다.

```javascript
// JavaScript
import { User, me, KtList } from "my-module"

const allMyFriendNames = me.friends
    .asJsReadonlyArrayView()
    .map(x => x.name) // ['Kodee']
```

> 아쉽게도 JavaScript에서 Kotlin 컬렉션을 생성하는 것은 아직 지원되지 않습니다. Kotlin 2.0.20에서 이 기능을 추가할 예정입니다.
>
{style="note"}

### createInstance() 지원 {id="support-for-createinstance"}

Kotlin 2.0.0부터 Kotlin/JS 타깃에서 [`createInstance()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.reflect.full/create-instance.html) 함수를 사용할 수 있습니다. 이전에는 JVM에서만 사용할 수 있었습니다.

[KClass](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.reflect/-k-class/) 인터페이스의 이 함수는 지정된 클래스의 새 인스턴스를 생성하므로, Kotlin 클래스에 대한 런타임 참조를 얻을 때 유용합니다.

### 타입 안전한 순수 JavaScript 객체 지원 {id="support-for-type-safe-plain-javascript-objects"}

> `js-plain-objects` 플러그인은 [실험적(Experimental)](components-stability.md#stability-levels-explained)입니다.
> 언제든지 삭제되거나 변경될 수 있습니다. `js-plain-objects` 플러그인은 K2 컴파일러**만** 지원합니다.
>
{style="warning"}

JavaScript API를 더 쉽게 다룰 수 있도록 하기 위해, Kotlin 2.0.0에서는 타입 안전한 순수 JavaScript 객체(plain JavaScript objects)를 생성하는 데 사용할 수 있는 새로운 플러그인인 [`js-plain-objects`](https://github.com/JetBrains/kotlin/tree/master/plugins/js-plain-objects)를 제공합니다. 플러그인은 코드에서 `@JsPlainObject` 애너테이션이 있는 [외부 인터페이스(external interfaces)](wasm-js-interop.md#external-interfaces)를 확인하고 다음을 추가합니다.

* 생성자로 사용할 수 있는 동반 객체(companion object) 내부의 인라인 `invoke` 연산자 함수
* 일부 프로퍼티를 조정하면서 객체의 복사본을 생성하는 데 사용할 수 있는 `.copy()` 함수

예시:

```kotlin
import kotlinx.js.JsPlainObject

@JsPlainObject
external interface User {
    var name: String
    val age: Int
    val email: String?
}

fun main() {
    // JavaScript 객체를 생성합니다.
    val user = User(name = "Name", age = 10)
    // 객체를 복사하고 이메일을 추가합니다.
    val copy = user.copy(age = 11, email = "some@user.com")

    println(JSON.stringify(user))
    // { "name": "Name", "age": 10 }
    println(JSON.stringify(copy))
    // { "name": "Name", "age": 11, "email": "some@user.com" }
}
```

이 접근 방식으로 생성된 모든 JavaScript 객체는 런타임에만 에러를 확인하는 대신 컴파일 타임에 확인하거나 IDE에서 하이라이트되므로 더 안전합니다.

JavaScript 객체의 형태를 설명하기 위해 외부 인터페이스를 사용하여 JavaScript API와 상호 작용하는 `fetch()` 함수를 사용하는 다음 예제를 살펴보세요.

```kotlin
import kotlinx.js.JsPlainObject

@JsPlainObject
external interface FetchOptions {
    val body: String?
    val method: String
}

// Window.fetch의 래퍼
suspend fun fetch(url: String, options: FetchOptions? = null) = TODO("Add your custom behavior here")

// "metod"가 method로 인식되지 않으므로 컴파일 타임 에러가 발생합니다.
fetch("https://google.com", options = FetchOptions(metod = "POST"))
// method가 필수 항목이므로 컴파일 타임 에러가 발생합니다.
fetch("https://google.com", options = FetchOptions(body = "SOME STRING")) 
```

반면 `js()` 함수를 대신 사용하여 JavaScript 객체를 생성하는 경우 에러는 런타임에만 발견되거나 전혀 발생하지 않습니다.

```kotlin
suspend fun fetch(url: String, options: FetchOptions? = null) = TODO("Add your custom behavior here")

// 에러가 발생하지 않습니다. "metod"가 인식되지 않으므로 
// 잘못된 메서드(GET)가 사용됩니다.
fetch("https://google.com", options = js("{ metod: 'POST' }"))

// 기본적으로 GET 메서드가 사용됩니다. body가 없어야 하므로 
// 런타임 에러가 발생합니다.
fetch("https://google.com", options = js("{ body: 'SOME STRING' }"))
// TypeError: Window.fetch: HEAD or GET Request cannot have a body
```

`js-plain-objects` 플러그인을 사용하려면 `build.gradle(.kts)` 파일에 다음을 추가하세요.

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
plugins {
    kotlin("plugin.js-plain-objects") version "2.0.0"
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
plugins {
    id "org.jetbrains.kotlin.plugin.js-plain-objects" version "2.0.0"
}
```

</tab>
</tabs>

### npm 패키지 관리자 지원 {id="support-for-npm-package-manager"}

이전에는 Kotlin Multiplatform Gradle 플러그인이 npm 의존성을 다운로드하고 설치할 때 패키지 관리자로 [Yarn](https://yarnpkg.com/lang/en/)만 사용할 수 있었습니다. Kotlin 2.0.0부터는 [npm](https://www.npmjs.com/)을 패키지 관리자로 대신 사용할 수 있습니다. npm을 패키지 관리자로 사용하면 설정 중에 관리해야 하는 도구가 하나 줄어듭니다.

하위 호환성을 위해 Yarn이 여전히 기본 패키지 관리자로 설정되어 있습니다. npm을 패키지 관리자로 사용하려면 `gradle.properties` 파일에 다음 프로퍼티를 설정하세요.

```kotlin
kotlin.js.yarn = false
```

### 컴파일 태스크 변경 사항 {id="changes-to-compilation-tasks"}

이전에는 `webpack` 태스크와 `distributeResources` 컴파일 태스크가 모두 동일한 디렉터리를 대상으로 했습니다. 게다가 `distribution` 태스크도 `dist`를 출력 디렉터리로 선언했습니다. 이로 인해 출력이 중복되어 컴파일 경고가 발생했습니다.

따라서 Kotlin 2.0.0부터 다음과 같은 변경 사항이 구현되었습니다.

* `webpack` 태스크가 이제 별도의 폴더를 대상으로 합니다.
* `distributeResources` 태스크가 완전히 제거되었습니다.
* `distribution` 태스크가 이제 `Copy` 타입을 가지며 `dist` 폴더를 대상으로 합니다.

### 레거시 Kotlin/JS JAR 아티팩트 지원 중단 {id="discontinuing-legacy-kotlin-js-jar-artifacts"}

Kotlin 2.0.0부터 Kotlin 배포판에는 더 이상 `.jar` 확장자를 가진 레거시 Kotlin/JS 아티팩트가 포함되지 않습니다. 레거시 아티팩트는 지원되지 않는 구형 Kotlin/JS 컴파일러에서 사용되었으며, `klib` 형식을 사용하는 IR 컴파일러에는 불필요합니다.

## Gradle 개선 사항 {id="gradle-improvements"}

Kotlin 2.0.0은 Gradle 6.8.3부터 8.5까지 완벽하게 호환됩니다. 최신 Gradle 릴리스 버전까지도 사용할 수 있지만, 그럴 경우 지원 중단(deprecation) 경고가 발생하거나 일부 새로운 Gradle 기능이 작동하지 않을 수 있습니다.

이번 버전에서는 다음과 같은 변경 사항이 포함되어 있습니다.

* [멀티플랫폼 프로젝트의 컴파일러 옵션을 위한 새로운 Gradle DSL](#new-gradle-dsl-for-compiler-options-in-multiplatform-projects)
* [새로운 Compose 컴파일러 Gradle 플러그인](#new-compose-compiler-gradle-plugin)
* [JVM 및 Android 배포 라이브러리를 구분하기 위한 새로운 어트리뷰트](#new-attribute-to-distinguish-jvm-and-android-published-libraries)
* [Kotlin/Native의 CInteropProcess에 대한 Gradle 의존성 처리 개선](#improved-gradle-dependency-handling-for-cinteropprocess-in-kotlin-native)
* [Gradle에서의 가시성(Visibility) 변경 사항](#visibility-changes-in-gradle)
* [Gradle 프로젝트의 Kotlin 데이터용 새 디렉터리](#new-directory-for-kotlin-data-in-gradle-projects)
* [필요할 때 다운로드되는 Kotlin/Native 컴파일러](#kotlin-native-compiler-downloaded-when-needed)
* [컴파일러 옵션을 정의하는 기존 방식 지원 중단](#deprecated-old-ways-of-defining-compiler-options)
* [AGP 최소 지원 버전 상향](#bumped-minimum-supported-agp-version)
* [최신 언어 버전을 사용해 보기 위한 새로운 Gradle 프로퍼티](#new-gradle-property-for-trying-the-latest-language-version)
* [빌드 리포트를 위한 새로운 JSON 출력 형식](#new-json-output-format-for-build-reports)
* [kapt 구성이 상위 구성(superconfigurations)에서 어노테이션 프로세서를 상속](#kapt-configurations-inherit-annotation-processors-from-superconfigurations)
* [Kotlin Gradle 플러그인이 더 이상 지원 중단된 Gradle 규칙을 사용하지 않음](#kotlin-gradle-plugin-no-longer-uses-deprecated-gradle-conventions)

### 멀티플랫폼 프로젝트의 컴파일러 옵션을 위한 새로운 Gradle DSL {id="new-gradle-dsl-for-compiler-options-in-multiplatform-projects"}

> 이 기능은 [실험적(Experimental)](components-stability.md#stability-levels-explained) 기능입니다. 언제든지 변경되거나 삭제될 수 있습니다.
> 평가 목적으로만 사용하시기 바랍니다. 기능에 대한 의견은 [YouTrack](https://kotl.in/issue)을 통해 피드백을 남겨주시면 감사하겠습니다.
>
{style="warning"}

Kotlin 2.0.0 이전에는 Gradle을 사용하는 멀티플랫폼 프로젝트에서 태스크, 컴파일, 소스 세트 단위와 같은 하위 수준에서만 컴파일러 옵션을 구성할 수 있었습니다. 프로젝트 전체에서 컴파일러 옵션을 더욱 포괄적이고 쉽게 구성할 수 있도록 Kotlin 2.0.0에 새로운 Gradle DSL이 도입되었습니다.

이 새로운 DSL을 사용하면 모든 타깃 및 `commonMain`과 같은 공유 소스 세트를 위한 확장(extension) 수준과 특정 타깃을 위한 타깃 수준에서 컴파일러 옵션을 구성할 수 있습니다.

```kotlin
kotlin {
    compilerOptions {
        // 모든 타깃 및 공유 소스 세트의 기본값으로 사용되는
        // 확장(extension) 수준의 공통 컴파일러 옵션
        allWarningsAsErrors.set(true)
    }
    jvm {
        compilerOptions {
            // 이 타깃의 모든 컴파일에 기본값으로 사용되는
            // 타깃 수준의 JVM 컴파일러 옵션
            noJdk.set(true)
        }
    }
}
```

이제 전체 프로젝트 구성은 세 개의 계층 구조를 갖습니다. 가장 상위 계층은 확장 수준이며, 그다음은 타깃 수준, 가장 하위는 컴파일 단위(일반적으로 컴파일 태스크)입니다.

![Kotlin 컴파일러 옵션 계층](compiler-options-levels.svg){width=700}

상위 수준의 설정은 하위 수준의 규칙(기본값)으로 사용됩니다.

* 확장 컴파일러 옵션 값은 `commonMain`, `nativeMain`, `commonTest`와 같은 공유 소스 세트를 포함하여 타깃 컴파일러 옵션의 기본값이 됩니다.
* 타깃 컴파일러 옵션 값은 컴파일 단위(태스크) 컴파일러 옵션(예: `compileKotlinJvm`, `compileTestKotlinJvm` 태스크)의 기본값으로 사용됩니다.

반대로 하위 수준에서 지정한 구성은 상위 수준의 관련 설정을 재정의(override)합니다.

* 태스크 수준의 컴파일러 옵션은 타깃 또는 확장 수준의 관련 구성을 재정의합니다.
* 타깃 수준의 컴파일러 옵션은 확장 수준의 관련 구성을 재정의합니다.

프로젝트를 구성할 때 컴파일러 옵션을 설정하는 기존 방식 중 일부가 [지원 중단(deprecated)](#deprecated-old-ways-of-defining-compiler-options)되었음을 유의하세요.

향후 이 DSL을 컴파일러 옵션 구성의 권장 방식으로 지정할 예정이므로, 멀티플랫폼 프로젝트에서 새로운 DSL을 직접 사용해 보시고 [YouTrack](https://kotl.in/issue)에 의견을 남겨주시기 바랍니다.

### 새로운 Compose 컴파일러 Gradle 플러그인 {id="new-compose-compiler-gradle-plugin"}

composable을 Kotlin 코드로 변환하는 Jetpack Compose 컴파일러가 이제 Kotlin 리포지토리로 병합되었습니다. 이를 통해 Compose 컴파일러가 항상 Kotlin과 동시에 출시되므로, Compose 프로젝트를 Kotlin 2.0.0으로 전환하는 데 도움이 될 것입니다. 또한 Compose 컴파일러 버전도 2.0.0으로 상향됩니다.

프로젝트에서 새로운 Compose 컴파일러를 사용하려면 `build.gradle(.kts)` 파일에 `org.jetbrains.kotlin.plugin.compose` Gradle 플러그인을 적용하고 버전을 Kotlin 2.0.0과 동일하게 설정하세요.

이 변경 사항에 대한 자세한 내용과 마이그레이션 방법은 [Compose 컴파일러](https://kotlinlang.org/docs/multiplatform/compose-compiler.html) 문서를 참고하세요.

### JVM 및 Android 배포 라이브러리를 구분하기 위한 새로운 어트리뷰트 {id="new-attribute-to-distinguish-jvm-and-android-published-libraries"}

Kotlin 2.0.0부터 [`org.gradle.jvm.environment`](https://docs.gradle.org/current/userguide/variant_attributes.html#sub:jvm_default_attributes) Gradle 어트리뷰트가 모든 Kotlin 배포 단위(variant)에 기본으로 함께 게시됩니다.

이 어트리뷰트는 Kotlin Multiplatform 라이브러리의 JVM 및 Android 배포 단위를 구분하는 데 도움이 됩니다. 특정 라이브러리 variant가 특정 JVM 환경에 더 적합함을 나타내며, 타깃 환경은 "android", "standard-jvm" 또는 "no-jvm"이 될 수 있습니다.

이 어트리뷰트를 게시하면 Java 전용 프로젝트와 같은 비 멀티플랫폼 클라이언트에서도 JVM 및 Android 타깃의 Kotlin Multiplatform 라이브러리를 더욱 안정적으로 사용할 수 있습니다.

필요한 경우 어트리뷰트 게시를 비활성화할 수 있습니다. 비활성화하려면 `gradle.properties` 파일에 다음 Gradle 옵션을 추가하세요.

```none
kotlin.publishJvmEnvironmentAttribute=false
```

### Kotlin/Native의 CInteropProcess에 대한 Gradle 의존성 처리 개선 {id="improved-gradle-dependency-handling-for-cinteropprocess-in-kotlin-native"}

이번 릴리스에서는 Kotlin/Native 프로젝트에서 Gradle 태스크 의존성을 더 잘 관리할 수 있도록 `defFile` 프로퍼티의 처리를 개선했습니다.

이 업데이트 이전에는 `defFile` 프로퍼티가 아직 실행되지 않은 다른 태스크의 출력으로 지정되어 있을 경우 Gradle 빌드가 실패할 수 있었습니다. 이 문제에 대한 해결 방법은 해당 태스크에 대한 의존성을 직접 추가하는 것이었습니다.

```kotlin
kotlin {
    macosArm64("native") {
        compilations.getByName("main") {
            cinterops {
                val cinterop by creating {
                    defFileProperty.set(createDefFileTask.flatMap { it.defFile.asFile })
                    project.tasks.named(interopProcessingTaskName).configure {
                        dependsOn(createDefFileTask)
                    }
                }
            }
        }
    }
}
```

이 문제를 해결하기 위해 `definitionFile`이라는 새로운 `RegularFileProperty` 프로퍼티가 추가되었습니다. 이제 Gradle은 빌드 프로세스 후반에 연결된 태스크가 실행된 후 `definitionFile` 프로퍼티의 존재 여부를 지연 확인(lazily verifies)합니다. 이 새로운 방식을 통해 추가적인 의존성을 지정할 필요가 없어졌습니다.

`CInteropProcess` 태스크와 `CInteropSettings` 클래스는 `defFile` 및 `defFileProperty` 대신 `definitionFile` 프로퍼티를 사용합니다.

<tabs group ="build-script">
<tab id="kotlin" title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    macosArm64("native") {
        compilations.getByName("main") {
            cinterops {
                val cinterop by creating {
                    definitionFile.set(project.file("def-file.def"))
                }
            }
        }
    }
}
```

</tab>
<tab id="groovy" title="Groovy" group-key="groovy">

```groovy
kotlin {
    macosArm64("native") {
        compilations.main {
            cinterops {
                cinterop {
                    definitionFile.set(project.file("def-file.def"))
                }
            }
        }
    }
}
```

</tab>
</tabs>

> `defFile` 및 `defFileProperty` 파라미터는 지원 중단(deprecated)되었습니다.
>
{style="warning"}

### Gradle에서의 가시성(Visibility) 변경 사항 {id="visibility-changes-in-gradle"}

> 이 변경 사항은 Kotlin DSL 사용자에게만 영향을 미칩니다.
>
{style="note"}

Kotlin 2.0.0에서는 빌드 스크립트의 제어력과 안전성을 개선하기 위해 Kotlin Gradle 플러그인을 수정했습니다. 이전에는 특정 DSL 컨텍스트용으로 설계된 특정 Kotlin DSL 함수 및 프로퍼티가 실수로 다른 DSL 컨텍스트로 노출되기도 했습니다. 이러한 노출로 인해 잘못된 컴파일러 옵션이 적용되거나 설정이 여러 번 적용되는 등의 잘못된 구성이 발생할 수 있었습니다.

```kotlin
kotlin {
    // 타깃 DSL은 kotlin{} 확장 DSL에 정의된 메서드와
    // 프로퍼티에 접근할 수 없어야 합니다.
    jvm {
        // 컴파일 DSL은 kotlin{} 확장 DSL 및 Kotlin jvm{} 타깃 DSL에
        // 정의된 메서드와 프로퍼티에 접근할 수 없어야 합니다.
        compilations.configureEach {
            // 컴파일 태스크 DSL은 kotlin{} 확장, Kotlin jvm{} 타깃 또는
            // Kotlin 컴파일 DSL에 정의된 메서드와 프로퍼티에 접근할 수 없어야 합니다.
            compileTaskProvider.configure {
                // 예시:
                explicitApi()
                // kotlin{} 확장 DSL에 정의되어 있으므로 오류 발생
                mavenPublication {}
                // Kotlin jvm{} 타깃 DSL에 정의되어 있으므로 오류 발생
                defaultSourceSet {}
                // Kotlin 컴파일 DSL에 정의되어 있으므로 오류 발생
            }
        }
    }
}
```

이 문제를 해결하기 위해 `@KotlinGradlePluginDsl` 어노테이션을 추가하여 의도하지 않은 수준에 Kotlin Gradle 플러그인 DSL 함수 및 프로퍼티가 노출되는 것을 방지했습니다. 다음 수준들이 서로 분리되었습니다.

* Kotlin 확장(extension)
* Kotlin 타깃(target)
* Kotlin 컴파일(compilation)
* Kotlin 컴파일 태스크(compilation task)

가장 빈번하게 발생하는 사례에 대해 빌드 스크립트가 잘못 구성되어 있는 경우 이를 수정하는 방법이 담긴 컴파일러 경고를 추가했습니다. 예를 들면 다음과 같습니다.

```kotlin
kotlin {
    jvm {
        sourceSets.getByName("jvmMain").dependencies {
            implementation("org.jetbrains.kotlinx:kotlinx-coroutines-core-jvm:1.7.3")
        }
    }
}
```

이 경우 `sourceSets`에 대해 다음과 같은 경고 메시지가 표시됩니다.

```none
[DEPRECATION] 'sourceSets: NamedDomainObjectContainer<KotlinSourceSet>' is deprecated.Accessing 'sourceSets' container on the Kotlin target level DSL is deprecated. Consider configuring 'sourceSets' on the Kotlin extension level.
```

이 변경 사항에 대한 피드백을 기다리고 있습니다! [#gradle Slack 채널](https://kotlinlang.slack.com/archives/C19FD9681)을 통해 Kotlin 개발자에게 직접 의견을 공유해 주세요. [Slack 초대 링크 받기](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up).

### Gradle 프로젝트의 Kotlin 데이터용 새 디렉터리 {id="new-directory-for-kotlin-data-in-gradle-projects"}

> `.kotlin` 디렉터리는 버전 관리 시스템에 커밋하지 마세요.
> 예를 들어 Git을 사용하는 경우 프로젝트의 `.gitignore` 파일에 `.kotlin`을 추가하세요.
>
{style="warning"}

Kotlin 1.8.20에서 Kotlin Gradle 플러그인은 데이터를 Gradle 프로젝트 캐시 디렉터리인 `<project-root-directory>/.gradle/kotlin`에 저장하도록 전환했습니다. 하지만 `.gradle` 디렉터리는 오직 Gradle만을 위해 예약되어 있으므로 향후 호환성을 보장하기 어렵습니다.

이를 해결하기 위해 Kotlin 2.0.0부터는 기본적으로 `<project-root-directory>/.kotlin`에 Kotlin 데이터를 저장합니다. 이전 버전과의 호환성을 위해 일부 데이터는 계속해서 `.gradle/kotlin` 디렉터리에 저장됩니다.

구성할 수 있는 새로운 Gradle 프로퍼티는 다음과 같습니다.

| Gradle 프로퍼티                                     | 설명                                                                                                               |
|-----------------------------------------------------|--------------------------------------------------------------------------------------------------------------------|
| `kotlin.project.persistent.dir`                     | 프로젝트 수준의 데이터가 저장될 위치를 구성합니다. 기본값: `<project-root-directory>/.kotlin`       |
| `kotlin.project.persistent.dir.gradle.disableWrite` | Kotlin 데이터를 `.gradle` 디렉터리에 쓰는 작업을 비활성화할지 여부를 제어하는 불리언 값입니다. 기본값: `false` |

이러한 프로퍼티가 적용되도록 하려면 프로젝트의 `gradle.properties` 파일에 추가하세요.

### 필요할 때 다운로드되는 Kotlin/Native 컴파일러 {id="kotlin-native-compiler-downloaded-when-needed"}

Kotlin 2.0.0 이전에는 멀티플랫폼 프로젝트의 Gradle 빌드 스크립트에 [Kotlin/Native 타깃](native-target-support.md)이 구성되어 있으면, Gradle이 [구성 단계(configuration phase)](https://docs.gradle.org/current/userguide/build_lifecycle.html#sec:configuration)에서 항상 Kotlin/Native 컴파일러를 다운로드했습니다.

이는 [실행 단계(execution phase)](https://docs.gradle.org/current/userguide/build_lifecycle.html#sec:execution)에서 실행될 Kotlin/Native 타깃 코드 컴파일 태스크가 없는 경우에도 발생했습니다. 컴파일러를 이러한 방식으로 다운로드하는 것은 프로젝트에서 JVM이나 JavaScript 코드만 확인하려는 사용자(예: CI 프로세스의 일부로 Kotlin 프로젝트의 테스트나 검사만 수행하는 경우)에게 특히 비효율적이었습니다.

Kotlin 2.0.0에서는 Kotlin Gradle 플러그인의 이러한 동작을 변경하여, Kotlin/Native 타깃에 대한 컴파일이 요청된 경우에**만** [실행 단계(execution phase)](https://docs.gradle.org/current/userguide/build_lifecycle.html#sec:execution)에서 Kotlin/Native 컴파일러가 다운로드되도록 했습니다.

마찬가지로 Kotlin/Native 컴파일러의 의존성 또한 컴파일러의 일부로 다운로드되지 않고 실행 단계에서 다운로드됩니다.

새로운 동작으로 인해 문제가 발생하는 경우, `gradle.properties` 파일에 다음 Gradle 프로퍼티를 추가하여 이전 동작으로 임시 전환할 수 있습니다.

```none
kotlin.native.toolchain.enabled=false
```

Kotlin 1.9.20-Beta부터 Kotlin/Native 배포판은 CDN뿐만 아니라 [Maven Central](https://repo.maven.apache.org/maven2/org/jetbrains/kotlin/kotlin-native-prebuilt/)에도 배포됩니다.

덕분에 Kotlin이 필요한 아티팩트를 찾고 다운로드하는 방식을 변경할 수 있었습니다. 이제 CDN 대신 기본적으로 프로젝트의 `repositories {}` 블록에 지정한 Maven 리포지토리를 사용합니다.

`gradle.properties` 파일에 다음 Gradle 프로퍼티를 설정하여 이 동작을 임시로 되돌릴 수 있습니다.

```none
kotlin.native.distribution.downloadFromMaven=false
```

문제가 발생하면 이슈 트래커인 [YouTrack](https://kotl.in/issue)에 보고해 주세요. 기본 동작을 변경하는 이 두 가지 Gradle 프로퍼티는 임시 조치이며 향후 릴리스에서 제거될 예정입니다.

### 컴파일러 옵션을 정의하는 기존 방식 지원 중단 {id="deprecated-old-ways-of-defining-compiler-options"}

이번 릴리스에서는 컴파일러 옵션을 설정하는 방식을 계속해서 개선하고 있습니다. 이를 통해 서로 다른 방식 간의 모호성을 해결하고 프로젝트 구성을 더욱 단순화할 수 있습니다.

Kotlin 2.0.0부터 컴파일러 옵션을 지정하는 다음 DSL들의 사용이 지원 중단(deprecated)되었습니다.

* 모든 Kotlin 컴파일 태스크를 구현하는 `KotlinCompile` 인터페이스의 `kotlinOptions` DSL. 대신 `KotlinCompilationTask<CompilerOptions>`를 사용하세요.
* `KotlinCompilation` 인터페이스의 `HasCompilerOptions` 타입을 갖는 `compilerOptions` 프로퍼티. 이 DSL은 다른 DSL들과 일관성이 없었으며, 혼란스럽게도 `KotlinCompilation.compileTaskProvider` 컴파일 태스크 내부의 `compilerOptions`와 동일한 `KotlinCommonCompilerOptions` 객체를 구성했습니다.

  대신 Kotlin 컴파일 태스크의 `compilerOptions` 프로퍼티를 사용하는 것을 권장합니다.

  ```kotlin
  kotlinCompilation.compileTaskProvider.configure {
      compilerOptions { ... }
  }
  ```

  예시:

  ```kotlin
  kotlin {
      js(IR) {
          compilations.all {
              compileTaskProvider.configure {
                  compilerOptions.freeCompilerArgs.add("-Xir-minimized-member-names=false")
              }
          }
      }
  }
  ```

* `KotlinCompilation` 인터페이스의 `kotlinOptions` DSL.
* `KotlinNativeArtifactConfig` 인터페이스, `KotlinNativeLink` 클래스, `KotlinNativeLinkArtifactTask` 클래스의 `kotlinOptions` DSL. 대신 `toolOptions` DSL을 사용하세요.
* `KotlinJsDce` 인터페이스의 `dceOptions` DSL. 대신 `toolOptions` DSL을 사용하세요.

Kotlin Gradle 플러그인에서 컴파일러 옵션을 지정하는 방법에 대한 자세한 내용은 [옵션 정의 방법](gradle-compiler-options.md#how-to-define-options)을 참고하세요.

### AGP 최소 지원 버전 상향 {id="bumped-minimum-supported-agp-version"}

Kotlin 2.0.0부터 지원되는 최소 Android Gradle 플러그인(AGP) 버전은 7.1.3입니다.

### 최신 언어 버전을 사용해 보기 위한 새로운 Gradle 프로퍼티 {id="new-gradle-property-for-trying-the-latest-language-version"}

Kotlin 2.0.0 이전에는 새로운 K2 컴파일러를 사용해 볼 수 있도록 `kotlin.experimental.tryK2`라는 Gradle 프로퍼티를 제공했습니다. Kotlin 2.0.0부터 K2 컴파일러가 기본으로 활성화됨에 따라, 프로젝트에서 최신 언어 버전을 사용해 볼 수 있는 새로운 형태인 `kotlin.experimental.tryNext`로 이 프로퍼티를 발전시키기로 결정했습니다. `gradle.properties` 파일에서 이 프로퍼티를 사용하면 Kotlin Gradle 플러그인이 언어 버전을 사용 중인 Kotlin 버전의 기본값보다 하나 높은 버전으로 증가시킵니다. 예를 들어 Kotlin 2.0.0에서 기본 언어 버전은 2.0이므로, 이 프로퍼티는 언어 버전을 2.1로 구성합니다.

이 새로운 Gradle 프로퍼티는 기존의 `kotlin.experimental.tryK2`와 유사한 메트릭을 [빌드 리포트](gradle-compilation-and-caches.md#build-reports)에 생성합니다. 구성된 언어 버전이 출력에 포함됩니다. 예를 들면 다음과 같습니다.

```none
##### 'kotlin.experimental.tryNext' results #####
:app:compileKotlin: 2.1 language version
:lib:compileKotlin: 2.1 language version
##### 100% (2/2) tasks have been compiled with Kotlin 2.1 #####
```

빌드 리포트를 활성화하는 방법과 리포트 내용에 대한 자세한 내용은 [빌드 리포트](gradle-compilation-and-caches.md#build-reports)를 참고하세요.

### 빌드 리포트를 위한 새로운 JSON 출력 형식 {id="new-json-output-format-for-build-reports"}

Kotlin 1.7.0에서는 컴파일러 성능 추적을 돕기 위해 빌드 리포트를 도입했습니다. 시간이 지나면서 성능 문제를 조사할 때 더욱 상세하고 유용한 정보를 제공할 수 있도록 더 많은 메트릭을 추가해 왔습니다. 이전에는 로컬 파일의 유일한 출력 형식이 `*.txt` 형식이었습니다. Kotlin 2.0.0에서는 다른 도구를 사용해 더욱 쉽게 분석할 수 있도록 JSON 출력 형식을 지원합니다.

빌드 리포트의 형식을 JSON으로 구성하려면 `gradle.properties` 파일에 다음 프로퍼티를 선언하세요.

```none
kotlin.build.report.output=json

// 빌드 리포트를 저장할 디렉터리
kotlin.build.report.json.directory=my/directory/path
```

또는 다음 명령어를 실행할 수도 있습니다.

```shell
./gradlew assemble -Pkotlin.build.report.output=json -Pkotlin.build.report.json.directory="my/directory/path"
``` 

구성하고 나면 Gradle은 지정된 디렉터리에 `${project_name}-date-time-<sequence_number>.json`이라는 이름으로 빌드 리포트를 생성합니다.

다음은 빌드 메트릭과 집계된 메트릭이 포함된 JSON 출력 형식 빌드 리포트의 예시 스니펫입니다.

```json
"buildOperationRecord": [
    {
     "path": ":lib:compileKotlin",
      "classFqName": "org.jetbrains.kotlin.gradle.tasks.KotlinCompile_Decorated",
      "startTimeMs": 1714730820601,
      "totalTimeMs": 2724,
      "buildMetrics": {
        "buildTimes": {
          "buildTimesNs": {
            "CLEAR_OUTPUT": 713417,
            "SHRINK_AND_SAVE_CURRENT_CLASSPATH_SNAPSHOT_AFTER_COMPILATION": 19699333,
            "IR_TRANSLATION": 281000000,
            "NON_INCREMENTAL_LOAD_CURRENT_CLASSPATH_SNAPSHOT": 14088042,
            "CALCULATE_OUTPUT_SIZE": 1301500,
            "GRADLE_TASK": 2724000000,
            "COMPILER_INITIALIZATION": 263000000,
            "IR_GENERATION": 74000000,
...
          }
        }
...
 "aggregatedMetrics": {
    "buildTimes": {
      "buildTimesNs": {
        "CLEAR_OUTPUT": 782667,
        "SHRINK_AND_SAVE_CURRENT_CLASSPATH_SNAPSHOT_AFTER_COMPILATION": 22031833,
        "IR_TRANSLATION": 333000000,
        "NON_INCREMENTAL_LOAD_CURRENT_CLASSPATH_SNAPSHOT": 14890292,
        "CALCULATE_OUTPUT_SIZE": 2370750,
        "GRADLE_TASK": 3234000000,
        "COMPILER_INITIALIZATION": 292000000,
        "IR_GENERATION": 89000000,
...
      }
    }
```

### kapt 구성이 상위 구성(superconfigurations)에서 어노테이션 프로세서를 상속 {id="kapt-configurations-inherit-annotation-processors-from-superconfigurations"}

Kotlin 2.0.0 이전에는 별도의 Gradle 구성에 공통 어노테이션 프로세서 세트를 정의하고 하위 프로젝트의 kapt 전용 구성에서 이 구성을 확장하더라도, kapt가 어노테이션 프로세서를 찾지 못해 어노테이션 처리를 건너뛰었습니다. Kotlin 2.0.0에서는 kapt가 어노테이션 프로세서에 대한 간접 의존성이 있음을 올바르게 감지할 수 있습니다.

예를 들어 [Dagger](https://dagger.dev/)를 사용하는 하위 프로젝트의 `build.gradle(.kts)` 파일에 다음과 같이 구성을 작성할 수 있습니다.

```kotlin
val commonAnnotationProcessors by configurations.creating
configurations.named("kapt") { extendsFrom(commonAnnotationProcessors) }

dependencies {
    implementation("com.google.dagger:dagger:2.48.1")
    commonAnnotationProcessors("com.google.dagger:dagger-compiler:2.48.1")
}
```

이 예시에서 `commonAnnotationProcessors` Gradle 구성은 모든 프로젝트에서 사용하려는 어노테이션 처리용 공통 구성입니다. [`extendsFrom()`](https://docs.gradle.org/current/dsl/org.gradle.api.artifacts.Configuration.html#org.gradle.api.artifacts.Configuration:extendsFrom) 메서드를 사용하여 `commonAnnotationProcessors`를 상위 구성(superconfiguration)으로 추가합니다. kapt는 `commonAnnotationProcessors` Gradle 구성이 Dagger 어노테이션 프로세서에 의존성을 가지고 있음을 인식하므로, 어노테이션 처리를 위한 자체 구성에 Dagger 어노테이션 프로세서를 포함합니다.

이 기능을 [구현](https://github.com/JetBrains/kotlin/pull/5198)해 주신 Christoph Loy 님께 감사드립니다!

### Kotlin Gradle 플러그인이 더 이상 지원 중단된 Gradle 규칙을 사용하지 않음 {id="kotlin-gradle-plugin-no-longer-uses-deprecated-gradle-conventions"}

Kotlin 2.0.0 이전에는 Gradle 8.2 이상을 사용하는 경우, Kotlin Gradle 플러그인이 Gradle 8.2에서 지원 중단된 Gradle 규칙(conventions)을 잘못 사용하는 문제가 있었습니다. 이로 인해 Gradle 빌드 시 지원 중단 경고가 보고되었습니다. Kotlin 2.0.0에서는 Gradle 8.2 이상을 사용할 때 이러한 지원 중단 경고가 더 이상 발생하지 않도록 Kotlin Gradle 플러그인이 업데이트되었습니다.

## 표준 라이브러리 {id="standard-library"}

이번 릴리스에서는 Kotlin 표준 라이브러리의 안정성을 한층 높였으며, 더 많은 기존 함수를 모든 플랫폼에서 공통으로 사용할 수 있도록 만들었습니다.

* [enum 클래스 values 제네릭 함수에 대한 안정적인 대체 기능](#stable-replacement-of-the-enum-class-values-generic-function)
* [안정화된 AutoCloseable 인터페이스](#stable-autocloseable-interface)
* [공통 protected 프로퍼티 AbstractMutableList.modCount](#common-protected-property-abstractmutablelist-modcount)
* [공통 protected 함수 AbstractMutableList.removeRange](#common-protected-function-abstractmutablelist-removerange)
* [공통 String.toCharArray(destination) 함수](#common-string-tochararray-destination-function)

### enum 클래스 values 제네릭 함수에 대한 안정적인 대체 기능 {id="stable-replacement-of-the-enum-class-values-generic-function"}

Kotlin 2.0.0에서는 `enumEntries<T>()` 함수가 [안정화(Stable)](components-stability.md#stability-levels-explained)되었습니다. `enumEntries<T>()` 함수는 제네릭 `enumValues<T>()` 함수를 대체합니다. 이 새로운 함수는 지정된 enum 타입 `T`의 모든 enum 엔트리 목록을 반환합니다. 앞서 enum 클래스의 `entries` 프로퍼티가 도입 및 안정화되어 합성된(synthetic) `values()` 함수를 대체한 바 있습니다. entries 프로퍼티에 대한 자세한 내용은 [Kotlin 1.8.20의 새로운 기능](whatsnew1820.md#a-modern-and-performant-replacement-of-the-enum-class-values-function)을 참고하세요.

> `enumValues<T>()` 함수는 여전히 지원되지만, 성능 영향이 적은 `enumEntries<T>()` 함수를 사용하는 것을 권장합니다. `enumValues<T>()`를 호출할 때마다 매번 새 배열이 생성되는 반면, `enumEntries<T>()`를 호출할 때는 매번 동일한 목록이 반환되므로 훨씬 더 효율적입니다.
>
{style="tip"}

예시:

```kotlin
enum class RGB { RED, GREEN, BLUE }

inline fun <reified T : Enum<T>> printAllValues() {
    print(enumEntries<T>().joinToString { it.name })
}

printAllValues<RGB>()
// RED, GREEN, BLUE
```

### 안정화된 AutoCloseable 인터페이스 {id="stable-autocloseable-interface"}

Kotlin 2.0.0에서는 공통 [`AutoCloseable`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin/-auto-closeable/) 인터페이스가 [안정화(Stable)](components-stability.md#stability-levels-explained)되었습니다. 이를 통해 리소스를 쉽게 닫을 수 있으며, 다음과 같은 유용한 함수들이 포함되어 있습니다.

* `use()` 확장 함수: 선택된 리소스에 대해 지정된 블록 함수를 실행한 후, 예외 발생 여부와 관계없이 리소스를 올바르게 닫아줍니다.
* `AutoCloseable()` 생성자 함수: `AutoCloseable` 인터페이스의 인스턴스를 생성합니다.

아래 예제에서는 `XMLWriter` 인터페이스를 정의하고 이를 구현하는 리소스가 있다고 가정합니다. 예를 들어 이 리소스는 파일을 열고, XML 내용을 작성한 후 닫는 클래스일 수 있습니다.

```kotlin
interface XMLWriter {
    fun document(encoding: String, version: String, content: XMLWriter.() -> Unit)
    fun element(name: String, content: XMLWriter.() -> Unit)
    fun attribute(name: String, value: String)
    fun text(value: String)

    fun flushAndClose()
}

fun writeBooksTo(writer: XMLWriter) {
    val autoCloseable = AutoCloseable { writer.flushAndClose() }
    autoCloseable.use {
        writer.document(encoding = "UTF-8", version = "1.0") {
            element("bookstore") {
                element("book") {
                    attribute("category", "fiction")
                    element("title") { text("Harry Potter and the Prisoner of Azkaban") }
                    element("author") { text("J. K. Rowling") }
                    element("year") { text("1999") }
                    element("price") { text("29.99") }
                }
                element("book") {
                    attribute("category", "programming")
                    element("title") { text("Kotlin in Action") }
                    element("author") { text("Dmitry Jemerov") }
                    element("author") { text("Svetlana Isakova") }
                    element("year") { text("2017") }
                    element("price") { text("25.19") }
                }
            }
        }
    }
}
```

### 공통 protected 프로퍼티 AbstractMutableList.modCount {id="common-protected-property-abstractmutablelist-modcount"}

이번 릴리스에서는 `AbstractMutableList` 인터페이스의 [`modCount`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/-abstract-mutable-list/mod-count.html) `protected` 프로퍼티가 공통으로 제공됩니다. 이전에는 `modCount` 프로퍼티가 각 플랫폼별로는 사용 가능했으나 공통 타깃에서는 사용할 수 없었습니다. 이제 `AbstractMutableList`의 커스텀 구현을 생성하고 공통 코드에서 이 프로퍼티에 접근할 수 있습니다.

이 프로퍼티는 컬렉션에 적용된 구조적 변경 횟수를 추적합니다. 여기에는 컬렉션 크기를 변경하거나 진행 중인 반복(iteration) 작업이 잘못된 결과를 반환하게 만들 수 있는 방식으로 리스트를 수정하는 작업이 포함됩니다.

커스텀 리스트를 구현할 때 동시 수정을 감지하고 등록하는 데 `modCount` 프로퍼티를 활용할 수 있습니다.

### 공통 protected 함수 AbstractMutableList.removeRange {id="common-protected-function-abstractmutablelist-removerange"}

이번 릴리스에서는 `AbstractMutableList` 인터페이스의 [`removeRange()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/-abstract-mutable-list/remove-range.html) `protected` 함수가 공통으로 제공됩니다. 이전에는 각 플랫폼별로는 사용 가능했으나 공통 타깃에서는 사용할 수 없었습니다. 이제 `AbstractMutableList`의 커스텀 구현을 생성하고 공통 코드에서 이 함수를 오버라이드할 수 있습니다.

이 함수는 지정된 범위에 따라 리스트에서 요소를 제거합니다. 이 함수를 오버라이드하면 커스텀 구현의 이점을 살려 리스트 작업의 성능을 향상시킬 수 있습니다.

### 공통 String.toCharArray(destination) 함수 {id="common-string-tochararray-destination-function"}

이번 릴리스에서는 공통 [`String.toCharArray(destination)`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/to-char-array.html) 함수를 도입했습니다. 이전에는 JVM에서만 사용할 수 있었습니다.

기존의 [`String.toCharArray()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/to-char-array.html) 함수와 비교해 보겠습니다. 기존 함수는 지정된 문자열의 문자를 포함하는 새로운 `CharArray`를 생성합니다. 반면 새로운 공통 `String.toCharArray(destination)` 함수는 `String`의 문자를 이미 존재하는 대상(destination) `CharArray`로 복사합니다. 이 함수는 채워 넣고자 하는 버퍼가 이미 준비되어 있을 때 유용합니다.

```kotlin
fun main() {
    val myString = "Kotlin is awesome!"
    val destinationArray = CharArray(myString.length)

    // 문자열을 변환하여 destinationArray에 저장합니다:
    myString.toCharArray(destinationArray)

    for (char in destinationArray) {
        print("$char ")
        // K o t l i n   i s   a w e s o m e ! 
    }
}
```
{kotlin-runnable="true"}

## Kotlin 2.0.0 설치 {id="install-kotlin-2-0-0"}

IntelliJ IDEA 2023.3 및 Android Studio Iguana (2023.2.1) Canary 15부터는 Kotlin 플러그인이 IDE에 포함된 번들 플러그인 형태로 배포됩니다. 즉, 더 이상 JetBrains Marketplace에서 플러그인을 별도로 설치할 수 없습니다.

새로운 Kotlin 버전으로 업데이트하려면 빌드 스크립트에서 [Kotlin 버전을 2.0.0으로 변경](releases.md#update-to-a-new-kotlin-version)하세요.